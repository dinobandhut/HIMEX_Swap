package com.example.ui.screens

import android.annotation.SuppressLint
import android.content.Intent
import android.net.Uri
import android.widget.Toast
import android.webkit.WebChromeClient
import android.webkit.WebResourceRequest
import android.webkit.WebResourceResponse
import android.webkit.WebView
import android.webkit.WebViewClient
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.OpenInBrowser
import androidx.compose.material.icons.filled.Refresh
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.compose.ui.viewinterop.AndroidView
import com.example.ui.theme.*
import java.net.URLEncoder

@SuppressLint("SetJavaScriptEnabled")
@Composable
fun WebDexViewScreen(
    initialUrl: String = "https://himexswap.onrender.com/dex.html?autoConnect=1"
) {
    val context = LocalContext.current
    val targetUrl = initialUrl.ifBlank { "https://himexswap.onrender.com/dex.html?autoConnect=1" }
    val encodedDexUrl = remember(targetUrl) { URLEncoder.encode(targetUrl, "UTF-8") }
    val strippedUrl = remember(targetUrl) {
        targetUrl.removePrefix("https://").removePrefix("http://")
    }
    var webViewRef by remember { mutableStateOf<WebView?>(null) }

    LaunchedEffect(targetUrl) {
        val current = webViewRef ?: return@LaunchedEffect
        if (current.url != targetUrl) {
            current.loadUrl(targetUrl)
        }
    }

    fun launchExternalUri(url: String) {
        try {
            val intent = Intent(Intent.ACTION_VIEW, Uri.parse(url))
            context.startActivity(intent)
        } catch (_: Exception) {
            Toast.makeText(context, "Unable to open wallet/browser app on device", Toast.LENGTH_SHORT).show()
        }
    }

    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(DarkBackground)
    ) {
        // Quick Web3 Launcher Bar (opens native Chrome / MetaMask / Trust Wallet)
        Surface(
            color = DarkSurface,
            border = androidx.compose.foundation.BorderStroke(1.dp, DarkSurfaceBorder),
            modifier = Modifier.fillMaxWidth()
        ) {
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(horizontal = 12.dp, vertical = 8.dp),
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.SpaceBetween
            ) {
                Column(modifier = Modifier.weight(1f)) {
                    Text(
                        text = "HIMEX Swap Live Web DEX",
                        style = MaterialTheme.typography.labelLarge,
                        fontWeight = FontWeight.Bold,
                        color = BnbGold
                    )
                    Text(
                        text = "himexswap.onrender.com",
                        style = MaterialTheme.typography.labelSmall,
                        color = CryptoGreen
                    )
                }

                Row(
                    horizontalArrangement = Arrangement.spacedBy(6.dp),
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    OutlinedButton(
                        onClick = { launchExternalUri("https://metamask.app.link/dapp/$strippedUrl") },
                        shape = RoundedCornerShape(8.dp),
                        contentPadding = PaddingValues(horizontal = 8.dp, vertical = 4.dp),
                        modifier = Modifier
                            .minimumInteractiveComponentSize()
                            .testTag("web_dex_metamask_button")
                    ) {
                        Text("MetaMask", fontSize = 11.sp, color = BnbGold, fontWeight = FontWeight.Bold)
                    }
                    OutlinedButton(
                        onClick = { launchExternalUri("https://link.trustwallet.com/open_url?coin_id=60&url=$encodedDexUrl") },
                        shape = RoundedCornerShape(8.dp),
                        contentPadding = PaddingValues(horizontal = 8.dp, vertical = 4.dp),
                        modifier = Modifier
                            .minimumInteractiveComponentSize()
                            .testTag("web_dex_trust_button")
                    ) {
                        Text("Trust", fontSize = 11.sp, color = NeonCyan, fontWeight = FontWeight.Bold)
                    }
                    IconButton(
                        onClick = { webViewRef?.reload() },
                        modifier = Modifier.testTag("web_dex_reload_button")
                    ) {
                        Icon(
                            Icons.Default.Refresh,
                            contentDescription = "Reload",
                            tint = TextPrimary,
                            modifier = Modifier.size(20.dp)
                        )
                    }
                    IconButton(
                        onClick = { launchExternalUri(targetUrl) },
                        modifier = Modifier.testTag("web_dex_browser_button")
                    ) {
                        Icon(
                            Icons.Default.OpenInBrowser,
                            contentDescription = "Open in Chrome",
                            tint = BnbGold,
                            modifier = Modifier.size(20.dp)
                        )
                    }
                }
            }
        }

        AndroidView(
            factory = { ctx ->
                WebView(ctx).apply {
                    settings.javaScriptEnabled = true
                    settings.domStorageEnabled = true
                    settings.useWideViewPort = true
                    settings.loadWithOverviewMode = true
                    webChromeClient = WebChromeClient()
                    webViewClient = object : WebViewClient() {
                        override fun shouldInterceptRequest(
                            view: WebView?,
                            request: WebResourceRequest?
                        ): WebResourceResponse? {
                            val reqUrl = request?.url ?: return super.shouldInterceptRequest(view, request)
                            val host = reqUrl.host ?: ""
                            if (host.equals("himexswap.onrender.com", ignoreCase = true)) {
                                val path = reqUrl.path ?: "/"
                                val assetSpec = when {
                                    path.equals("/dex.html", ignoreCase = true) ->
                                        "webdex/dex.html" to "text/html"
                                    path.equals("/dex.js", ignoreCase = true) ->
                                        "webdex/dex.js" to "application/javascript"
                                    path == "/" || path.equals("/index.html", ignoreCase = true) ->
                                        "webdex/index.html" to "text/html"
                                    else -> null
                                }
                                if (assetSpec != null) {
                                    return try {
                                        val stream = ctx.assets.open(assetSpec.first)
                                        WebResourceResponse(
                                            assetSpec.second,
                                            "UTF-8",
                                            200,
                                            "OK",
                                            mapOf(
                                                "Access-Control-Allow-Origin" to "*",
                                                "Cache-Control" to "no-store"
                                            ),
                                            stream
                                        )
                                    } catch (_: Exception) {
                                        super.shouldInterceptRequest(view, request)
                                    }
                                }
                            }
                            return super.shouldInterceptRequest(view, request)
                        }

                        override fun shouldOverrideUrlLoading(
                            view: WebView?,
                            request: WebResourceRequest?
                        ): Boolean {
                            val url = request?.url?.toString() ?: return false
                            val walletPrefixes = listOf(
                                "metamask:",
                                "trust:",
                                "cbwallet:",
                                "bnc:",
                                "okx:",
                                "bitkeep:",
                                "rainbow:",
                                "safepalwallet:",
                                "phantom:",
                                "tpoutside:",
                                "tpdapp:",
                                "wc:",
                                "ethereum:",
                                "intent:",
                                "https://metamask.app.link/",
                                "https://link.metamask.io/",
                                "https://link.trustwallet.com/",
                                "https://go.cb-w.com/",
                                "https://phantom.app/ul/",
                                "https://www.okx.com/download",
                                "https://bkcode.vip",
                                "https://rnbwapp.com",
                                "https://link.safepal.io/",
                                "https://www.binance.com/en/web3wallet"
                            )
                            if (walletPrefixes.any { url.startsWith(it, ignoreCase = true) }) {
                                launchExternalUri(url)
                                return true
                            }
                            return false
                        }
                    }
                    webViewRef = this
                    loadUrl(targetUrl)
                }
            },
            modifier = Modifier
                .fillMaxWidth()
                .weight(1f)
        )
    }
}
