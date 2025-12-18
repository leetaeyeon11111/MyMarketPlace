'use client'

import { useAccount, useReadContracts, useWriteContract } from 'wagmi'
import { useEffect, useState } from 'react'
import {
  marketplaceContractAddress,
  tokenContractAddress,
  nftContractAddress,
} from '@/lib/constants'
import marketplaceAbi from '@/lib/marketplaceAbi.json'
import tokenAbi from '@/lib/tokenAbi.json'
import nftAbi from '@/lib/nftAbi.json'
import { formatEther } from 'viem'
import { fetchMetadataWithCache, getIPFSGatewayUrl } from '@/lib/ipfs'
import {
  approveToken,
  buyNFT,
  getTokenAllowance,
} from '@/lib/contracts'

const SCAN_RANGE = 20 // 0부터 19까지 스캔

export function Marketplace() {
  const { address, isConnected } = useAccount()
  const [processingId, setProcessingId] = useState<bigint | null>(null)

  // 1. 리스팅 정보 스캔
  const { data: listings, refetch } = useReadContracts({
    contracts: Array.from({ length: SCAN_RANGE }).map((_, i) => ({
      address: marketplaceContractAddress as `0x${string}`,
      abi: marketplaceAbi as any,
      functionName: 'getListing',
      args: [BigInt(i)],
    })),
  })

  const activeListings = listings
    ?.map((result, index) => {
      if (result.status === 'success') {
        const [price, seller, isListed] = result.result as [
          bigint,
          `0x${string}`,
          boolean
        ]
        if (isListed) {
          return {
            id: BigInt(index),
            price,
            seller,
          }
        }
      }
      return null
    })
    .filter((item) => item !== null)

  // tokenURI 읽기 (ID 0..SCAN_RANGE-1)
  const { data: tokenUris } = useReadContracts({
    contracts: Array.from({ length: SCAN_RANGE }).map((_, i) => ({
      address: nftContractAddress as `0x${string}`,
      abi: nftAbi as any,
      functionName: 'tokenURI',
      args: [BigInt(i)],
    })),
  })

  const [metadataMap, setMetadataMap] = useState<{
    [tokenId: string]: { image?: string; name?: string }
  }>({})

  // 활성 리스팅에 대해 metadata fetch (캐시 사용)
  useEffect(() => {
    if (!activeListings || !tokenUris) return
    activeListings.forEach(async (item) => {
      if (!item) return
      const id = Number(item.id)
      const key = id.toString()
      if (metadataMap[key]) return
      try {
        const uriEntry = tokenUris[id]
        if (!uriEntry || uriEntry.status !== 'success' || !uriEntry.result)
          return
        const uri = uriEntry.result as string
        const json = await fetchMetadataWithCache(uri, {
          ttlMs: 24 * 60 * 60 * 1000,
        })
        const image = (json.image as string) || json.image_url || ''
        const imageUrl = image.startsWith('ipfs://')
          ? getIPFSGatewayUrl(image.replace('ipfs://', ''))
          : image
        setMetadataMap((prev) => ({
          ...prev,
          [key]: { image: imageUrl, name: json.name },
        }))
      } catch (err) {
        console.debug('market metadata fetch error', err)
      }
    })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeListings, tokenUris])

  const handleSmartBuy = async (tokenId: bigint, price: bigint) => {
    if (!address) return
    try {
      setProcessingId(tokenId)
      
      // 1. Check Allowance
      const allowance = await getTokenAllowance(
        address,
        marketplaceContractAddress as `0x${string}`
      )

      // 2. Approve if needed
      if (allowance < price) {
        // alert('트랜잭션 1/2: 토큰 사용 승인을 진행합니다. 지갑에서 서명해주세요.')
        await approveToken(
          marketplaceContractAddress as `0x${string}`,
          price
        )
      }

      // 3. Buy
      // alert('트랜잭션 2/2: NFT 구매를 진행합니다. 지갑에서 서명해주세요.')
      await buyNFT(tokenId)
      
      alert('구매가 완료되었습니다!')
      refetch() // 목록 새로고침
    } catch (error) {
      console.error(error)
      alert('거래 중 오류가 발생했습니다.')
    } finally {
      setProcessingId(null)
    }
  }

  return (
    <div className="space-y-8">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-green-500">
            마켓플레이스
          </h2>
          <p className="text-gray-400 mt-1">
            판매 중인 NFT를 구매하세요 (ID 0-19 스캔)
          </p>
        </div>
        <button
          onClick={() => refetch()}
          className="text-sm text-green-500 hover:text-green-400 font-medium"
        >
          목록 새로고침
        </button>
      </div>

      {activeListings && activeListings.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {activeListings.map((item) => (
            <div
              key={item!.id.toString()}
              className="bg-gray-900 rounded-xl shadow-sm border border-gray-800 overflow-hidden hover:shadow-md transition-shadow"
            >
              <div className="aspect-square bg-black flex items-center justify-center text-gray-600 relative overflow-hidden border-b border-gray-800">
                {metadataMap[item!.id.toString()]?.image ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={metadataMap[item!.id.toString()]!.image}
                    alt={
                      metadataMap[item!.id.toString()]!.name ||
                      `#${item!.id.toString()}`
                    }
                    className="object-cover w-full h-full"
                  />
                ) : (
                  <span className="text-4xl font-bold">
                    #{item!.id.toString()}
                  </span>
                )}
                {item!.seller === address && (
                  <span className="absolute top-2 right-2 bg-yellow-900/50 text-yellow-500 text-xs px-2 py-1 rounded-full font-medium border border-yellow-700">
                    내 판매글
                  </span>
                )}
              </div>
              <div className="p-4">
                <div className="flex justify-between items-end mb-4">
                  <div>
                    <p className="text-xs text-gray-500 mb-1">
                      판매자
                    </p>
                    <p className="text-sm font-mono text-gray-300 truncate w-24">
                      {item!.seller}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs text-gray-500 mb-1">
                      가격
                    </p>
                    <p className="text-lg font-bold text-green-400">
                      {formatEther(item!.price)} MNTK
                    </p>
                  </div>
                </div>

                {isConnected ? (
                  item!.seller !== address ? (
                    <div className="w-full">
                      <button
                        onClick={() => handleSmartBuy(item!.id, item!.price)}
                        disabled={processingId === item!.id}
                        className="w-full px-3 py-2 bg-green-600 text-black text-sm rounded-lg hover:bg-green-700 font-bold disabled:opacity-50 disabled:cursor-wait"
                      >
                        {processingId === item!.id
                          ? '처리중... (승인 & 구매)'
                          : '구매하기 (MNTK)'}
                      </button>
                    </div>
                  ) : (
                    <button
                      disabled
                      className="w-full px-4 py-2 bg-gray-100 text-gray-400 text-sm rounded-lg cursor-not-allowed font-medium"
                    >
                      내가 판매 중
                    </button>
                  )
                ) : (
                  <button
                    disabled
                    className="w-full px-4 py-2 bg-gray-100 text-gray-400 text-sm rounded-lg cursor-not-allowed font-medium"
                  >
                    지갑 연결 필요
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-20 bg-gray-50 dark:bg-gray-800/50 rounded-xl border border-dashed border-gray-300 dark:border-gray-700">
          <p className="text-gray-500 dark:text-gray-400">
            현재 판매 중인 NFT가 없습니다.
          </p>
        </div>
      )}
    </div>
  )
}
