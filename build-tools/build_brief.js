// Taco — Design Brief builder
// Produces a comprehensive Word document for UI/UX designer handoff.

const fs = require('fs');
const {
  Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell,
  Header, Footer, AlignmentType, PageOrientation, LevelFormat,
  ExternalHyperlink, InternalHyperlink, Bookmark, TabStopType, TabStopPosition,
  TableOfContents, HeadingLevel, BorderStyle, WidthType, ShadingType,
  VerticalAlign, PageNumber, PageBreak
} = require('docx');

// ------------------------------------------------------------------
// HELPERS
// ------------------------------------------------------------------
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

const rich = (parts) => new Paragraph({ children: parts });
const t = (text, opts = {}) => new TextRun({ text, ...opts });
const b = (text) => new TextRun({ text, bold: true });
const i = (text) => new TextRun({ text, italics: true });

// Callout / quote-style paragraph
const callout = (text) => new Paragraph({
  shading: { type: ShadingType.CLEAR, fill: "F4EFE2" },
  border: { left: { style: BorderStyle.SINGLE, size: 18, color: "1F3A2B", space: 8 } },
  spacing: { before: 120, after: 120 },
  indent: { left: 200 },
  children: [new TextRun({ text, italics: true })]
});

// Table cell helpers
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

// Two-column spec table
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

// Three-column states table for screen specs
const statesTable = (rows) => new Table({
  width: { size: 9360, type: WidthType.DXA },
  columnWidths: [1800, 3500, 4060],
  rows: [
    new TableRow({
      tableHeader: true,
      children: [
        cell("State", { width: 1800, bold: true, shade: "1F3A2B", color: "FFFFFF" }),
        cell("When it shows", { width: 3500, bold: true, shade: "1F3A2B", color: "FFFFFF" }),
        cell("What the user sees", { width: 4060, bold: true, shade: "1F3A2B", color: "FFFFFF" })
      ]
    }),
    ...rows.map(([state, when, see]) => new TableRow({
      children: [
        cell(state, { width: 1800, bold: true, shade: "F4EFE2" }),
        cell(when, { width: 3500 }),
        cell(see, { width: 4060 })
      ]
    }))
  ]
});

// ------------------------------------------------------------------
// CONTENT BUILDERS
// ------------------------------------------------------------------

const sectionTitle = (num, title) => h1(`${num}. ${title}`);

// ------------------------------------------------------------------
// 1. COVER + ABOUT
// ------------------------------------------------------------------
const cover = [
  new Paragraph({
    spacing: { before: 1800, after: 200 },
    alignment: AlignmentType.LEFT,
    children: [new TextRun({ text: "Taco", size: 96, bold: true, color: "1F3A2B" })]
  }),
  new Paragraph({
    spacing: { after: 200 },
    children: [new TextRun({ text: "Design Brief", size: 48, color: "6B7559" })]
  }),
  new Paragraph({
    spacing: { after: 200 },
    children: [new TextRun({ text: "For UI/UX Designer Engagement", size: 28, italics: true, color: "6B7559" })]
  }),
  space(),
  new Paragraph({
    border: { top: { style: BorderStyle.SINGLE, size: 12, color: "1F3A2B", space: 8 } },
    spacing: { before: 600, after: 200 },
    children: [new TextRun({ text: "" })]
  }),
  new Paragraph({
    spacing: { before: 200 },
    tabStops: [{ type: TabStopType.RIGHT, position: 9360 }],
    children: [
      new TextRun({ text: "Document version", bold: true, size: 22 }),
      new TextRun({ text: "\tv1.0 — initial brief", size: 22 })
    ]
  }),
  new Paragraph({
    tabStops: [{ type: TabStopType.RIGHT, position: 9360 }],
    children: [
      new TextRun({ text: "Date", bold: true, size: 22 }),
      new TextRun({ text: "\tMay 2026", size: 22 })
    ]
  }),
  new Paragraph({
    tabStops: [{ type: TabStopType.RIGHT, position: 9360 }],
    children: [
      new TextRun({ text: "Project lead", bold: true, size: 22 }),
      new TextRun({ text: "\tAbhishek Kumar  ·  abhishekkr711@gmail.com", size: 22 })
    ]
  }),
  new Paragraph({
    tabStops: [{ type: TabStopType.RIGHT, position: 9360 }],
    children: [
      new TextRun({ text: "Status", bold: true, size: 22 }),
      new TextRun({ text: "\tReady for designer engagement", size: 22 })
    ]
  }),
  new Paragraph({
    tabStops: [{ type: TabStopType.RIGHT, position: 9360 }],
    children: [
      new TextRun({ text: "Platform", bold: true, size: 22 }),
      new TextRun({ text: "\tAndroid (mobile, native), v1 — iOS later", size: 22 })
    ]
  }),
  new Paragraph({
    tabStops: [{ type: TabStopType.RIGHT, position: 9360 }],
    children: [
      new TextRun({ text: "Confidentiality", bold: true, size: 22 }),
      new TextRun({ text: "\tInternal — do not distribute publicly", size: 22 })
    ]
  }),
  pageBreak()
];

// ------------------------------------------------------------------
// SECTION 1 — ABOUT THIS DOCUMENT
// ------------------------------------------------------------------
const section1 = [
  sectionTitle("1", "About this document"),

  h2("Purpose"),
  para("This document is the source of truth for the UI/UX design of Taco. It is intended for the designer who will produce the high-fidelity Figma mockups, the component library, the prototype, and the engineering handoff specs for v1 of the app. Every product decision, target user insight, scope boundary, brand direction, and screen requirement that has been locked is captured here so the designer can start work without a discovery phase."),

  h2("Audience"),
  para("Primary: the UI/UX designer (in-house, contract, or agency) producing the Figma file."),
  para("Secondary: the founder/PM (for sign-off), the engineering team (who will consume the final handoff), and anyone joining the project later who needs to ramp up."),

  h2("How to use this document"),
  para("Read sections 1–7 sequentially to absorb the product context and constraints. Section 8 (screen specifications) is the working reference — return to it screen-by-screen as you design. Sections 9–11 (design system, components, references) are the visual north star. Sections 12–14 (accessibility, technical, deliverables) are non-negotiable constraints that scope what you produce. Section 15 explains the review cadence so you know what's expected at each milestone."),

  h2("What's locked vs open"),
  para("Everything in sections 2–7 is locked. The designer is not expected to challenge these unless they surface a fundamental conflict during design — in which case raise it explicitly with the project lead. Section 9 (design system) is locked at the principle level but the designer has full latitude on how to express those principles in pixels. Sections 10–11 (components, references) are direction, not prescription — the designer is the expert here. Section 17 (open questions) lists things deliberately left for the designer to propose options on."),

  h2("Working principles for this engagement"),
  bullet("Ship the right thing once. We are not iterating to launch; we are iterating during the build."),
  bullet("Show, don't tell. Mockups beat words; prototypes beat mockups."),
  bullet("Pushback is welcome. If something in this brief is wrong, say so before designing around it."),
  bullet("Indian context, not Indian aesthetic. The app is for Indians but should not lean on cliché desi visual tropes."),
  bullet("Designer is the expert on craft. PM owns the product; designer owns the experience."),
  pageBreak()
];

// ------------------------------------------------------------------
// SECTION 2 — PRODUCT OVERVIEW
// ------------------------------------------------------------------
const section2 = [
  sectionTitle("2", "Product overview"),

  h2("The product"),
  para("Taco is a mobile expense tracker for India that automatically logs your spending from SMS, learns your patterns over time, and keeps your personal and business expenses cleanly separated — designed for the millions of Indians who run a side business or freelance practice alongside a salaried job and currently maintain a chaotic mix of Excel sheets, Notes apps, and mental math."),

  h2("One-liner"),
  callout("Taco — your money, your patterns, your way. A smart expense tracker that learns how you spend and keeps business and personal cleanly separated."),

  h2("Why this exists"),
  para("Two product categories exist in India today and neither serves the mixed-spending user:"),
  bullet("Consumer expense trackers (Walnut, Money Manager, Money View) understand SMS-based ingestion but treat everyone as a single-purpose spender. They have no concept of \"some of these expenses are for my business.\""),
  bullet("Business accounting tools (Tally, Zoho Books, Khatabook) understand business expenses but are overkill for an individual — they require ledgers, vouchers, journal entries, and an accountant's mindset."),
  para("The salaried professional with a side hustle falls through the gap. They use one card for both Zomato lunch and a vendor payment. They need clean separation at tax time. They currently spend an hour every quarter manually re-categorising bank statements. Taco eliminates that hour by capturing the bifurcation at the moment of spending, not in retrospect."),

  h2("The bet"),
  para("That India has tens of millions of mixed-spending users (salaried + freelance, salaried + small business, salaried + investments, even just households with separate joint vs personal spending) who are underserved by both consumer trackers and business tools. A focused app that respects both modes — and uses SMS, statements, and learning to do almost all the work automatically — will earn loyalty and word-of-mouth in a way that generic trackers cannot."),

  h2("Strategic priorities for v1"),
  num("Make capture effortless. SMS auto-parse, statement upload, and a fast manual entry path."),
  num("Make bifurcation invisible-but-correct. Personal vs Business should feel like one tap, not a decision."),
  num("Learn from every confirmation. The app should get smarter with use — merchant memory, recurring detection, and variance-based auto-confirm."),
  num("Make month-end painless. The CSV export should be tax-ready and the monthly summary should be one screen."),
  num("Ship with character. The app must not feel like a utility — it must feel like an app users want to open."),
  pageBreak()
];

// ------------------------------------------------------------------
// SECTION 3 — TARGET USER
// ------------------------------------------------------------------
const section3 = [
  sectionTitle("3", "Target user"),

  h2("Bullseye persona"),
  para("This is the user whose pain Taco solves most sharply. Every design decision should be evaluated against \"does this make life better for this person?\""),

  specTable([
    ["Name (illustrative)", "Abhishek, 32"],
    ["Location", "Bengaluru — applicable to any tier-1 or tier-2 Indian city"],
    ["Occupation", "Salaried software engineer at a mid-sized tech company, plus a side consulting practice (~₹50–80k/month additional income)"],
    ["Banking", "1 primary salary account (HDFC), 1 secondary used for business (ICICI), 2 credit cards. UPI used for ~70% of transactions."],
    ["Tech comfort", "High. Power user of Android. Has tried 3 expense trackers and abandoned all within 2 weeks."],
    ["Why they abandoned past apps", "(a) Too much manual logging. (b) No way to separate personal from business spending without painful tagging. (c) Charts and reports they never look at."],
    ["Current workaround", "Excel sheet updated quarterly by going through bank statements line-by-line. Average time spent: 2 hours per quarter. Average accuracy: questionable."],
    ["What they care about most", "Knowing at tax time exactly how much went into the business. Knowing in real-time whether they're overspending."],
    ["What they DON'T care about", "Beautiful spending pie charts. Splitting bills with friends. Crypto integration. Investment tracking."],
    ["Trigger to download Taco", "A friend mentions it. \"Finally an app that doesn't make me categorise sambhar as Restaurant: Indian Cuisine.\""],
    ["Trigger to keep using Taco", "After a week, the SMS auto-confirm has learned 80% of their merchants. They open the app, swipe through 4 cards, see their day's spending, close it. Total time: 30 seconds."]
  ]),
  space(),

  h2("Jobs to be done"),
  para("The framework: \"When [situation], I want [motivation] so I can [outcome].\""),
  space(),

  h3("Job 1: Capture without thinking"),
  callout("When I spend money on UPI or my card, I want the transaction to be logged automatically so I don't have to remember to open an app every time."),

  h3("Job 2: Keep business and personal separate"),
  callout("When I pay a vendor for my consulting work using my personal card, I want it tagged as Business so it shows up in my year-end tax exports."),

  h3("Job 3: Stay aware without being preachy"),
  callout("When I'm about to overspend on something, I want to know — but I don't want the app to lecture me or guilt me into changing behaviour."),

  h3("Job 4: Hand off clean data at tax time"),
  callout("When my CA asks for my business expenses for the year, I want to export a CSV in 30 seconds and not have to argue about categories."),

  h3("Job 5: Trust that my data is private"),
  callout("When I grant SMS permission to a finance app, I need to trust that the contents of my messages are not being uploaded somewhere — because my SMS contains OTPs, bank balances, and personal conversations."),

  h2("Day in the life with Taco"),
  para("This is what we're designing toward. Read this carefully — every screen should support these moments."),
  space(),

  para("7:55 AM. Abhishek pays for petrol with his ICICI card. The SMS arrives. A Taco notification pops up on his lock screen: \"₹670 at HP Petrol Pump · Fuel · Personal.\" He glances, sees it's right, swipes the notification to confirm. The app never opens. Total interaction: 1 second."),

  para("9:02 AM. ₹45,000 credit from Acme Co. (his consulting client) lands in his HDFC. Taco notification: \"+₹45,000 received · Acme Co. · Business Income.\" He confirms inline."),

  para("11:20 AM. He pays Mahmood (his snack vendor for the office party tomorrow) ₹2,800 via UPI. Taco notification suggests \"Mahmood · Supplies · Business.\" Because he tagged Mahmood last month with batch code A1, the notification already shows the A1 tag pre-filled. One tap to confirm."),

  para("1:42 PM. Quick Zomato order. ₹420. Taco notification: \"Zomato — Burger King · Food · Personal.\" Confirms while waiting for the lift."),

  para("7:55 PM. Uber home. ₹420. Phone is in his pocket, doesn't notice the notification. The transaction sits as a Pending Card."),

  para("9:30 PM. He opens Taco. The Pending Cards Stack auto-launches with 1 card waiting. He swipes right to confirm. Cleared. The home dashboard shows: ₹4,510 spent today, ₹17,200 personal MTD, ₹47,800 business MTD (with the morning's client credit dominating)."),

  para("Total time in the app today: under 45 seconds. He never typed a single transaction. He didn't think about categories. He knows exactly where his month is. That's the target experience."),

  h2("Secondary user segments"),
  para("These are users Taco should also serve well, but we are not optimising primarily for them in v1:"),
  bullet("Pure freelancers / consultants — all income is business. Similar needs to bullseye but simpler tagging."),
  bullet("Small business owners with vendor-heavy spending — heavy reliance on the batch code / structured tag field."),
  bullet("Households with shared finances — couples who want to track joint vs individual spending (the Personal vs Business toggle could be re-purposed as Joint vs Mine in user mental model)."),
  bullet("NRIs returning to India — need to understand Indian banking conventions but expect modern app UX."),

  h2("Users we are NOT designing for in v1"),
  bullet("Cash-economy users who don't use UPI or cards (no SMS to parse → no killer feature)."),
  bullet("Heavy investors who need portfolio tracking (different mental model entirely)."),
  bullet("Bill-splitting between friends (different app — Splitwise occupies this space)."),
  bullet("Enterprise/team expense management (different scale and feature set)."),
  pageBreak()
];

// ------------------------------------------------------------------
// SECTION 4 — PRODUCT STRATEGY & BRAND
// ------------------------------------------------------------------
const section4 = [
  sectionTitle("4", "Product strategy & brand"),

  h2("Positioning statement"),
  para("For the salaried Indian professional with a side business who currently uses Excel and mental math to track expenses, Taco is the mobile expense tracker that automatically captures spending from SMS and keeps Personal and Business cleanly separated. Unlike Walnut (which doesn't understand business) or Khatabook (which is overkill for an individual), Taco respects that your money has two lives and makes both effortless."),

  h2("Brand promise"),
  callout("Your money, your patterns, your way."),
  para("This is the brand line — the emotional promise. It signals: we adapt to you, not the other way around. The app learns your merchants, your codes, your habits. It doesn't impose a framework."),

  h2("Functional headline"),
  callout("A smart expense tracker that learns your patterns and keeps business and personal cleanly separated."),
  para("This is the Play Store headline — the rational hook. It tells someone scrolling exactly what they're getting in under 15 words."),

  h2("Brand personality"),
  para("Pick five attributes. These are the words the brand should make people feel. The designer should be able to point at any screen and say \"this is on-brand because it feels [attribute]\":"),

  specTable([
    ["1. Calm", "The app never shouts, never panics, never red-alerts unless something genuinely matters. Soft tones, generous whitespace, gentle animations."],
    ["2. Sharp", "Precise numbers, no fluff, no marketing speak. When the app says something it means something."],
    ["3. Warm", "Cream backgrounds, friendly icons, human copy (\"Got it\" not \"Confirm\"). Indian context without Indian cliché."],
    ["4. Smart", "Learns the user. Pre-fills. Suggests. Never re-asks for something it should remember. The intelligence is invisible but felt."],
    ["5. Honest", "Tells the user the truth about their money. Doesn't gamify in manipulative ways. Doesn't sell their data. Doesn't bury subscriptions in dark patterns."]
  ]),
  space(),

  h2("Voice & tone guidelines"),
  para("Every word the app says should pass this filter."),

  h3("Do"),
  bullet("Use short, conversational sentences. \"Got it\" not \"Transaction confirmed successfully.\""),
  bullet("Use second person. \"You've spent ₹3,200 on Fuel\" not \"User has spent ₹3,200 on Fuel.\""),
  bullet("Use Indian context naturally — ₹ symbol, lakhs/crores when amounts warrant, INR formatting (1,25,000 not 125,000)."),
  bullet("Be specific. \"5 waiting on you\" not \"Multiple pending items.\""),
  bullet("Be warm in confirmations. \"Clean slate awaits\" lands better than \"Queue cleared.\""),
  bullet("Use action verbs in buttons. \"Got it,\" \"Not mine,\" \"Confirm\" — never \"OK,\" \"Cancel,\" \"Submit.\""),

  h3("Don't"),
  bullet("Don't use finance jargon (\"transaction,\" \"debit,\" \"reconciliation\") in user-facing copy unless necessary."),
  bullet("Don't use Hindi in the UI unless it's a brand moment (e.g., the app name itself, an Easter egg). The app is for English-speaking Indians; Hinglish in UI feels patronising."),
  bullet("Don't use exclamation marks. They cheapen the brand."),
  bullet("Don't lecture about money. We never say \"You're overspending!\" — we say \"63% of your Fuel budget so far.\""),
  bullet("Don't use emojis as decoration. Functional emoji only (👋 in greetings, ↻ for replay — never 💰 for money or 🤑 for income)."),
  bullet("Don't apologise unnecessarily. \"Try again\" not \"Sorry, something went wrong. Please try again.\""),

  h2("Differentiation matrix"),
  para("This is how we win against existing options. The designer should look at this and understand which traits to emphasise visually:"),

  new Table({
    width: { size: 9360, type: WidthType.DXA },
    columnWidths: [2400, 1740, 1740, 1740, 1740],
    rows: [
      new TableRow({
        tableHeader: true,
        children: [
          cell("Trait", { width: 2400, bold: true, shade: "1F3A2B", color: "FFFFFF" }),
          cell("Taco", { width: 1740, bold: true, shade: "1F3A2B", color: "FFFFFF" }),
          cell("Walnut", { width: 1740, bold: true, shade: "1F3A2B", color: "FFFFFF" }),
          cell("Money View", { width: 1740, bold: true, shade: "1F3A2B", color: "FFFFFF" }),
          cell("Khatabook", { width: 1740, bold: true, shade: "1F3A2B", color: "FFFFFF" })
        ]
      }),
      ...[
        ["SMS auto-parse", "✓ + learning", "✓ basic", "✓ basic", "✗"],
        ["Personal/Business split", "✓ first-class", "✗", "✗", "Business only"],
        ["Statement upload", "✓ PDF+CSV", "✗", "✗", "✗"],
        ["Tax-ready CSV export", "✓", "Partial", "Partial", "✓ for business"],
        ["Smart suggestions/learning", "✓ variance-based", "Limited", "Limited", "✗"],
        ["Bucket-aware budgets", "✓", "Single bucket", "Single bucket", "✗"],
        ["Privacy: on-device parsing", "✓", "?", "?", "N/A"],
        ["Modern UI/UX (2026)", "Target", "Dated", "Dated", "B2B-feel"]
      ].map(row => new TableRow({
        children: row.map((c, idx) => cell(c, { width: idx === 0 ? 2400 : 1740, bold: idx === 0, shade: idx === 0 ? "F4EFE2" : (idx === 1 ? "D4ED45" : undefined) }))
      }))
    ]
  }),
  space(),

  para("The takeaway for the designer: lean visually into the things in the Taco column that competitors lack. The Personal/Business toggle should feel like a brand element, not a UI control. The learning behaviour should be visible (\"remembered for HP Petrol\"). The privacy posture should be communicated quietly but clearly."),
  pageBreak()
];

// ------------------------------------------------------------------
// SECTION 5 — SCOPE
// ------------------------------------------------------------------
const section5 = [
  sectionTitle("5", "Scope"),

  h2("In scope for v1 (the launched product)"),
  para("Every screen and feature listed here must be designed and shipped before public launch."),

  h3("Authentication & onboarding"),
  bullet("Sign-in with Google (primary)"),
  bullet("Sign-in with email + password (fallback)"),
  bullet("Sign-in with mobile OTP (fallback)"),
  bullet("Account creation flow"),
  bullet("Biometric/PIN app lock (mandatory for app open)"),
  bullet("Onboarding sequence: welcome, value pitch, SMS permission request with explainer, account setup, first run"),

  h3("Ingestion"),
  bullet("SMS auto-parse for UPI, debit cards, credit cards, wallets (HDFC + ICICI + SBI as launch banks; expand later)"),
  bullet("Bank statement upload (PDF + CSV) with smart de-duplication against SMS-captured entries (HDFC + SBI parsers at launch)"),
  bullet("Manual entry path (the + FAB) for cash, missed transactions, anything the parser missed"),

  h3("Categorisation & bifurcation"),
  bullet("15 starter categories (Food, Transport, Fuel, Subscriptions, Bills, Groceries, Supplies, Salary, Client Payment, Health, Personal Care, Entertainment, Travel, Shopping, Other)"),
  bullet("User-added custom categories (no limit)"),
  bullet("Merchant memory — app learns merchant → category/bucket/code mapping after first user confirmation"),
  bullet("Variance-based auto-confirm — once trained on a merchant, transactions within ±25% of historical average auto-confirm; outliers prompt re-confirmation"),
  bullet("Hard Personal/Business toggle on every entry with sticky last-used default per account"),
  bullet("Optional Code/Tag field on Business entries (the A1/B1 batch code use case)"),

  h3("Reporting"),
  bullet("Home day view with horizontal date strip (current month, jump-to-date for older months)"),
  bullet("Insight cards on home: Today total, Month-to-date with projected pace, Business net cashflow, live budget progress"),
  bullet("Month view with category breakdown chart, Personal/Business filter, transaction list grouped by day"),
  bullet("Year view (deferred to post-launch; design but don't build initially)"),
  bullet("CSV export — scoped by date range + bucket + category. Format must match what Indian CAs expect."),

  h3("Notifications"),
  bullet("Real-time push notification when an SMS arrives, with inline confirm + bucket toggle + open-stack action"),
  bullet("Weekly digest (Sunday evening) — \"Last week — ₹X spent, Y% over/under budget\""),
  bullet("Monthly close prompt (1st of month) — \"Last month closed. Export to CSV?\""),
  bullet("Budget alerts at 80% and 100% of any active cap"),

  h3("Budgets (smart caps)"),
  bullet("Per-category cap (\"Food budget ₹5,000/month\")"),
  bullet("Per-bucket cap (\"Personal cap ₹20,000/month\", \"Business cap ₹15,000/month\")"),
  bullet("Visual progress (bars, percentages) in budget detail and on home insight card"),
  bullet("Alerts at 80% (warning) and 100% (breach) — informational only, never blocks the user from logging"),

  h3("Recurring transactions"),
  bullet("Auto-detection — after 3 occurrences of same merchant + similar amount at regular cadence, app surfaces \"Mark as recurring?\""),
  bullet("Once marked, future occurrences are pre-categorised and pre-bucketed automatically"),
  bullet("Edit recurring rule (change amount expectations, change category, stop the rule)"),

  h3("Income tracking"),
  bullet("Same data model as expenses, with direction (debit/credit) field"),
  bullet("SMS parser captures credit notifications (UPI received, NEFT/IMPS credit, salary credit)"),
  bullet("Reports show net cashflow (income – expenses) per bucket per month"),
  bullet("Income categories: Salary, Client Payment, Personal Transfer, Refund, Interest, Other"),

  h3("Settings & account"),
  bullet("Profile (name, email, profile photo)"),
  bullet("Accounts — declare your bank accounts/cards with default bucket assignment"),
  bullet("Notification preferences (toggle each notification type)"),
  bullet("App lock settings (biometric on/off, PIN setup)"),
  bullet("Privacy settings — what gets synced, data export, data deletion"),
  bullet("Export data — CSV, PDF report, full data backup (JSON)"),
  bullet("About / Privacy Policy / Terms of Service"),
  bullet("Account deletion flow (Play Store requirement — non-negotiable before launch)"),

  h2("Out of scope for v1 (design later, do not build now)"),
  para("These are deliberate cuts. Some have an architectural impact (so the data model accommodates them later), others are strict deferrals."),

  bullet("Multi-business support — only one \"Business\" bucket in launch; design data model to accommodate multiple buckets later"),
  bullet("Split transactions — one entry cannot be split across Personal/Business in v1; workaround is manual two-entry"),
  bullet("Full envelope budgeting (YNAB-style allocation of every rupee) — smart caps only"),
  bullet("Receipt photo OCR — defer until users explicitly request it"),
  bullet("Multi-currency — INR only at launch"),
  bullet("Family/shared accounts — single user only"),
  bullet("iOS — Android first; iOS in a later phase"),
  bullet("Web app — mobile-only product"),
  bullet("Bank Account Aggregator integration (the Indian regulated framework for direct bank data access) — phase 3 consideration"),
  bullet("Investment tracking — explicitly out of scope; users should use a separate tool"),
  bullet("Bill splitting between friends — explicitly out of scope (Splitwise's job)"),

  h2("Build phases (for context — designer should be aware)"),
  para("The designer doesn't deliver per phase, but understanding the build order helps prioritise mockup fidelity. We design the full app; we build in phases."),

  specTable([
    ["Phase 0", "Schema + auth + bare home shell. ~1 week. Designer doesn't need mockups for this phase — engineering placeholder UI is fine."],
    ["Phase 1: Foundation", "Manual entry + day view + bucket toggle + categories + edit/delete. ~4 weeks. Needs final-fidelity mockups for: home (Day view), manual entry, transaction detail, settings shell."],
    ["Phase 2: Ingestion", "SMS parser + statement upload + pending cards stack + confirm flow. ~6 weeks. Needs final-fidelity mockups for: pending cards stack (the killer screen), statement upload flow, SMS permission request, system notification design."],
    ["Phase 3: Learning", "Merchant memory + custom categories + code/tag field + auto-confirm + recurring detection. ~4 weeks. Needs final-fidelity mockups for: edit category flow, merchant memory prompt, recurring detection prompt."],
    ["Phase 4: Insight", "Month view + category breakdown + budgets + CSV export + weekly digest + monthly close. ~4 weeks. Needs final-fidelity mockups for: month view, category breakdown, budget setup, budget detail, export flow."],
    ["Phase 5: Polish + Ship", "Onboarding + empty states + error states + brand polish + Play Store assets + account deletion flow + beta with 10 friends, then public launch. ~3 weeks. Needs final-fidelity mockups for: full onboarding sequence, every empty state, every error state, app icon and Play Store visuals."]
  ]),
  pageBreak()
];

// ------------------------------------------------------------------
// SECTION 6 — USER FLOWS
// ------------------------------------------------------------------
const section6 = [
  sectionTitle("6", "Key user flows"),

  para("These are the eight flows the design must support end-to-end. Each is described in narrative form so the designer understands the user's state of mind at each step. The designer should produce a flow diagram (Figma) for each as part of the deliverables."),
  space(),

  h2("Flow 1: First-time onboarding"),
  para("Trigger: user opens the app for the first time after downloading from Play Store."),
  num("Splash screen — Taco wordmark, brief intro animation (1–2 seconds max)"),
  num("Welcome screen — 3-slide carousel introducing the value pitch (\"Stop typing expenses\" → \"Personal and Business, separate\" → \"Tax-ready in seconds\")"),
  num("Sign-in chooser — Google primary CTA, email and mobile OTP as secondary"),
  num("(If sign-up) Account creation — name, email, optional profile photo, currency confirmed as INR"),
  num("SMS permission request — pre-permission screen explaining WHY we need SMS access (this is critical for Play Store approval), then the system permission prompt"),
  num("Account setup — \"Tell us about your accounts.\" User adds their cards/bank accounts with default bucket (Personal, Business, or Ask each time)"),
  num("Optional: Existing statement upload — \"Have a bank statement handy? Upload it to backfill your spending.\""),
  num("Tutorial dismissable — first run of home view with subtle coach marks for: + FAB, date strip, bottom nav"),
  num("Done — user lands on empty home with sample category cards primed"),
  space(),

  h2("Flow 2: Daily SMS-triggered confirm (the killer flow)"),
  para("Trigger: an SMS lands on the device matching a known bank/UPI pattern."),
  num("On-device parser extracts merchant, amount, account, direction (debit/credit)"),
  num("Push notification fires within 2 seconds of SMS arrival"),
  num("Notification is rich: amount, merchant, suggested category, suggested bucket, [Confirm] inline action button, [Open Stack] action"),
  num("Case A — User taps Confirm in notification: transaction committed silently, notification dismissed, app never opens"),
  num("Case B — User taps Open Stack: app opens directly to the Pending Cards Stack with this transaction on top"),
  num("Case C — User ignores notification: transaction sits as Pending until the next time the user opens the app"),
  num("On next app open with ≥3 pending: auto-launch the Pending Cards Stack as the first thing the user sees"),
  space(),

  h2("Flow 3: Pending Cards Stack (auto-launch on app open)"),
  para("Trigger: user opens the app, has 3+ pending unconfirmed transactions."),
  num("Stack screen replaces the home screen as the first surface (modal-like, not stacked over home)"),
  num("Top card shows: amount, merchant, suggested category, suggested bucket toggle (sticky default), optional code field if Business, learning checkbox (\"Always do this for [merchant]\"), insight pill (\"63% of [category] budget\")"),
  num("Stack visibly shows 3–4 cards behind the top card, slightly offset and rotated, so the user can see there's a queue"),
  num("User actions on top card: swipe right to confirm, swipe left to dismiss as \"not mine,\" tap to open edit view, tap action buttons at bottom"),
  num("After swipe, top card animates off-screen with rotation; next card springs forward to top position"),
  num("Progress dots/bar at top updates"),
  num("On last card cleared: success state with custom illustration, \"All caught up,\" auto-transition to home after 2 seconds OR \"View home\" CTA"),
  num("Edge case: if user dismisses 5+ cards as \"not mine\" in one session, prompt them with \"Looks like some of these aren't right — want to adjust the parser?\""),
  num("Edge case: if user has 20+ pending (after a long absence), offer \"Confirm all as suggested\" bulk action"),
  space(),

  h2("Flow 4: Manual entry (+ FAB)"),
  para("Trigger: user taps the + button on any screen."),
  num("Bottom sheet rises with quick-entry form"),
  num("Fields: amount (numeric keypad opens automatically), merchant/description, category picker, bucket toggle (defaults to last-used), date (defaults to today), notes (optional)"),
  num("Smart defaults: if the user typed \"Mahmood\" before and it learned that merchant, the category and bucket pre-fill the moment they finish typing the name"),
  num("\"Save\" commits the transaction and dismisses the sheet"),
  num("\"Save and add another\" commits and clears the form for repeat entry (cash-heavy day use case)"),
  num("Edge case: amount = 0 disables Save; merchant blank shows error \"Need a name for this\""),
  space(),

  h2("Flow 5: Daily review (Day view)"),
  para("Trigger: user opens the app with no pending cards (or after clearing the stack)."),
  num("Home screen shows: greeting, 4 insight cards (Today, Month MTD, Business net, Budgets), horizontal date strip, transaction list for selected day"),
  num("User can scroll the date strip horizontally to see other days in the current month"),
  num("Tap a date pill: list updates to show that day's transactions"),
  num("Tap a transaction: opens transaction detail view (full edit capability)"),
  num("Long-press a transaction: quick actions (delete, change category, change bucket)"),
  num("Filter chips above the list: All / Personal / Business — toggles the visible transactions"),
  num("Empty day (no transactions): shows friendly empty state with illustration and \"Nothing logged for this day.\""),
  space(),

  h2("Flow 6: Monthly review & export"),
  para("Trigger: user taps Month tab in bottom nav, OR monthly close notification."),
  num("Month view shows: total spent (split Personal/Business), category breakdown chart (bar or donut, design decision), top 5 categories list, list of all transactions grouped by date"),
  num("User can switch months via month picker at top"),
  num("Filter: Personal / Business / All"),
  num("Export CTA prominently placed — leads to export configuration sheet"),
  num("Export config: date range (defaults to current month, options for last month/quarter/FY), bucket (All/Personal/Business), categories (multi-select with All), format (CSV/PDF)"),
  num("On confirm: file generated locally, shared via system share sheet (Email, Drive, WhatsApp, etc.)"),
  num("CSV columns: Date, Amount, Direction (Debit/Credit), Merchant, Category, Bucket, Code, Account, Notes — column names exactly as a CA would expect"),
  space(),

  h2("Flow 7: Budget setup"),
  para("Trigger: user taps Budget tab in bottom nav for first time, or taps \"Add budget\" from existing budget list."),
  num("Empty state: explainer + \"Create your first budget\" CTA"),
  num("Budget creation sheet: choose scope (Category / Bucket), choose the specific category or bucket from a picker, set monthly limit amount (numeric input), confirm"),
  num("Budget list view: each active budget shows as a card with progress bar (current spend / cap), percentage, status colour (green if under, amber if 80%+, red if breached)"),
  num("Tap a budget: detail view shows trend over recent months, recent transactions counted against it, edit/delete actions"),
  num("Notifications fire at 80% (warning) and 100% (breach) — both informational, never blocks logging"),
  space(),

  h2("Flow 8: Bank statement upload"),
  para("Trigger: user explicitly chooses to upload a statement (from Settings, from Account detail, or from a Home banner if they're new)."),
  num("Statement upload screen: file picker (\"Choose PDF or CSV\")"),
  num("Once file selected: parsing indicator with friendly copy (\"Reading your HDFC statement…\")"),
  num("On parse complete: preview screen showing the transactions extracted, with de-dup against existing SMS entries already marked"),
  num("User can: confirm all new entries, exclude any (e.g., transfers between own accounts), edit categories before bulk import"),
  num("On confirm: bulk import, transactions land in the data model with status \"confirmed\" (treated like the user already approved them), home day/month view updates"),
  num("Edge case: parser fails on unsupported bank PDF — show \"We don't support [Bank] yet — let us know and we'll add it\" with a CTA to request"),
  pageBreak()
];

// ------------------------------------------------------------------
// SECTION 7 — INFORMATION ARCHITECTURE
// ------------------------------------------------------------------
const section7 = [
  sectionTitle("7", "Information architecture"),

  h2("Top-level navigation"),
  para("Persistent bottom nav with 4 tabs. Visible on every screen except: onboarding, modals/sheets, the auto-launched Pending Cards Stack, and full-screen edit views."),

  specTable([
    ["Day (home)", "Default tab on app launch. Day view with insight cards + date strip + transaction list."],
    ["Month", "Monthly summary, category breakdown, export."],
    ["Budget", "List of active budgets, create new, detail view per budget."],
    ["More", "Settings, profile, accounts, notifications, privacy, export, about, account deletion."]
  ]),
  space(),

  h2("Modal and sheet patterns"),
  para("Use these conventions consistently. The designer should propose final visual treatments but the patterns are locked:"),
  bullet("Bottom sheet — for quick actions that don't need full screen (manual entry, filter selection, share)"),
  bullet("Full-screen modal — for focused tasks (transaction edit, budget creation, statement upload review)"),
  bullet("Full-screen takeover — for system-state moments (onboarding, app lock, Pending Cards Stack)"),
  bullet("Inline expand — for revealing details without leaving a list (tap a transaction card to expand inline, optional alternative to modal)"),

  h2("Screen hierarchy"),
  para("Tree of all screens the designer needs to produce. Asterisks mark screens that are critical to nail first (Phase 1 + Phase 2 essentials)."),
  space(),

  bullet("Splash"),
  bullet("Onboarding"),
  bullet("Welcome (3-slide carousel)", 1),
  bullet("Sign-in chooser", 1),
  bullet("Sign-up form (when email used)", 1),
  bullet("Mobile OTP entry (when mobile used)", 1),
  bullet("Permission explainer (pre-system-prompt)", 1),
  bullet("Account setup", 1),
  bullet("Optional statement upload", 1),
  bullet("Tutorial coach marks", 1),
  bullet("App lock — biometric or PIN entry *"),
  bullet("Home (Day view) *"),
  bullet("Filter chips, date strip", 1),
  bullet("Transaction list", 1),
  bullet("Pending Cards Stack (auto-launches when 3+ pending) *"),
  bullet("Single card detail view", 1),
  bullet("Success/done state", 1),
  bullet("Transaction detail / edit *"),
  bullet("Manual entry sheet *"),
  bullet("Category picker (modal)"),
  bullet("Bucket toggle / account picker"),
  bullet("Month view *"),
  bullet("Category breakdown", 1),
  bullet("Personal/Business filter", 1),
  bullet("Month picker", 1),
  bullet("Export sheet *"),
  bullet("Budget list"),
  bullet("Budget creation sheet"),
  bullet("Budget detail"),
  bullet("Bank statement upload"),
  bullet("File picker", 1),
  bullet("Parsing indicator", 1),
  bullet("Review extracted transactions", 1),
  bullet("Settings"),
  bullet("Profile", 1),
  bullet("Accounts (manage list)", 1),
  bullet("Notification preferences", 1),
  bullet("App lock settings", 1),
  bullet("Privacy settings", 1),
  bullet("Data export", 1),
  bullet("About / Privacy Policy / Terms", 1),
  bullet("Account deletion flow *"),
  bullet("System notifications (Android rich notification mockups) *"),
  bullet("SMS-triggered confirm", 1),
  bullet("Weekly digest", 1),
  bullet("Monthly close prompt", 1),
  bullet("Budget alerts", 1),
  bullet("Empty states library"),
  bullet("No transactions today", 1),
  bullet("No pending cards", 1),
  bullet("No budgets created", 1),
  bullet("No accounts added", 1),
  bullet("Search returns nothing", 1),
  bullet("Error states library"),
  bullet("Network offline", 1),
  bullet("SMS parser failed", 1),
  bullet("Statement parse failed", 1),
  bullet("Bank not supported", 1),
  bullet("Authentication failed", 1),
  bullet("Generic error fallback", 1),
  pageBreak()
];

// Continue with sections 8-18 in subsequent file or build...
// For now, return what we have to keep file manageable
module.exports = { cover, section1, section2, section3, section4, section5, section6, section7 };

if (require.main === module) {
  console.log("Run build_brief_main.js to assemble the full document.");
}
