'use client'

import { useState } from 'react'
import { useWriteContract, useWaitForTransactionReceipt } from 'wagmi'
import { parseEther } from 'viem'
import { tokenContractAddress } from '@/lib/constants'
import tokenAbi from '@/lib/tokenAbi.json'

export function SwapComponent() {
  const [amount, setAmount] = useState('')
  const { writeContract, data: hash, isPending } = useWriteContract()
  const { isLoading: isConfirming, isSuccess } = useWaitForTransactionReceipt({
    hash,
  })

  const handleSwap = async () => {
    if (!amount) return
    try {
      writeContract({
        address: tokenContractAddress as `0x${string}`,
        abi: tokenAbi,
        functionName: 'buyTokens',
        value: parseEther(amount),
      })
    } catch (error) {
      console.error('Swap failed:', error)
    }
  }

  return (
    <div className="flex flex-col gap-2 p-4 border rounded-lg bg-gray-900 border-gray-800">
      <h3 className="text-sm font-semibold text-gray-200">MNTK 충전소</h3>
      <p className="text-xs text-gray-500 mb-2">0.001 ETH = 10,000 MNTK</p>
      <div className="flex gap-2">
        <input
          type="number"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          placeholder="0.001 ETH"
          className="px-2 py-1 text-sm border rounded bg-black border-gray-700 text-green-500 placeholder-gray-600 focus:outline-none focus:border-green-500"
        />
        <button
          onClick={handleSwap}
          disabled={isPending || isConfirming}
          className="px-3 py-1 text-sm text-black bg-green-500 rounded hover:bg-green-600 disabled:opacity-50 font-bold"
        >
          {isPending || isConfirming ? '충전 중...' : '환전'}
        </button>
      </div>
      {isSuccess && <p className="text-xs text-green-500">충전 완료!</p>}
    </div>
  )
}
