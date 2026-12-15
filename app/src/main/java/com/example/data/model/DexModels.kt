package com.example.data.model

enum class TransactionType {
    SWAP,
    ADD_LIQUIDITY,
    REMOVE_LIQUIDITY,
    TOKEN_LISTING,
    CROSS_CHAIN_BRIDGE
}

data class BlockchainNetwork(
    val id: String,
    val name: String,
    val chainId: Long,
    val symbol: String,
    val rpcUrl: String,
    val explorerUrl: String,
    val isTestnet: Boolean = false,
    val isEvm: Boolean = true,
    val infoUrl: String = "",
    val explorerApiUrl: String = "",
    val logoUrl: String = "",
    val logoIpfsUri: String = ""
)

val SupportedNetworks = listOf(
    BlockchainNetwork(
        id = "himex",
        name = "HIMEX Smart Chain",
        chainId = 810161,
        symbol = "HMX",
        rpcUrl = "https://rpchimex.duckdns.org/rpc",
        explorerUrl = "https://explorerhimex.duckdns.org",
        isTestnet = false,
        isEvm = true,
        infoUrl = "https://himex.duckdns.org",
        explorerApiUrl = "https://explorerhimex.duckdns.org/api/v1",
        logoUrl = "https://gateway.pinata.cloud/ipfs/bafkreibo2rh25mov53dumr4ddpwdseal3sov3gq7f6t7zdojmxv266nhgy",
        logoIpfsUri = "ipfs://bafkreibo2rh25mov53dumr4ddpwdseal3sov3gq7f6t7zdojmxv266nhgy"
    ),
    BlockchainNetwork(
        id = "eth_mainnet",
        name = "Ethereum Mainnet",
        chainId = 1,
        symbol = "ETH",
        rpcUrl = "https://ethereum-rpc.publicnode.com",
        explorerUrl = "https://etherscan.io",
        isTestnet = false,
        isEvm = true
    ),
    BlockchainNetwork(
        id = "bsc_mainnet",
        name = "BNB Smart Chain",
        chainId = 56,
        symbol = "BNB",
        rpcUrl = "https://bsc-dataseed.bnbchain.org",
        explorerUrl = "https://bscscan.com",
        isTestnet = false,
        isEvm = true
    ),
    BlockchainNetwork(
        id = "polygon_mainnet",
        name = "Polygon Mainnet",
        chainId = 137,
        symbol = "POL",
        rpcUrl = "https://polygon-bor-rpc.publicnode.com",
        explorerUrl = "https://polygonscan.com",
        isTestnet = false,
        isEvm = true
    ),
    BlockchainNetwork(
        id = "core_mainnet",
        name = "Core Blockchain",
        chainId = 1116,
        symbol = "CORE",
        rpcUrl = "https://rpc.coredao.org",
        explorerUrl = "https://scan.coredao.org",
        isTestnet = false,
        isEvm = true
    )
)

data class Token(
    val address: String,
    val name: String,
    val symbol: String,
    val decimals: Int = 18,
    val priceUsd: Double,
    val change24h: Double,
    val volume24h: Double,
    val liquidityUsd: Double,
    val isVerified: Boolean = true,
    val isCustom: Boolean = false,
    val userBalance: Double = 0.0,
    val contractBytecodeExists: Boolean = true,
    val totalSupply: String = "1,000,000,000"
)

data class LiquidityPool(
    val id: String,
    val tokenA: Token,
    val tokenB: Token,
    val feeTierPercent: Double = 0.25, // 0.0075%, 0.0375%, 0.25%, 0.9%, or custom
    val reserveA: Double,
    val reserveB: Double,
    val tvlUsd: Double,
    val volume24h: Double,
    val feeAprPercent: Double,
    val userLpBalance: Double = 0.0,
    val userSharePercent: Double = 0.0,
    val networkId: String = "himex",
    val hookAddress: String? = null,
    val initialPrice: Double? = null,
    val minPrice: Double? = null,
    val maxPrice: Double? = null,
    val isFullRange: Boolean = true,
    val isUserDeployed: Boolean = false
)

data class SwapQuote(
    val tokenIn: Token,
    val tokenOut: Token,
    val amountIn: Double,
    val amountOut: Double,
    val executionRate: Double,
    val priceImpactPercent: Double,
    val minimumReceived: Double,
    val lpFeeAmount: Double,
    val protocolFeeAmount: Double,
    val gasEstimateNative: Double,
    val route: List<String>
)

data class TransactionRecord(
    val id: String,
    val txHash: String,
    val type: TransactionType,
    val title: String,
    val description: String,
    val tokenInSymbol: String? = null,
    val tokenOutSymbol: String? = null,
    val amountIn: Double? = null,
    val amountOut: Double? = null,
    val timestampMs: Long = System.currentTimeMillis(),
    val status: String = "Confirmed",
    val networkName: String = "HIMEX Smart Chain"
)

data class DexProtocolStats(
    val tvlUsd: Double = 12450800.0,
    val volume24hUsd: Double = 3840250.0,
    val totalSwaps: Long = 48219,
    val activePoolsCount: Int = 24,
    val totalListingFeesCollectedUsdt: Double = 625.0,
    val totalProtocolFeesUsd: Double = 19201.25,
    val officialFeeReceiverWallet: String = "0x3f48248FFE235a5205d1D781fB6c852c71fc1556",
    val officialFactoryAddress: String = "0x4c63018CFaD35142a42A857Ee79eD9151ded019A",
    val officialPoolAddress: String = "0x511351296219cdE1CF143eEc5f5800B0bA193BCE",
    val officialRouterAddress: String = "0xc5b708fAF468eCFB7De380F4ae5DB112065FfB7a",
    val officialBridgeVaultAddress: String = "0x4F17341560736050a036384c1D929026f44D5209",
    val officialListingFeeAddress: String = "0x1745C4791C3cDe6a4573CDAb4f96DB0395fcB1Cf",
    val officialFeeManagerAddress: String = "0x0c195247697eaD9F1a4c4F523c1806FEAde19101",
    val officialListingFeeUsdt: Double = 5.0,
    val officialSwapFeePercent: Double = 0.25,
    val officialBridgeFeePercent: Double = 0.10,
    val isEmergencyPaused: Boolean = false
)

data class OhlcCandle(
    val timestampMs: Long,
    val open: Double,
    val high: Double,
    val low: Double,
    val close: Double,
    val volume: Double = 0.0
)

data class PairOhlcHistory(
    val pair: String,
    val baseSymbol: String,
    val quoteSymbol: String,
    val interval: String,
    val source: String,
    val currentPrice: Double,
    val changePercent: Double,
    val high: Double,
    val low: Double,
    val candles: List<OhlcCandle>
)

data class OhlcChartUiState(
    val pair: String = "BNB/USDT",
    val interval: String = "1h",
    val isLoading: Boolean = false,
    val history: PairOhlcHistory? = null,
    val errorMessage: String? = null
)

data class BridgeChainToken(
    val symbol: String,
    val name: String,
    val contractAddress: String?,
    val isNative: Boolean,
    val decimals: Int = 18
)

data class BridgeQuote(
    val sourceNetwork: BlockchainNetwork,
    val destNetwork: BlockchainNetwork,
    val sourceToken: BridgeChainToken,
    val destToken: BridgeChainToken,
    val amountIn: Double,
    val feeAmount: Double,
    val feePercent: Double,
    val amountOut: Double,
    val exchangeRate: Double,
    val vaultAddress: String
)

data class BridgeTransferRecord(
    val bridgeId: String,
    val sourceChain: String,
    val destChain: String,
    val sourceTokenSymbol: String,
    val destTokenSymbol: String,
    val amountIn: Double,
    val amountOut: Double,
    val sourceTxHash: String,
    val destTxHash: String? = null,
    val status: String,
    val confirmations: Int = 0,
    val errorMessage: String? = null
)

val SupportedBridgeTokensByChain: Map<String, List<BridgeChainToken>> = mapOf(
    "himex" to listOf(
        BridgeChainToken("HMX", "HIMEX Coin (Native)", null, true, 18),
        BridgeChainToken("WHMX", "Wrapped HMX (ERC-20)", "0xE5af504d76F0633f1aad461007BD97C3DF234549", false, 18),
        BridgeChainToken("USDT", "HIMEX USDT", "0xD12d504A354B19EF4ED51F1af7B3D4cba9B13438", false, 18)
    ),
    "bsc_mainnet" to listOf(
        BridgeChainToken("BNB", "BNB (Native)", null, true, 18),
        BridgeChainToken("USDT", "Tether USD (BEP-20)", "0x55d398326f99059fF775485246999027B3197955", false, 18),
        BridgeChainToken("ETH", "Binance-Peg ETH", "0x2170Ed0880ac9A755fd29B2688956BD959F933F8", false, 18),
        BridgeChainToken("BTCB", "Binance-Peg Bitcoin", "0x7130d2A12B9BCbFAe4f2634d864A1Ee1Ce3Ead9c", false, 18),
        BridgeChainToken("CAKE", "PancakeSwap Token", "0x0E09FaBB73Bd3Ade0a17ECC321fD13a19e81cE82", false, 18)
    ),
    "eth_mainnet" to listOf(
        BridgeChainToken("ETH", "Ethereum (Native)", null, true, 18),
        BridgeChainToken("USDT", "Tether USD (ERC-20)", "0xdAC17F958D2ee523a2206206994597C13D831ec7", false, 6)
    ),
    "polygon_mainnet" to listOf(
        BridgeChainToken("POL", "Polygon POL (Native)", null, true, 18),
        BridgeChainToken("USDT", "Tether USD (Polygon)", "0xc2132D05D31c914a87C6611C10748AEb04B58e8F", false, 6)
    ),
    "core_mainnet" to listOf(
        BridgeChainToken("CORE", "Core DAO (Native)", null, true, 18),
        BridgeChainToken("USDT", "Tether USD (Core)", "0x900101d06A7426441Ae63e9AB3B9b0F63Be145F1", false, 6)
    )
)
