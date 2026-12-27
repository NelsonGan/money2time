const nl = {
  countries: {
    MY: 'Maleisië',
    SG: 'Singapore',
    ID: 'Indonesië',
    PH: 'Filipijnen',
    TH: 'Thailand',
    VN: 'Vietnam',
    BN: 'Brunei',
    IN: 'India',
    HK: 'Hongkong',
    TW: 'Taiwan',
    CN: 'China',
    JP: 'Japan',
    KR: 'Zuid-Korea',
    AU: 'Australië',
    NZ: 'Nieuw-Zeeland',
    GB: 'Verenigd Koninkrijk',
    IE: 'Ierland',
    US: 'Verenigde Staten',
    CA: 'Canada',
    DE: 'Duitsland',
    FR: 'Frankrijk',
    NL: 'Nederland',
    ES: 'Spanje',
    IT: 'Italië',
    PT: 'Portugal',
    PL: 'Polen',
    SE: 'Zweden',
    NO: 'Noorwegen',
    DK: 'Denemarken',
    TR: 'Turkije',
    UA: 'Oekraïne',
    AE: 'Verenigde Arabische Emiraten',
    SA: 'Saoedi-Arabië',
    BR: 'Brazilië',
    MX: 'Mexico',
  },
  year_hint: 'Inkomen van {{start}} tot en met {{end}}',
  estimated: 'Geschat',
  apart: 'Apart belast',
  nothing_title: '{{country}} heft geen inkomstenbelasting van particulieren',
  nothing_body: 'Je hoeft niets te claimen of aan te geven.',
  non_resident:
    'Voor niet-inwoners gelden andere belastingregels, meestal zonder deze aftrekposten. Je hoeft dus niets bij te houden.',
  withheld: 'Ingehouden belasting ({{withheld}})',
  paid_yourself: 'Zelf betaalde belasting',
  bank_tax: 'Belasting die een bank inhield, of die je zelf betaalde',
  income_hint:
    'Op je {{document}} staat je loon bij “{{salary}}” en de ingehouden belasting bij “{{withheld}}”.',
  prefilled:
    'Vooraf ingevuld op basis van {{count}} salarisboekingen in {{year}}. Vul hier je brutoloon in, het bedrag bij “{{salary}}” op je {{document}}.',
  add_paid: 'Voeg de belasting toe die op je loon is ingehouden om je teruggave te zien.',
  statement_hint: 'Geen bon nodig. Gebruik je {{document}} of jaaroverzicht.',
  other_income:
    'Rente, dividend, royalty’s en alle andere inkomsten die je samen met je loon aangeeft.',
  other_income_apart:
    'Royalty’s, inkomsten uit het buitenland en alles wat samen met je loon wordt belast. Laat rente en dividend weg. Die worden apart belast.',
  deductions: 'Aftrekposten',
  credits: 'Heffingskortingen',
  gives_income: '{{amount}} minder belastbaar inkomen',
  gives_tax: '{{amount}} minder belasting',
  amount_placeholder: 'Bijv. jaaroverzicht',
  disclaimer:
    'Dit zijn schattingen op basis van de gepubliceerde regels van {{authority}}. Belastingaftrek doet geen aangifte voor je en vervangt geen advies.',
  summary_other: 'Bedrijf en verhuur',
  summary_footer:
    'Schatting van Money2Time. Controleer de bedragen aan de hand van je {{document}} en jaaroverzichten.',
  hk_provisional: 'Al betaalde voorlopige belasting',
  hk_other_income:
    'Een pensioen en ander inkomen dat net als je salaris wordt belast. Rente, dividend en aandelenwinst zijn niet belast: laat ze weg.',
  tw_other_income:
    'Het belaste deel van een pensioen en ander inkomen op je aangifte, ook dat van je echtgenoot. Van honoraria voor schrijven en lezingen telt 70% van wat boven NT$ 180.000 ligt. Rente en dividend hebben eigen rijen.',
  de_other_income:
    'Het belaste deel van een pensioen (Besteuerungsanteil) min € 102, royalty’s en inkomen uit het buitenland. Laat rente en dividend weg: die worden apart belast.',
  kr_other_income:
    'Een openbaar pensioen na de eigen aftrek (연금소득공제), royalty’s en ander inkomen dat met je loon wordt belast. Laat rente en dividend weg: die worden apart belast.',
  th_other_income:
    'Royalty’s, inkomen uit het buitenland en alles wat verder met je loon wordt belast. Een pensioen valt onder salaris. Laat rente en dividend weg: die worden apart belast.',
  pensions_income:
    'Pensioenen, inkomen uit het buitenland en alles wat verder met je loon wordt belast. Laat rente en dividend weg: die worden apart belast.',
  pt_other_income: 'Pensioenen. Laat rente en dividend weg: die worden apart belast.',
  pension_free_income:
    'Inkomen uit het buitenland en alles wat verder met je loon wordt belast. Laat een staatspensioen weg, dat niet wordt belast, en rente en dividend, die apart worden belast.',
  tr_other_income:
    'Inkomen uit het buitenland en alles wat samen met je loon wordt belast, plus de helft van je dividend zodra die helft boven een jaarlijkse grens uitkomt (₺ 400.000 in 2026). Laat een staatspensioen weg, dat niet wordt belast, en rente, die apart wordt belast.',
  ua_income_abroad:
    'Inkomen uit het buitenland en alles wat verder met je loon wordt belast en uiterlijk 30 april moet worden aangegeven. Laat een staatspensioen weg, dat niet wordt belast, en rente en dividend, die apart worden belast.',
  payment_dates: 'Als je belasting in termijnen betaalt',
  other_dates: 'Andere datums',
  vn_rent_return: 'Aangifte huurinkomsten (01/BĐS)',
  vn_employer: 'Je werkgever regelt de afrekening',
  vn_business_return: 'Aangifte bedrijfsinkomsten (02/CNKD-TNCN-QTT)',
  cn_business_return: 'Aangifte voor een bedrijf (经营所得 B表)',
  gb_register: 'Meld je bij HMRC, als je vorig jaar geen aangifte deed',
  instalment: 'Termijn {{n}} van {{count}}',
  interim: 'Tussentijdse betaling',
  th_half_year: 'Halfjaaraangifte (ภ.ง.ด.94)',
  gb_other_income:
    'Belastbare pensioenen, uitkeringen en andere inkomsten op je aangifte. Rente en dividend hebben elk een eigen regel. Laat ISA’s weg.',
  ie_other_income:
    'Inkomen uit het buitenland en ander inkomen op je aangifte. Een pensioen uit een baan valt onder salaris, en het staatspensioen heeft een eigen vraag. Laat depositorente weg: de DIRT daarop is definitief.',
  us_other_income:
    'Pensioenen, het belastbare deel van Social Security, werkloosheidsuitkeringen en andere inkomsten op je aangifte. Rente en dividend hebben elk een eigen regel.',
  us_estimated: 'Betaalde voorlopige belasting',
  au_other_income:
    'Rente, dividend inclusief franking credits, belastbare pensioenen en uitkeringen en het belastbare deel van je vermogenswinst.',
  ca_other_income:
    'Rente, pensioenen, de helft van je vermogenswinst en het belastbare dividendbedrag op je jaaropgaven.',
  fr_other_income:
    'Pensioenen en ontvangen alimentatie. De aftrek van 10% op pensioenen gaat automatisch. Laat rente en dividend weg. Die worden apart belast.',
  nl_other_income:
    'AOW, andere pensioenen, uitkeringen en ontvangen partneralimentatie; de bijdrage Zvw over de alimentatie telt hier niet mee. Laat spaargeld en beleggingen weg: die worden apart belast, in box 3.',
  es_other_income:
    'Ander inkomen in de algemene schaal, met de toegerekende huur van een tweede woning. Een pensioen of werkloosheidsuitkering valt onder salaris. Rente en dividend hebben een eigen rij.',
  id_other_income:
    'Royalty’s, inkomsten uit voertuigverhuur, buitenlandse inkomsten en andere inkomsten op je aangifte. Laat inkomsten weg waarvoor een eindheffing geldt, zoals bankrente en dividend.',
  ph_other_income:
    'Andere inkomsten op je aangifte. Laat bankrente en dividend weg. Daarvoor geldt een eindheffing.',
  se_other_income:
    'Pensioenen en ander arbeidsinkomen op je aangifte. Voor ziekte- en ouderschapsuitkeringen is er een aparte vraag, voor rente en dividend een aparte regel.',
  no_other_income:
    'Pensioenen van Nav of een werkgever. Arbeidsongeschiktheidsuitkering en AAP horen bij loon. Rente en dividend hebben elk een eigen regel. De vermogensbelasting berekenen we hier niet.',
  dk_other_income:
    'Pensioenen, uitkeringen, SU en andere inkomsten zonder AM-bidrag. Rente, dividend en vermogenswinst hebben elk een eigen regel.',
  br_other_income:
    'Pensioenen en andere belastbare inkomsten. Laat je dertiende maand, winstdeling en dividend weg. Die worden apart belast. Boven R$ 600.000 per jaar inclusief dividend moet je mogelijk een minimumbelasting betalen. Die berekenen we hier niet.',
  mx_other_income:
    'Reële rente op het jaaroverzicht van je bank en andere inkomsten op je aangifte. Van een pensioen telt alleen het deel boven 15 UMA per dag mee, zo’n $ 53.500 per maand. Dividend heeft een eigen regel.',
  in_other_income:
    'Rente, dividend en een nabestaandenpensioen min een derde ervan, tot ₹ 25.000 (₹ 15.000 in de oude regeling). Pensioen van je werkgever hoort bij salaris. Laat vermogenswinst, loterijprijzen en crypto weg.',
  cn_other_income:
    'Het belastbare deel van je auteurshonoraria (56%) en royalty’s (80%). Heb je alleen “Verhuur” gekozen, kies dan ook “Bedrijf of freelance” met “Vergoedingen voor diensten”: alleen dan tellen je aftrekposten mee. Laat rente en dividend weg. Die worden aan de bron belast.',
  nz_other_income:
    'NZ Super, rente, dividend met de bijbehorende imputatiekortingen, en loon van opdrachtnemers. Laat PIE- en KiwiSaver-inkomen weg: dat wordt apart belast.',
  jp_other_income:
    'Overheidspensioenen na de bijbehorende aftrek (公的年金等控除) en nog eens ¥ 100.000 minder als je ook loon hebt, plus royalty’s en andere inkomsten die samen met je loon worden belast. Laat rente en dividend weg: die worden apart belast.',
  section: {
    donations: 'Giften',
  },
  section_note: {
    donations: 'Bewaar van elke gift de officiële kwitantie.',
  },
  rules: {
    off_income: 'Gaat van je inkomen af voordat de belasting wordt berekend.',
    part_off_income:
      'Hiervan gaat {{percent}} van je inkomen af voordat de belasting wordt berekend.',
    scale_off_income:
      'Gaat volgens een officiële tabel van je inkomen af voordat de belasting wordt berekend.',
    off_tax: 'Gaat rechtstreeks van je belasting af.',
    no_cash: 'Telt alleen mee bij betaling met een kaart of per overschrijving.',
    part_off_tax: 'Hiervan gaat {{percent}} van je belasting af.',
    scale_off_tax: 'Gaat volgens een officiële tabel van je belasting af.',
    per_day: '{{amount}} per dag.',
    per_hour: '{{amount}} per uur.',
    per_km: '{{amount}} per kilometer.',
    per_mile: '{{amount}} per mijl.',
    refundable: 'Je krijgt dit ook uitbetaald als je geen belasting hoeft te betalen.',
    above: 'Alleen het deel boven {{amount}} telt mee.',
    above_share: 'Alleen het deel boven {{percent}} van je inkomen telt mee.',
    above_lower:
      'Alleen het deel boven {{amount}} telt mee. Is {{percent}} van je inkomen lager, dan geldt die grens.',
    above_formula: 'Alleen het deel boven een inkomensafhankelijke drempel telt mee.',
    up_to_share: 'Tot {{percent}} van je inkomen.',
    follows_income: 'De limiet hangt af van je inkomen.',
    shares: 'Deelt één limiet met {{name}}.',
    each_child: 'Per kind geldt een eigen limiet. Laat het bedrag daarboven weg.',
    each_person: 'Per persoon geldt een eigen limiet. Laat het bedrag daarboven weg.',
    beats:
      'Je bespaart pas als dit soort kosten bij elkaar hoger zijn dan de {{amount}} die je sowieso krijgt.',
    estimated: 'Zolang je het werkelijke bedrag niet invult, schatten we het op basis van je loon.',
    both: 'Tel het bedrag van jou en je partner bij elkaar op.',
    group: 'Hiervoor geldt samen één limiet van {{cap}}.',
    on_return: 'Op je aangifte: {{name}}',
    cn_repairs: 'Gaat van de huur af voordat de belasting daarover wordt berekend.',
    gb_pension:
      'Je pensioenuitvoerder vraagt de belasting tegen het basistarief terug en voegt die zelf toe. Wat je boven dat tarief betaalt, krijg je hier terug.',
    gb_gift_aid:
      'Het goede doel vraagt de belasting tegen het basistarief terug en voegt die zelf toe. Wat je boven dat tarief betaalt, krijg je hier terug.',
    ca_credit: 'Gaat van je belasting af tegen de laagste federale en provinciale tarieven.',
    fr_real_costs: 'Vervangt de aftrek van 10% op je loon als je kosten hoger zijn.',
    pt_union: 'Je mag het bedrag twee keer van je inkomen aftrekken.',
    pt_self_social: 'Het deel boven een tiende van je omzet gaat van je bedrijfsinkomen af.',
    se_on_invoice:
      'Al verrekend op de factuur en dus zonder invloed op je teruggave. De jaarlimiet geldt wel.',
    dk_local:
      'Gaat van je inkomen af voor de gemeente- en kerkbelasting. Je bespaart daardoor ongeveer een kwart van het bedrag.',
    dk_interest:
      'Gaat van je inkomen af voor de gemeente- en kerkbelasting. Tot een jaarlijks maximum krijg je ook een kleine extra heffingskorting.',
    ph_payroll: 'Je werkgever heeft dit al buiten je belastbare loon gehouden.',
    br_full_tax:
      'Gaat bij de volledige aangifte van je belasting af als je aftrekposten samen hoger zijn dan de vaste korting van 20%.',
    br_full:
      'Telt mee bij de volledige aangifte als je aftrekposten samen hoger zijn dan de vaste korting van 20%.',
    in_old:
      'Telt alleen mee onder de oude regeling. De voordeligste van de twee regelingen wordt toegepast.',
    in_rent:
      'Alleen onder de oude regeling telt de huur boven een tiende van je loon mee, tot een maximum.',
    de_riester:
      'Gaat van je inkomen af als je daarmee meer bespaart dan je aan overheidstoeslagen krijgt. Die worden dan teruggevorderd.',
  },
  extras: {
    surcharge: 'Toeslag',
    local: 'Lokale inkomstenbelasting',
    church: 'Kerkbelasting',
    social: 'Sociale premies',
    hk_property: 'Onroerendezaakbelasting',
    hk_profits: 'Winstbelasting',
    business_tax: 'Belasting op bedrijfsinkomsten',
    rental_tax: 'Belasting op huurinkomsten',
    jp_surtax: 'Extra heffing voor wederopbouw',
    tw_dividends: '28% belasting op dividend',
    gb_class4: 'Class 4 National Insurance',
    gb_child_benefit: 'Heffing op Child Benefit',
    gb_gift_aid: 'Te dekken belasting voor Gift Aid',
    ie_usc: 'Universal Social Charge',
    ie_prsi: 'PRSI',
    us_self_employment: 'Belasting voor zelfstandigen',
    us_medicare: 'Extra Medicare-heffing en belasting op beleggingen',
    au_medicare: 'Medicare-heffing',
    au_surcharge: 'Toeslag op de Medicare-heffing',
    au_study_loan: 'Aflossing studieschuld',
    ca_provincial: 'Provinciale belasting',
    ca_health_premium: 'Ontario Health Premium',
    ca_cpp: 'CPP over je bedrijfsinkomsten',
    de_child_benefit: 'Verrekende kinderbijslag',
    de_trade_tax: 'Gewerbesteuer',
    fr_high_income: 'Bijdrage voor hoge inkomens',
    nl_adjustment: 'Tariefsaanpassing aftrekposten',
    nl_health: 'Bijdrage Zorgverzekeringswet (Zvw)',
    it_region: 'Regionale toeslag',
    it_town: 'Gemeentelijke toeslag',
    pl_solidarity: 'Solidariteitsheffing',
    se_pension_fee: 'Algemene pensioenpremie',
    se_fees: 'Heffingen voor uitvaarten, kerk en publieke omroep',
    se_house_fee: 'Heffing op onroerend goed',
    se_pension_tax: 'Loonheffing op pensioensparen',
    se_capital: 'Vermogensbelasting',
    no_bracket: 'Schijventarief',
    no_insurance: 'Premie volksverzekeringen',
    dk_am: 'AM-bidrag',
    dk_shares: 'Belasting op dividend en vermogenswinst',
    ua_levy: 'Militaire heffing',
    ua_other_income: 'Belasting op overige inkomsten',
    in_cess: 'Heffing voor zorg en onderwijs',
    cn_bonus: 'Belasting op je eindejaarsbonus',
    nz_acc: 'ACC-heffing op arbeidsinkomen',
    jp_surtax_defence: 'Extra heffing voor wederopbouw en defensie',
    de_riester: 'Teruggevorderde Riester-toeslagen',
    se_invoices: 'Terug te betalen kortingen voor RUT, ROT en verduurzaming',
    ca_oas: 'Terug te betalen Old Age Security',
  },
  filing: {
    form: '{{form}}',
    sign_in: 'Log met {{login}} in op {{portal}}.',
    open: 'Open {{form}} voor {{year}}.',
    check_pay:
      'Controleer het vooraf ingevulde loon en de ingehouden belasting aan de hand van je {{document}}.',
    add_income:
      'Voeg je inkomsten uit bedrijf, verhuur of andere bronnen en de bijbehorende kosten toe.',
    claims: 'Neem elke claim over uit de samenvatting van je aangifte hieronder.',
    submit:
      'Vergelijk de uitkomst met je schatting hier en dien je aangifte uiterlijk {{date}} in.',
    pay: 'Betaal het openstaande bedrag uiterlijk {{date}}. Een teruggave gaat naar je bankrekening.',
    pay_bill: 'Wacht op de aanslag en betaal uiterlijk op de datum die erop staat.',
    refund: 'De teruggaaf gaat naar je bankrekening.',
    keep: 'Bewaar de bevestiging en markeer deze aangifte daarna als ingediend.',
    kr_data:
      'Open vanaf 15 januari de gegevens voor de jaarafrekening (연말정산 간소화) op Hometax.',
    kr_add: 'Voeg ontbrekende bonnen toe, bijvoorbeeld voor een bril, huur of giften.',
    kr_employer:
      'Lever de gegevens en het formulier voor je aftrekposten in bij je werkgever, uiterlijk op de dag die je werkgever opgeeft.',
    kr_result:
      'Je teruggave of het bedrag dat je nog moet betalen, wordt verrekend met je loon van februari.',
    kr_missed: 'Iets vergeten? Claim het in de aangifte van mei of binnen vijf jaar.',
    us_open: 'Open IRS Free File of je aangifteprogramma en begin met {{form}} voor {{year}}.',
    us_state: 'De meeste staten hebben een eigen aangifte. Dien die ook in.',
    ca_open:
      'Begin in de software van {{portal}} met {{form}} voor {{year}} en laat je jaaropgaven automatisch invullen via {{login}}.',
    ca_quebec:
      'Dien uiterlijk op dezelfde dag ook de eigen aangifte van Quebec (TP-1) in bij Revenu Québec.',
    it_payroll:
      'Vanaf juli telt je werkgever de teruggave op bij je loon of houdt het nog te betalen bedrag in.',
    pt_invoices: 'Controleer je facturen uiterlijk eind februari in e-Fatura.',
    ph_substituted:
      'Had je het hele jaar één werkgever, is de juiste belasting ingehouden, had je geen andere inkomsten en geldt dat ook voor je partner? Dan geldt de {{document}} van je werkgever als aangifte en hoef je verder niets in te dienen.',
    ph_open: 'Open {{form}} in het pakket van {{portal}} en vul je {{login}} in.',
    br_parts:
      'Meer dan R$ 100 te betalen? Dat kan in maximaal 8 maandelijkse termijnen, met rente vanaf de tweede.',
    ph_half: 'Moet je meer dan ₱ 2.000 betalen? Met de helft mag je wachten tot 15 oktober.',
    gb_no_return:
      'Met alleen loon heb je misschien geen aangifte nodig: vraag werkkosten en pensioenaftrek online aan, tot vier jaar terug.',
    gb_digital:
      'Heb je meer dan {{limit}} per jaar uit een bedrijf en verhuur vóór kosten, gebruik dan software voor Making Tax Digital: updates moeten uiterlijk 7 augustus, 7 november, 7 februari en 7 mei binnen zijn.',
    nz_acc: 'ACC brengt de premies voor je bedrijf zelf in rekening: ze tellen hier niet mee.',
    id_rent:
      'De 10% over huur moet uiterlijk op de 15e van de maand na ontvangst worden betaald, tenzij een bedrijf dat van je huurt het al heeft ingehouden.',
    vn_vat:
      'Boven ₫ 1 miljard per jaar is een bedrijf of verhuur ook btw verschuldigd, die hier niet meetelt.',
    cn_rent_monthly:
      'Huur hoort niet bij deze aangifte: geef die binnen 15 dagen na elke maand aan.',
    tr_payroll:
      'Geef je werkgever de betalingsbewijzen van je verzekeringen en vakbondscontributie en de verklaring van je beperking. Die tellen elke maand mee bij de loonberekening.',
    tr_no_return:
      'Heb je één werkgever en geen huurinkomsten of bedrijf, dan hoef je geen aangifte te doen. De loonbelasting is dan de eindheffing.',
    ua_single_quarterly:
      'De aangifte voor de eenheidsbelasting (Декларація платника єдиного податку) doe je apart: binnen 40 dagen na elk kwartaal, de laatste uiterlijk {{single}}.',
    ua_single_yearly:
      'De aangifte voor de eenheidsbelasting (Декларація платника єдиного податку) doe je apart: één keer per jaar, uiterlijk {{single}}.',
    nz_automatic:
      'Inland Revenue berekent vanaf eind mei automatisch je belasting. Controleer de uitkomst in {{portal}}.',
    nz_other_costs:
      'Voeg de premie voor je inkomensverzekering, de kosten van je belastingadviseur of beleggingskosten toe aan die aanslag.',
    nz_separate:
      'Claim giften en kinderopvang apart in {{portal}}. Die worden afzonderlijk uitbetaald, tot vier jaar terug.',
  },
  checklist: {
    document: 'Je {{document}} voor {{year}} van elke werkgever.',
    statements: 'Jaaroverzichten van verzekeringen, pensioen en leningen.',
    receipts: 'Bonnen en facturen voor je claims.',
    business: 'Bedrijfsinkomsten en -kosten met de bijbehorende facturen.',
    rental: 'Ontvangen huur en bonnen voor de kosten van het pand.',
    investments: 'Jaaroverzichten van rente en dividend.',
    keep: 'Bewaar bonnen en administratie {{years}} jaar.',
  },
  questions: {
    resident: {
      title: 'Woonde je daar het grootste deel van {{year}}?',
      info: 'Als je er minstens een halfjaar woont, ben je meestal fiscaal inwoner.',
    },
    marital: {
      title: 'Burgerlijke staat',
    },
    disabled: {
      title: 'Heb je een officieel erkende beperking?',
    },
    incomeTypes: {
      title: 'Hoe verdien je inkomen?',
    },
    children: {
      title: 'Kinderen die je onderhoudt',
    },
    hk_spouse: {
      title: 'Je partner',
      info: 'Je krijgt de gehuwdenaftrek als je partner geen loon heeft of als jullie samen worden aangeslagen. Samen kost nooit meer. De IRD legt twee aparte aanslagen op als dat voordeliger is.',
      options: {
        none: 'Geen loon',
        separate: 'Aparte aanslagen',
        joint: 'Gezamenlijke aanslag',
      },
    },
    hk_home: {
      title: 'Je woning',
      info: 'Huur op basis van een afgestempeld huurcontract telt mee als geen van jullie een woning in Hongkong bezit.',
      options: {
        rent: 'Ik huur',
        loan: 'Ik betaal een lening voor mijn woning',
        neither: 'Geen van beide',
      },
    },
    hk_sole_carer: {
      title: 'Zorg je grotendeels alleen voor hen?',
      info: 'Dit geldt niet voor een jaar waarin je ook maar een deel van het jaar getrouwd was en samenwoonde.',
    },
    hk_home_with_child: {
      title: 'Woont er bij je een kind dat op of na 25 oktober 2023 is geboren?',
      info: 'Het kind moet minstens zes maanden van het jaar bij je wonen. Dan geldt een hogere limiet voor huur of hypotheekrente.',
    },
    hk_dependants: {
      title: 'Familieleden die je onderhoudt',
      info: 'Ouders en grootouders van jou of je partner die in Hongkong wonen en voor wie niemand anders aftrek claimt. Wonen ze niet bij je, dan moet je ze dat jaar minstens HK$ 12.000 hebben gegeven.',
    },
    hk_insurance: {
      title: 'Vrijwillige zorgverzekering (VHIS)',
      info: 'Jij, je partner, kinderen, ouders, grootouders, broers en zussen die meeverzekerd zijn op een erkende polis van jou of je partner.',
    },
    vn_region: {
      title: 'Minimumloonregio van je werkplek',
      info: 'De regio bepaalt over welk deel van je loon je premie voor de werkloosheidsverzekering betaalt. Grote steden vallen meestal in regio I.',
    },
    vn_dependants: {
      title: 'Personen die je onderhoudt',
      info: 'Kinderen jonger dan 18 of studerende kinderen met weinig inkomen. Een partner of ouders met weinig inkomen die de pensioenleeftijd voorbij zijn of niet kunnen werken. Na registratie telt ieder van hen voor één belastingplichtige mee.',
    },
    kr_spouse: {
      title: 'Verdient je partner weinig of niets?',
      info: 'Een jaarinkomen tot ₩ 1 miljoen of loon tot ₩ 5 miljoen. Vanaf 2027 is dat ₩ 3 miljoen en ₩ 7,5 miljoen.',
    },
    kr_newly_wed: {
      title: 'Heb je je huwelijk in {{year}} laten registreren?',
    },
    kr_woman: {
      title:
        'Ben je een getrouwde vrouw of sta je als vrouw aan het hoofd van een huishouden waarin je anderen onderhoudt?',
      info: 'Bij een inkomen van maximaal ₩ 30 miljoen krijg je een kleine extra aftrek.',
    },
    kr_expense_rate: {
      title: 'Vereenvoudigd kostenpercentage voor je beroepscode',
      info: 'De 단순경비율 die Hometax bij je code vermeldt; 64,1% voor overige persoonlijke diensten. Je omzet moet vorig jaar onder ₩ 36 miljoen zijn gebleven of in je eerste jaar onder ₩ 75 miljoen: vul anders 0 in en voeg je werkelijke kosten toe. Zonder loon zijn giften aan goede doelen zulke kosten.',
    },
    kr_small_firm: {
      title: 'Belastingkorting voor werk bij een klein bedrijf',
      info: 'Alleen als je dit via je werkgever hebt aangevraagd. Voor jongeren geldt een leeftijd van 15 tot en met 34 bij indiensttreding. Onder overig vallen 60-plussers, mensen met een beperking en herintreders na een loopbaanonderbreking. Vanaf 2027 krijgt de groep Overig in sommige regio’s tot 90%, dat telt hier niet mee.',
      options: {
        none: 'Geen',
        youth: 'Jongeren (90%)',
        other: 'Overig (70%)',
      },
    },
    kr_children: {
      title: 'Kinderen die je onderhoudt',
      info: 'Kinderen van 20 jaar of jonger met weinig inkomen. Voor een kind met een beperking geldt geen leeftijdsgrens.',
    },
    kr_dependants: {
      title: 'Anderen die je onderhoudt',
      info: 'Familieleden met weinig inkomen voor wie niemand anders aftrek claimt.',
    },
    kr_home: {
      title: 'Je woning',
      info: 'Huur, een lening voor de waarborgsom en woonsparen tellen alleen mee als niemand in je huishouden op 31 december een woning bezit.',
      options: {
        rent: 'Maandelijkse huur',
        jeonse: 'Jeonse, met een lening',
        free: 'Geen koopwoning, huur of lening',
        own: 'Koopwoning met hypotheek',
        paid: 'Koopwoning zonder hypotheek',
      },
    },
    kr_mortgage_kind: {
      title: 'Je hypotheek',
      options: {
        both: '15 jaar of langer, vaste rente en aflossing',
        one: '15 jaar of langer, een van beide',
        neither: '15 jaar of langer, geen van beide',
        short: '10 tot 15 jaar, vaste rente of aflossing',
      },
    },
    th_spouse: {
      title: 'Je partner',
      info: 'Bij een gezamenlijke aangifte vallen beide inkomens samen onder één tariefschema. Als jullie allebei verdienen, is dat zelden voordeliger.',
      options: {
        none: 'Geen inkomen',
        separate: 'Doet apart aangifte',
        joint: 'Heeft inkomen, doet samen met mij aangifte',
      },
    },
    th_senior: {
      title: 'Ben je 65 jaar of ouder of heb je een gehandicaptenkaart?',
    },
    th_spouse_senior: {
      title: 'Is je partner 65 jaar of ouder of heeft je partner een gehandicaptenkaart?',
    },
    th_trade: {
      title: 'Wat doet je bedrijf?',
      info: 'In de meeste branches mag je zonder bonnen een vast percentage voor kosten aftrekken. Zijn je werkelijke kosten hoger, dan tellen die mee. Dat geldt niet voor vergoedingen als freelancer: daarvan gaat de helft af, samen met je loon tot ฿ 100.000.',
      options: {
        shop: 'Winkel, horeca of vervoer',
        freelance: 'Vergoedingen of commissie als freelancer',
        profession: 'Juridisch advies, techniek of boekhouding',
        medicine: 'Geneeskunde of beeldende kunst',
        other: 'Iets anders',
      },
    },
    th_children: {
      title: 'Kinderen die je onderhoudt',
      info: 'Jonger dan 20 of tot 25 jaar in het hoger onderwijs, met een inkomen onder 30.000 baht. Tel voor de volgorde alle kinderen mee die ooit zijn geboren.',
    },
    th_dependants: {
      title: 'Anderen die je onderhoudt',
      info: 'Ouders van 60 jaar of ouder met een inkomen tot 30.000 baht. Slechts één kind mag de aftrek claimen. Je schoonouders tellen mee als je partner geen inkomen heeft.',
    },
    jp_age: {
      title: 'Je leeftijd op 31 december',
    },
    jp_spouse_pay: {
      title: 'Jaarloon van je partner',
      info: 'Vóór belasting. Vul 0 in bij geen loon. De aftrek daalt boven ¥ 1,69 miljoen en vervalt bij ¥ 2,07 miljoen.',
    },
    jp_spouse_70: {
      title: 'Is je partner 70 jaar of ouder?',
    },
    jp_blue: {
      title: 'Hoe houd je je boekhouding bij?',
      info: 'Voor een blauwe aangifte heb je uiterlijk op 15 maart van dat jaar toestemming van de belastingdienst nodig. Kies bij huur van minder dan ongeveer tien kamers of vijf huizen de eenvoudige boekhouding. Vanaf 2027 levert de eenvoudige boekhouding niets meer op als je bedrijf twee jaar eerder meer dan ¥ 10 miljoen ontving.',
      options: {
        white: 'Witte aangifte',
        simple: 'Blauw, eenvoudige boekhouding',
        books: 'Blauw, dubbele boekhouding',
        full: 'Blauw, dubbele boekhouding en e-Tax',
        ebooks: 'Blauw, goedgekeurde digitale boekhouding en e-Tax',
      },
    },
    jp_pension: {
      title: 'Je pensioensituatie',
      info: 'Die bepaalt hoeveel je mag storten in iDeCo.',
      options: {
        employee: 'Werknemer',
        companyPension: 'Werknemer met bedrijfspensioen',
        civilServant: 'Ambtenaar',
        selfEmployed: 'Zelfstandige',
        spouse: 'Financieel afhankelijke partner',
      },
    },
    jp_family: {
      title: 'Familieleden die je onderhoudt, per leeftijd',
      info: 'Familieleden met een inkomen tot ¥ 620.000 (loon tot ¥ 1,36 miljoen) op 31 december. Tel je partner niet mee.',
    },
    jp_student_pay: {
      title: 'Loon van een kind van 19 t/m 22 jaar dat meer verdient',
      info: 'Tot ¥ 1,59 miljoen geldt de volledige aftrek, tot ¥ 1,97 miljoen een lagere. Laat 0 staan als dit niet van toepassing is.',
    },
    jp_disability: {
      title: 'Beperkingen bij jou en je familie samen',
    },
    jp_widow: {
      title: 'Ben je een vrouw zonder partner na een overlijden of scheiding?',
      info: 'Na een scheiding alleen als je iemand onderhoudt.',
    },
    jp_working_student: {
      title: 'Studeer je en werk je daarnaast?',
    },
    jp_home_loan: {
      title: 'Krijg je de heffingskorting voor een woninglening?',
      info: 'Voor een lening van minstens tien jaar voor de woning waarin je woont. Je bent er in de laatste tien jaar gaan wonen, in sommige gevallen in de laatste 13.',
      options: {
        none: 'Nee',
        since2022: 'Verhuisd in 2022 of later',
        before2022: 'Verhuisd in 2021 of eerder',
      },
    },
    jp_loan_limit: {
      title: 'Leninglimiet voor je woning',
      info: 'Die staat op het bewijs van je heffingskorting. Ben je in 2026 verhuisd, dan geldt ¥ 45 miljoen voor een nieuwe gecertificeerde woning, ¥ 35 miljoen voor ZEH en ¥ 20 miljoen voor een woning die aan de energienorm voldoet. Voor jonge gezinnen geldt meer.',
    },
    tw_married: {
      title: 'Ben je getrouwd?',
      info: 'Samen doe je één aangifte. De inkomens worden op de voordeligste manier bij elkaar opgeteld.',
    },
    tw_cost_rate: {
      title: 'Kostenpercentage voor je freelancewerk',
      info: 'Zonder boekhouding geldt een vast kostenpercentage van 20% voor programmeurs en de meeste agenten, 26% voor verzekeringsagenten, 30% voor advocaten, 35% voor accountants en 45% voor uitvoerende artiesten. Hogere werkelijke kosten tellen mee. Heb je een kleine winkel, vul dan de winst die de belastingdienst heeft vastgesteld in bij overig inkomen.',
    },
    tw_seniors: {
      title: 'Hoeveel van jullie zijn 70 jaar of ouder?',
      info: 'Jij en je echtgenoot. Ouders en grootouders tel je hieronder.',
    },
    tw_rents: {
      title: 'Huur je je woning?',
      info: 'Het huishouden mag geen eigen woning hebben, tenzij je elders huurt voor werk, studie of behandeling. Huur telt niet meer mee zodra enig inkomen met 20% wordt belast, of dividend met 28%.',
    },
    tw_dependants: {
      title: 'Andere huisgenoten',
      info: 'Ouders van 60 jaar of ouder en broers of zussen die minderjarig zijn, studeren of niet kunnen werken.',
    },
    gb_scotland: {
      title: 'Ligt je hoofdverblijf in Schotland?',
    },
    gb_marriage: {
      title: 'Marriage Allowance',
      info: 'Wie het minst verdient en een inkomen tot £ 12.570 heeft, kan £ 1.260 van de belastingvrije som overdragen aan een echtgenoot of geregistreerd partner die het basistarief betaalt.',
      options: {
        none: 'Niet gebruikt',
        get: 'Ik ontvang de overdracht',
        give: 'Ik draag het bedrag over',
      },
    },
    gb_blind: {
      title: 'Sta je geregistreerd als ernstig slechtziend?',
      info: 'Kies in Schotland en Noord-Ierland Ja als je geen werk kunt doen waarvoor je moet kunnen zien.',
    },
    gb_pensioner: {
      title: 'Was je op 6 april {{year}} de State Pension-leeftijd al voorbij?',
    },
    gb_child_benefit: {
      title: 'Kinderen voor wie je Child Benefit krijgt',
    },
    gb_higher_earner: {
      title: 'Verdien je meer dan je partner?',
      info: 'Boven £ 60.000 betaalt de meestverdienende partner een deel van de Child Benefit terug. Kies Ja als je alleen woont.',
    },
    age: {
      title: 'Je leeftijd eind {{year}}',
    },
    ie_status: {
      title: 'Hoe word je aangeslagen?',
      info: 'Gehuwden en geregistreerde partners krijgen meestal een gezamenlijke aanslag over beide inkomens.',
      options: {
        single: 'Alleenstaand',
        joint: 'Samen met mijn partner',
        widowed: 'Weduwe/weduwnaar',
      },
    },
    ie_landlord: {
      title: 'Krijg je Rental Income Relief?',
      info: 'Voor verhuur die bij de RTB is geregistreerd en die je vier jaar voortzet.',
    },
    ie_side_income: {
      title: 'Verdien je naast je loon meer dan € 5.000 na kosten of € 30.000 vóór kosten?',
      info: 'Dan dien je Form 11 in. Daaronder verrekent Revenue de belasting via je belastingkortingen.',
    },
    ie_spouse_welfare: {
      title: 'Staatspensioen of andere belaste uitkering van je partner',
    },
    ie_spouse_card: {
      title: 'Is je partner 70 jaar of ouder of heeft je partner een volledige medical card?',
    },
    ie_medical_card: {
      title: 'Heb je een volledige medical card?',
      info: 'Daarmee betaal je minder USC als je inkomen maximaal € 60.000 is.',
    },
    ie_home_carer: {
      title: 'Zorgt een van jullie thuis voor iemand?',
      info: 'Voor een kind, iemand van 65 jaar of ouder of iemand die niet voor zichzelf kan zorgen. Je partner telt niet mee. De verzorger verdient weinig.',
    },
    ie_single_parent: {
      title: 'Voed je alleen een kind op?',
      info: 'Het kind woont meer dan de helft van het jaar bij je en je woont niet samen met een partner.',
    },
    ie_people: {
      title: 'Wat geldt voor jou?',
    },
    us_resident: {
      title: 'Ben je Amerikaans staatsburger, greencardhouder of inwoner van de VS?',
      info: 'Staatsburgers en greencardhouders doen aangifte, waar ze ook wonen.',
    },
    us_spouse_plan: {
      title: 'Heeft je partner een pensioenregeling via het werk?',
      info: 'Kies Nee als jullie apart aangifte doen en het hele jaar niet samenwoonden.',
    },
    us_under_24: {
      title: 'Ben je jonger dan 24?',
      info: 'Onder de 24 krijg je van de heffingskorting voor studie zelden meer terug dan je aan belasting betaalt.',
    },
    us_status: {
      title: 'Aangiftestatus',
      info: 'Als hoofd van het huishouden ben je ongehuwd en betaal je meer dan de helft van de kosten van een woning die je deelt met een kind of familielid. Een achterblijvende echtgenoot met een kind mag twee jaar lang voor een gezamenlijke aangifte kiezen. Gehuwd, aparte aangifte: als je partner zijn aftrekposten specificeert, heb je geen standaardaftrek.',
      options: {
        single: 'Alleenstaand',
        joint: 'Gehuwd, gezamenlijke aangifte',
        head: 'Hoofd van het huishouden',
        separate: 'Gehuwd, aparte aangifte',
      },
    },
    us_age: {
      title: 'Je leeftijd op 31 december',
    },
    us_work_plan: {
      title: 'Heb je een pensioenregeling via je werk?',
      info: 'Dit staat in vak 13 van je W-2. Bij hogere inkomens kun je daardoor minder aftrekken voor een IRA.',
    },
    us_hsa: {
      title: 'Health Savings Account (HSA)',
      info: 'Bij een zorgverzekering met een hoog eigen risico voor jou of je gezin.',
      options: {
        none: 'Geen',
        self: 'Alleen voor mij',
        family: 'Voor mijn gezin',
      },
    },
    au_resident: {
      title: 'Was je fiscaal inwoner van Australië?',
      info: 'Als je er minstens zes maanden woonde, telt dat meestal mee. Kies Nee bij een working holiday-visum (417 of 462). Dan gelden andere tarieven.',
    },
    au_age: {
      title: 'Je leeftijd op 30 juni',
    },
    au_new_rental: {
      title: 'Heb je de woning die je verhuurt na 12 mei 2026 gekocht?',
      info: 'Vanaf 2027-28 kun je een verlies daarop alleen met huurinkomsten verrekenen, behalve bij nieuwbouw.',
    },
    au_medicare: {
      title: 'Heb je recht op Medicare?',
      info: 'De meeste mensen met een tijdelijk visum hebben er geen recht op. Zodra Services Australia dit bevestigt, betalen ze geen Medicare-heffing.',
    },
    au_study_loan: {
      title: 'Resterende studieschuld',
      info: 'HELP, VSL en andere studieleningen uit je ATO-account. Laat 0 staan als je geen schuld hebt.',
    },
    au_partner: {
      title: 'Had je op 30 juni een partner?',
      info: 'Getrouwd of samenwonend. Het inkomen van je partner heeft invloed op de Medicare-heffing en sommige heffingskortingen.',
    },
    au_partner_income: {
      title: 'Belastbaar inkomen van je partner',
    },
    au_family: {
      title: 'Gezin en zorgverzekering',
    },
    au_unused_super: {
      title: 'Ongebruikte super-ruimte uit eerdere jaren',
      info: 'Dit staat in myGov. Alleen als je eind juni vorig jaar minder dan $ 500.000 aan super had.',
    },
    au_zone: {
      title: 'Woon je in een afgelegen gebied?',
      info: 'Je gewone woonplaats gedurende meer dan de helft van het jaar. In de zonelijst van de ATO zie je om welke zone het gaat.',
      options: {
        none: 'Nee',
        a: 'Zone A',
        b: 'Zone B',
        special: 'Bijzonder gebied',
      },
    },
    ca_province: {
      title: 'Provincie op 31 december',
      info: 'Die bepaalt je provinciale belasting. Quebec heeft een eigen aangifte (TP-1). Voor Quebec gaat het hier dus om de federale aangifte. In Alberta, Quebec en Nunavut heeft de Canada Workers Benefit eigen bedragen, die hier niet meetellen.',
    },
    ca_age: {
      title: 'Je leeftijd op 31 december',
    },
    ca_pension: {
      title: 'Krijg je een particulier pensioen of uitkeringen uit een RRIF?',
      info: 'Vul het in bij overig inkomen. Vóór je 65e telt alleen een levenslang pensioen uit een regeling van een werkgever.',
    },
    ca_student: {
      title: 'Heb je minstens 13 weken voltijds gestudeerd?',
      info: 'Voltijdstudenten zonder kinderen hebben geen recht op de Canada Workers Benefit.',
    },
    ca_disabled: {
      title: 'Is je Disability Tax Credit goedgekeurd (T2201)?',
    },
    ca_partner: {
      title: 'Ben je getrouwd of heb je een common-law partner?',
    },
    ca_partner_income: {
      title: 'Netto-inkomen van je partner',
      info: 'Regel 23600 van de aangifte van je partner. Vul 0 in bij geen inkomen.',
    },
    ca_partner_work: {
      title: 'Wat je partner met werk verdiende',
      info: 'Alleen loon en winst. Het telt mee voor de Canada Workers Benefit.',
    },
    ca_children: {
      title: 'Kinderen die bij je wonen',
    },
    ca_rrsp_limit: {
      title: 'Aftreklimiet voor RRSP',
      info: 'Op je laatste aanslag. Bij 0 berekenen we de limiet op basis van je loon van dit jaar.',
    },
    ca_fhsa_room: {
      title: 'Ongebruikte FHSA-ruimte van vorig jaar',
      info: 'Die komt boven op de limiet van dit jaar. Laat 0 staan als je de rekening dit jaar hebt geopend.',
    },
    ca_first_home: {
      title: 'Heb je in {{year}} je eerste woning gekocht?',
      info: 'Jij en je partner hebben dit jaar en de vier jaar ervoor niet in een eigen woning gewoond.',
    },
    de_status: {
      title: 'Hoe doe je aangifte?',
      info: 'Gehuwden en geregistreerde partners betalen samen meestal minder (Zusammenveranlagung).',
      options: {
        single: 'Alleen',
        joint: 'Samen met mijn partner',
      },
    },
    de_hebesatz: {
      title: 'Tarief van de Gewerbesteuer in je gemeente (Hebesatz)',
      info: 'Staat op je aanslag Gewerbesteuer, bijvoorbeeld 400%. Laat 0 staan voor een vrij beroep, dat geen Gewerbesteuer betaalt.',
    },
    de_turned_64: {
      title: 'In welk jaar ben je 64 geworden?',
      options: {
        no: 'Nog niet, of dit jaar',
      },
    },
    de_spouse_turned_64: {
      title: 'In welk jaar is je partner 64 geworden?',
      options: {
        no: 'Nog niet, of dit jaar',
      },
    },
    de_church: {
      title: 'Betaal je kerkbelasting?',
      options: {
        none: 'Nee',
        south: 'Ja, in Beieren of Baden-Württemberg',
        other: 'Ja, in een andere deelstaat',
      },
    },
    de_disability: {
      title: 'Mate van beperking',
      info: 'De mate die op je beschikking staat. Bij hulpbehoevendheid of blindheid gaat het om de codes H, Bl of TBl of zorgniveau 4 of 5.',
      options: {
        none: 'Geen',
        helpless: 'Hulpbehoevend of blind',
      },
    },
    de_private_health: {
      title: 'Particuliere zorgverzekering',
    },
    de_benefits: {
      title: 'Ontvangen ouderschaps-, werkloosheids- of ziekte-uitkering',
      info: 'Elterngeld, Arbeitslosengeld, Kurzarbeitergeld of Krankengeld. De uitkering is belastingvrij, maar verhoogt het tarief over de rest van je inkomen.',
    },
    de_family: {
      title: 'Familieleden die je onderhoudt',
    },
    de_single_parent: {
      title: 'Voed je ze op zonder andere volwassene in huis?',
    },
    de_carer: {
      title: 'Zorg je thuis onbetaald voor een familielid?',
      info: 'Het zorgniveau (Pflegegrad) van degene voor wie je zorgt.',
      options: {
        none: 'Nee',
      },
    },
    fr_status: {
      title: 'Burgerlijke staat',
      info: 'Ongehuwde partners zonder PACS doen ieder apart aangifte.',
      options: {
        single: 'Alleenstaand of gescheiden',
        couple: 'Gehuwd of PACS',
        widowed: 'Weduwe/weduwnaar',
      },
    },
    fr_trade: {
      title: 'Wat doet je bedrijf?',
      info: 'Een micro-onderneming betaalt belasting over een vast deel van de omzet, ongeacht de kosten.',
      options: {
        goods: 'Verkoop van goederen',
        services: 'Dienstverlening',
        professions: 'Vrij beroep',
        books: 'Werkelijke kosten (régime réel)',
      },
    },
    fr_maintenance_received: {
      title: 'Ontvangen alimentatie',
      info: 'Van je overige inkomen: wat als pension alimentaire binnenkwam. De lage ondergrens van de tien procent geldt alleen voor pensioenen.',
    },
    fr_first_hire: {
      title: 'Is dit het eerste jaar dat je zelf hulp aan huis in dienst neemt?',
      info: 'Dan telt € 3.000 meer ervan mee.',
    },
    fr_letting: {
      title: 'Hoe worden je huurinkomsten belast?',
      info: 'Een vast deel van de huur wordt belast, ongeacht je kosten. Dit geldt tot € 15.000 per jaar bij ongemeubileerde verhuur en € 83.600 bij gemeubileerde verhuur.',
      options: {
        bare: 'Ongemeubileerd, micro-foncier',
        furnished: 'Gemeubileerd, micro-BIC',
        books: 'Onbemeubeld, werkelijke kosten (régime réel)',
        furnishedBooks: 'Gemeubileerd, werkelijke kosten (régime réel)',
      },
    },
    fr_home: {
      title: 'Waar woon je?',
      options: {
        mainland: 'Op het Franse vasteland of Corsica',
      },
    },
    fr_family: {
      title: 'Personen in je huishouden',
      info: 'Kinderen jonger dan 18 of studerende kinderen tot 25 jaar die je in je aangifte opneemt.',
    },
    fr_lone_parent: {
      title: 'Woon je alleen met hen?',
      info: 'Op 1 januari, zonder partner (vak T).',
    },
    fr_low_tax: {
      title: 'Kreeg je in 2025 een pensioen en was je belasting over dat jaar lager dan € 61?',
      info: 'Dan geldt voor de aftrek van 10% op pensioenen in 2026 nog de oude, hogere limiet.',
    },
    fr_raised_alone: {
      title: 'Heb je vijf jaar lang alleen een kind opgevoed?',
      info: 'En je woont nu alleen (vak L).',
    },
    fr_plan_ceiling: {
      title: 'Maximum voor pensioensparen',
      info: '“Plafond épargne retraite” op je laatste aanslag. Bij 0 berekenen we het maximum op basis van je loon van dit jaar.',
    },
    nl_pensioner: {
      title: 'Heb je de AOW-leeftijd bereikt?',
      info: '67 in dit jaar. Kies Ja vanaf het jaar na je verjaardag; in het jaar zelf krijg je ook de ouderenkorting, die hier niet meetelt.',
    },
    nl_hours: {
      title: 'Besteed je 1.225 uur per jaar aan je onderneming?',
      info: 'Je bent starter als je in minstens één van de afgelopen vijf jaar geen ondernemer was en de zelfstandigenaftrek hooguit twee keer hebt toegepast.',
      options: {
        no: 'Nee',
        yes: 'Ja',
        starter: 'Ja, als starter',
      },
    },
    nl_home_value: {
      title: 'WOZ-waarde van je eigen woning',
      info: 'Die staat op de jaarlijkse WOZ-beschikking van je gemeente. Laat 0 staan als je huurt.',
    },
    nl_annuity_room: {
      title: 'Jaarruimte voor lijfrente',
      info: 'Uit de rekenhulp van de Belastingdienst. Bij 0 is het 30% van je inkomen boven een vast bedrag; met een pensioen via je werk is je ruimte kleiner. Tel je ongebruikte ruimte van eerdere jaren (reserveringsruimte) erbij op.',
    },
    nl_born_1945: {
      title: 'Ben je vóór 1946 geboren?',
    },
    nl_partner_pensioner: {
      title: 'Heeft je partner de AOW-leeftijd bereikt?',
    },
    nl_partner: {
      title: 'Heb je een fiscale partner?',
      info: 'Je echtgenoot of iemand op je adres met wie je samen een kind, woning, testament of pensioen hebt.',
    },
    nl_partner_income: {
      title: 'Jaarinkomen van je partner',
    },
    pl_partner_pay: {
      title: 'Jaarsalaris van je partner',
      info: 'Vóór belasting en premies.',
    },
    nl_lower_earner: {
      title: 'Verdien je minder uit werk dan je partner?',
      info: 'Dan is de inkomensafhankelijke combinatiekorting voor jou. Verdienen jullie evenveel, dan gaat die naar de oudste van jullie.',
    },
    nl_young_child: {
      title: 'Woont er een kind jonger dan 12 jaar bij je?',
      info: 'Het kind is geboren na 1 januari van twaalf jaar geleden en stond minstens zes maanden op je adres ingeschreven.',
    },
    es_region: {
      title: 'Regio op 31 december',
      info: 'De helft van de belasting gaat naar je regio. Navarra en Baskenland hebben een eigen belasting die we hier niet berekenen.',
    },
    es_filing: {
      title: 'Hoe doe je aangifte?',
      info: 'Samen aangifte doen is meestal voordeliger als een van jullie weinig of niets verdient.',
      options: {
        single: 'Alleen',
        joint: 'Samen met mijn partner',
        parent: 'Als alleenstaande ouder met mijn kinderen',
      },
    },
    es_letting: {
      title: 'Het huurcontract',
      info: 'Een deel van de winst uit verhuur van woonruimte blijft onbelast. Soms is de vrijstelling hoger, bijvoorbeeld bij huurverlaging of jonge huurders in een gebied met woningnood.',
      options: {
        before: 'Ondertekend vóór 26 mei 2023',
        since: 'Ondertekend op of na die datum',
        none: 'Niet als woning verhuurd',
      },
    },
    es_family: {
      title: 'Familieleden die bij je wonen',
      info: 'Met een inkomen tot € 8.000. Kinderen jonger dan 25 jaar of kinderen met een beperking, ongeacht hun leeftijd.',
    },
    es_halves: {
      title: 'Claimt de andere ouder ook aftrek voor hen?',
      info: 'Ouders die apart aangifte doen, krijgen ieder de helft.',
    },
    es_mother: {
      title: 'Ben je als moeder sinds de geboorte verzekerd?',
      info: 'Minstens 30 dagen sociaal verzekerd of een uitkering bij de geboorte van het kind.',
    },
    es_large_family: {
      title: 'Bewijs van groot gezin',
      options: {
        none: 'Geen',
        general: 'Algemeen',
        special: 'Bijzonder',
      },
    },
    it_region: {
      title: 'Regio op 1 januari',
    },
    it_town_rate: {
      title: 'Tarief van de gemeentelijke toeslag',
      info: '“Addizionale comunale” op je loonstrook of de website van het ministerie van Financiën. De meeste gemeenten rekenen 0,8%.',
    },
    it_town_free: {
      title: 'Inkomensgrens voor gemeentelijke vrijstelling',
      info: 'Onder die grens betaal je niets aan de gemeente. Daarboven telt je hele inkomen mee. Vul 0 in als er geen grens is.',
    },
    pension_as_pay: {
      title: 'Krijg je een pensioen in plaats van loon?',
      info: 'Vul het pensioen in als je salaris.',
    },
    it_regime: {
      title: 'Hoe worden je bedrijfsinkomsten belast?',
      info: 'Gewoon: over inkomsten min kosten. De forfaitaire regeling (regime forfettario) neemt 15%, of 5% in de eerste vijf jaar van een nieuw bedrijf.',
      options: {
        ordinary: 'Gewoon, als vrij beroep',
        trade: 'Gewoon, als winkel of ander bedrijf',
        flat15: 'Vast tarief van 15%',
        flat5: 'Vast tarief van 5%',
      },
    },
    it_coefficient: {
      title: 'Winstpercentage voor je activiteit',
      info: 'Het deel van je omzet dat onder de forfaitaire regeling wordt belast. Voor vrije beroepen is dit 78%, voor handel en horeca 40% en voor de meeste andere activiteiten 67%.',
    },
    it_letting: {
      title: 'Hoe worden je huurinkomsten belast?',
      options: {
        flat: 'Vast tarief (cedolare secca)',
        agreed: 'Vast tarief, gereguleerde huur',
        ordinary: 'Samen met je andere inkomsten',
      },
    },
    it_tenant: {
      title: 'Huur je de woning die je hoofdverblijf is?',
      info: 'Verhuisd geldt voor werknemers die de afgelopen drie jaar meer dan 100 km zijn verhuisd naar een andere regio. Jong geldt voor huurders van 20 tot en met 30 jaar in de eerste vier jaar.',
      options: {
        none: 'Nee',
        free: 'Ja, tegen een vrije huurprijs',
        agreed: 'Ja, tegen een gereguleerde huurprijs',
        moved: 'Ja, ik ben voor mijn werk verhuisd',
        young: 'Ja, als jonge huurder',
      },
    },
    it_tenant_rent: {
      title: 'Huur die je per jaar betaalt',
    },
    it_before_2025: {
      title: 'Welke zijn van vóór 2025?',
      info: 'Bij een inkomen boven € 75.000 blijven ze buiten de grens voor uitgaven. Voor een verbouwing die je vóór 2025 hebt betaald, krijg je bij elke woning de helft terug.',
      options: {
        mortgage: 'De lening voor je woning',
        insurance: 'Je levens- of ongevallenverzekering',
        renovation: 'Wat je aan verbouwing hebt betaald',
      },
    },
    it_spouse: {
      title: 'Verdient je partner € 2.840,51 of minder?',
    },
    it_family: {
      title: 'Familieleden die je onderhoudt',
      info: 'Kinderen met een inkomen tot € 4.000 tot hun 24e, of tot € 2.840,51 daarboven. Een kind met een beperking van 30 of ouder telt mee bij die van 21 tot 29. Ouders die bij je wonen en weinig inkomen hebben. Familie in het buitenland telt alleen voor burgers van de EU of de EER.',
    },
    it_whole: {
      title: 'Claim je de volledige kinderaftrek?',
      info: 'Ouders krijgen ieder de helft of de ouder met het hoogste inkomen krijgt alles.',
    },
    pt_place: {
      title: 'Waar woon je?',
      options: {
        mainland: 'Op het Portugese vasteland',
      },
    },
    pt_town_rate: {
      title: 'Gemeentelijk aandeel in de belasting',
      info: 'Gemeenten houden maximaal 5% en kunnen een deel teruggeven. Het percentage staat op Portal das Finanças. Bij 5% krijg je niets terug.',
    },
    pt_filing: {
      title: 'Hoe doe je aangifte?',
      info: 'Partners mogen elk jaar opnieuw kiezen.',
      options: {
        single: 'Alleenstaand',
        joint: 'Samen met mijn partner',
        separate: 'Gehuwd, aparte aangifte',
      },
    },
    pt_age: {
      title: 'Je leeftijd op 1 januari',
    },
    pt_jovem: {
      title: 'IRS Jovem',
      info: 'Tot 35 jaar en niet op de aangifte van je ouders. Tel de jaren dat je eigen werkinkomen had. Niet bij de regelingen voor mensen die naar Portugal zijn verhuisd.',
      options: {
        none: 'Nee',
        first: '1e jaar',
        second: '2e t/m 4e jaar',
        fifth: '5e t/m 7e jaar',
        eighth: '8e t/m 10e jaar',
      },
    },
    pt_trade: {
      title: 'Wat doet je bedrijf?',
      options: {
        professions: 'Een beroep op de lijst',
        services: 'Andere diensten',
        sales: 'Verkoop, horeca of hotels',
      },
    },
    pt_started: {
      title: 'In welk jaar van je onderneming zit je?',
      options: {
        first: '1e',
        second: '2e',
        later: '3e of later',
      },
    },
    pt_lease: {
      title: 'Wat verhuur je?',
      options: {
        moderate: 'Een woning voor maximaal € 2.300 per maand',
        usual: 'Een woning voor een andere huurprijs',
        five: 'Een woning, huurcontract van minstens 5 jaar',
        ten: 'Een woning, huurcontract van minstens 10 jaar',
        twenty: 'Een woning, huurcontract van minstens 20 jaar',
        other: 'Geen woning',
      },
    },
    pt_disability: {
      title: 'Officieel vastgestelde beperking',
      options: {
        none: 'Geen of minder dan 60%',
      },
    },
    pt_spouse_disability: {
      title: 'Officieel vastgestelde beperking van je partner',
      options: {
        none: 'Geen of minder dan 60%',
      },
    },
    pt_family: {
      title: 'Personen in je huishouden',
      info: 'Kinderen tot en met 25 jaar die maximaal het minimumloon verdienen. Ouders wonen bij je en krijgen een minimumpensioen.',
    },
    pt_lone_parent: {
      title: 'Heb je een eenoudergezin?',
    },
    id_method: {
      title: 'Hoe worden je bedrijfsinkomsten belast?',
      info: 'Norma en de heffing van 0,5% gelden bij een jaaromzet tot Rp 4,8 miljard. Voor Norma moet je uiterlijk 31 maart van het jaar zelf een melding doen bij DJP. De heffing van 0,5% over de omzet boven Rp 500 miljoen geldt voor kleine winkels en ambachtsbedrijven. Vrije beroepen vallen erbuiten.',
      options: {
        norma: 'Norma, een vast winstpercentage',
        books: 'Boekhouding, inkomsten min kosten',
        final: 'Heffing voor kleine bedrijven van 0,5%',
      },
    },
    id_norma: {
      title: 'Norma-percentage voor je werk',
      info: 'DJP bepaalt het winstpercentage per beroep en stad. Voor de meeste vrije beroepen is het 50%, voor ontwerp en onderwijs ongeveer 30%.',
    },
    id_family: {
      title: 'Personen die je op 1 januari onderhoudt',
      info: 'Maximaal drie kinderen, ouders of schoonouders zonder inkomen. Broers en zussen tellen niet mee.',
    },
    ph_job: {
      title: 'Je baan',
      options: {
        private: 'Privébedrijf',
        government: 'Overheid',
        minimum: 'Minimumloon',
      },
    },
    ph_regime: {
      title: 'Hoe worden je bedrijfsinkomsten belast?',
      info: 'Je kiest in het eerste kwartaal voor het hele jaar. Boven ₱ 3 miljoen omzet vervalt het tarief van 8% en gelden de gewone tarieven: kies dan “Gespecificeerde kosten”. Bij de andere twee opties betaal je elk kwartaal ook 3% percentage tax, tenzij je voor de btw bent geregistreerd. Voor woningen die voor maximaal ₱ 15.000 per maand worden verhuurd, geldt die niet.',
      options: {
        eight: '8% van de omzet',
        standard: 'Standaardaftrek van 40% van de omzet',
        itemised: 'Gespecificeerde kosten',
      },
    },
    pl_relief: {
      title: 'Is een deel van je loon belastingvrij?',
      info: 'Tot 85.528 zł aan loon als je jonger bent dan 26, in de eerste vier jaar na je terugkeer naar Polen, als je minstens vier kinderen hebt of als je na de pensioenleeftijd doorwerkt zonder pensioen te ontvangen.',
      options: {
        none: 'Nee',
        youth: 'Ik ben jonger dan 26',
        return: 'Ik ben teruggekeerd naar Polen',
        large: 'Ik heb vier of meer kinderen',
        senior: 'Ik werk door na de pensioenleeftijd',
      },
    },
    pl_commutes: {
      title: 'Woon je in een andere plaats dan waar je werkt?',
      info: 'Zonder dat je werkgever je daarvoor een vergoeding geeft.',
    },
    pl_several_jobs: {
      title: 'Heb je meer dan één baan tegelijk?',
    },
    pl_regime: {
      title: 'Hoe worden je bedrijfsinkomsten belast?',
      options: {
        scale: 'Volgens de schijven van 12% en 32%',
        flat: 'Vast tarief van 19%',
        lump: 'Forfaitaire heffing over de omzet (ryczałt)',
      },
    },
    pl_lump_rate: {
      title: 'Je ryczałt-tarief',
      info: '8,5% voor de meeste diensten, 12% voor IT, 3% voor handel en tot 17% voor vrije beroepen.',
    },
    pl_disabled: {
      title: 'Heb jij, of iemand die je onderhoudt, een verklaring van een beperking?',
      info: 'Of een arbeidsongeschiktheidspensioen. Je mag ook claimen voor een partner, ouder, broer of zus met weinig inkomen. Een verklaring voor je kind telt hieronder mee.',
    },
    pl_filing: {
      title: 'Hoe doe je aangifte?',
      info: 'Als je bedrijfsinkomsten tegen 19% of via ryczałt worden belast, kun je geen van beide gezamenlijke aangiften kiezen.',
      options: {
        single: 'Alleen',
        joint: 'Samen met mijn partner',
        parent: 'Als alleenstaande ouder',
      },
    },
    pl_married: {
      title: 'Was je het hele jaar getrouwd?',
      info: 'Met één kind bepaalt het inkomen van jullie allebei de korting voor het kind.',
    },
    pl_children: {
      title: 'Kinderen voor wie je de korting claimt',
      info: 'Jonger dan 18 jaar of studerend, jonger dan 25 en met weinig inkomen. Ouders mogen de korting naar eigen inzicht verdelen.',
    },
    se_town_rate: {
      title: 'Gemeentelijk belastingtarief',
      info: 'Het gezamenlijke tarief van de gemeente en regio waar je op 1 november van het vorige jaar woonde. Het gemiddelde is 32,38%.',
    },
    se_church_rate: {
      title: 'Kerkbijdrage',
      info: 'Ongeveer 1% voor leden van de Zweedse Kerk. Laat 0 staan als je geen lid bent.',
    },
    se_senior: {
      title: 'Ben je geboren in 1959 of eerder?',
    },
    se_benefits: {
      title: 'Ziekte-, ouderschaps- of werkloosheidsuitkering',
      info: 'Het brutobedrag dat Försäkringskassan of je a-kassa je dat jaar heeft uitbetaald.',
    },
    se_work_pension: {
      title: 'Betaalt je werkgever pensioenpremie voor je?',
      info: 'Je eigen inleg voor pensioensparen telt alleen mee zonder werkgeverspensioen, of uit de winst van een bedrijf.',
    },
    se_house_fee: {
      title: 'Vastgoedheffing voor je huis',
      info: 'Je aandeel volgens je vooraf ingevulde aangifte. Laat 0 staan voor een appartement.',
    },
    se_place: {
      title: 'Waar woon je?',
      info: 'In Stockholm is de heffing voor uitvaarten lager. Sommige gemeenten in het noorden en het binnenland hebben een regionale belastingkorting: kijk op de lijst van Skatteverket.',
      options: {
        elsewhere: 'Elders in Zweden',
        stockholm: 'In de gemeente Stockholm',
        north: 'In een gemeente met de korting',
      },
    },
    no_resident: {
      title: 'Word je als inwoner belast?',
      info: 'Als je meer dan de helft van het jaar in Noorwegen woont, is dat meestal zo. Kies Nee als je onder de PAYE-regeling van 25% voor buitenlandse werknemers valt. Je hoeft dan niets aan te geven of te claimen.',
    },
    no_north: {
      title: 'Woon je in Finnmark of Nord-Troms?',
      info: 'Op 1 januari in Finnmark, Karlsøy, Kvænangen, Kåfjord, Lyngen, Nordreisa, Skjervøy of Storfjord.',
    },
    no_drawn: {
      title: 'Ben je ingeloot voor de proef met arbeidsaftrek?',
      info: 'Voor “Arbeidsfradrag for unge” is een deel van de mensen geboren in 1991 t/m 2006 ingeloot. Skatteetaten laat je dit weten.',
    },
    no_state_pension: {
      title: 'Ontvang je een ouderdomspensioen van de overheid?',
      info: 'Van Nav (alderspensjon) of een AFP voor ambtenaren.',
    },
    no_family: {
      title: 'Kinderen die bij je wonen',
    },
    no_halves: {
      title: 'Deel je de aftrek voor kinderopvang?',
      info: 'Samenwonende ouders hebben één limiet en verdelen die gelijk, tenzij ze iets anders afspreken.',
    },
    dk_town_rate: {
      title: 'Gemeentelijk belastingtarief',
      info: 'Op je forskudsopgørelse. Het gemiddelde in 2026 is 25,05%.',
    },
    dk_church_rate: {
      title: 'Tarief kerkbelasting',
      info: 'Ongeveer 0,87% voor leden van de staatskerk. Laat 0 staan als je geen lid bent.',
    },
    dk_letting: {
      title: 'Wat verhuur je?',
      info: 'Bij verhuur korter dan vier maanden is een vast bedrag vrij en wordt 60% van de rest belast. Een woning waarin je niet woont wordt belast als een bedrijf; de leningrente ervan valt onder Rente op leningen.',
      options: {
        platform: 'Mijn woning, via een platform',
        private: 'Mijn woning, op eigen gelegenheid',
        other: 'Een pand waarin ik niet woon',
      },
    },
    dk_work_pension: {
      title: 'Pensioenpremie via je werk',
      info: 'Je eigen bijdrage en die van je werkgever voor het hele jaar, op je loonstrook. Hierdoor krijg je meer arbeidsaftrek.',
    },
    dk_near_pension: {
      title: 'Bereik je binnen 15 jaar de pensioenleeftijd?',
    },
    dk_born: {
      title: 'Geboortejaar',
      info: 'Dit bepaalt de extra aftrek voor wie bijna de pensioenleeftijd bereikt.',
      options: {
        other: 'Ander jaar',
      },
    },
    dk_pensioner: {
      title: 'Ben je gepensioneerd?',
      info: 'Met folkepension, førtidspension, seniorpension of tidlig pension. Alleen een pensioen via je werk of een particulier pensioen is niet genoeg.',
    },
    dk_family: {
      title: 'Kinderen',
    },
    dk_single_parent: {
      title: 'Krijg je de extra kinderbijslag voor alleenstaande ouders?',
      info: 'Het hele jaar “Ekstra børnetilskud”.',
    },
    tr_declared: {
      title: 'Moet je je loon aangeven?',
      info: 'Bij meerdere werkgevers als je in 2026 van alle werkgevers op één na samen meer dan 400.000 TL aan belastbaar loon kreeg (ongeveer 511.000 TL in 2027). Of als je totale loon hoger is dan 5.300.000 TL (ongeveer 6.774.000 TL).',
    },
    tr_abroad: {
      title: 'Heb je inkomen uit het buitenland of veel dividend?',
      info: 'Dan doe je daarvoor in maart aangifte.',
    },
    tr_trade: {
      title: 'Wat voor bedrijf heb je?',
      info: 'Laat winst volgens de eenvoudige methode (basit usul) weg, en ook inkomsten uit content of apps via de bankrekening waarop 15% wordt ingehouden: geen van beide wordt verder belast.',
      options: {
        trader: 'Handel',
        freelance: 'Vrij beroep',
      },
    },
    tr_disability: {
      title: 'Mate van arbeidsongeschiktheid',
      info: 'Van jou of iemand die je onderhoudt, volgens een goedgekeurde verklaring. Het gaat om 80%, 60% of 40% verlies van arbeidsvermogen.',
      options: {
        none: 'Geen',
        first: 'Eerste graad',
        second: 'Tweede graad',
        third: 'Derde graad',
      },
    },
    tr_young: {
      title: 'Is dit je eerste bedrijf, gestart vóór je 29e en in de afgelopen drie jaar?',
      info: 'Dan is elk jaar een vast deel van de winst belastingvrij.',
    },
    tr_letting: {
      title: 'Welke kosten trek je af van je huurinkomsten?',
      info: 'Als je voor de vaste aftrek van 15% kiest, zit je daar twee jaar aan vast. De rente op een lening voor een woning die je verhuurt, telt niet als kosten.',
      options: {
        flat: 'Vaste aftrek van 15%',
        actual: 'Werkelijke kosten',
      },
    },
    tr_punctual: {
      title: 'Heb je drie jaar lang op tijd aangifte gedaan en betaald?',
      info: 'Dan gaat er 5% af van de belasting op je bedrijfsinkomsten.',
    },
    ua_trade: {
      title: 'Hoe worden je bedrijfsinkomsten belast?',
      info: 'Sociale premies (ЄСВ) worden apart betaald en tellen hier niet mee. Voor groep 1 en 2 rekenen we met het hoogste bedrag dat een gemeente mag vragen.',
      options: {
        group3: 'Eenheidsbelasting, groep 3 (5% en 1% heffing)',
        group3vat: 'Eenheidsbelasting, groep 3 met btw (3% en 1% heffing)',
        group2: 'Eenheidsbelasting, groep 2 (vast bedrag)',
        group1: 'Eenheidsbelasting, groep 1 (vast bedrag)',
        general: 'Algemeen stelsel',
        professional: 'Vrij beroep',
      },
    },
    ua_abroad: {
      title: 'Heb je inkomen uit het buitenland?',
      info: 'Dan moet je uiterlijk 30 april aangifte doen.',
    },
    ua_work: {
      title: 'Wie betaalt je salaris?',
      info: 'Soldij (грошове забезпечення) geeft geen sociale belastingkorting.',
      options: {
        job: 'Een werkgever',
        military: 'Militaire dienst',
        police: 'Politie of reddingsdienst',
      },
    },
    ua_displaced: {
      title:
        'Ben je door de oorlog ontheemd, strijd je mee of heb je er een beperking aan overgehouden?',
      info: 'Dan telt huur mee, als noch jij, noch je echtgenoot, ouders of kinderen buiten bezet gebied een eigen woning hebben of woonuitkeringen krijgen.',
    },
    ua_family: {
      title: 'Levensverzekering voor je gezin',
    },
    br_senior: {
      title: 'Ben je 65 jaar of ouder en ontvang je pensioen?',
      info: 'Dan is een deel van je pensioen belastingvrij vanaf de maand waarin je 65 werd.',
    },
    br_joint: {
      title: 'Doe je samen met je partner één aangifte?',
      info: 'Beide inkomens vallen dan samen onder één tarieftabel. Met twee aangiften betaal je meestal minder.',
    },
    br_family: {
      title: 'Personen die je onderhoudt',
      info: 'Kinderen tot en met 21 jaar of tot en met 24 jaar als ze studeren, en ouders met weinig inkomen. Iedereen mag maar op één aangifte staan.',
    },
    mx_letting: {
      title: 'Welke kosten trek je af van je huurinkomsten?',
      options: {
        blind: 'Vaste aftrek van 35%, zonder bonnen',
        actual: 'Werkelijke kosten, met facturen',
      },
    },
    mx_pupils: {
      title: 'Leerlingen op een privéschool',
      info: 'Jij, je partner, ouders, kinderen of kleinkinderen met een inkomen onder één jaarlijkse UMA (42.794,64 pesos in 2026).',
    },
    mx_family: {
      title: 'Familieleden voor wie je kosten betaalt',
    },
    in_regime: {
      title: 'Belastingregeling',
      info: 'De nieuwe regeling geldt standaard en laat vrijwel geen claims toe. De oude kies je in een aangifte die op tijd is ingediend. Met een bedrijf blijft die daarna gelden en kun je maar één keer verlaten.',
      options: {
        best: 'De voordeligste regeling',
        new: 'Nieuwe regeling',
        old: 'Oude regeling',
      },
    },
    in_age: {
      title: 'Je leeftijd op 31 maart',
    },
    in_trade: {
      title: 'Hoe worden je bedrijfsinkomsten belast?',
      info: 'Een klein bedrijf mag zonder boekhouding een vast deel van de omzet als winst opgeven: vrije beroepen tot ₹ 50 lakh, andere bedrijven tot ₹ 2 crore, of ₹ 75 lakh en ₹ 3 crore met hooguit 5% contant. De vrije beroepen zijn recht, geneeskunde, techniek, architectuur, boekhouding, technisch advies, interieurontwerp, IT, company secretary en film. Voor werk op commissie en als agent is boekhouding nodig.',
      options: {
        profession: 'Vrij beroep, 50% van de omzet',
        online: 'Handel, via de bank betaald, 6%',
        cash: 'Handel, contant betaald, 8%',
        books: 'Boekhouding, omzet min kosten',
      },
    },
    in_disability: {
      title: 'Heb je een verklaring van je beperking?',
      options: {
        none: 'Nee',
        some: '40% of meer',
        severe: '80% of meer',
      },
    },
    in_dependant: {
      title: 'Onderhoud je iemand met een beperking?',
      options: {
        none: 'Nee',
        some: '40% of meer',
        severe: '80% of meer',
      },
    },
    in_senior_spouse: {
      title: 'Is je partner 60 jaar of ouder?',
    },
    in_senior_parents: {
      title: 'Is een van je ouders 60 jaar of ouder?',
    },
    in_basic: {
      title: 'Basisloon en duurtoeslag',
      info: 'Het jaarbedrag op je loonstrook. Bij 0 gebruiken we de helft van je salaris.',
    },
    in_hra: {
      title: 'Huurtoelage (HRA)',
      info: 'Het bedrag dat je dat jaar via je loon krijgt. Laat 0 staan als je geen toelage krijgt. Dan valt je huur onder een andere regeling.',
    },
    in_metro: {
      title: 'Huur je in een van de acht grote steden?',
      info: 'Mumbai, Delhi, Kolkata, Chennai, Hyderabad, Pune, Ahmedabad of Bengaluru.',
    },
    in_government: {
      title: 'Werk je bij de overheid?',
    },
    cn_trade: {
      title: 'Wat voor bedrijfsinkomsten heb je?',
      info: 'Vergoedingen voor diensten (劳务报酬) worden samen met je loon verrekend. Voor een eenmanszaak (个体工商户) doe je apart aangifte en betaal je voorlopig de helft van de belasting. Een vennoot of de eigenaar van een eenpersoonsfirma betaalt het dubbele van wat hier staat.',
      options: {
        fees: 'Vergoedingen voor diensten',
        trader: 'Een eenmanszaak (个体工商户)',
      },
    },
    cn_rent: {
      title: 'Huur je in de stad waar je werkt?',
      info: 'Geen van jullie bezit daar een woning en geen van jullie claimt dit jaar aftrek voor een woninglening. De stad bepaalt het bedrag.',
      options: {
        none: 'Nee',
        big: 'Stad direct onder het landsbestuur, provinciehoofdstad of stad als Shenzhen',
        middle: 'Andere stad met meer dan een miljoen ingeschreven inwoners',
        small: 'Kleinere stad',
      },
    },
    cn_loan: {
      title: 'Los je een lening voor je eerste woning af?',
      info: 'Maximaal 240 maanden voor één woning in je leven. Ieder de helft als jullie allebei vóór het huwelijk een woning kochten.',
      options: {
        none: 'Nee',
        full: 'Ja, ik claim de volledige aftrek',
        half: 'Ja, we claimen ieder de helft',
      },
    },
    cn_study: {
      title: 'Studeer je?',
      info: 'Een opleiding tot een graad telt maximaal 48 maanden mee, een certificaat alleen in het jaar van afgifte.',
      options: {
        none: 'Nee',
        degree: 'Opleiding tot een graad',
        certificate: 'Beroepscertificaat',
        both: 'Beide',
      },
    },
    cn_let: {
      title: 'Wat verhuur je?',
      options: {
        home: 'Een woning',
        shop: 'Een winkel, kantoor of parkeerplaats',
      },
    },
    cn_months: {
      title: 'Maanden die in {{year}} niet meetellen',
      info: 'Elk bedrag loopt per maand: huur vanaf het begin van het huurcontract, een lening vanaf de eerste aflossing, een kind vanaf de geboorte en een ouder vanaf de maand waarin die 60 wordt. Laat 0 staan voor een heel jaar.',
    },
    cn_children: {
      title: 'Kinderen, van de geboorte tot het einde van de voltijdstudie',
      info: 'Inclusief een promotietraject. Eén ouder claimt alles of ieder de helft.',
    },
    cn_elders: {
      title: 'Is een van je ouders 60 jaar of ouder?',
    },
    cn_siblings_question: {
      title: 'Wie onderhoudt hen nog meer?',
      info: 'Hier verdelen we de aftrek gelijk. Jullie mogen een andere verdeling afspreken, tot ¥ 1.500 per persoon per maand.',
    },
    nz_supported: {
      title: 'Kreeg je een uitkering of NZ Super, of kreeg een van jullie Working for Families?',
      info: 'Een veteranenpensioen telt net als NZ Super. De Independent Earner Tax Credit geldt dan niet. Working for Families zelf berekenen we hier niet.',
    },
    nz_childcare: {
      title: 'Betaal je kinderopvang voor een kind van 5 jaar of jonger?',
      info: 'Bij een erkend kindercentrum of kōhanga reo.',
    },
    nz_partner_income: {
      title: 'Jaarinkomen van je partner',
      info: 'Voor FamilyBoost telt het huishoudinkomen. Vul 0 in bij geen inkomen.',
    },
    jp_single_parent: {
      title: 'Onderhoud je in je eentje een kind?',
      info: 'Een kind van welke leeftijd dan ook met een inkomen tot ¥ 620.000. Je woont niet samen met een partner.',
    },
    au_pension: {
      title: 'Krijg je het Age Pension?',
      info: 'Je komt ook in aanmerking als je het alleen door je inkomen of vermogen niet krijgt. Dit bepaalt de ouderenkorting en de korting op je zorgverzekering.',
      options: {
        paid: 'Ja, ik ontvang het',
        qualify: 'Nee, maar ik kom in aanmerking',
        no: 'Nee, ik kom niet in aanmerking',
      },
    },
    au_partner_senior: {
      title: 'Komt je partner ook in aanmerking voor het Age Pension?',
      info: 'Dan krijg jij het deel van de ouderenkorting dat je partner niet gebruikt.',
    },
    es_loyal_giver: {
      title: 'Heb je in elk van de laatste twee jaar evenveel aan dezelfde instellingen gegeven?',
      info: 'Dan gaat er 45% van een gift boven € 250 van je belasting af, in plaats van 40%.',
    },
    es_disability: {
      title: 'Heb je een verklaring van je beperking?',
      options: {
        none: 'Nee',
        some: '33% t/m 64%',
        help: '33% t/m 64% en ik heb hulp nodig',
        severe: '65% of meer',
      },
    },
    es_spouse_age: {
      title: 'Leeftijd van je partner op 31 december',
    },
    es_spouse_disability: {
      title: 'Heeft je partner een verklaring van een beperking?',
      options: {
        none: 'Nee',
        some: '33% t/m 64%',
        help: '33% t/m 64% en hulp nodig',
        severe: '65% of meer',
      },
    },
    es_disabled_family: {
      title: 'Heeft een van hen een beperking?',
    },
    no_drawing: {
      title: 'Welk percentage neem je op?',
      info: 'Je uttaksgrad bij Nav.',
    },
    us_spouse_age: {
      title: 'Leeftijd van je partner op 31 december',
    },
    id_marital: {
      title: 'Burgerlijke staat op 1 januari',
      info: 'Voor een echtgenote met één werkgever blijft de ingehouden belasting de eindheffing. Heeft ze een bedrijf of meerdere werkgevers, dan wordt haar inkomen erbij opgeteld. Doen jullie elk aangifte, vanwege gescheiden vermogens (PH) of omdat de vrouw daarvoor kiest (MT), dan wordt de belasting over beide inkomens samen berekend en naar inkomen verdeeld.',
      options: {
        single: 'Alleenstaand',
        apart: 'Gehuwd, inkomen partner telt niet mee',
        wife: 'Gehuwde vrouw, alleen mijn eigen loon',
        added: 'Gehuwd, beide inkomens op één aangifte',
        split: 'Gehuwd, we doen elk aangifte',
      },
    },
    id_spouse_net: {
      title: 'Netto-inkomen van je partner in het jaar',
      info: 'Na aftrek van werkkosten en pensioenpremies, zoals op de eigen aangifte van je partner.',
    },
    id_spouse_pay: {
      title: 'Komt het andere inkomen uit loondienst?',
      info: 'Kies Nee bij een bedrijf en vul de winst in.',
    },
    id_borne: {
      title: 'Betaalt de overheid de belasting over je loon?',
      info: 'PPh 21 DTP geldt in 2026 voor textiel, kleding, schoenen, leer, meubels en toerisme bij een maandloon tot Rp 10 miljoen.',
    },
    se_born_1959: {
      title: 'Ben je in 1959 geboren?',
      info: 'Dan betaalt je bedrijf in 2026 de volledige premies. Kies Nee als je het hele jaar je volledige staatspensioen ontving.',
    },
    tr_high_income: {
      title: 'Ligt je totale inkomen boven de grens voor belastingvrije verhuur?',
      info: '1.500.000 TL bruto in 2026, ongeveer 1.917.000 TL in 2027. Loon, rente en pensioenen tellen ook mee.',
    },
    vn_trade: {
      title: 'Wat doet je bedrijf?',
      options: {
        services: 'Dienstverlening',
        goods: 'Verkoop van goederen',
        production: 'Productie of vervoer',
        digital: 'Digitale content, verhuur van spullen of provisie als tussenpersoon',
        other: 'Iets anders',
      },
    },
    ca_oas: {
      title: 'Ontvangen Old Age Security',
      info: 'Vak 18 van je T4A(OAS). Vul het ook in bij overig inkomen. Bij een netto-inkomen boven $ 95.323 in 2026 of $ 97.801 in 2027 betaal je een deel terug.',
    },
    ie_spouse_65: {
      title: 'Is je partner 65 jaar of ouder?',
    },
    ie_bereaved: {
      title: 'Wanneer is je partner overleden?',
      info: 'Als ouder krijg je de vijf jaar daarna een extra heffingskorting.',
      options: {
        longer: 'Meer dan vijf jaar geleden',
        same: 'In {{year}}',
        one: 'Het jaar ervoor',
        two: 'Twee jaar ervoor',
        three: 'Drie jaar ervoor',
        four: 'Vier jaar ervoor',
        five: 'Vijf jaar ervoor',
      },
    },
    it_bonus_paid: {
      title: 'Heeft je werkgever de toeslagen voor lagere lonen uitbetaald?',
      info: '“Trattamento integrativo” en “somma aggiuntiva” op je loonstrook. Huishoudelijk personeel van wie de werkgever geen belasting inhoudt, krijgt ze via de aangifte.',
    },
    ie_welfare: {
      title: 'Staatspensioen of andere belaste uitkering',
      info: 'Voor het jaar. Het wordt belast, maar is vrij van USC en PRSI.',
    },
    ie_part_time: {
      title: 'Zijn al die cursussen deeltijds?',
    },
  },
  options: {
    single: 'Alleenstaand',
    married: 'Gehuwd',
    divorced: 'Gescheiden',
    widowed: 'Weduwe/weduwnaar',
    salary: 'Salaris',
    business: 'Bedrijf of freelance',
    rental: 'Verhuur',
    investment: 'Dividend en rente',
  },
  counts: {
    child_under: 'Jonger dan {{age}}',
    child_between: '{{from}} t/m {{to}}',
    child_disabled: 'Met een beperking',
    hk_children_older: 'Oudere kinderen',
    hk_children_young: 'Geboren in dit of het vorige belastingjaar',
    hk_parents60_home: 'Inwonende ouders van 60 jaar of ouder',
    hk_parents60: 'Elders wonende ouders van 60 jaar of ouder',
    hk_parents55_home: 'Inwonende ouders van 55 t/m 59 jaar',
    hk_parents55: 'Elders wonende ouders van 55 t/m 59 jaar',
    hk_siblings: 'Ongehuwde broers en zussen',
    hk_care_homes: 'Ouders voor wie je een verzorgingshuis betaalt',
    hk_disabled_dependants: 'Van hen met een beperking',
    hk_insured: 'Verzekerde personen',
    dependants: 'Personen die je onderhoudt',
    kr_children_older: 'Geboren in 2016 of eerder',
    kr_children_younger: 'Geboren in 2017 of later',
    kr_newborns: 'Dit belastingjaar geboren of geadopteerd',
    kr_parents: 'Ouders, broers of zussen van 60 jaar of ouder',
    kr_seniors: 'Van hen en jezelf, 70 jaar of ouder',
    kr_disabled: 'Van hen en jezelf, met een beperking of ernstige ziekte',
    kr_university: 'Familie die aan de universiteit studeert, ongeacht het inkomen',
    th_children_first: 'Kinderen',
    th_children_later: 'Tweede of volgend kind, geboren vanaf 2018',
    th_parents: 'Ouders',
    th_disabled_people: 'Mensen met een beperking voor wie je zorgt',
    jp_elders: '70 jaar of ouder',
    jp_elders_home: 'Inwonende ouders van 70 jaar of ouder',
    jp_disabled: 'Met een beperking',
    jp_severe: 'Met een ernstige beperking',
    jp_severe_home: 'Inwonend familielid met een ernstige beperking',
    tw_preschool: 'Je kinderen van 6 jaar of jonger',
    tw_minors: 'Je kinderen van 7 t/m 17 jaar',
    tw_students: 'Kinderen die aan de universiteit studeren',
    tw_others: 'Ouders en anderen die je onderhoudt',
    tw_over70: 'Van je ouders en grootouders, 70 jaar of ouder',
    tw_disabled: 'Van hen en jezelf, met een gehandicaptenkaart',
    tw_in_care: 'Van hen en jezelf, met behoefte aan langdurige zorg',
    gb_children: 'Kinderen',
    ie_courses: 'Opleidingen in het hoger onderwijs waarvoor je collegegeld betaalt',
    ie_incapacitated: 'Kinderen die blijvend niet voor zichzelf kunnen zorgen',
    ie_relatives: 'Familieleden die je onderhoudt',
    ie_insured_children: 'Kinderen op een zorgpolis die je werkgever betaalt',
    ie_blind: 'Jij of je partner, blind',
    us_in_care: 'Kinderen in de dagopvang jonger dan 13 of met een beperking',
    us_dependents: 'Anderen die je onderhoudt',
    us_students: 'Studenten in hun eerste vier jaar hoger onderwijs',
    us_blind: 'Jij of je partner, blind',
    au_children: 'Kinderen die je onderhoudt',
    au_uncovered: 'Maanden zonder particuliere ziekenhuisverzekering',
    ca_disabled_children: 'Van hen met de Disability Tax Credit',
    de_children: 'Kinderen voor wie je kinderbijslag krijgt',
    de_under_14: 'Van wie jonger dan 14',
    de_students: 'Uitwonende meerderjarige kinderen in opleiding',
    de_relatives: 'Hulpbehoevende familieleden die je geld geeft',
    fr_children: 'Kinderen die bij je wonen',
    fr_shared: 'Kinderen in co-ouderschap',
    fr_under_6: 'Van hen jonger dan 6 op 1 januari',
    fr_disabled: 'Jij of huisgenoten met een gehandicaptenkaart',
    fr_elders: 'Jij of je partner, ouder dan 65 of met een beperking',
    fr_adults: 'Meerderjarige kinderen die je onderhoudt en die niet op je aangifte staan',
    es_children: 'Kinderen',
    es_under_3: 'Van wie jonger dan 3',
    es_parents_65: 'Ouders van 65 t/m 74 jaar',
    es_parents_75: 'Ouders van 75 jaar of ouder',
    es_disabled_children: 'Kinderen, 33% t/m 64%',
    es_severe_children: 'Kinderen, 65% of meer',
    es_disabled_parents: 'Ouders, 33% t/m 64%',
    es_severe_parents: 'Ouders, 65% of meer',
    it_parents: 'Inwonende ouders of grootouders',
    pt_shared: 'Kinderen daarvan die de helft van de tijd bij de andere ouder wonen',
    pt_parents: 'Inwonende ouders of grootouders',
    pt_disabled_family: 'Van hen met een beperking van 60% of meer',
    pl_children: 'Kinderen',
    no_special: '12 jaar of ouder met bijzondere zorgbehoeften',
    dk_supported: 'Elders wonende kinderen voor wie je alimentatie betaalt',
    ua_insured:
      'Je echtgenoot, ouders of kinderen voor wie je een levensverzekering of pensioenpremie betaalt',
    br_pupils:
      'Jij en afhankelijke gezinsleden voor wie je schoolgeld betaalt, ook op bevel van de rechter',
    mx_kindergarten: 'Preescolar',
    mx_primary: 'Primaria',
    mx_secondary: 'Secundaria',
    mx_technical: 'Profesional técnico',
    mx_high: 'Bachillerato',
    mx_relatives:
      'Een echtgenoot, ouders, grootouders, kinderen of kleinkinderen met weinig inkomen',
    cn_whole: 'Ik claim de volledige aftrek',
    cn_shared: 'Ieder de helft',
    cn_siblings: 'Broers en zussen',
    cn_months_home: 'Zonder de huur of de lening',
    cn_months_study: 'Zonder de studie',
    cn_months_child: 'Vóór de geboorte van een kind',
    cn_months_elder: 'Voordat je ouder 60 werd',
    ca_infirm:
      'Volwassen familieleden met een laag inkomen die van je afhankelijk zijn door ziekte of een beperking',
  },
  groups: {
    kr_retirement: {
      title: 'Pensioensparen en IRP',
      allowed: 'Je eigen inleg op een pensioenspaarrekening of in een IRP',
      not_allowed: 'Het aandeel van je werkgever\nEen rekening van je partner',
    },
    th_retirement: {
      title: 'Pensioensparen',
      allowed:
        'Provident fund, GPF, RMF en het National Savings Fund\nVoor een lijfrenteverzekering geldt de resterende ruimte',
      not_allowed: 'Bijdragen van je werkgever\nThai ESG, waarvoor een eigen limiet geldt',
    },
    th_life: {
      title: 'Levens- en zorgverzekering',
      allowed: 'Je levensverzekering en je zorgverzekering, samen tot dezelfde limiet',
      not_allowed: 'Polissen voor kinderen\nZorgrekeningen',
    },
    mx_general: {
      title: 'Algemene limiet',
      allowed:
        'Eén gezamenlijke limiet voor zorgkosten, brillen, zorgverzekering, hypotheekrente, schoolbus, uitvaarten en giften',
      not_allowed:
        'Lesgeld, pensioensparen en kosten vanwege een beperking hebben elk een eigen limiet',
    },
    tr_schooling: {
      title: 'Onderwijs en zorg',
      allowed: 'Samen tot een tiende van het inkomen op je aangifte',
      not_allowed: 'Verzekeringspremies, waarvoor een eigen limiet geldt',
    },
  },
  lines: {
    hk_basic: {
      title: 'Basisaftrek',
      allowed: 'Iedereen die in Hongkong belasting betaalt over loon',
    },
    hk_married: {
      title: 'Gehuwdenaftrek',
      allowed: 'Een partner zonder loon\nStellen met een gezamenlijke aanslag',
    },
    hk_child: {
      title: 'Kinderaftrek',
      allowed:
        'Ongehuwde kinderen jonger dan 18\nTot en met 24 jaar bij voltijdonderwijs\nHet dubbele bedrag in de eerste twee belastingjaren',
    },
    hk_single_parent: {
      title: 'Alleenstaandeouderaftrek',
      allowed:
        'Je zorgt als enige of voor het grootste deel voor een kind voor wie je aftrek claimt',
    },
    hk_parent: {
      title: 'Ouders en grootouders',
      allowed: 'Wonen in Hongkong en zijn 55 jaar of ouder\nHet dubbele bedrag als ze bij je wonen',
    },
    hk_sibling: {
      title: 'Broers en zussen',
      allowed:
        'Ongehuwd en voornamelijk door jou verzorgd, met dezelfde leeftijdsgrenzen als voor kinderen',
    },
    hk_disabled: {
      title: 'Aftrek voor eigen beperking',
      allowed: 'Iedereen die recht heeft op de Disability Allowance',
    },
    hk_disabled_dependant: {
      title: 'Naasten met een beperking',
      allowed:
        'Familieleden voor wie je aftrek claimt en die recht hebben op de Disability Allowance',
    },
    hk_education: {
      title: 'Eigen opleiding',
      allowed:
        'Lesgeld voor een werkgerelateerde opleiding bij een erkende aanbieder\nExamengeld voor een beroepskwalificatie',
      not_allowed:
        'Hobbycursussen en privélessen\nKosten die je werkgever of een fonds heeft vergoed',
    },
    hk_rent: {
      title: 'Huur',
      allowed:
        'Huur van je hoofdverblijf met een afgestempeld huurcontract\nBeheerkosten die in de huur zitten',
      not_allowed: 'Sociale huurwoningen\nHuur van familie of je eigen bedrijf',
    },
    hk_home_loan: {
      title: 'Hypotheekrente',
      allowed:
        'Jouw deel van de rente voor de woning waarin je woont\nVoor in totaal 20 belastingjaren',
      not_allowed: 'Aflossingen op de lening\nRente van vóór je verhuizing naar de woning',
    },
    hk_mpf: {
      title: 'MPF-bijdragen',
      allowed: 'Je eigen verplichte bijdrage van 5%\nORSO-bijdragen tot hetzelfde bedrag',
      not_allowed: 'De 5% van je werkgever\nGewone vrijwillige bijdragen',
    },
    hk_vhis: {
      title: 'Vrijwillige zorgverzekering (VHIS)',
      allowed:
        'Premies voor een gecertificeerd VHIS-plan\nPlannen voor je partner, kinderen, ouders of broers en zussen',
      not_allowed:
        'Zorgverzekering die geen gecertificeerd VHIS-plan is\nHet levensverzekeringsdeel van een polis',
    },
    hk_annuity: {
      title: 'Lijfrente en vrijwillige MPF-inleg',
      allowed:
        'Betalingen op je eigen TVC-rekening\nPremies voor een gecertificeerde uitgestelde lijfrente',
      not_allowed: 'Gewone vrijwillige MPF-inleg\nLijfrentes die niet gecertificeerd zijn',
    },
    hk_care_home: {
      title: 'Verzorgingshuis voor ouders',
      allowed: 'Kamer, maaltijden en verpleging in een erkend verzorgingshuis in Hongkong',
      not_allowed:
        'Medische kosten die via het huis worden gefactureerd\nEen ouder voor wie je ook de aftrek claimt',
    },
    hk_fertility: {
      title: 'Vruchtbaarheidsbehandeling',
      allowed:
        'IVF en bijbehorende onderzoeken en medicijnen bij een erkend centrum in Hongkong, met een ondertekend bewijs van dat centrum',
      not_allowed: 'Behandeling buiten Hongkong\nEicellen invriezen zonder medische reden',
    },
    hk_work_costs: {
      title: 'Kosten van je baan',
      allowed:
        'Contributie van één beroepsvereniging die je baan vereist\nWassen van een uniform dat je moet dragen',
      not_allowed: 'Reizen van en naar je werk\nAlles wat je werkgever vergoedt',
    },
    hk_let_interest: {
      title: 'Leningrente op een verhuurde woning',
      allowed: 'Rente op de lening waarmee je de verhuurde woning hebt gekocht',
      not_allowed:
        'Maanden dat de woning leeg stond of je er zelf woonde\nAflossingen op de lening zelf',
    },
    hk_rental_expense: {
      title: 'Onroerendgoedbelasting en gemiste huur',
      allowed:
        'Onroerendgoedbelasting die je als eigenaar betaalde\nHuur die je niet meer kunt innen',
      not_allowed: 'Reparaties en beheerkosten: daarvoor gaat een vijfde van de huur eraf',
    },
    hk_donations: {
      title: 'Giften',
      allowed:
        'Geld aan goede doelen op de lijst van de IRD, of aan de overheid voor een goed doel',
      not_allowed: 'Loterij-, show- en bazaarkaartjes\nGiften onder HK$ 100 in het hele jaar',
    },
    vn_self: {
      title: 'Je eigen aftrek',
      allowed: 'Elke inwoner met loon, voor het hele jaar',
    },
    vn_dependants: {
      title: 'Personen ten laste',
      allowed: 'Elke geregistreerde persoon ten laste, voor het hele jaar',
    },
    vn_insurance: {
      title: 'Verplichte verzekering',
      allowed:
        'Sociale verzekering, zorgverzekering en werkloosheidsverzekering, ingehouden op je loon',
      not_allowed: 'Het aandeel van je werkgever',
    },
    vn_medical: {
      title: 'Medische kosten',
      allowed:
        'Behandeling in Vietnam die op de lijst van de zorgverzekering staat, voor jou of een persoon ten laste\nDe factuur en de kostenlijst van het ziekenhuis',
      not_allowed:
        'Behandeling die niet op die lijst staat, of in het buitenland\nWat de verzekering of je werkgever betaalde\nEen aangifte die je werkgever afhandelt',
    },
    vn_tuition: {
      title: 'Collegegeld en schoolgeld',
      allowed:
        'Kosten van kleuterschool tot universiteit, of van een beroepsopleiding\nVoor jou of een persoon ten laste, met factuur',
      not_allowed:
        'Scholen in het buitenland en kosten die geen onderwijskosten zijn\nEen aangifte die je werkgever afhandelt',
    },
    vn_pension_life: {
      title: 'Pensioen en levensverzekering',
      allowed:
        'Vrijwillige pensioenpolissen en premies voor levensverzekeringen\nWat je werkgever daarvoor voor je inlegt, telt mee voor de limiet',
      not_allowed: 'Zorgverzekering en spaarproducten',
    },
    vn_voluntary_insurance: {
      title: 'Vrijwillige openbare verzekering',
      allowed:
        'Vrijwillige sociale verzekering of zorgverzekering die je zelf koopt\nAansprakelijkheidsverzekering die je beroep vereist',
      not_allowed: 'Particuliere zorgverzekering\nHet deel dat de staat betaalt',
    },
    vn_charity: {
      title: 'Giften',
      allowed:
        'Door de staat erkende goededoelen- en studiefondsen\nTehuizen voor kinderen, mensen met een beperking of ouderen',
      not_allowed: 'Geld dat je rechtstreeks aan een persoon geeft',
    },
    vn_hardship: {
      title: 'Ramp en ernstige ziekte',
      allowed:
        'Herstel na brand, overstroming of ongeval\nBehandeling van een ernstige ziekte op de lijst, zodra de belastingdienst akkoord is',
      not_allowed: 'Kosten die je ook als medische kosten claimt\nWat de verzekering dekte',
    },
    kr_employment: {
      title: 'Werknemersaftrek',
      allowed: 'Iedereen met loon, volgens een loonschaal',
    },
    kr_people: {
      title: 'Jij en je gezin',
      allowed:
        'Jijzelf, een partner, ouders en kinderen met weinig inkomen\nMeer bij 70 jaar of ouder, een beperking, of als alleenstaande ouder',
    },
    kr_family_credit: {
      title: 'Kinderen en huwelijk',
      allowed:
        'Kinderen geboren tot en met 2016\nEen geboorte, adoptie of huwelijk in het jaar, als de wet daarvoor iets geeft',
    },
    kr_pension: {
      title: 'Nationaal pensioen',
      allowed: 'Je eigen aandeel, volgens je loonbewijs',
      not_allowed: 'Het aandeel van je werkgever',
    },
    kr_social: {
      title: 'Zorg- en werkloosheidsverzekering',
      allowed:
        'Je eigen aandeel in de zorgverzekering, de langdurige zorg en de werkloosheidsverzekering',
      not_allowed: 'Het aandeel van je werkgever',
    },
    kr_credit_card: {
      title: 'Creditcard',
      allowed:
        'Dagelijkse uitgaven boven een kwart van je loon\nDe kaarten van je partner, ouders en kinderen, als zij weinig verdienen\nVanaf 2027 ook bus- en treinkaartjes',
      not_allowed:
        'Nutsvoorzieningen, belastingen en nieuwe auto’s\nSchoolgeld, uitgaven in het buitenland of de kaart van een broer of zus',
    },
    kr_debit_card: {
      title: 'Pinpas en contantbonnen',
      allowed:
        'Pinpassen en contant geld met een contantbon (현금영수증)\nVanaf 2027 ook bus- en treinkaartjes',
      not_allowed:
        'Nutsvoorzieningen, belastingen en nieuwe auto’s\nWat je al als huur of verzekering meetelt',
    },
    kr_culture: {
      title: 'Cultuur en sport',
      allowed: 'Boeken, films, voorstellingen en musea\nEntree voor sportschool en zwembad',
      not_allowed:
        'Lessen en personal training\nBoeken die je betaalde met een kaart die hierboven al meetelt\nHet hogere tarief in 2026, bij loon boven ₩ 70 miljoen',
    },
    kr_market: {
      title: 'Traditionele markten',
      allowed: 'Aankopen op een geregistreerde traditionele markt',
      not_allowed: 'Supermarkten en webwinkels',
    },
    kr_transport: {
      title: 'Openbaar vervoer',
      allowed: 'Bussen, metro en treinen',
      not_allowed: 'Taxi’s en vliegtickets',
    },
    kr_housing_savings: {
      title: 'Woningspaarrekening',
      allowed: 'Stortingen op een 주택청약종합저축-rekening',
      not_allowed:
        'Een rekening die vroegtijdig is opgeheven\nEen huishouden met een eigen woning, of loon boven ₩ 70 miljoen',
    },
    kr_jeonse: {
      title: 'Jeonse-lening',
      allowed: 'Aflossingen en rente op een lening voor je borg',
      not_allowed: 'Een lening die meer dan drie maanden na je verhuizing is afgesloten',
    },
    kr_mortgage: {
      title: 'Hypotheekrente',
      allowed: 'Rente op je eigen lening voor je enige woning',
      not_allowed:
        'Aflossingen op de lening zelf\nEen tweede woning, of een woning boven de prijsgrens\nVanaf 2027 een nieuwe lening voor een woning waarin je niet woont',
    },
    kr_rent: {
      title: 'Maandelijkse huur',
      allowed:
        'Huur voor een flat, officetel of goshiwon waar je staat ingeschreven\nOverschrijvingen en het huurcontract als bewijs\nVanaf 2027 krijgen jonge werknemers 17%, dat telt hier niet mee',
      not_allowed:
        'De borg\nLoon boven ₩ 80 miljoen, of inkomen van alle soorten boven ₩ 70 miljoen\nEen woning groter dan 85 m² met een officiële prijs boven ₩ 400 miljoen\nHuur die al als kaartuitgave meetelt',
    },
    kr_umbrella: {
      title: 'Gele Paraplu',
      allowed: 'Betalingen aan 노란우산 door zelfstandigen',
      not_allowed: 'Betalingen voor een ander',
    },
    kr_growth_fund: {
      title: 'Nationaal groeifonds',
      allowed: 'Stortingen op de 국민성장펀드-rekening sinds mei 2026',
      not_allowed:
        'Geld dat binnen drie jaar is opgenomen\nIedereen die in een van de laatste drie jaar meer dan ₩ 20 miljoen rente en dividend had',
    },
    kr_medical_self: {
      title: 'Medisch: jij, 65+, jonge kinderen',
      allowed:
        'Ziekenhuis en medicijnen voor jou, iedereen van 65 jaar of ouder, kinderen jonger dan 6 op 1 januari, of een familielid met een beperking\nEen bril en een kraamcentrum, tot de limiet',
      not_allowed: 'Wat de verzekering terugbetaalde\nCosmetische chirurgie en supplementen',
    },
    kr_medical_family: {
      title: 'Medisch: rest van het gezin',
      allowed: 'Ziekenhuis en medicijnen voor een partner, kinderen en anderen die je onderhoudt',
      not_allowed: 'Wat de verzekering terugbetaalde\nCosmetische chirurgie en supplementen',
    },
    kr_fertility: {
      title: 'Vruchtbaarheidsbehandeling',
      allowed: 'Behandeling en voorgeschreven medicijnen bij onvruchtbaarheid',
      not_allowed: 'Kosten die een openbare regeling betaalde',
    },
    kr_education_self: {
      title: 'Je eigen opleiding',
      allowed:
        'Universiteit, postdoctorale opleiding en erkende beroepsopleiding\nAflossingen op je eigen studielening',
      not_allowed: 'Taal- en hobbycursussen\nWat je werkgever betaalde',
    },
    kr_education_school: {
      title: 'School en kleuterschool',
      allowed:
        'Kosten, maaltijden en uniformen, tot een limiet per kind\nKleuterschool, en kunst- of sportlessen voor de jongsten',
      not_allowed: 'Particuliere bijlesinstituten voor scholieren',
    },
    kr_education_university: {
      title: 'Collegegeld voor familie',
      allowed: 'Collegegeld voor een kind, partner, broer of zus, ongeacht hun inkomen',
      not_allowed:
        'Postdoctorale opleiding voor het gezin\nWat een beurs of de eigen lening van de student betaalde',
    },
    kr_insurance: {
      title: 'Verzekering',
      allowed: 'Leven-, ongevallen- en autoverzekering voor jou of een persoon ten laste',
      not_allowed: 'Spaarpolissen\nPolissen op iemand die geen persoon ten laste is',
    },
    kr_pension_savings: {
      title: 'Pensioensparen',
      allowed: 'Je eigen stortingen op een 연금저축-rekening',
      not_allowed: 'De rekening van een partner',
    },
    kr_irp: {
      title: 'Pensioenrekening (IRP)',
      allowed:
        'Je eigen stortingen op een IRP- of DC-regeling\nVanaf 2027 krijgen jonge werknemers 15%, dat telt hier niet mee',
      not_allowed: 'Het aandeel van je werkgever',
    },
    kr_donations: {
      title: 'Giften',
      allowed: 'Geregistreerde goede doelen en vakbondscontributie',
      not_allowed: 'Familieverenigingen en reünies van school',
    },
    kr_hometown: {
      title: 'Gift aan je geboortestreek',
      allowed:
        'Je eigen gift aan een gemeente waar je niet woont\nVanaf 2027 leveren giften aan sommige regio’s meer op, dat telt hier niet mee',
      not_allowed: 'Een gift op andermans naam',
    },
    kr_political: {
      title: 'Politieke gift',
      allowed: 'Je eigen gift aan een partij of het fonds van haar aanhangers',
      not_allowed: 'Een gift van een bedrijf',
    },
    th_expenses: {
      title: 'Kosten van loondienst',
      allowed: 'Loon en vergoedingen als freelancer: de helft ervan, tot een limiet',
    },
    th_senior: {
      title: '65 jaar of ouder, of met een beperking',
      allowed: 'Wordt eerst van je inkomen afgetrokken',
    },
    th_self: {
      title: 'Persoonlijke aftrek',
      allowed: 'Iedereen die aangifte doet',
    },
    th_spouse: {
      title: 'Partner',
      allowed: 'Een wettelijke partner zonder inkomen, of bij een gezamenlijke aangifte',
    },
    th_children: {
      title: 'Kinderen',
      allowed: 'Meer vanaf het tweede kind, geboren vanaf 2018',
    },
    th_parents: {
      title: 'Ouders',
      allowed: 'Vanaf 60 jaar met weinig inkomen, eenmaal per ouder',
    },
    th_disabled: {
      title: 'Personen ten laste met een beperking',
      allowed: 'Mensen bij wie op de beperkingspas jij als verzorger staat',
    },
    th_social: {
      title: 'Sociale zekerheid',
      allowed: 'Je eigen bijdragen op grond van artikel 33, 39 of 40',
      not_allowed: 'Het aandeel van je werkgever',
    },
    th_provident_fund: {
      title: 'Voorzieningsfonds',
      allowed: 'Je eigen stortingen in een voorzieningsfonds of een particulier fonds voor leraren',
      not_allowed: 'De bijdragen van je werkgever',
    },
    th_life: {
      title: 'Levensverzekering',
      allowed: 'Thaise polissen met een looptijd van tien jaar of langer',
      not_allowed:
        'Aanvullende dekkingen\nPolissen die elk jaar meer dan een vijfde van de premie uitkeren',
    },
    th_health: {
      title: 'Zorgverzekering',
      allowed: 'Je eigen zorgpolis',
      not_allowed: 'Medische rekeningen\nDe polis van een partner of kind',
    },
    th_parents_health: {
      title: 'Zorgverzekering van je ouders',
      allowed:
        'Zorgpolissen voor ouders met weinig inkomen\nEén limiet voor allemaal, gedeeld met broers en zussen die betalen',
      not_allowed: 'De ouders van je partner, als je partner inkomen heeft',
    },
    th_rmf: {
      title: 'RMF',
      allowed: 'Dit jaar gekochte aandelen, vijf jaar aangehouden en tot je 55e',
      not_allowed: 'Aandelen die uit een voorzieningsfonds zijn overgezet',
    },
    th_annuity: {
      title: 'Lijfrenteverzekering',
      allowed:
        'Lijfrenteverzekeringen van tien jaar of langer die uitkeren vanaf 55 jaar\nZe gebruiken eerst de ruimte die onder de levensverzekering overblijft',
      not_allowed: 'Gewone levensverzekering',
    },
    th_nsf: {
      title: 'Nationaal spaarfonds',
      allowed: 'Je eigen stortingen in กอช.',
      not_allowed: 'De bijdragen van de staat',
    },
    th_thai_esg: {
      title: 'Thai ESG',
      allowed: 'Aandelen gekocht uiterlijk 31 december en zo lang aangehouden als vereist',
      not_allowed: 'SSF en gewone fondsen',
    },
    th_mortgage: {
      title: 'Rente op woninglening',
      allowed:
        'Rente op een lening met je woning als onderpand, waarin je woont\nGelijk verdeeld over medeleners',
      not_allowed: 'Aflossingen op de lening zelf',
    },
    th_maternity: {
      title: 'Prenatale zorg en bevalling',
      allowed: 'Controles, medicijnen en de bevalling, met bonnen',
      not_allowed: 'Wat de sociale zekerheid of verzekering betaalde',
    },
    th_solar: {
      title: 'Zonnepanelen op het dak',
      allowed:
        'Eén installatie aangesloten op het net tot 10 kW bij je woning, met een e-Tax-factuur',
      not_allowed: 'Installaties zonder netaansluiting\nPapieren facturen',
    },
    th_flood_home: {
      title: 'Overstromingsherstel: woning',
      allowed:
        'Herstel en materialen na een overstroming vanaf 15 mei, in een uitgeroepen rampgebied',
      not_allowed: 'Meubels en apparaten die niet vastzitten\nSchade buiten een uitgeroepen gebied',
    },
    th_flood_car: {
      title: 'Overstromingsherstel: auto',
      allowed:
        'Herstel van een auto of motor na een overstroming vanaf 15 mei, in een uitgeroepen rampgebied',
      not_allowed: 'Schade buiten een uitgeroepen gebied',
    },
    th_new_home: {
      title: 'Een nieuwe woning bouwen',
      allowed:
        'Wat je van 9 april 2024 tot en met 31 december 2025 betaalde aan een bouwer met btw-registratie, in het jaar dat het huis klaar is\nAlleen hele miljoenen tellen',
      not_allowed:
        'Alles wat sinds januari 2026 is betaald\nWerk dat buiten die periode is begonnen, en verbouwing',
    },
    th_art: {
      title: 'Thaise kunst',
      allowed:
        'Beeldende kunst van nationale kunstenaars, Silpathorn-kunstenaars of geregistreerde kunstenaars, met een belastingfactuur',
      not_allowed: 'Werk van andere kunstenaars, en souvenirs',
    },
    th_political: {
      title: 'Gift aan een politieke partij',
      allowed:
        'Giften van Thaise onderdanen aan een geregistreerde partij\nVanaf 2027 alleen via e-Donation',
      not_allowed: 'Giften van een bedrijf',
    },
    th_donations_double: {
      title: 'Giften die dubbel tellen',
      allowed:
        'Scholen, universiteiten, staatsziekenhuizen, sportorganisaties en fondsen op de lijst\nAlleen via e-Donation',
      not_allowed: 'Een gift die je hieronder al meetelt',
    },
    th_donations: {
      title: 'Andere giften',
      allowed: 'Tempels, stichtingen en goede doelen, via e-Donation',
      not_allowed:
        'Papieren bewijzen daarvan sinds januari 2026\nGiften van een partner, als je partner geen inkomen heeft',
    },
    jp_employment: {
      title: 'Werknemersaftrek',
      allowed: 'Iedereen met loon, volgens een schaal',
    },
    jp_basic: {
      title: 'Basisaftrek',
      allowed: 'Iedereen, minder naarmate het inkomen stijgt',
    },
    jp_spouse: {
      title: 'Partner',
      allowed:
        'Een wettelijke partner met weinig loon, zolang je eigen inkomen ¥ 10 miljoen of minder is',
    },
    jp_relatives: {
      title: 'Personen ten laste',
      allowed:
        'Familieleden van 16 jaar of ouder met weinig inkomen\nMeer van 19 tot 22 jaar, en vanaf 70',
    },
    jp_disability: {
      title: 'Beperking',
      allowed:
        'Jij, of een partner of familielid dat je onderhoudt en dat hooguit ¥ 1,36 miljoen verdient\nEen beperkingsbewijs, of vanaf 65 jaar de erkenning door de gemeente',
    },
    jp_alone: {
      title: 'Alleenstaande ouder of weduwe',
      allowed: 'Alleen een kind opvoeden, of weduwe, met een inkomen tot ¥ 5 miljoen',
    },
    jp_working_student: {
      title: 'Werkstudent',
      allowed: 'Studenten met een klein eigen inkomen',
    },
    jp_social: {
      title: 'Sociale verzekering',
      allowed:
        'Pensioen-, zorg-, verpleeg- en werkloosheidspremies die je betaalde\nOok die van je gezin, als jij ze betaalde',
      not_allowed: 'Premies die op het pensioen van een familielid zijn ingehouden',
    },
    jp_ideco: {
      title: 'iDeCo',
      allowed: 'Je eigen betalingen die in het kalenderjaar zijn afgeschreven',
      not_allowed:
        'Betalingen op de iDeCo van een partner\nDe bijdragen van je werkgever, die ook je eigen limiet verlagen',
    },
    jp_mutual_aid: {
      title: 'Onderlinge hulp voor kleine bedrijven',
      allowed: 'Je eigen betalingen aan 小規模企業共済',
      not_allowed: 'Betalingen voor een ander',
    },
    jp_life: {
      title: 'Levensverzekering',
      allowed: 'Premies volgens het bewijs van de verzekeraar, contracten vanaf 2012',
      not_allowed:
        'Winstuitkeringen van de polis die je ontving\nSpaarpolissen van minder dan vijf jaar',
    },
    jp_life_medical: {
      title: 'Medische en zorgverzekering',
      allowed: 'Ziekenhuis-, kanker- en zorgpolissen, contracten vanaf 2012',
      not_allowed: 'Openbare zorgverzekering, die hierboven staat',
    },
    jp_life_pension: {
      title: 'Particuliere pensioenverzekering',
      allowed: 'Polissen met de pensioenclausule (税制適格特約)',
      not_allowed: 'Variabele lijfrentes zonder die clausule',
    },
    jp_earthquake: {
      title: 'Aardbevingsverzekering',
      allowed: 'Dekking voor de woning waarin je woont en je spullen',
      not_allowed: 'Het brandverzekeringsdeel',
    },
    jp_medical: {
      title: 'Medische kosten',
      allowed:
        'Behandeling, voorgeschreven medicijnen en tandzorg voor het gezin waarmee je samenwoont\nTrein of bus naar het ziekenhuis',
      not_allowed: 'Controles en vitamines\nBenzine en parkeren',
    },
    jp_self_medication: {
      title: 'Zelfmedicatie',
      allowed: 'Medicijnen met het merkteken van deze regeling, bij een apotheek',
      not_allowed:
        'Samen met medische kosten: er telt er maar één van beide\nEen jaar zonder controle of vaccinatie',
    },
    jp_casualty: {
      title: 'Ramp en diefstal',
      allowed: 'Wat een ramp of diefstal je kostte, na verzekering',
      not_allowed: 'Fraude\nVakantiehuizen en kostbaarheden',
    },
    jp_donations: {
      title: 'Furusato en andere giften',
      allowed:
        'Furusato nozei, en giften aan erkende organisaties\nHet grootste deel van furusato nozei gaat af van de gemeentebelasting van volgend jaar, dat zie je hier niet',
      not_allowed:
        'Giften via het one-stopsysteem, als je geen aangifte doet\nBetalingen om op een school te komen',
    },
    jp_npo: {
      title: 'Giften aan erkende NPO’s',
      allowed:
        'Erkende NPO’s en organisaties van algemeen belang, als de heffingskorting gunstiger is dan de aftrek',
      not_allowed: 'Furusato-giften\nEen gift die je hierboven al meetelt',
    },
    jp_home_loan: {
      title: 'Heffingskorting woninglening',
      allowed:
        'Het saldo van de lening aan het eind van het jaar, volgens de verklaring van je kredietverstrekker\nWat daarvan overblijft gaat af van de gemeentebelasting, dat zie je hier niet',
      not_allowed:
        'Leningen van familie of met een looptijd onder tien jaar\nEen jaar waarin je niet in de woning woont',
    },
    tw_interest: {
      title: 'Bankrente',
      allowed: 'Rente op bankdeposito’s, vóór belasting',
      not_allowed:
        'Rente op een postspaarboekje\nRente op obligaties en schatkistpapier, bij de bron belast',
    },
    tw_dividends: {
      title: 'Dividend',
      allowed: 'Dividend van Taiwanese bedrijven, vóór belasting',
      not_allowed: 'Dividend uit het buitenland',
    },
    tw_exemption: {
      title: 'Vrijstellingen',
      allowed:
        'Jij, je partner en elke persoon ten laste\nMeer vanaf 70, en voor je eigen minderjarige kinderen',
    },
    tw_standard: {
      title: 'Standaardaftrek',
      allowed: 'Iedereen die niet meer specificeert',
    },
    tw_salary: {
      title: 'Loonaftrek',
      allowed: 'Elke verdiener met loon',
    },
    tw_savings: {
      title: 'Spaaraftrek',
      allowed: 'Rente op bankdeposito’s, voor het huishouden',
    },
    tw_disability: {
      title: 'Beperking',
      allowed: 'Iedereen in het huishouden met een beperkingspas',
    },
    tw_preschool: {
      title: 'Kinderen tot en met 6 jaar',
      allowed: 'Je eigen kinderen van 6 jaar of jonger, meer vanaf het tweede',
    },
    tw_care: {
      title: 'Langdurige zorg',
      allowed:
        'Zorgniveau 2 tot 8 waarbij je zorg gebruikt, 90 dagen in een verzorgingshuis, of recht op een buitenlandse verzorger\nTot een deel van je inkomen tegen 20% wordt belast, of dividend tegen 28%',
    },
    tw_living: {
      title: 'Verschil in basislevensonderhoud',
      allowed: 'Het deel van de basale levenskosten dat je andere aftrekposten niet dekken',
    },
    tw_rent: {
      title: 'Huur',
      allowed: 'Huur voor je woning, of die van een studerend kind\nEen studentenhuis',
      not_allowed:
        'Het deel dat een huursubsidie dekt\nEen woning voor het bedrijf, of in het buitenland',
    },
    tw_tuition: {
      title: 'Collegegeld',
      allowed: 'Kosten voor een kind op de universiteit of hogeschool, ook in het buitenland',
      not_allowed:
        'Je eigen collegegeld of dat van je echtgenoot\nDe open universiteit, en de eerste drie jaar van een vijfjarig college\nWat de overheid daarvan betaalde',
    },
    tw_social: {
      title: 'Zorg- en sociale verzekering',
      allowed:
        'Nationale ziektekosten-, arbeids- en pensioenverzekering voor jou, je echtgenoot, ouders en kinderen',
      not_allowed: 'Het aandeel van je werkgever',
    },
    tw_insurance: {
      title: 'Leven- en zorgverzekering',
      allowed: 'Leven-, medische en ongevallenpolissen, tot een limiet per verzekerde',
      not_allowed: 'Auto- en woningverzekering\nPolissen op broers en zussen',
    },
    tw_medical: {
      title: 'Medisch en bevalling',
      allowed:
        'Openbare ziekenhuizen en klinieken, of die met een contract met de zorgverzekering, voor iedereen in het huishouden',
      not_allowed: 'Wat de verzekering betaalde\nCosmetische behandeling en kraamcentra',
    },
    tw_mortgage: {
      title: 'Rente op woninglening',
      allowed:
        'Rente op de bankhypotheek voor je eigen woning, waar een van jullie op staat ingeschreven, boven je spaaraftrek',
      not_allowed: 'Verbouwing en consumptieve leningen\nEen woning die je verhuurt',
    },
    tw_disaster: {
      title: 'Rampschade',
      allowed:
        'Schade door een tyfoon, aardbeving of brand, met de verklaring van de belastingdienst',
      not_allowed: 'Wat verzekering of rampengeld dekte',
    },
    tw_charity: {
      title: 'Giften aan goede doelen',
      allowed: 'Geregistreerde goede doelen, stichtingen en culturele verenigingen',
      not_allowed: 'Giften aan een persoon\nNiet-geregistreerde groepen',
    },
    tw_government: {
      title: 'Giften aan de overheid',
      allowed: 'Overheidsinstanties en de krijgsmacht',
      not_allowed: 'Particuliere goede doelen',
    },
    tw_political: {
      title: 'Politieke giften',
      allowed:
        'Geregistreerde kandidaten, tot NT$ 100.000 per kandidaat, partijen en politieke groepen',
      not_allowed: 'Partijen met minder dan 1% van de stemmen bij de laatste verkiezing',
    },
    gb_interest: {
      title: 'Spaarrente',
      allowed: 'Rente van banken en building societies',
      not_allowed: 'Rente op een ISA',
    },
    gb_dividends: {
      title: 'Dividend',
      allowed: 'Dividend van aandelen en fondsen',
      not_allowed: 'Dividend binnen een ISA of pensioen',
    },
    gb_personal: {
      title: 'Personal Allowance',
      allowed: 'Iedereen, minder zodra je inkomen boven £ 100.000 komt',
    },
    gb_marriage: {
      title: 'Marriage Allowance',
      allowed:
        'Overgedragen door een echtgenoot of geregistreerd partner, zolang je het basistarief betaalt (in Schotland tot het middentarief)',
    },
    gb_blind: {
      title: 'Blind Person’s Allowance',
      allowed:
        'Iedereen die als ernstig slechtziend is geregistreerd\nIn Schotland en Noord-Ierland iedereen die geen werk kan doen waarvoor je moet kunnen zien',
    },
    gb_subscriptions: {
      title: 'Beroepscontributies',
      allowed: 'Organisaties op List 3 van HMRC, zoals een register voor verpleegkundigen',
      not_allowed: 'Lidmaatschap voor het leven\nContributies die je werkgever betaalde',
    },
    gb_uniform: {
      title: 'Uniform en gereedschap',
      allowed:
        'Het vaste bedrag van HMRC voor jouw beroep, of wassen en herstellen dat je zelf betaalde',
      not_allowed: 'Gewone kleding, ook als je die alleen voor je werk draagt',
    },
    gb_mileage: {
      title: 'Zakelijke mijlen',
      allowed:
        'Het tarief van HMRC per mijl naar klanten of andere locaties, min wat je werkgever betaalde',
      not_allowed:
        'Woon-werkverkeer\nBrandstof bovenop het tarief, of een bedrijfsauto\nHet volle tarief boven 10.000 mijl per jaar: vanaf dat punt 25 pence, vanaf april 2027 35 pence',
    },
    gb_travel: {
      title: 'Zakelijke reizen en apparatuur',
      allowed: 'Treinen, hotels en apparatuur uitsluitend voor je werk',
      not_allowed: 'Woon-werkverkeer\nWat je werkgever terugbetaalde',
    },
    gb_home_working: {
      title: 'Thuiswerken',
      allowed: 'Een vast bedrag per week als je baan geen kantoor heeft dat je kunt gebruiken',
      not_allowed: 'Zelf kiezen om thuis te werken',
    },
    gb_pension: {
      title: 'Pensioenpremies',
      allowed: 'Wat je uit belast loon in een persoonlijk pensioen stortte',
      not_allowed:
        'Netto-loon- en salarisruilregelingen: al van je loon af\nHet deel van je werkgever\nMeer dan £ 60.000 per jaar in totaal, zonder ongebruikte ruimte uit de afgelopen drie jaar',
    },
    gb_pension_gross: {
      title: 'Pensioen zonder belastingvoordeel',
      allowed: 'Betalingen aan een regeling die zelf niets bijstort',
      not_allowed: 'Alles wat je aanbieder al heeft aangevuld',
    },
    gb_finance: {
      title: 'Leningrente van een verhuurder',
      allowed: 'Hypotheekrente en leningkosten voor woningen die je verhuurt',
      not_allowed: 'Aflossingen op de lening zelf',
    },
    gb_eis: {
      title: 'EIS-aandelen',
      allowed: 'Nieuwe aandelen met een EIS3-certificaat',
      not_allowed: 'Aandelen van je eigen werkgever',
    },
    gb_seis: {
      title: 'SEIS-aandelen',
      allowed: 'Nieuwe aandelen met een SEIS3-certificaat',
      not_allowed: 'Aandelen die je van iemand anders kocht',
    },
    gb_vct: {
      title: 'VCT-aandelen',
      allowed: 'Nieuwe aandelen in een Venture Capital Trust',
      not_allowed: 'Aandelen die je van iemand anders kocht',
    },
    gb_gift_aid: {
      title: 'Gift Aid-giften',
      allowed: 'Giften met een Gift Aid-verklaring',
      not_allowed: 'Toegangskaarten, loten en goederen',
    },
    gb_shares: {
      title: 'Aandelen of grond aan een goed doel',
      allowed: 'Beursgenoteerde aandelen of Britse grond die je aan een goed doel schonk',
      not_allowed: 'Giften aan een sportclub',
    },
    ie_dividends: {
      title: 'Dividend',
      allowed: 'Iers dividend vóór de 25% die ervan wordt ingehouden: die 25% telt als betaald',
      not_allowed:
        'Dividend uit het buitenland: dat is ander inkomen\nDepositorente en Ierse fondsen, apart belast',
    },
    ie_personal: {
      title: 'Persoonlijke heffingskorting',
      allowed: 'Iedereen, tweemaal voor een stel dat samen wordt belast',
    },
    ie_work_credit: {
      title: 'Heffingskorting werknemer en arbeid',
      allowed: 'Ieder van jullie met loon of winst',
    },
    ie_widowed: {
      title: 'Heffingskorting weduwe of weduwnaar',
      allowed: 'Een weduwe of weduwnaar zonder de heffingskorting voor alleenstaande ouders',
    },
    ie_single_parent: {
      title: 'Heffingskorting alleenstaande ouder',
      allowed: 'Een kind dat bij je woont, en een bredere standaardschijf',
    },
    ie_home_carer: {
      title: 'Heffingskorting thuiszorger',
      allowed: 'Een partner die thuis zorgt, als dit gunstiger is dan de bredere schijf',
    },
    ie_incapacitated: {
      title: 'Kind met een arbeidsbeperking',
      allowed: 'Elk kind dat blijvend niet in zijn eigen onderhoud kan voorzien',
    },
    ie_relatives: {
      title: 'Onderhouden familieleden',
      allowed: 'Familieleden met een klein inkomen die je onderhoudt',
    },
    ie_age: {
      title: 'Leeftijdskorting',
      allowed: 'Jij of je partner, 65 jaar of ouder',
    },
    ie_blind: {
      title: 'Heffingskorting voor blinden',
      allowed: 'Met een verklaring van een oogarts',
    },
    ie_landlord: {
      title: 'Aftrek huurinkomsten',
      allowed: 'Een vijfde van je huurwinst, tot een limiet',
    },
    ie_health: {
      title: 'Zorgkosten',
      allowed:
        'Rekeningen van huisarts, specialist en ziekenhuis, voorgeschreven medicijnen\nKronen, wortelkanaalbehandelingen en beugels, met Form Med 2',
      not_allowed:
        'Vullingen, gebitsreiniging, oogtesten en brillen\nWat de verzekering terugbetaalde',
    },
    ie_rent: {
      title: 'Huur',
      allowed: 'Je woning, of die van een studerend kind tijdens de collegeperiode',
      not_allowed:
        'Borgsommen en rekeningen\nHuurcontracten met HAP of RAS, of met een familielid als verhuurder',
    },
    ie_tuition: {
      title: 'Collegegeld',
      allowed:
        'Collegegeld en de bijdrage van de student\nAlleen het deel boven een jaarbedrag telt',
      not_allowed: 'Inschrijf- en examengeld\nWat een beurs of werkgever betaalde',
    },
    ie_mortgage: {
      title: 'Hypotheekrente',
      allowed:
        'Hoeveel meer rente je betaalde dan in 2022, op je hoofdverblijf\nEen saldo van € 80.000 tot € 500.000 eind 2022',
      not_allowed: 'Verhuurde woning\nAlle rente: alleen de stijging telt',
    },
    ie_employer_insurance: {
      title: 'Zorgverzekering via je werk',
      allowed: 'De premie die je werkgever voor jou en je gezin betaalde',
      not_allowed: 'Een polis die je zelf betaalt: die is al goedkoper',
    },
    ie_pension: {
      title: 'Pensioenpremies',
      allowed: 'AVC’s, een PRSA of RAC die je zelf betaalde',
      not_allowed:
        'Wat de loonadministratie al vóór belasting inhield\nDe bijdragen van je werkgever\nMy Future Fund',
    },
    ie_flat_rate: {
      title: 'Vaste kostenvergoeding',
      allowed:
        'Het vaste bedrag voor je beroep op de lijst van Revenue, zoals verpleegkundige of leraar',
      not_allowed: 'Beroepen die niet op de lijst staan',
    },
    ie_remote: {
      title: 'Thuiswerken',
      allowed: 'Stroom, verwarming en breedband voor de dagen dat je thuis werkte',
      not_allowed: 'Laptops en meubels\nWat je werkgever daaraan bijdroeg',
    },
    ie_work_costs: {
      title: 'Andere werkkosten',
      allowed: 'Wettelijke registratie, gereedschap en uniformen die je baan vereist',
      not_allowed: 'Woon-werkverkeer, cursussen en vakbondscontributie',
    },
    ie_nursing_home: {
      title: 'Verpleeghuis',
      allowed: 'Kosten voor zorg met verpleging dag en nacht',
      not_allowed: 'Het deel van de HSE in Fair Deal',
    },
    ie_carer: {
      title: 'Een verzorger in dienst',
      allowed: 'Iemand die je in dienst hebt voor de zorg voor een familielid met een beperking',
      not_allowed: 'Huishoudelijk personeel\nKosten die de HSE betaalde',
    },
    ie_income_protection: {
      title: 'Inkomensverzekering',
      allowed: 'Erkende polissen die je loon vervangen als je ziek bent',
      not_allowed: 'Premies die de loonadministratie al vóór belasting inhield',
    },
    ie_maintenance: {
      title: 'Alimentatie',
      allowed: 'Betalingen aan een ex-partner op grond van een rechterlijk bevel of akte',
      not_allowed: 'Betalingen voor kinderen\nVrijwillige betalingen',
    },
    us_interest: {
      title: 'Rente en gewoon dividend',
      allowed: 'Bankrente en dividend dat tegen je gewone tarief wordt belast',
      not_allowed: 'Rente op gemeenteobligaties',
    },
    us_dividends: {
      title: 'Gekwalificeerd dividend en winst',
      allowed: 'Vak 1b van je 1099-DIV\nWinst op bezittingen die je langer dan een jaar hield',
      not_allowed: 'Winst op bezittingen die je een jaar of korter hield',
    },
    us_standard: {
      title: 'Standaardaftrek',
      allowed: 'Iedereen die niet meer specificeert\nMeer vanaf 65, of als je blind bent',
    },
    us_senior: {
      title: 'Aftrek voor ouderen',
      allowed: 'Jij of je partner, 65 jaar of ouder, minder bij een hoger inkomen',
    },
    us_se_half: {
      title: 'Helft van de zelfstandigenbelasting',
      allowed: 'Iedereen die zelfstandigenbelasting betaalt',
    },
    us_qbi: {
      title: 'Aftrek bedrijfsinkomen',
      allowed:
        'Een vijfde van je bedrijfswinst\nMinder boven ongeveer $ 200.000 inkomen ($ 400.000 voor een stel) zonder personeel, en het minst in recht, gezondheidszorg, advies of financiën',
    },
    us_children: {
      title: 'Heffingskorting kinderen',
      allowed:
        'Kinderen onder 17 met een Social Security-nummer\nEen kleiner bedrag voor andere personen ten laste',
    },
    us_earned_income: {
      title: 'Heffingskorting op arbeidsinkomen',
      allowed:
        'Lager loon of lagere winst, meestal met kinderen\nZonder kinderen van 25 tot 64 jaar\nWordt ook uitbetaald als je geen belasting verschuldigd bent',
    },
    us_charity: {
      title: 'Giften',
      allowed:
        'Gift met kaart, cheque of via de loonadministratie aan een goed doel\nSommige tellen mee zonder specificeren',
      not_allowed: 'Giften aan personen of politieke campagnes\nLoten',
    },
    us_goods: {
      title: 'Geschonken goederen',
      allowed:
        'Kleding, meubels en andere spullen aan een goed doel, tegen de waarde van nu\nAandelen die je langer dan een jaar hield, tot 30% van je inkomen',
      not_allowed: 'Je tijd\nSpullen in slechte staat',
    },
    us_mortgage: {
      title: 'Hypotheekrente',
      allowed:
        'Rente over maximaal $ 750.000 die je leende om je woning te kopen, te bouwen of te verbeteren',
      not_allowed:
        'Aflossingen op de lening zelf\nLeningen op de overwaarde die je aan iets anders uitgaf',
    },
    us_salt: {
      title: 'Belastingen van staat en gemeente',
      allowed: 'Inkomsten- of omzetbelasting van de staat, en onroerendgoedbelasting',
      not_allowed: 'Federale belastingen en loonbelasting\nVergoedingen voor diensten',
    },
    us_medical: {
      title: 'Medische kosten',
      allowed: 'Artsen, tandartsen, recepten en premies die je zelf betaalde',
      not_allowed: 'Cosmetische chirurgie\nPremies die vóór belasting van je loon zijn ingehouden',
    },
    us_ira: {
      title: 'Traditionele IRA',
      allowed: 'Betalingen voor het jaar, tot de uiterste aangiftedatum',
      not_allowed: 'Roth IRA- en 401(k)-betalingen',
    },
    us_student_loan: {
      title: 'Rente op studieschuld',
      allowed: 'Rente op je 1098-E',
      not_allowed: 'Aflossingen op de lening zelf\nLeningen van familie',
    },
    us_hsa: {
      title: 'Gezondheidsspaarrekening',
      allowed: 'Wat je zelf inlegde',
      not_allowed: 'Wat je werkgever of de loonadministratie inlegde\nMaanden met Medicare',
    },
    us_educator: {
      title: 'Kosten voor leraren',
      allowed: 'Lesmateriaal voor leraren en assistenten, van voorschools onderwijs tot 12e klas',
      not_allowed: 'Thuisonderwijs',
    },
    us_se_health: {
      title: 'Zorgverzekering voor zelfstandigen',
      allowed: 'Premies voor jou en je gezin',
      not_allowed: 'Maanden waarin je een regeling via je werk kon nemen',
    },
    us_se_pension: {
      title: 'SEP IRA',
      allowed: 'Je betalingen aan een SEP IRA voor je bedrijf',
      not_allowed: 'Een Roth-regeling\nBetalingen voor je werknemers: dat zijn bedrijfskosten',
    },
    us_solo_401k: {
      title: 'Solo 401(k)',
      allowed:
        'Je betalingen als eigenaar en als werknemer, als je geen personeel hebt behalve je partner',
      not_allowed:
        'Een Roth-regeling\nHet deel van de jaarlimiet dat je al gebruikte in een 401(k) bij een werkgever',
    },
    us_overtime: {
      title: 'Overwerk',
      allowed: 'De extra helft van betaling met een toeslag van 50%, in vak 12 van je W-2',
      not_allowed: 'Vakantiegeld\nOverwerk dat alleen een contract geeft',
    },
    us_tips: {
      title: 'Fooien',
      allowed: 'Fooien in contanten en met de kaart in beroepen op de lijst van de IRS',
      not_allowed: 'Automatische servicekosten\nFooien boven de winst van je eigen bedrijf',
    },
    us_car_loan: {
      title: 'Rente op autolening',
      allowed:
        'Een nieuwe, in de VS geassembleerde auto voor eigen gebruik, op een lening vanaf 2025',
      not_allowed: 'Tweedehands en geleasete auto’s',
    },
    us_child_care: {
      title: 'Kinder- en zorgopvang',
      allowed: 'Dagopvang, oppas of dagkamp zodat je kunt werken',
      not_allowed: 'Kampen met overnachting en schoolgeld\nWat een zorg-FSA betaalde',
    },
    us_college: {
      title: 'Studie: eerste vier jaar',
      allowed:
        'Collegegeld, kosten en studieboeken voor een student die minstens halftijds studeert',
      not_allowed:
        'Kost en inwoning en vervoer\nEen uitbetaling boven je belasting, voor de meeste studenten onder de 24',
    },
    us_learning: {
      title: 'Andere cursussen',
      allowed: 'Collegegeld voor elk later jaar, een masteropleiding of een beroepsvaardigheid',
      not_allowed: 'Een student voor wie je de heffingskorting voor studie claimt',
    },
    us_saver: {
      title: 'Heffingskorting voor sparen',
      allowed: 'Wat je in een IRA of 401(k) stortte, bij een lager inkomen',
      not_allowed: 'Voltijdstudenten en personen ten laste',
    },
    au_standard: {
      title: 'Standaardaftrek',
      allowed: 'Iedereen met loon, min de werkkosten die je claimt',
    },
    au_low_income: {
      title: 'Korting voor lage inkomens',
      allowed: 'Lagere inkomens, berekend door de ATO',
    },
    au_worker: {
      title: 'Korting voor werkende Australiërs',
      allowed: 'Iedereen die belasting betaalt over loon of een bedrijf',
    },
    au_senior: {
      title: 'Korting voor ouderen en gepensioneerden',
      allowed: 'Leeftijd voor de Age Pension en een lager inkomen',
    },
    au_small_business: {
      title: 'Korting voor kleine bedrijven',
      allowed: 'Een deel van de belasting op je bedrijfswinst',
    },
    au_zone: {
      title: 'Zonekorting',
      allowed:
        'Je vaste woonplaats in een afgelegen zone\nDe ATO geeft meer voor personen ten laste',
    },
    au_home: {
      title: 'Thuiswerken',
      allowed:
        'Het uurtarief van de ATO dekt stroom, internet, telefoon en kantoorartikelen\nEen overzicht van je uren en één rekening per kostenpost',
      not_allowed: 'Huur en hypotheekrente\nTelefoon of internet dat je voor de tweede keer claimt',
    },
    au_car: {
      title: 'Auto voor je werk',
      allowed:
        'Rijden naar klanten of tussen twee banen, tot 5.000 km per auto\nMeer met een logboek, op basis van wat de auto echt kostte',
      not_allowed: 'Van huis naar werk\nEen auto die je werkgever beschikbaar stelt',
    },
    au_travel: {
      title: 'Zakelijke reizen',
      allowed: 'Vluchten, taxi’s en tol voor werk\nHotel en maaltijden bij reizen met overnachting',
      not_allowed: 'Woon-werkverkeer\nWat je werkgever terugbetaalde',
    },
    au_clothing: {
      title: 'Werkkleding en wassen',
      allowed: 'Uniform met logo, veiligheidsschoenen en beschermende kleding\nHet wassen ervan',
      not_allowed: 'Pakken en gewone zwarte broeken',
    },
    au_study: {
      title: 'Cursussen voor je baan',
      allowed: 'Cursusgeld en studieboeken voor de baan die je nu hebt',
      not_allowed: 'HECS-HELP-bedragen en aflossingen op leningen\nStudie voor een nieuwe loopbaan',
    },
    au_tools: {
      title: 'Gereedschap, telefoon en andere kosten',
      allowed:
        'Gereedschap en apparatuur, voor het deel dat je voor werk gebruikt\nDuurdere spullen elk jaar een klein deel',
      not_allowed: 'Alles wat je werkgever betaalde\nKinderopvang en boetes',
    },
    au_union: {
      title: 'Vakbonds- en beroepscontributie',
      allowed:
        'Vakbondscontributie en beroepslidmaatschappen\nDeze tellen mee bovenop de standaardaftrek',
      not_allowed: 'Contributie voor een sociale club',
    },
    au_tax_agent: {
      title: 'Belastingadviseur',
      allowed: 'De kosten van een geregistreerde adviseur\nBelastingsoftware',
      not_allowed: 'Boetes en rente van de ATO',
    },
    au_super: {
      title: 'Persoonlijk pensioen (super)',
      allowed:
        'Betalingen van je bankrekening naar je eigen fonds\nHet fonds heeft je kennisgeving bevestigd\nBoven $ 250.000 aan inkomen en super samen wordt nog eens 15% apart in rekening gebracht',
      not_allowed:
        'Salarisruil en het deel van je werkgever\nVanaf 67 jaar, tenzij je 40 uur in 30 dagen werkte; vanaf 75 helemaal niet',
    },
    au_income_protection: {
      title: 'Inkomensverzekering',
      allowed: 'Dekking die je loon vervangt als je niet kunt werken',
      not_allowed: 'Levens- of traumadekking\nPremies die binnen de super worden betaald',
    },
    au_investment_costs: {
      title: 'Beleggingskosten',
      allowed: 'Rente op een lening waarmee je aandelen kocht\nRekeningkosten',
      not_allowed: 'De kosten van een eerste beleggingsplan',
    },
    au_donations: {
      title: 'Giften',
      allowed: 'Goede doelen met DGR-status\nGeven via je werk',
      not_allowed: 'Loten en crowdfunding\nGiften aan familie',
    },
    au_political: {
      title: 'Politieke giften',
      allowed:
        'Giften en lidmaatschapsgeld aan geregistreerde partijen, tot $ 1.500\nGiften aan onafhankelijke kandidaten, tot $ 1.500',
      not_allowed: 'Giften van een bedrijf',
    },
    au_spouse_super: {
      title: 'Super voor je partner',
      allowed: 'Je eigen betalingen uit nettoloon aan het fonds van een partner',
      not_allowed: 'Het splitsen van bijdragen die je al deed',
    },
    au_benefits: {
      title: 'Uitkeringen van de overheid',
      allowed: 'JobSeeker, Youth Allowance of Austudy, ook in je overige inkomen',
      not_allowed: 'Age Pension en gezinsuitkeringen',
    },
    au_private_health: {
      title: 'Particuliere zorgverzekering',
      allowed: 'Premies voor ziekenhuis of extra’s die je betaalde zonder dat de teruggave eraf is',
      not_allowed:
        'Premies die je verzekeraar al verlaagde\nToeslag voor levenslange dekking en medische rekeningen',
    },
    au_franking: {
      title: 'Franking-heffingskorting',
      allowed: 'Bedragen op je dividendoverzichten, ook in je overige inkomen',
      not_allowed:
        'Aandelen die je korter dan 45 dagen hield, zodra je kortingen $ 5.000 per jaar bereiken',
    },
    ca_basic: {
      title: 'Basisbedrag persoonlijke aftrek',
      allowed: 'Iedereen, minder bij hoge inkomens',
    },
    ca_employment: {
      title: 'Werknemersbedrag Canada',
      allowed: 'Iedereen met een baan',
    },
    ca_contributions: {
      title: 'CPP en EI',
      allowed: 'Het basisdeel van je premies, op je T4',
    },
    ca_cpp: {
      title: 'CPP-uitbreiding',
      allowed: 'Het extra deel van je CPP-premies',
    },
    ca_spouse: {
      title: 'Bedrag voor partner',
      allowed: 'Een partner met weinig of geen inkomen',
    },
    ca_eligible: {
      title: 'Persoon ten laste',
      allowed: 'Eén kind dat bij je woont, als je geen partner hebt',
    },
    ca_age: {
      title: 'Leeftijdsbedrag',
      allowed: '65 jaar of ouder, minder naarmate je inkomen groeit',
    },
    ca_pension: {
      title: 'Pensioenbedrag',
      allowed: 'Een particulier pensioen of RRIF-uitkeringen',
    },
    ca_disability: {
      title: 'Bedrag voor beperking',
      allowed: 'Iedereen met een goedgekeurde T2201, en het deel dat een kind overdraagt',
    },
    ca_manitoba: {
      title: 'Gezinsuitkering Manitoba',
      allowed: 'Jij, een partner en je kinderen, minder naarmate je inkomen groeit',
    },
    ca_saskatchewan: {
      title: 'Gezinsbedragen Saskatchewan',
      allowed: 'Elk kind onder 18\nJij, vanaf 65',
    },
    ca_home_buyers: {
      title: 'Bedrag voor huiskopers',
      allowed:
        'Je eerste woning, in het jaar dat je die kocht\nEén bedrag voor de woning, gedeeld door alle kopers',
    },
    ca_workers_benefit: {
      title: 'Toeslag voor werkenden',
      allowed:
        'Lager loon of lagere winst, vanaf 19 jaar\nWordt ook uitbetaald als je geen belasting verschuldigd bent',
    },
    ca_rrsp: {
      title: 'RRSP',
      allowed:
        'Je eigen RRSP of die van je partner\nBetalingen in de eerste 60 dagen van het volgende jaar tellen ook mee',
      not_allowed: 'TFSA-stortingen\nAflossingen van het Home Buyers’ Plan',
    },
    ca_fhsa: {
      title: 'Spaarrekening eerste woning',
      allowed: 'Betalingen op je eigen FHSA uiterlijk 31 december',
      not_allowed: 'Overboekingen van een RRSP',
    },
    ca_child_care: {
      title: 'Kinderopvang',
      allowed:
        'Dagopvang, oppas of dagkamp zodat je kunt werken\nTe claimen door de partner die minder verdient',
      not_allowed:
        'Schoolgeld en sportlessen\nEen familielid onder 18 als verzorger\nOpvang van een kind van 17',
    },
    ca_union: {
      title: 'Vakbonds- en beroepscontributie',
      allowed: 'Jaarlijkse contributie, in vak 44 van je T4 of op een bon',
      not_allowed: 'Inschrijfgeld en vergunningen',
    },
    ca_home_office: {
      title: 'Thuiskantoor',
      allowed:
        'Het werkdeel van huur, stroom, verwarming en internet\nJe werkgever tekende een T2200',
      not_allowed: 'Hypotheekrente\nMeubels',
    },
    ca_moving: {
      title: 'Verhuizen voor werk',
      allowed:
        'Een nieuwe woning die minstens 40 km dichter bij een nieuwe baan of voltijdstudie ligt',
      not_allowed: 'Wat je werkgever terugbetaalde',
    },
    ca_investment_costs: {
      title: 'Beleggingskosten',
      allowed: 'Rente op geleend geld om inkomen te verdienen\nKosten op belaste rekeningen',
      not_allowed:
        'Kosten van RRSP, FHSA of TFSA\nHandelscommissies\nEen lening voor iets dat alleen vermogenswinst kan opleveren',
    },
    ca_medical: {
      title: 'Medische kosten',
      allowed:
        'Tandarts, recepten, brillen en particuliere zorgpremies\nElke 12 maanden die in het jaar eindigen',
      not_allowed: 'Sportschool en vitamines\nWat een regeling terugbetaalde',
    },
    ca_training: {
      title: 'Canadese opleidingskorting',
      allowed:
        'De helft van je cursuskosten, tot de limiet op je aanslagbiljet\nVul de kosten ook in bij Collegegeld',
      not_allowed: 'Iedereen onder 26 of boven 65',
    },
    ca_tuition: {
      title: 'Collegegeld',
      allowed: 'Kosten op je T2202, of op een bewijs uit het buitenland',
      not_allowed: 'Boeken en huisvesting\nWat je werkgever betaalde',
    },
    ca_student_loan: {
      title: 'Rente op studieschuld',
      allowed: 'Rente op een studielening van de overheid',
      not_allowed: 'Banklening en kredietlijnen\nAflossingen op de lening zelf',
    },
    ca_accessibility: {
      title: 'Toegankelijke woning',
      allowed: 'Hellingen, steunbeugels en inloopdouches',
      not_allowed: 'Reparaties en apparaten\nKosten die je ook als medisch claimt',
    },
    ca_dividends: {
      title: 'Heffingskorting dividend',
      allowed:
        'De federale heffingskorting op je T5 (vak 12 en 26)\nJe provincie geeft er ook een, die telt hier niet mee',
      not_allowed: 'Buitenlands dividend',
    },
    ca_educator: {
      title: 'Schoolbenodigdheden',
      allowed:
        'Benodigdheden die een leraar of kinderopvangmedewerker zelf betaalde\nEen computer of printer die de school niet verstrekte',
      not_allowed: 'Meubels\nWat de school terugbetaalde',
    },
    ca_support_worker: {
      title: 'Heffingskorting zorgmedewerkers',
      allowed: 'Loon dat je werkgever als persoonlijke zorg heeft gecertificeerd',
      not_allowed: 'Loon voor andere banen',
    },
    ca_donations: {
      title: 'Giften',
      allowed: 'Geregistreerde goede doelen, met een officieel bewijs',
      not_allowed: 'Giften aan personen\nLoten',
    },
    ca_political: {
      title: 'Politieke giften',
      allowed: 'Federale partijen en kandidaten, met een officieel bewijs',
      not_allowed: 'Provinciale partijen, die een eigen heffingskorting hebben',
    },
    de_work_lump: {
      title: 'Werknemersforfait',
      allowed: 'Iedereen met loon, min de werkkosten die je claimt',
    },
    de_special_lump: {
      title: 'Forfait bijzondere uitgaven',
      allowed: 'Iedereen zonder giften, kinderopvang of vergelijkbare kosten',
    },
    de_single_parent: {
      title: 'Aftrek alleenstaande ouder',
      allowed: 'Geen andere volwassene thuis\nMeer voor elk volgend kind',
    },
    de_disability: {
      title: 'Forfait beperking',
      allowed: 'Naar de graad op je beschikking, in plaats van echte zorgkosten',
    },
    de_carer: {
      title: 'Forfait mantelzorger',
      allowed: 'Onbetaalde zorg thuis, naar zorggraad',
    },
    de_students: {
      title: 'Kinderen in opleiding',
      allowed: 'Een volwassen kind in opleiding dat niet thuis woont',
    },
    de_children: {
      title: 'Kinderaftrek',
      allowed: 'Telt mee als het meer bespaart dan kinderbijslag, die dan wordt verrekend',
    },
    de_commute: {
      title: 'Woon-werkverkeer',
      allowed:
        'Enkele reis naar je werk, per volle kilometer en kantoordag\nMet je eigen auto zonder limiet; met trein, bus of fiets tot € 4.500, of de kaartjes als die meer kosten',
      not_allowed: 'De terugweg\nDagen thuis',
    },
    de_home_office: {
      title: 'Thuiswerken',
      allowed: 'Dagen dat je vooral thuis werkte, volgens een lijst',
      not_allowed: 'Dagen dat je ook naar kantoor ging, tenzij je daar geen bureau hebt',
    },
    de_work_costs: {
      title: 'Werkapparatuur en cursussen',
      allowed: 'Laptop, cursussen, sollicitaties en zakenreizen',
      not_allowed: 'Gewone kleding\nWat je werkgever terugbetaalde',
    },
    de_second_home: {
      title: 'Tweede woning voor werk',
      allowed: 'Huur en lasten, tot € 1.000 per maand\nEén reis naar huis per week',
      not_allowed: 'Een hoofdverblijf bij je ouders waaraan je niet meebetaalt',
    },
    de_union: {
      title: 'Vakbondscontributie',
      allowed: 'Contributie aan een vakbond, bovenop het forfait',
      not_allowed: 'Beroepsverenigingen: dat zijn werkkosten',
    },
    de_pension: {
      title: 'Bijdragen wettelijk pensioen',
      allowed: 'Je eigen aandeel, regel 23 van je bewijs',
      not_allowed: 'Het aandeel van je werkgever',
    },
    de_basisrente: {
      title: 'Basisrente (Rürup)',
      allowed: 'Je betalingen aan een gecertificeerd basispensioen',
      not_allowed: 'Gewone particuliere pensioenplannen',
    },
    de_health: {
      title: 'Zorgverzekering',
      allowed:
        'Wettelijke dekking, regel 25\nParticuliere basisverzekering, min het deel van je werkgever',
      not_allowed: 'Extra’s zoals een eigen kamer',
    },
    de_care: {
      title: 'Zorgverzekering voor langdurige zorg',
      allowed: 'Je eigen aandeel, regel 26 van je bewijs',
      not_allowed: 'Het aandeel van je werkgever',
    },
    de_insurance: {
      title: 'Andere verzekeringen',
      allowed:
        'Werkloosheidsverzekering (regel 27)\nAansprakelijkheids-, ongevallen-, arbeidsongeschiktheids- en overlijdensrisicoverzekering',
      not_allowed: 'Inboedel-, rechtsbijstand- en casco-autoverzekering',
    },
    de_church_tax: {
      title: 'Betaalde kerkbelasting',
      allowed: 'Wat je in het jaar betaalde, min teruggaven',
      not_allowed: 'Kerkbelasting op beleggingen die tegen het vaste tarief worden belast',
    },
    de_childcare: {
      title: 'Kinderopvang',
      allowed: 'Kinderdagverblijf, gastouder of naschoolse opvang, per overschrijving betaald',
      not_allowed: 'Maaltijden, lessen en sport\nContant geld',
    },
    de_school: {
      title: 'Schoolgeld',
      allowed: 'Een erkende particuliere school in de EU of de EER',
      not_allowed: 'Internaat en maaltijden\nUniversiteiten',
    },
    de_first_training: {
      title: 'Eerste opleiding of studie',
      allowed: 'Kosten, materiaal en reizen voor je eerste opleiding',
      not_allowed: 'Latere opleiding: dat is een werkkost',
    },
    de_medical: {
      title: 'Medische kosten',
      allowed:
        'Tandarts, voorgeschreven medicijnen, brillen en verzorgingshuis\nEen vast bedrag van € 900 voor reizen met een graad van 80, of 70 met merk G; € 4.500 met aG, H, Bl of TBl',
      not_allowed: 'Wat je verzekering betaalde\nDieetvoeding en scheidingskosten',
    },
    de_support: {
      title: 'Onderhoud van familieleden',
      allowed: 'Bankoverschrijvingen aan ouders of een volwassen kind in nood',
      not_allowed:
        'Een kind waarvoor je kindergeld krijgt\nHet deel van hun eigen inkomen boven € 624',
    },
    de_household: {
      title: 'Hulp in huis',
      allowed: 'Schoonmaker, tuinman of verzorger, per overschrijving betaald',
      not_allowed:
        'Materialen\nContant geld\nVan een hulp met een minijob, meer dan € 2.550 per jaar',
    },
    de_craftsmen: {
      title: 'Vakmensen',
      allowed: 'Arbeid en reiskosten voor werk aan je woning',
      not_allowed: 'Materialen en nieuwbouw\nWerk met overheidssubsidie',
    },
    de_energy: {
      title: 'Energiebesparende renovatie',
      allowed:
        'De volledige kosten van isolatie, ramen of verwarming: voer ze in elk van de drie jaar opnieuw in, in het derde jaar zes zevende ervan, hoogstens € 171.428\nJe eigen woning, ouder dan 10 jaar',
      not_allowed: 'Een woning die je verhuurt\nWerk met overheidssubsidie',
    },
    de_energy_2027: {
      title: 'Energiebesparende renovatie',
      allowed:
        'De volledige kosten van isolatie, ramen of verwarming: voer ze in elk van de drie jaar opnieuw in\nJe eigen woning, ouder dan 10 jaar',
      not_allowed: 'Een woning die je verhuurt\nWerk met overheidssubsidie',
    },
    de_donations: {
      title: 'Giften',
      allowed: 'Goede doelen, kerken en stichtingen',
      not_allowed: 'Contributie van sportclubs\nLoten',
    },
    de_party: {
      title: 'Giften aan partijen',
      allowed: 'Giften en contributie aan een politieke partij',
      not_allowed: 'Partijen die zijn uitgesloten van overheidsfinanciering',
    },
    fr_ten: {
      title: 'Tien procent voor werkkosten',
      allowed: 'Iedereen met loon, ieder apart',
    },
    fr_pension_ten: {
      title: 'Tien procent op pensioenen',
      allowed: 'Pensioenen en alimentatie die je ontving',
    },
    fr_elder: {
      title: '65 jaar of ouder, of met een beperking',
      allowed: 'Ieder van jullie, bij een bescheiden inkomen',
    },
    fr_family: {
      title: 'Gezinsquotiënt',
      allowed:
        'Een half deel voor elk van de eerste twee kinderen, daarna een heel deel\nMeer bij een beperking, of als je alleen kinderen opvoedt',
    },
    fr_rebate: {
      title: 'Korting bij lage belasting',
      allowed: 'Iedereen met weinig belasting (décote)',
    },
    fr_real_costs: {
      title: 'Werkelijke werkkosten',
      allowed:
        'Woon-werkverkeer, volgens de officiële schaal\nMaaltijden buiten de deur, werkkleding en cursussen',
      not_allowed: 'Meer dan 40 km enkele reis zonder reden\nWat je werkgever terugbetaalde',
    },
    fr_home_help: {
      title: 'Hulp in huis',
      allowed: 'Schoonmaak, bijles of kinderopvang in je woning',
      not_allowed:
        'Contant geld\nEen korting die al van je rekening af is\nMeer dan € 5.000 voor tuinwerk, € 3.000 voor computerhulp of € 500 voor kleine reparaties',
    },
    fr_childcare: {
      title: 'Kinderopvang buitenshuis',
      allowed: 'Kinderdagverblijf, erkende gastouder of naschoolse opvang',
      not_allowed: 'Maaltijden\nKinderen van 6 jaar of ouder op 1 januari',
    },
    fr_plan: {
      title: 'Pensioenplan (PER)',
      allowed: 'Je eigen vrijwillige betalingen',
      not_allowed: 'Betalingen vanaf je 70e\nBetalingen die je niet wilde aftrekken',
    },
    fr_maintenance: {
      title: 'Alimentatie',
      allowed:
        'Een kind dat bij de andere ouder woont\nEen ouder in nood, of een ex-partner op grond van een vonnis',
      not_allowed: 'Gedeelde zorg\nBezoekkosten',
    },
    fr_adult_child: {
      title: 'Onderhoud van volwassen kinderen',
      allowed: 'Huur, eten en overschrijvingen aan een kind in nood',
      not_allowed: 'Een kind dat op je eigen aangifte staat',
    },
    fr_union: {
      title: 'Vakbondscontributie',
      allowed:
        'Vakbonden van werknemers en gepensioneerden, tot 1% van het eigen loon of pensioen van het lid',
      not_allowed: 'Contributie die je al meetelt bij werkelijke werkkosten',
    },
    fr_sme: {
      title: 'Aandelen in kleine bedrijven',
      allowed: 'Nieuwe aandelen van een niet-beursgenoteerd bedrijf, contant gekocht',
      not_allowed: 'Beursgenoteerde aandelen\nAandelen die binnen vijf jaar weer zijn verkocht',
    },
    fr_gifts_aid: {
      title: 'Giften aan hulporganisaties',
      allowed:
        'Gratis maaltijden, zorg of onderdak voor mensen in nood\nHulp voor slachtoffers van huiselijk geweld',
      not_allowed: 'Giften waarvoor je iets terugkrijgt',
    },
    fr_gifts: {
      title: 'Andere giften',
      allowed: 'Onderzoek, kunst, sport, religie en andere goede doelen',
      not_allowed: 'Aankopen en loten',
    },
    fr_party: {
      title: 'Politieke partijen',
      allowed: 'Contributie en giften per kaart of overschrijving',
      not_allowed: 'Contant geld',
    },
    fr_care_home: {
      title: 'Verzorgingshuis',
      allowed: 'Kosten voor verblijf en zorg van iemand op je aangifte',
      not_allowed: 'Medische zorg\nDe rekening van een ouder: dat is alimentatie',
    },
    nl_general: {
      title: 'Algemene heffingskorting',
      allowed: 'Iedereen, minder naarmate het inkomen stijgt',
    },
    nl_labour: {
      title: 'Arbeidskorting',
      allowed: 'Iedereen met loon of winst',
    },
    nl_parent: {
      title: 'Inkomensafhankelijke combinatiekorting',
      allowed: 'Een kind jonger dan 12 thuis\nAlleen de partner die minder verdient',
    },
    nl_elderly: {
      title: 'Ouderenkorting',
      allowed: 'AOW-leeftijd, minder bij hogere inkomens',
    },
    nl_elderly_single: {
      title: 'Alleenstaande ouderenkorting',
      allowed: 'Iedereen met een AOW voor alleenstaanden',
    },
    nl_self_employed: {
      title: 'Zelfstandigenaftrek',
      allowed: '1.225 uur of meer in je bedrijf\nMeer voor een starter',
    },
    nl_small_business: {
      title: 'MKB-winstvrijstelling',
      allowed: 'Een deel van elke bedrijfswinst',
    },
    nl_mortgage: {
      title: 'Hypotheekrente',
      allowed:
        'Rente op de lening voor de woning waarin je woont, maximaal 30 jaar\nLeningen sinds 2013 alleen als je ze maand na maand aflost\nNotaris, taxatie en advies voor de lening',
      not_allowed: 'Aflossingen op de lening zelf\nDe makelaar en verbouwingsrekeningen',
    },
    nl_commute: {
      title: 'Openbaar vervoer naar werk',
      allowed:
        'Het bedrag uit de reistabel voor je afstand en dagen, min wat je werkgever betaalde',
      not_allowed: 'Auto of fiets\nMinder dan 10 km enkele reis',
    },
    nl_annuity: {
      title: 'Lijfrente',
      allowed: 'Betalingen op een lijfrenterekening of -polis, binnen je jaarruimte',
      not_allowed: 'Pensioenpremies via je werkgever\nGewoon sparen',
    },
    nl_disability: {
      title: 'Arbeidsongeschiktheidsverzekering',
      allowed: 'Particuliere dekking die een regelmatig inkomen uitkeert',
      not_allowed: 'Dekking die een bedrag ineens uitkeert\nPremies via je werkgever',
    },
    nl_medical: {
      title: 'Artsen en tandartsen',
      allowed: 'Behandeling die je zorgverzekering niet vergoedt',
      not_allowed: 'Zorgpremies en het eigen risico\nWat terugbetaald had kunnen worden',
    },
    nl_medicine: {
      title: 'Medicijnen, hulpmiddelen en vervoer',
      allowed:
        'Voorgeschreven medicijnen, hoortoestellen en reizen naar een arts\nHet vaste bedrag voor een dieet op voorschrift\nExtra gezinshulp door ziekte, met een factuur; boven ongeveer € 40.000 inkomen alleen het deel boven 1 tot 3% van dat inkomen',
      not_allowed: 'Brillen, rolstoelen en scootmobielen\nZorgpremies',
    },
    nl_gifts: {
      title: 'Gewone giften',
      allowed:
        'Overschrijvingen aan een goed doel met ANBI-status\nEen gift aan een culturele ANBI telt 1,25 keer mee: vul dat hogere bedrag in, hooguit € 1.250 extra',
      not_allowed: 'Contant geld en loten',
    },
    nl_gifts_periodic: {
      title: 'Periodieke giften',
      allowed:
        'Elk jaar hetzelfde bedrag, minstens vijf jaar lang, volgens een schriftelijke overeenkomst met een ANBI of een vereniging met 25 leden of meer',
      not_allowed: 'Giften van vóór je ondertekening',
    },
    nl_alimony: {
      title: 'Partneralimentatie',
      allowed: 'Betalingen aan een ex-partner',
      not_allowed: 'Kinderalimentatie\nAdvocaatkosten',
    },
    nl_weekend_care: {
      title: 'Gehandicapt familielid thuis',
      allowed:
        'Dagen dat een kind, broer, zus of iemand van wie je mentor of curator bent, van 21 jaar of ouder, thuiskomt uit een instelling\nHalen en brengen met de auto, € 0,25 per km',
      not_allowed: 'Kosten die zijn terugbetaald',
    },
    es_savings: {
      title: 'Rente, dividend en winst',
      allowed: 'Belast volgens een eigen schaal',
      not_allowed: 'Verliezen die je niet hebt verrekend',
    },
    es_flat_costs: {
      title: 'Forfaitaire werkkosten',
      allowed: 'Iedereen met loon\nMeer bij een beperking',
    },
    es_work_cut: {
      title: 'Vermindering bij lager loon',
      allowed: 'Lager loon, zonder veel ander inkomen',
    },
    es_joint: {
      title: 'Gezamenlijke aangifte',
      allowed: 'Een stel, of een alleenstaande ouder met kinderen',
    },
    es_minimum: {
      title: 'Persoonlijk en gezinsminimum',
      allowed: 'Jij, je kinderen en ouders thuis\nMeer vanaf 65, of bij een beperking',
    },
    es_low_wage: {
      title: 'Heffingskorting laag loon',
      allowed: 'Loon rond het minimumloon',
    },
    es_maternity: {
      title: 'Heffingskorting moederschap',
      allowed: 'Elk kind onder 3\nWordt ook uitbetaald als je geen belasting verschuldigd bent',
    },
    es_large_family: {
      title: 'Heffingskorting groot gezin',
      allowed:
        'Gezinnen met de officiële titel, terwijl je werkt of een uitkering krijgt\nElk de helft als beide ouders claimen\nWordt ook uitbetaald als je geen belasting verschuldigd bent',
    },
    es_social: {
      title: 'Sociale zekerheid',
      allowed: 'Je eigen bijdragen, volgens je bewijs',
      not_allowed: 'De bijdragen van je werkgever',
    },
    es_union: {
      title: 'Vakbondscontributie',
      allowed: 'Lidmaatschap van een vakbond',
      not_allowed: 'Contributie aan een politieke partij',
    },
    es_college: {
      title: 'Contributie beroepsorganisatie',
      allowed: 'Kosten die je baan je verplicht te betalen',
      not_allowed: 'Vrijwillige verenigingen en cursussen',
    },
    es_legal: {
      title: 'Juridische kosten tegen je werkgever',
      allowed: 'Een advocaat voor een ontslag of een loonvordering',
      not_allowed: 'Scheiding en andere privézaken',
    },
    es_pension: {
      title: 'Pensioenplan',
      allowed: 'Je eigen betalingen aan een pensioenplan of PPA',
      not_allowed: 'Gewone levens- of spaarverzekering',
    },
    es_company_plan: {
      title: 'Bedrijfspensioenplan',
      allowed:
        'Je eigen inleg in een bedrijfsplan, en het deel van je werkgever als dat in je loon zit',
      not_allowed: 'Meer dan de inleg',
    },
    es_maintenance: {
      title: 'Alimentatie aan een ex-partner',
      allowed: 'Betalingen die een rechter heeft vastgesteld',
      not_allowed: 'Kinderalimentatie\nVrijwillige betalingen',
    },
    es_rent: {
      title: 'Huur',
      allowed: 'De woning waarin je woont, met een huurcontract\nOverschrijvingen als bewijs',
      not_allowed: 'Een tweede woning of vakantiehuis\nAls je gezin binnen 50 km een woning bezit',
    },
    es_insulation: {
      title: 'Isolatiewerken',
      allowed:
        'Werken die de behoefte aan verwarming en koeling verminderen\nEnergiecertificaten van vóór en na',
      not_allowed: 'Contant geld\nKetels op fossiele brandstof',
    },
    es_energy: {
      title: 'Energiebesparende renovatie',
      allowed: 'Werken die het energiegebruik met 30% verminderen, of klasse A of B halen',
      not_allowed: 'Contant geld\nWerken die je ook als isolatie claimt',
    },
    es_building: {
      title: 'Renovatie van het gebouw',
      allowed: 'Je aandeel in energiewerken aan het hele gebouw',
      not_allowed: 'Contant geld\nWerken aan alleen je eigen appartement',
    },
    es_solar: {
      title: 'Zonnepanelen',
      allowed: 'Panelen op je eigen woning, en accu’s die daarbij zijn geplaatst',
      not_allowed: 'Een installatie die je ook als energiewerken claimt',
    },
    es_solar_building: {
      title: 'Gedeelde zonnepanelen',
      allowed: 'Jouw deel van de panelen die je gebouw voor zijn woningen heeft geplaatst',
      not_allowed: 'Een installatie die je ook als energiewerken claimt',
    },
    es_electric_car: {
      title: 'Elektrische auto',
      allowed:
        'Een nieuwe elektrische of plug-in auto voor eigen gebruik, uiterlijk eind 2026 gekocht of voor een kwart betaald',
      not_allowed: 'Tweedehands auto’s en bedrijfsauto’s',
    },
    es_charger: {
      title: 'Laadpunt',
      allowed: 'Een lader thuis, met de factuur van de installateur',
      not_allowed: 'Een lader voor een bedrijf',
    },
    es_startup: {
      title: 'Aandelen in een start-up',
      allowed: 'Nieuwe aandelen van een jong, niet-beursgenoteerd bedrijf',
      not_allowed: 'Beursgenoteerde aandelen\nEen familiebelang boven 40%',
    },
    es_old_mortgage: {
      title: 'Woning gekocht vóór 2013',
      allowed: 'Aflossingen, rente en gekoppelde verzekering',
      not_allowed: 'Een woning gekocht vanaf 2013\nAls je het vóór 2013 nooit claimde',
    },
    es_donations: {
      title: 'Giften',
      allowed: 'Goede doelen, stichtingen en universiteiten',
      not_allowed: 'Giften of crowdfunding voor een persoon',
    },
    es_party: {
      title: 'Partijlidmaatschap',
      allowed: 'Contributie van een politieke partij',
      not_allowed: 'Vakbondscontributie',
    },
    es_regional: {
      title: 'Regionale heffingskortingen',
      allowed:
        'Een heffingskorting van je regio waarvoor je in aanmerking komt, zoals huur voor jongeren, kinderopvang, schoolboeken of een geboorte',
      not_allowed: 'Heffingskortingen van een andere regio',
    },
    es_nursery: {
      title: 'Kinderopvang',
      allowed: 'Inschrijving, aanwezigheid en maaltijden bij een erkend centrum',
      not_allowed:
        'Wat bonnen of een beurs betaalden\nMaanden dat het kind maar deels aanwezig was',
    },
    it_work: {
      title: 'Heffingskorting voor werk of pensioen',
      allowed: 'Iedereen met loon, een pensioen of een bedrijf, minder naarmate het inkomen stijgt',
    },
    it_wedge: {
      title: 'Extra heffingskorting voor werknemers',
      allowed: 'Werknemers met een middeninkomen',
    },
    it_spouse: {
      title: 'Partner',
      allowed: 'Een echtgenoot, echtgenote of geregistreerd partner met weinig inkomen',
    },
    it_children: {
      title: 'Kinderen van 21 tot 29',
      allowed:
        'Kinderen met weinig inkomen\nVoor jongere kinderen betaalt INPS in plaats daarvan de gezinstoeslag',
    },
    it_parents: {
      title: 'Ouders thuis',
      allowed: 'Ouders en grootouders met weinig inkomen die bij je wonen',
    },
    it_tenant: {
      title: 'Heffingskorting huurder',
      allowed:
        'Een geregistreerd huurcontract voor je hoofdverblijf\nWordt ook uitbetaald als je geen belasting verschuldigd bent',
    },
    it_medical: {
      title: 'Medische kosten',
      allowed:
        'Bezoeken, onderzoeken, tandarts en medicijnen met je belastingnummer op de bon\nOok voor gezinsleden die je onderhoudt',
      not_allowed: 'Verblijf in een verzorgingshuis\nWat het zorgfonds van je werk terugbetaalde',
    },
    it_mortgage: {
      title: 'Hypotheekrente',
      allowed:
        'Rente en de notariskosten van de lening voor je hoofdverblijf, jouw deel als je samen hebt geleend\nEen woning waar je binnen een jaar na aankoop bent ingetrokken',
      not_allowed: 'Een tweede woning\nDe notariskosten voor de aankoop',
    },
    it_renovation: {
      title: 'Renovatie, hoofdverblijf',
      allowed:
        'De volledige kosten van de werken: voer ze in elk van de tien jaar opnieuw in\nBetaald met de speciale overschrijving (bonifico parlante)',
      not_allowed: 'Gewoon onderhoud van je eigen appartement\nContant geld en kaarten',
    },
    it_renovation_other: {
      title: 'Renovatie, andere woningen',
      allowed: 'De volledige kosten van de werken: voer ze in elk van de tien jaar opnieuw in',
      not_allowed: 'Gewoon onderhoud van je eigen appartement\nContant geld en kaarten',
    },
    it_furniture: {
      title: 'Meubels en apparaten',
      allowed:
        'Gekocht voor een woning die je verbouwt: voer de volledige kosten in elk van de tien jaar opnieuw in',
      not_allowed: 'Zonder renovatie\nContant geld\nGrote apparaten gekocht vanaf 2027',
    },
    it_furniture_old: {
      title: 'Meubels gekocht vóór 2024',
      allowed:
        'Voor een woning die je hebt verbouwd: voer de volledige kosten in elk van de tien jaar opnieuw in\nTot € 8.000 in 2023, € 10.000 in 2022, € 16.000 in 2021 en € 10.000 daarvoor',
      not_allowed: 'Zonder renovatie\nContant geld',
    },
    it_school: {
      title: 'School',
      allowed: 'Schoolgeld, kantine, uitstapjes en schoolbus, van kleuterschool tot bovenbouw',
      not_allowed: 'Crèche\nBoeken en schrijfwaren',
    },
    it_creche: {
      title: 'Crèche',
      allowed: 'Kosten voor kinderen onder 3',
      not_allowed: 'Een jaar waarin INPS de crèchebonus betaalt',
    },
    it_sport: {
      title: 'Sport van kinderen',
      allowed: 'Club, sportschool of zwembad voor kinderen van 5 tot 18',
      not_allowed: 'Kleding en uitrusting\nSport voor volwassenen',
    },
    it_university: {
      title: 'Universiteit',
      allowed:
        'Collegegeld van een staatsuniversiteit\nBij een particuliere, tot het jaarbedrag voor het vak',
      not_allowed: 'Huur en boeken',
    },
    it_student_rent: {
      title: 'Studentenhuur',
      allowed:
        'Een huurcontract voor een student aan een universiteit op meer dan 100 km afstand, in een andere provincie',
      not_allowed: 'De borg, servicekosten en makelaarskosten',
    },
    it_transport: {
      title: 'Abonnementen openbaar vervoer',
      allowed: 'Maand- en jaarabonnementen, ook voor het gezin',
      not_allowed: 'Losse kaartjes',
    },
    it_insurance: {
      title: 'Leven- en ongevallenverzekering',
      allowed: 'Dekking bij overlijden of blijvende invaliditeit',
      not_allowed: 'Autoverzekering\nSpaarpolissen',
    },
    it_vet: {
      title: 'Dierenarts',
      allowed: 'Bezoeken, operaties en medicijnen voor je huisdieren',
      not_allowed: 'Voer voor huisdieren',
    },
    it_carer: {
      title: 'Zorgverlener',
      allowed:
        'Loon van iemand die zorgt voor een persoon die het niet alleen redt, met een medisch attest',
      not_allowed: 'Kinderopvang en schoonmaak',
    },
    it_donations: {
      title: 'Giften',
      allowed: 'Geregistreerde goede doelen (ETS), per kaart of overschrijving',
      not_allowed: 'Contant geld\nDezelfde gift in plaats daarvan van je inkomen afgetrokken',
    },
    it_volunteers: {
      title: 'Vrijwilligersorganisaties',
      allowed: 'Geregistreerde vrijwilligersorganisaties, per kaart of overschrijving',
      not_allowed: 'Contant geld',
    },
    it_aid: {
      title: 'Rampen en noodhulp',
      allowed: 'Erkende organisaties en oproepen van de overheid',
      not_allowed: 'Contant geld',
    },
    it_party: {
      title: 'Politieke partijen',
      allowed: 'Geregistreerde partijen, per kaart of overschrijving',
      not_allowed: 'Contant geld\nLidmaatschap van een vakbond',
    },
    it_pension_fund: {
      title: 'Pensioenfonds',
      allowed: 'Je eigen betalingen en die van je werkgever aan een pensioenfonds',
      not_allowed: 'Wat je werkgever al van je loon aftrok',
    },
    it_contributions: {
      title: 'Sociale premies',
      allowed: 'INPS voor zelfstandigen, vrijwillige betalingen en teruggekochte studiejaren',
      not_allowed: 'INPS dat al van je loon is ingehouden',
    },
    it_domestic: {
      title: 'Huishoudelijk personeel',
      allowed: 'Het INPS-aandeel van de werkgever voor een schoonmaker, oppas of verzorger',
      not_allowed: 'Hun loon',
    },
    it_church: {
      title: 'Kerken',
      allowed: 'Giften aan de geestelijkenfondsen van erkende kerken',
      not_allowed: 'Collectes in contanten',
    },
    pt_specific: {
      title: 'Specifieke aftrek',
      allowed: 'Iedereen met loon of een pensioen, of je eigen premies als die hoger zijn',
    },
    pt_subsistence: {
      title: 'Bestaansminimum',
      allowed: 'Inkomen rond het minimumloon',
    },
    pt_jovem: {
      title: 'IRS Jovem',
      allowed: 'Een deel van je loon uit werk, naar het jaar waarin je zit',
    },
    pt_children: {
      title: 'Kinderen',
      allowed: 'Elk kind tot 25, meer voor kleine kinderen',
    },
    pt_parents: {
      title: 'Ouders thuis',
      allowed: 'Ouders en grootouders met een minimumpensioen die bij je wonen',
    },
    pt_disability: {
      title: 'Beperking',
      allowed: 'Jij of je gezin, vanaf 60%',
    },
    pt_general: {
      title: 'Dagelijkse uitgaven',
      allowed:
        'Supermarkt, stroom, water, telefoon, brandstof en kleding, met je NIF op de factuur',
      not_allowed: 'Facturen zonder je NIF\nAankopen voor een bedrijf',
    },
    pt_health: {
      title: 'Gezondheid',
      allowed: 'Artsen, tandartsen, apotheek en zorgverzekering',
      not_allowed: 'Wat een verzekeraar terugbetaalde\nArtikelen met 23% btw zonder recept',
    },
    pt_education: {
      title: 'Onderwijs',
      allowed: 'Kosten voor kinderopvang, school en universiteit, schoolboeken en schoolmaaltijden',
      not_allowed: 'Schrijfwaren en computers',
    },
    pt_student_rent: {
      title: 'Studentenhuur',
      allowed: 'Een student tot 25, op meer dan 50 km van huis, met een studentenhuurcontract',
      not_allowed: 'Huur die je ook voor je eigen woning claimt',
    },
    pt_rent: {
      title: 'Huur',
      allowed: 'Een geregistreerd huurcontract voor de woning waarin je woont',
      not_allowed:
        'Een tweede woning\nHet deel dat een subsidie betaalt\nOok hypotheekrente: alleen de grootste van de twee telt',
    },
    pt_loan: {
      title: 'Hypotheekrente',
      allowed: 'Een lening voor je woning, uiterlijk eind 2011 getekend',
      not_allowed: 'Aflossingen op de lening zelf\nLeningen van daarna',
    },
    pt_invoice_vat: {
      title: 'Btw op facturen',
      allowed:
        'Het bedrag dat e-Fatura toont voor restaurants, garages, kappers, sportscholen, dierenartsen en abonnementen voor vervoer',
      not_allowed: 'De prijs zelf\nFacturen zonder je NIF',
    },
    pt_ppr: {
      title: 'Pensioensparen (PPR)',
      allowed: 'Je eigen betalingen aan een PPR',
      not_allowed: 'Betalingen nadat je met pensioen bent',
    },
    pt_care_home: {
      title: 'Verzorgingshuis',
      allowed:
        'Een verzorgingshuis, dagcentrum of thuishulp voor jou of familie met weinig inkomen',
      not_allowed: 'Medische rekeningen: dat zijn zorgkosten',
    },
    pt_alimony: {
      title: 'Kinder- en partneralimentatie',
      allowed: 'Betalingen die een rechter of een goedgekeurde overeenkomst heeft vastgesteld',
      not_allowed: 'Een kind dat je ook claimt',
    },
    pt_domestic: {
      title: 'Huishoudelijke hulp',
      allowed: 'Loon dat je bij de sociale zekerheid opgeeft',
      not_allowed: 'Loon dat je niet opgeeft',
    },
    pt_donations: {
      title: 'Giften',
      allowed: 'Geld gegeven aan sociale en culturele instellingen',
      not_allowed: 'Goederen\nOrganisaties die niet in de wet staan',
    },
    pt_disability_education: {
      title: 'Onderwijs bij een beperking',
      allowed: 'School en revalidatie voor jou of een kind, vanaf 60%',
      not_allowed: 'Wat een beurs betaalde',
    },
    pt_union: {
      title: 'Vakbondscontributie',
      allowed: 'Lidmaatschap van een vakbond',
      not_allowed: 'Contributie aan een beroepsorde',
    },
    pt_order: {
      title: 'Beroepsorde',
      allowed: 'Contributie die je beroep vereist, als die de vaste aftrek overstijgt',
      not_allowed: 'Vrijwillige verenigingen',
    },
    pt_self_social: {
      title: 'Sociale zekerheid voor je bedrijf',
      allowed: 'Je eigen premies, voor het deel boven een tiende van je ontvangsten',
      not_allowed: 'Premies die op je loon zijn ingehouden',
    },
    id_free: {
      title: 'Belastingvrij bedrag (PTKP)',
      allowed: 'Jij, een partner en maximaal drie personen ten laste',
    },
    id_job: {
      title: 'Werkkosten',
      allowed: 'Iedereen met een vaste baan (biaya jabatan)',
    },
    id_pension: {
      title: 'JHT en JP',
      allowed: 'Je eigen aandeel in beide BPJS Ketenagakerjaan-premies, op je BPA1',
      not_allowed: 'BPJS Kesehatan\nHet aandeel van je werkgever',
    },
    id_own_pension: {
      title: 'Zelf betaald pensioen',
      allowed: 'Aan je loon gekoppelde betalingen aan een erkend pensioenfonds (DPLK)',
      not_allowed: 'Levensverzekering\nWat je BPA1 al toont',
    },
    id_zakat: {
      title: 'Zakat',
      allowed:
        'Zakat over inkomen of vermogen via BAZNAS of een LAZ op de lijst, met een bewijs\nNiet meer dan je geloof voorschrijft',
      not_allowed:
        'Infak en sedekah\nZakat die je rechtstreeks aan mensen gaf, of die al op je BPA1 staat',
    },
    id_religious: {
      title: 'Verplichte religieuze giften',
      allowed:
        'Christelijke, katholieke, boeddhistische, hindoeïstische of confucianistische organisaties op de lijst van DJP',
      not_allowed: 'Vrijwillige giften\nOrganisaties die niet op de lijst staan',
    },
    ph_pera: {
      title: 'PERA',
      allowed: 'Stortingen op het PERA-bewijs (Form 2337) die je dit jaar gebruikt',
      not_allowed: 'Pag-IBIG MP2\nGewone fondsen en verzekeringen',
    },
    ph_bonus: {
      title: 'Dertiende maand en bonussen',
      allowed: 'Dertiende maand, bonussen en andere voordelen, tot de belastingvrije limiet',
      not_allowed: 'Je gewone loon',
    },
    ph_contributions: {
      title: 'SSS, PhilHealth en Pag-IBIG',
      allowed: 'Je eigen verplichte bijdragen, of GSIS bij de overheid',
      not_allowed: 'MP2 en ander vrijwillig sparen\nHet aandeel van je werkgever',
    },
    ph_union: {
      title: 'Vakbondscontributie',
      allowed: 'Contributie die op je loon is ingehouden',
      not_allowed: 'Contributie aan beroepsorganisaties',
    },
    ph_small_benefits: {
      title: 'Kleine voordelen',
      allowed:
        'Rijst, uniform, medische en vergelijkbare voordelen binnen de grenzen van de BIR (de minimis)',
      not_allowed: 'Wat boven die grenzen uitkomt',
    },
    ph_donations: {
      title: 'Giften',
      allowed: 'Erkende goede doelen, kerken en scholen, vanuit een bedrijf',
      not_allowed: 'Giften aan personen\nGroepen zonder erkenning',
    },
    ph_standard: {
      title: 'Standaardaftrek',
      allowed: 'Een vast deel van je omzet, zonder bonnen',
    },
    ph_flat_free: {
      title: 'Belastingvrije omzet',
      allowed: 'Iedereen met het tarief van 8% zonder loondienst',
    },
    pl_costs: {
      title: 'Werknemerskosten',
      allowed: 'Iedereen met een baan\nMeer als je in een andere plaats woont',
    },
    pl_free_pay: {
      title: 'Belastingvrij loon',
      allowed:
        'Loon uit een baan of een opdrachtcontract, tot de jaarlijkse limiet\nOok winst uit een bedrijf, behalve als je jonger dan 26 bent',
    },
    pl_child_relief: {
      title: 'Aftrek voor kinderen',
      allowed:
        'Elk kind, meer vanaf het derde\nHet ongebruikte deel wordt uitbetaald, tot je premies',
    },
    pl_social: {
      title: 'Sociale premies',
      allowed: 'Je eigen aandeel, op je PIT-11',
      not_allowed: 'Het aandeel van je werkgever\nDe zorgpremie van 9%',
    },
    pl_own_social: {
      title: 'Sociale zekerheid voor je bedrijf',
      allowed: 'ZUS-premies voor jezelf',
      not_allowed: 'Premies voor je personeel: dat zijn kosten',
    },
    pl_own_health: {
      title: 'Zorgpremies',
      allowed: 'Het zorgdeel van je eigen ZUS-betalingen',
      not_allowed: 'Particuliere zorgverzekering',
    },
    pl_author: {
      title: 'Kosten voor auteurs',
      allowed:
        'De kosten van vijftig procent op je PIT-11, voor creatief werk\nEén limiet samen met belastingvrij loon',
      not_allowed: 'Werk zonder overdracht van auteursrechten',
    },
    pl_tickets: {
      title: 'Abonnementen',
      allowed:
        'Persoonlijke bus-, trein- of stadsabonnementen voor werk, als ze meer kosten dan het forfait',
      not_allowed: 'Brandstof en losse kaartjes',
    },
    pl_union: {
      title: 'Vakbondscontributie',
      allowed: 'Contributie aan een vakbond, rechtstreeks betaald of via je loon',
      not_allowed: 'Contributie aan andere organisaties',
    },
    pl_ikze: {
      title: 'IKZE',
      allowed: 'Je eigen betalingen aan een IKZE-pensioenrekening',
      not_allowed: 'IKE en PPK',
    },
    pl_internet: {
      title: 'Internet',
      allowed:
        'Internet thuis of mobiel op een rekening\nIn twee opeenvolgende jaren, eenmaal in je leven',
      not_allowed: 'De router en de installatie',
    },
    pl_thermo: {
      title: 'Energiewerken aan je woning',
      allowed:
        'Isolatie, ramen, een warmtepomp of zonnepanelen op een huis dat je bezit\n53.000 zł per persoon in totaal, niet elk jaar',
      not_allowed: 'Gasketels en airconditioners\nWat een subsidie betaalde',
    },
    pl_rehab: {
      title: 'Kosten bij een beperking',
      allowed:
        'Therapie, revalidatieverblijf en medische hulpmiddelen\nAutogebruik, een begeleider, een hulphond en incontinentiemateriaal: elk tot 2.280 zł',
      not_allowed: 'Huishoudelijke apparaten\nTerugbetaalde kosten',
    },
    pl_medicines: {
      title: 'Medicijnen bij een beperking',
      allowed:
        'Medicijnen die een specialist aanbeveelt: vul in wat elke maand boven 100 zł kostte',
      not_allowed: 'Medicijnen zonder advies van een specialist',
    },
    pl_mortgage: {
      title: 'Rente op een oude woninglening',
      allowed: 'Een lening afgesloten van 2002 tot 2006',
      not_allowed:
        'Leningen vanaf 2007\nAflossingen op de lening zelf\nHet deel van een lening boven de limiet voor het jaar waarin je woning klaar was',
    },
    pl_donations: {
      title: 'Giften',
      allowed:
        'Overschrijvingen aan goede doelen en parochies\nGedoneerd bloed: 130 zł per liter, 260 zł vanaf 2027',
      not_allowed: 'Contant geld en giften aan personen',
    },
    pl_church_care: {
      title: 'Liefdadigheid van de kerk',
      allowed: 'Giften voor het zorgwerk van een kerk, met een verslag over het gebruik',
      not_allowed: 'Giften voor de eredienst',
    },
    se_capital: {
      title: 'Rente, dividend en winst',
      allowed: 'Bankrente, dividend en winst bij verkoop',
      not_allowed: 'Een ISK-rekening: alleen het jaarlijkse standaardinkomen telt',
    },
    se_basic: {
      title: 'Basisaftrek',
      allowed: 'Iedereen met inkomen\nMeer voor ouderen',
    },
    se_job: {
      title: 'Heffingskorting werk',
      allowed: 'Loon of winst uit werk',
    },
    se_pension_fee: {
      title: 'Heffingskorting pensioenpremie',
      allowed: 'Alle pensioenpremie die je betaalt',
    },
    se_earned: {
      title: 'Heffingskorting arbeidsinkomen',
      allowed: 'Inkomen boven een klein jaarbedrag',
    },
    se_region: {
      title: 'Regionale vermindering',
      allowed: 'Gemeenten in het noorden en het binnenland',
    },
    se_travel: {
      title: 'Reizen naar je werk',
      allowed: 'Abonnementen, of je eigen auto als die twee uur per dag scheelt',
      not_allowed: 'Dagen thuis\nParkeren',
    },
    se_work_costs: {
      title: 'Andere werkkosten',
      allowed: 'Gereedschap, beschermende kleding en vergunningen die je baan vereist',
      not_allowed: 'Gewone kleding, een bureau of een telefoon\nWat je werkgever levert',
    },
    se_away: {
      title: 'Werk buiten je woonplaats',
      allowed:
        'Huur op een werkplek op meer dan 50 km afstand, en maaltijden in de eerste maand\nEén reis naar huis per week',
      not_allowed: 'Bezoeken van je gezin',
    },
    se_business_trips: {
      title: 'Zakenreizen',
      allowed: 'Je eigen auto, en dagen met overnachting',
      not_allowed: 'Reizen die je werkgever betaalde',
    },
    se_pension: {
      title: 'Pensioensparen',
      allowed: 'Je eigen pensioenpolis of IPS-rekening',
      not_allowed:
        'Sparen in een ISK\nMeer dan een deel van de winst van je bedrijf, als je werkgever in een pensioen voor je stort',
    },
    se_support: {
      title: 'Onderhoud van een ex-partner',
      allowed: 'Regelmatig onderhoud dat is overeengekomen of door een rechter vastgesteld',
      not_allowed: 'Kinderalimentatie',
    },
    se_interest: {
      title: 'Rente op leningen',
      allowed:
        'Een hypotheek, een autolening met onderpand of een lening op beursgenoteerde aandelen',
      not_allowed: 'Leningen zonder onderpand\nStudieleningen',
    },
    se_unemployment: {
      title: 'Werkloosheidsfonds',
      allowed: 'De bijdrage aan je a-kassa',
      not_allowed: 'Vakbondscontributie en inkomensverzekering',
    },
    se_gifts: {
      title: 'Giften',
      allowed:
        'Geld aan een goed doel dat Skatteverket goedkeurt, minstens 200 kr per keer en 2.000 kr in het jaar',
      not_allowed: 'Goederen\nOrganisaties die niet zijn goedgekeurd',
    },
    se_rut: {
      title: 'Huishoudelijke diensten (RUT)',
      allowed: 'Arbeid voor schoonmaak, tuinwerk, verhuizen en kinderopvang',
      not_allowed: 'Materialen en reizen\nContant geld',
    },
    se_rot: {
      title: 'Woningreparaties (ROT)',
      allowed: 'Arbeid voor reparaties en uitbreidingen van een woning die je bezit',
      not_allowed: 'Materialen\nEen woning die je huurt',
    },
    se_solar: {
      title: 'Zonnepanelen',
      allowed: 'Arbeid en materialen voor panelen op een woning die je bezit',
      not_allowed: 'Een nieuwe meterkast',
    },
    se_charger: {
      title: 'Accu en laadpunt',
      allowed: 'Arbeid en materialen voor een accu bij zonnepanelen, of een autolader',
      not_allowed: 'Een accu zonder zonnepanelen',
    },
    no_savings: {
      title: 'Ontvangen rente',
      allowed: 'Rente op bankdeposito’s, vooraf ingevuld in je aangifte',
      not_allowed: 'Rente die je betaalde',
    },
    no_dividends: {
      title: 'Dividend en aandelenwinst',
      allowed: 'Dividend en winst, min verliezen en de afschermingsaftrek (skjermingsfradrag)',
      not_allowed: 'Fondsen op een aandelenspaarrekening die je niet hebt opgenomen',
    },
    no_allowance: {
      title: 'Persoonlijke aftrek',
      allowed: 'Iedereen die in Noorwegen woont',
    },
    no_flat: {
      title: 'Minimumaftrek',
      allowed: 'Een deel van loon of pensioen, in plaats van echte werkkosten',
    },
    no_north: {
      title: 'Aftrek voor het noorden',
      allowed: 'Finnmark en Nord-Troms, ook met een lager tarief',
    },
    no_young: {
      title: 'Werkaftrek voor jongeren',
      allowed: 'Jongeren die door loting voor de proef zijn gekozen, minder bij een hoger loon',
    },
    no_pension: {
      title: 'Heffingskorting pensioen',
      allowed: 'Een staatspensioen, minder naarmate het groeit',
    },
    no_interest: {
      title: 'Rente op leningen',
      allowed:
        'Hypotheek-, studie-, auto- en consumptieleningen, en jouw deel van de lening van een woningcoöperatie',
      not_allowed: 'Aflossingen op de lening zelf\nIncassokosten',
    },
    no_childcare: {
      title: 'Kinderopvang',
      allowed: 'Kinderdagverblijf, naschoolse opvang of een gastouder',
      not_allowed: 'Maaltijden\nSport- en vakantiekampen',
    },
    no_ips: {
      title: 'Pensioensparen (IPS)',
      allowed: 'Je eigen betalingen aan een IPS-rekening uiterlijk 31 december',
      not_allowed: 'Gewone fonds- en aandelenrekeningen',
    },
    no_donations: {
      title: 'Giften',
      allowed: 'Geld aan een erkende organisatie, minstens 500 kr aan één ervan in het jaar',
      not_allowed: 'Goederen\nGiften die de organisatie niet heeft opgegeven',
    },
    no_work_costs: {
      title: 'Werkelijke werkkosten',
      allowed:
        'Gereedschap, werkkleding, een thuiswerkplek of verhuizen voor een baan, als ze meer zijn dan de minimumaftrek',
      not_allowed: 'Studie voor een nieuwe opleiding\nWoon-werkverkeer, dat een eigen rij heeft',
    },
    no_union: {
      title: 'Vakbondscontributie',
      allowed: 'Contributie aan een vakbond met een cao',
      not_allowed: 'Een tweede limiet voor een tweede vakbond',
    },
    no_travel: {
      title: 'Reizen naar werk en naar huis',
      allowed:
        'De kortste route met elk vervoermiddel\nTol en veerboten boven 3.300 kr per jaar, als een auto twee uur per dag scheelt',
      not_allowed: 'Parkeren\nMinder dan 2,5 km enkele reis',
    },
    no_lodging: {
      title: 'Elders wonen voor werk',
      allowed:
        'Huur en stroom op de plek waar je voor werk overnacht\nMaaltijden, alleen als je er niet kunt koken',
      not_allowed: 'Wat je werkgever vergoedt\nLanger dan 24 maanden op één plek',
    },
    no_work_pension: {
      title: 'Pensioen via je werk',
      allowed: 'Je eigen deel, van je loon ingehouden',
      not_allowed: 'Wat je werkgever betaalt',
    },
    no_bsu: {
      title: 'Woningsparen (BSU)',
      allowed:
        'Stortingen uiterlijk 31 december, tot het jaar waarin je 33 wordt, tot 300.000 kr in totaal',
      not_allowed: 'Een jaar waarin je een woning bezit\nRente die de rekening opbracht',
    },
    dk_savings: {
      title: 'Ontvangen rente',
      allowed: 'Rente van banken en leningen die je verstrekte',
      not_allowed: 'Dividend, dat een eigen rij heeft',
    },
    dk_dividends: {
      title: 'Dividend en aandelenwinst',
      allowed: 'Dividend en winst op aandelen',
      not_allowed: 'Een aktiesparekonto, waarvoor een eigen belasting geldt',
    },
    dk_personal: {
      title: 'Persoonlijke aftrek',
      allowed:
        'Iedereen; wat je niet gebruikt gaat naar je partner\nWat je partner niet gebruikt, telt hier niet mee',
    },
    dk_employment: {
      title: 'Werkaftrek',
      allowed: 'Iedereen met werk, berekend uit loon en pensioen',
    },
    dk_job: {
      title: 'Baanaftrek',
      allowed: 'Iedereen met werk boven een jaarbedrag',
    },
    dk_single_parent: {
      title: 'Aftrek alleenstaande ouder',
      allowed: 'Alleenstaande ouders met werk',
    },
    dk_senior: {
      title: 'Aftrek voor ouderen',
      allowed: 'Mensen met werk in de laatste jaren vóór de pensioenleeftijd',
    },
    dk_pension_extra: {
      title: 'Extra pensioenaftrek',
      allowed: 'Een deel van wat jij en je baan in pensioenen storten',
    },
    dk_commute_extra: {
      title: 'Extra aftrek woon-werkverkeer',
      allowed: 'Lagere inkomens, bovenop de aftrek voor woon-werkverkeer',
    },
    dk_interest_relief: {
      title: 'Renteaftrek',
      allowed: 'Netto rente die je betaalt, tot een jaarlijkse limiet',
    },
    dk_green: {
      title: 'Groene cheque',
      allowed: 'Kinderen, maximaal twee, en gepensioneerden, bij lagere inkomens',
    },
    dk_pension: {
      title: 'Particulier pensioen (ratepension)',
      allowed: 'Je eigen betalingen aan een ratepension',
      not_allowed:
        'Aldersopsparing\nWat je loon al heeft ingelegd: een ratepension daar gebruikt dezelfde grens',
    },
    dk_interest: {
      title: 'Rente op leningen',
      allowed: 'Hypotheek-, bank-, kaart- en studieleningen',
      not_allowed: 'Aflossingen op de lening zelf\nRente op belastingschuld',
    },
    dk_commuting: {
      title: 'Woon-werkverkeer',
      allowed:
        'Elke dag op het werk, boven 24 km heen en terug, met elk vervoermiddel\nBoven 120 km per dag vul je de helft van de kilometers in\nIn een afgelegen gemeente tellen ze allemaal, tegen 3,51 kr (2,70 kr vanaf 2027)',
      not_allowed: 'Dagen thuis of ziek\nEen bedrijfsauto',
    },
    dk_union: {
      title: 'Vakbondscontributie',
      allowed: 'Normale contributie die je vakbond opgaf',
      not_allowed: 'Het deel voor een a-kasse',
    },
    dk_akasse: {
      title: 'Werkloosheidsverzekering',
      allowed: 'A-kasse, efterløn en fleksydelse',
      not_allowed: 'Vakbondscontributie',
    },
    dk_services: {
      title: 'Hulp in huis',
      allowed: 'Arbeid voor schoonmaak, kinderopvang thuis of tuinwerk, digitaal betaald',
      not_allowed: 'Materialen\nContant geld',
    },
    dk_renovation: {
      title: 'Groene renovatie',
      allowed: 'Arbeid voor isolatie, ramen of een warmtepomp, door een btw-plichtig bedrijf',
      not_allowed: 'Materialen en nieuwbouw\nWerk met een overheidssubsidie',
    },
    dk_exercise: {
      title: 'Sport en muzieklessen',
      allowed: 'Een commerciële sportschool, yoga of muzieklessen, als je 30 jaar of ouder bent',
      not_allowed: 'Sportclubs\nGesubsidieerde avondcursussen',
    },
    dk_work_costs: {
      title: 'Andere werkkosten',
      allowed: 'Cursussen die je vaardigheden op peil houden en vakboeken',
      not_allowed: 'Gewone kleding en eten\nVervolgonderwijs',
    },
    dk_travel: {
      title: 'Zakenreizen en dubbele huishouding',
      allowed: 'Maaltijden en onderdak op een tijdelijke werkplek, voor 24 uur of langer',
      not_allowed: 'Dagreizen\nWat je werkgever vergoedt',
    },
    dk_child_support: {
      title: 'Kinderalimentatie',
      allowed:
        'Betalingen volgens een schriftelijke overeenkomst, voor het deel boven het maandbedrag',
      not_allowed: 'Een kind dat bij jou is ingeschreven',
    },
    dk_spouse_support: {
      title: 'Onderhoud van een ex-partner',
      allowed: 'Betalingen na een scheiding of echtscheiding',
      not_allowed: 'Betalingen terwijl je samenwoont',
    },
    dk_charity: {
      title: 'Giften',
      allowed: 'Erkende goede doelen en geloofsgroepen die je CPR-nummer hebben',
      not_allowed: 'Contributie\nAankopen',
    },
    tr_contributions: {
      title: 'Sociale zekerheid',
      allowed: 'Iedereen met loon, tot een jaarlijks plafond',
    },
    tr_minimum_wage: {
      title: 'Vrijstelling minimumloon',
      allowed: 'De belasting over het minimumloon, voor iedereen met loon',
    },
    tr_disability: {
      title: 'Aftrek voor beperking',
      allowed:
        'Naar graad, voor jou of iemand die je onderhoudt\nOok voor een vrij beroep, maar niet voor een handelaar met volledige boekhouding',
    },
    tr_rent_free: {
      title: 'Belastingvrije huur',
      allowed:
        'Huur van woningen die je verhuurt, één bedrag per jaar voor alle samen: tot dat bedrag geef je de huur niet aan\nNiet voor een winkel of kantoor',
    },
    tr_rent_costs: {
      title: 'Forfaitaire kosten van verhuur',
      allowed: 'Een vast deel van de huur, zonder bonnen',
    },
    tr_insurance: {
      title: 'Zorg- en persoonlijke verzekering',
      allowed:
        'Zorg-, ongevallen-, overlijdens- of arbeidsongeschiktheidsdekking voor jou, je partner en kinderen',
      not_allowed: 'Particulier pensioen (BES)\nDekking voor volgend jaar',
    },
    tr_life: {
      title: 'Levensverzekering met sparen',
      allowed: 'Premies voor jou, je partner en kinderen',
      not_allowed: 'Particulier pensioen (BES)',
    },
    tr_union: {
      title: 'Vakbondscontributie',
      allowed: 'Contributie op je loonstrook of een bewijs van de vakbond',
      not_allowed: 'Contributie aan andere verenigingen',
    },
    tr_education: {
      title: 'Onderwijs',
      allowed:
        'Particuliere school, kinderopvang, cursussen, boeken en de schoolbus, met een factuur\nVoor jou, je partner en kinderen onder 18 (25 als ze studeren)',
      not_allowed: 'Collegegeld van staats- en stichtingsuniversiteiten\nScholen in het buitenland',
    },
    tr_health: {
      title: 'Gezondheid',
      allowed:
        'Onderzoeken, tests, operaties, medicijnen, brillen en lenzen, met een factuur\nVoor jou, je partner en kinderen onder 18 (25 als ze studeren)',
      not_allowed: 'Behandeling in het buitenland',
    },
    tr_donations: {
      title: 'Giften',
      allowed:
        'Overheidsinstanties, verenigingen van algemeen nut en stichtingen met een belastingvrijstelling',
      not_allowed: 'Andere verenigingen\nGiften aan personen',
    },
    tr_donations_full: {
      title: 'Giften zonder limiet',
      allowed:
        'Geldgiften aan Kızılay, Yeşilay of Darülaceze\nOpenbare scholen, ziekenhuizen en AFAD-acties',
      not_allowed: 'Particuliere scholen en klinieken\nParticuliere acties',
    },
    tr_bagkur: {
      title: 'Bağ-Kur',
      allowed: 'Premies die je in het jaar voor jezelf betaalde',
      not_allowed: 'Premies die je nog schuldig bent',
    },
    tr_export: {
      title: 'Diensten voor klanten in het buitenland',
      allowed:
        'Winst uit software-, ontwerp-, engineering- of datawerk voor een klant in het buitenland, op tijd naar Türkiye gehaald',
      not_allowed: 'Diensten die in Türkiye worden gebruikt',
    },
    ua_rent: {
      title: 'Ontvangen huur',
      allowed: 'Huur voor een woning of een ander gebouw, belast tegen 5%',
      not_allowed:
        'Grond, belast tegen 18%: vul het in bij overig inkomen\nHuur van een bedrijf of eenmanszaak, die de belasting al inhoudt',
    },
    ua_rent_before: {
      title: 'Huur vóór 23 oktober 2026',
      allowed: 'Huur voor onroerend goed ontvangen toen het oude tarief gold',
      not_allowed: 'Huur die sindsdien is ontvangen',
    },
    ua_benefit: {
      title: 'Sociale belastingkorting (ПСП)',
      allowed: 'Wat je werkgever elke maand onbelast liet, volgens je inkomensverklaring',
      not_allowed: 'Twee werkgevers tegelijk',
    },
    ua_education: {
      title: 'Onderwijs',
      allowed:
        'Kosten voor een Oekraïense kleuterschool, school, muziekschool, jeugdsportschool, beroepsschool of universiteit\nVoor jou, je echtgenoot, ouders, kinderen of een kind voor wie je zorgt',
      not_allowed: 'Scholen in het buitenland\nStudentenhuizen',
    },
    ua_mortgage: {
      title: 'Hypotheekrente',
      allowed: 'Rente op de lening voor je hoofdverblijf; boven 100 m² alleen het deel voor 100 m²',
      not_allowed: 'Aflossingen op de lening zelf\nEen tweede woning\nNa het tiende jaar',
    },
    ua_life: {
      title: 'Levensverzekering en pensioen',
      allowed:
        'Je eigen levenspolis van vijf jaar of langer, een pensioenfonds of een pensioendeposito',
      not_allowed:
        'Zorg-, auto- of reisverzekering\nMaanden zonder dekking: de grens gaat per maand',
    },
    ua_life_family: {
      title: 'Levensverzekering en pensioen gezin',
      allowed: 'Polissen en pensioenbetalingen voor een partner, ouders of kinderen',
      not_allowed:
        'Zorg-, auto- of reisverzekering\nMaanden zonder dekking: de grens gaat per maand',
    },
    ua_rent_home: {
      title: 'Huur',
      allowed: 'De woning die je huurt, met een echt huurcontract',
      not_allowed: 'Als de staat je woonkosten betaalt',
    },
    ua_housing: {
      title: 'Betaalbare woning',
      allowed: 'Kosten van een woning binnen een staatsprogramma voor betaalbare woningen',
      not_allowed: 'єОселя, waarbij alleen de rente telt\nEen gewone woningaankoop',
    },
    ua_fertility: {
      title: 'Vruchtbaarheidsbehandeling',
      allowed: 'Kunstmatige voortplanting, met kwitanties op jouw naam',
      not_allowed: 'Medicijnen en andere behandeling',
    },
    ua_adoption: {
      title: 'Adoptie',
      allowed: 'Staatsdiensten en leges voor een adoptie',
      not_allowed: 'Andere kosten',
    },
    ua_vehicle: {
      title: 'Voertuigaanpassing',
      allowed: 'Je eigen auto omgebouwd naar gas of biobrandstof',
      not_allowed: 'Elektrische ombouw\nEen auto kopen of repareren',
    },
    ua_donations: {
      title: 'Giften',
      allowed: 'Geld of goederen aan een organisatie in het register van non-profitorganisaties',
      not_allowed:
        'Persoonlijke kaarten van vrijwilligers\nUNITED24 en rekeningen van de Nationale Bank',
    },
    br_flat: {
      title: 'Vereenvoudigde aftrek',
      allowed: 'Iedereen, in plaats van alle andere claims',
    },
    br_dependants: {
      title: 'Personen ten laste',
      allowed: 'Elke persoon die je onderhoudt, in het volledige model',
    },
    br_senior: {
      title: 'Pensioen vanaf 65',
      allowed: 'Een deel van elk pensioen vanaf de maand waarin je 65 wordt',
    },
    br_reduction: {
      title: 'Vermindering bij lager inkomen',
      allowed: 'Lagere inkomens, en onder een jaarlimiet de hele belasting',
    },
    br_inss: {
      title: 'INSS',
      allowed: 'Sociale zekerheid die op je loon is ingehouden, of die je zelf betaalde',
      not_allowed: 'INSS over het dertiende salaris\nDe INSS van een huishoudelijke hulp',
    },
    br_health: {
      title: 'Gezondheid',
      allowed:
        'Artsen, tandartsen, psychologen, ziekenhuizen, onderzoeken en zorgplannen, voor jou en je afhankelijke gezinsleden',
      not_allowed:
        'Medicijnen en vaccins buiten een ziekenhuisrekening\nWat een plan terugbetaalde',
    },
    br_education: {
      title: 'Onderwijs',
      allowed:
        'Kosten voor school, universiteit, technische en postdoctorale opleidingen, voor jou en je afhankelijke gezinsleden',
      not_allowed: 'Taal-, muziek- en sportlessen\nBoeken, uniformen en examencursussen',
    },
    br_pension: {
      title: 'Particulier pensioen (PGBL)',
      allowed:
        'Betalingen aan een PGBL of je eigen deel van een plan via je werk\nAlleen als je ook aan INSS of een regeling voor ambtenaren betaalt, of daar een pensioen van ontvangt',
      not_allowed: 'VGBL\nHet aandeel van je werkgever',
    },
    br_alimony: {
      title: 'Alimentatie',
      allowed: 'Geld dat een rechter of een notariële akte heeft vastgesteld',
      not_allowed: 'Vrijwillige betalingen\nEen kind dat je ook als persoon ten laste claimt',
    },
    br_funds: {
      title: 'Fondsen voor kinderen en ouderen, cultuur',
      allowed:
        'Officiële fondsen voor kinderen en ouderen\nGoedgekeurde cultuur- en recyclingprojecten',
      not_allowed:
        'Giften rechtstreeks aan een goed doel\nPolitieke partijen\nRouanet-projecten onder artikel 26, die voor een deel meetellen',
    },
    br_sport: {
      title: 'Sportprojecten',
      allowed: 'Projecten die het ministerie van Sport heeft goedgekeurd',
      not_allowed: 'Lidmaatschap van een club',
    },
    mx_exempt: {
      title: 'Vrijgesteld loon',
      allowed: 'Het vrijgestelde deel van je kerstbonus, vakantietoeslag, winstdeling en overwerk',
      not_allowed: 'Je gewone loon',
    },
    mx_blind: {
      title: 'Vaste 35% van de huur',
      allowed: 'Iedereen die geen werkelijke kosten claimt',
    },
    mx_dividends: {
      title: 'Dividend',
      allowed:
        'Dividend van Mexicaanse bedrijven\nNog eens 10% wordt definitief ingehouden: laat dat weg',
      not_allowed: 'De winst op beursgenoteerde aandelen, apart belast',
    },
    mx_predial: {
      title: 'Onroerendgoedbelasting',
      allowed: 'De predial van het onroerend goed dat je verhuurt',
      not_allowed: 'Andere kosten: de vaste 35% dekt ze',
    },
    mx_medical: {
      title: 'Medische kosten',
      allowed:
        'Artsen, tandartsen, psychologen, voedingsdeskundigen, ziekenhuizen en onderzoeken, met een CFDI\nVoor jou, je partner, ouders, kinderen of kleinkinderen',
      not_allowed: 'Medicijnen uit de apotheek\nWat een verzekeraar betaalde',
    },
    mx_glasses: {
      title: 'Brillen',
      allowed: 'Brillen op sterkte, met de glazen omschreven op de CFDI',
      not_allowed: 'Zonnebrillen',
    },
    mx_insurance: {
      title: 'Zorgverzekering',
      allowed:
        'Premies voor medische dekking voor jou, je partner, ouders, kinderen of kleinkinderen',
      not_allowed: 'Leven- en autoverzekering',
    },
    mx_mortgage: {
      title: 'Hypotheekrente',
      allowed: 'De reële rente op het jaaroverzicht van je kredietverstrekker',
      not_allowed:
        'Aflossingen en nominale rente\nEen woning die je verhuurt\nHet deel van een lening boven 750.000 UDIS, ongeveer $ 6,5 miljoen',
    },
    mx_bus: {
      title: 'Schoolbus',
      allowed: 'Een bus waarvoor de school van je kind of kleinkind elke leerling laat betalen',
      not_allowed: 'Vervoer op vrijwillige basis en benzine',
    },
    mx_funeral: {
      title: 'Uitvaart',
      allowed: 'De uitvaart van je partner, een ouder, grootouder, kind of kleinkind',
      not_allowed: 'Plannen die vooraf zijn betaald',
    },
    mx_donations: {
      title: 'Giften',
      allowed:
        'Organisaties op de lijst van SAT (donatarias autorizadas)\nDe limiet volgt het inkomen van vorig jaar; hier geldt dat van dit jaar in plaats daarvan',
      not_allowed: 'Giften aan personen',
    },
    mx_tuition: {
      title: 'Particuliere school',
      allowed:
        'Maandelijks schoolgeld van preescolar tot bachillerato, op een school met RVOE\nVoor een kind dat in het jaar van schoolniveau wisselde: de hogere limiet',
      not_allowed: 'Inschrijving, boeken en uniformen\nUniversiteit',
    },
    mx_retirement: {
      title: 'Pensioensparen',
      allowed: 'Vrijwillig langetermijnsparen in je Afore, of een persoonlijk pensioenplan',
      not_allowed: 'De betalingen van je werkgever\nSpaargeld dat je vóór je 65e kunt opnemen',
    },
    mx_savings: {
      title: 'Bijzondere spaarrekeningen',
      allowed: 'Rekeningen, verzekeringen of fondsen onder artikel 185',
      not_allowed: 'Gewoon sparen',
    },
    mx_disability: {
      title: 'Kosten van een beperking',
      allowed: 'Behandeling, verpleging en hulpmiddelen, met een attest van 50% of meer',
      not_allowed: 'Facturen waarop de beperking niet staat',
    },
    in_standard: {
      title: 'Standaardaftrek',
      allowed: 'Iedereen met loon of een pensioen',
    },
    in_repairs: {
      title: 'Dertig procent van de huur',
      allowed: 'Iedereen die een woning verhuurt, voor reparaties en verzekering',
    },
    in_disability: {
      title: 'Beperking',
      allowed: 'Jijzelf, met een attest',
    },
    in_dependant_care: {
      title: 'Zorg voor familie met een beperking',
      allowed:
        'Behandeling, verpleging, training en revalidatie die je betaalde\nEen goedgekeurde verzekering voor dat familielid',
      not_allowed: 'Een familielid dat geen attest heeft of de aftrek zelf claimt',
    },
    in_first_home_loan: {
      title: 'Extra rente voor een eerste woning',
      allowed:
        'Rente boven de limiet voor een woninglening, voor een lening die van april 2019 tot en met maart 2022 is goedgekeurd\nJe eerste woning, met een waarde voor het zegelrecht tot ₹ 45 lakh',
      not_allowed: 'Later goedgekeurde leningen',
    },
    in_vehicle_loan: {
      title: 'Lening voor een elektrisch voertuig',
      allowed: 'Rente op een lening die van april 2019 tot en met maart 2023 is goedgekeurd',
      not_allowed: 'Aflossingen op de lening zelf\nLater goedgekeurde leningen',
    },
    in_rebate: {
      title: 'Korting',
      allowed:
        'Lagere inkomens: geen belasting onder een jaarlimiet, die in het nieuwe stelsel hoger is',
    },
    in_savings: {
      title: 'Sparen en verzekering (80C)',
      allowed:
        'EPF, PPF, ELSS, NSC, Sukanya en een belastingspaardeposito van 5 jaar\nLevensverzekering, collegegeld voor twee kinderen, aflossing van een woninglening',
      not_allowed: 'Het EPF-aandeel van je werkgever\nLevensverzekering voor je ouders',
    },
    in_rent: {
      title: 'Huur',
      allowed:
        'De woning die je huurt en waarin je woont, met huurbewijzen\nHuur aan een ouder die de woning bezit',
      not_allowed:
        'Een woning die je bezit, of die je partner of kind bezit waar je woont\nHet PAN van de verhuurder ontbreekt bij huur boven ₹ 1 lakh',
    },
    in_health: {
      title: 'Zorgverzekering',
      allowed:
        'Premies voor jou, je partner en kinderen, niet contant\nControles, tot ₹ 5.000\nMedische kosten van iedereen van 60 jaar of ouder zonder verzekering',
      not_allowed: 'Dekking die je werkgever betaalt\nSchoonouders, broers en zussen',
    },
    in_health_parents: {
      title: 'Zorgverzekering voor ouders',
      allowed:
        'Premies voor je ouders, niet contant\nMedische kosten van een ouder van 60 jaar of ouder zonder verzekering',
      not_allowed: 'Schoonouders',
    },
    in_home_loan: {
      title: 'Rente op woninglening',
      allowed: 'Rente op de woning waarin je woont, zodra die klaar is',
      not_allowed:
        'Aflossingen op de lening zelf: dat is sparen (80C)\nMeer dan ₹ 30.000 voor reparaties, of voor een woning die meer dan vijf jaar na de lening klaar is',
    },
    in_municipal_tax: {
      title: 'Gemeentelijke belasting',
      allowed: 'Onroerendgoedbelasting die je in het jaar betaalde voor de woning die je verhuurt',
      not_allowed: 'Servicekosten en reparaties: de dertig procent dekt ze',
    },
    in_let_interest: {
      title: 'Leningrente op een verhuurde woning',
      allowed: 'Rente op de lening voor de woning die je verhuurt',
      not_allowed: 'Aflossingen op de lening zelf',
    },
    in_nps: {
      title: 'Extra NPS',
      allowed: 'Je eigen stortingen in NPS, bovenop 80C',
      not_allowed: 'Roepies die al onder 80C meetellen\nHet aandeel van je werkgever',
    },
    in_nps_employer: {
      title: 'NPS van de werkgever',
      allowed: 'Wat je werkgever in je NPS stort, in beide stelsels',
      not_allowed: 'Je eigen stortingen',
    },
    in_education_loan: {
      title: 'Rente op studielening',
      allowed: 'Rente op een banklening voor een studie na klas 12\nTot acht jaar',
      not_allowed: 'Aflossingen op de lening zelf\nLeningen van familie',
    },
    in_deposit_interest: {
      title: 'Rente op deposito’s',
      allowed:
        'Rente op een spaarrekening, al in je overige inkomen\nVanaf 60 alle rente op deposito’s',
      not_allowed: 'Termijndeposito’s vóór 60\nObligaties',
    },
    in_illness: {
      title: 'Ernstige ziekte',
      allowed:
        'Kanker, nierfalen en andere ziekten op de lijst, met een recept van een specialist\nVan jou of een persoon ten laste, ook een ouder',
      not_allowed: 'Gewone ziekte\nWat verzekering betaalde',
    },
    in_donations: {
      title: 'Giften',
      allowed: 'Erkende goede doelen, per bank, met Form 114',
      not_allowed: 'Contant geld boven ₹ 2.000\nGoederen en voedsel',
    },
    in_donations_full: {
      title: 'Giften aan nationale fondsen',
      allowed: 'PM CARES, de hulpfondsen van de premier en van de chief ministers',
      not_allowed: 'Contant geld boven ₹ 2.000',
    },
    in_professional_tax: {
      title: 'Beroepsbelasting',
      allowed: 'Belasting van de staat, op je loon ingehouden',
      not_allowed: 'Inkomstenbelasting en EPF',
    },
    in_child_allowance: {
      title: 'Kindertoelagen',
      allowed:
        'Toelagen die je werkgever voor twee kinderen betaalt: tot ₹ 3.000 per maand elk voor school, ₹ 9.000 voor een internaat',
      not_allowed: 'Schoolgeld zonder toelage',
    },
    cn_basic: {
      title: 'Basisaftrek',
      allowed: 'Iedereen, voor het hele jaar',
    },
    cn_children: {
      title: 'Kinderen',
      allowed: 'Elk kind van de geboorte tot het einde van de voltijdstudie, per maand',
    },
    cn_elders: {
      title: 'Ouders van 60 jaar of ouder',
      allowed: 'Eén bedrag voor beide ouders, gedeeld met broers en zussen',
    },
    cn_rent: {
      title: 'Huur',
      allowed: 'Een vast bedrag per stad, wat de huur ook is',
    },
    cn_loan: {
      title: 'Lening eerste woning',
      allowed: 'Een vast bedrag per maand, wat de rente ook is',
    },
    cn_study: {
      title: 'Vervolgstudie',
      allowed:
        'Een graadopleiding in China per maand\nEen certificaat op de officiële lijst, eenmalig',
    },
    cn_bonus: {
      title: 'Jaarlijkse bonus',
      allowed:
        'De bonus die je één keer per jaar krijgt (全年一次性奖金), apart belast als dat minder kost',
      not_allowed: 'Maand- en kwartaalbonussen: dat is loon',
    },
    cn_contributions: {
      title: 'Sociale verzekering en woonfonds',
      allowed:
        'Je eigen aandeel in pensioen, zorg, werkloosheid en woonfonds\nDe percentages verschillen per stad: neem het bedrag van je loonstrook',
      not_allowed: 'Het aandeel van je werkgever',
    },
    cn_pension: {
      title: 'Persoonlijk pensioen',
      allowed: 'Dit jaar gestort op je 个人养老金-rekening',
      not_allowed: 'Andere pensioenproducten',
    },
    cn_illness: {
      title: 'Ernstige ziekte',
      allowed:
        'Kosten binnen de lijst van de openbare verzekering die je zelf betaalde\nVoor jou, je partner of kinderen onder 18, één persoon tegelijk',
      not_allowed: 'Kosten buiten de lijst\nDe rekeningen van je ouders',
    },
    cn_health_insurance: {
      title: 'Fiscaal gunstige zorgverzekering',
      allowed: 'Een polis met een belastingcode (税优识别码)',
      not_allowed: 'Elke andere zorgverzekering',
    },
    cn_annuity: {
      title: 'Pensioen via werk',
      allowed:
        'Je eigen deel van een bedrijfs- of beroepspensioen, bij loon tot drie keer het gemiddelde loon van je stad',
      not_allowed: 'Het aandeel van je werkgever',
    },
    cn_donations: {
      title: 'Giften',
      allowed: 'Via een erkend goed doel of een overheidskantoor, met een bewijs',
      not_allowed: 'Giften rechtstreeks aan een persoon',
    },
    nz_earner: {
      title: 'Heffingskorting onafhankelijke verdiener',
      allowed: 'Een middeninkomen, zonder gezinskortingen of een uitkering',
    },
    nz_donations: {
      title: 'Giften',
      allowed:
        'Scholen, kleuterscholen, kerken en erkende goede doelen, $ 5 of meer per gift\nWordt ook uitbetaald als je geen belasting verschuldigd bent',
      not_allowed: 'School- en cursusgeld, loten en goederen\nGiften via je loon',
    },
    nz_family_boost: {
      title: 'FamilyBoost',
      allowed: 'Kosten van een erkend centrum voor jonge kinderen, per kwartaal geclaimd',
      not_allowed: 'Kosten die de Childcare Subsidy betaalt\nGiften aan het centrum',
    },
    nz_income_protection: {
      title: 'Inkomensverzekering',
      allowed: 'Dekking waarvan de uitkering wordt belast',
      not_allowed: 'Levensverzekering',
    },
    nz_tax_agent: {
      title: 'Belastingadviseur',
      allowed:
        'Een vergoeding voor het opstellen van je aangifte\nRente die je aan Inland Revenue betaalde',
      not_allowed: 'Boetes',
    },
    nz_investment_costs: {
      title: 'Beleggingskosten',
      allowed: 'Rente op een lening voor aandelen\nCommissie op rente of dividend',
      not_allowed: 'Bankkosten en rente op een woninglening',
    },
    nz_imputation: {
      title: 'Imputatiekortingen',
      allowed:
        'Kortingen op Nieuw-Zeelandse dividenden, ook in je overige inkomen\nNooit uitbetaald: wat overblijft, gaat naar het volgende jaar',
      not_allowed: 'Buitenlands dividend',
    },
    jp_disaster: {
      title: 'Opruimen na een ramp',
      allowed: 'Puin ruimen en herstel na een storm, aardbeving of sneeuw, binnen een jaar',
      not_allowed: 'Wat de verzekering betaalde',
    },
    th_gpf: {
      title: 'Overheidspensioenfonds (GPF)',
      allowed: 'Je eigen bijdragen als ambtenaar (กบข.)',
      not_allowed: 'De bijdragen van de overheid',
    },
    th_spouse_life: {
      title: 'Levensverzekering van je partner',
      allowed:
        'Een polis van tien jaar of langer voor een partner zonder inkomen, het hele jaar getrouwd',
      not_allowed: 'Een partner met inkomen: die claimt het zelf',
    },
    de_spouse_work: {
      title: 'Werkkosten van je partner',
      allowed: 'Woon-werkverkeer, dagen thuis, apparatuur en cursussen van de ander op je aangifte',
      not_allowed: 'Je eigen kosten, die een eigen rij hebben',
    },
    de_riester: {
      title: 'Riester-contract',
      allowed:
        'Je eigen betalingen, zonder de staatstoelagen\nEen contract van vóór 2027: voor nieuwere gelden andere limieten, die hier niet worden berekend',
      not_allowed: 'Een contract zonder certificaat\nDe basisrente (Rürup)',
    },
    pl_internet_last: {
      title: 'Internet, tweede jaar',
      allowed:
        'Internet thuis of mobiel op een rekening, als je het voor het eerst voor 2026 claimde',
      not_allowed: 'Een eerste claim: de aftrek is afgelopen\nDe router en de installatie',
    },
    fr_spouse_costs: {
      title: 'Werkkosten van je partner',
      allowed:
        'Woon-werkverkeer, volgens de officiële schaal\nMaaltijden buiten de deur, werkkleding en cursussen',
      not_allowed: 'Meer dan 40 km enkele reis zonder reden\nWat de werkgever terugbetaalde',
    },
    mx_subsidy: {
      title: 'Werkgelegenheidssubsidie',
      allowed: 'De maanden waarin je loonstroken er een tonen, bij laag loon',
      not_allowed: 'Maanden met hoger loon',
    },
    mx_business_income: {
      title: 'Bedrijfsinkomsten',
      allowed: 'Honoraria en verkopen met een CFDI',
      not_allowed: 'Inkomsten onder RESICO, dat een eigen aangifte heeft',
    },
    ph_donations_full: {
      title: 'Giften die volledig meetellen',
      allowed:
        'Prioriteitsprojecten van de overheid\nErkende ngo’s waarvan het certificaat dat vermeldt',
      not_allowed: 'Andere giften aan erkende goede doelen',
    },
    es_disabled_family: {
      title: 'Beperking in het gezin',
      allowed:
        'Elk kind of elke ouder van jou met een attest, terwijl je werkt of een uitkering krijgt\nIeder de helft voor kinderen die beide ouders claimen\nWordt ook uitbetaald als je geen belasting verschuldigd bent',
    },
    us_scholarship: {
      title: 'Giften voor schoolbeurzen',
      allowed: 'Contante giften aan een beursgroep op de lijst van je staat',
      not_allowed:
        'Giften in een staat die niet is aangesloten\nDezelfde gift die je als donatie claimt\nWat je al terugkrijgt via een heffingskorting van de staat',
    },
    id_borne: {
      title: 'Belasting die de staat betaalt',
      allowed:
        'Loon tot Rp 10 miljoen per maand in de beroepen die eronder vallen\nJe werkgever telt het bij je loon op',
    },
    kr_insurance_disabled: {
      title: 'Verzekering bij een beperking',
      allowed:
        'Een polis uitsluitend voor mensen met een beperking, voor jou of een persoon ten laste',
      not_allowed: 'Dezelfde premie die hierboven al meetelt',
    },
    kr_religious: {
      title: 'Religieuze giften',
      allowed: 'Kerken, tempels en andere religieuze organisaties',
      not_allowed: 'Offergaven zonder bewijs',
    },
    se_rental_income: {
      title: 'Huur',
      allowed:
        'Huur voor je eigen huis of vakantiehuis: 40.000 kr en een vijfde ervan blijven onbelast',
      not_allowed:
        'Een coöperatieve flat, waar de maandelijkse bijdrage telt in plaats van het vijfde',
    },
    ie_widowed_parent: {
      title: 'Korting weduwe/weduwnaar met kind',
      allowed: 'Een ouder met een kind thuis, in de vijf jaar nadat een partner is overleden',
    },
    it_pay_bonus: {
      title: 'Bonussen voor lager loon',
      allowed:
        'Werknemers die deze bonussen niet in hun loon kregen\nUitbetaald, ook als je geen belasting verschuldigd bent',
    },
    de_alimony: {
      title: 'Onderhoud van een ex-partner',
      allowed:
        'Alimentatie, met hun toestemming op Anlage U\nHun basiszorgverzekering komt daarbovenop, telt hier niet mee',
      not_allowed: 'Kinderalimentatie',
    },
    it_alimony: {
      title: 'Onderhoud van een ex-partner',
      allowed: 'Regelmatige betalingen die een rechter heeft vastgesteld',
      not_allowed: 'Kinderalimentatie\nEen bedrag ineens',
    },
    it_disabled_care: {
      title: 'Zorg bij een beperking',
      allowed:
        'Verpleegkundigen, therapeuten, zorgpersoneel, huisartsen en medicijnen, voor jou of naaste familie',
      not_allowed: 'Specialisten en operaties: dat zijn medische kosten',
    },
    it_music: {
      title: 'Muziek van kinderen',
      allowed: 'Conservatoria, koren, orkesten en geregistreerde muziekscholen, van 5 tot 18',
      not_allowed: 'Privélessen\nEen inkomen boven € 36.000',
    },
    it_agent: {
      title: 'Makelaar',
      allowed: 'De vergoeding voor de aankoop van je hoofdverblijf',
      not_allowed: 'Een woning die je verhuurt of een tweede woning',
    },
    it_funeral: {
      title: 'Uitvaart',
      allowed: 'De uitvaart van wie dan ook, tot de limiet per uitvaart',
      not_allowed: 'Een graf dat je vooraf kocht',
    },
    it_aids: {
      title: 'Hulpmiddelen bij een beperking',
      allowed: 'Rolstoelen, liften, en telefoons of computers die helpen',
      not_allowed: 'Bouwwerken die je ook als renovatie claimt',
    },
    ca_caregiver: {
      title: 'Bedrag voor mantelzorger',
      allowed: 'Een kind met een beperking, of een volwassen familielid dat van je afhankelijk is',
    },
    any_business_income: {
      title: 'Bedrijfsinkomsten',
      allowed:
        'Betalingen van klanten, verkopen en commissies\nAlles wat je bedrijf in het jaar verdiende',
      not_allowed: 'Je loon\nLeningen en je eigen inbreng',
    },
    br_business_expense: {
      title: 'Bedrijfskosten',
      allowed: 'Huur, stroom, telefoon, benodigdheden en personeel voor je werk',
      not_allowed:
        'Brandstof, vervoer en parkeren, tenzij je handelsvertegenwoordiger bent\nApparatuur en leasing\nPrivé-uitgaven',
    },
    fr_rental_expense: {
      title: 'Verhuurkosten',
      allowed:
        'Reparaties, verbeteringen aan een woning, verzekering, onroerendgoedbelasting en makelaarskosten\nRente op de lening, voor zover de huur die dekt',
      not_allowed:
        'Rente boven de huur: die wacht op latere huur\nBouwen of uitbreiden\nAflossingen op de lening zelf',
    },
    br_rental_expense: {
      title: 'Verhuurkosten',
      allowed:
        'Onroerendgoedbelasting (IPTU) en bijdragen aan de vereniging van eigenaren die je betaalde\nKosten van makelaar, platform en inning van de huur',
      not_allowed: 'Reparaties, verzekering en verbeteringen\nRente en aflossingen op leningen',
    },
    tr_business_income: {
      title: 'Bedrijfsinkomsten',
      allowed:
        'Betalingen van klanten, verkopen en commissies\nAlles wat je bedrijf in het jaar verdiende',
      not_allowed:
        'Je loon\nWinst volgens de eenvoudige methode (basit usul)\nInkomsten uit content of apps via de bankrekening waarop 15% wordt ingehouden',
    },
    tr_rental_expense: {
      title: 'Verhuurkosten',
      allowed:
        'Reparaties, verzekering, onroerendgoedbelasting en makelaarskosten\nVijf jaar lang 5% van wat één verhuurde woning je kostte, en de huur die je zelf voor je woning betaalt, tot de huur die je ontvangt',
      not_allowed: 'Rente op leningen\nVerbeteringen',
    },
    any_business_expense: {
      title: 'Bedrijfskosten',
      allowed:
        'Kosten alleen voor het bedrijf\nSoftware, benodigdheden, advertenties, reizen naar klanten',
      not_allowed: 'Privé-uitgaven\nBoetes',
    },
    no_rental_income: {
      title: 'Huurinkomsten',
      allowed:
        'Huur van een pand waarin je niet woont\nKorte verhuur van je eigen woning of vakantiehuis, minder dan 30 dagen: vul 85% in van wat boven 15.000 kr komt, zonder kosten',
      not_allowed:
        'Een deel van je eigen woning dat je langer verhuurt, als je zelf minstens de helft gebruikt: dat is belastingvrij',
    },
    any_rental_income: {
      title: 'Huurinkomsten',
      allowed: 'Huur die je in het jaar ontving',
      not_allowed: 'Terugbetaalbare borgsommen\nGeld uit de verkoop van het onroerend goed',
    },
    vn_rental_income: {
      title: 'Huurinkomsten',
      allowed: 'Huur die je in het jaar ontving',
      not_allowed: 'Korte verblijven: die tellen als bedrijf\nTerugbetaalbare borgsommen',
    },
    cn_rental_income: {
      title: 'Huurinkomsten',
      allowed: 'Huur die je in het jaar ontving, min de belastingen die je daarover betaalde',
      not_allowed: 'Terugbetaalbare borgsommen\nGeld uit de verkoop van het onroerend goed',
    },
    cn_repairs: {
      title: 'Reparaties aan wat je verhuurt',
      allowed: 'Reparaties met een factuur, tot ¥ 800 per maand',
      not_allowed: 'Verbeteringen en meubels',
    },
    ie_rental_expense: {
      title: 'Verhuurkosten',
      allowed: 'Reparaties, verzekering, kosten van makelaar en RTB, en de rente op de lening',
      not_allowed: 'Local Property Tax\nAflossingen op de lening zelf\nVerbeteringen',
    },
    any_rental_expense: {
      title: 'Verhuurkosten',
      allowed: 'Reparaties, verzekering, onroerendgoedbelasting en makelaarskosten',
      not_allowed:
        'Aflossingen op leningen, behalve de rente waar die is toegestaan\nVerbeteringen',
    },
  },
};

export default nl;
