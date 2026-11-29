# Build and run guide

This repository already contains an `index.html` practice menu and static HTML pages. Vite serves those pages and builds the React periodic-table trainer without replacing the existing site.

## 1. Install Node.js and start the existing site

Install the current Node.js LTS release, then open a terminal at the repository root and check that Node.js and npm are available:

```powershell
node --version
npm --version
```

If the repository does not yet have a `package.json`, initialize one:

```powershell
npm init -y
```

Do not run `npm init` in this repository: it already has a `package.json`. Install its dependencies and start the development server:

```powershell
npm install
npm run dev
```

Vite prints a local URL, usually `http://localhost:5173/`. Open it in a browser to use the existing `index.html`. The periodic-table trainer is at `/chemistry/periodic-table.html`. In VS Code, the **Launch periodic-table trainer** debug configuration starts Vite and opens that page.

### Adding React to an existing HTML repo

For a different existing repository that does not already use React or Vite, install them without replacing its existing HTML:

```powershell
npm install react react-dom
npm install --save-dev vite @vitejs/plugin-react
```

Keep the existing `index.html` as the site's entry point. For a separate React page, add another HTML file containing a root element such as `<div id="root"></div>` and a module script that loads the React entry point. Configure Vite with the React plugin and list both HTML files as build inputs. This repository already has that setup in `vite.config.js` and `chemistry/periodic-table.html`.

## 2. First-time Capacitor setup

Capacitor wraps the built web app in native Android and iOS projects. This project already has Capacitor dependencies, configuration, and native project folders in `build/android/` and `build/ios/`; **do not run `npx cap add` again**.

For a new project that does not have Capacitor installed, install the packages:

```powershell
npm install @capacitor/core @capacitor/android @capacitor/ios
npm install --save-dev @capacitor/cli
```

Create `capacitor.config.json` with an app ID, name, web output folder, and native project paths. Then build the web app and add each native platform once:

```powershell
npm run build
npx cap add android
npx cap add ios
npx cap sync
```

In this repository, Capacitor is configured in `capacitor.config.json`: web files go to `build/web/`, the Android project is in `build/android/`, and the iOS project is in `build/ios/`. The Vite build deliberately uses `build/web/` so it does not erase the native projects.

## 3. Update the web app and sync native projects

After changing HTML, CSS, JavaScript, or React code, rebuild the web assets and sync them into both native projects:

```powershell
npm run mobile:sync
```

This runs `npm run build` followed by `npx cap sync`. To sync just one platform:

```powershell
npm run android:sync
npm run ios:sync
```

The commands above prepare and synchronize the projects; they do not, on their own, create a signed store-ready app.

## 4. Android APK or AAB

Android builds require Android Studio, an Android SDK, and JDK 17 or newer. After `npm run mobile:sync`, a debug APK can be built from PowerShell:

```powershell
Push-Location build\android
.\gradlew.bat assembleDebug
Pop-Location
```

The installable debug file is:

```text
build/android/app/build/outputs/apk/debug/app-debug.apk
```

For a release APK or Android App Bundle (AAB), open `build/android/` in Android Studio and choose **Build > Generate Signed Bundle / APK**. A release must be signed with a signing key. Keep the keystore and passwords private and out of source control.

Alternatively, Capacitor's release build command accepts signing options. For example, to request an APK:

```powershell
npx cap build android --androidreleasetype APK --keystorepath <KEYSTORE_PATH> --keystorepass <KEYSTORE_PASSWORD> --keystorealias <KEY_ALIAS> --keystorealiaspass <KEY_PASSWORD>
```

The signed release APK is written under:

```text
build/android/app/build/outputs/apk/release/
```

For Google Play, generate an **AAB** instead. Capacitor's default Android release type is AAB; its output is under `build/android/app/build/outputs/bundle/release/`. Android Studio's signed-build wizard also offers APK and AAB.

## 5. iOS app and IPA

iOS builds require **macOS and Xcode**. Windows can hold and sync the iOS project but cannot compile or sign it.

On a Mac, sync the web app and open the project:

```sh
npm run mobile:sync
npx cap open ios
```

In Xcode, select the `App` scheme, configure signing with an Apple developer team, choose a device or generic iOS destination, then use **Product > Archive** and **Distribute App** to export a signed `.ipa`.

Capacitor can also build and export from a macOS terminal when Xcode automatic signing and a developer team are configured:

```sh
npx cap build ios --xcode-team-id YOUR_APPLE_TEAM_ID
```

The exported IPA is placed in:

```text
build/ios/App/output/
```

An `.ipa` is the iOS distribution package; **iOS does not use `.apk` files**. Xcode may also produce an `.xcarchive` during archiving. For development on a simulator, Xcode runs the app as an `.app`; an exported `.ipa` is used for installation/distribution on iOS devices.

## Build artifact summary

| Platform/output | File type | Location |
| --- | --- | --- |
| Web site | HTML, CSS, JavaScript | `build/web/` |
| Android debug install | `.apk` | `build/android/app/build/outputs/apk/debug/app-debug.apk` |
| Android signed release | `.apk` | `build/android/app/build/outputs/apk/release/` |
| Android Play Store release | `.aab` | `build/android/app/build/outputs/bundle/release/` |
| iOS signed distribution | `.ipa` | `build/ios/App/output/` |
| iOS archive (Xcode) | `.xcarchive` | Xcode archive location; exported from Xcode as `.ipa` |

This workspace previously verified the web build and Capacitor sync. It does not have the Android SDK/JDK 17 or macOS/Xcode needed to produce the native APK or IPA locally.
