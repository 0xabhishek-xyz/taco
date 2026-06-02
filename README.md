# Taco

A personal-first Android expense tracker for the salaried Indian professional with a side business. Reads bank SMS on-device, learns merchant patterns, and bifurcates Personal vs Business with one swipe.

**Status:** Phase 0 — Foundation (Day 1 in progress)
**Stack:** React Native + Expo (SDK 56) + TypeScript + Supabase + SQLite (Drizzle)
**Target:** Android 8.0+ (min API 26)
**Lead:** Abhishek Kumar — abhishekkr711@gmail.com

---

## Quick start (after every `git pull`)

```powershell
npm install
npx expo start
```

Open Expo Go on your phone, scan the QR. Hot-reload is enabled — every save in the project reaches your phone in <2s.

When the SMS native module lands in Phase 2, switch to:

```powershell
eas build --profile development --platform android
# install the resulting APK on your phone
npx expo start --dev-client
```

---

## Repository layout

```
Taco/
├── app/                          ← Expo Router routes (file-based)
│   ├── _layout.tsx               ← root layout
│   └── index.tsx                 ← hello screen (Day 1)
│
├── components/                   ← reusable UI primitives (Day 2+)
├── features/                     ← domain logic (parsers, trust ladder, etc.)
├── lib/
│   ├── theme/tokens.ts           ← locked design tokens
│   └── utils/log.ts              ← logger wrapper (Sentry-bound Day 6)
├── supabase/                     ← migrations + edge functions (Day 4+)
├── native/                       ← Kotlin SMS receiver (Phase 2)
├── assets/                       ← logo.png, mockup.png, fonts/, illustrations/
│
├── package.json
├── tsconfig.json                 ← strict mode + path aliases (@app, @lib, @features, @components)
├── app.json                      ← Expo config
├── babel.config.js               ← reanimated plugin
├── eas.json                      ← dev / preview / production profiles
├── .env.example                  ← copy to .env, fill in keys
├── .eslintrc.js
├── .prettierrc
├── .gitignore
│
├── CLAUDE.md                     ← project context for Claude (auto-loaded)
├── Taco_Personal_Build_Plan.md   ← authoritative 14-week plan
├── Taco_v1_Feature_Spec.md       ← full feature scope (Word: .docx)
├── Taco_Engineering_Plan.md      ← commercial-grade engineering doc
├── Taco_Phase1_Design_Brief.md   ← Phase 1 screen-by-screen design spec
├── Taco_Installation_Guide.md    ← Windows toolchain setup
├── Taco_Design_Brief.docx        ← original 18-section design brief
└── Taco_UI_Prototype_*.html      ← iterative design exploration (latest: v1.1)
```

---

## Locked decisions (do not relitigate without raising it explicitly)

| Area | Decision |
|------|----------|
| Banks parsed (v1) | **HDFC + SBI** only |
| Auth | **Email + password** (Supabase). No Google Sign-In, no OTP. |
| Workflow | Cowork chat writes files; lead runs Metro + EAS locally |
| Run target (Phase 0–1) | **Expo Go** on real Android phone |
| Run target (Phase 2+) | **EAS dev client** APK (sideloaded) |
| Database (local) | **expo-sqlite + Drizzle ORM** — source of truth |
| Database (cloud) | **Supabase** (Mumbai `ap-south-1`) — sync mirror |
| State (client) | **Zustand** |
| State (server) | **TanStack Query v5** |
| Navigation | **Expo Router v3** (typed routes) |
| Styling | **NativeWind v4** (Phase 0 Day 2) |
| Animation | **Reanimated 3** + react-native-gesture-handler |
| Brand palette | cream `#EFE9D7` · teal `#1A4845` · orange `#FF6E33` · mint `#97C5B0` |
| Font | Quicksand (Google Fonts) |
| Icons | Phosphor (mixed weights) |
| Dropped from v1 | Reimbursable mode · Voice capture · Receipt photo bin · Streaks · ICICI parser · Onboarding wizard · Play Store paperwork |

---

## Phase plan (14 weeks total — useful from week 7)

| Phase | Weeks | Focus | Deliverable |
|-------|-------|-------|-------------|
| **0** | 1 | Foundation — repo, theme, schema, auth, app lock, CI | Blank Taco signs in + locks on phone |
| **1** | 2 | Manual baseline — Day view, manual entry, categories | Daily-usable manual tracker |
| **2** | 4 | **SMS + Pending Cards Stack** (the magic phase) | Daily driver from end of week 7 |
| **3** | 4 | Intelligence — multi-axis Trust Ladder, cash trail, calendar-aware | Most transactions log silently |
| **4** | 3 | Reporting — Month view, budgets, CSV export with FY range | CA-ready exports by March 2027 |

Full week-by-week breakdown in `Taco_Personal_Build_Plan.md`.

---

## Available scripts

```powershell
npm start                # expo start (dev client)
npm run start:go         # expo start (Expo Go)
npm run android          # build + install (Phase 2+, requires adb)
npm run lint             # eslint
npm run lint:fix         # eslint --fix
npm run format           # prettier --write
npm run format:check     # prettier --check
npm run typecheck        # tsc --noEmit
npm test                 # jest
npm run test:watch       # jest --watch
```

---

## Build the design brief (legacy tool)

The original 18-section Design Brief is generated from JavaScript:

```powershell
cd build-tools
npm install
node build_main.js
```

Output: `Taco_Design_Brief.docx` in this folder.

---

## Contact

**Project lead:** Abhishek Kumar
**Email:** abhishekkr711@gmail.com
**Time zone:** IST (UTC+5:30)

---

*Last updated: 2026-05-24 · Phase 0 Day 1*
