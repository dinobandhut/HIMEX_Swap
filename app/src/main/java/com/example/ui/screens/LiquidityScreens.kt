package com.example.ui.screens

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.KeyboardType
import androidx.compose.ui.unit.dp
import com.example.data.model.LiquidityPool
import com.example.ui.theme.*

import androidx.compose.foundation.lazy.LazyRow
import androidx.compose.foundation.lazy.items
import androidx.compose.ui.unit.sp

@Composable
fun AddLiquidityScreen(
    pool: LiquidityPool?,
    allPools: List<LiquidityPool> = emptyList(),
    onSelectPool: (LiquidityPool) -> Unit = {},
    onAddLiquidity: (poolId: String, amountA: Double, amountB: Double) -> Unit,
    onLaunchOnChainAdd: (pool: LiquidityPool, amountA: Double?, walletType: String) -> Unit = { _, _, _ -> },
    onBack: () -> Unit
) {
    if (pool == null) {
        Box(modifier = Modifier.fillMaxSize(), contentAlignment = Alignment.Center) {
            Text("No pool selected", color = TextSecondary)
        }
        return
    }

    var amountAStr by remember { mutableStateOf("0.5") }
    // Auto ratio based on pool reserves
    val ratio = pool.reserveB / pool.reserveA.coerceAtLeast(0.0001)
    val amountB = (amountAStr.toDoubleOrNull() ?: 0.0) * ratio

    val userShareFraction = (pool.userSharePercent / 100.0).coerceIn(0.0, 1.0)
    val addedA = pool.reserveA * userShareFraction
    val addedB = pool.reserveB * userShareFraction
    val addedUsd = (addedA * pool.tokenA.priceUsd) + (addedB * pool.tokenB.priceUsd)

    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(DarkBackground)
            .verticalScroll(rememberScrollState())
            .padding(16.dp),
        verticalArrangement = Arrangement.spacedBy(16.dp)
    ) {
        Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp)) {
            IconButton(onClick = onBack) { Icon(Icons.Default.ArrowBack, contentDescription = "Back", tint = TextPrimary) }
            Text("Add Liquidity", style = MaterialTheme.typography.titleLarge, fontWeight = FontWeight.Bold, color = TextPrimary)
        }

        UserAddedLiquidityPoolSelector(
            selectedPoolId = pool.id,
            allPools = allPools,
            onSelectPool = onSelectPool
        )

        Card(
            shape = RoundedCornerShape(16.dp),
            colors = CardDefaults.cardColors(containerColor = DarkSurfaceElevated),
            border = androidx.compose.foundation.BorderStroke(1.dp, DarkSurfaceBorder),
            modifier = Modifier.fillMaxWidth()
        ) {
            Column(modifier = Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) {
                Text(
                    text = "${pool.tokenA.symbol} / ${pool.tokenB.symbol} Pool (Tier: ${pool.feeTierPercent}%)",
                    style = MaterialTheme.typography.titleMedium,
                    fontWeight = FontWeight.Bold,
                    color = TextPrimary
                )

                Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
                    Text("Pool Reserves:", color = TextSecondary, style = MaterialTheme.typography.bodySmall)
                    Text(
                        "${"%.2f".format(pool.reserveA)} ${pool.tokenA.symbol} + ${"%.2f".format(pool.reserveB)} ${pool.tokenB.symbol}",
                        color = TextPrimary,
                        fontWeight = FontWeight.SemiBold,
                        style = MaterialTheme.typography.bodySmall
                    )
                }

                Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
                    Text("Pool TVL:", color = TextSecondary, style = MaterialTheme.typography.bodySmall)
                    Text("$${"%,.0f".format(pool.tvlUsd)}", color = TextPrimary, fontWeight = FontWeight.Bold, style = MaterialTheme.typography.bodySmall)
                }

                Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
                    Text("Fee APR:", color = TextSecondary, style = MaterialTheme.typography.bodySmall)
                    Text("${"%.1f".format(pool.feeAprPercent)}%", color = CryptoGreen, fontWeight = FontWeight.Bold, style = MaterialTheme.typography.bodySmall)
                }

                HorizontalDivider(color = DarkSurfaceBorder)

                OutlinedTextField(
                    value = amountAStr,
                    onValueChange = { amountAStr = it },
                    label = { Text("Deposit ${pool.tokenA.symbol}") },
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

                Surface(
                    shape = RoundedCornerShape(10.dp),
                    color = DarkSurface,
                    modifier = Modifier.fillMaxWidth()
                ) {
                    Row(
                        modifier = Modifier.padding(12.dp),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Text("Required ${pool.tokenB.symbol}:", color = TextSecondary, style = MaterialTheme.typography.bodySmall)
                        Text("${"%.4f".format(amountB)} ${pool.tokenB.symbol}", color = NeonCyan, fontWeight = FontWeight.Bold)
                    }
                }
            }
        }

        // User's Added Liquidity Position Summary
        Card(
            shape = RoundedCornerShape(16.dp),
            colors = CardDefaults.cardColors(containerColor = DarkSurfaceElevated),
            border = androidx.compose.foundation.BorderStroke(1.dp, NeonCyan.copy(alpha = 0.45f)),
            modifier = Modifier
                .fillMaxWidth()
                .testTag("add_liquidity_user_position_card")
        ) {
            Column(modifier = Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                Text(
                    text = "Your Added Liquidity in This Pool",
                    style = MaterialTheme.typography.titleSmall,
                    fontWeight = FontWeight.Bold,
                    color = NeonCyan
                )
                Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
                    Text("Added ${pool.tokenA.symbol}:", color = TextSecondary, style = MaterialTheme.typography.bodySmall)
                    Text("${"%.4f".format(addedA)} ${pool.tokenA.symbol}", color = CryptoGreen, fontWeight = FontWeight.Bold, style = MaterialTheme.typography.bodySmall)
                }
                Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
                    Text("Added ${pool.tokenB.symbol}:", color = TextSecondary, style = MaterialTheme.typography.bodySmall)
                    Text("${"%.4f".format(addedB)} ${pool.tokenB.symbol}", color = CryptoGreen, fontWeight = FontWeight.Bold, style = MaterialTheme.typography.bodySmall)
                }
                Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
                    Text("Your LP Tokens / Share:", color = TextSecondary, style = MaterialTheme.typography.bodySmall)
                    Text("${"%.4f".format(pool.userLpBalance)} HMX-LP (${"%.2f".format(pool.userSharePercent)}%)", color = BnbGold, fontWeight = FontWeight.Bold, style = MaterialTheme.typography.bodySmall)
                }
                Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
                    Text("Estimated Added Value:", color = TextSecondary, style = MaterialTheme.typography.bodySmall)
                    Text("$${"%,.2f".format(addedUsd)}", color = TextPrimary, fontWeight = FontWeight.Bold, style = MaterialTheme.typography.bodySmall)
                }
            }
        }

        Button(
            onClick = {
                val a = amountAStr.toDoubleOrNull() ?: 0.0
                if (a > 0.0) onAddLiquidity(pool.id, a, amountB)
            },
            colors = ButtonDefaults.buttonColors(containerColor = BnbGold, contentColor = Color.Black),
            shape = RoundedCornerShape(12.dp),
            modifier = Modifier
                .fillMaxWidth()
                .height(50.dp)
                .testTag("add_liquidity_confirm_button")
        ) {
            Text("Supply Liquidity", fontWeight = FontWeight.Bold)
        }

        Surface(
            shape = RoundedCornerShape(14.dp),
            color = DarkSurfaceElevated,
            border = androidx.compose.foundation.BorderStroke(1.dp, NeonCyan.copy(alpha = 0.35f)),
            modifier = Modifier
                .fillMaxWidth()
                .testTag("add_liquidity_onchain_launchers")
        ) {
            Column(modifier = Modifier.padding(12.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                Text(
                    text = "Sign Add Liquidity On-Chain (${pool.tokenA.symbol}/${pool.tokenB.symbol})",
                    style = MaterialTheme.typography.labelMedium,
                    fontWeight = FontWeight.Bold,
                    color = NeonCyan
                )
                Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    val amtA = amountAStr.toDoubleOrNull()
                    OutlinedButton(
                        onClick = { onLaunchOnChainAdd(pool, amtA, "metamask") },
                        shape = RoundedCornerShape(10.dp),
                        contentPadding = PaddingValues(horizontal = 8.dp, vertical = 6.dp),
                        modifier = Modifier.weight(1f).minimumInteractiveComponentSize().testTag("add_liq_launch_metamask")
                    ) {
                        Text("MetaMask", fontSize = 11.sp, color = BnbGold, fontWeight = FontWeight.Bold)
                    }
                    OutlinedButton(
                        onClick = { onLaunchOnChainAdd(pool, amtA, "trust") },
                        shape = RoundedCornerShape(10.dp),
                        contentPadding = PaddingValues(horizontal = 8.dp, vertical = 6.dp),
                        modifier = Modifier.weight(1f).minimumInteractiveComponentSize().testTag("add_liq_launch_trust")
                    ) {
                        Text("Trust", fontSize = 11.sp, color = NeonCyan, fontWeight = FontWeight.Bold)
                    }
                    OutlinedButton(
                        onClick = { onLaunchOnChainAdd(pool, amtA, "") },
                        shape = RoundedCornerShape(10.dp),
                        contentPadding = PaddingValues(horizontal = 8.dp, vertical = 6.dp),
                        modifier = Modifier.weight(1f).minimumInteractiveComponentSize().testTag("add_liq_launch_webdex")
                    ) {
                        Text("Web DEX", fontSize = 11.sp, color = CryptoGreen, fontWeight = FontWeight.Bold)
                    }
                }
            }
        }
    }
}

@Composable
fun RemoveLiquidityScreen(
    pool: LiquidityPool?,
    allPools: List<LiquidityPool> = emptyList(),
    onSelectPool: (LiquidityPool) -> Unit = {},
    onRemoveLiquidity: (poolId: String, percentage: Double) -> Unit,
    onLaunchOnChainRemove: (pool: LiquidityPool, percentage: Double, walletType: String) -> Unit = { _, _, _ -> },
    onBack: () -> Unit
) {
    if (pool == null) {
        Box(modifier = Modifier.fillMaxSize(), contentAlignment = Alignment.Center) {
            Text("No pool selected", color = TextSecondary)
        }
        return
    }

    var selectedPercent by remember { mutableStateOf(50.0) }
    val fraction = selectedPercent / 100.0
    val userShareFraction = (pool.userSharePercent / 100.0).coerceIn(0.0, 1.0)
    val totalAddedA = pool.reserveA * userShareFraction
    val totalAddedB = pool.reserveB * userShareFraction
    val totalAddedUsd = (totalAddedA * pool.tokenA.priceUsd) + (totalAddedB * pool.tokenB.priceUsd)

    val receiveA = totalAddedA * fraction
    val receiveB = totalAddedB * fraction
    val receiveUsd = (receiveA * pool.tokenA.priceUsd) + (receiveB * pool.tokenB.priceUsd)

    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(DarkBackground)
            .verticalScroll(rememberScrollState())
            .padding(16.dp),
        verticalArrangement = Arrangement.spacedBy(16.dp)
    ) {
        Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp)) {
            IconButton(onClick = onBack) { Icon(Icons.Default.ArrowBack, contentDescription = "Back", tint = TextPrimary) }
            Text("Remove Liquidity", style = MaterialTheme.typography.titleLarge, fontWeight = FontWeight.Bold, color = TextPrimary)
        }

        UserAddedLiquidityPoolSelector(
            selectedPoolId = pool.id,
            allPools = allPools,
            onSelectPool = onSelectPool
        )

        Card(
            shape = RoundedCornerShape(16.dp),
            colors = CardDefaults.cardColors(containerColor = DarkSurfaceElevated),
            border = androidx.compose.foundation.BorderStroke(1.dp, DarkSurfaceBorder),
            modifier = Modifier.fillMaxWidth()
        ) {
            Column(modifier = Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(14.dp)) {
                Text(
                    text = "Pool: ${pool.tokenA.symbol} / ${pool.tokenB.symbol} (${pool.feeTierPercent}%)",
                    style = MaterialTheme.typography.titleMedium,
                    fontWeight = FontWeight.Bold,
                    color = TextPrimary
                )

                Surface(
                    shape = RoundedCornerShape(12.dp),
                    color = DarkSurface,
                    border = androidx.compose.foundation.BorderStroke(1.dp, NeonCyan.copy(alpha = 0.4f)),
                    modifier = Modifier
                        .fillMaxWidth()
                        .testTag("remove_liquidity_added_balance_card")
                ) {
                    Column(modifier = Modifier.padding(12.dp), verticalArrangement = Arrangement.spacedBy(6.dp)) {
                        Text(
                            text = "Your Added Balance (100%)",
                            style = MaterialTheme.typography.labelMedium,
                            color = NeonCyan,
                            fontWeight = FontWeight.Bold
                        )
                        Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
                            Text("Added ${pool.tokenA.symbol}:", color = TextSecondary, style = MaterialTheme.typography.bodySmall)
                            Text("${"%.4f".format(totalAddedA)} ${pool.tokenA.symbol}", color = CryptoGreen, fontWeight = FontWeight.Bold, style = MaterialTheme.typography.bodySmall)
                        }
                        Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
                            Text("Added ${pool.tokenB.symbol}:", color = TextSecondary, style = MaterialTheme.typography.bodySmall)
                            Text("${"%.4f".format(totalAddedB)} ${pool.tokenB.symbol}", color = CryptoGreen, fontWeight = FontWeight.Bold, style = MaterialTheme.typography.bodySmall)
                        }
                        Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
                            Text("LP Tokens & Share:", color = TextSecondary, style = MaterialTheme.typography.bodySmall)
                            Text("${"%.4f".format(pool.userLpBalance)} HMX-LP (${"%.2f".format(pool.userSharePercent)}%)", color = BnbGold, fontWeight = FontWeight.Bold, style = MaterialTheme.typography.bodySmall)
                        }
                        Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
                            Text("Total Added Value:", color = TextSecondary, style = MaterialTheme.typography.bodySmall)
                            Text("$${"%,.2f".format(totalAddedUsd)}", color = TextPrimary, fontWeight = FontWeight.Bold, style = MaterialTheme.typography.bodySmall)
                        }
                        HorizontalDivider(color = DarkSurfaceBorder)
                        Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
                            Text("Pool Total Reserves:", color = TextSecondary, style = MaterialTheme.typography.labelSmall)
                            Text(
                                "${"%.2f".format(pool.reserveA)} ${pool.tokenA.symbol} + ${"%.2f".format(pool.reserveB)} ${pool.tokenB.symbol}",
                                color = TextSecondary,
                                style = MaterialTheme.typography.labelSmall
                            )
                        }
                    }
                }

                Text("Amount to Remove: ${selectedPercent.toInt()}%", style = MaterialTheme.typography.bodyMedium, color = TextPrimary)

                Slider(
                    value = selectedPercent.toFloat(),
                    onValueChange = { selectedPercent = it.toDouble() },
                    valueRange = 1f..100f,
                    colors = SliderDefaults.colors(
                        thumbColor = BnbGold,
                        activeTrackColor = BnbGold,
                        inactiveTrackColor = DarkSurfaceBorder
                    )
                )

                Row(horizontalArrangement = Arrangement.spacedBy(8.dp), modifier = Modifier.fillMaxWidth()) {
                    listOf(25.0, 50.0, 75.0, 100.0).forEach { p ->
                        Surface(
                            onClick = { selectedPercent = p },
                            shape = RoundedCornerShape(8.dp),
                            color = if (selectedPercent == p) BnbGold else DarkSurface,
                            modifier = Modifier.weight(1f)
                        ) {
                            Box(contentAlignment = Alignment.Center, modifier = Modifier.padding(vertical = 8.dp)) {
                                Text("${p.toInt()}%", fontWeight = FontWeight.Bold, color = if (selectedPercent == p) Color.Black else TextSecondary)
                            }
                        }
                    }
                }

                HorizontalDivider(color = DarkSurfaceBorder)

                Text("Withdrawing Now (${selectedPercent.toInt()}%):", style = MaterialTheme.typography.labelMedium, color = TextSecondary)

                Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
                    Text(pool.tokenA.symbol, fontWeight = FontWeight.Bold, color = TextPrimary)
                    Text("${"%.4f".format(receiveA)}", fontWeight = FontWeight.Bold, color = NeonCyan)
                }

                Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
                    Text(pool.tokenB.symbol, fontWeight = FontWeight.Bold, color = TextPrimary)
                    Text("${"%.4f".format(receiveB)}", fontWeight = FontWeight.Bold, color = NeonCyan)
                }

                Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
                    Text("Estimated Withdrawal Value:", color = TextSecondary, style = MaterialTheme.typography.bodySmall)
                    Text("$${"%,.2f".format(receiveUsd)}", fontWeight = FontWeight.Bold, color = CryptoGreen, style = MaterialTheme.typography.bodySmall)
                }
            }
        }

        val isLegacyLocked = !pool.supportsWithdraw && pool.userLpBalance > 0.0

        if (isLegacyLocked) {
            Surface(
                shape = RoundedCornerShape(12.dp),
                color = WarningAmber.copy(alpha = 0.12f),
                border = androidx.compose.foundation.BorderStroke(1.dp, WarningAmber.copy(alpha = 0.45f)),
                modifier = Modifier
                    .fillMaxWidth()
                    .testTag("remove_liquidity_legacy_warning")
            ) {
                Text(
                    text = "Legacy Pool Locked: Pool ${pool.id.take(10)}... uses old immutable HimexSwapPool bytecode without LP transfer/burnLiquidity, so LP cannot be withdrawn on-chain. Your updated Factory (0x4c63...019A) & Router support 100% Withdraw Liquidity on any new pool.",
                    style = MaterialTheme.typography.bodySmall,
                    color = WarningAmber,
                    modifier = Modifier.padding(12.dp)
                )
            }
        } else if (pool.userSharePercent <= 0.0) {
            Text(
                text = "You currently have 0% LP share in this pool. Supply liquidity first to withdraw.",
                style = MaterialTheme.typography.bodySmall,
                color = WarningAmber
            )
        }

        Button(
            onClick = { onRemoveLiquidity(pool.id, selectedPercent) },
            enabled = pool.userSharePercent > 0.0 && !isLegacyLocked,
            colors = ButtonDefaults.buttonColors(
                containerColor = CryptoRed,
                disabledContainerColor = DarkSurfaceElevated,
                disabledContentColor = if (isLegacyLocked) WarningAmber else TextSecondary
            ),
            shape = RoundedCornerShape(12.dp),
            modifier = Modifier
                .fillMaxWidth()
                .height(50.dp)
                .testTag("remove_liquidity_confirm_button")
        ) {
            Text(
                text = when {
                    isLegacyLocked -> "Legacy Pool Locked (Withdraw Unsupported)"
                    pool.userSharePercent > 0.0 -> "Confirm Removal"
                    else -> "No LP Share to Remove"
                },
                fontWeight = FontWeight.Bold
            )
        }

        Surface(
            shape = RoundedCornerShape(14.dp),
            color = DarkSurfaceElevated,
            border = androidx.compose.foundation.BorderStroke(1.dp, CryptoRed.copy(alpha = 0.4f)),
            modifier = Modifier
                .fillMaxWidth()
                .testTag("remove_liquidity_onchain_launchers")
        ) {
            Column(modifier = Modifier.padding(12.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                Text(
                    text = "Sign Withdraw On-Chain (${pool.tokenA.symbol}/${pool.tokenB.symbol})",
                    style = MaterialTheme.typography.labelMedium,
                    fontWeight = FontWeight.Bold,
                    color = WarningAmber
                )
                Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    OutlinedButton(
                        onClick = { onLaunchOnChainRemove(pool, selectedPercent, "metamask") },
                        shape = RoundedCornerShape(10.dp),
                        contentPadding = PaddingValues(horizontal = 8.dp, vertical = 6.dp),
                        modifier = Modifier.weight(1f).minimumInteractiveComponentSize().testTag("remove_liq_launch_metamask")
                    ) {
                        Text("MetaMask", fontSize = 11.sp, color = BnbGold, fontWeight = FontWeight.Bold)
                    }
                    OutlinedButton(
                        onClick = { onLaunchOnChainRemove(pool, selectedPercent, "trust") },
                        shape = RoundedCornerShape(10.dp),
                        contentPadding = PaddingValues(horizontal = 8.dp, vertical = 6.dp),
                        modifier = Modifier.weight(1f).minimumInteractiveComponentSize().testTag("remove_liq_launch_trust")
                    ) {
                        Text("Trust", fontSize = 11.sp, color = NeonCyan, fontWeight = FontWeight.Bold)
                    }
                    OutlinedButton(
                        onClick = { onLaunchOnChainRemove(pool, selectedPercent, "") },
                        shape = RoundedCornerShape(10.dp),
                        contentPadding = PaddingValues(horizontal = 8.dp, vertical = 6.dp),
                        modifier = Modifier.weight(1f).minimumInteractiveComponentSize().testTag("remove_liq_launch_webdex")
                    ) {
                        Text("Web DEX", fontSize = 11.sp, color = CryptoGreen, fontWeight = FontWeight.Bold)
                    }
                }
            }
        }
    }
}

@Composable
private fun UserAddedLiquidityPoolSelector(
    selectedPoolId: String,
    allPools: List<LiquidityPool>,
    onSelectPool: (LiquidityPool) -> Unit
) {
    val myPools = remember(allPools) {
        allPools.filter { it.userLpBalance > 0.0 || it.userSharePercent > 0.0 }
    }
    if (myPools.isEmpty()) return

    Column(verticalArrangement = Arrangement.spacedBy(6.dp)) {
        Text(
            text = "Your Added Liquidity Pools (${myPools.size})",
            style = MaterialTheme.typography.labelMedium,
            fontWeight = FontWeight.Bold,
            color = NeonCyan
        )
        LazyRow(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
            items(myPools) { p ->
                val isSelected = p.id.equals(selectedPoolId, ignoreCase = true)
                val shareFrac = (p.userSharePercent / 100.0).coerceIn(0.0, 1.0)
                val addedA = p.reserveA * shareFrac
                val addedB = p.reserveB * shareFrac
                Surface(
                    onClick = { onSelectPool(p) },
                    shape = RoundedCornerShape(12.dp),
                    color = if (isSelected) NeonCyan.copy(alpha = 0.14f) else DarkSurfaceElevated,
                    border = androidx.compose.foundation.BorderStroke(
                        1.dp,
                        if (isSelected) NeonCyan else DarkSurfaceBorder
                    )
                ) {
                    Column(modifier = Modifier.padding(horizontal = 12.dp, vertical = 8.dp)) {
                        Text(
                            text = "${p.tokenA.symbol} / ${p.tokenB.symbol} (${p.feeTierPercent}%)${if (!p.supportsWithdraw) " • Legacy Locked" else ""}",
                            style = MaterialTheme.typography.labelMedium,
                            fontWeight = FontWeight.Bold,
                            color = if (isSelected) NeonCyan else if (!p.supportsWithdraw) WarningAmber else TextPrimary
                        )
                        Text(
                            text = "${"%.2f".format(addedA)} ${p.tokenA.symbol} + ${"%.2f".format(addedB)} ${p.tokenB.symbol}",
                            style = MaterialTheme.typography.labelSmall,
                            color = CryptoGreen,
                            fontSize = 10.sp
                        )
                    }
                }
            }
        }
    }
}
