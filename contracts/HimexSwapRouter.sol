// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "./HimexSwapFactory.sol";
import "./HimexSwapPool.sol";

interface IWETHMinimal {
    function deposit() external payable;
    function withdraw(uint256 wad) external;
    function transfer(address to, uint256 value) external returns (bool);
}

contract HimexSwapRouter {
    address public immutable factory;
    address public immutable WETH; // WHMX on HIMEX Smart Chain

    modifier checkDeadline(uint256 deadline) {
        require(block.timestamp <= deadline, "HimexSwap: EXPIRED_DEADLINE");
        _;
    }

    constructor(address _factory, address _WETH) {
        require(_factory != address(0), "HimexSwap: ZERO_FACTORY");
        require(_WETH != address(0), "HimexSwap: ZERO_WETH");
        factory = _factory;
        WETH = _WETH;
    }

    receive() external payable {
        require(msg.sender == WETH, "HimexSwap: ONLY_WETH");
    }

    function addLiquidity(
        address tokenA,
        address tokenB,
        uint24 feeTier,
        uint256 amountADesired,
        uint256 amountBDesired,
        uint256 amountAMin,
        uint256 amountBMin,
        address to,
        uint256 deadline
    ) external checkDeadline(deadline) returns (uint256 amountA, uint256 amountB, uint256 liquidity) {
        require(amountADesired >= amountAMin, "HimexSwap: INSUFFICIENT_A_AMOUNT");
        require(amountBDesired >= amountBMin, "HimexSwap: INSUFFICIENT_B_AMOUNT");

        address pool = HimexSwapFactory(factory).getPool(tokenA, tokenB, feeTier);
        if (pool == address(0)) {
            pool = HimexSwapFactory(factory).createPool(tokenA, tokenB, feeTier);
        }

        require(IERC20Minimal(tokenA).transferFrom(msg.sender, pool, amountADesired), "HimexSwap: TRANSFER_A_FAILED");
        require(IERC20Minimal(tokenB).transferFrom(msg.sender, pool, amountBDesired), "HimexSwap: TRANSFER_B_FAILED");

        liquidity = HimexSwapPool(pool).mint(to);
        amountA = amountADesired;
        amountB = amountBDesired;
    }

    function addLiquidityETH(
        address token,
        uint24 feeTier,
        uint256 amountTokenDesired,
        uint256 amountTokenMin,
        uint256 amountETHMin,
        address to,
        uint256 deadline
    ) external payable checkDeadline(deadline) returns (uint256 amountToken, uint256 amountETH, uint256 liquidity) {
        require(amountTokenDesired >= amountTokenMin, "HimexSwap: INSUFFICIENT_TOKEN_AMOUNT");
        require(msg.value >= amountETHMin && msg.value > 0, "HimexSwap: INSUFFICIENT_ETH_AMOUNT");

        address pool = HimexSwapFactory(factory).getPool(token, WETH, feeTier);
        if (pool == address(0)) {
            pool = HimexSwapFactory(factory).createPool(token, WETH, feeTier);
        }

        require(IERC20Minimal(token).transferFrom(msg.sender, pool, amountTokenDesired), "HimexSwap: TRANSFER_TOKEN_FAILED");
        IWETHMinimal(WETH).deposit{value: msg.value}();
        require(IWETHMinimal(WETH).transfer(pool, msg.value), "HimexSwap: TRANSFER_WETH_FAILED");

        liquidity = HimexSwapPool(pool).mint(to);
        amountToken = amountTokenDesired;
        amountETH = msg.value;
    }

    function removeLiquidity(
        address tokenA,
        address tokenB,
        uint24 feeTier,
        uint256 liquidity,
        uint256 amountAMin,
        uint256 amountBMin,
        address to,
        uint256 deadline
    ) public checkDeadline(deadline) returns (uint256 amountA, uint256 amountB) {
        address pool = HimexSwapFactory(factory).getPool(tokenA, tokenB, feeTier);
        require(pool != address(0), "HimexSwap: NO_POOL");
        require(HimexSwapPool(pool).transferFrom(msg.sender, pool, liquidity), "HimexSwap: LP_TRANSFER_FAILED");

        (uint256 amount0, uint256 amount1) = HimexSwapPool(pool).burn(to);
        (address token0, ) = tokenA < tokenB ? (tokenA, tokenB) : (tokenB, tokenA);
        (amountA, amountB) = tokenA == token0 ? (amount0, amount1) : (amount1, amount0);
        require(amountA >= amountAMin, "HimexSwap: INSUFFICIENT_A_AMOUNT");
        require(amountB >= amountBMin, "HimexSwap: INSUFFICIENT_B_AMOUNT");
    }

    function removeLiquidityETH(
        address token,
        uint24 feeTier,
        uint256 liquidity,
        uint256 amountTokenMin,
        uint256 amountETHMin,
        address to,
        uint256 deadline
    ) public checkDeadline(deadline) returns (uint256 amountToken, uint256 amountETH) {
        (amountToken, amountETH) = removeLiquidity(
            token,
            WETH,
            feeTier,
            liquidity,
            amountTokenMin,
            amountETHMin,
            address(this),
            deadline
        );
        require(IERC20Minimal(token).transfer(to, amountToken), "HimexSwap: TRANSFER_TOKEN_FAILED");
        IWETHMinimal(WETH).withdraw(amountETH);
        (bool sent, ) = payable(to).call{value: amountETH}("");
        require(sent, "HimexSwap: NATIVE_OUT_FAILED");
    }

    function swapExactTokensForTokens(
        uint256 amountIn,
        uint256 amountOutMin,
        address[] calldata path,
        uint24[] calldata feeTiers,
        address to,
        uint256 deadline
    ) external checkDeadline(deadline) returns (uint256[] memory amounts) {
        require(path.length >= 2 && feeTiers.length == path.length - 1, "HimexSwap: INVALID_PATH");
        amounts = new uint256[](path.length);
        amounts[0] = amountIn;

        address firstPool = HimexSwapFactory(factory).getPool(path[0], path[1], feeTiers[0]);
        require(firstPool != address(0), "HimexSwap: NO_POOL");

        require(
            IERC20Minimal(path[0]).transferFrom(msg.sender, firstPool, amountIn),
            "HimexSwap: TRANSFER_IN_FAILED"
        );

        _swap(amounts, path, feeTiers, to);
        require(amounts[amounts.length - 1] >= amountOutMin, "HimexSwap: INSUFFICIENT_OUTPUT_AMOUNT");
    }

    function swapExactETHForTokens(
        uint256 amountOutMin,
        address[] calldata path,
        uint24[] calldata feeTiers,
        address to,
        uint256 deadline
    ) external payable checkDeadline(deadline) returns (uint256[] memory amounts) {
        require(path.length >= 2 && feeTiers.length == path.length - 1, "HimexSwap: INVALID_PATH");
        require(path[0] == WETH, "HimexSwap: INVALID_NATIVE_PATH");
        require(msg.value > 0, "HimexSwap: ZERO_NATIVE_INPUT");

        amounts = new uint256[](path.length);
        amounts[0] = msg.value;

        address firstPool = HimexSwapFactory(factory).getPool(path[0], path[1], feeTiers[0]);
        require(firstPool != address(0), "HimexSwap: NO_POOL");

        IWETHMinimal(WETH).deposit{value: msg.value}();
        require(IWETHMinimal(WETH).transfer(firstPool, msg.value), "HimexSwap: TRANSFER_IN_FAILED");

        _swap(amounts, path, feeTiers, to);
        require(amounts[amounts.length - 1] >= amountOutMin, "HimexSwap: INSUFFICIENT_OUTPUT_AMOUNT");
    }

    function swapExactTokensForETH(
        uint256 amountIn,
        uint256 amountOutMin,
        address[] calldata path,
        uint24[] calldata feeTiers,
        address to,
        uint256 deadline
    ) external checkDeadline(deadline) returns (uint256[] memory amounts) {
        require(path.length >= 2 && feeTiers.length == path.length - 1, "HimexSwap: INVALID_PATH");
        require(path[path.length - 1] == WETH, "HimexSwap: INVALID_NATIVE_PATH");

        amounts = new uint256[](path.length);
        amounts[0] = amountIn;

        address firstPool = HimexSwapFactory(factory).getPool(path[0], path[1], feeTiers[0]);
        require(firstPool != address(0), "HimexSwap: NO_POOL");

        require(IERC20Minimal(path[0]).transferFrom(msg.sender, firstPool, amountIn), "HimexSwap: TRANSFER_IN_FAILED");

        _swap(amounts, path, feeTiers, address(this));
        uint256 amountOut = amounts[amounts.length - 1];
        require(amountOut >= amountOutMin, "HimexSwap: INSUFFICIENT_OUTPUT_AMOUNT");

        IWETHMinimal(WETH).withdraw(amountOut);
        (bool sent, ) = payable(to).call{value: amountOut}("");
        require(sent, "HimexSwap: NATIVE_OUT_FAILED");
    }

    function _swap(
        uint256[] memory amounts,
        address[] calldata path,
        uint24[] calldata feeTiers,
        address _to
    ) internal {
        for (uint256 i = 0; i < path.length - 1; i++) {
            address pool = HimexSwapFactory(factory).getPool(path[i], path[i + 1], feeTiers[i]);
            require(pool != address(0), "HimexSwap: NO_POOL");

            (address token0, ) = path[i] < path[i + 1] ? (path[i], path[i + 1]) : (path[i + 1], path[i]);
            (uint112 reserve0, uint112 reserve1, ) = HimexSwapPool(pool).getReserves();
            (uint256 reserveIn, uint256 reserveOut) = path[i] == token0 ? (reserve0, reserve1) : (reserve1, reserve0);

            uint256 amountInWithFee = amounts[i] * (1000000 - uint256(feeTiers[i]));
            amounts[i + 1] = (amountInWithFee * reserveOut) / ((reserveIn * 1000000) + amountInWithFee);

            address recipient = i < path.length - 2
                ? HimexSwapFactory(factory).getPool(path[i + 1], path[i + 2], feeTiers[i + 1])
                : _to;
            require(recipient != address(0), "HimexSwap: NO_NEXT_POOL");

            (uint256 amount0Out, uint256 amount1Out) = path[i] == token0
                ? (uint256(0), amounts[i + 1])
                : (amounts[i + 1], uint256(0));
            HimexSwapPool(pool).swap(amount0Out, amount1Out, recipient);
        }
    }
}
