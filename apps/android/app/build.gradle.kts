plugins {
  alias(libs.plugins.android.application)
  alias(libs.plugins.compose.compiler)
  alias(libs.plugins.kotlin.serialization)
}

val uploadStoreFile = providers.gradleProperty("BSL_UPLOAD_STORE_FILE")
  .orElse(providers.environmentVariable("BSL_UPLOAD_STORE_FILE"))
  .orElse(providers.gradleProperty("ANDROID_UPLOAD_STORE_FILE"))
  .orElse(providers.environmentVariable("ANDROID_UPLOAD_STORE_FILE"))
val uploadStorePassword = providers.gradleProperty("BSL_UPLOAD_STORE_PASSWORD")
  .orElse(providers.environmentVariable("BSL_UPLOAD_STORE_PASSWORD"))
  .orElse(providers.gradleProperty("ANDROID_UPLOAD_STORE_PASSWORD"))
  .orElse(providers.environmentVariable("ANDROID_UPLOAD_STORE_PASSWORD"))
val uploadKeyAlias = providers.gradleProperty("BSL_UPLOAD_KEY_ALIAS")
  .orElse(providers.environmentVariable("BSL_UPLOAD_KEY_ALIAS"))
  .orElse(providers.gradleProperty("ANDROID_UPLOAD_KEY_ALIAS"))
  .orElse(providers.environmentVariable("ANDROID_UPLOAD_KEY_ALIAS"))
val uploadKeyPassword = providers.gradleProperty("BSL_UPLOAD_KEY_PASSWORD")
  .orElse(providers.environmentVariable("BSL_UPLOAD_KEY_PASSWORD"))
  .orElse(providers.gradleProperty("ANDROID_UPLOAD_KEY_PASSWORD"))
  .orElse(providers.environmentVariable("ANDROID_UPLOAD_KEY_PASSWORD"))
val uploadSigningConfigured = listOf(
  uploadStoreFile,
  uploadStorePassword,
  uploadKeyAlias,
  uploadKeyPassword,
).all { property -> property.isPresent }

android {
  namespace = "io.cbnventures.brandedshortlinks"
  compileSdk = 36

  defaultConfig {
    applicationId = "io.cbnventures.brandedshortlinks"
    minSdk = 24
    targetSdk = 36
    versionCode = 13
    versionName = "2.2.3"
  }

  signingConfigs {
    if (uploadSigningConfigured) {
      create("upload") {
        storeFile = file(uploadStoreFile.get())
        storePassword = uploadStorePassword.get()
        keyAlias = uploadKeyAlias.get()
        keyPassword = uploadKeyPassword.get()
      }
    }
  }

  buildTypes {
    release {
      signingConfig = signingConfigs.findByName("upload")
      isMinifyEnabled = false
      proguardFiles(getDefaultProguardFile("proguard-android-optimize.txt"), "proguard-rules.pro")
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

  // Serialization.
  implementation(libs.kotlinx.serialization.json)

  // Tooling.
  debugImplementation(libs.androidx.compose.ui.tooling)

  // Local tests: JUnit and coroutines.
  testImplementation(libs.junit)
  testImplementation(libs.kotlinx.coroutines.test)

  // Navigation.
  implementation(libs.androidx.navigation3.ui)
  implementation(libs.androidx.navigation3.runtime)
  implementation(libs.androidx.lifecycle.viewmodel.navigation3)
}
