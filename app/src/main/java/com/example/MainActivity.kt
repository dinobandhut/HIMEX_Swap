package com.example

import android.content.Context
import android.content.Intent
import android.net.Uri
import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.BackHandler
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.*
import androidx.compose.material.icons.outlined.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.lifecycle.Lifecycle
import androidx.lifecycle.LifecycleEventObserver
import androidx.lifecycle.ViewModel
import androidx.lifecycle.ViewModelProvider
import androidx.lifecycle.compose.LocalLifecycleOwner
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import androidx.lifecycle.viewmodel.compose.viewModel
import com.example.ui.components.DexTopAppBar
import com.example.ui.components.NetworkSelectorDialog
import com.example.ui.components.WalletConnectDialog
import com.example.ui.screens.*
import com.example.ui.theme.*
import com.example.ui.viewmodel.DexScreen
import com.example.ui.viewmodel.DexViewModel
import com.example.ui.viewmodel.WalletSessionStorage
import kotlinx.coroutines.launch

private class SharedPreferencesWalletSessionStorage(context: Context) : WalletSessionStorage {
    private val prefs = context.applicationContext.getSharedPreferences("tataswap_wallet_session", Context.MODE_PRIVATE)

    override fun getConnectedWallet(): String? = prefs.getString("connected_wallet", null)
    override fun getLastActivityMs(): Long = prefs.getLong("last_activity_ms", 0L)

    override fun saveSession(address: String, lastActivityMs: Long) {
        prefs.edit()
            .putString("connected_wallet", address)
            .putLong("last_activity_ms", lastActivityMs)
            .apply()
    }

    override fun updateLastActivity(lastActivityMs: Long) {
        prefs.edit().putLong("last_activity_ms", lastActivityMs).apply()
    }

    override fun clearSession() {
        prefs.edit()
            .remove("connected_wallet")
            .remove("last_activity_ms")
            .apply()
    }
}

class MainActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        enableEdgeToEdge()
        setContent {
            MyApplicationTheme {
                HimexSwapApp()
            }
        }
    }
}

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun HimexSwapApp() {
    val context = LocalContext.current
    val viewModel: DexViewModel = viewModel(
        factory = remember(context) {
            object : ViewModelProvider.Factory {
                @Suppress("UNCHECKED_CAST")
                override fun <T : ViewModel> create(modelClass: Class<T>): T {
                    return DexViewModel(
                        sessionStorage = SharedPreferencesWalletSessionStorage(context)
                    ) as T
                }
            }
        }
    )
    val currentScreen by viewModel.currentScreen.collectAsStateWithLifecycle()
    val currentNetwork by viewModel.currentNetwork.collectAsStateWithLifecycle()
    val connectedWallet by viewModel.connectedWallet.collectAsStateWithLifecycle()
    val nativeBalance by viewModel.walletNativeBalance.collectAsStateWithLifecycle()
    val tokens by viewModel.tokens.collectAsStateWithLifecycle()
    val pools by viewModel.pools.collectAsStateWithLifecycle()
    val transactions by viewModel.transactions.collectAsStateWithLifecycle()
    val protocolStats by viewModel.protocolStats.collectAsStateWithLifecycle()
    val swapState by viewModel.swapState.collectAsStateWithLifecycle()
    val ohlcState by viewModel.ohlcState.collectAsStateWithLifecycle()
    val listingState by viewModel.listingState.collectAsStateWithLifecycle()
    val bridgeState by viewModel.bridgeState.collectAsStateWithLifecycle()
    val selectedToken by viewModel.selectedToken.collectAsStateWithLifecycle()
    val selectedPool by viewModel.selectedPool.collectAsStateWithLifecycle()
    val showWalletModal by viewModel.showWalletModal.collectAsStateWithLifecycle()
    val showNetworkModal by viewModel.showNetworkModal.collectAsStateWithLifecycle()
    val isOwnerConnected by viewModel.isOwnerConnected.collectAsStateWithLifecycle()
    val isSyncingWallet by viewModel.isSyncingWallet.collectAsStateWithLifecycle()
    val walletSyncError by viewModel.walletSyncError.collectAsStateWithLifecycle()
    val webDexUrl by viewModel.webDexUrl.collectAsStateWithLifecycle()

    val drawerState = rememberDrawerState(initialValue = DrawerValue.Closed)
    val scope = rememberCoroutineScope()
    val snackbarHostState = remember { SnackbarHostState() }
    val lifecycleOwner = LocalLifecycleOwner.current

    fun launchUri(url: String, fallbackWebUrl: String? = null) {
        try {
            val intent = Intent(Intent.ACTION_VIEW, Uri.parse(url))
            context.startActivity(intent)
        } catch (_: Exception) {
            if (!fallbackWebUrl.isNullOrBlank()) {
                viewModel.openWebDexWithUrl(fallbackWebUrl)
            } else {
                scope.launch {
                    snackbarHostState.showSnackbar("Wallet app not found on device. Opening Web DEX...")
                }
            }
        }
    }

    // Manual disconnect only; auto-disconnect triggers only after 7 days of app inactivity
    DisposableEffect(lifecycleOwner) {
        val observer = LifecycleEventObserver { _, event ->
            when (event) {
                Lifecycle.Event.ON_STOP -> viewModel.onAppBackgrounded()
                Lifecycle.Event.ON_RESUME -> viewModel.onAppResumed()
                else -> {}
            }
        }
        lifecycleOwner.lifecycle.addObserver(observer)
        onDispose { lifecycleOwner.lifecycle.removeObserver(observer) }
    }

    LaunchedEffect(currentScreen) {
        if (connectedWallet != null) {
            viewModel.markWalletActivity()
        }
    }

    // Observe snackbars
    LaunchedEffect(Unit) {
        viewModel.snackbarMessage.collect { msg ->
            snackbarHostState.showSnackbar(msg)
        }
    }

    // BackHandler per guidelines
    BackHandler(enabled = currentScreen != DexScreen.HOME) {
        viewModel.navigateBack()
    }

    ModalNavigationDrawer(
        drawerState = drawerState,
        drawerContent = {
            ModalDrawerSheet(
                drawerContainerColor = DarkSurface,
                drawerContentColor = TextPrimary,
                modifier = Modifier.width(300.dp)
            ) {
                Column(
                    modifier = Modifier
                        .fillMaxSize()
                        .verticalScroll(rememberScrollState())
                        .padding(16.dp),
                    verticalArrangement = Arrangement.spacedBy(6.dp)
                ) {
                    // Drawer Header
                    Row(
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.spacedBy(10.dp),
                        modifier = Modifier.padding(bottom = 12.dp, top = 8.dp)
                    ) {
                        Surface(
                            shape = RoundedCornerShape(10.dp),
                            color = BnbGold,
                            modifier = Modifier.size(40.dp)
                        ) {
                            Box(contentAlignment = Alignment.Center) {
                                Text("H", fontWeight = FontWeight.Black, fontSize = 22.sp, color = Color.Black)
                            }
                        }
                        Column {
                            Text("HIMEX Swap DEX", style = MaterialTheme.typography.titleMedium, fontWeight = FontWeight.Bold, color = TextPrimary)
                            Text("HIMEX Smart Chain • 810161", style = MaterialTheme.typography.labelSmall, color = BnbGold)
                        }
                    }

                    HorizontalDivider(color = DarkSurfaceBorder)

                    // Navigation Items (Admin Dashboard only shown when Owner Wallet is connected)
                    val navItems = buildList {
                        add(Triple(DexScreen.HOME, "Home Dashboard", Icons.Default.Home))
                        add(Triple(DexScreen.SWAP, "Swap Tokens", Icons.Default.SwapHoriz))
                        add(Triple(DexScreen.BRIDGE, "Cross-Chain Bridge", Icons.Default.CompareArrows))
                        add(Triple(DexScreen.EXPLORE_TOKENS, "Explore Tokens", Icons.Default.Search))
                        add(Triple(DexScreen.CREATE_LISTING, "List Token (5 USDT)", Icons.Default.AddBusiness))
                        add(Triple(DexScreen.CREATE_POOL, "Create Liquidity Pool", Icons.Default.WaterDrop))
                        add(Triple(DexScreen.ADD_LIQUIDITY, "Add Liquidity", Icons.Default.AddCircle))
                        add(Triple(DexScreen.REMOVE_LIQUIDITY, "Remove Liquidity", Icons.Default.RemoveCircle))
                        add(Triple(DexScreen.PORTFOLIO, "My Portfolio", Icons.Default.AccountBalanceWallet))
                        add(Triple(DexScreen.TRANSACTION_HISTORY, "Transaction History", Icons.Default.History))
                        add(Triple(DexScreen.ANALYTICS, "Analytics & Volume", Icons.Default.BarChart))
                        if (isOwnerConnected) {
                            add(Triple(DexScreen.ADMIN_DASHBOARD, "Admin Dashboard", Icons.Default.AdminPanelSettings))
                        }
                        add(Triple(DexScreen.WEB_DEX_VIEW, "Web DEX View", Icons.Default.Language))
                    }

                    navItems.forEach { (screen, title, icon) ->
                        val isSel = currentScreen == screen
                        NavigationDrawerItem(
                            label = { Text(title, fontWeight = if (isSel) FontWeight.Bold else FontWeight.Normal) },
                            selected = isSel,
                            onClick = {
                                viewModel.navigateTo(screen)
                                scope.launch { drawerState.close() }
                            },
                            icon = { Icon(icon, contentDescription = null, tint = if (isSel) BnbGold else TextSecondary) },
                            colors = NavigationDrawerItemDefaults.colors(
                                selectedContainerColor = DarkSurfaceElevated,
                                selectedTextColor = BnbGold,
                                unselectedTextColor = TextPrimary,
                                unselectedIconColor = TextSecondary
                            ),
                            shape = RoundedCornerShape(10.dp),
                            modifier = Modifier.padding(vertical = 2.dp)
                        )
                    }

                    Spacer(modifier = Modifier.height(12.dp))

                    // DEX Owner Wallet Info Footer
                    Surface(
                        shape = RoundedCornerShape(10.dp),
                        color = DarkSurfaceElevated,
                        border = androidx.compose.foundation.BorderStroke(1.dp, DarkSurfaceBorder),
                        modifier = Modifier.fillMaxWidth()
                    ) {
                        Column(modifier = Modifier.padding(10.dp)) {
                            Text("Official Fee Receiver:", style = MaterialTheme.typography.labelSmall, color = TextSecondary, fontSize = 9.sp)
                            Text(
                                "${protocolStats.officialFeeReceiverWallet.take(6)}...${protocolStats.officialFeeReceiverWallet.takeLast(4)}",
                                style = MaterialTheme.typography.labelSmall,
                                color = NeonCyan,
                                fontWeight = FontWeight.Bold
                            )
                            Text(
                                "Listing Fee: ${protocolStats.officialListingFeeUsdt} USDT • Swap: ${"%.2f".format(protocolStats.officialSwapFeePercent)}%",
                                style = MaterialTheme.typography.labelSmall,
                                color = BnbGold,
                                fontSize = 10.sp
                            )
                        }
                    }
                }
            }
        }
    ) {
        Scaffold(
            containerColor = DarkBackground,
            topBar = {
                DexTopAppBar(
                    currentNetwork = currentNetwork,
                    connectedWallet = connectedWallet,
                    nativeBalance = nativeBalance,
                    onNetworkClick = { viewModel.openNetworkModal() },
                    onWalletClick = { viewModel.openWalletModal() },
                    onMenuClick = { scope.launch { drawerState.open() } }
                )
            },
            bottomBar = {
                NavigationBar(
                    containerColor = DarkSurface,
                    contentColor = TextPrimary,
                    tonalElevation = 8.dp,
                    windowInsets = WindowInsets.navigationBars
                ) {
                    val bottomItems = listOf(
                        Triple(DexScreen.HOME, "Home", Icons.Default.Home),
                        Triple(DexScreen.SWAP, "Swap", Icons.Default.SwapHoriz),
                        Triple(DexScreen.EXPLORE_TOKENS, "Explore", Icons.Default.Search),
                        Triple(DexScreen.CREATE_LISTING, "List (5$)", Icons.Default.AddBusiness),
                        Triple(DexScreen.PORTFOLIO, "Portfolio", Icons.Default.AccountBalanceWallet)
                    )

                    bottomItems.forEach { (screen, label, icon) ->
                        val isSelected = currentScreen == screen ||
                            (screen == DexScreen.EXPLORE_TOKENS && currentScreen == DexScreen.TOKEN_DETAILS) ||
                            (screen == DexScreen.PORTFOLIO && (currentScreen == DexScreen.ADD_LIQUIDITY || currentScreen == DexScreen.REMOVE_LIQUIDITY))
                        NavigationBarItem(
                            selected = isSelected,
                            onClick = { viewModel.navigateTo(screen) },
                            icon = { Icon(icon, contentDescription = label) },
                            label = {
                                Text(
                                    text = label,
                                    fontSize = 10.sp,
                                    maxLines = 1,
                                    softWrap = false,
                                    fontWeight = if (isSelected) FontWeight.Bold else FontWeight.Normal
                                )
                            },
                            colors = NavigationBarItemDefaults.colors(
                                selectedIconColor = Color.Black,
                                selectedTextColor = BnbGold,
                                indicatorColor = BnbGold,
                                unselectedIconColor = TextSecondary,
                                unselectedTextColor = TextSecondary
                            ),
                            modifier = Modifier.testTag("nav_item_${label.lowercase()}")
                        )
                    }
                }
            },
            snackbarHost = {
                SnackbarHost(
                    hostState = snackbarHostState,
                    modifier = Modifier.padding(16.dp)
                ) { data ->
                    Snackbar(
                        snackbarData = data,
                        containerColor = DarkSurfaceElevated,
                        contentColor = TextPrimary,
                        actionColor = BnbGold,
                        shape = RoundedCornerShape(12.dp)
                    )
                }
            }
        ) { innerPadding ->
            Box(
                modifier = Modifier
                    .fillMaxSize()
                    .padding(innerPadding)
            ) {
                when (currentScreen) {
                    DexScreen.HOME -> HomeDashboardScreen(
                        stats = protocolStats,
                        tokens = tokens,
                        pools = pools,
                        recentTransactions = transactions,
                        connectedWallet = connectedWallet,
                        isSyncingWallet = isSyncingWallet,
                        walletSyncError = walletSyncError,
                        onRefresh = { viewModel.refreshPortfolio() },
                        onConnectWallet = { viewModel.openWalletModal() },
                        onNavigate = { viewModel.navigateTo(it) },
                        onSelectToken = { viewModel.selectTokenForDetails(it) },
                        onSelectPool = { viewModel.selectPoolForAdd(it) },
                        onRemovePool = { viewModel.selectPoolForRemove(it) }
                    )
                    DexScreen.SWAP -> SwapScreen(
                        swapState = swapState,
                        ohlcState = ohlcState,
                        allTokens = tokens,
                        currentNetwork = currentNetwork,
                        connectedWallet = connectedWallet,
                        pools = pools,
                        isSyncingWallet = isSyncingWallet,
                        onAmountInChange = { viewModel.updateSwapAmountIn(it) },
                        onTokenInSelect = { viewModel.setSwapTokenIn(it) },
                        onTokenOutSelect = { viewModel.setSwapTokenOut(it) },
                        onSwitchTokens = { viewModel.switchSwapTokens() },
                        onSlippageChange = { viewModel.setSlippage(it) },
                        onSelectChartInterval = { viewModel.selectChartInterval(it) },
                        onRefreshOhlc = { viewModel.loadSwapOhlc() },
                        onExecuteSwap = { viewModel.executeSwap() },
                        onConnectWallet = { viewModel.openWalletModal() },
                        onOpenAddLiquidity = { viewModel.selectPoolForAdd(it) },
                        onOpenRemoveLiquidity = { viewModel.selectPoolForRemove(it) },
                        onLaunchOnChainSwap = { walletType, _, _, _ ->
                            val webActionUrl = viewModel.getSwapWalletUrl("")
                            if (walletType.isBlank()) {
                                viewModel.openWebDexWithUrl(webActionUrl)
                            } else {
                                launchUri(viewModel.getSwapWalletUrl(walletType), webActionUrl)
                            }
                        }
                    )
                    DexScreen.BRIDGE -> BridgeScreen(
                        bridgeState = bridgeState,
                        connectedWallet = connectedWallet,
                        onSelectSourceNetwork = { viewModel.selectBridgeSourceNetwork(it) },
                        onSelectDestNetwork = { viewModel.selectBridgeDestNetwork(it) },
                        onSelectSourceToken = { viewModel.selectBridgeSourceToken(it) },
                        onSelectDestToken = { viewModel.selectBridgeDestToken(it) },
                        onAmountInChange = { viewModel.updateBridgeAmountIn(it) },
                        onRecipientChange = { viewModel.updateBridgeRecipient(it) },
                        onSourceTxHashChange = { viewModel.updateBridgeSourceTxHash(it) },
                        onFlipNetworks = { viewModel.flipBridgeNetworks() },
                        onOpenWalletModal = { viewModel.openWalletModal() },
                        onGetWebBridgeUrl = { viewModel.getBridgeWalletDappUrl(it) },
                        onGetNativeSendUrl = { viewModel.getBridgeNativeSendUrl(it) },
                        onSubmitSourceTxHash = { viewModel.submitBridgeSourceTx() },
                        onRefreshTransfers = { viewModel.refreshBridgeTransfers() },
                        onRefreshSingleTransfer = { viewModel.refreshBridgeTransferById(it) },
                        onLaunchInAppBridge = {
                            viewModel.openWebDexWithUrl("https://himexswap.onrender.com/dex.html#bridge")
                        }
                    )
                    DexScreen.EXPLORE_TOKENS -> ExploreTokensScreen(
                        tokens = tokens,
                        onSelectToken = { viewModel.selectTokenForDetails(it) },
                        onNavigateToListing = { viewModel.navigateTo(DexScreen.CREATE_LISTING) }
                    )
                    DexScreen.TOKEN_DETAILS -> TokenDetailsScreen(
                        token = selectedToken,
                        currentNetwork = currentNetwork,
                        onSwapToken = {
                            viewModel.setSwapTokenIn(it)
                            viewModel.navigateTo(DexScreen.SWAP)
                        },
                        onAddLiquidityForToken = {
                            viewModel.navigateTo(DexScreen.CREATE_POOL)
                        },
                        onBack = { viewModel.navigateBack() }
                    )
                    DexScreen.CREATE_LISTING -> CreateListingScreen(
                        listingState = listingState,
                        currentNetwork = currentNetwork,
                        connectedWallet = connectedWallet,
                        onAddressChange = { viewModel.updateListingAddress(it) },
                        onInspectContract = { viewModel.inspectContract() },
                        onInitialPriceChange = { viewModel.updateListingInitialPrice(it) },
                        onSubmitListing = { viewModel.submitTokenListing() },
                        onConnectWallet = { viewModel.openWalletModal() },
                        onViewExplorer = { viewModel.navigateTo(DexScreen.EXPLORE_TOKENS) },
                        onLaunchOnChainListing = { addr, walletType ->
                            val webActionUrl = viewModel.getListingWalletUrl(addr, "")
                            if (walletType.isBlank()) {
                                viewModel.openWebDexWithUrl(webActionUrl)
                            } else {
                                launchUri(viewModel.getListingWalletUrl(addr, walletType), webActionUrl)
                            }
                        }
                    )
                    DexScreen.CREATE_POOL -> CreatePoolScreen(
                        allTokens = tokens,
                        existingPools = pools,
                        currentNetwork = currentNetwork,
                        connectedWallet = connectedWallet,
                        onOpenWalletModal = { viewModel.openWalletModal() },
                        onCreatePool = { tokenA, tokenB, feeTier, amountA, amountB, hookAddress, initialPrice, isFullRange, minPrice, maxPrice ->
                            viewModel.createPool(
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
                        },
                        onLaunchOnChainCreatePool = { tokA, tokB, feeTier, walletType ->
                            val webActionUrl = viewModel.getCreatePoolWalletUrl(tokA, tokB, feeTier, "")
                            if (walletType.isBlank()) {
                                viewModel.openWebDexWithUrl(webActionUrl)
                            } else {
                                launchUri(viewModel.getCreatePoolWalletUrl(tokA, tokB, feeTier, walletType), webActionUrl)
                            }
                        },
                        onBack = { viewModel.navigateBack() }
                    )
                    DexScreen.ADD_LIQUIDITY -> AddLiquidityScreen(
                        pool = selectedPool?.let { sel ->
                            pools.firstOrNull {
                                it.id.equals(sel.id, ignoreCase = true) ||
                                    (it.tokenA.symbol == sel.tokenA.symbol &&
                                        it.tokenB.symbol == sel.tokenB.symbol &&
                                        kotlin.math.abs(it.feeTierPercent - sel.feeTierPercent) < 0.01)
                            } ?: sel
                        },
                        allPools = pools,
                        onSelectPool = { viewModel.selectPoolForAdd(it) },
                        onAddLiquidity = { poolId, a, b ->
                            viewModel.addLiquidity(poolId, a, b)
                        },
                        onLaunchOnChainAdd = { pool, amtA, walletType ->
                            val webActionUrl = viewModel.getAddLiquidityWalletUrl(pool, amtA, "")
                            if (walletType.isBlank()) {
                                viewModel.openWebDexWithUrl(webActionUrl)
                            } else {
                                launchUri(viewModel.getAddLiquidityWalletUrl(pool, amtA, walletType), webActionUrl)
                            }
                        },
                        onBack = { viewModel.navigateBack() }
                    )
                    DexScreen.REMOVE_LIQUIDITY -> RemoveLiquidityScreen(
                        pool = selectedPool?.let { sel ->
                            pools.firstOrNull {
                                it.id.equals(sel.id, ignoreCase = true) ||
                                    (it.tokenA.symbol == sel.tokenA.symbol &&
                                        it.tokenB.symbol == sel.tokenB.symbol &&
                                        kotlin.math.abs(it.feeTierPercent - sel.feeTierPercent) < 0.01)
                            } ?: sel
                        },
                        allPools = pools,
                        onSelectPool = { viewModel.selectPoolForRemove(it) },
                        onRemoveLiquidity = { poolId, percent ->
                            viewModel.removeLiquidity(poolId, percent)
                        },
                        onLaunchOnChainRemove = { pool, percent, walletType ->
                            val webActionUrl = viewModel.getRemoveLiquidityWalletUrl(pool, percent, "")
                            if (walletType.isBlank()) {
                                viewModel.openWebDexWithUrl(webActionUrl)
                            } else {
                                launchUri(viewModel.getRemoveLiquidityWalletUrl(pool, percent, walletType), webActionUrl)
                            }
                        },
                        onBack = { viewModel.navigateBack() }
                    )
                    DexScreen.PORTFOLIO -> PortfolioScreen(
                        connectedWallet = connectedWallet,
                        nativeBalance = nativeBalance,
                        network = currentNetwork,
                        tokens = tokens,
                        pools = pools,
                        onAddLiquidityForPool = { viewModel.selectPoolForAdd(it) },
                        onRemoveLiquidityForPool = { viewModel.selectPoolForRemove(it) },
                        onConnectWallet = { viewModel.openWalletModal() },
                        onRefreshPortfolio = { viewModel.refreshPortfolio() },
                        onSendRealCrypto = { toAddr, amt, sym, walletType ->
                            viewModel.prepareRealCryptoTransfer(toAddr, amt, sym, walletType)
                        }
                    )
                    DexScreen.TRANSACTION_HISTORY -> TransactionHistoryScreen(
                        transactions = transactions,
                        currentNetwork = currentNetwork
                    )
                    DexScreen.ANALYTICS -> AnalyticsScreen(
                        stats = protocolStats,
                        pools = pools,
                        tokens = tokens
                    )
                    DexScreen.ADMIN_DASHBOARD -> AdminDashboardScreen(
                        stats = protocolStats,
                        tokens = tokens,
                        connectedWallet = connectedWallet,
                        isOwnerConnected = isOwnerConnected,
                        onConnectWallet = { viewModel.connectWalletWithAddress(it) },
                        onUpdateListingFee = { viewModel.updateOfficialListingFee(it) },
                        onUpdateSwapFeePercent = { viewModel.updateSwapFeePercent(it) },
                        onUpdateBridgeFeePercent = { viewModel.updateBridgeFeePercent(it) },
                        onUpdateFeeReceiver = { viewModel.updateFeeReceiver(it) },
                        onToggleEmergencyPause = { viewModel.toggleEmergencyPause() },
                        onToggleTokenVerification = { viewModel.toggleTokenVerification(it) }
                    )
                    DexScreen.WEB_DEX_VIEW -> WebDexViewScreen(initialUrl = webDexUrl)
                }
            }
        }
    }

    // Global Network Selector Dialog
    if (showNetworkModal) {
        NetworkSelectorDialog(
            currentNetwork = currentNetwork,
            onSelectNetwork = { viewModel.switchNetwork(it) },
            onDismiss = { viewModel.closeNetworkModal() }
        )
    }

    // Global Wallet Connect Dialog
    if (showWalletModal) {
        WalletConnectDialog(
            connectedAddress = connectedWallet,
            nativeBalance = nativeBalance,
            networkSymbol = currentNetwork.symbol,
            onConnectCustom = { viewModel.connectWalletWithAddress(it) },
            onDisconnect = { viewModel.disconnectWallet() },
            onOpenWebDex = {
                viewModel.closeWalletModal()
                viewModel.openWebDexWithUrl("https://himexswap.onrender.com/dex.html?autoConnect=1")
            },
            onDismiss = { viewModel.closeWalletModal() }
        )
    }
}
