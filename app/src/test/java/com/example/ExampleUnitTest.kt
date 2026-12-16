package com.example

import com.example.data.model.SupportedNetworks
import com.example.data.repository.DexRepository
import kotlinx.coroutines.test.resetMain
import kotlinx.coroutines.test.setMain
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertNotNull
import org.junit.Assert.assertTrue
import org.junit.Test

class ExampleUnitTest {
    @Test
    fun `verify constant product AMM swap calculation`() {
        val repo = DexRepository()
        val bnb = repo.tokens.value.first { it.symbol == "BNB" }
        val usdt = repo.tokens.value.first { it.symbol == "USDT" }

        val quote = repo.calculateSwapQuote(bnb, usdt, 1.0, 0.5)
        assertNotNull(quote)
        assertTrue(quote!!.amountOut > 600.0) // 1 BNB is ~$624.50 USDT
        assertTrue(quote.minimumReceived < quote.amountOut)
    }

    @Test
    fun `verify mainnet-only supported networks configuration`() {
        assertEquals(5, SupportedNetworks.size)
        assertTrue(SupportedNetworks.none { it.isTestnet })

        val byId = SupportedNetworks.associateBy { it.id }
        assertEquals("https://rpchimex.duckdns.org/rpc", byId["himex"]?.rpcUrl)
        assertEquals("https://explorerhimex.duckdns.org", byId["himex"]?.explorerUrl)
        assertEquals("https://himex.duckdns.org", byId["himex"]?.infoUrl)
        assertEquals("HMX", byId["himex"]?.symbol)
        assertEquals(810161L, byId["himex"]?.chainId)
        assertEquals("https://ethereum-rpc.publicnode.com", byId["eth_mainnet"]?.rpcUrl)
        assertEquals("https://bsc-dataseed.bnbchain.org", byId["bsc_mainnet"]?.rpcUrl)
        assertEquals("https://polygon-bor-rpc.publicnode.com", byId["polygon_mainnet"]?.rpcUrl)
        assertEquals("https://rpc.coredao.org", byId["core_mainnet"]?.rpcUrl)
        assertFalse(byId.containsKey("solana_mainnet"))
    }

    @Test
    fun `verify default network and official fee receiver configuration`() {
        val repo = DexRepository()
        assertEquals("himex", repo.currentNetwork.value.id)
        assertEquals("0x3f48248FFE235a5205d1D781fB6c852c71fc1556", repo.protocolStats.value.officialFeeReceiverWallet)
        assertEquals("0x4c63018CFaD35142a42A857Ee79eD9151ded019A", repo.protocolStats.value.officialFactoryAddress)
        assertEquals("0x511351296219cdE1CF143eEc5f5800B0bA193BCE", repo.protocolStats.value.officialPoolAddress)
        assertEquals("0xc5b708fAF468eCFB7De380F4ae5DB112065FfB7a", repo.protocolStats.value.officialRouterAddress)
        assertEquals("0x4F17341560736050a036384c1D929026f44D5209", repo.protocolStats.value.officialBridgeVaultAddress)
        assertEquals(5.0, repo.protocolStats.value.officialListingFeeUsdt, 0.001)
        assertEquals("0x3F6208Bf4649cD73FeC075c6e8d2DE0085f93A5e", repo.tokens.value.first { it.symbol == "HMX" }.address)
        assertEquals("0xD12d504A354B19EF4ED51F1af7B3D4cba9B13438", repo.tokens.value.first { it.symbol == "USDT" }.address)
    }

    @Test
    fun `verify no demo wallet is preconnected and owner pays zero fee while unfunded user fails`() {
        val repo = DexRepository()
        assertEquals(null, repo.connectedWallet.value)
        assertEquals(0.0, repo.walletNativeBalance.value, 0.0001)
        assertTrue(repo.tokens.value.all { it.userBalance == 0.0 })
        assertTrue(repo.pools.value.all { it.userLpBalance == 0.0 })
        assertTrue(repo.transactions.value.isEmpty())

        val initialFeesCollected = repo.protocolStats.value.totalListingFeesCollectedUsdt

        // 1. Connect as App Owner (official owner/receiver address) -> 0 fee, succeeds with 0 USDT
        repo.connectWallet("0x3f48248FFE235a5205d1D781fB6c852c71fc1556")
        assertTrue(repo.isAppOwnerWallet(repo.connectedWallet.value))

        val ownerRes = repo.listNewTokenPermissionless(
            contractAddress = "0x1111111111111111111111111111111111111111",
            name = "Owner Token",
            symbol = "OWN",
            decimals = 18,
            totalSupply = "1000000",
            initialPriceUsd = 2.0
        )
        assertTrue(ownerRes.isSuccess)
        assertEquals(0.0, ownerRes.getOrThrow().amountIn ?: -1.0, 0.0001)
        assertEquals(initialFeesCollected, repo.protocolStats.value.totalListingFeesCollectedUsdt, 0.0001)
        assertTrue(repo.tokens.value.first { it.symbol == "OWN" }.isVerified)

        // 2. Connect as regular user with 0 USDT -> rejects due to 5 USDT fee requirement
        repo.connectWallet("0x2222222222222222222222222222222222222222")
        assertFalse(repo.isAppOwnerWallet(repo.connectedWallet.value))

        val userRes = repo.listNewTokenPermissionless(
            contractAddress = "0x3333333333333333333333333333333333333333",
            name = "User Token",
            symbol = "USR",
            decimals = 18,
            totalSupply = "1000000",
            initialPriceUsd = 1.0
        )
        assertTrue(userRes.isFailure)
        assertEquals(initialFeesCollected, repo.protocolStats.value.totalListingFeesCollectedUsdt, 0.0001)
    }

    @Test
    fun `verify wallet deep links and real crypto transfer URI builder`() {
        val repo = DexRepository()
        assertTrue(repo.buildWalletDappDeepLink("metamask").startsWith("https://metamask.app.link/dapp/"))
        assertTrue(repo.buildWalletDappDeepLink("trust").startsWith("https://link.trustwallet.com/open_url?coin_id=60"))
        assertTrue(repo.buildWalletDappDeepLink("coinbase").startsWith("https://go.cb-w.com/dapp"))
        assertTrue(repo.buildWalletDappDeepLink("binance").startsWith("bnc://app.binance.com/"))
        assertTrue(repo.buildWalletDappDeepLink("okx").startsWith("https://www.okx.com/download"))
        assertTrue(repo.buildWalletDappDeepLink("bitget").startsWith("https://bkcode.vip"))
        assertTrue(repo.buildWalletDappDeepLink("phantom").startsWith("https://phantom.app/ul/browse/"))
        assertTrue(repo.buildWalletDappDeepLink("safepal").startsWith("https://link.safepal.io/dapp"))

        val sendUri = repo.buildNativeTransferDeepLink("0x3f48248FFE235a5205d1D781fB6c852c71fc1556", 1.0, "metamask")
        assertTrue(sendUri.contains("0x3f48248FFE235a5205d1D781fB6c852c71fc1556@810161?value=1000000000000000000"))
    }

    @Test
    fun `verify 2-step create pool supports fee tiers, hook address, initial price, and custom range`() {
        val repo = DexRepository()
        val pol = repo.tokens.value.firstOrNull { it.symbol == "USDT" } ?: repo.tokens.value[0]
        val hmx = repo.tokens.value.firstOrNull { it.symbol == "HMX" } ?: repo.tokens.value[1]

        val res = repo.createLiquidityPool(
            tokenA = pol,
            tokenB = hmx,
            feeTier = 0.9,
            amountA = 100.0,
            amountB = 145.0,
            hookAddress = "0x000000000000000000000000000000000000H001",
            initialPrice = 1.45,
            isFullRange = false,
            minPrice = 1.1,
            maxPrice = 1.9
        )

        assertTrue(res.isSuccess)
        val created = repo.pools.value.first()
        assertEquals(0.9, created.feeTierPercent, 0.0001)
        assertEquals("0x000000000000000000000000000000000000H001", created.hookAddress)
        assertEquals(1.45, created.initialPrice ?: 0.0, 0.0001)
        assertFalse(created.isFullRange)
        assertEquals(1.1, created.minPrice ?: 0.0, 0.0001)
        assertEquals(1.9, created.maxPrice ?: 0.0, 0.0001)
        assertTrue(created.isUserDeployed)
    }

    @OptIn(kotlinx.coroutines.ExperimentalCoroutinesApi::class)
    @Test
    fun `verify admin dashboard is gated strictly on official owner wallet without login`() {
        val dispatcher = kotlinx.coroutines.test.UnconfinedTestDispatcher()
        kotlinx.coroutines.Dispatchers.setMain(dispatcher)
        try {
            val vm = com.example.ui.viewmodel.DexViewModel()
            assertFalse(vm.isOwnerConnected.value)

            // Cannot navigate to Admin Dashboard while disconnected
            vm.navigateTo(com.example.ui.viewmodel.DexScreen.ADMIN_DASHBOARD)
            assertEquals(com.example.ui.viewmodel.DexScreen.HOME, vm.currentScreen.value)

            // Regular user wallet cannot see/access Admin Dashboard
            vm.connectWalletWithAddress("0x2222222222222222222222222222222222222222")
            assertFalse(vm.isOwnerConnected.value)
            vm.navigateTo(com.example.ui.viewmodel.DexScreen.ADMIN_DASHBOARD)
            assertEquals(com.example.ui.viewmodel.DexScreen.HOME, vm.currentScreen.value)

            // Official owner wallet unlocks Admin Dashboard directly without login
            vm.connectWalletWithAddress(DexRepository.OFFICIAL_OWNER_WALLET)
            assertTrue(vm.isOwnerConnected.value)
            vm.navigateTo(com.example.ui.viewmodel.DexScreen.ADMIN_DASHBOARD)
            assertEquals(com.example.ui.viewmodel.DexScreen.ADMIN_DASHBOARD, vm.currentScreen.value)

            // Admin actions work only for owner wallet
            vm.updateOfficialListingFee(7.5)
            assertEquals(7.5, vm.protocolStats.value.officialListingFeeUsdt, 0.001)
            vm.updateSwapFeePercent(0.35)
            assertEquals(0.35, vm.protocolStats.value.officialSwapFeePercent, 0.001)
            vm.updateBridgeFeePercent(0.50)
            assertEquals(0.50, vm.protocolStats.value.officialBridgeFeePercent, 0.001)

            // Disconnecting exits Admin Dashboard immediately
            vm.disconnectWallet()
            assertFalse(vm.isOwnerConnected.value)
            assertEquals(com.example.ui.viewmodel.DexScreen.HOME, vm.currentScreen.value)

            // Non-owner wallet cannot modify swap or bridge fees
            vm.connectWalletWithAddress("0x2222222222222222222222222222222222222222")
            vm.updateSwapFeePercent(0.99)
            vm.updateBridgeFeePercent(4.0)
            assertEquals(0.35, vm.protocolStats.value.officialSwapFeePercent, 0.001)
            assertEquals(0.50, vm.protocolStats.value.officialBridgeFeePercent, 0.001)
            val updatedBridgeQuote = vm.repository.calculateBridgeQuote(
                SupportedNetworks.first { it.id == "bsc_mainnet" },
                SupportedNetworks.first { it.id == "himex" },
                com.example.data.model.SupportedBridgeTokensByChain["bsc_mainnet"]!!.first { it.symbol == "USDT" },
                com.example.data.model.SupportedBridgeTokensByChain["himex"]!!.first { it.symbol == "WHMX" },
                100.0
            )
            assertEquals(0.50, updatedBridgeQuote!!.feeAmount, 0.0001)
        } finally {
            kotlinx.coroutines.Dispatchers.resetMain()
        }
    }

    @Test
    fun `verify cross-chain bridge quote and owner zero fee exemption`() {
        val repo = DexRepository()
        val bsc = SupportedNetworks.first { it.id == "bsc_mainnet" }
        val himex = SupportedNetworks.first { it.id == "himex" }
        val bscUsdt = com.example.data.model.SupportedBridgeTokensByChain["bsc_mainnet"]!!.first { it.symbol == "USDT" }
        val himexToken = com.example.data.model.SupportedBridgeTokensByChain["himex"]!!.first { it.symbol == "WHMX" }

        assertEquals(6, com.example.data.model.SupportedBridgeTokensByChain["eth_mainnet"]!!.first { it.symbol == "USDT" }.decimals)
        assertEquals("0xE5af504d76F0633f1aad461007BD97C3DF234549", himexToken.contractAddress)

        // Regular user -> 0.10% bridge fee
        repo.connectWallet("0x2222222222222222222222222222222222222222")
        val userQuote = repo.calculateBridgeQuote(bsc, himex, bscUsdt, himexToken, 100.0)
        assertNotNull(userQuote)
        assertEquals(0.10, userQuote!!.feeAmount, 0.0001)
        assertTrue(userQuote.amountOut > 60.0)

        // Owner wallet -> 0% bridge fee
        repo.connectWallet(DexRepository.OFFICIAL_OWNER_WALLET)
        val ownerQuote = repo.calculateBridgeQuote(bsc, himex, bscUsdt, himexToken, 100.0)
        assertNotNull(ownerQuote)
        assertEquals(0.0, ownerQuote!!.feeAmount, 0.0001)
        assertTrue(repo.buildBridgeWebDeepLink("metamask").contains("dex.html#bridge"))
    }

    @OptIn(kotlinx.coroutines.ExperimentalCoroutinesApi::class)
    @Test
    fun `verify manual-only wallet disconnect and 7-day inactivity expiry`() {
        val dispatcher = kotlinx.coroutines.test.UnconfinedTestDispatcher()
        kotlinx.coroutines.Dispatchers.setMain(dispatcher)
        try {
            val storage = com.example.ui.viewmodel.InMemoryWalletSessionStorage()
            val vm = com.example.ui.viewmodel.DexViewModel(sessionStorage = storage)
            vm.connectWalletWithAddress(DexRepository.OFFICIAL_OWNER_WALLET)
            assertTrue(vm.isOwnerConnected.value)
            assertEquals(DexRepository.OFFICIAL_OWNER_WALLET, storage.getConnectedWallet())

            val t0 = 1_000_000_000L
            vm.markWalletActivity(t0)

            // App goes to background and resumes 6 days later -> STILL connected
            val sixDaysMs = 6L * 24 * 60 * 60 * 1000L
            vm.onAppBackgrounded(t0)
            assertEquals(DexRepository.OFFICIAL_OWNER_WALLET, vm.connectedWallet.value)
            assertFalse(vm.checkAutoDisconnect(t0 + sixDaysMs))
            assertTrue(vm.isOwnerConnected.value)

            // After 7 days of inactivity -> automatically disconnected & storage cleared
            val sevenDaysMs = 7L * 24 * 60 * 60 * 1000L
            assertTrue(vm.checkAutoDisconnect(t0 + sevenDaysMs))
            assertEquals(null, vm.connectedWallet.value)
            assertFalse(vm.isOwnerConnected.value)
            assertEquals(null, storage.getConnectedWallet())

            // Reconnect and verify app reopen restores session when < 7 days elapsed
            vm.connectWalletWithAddress(DexRepository.OFFICIAL_OWNER_WALLET)
            val freshVm = com.example.ui.viewmodel.DexViewModel(sessionStorage = storage)
            assertEquals(DexRepository.OFFICIAL_OWNER_WALLET, freshVm.connectedWallet.value)

            // Manual disconnect clears session
            freshVm.disconnectWallet()
            assertEquals(null, freshVm.connectedWallet.value)
            assertEquals(null, storage.getConnectedWallet())
        } finally {
            kotlinx.coroutines.Dispatchers.resetMain()
        }
    }

    @Test
    fun `verify add and remove liquidity preserve exact user added balance`() {
        val repo = DexRepository()
        val initialPool = repo.pools.value.first { it.id == "HMX-USDT" }
        val ratio = initialPool.reserveB / initialPool.reserveA
        val depositA = 250.0
        val depositB = depositA * ratio

        val addRes = repo.addLiquidity("HMX-USDT", depositA, depositB)
        assertTrue(addRes.isSuccess)

        val updated = repo.pools.value.first { it.id == "HMX-USDT" }
        val shareFrac = updated.userSharePercent / 100.0
        assertEquals(depositA, updated.reserveA * shareFrac, 0.001)
        assertEquals(depositB, updated.reserveB * shareFrac, 0.001)
        assertTrue(updated.userLpBalance > 0.0)

        // Withdraw 50% -> remaining added balance should be half
        val remRes = repo.removeLiquidity("HMX-USDT", 50.0)
        assertTrue(remRes.isSuccess)
        val tx = remRes.getOrThrow()
        assertEquals(depositA * 0.5, tx.amountIn ?: 0.0, 0.001)
        assertEquals(depositB * 0.5, tx.amountOut ?: 0.0, 0.001)

        val afterRem = repo.pools.value.first { it.id == "HMX-USDT" }
        val afterFrac = afterRem.userSharePercent / 100.0
        assertEquals(depositA * 0.5, afterRem.reserveA * afterFrac, 0.001)
        assertEquals(depositB * 0.5, afterRem.reserveB * afterFrac, 0.001)
    }

    @Test
    fun `verify reversed factory token0 token1 order aligns reserves accurately and rejects invalid listing address`() {
        val repo = DexRepository()
        val initialPool = repo.pools.value.first { it.id == "HMX-USDT" }
        val hmx = initialPool.tokenA
        val usdt = initialPool.tokenB

        // Factory returns token0 = USDT (0xD12...) and token1 = WHMX (0xE5a...)
        val whmxToken = hmx.copy(address = DexRepository.OFFICIAL_WHMX_ADDRESS, symbol = "WHMX", name = "Wrapped HMX")
        val onChainPos = com.example.data.web3.OnChainPoolPosition(
            poolAddress = DexRepository.TATASWAP_POOL_ADDRESS,
            tokenA = usdt,
            tokenB = whmxToken,
            feeTierPercent = 0.3,
            reserveA = 1450.0, // USDT reserve
            reserveB = 1000.0, // WHMX reserve
            userLpBalance = 120.4159,
            userSharePercent = 25.0
        )

        val merged = repo.mergeOnChainPoolPosition(initialPool, onChainPos, usdt, whmxToken, "himex")
        assertEquals(DexRepository.TATASWAP_POOL_ADDRESS, merged.id)
        // initialPool.tokenA is HMX, tokenB is USDT -> reserveA must be 1000.0 (HMX) and reserveB 1450.0 (USDT)
        assertEquals(1000.0, merged.reserveA, 0.0001)
        assertEquals(1450.0, merged.reserveB, 0.0001)
        assertEquals(25.0, merged.userSharePercent, 0.0001)

        // Invalid listing address must be rejected even for owner wallet
        repo.connectWallet(DexRepository.OFFICIAL_OWNER_WALLET)
        val invalidRes = repo.listNewTokenPermissionless(
            contractAddress = "not-a-valid-address",
            name = "Bad",
            symbol = "BAD",
            decimals = 18,
            totalSupply = "100",
            initialPriceUsd = 1.0
        )
        assertTrue(invalidRes.isFailure)
    }

    @Test
    fun `verify multi-factory fallbacks include current and legacy factories and wallet connect resets LP`() {
        assertEquals("0x4c63018CFaD35142a42A857Ee79eD9151ded019A", DexRepository.TATASWAP_FACTORY_ADDRESS)
        assertTrue(
            DexRepository.KNOWN_HIMEX_FACTORY_FALLBACKS.any {
                it.equals("0xf3E14630FD3E2D710091518ebDca57173e054984", ignoreCase = true)
            }
        )

        val repo = DexRepository()
        val addRes = repo.addLiquidity("HMX-USDT", 10.0, 14.5)
        assertTrue(addRes.isSuccess)
        assertTrue(repo.pools.value.any { it.userLpBalance > 0.0 })

        repo.connectWallet("0x2222222222222222222222222222222222222222")
        assertTrue(repo.pools.value.all { it.userLpBalance == 0.0 && it.userSharePercent == 0.0 })
    }

    @OptIn(kotlinx.coroutines.ExperimentalCoroutinesApi::class)
    @Test
    fun `verify native HMX WHMX and ERC20 HMX tokens are distinct and action URLs prefill properly`() {
        val dispatcher = kotlinx.coroutines.test.UnconfinedTestDispatcher()
        kotlinx.coroutines.Dispatchers.setMain(dispatcher)
        try {
            val repo = DexRepository()
            val nativeHmx = repo.tokens.value.firstOrNull { it.symbol == "NATIVE_HMX" }
            val whmx = repo.tokens.value.firstOrNull { it.symbol == "WHMX" }
            val erc20Hmx = repo.tokens.value.firstOrNull { it.symbol == "HMX" }
            assertNotNull(nativeHmx)
            assertNotNull(whmx)
            assertNotNull(erc20Hmx)
            assertEquals("NATIVE", nativeHmx!!.address)
            assertEquals(DexRepository.OFFICIAL_WHMX_ADDRESS, whmx!!.address)
            assertEquals(DexRepository.OFFICIAL_HMX_TOKEN_ADDRESS, erc20Hmx!!.address)

            val vm = com.example.ui.viewmodel.DexViewModel()
            vm.updateSwapAmountIn("12.5")
            val webSwapUrl = vm.getSwapWalletUrl("")
            assertTrue(webSwapUrl.contains("page=swap"))
            assertTrue(webSwapUrl.contains("tokenIn=HMX"))
            assertTrue(webSwapUrl.contains("tokenOut=USDT"))
            assertTrue(webSwapUrl.contains("amount=12.5"))

            val mmSwapUrl = vm.getSwapWalletUrl("metamask")
            assertTrue(mmSwapUrl.startsWith("https://metamask.app.link/dapp/himexswap.onrender.com/dex.html"))

            val trustSwapUrl = vm.getSwapWalletUrl("trust")
            assertTrue(trustSwapUrl.startsWith("https://link.trustwallet.com/open_url?coin_id=60"))

            val hmxUsdtPool = repo.pools.value.first { it.id == "HMX-USDT" }
            val addUrl = vm.getAddLiquidityWalletUrl(hmxUsdtPool, 25.0, "")
            assertTrue(addUrl.contains("page=add-liq"))
            assertTrue(addUrl.contains("amountA=25.0"))

            val remUrl = vm.getRemoveLiquidityWalletUrl(hmxUsdtPool, 75.0, "")
            assertTrue(remUrl.contains("page=remove-liq"))
            assertTrue(remUrl.contains("pct=75"))

            val createUrl = vm.getCreatePoolWalletUrl(whmx, erc20Hmx, 0.25, "")
            assertTrue(createUrl.contains("page=create-pool"))
            assertTrue(createUrl.contains("tokenA=WHMX"))

            val listUrl = vm.getListingWalletUrl(DexRepository.OFFICIAL_USDT_TOKEN_ADDRESS, "")
            assertTrue(listUrl.contains("page=listing"))
            assertTrue(listUrl.contains("tokenAddress=${DexRepository.OFFICIAL_USDT_TOKEN_ADDRESS}"))

            val mmListUrl = vm.getListingWalletUrl(DexRepository.OFFICIAL_USDT_TOKEN_ADDRESS, "metamask")
            assertTrue(mmListUrl.startsWith("https://metamask.app.link/dapp/himexswap.onrender.com/dex.html"))

            vm.openWebDexWithUrl(webSwapUrl)
            assertEquals(webSwapUrl, vm.webDexUrl.value)
            assertEquals(com.example.ui.viewmodel.DexScreen.WEB_DEX_VIEW, vm.currentScreen.value)
        } finally {
            kotlinx.coroutines.Dispatchers.resetMain()
        }
    }
}

