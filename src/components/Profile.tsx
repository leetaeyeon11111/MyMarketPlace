'use client'

import { useAccount, useBalance, useReadContract } from 'wagmi'
import { tokenContractAddress } from '@/lib/constants'
import tokenAbi from '@/lib/tokenAbi.json'
import { formatUnits } from 'viem'

export function Profile() {
  const { address, isConnected } = useAccount()
  const { data: ethBalance } = useBalance({ address })

  const { data: tokenBalance } = useReadContract({
    address: tokenContractAddress as `0x${string}`,
    abi: tokenAbi,
    functionName: 'balanceOf',
    args: address ? [address] : undefined,
    query: {
      enabled: !!address,
    },
  }) as { data: bigint | undefined }

  const { data: tokenSymbol } = useReadContract({
    address: tokenContractAddress as `0x${string}`,
    abi: tokenAbi,
    functionName: 'symbol',
  }) as { data: string | undefined }

  if (!isConnected) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-500 dark:text-gray-400">
          지갑을 연결하여 프로필을 확인하세요.
        </p>
      </div>
    )
  }

  return (
    <div className="max-w-2xl mx-auto space-y-8">
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 p-8">
        <div className="flex items-center gap-4 mb-6">
          <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center text-white text-2xl font-bold">
            {address?.slice(2, 4).toUpperCase()}
          </div>
          <div>
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
              내 프로필
            </h2>
            <p className="text-sm text-gray-500 dark:text-gray-400 font-mono">
              {address}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="p-4 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
            <p className="text-sm text-gray-500 dark:text-gray-400 mb-1">
              ETH 잔액
            </p>
            <p className="text-xl font-bold text-gray-900 dark:text-white">
              {ethBalance
                ? `${parseFloat(formatUnits(ethBalance.value, ethBalance.decimals)).toFixed(4)} ${ethBalance.symbol}`
                : 'Loading...'}
            </p>
          </div>
          <div className="p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
            <p className="text-sm text-blue-600 dark:text-blue-400 mb-1">
              토큰 잔액
            </p>
            <p className="text-xl font-bold text-blue-700 dark:text-blue-300">
              {tokenBalance !== undefined
                ? `${parseFloat(formatUnits(tokenBalance, 18)).toFixed(2)} ${tokenSymbol || 'Token'}`
                : 'Loading...'}
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
