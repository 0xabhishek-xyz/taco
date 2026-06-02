# EAS + GitHub Actions setup

One-time setup. After this, the GitHub Actions workflows run automatically and
you stop scanning QR codes.

---

## What's in place

| Workflow | Trigger | What it does |
|---|---|---|
| `.github/workflows/ci.yml` | every push + PR | Typecheck + lint. Fast. |
| `.github/workflows/eas-update.yml` | every push to `main` | Publishes a JS-only OTA bundle to the `development` channel. Dev-client APK on your phone auto-fetches on next open. ~30 seconds. |
| `.github/workflows/eas-build.yml` | push to `main` with native-file change, OR manual trigger | Kicks off a new APK build on EAS Cloud (~20 min). You get an email when ready. |

---

## One-time setup (do this once)

### 1. Install new local deps

```powershell
cd "D:\claude projects\Taco"
npm install
```

This adds `expo-updates` and `expo-dev-client`.

### 2. Initialize EAS for the project

```powershell
eas update:configure
```

This authenticates with your Expo account, creates an `eas-update` URL for the
project, and writes the project ID + URL back into `app.json`. Run once.

It will edit two lines in `app.json` (replacing the `TO-BE-FILLED-BY-EAS-INIT`
placeholders):
- `extra.eas.projectId` — a uuid
- `updates.url` — `https://u.expo.dev/<projectId>`

Commit those edits.

### 3. Generate an EAS access token for GitHub Actions

A token lets GitHub Actions run `eas build` and `eas update` without your
password.

1. Visit https://expo.dev/accounts/0xabhishek.xyz/settings/access-tokens
2. Click **Create token**
3. Name it `github-actions-taco`, leave expiry as default
4. Click **Create** — copy the token (it shows only once)

### 4. Add the token + env-vars to GitHub repo secrets

1. Go to https://github.com/0xabhishek-xyz/taco/settings/secrets/actions
2. Click **New repository secret** for each:

| Secret name | Value |
|---|---|
| `EXPO_TOKEN` | the token from step 3 |
| `EXPO_PUBLIC_SUPABASE_URL` | `https://nigezpmjbazbkhcupzhf.supabase.co` |
| `EXPO_PUBLIC_SUPABASE_ANON_KEY` | (from your local `.env`) |
| `EXPO_PUBLIC_SENTRY_DSN` | (from your local `.env`) |

3. Click **Add secret** after each.

### 5. First EAS build (the only slow step)

In PowerShell:

```powershell
eas build --profile development --platform android
```

Wait 15-30 min. EAS will email you when done, or watch
https://expo.dev/accounts/0xabhishek.xyz/projects/taco/builds

When the build finishes, EAS gives you a link like
`https://expo.dev/artifacts/.../app-debug.apk`. On your phone, open that link
in Chrome → download → install. (You may need to enable "Install unknown apps"
for Chrome the first time.)

You now have a **Taco app icon** on your phone. No more Expo Go.

### 6. Start dev server in dev-client mode

```powershell
npx expo start --dev-client
```

Open the **Taco** app on your phone (not Expo Go). It will connect to Metro
just like Expo Go did.

---

## Day-to-day workflow

### When I push code

1. **JS-only changes** (95% of work) — within ~30s, GitHub Actions publishes
   the new bundle. Next time you open Taco, it auto-fetches. No action needed.
2. **Native-affecting changes** (rare — new permission, new native module) —
   GitHub Actions kicks off a new APK build. You'll get an email. Install the
   APK when convenient.

### When you want to develop yourself

```powershell
npx expo start --dev-client
```

Open Taco on phone → it connects to Metro → JS changes hot-reload as before.

### When something breaks

- **OTA bundle won't load**: open Taco, shake phone → Dev Menu → "Reload"
- **Native build failed**: check Actions tab on GitHub for the error
- **EAS quota exhausted**: free tier is 30 builds/month — should be plenty

---

## How to trigger a build manually

If you want a fresh APK without changing native code:

1. Go to https://github.com/0xabhishek-xyz/taco/actions
2. Click **EAS Build (new APK)** in the left sidebar
3. Click **Run workflow** → pick `development` → **Run workflow**

---

## What's next after this

Once you have the dev-client APK installed:
- Phase 2 sub-batch 2 (Kotlin SMS receiver) becomes possible
- Real SMS triggers the pipeline we built in sub-batch 1
- The Pending Cards Stack starts working with real-life signal
