# 🪙 My NFT Marketplace (MyMarketPlace)

> **개발자**: 92015374 이태연
> **운영 네트워크**: Ethereum Sepolia Testnet

Sepolia 테스트넷 기반으로 동작하는 탈중앙화 NFT 마켓플레이스 웹 어플리케이션입니다. 사용자는 자체 ERC-20 토큰(`MNTK`)을 획득하고, 직접 이미지를 IPFS에 업로드하여 NFT를 발행(`Mint`)할 수 있으며, 마켓플레이스에서 이를 거래할 수 있습니다.

---

## 🛠️ 기술 스택 (Tech Stack)

### Frontend
- **Framework**: Next.js 16 (App Router)
- **Library**: React 19, TypeScript
- **Styling**: Tailwind CSS v4, PostCSS
- **Blockchain Connectivity**: Wagmi v3, Viem v2, TanStack React Query v5
- **Wallet Connection**: Coinbase Wallet SDK, Gemini Wallet Core

### Smart Contracts (Solidity ^0.8.20)
- **ERC-20 (MyToken)**: 유틸리티 토큰 및 거래 통화 (`MyNewToken`, 심볼: `MNTK`)
- **ERC-721 (MyNFT)**: 마켓의 거래 대상이 되는 NFT (`MyTestNFT`, 심볼: `MTN`)
- **Marketplace (MyNFTMarketplace)**: 리스팅, 구매, 수수료 정산(기본 1%) 및 취소 기능 제공
- **OpenZeppelin**: ERC 표준 계약서 및 Ownable 권한 관리 적용

---

## 🔗 스마트 컨트랙트 배포 정보 (Sepolia Testnet)

| 컨트랙트 이름 | 기능 설명 | 배포 주소 (Address) |
| :--- | :--- | :--- |
| **MyToken** | ERC-20 토큰 (MNTK) 발행, 충전 및 게임 보상 | `0x05d401Fcb7F8a6c797f0454B205EF5e29e084E5D` |
| **MyNFT** | ERC-721 NFT (MTN) 민팅 및 메타데이터 관리 | `0x28b5a0c700Be450b8A324bEB237C5fe594a00E58` |
| **MyNFTMarketplace** | NFT 위임 판매 등록, 구매, 취소 및 수수료 정산 | `0xaAa8b14D259A551b8e964fE22f5d396E4d79D746` |

---

## 🌟 주요 기능 (Key Features)

### 1. 💳 지갑 연결 (Wallet Connect)
- 오른쪽 상단 버튼을 통해 메타마스크, 코인베이스 등 Web3 지갑을 Sepolia 테스트넷에 연결합니다.
- 지갑이 연결되면 사용자의 주소와 ETH 잔액, MNTK 잔액을 실시간으로 확인하고 관리할 수 있습니다.

### 2. 🏪 마켓플레이스 (Marketplace)
- Sepolia 테스트넷 상에서 판매 등록된 모든 NFT 목록(ID 0~19 스캔)을 확인할 수 있습니다.
- **스마트 구매**: 구매 버튼 클릭 시 컨트랙트 승인(Approve)과 구매(Buy) 트랜잭션이 한 번에 매끄럽게 연동되어 동작합니다.
- 판매가 완료되면 구매 금액 중 **수수료(기본 1%)**를 제외한 금액이 판매자에게 전달되고, 수수료는 수령자 주소로 자동 송금됩니다.

### 3. 🎨 내 NFT 관리 및 발행 (My NFT & Minting)
- **IPFS 업로드**: 컴퓨터에서 이미지 파일을 선택하고 이름/설명을 입력하면, 이미지와 메타데이터 JSON 파일이 **Pinata IPFS**에 자동으로 업로드됩니다.
- **민팅(Mint)**: 업로드 후 반환된 IPFS CID(`ipfs://...`)를 이용하여 블록체인 상에서 나만의 NFT를 즉시 발행합니다.
- **판매 등록**: 보유하고 있는 NFT 목록을 확인하고 원하는 가격(MNTK)을 지정하여 마켓플레이스에 등록할 수 있습니다. (최초 등록 시 마켓플레이스 컨트랙트에 권한 위임 트랜잭션 진행)

### 4. 🕹️ 돈벌기 클릭 게임 (Clicker Game)
- 화면을 클릭할 때마다 로컬 상태에 `10 MNTK` 보상이 누적됩니다.
- **지갑으로 받기** 버튼을 누르면 스마트 컨트랙트의 `claimReward` 함수를 호출하여 실제 Sepolia 블록체인에서 MNTK 토큰을 보상으로 수령할 수 있습니다 (트랜잭션 가스비 소모, 1회 최대 10,000 MNTK 제한).

### 5. 💱 MNTK 충전소 (Swap)
- ETH를 지불하여 거래에 사용되는 MNTK 토큰으로 환전할 수 있습니다.
- **환율**: `1 ETH = 10,000,000 MNTK` (예시: `0.001 ETH` 환전 시 `10,000 MNTK` 수령)

---

## 🚀 시작하기 (Getting Started)

### 1. 환경 변수 설정
프로젝트 루트 디렉토리에 `.env.local` 파일을 생성하고 아래의 환경 변수를 설정합니다. (Pinata IPFS 업로드 및 커스텀 RPC 설정용)

```env
# Pinata IPFS API 설정
NEXT_PUBLIC_PINATA_JWT=your_pinata_jwt_token_here
NEXT_PUBLIC_PINATA_GATEWAY=your_pinata_gateway_subdomain.mypinata.cloud

# (선택) 커스텀 Sepolia RPC URL (설정하지 않으면 공개 RPC가 사용됩니다)
NEXT_PUBLIC_SEPOLIA_RPC_URL=https://sepolia.infura.io/v3/your_project_id
```

### 2. 패키지 설치
```bash
npm install
```

### 3. 개발 서버 실행
```bash
npm run dev
```

브라우저에서 [http://localhost:3000](http://localhost:3000)을 열어 웹 애플리케이션을 확인합니다.

---

## 📂 프로젝트 디렉토리 구조
```text
MyMarketPlace/
├── contracts/               # Solidity 스마트 컨트랙트 코드
│   ├── MyNFT.sol            # ERC-721 NFT 구현
│   ├── MyToken.sol          # ERC-20 토큰 구현 (환전 및 게임 보상 포함)
│   └── MyNFTMarketplace.sol # 마켓플레이스 거래 로직 (수수료 시스템 포함)
├── src/
│   ├── app/                 # Next.js App Router (Layout, Page, Global CSS)
│   ├── components/          # React 컴포넌트
│   │   ├── Marketplace.tsx  # NFT 거래 마켓 컴포넌트
│   │   ├── MyNFT.tsx        # NFT 발행(IPFS 연동) 및 내 목록 보기 컴포넌트
│   │   ├── Game.tsx         # MNTK 채굴 클릭 게임 컴포넌트
│   │   ├── SwapComponent.tsx# MNTK 충전(ETH -> MNTK 스왑) 컴포넌트
│   │   ├── Profile.tsx      # 내 주소 및 잔액 조회 컴포넌트
│   │   └── WalletConnect.tsx# 지갑 연결 컴포넌트
│   └── lib/                 # 블록체인 & IPFS 유틸리티 함수 및 ABI
│       ├── constants.ts     # 컨트랙트 주소 및 네트워크 상수 설정
│       ├── contracts.ts     # Wagmi/Viem 기반 컨트랙트 상호작용 로직
│       ├── ipfs.ts          # Pinata를 통한 이미지/메타데이터 IPFS 업로드 유틸
│       └── wagmi.ts         # Wagmi Config 설정
└── package.json
```
