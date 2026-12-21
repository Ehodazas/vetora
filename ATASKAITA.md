# VETORA: galutinė projekto ataskaita

**Būsena:** užbaigta 2026-12-21, versija v2.3. Prie projekto grįžtama tik radus realią klaidą arba pritaikant svetainę tikrai klinikai.
**Svetainė:** https://ehodazas.github.io/vetora/ (demonstracinė, pasiekiama tiesiogine nuoroda, paieškos sistemoms uždaryta `noindex`)

## Kas tai
Demonstracinė išgalvotos Vilniaus veterinarijos klinikos svetainė: 8 puslapiai ir 404, statinis HTML, CSS ir JavaScript be trečiųjų šalių skriptų ir slapukų.

## Funkcijos
- Registracija telefonu arba el. paštu: vizito tipas ir paslauga persikelia į laišką.
- Pasiruošimas vizitui pagal jo tipą, kainų paieška be lietuviškų raidžių, Gyvenimo linija pagal gyvūną ir amžių.
- Darbo laiko indikatorius su Lietuvos šventėmis, atsinaujina kas minutę.
- Skubios pagalbos puslapis, gydytojų profiliai, DUK.

## Galutinė patikra (2026-12-21)
| Sritis | Rezultatas |
|---|---|
| Funkcijų testai | 220 praėjo, 0 klaidų, 26 praleisti (skirti kitam ekrano tipui) |
| Lighthouse, pradžia telefone | P 99, A 100, BP 100, SEO 100 |
| Lighthouse, kiti puslapiai telefone | skubi-pagalba: P 100, A 100, BP 100, SEO 100; paslaugos: P 100, A 100, BP 100, SEO 100; vizitas: P 100, A 100, BP 100, SEO 100; kontaktai: P 99, A 100, BP 100, SEO 100 |
| Klaviatūra, 200–400 % mastelis, „Safari“ variklis | klaidų nerasta (40 klaviatūros ir mastelio, 16 „Safari“ variklio patikrų) |
| Publikuojamos priklausomybės | svetainė jų nenaudoja (`npm audit --omit=dev`: 0) |

P – našumas, A – prieinamumas, BP – geroji praktika. SEO vertinamas be vieno kriterijaus, `is-crawlable`: jis baudžia už sąmoningai naudojamą `noindex`. Kiti SEO kriterijai tikrinami, riba lieka 90. Įskaitant šį kriterijų, įvertis būtų gerokai mažesnis už 90.

## Saugumas
- CSP per `meta`: leidžiami tik pačios svetainės ištekliai, be įterptų skriptų ir stilių. HTTPS privalomas.
- URL parametrai priimami tik iš leidžiamų reikšmių sąrašo.
- Demonstracinis numeris +370 000 00000 negalimas, skambinimo mygtukai atidaro pranešimą.
- „GitHub Pages“ neleidžia siųsti saugumo antraščių (`frame-ancestors`, `nosniff`, `Permissions-Policy`).

## Netikrinta
Tikri telefonai ir ekrano skaitytuvai. Lighthouse matuotas vietinėje kopijoje, ne viešu adresu.

## Prieš naudojant tikrai klinikai
1. Pakeisti [DEMO] duomenis: kontaktus, kainas, darbo laiką, gydytojus ir jų nuotraukas.
2. `js/data.js` įrašyti tikrą numerį ir `phoneHref: 'tel:+370…'`: pranešimas vietoj skambučio išnyks savaime.
3. `src/layout.html` pašalinti `noindex` ir `format-detection`, `qa.config.json` – `lighthouseSkipAudits`.
4. Pašalinti demonstracinius užrašus ir testą „demo: no page can start a call…“.
5. Apsvarstyti internetinę registraciją, tikrus atsiliepimus ir prieglobą su saugumo antraštėmis.
