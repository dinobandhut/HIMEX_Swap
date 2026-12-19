package com.example.ui.screens

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalClipboardManager
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.text.AnnotatedString
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.KeyboardType
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.example.data.model.DexProtocolStats
import com.example.data.model.LiquidityPool
import com.example.data.model.Token
import com.example.ui.components.PriceChartPreview
import com.example.ui.theme.*

@Composable
fun AnalyticsScreen(
    stats: DexProtocolStats,
    pools: List<LiquidityPool>,
    tokens: List<Token>
) {
    LazyColumn(
        modifier = Modifier
            .fillMaxSize()
            .background(DarkBackground)
            .padding(horizontal = 16.dp),
        verticalArrangement = Arrangement.spacedBy(16.dp),
        contentPadding = PaddingValues(vertical = 16.dp)
    ) {
        item {
            Column(verticalArrangement = Arrangement.spacedBy(6.dp)) {
                Text("HIMEX Swap Analytics", style = MaterialTheme.typography.titleLarge, fontWeight = FontWeight.Bold, color = TextPrimary)
                Text("Real-time AMM metrics, trading volumes, and protocol treasury revenues.", style = MaterialTheme.typography.bodySmall, color = TextSecondary)
            }
        }

        // Metrics Grid
        item {
            Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                Card(
                    shape = RoundedCornerShape(14.dp),
                    colors = CardDefaults.cardColors(containerColor = DarkSurfaceElevated),
                    border = androidx.compose.foundation.BorderStroke(1.dp, DarkSurfaceBorder),
                    modifier = Modifier.weight(1f)
                ) {
                    Column(modifier = Modifier.padding(14.dp), verticalArrangement = Arrangement.spacedBy(4.dp)) {
                        Text("Protocol TVL", style = MaterialTheme.typography.labelSmall, color = TextSecondary)
                        Text("$${"%,.0f".format(stats.tvlUsd)}", style = MaterialTheme.typography.titleMedium, fontWeight = FontWeight.Black, color = TextPrimary)
                        Text("+4.8% (7d)", style = MaterialTheme.typography.labelSmall, color = CryptoGreen)
                    }
                }

                Card(
                    shape = RoundedCornerShape(14.dp),
                    colors = CardDefaults.cardColors(containerColor = DarkSurfaceElevated),
                    border = androidx.compose.foundation.BorderStroke(1.dp, DarkSurfaceBorder),
                    modifier = Modifier.weight(1f)
                ) {
                    Column(modifier = Modifier.padding(14.dp), verticalArrangement = Arrangement.spacedBy(4.dp)) {
                        Text("24h Volume", style = MaterialTheme.typography.labelSmall, color = TextSecondary)
                        Text("$${"%,.0f".format(stats.volume24hUsd)}", style = MaterialTheme.typography.titleMedium, fontWeight = FontWeight.Black, color = BnbGold)
                        Text("${stats.totalSwaps} swaps", style = MaterialTheme.typography.labelSmall, color = TextSecondary)
                    }
                }
            }
        }

        item {
            Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                Card(
                    shape = RoundedCornerShape(14.dp),
                    colors = CardDefaults.cardColors(containerColor = DarkSurfaceElevated),
                    border = androidx.compose.foundation.BorderStroke(1.dp, DarkSurfaceBorder),
                    modifier = Modifier.weight(1f)
                ) {
                    Column(modifier = Modifier.padding(14.dp), verticalArrangement = Arrangement.spacedBy(4.dp)) {
                        Text("Protocol Fees", style = MaterialTheme.typography.labelSmall, color = TextSecondary)
                        Text("$${"%,.0f".format(stats.totalProtocolFeesUsd)}", style = MaterialTheme.typography.titleMedium, fontWeight = FontWeight.Black, color = NeonCyan)
                        Text("Treasury revenue", style = MaterialTheme.typography.labelSmall, color = TextSecondary)
                    }
                }

                Card(
                    shape = RoundedCornerShape(14.dp),
                    colors = CardDefaults.cardColors(containerColor = DarkSurfaceElevated),
                    border = androidx.compose.foundation.BorderStroke(1.dp, DarkSurfaceBorder),
                    modifier = Modifier.weight(1f)
                ) {
                    Column(modifier = Modifier.padding(14.dp), verticalArrangement = Arrangement.spacedBy(4.dp)) {
                        Text("Listing Fees Collected", style = MaterialTheme.typography.labelSmall, color = TextSecondary)
                        Text("${"%,.0f".format(stats.totalListingFeesCollectedUsdt)} USDT", style = MaterialTheme.typography.titleMedium, fontWeight = FontWeight.Black, color = UniPink)
                        Text("Direct to Owner", style = MaterialTheme.typography.labelSmall, color = TextSecondary)
                    }
                }
            }
        }

        // Volume Trend Chart Card
        item {
            Card(
                shape = RoundedCornerShape(16.dp),
                colors = CardDefaults.cardColors(containerColor = DarkSurfaceElevated),
                border = androidx.compose.foundation.BorderStroke(1.dp, DarkSurfaceBorder),
                modifier = Modifier.fillMaxWidth()
            ) {
                Column(modifier = Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
                    Text("Protocol Volume Trend", style = MaterialTheme.typography.titleSmall, fontWeight = FontWeight.Bold, color = TextPrimary)
                    PriceChartPreview(
                        isPositive = true,
                        modifier = Modifier
                            .fillMaxWidth()
                            .height(140.dp)
                    )
                }
            }
        }

        // Top Pools Table
        item {
            Text("Top Pools by Liquidity", style = MaterialTheme.typography.titleMedium, fontWeight = FontWeight.Bold, color = TextPrimary)
        }

        items(pools) { pool ->
            Card(
                shape = RoundedCornerShape(12.dp),
                colors = CardDefaults.cardColors(containerColor = DarkSurfaceElevated),
                border = androidx.compose.foundation.BorderStroke(1.dp, DarkSurfaceBorder),
                modifier = Modifier.fillMaxWidth()
            ) {
                Row(
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(14.dp),
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.SpaceBetween
                ) {
                    Column {
                        Text("${pool.tokenA.symbol} / ${pool.tokenB.symbol}", fontWeight = FontWeight.Bold, color = TextPrimary)
                        Text("24h Vol: $${"%,.0f".format(pool.volume24h)}", style = MaterialTheme.typography.labelSmall, color = TextSecondary)
                    }

                    Column(horizontalAlignment = Alignment.End) {
                        Text("TVL: $${"%,.0f".format(pool.tvlUsd)}", fontWeight = FontWeight.Bold, color = BnbGold)
                        Text("${"%.1f".format(pool.feeAprPercent)}% APR", style = MaterialTheme.typography.labelSmall, color = CryptoGreen)
                    }
                }
            }
        }
    }
}

@Composable
fun AdminDashboardScreen(
    stats: DexProtocolStats,
    tokens: List<Token>,
    connectedWallet: String?,
    isOwnerConnected: Boolean,
    onConnectWallet: (String) -> Unit,
    onUpdateListingFee: (Double) -> Unit,
    onUpdateSwapFeePercent: (Double) -> Unit = {},
    onUpdateBridgeFeePercent: (Double) -> Unit = {},
    onUpdateFeeReceiver: (String) -> Unit,
    onToggleEmergencyPause: () -> Unit,
    onToggleTokenVerification: (String) -> Unit
) {
    val clipboardManager = LocalClipboardManager.current
    var showFeeDialog by remember { mutableStateOf(false) }
    var showSwapFeeDialog by remember { mutableStateOf(false) }
    var showBridgeFeeDialog by remember { mutableStateOf(false) }
    var showReceiverDialog by remember { mutableStateOf(false) }
    var newFeeStr by remember(stats.officialListingFeeUsdt) { mutableStateOf("${stats.officialListingFeeUsdt}") }
    var newSwapFeeStr by remember(stats.officialSwapFeePercent) { mutableStateOf("${stats.officialSwapFeePercent}") }
    var newBridgeFeeStr by remember(stats.officialBridgeFeePercent) { mutableStateOf("${stats.officialBridgeFeePercent}") }
    var newReceiverStr by remember(stats.officialFeeReceiverWallet) { mutableStateOf(stats.officialFeeReceiverWallet) }

    // Owner Watch-Only controls state
    var watchOnlyAddress by remember { mutableStateOf("") }
    var watchOnlyError by remember { mutableStateOf<String?>(null) }

    if (!isOwnerConnected) {
        Box(
            modifier = Modifier
                .fillMaxSize()
                .background(DarkBackground)
                .padding(16.dp),
            contentAlignment = Alignment.Center
        ) {
            Card(
                shape = RoundedCornerShape(18.dp),
                colors = CardDefaults.cardColors(containerColor = DarkSurfaceElevated),
                border = androidx.compose.foundation.BorderStroke(1.dp, BnbGold.copy(alpha = 0.6f)),
                modifier = Modifier
                    .fillMaxWidth()
                    .widthIn(max = 460.dp)
                    .testTag("admin_owner_required_card")
            ) {
                Column(
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(20.dp),
                    verticalArrangement = Arrangement.spacedBy(10.dp),
                    horizontalAlignment = Alignment.CenterHorizontally
                ) {
                    Icon(Icons.Default.AdminPanelSettings, contentDescription = "Owner Required", tint = BnbGold, modifier = Modifier.size(36.dp))
                    Text(
                        text = "Owner Wallet Required",
                        style = MaterialTheme.typography.titleMedium,
                        fontWeight = FontWeight.Bold,
                        color = TextPrimary
                    )
                    Text(
                        text = "Connect the official DEX Owner Wallet to access Admin controls.",
                        style = MaterialTheme.typography.bodySmall,
                        color = TextSecondary
                    )
                }
            }
        }
        return
    }

    LazyColumn(
        modifier = Modifier
            .fillMaxSize()
            .background(DarkBackground)
            .padding(horizontal = 16.dp),
        verticalArrangement = Arrangement.spacedBy(16.dp),
        contentPadding = PaddingValues(vertical = 16.dp)
    ) {
        item {
            Row(
                modifier = Modifier.fillMaxWidth(),
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.SpaceBetween
            ) {
                Row(
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(8.dp),
                    modifier = Modifier.weight(1f)
                ) {
                    Icon(Icons.Default.AdminPanelSettings, contentDescription = null, tint = BnbGold)
                    Text("DEX Admin Dashboard", style = MaterialTheme.typography.titleLarge, fontWeight = FontWeight.Bold, color = TextPrimary)
                }
                Surface(
                    shape = RoundedCornerShape(10.dp),
                    color = CryptoGreenBg,
                    border = androidx.compose.foundation.BorderStroke(1.dp, CryptoGreen.copy(alpha = 0.5f)),
                    modifier = Modifier.testTag("admin_owner_badge")
                ) {
                    Row(
                        modifier = Modifier.padding(horizontal = 10.dp, vertical = 6.dp),
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.spacedBy(4.dp)
                    ) {
                        Icon(Icons.Default.VerifiedUser, contentDescription = "Owner Connected", tint = CryptoGreen, modifier = Modifier.size(14.dp))
                        Text("Owner Wallet", fontSize = 11.sp, fontWeight = FontWeight.Bold, color = CryptoGreen)
                    }
                }
            }
            Text("Owner controls for listing fee parameters, contract safety, wallet access, and token verification.", style = MaterialTheme.typography.bodySmall, color = TextSecondary)
        }

        // DEX Owner Identity & WalletConnect Project ID Card
        item {
            Card(
                shape = RoundedCornerShape(16.dp),
                colors = CardDefaults.cardColors(containerColor = DarkSurfaceElevated),
                border = androidx.compose.foundation.BorderStroke(1.dp, BnbGold),
                modifier = Modifier.fillMaxWidth()
            ) {
                Column(modifier = Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.SpaceBetween
                    ) {
                        Text("Official DEX Owner & Fee Receiver", style = MaterialTheme.typography.titleSmall, fontWeight = FontWeight.Bold, color = TextPrimary)
                        Surface(shape = RoundedCornerShape(6.dp), color = BnbGold.copy(alpha = 0.2f)) {
                            Text("Authorized", style = MaterialTheme.typography.labelSmall, color = BnbGold, fontWeight = FontWeight.Bold, modifier = Modifier.padding(horizontal = 6.dp, vertical = 2.dp))
                        }
                    }

                    Surface(
                        shape = RoundedCornerShape(10.dp),
                        color = DarkSurface,
                        border = androidx.compose.foundation.BorderStroke(1.dp, DarkSurfaceBorder),
                        modifier = Modifier.fillMaxWidth()
                    ) {
                        Row(
                            modifier = Modifier
                                .fillMaxWidth()
                                .padding(12.dp),
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.SpaceBetween
                        ) {
                            Text(
                                text = stats.officialFeeReceiverWallet,
                                style = MaterialTheme.typography.bodyMedium,
                                fontWeight = FontWeight.Bold,
                                color = NeonCyan,
                                maxLines = 1,
                                modifier = Modifier.weight(1f)
                            )
                            IconButton(
                                onClick = { clipboardManager.setText(AnnotatedString(stats.officialFeeReceiverWallet)) },
                                modifier = Modifier.minimumInteractiveComponentSize()
                            ) {
                                Icon(Icons.Default.ContentCopy, contentDescription = "Copy", tint = NeonCyan, modifier = Modifier.size(18.dp))
                            }
                        }
                    }

                    Text(
                        text = "Notice: All automated permissionless listing fees are sent directly to this address via smart contract event HimexSwapListingFee.TokenListed.",
                        style = MaterialTheme.typography.labelSmall,
                        color = TextSecondary
                    )

                    HorizontalDivider(color = DarkSurfaceBorder)

                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.SpaceBetween
                    ) {
                        Column(modifier = Modifier.weight(1f)) {
                            Text("WalletConnect Project ID", style = MaterialTheme.typography.labelSmall, color = TextSecondary)
                            Text(
                                text = com.example.data.repository.DexRepository.WALLETCONNECT_PROJECT_ID,
                                style = MaterialTheme.typography.bodySmall,
                                fontWeight = FontWeight.Bold,
                                color = CryptoGreen,
                                maxLines = 1
                            )
                        }
                        IconButton(
                            onClick = {
                                clipboardManager.setText(AnnotatedString(com.example.data.repository.DexRepository.WALLETCONNECT_PROJECT_ID))
                            },
                            modifier = Modifier.minimumInteractiveComponentSize()
                        ) {
                            Icon(Icons.Default.ContentCopy, contentDescription = "Copy WalletConnect Project ID", tint = CryptoGreen, modifier = Modifier.size(18.dp))
                        }
                    }

                    HorizontalDivider(color = DarkSurfaceBorder)

                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.SpaceBetween
                    ) {
                        Column(modifier = Modifier.weight(1f)) {
                            Text("HIMEX Swap Factory (Deployed)", style = MaterialTheme.typography.labelSmall, color = TextSecondary)
                            Text(
                                text = stats.officialFactoryAddress,
                                style = MaterialTheme.typography.bodySmall,
                                fontWeight = FontWeight.Bold,
                                color = BnbGold,
                                maxLines = 1
                            )
                        }
                        IconButton(
                            onClick = { clipboardManager.setText(AnnotatedString(stats.officialFactoryAddress)) },
                            modifier = Modifier.minimumInteractiveComponentSize()
                        ) {
                            Icon(Icons.Default.ContentCopy, contentDescription = "Copy Factory Address", tint = BnbGold, modifier = Modifier.size(18.dp))
                        }
                    }

                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.SpaceBetween
                    ) {
                        Column(modifier = Modifier.weight(1f)) {
                            Text("HIMEX Swap Pool (Deployed)", style = MaterialTheme.typography.labelSmall, color = TextSecondary)
                            Text(
                                text = stats.officialPoolAddress.ifBlank { "Auto-created on Add Liquidity" },
                                style = MaterialTheme.typography.bodySmall,
                                fontWeight = FontWeight.Bold,
                                color = NeonCyan,
                                maxLines = 1
                            )
                        }
                        if (stats.officialPoolAddress.isNotBlank()) {
                            IconButton(
                                onClick = { clipboardManager.setText(AnnotatedString(stats.officialPoolAddress)) },
                                modifier = Modifier.minimumInteractiveComponentSize()
                            ) {
                                Icon(Icons.Default.ContentCopy, contentDescription = "Copy Pool Address", tint = NeonCyan, modifier = Modifier.size(18.dp))
                            }
                        }
                    }

                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.SpaceBetween
                    ) {
                        Column(modifier = Modifier.weight(1f)) {
                            Text("HIMEX Swap Router (Deployed)", style = MaterialTheme.typography.labelSmall, color = TextSecondary)
                            Text(
                                text = stats.officialRouterAddress,
                                style = MaterialTheme.typography.bodySmall,
                                fontWeight = FontWeight.Bold,
                                color = CryptoGreen,
                                maxLines = 1
                            )
                        }
                        IconButton(
                            onClick = { clipboardManager.setText(AnnotatedString(stats.officialRouterAddress)) },
                            modifier = Modifier.minimumInteractiveComponentSize()
                        ) {
                            Icon(Icons.Default.ContentCopy, contentDescription = "Copy Router Address", tint = CryptoGreen, modifier = Modifier.size(18.dp))
                        }
                    }

                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.SpaceBetween
                    ) {
                        Column(modifier = Modifier.weight(1f)) {
                            Text("HIMEX Bridge Vault (HIMEX Smart Chain)", style = MaterialTheme.typography.labelSmall, color = TextSecondary)
                            Text(
                                text = stats.officialBridgeVaultAddress,
                                style = MaterialTheme.typography.bodySmall,
                                fontWeight = FontWeight.Bold,
                                color = BnbGold,
                                maxLines = 1
                            )
                        }
                        IconButton(
                            onClick = { clipboardManager.setText(AnnotatedString(stats.officialBridgeVaultAddress)) },
                            modifier = Modifier.minimumInteractiveComponentSize()
                        ) {
                            Icon(Icons.Default.ContentCopy, contentDescription = "Copy HimexSwapBridgeVault Address", tint = BnbGold, modifier = Modifier.size(18.dp))
                        }
                    }

                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.SpaceBetween
                    ) {
                        Column(modifier = Modifier.weight(1f)) {
                            Text("HIMEX Listing Fee Contract", style = MaterialTheme.typography.labelSmall, color = TextSecondary)
                            Text(
                                text = stats.officialListingFeeAddress,
                                style = MaterialTheme.typography.bodySmall,
                                fontWeight = FontWeight.Bold,
                                color = TextPrimary,
                                maxLines = 1
                            )
                        }
                        IconButton(
                            onClick = { clipboardManager.setText(AnnotatedString(stats.officialListingFeeAddress)) },
                            modifier = Modifier.minimumInteractiveComponentSize()
                        ) {
                            Icon(Icons.Default.ContentCopy, contentDescription = "Copy ListingFee Address", tint = TextPrimary, modifier = Modifier.size(18.dp))
                        }
                    }

                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.SpaceBetween
                    ) {
                        Column(modifier = Modifier.weight(1f)) {
                            Text("HIMEX Fee Manager Contract", style = MaterialTheme.typography.labelSmall, color = TextSecondary)
                            Text(
                                text = stats.officialFeeManagerAddress,
                                style = MaterialTheme.typography.bodySmall,
                                fontWeight = FontWeight.Bold,
                                color = NeonCyan,
                                maxLines = 1
                            )
                        }
                        IconButton(
                            onClick = { clipboardManager.setText(AnnotatedString(stats.officialFeeManagerAddress)) },
                            modifier = Modifier.minimumInteractiveComponentSize()
                        ) {
                            Icon(Icons.Default.ContentCopy, contentDescription = "Copy FeeManager Address", tint = NeonCyan, modifier = Modifier.size(18.dp))
                        }
                    }
                }
            }
        }

        // Moved Admin Wallet & Watch-Only Controls Card
        item {
            Card(
                shape = RoundedCornerShape(16.dp),
                colors = CardDefaults.cardColors(containerColor = DarkSurfaceElevated),
                border = androidx.compose.foundation.BorderStroke(1.dp, CryptoGreen.copy(alpha = 0.55f)),
                modifier = Modifier.fillMaxWidth()
            ) {
                Column(modifier = Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) {
                    Text("Admin Wallet & Watch-Only Controls", style = MaterialTheme.typography.titleSmall, fontWeight = FontWeight.Bold, color = TextPrimary)
                    if (!connectedWallet.isNullOrBlank()) {
                        Text(
                            text = "Active Session Wallet: $connectedWallet",
                            style = MaterialTheme.typography.labelSmall,
                            color = NeonCyan
                        )
                    }

                    // App Owner Wallet Option (0 Listing Fee)
                    Surface(
                        onClick = { onConnectWallet("0x3f48248FFE235a5205d1D781fB6c852c71fc1556") },
                        shape = RoundedCornerShape(12.dp),
                        color = CryptoGreenBg,
                        border = androidx.compose.foundation.BorderStroke(1.dp, CryptoGreen.copy(alpha = 0.6f)),
                        modifier = Modifier
                            .fillMaxWidth()
                            .testTag("owner_wallet_button")
                    ) {
                        Row(
                            modifier = Modifier.padding(12.dp),
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.spacedBy(12.dp)
                        ) {
                            Box(
                                modifier = Modifier
                                    .size(34.dp)
                                    .clip(CircleShape)
                                    .background(CryptoGreen),
                                contentAlignment = Alignment.Center
                            ) {
                                Icon(Icons.Default.VerifiedUser, contentDescription = "Owner", tint = Color.Black, modifier = Modifier.size(18.dp))
                            }
                            Column {
                                Text("App Owner Wallet (0 Fee)", fontWeight = FontWeight.Bold, color = CryptoGreen, fontSize = 13.sp)
                                Text("0x3f48...1556 • Free Token Listing", style = MaterialTheme.typography.labelSmall, color = TextSecondary)
                            }
                        }
                    }

                    // Watch-Only / Paste 0x EVM Address
                    OutlinedTextField(
                        value = watchOnlyAddress,
                        onValueChange = {
                            watchOnlyAddress = it
                            watchOnlyError = null
                        },
                        label = { Text("Watch-Only / Paste 0x EVM Address") },
                        placeholder = { Text("0x...") },
                        singleLine = true,
                        isError = watchOnlyError != null,
                        colors = OutlinedTextFieldDefaults.colors(
                            focusedBorderColor = BnbGold,
                            unfocusedBorderColor = DarkSurfaceBorder,
                            focusedTextColor = TextPrimary,
                            unfocusedTextColor = TextPrimary
                        ),
                        modifier = Modifier
                            .fillMaxWidth()
                            .testTag("wallet_address_input")
                    )

                    if (watchOnlyError != null) {
                        Text(
                            text = watchOnlyError!!,
                            style = MaterialTheme.typography.labelSmall,
                            color = CryptoRed
                        )
                    }

                    Button(
                        onClick = {
                            val clean = watchOnlyAddress.trim()
                            val isValidEvm = clean.startsWith("0x") && clean.length == 42 &&
                                clean.drop(2).all { it.isDigit() || it.lowercaseChar() in 'a'..'f' }
                            if (isValidEvm) {
                                onConnectWallet(clean)
                            } else {
                                watchOnlyError = "Enter a valid 42-char 0x EVM wallet address."
                            }
                        },
                        colors = ButtonDefaults.buttonColors(containerColor = BnbGold, contentColor = Color.Black),
                        shape = RoundedCornerShape(10.dp),
                        modifier = Modifier
                            .fillMaxWidth()
                            .heightIn(min = 48.dp)
                            .testTag("connect_custom_wallet_button")
                    ) {
                        Text("Connect & Sync Live Balance", fontWeight = FontWeight.Bold)
                    }
                }
            }
        }

        // Configurable Parameters Card
        item {
            Card(
                shape = RoundedCornerShape(16.dp),
                colors = CardDefaults.cardColors(containerColor = DarkSurfaceElevated),
                border = androidx.compose.foundation.BorderStroke(1.dp, DarkSurfaceBorder),
                modifier = Modifier.fillMaxWidth()
            ) {
                Column(modifier = Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) {
                    Text("Protocol Parameters", style = MaterialTheme.typography.titleSmall, fontWeight = FontWeight.Bold, color = TextPrimary)

                    // Listing fee setting
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.SpaceBetween
                    ) {
                        Column {
                            Text("Current Listing Fee", style = MaterialTheme.typography.labelSmall, color = TextSecondary)
                            Text("${stats.officialListingFeeUsdt} USDT", fontWeight = FontWeight.Bold, color = BnbGold, fontSize = 18.sp)
                        }
                        OutlinedButton(
                            onClick = {
                                newFeeStr = "${stats.officialListingFeeUsdt}"
                                showFeeDialog = true
                            },
                            shape = RoundedCornerShape(8.dp),
                            colors = ButtonDefaults.outlinedButtonColors(contentColor = BnbGold),
                            modifier = Modifier.testTag("admin_change_fee_button")
                        ) {
                            Text("Change Fee")
                        }
                    }

                    HorizontalDivider(color = DarkSurfaceBorder)

                    // Swap Fee setting
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.SpaceBetween
                    ) {
                        Column {
                            Text("Default Swap Fee (Max 1.00%)", style = MaterialTheme.typography.labelSmall, color = TextSecondary)
                            Text("${"%.2f".format(stats.officialSwapFeePercent)}%", fontWeight = FontWeight.Bold, color = NeonCyan, fontSize = 18.sp)
                        }
                        OutlinedButton(
                            onClick = {
                                newSwapFeeStr = "${stats.officialSwapFeePercent}"
                                showSwapFeeDialog = true
                            },
                            shape = RoundedCornerShape(8.dp),
                            colors = ButtonDefaults.outlinedButtonColors(contentColor = NeonCyan),
                            modifier = Modifier.testTag("admin_change_swap_fee_button")
                        ) {
                            Text("Edit Swap Fee")
                        }
                    }

                    HorizontalDivider(color = DarkSurfaceBorder)

                    // Bridge Fee setting
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.SpaceBetween
                    ) {
                        Column {
                            Text("Cross-Chain Bridge Fee (Max 5.00%)", style = MaterialTheme.typography.labelSmall, color = TextSecondary)
                            Text("${"%.2f".format(stats.officialBridgeFeePercent)}%", fontWeight = FontWeight.Bold, color = CryptoGreen, fontSize = 18.sp)
                        }
                        OutlinedButton(
                            onClick = {
                                newBridgeFeeStr = "${stats.officialBridgeFeePercent}"
                                showBridgeFeeDialog = true
                            },
                            shape = RoundedCornerShape(8.dp),
                            colors = ButtonDefaults.outlinedButtonColors(contentColor = CryptoGreen),
                            modifier = Modifier.testTag("admin_change_bridge_fee_button")
                        ) {
                            Text("Edit Bridge Fee")
                        }
                    }

                    HorizontalDivider(color = DarkSurfaceBorder)

                    // Change Fee Receiver
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.SpaceBetween
                    ) {
                        Column(modifier = Modifier.weight(1f)) {
                            Text("Fee Receiver Address", style = MaterialTheme.typography.labelSmall, color = TextSecondary)
                            Text("${stats.officialFeeReceiverWallet.take(8)}...${stats.officialFeeReceiverWallet.takeLast(6)}", fontWeight = FontWeight.Bold, color = TextPrimary)
                        }
                        OutlinedButton(
                            onClick = {
                                newReceiverStr = stats.officialFeeReceiverWallet
                                showReceiverDialog = true
                            },
                            shape = RoundedCornerShape(8.dp),
                            colors = ButtonDefaults.outlinedButtonColors(contentColor = NeonCyan)
                        ) {
                            Text("Change Receiver")
                        }
                    }

                    HorizontalDivider(color = DarkSurfaceBorder)

                    // Emergency Pause
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.SpaceBetween
                    ) {
                        Column {
                            Text("Emergency Pause Switch", style = MaterialTheme.typography.labelSmall, color = TextSecondary)
                            Text(
                                text = if (stats.isEmergencyPaused) "CONTRACTS PAUSED" else "SYSTEM ACTIVE",
                                fontWeight = FontWeight.Bold,
                                color = if (stats.isEmergencyPaused) CryptoRed else CryptoGreen
                            )
                        }
                        Switch(
                            checked = stats.isEmergencyPaused,
                            onCheckedChange = { onToggleEmergencyPause() },
                            colors = SwitchDefaults.colors(
                                checkedThumbColor = CryptoRed,
                                checkedTrackColor = CryptoRedBg,
                                uncheckedThumbColor = CryptoGreen,
                                uncheckedTrackColor = DarkSurface
                            ),
                            modifier = Modifier.testTag("admin_pause_switch")
                        )
                    }
                }
            }
        }

        // Manage Token Verification Badges
        item {
            Text("Token Verification Manager", style = MaterialTheme.typography.titleMedium, fontWeight = FontWeight.Bold, color = TextPrimary)
        }

        items(tokens) { token ->
            Card(
                shape = RoundedCornerShape(12.dp),
                colors = CardDefaults.cardColors(containerColor = DarkSurfaceElevated),
                border = androidx.compose.foundation.BorderStroke(1.dp, DarkSurfaceBorder),
                modifier = Modifier.fillMaxWidth()
            ) {
                Row(
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(12.dp),
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.SpaceBetween
                ) {
                    Column {
                        Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                            Text(token.symbol, fontWeight = FontWeight.Bold, color = TextPrimary)
                            Text(token.name, style = MaterialTheme.typography.labelSmall, color = TextSecondary)
                        }
                        Text("${token.address.take(8)}...${token.address.takeLast(6)}", style = MaterialTheme.typography.labelSmall, color = TextTertiary)
                    }

                    OutlinedButton(
                        onClick = { onToggleTokenVerification(token.address) },
                        shape = RoundedCornerShape(8.dp),
                        colors = ButtonDefaults.outlinedButtonColors(
                            contentColor = if (token.isVerified) CryptoRed else CryptoGreen
                        )
                    ) {
                        Text(if (token.isVerified) "Unverify" else "Verify", fontSize = 12.sp)
                    }
                }
            }
        }
    }

    if (showFeeDialog) {
        AlertDialog(
            onDismissRequest = { showFeeDialog = false },
            containerColor = DarkSurface,
            title = { Text("Update Listing Fee", color = TextPrimary, fontWeight = FontWeight.Bold) },
            text = {
                Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                    Text("Enter new fee in USDT required to list a token on HIMEX Swap:", style = MaterialTheme.typography.bodySmall, color = TextSecondary)
                    OutlinedTextField(
                        value = newFeeStr,
                        onValueChange = { newFeeStr = it },
                        keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Decimal),
                        singleLine = true,
                        colors = OutlinedTextFieldDefaults.colors(
                            focusedBorderColor = BnbGold,
                            unfocusedBorderColor = DarkSurfaceBorder,
                            focusedTextColor = TextPrimary,
                            unfocusedTextColor = TextPrimary
                        ),
                        modifier = Modifier.fillMaxWidth()
                    )
                }
            },
            confirmButton = {
                Button(
                    onClick = {
                        val fee = newFeeStr.toDoubleOrNull()
                        if (fee != null && fee >= 0.0) {
                            onUpdateListingFee(fee)
                        }
                        showFeeDialog = false
                    },
                    colors = ButtonDefaults.buttonColors(containerColor = BnbGold, contentColor = Color.Black)
                ) {
                    Text("Save Fee", fontWeight = FontWeight.Bold)
                }
            },
            dismissButton = {
                TextButton(onClick = { showFeeDialog = false }) { Text("Cancel", color = TextSecondary) }
            }
        )
    }

    if (showReceiverDialog) {
        AlertDialog(
            onDismissRequest = { showReceiverDialog = false },
            containerColor = DarkSurface,
            title = { Text("Update Fee Receiver Wallet", color = TextPrimary, fontWeight = FontWeight.Bold) },
            text = {
                Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                    Text("Enter new 0x wallet address to receive 100% of listing fees:", style = MaterialTheme.typography.bodySmall, color = TextSecondary)
                    OutlinedTextField(
                        value = newReceiverStr,
                        onValueChange = { newReceiverStr = it },
                        singleLine = true,
                        colors = OutlinedTextFieldDefaults.colors(
                            focusedBorderColor = BnbGold,
                            unfocusedBorderColor = DarkSurfaceBorder,
                            focusedTextColor = TextPrimary,
                            unfocusedTextColor = TextPrimary
                        ),
                        modifier = Modifier.fillMaxWidth()
                    )
                }
            },
            confirmButton = {
                Button(
                    onClick = {
                        if (newReceiverStr.startsWith("0x") && newReceiverStr.length == 42) {
                            onUpdateFeeReceiver(newReceiverStr.trim())
                        }
                        showReceiverDialog = false
                    },
                    colors = ButtonDefaults.buttonColors(containerColor = NeonCyan, contentColor = Color.Black)
                ) {
                    Text("Save Receiver", fontWeight = FontWeight.Bold)
                }
            },
            dismissButton = {
                TextButton(onClick = { showReceiverDialog = false }) { Text("Cancel", color = TextSecondary) }
            }
        )
    }

    if (showSwapFeeDialog) {
        AlertDialog(
            onDismissRequest = { showSwapFeeDialog = false },
            containerColor = DarkSurface,
            title = { Text("Update Protocol Swap Fee (%)", color = TextPrimary, fontWeight = FontWeight.Bold) },
            text = {
                Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                    Text("Enter default swap fee percentage (0.00% to 1.00%):", style = MaterialTheme.typography.bodySmall, color = TextSecondary)
                    OutlinedTextField(
                        value = newSwapFeeStr,
                        onValueChange = { newSwapFeeStr = it },
                        keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Decimal),
                        singleLine = true,
                        colors = OutlinedTextFieldDefaults.colors(
                            focusedBorderColor = NeonCyan,
                            unfocusedBorderColor = DarkSurfaceBorder,
                            focusedTextColor = TextPrimary,
                            unfocusedTextColor = TextPrimary
                        ),
                        modifier = Modifier.fillMaxWidth()
                    )
                }
            },
            confirmButton = {
                Button(
                    onClick = {
                        val fee = newSwapFeeStr.toDoubleOrNull()
                        if (fee != null && fee in 0.0..1.0) {
                            onUpdateSwapFeePercent(fee)
                        }
                        showSwapFeeDialog = false
                    },
                    colors = ButtonDefaults.buttonColors(containerColor = NeonCyan, contentColor = Color.Black)
                ) {
                    Text("Save Swap Fee", fontWeight = FontWeight.Bold)
                }
            },
            dismissButton = {
                TextButton(onClick = { showSwapFeeDialog = false }) { Text("Cancel", color = TextSecondary) }
            }
        )
    }

    if (showBridgeFeeDialog) {
        AlertDialog(
            onDismissRequest = { showBridgeFeeDialog = false },
            containerColor = DarkSurface,
            title = { Text("Update Bridge Fee (%)", color = TextPrimary, fontWeight = FontWeight.Bold) },
            text = {
                Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                    Text("Enter cross-chain bridge fee percentage (0.00% to 5.00%):", style = MaterialTheme.typography.bodySmall, color = TextSecondary)
                    OutlinedTextField(
                        value = newBridgeFeeStr,
                        onValueChange = { newBridgeFeeStr = it },
                        keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Decimal),
                        singleLine = true,
                        colors = OutlinedTextFieldDefaults.colors(
                            focusedBorderColor = CryptoGreen,
                            unfocusedBorderColor = DarkSurfaceBorder,
                            focusedTextColor = TextPrimary,
                            unfocusedTextColor = TextPrimary
                        ),
                        modifier = Modifier.fillMaxWidth()
                    )
                }
            },
            confirmButton = {
                Button(
                    onClick = {
                        val fee = newBridgeFeeStr.toDoubleOrNull()
                        if (fee != null && fee in 0.0..5.0) {
                            onUpdateBridgeFeePercent(fee)
                        }
                        showBridgeFeeDialog = false
                    },
                    colors = ButtonDefaults.buttonColors(containerColor = CryptoGreen, contentColor = Color.Black)
                ) {
                    Text("Save Bridge Fee", fontWeight = FontWeight.Bold)
                }
            },
            dismissButton = {
                TextButton(onClick = { showBridgeFeeDialog = false }) { Text("Cancel", color = TextSecondary) }
            }
        )
    }
}
