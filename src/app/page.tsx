'use client'

import { WalletConnect } from '@/components/WalletConnect'
import { MyNFT } from '@/components/MyNFT'
import { Marketplace } from '@/components/Marketplace'
import { Profile } from '@/components/Profile'
import { ContractInfo } from '@/components/ContractInfo'
import { Game } from '@/components/Game'
import { useState } from 'react'

export default function Home() {
  const [activeTab, setActiveTab] = useState<
    'marketplace' | 'mynft' | 'profile' | 'contracts' | 'game'
  >('marketplace')

  return (
    <div className="min-h-screen bg-black text-gray-100">
      {/* 헤더 */}
      <header className="bg-gray-900 border-b border-gray-800 shadow-sm">
  <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
    <div className="flex justify-between items-center">
      
      {/* 왼쪽 텍스트 묶음 */}
      <div className="flex flex-col">
        <h1 className="text-2xl font-bold text-green-500">
          My NFT Marketplace
        </h1>
        <span className="text-sm text-green-400">
          92015374 이태연
        </span>
      </div>

      {/* 오른쪽 */}
      <WalletConnect />
    </div>
  </div>
</header>


      {/* 탭 네비게이션 */}
      <nav className="bg-gray-900 border-b border-gray-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex space-x-8">
            <button
              onClick={() => setActiveTab('marketplace')}
              className={`py-4 px-1 border-b-2 font-bold text-base ${
                activeTab === 'marketplace'
                  ? 'border-green-500 text-green-500'
                  : 'border-transparent text-gray-400 hover:text-green-400 hover:border-gray-700'
              }`}
            >
              마켓플레이스
            </button>
            <button
              onClick={() => setActiveTab('mynft')}
              className={`py-4 px-1 border-b-2 font-bold text-base ${
                activeTab === 'mynft'
                  ? 'border-green-500 text-green-500'
                  : 'border-transparent text-gray-400 hover:text-green-400 hover:border-gray-700'
              }`}
            >
              내 NFT
            </button>
            <button
              onClick={() => setActiveTab('profile')}
              className={`py-4 px-1 border-b-2 font-bold text-base ${
                activeTab === 'profile'
                  ? 'border-green-500 text-green-500'
                  : 'border-transparent text-gray-400 hover:text-green-400 hover:border-gray-700'
              }`}
            >
              내 프로필
            </button>
            <button
              onClick={() => setActiveTab('game')}
              className={`py-4 px-1 border-b-2 font-bold text-base ${
                activeTab === 'game'
                  ? 'border-green-500 text-green-500'
                  : 'border-transparent text-gray-400 hover:text-green-400 hover:border-gray-700'
              }`}
            >
              돈벌기 게임
            </button>
            <button
              onClick={() => setActiveTab('contracts')}
              className={`py-4 px-1 border-b-2 font-bold text-base ${
                activeTab === 'contracts'
                  ? 'border-green-500 text-green-500'
                  : 'border-transparent text-gray-400 hover:text-green-400 hover:border-gray-700'
              }`}
            >
              컨트랙트 정보
            </button>
          </div>
        </div>
      </nav>

      {/* 메인 컨텐츠 */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* 탭별 컨텐츠 */}
        {activeTab === 'marketplace' && <Marketplace />}
        {activeTab === 'mynft' && <MyNFT />}
        {activeTab === 'profile' && <Profile />}
        {activeTab === 'game' && <Game />}
        {activeTab === 'contracts' && <ContractInfo />}
      </main>

      {/* 푸터 */}
      <footer className="bg-gray-900 border-t border-gray-800 mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <p className="text-center text-gray-500 text-sm">
            Sepolia 테스트넷에서 운영 중
          </p>
        </div>
      </footer>
    </div>
  )
}
