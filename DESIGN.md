# Purwanchal website design direction

**Status: owner-approved theme and typography updates applied.** Dial: **ENERGY 1 / RHYTHM 1 / MOTION 1**.

Reading this as: a public information site for parents, prospective families, and students in Sunsari, in a clear institutional Royal Blue and Regal Gold Inter-based 8-point grid style, dial ENERGY 1 / RHYTHM 1 / MOTION 1.

## Identity

The school's uploaded crest in `public/logo/logo-web.png` is the identity mark. The wordmark beside it is a text lockup so the name stays legible at small sizes. Nothing in the visual system replaces or restyles the crest.

## Palette

| Role | Token | Value | Reason |
|---|---|---|---|
| Primary | `brand-700` / `brand-900` / `brand-950` | `#2E3191` / `#171A5A` / `#0E1138` | Royal Blue drawn directly from Purwanchal's official school crest. White on `brand-700` is 10.69:1; white on `brand-900` is 15.77:1. |
| Accent | `sun-300` / `sun-400` / `sun-600` | `#F3C867` / `#C99726` / `#946A10` | Regal Gold from the crest used for key focal accents and primary secondary CTAs. `brand-950` on `sun-300` is 11.48:1; `sun-300` on `brand-950` is 11.48:1; `sun-600` on white is 4.85:1. |
| Neutral | `cream`, `slate-bg`, `ink`, `ink-soft`, `line` | `#FFFFFF`, `#F8FAFC`, `#0F172A`, `#475569`, `#E2E8F0` | Crisp high-contrast light surfaces for effortless scanning by parents and students. `ink` on white is 17.85:1; `ink-soft` on white is 7.58:1. |
| Functional | `error` | `#B91C1C` | Used only for validation and error feedback. Not a decorative colour. |

Two core brand colours (Royal Blue and Regal Gold) plus crisp slate/white neutrals.

## Typography (`Inter` + 8-Point Typescale)

`Inter` is the unified typeface across headings, navigation, forms, and body text (explicitly specified by the school owner for clean screen legibility across academic schedules, forms, and English/Nepali transliterated names).

| Role | Size / Line-Height | Tailwind Utility | Usage |
|---|---|---|---|
| Caption / Meta / Badge | `14px` / `20px` | `text-sm leading-5` | Labels, helper text, metadata, utility bar |
| Body / Navigation / Controls | `16px` / `24px` | `text-base leading-6` | Default body copy, card descriptions, form inputs & labels, buttons, navbar links, footer links |
| Lead / Card Heading (H3) | `20px` / `28px` | `text-xl leading-7` | Card titles, subsections, FAQ triggers (`18px`–`20px`) |
| Section Title (H2) | `32px` / `40px` -> `40px` / `48px` | `text-[2rem] leading-[2.5rem] sm:text-[2.5rem] sm:leading-[3rem]` | Major section headings |
| Page / Hero Display (H1) | `36px` / `44px` -> `48px` / `56px` -> `56px` / `64px` | `text-[2.25rem] leading-[2.75rem] sm:text-[3rem] sm:leading-[3.5rem] lg:text-[3.5rem] lg:leading-[4rem]` | Page heroes and homepage display headline |

## Spacing (8-Point Grid System)

All spacing follows multiples of `8px` (`0.5rem`), using `4px` (`0.25rem`) only for tight inline icon-to-text pairs:

- Element gaps: `8px` (`gap-2`), `16px` (`gap-4`), `24px` (`gap-6`), `32px` (`gap-8`)
- Card padding: `24px` (`p-6`) standard, `32px` (`p-8`) large highlight blocks
- Section heading to content: `32px` (`mt-8`)
- Standard section vertical padding: `40px` mobile / `48px` tablet / `64px` desktop (`py-10 sm:py-12 lg:py-16`) so adjacent sections stay visually connected without excessive vertical gaps
- Page hero vertical padding: `40px` mobile / `48px` tablet / `56px` desktop (`py-10 sm:py-12 lg:py-14`)

## Motion

MOTION 1: restrained hover/focus transitions and subtle non-intrusive reveal transitions, always respecting `prefers-reduced-motion: reduce`. No continuous loops, floating elements, or marquees.

## Copy voice

Plain, specific, and locally grounded. Facts come from `src/config/site.ts` or PostgreSQL. Where the school has not supplied content, the UI says so rather than inventing it. No em dashes, no generic CTAs, no invented achievements, testimonials, or compliance claims.
