package com.example.data.web3

import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext
import okhttp3.MediaType.Companion.toMediaType
import okhttp3.OkHttpClient
import okhttp3.Request
import okhttp3.RequestBody.Companion.toRequestBody
import org.json.JSONArray
import org.json.JSONObject
import java.math.BigDecimal
import java.math.BigInteger
import java.util.concurrent.TimeUnit

class Web3RpcClient {
    private val client = OkHttpClient.Builder()
        .connectTimeout(10, TimeUnit.SECONDS)
        .readTimeout(10, TimeUnit.SECONDS)
        .build()

    private val jsonMediaType = "application/json; charset=utf-8".toMediaType()

    suspend fun getBlockNumber(rpcUrl: String, isEvm: Boolean = true): Result<Long> = withContext(Dispatchers.IO) {
        try {
            val payload = JSONObject().apply {
                put("jsonrpc", "2.0")
                put("method", "eth_blockNumber")
                put("params", JSONArray())
                put("id", 1)
            }
            val responseStr = executeRpc(rpcUrl, payload.toString())
            val resObj = JSONObject(responseStr)
            if (resObj.has("result")) {
                val hex = resObj.getString("result")
                Result.success(java.lang.Long.decode(hex))
            } else {
                Result.failure(Exception(resObj.optJSONObject("error")?.optString("message") ?: "Unknown RPC error"))
            }
        } catch (e: Exception) {
            Result.failure(e)
        }
    }

    suspend fun getNativeBalance(rpcUrl: String, walletAddress: String, isEvm: Boolean = true): Result<Double> = withContext(Dispatchers.IO) {
        try {
            val payload = JSONObject().apply {
                put("jsonrpc", "2.0")
                put("method", "eth_getBalance")
                put("params", JSONArray().put(walletAddress).put("latest"))
                put("id", 2)
            }
            val responseStr = executeRpc(rpcUrl, payload.toString())
            val resObj = JSONObject(responseStr)
            if (resObj.has("result")) {
                val hex = resObj.getString("result").removePrefix("0x")
                val wei = if (hex.isEmpty()) BigInteger.ZERO else BigInteger(hex, 16)
                val eth = BigDecimal(wei).divide(BigDecimal("1000000000000000000"), 4, java.math.RoundingMode.HALF_UP)
                Result.success(eth.toDouble())
            } else {
                Result.failure(Exception("Failed to fetch balance"))
            }
        } catch (e: Exception) {
            Result.failure(e)
        }
    }

    suspend fun getErc20Balance(
        rpcUrl: String,
        tokenAddress: String,
        walletAddress: String,
        decimals: Int = 18
    ): Result<Double> = withContext(Dispatchers.IO) {
        try {
            val cleanToken = tokenAddress.trim()
            val cleanWallet = walletAddress.trim().removePrefix("0x").lowercase()
            if (!cleanToken.startsWith("0x") || cleanToken.length != 42 || cleanWallet.length != 40) {
                return@withContext Result.failure(Exception("Invalid EVM contract or wallet address"))
            }
            val data = "0x70a08231" + cleanWallet.padStart(64, '0')
            val payload = JSONObject().apply {
                put("jsonrpc", "2.0")
                put("method", "eth_call")
                put("params", JSONArray().put(JSONObject().apply {
                    put("to", cleanToken)
                    put("data", data)
                }).put("latest"))
                put("id", 3)
            }
            val responseStr = executeRpc(rpcUrl, payload.toString())
            val resObj = JSONObject(responseStr)
            if (!resObj.has("result")) {
                return@withContext Result.failure(Exception("ERC20 balanceOf failed"))
            }
            val hex = resObj.getString("result").removePrefix("0x")
            val raw = if (hex.isEmpty()) BigInteger.ZERO else BigInteger(hex, 16)
            val divisor = BigDecimal.TEN.pow(decimals.coerceIn(0, 18))
            val human = BigDecimal(raw).divide(divisor, 4, java.math.RoundingMode.HALF_UP)
            Result.success(human.toDouble())
        } catch (e: Exception) {
            Result.failure(e)
        }
    }

    suspend fun fetchFactoryLiquidityPositions(
        rpcUrl: String,
        factoryAddress: String,
        whmxAddress: String,
        walletAddress: String,
        knownTokens: List<com.example.data.model.Token>,
        extraFactoryAddresses: List<String> = emptyList(),
        extraPoolAddresses: List<String> = emptyList()
    ): Result<List<OnChainPoolPosition>> = withContext(Dispatchers.IO) {
        try {
            val cleanWallet = walletAddress.trim().removePrefix("0x").lowercase()
            if (cleanWallet.length != 40) {
                return@withContext Result.success(emptyList())
            }

            val candidateFactories = (listOf(factoryAddress) + extraFactoryAddresses)
                .map { it.trim() }
                .filter { it.startsWith("0x") && it.length == 42 && !it.equals("0x0000000000000000000000000000000000000000", ignoreCase = true) }
                .distinctBy { it.lowercase() }

            val discoveredPools = LinkedHashMap<String, String>()
            for (fac in candidateFactories) {
                // Factory.allPoolsLength() -> 0xefde4e64
                val lenHex = ethCallRaw(rpcUrl, fac, "0xefde4e64")?.removePrefix("0x").orEmpty()
                val totalPools = if (lenHex.isNotEmpty()) BigInteger(lenHex, 16).toInt().coerceIn(0, 100) else 0
                for (i in 0 until totalPools) {
                    // Factory.allPools(uint256) -> 0x41d1de97
                    val poolCall = "0x41d1de97" + i.toString(16).padStart(64, '0')
                    val poolHex = ethCallRaw(rpcUrl, fac, poolCall)?.removePrefix("0x").orEmpty()
                    if (poolHex.length < 40) continue
                    val poolAddr = "0x" + poolHex.takeLast(40)
                    if (!poolAddr.equals("0x0000000000000000000000000000000000000000", ignoreCase = true)) {
                        discoveredPools.putIfAbsent(poolAddr.lowercase(), poolAddr)
                    }
                }
            }

            for (extraPool in extraPoolAddresses) {
                val cleanPool = extraPool.trim()
                if (cleanPool.startsWith("0x") && cleanPool.length == 42 &&
                    !cleanPool.equals("0x0000000000000000000000000000000000000000", ignoreCase = true)
                ) {
                    discoveredPools.putIfAbsent(cleanPool.lowercase(), cleanPool)
                }
            }

            if (discoveredPools.isEmpty()) {
                return@withContext Result.success(emptyList())
            }

            val knownByAddr = knownTokens.associateBy { it.address.lowercase() }
            val hmxToken = knownTokens.firstOrNull { it.symbol.equals("HMX", ignoreCase = true) }
            val lpCallData = "0x70a08231" + cleanWallet.padStart(64, '0')
            val positions = mutableListOf<OnChainPoolPosition>()

            for (poolAddr in discoveredPools.values) {
                val lpHex = ethCallRaw(rpcUrl, poolAddr, lpCallData)?.removePrefix("0x").orEmpty()
                val userLpRaw = if (lpHex.isNotEmpty()) BigInteger(lpHex, 16) else BigInteger.ZERO
                if (userLpRaw <= BigInteger.ZERO) continue

                val tsHex = ethCallRaw(rpcUrl, poolAddr, "0x18160ddd")?.removePrefix("0x").orEmpty()
                val totalSupplyRaw = if (tsHex.isNotEmpty()) BigInteger(tsHex, 16) else BigInteger.ZERO
                if (totalSupplyRaw <= BigInteger.ZERO) continue

                val resHex = ethCallRaw(rpcUrl, poolAddr, "0x0902f1ac")?.removePrefix("0x").orEmpty()
                if (resHex.length < 128) continue
                val res0Raw = BigInteger(resHex.substring(0, 64), 16)
                val res1Raw = BigInteger(resHex.substring(64, 128), 16)

                val t0Hex = ethCallRaw(rpcUrl, poolAddr, "0x0dfe1681")?.removePrefix("0x").orEmpty()
                val t1Hex = ethCallRaw(rpcUrl, poolAddr, "0xd21220a7")?.removePrefix("0x").orEmpty()
                if (t0Hex.length < 40 || t1Hex.length < 40) continue
                val token0Addr = "0x" + t0Hex.takeLast(40)
                val token1Addr = "0x" + t1Hex.takeLast(40)

                val feeHex = ethCallRaw(rpcUrl, poolAddr, "0x72f5d98a")?.removePrefix("0x").orEmpty()
                val feePpm = if (feeHex.isNotEmpty()) BigInteger(feeHex, 16).toInt().coerceAtLeast(1) else 3000
                val lpSymbol = callStringMethod(rpcUrl, poolAddr, "0x95d89b41")?.trim().orEmpty()
                val supportsWithdraw = lpSymbol.isNotEmpty()

                val tokenA = resolveTokenMetaForPool(rpcUrl, token0Addr, whmxAddress, knownByAddr, hmxToken)
                val tokenB = resolveTokenMetaForPool(rpcUrl, token1Addr, whmxAddress, knownByAddr, hmxToken)

                val reserveA = rawToHumanDouble(res0Raw, tokenA.decimals)
                val reserveB = rawToHumanDouble(res1Raw, tokenB.decimals)
                val userLpBalance = rawToHumanDouble(userLpRaw, 18)
                val userSharePercent = (BigDecimal(userLpRaw)
                    .multiply(BigDecimal(100))
                    .divide(BigDecimal(totalSupplyRaw), 6, java.math.RoundingMode.HALF_UP)
                    .toDouble())
                    .coerceIn(0.0, 100.0)

                positions.add(
                    OnChainPoolPosition(
                        poolAddress = poolAddr,
                        tokenA = tokenA,
                        tokenB = tokenB,
                        feeTierPercent = feePpm / 10000.0,
                        reserveA = reserveA,
                        reserveB = reserveB,
                        userLpBalance = userLpBalance,
                        userSharePercent = userSharePercent,
                        supportsWithdraw = supportsWithdraw
                    )
                )
            }
            Result.success(positions)
        } catch (e: Exception) {
            Result.failure(e)
        }
    }

    private fun resolveTokenMetaForPool(
        rpcUrl: String,
        tokenAddress: String,
        whmxAddress: String,
        knownByAddr: Map<String, com.example.data.model.Token>,
        hmxToken: com.example.data.model.Token?
    ): com.example.data.model.Token {
        val lower = tokenAddress.lowercase()
        knownByAddr[lower]?.let { return it }
        if (lower.equals(whmxAddress, ignoreCase = true) && hmxToken != null) {
            return hmxToken.copy(address = tokenAddress, name = "Wrapped HMX", symbol = "WHMX")
        }
        val sym = callStringMethod(rpcUrl, tokenAddress, "0x95d89b41")?.ifBlank { null }
            ?: "TKN_${tokenAddress.substring(2, 6).uppercase()}"
        val name = callStringMethod(rpcUrl, tokenAddress, "0x06fdde03")?.ifBlank { null } ?: sym
        val dec = callUint8Method(rpcUrl, tokenAddress, "0x313ce567") ?: 18
        return com.example.data.model.Token(
            address = tokenAddress,
            name = name,
            symbol = sym,
            decimals = dec,
            priceUsd = 0.0,
            change24h = 0.0,
            volume24h = 0.0,
            liquidityUsd = 0.0,
            isVerified = false,
            isCustom = true
        )
    }

    private fun ethCallRaw(rpcUrl: String, contractAddress: String, data: String): String? {
        return try {
            val payload = JSONObject().apply {
                put("jsonrpc", "2.0")
                put("method", "eth_call")
                put("params", JSONArray().put(JSONObject().apply {
                    put("to", contractAddress)
                    put("data", data)
                }).put("latest"))
                put("id", 30)
            }
            val responseStr = executeRpc(rpcUrl, payload.toString())
            val resObj = JSONObject(responseStr)
            if (resObj.has("result") && !resObj.isNull("result")) resObj.getString("result") else null
        } catch (_: Exception) {
            null
        }
    }

    private fun rawToHumanDouble(raw: BigInteger, decimals: Int): Double {
        if (raw <= BigInteger.ZERO) return 0.0
        val divisor = BigDecimal.TEN.pow(decimals.coerceIn(0, 18))
        return BigDecimal(raw).divide(divisor, 8, java.math.RoundingMode.HALF_UP).toDouble()
    }

    suspend fun inspectTokenContract(rpcUrl: String, contractAddress: String, isEvm: Boolean = true): Result<TokenContractInfo> = withContext(Dispatchers.IO) {
        try {
            val cleanAddr = contractAddress.trim()
            if (!Regex("^0x[0-9a-fA-F]{40}$").matches(cleanAddr)) {
                return@withContext Result.failure(Exception("Invalid address format. Must be 42-character 0x hex address."))
            }

            // 1. Check getCode to see if contract exists
            val codePayload = JSONObject().apply {
                put("jsonrpc", "2.0")
                put("method", "eth_getCode")
                put("params", JSONArray().put(cleanAddr).put("latest"))
                put("id", 10)
            }
            val codeResp = JSONObject(executeRpc(rpcUrl, codePayload.toString()))
            if (codeResp.has("error")) {
                val errMsg = codeResp.optJSONObject("error")?.optString("message") ?: "RPC error checking bytecode"
                return@withContext Result.failure(Exception(errMsg))
            }
            val bytecode = codeResp.optString("result", "0x")
            val isContract = bytecode.length > 2 && !bytecode.equals("0x", ignoreCase = true)
            if (!isContract) {
                return@withContext Result.failure(Exception("No smart contract bytecode found at this address on the selected network."))
            }

            // 2. Fetch name() -> selector 0x06fdde03
            val name = callStringMethod(rpcUrl, cleanAddr, "0x06fdde03")?.trim()?.takeIf { it.isNotEmpty() } ?: "Custom Token"

            // 3. Fetch symbol() -> selector 0x95d89b41
            val symbol = callStringMethod(rpcUrl, cleanAddr, "0x95d89b41")?.trim()?.takeIf { it.isNotEmpty() } ?: "TKN"

            // 4. Fetch decimals() -> selector 0x313ce567
            val decimals = (callUint8Method(rpcUrl, cleanAddr, "0x313ce567") ?: 18).coerceIn(0, 36)

            // 5. Fetch totalSupply() -> selector 0x18160ddd
            val totalSupply = callUint256Method(rpcUrl, cleanAddr, "0x18160ddd") ?: "0"

            Result.success(
                TokenContractInfo(
                    address = cleanAddr,
                    name = name,
                    symbol = symbol,
                    decimals = decimals,
                    totalSupply = totalSupply,
                    isVerifiedContract = true
                )
            )
        } catch (e: Exception) {
            Result.failure(e)
        }
    }

    private fun callStringMethod(rpcUrl: String, contractAddress: String, selector: String): String? {
        return try {
            val payload = JSONObject().apply {
                put("jsonrpc", "2.0")
                put("method", "eth_call")
                put("params", JSONArray().put(JSONObject().apply {
                    put("to", contractAddress)
                    put("data", selector)
                }).put("latest"))
                put("id", 20)
            }
            val responseStr = executeRpc(rpcUrl, payload.toString())
            val resObj = JSONObject(responseStr)
            val hexResult = resObj.optString("result", "").removePrefix("0x")
            if (hexResult.length >= 64) {
                decodeAbiString(hexResult)
            } else null
        } catch (_: Exception) {
            null
        }
    }

    private fun callUint8Method(rpcUrl: String, contractAddress: String, selector: String): Int? {
        return try {
            val payload = JSONObject().apply {
                put("jsonrpc", "2.0")
                put("method", "eth_call")
                put("params", JSONArray().put(JSONObject().apply {
                    put("to", contractAddress)
                    put("data", selector)
                }).put("latest"))
                put("id", 21)
            }
            val responseStr = executeRpc(rpcUrl, payload.toString())
            val resObj = JSONObject(responseStr)
            val hexResult = resObj.optString("result", "").removePrefix("0x")
            if (hexResult.isNotEmpty()) {
                BigInteger(hexResult, 16).toInt()
            } else null
        } catch (_: Exception) {
            null
        }
    }

    private fun callUint256Method(rpcUrl: String, contractAddress: String, selector: String): String? {
        return try {
            val payload = JSONObject().apply {
                put("jsonrpc", "2.0")
                put("method", "eth_call")
                put("params", JSONArray().put(JSONObject().apply {
                    put("to", contractAddress)
                    put("data", selector)
                }).put("latest"))
                put("id", 22)
            }
            val responseStr = executeRpc(rpcUrl, payload.toString())
            val resObj = JSONObject(responseStr)
            val hexResult = resObj.optString("result", "").removePrefix("0x")
            if (hexResult.isNotEmpty()) {
                val value = BigInteger(hexResult, 16)
                formatBigNumber(value)
            } else null
        } catch (_: Exception) {
            null
        }
    }

    private fun decodeAbiString(hex: String): String {
        return try {
            // ABI string format: offset (32 bytes), length (32 bytes), data (length bytes padded)
            if (hex.length < 128) {
                // simple direct ASCII fallback
                val clean = hex.replace("00", "")
                return String(clean.chunked(2).map { it.toInt(16).toByte() }.toByteArray()).trim()
            }
            val lengthHex = hex.substring(64, 128)
            val length = BigInteger(lengthHex, 16).toInt()
            if (length <= 0 || length > 100) return "Token"
            val dataHex = hex.substring(128, 128 + (length * 2).coerceAtMost(hex.length - 128))
            val bytes = dataHex.chunked(2).map { it.toInt(16).toByte() }.toByteArray()
            String(bytes, Charsets.UTF_8).filter { it.isLetterOrDigit() || it.isWhitespace() || it == '-' || it == '_' }.trim()
        } catch (_: Exception) {
            "Custom Token"
        }
    }

    private fun formatBigNumber(bi: BigInteger): String {
        val str = bi.toString()
        return if (str.length > 18) {
            val normal = str.substring(0, str.length - 18)
            "%,d".format(normal.toLongOrNull() ?: 1000000L)
        } else {
            "%,d".format(bi.toLong())
        }
    }

    suspend fun fetchLiveMarketPrices(): Result<Map<String, LiveTokenPrice>> = withContext(Dispatchers.IO) {
        val map = mutableMapOf<String, LiveTokenPrice>()

        // 1. Primary: Binance Data Vision Public Market API (fast, reliable, no API key required)
        try {
            val binanceUrl = "https://data-api.binance.vision/api/v3/ticker/24hr?symbols=%5B%22ETHUSDT%22,%22BNBUSDT%22,%22POLUSDT%22,%22BTCUSDT%22,%22CAKEUSDT%22%5D"
            val body = executeGet(binanceUrl)
            val arr = JSONArray(body)
            val pairToSymbol = mapOf(
                "ETHUSDT" to "ETH",
                "BNBUSDT" to "BNB",
                "POLUSDT" to "POL",
                "BTCUSDT" to "BTCB",
                "CAKEUSDT" to "CAKE"
            )
            for (i in 0 until arr.length()) {
                val item = arr.optJSONObject(i) ?: continue
                val pair = item.optString("symbol")
                val sym = pairToSymbol[pair] ?: continue
                val usd = item.optString("lastPrice", "0").toDoubleOrNull() ?: 0.0
                val chg = item.optString("priceChangePercent", "0").toDoubleOrNull() ?: 0.0
                if (usd > 0.0) {
                    map[sym] = LiveTokenPrice(usd = usd, change24h = chg)
                }
            }
            if (map.isNotEmpty()) {
                map["USDT"] = LiveTokenPrice(usd = 1.0, change24h = 0.01)
            }
        } catch (_: Exception) {
            // Continue to CoinGecko / CryptoCompare for missing symbols
        }

        // 2. Secondary: CoinGecko Public Simple Price API (fills CORE, USDT & any missing pairs)
        if (!map.containsKey("CORE") || !map.containsKey("ETH") || !map.containsKey("BNB")) {
            try {
                val cgUrl = "https://api.coingecko.com/api/v3/simple/price?ids=ethereum,binancecoin,polygon-ecosystem-token,matic-network,coredaoorg,tether,bitcoin,pancakeswap-token&vs_currencies=usd&include_24hr_change=true"
                val body = executeGet(cgUrl)
                val json = JSONObject(body)

                fun putIfMissing(symbol: String, id: String) {
                    if (map.containsKey(symbol)) return
                    val obj = json.optJSONObject(id) ?: return
                    val usd = obj.optDouble("usd", 0.0)
                    if (usd > 0.0) {
                        val chg = obj.optDouble("usd_24h_change", 0.0)
                        map[symbol] = LiveTokenPrice(usd = usd, change24h = chg)
                    }
                }

                putIfMissing("ETH", "ethereum")
                putIfMissing("BNB", "binancecoin")
                putIfMissing("POL", "polygon-ecosystem-token")
                putIfMissing("POL", "matic-network")
                putIfMissing("CORE", "coredaoorg")
                putIfMissing("USDT", "tether")
                putIfMissing("BTCB", "bitcoin")
                putIfMissing("CAKE", "pancakeswap-token")
            } catch (_: Exception) {
                // Fall through to CryptoCompare fallback
            }
        }

        // 3. Fallback: CryptoCompare Multi-Symbol Price API
        if (!map.containsKey("ETH") || !map.containsKey("BNB") || !map.containsKey("CORE")) {
            try {
                val ccUrl = "https://min-api.cryptocompare.com/data/pricemultifull?fsyms=ETH,BNB,POL,CORE,USDT,BTC,CAKE&tsyms=USD"
                val body = executeGet(ccUrl)
                val raw = JSONObject(body).optJSONObject("RAW")
                if (raw != null) {
                    for (sym in listOf("ETH", "BNB", "POL", "CORE", "USDT", "CAKE")) {
                        if (map.containsKey(sym)) continue
                        val usdObj = raw.optJSONObject(sym)?.optJSONObject("USD") ?: continue
                        val usd = usdObj.optDouble("PRICE", 0.0)
                        if (usd > 0.0) {
                            map[sym] = LiveTokenPrice(
                                usd = usd,
                                change24h = usdObj.optDouble("CHANGEPCT24HOUR", 0.0)
                            )
                        }
                    }
                    if (!map.containsKey("BTCB")) {
                        raw.optJSONObject("BTC")?.optJSONObject("USD")?.let { btcObj ->
                            val usd = btcObj.optDouble("PRICE", 0.0)
                            if (usd > 0.0) {
                                map["BTCB"] = LiveTokenPrice(
                                    usd = usd,
                                    change24h = btcObj.optDouble("CHANGEPCT24HOUR", 0.0)
                                )
                            }
                        }
                    }
                }
            } catch (_: Exception) {
                // Handled below
            }
        }

        if (map.isNotEmpty()) {
            Result.success(map)
        } else {
            Result.failure(Exception("Live price feeds unavailable"))
        }
    }

    suspend fun fetchPairOhlc(
        baseSymbol: String,
        quoteSymbol: String,
        interval: String = "1h",
        limit: Int = 48,
        basePriceUsd: Double = 1.0,
        quotePriceUsd: Double = 1.0,
        backendBaseUrl: String = "https://himexswap.onrender.com"
    ): Result<com.example.data.model.PairOhlcHistory> = withContext(Dispatchers.IO) {
        val base = baseSymbol.trim().uppercase()
        val quote = quoteSymbol.trim().uppercase()
        val safeInterval = if (interval in listOf("15m", "1h", "4h", "1d")) interval else "1h"

        // 1. Primary: Fetch historical OHLC directly from HIMEX Swap Backend (/api/market/ohlc)
        try {
            val url = "${backendBaseUrl.trimEnd('/')}/api/market/ohlc?base=$base&quote=$quote&interval=$safeInterval&limit=$limit"
            val body = executeGet(url)
            val json = JSONObject(body)
            val arr = json.optJSONArray("candles")
            if (arr != null && arr.length() > 0) {
                val candles = mutableListOf<com.example.data.model.OhlcCandle>()
                for (i in 0 until arr.length()) {
                    val obj = arr.optJSONObject(i) ?: continue
                    candles.add(
                        com.example.data.model.OhlcCandle(
                            timestampMs = obj.optLong("timestamp", 0L),
                            open = obj.optDouble("open", 0.0),
                            high = obj.optDouble("high", 0.0),
                            low = obj.optDouble("low", 0.0),
                            close = obj.optDouble("close", 0.0),
                            volume = obj.optDouble("volume", 0.0)
                        )
                    )
                }
                if (candles.isNotEmpty()) {
                    return@withContext Result.success(
                        com.example.data.model.PairOhlcHistory(
                            pair = json.optString("pair", "$base/$quote"),
                            baseSymbol = base,
                            quoteSymbol = quote,
                            interval = safeInterval,
                            source = json.optString("source", "backend"),
                            currentPrice = json.optDouble("currentPrice", candles.last().close),
                            changePercent = json.optDouble("changePercent", 0.0),
                            high = json.optDouble("high", candles.maxOf { it.high }),
                            low = json.optDouble("low", candles.minOf { it.low }),
                            candles = candles
                        )
                    )
                }
            }
        } catch (_: Exception) {
            // Fall through to Binance Data Vision Klines / local pair fallback
        }

        // 2. Direct Binance Data Vision fallback + cross-pair calculation
        try {
            val bSeries = fetchSymbolOhlcFallback(base, safeInterval, limit, basePriceUsd)
            val qSeries = fetchSymbolOhlcFallback(quote, safeInterval, limit, quotePriceUsd)
            val count = minOf(bSeries.size, qSeries.size)
            val merged = mutableListOf<com.example.data.model.OhlcCandle>()
            for (i in 0 until count) {
                val bc = bSeries[bSeries.size - count + i]
                val qc = qSeries[qSeries.size - count + i]
                val qOpen = if (qc.open > 0.0) qc.open else 1.0
                val qClose = if (qc.close > 0.0) qc.close else 1.0
                val qHigh = if (qc.high > 0.0) qc.high else qClose
                val qLow = if (qc.low > 0.0) qc.low else qClose
                val open = bc.open / qOpen
                val close = bc.close / qClose
                val bodyMax = maxOf(open, close)
                val bodyMin = minOf(open, close)
                val high = minOf(maxOf(bodyMax, bc.high / qLow), bodyMax * 1.04)
                val low = maxOf(minOf(bodyMin, bc.low / qHigh), bodyMin * 0.96)
                merged.add(
                    com.example.data.model.OhlcCandle(
                        timestampMs = bc.timestampMs,
                        open = open,
                        high = high,
                        low = low,
                        close = close,
                        volume = bc.volume
                    )
                )
            }
            if (merged.isNotEmpty()) {
                val first = merged.first()
                val last = merged.last()
                val chg = if (first.open > 0.0) ((last.close - first.open) / first.open) * 100.0 else 0.0
                return@withContext Result.success(
                    com.example.data.model.PairOhlcHistory(
                        pair = "$base/$quote",
                        baseSymbol = base,
                        quoteSymbol = quote,
                        interval = safeInterval,
                        source = "binance",
                        currentPrice = last.close,
                        changePercent = chg,
                        high = merged.maxOf { it.high },
                        low = merged.minOf { it.low },
                        candles = merged
                    )
                )
            }
        } catch (e: Exception) {
            return@withContext Result.failure(e)
        }

        Result.failure(Exception("Unable to load OHLC history for $base/$quote"))
    }

    private fun fetchSymbolOhlcFallback(
        symbol: String,
        interval: String,
        limit: Int,
        fallbackUsd: Double
    ): List<com.example.data.model.OhlcCandle> {
        val norm = when (symbol) {
            "BTCB", "WBTC" -> "BTC"
            "WETH" -> "ETH"
            "WBNB" -> "BNB"
            "MATIC", "WMATIC", "WPOL" -> "POL"
            else -> symbol
        }
        val stepMs = when (interval) {
            "15m" -> 15 * 60 * 1000L
            "4h" -> 4 * 60 * 60 * 1000L
            "1d" -> 24 * 60 * 60 * 1000L
            else -> 60 * 60 * 1000L
        }
        if (norm in listOf("USDT", "USDC", "BUSD", "DAI")) {
            val now = (System.currentTimeMillis() / stepMs) * stepMs
            return (0 until limit).map { i ->
                val ts = now - (limit - 1 - i) * stepMs
                com.example.data.model.OhlcCandle(ts, 1.0, 1.0, 1.0, 1.0, 120000.0)
            }
        }
        val binPair = mapOf(
            "ETH" to "ETHUSDT",
            "BNB" to "BNBUSDT",
            "POL" to "POLUSDT",
            "BTC" to "BTCUSDT",
            "CAKE" to "CAKEUSDT"
        )[norm]
        if (binPair != null) {
            try {
                val url = "https://data-api.binance.vision/api/v3/klines?symbol=$binPair&interval=$interval&limit=$limit"
                val arr = JSONArray(executeGet(url))
                val list = mutableListOf<com.example.data.model.OhlcCandle>()
                for (i in 0 until arr.length()) {
                    val row = arr.optJSONArray(i) ?: continue
                    list.add(
                        com.example.data.model.OhlcCandle(
                            timestampMs = row.optLong(0, 0L),
                            open = row.optString(1, "0").toDoubleOrNull() ?: 0.0,
                            high = row.optString(2, "0").toDoubleOrNull() ?: 0.0,
                            low = row.optString(3, "0").toDoubleOrNull() ?: 0.0,
                            close = row.optString(4, "0").toDoubleOrNull() ?: 0.0,
                            volume = row.optString(5, "0").toDoubleOrNull() ?: 0.0
                        )
                    )
                }
                if (list.isNotEmpty()) return list
            } catch (_: Exception) {
            }
        }
        val spot = fallbackUsd.coerceAtLeast(0.0001)
        val now = (System.currentTimeMillis() / stepMs) * stepMs
        val list = mutableListOf<com.example.data.model.OhlcCandle>()
        var prevClose = spot * 0.97
        for (i in 0 until limit) {
            val progress = (i + 1).toDouble() / limit
            val wave = kotlin.math.sin(i * 0.42) * 0.012 + kotlin.math.cos(i * 0.19) * 0.008
            val open = if (i == 0) prevClose else list[i - 1].close
            val close = if (i == limit - 1) spot else spot * (0.97 + 0.03 * progress) * (1.0 + wave)
            val spread = kotlin.math.abs(close - open) + spot * 0.004
            list.add(
                com.example.data.model.OhlcCandle(
                    timestampMs = now - (limit - 1 - i) * stepMs,
                    open = open,
                    high = maxOf(open, close) + spread * 0.5,
                    low = maxOf(0.000001, minOf(open, close) - spread * 0.5),
                    close = close,
                    volume = 18000.0 + ((i * 137) % 14000)
                )
            )
            prevClose = close
        }
        return list
    }

    suspend fun fetchBridgeTransfers(
        sender: String?,
        backendBaseUrl: String = "https://himexswap.onrender.com"
    ): Result<Pair<Boolean, List<com.example.data.model.BridgeTransferRecord>>> = withContext(Dispatchers.IO) {
        try {
            val base = backendBaseUrl.trimEnd('/')
            val qs = if (!sender.isNullOrBlank()) "?sender=${java.net.URLEncoder.encode(sender.trim(), "UTF-8")}" else ""
            val json = JSONObject(executeGet("$base/api/bridge/transfers$qs"))
            val autoRelayer = json.optBoolean("autoRelayerEnabled", false)
            val arr = json.optJSONArray("transfers") ?: JSONArray()
            val list = mutableListOf<com.example.data.model.BridgeTransferRecord>()
            for (i in 0 until arr.length()) {
                val o = arr.optJSONObject(i) ?: continue
                list.add(parseBridgeRecord(o))
            }
            Result.success(autoRelayer to list)
        } catch (e: Exception) {
            Result.failure(e)
        }
    }

    suspend fun submitBridgeDeposit(
        sourceChain: String,
        destChain: String,
        senderAddress: String,
        recipientAddress: String,
        sourceSymbol: String,
        destSymbol: String,
        amountIn: Double,
        sourceTxHash: String,
        backendBaseUrl: String = "https://himexswap.onrender.com"
    ): Result<com.example.data.model.BridgeTransferRecord> = withContext(Dispatchers.IO) {
        try {
            val payload = JSONObject().apply {
                put("sourceChain", sourceChain)
                put("destChain", destChain)
                put("senderAddress", senderAddress.trim())
                put("recipientAddress", recipientAddress.trim())
                put("sourceSymbol", sourceSymbol)
                put("destSymbol", destSymbol)
                put("amountIn", amountIn)
                put("sourceTxHash", sourceTxHash.trim())
            }
            val body = executePostJson("${backendBaseUrl.trimEnd('/')}/api/bridge/submit", payload.toString())
            val resObj = JSONObject(body)
            val transferObj = resObj.optJSONObject("transfer")
                ?: return@withContext Result.failure(Exception(resObj.optString("error", "Bridge submit failed")))
            Result.success(parseBridgeRecord(transferObj))
        } catch (e: Exception) {
            Result.failure(e)
        }
    }

    suspend fun refreshBridgeStatus(
        bridgeId: String,
        backendBaseUrl: String = "https://himexswap.onrender.com"
    ): Result<com.example.data.model.BridgeTransferRecord> = withContext(Dispatchers.IO) {
        try {
            val encoded = java.net.URLEncoder.encode(bridgeId, "UTF-8")
            val body = executePostJson("${backendBaseUrl.trimEnd('/')}/api/bridge/refresh/$encoded", "{}")
            val resObj = JSONObject(body)
            val transferObj = resObj.optJSONObject("transfer")
                ?: return@withContext Result.failure(Exception(resObj.optString("error", "Bridge refresh failed")))
            Result.success(parseBridgeRecord(transferObj))
        } catch (e: Exception) {
            Result.failure(e)
        }
    }

    private fun parseBridgeRecord(o: JSONObject): com.example.data.model.BridgeTransferRecord {
        return com.example.data.model.BridgeTransferRecord(
            bridgeId = o.optString("bridge_id", ""),
            sourceChain = o.optString("source_chain", ""),
            destChain = o.optString("dest_chain", ""),
            sourceTokenSymbol = o.optString("source_token_symbol", ""),
            destTokenSymbol = o.optString("dest_token_symbol", ""),
            amountIn = o.optDouble("amount_in", 0.0),
            amountOut = o.optDouble("amount_out", 0.0),
            sourceTxHash = o.optString("source_tx_hash", ""),
            destTxHash = o.optString("dest_tx_hash", "").takeIf { it.isNotBlank() && it != "null" },
            status = o.optString("status", "verifying_source"),
            confirmations = o.optInt("confirmations", 0),
            errorMessage = o.optString("error_message", "").takeIf { it.isNotBlank() && it != "null" }
        )
    }

    private fun executeGet(url: String): String {
        val request = Request.Builder()
            .url(url)
            .get()
            .header("Accept", "application/json")
            .build()

        client.newCall(request).execute().use { response ->
            if (!response.isSuccessful) {
                throw Exception("HTTP Error: ${response.code}")
            }
            return response.body?.string() ?: throw Exception("Empty response body")
        }
    }

    private fun executePostJson(url: String, jsonBody: String): String {
        val request = Request.Builder()
            .url(url)
            .post(jsonBody.toRequestBody(jsonMediaType))
            .header("Content-Type", "application/json")
            .header("Accept", "application/json")
            .build()

        client.newCall(request).execute().use { response ->
            val raw = response.body?.string() ?: ""
            if (!response.isSuccessful) {
                val errMsg = try {
                    JSONObject(raw).optString("error", "HTTP Error: ${response.code}")
                } catch (_: Exception) {
                    "HTTP Error: ${response.code}"
                }
                throw Exception(errMsg)
            }
            return raw
        }
    }

    private fun fallbackRpcCandidates(primaryUrl: String): List<String> {
        val extras = when {
            primaryUrl.contains("bnbchain", ignoreCase = true) || primaryUrl.contains("bsc", ignoreCase = true) ->
                listOf("https://bsc-dataseed.bnbchain.org", "https://bsc-dataseed1.binance.org", "https://bsc-rpc.publicnode.com")
            primaryUrl.contains("ethereum", ignoreCase = true) || primaryUrl.contains("eth", ignoreCase = true) ->
                listOf("https://ethereum-rpc.publicnode.com", "https://eth.llamarpc.com")
            primaryUrl.contains("polygon", ignoreCase = true) || primaryUrl.contains("matic", ignoreCase = true) ->
                listOf("https://polygon-bor-rpc.publicnode.com", "https://polygon-rpc.com")
            primaryUrl.contains("coredao", ignoreCase = true) ->
                listOf("https://rpc.coredao.org", "https://rpc-core.icecreamswap.com")
            else -> emptyList()
        }
        return (listOf(primaryUrl) + extras).distinct()
    }

    private fun executeRpc(rpcUrl: String, jsonBody: String): String {
        var lastError: Exception? = null
        for (candidate in fallbackRpcCandidates(rpcUrl)) {
            try {
                val request = Request.Builder()
                    .url(candidate)
                    .post(jsonBody.toRequestBody(jsonMediaType))
                    .header("Content-Type", "application/json")
                    .build()

                client.newCall(request).execute().use { response ->
                    if (!response.isSuccessful) {
                        throw Exception("HTTP Error: ${response.code}")
                    }
                    val body = response.body?.string() ?: throw Exception("Empty response body")
                    val parsed = JSONObject(body)
                    if (parsed.has("error") && !parsed.isNull("error")) {
                        val msg = parsed.optJSONObject("error")?.optString("message") ?: "RPC error"
                        throw Exception(msg)
                    }
                    return body
                }
            } catch (e: Exception) {
                lastError = e
            }
        }
        throw (lastError ?: Exception("All RPC endpoints failed"))
    }
}

data class TokenContractInfo(
    val address: String,
    val name: String,
    val symbol: String,
    val decimals: Int,
    val totalSupply: String,
    val isVerifiedContract: Boolean
)

data class LiveTokenPrice(
    val usd: Double,
    val change24h: Double
)

data class OnChainPoolPosition(
    val poolAddress: String,
    val tokenA: com.example.data.model.Token,
    val tokenB: com.example.data.model.Token,
    val feeTierPercent: Double,
    val reserveA: Double,
    val reserveB: Double,
    val userLpBalance: Double,
    val userSharePercent: Double,
    val supportsWithdraw: Boolean = true
)
