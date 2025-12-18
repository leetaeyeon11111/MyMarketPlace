// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

// OpenZeppelin 라이브러리에서 ERC20과 Ownable 계약을 가져옵니다.
import "@openzeppelin/contracts/token/ERC20/ERC20.sol";
import "@openzeppelin/contracts/access/Ownable.sol"; 

/**
 * @title MyToken
 * @dev Sepolia 테스트를 위한 기본적인 ERC-20 토큰 구현입니다.
 */
contract MyToken is ERC20, Ownable {
    // 토큰은 18자리 소수점(decimals)을 사용합니다.
    // 초기 공급량: 1,000,000 * 10^18
    uint256 private constant INITIAL_SUPPLY = 1_000_000 * 10**18;

    // 생성자: 토큰 이름과 심볼을 설정하고, 배포자에게 초기 공급량을 발행합니다.
    // 배포자는 자동으로 토큰의 소유자(Owner)가 됩니다.
    constructor(address initialOwner)
        ERC20("MyNewToken", "MNTK")
        Ownable(initialOwner)
    {
        // 초기 물량을 컨트랙트 자신에게 발행 (판매용)
        _mint(address(this), INITIAL_SUPPLY);
    }

    // 환율: 1 ETH = 10,000,000 MNTK
    // 즉, 0.001 ETH = 10,000 MNTK
    uint256 public constant RATE = 10_000_000;

    // ETH를 받고 MNTK를 주는 함수 (환전)
    function buyTokens() public payable {
        require(msg.value > 0, "Send ETH to buy tokens");
        
        uint256 tokenAmount = msg.value * RATE;
        
        // 컨트랙트가 보유한 토큰이 충분한지 확인
        require(balanceOf(address(this)) >= tokenAmount, "Not enough tokens in reserve");

        // 요청자에게 토큰 전송
        _transfer(address(this), msg.sender, tokenAmount);
    }

    // 쌓인 ETH 인출 함수 (Owner 전용)
    function withdraw() public onlyOwner {
        (bool success, ) = owner().call{value: address(this).balance}("");
        require(success, "Withdraw failed");
    }
    
    // 게임 보상 지급 함수 (누구나 호출 가능)
    function claimReward(uint256 amount) public {
        require(amount > 0, "Amount must be greater than 0");
        // 보호장치: 한 번에 너무 많은 토큰 발행 방지 (예: 최대 10,000 MNTK)
        require(amount <= 10000 * 10**decimals(), "Amount exceeds limit");
        _mint(msg.sender, amount);
    }

    // 이 컨트랙트가 ETH를 받을 수 있도록 설정
    receive() external payable {
        buyTokens();
    }
}
