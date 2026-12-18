# DESIGN.md – VETORA (demo veterinary clinic)

> Single source of truth. Keep ≤100 lines. Status: initial working version 2026-11-28 (demo gate PASS) – not complete: photos missing, see Art direction.

## Business
- Offer: independent small-animal clinic (dogs, cats, rabbits, rodents). City, address, phone, hours, prices, team = [DEMO] (hidden markers in source).
- Goal: calls and visit enquiries. Primary CTA „Registruotis vizitui“ (planned visit → wizard → phone or e-mail enquiry; no online booking), „Skambinti“ always beside it (header / phone call bar). Urgent = phone only.
- Audience: pet owners 25–60, mostly mobile, often anxious: is it urgent, what will it cost, who treats my pet, how to prepare.
- Demo honesty: one visible notice on every page (clinic, phone, address and team are fictional). Urgent page and urgent strip say the number is not real and send real emergencies to a working local clinic. Team names are invented and never presented as real people.

## Business functionality
| Feature | Behaviour | Data | Test tag |
|---|---|---|---|
| Navigation | desktop menu, mobile menu, skip link, aria-current | – | @navigation |
| Urgent care | strip on every page → skubi-pagalba.html: when to call immediately (general public guidance, no diagnosis), what to do on the way | static | @urgent |
| Open-now status | „Atidaryta iki 20:00“ / „Uždaryta – atidarysime pirmadienį 8:00“ in Europe/Vilnius time | hours in js/data.js | @hours |
| Life-line explorer (signature) | selection persisted in URL (?gyvunas=&etapas=); animal (šuo, katė, triušis ar graužikas) × stage (jauniklis, suaugęs, senjoras) → what preventive care that stage needs + links to paslaugos anchors | js/data.js, general guidance per WSAVA/AAHA, no symptoms | @explorer |
| Services | one page, sticky sub-nav (edge fade while items remain; current item kept in view), 5 sections; each has „Registruotis …“ right after the lead → wizard result with the service kept, prices and „Kaip pasiruošti“ as text links | SERVICES.visit / cta in js/data.js | @services @cta |
| Pricing | diacritic-insensitive search with Lithuanian stems + synonyms (skiepai→vakcina, čipas→mikroschema, operacija→chirurgija, kraujas, ultragarsas…), category chips, URL state (?q=&k=), empty state with phone; home „nuo“ prices computed from the list | js/data.js [DEMO] | @pricing |
| Visit registration + preparation | choose visit type → „Skambinti“ / „Rašyti“ (mailto with type and service prefilled) above how long + what to bring. `?tipas=&paslauga=` opens on the result (`#registracija`, `#pasiruosimas`; phones always); service shown in sheet and e-mail, dropped when the type is changed by hand or does not match. Phones: a tapped type scrolls its result into view; call bar = Skambinti + e-mail for the chosen type. Urgent → phone only, also in the bar. No universal fasting rule: anaesthesia prep = „klinika nurodys individualiai“; rabbits/rodents not fasted unless told | js/data.js; sources listed on page | @prep |
| FAQ | native details/summary, deep links | – | @faq |
| Reduced motion | gate requires it | – | @reduced-motion |
Removed by decision: vet filtering, lightbox gallery, printable checklists, map embed (→ „Atidaryti žemėlapyje“ link), booking.

## Acceptance criteria (testable, used by QA final)
- [x] `npm run gate:final` exits 0 (demo mode); all tags above tested, none skipped.
- [ ] Full-page mobile and desktop screenshots of every page reviewed.
- [ ] No horizontal scroll at 360–1920px; tap targets ≥44px; „Skambinti“ one thumb away on every page.
- [x] Only the LCP image has fetchpriority="high"; nothing above the fold lazy; all images sized.
- [x] Motion plan fallbacks work; no layout shift.
- [x] Demo notice visible on every page; urgent number clearly non-functional.
- [x] No diagnosis wording; prep advice general and sourced.
- [x] Works under a GitHub Pages sub-path (relative URLs only).
- [x] 375×812, 390×844, 1440×900: H1, registration CTA and all stages in the first screen; services sub-nav ends ≤450px with the first registration button visible (@cta).
- [x] Every service keeps its context to the sheet and e-mail, actions visible without scrolling (@prep).

## Brand
- Attentive, calm, warm-hearted (never cute). Voice: „jūs“, plain, concrete; no slogans, no exclamation marks.

## Concept (original to this project)
- Care almanac: the clinic follows an animal's whole life; the site is organised around that life line.
- Signature: life-line explorer – one organic drawn line; stages sit on it and open the care for that stage. Service discovery starts from „who is your animal and how old“.
- Hero: light; full-bleed photo (senior shepherd, hands only), very large H1 on its light wall, life line with three stage links across the lower part. Desktop: sub-line + „Registruotis vizitui“ at the right. Phones: no button on the photo – the call bar directly under it carries „Skambinti“ + „Registruotis vizitui“.
- Home: hero → explorer → services index (named representative prices) → urgent block (dark forest, poster-style signs, persimmon phone) → team feature (work photos) → preparation entry. Contacts live in top bar + footer only.
- Clinic page: large consultation photo + short intro → 4 visit steps → team profiles → clinic spaces (text list until interior photos).
- Services: compact head (two-line H1, intro beside it) so sub-nav and the first registration button are in the first screen; diagnostics opens with heading + CTA, its two-photo composition (ultragarsas + tyrimai) follows; surgery and dental use a text-only layout until photos arrive.
- Registry: no dark full-bleed hero, no numbered chapters, no Manrope/Inter/serif pair. Deliberate overlap: cream + forest (brief); sage is the dominant field, cream cooler than past papers.

## Art direction
- Photos: illustrative Pexels photos (pexels.com/license), WebP 480–1600w via scripts/images.mjs; never presented as staff. Temporary layouts instead of placeholders: team = monogram roster/profiles, interiors = text list, surgery/dental = text sections; their home previews use the neutral klinika-1 photo.
- Missing photos (name – ratio – min px): team-1…3 3:4 900×1200 · clinic-reception, clinic-consult 4:5 1000×1250 · clinic-lab, clinic-recovery 3:2 1200×800 · services-surgery, services-dental 3:2 1200×800. Real interiors/portraits only; no examination photos as substitutes.
- Composition: 12-col, left-aligned, asymmetry via bleeding sage field and life line; square corners, 6px radius on controls only.
- Breakpoints: 390 base, 768, 1024, 1440.

## Tokens
| Token | Value | Note |
|---|---|---|
| --cream / --paper | #F3F1E7 / #FBFAF4 | page / raised |
| --sage / --sage-deep | #C7D2BC / #8FA382 | fields, line; sage-deep decorative only (2.4:1) |
| --forest / --forest-2 | #1E3A2F / #4A5E52 | on cream 10.9 / 6.15:1; on sage only --forest (7.9:1) |
| --persimmon | #B4442A | urgent only; white on it 5.5:1 |
| --font-display | Bricolage Grotesque (var opsz, wght) | latin-ext, self-hosted |
| --font-body | Atkinson Hyperlegible Next (var wght) | latin-ext, self-hosted |

## Motion plan (quiet-organic)
| Animation | Purpose | Trigger | Tool | Reduced-motion fallback |
|---|---|---|---|---|
| Life line moves to the stage, then active node expands | explanation (signature) | stage change; once on first view (900ms) | clip-path at stage x, 400ms ease-in-out (retargets); node scale 1.22 after 360ms | static, instant |
| Explorer photo wipes over the previous one | state | animal/stage change | WAAPI clip-path 320ms ease-out, direction follows the line | instant swap |
| Hero photo drifts slower than the page | depth (desktop only) | scroll, hero leaving view | CSS scroll-driven animation (view timeline), translateY 0→7% at scale 1.06 | static; no support = static |
| Large photos open from a slightly cropped frame, once | emphasis (desktop only) | first time in view | IO + WAAPI clip-path inset 7%/5%→0 900ms, img scale 1.08→1 | static (phones too) |
| Explorer: heading/text update immediately; care list settles | state | animal/stage | WAAPI opacity .35→1, 180ms, previous cancelled | none |
| Service photo wipe over the previous photo | feedback | hover/focus, desktop | WAAPI clip-path 240ms; outgoing stays visible underneath; newest stacks on top | instant swap |
| Visit type selection marker slides | state | visit type | CSS transform 180ms; sheet text updates immediately | instant |
| Mobile menu open/close (same transition), FAQ | state | click | CSS opacity/transform + display allow-discrete 200ms | instant |

## Pages
index, paslaugos, skubi-pagalba, kainos, klinika (team + clinic photos), vizitas (preparation), kontaktai (hours, map link, FAQ); privatumas, 404. Built from src/ by scripts/build.mjs (shared header/footer) to root for GitHub Pages.

## Photos still wanted
1 urgent-care photo; interiors ×4, surgery, dental.

## Decisions log
- 2026-12-18 – final corrections: visit type „Kraujo, šlapimo tyrimai, echoskopija ar rentgenas“ (list, sheet, e-mail; 20 min stated for blood/urine only); diagnostics text and CTA moved above its unchanged photo pair, so the sub-nav lands on them; surgery and dental reviewed at 390/1440 and kept text-only: no own photos exist, and the instrument/dental frames already belong to the team.
- 2026-12-18 – registration path: hero CTA (desktop) / relabelled call bar (phones), five service buttons, wizard actions moved above the steps, service context in URL + e-mail, urgent kept separate; services page head compacted. Lighthouse targets 90/95, median of 3 (scripts/lh.mjs). The local server now gzips text like GitHub Pages; the gate waits for a quiet CPU instead of a fixed pause. Home scored 88–89 because latin-ext fonts (ąčęėįšųūž) were not preloaded and text was laid out twice; fixed by preloading them and deferring layout of the lower home sections on phones (content-visibility, forced visible in shot.mjs) → gate median 96 (98/95/96), paslaugos 100.
- 2026-12-06 – ≤400px: soft local cream glow under the hero heading (last line was over dark fur at 360×640); explorer copy grammar pass (puppy lead, sterilisation, senior dog, kitten vaccine, litter box, rabbit check-up).
- 2026-12-06 – audit round: service cards show a named representative procedure (SERVICES.rep: vaccine, blood test, cat castration, dental cleaning, small-pet check) instead of the cheapest row; „čipas“ → „ženklinimas“; copy fixes (Daugumą … atliekame, rabbit fasting wording, after-hours sentence); explorer ends with next steps (prep, prices, call); narrow-phone pill spacing; short desktop screens show more of the dog's face.
- 2026-11-29 – final touches: hero sub-line „Veterinarijos klinika Vilniuje. Profilaktika, tyrimai, operacijos ir dantų priežiūra.“; stage hints shortened (skiepai, čipas / apžiūra kasmet / kas pusmetį) so phone pills are two lines; „Klinikoje“ list sits under its heading in two columns on desktop.
- 2026-11-29 – round 8: every „nuo X €“ names the service it belongs to (cheapest row, from the price list); price rows link to the matching visit preparation (?tipas=) with the duration only where the prep data fits; team photos = hands-only work frames tied to each specialty; services block photo = cat vaccination (shepherd stays only in the hero); phone stage hints wrap instead of shrinking.
- 2026-11-29 – round 7: one colour grade for all photos (scripts/grade.mjs: warmer white balance, softer contrast, cream highlights, sage-lifted shadows; applied once); first screen without duplicates (hero call/status removed – header + top bar carry them; hero animal picker removed – explorer follows); stage pills show what each age brings (skiepai ir čipas / kasmetinė apžiūra / apžiūra kas pusmetį); sub-line on the photo wall on desktop; desktop section padding 7.5rem, section titles up to 4.25rem.
- 2026-11-29 – hero links (Paslaugos/Kainos/Kontaktai) removed entirely (menu covers them); giant footer wordmark replaced by the small logo; footer compact (2-col contacts/hours on phones, inline site links).
- 2026-11-29 – hero v3 (user request): heading + call sit directly on the photo's light wall (no scrim, no fade); phone links are small cream pills; hero height fits heading, links and life line above the call bar.
- 2026-11-29 – round 6: wide hero – H1 + sub-line, full-bleed photo (senior shepherd, hands only) with the life line and stage links across it, picker + call under the photo; desktop-only scroll motion (hero drift, one-time photo reveal on klinika/paslaugos). Replaces the portrait-on-sage hero.
- 2026-11-29 – team photos: illustrative Pexels shots where people are masked or only hands show (named fictional staff must not carry a recognisable real face); disclosure „nuotraukos iliustracinės“. dist.mjs now copies assets referenced via JS template paths (explorer photos were missing live).
- 2026-11-29 – round 5: 9 explorer photos (animal × stage, Pexels, animal-only, warm natural light; rodent senior = guinea pig), wipe follows the line direction; mobile hero links + Kontaktai; mobile explorer photo 16:9; call-bar space moved into the footer. P87 in the gate was noise (TBT from parallel load) – standalone runs P95–96.
- 2026-11-29 – round 4: explorer gets a large animal photo (wipes in on animal change; dog photo never repeats the hero's), line clipped at the stage node (fixes overshoot) and drawn once on first view; urgent band = dark forest block with persimmon phone + dot only; giant static footer wordmark; lighter hero pills; smaller monogram tiles with colour accent.
- 2026-11-29 – life-line motif moved into the hero (static, no entrance animation); urgent and team sections no longer use the ruled-list pattern; desktop hero photo 5:6 so stage links fit in 1440×900.
- 2026-11-29 – refinement round from independent browser audit: motion rework (above), clinic page lead photo, diagnostics composition, temporary layouts replace placeholders, call bar fixed at 360/390, price synonyms, URL-persisted explorer, homepage contact duplication removed, „Siūlų išėmimas“ moved to Konsultacijos so surgery „nuo 90 €“ stays true.
- 2026-11-28 – Pexels selection: 8 of 24 candidates used; rejected B&W, duplicates, mismatched look and identifiable people that would read as fictional staff. Unused converted files in _archive/ (ignored by GitHub Pages/Jekyll).
- 2026-11-28 – 404 uses <base href="/vetora/">: assumes the GitHub repo is named vetora.
