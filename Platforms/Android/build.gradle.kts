buildscript {
    repositories {
        google()
        mavenCentral()
    }
    dependencies {
        // AGP 9.3.1 defaults to Kotlin 2.2.10. GeckoView's transitive
        // AndroidX dependencies publish Kotlin 2.4 metadata, so pin the
        // compatible Kotlin Gradle Plugin explicitly.
        classpath("org.jetbrains.kotlin:kotlin-gradle-plugin:2.4.21")
    }
}

plugins {
    id("com.android.application") version "9.3.1" apply false
}
