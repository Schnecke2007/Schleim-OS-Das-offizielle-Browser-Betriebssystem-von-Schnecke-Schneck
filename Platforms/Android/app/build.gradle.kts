plugins {
    id("com.android.application")
    id("org.jetbrains.kotlin.android")
}

android {
    namespace = "de.schneckeschneck.schleimos"
    compileSdk {
        version = release(36) {
            minorApiLevel = 1
        }
    }

    buildFeatures {
        buildConfig = true
    }

    defaultConfig {
        applicationId = "de.schneckeschneck.schleimbrowser"
        minSdk = 26
        targetSdk = 35
        versionCode = 35
        versionName = "0.1.0-alpha35"
        buildConfigField("String", "GECKOVIEW_VERSION", "\"${providers.gradleProperty("geckoviewVersion").get()}\"")
        // One universal APK bundles the ABIs available in the pinned GeckoView AAR.
        // GeckoView 153 provides ARMv7, ARM64 and x86_64; 32-bit x86 is absent.
        ndk {
            abiFilters += listOf("armeabi-v7a", "arm64-v8a", "x86_64")
        }
    }

    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
        isCoreLibraryDesugaringEnabled = true
    }
    kotlin {
        compilerOptions {
            jvmTarget.set(org.jetbrains.kotlin.gradle.dsl.JvmTarget.JVM_17)
        }
    }

    signingConfigs {
        create("release") {
            val keystorePath = providers.environmentVariable("ANDROID_KEYSTORE_PATH").orNull
            storeFile = keystorePath?.let { file(it) }
            storePassword = providers.environmentVariable("ANDROID_KEYSTORE_PASSWORD").orNull
            keyAlias = providers.environmentVariable("ANDROID_KEY_ALIAS").orNull
            keyPassword = providers.environmentVariable("ANDROID_KEY_PASSWORD").orNull
        }
    }

    buildTypes {
        release {
            isMinifyEnabled = false
            signingConfig = signingConfigs.getByName("release")
        }
    }
}

/*
 * Use the repository's supplied Schleim Browser PNG as the actual Android
 * launcher icon. Keeping this in Gradle also makes local builds use the same
 * source image as GitHub Actions.
 */
val prepareLauncherIcon by tasks.registering {
    val sourceIcon = file("src/main/file_00000000f7dc8210993324a486df07ef.png")
    val fallbackIcon = file("../../extension/assets/icons/icon-512.png")
    val targetIcon = file("src/main/res/mipmap-xxxhdpi/ic_launcher.png")
    val oldIcon = file("src/main/res/mipmap-xxxhdpi/ic_launcher.webp")

    inputs.files(sourceIcon, fallbackIcon)
    outputs.file(targetIcon)

    doLast {
        val selectedIcon = if (sourceIcon.isFile) sourceIcon else fallbackIcon
        check(selectedIcon.isFile) {
            "No launcher icon source is available. Expected ${sourceIcon.path} or ${fallbackIcon.path}"
        }
        val header = selectedIcon.inputStream().use { input -> ByteArray(24).also { check(input.read(it) == it.size) } }
        check(
            header[0] == 0x89.toByte() &&
                header[1] == 0x50.toByte() &&
                header[2] == 0x4E.toByte() &&
                header[3] == 0x47.toByte()
        ) {
            "The selected launcher image is not a valid PNG: ${selectedIcon.path}"
        }
        targetIcon.parentFile.mkdirs()
        selectedIcon.copyTo(targetIcon, overwrite = true)
        oldIcon.delete()
        println("Schleim Browser launcher icon copied from ${selectedIcon.path}.")
    }
}

tasks.named("preBuild").configure {
    dependsOn(prepareLauncherIcon)
}

dependencies {
    implementation("androidx.core:core-ktx:1.15.0")
    implementation("org.mozilla.geckoview:geckoview:${providers.gradleProperty("geckoviewVersion").get()}")
    implementation("com.wireguard.android:tunnel:1.0.20260102")
    coreLibraryDesugaring("com.android.tools:desugar_jdk_libs:2.1.5")
}
