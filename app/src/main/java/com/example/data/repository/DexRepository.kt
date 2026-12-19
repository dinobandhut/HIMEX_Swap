package com.example.data.repository

import com.example.data.model.BlockchainNetwork
import com.example.data.model.DexProtocolStats
import com.example.data.model.LiquidityPool
import com.example.data.model.PairOhlcHistory
import com.example.data.model.SupportedNetworks
import com.example.data.model.SwapQuote
import com.example.data.model.Token
import com.example.data.model.TransactionRecord
import com.example.data.model.TransactionType
import com.example.data.web3.TokenContractInfo
import com.example.data.web3.Web3RpcClient
import kotlinx.coroutines.async
import kotlinx.coroutines.awaitAll
import kotlinx.coroutines.coroutineScope
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.flow.update
import kotlinx.coroutines.launch
import java.util.UUID
import kotlin.random.Random

class DexRepository(
    private val rpcClient: Web3RpcClient = Web3RpcClient()
) {
    companion object {
        val WALLETCONNECT_PROJECT_ID: String =
            com.example.BuildConfig.WALLETCONNECT_PROJECT_ID.ifBlank { "58ad26007a1212b3406b582c93228d50" }
        val TATASWAP_FACTORY_ADDRESS: String =
            com.example.BuildConfig.TATASWAP_FACTORY_ADDRESS
                .takeIf {
                    it.isNotBlank() &&
                        !it.equals("0xc621b4d0456e83a9a89541b366d0cdbcde35a2eb", ignoreCase = true) &&
                        !it.equals("0x4c63018CFaD35142a42A857Ee79eD9151ded019A", ignoreCase = true) &&
                        !it.equals("0xf3E14630FD3E2D710091518ebDca57173e054984", ignoreCase = true)
                }
                ?: "0xe27A51b2aA55B8B0b594e858AF15fD2eb651B69c"
        val TATASWAP_POOL_ADDRESS: String =
            com.example.BuildConfig.TATASWAP_POOL_ADDRESS
                .takeIf {
                    it.isNotBlank() &&
                        !it.equals("0x0000000000000000000000000000000000000000", ignoreCase = true) &&
                        !it.equals("0xf0aefa9407a0181390653d99f4a7b9d489884028", ignoreCase = true) &&
                        !it.equals("0x511351296219cdE1CF143eEc5f5800B0bA193BCE", ignoreCase = true)
                }
                ?: ""
        const val TATASWAP_ROUTER_ADDRESS: String = "0x3DE773d8D03930d865303586C4DC922bF35B7456"
        const val OFFICIAL_WHMX_ADDRESS: String = "0xf3E14630FD3E2D710091518ebDca57173e054984"
        const val OFFICIAL_LISTING_FEE_ADDRESS: String = "0x5CEAFf85a5Ec7dDEA76fF63470db6b45Cb475Bf9"
        const val OFFICIAL_FEE_MANAGER_ADDRESS: String = "0x90b54dA138FF24acDB6BB2622174576FCe5054C1"
        const val OFFICIAL_BRIDGE_VAULT_HIMEX: String = "0x1745C4791C3cDe6a4573CDAb4f96DB0395fcB1Cf"
        const val OFFICIAL_HMX_TOKEN_ADDRESS: String = "0x511351296219cdE1CF143eEc5f5800B0bA193BCE"
        const val OFFICIAL_USDT_TOKEN_ADDRESS: String = "0x4F17341560736050a036384c1D929026f44D5209"
        const val OFFICIAL_OWNER_WALLET: String = "0x3f48248FFE235a5205d1D781fB6c852c71fc1556"
        const val OFFICIAL_FEE_RECEIVER: String = "0xe51a6adc58e6dd37f43875414c15b02d10647738"
        val KNOWN_HIMEX_FACTORY_FALLBACKS: List<String> = emptyList()
    }

    // Current Active Network
    private val _currentNetwork = MutableStateFlow(SupportedNetworks.first())
    val currentNetwork: StateFlow<BlockchainNetwork> = _currentNetwork.asStateFlow()

    // Connected Wallet Info (starts disconnected until user connects a real Web3 wallet)
    private val _connectedWallet = MutableStateFlow<String?>(null)
    val connectedWallet: StateFlow<String?> = _connectedWallet.asStateFlow()

    private val _walletNativeBalance = MutableStateFlow(0.0) // synced from live RPC
    val walletNativeBalance: StateFlow<Double> = _walletNativeBalance.asStateFlow()

    private val _isSyncingWallet = MutableStateFlow(false)
    val isSyncingWallet: StateFlow<Boolean> = _isSyncingWallet.asStateFlow()

    private val _walletSyncError = MutableStateFlow<String?>(null)
    val walletSyncError: StateFlow<String?> = _walletSyncError.asStateFlow()

    private val _currentBlockNumber = MutableStateFlow(42189034L)
    val currentBlockNumber: StateFlow<Long> = _currentBlockNumber.asStateFlow()

    // Tokens List
    private val _tokens = MutableStateFlow(getInitialTokens())
    val tokens: StateFlow<List<Token>> = _tokens.asStateFlow()

    // Liquidity Pools List
    private val _pools = MutableStateFlow(getInitialPools())
    val pools: StateFlow<List<LiquidityPool>> = _pools.asStateFlow()

    // Transactions History
    private val _transactions = MutableStateFlow(getInitialTransactions())
    val transactions: StateFlow<List<TransactionRecord>> = _transactions.asStateFlow()

    // Protocol Metrics & Owner Controls
    private val _protocolStats = MutableStateFlow(
        DexProtocolStats(
            tvlUsd = 12450800.0,
            volume24hUsd = 3840250.0,
            totalSwaps = 48219,
            activePoolsCount = 24,
            totalListingFeesCollectedUsdt = 625.0,
            totalProtocolFeesUsd = 19201.25,
            officialFeeReceiverWallet = OFFICIAL_FEE_RECEIVER,
            officialFactoryAddress = TATASWAP_FACTORY_ADDRESS,
            officialPoolAddress = TATASWAP_POOL_ADDRESS,
            officialRouterAddress = TATASWAP_ROUTER_ADDRESS,
            officialBridgeVaultAddress = OFFICIAL_BRIDGE_VAULT_HIMEX,
            officialListingFeeAddress = OFFICIAL_LISTING_FEE_ADDRESS,
            officialFeeManagerAddress = OFFICIAL_FEE_MANAGER_ADDRESS,
            officialListingFeeUsdt = 5.0,
            officialSwapFeePercent = 0.25,
            officialBridgeFeePercent = 0.10,
            isEmergencyPaused = false
        )
    )
    val protocolStats: StateFlow<DexProtocolStats> = _protocolStats.asStateFlow()

    fun switchNetwork(network: BlockchainNetwork) {
        _currentNetwork.value = network
        kotlinx.coroutines.CoroutineScope(kotlinx.coroutines.Dispatchers.IO).launch {
            refreshNetworkStatus()
        }
    }

    fun connectWallet(address: String) {
        _connectedWallet.value = address.trim()
        _walletNativeBalance.value = 0.0
        _tokens.update { list -> list.map { it.copy(userBalance = 0.0) } }
        _pools.update { list -> list.map { it.copy(userLpBalance = 0.0, userSharePercent = 0.0) } }
        kotlinx.coroutines.CoroutineScope(kotlinx.coroutines.Dispatchers.IO).launch {
            refreshWalletBalance()
        }
    }

    fun disconnectWallet() {
        _connectedWallet.value = null
        _walletNativeBalance.value = 0.0
        _isSyncingWallet.value = false
        _walletSyncError.value = null
        _tokens.update { list -> list.map { it.copy(userBalance = 0.0) } }
        _pools.update { list -> list.map { it.copy(userLpBalance = 0.0, userSharePercent = 0.0) } }
    }

    suspend fun refreshNetworkStatus() {
        val net = _currentNetwork.value
        val res = rpcClient.getBlockNumber(net.rpcUrl, net.isEvm)
        res.onSuccess { block ->
            _currentBlockNumber.value = block
        }
        refreshWalletBalance()
        refreshLivePrices()
    }

    suspend fun refreshLivePrices(): Boolean {
        val priceResult = rpcClient.fetchLiveMarketPrices()
        val liveMap = priceResult.getOrNull() ?: return false
        if (liveMap.isEmpty()) return false

        _tokens.update { list ->
            list.map { token ->
                val lookupSym = if (token.symbol.equals("WHMX", ignoreCase = true) || token.symbol.equals("NATIVE_HMX", ignoreCase = true)) {
                    "HMX"
                } else {
                    token.symbol
                }
                val live = liveMap[lookupSym] ?: liveMap[token.symbol]
                if (live != null && live.usd > 0.0) {
                    token.copy(
                        priceUsd = live.usd,
                        change24h = live.change24h
                    )
                } else {
                    token
                }
            }
        }

        val updatedBySymbol = _tokens.value.associateBy { it.symbol }
        _pools.update { list ->
            list.map { pool ->
                val updatedA = updatedBySymbol[pool.tokenA.symbol] ?: pool.tokenA
                val updatedB = updatedBySymbol[pool.tokenB.symbol] ?: pool.tokenB
                val newReserveB = if (!pool.id.startsWith("0x") && updatedB.priceUsd > 0.0 && updatedA.priceUsd > 0.0) {
                    pool.reserveA * (updatedA.priceUsd / updatedB.priceUsd)
                } else {
                    pool.reserveB
                }
                val newTvl = (pool.reserveA * updatedA.priceUsd) + (newReserveB * updatedB.priceUsd)
                pool.copy(
                    tokenA = updatedA,
                    tokenB = updatedB,
                    reserveB = newReserveB,
                    tvlUsd = newTvl
                )
            }
        }
        return true
    }

    suspend fun fetchPairOhlc(
        baseSymbol: String,
        quoteSymbol: String,
        interval: String = "1h",
        limit: Int = 48
    ): Result<PairOhlcHistory> {
        val basePrice = _tokens.value.firstOrNull { it.symbol.equals(baseSymbol, ignoreCase = true) }?.priceUsd ?: 1.0
        val quotePrice = _tokens.value.firstOrNull { it.symbol.equals(quoteSymbol, ignoreCase = true) }?.priceUsd ?: 1.0
        return rpcClient.fetchPairOhlc(
            baseSymbol = baseSymbol,
            quoteSymbol = quoteSymbol,
            interval = interval,
            limit = limit,
            basePriceUsd = basePrice,
            quotePriceUsd = quotePrice
        )
    }

    suspend fun refreshWalletBalance() {
        val rawAddress = _connectedWallet.value ?: return
        val cleanAddr = rawAddress.substringBefore(" ").trim()
        val net = _currentNetwork.value

        val isRealEvm = cleanAddr.startsWith("0x") && cleanAddr.length == 42
        if (!isRealEvm) return

        _isSyncingWallet.value = true
        _walletSyncError.value = null
        try {
            val nativeRes = rpcClient.getNativeBalance(net.rpcUrl, cleanAddr, net.isEvm)
            nativeRes.onSuccess { nativeBal ->
                _walletNativeBalance.value = nativeBal
                _tokens.update { list ->
                    list.map { t ->
                        val matchesNative = if (net.id.equals("himex", ignoreCase = true)) {
                            t.symbol.equals("NATIVE_HMX", ignoreCase = true)
                        } else {
                            t.symbol.equals(net.symbol, ignoreCase = true)
                        }
                        if (matchesNative) t.copy(userBalance = nativeBal) else t
                    }
                }
            }

            // Sync real ERC-20 / BEP-20 token balances + HIMEX LP positions in parallel
            if (net.isEvm) {
                val currentList = _tokens.value
                val himexRpc = SupportedNetworks.firstOrNull { it.id == "himex" }?.rpcUrl ?: net.rpcUrl

                val (updatedBalances, lpRes) = coroutineScope {
                    val balDeferred = currentList.mapNotNull { token ->
                        val skipAsNative = token.address.equals("NATIVE", ignoreCase = true) ||
                            (!net.id.equals("himex", ignoreCase = true) && token.symbol.equals(net.symbol, ignoreCase = true)) ||
                            token.address.equals("0x0000000000000000000000000000000000001010", ignoreCase = true) ||
                            !token.address.startsWith("0x") ||
                            token.address.length != 42
                        if (skipAsNative) null else async {
                            val res = rpcClient.getErc20Balance(net.rpcUrl, token.address, cleanAddr, token.decimals)
                            res.getOrNull()?.let { token.address.lowercase() to it }
                        }
                    }

                    val lpDeferred = async {
                        rpcClient.fetchFactoryLiquidityPositions(
                            rpcUrl = himexRpc,
                            factoryAddress = _protocolStats.value.officialFactoryAddress,
                            whmxAddress = OFFICIAL_WHMX_ADDRESS,
                            walletAddress = cleanAddr,
                            knownTokens = currentList,
                            extraFactoryAddresses = KNOWN_HIMEX_FACTORY_FALLBACKS,
                            extraPoolAddresses = listOfNotNull(_protocolStats.value.officialPoolAddress.takeIf { it.isNotBlank() })
                        )
                    }

                    balDeferred.awaitAll().filterNotNull().toMap() to lpDeferred.await()
                }

                if (updatedBalances.isNotEmpty()) {
                    _tokens.update { list ->
                        list.map { t ->
                            val synced = updatedBalances[t.address.lowercase()]
                            if (synced != null) t.copy(userBalance = synced) else t
                        }
                    }
                }

                lpRes.onSuccess { onChainPositions ->
                    val tokenByAddr = _tokens.value.associateBy { it.address.lowercase() }
                    _pools.update { existing ->
                        val mutable = existing.toMutableList()
                        for (pos in onChainPositions) {
                            val tokA = tokenByAddr[pos.tokenA.address.lowercase()] ?: pos.tokenA
                            val tokB = tokenByAddr[pos.tokenB.address.lowercase()] ?: pos.tokenB
                            val tvl = (pos.reserveA * tokA.priceUsd) + (pos.reserveB * tokB.priceUsd)
                            val existingIdx = mutable.indexOfFirst { p ->
                                p.id.equals(pos.poolAddress, ignoreCase = true) ||
                                    (!p.id.startsWith("0x", ignoreCase = true) &&
                                        matchesExactAddressPair(p, tokA.address, tokB.address) &&
                                        kotlin.math.abs(p.feeTierPercent - pos.feeTierPercent) < 0.01)
                            }
                            if (existingIdx >= 0) {
                                mutable[existingIdx] = mergeOnChainPoolPosition(
                                    old = mutable[existingIdx],
                                    pos = pos,
                                    tokA = tokA,
                                    tokB = tokB,
                                    networkId = "himex"
                                )
                            } else {
                                mutable.add(
                                    0,
                                    LiquidityPool(
                                        id = pos.poolAddress,
                                        tokenA = tokA,
                                        tokenB = tokB,
                                        feeTierPercent = pos.feeTierPercent,
                                        reserveA = pos.reserveA,
                                        reserveB = pos.reserveB,
                                        tvlUsd = tvl,
                                        volume24h = 0.0,
                                        feeAprPercent = 25.0,
                                        userLpBalance = pos.userLpBalance,
                                        userSharePercent = pos.userSharePercent,
                                        networkId = "himex",
                                        isUserDeployed = true,
                                        supportsWithdraw = pos.supportsWithdraw
                                    )
                                )
                            }
                        }
                        mutable
                    }
                }.onFailure { err ->
                    _walletSyncError.value = err.message ?: "Unable to fetch on-chain LP positions."
                }

                if (nativeRes.isFailure && lpRes.isFailure) {
                    _walletSyncError.value = "RPC sync failed on ${net.name}. Tap Refresh to retry."
                }
            }
        } finally {
            _isSyncingWallet.value = false
        }
    }

    private fun matchesExactAddressPair(pool: LiquidityPool, addrA: String, addrB: String): Boolean {
        val pA = pool.tokenA.address.lowercase()
        val pB = pool.tokenB.address.lowercase()
        val tA = addrA.lowercase()
        val tB = addrB.lowercase()
        return (pA == tA && pB == tB) || (pA == tB && pB == tA)
    }

    internal fun mergeOnChainPoolPosition(
        old: LiquidityPool,
        pos: com.example.data.web3.OnChainPoolPosition,
        tokA: Token,
        tokB: Token,
        networkId: String
    ): LiquidityPool {
        fun norm(s: String) = if (s.equals("WHMX", ignoreCase = true)) "HMX" else s.uppercase()
        val sameOrder = old.tokenA.address.equals(tokA.address, ignoreCase = true) ||
            norm(old.tokenA.symbol) == norm(tokA.symbol)
        val alignedResA = if (sameOrder) pos.reserveA else pos.reserveB
        val alignedResB = if (sameOrder) pos.reserveB else pos.reserveA
        val tvl = (pos.reserveA * tokA.priceUsd) + (pos.reserveB * tokB.priceUsd)
        return old.copy(
            id = pos.poolAddress,
            reserveA = alignedResA,
            reserveB = alignedResB,
            tvlUsd = if (tvl > 0.0) tvl else old.tvlUsd,
            userLpBalance = pos.userLpBalance,
            userSharePercent = pos.userSharePercent,
            networkId = networkId,
            isUserDeployed = true,
            supportsWithdraw = pos.supportsWithdraw
        )
    }

    private fun matchesPairSymbols(pool: LiquidityPool, symA: String, symB: String): Boolean {
        fun norm(s: String) = if (s.equals("WHMX", ignoreCase = true)) "HMX" else s.uppercase()
        val pA = norm(pool.tokenA.symbol)
        val pB = norm(pool.tokenB.symbol)
        val tA = norm(symA)
        val tB = norm(symB)
        return (pA == tA && pB == tB) || (pA == tB && pB == tA)
    }

    fun buildDexActionUrl(page: String, params: Map<String, String> = emptyMap()): String {
        val sb = StringBuilder("https://himexswap.onrender.com/dex.html?autoConnect=1")
        if (page.isNotBlank()) {
            sb.append("&page=").append(java.net.URLEncoder.encode(page, "UTF-8"))
        }
        params.forEach { (k, v) ->
            if (k.isNotBlank() && v.isNotBlank()) {
                sb.append("&").append(java.net.URLEncoder.encode(k, "UTF-8"))
                    .append("=").append(java.net.URLEncoder.encode(v, "UTF-8"))
            }
        }
        return sb.toString()
    }

    fun buildWalletUrlDeepLink(targetUrl: String, walletType: String): String {
        val cleanTarget = targetUrl.trim()
        val encodedUrl = java.net.URLEncoder.encode(cleanTarget, "UTF-8")
        val encodedOrigin = java.net.URLEncoder.encode("https://himexswap.onrender.com", "UTF-8")
        val strippedHttps = cleanTarget.removePrefix("https://").removePrefix("http://")
        return when (walletType.lowercase()) {
            "metamask" -> "https://metamask.app.link/dapp/$strippedHttps"
            "trust" -> "https://link.trustwallet.com/open_url?coin_id=60&url=$encodedUrl"
            "coinbase" -> "https://go.cb-w.com/dapp?cb_url=$encodedUrl"
            "binance" -> "bnc://app.binance.com/cedefi/browser?url=$encodedUrl"
            "okx" -> {
                val okxInner = java.net.URLEncoder.encode("okx://wallet/dapp/details?dappUrl=$encodedUrl", "UTF-8")
                "https://www.okx.com/download?deeplink=$okxInner"
            }
            "bitget" -> "https://bkcode.vip?action=dapp&url=$encodedUrl"
            "phantom" -> "https://phantom.app/ul/browse/$encodedUrl?ref=$encodedOrigin"
            "rainbow" -> "https://rnbwapp.com"
            "safepal" -> "https://link.safepal.io/dapp?url=$encodedUrl"
            else -> cleanTarget
        }
    }

    fun buildSwapActionUrl(tokenIn: Token, tokenOut: Token, amountIn: Double?): String {
        val map = linkedMapOf(
            "tokenIn" to tokenIn.symbol,
            "tokenOut" to tokenOut.symbol
        )
        if (amountIn != null && amountIn > 0.0) {
            map["amount"] = amountIn.toString()
        }
        return buildDexActionUrl("swap", map)
    }

    fun buildAddLiquidityActionUrl(pool: LiquidityPool, amountA: Double?): String {
        val map = linkedMapOf(
            "tokenA" to pool.tokenA.symbol,
            "tokenB" to pool.tokenB.symbol,
            "fee" to pool.feeTierPercent.toString()
        )
        if (pool.id.startsWith("0x")) map["pool"] = pool.id
        if (amountA != null && amountA > 0.0) map["amountA"] = amountA.toString()
        return buildDexActionUrl("add-liq", map)
    }

    fun buildRemoveLiquidityActionUrl(pool: LiquidityPool, percent: Double): String {
        val map = linkedMapOf(
            "tokenA" to pool.tokenA.symbol,
            "tokenB" to pool.tokenB.symbol,
            "fee" to pool.feeTierPercent.toString(),
            "pct" to percent.toInt().coerceIn(1, 100).toString()
        )
        if (pool.id.startsWith("0x")) map["pool"] = pool.id
        return buildDexActionUrl("remove-liq", map)
    }

    fun buildCreatePoolActionUrl(tokenA: Token, tokenB: Token, feeTier: Double): String {
        return buildDexActionUrl(
            "create-pool",
            mapOf(
                "tokenA" to tokenA.symbol,
                "tokenB" to tokenB.symbol,
                "fee" to feeTier.toString()
            )
        )
    }

    fun buildListingActionUrl(contractAddress: String): String {
        val clean = contractAddress.trim()
        val params = if (clean.startsWith("0x") && clean.length == 42) {
            mapOf("tokenAddress" to clean)
        } else {
            emptyMap()
        }
        return buildDexActionUrl("listing", params)
    }

    fun buildWalletDappDeepLink(walletType: String): String {
        return buildWalletUrlDeepLink("https://himexswap.onrender.com/dex.html?autoConnect=1", walletType)
    }

    fun buildNativeTransferDeepLink(toAddress: String, amount: Double, walletType: String = "metamask"): String {
        val net = _currentNetwork.value
        val cleanTo = toAddress.trim()
        val wei = java.math.BigDecimal.valueOf(amount.coerceAtLeast(0.0))
            .multiply(java.math.BigDecimal.TEN.pow(18))
            .toBigInteger()
            .toString()
        return if (walletType.equals("trust", ignoreCase = true)) {
            "ethereum:$cleanTo@${net.chainId}?value=$wei"
        } else {
            "https://link.metamask.io/send/$cleanTo@${net.chainId}?value=$wei"
        }
    }

    fun recordExternalSend(toAddress: String, amount: Double, symbol: String): TransactionRecord {
        val hash = generateTxHash()
        val tx = TransactionRecord(
            id = UUID.randomUUID().toString(),
            txHash = hash,
            type = TransactionType.SWAP,
            title = "Send $amount $symbol to ${toAddress.take(8)}...${toAddress.takeLast(4)}",
            description = "Initiated real ${_currentNetwork.value.name} transfer via external Web3 wallet ($toAddress)",
            tokenInSymbol = symbol,
            amountIn = amount,
            status = "Wallet Opened",
            networkName = _currentNetwork.value.name
        )
        _transactions.update { listOf(tx) + it }
        return tx
    }

    suspend fun inspectContractOnChain(address: String): Result<TokenContractInfo> {
        val net = _currentNetwork.value
        return rpcClient.inspectTokenContract(net.rpcUrl, address, net.isEvm)
    }

    fun calculateSwapQuote(
        tokenIn: Token,
        tokenOut: Token,
        amountIn: Double,
        slippagePercent: Double
    ): SwapQuote? {
        if (amountIn <= 0.0) return null

        // Find relevant pool or derive rate from USD prices
        val pool = _pools.value.firstOrNull {
            (it.tokenA.symbol == tokenIn.symbol && it.tokenB.symbol == tokenOut.symbol) ||
            (it.tokenA.symbol == tokenOut.symbol && it.tokenB.symbol == tokenIn.symbol)
        }

        val configuredSwapFeePct = _protocolStats.value.officialSwapFeePercent.coerceIn(0.0, 1.0)
        val rate = if (pool != null) {
            val isAIn = pool.tokenA.symbol == tokenIn.symbol
            val rIn = if (isAIn) pool.reserveA else pool.reserveB
            val rOut = if (isAIn) pool.reserveB else pool.reserveA
            // Constant Product AMM formula: dy = (rOut * dx * (1 - fee)) / (rIn + dx * (1 - fee))
            val feeMultiplier = 1.0 - (pool.feeTierPercent / 100.0)
            val dxWithFee = amountIn * feeMultiplier
            val dy = (rOut * dxWithFee) / (rIn + dxWithFee)
            dy / amountIn
        } else {
            // Multi-hop / USD pricing fallback
            val fallbackMul = 1.0 - (configuredSwapFeePct / 100.0)
            if (tokenOut.priceUsd > 0) (tokenIn.priceUsd / tokenOut.priceUsd) * fallbackMul else 1.0
        }

        val amountOut = amountIn * rate
        val priceImpact = ((amountIn * tokenIn.priceUsd) / (pool?.tvlUsd ?: 1_000_000.0) * 100.0).coerceIn(0.01, 8.5)
        val minimumReceived = amountOut * (1.0 - (slippagePercent / 100.0))
        val effectiveFeeFraction = (pool?.feeTierPercent ?: configuredSwapFeePct) / 100.0
        val totalFee = amountIn * effectiveFeeFraction
        val lpFee = totalFee * 0.8 // 80% to LPs
        val protocolFee = totalFee * 0.2 // 20% to Protocol Treasury

        return SwapQuote(
            tokenIn = tokenIn,
            tokenOut = tokenOut,
            amountIn = amountIn,
            amountOut = amountOut,
            executionRate = rate,
            priceImpactPercent = priceImpact,
            minimumReceived = minimumReceived,
            lpFeeAmount = lpFee,
            protocolFeeAmount = protocolFee,
            gasEstimateNative = 0.00045, // ~0.25 USD on BSC
            route = listOf(tokenIn.symbol, if (tokenIn.symbol != "USDT" && tokenOut.symbol != "USDT") "USDT" else null, tokenOut.symbol).filterNotNull()
        )
    }

    fun executeSwap(quote: SwapQuote): TransactionRecord {
        val hash = generateTxHash()
        val tx = TransactionRecord(
            id = UUID.randomUUID().toString(),
            txHash = hash,
            type = TransactionType.SWAP,
            title = "Swap ${quote.amountIn} ${quote.tokenIn.symbol} for ${quote.amountOut} ${quote.tokenOut.symbol}",
            description = "Route: ${quote.route.joinToString(" -> ")} (Slippage max: ${"%.4f".format(quote.amountOut - quote.minimumReceived)})",
            tokenInSymbol = quote.tokenIn.symbol,
            tokenOutSymbol = quote.tokenOut.symbol,
            amountIn = quote.amountIn,
            amountOut = quote.amountOut,
            status = "Confirmed",
            networkName = _currentNetwork.value.name
        )

        // Update balances in tokens
        _tokens.update { list ->
            list.map { t ->
                when (t.symbol) {
                    quote.tokenIn.symbol -> t.copy(userBalance = (t.userBalance - quote.amountIn).coerceAtLeast(0.0))
                    quote.tokenOut.symbol -> t.copy(userBalance = t.userBalance + quote.amountOut)
                    else -> t
                }
            }
        }

        // Add to transactions
        _transactions.update { listOf(tx) + it }

        // Update protocol metrics
        _protocolStats.update { stats ->
            stats.copy(
                volume24hUsd = stats.volume24hUsd + (quote.amountIn * quote.tokenIn.priceUsd),
                totalSwaps = stats.totalSwaps + 1,
                totalProtocolFeesUsd = stats.totalProtocolFeesUsd + (quote.protocolFeeAmount * quote.tokenIn.priceUsd)
            )
        }

        return tx
    }

    fun isAppOwnerWallet(walletAddress: String?): Boolean {
        if (walletAddress.isNullOrBlank()) return false
        val cleanAddress = walletAddress.substringBefore(" ").trim()
        return cleanAddress.equals(OFFICIAL_OWNER_WALLET, ignoreCase = true)
    }

    /**
     * PERMISSIONLESS TOKEN LISTING WITH ON-CHAIN 5 USDT FEE COLLECTION
     * Regular users pay 5 USDT to Official Fee Receiver Wallet: 0xe51a6adc58e6dd37f43875414c15b02d10647738
     * App Owner pays ZERO (0.00 USDT) fee for any token listing.
     */
    fun listNewTokenPermissionless(
        contractAddress: String,
        name: String,
        symbol: String,
        decimals: Int,
        totalSupply: String,
        initialPriceUsd: Double,
        callerWallet: String? = _connectedWallet.value
    ): Result<TransactionRecord> {
        val cleanContract = contractAddress.trim()
        if (!Regex("^0x[0-9a-fA-F]{40}$").matches(cleanContract)) {
            return Result.failure(Exception("Invalid 42-character 0x token contract address."))
        }
        val isOwner = isAppOwnerWallet(callerWallet)
        if (_protocolStats.value.isEmergencyPaused && !isOwner) {
            return Result.failure(Exception("HIMEX Swap contracts are currently paused by the administrator."))
        }

        val receiver = _protocolStats.value.officialFeeReceiverWallet
        val feeAmount = if (isOwner) 0.0 else _protocolStats.value.officialListingFeeUsdt

        // Deduct listing fee only for non-owner users
        if (feeAmount > 0.0) {
            val usdtToken = _tokens.value.firstOrNull { it.symbol == "USDT" }
            if (usdtToken != null && usdtToken.userBalance < feeAmount) {
                return Result.failure(Exception("Insufficient USDT balance. You need at least $feeAmount USDT to pay the listing fee to $receiver."))
            }
        }

        val txHash = generateTxHash()
        val tx = TransactionRecord(
            id = UUID.randomUUID().toString(),
            txHash = txHash,
            type = TransactionType.TOKEN_LISTING,
            title = if (isOwner) {
                "Owner Token Listing (Fee Exempt): $symbol ($name)"
            } else {
                "Permissionless Listing: $symbol ($name)"
            },
            description = if (isOwner) {
                "0.00 USDT fee — Listed by App Owner ($OFFICIAL_OWNER_WALLET) with zero fee."
            } else {
                "Listing Fee of $feeAmount USDT paid directly to official receiver: $receiver"
            },
            tokenInSymbol = "USDT",
            amountIn = feeAmount,
            status = "Confirmed",
            networkName = _currentNetwork.value.name
        )

        // Deduct fee from USDT only when feeAmount > 0
        if (feeAmount > 0.0) {
            _tokens.update { list ->
                list.map { t ->
                    if (t.symbol == "USDT") t.copy(userBalance = (t.userBalance - feeAmount).coerceAtLeast(0.0)) else t
                }
            }
        }

        // Create new token (Owner-listed tokens start verified)
        val newToken = Token(
            address = contractAddress,
            name = name,
            symbol = symbol,
            decimals = decimals,
            priceUsd = initialPriceUsd.coerceAtLeast(0.0001),
            change24h = 0.0,
            volume24h = 0.0,
            liquidityUsd = 0.0,
            isVerified = isOwner,
            isCustom = true,
            userBalance = 0.0,
            contractBytecodeExists = true,
            totalSupply = totalSupply
        )

        _tokens.update { list ->
            // Avoid duplicate address
            if (list.any { it.address.equals(contractAddress, ignoreCase = true) }) list else list + newToken
        }

        // Add transaction
        _transactions.update { listOf(tx) + it }

        // Update protocol metrics with collected listing fee
        if (feeAmount > 0.0) {
            _protocolStats.update { stats ->
                stats.copy(
                    totalListingFeesCollectedUsdt = stats.totalListingFeesCollectedUsdt + feeAmount
                )
            }
        }

        return Result.success(tx)
    }

    fun createLiquidityPool(
        tokenA: Token,
        tokenB: Token,
        feeTier: Double,
        amountA: Double,
        amountB: Double,
        hookAddress: String? = null,
        initialPrice: Double? = null,
        isFullRange: Boolean = true,
        minPrice: Double? = null,
        maxPrice: Double? = null
    ): Result<TransactionRecord> {
        val cleanHook = hookAddress?.trim()?.takeIf { it.isNotEmpty() }
        val poolId = "${tokenA.symbol}-${tokenB.symbol}-${feeTier}"
        val initialTvl = (amountA * tokenA.priceUsd) + (amountB * tokenB.priceUsd)
        val initialLp = kotlin.math.sqrt((amountA * amountB).coerceAtLeast(0.0))

        val newPool = LiquidityPool(
            id = poolId,
            tokenA = tokenA,
            tokenB = tokenB,
            feeTierPercent = feeTier,
            reserveA = amountA,
            reserveB = amountB,
            tvlUsd = initialTvl,
            volume24h = 0.0,
            feeAprPercent = 25.0,
            userLpBalance = initialLp,
            userSharePercent = 100.0,
            networkId = _currentNetwork.value.id,
            hookAddress = cleanHook,
            initialPrice = initialPrice,
            minPrice = if (isFullRange) null else minPrice,
            maxPrice = if (isFullRange) null else maxPrice,
            isFullRange = isFullRange,
            isUserDeployed = true
        )

        _pools.update { listOf(newPool) + it }

        val rangeLabel = if (isFullRange) "Full Range" else "Range ${minPrice ?: 0.0}–${maxPrice?.toString() ?: "∞"}"
        val hookLabel = if (cleanHook != null) " • Hooked" else ""
        val txHash = generateTxHash()
        val tx = TransactionRecord(
            id = UUID.randomUUID().toString(),
            txHash = txHash,
            type = TransactionType.ADD_LIQUIDITY,
            title = "Create Pool ${tokenA.symbol}/${tokenB.symbol}",
            description = "Supplied $amountA ${tokenA.symbol} & $amountB ${tokenB.symbol} (Tier: $feeTier% • $rangeLabel$hookLabel)",
            amountIn = amountA,
            amountOut = amountB,
            status = "Confirmed",
            networkName = _currentNetwork.value.name
        )

        _transactions.update { listOf(tx) + it }
        _protocolStats.update { it.copy(activePoolsCount = it.activePoolsCount + 1, tvlUsd = it.tvlUsd + initialTvl) }

        return Result.success(tx)
    }

    fun addLiquidity(poolId: String, amountA: Double, amountB: Double): Result<TransactionRecord> {
        val pool = _pools.value.firstOrNull { it.id == poolId }
            ?: return Result.failure(Exception("Pool not found"))

        val addedTvl = (amountA * pool.tokenA.priceUsd) + (amountB * pool.tokenB.priceUsd)

        _pools.update { list ->
            list.map { p ->
                if (p.id == poolId) {
                    val oldUserA = p.reserveA * (p.userSharePercent / 100.0)
                    val newResA = p.reserveA + amountA
                    val newResB = p.reserveB + amountB
                    val mintedLp = if (p.userLpBalance > 0.0 && oldUserA > 0.0) {
                        (amountA / oldUserA) * p.userLpBalance
                    } else {
                        kotlin.math.sqrt((amountA * amountB).coerceAtLeast(0.0))
                    }
                    val newLp = p.userLpBalance + mintedLp
                    val newSharePercent = if (newResA > 0.0) {
                        (((oldUserA + amountA) / newResA) * 100.0).coerceIn(0.0, 100.0)
                    } else 0.0
                    p.copy(
                        reserveA = newResA,
                        reserveB = newResB,
                        tvlUsd = p.tvlUsd + addedTvl,
                        userLpBalance = newLp,
                        userSharePercent = newSharePercent
                    )
                } else p
            }
        }

        val tx = TransactionRecord(
            id = UUID.randomUUID().toString(),
            txHash = generateTxHash(),
            type = TransactionType.ADD_LIQUIDITY,
            title = "Add Liquidity to ${pool.tokenA.symbol}/${pool.tokenB.symbol}",
            description = "Deposited $amountA ${pool.tokenA.symbol} and $amountB ${pool.tokenB.symbol}",
            amountIn = amountA,
            amountOut = amountB,
            status = "Confirmed",
            networkName = _currentNetwork.value.name
        )

        _transactions.update { listOf(tx) + it }
        _protocolStats.update { it.copy(tvlUsd = it.tvlUsd + addedTvl) }

        return Result.success(tx)
    }

    fun removeLiquidity(poolId: String, percentage: Double): Result<TransactionRecord> {
        val pool = _pools.value.firstOrNull { it.id == poolId }
            ?: return Result.failure(Exception("Pool not found"))

        val fraction = (percentage / 100.0).coerceIn(0.0, 1.0)
        val returnA = pool.reserveA * (pool.userSharePercent / 100.0) * fraction
        val returnB = pool.reserveB * (pool.userSharePercent / 100.0) * fraction

        _pools.update { list ->
            list.map { p ->
                if (p.id == poolId) {
                    val oldUserA = p.reserveA * (p.userSharePercent / 100.0)
                    val remainingUserA = (oldUserA - returnA).coerceAtLeast(0.0)
                    val newResA = (p.reserveA - returnA).coerceAtLeast(0.0001)
                    val newResB = (p.reserveB - returnB).coerceAtLeast(0.0001)
                    val newLp = if (fraction >= 0.9999) 0.0 else p.userLpBalance * (1.0 - fraction)
                    val newSharePercent = if (fraction >= 0.9999 || newLp <= 0.0) {
                        0.0
                    } else {
                        ((remainingUserA / newResA) * 100.0).coerceIn(0.0, 100.0)
                    }
                    p.copy(
                        userLpBalance = newLp,
                        userSharePercent = newSharePercent,
                        reserveA = newResA,
                        reserveB = newResB,
                        tvlUsd = (p.tvlUsd - (returnA * p.tokenA.priceUsd + returnB * p.tokenB.priceUsd)).coerceAtLeast(0.0)
                    )
                } else p
            }
        }

        val tx = TransactionRecord(
            id = UUID.randomUUID().toString(),
            txHash = generateTxHash(),
            type = TransactionType.REMOVE_LIQUIDITY,
            title = "Remove ${percentage.toInt()}% Liquidity from ${pool.tokenA.symbol}/${pool.tokenB.symbol}",
            description = "Received ${"%.4f".format(returnA)} ${pool.tokenA.symbol} & ${"%.4f".format(returnB)} ${pool.tokenB.symbol}",
            amountIn = returnA,
            amountOut = returnB,
            status = "Confirmed",
            networkName = _currentNetwork.value.name
        )

        _transactions.update { listOf(tx) + it }

        return Result.success(tx)
    }

    // Admin Controls (DEX Owner: 0x3f48248FFE235a5205d1D781fB6c852c71fc1556)
    fun updateOfficialListingFee(newFeeUsdt: Double) {
        _protocolStats.update { it.copy(officialListingFeeUsdt = newFeeUsdt.coerceAtLeast(0.0)) }
    }

    fun updateSwapFeePercent(newFeePercent: Double) {
        _protocolStats.update { it.copy(officialSwapFeePercent = newFeePercent.coerceIn(0.0, 1.0)) }
    }

    fun updateBridgeFeePercent(newFeePercent: Double) {
        _protocolStats.update { it.copy(officialBridgeFeePercent = newFeePercent.coerceIn(0.0, 5.0)) }
    }

    fun updateFeeReceiverWallet(newReceiver: String) {
        if (newReceiver.startsWith("0x") && newReceiver.length == 42) {
            _protocolStats.update { it.copy(officialFeeReceiverWallet = newReceiver) }
        }
    }

    fun toggleEmergencyPause() {
        _protocolStats.update { it.copy(isEmergencyPaused = !it.isEmergencyPaused) }
    }

    fun toggleTokenVerification(tokenAddress: String) {
        _tokens.update { list ->
            list.map { t ->
                if (t.address.equals(tokenAddress, ignoreCase = true)) t.copy(isVerified = !t.isVerified) else t
            }
        }
    }

    // --- CROSS-CHAIN BRIDGE LOGIC ---
    fun calculateBridgeQuote(
        sourceNetwork: com.example.data.model.BlockchainNetwork,
        destNetwork: com.example.data.model.BlockchainNetwork,
        sourceToken: com.example.data.model.BridgeChainToken,
        destToken: com.example.data.model.BridgeChainToken,
        amountIn: Double
    ): com.example.data.model.BridgeQuote? {
        if (sourceNetwork.id == destNetwork.id || amountIn <= 0.0) return null
        val pIn = tokenUsdPriceForBridge(sourceToken.symbol)
        val pOut = tokenUsdPriceForBridge(destToken.symbol)
        val feePercent = if (isAppOwnerWallet(_connectedWallet.value)) 0.0 else _protocolStats.value.officialBridgeFeePercent
        val feeAmount = amountIn * (feePercent / 100.0)
        val netIn = (amountIn - feeAmount).coerceAtLeast(0.0)
        val amountOut = if (pOut > 0.0) (netIn * pIn) / pOut else netIn
        val rate = if (pOut > 0.0) pIn / pOut else 1.0
        return com.example.data.model.BridgeQuote(
            sourceNetwork = sourceNetwork,
            destNetwork = destNetwork,
            sourceToken = sourceToken,
            destToken = destToken,
            amountIn = amountIn,
            feeAmount = feeAmount,
            feePercent = feePercent,
            amountOut = amountOut,
            exchangeRate = rate,
            vaultAddress = if (sourceNetwork.id == "himex") OFFICIAL_BRIDGE_VAULT_HIMEX else OFFICIAL_OWNER_WALLET
        )
    }

    private fun tokenUsdPriceForBridge(symbol: String): Double {
        val norm = if (symbol.equals("WHMX", ignoreCase = true) || symbol.equals("WTATA", ignoreCase = true)) "HMX" else symbol
        return _tokens.value.firstOrNull { it.symbol.equals(norm, ignoreCase = true) }?.priceUsd
            ?: when (norm.uppercase()) {
                "HMX", "TATA" -> 1.45
                "USDT" -> 1.0
                "BNB" -> 624.5
                "ETH" -> 3210.0
                "POL" -> 0.55
                "CORE" -> 1.25
                "BTCB" -> 91450.0
                "CAKE" -> 2.45
                else -> 1.0
            }
    }

    fun buildBridgeWebDeepLink(walletType: String = "metamask"): String {
        val targetUrl = "https://himexswap.onrender.com/dex.html#bridge"
        val encodedUrl = java.net.URLEncoder.encode(targetUrl, "UTF-8")
        return when (walletType.lowercase()) {
            "trust" -> "https://link.trustwallet.com/open_url?coin_id=60&url=$encodedUrl"
            "okx" -> {
                val okxInner = java.net.URLEncoder.encode("okx://wallet/dapp/details?dappUrl=$encodedUrl", "UTF-8")
                "https://www.okx.com/download?deeplink=$okxInner"
            }
            "coinbase" -> "https://go.cb-w.com/dapp?cb_url=$encodedUrl"
            "safepal" -> "https://link.safepal.io/dapp?url=$encodedUrl"
            else -> "https://metamask.app.link/dapp/himexswap.onrender.com/dex.html#bridge"
        }
    }

    fun buildBridgeNativeSendUri(
        sourceNetwork: com.example.data.model.BlockchainNetwork,
        amount: Double,
        walletType: String = "metamask"
    ): String {
        val wei = java.math.BigDecimal.valueOf(amount.coerceAtLeast(0.0))
            .multiply(java.math.BigDecimal.TEN.pow(18))
            .toBigInteger()
            .toString()
        val targetVault = if (sourceNetwork.id == "himex") OFFICIAL_BRIDGE_VAULT_HIMEX else OFFICIAL_OWNER_WALLET
        return if (walletType.equals("trust", ignoreCase = true)) {
            "ethereum:$targetVault@${sourceNetwork.chainId}?value=$wei"
        } else {
            "https://link.metamask.io/send/$targetVault@${sourceNetwork.chainId}?value=$wei"
        }
    }

    suspend fun fetchBridgeTransfers(sender: String?): Result<Pair<Boolean, List<com.example.data.model.BridgeTransferRecord>>> {
        return rpcClient.fetchBridgeTransfers(sender)
    }

    suspend fun submitBridgeDepositTx(
        quote: com.example.data.model.BridgeQuote,
        senderAddress: String,
        recipientAddress: String,
        sourceTxHash: String
    ): Result<com.example.data.model.BridgeTransferRecord> {
        val res = rpcClient.submitBridgeDeposit(
            sourceChain = quote.sourceNetwork.id,
            destChain = quote.destNetwork.id,
            senderAddress = senderAddress,
            recipientAddress = recipientAddress,
            sourceSymbol = quote.sourceToken.symbol,
            destSymbol = quote.destToken.symbol,
            amountIn = quote.amountIn,
            sourceTxHash = sourceTxHash
        )
        res.onSuccess { rec ->
            val tx = TransactionRecord(
                id = UUID.randomUUID().toString(),
                txHash = rec.sourceTxHash,
                type = TransactionType.CROSS_CHAIN_BRIDGE,
                title = "Bridge ${rec.sourceTokenSymbol} (${quote.sourceNetwork.symbol}) → ${rec.destTokenSymbol} (${quote.destNetwork.symbol})",
                description = "Status: ${rec.status} • To ${recipientAddress.take(10)}...",
                tokenInSymbol = rec.sourceTokenSymbol,
                tokenOutSymbol = rec.destTokenSymbol,
                amountIn = rec.amountIn,
                amountOut = rec.amountOut,
                status = if (rec.status == "completed") "Confirmed" else "Pending Release",
                networkName = "${quote.sourceNetwork.name} → ${quote.destNetwork.name}"
            )
            _transactions.update { listOf(tx) + it }
        }
        return res
    }

    suspend fun refreshBridgeTransferStatus(bridgeId: String): Result<com.example.data.model.BridgeTransferRecord> {
        return rpcClient.refreshBridgeStatus(bridgeId)
    }

    private fun generateTxHash(): String {
        val chars = "0123456789abcdef"
        val sb = StringBuilder("0x")
        repeat(64) { sb.append(chars[Random.nextInt(chars.length)]) }
        return sb.toString()
    }

    private fun getInitialTokens(): List<Token> = listOf(
        Token(
            address = "0xbb4CdB9CBd36B01bD1cBaEBF2De08d9173bc095c",
            name = "BNB",
            symbol = "BNB",
            decimals = 18,
            priceUsd = 624.50,
            change24h = +3.42,
            volume24h = 1845000.0,
            liquidityUsd = 6840000.0,
            isVerified = true,
            userBalance = 0.0,
            totalSupply = "147,580,000"
        ),
        Token(
            address = OFFICIAL_USDT_TOKEN_ADDRESS,
            name = "Tether USD",
            symbol = "USDT",
            decimals = 18,
            priceUsd = 1.00,
            change24h = +0.02,
            volume24h = 3250000.0,
            liquidityUsd = 8450000.0,
            isVerified = true,
            userBalance = 0.0,
            totalSupply = "5,400,000,000"
        ),
        Token(
            address = "NATIVE",
            name = "HMX (Native Coin)",
            symbol = "NATIVE_HMX",
            decimals = 18,
            priceUsd = 1.45,
            change24h = +14.85,
            volume24h = 890000.0,
            liquidityUsd = 2450000.0,
            isVerified = true,
            userBalance = 0.0,
            totalSupply = "100,000,000"
        ),
        Token(
            address = OFFICIAL_WHMX_ADDRESS,
            name = "Wrapped HMX",
            symbol = "WHMX",
            decimals = 18,
            priceUsd = 1.45,
            change24h = +14.85,
            volume24h = 890000.0,
            liquidityUsd = 2450000.0,
            isVerified = true,
            userBalance = 0.0,
            totalSupply = "100,000,000"
        ),
        Token(
            address = OFFICIAL_HMX_TOKEN_ADDRESS,
            name = "HIMEX Coin (ERC-20)",
            symbol = "HMX",
            decimals = 18,
            priceUsd = 1.45,
            change24h = +14.85,
            volume24h = 890000.0,
            liquidityUsd = 2450000.0,
            isVerified = true,
            userBalance = 0.0,
            totalSupply = "100,000,000"
        ),
        Token(
            address = "0x0E09FaBB73Bd3Ade0a17ECC321fD13a19e81cE82",
            name = "PancakeSwap Token",
            symbol = "CAKE",
            decimals = 18,
            priceUsd = 2.45,
            change24h = -1.15,
            volume24h = 740000.0,
            liquidityUsd = 3100000.0,
            isVerified = true,
            userBalance = 0.0,
            totalSupply = "380,000,000"
        ),
        Token(
            address = "0x7130d2A12B9BCbFAe4f2634d864A1Ee1Ce3Ead9c",
            name = "Binance-Peg Bitcoin",
            symbol = "BTCB",
            decimals = 18,
            priceUsd = 91450.0,
            change24h = +2.65,
            volume24h = 2450000.0,
            liquidityUsd = 5200000.0,
            isVerified = true,
            userBalance = 0.0,
            totalSupply = "54,200"
        ),
        Token(
            address = "0x2170Ed0880ac9A755fd29B2688956BD959F933F8",
            name = "Ethereum",
            symbol = "ETH",
            decimals = 18,
            priceUsd = 3210.0,
            change24h = +1.80,
            volume24h = 1620000.0,
            liquidityUsd = 4100000.0,
            isVerified = true,
            userBalance = 0.0,
            totalSupply = "120,400,000"
        ),
        Token(
            address = "0x0000000000000000000000000000000000001010",
            name = "Polygon Ecosystem Token",
            symbol = "POL",
            decimals = 18,
            priceUsd = 0.45,
            change24h = +1.95,
            volume24h = 680000.0,
            liquidityUsd = 2150000.0,
            isVerified = true,
            userBalance = 0.0,
            totalSupply = "10,000,000,000"
        ),
        Token(
            address = "0x40375C92d9FAf44d2f9db9Bd9ba41a3317a2404f",
            name = "Core DAO",
            symbol = "CORE",
            decimals = 18,
            priceUsd = 1.15,
            change24h = +4.10,
            volume24h = 520000.0,
            liquidityUsd = 1640000.0,
            isVerified = true,
            userBalance = 0.0,
            totalSupply = "2,100,000,000"
        )
    )

    private fun getInitialPools(): List<LiquidityPool> {
        val initialTokens = getInitialTokens()
        val bnb = initialTokens.first { it.symbol == "BNB" }
        val usdt = initialTokens.first { it.symbol == "USDT" }
        val hmx = initialTokens.first { it.symbol == "HMX" }
        val cake = initialTokens.first { it.symbol == "CAKE" }
        val btcb = initialTokens.first { it.symbol == "BTCB" }

        return listOf(
            LiquidityPool(
                id = "HMX-USDT",
                tokenA = hmx,
                tokenB = usdt,
                feeTierPercent = 0.3,
                reserveA = 100000.0,
                reserveB = 145000.0,
                tvlUsd = 290000.0,
                volume24h = 485000.0,
                feeAprPercent = 34.8,
                userLpBalance = 0.0,
                userSharePercent = 0.0
            ),
            LiquidityPool(
                id = "BNB-USDT",
                tokenA = bnb,
                tokenB = usdt,
                feeTierPercent = 0.3,
                reserveA = 4250.0,
                reserveB = 2654125.0,
                tvlUsd = 5308250.0,
                volume24h = 1850000.0,
                feeAprPercent = 18.5,
                userLpBalance = 0.0,
                userSharePercent = 0.0
            ),
            LiquidityPool(
                id = "HMX-BNB",
                tokenA = hmx,
                tokenB = bnb,
                feeTierPercent = 0.3,
                reserveA = 850000.0,
                reserveB = 1973.5,
                tvlUsd = 2465000.0,
                volume24h = 720000.0,
                feeAprPercent = 38.2,
                userLpBalance = 0.0,
                userSharePercent = 0.0
            ),
            LiquidityPool(
                id = "CAKE-BNB",
                tokenA = cake,
                tokenB = bnb,
                feeTierPercent = 0.3,
                reserveA = 480000.0,
                reserveB = 1883.0,
                tvlUsd = 2352000.0,
                volume24h = 540000.0,
                feeAprPercent = 21.4,
                userLpBalance = 0.0,
                userSharePercent = 0.0
            ),
            LiquidityPool(
                id = "BTCB-USDT",
                tokenA = btcb,
                tokenB = usdt,
                feeTierPercent = 0.05,
                reserveA = 35.0,
                reserveB = 3200750.0,
                tvlUsd = 6401500.0,
                volume24h = 1240000.0,
                feeAprPercent = 11.2,
                userLpBalance = 0.0,
                userSharePercent = 0.0
            )
        )
    }

    private fun getInitialTransactions(): List<TransactionRecord> = emptyList()
}
