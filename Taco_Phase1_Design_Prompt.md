# Taco — Phase 1 Design Prompts (for Claude artifact / any AI design tool)

## How to use

1. Start a new conversation with Claude.ai (or your AI design tool of choice).
2. **Attach 3 files** from your project folder:
   - `assets/logo.png`
   - `assets/mockup.png`
   - `Taco_UI_Prototype_v1.1.html` (or take a screenshot of it rendered in browser and attach the screenshot — easier for some tools)
3. **Paste Prompt A** (the master prompt) — it asks for the Day view first.
4. Iterate on the Day view until you love it.
5. For each subsequent screen, paste **Prompt B** (the follow-up template) and fill in the screen-specific spec.

---

## Prompt A — Master prompt (for the first screen, Day view)

Copy everything between the rules.

---

You are designing screens for **Taco** — an Android-first personal expense tracker for an Indian user. Output a single HTML artifact rendering one mobile screen at a time inside a 390×844pt phone frame with visible Android-style bezel, notch, and home indicator.

I've attached three reference files:

1. `logo.png` — the Taco brand mark. Use this as `<img src="logo.png">` everywhere a logo appears.
2. `mockup.png` — a reference mockup whose visual vocabulary I want to match. Do NOT pixel-copy. Match the FEEL: warm cream canvas, dark teal hero cards, vibrant orange action accent, mint as a calm secondary, tinted icon tiles, rounded humanist sans typography, gentle shadows.
3. `taco-prototype.html` — my locked prototype showing the design language applied to a real card. The visual vocabulary you see there is canonical.

---

**LOCKED DESIGN SYSTEM — do not deviate:**

**Palette** (use these exact hex codes):
- Background: cream `#EFE9D7`
- Card surface: white `#FFFFFF`
- Hairline border: `#E3DCC6`
- Brand deep: dark teal `#1A4845`
- Primary action: vibrant orange `#FF6E33`
- Orange tint (for tinted icon tiles): `#FFE7D5`
- Secondary accent: mint `#97C5B0`
- Mint tint (for tinted icon tiles): `#E6F0EA`
- Personal bucket halo: dusty blue `#A7B8D9`
- Business bucket halo: sage `#7A9075`
- Ink (body text): `#1A2E2B`
- Ink muted: `#7E8985`
- Ink faint: `#B0B8B5`

**Typography:** Quicksand from Google Fonts. Weights 400/500/600/700. Apply `font-variant-numeric: tabular-nums` to all currency amounts. Use Indian number format (₹1,25,000 not ₹125,000).

**Icons:** Phosphor Icons via CDN. Load these CSS files:
- `https://unpkg.com/@phosphor-icons/web@2.0.3/src/regular/style.css`
- `https://unpkg.com/@phosphor-icons/web@2.0.3/src/bold/style.css`
- `https://unpkg.com/@phosphor-icons/web@2.0.3/src/fill/style.css`

Mix three icon weights:
- **Regular** (`<i class="ph ph-house">`) for nav and chevrons
- **Bold** (`<i class="ph-bold ph-check">`) for action buttons and dismiss
- **Fill** (`<i class="ph-fill ph-gas-pump">`) for icons inside tinted colored tiles (categories, halos)

**Component patterns (apply consistently across all screens):**
- Cards: white background, 16–20px corner radius, 1px hairline border, soft warm-tinted drop shadow
- Tinted icon tiles: 36–48px rounded square (14px radius) in a category color — e.g., orange-soft background with fill-weight orange-deep icon for Fuel, mint-tint background with fill-weight mint-deep icon for Food
- Primary CTA: full-width orange pill button (`#FF6E33`), white 700-weight text, soft orange-tinted shadow underneath, 52px height
- Secondary CTA: white pill with hairline border, ink-color text, 40–52px height
- Icon-circle button: 44px white circle with hairline border + single Phosphor bold icon centered
- Bottom nav: 4 tabs (Day · Stack · Insights · More), active tab in orange with fill-weight icon and orange text, inactive in ink-muted with regular-weight icon
- Bottom sheet: 20px top corner radius, drag handle bar at top
- Form inputs: pill-shaped (40–52px height) with hairline border, focus state has orange ring

---

**SCREEN TO MOCK FIRST: Day view (home)**

This is the primary screen. Mock it inside a 390×844pt Android phone frame on the cream background.

**Layout, top to bottom:**

1. **Status bar** — Android style, dark text, "9:30" on left, signal/wifi/battery icons on right (use Phosphor `ph-cell-signal-high`, `ph-wifi-high`, `ph-battery-full` at small size)

2. **Greeting bar** (sticky)
   - Avatar circle on the left: 40px, mint-tint background, fill-weight `ph-user` icon centered
   - Text block: "good morning," in 12px ink-muted, then "abhishek 👋" in 16px ink semibold below
   - Bell button on the right: 40px white circle with hairline border, bold `ph-bell` icon, red 10px dot in top-right corner

3. **Hero summary card** — white card, 20px radius, 24px padding, soft shadow
   - "TODAY" micro label at top (10px, uppercase, +0.10em tracking, ink-muted, 700 weight)
   - Big number: "₹2,470" in 40px Quicksand 700, tabular numerals, ink color
   - Horizontal row below the number with 3 mini-stats, each a small Phosphor icon + tiny text:
     - bold `ph-arrow-up-right` (orange) + "₹1,520 personal"
     - bold `ph-briefcase` (mint-deep) + "₹950 business"
     - bold `ph-receipt` (ink-muted) + "5 transactions"

4. **Date strip** — horizontal scrollable row, 70px tall
   - Pill buttons, one per day. The selected pill (today) is orange-filled with white text. Others are cream-soft bg with ink text.
   - Each pill: 56px wide, 64px tall, 16px radius. Inside: day-of-week (3-letter uppercase, 10px micro label) at top + day number (20px, 700 weight) below
   - Days with spending show a tiny 4px dot below the number
   - Show 7 days visible (4 days before today, today, 2 days after)

5. **Filter chips row** — 3 small pills below the date strip
   - "all" (selected, orange-soft bg + orange-deep text + orange-deep "5" count badge)
   - "personal" (white bg + hairline border + ink text + "4" count)
   - "business" (white bg + hairline border + ink text + "1" count)

6. **Transaction list** — scrollable, each row a white card with 16px radius, 16px padding, hairline border, very subtle shadow
   - Each row layout: tinted icon tile on left (36px) + merchant info (flex-1, two lines) + amount on right + bucket dot
   - Sample transactions (in order from latest to earliest):
     - **HP Petrol Pump** · Fuel · 8:15 pm · `₹670` (Personal) — orange-tint tile + fill-weight `ph-gas-pump` icon
     - **Office supplies — Mahmood** · Supplies · 4:42 pm · `₹950` (Business) — mint-tint tile + fill-weight `ph-package` icon
     - **Uber** · Transport · 2:08 pm · `₹280` (Personal) — light blue tint tile (`#DBEAFE`) + fill-weight `ph-car` icon (color `#1E40AF`)
     - **Swiggy — Burger King** · Food · 1:20 pm · `₹420` (Personal) — mint-tint tile + fill-weight `ph-fork-knife` icon
     - **Mahmood** · Food · 11:05 am · `₹150` (Personal) — mint-tint tile + fill-weight `ph-coffee` icon
   - Each row: merchant name in 14px ink 600 · category + time in 12px ink-muted on second line · amount in 16px ink 700 tabular on the right · 6px colored dot next to the amount (dusty blue for Personal, sage for Business)

7. **Floating + FAB** — 56×56 orange circle, fixed at bottom-right with 20px right margin and 84px from the bottom (clearing the bottom nav), white `ph-plus` bold icon centered, soft orange shadow

8. **Bottom nav** — sticky at bottom, white background, 4 tabs evenly spaced
   - **Day** (active): orange `ph-fill ph-house`, label "Day" in orange 11px 600
   - Stack: muted `ph ph-stack`, label "Stack" in ink-muted 11px 600
   - Insights: muted `ph ph-chart-bar`, label "Insights" in ink-muted 11px 600
   - More: muted `ph ph-list`, label "More" in ink-muted 11px 600

---

**Output requirements:**

- Single HTML file, self-contained (Quicksand loaded from Google Fonts, Phosphor from CDN, all CSS inline or in a single `<style>` block)
- Phone frame visible: dark `#1A1A18` bezel with 12px padding, 50px outer radius, 40px inner radius, notch at top center (110×28px), home indicator at bottom center (130×4px)
- No design system docs in the output — just the rendered Day view inside the phone frame
- Production-grade polish: tight spacing on 4pt grid, consistent typography hierarchy, no rough edges, no decorative elements that aren't pulling weight

**Do NOT add:**

- Pending Cards Stack (Phase 2)
- Trust Ladder chips or phase rings (Phase 2)
- SMS notification mockups (Phase 2)
- Charts or graphs (Phase 4)
- Onboarding modals or coach marks
- "Bill back to client" toggle (dropped from v1)
- Color gradients on cards (only on the CTA and a couple of intentional places)
- Decorative emoji as functional icons (use Phosphor)
- Faux-glass or neumorphic effects

Render the Day view as a single HTML artifact now.

---

## Prompt B — Follow-up template (for screens 2–14)

Once the Day view is dialed in, use this template for each subsequent screen. Just replace the screen name and paste the per-screen spec from `Taco_Phase1_Design_Brief.md` §3.

Copy everything between the rules.

---

Same design system, brand, palette, typography, icons, and component patterns as the Day view we just designed. Same phone frame (390×844pt with bezel/notch/home indicator).

Now design the **[SCREEN NAME]** screen.

**Purpose:** [paste from §3 of the design brief]

**Layout:** [paste the layout spec]

**Sample data:** [provide concrete sample text/numbers — never let the design tool invent generic lorem-ipsum content]

**States to render:** [pick one — usually "populated" is the default. If you want to see the empty state, ask for that explicitly.]

**Output format:** Single HTML artifact, self-contained, inside the same phone frame.

Render it now.

---

## Tips for getting better output

### 1. Always give sample data

Real merchant names (HP Petrol Pump, Swiggy, Mahmood, Uber, Zomato), real amounts in your typical range (₹150–₹2,500), real times. The design tool will fill in "Item 1 / $100" if you don't.

### 2. Iterate per screen, not in batches

If you ask for 5 screens at once, you get 5 mediocre screens. One screen at a time, refine until happy, move on. The design system is locked in the first conversation turn so subsequent screens stay consistent.

### 3. Refer back to "the Day view we just designed"

Helps the model anchor on the visual vocabulary. If it drifts, paste a screenshot of the Day view back and say "match this exact card style."

### 4. Push back on generic moves

If the output uses Lucide icons instead of Phosphor, gradient cards instead of flat, or a different font — say so explicitly and ask for a regeneration. Don't accept the first output if it doesn't match.

### 5. Save what you like

Once a screen is right, save the HTML output to `assets/phase1-mockups/<screen-name>.html` and screenshot it for the brief library. You'll reference it when we code that screen.

### 6. Ask for variants

After you have a solid base, ask: "show me three variants of the bucket toggle area — keep everything else identical." This is how you find the right detail without rebuilding.

### 7. Don't ask for innovation

The brief is meant to *constrain* output. Saying "be creative with the layout" undoes the constraint. Trust the brief; the consistency is the value.

---

## What to do when you have mocks back

1. Save each approved screen's HTML output to `D:\claude projects\Taco\assets\phase1-mockups\<screen-name>.html`
2. Screenshot each one (Win + Shift + S) and save the PNG to `assets/phase1-mockups/<screen-name>.png`
3. Tell me in this chat: "phase 1 mocks ready — day view, manual entry, sign-in done. starting transaction detail next."
4. I'll start coding against the approved mocks — one screen per session, hot-reload to your phone via Expo Go

---

*Doc v1.0 · 24 May 2026 · Reusable Claude artifact prompts for Taco Phase 1*
