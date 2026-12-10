#!/usr/bin/env node
/**
 * Configures the Capacitor-generated `android/` project with FitPlanner AI's
 * native Kotlin WebView Hybrid shell, security configs, Android 16 (API 36) SDK targets,
 * hardware pedometer service, reminders, FileProvider backup export, and live WEB_APP_URL.
 *
 * Idempotent: safe to run repeatedly locally and in CI after `npx cap add android` / `npx cap sync android`.
 */
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');
const ANDROID_DIR = path.join(ROOT, 'android');
const OVERLAY_DIR = path.join(ROOT, 'android-hybrid');

if (!fs.existsSync(ANDROID_DIR)) {
  console.log('[android-hybrid] `android/` directory not found. Run `npx cap add android` first.');
  process.exit(0);
}

const pkg = JSON.parse(fs.readFileSync(path.join(ROOT, 'package.json'), 'utf8'));
const appVersion = pkg.version || '2.5.0';

const DEFAULT_PRODUCTION_WEB_URL =
  'https://ais-pre-apc6wvfmvyau2qey4cgc2l-676545731868.asia-southeast1.run.app';

// Validate live HTTPS web URL for automatic Web-to-APK sync
let webAppUrl = (
  process.env.FITPLANNER_WEB_URL ||
  process.env.APP_URL ||
  DEFAULT_PRODUCTION_WEB_URL
)
  .trim()
  .replace(/\/+$/, '');
if (webAppUrl && !webAppUrl.startsWith('https://')) {
  console.warn('[android-hybrid] Ignoring non-HTTPS web URL:', webAppUrl);
  webAppUrl = DEFAULT_PRODUCTION_WEB_URL;
}

// 1. Copy Kotlin sources & XML resources from android-hybrid/ into android/
function copyRecursive(src, dest) {
  if (!fs.existsSync(src)) return;
  const stat = fs.statSync(src);
  if (stat.isDirectory()) {
    fs.mkdirSync(dest, { recursive: true });
    for (const entry of fs.readdirSync(src)) {
      copyRecursive(path.join(src, entry), path.join(dest, entry));
    }
  } else {
    fs.mkdirSync(path.dirname(dest), { recursive: true });
    fs.copyFileSync(src, dest);
  }
}

copyRecursive(
  path.join(OVERLAY_DIR, 'app', 'src', 'main'),
  path.join(ANDROID_DIR, 'app', 'src', 'main')
);

// Remove template Java MainActivity if MainActivity.kt is present
const javaMain = path.join(ANDROID_DIR, 'app', 'src', 'main', 'java', 'com', 'fitplanner', 'ai', 'MainActivity.java');
if (fs.existsSync(javaMain)) {
  fs.unlinkSync(javaMain);
}

// 2. Update android/variables.gradle to target Android 16 (API 36) & support minSdk 24
const variablesGradlePath = path.join(ANDROID_DIR, 'variables.gradle');
if (fs.existsSync(variablesGradlePath)) {
  let vars = fs.readFileSync(variablesGradlePath, 'utf8');
  vars = vars
    .replace(/minSdkVersion\s*=\s*\d+/g, 'minSdkVersion = 24')
    .replace(/compileSdkVersion\s*=\s*\d+/g, 'compileSdkVersion = 36')
    .replace(/targetSdkVersion\s*=\s*\d+/g, 'targetSdkVersion = 36');
  fs.writeFileSync(variablesGradlePath, vars, 'utf8');
}

// 3. Enable Kotlin Gradle plugin in android/build.gradle
const rootGradlePath = path.join(ANDROID_DIR, 'build.gradle');
if (fs.existsSync(rootGradlePath)) {
  let rootGradle = fs.readFileSync(rootGradlePath, 'utf8');
  if (!rootGradle.includes('kotlin-gradle-plugin')) {
    rootGradle = rootGradle.replace(
      /(dependencies\s*\{)/,
      `$1\n        classpath "org.jetbrains.kotlin:kotlin-gradle-plugin:2.0.21"`
    );
    fs.writeFileSync(rootGradlePath, rootGradle, 'utf8');
  }
}

// 4. Configure android/app/build.gradle with Kotlin plugin, BuildConfig.FITPLANNER_WEB_URL, and versionName
const appGradlePath = path.join(ANDROID_DIR, 'app', 'build.gradle');
if (fs.existsSync(appGradlePath)) {
  let appGradle = fs.readFileSync(appGradlePath, 'utf8');
  if (!appGradle.includes("apply plugin: 'kotlin-android'")) {
    appGradle = appGradle.replace(
      /apply plugin:\s*['"]com\.android\.application['"]/,
      `apply plugin: 'com.android.application'\napply plugin: 'kotlin-android'`
    );
  }
  appGradle = appGradle.replace(/versionName\s+["'][^"']*["']/, `versionName "${appVersion}"`);

  // Ensure buildFeatures.buildConfig = true and FITPLANNER_WEB_URL BuildConfig field
  const escapedUrl = webAppUrl.replace(/"/g, '\\"');
  const buildConfigLine = `        buildConfigField "String", "FITPLANNER_WEB_URL", "\\"${escapedUrl}\\""`;
  if (appGradle.includes('FITPLANNER_WEB_URL')) {
    appGradle = appGradle.replace(
      /.*FITPLANNER_WEB_URL.*/,
      buildConfigLine
    );
  } else {
    appGradle = appGradle.replace(
      /(defaultConfig\s*\{)/,
      `$1\n${buildConfigLine}`
    );
  }

  if (!appGradle.includes('buildFeatures')) {
    appGradle = appGradle.replace(
      /(android\s*\{)/,
      `$1\n    buildFeatures {\n        buildConfig = true\n    }`
    );
  }

  if (!appGradle.includes('org.jetbrains.kotlin:kotlin-stdlib')) {
    appGradle = appGradle.replace(
      /(dependencies\s*\{)/,
      `$1\n    implementation "org.jetbrains.kotlin:kotlin-stdlib:2.0.21"`
    );
  }

  fs.writeFileSync(appGradlePath, appGradle, 'utf8');
}

// 5. Patch AndroidManifest.xml cleanly with permissions, security config, services, receivers & FileProvider
const manifestPath = path.join(ANDROID_DIR, 'app', 'src', 'main', 'AndroidManifest.xml');
if (fs.existsSync(manifestPath)) {
  let xml = fs.readFileSync(manifestPath, 'utf8');

  const permissions = [
    '<uses-permission android:name="android.permission.INTERNET" />',
    '<uses-permission android:name="android.permission.ACCESS_NETWORK_STATE" />',
    '<uses-permission android:name="android.permission.CAMERA" />',
    '<uses-permission android:name="android.permission.VIBRATE" />',
    '<uses-permission android:name="android.permission.ACTIVITY_RECOGNITION" />',
    '<uses-permission android:name="android.permission.POST_NOTIFICATIONS" />',
    '<uses-permission android:name="android.permission.FOREGROUND_SERVICE" />',
    '<uses-permission android:name="android.permission.FOREGROUND_SERVICE_HEALTH" />',
    '<uses-permission android:name="android.permission.RECEIVE_BOOT_COMPLETED" />',
    '<uses-feature android:name="android.hardware.camera" android:required="false" />',
    '<uses-feature android:name="android.hardware.camera.front" android:required="false" />',
    '<uses-feature android:name="android.hardware.sensor.stepcounter" android:required="false" />',
  ];

  for (const perm of permissions) {
    if (!xml.includes(perm)) {
      xml = xml.replace('<application', `    ${perm}\n\n    <application`);
    }
  }

  // Enforce networkSecurityConfig and disable cleartext traffic
  if (!xml.includes('android:networkSecurityConfig')) {
    xml = xml.replace(
      '<application',
      '<application\n        android:networkSecurityConfig="@xml/network_security_config"\n        android:usesCleartextTraffic="false"'
    );
  } else {
    xml = xml.replace(/android:usesCleartextTraffic="true"/g, 'android:usesCleartextTraffic="false"');
  }

  // Add native components inside <application>
  const nativeComponents = [];
  if (!xml.includes('WorkoutForegroundService')) {
    nativeComponents.push(
      `        <service
            android:name=".WorkoutForegroundService"
            android:exported="false"
            android:foregroundServiceType="health" />`
    );
  }
  if (!xml.includes('ReminderReceiver')) {
    nativeComponents.push(
      `        <receiver
            android:name=".ReminderReceiver"
            android:exported="false" />`
    );
  }
  if (!xml.includes('BootReceiver')) {
    nativeComponents.push(
      `        <receiver
            android:name=".BootReceiver"
            android:exported="false">
            <intent-filter>
                <action android:name="android.intent.action.BOOT_COMPLETED" />
            </intent-filter>
        </receiver>`
    );
  }

  if (nativeComponents.length > 0) {
    xml = xml.replace('</application>', `${nativeComponents.join('\n\n')}\n    </application>`);
  }

  // Ensure FileProvider points to @xml/file_paths if Capacitor uses file_paths.xml (merging safely)
  if (!xml.includes('androidx.core.content.FileProvider')) {
    xml = xml.replace(
      '</application>',
      `        <provider
            android:name="androidx.core.content.FileProvider"
            android:authorities="\${applicationId}.fileprovider"
            android:exported="false"
            android:grantUriPermissions="true">
            <meta-data
                android:name="android.support.FILE_PROVIDER_PATHS"
                android:resource="@xml/file_paths" />
        </provider>
    </application>`
    );
  }

  fs.writeFileSync(manifestPath, xml, 'utf8');
}

// Merge file_paths.xml with Capacitor's default file_paths if needed
const capFilePaths = path.join(ANDROID_DIR, 'app', 'src', 'main', 'res', 'xml', 'file_paths.xml');
if (fs.existsSync(capFilePaths)) {
  let fp = fs.readFileSync(capFilePaths, 'utf8');
  if (!fp.includes('backup_exports')) {
    fp = fp.replace('</paths>', '    <cache-path name="backup_exports" path="exports/" />\n</paths>');
    fs.writeFileSync(capFilePaths, fp, 'utf8');
  }
}

// 6. Ensure gradle.properties configures Android 16 compileSdk compatibility cleanly
const gradlePropsPath = path.join(ANDROID_DIR, 'gradle.properties');
if (fs.existsSync(gradlePropsPath)) {
  let gp = fs.readFileSync(gradlePropsPath, 'utf8');
  if (!gp.includes('android.suppressUnsupportedCompileSdk')) {
    gp += '\nandroid.suppressUnsupportedCompileSdk=36\n';
    fs.writeFileSync(gradlePropsPath, gp, 'utf8');
  }
}

console.log(
  `[android-hybrid] Configured com.fitplanner.ai (v${appVersion}, compileSdk=36, minSdk=24, liveUrl=${webAppUrl || 'bundled-offline'})`
);
