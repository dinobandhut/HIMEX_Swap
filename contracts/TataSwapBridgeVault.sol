// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

interface IERC20Bridge {
    function balanceOf(address account) external view returns (uint256);
    function transfer(address to, uint256 value) external returns (bool);
    function transferFrom(address from, address to, uint256 value) external returns (bool);
}

/**
 * @title TataSwapBridgeVault
 * @notice Cross-Chain Lock & Release Bridge Vault for TataSwap Multi-Chain DEX.
 * Supports locking native gas tokens (TATA, BNB, ETH, POL, CORE) and ERC-20/BEP-20 tokens
 * on source chains, plus replay-protected relayer/owner release on destination chains.
 */
contract TataSwapBridgeVault {
    address public owner;
    address public relayer;
    address public feeReceiver;
    uint256 public bridgeFeeBps; // 10 = 0.10% (max 500 = 5%)
    bool public isPaused;
    uint256 public depositNonce;

    mapping(bytes32 => bool) public processedDeposits;

    uint256 private _locked = 1;
    modifier nonReentrant() {
        require(_locked == 1, "TataSwapBridge: reentrant call");
        _locked = 2;
        _;
        _locked = 1;
    }

    modifier onlyOwner() {
        require(msg.sender == owner, "TataSwapBridge: caller is not owner");
        _;
    }

    modifier onlyRelayerOrOwner() {
        require(msg.sender == owner || msg.sender == relayer, "TataSwapBridge: unauthorized relayer");
        _;
    }

    modifier whenNotPaused() {
        require(!isPaused, "TataSwapBridge: paused");
        _;
    }

    event BridgeDeposit(
        bytes32 indexed depositId,
        address indexed sender,
        address indexed recipient,
        address token,
        uint256 netAmount,
        uint256 feeAmount,
        uint256 sourceChainId,
        uint256 destChainId,
        string destSymbol,
        uint256 timestamp
    );

    event BridgeReleased(
        bytes32 indexed depositId,
        address indexed recipient,
        address indexed token,
        uint256 amount,
        uint256 timestamp
    );

    event RelayerUpdated(address indexed oldRelayer, address indexed newRelayer);
    event FeeReceiverUpdated(address indexed oldReceiver, address indexed newReceiver);
    event BridgeFeeUpdated(uint256 oldBps, uint256 newBps);
    event BridgePaused(bool paused);

    constructor(address _feeReceiver, address _relayer, uint256 _bridgeFeeBps) {
        require(_feeReceiver != address(0), "TataSwapBridge: zero feeReceiver");
        require(_bridgeFeeBps <= 500, "TataSwapBridge: fee too high");
        owner = msg.sender;
        feeReceiver = _feeReceiver;
        relayer = _relayer == address(0) ? msg.sender : _relayer;
        bridgeFeeBps = _bridgeFeeBps;
    }

    receive() external payable {}

    function lockNative(
        uint256 destChainId,
        address recipient,
        string calldata destSymbol
    ) external payable nonReentrant whenNotPaused returns (bytes32 depositId) {
        require(msg.value > 0, "TataSwapBridge: zero amount");
        require(recipient != address(0), "TataSwapBridge: zero recipient");
        require(destChainId != block.chainid, "TataSwapBridge: same chain");

        uint256 feeAmount = msg.sender == owner ? 0 : (msg.value * bridgeFeeBps) / 10000;
        uint256 netAmount = msg.value - feeAmount;

        if (feeAmount > 0) {
            (bool feeSent, ) = payable(feeReceiver).call{value: feeAmount}("");
            require(feeSent, "TataSwapBridge: fee transfer failed");
        }

        depositNonce += 1;
        depositId = keccak256(
            abi.encodePacked(block.chainid, destChainId, msg.sender, recipient, address(0), netAmount, depositNonce, block.timestamp)
        );

        emit BridgeDeposit(
            depositId,
            msg.sender,
            recipient,
            address(0),
            netAmount,
            feeAmount,
            block.chainid,
            destChainId,
            destSymbol,
            block.timestamp
        );
    }

    function lockToken(
        address token,
        uint256 amount,
        uint256 destChainId,
        address recipient,
        string calldata destSymbol
    ) external nonReentrant whenNotPaused returns (bytes32 depositId) {
        require(token != address(0), "TataSwapBridge: zero token");
        require(amount > 0, "TataSwapBridge: zero amount");
        require(recipient != address(0), "TataSwapBridge: zero recipient");
        require(destChainId != block.chainid, "TataSwapBridge: same chain");

        require(IERC20Bridge(token).transferFrom(msg.sender, address(this), amount), "TataSwapBridge: transferFrom failed");

        uint256 feeAmount = msg.sender == owner ? 0 : (amount * bridgeFeeBps) / 10000;
        uint256 netAmount = amount - feeAmount;

        if (feeAmount > 0) {
            require(IERC20Bridge(token).transfer(feeReceiver, feeAmount), "TataSwapBridge: fee transfer failed");
        }

        depositNonce += 1;
        depositId = keccak256(
            abi.encodePacked(block.chainid, destChainId, msg.sender, recipient, token, netAmount, depositNonce, block.timestamp)
        );

        emit BridgeDeposit(
            depositId,
            msg.sender,
            recipient,
            token,
            netAmount,
            feeAmount,
            block.chainid,
            destChainId,
            destSymbol,
            block.timestamp
        );
    }

    function releaseNative(
        bytes32 depositId,
        address payable recipient,
        uint256 amount
    ) external nonReentrant onlyRelayerOrOwner {
        require(!processedDeposits[depositId], "TataSwapBridge: already processed");
        require(recipient != address(0), "TataSwapBridge: zero recipient");
        require(address(this).balance >= amount, "TataSwapBridge: insufficient native liquidity");

        processedDeposits[depositId] = true;
        (bool sent, ) = recipient.call{value: amount}("");
        require(sent, "TataSwapBridge: native release failed");

        emit BridgeReleased(depositId, recipient, address(0), amount, block.timestamp);
    }

    function releaseToken(
        bytes32 depositId,
        address token,
        address recipient,
        uint256 amount
    ) external nonReentrant onlyRelayerOrOwner {
        require(!processedDeposits[depositId], "TataSwapBridge: already processed");
        require(token != address(0) && recipient != address(0), "TataSwapBridge: invalid args");
        require(IERC20Bridge(token).balanceOf(address(this)) >= amount, "TataSwapBridge: insufficient token liquidity");

        processedDeposits[depositId] = true;
        require(IERC20Bridge(token).transfer(recipient, amount), "TataSwapBridge: token release failed");

        emit BridgeReleased(depositId, recipient, token, amount, block.timestamp);
    }

    function setRelayer(address _relayer) external onlyOwner {
        require(_relayer != address(0), "TataSwapBridge: zero relayer");
        emit RelayerUpdated(relayer, _relayer);
        relayer = _relayer;
    }

    function setFeeReceiver(address _feeReceiver) external onlyOwner {
        require(_feeReceiver != address(0), "TataSwapBridge: zero feeReceiver");
        emit FeeReceiverUpdated(feeReceiver, _feeReceiver);
        feeReceiver = _feeReceiver;
    }

    function setBridgeFeeBps(uint256 _bps) external onlyOwner {
        require(_bps <= 500, "TataSwapBridge: fee too high");
        emit BridgeFeeUpdated(bridgeFeeBps, _bps);
        bridgeFeeBps = _bps;
    }

    function setPaused(bool _paused) external onlyOwner {
        isPaused = _paused;
        emit BridgePaused(_paused);
    }
}
