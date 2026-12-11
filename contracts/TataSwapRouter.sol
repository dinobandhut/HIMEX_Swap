// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "./TataSwapFactory.sol";
import "./TataSwapPool.sol";

interface IWETHMinimal {
    function deposit() external payable;
    function withdraw(uint256 wad) external;
    function transfer(address to, uint256 value) external returns (bool);
}

contract TataSwapRouter {
    address public immutable factory;
    address public immutable WETH;

    modifier checkDeadline(uint256 deadline) {
        require(block.timestamp <= deadline, "TataSwap: EXPIRED_DEADLINE");
        _;
    }

    constructor(address _factory, address _WETH) {
        require(_factory != address(0), "TataSwap: ZERO_FACTORY");
        require(_WETH != address(0), "TataSwap: ZERO_WETH");
        factory = _factory;
        WETH = _WETH;
    }

    receive() external payable {
        require(msg.sender == WETH, "TataSwap: ONLY_WETH");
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
        require(amountADesired >= amountAMin, "TataSwap: INSUFFICIENT_A_AMOUNT");
        require(amountBDesired >= amountBMin, "TataSwap: INSUFFICIENT_B_AMOUNT");

        address pool = TataSwapFactory(factory).getPool(tokenA, tokenB, feeTier);
        if (pool == address(0)) {
            pool = TataSwapFactory(factory).createPool(tokenA, tokenB, feeTier);
        }

        require(IERC20Minimal(tokenA).transferFrom(msg.sender, pool, amountADesired), "TataSwap: TRANSFER_A_FAILED");
        require(IERC20Minimal(tokenB).transferFrom(msg.sender, pool, amountBDesired), "TataSwap: TRANSFER_B_FAILED");

        liquidity = TataSwapPool(pool).mint(to);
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
        require(amountTokenDesired >= amountTokenMin, "TataSwap: INSUFFICIENT_TOKEN_AMOUNT");
        require(msg.value >= amountETHMin && msg.value > 0, "TataSwap: INSUFFICIENT_ETH_AMOUNT");

        address pool = TataSwapFactory(factory).getPool(token, WETH, feeTier);
        if (pool == address(0)) {
            pool = TataSwapFactory(factory).createPool(token, WETH, feeTier);
        }

        require(IERC20Minimal(token).transferFrom(msg.sender, pool, amountTokenDesired), "TataSwap: TRANSFER_TOKEN_FAILED");
        IWETHMinimal(WETH).deposit{value: msg.value}();
        require(IWETHMinimal(WETH).transfer(pool, msg.value), "TataSwap: TRANSFER_WETH_FAILED");

        liquidity = TataSwapPool(pool).mint(to);
        amountToken = amountTokenDesired;
        amountETH = msg.value;
    }

    function swapExactTokensForTokens(
        uint256 amountIn,
        uint256 amountOutMin,
        address[] calldata path,
        uint24[] calldata feeTiers,
        address to,
        uint256 deadline
    ) external checkDeadline(deadline) returns (uint256[] memory amounts) {
        require(path.length >= 2 && feeTiers.length == path.length - 1, "TataSwap: INVALID_PATH");
        amounts = new uint256[](path.length);
        amounts[0] = amountIn;

        address firstPool = TataSwapFactory(factory).getPool(path[0], path[1], feeTiers[0]);
        require(firstPool != address(0), "TataSwap: NO_POOL");

        require(
            IERC20Minimal(path[0]).transferFrom(msg.sender, firstPool, amountIn),
            "TataSwap: TRANSFER_IN_FAILED"
        );

        _swap(amounts, path, feeTiers, to);
        require(amounts[amounts.length - 1] >= amountOutMin, "TataSwap: INSUFFICIENT_OUTPUT_AMOUNT");
    }

    function swapExactETHForTokens(
        uint256 amountOutMin,
        address[] calldata path,
        uint24[] calldata feeTiers,
        address to,
        uint256 deadline
    ) external payable checkDeadline(deadline) returns (uint256[] memory amounts) {
        require(path.length >= 2 && feeTiers.length == path.length - 1, "TataSwap: INVALID_PATH");
        require(path[0] == WETH, "TataSwap: INVALID_NATIVE_PATH");
        require(msg.value > 0, "TataSwap: ZERO_NATIVE_INPUT");

        amounts = new uint256[](path.length);
        amounts[0] = msg.value;

        address firstPool = TataSwapFactory(factory).getPool(path[0], path[1], feeTiers[0]);
        require(firstPool != address(0), "TataSwap: NO_POOL");

        IWETHMinimal(WETH).deposit{value: msg.value}();
        require(IWETHMinimal(WETH).transfer(firstPool, msg.value), "TataSwap: TRANSFER_IN_FAILED");

        _swap(amounts, path, feeTiers, to);
        require(amounts[amounts.length - 1] >= amountOutMin, "TataSwap: INSUFFICIENT_OUTPUT_AMOUNT");
    }

    function swapExactTokensForETH(
        uint256 amountIn,
        uint256 amountOutMin,
        address[] calldata path,
        uint24[] calldata feeTiers,
        address to,
        uint256 deadline
    ) external checkDeadline(deadline) returns (uint256[] memory amounts) {
        require(path.length >= 2 && feeTiers.length == path.length - 1, "TataSwap: INVALID_PATH");
        require(path[path.length - 1] == WETH, "TataSwap: INVALID_NATIVE_PATH");

        amounts = new uint256[](path.length);
        amounts[0] = amountIn;

        address firstPool = TataSwapFactory(factory).getPool(path[0], path[1], feeTiers[0]);
        require(firstPool != address(0), "TataSwap: NO_POOL");

        require(IERC20Minimal(path[0]).transferFrom(msg.sender, firstPool, amountIn), "TataSwap: TRANSFER_IN_FAILED");

        _swap(amounts, path, feeTiers, address(this));
        uint256 amountOut = amounts[amounts.length - 1];
        require(amountOut >= amountOutMin, "TataSwap: INSUFFICIENT_OUTPUT_AMOUNT");

        IWETHMinimal(WETH).withdraw(amountOut);
        (bool sent, ) = payable(to).call{value: amountOut}("");
        require(sent, "TataSwap: NATIVE_OUT_FAILED");
    }

    function _swap(
        uint256[] memory amounts,
        address[] calldata path,
        uint24[] calldata feeTiers,
        address _to
    ) internal {
        for (uint256 i = 0; i < path.length - 1; i++) {
            address pool = TataSwapFactory(factory).getPool(path[i], path[i + 1], feeTiers[i]);
            require(pool != address(0), "TataSwap: NO_POOL");

            (address token0, ) = path[i] < path[i + 1] ? (path[i], path[i + 1]) : (path[i + 1], path[i]);
            (uint112 reserve0, uint112 reserve1, ) = TataSwapPool(pool).getReserves();
            (uint256 reserveIn, uint256 reserveOut) = path[i] == token0 ? (reserve0, reserve1) : (reserve1, reserve0);

            uint256 amountInWithFee = amounts[i] * (1000000 - uint256(feeTiers[i]));
            amounts[i + 1] = (amountInWithFee * reserveOut) / ((reserveIn * 1000000) + amountInWithFee);

            address recipient = i < path.length - 2
                ? TataSwapFactory(factory).getPool(path[i + 1], path[i + 2], feeTiers[i + 1])
                : _to;
            require(recipient != address(0), "TataSwap: NO_NEXT_POOL");

            (uint256 amount0Out, uint256 amount1Out) = path[i] == token0
                ? (uint256(0), amounts[i + 1])
                : (amounts[i + 1], uint256(0));
            TataSwapPool(pool).swap(amount0Out, amount1Out, recipient);
        }
    }
}
