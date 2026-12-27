const da = {
  countries: {
    MY: 'Malaysia',
    SG: 'Singapore',
    ID: 'Indonesien',
    PH: 'Filippinerne',
    TH: 'Thailand',
    VN: 'Vietnam',
    BN: 'Brunei',
    IN: 'Indien',
    HK: 'Hongkong',
    TW: 'Taiwan',
    CN: 'Kina',
    JP: 'Japan',
    KR: 'Sydkorea',
    AU: 'Australien',
    NZ: 'New Zealand',
    GB: 'Storbritannien',
    IE: 'Irland',
    US: 'USA',
    CA: 'Canada',
    DE: 'Tyskland',
    FR: 'Frankrig',
    NL: 'Nederlandene',
    ES: 'Spanien',
    IT: 'Italien',
    PT: 'Portugal',
    PL: 'Polen',
    SE: 'Sverige',
    NO: 'Norge',
    DK: 'Danmark',
    TR: 'Tyrkiet',
    UA: 'Ukraine',
    AE: 'De Forenede Arabiske Emirater',
    SA: 'Saudi-Arabien',
    BR: 'Brasilien',
    MX: 'Mexico',
  },
  year_hint: 'Indkomst fra {{start}} til {{end}}',
  estimated: 'Anslået',
  apart: 'Beskattes for sig',
  nothing_title: '{{country}} har ingen personlig indkomstskat',
  nothing_body: 'Der er intet at fradrage eller indberette.',
  non_resident:
    'Ikke-bosiddende betaler skat efter andre regler, for det meste uden disse fradrag, så der er intet at følge.',
  withheld: 'Indeholdt skat ({{withheld}})',
  paid_yourself: 'Skat, du selv har betalt',
  bank_tax: 'Skat, en bank har indeholdt, eller som du har betalt',
  income_hint:
    'Fra dit {{document}}: »{{salary}}« er din løn, »{{withheld}}« den skat, der er trukket af den.',
  prefilled:
    'Udfyldt ud fra {{count}} lønposter i {{year}}. Ret det til »{{salary}}« på dit {{document}}, din løn før skat.',
  add_paid: 'Tilføj den skat, der er trukket af din løn, for at se din tilbagebetaling.',
  statement_hint: 'Ingen kvittering nødvendig. Brug dit {{document}} eller årsopgørelse.',
  other_income:
    'Renter, udbytte, royalties og anden indkomst, der står på din selvangivelse sammen med din løn.',
  other_income_apart:
    'Royalties, indkomst fra udlandet og alt andet, der beskattes sammen med din løn. Udelad renter og udbytte: de beskattes for sig.',
  deductions: 'Fradrag',
  credits: 'Skattenedslag',
  gives_income: '{{amount}} af din indkomst',
  gives_tax: '{{amount}} af din skat',
  amount_placeholder: 'f.eks. årsopgørelse',
  disclaimer:
    'Kun overslag, efter {{authority}}s regler som offentliggjort. Tax Relief indberetter ikke for dig og erstatter ikke rådgivning.',
  summary_other: 'Erhverv og udlejning',
  summary_footer: 'Overslag fra Money2Time. Tjek det mod dit {{document}} og dine årsopgørelser.',
  hk_provisional: 'Foreløbig skat, der allerede er betalt',
  hk_other_income:
    'En pension og anden indkomst, der beskattes som din løn. Renter, udbytte og aktiegevinster beskattes ikke: udelad dem.',
  tw_other_income:
    'Den beskattede del af en pension og anden indkomst på din selvangivelse, også din ægtefælles. Af honorarer for skrivning og foredrag tæller 70 % af det, der er over 180.000 NT$. Renter og udbytte har hver sin række.',
  de_other_income:
    'Den beskattede del af en pension (Besteuerungsanteil) minus 102 €, royalties og indkomst fra udlandet. Udelad renter og udbytte: de beskattes for sig.',
  kr_other_income:
    'En offentlig pension efter dens eget fradrag (연금소득공제), royalties og anden indkomst, der beskattes sammen med din løn. Udelad renter og udbytte: de beskattes for sig.',
  th_other_income:
    'Royalties, indkomst fra udlandet og alt andet, der beskattes sammen med din løn. En pension hører under løn. Udelad renter og udbytte: de beskattes for sig.',
  pensions_income:
    'Pensioner, indkomst fra udlandet og alt andet, der beskattes sammen med din løn. Udelad renter og udbytte: de beskattes for sig.',
  pt_other_income: 'Pensioner. Udelad renter og udbytte: de beskattes for sig.',
  pension_free_income:
    'Indkomst fra udlandet og alt andet, der beskattes sammen med din løn. Udelad en folkepension, som ikke beskattes, samt renter og udbytte, som beskattes for sig.',
  tr_other_income:
    'Indkomst fra udlandet og alt andet, der beskattes sammen med din løn, og halvdelen af dit udbytte, når den halvdel er over en årlig grænse (400.000 ₺ i 2026). Udelad en statslig pension, som ikke beskattes, og renter, som beskattes for sig.',
  ua_income_abroad:
    'Indkomst fra udlandet og alt andet, der beskattes sammen med din løn, og som skal oplyses senest den 30. april. Udelad en statslig pension, som ikke beskattes, samt renter og udbytte, som beskattes for sig.',
  payment_dates: 'Hvis du betaler skat i rater',
  other_dates: 'Andre datoer',
  vn_rent_return: 'Selvangivelse for udlejning (01/BĐS)',
  vn_employer: 'Din arbejdsgiver afregner for dig',
  vn_business_return: 'Selvangivelse for erhverv (02/CNKD-TNCN-QTT)',
  cn_business_return: 'Selvangivelse for en virksomhed (经营所得 B表)',
  gb_register: 'Giv HMRC besked, hvis du ikke indberettede sidste år',
  instalment: 'Rate {{n}} af {{count}}',
  interim: 'Acontobetaling',
  th_half_year: 'Halvårlig selvangivelse (ภ.ง.ด.94)',
  gb_other_income:
    "Skattepligtige pensioner, ydelser og anden indkomst på din selvangivelse. Renter og udbytte har hver sin række. Udelad ISA'er.",
  ie_other_income:
    'Indkomst fra udlandet og anden indkomst på din selvangivelse. En pension fra et job hører under løn, og folkepensionen har sit eget spørgsmål. Udelad indskudsrenter: DIRT på dem er endelig.',
  us_other_income:
    'Pensioner, den skattepligtige del af Social Security, dagpenge og anden indkomst på din selvangivelse. Renter og udbytte har hver sin række.',
  us_estimated: 'Anslået skat, du har betalt',
  au_other_income:
    'Renter, udbytte med deres frankeringsnedslag, skattepligtige pensioner og ydelser samt den beskattede del af kapitalgevinster.',
  ca_other_income:
    'Renter, pensioner, halvdelen af dine kapitalgevinster og udbytte til det skattepligtige beløb på dine oplysningsskemaer.',
  fr_other_income:
    'Pensioner og underholdsbidrag, du har modtaget. De ti procent for pensioner trækkes fra af sig selv. Udelad renter og udbytte: de beskattes for sig.',
  nl_other_income:
    'Folkepension og andre pensioner, ydelser og underholdsbidrag fra din partner, som du har modtaget; sundhedsbidraget af underholdsbidraget tæller ikke med her. Udelad opsparing og investeringer: de beskattes for sig, i boks 3.',
  es_other_income:
    'Anden indkomst på den almindelige skala, med lejeværdien af en andenbolig. En pension eller dagpenge hører under løn. Renter og udbytte har hver sin række.',
  id_other_income:
    'Royalties, udlejning af køretøjer, indkomst fra udlandet og anden indkomst på din selvangivelse. Udelad det, der er omfattet af endelig skat, som bankrenter og udbytte.',
  ph_other_income:
    'Anden indkomst på din selvangivelse. Udelad bankrenter og udbytte: skatten af dem er endelig.',
  se_other_income:
    'Pensioner og anden arbejdsindkomst på din selvangivelse. Sygedagpenge og forældreorlovsydelse har et spørgsmål for sig, renter og udbytte en række.',
  no_other_income:
    'Pensioner fra Nav eller en arbejdsgiver. Handicapydelse og AAP hører under løn. Renter og udbytte har hver sin række. Formueskat beregnes ikke her.',
  dk_other_income:
    'Pensioner, ydelser, SU og anden indkomst uden AM-bidrag. Renter, udbytte og gevinster har hver sin række.',
  br_other_income:
    'Pensioner og anden skattepligtig indkomst, ikke den 13. løn, overskudsdeling eller udbytte: de beskattes for sig. Over 600.000 R$ om året med udbytte kan der skulle betales en mindsteskat, som ikke beregnes her.',
  mx_other_income:
    'Reelle renter fra din banks årsopgørelse og anden indkomst på din selvangivelse. En pension tæller kun over 15 UMA om dagen, ca. 53.500 $ om måneden. Udbytte har en række for sig.',
  in_other_income:
    'Renter, udbytte og en familiepension minus en tredjedel af den, op til 25.000 ₹ (15.000 ₹ i den gamle ordning). En pension fra din arbejdsgiver hører under løn. Udelad kapitalgevinster, lotterigevinster og krypto.',
  cn_other_income:
    'Den beskattede del af forfatterhonorarer (56 %) og royalties (80 %). Har du kun valgt »Udlejning«, så vælg også »Erhverv eller freelance« med »Honorarer for tjenesteydelser«: først da tæller dine fradrag. Udelad renter og udbytte: de beskattes ved kilden.',
  nz_other_income:
    'NZ Super, renter, udbytte med deres imputationsnedslag og honorar som selvstændig. Udelad PIE- og KiwiSaver-indkomst: den beskattes for sig.',
  jp_other_income:
    'Offentlige pensioner efter deres eget fradrag (公的年金等控除) og minus yderligere 100.000 ¥, hvis du også har løn, samt royalties og anden indkomst, beskattet sammen med din løn. Udelad renter og udbytte: de beskattes for sig.',
  section: {
    donations: 'Gaver',
  },
  section_note: {
    donations: 'Gem den officielle kvittering for hver gave.',
  },
  rules: {
    off_income: 'Trækkes fra din indkomst før skat.',
    part_off_income: '{{percent}} af det trækkes fra din indkomst før skat.',
    scale_off_income: 'Trækkes fra din indkomst før skat, efter en officiel skala.',
    off_tax: 'Trækkes direkte fra din skat.',
    no_cash: 'Tæller kun, når det er betalt med kort eller overførsel.',
    part_off_tax: '{{percent}} af det trækkes fra din skat.',
    scale_off_tax: 'Trækkes fra din skat, efter en officiel skala.',
    per_day: '{{amount}} for hver dag.',
    per_hour: '{{amount}} for hver time.',
    per_km: '{{amount}} for hver kilometer.',
    per_mile: '{{amount}} for hver mile.',
    refundable: 'Udbetales, selv når du ikke skylder skat.',
    above: 'Kun den del over {{amount}} tæller.',
    above_share: 'Kun den del over {{percent}} af din indkomst tæller.',
    above_lower:
      'Kun den del over {{amount}}, eller {{percent}} af din indkomst, hvis det er mindre, tæller.',
    above_formula: 'Kun den del over en grænse, der afhænger af din indkomst, tæller.',
    up_to_share: 'Op til {{percent}} af din indkomst.',
    follows_income: 'Grænsen følger din indkomst.',
    shares: 'Deler én grænse med {{name}}.',
    each_child: 'Hvert barn har sin egen grænse, så udelad det, der går over den.',
    each_person: 'Hver person har sin egen grænse, så udelad det, der går over den.',
    beats: 'Hjælper, når den slags udgifter tilsammen overstiger de {{amount}}, du får alligevel.',
    estimated: 'Anslået ud fra din løn, indtil du tilføjer det rigtige tal.',
    both: 'Læg dit og din ægtefælles beløb sammen.',
    group: 'Disse deler én grænse på {{cap}}.',
    on_return: 'På din selvangivelse: {{name}}',
    cn_repairs: 'Trækkes fra huslejen, før den beskattes.',
    gb_pension:
      'Din udbyder får basissatsen og lægger den selv til. Det, du betaler ud over den sats, kommer tilbage her.',
    gb_gift_aid:
      'Velgørenhedsorganisationen får basissatsen og lægger den selv til. Det, du betaler ud over den sats, kommer tilbage her.',
    ca_credit: 'Trækkes fra din skat til de laveste satser for stat og provins.',
    fr_real_costs: 'Tæller i stedet for de ti procent, der trækkes fra din løn, når det er mere.',
    pt_union: 'Trækkes fra din indkomst to gange.',
    pt_self_social:
      'Trækkes fra din erhvervsindkomst, for den del der er over en tiendedel af dine indtægter.',
    se_on_invoice:
      'Allerede trukket fra fakturaen, så det ændrer ikke din tilbagebetaling. Den årlige grænse tæller stadig.',
    dk_local:
      'Trækkes fra din indkomst til kommuneskat og kirkeskat, så det er værd omkring en fjerdedel af beløbet.',
    dk_interest:
      'Trækkes fra din indkomst til kommuneskat og kirkeskat, med et lille ekstra nedslag op til en årlig grænse.',
    ph_payroll: 'Din arbejdsgiver har allerede holdt det ude af din skattepligtige løn.',
    br_full_tax:
      'Trækkes fra din skat i den fulde model, når dine fradrag tilsammen overstiger det faste afslag på tyve procent.',
    br_full:
      'Tæller i den fulde model, når dine fradrag tilsammen overstiger det faste afslag på tyve procent.',
    in_old: 'Tæller kun i den gamle ordning. Den billigste af de to ordninger bruges.',
    in_rent:
      'Tæller kun i den gamle ordning, for den husleje der er over en tiendedel af din løn, op til en grænse.',
    de_riester:
      'Trækkes fra din indkomst, når det sparer mere end statens tilskud, som så tages tilbage.',
  },
  extras: {
    surcharge: 'Tillæg',
    local: 'Kommuneskat',
    church: 'Kirkeskat',
    social: 'Sociale bidrag',
    hk_property: 'Ejendomsskat',
    hk_profits: 'Overskudsskat',
    business_tax: 'Skat af dit erhverv',
    rental_tax: 'Skat af din udlejning',
    jp_surtax: 'Genopbygningstillæg',
    tw_dividends: 'Skat af udbytte på 28 %',
    gb_class4: 'Class 4 National Insurance',
    gb_child_benefit: 'Børnebidragsafgift',
    gb_gift_aid: 'Gift Aid-skat, der skal dækkes',
    ie_usc: 'Universal Social Charge',
    ie_prsi: 'PRSI',
    us_self_employment: 'Skat for selvstændige',
    us_medicare: 'Ekstra Medicare- og investeringsskat',
    au_medicare: 'Medicare-afgift',
    au_surcharge: 'Medicare-afgiftstillæg',
    au_study_loan: 'Tilbagebetaling af studielån',
    ca_provincial: 'Provinsskat',
    ca_health_premium: 'Ontario Health Premium',
    ca_cpp: 'CPP af dit erhverv',
    de_child_benefit: 'Modregnet børnepenge',
    de_trade_tax: 'Gewerbesteuer',
    fr_high_income: 'Bidrag for høje indkomster',
    nl_adjustment: 'Begrænsning af fradrag til topskatsatsen',
    nl_health: 'Bidrag til sygeforsikring (Zvw)',
    it_region: 'Regionalt tillæg',
    it_town: 'Kommunalt tillæg',
    pl_solidarity: 'Solidaritetsafgift',
    se_pension_fee: 'Almindelig pensionsafgift',
    se_fees: 'Begravelses-, kirke- og public service-afgifter',
    se_house_fee: 'Ejendomsafgift',
    se_pension_tax: 'Lønskat af pensionsopsparing',
    se_capital: 'Skat af kapital',
    no_bracket: 'Trinskat',
    no_insurance: 'Folketrygd',
    dk_am: 'AM-bidrag',
    dk_shares: 'Skat af udbytte og gevinster',
    ua_levy: 'Militærafgift',
    ua_other_income: 'Skat af anden indkomst',
    in_cess: 'Sundheds- og uddannelsescess',
    cn_bonus: 'Skat af din bonus ved årets udgang',
    nz_acc: 'ACC-afgift for lønmodtagere',
    jp_surtax_defence: 'Genopbygnings- og forsvarstillæg',
    de_riester: 'Riester-tilskud taget tilbage',
    se_invoices: 'RUT-, ROT- og grønne nedslag, der skal betales tilbage',
    ca_oas: 'Old age security, der skal betales tilbage',
  },
  filing: {
    form: '{{form}}',
    sign_in: 'Log ind på {{portal}} med {{login}}.',
    open: 'Åbn {{form}} for {{year}}.',
    check_pay: 'Tjek den løn og skat, der allerede er udfyldt, mod dit {{document}}.',
    add_income:
      'Tilføj din erhvervsindkomst, udlejningsindkomst eller anden indkomst og udgifterne hertil.',
    claims: 'Indtast hvert fradrag fra din oversigt over indberetningen nedenfor.',
    submit: 'Sammenlign resultatet med dit overslag her, og indsend senest {{date}}.',
    pay: 'Betal en eventuel restskat senest {{date}}. En tilbagebetaling går til din bankkonto.',
    pay_bill: 'Vent på skatteopkrævningen og betal senest på den dato, der står på den.',
    refund: 'Tilbagebetalingen går til din bankkonto.',
    keep: 'Gem bekræftelsen, og markér derefter denne selvangivelse som indberettet.',
    kr_data: 'Fra den 15. januar kan du åbne årsopgørelsesdata (연말정산 간소화) på Hometax.',
    kr_add: 'Tilføj kvitteringer, den mangler, som briller, husleje eller gaver.',
    kr_employer: 'Giv data og din fradragsblanket til din arbejdsgiver senest den dag, de har sat.',
    kr_result: 'Tilbagebetalingen, eller hvad du stadig skylder, kommer med din løn i februar.',
    kr_missed:
      'Har du glemt noget? Gør det gældende i selvangivelsen i maj, eller inden for fem år.',
    us_open: 'Åbn IRS Free File eller dit skatteprogram, og start {{form}} for {{year}}.',
    us_state: 'De fleste stater har en selvangivelse for sig: indberet den også.',
    ca_open:
      'Start {{form}} for {{year}} i {{portal}}-software, og lad den udfylde dine oplysningsskemaer fra din {{login}}.',
    ca_quebec:
      'Indberet også Quebecs egen selvangivelse (TP-1) til Revenu Québec, senest samme dag.',
    it_payroll:
      'Din arbejdsgiver lægger tilbagebetalingen til din løn fra juli, eller trækker det skyldige beløb fra den.',
    pt_invoices: 'Tjek dine fakturaer i e-Fatura inden udgangen af februar.',
    ph_substituted:
      'Én arbejdsgiver hele året, den rigtige skat indeholdt, ingen anden indkomst, og det samme for din ægtefælle? Så gælder dit {{document}} som din selvangivelse, og der er intet mere at indberette.',
    ph_open: 'Åbn {{form}} i {{portal}}-pakken, og udfyld din {{login}}.',
    br_parts:
      'Mere end 100 R$ at betale? Det kan deles i op til 8 månedlige rater, med renter fra den anden.',
    ph_half: 'Mere end 2.000 ₱ at betale? Halvdelen kan vente til den 15. oktober.',
    gb_no_return:
      'Med kun løn behøver du måske ikke en selvangivelse: kræv fradrag for jobudgifter og pensionsfradrag online, op til fire år tilbage.',
    gb_digital:
      'Har du mere end {{limit}} om året fra en virksomhed og udlejning før udgifter, så brug software til Making Tax Digital: opdateringer skal være inde senest den 7. august, 7. november, 7. februar og 7. maj.',
    nz_acc: 'ACC opkræver afgifterne for din virksomhed selv: de tæller ikke med her.',
    id_rent:
      'De 10 % af huslejen skal betales senest den 15. i måneden efter, at du modtog den, medmindre en virksomhed, der lejer af dig, har indeholdt dem.',
    vn_vat:
      'Over 1 mia. ₫ om året skylder en virksomhed eller udlejning også moms, som ikke tæller med her.',
    cn_rent_monthly:
      'Husleje er ikke en del af denne selvangivelse: indberet den inden for 15 dage efter hver måned.',
    tr_payroll:
      'Giv forsikringskvitteringer, fagforeningskontingent og en erklæring om handicap til din arbejdsgiver: de tæller i lønnen, måned for måned.',
    tr_no_return:
      'Med én arbejdsgiver og ingen udlejning eller erhverv er der ingen selvangivelse at indberette. Din lønskat er endelig.',
    ua_single_quarterly:
      'Enhedsskatten har en selvangivelse for sig (Декларація платника єдиного податку): indberet den inden for 40 dage efter hvert kvartal, den sidste senest {{single}}.',
    ua_single_yearly:
      'Enhedsskatten har en selvangivelse for sig (Декларація платника єдиного податку): indberet den én gang om året, senest {{single}}.',
    nz_automatic:
      'Inland Revenue beregner din skat selv fra sidst i maj. Tjek resultatet i {{portal}}.',
    nz_other_costs:
      'Tilføj indkomstsikring, en skatterådgivers honorar eller investeringsudgifter til den opgørelse.',
    nz_separate:
      'Gør gaver og børnepasning gældende hver for sig i {{portal}}: de udbetales for sig, op til fire år tilbage.',
  },
  checklist: {
    document: 'Dit {{document}} for {{year}}, fra hver arbejdsgiver.',
    statements: 'Årsopgørelser for forsikring, pension og lån.',
    receipts: 'Kvitteringer og fakturaer for det, du fradrager.',
    business: 'Erhvervsindkomst og udgifter, med fakturaerne.',
    rental: 'Modtaget leje og kvitteringer for det, ejendommen har kostet dig.',
    investments: 'Årlige opgørelser over renter og udbytte.',
    keep: 'Gem kvitteringer og bilag i {{years}} år.',
  },
  questions: {
    resident: {
      title: 'Har du boet der det meste af {{year}}?',
      info: 'Et halvt år eller mere gør dig som regel skattemæssigt bosiddende.',
    },
    marital: {
      title: 'Civilstand',
    },
    disabled: {
      title: 'Har du et officielt anerkendt handicap?',
    },
    incomeTypes: {
      title: 'Hvordan tjener du penge?',
    },
    children: {
      title: 'Børn, du forsørger',
    },
    hk_spouse: {
      title: 'Din ægtefælle',
      info: 'Fradrag for gift gælder for en ægtefælle uden løn, eller når I beskattes sammen. Sammen koster aldrig mere: IRD opkræver to regninger, når det er mindre.',
      options: {
        none: 'Ingen løn',
        separate: 'Beskattet hver for sig',
        joint: 'Beskattet sammen',
      },
    },
    hk_home: {
      title: 'Din bolig',
      info: 'Husleje efter en stemplet lejekontrakt tæller, når ingen af jer ejer en bolig i Hongkong.',
      options: {
        rent: 'Jeg lejer',
        loan: 'Jeg betaler et boliglån',
        neither: 'Ingen af delene',
      },
    },
    hk_sole_carer: {
      title: 'Passer du dem hovedsageligt alene?',
      info: 'Ikke i et år, hvor du var gift og boede sammen i nogen del af det.',
    },
    hk_home_with_child: {
      title: 'Bor et barn født fra den 25. oktober 2023 hos dig?',
      info: 'I mindst seks måneder af året. Det hæver grænsen for husleje eller renter på boliglån.',
    },
    hk_dependants: {
      title: 'Familie, du forsørger',
      info: 'Forældre og bedsteforældre til en af jer, bosat i Hongkong, som ingen andre fradrager for. Bor de ikke hos dig: du gav dem mindst 12.000 HK$ i løbet af året.',
    },
    hk_insurance: {
      title: 'Frivillig sygeforsikring (VHIS)',
      info: 'Dig, din ægtefælle, børn, forældre, bedsteforældre, brødre og søstre på en certificeret ordning, som du eller din ægtefælle har.',
    },
    vn_region: {
      title: 'Mindstelønsregion for din arbejdsplads',
      info: 'Den afgør, hvor stor en del af din løn der trækkes til arbejdsløshedsforsikring. Store byer er for det meste region I.',
    },
    vn_dependants: {
      title: 'Personer, der er afhængige af dig',
      info: 'Børn under 18, eller under uddannelse med lav indkomst; en ægtefælle eller forældre over arbejdsalderen eller ude af stand til at arbejde, med lav indkomst. Hver tæller for én skatteyder, når de er registreret.',
    },
    kr_spouse: {
      title: 'Har din ægtefælle ringe eller ingen indtjening?',
      info: 'Indkomst op til 1 mio. ₩ om året, eller løn op til 5 mio. ₩. Fra 2027 3 mio. ₩ og 7,5 mio. ₩.',
    },
    kr_newly_wed: {
      title: 'Registrerede du dit ægteskab i {{year}}?',
    },
    kr_woman: {
      title: 'Er du en kvinde, der er gift, eller som er familieoverhoved med forsørgede?',
      info: 'Det giver et lille ekstra fradrag, når din indkomst er 30 mio. ₩ eller derunder.',
    },
    kr_expense_rate: {
      title: 'Forenklet udgiftssats for din arbejdskode',
      info: 'Den 단순경비율, Hometax viser for din kode; 64,1 % for andre personlige tjenester. Den kræver en omsætning under 36 mio. ₩ sidste år, eller et første år under 75 mio. ₩: ellers indtast 0 og tilføj dine reelle udgifter. Uden løn er gaver til velgørenhed en sådan udgift.',
    },
    kr_small_firm: {
      title: 'Skattelempelse for små virksomheder',
      info: 'Kun hvis du har ansøgt om den via din arbejdsgiver. Ung: 15 til 34, da du blev ansat. Andre: 60 eller ældre, handicappet eller tilbage efter en karrierepause. Fra 2027 får de andre op til 90 % i nogle regioner, det tæller ikke med her.',
      options: {
        none: 'Ingen',
        youth: 'Ung (90 %)',
        other: 'Andre (70 %)',
      },
    },
    kr_children: {
      title: 'Børn, du forsørger',
      info: '20 år eller yngre med lav indkomst. Et handicappet barn tæller i alle aldre.',
    },
    kr_dependants: {
      title: 'Andre, du forsørger',
      info: 'Familie med lav indkomst, som ingen andre fradrager for.',
    },
    kr_home: {
      title: 'Din bolig',
      info: 'Husleje, depositumlån og boligopsparing tæller kun, når din husstand ikke ejer en bolig den 31. december.',
      options: {
        rent: 'Månedlig husleje',
        jeonse: 'Jeonse, med et lån',
        free: 'Hverken egen bolig, husleje eller lån',
        own: 'Ejer, med realkreditlån',
        paid: 'Ejer, uden realkreditlån',
      },
    },
    kr_mortgage_kind: {
      title: 'Dit realkreditlån',
      options: {
        both: '15+ år, fast rente og med afdrag',
        one: '15+ år, en af de to',
        neither: '15+ år, ingen af dem',
        short: '10 til 15 år, fast rente eller med afdrag',
      },
    },
    th_spouse: {
      title: 'Din ægtefælle',
      info: 'En fælles selvangivelse lægger begge indkomster sammen på én skala, så den koster sjældent mindre, når I begge tjener penge.',
      options: {
        none: 'Ingen indkomst',
        separate: 'Indberetter hver for sig',
        joint: 'Har indkomst, indberetter med mig',
      },
    },
    th_senior: {
      title: 'Er du 65 eller ældre, eller har du et handicapkort?',
    },
    th_spouse_senior: {
      title: 'Er din ægtefælle 65 eller ældre, eller har vedkommende et handicapkort?',
    },
    th_trade: {
      title: 'Hvad laver din virksomhed?',
      info: 'De fleste erhverv må trække en fast andel fra til udgifter, uden kvitteringer. Reelle udgifter tæller, når de er højere, men ikke for freelancehonorarer: halvdelen af dem trækkes fra, op til 100.000 ฿ sammen med løn.',
      options: {
        shop: 'Butik, mad eller transport',
        freelance: 'Freelancehonorarer eller provision',
        profession: 'Jura, ingeniørarbejde eller regnskab',
        medicine: 'Medicin eller billedkunst',
        other: 'Noget andet',
      },
    },
    th_children: {
      title: 'Børn, du forsørger',
      info: 'Under 20, eller op til 25 på en videregående uddannelse, med indkomst under 30.000 baht. Tæl hvert barn, der nogensinde er født, for rækkefølgens skyld.',
    },
    th_dependants: {
      title: 'Andre, du forsørger',
      info: 'Forældre på 60 eller ældre med indkomst op til 30.000 baht, som kun ét barn fradrager for. En ægtefælles forældre tæller, når din ægtefælle ikke har nogen indkomst.',
    },
    jp_age: {
      title: 'Din alder den 31. december',
    },
    jp_spouse_pay: {
      title: 'Din ægtefælles løn for året',
      info: 'Før skat; 0 hvis ingen. Fradraget bliver mindre over 1,69 mio. ¥ og ophører ved 2,07 mio. ¥.',
    },
    jp_spouse_70: {
      title: 'Er din ægtefælle 70 eller ældre?',
    },
    jp_blue: {
      title: 'Hvordan fører du dit regnskab?',
      info: 'Blå selvangivelse kræver godkendelse fra skattekontoret senest den 15. marts i året. Ved udlejning af færre end cirka ti værelser eller fem huse vælges det enkle regnskab. Fra 2027 giver det enkle regnskab intet til en virksomhed, der havde indtægter på over 10 mio. ¥ to år før.',
      options: {
        white: 'Hvid selvangivelse',
        simple: 'Blå, enkelt regnskab',
        books: 'Blå, dobbelt bogholderi',
        full: 'Blå, dobbelt bogholderi og e-Tax',
        ebooks: 'Blå, godkendte e-bøger og e-Tax',
      },
    },
    jp_pension: {
      title: 'Din pensionsstatus',
      info: 'Den afgør, hvor meget du må betale ind på iDeCo.',
      options: {
        employee: 'Lønmodtager',
        companyPension: 'Lønmodtager med firmapension',
        civilServant: 'Tjenestemand',
        selfEmployed: 'Selvstændig',
        spouse: 'Forsørget ægtefælle',
      },
    },
    jp_family: {
      title: 'Familie, du forsørger, efter alder',
      info: 'Slægtninge med indkomst op til 620.000 ¥ (løn op til 1,36 mio. ¥), den 31. december. Ikke din ægtefælle.',
    },
    jp_student_pay: {
      title: 'Løn for et barn på 19 til 22 år, der tjener mere end det',
      info: 'Op til 1,59 mio. ¥ tæller det fulde beløb, og op til 1,97 mio. ¥ et mindre. Skriv 0, hvis ingen.',
    },
    jp_disability: {
      title: 'Handicap, dig og familien tilsammen',
    },
    jp_widow: {
      title: 'Er du en kvinde uden partner efter dødsfald eller skilsmisse?',
      info: 'Efter en skilsmisse kun med en, du forsørger.',
    },
    jp_working_student: {
      title: 'Er du studerende med arbejde?',
    },
    jp_home_loan: {
      title: 'Får du nedslag for boliglån?',
      info: 'For et lån på ti år eller mere på den bolig, du bor i, når du er flyttet ind inden for de seneste ti år, i nogle tilfælde 13.',
      options: {
        none: 'Nej',
        since2022: 'Flyttet ind fra 2022',
        before2022: 'Flyttet ind senest 2021',
      },
    },
    jp_loan_limit: {
      title: 'Lånegrænse for din bolig',
      info: 'Den står på dit nedslagsbevis. Indflytning i 2026: 45 mio. ¥ for en ny certificeret bolig, 35 mio. ¥ for ZEH, 20 mio. ¥ for energistandard, mere for unge familier.',
    },
    tw_married: {
      title: 'Er du gift?',
      info: 'Et par indberetter én selvangivelse. Den billigste måde at lægge begge indkomster sammen på bruges.',
    },
    tw_cost_rate: {
      title: 'Udgiftssats for dit freelancearbejde',
      info: 'Uden regnskab tæller en standardandel som udgifter: 20 % for programmører og de fleste agenter, 26 % for forsikringsagenter, 30 % for advokater, 35 % for revisorer, 45 % for kunstnere. Reelle udgifter tæller, når de er højere. For en lille butik skriver du det overskud, skattekontoret har fastsat, under anden indkomst.',
    },
    tw_seniors: {
      title: 'Hvor mange af jer er 70 eller ældre?',
      info: 'Dig og din ægtefælle. Forældre og bedsteforældre tælles nedenfor.',
    },
    tw_rents: {
      title: 'Lejer du din bolig?',
      info: 'Husstanden må ikke eje en bolig, medmindre du lejer et andet sted for arbejde, studier eller behandling. Huslejen tæller ikke længere, så snart en indkomst beskattes med 20 %, eller udbytte med 28 %.',
    },
    tw_dependants: {
      title: 'Andre i husstanden',
      info: 'Forældre på 60 eller ældre og brødre eller søstre, der er mindreårige, under uddannelse eller ude af stand til at arbejde.',
    },
    gb_scotland: {
      title: 'Er din primære bolig i Skotland?',
    },
    gb_marriage: {
      title: 'Marriage Allowance',
      info: 'Den, der tjener mindst, med indkomst op til 12.570 £, kan overføre 1.260 £ af sit fradrag til en ægtefælle eller registreret partner, der betaler basissats.',
      options: {
        none: 'Ikke brugt',
        get: 'Jeg modtager det',
        give: 'Jeg giver det videre',
      },
    },
    gb_blind: {
      title: 'Er du registreret som stærkt synshandicappet?',
      info: 'I Skotland og Nordirland vælger du Ja, hvis du ikke kan udføre arbejde, der kræver, at man kan se.',
    },
    gb_pensioner: {
      title: 'Var du over folkepensionsalderen den 6. april {{year}}?',
    },
    gb_child_benefit: {
      title: 'Børn, du får Child Benefit for',
    },
    gb_higher_earner: {
      title: 'Tjener du mere end din partner?',
      info: 'Over 60.000 £ betaler den, der tjener mest i et par, en del af Child Benefit tilbage. Vælg Ja, hvis du bor alene.',
    },
    age: {
      title: 'Din alder ved udgangen af {{year}}',
    },
    ie_status: {
      title: 'Hvordan beskattes du?',
      info: 'Ægtepar og registrerede partnere beskattes som regel sammen, på begge indkomster.',
      options: {
        single: 'Single',
        joint: 'Sammen med min ægtefælle',
        widowed: 'Enke/enkemand',
      },
    },
    ie_landlord: {
      title: 'Får du Rental Income Relief?',
      info: 'For udlejning registreret hos RTB, som du fortsætter med at udleje i fire år.',
    },
    ie_side_income: {
      title: 'Tjener du ved siden af din løn mere end 5.000 € efter udgifter eller 30.000 € før?',
      info: 'Så indberetter du Form 11. Derunder opkræver Revenue skatten gennem dine skattefradrag.',
    },
    ie_spouse_welfare: {
      title: 'Din ægtefælles folkepension eller anden beskattet social ydelse',
    },
    ie_spouse_card: {
      title: 'Er din ægtefælle 70 eller ældre, eller har vedkommende et fuldt lægekort?',
    },
    ie_medical_card: {
      title: 'Har du et fuldt lægekort?',
      info: 'Det sænker USC, når din indkomst er 60.000 € eller derunder.',
    },
    ie_home_carer: {
      title: 'Passer en af jer en person derhjemme?',
      info: 'Et barn, en person på 65 eller ældre eller en person med nedsat funktionsevne, ikke en ægtefælle. Den, der passer, tjener lidt.',
    },
    ie_single_parent: {
      title: 'Opdrager du et barn alene?',
      info: 'Barnet bor hos dig mere end halvdelen af året, og du bor ikke sammen med en partner.',
    },
    ie_people: {
      title: 'Hvilke af disse gælder?',
    },
    us_resident: {
      title: 'Er du amerikansk statsborger, bosiddende i USA, eller har du green card?',
      info: 'Statsborgere og folk med green card indberetter, uanset hvor de bor.',
    },
    us_spouse_plan: {
      title: 'Har din ægtefælle en pensionsordning på arbejdet?',
      info: 'Vælg Nej, hvis I indberetter hver for sig og har boet hver for sig hele året.',
    },
    us_under_24: {
      title: 'Er du under 24?',
      info: 'Under 24 udbetales collegenedslaget sjældent ud over din skat.',
    },
    us_status: {
      title: 'Indberetningsstatus',
      info: 'Head of household: ugift og betaler mere end halvdelen af udgifterne til en bolig, du deler med et barn eller en slægtning. En efterlevende ægtefælle med et barn kan vælge Sammen i to år. Gift, hver for sig: hvis din ægtefælle specificerer sine fradrag, har du intet standardfradrag.',
      options: {
        single: 'Single',
        joint: 'Gift, sammen',
        head: 'Head of household',
        separate: 'Gift, hver for sig',
      },
    },
    us_age: {
      title: 'Din alder den 31. december',
    },
    us_work_plan: {
      title: 'Har du en pensionsordning på arbejdet?',
      info: 'Rubrik 13 på din W-2 viser det. Det sænker, hvad en IRA trækker fra ved højere indkomster.',
    },
    us_hsa: {
      title: 'Sundhedsopsparing (HSA)',
      info: 'Med en sundhedsforsikring med høj selvrisiko, der dækker dig eller din familie.',
      options: {
        none: 'Ingen',
        self: 'Dækker mig',
        family: 'Dækker min familie',
      },
    },
    au_resident: {
      title: 'Var du skattemæssigt bosiddende i Australien?',
      info: 'Seks måneder eller mere i landet tæller som regel. På et working holiday-visum (417 eller 462) vælg Nej: andre satser gælder.',
    },
    au_age: {
      title: 'Din alder den 30. juni',
    },
    au_new_rental: {
      title: 'Købte du udlejningsboligen efter den 12. maj 2026?',
      info: 'Fra 2027-28 kan et tab på den kun trækkes fra lejeindtægter, medmindre den er nybygget.',
    },
    au_medicare: {
      title: 'Har du ret til Medicare?',
      info: 'De fleste på et midlertidigt visum har ikke. De betaler ingen Medicare-afgift, når Services Australia har bekræftet det.',
    },
    au_study_loan: {
      title: 'Resterende studielån, der skal betales tilbage',
      info: 'HELP, VSL og andre studielån, fra din ATO-konto. Skriv 0, hvis ingen.',
    },
    au_partner: {
      title: 'Havde du en partner den 30. juni?',
      info: 'Gift eller samboende. Din partners indkomst ændrer Medicare-afgiften og nogle nedslag.',
    },
    au_partner_income: {
      title: 'Din partners skattepligtige indkomst',
    },
    au_family: {
      title: 'Familie og sundhedsdækning',
    },
    au_unused_super: {
      title: 'Ubrugt super-loft fra tidligere år',
      info: 'myGov viser det. Kun hvis din super var under 500.000 $ ved udgangen af sidste juni.',
    },
    au_zone: {
      title: 'Bor du i et fjerntliggende område?',
      info: "Din sædvanlige bolig, i mere end halvdelen af året. ATO's zoneliste viser, hvilken du hører til.",
      options: {
        none: 'Nej',
        a: 'Zone A',
        b: 'Zone B',
        special: 'Specialområde',
      },
    },
    ca_province: {
      title: 'Provins den 31. december',
      info: 'Den afgør din provinsskat. Quebec har en selvangivelse for sig (TP-1), så for Quebec dækker dette den føderale. I Alberta, Quebec og Nunavut har Canada Workers Benefit egne beløb, som ikke tæller med her.',
    },
    ca_age: {
      title: 'Din alder den 31. december',
    },
    ca_pension: {
      title: 'Får du en privat pension eller RRIF-udbetalinger?',
      info: 'Indtast den under anden indkomst. Før 65 tæller kun en livsvarig pension fra en arbejdsgivers ordning.',
    },
    ca_student: {
      title: 'Var du fuldtidsstuderende i 13 uger eller mere?',
      info: 'Fuldtidsstuderende uden barn kan ikke få arbejdsydelsen.',
    },
    ca_disabled: {
      title: 'Har du et godkendt nedslag for handicap (T2201)?',
    },
    ca_partner: {
      title: 'Har du en ægtefælle eller samlever?',
    },
    ca_partner_income: {
      title: 'Din partners nettoindkomst',
      info: 'Linje 23600 på deres selvangivelse. 0, hvis ingen.',
    },
    ca_partner_work: {
      title: 'Hvad din partner tjente ved arbejde',
      info: 'Kun løn og overskud. Det tæller med til Canada Workers Benefit.',
    },
    ca_children: {
      title: 'Børn, der bor hos dig',
    },
    ca_rrsp_limit: {
      title: 'Fradragsgrænse for RRSP',
      info: 'På din seneste afgørelse (notice of assessment). Ved 0 beregnes den ud fra årets løn.',
    },
    ca_fhsa_room: {
      title: 'Ubrugt FHSA-plads fra sidste år',
      info: 'Den lægges til årets grænse. Skriv 0, hvis du åbnede kontoen i år.',
    },
    ca_first_home: {
      title: 'Købte du din første bolig i {{year}}?',
      info: 'Hverken du eller din partner har boet i en egen bolig i år eller i de fire foregående år.',
    },
    de_status: {
      title: 'Hvordan indberetter du?',
      info: 'Ægtepar og registrerede partnere betaler som regel mindre sammen (Zusammenveranlagung).',
      options: {
        single: 'Alene',
        joint: 'Sammen med min ægtefælle',
      },
    },
    de_hebesatz: {
      title: 'Gewerbesteuer-sats i din by (Hebesatz)',
      info: 'På din Gewerbesteuer-regning, for eksempel 400 %. Lad 0 stå for et frit erhverv, som ikke betaler den.',
    },
    de_turned_64: {
      title: 'I hvilket år fyldte du 64?',
      options: {
        no: 'Ikke endnu, eller i år',
      },
    },
    de_spouse_turned_64: {
      title: 'I hvilket år fyldte din ægtefælle 64?',
      options: {
        no: 'Ikke endnu, eller i år',
      },
    },
    de_church: {
      title: 'Betaler du kirkeskat?',
      options: {
        none: 'Nej',
        south: 'Ja, i Bayern eller Baden-Württemberg',
        other: 'Ja, i en anden delstat',
      },
    },
    de_disability: {
      title: 'Handicapgrad',
      info: 'Graden på din afgørelse. Hjælpeløs eller blind: mærkerne H, Bl eller TBl, eller plejegrad 4 eller 5.',
      options: {
        none: 'Ingen',
        helpless: 'Hjælpeløs eller blind',
      },
    },
    de_private_health: {
      title: 'Privat sygeforsikring',
    },
    de_benefits: {
      title: 'Forældreorlovsydelse, dagpenge eller sygedagpenge, du har fået',
      info: 'Elterngeld, Arbeitslosengeld, Kurzarbeitergeld eller Krankengeld. Det er skattefrit, men hæver satsen på resten.',
    },
    de_family: {
      title: 'Familie, du forsørger',
    },
    de_single_parent: {
      title: 'Opdrager du dem uden en anden voksen i hjemmet?',
    },
    de_carer: {
      title: 'Passer du en slægtning derhjemme, ulønnet?',
      info: 'Plejegraden (Pflegegrad) for den, du passer.',
      options: {
        none: 'Nej',
      },
    },
    fr_status: {
      title: 'Civilstand',
      info: 'Ugifte partnere uden PACS indberetter hver for sig.',
      options: {
        single: 'Single eller skilt',
        couple: 'Gift eller PACS',
        widowed: 'Enke/enkemand',
      },
    },
    fr_trade: {
      title: 'Hvad laver din virksomhed?',
      info: 'En mikrovirksomhed beskattes af en fast del af sine indtægter, uanset hvad den har brugt.',
      options: {
        goods: 'Salg af varer',
        services: 'Tjenesteydelser',
        professions: 'Liberalt erhverv',
        books: 'Reelle udgifter (régime réel)',
      },
    },
    fr_maintenance_received: {
      title: 'Underhold, du har modtaget',
      info: 'Af din øvrige indkomst: det, der kom som pension alimentaire. Den lave grænse for de ti procent gælder kun alderspensioner.',
    },
    fr_first_hire: {
      title: 'Er det første år, du selv ansætter hjælp i hjemmet?',
      info: 'Så tæller 3.000 € mere af det.',
    },
    fr_letting: {
      title: 'Hvordan beskattes din udlejning?',
      info: 'En fast del af lejen beskattes, uanset hvad du har brugt: op til 15.000 € om året for umøblerede boliger, 83.600 € for møblerede.',
      options: {
        bare: 'Umøbleret, micro-foncier',
        furnished: 'Møbleret, micro-BIC',
        books: 'Umøbleret, reelle udgifter (régime réel)',
        furnishedBooks: 'Møbleret, reelle udgifter (régime réel)',
      },
    },
    fr_home: {
      title: 'Hvor bor du?',
      options: {
        mainland: 'Fastlandsfrankrig eller Korsika',
      },
    },
    fr_family: {
      title: 'Personer i din husstand',
      info: 'Børn under 18, eller op til 25 som studerende, når de er knyttet til din selvangivelse.',
    },
    fr_lone_parent: {
      title: 'Bor du alene med dem?',
      info: 'Den 1. januar, uden en partner (rubrik T).',
    },
    fr_low_tax: {
      title: 'Fik du pension i 2025, og var din skat for det år under 61 €?',
      info: 'Så beholder de ti procent for pensioner deres gamle, højere grænse for 2026.',
    },
    fr_raised_alone: {
      title: 'Opdrog du et barn alene i fem år?',
      info: 'Og du bor alene nu (rubrik L).',
    },
    fr_plan_ceiling: {
      title: 'Loft for pensionsordning',
      info: '»Plafond épargne retraite«, på din seneste skatteafgørelse. Ved 0 beregnes den ud fra årets løn.',
    },
    nl_pensioner: {
      title: 'Har du nået folkepensionsalderen (AOW)?',
      info: '67 i år. Vælg Ja fra året efter din fødselsdag; i selve året får du også fradraget for ældre (ouderenkorting), som ikke tæller med her.',
    },
    nl_hours: {
      title: 'Bruger du 1.225 timer om året på din virksomhed?',
      info: 'Starter: ikke i erhverv i et af de seneste fem år og har højst to gange tidligere gjort det gældende.',
      options: {
        no: 'Nej',
        yes: 'Ja',
        starter: 'Ja, som starter',
      },
    },
    nl_home_value: {
      title: 'Værdien af din egen bolig (WOZ)',
      info: 'På din kommunes årlige afgørelse. Skriv 0, hvis du lejer.',
    },
    nl_annuity_room: {
      title: 'Annuitetsrum (jaarruimte)',
      info: 'Fra Belastingdienstens beregner. Ved 0 er det 30 % af din indkomst over et fast beløb; med en pension på arbejdet er dit råderum mindre. Læg ubrugt råderum fra tidligere år (reserveringsruimte) til.',
    },
    nl_born_1945: {
      title: 'Er du født før 1946?',
    },
    nl_partner_pensioner: {
      title: 'Har din partner nået folkepensionsalderen (AOW)?',
    },
    nl_partner: {
      title: 'Har du en skattemæssig partner?',
      info: 'Din ægtefælle, eller en på din adresse, som du deler et barn, en bolig, et testamente eller en pension med.',
    },
    nl_partner_income: {
      title: 'Din partners årsindkomst',
    },
    pl_partner_pay: {
      title: 'Din partners årsløn',
      info: 'Før skat og bidrag.',
    },
    nl_lower_earner: {
      title: 'Tjener du mindre på arbejde end din partner?',
      info: 'Så er fradraget for arbejdende forældre (combinatiekorting) dit. Tjener I lige meget, går det til den ældste af jer.',
    },
    nl_young_child: {
      title: 'Bor et barn under 12 hos dig?',
      info: 'Født efter årets begyndelse for tolv år siden og på din adresse i mindst seks måneder.',
    },
    es_region: {
      title: 'Region den 31. december',
      info: 'Halvdelen af skatten går til din region. Navarra og Baskerlandet har en skat for sig, som ikke er dækket her.',
    },
    es_filing: {
      title: 'Hvordan indberetter du?',
      info: 'En fælles selvangivelse kan som regel betale sig, når en af jer tjener lidt eller intet.',
      options: {
        single: 'På egen hånd',
        joint: 'Sammen med min ægtefælle',
        parent: 'Som enlig forælder, med mine børn',
      },
    },
    es_letting: {
      title: 'Lejemålet',
      info: 'En del af overskuddet på en bolig, hvor nogen bor, er skattefri. Nogle udlejninger får mere: en lavere leje, eller unge lejere i et presset område.',
      options: {
        before: 'Indgået før den 26. maj 2023',
        since: 'Indgået siden da',
        none: 'Ikke udlejet som bolig',
      },
    },
    es_family: {
      title: 'Familie, der bor hos dig',
      info: 'Med indkomst op til 8.000 €. Børn under 25, eller handicappede i alle aldre.',
    },
    es_halves: {
      title: 'Fradrager den anden forælder dem også?',
      info: 'Forældre, der indberetter hver for sig, tager hver halvdelen.',
    },
    es_mother: {
      title: 'Er du en mor, der har været forsikret siden fødslen?',
      info: 'Social sikring i mindst 30 dage, eller en ydelse, da barnet blev født.',
    },
    es_large_family: {
      title: 'Titel som stor familie',
      options: {
        none: 'Ingen',
        general: 'Almindelig',
        special: 'Særlig',
      },
    },
    it_region: {
      title: 'Region den 1. januar',
    },
    it_town_rate: {
      title: 'Din bys tillægssats',
      info: '»Addizionale comunale«, på din lønseddel eller finansministeriets hjemmeside. De fleste byer tager 0,8 %.',
    },
    it_town_free: {
      title: 'Indkomst, din by lader være fri',
      info: 'Under den tager byen intet; over den tæller hele din indkomst. 0, når der ikke er en sådan grænse.',
    },
    pension_as_pay: {
      title: 'Får du pension i stedet for løn?',
      info: 'Skriv pensionen som din løn.',
    },
    it_regime: {
      title: 'Hvordan beskattes din virksomhed?',
      info: 'Almindelig: på indtægter minus udgifter. Ordningen med fast sats (regime forfettario) tager 15 %, eller 5 % i en ny virksomheds første fem år.',
      options: {
        ordinary: 'Almindelig, som liberalt erhverv',
        trade: 'Almindelig, som butik eller anden virksomhed',
        flat15: 'Fast sats, 15 %',
        flat5: 'Fast sats, 5 %',
      },
    },
    it_coefficient: {
      title: 'Overskudsandel af din aktivitet',
      info: 'Den del af dine indtægter, som ordningen med fast sats beskatter: 78 % for liberale erhverv, 40 % for handel og mad, 67 % for de fleste andre.',
    },
    it_letting: {
      title: 'Hvordan beskattes din udlejning?',
      options: {
        flat: 'Fast skat (cedolare secca)',
        agreed: 'Fast skat, aftalt leje',
        ordinary: 'Sammen med din anden indkomst',
      },
    },
    it_tenant: {
      title: 'Lejer du din primære bolig?',
      info: 'Flyttet: en lønmodtager, der er flyttet over 100 km til en anden region inden for de seneste tre år. Ung: 20 til 30 år, i de første fire år.',
      options: {
        none: 'Nej',
        free: 'Ja, til fri leje',
        agreed: 'Ja, til aftalt leje',
        moved: 'Ja, jeg flyttede for arbejdets skyld',
        young: 'Ja, som ung lejer',
      },
    },
    it_tenant_rent: {
      title: 'Husleje, du betaler på et år',
    },
    it_before_2025: {
      title: 'Hvilke er fra før 2025?',
      info: 'Ved en indkomst over 75.000 € står de uden for grænsen for udgifter. Renovering, der er betalt før 2025, giver halvdelen tilbage for enhver bolig.',
      options: {
        mortgage: 'Lånet til din bolig',
        insurance: 'Din liv- eller ulykkesforsikring',
        renovation: 'Det, du har betalt for renovering',
      },
    },
    it_spouse: {
      title: 'Tjener din ægtefælle 2.840,51 € eller mindre?',
    },
    it_family: {
      title: 'Familie, du forsørger',
      info: 'Børn med en indkomst på op til 4.000 € til 24 år, eller op til 2.840,51 € derover. Et handicappet barn på 30 år eller ældre tæller med dem på 21 til 29. Forældre, der bor hos dig og har lav indkomst. Slægtninge i udlandet tæller kun for borgere i EU eller EØS.',
    },
    it_whole: {
      title: 'Fradrager du børnene fuldt ud?',
      info: 'Forældre deler dem halvt og halvt, eller den med den højeste indkomst tager alle.',
    },
    pt_place: {
      title: 'Hvor bor du?',
      options: {
        mainland: 'Fastlandsportugal',
      },
    },
    pt_town_rate: {
      title: 'Din bys andel af skatten',
      info: 'Byer beholder op til 5 % og kan give en del tilbage. Satsen står på Portal das Finanças; 5 % giver intet tilbage.',
    },
    pt_filing: {
      title: 'Hvordan indberetter du?',
      info: 'Par kan vælge den ene eller anden måde hvert år.',
      options: {
        single: 'Single',
        joint: 'Sammen med min ægtefælle',
        separate: 'Gift, hver for sig',
      },
    },
    pt_age: {
      title: 'Din alder den 1. januar',
    },
    pt_jovem: {
      title: 'IRS Jovem',
      info: 'Op til 35 år og ikke med i dine forældres selvangivelse. Tæl de år, du havde egen arbejdsindkomst. Gælder ikke med ordningerne for personer, der er flyttet til Portugal.',
      options: {
        none: 'Nej',
        first: '1. år',
        second: '2. til 4. år',
        fifth: '5. til 7. år',
        eighth: '8. til 10. år',
      },
    },
    pt_trade: {
      title: 'Hvad laver din virksomhed?',
      options: {
        professions: 'Et opført erhverv',
        services: 'Andre tjenesteydelser',
        sales: 'Salg, mad eller hoteller',
      },
    },
    pt_started: {
      title: 'Din aktivitets år',
      options: {
        first: '1.',
        second: '2.',
        later: '3. eller senere',
      },
    },
    pt_lease: {
      title: 'Hvad udlejer du?',
      options: {
        moderate: 'En bolig, op til 2.300 € om måneden',
        usual: 'En bolig, anden leje',
        five: 'En bolig, lejekontrakt på 5 år eller mere',
        ten: 'En bolig, lejekontrakt på 10 år eller mere',
        twenty: 'En bolig, lejekontrakt på 20 år eller mere',
        other: 'Ikke en bolig',
      },
    },
    pt_disability: {
      title: 'Dokumenteret handicap',
      options: {
        none: 'Ingen eller under 60 %',
      },
    },
    pt_spouse_disability: {
      title: 'Din ægtefælles dokumenterede handicap',
      options: {
        none: 'Ingen eller under 60 %',
      },
    },
    pt_family: {
      title: 'Personer i din husstand',
      info: 'Børn op til 25, der tjener højst mindstelønnen. Forældre, der bor hos dig, på mindstepension.',
    },
    pt_lone_parent: {
      title: 'Er I en husstand med enlig forælder?',
    },
    id_method: {
      title: 'Hvordan beskattes din virksomhed?',
      info: 'Norma og skatten på 0,5 % gælder for salg op til 4,8 mia. Rp om året. Norma kræver en meddelelse til DJP senest den 31. marts i selve året. Skatten på 0,5 %, på salg over 500 mio. Rp, er for små butikker og erhverv, ikke for liberale erhverv.',
      options: {
        norma: 'Norma, en fast overskudsandel',
        books: 'Regnskab, indkomst minus udgifter',
        final: 'Skat for små virksomheder, 0,5 %',
      },
    },
    id_norma: {
      title: 'Norma-sats for dit arbejde',
      info: 'Den overskudsandel, DJP fastsætter efter erhverv og by: 50 % for de fleste erhverv, ca. 30 % for design og undervisning.',
    },
    id_family: {
      title: 'Personer, der er afhængige af dig den 1. januar',
      info: 'Børn, forældre eller svigerforældre uden indkomst, op til tre. Brødre og søstre tæller ikke.',
    },
    ph_job: {
      title: 'Dit job',
      options: {
        private: 'Privat virksomhed',
        government: 'Det offentlige',
        minimum: 'Får mindstelønnen',
      },
    },
    ph_regime: {
      title: 'Hvordan beskattes din virksomhed?',
      info: 'Valgt i første kvartal, for hele året. Over 3 mio. ₱ i salg ophører satsen på 8 %, og de almindelige satser gælder: vælg så »Specificerede udgifter«. Med de to andre betaler du også den procentvise skat på 3 % hvert kvartal, medmindre du er momsregistreret. Boliger, der udlejes for op til 15.000 ₱ om måneden, er fri for den.',
      options: {
        eight: '8 % af salget',
        standard: 'Standardfradrag, 40 % af salget',
        itemised: 'Specificerede udgifter',
      },
    },
    pl_relief: {
      title: 'Er en del af din løn skattefri?',
      info: 'Op til 85.528 zł løn: under 26, i fire år efter flytning tilbage til Polen, med fire eller flere børn, eller arbejde efter pensionsalderen uden at modtage pension.',
      options: {
        none: 'Nej',
        youth: 'Jeg er under 26',
        return: 'Jeg er flyttet tilbage til Polen',
        large: 'Jeg har fire eller flere børn',
        senior: 'Jeg arbejder efter pensionsalderen',
      },
    },
    pl_commutes: {
      title: 'Bor du i en anden by, end du arbejder i?',
      info: 'Uden tillæg til det fra din arbejdsgiver.',
    },
    pl_several_jobs: {
      title: 'Har du mere end ét job på samme tid?',
    },
    pl_regime: {
      title: 'Hvordan beskattes din virksomhed?',
      options: {
        scale: 'Efter skalaen, 12 % og 32 %',
        flat: 'Fast 19 %',
        lump: 'Engangsbeløb af omsætningen (ryczałt)',
      },
    },
    pl_lump_rate: {
      title: 'Din ryczałt-sats',
      info: '8,5 % for de fleste tjenesteydelser, 12 % for IT, 3 % for handel, op til 17 % for liberale erhverv.',
    },
    pl_disabled: {
      title: 'Har du, eller en du forsørger, en handicaperklæring?',
      info: 'Eller en invalidepension. Du kan også få fradrag for en ægtefælle, forælder, bror eller søster, der tjener lidt. Et barns tæller nedenfor.',
    },
    pl_filing: {
      title: 'Hvordan indberetter du?',
      info: 'Med en virksomhed, der beskattes med 19 % eller efter ryczałt, er ingen af de fælles selvangivelser åbne for dig.',
      options: {
        single: 'På egen hånd',
        joint: 'Sammen med min ægtefælle',
        parent: 'Som enlig forælder',
      },
    },
    pl_married: {
      title: 'Var du gift hele året?',
      info: 'Med ét barn afgør jeres to indkomster fradraget for barnet.',
    },
    pl_children: {
      title: 'Børn, du gør fradraget gældende for',
      info: 'Under 18, eller studerende under 25 med lav indkomst. Forældre deler fradraget, som de vil.',
    },
    se_town_rate: {
      title: 'Kommuneskattesats',
      info: 'Din kommune og region tilsammen, for dér hvor du boede den 1. november året før. Gennemsnittet er 32,38 %.',
    },
    se_church_rate: {
      title: 'Kirkeafgift',
      info: 'Omkring 1 % for medlemmer af Church of Sweden. Skriv 0, hvis du ikke er medlem.',
    },
    se_senior: {
      title: 'Er du født i 1959 eller tidligere?',
    },
    se_benefits: {
      title: 'Sygedagpenge, forældreorlovsydelse eller dagpenge',
      info: 'Hvad Försäkringskassan eller din a-kasse har udbetalt til dig i året, før skat.',
    },
    se_work_pension: {
      title: 'Betaler din arbejdsgiver ind på en pension for dig?',
      info: 'Din egen pensionsopsparing tæller kun uden en sådan pension eller af overskuddet i en virksomhed.',
    },
    se_house_fee: {
      title: 'Ejendomsafgift for dit hus',
      info: 'Din andel, som den står på din forudfyldte selvangivelse. Skriv 0 for en lejlighed.',
    },
    se_place: {
      title: 'Hvor bor du?',
      info: 'Begravelsesafgiften er lavere i Stockholm. Nogle kommuner i nord og inde i landet har et regionalt skattenedslag: se Skatteverkets liste.',
      options: {
        elsewhere: 'Et andet sted i Sverige',
        stockholm: 'Stockholms kommune',
        north: 'En kommune med nedslaget',
      },
    },
    no_resident: {
      title: 'Beskattes du som bosiddende?',
      info: 'At bo i Norge mere end halvdelen af året tæller som regel. Hvis du er omfattet af 25 %-ordningen for udenlandske arbejdstagere, så vælg Nej: der er intet at indberette eller fradrage.',
    },
    no_north: {
      title: 'Bor du i Finnmark eller Nord-Troms?',
      info: 'Den 1. januar i Finnmark, Karlsøy, Kvænangen, Kåfjord, Lyngen, Nordreisa, Skjervøy eller Storfjord.',
    },
    no_drawn: {
      title: 'Blev du trukket ud til forsøget med arbejdsfradrag?',
      info: '»Arbeidsfradrag for unge«: nogle født fra 1991 til 2006 blev trukket ud ved lodtrækning. Skatteetaten giver dig besked.',
    },
    no_state_pension: {
      title: 'Får du folkepension?',
      info: 'Fra Nav (alderspensjon) eller en AFP for offentligt ansatte.',
    },
    no_family: {
      title: 'Børn, der bor hos dig',
    },
    no_halves: {
      title: 'Deler I fradraget for børnepasning?',
      info: 'Forældre, der bor sammen, har én grænse og deler den på midten, medmindre de aftaler andet.',
    },
    dk_town_rate: {
      title: 'Kommuneskatteprocent',
      info: 'Den står på din forskudsopgørelse. Gennemsnittet er 25,05 % i 2026.',
    },
    dk_church_rate: {
      title: 'Kirkeskatteprocent',
      info: 'Omkring 0,87 % for medlemmer af folkekirken. Skriv 0, hvis du ikke er medlem.',
    },
    dk_letting: {
      title: 'Hvad udlejer du?',
      info: 'Ved udlejning i under fire måneder er et fast beløb skattefrit, og 60 % af resten beskattes. En ejendom, du ikke bor i, beskattes som en virksomhed; renterne på dens lån hører under Renter på lån.',
      options: {
        platform: 'Min bolig, via en platform',
        private: 'Min bolig, på egen hånd',
        other: 'En ejendom, jeg ikke bor i',
      },
    },
    dk_work_pension: {
      title: 'Pension indbetalt via dit job',
      info: 'Din egen og din arbejdsgivers andel for året, som den står på din lønseddel. Den hæver fradragene for arbejde.',
    },
    dk_near_pension: {
      title: 'Når du folkepensionsalderen inden for 15 år?',
    },
    dk_born: {
      title: 'Fødselsår',
      info: 'Det afgør det ekstra fradrag for folk tæt på pensionsalderen.',
      options: {
        other: 'Et andet år',
      },
    },
    dk_pensioner: {
      title: 'Er du pensionist?',
      info: 'Med folkepension, førtidspension, seniorpension eller tidlig pension. En arbejdsmarkedspension eller privat pension alene tæller ikke.',
    },
    dk_family: {
      title: 'Børn',
    },
    dk_single_parent: {
      title: 'Får du ekstra børnetilskud for enlige forsørgere?',
      info: '»Ekstra børnetilskud«, hele året.',
    },
    tr_declared: {
      title: 'Kommer din løn på en selvangivelse?',
      info: 'Med to eller flere arbejdsgivere, når alle undtagen én har udbetalt dig mere end 400.000 TL i skattepligtig løn i 2026 (omkring 511.000 TL i 2027). Eller når det samlede beløb er over 5.300.000 TL (omkring 6.774.000 TL).',
    },
    tr_abroad: {
      title: 'Har du indkomst fra udlandet eller stort udbytte?',
      info: 'Så indsender du en selvangivelse for det i marts.',
    },
    tr_trade: {
      title: 'Hvilken slags virksomhed har du?',
      info: 'Udelad overskud efter den enkle metode (basit usul) og indtægter fra indhold eller apps gennem den bankkonto, der trækker 15 %: ingen af delene beskattes yderligere.',
      options: {
        trader: 'Handel',
        freelance: 'Frit erhverv',
      },
    },
    tr_disability: {
      title: 'Grad af handicap',
      info: 'Dit eller en forsørgets, ud fra en godkendt lægeerklæring: 80 %, 60 % eller 40 % tab af erhvervsevne.',
      options: {
        none: 'Ingen',
        first: 'Første grad',
        second: 'Anden grad',
        third: 'Tredje grad',
      },
    },
    tr_young: {
      title:
        'Er det din første virksomhed, startet før du fyldte 29 og inden for de seneste tre år?',
      info: 'Så er en fast del af overskuddet skattefri hvert år.',
    },
    tr_letting: {
      title: 'Hvilke udgifter trækker du fra din husleje?',
      info: 'Vælger du det faste fradrag på femten procent, er du bundet til det i to år. Renten på et lån til en bolig, du udlejer, tæller ikke som en udgift.',
      options: {
        flat: 'Fast 15 %',
        actual: 'Faktiske udgifter',
      },
    },
    tr_punctual: {
      title: 'Har du indberettet og betalt til tiden i tre år?',
      info: 'Så trækkes fem procent fra skatten på din virksomhed.',
    },
    ua_trade: {
      title: 'Hvordan beskattes din virksomhed?',
      info: 'Sociale bidrag (ЄСВ) betales for sig og er ikke regnet med her. For gruppe 1 og 2 bruges det højeste beløb, en kommune må kræve.',
      options: {
        group3: 'Enhedsskat, gruppe 3 (5 % og en afgift på 1 %)',
        group3vat: 'Enhedsskat, gruppe 3 med moms (3 % og en afgift på 1 %)',
        group2: 'Enhedsskat, gruppe 2 (et fast beløb)',
        group1: 'Enhedsskat, gruppe 1 (et fast beløb)',
        general: 'Den almindelige ordning',
        professional: 'Frit erhverv',
      },
    },
    ua_abroad: {
      title: 'Har du indkomst fra udlandet?',
      info: 'Så skal du indberette senest den 30. april.',
    },
    ua_work: {
      title: 'Hvem betaler din løn?',
      info: 'Tjenestesold (грошове забезпечення) giver ingen social skattefordel.',
      options: {
        job: 'En arbejdsgiver',
        military: 'Militærtjeneste',
        police: 'Politi eller redningstjeneste',
      },
    },
    ua_displaced: {
      title: 'Er du fordrevet, kombattant eller handicappet af krigen?',
      info: 'Så tæller husleje med, når hverken du eller din ægtefælle, dine forældre eller børn ejer en bolig uden for besat område eller får boligydelser.',
    },
    ua_family: {
      title: 'Livsforsikring til din familie',
    },
    br_senior: {
      title: 'Er du 65 eller ældre og har en pension?',
      info: 'En del af pensionen er så skattefri fra den måned, du fyldte 65.',
    },
    br_joint: {
      title: 'Indberetter du én selvangivelse sammen med din ægtefælle?',
      info: 'Begge indkomster kommer på én tabel, så to selvangivelser koster som regel mindre.',
    },
    br_family: {
      title: 'Personer, du forsørger',
      info: 'Børn op til 21 år, eller 24 under uddannelse, og forældre med lav indkomst. Hver kun på én selvangivelse.',
    },
    mx_letting: {
      title: 'Hvilke udgifter trækker du fra din husleje?',
      options: {
        blind: 'Fast 35 %, uden kvitteringer',
        actual: 'Faktiske udgifter, med fakturaer',
      },
    },
    mx_pupils: {
      title: 'Elever på privatskole',
      info: 'Dig selv, en ægtefælle, forældre, børn eller børnebørn, der tjener mindre end én årlig UMA (42.794,64 pesos i 2026).',
    },
    mx_family: {
      title: 'Familie, hvis udgifter du betaler',
    },
    in_regime: {
      title: 'Skatteordning',
      info: 'Den nye ordning er standarden og giver næsten ingen fradrag. Den gamle vælges i en selvangivelse, der indberettes til tiden. Med en virksomhed bliver den bagefter, og den kan kun forlades én gang.',
      options: {
        best: 'Den, der koster mindst',
        new: 'Ny ordning',
        old: 'Gammel ordning',
      },
    },
    in_age: {
      title: 'Din alder den 31. marts',
    },
    in_trade: {
      title: 'Hvordan beskattes din virksomhed?',
      info: 'En lille virksomhed må uden regnskab regne en fast andel af sine indtægter som overskud: frie erhverv op til 50 lakh ₹, andre op til 2 crore ₹, eller 75 lakh ₹ og 3 crore ₹ med højst 5 % kontant. De frie erhverv er jura, medicin, ingeniørarbejde, arkitektur, regnskab, teknisk rådgivning, indretning, it, selskabssekretær og film. Provisions- og agenturarbejde kræver regnskab.',
      options: {
        profession: 'Frit erhverv, 50 % af indtægterne',
        online: 'Handel betalt via bank, 6 %',
        cash: 'Handel betalt kontant, 8 %',
        books: 'Regnskab, indtægter minus udgifter',
      },
    },
    in_disability: {
      title: 'Har du et handicapbevis?',
      options: {
        none: 'Nej',
        some: '40 % eller mere',
        severe: '80 % eller mere',
      },
    },
    in_dependant: {
      title: 'Forsørger du en person med handicap?',
      options: {
        none: 'Nej',
        some: '40 % eller mere',
        severe: '80 % eller mere',
      },
    },
    in_senior_spouse: {
      title: 'Er din ægtefælle 60 eller ældre?',
    },
    in_senior_parents: {
      title: 'Er en af dine forældre 60 år eller ældre?',
    },
    in_basic: {
      title: 'Grundløn og dyrtidstillæg',
      info: 'For året, som det står på din lønseddel. Ved 0 bruges halvdelen af din løn.',
    },
    in_hra: {
      title: 'Huslejetillæg (HRA)',
      info: 'Det, din løn indeholder for året. Skriv 0, hvis du ikke har et: husleje tæller så efter en anden regel.',
    },
    in_metro: {
      title: 'Lejer du i en af de otte store byer?',
      info: 'Mumbai, Delhi, Kolkata, Chennai, Hyderabad, Pune, Ahmedabad eller Bengaluru.',
    },
    in_government: {
      title: 'Arbejder du for staten?',
    },
    cn_trade: {
      title: 'Hvilken slags erhvervsindkomst?',
      info: 'Honorarer for tjenesteydelser (劳务报酬) afregnes sammen med din løn. En enkeltmandsvirksomhed (个体工商户) har sin egen selvangivelse, indtil videre til halv skat. En partner eller ejeren af et eneejet firma betaler det dobbelte af det, der vises.',
      options: {
        fees: 'Honorarer for tjenesteydelser',
        trader: 'En enkeltmandsvirksomhed (个体工商户)',
      },
    },
    cn_rent: {
      title: 'Lejer du i den by, du arbejder i?',
      info: 'Hverken du eller din ægtefælle ejer en bolig dér, og ingen af jer trækker boliglån fra i år. Byen afgør beløbet.',
      options: {
        none: 'Nej',
        big: 'Direkte administreret by, provinshovedstad eller en by som Shenzhen',
        middle: 'Anden by med over en million registrerede indbyggere',
        small: 'Mindre by',
      },
    },
    cn_loan: {
      title: 'Afdrager du på et lån til din første bolig?',
      info: 'I højst 240 måneder, for én bolig i livet. Halvt hver, når I begge købte, før I blev gift.',
      options: {
        none: 'Nej',
        full: 'Ja, jeg trækker det fra fuldt ud',
        half: 'Ja, vi trækker halvt hver fra',
      },
    },
    cn_study: {
      title: 'Er du under uddannelse?',
      info: 'Et studie tæller i højst 48 måneder, et certifikat i det år, det udstedes.',
      options: {
        none: 'Nej',
        degree: 'Et studie',
        certificate: 'Et erhvervscertifikat',
        both: 'Begge dele',
      },
    },
    cn_let: {
      title: 'Hvad udlejer du?',
      options: {
        home: 'En bolig',
        shop: 'En butik, et kontor eller en parkeringsplads',
      },
    },
    cn_months: {
      title: 'Måneder, der ikke tæller i {{year}}',
      info: 'Hvert beløb løber pr. måned: husleje fra lejekontraktens start, et lån fra det første afdrag, et barn fra fødslen og en forælder fra den måned, vedkommende fylder 60. Lad 0 stå for et helt år.',
    },
    cn_children: {
      title: 'Børn, fra fødslen til slutningen af fuldtidsuddannelsen',
      info: 'En ph.d. medregnet. Den ene forælder trækker det hele fra, eller hver halvdelen.',
    },
    cn_elders: {
      title: 'Er en af dine forældre 60 år eller ældre?',
    },
    cn_siblings_question: {
      title: 'Hvem andre forsørger dem?',
      info: 'Her deles det lige. I kan aftale andre andele, op til 1.500 ¥ om måneden hver.',
    },
    nz_supported: {
      title: 'Fik du en ydelse eller NZ Super, eller fik en af jer Working for Families?',
      info: 'En veteranpension tæller som NZ Super. Så gælder nedslaget for selvstændige lønmodtagere ikke. Working for Families selv beregnes ikke her.',
    },
    nz_childcare: {
      title: 'Betaler du for pasning af et barn på 5 år eller yngre?',
      info: 'I en godkendt institution for småbørn eller en kōhanga reo.',
    },
    nz_partner_income: {
      title: 'Din partners årsindkomst',
      info: 'FamilyBoost ser på, hvad husstanden tjener. 0 for ingen.',
    },
    jp_single_parent: {
      title: 'Forsørger du et barn alene?',
      info: 'Et barn i enhver alder med en indkomst op til 620.000 ¥, og ingen partner, du bor sammen med som par.',
    },
    au_pension: {
      title: 'Får du Age Pension?',
      info: 'Du er berettiget, når kun din indkomst eller formue holder dig fra at få den. Det afgør seniornedslaget og rabatten på sygeforsikring.',
      options: {
        paid: 'Ja, jeg får den udbetalt',
        qualify: 'Nej, men jeg er berettiget',
        no: 'Nej, og jeg er ikke berettiget',
      },
    },
    au_partner_senior: {
      title: 'Er din partner også berettiget til Age Pension?',
      info: 'Det, din partner ikke bruger af seniornedslaget, går så over til dig.',
    },
    es_loyal_giver: {
      title: 'Gav du de samme organisationer lige så meget i hvert af de seneste to år?',
      info: 'Så trækkes 45 % af en gave over 250 € fra din skat, ikke 40 %.',
    },
    es_disability: {
      title: 'Har du et handicapbevis?',
      options: {
        none: 'Nej',
        some: '33 % til 64 %',
        help: '33 % til 64 %, og jeg har brug for hjælp',
        severe: '65 % eller mere',
      },
    },
    es_spouse_age: {
      title: 'Din ægtefælles alder den 31. december',
    },
    es_spouse_disability: {
      title: 'Har din ægtefælle et handicapbevis?',
      options: {
        none: 'Nej',
        some: '33 % til 64 %',
        help: '33 % til 64 %, med behov for hjælp',
        severe: '65 % eller mere',
      },
    },
    es_disabled_family: {
      title: 'Har nogen af dem et handicap?',
    },
    no_drawing: {
      title: 'Hvor stor en del trækker du?',
      info: 'Din uttaksgrad hos Nav.',
    },
    us_spouse_age: {
      title: 'Din ægtefælles alder den 31. december',
    },
    id_marital: {
      title: 'Civilstand den 1. januar',
      info: 'En hustru med én arbejdsgiver beholder sin egen endelige skat. Hendes indkomst lægges til, når hun har en virksomhed eller flere arbejdsgivere. Når I hver indberetter en selvangivelse, på grund af særeje (PH) eller efter hustruens eget valg (MT), beregnes skatten af begge indkomster under ét og fordeles efter indkomst.',
      options: {
        single: 'Single',
        apart: 'Gift, min ægtefælles indkomst lægges ikke til',
        wife: 'Gift kvinde, på min egen løn',
        added: 'Gift, begge indkomster på én selvangivelse',
        split: 'Gift, og vi indberetter hver sin selvangivelse',
      },
    },
    id_spouse_net: {
      title: 'Din ægtefælles nettoindkomst for året',
      info: 'Efter jobudgift og pensionsbidrag, som på ægtefællens egen selvangivelse.',
    },
    id_spouse_pay: {
      title: 'Kommer den anden indkomst fra et job?',
      info: 'Vælg Nej for en virksomhed, og skriv dens overskud.',
    },
    id_borne: {
      title: 'Betaler staten skatten på din løn?',
      info: 'PPh 21 DTP, i 2026: tekstiler, tøj, sko, læder, møbler og turisme, for løn op til 10 mio. Rp om måneden.',
    },
    se_born_1959: {
      title: 'Er du født i 1959?',
      info: 'Så betaler din virksomhed fulde bidrag i 2026. Vælg Nej, hvis du fik hele din folkepension hele året.',
    },
    tr_high_income: {
      title: 'Er hele din indkomst over grænsen for skattefri husleje?',
      info: '1.500.000 TL før skat i 2026, omkring 1.917.000 TL i 2027. Løn, renter og pensioner tæller også med.',
    },
    vn_trade: {
      title: 'Hvad laver din virksomhed?',
      options: {
        services: 'Tjenesteydelser',
        goods: 'Salg af varer',
        production: 'Produktion eller transport',
        digital: 'Digitalt indhold, udlejning af ting, agentprovision',
        other: 'Noget andet',
      },
    },
    ca_oas: {
      title: 'Folkepension, du har fået',
      info: 'Rubrik 18 på din T4A(OAS). Indtast den også under anden indkomst. En nettoindkomst over 95.323 $ i 2026 eller 97.801 $ i 2027 betaler en del af den tilbage.',
    },
    ie_spouse_65: {
      title: 'Er din ægtefælle 65 år eller ældre?',
    },
    ie_bereaved: {
      title: 'Hvornår blev du enke eller enkemand?',
      info: 'En forælder får et ekstra nedslag i de fem år efter.',
      options: {
        longer: 'For mere end fem år siden',
        same: 'I {{year}}',
        one: 'Året før',
        two: 'To år før',
        three: 'Tre år før',
        four: 'Fire år før',
        five: 'Fem år før',
      },
    },
    it_bonus_paid: {
      title: 'Har din arbejdsgiver lagt bonusserne for lavere løn til?',
      info: '»Trattamento integrativo« og »somma aggiuntiva« på din lønseddel. Hjemmehjælp, hvis arbejdsgiver ikke indeholder skat, får dem via selvangivelsen.',
    },
    ie_welfare: {
      title: 'Folkepension eller anden beskattet social ydelse',
      info: 'For året. Den beskattes, men er fri for USC og PRSI.',
    },
    ie_part_time: {
      title: 'Er alle de kurser på deltid?',
    },
  },
  options: {
    single: 'Single',
    married: 'Gift',
    divorced: 'Skilt',
    widowed: 'Enke/enkemand',
    salary: 'Løn',
    business: 'Erhverv eller freelance',
    rental: 'Udlejning',
    investment: 'Udbytte & renter',
  },
  counts: {
    child_under: 'Under {{age}}',
    child_between: '{{from}} til {{to}}',
    child_disabled: 'Med handicap',
    hk_children_older: 'Ældre børn',
    hk_children_young: 'Født i dette skatteår eller året før',
    hk_parents60_home: 'Forældre på 60 eller ældre, der bor hos dig',
    hk_parents60: 'Forældre på 60 eller ældre, der bor andre steder',
    hk_parents55_home: 'Forældre på 55 til 59, der bor hos dig',
    hk_parents55: 'Forældre på 55 til 59, der bor andre steder',
    hk_siblings: 'Ugifte brødre og søstre',
    hk_care_homes: 'Forældre på plejehjem, som du betaler for',
    hk_disabled_dependants: 'Af alle disse, med handicap',
    hk_insured: 'Forsikrede personer',
    dependants: 'Forsørgede',
    kr_children_older: 'Født senest 2016',
    kr_children_younger: 'Født fra 2017',
    kr_newborns: 'Født eller adopteret i dette skatteår',
    kr_parents: 'Forældre, brødre eller søstre på 60 eller ældre',
    kr_seniors: 'Af alle disse og dig, 70 eller ældre',
    kr_disabled: 'Af alle disse og dig, med handicap eller alvorlig sygdom',
    kr_university: 'Familie på universitet, uanset hvad de tjener',
    th_children_first: 'Børn',
    th_children_later: 'Andet barn eller senere, født fra 2018',
    th_parents: 'Forældre',
    th_disabled_people: 'Handicappede, du har i din pleje',
    jp_elders: '70 eller ældre',
    jp_elders_home: 'Forældre på 70 eller ældre, der bor hos dig',
    jp_disabled: 'Med handicap',
    jp_severe: 'Med alvorligt handicap',
    jp_severe_home: 'Alvorligt, en slægtning, der bor hos dig',
    tw_preschool: 'Dine børn, 6 år eller yngre',
    tw_minors: 'Dine børn, 7 til 17 år',
    tw_students: 'Børn på universitet',
    tw_others: 'Forældre og andre forsørgede',
    tw_over70: 'Af dine forældre og bedsteforældre, 70 eller ældre',
    tw_disabled: 'Af alle disse og dig, med handicapkort',
    tw_in_care: 'Af alle disse og dig, med behov for langvarig pleje',
    gb_children: 'Børn',
    ie_courses: 'Videregående kurser, du betaler gebyrer for',
    ie_incapacitated: 'Børn, der er varigt uarbejdsdygtige',
    ie_relatives: 'Slægtninge, du forsørger',
    ie_insured_children: 'Børn på en sundhedsforsikring, din arbejdsgiver betaler',
    ie_blind: 'Dig eller din ægtefælle, blind',
    us_in_care: 'Børn under 13 år eller handicappede i dagpleje',
    us_dependents: 'Andre forsørgede',
    us_students: 'Studerende i de første fire år på college',
    us_blind: 'Dig eller din ægtefælle, blind',
    au_children: 'Forsørgede børn',
    au_uncovered: 'Måneder uden privat hospitalsforsikring',
    ca_disabled_children: 'Heraf med handicapnedslag',
    de_children: 'Børn, du får børnetilskud for',
    de_under_14: 'Heraf under 14 år',
    de_students: 'Voksne børn under uddannelse, der bor væk',
    de_relatives: 'Trængende slægtninge, du giver penge til',
    fr_children: 'Børn, der bor hos dig',
    fr_shared: 'Børn med delt forældremyndighed',
    fr_under_6: 'Af alle disse, under 6 år den 1. januar',
    fr_disabled: 'Dig eller nogen i hjemmet med handicapkort',
    fr_elders: 'Dig eller din ægtefælle, over 65 eller handicappet',
    fr_adults: 'Voksne børn, du forsørger, ikke på din selvangivelse',
    es_children: 'Børn',
    es_under_3: 'Heraf under 3 år',
    es_parents_65: 'Forældre på 65 til 74',
    es_parents_75: 'Forældre på 75 eller derover',
    es_disabled_children: 'Børn, 33 % til 64 %',
    es_severe_children: 'Børn, 65 % eller mere',
    es_disabled_parents: 'Forældre, 33 % til 64 %',
    es_severe_parents: 'Forældre, 65 % eller mere',
    it_parents: 'Forældre eller bedsteforældre, der bor hos dig',
    pt_shared: 'Børn af disse, som bor halvdelen af tiden hos den anden forælder',
    pt_parents: 'Forældre eller bedsteforældre, der bor hos dig',
    pt_disabled_family: 'Af alle disse, med et handicap på 60 % eller mere',
    pl_children: 'Børn',
    no_special: '12 eller ældre, med behov for særlig pleje',
    dk_supported: 'Børn, der bor andre steder, som du betaler bidrag til',
    ua_insured:
      'Din ægtefælle, dine forældre eller børn, hvis livsforsikring eller pension du betaler',
    br_pupils: 'Dig og forsørgede, hvis skolepenge du betaler, også efter retskendelse',
    mx_kindergarten: 'Preescolar',
    mx_primary: 'Primaria',
    mx_secondary: 'Secundaria',
    mx_technical: 'Profesional técnico',
    mx_high: 'Bachillerato',
    mx_relatives: 'En ægtefælle, forældre, bedsteforældre, børn eller børnebørn med lav indkomst',
    cn_whole: 'Trukket fra af mig fuldt ud',
    cn_shared: 'Delt halvt og halvt',
    cn_siblings: 'Brødre og søstre',
    cn_months_home: 'Uden husleje eller lån',
    cn_months_study: 'Uden studiet',
    cn_months_child: 'Før et barn blev født',
    cn_months_elder: 'Før din forælder fyldte 60',
    ca_infirm:
      'Voksne slægtninge med lav indkomst, som er afhængige af dig på grund af sygdom eller handicap',
  },
  groups: {
    kr_retirement: {
      title: 'Pensionsopsparing & IRP',
      allowed: 'Dine egne indbetalinger på en pensionsopsparing eller IRP',
      not_allowed: 'Din arbejdsgivers andel\nEn konto, der tilhører din ægtefælle',
    },
    th_retirement: {
      title: 'Pensionsopsparing',
      allowed:
        'Provident fund, GPF, RMF og National Savings Fund\nLivrenteforsikring bruger det, de lader tilbage',
      not_allowed: 'Din arbejdsgivers bidrag\nThai ESG, som har sin egen grænse',
    },
    th_life: {
      title: 'Liv- & sundhedsforsikring',
      allowed: 'Din livsforsikring, med sundhedsforsikring inden for samme grænse',
      not_allowed: 'Policer på børn\nLægeregninger',
    },
    mx_general: {
      title: 'Generel grænse',
      allowed:
        'Lægeudgifter, briller, sundhedsforsikring, renter på boliglån, skolebus, begravelser og gaver deler den',
      not_allowed:
        'Undervisning, pensionsopsparing og udgifter til handicap, som har hver deres grænse',
    },
    tr_schooling: {
      title: 'Uddannelse & sundhed',
      allowed: 'Begge deler en tiendedel af indkomsten på din selvangivelse',
      not_allowed: 'Forsikringspræmier, som har deres egen grænse',
    },
  },
  lines: {
    hk_basic: {
      title: 'Grundfradrag',
      allowed: 'Alle, der beskattes af en løn i Hongkong',
    },
    hk_married: {
      title: 'Fradrag for gift',
      allowed: 'En ægtefælle uden løn\nPar, der beskattes sammen',
    },
    hk_child: {
      title: 'Børnefradrag',
      allowed:
        'Ugifte børn under 18\nOp til 24 under fuldtidsuddannelse\nDobbelt beløb i de to første skatteår',
    },
    hk_single_parent: {
      title: 'Fradrag for enlig forsørger',
      allowed: 'Eneansvar eller hovedansvar for et barn, du trækker fra for',
    },
    hk_parent: {
      title: 'Forældre og bedsteforældre',
      allowed: 'Bor i Hongkong, 55 år eller ældre\nDobbelt beløb, når de bor hos dig',
    },
    hk_sibling: {
      title: 'Brødre og søstre',
      allowed: 'Ugifte og hovedsageligt i din pleje, efter reglerne for et barns alder',
    },
    hk_disabled: {
      title: 'Personligt handicapfradrag',
      allowed: 'Alle, der er berettiget til Disability Allowance',
    },
    hk_disabled_dependant: {
      title: 'Handicappede forsørgede',
      allowed: 'Familie, du trækker fra for, som er berettiget til Disability Allowance',
    },
    hk_education: {
      title: 'Selvuddannelse',
      allowed:
        'Undervisning på et arbejdsrelateret kursus hos en anerkendt udbyder\nEksamensgebyrer for en erhvervskvalifikation',
      not_allowed:
        'Hobbykurser og private lærere\nGebyrer, som din arbejdsgiver eller en fond har betalt tilbage',
    },
    hk_rent: {
      title: 'Husleje',
      allowed:
        'Husleje for din primære bolig efter en stemplet lejekontrakt\nFællesudgifter, der er med i huslejen',
      not_allowed: 'Offentlig bolig\nEn udlejer, der er familie, eller dit eget selskab',
    },
    hk_home_loan: {
      title: 'Renter på boliglån',
      allowed: 'Din andel af renterne på den bolig, du bor i\nI 20 skatteår i alt',
      not_allowed: 'Afdrag på selve lånet\nRenter fra før, du flyttede ind',
    },
    hk_mpf: {
      title: 'MPF-bidrag',
      allowed: 'Dine egne obligatoriske 5 %\nORSO-bidrag op til samme beløb',
      not_allowed: 'Din arbejdsgivers 5 %\nOrdinære frivillige bidrag',
    },
    hk_vhis: {
      title: 'Frivillig sundhedsforsikring (VHIS)',
      allowed:
        'Præmier for en certificeret VHIS-ordning\nOrdninger for din ægtefælle, dine børn, forældre eller søskende',
      not_allowed:
        'Sundhedsdækning, der ikke er en certificeret VHIS-ordning\nLivsforsikringsdelen af en police',
    },
    hk_annuity: {
      title: 'Livrente & frivillige MPF-bidrag',
      allowed: 'Indbetalinger på din egen TVC-konto\nPræmier for en certificeret udskudt livrente',
      not_allowed: 'Almindelige frivillige MPF-bidrag\nLivrenter, der ikke er certificeret',
    },
    hk_care_home: {
      title: 'Plejehjem til forældre',
      allowed: 'Værelse, mad og pleje på et godkendt plejehjem i Hongkong',
      not_allowed:
        'Lægeregninger, der opkræves via plejehjemmet\nEn forælder, du også trækker fradraget fra for',
    },
    hk_fertility: {
      title: 'Fertilitetsbehandling',
      allowed:
        'IVF og tilhørende undersøgelser og medicin på et godkendt center i Hongkong, med centrets underskrevne bevis',
      not_allowed: 'Behandling uden for Hongkong\nNedfrysning af æg uden lægelig grund',
    },
    hk_work_costs: {
      title: 'Udgifter til dit arbejde',
      allowed:
        'Kontingent til én faglig organisation, som dit job kræver\nVask af en uniform, du skal bære',
      not_allowed: 'Rejser til og fra arbejde\nAlt, hvad din arbejdsgiver betaler tilbage',
    },
    hk_let_interest: {
      title: 'Lånerenter på en udlejet bolig',
      allowed: 'Renter på det lån, der købte den bolig, du udlejer',
      not_allowed: 'Måneder, hvor den stod tom, eller du boede der\nAfdrag på selve lånet',
    },
    hk_rental_expense: {
      title: 'Ejendomsskat og tabt husleje',
      allowed: 'Ejendomsskat, du har betalt som ejer\nHusleje, du ikke længere kan opkræve',
      not_allowed:
        'Reparationer og administrationsgebyrer: en femtedel af huslejen trækkes fra til dem',
    },
    hk_donations: {
      title: 'Gaver til velgørenhed',
      allowed:
        "Penge givet til velgørende organisationer på IRD's liste eller til staten til velgørenhed",
      not_allowed: 'Billetter til lotteri, shows og basarer\nGaver under 100 HK$ i hele året',
    },
    vn_self: {
      title: 'Dit eget fradrag',
      allowed: 'Alle bosiddende med løn, for hele året',
    },
    vn_dependants: {
      title: 'Forsørgede',
      allowed: 'Hver registreret forsørget, for hele året',
    },
    vn_insurance: {
      title: 'Obligatorisk forsikring',
      allowed: 'Social-, sundheds- og arbejdsløshedsforsikring, der trækkes af din løn',
      not_allowed: 'Din arbejdsgivers andel',
    },
    vn_medical: {
      title: 'Lægeudgifter',
      allowed:
        'Behandling i Vietnam, der står på sygeforsikringens liste, af dig eller en forsørget\nFakturaen og hospitalets udgiftsoversigt',
      not_allowed:
        'Behandling uden for den liste eller i udlandet\nDet, forsikring eller din arbejdsgiver har betalt\nEn selvangivelse, din arbejdsgiver afregner',
    },
    vn_tuition: {
      title: 'Undervisning',
      allowed:
        'Gebyrer fra børnehave til universitet eller et erhvervskursus\nFor dig eller en forsørget, med en faktura',
      not_allowed:
        'Skoler i udlandet og udgifter, der ikke er undervisning\nEn selvangivelse, din arbejdsgiver afregner',
    },
    vn_pension_life: {
      title: 'Pension & livsforsikring',
      allowed:
        'Frivillige pensionspolicer og livsforsikringspræmier\nDet, din arbejdsgiver betaler ind på dem for dig, tæller med i grænsen',
      not_allowed: 'Sundhedsdækning og opsparingsprodukter',
    },
    vn_voluntary_insurance: {
      title: 'Frivillig offentlig forsikring',
      allowed:
        'Frivillig social- eller sundhedsforsikring, du selv køber\nAnsvarsforsikring, som dit fag kræver',
      not_allowed: 'Privat sundhedsforsikring\nDen del, staten betaler',
    },
    vn_charity: {
      title: 'Gaver til velgørenhed',
      allowed:
        'Statsanerkendte velgørenheds- og studiefonde\nHjem for børn, handicappede eller ældre',
      not_allowed: 'Penge givet direkte til en person',
    },
    vn_hardship: {
      title: 'Katastrofe & alvorlig sygdom',
      allowed:
        'Reparationer efter brand, oversvømmelse eller ulykke\nBehandling af en opført alvorlig sygdom, når skattemyndigheden er enig',
      not_allowed: 'Udgifter, der også trækkes fra som lægeudgifter\nDet, forsikringen dækkede',
    },
    kr_employment: {
      title: 'Beskæftigelsesfradrag',
      allowed: 'Alle med løn, efter en lønskala',
    },
    kr_people: {
      title: 'Dig og din familie',
      allowed:
        'Dig, en ægtefælle, forældre og børn med lav indkomst\nMere for 70 eller ældre, et handicap eller en enlig forsørger',
    },
    kr_family_credit: {
      title: 'Børn & ægteskab',
      allowed:
        'Børn født senest 2016\nEn fødsel, adoption eller et ægteskab i året, hvor loven giver et nedslag',
    },
    kr_pension: {
      title: 'Folkepension',
      allowed: 'Din egen andel, som den står på din lønattest',
      not_allowed: 'Din arbejdsgivers andel',
    },
    kr_social: {
      title: 'Sundheds- & arbejdsforsikring',
      allowed: 'Din egen andel af sundheds-, langtidspleje- og arbejdsløshedsforsikring',
      not_allowed: 'Din arbejdsgivers andel',
    },
    kr_credit_card: {
      title: 'Kreditkort',
      allowed:
        'Dagligt forbrug over en fjerdedel af din løn\nDin ægtefælles, forældres og børns kort, hvis de tjener lidt\nFra 2027 også bus- og togbilletter',
      not_allowed:
        'El, vand, varme, skatter og nye biler\nSkolepenge, forbrug i udlandet eller en bror eller søsters kort',
    },
    kr_debit_card: {
      title: 'Betalingskort & kontantkvitteringer',
      allowed:
        'Betalingskort og kontanter med en kontantkvittering (현금영수증)\nFra 2027 også bus- og togbilletter',
      not_allowed:
        'El, vand, varme, skatter og nye biler\nDet, du allerede regner som husleje eller forsikring',
    },
    kr_culture: {
      title: 'Kultur & sport',
      allowed: 'Bøger, film, forestillinger og museer\nAdgang til fitness og svømmehal',
      not_allowed:
        'Undervisning og personlig træning\nBøger købt med et kort, der allerede er talt med ovenfor\nDen højere sats i 2026, for løn over 70 mio. ₩',
    },
    kr_market: {
      title: 'Traditionelle markeder',
      allowed: 'Køb på et registreret traditionelt marked',
      not_allowed: 'Supermarkeder og webshops',
    },
    kr_transport: {
      title: 'Offentlig transport',
      allowed: 'Busser, metro og tog',
      not_allowed: 'Taxaer og flyrejser',
    },
    kr_housing_savings: {
      title: 'Boligopsparing',
      allowed: 'Indbetalinger på en 주택청약종합저축-konto',
      not_allowed:
        'En konto, der er lukket for tidligt\nEn husstand, der ejer en bolig, eller løn over 70 mio. ₩',
    },
    kr_jeonse: {
      title: 'Jeonse-lån',
      allowed: 'Afdrag og renter på et lån til dit depositum',
      not_allowed: 'Et lån, der er taget mere end tre måneder efter indflytning',
    },
    kr_mortgage: {
      title: 'Renter på boliglån',
      allowed: 'Renter på dit eget lån til din eneste bolig',
      not_allowed:
        'Afdrag på selve lånet\nEn andenbolig eller en bolig over prisgrænsen\nFra 2027 et nyt lån på en bolig, du ikke bor i',
    },
    kr_rent: {
      title: 'Månedlig husleje',
      allowed:
        'Husleje for en lejlighed, officetel eller goshiwon, hvor du er registreret\nOverførsler og lejekontrakten som bevis\nFra 2027 får unge ansatte 17 %, det tæller ikke med her',
      not_allowed:
        'Depositum\nLøn over 80 mio. ₩ eller indkomst af alle slags over 70 mio. ₩\nEn bolig på over 85 m² med en officiel pris over 400 mio. ₩\nHusleje, der regnes som kortforbrug',
    },
    kr_umbrella: {
      title: 'Yellow Umbrella',
      allowed: 'Indbetalinger til 노란우산 fra selvstændige',
      not_allowed: 'Indbetalinger for en anden',
    },
    kr_growth_fund: {
      title: 'Nationalt vækstfond',
      allowed: 'Indbetalinger på 국민성장펀드-kontoen siden maj 2026',
      not_allowed:
        'Penge, der er hævet inden for tre år\nAlle med over 20 mio. ₩ i renter og udbytte i et af de seneste tre år',
    },
    kr_medical_self: {
      title: 'Læge: dig, 65+, små børn',
      allowed:
        'Hospital og medicin til dig, alle på 65 eller ældre, børn under 6 den 1. januar eller en handicappet slægtning\nBriller og et barselscenter, op til deres grænser',
      not_allowed: 'Det, forsikring har betalt tilbage\nKosmetisk kirurgi og kosttilskud',
    },
    kr_medical_family: {
      title: 'Læge: resten af familien',
      allowed: 'Hospital og medicin til en ægtefælle, børn og andre, du forsørger',
      not_allowed: 'Det, forsikring har betalt tilbage\nKosmetisk kirurgi og kosttilskud',
    },
    kr_fertility: {
      title: 'Fertilitetsbehandling',
      allowed: 'Behandling og ordineret medicin mod infertilitet',
      not_allowed: 'Udgifter, som et offentligt program har betalt',
    },
    kr_education_self: {
      title: 'Din egen uddannelse',
      allowed:
        'Universitet, kandidatuddannelse og anerkendt erhvervsuddannelse\nAfdrag på dit eget studielån',
      not_allowed: 'Sprog- og hobbykurser\nDet, din arbejdsgiver har betalt',
    },
    kr_education_school: {
      title: 'Skole & børnehave',
      allowed:
        'Gebyrer, mad og uniformer, op til en grænse for hvert barn\nBørnehave samt kunst- og sportskurser for de yngste',
      not_allowed: 'Private akademier for elever',
    },
    kr_education_university: {
      title: 'Universitetsgebyrer for familien',
      allowed:
        'Undervisning for et barn, en ægtefælle, en bror eller en søster, uanset hvad de tjener',
      not_allowed:
        'Kandidatuddannelse for familien\nDet, et stipendium eller den studerendes eget lån har betalt',
    },
    kr_insurance: {
      title: 'Forsikring',
      allowed: 'Liv-, ulykkes- og bilforsikring til dig eller en forsørget',
      not_allowed: 'Opsparingspolicer\nPolicer på en, der ikke er forsørget',
    },
    kr_pension_savings: {
      title: 'Pensionsopsparing',
      allowed: 'Dine indbetalinger på en 연금저축-konto',
      not_allowed: 'En ægtefælles konto',
    },
    kr_irp: {
      title: 'Pensionskonto (IRP)',
      allowed:
        'Dine egne indbetalinger på en IRP eller DC-ordning\nFra 2027 får unge ansatte 15 %, det tæller ikke med her',
      not_allowed: 'Din arbejdsgivers andel',
    },
    kr_donations: {
      title: 'Gaver til velgørenhed',
      allowed: 'Registrerede velgørende organisationer og fagforeningskontingent',
      not_allowed: 'Slægtsforeninger og skolesammenkomster',
    },
    kr_hometown: {
      title: 'Gave til hjemstavnen',
      allowed:
        'Din egen gave til en by, der ikke er der, hvor du bor\nFra 2027 giver gaver til nogle regioner mere, det tæller ikke med her',
      not_allowed: 'En gave i en andens navn',
    },
    kr_political: {
      title: 'Politisk gave',
      allowed: 'Din egen gave til et parti eller dets støtteforening',
      not_allowed: 'En virksomheds gave',
    },
    th_expenses: {
      title: 'Udgifter til beskæftigelse',
      allowed: 'Løn og freelancehonorarer: halvdelen af dem, op til en grænse',
    },
    th_senior: {
      title: '65 eller ældre, eller handicappet',
      allowed: 'Trækkes fra din indkomst først',
    },
    th_self: {
      title: 'Personfradrag',
      allowed: 'Alle, der indberetter',
    },
    th_spouse: {
      title: 'Ægtefælle',
      allowed: 'En lovlig ægtefælle uden indkomst, eller på en fælles selvangivelse',
    },
    th_children: {
      title: 'Børn',
      allowed: 'Mere for andet barn eller senere, født fra 2018',
    },
    th_parents: {
      title: 'Forældre',
      allowed: '60 år eller ældre med lav indkomst, én gang for hver forælder',
    },
    th_disabled: {
      title: 'Handicappede forsørgede',
      allowed: 'Personer, hvis handicapkort angiver dig som plejer',
    },
    th_social: {
      title: 'Socialsikring',
      allowed: 'Dine egne bidrag efter paragraf 33, 39 eller 40',
      not_allowed: 'Din arbejdsgivers andel',
    },
    th_provident_fund: {
      title: 'Pensionsfond (provident fund)',
      allowed: 'Dine egne indbetalinger til en provident fund eller en privat lærerfond',
      not_allowed: 'Din arbejdsgivers bidrag',
    },
    th_life: {
      title: 'Livsforsikring',
      allowed: 'Thailandske policer på ti år eller længere',
      not_allowed:
        'Tillægsdækninger\nPolicer, der betaler over en femtedel af præmien tilbage hvert år',
    },
    th_health: {
      title: 'Sundhedsforsikring',
      allowed: 'Din egen sundhedspolice',
      not_allowed: 'Lægeregninger\nEn ægtefælles eller et barns police',
    },
    th_parents_health: {
      title: 'Forældres sundhedsforsikring',
      allowed:
        'Sundhedspolicer til forældre med lav indkomst\nÉn grænse for dem alle, delt med søskende, der betaler',
      not_allowed: 'Din ægtefælles forældre, når din ægtefælle har indkomst',
    },
    th_rmf: {
      title: 'RMF',
      allowed: 'Andele købt i år, holdt i fem år og til du er 55',
      not_allowed: 'Andele flyttet over fra en provident fund',
    },
    th_annuity: {
      title: 'Livrenteforsikring',
      allowed:
        'Livrentepolicer på ti år eller længere, der udbetaler fra 55 år\nDe bruger først det rum, der er tilbage under livsforsikringen',
      not_allowed: 'Almindelig livsforsikring',
    },
    th_nsf: {
      title: 'National Savings Fund',
      allowed: 'Dine egne indbetalinger til กอช.',
      not_allowed: 'Statens bidrag',
    },
    th_thai_esg: {
      title: 'Thai ESG',
      allowed: 'Andele købt senest 31. december og holdt i de krævede år',
      not_allowed: 'SSF og almindelige fonde',
    },
    th_mortgage: {
      title: 'Renter på boliglån',
      allowed:
        'Renter på et lån med sikkerhed i den bolig, du bor i\nDelt ligeligt mellem medlåntagere',
      not_allowed: 'Afdrag på selve lånet',
    },
    th_maternity: {
      title: 'Svangerskabsomsorg & fødsel',
      allowed: 'Undersøgelser, medicin og fødslen, med kvitteringer',
      not_allowed: 'Det, socialsikring eller forsikring har betalt',
    },
    th_solar: {
      title: 'Solceller på taget',
      allowed: 'Ét nettilsluttet anlæg på op til 10 kW derhjemme, med en e-Tax-faktura',
      not_allowed: 'Anlæg uden nettilslutning\nPapirfakturaer',
    },
    th_flood_home: {
      title: 'Oversvømmelse: bolig',
      allowed:
        'Reparationer og materialer efter en oversvømmelse fra 15. maj i et erklæret katastrofeområde',
      not_allowed: 'Møbler og apparater, der ikke er fastgjort\nSkader uden for et erklæret område',
    },
    th_flood_car: {
      title: 'Oversvømmelse: bil',
      allowed:
        'Reparation af en bil eller motorcykel efter en oversvømmelse fra 15. maj i et erklæret katastrofeområde',
      not_allowed: 'Skader uden for et erklæret område',
    },
    th_new_home: {
      title: 'Opførelse af en ny bolig',
      allowed:
        'Det, du har betalt en momsregistreret byggevirksomhed fra 9. april 2024 til 31. december 2025, i det år huset bliver færdigt\nKun hele millioner tæller',
      not_allowed:
        'Alt, der er betalt siden januar 2026\nArbejde påbegyndt uden for de datoer, og renovering',
    },
    th_art: {
      title: 'Thailandsk kunst',
      allowed:
        'Billedkunst af nationale kunstnere, Silpathorn-kunstnere eller registrerede kunstnere, med en skattefaktura',
      not_allowed: 'Værker af andre kunstnere, og souvenirs',
    },
    th_political: {
      title: 'Gave til et politisk parti',
      allowed:
        'Gaver fra thailandske statsborgere til et registreret parti\nFra 2027 kun via e-Donation',
      not_allowed: 'Gaver fra en virksomhed',
    },
    th_donations_double: {
      title: 'Gaver, der tæller dobbelt',
      allowed:
        'Skoler, universiteter, statslige hospitaler, idrætsorganisationer og opførte fonde\nKun via e-Donation',
      not_allowed: 'En gave, du allerede tæller med nedenfor',
    },
    th_donations: {
      title: 'Andre gaver',
      allowed: 'Templer, fonde og velgørende organisationer, via e-Donation',
      not_allowed:
        'Papirkvitteringer fra dem siden januar 2026\nEn ægtefælles gaver, når din ægtefælle ikke har indkomst',
    },
    jp_employment: {
      title: 'Beskæftigelsesfradrag',
      allowed: 'Alle med løn, efter en skala',
    },
    jp_basic: {
      title: 'Grundfradrag',
      allowed: 'Alle, mindre når indkomsten stiger',
    },
    jp_spouse: {
      title: 'Ægtefælle',
      allowed:
        'En lovlig ægtefælle med lav løn, så længe din egen indkomst er 10 mio. ¥ eller derunder',
    },
    jp_relatives: {
      title: 'Forsørgede',
      allowed: 'Slægtninge på 16 eller ældre med lav indkomst\nMere fra 19 til 22 og fra 70',
    },
    jp_disability: {
      title: 'Handicap',
      allowed:
        'Dig, eller en ægtefælle eller slægtning, du forsørger, og som tjener op til 1,36 mio. ¥\nEt handicapbevis, eller fra 65 år kommunens anerkendelse',
    },
    jp_alone: {
      title: 'Enlig forsørger eller enke',
      allowed: 'Opdrager et barn alene, eller enke, med indkomst op til 5 mio. ¥',
    },
    jp_working_student: {
      title: 'Studerende med arbejde',
      allowed: 'Studerende med en lille indkomst af sin egen',
    },
    jp_social: {
      title: 'Socialforsikring',
      allowed:
        'Pensions-, sundheds-, plejeforsikring og arbejdsløshedsforsikring, du har betalt\nOgså din families, hvis du betalte den',
      not_allowed: 'Præmier, der trækkes af en slægtnings pension',
    },
    jp_ideco: {
      title: 'iDeCo',
      allowed: 'Dine egne indbetalinger, trukket i kalenderåret',
      not_allowed:
        'Indbetalinger til en ægtefælles iDeCo\nDin arbejdsgivers bidrag, som også sænker din egen grænse',
    },
    jp_mutual_aid: {
      title: 'Gensidig hjælp for små virksomheder',
      allowed: 'Dine egne indbetalinger til 小規模企業共済',
      not_allowed: 'Indbetalinger for en anden',
    },
    jp_life: {
      title: 'Livsforsikring',
      allowed: 'Præmier ifølge forsikringsselskabets attest, kontrakter fra 2012',
      not_allowed: 'Policeudbytte, du har modtaget\nOpsparingspolicer under fem år',
    },
    jp_life_medical: {
      title: 'Syge- & plejeforsikring',
      allowed: 'Hospitals-, kræft- og plejepolicer, kontrakter fra 2012',
      not_allowed: 'Offentlig sundhedsforsikring, som kommer ovenfor',
    },
    jp_life_pension: {
      title: 'Privat pensionsforsikring',
      allowed: 'Policer med pensionstillægget (税制適格特約)',
      not_allowed: 'Variable livrenter uden tillægget',
    },
    jp_earthquake: {
      title: 'Jordskælvsforsikring',
      allowed: 'Dækning af den bolig, du bor i, og din indbo',
      not_allowed: 'Brandforsikringsdelen',
    },
    jp_medical: {
      title: 'Lægeudgifter',
      allowed:
        'Behandling, ordineret medicin og tandpleje for den familie, du bor sammen med\nTog eller bus til hospitalet',
      not_allowed: 'Helbredsundersøgelser og vitaminer\nBenzin og parkering',
    },
    jp_self_medication: {
      title: 'Selvmedicinering',
      allowed: 'Medicin, der er mærket til denne ordning, fra et apotek',
      not_allowed:
        'Sammen med lægeudgifter: kun én af dem tæller\nEt år uden helbredsundersøgelse eller vaccination',
    },
    jp_casualty: {
      title: 'Katastrofe & tyveri',
      allowed: 'Det, en katastrofe eller et tyveri har kostet dig, efter forsikring',
      not_allowed: 'Svindel\nFeriehuse og værdigenstande',
    },
    jp_donations: {
      title: 'Furusato og andre gaver',
      allowed:
        'Furusato nozei og gaver til godkendte organisationer\nStørstedelen af furusato nozei trækkes fra næste års bopælsskat, vises ikke her',
      not_allowed:
        'Gaver under one-stop-ordningen, hvis du ikke indberetter en selvangivelse\nBetalinger for at komme ind på en skole',
    },
    jp_npo: {
      title: "Gaver til certificerede NPO'er",
      allowed:
        "Certificerede NPO'er og almennyttige organisationer, når nedslaget er bedre end fradraget",
      not_allowed: 'Furusato-gaver\nEn gave, du allerede tæller med ovenfor',
    },
    jp_home_loan: {
      title: 'Nedslag for boliglån',
      allowed:
        'Lånets restgæld ved årets udgang, fra din långivers attest\nDet, der er til overs, trækkes fra bopælsskatten, vises ikke her',
      not_allowed: 'Lån fra familie eller under ti år\nEt år, hvor du ikke bor i boligen',
    },
    tw_interest: {
      title: 'Bankrenter',
      allowed: 'Renter af bankindskud, før skat',
      not_allowed:
        'Renter på postkontorets bankbog\nObligations- og vekselrenter, beskattet ved kilden',
    },
    tw_dividends: {
      title: 'Udbytte',
      allowed: 'Udbytte fra taiwanske selskaber, før skat',
      not_allowed: 'Udbytte fra udlandet',
    },
    tw_exemption: {
      title: 'Personlige fradrag',
      allowed:
        'Dig, din ægtefælle og hver forsørget\nMere fra 70 og for dine egne mindreårige børn',
    },
    tw_standard: {
      title: 'Standardfradrag',
      allowed: 'Alle, der ikke specificerer mere',
    },
    tw_salary: {
      title: 'Lønfradrag',
      allowed: 'Hver lønmodtager med en løn',
    },
    tw_savings: {
      title: 'Opsparingsfradrag',
      allowed: 'Renter af bankindskud, for husstanden',
    },
    tw_disability: {
      title: 'Handicap',
      allowed: 'Alle i husstanden med et handicapkort',
    },
    tw_preschool: {
      title: 'Børn under skolealderen',
      allowed: 'Dine egne børn på 6 eller derunder, mere fra det andet',
    },
    tw_care: {
      title: 'Langtidspleje',
      allowed:
        'Plejeniveau 2 til 8 med brug af ydelserne, 90 dage på plejehjem, eller ret til en udenlandsk plejer\nIndtil en indkomst beskattes med 20 %, eller udbytte med 28 %',
    },
    tw_living: {
      title: 'Forskel på leveomkostninger',
      allowed: 'Den del af de basale leveomkostninger, som dine andre fradrag ikke dækker',
    },
    tw_rent: {
      title: 'Husleje',
      allowed: 'Husleje for din bolig eller for et studerende barn\nEt kollegium',
      not_allowed:
        'Den del, der dækkes af et huslejetilskud\nEn bolig brugt til erhverv eller i udlandet',
    },
    tw_tuition: {
      title: 'Universitetsundervisning',
      allowed: 'Gebyrer for et barn på universitet eller college, også i udlandet',
      not_allowed:
        'Dine egne eller din ægtefælles gebyrer\nDet åbne universitet og de første tre år af et femårigt college\nDet, staten betalte af dem',
    },
    tw_social: {
      title: 'Sundheds- & socialforsikring',
      allowed:
        'National sygesikring, arbejdsforsikring og national pensionsforsikring for dig, din ægtefælle, forældre og børn',
      not_allowed: 'Din arbejdsgivers andel',
    },
    tw_insurance: {
      title: 'Liv- & sundhedsforsikring',
      allowed: 'Liv-, syge- og ulykkespolicer, op til en grænse for hver forsikret person',
      not_allowed: 'Bil- og husforsikring\nPolicer på søskende',
    },
    tw_medical: {
      title: 'Læge & fødsel',
      allowed:
        'Offentlige hospitaler og klinikker eller dem med sundhedsforsikringsaftale, for alle i husstanden',
      not_allowed: 'Det, forsikring har betalt\nKosmetisk behandling og barselscentre',
    },
    tw_mortgage: {
      title: 'Renter på boliglån',
      allowed:
        'Renter på banklånet til din egen bolig, hvor en af jer er registreret, over dit opsparingsfradrag',
      not_allowed: 'Renovering og forbrugslån\nEn bolig, du udlejer',
    },
    tw_disaster: {
      title: 'Katastrofetab',
      allowed: 'Tab ved tyfon, jordskælv eller brand, med skattemyndighedens attest',
      not_allowed: 'Det, forsikring eller nødhjælp dækkede',
    },
    tw_charity: {
      title: 'Gaver til velgørenhed',
      allowed: 'Registrerede velgørende organisationer, fonde og kulturforeninger',
      not_allowed: 'Gaver til en person\nIkke registrerede foreninger',
    },
    tw_government: {
      title: 'Gaver til det offentlige',
      allowed: 'Offentlige organer og de væbnede styrker',
      not_allowed: 'Private velgørende organisationer',
    },
    tw_political: {
      title: 'Politiske gaver',
      allowed: 'Registrerede kandidater, op til 100.000 NT$ hver, partier og politiske grupper',
      not_allowed: 'Partier med under 1 % af stemmerne ved sidste valg',
    },
    gb_interest: {
      title: 'Renter på opsparing',
      allowed: 'Renter fra banker og building societies',
      not_allowed: 'ISA-renter',
    },
    gb_dividends: {
      title: 'Udbytte',
      allowed: 'Udbytte fra aktier og fonde',
      not_allowed: 'Udbytte i en ISA eller pension',
    },
    gb_personal: {
      title: 'Personal Allowance',
      allowed: 'Alle, mindre når indkomsten går over 100.000 £',
    },
    gb_marriage: {
      title: 'Marriage Allowance',
      allowed:
        'Overført af en ægtefælle eller registreret partner, mens du betaler basissats (i Skotland op til mellemsatsen)',
    },
    gb_blind: {
      title: "Blind Person's Allowance",
      allowed:
        'Alle, der er registreret som stærkt synshandicappede\nI Skotland og Nordirland alle, der ikke kan udføre arbejde, der kræver, at man kan se',
    },
    gb_subscriptions: {
      title: 'Faglige kontingenter',
      allowed: "Organisationer på HMRC's List 3, som et sygeplejeregister",
      not_allowed: 'Livsvarigt medlemskab\nKontingenter, din arbejdsgiver har betalt',
    },
    gb_uniform: {
      title: 'Uniform & værktøj',
      allowed: "HMRC's faste sats for dit job, eller vask og reparationer, du har betalt",
      not_allowed: 'Hverdagstøj, selv om du kun bruger det på arbejde',
    },
    gb_mileage: {
      title: 'Kørsel i arbejdet',
      allowed:
        "HMRC's sats for hver mile til kunder eller andre arbejdssteder, minus det, din arbejdsgiver har betalt",
      not_allowed:
        'Pendling\nBrændstof ud over satsen, eller en firmabil\nDen fulde sats ud over 10.000 miles om året: 25 pence derfra, 35 pence fra april 2027',
    },
    gb_travel: {
      title: 'Rejser & udstyr til arbejde',
      allowed: 'Tog, hoteller og udstyr kun til dit arbejde',
      not_allowed: 'Pendling\nDet, din arbejdsgiver har betalt tilbage',
    },
    gb_home_working: {
      title: 'Hjemmearbejde',
      allowed: 'Et fast ugentligt beløb, når dit job ikke har et kontor, du kan bruge',
      not_allowed: 'At vælge at arbejde hjemme',
    },
    gb_pension: {
      title: 'Pensionsindbetalinger',
      allowed: 'Det, du har betalt ind på en personlig pension af beskattet løn',
      not_allowed:
        'Nettolønsordninger og lønofferordninger: allerede trukket fra din løn\nDin arbejdsgivers andel\nMere end 60.000 £ om året i alt, uden ubrugt plads fra de sidste tre år',
    },
    gb_pension_gross: {
      title: 'Pension uden skattefordel',
      allowed: 'Indbetalinger til en ordning, der ikke selv lægger noget til',
      not_allowed: 'Alt, hvad din udbyder allerede har lagt til',
    },
    gb_finance: {
      title: 'Udlejers lånerenter',
      allowed: 'Renter på boliglån og lånegebyrer på boliger, du udlejer',
      not_allowed: 'Afdrag på selve lånet',
    },
    gb_eis: {
      title: 'EIS-aktier',
      allowed: 'Nye aktier med et EIS3-certifikat',
      not_allowed: 'Aktier i din egen arbejdsgiver',
    },
    gb_seis: {
      title: 'SEIS-aktier',
      allowed: 'Nye aktier med et SEIS3-certifikat',
      not_allowed: 'Aktier købt af en anden',
    },
    gb_vct: {
      title: 'VCT-aktier',
      allowed: 'Nye aktier i en Venture Capital Trust',
      not_allowed: 'Aktier købt af en anden',
    },
    gb_gift_aid: {
      title: 'Gaver med Gift Aid',
      allowed: 'Gaver med en Gift Aid-erklæring',
      not_allowed: 'Billetter til arrangementer, lotterier og varer',
    },
    gb_shares: {
      title: 'Aktier eller jord til velgørenhed',
      allowed: 'Børsnoterede aktier eller britisk jord givet til en velgørende organisation',
      not_allowed: 'Gaver til en sportsklub',
    },
    ie_dividends: {
      title: 'Udbytte',
      allowed: 'Irsk udbytte før de 25 %, der trækkes fra det: de 25 % regnes som betalt',
      not_allowed:
        'Udbytte fra udlandet: det er anden indkomst\nIndskudsrenter og irske fonde, beskattet for sig',
    },
    ie_personal: {
      title: 'Personligt nedslag',
      allowed: 'Alle, to gange for et par, der beskattes sammen',
    },
    ie_work_credit: {
      title: 'Lønmodtager- & erhvervsnedslag',
      allowed: 'Hver af jer med løn eller overskud',
    },
    ie_widowed: {
      title: 'Nedslag for enke/enkemand',
      allowed: 'En enke eller enkemand uden nedslag for enlig forsørger',
    },
    ie_single_parent: {
      title: 'Nedslag for enlig forsørger',
      allowed: 'Et barn, der bor hos dig, og et bredere standardbånd',
    },
    ie_home_carer: {
      title: 'Nedslag for hjemmepasning',
      allowed: 'En ægtefælle, der passer hjemmet, når det slår det bredere bånd',
    },
    ie_incapacitated: {
      title: 'Barn med varigt handicap',
      allowed: 'Hvert barn, der varigt ikke kan forsørge sig selv',
    },
    ie_relatives: {
      title: 'Forsørgede slægtninge',
      allowed: 'Slægtninge med en lille indkomst, som du forsørger',
    },
    ie_age: {
      title: 'Alderdomsnedslag',
      allowed: 'Dig eller din ægtefælle, 65 eller ældre',
    },
    ie_blind: {
      title: 'Nedslag for blinde',
      allowed: 'Med en øjenlæges attest',
    },
    ie_landlord: {
      title: 'Rental Income Relief',
      allowed: 'En femtedel af dit udlejningsoverskud, op til en grænse',
    },
    ie_health: {
      title: 'Sundhedsudgifter',
      allowed:
        'Regninger fra læge, speciallæge og hospital, ordineret medicin\nKroner, rodbehandlinger og tandbøjler, med Form Med 2',
      not_allowed:
        'Fyldninger, tandrensning, øjentest og briller\nDet, forsikring har betalt tilbage',
    },
    ie_rent: {
      title: 'Husleje',
      allowed: 'Din bolig, eller et studerende barns i undervisningsperioden',
      not_allowed:
        'Depositum og regninger\nLejemål med HAP eller RAS, eller med en slægtning som udlejer',
    },
    ie_tuition: {
      title: 'Studiegebyrer',
      allowed: 'Undervisning og studiebidrag\nKun den del over et årligt beløb tæller',
      not_allowed:
        'Tilmeldings- og eksamensgebyrer\nDet, et stipendium eller en arbejdsgiver har betalt',
    },
    ie_mortgage: {
      title: 'Renter på boliglån',
      allowed:
        'Hvor meget mere rente du betalte end i 2022, på din primære bolig\nEn restgæld på 80.000 til 500.000 € ved udgangen af 2022',
      not_allowed: 'Udlejningsejendom\nAlle renterne: kun stigningen tæller',
    },
    ie_employer_insurance: {
      title: 'Sundhedsforsikring fra arbejde',
      allowed: 'Den præmie, din arbejdsgiver har betalt for dig og din familie',
      not_allowed: 'En police, du selv betaler: den er allerede billigere',
    },
    ie_pension: {
      title: 'Pensionsindbetalinger',
      allowed: "AVC'er, en PRSA eller RAC, du selv har betalt",
      not_allowed: 'Det, lønnen allerede tog før skat\nDin arbejdsgivers bidrag\nMy Future Fund',
    },
    ie_flat_rate: {
      title: 'Faste udgifter',
      allowed: 'Det faste beløb for dit job på Revenues liste, som sygeplejerske eller lærer',
      not_allowed: 'Job, der ikke står på listen',
    },
    ie_remote: {
      title: 'Hjemmearbejde',
      allowed: 'El, varme og bredbånd for de dage, du arbejdede hjemme',
      not_allowed: 'Bærbare computere og møbler\nDet, din arbejdsgiver har betalt til det',
    },
    ie_work_costs: {
      title: 'Andre jobudgifter',
      allowed: 'Lovpligtig registrering, værktøj og uniformer, som dit job kræver',
      not_allowed: 'Pendling, kurser og fagforeningskontingent',
    },
    ie_nursing_home: {
      title: 'Plejehjem',
      allowed: 'Gebyrer, du betaler for pleje med sygepleje døgnet rundt',
      not_allowed: "HSE's del af Fair Deal",
    },
    ie_carer: {
      title: 'Ansættelse af en plejer',
      allowed: 'En, du ansætter til at passe en uarbejdsdygtig slægtning',
      not_allowed: 'Husholdersker\nUdgifter, HSE har betalt',
    },
    ie_income_protection: {
      title: 'Indkomstsikring',
      allowed: 'Godkendte policer, der erstatter din løn ved sygdom',
      not_allowed: 'Præmier, lønnen allerede tog før skat',
    },
    ie_maintenance: {
      title: 'Underholdsbidrag',
      allowed: 'Betalinger til en tidligere partner efter en retskendelse eller aftale',
      not_allowed: 'Betalinger for børn\nFrivillige betalinger',
    },
    us_interest: {
      title: 'Renter & almindeligt udbytte',
      allowed: 'Bankrenter og udbytte, beskattet med din normale sats',
      not_allowed: 'Renter på kommuneobligationer',
    },
    us_dividends: {
      title: 'Kvalificeret udbytte & langsigtede gevinster',
      allowed: 'Felt 1b på din 1099-DIV\nGevinster på aktiver, der er holdt i mere end et år',
      not_allowed: 'Gevinster på aktiver, der er holdt i et år eller mindre',
    },
    us_standard: {
      title: 'Standardfradrag',
      allowed: 'Alle, der ikke specificerer mere\nMere ved 65, eller når du er blind',
    },
    us_senior: {
      title: 'Seniorfradrag',
      allowed: 'Dig eller din ægtefælle, 65 eller ældre, mindre ved højere indkomst',
    },
    us_se_half: {
      title: 'Halvdelen af selvstændigskat',
      allowed: 'Alle, der betaler selvstændigskat',
    },
    us_qbi: {
      title: 'Fradrag for erhvervsindkomst',
      allowed:
        'En femtedel af dit erhvervsoverskud\nMindre over omkring 200.000 $ i indkomst (400.000 $ for et par) uden ansatte, og mindst inden for jura, sundhed, rådgivning eller finans',
    },
    us_children: {
      title: 'Børnenedslag',
      allowed: 'Børn under 17 med et Social Security-nummer\nEt mindre beløb for andre forsørgede',
    },
    us_earned_income: {
      title: 'Nedslag for arbejdsindkomst',
      allowed:
        'Lav løn eller lavt overskud, mest med børn\nUden børn, fra 25 til 64\nUdbetales, selv når du ikke skylder skat',
    },
    us_charity: {
      title: 'Gaver til velgørenhed',
      allowed:
        'Gaver til en velgørende organisation med kort, check eller via lønnen\nNogle tæller uden specificering',
      not_allowed: 'Gaver til personer eller politiske kampagner\nLotterisedler',
    },
    us_goods: {
      title: 'Skænkede varer',
      allowed:
        'Tøj, møbler og andre ting givet til en velgørende organisation, til deres værdi nu\nAktier, du har ejet i mere end et år, op til 30 % af din indkomst',
      not_allowed: 'Din tid\nGenstande i dårlig stand',
    },
    us_mortgage: {
      title: 'Renter på boliglån',
      allowed: 'Renter på op til 750.000 $ lånt til at købe, bygge eller forbedre din bolig',
      not_allowed: 'Afdrag på selve lånet\nBoligkreditlån brugt på noget andet',
    },
    us_salt: {
      title: 'Stats- & lokalskatter',
      allowed: 'Delstatens indkomst- eller moms-skat og ejendomsskat',
      not_allowed: 'Føderale skatter og lønskatter\nGebyrer for ydelser',
    },
    us_medical: {
      title: 'Lægeudgifter',
      allowed: 'Læger, tandlæger, recepter og præmier, du selv har betalt',
      not_allowed: 'Kosmetisk kirurgi\nPræmier, der trækkes af din løn før skat',
    },
    us_ira: {
      title: 'Traditionel IRA',
      allowed: 'Indbetalinger for året, op til indberetningsfristen',
      not_allowed: 'Indbetalinger til Roth IRA og 401(k)',
    },
    us_student_loan: {
      title: 'Renter på studielån',
      allowed: 'Renter på din 1098-E',
      not_allowed: 'Afdrag på selve lånet\nLån fra familie',
    },
    us_hsa: {
      title: 'Sundhedsopsparing',
      allowed: 'Det, du selv har betalt ind',
      not_allowed: 'Det, din arbejdsgiver eller lønnen har betalt ind\nMåneder på Medicare',
    },
    us_educator: {
      title: 'Udgifter for undervisere',
      allowed: 'Undervisningsmaterialer til lærere og hjælpere, fra førskole til 12. klasse',
      not_allowed: 'Hjemmeundervisning',
    },
    us_se_health: {
      title: 'Sundhedsforsikring for selvstændige',
      allowed: 'Præmier for dig og din familie',
      not_allowed: 'Måneder, hvor en ordning på arbejdet var åben for dig',
    },
    us_se_pension: {
      title: 'SEP IRA',
      allowed: 'Dine indbetalinger til en SEP IRA for din virksomhed',
      not_allowed: 'En Roth-ordning\nIndbetalinger for dine ansatte: de er en erhvervsudgift',
    },
    us_solo_401k: {
      title: 'Solo 401(k)',
      allowed:
        'Dine indbetalinger som ejer og som ansat, når du ikke har andre ansatte end din ægtefælle',
      not_allowed:
        'En Roth-ordning\nDen del af årets grænse, du har brugt i en 401(k) hos en arbejdsgiver',
    },
    us_overtime: {
      title: 'Overarbejde',
      allowed: 'Den ekstra halvdel af en løn med 50 % overarbejdstillæg, i felt 12 på din W-2',
      not_allowed: 'Feriepenge\nOverarbejde, som kun en kontrakt giver',
    },
    us_tips: {
      title: 'Drikkepenge',
      allowed: "Kontante drikkepenge og drikkepenge på kort i job på IRS's liste",
      not_allowed:
        'Automatiske servicegebyrer\nDrikkepenge ud over overskuddet i din egen virksomhed',
    },
    us_car_loan: {
      title: 'Renter på billån',
      allowed: 'En ny, amerikansk samlet bil til eget brug, på et lån fra 2025',
      not_allowed: 'Brugte og leasede biler',
    },
    us_child_care: {
      title: 'Børne- & familiepleje',
      allowed: 'Dagpleje, barnepige eller dagslejr, så du kan arbejde',
      not_allowed: 'Overnatningslejre og skolepenge\nDet, en FSA til pasning har betalt',
    },
    us_college: {
      title: 'College: første fire år',
      allowed: 'Undervisning, gebyrer og kursusbøger for en studerende på mindst halv tid',
      not_allowed:
        'Kost, logi og transport\nEn udbetaling ud over din skat, for de fleste studerende under 24',
    },
    us_learning: {
      title: 'Andre kurser',
      allowed: 'Undervisning i et senere år, kandidatuddannelse eller en jobfærdighed',
      not_allowed: 'En studerende, du trækker collegenedslaget for',
    },
    us_saver: {
      title: 'Opsparingsnedslag',
      allowed: 'Det, du har betalt ind på en IRA eller 401(k), ved lavere indkomst',
      not_allowed: 'Fuldtidsstuderende og forsørgede',
    },
    au_standard: {
      title: 'Standardfradrag',
      allowed: 'Alle med løn, minus de arbejdsudgifter, du trækker fra',
    },
    au_low_income: {
      title: 'Nedslag for lav indkomst',
      allowed: 'Lavere indkomster, beregnet af ATO',
    },
    au_worker: {
      title: 'Nedslag for arbejdende australiere',
      allowed: 'Alle, der betaler skat af løn eller en virksomhed',
    },
    au_senior: {
      title: 'Nedslag for seniorer og pensionister',
      allowed: 'Folkepensionsalder og en lavere indkomst',
    },
    au_small_business: {
      title: 'Nedslag for små virksomheder',
      allowed: 'En del af skatten på dit virksomhedsoverskud',
    },
    au_zone: {
      title: 'Zonenedslag',
      allowed: 'Din faste bopæl i en afsidesliggende zone\nATO lægger mere til for forsørgede',
    },
    au_home: {
      title: 'Hjemmearbejde',
      allowed:
        "ATO's timesats dækker strøm, internet, telefon og kontorartikler\nEn log over dine timer og én regning for hver udgift",
      not_allowed:
        'Husleje og renter på boliglån\nTelefon eller internet, der trækkes fra en anden gang',
    },
    au_car: {
      title: 'Bil til arbejde',
      allowed:
        'Kørsel til kunder eller mellem to job, op til 5.000 km pr. bil\nMere med en kørebog, efter hvad bilen reelt har kostet',
      not_allowed: 'Hjem til arbejde\nEn bil, din arbejdsgiver stiller til rådighed',
    },
    au_travel: {
      title: 'Rejser til arbejde',
      allowed: 'Fly, taxaer og afgifter til arbejde\nHotel og måltider på rejser med overnatning',
      not_allowed: 'Pendling\nDet, din arbejdsgiver har betalt tilbage',
    },
    au_clothing: {
      title: 'Arbejdstøj & vask',
      allowed: 'Uniform med logo, sikkerhedssko og beskyttelsestøj\nVask af dem',
      not_allowed: 'Jakkesæt og almindelige sorte bukser',
    },
    au_study: {
      title: 'Kurser til dit job',
      allowed: 'Kursusgebyrer og lærebøger til det job, du har nu',
      not_allowed: 'HECS-HELP-beløb og lånafdrag\nStudier til en ny karriere',
    },
    au_tools: {
      title: 'Værktøj, telefon & andre udgifter',
      allowed: 'Værktøj og udstyr, for den del du bruger på arbejde\nDyrere ting lidt hvert år',
      not_allowed: 'Alt, din arbejdsgiver har betalt\nBørnepasning og bøder',
    },
    au_union: {
      title: 'Fagforenings- & faglige kontingenter',
      allowed: 'Fagforeningskontingent og faglige medlemskaber\nDe tæller oven i standardfradraget',
      not_allowed: 'Kontingent til sociale klubber',
    },
    au_tax_agent: {
      title: 'Skatterådgiver',
      allowed: 'En registreret rådgivers honorar\nSkatteprogrammer',
      not_allowed: 'Bøder og ATO-renter',
    },
    au_super: {
      title: 'Personlig pension',
      allowed:
        'Indbetalinger fra din bankkonto til din egen fond\nFonden har bekræftet din meddelelse om hensigt\nOver 250.000 $ i indkomst og super tilsammen opkræves yderligere 15 % særskilt',
      not_allowed:
        'Lønofferordninger og din arbejdsgivers andel\nFra 67, medmindre du arbejdede 40 timer på 30 dage; fra 75 slet ikke',
    },
    au_income_protection: {
      title: 'Indkomstsikring',
      allowed: 'Dækning, der erstatter din løn, når du ikke kan arbejde',
      not_allowed: 'Liv- eller traumedækning\nPræmier betalt inde i pensionen',
    },
    au_investment_costs: {
      title: 'Investeringsudgifter',
      allowed: 'Renter på et lån, der købte aktier\nGebyrer for kontoførsel',
      not_allowed: 'Gebyret for en første investeringsplan',
    },
    au_donations: {
      title: 'Gaver til velgørenhed',
      allowed: 'Velgørende organisationer med DGR-status\nGaver via arbejdspladsen',
      not_allowed: 'Lotterisedler og crowdfunding\nGaver til familie',
    },
    au_political: {
      title: 'Politiske gaver',
      allowed:
        'Gaver og kontingent til registrerede partier, op til 1.500 $\nGaver til uafhængige kandidater, op til 1.500 $',
      not_allowed: 'Gaver fra en virksomhed',
    },
    au_spouse_super: {
      title: 'Pension til din ægtefælle',
      allowed: 'Dine egne indbetalinger efter skat til en ægtefælles fond',
      not_allowed: 'Deling af bidrag, du allerede har betalt',
    },
    au_benefits: {
      title: 'Offentlige ydelser',
      allowed: 'JobSeeker, Youth Allowance eller Austudy, også i din øvrige indkomst',
      not_allowed: 'Folkepension og familieydelser',
    },
    au_private_health: {
      title: 'Privat sygeforsikring',
      allowed: 'Præmier for hospital eller tillæg, du har betalt uden rabatten trukket fra',
      not_allowed:
        'Præmier, din forsikringsgiver allerede har sat ned\nLivstidstillæg og lægeregninger',
    },
    au_franking: {
      title: 'Frankeringsnedslag',
      allowed: 'Nedslag på dine udbyttebreve, også i din øvrige indkomst',
      not_allowed:
        'Aktier, der er holdt i under 45 dage, når dine nedslag når op på 5.000 $ om året',
    },
    ca_basic: {
      title: 'Grundlæggende personligt beløb',
      allowed: 'Alle, mindre ved høje indkomster',
    },
    ca_employment: {
      title: 'Canadisk beskæftigelsesbeløb',
      allowed: 'Alle med et job',
    },
    ca_contributions: {
      title: 'CPP & EI',
      allowed: 'Grunddelen af dine bidrag, på din T4',
    },
    ca_cpp: {
      title: 'CPP-forhøjelse',
      allowed: 'Den tilføjede del af dine CPP-bidrag',
    },
    ca_spouse: {
      title: 'Ægtefællebeløb',
      allowed: 'En partner med lav eller ingen indkomst',
    },
    ca_eligible: {
      title: 'Berettiget forsørget',
      allowed: 'Ét barn, der bor hos dig, når du ikke har en partner',
    },
    ca_age: {
      title: 'Alderdomsbeløb',
      allowed: '65 eller ældre, mindre når indkomsten vokser',
    },
    ca_pension: {
      title: 'Pensionsbeløb',
      allowed: 'En privat pension eller RRIF-udbetalinger',
    },
    ca_disability: {
      title: 'Handicapbeløb',
      allowed: 'Alle med en godkendt T2201, og den del, et barn giver videre',
    },
    ca_manitoba: {
      title: 'Familieydelse i Manitoba',
      allowed: 'Dig, en partner og dine børn, mindre når indkomsten stiger',
    },
    ca_saskatchewan: {
      title: 'Familiebeløb i Saskatchewan',
      allowed: 'Hvert barn under 18\nDig, fra 65',
    },
    ca_home_buyers: {
      title: 'Beløb for førstegangskøbere',
      allowed:
        'Din første bolig, i det år du købte den\nÉt beløb for boligen, delt af alle, der købte den',
    },
    ca_workers_benefit: {
      title: 'Arbejdsydelse',
      allowed: 'Lavere løn eller overskud, fra 19\nUdbetales, selv når du ikke skylder skat',
    },
    ca_rrsp: {
      title: 'RRSP',
      allowed:
        'Din egen eller en ægtefælle-RRSP\nIndbetalinger i de første 60 dage af næste år tæller også',
      not_allowed: "TFSA-indskud\nAfdrag på Home Buyers' Plan",
    },
    ca_fhsa: {
      title: 'Opsparing til første bolig',
      allowed: 'Indbetalinger til din egen FHSA senest 31. december',
      not_allowed: 'Overførsler fra en RRSP',
    },
    ca_child_care: {
      title: 'Børnepasning',
      allowed:
        'Dagpleje, barnepige eller dagslejr, så du kan arbejde\nTrækkes fra af den partner, der tjener mindst',
      not_allowed:
        'Skolepenge og sportstimer\nEn slægtning under 18 som passer\nPasning af et barn på 17',
    },
    ca_union: {
      title: 'Fagforenings- & faglige kontingenter',
      allowed: 'Årlige kontingenter, i felt 44 på din T4 eller på en kvittering',
      not_allowed: 'Indmeldelsesgebyrer og licenser',
    },
    ca_home_office: {
      title: 'Hjemmekontor',
      allowed:
        'Arbejdsandelen af husleje, strøm, varme og internet\nDin arbejdsgiver har underskrevet en T2200',
      not_allowed: 'Renter på boliglån\nMøbler',
    },
    ca_moving: {
      title: 'Flytning på grund af arbejde',
      allowed: 'En ny bolig mindst 40 km tættere på et nyt job eller fuldtidsstudie',
      not_allowed: 'Det, din arbejdsgiver har betalt tilbage',
    },
    ca_investment_costs: {
      title: 'Investeringsudgifter',
      allowed: 'Renter på penge lånt for at tjene indkomst\nGebyrer på beskattede konti',
      not_allowed:
        'Gebyrer for RRSP, FHSA eller TFSA\nHandelsprovisioner\nEt lån til noget, der kun kan give kapitalgevinst',
    },
    ca_medical: {
      title: 'Lægeudgifter',
      allowed:
        'Tandlæge, recepter, briller og private sundhedspræmier\nAlle 12 måneder, der slutter i året',
      not_allowed: 'Fitness og vitaminer\nDet, en ordning har betalt tilbage',
    },
    ca_training: {
      title: 'Canadisk kursusnedslag',
      allowed:
        'Halvdelen af dine kursusgebyrer, op til grænsen på din ligningsmeddelelse\nIndtast også gebyrerne under Undervisning',
      not_allowed: 'Alle under 26 eller over 65',
    },
    ca_tuition: {
      title: 'Undervisning',
      allowed: 'Gebyrer på din T2202 eller på en attest fra udlandet',
      not_allowed: 'Bøger og bolig\nDet, din arbejdsgiver har betalt',
    },
    ca_student_loan: {
      title: 'Renter på studielån',
      allowed: 'Renter på et statsligt studielån',
      not_allowed: 'Banklån og kreditter\nAfdrag på selve lånet',
    },
    ca_accessibility: {
      title: 'Boligtilgængelighed',
      allowed: 'Ramper, støttegreb og brusenicher uden kant',
      not_allowed: 'Reparationer og apparater\nUdgifter, du også trækker fra som lægeudgifter',
    },
    ca_dividends: {
      title: 'Nedslag for udbytteskat',
      allowed:
        'Det føderale nedslag på din T5 (felt 12 og 26)\nDin provins giver også et, ikke regnet med her',
      not_allowed: 'Udenlandsk udbytte',
    },
    ca_educator: {
      title: 'Skolemateriale',
      allowed:
        'Materialer, som en lærer eller pædagog har betalt\nEn computer eller printer, som skolen ikke har stillet til rådighed',
      not_allowed: 'Møbler\nDet, skolen har betalt tilbage',
    },
    ca_support_worker: {
      title: 'Nedslag for plejemedarbejdere',
      allowed: 'Løn, som din arbejdsgiver har attesteret som personlig støttearbejde',
      not_allowed: 'Løn for andre job',
    },
    ca_donations: {
      title: 'Gaver til velgørenhed',
      allowed: 'Registrerede velgørende organisationer, med en officiel kvittering',
      not_allowed: 'Gaver til personer\nLotterisedler',
    },
    ca_political: {
      title: 'Politiske gaver',
      allowed: 'Føderale partier og kandidater, med en officiel kvittering',
      not_allowed: 'Provinsielle partier, som har et eget nedslag',
    },
    de_work_lump: {
      title: 'Fast fradrag for lønmodtagere',
      allowed: 'Alle med løn, minus de arbejdsudgifter, du trækker fra',
    },
    de_special_lump: {
      title: 'Fast fradrag for særlige udgifter',
      allowed: 'Alle uden gaver, børnepasning eller lignende udgifter',
    },
    de_single_parent: {
      title: 'Lettelse for enlige forsørgere',
      allowed: 'Ingen anden voksen i hjemmet\nMere for hvert ekstra barn',
    },
    de_disability: {
      title: 'Fast handicapfradrag',
      allowed: 'Efter graden på din afgørelse, i stedet for faktiske plejeudgifter',
    },
    de_carer: {
      title: 'Fast fradrag for plejere',
      allowed: 'Ulønnet pleje i hjemmet, efter plejegrad',
    },
    de_students: {
      title: 'Børn under uddannelse',
      allowed: 'Et voksent barn under uddannelse, der bor hjemmefra',
    },
    de_children: {
      title: 'Børnefradrag',
      allowed: 'Tæller, når de sparer mere end børnetilskuddet, som så modregnes',
    },
    de_commute: {
      title: 'Pendling',
      allowed:
        'En vej til arbejde, for hver hele kilometer og kontordag\nMed egen bil uden grænse; med tog, bus eller cykel op til 4.500 €, eller billetterne, hvis de koster mere',
      not_allowed: 'Vejen tilbage\nDage derhjemme',
    },
    de_home_office: {
      title: 'Hjemmearbejde',
      allowed: 'Dage, du hovedsageligt arbejdede hjemme, på en liste',
      not_allowed: 'Dage, du også tog på kontoret, medmindre du ikke har et skrivebord dér',
    },
    de_work_costs: {
      title: 'Arbejdsudstyr & kurser',
      allowed: 'Bærbar computer, kurser, jobansøgninger og arbejdsrejser',
      not_allowed: 'Hverdagstøj\nDet, din arbejdsgiver har betalt tilbage',
    },
    de_second_home: {
      title: 'Andenbolig til arbejde',
      allowed: 'Husleje og omkostninger, op til 1.000 € om måneden\nÉn rejse hjem om ugen',
      not_allowed: 'En primær bolig hos dine forældre, hvor du ikke deler udgifterne',
    },
    de_union: {
      title: 'Fagforeningskontingent',
      allowed: 'Kontingent til en fagforening, oven i det faste fradrag',
      not_allowed: 'Faglige foreninger: de er arbejdsudgifter',
    },
    de_pension: {
      title: 'Bidrag til folkepensionen',
      allowed: 'Din egen andel, linje 23 på din attest',
      not_allowed: 'Din arbejdsgivers andel',
    },
    de_basisrente: {
      title: 'Basisrente (Rürup)',
      allowed: 'Dine indbetalinger til en certificeret basispension',
      not_allowed: 'Almindelige private pensionsordninger',
    },
    de_health: {
      title: 'Sygeforsikring',
      allowed: 'Lovpligtig dækning, linje 25\nPrivat grunddækning, minus din arbejdsgivers andel',
      not_allowed: 'Tillæg som et privat værelse',
    },
    de_care: {
      title: 'Plejeforsikring',
      allowed: 'Din egen andel, linje 26 på din attest',
      not_allowed: 'Din arbejdsgivers andel',
    },
    de_insurance: {
      title: 'Anden forsikring',
      allowed:
        'Arbejdsløshedsforsikring (linje 27)\nAnsvars-, ulykkes-, invaliditets- og tidsbegrænset livsforsikring',
      not_allowed: 'Indboforsikring, retshjælp og kaskoforsikring',
    },
    de_church_tax: {
      title: 'Betalt kirkeskat',
      allowed: 'Det, du har betalt i året, minus tilbagebetalinger',
      not_allowed: 'Kirkeskat på investeringer, der beskattes med den faste sats',
    },
    de_childcare: {
      title: 'Børnepasning',
      allowed: 'Vuggestue, dagplejer eller skolefritidsordning, betalt via overførsel',
      not_allowed: 'Måltider, undervisning og sport\nKontanter',
    },
    de_school: {
      title: 'Skolepenge',
      allowed: 'En anerkendt privatskole i EU eller EØS',
      not_allowed: 'Kostskole og måltider\nUniversiteter',
    },
    de_first_training: {
      title: 'Første uddannelse',
      allowed: 'Gebyrer, materialer og rejser til din første uddannelse',
      not_allowed: 'Senere uddannelse: det er en arbejdsudgift',
    },
    de_medical: {
      title: 'Lægeudgifter',
      allowed:
        'Tandlæge, ordineret medicin, briller og plejehjem\nEt fast beløb på 900 € til rejser med en grad på 80, eller 70 med mærket G; 4.500 € med aG, H, Bl eller TBl',
      not_allowed: 'Det, din forsikring har betalt\nDiætmad og skilsmisseudgifter',
    },
    de_support: {
      title: 'Forsørgelse af slægtninge',
      allowed: 'Bankoverførsler til forældre eller et trængende voksent barn',
      not_allowed: 'Et barn, du får børnetilskud for\nDen del af deres egen indkomst over 624 €',
    },
    de_household: {
      title: 'Hjælp i hjemmet',
      allowed: 'Rengøringshjælp, gartner eller plejer, betalt via overførsel',
      not_allowed: 'Materialer\nKontanter\nFor en hjælp på minijob, mere end 2.550 € om året',
    },
    de_craftsmen: {
      title: 'Håndværkere',
      allowed: 'Arbejdsløn og kørsel for arbejde på din bolig',
      not_allowed: 'Materialer og nybyggeri\nArbejde med offentlig støtte',
    },
    de_energy: {
      title: 'Energirenovering',
      allowed:
        'Hele udgiften til isolering, vinduer eller varme: indtast den igen i hvert af de tre år, seks syvendedele af den i det tredje, højst 171.428 €\nDit eget hjem, over 10 år gammelt',
      not_allowed: 'En bolig, du udlejer\nArbejde med offentlig støtte',
    },
    de_energy_2027: {
      title: 'Energirenovering',
      allowed:
        'Hele udgiften til isolering, vinduer eller varme: indtast den igen i hvert af de tre år\nDit eget hjem, over 10 år gammelt',
      not_allowed: 'En bolig, du udlejer\nArbejde med offentlig støtte',
    },
    de_donations: {
      title: 'Gaver',
      allowed: 'Velgørende organisationer, kirker og fonde',
      not_allowed: 'Kontingent til idrætsforeninger\nLotterisedler',
    },
    de_party: {
      title: 'Gaver til partier',
      allowed: 'Gaver og kontingent til et politisk parti',
      not_allowed: 'Partier, der er udelukket fra statsstøtte',
    },
    fr_ten: {
      title: 'Ti procent for arbejdsudgifter',
      allowed: 'Alle med løn, hver for sig',
    },
    fr_pension_ten: {
      title: 'Ti procent på pensioner',
      allowed: 'Pensioner og underholdsbidrag, du har modtaget',
    },
    fr_elder: {
      title: 'Over 65 eller handicappet',
      allowed: 'Hver af jer, med en beskeden indkomst',
    },
    fr_family: {
      title: 'Familiekvotient',
      allowed:
        'En halv andel for hvert af de to første børn, derefter en hel\nMere for et handicap eller for at opdrage børn alene',
    },
    fr_rebate: {
      title: 'Rabat ved lav skat',
      allowed: 'Alle, hvis skat er lav (décote)',
    },
    fr_real_costs: {
      title: 'Faktiske arbejdsudgifter',
      allowed:
        'Pendling, efter den officielle skala\nMåltider uden for hjemmet, arbejdstøj og kurser',
      not_allowed: 'Mere end 40 km hver vej uden grund\nDet, din arbejdsgiver har betalt tilbage',
    },
    fr_home_help: {
      title: 'Hjælp i hjemmet',
      allowed: 'Rengøring, lektiehjælp eller børnepasning i dit hjem',
      not_allowed:
        'Kontanter\nEt nedslag, der allerede er trukket fra din regning\nMere end 5.000 € til havearbejde, 3.000 € til it-hjælp eller 500 € til små reparationer',
    },
    fr_childcare: {
      title: 'Børnepasning uden for hjemmet',
      allowed: 'Vuggestue, registreret dagplejer eller skolefritidsordning',
      not_allowed: 'Måltider\nBørn på 6 år eller derover den 1. januar',
    },
    fr_plan: {
      title: 'Pensionsordning (PER)',
      allowed: 'Dine egne frivillige indbetalinger',
      not_allowed: 'Indbetalinger fra 70-årsalderen\nIndbetalinger, du valgte ikke at trække fra',
    },
    fr_maintenance: {
      title: 'Underholdsbidrag',
      allowed:
        'Et barn, der bor hos den anden forælder\nEn trængende forælder eller en tidligere ægtefælle efter dom',
      not_allowed: 'Delt forældremyndighed\nUdgifter til samvær',
    },
    fr_adult_child: {
      title: 'Forsørgelse af voksne børn',
      allowed: 'Husleje, mad og overførsler til et trængende barn',
      not_allowed: 'Et barn på din egen selvangivelse',
    },
    fr_union: {
      title: 'Fagforeningskontingent',
      allowed:
        'Fagforeninger for lønmodtagere og pensionister, op til 1 % af medlemmets egen løn eller pension',
      not_allowed: 'Kontingent, du allerede tæller med under faktiske arbejdsudgifter',
    },
    fr_sme: {
      title: 'Aktier i små virksomheder',
      allowed: 'Nye aktier i et unoteret selskab, købt med kontanter',
      not_allowed: 'Børsnoterede aktier\nAktier, der sælges igen inden for fem år',
    },
    fr_gifts_aid: {
      title: 'Gaver til hjælpeorganisationer',
      allowed:
        'Gratis måltider, pleje eller bolig til nødlidende\nHjælp til ofre for vold i hjemmet',
      not_allowed: 'Gaver, hvor du får noget til gengæld',
    },
    fr_gifts: {
      title: 'Andre gaver',
      allowed: 'Forskning, kunst, sport, religion og andre velgørende organisationer',
      not_allowed: 'Køb og lotterisedler',
    },
    fr_party: {
      title: 'Politiske partier',
      allowed: 'Kontingent og gaver med kort eller overførsel',
      not_allowed: 'Kontanter',
    },
    fr_care_home: {
      title: 'Plejehjem',
      allowed: 'Udgifter til bolig og pleje for en person på din selvangivelse',
      not_allowed: 'Lægebehandling\nEn forælders regning: det er underholdsbidrag',
    },
    nl_general: {
      title: 'Generelt skattenedslag',
      allowed: 'Alle, mindre når indkomsten vokser',
    },
    nl_labour: {
      title: 'Arbejdsnedslag',
      allowed: 'Alle med løn eller overskud',
    },
    nl_parent: {
      title: 'Nedslag for arbejdende forældre',
      allowed: 'Et barn under 12 hjemme\nKun den partner, der tjener mindst',
    },
    nl_elderly: {
      title: 'Nedslag for ældre',
      allowed: 'Folkepensionsalder, mindre ved højere indkomst',
    },
    nl_elderly_single: {
      title: 'Nedslag for enlige ældre',
      allowed: 'Alle med folkepension som enlig',
    },
    nl_self_employed: {
      title: 'Fradrag for selvstændige',
      allowed: '1.225 timer eller mere i din virksomhed\nMere for en nystartet',
    },
    nl_small_business: {
      title: 'Fritagelse for små virksomheder',
      allowed: 'En del af ethvert virksomhedsoverskud',
    },
    nl_mortgage: {
      title: 'Renter på boliglån',
      allowed:
        'Renter på lånet til den bolig, du bor i, højst 30 år\nLån siden 2013 kun, hvis du afdrager dem måned for måned\nNotar, vurdering og rådgivning til lånet',
      not_allowed: 'Afdrag på selve lånet\nEjendomsmæglerens og renoveringens regninger',
    },
    nl_commute: {
      title: 'Offentlig transport til arbejde',
      allowed:
        'Beløbet i rejsetabellen for din afstand og dine dage, minus det, din arbejdsgiver har betalt',
      not_allowed: 'Bil eller cykel\nUnder 10 km hver vej',
    },
    nl_annuity: {
      title: 'Privat pension (lijfrente)',
      allowed: 'Indbetalinger på en livrentekonto eller -police, inden for dit livrenterum',
      not_allowed: 'Pensionsbidrag via din arbejdsgiver\nAlmindelig opsparing',
    },
    nl_disability: {
      title: 'Invaliditetsforsikring',
      allowed: 'Privat dækning, der udbetaler en løbende indkomst',
      not_allowed: 'Dækning, der udbetaler en engangssum\nPræmier via din arbejdsgiver',
    },
    nl_medical: {
      title: 'Læger & tandlæger',
      allowed: 'Behandling, som din sygeforsikring ikke dækker',
      not_allowed:
        'Sygeforsikringspræmier og egenbetalingen (eigen risico)\nDet, der kunne være betalt tilbage',
    },
    nl_medicine: {
      title: 'Medicin, hjælpemidler & transport',
      allowed:
        'Receptpligtig medicin, høreapparater og ture til en læge\nDet faste beløb for en diæt på recept\nHjemmehjælp på grund af sygdom, med en faktura; over ca. 40.000 € i indkomst kun det, der overstiger 1 til 3 % af den indkomst',
      not_allowed: 'Briller, kørestole og el-scootere\nSygeforsikringspræmier',
    },
    nl_gifts: {
      title: 'Enkeltstående gaver',
      allowed:
        'Overførsler til en velgørende organisation med ANBI-status\nEn gave til en kulturel ANBI tæller 1,25 gange: indtast den sådan, højst 1.250 € ekstra',
      not_allowed: 'Kontanter og lotterisedler',
    },
    nl_gifts_periodic: {
      title: 'Gaver ved aftale',
      allowed:
        'Samme beløb hvert år i mindst fem år, ved skriftlig aftale med en ANBI eller en forening med 25 medlemmer eller flere',
      not_allowed: 'Gaver fra før, du skrev under',
    },
    nl_alimony: {
      title: 'Underholdsbidrag til partner',
      allowed: 'Betalinger til en tidligere ægtefælle',
      not_allowed: 'Børnebidrag\nAdvokatsalærer',
    },
    nl_weekend_care: {
      title: 'Pleje hjemme af en handicappet slægtning',
      allowed:
        'Dage, hvor et barn, en bror, en søster eller en, du er værge for, på 21 år eller ældre kommer hjem fra en institution\nHentning og aflevering i bil, 0,25 € pr. km',
      not_allowed: 'Udgifter, der er betalt tilbage',
    },
    es_savings: {
      title: 'Renter, udbytte & gevinster',
      allowed: 'Beskattet efter en egen skala',
      not_allowed: 'Tab, du ikke har modregnet',
    },
    es_flat_costs: {
      title: 'Faste arbejdsudgifter',
      allowed: 'Alle med løn\nMere ved handicap',
    },
    es_work_cut: {
      title: 'Nedsættelse for lavere løn',
      allowed: 'Lavere løn, uden meget anden indkomst',
    },
    es_joint: {
      title: 'Fælles selvangivelse',
      allowed: 'Et par, eller en enlig forsørger med børn',
    },
    es_minimum: {
      title: 'Personligt og familiemæssigt minimum',
      allowed: 'Dig, dine børn og forældre i hjemmet\nMere fra 65 eller med et handicap',
    },
    es_low_wage: {
      title: 'Nedslag for lav løn',
      allowed: 'Løn omkring mindstelønnen',
    },
    es_maternity: {
      title: 'Nedslag for mødre',
      allowed: 'Hvert barn under 3\nUdbetales, selv når du ikke skylder skat',
    },
    es_large_family: {
      title: 'Nedslag for store familier',
      allowed:
        'Familier med den officielle titel, mens du arbejder eller får en ydelse\nHalvt hver, når begge forældre trækker det fra\nUdbetales, selv når du ikke skylder skat',
    },
    es_social: {
      title: 'Socialsikring',
      allowed: 'Dine egne bidrag, på din attest',
      not_allowed: 'Din arbejdsgivers bidrag',
    },
    es_union: {
      title: 'Fagforeningskontingent',
      allowed: 'Medlemskab af en fagforening',
      not_allowed: 'Kontingent til et politisk parti',
    },
    es_college: {
      title: 'Kontingent til faglige kollegier',
      allowed: 'Gebyrer, som dit job kræver, at du betaler',
      not_allowed: 'Frivillige foreninger og kurser',
    },
    es_legal: {
      title: 'Retsudgifter mod din arbejdsgiver',
      allowed: 'En advokat ved en opsigelse eller et lønkrav',
      not_allowed: 'Skilsmisse og andre private sager',
    },
    es_pension: {
      title: 'Pensionsordning',
      allowed: 'Dine egne indbetalinger til en pensionsordning eller PPA',
      not_allowed: 'Almindelig liv- eller opsparingsforsikring',
    },
    es_company_plan: {
      title: 'Firmapensionsordning',
      allowed: 'Dit eget bidrag i en firmaordning og din arbejdsgivers, når din løn indeholder det',
      not_allowed: 'Mere end det matchede bidrag',
    },
    es_maintenance: {
      title: 'Underholdsbidrag til tidligere ægtefælle',
      allowed: 'Betalinger, en domstol har fastsat',
      not_allowed: 'Børnebidrag\nFrivillige betalinger',
    },
    es_rent: {
      title: 'Husleje',
      allowed: 'Den bolig, du bor i, efter en kontrakt\nOverførsler som bevis',
      not_allowed: 'En andenbolig eller et feriehus\nNår din familie ejer en bolig inden for 50 km',
    },
    es_insulation: {
      title: 'Isoleringsarbejder',
      allowed:
        'Arbejder, der sænker behovet for opvarmning og køling\nEnergimærker fra før og efter',
      not_allowed: 'Kontanter\nFyringsanlæg med fossilt brændsel',
    },
    es_energy: {
      title: 'Energirenovering',
      allowed: 'Arbejder, der sænker energiforbruget med 30 %, eller når klasse A eller B',
      not_allowed: 'Kontanter\nArbejder, der også trækkes fra som isolering',
    },
    es_building: {
      title: 'Renovering af bygning',
      allowed: 'Din andel af energiarbejder på hele bygningen',
      not_allowed: 'Kontanter\nArbejder kun på din egen lejlighed',
    },
    es_solar: {
      title: 'Solpaneler',
      allowed: 'Paneler på din egen bolig og batterier monteret sammen med dem',
      not_allowed: 'Et anlæg, der også trækkes fra som energiarbejde',
    },
    es_solar_building: {
      title: 'Fælles solpaneler',
      allowed: 'Din andel af de paneler, din ejendom har sat op til sine boliger',
      not_allowed: 'Et anlæg, der også trækkes fra som energiarbejde',
    },
    es_electric_car: {
      title: 'Elbil',
      allowed:
        'En ny elbil eller plug-in-hybrid til eget brug, købt eller med en fjerdedel betalt inden udgangen af 2026',
      not_allowed: 'Brugte biler og firmabiler',
    },
    es_charger: {
      title: 'Ladestander',
      allowed: 'En lader derhjemme, med installatørens faktura',
      not_allowed: 'En lader til en virksomhed',
    },
    es_startup: {
      title: 'Aktier i en start-up',
      allowed: 'Nye aktier i et ungt unoteret selskab',
      not_allowed: 'Børsnoterede aktier\nEn families andel over 40 %',
    },
    es_old_mortgage: {
      title: 'Bolig købt før 2013',
      allowed: 'Afdrag, renter og tilknyttet forsikring',
      not_allowed: 'En bolig købt fra 2013\nHvis du aldrig har trukket det fra før 2013',
    },
    es_donations: {
      title: 'Gaver',
      allowed: 'Velgørende organisationer, fonde og universiteter',
      not_allowed: 'Gaver eller crowdfunding til en person',
    },
    es_party: {
      title: 'Partimedlemskab',
      allowed: 'Kontingent til et politisk parti',
      not_allowed: 'Fagforeningskontingent',
    },
    es_regional: {
      title: 'Regionale nedslag',
      allowed:
        'Et nedslag i din region, som du opfylder betingelserne for, som husleje for unge, vuggestue, skolebøger eller en fødsel',
      not_allowed: 'Nedslag i en anden region',
    },
    es_nursery: {
      title: 'Vuggestue',
      allowed: 'Tilmelding, deltagelse og måltider på et godkendt center',
      not_allowed: 'Det, kuponer eller et tilskud har betalt\nMåneder, du kun delvis har deltaget',
    },
    it_work: {
      title: 'Nedslag for arbejde eller pension',
      allowed: 'Alle med løn, pension eller en virksomhed, mindre når indkomsten vokser',
    },
    it_wedge: {
      title: 'Ekstra nedslag for lønmodtagere',
      allowed: 'Lønmodtagere med en middelindkomst',
    },
    it_spouse: {
      title: 'Ægtefælle',
      allowed: 'En mand, hustru eller registreret partner med lav indkomst',
    },
    it_children: {
      title: 'Børn fra 21 til 29',
      allowed: 'Børn med lav indkomst\nFor yngre børn betaler INPS børnetilskud i stedet',
    },
    it_parents: {
      title: 'Forældre i hjemmet',
      allowed: 'Forældre og bedsteforældre med lav indkomst, der bor hos dig',
    },
    it_tenant: {
      title: 'Nedslag for lejere',
      allowed:
        'En registreret lejekontrakt på din primære bolig\nUdbetales, selv når du ikke skylder skat',
    },
    it_medical: {
      title: 'Lægeudgifter',
      allowed:
        'Besøg, prøver, tandlæge og medicin med dit skattenummer på kvitteringen\nOgså familie, du forsørger',
      not_allowed:
        'Kost og logi på et plejehjem\nDet, sundhedsfonden på dit arbejde har betalt tilbage',
    },
    it_mortgage: {
      title: 'Renter på boliglån',
      allowed:
        'Renter og lånets notargebyr for din primære bolig, din andel hvis I lånte sammen\nEn bolig, du flyttede ind i inden for et år efter købet',
      not_allowed: 'En andenbolig\nNotargebyret for købet',
    },
    it_renovation: {
      title: 'Renovering, primær bolig',
      allowed:
        'Hele udgiften til arbejderne: indtast den igen i hvert af de ti år\nBetalt med den særlige overførsel (bonifico parlante)',
      not_allowed: 'Almindelig vedligeholdelse af din egen lejlighed\nKontanter og kort',
    },
    it_renovation_other: {
      title: 'Renovering, andre boliger',
      allowed: 'Hele udgiften til arbejderne: indtast den igen i hvert af de ti år',
      not_allowed: 'Almindelig vedligeholdelse af din egen lejlighed\nKontanter og kort',
    },
    it_furniture: {
      title: 'Møbler & apparater',
      allowed: 'Købt til en bolig, du renoverer: indtast hele udgiften igen i hvert af de ti år',
      not_allowed: 'Uden en renovering\nKontanter\nStore hvidevarer købt fra 2027',
    },
    it_furniture_old: {
      title: 'Møbler købt før 2024',
      allowed:
        'Til en bolig, du har renoveret: indtast hele udgiften igen i hvert af de ti år\nOp til 8.000 € i 2023, 10.000 € i 2022, 16.000 € i 2021 og 10.000 € før det',
      not_allowed: 'Uden en renovering\nKontanter',
    },
    it_school: {
      title: 'Skole',
      allowed: 'Gebyrer, kantine, ture og skolebus, fra vuggestue til gymnasium',
      not_allowed: 'Vuggestue\nBøger og papirvarer',
    },
    it_creche: {
      title: 'Vuggestue',
      allowed: 'Gebyrer for børn under 3',
      not_allowed: 'Et år, hvor INPS betaler vuggestuebonussen',
    },
    it_sport: {
      title: 'Børns sport',
      allowed: 'Klub, fitness eller svømmehal for børn fra 5 til 18',
      not_allowed: 'Tøj og udstyr\nSport for voksne',
    },
    it_university: {
      title: 'Universitet',
      allowed:
        'Gebyrer for et statsligt universitet\nEt privat op til det årlige beløb for dets fag',
      not_allowed: 'Husleje og bøger',
    },
    it_student_rent: {
      title: 'Husleje for studerende',
      allowed:
        'En lejekontrakt for en studerende på et universitet over 100 km væk, i en anden provins',
      not_allowed: 'Depositum, bygningsomkostninger og mæglergebyrer',
    },
    it_transport: {
      title: 'Kort til offentlig transport',
      allowed: 'Måneds- og årskort, også til familien',
      not_allowed: 'Enkeltbilletter',
    },
    it_insurance: {
      title: 'Liv- & ulykkesforsikring',
      allowed: 'Dækning ved død eller varig invaliditet',
      not_allowed: 'Bilforsikring\nOpsparingspolicer',
    },
    it_vet: {
      title: 'Dyrlæge',
      allowed: 'Besøg, operationer og medicin til dine kæledyr',
      not_allowed: 'Foder til kæledyr',
    },
    it_carer: {
      title: 'Plejer',
      allowed: 'Løn til en, der passer en person, som ikke kan klare sig alene, med en lægeattest',
      not_allowed: 'Børnepasning og rengøring',
    },
    it_donations: {
      title: 'Gaver',
      allowed: 'Registrerede velgørende organisationer (ETS), med kort eller overførsel',
      not_allowed: 'Kontanter\nSamme gave trukket fra indkomsten i stedet',
    },
    it_volunteers: {
      title: 'Frivillige organisationer',
      allowed: 'Registrerede frivillige organisationer, med kort eller overførsel',
      not_allowed: 'Kontanter',
    },
    it_aid: {
      title: 'Katastrofe- & nødhjælp',
      allowed: 'Anerkendte organisationer og offentlige appeller',
      not_allowed: 'Kontanter',
    },
    it_party: {
      title: 'Politiske partier',
      allowed: 'Registrerede partier, med kort eller overførsel',
      not_allowed: 'Kontanter\nMedlemskab af en fagforening',
    },
    it_pension_fund: {
      title: 'Pensionsfond',
      allowed: 'Dine egne og din arbejdsgivers indbetalinger til en pensionsfond',
      not_allowed: 'Det, din arbejdsgiver allerede har trukket af din løn',
    },
    it_contributions: {
      title: 'Sociale bidrag',
      allowed: 'INPS for selvstændige, frivillige indbetalinger og tilkøbte uddannelsesår',
      not_allowed: 'INPS, der allerede er trukket af din løn',
    },
    it_domestic: {
      title: 'Hushjælp',
      allowed: 'Arbejdsgiverens INPS-andel for rengøringshjælp, barnepige eller plejer',
      not_allowed: 'Deres løn',
    },
    it_church: {
      title: 'Kirker',
      allowed: 'Gaver til gejstlighedens fonde i anerkendte kirker',
      not_allowed: 'Kontantindsamlinger',
    },
    pt_specific: {
      title: 'Fast fradrag',
      allowed: 'Alle med løn eller pension, eller dine bidrag, når de er højere',
    },
    pt_subsistence: {
      title: 'Eksistensminimum',
      allowed: 'Indkomst omkring mindstelønnen',
    },
    pt_jovem: {
      title: 'IRS Jovem',
      allowed: 'En del af din arbejdsindkomst, efter hvilket år du er i',
    },
    pt_children: {
      title: 'Børn',
      allowed: 'Hvert barn op til 25, mere for små børn',
    },
    pt_parents: {
      title: 'Forældre i hjemmet',
      allowed: 'Forældre og bedsteforældre på mindstepension, der bor hos dig',
    },
    pt_disability: {
      title: 'Handicap',
      allowed: 'Dig eller din familie, fra 60 %',
    },
    pt_general: {
      title: 'Dagligt forbrug',
      allowed: 'Supermarked, strøm, vand, telefon, brændstof og tøj, med dit NIF på fakturaen',
      not_allowed: 'Fakturaer uden dit NIF\nIndkøb til en virksomhed',
    },
    pt_health: {
      title: 'Sundhed',
      allowed: 'Læger, tandlæger, apotek og sundhedsforsikring',
      not_allowed: 'Det, en forsikring har betalt tilbage\nVarer med 23 % moms uden recept',
    },
    pt_education: {
      title: 'Uddannelse',
      allowed: 'Gebyrer for vuggestue, skole og universitet, skolebøger og skolemad',
      not_allowed: 'Papirvarer og computere',
    },
    pt_student_rent: {
      title: 'Husleje for studerende',
      allowed: 'En studerende op til 25, over 50 km hjemmefra, med en studielejekontrakt',
      not_allowed: 'Husleje, du også trækker fra for din egen bolig',
    },
    pt_rent: {
      title: 'Husleje',
      allowed: 'En registreret lejekontrakt på den bolig, du bor i',
      not_allowed:
        'En andenbolig\nDen del, et tilskud betaler\nOgså renter på boliglån: kun den største af de to tæller',
    },
    pt_loan: {
      title: 'Renter på boliglån',
      allowed: 'Et lån til din bolig, underskrevet senest ved udgangen af 2011',
      not_allowed: 'Afdrag på selve lånet\nLån underskrevet siden',
    },
    pt_invoice_vat: {
      title: 'Moms på fakturaer',
      allowed:
        'Beløbet, e-Fatura viser for restauranter, værksteder, frisører, fitnesscentre, dyrlæger og transportkort',
      not_allowed: 'Selve prisen\nFakturaer uden dit NIF',
    },
    pt_ppr: {
      title: 'Pensionsopsparing (PPR)',
      allowed: 'Dine egne indbetalinger til en PPR',
      not_allowed: 'Indbetalinger efter din pensionering',
    },
    pt_care_home: {
      title: 'Plejehjem',
      allowed: 'Et plejehjem, dagcenter eller hjemmehjælp til dig eller familie med lav indkomst',
      not_allowed: 'Lægeregninger: de er sundhedsudgifter',
    },
    pt_alimony: {
      title: 'Børne- & ægtefællebidrag',
      allowed: 'Betalinger, som en domstol eller en godkendt aftale har fastsat',
      not_allowed: 'Et barn, du også trækker fra for',
    },
    pt_domestic: {
      title: 'Hushjælp i ansættelse',
      allowed: 'Løn, du indberetter til Social Security',
      not_allowed: 'Løn, der ikke er indberettet',
    },
    pt_donations: {
      title: 'Gaver',
      allowed: 'Penge givet til sociale og kulturelle organer',
      not_allowed: 'Varer\nOrganisationer, som loven ikke nævner',
    },
    pt_disability_education: {
      title: 'Uddannelse ved handicap',
      allowed: 'Skole og genoptræning for dig eller et barn, fra 60 %',
      not_allowed: 'Det, et stipendium har betalt',
    },
    pt_union: {
      title: 'Fagforeningskontingent',
      allowed: 'Medlemskab af en fagforening',
      not_allowed: 'Kontingent til en faglig orden',
    },
    pt_order: {
      title: 'Faglig orden',
      allowed: 'Kontingent, som dit fag kræver, når det hæver det faste fradrag',
      not_allowed: 'Frivillige foreninger',
    },
    pt_self_social: {
      title: 'Socialsikring for din virksomhed',
      allowed: 'Dine egne bidrag, for den del over en tiendedel af dine indtægter',
      not_allowed: 'Bidrag, der trækkes af din løn',
    },
    id_free: {
      title: 'Skattefrit beløb (PTKP)',
      allowed: 'Dig, en ægtefælle og op til tre forsørgede',
    },
    id_job: {
      title: 'Jobudgift',
      allowed: 'Alle med et fast job (biaya jabatan)',
    },
    id_pension: {
      title: 'JHT & JP',
      allowed: 'Din egen andel af begge BPJS Ketenagakerjaan-bidrag, på din BPA1',
      not_allowed: 'BPJS Kesehatan\nDin arbejdsgivers andel',
    },
    id_own_pension: {
      title: 'Selvbetalt pension',
      allowed: 'Indbetalinger knyttet til din løn til en godkendt pensionsfond (DPLK)',
      not_allowed: 'Livsforsikring\nDet, din BPA1 allerede viser',
    },
    id_zakat: {
      title: 'Zakat',
      allowed:
        'Zakat på indkomst eller formue via BAZNAS eller en opført LAZ, med en kvittering\nIkke mere, end din religion kræver',
      not_allowed: 'Infak og sedekah\nZakat givet direkte til personer, eller allerede på din BPA1',
    },
    id_religious: {
      title: 'Obligatorisk religiøs giver',
      allowed:
        "Kristne, katolske, buddhistiske, hinduistiske eller Khonghucu-organisationer på DJP's liste",
      not_allowed: 'Frivillige gaver\nOrganisationer, der ikke står på listen',
    },
    ph_pera: {
      title: 'PERA',
      allowed: 'Indskud på PERA-attesten (Form 2337), som du bruger i år',
      not_allowed: 'Pag-IBIG MP2\nAlmindelige fonde og forsikringer',
    },
    ph_bonus: {
      title: '13. måneds løn & bonusser',
      allowed: '13. måneds løn, bonusser og andre ydelser, op til den skattefri grænse',
      not_allowed: 'Din almindelige løn',
    },
    ph_contributions: {
      title: 'SSS, PhilHealth & Pag-IBIG',
      allowed: 'Dine egne obligatoriske bidrag, eller GSIS i det offentlige',
      not_allowed: 'MP2 og anden frivillig opsparing\nDin arbejdsgivers andel',
    },
    ph_union: {
      title: 'Fagforeningskontingent',
      allowed: 'Kontingent trukket af din løn',
      not_allowed: 'Kontingent til faglige organisationer',
    },
    ph_small_benefits: {
      title: 'Små ydelser',
      allowed: "Ris, uniform, læge og lignende ydelser inden for BIR's grænser (de minimis)",
      not_allowed: 'Det, der er over disse grænser',
    },
    ph_donations: {
      title: 'Gaver',
      allowed: 'Godkendte velgørende organisationer, kirker og skoler, fra en virksomhed',
      not_allowed: 'Gaver til personer\nGrupper uden godkendelse',
    },
    ph_standard: {
      title: 'Standardfradrag',
      allowed: 'En fast andel af dit salg, uden kvitteringer',
    },
    ph_flat_free: {
      title: 'Skattefrit salg',
      allowed: 'Alle på 8 %-satsen uden en løn',
    },
    pl_costs: {
      title: 'Lønmodtagerudgifter',
      allowed: 'Alle med et job\nMere, når du bor i en anden by',
    },
    pl_free_pay: {
      title: 'Skattefri løn',
      allowed:
        'Løn fra et job eller en kontrakt om opgaver, op til den årlige grænse\nOgså overskud fra en virksomhed, undtagen hvis du er under 26',
    },
    pl_child_relief: {
      title: 'Børnenedslag',
      allowed: 'Hvert barn, mere fra det tredje\nDen ubrugte del udbetales, op til dine bidrag',
    },
    pl_social: {
      title: 'Sociale bidrag',
      allowed: 'Din egen andel, på din PIT-11',
      not_allowed: 'Din arbejdsgivers andel\nSundhedsbidraget på 9 %',
    },
    pl_own_social: {
      title: 'Socialsikring for din virksomhed',
      allowed: 'ZUS-bidrag for dig selv',
      not_allowed: 'Bidrag for dine ansatte: de er udgifter',
    },
    pl_own_health: {
      title: 'Sundhedsbidrag',
      allowed: 'Sundhedsdelen af dine egne ZUS-betalinger',
      not_allowed: 'Privat sundhedsdækning',
    },
    pl_author: {
      title: 'Forfatterudgifter',
      allowed:
        'De halvtreds procent i udgifter på din PIT-11, for kreativt arbejde\nÉn grænse sammen med skattefri løn',
      not_allowed: 'Arbejde uden overdragelse af ophavsret',
    },
    pl_tickets: {
      title: 'Periodekort',
      allowed:
        'Personlige bus-, tog- eller bykort til arbejde, når de koster mere end det faste beløb',
      not_allowed: 'Brændstof og enkeltbilletter',
    },
    pl_union: {
      title: 'Fagforeningskontingent',
      allowed: 'Kontingent til en fagforening, betalt direkte eller af din løn',
      not_allowed: 'Kontingent til andre organisationer',
    },
    pl_ikze: {
      title: 'IKZE',
      allowed: 'Dine egne indbetalinger til en IKZE-pensionskonto',
      not_allowed: 'IKE og PPK',
    },
    pl_internet: {
      title: 'Internet',
      allowed: 'Internet hjemme eller mobilt på en regning\nI to år i træk, én gang i livet',
      not_allowed: 'Routeren og installationen',
    },
    pl_thermo: {
      title: 'Energiarbejder i boligen',
      allowed:
        'Isolering, vinduer, en varmepumpe eller solpaneler på et hus, du ejer\n53.000 zł pr. person i alt, ikke hvert år',
      not_allowed: 'Gaskedler og airconditionanlæg\nDet, et tilskud har betalt',
    },
    pl_rehab: {
      title: 'Udgifter til handicap',
      allowed:
        'Terapi, genoptræningsophold og medicinsk udstyr\nBrug af bil, en ledsager, en servicehund og inkontinensprodukter: op til 2.280 zł for hver',
      not_allowed: 'Husholdningsapparater\nUdgifter, der er betalt tilbage',
    },
    pl_medicines: {
      title: 'Medicin ved handicap',
      allowed: 'Medicin, en speciallæge anbefaler: indtast, hvad hver måned kostede over 100 zł',
      not_allowed: 'Medicin uden en speciallæges anbefaling',
    },
    pl_mortgage: {
      title: 'Renter på et gammelt boliglån',
      allowed: 'Et lån taget fra 2002 til 2006',
      not_allowed:
        'Lån fra 2007 og frem\nAfdrag på selve lånet\nDen del af et lån, der er over grænsen for det år, din bolig blev færdig',
    },
    pl_donations: {
      title: 'Gaver',
      allowed:
        'Overførsler til velgørende organisationer og sogne\nDoneret blod: 130 zł pr. liter, 260 zł fra 2027',
      not_allowed: 'Kontanter og gaver til personer',
    },
    pl_church_care: {
      title: 'Kirkens velgørende arbejde',
      allowed: 'Gaver til en kirkes omsorgsarbejde, med en rapport om brugen',
      not_allowed: 'Gaver til gudstjeneste',
    },
    se_capital: {
      title: 'Renter, udbytte & gevinster',
      allowed: 'Bankrenter, udbytte og gevinster ved salg',
      not_allowed: 'En ISK-konto: kun dens årlige standardindkomst tæller',
    },
    se_basic: {
      title: 'Grundfradrag',
      allowed: 'Alle med indkomst\nMere for ældre',
    },
    se_job: {
      title: 'Nedslag for arbejdsindkomst',
      allowed: 'Løn eller overskud fra arbejde',
    },
    se_pension_fee: {
      title: 'Nedslag for pensionsafgift',
      allowed: 'Hele den pensionsafgift, du betaler',
    },
    se_earned: {
      title: 'Nedslag for erhvervsindkomst',
      allowed: 'Indkomst over et lille årligt beløb',
    },
    se_region: {
      title: 'Regional nedsættelse',
      allowed: 'Nordlige kommuner og kommuner i landets indre',
    },
    se_travel: {
      title: 'Rejse til arbejde',
      allowed: 'Periodekort, eller din egen bil, når den sparer to timer om dagen',
      not_allowed: 'Dage derhjemme\nParkering',
    },
    se_work_costs: {
      title: 'Andre arbejdsudgifter',
      allowed: 'Værktøj, beskyttelsestøj og licenser, som dit job kræver',
      not_allowed: 'Almindeligt tøj, et skrivebord eller en telefon\nDet, din arbejdsgiver leverer',
    },
    se_away: {
      title: 'Arbejde væk hjemmefra',
      allowed:
        'Husleje på et arbejdssted over 50 km væk, og måltider den første måned\nÉn rejse hjem om ugen',
      not_allowed: 'Din families besøg',
    },
    se_business_trips: {
      title: 'Tjenesterejser',
      allowed: 'Din egen bil og dage væk med overnatning',
      not_allowed: 'Rejser, din arbejdsgiver har betalt',
    },
    se_pension: {
      title: 'Pensionsopsparing',
      allowed: 'Din egen pensionspolice eller IPS-konto',
      not_allowed:
        'Opsparing i en ISK\nMere end en andel af din virksomheds overskud, når en arbejdsgiver betaler ind på en pension til dig',
    },
    se_support: {
      title: 'Underhold til en tidligere ægtefælle',
      allowed: 'Regelmæssigt underholdsbidrag, aftalt eller fastsat af en domstol',
      not_allowed: 'Børnebidrag',
    },
    se_interest: {
      title: 'Renter på lån',
      allowed: 'Et boliglån, et billån med sikkerhed eller et lån på noterede aktier',
      not_allowed: 'Lån uden sikkerhed\nStudielån',
    },
    se_unemployment: {
      title: 'A-kasse',
      allowed: 'Kontingentet til din a-kassa',
      not_allowed: 'Fagforeningskontingent og indkomstforsikring',
    },
    se_gifts: {
      title: 'Gaver',
      allowed:
        'Penge til en velgørende organisation, som Skatteverket godkender, mindst 200 kr hver gang og 2.000 kr i løbet af året',
      not_allowed: 'Varer\nOrganisationer, der ikke er godkendt',
    },
    se_rut: {
      title: 'Hjemmeservice (RUT)',
      allowed: 'Arbejdsløn til rengøring, havearbejde, flytning og børnepasning',
      not_allowed: 'Materialer og kørsel\nKontanter',
    },
    se_rot: {
      title: 'Boligreparationer (ROT)',
      allowed: 'Arbejdsløn til reparationer og tilbygninger på en bolig, du ejer',
      not_allowed: 'Materialer\nEn bolig, du lejer',
    },
    se_solar: {
      title: 'Solpaneler',
      allowed: 'Arbejdsløn og materialer til paneler på en bolig, du ejer',
      not_allowed: 'En ny sikringstavle',
    },
    se_charger: {
      title: 'Batteri & ladestander',
      allowed: 'Arbejdsløn og materialer til et batteri med solpaneler eller en billader',
      not_allowed: 'Et batteri uden solpaneler',
    },
    no_savings: {
      title: 'Modtagne renter',
      allowed: 'Renter på bankindskud, forudfyldt på din selvangivelse',
      not_allowed: 'Renter, du har betalt',
    },
    no_dividends: {
      title: 'Udbytte & aktiegevinster',
      allowed: 'Udbytte og gevinster, minus tab og skærmningsfradraget (skjermingsfradrag)',
      not_allowed: 'Midler på en aktiesparekonto, som du ikke har hævet',
    },
    no_allowance: {
      title: 'Personfradrag',
      allowed: 'Alle, der bor i Norge',
    },
    no_flat: {
      title: 'Minstefradrag',
      allowed: 'En andel af løn eller pension, i stedet for faktiske arbejdsudgifter',
    },
    no_north: {
      title: 'Nordnorsk fradrag',
      allowed: 'Finnmark og Nord-Troms, også med en lavere sats',
    },
    no_young: {
      title: 'Jobfradrag for unge',
      allowed: 'Unge, der er trukket ud til forsøget, mindre ved højere løn',
    },
    no_pension: {
      title: 'Pensionsnedslag',
      allowed: 'En folkepension, mindre når den vokser',
    },
    no_interest: {
      title: 'Renter på lån',
      allowed:
        'Boliglån, studielån, billån og forbrugslån samt din andel af et andelsboligforenings lån',
      not_allowed: 'Afdrag på selve lånet\nInkassogebyrer',
    },
    no_childcare: {
      title: 'Børnepasning',
      allowed: 'Børnehave, skolefritidsordning eller en dagplejer',
      not_allowed: 'Måltider\nSport og feriecamps',
    },
    no_ips: {
      title: 'Pensionsopsparing (IPS)',
      allowed: 'Dine egne indbetalinger til en IPS-konto senest 31. december',
      not_allowed: 'Almindelige fonds- og aktiekonti',
    },
    no_donations: {
      title: 'Gaver',
      allowed: 'Penge til en godkendt organisation, mindst 500 kr til én af dem i året',
      not_allowed: 'Varer\nGaver, som organisationen ikke har indberettet',
    },
    no_work_costs: {
      title: 'Faktiske arbejdsudgifter',
      allowed:
        'Værktøj, arbejdstøj, et hjemmekontor eller flytning for et job, når de slår minstefradraget',
      not_allowed: 'Studier til en ny uddannelse\nPendling, som har sin egen række',
    },
    no_union: {
      title: 'Fagforeningskontingent',
      allowed: 'Kontingent til en fagforening med overenskomst',
      not_allowed: 'En anden grænse for en anden fagforening',
    },
    no_travel: {
      title: 'Rejse til arbejde & hjemrejser',
      allowed:
        'Den korteste rute med enhver transport\nBompenge og færger over 3.300 kr om året, når en bil sparer to timer om dagen',
      not_allowed: 'Parkering\nUnder 2,5 km hver vej',
    },
    no_lodging: {
      title: 'Bolig væk fra hjemmet pga. arbejde',
      allowed:
        'Husleje og strøm, hvor du overnatter for arbejdets skyld\nMåltider, kun hvor du ikke kan lave mad',
      not_allowed: 'Det, din arbejdsgiver dækker\nMere end 24 måneder på ét sted',
    },
    no_work_pension: {
      title: 'Pension via dit job',
      allowed: 'Din egen del, trukket af din løn',
      not_allowed: 'Det, din arbejdsgiver betaler',
    },
    no_bsu: {
      title: 'Boligopsparing (BSU)',
      allowed:
        'Indskud senest 31. december, til og med det år, du fylder 33, op til 300.000 kr i alt',
      not_allowed: 'Et år, hvor du ejer en bolig\nRenter, kontoen har indtjent',
    },
    dk_savings: {
      title: 'Modtagne renter',
      allowed: 'Renter fra banker og lån, du har givet',
      not_allowed: 'Udbytte, som har en egen række',
    },
    dk_dividends: {
      title: 'Udbytte & aktiegevinster',
      allowed: 'Udbytte og gevinster på aktier',
      not_allowed: 'En aktiesparekonto, som har sin egen skat',
    },
    dk_personal: {
      title: 'Personfradrag',
      allowed:
        'Alle; det, du ikke bruger, går til din ægtefælle\nDet, din ægtefælle ikke bruger, tæller ikke med her',
    },
    dk_employment: {
      title: 'Beskæftigelsesfradrag',
      allowed: 'Alle i arbejde, beregnet ud fra løn og pension',
    },
    dk_job: {
      title: 'Jobfradrag',
      allowed: 'Alle i arbejde over et årligt beløb',
    },
    dk_single_parent: {
      title: 'Fradrag for enlig forsørger',
      allowed: 'Enlige forsørgere i arbejde',
    },
    dk_senior: {
      title: 'Seniorfradrag',
      allowed: 'Personer i arbejde i de sidste år før pensionsalderen',
    },
    dk_pension_extra: {
      title: 'Ekstra pensionsfradrag',
      allowed: 'En andel af det, du og dit job betaler ind på pensioner',
    },
    dk_commute_extra: {
      title: 'Ekstra pendlerfradrag',
      allowed: 'Lavere indkomster, oven i befordringsfradraget',
    },
    dk_interest_relief: {
      title: 'Rentefradrag',
      allowed: 'Nettorenter, du betaler, op til en årlig grænse',
    },
    dk_green: {
      title: 'Grøn check',
      allowed: 'Børn, op til to, og pensionister, med lavere indkomst',
    },
    dk_pension: {
      title: 'Privat pension (ratepension)',
      allowed: 'Dine egne indbetalinger til en ratepension',
      not_allowed:
        'Aldersopsparing\nDet, din løn allerede har betalt ind: en ratepension der bruger den samme grænse',
    },
    dk_interest: {
      title: 'Renter på lån',
      allowed: 'Boliglån, banklån, kortlån og studielån',
      not_allowed: 'Afdrag på selve lånet\nRenter på skattegæld',
    },
    dk_commuting: {
      title: 'Pendling',
      allowed:
        'Hver dag på arbejde, over 24 km frem og tilbage, med enhver transport\nOver 120 km om dagen indtastes halvdelen af kilometerne\nI en yderkommune tæller de alle med, til 3,51 kr (2,70 kr fra 2027)',
      not_allowed: 'Dage derhjemme eller syg\nEn firmabil',
    },
    dk_union: {
      title: 'Fagforeningskontingent',
      allowed: 'Normalt kontingent, som din fagforening har indberettet',
      not_allowed: 'Den del, der går til en a-kasse',
    },
    dk_akasse: {
      title: 'Arbejdsløshedsforsikring',
      allowed: 'A-kasse, efterløn og fleksydelse',
      not_allowed: 'Fagforeningskontingent',
    },
    dk_services: {
      title: 'Hjælp i hjemmet',
      allowed:
        'Arbejdsløn til rengøring, børnepasning derhjemme eller havearbejde, betalt digitalt',
      not_allowed: 'Materialer\nKontanter',
    },
    dk_renovation: {
      title: 'Grøn renovering',
      allowed:
        'Arbejdsløn til isolering, vinduer eller en varmepumpe, fra en momsregistreret virksomhed',
      not_allowed: 'Materialer og nybyggeri\nArbejde med offentligt tilskud',
    },
    dk_exercise: {
      title: 'Motion & musikundervisning',
      allowed:
        'Et kommercielt fitnesscenter, yoga eller musikundervisning, hvis du er 30 eller ældre',
      not_allowed: 'Idrætsforeninger\nTilskudsberettigede aftenskoler',
    },
    dk_work_costs: {
      title: 'Andre arbejdsudgifter',
      allowed: 'Kurser, der holder dine kompetencer ved lige, og faglitteratur',
      not_allowed: 'Almindeligt tøj og mad\nVidereuddannelse',
    },
    dk_travel: {
      title: 'Rejser & dobbelt husførelse',
      allowed: 'Måltider og logi på et midlertidigt arbejdssted, i 24 timer eller længere',
      not_allowed: 'Dagsrejser\nDet, din arbejdsgiver dækker',
    },
    dk_child_support: {
      title: 'Børnebidrag',
      allowed: 'Betalinger efter en skriftlig aftale, for den del over det månedlige beløb',
      not_allowed: 'Et barn, der er registreret hos dig',
    },
    dk_spouse_support: {
      title: 'Underhold til en tidligere ægtefælle',
      allowed: 'Betalinger efter en separation eller skilsmisse',
      not_allowed: 'Betalinger, mens I bor sammen',
    },
    dk_charity: {
      title: 'Gaver',
      allowed: 'Godkendte velgørende foreninger og trossamfund, der har dit CPR-nummer',
      not_allowed: 'Kontingent\nKøb',
    },
    tr_contributions: {
      title: 'Socialsikring',
      allowed: 'Alle med en løn, op til et årligt loft',
    },
    tr_minimum_wage: {
      title: 'Fritagelse for mindsteløn',
      allowed: 'Skatten på mindstelønnen, for alle med en løn',
    },
    tr_disability: {
      title: 'Handicapfradrag',
      allowed:
        'Efter grad, for dig eller en, du forsørger\nOgså for et frit erhverv, men ikke for en erhvervsdrivende med fuldt regnskab',
    },
    tr_rent_free: {
      title: 'Skattefri husleje',
      allowed:
        'Husleje fra boliger, du udlejer, ét beløb om året for dem alle: op til det beløb skal den ikke oplyses\nIkke for en butik eller et kontor',
    },
    tr_rent_costs: {
      title: 'Fast udgiftsfradrag for husleje',
      allowed: 'En fast andel af huslejen, uden kvitteringer',
    },
    tr_insurance: {
      title: 'Sundheds- & personforsikring',
      allowed:
        'Sundheds-, ulykkes-, døds- eller invaliditetsdækning for dig, din ægtefælle og dine børn',
      not_allowed: 'Privat pension (BES)\nDækning for næste år',
    },
    tr_life: {
      title: 'Livsforsikring med opsparing',
      allowed: 'Præmier for dig, din ægtefælle og dine børn',
      not_allowed: 'Privat pension (BES)',
    },
    tr_union: {
      title: 'Fagforeningskontingent',
      allowed: 'Kontingent på din lønseddel eller en kvittering fra fagforeningen',
      not_allowed: 'Kontingent til andre foreninger',
    },
    tr_education: {
      title: 'Uddannelse',
      allowed:
        'Privatskole, vuggestue, kurser, bøger og skolebus, med en faktura\nFor dig, din ægtefælle og børn under 18 (25 under uddannelse)',
      not_allowed: 'Gebyrer til statslige og fondsejede universiteter\nSkoler i udlandet',
    },
    tr_health: {
      title: 'Sundhed',
      allowed:
        'Undersøgelser, prøver, operationer, medicin, briller og linser, med en faktura\nFor dig, din ægtefælle og børn under 18 (25 under uddannelse)',
      not_allowed: 'Behandling i udlandet',
    },
    tr_donations: {
      title: 'Gaver',
      allowed: 'Offentlige organer, almennyttige foreninger og skattefritagne fonde',
      not_allowed: 'Andre foreninger\nGaver til personer',
    },
    tr_donations_full: {
      title: 'Gaver uden grænse',
      allowed:
        'Pengegaver til Kızılay, Yeşilay eller Darülaceze\nOffentlige skoler, hospitaler og AFAD-indsamlinger',
      not_allowed: 'Privatskoler og klinikker\nPrivate indsamlinger',
    },
    tr_bagkur: {
      title: 'Bağ-Kur',
      allowed: 'Præmier, du har betalt i året for dig selv',
      not_allowed: 'Præmier, der stadig skyldes',
    },
    tr_export: {
      title: 'Tjenester til kunder i udlandet',
      allowed:
        'Overskud fra software-, design-, ingeniør- eller dataarbejde for en kunde i udlandet, bragt til Tyrkiet i tide',
      not_allowed: 'Tjenester, der bruges i Tyrkiet',
    },
    ua_rent: {
      title: 'Modtaget husleje',
      allowed: 'Husleje for en bolig eller en anden bygning, beskattet med 5 %',
      not_allowed:
        'Jord, beskattet med 18 %: indtast den under anden indkomst\nHusleje fra en virksomhed eller enkeltmandsvirksomhed, som allerede tager skatten',
    },
    ua_rent_before: {
      title: 'Husleje før 23. oktober 2026',
      allowed: 'Husleje for ejendom modtaget, mens den gamle sats gjaldt',
      not_allowed: 'Husleje modtaget siden da',
    },
    ua_benefit: {
      title: 'Social skattefordel (ПСП)',
      allowed: 'Det, din arbejdsgiver lod være skattefrit hver måned, på din indkomstattest',
      not_allowed: 'To arbejdsgivere på samme tid',
    },
    ua_education: {
      title: 'Uddannelse',
      allowed:
        'Gebyrer for en ukrainsk børnehave, skole, musik- eller idrætsskole, erhvervsskole eller et universitet\nFor dig, din ægtefælle, forældre, børn eller et barn, du har i pleje',
      not_allowed: 'Skoler i udlandet\nKollegier',
    },
    ua_mortgage: {
      title: 'Renter på boliglån',
      allowed:
        'Renter på lånet til din primære bolig; over 100 m² kun den del, der svarer til 100 m²',
      not_allowed: 'Afdrag på selve lånet\nEn andenbolig\nEfter det tiende år',
    },
    ua_life: {
      title: 'Livsforsikring & pension',
      allowed:
        'Din egen livspolice på fem år eller længere, en pensionsfond eller et pensionsindskud',
      not_allowed:
        'Syge-, bil- eller rejseforsikring\nMåneder uden dækning: grænsen gælder pr. måned',
    },
    ua_life_family: {
      title: 'Familiens livsforsikring & pension',
      allowed: 'Policer og pensionsindbetalinger for en ægtefælle, forældre eller børn',
      not_allowed:
        'Syge-, bil- eller rejseforsikring\nMåneder uden dækning: grænsen gælder pr. måned',
    },
    ua_rent_home: {
      title: 'Husleje',
      allowed: 'Den bolig, du lejer, efter en ordentlig kontrakt',
      not_allowed: 'Når staten betaler dig for bolig',
    },
    ua_housing: {
      title: 'Billig bolig',
      allowed: 'Udgifter til en bolig under et statsligt program for billige boliger',
      not_allowed: 'єОселя, hvor kun renterne tæller\nEt almindeligt boligkøb',
    },
    ua_fertility: {
      title: 'Fertilitetsbehandling',
      allowed: 'Assisteret reproduktion, med kvitteringer i dit navn',
      not_allowed: 'Medicin og anden behandling',
    },
    ua_adoption: {
      title: 'Adoption',
      allowed: 'Statslige ydelser og afgift for en adoption',
      not_allowed: 'Andre udgifter',
    },
    ua_vehicle: {
      title: 'Ombygning af køretøj',
      allowed: 'Din egen bil ombygget til gas eller biobrændstof',
      not_allowed: 'Ombygning til el\nKøb eller reparation af en bil',
    },
    ua_donations: {
      title: 'Gaver',
      allowed:
        'Penge eller varer til en organisation i Registeret over almennyttige organisationer',
      not_allowed: 'Frivilliges personlige kort\nUNITED24- og Nationalbankens konti',
    },
    br_flat: {
      title: 'Fast rabat',
      allowed: 'Alle, i stedet for alle andre fradrag',
    },
    br_dependants: {
      title: 'Forsørgede',
      allowed: 'Hver person, du forsørger, i den fulde model',
    },
    br_senior: {
      title: 'Pension fra 65',
      allowed: 'En del af enhver pension fra den måned, du fylder 65',
    },
    br_reduction: {
      title: 'Nedsættelse for lavere indkomster',
      allowed: 'Lavere indkomster, og under en årlig grænse hele skatten',
    },
    br_inss: {
      title: 'INSS',
      allowed: 'Socialsikring trukket af din løn, eller betalt af dig selv',
      not_allowed: 'INSS på 13. måneds løn\nEn hushjælps INSS',
    },
    br_health: {
      title: 'Sundhed',
      allowed:
        'Læger, tandlæger, psykologer, hospitaler, prøver og sundhedsordninger, for dig og dine forsørgede',
      not_allowed:
        'Medicin og vacciner uden for en hospitalsregning\nDet, en ordning har betalt tilbage',
    },
    br_education: {
      title: 'Uddannelse',
      allowed:
        'Gebyrer for skole, universitet, teknisk uddannelse og efteruddannelse, for dig og dine forsørgede',
      not_allowed: 'Sprog-, musik- og sportstimer\nBøger, uniformer og eksamenskurser',
    },
    br_pension: {
      title: 'Privat pension (PGBL)',
      allowed:
        'Indbetalinger til en PGBL eller din egen andel af en ordning på arbejdet\nKun hvis du også betaler til INSS eller en ordning for offentligt ansatte, eller får dens pension',
      not_allowed: 'VGBL\nDin arbejdsgivers andel',
    },
    br_alimony: {
      title: 'Underholdsbidrag',
      allowed: 'Penge, som en domstol eller et notarielt dokument har fastsat',
      not_allowed: 'Frivillige betalinger\nEt barn, du også trækker fra som forsørget',
    },
    br_funds: {
      title: 'Børne- & ældrefonde, kultur',
      allowed: 'Officielle fonde for børn og ældre\nGodkendte kultur- og genbrugsprojekter',
      not_allowed:
        'Gaver direkte til en velgørende organisation\nPolitiske partier\nRouanet-projekter efter artikel 26, som tæller delvist',
    },
    br_sport: {
      title: 'Sportsprojekter',
      allowed: 'Projekter godkendt af Sportsministeriet',
      not_allowed: 'Klubmedlemskab',
    },
    mx_exempt: {
      title: 'Skattefri løn',
      allowed: 'Den skattefri del af din julebonus, feriepræmie, overskudsandel og overarbejde',
      not_allowed: 'Din almindelige løn',
    },
    mx_blind: {
      title: 'Fast 35 % af husleje',
      allowed: 'Alle, der ikke trækker faktiske udgifter fra',
    },
    mx_dividends: {
      title: 'Udbytte',
      allowed: 'Udbytte fra mexicanske selskaber\nYderligere 10 % indeholdes endeligt: udelad dem',
      not_allowed: 'Gevinsten på børsnoterede aktier, beskattet for sig',
    },
    mx_predial: {
      title: 'Ejendomsskat',
      allowed: 'Predial på den ejendom, du udlejer',
      not_allowed: 'Andre udgifter: de faste 35 % dækker dem',
    },
    mx_medical: {
      title: 'Lægeudgifter',
      allowed:
        'Læger, tandlæger, psykologer, ernæringseksperter, hospitaler og prøver, med en CFDI\nFor dig, din ægtefælle, forældre, børn eller børnebørn',
      not_allowed: 'Medicin fra et apotek\nDet, en forsikring har betalt',
    },
    mx_glasses: {
      title: 'Briller',
      allowed: 'Briller med styrke, med glassene beskrevet på CFDI',
      not_allowed: 'Solbriller',
    },
    mx_insurance: {
      title: 'Sundhedsforsikring',
      allowed: 'Præmier for sundhedsdækning til dig, din ægtefælle, forældre, børn eller børnebørn',
      not_allowed: 'Liv- og bilforsikring',
    },
    mx_mortgage: {
      title: 'Renter på boliglån',
      allowed: 'De reelle renter på din långivers årsopgørelse',
      not_allowed:
        'Afdrag og nominelle renter\nEn bolig, du udlejer\nDen del af et lån over 750.000 UDIS, omkring 6,5 mio. $',
    },
    mx_bus: {
      title: 'Skolebus',
      allowed: 'En bus, som dit barns eller barnebarns skole lader alle elever betale for',
      not_allowed: 'Valgfri transport og benzin',
    },
    mx_funeral: {
      title: 'Begravelse',
      allowed: 'Begravelse af din ægtefælle, en forælder, bedsteforælder, et barn eller barnebarn',
      not_allowed: 'Ordninger, der er betalt på forhånd',
    },
    mx_donations: {
      title: 'Gaver',
      allowed:
        "Organisationer på SAT's liste (donatarias autorizadas)\nGrænsen følger sidste års indkomst; her bruges i år i stedet",
      not_allowed: 'Gaver til personer',
    },
    mx_tuition: {
      title: 'Privatskole',
      allowed:
        'Månedlige gebyrer fra preescolar til bachillerato, på en skole med RVOE\nFor et barn, der skiftede niveau i årets løb: den højere grænse',
      not_allowed: 'Tilmelding, bøger og uniformer\nUniversitet',
    },
    mx_retirement: {
      title: 'Pensionsopsparing',
      allowed: 'Frivillig langsigtet opsparing i din Afore eller en personlig pensionsordning',
      not_allowed: 'Din arbejdsgivers indbetalinger\nOpsparing, du kan hæve før 65',
    },
    mx_savings: {
      title: 'Særlige opsparingskonti',
      allowed: 'Konti, forsikringer eller fonde efter artikel 185',
      not_allowed: 'Almindelig opsparing',
    },
    mx_disability: {
      title: 'Udgifter til handicap',
      allowed: 'Behandling, pleje og udstyr, med en attest på 50 % eller mere',
      not_allowed: 'Fakturaer, der ikke nævner handicappet',
    },
    in_standard: {
      title: 'Standardfradrag',
      allowed: 'Alle med en løn eller pension',
    },
    in_repairs: {
      title: 'Tredive procent af husleje',
      allowed: 'Alle, der udlejer en bolig, til reparationer og forsikring',
    },
    in_disability: {
      title: 'Handicap',
      allowed: 'Dig selv, med en attest',
    },
    in_dependant_care: {
      title: 'Pleje af handicappet slægtning',
      allowed:
        'Behandling, sygepleje, træning og genoptræning, du har betalt\nEn godkendt forsikringsordning til vedkommende',
      not_allowed: 'En slægtning uden attest, eller som selv tager fradraget',
    },
    in_first_home_loan: {
      title: 'Ekstra renter på den første bolig',
      allowed:
        'Renter over grænsen for et boliglån, på et lån godkendt fra april 2019 til marts 2022\nDin første bolig, med en værdi for stempelafgift på op til 45 lakh ₹',
      not_allowed: 'Lån, der er godkendt senere',
    },
    in_vehicle_loan: {
      title: 'Lån til et elkøretøj',
      allowed: 'Renter på et lån godkendt fra april 2019 til marts 2023',
      not_allowed: 'Afdrag på selve lånet\nLån, der er godkendt senere',
    },
    in_rebate: {
      title: 'Rabat',
      allowed:
        'Lavere indkomster: ingen skat under en årlig grænse, som er højere i den nye ordning',
    },
    in_savings: {
      title: 'Opsparing og forsikring (80C)',
      allowed:
        'EPF, PPF, ELSS, NSC, Sukanya og et 5-årigt skattebesparende indskud\nLivsforsikring, undervisning for to børn, afdrag på boliglån',
      not_allowed: 'Din arbejdsgivers EPF-andel\nLivsforsikring til dine forældre',
    },
    in_rent: {
      title: 'Husleje',
      allowed:
        'Den bolig, du lejer og bor i, med huslejekvitteringer\nHusleje betalt til en forælder, der ejer boligen',
      not_allowed:
        'En bolig, du ejer, eller som din ægtefælle eller dit barn ejer, hvor du bor\nUdlejers PAN mangler ved husleje over 1 lakh ₹',
    },
    in_health: {
      title: 'Sundhedsforsikring',
      allowed:
        'Præmier for dig, din ægtefælle og dine børn, ikke kontant\nHelbredsundersøgelser, op til 5.000 ₹\nLægeregninger for alle på 60 eller ældre uden forsikring',
      not_allowed: 'Dækning, din arbejdsgiver betaler\nSvigerforældre, brødre og søstre',
    },
    in_health_parents: {
      title: 'Sundhedsforsikring til forældre',
      allowed:
        'Præmier for dine forældre, ikke kontant\nLægeregninger for en forælder på 60 eller ældre uden forsikring',
      not_allowed: 'Svigerforældre',
    },
    in_home_loan: {
      title: 'Renter på boliglån',
      allowed: 'Renter på den bolig, du bor i, når den er færdig',
      not_allowed:
        'Afdrag på selve lånet: de er opsparing (80C)\nMere end 30.000 ₹ til reparationer, eller til en bolig, der er færdig over fem år efter lånet',
    },
    in_municipal_tax: {
      title: 'Kommunal skat',
      allowed: 'Ejendomsskat, du har betalt i året for den bolig, du udlejer',
      not_allowed: 'Ejerforeningsbidrag og reparationer: de tredive procent dækker dem',
    },
    in_let_interest: {
      title: 'Lånerenter på en udlejet bolig',
      allowed: 'Renter på lånet til den bolig, du udlejer',
      not_allowed: 'Afdrag på selve lånet',
    },
    in_nps: {
      title: 'Ekstra NPS',
      allowed: 'Dine egne indskud i NPS, oven i 80C',
      not_allowed: 'Rupees, der allerede er talt med under 80C\nDin arbejdsgivers andel',
    },
    in_nps_employer: {
      title: 'Arbejdsgiverens NPS',
      allowed: 'Det, din arbejdsgiver betaler ind på din NPS, i begge ordninger',
      not_allowed: 'Dine egne indskud',
    },
    in_education_loan: {
      title: 'Renter på studielån',
      allowed: 'Renter på et banklån til studier efter 12. klasse\nI op til otte år',
      not_allowed: 'Afdrag på selve lånet\nLån fra familie',
    },
    in_deposit_interest: {
      title: 'Renter på indskud',
      allowed:
        'Renter på opsparingskonto, allerede i din øvrige indkomst\nFra 60 alle renter på indskud',
      not_allowed: 'Faste indskud før 60\nObligationer',
    },
    in_illness: {
      title: 'Alvorlig sygdom',
      allowed:
        'Kræft, nyresvigt og andre opførte sygdomme, med en speciallæges recept\nDin eller en forsørgets, en forælder medregnet',
      not_allowed: 'Almindelig sygdom\nDet, forsikring har betalt',
    },
    in_donations: {
      title: 'Gaver',
      allowed: 'Godkendte velgørende organisationer, via bank, med Form 114',
      not_allowed: 'Kontanter over 2.000 ₹\nVarer og mad',
    },
    in_donations_full: {
      title: 'Gaver til nationale fonde',
      allowed: 'PM CARES, premierministerens og ministerpræsidenternes nødhjælpsfonde',
      not_allowed: 'Kontanter over 2.000 ₹',
    },
    in_professional_tax: {
      title: 'Erhvervsskat',
      allowed: 'Delstatsskat trukket af din løn',
      not_allowed: 'Indkomstskat og EPF',
    },
    in_child_allowance: {
      title: 'Børnetillæg',
      allowed:
        'Tillæg, din arbejdsgiver betaler for to børn: op til 3.000 ₹ om måneden hver til skole, 9.000 ₹ til kostskole',
      not_allowed: 'Skolepenge uden et tillæg',
    },
    cn_basic: {
      title: 'Grundfradrag',
      allowed: 'Alle, for hele året',
    },
    cn_children: {
      title: 'Børn',
      allowed: 'Hvert barn fra fødslen til slutningen af fuldtidsuddannelsen, pr. måned',
    },
    cn_elders: {
      title: 'Forældre på 60 eller ældre',
      allowed: 'Ét beløb for begge forældre, delt med brødre og søstre',
    },
    cn_rent: {
      title: 'Husleje',
      allowed: 'Et fast beløb efter by, uanset huslejen',
    },
    cn_loan: {
      title: 'Lån til første bolig',
      allowed: 'Et fast beløb om måneden, uanset renterne',
    },
    cn_study: {
      title: 'Videreuddannelse',
      allowed: 'Et studie i Kina pr. måned\nEt certifikat på den officielle liste, én gang',
    },
    cn_bonus: {
      title: 'Bonus ved årets udgang',
      allowed:
        'Den bonus, der udbetales én gang om året (全年一次性奖金), beskattet for sig, når det koster mindre',
      not_allowed: 'Månedlige og kvartalsvise bonusser: de er løn',
    },
    cn_contributions: {
      title: 'Socialforsikring & boligfond',
      allowed:
        'Din egen andel af pension, sundhed, arbejdsløshed og boligfond\nSatserne varierer fra by til by: tag tallet fra din lønseddel',
      not_allowed: 'Din arbejdsgivers andel',
    },
    cn_pension: {
      title: 'Personlig pension',
      allowed: 'Indbetalt på din 个人养老金-konto i år',
      not_allowed: 'Andre pensionsprodukter',
    },
    cn_illness: {
      title: 'Alvorlig sygdom',
      allowed:
        'Udgifter inden for den offentlige forsikringsliste, som du selv har betalt\nFor dig, din ægtefælle eller børn under 18, én person ad gangen',
      not_allowed: 'Poster uden for listen\nDine forældres regninger',
    },
    cn_health_insurance: {
      title: 'Skattebegunstiget sundhedsforsikring',
      allowed: 'En police med en skattekode (税优识别码)',
      not_allowed: 'Enhver anden sundhedsforsikring',
    },
    cn_annuity: {
      title: 'Arbejdspension',
      allowed:
        'Din egen andel af en virksomheds- eller erhvervslivrente, på løn op til tre gennemsnitslønninger i din by',
      not_allowed: 'Din arbejdsgivers andel',
    },
    cn_donations: {
      title: 'Gaver',
      allowed:
        'Via en godkendt velgørende organisation eller et offentligt kontor, med en kvittering',
      not_allowed: 'Gaver direkte til en person',
    },
    nz_earner: {
      title: 'Nedslag for selvstændig indtjening',
      allowed: 'En middelindkomst, uden familienedslag eller en ydelse',
    },
    nz_donations: {
      title: 'Gaver',
      allowed:
        'Skoler, børnehaver, kirker og godkendte velgørende organisationer, 5 $ eller mere hver\nUdbetales, selv når du ikke skylder skat',
      not_allowed: 'Skole- og kursusgebyrer, lotterisedler og varer\nGaver via din løn',
    },
    nz_family_boost: {
      title: 'FamilyBoost',
      allowed: 'Gebyrer for et godkendt center for småbørn, trukket fra hvert kvartal',
      not_allowed: 'Gebyrer, som Childcare Subsidy betaler\nGaver til centret',
    },
    nz_income_protection: {
      title: 'Indkomstsikring',
      allowed: 'Dækning, hvis udbetaling beskattes',
      not_allowed: 'Livsforsikring',
    },
    nz_tax_agent: {
      title: 'Skatterådgiver',
      allowed:
        'Et honorar for at udarbejde din selvangivelse\nRenter, du har betalt til Inland Revenue',
      not_allowed: 'Bøder',
    },
    nz_investment_costs: {
      title: 'Investeringsudgifter',
      allowed: 'Renter på et lån til aktier\nProvision på renter eller udbytte',
      not_allowed: 'Bankgebyrer og renter på boliglån',
    },
    nz_imputation: {
      title: 'Imputationsnedslag',
      allowed:
        'Nedslag på newzealandsk udbytte, også i din øvrige indkomst\nUdbetales aldrig: det, der er tilovers, går videre til næste år',
      not_allowed: 'Udenlandsk udbytte',
    },
    jp_disaster: {
      title: 'Oprydning efter en katastrofe',
      allowed:
        'Fjernelse af murbrokker og reparationer efter storm, jordskælv eller sne, inden for et år',
      not_allowed: 'Det, forsikring har betalt',
    },
    th_gpf: {
      title: 'Statens pensionsfond (GPF)',
      allowed: 'Dine egne bidrag som tjenestemand (กบข.)',
      not_allowed: 'Statens bidrag',
    },
    th_spouse_life: {
      title: 'Ægtefælles livsforsikring',
      allowed: 'En police på ti år eller længere for en ægtefælle uden indkomst, gift hele året',
      not_allowed: 'En ægtefælle, der tjener: de trækker det selv fra',
    },
    de_spouse_work: {
      title: 'Din ægtefælles arbejdsudgifter',
      allowed:
        'Pendling, dage derhjemme, udstyr og kurser for den anden person på din selvangivelse',
      not_allowed: 'Dine egne udgifter, som har deres egne rækker',
    },
    de_riester: {
      title: 'Riester-kontrakt',
      allowed:
        'Dine egne indbetalinger, uden statens tilskud\nEn kontrakt fra før 2027: nyere har andre grænser, som ikke beregnes her',
      not_allowed: 'En kontrakt uden certifikat\nBasispensionen (Rürup)',
    },
    pl_internet_last: {
      title: 'Internet, andet år',
      allowed: 'Internet hjemme eller mobilt på en regning, hvis du først trak det fra for 2026',
      not_allowed: 'En første ansøgning: fradraget er udløbet\nRouteren og installationen',
    },
    fr_spouse_costs: {
      title: 'Din ægtefælles arbejdsudgifter',
      allowed:
        'Pendling, efter den officielle skala\nMåltider uden for hjemmet, arbejdstøj og kurser',
      not_allowed: 'Mere end 40 km hver vej uden grund\nDet, arbejdsgiveren har betalt tilbage',
    },
    mx_subsidy: {
      title: 'Beskæftigelsestilskud',
      allowed: 'De måneder, dine lønsedler viser et, ved lav løn',
      not_allowed: 'Måneder med højere løn',
    },
    mx_business_income: {
      title: 'Erhvervsindkomst',
      allowed: 'Honorarer og salg med en CFDI',
      not_allowed: 'Indkomst under RESICO, som har sin egen selvangivelse',
    },
    ph_donations_full: {
      title: 'Gaver, der tæller fuldt ud',
      allowed: "Statens prioriterede projekter\nGodkendte NGO'er, hvis certifikat siger det",
      not_allowed: 'Andre gaver til godkendte velgørende organisationer',
    },
    es_disabled_family: {
      title: 'Handicap i familien',
      allowed:
        'Hvert af dine børn eller forældre med en attest, mens du arbejder eller får en ydelse\nHalvdelen til hver for børn, som begge forældre gør krav på\nUdbetales, selv når du ikke skylder skat',
    },
    us_scholarship: {
      title: 'Gaver til skolestipendier',
      allowed: 'Kontante gaver til en stipendiegruppe på din delstats liste',
      not_allowed:
        'Gaver i en delstat, der ikke har tilsluttet sig\nSamme gave trukket fra som gave\nDet, et nedslag fra delstaten allerede giver tilbage',
    },
    id_borne: {
      title: 'Skat, staten betaler',
      allowed:
        'Løn op til 10 mio. Rp om måneden i de brancher, det dækker\nDin arbejdsgiver lægger det til din løn',
    },
    kr_insurance_disabled: {
      title: 'Forsikring ved handicap',
      allowed: 'En police kun til handicappede, for dig eller en forsørget',
      not_allowed: 'Den samme præmie talt med ovenfor',
    },
    kr_religious: {
      title: 'Religiøse gaver',
      allowed: 'Kirker, templer og andre religiøse organisationer',
      not_allowed: 'Ofringer uden kvittering',
    },
    se_rental_income: {
      title: 'Husleje',
      allowed:
        'Husleje for dit eget hus eller feriehus: 40.000 kr og en femtedel af resten forbliver skattefrie',
      not_allowed: 'En andelslejlighed, hvor det månedlige gebyr tæller i stedet for femtedelen',
    },
    ie_widowed_parent: {
      title: 'Nedslag for enkeforældre',
      allowed: 'En forælder med et barn hjemme, i de fem år efter en ægtefælles død',
    },
    it_pay_bonus: {
      title: 'Bonusser for lavere løn',
      allowed:
        'Lønmodtagere, der ikke fik disse bonusser i deres løn\nUdbetales, selv når du ikke skylder skat',
    },
    de_alimony: {
      title: 'Underhold til tidligere ægtefælle',
      allowed:
        'Underhold, med deres samtykke på Anlage U\nDeres sygeforsikring kommer oven i, tæller ikke med her',
      not_allowed: 'Børnebidrag',
    },
    it_alimony: {
      title: 'Underhold til tidligere ægtefælle',
      allowed: 'Regelmæssige betalinger, som en domstol har fastsat',
      not_allowed: 'Børnebidrag\nÉt engangsbeløb',
    },
    it_disabled_care: {
      title: 'Pleje ved handicap',
      allowed:
        'Sygeplejersker, terapeuter, plejepersonale, praktiserende læger og medicin, til dig eller nær familie',
      not_allowed: 'Speciallæger og operationer: de er lægeudgifter',
    },
    it_music: {
      title: 'Børns musik',
      allowed: 'Konservatorier, kor, orkestre og registrerede musikskoler, fra 5 til 18',
      not_allowed: 'Privatundervisning\nEn indkomst over 36.000 €',
    },
    it_agent: {
      title: 'Ejendomsmægler',
      allowed: 'Honoraret for køb af din primære bolig',
      not_allowed: 'En bolig, du udlejer, eller en andenbolig',
    },
    it_funeral: {
      title: 'Begravelse',
      allowed: 'Enhvers begravelse, op til grænsen for hver',
      not_allowed: 'En gravplads købt på forhånd',
    },
    it_aids: {
      title: 'Hjælpemidler ved handicap',
      allowed: 'Kørestole, elevatorer og telefoner eller computere, der hjælper',
      not_allowed: 'Byggearbejder, der også trækkes fra som renovering',
    },
    ca_caregiver: {
      title: 'Beløb for plejere',
      allowed: 'Et barn med handicap eller en voksen slægtning, der er afhængig af dig',
    },
    any_business_income: {
      title: 'Erhvervsindkomst',
      allowed: 'Kundebetalinger, salg og provisioner\nAlt, din virksomhed tjente i året',
      not_allowed: 'Din løn\nLån og dine egne penge sat ind',
    },
    br_business_expense: {
      title: 'Erhvervsudgifter',
      allowed: 'Husleje, strøm, telefon, forsyninger og personale til dit arbejde',
      not_allowed:
        'Brændstof, transport og parkering, medmindre du er handelsrepræsentant\nUdstyr og leasing\nPrivat forbrug',
    },
    fr_rental_expense: {
      title: 'Udlejningsudgifter',
      allowed:
        'Reparationer, forbedringer af en bolig, forsikring, ejendomsskat og mæglergebyrer\nRenter på lånet, så langt huslejen dækker dem',
      not_allowed:
        'Renter ud over huslejen: de venter på senere husleje\nByggeri eller udvidelse\nAfdrag på selve lånet',
    },
    br_rental_expense: {
      title: 'Udlejningsudgifter',
      allowed:
        'Ejendomsskat (IPTU) og fællesudgifter, du har betalt\nGebyrer til mægler, platform og opkrævning',
      not_allowed: 'Reparationer, forsikring og forbedringer\nRenter og afdrag på lån',
    },
    tr_business_income: {
      title: 'Erhvervsindkomst',
      allowed: 'Kundebetalinger, salg og provisioner\nAlt, din virksomhed tjente i året',
      not_allowed:
        'Din løn\nOverskud efter den enkle metode (basit usul)\nIndtægter fra indhold eller apps gennem den bankkonto, der trækker 15 %',
    },
    tr_rental_expense: {
      title: 'Udlejningsudgifter',
      allowed:
        'Reparationer, forsikring, ejendomsskat og mæglergebyrer\n5 % af det, én udlejet bolig kostede dig, i fem år, og den husleje, du selv betaler for din bolig, op til den husleje, du modtager',
      not_allowed: 'Renter på lån\nForbedringer',
    },
    any_business_expense: {
      title: 'Erhvervsudgifter',
      allowed: 'Udgifter kun til virksomheden\nSoftware, forsyninger, annoncer, rejser til kunder',
      not_allowed: 'Privat forbrug\nBøder',
    },
    no_rental_income: {
      title: 'Lejeindtægter',
      allowed:
        'Husleje fra en ejendom, du ikke bor i\nKorttidsudlejning af din egen bolig eller dit feriehus, under 30 dage: indtast 85 % af det, der er over 15.000 kr, og ingen udgifter',
      not_allowed:
        'En del af din egen bolig, der udlejes længere, hvis du selv bruger mindst halvdelen: det er skattefrit',
    },
    any_rental_income: {
      title: 'Lejeindtægter',
      allowed: 'Husleje modtaget i året',
      not_allowed: 'Depositum, der skal tilbagebetales\nPenge fra salg af ejendommen',
    },
    vn_rental_income: {
      title: 'Lejeindtægter',
      allowed: 'Husleje modtaget i året',
      not_allowed: 'Korte ophold: de tæller som erhverv\nDepositum, der skal tilbagebetales',
    },
    cn_rental_income: {
      title: 'Lejeindtægter',
      allowed: 'Husleje modtaget i året, minus de skatter, du har betalt af den',
      not_allowed: 'Depositum, der skal tilbagebetales\nPenge fra salg af ejendommen',
    },
    cn_repairs: {
      title: 'Reparationer på det, du udlejer',
      allowed: 'Reparationer med en faktura, op til 800 ¥ om måneden',
      not_allowed: 'Forbedringer og møbler',
    },
    ie_rental_expense: {
      title: 'Udlejningsudgifter',
      allowed: 'Reparationer, forsikring, gebyrer til mægler og RTB, og renterne på lånet',
      not_allowed: 'Local Property Tax\nAfdrag på selve lånet\nForbedringer',
    },
    any_rental_expense: {
      title: 'Udlejningsudgifter',
      allowed: 'Reparationer, forsikring, ejendomsskat og mæglergebyrer',
      not_allowed: 'Lånafdrag, bortset fra renterne, hvor de er tilladt\nForbedringer',
    },
  },
};

export default da;
