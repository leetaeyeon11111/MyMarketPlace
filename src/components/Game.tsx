'use client'

import { useState } from 'react'
import { parseUnits } from 'viem'
import { claimTokenReward } from '@/lib/contracts'
import { useAccount } from 'wagmi'

export function Game() {
  const { isConnected } = useAccount()
  const [accumulatedReward, setAccumulatedReward] = useState(0)
  const [isClaiming, setIsClaiming] = useState(false)

  // 1 Click = 10 MNTK
  const REWARD_PER_CLICK = 10

  const handleClick = () => {
    setAccumulatedReward((prev) => prev + REWARD_PER_CLICK)
  }

  const handleClaim = async () => {
    if (accumulatedReward === 0) return

    try {
      setIsClaiming(true)
      // Convert to BigInt with 18 decimals
      // accumulatedReward is integer MNTK, so we multiply by 10^18 (parseUnits)
      const amount = parseUnits(accumulatedReward.toString(), 18)
      
      await claimTokenReward(amount)
      
      alert(`${accumulatedReward} MNTK가 지급되었습니다!`)
      setAccumulatedReward(0) // Reset after success
    } catch (error) {
      console.error('보상 수령 실패:', error)
      alert('보상 수령 중 오류가 발생했습니다.')
    } finally {
      setIsClaiming(false)
    }
  }

  if (!isConnected) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-500 dark:text-gray-400">
          게임을 하려면 지갑을 연결해주세요.
        </p>
      </div>
    )
  }

  return (
    <div className="flex flex-col items-center justify-center space-y-8 py-12">
      <div className="text-center space-y-2">
        <h2 className="text-3xl font-bold text-white dark:text-white">
          🖱️ 돈벌기 클릭 게임
        </h2>
        <p className="text-gray-500">클릭할 때마다 10 MNTK가 쌓입니다!</p>
      </div>

      <div className="bg-gray-900 p-8 rounded-2xl shadow-lg border border-gray-800 w-full max-w-md text-center">
        <div className="mb-8">
          <p className="text-sm text-gray-400 mb-2">현재 모은 보상</p>
          <div className="text-5xl font-black text-green-500">
            {accumulatedReward.toLocaleString()} <span className="text-2xl">MNTK</span>
          </div>
        </div>

        <button
          onClick={handleClick}
          className="w-full py-6 text-xl font-bold text-black bg-gradient-to-r from-green-400 to-green-600 rounded-xl hover:from-green-500 hover:to-green-700 transform hover:scale-105 transition-all shadow-md active:scale-95 mb-4"
        >
          클릭해서 돈 벌기! (+10)
        </button>

        <button
          onClick={handleClaim}
          disabled={accumulatedReward === 0 || isClaiming}
          className="w-full py-3 text-sm font-medium text-gray-300 bg-gray-800 rounded-lg hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors border border-gray-700"
        >
          {isClaiming ? '보상 전송 중...' : '지갑으로 받기 (트랜잭션)'}
        </button>
      </div>
    </div>
  )
}
