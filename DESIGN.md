# DESIGN.md – VETORA (demo veterinary clinic)

> Single source of truth. Keep ≤100 lines. Status: finished and closed 2026-12-21 (v2.3, final report in ATASKAITA.md). Reopen only for a real fault or a real client. Reopen only for a real client or a reported fault.

## Business
- Offer: independent small-animal clinic (dogs, cats, rabbits, rodents). City, address, phone, hours, prices, team = [DEMO] (hidden markers in source).
- Goal: calls and visit enquiries. Primary CTA „Registruotis vizitui“ → registration page (phone or e-mail; no online booking), „Paslaugų kainos“ beside it in the hero; „Skambinti“ stays in the phone call bar, „Susisiekti“ (contacts) in the desktop header. Urgent = phone only.
- Audience: pet owners 25–60, mostly mobile, often anxious: is it urgent, what will it cost, who treats my pet, how to prepare.
- Demo honesty: one visible notice on every page (clinic, phone, address and team are fictional). Urgent page and urgent strip say the number is not real and send real emergencies to a working local clinic. Team names are invented and never presented as real people.

## Business functionality
| Feature | Behaviour | Data | Test tag |
|---|---|---|---|
| Navigation | desktop menu, mobile menu, skip link, aria-current | – | @navigation |
| Urgent care | strip on every page → skubi-pagalba.html: when to call immediately (general public guidance, no diagnosis), what to do on the way | static | @urgent |
| Open-now status | „Atidaryta iki 20:00“ / „Uždaryta – atidarysime pirmadienį 8:00“ in Europe/Vilnius time | HOURS + HOURS_EXCEPTIONS in js/data.js (public holidays, Easter computed, shorter days, one-off dates); contact page shows the exceptions of the next 30 days | @hours |
| Life-line explorer (signature) | selection persisted in URL (?gyvunas=&etapas=); animal (šuo, katė, triušis ar graužikas) × stage (jauniklis, suaugęs, senjoras) → what preventive care that stage needs + links to paslaugos anchors | js/data.js, general guidance per WSAVA/AAHA, no symptoms | @explorer |
| Services | one page, sticky sub-nav (edge fade while items remain; current item kept in view), 5 sections; each has „Registruotis …“ right after the lead → wizard result with the service kept, prices and „Kaip pasiruošti“ as text links | SERVICES.visit / cta in js/data.js | @services @cta |
| Pricing | diacritic-insensitive search with Lithuanian stems + synonyms (skiepai→vakcina, čipas→mikroschema, operacija→chirurgija, kraujas, ultragarsas…), category chips, URL state (?q=&k=), empty state with phone; home „nuo“ prices computed from the list | js/data.js [DEMO] | @pricing |
| Registration + preparation | vizitas.html: registration card first (visit type, service, „Skambinti“ / „Rašyti“ with both prefilled), then visit type, then „Kaip pasiruošti“. `?tipas=&paslauga=`: `#registracija` opens on the card, `#pasiruosimas` on the preparation; service dropped when the type is changed by hand or does not match. Call bar steps aside while the page’s own registration buttons are visible (vizitas); on home it keeps only „Skambinti“ while the hero buttons are visible. Urgent → phone only, also in the bar. No universal fasting rule | js/data.js; sources on page | @prep @cta |
| FAQ | native details/summary, deep links | – | @faq |
| Reduced motion | gate requires it | – | @reduced-motion |
Removed by decision: vet filtering, lightbox gallery, printable checklists, map embed (→ „Atidaryti žemėlapyje“ link), booking.

## Acceptance criteria (testable, used by QA final)
- [x] `npm run gate:final` exits 0 (demo mode); all tags above tested, none skipped.
- [x] Full-page mobile and desktop screenshots of the main pages reviewed (2026-12-21).
- [ ] No horizontal scroll at 360–1920px; tap targets ≥44px; „Skambinti“ one thumb away on every page.
- [x] Only the LCP image has fetchpriority="high"; nothing above the fold lazy; all images sized.
- [x] Motion plan fallbacks work; no layout shift.
- [x] Demo notice visible on every page; urgent number clearly non-functional.
- [x] No diagnosis wording; prep advice general and sourced.
- [x] Works under a GitHub Pages sub-path (relative URLs only).
- [x] 375×812, 390×844, 1440×900: H1, registration CTA and all stages in the first screen; services sub-nav ends ≤450px with the first registration button visible (@cta).
- [x] Every service keeps its context to the sheet and e-mail, actions visible without scrolling (@prep).

## Research (light, 2026-12-21; no earlier research was recorded)
Opened homepages at 390 and 1440 px, plus registration, services and price pages where linked: vetmed.lt (Jakovo), drvet.lt, vetfauna.lt, zookomfort.lt, vioveta.lt, veterinarijosklinikakaune.lt, dzovet.lt, bravoveta.lt. Forms seen, not submitted; animations not assessed.
- Heading: 6 of 8 say „veterinarijos klinika“ in the H1 (dzovet.lt also the city) → ours names the clinic and city. H1 21–81 px desktop, 15–50 phone; H2 20–63 / 18–36; body 13–18 (measured).
- Registration: drvet.lt and vetmed.lt open with the choice of method (internet / phone), dzovet.lt with a short form (name, e-mail, message) → actions first on our page; a form waits for a real clinic.
- Terms used: „Registracija vizitui“, „ženklinimas“ / „čipavimas“, „laboratoriniai tyrimai“, „echoskopija“, „rentgenas“, „sterilizacija, kastracija“, „odontologija“, „Apie kliniką / Apie mus“, „Kainoraštis“.
- Gaps we use: named prices beside each service, preparation per visit type, care by age. On drvet.lt and dzovet.lt a price page exists, but no amounts were found in its text (images or scripts not checked).
- Second pass 2026-12-21 (home + inner pages, 1440/390, functions tried, nothing submitted): drvet.lt, vetmed.lt, 8drambliai.lt, vetfauna.lt, bondvet.com, smalldoorvet.com, modernanimal.com. Registration: internet + phone choice (drvet, vetmed), clinic → service → calendar (8drambliai), surgery by phone only there. Prices: public list by group (8drambliai, vetmed), phone only (drvet), upfront plans (US). Holiday hours shown on drvet and vetmed. Doctors: portrait + „Veterinarijos gydytoja“ + „Specializacija“ (drvet), full CV pages (vetmed).
- Terms counted: „veterinarijos gydytojas“ and „specializacija“ everywhere, 0 in ours; „registracija“, never „rezervacija“. → Done 2026-12-21: holiday hours, professional title + related services + registration in profiles (no invented qualifications), registration under the price list. Not verified: competitors’ animations in detail, form errors, final booking steps.

## Brand
- Attentive, calm, warm-hearted (never cute). Voice: „jūs“, plain, concrete; no slogans, no exclamation marks.

## Concept (original to this project)
- Care almanac: the clinic follows an animal's whole life; the site is organised around that life line.
- Signature: life-line explorer – one organic drawn line; stages sit on it and open the care for that stage. Service discovery starts from „who is your animal and how old“.
- Hero (navy concept „A“, approved by the owner 2026-12-21, made with ChatGPT; replaces variant B and the other mockups): photo across the full width, vet listening to an alert shepherd; copper rule → H1 „Veterinarijos klinika Vilniuje“ → who and what → „Registruotis vizitui“ + „Paslaugų kainos“ on the plain wall at left with a light ivory fade (navy text ≥4.5:1). Desktop height 635 px, up to 800 px on wide screens. <1024 px: text first, photo below (276 px; 238 px at ≤380), no fade, closer crop on the dog and the vet (147% wide on phones, 125% on tablets). No line or scroll motion.
- Home: hero → services with prices → urgent block → „Apie VETORA“ + doctors → life-line explorer (signature) → preparation links. Services come before interactive tools. Contacts live in top bar + footer only.
- Clinic page: large consultation photo + short intro → 4 visit steps → team profiles → clinic spaces (text list until interior photos).
- Services: compact head (two-line H1, intro beside it) so sub-nav and the first registration button are in the first screen; diagnostics opens with heading + CTA, its two-photo composition (ultragarsas + tyrimai) follows; surgery and dental have a photo beside the text on mist.
- Registry: Manrope and the photo with a side fade repeat patterns from „Patterns to avoid“. Deliberate: the owner approved this mockup. Kept apart by the light fade, navy + copper on cool mist and the life line.

## Art direction
- Photos: illustrative Pexels photos (pexels.com/license), WebP 480–1600w via scripts/images.mjs; never presented as staff. Owner’s photos, all labelled „Iliustracinė nuotrauka“: kates-apziura (prevention), triusio-patikra (rabbits), kraujospudis and echoskopija (diagnostics), pokalbis (clinic page), operacine (surgery), dantu-apziura (dental); every service has its own home preview, none repeated. Interiors stay a text list.
- Hero photo: generated for this demo (supplied by the owner, 1536×1024, assets/img/hero-aviganis-*); disclosed on the privacy page, never presented as staff. Doctors: three generated 4:5 portraits from the owner (portretas-1…3, 1122×1402), each labelled „Iliustracinis portretas“ (phones: 80 px thumbnails cropped closer, one note under the list); never a real person’s photo with an invented name. Missing photos (name – ratio – min px): clinic-reception, clinic-consult 4:5 1000×1250 · clinic-lab, clinic-recovery 3:2 1200×800. Real interiors/portraits only.
- Composition: 12-col, left-aligned; ivory and mist sections alternate, navy for urgent block, registration card and footer; copper rule above every H1; square photos, 6px radius on controls only.
- Breakpoints: 390 base, 768, 1024, 1440.

## Tokens
| Token | Value | Note |
|---|---|---|
| --ivory / --mist | #FAF8F4 / #EDF2F5 | page / alternating sections, panels |
| --haze / --steel | #D3DFE7 / #7D95A8 | lines, small fields / stage rings (decorative) |
| --navy / --navy-2 | #243B53 / #4A6076 | text, actions / secondary text. On ivory 10.8 / 6.1:1, on mist 10.2 / 5.7:1 |
| --copper · --urgent | #C48B60 · #B0352B | copper: rules, mark, drawn life line; decoration only, 2.8:1, never text · urgent only, white on it 6.2:1 |
| --font-display, --font-body | Manrope 400 / 700 | from the approved mockup, OFL, self-hosted WOFF2 (36 KB each, Lithuanian included), both preloaded |
| type scale | 13 · 15 · 16 body · 17→19 lead · 18→21 h4 · 21→27 h3 · 26→36 h2 · 32→48 page h1 · 35→60 hero | 390 → 1440 px; tokens --step--2 … --step-5; hero sizes from the approved mockup |

## Motion plan (quiet-organic)
| Animation | Purpose | Trigger | Tool | Reduced-motion fallback |
|---|---|---|---|---|
| Life line moves to the stage, then active node expands | explanation (signature) | stage change; once on first view (900ms) | clip-path at stage x, 400ms ease-in-out (retargets); node scale 1.22 after 360ms | static, instant |
| Explorer photo wipes over the previous one | state | animal/stage change | WAAPI clip-path 320ms ease-out, direction follows the line | instant swap |
| Service row: copper line draws, name moves 6 px | feedback | hover (pointer), keyboard focus | CSS transform 200ms ease-out | line shown at once, no movement |
| Large photos open from a slightly cropped frame, once | emphasis (desktop only) | first time in view | IO + WAAPI clip-path inset 7%/5%→0 900ms, img scale 1.08→1 | static (phones too) |
| Explorer: heading/text update immediately; care list settles | state | animal/stage | WAAPI opacity .35→1, 180ms, previous cancelled | none |
| Service photo wipe over the previous photo | feedback | hover/focus, desktop | WAAPI clip-path 240ms; outgoing stays visible underneath; newest stacks on top | instant swap |
| Visit type selection marker slides | state | visit type | CSS transform 180ms; sheet text updates immediately | instant |
| Mobile menu open/close (same transition), FAQ | state | click | CSS opacity/transform + display allow-discrete 200ms | instant |

## Pages
index, paslaugos, skubi-pagalba, kainos, klinika (team + clinic photos), vizitas (preparation), kontaktai (hours, map link, FAQ); privatumas, 404. Built from src/ by scripts/build.mjs (shared header/footer) to root for GitHub Pages.

## Photos still wanted
1 urgent-care photo; interiors ×4.

## Decisions log
- 2026-12-21 – SEO exception (owner approved): Lighthouse skips the single audit `is-crawlable` (qa.config.json lighthouseSkipAudits), because noindex is deliberate on this demo; SEO minimum stays 90 for all other audits. Remove with noindex.
- 2026-12-21 – polish (approved, v2.3): demo number +370 000 00000 (not a possible number), call links open a notice (native dialog, works without JS) instead of the dialler until phoneHref is a real tel:; noindex on every page (robots.txt stays open so it is seen); status and hours table follow the clock every minute; URL parameters from lists only, broken fragments ignored; CSP by meta tag, no inline styles or scripts. Not possible on GitHub Pages: response headers (frame-ancestors, nosniff, Permissions-Policy).
- 2026-12-21 – v2.2, project closed: last three service photos from the hero’s series replace the cat, rabbit and thermometer frames.
- 2026-12-21 – four owner photos placed (diagnostics, clinic page, surgery, dental), saturation eased towards the hero, garbled print removed from one uniform. The owner confirmed the right to use the surgery photo.
- 2026-12-21 – home urgent block: six signs in 2 × 3 (one column on phones) with inline Lucide icons (1.94.0, ISC, coral #FF998B, only here and on the call button), key words bold, 18→21 px text; title dot with halo removed, block 512 → about 395 px high. Wording and links unchanged.
- 2026-12-21 – refinements: closer phone hero crop; 14 older photos evened out in light and colour temperature with scripts/balance.mjs (always starts from the originals in 8370084, never stacks). Hero text over the photo ≥7.4:1, buttons ≥6.8:1 at 1024–2560 px (worst pixel). Doctors’ hands/animal photos replaced with the owner’s portrait series.
- 2026-12-21 – navy direction (owner approved the ChatGPT mockup „A“) applied to every page: palette, Manrope, hero, header button „Susisiekti“, copper life line. Kept from before: wave mark (now copper; it is the life line), section order, all functions, red for emergencies only. Published as v2.0 on 2026-12-21: gate PASS, 178 tests, Lighthouse phone home 98, other pages 99–100, accessibility 100.
- 2026-12-21 – UX round: one smaller type scale, services before tools, „Apie VETORA“, registration page reordered, plain clinic wording, navigation „Apie kliniką“ / „Registracija“, urgent number looks like a button, 17px navigation, fade + chevron on lists that scroll sideways. Hero scroll drift, hero life line and content-visibility removed (the last moved the explorer while sections above were laid out).
- 2026-12-18 – registration path; Lighthouse targets 90/95, median of 3; fonts with ąčęėįšųūž must be preloaded (home was 88–89 without it).
- 2026-11-28…12-06 – rounds 1–8, audit round and the ≤400 px hero fix: see git history.
