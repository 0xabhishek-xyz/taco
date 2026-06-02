# Taco — Phase 1 Design Brief
### For pasting into an AI design tool (Claude artifact, Figma AI, v0, Galileo, etc.)

| | |
|---|---|
| **Document** | v1.0 — Phase 1 only |
| **Date** | 24 May 2026 |
| **Scope** | Manual baseline. No SMS, no Pending Stack, no Trust Ladder. The foundation that becomes daily-usable as a manual expense tracker. |
| **Target platform** | Android mobile, 390×844 pt frame |

---

## 0. Files to attach to your design tool

When you upload this brief, also attach these reference files from `D:\claude projects\Taco\`:

| File | Why |
|---|---|
| `assets/logo.png` | Brand logo — use everywhere a logo appears (splash, settings header, in-app branding) |
| `assets/mockup.png` | Visual vocabulary reference — the original mockup whose vibe we are matching |
| `Taco_UI_Prototype_v1.1.html` | Latest applied design language — open in browser, screenshot for reference. Shows the design tokens in action on a real card. |

**Don't attach** the older prototypes (v0.1 through v1.0) — superseded.

---

## 1. Brand & design system (locked — do not modify)

### Color palette

| Token | Hex | Use |
|---|---|---|
| `cream` | `#EFE9D7` | Screen background everywhere |
| `cream-soft` | `#FBF8F2` | Slightly elevated bg (occasional) |
| `white` | `#FFFFFF` | Card surface |
| `teal` | `#1A4845` | Primary text · dark hero cards · brand color |
| `teal-soft` | `#245A56` | Secondary surfaces on dark |
| `teal-deep` | `#103633` | Lock screen background |
| `orange` | `#FF6E33` | Primary CTA · active nav · key actions |
| `orange-deep` | `#E25719` | CTA pressed state |
| `orange-soft` | `#FFE7D5` | Tinted icon-tile background |
| `mint` | `#97C5B0` | Secondary accent · positive states |
| `mint-light` | `#C8DDD0` | Soft surfaces · category tile bg |
| `mint-tint` | `#E6F0EA` | Lightest mint, tinted icon tile bg |
| `personal-blue` | `#A7B8D9` | Personal bucket halo |
| `business-green` | `#7A9075` | Business bucket halo |
| `ink` | `#1A2E2B` | Body text |
| `ink-mid` | `#4A5E5A` | Secondary text |
| `ink-soft` | `#7E8985` | Muted text · labels |
| `ink-faint` | `#B0B8B5` | Hints · placeholders |
| `hairline` | `#E3DCC6` | Card borders, dividers |

### Typography

- **Font family:** Quicksand (Google Fonts) — rounded humanist sans
- **Weights:** 400 (regular), 500 (medium), 600 (semibold), 700 (bold)
- **Tabular numerals** on all amounts: `font-feature-settings: 'tnum'`
- **Indian number format** on currency: ₹1,25,000 not ₹125,000

**Type scale:**
- Display (hero amounts): 40px / 700 / -0.025em tracking
- Title (screen titles): 22px / 700
- Headline (section labels): 16px / 600
- Body: 14px / 500
- Caption: 12px / 500
- Micro labels (uppercase, tracked): 10px / 700 / +0.10em

### Icons

- **Family:** Phosphor Icons (https://phosphoricons.com)
- **Weights used:**
  - **Regular** — bottom nav, chevrons
  - **Bold** — action buttons, dismiss
  - **Fill** — icons inside tinted colored tiles (categories, halos)
- Icon names referenced as `ph-{name}` (e.g., `ph-gas-pump`, `ph-fork-knife`)

### Spacing

4pt grid: 4, 8, 12, 16, 20, 24, 28, 32, 40, 48, 64

### Border radii

- Cards: 16–20px
- Tinted icon tiles: 14px
- Pill buttons: 999px (fully rounded)
- Sheets: 20px top corners

### Shadow language

Soft, warm-tinted, subtle:
```
0 1px 2px rgba(60,40,20,0.04),
0 6px 16px -6px rgba(60,40,20,0.08)
```

For elevated cards (Pending Stack hero — Phase 2):
```
0 2px 6px rgba(60,40,20,0.06),
0 14px 32px -10px rgba(60,40,20,0.12)
```

---

## 2. Component patterns (locked from prior iterations)

### 2.1 Tinted icon tile (the signature pattern)

Every category icon sits inside a colored tinted square. Same construction, different color per category:

```
┌──────┐
│  🔥  │   ← Phosphor filled icon in deep color
│      │   ← rounded square in light tint of same color
└──────┘
```

- Container: 36–48px square, 14px border radius
- For Fuel: orange-soft bg (#FFE7D5) + orange-deep icon (#E25719)
- For Food: mint-tint bg (#E6F0EA) + mint-deep icon (#6A9B83)
- For Transport: light blue tint bg + deeper blue icon
- For Shopping: pink tint bg + deeper rose icon
- For Bills: stone tint bg + slate icon

### 2.2 Bucket halo (Personal / Business indicator)

Small colored circle with a white icon inside. Used in:
- Manual entry sheet bucket selection
- Transaction row bucket indicator
- Toggle controls

- Personal: `personal-blue` gradient with white `ph-user` icon
- Business: `business-green` gradient with white `ph-briefcase` icon
- Unselected/muted: hairline gray with faint icon

### 2.3 Primary CTA (orange pill)

```
┌─────────────────────────────────────┐
│  ✓  Got it                          │   ← Orange #FF6E33 bg, white text, 700 weight
└─────────────────────────────────────┘
```
- Height: 52px (full-width) or 40px (compact)
- Border radius: 999px (pill)
- Soft orange-tinted shadow underneath

### 2.4 Secondary button (outline pill)

- White bg, ink text, hairline border, same pill shape
- For "Cancel", "Not mine", "Save and add another", etc.

### 2.5 Icon-circle button

- 44px circle, white bg, hairline border, single icon
- For dismiss (X with rose-deep color), back chevron, more menu

### 2.6 Bottom nav

- 4 tabs: Day · Stack · Insights · More
- Phosphor regular icons for inactive, fill weight for active
- Active tab text + icon both in orange
- Inactive in ink-soft
- Background: white
- For Phase 1, only "Day" and "More" are functional. Stack/Insights tabs should appear but tapping them shows "Coming soon" placeholder.

### 2.7 List row (used in settings, accounts, categories)

```
┌─────────────────────────────────────────┐
│  ⊙  Account name                    >   │
│      ICICI ••4521                       │
└─────────────────────────────────────────┘
```
- Tinted icon tile on left (36×36px)
- Two-line text (title + subtitle)
- Chevron-right on the far right
- Tap → opens detail screen

### 2.8 Bottom sheet

- Slides up from bottom
- 20px top radius
- Drag handle at the top (4px high, 32px wide, ink-faint color)
- Padding 24px around content
- For Manual entry, category picker, date picker

---

## 3. Phase 1 screens to mock

These are the 14 screens needed for Phase 1. Each spec includes purpose, layout, and key states.

### 3.1 Splash screen

**Purpose:** App loading

**Layout:**
- Full-screen `cream` background
- Centered Taco logo (from `assets/logo.png`) at ~120px height
- Optional: tiny loading hint below the logo ("setting things up...")

**States:** Just one — shown for <1.5 seconds during boot

---

### 3.2 Sign-in screen

**Purpose:** Returning user logs in with email + password.

**Layout:**
- Cream background
- Top: small Taco logo (60px)
- Hero text: "welcome back" in title size, ink color
- Subhead: "sign in to your account" in ink-mid
- Form fields stacked:
  - Email input — pill-rounded, white bg, hairline border, focus ring in orange
  - Password input — same styling, show/hide eye icon on right
- "Forgot password?" link below password, right-aligned, ink-soft small text
- Primary CTA: full-width orange pill "Sign in" — `ph-sign-in` icon
- Below CTA: "Don't have an account? **Sign up**" — split text, "Sign up" in orange

**Empty state:** N/A
**Loading state:** Disable form, show small spinner inside CTA
**Error state:** Red error text appears below the wrong field (e.g., "Email or password is incorrect")

---

### 3.3 Sign-up screen

**Purpose:** New user creates an account.

**Layout:** Same structure as sign-in but with:
- Hero: "let's get started"
- Subhead: "create your taco account"
- Fields: Name (optional), Email, Password, Confirm password
- CTA: orange "Create account"
- Below: "Already have an account? **Sign in**"

**Validation states:**
- Inline validation on blur — green check icon on valid, red text on invalid
- Password requirement hint: "at least 8 characters" below field, faint

---

### 3.4 App lock screen

**Purpose:** Re-authenticate when app foregrounded after >5 min idle.

**Layout:**
- Full-screen `teal-deep` background
- Centered Taco logo at top
- Below logo, big rounded-square icon for fingerprint (`ph-fingerprint` at 64px in mint color)
- Text: "Unlock Taco" in white, large
- Hint: "Touch the fingerprint sensor" in mint-light
- Bottom: secondary button "Use PIN instead" in white outline

**States:**
- Biometric prompt (default)
- PIN entry: shows 6 dots + numeric keypad when "Use PIN instead" tapped
- Failed: red shake animation + "Try again" text
- Locked out (3 fails): "Too many attempts — try again in 30 seconds"

---

### 3.5 Day view (home) ★

**Purpose:** Main screen. See today's spending + scroll to other days.

**Layout (top to bottom):**

1. **Status bar** (system)

2. **Greeting bar (sticky at top, 60px tall):**
   - Left: small avatar circle (mint-tint bg + `ph-user` icon)
   - "good morning," in ink-soft 12px
   - "abhishek 👋" in ink 16px semibold
   - Right: bell icon button (40×40 circle, white bg, hairline border). Red dot indicator if notifications waiting (Phase 2+).

3. **Hero summary card (white card with subtle border, 20px corners, 24px padding):**
   - "today" micro label (ink-soft uppercase)
   - Large amount: "₹2,450" in display size (40px Quicksand bold, tabular)
   - Below amount, horizontal row of 3 mini stats with tiny icons:
     - `ph-arrow-up-right` orange "₹1,800 personal"
     - `ph-briefcase` mint "₹650 business"
     - `ph-receipt` ink "8 transactions"

4. **Date strip (horizontal scroll, 80px tall):**
   - Pills, one per day, scrollable horizontally
   - Today is the centered selected pill: orange bg, white text
   - Other days: cream-soft bg, ink text
   - Each pill shows: day of week (3 letter, micro label) + day number (large)
   - Days with spending have a tiny dot below the number
   - Tap a day → list updates

5. **Filter chips (small row below date strip, padding 16px horizontal):**
   - Three pills: "all" (default selected, orange-soft bg + orange-deep text), "personal" (white bg, hairline border, ink text), "business" (white bg, hairline border, ink text)
   - Tap to filter the transaction list below

6. **Transaction list (scrollable, takes remaining height):**
   - Each row in a white card style:
     ```
     ┌─────────────────────────────────────┐
     │ [icon tile]  Merchant name      ₹X  │
     │              category · time        │
     └─────────────────────────────────────┘
     ```
   - Tinted icon tile on left (36×36) with category icon
   - Merchant name in 14px semibold ink
   - Category + time in 12px ink-soft
   - Amount on far right in 16px bold, tabular
   - Tiny bucket dot (personal blue or business green) next to amount
   - Tap row → opens Transaction detail/edit screen
   - Long-press → quick actions menu (delete, change category)

7. **Floating + FAB:**
   - 56×56 orange circle, fixed bottom-right with 16px margins above bottom nav
   - White `ph-plus` icon (24px, bold)
   - Soft orange shadow
   - Tap → opens Manual entry sheet

8. **Bottom nav (sticky at bottom):**
   - 4 tabs: Day (active in orange, `ph-house-fill`) · Stack (`ph-stack`) · Insights (`ph-chart-bar`) · More (`ph-list`)

**States:**
- **Empty (no transactions today):** Card with cream-soft bg, centered. Small `ph-receipt` icon in mint tint, text: "nothing logged for today yet", subtext "tap + to add a transaction", muted CTA
- **Loading:** Skeleton bars where transaction rows would be (3 rows of placeholder)
- **Populated:** As described above
- **Other day with no transactions:** Same empty state shown

---

### 3.6 Manual entry sheet (bottom sheet) ★

**Purpose:** Add a new transaction in <10 seconds.

**Layout (sheet rises from bottom, ~75% screen height, white bg, 20px top radius):**

1. **Drag handle** at top (4×32px, ink-faint)

2. **Sheet header:**
   - Left: "new transaction" in title 18px semibold
   - Right: X close icon button (32×32 circle)

3. **Amount field (largest, hero):**
   - Inline numeric input
   - Big text: ₹ symbol in ink, then digits in display size (32px bold tabular)
   - Placeholder "₹0"
   - Numeric keyboard auto-opens
   - Tappable area is the entire row

4. **Merchant field:**
   - Text input, pill-rounded
   - Label "merchant" floating label that moves up when focused
   - As user types, suggestions appear below (merchant memory): if they typed "Mahm" → "Mahmood (last used 2 days ago)" with the category they used last time

5. **Category selector (button-shaped, opens picker on tap):**
   - Shows current selection: tinted icon tile + category name + chevron
   - If nothing selected: "+ pick a category" in ink-soft

6. **Bucket toggle (T3 choice cards style — locked from variations widget):**
   - Two side-by-side cards taking equal width
   - Each card: tinted icon halo (top) + label (below)
   - Selected card has 2px orange border
   - Unselected card has hairline border, faint icon
   - Personal (blue halo + `ph-user`) | Business (green halo + `ph-briefcase`)

7. **Date selector (smaller row):**
   - Icon (`ph-calendar`) + "today" (or selected date)
   - Tap → date picker modal

8. **Notes field (optional, collapsed by default):**
   - "+ add a note" link in ink-soft
   - Expands to multi-line text input when tapped

9. **Action row (sticky at bottom of sheet):**
   - Full-width orange "save" pill button
   - Below: ghost link "save & add another" in ink-mid

**States:**
- Empty (just opened) — fields are blank, save button is disabled (faint orange)
- Filled in — save button enabled (full orange)
- Saving — spinner inside button, button disabled
- Validation errors — inline red text under the offending field

---

### 3.7 Transaction detail / edit (full screen)

**Purpose:** Edit a transaction. Tapped from the Day view list.

**Layout:**

1. **App bar (sticky):**
   - Left: X close button (44px circle)
   - Center: "edit transaction" title 16px semibold
   - Right: trash icon button (rose-deep color) — tap shows confirmation modal

2. **Hero card (white card with the transaction's category color sliver at the top):**
   - Tinted icon tile + merchant name + category chip
   - "amount" micro label
   - Big editable amount (40px bold tabular)
   - Pencil icon next to amount indicating editable
   - "ICICI ••4521 · 9:28 am" caption below

3. **Edit sections below the card:**
   - **Bucket** (T3 choice cards toggle, same as manual entry)
   - **Category** (button selector, same as manual entry)
   - **Date** (icon + date, tap to change)
   - **Notes** (text area)

4. **Save button (sticky bottom):** orange pill "save changes"

**States:**
- Loading transaction data
- Edited (save button enabled with subtle pulse)
- Saving spinner
- Delete confirmation modal

---

### 3.8 Category picker (modal)

**Purpose:** Pick a category for the transaction being added/edited.

**Layout (full-screen modal slide-up):**

1. **Header:** "pick a category" title + X close button
2. **Search input:** "search categories" with `ph-magnifying-glass` left
3. **Grid of categories (2 columns, scrollable):**
   - Each cell: white card with rounded corners
   - Center: large tinted icon tile (60×60)
   - Below: category name (centered, 14px semibold)
   - Tap → selects + closes modal
4. **At the bottom of the grid:** "+ add custom category" cell that's outlined (dashed border) — tap → Add custom category screen

**Starter categories to show (with Phosphor icon names):**
1. Food — `ph-fork-knife` mint
2. Transport — `ph-car` blue
3. Fuel — `ph-gas-pump` orange
4. Subscriptions — `ph-television` purple
5. Bills — `ph-file-text` stone
6. Groceries — `ph-shopping-cart` mint
7. Supplies — `ph-package` ink
8. Salary — `ph-coins` mint
9. Client Payment — `ph-briefcase` orange
10. Health — `ph-heart` rose
11. Personal Care — `ph-sparkle` pink
12. Entertainment — `ph-game-controller` purple
13. Travel — `ph-airplane` blue
14. Shopping — `ph-shopping-bag` rose
15. Other — `ph-dots-three-circle` ink

**States:** All 15 visible by default. Search filters live.

---

### 3.9 Add custom category (full screen)

**Purpose:** User creates their own category beyond the 15 starters.

**Layout:**

1. **App bar:** X close + "new category" title
2. **Form:**
   - **Name input:** large pill input, "name your category"
   - **Icon picker:** label "pick an icon" + grid of 24 Phosphor icons to pick from. Selected icon has orange border.
   - **Color picker:** label "pick a color" + row of 8 circles (each one a category-tint pair: orange, mint, blue, purple, rose, stone, ink, teal). Selected has 2px ring.
   - **Preview:** "preview" label + the tile rendered with current selections
3. **Save button:** orange "create category" pill at bottom

**States:** Validation (name required), Preview live-updates on selection.

---

### 3.10 Settings (More tab)

**Purpose:** Hub for all account-level settings.

**Layout:**

1. **Status bar + sticky header:** "settings" title (no back button — this is a tab)
2. **Profile card (top):**
   - Avatar circle (40×40 mint-tint with initials or `ph-user`)
   - Name + email below
   - "edit profile" chevron-right tap
3. **Settings list (grouped sections with section labels in uppercase micro):**

**Section: Money**
- 🏦 Accounts — "3 accounts"
- 🏷️ Categories — "15 + 4 custom"

**Section: App**
- 🔒 App lock — "Biometric on"
- 🔔 Notifications — "all on"  *(disabled in Phase 1)*

**Section: Data**
- 📤 Export to CSV  *(disabled in Phase 1 — comes in Phase 4)*
- ☁️ Sync status — "synced just now"

**Section: About**
- 📄 Privacy
- ℹ️ About taco — "v1.0.0"
- 🚪 Sign out (text in rose-deep)

Each row is the standard list-row pattern from §2.7.

**States:**
- Loaded normally
- Disabled rows (Phase 2+ features) are dimmed with "coming soon" subtext

4. **Bottom nav** sticky at bottom

---

### 3.11 Accounts list

**Purpose:** List of bank accounts/cards the user has set up.

**Layout:**

1. **App bar:** back chevron + "accounts" title + plus icon button (right) to add new
2. **List:** each account as a list-row card:
   - Bank logo tile (use color-coded mint/teal/orange tinted tile with `ph-bank` icon for now — bank logos are v1.1)
   - Account nickname (e.g., "ICICI personal credit card")
   - Subtitle: last 4 digits + default bucket
   - Chevron right → opens edit screen
3. **Empty state:** centered card "no accounts yet" with `ph-bank` icon + CTA "add your first account"

---

### 3.12 Add/edit account (full screen)

**Purpose:** Add a new bank account or edit an existing one.

**Layout:**

1. **App bar:** X close + "new account" (or "edit account") title + trash icon (only if editing)
2. **Form:**
   - **Bank picker:** dropdown / picker with HDFC + SBI + ICICI + Other options (for Phase 1 we only support HDFC + SBI parsing, but user can record other accounts manually)
   - **Account nickname:** pill input "e.g., HDFC personal credit"
   - **Last 4 digits:** numeric input, max 4 chars
   - **Default bucket:** T3 choice cards toggle (Personal | Business | Ask each time)
3. **Save button:** orange pill at bottom

---

### 3.13 Categories management

**Purpose:** See and manage the list of categories.

**Layout:**

1. **App bar:** back + "categories" + plus icon
2. **Tab switcher:** "starter (15)" | "your custom (4)"
3. **List:** each category as a list row with the tinted icon tile + name + how many transactions used it ("12 transactions")
4. **Long-press on custom:** edit / delete options
5. Starter categories are not deletable (just shown)

---

### 3.14 App lock settings

**Purpose:** Toggle biometric, set PIN, configure auto-lock.

**Layout:**

1. **App bar:** back + "app lock"
2. **Toggle 1: Use biometric** (`ph-fingerprint`) — switch
3. **Toggle 2: Use PIN** (`ph-lock`) — switch + "change PIN" link if enabled
4. **Auto-lock delay** (`ph-clock`) — picker: "immediately / 1 min / 5 min / 15 min"
5. **PIN setup flow** (modal): 6 numeric dots + numeric keypad, confirm by re-entering

---

## 4. Empty / loading / error state library

For Phase 1 you need these empty states:

| Screen | Empty state |
|---|---|
| Day view | "nothing logged for this day" + small icon + CTA hint |
| Accounts list | "no accounts yet" + bank icon + "add your first account" CTA |
| Categories | "no custom categories yet" + tag icon + "create one" CTA |
| Category picker | (filtered search) "no matches" + magnifying glass + "try a different name" |

**Loading states:**
- Day view: skeleton 3 transaction rows
- Sign-in: spinner inside CTA button
- Account add: spinner inside save button
- Lists in general: subtle skeleton bars

**Error states:**
- Sign-in failed: red text below form
- Network error: top toast "offline · changes will sync when reconnected"
- Validation error: red text below field

---

## 5. What NOT to design for Phase 1

These belong to Phase 2+ and should be ignored in Phase 1 mocks:

- ❌ Pending Cards Stack (Phase 2)
- ❌ SMS-triggered notifications + rich notification card (Phase 2)
- ❌ Trust Ladder phase ring + chip (Phase 2 — but you can mock the standard category icon tile)
- ❌ Reimbursable mode / "Bill back to client" toggle (dropped from v1)
- ❌ Cash withdrawal trail / cash pool tile (Phase 3)
- ❌ Calendar-aware suggestion pill (Phase 3)
- ❌ Refund auto-cancel notification (Phase 2)
- ❌ Twin-transaction duplicate warning (Phase 2)
- ❌ Month view / Year view (Phase 4)
- ❌ Budgets screens (Phase 4)
- ❌ Charts (bar / line / donut) (Phase 4)
- ❌ Voice capture (deferred)
- ❌ Receipt photo bin (deferred)
- ❌ Streaks (deferred)
- ❌ Onboarding wizard / welcome carousel (personal build — skip)

---

## 6. Mocking priority order

If your design tool can only handle a few screens at a time, do them in this order:

1. **Day view** — most important screen, sets the whole vibe
2. **Manual entry sheet** — second most important, used 5–10x daily
3. **Sign-in** — first impression
4. **Category picker** — needed by manual entry
5. **Transaction detail / edit** — needed for edit flow
6. **Settings + Accounts list + Add account** — admin batch
7. **App lock** — security boundary
8. **Sign-up + custom category + categories management + app lock settings** — supporting cast

---

## 7. Copy-paste prompt for your design tool

Paste this into Claude artifact or any other AI design tool, along with the file attachments listed in §0:

> Design the Phase 1 screens of "Taco," an Android-first personal expense tracker.
>
> The brand and design system are LOCKED — see attached `Taco_UI_Prototype_v1.1.html` for the visual vocabulary applied to a card, and `assets/logo.png` for the brand mark.
>
> Palette: warm cream background (#EFE9D7), dark teal as primary text (#1A4845), vibrant orange for CTAs (#FF6E33), mint as secondary accent (#97C5B0). White cards on cream canvas.
>
> Typography: Quicksand (Google Font), weights 400/500/600/700. Indian number format (₹1,25,000).
>
> Iconography: Phosphor Icons (https://phosphoricons.com), mixed weights — Regular for nav, Bold for actions, Fill for category tiles.
>
> Component patterns to use:
> - Tinted icon tiles (colored square with filled icon)
> - Orange pill primary CTA, outlined pill secondary
> - Two-card "choice cards" pattern for Personal/Business toggle
> - Bottom sheet for forms
> - Standard list-row for settings/accounts (icon tile + 2-line text + chevron)
>
> Screens to mock (Phase 1, manual entry only — no SMS / no Pending Stack yet):
> 1. Splash
> 2. Sign-in
> 3. Sign-up
> 4. App lock (biometric + PIN)
> 5. Day view (home) — greeting + hero summary card + horizontal date strip + filter chips + transaction list + FAB + bottom nav
> 6. Manual entry sheet (bottom sheet)
> 7. Transaction detail / edit
> 8. Category picker (15 starter categories, search, "add custom")
> 9. Add custom category
> 10. Settings (More tab)
> 11. Accounts list
> 12. Add/edit account
> 13. Categories management
> 14. App lock settings
>
> Mobile frame: 390×844pt. Generate one screen at a time, in order of priority.
>
> Skip: anything related to SMS parsing, Pending Cards Stack, Trust Ladder, charts, budgets, voice, receipts, onboarding wizards.

---

## 8. What I'll do with the mocks

When you get the mocks back from your design tool:

1. Save them as `assets/phase1-mockups/<screen-name>.png` in the project folder
2. Paste them in this chat and tell me which ones you like / want to change
3. I'll code each screen referencing the mock you approve
4. We iterate per screen in the live app on your phone

---

*Doc v1.0 · 24 May 2026 · Phase 1 design brief for external AI design tool*
