# Taco — Installation Guide (Windows)

**Total time:** ~3 hours, mostly Android Studio downloads. **Skill needed:** zero — every step is copy-paste or click-through.

---

## Before you start

- You're on **Windows**. These instructions are Windows-specific. PowerShell commands assume `Windows + R` → `powershell` → Enter.
- You need **~20 GB of free disk space** (Android Studio + SDK + emulator system images are big).
- You need a **physical Android phone** for SMS testing later — emulator works for UI iteration but not for SMS / biometric / push notifications. Mid-range Redmi / Realme is fine. Doesn't have to happen today.
- **Run installers as Administrator** when prompted.

---

## Step 0 — Verify what you already have

Open **PowerShell** (Windows + R → `powershell` → Enter). Run:

```powershell
node -v
git --version
```

You should see something like `v20.x.x` and `git version 2.x.x`.

- If Node shows v18 or v16, upgrade — Expo SDK 51+ requires Node 20.
- If Node is missing entirely, download from: **https://nodejs.org/en/download/** → Windows Installer (.msi) → LTS version (currently 20.x).
- If Git is missing: **https://git-scm.com/download/win**

---

## Step 1 — Install JDK 17 (Temurin)

Android builds use Java. Use the JDK 17 LTS from Eclipse Adoptium (free, no Oracle account needed).

**Download:** https://adoptium.net/temurin/releases/?version=17

1. On that page, set:
   - **Operating System:** Windows
   - **Architecture:** x64
   - **Package Type:** JDK
   - **Version:** 17 — LTS
2. Download the **.msi** installer (filename will look like `OpenJDK17U-jdk_x64_windows_hotspot_17.0.x_x.msi`).
3. Run the installer. On the "Custom Setup" screen, **enable these two options** (they're off by default):
   - ✅ "Set JAVA_HOME variable"
   - ✅ "Add to PATH"
4. Click through Next → Install → Finish.

**Verify in a NEW PowerShell window** (old windows won't see the new env vars):

```powershell
java -version
echo $env:JAVA_HOME
```

You should see `openjdk version "17.0.x"` and a path like `C:\Program Files\Eclipse Adoptium\jdk-17.0.x-hotspot\`.

---

## Step 2 — Install Android Studio

This is the big one. Downloads ~1 GB, installs ~5 GB, then downloads another ~5–10 GB of SDK and emulator system images. Plan for an hour.

**Download:** https://developer.android.com/studio

1. Click "Download Android Studio" — accept the terms, download the .exe installer.
2. Run the installer. Accept defaults:
   - **Components to install:** Android Studio + Android Virtual Device (both checked)
   - **Install location:** default is fine (`C:\Program Files\Android\Android Studio`)
3. Wait through "Extracting..." and "Installing..."
4. Click Finish — it'll launch Android Studio.

**First launch:**
- "Import Android Studio settings": choose **"Do not import settings"**.
- Splash screen → Welcome wizard appears.
- **Setup wizard:**
  - Install Type: **Standard** (Custom is for power users)
  - UI theme: pick whatever (Darcula recommended for evening coding)
  - "Verify Settings" screen → click **Finish**
  - **Now it downloads the SDK** — this takes 5–15 minutes depending on bandwidth. Get coffee.
- When done: "Welcome to Android Studio" screen appears with "Projects" tab.

---

## Step 3 — Install the right Android SDK components

By default, Android Studio installs the latest SDK. We need to add a few specific things.

1. On the Android Studio welcome screen, click the **gear icon** (bottom-right) → **SDK Manager**.
2. **SDK Platforms tab:** check the following (anything else is optional):
   - ✅ Android 14.0 ("UpsideDownCake") — API Level 34
   - ✅ Android 8.0 ("Oreo") — API Level 26 (our minimum)
3. **SDK Tools tab:** check the following:
   - ✅ Android SDK Build-Tools 34
   - ✅ Android SDK Command-line Tools (latest)
   - ✅ Android Emulator
   - ✅ Android SDK Platform-Tools
   - ✅ Google Play Services
   - ✅ Intel x86 Emulator Accelerator (HAXM installer) — **only if you have Intel CPU**
   - ✅ Android Emulator hypervisor driver (installer) — **only if you have AMD CPU**
4. Click **Apply** → **OK** → accept licenses → **Next**. This downloads another 2–5 GB. Wait.

**Note where the SDK installed.** It'll show at the top of the SDK Manager window. Default is:
```
C:\Users\ABHIS\AppData\Local\Android\Sdk
```

Copy this path — you'll need it in Step 5.

---

## Step 4 — Create an Android emulator

1. From the Android Studio welcome screen: **More Actions** → **Virtual Device Manager**.
2. Click **Create Device** (+).
3. **Phone** category → pick **Pixel 6** → Next.
4. **System Image** screen:
   - Click the **Recommended** tab
   - Pick **UpsideDownCake** (API 34) with the **Google Play** target (not just "Google APIs" — you want Play Services for testing)
   - If there's a "Download" link next to it, click it → wait ~5 min for the system image to download → Next when done
5. **AVD configuration:**
   - Name: leave default ("Pixel 6 API 34")
   - Startup orientation: Portrait
   - Click **Show Advanced Settings**:
     - **RAM:** bump to 4096 MB (4 GB) if you have ≥16 GB RAM
     - **Internal Storage:** 4 GB
   - Click **Finish**
6. Back in Virtual Device Manager, click the **play icon ▶** next to your new device. Emulator should boot in ~30 seconds the first time, 10 seconds after.

If the emulator throws "VT-x is not enabled" or "Hyper-V conflict": **see Troubleshooting at the bottom of this doc.**

---

## Step 5 — Set environment variables

These are critical. Without them, `adb` doesn't work from PowerShell and Expo can't find the Android SDK.

1. Press **Windows key**, type **"environment variables"**, click **"Edit the system environment variables"**.
2. In the System Properties dialog → click **Environment Variables...** button at the bottom.
3. Under **"User variables for ABHIS"** (top panel) — click **New**:
   - **Variable name:** `ANDROID_HOME`
   - **Variable value:** `C:\Users\ABHIS\AppData\Local\Android\Sdk` (or wherever Android Studio installed it — verify in SDK Manager)
   - OK
4. JDK should already have set `JAVA_HOME` in Step 1. Confirm by scrolling the User Variables list — you should see `JAVA_HOME` pointing to your JDK install. If missing, add it manually:
   - **Variable name:** `JAVA_HOME`
   - **Variable value:** `C:\Program Files\Eclipse Adoptium\jdk-17.0.x-hotspot` (check actual path)
5. Now edit **PATH**. In the same User Variables panel, click **Path** → **Edit...** → **New**, and add these one at a time:
   - `%ANDROID_HOME%\platform-tools`
   - `%ANDROID_HOME%\emulator`
   - `%ANDROID_HOME%\tools`
   - `%ANDROID_HOME%\tools\bin`
   - `%JAVA_HOME%\bin` (might already be there from JDK installer)
6. Click **OK** on every dialog to close. **Restart PowerShell** for the new variables to take effect (close all PowerShell windows, open a new one).

**Verify in a fresh PowerShell window:**

```powershell
echo $env:ANDROID_HOME
echo $env:JAVA_HOME
adb --version
emulator -list-avds
```

Expected output:
- `ANDROID_HOME` shows the SDK path
- `JAVA_HOME` shows the JDK path
- `adb` shows `Android Debug Bridge version 1.0.41` (or similar)
- `emulator -list-avds` shows `Pixel_6_API_34` (the AVD you created)

If any of these fail, the env vars didn't stick — repeat Step 5 carefully.

---

## Step 6 — Install global npm packages

In PowerShell:

```powershell
npm install -g eas-cli
npm install -g expo-cli
```

`expo-cli` is mostly deprecated in favor of `npx expo`, but still useful for some legacy commands.

**Verify:**

```powershell
eas --version
```

Should show `eas-cli/x.x.x win32-x64 node-v20.x.x`.

---

## Step 7 — Create accounts

You need four. All free.

### 7.1 GitHub

If you already have one, skip. Otherwise:

**Sign up:** https://github.com/signup

- Use your real email (`abhishekkr711@gmail.com`)
- Pick a username (this will be your URL — `github.com/<username>/taco`)
- Verify email

**Create the Taco repo:**
1. Top-right `+` icon → **New repository**
2. Repository name: `taco`
3. Private (until you decide otherwise)
4. **Don't** add a README/gitignore/license — we'll set those up via the Expo template
5. Click **Create repository**
6. Copy the URL — it'll be `https://github.com/<your-username>/taco.git`

### 7.2 Supabase

**Sign up:** https://supabase.com/dashboard/sign-up

- Use GitHub login (fastest) or email
- Verify email

**Create the Taco project:**
1. **New Project** button
2. Project name: `taco`
3. Database password: **generate a strong one and SAVE IT in a password manager** (you'll need it for migrations later)
4. Region: **South Asia (Mumbai)** — `ap-south-1`
5. Pricing plan: **Free**
6. Click **Create new project**
7. Wait ~2 minutes for provisioning

**Find your project credentials** (you'll need these in Phase 0 Day 4):
1. In your project, left sidebar → **Settings** (gear) → **API**
2. Note these three values (don't share them in chat — they're secrets):
   - **Project URL** (looks like `https://xxxx.supabase.co`)
   - **anon public key** (long JWT)
   - **service_role key** (don't use in client app, only edge functions)

### 7.3 Sentry

**Sign up:** https://sentry.io/signup/

- Use GitHub login or email
- Verify email
- Pick the **Developer (free)** tier

**Create the Taco project:**
1. **+ Create Project**
2. Platform: **React Native**
3. Set alert frequency: default
4. Project name: `taco`
5. Team: default
6. Click **Create Project**
7. Copy the **DSN** shown on the next page — it's a URL starting with `https://...@...ingest.sentry.io/...`

### 7.4 Expo / EAS

Easiest to do via CLI. In PowerShell:

```powershell
eas login
```

- It'll prompt for an Expo account email/password
- If you don't have one, sign up first at: **https://expo.dev/signup**
- Then run `eas login` again with those credentials

**Verify:**

```powershell
eas whoami
```

Should show your Expo username.

---

## Step 8 — Final verification (the gauntlet)

Open a fresh PowerShell window and run each command. Every line should succeed.

```powershell
node -v                 # v20.x
npm -v                  # 10.x
git --version           # git version 2.x
java -version           # openjdk version "17.0.x"
adb --version           # Android Debug Bridge version 1.0.41
emulator -list-avds     # Pixel_6_API_34
eas --version           # eas-cli/x.x.x
eas whoami              # your-expo-username
echo $env:JAVA_HOME     # path to JDK 17
echo $env:ANDROID_HOME  # path to Android SDK
```

If all 10 pass, **you're ready for Phase 0 Day 1**.

---

## Step 9 — Optional but recommended

### 9.1 VS Code as a code viewer

Even though we're working in Cowork, you'll often want to inspect code locally — open files, see syntax highlighting, navigate the project. VS Code is free and the React Native ecosystem is built around it.

**Download:** https://code.visualstudio.com/Download → Windows User Installer

After install, open VS Code and install these extensions (Extensions tab on the left sidebar, search by name):

- **ESLint** (Microsoft)
- **Prettier** (Prettier)
- **Expo Tools** (Expo)
- **Error Lens** (Alexander)
- **GitLens** (GitKraken)
- **Path Intellisense**
- **Tailwind CSS IntelliSense** (we'll use NativeWind which is Tailwind-based)

### 9.2 Enable USB debugging on your phone (when you get one)

When you connect a real Android device:

1. On the phone: Settings → About phone → **tap "Build number" 7 times** (you'll see a "You are now a developer!" toast)
2. Settings → System → **Developer options** → enable **USB debugging**
3. Connect via USB to your PC → accept the "Allow USB debugging" prompt on the phone
4. Verify on PC:
   ```powershell
   adb devices
   ```
   Your phone should appear with status `device`

---

## Troubleshooting

### Emulator won't start ("VT-x not enabled" / "HAXM not installed" / "Hyper-V conflict")

The Android emulator needs hardware virtualization. On Windows:

1. **Enable virtualization in BIOS:**
   - Reboot, press the BIOS key during boot (usually F2, F10, Del, or Esc — varies by manufacturer)
   - Find the setting labeled **"Intel VT-x"**, **"AMD-V"**, or **"SVM Mode"** (under Advanced or CPU settings)
   - Enable it
   - Save and exit
2. **Windows Hyper-V conflict** (if you have Docker Desktop installed):
   - Open PowerShell as Administrator:
     ```powershell
     bcdedit /set hypervisorlaunchtype off
     ```
   - Restart computer
   - Note: this disables Hyper-V, which means Docker Desktop won't work until you flip it back with `bcdedit /set hypervisorlaunchtype auto`
3. **For Intel CPUs:** make sure you installed "Intel x86 Emulator Accelerator (HAXM)" in SDK Manager (Step 3). If not, install now and reboot.
4. **For AMD CPUs:** make sure you installed "Android Emulator hypervisor driver" in SDK Manager.

### `adb` command not found

PATH wasn't set correctly. Repeat Step 5 carefully — make sure you added `%ANDROID_HOME%\platform-tools` to your User PATH (not System PATH, and not just under a System variable). Restart PowerShell after.

### Android Studio crashes or hangs on startup

Usually low RAM or Hyper-V conflict. Close other apps. If it still happens, increase Android Studio's heap:

1. Help menu → **Edit Custom VM Options...**
2. Add lines:
   ```
   -Xms2g
   -Xmx4g
   ```
3. Restart Android Studio.

### `npm install -g eas-cli` fails with permission errors

Open PowerShell **as Administrator** and try again. If still failing:

```powershell
npm config set prefix "C:\Users\ABHIS\AppData\Roaming\npm"
```

Then re-run `npm install -g eas-cli`.

### Supabase project stuck "Setting up..."

Refresh the page after 5 minutes. Free-tier projects in Asia regions sometimes provision slowly. If still stuck after 15 minutes, delete and re-create.

---

## What you have when this is done

- ✅ Node 20 (already had)
- ✅ Git (already had)
- ✅ JDK 17 with `JAVA_HOME` set
- ✅ Android Studio + Android 14 SDK + Android 8 SDK + Build-Tools + Platform-Tools + Emulator
- ✅ Pixel 6 API 34 emulator created and tested
- ✅ `ANDROID_HOME` env var set + PATH updated for `adb` and `emulator`
- ✅ EAS CLI installed and logged in
- ✅ GitHub repo `taco` created (empty)
- ✅ Supabase project `taco` in Mumbai region (URL + anon key captured)
- ✅ Sentry project `taco` for React Native (DSN captured)
- ✅ Expo account + EAS authenticated
- ✅ (Optional) VS Code installed with extensions
- ✅ (Future) Real Android phone with USB debugging enabled

When the gauntlet in Step 8 passes, tell me **"toolchain ready"** in this chat and I'll start writing Phase 0 Day 1 — `package.json`, `tsconfig.json`, ESLint, Prettier, folder structure, theme tokens, navigation skeleton. We'll have a blank Taco app running on your emulator within an hour after that.

---

*Doc v1.0 · 24 May 2026 · Windows install guide for Taco personal build*
