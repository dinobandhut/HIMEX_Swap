// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "./HimexSwapPool.sol";

contract HimexSwapFactory {
    address public owner;
    address public feeReceiver;

    mapping(address => mapping(address => mapping(uint24 => address))) public getPool;
    address[] public allPools;

    event PoolCreated(
        address indexed token0,
        address indexed token1,
        uint24 indexed feeTier,
        address pool,
        uint256 allPoolsLength
    );

    constructor(address _feeReceiver) {
        require(_feeReceiver != address(0), "HimexSwap: ZERO_ADDRESS");
        owner = msg.sender;
        feeReceiver = _feeReceiver;
    }

    function createPool(
        address tokenA,
        address tokenB,
        uint24 feeTier
    ) external returns (address pool) {
        require(tokenA != tokenB, "HimexSwap: IDENTICAL_ADDRESSES");
        require(feeTier > 0 && feeTier <= 100000, "HimexSwap: INVALID_FEE");
        (address token0, address token1) = tokenA < tokenB ? (tokenA, tokenB) : (tokenB, tokenA);
        require(token0 != address(0), "HimexSwap: ZERO_ADDRESS");
        require(getPool[token0][token1][feeTier] == address(0), "HimexSwap: POOL_EXISTS");

        pool = address(new HimexSwapPool(token0, token1, feeTier));
        getPool[token0][token1][feeTier] = pool;
        getPool[token1][token0][feeTier] = pool; // populate mapping in the reverse direction
        allPools.push(pool);

        emit PoolCreated(token0, token1, feeTier, pool, allPools.length);
    }

    function allPoolsLength() external view returns (uint256) {
        return allPools.length;
    }
}
