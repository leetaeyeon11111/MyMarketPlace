'use client'

import { useState, useEffect } from 'react'
import {
  useAccount,
  useReadContracts,
  useWriteContract,
  useWaitForTransactionReceipt,
} from 'wagmi'
import { nftContractAddress, marketplaceContractAddress } from '@/lib/constants'
import nftAbi from '@/lib/nftAbi.json'
import marketplaceAbi from '@/lib/marketplaceAbi.json'
import { parseEther } from 'viem'
import {
  setApprovalForAllNFT,
  listNFT as listNFTContract,
  isApprovedForAll,
} from '@/lib/contracts'
import {
  uploadFileToIPFS,
  uploadMetadataToIPFS,
  getIPFSUrl,
  getIPFSGatewayUrl,
  fetchMetadataWithCache,
} from '@/lib/ipfs'

const SCAN_RANGE = 20 // 0부터 19까지 스캔

export function MyNFT() {
  const { address, isConnected } = useAccount()
  const [mintUri, setMintUri] = useState('')
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [previewUrl, setPreviewUrl] = useState<string | null>(null)
  const [nftName, setNftName] = useState('')
  const [nftDescription, setNftDescription] = useState('')
  const [isUploading, setIsUploading] = useState(false)
  const [metadataMap, setMetadataMap] = useState<{
    [tokenId: string]: { image?: string; name?: string; description?: string }
  }>({})
  const [isListing, setIsListing] = useState<{ [tokenId: string]: boolean }>({})
  const [listPrice, setListPrice] = useState<{ [key: string]: string }>({})
  const { writeContract, data: hash, isPending } = useWriteContract()
  const { isLoading: isConfirming, isSuccess: isConfirmed } =
    useWaitForTransactionReceipt({
      hash,
    })

  // 1. NFT 소유자 스캔 (Token ID 0 ~ 19)
  const { data: owners, refetch: refetchOwners } = useReadContracts({
    contracts: Array.from({ length: SCAN_RANGE }).map((_, i) => ({
      address: nftContractAddress as `0x${string}`,
      abi: nftAbi as any,
      functionName: 'ownerOf',
      args: [BigInt(i)],
    })),
    query: {
      enabled: !!address,
    },
  })

  // 2. NFT URI 스캔
  const { data: uris } = useReadContracts({
    contracts: Array.from({ length: SCAN_RANGE }).map((_, i) => ({
      address: nftContractAddress as `0x${string}`,
      abi: nftAbi as any,
      functionName: 'tokenURI',
      args: [BigInt(i)],
    })),
    query: {
      enabled: !!address,
    },
  })

  // myNfts: include metadata if fetched
  const myNfts = owners
    ?.map((result, index) => {
      if (result.status === 'success' && result.result === address) {
        return {
          id: BigInt(index),
          uri: uris?.[index]?.result as string,
          metadata: metadataMap[index.toString()] ?? null,
        }
      }
      return null
    })
    .filter((nft) => nft !== null)

  // Fetch metadata for URIs when available
  useEffect(() => {
    if (!uris) return
    // fetch metadata with cache + gateway fallback
    uris.forEach(async (u, idx) => {
      try {
        if (u.status === 'success' && u.result) {
          const uri = u.result as string
          // skip if already fetched
          if (metadataMap[idx.toString()]) return

          const json = await fetchMetadataWithCache(uri, {
            ttlMs: 24 * 60 * 60 * 1000,
          })
          const image = (json.image as string) || json.image_url || ''
          const imageUrl = image.startsWith('ipfs://')
            ? getIPFSGatewayUrl(image.replace('ipfs://', ''))
            : image

          setMetadataMap((prev) => ({
            ...prev,
            [idx]: {
              image: imageUrl,
              name: json.name,
              description: json.description,
            },
          }))
        }
      } catch (err) {
        console.debug('메타데이터 fetch 오류', err)
      }
    })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [uris])



  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] ?? null
    setSelectedFile(file)
    if (file) {
      const url = URL.createObjectURL(file)
      setPreviewUrl(url)
    } else {
      setPreviewUrl(null)
    }
  }

  const handleUploadAndMint = async () => {
    if (!selectedFile) {
      alert('업로드할 이미지를 선택해주세요.')
      return
    }
    if (!nftName) {
      alert('NFT 이름을 입력해주세요.')
      return
    }

    try {
      setIsUploading(true)

      // 1) 이미지 파일을 Pinata에 업로드
      const imageCid = await uploadFileToIPFS(selectedFile)

      // 2) 메타데이터 생성 및 업로드
      const metadata = {
        name: nftName,
        description: nftDescription || '',
        image: getIPFSUrl(imageCid),
      }
      const metadataCid = await uploadMetadataToIPFS(metadata)

      // 3) Token URI 생성 (ipfs://CID 형태)
      const tokenUri = getIPFSUrl(metadataCid)
      setMintUri(tokenUri)

      // 4) 스마트컨트랙트로 발행
      writeContract({
        address: nftContractAddress as `0x${string}`,
        abi: nftAbi,
        functionName: 'safeMint',
        args: [address as `0x${string}`, tokenUri],
      })
    } catch (error) {
      console.error('업로드 및 발행 오류:', error)
      alert('업로드 또는 발행 중 오류가 발생했습니다. 콘솔을 확인하세요.')
    } finally {
      setIsUploading(false)
    }
  }

  const handleSmartList = async (tokenId: bigint) => {
    const price = listPrice[tokenId.toString()]
    if (!price) {
      alert('판매 가격을 입력해주세요.')
      return
    }

    const idStr = tokenId.toString()
    try {
      setIsListing((s) => ({ ...s, [idStr]: true }))

      // 1. Check if Marketplace is already approved
      // We need to import isApprovedForAll from contracts.ts (I will add it to the import list)
      const isApproved = await isApprovedForAll(
        address as `0x${string}`,
        marketplaceContractAddress as `0x${string}`
      )

      if (!isApproved) {
        // 2. If not approved, approve Marketplace
        // We handle the approval transaction
         await setApprovalForAllNFT(
          marketplaceContractAddress as `0x${string}`,
          true
        )
      }

      // 3. List Item
      await listNFTContract(tokenId, parseEther(price))

      alert('판매 등록이 완료되었습니다.')
      // Refresh owners list to update UI state if needed (though owner doesn't change yet)
    } catch (error) {
      console.error('판매 등록 오류:', error)
      alert('판매 등록 중 오류가 발생했습니다. (승인 거부 등)')
    } finally {
      setIsListing((s) => ({ ...s, [idStr]: false }))
    }
  }

  if (!isConnected) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-500 dark:text-gray-400">
          지갑을 연결하여 NFT를 확인하세요.
        </p>
      </div>
    )
  }

  return (
    <div className="space-y-12">
      {/* Mint Section */}
      <section className="bg-gray-900 p-6 rounded-xl shadow-sm border border-gray-800">
        <h2 className="text-xl font-bold mb-4 text-green-500">
          새 NFT 발행하기
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-start">
          <div className="md:col-span-1">
            <div className="aspect-square bg-gray-100 dark:bg-gray-700 rounded-lg flex items-center justify-center overflow-hidden relative group">
              {previewUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={previewUrl}
                  alt="preview"
                  className="object-cover w-full h-full"
                />
              ) : (
                <div className="text-gray-400">이미지 미리보기</div>
              )}
            </div>
            
            {/* Styled File Input */}
            <div className="mt-3">
              <input
                type="file"
                id="file-upload"
                accept="image/*"
                onChange={handleFileChange}
                className="hidden"
              />
              <label
                htmlFor="file-upload"
                className="block w-full text-center px-4 py-2 bg-gray-800 text-green-500 border border-gray-700 rounded-lg cursor-pointer hover:bg-gray-700 transition-colors font-medium text-sm"
              >
                이미지 파일 선택하기
              </label>
              {selectedFile && <p className="text-xs text-gray-500 mt-1 text-center truncate">{selectedFile.name}</p>}
            </div>
          </div>

          <div className="md:col-span-2 space-y-3">
            <input
              type="text"
              placeholder="NFT 이름"
              value={nftName}
              onChange={(e) => setNftName(e.target.value)}
              className="w-full px-4 py-2 border rounded-lg bg-black border-gray-700 text-green-500 placeholder-gray-600 focus:outline-none focus:border-green-500"
            />
            <textarea
              placeholder="설명 (선택)"
              value={nftDescription}
              onChange={(e) => setNftDescription(e.target.value)}
              className="w-full px-4 py-2 border rounded-lg h-28 resize-none bg-black border-gray-700 text-green-500 placeholder-gray-600 focus:outline-none focus:border-green-500"
            />

            <div className="flex gap-3">
              <button
                onClick={handleUploadAndMint}
                disabled={isUploading || isPending}
                className="px-6 py-2 bg-green-600 text-black rounded-lg hover:bg-green-700 disabled:opacity-50 font-bold"
              >
                {isUploading || isPending
                  ? '업로드 및 발행 중...'
                  : '이미지 업로드 + 발행'}
              </button>
            </div>

            {mintUri && (
              <p className="text-xs text-gray-500 break-all">
                생성된 Token URI: {mintUri}
              </p>
            )}
            {isConfirmed && (
              <p className="mt-2 text-green-600 text-sm">
                NFT가 성공적으로 발행되었습니다!
              </p>
            )}
          </div>
        </div>
      </section>

      {/* My NFTs List */}
      <section>
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-xl font-bold text-green-500">
            내 NFT 목록
          </h2>
          <button
            onClick={() => refetchOwners()}
            className="text-sm text-green-500 hover:text-green-400 font-medium"
          >
            목록 새로고침
          </button>
        </div>

        {myNfts && myNfts.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {myNfts.map((nft) => (
              <div
                key={nft!.id.toString()}
                className="bg-gray-900 rounded-xl shadow-sm border border-gray-800 overflow-hidden hover:shadow-md transition-shadow"
              >
                <div className="aspect-square bg-black flex items-center justify-center text-gray-600 overflow-hidden border-b border-gray-800">
                  {nft!.metadata?.image ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={nft!.metadata.image}
                      alt={nft!.metadata.name || `#${nft!.id.toString()}`}
                      className="object-cover w-full h-full"
                    />
                  ) : (
                    <span className="text-4xl font-bold">
                      #{nft!.id.toString()}
                    </span>
                  )}
                </div>
                <div className="p-4">
                  <p className="text-xs text-gray-500 mb-2 truncate">
                    URI: {nft!.uri}
                  </p>
                  <div className="space-y-2">
                    <input
                      type="number"
                      placeholder="판매 가격 (MNTK)"
                      value={listPrice[nft!.id.toString()] || ''}
                      onChange={(e) =>
                        setListPrice({
                          ...listPrice,
                          [nft!.id.toString()]: e.target.value,
                        })
                      }
                      className="w-full px-3 py-2 text-sm border rounded-lg dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                    />
                      <button
                        onClick={() => handleSmartList(nft!.id)}
                        disabled={isListing[nft!.id.toString()]}
                        className="w-full px-3 py-2 bg-green-600 text-black text-sm rounded-lg hover:bg-green-700 disabled:opacity-50 font-bold"
                      >
                        {isListing[nft!.id.toString()]
                          ? '처리 중...'
                          : '판매 등록'}
                      </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-12 bg-gray-50 dark:bg-gray-800/50 rounded-xl border border-dashed border-gray-300 dark:border-gray-700">
            <p className="text-gray-500 dark:text-gray-400">
              보유한 NFT가 없습니다 (ID 0-19 스캔 결과)
            </p>
          </div>
        )}
      </section>
    </div>
  )
}
