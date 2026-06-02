# Taco — Personal Build Plan

| | |
|---|---|
| **Document** | v1.1 — personal-build scope, locked picks applied |
| **Date** | 24 May 2026 |
| **Premise** | You're building this for yourself first. No Play Store, no other users, no policy review, no marketing. |
| **Banks** | **HDFC + SBI** (locked) — skip ICICI parser. |
| **Reimbursable mode** | **Dropped** from v1. Revisit if you start freelancing. |
| **Workflow** | Build from Cowork (this chat). Claude writes files directly to project; user runs Metro + EAS locally. |
| **Companion docs** | `Taco_Engineering_Plan.md` (the commercial-grade version) · `Taco_v1_Feature_Spec.docx` (full feature scope) |

---

## Why this doc exists

The original engineering plan assumed a public Play Store launch. That assumption added ~14 weeks of work that doesn't apply when you're the only user. This doc is the leaner path that gets you a daily-driver app that genuinely improves your life — without spending three months on policy paperwork and store assets.

**Same product vision, smaller surface area.**

---

## What changes when it's just for you

### Drop entirely

| Originally planned | Why it's gone |
|---|---|
| Google Play SMS Permission Declaration Form (2–4 week wait) | Sideload your own APK — no store, no policy review |
| OAuth consent screen verification for Google Calendar | Calendar API works without verification for your own Google account when added as a test user |
| Google Sign-In OAuth flow (Web + Android client IDs, SHA-1 keystore) | Just use email/password. Or skip auth entirely — see Phase 1 |
| Mobile OTP (Twilio / Supabase phone auth) | Email/password is fine for one user |
| Account deletion flow as a polished feature | Drop the table in Supabase if you ever want to start over |
| Privacy Policy + Terms of Service | Not needed for personal use |
| App icon at all adaptive sizes + splash + store screenshots + feature graphic | Default Expo icon for now. Polish later if you ever publish. |
| Onboarding wizard (welcome carousel, permission explainer, tutorial coach marks) | You know what the app does. Skip. |
| Empty-state illustrations | Plain text empty states work fine for personal use |
| Multi-bank parser breadth | Build a parser for YOUR bank(s) only. HDFC OR ICICI OR SBI — not all three. |
| Beta testing with ≥5 users for ≥2 weeks | You are the beta test |
| Notifications channel configuration polish | Single channel is fine |
| Weekly digest, monthly close prompts (Phase 4) | Defer until you actually miss them in daily use |
| Custom illustrations | Phosphor icons everywhere for v1 |
| Voice capture (Phase 4) | Defer — keyboard manual entry is fine for cash |
| Streaks (Phase 4) | Defer — solve real problems first |

### Keep

| Feature | Why it still matters |
|---|---|
| The Pending Cards Stack | The killer interaction. The reason you're building this. |
| SMS parser for your bank(s) | Your daily-use need |
| Trust Ladder (multi-axis) | What makes the app smart over time |
| Reimbursable mode | You said you freelance — this earns its keep fast |
| Cash withdrawal trail | Useful for personal cash spending |
| Refund auto-cancel | Annoying enough manually that the feature pays for itself |
| Twin-transaction sniffer | Petrol pump duplicates happen — saves your sanity |
| Calendar-aware suggestion | Lovely UX touch, and you're the test user |
| Manual entry path | Always needed |
| Day view + Month view | Core reporting |
| CSV export with FY range | You'll need this in March 2027 for your CA |
| Biometric/PIN app lock | Privacy from anyone borrowing your phone |
| App-wide Sentry | Your future self will thank you |

### Result

**Timeline shrinks from ~30.5 weeks to ~16 weeks.** Solo full-time: ~4 months. Solo evenings/weekends: ~8–9 months. You ship something usable in week 7.

---

## Slim requirements

### Tools (essential)

Install in this order:

1. **Node 20 LTS** + npm — node.js.org
2. **Git** — git-scm.com
3. **JDK 17** — adoptium.net (Temurin)
4. **Android Studio + SDK + a Pixel 6 API 34 emulator**
5. **Cursor** (cursor.sh) — Claude/GPT-powered IDE; will accelerate you 2–3× especially for parser regex and Reanimated worklets
6. **EAS CLI**: `npm install -g eas-cli` (for building the APK you'll sideload to your own phone)
7. **Drizzle Kit** (later — for SQLite migrations)

**Set env vars on Windows:** `JAVA_HOME`, `ANDROID_HOME`, plus `%ANDROID_HOME%\platform-tools` on PATH.

### Accounts (essential)

| Service | Why | Cost |
|---|---|---|
| **GitHub** | Source control + backup | Free |
| **Supabase** (Mumbai region) | Database + auth + cross-device sync | Free tier handles you forever |
| **Sentry** | Production error tracking — your future self debugging at 11pm | Free 5k events/month |
| **Expo / EAS** | Cloud builds (signed APKs) | Free hobby tier is fine for personal use |

### Real Android device

Same advice — emulator for UI iteration, real device for SMS / biometric / push notification testing. **You'll sideload the APK directly: `adb install -r app-release.apk`** — no Play Store needed.

### What you can skip entirely

- Google Cloud project (no OAuth verification needed)
- Google Play Console ($25 — skip)
- Twilio (no OTP)
- Custom illustrator / designer (use Phosphor icons)
- Domain name + landing page

---

## Architecture for quality

This is the meat of this doc. These architectural decisions cost the same time upfront whether the app is for one user or one million — but they massively change how it feels to build and to use.

### 1. Local-first with SQLite as the source of truth ⭐

**The single most important architectural decision.** Don't make the network round-trip the critical path for anything.

- **`expo-sqlite` is your primary database.** Every read goes to local SQLite. Always.
- **Supabase is the sync/backup layer.** Writes happen locally first, then queue for cloud sync.
- **Result:** the app opens in <100ms regardless of network. Pending cards confirm instantly. You can use it on a plane.

Implementation:
```
write flow:    UI → mutate SQLite → optimistic UI update → queue for Supabase sync
read flow:     UI → query SQLite via TanStack Query → render
sync flow:     background task → flush local queue → pull remote changes → reconcile
```

For sync conflict resolution at single-user scale: **last-write-wins on `updated_at`**. Don't overthink it.

This is the single largest perceived-quality multiplier in the entire stack.

### 2. Domain-driven folder structure (not file-type) ⭐

Don't organise by `components/`, `hooks/`, `utils/`. Organise by domain:

```
features/
├── transactions/       # everything about transactions
│   ├── repository.ts   # DB access
│   ├── hooks.ts        # React hooks
│   ├── types.ts        # TS types
│   ├── components/     # UI for this domain only
│   └── __tests__/
├── trust-ladder/
├── sms-parser/
├── refund-match/
├── duplicate-detect/
├── reimbursable/
├── cash-pool/
└── calendar-aware/
```

When you come back to this code in 4 months and want to fix something about refund matching, **everything for that feature is in one folder**. You don't have to traverse three directories to follow a flow.

### 3. Pure functions for business logic ⭐

Every interesting decision — Trust Ladder promotion, variance check, refund match, duplicate detection, calendar-aware suggestion, cash-pool draw — should be a **pure function**, not buried in a React component or hook.

```ts
// features/trust-ladder/promotion.ts
export function shouldPromote(
  current: TrustTier,
  confirmations: ConfirmationEvent[]
): TrustTier {
  // pure logic; no DB, no state, no side effects
}
```

Why this matters:
- **Trivially testable.** Unit tests with mocked inputs run in milliseconds.
- **Trivially refactorable.** You can rewrite the engine without touching UI.
- **Trivially debuggable.** Pass it a known input, get a known output.

Resist the temptation to put logic inside `useEffect` or React state. Hooks are glue; logic lives in functions.

### 4. Repository pattern for data access

One repository per entity:

```ts
// features/transactions/repository.ts
export const transactionRepo = {
  findByDate(date: Date): Promise<Transaction[]>,
  findPending(): Promise<Transaction[]>,
  insert(t: NewTransaction): Promise<Transaction>,
  update(id: string, patch: Partial<Transaction>): Promise<Transaction>,
  delete(id: string): Promise<void>,
};
```

The repository hides SQLite + Supabase complexity. React hooks call repository methods; they never talk to SQLite directly. Mock the repository in tests.

### 5. Event bus for the SMS pipeline ⭐

The SMS flow is naturally event-driven. Make it explicit:

```
SmsReceived → SmsParsed → TransactionDetected → NotificationFired
                                ↓
                          DuplicateChecked
                                ↓
                          RefundMatched
                                ↓
                          CalendarChecked → SuggestionRefined
                                ↓
                          TrustLadderConsulted → SilentLog | Pending
```

Use a tiny event bus (`mitt` is ~200 bytes) or a custom Zustand store. Each "smart feature" subscribes to the relevant event and adds its logic. Adding a new feature (e.g., voice capture) means adding a new subscriber — not rewriting the pipeline.

### 6. Drizzle ORM for typed SQLite with migrations ⭐

`expo-sqlite` is just SQL. Wrapping it with Drizzle ORM gives you:
- **Type-safe schema** — your TS types match the DB columns automatically
- **Versioned migrations** — `0001_initial.sql`, `0002_add_reimbursable.sql` checked into git
- **Query builder that doesn't suck** — `db.select().from(transactions).where(eq(transactions.bucket, 'personal'))` with full autocomplete
- **No more "wait, what column is this again?"**

Worth the 30-minute setup investment in Phase 0.

### 7. Storybook + component primitives

Build the UI primitives (Button, Pill, CardShell, Sheet, BucketToggle, TrustRing, HaloIcon) in **Storybook** before composing them into screens. Iterate on the design system in isolation — no need to navigate three screens to see your button change.

`npx storybook@latest init` works in React Native projects via `@storybook/react-native`.

Build a small (~15 primitives) library that everything else composes on top of. Resist building one-off custom components.

### 8. Reanimated 3 + gesture-handler done right ⭐

The Pending Cards Stack swipe is the make-or-break interaction. Two non-negotiables:

- **Spring physics** (not eased timing) — feels natural
- **Worklets on the UI thread** — 60fps even on lower-end hardware

Read the [Reanimated 3 docs](https://docs.swmansion.com/react-native-reanimated/) start to finish before writing the swipe. Watch [William Candillon's YouTube series](https://www.youtube.com/@reactnativetherapy) — best Reanimated tutorials on the internet.

Build the swipe in a Storybook story first. Iterate on the spring constants without the full app context.

### 9. Zustand for client state + TanStack Query for server state

Clean separation:
- **Zustand** owns UI state (current screen, modal open, theme, app lock state)
- **TanStack Query** owns server data (transactions, merchants, budgets)
- They never overlap

This means you never have stale server data sitting in a Zustand store nor UI state leaking into a query cache. Both libraries do their one thing well.

### 10. Wrapped logger + Sentry from day one

```ts
// lib/utils/log.ts
export const log = {
  debug: (msg, ctx?) => __DEV__ && console.log(`[DEBUG] ${msg}`, ctx),
  info: (msg, ctx?) => { console.log(`[INFO] ${msg}`, ctx); Sentry.addBreadcrumb(...) },
  warn: (msg, ctx?) => { console.warn(`[WARN] ${msg}`, ctx); Sentry.addBreadcrumb(...) },
  error: (msg, err?, ctx?) => { console.error(...); Sentry.captureException(...) },
};
```

Never use raw `console.log`. Always `log.info(...)`. When your app crashes at 11pm on a Tuesday, Sentry will have the breadcrumbs you need to fix it before bed.

### 11. Background task for SMS processing

`expo-task-manager` + `expo-background-fetch` lets your SMS receiver fire even when the app is killed. SMS arrives → parse silently → fire local notification → user taps → app opens to Pending Stack with the new card on top.

Critical: write the parser so it can run **without React** mounted. That's another reason pure functions matter.

### 12. Schema versioning for SQLite

Even single-user, you'll add columns over time (reimbursable_client_id, calendar_evidence, etc.). Use Drizzle migrations from day one. Don't rely on `DROP TABLE IF EXISTS` and re-create — you'll lose your data the first time you ship a v0.2 to your own phone.

### 13. Strict TypeScript + Zod at boundaries

- `tsconfig.json` strict mode = on
- Zod schemas at every boundary: parser output, Supabase response, AsyncStorage payload, EventBus events
- Runtime validation catches bugs that pure TypeScript can't

```ts
const ParsedTransaction = z.object({
  amount: z.number().positive(),
  merchant: z.string().min(1),
  direction: z.enum(['debit', 'credit']),
  occurred_at: z.coerce.date(),
});
```

### 14. NativeWind v4 (Tailwind for React Native)

Inline styling is fine when you're prototyping — `style={{ padding: 16 }}` — but it doesn't scale. NativeWind gives you `className="p-4"` with full Tailwind autocomplete. Your design tokens (the cream/teal/orange/mint palette) become utility classes.

```tsx
<View className="p-4 bg-cream rounded-2xl">
  <Text className="text-ink font-quicksand-bold text-lg">Total</Text>
</View>
```

### 15. Don't skimp on data structure for trust patterns

The Trust Ladder is the most novel thing in the app. Design the schema for it carefully:

- `merchants` table — one row per canonical merchant
- `merchant_patterns` table — many rows per merchant (one per `[amount_range, time_band, day_band]`)
- Each pattern has its own `tier`, `confirmation_count`, `last_seen_at`
- Trust tier is **computed**, not stored as a denormalised field — derive it from confirmation history every render. Cheap with TanStack Query caching.

This makes multi-axis learning trivial in Phase 3 instead of requiring a data migration.

---

## Streamlined phase plan

### Phase 0 — Foundation (~1 week)

- Day 1: Repo, Expo init, TypeScript, lint, format, Cursor setup
- Day 2: Expo Router skeleton, NativeWind, Quicksand font, Phosphor icons, theme tokens from `assets/logo.png` palette
- Day 3: SQLite + Drizzle setup, initial schema (transactions, merchants, merchant_patterns, accounts, categories), Drizzle migrations
- Day 4: Supabase project, mirror schema with RLS (single-user — `auth.uid()` everywhere), generated types
- Day 5: Simple email/password auth via Supabase, biometric lock with `expo-local-authentication`
- Day 6: Sentry, wrapped logger, error boundaries, GitHub Actions for lint+typecheck
- Day 7: Bottom tab nav (Day/Stack/Insights/More), empty home, EAS dev client built and installed on your phone

**Deliverable:** App on your phone, signs in, locks behind biometric, shows empty tabs. Zero features, solid foundation.

### Phase 1 — Manual baseline (~2 weeks)

- Week 1: Day view + transaction list + date strip + Manual entry sheet (amount, merchant, category, bucket, date, notes)
- Week 2: Category management (15 starter + custom), account management (add your HDFC/ICICI/SBI), merchant memory (typing a known merchant auto-fills), app lock polish

**Deliverable:** You can manually log transactions, see them by day, edit them. App is usable as a manual tracker.

### Phase 2 — SMS + Pending Stack (~4 weeks) ⭐ the magic phase

- Week 1: Kotlin SMS receiver, JS bridge, EAS dev client rebuild with native module, **collect 50 real SMS samples each from HDFC + SBI**
- Week 2: HDFC parser + SBI parser, Jest tests against the sample sets (both banks, since you use both)
- Week 3: `expo-notifications` + push notification rendering + inline actions + Pending Cards Stack UI with the locked design (T3 toggle, B3 buttons, TL1 trust ring, S2 fan stack)
- Week 4: Reanimated 3 spring swipe + basic single-axis Trust Ladder (±25% variance) + refund auto-cancel + twin-transaction sniffer

**Deliverable:** Real SMS triggers a notification, you swipe to confirm, the Trust Ladder learns. You actually use the app daily from this point.

### Phase 3 — Intelligence (~4 weeks)

- Week 1–2: Multi-axis Trust Ladder (merchant × amount-range × time-of-day patterns) + merchant disambiguation card
- Week 3: Cash withdrawal trail (ATM SMS → cash pool entry → FIFO draw on manual cash entries)
- Week 4: Calendar-aware bucket suggestion (Google Calendar via `expo-calendar` + heuristic keyword match)

**Deliverable:** App is genuinely smart. Confirms most transactions silently. Catches edge cases.

### Phase 4 — Insight + reporting (~3 weeks)

- Week 1: Month view + category breakdown chart (donut + bar)
- Week 2: Budgets (per-category + per-bucket smart caps + 80%/100% alerts)
- Week 3: CSV export with FY date range — the CA-ready format

**Deliverable:** Full month-end reporting works. You can hand the CSV to your CA in March 2027 without re-categorising anything.

### Total: ~14 weeks

If you commit ~10 hours/week (one weekend day + an evening or two): **~7–8 months calendar time**.
If full-time: **~3.5 months.**

You're using it productively from week 7. Everything after Phase 2 is making it smarter and more useful.

---

## Skip these (revisit only if you ever go public)

- Onboarding wizard
- Welcome carousel
- Permission pre-explainer screens (you know why you're granting permissions)
- Privacy Policy + ToS
- Account deletion as a formal feature
- Multi-bank breadth (just yours)
- Voice capture for cash (defer)
- Receipt photo bin (defer)
- Streaks
- Weekly digest, monthly close prompts
- Custom illustrations for empty/error states
- App icon at all adaptive sizes
- Splash screen polish
- Multi-language support
- Analytics
- A/B testing infrastructure

If/when you decide to publish, layer these back in. Each of them is a ~3-5 day project.

---

## What to do today

In order:

1. Install Node 20, Git, JDK 17, Android Studio + emulator (~3 hours)
2. Create GitHub repo + Supabase project (~10 minutes)
3. **Forward yourself 50 SMSes from your bank** for parser test data — copy them into a `samples/` file. This is the most boring but most critical prep work for Phase 2.
4. Decide: are you OK using Cursor (with Claude assist)? Strongly recommend yes.
5. Run `npx create-expo-app@latest taco --template default` in `D:\claude projects\`
6. Open the project, get the default Expo "Hello World" running on your phone via EAS dev client

If that all works tonight, tomorrow we start Phase 0 Day 2 (Expo Router + NativeWind + theme tokens + Phosphor + Quicksand). Most of it I can write for you — you'll just need to commit and run.

---

## Locked decisions (24 May 2026)

| Decision | Locked value |
|---|---|
| Banks for parser | **HDFC + SBI** |
| Reimbursable mode | **Dropped** for v1 |
| IDE / workflow | **Cowork (this chat)** — Claude writes files; user runs Metro + EAS locally |
| Total timeline | **~14 weeks** |

## Cowork workflow specifics

**Per-iteration pattern:**
1. Claude writes/edits files in `D:\claude projects\Taco\`
2. User runs `npx expo start --dev-client` (already running, will hot-reload)
3. User watches phone, sees result OR pastes error back to chat
4. Claude fixes

**What user must do locally** (Claude cannot):
- Run `npm install` after package.json changes
- Keep Metro / Expo dev server running
- Connect phone via USB or wifi to receive hot-reload
- Run `eas build --profile development --platform android` for dev client rebuilds (rare — only when native modules change)
- Read Logcat output (`adb logcat | findstr taco`) when native code crashes
- Send test SMS via `adb shell am broadcast` when testing the parser without real bank SMS

**What user gives Claude** for fast iteration:
- Metro errors (copy from terminal)
- Logcat snippets (copy from Android Studio Logcat panel)
- Screenshots of unexpected UI behavior
- The SMS samples (50 HDFC + 50 SBI) saved as text in `samples/hdfc.txt` and `samples/sbi.txt`

---

*Document v1.0 · 24 May 2026 · Personal build path · 16-week target · Built for the only user that matters: you.*
