// VETORA content data. Shared by the browser (ES module) and scripts/build.mjs (static prerender).
// [DEMO] Clinic facts, hours, prices and contacts are fictional (demo site).

export const CLINIC = {
  name: 'VETORA',
  // [DEMO] Nobody can be reached by accident: no Lithuanian number starts with 0 after +370, and call links open a notice
  // instead of the dialler. A real clinic sets its number and phoneHref 'tel:+370…'; the notice then disappears by itself.
  phone: '+370 000 00000',
  phoneHref: '#demo-skambutis',
  email: 'registratura@vetora.example', // [DEMO] reserved .example domain
  address: 'Pavyzdinė g. 12, Vilnius', // [DEMO]
  mapHref: 'https://www.openstreetmap.org/search?query=Vilnius', // [DEMO] address is fictional
};

// [DEMO] Opening hours. 0 = Sunday … 6 = Saturday. Times in Europe/Vilnius.
export const HOURS = [
  { day: 1, label: 'Pirmadienis', open: '08:00', close: '20:00' },
  { day: 2, label: 'Antradienis', open: '08:00', close: '20:00' },
  { day: 3, label: 'Trečiadienis', open: '08:00', close: '20:00' },
  { day: 4, label: 'Ketvirtadienis', open: '08:00', close: '20:00' },
  { day: 5, label: 'Penktadienis', open: '08:00', close: '20:00' },
  { day: 6, label: 'Šeštadienis', open: '09:00', close: '15:00' },
  { day: 0, label: 'Sekmadienis', open: null, close: null },
];

// Exceptions to the weekly hours. Edit here only: the status, the hours table and the holiday notice follow.
//   date: 'MM-DD'       every year            easter: 0 | 1    Easter Sunday | Monday, computed for each year
//   date: 'YYYY-MM-DD'  that day only; wins over the yearly entry
//   no times = closed;  close: 'HH:MM' = closes earlier than usual;  open + close = these hours, even on a day off
// Public holidays of Lithuania (Labour Code, Art. 123; Mother's and Father's Day are Sundays, already closed). [DEMO] closing on them is this clinic's rule.
export const HOURS_EXCEPTIONS = [
  { date: '01-01', label: 'Naujieji metai' },
  { date: '02-16', label: 'Vasario 16-oji' },
  { date: '03-11', label: 'Kovo 11-oji' },
  { easter: 0, label: 'Velykos' },
  { easter: 1, label: 'Velykos' },
  { date: '05-01', label: 'Gegužės 1-oji' },
  { date: '06-24', label: 'Joninės' },
  { date: '07-06', label: 'Liepos 6-oji' },
  { date: '08-15', label: 'Žolinė' },
  { date: '11-01', label: 'Visų šventųjų diena' },
  { date: '11-02', label: 'Vėlinės' },
  { date: '12-24', label: 'Kūčios' },
  { date: '12-25', label: 'Kalėdos' },
  { date: '12-26', label: 'Kalėdos' },
  { date: '12-31', label: 'Naujųjų metų išvakarės', close: '15:00' }, // [DEMO] shorter day
];

// Life-line explorer. General preventive guidance (WSAVA 2024 vaccination guidelines,
// AAHA canine and AAHA/AAFP feline life stage guidelines, RWAF for rabbits). No symptoms, no diagnosis.
export const ANIMALS = [
  { id: 'suo', label: 'Šuo' },
  { id: 'kate', label: 'Katė' },
  { id: 'triusis', label: 'Triušis ar graužikas' },
];
export const STAGES = [
  { id: 'jauniklis', label: 'Jauniklis' },
  { id: 'suauges', label: 'Suaugęs' },
  { id: 'senjoras', label: 'Senjoras' },
];

export const CARE = {
  suo: {
    jauniklis: {
      age: 'Iki 1 metų',
      lead: 'Per pirmuosius vizitus šuniukas susipažįsta su klinika ir pamažu pripranta prie apžiūrų.',
      items: [
        { t: 'Vakcinacijos kursas', d: 'Pradedamas nuo 6–8 savaičių, kartojamas kas 2–4 savaites, kol šuniukui sukaks 16 savaičių ar daugiau. Tikslų planą sudarome per pirmą vizitą.', s: 'profilaktika' },
        { t: 'Ženklinimas ir registracija', d: 'Mikroschema ir įrašas augintinių registre Lietuvoje privalomi šunims, katėms ir šeškams.', s: 'profilaktika' },
        { t: 'Parazitų prevencija', d: 'Kirmėlių, erkių ir blusų prevencijos planas pagal amžių, svorį ir gyvenimo būdą.', s: 'profilaktika' },
        { t: 'Sterilizacijos aptarimas', d: 'Ar verta sterilizuoti ir kada – aptariame individualiai, atsižvelgdami į veislę ir dydį.', s: 'chirurgija' },
      ],
    },
    suauges: {
      age: 'Maždaug 1–7 metai',
      lead: 'Suaugęs šuo dažnai atrodo sveikas, todėl kasmetinė apžiūra leidžia anksti pastebėti pokyčius.',
      items: [
        { t: 'Kasmetinė sveikatos apžiūra', d: 'Patikriname širdį, odą, ausis, akis ir sąnarius, palyginame svorį su praėjusiais metais.', s: 'profilaktika' },
        { t: 'Vakcinų pakartojimas', d: 'Pagal individualų planą: dalis vakcinų kartojama kasmet, kitos – rečiau. Pasiutligės vakcinacija – pagal teisės aktų reikalavimus ir kelionių planus.', s: 'profilaktika' },
        { t: 'Dantų patikra', d: 'Apnašos ir dantenų būklė įvertinamos per kiekvieną apžiūrą; prireikus planuojamas dantų valymas.', s: 'odontologija' },
        { t: 'Svoris ir mityba', d: 'Antsvoris trumpina gyvenimą, todėl kartu parenkame tinkamą racioną.', s: 'profilaktika' },
      ],
    },
    senjoras: {
      age: 'Nuo maždaug 7 metų, didelių veislių – anksčiau',
      lead: 'Vyresniam šuniui apžiūros reikia dažniau: daugelį amžiaus pokyčių galima palengvinti, jei jie pastebimi laiku.',
      items: [
        { t: 'Apžiūra kas 6 mėnesius', d: 'Du vizitai per metus leidžia palyginti svorį, judrumą ir elgesį.', s: 'profilaktika' },
        { t: 'Kraujo ir šlapimo tyrimai', d: 'Profilaktiniai tyrimai parodo inkstų, kepenų ir kitų organų būklę.', s: 'diagnostika' },
        { t: 'Judėjimas ir sąnariai', d: 'Aptariame, kaip palengvinti kasdienį judėjimą namuose ir pasivaikščiojimuose.', s: 'profilaktika' },
        { t: 'Dantys ir burna', d: 'Vyresniems šunims dantų priežiūra ypač svarbi ėdimui ir savijautai.', s: 'odontologija' },
      ],
    },
  },
  kate: {
    jauniklis: {
      age: 'Iki 1 metų',
      lead: 'Kačiukas greitai auga, o ramus pirmasis vizitas padeda jam vėliau lengviau priimti apžiūras.',
      items: [
        { t: 'Vakcinacijos kursas', d: 'Pradedamas nuo 6–8 savaičių ir kartojamas kas 2–4 savaites, kol kačiukui sukaks 16 savaičių ar daugiau.', s: 'profilaktika' },
        { t: 'Ženklinimas ir registracija', d: 'Mikroschema ir registracija privalomos ir katėms, net jei jos gyvena tik namuose.', s: 'profilaktika' },
        { t: 'Parazitų prevencija', d: 'Planas priklauso nuo to, ar katė išeina į lauką.', s: 'profilaktika' },
        { t: 'Sterilizacija', d: 'Aptariame tinkamą laiką ir tai, kaip pasiruošti operacijai.', s: 'chirurgija' },
      ],
    },
    suauges: {
      age: 'Maždaug 1–10 metų',
      lead: 'Katės ilgai slepia negalavimus, todėl kasmetinė apžiūra yra paprasčiausias būdas pastebėti pokyčius.',
      items: [
        { t: 'Kasmetinė sveikatos apžiūra', d: 'Svoris, kailis, dantys, širdis ir elgesio pokyčiai.', s: 'profilaktika' },
        { t: 'Vakcinos pagal gyvenimo būdą', d: 'Namų ir lauko katėms planas skiriasi – sudarome individualiai.', s: 'profilaktika' },
        { t: 'Dantų priežiūra', d: 'Dantų ligos katėms dažnos ir ilgai nepastebimos namuose.', s: 'odontologija' },
        { t: 'Svoris ir mityba', d: 'Sterilizuotoms katėms dažnai reikia kitokio raciono.', s: 'profilaktika' },
      ],
    },
    senjoras: {
      age: 'Nuo maždaug 10 metų',
      lead: 'Vyresnėms katėms rekomenduojamos dažnesnės apžiūros ir profilaktiniai tyrimai.',
      items: [
        { t: 'Apžiūra kas 6 mėnesius', d: 'Svorio ir apetito pokyčius lengviau pastebėti, kai turime ką palyginti.', s: 'profilaktika' },
        { t: 'Kraujospūdis ir tyrimai', d: 'Kraujospūdžio matavimas, kraujo ir šlapimo tyrimai – inkstų ir skydliaukės būklei įvertinti.', s: 'diagnostika' },
        { t: 'Dantys ir burna', d: 'Skausmingi dantys gali būti priežastis, kodėl katė ėda mažiau.', s: 'odontologija' },
        { t: 'Patogumas namuose', d: 'Žemesnio krašto kraiko dėžutė, šiltos vietos ir lengvai pasiekiamas vanduo.', s: 'profilaktika' },
      ],
    },
  },
  triusis: {
    jauniklis: {
      age: 'Pirmieji mėnesiai',
      lead: 'Triušiams ir graužikams nuo pat pradžių svarbiausia tinkama mityba ir laikymo sąlygos.',
      items: [
        { t: 'Pirmoji apžiūra', d: 'Įvertiname dantis, kailį, svorį ir aptariame laikymo sąlygas.', s: 'mazieji' },
        { t: 'Triušių vakcinacija', d: 'Nuo miksomatozės ir hemoraginės ligos (RHD1 ir RHD2). Graužikams vakcinų nereikia.', s: 'mazieji' },
        { t: 'Mityba', d: 'Šienas turi sudaryti didžiąją raciono dalį – nuo jo priklauso dantys ir virškinimas.', s: 'mazieji' },
        { t: 'Sterilizacijos aptarimas', d: 'Triušiams sterilizacija dažnai rekomenduojama; laiką aptariame individualiai.', s: 'chirurgija' },
      ],
    },
    suauges: {
      age: 'Suaugęs gyvūnas',
      lead: 'Triušių ir graužikų dantys auga visą gyvenimą, todėl reguliari patikra yra pagrindinė profilaktika.',
      items: [
        { t: 'Kasmetinė apžiūra', d: 'Triušius per šią apžiūrą kartu ir vakcinuojame pagal planą.', s: 'mazieji' },
        { t: 'Dantų patikra', d: 'Netaisyklingai dylantys dantys – dažna triušių ir graužikų problema.', s: 'odontologija' },
        { t: 'Nagai ir kailis', d: 'Nagų trumpinimas ir kailio priežiūra, ypač ilgaplaukiams.', s: 'mazieji' },
        { t: 'Svoris', d: 'Mažiems gyvūnams net nedidelis svorio pokytis yra svarbus ženklas.', s: 'mazieji' },
      ],
    },
    senjoras: {
      age: 'Vyresnio amžiaus gyvūnas',
      lead: 'Vyresniems triušiams ir graužikams apžiūros reikia dažniau, nes pokyčiai vyksta greitai.',
      items: [
        { t: 'Dažnesnės apžiūros', d: 'Kas 6 mėnesius arba dažniau, jei gydytojas rekomenduoja.', s: 'mazieji' },
        { t: 'Dantys ir ėdimas', d: 'Stebime, ar gyvūnas ėda pakankamai šieno ir ar dantys dyla tolygiai.', s: 'odontologija' },
        { t: 'Judėjimas', d: 'Žemesni įėjimai, minkštas pagrindas ir patogi aplinka narvelyje ar aptvare.', s: 'mazieji' },
        { t: 'Svorio stebėjimas', d: 'Svėrimas namuose kartą per savaitę padeda laiku pastebėti pokyčius.', s: 'mazieji' },
      ],
    },
  },
};

// visit = PREP type the service registers for; cta = its registration button.
export const SERVICES = [
  { id: 'profilaktika', visit: 'apziura', cta: 'Registruotis apžiūrai', name: 'Profilaktika ir vakcinacija', rep: 'Pasiutligės vakcina', short: 'Apžiūros, vakcinos, ženklinimas, parazitų prevencija', photo: 'kates-apziura', match: p => p.k === 'profilaktika' },
  { id: 'diagnostika', visit: 'tyrimai', cta: 'Registruotis tyrimams', name: 'Diagnostika', rep: 'Bendras kraujo tyrimas', short: 'Kraujo ir šlapimo tyrimai, echoskopija, rentgenas', photo: 'echoskopija', match: p => p.k === 'diagnostika' },
  { id: 'chirurgija', visit: 'operacija', cta: 'Registruotis dėl operacijos', name: 'Chirurgija', rep: 'Katino kastracija', short: 'Sterilizacija ir kastracija, minkštųjų audinių operacijos', photo: 'operacine',
    match: p => p.k === 'chirurgija' },
  { id: 'odontologija', visit: 'dantys', cta: 'Registruotis dantų priežiūrai', name: 'Dantų priežiūra', rep: 'Dantų valymas ultragarsu (su anestezija)', short: 'Burnos apžiūra, dantų valymas ultragarsu, šalinimas', photo: 'dantu-apziura',
    match: p => p.k === 'odontologija' },
  { id: 'mazieji', visit: 'apziura', cta: 'Registruotis su triušiu ar graužiku', name: 'Triušiai ir graužikai', rep: 'Triušio ar graužiko apžiūra', short: 'Apžiūros, vakcinacija, dantų trumpinimas', photo: 'triusio-patikra', match: p => /triuš|graužik/i.test(p.n) },
];

// [DEMO] All prices fictional. Category ids match SERVICES where possible.
export const PRICE_CATEGORIES = [
  { id: 'konsultacijos', label: 'Konsultacijos' },
  { id: 'profilaktika', label: 'Profilaktika' },
  { id: 'diagnostika', label: 'Diagnostika' },
  { id: 'chirurgija', label: 'Chirurgija' },
  { id: 'odontologija', label: 'Dantų priežiūra' },
];
export const PRICES = [
  { k: 'konsultacijos', n: 'Gydytojo konsultacija ir apžiūra', p: '35 €', prep: 'apziura' },
  { k: 'konsultacijos', n: 'Pakartotinė apžiūra (per 14 dienų)', p: '20 €', prep: 'kontrole' },
  { k: 'konsultacijos', n: 'Triušio ar graužiko apžiūra', p: '30 €', prep: 'apziura' },
  { k: 'konsultacijos', n: 'Mitybos konsultacija', p: '30 €' },
  { k: 'konsultacijos', n: 'Siūlų išėmimas po operacijos', p: '10 €', prep: 'kontrole' },
  { k: 'profilaktika', n: 'Šuns vakcinacija (kompleksinė vakcina)', p: 'nuo 40 €', prep: 'apziura' },
  { k: 'profilaktika', n: 'Katės vakcinacija', p: 'nuo 38 €', prep: 'apziura' },
  { k: 'profilaktika', n: 'Pasiutligės vakcina', p: '25 €', prep: 'apziura' },
  { k: 'profilaktika', n: 'Triušio vakcinacija (miksomatozė, RHD1/RHD2)', p: '35 €', prep: 'apziura' },
  { k: 'profilaktika', n: 'Ženklinimas mikroschema ir registracija', p: '30 €' },
  { k: 'profilaktika', n: 'Augintinio pasas', p: '15 €' },
  { k: 'profilaktika', n: 'Nagų kirpimas', p: '10 €' },
  { k: 'diagnostika', n: 'Bendras kraujo tyrimas', p: '25 €', prep: 'tyrimai' },
  { k: 'diagnostika', n: 'Biocheminis kraujo tyrimas', p: 'nuo 40 €', prep: 'tyrimai' },
  { k: 'diagnostika', n: 'Šlapimo tyrimas', p: '20 €', prep: 'tyrimai' },
  { k: 'diagnostika', n: 'Pilvo echoskopija', p: '55 €' },
  { k: 'diagnostika', n: 'Rentgeno nuotrauka', p: 'nuo 45 €' },
  { k: 'diagnostika', n: 'Kraujospūdžio matavimas', p: '15 €' },
  { k: 'chirurgija', n: 'Katino kastracija', p: '90 €', prep: 'operacija' },
  { k: 'chirurgija', n: 'Katės sterilizacija', p: '140 €', prep: 'operacija' },
  { k: 'chirurgija', n: 'Šuns kastracija', p: 'nuo 160 €', prep: 'operacija' },
  { k: 'chirurgija', n: 'Kalės sterilizacija', p: 'nuo 220 €', prep: 'operacija' },
  { k: 'chirurgija', n: 'Triušio kastracija', p: '95 €', prep: 'operacija' },
  { k: 'odontologija', n: 'Dantų valymas ultragarsu (su anestezija)', p: 'nuo 120 €', prep: 'dantys' },
  { k: 'odontologija', n: 'Danties šalinimas', p: 'nuo 20 €', prep: 'dantys' },
  { k: 'odontologija', n: 'Triušio ar graužiko dantų trumpinimas', p: 'nuo 35 €' },
];

// Visit preparation. General guidance; anaesthesia preparation is always individual
// (AAHA 2020 Anesthesia and Monitoring Guidelines; RWAF: rabbits are not fasted).
export const PREP = [
  {
    id: 'apziura', label: 'Profilaktinė apžiūra ar vakcinacija', duration: 'Apie 30 minučių',
    steps: [
      'Pasiimkite augintinio pasą ar ankstesnių vizitų dokumentus.',
      'Užsirašykite, kokius vaistus ar papildus augintinis vartoja.',
      'Užsirašykite klausimus ir tai, ką pastebėjote namuose: apetito, elgesio, tuštinimosi pokyčius.',
      'Katę, triušį ar graužiką atvežkite uždaroje transportavimo dėžėje, šunį – su pavadžiu.',
      'Kelias dienas prieš vizitą palikite dėžę atvirą namuose, kad gyvūnas prie jos priprastų.',
    ],
  },
  {
    id: 'operacija', label: 'Operacija ar procedūra su anestezija', duration: 'Atvežimo ir atsiėmimo laiką suderiname iš anksto',
    steps: [
      'Kada paskutinį kartą maitinti ir girdyti, pasakys gydytojas: tai priklauso nuo gyvūno rūšies, amžiaus ir sveikatos.',
      'Triušių ir graužikų prieš operaciją paprastai nemarinama badu – neatimkite ėdalo, jei gydytojas nenurodė kitaip.',
      'Paklauskite, ar operacijos rytą duoti įprastus vaistus.',
      'Namuose paruoškite ramią, šiltą vietą poilsiui po operacijos.',
      'Pasiimkite telefoną, kuriuo galėsime jums paskambinti, kai augintinis pabus.',
    ],
  },
  {
    id: 'dantys', label: 'Dantų valymas ar šalinimas', duration: 'Dažniausiai pusė dienos klinikoje',
    steps: [
      'Dantų valymas atliekamas su anestezija, todėl ruoškitės kaip operacijai: maitinimo laiką nurodys gydytojas.',
      'Užsirašykite, ką pastebėjote: ar gyvūnas ėda vienoje burnos pusėje, ar sunkiau kramto.',
      'Po procedūros kelias dienas gali reikėti minkštesnio ėdalo – aptarsime atsiimant.',
    ],
  },
  {
    id: 'tyrimai', label: 'Kraujo, šlapimo tyrimai, echoskopija ar rentgenas', duration: 'Kraujo ar šlapimo tyrimams – apie 20 minučių; kitų tyrimų trukmę pasakysime registruodami',
    rowDuration: 'Apie 20 minučių', // price rows linked here are blood and urine tests only
    steps: [
      'Paklauskite registratūroje, ar prieš tyrimą gyvūnas turi būti nevalgęs: kai kuriems tyrimams tai svarbu, kitiems – ne.',
      'Šlapimo mėginį surinkite į švarų indelį; kaip tai padaryti, paaiškinsime telefonu.',
      'Pasiimkite ankstesnių tyrimų rezultatus, jei jų turite.',
    ],
  },
  {
    id: 'kontrole', label: 'Pakartotinis vizitas ar apžiūra po operacijos', duration: 'Apie 15–20 minučių',
    steps: [
      'Pasiimkite išrašą ir likusius vaistus.',
      'Užsirašykite, kaip gyvūnas ėda, geria ir juda po gydymo.',
      'Jei žaizda pasikeitė, nufotografuokite ją – bus lengviau palyginti.',
    ],
  },
  { id: 'skubu', label: 'Skubi situacija', urgent: true, duration: '', steps: [] },
];

// Lowest listed price for a service = the advertised "nuo" price (kept in sync with the price list).
export const priceValue = p => Number(p.p.replace(/[^\d,]/g, '').replace(',', '.'));
// The price row that represents a service on cards (e.g. a vaccine for prevention, not nail trimming).
export const repRow = id => PRICES.find(p => p.n === SERVICES.find(s => s.id === id).rep);
export const priceFrom = id => Math.min(...PRICES.filter(SERVICES.find(s => s.id === id).match).map(priceValue));

// Price search: normalised (no diacritics) stems → extra terms to look for. "k:<cat>" matches a whole category.
export const PRICE_SYNONYMS = {
  skiep: ['vakcin'], vakcin: ['vakcin'], cip: ['mikroschem'], zenklin: ['mikroschem'],
  kastr: ['kastracij', 'sterilizacij'], steril: ['sterilizacij', 'kastracij'],
  krauj: ['krauj'], kraujosp: ['kraujosp'], slapim: ['slapim'], tyrim: ['tyrim', 'k:diagnostika'], analiz: ['tyrim'],
  echo: ['echoskopij'], ultragars: ['echoskopij', 'ultragars'], persviet: ['rentgen'], rentg: ['rentgen'],
  operac: ['k:chirurgija'], chirurg: ['k:chirurgija'], dant: ['dant'], nag: ['nag'],
  vizit: ['konsultacij', 'apziur'], apziur: ['apziur', 'konsultacij'], patikr: ['apziur'],
  triu: ['triusi'], grauz: ['grauzik'], jur: ['grauzik'], ziurken: ['grauzik'], sinsil: ['grauzik'],
  pasiut: ['pasiutlig'], siul: ['siul'], kate: ['kat'], kac: ['kat'], sun: ['sun'], kiaul: ['grauzik'],
};
