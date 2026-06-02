# Taco — Project Context for Claude

This file is auto-loaded into Claude conversations that connect to this folder. Read it first.

## TL;DR

**Taco** is a mobile expense tracker for India. Android-first. React Native + Expo + Supabase. Currently in pre-build design phase. The comprehensive design brief is in `Taco_Design_Brief.docx` — refer to it for any product detail not covered here.

## What you should know before helping

- The product, scope, data model, flows, and brand direction are **locked**. Do not re-litigate them unless explicitly asked.
- The project lead is **Abhishek Kumar** (abhishekkr711@gmail.com).
- The current open workstream is **UI/UX design** — translating the design brief into Figma-quality mockups. Prior attempts using hand-coded SVG/HTML mockups did not meet the bar; a human UI/UX designer (or the `ui-ux-pro-max` skill) should drive the visual design.
- **Aesthetic guardrails**: fresh, light, characterful, chartreuse-lime accent on warm cream. No orange. No dark-luxe banking feel. No Indian cliché. No emoji as functional icons.

## Available skills in this project

Seven UI/UX skills are installed under `.claude/skills/`. The flagship is **`ui-ux-pro-max`** — 50+ styles, 161 color palettes, 57 font pairings, 99 UX guidelines, 25 chart types across 10 stacks. Use it whenever a design system, palette, or style decision needs to be made.

Others: `ckm:design`, `ckm:design-system`, `ckm:brand`, `ckm:ui-styling`, `ckm:banner-design`, `ckm:slides`.

## How to be useful in this project

If asked to design or critique a screen: invoke `ui-ux-pro-max` first to get a structured recommendation (pattern, style, palette, typography, anti-patterns), then build on that foundation.

If asked to write copy: keep it warm, short, second-person, India-aware ("Got it" not "Confirm"; "Not mine" not "Reject"). See voice & tone in section 4 of the Design Brief.

If asked to regenerate or update the design brief: edit `build-tools/build_brief.js` or `build_brief_part2.js`, then run `node build-tools/build_main.js`. Output goes to `Taco_Design_Brief.docx`.

If asked to add a new feature or change scope: surface the existing scope decisions from the Design Brief first, then ask the lead before changing anything.

## Things to avoid

- Don't generate freehand SVG mockups as a substitute for real Figma design work. They consistently miss the bar and waste cycles.
- Don't add emojis as functional icons. Use Lucide or custom illustrations.
- Don't suggest orange in the palette. It's been ruled out.
- Don't propose dark-mode-as-premium. Cream-warm-light is the brand.
- Don't lecture about money in copy. We never say "You're overspending!" — we say "63% of your fuel budget."

## The Pending Cards Stack (the killer feature)

If anyone asks about the most important interaction in the app: it's the auto-launched **Pending Cards Stack** shown when the user opens the app with ≥3 unconfirmed transactions. Tinder-style swipeable cards. Right = confirm. Left = "not mine." Tap = edit. Each card shows amount, merchant, suggested category, Personal/Business toggle, optional Business code field, and an insight pill (budget context). Stack is visibly 3–4 cards deep with slight alternating rotation. This is the moment that makes Taco feel magical, not utility-grade. See section 8.5 of the Design Brief for the full spec.

---

*Last updated: May 2026 · Single source of truth for anything not in this file: `Taco_Design_Brief.docx`.*
