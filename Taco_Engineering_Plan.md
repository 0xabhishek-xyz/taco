# Taco — Engineering Plan

| | |
|---|---|
| **Document** | v1.0 — initial engineering plan |
| **Date** | 24 May 2026 |
| **Stack** | React Native + Expo (managed → bare via dev client) + Supabase + TanStack Query |
| **Target** | Android first (min API 26 / Android 8). iOS deferred. |
| **Estimated total** | ~30.5 weeks solo full-time; ~14–16 months evenings/weekends |
| **Companion docs** | `Taco_v1_Feature_Spec.docx` (scope) · `Taco_Design_Brief.docx` (design system) |

---

## 0. Before you write a single line of code

### 0.1 Developer prerequisites — install in this order

You're on Windows (D:\ paths confirm). Here's the install order that doesn't bite you later.

| Tool | Version | Why | How |
|---|---|---|---|
| **Node.js** | 20.x LTS | Expo SDK 51+ requires Node 20 | Download from nodejs.org or use `nvm-windows` |
| **Git** | latest | Version control | git-scm.com |
| **VS Code** | latest | IDE (Cursor is fine too, see below) | code.visualstudio.com |
| **Java JDK** | 17 | Android builds need it | adoptium.net (Temurin 17 LTS) |
| **Android Studio** | latest | Android SDK + emulator + Logcat | developer.android.com/studio |
| **Android SDK** | API 26 minimum, API 34 target | Inside Android Studio SDK Manager | Install via Android Studio |
| **Android Emulator** | Pixel 6, API 34 | Local testing | Inside Android Studio AVD Manager |
| **EAS CLI** | latest | Cloud builds for Android binaries | `npm install -g eas-cli` |
| **Expo CLI** | (no global install) | Use `npx expo` instead | comes with project |

**Environment variables to set on Windows:**
- `JAVA_HOME` → wherever you installed JDK 17 (e.g. `C:\Program Files\Eclipse Adoptium\jdk-17.0.x-hotspot`)
- `ANDROID_HOME` → `C:\Users\ABHIS\AppData\Local\Android\Sdk`
- Add to `PATH`: `%ANDROID_HOME%\platform-tools` (for `adb`), `%ANDROID_HOME%\emulator`, `%JAVA_HOME%\bin`

**Verify it all worked:**
```powershell
node -v          # v20.x.x
npm -v           # 10.x.x
git --version
java -version    # openjdk 17.x
adb --version
emulator -version
```

If any of those fail, fix before moving on. Expo errors when the toolchain is half-set are nightmarish.

### 0.2 A physical Android device

Buy or borrow a real mid-range Android (Redmi/Realme, ₹15–20k segment). The emulator works for UI but **SMS reading, biometric auth, push notifications behave differently on real hardware**. You'll need a real device for:
- SMS parser testing (you'll send yourself dummy SMS via `adb shell am broadcast`)
- Biometric/fingerprint testing
- Real-world push notification latency
- Battery and thermal behaviour

Enable Developer Options → USB Debugging on the device.

### 0.3 Accounts to create

| Service | Why | Free tier OK? |
|---|---|---|
| **Supabase** | Database, auth, storage, edge functions | Yes — free tier handles v1 beta easily |
| **Google Cloud** | Google Sign-In OAuth + Calendar API | Yes — generous free tier |
| **GitHub** | Source control + CI | Yes |
| **Expo / EAS** | Cloud builds (signed APKs / AAB for Play Store) | Yes for hobby tier; ~$29/month when you need priority builds |
| **Sentry** | Production error tracking | Yes — 5k events/month free |
| **Google Play Console** | Store submission | $25 one-time, defer until Phase 5 |
| **Twilio** (optional) | If you build the OTP flow yourself instead of Supabase phone auth | Pay-as-you-go |

**Set up the first three (Supabase, Google Cloud, GitHub) today.** The rest can wait.

### 0.4 VS Code extensions you actually want

- **ESLint** (Microsoft)
- **Prettier** (Prettier)
- **React Native Tools** (Microsoft)
- **Expo Tools** (Expo)
- **Tailwind CSS IntelliSense** (only if you go with NativeWind — see decision below)
- **Supabase** (official extension — has SQL schema preview)
- **Error Lens** (Alexander) — shows errors inline, life-changing
- **GitLens** (GitKraken)
- **Path Intellisense**
- **Auto Rename Tag**
- **Pretty TypeScript Errors** (yoavbls)

**AI-assisted coding:** Strongly recommend Cursor (cursor.sh) over plain VS Code for this project — its inline Claude/GPT autocomplete will save you days on the parser code and the Reanimated animations. Cursor is a fork of VS Code so all extensions above work.

### 0.5 Hardware notes

- **Min spec for development:** 16GB RAM, SSD, decent CPU. The Android emulator is hungry.
- **Recommended:** 32GB RAM if you're going to keep Android Studio + emulator + VS Code + browser + Supabase studio open simultaneously.

---

## 1. Decisions to make before coding

### 1.1 Already locked (from prior docs)

- **Stack:** React Native + Expo + Supabase + TanStack Query
- **Platform:** Android first, min API 26
- **Language:** TypeScript
- **Auth:** Google Sign-In primary + email/password + mobile OTP fallback
- **Privacy:** On-device SMS parsing; only structured transaction data syncs to cloud
- **Brand colours:** cream `#EFE9D7` · teal `#1A4845` · orange `#FF6E33` · mint `#97C5B0`
- **Logo:** at `assets/logo.png`
- **Font:** Quicksand
- **Icons:** Phosphor (mixed weights)

### 1.2 Decisions to make this week

| Decision | My recommendation | Alternatives |
|---|---|---|
| Navigation | **Expo Router v3** (file-based routes) | React Navigation v6 (more flexible but more boilerplate) |
| Styling | **NativeWind v4** (Tailwind for RN) | StyleSheet (verbose) · Restyle (typed) · Tamagui (heavyweight) |
| State (client) | **Zustand** (tiny, no boilerplate) | Redux Toolkit (overkill) · Jotai (atomic) |
| State (server) | **TanStack Query v5** (already locked) | — |
| Forms | **React Hook Form** + Zod | Formik (slower) |
| Date | **date-fns** + date-fns-tz | Day.js (smaller) · Luxon (heavy) |
| Animations | **Reanimated 3** + Moti | — (Reanimated 3 is non-negotiable for the Pending Stack) |
| Testing | **Jest** + React Native Testing Library; **Maestro** for E2E | Detox (E2E, more setup) |
| Lint/format | **ESLint** (airbnb-rn or expo preset) + **Prettier** | — |
| Env vars | **expo-constants** + EAS Secrets | Manual .env (no good for secrets) |
| Storage (local) | **expo-sqlite** for transactions + **expo-secure-store** for tokens | AsyncStorage (string-only, slower) |
| HTTP | **Supabase JS client** + direct fetch where needed | Axios (mostly redundant w/ Supabase client) |
| Logging | **Custom logger** wrapping console + Sentry breadcrumbs | — |
| Notifications | **expo-notifications** + **expo-task-manager** for background | OneSignal (third-party, more features) |
| Image picker | **expo-image-picker** | — |
| Biometric | **expo-local-authentication** | react-native-biometrics (similar) |
| SMS reading | **Custom native module** (Java/Kotlin) wrapped in Expo dev client. Expo Go won't work past Phase 2. | react-native-android-sms-listener (unmaintained) |
| PDF parsing | **react-native-pdf** for display; server-side parsing via Supabase Edge Function (PDF→text via `pdf-parse`) | On-device parsing is unreliable for varied bank PDF formats |
| Calendar | **expo-calendar** | Google Calendar SDK directly (more work) |
| Voice (Phase 4) | **react-native-whisper** OR Android native SpeechRecognizer | — |

**The critical fork:** **Expo Go vs Dev Client.** You'll start with Expo Go for Phase 0–1, but **the moment you add the SMS native module (Phase 2), you must switch to a custom dev client built with EAS Build.** Plan for this — schedule the dev client setup in the first week of Phase 2.

### 1.3 Decisions to defer

| Decision | When | Why defer |
|---|---|---|
| Monorepo vs single repo | Single repo for v1. Reconsider if iOS gets a separate codebase. | YAGNI |
| Pricing tier (freemium model) | After beta signal | Don't optimise for revenue before product-market fit |
| Custom illustrations | Phase 5 | Phase 0–4 can use Phosphor + simple shapes |
| Dark mode | Post-v1 | Brief explicitly defers |
| OCR on receipts | v1.1 | Spec defers |
| iOS | Phase 6 | Out of v1 scope |

---

## 2. Things to be aware of (Taco-specific gotchas)

### 2.1 SMS permission on Android is HARD

This is the biggest engineering and policy risk in the project. Read this whole section before you start Phase 2.

- Google Play restricts `READ_SMS` and `RECEIVE_SMS` permissions to apps that are the user's **default SMS app** OR can prove they need it.
- Taco isn't a messaging app — so you must submit a **SMS Permission Declaration Form** to Google Play justifying why you need the permission. Approval is not automatic. Allow 2–4 weeks for review.
- The Declaration Form must show:
  - Concrete user benefit (yes — we have it)
  - That data is processed on-device (yes — we are)
  - That you can't accomplish the feature any other way (yes — bank statement upload is the alternative for users who deny SMS permission, but it's manual and not real-time)
- **If Google denies the permission**, your fallback is statement-upload-only — but the entire Pending Cards Stack flow loses its magic. Build statement upload first as a Phase 1 backup so you're not dead in the water.
- **Test the SMS native module on a real device** — emulators don't reliably deliver SMS broadcasts.
- **You'll write a Kotlin BroadcastReceiver** that listens for `android.provider.Telephony.SMS_RECEIVED`, extracts the message body, and posts it to a JS bridge for parsing.

### 2.2 On-device parsing is a privacy commitment

- SMS contents must NEVER leave the device. Only the structured output (amount, merchant, account, direction, timestamp) goes to Supabase.
- Your Supabase schema should NOT have a `raw_sms` column — even encrypted. The temptation is real; resist it. If you ever need the raw SMS for debugging the parser, store it in a local-only debug log that explicitly never syncs.
- Document this in your Privacy Policy verbatim. Indian users care about this.

### 2.3 Bank parser variations

- HDFC, ICICI, SBI all format transaction SMSes differently. And within each bank, the format changes across:
  - Card (debit vs credit)
  - UPI (sent vs received)
  - NEFT / IMPS
  - Reversal / refund
  - Bill payment
- Plan to **collect 50–100 real SMS samples per bank** before writing the parser. Ask 2–3 friends to forward you their last month of bank SMSes (with permission). Build the parser test suite from real samples.
- Use **regex per pattern type, not one mega-regex per bank**. Maintainable.
- Plan for parser updates — banks change formats. Versioning the parser library is important.

### 2.4 The Pending Cards Stack motion is non-trivial

- The swipe-confirm + spring-off + reshuffle animation is what makes the app feel magical. It's also one of the harder things in Reanimated 3.
- Budget **2 full weeks** in Phase 2 just for the Stack motion. Don't underestimate this.
- Use `react-native-gesture-handler` for the swipe gesture + Reanimated 3 for the spring physics.
- Test on a lower-end Android — the 120fps spring on a Pixel 8 will be 45fps on a Redmi 9.
- Build a `prefers-reduced-motion` variant from day one.

### 2.5 Indian number formatting

- `₹1,25,000` not `₹125,000` (lakhs convention).
- JavaScript's `Intl.NumberFormat` does this correctly with locale `en-IN`. Use it everywhere. Build a small utility wrapper:
  ```ts
  export const inr = (n: number) => new Intl.NumberFormat('en-IN', {
    style: 'currency', currency: 'INR', maximumFractionDigits: 0
  }).format(n);
  ```
- Tabular numerals — Quicksand has them built in. Apply `font-variant-numeric: tabular-nums` (RN: `fontFeatureSettings: 'tnum'`).

### 2.6 Supabase Row Level Security from day zero

- Enable RLS on every table the moment you create it. Default-deny.
- Standard policy template:
  ```sql
  CREATE POLICY "users can only see their own X"
  ON public.transactions
  FOR ALL USING (auth.uid() = user_id);
  ```
- Test RLS by querying as different users in Supabase Studio. A missing policy = silent data leak.

### 2.7 Offline-first sync conflicts

- Two devices logged into the same account editing the same transaction = conflict. Rare in v1 (single user), but plan for it:
  - Last-write-wins on transaction edits is acceptable for v1
  - Add a `updated_at` column to every row
  - The local SQLite is the source of truth between syncs; Supabase is the cloud mirror
- Build a local mutation queue that flushes on reconnect. Use `expo-network` to detect connectivity.

### 2.8 Calendar API requires extra OAuth scope

- For Feature A (Calendar-aware bucket suggestion), you need `https://www.googleapis.com/auth/calendar.readonly` scope on top of basic Google Sign-In.
- This bumps Google's consent screen verification. **Submit for verification in Phase 2, not Phase 3** — verification can take 4–6 weeks.

### 2.9 Reanimated 3 SSR-style worklets

- Reanimated 3 worklets run on the UI thread. They can't access regular JS variables directly.
- Common mistake: trying to call `setState` from inside a `useAnimatedStyle` — won't work, will crash.
- Use `runOnJS` to bridge UI-thread → JS-thread. Read the Reanimated 3 docs carefully before writing the Pending Stack.

### 2.10 Play Store account deletion requirement (Brief §5 + spec §6.0)

- Non-negotiable: you must offer in-app account deletion that purges all user data.
- Implement this in Phase 0 as part of auth scaffolding. It's tempting to defer; don't. Easier to build correctly when the data model is small.

---

## 3. Repository structure

Single repo. Recommended layout:

```
taco/
├── README.md
├── package.json
├── app.json                       # Expo config
├── eas.json                       # EAS Build profiles (dev / preview / prod)
├── tsconfig.json
├── .eslintrc.js
├── .prettierrc
├── .gitignore
├── .env.example                   # template — never commit real .env
├── babel.config.js
├── metro.config.js
│
├── app/                           # Expo Router routes
│   ├── _layout.tsx                # Root layout, theme provider, auth gate
│   ├── (auth)/
│   │   ├── _layout.tsx
│   │   ├── sign-in.tsx
│   │   ├── sign-up.tsx
│   │   ├── otp.tsx
│   │   └── permission-explainer.tsx
│   ├── (app)/
│   │   ├── _layout.tsx            # Bottom tabs
│   │   ├── (tabs)/
│   │   │   ├── day.tsx
│   │   │   ├── month.tsx
│   │   │   ├── budget.tsx
│   │   │   └── more.tsx
│   │   ├── pending.tsx            # Pending Cards Stack (modal)
│   │   ├── transaction/[id].tsx
│   │   └── settings/
│   │       ├── index.tsx
│   │       ├── accounts.tsx
│   │       ├── clients.tsx
│   │       └── privacy.tsx
│   └── lock.tsx                   # App lock screen
│
├── components/                    # Reusable UI primitives
│   ├── card/
│   │   ├── PendingCard.tsx
│   │   ├── PendingCard.stories.tsx
│   │   └── PendingCard.test.tsx
│   ├── toggle/
│   │   └── BucketToggle.tsx
│   ├── trust/
│   │   └── TrustRing.tsx
│   ├── chart/
│   │   ├── MiniTrend.tsx
│   │   └── DonutBudget.tsx
│   └── ui/                        # primitives — Button, Pill, ChipTile, etc.
│
├── lib/
│   ├── supabase/
│   │   ├── client.ts              # Supabase client setup
│   │   └── types.ts               # generated from schema (npx supabase gen types typescript)
│   ├── auth/
│   ├── theme/
│   │   ├── tokens.ts              # All design tokens
│   │   ├── colors.ts
│   │   └── typography.ts
│   ├── utils/
│   │   ├── inr.ts                 # Indian currency formatter
│   │   ├── date.ts                # date helpers
│   │   └── logger.ts              # console wrapper + Sentry breadcrumbs
│   └── stores/                    # Zustand stores
│       ├── pendingStack.ts
│       ├── settings.ts
│       └── lock.ts
│
├── features/                      # Domain logic, hooks, queries
│   ├── transactions/
│   │   ├── api.ts                 # CRUD via Supabase + TanStack Query
│   │   ├── hooks.ts               # usePendingTransactions, useDayTransactions
│   │   └── types.ts
│   ├── trust/
│   │   ├── tiers.ts               # Tier logic (Apprentice → Master)
│   │   ├── variance.ts            # ±25% variance check
│   │   └── promotion.ts           # promotion/demotion rules
│   ├── parser/
│   │   ├── hdfc.ts                # HDFC SMS patterns
│   │   ├── icici.ts
│   │   ├── sbi.ts
│   │   ├── index.ts               # Router that picks the right parser
│   │   └── __tests__/             # 100+ real SMS samples per bank
│   ├── reimbursable/
│   ├── refund-match/
│   ├── duplicate-detect/
│   ├── calendar-aware/
│   ├── cash-pool/
│   ├── budgets/
│   └── notifications/
│
├── native/                        # Custom native modules
│   └── sms-receiver/              # Kotlin BroadcastReceiver + JS bridge
│       └── android/...
│
├── supabase/
│   ├── migrations/                # SQL migrations, numbered
│   ├── seed.sql                   # local dev seed data
│   └── functions/                 # Edge functions
│       ├── parse-statement/       # PDF → transactions
│       └── on-credit-detect-refund/
│
├── assets/
│   ├── logo.png                   # already there
│   ├── fonts/
│   └── illustrations/             # bespoke SVG for empty/error states (Phase 5)
│
├── scripts/                       # one-off dev scripts
│   ├── send-test-sms.ps1          # adb broadcast SMS to emulator
│   └── seed-merchants.ts
│
└── docs/
    ├── data-model.md              # Schema diagram + RLS policies
    ├── parser-formats.md          # Documented SMS patterns per bank
    └── trust-ladder.md            # Tier promotion/demotion rules
```

---

## 4. Phase 0 — Foundation (~1.5 weeks)

**Goal:** Project initialised, schema deployed, auth working, app lock working, app opens to a blank home shell on a real device.

### Day 1 (Mon) — Repo + Expo init
- Create GitHub repo `taco`
- `npx create-expo-app@latest taco --template default` (TypeScript template)
- Add `.eslintrc.js`, `.prettierrc`, `.gitignore`
- First commit: "init"
- Push to GitHub
- Create branch protection on `main` (no direct push)

### Day 2 — TypeScript, lint, format, folder structure
- Configure `tsconfig.json` strict mode
- Add ESLint preset `eslint-config-expo` + Prettier integration
- Add npm scripts: `lint`, `lint:fix`, `format`, `typecheck`
- Create the folder structure from §3 (empty folders with `.gitkeep`)
- Add basic `README.md`

### Day 3 — Expo Router, navigation skeleton, theme
- Install `expo-router`, configure
- Create `app/_layout.tsx` with `Stack` navigator
- Create `app/(auth)/sign-in.tsx` and `app/(app)/(tabs)/day.tsx` as empty stubs
- Build `lib/theme/tokens.ts` with colours, typography, spacing from the design lock
- Wrap root layout in a `ThemeProvider` context
- Install Quicksand via `expo-font`
- Install Phosphor RN icons — `@phosphor-icons/react-native`
- Verify on Android emulator: empty home screen loads, tabs nav works

### Day 4 — Supabase project + initial schema
- Create Supabase project (region: `ap-south-1` Mumbai)
- Run schema migrations (in `supabase/migrations/0001_initial.sql`):
  ```sql
  -- users (managed by Supabase auth.users)
  -- accounts (id, user_id, name, bank, last4, default_bucket)
  -- categories (id, user_id, name, icon, is_business_friendly, sort_order)
  -- merchants (id, user_id, canonical_name, normalized_name)
  -- merchant_patterns (id, merchant_id, amount_min, amount_max, time_of_day_band, category_id, bucket, trust_tier)
  -- transactions (id, user_id, account_id, merchant_id, pattern_id, amount, direction, category_id, bucket, code, reimbursable_client_id, notes, occurred_at, source, status, refund_pair_id, possible_duplicate_of, cash_pool_source_id, voice_captured, calendar_evidence, created_at, updated_at)
  -- clients (id, user_id, name, default_upi_id)
  -- cash_pool_entries (id, user_id, account_id, amount, source, occurred_at)
  -- budgets (id, user_id, scope_type, scope_id, monthly_limit, created_at)
  -- receipt_blobs (id, transaction_id, storage_path, size_bytes, created_at)
  -- refund_pairs (id, debit_txn_id, credit_txn_id, paired_at)
  ```
- Enable RLS on every table with `auth.uid() = user_id` policies
- Generate TypeScript types: `npx supabase gen types typescript --local > lib/supabase/types.ts`

### Day 5 — Supabase auth + Google Sign-In
- Set up Google OAuth in Google Cloud Console (Web client + Android client with SHA-1)
- Configure Supabase Auth → Google provider with the Web client ID
- Install `@react-native-google-signin/google-signin`
- Build sign-in screen with Google button + email fallback
- Mobile OTP via Supabase phone auth (configure Twilio or AWS SNS in Supabase)
- Build session persistence with `expo-secure-store`
- Test: full sign-in flow works on real device

### Day 6 — Biometric/PIN app lock
- Install `expo-local-authentication`
- Build `app/lock.tsx` screen — biometric prompt + PIN fallback
- Integrate into root layout: if user has app lock enabled and app foregrounded after >5 min, route to lock screen
- Settings toggle for biometric vs PIN
- PIN setup flow (6 digits, hashed with bcrypt before storing in Supabase)

### Day 7 — Account deletion flow (Play Store requirement)
- Build Settings → Privacy → Delete account
- Confirmation modal with 7-day grace period (industry standard)
- Edge function `delete-user-data` that purges all user_id rows + auth.users row + storage objects
- Test as a real user

### Days 8–9 — Bare home shell + bottom tabs + theme polish
- Build the bottom tab nav with Day / Month / Budget / More
- Empty states for each tab ("No transactions yet")
- Style with locked tokens
- Test on real device + emulator + landscape

### Day 10 — Sentry, observability, CI
- Install `@sentry/react-native`, hook into root layout
- Set up GitHub Actions workflow: `lint`, `typecheck`, `test` on every PR
- EAS Build dev profile configured
- First TestFlight-equivalent internal build for Android

**Phase 0 deliverables:**
- Repo on GitHub with CI green
- Supabase project with schema + RLS
- App installs on real Android, signs in via Google, locks behind biometric, shows empty tabs
- Account deletion works end-to-end
- Sentry catches a thrown error in production build

---

## 5. Phase 1 — Manual baseline (~4 weeks)

**Goal:** A working expense tracker with manual entry only. No SMS yet. User can add a transaction, categorise it, bucket it, see it in the day view.

### Week 1 — Day view + transaction list
- Build `app/(app)/(tabs)/day.tsx` with the horizontal date strip and transaction list
- Build `components/card/TransactionRow.tsx` (the row in the day list)
- Set up TanStack Query: `useDayTransactions(date)` hook
- Skeleton loading state
- Empty state ("Nothing logged for this day")
- Filter chips: All / Personal / Business

### Week 2 — Manual entry sheet
- Build the + FAB on every screen
- Bottom sheet (use `@gorhom/bottom-sheet`)
- Form fields: amount (numeric keypad), merchant, category picker, bucket toggle, date, notes
- React Hook Form + Zod validation
- "Save" and "Save and add another"
- Test: add 10 transactions, see them in the day view

### Week 3 — Categories, accounts, merchant memory (basic)
- Settings → Accounts (add bank account / card with default bucket)
- 15 starter categories seeded on first sign-in
- Custom category creation
- Merchant memory: typing a merchant name auto-suggests last-used category/bucket from local SQLite
- Apply learning: confirmed transactions update merchant_patterns silently

### Week 4 — App lock polish, edge cases, real-data testing
- Settings → App lock (toggle biometric, set/change PIN, auto-lock timer)
- Edge cases: amount = 0, very long merchant names, duplicate detection (basic)
- Test with 100 manually-entered transactions
- Performance check: Day view loads in <100ms

**Phase 1 deliverables:**
- Manual entry works end-to-end
- 15 starter categories + custom categories
- Personal/Business toggle with stickiness
- App lock with biometric + PIN
- Day view shows transactions grouped by date

---

## 6. Phase 2 — Ingestion + confirm (~7 weeks)

**Goal:** SMS auto-parse for HDFC + ICICI + SBI, real-time notifications, the Pending Cards Stack, the basic Trust Ladder, refund/duplicate detection, bank statement upload.

### Week 1 — SMS native module + dev client
- Eject from Expo Go: build a custom dev client with EAS Build
- Write Kotlin `SmsReceiver.kt` (BroadcastReceiver) in `native/sms-receiver/android/`
- Bridge to JS via `NativeEventEmitter`
- Test: send an SMS via `adb shell am broadcast`, see it logged in JS
- Request `READ_SMS` + `RECEIVE_SMS` permissions with pre-explainer screen

### Week 2 — HDFC parser + parser test framework
- Collect 50+ real HDFC SMS samples (from friends/personal)
- Write `features/parser/hdfc.ts` with regex patterns for: card debit, UPI sent, UPI received, NEFT credit, ATM withdrawal, reversal
- Jest tests against every sample
- Aim for 95%+ parse accuracy on the test set

### Week 3 — ICICI + SBI parsers
- Same approach as HDFC for ICICI
- Same for SBI
- `features/parser/index.ts` router: detect bank from sender (SMS sender ID), dispatch to right parser
- Unified parser output: `ParsedTransaction { amount, direction, account_hint, merchant_hint, occurred_at }`

### Week 4 — Push notifications + rich notification actions
- Set up `expo-notifications`
- On SMS arrival, parser runs → creates Pending transaction → fires local notification
- Rich notification with action buttons: Got it / Not mine / Open Stack
- Test SLA: SMS arrives → notification appears within 2 seconds
- Notification icon: monochrome silhouette of logo (Android strips colour)

### Week 5 — Pending Cards Stack UI + Reanimated swipe
- Build `app/(app)/pending.tsx` modal route
- Auto-launch logic: on app open with ≥3 pending, route here
- `components/card/PendingCard.tsx` using the locked design (T3 toggle, B3 buttons, TL1 trust, S2 stack)
- Reanimated 3 swipe gesture: right = confirm, left = dismiss, tap = edit
- Spring physics on card exit + next card spring forward
- Progress dots at the bottom
- Empty state when last card cleared ("All caught up")

### Week 6 — Trust Ladder (basic single-axis)
- `features/trust/tiers.ts` with the four-tier promotion logic
- `features/trust/variance.ts` with ±25% rolling average check
- Silent auto-log path for Trusted/Master merchants
- Spot-check logic for variance trips
- Trust display: small chip on Pending Card, full bar on Card Detail
- Test: confirm same merchant 6 times, watch it climb tiers

### Week 7 — Refund auto-cancel + twin sniffer + statement upload
- `features/refund-match/index.ts`: on credit SMS, scan last 7 days for matching debit
- `features/duplicate-detect/index.ts`: on debit, scan last 5 min for twin
- Both fire user-prompt notifications
- Bank statement upload: file picker → upload to Supabase Storage → edge function parses PDF/CSV → returns transaction list → user reviews + bulk-imports
- De-dup against existing SMS-captured transactions (same merchant + same amount + same date)

**Phase 2 deliverables:**
- SMS auto-parse works end-to-end on real device
- Pending Cards Stack auto-launches and feels smooth
- Trust Ladder promotes/demotes correctly
- Refund + duplicate detection fire with user confirmation
- Bank statement upload + de-dup works

---

## 7. Phase 3 — Intelligence (~9 weeks)

| Week | Workstream |
|---|---|
| 1–2 | Multi-axis Trust Ladder (merchant × account × amount × time-of-day patterns) |
| 3 | Merchant disambiguation card (inline "Same as usual / Different this time") |
| 4 | Calendar-aware bucket suggestion (Google Calendar integration + heuristic) |
| 5 | Cash withdrawal trail (cash pool entries + FIFO draw + "Cash on hand" tile) |
| 6 | Reimbursable mode (Bill back to client toggle + client list + match-credit detection) |
| 7 | Recurring transaction auto-detect (after 3 occurrences + cadence) |
| 8 | Bank statement parser improvements + edge cases |
| 9 | Stabilisation week (bug fixes, performance) |

---

## 8. Phase 4 — Insight + auxiliaries (~6 weeks)

| Week | Workstream |
|---|---|
| 1 | Month view + category breakdown chart (donut) |
| 2 | Budgets: per-category + per-bucket smart caps + 80%/100% alerts |
| 3 | CSV export with FY date range + CA-ready column format |
| 4 | Weekly digest + monthly close notifications + unspent-cash nudge |
| 5 | Voice capture for cash (long-press FAB → Whisper on-device → pre-filled entry) |
| 6 | Receipt photo bin (camera → encrypted local storage → 📎 indicator) + Streaks |

---

## 9. Phase 5 — Polish + ship (~3 weeks)

| Week | Workstream |
|---|---|
| 1 | Onboarding flow (welcome carousel, SMS permission pre-explainer, account setup, optional statement backfill, tutorial coach marks) |
| 2 | Empty states + error states (illustrations from a freelancer or AI image gen), app icon at all adaptive sizes, splash screen |
| 3 | Play Store listing copy + screenshots + feature graphic, SMS permission Declaration Form, Privacy Policy + ToS, beta build via internal testing track |

---

## 10. Debugging setup

### 10.1 Tools

- **React Native Debugger / React DevTools** — install standalone app, attach via dev menu
- **Reactotron** — for state inspection (Zustand, TanStack Query cache) + API request timeline. `npm install --save-dev reactotron-react-native`
- **Flipper** — Facebook's mobile debugger, attaches to Metro. Useful for layout inspection, network, AsyncStorage
- **Sentry** — production errors with stack traces + breadcrumbs. Free 5k events/month
- **Supabase Studio** — built-in logs panel for SQL queries, auth events, edge function invocations
- **Android Studio Logcat** — for native-side debugging (SMS receiver crashes)
- **Charles Proxy / Proxyman** — HTTPS traffic inspection if you suspect network issues

### 10.2 Logging strategy

Write a wrapper from day one:
```ts
// lib/utils/logger.ts
import * as Sentry from '@sentry/react-native';

const isDev = __DEV__;

export const log = {
  debug: (msg: string, ctx?: object) => isDev && console.log(`[DEBUG] ${msg}`, ctx),
  info: (msg: string, ctx?: object) => {
    console.log(`[INFO] ${msg}`, ctx);
    Sentry.addBreadcrumb({ message: msg, level: 'info', data: ctx });
  },
  warn: (msg: string, ctx?: object) => {
    console.warn(`[WARN] ${msg}`, ctx);
    Sentry.addBreadcrumb({ message: msg, level: 'warning', data: ctx });
  },
  error: (msg: string, err?: Error, ctx?: object) => {
    console.error(`[ERROR] ${msg}`, err, ctx);
    Sentry.captureException(err || new Error(msg), { extra: ctx });
  },
};
```

Never use raw `console.log` after day one. Always go through the wrapper.

### 10.3 Testing strategy by feature

| Feature | Test approach |
|---|---|
| Parsers | Unit tests with 100+ real SMS samples per bank. Fail CI if any sample regresses. |
| Trust Ladder | Unit tests on promotion/demotion logic with mock transaction sequences |
| Pending Stack | Visual regression with Storybook + Chromatic (paid). Manual smoke test on real device |
| Notifications | Manual on real device — emulators are unreliable |
| Refund/duplicate match | Unit tests on matcher algorithms with edge cases (off-by-1, off-by-5%, off-by-7 days) |
| Auth flows | E2E via Maestro on a real device (10-minute setup, free) |
| Account deletion | E2E via Maestro — critical that this works |
| Offline sync | Unit + manual: turn airplane mode on, do stuff, turn off, verify sync |

### 10.4 How to test SMS without real bank SMSes

```powershell
# Send a fake HDFC debit SMS to the emulator
adb shell am broadcast -a android.provider.Telephony.SMS_RECEIVED `
  --es sender "HDFCBK" `
  --es body "Spent Rs.670 on HDFC Bank Card xx4521 at HP PETROL PUMP on 24-05-26. Avl Lmt: Rs.45000. Not you? Call 18002586161"
```

Build a `scripts/send-test-sms.ps1` helper that takes a sample name and fires the matching broadcast.

### 10.5 Real device debugging

- Connect via USB, enable USB debugging
- `npx expo start --dev-client` → scan QR or auto-connect
- `adb logcat | grep -i taco` for native logs
- Shake the device → Dev Menu → Open React DevTools

---

## 11. CI/CD strategy

### GitHub Actions on PR

```yaml
name: PR
on: [pull_request]
jobs:
  check:
    runs-on: ubuntu-latest
    steps:
      - checkout
      - setup-node@v4 with node-version: 20
      - npm ci
      - npm run lint
      - npm run typecheck
      - npm run test -- --ci
```

### EAS Build profiles (`eas.json`)

```jsonc
{
  "build": {
    "development": {
      "developmentClient": true,
      "distribution": "internal",
      "android": { "buildType": "apk" }
    },
    "preview": {
      "distribution": "internal",
      "android": { "buildType": "apk" }
    },
    "production": {
      "android": { "buildType": "app-bundle" }
    }
  }
}
```

- Use `development` profile for daily dev builds with the SMS module
- Use `preview` for internal testers (sharable APK link)
- Use `production` for Play Store AAB

### EAS Update for over-the-air JS updates

Once you're past Phase 2 and have real users, OTA updates let you ship JS-only fixes without going through the Play Store review. Configure once in Phase 2.

### Versioning

- Semantic versioning: `1.0.0` = first beta. Bump minor on features, patch on fixes.
- Android `versionCode` auto-incremented by EAS

---

## 12. What to do TODAY (Sunday, 24 May 2026)

In order:

1. **Install Node 20 LTS** (~10 min)
2. **Install Git** (~5 min)
3. **Install VS Code or Cursor** (~5 min)
4. **Install JDK 17** + set `JAVA_HOME` (~15 min)
5. **Install Android Studio + SDK + create a Pixel 6 API 34 emulator** (~45 min — slow downloads)
6. **Create GitHub account if you don't have one, create repo `taco`** (~5 min)
7. **Create Supabase account, create project in `ap-south-1` Mumbai region** (~5 min)
8. **Create Google Cloud account, create project, enable Identity Toolkit API for OAuth** (~15 min)
9. **Run `npx create-expo-app@latest taco --template default --typescript`** in `D:\claude projects\` (~5 min)
10. **`cd taco` then `npx expo start` and open in the emulator** — confirm "Hello World" runs

If steps 1–10 take less than 3 hours and everything works, you're set. If anything fails, stop and debug before continuing — half-installed toolchains create days of frustration later.

Tomorrow we start writing actual code.

---

## What I'd want you to think about right now

| Question | Why |
|---|---|
| Have you ever shipped a React Native app before? | If no, budget +30% time on Phase 0–1 for learning curve |
| Are you comfortable writing Kotlin for the SMS receiver, or do you want me to write it? | The native module is the riskiest part of Phase 2 |
| Do you want to use Cursor (AI-assisted IDE) or plain VS Code? | Cursor with Claude will save you weeks |
| Are you OK paying ~$30/month for EAS priority builds during active dev? | Free tier has queue waits that slow iteration |
| Will you have a designer create custom illustrations for empty/error states, or use AI image gen, or skip until v1.1? | Affects Phase 5 timeline |

---

*Document version 1.0 · 24 May 2026 · Engineering plan to take Taco from zero to beta in ~30 weeks.*
