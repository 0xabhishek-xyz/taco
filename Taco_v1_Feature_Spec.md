# Taco — v1 Feature Specification

| | |
|---|---|
| **Document** | v1.0 — initial PRD |
| **Date** | 23 May 2026 |
| **Author** | Abhishek Kumar (project lead) — drafted with Claude |
| **Status** | Ready for design + engineering review |
| **Relationship to Design Brief** | Supersedes Design Brief §5 (Scope). Brief sections 1–4 (product, audience, brand) remain authoritative. Brief sections 9–14 (design system, accessibility, technical constraints) remain authoritative. This spec is the new source of truth for *what we are building in v1.* |

---

## 1. Context

Taco is an Android-first expense tracker for the salaried Indian professional with a side business. The wedge is making Personal-vs-Business bifurcation effortless via SMS auto-parse, a learning system, and a low-friction confirmation UX. Full product context lives in `Taco_Design_Brief.docx`; this document does not repeat it.

This PRD locks the v1 feature set after the brainstorming session of 23 May 2026, which expanded the original scope with ten additional features. The expanded scope is justified by a single product decision: **Taco's beta will ship the complete intelligence loop, not a stripped MVP.** A weaker beta gives weaker signal.

---

## 2. Problem statement

Salaried Indian professionals with a side business — freelance consultants, weekend retailers, e-com sellers, content creators on the side — currently mix personal and business spending across the same accounts and cards. Existing trackers (Walnut, Money View) ingest SMS but treat all spend as one bucket. Existing business tools (Khatabook, Tally, Zoho Books) are overkill ledger-systems. The user falls through the gap and spends an hour every quarter manually re-categorising bank statements at tax time.

The cost of not solving this: an estimated tens of millions of Indians are doing this hand-work today. None have a tool that understands both modes natively. The first product that handles bifurcation *at the moment of spending* — not in retrospect — wins the category.

---

## 3. Goals

| # | Goal | How we measure |
|---|---|---|
| G1 | Make capture effortless | Median time from SMS arrival to confirmed transaction ≤ 5 seconds; ≥ 70% of confirmations happen via notification (app never opens) |
| G2 | Make bifurcation invisible-but-correct | ≥ 85% of confirmed transactions retain the system-suggested Personal/Business bucket; user-override rate ≤ 15% after 30 days of use |
| G3 | Learn from every confirmation | ≥ 60% of merchants reach Trusted tier within 4 weeks of use; auto-confirmed transactions ≥ 50% of total volume by month 2 |
| G4 | Make month-end painless | CSV export from "intent" to "shared" ≤ 30 seconds; ≥ 90% of exports complete without user editing categories first |
| G5 | Ship with character | Beta NPS ≥ 40; ≥ 50% of beta users still active at day 30; qualitative pull-quotes about the feel of the Pending Cards Stack |

---

## 4. Non-goals

| # | Excluded from v1 | Rationale |
|---|---|---|
| N1 | OCR on receipt photos | Photo bin only; OCR is 2–3 weeks of engineering for accuracy that's hard to validate without real receipts. Defer to v1.1 |
| N2 | End-of-FY one-tap close | Valuable but seasonal; better launched with marketing weight in March/April 2027. v1.1 |
| N3 | Splits (one entry across Personal + Business) | Workaround is two entries; data-model complexity not worth it pre-launch. v1.1+ |
| N4 | Mascot or character | Considered and rejected. Character lives in copy + the Pending Cards Stack interaction, not in a face. Locked |
| N5 | Multi-business | One "Business" bucket only; data model accommodates multi-business expansion later. v2 |
| N6 | Investment tracking | Different mental model entirely. Out forever |
| N7 | Bill splitting between friends | Splitwise's space. Out forever |
| N8 | iOS / tablet / web | Android phone only. iOS in v2 |
| N9 | Multi-currency | INR only. v2 |
| N10 | Bank Account Aggregator integration | Phase 3 product consideration; not a v1 dependency |

---

## 5. Target users

**Bullseye (primary):** Salaried Indian professional (25–40, urban, English-speaking) with a side business — freelance consulting, content, e-com reseller, small retail, weekend trading. Currently uses Excel + mental math. Banks with HDFC, ICICI, or SBI. Pays via UPI and credit card.

**Secondary segments served well:**
- Pure freelancers / consultants (all income is Business)
- Small business owners with vendor-heavy spending (heavy Code/Tag use)
- Households with shared finances (re-purposes Personal/Business as Joint/Mine)

**Not designing for in v1:** cash-economy users (no SMS to parse), investors needing portfolio tracking, bill-splitting between friends, enterprise/team expense management.

---

## 6. Feature set — what's in v1

### 6.0 Carried forward from Design Brief §5

The following remain in scope unchanged. Refer to the Design Brief for full detail.

- Auth: Google Sign-In primary + email/password + mobile OTP fallback
- Biometric/PIN app lock (mandatory)
- Onboarding: welcome carousel, SMS permission with pre-explainer, account setup, optional statement-upload backfill
- 15 starter expense categories + user-added custom categories (no limit)
- Income categories: Salary, Client Payment, Personal Transfer, Refund, Interest, Other
- Hard Personal/Business toggle with sticky last-used default per account
- Optional Code/Tag field on Business entries
- SMS auto-parse for HDFC + ICICI + SBI (launch banks)
- Bank statement upload (PDF + CSV) for HDFC + SBI with smart de-dup against SMS
- Manual entry sheet via + FAB
- Day view (home), Month view, Category breakdown
- CSV export — date range + bucket + category filter + FY date-range option
- Real-time SMS notifications + weekly digest + monthly close + budget alerts (80%, 100%)
- Per-category and per-bucket smart caps
- Recurring transaction auto-detect after 3 occurrences
- Account deletion flow (Play Store hard requirement)
- Privacy: on-device SMS parsing, encrypted cloud backup only
- 4-tab bottom nav: Day · Month · Budget · More

### 6.1 The Trust Ladder ★ (refined from brief's "variance auto-confirm")

**Problem:** Confirming the same merchant every time becomes tedious; auto-confirming everything is dangerous. The user needs the system to graduate trust gradually, visibly, and reversibly.

**The flow.** Each (merchant × account) pair lives on a four-tier ladder:

| Tier | Behaviour | Promotion trigger |
|---|---|---|
| **Apprentice** | Pending Card asks for full card every time: category, bucket, code | 3 user-confirmed identical mappings in a row |
| **Journeyman** | Suggestion pre-filled; one-tap "Got it" in notification or card | 3 more silent confirms |
| **Trusted** | Silently auto-logs. No notification. Appears in Day view list with a small ⓘ icon | — (stays here unless flagged) |
| **Master** | Silent + no spot-check unless variance trips | After 30 days at Trusted with no override |

**Variance overlay (applies at every tier):**
- A transaction within ±25% of the merchant's rolling 30-day average → tier behaves as above.
- Outside ±25% → demote *this transaction* one tier (Trusted becomes Journeyman for this single card; user is asked to confirm). The merchant's tier stays.
- A merchant with no transactions in 60 days → next transaction is demoted one tier ("stale-trust check").

**Multi-axis learning (key insight).** Trust is keyed on (merchant × account × amount-range × time-of-day) — not just merchant. Example: "Mahmood, ₹100–250, lunchtime weekdays" → Personal/Food at Trusted tier. "Mahmood, ₹2,000–4,000, Friday evening" → Business/Supplies at Apprentice tier. Separate trust states for the same merchant under different patterns. Implementation: cluster historical entries into 1–3 patterns per merchant; track tier per pattern.

**Reversibility.** Merchant detail screen shows the current tier and a "Reset trust" action that drops the merchant back to Apprentice. After 3 user-overrides on the same merchant in a 7-day window, automatic demotion one tier with a quiet toast: "I've reset Mahmood — let me learn again."

**Acceptance criteria:**
- [ ] Each (merchant × account × pattern) carries a tier in the data model.
- [ ] Tier promotion happens automatically on the 3rd silent-confirm; no user action required.
- [ ] Variance check fires *before* tier behaviour; a Trusted-tier transaction outside ±25% surfaces as Pending.
- [ ] 60-day staleness rule fires correctly on next transaction after gap.
- [ ] 3 overrides in 7 days = automatic single-tier demotion + toast notification.
- [ ] Merchant detail view shows current tier, sample patterns, and Reset action.
- [ ] User can manually demote or reset trust at any time from merchant detail.

**Phase:** Phase 2 (basic version) → Phase 3 (multi-axis patterns).
**Open design questions:** How is the tier surfaced visually on the merchant detail screen? Iconography for the 4 tiers? How "loud" is the demotion toast? What does the Trusted-tier ⓘ icon look like in the Day view list?

---

### 6.2 SMS-triggered confirm — refined notification UX ★

**Problem:** A notification that asks the user to think kills the moment. We need to compress the cognitive load to one physical action.

**The flow.**
1. On-device parser extracts merchant, amount, account, direction within 2 seconds of SMS arrival.
2. Notification fires. Ranking logic decides which variant:
   - **High-confidence** (Trusted-or-Master tier merchant, within ±25% variance) → silent auto-log. No notification. Appears in Day view next time user opens app.
   - **Mid-confidence** (Journeyman tier OR known merchant with new amount range) → notification with single inline "Got it" action. Lock-screen swipe-down-to-confirm supported. One physical action commits.
   - **Low-confidence** (Apprentice tier OR new merchant) → richer notification with category + bucket toggle pre-exposed inline. Two taps maximum.
3. Three notification outcomes:
   - **User taps Got it** (or swipes down) → committed silently; notification dismissed; app never opens.
   - **User taps Open Stack** → app opens directly to Pending Cards Stack with this card on top.
   - **User ignores** → transaction sits as Pending; on next app open with ≥3 pending, Stack auto-launches.

**Acceptance criteria:**
- [ ] Notification arrives within 2 seconds of SMS arrival on a mid-range Android device.
- [ ] High-confidence transactions never generate a notification.
- [ ] Mid-confidence notification commits with one tap or one downward swipe.
- [ ] Low-confidence notification exposes bucket toggle and category picker inline.
- [ ] Tapping Got it dismisses the notification AND commits the transaction in one action.
- [ ] App never auto-opens from a notification tap unless user explicitly tapped Open Stack.
- [ ] Notification icon renders as monochrome silhouette (Android requirement).

**Phase:** Phase 2.
**Open design questions:** Exactly which fields fit in an Android rich notification before truncation? What does the lock-screen interaction look like across Android versions (8 vs 14)? What's the haptic pattern on commit?

---

### 6.3 Pending Cards Stack ★ (refined — locked direction)

Full spec in Design Brief §8.5. Refinements added by this document:

- The stack now visually surfaces the Trust Ladder tier of each card as a small chip ("Apprentice — first time" / "Journeyman — learning" / etc.). This makes the system's confidence legible to the user.
- The "learning checkbox" on each card is replaced by a **smarter default**: if the user explicitly overrides the suggestion, the override IS the learning signal. No extra checkbox needed.
- Bulk action threshold lowered from 20 to 15 pending: "Confirm all as suggested" appears when ≥15 cards waiting.
- The "looks like some of these aren't right" prompt now appears after **3 dismissals** in one session (not 5) — tighter feedback loop with parser improvements.

**Acceptance criteria:**
- [ ] Stack auto-launches on app open with ≥3 unconfirmed transactions.
- [ ] Stack is visibly 3–4 cards deep with slight rotation on the under-cards.
- [ ] Swipe right confirms; swipe left dismisses; tap opens edit view.
- [ ] Tier chip is visible on each card.
- [ ] After clearing the last card, success state shows for 2s then auto-transitions to home.
- [ ] Bulk "Confirm all" CTA appears when ≥15 pending.
- [ ] 3 dismissals in one session triggers "want to adjust the parser?" prompt.

**Phase:** Phase 2.

---

### 6.4 Calendar-aware bucket suggestion (Feature A)

**Problem:** Same merchant on different days has different meaning. A Tuesday Swiggy lunch when the calendar says "Client lunch — Acme" is Business. A Saturday Swiggy is Personal. The user knows this; the app should too.

**The flow.**
1. On SMS arrival (or on Pending Card display), the parser checks the user's Google Calendar (with explicit consent given during onboarding) for an event in a ±90-minute window around the transaction.
2. If a matching event exists AND the event title contains keywords from a small heuristic dictionary (`client`, `meeting`, `call`, `lunch with`, `office`, vendor names from past Business transactions), the suggestion pre-fills as Business with the event's title used as the optional Note field.
3. Calendar evidence is shown as a small "📅 Acme lunch" pill on the Pending Card so the user sees *why* the system chose Business.
4. If the user overrides Business → Personal in this case, the override teaches: "this calendar pattern is not a Business signal for you."

**Privacy.**
- Calendar read happens on-device. Event titles are never sent to the cloud.
- User can revoke calendar permission anytime in Settings. App still works, just less smart.
- Calendar matching is opt-in during onboarding with explicit value framing: "Let Taco peek at your calendar to guess Business vs Personal? Nothing leaves your phone."

**Acceptance criteria:**
- [ ] Calendar permission requested with clear pre-explainer; defaults to off.
- [ ] When enabled, calendar lookup happens within 500ms of Pending Card render.
- [ ] Matching event title is shown as visible evidence on the card.
- [ ] User can override the suggestion in one tap; override trains the heuristic.
- [ ] Calendar event data never leaves the device.
- [ ] When permission is off, no calendar API calls fire and no UI references calendar.
- [ ] Works offline (calendar API caches recent events locally).

**Phase:** Phase 3.
**Open design questions:** Which calendar event keywords seed the initial heuristic dictionary? How does the evidence pill render — icon, text, both? What happens when multiple events fall in the ±90-minute window?

---

### 6.5 Cash withdrawal trail (Feature B) ★

**Problem:** ATM withdrawals show up as SMS-detected debits, but the actual spending of that cash is invisible to the tracker. Today users either log the withdrawal as an "expense" (wrong — it's a transfer to self) or skip it entirely (then nothing reconciles).

**The flow.**
1. ATM-withdrawal SMS is detected by a specific parser rule (looks for `ATM`, `cash withdrawal`, `WDL`).
2. Withdrawal is NOT logged as an expense. Instead, it creates a **cash pool** entry: account "Cash on hand," amount = +₹X, source = ATM, timestamp = SMS time.
3. The next manual entries (via FAB) tagged as "Cash" automatically draw from the active cash pool until depleted. Each manual cash entry reduces the pool balance.
4. Day view shows "Cash on hand: ₹X" as a small home insight tile when the pool is non-zero.
5. If pool remains non-zero after 30 days, the "unspent cash nudge" (Feature F) fires.
6. Multiple withdrawals stack — pool is FIFO so the oldest withdrawal is drained first.

**Acceptance criteria:**
- [ ] ATM withdrawal SMS creates a cash pool entry, not an expense.
- [ ] Manual entry sheet has an "Account" picker that includes "Cash on hand" with current balance shown.
- [ ] Selecting Cash on hand draws from the pool; pool balance updates immediately.
- [ ] Pool balance never goes negative — if a manual cash entry exceeds the pool, the excess is logged as "Cash (unaccounted)."
- [ ] Home insight tile appears only when pool > 0.
- [ ] Pool entries are visible in account settings with full audit trail (which withdrawal funded which expense).

**Phase:** Phase 3 (basic) + Phase 3 (unaccounted nudge).
**Open design questions:** Visual treatment of the Cash on hand tile? How prominent should the FIFO trail be in account detail? What happens when a user manually adds cash they brought from elsewhere (not an ATM withdrawal) — second tier of cash pool?

---

### 6.6 Reimbursable mode (Feature D) ★

**Problem:** Freelance consultants pay vendors personally and bill back to clients. Today this looks like a Business expense but is functionally a wash — the user shouldn't see it as a cost, and the matching client credit when it arrives shouldn't look like income. Currently users either log it as Business (overstates business cost) or skip it (loses tax-deductible evidence).

**The flow.**
1. On any Pending Card or manual entry, in addition to Personal/Business toggle, a third state is available: **"Bill back to [Client]"**. Selecting it requires picking a client from a small managed list (added on first use).
2. The transaction logs as a Business expense BUT carries a `reimbursable_client_id` field.
3. A new "Reimbursables" section appears in the Month view, summarising:
   - Outstanding amount per client
   - Date range of unreimbursed expenses
   - Quick "Mark reimbursed" action when a client credit arrives
4. When an income SMS hits (credit from a known client), Taco surfaces the matching open reimbursables and offers a one-tap "Match and close" action. Matched expenses are then excluded from net Business cashflow.
5. CSV export distinguishes: Business (kept), Business-Reimbursable (separate column for CA visibility).

**Acceptance criteria:**
- [ ] Three-way toggle (Personal / Business / Bill back) on every Pending Card and manual entry.
- [ ] Client list managed in Settings → Clients (name, identifier, optional default UPI ID).
- [ ] Reimbursables summary visible in Month view, scoped to current month + carry-over from prior months.
- [ ] Inbound client credit triggers a "Match these expenses?" prompt within 3 seconds of SMS arrival.
- [ ] Match-and-close action zeroes out matched expenses from Business cashflow totals.
- [ ] CSV export has separate `Reimbursable` column (Yes/No) for CA visibility.
- [ ] Reimbursable expenses are NEVER counted against Business budget caps.

**Phase:** Phase 3.
**Open design questions:** How does the three-way toggle look visually — chip group, segmented control? How do users add clients — proactive setup or lazy at first use? What's the matching algorithm when the credit amount doesn't exactly match (partial reimbursements)?

---

### 6.7 Merchant disambiguation card (Feature H)

**Problem:** A learned merchant occasionally means something different. Same Mahmood, but today the user paid him for office party supplies, not lunch. Today the system silently assumes the historical pattern. The disambiguation card is the inline trigger for multi-axis learning.

**The flow.**
1. When a Pending Card displays for a known merchant with an amount outside the ±25% variance band of the matched pattern, an inline expansion appears at the top of the card: "Mahmood usually means **Lunch** — is this still Lunch, or something different today?"
2. Two pills below the question: **"Same as usual"** / **"Different this time"**.
3. **Same as usual** → confirms with the suggested category; merchant pattern stays unchanged.
4. **Different this time** → opens an inline category + bucket override. The override creates a *new pattern* under the same merchant (multi-axis learning). Next time a similar amount/time-of-day hits, the new pattern is the suggestion.

**Acceptance criteria:**
- [ ] Disambiguation card appears only when amount is outside ±25% variance of matched pattern.
- [ ] Disambiguation is inline on the Pending Card, not a separate modal or screen.
- [ ] "Different this time" override creates a new pattern, not a replacement.
- [ ] After 3 confirmations of a new pattern, the new pattern is also tracked on the Trust Ladder independently.
- [ ] Merchant detail view shows all patterns under a merchant (e.g., "Mahmood — 2 patterns: Lunch · Supplies").

**Phase:** Phase 3 (depends on multi-axis Trust Ladder).
**Open design questions:** How visually distinct is the disambiguation expansion from the rest of the card? What happens when the user has 4+ patterns under one merchant — how cluttered does the merchant detail get?

---

### 6.8 Refund / reversal auto-cancel (Feature C)

**Problem:** When a merchant refunds a payment (returned Zomato order, cancelled Uber, failed transaction), a credit SMS arrives matching a recent debit. Today users either delete the debit manually (loses audit trail) or leave both in the totals (overstates spend and income).

**The flow.**
1. On any incoming credit SMS, parser checks: is there a debit within 7 days for the same merchant + same amount (±5%)?
2. If yes, a notification fires: "Looks like a refund from Zomato — cancel original ₹420 expense?"
3. Two actions in notification: **"Yes, cancel"** / **"No, it's separate"**.
4. **Yes, cancel** → both entries are flagged `refund_paired=true`; both stop counting toward totals (Day, Month, Budget). They remain visible in the Day view list with a strike-through visual.
5. **No, it's separate** → the credit logs normally as income.
6. CSV export includes refund-paired entries with a `Refund-paired` column.

**Acceptance criteria:**
- [ ] Credit SMS triggers refund-match scan within 2 seconds.
- [ ] Match window: 7 days back, same merchant, ±5% amount.
- [ ] User confirmation required before pairing (never automatic — the user is the truth).
- [ ] Paired entries stop counting in all totals but remain visible with strike-through.
- [ ] Paired entries can be unpaired from transaction detail.
- [ ] CSV export distinguishes paired entries.

**Phase:** Phase 2.
**Open design questions:** What's the visual treatment of a strike-through transaction in the list? Should paired transactions be hidden by a setting toggle?

---

### 6.9 Twin-transaction sniffer (Feature E)

**Problem:** At petrol pumps, restaurants, and POS terminals, a duplicate charge sometimes hits — UPI tries, fails silently, then a card swipe completes, but both SMSes arrive. Today users delete one manually.

**The flow.**
1. On every new debit, the parser scans the last 5 minutes for any other debit with: same merchant (or merchant family), amount within ±2%, different payment instrument.
2. If a match is found, both entries are flagged `possible_duplicate=true`.
3. The newer entry is held as Pending with a special "Looks like a duplicate of HP Petrol ₹670 from 3 min ago" warning at the top of the card.
4. Three actions: **"Keep both"** / **"Delete this one"** / **"Delete the other one"**.
5. If the user deletes one, the other returns to its normal Trust Ladder behaviour.
6. If the user keeps both, the flag is cleared and the system remembers the merchant pattern allows twins.

**Acceptance criteria:**
- [ ] 5-minute window scan fires on every new debit.
- [ ] Match criteria: same merchant family, ±2% amount, different payment instrument.
- [ ] Duplicate warning is visually distinct from a normal Pending Card.
- [ ] Both entries are shown side-by-side or stacked in the warning view.
- [ ] User has explicit choice — never auto-delete.

**Phase:** Phase 2.
**Open design questions:** How is "merchant family" defined — is "HP Petrol Andheri" the same family as "HP Petrol Bandra"? Acceptable false-positive rate before users find the warnings annoying?

---

### 6.10 "You withdrew but didn't spend" nudge (Feature F)

**Problem:** Cash pool (Feature B) leaks if users don't log cash spending. Without a gentle nudge, the pool sits stale and the bifurcation insight degrades.

**The flow.**
1. Every Sunday evening (paired with the weekly digest), check: is the cash pool ≥ ₹500 with no movement in 7+ days?
2. If yes, the weekly digest notification includes a single line: "₹X cash from your Tuesday withdrawal isn't logged — quick add?"
3. Tapping the line opens a pre-filled manual entry sheet with: Account = Cash on hand, Amount = full pool balance, Category = blank, Bucket = blank.
4. User can edit, split into multiple, or dismiss.
5. If dismissed, the nudge doesn't fire again for 14 days for that pool.

**Acceptance criteria:**
- [ ] Nudge appears only in the Sunday digest, never as a standalone notification.
- [ ] Fires only when pool ≥ ₹500 AND no movement in 7+ days.
- [ ] Tapping leads to pre-filled manual entry, not a special screen.
- [ ] User can dismiss; dismissal mutes for 14 days.
- [ ] Never moralises ("you wasted X") — purely factual.

**Phase:** Phase 4 (depends on Feature B from Phase 3).

---

### 6.11 Voice capture for cash (Feature G)

**Problem:** Cash transactions need to be logged immediately and one-handed. Typing "200 chai" while standing at the tea stall is friction. Voice is the right input modality for the cash use case.

**The flow.**
1. Long-press the + FAB → voice capture sheet rises with a single waveform-style visual and "Listening…" copy.
2. User speaks: "200 chai." Whisper (on-device, via React Native Whisper or fallback to Android SpeechRecognizer) transcribes.
3. Transcription is parsed into amount + merchant: "₹200 — chai".
4. Pre-filled manual entry sheet appears with the parsed values + smart defaults from merchant memory (if "chai" is a known merchant, category and bucket pre-fill).
5. User confirms or edits, then taps Save.
6. Drained from cash pool if the active account is Cash on hand.

**Privacy.**
- All voice processing on-device. Audio is never uploaded.
- Audio is discarded after transcription — never stored.
- Permission requested only when feature is first used, with clear pre-explainer.

**Acceptance criteria:**
- [ ] Long-press FAB triggers voice capture within 200ms.
- [ ] Whisper-on-device used as primary; Android SpeechRecognizer as fallback for devices that can't run Whisper.
- [ ] Transcription accuracy ≥ 85% on English-with-Indian-accent at quiet office volume.
- [ ] Audio is processed locally and discarded immediately after transcription.
- [ ] Microphone permission requested with pre-explainer; off by default.
- [ ] Feature gracefully degrades if Whisper model not loaded yet (falls back to keyboard).

**Phase:** Phase 4.
**Open design questions:** Does the user need to tap to stop, or is silence-detection sufficient? What happens with multi-language ("dois cigarette aur ek chai")? What's the visual treatment of the waveform?

---

### 6.12 Receipt photo bin — no OCR (Feature I)

**Problem:** For Business expenses, GST audit requires retaining the original receipt. Today users either lose receipts or hoard them in a drawer.

**The flow.**
1. Transaction detail view shows a "Attach receipt" CTA.
2. Tapping it opens the camera (or file picker) for a photo.
3. Photo is stored locally with the transaction record. Compressed to 1080p JPEG, encrypted at rest, synced to encrypted cloud backup.
4. Multiple photos per transaction supported (front + back of bill).
5. In Month view, transactions with receipts show a small 📎 indicator.
6. CSV export includes a `has_receipt` column. PDF export embeds the photos inline alongside each transaction (Business filter).

**No OCR in v1.** The photo is opaque storage. We do not parse it. The user types in the GST number or split if they want; this is rare enough that adding it as a free-form note field is acceptable.

**Acceptance criteria:**
- [ ] "Attach receipt" available on every transaction detail screen.
- [ ] Photo capture, file picker, and gallery import all supported.
- [ ] Photos compressed to ≤500KB each before storage.
- [ ] Photos encrypted at rest using Android Keystore.
- [ ] 📎 indicator visible on transactions with receipts in any list view.
- [ ] Photos can be deleted individually from transaction detail.
- [ ] Account deletion flow purges all photos.

**Phase:** Phase 4.
**Open design questions:** How is the camera flow integrated — full-screen camera, or system camera intent? How many photos per transaction before we limit?

---

### 6.13 Streaks (Feature K)

**Problem:** The Pending Cards Stack is a behavioural ritual. Without a quiet reinforcement, the ritual decays. A correctly-built streak system rewards the *correct* behaviour (clearing the stack) without ever moralising or pushing engagement.

**The flow.**
1. Streak metric: **"All caught up for X days in a row."** Measured by the Pending Cards Stack being empty at end-of-day (24:00 IST).
2. Tiny chip on home above the Day view title: "X-day streak ✦" — only appears at ≥3 days.
3. Reset is quiet: when broken, the chip just disappears the next morning. No notification, no shame copy.
4. Milestones unlock aesthetic touches, not features:
   - **7 days** → small celebratory illustration on the empty Stack state (one-time).
   - **30 days** → Hero insight card on home gets a barely-visible gold edge (permanent at this level until streak breaks).
   - **100 days** → "Master" pip appears on merchant detail screens (permanent at this level).
   - **365 days** → custom illustration for the streak chip itself.
5. Optional second axis: "Bucket-tagged X days in a row" — measures whether the user is actively tagging vs leaving everything at the default Personal. Tracked but only displayed in Settings → Stats (not on home).
6. Fully opt-out from Settings → Display → Show streaks.

**Acceptance criteria:**
- [ ] Streak chip appears only at ≥3 days and only when enabled in Settings.
- [ ] Streak resets at 24:00 IST based on Pending Cards Stack state.
- [ ] No notifications ever reference the streak (not at risk, not earned, not broken).
- [ ] Reset is silent — chip just disappears next morning.
- [ ] Milestones unlock visual touches via design tokens, not feature gates.
- [ ] Setting to disable streaks completely is available from day 1.
- [ ] Streak data is local-only — no server sync, no analytics on streak length.

**Phase:** Phase 4.
**Open design questions:** What does the streak chip look like — text only, icon + text, animated? What's the celebratory 7-day illustration's tone? Should there be a "longest streak" persistent stat anywhere?

---

## 7. User stories (top-priority, by persona)

**Bullseye user — salaried + side business**
- As a salaried freelancer, I want my SMS-based transactions to log themselves with the right bucket and category so I never have to remember to open the app.
- As a side-business owner, I want to bill expenses back to my clients and have the matching credit auto-close them so my Business cashflow is accurate.
- As a tax filer in March, I want a CSV export ready for my CA in 30 seconds so I never spend a Sunday recategorising again.
- As a person who pays in cash, I want to either speak my expenses or have ATM withdrawals tracked as a cash pool so my cash spending is visible.
- As a user who paid Mahmood ₹2,800 for office snacks (not his usual ₹200 lunch), I want the app to ask me about the unusual transaction so it doesn't silently miscategorise.

**Pure freelancer**
- As a consultant who tags everything as Business, I want the app to learn that and stop asking after a week so I'm not tapping Business on every transaction.

**Privacy-conscious user**
- As a user worried about SMS contents, I want to be able to read in plain language exactly what stays on my phone and what syncs to the cloud — and to be able to wipe everything in one tap.

**New user (onboarding)**
- As a new user, I want the SMS permission ask to come with a clear explanation of *why* and *what stays private* so I don't immediately deny.

---

## 8. Success metrics

### Leading indicators (measured at week 1, 2, 4)

| Metric | Target |
|---|---|
| Median time SMS → confirmed transaction | ≤ 5 seconds |
| % of transactions confirmed via notification (no app open) | ≥ 70% |
| % of merchants reaching Trusted tier within 4 weeks | ≥ 60% |
| % of transactions auto-confirmed (silent, no UI) at month 2 | ≥ 50% |
| Pending Cards Stack clear rate within 24 hours of opening | ≥ 90% |
| User-override rate on system-suggested bucket | ≤ 15% by day 30 |
| Disambiguation card → new pattern creation rate | ≥ 40% of triggers (validates multi-axis design) |
| Refund auto-cancel acceptance rate when offered | ≥ 80% |

### Lagging indicators (measured at month 1, 3, 6 post-launch)

| Metric | Target |
|---|---|
| Day-30 retention | ≥ 50% |
| Beta NPS | ≥ 40 |
| CSV exports per user per quarter | ≥ 1.5 |
| % of Business users actively using reimbursable mode | ≥ 35% (validates the feature, not just adoption) |
| Calendar-aware suggestion → confirmed-as-Business hit rate | ≥ 75% (validates the heuristic) |
| Cash pool reconciliation rate (% of pool spent through manual entries within 30 days) | ≥ 65% |
| Crash-free sessions | ≥ 99.5% |

### Anti-metrics (explicitly NOT optimising for)

- Daily active users
- Session length
- Notifications sent
- Push CTR
- Streak engagement

*If we ever start optimising for these, the brand collapses.*

---

## 9. Phase plan — updated timeline

| Phase | Scope | Original effort | New effort | Delta |
|---|---|---|---|---|
| **0** Foundation | Schema + auth + bare home shell. Schema now includes Trust Ladder state, reimbursable client, cash pool, receipt blob refs, refund pair flags. | ~1 wk | ~1.5 wk | +0.5 |
| **1** Manual baseline | Manual entry, Day view, Personal/Business toggle, categories, app lock | ~4 wk | ~4 wk | 0 |
| **2** Ingestion + confirm | SMS parser (HDFC/ICICI/SBI), Pending Cards Stack, refined notification UX, Trust Ladder basic, refund auto-cancel, twin-transaction sniffer | ~6 wk | ~7 wk | +1 |
| **3** Intelligence | Multi-axis Trust Ladder, merchant disambiguation card, calendar-aware suggestion, cash withdrawal trail, reimbursable mode, recurring auto-detect, statement upload de-dup | ~4 wk | ~9 wk | +5 |
| **4** Insight + auxiliaries | Month view, category breakdown, budgets, CSV export, weekly digest, monthly close, unspent-cash nudge, voice capture for cash, receipt photo bin, streaks | ~4 wk | ~6 wk | +2 |
| **5** Polish + ship | Onboarding, empty/error states, brand polish, Play Store, beta | ~3 wk | ~3 wk | 0 |
| **Total** | | **~22 wk** | **~30.5 wk** | **+8.5** |

**Realistic timeline expectations:**
- Solo full-time: ~7.5–8 months (from ~5–6 months)
- Solo evenings/weekends: ~14–16 months (from ~9–12 months)
- With a contracted Android engineer on Phases 2–4: ~5–6 months total

---

## 10. Data model implications

Each new feature adds to the canonical transaction model. Net additions:

| New field | Type | Purpose |
|---|---|---|
| `trust_tier` | enum(Apprentice, Journeyman, Trusted, Master) | Per (merchant × account × pattern) |
| `pattern_id` | uuid | Multi-axis pattern reference |
| `reimbursable_client_id` | uuid nullable | Reimbursable mode |
| `reimbursed_at` | timestamp nullable | Closure timestamp |
| `refund_pair_id` | uuid nullable | Paired refund-debit linkage |
| `possible_duplicate_of` | uuid nullable | Twin-sniffer linkage |
| `cash_pool_source_id` | uuid nullable | Cash trail FIFO linkage |
| `receipt_blob_ids` | array<uuid> | Receipt photo refs |
| `calendar_evidence` | string nullable | Cached calendar event title that drove the suggestion |
| `voice_captured` | bool | Provenance flag |

**New tables:**
- `clients` — for reimbursable mode (id, name, default_upi_id, created_at)
- `cash_pool_entries` — withdrawal events independent of expense entries
- `merchant_patterns` — separate from merchants; many-to-one
- `receipt_blobs` — encrypted blob references with metadata

**No structural impact on Personal/Business toggle.** "Bill back to client" is a UI-level third state but stores as Business + reimbursable_client_id under the hood. Keeps the existing data model integrity.

---

## 11. Open questions — for design + engineering to resolve

### Design-owned (Milestones 1–2)
- Visual treatment of Trust Ladder tiers (4 tier states, demotion toast, merchant detail tier display)
- Three-way Personal/Business/Reimbursable toggle visual pattern
- Calendar evidence pill on Pending Card
- Strike-through visual for refund-paired transactions
- Cash on hand insight tile + audit-trail UI
- Voice capture sheet visual + waveform treatment
- Receipt photo attach flow and 📎 indicator
- Streak chip + milestone aesthetic touches at 7/30/100/365 days
- Twin-transaction warning treatment

### Engineering-owned (Phase 0 / Phase 2)
- Choice of on-device Whisper variant (size vs accuracy tradeoff for voice)
- Calendar API integration — Google Calendar SDK vs Android Calendar Provider
- Refund-match algorithm tuning — exact threshold for "same merchant" (string distance? merchant family?)
- Twin-match algorithm tuning — what defines merchant family for petrol pumps with location variants
- Cash pool storage — single ledger entity vs per-withdrawal records
- Receipt photo encryption — Android Keystore symmetric key derivation specifics
- Sync conflict resolution UX when two devices edit the same transaction (assuming a future iOS / multi-device case)

### Product-owned (Abhishek, pre-Phase-2)
- Initial set of seed calendar keywords for Business detection
- Initial set of Business code/tag presets to recommend at onboarding
- Whether streaks should default ON or OFF for new users
- Pricing tier for v1.x freemium — defer until beta signal is in

### Legal/compliance (pre-launch)
- Play Store SMS permission Declaration Form copy
- Privacy Policy language for: SMS contents, calendar data, receipt photos, voice audio
- Account deletion flow exact behaviour (immediate vs 30-day grace)

---

## 12. Risks + mitigations

| Risk | Impact | Mitigation |
|---|---|---|
| Multi-axis trust ladder is too complex to ship in Phase 3 | Slips full timeline 2–3 wk | Ship single-axis (per-merchant) in Phase 2; multi-axis becomes Phase 3 enhancement, not a v1 blocker |
| Calendar permission denied by most users | Feature A degraded to dead code | Make it genuinely valuable when enabled (don't lecture about it); track opt-in rate as a leading indicator |
| Whisper on-device too slow on lower-end Android | Voice feature unusable for cash-stand use case | Fall back to Android SpeechRecognizer (cloud, but Google's own API); explicit privacy disclosure for the fallback |
| Reimbursable matching false-positives | User loses trust in auto-close | Always require user confirmation before pairing; never silent |
| Refund auto-cancel false-positives | User-visible totals fluctuate confusingly | Same — explicit confirmation required |
| Beta users dislike Pending Cards Stack auto-launch | Core interaction model broken | Test with ≥5 users at Milestone 2 design review; allow toggle in Settings to disable auto-launch if needed |
| 30-week timeline slips into 40+ weeks | Beta delayed past Q4 2026 | Hard-cut Phase 4 niceties (streaks, voice, receipts) if Phase 3 runs long. They are P1 in MoSCoW terms, not P0 |

---

## 13. MoSCoW prioritisation (for cutdown if timeline slips)

**Must-have (P0) — cannot ship without these:**
- All Phase 0 / Phase 1 / Phase 2 features
- Trust Ladder (basic, single-axis)
- Refund auto-cancel
- Reimbursable mode
- Cash withdrawal trail
- CSV export with FY range
- Account deletion flow

**Should-have (P1) — strong intent to ship but cuttable if Phase 3 runs long:**
- Multi-axis Trust Ladder (degrades gracefully to single-axis)
- Calendar-aware suggestion
- Merchant disambiguation card
- Twin-transaction sniffer
- Receipt photo bin

**Could-have (P2) — drop without regret if timeline pressure:**
- Voice capture for cash
- Streaks
- Unspent-cash nudge

**Won't-have (Won't this time) — explicitly deferred:**
- OCR on receipt photos
- End-of-FY one-tap close
- Splits
- Mascot
- iOS / web / tablet
- Multi-business
- Multi-currency
- Investment tracking
- Bill splitting between friends
- AA framework integration

---

## 14. What this spec does NOT do

This spec defines *what* gets built. It does not:

- Replace the Design Brief's brand, voice, or design-system guidance (Brief §4, §9 remain authoritative)
- Specify visual treatment of any screen (designer's craft, per Brief §15)
- Specify the SMS parser regex library (engineering implementation detail)
- Specify the Supabase schema in DDL form (engineering, will be drafted in Phase 0)
- Specify the OAuth flow for Google Sign-In (engineering, standard Supabase patterns)

---

## 15. Sign-off

| Role | Person | Status |
|---|---|---|
| Product lead | Abhishek Kumar | Awaiting sign-off |
| Design lead | TBD (to be engaged) | Pending |
| Engineering lead | Abhishek Kumar (self) | Awaiting sign-off |

Once signed off, this becomes the source of truth for v1 scope. Subsequent changes require a documented amendment.

---

*Document version 1.0 · 23 May 2026 · Drafted in conversation with Claude · Companion document to `Taco_Design_Brief.docx`.*
