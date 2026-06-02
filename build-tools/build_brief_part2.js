// Taco — Design Brief, Part 2: Sections 8-18
// Screen specifications, design system, components, references, accessibility, deliverables, etc.

const {
  Paragraph, TextRun, Table, TableRow, TableCell,
  AlignmentType, LevelFormat, HeadingLevel, BorderStyle, WidthType, ShadingType,
  VerticalAlign, PageBreak
} = require('docx');

// Reuse helpers (replicated from part 1 for self-containment)
const h1 = (t) => new Paragraph({ heading: HeadingLevel.HEADING_1, children: [new TextRun(t)] });
const h2 = (t) => new Paragraph({ heading: HeadingLevel.HEADING_2, children: [new TextRun(t)] });
const h3 = (t) => new Paragraph({ heading: HeadingLevel.HEADING_3, children: [new TextRun(t)] });
const h4 = (t) => new Paragraph({ heading: HeadingLevel.HEADING_4, children: [new TextRun(t)] });
const para = (text, opts = {}) => new Paragraph({ children: [new TextRun(text)], ...opts });
const space = () => new Paragraph({ children: [new TextRun("")] });
const pageBreak = () => new Paragraph({ children: [new PageBreak()] });
const bullet = (text, level = 0) => new Paragraph({
  numbering: { reference: "bullets", level },
  children: typeof text === "string" ? [new TextRun(text)] : text
});
const num = (text, level = 0) => new Paragraph({
  numbering: { reference: "numbers", level },
  children: typeof text === "string" ? [new TextRun(text)] : text
});
const callout = (text) => new Paragraph({
  shading: { type: ShadingType.CLEAR, fill: "F4EFE2" },
  border: { left: { style: BorderStyle.SINGLE, size: 18, color: "1F3A2B", space: 8 } },
  spacing: { before: 120, after: 120 },
  indent: { left: 200 },
  children: [new TextRun({ text, italics: true })]
});

const border = { style: BorderStyle.SINGLE, size: 4, color: "D8C5A4" };
const borders = { top: border, bottom: border, left: border, right: border };
const cellPad = { top: 80, bottom: 80, left: 140, right: 140 };

const cell = (text, opts = {}) => new TableCell({
  borders,
  width: { size: opts.width || 4680, type: WidthType.DXA },
  shading: opts.shade ? { type: ShadingType.CLEAR, fill: opts.shade } : undefined,
  margins: cellPad,
  verticalAlign: VerticalAlign.TOP,
  children: typeof text === "string"
    ? [new Paragraph({ children: [new TextRun({ text, bold: opts.bold, color: opts.color })] })]
    : (Array.isArray(text) ? text.map(line =>
        typeof line === "string"
          ? new Paragraph({ children: [new TextRun({ text: line, bold: opts.bold })] })
          : line) : [text])
});

const specTable = (rows, w1 = 2800, w2 = 6560) => new Table({
  width: { size: w1 + w2, type: WidthType.DXA },
  columnWidths: [w1, w2],
  rows: [
    new TableRow({
      tableHeader: true,
      children: [
        cell("Field", { width: w1, bold: true, shade: "1F3A2B", color: "FFFFFF" }),
        cell("Specification", { width: w2, bold: true, shade: "1F3A2B", color: "FFFFFF" })
      ]
    }),
    ...rows.map(([label, val]) => new TableRow({
      children: [
        cell(label, { width: w1, bold: true, shade: "F4EFE2" }),
        cell(val, { width: w2 })
      ]
    }))
  ]
});

const sectionTitle = (n, title) => h1(`${n}. ${title}`);

// Helper: full screen spec block
const screenSpec = (num, title, fields) => {
  const arr = [h2(`${num} ${title}`)];
  arr.push(specTable(fields));
  arr.push(space());
  return arr;
};

// ------------------------------------------------------------------
// SECTION 8 — SCREEN SPECIFICATIONS
// ------------------------------------------------------------------
const section8 = [
  sectionTitle("8", "Screen specifications"),

  para("This section is the working reference during design. Every screen in the v1 scope has a specification covering: purpose, layout direction, content and data shown, interactions and states, acceptance criteria. Where a screen has multiple states (loading, empty, populated, error), all are listed."),
  para("Screens marked ★ are critical — design these first and at highest fidelity."),
  para("The specifications below describe what each screen must do; they deliberately do not prescribe visual treatment. That is the designer's craft."),
  space(),

  ...screenSpec("8.1", "Splash & app lock ★", [
    ["Purpose", "Brief brand moment on app launch; gate access behind biometric/PIN."],
    ["Layout", "Full-screen, centred Taco wordmark with subtle entrance animation. Transitions to app lock prompt within 1–2 seconds. On unsuccessful biometric, allow PIN fallback. Maximum 3 PIN attempts before requiring re-sign-in."],
    ["Content", "Taco logo, optional one-line brand promise. Biometric prompt is system-rendered (Android BiometricPrompt). PIN entry is custom UI with 4 or 6 digit numeric keypad."],
    ["Interactions", "App lock triggers on cold launch, on resume after >5 minutes in background. Biometric is offered first if device supports and user enabled it. PIN is fallback. Forgot PIN → sign out and re-authenticate fully."],
    ["States", "Splash → app lock prompt → app home (success path). App lock disabled → splash → home (if user chose to skip lock in onboarding). PIN incorrect → shake animation + error message + retry counter. Lockout → \"Too many attempts. Sign in again.\""],
    ["Acceptance criteria", "(1) Splash never exceeds 2 seconds. (2) Biometric prompt is the OS-native style, not custom. (3) PIN entry has clear retry counter. (4) On 3rd failure, user is signed out, requiring full re-auth. (5) Lock can be disabled in Settings (with explicit warning about security implications)."]
  ]),

  ...screenSpec("8.2", "Onboarding sequence", [
    ["Purpose", "Set expectations, earn permission, get the user to first value within 90 seconds."],
    ["Layout", "Multi-step flow: Welcome carousel (3 slides) → Sign-in chooser → (if sign-up) Account creation → Permission explainer → System permission prompt → Account setup → Optional statement upload → Tutorial. Each step is full-screen with progress indicator at top."],
    ["Content — Welcome carousel slides", "Slide 1: \"Stop typing your expenses\" — illustration of an SMS auto-becoming a transaction. Slide 2: \"Personal and Business, cleanly separated\" — illustration of two-compartment visual. Slide 3: \"Tax-ready in 30 seconds\" — illustration of CSV export. Each with one-line headline + brief sub. \"Get started\" CTA at bottom."],
    ["Content — Permission explainer", "Pre-prompt screen with: large icon, clear headline (\"Taco needs to read your bank SMS\"), 3 bullet reassurances (\"On your device, never uploaded,\" \"Only bank/UPI messages,\" \"You can turn this off anytime\"), CTA \"Allow SMS access\" → triggers system prompt."],
    ["Content — Account setup", "Form to add bank account/card: name (e.g., \"HDFC Salary\"), type (Bank / Card / Wallet / Cash), default bucket (Personal / Business / Ask each time). Allows multiple. \"Add another\" or \"Done\" CTAs."],
    ["Interactions", "Forward navigation via CTA. Back navigation via system back. Skip available on Welcome and Statement Upload. Account setup requires at least one account added. SMS permission can be declined — app continues, but flags reduced functionality."],
    ["States", "First-launch — full sequence. Returning user with cleared data — abbreviated sequence (skip welcome). Permission denied — show \"You can grant later in Settings\" and proceed to manual-only mode."],
    ["Acceptance criteria", "(1) Time from launch to first usable screen ≤ 90 seconds for an attentive user. (2) Permission denial does not block app use. (3) Coach marks on tutorial are dismissable and never re-appear. (4) Sample categories are pre-seeded so the empty home isn't actually empty."]
  ]),

  ...screenSpec("8.3", "Sign-in / Sign-up", [
    ["Purpose", "Authenticate the user using one of three methods."],
    ["Layout", "Chooser screen with three primary CTAs: Google (most prominent), Email & password, Mobile OTP. Below: \"By continuing, you agree to our Terms and Privacy Policy\" with inline links."],
    ["Content — Google", "Standard Google Sign-In button (follow Google brand guidelines exactly). Tap launches native Google account picker."],
    ["Content — Email", "Tap leads to email form: email field, password field, \"Forgot password?\" link, primary CTA. Toggle for \"New user? Create account\" reveals additional name field. Password requirements clearly shown (8+ characters, one number)."],
    ["Content — Mobile OTP", "Tap leads to mobile entry form: +91 country code prefix locked, 10-digit mobile field, \"Send OTP\" CTA. On send, transitions to 6-digit OTP entry screen with auto-fill support, resend after 30s."],
    ["Interactions", "All methods land on the same authenticated state. First-time user routed to onboarding; returning user routed to home or pending stack."],
    ["States", "Form invalid — inline error messages per field. Authentication failed — banner at top of form with retry. Network error — full-screen friendly message with retry. Lockout (rare) — \"Too many attempts. Try again in 5 minutes.\""],
    ["Acceptance criteria", "(1) Google sign-in must work in one tap from chooser. (2) Password field has show/hide eye icon. (3) OTP auto-fill works on Android devices that support it. (4) All error messages are specific and actionable, not generic."]
  ]),

  ...screenSpec("8.4", "Home — Day view ★ (LOCKED DIRECTION)", [
    ["Purpose", "Primary surface. User opens app and immediately sees: where today stands, where the month stands, where business is, where budgets are. Direction is the Dashboard variant locked earlier in product brainstorm."],
    ["Layout", "Top: header with greeting + avatar. Below: 2×2 grid of insight cards (Today, MTD with projection, Business net cashflow, Budgets snapshot). Below: horizontal scrollable date strip for current month (active day highlighted, jump-to-date affordance). Below: filter chips (All / Personal / Business) above transaction list for selected day. Floating + FAB bottom right. Persistent bottom nav at very bottom."],
    ["Content — Header", "\"Good morning, [Name] 👋\" or time-appropriate variant. Avatar tap opens profile sheet. Optional notifications bell with badge."],
    ["Content — Insight card 1: Today", "Background: dark surface for visual emphasis. Label: TODAY. Value: total spent today (e.g., ₹4,510). Sub: Personal vs Business split (P: ₹1,090 · B: ₹3,420). Footer: count of transactions."],
    ["Content — Insight card 2: Month MTD", "Background: warm surface. Label: MAY MTD (current month). Value: ₹28,450. Sub: \"On pace for ₹61k\" with projection bar (current vs projected). Tap leads to Month view."],
    ["Content — Insight card 3: Business net cashflow", "Background: business-bucket-coloured (slightly tinted). Label: BUSINESS NET (MAY). Value: + ₹33,750 (in green if positive, dimmed if neutral). Sub: \"In: ₹45k · Out: ₹11.25k\". Trend indicator (↑12%)."],
    ["Content — Insight card 4: Budgets", "Background: alert-coloured if any budget is near/over. Label: BUDGETS. Shows top 2 budgets with progress bars and percentages. Tap leads to Budget view."],
    ["Content — Date strip", "Horizontal list of date pills for current month. Active day is visually distinct. Days with transactions show a small dot indicator. Today is labelled \"TODAY\". Future days are subtly dimmed. Right end shows \"May ›\" affordance to jump to month picker."],
    ["Content — Transaction list", "Tappable rows showing: small coloured dot (P/B/awaiting), merchant name + category, amount on the right (signed for income). Awaiting-confirm rows have a distinct dashed-orange treatment. Tap row to expand inline or open detail."],
    ["Content — Empty day", "Friendly empty state: small illustration, \"Nothing logged for this day.\""],
    ["Interactions", "Date pill tap → list updates. Filter chip tap → list filters by bucket. Transaction tap → detail. Long-press transaction → quick actions (delete, change cat, change bucket). FAB tap → manual entry sheet. Card tap → corresponding deep-link (insight 2 → Month view, insight 4 → Budget view)."],
    ["States", "Populated (most common). Empty day. Loading (skeleton bars). Error fetching data — fallback to cached + small banner."],
    ["Acceptance criteria", "(1) Day view loads from cache within 100ms — never wait for network. (2) Date strip is horizontally swipeable and snaps to date pills. (3) Insight cards are tappable as a unit, not just the text. (4) FAB is reachable with thumb on standard Android phone sizes (one-handed test). (5) Filter selection persists during the session."]
  ]),

  ...screenSpec("8.5", "Pending Cards Stack ★ (LOCKED — auto-launch when ≥3 pending)", [
    ["Purpose", "The killer interaction. When user opens the app with backlog of unconfirmed transactions, this is the first surface — they cannot proceed to home without engaging. The intent is fast, satisfying, intuitive batch-confirmation."],
    ["Layout", "Full-screen modal-style takeover. Top: header (\"Catch up\" / X waiting on you / skip all). Below header: progress indicator (dots or segmented bar). Centre: card stack — top card prominent, 3-4 cards visibly stacked behind with slight scale-down + offset + alternating rotation. Below stack: insight pill showing budget context for active card. Bottom: 3 circular action buttons (Tinder-style) — Dismiss (smaller left), Edit (smaller centre), Confirm (larger right)."],
    ["Content — Active card", "(1) Top row: icon bubble (44–48px) + merchant name + source/time. Icon is from category icon library, coloured to match card theme. (2) Centre: amount (display-size, hero typography). For income, prefix with + and tint green. (3) Category chip — tappable to change. If Business, optional code chip alongside. (4) Bucket toggle (Personal / Business) — sticky-default, tappable. (5) Always-do row — checkbox + \"Always do this for [merchant]\" — controls merchant-memory creation. (6) Insight pill anchored below the card (not inside it) — shows budget context for active transaction."],
    ["Content — Cards behind", "Same content but at reduced opacity (0.95, 0.85, 0.7) and scale (0.95, 0.90, 0.85). Slight alternating rotation (-3°, +2°, -2°) so the stack reads as a physical pile of cards, not duplicates."],
    ["Interactions", "Top card: (1) Swipe right past threshold → confirm with current settings + animate off-screen with rotation. (2) Swipe left → dismiss as \"not mine.\" (3) Tap card body → open full edit view. (4) Tap circular buttons at bottom → same as swipe. (5) Tap category chip → change category. (6) Tap bucket toggle → switch P/B. After top card animates off, next card springs forward with subtle bounce."],
    ["Content — Card colour system", "Each card has a distinct fresh pastel background tinted to its category family (food = butter yellow, supplies = mint, transport = lavender, etc.). The designer must produce a coherent palette of 6-8 pastel themes that cycle through the queue."],
    ["Content — Success / done state", "On last card cleared: stack area transitions to celebration illustration (custom mark — not emoji), \"All caught up\" headline, \"Clean slate. Time to make some money.\" sub, auto-transition to home after 2s or \"View home\" CTA."],
    ["States", "Active (cards in stack). Empty (0 pending — this screen should not be reachable; auto-launch only triggers ≥3 pending). Single-card mode (1–2 pending — show the stack with just visible cards, no auto-launch). Done state. Loading (initial render). Error (parser data missing — fallback message)."],
    ["Acceptance criteria", "(1) Card swipe must feel native — rotation tied to swipe distance, spring physics on release, threshold ~30% of screen width. (2) Animation duration 400–500ms total. (3) Reduced motion preference disables rotation/scale, keeps simple slide. (4) Action buttons must be reachable with thumb. (5) Confirm button is visually dominant (largest, lime/accent). (6) User must be able to exit the stack via \"skip all\" at any time — this dismisses the stack without confirming any cards (they stay pending)."]
  ]),

  ...screenSpec("8.6", "Transaction detail / edit", [
    ["Purpose", "Full inspection and editing of a single transaction. Reached via tap from day list, month list, or edit from pending card."],
    ["Layout", "Full-screen view (back arrow top-left). Top: source pill (\"From SMS · 8:14 AM\"). Centre: hero amount (large, centred). Below: edit-in-place fields: Merchant (tap to rename), Category (tap → category picker), Bucket toggle (Personal/Business), Code/Tag field (visible when Business), Notes (optional, free text). Bottom: insight strip (budget context). Footer: Save and Delete buttons."],
    ["Content", "Every field is tappable to edit. Source field is read-only with subtle visual treatment indicating origin (SMS / Statement / Manual). Notes field accepts up to 200 characters."],
    ["Interactions", "Field tap → inline edit or modal picker depending on field type. Bucket toggle → instant switch. Delete → confirm dialog (\"Delete this transaction? Can't be undone.\"). Save → return to previous screen with confirmation toast."],
    ["States", "Editing. Saving (button spinner). Saved (success toast, navigate back). Delete confirm dialog. Delete success."],
    ["Acceptance criteria", "(1) All edits are non-destructive until Save is tapped. (2) Save is disabled if amount is invalid or merchant is empty. (3) Delete requires explicit confirmation with destructive styling on the confirm button."]
  ]),

  ...screenSpec("8.7", "Manual entry ★", [
    ["Purpose", "Add a transaction not captured by SMS. Cash, missed UPI, anything ad-hoc. Speed is paramount."],
    ["Layout", "Bottom sheet rising from FAB tap. Top: drag handle + \"Add transaction.\" Then: large amount input (numeric keypad auto-opens), merchant field (text), category chip (defaults to last-used or smart-suggested as user types merchant), bucket toggle, date selector (defaults to today, tap to change), optional notes. Bottom: \"Save\" primary CTA + \"Save and add another\" secondary."],
    ["Content", "Amount field is the visual hero — large, central, formatted as ₹ + digits as they type. Merchant field shows autocomplete suggestions as user types based on merchant history. Category chip shows pre-selected category with edit affordance."],
    ["Interactions", "Numeric keypad auto-focuses amount on sheet open. Tab/next moves to merchant. As user types merchant, autocomplete suggests known merchants with their default category and bucket pre-filled. \"Save and add another\" commits and clears the form for repeat entry without dismissing the sheet."],
    ["States", "Empty (initial). Typing (fields validating in real time). Suggesting (autocomplete dropdown active). Submitting (Save spinner). Saved (toast + sheet dismisses, or sheet resets if \"Save and add another\")."],
    ["Acceptance criteria", "(1) Sheet rises with smooth spring animation. (2) Amount input has numeric-only keypad. (3) Merchant autocomplete is instant (no network call — pull from local cache). (4) Save is disabled until amount > 0 and merchant has at least 1 character. (5) Date defaults to today but is backdate-able. (6) Sheet dismisses on swipe-down gesture or tap outside."]
  ]),

  ...screenSpec("8.8", "Month view", [
    ["Purpose", "Monthly summary for review and export. Reached via Month tab in bottom nav, or monthly close notification."],
    ["Layout", "Top: month picker (e.g., \"May 2026 ‹ ›\"). Below: total card showing month total + Personal/Business split (similar treatment to home Today card but full-width). Below: category breakdown chart (designer choice between bar, donut, or horizontal stacked — propose options). Below: filter chips (All / Personal / Business). Below: transaction list grouped by day, with day-headers showing day total. Floating Export CTA bottom-right."],
    ["Content — Month total card", "Total spent for the month + breakdown by bucket. Subtle trend indicator vs previous month."],
    ["Content — Category breakdown", "Top 6-8 categories ranked by spend. For each: category icon, name, amount, percentage of total, visual bar. Tap a category → drill into that category for the month."],
    ["Content — Transaction list", "Grouped by day with day-headers. Each transaction row similar to home day view treatment."],
    ["Interactions", "Month picker tap → modal picker for any month. Category tap → drill into category-month view. Filter chip → list and chart update. Export CTA → export config sheet."],
    ["States", "Populated. Loading. Empty month (no transactions yet — usually only for current month early in the month). Error."],
    ["Acceptance criteria", "(1) Month switching is smooth — no full-screen loading. (2) Filter selection persists when switching months. (3) Export reachable in at most 2 taps from this screen."]
  ]),

  ...screenSpec("8.9", "Category breakdown / drill-in", [
    ["Purpose", "See all transactions in a specific category for a specific time period."],
    ["Layout", "Top: category icon + name + period (\"Fuel · May 2026\"). Below: total + average per transaction + count. Below: trend chart (small spark line showing this category over last 6 months). Below: full transaction list for this category in this period."],
    ["Content", "All matching transactions, sortable by date (default), amount, or merchant."],
    ["Interactions", "Sort menu, filter to bucket within category, tap transaction → detail view, back to Month view."],
    ["States", "Populated. Empty (no transactions in category for period). Loading."],
    ["Acceptance criteria", "(1) Total at top must be the sum of all visible transactions — no math discrepancies. (2) Trend chart must be tappable to switch period."]
  ]),

  ...screenSpec("8.10", "Budget list & creation", [
    ["Purpose", "Manage all budgets. List view + create flow."],
    ["Layout — List view", "Each budget shown as a card with: scope (e.g., \"Food\" or \"Personal — Overall\"), period (Monthly), current spend / cap, percentage with visual progress bar, status colour (green / amber / red). \"+ Add budget\" CTA pinned bottom or top. Empty state if no budgets created."],
    ["Layout — Creation sheet", "Bottom sheet with: scope picker (Category or Bucket), then specific category or bucket selection, then monthly limit amount, then \"Create budget\" CTA."],
    ["Content — Empty state", "Friendly illustration + \"No budgets yet — set caps for categories or buckets to stay aware of where your money goes.\" + \"Create your first budget\" CTA."],
    ["Interactions", "Card tap → budget detail. + Add → creation sheet. Long-press card → quick actions (edit, delete)."],
    ["States", "Empty. Populated. Loading. Creating budget — sheet open with validation. Created → toast + return to list."],
    ["Acceptance criteria", "(1) Status colour is unambiguous — green under 80%, amber 80-99%, red 100%+. (2) Budget creation requires all three fields. (3) Cannot create duplicate budget for same category-period combination."]
  ]),

  ...screenSpec("8.11", "Budget detail", [
    ["Purpose", "Deep view of a single budget — current state, trend, what's contributing."],
    ["Layout", "Top: budget header (scope + period). Centre: progress visualisation (large circular or bar — designer choice). Below: \"Spent ₹X of ₹Y\" + \"₹Z remaining for the month\". Below: trend over last 6 months (small bar chart). Below: transactions this period that count against this budget (list). Top-right: edit menu."],
    ["Content", "Trend chart shows what was spent each month for this scope. Transactions list shows everything counting toward this budget this period, sorted newest first."],
    ["Interactions", "Tap transaction → detail. Edit menu → modify cap, change period (only monthly in v1), delete budget."],
    ["States", "Under (green). Approaching (amber, 80-99%). Breached (red, ≥100%). Empty period (no spending yet)."],
    ["Acceptance criteria", "(1) Status colour matches list view. (2) Trend chart shows the cap as a reference line. (3) Edit and delete require confirmation."]
  ]),

  ...screenSpec("8.12", "Bank statement upload", [
    ["Purpose", "Backfill historical transactions from a bank PDF or CSV statement. Critical for the first-time user (\"upload your last month's statement\") and for users who travel/don't have SMS coverage for a period."],
    ["Layout — Step 1: file pick", "Friendly explainer with \"What we support: HDFC, SBI (more coming)\" + \"Choose file\" CTA → opens system file picker."],
    ["Layout — Step 2: parsing", "Indicator screen with friendly copy (\"Reading your HDFC statement…\") + estimated time. Animated illustration suggesting work in progress."],
    ["Layout — Step 3: review", "List of parsed transactions. Each row shows: date, merchant, amount, suggested category, suggested bucket. New entries are clearly marked \"NEW.\" Duplicates (matched against existing SMS captures) are marked \"already logged — skipping\" by default with a toggle to include if user disagrees. Bulk actions at top: \"Confirm all,\" \"Customise.\""],
    ["Layout — Step 4: confirm", "Summary screen: \"Importing 47 new transactions. 12 duplicates skipped.\" + \"Import\" primary CTA + \"Back to review\" secondary."],
    ["Interactions", "File pick → parse → review → confirm. User can edit category/bucket on any row before confirming. Cancel at any point returns without commit."],
    ["States", "Idle (Step 1). Parsing. Review (all rows shown). Customising row (inline edit). Confirming. Success (back to home with toast). Failure — parse failed (\"We couldn't read this file — try a different format or contact support\") or bank not supported (\"We don't support [Bank] yet — let us know which bank and we'll prioritise it\")."],
    ["Acceptance criteria", "(1) Parse should complete in <5 seconds for typical monthly statement. (2) Duplicate detection must work — if user uploaded their statement after SMS already captured those transactions, they should not appear twice. (3) User must be able to bulk-confirm without reviewing each row. (4) Failed parse must not lose the user — clear next step always shown."]
  ]),

  ...screenSpec("8.13", "Settings (More tab)", [
    ["Purpose", "All non-primary actions. Profile, accounts, notifications, privacy, export, account deletion."],
    ["Layout", "Scrollable list of sections, each leading to its own sub-screen. Top: profile preview (avatar + name + email)."],
    ["Sub-screen — Profile", "Edit name, email, avatar. Change password (if email auth used)."],
    ["Sub-screen — Accounts", "List of declared bank accounts/cards with default bucket. Add/edit/delete account. Each account shows: name, type, default bucket, transaction count."],
    ["Sub-screen — Notifications", "Toggle each notification class: Real-time SMS confirms, Weekly digest, Monthly close, Budget alerts. Each with brief description."],
    ["Sub-screen — App lock", "Toggle biometric, set PIN, change PIN, configure auto-lock timing (immediate, 1 min, 5 min, never). Warning when disabling."],
    ["Sub-screen — Privacy", "Explainer of what's on-device vs synced. Toggle cloud sync (if user wants pure local mode). \"What data we store\" with plain-language explanation. \"Export your data\" CTA → leads to export. \"Delete your account\" CTA → leads to deletion flow."],
    ["Sub-screen — Data export", "Export all transactions, settings, or category mappings as CSV / JSON / PDF report."],
    ["Sub-screen — About", "App version, what's new, send feedback, rate us, Privacy Policy, Terms of Service, Open-source acknowledgements."],
    ["Sub-screen — Account deletion ★", "MANDATORY for Play Store. Three-step flow: (1) Explainer of what gets deleted, (2) Optional export prompt (\"Want a copy of your data first?\"), (3) Confirmation requiring user to type \"DELETE\" or similar friction. After confirm: sign out + server-side delete kicked off + return to sign-in screen with confirmation."],
    ["Acceptance criteria", "(1) Settings is reachable in 2 taps from anywhere via bottom nav. (2) Profile changes save immediately. (3) Account deletion is required for Play Store compliance — must work end-to-end before launch. (4) Privacy explainers use plain language, no legalese."]
  ]),

  ...screenSpec("8.14", "System notifications", [
    ["Purpose", "Engage user outside the app. The most important surface after the home screen — many users will interact only via notifications."],
    ["Layout — SMS-triggered confirm (rich notification)", "Android notification with: app icon, \"taco · just now,\" title (\"– ₹670 at HP Petrol Pump\"), subtitle (\"Suggested: Personal · Fuel\"), inline bucket toggle, inline [Confirm] action button, inline [Edit] action button (opens app to Pending Stack)."],
    ["Layout — Weekly digest", "Sunday evening 8pm. Title (\"Your week in money\"), body (\"₹4,200 spent. ₹2,800 Personal, ₹1,400 Business. 3 transactions awaiting confirmation.\"), single CTA [Review]."],
    ["Layout — Monthly close", "1st of month, 9am. Title (\"May closed — your numbers\"), body (\"₹32,000 total. ₹20,500 Personal, ₹11,500 Business.\"), CTA [Export to CSV]."],
    ["Layout — Budget alert (80%)", "When user crosses 80% of any budget. Title (\"Fuel budget — 80%\"), body (\"₹4,000 of ₹5,000 spent so far. 9 days left in May.\"), CTA [View budget]."],
    ["Layout — Budget alert (100%)", "When user breaches budget. Title (\"Fuel budget — over\"), body (\"You've spent ₹5,200 of your ₹5,000 cap.\"), CTA [View budget]."],
    ["Content", "All notifications must use the Taco notification channel (so users can configure per Android settings). Notification icon must be the Taco monochrome icon (Android requirement)."],
    ["Interactions", "Inline actions are critical — confirm without opening the app. Other notifications deep-link to the relevant screen."],
    ["States", "All notifications respect Settings preferences — if user disabled a class, those don't fire. Quiet hours not in v1 — designer should propose for v2."],
    ["Acceptance criteria", "(1) Notifications fire within 2 seconds of trigger. (2) Inline confirm commits without opening the app. (3) All notifications dismissable. (4) Each class is independently toggleable in Settings."]
  ]),

  ...screenSpec("8.15", "Empty states library", [
    ["Purpose", "Empty states are not wasted space — they're brand moments. Every empty state must say something useful and feel on-brand."],
    ["Inventory", "(1) No transactions today — \"Nothing logged today\" + sample illustration. (2) No pending cards — \"All caught up\" + check illustration. (3) No budgets created — \"No budgets yet\" + CTA. (4) No accounts added — \"Add your first account\" + CTA. (5) Search returns nothing — \"Nothing matched\" + suggest different search. (6) Month view empty — \"No transactions in [month]\" + invite to backfill via statement. (7) Category drill-in empty — \"You haven't spent on [category] this month\"."],
    ["Style", "Each empty state has: small custom illustration (no stock), short headline (5-7 words max), one-line context, optional CTA. Tone: friendly, never sad."],
    ["Acceptance criteria", "(1) Every list view in the app has a designed empty state. (2) Empty states never use stock illustrations. (3) Where useful, an empty state should offer a CTA to populate the screen."]
  ]),

  ...screenSpec("8.16", "Error states library", [
    ["Purpose", "When things break, the user should know what happened and what to do. Errors are a craft surface."],
    ["Inventory", "(1) Network offline — banner at top of affected screens, cached data still usable. (2) SMS parser failed on a specific message — inline note on the failed parse with \"Help us improve — was this a transaction?\" feedback. (3) Statement parse failed — full-screen friendly error with retry + report. (4) Bank not supported — friendly note with CTA to request support for that bank. (5) Authentication failed — clear message with retry. (6) Generic fallback — \"Something went wrong\" with retry + report option."],
    ["Style", "All error states use the same visual language: small illustration, clear cause statement, clear action. Never blame the user."],
    ["Acceptance criteria", "(1) Every error has a clear retry or recovery path. (2) Network errors degrade gracefully — never block use of cached data. (3) Error reports include enough context for engineering to debug (anonymised)."]
  ]),

  pageBreak()
];

// ------------------------------------------------------------------
// SECTION 9 — DESIGN SYSTEM REQUIREMENTS
// ------------------------------------------------------------------
const section9 = [
  sectionTitle("9", "Design system requirements"),

  para("The designer should build a complete design system in Figma — variables for tokens, components for repeated patterns, styles for typography. The principles below are locked; the specific values are the designer's craft."),
  space(),

  h2("9.1 Brand identity guardrails"),
  para("These are non-negotiable. Everything the designer produces should pass these tests."),
  bullet("Not orange. The accent colour is not orange. This is a deliberate distancing from the existing Indian fintech palette (Swiggy, ICICI brand, Genie, half the wallets)."),
  bullet("Not dark-mode-as-premium. We are not building a dark luxe banking app. The brand is warm, fresh, light."),
  bullet("Not Indian cliché. No saffron-green-white tricolour, no rangoli motifs, no lotus icons. The app is for Indians but does not lean on visual desi-isms."),
  bullet("Not enterprise. The brand is consumer-facing. No grey-on-grey, no spreadsheet-feel, no \"professional\" stiffness."),
  bullet("Warm over cold. Cream backgrounds, not pure white. Warm dark colours, not pure black. Soft shadows, not harsh."),
  bullet("Character over polish. We'd rather feel a little playful than feel sterile. Personality leaks through copy, icons, illustrations, motion."),

  h2("9.2 Colour palette — directional guidance"),
  para("The designer will produce the final palette. The direction is:"),
  bullet("Background family: warm cream / peach (somewhere in the #FFF1E6 to #F4EFE2 range). Never pure white."),
  bullet("Primary deep / brand: a fresh, confident dark colour — leaning forest green or deep olive. Not navy, not pure black."),
  bullet("Energy accent: a fresh bright colour that replaces orange — leaning lime green, chartreuse, or coral. Used sparingly on CTAs and highlights."),
  bullet("Secondary highlight: a buttery yellow or soft gold — used in budget breach warnings, badges, code tags."),
  bullet("Bucket colours: Personal and Business need distinct, instantly recognisable colour identities. Personal could lean a soft slate blue or muted purple. Business could be the brand's primary deep colour, or a distinct mature green."),
  bullet("Status colours: success (green family), warning (amber/yellow family), error (coral/red family — not aggressive). All should harmonise with the brand palette, not feel imported from a UI kit."),
  bullet("Card colours (Pending Stack): a coherent set of 6-8 fresh pastel themes (butter, mint, peach, sage, lavender, blush, sky, etc.) for differentiating cards in the stack."),
  callout("Design exploration ask: produce 3-5 palette directions for review. Each should include: background, deep, accent, highlight, Personal, Business, success/warn/error, and the 6-8 stack-card pastels. Show them applied to the Pending Cards Stack screen so we can compare in context."),

  h2("9.3 Typography"),
  bullet("Use Plus Jakarta Sans as the default. It is modern, friendly, has personality without being playful, and renders well at small sizes (critical for transaction lists)."),
  bullet("Acceptable alternatives if a strong rationale: Manrope, Geist, Inter, DM Sans. All Google Fonts (free, easy distribution)."),
  bullet("Establish a clear type scale — display (50px+ for hero amounts), title (28-34px for screen titles), heading (18-22px), body (14-16px), caption (11-12px), micro-label (9-10px all-caps with letter-spacing)."),
  bullet("Use tabular numerals (font-feature-settings: tnum) for any amount, total, or numeric data. Amounts shifting around as digits change is a hallmark of amateur finance UI."),
  bullet("Indian number formatting: ₹1,25,000 not ₹125,000 (lakhs/crores convention). Designer should design number displays to handle long numbers gracefully (₹1,25,00,000 is 10 chars wider than ₹1,250)."),
  bullet("Letter-spacing: tight on display, neutral on body, +1.5-2 on small all-caps labels."),

  h2("9.4 Iconography"),
  bullet("Baseline icon library: Lucide. Free, MIT-licensed, comprehensive, designs cohesively."),
  bullet("Use Lucide for: every functional icon (navigation, actions, fields, status, etc.)."),
  bullet("Custom illustrations for: category icons (food, transport, fuel, etc.) if the designer wants to express character through category visuals. Optional but encouraged. If skipped, Lucide categorical icons are acceptable."),
  bullet("Custom illustrations for: empty states, error states, onboarding scenes, success / done states. These are brand moments. Bespoke illustrations strongly preferred over stock."),
  bullet("Icon weight: 2px stroke at 24px size for navigation/action icons. Larger sizes scale proportionally."),
  bullet("Never use emoji as icons in production UI. Emoji are acceptable in: copy (👋 in greetings, 🌅 in completion message), user-input notes, system notification body. Not acceptable in: any UI element that conveys functional meaning."),

  h2("9.5 Motion principles"),
  bullet("Spring-based easing for everything user-initiated (taps, swipes, drags). Easing curves should feel \"alive\" — slight overshoot, gentle settle."),
  bullet("Linear/eased timing for system-driven transitions (data refresh, screen-to-screen navigation, loading indicators)."),
  bullet("Duration: 150-250ms for micro (button states, hover/active), 300-500ms for transitions (sheet rises, card swipes, screen pushes), under 1s for longer animations."),
  bullet("Always respect prefers-reduced-motion. When set, replace any rotation/scale/spring effects with simple fades and crossfades."),
  bullet("Motion should communicate, never decorate. A card sliding off when confirmed signals \"that's done\" — a card vibrating when tapped signals nothing useful."),
  bullet("Haptic feedback (Android Reanimated supports this in React Native) — short pulse on confirm, double pulse on dismiss, longer pulse on budget breach. Disabled by default, enableable in Settings."),

  h2("9.6 Spacing & layout"),
  bullet("Baseline grid: 4pt. All spacing values multiples of 4 (8, 12, 16, 20, 24, 32, 40, 48, 64)."),
  bullet("Screen edges: 16-20pt safe margins from screen edges on phone."),
  bullet("Card radius: large (20-32pt) for hero cards, medium (12-18pt) for inline cards/list rows, small (8-12pt) for chips/badges, pill-shaped (99pt) for buttons and toggles."),
  bullet("Touch targets: minimum 44pt × 44pt for any tappable element (WCAG)."),

  h2("9.7 Shadows & elevation"),
  para("Production-grade shadows require layering. Use 3-shadow stack per elevation level rather than a single shadow:"),
  bullet("Contact shadow (1-2pt offset, tight blur, ~6-8% black) — defines where the element meets the surface."),
  bullet("Mid-distance shadow (8-12pt offset, soft blur, ~10-14% colour) — adds floating perception."),
  bullet("Ambient shadow (24-40pt offset, very soft blur, ~12-18% colour) — adds environmental presence."),
  bullet("Tint shadows with the brand palette when appropriate (e.g., cards over cream background use cream-tinted shadows, not pure black)."),
  bullet("CTAs and key elements deserve a coloured glow shadow — e.g., a lime CTA can have a subtle lime glow at low opacity."),

  pageBreak()
];

// ------------------------------------------------------------------
// SECTION 10 — COMPONENT LIBRARY
// ------------------------------------------------------------------
const section10 = [
  sectionTitle("10", "Component library — required components"),

  para("Build these in Figma as proper components with variants, states, and instance overrides. The designer should propose the spec for each; below is what the component must accommodate."),
  space(),

  h2("Transaction card (Pending Stack)"),
  bullet("Variants by category theme (6-8 pastel options)"),
  bullet("Variants by direction (expense / income)"),
  bullet("Variants by source (SMS / Statement / Manual) — visually subtle indicator"),
  bullet("Variants for code field (with / without)"),
  bullet("States: default, hover (swipe-preview), swipe-right (confirm direction), swipe-left (dismiss direction), confirmed (exit animation), dismissed (exit animation)"),

  h2("Insight card (Dashboard tile)"),
  bullet("Variants: Today, Month MTD, Business net, Budget snapshot, Generic"),
  bullet("Variants for visual treatment: dark (hero card), light, accent-coloured"),
  bullet("Internal slots: label, primary value, sub, optional trend indicator, optional CTA"),

  h2("Date pill (date strip)"),
  bullet("Variants: past (default), past with transactions (dotted), today (highlighted), today selected (most prominent), future (dimmed)"),
  bullet("Internal slots: day of week, date, optional amount"),

  h2("Category chip"),
  bullet("Variants: default, selected, edit-mode"),
  bullet("Internal slots: icon, name, optional code badge"),

  h2("Bucket toggle (Personal / Business)"),
  bullet("Variants: Personal active, Business active"),
  bullet("Variants for use context: card-embedded (dark bg), full-screen (light bg)"),
  bullet("Animated transition between states"),

  h2("Code tag (batch codes for Business)"),
  bullet("Variants by code value (user-defined — designer provides the visual treatment, accepts any short string)"),

  h2("Action button (circular FAB-style)"),
  bullet("Variants: Confirm (primary, accent colour, large), Dismiss (secondary, red icon, medium), Edit (secondary, neutral icon, medium)"),
  bullet("States: default, hover, active/pressed, disabled"),

  h2("Bottom navigation"),
  bullet("4 tabs: Day, Month, Budget, More"),
  bullet("Variants per tab: inactive, active"),
  bullet("Icon + label per tab"),
  bullet("Optional badge (e.g., on More tab if user has unread notification)"),

  h2("Modal sheet"),
  bullet("Bottom-rising sheet with drag handle"),
  bullet("Internal slots: header, body, footer with CTAs"),
  bullet("Variants: short (40% screen), medium (60% screen), full-height"),
  bullet("Backdrop dim + tap-outside-to-dismiss"),

  h2("Form field"),
  bullet("Variants: text input, numeric input, date picker, dropdown, multi-line text"),
  bullet("States: default, focused, filled, error, disabled"),
  bullet("Internal slots: label, input, helper text, error message, optional icon"),

  h2("Primary CTA button"),
  bullet("Variants by intent: primary (accent), secondary (outline), destructive (red), ghost (text-only)"),
  bullet("States: default, hover, active, loading (spinner), disabled"),
  bullet("Sizes: small (32pt), medium (44pt), large (56pt)"),

  h2("Notification (system)"),
  bullet("Android rich notification mockup with inline actions"),
  bullet("Variants: SMS confirm, digest, monthly close, budget alert (80%), budget alert (100%)"),

  h2("Empty state"),
  bullet("Template with: illustration slot, headline, body, optional CTA"),
  bullet("8+ variants per the empty state inventory"),

  h2("Progress indicator"),
  bullet("Variants: segmented bar (for Pending Stack), dots (alternative), linear (for parsing), circular (for budget detail)"),

  pageBreak()
];

// ------------------------------------------------------------------
// SECTION 11 — REFERENCE INSPIRATION
// ------------------------------------------------------------------
const section11 = [
  sectionTitle("11", "Reference inspiration"),

  para("The project lead shared three reference apps. These are direction, not pixel-perfect targets. Below is what to take from each and what to avoid."),
  space(),

  h2("Reference 1: Travel / booking app (cream + lime + forest green)"),
  h3("Take"),
  bullet("Cream background that makes everything feel warm and premium"),
  bullet("Lime green as the active/selected colour (doing the work that orange does in other apps)"),
  bullet("Generous corner radii on every card and chip"),
  bullet("Bold confident typography with breathing room"),
  bullet("Date pill design — round, friendly, very clear active state"),
  bullet("Pill-shaped chips for tags and filters"),
  h3("Avoid"),
  bullet("Travel-specific iconography (planes, hotels, etc.) — we're not travel"),
  bullet("Image-led content cards — our content is transactions, not destinations"),

  h2("Reference 2: Wallet / banking app (warm pastel gradient + dark hero card with coral gradient)"),
  h3("Take"),
  bullet("The hero card concept — a single highlighted card with dramatic visual treatment against a calmer background"),
  bullet("Soft pastel-warm background that makes the hero pop"),
  bullet("Bold display typography for amounts"),
  bullet("Restrained use of accent colour (only on FAB and chart bars)"),
  bullet("Subtle floating chart card overlapping the hero"),
  h3("Avoid"),
  bullet("Going fully dark on the hero — we tried that earlier and the user pushed back. Light pastel hero with gentle gradient is the path."),
  bullet("Coral/red as the primary accent — too aggressive for our brand"),
  bullet("Avatar-heavy quick-send grid — irrelevant to expense tracker"),

  h2("Reference 3: PennyWise budget app (sage green + yellow color blocking)"),
  h3("Take — most relevant since this is the closest peer"),
  bullet("Sage green background — warm but money-coded"),
  bullet("Yellow as the energetic accent doing the highlight work"),
  bullet("Color-blocked category cards (each category has its own colour)"),
  bullet("Mini line/area charts inside floating cards (\"Income / Spending\" cards)"),
  bullet("Goals card with image — humanises the saving target"),
  bullet("Cover screen with a real-person photo — feels less templated, more brand-y"),
  bullet("Magazine-style information hierarchy — feels like a publication, not a spreadsheet"),
  h3("Avoid"),
  bullet("Crypto-wallet hex addresses (\"0xc8...320f\") — irrelevant to us"),
  bullet("Heavy stock photography of people — overused trope, expensive to license"),

  h2("Cross-cutting principles from all three"),
  bullet("Cream/warm backgrounds, never pure white"),
  bullet("Color blocking — distinct confident colour per content type"),
  bullet("Generous radii everywhere"),
  bullet("Bold typography that breathes"),
  bullet("Lime / yellow as the energetic accent (replaces orange)"),
  bullet("Human warmth via real avatars, real photos, real illustrations where they fit"),

  h2("Apps to also study (the designer's homework)"),
  bullet("Cred (Indian) — premium dark luxe with extraordinary motion and sound. Take: motion sophistication, sound. Avoid: the darkness."),
  bullet("Slice (Indian) — playful illustrated, gradient cards. Take: illustration confidence, gradient use. Avoid: too-cute infantilising."),
  bullet("Monzo (UK) — coral accent, illustration-led, human voice. Take: voice and tone, illustration system. Avoid: too-UK-specific cultural references."),
  bullet("Cash App (US) — bold green, big numbers, restrained chrome. Take: typography confidence, restraint. Avoid: the green-on-black severity."),
  bullet("Linear (productivity, not finance, but worth studying) — restraint, density, premium feel without darkness. Take: how to make a content-heavy app feel calm."),

  pageBreak()
];

// ------------------------------------------------------------------
// SECTION 12 — ANTI-PATTERNS
// ------------------------------------------------------------------
const section12 = [
  sectionTitle("12", "Anti-patterns — what NOT to do"),

  para("Just as important as direction is documentation of what we're explicitly avoiding. These are dead ends we've already considered or rejected."),
  space(),

  bullet("Dark hero card. Tried it; doesn't fit the brand."),
  bullet("Orange as accent colour. Tried it; too generic in Indian fintech."),
  bullet("Emoji in UI elements. Use real icons (Lucide minimum, custom preferred for category)."),
  bullet("Generic stock illustrations. Every illustration should be bespoke and on-brand."),
  bullet("Excessive gradients on every element. Reserve gradients for hero moments."),
  bullet("Tightly-packed information density. Restraint and breathing room over feature density."),
  bullet("Chatty AI assistant in finance. Conversational interfaces feel patronising in a money app."),
  bullet("Aggressive notification cadence. We notify with intent, not for engagement metrics."),
  bullet("Gamification with points / levels / leaderboards. Streaks are okay; XP bars are not. We're not turning money into a game."),
  bullet("Shame-driven copy. Never \"You're overspending!\" — always neutral percentages with calm voice."),
  bullet("Bottom tabs that grow / shrink on selection. Standard size + filled vs outlined icon for active state."),
  bullet("Bottom sheets that obscure too much of the screen below."),
  bullet("Pull-to-refresh as the primary refresh mechanism (we cache aggressively; refresh is automatic)."),
  bullet("Splash screens longer than 2 seconds."),
  bullet("Permission requests without an explainer (Play Store will reject and users will deny)."),
  bullet("Generic error messages like \"Something went wrong, please try again later.\" Always specific + actionable."),
  bullet("Loading spinners as the primary loading affordance. Use skeleton loaders for predictable content."),
  bullet("Modals that can be dismissed by accident (full backdrop tap only — never edge swipe)."),

  pageBreak()
];

// ------------------------------------------------------------------
// SECTION 13 — ACCESSIBILITY
// ------------------------------------------------------------------
const section13 = [
  sectionTitle("13", "Accessibility requirements"),

  para("Taco targets WCAG 2.1 AA at minimum. Accessibility is not a separate workstream — it's part of every screen design."),
  space(),

  h2("Colour contrast"),
  bullet("Body text on any background: 4.5:1 minimum contrast ratio"),
  bullet("Large text (18pt+ or 14pt+ bold): 3:1 minimum"),
  bullet("UI elements and visual indicators: 3:1 minimum"),
  bullet("Run every colour pair through a contrast checker before committing"),

  h2("Touch targets"),
  bullet("Minimum 44pt × 44pt for any tappable element"),
  bullet("Spacing of at least 8pt between adjacent tappable elements"),
  bullet("Small icons (close, back, etc.) need padded tap area even if visually compact"),

  h2("Typography"),
  bullet("Minimum body text size: 14pt"),
  bullet("Support Android's Dynamic Type — text should scale up to 1.3× user preference without breaking layout"),
  bullet("Never use text as image — all text must be selectable and readable by screen readers"),

  h2("Screen reader support"),
  bullet("Every interactive element must have a meaningful accessibilityLabel (e.g., \"Confirm transaction\" not \"button\")"),
  bullet("Charts must have an accessibilityLabel describing the data textually (e.g., \"Fuel category: spent ₹3,200 of ₹5,000 budget, 64 percent\")"),
  bullet("Decorative images should have accessibilityElementsHidden or empty label"),
  bullet("Forms must use proper label associations"),

  h2("Motion"),
  bullet("Respect prefers-reduced-motion — disable card rotation, spring bounces, parallax. Replace with simple fades and crossfades."),
  bullet("No essential information conveyed only through animation"),

  h2("Colour-only signals"),
  bullet("Never convey meaning through colour alone. Personal/Business toggle uses colour + position + label. Status (under/over/breached) uses colour + icon + percentage text."),

  h2("Input"),
  bullet("Numeric fields must invoke numeric keypad on Android"),
  bullet("Email fields must invoke email keypad"),
  bullet("Form errors must be announced to screen readers via accessibility live regions"),

  pageBreak()
];

// ------------------------------------------------------------------
// SECTION 14 — TECHNICAL CONSTRAINTS
// ------------------------------------------------------------------
const section14 = [
  sectionTitle("14", "Technical & platform constraints"),

  h2("Platform"),
  bullet("Android, mobile native, v1. iOS is a later phase (architecture supports it; not designing for it now)."),
  bullet("Minimum Android version: 8.0 (API 26). This covers ~95% of active Indian Android users."),
  bullet("Designed for phone — tablet is not a v1 target. Responsive within phone size range (5\" to 6.9\" displays)."),

  h2("Framework"),
  bullet("React Native + Expo. The designer should know this for context but should not design around React Native limitations — design what's right, engineering adapts."),
  bullet("All animations should be implementable with Reanimated 3 or Moti. Avoid effects that require GPU shaders we can't run on lower-end Android."),
  bullet("All icons should be SVG (Lucide is SVG-native). No icon fonts."),

  h2("Performance"),
  bullet("Cold start: under 2 seconds to first interactive screen on a mid-range Android (Realme/Redmi 2-year-old class device)"),
  bullet("Hot start: under 500ms"),
  bullet("Day view from cache: under 100ms (never wait for network on home open)"),
  bullet("Animation frame budget: 16.6ms (60fps minimum, target 120fps where the device supports it)"),
  bullet("Bundle size budget: under 25MB after install"),

  h2("Offline-first"),
  bullet("All read operations must work offline from local cache"),
  bullet("All write operations must queue locally and sync when reconnected"),
  bullet("Sync state should be invisible to user unless there's a conflict (rare — designer should propose conflict UI)"),

  h2("Image / asset format"),
  bullet("All icons: SVG"),
  bullet("All illustrations: SVG strongly preferred (small file size, scales perfectly); PNG/WebP if SVG impractical"),
  bullet("Image assets exported at 1x, 2x, 3x for Android density buckets"),
  bullet("All assets under 50KB individually; total icon/illustration library under 2MB"),

  h2("Localisation readiness"),
  bullet("Not localising to other languages in v1 (English India only)"),
  bullet("But designs should allow for ~30% text expansion (UI should not break if a string grows from \"Confirm\" to \"Confirmar pago\" in a hypothetical Spanish version)"),
  bullet("All hard-coded strings should be in a separate file (engineering will handle, designer doesn't need to worry but mentioning it for context)"),

  h2("Notification surfaces"),
  bullet("Standard Android notification channels: Real-time confirms, Digests, Alerts, System. Users configure each independently via OS settings."),
  bullet("Notification icon must be the Taco monochrome silhouette (Android requirement — coloured icons get stripped to white silhouette)"),

  pageBreak()
];

// ------------------------------------------------------------------
// SECTION 15 — DELIVERABLES
// ------------------------------------------------------------------
const section15 = [
  sectionTitle("15", "Deliverables expected from the designer"),

  para("By the end of this engagement, the following should exist as artefacts. Each is listed with the format and the milestone by which it should be ready."),
  space(),

  h2("Figma file structure"),
  para("Organise the Figma file with these pages:"),
  num("Cover — project name, owner, version, latest revision date, status"),
  num("Brand — colour palette tokens, type scale, iconography reference, motion principles"),
  num("Design system — every component with all variants and states"),
  num("Flows — flow diagrams for the eight key user flows in section 6"),
  num("Screens — every screen at final fidelity, organised by section 8 numbering"),
  num("Prototype — interactive prototype linking key screens for the four critical flows (Onboarding, Pending Stack, Manual Entry, Monthly Export)"),
  num("Handoff — engineering-ready specs (export tokens, component usage notes, asset library)"),
  num("Sandbox / WIP — exploration, alternative directions, scratch work (will be deleted before final delivery)"),

  h2("Specific artefact list"),

  h3("Brand exploration (Milestone 1)"),
  bullet("3-5 colour palette directions, each shown applied to the Pending Cards Stack screen"),
  bullet("Type scale with sample text (display amount, screen title, body, caption)"),
  bullet("App icon — 3 directions, shown at adaptive icon sizes (Android requires foreground + background)"),
  bullet("One paragraph design rationale per direction"),

  h3("Direction lock (Milestone 2)"),
  bullet("Chosen palette + type scale + icon — finalised as Figma styles"),
  bullet("3 critical screens designed at final fidelity: Home (Day view), Pending Cards Stack, Manual Entry sheet"),
  bullet("These three screens are the brand-defining surfaces. If they're right, the rest follows."),

  h3("Full screen library (Milestone 3)"),
  bullet("Every screen listed in section 8, at final fidelity"),
  bullet("Every state (loading, empty, error, populated) for each"),
  bullet("Design system fully built (components with variants)"),

  h3("Prototype + handoff (Milestone 4)"),
  bullet("Interactive Figma prototype with the four critical flows working end-to-end"),
  bullet("Design tokens exported as JSON (colours, type, spacing, radii, shadows)"),
  bullet("Asset library exported (icons as SVG, illustrations as SVG, app icon variants as PNG)"),
  bullet("Component usage notes for engineering — when to use what, prop variations, accessibility notes"),
  bullet("Walkthrough video (Loom or similar) — 10-15 minutes covering the design system and the flows"),

  pageBreak()
];

// ------------------------------------------------------------------
// SECTION 16 — REVIEW PROCESS
// ------------------------------------------------------------------
const section16 = [
  sectionTitle("16", "Review process & milestones"),

  para("This engagement runs through four milestones. Each ends with a review and explicit sign-off before the next begins. We optimise for fast feedback loops, not heavy approval gates."),
  space(),

  h2("Milestone 1 — Brand exploration (week 2)"),
  bullet("Deliverable: 3-5 brand directions (palette + type + icon + sample screen)"),
  bullet("Review: 60-minute synchronous review with project lead"),
  bullet("Outcome: lock one direction (or merge elements from multiple)"),
  bullet("Sign-off required before proceeding"),

  h2("Milestone 2 — Direction lock + 3 critical screens (week 3)"),
  bullet("Deliverable: locked direction applied to Home (Day view), Pending Cards Stack, Manual Entry"),
  bullet("Review: 90-minute synchronous review"),
  bullet("Outcome: iterate on these three screens until they feel right; once locked, the visual system is set"),
  bullet("Sign-off required"),

  h2("Milestone 3 — Full screen set (week 5)"),
  bullet("Deliverable: all screens from section 8 at final fidelity, all states, full design system built"),
  bullet("Review: structured walkthrough of every screen + design system audit"),
  bullet("Outcome: detailed feedback list, designer addresses, returns final"),
  bullet("Sign-off required"),

  h2("Milestone 4 — Prototype + engineering handoff (week 6)"),
  bullet("Deliverable: interactive prototype + design tokens + asset library + handoff notes + walkthrough video"),
  bullet("Review: joint review with project lead + engineering"),
  bullet("Outcome: engineering accepts the handoff; designer remains available for design questions during build"),

  h2("Async cadence between milestones"),
  bullet("Daily Slack / WhatsApp / email — designer shares progress, asks questions"),
  bullet("Project lead responds within 24 hours on all questions"),
  bullet("Designer should not stay blocked on questions for more than 24 hours — proceed with their best judgment and flag the assumption"),

  h2("Decision-making"),
  bullet("Project lead has final say on product decisions (scope, features, what's in/out)"),
  bullet("Designer has final say on craft decisions (visual treatment, motion, micro-interactions)"),
  bullet("When project lead and designer disagree: designer presents their case with a sketch/mockup, project lead decides, project lead documents the decision"),

  h2("Out-of-scope additions during engagement"),
  bullet("If during design the designer wants to propose new features or scope changes: document as proposal, share with project lead, do not design speculatively"),
  bullet("Project lead reserves the right to defer scope changes to a v1.1 to protect the launch"),

  pageBreak()
];

// ------------------------------------------------------------------
// SECTION 17 — OPEN QUESTIONS
// ------------------------------------------------------------------
const section17 = [
  sectionTitle("17", "Open questions — for designer to propose options on"),

  para("These are deliberately left open. The designer should explore and propose options at the relevant milestone — typically Milestone 1 or 2."),
  space(),

  num("Final colour palette — directional guidance is in section 9.2; designer proposes 3-5 concrete options."),
  num("App icon — final visual identity. Should the icon literally reference the taco metaphor (split shell) or be more abstract (a wordmark mark)? Propose 3 directions."),
  num("Hero card visual treatment — what does the most prominent card on the home screen look like? Gradient? Solid? Image-backed? Texture-backed?"),
  num("Pending Stack card colours — propose the 6-8 pastel themes that cycle through the stack."),
  num("Category icon system — Lucide as baseline, but should we commission custom hand-illustrated icons for the 15 default categories? Mock both directions and propose."),
  num("Mascot / character — should Taco have a character (illustrated taco with moods, like Duolingo's owl)? Propose with and without; this is a deferrable decision but worth exploring."),
  num("Onboarding visual style — illustration-heavy (like Slice) or photography-heavy (like PennyWise cover) or minimal (like N26)? Propose three directions."),
  num("Chart treatment in Month view — bar chart, horizontal stacked bar, donut, or list-with-bars? Mock all four; we'll pick based on data legibility."),
  num("Confirm state for budget breach — how dramatic should the visual treatment be? Quiet (just a red number) or attention-getting (red banner)? Propose options."),
  num("Empty state illustrations — propose a coherent style (line-art, flat, isometric, hand-drawn) and stick with it across all 8+ empty states."),
  num("Splash and loading micro-animations — propose a Taco-branded loading treatment (the spinner, the skeleton loader, the transition between screens)."),
  num("Dark mode — explicitly deferred for v1, but if the designer wants to mock how the brand translates to dark mode as a future-proofing exercise, that's welcome."),

  pageBreak()
];

// ------------------------------------------------------------------
// SECTION 18 — APPENDIX
// ------------------------------------------------------------------
const section18 = [
  sectionTitle("18", "Appendix"),

  h2("18.1 Data model summary"),
  para("For context — the designer doesn't need to design around this but should understand the underlying structure."),

  specTable([
    ["users", "id, email, display_name, currency (INR default), created_at"],
    ["accounts", "id, user_id, name, type (bank/card/cash/wallet), default_bucket (personal/business/null)"],
    ["categories", "id, user_id (nullable for system defaults), name, icon, color, is_default"],
    ["merchants", "id, user_id, canonical_name, default_category_id, default_bucket, aliases (text array)"],
    ["transactions", "id, user_id, account_id, category_id, bucket (personal/business), code (nullable), amount, direction (debit/credit), currency, occurred_at, merchant_raw, merchant_id, description, source (sms/stmt/manual), source_ref, recurring_id (nullable), status (suggested/confirmed), created_at, updated_at"],
    ["recurring_rules", "id, user_id, merchant_id, amount, cadence (monthly/weekly), next_expected_date"],
    ["budgets", "id, user_id, scope (category/bucket), scope_ref_id (nullable), period (monthly), limit_amount"],
    ["app_settings", "id, user_id, notification_preferences, biometric_enabled, default_currency, default_bucket, auto_confirm_threshold"]
  ]),
  space(),

  h2("18.2 Glossary"),
  specTable([
    ["Bucket", "The Personal vs Business classification of any transaction. The core bifurcation of the app."],
    ["Code / Batch code", "Optional structured tag on Business transactions (e.g., A1, B2). User-defined, queryable in reports."],
    ["Merchant", "The party on the other end of a transaction (HP Petrol Pump, Mahmood, Acme Co.). Surfaced from SMS or user input."],
    ["Merchant memory", "The learning system that remembers user's confirmed merchant→category→bucket mappings."],
    ["Pending Cards Stack", "The auto-launched batch confirmation flow when user has 3+ unconfirmed transactions."],
    ["Pending / suggested transaction", "A transaction parsed from SMS or statement but not yet confirmed by the user. Does not count in reports until confirmed."],
    ["Auto-confirm", "When the variance-based logic determines a suggested transaction is highly likely correct, it auto-commits without prompting."],
    ["Insight card", "One of the cards on the home dashboard (Today, Month MTD, Business net, Budgets)."],
    ["Smart cap (budget)", "The v1 budget mechanism: user sets a monthly limit per category or bucket, app warns at 80% and 100%."],
    ["Bifurcation", "The act of separating Personal from Business spending."],
    ["UPI", "Unified Payments Interface — India's real-time interbank payment system. The primary digital payment method."],
    ["MTD", "Month to date. Running total from the 1st of current month."],
    ["FY", "Financial year. In India: April 1 to March 31."]
  ]),
  space(),

  h2("18.3 Useful links for the designer"),
  bullet("Lucide icons: https://lucide.dev"),
  bullet("Plus Jakarta Sans on Google Fonts: https://fonts.google.com/specimen/Plus+Jakarta+Sans"),
  bullet("Android Material 3 design guidelines: https://m3.material.io"),
  bullet("WCAG 2.1 quick reference: https://www.w3.org/WAI/WCAG21/quickref/"),
  bullet("Reanimated 3 (motion library): https://docs.swmansion.com/react-native-reanimated/"),

  h2("18.4 Indian context notes"),
  bullet("Currency: INR (₹). Format with Indian number convention (1,25,000 not 125,000)."),
  bullet("UPI is the dominant digital payment method. Every Indian banks user knows the ICICI/HDFC/SBI SMS formats by heart."),
  bullet("Common merchants for design samples: Zomato, Swiggy, Swiggy Instamart, Blinkit, Zepto, BigBasket, Amazon, Flipkart, Uber, Ola, Rapido, BookMyShow, Netflix, Hotstar, JioCinema, Spotify, Apple Music, Airtel, Jio, MTNL/BSNL, electricity bills (Tata Power, BESCOM, etc.), HP/Indian Oil/BPCL fuel stations."),
  bullet("Financial year in India runs April 1 to March 31 — this matters for the tax export. CSV export should support FY date range as an option."),
  bullet("GST is applied to most business expenses — the export should preserve any GST info from SMS/statements where present (defer for v1, mention to designer for future-proofing)."),

  h2("18.5 Reference apps mentioned"),
  bullet("PennyWise Budget — colour palette and information hierarchy reference"),
  bullet("Cred — motion and premium feel reference"),
  bullet("Slice — illustration and playful brand reference"),
  bullet("Monzo — voice and tone reference"),
  bullet("Cash App — typography and restraint reference"),
  bullet("Walnut — Indian SMS-based competitor (study what they do; do it better)"),
  bullet("Money View — Indian SMS-based competitor (same)"),
  bullet("Khatabook — Indian B2B accounting competitor (avoid their feel)"),
  bullet("Splitwise — bill-splitting (not our space, but study card-based interaction)"),

  h2("18.6 Project lead contact"),
  para("Abhishek Kumar"),
  para("Email: abhishekkr711@gmail.com"),
  para("Preferred response time: 24 hours on all questions"),
  para("Time zone: IST (UTC+5:30)"),

  h2("18.7 End of document"),
  callout("Welcome to Taco. Looking forward to seeing what you build."),
];

module.exports = {
  section8, section9, section10, section11, section12, section13, section14, section15, section16, section17, section18
};
