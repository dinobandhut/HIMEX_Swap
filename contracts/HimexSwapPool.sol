// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

interface IERC20Minimal {
    function transfer(address to, uint256 value) external returns (bool);
    function transferFrom(address from, address to, uint256 value) external returns (bool);
    function balanceOf(address account) external view returns (uint256);
}

contract HimexSwapPool {
    address public immutable factory;
    address public immutable token0;
    address public immutable token1;
    uint24 public immutable feeTier; // 500 = 0.05%, 3000 = 0.3%, 10000 = 1.0%

    uint112 private reserve0;
    uint112 private reserve1;
    uint32 private blockTimestampLast;

    string public constant name = "HIMEX Swap LP";
    string public constant symbol = "HMX-LP";
    uint8 public constant decimals = 18;

    uint256 public totalSupply;
    mapping(address => uint256) public balanceOf;
    mapping(address => mapping(address => uint256)) public allowance;

    uint256 private _locked = 1;
    modifier nonReentrant() {
        require(_locked == 1, "HimexSwap: reentrant call");
        _locked = 2;
        _;
        _locked = 1;
    }

    event Approval(address indexed owner, address indexed spender, uint256 value);
    event Transfer(address indexed from, address indexed to, uint256 value);
    event Mint(address indexed sender, uint256 amount0, uint256 amount1);
    event Burn(address indexed sender, uint256 amount0, uint256 amount1, address indexed to);
    event Swap(
        address indexed sender,
        uint256 amount0In,
        uint256 amount1In,
        uint256 amount0Out,
        uint256 amount1Out,
        address indexed to
    );
    event Sync(uint112 reserve0, uint112 reserve1);

    constructor(address _token0, address _token1, uint24 _feeTier) {
        factory = msg.sender;
        token0 = _token0;
        token1 = _token1;
        feeTier = _feeTier;
    }

    function approve(address spender, uint256 value) external returns (bool) {
        allowance[msg.sender][spender] = value;
        emit Approval(msg.sender, spender, value);
        return true;
    }

    function transfer(address to, uint256 value) external returns (bool) {
        return _transferLP(msg.sender, to, value);
    }

    function transferFrom(address from, address to, uint256 value) external returns (bool) {
        uint256 allowed = allowance[from][msg.sender];
        if (allowed != type(uint256).max) {
            require(allowed >= value, "HimexSwap: insufficient LP allowance");
            allowance[from][msg.sender] = allowed - value;
        }
        return _transferLP(from, to, value);
    }

    function _transferLP(address from, address to, uint256 value) internal returns (bool) {
        require(to != address(0), "HimexSwap: zero LP recipient");
        require(balanceOf[from] >= value, "HimexSwap: insufficient LP balance");
        balanceOf[from] -= value;
        balanceOf[to] += value;
        emit Transfer(from, to, value);
        return true;
    }

    function getReserves() public view returns (uint112 _reserve0, uint112 _reserve1, uint32 _blockTimestampLast) {
        _reserve0 = reserve0;
        _reserve1 = reserve1;
        _blockTimestampLast = blockTimestampLast;
    }

    function mint(address to) external nonReentrant returns (uint256 liquidity) {
        (uint112 _reserve0, uint112 _reserve1,) = getReserves();
        uint256 balance0 = IERC20Minimal(token0).balanceOf(address(this));
        uint256 balance1 = IERC20Minimal(token1).balanceOf(address(this));
        uint256 amount0 = balance0 - _reserve0;
        uint256 amount1 = balance1 - _reserve1;

        if (totalSupply == 0) {
            liquidity = sqrt(amount0 * amount1);
            require(liquidity > 1000, "HimexSwap: minimum liquidity not met");
        } else {
            uint256 l0 = (amount0 * totalSupply) / _reserve0;
            uint256 l1 = (amount1 * totalSupply) / _reserve1;
            liquidity = l0 < l1 ? l0 : l1;
        }

        require(liquidity > 0, "HimexSwap: insufficient liquidity minted");
        balanceOf[to] += liquidity;
        totalSupply += liquidity;

        _update(balance0, balance1);
        emit Transfer(address(0), to, liquidity);
        emit Mint(msg.sender, amount0, amount1);
    }

    function burn(address to) external nonReentrant returns (uint256 amount0, uint256 amount1) {
        if (balanceOf[address(this)] > 0) {
            return _burnFrom(address(this), balanceOf[address(this)], to);
        }
        return _burnFrom(msg.sender, balanceOf[msg.sender], to);
    }

    function burnLiquidity(uint256 liquidity, address to) external nonReentrant returns (uint256 amount0, uint256 amount1) {
        return _burnFrom(msg.sender, liquidity, to);
    }

    function _burnFrom(address holder, uint256 liquidity, address to) internal returns (uint256 amount0, uint256 amount1) {
        require(to != address(0), "HimexSwap: zero recipient");
        require(liquidity > 0 && totalSupply > 0 && balanceOf[holder] >= liquidity, "HimexSwap: insufficient liquidity burned");
        uint256 balance0 = IERC20Minimal(token0).balanceOf(address(this));
        uint256 balance1 = IERC20Minimal(token1).balanceOf(address(this));

        amount0 = (liquidity * balance0) / totalSupply;
        amount1 = (liquidity * balance1) / totalSupply;
        require(amount0 > 0 && amount1 > 0, "HimexSwap: insufficient liquidity burned");

        balanceOf[holder] -= liquidity;
        totalSupply -= liquidity;

        require(IERC20Minimal(token0).transfer(to, amount0), "HimexSwap: transfer 0 failed");
        require(IERC20Minimal(token1).transfer(to, amount1), "HimexSwap: transfer 1 failed");

        _update(IERC20Minimal(token0).balanceOf(address(this)), IERC20Minimal(token1).balanceOf(address(this)));
        emit Transfer(holder, address(0), liquidity);
        emit Burn(msg.sender, amount0, amount1, to);
    }

    function swap(uint256 amount0Out, uint256 amount1Out, address to) external nonReentrant {
        require(amount0Out > 0 || amount1Out > 0, "HimexSwap: insufficient output");
        (uint112 _reserve0, uint112 _reserve1,) = getReserves();
        require(amount0Out < _reserve0 && amount1Out < _reserve1, "HimexSwap: insufficient reserve");

        if (amount0Out > 0) require(IERC20Minimal(token0).transfer(to, amount0Out), "HimexSwap: transfer 0 failed");
        if (amount1Out > 0) require(IERC20Minimal(token1).transfer(to, amount1Out), "HimexSwap: transfer 1 failed");

        uint256 balance0 = IERC20Minimal(token0).balanceOf(address(this));
        uint256 balance1 = IERC20Minimal(token1).balanceOf(address(this));

        uint256 amount0In = balance0 > _reserve0 - amount0Out ? balance0 - (_reserve0 - amount0Out) : 0;
        uint256 amount1In = balance1 > _reserve1 - amount1Out ? balance1 - (_reserve1 - amount1Out) : 0;
        require(amount0In > 0 || amount1In > 0, "HimexSwap: insufficient input");

        // Verify constant product formula with fee tier deduction
        uint256 balance0Adjusted = (balance0 * 1000000) - (amount0In * uint256(feeTier));
        uint256 balance1Adjusted = (balance1 * 1000000) - (amount1In * uint256(feeTier));
        require(
            balance0Adjusted * balance1Adjusted >= uint256(_reserve0) * uint256(_reserve1) * (1000000**2),
            "HimexSwap: K value invariant violated"
        );

        _update(balance0, balance1);
        emit Swap(msg.sender, amount0In, amount1In, amount0Out, amount1Out, to);
    }

    function _update(uint256 balance0, uint256 balance1) private {
        require(balance0 <= type(uint112).max && balance1 <= type(uint112).max, "HimexSwap: OVERFLOW");
        reserve0 = uint112(balance0);
        reserve1 = uint112(balance1);
        blockTimestampLast = uint32(block.timestamp % 2**32);
        emit Sync(reserve0, reserve1);
    }

    function sqrt(uint256 y) internal pure returns (uint256 z) {
        if (y > 3) {
            z = y;
            uint256 x = y / 2 + 1;
            while (x < z) {
                z = x;
                x = (y / x + x) / 2;
            }
        } else if (y != 0) {
            z = 1;
        }
    }
}
