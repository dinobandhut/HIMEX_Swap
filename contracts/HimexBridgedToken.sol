// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

/**
 * @title HimexBridgedToken
 * @notice Reusable ERC-20 token contract for deploying bridged/wrapped assets on HIMEX Smart Chain
 * (e.g., BNB, ETH, BTCB, POL, CORE, CAKE). Pass whole-token initial supply in constructor.
 */
contract HimexBridgedToken {
    string public name;
    string public symbol;
    uint8 public immutable decimals;
    uint256 public totalSupply;
    address public owner;

    mapping(address => uint256) public balanceOf;
    mapping(address => mapping(address => uint256)) public allowance;

    event Transfer(address indexed from, address indexed to, uint256 value);
    event Approval(address indexed owner, address indexed spender, uint256 value);
    event OwnershipTransferred(address indexed previousOwner, address indexed newOwner);

    modifier onlyOwner() {
        require(msg.sender == owner, "HimexBridgedToken: caller is not owner");
        _;
    }

    constructor(
        string memory _name,
        string memory _symbol,
        uint8 _decimals,
        uint256 _initialSupplyWholeTokens
    ) {
        owner = msg.sender;
        name = _name;
        symbol = _symbol;
        decimals = _decimals;

        if (_initialSupplyWholeTokens > 0) {
            uint256 supply = _initialSupplyWholeTokens * (10 ** uint256(_decimals));
            totalSupply = supply;
            balanceOf[msg.sender] = supply;
            emit Transfer(address(0), msg.sender, supply);
        }
    }

    function approve(address spender, uint256 value) external returns (bool) {
        allowance[msg.sender][spender] = value;
        emit Approval(msg.sender, spender, value);
        return true;
    }

    function transfer(address to, uint256 value) external returns (bool) {
        return _transfer(msg.sender, to, value);
    }

    function transferFrom(address from, address to, uint256 value) external returns (bool) {
        uint256 allowed = allowance[from][msg.sender];
        if (allowed != type(uint256).max) {
            require(allowed >= value, "HimexBridgedToken: insufficient allowance");
            allowance[from][msg.sender] = allowed - value;
        }
        return _transfer(from, to, value);
    }

    function mint(address to, uint256 amount) external onlyOwner returns (bool) {
        require(to != address(0), "HimexBridgedToken: zero recipient");
        totalSupply += amount;
        balanceOf[to] += amount;
        emit Transfer(address(0), to, amount);
        return true;
    }

    function burn(uint256 amount) external returns (bool) {
        require(balanceOf[msg.sender] >= amount, "HimexBridgedToken: insufficient balance");
        balanceOf[msg.sender] -= amount;
        totalSupply -= amount;
        emit Transfer(msg.sender, address(0), amount);
        return true;
    }

    function transferOwnership(address newOwner) external onlyOwner {
        require(newOwner != address(0), "HimexBridgedToken: zero owner");
        emit OwnershipTransferred(owner, newOwner);
        owner = newOwner;
    }

    function _transfer(address from, address to, uint256 value) internal returns (bool) {
        require(to != address(0), "HimexBridgedToken: zero recipient");
        require(balanceOf[from] >= value, "HimexBridgedToken: insufficient balance");
        balanceOf[from] -= value;
        balanceOf[to] += value;
        emit Transfer(from, to, value);
        return true;
    }
}
