package com.example.ui.viewmodel

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.example.data.model.BlockchainNetwork
import com.example.data.model.DexProtocolStats
import com.example.data.model.LiquidityPool
import com.example.data.model.OhlcChartUiState
import com.example.data.model.SwapQuote
import com.example.data.model.Token
import com.example.data.model.TransactionRecord
import com.example.data.repository.DexRepository
import com.example.data.web3.TokenContractInfo
import kotlinx.coroutines.flow.MutableSharedFlow
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.SharedFlow
import kotlinx.coroutines.flow.SharingStarted
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asSharedFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.flow.combine
import kotlinx.coroutines.flow.map
import kotlinx.coroutines.flow.stateIn
import kotlinx.coroutines.flow.update
import kotlinx.coroutines.launch

enum class DexScreen(val title: String) {
    HOME("Home"),
    SWAP("Swap"),
    BRIDGE("Bridge"),
    EXPLORE_TOKENS("Explore"),
    TOKEN_DETAILS("Token Details"),
    CREATE_LISTING("List Token"),
    CREATE_POOL("Create Pool"),
    ADD_LIQUIDITY("Add Liquidity"),
    REMOVE_LIQUIDITY("Remove Liquidity"),
    PORTFOLIO("Portfolio"),
    TRANSACTION_HISTORY("History"),
    ANALYTICS("Analytics"),
    ADMIN_DASHBOARD("Admin"),
    WEB_DEX_VIEW("Web DEX")
}

data class BridgeUiState(
    val sourceNetwork: com.example.data.model.BlockchainNetwork = com.example.data.model.SupportedNetworks.first { it.id == "bsc_mainnet" },
    val destNetwork: com.example.data.model.BlockchainNetwork = com.example.data.model.SupportedNetworks.first { it.id == "himex" },
    val sourceToken: com.example.data.model.BridgeChainToken = com.example.data.model.SupportedBridgeTokensByChain["bsc_mainnet"]!!.first { it.symbol == "USDT" },
    val destToken: com.example.data.model.BridgeChainToken = com.example.data.model.SupportedBridgeTokensByChain["himex"]!!.first { it.symbol == "HMX" },
    val amountIn: String = "10",
    val recipientAddress: String = "",
    val sourceTxHash: String = "",
    val quote: com.example.data.model.BridgeQuote? = null,
    val autoRelayerEnabled: Boolean = false,
    val isSubmitting: Boolean = false,
    val isLoadingTransfers: Boolean = false,
    val transfers: List<com.example.data.model.BridgeTransferRecord> = emptyList(),
    val statusMessage: String? = null,
    val errorMessage: String? = null
)

data class SwapUiState(
    val tokenIn: Token,
    val tokenOut: Token,
    val amountIn: String = "",
    val amountOut: String = "",
    val slippagePercent: Double = 0.5,
    val quote: SwapQuote? = null,
    val isEstimating: Boolean = false,
    val isSwapping: Boolean = false,
    val lastSwapTx: TransactionRecord? = null
)

data class ListingUiState(
    val contractAddress: String = "",
    val isInspecting: Boolean = false,
    val detectedInfo: TokenContractInfo? = null,
    val initialPriceUsd: String = "1.00",
    val requiredFeeUsdt: Double = 5.0,
    val isOwnerWallet: Boolean = false,
    val feeReceiverAddress: String = "0x3f48248FFE235a5205d1D781fB6c852c71fc1556",
    val isSubmitting: Boolean = false,
    val listingSuccessTx: TransactionRecord? = null,
    val errorMessage: String? = null
)

interface WalletSessionStorage {
    fun getConnectedWallet(): String?
    fun getLastActivityMs(): Long
    fun saveSession(address: String, lastActivityMs: Long)
    fun updateLastActivity(lastActivityMs: Long)
    fun clearSession()
}

class InMemoryWalletSessionStorage : WalletSessionStorage {
    private var savedWallet: String? = null
    private var savedLastActivityMs: Long = 0L

    override fun getConnectedWallet(): String? = savedWallet
    override fun getLastActivityMs(): Long = savedLastActivityMs
    override fun saveSession(address: String, lastActivityMs: Long) {
        savedWallet = address
        savedLastActivityMs = lastActivityMs
    }
    override fun updateLastActivity(lastActivityMs: Long) {
        savedLastActivityMs = lastActivityMs
    }
    override fun clearSession() {
        savedWallet = null
        savedLastActivityMs = 0L
    }
}

class DexViewModel(
    val repository: DexRepository = DexRepository(),
    private val sessionStorage: WalletSessionStorage = InMemoryWalletSessionStorage()
) : ViewModel() {

    companion object {
        const val INACTIVITY_EXPIRY_MS: Long = 7L * 24 * 60 * 60 * 1000L
    }

    private val _currentScreen = MutableStateFlow(DexScreen.HOME)
    val currentScreen: StateFlow<DexScreen> = _currentScreen.asStateFlow()

    // Screen navigation stack
    private val screenHistory = mutableListOf<DexScreen>()

    // Selected Token for Details Screen
    private val _selectedToken = MutableStateFlow<Token?>(null)
    val selectedToken: StateFlow<Token?> = _selectedToken.asStateFlow()

    // Selected Pool for Add/Remove
    private val _selectedPool = MutableStateFlow<LiquidityPool?>(null)
    val selectedPool: StateFlow<LiquidityPool?> = _selectedPool.asStateFlow()

    // Swap State
    private val _swapState = MutableStateFlow<SwapUiState?>(null)
    val swapState: StateFlow<SwapUiState?> = _swapState.asStateFlow()

    // Swap OHLC Price History Chart State
    private val _ohlcState = MutableStateFlow(OhlcChartUiState())
    val ohlcState: StateFlow<OhlcChartUiState> = _ohlcState.asStateFlow()

    // Token Listing State
    private val _listingState = MutableStateFlow(ListingUiState())
    val listingState: StateFlow<ListingUiState> = _listingState.asStateFlow()

    // Cross-Chain Bridge State
    private val _bridgeState = MutableStateFlow(BridgeUiState())
    val bridgeState: StateFlow<BridgeUiState> = _bridgeState.asStateFlow()

    // Snackbar notifications
    private val _snackbarMessage = MutableSharedFlow<String>()
    val snackbarMessage: SharedFlow<String> = _snackbarMessage.asSharedFlow()

    // Wallet connect dialog
    private val _showWalletModal = MutableStateFlow(false)
    val showWalletModal: StateFlow<Boolean> = _showWalletModal.asStateFlow()

    private var lastWalletActivityMs: Long = System.currentTimeMillis()

    // Network selector modal
    private val _showNetworkModal = MutableStateFlow(false)
    val showNetworkModal: StateFlow<Boolean> = _showNetworkModal.asStateFlow()

    // Exposed repository flows
    val currentNetwork: StateFlow<BlockchainNetwork> = repository.currentNetwork
    val connectedWallet: StateFlow<String?> = repository.connectedWallet
    val walletNativeBalance: StateFlow<Double> = repository.walletNativeBalance
    val currentBlockNumber: StateFlow<Long> = repository.currentBlockNumber
    val tokens: StateFlow<List<Token>> = repository.tokens
    val pools: StateFlow<List<LiquidityPool>> = repository.pools
    val transactions: StateFlow<List<TransactionRecord>> = repository.transactions
    val protocolStats: StateFlow<DexProtocolStats> = repository.protocolStats
    val isSyncingWallet: StateFlow<Boolean> = repository.isSyncingWallet
    val walletSyncError: StateFlow<String?> = repository.walletSyncError

    private val _webDexUrl = MutableStateFlow("https://himexswap.onrender.com/dex.html?autoConnect=1")
    val webDexUrl: StateFlow<String> = _webDexUrl.asStateFlow()

    // Admin Dashboard access is strictly gated by Official Owner Wallet connection
    val isOwnerConnected: StateFlow<Boolean> = repository.connectedWallet
        .map { wallet -> repository.isAppOwnerWallet(wallet) }
        .stateIn(
            scope = viewModelScope,
            started = SharingStarted.Eagerly,
            initialValue = repository.isAppOwnerWallet(repository.connectedWallet.value)
        )

    init {
        // Restore persisted wallet session unless unused for >= 7 days
        val restoredWallet = sessionStorage.getConnectedWallet()
        if (!restoredWallet.isNullOrBlank()) {
            val nowMs = System.currentTimeMillis()
            val lastActive = sessionStorage.getLastActivityMs()
            if (lastActive > 0L && (nowMs - lastActive) >= INACTIVITY_EXPIRY_MS) {
                sessionStorage.clearSession()
            } else {
                repository.connectWallet(restoredWallet)
                lastWalletActivityMs = nowMs
                sessionStorage.updateLastActivity(nowMs)
            }
        }

        // Initialize default swap tokens (HMX -> USDT on HIMEX Smart Chain)
        val initialTokens = repository.tokens.value
        val hmx = initialTokens.firstOrNull { it.symbol == "HMX" } ?: initialTokens[0]
        val usdt = initialTokens.firstOrNull { it.symbol == "USDT" } ?: initialTokens[1]
        _swapState.value = SwapUiState(tokenIn = hmx, tokenOut = usdt)
        _selectedToken.value = hmx
        _selectedPool.value = repository.pools.value.firstOrNull()

        // Sync initial network status & live prices
        viewModelScope.launch {
            repository.refreshNetworkStatus()
            loadSwapOhlc()
        }

        // Keep listing fee UI synced with connected wallet (Owner = 0 fee) & protocol stats
        viewModelScope.launch {
            combine(repository.connectedWallet, repository.protocolStats) { wallet, stats ->
                val isOwner = repository.isAppOwnerWallet(wallet)
                Triple(isOwner, if (isOwner) 0.0 else stats.officialListingFeeUsdt, stats.officialFeeReceiverWallet)
            }.collect { (isOwner, fee, receiver) ->
                _listingState.update {
                    it.copy(
                        isOwnerWallet = isOwner,
                        requiredFeeUsdt = fee,
                        feeReceiverAddress = receiver
                    )
                }
            }
        }

        // Keep SwapUiState and selectedToken synced whenever live token prices update
        viewModelScope.launch {
            repository.tokens.collect { updatedTokens ->
                val bySymbol = updatedTokens.associateBy { it.symbol }
                _selectedToken.value?.let { currSel ->
                    bySymbol[currSel.symbol]?.let { fresh ->
                        _selectedToken.value = fresh
                    }
                }
                _swapState.value?.let { currSwap ->
                    val freshIn = bySymbol[currSwap.tokenIn.symbol] ?: currSwap.tokenIn
                    val freshOut = bySymbol[currSwap.tokenOut.symbol] ?: currSwap.tokenOut
                    if (freshIn != currSwap.tokenIn || freshOut != currSwap.tokenOut) {
                        val parsed = currSwap.amountIn.toDoubleOrNull() ?: 0.0
                        val newQuote = if (parsed > 0.0) {
                            repository.calculateSwapQuote(freshIn, freshOut, parsed, currSwap.slippagePercent)
                        } else null
                        _swapState.value = currSwap.copy(
                            tokenIn = freshIn,
                            tokenOut = freshOut,
                            amountOut = newQuote?.let { "%.4f".format(it.amountOut) } ?: currSwap.amountOut,
                            quote = newQuote
                        )
                    }
                }
            }
        }

        // Auto-exit Admin Dashboard if owner wallet disconnects or switches to non-owner
        viewModelScope.launch {
            repository.connectedWallet.collect { wallet ->
                if (!wallet.isNullOrBlank() && _bridgeState.value.recipientAddress.isBlank()) {
                    _bridgeState.update { it.copy(recipientAddress = wallet) }
                }
                if (!repository.isAppOwnerWallet(wallet)) {
                    screenHistory.removeAll { it == DexScreen.ADMIN_DASHBOARD }
                    if (_currentScreen.value == DexScreen.ADMIN_DASHBOARD) {
                        _currentScreen.value = DexScreen.HOME
                    }
                }
            }
        }
        recalcBridgeQuote()

        // Auto-refresh live market prices every 30 seconds while app is active
        viewModelScope.launch {
            while (true) {
                kotlinx.coroutines.delay(30_000L)
                repository.refreshLivePrices()
            }
        }
    }

    fun navigateTo(screen: DexScreen) {
        if (screen == DexScreen.ADMIN_DASHBOARD && !repository.isAppOwnerWallet(connectedWallet.value)) {
            viewModelScope.launch {
                _snackbarMessage.emit("Connect Owner Wallet to access Admin Dashboard.")
            }
            return
        }
        if (_currentScreen.value != screen) {
            screenHistory.add(_currentScreen.value)
            _currentScreen.value = screen
        }
    }

    fun navigateBack(): Boolean {
        return if (screenHistory.isNotEmpty()) {
            _currentScreen.value = screenHistory.removeAt(screenHistory.size - 1)
            true
        } else if (_currentScreen.value != DexScreen.HOME) {
            _currentScreen.value = DexScreen.HOME
            true
        } else {
            false
        }
    }

    fun selectTokenForDetails(token: Token) {
        _selectedToken.value = token
        navigateTo(DexScreen.TOKEN_DETAILS)
    }

    fun selectPoolForAdd(pool: LiquidityPool) {
        _selectedPool.value = pool
        navigateTo(DexScreen.ADD_LIQUIDITY)
    }

    fun selectPoolForRemove(pool: LiquidityPool) {
        _selectedPool.value = pool
        navigateTo(DexScreen.REMOVE_LIQUIDITY)
    }

    // --- SWAP ACTIONS ---
    fun updateSwapAmountIn(amount: String) {
        val curr = _swapState.value ?: return
        val parsed = amount.toDoubleOrNull() ?: 0.0
        val quote = if (parsed > 0.0) {
            repository.calculateSwapQuote(curr.tokenIn, curr.tokenOut, parsed, curr.slippagePercent)
        } else null

        val outStr = quote?.let { "%.4f".format(it.amountOut) } ?: ""
        _swapState.value = curr.copy(
            amountIn = amount,
            amountOut = outStr,
            quote = quote
        )
    }

    fun setSwapTokenIn(token: Token) {
        val curr = _swapState.value ?: return
        if (token.symbol == curr.tokenOut.symbol) {
            // Invert tokens
            _swapState.value = curr.copy(tokenIn = token, tokenOut = curr.tokenIn)
        } else {
            _swapState.value = curr.copy(tokenIn = token)
        }
        updateSwapAmountIn(_swapState.value?.amountIn ?: "")
        loadSwapOhlc()
    }

    fun setSwapTokenOut(token: Token) {
        val curr = _swapState.value ?: return
        if (token.symbol == curr.tokenIn.symbol) {
            _swapState.value = curr.copy(tokenIn = curr.tokenOut, tokenOut = token)
        } else {
            _swapState.value = curr.copy(tokenOut = token)
        }
        updateSwapAmountIn(_swapState.value?.amountIn ?: "")
        loadSwapOhlc()
    }

    fun switchSwapTokens() {
        val curr = _swapState.value ?: return
        _swapState.value = curr.copy(
            tokenIn = curr.tokenOut,
            tokenOut = curr.tokenIn,
            amountIn = "",
            amountOut = "",
            quote = null
        )
        loadSwapOhlc()
    }

    fun selectChartInterval(interval: String) {
        _ohlcState.update { it.copy(interval = interval) }
        loadSwapOhlc()
    }

    fun loadSwapOhlc() {
        val curr = _swapState.value ?: return
        val base = curr.tokenIn.symbol
        val quote = curr.tokenOut.symbol
        val interval = _ohlcState.value.interval
        viewModelScope.launch {
            _ohlcState.update { it.copy(pair = "$base/$quote", isLoading = true, errorMessage = null) }
            val res = repository.fetchPairOhlc(base, quote, interval, 48)
            res.onSuccess { history ->
                if (_swapState.value?.tokenIn?.symbol == base &&
                    _swapState.value?.tokenOut?.symbol == quote &&
                    _ohlcState.value.interval == interval
                ) {
                    _ohlcState.update {
                        it.copy(pair = history.pair, isLoading = false, history = history, errorMessage = null)
                    }
                }
            }.onFailure { err ->
                _ohlcState.update { it.copy(isLoading = false, errorMessage = err.message) }
            }
        }
    }

    fun setSlippage(slippage: Double) {
        val curr = _swapState.value ?: return
        _swapState.value = curr.copy(slippagePercent = slippage)
        updateSwapAmountIn(curr.amountIn)
    }

    fun executeSwap() {
        val quote = _swapState.value?.quote ?: return
        viewModelScope.launch {
            _swapState.update { it?.copy(isSwapping = true) }
            val tx = repository.executeSwap(quote)
            _swapState.update {
                it?.copy(
                    isSwapping = false,
                    lastSwapTx = tx,
                    amountIn = "",
                    amountOut = "",
                    quote = null
                )
            }
            _snackbarMessage.emit("Swap successful! Tx: ${tx.txHash.take(10)}...${tx.txHash.takeLast(6)}")
        }
    }

    // --- PERMISSIONLESS LISTING ACTIONS ---
    fun updateListingAddress(address: String) {
        _listingState.update { it.copy(contractAddress = address, detectedInfo = null, errorMessage = null) }
    }

    fun updateListingInitialPrice(price: String) {
        _listingState.update { it.copy(initialPriceUsd = price) }
    }

    fun inspectContract() {
        val addr = _listingState.value.contractAddress.trim()
        if (addr.isEmpty()) return

        viewModelScope.launch {
            _listingState.update { it.copy(isInspecting = true, detectedInfo = null, errorMessage = null) }
            val result = repository.inspectContractOnChain(addr)
            result.onSuccess { info ->
                _listingState.update { it.copy(isInspecting = false, detectedInfo = info, errorMessage = null) }
            }.onFailure { err ->
                _listingState.update {
                    it.copy(
                        isInspecting = false,
                        detectedInfo = null,
                        errorMessage = err.message ?: "Unable to verify token contract on-chain."
                    )
                }
            }
        }
    }

    fun submitTokenListing() {
        val state = _listingState.value
        val info = state.detectedInfo ?: return

        viewModelScope.launch {
            _listingState.update { it.copy(isSubmitting = true, errorMessage = null) }
            val price = state.initialPriceUsd.toDoubleOrNull() ?: 1.0

            val result = repository.listNewTokenPermissionless(
                contractAddress = info.address,
                name = info.name,
                symbol = info.symbol,
                decimals = info.decimals,
                totalSupply = info.totalSupply,
                initialPriceUsd = price
            )

            result.onSuccess { tx ->
                val wasOwner = state.isOwnerWallet
                _listingState.update {
                    it.copy(
                        isSubmitting = false,
                        listingSuccessTx = tx,
                        contractAddress = "",
                        detectedInfo = null
                    )
                }
                _snackbarMessage.emit(
                    if (wasOwner) {
                        "Owner listed ${info.symbol} with 0.00 USDT fee!"
                    } else {
                        "Token ${info.symbol} successfully listed! Fee sent to 0x3f48...1556"
                    }
                )
            }.onFailure { err ->
                _listingState.update { it.copy(isSubmitting = false, errorMessage = err.message) }
                _snackbarMessage.emit("Listing Error: ${err.message}")
            }
        }
    }

    // --- LIQUIDITY ACTIONS ---
    fun createPool(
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
    ) {
        viewModelScope.launch {
            val res = repository.createLiquidityPool(
                tokenA = tokenA,
                tokenB = tokenB,
                feeTier = feeTier,
                amountA = amountA,
                amountB = amountB,
                hookAddress = hookAddress,
                initialPrice = initialPrice,
                isFullRange = isFullRange,
                minPrice = minPrice,
                maxPrice = maxPrice
            )
            res.onSuccess { tx ->
                _snackbarMessage.emit("Liquidity Pool Created! Tx: ${tx.txHash.take(10)}...")
            }.onFailure {
                _snackbarMessage.emit("Pool Creation Failed: ${it.message}")
            }
        }
    }

    fun addLiquidity(poolId: String, amountA: Double, amountB: Double) {
        viewModelScope.launch {
            val res = repository.addLiquidity(poolId, amountA, amountB)
            res.onSuccess { tx ->
                _snackbarMessage.emit("Liquidity added successfully!")
                navigateTo(DexScreen.PORTFOLIO)
            }.onFailure {
                _snackbarMessage.emit("Failed to add liquidity: ${it.message}")
            }
        }
    }

    fun removeLiquidity(poolId: String, percent: Double) {
        viewModelScope.launch {
            val res = repository.removeLiquidity(poolId, percent)
            res.onSuccess {
                _snackbarMessage.emit("Liquidity removed successfully!")
                navigateTo(DexScreen.PORTFOLIO)
            }.onFailure {
                _snackbarMessage.emit("Failed to remove liquidity: ${it.message}")
            }
        }
    }

    // --- OWNER ADMIN DASHBOARD ACTIONS (Gated by Owner Wallet) ---
    fun updateOfficialListingFee(newFee: Double) {
        if (!repository.isAppOwnerWallet(connectedWallet.value)) return
        repository.updateOfficialListingFee(newFee)
        viewModelScope.launch {
            _snackbarMessage.emit("Listing Fee updated to $newFee USDT")
        }
    }

    fun updateSwapFeePercent(newFeePercent: Double) {
        if (!repository.isAppOwnerWallet(connectedWallet.value)) return
        val clamped = newFeePercent.coerceIn(0.0, 1.0)
        repository.updateSwapFeePercent(clamped)
        _swapState.value?.let { curr ->
            val parsed = curr.amountIn.toDoubleOrNull() ?: 0.0
            if (parsed > 0.0) {
                val q = repository.calculateSwapQuote(curr.tokenIn, curr.tokenOut, parsed, curr.slippagePercent)
                _swapState.value = curr.copy(
                    amountOut = q?.let { "%.4f".format(it.amountOut) } ?: curr.amountOut,
                    quote = q
                )
            }
        }
        viewModelScope.launch {
            _snackbarMessage.emit("Protocol Swap Fee updated to ${"%.2f".format(clamped)}%")
        }
    }

    fun updateBridgeFeePercent(newFeePercent: Double) {
        if (!repository.isAppOwnerWallet(connectedWallet.value)) return
        val clamped = newFeePercent.coerceIn(0.0, 5.0)
        repository.updateBridgeFeePercent(clamped)
        recalcBridgeQuote()
        viewModelScope.launch {
            _snackbarMessage.emit("Bridge Fee updated to ${"%.2f".format(clamped)}%")
        }
    }

    fun updateFeeReceiver(newAddr: String) {
        if (!repository.isAppOwnerWallet(connectedWallet.value)) return
        repository.updateFeeReceiverWallet(newAddr)
        viewModelScope.launch {
            _snackbarMessage.emit("Fee Receiver Wallet updated to $newAddr")
        }
    }

    fun toggleEmergencyPause() {
        if (!repository.isAppOwnerWallet(connectedWallet.value)) return
        repository.toggleEmergencyPause()
        viewModelScope.launch {
            val status = if (repository.protocolStats.value.isEmergencyPaused) "PAUSED" else "ACTIVE"
            _snackbarMessage.emit("Protocol Emergency Status: $status")
        }
    }

    fun toggleTokenVerification(tokenAddress: String) {
        if (!repository.isAppOwnerWallet(connectedWallet.value)) return
        repository.toggleTokenVerification(tokenAddress)
        viewModelScope.launch {
            _snackbarMessage.emit("Token verification status updated.")
        }
    }

    // --- PORTFOLIO & REAL CRYPTO DEEP-LINK TRANSFERS ---
    fun refreshPortfolio() {
        viewModelScope.launch {
            repository.refreshNetworkStatus()
            _snackbarMessage.emit("Synced live market prices & on-chain wallet balances!")
        }
    }

    fun getWalletDappUrl(walletType: String): String {
        return repository.buildWalletDappDeepLink(walletType)
    }

    fun openWebDexWithUrl(url: String) {
        _webDexUrl.value = url
        navigateTo(DexScreen.WEB_DEX_VIEW)
    }

    fun getSwapWalletUrl(walletType: String): String {
        val st = _swapState.value ?: return repository.buildDexActionUrl("swap")
        val amt = st.amountIn.toDoubleOrNull()
        val actionUrl = repository.buildSwapActionUrl(st.tokenIn, st.tokenOut, amt)
        return if (walletType.isBlank()) actionUrl else repository.buildWalletUrlDeepLink(actionUrl, walletType)
    }

    fun getAddLiquidityWalletUrl(pool: LiquidityPool, amountA: Double?, walletType: String): String {
        val actionUrl = repository.buildAddLiquidityActionUrl(pool, amountA)
        return if (walletType.isBlank()) actionUrl else repository.buildWalletUrlDeepLink(actionUrl, walletType)
    }

    fun getRemoveLiquidityWalletUrl(pool: LiquidityPool, percent: Double, walletType: String): String {
        val actionUrl = repository.buildRemoveLiquidityActionUrl(pool, percent)
        return if (walletType.isBlank()) actionUrl else repository.buildWalletUrlDeepLink(actionUrl, walletType)
    }

    fun getCreatePoolWalletUrl(tokenA: Token, tokenB: Token, feeTier: Double, walletType: String): String {
        val actionUrl = repository.buildCreatePoolActionUrl(tokenA, tokenB, feeTier)
        return if (walletType.isBlank()) actionUrl else repository.buildWalletUrlDeepLink(actionUrl, walletType)
    }

    fun getListingWalletUrl(contractAddress: String, walletType: String): String {
        val actionUrl = repository.buildListingActionUrl(contractAddress)
        return if (walletType.isBlank()) actionUrl else repository.buildWalletUrlDeepLink(actionUrl, walletType)
    }

    fun prepareRealCryptoTransfer(
        toAddress: String,
        amount: Double,
        symbol: String,
        walletType: String = "metamask"
    ): String {
        repository.recordExternalSend(toAddress, amount, symbol)
        viewModelScope.launch {
            _snackbarMessage.emit("Opening $walletType to sign real $amount $symbol transfer...")
        }
        return repository.buildNativeTransferDeepLink(toAddress, amount, walletType)
    }

    // --- WALLET & NETWORK MODALS ---
    fun openWalletModal() {
        markWalletActivity()
        _showWalletModal.value = true
    }
    fun closeWalletModal() { _showWalletModal.value = false }
    fun connectWalletWithAddress(address: String) {
        val clean = address.trim()
        val nowMs = System.currentTimeMillis()
        repository.connectWallet(clean)
        lastWalletActivityMs = nowMs
        sessionStorage.saveSession(clean, nowMs)
        closeWalletModal()
        viewModelScope.launch {
            _snackbarMessage.emit("Wallet connected: ${clean.take(6)}...${clean.takeLast(4)}")
        }
    }
    fun disconnectWallet(reason: String? = null) {
        repository.disconnectWallet()
        sessionStorage.clearSession()
        closeWalletModal()
        if (!reason.isNullOrBlank()) {
            viewModelScope.launch {
                _snackbarMessage.emit(reason)
            }
        }
    }

    fun markWalletActivity(nowMs: Long = System.currentTimeMillis()) {
        lastWalletActivityMs = nowMs
        if (repository.connectedWallet.value != null) {
            sessionStorage.updateLastActivity(nowMs)
        }
    }

    fun checkAutoDisconnect(nowMs: Long = System.currentTimeMillis()): Boolean {
        if (repository.connectedWallet.value == null) return false
        if ((nowMs - lastWalletActivityMs) >= INACTIVITY_EXPIRY_MS) {
            disconnectWallet("Wallet auto-disconnected after 7 days of inactivity.")
            return true
        }
        return false
    }

    fun onAppBackgrounded(nowMs: Long = System.currentTimeMillis()) {
        markWalletActivity(nowMs)
    }

    fun onAppResumed(nowMs: Long = System.currentTimeMillis()) {
        if (repository.connectedWallet.value != null) {
            if (!checkAutoDisconnect(nowMs)) {
                markWalletActivity(nowMs)
            }
        }
    }

    fun openNetworkModal() { _showNetworkModal.value = true }
    fun closeNetworkModal() { _showNetworkModal.value = false }
    fun switchNetwork(net: BlockchainNetwork) {
        repository.switchNetwork(net)
        closeNetworkModal()
        viewModelScope.launch {
            _snackbarMessage.emit("Switched to ${net.name}")
        }
    }

    // --- CROSS-CHAIN BRIDGE ACTIONS ---
    fun selectBridgeSourceNetwork(net: BlockchainNetwork) {
        val current = _bridgeState.value
        val newDest = if (current.destNetwork.id == net.id) current.sourceNetwork else current.destNetwork
        val srcTokens = com.example.data.model.SupportedBridgeTokensByChain[net.id].orEmpty()
        val dstTokens = com.example.data.model.SupportedBridgeTokensByChain[newDest.id].orEmpty()
        _bridgeState.update {
            it.copy(
                sourceNetwork = net,
                destNetwork = newDest,
                sourceToken = srcTokens.firstOrNull { tok -> tok.symbol == it.sourceToken.symbol } ?: srcTokens.first(),
                destToken = dstTokens.firstOrNull { tok -> tok.symbol == it.destToken.symbol } ?: dstTokens.first(),
                errorMessage = null
            )
        }
        recalcBridgeQuote()
    }

    fun selectBridgeDestNetwork(net: BlockchainNetwork) {
        val current = _bridgeState.value
        val newSrc = if (current.sourceNetwork.id == net.id) current.destNetwork else current.sourceNetwork
        val srcTokens = com.example.data.model.SupportedBridgeTokensByChain[newSrc.id].orEmpty()
        val dstTokens = com.example.data.model.SupportedBridgeTokensByChain[net.id].orEmpty()
        _bridgeState.update {
            it.copy(
                sourceNetwork = newSrc,
                destNetwork = net,
                sourceToken = srcTokens.firstOrNull { tok -> tok.symbol == it.sourceToken.symbol } ?: srcTokens.first(),
                destToken = dstTokens.firstOrNull { tok -> tok.symbol == it.destToken.symbol } ?: dstTokens.first(),
                errorMessage = null
            )
        }
        recalcBridgeQuote()
    }

    fun selectBridgeSourceToken(token: com.example.data.model.BridgeChainToken) {
        _bridgeState.update { it.copy(sourceToken = token, errorMessage = null) }
        recalcBridgeQuote()
    }

    fun selectBridgeDestToken(token: com.example.data.model.BridgeChainToken) {
        _bridgeState.update { it.copy(destToken = token, errorMessage = null) }
        recalcBridgeQuote()
    }

    fun updateBridgeAmountIn(amount: String) {
        _bridgeState.update { it.copy(amountIn = amount, errorMessage = null, statusMessage = null) }
        recalcBridgeQuote()
    }

    fun updateBridgeRecipient(address: String) {
        _bridgeState.update { it.copy(recipientAddress = address, errorMessage = null) }
    }

    fun updateBridgeSourceTxHash(txHash: String) {
        _bridgeState.update { it.copy(sourceTxHash = txHash, errorMessage = null) }
    }

    fun flipBridgeNetworks() {
        val current = _bridgeState.value
        val srcTokens = com.example.data.model.SupportedBridgeTokensByChain[current.destNetwork.id].orEmpty()
        val dstTokens = com.example.data.model.SupportedBridgeTokensByChain[current.sourceNetwork.id].orEmpty()
        _bridgeState.update {
            it.copy(
                sourceNetwork = current.destNetwork,
                destNetwork = current.sourceNetwork,
                sourceToken = srcTokens.firstOrNull { tok -> tok.symbol == current.destToken.symbol } ?: srcTokens.first(),
                destToken = dstTokens.firstOrNull { tok -> tok.symbol == current.sourceToken.symbol } ?: dstTokens.first(),
                errorMessage = null
            )
        }
        recalcBridgeQuote()
    }

    private fun recalcBridgeQuote() {
        val st = _bridgeState.value
        val amount = st.amountIn.toDoubleOrNull() ?: 0.0
        val quote = repository.calculateBridgeQuote(
            sourceNetwork = st.sourceNetwork,
            destNetwork = st.destNetwork,
            sourceToken = st.sourceToken,
            destToken = st.destToken,
            amountIn = amount
        )
        _bridgeState.update { it.copy(quote = quote) }
    }

    fun getBridgeWalletDappUrl(walletType: String): String {
        return repository.buildBridgeWebDeepLink(walletType)
    }

    fun getBridgeNativeSendUrl(walletType: String): String? {
        val st = _bridgeState.value
        val amt = st.amountIn.toDoubleOrNull() ?: return null
        if (amt <= 0.0) return null
        return repository.buildBridgeNativeSendUri(st.sourceNetwork, amt, walletType)
    }

    fun refreshBridgeTransfers() {
        viewModelScope.launch {
            _bridgeState.update { it.copy(isLoadingTransfers = true) }
            val res = repository.fetchBridgeTransfers(connectedWallet.value)
            res.onSuccess { (autoRelayer, list) ->
                _bridgeState.update {
                    it.copy(
                        isLoadingTransfers = false,
                        autoRelayerEnabled = autoRelayer,
                        transfers = list
                    )
                }
            }.onFailure { err ->
                _bridgeState.update {
                    it.copy(isLoadingTransfers = false, errorMessage = err.message)
                }
            }
        }
    }

    fun submitBridgeSourceTx() {
        val st = _bridgeState.value
        val wallet = connectedWallet.value
        if (wallet.isNullOrBlank()) {
            openWalletModal()
            return
        }
        val quote = st.quote ?: run {
            _bridgeState.update { it.copy(errorMessage = "Enter a valid amount greater than 0.") }
            return
        }
        val recipient = st.recipientAddress.ifBlank { wallet }.trim()
        val txHash = st.sourceTxHash.trim()
        if (!txHash.startsWith("0x") || txHash.length != 66) {
            _bridgeState.update { it.copy(errorMessage = "Enter a valid 66-character 0x source transaction hash.") }
            return
        }

        viewModelScope.launch {
            _bridgeState.update { it.copy(isSubmitting = true, errorMessage = null, statusMessage = null) }
            val res = repository.submitBridgeDepositTx(quote, wallet, recipient, txHash)
            res.onSuccess { rec ->
                _bridgeState.update {
                    it.copy(
                        isSubmitting = false,
                        sourceTxHash = "",
                        statusMessage = if (rec.status == "completed") {
                            "Bridge Completed! Dest Tx: ${rec.destTxHash?.take(14)}..."
                        } else {
                            "Verified on ${st.sourceNetwork.name}! Status: ${rec.status}"
                        },
                        transfers = listOf(rec) + it.transfers.filterNot { old -> old.bridgeId == rec.bridgeId }
                    )
                }
                _snackbarMessage.emit("Cross-Chain Bridge verified (${rec.status})")
            }.onFailure { err ->
                _bridgeState.update {
                    it.copy(isSubmitting = false, errorMessage = err.message ?: "Bridge verification failed")
                }
            }
        }
    }

    fun refreshBridgeTransferById(bridgeId: String) {
        viewModelScope.launch {
            val res = repository.refreshBridgeTransferStatus(bridgeId)
            res.onSuccess { updated ->
                _bridgeState.update { st ->
                    st.copy(transfers = st.transfers.map { if (it.bridgeId == bridgeId) updated else it })
                }
                _snackbarMessage.emit("Bridge status: ${updated.status}")
            }.onFailure { err ->
                _snackbarMessage.emit(err.message ?: "Could not refresh bridge status")
            }
        }
    }
}
