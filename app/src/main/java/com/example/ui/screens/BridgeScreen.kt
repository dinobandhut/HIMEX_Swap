package com.example.ui.screens

import android.content.Intent
import android.net.Uri
import android.widget.Toast
import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.KeyboardType
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.example.data.model.BlockchainNetwork
import com.example.data.model.BridgeChainToken
import com.example.data.model.SupportedBridgeTokensByChain
import com.example.data.model.SupportedNetworks
import com.example.ui.theme.*
import com.example.ui.viewmodel.BridgeUiState

@Composable
fun BridgeScreen(
    bridgeState: BridgeUiState,
    connectedWallet: String?,
    onSelectSourceNetwork: (BlockchainNetwork) -> Unit,
    onSelectDestNetwork: (BlockchainNetwork) -> Unit,
    onSelectSourceToken: (BridgeChainToken) -> Unit,
    onSelectDestToken: (BridgeChainToken) -> Unit,
    onAmountInChange: (String) -> Unit,
    onRecipientChange: (String) -> Unit,
    onSourceTxHashChange: (String) -> Unit,
    onFlipNetworks: () -> Unit,
    onOpenWalletModal: () -> Unit,
    onGetWebBridgeUrl: (String) -> String,
    onGetNativeSendUrl: (String) -> String?,
    onSubmitSourceTxHash: () -> Unit,
    onRefreshTransfers: () -> Unit,
    onRefreshSingleTransfer: (String) -> Unit,
    onLaunchInAppBridge: () -> Unit = {}
) {
    val context = LocalContext.current
    var showSourceNetMenu by remember { mutableStateOf(false) }
    var showDestNetMenu by remember { mutableStateOf(false) }
    var showSourceTokMenu by remember { mutableStateOf(false) }
    var showDestTokMenu by remember { mutableStateOf(false) }

    val openUriSafely: (String) -> Unit = { url ->
        runCatching {
            val intent = Intent(Intent.ACTION_VIEW, Uri.parse(url)).apply {
                addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
            }
            context.startActivity(intent)
        }.onFailure {
            Toast.makeText(context, "Wallet app not found on device. Opening Web DEX Bridge...", Toast.LENGTH_SHORT).show()
            onLaunchInAppBridge()
        }
    }

    LaunchedEffect(Unit) {
        onRefreshTransfers()
    }

    LazyColumn(
        modifier = Modifier
            .fillMaxSize()
            .padding(16.dp),
        verticalArrangement = Arrangement.spacedBy(14.dp)
    ) {
        item {
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                Column(modifier = Modifier.weight(1f)) {
                    Text(
                        text = "Cross-Chain Bridge & Swap",
                        style = MaterialTheme.typography.titleLarge,
                        fontWeight = FontWeight.Black,
                        color = TextPrimary
                    )
                    Text(
                        text = "Transfer & convert tokens across HIMEX, BSC, ETH, POL & CORE",
                        style = MaterialTheme.typography.bodySmall,
                        color = TextSecondary
                    )
                }
                Surface(
                    shape = RoundedCornerShape(8.dp),
                    color = if (bridgeState.autoRelayerEnabled) CryptoGreenBg else DarkSurfaceElevated,
                    border = BorderStroke(1.dp, if (bridgeState.autoRelayerEnabled) CryptoGreen else NeonCyan)
                ) {
                    Text(
                        text = if (bridgeState.autoRelayerEnabled) "Auto-Relayer" else "RPC Verified",
                        fontSize = 10.sp,
                        fontWeight = FontWeight.Bold,
                        color = if (bridgeState.autoRelayerEnabled) CryptoGreen else NeonCyan,
                        modifier = Modifier.padding(horizontal = 8.dp, vertical = 4.dp)
                    )
                }
            }
        }

        item {
            Card(
                shape = RoundedCornerShape(18.dp),
                colors = CardDefaults.cardColors(containerColor = DarkSurface),
                border = BorderStroke(1.dp, DarkSurfaceBorder),
                modifier = Modifier.fillMaxWidth()
            ) {
                Column(
                    modifier = Modifier.padding(16.dp),
                    verticalArrangement = Arrangement.spacedBy(12.dp)
                ) {
                    // FROM NETWORK & TOKEN
                    Surface(
                        shape = RoundedCornerShape(14.dp),
                        color = DarkSurfaceElevated,
                        border = BorderStroke(1.dp, DarkSurfaceBorder),
                        modifier = Modifier.fillMaxWidth()
                    ) {
                        Column(
                            modifier = Modifier.padding(12.dp),
                            verticalArrangement = Arrangement.spacedBy(8.dp)
                        ) {
                            Row(
                                modifier = Modifier.fillMaxWidth(),
                                horizontalArrangement = Arrangement.SpaceBetween
                            ) {
                                Text("From Blockchain", style = MaterialTheme.typography.labelSmall, color = TextSecondary)
                                Text("Chain ID: ${bridgeState.sourceNetwork.chainId}", style = MaterialTheme.typography.labelSmall, color = BnbGold)
                            }
                            Row(
                                modifier = Modifier.fillMaxWidth(),
                                horizontalArrangement = Arrangement.spacedBy(8.dp)
                            ) {
                                Box(modifier = Modifier.weight(1.2f)) {
                                    OutlinedButton(
                                        onClick = { showSourceNetMenu = true },
                                        shape = RoundedCornerShape(10.dp),
                                        modifier = Modifier
                                            .fillMaxWidth()
                                            .minimumInteractiveComponentSize()
                                            .testTag("bridge_source_network_btn")
                                    ) {
                                        Text(
                                            text = bridgeState.sourceNetwork.name,
                                            color = BnbGold,
                                            maxLines = 1,
                                            fontSize = 12.sp,
                                            modifier = Modifier.weight(1f)
                                        )
                                        Icon(Icons.Default.ArrowDropDown, contentDescription = "Select Source Network", tint = BnbGold)
                                    }
                                    DropdownMenu(
                                        expanded = showSourceNetMenu,
                                        onDismissRequest = { showSourceNetMenu = false }
                                    ) {
                                        SupportedNetworks.forEach { net ->
                                            DropdownMenuItem(
                                                text = { Text("${net.name} (${net.chainId})") },
                                                onClick = {
                                                    onSelectSourceNetwork(net)
                                                    showSourceNetMenu = false
                                                }
                                            )
                                        }
                                    }
                                }
                                Box(modifier = Modifier.weight(0.9f)) {
                                    OutlinedButton(
                                        onClick = { showSourceTokMenu = true },
                                        shape = RoundedCornerShape(10.dp),
                                        modifier = Modifier
                                            .fillMaxWidth()
                                            .minimumInteractiveComponentSize()
                                            .testTag("bridge_source_token_btn")
                                    ) {
                                        Text(
                                            text = bridgeState.sourceToken.symbol,
                                            color = TextPrimary,
                                            fontWeight = FontWeight.Bold,
                                            fontSize = 12.sp,
                                            modifier = Modifier.weight(1f)
                                        )
                                        Icon(Icons.Default.ArrowDropDown, contentDescription = "Select Source Token", tint = TextSecondary)
                                    }
                                    DropdownMenu(
                                        expanded = showSourceTokMenu,
                                        onDismissRequest = { showSourceTokMenu = false }
                                    ) {
                                        SupportedBridgeTokensByChain[bridgeState.sourceNetwork.id].orEmpty().forEach { tok ->
                                            DropdownMenuItem(
                                                text = { Text("${tok.symbol} — ${tok.name}") },
                                                onClick = {
                                                    onSelectSourceToken(tok)
                                                    showSourceTokMenu = false
                                                }
                                            )
                                        }
                                    }
                                }
                            }
                            OutlinedTextField(
                                value = bridgeState.amountIn,
                                onValueChange = onAmountInChange,
                                label = { Text("Amount (${bridgeState.sourceToken.symbol})") },
                                singleLine = true,
                                keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Decimal),
                                colors = OutlinedTextFieldDefaults.colors(
                                    focusedBorderColor = BnbGold,
                                    unfocusedBorderColor = DarkSurfaceBorder,
                                    focusedTextColor = TextPrimary,
                                    unfocusedTextColor = TextPrimary
                                ),
                                modifier = Modifier
                                    .fillMaxWidth()
                                    .testTag("bridge_amount_input")
                            )
                        }
                    }

                    // FLIP BUTTON
                    Box(modifier = Modifier.fillMaxWidth(), contentAlignment = Alignment.Center) {
                        IconButton(
                            onClick = onFlipNetworks,
                            modifier = Modifier
                                .size(48.dp)
                                .clip(CircleShape)
                                .background(DarkSurfaceElevated)
                                .testTag("bridge_flip_button")
                        ) {
                            Icon(Icons.Default.SwapVert, contentDescription = "Flip Bridge Chains", tint = NeonCyan)
                        }
                    }

                    // TO NETWORK & TOKEN
                    Surface(
                        shape = RoundedCornerShape(14.dp),
                        color = DarkSurfaceElevated,
                        border = BorderStroke(1.dp, CryptoGreen.copy(alpha = 0.4f)),
                        modifier = Modifier.fillMaxWidth()
                    ) {
                        Column(
                            modifier = Modifier.padding(12.dp),
                            verticalArrangement = Arrangement.spacedBy(8.dp)
                        ) {
                            Row(
                                modifier = Modifier.fillMaxWidth(),
                                horizontalArrangement = Arrangement.SpaceBetween
                            ) {
                                Text("To Blockchain", style = MaterialTheme.typography.labelSmall, color = CryptoGreen)
                                Text("Chain ID: ${bridgeState.destNetwork.chainId}", style = MaterialTheme.typography.labelSmall, color = CryptoGreen)
                            }
                            Row(
                                modifier = Modifier.fillMaxWidth(),
                                horizontalArrangement = Arrangement.spacedBy(8.dp)
                            ) {
                                Box(modifier = Modifier.weight(1.2f)) {
                                    OutlinedButton(
                                        onClick = { showDestNetMenu = true },
                                        shape = RoundedCornerShape(10.dp),
                                        modifier = Modifier
                                            .fillMaxWidth()
                                            .minimumInteractiveComponentSize()
                                            .testTag("bridge_dest_network_btn")
                                    ) {
                                        Text(
                                            text = bridgeState.destNetwork.name,
                                            color = CryptoGreen,
                                            maxLines = 1,
                                            fontSize = 12.sp,
                                            modifier = Modifier.weight(1f)
                                        )
                                        Icon(Icons.Default.ArrowDropDown, contentDescription = "Select Dest Network", tint = CryptoGreen)
                                    }
                                    DropdownMenu(
                                        expanded = showDestNetMenu,
                                        onDismissRequest = { showDestNetMenu = false }
                                    ) {
                                        SupportedNetworks.forEach { net ->
                                            DropdownMenuItem(
                                                text = { Text("${net.name} (${net.chainId})") },
                                                onClick = {
                                                    onSelectDestNetwork(net)
                                                    showDestNetMenu = false
                                                }
                                            )
                                        }
                                    }
                                }
                                Box(modifier = Modifier.weight(0.9f)) {
                                    OutlinedButton(
                                        onClick = { showDestTokMenu = true },
                                        shape = RoundedCornerShape(10.dp),
                                        modifier = Modifier
                                            .fillMaxWidth()
                                            .minimumInteractiveComponentSize()
                                            .testTag("bridge_dest_token_btn")
                                    ) {
                                        Text(
                                            text = bridgeState.destToken.symbol,
                                            color = CryptoGreen,
                                            fontWeight = FontWeight.Bold,
                                            fontSize = 12.sp,
                                            modifier = Modifier.weight(1f)
                                        )
                                        Icon(Icons.Default.ArrowDropDown, contentDescription = "Select Dest Token", tint = CryptoGreen)
                                    }
                                    DropdownMenu(
                                        expanded = showDestTokMenu,
                                        onDismissRequest = { showDestTokMenu = false }
                                    ) {
                                        SupportedBridgeTokensByChain[bridgeState.destNetwork.id].orEmpty().forEach { tok ->
                                            DropdownMenuItem(
                                                text = { Text("${tok.symbol} — ${tok.name}") },
                                                onClick = {
                                                    onSelectDestToken(tok)
                                                    showDestTokMenu = false
                                                }
                                            )
                                        }
                                    }
                                }
                            }

                            val estOutText = bridgeState.quote?.let {
                                String.format("%.6f %s", it.amountOut, it.destToken.symbol)
                            } ?: "0.00 ${bridgeState.destToken.symbol}"

                            Text(
                                text = "Estimated Receive: $estOutText",
                                style = MaterialTheme.typography.titleMedium,
                                fontWeight = FontWeight.Black,
                                color = CryptoGreen
                            )
                        }
                    }

                    // QUOTE SUMMARY
                    bridgeState.quote?.let { q ->
                        Surface(
                            shape = RoundedCornerShape(12.dp),
                            color = DarkSurfaceElevated,
                            modifier = Modifier.fillMaxWidth()
                        ) {
                            Column(
                                modifier = Modifier.padding(12.dp),
                                verticalArrangement = Arrangement.spacedBy(4.dp)
                            ) {
                                Text(
                                    text = String.format("Rate: 1 %s = %.4f %s", q.sourceToken.symbol, q.exchangeRate, q.destToken.symbol),
                                    style = MaterialTheme.typography.labelSmall,
                                    color = TextPrimary
                                )
                                Text(
                                    text = if (q.feePercent == 0.0) "Bridge Fee: 0.00 (Owner Exempt)"
                                    else String.format("Bridge Fee (%.2f%%): %.6f %s", q.feePercent, q.feeAmount, q.sourceToken.symbol),
                                    style = MaterialTheme.typography.labelSmall,
                                    color = BnbGold
                                )
                                Text(
                                    text = "Custody Vault: ${q.vaultAddress}",
                                    style = MaterialTheme.typography.labelSmall,
                                    color = NeonCyan,
                                    maxLines = 1
                                )
                            }
                        }
                    }

                    // RECIPIENT ADDRESS
                    OutlinedTextField(
                        value = bridgeState.recipientAddress,
                        onValueChange = onRecipientChange,
                        label = { Text("Destination Recipient (0x...)") },
                        placeholder = { Text(connectedWallet ?: "0x...") },
                        singleLine = true,
                        colors = OutlinedTextFieldDefaults.colors(
                            focusedBorderColor = NeonCyan,
                            unfocusedBorderColor = DarkSurfaceBorder,
                            focusedTextColor = TextPrimary,
                            unfocusedTextColor = TextPrimary
                        ),
                        modifier = Modifier
                            .fillMaxWidth()
                            .testTag("bridge_recipient_input")
                    )

                    // ACTION BUTTONS: LAUNCH IN METAMASK / TRUST OR DIRECT NATIVE DEPOSIT
                    if (connectedWallet.isNullOrBlank()) {
                        Button(
                            onClick = onOpenWalletModal,
                            colors = ButtonDefaults.buttonColors(containerColor = BnbGold, contentColor = Color.Black),
                            shape = RoundedCornerShape(12.dp),
                            modifier = Modifier
                                .fillMaxWidth()
                                .height(48.dp)
                                .testTag("bridge_connect_wallet_button")
                        ) {
                            Text("Connect Wallet to Bridge", fontWeight = FontWeight.ExtraBold)
                        }
                    } else {
                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            horizontalArrangement = Arrangement.spacedBy(8.dp)
                        ) {
                            Button(
                                onClick = { openUriSafely(onGetWebBridgeUrl("metamask")) },
                                colors = ButtonDefaults.buttonColors(containerColor = BnbGold, contentColor = Color.Black),
                                shape = RoundedCornerShape(12.dp),
                                contentPadding = PaddingValues(horizontal = 8.dp),
                                modifier = Modifier
                                    .weight(1f)
                                    .height(48.dp)
                                    .testTag("bridge_open_metamask_button")
                            ) {
                                Text("MetaMask", fontWeight = FontWeight.Bold, fontSize = 12.sp, maxLines = 1)
                            }
                            OutlinedButton(
                                onClick = { openUriSafely(onGetWebBridgeUrl("trust")) },
                                shape = RoundedCornerShape(12.dp),
                                border = BorderStroke(1.dp, NeonCyan),
                                contentPadding = PaddingValues(horizontal = 8.dp),
                                modifier = Modifier
                                    .weight(1f)
                                    .height(48.dp)
                                    .testTag("bridge_open_trust_button")
                            ) {
                                Text("Trust", color = NeonCyan, fontWeight = FontWeight.Bold, fontSize = 12.sp, maxLines = 1)
                            }
                            OutlinedButton(
                                onClick = onLaunchInAppBridge,
                                shape = RoundedCornerShape(12.dp),
                                border = BorderStroke(1.dp, CryptoGreen),
                                contentPadding = PaddingValues(horizontal = 8.dp),
                                modifier = Modifier
                                    .weight(1f)
                                    .height(48.dp)
                                    .testTag("bridge_open_webdex_button")
                            ) {
                                Text("Web DEX", color = CryptoGreen, fontWeight = FontWeight.Bold, fontSize = 12.sp, maxLines = 1)
                            }
                        }

                        if (bridgeState.sourceToken.isNative) {
                            OutlinedButton(
                                onClick = {
                                    onGetNativeSendUrl("metamask")?.let(openUriSafely)
                                },
                                shape = RoundedCornerShape(12.dp),
                                border = BorderStroke(1.dp, CryptoGreen),
                                modifier = Modifier
                                    .fillMaxWidth()
                                    .height(48.dp)
                                    .testTag("bridge_native_send_button")
                            ) {
                                Text("Quick Native ${bridgeState.sourceToken.symbol} Deposit to Vault", color = CryptoGreen, fontWeight = FontWeight.Bold, fontSize = 12.sp)
                            }
                        }
                    }

                    HorizontalDivider(color = DarkSurfaceBorder)

                    // SUBMIT SOURCE TX HASH FOR RPC VERIFICATION & RELAY
                    Text(
                        text = "Verify Source Tx & Auto-Relay",
                        style = MaterialTheme.typography.titleSmall,
                        fontWeight = FontWeight.Bold,
                        color = TextPrimary
                    )
                    OutlinedTextField(
                        value = bridgeState.sourceTxHash,
                        onValueChange = onSourceTxHashChange,
                        label = { Text("Source Deposit Tx Hash (0x...)") },
                        singleLine = true,
                        colors = OutlinedTextFieldDefaults.colors(
                            focusedBorderColor = BnbGold,
                            unfocusedBorderColor = DarkSurfaceBorder,
                            focusedTextColor = TextPrimary,
                            unfocusedTextColor = TextPrimary
                        ),
                        modifier = Modifier
                            .fillMaxWidth()
                            .testTag("bridge_txhash_input")
                    )
                    Button(
                        onClick = onSubmitSourceTxHash,
                        enabled = !bridgeState.isSubmitting,
                        colors = ButtonDefaults.buttonColors(containerColor = NeonCyan, contentColor = Color.Black),
                        shape = RoundedCornerShape(12.dp),
                        modifier = Modifier
                            .fillMaxWidth()
                            .height(48.dp)
                            .testTag("bridge_verify_submit_button")
                    ) {
                        if (bridgeState.isSubmitting) {
                            CircularProgressIndicator(modifier = Modifier.size(18.dp), color = Color.Black, strokeWidth = 2.dp)
                        } else {
                            Text("Verify Deposit & Release on Destination", fontWeight = FontWeight.ExtraBold)
                        }
                    }

                    bridgeState.statusMessage?.let {
                        Text(it, color = CryptoGreen, style = MaterialTheme.typography.bodySmall, fontWeight = FontWeight.Bold)
                    }
                    bridgeState.errorMessage?.let {
                        Text(it, color = CryptoRed, style = MaterialTheme.typography.bodySmall)
                    }
                }
            }
        }

        item {
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                Text("Recent Cross-Chain Transfers", style = MaterialTheme.typography.titleMedium, fontWeight = FontWeight.Bold, color = TextPrimary)
                IconButton(onClick = onRefreshTransfers, modifier = Modifier.minimumInteractiveComponentSize()) {
                    Icon(Icons.Default.Refresh, contentDescription = "Refresh Bridge Transfers", tint = NeonCyan)
                }
            }
        }

        if (bridgeState.transfers.isEmpty()) {
            item {
                Card(
                    shape = RoundedCornerShape(14.dp),
                    colors = CardDefaults.cardColors(containerColor = DarkSurface),
                    border = BorderStroke(1.dp, DarkSurfaceBorder),
                    modifier = Modifier.fillMaxWidth()
                ) {
                    Text(
                        text = "No cross-chain bridge transfers recorded yet.",
                        style = MaterialTheme.typography.bodySmall,
                        color = TextSecondary,
                        modifier = Modifier.padding(16.dp)
                    )
                }
            }
        } else {
            items(bridgeState.transfers, key = { it.bridgeId }) { rec ->
                Card(
                    shape = RoundedCornerShape(14.dp),
                    colors = CardDefaults.cardColors(containerColor = DarkSurface),
                    border = BorderStroke(1.dp, DarkSurfaceBorder),
                    modifier = Modifier.fillMaxWidth()
                ) {
                    Column(
                        modifier = Modifier.padding(14.dp),
                        verticalArrangement = Arrangement.spacedBy(6.dp)
                    ) {
                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            horizontalArrangement = Arrangement.SpaceBetween,
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            Text(
                                text = "${rec.amountIn} ${rec.sourceTokenSymbol} (${rec.sourceChain}) → ${String.format("%.4f", rec.amountOut)} ${rec.destTokenSymbol} (${rec.destChain})",
                                style = MaterialTheme.typography.bodySmall,
                                fontWeight = FontWeight.Bold,
                                color = TextPrimary,
                                modifier = Modifier.weight(1f)
                            )
                            Text(
                                text = rec.status,
                                style = MaterialTheme.typography.labelSmall,
                                fontWeight = FontWeight.Bold,
                                color = if (rec.status == "completed") CryptoGreen else BnbGold
                            )
                        }
                        Text(
                            text = "Source Tx: ${rec.sourceTxHash.take(18)}... (${rec.confirmations} confs)",
                            style = MaterialTheme.typography.labelSmall,
                            color = NeonCyan
                        )
                        if (!rec.destTxHash.isNullOrBlank()) {
                            Text(
                                text = "Dest Tx: ${rec.destTxHash.take(18)}...",
                                style = MaterialTheme.typography.labelSmall,
                                color = CryptoGreen
                            )
                        } else {
                            TextButton(
                                onClick = { onRefreshSingleTransfer(rec.bridgeId) },
                                modifier = Modifier.minimumInteractiveComponentSize()
                            ) {
                                Text("Refresh Confirmation Status", color = BnbGold, fontSize = 12.sp)
                            }
                        }
                    }
                }
            }
        }
    }
}
