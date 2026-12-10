package com.fitplanner.ai

import android.Manifest
import android.annotation.SuppressLint
import android.content.Context
import android.content.Intent
import android.content.pm.PackageManager
import android.graphics.Bitmap
import android.graphics.Color
import android.graphics.Typeface
import android.graphics.drawable.GradientDrawable
import android.net.ConnectivityManager
import android.net.NetworkCapabilities
import android.net.Uri
import android.os.Build
import android.os.Bundle
import android.os.Message
import android.util.TypedValue
import android.view.Gravity
import android.view.View
import android.view.ViewGroup
import android.webkit.PermissionRequest
import android.webkit.ValueCallback
import android.webkit.WebChromeClient
import android.webkit.WebResourceError
import android.webkit.WebResourceRequest
import android.webkit.WebResourceResponse
import android.webkit.WebSettings
import android.webkit.WebView
import android.widget.Button
import android.widget.FrameLayout
import android.widget.LinearLayout
import android.widget.ProgressBar
import android.widget.TextView
import androidx.activity.OnBackPressedCallback
import androidx.core.app.ActivityCompat
import androidx.core.content.ContextCompat
import androidx.core.view.ViewCompat
import androidx.core.view.WindowCompat
import androidx.core.view.WindowInsetsCompat
import com.getcapacitor.BridgeActivity
import com.getcapacitor.BridgeWebChromeClient
import com.getcapacitor.BridgeWebViewClient
import org.json.JSONObject
import java.net.HttpURLConnection
import java.net.URL
import java.util.concurrent.Executors

class MainActivity : BridgeActivity() {

    private lateinit var jsBridge: FitPlannerJsBridge
    private var loadingOverlay: FrameLayout? = null
    private var offlineOverlay: FrameLayout? = null
    private var offlineStatusText: TextView? = null
    private var loadingMessageText: TextView? = null
    private var initialRemoteCheckStarted = false
    private val ioExecutor = Executors.newSingleThreadExecutor()

    private val localBundledUrl = "https://localhost/"
    private val prefsName = "fitplanner_hybrid_prefs"
    private val keyLastBuildId = "last_remote_build_id"
    private val keyCustomWebUrl = "custom_live_web_url"

    private var pendingCameraPermissionRequest: PermissionRequest? = null

    companion object {
        private const val REQ_CAMERA_PERMISSION = 4011
        private const val REQ_RUNTIME_PERMISSIONS = 4012
    }

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        WindowCompat.setDecorFitsSystemWindows(window, false)

        jsBridge = FitPlannerJsBridge(this)
        configureWebView()
        installNativeOverlays()
        registerBackNavigationHandler()
        requestEssentialRuntimePermissions()
        StepCounterManager.registerListenerIfPermitted(this)
    }

    override fun onStart() {
        super.onStart()
        if (!initialRemoteCheckStarted) {
            initialRemoteCheckStarted = true
            checkRemoteVersionAndLoad(forceReload = false)
        }
    }

    override fun onDestroy() {
        ioExecutor.shutdownNow()
        super.onDestroy()
    }

    @SuppressLint("SetJavaScriptEnabled")
    private fun configureWebView() {
        val webView = bridge?.webView ?: return

        webView.settings.apply {
            javaScriptEnabled = true
            domStorageEnabled = true
            databaseEnabled = true
            mediaPlaybackRequiresUserGesture = false
            allowFileAccess = false
            allowContentAccess = true
            @Suppress("DEPRECATION")
            allowFileAccessFromFileURLs = false
            @Suppress("DEPRECATION")
            allowUniversalAccessFromFileURLs = false
            useWideViewPort = true
            loadWithOverviewMode = true
            setSupportZoom(false)
            builtInZoomControls = false
            displayZoomControls = false
            mixedContentMode = WebSettings.MIXED_CONTENT_NEVER_ALLOW
            cacheMode = WebSettings.LOAD_DEFAULT
            userAgentString = "$userAgentString FitPlannerAndroidHybrid/${BuildConfig.VERSION_NAME}"
            setSupportMultipleWindows(true)
        }

        // Apply safe-area insets cleanly around WebView container across Android 7 - Android 16
        ViewCompat.setOnApplyWindowInsetsListener(webView) { view, insets ->
            val bars = insets.getInsets(WindowInsetsCompat.Type.systemBars())
            view.setPadding(bars.left, bars.top, bars.right, bars.bottom)
            insets
        }

        webView.addJavascriptInterface(jsBridge, "FitPlannerAndroid")

        webView.webViewClient = object : BridgeWebViewClient(bridge) {
            override fun shouldOverrideUrlLoading(
                view: WebView?,
                request: WebResourceRequest?
            ): Boolean {
                val targetUri = request?.url ?: return false
                if (isAllowedInternalUri(targetUri)) {
                    return super.shouldOverrideUrlLoading(view, request)
                }
                openUriInExternalBrowser(targetUri)
                return true
            }

            override fun onPageStarted(view: WebView?, url: String?, favicon: Bitmap?) {
                super.onPageStarted(view, url, favicon)
                if (url != null && !url.startsWith(localBundledUrl)) {
                    showLoadingOverlay("Syncing latest FitPlanner...")
                }
            }

            override fun onPageFinished(view: WebView?, url: String?) {
                super.onPageFinished(view, url)
                hideLoadingOverlay()
                hideOfflineOverlay()
            }

            override fun onReceivedError(
                view: WebView?,
                request: WebResourceRequest?,
                error: WebResourceError?
            ) {
                super.onReceivedError(view, request, error)
                if (request?.isForMainFrame == true) {
                    val failingUrl = request.url?.toString() ?: ""
                    if (!failingUrl.startsWith(localBundledUrl)) {
                        hideLoadingOverlay()
                        showOfflineOverlay(
                            "Could not reach the live FitPlanner server. You can retry or continue offline with your saved device workouts."
                        )
                    }
                }
            }

            override fun onReceivedHttpError(
                view: WebView?,
                request: WebResourceRequest?,
                errorResponse: WebResourceResponse?
            ) {
                super.onReceivedHttpError(view, request, errorResponse)
                if (request?.isForMainFrame == true && (errorResponse?.statusCode ?: 200) >= 500) {
                    val failingUrl = request.url?.toString() ?: ""
                    if (!failingUrl.startsWith(localBundledUrl)) {
                        hideLoadingOverlay()
                        showOfflineOverlay(
                            "Server returned status ${errorResponse?.statusCode}. Retry or continue offline using cached FitPlanner."
                        )
                    }
                }
            }
        }

        webView.webChromeClient = object : BridgeWebChromeClient(bridge) {
            override fun onProgressChanged(view: WebView?, newProgress: Int) {
                super.onProgressChanged(view, newProgress)
                if (newProgress >= 85) {
                    hideLoadingOverlay()
                }
            }

            override fun onPermissionRequest(request: PermissionRequest?) {
                if (request == null) return
                val wantsCamera = request.resources.contains(PermissionRequest.RESOURCE_VIDEO_CAPTURE)
                if (wantsCamera) {
                    if (ContextCompat.checkSelfPermission(
                            this@MainActivity,
                            Manifest.permission.CAMERA
                        ) == PackageManager.PERMISSION_GRANTED
                    ) {
                        runOnUiThread { request.grant(request.resources) }
                    } else {
                        pendingCameraPermissionRequest = request
                        ActivityCompat.requestPermissions(
                            this@MainActivity,
                            arrayOf(Manifest.permission.CAMERA),
                            REQ_CAMERA_PERMISSION
                        )
                    }
                } else {
                    super.onPermissionRequest(request)
                }
            }

            override fun onCreateWindow(
                view: WebView?,
                isDialog: Boolean,
                isUserGesture: Boolean,
                resultMsg: Message?
            ): Boolean {
                val href = view?.hitTestResult?.extra
                if (!href.isNullOrBlank()) {
                    openUriInExternalBrowser(Uri.parse(href))
                    return false
                }
                return super.onCreateWindow(view, isDialog, isUserGesture, resultMsg)
            }
        }
    }

    private fun registerBackNavigationHandler() {
        onBackPressedDispatcher.addCallback(this, object : OnBackPressedCallback(true) {
            override fun handleOnBackPressed() {
                if (offlineOverlay?.visibility == View.VISIBLE) {
                    finish()
                    return
                }
                val webView = bridge?.webView
                if (webView == null) {
                    finish()
                    return
                }
                webView.evaluateJavascript(
                    "(function(){ return window.__fitPlannerHandleAndroidBack ? Boolean(window.__fitPlannerHandleAndroidBack()) : false; })();"
                ) { result ->
                    val handled = result?.trim() == "true"
                    if (!handled) {
                        runOnUiThread {
                            if (webView.canGoBack()) {
                                webView.goBack()
                            } else {
                                finish()
                            }
                        }
                    }
                }
            }
        })
    }

    fun getConfiguredWebUrl(): String {
        val prefs = getSharedPreferences(prefsName, Context.MODE_PRIVATE)
        val overrideUrl = prefs.getString(keyCustomWebUrl, "")?.trim().orEmpty()
        if (overrideUrl.startsWith("https://")) return overrideUrl
        val builtUrl = BuildConfig.FITPLANNER_WEB_URL.trim()
        return if (builtUrl.startsWith("https://")) builtUrl else ""
    }

    fun setConfiguredWebUrl(url: String): Boolean {
        val clean = url.trim().trimEnd('/')
        if (clean.isEmpty()) {
            getSharedPreferences(prefsName, Context.MODE_PRIVATE).edit()
                .remove(keyCustomWebUrl)
                .apply()
            return true
        }
        if (!clean.startsWith("https://")) return false
        getSharedPreferences(prefsName, Context.MODE_PRIVATE).edit()
            .putString(keyCustomWebUrl, clean)
            .apply()
        return true
    }

    fun clearOutdatedWebCacheOnly() {
        runOnUiThread {
            // Clears HTTP resource cache ONLY — preserves IndexedDB & WebStorage user data
            bridge?.webView?.clearCache(false)
        }
    }

    fun checkRemoteVersionAndLoad(forceReload: Boolean) {
        val liveUrl = getConfiguredWebUrl()
        if (liveUrl.isBlank()) {
            // No remote URL configured — bundled offline WebView is already served at https://localhost/
            hideLoadingOverlay()
            hideOfflineOverlay()
            return
        }

        if (!isNetworkConnected()) {
            showOfflineOverlay(
                "No internet connection detected. Retry when online or continue offline using saved workouts."
            )
            return
        }

        showLoadingOverlay("Checking for latest FitPlanner release...")
        ioExecutor.execute {
            var remoteBuildId: String? = null
            var reachable = false
            try {
                val manifestUrl = URL("${liveUrl.trimEnd('/')}/version.json?t=${System.currentTimeMillis()}")
                val conn = (manifestUrl.openConnection() as HttpURLConnection).apply {
                    connectTimeout = 5000
                    readTimeout = 5000
                    useCaches = false
                    setRequestProperty("Cache-Control", "no-cache")
                }
                val code = conn.responseCode
                if (code in 200..299) {
                    reachable = true
                    val body = conn.inputStream.bufferedReader().use { it.readText() }
                    val json = JSONObject(body)
                    remoteBuildId = json.optString("buildId", "")
                }
                conn.disconnect()
            } catch (_: Exception) {
                // Fall back cleanly if offline or version.json unreachable
                reachable = false
            }

            runOnUiThread {
                if (!reachable) {
                    hideLoadingOverlay()
                    showOfflineOverlay(
                        "Unable to reach live FitPlanner deployment. Retry or continue offline with saved device data."
                    )
                    return@runOnUiThread
                }

                val prefs = getSharedPreferences(prefsName, Context.MODE_PRIVATE)
                val previousBuild = prefs.getString(keyLastBuildId, "")
                val webView = bridge?.webView
                if (!remoteBuildId.isNullOrBlank() && remoteBuildId != previousBuild) {
                    webView?.clearCache(false)
                    prefs.edit().putString(keyLastBuildId, remoteBuildId).apply()
                }

                val currentUrl = webView?.url ?: ""
                if (forceReload || !currentUrl.startsWith(liveUrl)) {
                    showLoadingOverlay("Loading latest FitPlanner v${BuildConfig.VERSION_NAME}...")
                    webView?.loadUrl(liveUrl)
                } else {
                    hideLoadingOverlay()
                }
            }
        }
    }

    private fun isAllowedInternalUri(uri: Uri): Boolean {
        val scheme = uri.scheme?.lowercase() ?: return false
        val host = uri.host?.lowercase() ?: return false
        if (host == "localhost" || host == "127.0.0.1") return true
        val liveUrl = getConfiguredWebUrl()
        if (liveUrl.isNotBlank()) {
            val liveHost = Uri.parse(liveUrl).host?.lowercase()
            if (scheme == "https" && host == liveHost) return true
        }
        return false
    }

    fun openUriInExternalBrowser(uri: Uri) {
        val scheme = uri.scheme?.lowercase() ?: return
        if (scheme != "https" && scheme != "http") return
        try {
            startActivity(Intent(Intent.ACTION_VIEW, uri))
        } catch (_: Exception) {
            // No external browser available
        }
    }

    private fun isNetworkConnected(): Boolean {
        val cm = getSystemService(Context.CONNECTIVITY_SERVICE) as? ConnectivityManager ?: return false
        val network = cm.activeNetwork ?: return false
        val caps = cm.getNetworkCapabilities(network) ?: return false
        return caps.hasCapability(NetworkCapabilities.NET_CAPABILITY_INTERNET)
    }

    private fun requestEssentialRuntimePermissions() {
        val needed = mutableListOf<String>()
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q &&
            ContextCompat.checkSelfPermission(this, Manifest.permission.ACTIVITY_RECOGNITION) !=
            PackageManager.PERMISSION_GRANTED
        ) {
            needed.add(Manifest.permission.ACTIVITY_RECOGNITION)
        }
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU &&
            ContextCompat.checkSelfPermission(this, Manifest.permission.POST_NOTIFICATIONS) !=
            PackageManager.PERMISSION_GRANTED
        ) {
            needed.add(Manifest.permission.POST_NOTIFICATIONS)
        }
        if (needed.isNotEmpty()) {
            ActivityCompat.requestPermissions(this, needed.toTypedArray(), REQ_RUNTIME_PERMISSIONS)
        }
    }

    override fun onRequestPermissionsResult(
        requestCode: Int,
        permissions: Array<out String>,
        grantResults: IntArray
    ) {
        super.onRequestPermissionsResult(requestCode, permissions, grantResults)
        if (requestCode == REQ_CAMERA_PERMISSION) {
            val pending = pendingCameraPermissionRequest
            pendingCameraPermissionRequest = null
            if (pending != null) {
                val granted = grantResults.isNotEmpty() && grantResults[0] == PackageManager.PERMISSION_GRANTED
                runOnUiThread {
                    if (granted) pending.grant(pending.resources) else pending.deny()
                }
            }
        } else if (requestCode == REQ_RUNTIME_PERMISSIONS) {
            StepCounterManager.registerListenerIfPermitted(this)
        }
    }

    private fun dp(value: Int): Int =
        TypedValue.applyDimension(
            TypedValue.COMPLEX_UNIT_DIP,
            value.toFloat(),
            resources.displayMetrics
        ).toInt()

    private fun installNativeOverlays() {
        val root = findViewById<ViewGroup>(android.R.id.content) ?: return

        // Loading overlay
        val loadingContainer = FrameLayout(this).apply {
            setBackgroundColor(Color.parseColor("#CC0B0F17"))
            visibility = View.GONE
            isClickable = true
        }
        val loadingCard = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            gravity = Gravity.CENTER
            setPadding(dp(24), dp(24), dp(24), dp(24))
            background = GradientDrawable().apply {
                setColor(Color.parseColor("#111827"))
                cornerRadius = dp(20).toFloat()
            }
        }
        val progress = ProgressBar(this)
        val loadingMsg = TextView(this).apply {
            text = "Syncing FitPlanner AI..."
            setTextColor(Color.WHITE)
            textSize = 14f
            typeface = Typeface.DEFAULT_BOLD
            gravity = Gravity.CENTER
            setPadding(0, dp(14), 0, 0)
        }
        loadingMessageText = loadingMsg
        loadingCard.addView(progress)
        loadingCard.addView(loadingMsg)
        loadingContainer.addView(
            loadingCard,
            FrameLayout.LayoutParams(
                ViewGroup.LayoutParams.WRAP_CONTENT,
                ViewGroup.LayoutParams.WRAP_CONTENT,
                Gravity.CENTER
            )
        )
        root.addView(loadingContainer)
        loadingOverlay = loadingContainer

        // Offline / Connection Error Overlay with Retry + Continue Offline
        val offlineContainer = FrameLayout(this).apply {
            setBackgroundColor(Color.parseColor("#F5F7FA"))
            visibility = View.GONE
            isClickable = true
        }
        val card = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            gravity = Gravity.CENTER_HORIZONTAL
            setPadding(dp(24), dp(28), dp(24), dp(28))
            background = GradientDrawable().apply {
                setColor(Color.WHITE)
                cornerRadius = dp(24).toFloat()
                setStroke(dp(1), Color.parseColor("#E2E8F0"))
            }
        }
        val title = TextView(this).apply {
            text = "Connection Unavailable"
            setTextColor(Color.parseColor("#101828"))
            textSize = 20f
            typeface = Typeface.DEFAULT_BOLD
            gravity = Gravity.CENTER
        }
        val body = TextView(this).apply {
            text = "Could not connect to the live FitPlanner server."
            setTextColor(Color.parseColor("#475467"))
            textSize = 14f
            gravity = Gravity.CENTER
            setPadding(0, dp(10), 0, dp(20))
        }
        offlineStatusText = body

        val retryBtn = Button(this).apply {
            text = "Retry Live Sync"
            setTextColor(Color.WHITE)
            isAllCaps = false
            background = GradientDrawable().apply {
                setColor(Color.parseColor("#1769FF"))
                cornerRadius = dp(12).toFloat()
            }
            setOnClickListener {
                hideOfflineOverlay()
                checkRemoteVersionAndLoad(forceReload = true)
            }
        }

        val offlineBtn = Button(this).apply {
            text = "Continue Offline (Saved App)"
            setTextColor(Color.parseColor("#101828"))
            isAllCaps = false
            background = GradientDrawable().apply {
                setColor(Color.parseColor("#F1F5F9"))
                cornerRadius = dp(12).toFloat()
            }
            setOnClickListener {
                hideOfflineOverlay()
                bridge?.webView?.loadUrl(localBundledUrl)
            }
        }

        val btnLp = LinearLayout.LayoutParams(
            ViewGroup.LayoutParams.MATCH_PARENT,
            dp(48)
        ).apply {
            topMargin = dp(10)
        }
        card.addView(title)
        card.addView(body)
        card.addView(retryBtn, btnLp)
        card.addView(offlineBtn, btnLp)

        offlineContainer.addView(
            card,
            FrameLayout.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT,
                ViewGroup.LayoutParams.WRAP_CONTENT,
                Gravity.CENTER
            ).apply {
                setMargins(dp(24), dp(24), dp(24), dp(24))
            }
        )
        root.addView(offlineContainer)
        offlineOverlay = offlineContainer
    }

    private fun showLoadingOverlay(message: String) {
        runOnUiThread {
            loadingMessageText?.text = message
            loadingOverlay?.visibility = View.VISIBLE
        }
    }

    private fun hideLoadingOverlay() {
        runOnUiThread {
            loadingOverlay?.visibility = View.GONE
        }
    }

    private fun showOfflineOverlay(message: String) {
        runOnUiThread {
            offlineStatusText?.text = message
            offlineOverlay?.visibility = View.VISIBLE
        }
    }

    private fun hideOfflineOverlay() {
        runOnUiThread {
            offlineOverlay?.visibility = View.GONE
        }
    }
}
