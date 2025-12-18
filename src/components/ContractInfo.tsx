'use client'

import {
  tokenContractAddress,
  nftContractAddress,
  marketplaceContractAddress,
} from '@/lib/constants'

export function ContractInfo() {
  const contracts = [
    { name: 'Token Contract', address: tokenContractAddress, type: 'ERC20' },
    { name: 'NFT Contract', address: nftContractAddress, type: 'ERC721' },
    {
      name: 'Marketplace Contract',
      address: marketplaceContractAddress,
      type: 'Marketplace',
    },
  ]

  return (
    <div className="space-y-6">
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 overflow-hidden">
        <div className="p-6 border-b border-gray-100 dark:border-gray-700">
          <h2 className="text-xl font-bold text-gray-900 dark:text-white">
            컨트랙트 정보
          </h2>
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
            이 마켓플레이스에서 사용되는 스마트 컨트랙트 주소입니다.
          </p>
        </div>
        <div className="divide-y divide-gray-100 dark:divide-gray-700">
          {contracts.map((contract) => (
            <div key={contract.address} className="p-6 hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="font-semibold text-gray-900 dark:text-white">
                      {contract.name}
                    </h3>
                    <span className="px-2 py-0.5 text-xs font-medium bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300 rounded-full">
                      {contract.type}
                    </span>
                  </div>
                  <p className="mt-1 font-mono text-sm text-gray-500 dark:text-gray-400 break-all">
                    {contract.address}
                  </p>
                </div>
                <a
                  href={`https://sepolia.etherscan.io/address/${contract.address}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-sm font-medium text-blue-600 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300 flex items-center gap-1"
                >
                  Etherscan에서 보기
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                  </svg>
                </a>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
