plugins {
  alias(libs.plugins.android.application)
  alias(libs.plugins.compose.compiler)
  alias(libs.plugins.kotlin.serialization)
}

// Upload signing: a per-app <APP>_UPLOAD_* value wins, then the account-level ANDROID_UPLOAD_* value.
// <APP> is the application ID in upper snake case. Each key is read as a Gradle property
// (-P, ORG_GRADLE_PROJECT_*, ~/.gradle/gradle.properties, or gradle.properties); when that
// is missing or blank, the environment variable is used. Keep these values out of version control.
val uploadSigningPrefix = "io.cbnventures.brandedshortlinks".uppercase().replace('.', '_')
val uploadSigningValue: (String) -> String? = { name ->
  listOf("${uploadSigningPrefix}_UPLOAD_$name", "ANDROID_UPLOAD_$name").firstNotNullOfOrNull { key ->
    providers.gradleProperty(key).orNull?.takeIf { it.isNotBlank() } ?: providers.environmentVariable(key).orNull?.takeIf { it.isNotBlank() }
  }
}
val uploadStoreFile = uploadSigningValue("STORE_FILE")?.let { path ->
  if (path.startsWith("~/")) System.getProperty("user.home") + path.substring(1) else path
}

android {
  namespace = "io.cbnventures.brandedshortlinks"
  compileSdk = 37

  defaultConfig {
    applicationId = "io.cbnventures.brandedshortlinks"
    minSdk = 24
    targetSdk = 36
    versionCode = 22
    versionName = "2.3.0"
  }

  signingConfigs {
    if (uploadStoreFile != null) {
      create("upload") {
        storeFile = file(requireNotNull(uploadStoreFile))
        storePassword = uploadSigningValue("STORE_PASSWORD")
        keyAlias = uploadSigningValue("KEY_ALIAS")
        keyPassword = uploadSigningValue("KEY_PASSWORD")
      }
    }
  }

  buildTypes {
    release {
      if (uploadStoreFile != null) {
        signingConfig = signingConfigs.getByName("upload")
      }
      isMinifyEnabled = false
      proguardFiles(getDefaultProguardFile("proguard-android-optimize.txt"), "proguard-rules.pro")
    }

    debug {
      applicationIdSuffix = ".debug"
    }
  }

  compileOptions {
    sourceCompatibility = JavaVersion.VERSION_17
    targetCompatibility = JavaVersion.VERSION_17
  }

  buildFeatures {
    compose = true
    aidl = false
    buildConfig = false
    shaders = false
  }

  packaging {
    resources {
      excludes += "/META-INF/{AL2.0,LGPL2.1}"
    }
  }
}

kotlin {
    jvmToolchain(17)
}

dependencies {
  val composeBom = platform(libs.androidx.compose.bom)
  implementation(composeBom)

  // Core Android dependencies.
  implementation(libs.androidx.core.ktx)
  implementation(libs.androidx.lifecycle.runtime.ktx)
  implementation(libs.androidx.activity.compose)

  // Architecture components.
  implementation(libs.androidx.lifecycle.runtime.compose)
  implementation(libs.androidx.lifecycle.viewmodel.compose)

  // Compose.
  implementation(libs.androidx.compose.ui)
  implementation(libs.androidx.compose.ui.tooling.preview)
  implementation(libs.androidx.compose.material3)

  // QR code scanning through Google Play services (no camera permission).
  implementation(libs.play.services.code.scanner)

  // Play services pulls in androidx.fragment 1.0.0, which Google Play flags as
  // outdated. Requiring a current version replaces it at build time.
  implementation(libs.androidx.fragment)

  // Serialization.
  implementation(libs.kotlinx.serialization.json)

  // The one-time editing purchase through Google Play Billing.
  implementation(libs.play.billing)

  // QR code for a new access token's setup link (encoding only, Apache 2.0).
  implementation(libs.zxing.core)

  // Tooling.
  debugImplementation(libs.androidx.compose.ui.tooling)

  // Local tests: JUnit and coroutines.
  testImplementation(libs.junit)
  testImplementation(libs.kotlinx.coroutines.test)

  // Navigation.
  implementation(libs.androidx.navigation3.ui)
  implementation(libs.androidx.navigation3.runtime)
  implementation(libs.androidx.lifecycle.viewmodel.navigation3)

  // Tablet list and detail panes. Pinned above the Compose BOM's adaptive version
  // so all three modules resolve to the same release.
  implementation(libs.androidx.compose.material3.adaptive)
  implementation(libs.androidx.compose.material3.adaptive.layout)
  implementation(libs.androidx.compose.material3.adaptive.navigation3)
}
