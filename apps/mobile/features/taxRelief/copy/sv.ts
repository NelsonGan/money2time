const sv = {
  countries: {
    MY: 'Malaysia',
    SG: 'Singapore',
    ID: 'Indonesien',
    PH: 'Filippinerna',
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
    NZ: 'Nya Zeeland',
    GB: 'Storbritannien',
    IE: 'Irland',
    US: 'USA',
    CA: 'Kanada',
    DE: 'Tyskland',
    FR: 'Frankrike',
    NL: 'Nederländerna',
    ES: 'Spanien',
    IT: 'Italien',
    PT: 'Portugal',
    PL: 'Polen',
    SE: 'Sverige',
    NO: 'Norge',
    DK: 'Danmark',
    TR: 'Turkiet',
    UA: 'Ukraina',
    AE: 'Förenade Arabemiraten',
    SA: 'Saudiarabien',
    BR: 'Brasilien',
    MX: 'Mexiko',
  },
  year_hint: 'Inkomst från {{start}} till {{end}}',
  estimated: 'Beräknad',
  apart: 'Beskattas separat',
  nothing_title: '{{country}} har ingen inkomstskatt för privatpersoner',
  nothing_body: 'Det finns inget att yrka eller lämna in.',
  non_resident:
    'Personer som inte är bosatta betalar skatt enligt andra regler, oftast utan de här yrkandena, så det finns inget att hålla koll på.',
  withheld: 'Innehållen skatt ({{withheld}})',
  paid_yourself: 'Skatt du betalat själv',
  bank_tax: 'Skatt som en bank hållit inne, eller som du betalat',
  income_hint:
    'Från din {{document}}: ”{{salary}}” är din lön och ”{{withheld}}” skatten som dragits av.',
  prefilled:
    'Förifyllt från {{count}} löneposter för {{year}}. Ändra till ”{{salary}}” på din {{document}}, din lön före skatt.',
  add_paid: 'Lägg till skatten som dragits från din lön för att se din återbetalning.',
  statement_hint: 'Inget kvitto behövs. Använd din {{document}} eller ditt årsbesked.',
  other_income:
    'Ränta, utdelning, royalty och andra inkomster som tas upp i din deklaration tillsammans med lönen.',
  other_income_apart:
    'Royalty, utländsk inkomst och annat som beskattas tillsammans med lönen. Ta inte med ränta och utdelning: de beskattas separat.',
  deductions: 'Avdrag',
  credits: 'Skattereduktioner',
  gives_income: '{{amount}} avdrag på inkomsten',
  gives_tax: '{{amount}} lägre skatt',
  amount_placeholder: 't.ex. årsbesked',
  disclaimer:
    'Endast uppskattningar, enligt reglerna från {{authority}} som de är publicerade. Skatteavdrag lämnar inte in deklarationen åt dig och ersätter inte rådgivning.',
  summary_other: 'Företag och uthyrning',
  summary_footer:
    'Uppskattning från Money2Time. Kontrollera den mot din {{document}} och dina årsbesked.',
  hk_provisional: 'Redan betald preliminärskatt',
  hk_other_income:
    'En pension och andra inkomster som beskattas som din lön. Ränta, utdelning och aktievinster beskattas inte: ta inte med dem.',
  tw_other_income:
    'Den beskattade delen av en pension och andra inkomster i din deklaration, även din make eller makas. Av arvoden för skrivande och föredrag räknas 70% av det som överstiger 180 000 NT$. Ränta och utdelning har egna rader.',
  de_other_income:
    'Den beskattade delen av en pension (Besteuerungsanteil) minus 102 €, royalty och utländsk inkomst. Ta inte med ränta och utdelning: de beskattas separat.',
  kr_other_income:
    'En allmän pension efter sitt eget avdrag (연금소득공제), royalty och andra inkomster som beskattas tillsammans med lönen. Ta inte med ränta och utdelning: de beskattas separat.',
  th_other_income:
    'Royalty, utländsk inkomst och annat som beskattas tillsammans med lönen. En pension hör till lönen. Ta inte med ränta och utdelning: de beskattas separat.',
  pensions_income:
    'Pensioner, utländsk inkomst och annat som beskattas tillsammans med lönen. Ta inte med ränta och utdelning: de beskattas separat.',
  pt_other_income: 'Pensioner. Ta inte med ränta och utdelning: de beskattas separat.',
  pension_free_income:
    'Utländsk inkomst och annat som beskattas tillsammans med lönen. Ta inte med en statlig pension, som inte beskattas, eller ränta och utdelning, som beskattas separat.',
  tr_other_income:
    'Utländsk inkomst och allt annat som beskattas tillsammans med lönen, och hälften av din utdelning när den hälften ligger över en årlig gräns (400 000 ₺ 2026). Ta inte med en statlig pension, som inte beskattas, och ränta, som beskattas separat.',
  ua_income_abroad:
    'Inkomster från utlandet och annat som beskattas tillsammans med din lön och som ska deklareras senast 30 april. Ta inte med en statlig pension, som inte beskattas, och inte ränta och utdelning, som beskattas separat.',
  payment_dates: 'Om du betalar skatt i delbetalningar',
  other_dates: 'Andra datum',
  vn_rent_return: 'Deklaration för uthyrning (01/BĐS)',
  vn_employer: 'Din arbetsgivare ordnar det åt dig',
  vn_business_return: 'Deklaration för företag (02/CNKD-TNCN-QTT)',
  cn_business_return: 'Deklaration för ett företag (经营所得 B表)',
  gb_register: 'Meddela HMRC, om du inte deklarerade förra året',
  instalment: 'Delbetalning {{n}} av {{count}}',
  interim: 'Delbetalning under året',
  th_half_year: 'Halvårsdeklaration (ภ.ง.ด.94)',
  gb_other_income:
    'Skattepliktiga pensioner, bidrag och andra inkomster i din deklaration. Ränta och utdelning har egna rader. Ta inte med ISA.',
  ie_other_income:
    'Utländsk inkomst och andra inkomster i din deklaration. En pension från ett jobb hör till lönen, och den statliga pensionen har en egen fråga. Ta inte med ränta på insättningar: DIRT på den är slutgiltig.',
  us_other_income:
    'Pensioner, den skattepliktiga delen av Social Security, arbetslöshetsersättning och andra inkomster i din deklaration. Ränta och utdelning har egna rader.',
  us_estimated: 'Beräknad skatt du betalat',
  au_other_income:
    'Ränta, utdelning med tillhörande franking credits, skattepliktiga pensioner och bidrag, samt den beskattade delen av kapitalvinster.',
  ca_other_income:
    'Ränta, pensioner, hälften av dina kapitalvinster och utdelning till det skattepliktiga beloppet på dina intyg.',
  fr_other_income:
    'Pensioner och underhåll du fått. De tio procenten för pensioner dras av automatiskt. Ta inte med ränta och utdelning: de beskattas separat.',
  nl_other_income:
    'Statliga och andra pensioner, bidrag och partnerunderhåll du fått; hälsoavgiften på underhållet räknas inte här. Ta inte med sparande och investeringar: de beskattas separat, i box 3.',
  es_other_income:
    'Andra inkomster i den allmänna skalan, med imputerad hyra för en andra bostad. En pension eller arbetslöshetsersättning hör till lönen. Ränta och utdelning har en egen rad.',
  id_other_income:
    'Royalty, fordonshyra, utländsk inkomst och andra inkomster i din deklaration. Ta inte med det som omfattas av slutlig skatt, som bankränta och utdelning.',
  ph_other_income:
    'Andra inkomster i din deklaration. Ta inte med bankränta och utdelning: skatten på dem är slutgiltig.',
  se_other_income:
    'Pensioner och andra förvärvsinkomster i din deklaration. Sjukpenning och föräldrapenning har en egen fråga, ränta och utdelning en egen rad.',
  no_other_income:
    'Pensioner från Nav eller en arbetsgivare. Ersättning vid funktionsnedsättning och AAP hör till lönen. Ränta och utdelning har egna rader. Förmögenhetsskatt räknas inte ut här.',
  dk_other_income:
    'Pensioner, bidrag, SU och andra inkomster utan AM-bidrag. Ränta, utdelning och vinster har egna rader.',
  br_other_income:
    'Pensioner och andra skattepliktiga inkomster, inte 13:e lönen, vinstandelar eller utdelning: de beskattas separat. Över 600 000 R$ om året med utdelning kan en minimiskatt tillkomma som inte räknas ut här.',
  mx_other_income:
    'Real ränta från din banks årsbesked och andra inkomster i din deklaration. En pension räknas bara över 15 UMA per dag, cirka 53 500 $ i månaden. Utdelning har en egen rad.',
  in_other_income:
    'Ränta, utdelning och en familjepension minus en tredjedel av den, upp till 25 000 ₹ (15 000 ₹ i det gamla systemet). En pension från din arbetsgivare hör till lönen. Ta inte med kapitalvinster, lotterivinster och krypto.',
  cn_other_income:
    'Den beskattade delen av författararvoden (56%) och royalty (80%). Om du bara valt ”Uthyrning”, välj även ”Företag eller frilans” med ”Arvoden för tjänster”: först då räknas dina avdrag. Ta inte med ränta och utdelning: de beskattas vid källan.',
  nz_other_income:
    'NZ Super, ränta, utdelning med tillhörande imputation credits och ersättning för uppdrag. Ta inte med PIE- och KiwiSaver-inkomst: den beskattas separat.',
  jp_other_income:
    'Allmänna pensioner efter sitt eget avdrag (公的年金等控除) och minus ytterligare 100 000 ¥ om du också har lön, samt royalty och andra inkomster som beskattas tillsammans med lönen. Ta inte med ränta och utdelning: de beskattas separat.',
  section: {
    donations: 'Gåvor',
  },
  section_note: {
    donations: 'Spara det officiella kvittot för varje gåva.',
  },
  rules: {
    off_income: 'Dras av från din inkomst före skatt.',
    part_off_income: '{{percent}} av det dras av från din inkomst före skatt.',
    scale_off_income: 'Dras av från din inkomst före skatt, enligt en officiell skala.',
    off_tax: 'Dras direkt från din skatt.',
    no_cash: 'Räknas bara när du betalat med kort eller överföring.',
    part_off_tax: '{{percent}} av det dras från din skatt.',
    scale_off_tax: 'Dras från din skatt, enligt en officiell skala.',
    per_day: '{{amount}} per dag.',
    per_hour: '{{amount}} per timme.',
    per_km: '{{amount}} per kilometer.',
    per_mile: '{{amount}} per mil (mile).',
    refundable: 'Betalas ut även om du inte har någon skatt att betala.',
    above: 'Bara den del som överstiger {{amount}} räknas.',
    above_share: 'Bara den del som överstiger {{percent}} av din inkomst räknas.',
    above_lower:
      'Bara den del som överstiger {{amount}}, eller {{percent}} av din inkomst om det är mindre, räknas.',
    above_formula: 'Bara den del som överstiger ett tröskelvärde kopplat till din inkomst räknas.',
    up_to_share: 'Upp till {{percent}} av din inkomst.',
    follows_income: 'Gränsen följer din inkomst.',
    shares: 'Delar en gräns med {{name}}.',
    each_child: 'Varje barn har en egen gräns, så ta inte med det som överstiger den.',
    each_person: 'Varje person har en egen gräns, så ta inte med det som överstiger den.',
    beats: 'Lönar sig när sådana kostnader sammanlagt överstiger de {{amount}} du får ändå.',
    estimated: 'Beräknas utifrån din lön tills du lägger till det riktiga beloppet.',
    both: 'Lägg ihop ditt och din make/makas belopp.',
    group: 'De här delar på en gräns på {{cap}}.',
    on_return: 'I din deklaration: {{name}}',
    cn_repairs: 'Dras av från hyran innan den beskattas.',
    gb_pension:
      'Din leverantör yrkar grundskattesatsen och lägger till den själv. Det du betalar utöver den satsen kommer tillbaka här.',
    gb_gift_aid:
      'Välgörenhetsorganisationen yrkar grundskattesatsen och lägger till den själv. Det du betalar utöver den satsen kommer tillbaka här.',
    ca_credit: 'Dras från din skatt med de lägsta federala och provinsiella skattesatserna.',
    fr_real_costs:
      'Räknas i stället för de tio procenten som dras av från din lön, när det blir mer.',
    pt_union: 'Dras från din inkomst två gånger.',
    pt_self_social:
      'Dras från din företagsinkomst, för den del som överstiger en tiondel av dina intäkter.',
    se_on_invoice:
      'Redan avdraget på fakturan, så det påverkar inte din återbetalning. Den årliga gränsen räknas ändå.',
    dk_local:
      'Dras från din inkomst för kommunalskatt och kyrkoskatt, så det är värt ungefär en fjärdedel av beloppet.',
    dk_interest:
      'Dras från din inkomst för kommunalskatt och kyrkoskatt, med en liten extra skattereduktion upp till en årlig gräns.',
    ph_payroll: 'Din arbetsgivare har redan räknat bort det från din skattepliktiga lön.',
    br_full_tax:
      'Dras från din skatt i den fullständiga modellen, när dina yrkanden överstiger den fasta rabatten på tjugo procent.',
    br_full:
      'Räknas i den fullständiga modellen, när dina yrkanden överstiger den fasta rabatten på tjugo procent.',
    in_old: 'Räknas bara i det gamla systemet. Det billigaste av de två systemen används.',
    in_rent:
      'Räknas bara i det gamla systemet, för hyran över en tiondel av din lön, upp till en gräns.',
    de_riester:
      'Dras från din inkomst när det sparar mer än de statliga tilläggen, som då tas tillbaka.',
  },
  extras: {
    surcharge: 'Tillägg',
    local: 'Kommunal inkomstskatt',
    church: 'Kyrkoavgift',
    social: 'Socialavgifter',
    hk_property: 'Fastighetsskatt',
    hk_profits: 'Vinstskatt',
    business_tax: 'Skatt på ditt företag',
    rental_tax: 'Skatt på din hyresinkomst',
    jp_surtax: 'Återuppbyggnadstillägg',
    tw_dividends: 'Skatt på utdelning, 28%',
    gb_class4: 'National Insurance klass 4',
    gb_child_benefit: 'Avgift för Child Benefit',
    gb_gift_aid: 'Gift Aid-skatt att täcka',
    ie_usc: 'Universal Social Charge',
    ie_prsi: 'PRSI',
    us_self_employment: 'Egenavgifter',
    us_medicare: 'Extra Medicare- och investeringsskatt',
    au_medicare: 'Medicare-avgift',
    au_surcharge: 'Tilläggsavgift för Medicare',
    au_study_loan: 'Återbetalning av studielån',
    ca_provincial: 'Provinsskatt',
    ca_health_premium: 'Ontario Health Premium',
    ca_cpp: 'CPP på ditt företag',
    de_child_benefit: 'Avräknat barnbidrag',
    de_trade_tax: 'Gewerbesteuer',
    fr_high_income: 'Bidrag för höga inkomster',
    nl_adjustment: 'Begränsning av avdrag i högsta skattesatsen',
    nl_health: 'Inkomstberoende bidrag till sjukvårdsförsäkring (Zvw)',
    it_region: 'Regionalt tillägg',
    it_town: 'Kommunalt tillägg',
    pl_solidarity: 'Solidaritetsavgift',
    se_pension_fee: 'Allmän pensionsavgift',
    se_fees: 'Begravnings-, kyrko- och public service-avgift',
    se_house_fee: 'Fastighetsavgift',
    se_pension_tax: 'Särskild löneskatt på pensionssparande',
    se_capital: 'Skatt på kapital',
    no_bracket: 'Toppskatt',
    no_insurance: 'Folketrygd',
    dk_am: 'AM-bidrag',
    dk_shares: 'Skatt på utdelning och vinster',
    ua_levy: 'Krigsskatt',
    ua_other_income: 'Skatt på andra inkomster',
    in_cess: 'Hälso- och utbildningsavgift (cess)',
    cn_bonus: 'Skatt på din bonus vid årets slut',
    nz_acc: 'ACC-avgift för förvärvsarbetande',
    jp_surtax_defence: 'Återuppbyggnads- och försvarstillägg',
    de_riester: 'Tillbakatagna Riester-tillägg',
    se_invoices: 'RUT-, ROT- och gröna skattereduktioner att betala tillbaka',
    ca_oas: 'Folkpension (OAS) att betala tillbaka',
  },
  filing: {
    form: '{{form}}',
    sign_in: 'Logga in på {{portal}} med {{login}}.',
    open: 'Öppna {{form}} för {{year}}.',
    check_pay: 'Kontrollera lönen och skatten som redan är ifyllda mot din {{document}}.',
    add_income: 'Lägg till din inkomst från företag, uthyrning eller annat och dess kostnader.',
    claims: 'Ange varje yrkande från din sammanfattning nedan.',
    submit: 'Jämför resultatet med din uppskattning här och lämna sedan in senast {{date}}.',
    pay: 'Betala eventuellt restbelopp senast {{date}}. En återbetalning går till ditt bankkonto.',
    pay_bill: 'Vänta på skatteräkningen och betala senast på datumet som står på den.',
    refund: 'Återbetalningen går till ditt bankkonto.',
    keep: 'Spara bekräftelsen och markera sedan deklarationen som inlämnad.',
    kr_data:
      'Öppna uppgifterna för årsavräkningen (연말정산 간소화) på Hometax från och med 15 januari.',
    kr_add: 'Lägg till kvitton som saknas, till exempel glasögon, hyra eller gåvor.',
    kr_employer:
      'Lämna uppgifterna och ditt avdragsformulär till din arbetsgivare senast den dag de bestämmer.',
    kr_result: 'Återbetalningen, eller det du ska betala, kommer med din februarilön.',
    kr_missed: 'Missade du något? Yrka det i majdeklarationen, eller inom fem år.',
    us_open: 'Öppna IRS Free File eller ditt skatteprogram och starta {{form}} för {{year}}.',
    us_state: 'De flesta delstater har en egen deklaration: lämna in den också.',
    ca_open:
      'Starta {{form}} för {{year}} i programvara från {{portal}} och låt den fylla i dina intyg från din {{login}}.',
    ca_quebec:
      'Lämna också in Québecs egen deklaration (TP-1) till Revenu Québec, senast samma dag.',
    it_payroll:
      'Din arbetsgivare lägger till återbetalningen på din lön från juli, eller drar det du ska betala från den.',
    pt_invoices: 'Kontrollera dina fakturor i e-Fatura senast i slutet av februari.',
    ph_substituted:
      'En arbetsgivare under hela året, rätt skatt innehållen, ingen annan inkomst, och samma sak för din make eller maka? Då räknas din {{document}} som din deklaration, och du behöver inte lämna in något mer.',
    ph_open: 'Öppna {{form}} i paketet {{portal}} och fyll i din {{login}}.',
    br_parts:
      'Mer än 100 R$ att betala? Det kan delas upp i högst 8 månadsbetalningar, med ränta från den andra.',
    ph_half: 'Mer än 2 000 ₱ att betala? Hälften av det kan vänta till 15 oktober.',
    gb_no_return:
      'Med enbart lön behöver du kanske ingen deklaration: yrka avdrag för jobbkostnader och pensionsavdrag online, upp till fyra år bakåt.',
    gb_digital:
      'Har du mer än {{limit}} om året från ett företag och uthyrning före kostnader, använd programvara för Making Tax Digital: uppdateringar ska vara inne senast 7 augusti, 7 november, 7 februari och 7 maj.',
    nz_acc: 'ACC fakturerar avgifterna för ditt företag själv: de räknas inte här.',
    id_rent:
      'De 10 % på hyra ska betalas senast den 15:e i månaden efter att du fick den, om inte ett företag som hyr av dig har hållit inne dem.',
    vn_vat:
      'Över 1 miljard ₫ om året är ett företag eller uthyrning också skyldigt att betala moms, som inte räknas här.',
    cn_rent_monthly:
      'Hyra ingår inte i den här deklarationen: anmäl den inom 15 dagar efter varje månad.',
    tr_payroll:
      'Lämna försäkringskvitton, fackavgifter och ett läkarutlåtande om funktionsnedsättning till din arbetsgivare: de räknas i löneberäkningen, månad för månad.',
    tr_no_return:
      'Med en arbetsgivare och ingen hyresinkomst eller verksamhet finns ingen deklaration att lämna in. Din skatt via lönen är slutgiltig.',
    ua_single_quarterly:
      'Enhetsskatten har en egen deklaration (Декларація платника єдиного податку): lämna in den inom 40 dagar efter varje kvartal, den sista senast {{single}}.',
    ua_single_yearly:
      'Enhetsskatten har en egen deklaration (Декларація платника єдиного податку): lämna in den en gång om året, senast {{single}}.',
    nz_automatic:
      'Inland Revenue räknar ut din skatt själva från slutet av maj. Kontrollera resultatet i {{portal}}.',
    nz_other_costs:
      'Lägg till inkomstskydd, avgift till ett skatteombud eller investeringskostnader i den beräkningen.',
    nz_separate:
      'Yrka gåvor och barnomsorg separat i {{portal}}: de betalas ut för sig, upp till fyra år tillbaka.',
  },
  checklist: {
    document: 'Din {{document}} för {{year}}, från varje arbetsgivare.',
    statements: 'Årsbesked för försäkringar, pension och lån.',
    receipts: 'Kvitton och fakturor för det du yrkar.',
    business: 'Företagets intäkter och kostnader, med fakturor.',
    rental: 'Mottagen hyra och kvitton för vad fastigheten kostat dig.',
    investments: 'Årsbesked för ränta och utdelning.',
    keep: 'Spara kvitton och underlag i {{years}} år.',
  },
  questions: {
    resident: {
      title: 'Har du bott där under större delen av {{year}}?',
      info: 'Ett halvår eller mer gör dig oftast skattskyldig som bosatt.',
    },
    marital: {
      title: 'Civilstånd',
    },
    disabled: {
      title: 'Har du en officiellt erkänd funktionsnedsättning?',
    },
    incomeTypes: {
      title: 'Hur får du din inkomst?',
    },
    children: {
      title: 'Barn du försörjer',
    },
    hk_spouse: {
      title: 'Din make eller maka',
      info: 'Avdraget för gifta gäller en make eller maka utan lön, eller när ni beskattas tillsammans. Tillsammans kostar aldrig mer: IRD tar ut två räkningar när det blir billigare.',
      options: {
        none: 'Ingen lön',
        separate: 'Beskattas separat',
        joint: 'Beskattas tillsammans',
      },
    },
    hk_home: {
      title: 'Ditt boende',
      info: 'Hyra enligt ett stämplat hyresavtal räknas när ingen av er äger en bostad i Hongkong.',
      options: {
        rent: 'Jag hyr',
        loan: 'Jag betalar bolån',
        neither: 'Inget av dem',
      },
    },
    hk_sole_carer: {
      title: 'Tar du huvudsakligen hand om dem själv?',
      info: 'Inte under ett år då du var gift och bodde ihop under någon del av det.',
    },
    hk_home_with_child: {
      title: 'Bor ett barn som är fött från och med 25 oktober 2023 hos dig?',
      info: 'Minst sex månader under året. Det höjer gränsen för hyra eller ränta på bolån.',
    },
    hk_dependants: {
      title: 'Familj du försörjer',
      info: 'Föräldrar och far- eller morföräldrar till någon av er, som bor i Hongkong och som ingen annan yrkar för. Bor de inte hos dig: du gav dem minst 12 000 HK$ under året.',
    },
    hk_insurance: {
      title: 'Frivillig sjukförsäkring (VHIS)',
      info: 'Du, din make eller maka, barn, föräldrar, far- och morföräldrar, bröder och systrar i en certifierad plan som du eller din make eller maka har.',
    },
    vn_region: {
      title: 'Minimilöneregion för din arbetsplats',
      info: 'Den avgör hur stor del av din lön som tas för arbetslöshetsförsäkringen. Storstäder tillhör oftast region I.',
    },
    vn_dependants: {
      title: 'Personer som är beroende av dig',
      info: 'Barn under 18, eller som studerar med låg inkomst; en make eller maka eller föräldrar över arbetsför ålder eller som inte kan arbeta, med låg inkomst. Var och en räknas för en skattebetalare, när de är registrerade.',
    },
    kr_spouse: {
      title: 'Har din make eller maka låg eller ingen inkomst?',
      info: 'Inkomst upp till 1 miljon ₩ om året, eller lön upp till 5 miljoner ₩. Från 2027 gäller 3 miljoner ₩ och 7,5 miljoner ₩.',
    },
    kr_newly_wed: {
      title: 'Registrerade du ditt äktenskap {{year}}?',
    },
    kr_woman: {
      title:
        'Är du en kvinna som är gift, eller som är familjeförsörjare med personer att försörja?',
      info: 'Det ger ett litet extra avdrag när din inkomst är 30 miljoner ₩ eller lägre.',
    },
    kr_expense_rate: {
      title: 'Schablonavdrag för din yrkeskod',
      info: 'Den 단순경비율 som Hometax visar för din kod; 64,1% för andra personliga tjänster. Den gäller vid intäkter under 36 miljoner ₩ förra året, eller under 75 miljoner ₩ det första året: annars anger du 0 och lägger till dina verkliga kostnader. Utan lön är gåvor till välgörenhet en sådan kostnad.',
    },
    kr_small_firm: {
      title: 'Skattelättnad för små företag',
      info: 'Bara om du ansökte om den via din arbetsgivare. Ungdom: 15 till 34 år när du anställdes. Övriga: 60 år eller äldre, med funktionsnedsättning, eller åter efter ett avbrott i karriären. Från 2027 får övriga upp till 90% i vissa regioner, vilket inte räknas här.',
      options: {
        none: 'Ingen',
        youth: 'Ungdom (90%)',
        other: 'Övriga (70%)',
      },
    },
    kr_children: {
      title: 'Barn du försörjer',
      info: '20 år eller yngre med låg inkomst. Ett barn med funktionsnedsättning räknas i alla åldrar.',
    },
    kr_dependants: {
      title: 'Andra du försörjer',
      info: 'Familj med låg inkomst som ingen annan yrkar för.',
    },
    kr_home: {
      title: 'Ditt boende',
      info: 'Hyra, depositionslån och bosparande räknas bara när ditt hushåll inte äger någon bostad den 31 december.',
      options: {
        rent: 'Månadshyra',
        jeonse: 'Jeonse, med lån',
        free: 'Varken egen bostad, hyra eller lån',
        own: 'Äger, med bolån',
        paid: 'Äger, utan bolån',
      },
    },
    kr_mortgage_kind: {
      title: 'Ditt bolån',
      options: {
        both: '15+ år, fast ränta och amortering',
        one: '15+ år, ett av de två',
        neither: '15+ år, inget av dem',
        short: '10 till 15 år, fast ränta eller amortering',
      },
    },
    th_spouse: {
      title: 'Din make eller maka',
      info: 'En gemensam deklaration lägger ihop båda inkomsterna på en skala, så den blir sällan billigare när ni båda har inkomst.',
      options: {
        none: 'Ingen inkomst',
        separate: 'Deklarerar separat',
        joint: 'Har inkomst, deklarerar med mig',
      },
    },
    th_senior: {
      title: 'Är du 65 år eller äldre, eller har du ett funktionshinderskort?',
    },
    th_spouse_senior: {
      title: 'Är din make eller maka 65 år eller äldre, eller har ett funktionshinderskort?',
    },
    th_trade: {
      title: 'Vad gör ditt företag?',
      info: 'De flesta branscher får dra av en fast andel för kostnader, utan kvitton. Verkliga kostnader räknas när de är högre, men inte för frilansarvoden: hälften av dem dras av, upp till 100 000 ฿ tillsammans med lön.',
      options: {
        shop: 'Butik, mat eller transport',
        freelance: 'Frilansarvoden eller provision',
        profession: 'Juridik, teknik eller redovisning',
        medicine: 'Medicin eller konst',
        other: 'Något annat',
      },
    },
    th_children: {
      title: 'Barn du försörjer',
      info: 'Under 20 år, eller upp till 25 år i högre utbildning, med inkomst under 30 000 baht. Räkna alla barn som någonsin fötts, för ordningen.',
    },
    th_dependants: {
      title: 'Andra du försörjer',
      info: 'Föräldrar som är 60 år eller äldre med inkomst upp till 30 000 baht, som bara ett barn yrkar för. Makens eller makans föräldrar räknas när din make eller maka saknar inkomst.',
    },
    jp_age: {
      title: 'Din ålder den 31 december',
    },
    jp_spouse_pay: {
      title: 'Din make eller makas lön för året',
      info: 'Före skatt; 0 om ingen. Avdraget minskar över 1,69 miljoner ¥ och upphör vid 2,07 miljoner ¥.',
    },
    jp_spouse_70: {
      title: 'Är din make eller maka 70 år eller äldre?',
    },
    jp_blue: {
      title: 'Hur för du din bokföring?',
      info: 'För blå deklaration krävs godkännande från skattemyndigheten senast 15 mars samma år. Vid hyra av färre än ungefär tio rum eller fem hus, välj den enkla bokföringen. Från 2027 ger den enkla bokföringen ingenting till ett företag som hade intäkter på över 10 miljoner ¥ två år tidigare.',
      options: {
        white: 'Vit deklaration',
        simple: 'Blå, enkel bokföring',
        books: 'Blå, dubbel bokföring',
        full: 'Blå, dubbel bokföring och e-Tax',
        ebooks: 'Blå, godkänd e-bokföring och e-Tax',
      },
    },
    jp_pension: {
      title: 'Din pensionsstatus',
      info: 'Den avgör hur mycket du får betala in till iDeCo.',
      options: {
        employee: 'Anställd',
        companyPension: 'Anställd med tjänstepension',
        civilServant: 'Offentliganställd',
        selfEmployed: 'Egenföretagare',
        spouse: 'Försörjd make eller maka',
      },
    },
    jp_family: {
      title: 'Familj du försörjer, efter ålder',
      info: 'Släktingar med inkomst upp till 620 000 ¥ (lön upp till 1,36 miljoner ¥), den 31 december. Inte din make eller maka.',
    },
    jp_student_pay: {
      title: 'Lön för ett barn i åldern 19 till 22 som tjänar mer än så',
      info: 'Upp till 1,59 miljoner ¥ räknas hela beloppet, och upp till 1,97 miljoner ¥ ett mindre. Lämna 0 om ingen.',
    },
    jp_disability: {
      title: 'Funktionsnedsättningar, du och familjen tillsammans',
    },
    jp_widow: {
      title: 'Är du en kvinna utan partner efter ett dödsfall eller en skilsmässa?',
      info: 'Efter en skilsmässa bara om du försörjer någon.',
    },
    jp_working_student: {
      title: 'Är du en studerande som arbetar?',
    },
    jp_home_loan: {
      title: 'Får du skattereduktion för bostadslån?',
      info: 'För ett lån på tio år eller längre på bostaden du bor i, när du har flyttat in under de senaste tio åren, i vissa fall 13.',
      options: {
        none: 'Nej',
        since2022: 'Flyttade in från 2022',
        before2022: 'Flyttade in senast 2021',
      },
    },
    jp_loan_limit: {
      title: 'Lånegräns för din bostad',
      info: 'Den står på ditt lånebevis. Vid inflyttning under 2026: 45 miljoner ¥ för en ny certifierad bostad, 35 miljoner ¥ för ZEH, 20 miljoner ¥ för energistandard, mer för unga familjer.',
    },
    tw_married: {
      title: 'Är du gift?',
      info: 'Ett par lämnar en deklaration. Det billigaste sättet att lägga ihop båda inkomsterna används.',
    },
    tw_cost_rate: {
      title: 'Kostnadsandel för ditt frilansarbete',
      info: 'Utan bokföring räknas en schablonandel som kostnader: 20% för programmerare och de flesta agenter, 26% för försäkringsagenter, 30% för advokater, 35% för revisorer, 45% för artister. Verkliga kostnader räknas när de är högre. För en liten butik anger du, under övriga inkomster, vinsten som skattemyndigheten har fastställt.',
    },
    tw_seniors: {
      title: 'Hur många av er är 70 år eller äldre?',
      info: 'Du och din make eller maka. Föräldrar och far- och morföräldrar räknas nedan.',
    },
    tw_rents: {
      title: 'Hyr du din bostad?',
      info: 'Hushållet får inte äga en bostad, om du inte hyr på annan ort för arbete, studier eller behandling. Hyran räknas inte längre när någon inkomst beskattas med 20%, eller utdelning med 28%.',
    },
    tw_dependants: {
      title: 'Andra i hushållet',
      info: 'Föräldrar som är 60 år eller äldre, och syskon som är minderåriga, studerar eller inte kan arbeta.',
    },
    gb_scotland: {
      title: 'Ligger ditt huvudsakliga boende i Skottland?',
    },
    gb_marriage: {
      title: 'Marriage Allowance',
      info: 'Den som tjänar minst, med inkomst upp till 12 570 £, kan överföra 1 260 £ av sitt grundavdrag till en make eller maka eller registrerad partner som betalar grundskattesats.',
      options: {
        none: 'Används inte',
        get: 'Jag får det',
        give: 'Jag ger bort det',
      },
    },
    gb_blind: {
      title: 'Är du registrerad som gravt synskadad?',
      info: 'I Skottland och Nordirland väljer du Ja om du inte kan utföra arbete som kräver syn.',
    },
    gb_pensioner: {
      title: 'Hade du uppnått pensionsåldern för State Pension den 6 april {{year}}?',
    },
    gb_child_benefit: {
      title: 'Barn du får Child Benefit för',
    },
    gb_higher_earner: {
      title: 'Tjänar du mer än din partner?',
      info: 'Över 60 000 £ betalar den som tjänar mest i ett par tillbaka en del av Child Benefit. Välj Ja om du bor ensam.',
    },
    age: {
      title: 'Din ålder vid utgången av {{year}}',
    },
    ie_status: {
      title: 'Hur beskattas du?',
      info: 'Gifta par och registrerade partner beskattas oftast tillsammans, på båda inkomsterna.',
      options: {
        single: 'Ensamstående',
        joint: 'Tillsammans med min make eller maka',
        widowed: 'Änka eller änkling',
      },
    },
    ie_landlord: {
      title: 'Får du Rental Income Relief?',
      info: 'För uthyrningar som är registrerade hos RTB och som du fortsätter hyra ut i fyra år.',
    },
    ie_side_income: {
      title: 'Tjänar du vid sidan av lönen mer än 5 000 € efter kostnader, eller 30 000 € före?',
      info: 'Då lämnar du in Form 11. Under det tar Revenue ut skatten via dina skattereduktioner.',
    },
    ie_spouse_welfare: {
      title: 'Din make eller makas statliga pension eller annat beskattat bidrag',
    },
    ie_spouse_card: {
      title: 'Är din make eller maka 70 år eller äldre, eller har ett fullt medical card?',
    },
    ie_medical_card: {
      title: 'Har du ett fullt medical card?',
      info: 'Det sänker USC när din inkomst är 60 000 € eller lägre.',
    },
    ie_home_carer: {
      title: 'Tar någon av er hand om någon hemma?',
      info: 'Ett barn, någon som är 65 år eller äldre, eller någon som saknar förmåga, inte en make eller maka. Vårdaren tjänar lite.',
    },
    ie_single_parent: {
      title: 'Uppfostrar du ett barn på egen hand?',
      info: 'Barnet bor hos dig mer än halva året, och du bor inte med en partner.',
    },
    ie_people: {
      title: 'Vilka av dessa gäller dig?',
    },
    us_resident: {
      title: 'Är du amerikansk medborgare, bosatt i USA eller har du green card?',
      info: 'Medborgare och personer med green card deklarerar oavsett var de bor.',
    },
    us_spouse_plan: {
      title: 'Har din make eller maka en pensionsplan via jobbet?',
      info: 'Välj Nej om ni deklarerar var för sig och har bott isär hela året.',
    },
    us_under_24: {
      title: 'Är du under 24 år?',
      info: 'Under 24 år betalas college-reduktionen sällan ut utöver din skatt.',
    },
    us_status: {
      title: 'Deklarationsstatus',
      info: 'Head of household: ogift, och betalar mer än hälften av kostnaden för en bostad du delar med ett barn eller en släkting. En efterlevande make eller maka med barn får välja gemensam deklaration i två år. Gift, separat deklaration: om din make eller maka specificerar avdragen har du inget standardavdrag.',
      options: {
        single: 'Single',
        joint: 'Gift, gemensam deklaration',
        head: 'Head of household',
        separate: 'Gift, separat deklaration',
      },
    },
    us_age: {
      title: 'Din ålder den 31 december',
    },
    us_work_plan: {
      title: 'Har du en pensionsplan via jobbet?',
      info: 'Ruta 13 på din W-2 visar det. Det minskar vad en IRA ger i avdrag vid högre inkomster.',
    },
    us_hsa: {
      title: 'Hälsosparkonto (HSA)',
      info: 'Med en sjukförsäkring med hög självrisk som täcker dig eller din familj.',
      options: {
        none: 'Inget',
        self: 'Täcker mig',
        family: 'Täcker min familj',
      },
    },
    au_resident: {
      title: 'Var du bosatt i Australien enligt skattereglerna?',
      info: 'Att ha bott där i sex månader eller mer räknas oftast. Med working holiday-visum (417 eller 462), välj Nej: andra skattesatser gäller.',
    },
    au_age: {
      title: 'Din ålder den 30 juni',
    },
    au_new_rental: {
      title: 'Köpte du hyresbostaden efter 12 maj 2026?',
      info: 'Från 2027-28 dras en förlust på den bara från hyresinkomsten, om den inte är nybyggd.',
    },
    au_medicare: {
      title: 'Har du rätt till Medicare?',
      info: 'De flesta med tillfälligt visum har inte det. De betalar ingen Medicare-avgift när Services Australia har intygat det.',
    },
    au_study_loan: {
      title: 'Kvarstående studielån att betala tillbaka',
      info: 'HELP, VSL och andra studielån, från ditt ATO-konto. Lämna 0 om inget.',
    },
    au_partner: {
      title: 'Hade du en partner den 30 juni?',
      info: 'Gift eller sammanboende. Din partners inkomst påverkar Medicare-avgiften och vissa offsets.',
    },
    au_partner_income: {
      title: 'Din partners skattepliktiga inkomst',
    },
    au_family: {
      title: 'Familje- och sjukförsäkring',
    },
    au_unused_super: {
      title: 'Oanvänt super-utrymme från tidigare år',
      info: 'myGov visar det. Bara om din super var under 500 000 $ vid utgången av förra juni.',
    },
    au_zone: {
      title: 'Bor du i ett avlägset område?',
      info: 'Din vanliga bostad, under mer än halva året. ATO:s zonlista visar vilken zon det är.',
      options: {
        none: 'Nej',
        a: 'Zon A',
        b: 'Zon B',
        special: 'Särskilt område',
      },
    },
    ca_province: {
      title: 'Provins den 31 december',
      info: 'Den avgör din provinsskatt. Québec har en egen deklaration (TP-1), så för Québec gäller det här den federala. I Alberta, Québec och Nunavut har Canada Workers Benefit egna belopp, som inte räknas här.',
    },
    ca_age: {
      title: 'Din ålder den 31 december',
    },
    ca_pension: {
      title: 'Får du en privat pension eller utbetalningar från RRIF?',
      info: 'Ange den under övriga inkomster. Före 65 räknas bara en livslång pension från en arbetsgivares plan.',
    },
    ca_student: {
      title: 'Var du heltidsstuderande i 13 veckor eller mer?',
      info: 'Heltidsstuderande utan barn kan inte få workers benefit.',
    },
    ca_disabled: {
      title: 'Har du ett godkänt disability tax credit (T2201)?',
    },
    ca_partner: {
      title: 'Har du en make eller maka eller en sambo (common-law partner)?',
    },
    ca_partner_income: {
      title: 'Din partners nettoinkomst',
      info: 'Rad 23600 i deras deklaration. 0 om ingen.',
    },
    ca_partner_work: {
      title: 'Vad din partner tjänade på arbete',
      info: 'Bara lön och vinst. Det räknas för Canada Workers Benefit.',
    },
    ca_children: {
      title: 'Barn som bor hos dig',
    },
    ca_rrsp_limit: {
      title: 'Avdragsgräns för RRSP',
      info: 'På ditt senaste notice of assessment. Vid 0 räknas den ut från årets lön.',
    },
    ca_fhsa_room: {
      title: 'Oanvänt FHSA-utrymme från förra året',
      info: 'Det läggs till årets gräns. Lämna 0 om du öppnade kontot i år.',
    },
    ca_first_home: {
      title: 'Köpte du din första bostad {{year}}?',
      info: 'Varken du eller din partner har bott i en egen bostad i år eller under de fyra åren innan.',
    },
    de_status: {
      title: 'Hur deklarerar du?',
      info: 'Gifta par och registrerade partner betalar oftast mindre tillsammans (Zusammenveranlagung).',
      options: {
        single: 'Ensam',
        joint: 'Tillsammans med min make eller maka',
      },
    },
    de_hebesatz: {
      title: 'Gewerbesteuer-sats i din kommun (Hebesatz)',
      info: 'På din Gewerbesteuer-avi, till exempel 400%. Lämna 0 för ett fritt yrke, som inte betalar den.',
    },
    de_turned_64: {
      title: 'Vilket år fyllde du 64?',
      options: {
        no: 'Inte ännu, eller i år',
      },
    },
    de_spouse_turned_64: {
      title: 'Vilket år fyllde din make/maka 64?',
      options: {
        no: 'Inte ännu, eller i år',
      },
    },
    de_church: {
      title: 'Betalar du kyrkoskatt?',
      options: {
        none: 'Nej',
        south: 'Ja, i Bayern eller Baden-Württemberg',
        other: 'Ja, i en annan delstat',
      },
    },
    de_disability: {
      title: 'Grad av funktionsnedsättning',
      info: 'Graden på ditt beslut. Hjälplös eller blind: märkena H, Bl eller TBl, eller vårdgrad 4 eller 5.',
      options: {
        none: 'Ingen',
        helpless: 'Hjälplös eller blind',
      },
    },
    de_private_health: {
      title: 'Privat sjukförsäkring',
    },
    de_benefits: {
      title: 'Föräldrapenning, arbetslöshetsersättning eller sjukpenning du fått',
      info: 'Elterngeld, Arbeitslosengeld, Kurzarbeitergeld eller Krankengeld. Det är skattefritt, men höjer skattesatsen på resten.',
    },
    de_family: {
      title: 'Familj du försörjer',
    },
    de_single_parent: {
      title: 'Uppfostrar du dem utan en annan vuxen i hemmet?',
    },
    de_carer: {
      title: 'Tar du hand om en släkting hemma, obetalt?',
      info: 'Vårdgraden (Pflegegrad) för personen du tar hand om.',
      options: {
        none: 'Nej',
      },
    },
    fr_status: {
      title: 'Civilstånd',
      info: 'Ogifta sambor utan PACS deklarerar var för sig.',
      options: {
        single: 'Ogift eller skild',
        couple: 'Gift eller PACS',
        widowed: 'Änka eller änkling',
      },
    },
    fr_trade: {
      title: 'Vad gör ditt företag?',
      info: 'Ett mikroföretag beskattas på en fast andel av intäkterna, oavsett vad det kostat.',
      options: {
        goods: 'Varuförsäljning',
        services: 'Tjänster',
        professions: 'Fria yrken',
        books: 'Verkliga kostnader (régime réel)',
      },
    },
    fr_maintenance_received: {
      title: 'Underhåll du fått',
      info: 'Av dina övriga inkomster: det som kom som pension alimentaire. Den låga gränsen för de tio procenten gäller bara ålderspensioner.',
    },
    fr_first_hire: {
      title: 'Är det första året du själv anställer hjälp i hemmet?',
      info: 'Då räknas 3 000 € mer av det.',
    },
    fr_letting: {
      title: 'Hur beskattas din hyresinkomst?',
      info: 'En fast andel av hyran beskattas, oavsett vad du lagt ut: upp till 15 000 € om året omöblerat, 83 600 € möblerat.',
      options: {
        bare: 'Omöblerat, micro-foncier',
        furnished: 'Möblerat, micro-BIC',
        books: 'Omöblerat, verkliga kostnader (régime réel)',
        furnishedBooks: 'Möblerat, verkliga kostnader (régime réel)',
      },
    },
    fr_home: {
      title: 'Var bor du?',
      options: {
        mainland: 'Frankrike på fastlandet eller Korsika',
      },
    },
    fr_family: {
      title: 'Personer i ditt hushåll',
      info: 'Barn under 18, eller upp till 25 som studerande när de är knutna till din deklaration.',
    },
    fr_lone_parent: {
      title: 'Bor du ensam med dem?',
      info: 'Den 1 januari, utan partner (ruta T).',
    },
    fr_low_tax: {
      title: 'Fick du pension 2025 och var din skatt för det året under 61 €?',
      info: 'Då behåller avdraget på tio procent för pensioner sin gamla, högre gräns för 2026.',
    },
    fr_raised_alone: {
      title: 'Uppfostrade du ett barn på egen hand i fem år?',
      info: 'Och du bor ensam nu (ruta L).',
    },
    fr_plan_ceiling: {
      title: 'Tak för pensionssparande',
      info: '”Plafond épargne retraite”, på ditt senaste skattebesked. Vid 0 räknas det ut från årets lön.',
    },
    nl_pensioner: {
      title: 'Har du nått pensionsåldern för statlig pension (AOW)?',
      info: '67 det här året. Välj Ja från året efter din födelsedag; under själva året får du även skattereduktionen för äldre (ouderenkorting), som inte räknas här.',
    },
    nl_hours: {
      title: 'Lägger du 1 225 timmar om året på ditt företag?',
      info: 'Starter: inte i företagande under ett av de senaste fem åren, och yrkat högst två gånger tidigare.',
      options: {
        no: 'Nej',
        yes: 'Ja',
        starter: 'Ja, som starter',
      },
    },
    nl_home_value: {
      title: 'Värdet på din egna bostad (WOZ)',
      info: 'På kommunens årliga besked. Lämna 0 om du hyr.',
    },
    nl_annuity_room: {
      title: 'Annuitetsutrymme (jaarruimte)',
      info: 'Från Belastingdienstens kalkylator. Vid 0 är det 30% av din inkomst över ett visst belopp; med en pension via jobbet är ditt utrymme mindre. Lägg till outnyttjat utrymme från tidigare år (reserveringsruimte).',
    },
    nl_born_1945: {
      title: 'Är du född före 1946?',
    },
    nl_partner_pensioner: {
      title: 'Har din partner nått pensionsåldern för statlig pension (AOW)?',
    },
    nl_partner: {
      title: 'Har du en skattemässig partner?',
      info: 'Din make eller maka, eller någon på din adress som du delar barn, bostad, testamente eller pension med.',
    },
    nl_partner_income: {
      title: 'Din partners årsinkomst',
    },
    pl_partner_pay: {
      title: 'Din partners årslön',
      info: 'Före skatt och avgifter.',
    },
    nl_lower_earner: {
      title: 'Tjänar du mindre på arbete än din partner?',
      info: 'Då är skattereduktionen för arbetande föräldrar (combinatiekorting) din. Tjänar ni lika mycket går den till den äldre av er.',
    },
    nl_young_child: {
      title: 'Bor ett barn under 12 hos dig?',
      info: 'Fött efter årets början för tolv år sedan, och på din adress i minst sex månader.',
    },
    es_region: {
      title: 'Region den 31 december',
      info: 'Hälften av skatten tillhör din region. Navarra och Baskien har en egen skatt, som inte ingår här.',
    },
    es_filing: {
      title: 'Hur deklarerar du?',
      info: 'En gemensam deklaration lönar sig oftast när en av er tjänar lite eller inget.',
      options: {
        single: 'På egen hand',
        joint: 'Tillsammans med min make eller maka',
        parent: 'Som ensamstående förälder, med mina barn',
      },
    },
    es_letting: {
      title: 'Hyresförhållandet',
      info: 'En del av vinsten på en bostad där någon bor förblir skattefri. Vissa uthyrningar får mer: en lägre hyra, eller unga hyresgäster i ett pressat område.',
      options: {
        before: 'Tecknat före 26 maj 2023',
        since: 'Tecknat sedan dess',
        none: 'Inte uthyrd som bostad',
      },
    },
    es_family: {
      title: 'Familj som bor hos dig',
      info: 'Med inkomst upp till 8 000 €. Barn under 25, eller med funktionsnedsättning i alla åldrar.',
    },
    es_halves: {
      title: 'Yrkar den andra föräldern för dem också?',
      info: 'Föräldrar som deklarerar var för sig tar hälften var.',
    },
    es_mother: {
      title: 'Är du en mor som varit försäkrad sedan förlossningen?',
      info: 'Socialförsäkring i minst 30 dagar, eller en ersättning när barnet föddes.',
    },
    es_large_family: {
      title: 'Titel som storfamilj',
      options: {
        none: 'Ingen',
        general: 'Allmän',
        special: 'Särskild',
      },
    },
    it_region: {
      title: 'Region den 1 januari',
    },
    it_town_rate: {
      title: 'Din kommuns tilläggssats',
      info: '”Addizionale comunale”, på din lönespecifikation eller finansministeriets webbplats. De flesta kommuner tar 0,8%.',
    },
    it_town_free: {
      title: 'Inkomst som din kommun lämnar fri',
      info: 'Under den tar kommunen ingenting; över den räknas hela din inkomst. 0 när ingen sådan gräns finns.',
    },
    pension_as_pay: {
      title: 'Får du pension i stället för lön?',
      info: 'Ange pensionen som din lön.',
    },
    it_regime: {
      title: 'Hur beskattas ditt företag?',
      info: 'Ordinarie: på intäkter minus kostnader. Schablonordningen (regime forfettario) tar 15%, eller 5% under de första fem åren i ett nytt företag.',
      options: {
        ordinary: 'Ordinarie, som yrkesutövare',
        trade: 'Ordinarie, som butik eller annan rörelse',
        flat15: 'Schablon, 15%',
        flat5: 'Schablon, 5%',
      },
    },
    it_coefficient: {
      title: 'Vinstandel i din verksamhet',
      info: 'Den del av dina intäkter som schablonordningen beskattar: 78% för fria yrken, 40% för handel och mat, 67% för de flesta andra.',
    },
    it_letting: {
      title: 'Hur beskattas din hyresinkomst?',
      options: {
        flat: 'Fast skatt (cedolare secca)',
        agreed: 'Fast skatt, avtalad hyra',
        ordinary: 'Tillsammans med dina andra inkomster',
      },
    },
    it_tenant: {
      title: 'Hyr du ditt huvudsakliga boende?',
      info: 'Flyttat: en anställd som flyttat över 100 km till en annan region de senaste tre åren. Ung: 20 till 30 år, under de första fyra åren.',
      options: {
        none: 'Nej',
        free: 'Ja, till fri hyra',
        agreed: 'Ja, till avtalad hyra',
        moved: 'Ja, jag flyttade för arbete',
        young: 'Ja, som ung hyresgäst',
      },
    },
    it_tenant_rent: {
      title: 'Hyra du betalar under ett år',
    },
    it_before_2025: {
      title: 'Vilka är från före 2025?',
      info: 'Med en inkomst över 75 000 € står de utanför gränsen för utgifter. Renovering som betalats före 2025 ger hälften tillbaka för alla bostäder.',
      options: {
        mortgage: 'Lånet för din bostad',
        insurance: 'Din livförsäkring eller olycksfallsförsäkring',
        renovation: 'Det du betalat för renovering',
      },
    },
    it_spouse: {
      title: 'Tjänar din make eller maka 2 840,51 € eller mindre?',
    },
    it_family: {
      title: 'Familj du försörjer',
      info: 'Barn med en inkomst på upp till 4 000 € till 24 års ålder, eller upp till 2 840,51 € över den. Ett funktionshindrat barn på 30 år eller äldre räknas med dem på 21 till 29. Föräldrar som bor hos dig med låg inkomst. Släktingar utomlands räknas bara för medborgare i EU eller EES.',
    },
    it_whole: {
      title: 'Yrkar du barnen fullt ut?',
      info: 'Föräldrar delar dem hälften var, eller så tar den med högre inkomst alla.',
    },
    pt_place: {
      title: 'Var bor du?',
      options: {
        mainland: 'Portugal på fastlandet',
      },
    },
    pt_town_rate: {
      title: 'Din kommuns andel av skatten',
      info: 'Kommuner behåller upp till 5% och kan ge tillbaka en del. Satsen finns på Portal das Finanças; 5% ger ingenting tillbaka.',
    },
    pt_filing: {
      title: 'Hur deklarerar du?',
      info: 'Par kan välja något av sätten varje år.',
      options: {
        single: 'Ensamstående',
        joint: 'Tillsammans med min make eller maka',
        separate: 'Gift, separat deklaration',
      },
    },
    pt_age: {
      title: 'Din ålder den 1 januari',
    },
    pt_jovem: {
      title: 'IRS Jovem',
      info: 'Upp till 35 år och inte med i dina föräldrars deklaration. Räkna de år du hade egen arbetsinkomst. Gäller inte med reglerna för personer som flyttat till Portugal.',
      options: {
        none: 'Nej',
        first: '1:a året',
        second: '2:a till 4:e året',
        fifth: '5:e till 7:e året',
        eighth: '8:e till 10:e året',
      },
    },
    pt_trade: {
      title: 'Vad gör ditt företag?',
      options: {
        professions: 'Ett listat yrke',
        services: 'Andra tjänster',
        sales: 'Försäljning, mat eller hotell',
      },
    },
    pt_started: {
      title: 'Verksamhetens år',
      options: {
        first: '1:a',
        second: '2:a',
        later: '3:e eller senare',
      },
    },
    pt_lease: {
      title: 'Vad hyr du ut?',
      options: {
        moderate: 'En bostad, upp till 2 300 € i månaden',
        usual: 'En bostad, annan hyra',
        five: 'En bostad, hyresavtal på 5 år eller mer',
        ten: 'En bostad, hyresavtal på 10 år eller mer',
        twenty: 'En bostad, hyresavtal på 20 år eller mer',
        other: 'Inte en bostad',
      },
    },
    pt_disability: {
      title: 'Intygad funktionsnedsättning',
      options: {
        none: 'Ingen eller under 60%',
      },
    },
    pt_spouse_disability: {
      title: 'Din make/makas intygade funktionsnedsättning',
      options: {
        none: 'Ingen eller under 60%',
      },
    },
    pt_family: {
      title: 'Personer i ditt hushåll',
      info: 'Barn upp till 25 år som tjänar högst minimilönen. Föräldrar bor hos dig med minimipension.',
    },
    pt_lone_parent: {
      title: 'Är du ett hushåll med en ensamstående förälder?',
    },
    id_method: {
      title: 'Hur beskattas ditt företag?',
      info: 'Norma och skatten på 0,5% gäller för försäljning upp till 4,8 miljarder Rp om året. Norma kräver en anmälan till DJP senast 31 mars samma år. Skatten på 0,5%, på försäljning över 500 miljoner Rp, är för små butiker och hantverk, inte för fria yrken.',
      options: {
        norma: 'Norma, en fast vinstandel',
        books: 'Bokföring, intäkter minus kostnader',
        final: 'Skatt för småföretag, 0,5%',
      },
    },
    id_norma: {
      title: 'Normasats för ditt arbete',
      info: 'Den vinstandel DJP fastställer per yrke och stad: 50% för de flesta yrken, cirka 30% för design och undervisning.',
    },
    id_family: {
      title: 'Personer som är beroende av dig den 1 januari',
      info: 'Barn, föräldrar eller svärföräldrar utan inkomst, upp till tre. Syskon räknas inte.',
    },
    ph_job: {
      title: 'Ditt arbete',
      options: {
        private: 'Privat företag',
        government: 'Staten',
        minimum: 'Får minimilön',
      },
    },
    ph_regime: {
      title: 'Hur beskattas ditt företag?',
      info: 'Väljs under första kvartalet, för hela året. Över 3 miljoner ₱ i försäljning upphör satsen på 8% och de ordinarie satserna gäller: välj då ”Specificerade kostnader”. Med de andra två betalar du också procentskatten på 3% varje kvartal om du inte är momsregistrerad. Bostäder som hyrs ut för upp till 15 000 ₱ i månaden är befriade från den.',
      options: {
        eight: '8% av försäljningen',
        standard: 'Standardavdrag, 40% av försäljningen',
        itemised: 'Specificerade kostnader',
      },
    },
    pl_relief: {
      title: 'Är en del av din lön skattefri?',
      info: 'Upp till 85 528 zł i lön: under 26 år, i fyra år efter återflytt till Polen, med fyra eller fler barn, eller arbete efter pensionsåldern utan att ta ut pension.',
      options: {
        none: 'Nej',
        youth: 'Jag är under 26 år',
        return: 'Jag flyttade tillbaka till Polen',
        large: 'Jag har fyra eller fler barn',
        senior: 'Jag arbetar efter pensionsåldern',
      },
    },
    pl_commutes: {
      title: 'Bor du i en annan stad än den du arbetar i?',
      info: 'Utan ersättning för det från din arbetsgivare.',
    },
    pl_several_jobs: {
      title: 'Har du mer än ett jobb samtidigt?',
    },
    pl_regime: {
      title: 'Hur beskattas ditt företag?',
      options: {
        scale: 'Enligt skalan, 12% och 32%',
        flat: 'Fast 19%',
        lump: 'Schablonbelopp på intäkter (ryczałt)',
      },
    },
    pl_lump_rate: {
      title: 'Din ryczałt-sats',
      info: '8,5% för de flesta tjänster, 12% för IT, 3% för handel, upp till 17% för fria yrken.',
    },
    pl_disabled: {
      title: 'Har du, eller någon du försörjer, ett intyg om funktionsnedsättning?',
      info: 'Eller en sjukpension. Du kan också yrka för en make eller maka, förälder, bror eller syster som tjänar lite. Ett barns räknas nedan.',
    },
    pl_filing: {
      title: 'Hur deklarerar du?',
      info: 'Med ett företag som beskattas med 19% eller med ryczałt är ingen av de gemensamma deklarationerna öppen för dig.',
      options: {
        single: 'På egen hand',
        joint: 'Tillsammans med min make eller maka',
        parent: 'Som ensamstående förälder',
      },
    },
    pl_married: {
      title: 'Var du gift hela året?',
      info: 'Med ett barn avgör era båda inkomster avdraget för barnet.',
    },
    pl_children: {
      title: 'Barn du yrkar avdraget för',
      info: 'Under 18, eller studerande under 25 som tjänar lite. Föräldrar delar avdraget som de vill.',
    },
    se_town_rate: {
      title: 'Kommunalskatt',
      info: 'Din kommun och region tillsammans, där du bodde den 1 november året före. Genomsnittet är 32,38%.',
    },
    se_church_rate: {
      title: 'Kyrkoavgift',
      info: 'Cirka 1% för medlemmar i Svenska kyrkan. Lämna 0 om du inte är medlem.',
    },
    se_senior: {
      title: 'Är du född 1959 eller tidigare?',
    },
    se_benefits: {
      title: 'Sjukpenning, föräldrapenning eller arbetslöshetsersättning',
      info: 'Det Försäkringskassan eller din a-kassa betalade ut till dig under året, före skatt.',
    },
    se_work_pension: {
      title: 'Betalar din arbetsgivare in till en pension åt dig?',
      info: 'Ditt eget pensionssparande räknas bara utan en sådan, eller från vinsten i ett företag.',
    },
    se_house_fee: {
      title: 'Fastighetsavgift för ditt hus',
      info: 'Din andel av den, på din förtryckta deklaration. Lämna 0 för en lägenhet.',
    },
    se_place: {
      title: 'Var bor du?',
      info: 'Begravningsavgiften är lägre i Stockholm. Vissa kommuner i norr och i inlandet har en regional skattereduktion: se Skatteverkets lista.',
      options: {
        elsewhere: 'Någon annanstans i Sverige',
        stockholm: 'Stockholms kommun',
        north: 'En kommun med skattereduktionen',
      },
    },
    no_resident: {
      title: 'Beskattas du som bosatt?',
      info: 'Att ha bott i Norge mer än halva året räknas oftast. I 25%-ordningen för utländska arbetstagare (PAYE), välj Nej: det finns inget att lämna in eller yrka.',
    },
    no_north: {
      title: 'Bor du i Finnmark eller Nord-Troms?',
      info: 'Den 1 januari, i Finnmark, Karlsøy, Kvænangen, Kåfjord, Lyngen, Nordreisa, Skjervøy eller Storfjord.',
    },
    no_drawn: {
      title: 'Blev du utlottad till försöket med arbetsfradrag?',
      info: '”Arbeidsfradrag for unge”: vissa personer födda 1991 till 2006 lottades ut slumpmässigt. Skatteetaten meddelar dig.',
    },
    no_state_pension: {
      title: 'Tar du ut en statlig ålderspension?',
      info: 'Från Nav (alderspensjon), eller en AFP för offentligt anställda.',
    },
    no_family: {
      title: 'Barn som bor hos dig',
    },
    no_halves: {
      title: 'Delar du barnomsorgsavdraget?',
      info: 'Föräldrar som bor ihop har en gräns och delar den på hälften om de inte kommer överens om något annat.',
    },
    dk_town_rate: {
      title: 'Kommunalskatt',
      info: 'På din forskudsopgørelse. Genomsnittet är 25,05% 2026.',
    },
    dk_church_rate: {
      title: 'Kyrkoskatt',
      info: 'Cirka 0,87% för medlemmar i folkekirken. Lämna 0 om du inte är medlem.',
    },
    dk_letting: {
      title: 'Vad hyr du ut?',
      info: 'Vid uthyrning under fyra månader är ett fast belopp fritt och 60% av resten beskattas. En fastighet du inte bor i beskattas som ett företag; dess låneränta hör till Ränta på lån.',
      options: {
        platform: 'Min bostad, via en plattform',
        private: 'Min bostad, på egen hand',
        other: 'En fastighet jag inte bor i',
      },
    },
    dk_work_pension: {
      title: 'Pension som betalas via ditt jobb',
      info: 'Din egen och din arbetsgivares del för året, på din lönespecifikation. Det höjer avdragen för arbete.',
    },
    dk_near_pension: {
      title: 'Når du pensionsåldern inom 15 år?',
    },
    dk_born: {
      title: 'Födelseår',
      info: 'Det avgör det extra avdraget för personer nära pensionsåldern.',
      options: {
        other: 'Ett annat år',
      },
    },
    dk_pensioner: {
      title: 'Är du pensionär?',
      info: 'Med folkepension, førtidspension, seniorpension eller tidlig pension. Enbart en tjänstepension eller privat pension räknas inte.',
    },
    dk_family: {
      title: 'Barn',
    },
    dk_single_parent: {
      title: 'Får du det extra barnbidraget för ensamstående föräldrar?',
      info: '”Ekstra børnetilskud”, hela året.',
    },
    tr_declared: {
      title: 'Tas din lön upp i en deklaration?',
      info: 'Med två eller fler arbetsgivare, när alla utom en betalade dig mer än 400 000 TL i skattepliktig lön 2026 (cirka 511 000 TL 2027). Eller när summan överstiger 5 300 000 TL (cirka 6 774 000 TL).',
    },
    tr_abroad: {
      title: 'Har du inkomst från utlandet, eller stor utdelning?',
      info: 'Då lämnar du in en deklaration för det i mars.',
    },
    tr_trade: {
      title: 'Vad för slags företag har du?',
      info: 'Ta inte med vinst enligt den enkla metoden (basit usul), eller inkomst från innehåll eller appar via bankkontot som drar 15%: inget av det beskattas ytterligare.',
      options: {
        trader: 'Handel',
        freelance: 'Fritt yrke',
      },
    },
    tr_disability: {
      title: 'Grad av funktionsnedsättning',
      info: 'Din eller någon du försörjer, enligt ett godkänt intyg: 80%, 60% eller 40% förlorad arbetsförmåga.',
      options: {
        none: 'Ingen',
        first: 'Första graden',
        second: 'Andra graden',
        third: 'Tredje graden',
      },
    },
    tr_young: {
      title: 'Är det här ditt första företag, startat före 29 års ålder och de senaste tre åren?',
      info: 'Då är en fast del av vinsten skattefri varje år.',
    },
    tr_letting: {
      title: 'Vilka kostnader drar du av från din hyresinkomst?',
      info: 'Väljer du det fasta avdraget på femton procent är du bunden i två år. Räntan på ett lån för en bostad du hyr ut räknas inte som kostnad.',
      options: {
        flat: 'Fast 15%',
        actual: 'Faktiska kostnader',
      },
    },
    tr_punctual: {
      title: 'Har du deklarerat och betalat i tid i tre år?',
      info: 'Då dras fem procent av skatten på ditt företag.',
    },
    ua_trade: {
      title: 'Hur beskattas ditt företag?',
      info: 'Socialavgifter (ЄСВ) betalas separat och räknas inte här. För grupp 1 och 2 används det högsta belopp en kommun får ta ut.',
      options: {
        group3: 'Enhetsskatt, grupp 3 (5% och en avgift på 1%)',
        group3vat: 'Enhetsskatt, grupp 3 med moms (3% och en avgift på 1%)',
        group2: 'Enhetsskatt, grupp 2 (ett fast belopp)',
        group1: 'Enhetsskatt, grupp 1 (ett fast belopp)',
        general: 'Allmänna systemet',
        professional: 'Fritt yrke',
      },
    },
    ua_abroad: {
      title: 'Har du inkomst från utlandet?',
      info: 'Då måste du deklarera senast 30 april.',
    },
    ua_work: {
      title: 'Vem betalar din lön?',
      info: 'Tjänstgöringsersättning (грошове забезпечення) ger ingen social skattefördel.',
      options: {
        job: 'En arbetsgivare',
        military: 'Militärtjänst',
        police: 'Polis eller räddningstjänst',
      },
    },
    ua_displaced: {
      title: 'Är du fördriven, stridande eller funktionsnedsatt av kriget?',
      info: 'Då räknas hyra, när varken du eller din make eller maka, dina föräldrar eller barn äger en bostad utanför ockuperat område eller får bostadsersättning.',
    },
    ua_family: {
      title: 'Livförsäkring för din familj',
    },
    br_senior: {
      title: 'Är du 65 år eller äldre med pension?',
      info: 'En del av pensionen är då skattefri, från månaden du fyllde 65.',
    },
    br_joint: {
      title: 'Lämnar du en gemensam deklaration med din make eller maka?',
      info: 'Båda inkomsterna hamnar på en tabell, så två deklarationer blir oftast billigare.',
    },
    br_family: {
      title: 'Personer du försörjer',
      info: 'Barn upp till 21 år, eller 24 under studier, och föräldrar med låg inkomst. Var och en på bara en deklaration.',
    },
    mx_letting: {
      title: 'Vilka kostnader drar du av från din hyresinkomst?',
      options: {
        blind: 'Fast 35%, utan kvitton',
        actual: 'Faktiska kostnader, med fakturor',
      },
    },
    mx_pupils: {
      title: 'Elever i privatskola',
      info: 'Du, en make eller maka, föräldrar, barn eller barnbarn som tjänar mindre än en årlig UMA (42 794,64 pesos 2026).',
    },
    mx_family: {
      title: 'Familj vars kostnader du betalar',
    },
    in_regime: {
      title: 'Skattesystem',
      info: 'Det nya systemet är standard och medger nästan inga yrkanden. Det gamla väljs i en deklaration som lämnas i tid. Med ett företag blir det kvar och kan lämnas bara en gång.',
      options: {
        best: 'Det som blir billigast',
        new: 'Nytt system',
        old: 'Gammalt system',
      },
    },
    in_age: {
      title: 'Din ålder den 31 mars',
    },
    in_trade: {
      title: 'Hur beskattas ditt företag?',
      info: 'Ett litet företag får räkna en fast andel av intäkterna som vinst, utan bokföring: fria yrken upp till 50 lakh ₹, andra upp till 2 crore ₹, eller 75 lakh ₹ och 3 crore ₹ med högst 5% kontant. De fria yrkena är juridik, medicin, ingenjörsarbete, arkitektur, redovisning, teknisk rådgivning, inredning, IT, bolagssekreterare och film. Provisions- och agenturarbete kräver bokföring.',
      options: {
        profession: 'Fritt yrke, 50% av intäkterna',
        online: 'Handel betald via bank, 6%',
        cash: 'Handel betald kontant, 8%',
        books: 'Bokföring, intäkter minus kostnader',
      },
    },
    in_disability: {
      title: 'Har du ett intyg om funktionsnedsättning?',
      options: {
        none: 'Nej',
        some: '40% eller mer',
        severe: '80% eller mer',
      },
    },
    in_dependant: {
      title: 'Försörjer du någon med funktionsnedsättning?',
      options: {
        none: 'Nej',
        some: '40% eller mer',
        severe: '80% eller mer',
      },
    },
    in_senior_spouse: {
      title: 'Är din make eller maka 60 år eller äldre?',
    },
    in_senior_parents: {
      title: 'Är någon av dina föräldrar 60 år eller äldre?',
    },
    in_basic: {
      title: 'Grundlön och dyrtidstillägg',
      info: 'För året, på din lönespecifikation. Vid 0 används hälften av din lön.',
    },
    in_hra: {
      title: 'Bostadstillägg (HRA)',
      info: 'Vad din lön innehåller för året. Lämna 0 utan ett: hyran räknas då enligt en annan regel.',
    },
    in_metro: {
      title: 'Hyr du i en av de åtta storstäderna?',
      info: 'Mumbai, Delhi, Kolkata, Chennai, Hyderabad, Pune, Ahmedabad eller Bengaluru.',
    },
    in_government: {
      title: 'Arbetar du för staten?',
    },
    cn_trade: {
      title: 'Vilken sorts företagsinkomst?',
      info: 'Arvoden för tjänster (劳务报酬) avräknas med din lön. En enskild näringsidkare (个体工商户) har en egen deklaration, med halva skatten tills vidare. En delägare, eller den som äger en enmansfirma, betalar dubbelt så mycket som visas.',
      options: {
        fees: 'Arvoden för tjänster',
        trader: 'Enskild näringsidkare (个体工商户)',
      },
    },
    cn_rent: {
      title: 'Hyr du i staden där du arbetar?',
      info: 'Varken du eller din make eller maka äger en bostad där, och ingen yrkar för ett bolån i år. Staden avgör beloppet.',
      options: {
        none: 'Nej',
        big: 'Direktstyrd stad, provinshuvudstad eller stad av typen Shenzhen',
        middle: 'Annan stad med över en miljon registrerade invånare',
        small: 'Mindre stad',
      },
    },
    cn_loan: {
      title: 'Betalar du av ett lån för din första bostad?',
      info: 'Högst 240 månader, för en bostad per livstid. Hälften var när ni båda köpte före giftermålet.',
      options: {
        none: 'Nej',
        full: 'Ja, jag yrkar det fullt ut',
        half: 'Ja, vi yrkar hälften var',
      },
    },
    cn_study: {
      title: 'Studerar du?',
      info: 'En högskoleutbildning räknas i högst 48 månader, ett certifikat det år det utfärdas.',
      options: {
        none: 'Nej',
        degree: 'En högskoleutbildning',
        certificate: 'Ett yrkescertifikat',
        both: 'Båda',
      },
    },
    cn_let: {
      title: 'Vad hyr du ut?',
      options: {
        home: 'En bostad',
        shop: 'En butik, ett kontor eller en parkeringsplats',
      },
    },
    cn_months: {
      title: 'Månader som inte räknas under {{year}}',
      info: 'Varje belopp löper per månad: hyra från hyresavtalets början, ett lån från den första amorteringen, ett barn från födseln och en förälder från den månad han eller hon fyller 60. Lämna 0 för ett helt år.',
    },
    cn_children: {
      title: 'Barn, från födseln till slutet av heltidsstudierna',
      info: 'Doktorsexamen inräknad. En förälder yrkar allt, eller hälften var.',
    },
    cn_elders: {
      title: 'Är någon av dina föräldrar 60 år eller äldre?',
    },
    cn_siblings_question: {
      title: 'Vem mer försörjer dem?',
      info: 'Delas lika här. Ni kan komma överens om andra andelar, upp till 1 500 ¥ i månaden var.',
    },
    nz_supported: {
      title: 'Fick du en förmån eller NZ Super, eller någon av er Working for Families?',
      info: 'En veteranpension räknas som NZ Super. Då gäller inte independent earner credit. Själva Working for Families räknas inte ut här.',
    },
    nz_childcare: {
      title: 'Betalar du för barnomsorg för ett barn som är 5 år eller yngre?',
      info: 'På ett licensierat förskolecenter (early childhood centre) eller kōhanga reo.',
    },
    nz_partner_income: {
      title: 'Din partners årsinkomst',
      info: 'FamilyBoost tittar på vad hushållet tjänar. 0 om ingen.',
    },
    jp_single_parent: {
      title: 'Försörjer du ett barn på egen hand?',
      info: 'Ett barn i vilken ålder som helst med inkomst upp till 620 000 ¥, och ingen partner du bor med som ett par.',
    },
    au_pension: {
      title: 'Får du Age Pension?',
      info: 'Du uppfyller villkoren när bara din inkomst eller dina tillgångar hindrar dig från att få den. Det avgör seniors offset och återbäringen för sjukförsäkring.',
      options: {
        paid: 'Ja, jag får den',
        qualify: 'Nej, men jag uppfyller villkoren',
        no: 'Nej, och jag uppfyller inte villkoren',
      },
    },
    au_partner_senior: {
      title: 'Uppfyller din partner också villkoren för Age Pension?',
      info: 'Det din partner inte använder av seniors offset går då över till dig.',
    },
    es_loyal_giver: {
      title: 'Gav du samma organisationer lika mycket under vart och ett av de två senaste åren?',
      info: 'Då dras 45% av en gåva över 250 € från din skatt, inte 40%.',
    },
    es_disability: {
      title: 'Har du ett intyg om funktionsnedsättning?',
      options: {
        none: 'Nej',
        some: '33% till 64%',
        help: '33% till 64%, och jag behöver hjälp',
        severe: '65% eller mer',
      },
    },
    es_spouse_age: {
      title: 'Din make eller makas ålder den 31 december',
    },
    es_spouse_disability: {
      title: 'Har din make eller maka ett intyg om funktionsnedsättning?',
      options: {
        none: 'Nej',
        some: '33% till 64%',
        help: '33% till 64%, med behov av hjälp',
        severe: '65% eller mer',
      },
    },
    es_disabled_family: {
      title: 'Har någon av dem en funktionsnedsättning?',
    },
    no_drawing: {
      title: 'Hur mycket av den tar du ut?',
      info: 'Din uttaksgrad hos Nav.',
    },
    us_spouse_age: {
      title: 'Din make eller makas ålder den 31 december',
    },
    id_marital: {
      title: 'Civilstånd den 1 januari',
      info: 'En hustru med en arbetsgivare behåller sin egen slutliga skatt. Hennes inkomst läggs till när hon har ett företag eller flera arbetsgivare. När ni lämnar in var sin deklaration, på grund av enskild egendom (PH) eller för att hustrun har valt det (MT), räknas skatten på båda inkomsterna ut tillsammans och fördelas efter inkomst.',
      options: {
        single: 'Ogift',
        apart: 'Gift, min make eller makas inkomst läggs inte till',
        wife: 'Gift kvinna, på min egen lön',
        added: 'Gift, båda inkomsterna i en deklaration',
        split: 'Gift, och vi lämnar in var sin deklaration',
      },
    },
    id_spouse_net: {
      title: 'Din make eller makas nettoinkomst för året',
      info: 'Efter arbetskostnad och pensionsavgifter, som i din make eller makas egen deklaration.',
    },
    id_spouse_pay: {
      title: 'Kommer den andra inkomsten från ett arbete?',
      info: 'Välj Nej för ett företag, och ange dess vinst.',
    },
    id_borne: {
      title: 'Betalar staten skatten på din lön?',
      info: 'PPh 21 DTP, 2026: textil, kläder, skor, läder, möbler och turism, för lön upp till 10 miljoner Rp i månaden.',
    },
    se_born_1959: {
      title: 'Är du född 1959?',
      info: 'Då betalar ditt företag de fulla avgifterna 2026. Välj Nej om du tog ut hela din allmänna pension under hela året.',
    },
    tr_high_income: {
      title: 'Ligger hela din inkomst över gränsen för skattefri hyra?',
      info: '1 500 000 TL före skatt 2026, cirka 1 917 000 TL 2027. Lön, ränta och pensioner räknas också.',
    },
    vn_trade: {
      title: 'Vad gör ditt företag?',
      options: {
        services: 'Tjänster',
        goods: 'Varuförsäljning',
        production: 'Produktion eller transport',
        digital: 'Digitalt innehåll, uthyrning av saker, agentprovision',
        other: 'Något annat',
      },
    },
    ca_oas: {
      title: 'Folkpension (OAS) du fått',
      info: 'Ruta 18 på din T4A(OAS). Ange den även under övriga inkomster. En nettoinkomst över 95 323 $ 2026, eller 97 801 $ 2027, betalar tillbaka en del av den.',
    },
    ie_spouse_65: {
      title: 'Är din make eller maka 65 år eller äldre?',
    },
    ie_bereaved: {
      title: 'När blev du änka eller änkling?',
      info: 'En förälder får en extra skattereduktion under de fem åren efter.',
      options: {
        longer: 'För mer än fem år sedan',
        same: '{{year}}',
        one: 'Året före',
        two: 'Två år före',
        three: 'Tre år före',
        four: 'Fyra år före',
        five: 'Fem år före',
      },
    },
    it_bonus_paid: {
      title: 'Lade din arbetsgivare till bonusarna för lägre lön?',
      info: '”Trattamento integrativo” och ”somma aggiuntiva” på din lönespecifikation. Hushållsanställda, vars arbetsgivare inte håller inne skatt, får dem via deklarationen.',
    },
    ie_welfare: {
      title: 'Statlig pension eller annat beskattat bidrag',
      info: 'För året. Det beskattas, men är fritt från USC och PRSI.',
    },
    ie_part_time: {
      title: 'Är alla de kurserna på deltid?',
    },
  },
  options: {
    single: 'Ogift',
    married: 'Gift',
    divorced: 'Skild',
    widowed: 'Änka eller änkling',
    salary: 'Lön',
    business: 'Företag eller frilans',
    rental: 'Uthyrning',
    investment: 'Utdelning och ränta',
  },
  counts: {
    child_under: 'Under {{age}}',
    child_between: '{{from}} till {{to}}',
    child_disabled: 'Med funktionsnedsättning',
    hk_children_older: 'Äldre barn',
    hk_children_young: 'Födda detta skatteår eller året före',
    hk_parents60_home: 'Föräldrar 60 år eller äldre, som bor hos dig',
    hk_parents60: 'Föräldrar 60 år eller äldre, som bor någon annanstans',
    hk_parents55_home: 'Föräldrar 55 till 59 år, som bor hos dig',
    hk_parents55: 'Föräldrar 55 till 59 år, som bor någon annanstans',
    hk_siblings: 'Ogifta syskon',
    hk_care_homes: 'Föräldrar på ett vårdhem som du betalar för',
    hk_disabled_dependants: 'Av alla dessa, med funktionsnedsättning',
    hk_insured: 'Försäkrade personer',
    dependants: 'Anhöriga',
    kr_children_older: 'Födda senast 2016',
    kr_children_younger: 'Födda från 2017',
    kr_newborns: 'Födda eller adopterade detta skatteår',
    kr_parents: 'Föräldrar eller syskon, 60 år eller äldre',
    kr_seniors: 'Av alla dessa och du, 70 år eller äldre',
    kr_disabled: 'Av alla dessa och du, med funktionsnedsättning eller allvarlig sjukdom',
    kr_university: 'Familj på universitet, oavsett vad de tjänar',
    th_children_first: 'Barn',
    th_children_later: 'Andra barnet eller senare, födda från 2018',
    th_parents: 'Föräldrar',
    th_disabled_people: 'Personer med funktionsnedsättning i din vård',
    jp_elders: '70 år eller äldre',
    jp_elders_home: 'Föräldrar 70 år eller äldre, som bor hos dig',
    jp_disabled: 'Med funktionsnedsättning',
    jp_severe: 'Med allvarlig funktionsnedsättning',
    jp_severe_home: 'Allvarlig, en släkting som bor hos dig',
    tw_preschool: 'Dina barn, 6 år eller yngre',
    tw_minors: 'Dina barn, 7 till 17 år',
    tw_students: 'Barn på universitet',
    tw_others: 'Föräldrar och andra anhöriga',
    tw_over70: 'Av dina föräldrar och far- och morföräldrar, 70 år eller äldre',
    tw_disabled: 'Av alla dessa och du, med funktionshinderskort',
    tw_in_care: 'Av alla dessa och du, med behov av långvarig vård',
    gb_children: 'Barn',
    ie_courses: 'Högskolekurser du betalar avgifter för',
    ie_incapacitated: 'Barn med varaktig funktionsnedsättning',
    ie_relatives: 'Släktingar du försörjer',
    ie_insured_children: 'Barn i en sjukförsäkring som din arbetsgivare betalar',
    ie_blind: 'Du eller din make eller maka, blind',
    us_in_care: 'Barn under 13 år, eller med funktionsnedsättning, på dagis',
    us_dependents: 'Andra anhöriga',
    us_students: 'Studerande under de första fyra åren på college',
    us_blind: 'Du eller din make eller maka, blind',
    au_children: 'Barn som du försörjer',
    au_uncovered: 'Månader utan privat sjukhusförsäkring',
    ca_disabled_children: 'Av dessa, med disability tax credit',
    de_children: 'Barn du får barnbidrag för',
    de_under_14: 'Av dessa, under 14 år',
    de_students: 'Vuxna barn i utbildning, som bor på annan ort',
    de_relatives: 'Behövande släktingar som du ger pengar till',
    fr_children: 'Barn som bor hos dig',
    fr_shared: 'Barn med delad vårdnad',
    fr_under_6: 'Av alla dessa, under 6 år den 1 januari',
    fr_disabled: 'Du eller någon hemma med funktionshinderskort',
    fr_elders: 'Du eller din make eller maka, över 65 år eller med funktionsnedsättning',
    fr_adults: 'Vuxna barn du försörjer, som inte är på din deklaration',
    es_children: 'Barn',
    es_under_3: 'Av dessa, under 3 år',
    es_parents_65: 'Föräldrar på 65 till 74 år',
    es_parents_75: 'Föräldrar på 75 år eller äldre',
    es_disabled_children: 'Barn, 33% till 64%',
    es_severe_children: 'Barn, 65% eller mer',
    es_disabled_parents: 'Föräldrar, 33% till 64%',
    es_severe_parents: 'Föräldrar, 65% eller mer',
    it_parents: 'Föräldrar eller far- och morföräldrar som bor hos dig',
    pt_shared: 'Av dessa barn de som bor halva tiden hos den andra föräldern',
    pt_parents: 'Föräldrar eller far- och morföräldrar som bor hos dig',
    pt_disabled_family: 'Av alla dessa, med en funktionsnedsättning på 60% eller mer',
    pl_children: 'Barn',
    no_special: '12 år eller äldre, med behov av särskild vård',
    dk_supported: 'Barn som bor någon annanstans och som du betalar underhåll för',
    ua_insured:
      'Din make eller maka, dina föräldrar eller barn vars livförsäkring eller pension du betalar',
    br_pupils: 'Du och anhöriga vars skolavgifter du betalar, även enligt domstolsbeslut',
    mx_kindergarten: 'Preescolar',
    mx_primary: 'Primaria',
    mx_secondary: 'Secundaria',
    mx_technical: 'Profesional técnico',
    mx_high: 'Bachillerato',
    mx_relatives:
      'En make eller maka, föräldrar, far- eller morföräldrar, barn eller barnbarn med låg inkomst',
    cn_whole: 'Yrkas av mig fullt ut',
    cn_shared: 'Delat hälften var',
    cn_siblings: 'Syskon',
    cn_months_home: 'Utan hyran eller lånet',
    cn_months_study: 'Utan studierna',
    cn_months_child: 'Innan ett barn föddes',
    cn_months_elder: 'Innan din förälder fyllde 60',
    ca_infirm:
      'Vuxna släktingar med låg inkomst som är beroende av dig på grund av sjukdom eller funktionsnedsättning',
  },
  groups: {
    kr_retirement: {
      title: 'Pensionssparande och IRP',
      allowed: 'Dina egna inbetalningar till ett pensionssparkonto eller IRP',
      not_allowed: 'Din arbetsgivares andel\nEtt konto som tillhör din make eller maka',
    },
    th_retirement: {
      title: 'Pensionssparande',
      allowed:
        'Provident fund, GPF, RMF och National Savings Fund\nLivränteförsäkring använder det de lämnar kvar',
      not_allowed: 'Din arbetsgivares inbetalningar\nThai ESG, som har en egen gräns',
    },
    th_life: {
      title: 'Liv- och sjukförsäkring',
      allowed: 'Din livförsäkring, med sjukförsäkring inom samma gräns',
      not_allowed: 'Försäkringar på barn\nSjukvårdsräkningar',
    },
    mx_general: {
      title: 'Allmän gräns',
      allowed:
        'Sjukvårdskostnader, glasögon, sjukförsäkring, bolåneränta, skolbuss, begravningar och gåvor delar på den',
      not_allowed:
        'Undervisningsavgifter, pensionssparande och kostnader för funktionsnedsättning, som har egna gränser',
    },
    tr_schooling: {
      title: 'Utbildning och hälsa',
      allowed: 'Båda delar på en tiondel av inkomsten i din deklaration',
      not_allowed: 'Försäkringspremier, som har en egen gräns',
    },
  },
  lines: {
    hk_basic: {
      title: 'Grundavdrag',
      allowed: 'Alla som beskattas på en lön i Hongkong',
    },
    hk_married: {
      title: 'Avdrag för gifta',
      allowed: 'En make eller maka utan lön\nPar som beskattas tillsammans',
    },
    hk_child: {
      title: 'Barnavdrag',
      allowed:
        'Ogifta barn under 18 år\nUpp till 24 år i heltidsutbildning\nDubbelt belopp de två första skatteåren',
    },
    hk_single_parent: {
      title: 'Avdrag för ensamstående förälder',
      allowed: 'Ensam eller huvudsaklig vård av ett barn du yrkar för',
    },
    hk_parent: {
      title: 'Föräldrar och far- och morföräldrar',
      allowed: 'Bor i Hongkong, 55 år eller äldre\nDubbelt belopp när de bor hos dig',
    },
    hk_sibling: {
      title: 'Syskon',
      allowed: 'Ogifta och huvudsakligen i din vård, enligt reglerna för barns ålder',
    },
    hk_disabled: {
      title: 'Personligt avdrag för funktionsnedsättning',
      allowed: 'Alla som har rätt till Disability Allowance',
    },
    hk_disabled_dependant: {
      title: 'Anhöriga med funktionsnedsättning',
      allowed: 'Familj du yrkar för som har rätt till Disability Allowance',
    },
    hk_education: {
      title: 'Egen utbildning',
      allowed:
        'Avgifter för en arbetsrelaterad kurs hos en erkänd utbildare\nProvavgifter för en yrkesexamen',
      not_allowed:
        'Hobbykurser och privatlärare\nAvgifter som din arbetsgivare eller en fond betalat tillbaka',
    },
    hk_rent: {
      title: 'Hyra',
      allowed:
        'Hyra för ditt huvudsakliga boende enligt ett stämplat hyresavtal\nAvgifter som ingår i hyran',
      not_allowed: 'Allmännyttiga bostäder\nEn hyresvärd som är släkt, eller ditt eget företag',
    },
    hk_home_loan: {
      title: 'Ränta på bolån',
      allowed: 'Din andel av räntan på bostaden du bor i\nUnder 20 skatteår totalt',
      not_allowed: 'Amorteringar på själva lånet\nRänta från före du flyttade in',
    },
    hk_mpf: {
      title: 'MPF-inbetalningar',
      allowed: 'Dina egna obligatoriska 5%\nORSO-inbetalningar upp till samma belopp',
      not_allowed: 'Din arbetsgivares 5%\nVanliga frivilliga inbetalningar',
    },
    hk_vhis: {
      title: 'Frivillig sjukförsäkring (VHIS)',
      allowed:
        'Premier för en certifierad VHIS-plan\nPlaner för din make eller maka, barn, föräldrar eller syskon',
      not_allowed:
        'Sjukförsäkring som inte är en certifierad VHIS-plan\nLivförsäkringsdelen av en försäkring',
    },
    hk_annuity: {
      title: 'Livränta och frivilliga MPF-avgifter',
      allowed:
        'Inbetalningar till ditt eget TVC-konto\nPremier för en certifierad uppskjuten livränta',
      not_allowed: 'Vanliga frivilliga MPF-avgifter\nLivräntor som inte är certifierade',
    },
    hk_care_home: {
      title: 'Vårdhem för föräldrar',
      allowed: 'Rum, måltider och omvårdnad på ett licensierat vårdhem i Hongkong',
      not_allowed:
        'Sjukvårdsräkningar som debiteras via vårdhemmet\nEn förälder som du också yrkar avdraget för',
    },
    hk_fertility: {
      title: 'Fertilitetsbehandling',
      allowed:
        'IVF och relaterade tester och läkemedel vid ett licensierat center i Hongkong, med ett undertecknat intyg från centret',
      not_allowed: 'Behandling utanför Hongkong\nFrysning av ägg utan medicinsk orsak',
    },
    hk_work_costs: {
      title: 'Kostnader för ditt jobb',
      allowed:
        'Avgiften till en yrkesorganisation som ditt jobb kräver\nTvätt av en uniform du måste bära',
      not_allowed: 'Resor till och från jobbet\nAllt som din arbetsgivare betalar tillbaka',
    },
    hk_let_interest: {
      title: 'Låneränta på uthyrd bostad',
      allowed: 'Ränta på lånet som köpte bostaden du hyr ut',
      not_allowed: 'Månader då den stod tom eller du bodde där\nAmorteringar på själva lånet',
    },
    hk_rental_expense: {
      title: 'Fastighetsskatt och förlorad hyra',
      allowed: 'Fastighetsskatt (rates) du betalat som ägare\nHyra du inte längre kan få in',
      not_allowed: 'Reparationer och förvaltningsavgifter: en femtedel av hyran dras av för dessa',
    },
    hk_donations: {
      title: 'Gåvor',
      allowed:
        'Pengar som getts till välgörenhetsorganisationer på IRD:s lista, eller till staten för välgörenhet',
      not_allowed: 'Lott-, föreställnings- och basarbiljetter\nGåvor under 100 HK$ under hela året',
    },
    vn_self: {
      title: 'Ditt eget avdrag',
      allowed: 'Varje bosatt person med lön, för hela året',
    },
    vn_dependants: {
      title: 'Anhöriga',
      allowed: 'Varje registrerad anhörig, för hela året',
    },
    vn_insurance: {
      title: 'Obligatorisk försäkring',
      allowed: 'Social-, sjuk- och arbetslöshetsförsäkring som dras från din lön',
      not_allowed: 'Din arbetsgivares andel',
    },
    vn_medical: {
      title: 'Sjukvårdskostnader',
      allowed:
        'Behandling i Vietnam som står på sjukförsäkringens lista, för dig eller en anhörig\nFakturan och sjukhusets kostnadsspecifikation',
      not_allowed:
        'Behandling som inte står på den listan, eller utomlands\nDet som försäkringen eller din arbetsgivare betalat\nEn deklaration som din arbetsgivare ordnar',
    },
    vn_tuition: {
      title: 'Undervisningsavgifter',
      allowed:
        'Avgifter från förskola till universitet, eller en yrkeskurs\nFör dig eller en anhörig, med faktura',
      not_allowed:
        'Skolor utomlands och kostnader som inte är undervisningsavgifter\nEn deklaration som din arbetsgivare ordnar',
    },
    vn_pension_life: {
      title: 'Pensions- och livförsäkring',
      allowed:
        'Frivilliga pensionsförsäkringar och livförsäkringspremier\nVad din arbetsgivare betalar in till dem åt dig räknas i gränsen',
      not_allowed: 'Sjukförsäkring och sparprodukter',
    },
    vn_voluntary_insurance: {
      title: 'Frivillig allmän försäkring',
      allowed:
        'Frivillig social- eller sjukförsäkring du köper själv\nAnsvarsförsäkring som ditt yrke kräver',
      not_allowed: 'Privat sjukförsäkring\nDen del som staten betalar',
    },
    vn_charity: {
      title: 'Gåvor',
      allowed:
        'Statligt erkända välgörenhets- och studiefonder\nHem för barn, personer med funktionsnedsättning eller äldre',
      not_allowed: 'Pengar som ges direkt till en person',
    },
    vn_hardship: {
      title: 'Katastrof och allvarlig sjukdom',
      allowed:
        'Reparationer efter brand, översvämning eller olycka\nBehandling av en listad allvarlig sjukdom, när skattemyndigheten godkänner',
      not_allowed: 'Kostnader som också yrkas som sjukvårdskostnader\nDet som försäkringen täckt',
    },
    kr_employment: {
      title: 'Förvärvsavdrag',
      allowed: 'Alla med lön, enligt en lönetabell',
    },
    kr_people: {
      title: 'Du och din familj',
      allowed:
        'Du, en make eller maka, föräldrar och barn med låg inkomst\nMer för 70 år eller äldre, funktionsnedsättning eller ensamstående förälder',
    },
    kr_family_credit: {
      title: 'Barn och äktenskap',
      allowed:
        'Barn födda senast 2016\nEn födelse, adoption eller ett giftermål under året, där lagen ger en',
    },
    kr_pension: {
      title: 'Nationell pension',
      allowed: 'Din egen andel, på ditt lönebesked',
      not_allowed: 'Din arbetsgivares andel',
    },
    kr_social: {
      title: 'Sjuk- och arbetslöshetsförsäkring',
      allowed: 'Din egen andel av sjuk-, långtidsvårds- och arbetslöshetsförsäkring',
      not_allowed: 'Din arbetsgivares andel',
    },
    kr_credit_card: {
      title: 'Kreditkort',
      allowed:
        'Vardagliga utgifter över en fjärdedel av din lön\nDin make eller makas, föräldrars och barns kort, om de tjänar lite\nFrån 2027 även buss- och tågbiljetter',
      not_allowed:
        'Hushållsräkningar, skatter och nya bilar\nSkolavgifter, utgifter utomlands, eller en bror eller systers kort',
    },
    kr_debit_card: {
      title: 'Betalkort och kontantkvitton',
      allowed:
        'Betalkort och kontanter med kontantkvitto (현금영수증)\nFrån 2027 även buss- och tågbiljetter',
      not_allowed:
        'Hushållsräkningar, skatter och nya bilar\nVad du redan räknar som hyra eller försäkring',
    },
    kr_culture: {
      title: 'Kultur och idrott',
      allowed: 'Böcker, filmer, föreställningar och museer\nInträde till gym och simhall',
      not_allowed:
        'Kurser och personlig träning\nBöcker köpta med ett kort som redan räknats ovan\nDen högre satsen 2026, för lön över 70 miljoner ₩',
    },
    kr_market: {
      title: 'Traditionella marknader',
      allowed: 'Köp på en registrerad traditionell marknad',
      not_allowed: 'Stormarknader och webbutiker',
    },
    kr_transport: {
      title: 'Kollektivtrafik',
      allowed: 'Bussar, tunnelbana och tåg',
      not_allowed: 'Taxi och flyg',
    },
    kr_housing_savings: {
      title: 'Bostadssparande (Housing subscription)',
      allowed: 'Insättningar på ett 주택청약종합저축-konto',
      not_allowed:
        'Ett konto som avslutats i förtid\nEtt hushåll som äger en bostad, eller lön över 70 miljoner ₩',
    },
    kr_jeonse: {
      title: 'Jeonse-lån',
      allowed: 'Amorteringar och ränta på ett lån för din deposition',
      not_allowed: 'Ett lån som tagits mer än tre månader efter inflyttning',
    },
    kr_mortgage: {
      title: 'Bolåneränta',
      allowed: 'Ränta på ditt eget lån för din enda bostad',
      not_allowed:
        'Amorteringar på själva lånet\nEn andra bostad, eller en bostad över prisgränsen\nFrån 2027 ett nytt lån på en bostad du inte bor i',
    },
    kr_rent: {
      title: 'Månadshyra',
      allowed:
        'Hyra för en lägenhet, officetel eller goshiwon där du är registrerad\nÖverföringar och hyresavtalet som bevis\nFrån 2027 får unga anställda 17%, vilket inte räknas här',
      not_allowed:
        'Depositionen\nLön över 80 miljoner ₩, eller inkomst av alla slag över 70 miljoner ₩\nEn bostad på över 85 m² med ett officiellt pris över 400 miljoner ₩\nHyra som räknats som kortutgifter',
    },
    kr_umbrella: {
      title: 'Yellow Umbrella',
      allowed: 'Inbetalningar till 노란우산 av egenföretagare',
      not_allowed: 'Inbetalningar för någon annan',
    },
    kr_growth_fund: {
      title: 'Nationella tillväxtfonden',
      allowed: 'Inbetalningar till kontot 국민성장펀드 sedan maj 2026',
      not_allowed:
        'Pengar som tagits ut inom tre år\nAlla med över 20 miljoner ₩ i ränta och utdelning under något av de tre senaste åren',
    },
    kr_medical_self: {
      title: 'Vård: du, 65+, små barn',
      allowed:
        'Sjukhus och läkemedel för dig, alla som är 65 år eller äldre, barn under 6 år den 1 januari, eller en släkting med funktionsnedsättning\nGlasögon och ett center för vård efter förlossning, upp till sina gränser',
      not_allowed: 'Det som försäkringen betalat tillbaka\nKosmetisk kirurgi och kosttillskott',
    },
    kr_medical_family: {
      title: 'Vård: resten av familjen',
      allowed: 'Sjukhus och läkemedel för en make eller maka, barn och andra du försörjer',
      not_allowed: 'Det som försäkringen betalat tillbaka\nKosmetisk kirurgi och kosttillskott',
    },
    kr_fertility: {
      title: 'Fertilitetsbehandling',
      allowed: 'Behandling och ordinerade läkemedel mot ofruktsamhet',
      not_allowed: 'Kostnader som ett offentligt program betalat',
    },
    kr_education_self: {
      title: 'Din egen utbildning',
      allowed:
        'Universitet, forskarutbildning och erkänd yrkesutbildning\nAmorteringar på ditt eget studielån',
      not_allowed: 'Språk- och hobbykurser\nDet din arbetsgivare betalat',
    },
    kr_education_school: {
      title: 'Skola och förskola',
      allowed:
        'Avgifter, måltider och uniformer, upp till en gräns för varje barn\nFörskola, samt konst- eller idrottskurser för de yngsta',
      not_allowed: 'Privata läxhjälpsinstitut för elever',
    },
    kr_education_university: {
      title: 'Universitetsavgifter för familjen',
      allowed:
        'Undervisningsavgifter för ett barn, en make eller maka, en bror eller en syster, oavsett vad de tjänar',
      not_allowed:
        'Forskarutbildning för familjen\nDet ett stipendium eller studentens eget lån betalat',
    },
    kr_insurance: {
      title: 'Försäkring',
      allowed: 'Liv-, olycksfalls- och bilförsäkring för dig eller en anhörig',
      not_allowed: 'Sparförsäkringar\nFörsäkringar på någon som inte är en anhörig',
    },
    kr_pension_savings: {
      title: 'Pensionssparande',
      allowed: 'Dina inbetalningar till ett 연금저축-konto',
      not_allowed: 'En make eller makas konto',
    },
    kr_irp: {
      title: 'Pensionskonto (IRP)',
      allowed:
        'Dina egna inbetalningar till en IRP- eller DC-plan\nFrån 2027 får unga anställda 15%, vilket inte räknas här',
      not_allowed: 'Din arbetsgivares andel',
    },
    kr_donations: {
      title: 'Gåvor',
      allowed: 'Registrerade välgörenhetsorganisationer och fackavgifter',
      not_allowed: 'Släktföreningar och skolåterträffar',
    },
    kr_hometown: {
      title: 'Gåva till hembygden',
      allowed:
        'Din egen gåva till en annan ort än den du bor i\nFrån 2027 ger gåvor till vissa regioner mer, vilket inte räknas här',
      not_allowed: 'En gåva i någon annans namn',
    },
    kr_political: {
      title: 'Politisk gåva',
      allowed: 'Din egen gåva till ett parti eller dess supporterfond',
      not_allowed: 'Ett företags gåva',
    },
    th_expenses: {
      title: 'Kostnader för anställning',
      allowed: 'Lön och frilansarvoden: hälften av dem, upp till en gräns',
    },
    th_senior: {
      title: '65+ eller funktionsnedsatt',
      allowed: 'Dras först från din inkomst',
    },
    th_self: {
      title: 'Personligt avdrag',
      allowed: 'Alla som deklarerar',
    },
    th_spouse: {
      title: 'Make eller maka',
      allowed: 'En lagligt gift make eller maka utan inkomst, eller i en gemensam deklaration',
    },
    th_children: {
      title: 'Barn',
      allowed: 'Mer för andra barnet eller senare, födda från 2018',
    },
    th_parents: {
      title: 'Föräldrar',
      allowed: '60 år eller äldre med låg inkomst, en gång per förälder',
    },
    th_disabled: {
      title: 'Anhöriga med funktionsnedsättning',
      allowed: 'Personer vars funktionshinderskort anger dig som vårdare',
    },
    th_social: {
      title: 'Socialförsäkring',
      allowed: 'Dina egna avgifter enligt paragraf 33, 39 eller 40',
      not_allowed: 'Din arbetsgivares andel',
    },
    th_provident_fund: {
      title: 'Provident fund',
      allowed: 'Dina egna inbetalningar till en provident fund eller en privat lärarfond',
      not_allowed: 'Din arbetsgivares inbetalningar',
    },
    th_life: {
      title: 'Livförsäkring',
      allowed: 'Thailändska försäkringar på tio år eller längre',
      not_allowed:
        'Tilläggsförsäkringar\nFörsäkringar som betalar tillbaka över en femtedel av premien varje år',
    },
    th_health: {
      title: 'Sjukförsäkring',
      allowed: 'Din egen sjukförsäkring',
      not_allowed: 'Sjukvårdsräkningar\nEn make eller makas eller ett barns försäkring',
    },
    th_parents_health: {
      title: 'Föräldrars sjukförsäkring',
      allowed:
        'Sjukförsäkringar för föräldrar med låg inkomst\nEn gräns för alla, som delas med syskon som betalar',
      not_allowed: 'Din make eller makas föräldrar, när din make eller maka har inkomst',
    },
    th_rmf: {
      title: 'RMF',
      allowed: 'Andelar köpta i år, som hålls fem år och tills du är 55',
      not_allowed: 'Andelar som flyttats över från en provident fund',
    },
    th_annuity: {
      title: 'Livräntaförsäkring',
      allowed:
        'Livräntaförsäkringar på tio år eller längre som betalar ut från 55 års ålder\nDe använder först det utrymme som finns kvar under livförsäkringen',
      not_allowed: 'Vanlig livförsäkring',
    },
    th_nsf: {
      title: 'National Savings Fund',
      allowed: 'Dina egna inbetalningar till กอช.',
      not_allowed: 'Statens bidrag',
    },
    th_thai_esg: {
      title: 'Thai ESG',
      allowed: 'Andelar köpta senast 31 december och som hålls under de år som krävs',
      not_allowed: 'SSF och vanliga fonder',
    },
    th_mortgage: {
      title: 'Ränta på bolån',
      allowed: 'Ränta på ett lån med säkerhet i bostaden du bor i\nDelas lika av medlåntagare',
      not_allowed: 'Amorteringar på själva lånet',
    },
    th_maternity: {
      title: 'Mödravård och förlossning',
      allowed: 'Kontroller, läkemedel och förlossningen, med kvitton',
      not_allowed: 'Det som socialförsäkringen eller försäkringen betalat',
    },
    th_solar: {
      title: 'Solceller på taket',
      allowed: 'Ett nätanslutet system på upp till 10 kW hemma, med e-Tax-faktura',
      not_allowed: 'System som inte är nätanslutna\nPappersfakturor',
    },
    th_flood_home: {
      title: 'Översvämningsreparationer: bostad',
      allowed:
        'Reparationer och material efter en översvämning från 15 maj, i ett förklarat katastrofområde',
      not_allowed:
        'Möbler och apparater som inte är fast monterade\nSkador utanför ett förklarat område',
    },
    th_flood_car: {
      title: 'Översvämningsreparationer: bil',
      allowed:
        'Reparationer av en bil eller motorcykel efter en översvämning från 15 maj, i ett förklarat katastrofområde',
      not_allowed: 'Skador utanför ett förklarat område',
    },
    th_new_home: {
      title: 'Bygge av ny bostad',
      allowed:
        'Det du betalat till en momsregistrerad byggare från 9 april 2024 till 31 december 2025, det år huset blir klart\nBara hela miljoner räknas',
      not_allowed:
        'Allt som betalats sedan januari 2026\nArbete som påbörjats utanför de datumen, och renovering',
    },
    th_art: {
      title: 'Thailändsk konst',
      allowed:
        'Bildkonst av nationella konstnärer, Silpathorn-konstnärer eller registrerade konstnärer, med skattefaktura',
      not_allowed: 'Verk av andra konstnärer, och souvenirer',
    },
    th_political: {
      title: 'Gåva till politiskt parti',
      allowed:
        'Gåvor från thailändska medborgare till ett registrerat parti\nFrån 2027 bara via e-Donation',
      not_allowed: 'Gåvor från ett företag',
    },
    th_donations_double: {
      title: 'Gåvor som räknas dubbelt',
      allowed:
        'Skolor, universitet, statliga sjukhus, idrottsorgan och listade stiftelser\nBara via e-Donation',
      not_allowed: 'En gåva du redan räknar nedan',
    },
    th_donations: {
      title: 'Övriga gåvor',
      allowed: 'Tempel, stiftelser och välgörenhetsorganisationer, via e-Donation',
      not_allowed:
        'Pappersintyg från dem sedan januari 2026\nEn make eller makas gåvor, när din make eller maka saknar inkomst',
    },
    jp_employment: {
      title: 'Förvärvsavdrag',
      allowed: 'Alla med lön, enligt en skala',
    },
    jp_basic: {
      title: 'Grundavdrag',
      allowed: 'Alla, mindre när inkomsten stiger',
    },
    jp_spouse: {
      title: 'Make eller maka',
      allowed:
        'En lagligt gift make eller maka med låg lön, så länge din egen inkomst är 10 miljoner ¥ eller lägre',
    },
    jp_relatives: {
      title: 'Anhöriga',
      allowed:
        'Släktingar som är 16 år eller äldre med låg inkomst\nMer från 19 till 22, och från 70',
    },
    jp_disability: {
      title: 'Funktionsnedsättning',
      allowed:
        'Du, eller en make, maka eller släkting du försörjer, som tjänar upp till 1,36 miljoner ¥\nEtt intyg om funktionsnedsättning, eller från 65 år kommunens godkännande',
    },
    jp_alone: {
      title: 'Ensamstående förälder eller änka',
      allowed: 'Uppfostrar ett barn ensam, eller änka, med inkomst upp till 5 miljoner ¥',
    },
    jp_working_student: {
      title: 'Arbetande studerande',
      allowed: 'Studerande med en liten egen inkomst',
    },
    jp_social: {
      title: 'Socialförsäkring',
      allowed:
        'Pensions-, sjuk-, vård- och arbetslöshetsförsäkring du betalat\nÄven din familjs, om du betalat den',
      not_allowed: 'Premier som dragits från en släktings pension',
    },
    jp_ideco: {
      title: 'iDeCo',
      allowed: 'Dina egna inbetalningar som dragits under kalenderåret',
      not_allowed:
        'Inbetalningar till en make eller makas iDeCo\nDin arbetsgivares inbetalningar, som också sänker din egen gräns',
    },
    jp_mutual_aid: {
      title: 'Ömsesidigt stöd för småföretag',
      allowed: 'Dina egna inbetalningar till 小規模企業共済',
      not_allowed: 'Inbetalningar för någon annan',
    },
    jp_life: {
      title: 'Livförsäkring',
      allowed: 'Premier enligt försäkringsbolagets intyg, avtal från 2012',
      not_allowed: 'Försäkringsutdelning du fått\nSparförsäkringar under fem år',
    },
    jp_life_medical: {
      title: 'Sjuk- och vårdförsäkring',
      allowed: 'Sjukhus-, cancer- och vårdförsäkringar, avtal från 2012',
      not_allowed: 'Allmän sjukförsäkring, som räknas ovan',
    },
    jp_life_pension: {
      title: 'Privat pensionsförsäkring',
      allowed: 'Försäkringar med pensionstillägget (税制適格特約)',
      not_allowed: 'Rörliga livräntor utan tillägget',
    },
    jp_earthquake: {
      title: 'Jordbävningsförsäkring',
      allowed: 'Skydd för bostaden du bor i och dina tillhörigheter',
      not_allowed: 'Brandförsäkringsdelen',
    },
    jp_medical: {
      title: 'Sjukvårdskostnader',
      allowed:
        'Behandling, ordinerade läkemedel och tandvård för familjen du bor med\nTåg eller buss till sjukhuset',
      not_allowed: 'Hälsokontroller och vitaminer\nBensin och parkering',
    },
    jp_self_medication: {
      title: 'Egenvård (self-medication)',
      allowed: 'Läkemedel märkta för den här ordningen, från ett apotek',
      not_allowed:
        'Tillsammans med sjukvårdskostnader: bara en av dem räknas\nEtt år utan hälsokontroll eller vaccination',
    },
    jp_casualty: {
      title: 'Katastrof och stöld',
      allowed: 'Vad en katastrof eller stöld kostat dig, efter försäkring',
      not_allowed: 'Bedrägeri\nFritidshus och värdeföremål',
    },
    jp_donations: {
      title: 'Furusato och andra gåvor',
      allowed:
        'Furusato nozei, och gåvor till godkända organ\nMesta delen av furusato nozei dras från nästa års bosättningsskatt, visas inte här',
      not_allowed:
        'Gåvor enligt one-stop-systemet, om du inte lämnar någon deklaration\nBetalningar för att komma in på en skola',
    },
    jp_npo: {
      title: 'Gåvor till certifierade NPO',
      allowed:
        'Certifierade NPO och allmännyttiga organ, när skattereduktionen är bättre än avdraget',
      not_allowed: 'Furusato-gåvor\nEn gåva du redan räknar ovan',
    },
    jp_home_loan: {
      title: 'Skattereduktion för bostadslån',
      allowed:
        'Lånesaldot vid årets slut, enligt din långivares intyg\nDet som blir över dras från bosättningsskatten, visas inte här',
      not_allowed: 'Lån från familj eller under tio år\nEtt år då du inte bor i bostaden',
    },
    tw_interest: {
      title: 'Bankränta',
      allowed: 'Ränta på bankinsättningar, före skatt',
      not_allowed:
        'Ränta på postkontorets sparböcker\nRänta på obligationer och skuldebrev, beskattad vid källan',
    },
    tw_dividends: {
      title: 'Utdelning',
      allowed: 'Utdelning från taiwanesiska företag, före skatt',
      not_allowed: 'Utdelning från utlandet',
    },
    tw_exemption: {
      title: 'Grundavdrag per person',
      allowed:
        'Du, din make eller maka och varje anhörig\nMer från 70 år, och för dina egna minderåriga barn',
    },
    tw_standard: {
      title: 'Standardavdrag',
      allowed: 'Alla som inte gör större specificerade avdrag',
    },
    tw_salary: {
      title: 'Löneavdrag',
      allowed: 'Varje förvärvsarbetande med lön',
    },
    tw_savings: {
      title: 'Sparavdrag',
      allowed: 'Ränta på bankinsättningar, för hushållet',
    },
    tw_disability: {
      title: 'Funktionsnedsättning',
      allowed: 'Alla i hushållet med funktionshinderskort',
    },
    tw_preschool: {
      title: 'Barn i förskoleåldern',
      allowed: 'Dina egna barn på 6 år eller yngre, mer från det andra',
    },
    tw_care: {
      title: 'Långtidsvård',
      allowed:
        'Vårdnivå 2 till 8 när tjänsterna används, 90 dagar på ett vårdhem, eller rätt till en utländsk vårdare\nTills någon inkomst beskattas med 20%, eller utdelning med 28%',
    },
    tw_living: {
      title: 'Skillnad i levnadskostnader',
      allowed: 'Den del av de grundläggande levnadskostnaderna som dina andra avdrag inte täcker',
    },
    tw_rent: {
      title: 'Hyra',
      allowed: 'Hyra för din bostad, eller för ett studerande barns\nEtt studentboende',
      not_allowed:
        'Den del som täcks av ett hyresbidrag\nEn bostad som används i företag, eller utomlands',
    },
    tw_tuition: {
      title: 'Universitetsavgifter',
      allowed: 'Avgifter för ett barn på universitet eller college, även utomlands',
      not_allowed:
        'Dina egna eller din make eller makas avgifter\nDet öppna universitetet, och de tre första åren på ett femårigt college\nDet staten betalade av dem',
    },
    tw_social: {
      title: 'Sjuk- och socialförsäkring',
      allowed:
        'Nationell sjukförsäkring, arbetsförsäkring och nationell pensionsförsäkring för dig, din make eller maka, föräldrar och barn',
      not_allowed: 'Din arbetsgivares andel',
    },
    tw_insurance: {
      title: 'Liv- och sjukförsäkring',
      allowed:
        'Liv-, sjuk- och olycksfallsförsäkringar, upp till en gräns för varje försäkrad person',
      not_allowed: 'Bil- och hemförsäkring\nFörsäkringar på syskon',
    },
    tw_medical: {
      title: 'Sjukvård och förlossning',
      allowed:
        'Offentliga sjukhus och kliniker, eller sådana med avtal med sjukförsäkringen, för alla i hushållet',
      not_allowed:
        'Det som försäkringen betalat\nKosmetisk behandling och center för vård efter förlossning',
    },
    tw_mortgage: {
      title: 'Ränta på bolån',
      allowed:
        'Ränta på banklånet som köpte ditt eget hem, där en av er är folkbokförd, över ditt sparavdrag',
      not_allowed: 'Renovering och konsumentlån\nEn bostad du hyr ut',
    },
    tw_disaster: {
      title: 'Katastrofförlust',
      allowed: 'Förluster från tyfon, jordbävning eller brand, med skattemyndighetens intyg',
      not_allowed: 'Det som försäkring eller nödhjälp täckt',
    },
    tw_charity: {
      title: 'Gåvor till välgörenhet',
      allowed: 'Registrerade välgörenhetsorganisationer, stiftelser och kulturgrupper',
      not_allowed: 'Gåvor till en person\nOregistrerade grupper',
    },
    tw_government: {
      title: 'Gåvor till staten',
      allowed: 'Statliga organ och försvarsmakten',
      not_allowed: 'Privata välgörenhetsorganisationer',
    },
    tw_political: {
      title: 'Politiska gåvor',
      allowed:
        'Registrerade kandidater, upp till 100 000 NT$ vardera, partier och politiska grupper',
      not_allowed: 'Partier med under 1% av rösterna i förra valet',
    },
    gb_interest: {
      title: 'Sparränta',
      allowed: 'Ränta från banker och building societies',
      not_allowed: 'Ränta på ISA',
    },
    gb_dividends: {
      title: 'Utdelning',
      allowed: 'Utdelning från aktier och fonder',
      not_allowed: 'Utdelning i en ISA eller pension',
    },
    gb_personal: {
      title: 'Personal Allowance',
      allowed: 'Alla, mindre när inkomsten överstiger 100 000 £',
    },
    gb_marriage: {
      title: 'Marriage Allowance',
      allowed:
        'Överförd av en make eller maka eller registrerad partner, medan du betalar grundskattesats (i Skottland upp till mellansatsen)',
    },
    gb_blind: {
      title: 'Blind Person’s Allowance',
      allowed:
        'Alla som är registrerade som gravt synskadade\nI Skottland och Nordirland alla som inte kan utföra arbete som kräver syn',
    },
    gb_subscriptions: {
      title: 'Avgifter till yrkesorganisationer',
      allowed: 'Organ på HMRC:s List 3, till exempel ett sjuksköterskeregister',
      not_allowed: 'Livstidsmedlemskap\nAvgifter som din arbetsgivare betalat',
    },
    gb_uniform: {
      title: 'Uniform och verktyg',
      allowed: 'HMRC:s schablon för ditt yrke, eller tvätt och reparationer du betalat',
      not_allowed: 'Vardagskläder, även om du bara bär dem på jobbet',
    },
    gb_mileage: {
      title: 'Körsträcka i arbetet',
      allowed:
        'HMRC:s ersättning per mil (mile) till kunder eller andra arbetsplatser, minus det din arbetsgivare betalat',
      not_allowed:
        'Pendling\nBränsle utöver ersättningen, eller en tjänstebil\nHela ersättningen över 10 000 miles om året: 25p därefter, 35p från april 2027',
    },
    gb_travel: {
      title: 'Tjänsteresor och utrustning',
      allowed: 'Tåg, hotell och utrustning bara för ditt arbete',
      not_allowed: 'Pendling\nDet din arbetsgivare betalat tillbaka',
    },
    gb_home_working: {
      title: 'Distansarbete hemma',
      allowed: 'Ett fast belopp per vecka när ditt jobb inte har något kontor du kan använda',
      not_allowed: 'Att själv välja att arbeta hemma',
    },
    gb_pension: {
      title: 'Pensionsinbetalningar',
      allowed: 'Det du betalat in till en privat pension från beskattad lön',
      not_allowed:
        'Nettolöneavtal och löneväxling: redan avdraget från din lön\nDin arbetsgivares del\nMer än 60 000 £ om året sammanlagt, utan oanvänt utrymme från de tre senaste åren',
    },
    gb_pension_gross: {
      title: 'Pension utan skattelättnad',
      allowed: 'Inbetalningar till ett system som inte själv lägger till något',
      not_allowed: 'Allt som din leverantör redan fyllt på',
    },
    gb_finance: {
      title: 'Hyresvärdens låneränta',
      allowed: 'Bolåneränta och låneavgifter på bostäder du hyr ut',
      not_allowed: 'Amorteringar på själva lånet',
    },
    gb_eis: {
      title: 'EIS-aktier',
      allowed: 'Nyemitterade aktier med ett EIS3-intyg',
      not_allowed: 'Din egen arbetsgivares aktier',
    },
    gb_seis: {
      title: 'SEIS-aktier',
      allowed: 'Nyemitterade aktier med ett SEIS3-intyg',
      not_allowed: 'Aktier köpta av någon annan',
    },
    gb_vct: {
      title: 'VCT-aktier',
      allowed: 'Nyemitterade aktier i en Venture Capital Trust',
      not_allowed: 'Aktier köpta av någon annan',
    },
    gb_gift_aid: {
      title: 'Gåvor med Gift Aid',
      allowed: 'Gåvor med en Gift Aid-försäkran',
      not_allowed: 'Evenemangsbiljetter, lotterier och varor',
    },
    gb_shares: {
      title: 'Aktier eller mark till välgörenhet',
      allowed: 'Börsnoterade aktier eller brittisk mark som getts till en välgörenhetsorganisation',
      not_allowed: 'Gåvor till en idrottsklubb',
    },
    ie_dividends: {
      title: 'Utdelning',
      allowed: 'Irländsk utdelning före de 25% som dras av från den: de 25% räknas som betalda',
      not_allowed:
        'Utdelning från utlandet: den är övrig inkomst\nRänta på insättningar och irländska fonder, som beskattas separat',
    },
    ie_personal: {
      title: 'Personlig skattereduktion',
      allowed: 'Alla, dubbelt för ett par som beskattas tillsammans',
    },
    ie_work_credit: {
      title: 'Employee- och Earned Income-kredit',
      allowed: 'Var och en av er med lön eller vinst',
    },
    ie_widowed: {
      title: 'Skattereduktion för änka/änkling',
      allowed: 'En änka eller änkling utan skattereduktion för ensamstående förälder',
    },
    ie_single_parent: {
      title: 'Skattereduktion, ensam förälder',
      allowed: 'Ett barn som bor hos dig, och ett bredare standardintervall',
    },
    ie_home_carer: {
      title: 'Skattereduktion för hemmavårdare',
      allowed: 'En make eller maka som vårdar hemma, när det är bättre än det bredare intervallet',
    },
    ie_incapacitated: {
      title: 'Barn med varaktig oförmåga',
      allowed: 'Varje barn som varaktigt inte kan försörja sig självt',
    },
    ie_relatives: {
      title: 'Försörjda släktingar',
      allowed: 'Släktingar med en liten inkomst som du försörjer',
    },
    ie_age: {
      title: 'Skattereduktion för ålder',
      allowed: 'Du eller din make eller maka, 65 år eller äldre',
    },
    ie_blind: {
      title: 'Skattereduktion för blinda',
      allowed: 'Med ett intyg från en ögonspecialist',
    },
    ie_landlord: {
      title: 'Rental Income Relief',
      allowed: 'En femtedel av din hyresvinst, upp till en gräns',
    },
    ie_health: {
      title: 'Sjukvårdskostnader',
      allowed:
        'Räkningar från GP, specialist och sjukhus, ordinerade läkemedel\nKronor, rotfyllningar och tandställning, med Form Med 2',
      not_allowed:
        'Fyllningar, tandrengöring, synundersökningar och glasögon\nDet som försäkringen betalat tillbaka',
    },
    ie_rent: {
      title: 'Hyra',
      allowed: 'Din bostad, eller ett studerande barns under terminen',
      not_allowed:
        'Depositioner och räkningar\nHyresavtal med HAP eller RAS, eller med en släkting som hyresvärd',
    },
    ie_tuition: {
      title: 'Studieavgifter',
      allowed:
        'Undervisning och studentavgiften\nBara den del som överstiger ett årligt belopp räknas',
      not_allowed:
        'Registrerings- och examensavgifter\nDet ett bidrag eller din arbetsgivare betalat',
    },
    ie_mortgage: {
      title: 'Bolåneränta',
      allowed:
        'Hur mycket mer ränta du betalat än 2022, på ditt huvudsakliga boende\nEn skuld på 80 000 till 500 000 € vid slutet av 2022',
      not_allowed: 'Hyresfastighet\nHela räntan: bara ökningen räknas',
    },
    ie_employer_insurance: {
      title: 'Sjukförsäkring via jobbet',
      allowed: 'Premien som din arbetsgivare betalat för dig och din familj',
      not_allowed: 'En försäkring du betalar själv: den är redan billigare',
    },
    ie_pension: {
      title: 'Pensionsinbetalningar',
      allowed: 'AVC, PRSA eller RAC som du betalat själv',
      not_allowed:
        'Det som löneadministrationen redan tagit före skatt\nDin arbetsgivares inbetalningar\nMy Future Fund',
    },
    ie_flat_rate: {
      title: 'Schablonavdrag för kostnader',
      allowed: 'Det fasta beloppet för ditt yrke på Revenues lista, som sjuksköterska eller lärare',
      not_allowed: 'Yrken som inte finns på listan',
    },
    ie_remote: {
      title: 'Distansarbete hemma',
      allowed: 'El, värme och bredband för de dagar du arbetade hemma',
      not_allowed: 'Bärbara datorer och möbler\nDet din arbetsgivare betalat till det',
    },
    ie_work_costs: {
      title: 'Andra kostnader för jobbet',
      allowed: 'Lagstadgad registrering, verktyg och uniformer som ditt jobb kräver',
      not_allowed: 'Pendling, kurser och fackavgifter',
    },
    ie_nursing_home: {
      title: 'Vårdhem',
      allowed: 'Avgifter du betalar för vård med sjuksköterska dygnet runt',
      not_allowed: 'HSE:s del av Fair Deal',
    },
    ie_carer: {
      title: 'Anställd vårdare',
      allowed: 'Någon du anställer för att vårda en släkting med varaktig oförmåga',
      not_allowed: 'Hushållerskor\nKostnader som HSE betalat',
    },
    ie_income_protection: {
      title: 'Inkomstskydd',
      allowed: 'Godkända försäkringar som ersätter din lön vid sjukdom',
      not_allowed: 'Premier som löneadministrationen redan tagit före skatt',
    },
    ie_maintenance: {
      title: 'Underhåll',
      allowed:
        'Betalningar till en tidigare partner enligt ett domstolsbeslut eller en överenskommelse',
      not_allowed: 'Betalningar för barn\nFrivilliga betalningar',
    },
    us_interest: {
      title: 'Ränta och vanlig utdelning',
      allowed: 'Bankränta och utdelning som beskattas med din vanliga skattesats',
      not_allowed: 'Ränta på kommunobligationer',
    },
    us_dividends: {
      title: 'Qualified dividends och långa vinster',
      allowed: 'Ruta 1b på din 1099-DIV\nVinster på tillgångar som innehafts i mer än ett år',
      not_allowed: 'Vinster på tillgångar som innehafts i ett år eller kortare',
    },
    us_standard: {
      title: 'Standardavdrag',
      allowed:
        'Alla som inte gör större specificerade avdrag\nMer vid 65 år, eller när du är blind',
    },
    us_senior: {
      title: 'Avdrag för äldre',
      allowed: 'Du eller din make eller maka, 65 år eller äldre, mindre vid högre inkomster',
    },
    us_se_half: {
      title: 'Hälften av egenavgifterna',
      allowed: 'Alla som betalar egenavgifter (self-employment tax)',
    },
    us_qbi: {
      title: 'Avdrag för företagsinkomst',
      allowed:
        'En femtedel av din företagsvinst\nMindre över cirka 200 000 $ i inkomst (400 000 $ för ett par) utan anställda, och minst inom juridik, hälsa, konsultverksamhet eller finans',
    },
    us_children: {
      title: 'Child Tax Credit',
      allowed:
        'Barn under 17 år med ett Social Security-nummer\nEtt mindre belopp för andra anhöriga',
    },
    us_earned_income: {
      title: 'Earned Income Credit',
      allowed:
        'Lägre löner eller vinster, mest med barn\nUtan barn, från 25 till 64 år\nBetalas ut även om du inte har någon skatt att betala',
    },
    us_charity: {
      title: 'Gåvor',
      allowed:
        'Gåvor med kort, check eller via lönen till en välgörenhetsorganisation\nVissa räknas utan specificerade avdrag',
      not_allowed: 'Gåvor till personer eller politiska kampanjer\nLotter',
    },
    us_goods: {
      title: 'Skänkta varor',
      allowed:
        'Kläder, möbler och andra saker som getts till en välgörenhetsorganisation, till det de är värda nu\nAktier du ägt i mer än ett år, upp till 30% av din inkomst',
      not_allowed: 'Din tid\nFöremål i dåligt skick',
    },
    us_mortgage: {
      title: 'Bolåneränta',
      allowed:
        'Ränta på upp till 750 000 $ som lånats för att köpa, bygga eller förbättra din bostad',
      not_allowed:
        'Amorteringar på själva lånet\nBolån som lånats mot bostaden och använts till något annat',
    },
    us_salt: {
      title: 'Skatter till delstat och kommun',
      allowed: 'Delstatlig inkomstskatt eller försäljningsskatt, och fastighetsskatt',
      not_allowed: 'Federala skatter och lönebaserade skatter\nAvgifter för tjänster',
    },
    us_medical: {
      title: 'Sjukvårdskostnader',
      allowed: 'Läkare, tandläkare, recept och premier du betalat själv',
      not_allowed: 'Kosmetisk kirurgi\nPremier som dragits från din lön före skatt',
    },
    us_ira: {
      title: 'Traditional IRA',
      allowed: 'Inbetalningar för året, fram till tidsfristen för deklarationen',
      not_allowed: 'Inbetalningar till Roth IRA och 401(k)',
    },
    us_student_loan: {
      title: 'Ränta på studielån',
      allowed: 'Ränta på din 1098-E',
      not_allowed: 'Amorteringar på själva lånet\nLån från familj',
    },
    us_hsa: {
      title: 'Hälsosparkonto',
      allowed: 'Det du själv betalat in',
      not_allowed:
        'Det din arbetsgivare eller löneadministrationen betalat in\nMånader med Medicare',
    },
    us_educator: {
      title: 'Kostnader för lärare',
      allowed: 'Klassrumsmaterial för lärare och assistenter, från förskola till årskurs 12',
      not_allowed: 'Hemundervisning',
    },
    us_se_health: {
      title: 'Sjukförsäkring för egenföretagare',
      allowed: 'Premier för dig och din familj',
      not_allowed: 'Månader då en försäkring via jobbet var öppen för dig',
    },
    us_se_pension: {
      title: 'SEP IRA',
      allowed: 'Dina inbetalningar till en SEP IRA för ditt företag',
      not_allowed: 'En Roth-plan\nInbetalningar för dina anställda: de är en företagskostnad',
    },
    us_solo_401k: {
      title: 'Solo 401(k)',
      allowed:
        'Dina inbetalningar som ägare och som anställd, när du inte har någon annan anställd än din make eller maka',
      not_allowed:
        'En Roth-plan\nDen del av årets gräns som du använt i en 401(k) hos en arbetsgivare',
    },
    us_overtime: {
      title: 'Övertid',
      allowed: 'Den extra halvan av övertidsersättning på 150%, i ruta 12 på din W-2',
      not_allowed: 'Semesterersättning\nÖvertid som bara ett avtal ger',
    },
    us_tips: {
      title: 'Dricks',
      allowed: 'Dricks i kontanter och med kort i yrken på IRS-listan',
      not_allowed: 'Automatiska serviceavgifter\nDricks utöver vinsten i ditt eget företag',
    },
    us_car_loan: {
      title: 'Ränta på billån',
      allowed: 'En ny, i USA monterad bil för eget bruk, med ett lån från 2025',
      not_allowed: 'Begagnade och leasade bilar',
    },
    us_child_care: {
      title: 'Barn- och anhörigomsorg',
      allowed: 'Dagis, barnflicka eller dagläger så att du kan arbeta',
      not_allowed: 'Övernattningsläger och skolavgifter\nDet en vård-FSA betalat',
    },
    us_college: {
      title: 'College: de första fyra åren',
      allowed: 'Undervisning, avgifter och kursböcker för en student på minst halvtid',
      not_allowed:
        'Boende, mat och transport\nEn utbetalning utöver din skatt, för de flesta studenter under 24',
    },
    us_learning: {
      title: 'Andra kurser',
      allowed: 'Undervisning för alla senare år, forskarutbildning eller en yrkesfärdighet',
      not_allowed: 'En student som du yrkar college-reduktionen för',
    },
    us_saver: {
      title: 'Saver’s credit',
      allowed: 'Det du betalat in till en IRA eller 401(k), vid lägre inkomst',
      not_allowed: 'Heltidsstuderande och anhöriga',
    },
    au_standard: {
      title: 'Standardavdrag',
      allowed: 'Alla med lön, minus eventuella arbetskostnader du yrkar',
    },
    au_low_income: {
      title: 'Low income offset',
      allowed: 'Lägre inkomster, som ATO räknar ut',
    },
    au_worker: {
      title: 'Working Australians offset',
      allowed: 'Alla som betalar skatt på lön eller ett företag',
    },
    au_senior: {
      title: 'Seniors and pensioners offset',
      allowed: 'Ålder för Age Pension och lägre inkomst',
    },
    au_small_business: {
      title: 'Small business offset',
      allowed: 'En del av skatten på din företagsvinst',
    },
    au_zone: {
      title: 'Zone offset',
      allowed: 'Din vanliga bostad i en avlägsen zon\nATO lägger till mer för anhöriga',
    },
    au_home: {
      title: 'Distansarbete hemma',
      allowed:
        'ATO:s timersättning täcker el, internet, telefon och kontorsmaterial\nEn logg över dina timmar och en räkning för varje kostnad',
      not_allowed: 'Hyra och bolåneränta\nTelefon eller internet som yrkas en andra gång',
    },
    au_car: {
      title: 'Bil i arbetet',
      allowed:
        'Körning till kunder eller mellan två jobb, upp till 5 000 km per bil\nMer med körjournal, efter vad bilen verkligen kostat',
      not_allowed: 'Hem till jobbet\nEn bil som din arbetsgivare tillhandahåller',
    },
    au_travel: {
      title: 'Tjänsteresor',
      allowed:
        'Flyg, taxi och vägavgifter för arbetet\nHotell och måltider på resor med övernattning',
      not_allowed: 'Pendling\nDet din arbetsgivare betalat tillbaka',
    },
    au_clothing: {
      title: 'Arbetskläder och tvätt',
      allowed: 'Uniform med logotyp, skyddsskor och skyddskläder\nTvätt av dem',
      not_allowed: 'Kostymer och vanliga svarta byxor',
    },
    au_study: {
      title: 'Kurser för ditt jobb',
      allowed: 'Kursavgifter och läroböcker för jobbet du har nu',
      not_allowed: 'HECS-HELP-belopp och låneamorteringar\nStudier för en ny karriär',
    },
    au_tools: {
      title: 'Verktyg, telefon och andra kostnader',
      allowed:
        'Verktyg och utrustning, för den del du använder i arbetet\nDyrare saker lite varje år',
      not_allowed: 'Allt som din arbetsgivare betalat för\nBarnomsorg och böter',
    },
    au_union: {
      title: 'Fack- och yrkesavgifter',
      allowed: 'Fackavgifter och yrkesmedlemskap\nDessa räknas utöver standardavdraget',
      not_allowed: 'Avgifter till sociala klubbar',
    },
    au_tax_agent: {
      title: 'Skatteombud',
      allowed: 'Ett registrerat ombuds avgift\nSkatteprogram',
      not_allowed: 'Böter och ATO-ränta',
    },
    au_super: {
      title: 'Personlig super',
      allowed:
        'Inbetalningar från ditt bankkonto till din egen fond\nFonden har bekräftat din avsiktsanmälan (notice of intent)\nÖver 250 000 $ i inkomst och super tillsammans faktureras ytterligare 15% separat',
      not_allowed:
        'Löneväxling och din arbetsgivares del\nFrån 67 år, om du inte arbetat 40 timmar på 30 dagar; från 75 år inte alls',
    },
    au_income_protection: {
      title: 'Inkomstskydd',
      allowed: 'Skydd som ersätter din lön när du inte kan arbeta',
      not_allowed: 'Liv- eller traumaförsäkring\nPremier som betalas inom super',
    },
    au_investment_costs: {
      title: 'Investeringskostnader',
      allowed: 'Ränta på ett lån som köpte aktier\nKontoavgifter',
      not_allowed: 'Avgiften för en första investeringsplan',
    },
    au_donations: {
      title: 'Gåvor',
      allowed: 'Välgörenhetsorganisationer med DGR-status\nGåvor via arbetsplatsen',
      not_allowed: 'Lotter och crowdfunding\nGåvor till familj',
    },
    au_political: {
      title: 'Politiska gåvor',
      allowed:
        'Gåvor och medlemsavgifter till registrerade partier, upp till 1 500 $\nGåvor till oberoende kandidater, upp till 1 500 $',
      not_allowed: 'Gåvor från ett företag',
    },
    au_spouse_super: {
      title: 'Super för din make eller maka',
      allowed: 'Dina egna inbetalningar efter skatt till en make eller makas fond',
      not_allowed: 'Delning av inbetalningar du redan gjort',
    },
    au_benefits: {
      title: 'Bidrag från staten',
      allowed: 'JobSeeker, Youth Allowance eller Austudy, även i dina andra inkomster',
      not_allowed: 'Age Pension och familjeförmåner',
    },
    au_private_health: {
      title: 'Privat sjukförsäkring',
      allowed: 'Premier för sjukhus eller extra som du betalat utan att rabatten dragits av',
      not_allowed:
        'Premier som ditt försäkringsbolag redan sänkt\nLifetime loading och sjukvårdsräkningar',
    },
    au_franking: {
      title: 'Franking credits',
      allowed: 'Krediter på dina utdelningsbesked, även i dina andra inkomster',
      not_allowed:
        'Aktier som innehafts i mindre än 45 dagar, så snart dina krediter når 5 000 $ om året',
    },
    ca_basic: {
      title: 'Basic personal amount',
      allowed: 'Alla, mindre vid höga inkomster',
    },
    ca_employment: {
      title: 'Canada employment amount',
      allowed: 'Alla med ett jobb',
    },
    ca_contributions: {
      title: 'CPP och EI',
      allowed: 'Bas-delen av dina avgifter, på din T4',
    },
    ca_cpp: {
      title: 'Utökat CPP',
      allowed: 'Den tillagda delen av dina CPP-avgifter',
    },
    ca_spouse: {
      title: 'Spouse amount',
      allowed: 'En partner med låg eller ingen inkomst',
    },
    ca_eligible: {
      title: 'Eligible dependant',
      allowed: 'Ett barn som bor hos dig, när du inte har någon partner',
    },
    ca_age: {
      title: 'Age amount',
      allowed: '65 år eller äldre, mindre när inkomsten växer',
    },
    ca_pension: {
      title: 'Pension amount',
      allowed: 'En privat pension eller utbetalningar från RRIF',
    },
    ca_disability: {
      title: 'Disability amount',
      allowed: 'Alla med ett godkänt T2201, och den del ett barn för över',
    },
    ca_manitoba: {
      title: 'Familjeförmån i Manitoba',
      allowed: 'Du, en partner och dina barn, mindre när inkomsten växer',
    },
    ca_saskatchewan: {
      title: 'Familjebelopp i Saskatchewan',
      allowed: 'Varje barn under 18 år\nDu, från 65 år',
    },
    ca_home_buyers: {
      title: 'Home buyers’ amount',
      allowed:
        'Din första bostad, det år du köpte den\nEtt belopp för bostaden, delat av alla som köpt den',
    },
    ca_workers_benefit: {
      title: 'Workers benefit',
      allowed:
        'Lägre lön eller vinst, från 19 år\nBetalas ut även om du inte har någon skatt att betala',
    },
    ca_rrsp: {
      title: 'RRSP',
      allowed:
        'Din egen eller en make eller makas RRSP\nInbetalningar under de första 60 dagarna nästa år räknas också',
      not_allowed: 'TFSA-insättningar\nÅterbetalningar till Home Buyers’ Plan',
    },
    ca_fhsa: {
      title: 'Sparkonto för första bostaden (FHSA)',
      allowed: 'Inbetalningar till ditt eget FHSA senast 31 december',
      not_allowed: 'Överföringar från en RRSP',
    },
    ca_child_care: {
      title: 'Barnomsorg',
      allowed:
        'Dagis, barnflicka eller dagläger så att du kan arbeta\nYrkas av den partner som tjänar mindre',
      not_allowed:
        'Skolavgifter och idrottslektioner\nEn släkting under 18 år som vårdare\nOmsorg om ett barn på 17',
    },
    ca_union: {
      title: 'Fack- och yrkesavgifter',
      allowed: 'Årsavgifter, i ruta 44 på din T4 eller på ett kvitto',
      not_allowed: 'Inträdesavgifter och licenser',
    },
    ca_home_office: {
      title: 'Hemmakontor',
      allowed:
        'Arbetsandelen av hyra, el, värme och internet\nDin arbetsgivare har undertecknat en T2200',
      not_allowed: 'Bolåneränta\nMöbler',
    },
    ca_moving: {
      title: 'Flytt för arbete',
      allowed: 'En ny bostad minst 40 km närmare ett nytt jobb eller heltidsstudier',
      not_allowed: 'Det din arbetsgivare betalat tillbaka',
    },
    ca_investment_costs: {
      title: 'Investeringskostnader',
      allowed:
        'Ränta på pengar som lånats för att generera inkomst\nAvgifter på skattepliktiga konton',
      not_allowed:
        'Avgifter för RRSP, FHSA eller TFSA\nCourtage\nEtt lån till något som bara kan ge kapitalvinst',
    },
    ca_medical: {
      title: 'Sjukvårdskostnader',
      allowed:
        'Tandläkare, recept, glasögon och privata sjukförsäkringspremier\nVilka 12 månader som helst som slutar under året',
      not_allowed: 'Gym och vitaminer\nDet en plan betalat tillbaka',
    },
    ca_training: {
      title: 'Canada training credit',
      allowed:
        'Hälften av dina kursavgifter, upp till gränsen på ditt notice of assessment\nAnge avgifterna även under Undervisningsavgifter',
      not_allowed: 'Alla under 26 eller över 65 år',
    },
    ca_tuition: {
      title: 'Undervisningsavgifter',
      allowed: 'Avgifter på din T2202, eller på ett intyg från utlandet',
      not_allowed: 'Böcker och boende\nDet din arbetsgivare betalat',
    },
    ca_student_loan: {
      title: 'Ränta på studielån',
      allowed: 'Ränta på ett statligt studielån',
      not_allowed: 'Banklån och kreditlinjer\nAmorteringar på själva lånet',
    },
    ca_accessibility: {
      title: 'Tillgänglighet i bostaden',
      allowed: 'Ramper, stödhandtag och duschar utan tröskel',
      not_allowed: 'Reparationer och apparater\nKostnader du också yrkar som sjukvård',
    },
    ca_dividends: {
      title: 'Skattereduktion för utdelning',
      allowed:
        'Den federala skattereduktionen på din T5 (rutorna 12 och 26)\nDin provins ger också en, som inte räknas här',
      not_allowed: 'Utländsk utdelning',
    },
    ca_educator: {
      title: 'Skolmaterial',
      allowed:
        'Material som en lärare eller förskollärare betalat\nEn dator eller skrivare som skolan inte tillhandahållit',
      not_allowed: 'Möbler\nDet skolan betalat tillbaka',
    },
    ca_support_worker: {
      title: 'Reduktion för vårdbiträden',
      allowed: 'Lön som din arbetsgivare intygat som personlig vårdinsats',
      not_allowed: 'Lön för andra jobb',
    },
    ca_donations: {
      title: 'Gåvor',
      allowed: 'Registrerade välgörenhetsorganisationer, med officiellt kvitto',
      not_allowed: 'Gåvor till personer\nLotter',
    },
    ca_political: {
      title: 'Politiska gåvor',
      allowed: 'Federala partier och kandidater, med officiellt kvitto',
      not_allowed: 'Provinsiella partier, som har en egen skattereduktion',
    },
    de_work_lump: {
      title: 'Schablonbelopp för anställda',
      allowed: 'Alla med lön, minus arbetskostnaderna du yrkar',
    },
    de_special_lump: {
      title: 'Schablon för särskilda utgifter',
      allowed: 'Alla utan gåvor, barnomsorg eller liknande kostnader',
    },
    de_single_parent: {
      title: 'Avdrag för ensamstående förälder',
      allowed: 'Ingen annan vuxen hemma\nMer för varje ytterligare barn',
    },
    de_disability: {
      title: 'Schablon för funktionsnedsättning',
      allowed: 'Efter graden i ditt beslut, i stället för verkliga vårdkostnader',
    },
    de_carer: {
      title: 'Schablon för anhörigvårdare',
      allowed: 'Obetald vård hemma, efter vårdgrad',
    },
    de_students: {
      title: 'Barn i utbildning',
      allowed: 'Ett vuxet barn i utbildning som bor på annan ort',
    },
    de_children: {
      title: 'Barnavdrag',
      allowed: 'Räknas när de sparar mer än barnbidraget, som då avräknas',
    },
    de_commute: {
      title: 'Pendling',
      allowed:
        'En väg till jobbet, för varje hel kilometer och kontorsdag\nMed egen bil utan gräns; med tåg, buss eller cykel upp till 4 500 €, eller biljetterna om de kostar mer',
      not_allowed: 'Vägen tillbaka\nDagar hemma',
    },
    de_home_office: {
      title: 'Distansarbete hemma',
      allowed: 'Dagar då du mest arbetade hemma, enligt en lista',
      not_allowed: 'Dagar då du också var på kontoret, om du inte har något skrivbord där',
    },
    de_work_costs: {
      title: 'Arbetsutrustning och kurser',
      allowed: 'Bärbar dator, kurser, jobbansökningar och tjänsteresor',
      not_allowed: 'Vardagskläder\nDet din arbetsgivare betalat tillbaka',
    },
    de_second_home: {
      title: 'Andra bostad för arbete',
      allowed: 'Hyra och avgifter, upp till 1 000 € i månaden\nEn hemresa i veckan',
      not_allowed: 'Ett huvudboende hos dina föräldrar där du inte delar några kostnader',
    },
    de_union: {
      title: 'Fackavgifter',
      allowed: 'Avgifter till ett fackförbund, utöver schablonen',
      not_allowed: 'Yrkesorganisationer: de är arbetskostnader',
    },
    de_pension: {
      title: 'Avgifter till allmän pension',
      allowed: 'Din egen andel, rad 23 på ditt intyg',
      not_allowed: 'Din arbetsgivares andel',
    },
    de_basisrente: {
      title: 'Basisrente (Rürup)',
      allowed: 'Dina inbetalningar till en certifierad grundpension',
      not_allowed: 'Vanliga privata pensionsplaner',
    },
    de_health: {
      title: 'Sjukförsäkring',
      allowed: 'Lagstadgat skydd, rad 25\nPrivat grundskydd, minus din arbetsgivares andel',
      not_allowed: 'Tillval som enskilt rum',
    },
    de_care: {
      title: 'Vårdförsäkring',
      allowed: 'Din egen andel, rad 26 på ditt intyg',
      not_allowed: 'Din arbetsgivares andel',
    },
    de_insurance: {
      title: 'Övriga försäkringar',
      allowed:
        'Arbetslöshetsförsäkring (rad 27)\nAnsvars-, olycksfalls-, invaliditets- och tidsbegränsad livförsäkring',
      not_allowed: 'Hemförsäkring, rättsskydd och vagnskadeförsäkring för bil',
    },
    de_church_tax: {
      title: 'Betald kyrkoskatt',
      allowed: 'Det du betalat under året, minus återbetalningar',
      not_allowed: 'Kyrkoskatt på investeringar som beskattas med fast skattesats',
    },
    de_childcare: {
      title: 'Barnomsorg',
      allowed: 'Förskola, dagbarnvårdare eller fritidshem, betalt med överföring',
      not_allowed: 'Måltider, lektioner och idrott\nKontanter',
    },
    de_school: {
      title: 'Skolavgifter',
      allowed: 'En erkänd privatskola i EU eller EES',
      not_allowed: 'Internat och måltider\nUniversitet',
    },
    de_first_training: {
      title: 'Första examen eller utbildning',
      allowed: 'Avgifter, material och resor för din första utbildning',
      not_allowed: 'Senare utbildning: det är en arbetskostnad',
    },
    de_medical: {
      title: 'Sjukvårdskostnader',
      allowed:
        'Tandläkare, ordinerade läkemedel, glasögon och vårdhem\nEtt fast belopp på 900 € för resor vid en grad på 80, eller 70 med märket G; 4 500 € med aG, H, Bl eller TBl',
      not_allowed: 'Det din försäkring betalat\nDietmat och skilsmässokostnader',
    },
    de_support: {
      title: 'Stöd till släktingar',
      allowed: 'Banköverföringar till föräldrar eller ett vuxet barn i nöd',
      not_allowed:
        'Ett barn du får barnbidrag för\nDen del av deras egen inkomst som överstiger 624 €',
    },
    de_household: {
      title: 'Hjälp i hemmet',
      allowed: 'Städare, trädgårdsmästare eller vårdare, betalt med överföring',
      not_allowed: 'Material\nKontanter\nFör en hjälp med minijobb, mer än 2 550 € om året',
    },
    de_craftsmen: {
      title: 'Hantverkare',
      allowed: 'Arbete och resor för arbete på din bostad',
      not_allowed: 'Material och nybyggnad\nArbete med offentliga bidrag',
    },
    de_energy: {
      title: 'Energirenovering',
      allowed:
        'Hela kostnaden för isolering, fönster eller uppvärmning: ange den igen under vart och ett av de tre åren, sex sjundedelar av den under det tredje, högst 171 428 €\nDitt eget hem, över 10 år gammalt',
      not_allowed: 'En bostad du hyr ut\nArbete med offentliga bidrag',
    },
    de_energy_2027: {
      title: 'Energirenovering',
      allowed:
        'Hela kostnaden för isolering, fönster eller uppvärmning: ange den igen under vart och ett av de tre åren\nDitt eget hem, över 10 år gammalt',
      not_allowed: 'En bostad du hyr ut\nArbete med offentliga bidrag',
    },
    de_donations: {
      title: 'Gåvor',
      allowed: 'Välgörenhetsorganisationer, kyrkor och stiftelser',
      not_allowed: 'Avgifter till idrottsklubbar\nLotter',
    },
    de_party: {
      title: 'Partigåvor',
      allowed: 'Gåvor och avgifter till ett politiskt parti',
      not_allowed: 'Partier som är uteslutna från statligt stöd',
    },
    fr_ten: {
      title: 'Tio procent för arbetskostnader',
      allowed: 'Alla med lön, var och en för sig',
    },
    fr_pension_ten: {
      title: 'Tio procent på pensioner',
      allowed: 'Pensioner och underhåll du fått',
    },
    fr_elder: {
      title: 'Över 65 år eller funktionsnedsatt',
      allowed: 'Var och en av er, med måttlig inkomst',
    },
    fr_family: {
      title: 'Familjekvot',
      allowed:
        'En halv andel för vart och ett av de två första barnen, sedan en hel\nMer vid funktionsnedsättning, eller när du uppfostrar barn ensam',
    },
    fr_rebate: {
      title: 'Reduktion vid låg skatt',
      allowed: 'Alla vars skatt är låg (décote)',
    },
    fr_real_costs: {
      title: 'Faktiska arbetskostnader',
      allowed:
        'Pendling, enligt den officiella skalan\nMåltider borta från hemmet, arbetskläder och kurser',
      not_allowed:
        'Mer än 40 km åt vardera hållet utan skäl\nDet din arbetsgivare betalat tillbaka',
    },
    fr_home_help: {
      title: 'Hjälp i hemmet',
      allowed: 'Städning, läxhjälp eller barnomsorg i ditt hem',
      not_allowed:
        'Kontanter\nEn skattereduktion som redan dragits från din räkning\nMer än 5 000 € för trädgårdsarbete, 3 000 € för IT-hjälp eller 500 € för små reparationer',
    },
    fr_childcare: {
      title: 'Barnomsorg utanför hemmet',
      allowed: 'Förskola, registrerad dagbarnvårdare eller fritidshem',
      not_allowed: 'Måltider\nBarn som är 6 år eller äldre den 1 januari',
    },
    fr_plan: {
      title: 'Pensionssparande (PER)',
      allowed: 'Dina egna frivilliga inbetalningar',
      not_allowed: 'Inbetalningar från 70 års ålder\nInbetalningar du valt att inte dra av',
    },
    fr_maintenance: {
      title: 'Underhåll',
      allowed:
        'Ett barn som bor hos den andra föräldern\nEn förälder i nöd, eller en tidigare make eller maka enligt dom',
      not_allowed: 'Delad vårdnad\nUmgängeskostnader',
    },
    fr_adult_child: {
      title: 'Stöd till vuxna barn',
      allowed: 'Hyra, mat och överföringar till ett barn i nöd',
      not_allowed: 'Ett barn på din egen deklaration',
    },
    fr_union: {
      title: 'Fackavgifter',
      allowed:
        'Fackförbund för anställda och pensionärer, upp till 1% av medlemmens egen lön eller pension',
      not_allowed: 'Avgifter du redan räknar som faktiska arbetskostnader',
    },
    fr_sme: {
      title: 'Aktier i småföretag',
      allowed: 'Nyemitterade aktier i ett onoterat företag, köpta med kontanter',
      not_allowed: 'Börsnoterade aktier\nAktier som sålts igen inom fem år',
    },
    fr_gifts_aid: {
      title: 'Gåvor till hjälporganisationer',
      allowed:
        'Gratis måltider, vård eller boende för människor i nöd\nHjälp till offer för våld i hemmet',
      not_allowed: 'Gåvor du får något för',
    },
    fr_gifts: {
      title: 'Övriga gåvor',
      allowed: 'Forskning, konst, idrott, religion och andra välgörenhetsorganisationer',
      not_allowed: 'Inköp och lotter',
    },
    fr_party: {
      title: 'Politiska partier',
      allowed: 'Medlemsavgifter och gåvor med kort eller överföring',
      not_allowed: 'Kontanter',
    },
    fr_care_home: {
      title: 'Vårdhem',
      allowed: 'Boende- och vårdkostnader för någon på din deklaration',
      not_allowed: 'Sjukvård\nEn förälders räkning: det är underhåll',
    },
    nl_general: {
      title: 'Allmän skattereduktion',
      allowed: 'Alla, mindre när inkomsten växer',
    },
    nl_labour: {
      title: 'Arbetsskattereduktion',
      allowed: 'Alla med lön eller vinst',
    },
    nl_parent: {
      title: 'Förälder i arbete (reduktion)',
      allowed: 'Ett barn under 12 år hemma\nBara den partner som tjänar minst',
    },
    nl_elderly: {
      title: 'Skattereduktion för äldre',
      allowed: 'Pensionsåldern för statlig pension, mindre vid högre inkomster',
    },
    nl_elderly_single: {
      title: 'Skattereduktion, ensam äldre',
      allowed: 'Alla med en ensamståendes statliga pension',
    },
    nl_self_employed: {
      title: 'Avdrag för egenföretagare',
      allowed: '1 225 timmar eller mer i ditt företag\nMer för en starter',
    },
    nl_small_business: {
      title: 'Undantag för småföretag',
      allowed: 'En del av varje företagsvinst',
    },
    nl_mortgage: {
      title: 'Bolåneränta',
      allowed:
        'Ränta på lånet för bostaden du bor i, högst 30 år\nLån sedan 2013 bara om du amorterar dem månad för månad\nNotarie, värdering och rådgivning för lånet',
      not_allowed: 'Amorteringar på själva lånet\nFastighetsmäklarens och renoveringens räkningar',
    },
    nl_commute: {
      title: 'Kollektivtrafik till jobbet',
      allowed:
        'Beloppet i resetabellen för ditt avstånd och dina dagar, minus det din arbetsgivare betalat',
      not_allowed: 'Bil eller cykel\nMindre än 10 km åt vardera hållet',
    },
    nl_annuity: {
      title: 'Privat pension (lijfrente)',
      allowed:
        'Inbetalningar till ett livräntekonto eller en livränteförsäkring, inom ditt annuitetsutrymme',
      not_allowed: 'Pensionsavgifter via din arbetsgivare\nVanligt sparande',
    },
    nl_disability: {
      title: 'Invaliditetsförsäkring',
      allowed: 'Privat skydd som betalar ut en regelbunden inkomst',
      not_allowed: 'Skydd som betalar ut ett engångsbelopp\nPremier via din arbetsgivare',
    },
    nl_medical: {
      title: 'Läkare och tandläkare',
      allowed: 'Behandling som din sjukförsäkring inte täcker',
      not_allowed:
        'Sjukförsäkringspremier och självrisken (eigen risico)\nDet som kunde ha betalats tillbaka',
    },
    nl_medicine: {
      title: 'Läkemedel, hjälpmedel, resor',
      allowed:
        'Receptbelagda läkemedel, hörapparater och resor till läkare\nDet fasta beloppet för en kost på recept\nHemhjälp på grund av sjukdom, med faktura; över cirka 40 000 € i inkomst bara det som överstiger 1 till 3% av den inkomsten',
      not_allowed: 'Glasögon, rullstolar och elscootrar\nSjukförsäkringspremier',
    },
    nl_gifts: {
      title: 'Enstaka gåvor',
      allowed:
        'Överföringar till en välgörenhetsorganisation med ANBI-status\nEn gåva till en kulturell ANBI räknas 1,25 gånger: ange den så, högst 1 250 € extra',
      not_allowed: 'Kontanter och lotter',
    },
    nl_gifts_periodic: {
      title: 'Gåvor enligt avtal',
      allowed:
        'Samma belopp varje år i minst fem år, genom skriftligt avtal med en ANBI eller en förening med 25 medlemmar eller fler',
      not_allowed: 'Gåvor från före du skrev under',
    },
    nl_alimony: {
      title: 'Underhåll till partner',
      allowed: 'Betalningar till en tidigare make eller maka',
      not_allowed: 'Underhåll för barn\nAdvokatarvoden',
    },
    nl_weekend_care: {
      title: 'Hemvård av funktionsnedsatt',
      allowed:
        'Dagar då ett barn, en bror, en syster eller någon du är god man för, 21 år eller äldre, kommer hem från en institution\nHämtning och lämning med bil, 0,25 € per km',
      not_allowed: 'Kostnader som betalats tillbaka',
    },
    es_savings: {
      title: 'Ränta, utdelning och vinster',
      allowed: 'Beskattas enligt en egen skala',
      not_allowed: 'Förluster du inte kvittat',
    },
    es_flat_costs: {
      title: 'Schablon för arbetskostnader',
      allowed: 'Alla med lön\nMer vid funktionsnedsättning',
    },
    es_work_cut: {
      title: 'Avdrag för lägre lön',
      allowed: 'Lägre lön, utan mycket annan inkomst',
    },
    es_joint: {
      title: 'Gemensam deklaration',
      allowed: 'Ett par, eller en ensamstående förälder med barn',
    },
    es_minimum: {
      title: 'Person- och familjeminimum',
      allowed: 'Du, dina barn och föräldrar hemma\nMer från 65 år, eller vid funktionsnedsättning',
    },
    es_low_wage: {
      title: 'Skattereduktion för låg lön',
      allowed: 'Lön kring minimilönen',
    },
    es_maternity: {
      title: 'Skattereduktion för moderskap',
      allowed: 'Varje barn under 3 år\nBetalas ut även om du inte har någon skatt att betala',
    },
    es_large_family: {
      title: 'Skattereduktion för storfamilj',
      allowed:
        'Familjer med den officiella titeln, medan du arbetar eller får en ersättning\nHälften var när båda föräldrarna yrkar\nBetalas ut även om du inte har någon skatt att betala',
    },
    es_social: {
      title: 'Socialförsäkring',
      allowed: 'Dina egna avgifter, på ditt intyg',
      not_allowed: 'Din arbetsgivares avgifter',
    },
    es_union: {
      title: 'Fackavgifter',
      allowed: 'Medlemskap i ett fackförbund',
      not_allowed: 'Avgifter till ett politiskt parti',
    },
    es_college: {
      title: 'Avgifter till yrkessamfund',
      allowed: 'Avgifter som ditt jobb kräver att du betalar',
      not_allowed: 'Frivilliga föreningar och kurser',
    },
    es_legal: {
      title: 'Juristkostnad mot arbetsgivare',
      allowed: 'En advokat vid uppsägning eller ett lönekrav',
      not_allowed: 'Skilsmässor och andra privata mål',
    },
    es_pension: {
      title: 'Pensionsplan',
      allowed: 'Dina egna inbetalningar till en pensionsplan eller PPA',
      not_allowed: 'Vanlig liv- eller sparförsäkring',
    },
    es_company_plan: {
      title: 'Tjänstepensionsplan',
      allowed:
        'Din motsvarande inbetalning i en företagsplan, och din arbetsgivares del när din lön inkluderar den',
      not_allowed: 'Mer än motsvarande inbetalning',
    },
    es_maintenance: {
      title: 'Underhåll till tidigare make eller maka',
      allowed: 'Betalningar som en domstol bestämt',
      not_allowed: 'Underhåll för barn\nFrivilliga betalningar',
    },
    es_rent: {
      title: 'Hyra',
      allowed: 'Bostaden du bor i, enligt ett avtal\nÖverföringar som bevis',
      not_allowed: 'En andra bostad eller fritidsbostad\nNär din familj äger en bostad inom 50 km',
    },
    es_insulation: {
      title: 'Isoleringsarbeten',
      allowed:
        'Arbeten som minskar behovet av uppvärmning och kylning\nEnergicertifikat från före och efter',
      not_allowed: 'Kontanter\nPannor för fossila bränslen',
    },
    es_energy: {
      title: 'Energirenovering',
      allowed: 'Arbeten som minskar energianvändningen med 30%, eller når klass A eller B',
      not_allowed: 'Kontanter\nArbeten som också yrkas som isolering',
    },
    es_building: {
      title: 'Byggnadsrenovering',
      allowed: 'Din andel av energiarbeten på hela byggnaden',
      not_allowed: 'Kontanter\nArbeten bara på din egen lägenhet',
    },
    es_solar: {
      title: 'Solpaneler',
      allowed: 'Paneler på din egen bostad, och batterier som monteras med dem',
      not_allowed: 'En installation som också yrkas som energiarbeten',
    },
    es_solar_building: {
      title: 'Gemensamma solpaneler',
      allowed: 'Din andel av panelerna som ditt hus har satt upp för sina bostäder',
      not_allowed: 'En installation som också yrkas som energiarbeten',
    },
    es_electric_car: {
      title: 'Elbil',
      allowed:
        'En ny elbil eller laddhybrid för eget bruk, köpt eller till en fjärdedel betald före utgången av 2026',
      not_allowed: 'Begagnade bilar och tjänstebilar',
    },
    es_charger: {
      title: 'Laddplats',
      allowed: 'En laddare hemma, med installatörens faktura',
      not_allowed: 'En laddare för ett företag',
    },
    es_startup: {
      title: 'Aktier i ett start-up-bolag',
      allowed: 'Nyemitterade aktier i ett ungt onoterat företag',
      not_allowed: 'Börsnoterade aktier\nEn familjeandel över 40%',
    },
    es_old_mortgage: {
      title: 'Bostad köpt före 2013',
      allowed: 'Amorteringar, ränta och tillhörande försäkring',
      not_allowed: 'En bostad köpt från 2013\nOm du aldrig yrkade det före 2013',
    },
    es_donations: {
      title: 'Gåvor',
      allowed: 'Välgörenhetsorganisationer, stiftelser och universitet',
      not_allowed: 'Gåvor eller crowdfunding till en person',
    },
    es_party: {
      title: 'Partimedlemskap',
      allowed: 'Medlemsavgifter till ett politiskt parti',
      not_allowed: 'Fackavgifter',
    },
    es_regional: {
      title: 'Regionala skattereduktioner',
      allowed:
        'En skattereduktion i din region som du uppfyller villkoren för, som hyra för unga, förskola, skolböcker eller en födelse',
      not_allowed: 'Skattereduktioner i en annan region',
    },
    es_nursery: {
      title: 'Förskola',
      allowed: 'Inskrivning, närvaro och måltider på ett godkänt center',
      not_allowed: 'Det som kuponger eller ett bidrag betalat\nMånader med bara delvis närvaro',
    },
    it_work: {
      title: 'Skattereduktion arbete/pension',
      allowed: 'Alla med lön, pension eller företag, mindre när inkomsten växer',
    },
    it_wedge: {
      title: 'Extra skattereduktion, anställda',
      allowed: 'Anställda med en medelinkomst',
    },
    it_spouse: {
      title: 'Make eller maka',
      allowed: 'En make, maka eller registrerad partner med låg inkomst',
    },
    it_children: {
      title: 'Barn från 21 till 29 år',
      allowed: 'Barn med låg inkomst\nFör yngre barn betalar INPS familjebidraget i stället',
    },
    it_parents: {
      title: 'Föräldrar hemma',
      allowed: 'Föräldrar och far- och morföräldrar med låg inkomst som bor hos dig',
    },
    it_tenant: {
      title: 'Skattereduktion för hyresgäst',
      allowed:
        'Ett registrerat hyresavtal på ditt huvudsakliga boende\nBetalas ut även om du inte har någon skatt att betala',
    },
    it_medical: {
      title: 'Sjukvårdskostnader',
      allowed:
        'Besök, tester, tandläkare och läkemedel med ditt skatte-id på kvittot\nÄven familj du försörjer',
      not_allowed: 'Kost på ett vårdhem\nDet som hälsofonden på ditt arbete betalat tillbaka',
    },
    it_mortgage: {
      title: 'Bolåneränta',
      allowed:
        'Ränta och lånets notarieavgift för ditt huvudsakliga boende, din andel om ni lånat tillsammans\nEn bostad du flyttade in i inom ett år efter köpet',
      not_allowed: 'En andra bostad\nNotarieavgiften för köpet',
    },
    it_renovation: {
      title: 'Renovering, huvudbostad',
      allowed:
        'Hela kostnaden för arbetena: ange den igen under vart och ett av de tio åren\nBetalt med den särskilda överföringen (bonifico parlante)',
      not_allowed: 'Löpande underhåll av din egen lägenhet\nKontanter och kort',
    },
    it_renovation_other: {
      title: 'Renovering, andra bostäder',
      allowed: 'Hela kostnaden för arbetena: ange den igen under vart och ett av de tio åren',
      not_allowed: 'Löpande underhåll av din egen lägenhet\nKontanter och kort',
    },
    it_furniture: {
      title: 'Möbler och apparater',
      allowed:
        'Köpta till en bostad du renoverar: ange hela kostnaden igen under vart och ett av de tio åren',
      not_allowed: 'Utan en renovering\nKontanter\nStora hushållsapparater köpta från 2027',
    },
    it_furniture_old: {
      title: 'Möbler köpta före 2024',
      allowed:
        'Till en bostad du har renoverat: ange hela kostnaden igen under vart och ett av de tio åren\nUpp till 8 000 € för 2023, 10 000 € för 2022, 16 000 € för 2021 och 10 000 € dessförinnan',
      not_allowed: 'Utan en renovering\nKontanter',
    },
    it_school: {
      title: 'Skola',
      allowed: 'Avgifter, matsal, utflykter och skolbuss, från förskola till gymnasium',
      not_allowed: 'Förskola för små barn (crèche)\nBöcker och pappersvaror',
    },
    it_creche: {
      title: 'Crèche',
      allowed: 'Avgifter för barn under 3 år',
      not_allowed: 'Ett år då INPS betalar crèche-bonusen',
    },
    it_sport: {
      title: 'Barns idrott',
      allowed: 'Klubb, gym eller simhall för barn i åldern 5 till 18',
      not_allowed: 'Kläder och utrustning\nIdrott för vuxna',
    },
    it_university: {
      title: 'Universitet',
      allowed:
        'Avgifter för ett statligt universitet\nEtt privat, upp till det årliga beloppet för dess ämne',
      not_allowed: 'Hyra och böcker',
    },
    it_student_rent: {
      title: 'Studenthyra',
      allowed:
        'Ett hyresavtal för en student vid ett universitet över 100 km bort, i en annan provins',
      not_allowed: 'Depositionen, fastighetsavgifter och förmedlingsavgifter',
    },
    it_transport: {
      title: 'Kollektivtrafikkort',
      allowed: 'Månads- och årskort, även för familjen',
      not_allowed: 'Enkelbiljetter',
    },
    it_insurance: {
      title: 'Liv- och olycksfallsförsäkring',
      allowed: 'Skydd vid dödsfall eller varaktig invaliditet',
      not_allowed: 'Bilförsäkring\nSparförsäkringar',
    },
    it_vet: {
      title: 'Veterinär',
      allowed: 'Besök, operationer och läkemedel för dina husdjur',
      not_allowed: 'Djurmat',
    },
    it_carer: {
      title: 'Vårdare',
      allowed: 'Lön till någon som tar hand om en person som inte klarar sig själv, med läkarintyg',
      not_allowed: 'Barnomsorg och städning',
    },
    it_donations: {
      title: 'Gåvor',
      allowed: 'Registrerade välgörenhetsorganisationer (ETS), med kort eller överföring',
      not_allowed: 'Kontanter\nSamma gåva som i stället dras av från inkomsten',
    },
    it_volunteers: {
      title: 'Frivilligorganisationer',
      allowed: 'Registrerade frivilligorganisationer, med kort eller överföring',
      not_allowed: 'Kontanter',
    },
    it_aid: {
      title: 'Katastrof- och nödhjälp',
      allowed: 'Erkända organ och statliga insamlingar',
      not_allowed: 'Kontanter',
    },
    it_party: {
      title: 'Politiska partier',
      allowed: 'Registrerade partier, med kort eller överföring',
      not_allowed: 'Kontanter\nMedlemskap i ett fackförbund',
    },
    it_pension_fund: {
      title: 'Pensionsfond',
      allowed: 'Dina egna och din arbetsgivares inbetalningar till en pensionsfond',
      not_allowed: 'Det din arbetsgivare redan dragit från din lön',
    },
    it_contributions: {
      title: 'Sociala avgifter',
      allowed: 'INPS för egenföretagare, frivilliga inbetalningar och inköpta examensår',
      not_allowed: 'INPS som redan dragits från din lön',
    },
    it_domestic: {
      title: 'Hushållsanställda',
      allowed: 'Arbetsgivarens INPS-andel för en städare, barnflicka eller vårdare',
      not_allowed: 'Deras löner',
    },
    it_church: {
      title: 'Kyrkor',
      allowed: 'Gåvor till prästerskapets fonder i erkända kyrkor',
      not_allowed: 'Kollekter i kontanter',
    },
    pt_specific: {
      title: 'Särskilt avdrag',
      allowed: 'Alla med lön eller pension, eller dina avgifter när de är högre',
    },
    pt_subsistence: {
      title: 'Existensminimum',
      allowed: 'Inkomst kring minimilönen',
    },
    pt_jovem: {
      title: 'IRS Jovem',
      allowed: 'En del av din arbetsinkomst, efter vilket år du är inne på',
    },
    pt_children: {
      title: 'Barn',
      allowed: 'Varje barn upp till 25 år, mer för små',
    },
    pt_parents: {
      title: 'Föräldrar hemma',
      allowed: 'Föräldrar och far- och morföräldrar med minimipension som bor hos dig',
    },
    pt_disability: {
      title: 'Funktionsnedsättning',
      allowed: 'Du eller din familj, från 60%',
    },
    pt_general: {
      title: 'Vardagsutgifter',
      allowed: 'Mataffär, el, vatten, telefon, bränsle och kläder, med ditt NIF på fakturan',
      not_allowed: 'Fakturor utan ditt NIF\nInköp för ett företag',
    },
    pt_health: {
      title: 'Hälsa',
      allowed: 'Läkare, tandläkare, apotek och sjukförsäkring',
      not_allowed: 'Det en försäkringsgivare betalat tillbaka\nVaror med 23% moms utan recept',
    },
    pt_education: {
      title: 'Utbildning',
      allowed: 'Avgifter för förskola, skola och universitet, skolböcker och skolmåltider',
      not_allowed: 'Pappersvaror och datorer',
    },
    pt_student_rent: {
      title: 'Studenthyra',
      allowed: 'En student upp till 25 år, över 50 km från hemmet, med ett studenthyresavtal',
      not_allowed: 'Hyra som du också yrkar för din egen bostad',
    },
    pt_rent: {
      title: 'Hyra',
      allowed: 'Ett registrerat hyresavtal för bostaden du bor i',
      not_allowed:
        'En andra bostad\nDen del ett bidrag betalar\nÄven bolåneränta: bara det större av de två räknas',
    },
    pt_loan: {
      title: 'Bolåneränta',
      allowed: 'Ett lån för din bostad som tecknats före utgången av 2011',
      not_allowed: 'Amorteringar på själva lånet\nLån som tecknats sedan dess',
    },
    pt_invoice_vat: {
      title: 'Moms på fakturor',
      allowed:
        'Beloppet som e-Fatura visar för restauranger, verkstäder, frisörer, gym, veterinärer och kollektivtrafikkort',
      not_allowed: 'Själva priset\nFakturor utan ditt NIF',
    },
    pt_ppr: {
      title: 'Pensionssparande (PPR)',
      allowed: 'Dina egna inbetalningar till ett PPR',
      not_allowed: 'Inbetalningar efter att du gått i pension',
    },
    pt_care_home: {
      title: 'Vårdhem',
      allowed: 'Ett vårdhem, dagcenter eller hemhjälp för dig eller familj med låg inkomst',
      not_allowed: 'Sjukvårdsräkningar: de är hälsokostnader',
    },
    pt_alimony: {
      title: 'Underhåll för barn och make/maka',
      allowed: 'Betalningar som en domstol eller ett godkänt avtal bestämt',
      not_allowed: 'Ett barn som du också yrkar för',
    },
    pt_domestic: {
      title: 'Hushållsanställd',
      allowed: 'Lön som du deklarerar till Social Security',
      not_allowed: 'Lön som inte deklarerats',
    },
    pt_donations: {
      title: 'Gåvor',
      allowed: 'Pengar som getts till sociala och kulturella organ',
      not_allowed: 'Varor\nOrgan som inte nämns i lagen',
    },
    pt_disability_education: {
      title: 'Utbildning vid funktionsnedsättning',
      allowed: 'Skola och rehabilitering för dig eller ett barn, från 60%',
      not_allowed: 'Det ett bidrag betalat',
    },
    pt_union: {
      title: 'Fackavgifter',
      allowed: 'Medlemskap i ett fackförbund',
      not_allowed: 'Avgifter till ett yrkessamfund (professional order)',
    },
    pt_order: {
      title: 'Yrkessamfund (professional order)',
      allowed: 'Avgifter som ditt yrke kräver, när de höjer det fasta avdraget',
      not_allowed: 'Frivilliga föreningar',
    },
    pt_self_social: {
      title: 'Socialförsäkring för ditt företag',
      allowed: 'Dina egna avgifter, för den del som överstiger en tiondel av dina intäkter',
      not_allowed: 'Avgifter som dragits från din lön',
    },
    id_free: {
      title: 'Skattefritt belopp (PTKP)',
      allowed: 'Du, en make eller maka, och upp till tre anhöriga',
    },
    id_job: {
      title: 'Arbetskostnad',
      allowed: 'Alla med ett fast jobb (biaya jabatan)',
    },
    id_pension: {
      title: 'JHT och JP',
      allowed: 'Din egen andel av båda BPJS Ketenagakerjaan-avgifterna, på din BPA1',
      not_allowed: 'BPJS Kesehatan\nDin arbetsgivares andel',
    },
    id_own_pension: {
      title: 'Pension du betalar själv',
      allowed: 'Inbetalningar kopplade till din lön till en licensierad pensionsfond (DPLK)',
      not_allowed: 'Livförsäkring\nDet din BPA1 redan visar',
    },
    id_zakat: {
      title: 'Zakat',
      allowed:
        'Zakat på inkomst eller förmögenhet via BAZNAS eller en listad LAZ, med kvitto\nInte mer än din religion kräver',
      not_allowed:
        'Infak och sedekah\nZakat som getts direkt till människor, eller som redan finns på din BPA1',
    },
    id_religious: {
      title: 'Obligatoriska religiösa gåvor',
      allowed: 'Kristna, katolska, buddhistiska, hinduiska eller Khonghucu-organ på DJP:s lista',
      not_allowed: 'Frivilliga gåvor\nOrgan som inte finns på listan',
    },
    ph_pera: {
      title: 'PERA',
      allowed: 'Insättningar på PERA-intyget (Form 2337) som du använder i år',
      not_allowed: 'Pag-IBIG MP2\nVanliga fonder och försäkringar',
    },
    ph_bonus: {
      title: 'Trettonde månadslön och bonusar',
      allowed: 'Trettonde månadslön, bonusar och andra förmåner, upp till den skattefria gränsen',
      not_allowed: 'Din vanliga lön',
    },
    ph_contributions: {
      title: 'SSS, PhilHealth och Pag-IBIG',
      allowed: 'Dina egna obligatoriska avgifter, eller GSIS inom staten',
      not_allowed: 'MP2 och annat frivilligt sparande\nDin arbetsgivares andel',
    },
    ph_union: {
      title: 'Fackavgifter',
      allowed: 'Avgifter som dragits från din lön',
      not_allowed: 'Avgifter till yrkesorgan',
    },
    ph_small_benefits: {
      title: 'Mindre förmåner',
      allowed: 'Ris, uniform, sjukvård och liknande förmåner inom BIR:s gränser (de minimis)',
      not_allowed: 'Det som överstiger de gränserna',
    },
    ph_donations: {
      title: 'Gåvor',
      allowed: 'Ackrediterade välgörenhetsorganisationer, kyrkor och skolor, från ett företag',
      not_allowed: 'Gåvor till personer\nGrupper utan ackreditering',
    },
    ph_standard: {
      title: 'Standardavdrag',
      allowed: 'En fast andel av din försäljning, utan kvitton',
    },
    ph_flat_free: {
      title: 'Skattefri försäljning',
      allowed: 'Alla med satsen 8% utan lön',
    },
    pl_costs: {
      title: 'Kostnader för anställda',
      allowed: 'Alla med ett jobb\nMer när du bor i en annan stad',
    },
    pl_free_pay: {
      title: 'Skattefri lön',
      allowed:
        'Lön från ett jobb eller ett uppdragsavtal, upp till den årliga gränsen\nÄven vinst från ett företag, utom om du är under 26 år',
    },
    pl_child_relief: {
      title: 'Skattelättnad för barn',
      allowed:
        'Varje barn, mer från det tredje\nDen oanvända delen betalas ut, upp till dina avgifter',
    },
    pl_social: {
      title: 'Socialavgifter',
      allowed: 'Din egen andel, på din PIT-11',
      not_allowed: 'Din arbetsgivares andel\nSjukförsäkringsavgiften på 9%',
    },
    pl_own_social: {
      title: 'Socialförsäkring för ditt företag',
      allowed: 'ZUS-avgifter för dig själv',
      not_allowed: 'Avgifter för din personal: de är kostnader',
    },
    pl_own_health: {
      title: 'Sjukförsäkringsavgifter',
      allowed: 'Sjukförsäkringsdelen av dina egna ZUS-betalningar',
      not_allowed: 'Privat sjukförsäkring',
    },
    pl_author: {
      title: 'Upphovsmannens kostnader',
      allowed:
        'De femtio procenten i kostnader på din PIT-11, för skapande arbete\nEn gräns tillsammans med skattefri lön',
      not_allowed: 'Arbete utan överlåtelse av upphovsrätt',
    },
    pl_tickets: {
      title: 'Periodkort',
      allowed:
        'Personliga buss-, tåg- eller stadskort för arbetet, när de kostar mer än schablonbeloppet',
      not_allowed: 'Bränsle och enkelbiljetter',
    },
    pl_union: {
      title: 'Fackavgifter',
      allowed: 'Avgifter till ett fackförbund, betalda direkt eller från din lön',
      not_allowed: 'Avgifter till andra organ',
    },
    pl_ikze: {
      title: 'IKZE',
      allowed: 'Dina egna inbetalningar till ett IKZE-pensionskonto',
      not_allowed: 'IKE och PPK',
    },
    pl_internet: {
      title: 'Internet',
      allowed:
        'Internet hemma eller i mobilen enligt en räkning\nUnder två år i rad, en gång i livet',
      not_allowed: 'Routern och installationen',
    },
    pl_thermo: {
      title: 'Energiarbeten i hemmet',
      allowed:
        'Isolering, fönster, en värmepump eller solpaneler på ett hus du äger\n53 000 zł per person totalt, inte varje år',
      not_allowed: 'Gaspannor och luftkonditionering\nDet ett bidrag betalat',
    },
    pl_rehab: {
      title: 'Kostnader för funktionsnedsättning',
      allowed:
        'Terapi, rehabiliteringsvistelser och medicintekniska produkter\nBilanvändning, en ledsagare, en assistanshund och inkontinensprodukter: upp till 2 280 zł för varje',
      not_allowed: 'Hushållsapparater\nKostnader som betalats tillbaka',
    },
    pl_medicines: {
      title: 'Läkemedel vid funktionsnedsättning',
      allowed:
        'Läkemedel som en specialist rekommenderar: ange vad varje månad kostade över 100 zł',
      not_allowed: 'Läkemedel utan en specialists råd',
    },
    pl_mortgage: {
      title: 'Ränta på gammalt bostadslån',
      allowed: 'Ett lån taget 2002 till 2006',
      not_allowed:
        'Lån från 2007 och framåt\nAmorteringar på själva lånet\nDen del av ett lån som överstiger gränsen för det år din bostad blev färdig',
    },
    pl_donations: {
      title: 'Gåvor',
      allowed:
        'Överföringar till välgörenhetsorganisationer och församlingar\nGivet blod: 130 zł per liter, 260 zł från 2027',
      not_allowed: 'Kontanter och gåvor till personer',
    },
    pl_church_care: {
      title: 'Kyrkans hjälpverksamhet',
      allowed: 'Gåvor till en kyrkas vårdverksamhet, med en rapport om hur de använts',
      not_allowed: 'Gåvor till gudstjänst',
    },
    se_capital: {
      title: 'Ränta, utdelning och vinster',
      allowed: 'Bankränta, utdelning och vinster vid försäljning',
      not_allowed: 'Ett investeringssparkonto (ISK): bara dess årliga schablonintäkt räknas',
    },
    se_basic: {
      title: 'Grundavdrag',
      allowed: 'Alla med inkomst\nMer för äldre',
    },
    se_job: {
      title: 'Jobbskatteavdrag',
      allowed: 'Lön eller vinst från arbete',
    },
    se_pension_fee: {
      title: 'Skattereduktion pensionsavgift',
      allowed: 'Hela den allmänna pensionsavgiften du betalar',
    },
    se_earned: {
      title: 'Skattereduktion för arbetsinkomst',
      allowed: 'Inkomst över ett litet årligt belopp',
    },
    se_region: {
      title: 'Regional skattereduktion',
      allowed: 'Kommuner i norra Sverige och inlandet',
    },
    se_travel: {
      title: 'Resor till arbetet',
      allowed: 'Månadskort, eller din egen bil när den sparar två timmar om dagen',
      not_allowed: 'Dagar hemma\nParkering',
    },
    se_work_costs: {
      title: 'Övriga arbetskostnader',
      allowed: 'Verktyg, skyddskläder och licenser som ditt jobb kräver',
      not_allowed:
        'Vanliga kläder, ett skrivbord eller en telefon\nDet din arbetsgivare tillhandahåller',
    },
    se_away: {
      title: 'Arbete på annan ort',
      allowed:
        'Hyra på en arbetsort över 50 km bort, och måltider den första månaden\nEn hemresa i veckan',
      not_allowed: 'Besök av din familj',
    },
    se_business_trips: {
      title: 'Tjänsteresor',
      allowed: 'Din egen bil, och dagar borta över natten',
      not_allowed: 'Resor som din arbetsgivare betalat',
    },
    se_pension: {
      title: 'Pensionssparande',
      allowed: 'Din egen pensionsförsäkring eller ditt IPS-konto',
      not_allowed:
        'Sparande i en ISK\nMer än en andel av din företagsvinst, när en arbetsgivare betalar in till en pension åt dig',
    },
    se_support: {
      title: 'Understöd till tidigare make/maka',
      allowed: 'Regelbundet underhåll som är överenskommet eller bestämt av en domstol',
      not_allowed: 'Underhåll för barn',
    },
    se_interest: {
      title: 'Ränta på lån',
      allowed: 'Ett bolån, ett billån med säkerhet eller ett lån mot börsnoterade aktier',
      not_allowed: 'Lån utan säkerhet\nStudielån',
    },
    se_unemployment: {
      title: 'Arbetslöshetskassa',
      allowed: 'Avgiften till din a-kassa',
      not_allowed: 'Fackavgifter och inkomstförsäkring',
    },
    se_gifts: {
      title: 'Gåvor',
      allowed:
        'Pengar till en välgörenhetsorganisation som Skatteverket godkänt, minst 200 kr varje gång och 2 000 kr under året',
      not_allowed: 'Varor\nOrgan som inte är godkända',
    },
    se_rut: {
      title: 'Hushållsnära tjänster (RUT)',
      allowed: 'Arbetskostnad för städning, trädgårdsarbete, flytt och barnomsorg',
      not_allowed: 'Material och resor\nKontanter',
    },
    se_rot: {
      title: 'Reparationer i hemmet (ROT)',
      allowed: 'Arbetskostnad för reparationer och tillbyggnader av en bostad du äger',
      not_allowed: 'Material\nEn bostad du hyr',
    },
    se_solar: {
      title: 'Solceller',
      allowed: 'Arbetskostnad och material för solceller på en bostad du äger',
      not_allowed: 'En ny elcentral',
    },
    se_charger: {
      title: 'Batteri och laddpunkt',
      allowed: 'Arbetskostnad och material för ett batteri med solceller, eller en laddare för bil',
      not_allowed: 'Ett batteri utan solceller',
    },
    no_savings: {
      title: 'Mottagen ränta',
      allowed: 'Ränta på bankinsättningar, förifylld i din deklaration',
      not_allowed: 'Ränta du betalat',
    },
    no_dividends: {
      title: 'Utdelning och aktievinster',
      allowed: 'Utdelning och vinster, minus förluster och skärmningsavdraget (skjermingsfradrag)',
      not_allowed: 'Medel på ett aktiesparkonto som du inte tagit ut',
    },
    no_allowance: {
      title: 'Personfradrag',
      allowed: 'Alla som bor i Norge',
    },
    no_flat: {
      title: 'Minstefradrag',
      allowed: 'En andel av lön eller pension, i stället för verkliga arbetskostnader',
    },
    no_north: {
      title: 'Avdrag för norra Norge',
      allowed: 'Finnmark och Nord-Troms, med en lägre skattesats också',
    },
    no_young: {
      title: 'Arbetsavdrag för unga',
      allowed: 'Unga som lottats ut till försöket, mindre vid högre lön',
    },
    no_pension: {
      title: 'Skattereduktion för pension',
      allowed: 'En statlig ålderspension, mindre när den växer',
    },
    no_interest: {
      title: 'Ränta på lån',
      allowed:
        'Bolån, studielån, billån och konsumtionslån, och din andel av en bostadsrättsförenings lån',
      not_allowed: 'Amorteringar på själva lånet\nAvgifter för inkasso',
    },
    no_childcare: {
      title: 'Barnomsorg',
      allowed: 'Förskola, fritidshem eller en dagbarnvårdare',
      not_allowed: 'Måltider\nIdrotts- och lovläger',
    },
    no_ips: {
      title: 'Pensionssparande (IPS)',
      allowed: 'Dina egna inbetalningar till ett IPS-konto senast 31 december',
      not_allowed: 'Vanliga fond- och aktiekonton',
    },
    no_donations: {
      title: 'Gåvor',
      allowed: 'Pengar till en godkänd organisation, minst 500 kr till en av dem under året',
      not_allowed: 'Varor\nGåvor som organisationen inte rapporterat',
    },
    no_work_costs: {
      title: 'Faktiska arbetskostnader',
      allowed:
        'Verktyg, arbetskläder, ett hemmakontor eller flytt för ett jobb, när de överstiger minimiavdraget',
      not_allowed: 'Studier för en ny examen\nPendling, som har en egen rad',
    },
    no_union: {
      title: 'Fackavgifter',
      allowed: 'Avgifter till ett fackförbund med kollektivavtal',
      not_allowed: 'En andra gräns för ett andra fackförbund',
    },
    no_travel: {
      title: 'Resor till jobbet och hem',
      allowed:
        'Den kortaste vägen med vilket transportsätt som helst\nVägavgifter och färjor över 3 300 kr om året, när en bil sparar två timmar om dagen',
      not_allowed: 'Parkering\nMindre än 2,5 km åt vardera hållet',
    },
    no_lodging: {
      title: 'Boende borta för arbete',
      allowed: 'Hyra och el där du övernattar för arbete\nMåltider, bara där du inte kan laga mat',
      not_allowed: 'Det din arbetsgivare täcker\nMer än 24 månader på ett ställe',
    },
    no_work_pension: {
      title: 'Pension via ditt jobb',
      allowed: 'Din egen del, dragen från din lön',
      not_allowed: 'Det din arbetsgivare betalar',
    },
    no_bsu: {
      title: 'Bosparande (BSU)',
      allowed:
        'Insättningar senast 31 december, till och med året du fyller 33, upp till 300 000 kr totalt',
      not_allowed: 'Ett år då du äger en bostad\nRänta som kontot gett',
    },
    dk_savings: {
      title: 'Mottagen ränta',
      allowed: 'Ränta från banker och lån du gett',
      not_allowed: 'Utdelning, som har en egen rad',
    },
    dk_dividends: {
      title: 'Utdelning och aktievinster',
      allowed: 'Utdelning och vinster på aktier',
      not_allowed: 'Ett aktiesparekonto, som har en egen skatt',
    },
    dk_personal: {
      title: 'Personfradrag',
      allowed:
        'Alla; det du inte använder går till din make eller maka\nDet din make eller maka inte använder räknas inte här',
    },
    dk_employment: {
      title: 'Beskæftigelsesfradrag',
      allowed: 'Alla med arbete, beräknat från lön och pension',
    },
    dk_job: {
      title: 'Jobfradrag',
      allowed: 'Alla med arbete över ett årligt belopp',
    },
    dk_single_parent: {
      title: 'Avdrag för ensamstående förälder',
      allowed: 'Ensamstående föräldrar med arbete',
    },
    dk_senior: {
      title: 'Seniorfradrag',
      allowed: 'Personer med arbete under de sista åren före pensionsåldern',
    },
    dk_pension_extra: {
      title: 'Extra pensionsavdrag',
      allowed: 'En andel av det du och ditt jobb betalar in till pensioner',
    },
    dk_commute_extra: {
      title: 'Extra pendlingsavdrag',
      allowed: 'Lägre inkomster, utöver pendlingsavdraget',
    },
    dk_interest_relief: {
      title: 'Ränteavdrag',
      allowed: 'Nettoränta du betalar, upp till en årlig gräns',
    },
    dk_green: {
      title: 'Grøn check',
      allowed: 'Barn, upp till två, och pensionärer, med lägre inkomster',
    },
    dk_pension: {
      title: 'Privat pension (ratepension)',
      allowed: 'Dina egna inbetalningar till en ratepension',
      not_allowed:
        'Aldersopsparing\nDet din lön redan betalat in: en ratepension där använder samma gräns',
    },
    dk_interest: {
      title: 'Ränta på lån',
      allowed: 'Bolån, banklån, kortlån och studielån',
      not_allowed: 'Amorteringar på själva lånet\nRänta på skatteskuld',
    },
    dk_commuting: {
      title: 'Pendling',
      allowed:
        'Varje dag på jobbet, över 24 km tur och retur, med vilket transportsätt som helst\nÖver 120 km om dagen anger du hälften av kilometerna\nI en ytterkommun räknas alla, med 3,51 kr (2,70 kr från 2027)',
      not_allowed: 'Dagar hemma eller sjuk\nEn tjänstebil',
    },
    dk_union: {
      title: 'Fackavgifter',
      allowed: 'Normala avgifter som ditt fackförbund rapporterat',
      not_allowed: 'Den del som går till en a-kasse',
    },
    dk_akasse: {
      title: 'Arbetslöshetsförsäkring',
      allowed: 'A-kasse, efterløn och fleksydelse',
      not_allowed: 'Fackavgifter',
    },
    dk_services: {
      title: 'Hjälp i hemmet',
      allowed:
        'Arbetskostnad för städning, barnomsorg hemma eller trädgårdsarbete, betalt digitalt',
      not_allowed: 'Material\nKontanter',
    },
    dk_renovation: {
      title: 'Grön renovering',
      allowed:
        'Arbetskostnad för isolering, fönster eller en värmepump, av ett momsregistrerat företag',
      not_allowed: 'Material och nybyggnad\nArbete med ett offentligt bidrag',
    },
    dk_exercise: {
      title: 'Motion och musiklektioner',
      allowed: 'Ett kommersiellt gym, yoga eller musiklektioner, om du är 30 år eller äldre',
      not_allowed: 'Idrottsklubbar\nSubventionerade kvällskurser',
    },
    dk_work_costs: {
      title: 'Övriga arbetskostnader',
      allowed: 'Kurser som håller dina kunskaper uppdaterade och facklitteratur',
      not_allowed: 'Vanliga kläder och mat\nVidareutbildning',
    },
    dk_travel: {
      title: 'Tjänsteresor och dubbelt boende',
      allowed: 'Måltider och logi på en tillfällig arbetsplats, i 24 timmar eller längre',
      not_allowed: 'Dagsresor\nDet din arbetsgivare täcker',
    },
    dk_child_support: {
      title: 'Underhåll för barn',
      allowed:
        'Betalningar enligt ett skriftligt avtal, för den del som överstiger det månatliga beloppet',
      not_allowed: 'Ett barn som är folkbokfört hos dig',
    },
    dk_spouse_support: {
      title: 'Understöd till tidigare make/maka',
      allowed: 'Betalningar efter en separation eller skilsmässa',
      not_allowed: 'Betalningar medan ni bor ihop',
    },
    dk_charity: {
      title: 'Gåvor',
      allowed: 'Godkända välgörenhetsorganisationer och trossamfund som har ditt CPR-nummer',
      not_allowed: 'Medlemsavgifter\nInköp',
    },
    tr_contributions: {
      title: 'Socialförsäkring',
      allowed: 'Alla med lön, efter ett årligt tak',
    },
    tr_minimum_wage: {
      title: 'Undantag för minimilön',
      allowed: 'Skatten på minimilönen, för alla med lön',
    },
    tr_disability: {
      title: 'Avdrag för funktionsnedsättning',
      allowed:
        'Efter grad, för dig eller någon du försörjer\nÄven för ett fritt yrke, men inte för en handlare med fullständig bokföring',
    },
    tr_rent_free: {
      title: 'Skattefri hyra',
      allowed:
        'Hyra från bostäder du hyr ut, ett belopp om året för alla: upp till det beloppet deklarerar du den inte\nInte för en butik eller ett kontor',
    },
    tr_rent_costs: {
      title: 'Schablonkostnader för hyra',
      allowed: 'En fast andel av hyran, utan kvitton',
    },
    tr_insurance: {
      title: 'Hälso- och personförsäkring',
      allowed:
        'Sjuk-, olycksfalls-, livs- eller invaliditetsskydd för dig, din make eller maka och dina barn',
      not_allowed: 'Privat pension (BES)\nSkydd för nästa år',
    },
    tr_life: {
      title: 'Livförsäkring med sparande',
      allowed: 'Premier för dig, din make eller maka och dina barn',
      not_allowed: 'Privat pension (BES)',
    },
    tr_union: {
      title: 'Fackavgifter',
      allowed: 'Avgifter på din lönespecifikation eller ett kvitto från facket',
      not_allowed: 'Avgifter till andra föreningar',
    },
    tr_education: {
      title: 'Utbildning',
      allowed:
        'Privatskola, förskola, kurser, böcker och skolbuss, med faktura\nFör dig, din make eller maka och barn under 18 år (25 om de studerar)',
      not_allowed: 'Avgifter för statliga universitet och stiftelseuniversitet\nSkolor utomlands',
    },
    tr_health: {
      title: 'Hälsa',
      allowed:
        'Undersökningar, tester, operationer, läkemedel, glasögon och linser, med faktura\nFör dig, din make eller maka och barn under 18 år (25 om de studerar)',
      not_allowed: 'Behandling utomlands',
    },
    tr_donations: {
      title: 'Gåvor',
      allowed: 'Offentliga organ, föreningar för allmännyttan och stiftelser med skattebefrielse',
      not_allowed: 'Andra föreningar\nGåvor till personer',
    },
    tr_donations_full: {
      title: 'Gåvor utan gräns',
      allowed:
        'Penninggåvor till Kızılay, Yeşilay eller Darülaceze\nOffentliga skolor, sjukhus och AFAD-insamlingar',
      not_allowed: 'Privata skolor och kliniker\nPrivata insamlingar',
    },
    tr_bagkur: {
      title: 'Bağ-Kur',
      allowed: 'Premier du betalat under året för dig själv',
      not_allowed: 'Premier som fortfarande återstår att betala',
    },
    tr_export: {
      title: 'Tjänster för kunder utomlands',
      allowed:
        'Vinst från mjukvaru-, design-, teknik- eller dataarbete för en kund utomlands, förd till Türkiye i tid',
      not_allowed: 'Tjänster som används i Türkiye',
    },
    ua_rent: {
      title: 'Mottagen hyra',
      allowed: 'Hyra för en bostad eller en annan byggnad, beskattad med 5%',
      not_allowed:
        'Mark, beskattad med 18%: ange den under övriga inkomster\nHyra från ett företag eller en enskild näringsidkare, som redan tar skatten',
    },
    ua_rent_before: {
      title: 'Hyra före 23 oktober 2026',
      allowed: 'Hyra för fastighet som mottagits medan den gamla satsen gällde',
      not_allowed: 'Hyra som mottagits sedan dess',
    },
    ua_benefit: {
      title: 'Social skattefördel (ПСП)',
      allowed: 'Det din arbetsgivare lämnade obeskattat varje månad, på ditt inkomstintyg',
      not_allowed: 'Två arbetsgivare samtidigt',
    },
    ua_education: {
      title: 'Utbildning',
      allowed:
        'Avgifter för en ukrainsk förskola, skola, musik- eller idrottsskola, yrkesskola eller ett universitet\nFör dig, din make eller maka, föräldrar, barn eller ett barn i din vård',
      not_allowed: 'Skolor utomlands\nStudentbostäder',
    },
    ua_mortgage: {
      title: 'Bolåneränta',
      allowed:
        'Ränta på lånet för ditt huvudsakliga boende; över 100 m² bara den del som motsvarar 100 m²',
      not_allowed: 'Amorteringar på själva lånet\nEn andra bostad\nEfter det tionde året',
    },
    ua_life: {
      title: 'Livförsäkring och pension',
      allowed:
        'Din egen livförsäkring på fem år eller längre, en pensionsfond eller en pensionsinsättning',
      not_allowed: 'Sjuk-, bil- eller reseförsäkring\nMånader utan skydd: gränsen går per månad',
    },
    ua_life_family: {
      title: 'Familjens livförsäkring och pension',
      allowed:
        'Försäkringar och pensionsinbetalningar för en make eller maka, föräldrar eller barn',
      not_allowed: 'Sjuk-, bil- eller reseförsäkring\nMånader utan skydd: gränsen går per månad',
    },
    ua_rent_home: {
      title: 'Hyra',
      allowed: 'Bostaden du hyr, enligt ett ordentligt avtal',
      not_allowed: 'När staten betalar dig för boende',
    },
    ua_housing: {
      title: 'Prisvärt boende',
      allowed: 'Kostnader för en bostad inom ett statligt program för prisvärt boende',
      not_allowed: 'єОселя, där bara räntan räknas\nEtt vanligt bostadsköp',
    },
    ua_fertility: {
      title: 'Fertilitetsbehandling',
      allowed: 'Assisterad befruktning, med kvitton i ditt namn',
      not_allowed: 'Läkemedel och annan behandling',
    },
    ua_adoption: {
      title: 'Adoption',
      allowed: 'Statliga tjänster och avgifter för en adoption',
      not_allowed: 'Andra kostnader',
    },
    ua_vehicle: {
      title: 'Ombyggnad av fordon',
      allowed: 'Din egen bil ombyggd till gas eller biobränsle',
      not_allowed: 'Elektrisk ombyggnad\nKöp eller reparation av en bil',
    },
    ua_donations: {
      title: 'Gåvor',
      allowed: 'Pengar eller varor till ett organ i registret över ideella organisationer',
      not_allowed: 'Volontärers privata kort\nUNITED24 och Nationalbankens konton',
    },
    br_flat: {
      title: 'Fast rabatt',
      allowed: 'Alla, i stället för alla andra yrkanden',
    },
    br_dependants: {
      title: 'Anhöriga',
      allowed: 'Varje person du försörjer, i den fullständiga modellen',
    },
    br_senior: {
      title: 'Pension från 65 år',
      allowed: 'En del av varje pension från månaden du fyller 65',
    },
    br_reduction: {
      title: 'Avdrag för lägre inkomster',
      allowed: 'Lägre inkomster, och under en årlig gräns hela skatten',
    },
    br_inss: {
      title: 'INSS',
      allowed: 'Socialförsäkring som dragits från din lön, eller som du betalat själv',
      not_allowed: 'INSS på den trettonde lönen\nINSS för en hushållsanställd',
    },
    br_health: {
      title: 'Hälsa',
      allowed:
        'Läkare, tandläkare, psykologer, sjukhus, tester och sjukvårdsplaner, för dig och dina anhöriga',
      not_allowed: 'Läkemedel och vacciner utanför en sjukhusräkning\nDet en plan betalat tillbaka',
    },
    br_education: {
      title: 'Utbildning',
      allowed:
        'Avgifter för skola, universitet, teknisk utbildning och forskarutbildning, för dig och dina anhöriga',
      not_allowed:
        'Språk-, musik- och idrottskurser\nBöcker, uniformer och förberedande kurser inför prov',
    },
    br_pension: {
      title: 'Privat pension (PGBL)',
      allowed:
        'Inbetalningar till en PGBL eller din egen andel av en plan via jobbet\nBara om du också betalar till INSS eller ett system för statligt anställda, eller får dess pension',
      not_allowed: 'VGBL\nDin arbetsgivares andel',
    },
    br_alimony: {
      title: 'Underhåll',
      allowed: 'Pengar som en domstol, eller en offentlig handling, bestämt',
      not_allowed: 'Frivilliga betalningar\nEtt barn som du också yrkar som anhörig',
    },
    br_funds: {
      title: 'Barn-, äldre- och kulturfonder',
      allowed: 'Officiella fonder för barn och äldre\nGodkända kultur- och återvinningsprojekt',
      not_allowed:
        'Gåvor direkt till en välgörenhetsorganisation\nPolitiska partier\nRouanet-projekt enligt artikel 26, som räknas delvis',
    },
    br_sport: {
      title: 'Idrottsprojekt',
      allowed: 'Projekt som godkänts av idrottsministeriet',
      not_allowed: 'Klubbmedlemskap',
    },
    mx_exempt: {
      title: 'Skattefri lön',
      allowed: 'Den skattefria delen av din julbonus, semesterpremie, vinstandel och övertid',
      not_allowed: 'Din vanliga lön',
    },
    mx_blind: {
      title: 'Fast 35% av hyran',
      allowed: 'Alla som inte yrkar faktiska kostnader',
    },
    mx_dividends: {
      title: 'Utdelning',
      allowed:
        'Utdelning från mexikanska företag\nYtterligare 10% innehålls slutgiltigt: ta inte med den',
      not_allowed: 'Vinsten på börsnoterade aktier, som beskattas separat',
    },
    mx_predial: {
      title: 'Fastighetsskatt',
      allowed: 'Predial för fastigheten du hyr ut',
      not_allowed: 'Andra kostnader: de fasta 35% täcker dem',
    },
    mx_medical: {
      title: 'Sjukvårdskostnader',
      allowed:
        'Läkare, tandläkare, psykologer, nutritionister, sjukhus och tester, med en CFDI\nFör dig, din make eller maka, föräldrar, barn eller barnbarn',
      not_allowed: 'Läkemedel från ett apotek\nDet en försäkringsgivare betalat',
    },
    mx_glasses: {
      title: 'Glasögon',
      allowed: 'Glasögon med styrka, med glasen beskrivna på CFDI',
      not_allowed: 'Solglasögon',
    },
    mx_insurance: {
      title: 'Sjukförsäkring',
      allowed:
        'Premier för sjukvårdsskydd för dig, din make eller maka, föräldrar, barn eller barnbarn',
      not_allowed: 'Liv- och bilförsäkring',
    },
    mx_mortgage: {
      title: 'Bolåneränta',
      allowed: 'Den reala räntan på din långivares årsbesked',
      not_allowed:
        'Amorteringar och nominell ränta\nEn bostad du hyr ut\nDen del av ett lån som överstiger 750 000 UDIS, cirka 6,5 miljoner $',
    },
    mx_bus: {
      title: 'Skolbuss',
      allowed: 'En buss som ditt barns eller barnbarns skola kräver att alla elever betalar för',
      not_allowed: 'Valfri transport och bensin',
    },
    mx_funeral: {
      title: 'Begravning',
      allowed:
        'Begravningen av din make eller maka, en förälder, far- eller morförälder, ett barn eller barnbarn',
      not_allowed: 'Planer som betalats i förväg',
    },
    mx_donations: {
      title: 'Gåvor',
      allowed:
        'Organ på SATs lista (donatarias autorizadas)\nGränsen följer förra årets inkomst; årets inkomst står här i dess ställe',
      not_allowed: 'Gåvor till personer',
    },
    mx_tuition: {
      title: 'Privatskola',
      allowed:
        'Månadsavgifter från preescolar till bachillerato, på en skola med RVOE\nFör ett barn som bytte nivå under året: den högre gränsen',
      not_allowed: 'Inskrivning, böcker och uniformer\nUniversitet',
    },
    mx_retirement: {
      title: 'Pensionssparande',
      allowed: 'Frivilligt långsiktigt sparande i din Afore, eller en personlig pensionsplan',
      not_allowed: 'Din arbetsgivares inbetalningar\nSparande du kan ta ut före 65',
    },
    mx_savings: {
      title: 'Särskilda sparkonton',
      allowed: 'Konton, försäkringar eller fonder enligt artikel 185',
      not_allowed: 'Vanligt sparande',
    },
    mx_disability: {
      title: 'Kostnader för funktionsnedsättning',
      allowed: 'Behandling, omvårdnad och hjälpmedel, med ett intyg på 50% eller mer',
      not_allowed: 'Fakturor som inte anger funktionsnedsättningen',
    },
    in_standard: {
      title: 'Standardavdrag',
      allowed: 'Alla med lön eller pension',
    },
    in_repairs: {
      title: 'Trettio procent av hyran',
      allowed: 'Alla som hyr ut en bostad, för reparationer och försäkring',
    },
    in_disability: {
      title: 'Funktionsnedsättning',
      allowed: 'Du själv, med ett intyg',
    },
    in_dependant_care: {
      title: 'Vård av funktionsnedsatt släkting',
      allowed:
        'Behandling, omvårdnad, träning och rehabilitering som du betalat\nEn godkänd försäkring för släktingen',
      not_allowed: 'En släkting utan intyg, eller som yrkar avdraget själv',
    },
    in_first_home_loan: {
      title: 'Extra ränta på en första bostad',
      allowed:
        'Ränta över gränsen för ett bolån, på ett lån som godkänts från april 2019 till mars 2022\nDin första bostad, med ett värde för stämpelskatt på upp till 45 lakh ₹',
      not_allowed: 'Lån som godkänts senare',
    },
    in_vehicle_loan: {
      title: 'Lån till ett elfordon',
      allowed: 'Ränta på ett lån som godkänts från april 2019 till mars 2023',
      not_allowed: 'Amorteringar på själva lånet\nLån som godkänts senare',
    },
    in_rebate: {
      title: 'Skatterabatt',
      allowed: 'Lägre inkomster: ingen skatt under en årlig gräns, som är högre i det nya systemet',
    },
    in_savings: {
      title: 'Sparande och försäkring (80C)',
      allowed:
        'EPF, PPF, ELSS, NSC, Sukanya och ett 5-årigt skattesparande\nLivförsäkring, undervisning för två barn, amortering på bolån',
      not_allowed: 'Din arbetsgivares EPF-andel\nLivförsäkring för dina föräldrar',
    },
    in_rent: {
      title: 'Hyra',
      allowed:
        'Bostaden du hyr och bor i, med hyreskvitton\nHyra som betalats till en förälder som äger bostaden',
      not_allowed:
        'En bostad du äger, eller som din make eller maka eller ditt barn äger där du bor\nHyresvärdens PAN saknas för hyra över 1 lakh ₹',
    },
    in_health: {
      title: 'Sjukförsäkring',
      allowed:
        'Premier för dig, din make eller maka och dina barn, inte kontant\nHälsokontroller, upp till 5 000 ₹\nSjukvårdskostnader för alla som är 60 år eller äldre utan försäkring',
      not_allowed: 'Skydd som din arbetsgivare betalar\nSvärföräldrar, bröder och systrar',
    },
    in_health_parents: {
      title: 'Sjukförsäkring för föräldrar',
      allowed:
        'Premier för dina föräldrar, inte kontant\nSjukvårdskostnader för en förälder på 60 år eller äldre utan försäkring',
      not_allowed: 'Svärföräldrar',
    },
    in_home_loan: {
      title: 'Ränta på bolån',
      allowed: 'Ränta på bostaden du bor i, när den är färdig',
      not_allowed:
        'Amorteringar på själva lånet: de är sparande (80C)\nMer än 30 000 ₹ för reparationer, eller för en bostad som blev färdig över fem år efter lånet',
    },
    in_municipal_tax: {
      title: 'Kommunal skatt',
      allowed: 'Fastighetsskatt du betalat under året på bostaden du hyr ut',
      not_allowed: 'Föreningsavgifter och reparationer: de trettio procenten täcker dem',
    },
    in_let_interest: {
      title: 'Låneränta på uthyrd bostad',
      allowed: 'Ränta på lånet för bostaden du hyr ut',
      not_allowed: 'Amorteringar på själva lånet',
    },
    in_nps: {
      title: 'Extra NPS',
      allowed: 'Dina egna insättningar i NPS, utöver 80C',
      not_allowed: 'Rupier som redan räknats under 80C\nDin arbetsgivares andel',
    },
    in_nps_employer: {
      title: 'Arbetsgivarens NPS',
      allowed: 'Det din arbetsgivare betalar in till din NPS, i båda systemen',
      not_allowed: 'Dina egna insättningar',
    },
    in_education_loan: {
      title: 'Ränta på studielån',
      allowed: 'Ränta på ett banklån för studier efter klass 12\nUnder upp till åtta år',
      not_allowed: 'Amorteringar på själva lånet\nLån från familj',
    },
    in_deposit_interest: {
      title: 'Ränta på insättningar',
      allowed:
        'Ränta på sparkonto, som redan finns i dina andra inkomster\nFrån 60 år, all ränta på insättningar',
      not_allowed: 'Fasta insättningar före 60 år\nObligationer',
    },
    in_illness: {
      title: 'Allvarlig sjukdom',
      allowed:
        'Cancer, njursvikt och andra listade sjukdomar, med en specialists recept\nDin eller en anhörigs, en förälder inräknad',
      not_allowed: 'Vanlig sjukdom\nDet försäkringen betalat',
    },
    in_donations: {
      title: 'Gåvor',
      allowed: 'Godkända välgörenhetsorganisationer, via bank, med Form 114',
      not_allowed: 'Kontanter över 2 000 ₹\nVaror och mat',
    },
    in_donations_full: {
      title: 'Gåvor till nationella fonder',
      allowed: 'PM CARES, premiärministerns och chefsministrarnas nödfonder',
      not_allowed: 'Kontanter över 2 000 ₹',
    },
    in_professional_tax: {
      title: 'Yrkesskatt (professional tax)',
      allowed: 'Delstatsskatt som dragits från din lön',
      not_allowed: 'Inkomstskatt och EPF',
    },
    in_child_allowance: {
      title: 'Tillägg för barn',
      allowed:
        'Tillägg som din arbetsgivare betalar för två barn: upp till 3 000 ₹ i månaden var för skola, 9 000 ₹ för internat',
      not_allowed: 'Skolavgifter utan tillägg',
    },
    cn_basic: {
      title: 'Grundavdrag',
      allowed: 'Alla, för hela året',
    },
    cn_children: {
      title: 'Barn',
      allowed: 'Varje barn från födseln till slutet av heltidsstudierna, per månad',
    },
    cn_elders: {
      title: 'Föräldrar, 60 år eller äldre',
      allowed: 'Ett belopp för båda föräldrarna, som delas med syskon',
    },
    cn_rent: {
      title: 'Hyra',
      allowed: 'Ett fast belopp efter stad, oavsett hyran',
    },
    cn_loan: {
      title: 'Lån för första bostaden',
      allowed: 'Ett fast belopp i månaden, oavsett räntan',
    },
    cn_study: {
      title: 'Vidare studier',
      allowed:
        'En högskoleutbildning i Kina, per månad\nEtt certifikat på den officiella listan, en gång',
    },
    cn_bonus: {
      title: 'Bonus vid årets slut',
      allowed:
        'Bonusen som betalas en gång om året (全年一次性奖金), beskattas separat när det blir billigare',
      not_allowed: 'Månads- och kvartalsbonusar: de är lön',
    },
    cn_contributions: {
      title: 'Socialförsäkring och bostadsfond',
      allowed:
        'Din egen andel av pension, sjukvård, arbetslöshet och bostadsfond\nSatserna skiljer sig mellan städer: ta beloppet från din lönespecifikation',
      not_allowed: 'Din arbetsgivares andel',
    },
    cn_pension: {
      title: 'Personlig pension',
      allowed: 'Inbetalt till ditt 个人养老金-konto i år',
      not_allowed: 'Andra pensionsprodukter',
    },
    cn_illness: {
      title: 'Allvarlig sjukdom',
      allowed:
        'Kostnader inom den allmänna försäkringens lista som du betalat själv\nFör dig, din make eller maka eller barn under 18, en person i taget',
      not_allowed: 'Poster utanför listan\nDina föräldrars räkningar',
    },
    cn_health_insurance: {
      title: 'Skattegynnad sjukförsäkring',
      allowed: 'En försäkring med en skattekod (税优识别码)',
      not_allowed: 'All annan sjukförsäkring',
    },
    cn_annuity: {
      title: 'Tjänstepension',
      allowed:
        'Din egen andel av en företags- eller yrkesbaserad livränta, på lön upp till tre genomsnittslöner i din stad',
      not_allowed: 'Din arbetsgivares andel',
    },
    cn_donations: {
      title: 'Gåvor',
      allowed: 'Via en kvalificerad välgörenhetsorganisation eller ett statligt kontor, med kvitto',
      not_allowed: 'Gåvor direkt till en person',
    },
    nz_earner: {
      title: 'Independent earner credit',
      allowed: 'En medelinkomst, utan familjekrediter eller en förmån',
    },
    nz_donations: {
      title: 'Gåvor',
      allowed:
        'Skolor, förskolor, kyrkor och godkända välgörenhetsorganisationer, 5 $ eller mer var\nBetalas ut även om du inte har någon skatt att betala',
      not_allowed: 'Skol- och kursavgifter, lotter och varor\nGåvor via din lön',
    },
    nz_family_boost: {
      title: 'FamilyBoost',
      allowed:
        'Avgifter för ett licensierat förskolecenter (early childhood centre), yrkas varje kvartal',
      not_allowed: 'Avgifter som Childcare Subsidy betalar\nGåvor till centret',
    },
    nz_income_protection: {
      title: 'Inkomstskydd',
      allowed: 'Skydd vars utbetalning beskattas',
      not_allowed: 'Livförsäkring',
    },
    nz_tax_agent: {
      title: 'Skatteombud',
      allowed: 'En avgift för att upprätta din deklaration\nRänta du betalat till Inland Revenue',
      not_allowed: 'Böter',
    },
    nz_investment_costs: {
      title: 'Investeringskostnader',
      allowed: 'Ränta på ett lån för aktier\nProvision på ränta eller utdelning',
      not_allowed: 'Bankavgifter och bolåneränta',
    },
    nz_imputation: {
      title: 'Imputation credits',
      allowed:
        'Credits på nyzeeländsk utdelning, även i dina andra inkomster\nBetalas aldrig ut: det som blir över går vidare till nästa år',
      not_allowed: 'Utländsk utdelning',
    },
    jp_disaster: {
      title: 'Efterarbete efter katastrof',
      allowed:
        'Bortforsling av spillror och reparationer efter storm, jordbävning eller snö, inom ett år',
      not_allowed: 'Det försäkringen betalat',
    },
    th_gpf: {
      title: 'Statlig pensionsfond (GPF)',
      allowed: 'Dina egna avgifter som statligt anställd (กบข.)',
      not_allowed: 'Statens avgifter',
    },
    th_spouse_life: {
      title: 'Livförsäkring för make/maka',
      allowed:
        'En försäkring på tio år eller längre för en make eller maka utan inkomst, gift hela året',
      not_allowed: 'En make eller maka som har inkomst: de yrkar det själva',
    },
    de_spouse_work: {
      title: 'Din make/makas arbetskostnader',
      allowed:
        'Pendling, dagar hemma, utrustning och kurser för den andra personen på din deklaration',
      not_allowed: 'Dina egna kostnader, som har egna rader',
    },
    de_riester: {
      title: 'Riester-avtal',
      allowed:
        'Dina egna inbetalningar, utan de statliga tilläggen\nEtt avtal från före 2027: nyare har andra gränser, som inte räknas ut här',
      not_allowed: 'Ett avtal utan certifikat\nGrundpensionen (Rürup)',
    },
    pl_internet_last: {
      title: 'Internet, andra året',
      allowed: 'Internet hemma eller i mobilen enligt en räkning, om du först yrkade det för 2026',
      not_allowed: 'Ett första yrkande: lättnaden har upphört\nRoutern och installationen',
    },
    fr_spouse_costs: {
      title: 'Din make/makas arbetskostnader',
      allowed:
        'Pendling, enligt den officiella skalan\nMåltider borta från hemmet, arbetskläder och kurser',
      not_allowed: 'Mer än 40 km åt vardera hållet utan skäl\nDet arbetsgivaren betalat tillbaka',
    },
    mx_subsidy: {
      title: 'Anställningsbidrag',
      allowed: 'De månader då dina lönespecifikationer visar ett, vid låg lön',
      not_allowed: 'Månader med högre lön',
    },
    mx_business_income: {
      title: 'Företagsinkomst',
      allowed: 'Arvoden och försäljning med en CFDI',
      not_allowed: 'Inkomst enligt RESICO, som har en egen deklaration',
    },
    ph_donations_full: {
      title: 'Gåvor som räknas fullt ut',
      allowed:
        'Statens prioriterade projekt\nAckrediterade icke-statliga organisationer vars intyg säger det',
      not_allowed: 'Andra gåvor till ackrediterade välgörenhetsorganisationer',
    },
    es_disabled_family: {
      title: 'Funktionsnedsättning i familjen',
      allowed:
        'Varje barn eller förälder till dig med ett intyg, medan du arbetar eller får en ersättning\nHälften var för barn som båda föräldrarna yrkar för\nBetalas ut även om du inte har någon skatt att betala',
    },
    us_scholarship: {
      title: 'Gåvor till skolstipendier',
      allowed: 'Kontantgåvor till en stipendiegrupp på din delstats lista',
      not_allowed:
        'Gåvor i en delstat som inte har anslutit sig\nSamma gåva som yrkas som en donation\nDet en skattereduktion från delstaten redan ger tillbaka',
    },
    id_borne: {
      title: 'Skatt som staten betalar',
      allowed:
        'Lön upp till 10 miljoner Rp i månaden i de branscher den omfattar\nDin arbetsgivare lägger till den på din lön',
    },
    kr_insurance_disabled: {
      title: 'Försäkring vid funktionsnedsättning',
      allowed: 'En försäkring bara för personer med funktionsnedsättning, för dig eller en anhörig',
      not_allowed: 'Samma premie som räknats ovan',
    },
    kr_religious: {
      title: 'Religiösa gåvor',
      allowed: 'Kyrkor, tempel och andra religiösa organ',
      not_allowed: 'Offergåvor utan kvitto',
    },
    se_rental_income: {
      title: 'Uthyrning',
      allowed:
        'Hyra för ditt eget hus eller din fritidsbostad: 40 000 kr och en femtedel av hyran förblir skattefria',
      not_allowed: 'En bostadsrätt, där månadsavgiften räknas i stället för femtedelen',
    },
    ie_widowed_parent: {
      title: 'Skattereduktion, änka/änkling',
      allowed:
        'En förälder med ett barn hemma, under de fem åren efter att en make eller maka dött',
    },
    it_pay_bonus: {
      title: 'Bonusar för lägre lön',
      allowed:
        'Anställda som inte fick dessa bonusar i sin lön\nUtbetalas även när du inte har någon skatt att betala',
    },
    de_alimony: {
      title: 'Understöd till tidigare make/maka',
      allowed:
        'Underhåll, med deras samtycke på Anlage U\nDeras sjukförsäkring kommer ovanpå, den räknas inte här',
      not_allowed: 'Underhåll för barn',
    },
    it_alimony: {
      title: 'Understöd till tidigare make/maka',
      allowed: 'Regelbundna betalningar som en domstol bestämt',
      not_allowed: 'Underhåll för barn\nEtt engångsbelopp',
    },
    it_disabled_care: {
      title: 'Vård vid funktionsnedsättning',
      allowed:
        'Sjuksköterskor, terapeuter, vårdpersonal, husläkare och läkemedel, för dig eller nära familj',
      not_allowed: 'Specialister och operationer: de är sjukvårdskostnader',
    },
    it_music: {
      title: 'Barns musik',
      allowed: 'Konservatorier, körer, orkestrar och registrerade musikskolor, från 5 till 18 år',
      not_allowed: 'Privatlektioner\nEn inkomst över 36 000 €',
    },
    it_agent: {
      title: 'Fastighetsmäklare',
      allowed: 'Arvodet för köpet av ditt huvudsakliga boende',
      not_allowed: 'En bostad du hyr ut eller en andra bostad',
    },
    it_funeral: {
      title: 'Begravning',
      allowed: 'Vilken persons begravning som helst, upp till gränsen för var och en',
      not_allowed: 'En grav som köpts i förväg',
    },
    it_aids: {
      title: 'Hjälpmedel vid funktionsnedsättning',
      allowed: 'Rullstolar, hissar, och telefoner eller datorer som hjälper',
      not_allowed: 'Byggnadsarbeten som också yrkas som renovering',
    },
    ca_caregiver: {
      title: 'Caregiver amount',
      allowed: 'Ett barn med funktionsnedsättning, eller en vuxen släkting som är beroende av dig',
    },
    any_business_income: {
      title: 'Företagsinkomst',
      allowed:
        'Betalningar från kunder, försäljning och provisioner\nAllt ditt företag tjänat under året',
      not_allowed: 'Din lön\nLån och dina egna insatta pengar',
    },
    br_business_expense: {
      title: 'Företagskostnader',
      allowed: 'Hyra, el, telefon, förnödenheter och personal för ditt arbete',
      not_allowed:
        'Bränsle, transport och parkering, om du inte är handelsrepresentant\nUtrustning och leasing\nPrivata utgifter',
    },
    fr_rental_expense: {
      title: 'Uthyrningskostnader',
      allowed:
        'Reparationer, förbättringar av en bostad, försäkring, fastighetsskatt och mäklararvoden\nLåneränta, så långt hyran täcker den',
      not_allowed:
        'Låneränta över hyran: den väntar på senare hyra\nNybygge eller utbyggnad\nAmorteringar på själva lånet',
    },
    br_rental_expense: {
      title: 'Uthyrningskostnader',
      allowed:
        'Fastighetsskatt (IPTU) och föreningsavgifter som du betalat\nAvgifter för mäklare, plattform och inkassering av hyran',
      not_allowed: 'Reparationer, försäkring och förbättringar\nRänta och amorteringar på lån',
    },
    tr_business_income: {
      title: 'Företagsinkomst',
      allowed:
        'Betalningar från kunder, försäljning och provisioner\nAllt ditt företag tjänat under året',
      not_allowed:
        'Din lön\nVinst enligt den enkla metoden (basit usul)\nInkomst från innehåll eller appar via bankkontot som drar 15%',
    },
    tr_rental_expense: {
      title: 'Uthyrningskostnader',
      allowed:
        'Reparationer, försäkring, fastighetsskatt och mäklararvoden\n5% av vad en enda uthyrd bostad kostade dig, i fem år, och hyran du själv betalar för din bostad, upp till den hyra du får in',
      not_allowed: 'Ränta på lån\nFörbättringar',
    },
    any_business_expense: {
      title: 'Företagskostnader',
      allowed:
        'Kostnader bara för företaget\nProgramvara, förnödenheter, annonser, resor till kunder',
      not_allowed: 'Privata utgifter\nBöter',
    },
    no_rental_income: {
      title: 'Hyresinkomst',
      allowed:
        'Hyra från en fastighet du inte bor i\nKorttidsuthyrning av din egen bostad eller fritidsbostad, under 30 dagar: ange 85% av det som överstiger 15 000 kr, och inga kostnader',
      not_allowed:
        'En del av din egen bostad som hyrs ut längre, om du själv använder minst hälften: det är skattefritt',
    },
    any_rental_income: {
      title: 'Hyresinkomst',
      allowed: 'Hyra som mottagits under året',
      not_allowed: 'Återbetalningsbara depositioner\nPengar från försäljning av fastigheten',
    },
    vn_rental_income: {
      title: 'Hyresinkomst',
      allowed: 'Hyra som mottagits under året',
      not_allowed: 'Korta vistelser: de räknas som företag\nÅterbetalningsbara depositioner',
    },
    cn_rental_income: {
      title: 'Hyresinkomst',
      allowed: 'Hyra som mottagits under året, minus de skatter du betalat på den',
      not_allowed: 'Återbetalningsbara depositioner\nPengar från försäljning av fastigheten',
    },
    cn_repairs: {
      title: 'Reparationer på det du hyr ut',
      allowed: 'Reparationer med faktura, upp till 800 ¥ i månaden',
      not_allowed: 'Förbättringar och möbler',
    },
    ie_rental_expense: {
      title: 'Uthyrningskostnader',
      allowed: 'Reparationer, försäkring, avgifter till mäklare och RTB, och räntan på lånet',
      not_allowed: 'Local Property Tax\nAmorteringar på själva lånet\nFörbättringar',
    },
    any_rental_expense: {
      title: 'Uthyrningskostnader',
      allowed: 'Reparationer, försäkring, fastighetsskatt och mäklararvoden',
      not_allowed: 'Låneamorteringar, förutom räntan där den är tillåten\nFörbättringar',
    },
  },
};

export default sv;
