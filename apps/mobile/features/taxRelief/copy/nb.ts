const nb = {
  countries: {
    MY: 'Malaysia',
    SG: 'Singapore',
    ID: 'Indonesia',
    PH: 'Filippinene',
    TH: 'Thailand',
    VN: 'Vietnam',
    BN: 'Brunei',
    IN: 'India',
    HK: 'Hongkong',
    TW: 'Taiwan',
    CN: 'Kina',
    JP: 'Japan',
    KR: 'Sør-Korea',
    AU: 'Australia',
    NZ: 'New Zealand',
    GB: 'Storbritannia',
    IE: 'Irland',
    US: 'USA',
    CA: 'Canada',
    DE: 'Tyskland',
    FR: 'Frankrike',
    NL: 'Nederland',
    ES: 'Spania',
    IT: 'Italia',
    PT: 'Portugal',
    PL: 'Polen',
    SE: 'Sverige',
    NO: 'Norge',
    DK: 'Danmark',
    TR: 'Tyrkia',
    UA: 'Ukraina',
    AE: 'De forente arabiske emirater',
    SA: 'Saudi-Arabia',
    BR: 'Brasil',
    MX: 'Mexico',
  },
  year_hint: 'Inntekt fra {{start}} til {{end}}',
  estimated: 'Beregnet',
  apart: 'Skattlegges for seg',
  nothing_title: '{{country}} har ingen personlig inntektsskatt',
  nothing_body: 'Det er ingenting å kreve eller levere.',
  non_resident:
    'Ikke-bosatte betaler skatt etter andre regler, for det meste uten disse fradragene, så det er ingenting å følge med på.',
  withheld: 'Skatt trukket ({{withheld}})',
  paid_yourself: 'Skatt du har betalt selv',
  bank_tax: 'Skatt banken trakk, eller du betalte',
  income_hint:
    'Fra {{document}}: «{{salary}}» er lønnen din, «{{withheld}}» skatten som er trukket av den.',
  prefilled:
    'Forhåndsutfylt fra {{count}} lønnsposter i {{year}}. Endre til «{{salary}}» fra {{document}}, lønnen din før skatt.',
  add_paid: 'Legg til skatten som er trukket fra lønnen din for å se refusjonen.',
  statement_hint: 'Ingen kvittering nødvendig. Bruk {{document}} eller årsoppgaven.',
  other_income:
    'Renter, utbytte, royalty og annen inntekt som føres i skattemeldingen sammen med lønnen.',
  other_income_apart:
    'Royalty, inntekt fra utlandet og alt annet som skattlegges sammen med lønnen. La renter og utbytte stå utenfor: de skattlegges for seg.',
  deductions: 'Fradrag',
  credits: 'Skattefradrag',
  gives_income: '{{amount}} fradrag i inntekten din',
  gives_tax: '{{amount}} fradrag i skatten din',
  amount_placeholder: 'f.eks. årsoppgave',
  disclaimer:
    'Bare beregninger, basert på regler fra {{authority}} slik de er publisert. Skattefradrag leverer ikke for deg og erstatter ikke rådgivning.',
  summary_other: 'Virksomhet og utleie',
  summary_footer: 'Beregning fra Money2Time. Sjekk den mot {{document}} og årsoppgavene dine.',
  hk_provisional: 'Foreløpig skatt som allerede er betalt',
  hk_other_income:
    'En pensjon og annen inntekt som skattlegges som lønnen din. Renter, utbytte og aksjegevinster er ikke skattepliktige: la dem stå utenfor.',
  tw_other_income:
    'Den skattlagte delen av en pensjon og annen inntekt i skattemeldingen, også ektefellens. Av honorarer for skriving og foredrag teller 70 % av det som er over NT$180 000. Renter og utbytte har egne rader.',
  de_other_income:
    'Den skattlagte delen av en pensjon (Besteuerungsanteil) minus €102, royalty og inntekt fra utlandet. La renter og utbytte stå utenfor: de skattlegges for seg.',
  kr_other_income:
    'En offentlig pensjon etter eget fradrag (연금소득공제), royalty og annen inntekt som skattlegges sammen med lønnen. La renter og utbytte stå utenfor: de skattlegges for seg.',
  th_other_income:
    'Royalty, inntekt fra utlandet og alt annet som skattlegges sammen med lønnen. En pensjon føres under lønn. La renter og utbytte stå utenfor: de skattlegges for seg.',
  pensions_income:
    'Pensjoner, inntekt fra utlandet og alt annet som skattlegges sammen med lønnen. La renter og utbytte stå utenfor: de skattlegges for seg.',
  pt_other_income: 'Pensjoner. La renter og utbytte stå utenfor: de skattlegges for seg.',
  pension_free_income:
    'Inntekt fra utlandet og alt annet som skattlegges sammen med lønnen. La en offentlig pensjon, som ikke er skattepliktig, stå utenfor, og renter og utbytte, som skattlegges for seg.',
  tr_other_income:
    'Inntekt fra utlandet og alt annet som skattlegges sammen med lønnen, og halvparten av utbyttet ditt når den halvparten er over en årlig grense (₺400 000 i 2026). La en statlig pensjon, som ikke skattlegges, og renter, som skattlegges for seg, stå utenfor.',
  ua_income_abroad:
    'Inntekt fra utlandet og alt annet som skattlegges sammen med lønnen din, og som må oppgis innen 30. april. La en statlig pensjon stå utenfor, den skattlegges ikke, og det samme gjelder renter og utbytte, som skattlegges for seg.',
  payment_dates: 'Hvis du betaler skatt i avdrag',
  other_dates: 'Andre datoer',
  vn_rent_return: 'Skattemelding for utleie (01/BĐS)',
  vn_employer: 'Arbeidsgiveren din gjør opp for deg',
  vn_business_return: 'Skattemelding for virksomhet (02/CNKD-TNCN-QTT)',
  cn_business_return: 'Skattemelding for en virksomhet (经营所得 B表)',
  gb_register: 'Si fra til HMRC, hvis du ikke leverte i fjor',
  instalment: 'Avdrag {{n}} av {{count}}',
  interim: 'Foreløpig innbetaling',
  th_half_year: 'Halvårsmelding (ภ.ง.ด.94)',
  gb_other_income:
    'Skattepliktige pensjoner, stønader og annen inntekt i skattemeldingen. Renter og utbytte har egne rader. La ISA-er stå utenfor.',
  ie_other_income:
    'Inntekt fra utlandet og annen inntekt i skattemeldingen. En pensjon fra en jobb føres under lønn, og State pension har et eget spørsmål. La innskuddsrenter stå utenfor: DIRT på dem er endelig.',
  us_other_income:
    'Pensjoner, den skattepliktige delen av Social Security, dagpenger og annen inntekt i skattemeldingen. Renter og utbytte har egne rader.',
  us_estimated: 'Beregnet skatt du har betalt',
  au_other_income:
    'Renter, utbytte med tilhørende frankingfradrag, skattepliktige pensjoner og stønader, og den skattlagte delen av kapitalgevinster.',
  ca_other_income:
    'Renter, pensjoner, halvparten av kapitalgevinstene dine og utbytte med det skattepliktige beløpet fra oppgavene dine.',
  fr_other_income:
    'Pensjoner og underholdsbidrag du har mottatt. Fradraget på ti prosent for pensjoner gis av seg selv. La renter og utbytte stå utenfor: de skattlegges for seg.',
  nl_other_income:
    'Statlige og andre pensjoner, stønader og underholdsbidrag fra partner som du har mottatt; helsebidraget på underholdsbidraget teller ikke med her. La sparing og investeringer stå utenfor: de skattlegges for seg, i boks 3.',
  es_other_income:
    'Annen inntekt på den alminnelige skalaen, med beregnet leieverdi av en andrebolig. En pensjon eller dagpenger føres under lønn. Renter og utbytte har en egen rad.',
  id_other_income:
    'Royalty, utleie av kjøretøy, inntekt fra utlandet og annen inntekt i skattemeldingen. La det som er underlagt endelig skatt stå utenfor, som bankrenter og utbytte.',
  ph_other_income:
    'Annen inntekt i skattemeldingen. La bankrenter og utbytte stå utenfor: skatten på dem er endelig.',
  se_other_income:
    'Pensjoner og annen arbeidsinntekt i skattemeldingen. Sykepenger og foreldrepenger har et eget spørsmål, renter og utbytte en rad.',
  no_other_income:
    'Pensjon fra Nav eller en arbeidsgiver. Uføretrygd og AAP hører under lønn. Renter og utbytte har egne rader. Formuesskatt beregnes ikke her.',
  dk_other_income:
    'Pensjoner, stønader, SU og annen inntekt uten AM-bidrag. Renter, utbytte og gevinster har egne rader.',
  br_other_income:
    'Pensjoner og annen skattepliktig inntekt, ikke 13. lønn, resultatdeling eller utbytte: de skattlegges for seg. Over 600 000 R$ i året med utbytte kan det komme en minimumsskatt som ikke beregnes her.',
  mx_other_income:
    'Reelle renter fra bankens årsoppgave og annen inntekt i skattemeldingen. En pensjon teller bare over 15 UMA per dag, omtrent 53 500 $ i måneden. Utbytte har en egen rad.',
  in_other_income:
    'Renter, utbytte og familiepensjon minus en tredjedel av den, opptil ₹25 000 (₹15 000 i det gamle regimet). En pensjon fra arbeidsgiveren hører under lønn. La kapitalgevinster, lotteri og krypto stå utenfor.',
  cn_other_income:
    'Den skattlagte delen av forfatterhonorar (56 %) og royalty (80 %). Har du bare valgt «Utleie», velg også «Virksomhet eller frilans» med «Honorarer for tjenester»: først da teller fradragene dine. La renter og utbytte stå utenfor: de skattlegges ved kilden.',
  nz_other_income:
    'NZ Super, renter, utbytte med tilhørende imputation credits, og lønn som oppdragstaker. La inntekt fra PIE og KiwiSaver stå utenfor: den skattlegges for seg.',
  jp_other_income:
    'Offentlige pensjoner etter eget fradrag (公的年金等控除) og minus ytterligere ¥100 000 hvis du også har lønn, samt royalty og annen inntekt som skattlegges sammen med lønnen. La renter og utbytte stå utenfor: de skattlegges for seg.',
  section: {
    donations: 'Gaver',
  },
  section_note: {
    donations: 'Ta vare på den offisielle kvitteringen for hver gave.',
  },
  rules: {
    off_income: 'Trekkes fra inntekten din før skatt.',
    part_off_income: '{{percent}} av det trekkes fra inntekten din før skatt.',
    scale_off_income: 'Trekkes fra inntekten din før skatt, etter en offisiell skala.',
    off_tax: 'Trekkes rett fra skatten din.',
    no_cash: 'Teller bare når det er betalt med kort eller overføring.',
    part_off_tax: '{{percent}} av det trekkes fra skatten din.',
    scale_off_tax: 'Trekkes fra skatten din, etter en offisiell skala.',
    per_day: '{{amount}} for hver dag.',
    per_hour: '{{amount}} for hver time.',
    per_km: '{{amount}} for hver kilometer.',
    per_mile: '{{amount}} for hver mile.',
    refundable: 'Utbetales selv om du ikke skylder skatt.',
    above: 'Bare delen over {{amount}} teller.',
    above_share: 'Bare delen over {{percent}} av inntekten din teller.',
    above_lower:
      'Bare delen over {{amount}}, eller {{percent}} av inntekten din hvis det er mindre, teller.',
    above_formula: 'Bare delen over en terskel knyttet til inntekten din teller.',
    up_to_share: 'Opptil {{percent}} av inntekten din.',
    follows_income: 'Grensen følger inntekten din.',
    shares: 'Deler én grense med {{name}}.',
    each_child: 'Hvert barn har sin egen grense, så utelat det som går over den.',
    each_person: 'Hver person har sin egen grense, så utelat det som går over den.',
    beats: 'Lønner seg når slike kostnader til sammen er mer enn de {{amount}} du får uansett.',
    estimated: 'Beregnet ut fra lønnen din til du legger inn det faktiske tallet.',
    both: 'Legg sammen ditt og ektefellens beløp.',
    group: 'Disse deler én grense på {{cap}}.',
    on_return: 'I skattemeldingen: {{name}}',
    cn_repairs: 'Trekkes fra leien før den skattlegges.',
    gb_pension:
      'Leverandøren din krever grunnsatsen og legger den til selv. Det du betaler utover den satsen, kommer tilbake her.',
    gb_gift_aid:
      'Veldedighetsorganisasjonen krever grunnsatsen og legger den til selv. Det du betaler utover den satsen, kommer tilbake her.',
    ca_credit: 'Trekkes fra skatten din til de laveste føderale og provinsielle satsene.',
    fr_real_costs:
      'Teller i stedet for de ti prosentene som trekkes fra lønnen din, når det er mer.',
    pt_union: 'Trekkes fra inntekten din to ganger.',
    pt_self_social:
      'Trekkes fra inntekten din i virksomheten, for delen over en tidel av det du har tatt inn.',
    se_on_invoice:
      'Allerede trukket fra fakturaen, så det endrer ikke refusjonen din. Den årlige grensen teller likevel.',
    dk_local:
      'Trekkes fra inntekten din for kommune- og kirkeskatt, så det er verdt omtrent en fjerdedel av beløpet.',
    dk_interest:
      'Trekkes fra inntekten din for kommune- og kirkeskatt, med et lite ekstra skattefradrag opp til en årlig grense.',
    ph_payroll: 'Arbeidsgiveren din har allerede holdt det utenfor den skattepliktige lønnen.',
    br_full_tax:
      'Trekkes fra skatten din i den fulle modellen, når kravene dine blir mer enn det faste avslaget på tjue prosent.',
    br_full:
      'Teller i den fulle modellen, når kravene dine blir mer enn det faste avslaget på tjue prosent.',
    in_old: 'Teller bare i det gamle regimet. Det billigste av de to regimene brukes.',
    in_rent:
      'Teller bare i det gamle regimet, for leie over en tidel av lønnen din, opptil en grense.',
    de_riester:
      'Trekkes fra inntekten din når det sparer mer enn de statlige tilleggene, som da tas tilbake.',
  },
  extras: {
    surcharge: 'Tilleggsskatt',
    local: 'Lokal inntektsskatt',
    church: 'Kirkeskatt',
    social: 'Trygdeavgifter',
    hk_property: 'Eiendomsskatt',
    hk_profits: 'Skatt på overskudd',
    business_tax: 'Skatt på virksomheten din',
    rental_tax: 'Skatt på leieinntektene dine',
    jp_surtax: 'Tilleggsskatt for gjenoppbygging',
    tw_dividends: 'Skatt på utbytte med 28 %',
    gb_class4: 'Class 4 National Insurance',
    gb_child_benefit: 'Child Benefit-avgift',
    gb_gift_aid: 'Gift Aid-skatt som må dekkes',
    ie_usc: 'Universal Social Charge',
    ie_prsi: 'PRSI',
    us_self_employment: 'Skatt for selvstendig næringsdrivende',
    us_medicare: 'Ekstra Medicare- og investeringsskatt',
    au_medicare: 'Medicare levy',
    au_surcharge: 'Medicare levy surcharge',
    au_study_loan: 'Nedbetaling av studielån',
    ca_provincial: 'Provinsskatt',
    ca_health_premium: 'Ontario Health Premium',
    ca_cpp: 'CPP på virksomheten din',
    de_child_benefit: 'Avregnet barnetrygd',
    de_trade_tax: 'Gewerbesteuer',
    fr_high_income: 'Bidrag for høye inntekter',
    nl_adjustment: 'Begrensning av fradrag i toppskatten',
    nl_health: 'Helseforsikringsbidrag (Zvw)',
    it_region: 'Regionalt tillegg',
    it_town: 'Kommunalt tillegg',
    pl_solidarity: 'Solidaritetsavgift',
    se_pension_fee: 'Generell pensjonsavgift',
    se_fees: 'Gravferds-, kirke- og allmennkringkastingsavgifter',
    se_house_fee: 'Eiendomsavgift',
    se_pension_tax: 'Lønnsskatt på pensjonssparing',
    se_capital: 'Skatt på kapital',
    no_bracket: 'Trinnskatt',
    no_insurance: 'Trygdeavgift',
    dk_am: 'AM-bidrag',
    dk_shares: 'Skatt på utbytte og gevinster',
    ua_levy: 'Militæravgift',
    ua_other_income: 'Skatt på annen inntekt',
    in_cess: 'Helse- og utdanningsavgift',
    cn_bonus: 'Skatt på årsbonusen din',
    nz_acc: 'ACC-avgift for inntektstakere',
    jp_surtax_defence: 'Gjenoppbyggings- og forsvarstillegg',
    de_riester: 'Riester-tilskudd som tas tilbake',
    se_invoices: 'RUT-, ROT- og grønne skattefradrag som må betales tilbake',
    ca_oas: 'Alderstrygd som må betales tilbake',
  },
  filing: {
    form: '{{form}}',
    sign_in: 'Logg inn på {{portal}} med {{login}}.',
    open: 'Åpne {{form}} for {{year}}.',
    check_pay: 'Sjekk lønnen og skatten som allerede er fylt inn mot {{document}}.',
    add_income: 'Legg til inntekt fra virksomhet, utleie eller annet, med kostnadene.',
    claims: 'Før inn hvert krav fra oppsummeringen for innlevering nedenfor.',
    submit: 'Sammenlign resultatet med beregningen din her, og lever innen {{date}}.',
    pay: 'Betal eventuell restskatt innen {{date}}. En refusjon går til bankkontoen din.',
    pay_bill: 'Vent på skatteregningen og betal innen datoen som står på den.',
    refund: 'Tilbakebetalingen går til bankkontoen din.',
    keep: 'Ta vare på bekreftelsen, og merk deretter skattemeldingen som levert.',
    kr_data: 'Fra 15. januar åpner du årsoppgjørsdataene (연말정산 간소화) på Hometax.',
    kr_add: 'Legg til kvitteringer som mangler der, for eksempel briller, leie eller gaver.',
    kr_employer: 'Gi dataene og fradragsskjemaet til arbeidsgiveren innen datoen de setter.',
    kr_result: 'Refusjonen, eller det som fortsatt skal betales, kommer med februarlønnen.',
    kr_missed: 'Glemte du noe? Krev det i skattemeldingen i mai, eller innen fem år.',
    us_open: 'Åpne IRS Free File eller skatteprogrammet ditt og start {{form}} for {{year}}.',
    us_state: 'De fleste delstater har sin egen skattemelding: lever den også.',
    ca_open:
      'Start {{form}} for {{year}} i {{portal}}-programvare, og la den fylle inn oppgavene dine fra {{login}}.',
    ca_quebec: 'Lever også Quebecs egen skattemelding (TP-1) til Revenu Québec, innen samme dag.',
    it_payroll:
      'Arbeidsgiveren din legger refusjonen til lønnen din fra juli, eller trekker det du skylder fra den.',
    pt_invoices: 'Sjekk fakturaene dine i e-Fatura innen utgangen av februar.',
    ph_substituted:
      'Én arbeidsgiver hele året, riktig skatt trukket, ingen annen inntekt, og det samme for ektefellen din? Da regnes {{document}} som skattemeldingen din, uten mer å levere.',
    ph_open: 'Åpne {{form}} i {{portal}}-pakken og fyll inn {{login}}.',
    br_parts:
      'Mer enn R$100 å betale? Det kan deles i opptil 8 månedlige deler, med renter fra den andre.',
    ph_half: 'Mer enn 2 000 ₱ å betale? Halvparten kan vente til 15. oktober.',
    gb_no_return:
      'Med bare lønn trenger du kanskje ikke levere skattemelding: krev fradrag for jobbutgifter og pensjonsfradrag på nett, opptil fire år tilbake.',
    gb_digital:
      'Har du mer enn {{limit}} i året fra en virksomhet og utleie før kostnader, bruk programvare for Making Tax Digital: oppdateringer skal inn innen 7. august, 7. november, 7. februar og 7. mai.',
    nz_acc: 'ACC fakturerer avgiftene for virksomheten din selv: de teller ikke med her.',
    id_rent:
      'De 10 % på leie forfaller innen den 15. i måneden etter at du fikk den, med mindre et selskap som leier av deg har holdt dem tilbake.',
    vn_vat:
      'Over ₫1 milliard i året skylder en virksomhet eller utleie også mva, som ikke teller med her.',
    cn_rent_monthly:
      'Leie er ikke en del av denne skattemeldingen: meld den inn innen 15 dager etter hver måned.',
    tr_payroll:
      'Gi forsikringskvitteringer, fagforeningskontingent og en erklæring om funksjonsnedsettelse til arbeidsgiveren din: de teller i lønnskjøringen, måned for måned.',
    tr_no_return:
      'Med én arbeidsgiver og ingen leie eller virksomhet er det ingen skattemelding å levere. Skatten som trekkes i lønnen, er endelig.',
    ua_single_quarterly:
      'Enhetsskatten har en egen skattemelding (Декларація платника єдиного податку): lever den innen 40 dager etter hvert kvartal, den siste innen {{single}}.',
    ua_single_yearly:
      'Enhetsskatten har en egen skattemelding (Декларація платника єдиного податку): lever den én gang i året, innen {{single}}.',
    nz_automatic:
      'Inland Revenue beregner skatten din selv fra slutten av mai. Sjekk resultatet i {{portal}}.',
    nz_other_costs:
      'Legg til inntektsforsikring, honorar til skatterådgiver eller investeringskostnader i den beregningen.',
    nz_separate:
      'Krev gaver og barnepass hver for seg i {{portal}}: de utbetales separat, opptil fire år tilbake.',
  },
  checklist: {
    document: '{{document}} for {{year}}, fra hver arbeidsgiver.',
    statements: 'Årsoppgaver for forsikring, pensjon og lån.',
    receipts: 'Kvitteringer og fakturaer for det du krever.',
    business: 'Inntekter og kostnader i virksomheten, med fakturaene.',
    rental: 'Mottatt leie, og kvitteringer for det eiendommen har kostet deg.',
    investments: 'Årsoppgaver for renter og utbytte.',
    keep: 'Ta vare på kvitteringer og bilag i {{years}} år.',
  },
  questions: {
    resident: {
      title: 'Bodde du der mesteparten av {{year}}?',
      info: 'Et halvt år eller mer gjør deg vanligvis skattemessig bosatt.',
    },
    marital: {
      title: 'Sivilstatus',
    },
    disabled: {
      title: 'Har du en offisielt godkjent funksjonsnedsettelse?',
    },
    incomeTypes: {
      title: 'Hvordan tjener du penger?',
    },
    children: {
      title: 'Barn du forsørger',
    },
    hk_spouse: {
      title: 'Ektefellen din',
      info: 'Ektefellefradraget er for en ektefelle uten lønn, eller når dere ligner sammen. Sammen koster aldri mer: IRD sender to regninger når det er billigere.',
      options: {
        none: 'Ingen lønn',
        separate: 'Hver for seg',
        joint: 'Felles ligning',
      },
    },
    hk_home: {
      title: 'Boligen din',
      info: 'Leie etter en stemplet leiekontrakt teller når ingen av dere eier bolig i Hong Kong.',
      options: {
        rent: 'Jeg leier',
        loan: 'Jeg betaler boliglån',
        neither: 'Ingen av delene',
      },
    },
    hk_sole_carer: {
      title: 'Har du hovedansvaret for omsorgen alene?',
      info: 'Ikke i et år da du var gift og bodde sammen en del av året.',
    },
    hk_home_with_child: {
      title: 'Bor et barn født fra 25. oktober 2023 hos deg?',
      info: 'I minst seks måneder av året. Det hever grensen for leie eller boliglånsrenter.',
    },
    hk_dependants: {
      title: 'Familie du forsørger',
      info: 'Foreldre og besteforeldre til en av dere, bosatt i Hong Kong, som ingen andre krever fradrag for. Bor de ikke hos deg: du ga dem minst 12 000 HK$ i året.',
    },
    hk_insurance: {
      title: 'Frivillig helseforsikring (VHIS)',
      info: 'Du, ektefellen din, barn, foreldre, besteforeldre, brødre og søstre på en godkjent plan som du eller ektefellen din har.',
    },
    vn_region: {
      title: 'Minstelønnsregion for arbeidsstedet ditt',
      info: 'Den avgjør hvor stor del av lønnen din som går til arbeidsledighetsforsikring. Store byer er stort sett region I.',
    },
    vn_dependants: {
      title: 'Personer som er avhengige av deg',
      info: 'Barn under 18, eller barn som studerer med lav inntekt; en ektefelle eller foreldre over arbeidsfør alder eller som ikke kan arbeide, med lav inntekt. Hver teller for én skattebetaler, når de er registrert.',
    },
    kr_spouse: {
      title: 'Har ektefellen din lav eller ingen inntekt?',
      info: 'Inntekt opptil 1 million ₩ i året, eller lønn opptil 5 millioner ₩. Fra 2027 gjelder 3 millioner ₩ og 7,5 millioner ₩.',
    },
    kr_newly_wed: {
      title: 'Registrerte du ekteskapet i {{year}}?',
    },
    kr_woman: {
      title: 'Er du en kvinne som er gift, eller som er forsørger for en husstand med avhengige?',
      info: 'Det gir et lite ekstra fradrag når inntekten din er 30 millioner ₩ eller mindre.',
    },
    kr_expense_rate: {
      title: 'Forenklet kostnadssats for arbeidskoden din',
      info: 'Satsen (단순경비율) som Hometax viser for koden din; 64,1 % for andre personlige tjenester. Den gjelder for omsetning under 36 millioner ₩ i fjor, eller et første år under 75 millioner ₩: ellers skriver du 0 og legger til de faktiske kostnadene. Uten lønn er gaver til veldedighet en slik kostnad.',
    },
    kr_small_firm: {
      title: 'Skattelette for små bedrifter',
      info: 'Bare hvis du har søkt om det via arbeidsgiveren. Ungdom: 15 til 34 år da du begynte. Andre: 60 eller eldre, med funksjonsnedsettelse, eller tilbake etter et karriereavbrudd. Fra 2027 får de andre opptil 90 % i noen regioner, det teller ikke med her.',
      options: {
        none: 'Ingen',
        youth: 'Ungdom (90 %)',
        other: 'Andre (70 %)',
      },
    },
    kr_children: {
      title: 'Barn du forsørger',
      info: '20 år eller yngre med lav inntekt. Et barn med funksjonsnedsettelse teller i alle aldre.',
    },
    kr_dependants: {
      title: 'Andre du forsørger',
      info: 'Familie med lav inntekt som ingen andre krever fradrag for.',
    },
    kr_home: {
      title: 'Boligen din',
      info: 'Leie, depositumslån og boligsparing teller bare når husholdningen din ikke eier bolig 31. desember.',
      options: {
        rent: 'Månedlig leie',
        jeonse: 'Jeonse, med lån',
        free: 'Verken egen bolig, leie eller lån',
        own: 'Eier, med boliglån',
        paid: 'Eier, uten boliglån',
      },
    },
    kr_mortgage_kind: {
      title: 'Boliglånet ditt',
      options: {
        both: '15+ år, fast rente og avdrag',
        one: '15+ år, ett av de to',
        neither: '15+ år, ingen av de to',
        short: '10 til 15 år, fast rente eller avdrag',
      },
    },
    th_spouse: {
      title: 'Ektefellen din',
      info: 'En felles skattemelding legger begges inntekter sammen på én skala, så den koster sjelden mindre når begge tjener penger.',
      options: {
        none: 'Ingen inntekt',
        separate: 'Leverer hver for seg',
        joint: 'Har inntekt, leverer med meg',
      },
    },
    th_senior: {
      title: 'Er du 65 eller eldre, eller har du et kort for funksjonsnedsettelse?',
    },
    th_spouse_senior: {
      title:
        'Er ektefellen din 65 eller eldre, eller har ektefellen et kort for funksjonsnedsettelse?',
    },
    th_trade: {
      title: 'Hva driver virksomheten din med?',
      info: 'De fleste bransjer kan trekke fra en fast andel til kostnader, uten kvitteringer. Faktiske kostnader teller når de er høyere, men ikke for honorarer som frilanser: halvparten av dem trekkes fra, opptil ฿100 000 sammen med lønn.',
      options: {
        shop: 'Butikk, mat eller transport',
        freelance: 'Honorar eller provisjon som frilanser',
        profession: 'Jus, ingeniørfag eller regnskap',
        medicine: 'Medisin eller kunst',
        other: 'Noe annet',
      },
    },
    th_children: {
      title: 'Barn du forsørger',
      info: 'Under 20, eller opptil 25 i høyere utdanning, med inntekt under 30 000 baht. Tell alle barn som noen gang er født, for rekkefølgen.',
    },
    th_dependants: {
      title: 'Andre du forsørger',
      info: 'Foreldre på 60 eller eldre med inntekt opptil 30 000 baht, krevd av bare ett barn. Ektefellens foreldre teller når ektefellen ikke har inntekt.',
    },
    jp_age: {
      title: 'Alderen din 31. desember',
    },
    jp_spouse_pay: {
      title: 'Ektefellens lønn for året',
      info: 'Før skatt; 0 hvis ingen. Fradraget avtar over 1,69 millioner ¥ og opphører ved 2,07 millioner ¥.',
    },
    jp_spouse_70: {
      title: 'Er ektefellen din 70 eller eldre?',
    },
    jp_blue: {
      title: 'Hvordan fører du regnskap?',
      info: 'Blå melding krever godkjenning fra skattekontoret innen 15. mars i året. Ved leie av færre enn omtrent ti rom eller fem hus velger du det enkle regnskapet. Fra 2027 gir det enkle regnskapet ingenting til en virksomhet som tok inn over ¥10 millioner to år før.',
      options: {
        white: 'Hvit melding',
        simple: 'Blå, enkelt regnskap',
        books: 'Blå, dobbelt bokholderi',
        full: 'Blå, dobbelt bokholderi og e-Tax',
        ebooks: 'Blå, godkjente e-bøker og e-Tax',
      },
    },
    jp_pension: {
      title: 'Pensjonsstatusen din',
      info: 'Den bestemmer hvor mye du kan sette inn i iDeCo.',
      options: {
        employee: 'Arbeidstaker',
        companyPension: 'Arbeidstaker med bedriftspensjon',
        civilServant: 'Offentlig ansatt',
        selfEmployed: 'Selvstendig næringsdrivende',
        spouse: 'Ektefelle på forsørgelse',
      },
    },
    jp_family: {
      title: 'Familie du forsørger, etter alder',
      info: 'Slektninger med inntekt opptil ¥620 000 (lønn opptil ¥1,36 million) per 31. desember. Ikke ektefellen din.',
    },
    jp_student_pay: {
      title: 'Lønn til et barn på 19 til 22 år som tjener mer enn det',
      info: 'Hele beløpet teller opptil ¥1,59 millioner, og et mindre beløp opptil ¥1,97 millioner. La stå på 0 hvis ingen.',
    },
    jp_disability: {
      title: 'Funksjonshemming, du og familien til sammen',
    },
    jp_widow: {
      title: 'Er du en kvinne uten partner etter dødsfall eller skilsmisse?',
      info: 'Etter skilsmisse bare sammen med noen du forsørger.',
    },
    jp_working_student: {
      title: 'Er du student ved siden av jobb?',
    },
    jp_home_loan: {
      title: 'Får du skattefradrag for boliglån?',
      info: 'For et lån på ti år eller mer på boligen du bor i, når du har flyttet inn i løpet av de siste ti årene, i noen tilfeller 13.',
      options: {
        none: 'Nei',
        since2022: 'Flyttet inn fra 2022',
        before2022: 'Flyttet inn innen 2021',
      },
    },
    jp_loan_limit: {
      title: 'Lånegrense for boligen din',
      info: 'Den står på attesten din. Innflytting i 2026: ¥45 millioner for en ny godkjent bolig, ¥35 millioner for ZEH, ¥20 millioner for energistandard, mer for unge familier.',
    },
    tw_married: {
      title: 'Er du gift?',
      info: 'Et par leverer én skattemelding. Den billigste måten å legge sammen begge inntektene på brukes.',
    },
    tw_cost_rate: {
      title: 'Kostnadssats for frilansarbeidet ditt',
      info: 'Uten regnskap teller en fast andel som kostnader: 20 % for programmerere og de fleste agenter, 26 % for forsikringsagenter, 30 % for advokater, 35 % for regnskapsførere, 45 % for utøvende kunstnere. Faktiske kostnader teller når de er høyere. For en liten butikk fører du inn overskuddet skattekontoret har fastsatt, under annen inntekt.',
    },
    tw_seniors: {
      title: 'Hvor mange av dere er 70 år eller eldre?',
      info: 'Du og ektefellen din. Foreldre og besteforeldre telles nedenfor.',
    },
    tw_rents: {
      title: 'Leier du boligen din?',
      info: 'Husholdningen må ikke eie en bolig, med mindre du leier et annet sted for arbeid, studier eller behandling. Husleien teller ikke lenger så snart noen inntekt skattlegges med 20 %, eller utbytte med 28 %.',
    },
    tw_dependants: {
      title: 'Andre i husholdningen',
      info: 'Foreldre på 60 år eller eldre, og søsken som er mindreårige, under utdanning eller ute av stand til å arbeide.',
    },
    gb_scotland: {
      title: 'Ligger hovedboligen din i Skottland?',
    },
    gb_marriage: {
      title: 'Marriage Allowance',
      info: 'Den som tjener minst, med inntekt opptil £12 570, kan overføre £1 260 av fradraget til en ektefelle eller registrert partner som betaler grunnsats.',
      options: {
        none: 'Ikke brukt',
        get: 'Jeg mottar det',
        give: 'Jeg gir det bort',
      },
    },
    gb_blind: {
      title: 'Er du registrert som alvorlig synshemmet?',
      info: 'I Skottland og Nord-Irland velger du Ja når du ikke kan gjøre arbeid som krever syn.',
    },
    gb_pensioner: {
      title: 'Var du over pensjonsalderen for State Pension den 6. april {{year}}?',
    },
    gb_child_benefit: {
      title: 'Barn du får Child Benefit for',
    },
    gb_higher_earner: {
      title: 'Tjener du mer enn partneren din?',
      info: 'Over £60 000 betaler den som tjener mest i et par tilbake deler av Child Benefit. Velg Ja hvis du bor alene.',
    },
    age: {
      title: 'Alderen din ved utgangen av {{year}}',
    },
    ie_status: {
      title: 'Hvordan blir du beskattet?',
      info: 'Ektepar og registrerte partnere blir vanligvis skattlagt sammen, på begge inntektene.',
      options: {
        single: 'Enslig',
        joint: 'Sammen med ektefellen min',
        widowed: 'Enke eller enkemann',
      },
    },
    ie_landlord: {
      title: 'Får du Rental Income Relief?',
      info: 'For utleie registrert hos RTB som du fortsetter å leie ut i fire år.',
    },
    ie_side_income: {
      title: 'Tjener du ved siden av lønnen mer enn €5 000 etter kostnader, eller €30 000 før?',
      info: 'Da leverer du Form 11. Under det tar Revenue skatten gjennom skattefradragene dine.',
    },
    ie_spouse_welfare: {
      title: 'Ektefellens State pension eller annen skattlagt stønad',
    },
    ie_spouse_card: {
      title:
        'Er ektefellen din 70 eller eldre, eller har ektefellen fullt helsekort (medical card)?',
    },
    ie_medical_card: {
      title: 'Har du fullt helsekort (medical card)?',
      info: 'Det setter ned USC når inntekten din er €60 000 eller mindre.',
    },
    ie_home_carer: {
      title: 'Passer en av dere noen hjemme?',
      info: 'Et barn, en person på 65 år eller eldre, eller en som ikke kan klare seg selv, ikke en ektefelle. Omsorgspersonen tjener lite.',
    },
    ie_single_parent: {
      title: 'Oppdrar du et barn alene?',
      info: 'Barnet bor hos deg mer enn halve året, og du bor ikke sammen med en partner.',
    },
    ie_people: {
      title: 'Hva av dette gjelder deg?',
    },
    us_resident: {
      title: 'Er du amerikansk statsborger, bosatt i USA, eller har du green card?',
      info: 'Statsborgere og de som har green card, leverer uansett hvor de bor.',
    },
    us_spouse_plan: {
      title: 'Har ektefellen din en pensjonsordning gjennom jobben?',
      info: 'Velg Nei hvis dere leverer hver for seg og bodde fra hverandre hele året.',
    },
    us_under_24: {
      title: 'Er du under 24 år?',
      info: 'Under 24 år utbetales college-skattefradraget sjelden utover skatten din.',
    },
    us_status: {
      title: 'Skattestatus (filing status)',
      info: 'Head of household: ugift, og betaler mer enn halvparten av utgiftene til en bolig du deler med et barn eller en slektning. En gjenlevende ektefelle med barn kan velge Felles i to år. Gift, hver for seg: hvis ektefellen din fører fradrag enkeltvis, har du ikke standardfradrag.',
      options: {
        single: 'Enslig',
        joint: 'Gift, felles',
        head: 'Head of household',
        separate: 'Gift, hver for seg',
      },
    },
    us_age: {
      title: 'Alderen din per 31. desember',
    },
    us_work_plan: {
      title: 'Har du en pensjonsordning gjennom jobben?',
      info: 'Rute 13 på W-2 viser det. Det setter ned hva en IRA gir fradrag for ved høyere inntekt.',
    },
    us_hsa: {
      title: 'Helsesparekonto (HSA)',
      info: 'Med en helseforsikring med høy egenandel som dekker deg eller familien din.',
      options: {
        none: 'Ingen',
        self: 'Dekker meg',
        family: 'Dekker familien min',
      },
    },
    au_resident: {
      title: 'Var du skattemessig bosatt i Australia?',
      info: 'Å ha bodd der i seks måneder eller mer teller vanligvis. Med et working holiday-visum (417 eller 462) velger du Nei: andre satser gjelder.',
    },
    au_age: {
      title: 'Alderen din per 30. juni',
    },
    au_new_rental: {
      title: 'Kjøpte du utleieboligen etter 12. mai 2026?',
      info: 'Fra 2027-28 kan et tap på den bare trekkes fra leieinntekten, med mindre den var nybygd.',
    },
    au_medicare: {
      title: 'Har du rett til Medicare?',
      info: 'De fleste med midlertidig visum har ikke det. De betaler ingen Medicare-avgift når Services Australia har bekreftet det.',
    },
    au_study_loan: {
      title: 'Studielån som gjenstår å betale',
      info: 'HELP, VSL og andre studielån, fra ATO-kontoen din. La stå på 0 hvis ingen.',
    },
    au_partner: {
      title: 'Hadde du en partner 30. juni?',
      info: 'Gift eller samboende. Partnerens inntekt påvirker Medicare-avgiften og enkelte skattefradrag.',
    },
    au_partner_income: {
      title: 'Partnerens skattbare inntekt',
    },
    au_family: {
      title: 'Familie og helsedekning',
    },
    au_unused_super: {
      title: 'Ubrukt super-ramme fra tidligere år',
      info: 'myGov viser den. Bare hvis superen din var under $500 000 ved utgangen av forrige juni.',
    },
    au_zone: {
      title: 'Bor du i et utkantstrøk?',
      info: 'Der du vanligvis bor, mer enn halve året. ATOs soneliste viser hvilken sone det er.',
      options: {
        none: 'Nei',
        a: 'Sone A',
        b: 'Sone B',
        special: 'Spesialområde',
      },
    },
    ca_province: {
      title: 'Provins per 31. desember',
      info: 'Den bestemmer provinsskatten din. Quebec har en egen skattemelding (TP-1), så for Quebec gjelder dette den føderale. I Alberta, Quebec og Nunavut har Canada Workers Benefit egne beløp, som ikke teller med her.',
    },
    ca_age: {
      title: 'Alderen din per 31. desember',
    },
    ca_pension: {
      title: 'Får du privat pensjon eller utbetalinger fra RRIF?',
      info: 'Før den inn under annen inntekt. Før 65 teller bare en livsvarig pensjon fra en arbeidsgivers ordning.',
    },
    ca_student: {
      title: 'Var du heltidsstudent i 13 uker eller mer?',
      info: 'Heltidsstudenter uten barn kan ikke få Canada workers benefit.',
    },
    ca_disabled: {
      title: 'Har du et godkjent skattefradrag for funksjonshemming (T2201)?',
    },
    ca_partner: {
      title: 'Har du ektefelle eller samboer?',
    },
    ca_partner_income: {
      title: 'Partnerens nettoinntekt',
      info: 'Linje 23600 i skattemeldingen deres. 0 hvis ingen.',
    },
    ca_partner_work: {
      title: 'Hva partneren din tjente på arbeid',
      info: 'Bare lønn og overskudd. Det teller med for Canada Workers Benefit.',
    },
    ca_children: {
      title: 'Barn som bor hos deg',
    },
    ca_rrsp_limit: {
      title: 'Fradragsgrense for RRSP',
      info: 'På siste skatteoppgjør (notice of assessment). Ved 0 beregnes den ut fra årets lønn.',
    },
    ca_fhsa_room: {
      title: 'Ubrukt FHSA-ramme fra i fjor',
      info: 'Den legges til årets grense. La stå på 0 hvis du åpnet kontoen i år.',
    },
    ca_first_home: {
      title: 'Kjøpte du din første bolig i {{year}}?',
      info: 'Verken du eller partneren din har bodd i en bolig du eide selv i år eller de fire foregående årene.',
    },
    de_status: {
      title: 'Hvordan leverer du?',
      info: 'Ektepar og registrerte partnere betaler som regel mindre sammen (Zusammenveranlagung).',
      options: {
        single: 'Alene',
        joint: 'Sammen med ektefellen min',
      },
    },
    de_hebesatz: {
      title: 'Gewerbesteuer-sats i kommunen din (Hebesatz)',
      info: 'På Gewerbesteuer-regningen din, for eksempel 400 %. La 0 stå for et fritt yrke, som ikke betaler den.',
    },
    de_turned_64: {
      title: 'Hvilket år fylte du 64?',
      options: {
        no: 'Ikke ennå, eller i år',
      },
    },
    de_spouse_turned_64: {
      title: 'Hvilket år fylte ektefellen din 64?',
      options: {
        no: 'Ikke ennå, eller i år',
      },
    },
    de_church: {
      title: 'Betaler du kirkeskatt?',
      options: {
        none: 'Nei',
        south: 'Ja, i Bayern eller Baden-Württemberg',
        other: 'Ja, i en annen delstat',
      },
    },
    de_disability: {
      title: 'Grad av funksjonshemming',
      info: 'Graden på vedtaket ditt. Hilflos eller blind: merkene H, Bl eller TBl, eller pleiegrad 4 eller 5.',
      options: {
        none: 'Ingen',
        helpless: 'Hilflos eller blind',
      },
    },
    de_private_health: {
      title: 'Privat helseforsikring',
    },
    de_benefits: {
      title: 'Foreldrepenger, dagpenger eller sykepenger du fikk',
      info: 'Elterngeld, Arbeitslosengeld, Kurzarbeitergeld eller Krankengeld. Det er skattefritt, men øker satsen på resten.',
    },
    de_family: {
      title: 'Familie du forsørger',
    },
    de_single_parent: {
      title: 'Oppdrar du dem uten en annen voksen hjemme?',
    },
    de_carer: {
      title: 'Pleier du en slektning hjemme, ulønnet?',
      info: 'Pleiegraden (Pflegegrad) til den du pleier.',
      options: {
        none: 'Nei',
      },
    },
    fr_status: {
      title: 'Sivilstand',
      info: 'Samboere uten PACS leverer hver for seg.',
      options: {
        single: 'Enslig eller skilt',
        couple: 'Gift eller PACS',
        widowed: 'Enke eller enkemann',
      },
    },
    fr_trade: {
      title: 'Hva driver virksomheten din med?',
      info: 'En mikrovirksomhet beskattes av en fast andel av inntektene, uansett hva den brukte.',
      options: {
        goods: 'Salg av varer',
        services: 'Tjenester',
        professions: 'Liberalt yrke',
        books: 'Faktiske kostnader (régime réel)',
      },
    },
    fr_maintenance_received: {
      title: 'Underhold du har mottatt',
      info: 'Av annen inntekt: det som kom som pension alimentaire. Den lave grensen for de ti prosentene gjelder bare alderspensjon.',
    },
    fr_first_hire: {
      title: 'Er dette det første året du selv ansetter hjelp i hjemmet?',
      info: 'Da teller €3 000 mer av det.',
    },
    fr_letting: {
      title: 'Hvordan beskattes leieinntekten din?',
      info: 'En fast andel av leien beskattes, uansett hva du brukte: opptil €15 000 i året umøblert, €83 600 møblert.',
      options: {
        bare: 'Umøblert, micro-foncier',
        furnished: 'Møblert, micro-BIC',
        books: 'Umøblert, faktiske kostnader (régime réel)',
        furnishedBooks: 'Møblert, faktiske kostnader (régime réel)',
      },
    },
    fr_home: {
      title: 'Hvor bor du?',
      options: {
        mainland: 'Fastlands-Frankrike eller Korsika',
      },
    },
    fr_family: {
      title: 'Personer i husholdningen din',
      info: 'Barn under 18 år, eller opptil 25 år som studenter når de er knyttet til skattemeldingen din.',
    },
    fr_lone_parent: {
      title: 'Bor du alene med dem?',
      info: 'Per 1. januar, uten partner (rute T).',
    },
    fr_low_tax: {
      title: 'Fikk du pensjon i 2025, og var skatten din for det året under €61?',
      info: 'Da beholder fradraget på ti prosent for pensjoner den gamle, høyere grensen for 2026.',
    },
    fr_raised_alone: {
      title: 'Oppdro du et barn alene i fem år?',
      info: 'Og du bor alene nå (rute L).',
    },
    fr_plan_ceiling: {
      title: 'Tak for pensjonssparing',
      info: '«Plafond épargne retraite», på siste skatteoppgjør. Ved 0 beregnes det ut fra årets lønn.',
    },
    nl_pensioner: {
      title: 'Har du nådd pensjonsalderen (AOW)?',
      info: '67 i år. Velg Ja fra året etter bursdagen din; i selve året får du også fradraget for eldre (ouderenkorting), som ikke teller med her.',
    },
    nl_hours: {
      title: 'Bruker du 1 225 timer i året på virksomheten din?',
      info: 'Starter: ikke i virksomhet noen av de fem siste årene, og har krevd fradraget høyst to ganger før.',
      options: {
        no: 'Nei',
        yes: 'Ja',
        starter: 'Ja, som starter',
      },
    },
    nl_home_value: {
      title: 'Verdien av din egen bolig (WOZ)',
      info: 'På kommunens årlige varsel. La stå på 0 hvis du leier.',
    },
    nl_annuity_room: {
      title: 'Sparerom for livrente (jaarruimte)',
      info: 'Fra Belastingdienst sin kalkulator. Ved 0 er det 30 % av inntekten din over et fast beløp; med pensjon gjennom jobben er rommet ditt mindre. Legg til ubrukt rom fra tidligere år (reserveringsruimte).',
    },
    nl_born_1945: {
      title: 'Er du født før 1946?',
    },
    nl_partner_pensioner: {
      title: 'Har partneren din nådd pensjonsalderen (AOW)?',
    },
    nl_partner: {
      title: 'Har du en skattemessig partner?',
      info: 'Ektefellen din, eller noen på adressen din som du har felles barn, bolig, testament eller pensjon med.',
    },
    nl_partner_income: {
      title: 'Partnerens årsinntekt',
    },
    pl_partner_pay: {
      title: 'Partnerens årslønn',
      info: 'Før skatt og avgifter.',
    },
    nl_lower_earner: {
      title: 'Tjener du mindre på arbeid enn partneren din?',
      info: 'Da er fradraget for yrkesaktive foreldre (combinatiekorting) ditt. Tjener dere likt, går det til den eldste av dere.',
    },
    nl_young_child: {
      title: 'Bor det et barn under 12 år hos deg?',
      info: 'Født etter starten av året for tolv år siden, og på adressen din i minst seks måneder.',
    },
    es_region: {
      title: 'Region per 31. desember',
      info: 'Halvparten av skatten går til regionen din. Navarra og Baskerland har egen skatt, som ikke er med her.',
    },
    es_filing: {
      title: 'Hvordan leverer du?',
      info: 'Felles skattemelding lønner seg som regel når en av dere tjener lite eller ingenting.',
      options: {
        single: 'På egen hånd',
        joint: 'Sammen med ektefellen min',
        parent: 'Som enslig forelder, med barna mine',
      },
    },
    es_letting: {
      title: 'Leieforholdet',
      info: 'En del av overskuddet på en bolig som noen bor i, forblir skattefri. Noen utleier får mer: lavere leie, eller unge leietakere i et presset område.',
      options: {
        before: 'Signert før 26. mai 2023',
        since: 'Signert siden da',
        none: 'Ikke utleid som bolig',
      },
    },
    es_family: {
      title: 'Familie som bor hos deg',
      info: 'Med inntekt opptil €8 000. Barn under 25 år, eller med funksjonshemming i alle aldre.',
    },
    es_halves: {
      title: 'Krever den andre forelderen dem også?',
      info: 'Foreldre som leverer hver for seg tar halvparten hver.',
    },
    es_mother: {
      title: 'Er du en mor som har vært forsikret siden fødselen?',
      info: 'Trygd i minst 30 dager, eller en ytelse da barnet ble født.',
    },
    es_large_family: {
      title: 'Barnerike familier: tittel',
      options: {
        none: 'Ingen',
        general: 'Alminnelig',
        special: 'Spesiell',
      },
    },
    it_region: {
      title: 'Region per 1. januar',
    },
    it_town_rate: {
      title: 'Tilleggssatsen i kommunen din',
      info: '«Addizionale comunale», på lønnsslippen eller på finansdepartementets nettside. De fleste kommuner tar 0,8 %.',
    },
    it_town_free: {
      title: 'Inntekt kommunen din lar stå fri',
      info: 'Under den tar kommunen ingenting; over den teller hele inntekten din. 0 når det ikke finnes noen slik grense.',
    },
    pension_as_pay: {
      title: 'Får du pensjon i stedet for lønn?',
      info: 'Før inn pensjonen som lønn.',
    },
    it_regime: {
      title: 'Hvordan beskattes virksomheten din?',
      info: 'Ordinær: på inntekter minus kostnader. Fastsatsordningen (regime forfettario) tar 15 %, eller 5 % de første fem årene i en ny virksomhet.',
      options: {
        ordinary: 'Ordinær, som fritt yrke',
        trade: 'Ordinær, som butikk eller annen næring',
        flat15: 'Fast sats, 15 %',
        flat5: 'Fast sats, 5 %',
      },
    },
    it_coefficient: {
      title: 'Overskuddsandel for virksomheten din',
      info: 'Den delen av inntektene som fastsatsordningen beskatter: 78 % for liberale yrker, 40 % for handel og mat, 67 % for de fleste andre.',
    },
    it_letting: {
      title: 'Hvordan beskattes leieinntekten din?',
      options: {
        flat: 'Flat skatt (cedolare secca)',
        agreed: 'Flat skatt, avtalt leie',
        ordinary: 'Sammen med annen inntekt',
      },
    },
    it_tenant: {
      title: 'Leier du hovedboligen din?',
      info: 'Flyttet: en arbeidstaker som har flyttet over 100 km til en annen region de siste tre årene. Ung: 20 til 30 år, de fire første årene.',
      options: {
        none: 'Nei',
        free: 'Ja, til fri leie',
        agreed: 'Ja, til avtalt leie',
        moved: 'Ja, jeg flyttet for jobb',
        young: 'Ja, som ung leietaker',
      },
    },
    it_tenant_rent: {
      title: 'Husleie du betaler i året',
    },
    it_before_2025: {
      title: 'Hvilke er fra før 2025?',
      info: 'Ved en inntekt over 75 000 € står de utenfor grensen for utgifter. Oppussing som er betalt før 2025, gir halvparten tilbake for alle boliger.',
      options: {
        mortgage: 'Lånet til boligen din',
        insurance: 'Liv- eller ulykkesforsikringen din',
        renovation: 'Det du har betalt for oppussing',
      },
    },
    it_spouse: {
      title: 'Tjener ektefellen din €2 840,51 eller mindre?',
    },
    it_family: {
      title: 'Familie du forsørger',
      info: 'Barn med en inntekt på opptil 4 000 € til de er 24, eller opptil 2 840,51 € over det. Et funksjonshemmet barn på 30 år eller eldre teller med dem på 21 til 29. Foreldre som bor hos deg og har lav inntekt. Slektninger i utlandet teller bare for borgere i EU eller EØS.',
    },
    it_whole: {
      title: 'Krever du barna fullt ut?',
      info: 'Foreldre deler dem halvt om halvt, eller den med høyest inntekt tar alle.',
    },
    pt_place: {
      title: 'Hvor bor du?',
      options: {
        mainland: 'Fastlands-Portugal',
      },
    },
    pt_town_rate: {
      title: 'Kommunens andel av skatten din',
      info: 'Kommunene beholder opptil 5 % og kan gi deler av det tilbake. Satsen står på Portal das Finanças; 5 % gir ingenting tilbake.',
    },
    pt_filing: {
      title: 'Hvordan leverer du?',
      info: 'Par kan velge begge veier hvert år.',
      options: {
        single: 'Enslig',
        joint: 'Sammen med ektefellen min',
        separate: 'Gift, hver for seg',
      },
    },
    pt_age: {
      title: 'Alderen din per 1. januar',
    },
    pt_jovem: {
      title: 'IRS Jovem',
      info: 'Opptil 35 år og ikke med i foreldrenes skattemelding. Tell årene du hadde egen arbeidsinntekt. Gjelder ikke med ordningene for personer som har flyttet til Portugal.',
      options: {
        none: 'Nei',
        first: '1. år',
        second: '2. til 4. år',
        fifth: '5. til 7. år',
        eighth: '8. til 10. år',
      },
    },
    pt_trade: {
      title: 'Hva driver virksomheten din med?',
      options: {
        professions: 'Et oppført yrke',
        services: 'Andre tjenester',
        sales: 'Salg, mat eller hotell',
      },
    },
    pt_started: {
      title: 'Året for virksomheten din',
      options: {
        first: '1.',
        second: '2.',
        later: '3. eller senere',
      },
    },
    pt_lease: {
      title: 'Hva leier du ut?',
      options: {
        moderate: 'En bolig, opptil €2 300 i måneden',
        usual: 'En bolig, annen leie',
        five: 'En bolig, leieavtale på 5 år eller mer',
        ten: 'En bolig, leieavtale på 10 år eller mer',
        twenty: 'En bolig, leieavtale på 20 år eller mer',
        other: 'Ikke en bolig',
      },
    },
    pt_disability: {
      title: 'Attestert funksjonshemming',
      options: {
        none: 'Ingen eller under 60 %',
      },
    },
    pt_spouse_disability: {
      title: 'Ektefellens attesterte funksjonshemming',
      options: {
        none: 'Ingen eller under 60 %',
      },
    },
    pt_family: {
      title: 'Personer i husholdningen din',
      info: 'Barn opptil 25 år som ikke tjener mer enn minstelønnen. Foreldre som bor hos deg på minstepensjon.',
    },
    pt_lone_parent: {
      title: 'Er du en husholdning med enslig forelder?',
    },
    id_method: {
      title: 'Hvordan beskattes virksomheten din?',
      info: 'Norma og 0,5 %-skatten er for omsetning opptil Rp4,8 milliarder i året. Norma krever melding til DJP innen 31. mars i selve året. 0,5 %-skatten, på omsetning over Rp500 millioner, er for små butikker og håndverk, ikke for yrker.',
      options: {
        norma: 'Norma, en fast overskuddsandel',
        books: 'Regnskap, inntekt minus kostnader',
        final: 'Skatt for små virksomheter, 0,5 %',
      },
    },
    id_norma: {
      title: 'Norma-sats for arbeidet ditt',
      info: 'Overskuddsandelen DJP fastsetter etter yrke og by: 50 % for de fleste yrker, rundt 30 % for design og undervisning.',
    },
    id_family: {
      title: 'Personer som er avhengige av deg per 1. januar',
      info: 'Barn, foreldre eller svigerforeldre uten inntekt, opptil tre. Søsken teller ikke.',
    },
    ph_job: {
      title: 'Jobben din',
      options: {
        private: 'Privat bedrift',
        government: 'Det offentlige',
        minimum: 'Lønn på minstelønn',
      },
    },
    ph_regime: {
      title: 'Hvordan beskattes virksomheten din?',
      info: 'Velges i første kvartal, for hele året. Over ₱3 millioner i omsetning faller 8 %-satsen bort, og de ordinære satsene gjelder: velg da «Spesifiserte kostnader». Med de to andre betaler du også 3 % omsetningsskatt hvert kvartal, med mindre du er registrert for mva. Boliger som leies ut for opptil ₱15 000 i måneden er fritatt for den.',
      options: {
        eight: '8 % av omsetningen',
        standard: 'Standardfradrag, 40 % av omsetningen',
        itemised: 'Spesifiserte kostnader',
      },
    },
    pl_relief: {
      title: 'Er en del av lønnen din skattefri?',
      info: 'Opptil 85 528 zł i lønn: under 26 år, i fire år etter at du flyttet tilbake til Polen, med fire eller flere barn, eller når du jobber etter pensjonsalder uten å ta ut pensjon.',
      options: {
        none: 'Nei',
        youth: 'Jeg er under 26 år',
        return: 'Jeg flyttet tilbake til Polen',
        large: 'Jeg har fire eller flere barn',
        senior: 'Jeg jobber etter pensjonsalder',
      },
    },
    pl_commutes: {
      title: 'Bor du i en annen by enn der du jobber?',
      info: 'Uten tillegg for det fra arbeidsgiveren din.',
    },
    pl_several_jobs: {
      title: 'Har du mer enn én jobb samtidig?',
    },
    pl_regime: {
      title: 'Hvordan beskattes virksomheten din?',
      options: {
        scale: 'Etter skalaen, 12 % og 32 %',
        flat: 'Flat 19 %',
        lump: 'Engangsbeløp på omsetning (ryczałt)',
      },
    },
    pl_lump_rate: {
      title: 'Din ryczałt-sats',
      info: '8,5 % for de fleste tjenester, 12 % for IT, 3 % for handel, opptil 17 % for liberale yrker.',
    },
    pl_disabled: {
      title: 'Har du, eller noen du forsørger, en attest på funksjonshemming?',
      info: 'Eller en uførepensjon. Du kan også kreve fradrag for en ektefelle, forelder, bror eller søster som tjener lite. Et barns teller nedenfor.',
    },
    pl_filing: {
      title: 'Hvordan leverer du?',
      info: 'Med en virksomhet som beskattes med 19 % eller etter ryczałt, er ingen av de felles skattemeldingene åpne for deg.',
      options: {
        single: 'På egen hånd',
        joint: 'Sammen med ektefellen min',
        parent: 'Som enslig forelder',
      },
    },
    pl_married: {
      title: 'Var du gift hele året?',
      info: 'Med ett barn avgjør inntekten til dere begge fradraget for barnet.',
    },
    pl_children: {
      title: 'Barn du krever fradraget for',
      info: 'Under 18 år, eller studenter under 25 år som tjener lite. Foreldre deler fradraget som de vil.',
    },
    se_town_rate: {
      title: 'Kommuneskattesats',
      info: 'Kommunen og regionen din til sammen, for der du bodde 1. november året før. Gjennomsnittet er 32,38 %.',
    },
    se_church_rate: {
      title: 'Kirkeavgift',
      info: 'Rundt 1 % for medlemmer av Svenska kyrkan. La stå på 0 hvis du ikke er medlem.',
    },
    se_senior: {
      title: 'Er du født i 1959 eller tidligere?',
    },
    se_benefits: {
      title: 'Sykepenger, foreldrepenger eller dagpenger',
      info: 'Det Försäkringskassan eller a-kassan din utbetalte til deg i året, før skatt.',
    },
    se_work_pension: {
      title: 'Betaler arbeidsgiveren din inn på en pensjon for deg?',
      info: 'Din egen pensjonssparing teller bare uten en slik, eller fra overskuddet i en virksomhet.',
    },
    se_house_fee: {
      title: 'Eiendomsavgift for huset ditt',
      info: 'Din andel av den, på den forhåndsutfylte skattemeldingen. La stå på 0 for en leilighet.',
    },
    se_place: {
      title: 'Hvor bor du?',
      info: 'Gravferdsavgiften er lavere i Stockholm. Noen kommuner i nord og i innlandet har en regional skattereduksjon: se listen til Skatteverket.',
      options: {
        elsewhere: 'Et annet sted i Sverige',
        stockholm: 'Stockholm kommune',
        north: 'En kommune med skattereduksjonen',
      },
    },
    no_resident: {
      title: 'Blir du beskattet som bosatt?',
      info: 'Å bo i Norge mer enn halve året teller vanligvis. Med kildeskatt på 25 % for utenlandske arbeidstakere (PAYE) velger du Nei: det er ingenting å levere eller kreve.',
    },
    no_north: {
      title: 'Bor du i Finnmark eller Nord-Troms?',
      info: 'Per 1. januar, i Finnmark, Karlsøy, Kvænangen, Kåfjord, Lyngen, Nordreisa, Skjervøy eller Storfjord.',
    },
    no_drawn: {
      title: 'Ble du trukket ut til forsøket med arbeidsfradrag?',
      info: '«Arbeidsfradrag for unge»: noen født fra 1991 til 2006 ble trukket ut tilfeldig. Skatteetaten sier fra.',
    },
    no_state_pension: {
      title: 'Tar du ut alderspensjon fra folketrygden?',
      info: 'Fra Nav (alderspensjon), eller AFP i offentlig sektor.',
    },
    no_family: {
      title: 'Barn som bor hos deg',
    },
    no_halves: {
      title: 'Deler du fradraget for barnepass?',
      info: 'Foreldre som bor sammen har én grense og deler den i to, med mindre de blir enige om noe annet.',
    },
    dk_town_rate: {
      title: 'Kommuneskattesats',
      info: 'På forskudsopgørelsen din. Gjennomsnittet er 25,05 % i 2026.',
    },
    dk_church_rate: {
      title: 'Kirkeskattesats',
      info: 'Rundt 0,87 % for medlemmer av folkekirken. La stå på 0 hvis du ikke er medlem.',
    },
    dk_letting: {
      title: 'Hva leier du ut?',
      info: 'For utleie under fire måneder er et fast beløp skattefritt, og 60 % av resten beskattes. En eiendom du ikke bor i, beskattes som en virksomhet; lånerentene føres under Renter på lån.',
      options: {
        platform: 'Min bolig, via en plattform',
        private: 'Min bolig, på egen hånd',
        other: 'En eiendom jeg ikke bor i',
      },
    },
    dk_work_pension: {
      title: 'Pensjon betalt gjennom jobben',
      info: 'Din egen og arbeidsgiverens andel for året, på lønnsslippen. Den øker fradragene for arbeid.',
    },
    dk_near_pension: {
      title: 'Når du pensjonsalderen innen 15 år?',
    },
    dk_born: {
      title: 'Fødselsår',
      info: 'Det avgjør det ekstra fradraget for folk som er nær pensjonsalderen.',
      options: {
        other: 'Et annet år',
      },
    },
    dk_pensioner: {
      title: 'Er du pensjonist?',
      info: 'Med folkepension, førtidspension, seniorpension eller tidlig pension. En tjenestepensjon eller privat pensjon alene teller ikke.',
    },
    dk_family: {
      title: 'Barn',
    },
    dk_single_parent: {
      title: 'Får du ekstra barnetilskudd for enslige forsørgere?',
      info: '«Ekstra børnetilskud», hele året.',
    },
    tr_declared: {
      title: 'Føres lønnen din i en skattemelding?',
      info: 'Med to eller flere arbeidsgivere, når alle unntatt én utbetalte mer enn 400 000 TL i skattepliktig lønn til deg i 2026 (rundt 511 000 TL i 2027). Eller når summen er over 5 300 000 TL (rundt 6 774 000 TL).',
    },
    tr_abroad: {
      title: 'Har du inntekt fra utlandet, eller stort utbytte?',
      info: 'Da leverer du en skattemelding for det i mars.',
    },
    tr_trade: {
      title: 'Hva slags virksomhet har du?',
      info: 'Utelat overskudd etter den enkle metoden (basit usul), og inntekt fra innhold eller apper via bankkontoen som trekker 15 %: ingen av delene skattlegges videre.',
      options: {
        trader: 'Handel',
        freelance: 'Frilansyrke',
      },
    },
    tr_disability: {
      title: 'Grad av funksjonshemming',
      info: 'Din egen eller til en du forsørger, fra en godkjent rapport: 80 %, 60 % eller 40 % tap av arbeidsevne.',
      options: {
        none: 'Ingen',
        first: 'Første grad',
        second: 'Andre grad',
        third: 'Tredje grad',
      },
    },
    tr_young: {
      title: 'Er dette din første virksomhet, startet før du fylte 29 og de siste tre årene?',
      info: 'Da er en fast del av overskuddet skattefri hvert år.',
    },
    tr_letting: {
      title: 'Hvilke kostnader trekker du fra leieinntekten?',
      info: 'Hvis du velger fast femten prosent, er du bundet til det i to år. Renten på et lån for en bolig du leier ut, teller ikke som kostnad.',
      options: {
        flat: 'Fast 15 %',
        actual: 'Faktiske kostnader',
      },
    },
    tr_punctual: {
      title: 'Har du levert og betalt i tide i tre år?',
      info: 'Da settes skatten på virksomheten din ned med fem prosent.',
    },
    ua_trade: {
      title: 'Hvordan beskattes virksomheten din?',
      info: 'Trygdeavgifter (ЄСВ) betales for seg og er ikke regnet med her. For gruppe 1 og 2 brukes det meste en kommune har lov til å kreve.',
      options: {
        group3: 'Enhetsskatt, gruppe 3 (5 % og en avgift på 1 %)',
        group3vat: 'Enhetsskatt, gruppe 3 med mva (3 % og en avgift på 1 %)',
        group2: 'Enhetsskatt, gruppe 2 (et fast beløp)',
        group1: 'Enhetsskatt, gruppe 1 (et fast beløp)',
        general: 'Generelt system',
        professional: 'Selvstendig yrkesutøvelse',
      },
    },
    ua_abroad: {
      title: 'Har du inntekt fra utlandet?',
      info: 'Da må du levere innen 30. april.',
    },
    ua_work: {
      title: 'Hvem betaler lønnen din?',
      info: 'Tjenestesold (грошове забезпечення) gir ikke noe sosialt skattefradrag.',
      options: {
        job: 'En arbeidsgiver',
        military: 'Militærtjeneste',
        police: 'Politi eller redningstjeneste',
      },
    },
    ua_displaced: {
      title: 'Er du fordrevet, stridende eller funksjonshemmet av krigen?',
      info: 'Da teller husleien, når verken du eller ektefellen din, foreldrene dine eller barna dine eier en bolig utenfor okkupert område eller får boligstøtte.',
    },
    ua_family: {
      title: 'Livsforsikring for familien din',
    },
    br_senior: {
      title: 'Er du 65 år eller eldre med pensjon?',
      info: 'En del av pensjonen er da skattefri, fra måneden du fylte 65.',
    },
    br_joint: {
      title: 'Leverer du én skattemelding sammen med ektefellen din?',
      info: 'Begge inntektene havner i én tabell, så to skattemeldinger koster som regel mindre.',
    },
    br_family: {
      title: 'Personer du forsørger',
      info: 'Barn opptil 21 år, eller 24 mens de studerer, og foreldre med lav inntekt. Hver på bare én skattemelding.',
    },
    mx_letting: {
      title: 'Hvilke kostnader trekker du fra leieinntekten?',
      options: {
        blind: 'Fast 35 %, uten kvitteringer',
        actual: 'Faktiske kostnader, med fakturaer',
      },
    },
    mx_pupils: {
      title: 'Elever på privatskole',
      info: 'Deg selv, en ektefelle, foreldre, barn eller barnebarn som tjener mindre enn én årlig UMA (42 794,64 pesos i 2026).',
    },
    mx_family: {
      title: 'Familie du betaler utgiftene for',
    },
    in_regime: {
      title: 'Skatteregime',
      info: 'Det nye regimet er standarden og gir nesten ingen fradrag. Det gamle velges i en skattemelding levert i tide. Med en virksomhet blir det da stående, og kan bare forlates én gang.',
      options: {
        best: 'Det som koster minst',
        new: 'Nytt regime',
        old: 'Gammelt regime',
      },
    },
    in_age: {
      title: 'Alderen din per 31. mars',
    },
    in_trade: {
      title: 'Hvordan beskattes virksomheten din?',
      info: 'En liten virksomhet kan regne en fast andel av inntektene som overskudd, uten regnskap: yrker opptil ₹50 lakh, andre opptil ₹2 crore, eller ₹75 lakh og ₹3 crore med høyst 5 % kontant. Yrkene er jus, medisin, ingeniørfag, arkitektur, regnskap, teknisk rådgivning, interiørdesign, IT, selskapssekretær og film. Provisjons- og agenturarbeid krever regnskap.',
      options: {
        profession: 'Yrke, 50 % av inntektene',
        online: 'Handel betalt via bank, 6 %',
        cash: 'Handel betalt kontant, 8 %',
        books: 'Regnskap, inntekter minus kostnader',
      },
    },
    in_disability: {
      title: 'Har du en attest på funksjonshemming?',
      options: {
        none: 'Nei',
        some: '40 % eller mer',
        severe: '80 % eller mer',
      },
    },
    in_dependant: {
      title: 'Forsørger du noen med funksjonshemming?',
      options: {
        none: 'Nei',
        some: '40 % eller mer',
        severe: '80 % eller mer',
      },
    },
    in_senior_spouse: {
      title: 'Er ektefellen din 60 år eller eldre?',
    },
    in_senior_parents: {
      title: 'Er en av foreldrene dine 60 år eller eldre?',
    },
    in_basic: {
      title: 'Grunnlønn og dyrtidstillegg',
      info: 'For året, på lønnsslippen. Ved 0 brukes halvparten av lønnen din.',
    },
    in_hra: {
      title: 'Husleietillegg (HRA)',
      info: 'Det lønnen din inneholder for året. La stå på 0 uten: husleien teller da etter en annen regel.',
    },
    in_metro: {
      title: 'Leier du i en av de åtte store byene?',
      info: 'Mumbai, Delhi, Kolkata, Chennai, Hyderabad, Pune, Ahmedabad eller Bengaluru.',
    },
    in_government: {
      title: 'Jobber du for staten?',
    },
    cn_trade: {
      title: 'Hva slags inntekt fra virksomhet?',
      info: 'Honorarer for tjenester (劳务报酬) gjøres opp sammen med lønnen. En enkeltpersonvirksomhet (个体工商户) har en egen skattemelding, foreløpig med halv skatt. En partner, eller eieren av et eneeid firma, betaler det dobbelte av det som vises.',
      options: {
        fees: 'Honorarer for tjenester',
        trader: 'En enkeltpersonvirksomhet (个体工商户)',
      },
    },
    cn_rent: {
      title: 'Leier du i byen du jobber i?',
      info: 'Verken du eller ektefellen din eier en bolig der, og ingen av dere krever fradrag for boliglån i år. Byen avgjør beløpet.',
      options: {
        none: 'Nei',
        big: 'Direktestyrt by, provinshovedstad eller by som Shenzhen',
        middle: 'Annen by med over en million registrerte innbyggere',
        small: 'Mindre by',
      },
    },
    cn_loan: {
      title: 'Betaler du ned et lån på første bolig?',
      info: 'I høyst 240 måneder, på én bolig i livet. Halvparten hver når dere begge kjøpte før dere giftet dere.',
      options: {
        none: 'Nei',
        full: 'Ja, jeg krever det fullt ut',
        half: 'Ja, vi krever halvparten hver',
      },
    },
    cn_study: {
      title: 'Studerer du?',
      info: 'Et gradsstudium teller i høyst 48 måneder, et sertifikat i året det utstedes.',
      options: {
        none: 'Nei',
        degree: 'Et gradsstudium',
        certificate: 'Et faglig sertifikat',
        both: 'Begge',
      },
    },
    cn_let: {
      title: 'Hva leier du ut?',
      options: {
        home: 'En bolig',
        shop: 'En butikk, et kontor eller en parkeringsplass',
      },
    },
    cn_months: {
      title: 'Måneder som ikke teller i {{year}}',
      info: 'Hvert beløp løper per måned: leie fra leiekontrakten starter, et lån fra det første avdraget, et barn fra fødselen, og en forelder fra måneden vedkommende fyller 60. La stå på 0 for et helt år.',
    },
    cn_children: {
      title: 'Barn, fra fødselen til heltidsstudiene er ferdige',
      info: 'Doktorgrad medregnet. Den ene forelderen krever alt, eller halvparten hver.',
    },
    cn_elders: {
      title: 'Er en av foreldrene dine 60 år eller eldre?',
    },
    cn_siblings_question: {
      title: 'Hvem andre forsørger dem?',
      info: 'Deles likt her. Dere kan avtale andre andeler, opptil ¥1 500 i måneden hver.',
    },
    nz_supported: {
      title: 'Fikk du en stønad eller NZ Super, eller en av dere Working for Families?',
      info: 'En veteranpensjon teller som NZ Super. Da gjelder ikke skattefradraget for selvstendige inntektstakere. Working for Families selv beregnes ikke her.',
    },
    nz_childcare: {
      title: 'Betaler du for barnepass for et barn på 5 år eller yngre?',
      info: 'I en godkjent barnehage eller kōhanga reo.',
    },
    nz_partner_income: {
      title: 'Partnerens årsinntekt',
      info: 'FamilyBoost ser på hva husholdningen tjener. 0 hvis ingen.',
    },
    jp_single_parent: {
      title: 'Forsørger du et barn alene?',
      info: 'Et barn i hvilken som helst alder med inntekt opptil ¥620 000, og ingen partner du bor sammen med som et par.',
    },
    au_pension: {
      title: 'Får du Age Pension?',
      info: 'Du oppfyller kravene når bare inntekten eller formuen din hindrer deg i å få den. Det avgjør seniorfradraget og refusjonen for helseforsikring.',
      options: {
        paid: 'Ja, jeg får den utbetalt',
        qualify: 'Nei, men jeg oppfyller kravene',
        no: 'Nei, og jeg oppfyller ikke kravene',
      },
    },
    au_partner_senior: {
      title: 'Oppfyller partneren din også kravene til Age Pension?',
      info: 'Det partneren din ikke bruker av seniorfradraget, går da over til deg.',
    },
    es_loyal_giver: {
      title: 'Ga du de samme organisasjonene like mye hvert av de to siste årene?',
      info: 'Da trekkes 45 % av en gave over €250 fra skatten din, ikke 40 %.',
    },
    es_disability: {
      title: 'Har du en attest på funksjonshemming?',
      options: {
        none: 'Nei',
        some: '33 % til 64 %',
        help: '33 % til 64 %, og jeg trenger hjelp',
        severe: '65 % eller mer',
      },
    },
    es_spouse_age: {
      title: 'Ektefellens alder per 31. desember',
    },
    es_spouse_disability: {
      title: 'Har ektefellen din en attest på funksjonshemming?',
      options: {
        none: 'Nei',
        some: '33 % til 64 %',
        help: '33 % til 64 %, med behov for hjelp',
        severe: '65 % eller mer',
      },
    },
    es_disabled_family: {
      title: 'Har noen av dem en funksjonshemming?',
    },
    no_drawing: {
      title: 'Hvor mye av den tar du ut?',
      info: 'Uttaksgraden din hos Nav.',
    },
    us_spouse_age: {
      title: 'Ektefellens alder per 31. desember',
    },
    id_marital: {
      title: 'Sivilstand per 1. januar',
      info: 'En hustru med én arbeidsgiver beholder sin egen endelige skatt. Inntekten hennes legges til når hun har en virksomhet eller flere arbeidsgivere. Når dere leverer hver deres skattemelding, på grunn av særeie (PH) eller etter hustruens eget valg (MT), beregnes skatten på begge inntektene samlet og fordeles etter inntekt.',
      options: {
        single: 'Enslig',
        apart: 'Gift, ektefellens inntekt legges ikke til',
        wife: 'Gift kvinne, på egen lønn',
        added: 'Gift, begge inntektene i én skattemelding',
        split: 'Gift, og vi leverer hver vår skattemelding',
      },
    },
    id_spouse_net: {
      title: 'Ektefellens nettoinntekt for året',
      info: 'Etter jobbutgift og pensjonsinnskudd, som i ektefellens egen skattemelding.',
    },
    id_spouse_pay: {
      title: 'Er den andre inntekten fra en jobb?',
      info: 'Velg Nei for en virksomhet, og før inn overskuddet.',
    },
    id_borne: {
      title: 'Betaler staten skatten på lønnen din?',
      info: 'PPh 21 DTP, i 2026: tekstiler, klær, sko, lær, møbler og turisme, for lønn opptil Rp10 millioner i måneden.',
    },
    se_born_1959: {
      title: 'Er du født i 1959?',
      info: 'Da betaler virksomheten din full avgift i 2026. Velg Nei hvis du tok ut hele folketrygden din hele året.',
    },
    tr_high_income: {
      title: 'Er hele inntekten din over grensen for skattefri leie?',
      info: '1 500 000 TL før skatt i 2026, rundt 1 917 000 TL i 2027. Lønn, renter og pensjoner teller også.',
    },
    vn_trade: {
      title: 'Hva driver virksomheten din med?',
      options: {
        services: 'Tjenester',
        goods: 'Salg av varer',
        production: 'Produksjon eller transport',
        digital: 'Digitalt innhold, utleie av ting, agentprovisjon',
        other: 'Noe annet',
      },
    },
    ca_oas: {
      title: 'Alderstrygd du fikk',
      info: 'Rute 18 på T4A(OAS). Før den også inn under annen inntekt. En nettoinntekt over $95 323 i 2026, eller $97 801 i 2027, betaler tilbake en del av den.',
    },
    ie_spouse_65: {
      title: 'Er ektefellen din 65 år eller eldre?',
    },
    ie_bereaved: {
      title: 'Når ble du enke eller enkemann?',
      info: 'En forelder får et ekstra skattefradrag i de fem årene etter.',
      options: {
        longer: 'For mer enn fem år siden',
        same: 'I {{year}}',
        one: 'Året før',
        two: 'To år før',
        three: 'Tre år før',
        four: 'Fire år før',
        five: 'Fem år før',
      },
    },
    it_bonus_paid: {
      title: 'Har arbeidsgiveren din lagt til tilleggene for lavere lønn?',
      info: '«Trattamento integrativo» og «somma aggiuntiva» på lønnsslippen. Hushjelp, der arbeidsgiveren ikke trekker skatt, får dem gjennom skattemeldingen.',
    },
    ie_welfare: {
      title: 'State pension eller annen skattlagt stønad',
      info: 'For året. Den er skattepliktig, men fri for USC og PRSI.',
    },
    ie_part_time: {
      title: 'Er alle disse kursene på deltid?',
    },
  },
  options: {
    single: 'Enslig',
    married: 'Gift',
    divorced: 'Skilt',
    widowed: 'Enke eller enkemann',
    salary: 'Lønn',
    business: 'Virksomhet eller frilans',
    rental: 'Utleie',
    investment: 'Utbytte og renter',
  },
  counts: {
    child_under: 'Under {{age}}',
    child_between: '{{from}} til {{to}}',
    child_disabled: 'Med funksjonshemming',
    hk_children_older: 'Eldre barn',
    hk_children_young: 'Født i dette skatteåret eller året før',
    hk_parents60_home: 'Foreldre på 60 år eller eldre, som bor hos deg',
    hk_parents60: 'Foreldre på 60 år eller eldre, som bor andre steder',
    hk_parents55_home: 'Foreldre på 55 til 59 år, som bor hos deg',
    hk_parents55: 'Foreldre på 55 til 59 år, som bor andre steder',
    hk_siblings: 'Ugifte søsken',
    hk_care_homes: 'Foreldre på pleiehjem som du betaler for',
    hk_disabled_dependants: 'Av alle disse, med funksjonshemming',
    hk_insured: 'Forsikrede personer',
    dependants: 'Forsørgede',
    kr_children_older: 'Født innen 2016',
    kr_children_younger: 'Født fra 2017',
    kr_newborns: 'Født eller adoptert dette skatteåret',
    kr_parents: 'Foreldre eller søsken på 60 år eller eldre',
    kr_seniors: 'Av alle disse og deg, 70 år eller eldre',
    kr_disabled: 'Av alle disse og deg, med funksjonshemming eller alvorlig sykdom',
    kr_university: 'Familie på universitet, uansett hva de tjener',
    th_children_first: 'Barn',
    th_children_later: 'Andre barn eller senere, født fra 2018',
    th_parents: 'Foreldre',
    th_disabled_people: 'Funksjonshemmede du har omsorg for',
    jp_elders: '70 år eller eldre',
    jp_elders_home: 'Foreldre på 70 år eller eldre, som bor hos deg',
    jp_disabled: 'Med funksjonshemming',
    jp_severe: 'Med alvorlig funksjonshemming',
    jp_severe_home: 'Alvorlig, en slektning som bor hos deg',
    tw_preschool: 'Barna dine, 6 år eller yngre',
    tw_minors: 'Barna dine, 7 til 17 år',
    tw_students: 'Barn på universitet',
    tw_others: 'Foreldre og andre forsørgede',
    tw_over70: 'Av foreldrene og besteforeldrene dine, 70 år eller eldre',
    tw_disabled: 'Av alle disse og deg, med funksjonshemmingskort',
    tw_in_care: 'Av alle disse og deg, med behov for langtidspleie',
    gb_children: 'Barn',
    ie_courses: 'Kurs på høyere nivå du betaler avgift for',
    ie_incapacitated: 'Barn som er varig arbeidsufør',
    ie_relatives: 'Slektninger du forsørger',
    ie_insured_children: 'Barn på en helseforsikring arbeidsgiveren din betaler',
    ie_blind: 'Du eller ektefellen din, blind',
    us_in_care: 'Barn under 13 år, eller funksjonshemmede, i dagomsorg',
    us_dependents: 'Andre forsørgede',
    us_students: 'Studenter i de fire første årene på college',
    us_blind: 'Du eller ektefellen din, blind',
    au_children: 'Barn på forsørgelse',
    au_uncovered: 'Måneder uten privat sykehusdekning',
    ca_disabled_children: 'Av disse, med skattefradrag for funksjonshemming',
    de_children: 'Barn du får barnetrygd (Kindergeld) for',
    de_under_14: 'Av disse, under 14 år',
    de_students: 'Voksne barn under utdanning, som bor borte',
    de_relatives: 'Slektninger i nød som du gir penger til',
    fr_children: 'Barn som bor hos deg',
    fr_shared: 'Barn med delt omsorg',
    fr_under_6: 'Av alle disse, under 6 år per 1. januar',
    fr_disabled: 'Du eller noen hjemme med funksjonshemmingskort',
    fr_elders: 'Du eller ektefellen din, over 65 år eller funksjonshemmet',
    fr_adults: 'Voksne barn du forsørger, ikke i din skattemelding',
    es_children: 'Barn',
    es_under_3: 'Av disse, under 3 år',
    es_parents_65: 'Foreldre på 65 til 74 år',
    es_parents_75: 'Foreldre på 75 år eller eldre',
    es_disabled_children: 'Barn, 33 % til 64 %',
    es_severe_children: 'Barn, 65 % eller mer',
    es_disabled_parents: 'Foreldre, 33 % til 64 %',
    es_severe_parents: 'Foreldre, 65 % eller mer',
    it_parents: 'Foreldre eller besteforeldre som bor hos deg',
    pt_shared: 'Barn av disse som bor halvparten av tiden hos den andre forelderen',
    pt_parents: 'Foreldre eller besteforeldre som bor hos deg',
    pt_disabled_family: 'Av alle disse, med funksjonshemming på 60 % eller mer',
    pl_children: 'Barn',
    no_special: '12 år eller eldre, med behov for særlig omsorg',
    dk_supported: 'Barn som bor andre steder og som du betaler underhold for',
    ua_insured:
      'Ektefellen din, foreldrene dine eller barna dine som du betaler livsforsikring eller pensjon for',
    br_pupils: 'Du og de du forsørger, hvis skoleavgift du betaler, også etter rettskjennelse',
    mx_kindergarten: 'Preescolar',
    mx_primary: 'Primaria',
    mx_secondary: 'Secundaria',
    mx_technical: 'Profesional técnico',
    mx_high: 'Bachillerato',
    mx_relatives: 'En ektefelle, foreldre, besteforeldre, barn eller barnebarn med lav inntekt',
    cn_whole: 'Krevd av meg fullt ut',
    cn_shared: 'Delt halvt om halvt',
    cn_siblings: 'Søsken',
    cn_months_home: 'Uten leien eller lånet',
    cn_months_study: 'Uten studiet',
    cn_months_child: 'Før et barn ble født',
    cn_months_elder: 'Før forelderen din fylte 60',
    ca_infirm:
      'Voksne slektninger med lav inntekt som er avhengige av deg på grunn av sykdom eller funksjonshemming',
  },
  groups: {
    kr_retirement: {
      title: 'Pensjonssparing og IRP',
      allowed: 'Dine egne innbetalinger til en pensjonssparekonto eller IRP',
      not_allowed: 'Arbeidsgiverens andel\nEn konto som tilhører ektefellen din',
    },
    th_retirement: {
      title: 'Pensjonssparing',
      allowed:
        'Provident fund, GPF, RMF og National Savings Fund\nLivrenteforsikring bruker det som er igjen',
      not_allowed: 'Arbeidsgiverens innskudd\nThai ESG, som har sin egen grense',
    },
    th_life: {
      title: 'Liv- og helseforsikring',
      allowed: 'Din livsforsikring, med helseforsikring innenfor samme grense',
      not_allowed: 'Forsikringer på barn\nLegeregninger',
    },
    mx_general: {
      title: 'Generell grense',
      allowed:
        'Legeutgifter, briller, helseforsikring, boliglånsrenter, skolebuss, begravelser og gaver deler den',
      not_allowed:
        'Skolepenger, pensjonssparing og kostnader ved funksjonshemming, som har sine egne grenser',
    },
    tr_schooling: {
      title: 'Utdanning og helse',
      allowed: 'Begge deler deler en tiendedel av inntekten i skattemeldingen din',
      not_allowed: 'Forsikringspremier, som har en egen grense',
    },
  },
  lines: {
    hk_basic: {
      title: 'Grunnfradrag',
      allowed: 'Alle som blir beskattet av en lønn i Hongkong',
    },
    hk_married: {
      title: 'Fradrag for gifte',
      allowed: 'En ektefelle uten lønn\nPar som blir skattlagt sammen',
    },
    hk_child: {
      title: 'Barnefradrag',
      allowed:
        'Ugifte barn under 18 år\nOpptil 24 år i heltidsutdanning\nDobbelt beløp i de to første skatteårene',
    },
    hk_single_parent: {
      title: 'Fradrag for enslig forelder',
      allowed: 'Eneansvar eller hovedansvar for et barn du krever fradrag for',
    },
    hk_parent: {
      title: 'Foreldre og besteforeldre',
      allowed: 'Bosatt i Hongkong, 55 år eller eldre\nDobbelt beløp når de bor hos deg',
    },
    hk_sibling: {
      title: 'Søsken',
      allowed: 'Ugifte og hovedsakelig under din omsorg, etter reglene om barns alder',
    },
    hk_disabled: {
      title: 'Personlig fradrag for funksjonshemming',
      allowed: 'Alle som har rett til Disability Allowance',
    },
    hk_disabled_dependant: {
      title: 'Funksjonshemmede forsørgede',
      allowed: 'Familie du krever fradrag for og som har rett til Disability Allowance',
    },
    hk_education: {
      title: 'Egenutdanning',
      allowed:
        'Skolepenger for et jobbrelatert kurs hos en godkjent tilbyder\nEksamensavgifter for en jobbrelatert kvalifikasjon',
      not_allowed:
        'Hobbykurs og privatlærere\nAvgifter som arbeidsgiveren eller et fond har betalt tilbake',
    },
    hk_rent: {
      title: 'Husleie',
      allowed:
        'Husleie for hovedboligen din etter en stemplet leieavtale\nFellesutgifter som er med i husleien',
      not_allowed: 'Offentlig bolig\nEn utleier som er familie, eller ditt eget selskap',
    },
    hk_home_loan: {
      title: 'Renter på boliglån',
      allowed: 'Din andel av rentene på boligen du bor i\nI 20 skatteår til sammen',
      not_allowed: 'Avdrag på selve lånet\nRenter fra før du flyttet inn',
    },
    hk_mpf: {
      title: 'MPF-innskudd',
      allowed: 'Dine egne obligatoriske 5 %\nORSO-innskudd opptil samme beløp',
      not_allowed: 'Arbeidsgiverens 5 %\nOrdinære frivillige innskudd',
    },
    hk_vhis: {
      title: 'Frivillig helseforsikring (VHIS)',
      allowed:
        'Premier for en godkjent VHIS-ordning\nOrdninger for ektefellen, barn, foreldre eller søsken',
      not_allowed:
        'Helsedekning som ikke er en godkjent VHIS-ordning\nLivsforsikringsdelen av en polise',
    },
    hk_annuity: {
      title: 'Livrente og frivillig MPF',
      allowed: 'Innbetalinger til din egen TVC-konto\nPremier for en godkjent utsatt livrente',
      not_allowed: 'Ordinære frivillige MPF-innskudd\nLivrenter som ikke er godkjent',
    },
    hk_care_home: {
      title: 'Pleiehjem for foreldre',
      allowed: 'Rom, mat og pleie på et lisensiert pleiehjem i Hongkong',
      not_allowed: 'Legeregninger belastet gjennom hjemmet\nEn forelder du også krever fradrag for',
    },
    hk_fertility: {
      title: 'Fertilitetsbehandling',
      allowed:
        'IVF og tilhørende tester og medisin ved et lisensiert senter i Hongkong, med et signert bevis fra senteret',
      not_allowed: 'Behandling utenfor Hongkong\nFrysing av egg uten medisinsk grunn',
    },
    hk_work_costs: {
      title: 'Kostnader ved jobben din',
      allowed: 'Avgiften til ett fagforbund som jobben krever\nVask av en uniform du må bruke',
      not_allowed: 'Reise til og fra jobben\nAlt arbeidsgiveren betaler tilbake',
    },
    hk_let_interest: {
      title: 'Lånerenter på utleid bolig',
      allowed: 'Renter på lånet som kjøpte boligen du leier ut',
      not_allowed: 'Måneder den sto tom eller du bodde der\nAvdrag på selve lånet',
    },
    hk_rental_expense: {
      title: 'Eiendomsskatt og tapt leie',
      allowed: 'Eiendomsskatt du betalte som eier\nLeie du ikke lenger kan kreve inn',
      not_allowed:
        'Reparasjoner og forvaltningsgebyrer: en femtedel av leien trekkes fra for disse',
    },
    hk_donations: {
      title: 'Gaver',
      allowed:
        'Penger gitt til veldedige organisasjoner på IRDs liste, eller til staten for veldedighet',
      not_allowed: 'Lodd, show- og basarbilletter\nGaver under HK$100 i hele året',
    },
    vn_self: {
      title: 'Ditt eget fradrag',
      allowed: 'Alle bosatte med lønn, for hele året',
    },
    vn_dependants: {
      title: 'Forsørgede',
      allowed: 'Hver registrerte forsørgede, for hele året',
    },
    vn_insurance: {
      title: 'Obligatorisk forsikring',
      allowed: 'Trygd, helse- og arbeidsledighetsforsikring trukket fra lønnen din',
      not_allowed: 'Arbeidsgiverens andel',
    },
    vn_medical: {
      title: 'Legeutgifter',
      allowed:
        'Behandling i Vietnam som står på helseforsikringens liste, for deg eller en forsørget\nFakturaen og sykehusets kostnadsliste',
      not_allowed:
        'Behandling som ikke står på den listen, eller i utlandet\nDet forsikring eller arbeidsgiveren din betalte\nEn skattemelding arbeidsgiveren gjør opp',
    },
    vn_tuition: {
      title: 'Skolepenger',
      allowed:
        'Avgifter fra barnehage til universitet, eller et yrkeskurs\nFor deg eller en forsørget, med faktura',
      not_allowed:
        'Skoler i utlandet og kostnader som ikke er skolepenger\nEn skattemelding arbeidsgiveren gjør opp',
    },
    vn_pension_life: {
      title: 'Pensjon og livsforsikring',
      allowed:
        'Frivillige pensjonsavtaler og premier på livsforsikring\nDet arbeidsgiveren betaler inn på dem for deg, teller med i grensen',
      not_allowed: 'Helsedekning og spareprodukter',
    },
    vn_voluntary_insurance: {
      title: 'Frivillig offentlig forsikring',
      allowed:
        'Frivillig trygd eller helseforsikring du kjøper selv\nAnsvarsforsikring som yrket ditt krever',
      not_allowed: 'Privat helseforsikring\nDen delen staten betaler',
    },
    vn_charity: {
      title: 'Gaver',
      allowed:
        'Statlig godkjente veldedighets- og studiefond\nHjem for barn, funksjonshemmede eller eldre',
      not_allowed: 'Penger gitt rett til en person',
    },
    vn_hardship: {
      title: 'Katastrofe og alvorlig sykdom',
      allowed:
        'Reparasjoner etter brann, flom eller ulykke\nBehandling av en oppført alvorlig sykdom, når skattekontoret går med på det',
      not_allowed: 'Kostnader som også kreves som legeutgifter\nDet forsikring dekket',
    },
    kr_employment: {
      title: 'Fradrag for arbeidsinntekt',
      allowed: 'Alle med lønn, etter en lønnsskala',
    },
    kr_people: {
      title: 'Du og familien din',
      allowed:
        'Deg selv, en ektefelle, foreldre og barn med lav inntekt\nMer for 70 år eller eldre, funksjonshemming, eller enslig forelder',
    },
    kr_family_credit: {
      title: 'Barn og ekteskap',
      allowed:
        'Barn født innen 2016\nEn fødsel, adopsjon eller et ekteskap i året, der loven gir det',
    },
    kr_pension: {
      title: 'Folketrygd',
      allowed: 'Din egen andel, på lønnsbeviset',
      not_allowed: 'Arbeidsgiverens andel',
    },
    kr_social: {
      title: 'Helse- og arbeidsledighetsforsikring',
      allowed: 'Din egen andel av helse-, langtidspleie- og arbeidsledighetsforsikring',
      not_allowed: 'Arbeidsgiverens andel',
    },
    kr_credit_card: {
      title: 'Kredittkort',
      allowed:
        'Hverdagsutgifter over en fjerdedel av lønnen\nEktefellens, foreldrenes og barnas kort, hvis de tjener lite\nFra 2027 også buss- og togbilletter',
      not_allowed:
        'Strøm, skatter og nye biler\nSkoleavgifter, utgifter i utlandet, eller et søskenkort',
    },
    kr_debit_card: {
      title: 'Debetkort og kontantkvitteringer',
      allowed:
        'Debetkort og kontanter med kontantkvittering (현금영수증)\nFra 2027 også buss- og togbilletter',
      not_allowed:
        'Strøm, skatter og nye biler\nDet du allerede regner som husleie eller forsikring',
    },
    kr_culture: {
      title: 'Kultur og sport',
      allowed: 'Bøker, filmer, show og museer\nInngang til treningssenter og basseng',
      not_allowed:
        'Kurs og personlig trening\nBøker kjøpt på et kort som allerede er regnet med ovenfor\nDen høyere satsen i 2026, for lønn over ₩70 millioner',
    },
    kr_market: {
      title: 'Tradisjonelle markeder',
      allowed: 'Kjøp på et registrert tradisjonelt marked',
      not_allowed: 'Supermarkeder og nettbutikker',
    },
    kr_transport: {
      title: 'Kollektivtransport',
      allowed: 'Busser, T-bane og tog',
      not_allowed: 'Drosjer og flyreiser',
    },
    kr_housing_savings: {
      title: 'Boligsparing (subscription)',
      allowed: 'Innskudd på en 주택청약종합저축-konto',
      not_allowed:
        'En konto som er stengt tidlig\nEn husholdning som eier en bolig, eller lønn over ₩70 millioner',
    },
    kr_jeonse: {
      title: 'Jeonse-lån',
      allowed: 'Avdrag og renter på et lån til depositumet ditt',
      not_allowed: 'Et lån tatt opp mer enn tre måneder etter innflytting',
    },
    kr_mortgage: {
      title: 'Boliglånsrenter',
      allowed: 'Renter på ditt eget lån til din eneste bolig',
      not_allowed:
        'Avdrag på selve lånet\nEn andrebolig, eller en bolig over prisgrensen\nFra 2027 et nytt lån på en bolig du ikke bor i',
    },
    kr_rent: {
      title: 'Månedlig husleie',
      allowed:
        'Leie for en leilighet, officetel eller goshiwon der du er registrert\nOverføringer og leiekontrakten som bevis\nFra 2027 får unge ansatte 17 %, det teller ikke med her',
      not_allowed:
        'Depositumet\nLønn over ₩80 millioner, eller inntekt av alle slag over ₩70 millioner\nEn bolig på over 85 m² med en offisiell pris over ₩400 millioner\nHusleie som er regnet som kortutgifter',
    },
    kr_umbrella: {
      title: 'Yellow Umbrella',
      allowed: 'Innbetalinger til 노란우산 fra selvstendig næringsdrivende',
      not_allowed: 'Innbetalinger for noen andre',
    },
    kr_growth_fund: {
      title: 'Nasjonalt vekstfond',
      allowed: 'Innbetalinger til 국민성장펀드-kontoen siden mai 2026',
      not_allowed:
        'Penger tatt ut innen tre år\nAlle med over ₩20 millioner i renter og utbytte i ett av de tre siste årene',
    },
    kr_medical_self: {
      title: 'Helse: deg, 65+, små barn',
      allowed:
        'Sykehus og medisin for deg, alle på 65 år eller eldre, barn under 6 år 1. januar, eller en funksjonshemmet slektning\nBriller og et barselsenter, opptil grensene deres',
      not_allowed: 'Det forsikring betalte tilbake\nKosmetisk kirurgi og kosttilskudd',
    },
    kr_medical_family: {
      title: 'Helse: resten av familien',
      allowed: 'Sykehus og medisin for en ektefelle, barn og andre du forsørger',
      not_allowed: 'Det forsikring betalte tilbake\nKosmetisk kirurgi og kosttilskudd',
    },
    kr_fertility: {
      title: 'Fertilitetsbehandling',
      allowed: 'Behandling og foreskrevet medisin mot infertilitet',
      not_allowed: 'Kostnader et offentlig program betalte',
    },
    kr_education_self: {
      title: 'Din egen utdanning',
      allowed: 'Universitet, høyskole og godkjent yrkesopplæring\nAvdrag på ditt eget studielån',
      not_allowed: 'Språk- og hobbykurs\nDet arbeidsgiveren din betalte',
    },
    kr_education_school: {
      title: 'Skole og barnehage',
      allowed:
        'Avgifter, måltider og uniformer, opptil en grense for hvert barn\nBarnehage, og kunst- eller idrettskurs for de yngste',
      not_allowed: 'Private kurs for elever',
    },
    kr_education_university: {
      title: 'Studieavgifter for familien',
      allowed:
        'Skolepenger for et barn, en ektefelle, en bror eller en søster, uansett hva de tjener',
      not_allowed: 'Videreutdanning for familien\nDet et stipend eller studentens eget lån betalte',
    },
    kr_insurance: {
      title: 'Forsikring',
      allowed: 'Liv-, ulykkes- og bilforsikring for deg eller en forsørget',
      not_allowed: 'Sparepoliser\nPoliser på noen som ikke er forsørget',
    },
    kr_pension_savings: {
      title: 'Pensjonssparing',
      allowed: 'Dine innbetalinger til en 연금저축-konto',
      not_allowed: 'En ektefelles konto',
    },
    kr_irp: {
      title: 'Pensjonskonto (IRP)',
      allowed:
        'Dine egne innbetalinger til en IRP eller DC-ordning\nFra 2027 får unge ansatte 15 %, det teller ikke med her',
      not_allowed: 'Arbeidsgiverens andel',
    },
    kr_donations: {
      title: 'Gaver',
      allowed: 'Registrerte veldedige organisasjoner og fagforeningskontingent',
      not_allowed: 'Slektsforeninger og klassetreff',
    },
    kr_hometown: {
      title: 'Hjembygdsgave',
      allowed:
        'Din egen gave til en by du ikke bor i\nFra 2027 gir gaver til noen regioner mer, det teller ikke med her',
      not_allowed: 'En gave i en annens navn',
    },
    kr_political: {
      title: 'Politisk gave',
      allowed: 'Din egen gave til et parti eller støttefondet dets',
      not_allowed: 'Et selskaps gave',
    },
    th_expenses: {
      title: 'Kostnader ved arbeid',
      allowed: 'Lønn og honorarer som frilanser: halvparten av dem, opptil en grense',
    },
    th_senior: {
      title: '65 år eller eldre, eller funksjonshemmet',
      allowed: 'Trekkes først fra inntekten din',
    },
    th_self: {
      title: 'Personfradrag',
      allowed: 'Alle som leverer',
    },
    th_spouse: {
      title: 'Ektefelle',
      allowed: 'En lovlig ektefelle uten inntekt, eller i en felles skattemelding',
    },
    th_children: {
      title: 'Barn',
      allowed: 'Mer for et andre barn eller senere, født fra 2018',
    },
    th_parents: {
      title: 'Foreldre',
      allowed: '60 år eller eldre med lav inntekt, én gang per forelder',
    },
    th_disabled: {
      title: 'Funksjonshemmede forsørgede',
      allowed: 'Personer hvis funksjonshemmingskort oppgir deg som omsorgsperson',
    },
    th_social: {
      title: 'Trygd',
      allowed: 'Dine egne innskudd etter paragraf 33, 39 eller 40',
      not_allowed: 'Arbeidsgiverens andel',
    },
    th_provident_fund: {
      title: 'Provident fund',
      allowed: 'Dine egne innbetalinger til en provident fund eller et privat lærerfond',
      not_allowed: 'Arbeidsgiverens innskudd',
    },
    th_life: {
      title: 'Livsforsikring',
      allowed: 'Thailandske poliser på ti år eller mer',
      not_allowed:
        'Tilleggsdekninger\nPoliser som betaler tilbake over en femtedel av premien hvert år',
    },
    th_health: {
      title: 'Helseforsikring',
      allowed: 'Din egen helsepolise',
      not_allowed: 'Legeregninger\nEn ektefelles eller et barns polise',
    },
    th_parents_health: {
      title: 'Foreldres helseforsikring',
      allowed:
        'Helsepoliser for foreldre med lav inntekt\nÉn grense for dem alle, delt med søsken som betaler',
      not_allowed: 'Ektefellens foreldre, når ektefellen har inntekt',
    },
    th_rmf: {
      title: 'RMF',
      allowed: 'Andeler kjøpt i år, holdt i fem år og til du er 55',
      not_allowed: 'Andeler flyttet over fra en provident fund',
    },
    th_annuity: {
      title: 'Livrenteforsikring',
      allowed:
        'Livrentepoliser på ti år eller mer som utbetaler fra 55 år\nDe bruker først det som er igjen under livsforsikringen',
      not_allowed: 'Vanlig livsforsikring',
    },
    th_nsf: {
      title: 'National Savings Fund',
      allowed: 'Dine egne innbetalinger til กอช.',
      not_allowed: 'Statens innskudd',
    },
    th_thai_esg: {
      title: 'Thai ESG',
      allowed: 'Andeler kjøpt innen 31. desember og holdt i de påkrevde årene',
      not_allowed: 'SSF og ordinære fond',
    },
    th_mortgage: {
      title: 'Renter på boliglån',
      allowed: 'Renter på et lån med pant i boligen du bor i\nDeles likt av medlåntakere',
      not_allowed: 'Avdrag på selve lånet',
    },
    th_maternity: {
      title: 'Svangerskapsomsorg og fødsel',
      allowed: 'Kontroller, medisin og fødselen, med kvitteringer',
      not_allowed: 'Det trygden eller forsikring betalte',
    },
    th_solar: {
      title: 'Solceller på taket',
      allowed: 'Ett nettilkoblet anlegg opptil 10 kW hjemme, med e-Tax-faktura',
      not_allowed: 'Anlegg uten nettilkobling\nPapirfakturaer',
    },
    th_flood_home: {
      title: 'Flomreparasjoner: bolig',
      allowed:
        'Reparasjoner og materialer etter en flom fra 15. mai, i et erklært katastrofeområde',
      not_allowed: 'Møbler og apparater som ikke er festet\nSkade utenfor et erklært område',
    },
    th_flood_car: {
      title: 'Flomreparasjoner: bil',
      allowed:
        'Reparasjoner av en bil eller motorsykkel etter en flom fra 15. mai, i et erklært katastrofeområde',
      not_allowed: 'Skade utenfor et erklært område',
    },
    th_new_home: {
      title: 'Bygging av ny bolig',
      allowed:
        'Det du betalte en mva-registrert byggmester fra 9. april 2024 til 31. desember 2025, i året huset blir ferdig\nBare hele millioner teller',
      not_allowed:
        'Alt som er betalt siden januar 2026\nArbeid som ble påbegynt utenfor de datoene, og oppussing',
    },
    th_art: {
      title: 'Thailandsk kunst',
      allowed:
        'Billedkunst av nasjonale, Silpathorn- eller registrerte kunstnere, med skattefaktura',
      not_allowed: 'Verk av andre kunstnere, og suvenirer',
    },
    th_political: {
      title: 'Gave til politisk parti',
      allowed:
        'Gaver fra thailandske borgere til et registrert parti\nFra 2027 bare via e-Donation',
      not_allowed: 'Gaver fra et selskap',
    },
    th_donations_double: {
      title: 'Gaver som teller dobbelt',
      allowed:
        'Skoler, universiteter, statlige sykehus, idrettsorganer og oppførte stiftelser\nBare gjennom e-Donation',
      not_allowed: 'En gave du allerede regner med nedenfor',
    },
    th_donations: {
      title: 'Andre gaver',
      allowed: 'Templer, stiftelser og veldedige organisasjoner, gjennom e-Donation',
      not_allowed:
        'Papirkvitteringer fra dem siden januar 2026\nEn ektefelles gaver, når ektefellen ikke har inntekt',
    },
    jp_employment: {
      title: 'Fradrag for arbeidsinntekt',
      allowed: 'Alle med lønn, etter en skala',
    },
    jp_basic: {
      title: 'Grunnfradrag',
      allowed: 'Alle, mindre når inntekten stiger',
    },
    jp_spouse: {
      title: 'Ektefelle',
      allowed:
        'En lovlig ektefelle med lav lønn, mens din egen inntekt er ¥10 millioner eller mindre',
    },
    jp_relatives: {
      title: 'Forsørgede',
      allowed: 'Slektninger på 16 år eller eldre med lav inntekt\nMer fra 19 til 22, og fra 70',
    },
    jp_disability: {
      title: 'Funksjonshemming',
      allowed:
        'Du, eller en ektefelle eller slektning du forsørger, som tjener opptil ¥1,36 millioner\nEn attest på funksjonshemming, eller fra 65 år kommunens godkjenning',
    },
    jp_alone: {
      title: 'Enslig forelder eller enke',
      allowed: 'Oppdrar et barn alene, eller enke, med inntekt opptil ¥5 millioner',
    },
    jp_working_student: {
      title: 'Student ved siden av jobb',
      allowed: 'Studenter med en liten egen inntekt',
    },
    jp_social: {
      title: 'Trygdeavgift',
      allowed:
        'Pensjons-, helse-, pleie- og arbeidsledighetsforsikring du betalte\nFamiliens også, hvis du betalte den',
      not_allowed: 'Premier trukket fra en slektnings pensjon',
    },
    jp_ideco: {
      title: 'iDeCo',
      allowed: 'Dine egne innbetalinger trukket i kalenderåret',
      not_allowed:
        'Innbetalinger til en ektefelles iDeCo\nArbeidsgiverens innskudd, som også senker din egen grense',
    },
    jp_mutual_aid: {
      title: 'Gjensidig hjelp for småbedrifter',
      allowed: 'Dine egne innbetalinger til 小規模企業共済',
      not_allowed: 'Innbetalinger for noen andre',
    },
    jp_life: {
      title: 'Livsforsikring',
      allowed: 'Premier på forsikringsselskapets attest, avtaler fra 2012',
      not_allowed: 'Poliseutbytte du mottok\nSparepoliser under fem år',
    },
    jp_life_medical: {
      title: 'Helse- og pleieforsikring',
      allowed: 'Sykehus-, kreft- og pleiepoliser, avtaler fra 2012',
      not_allowed: 'Offentlig helseforsikring, som føres ovenfor',
    },
    jp_life_pension: {
      title: 'Privat pensjonsforsikring',
      allowed: 'Poliser med pensjonstillegget (税制適格特約)',
      not_allowed: 'Variable livrenter uten tillegget',
    },
    jp_earthquake: {
      title: 'Jordskjelvforsikring',
      allowed: 'Dekning for boligen du bor i og tingene dine',
      not_allowed: 'Branndekningen',
    },
    jp_medical: {
      title: 'Legeutgifter',
      allowed:
        'Behandling, foreskrevet medisin og tannpleie for familien du bor med\nTog eller buss til sykehuset',
      not_allowed: 'Helsesjekker og vitaminer\nBensin og parkering',
    },
    jp_self_medication: {
      title: 'Egenbehandling med legemidler',
      allowed: 'Legemidler merket for denne ordningen, fra et apotek',
      not_allowed:
        'Sammen med legeutgifter: bare én av dem teller\nEt år uten helsesjekk eller vaksine',
    },
    jp_casualty: {
      title: 'Katastrofe og tyveri',
      allowed: 'Det en katastrofe eller et tyveri kostet deg, etter forsikring',
      not_allowed: 'Svindel\nFritidsboliger og verdisaker',
    },
    jp_donations: {
      title: 'Furusato og andre gaver',
      allowed:
        'Furusato nozei, og gaver til godkjente organer\nMesteparten av furusato nozei trekkes fra neste års bostedsskatt, ikke vist her',
      not_allowed:
        'Gaver under one-stop-ordningen, hvis du ikke leverer skattemelding\nBetalinger for å komme inn på en skole',
    },
    jp_npo: {
      title: 'Gaver til sertifiserte NPO-er',
      allowed:
        'Sertifiserte NPO-er og allmennyttige organer, når skattefradraget er bedre enn fradraget',
      not_allowed: 'Furusato-gaver\nEn gave du allerede regner med ovenfor',
    },
    jp_home_loan: {
      title: 'Skattefradrag for boliglån',
      allowed:
        'Lånesaldoen ved årets slutt, fra långiverens attest\nDet som blir igjen, trekkes fra bostedsskatten, ikke vist her',
      not_allowed: 'Lån fra familie eller under ti år\nEt år du ikke bor i boligen',
    },
    tw_interest: {
      title: 'Bankrenter',
      allowed: 'Renter fra bankinnskudd, før skatt',
      not_allowed:
        'Renter på postkontobok\nRenter på obligasjoner og vekslere, beskattet ved kilden',
    },
    tw_dividends: {
      title: 'Utbytte',
      allowed: 'Utbytte fra taiwanske selskaper, før skatt',
      not_allowed: 'Utbytte fra utlandet',
    },
    tw_exemption: {
      title: 'Personfradrag',
      allowed:
        'Deg, ektefellen din og hver forsørget\nMer fra 70 år, og for dine egne mindreårige barn',
    },
    tw_standard: {
      title: 'Standardfradrag',
      allowed: 'Alle som ikke spesifiserer mer',
    },
    tw_salary: {
      title: 'Lønnsfradrag',
      allowed: 'Hver lønnsmottaker',
    },
    tw_savings: {
      title: 'Sparefradrag',
      allowed: 'Renter fra bankinnskudd, for husholdningen',
    },
    tw_disability: {
      title: 'Funksjonshemming',
      allowed: 'Alle i husholdningen med funksjonshemmingskort',
    },
    tw_preschool: {
      title: 'Barn før skolealder',
      allowed: 'Dine egne barn på 6 år eller yngre, mer fra det andre',
    },
    tw_care: {
      title: 'Langtidspleie',
      allowed:
        'Pleienivå 2 til 8 når tjenestene er brukt, 90 dager på pleiehjem, eller rett til en utenlandsk pleier\nTil noen inntekt beskattes med 20 %, eller utbytte med 28 %',
    },
    tw_living: {
      title: 'Forskjell i grunnleggende levekostnader',
      allowed: 'Den delen av grunnleggende levekostnader som de andre fradragene dine ikke dekker',
    },
    tw_rent: {
      title: 'Husleie',
      allowed: 'Leie for boligen din, eller for et studerende barns\nEt studenthjem',
      not_allowed:
        'Delen som dekkes av et husleietilskudd\nEn bolig brukt i næring, eller i utlandet',
    },
    tw_tuition: {
      title: 'Studieavgift ved universitet',
      allowed: 'Avgifter for et barn ved universitet eller høyskole, også i utlandet',
      not_allowed:
        'Dine egne eller ektefellens avgifter\nDet åpne universitetet, og de tre første årene på en femårig høyskole\nDet staten betalte av dem',
    },
    tw_social: {
      title: 'Helse- og trygdeavgift',
      allowed:
        'Nasjonal helse-, arbeids- og pensjonsforsikring for deg, ektefellen din, foreldre og barn',
      not_allowed: 'Arbeidsgiverens andel',
    },
    tw_insurance: {
      title: 'Liv- og helseforsikring',
      allowed: 'Liv-, lege- og ulykkespoliser, opptil en grense for hver forsikrede',
      not_allowed: 'Bil- og husforsikring\nPoliser på søsken',
    },
    tw_medical: {
      title: 'Lege og fødsel',
      allowed:
        'Offentlige sykehus og klinikker, eller de som har avtale med helseforsikringen, for alle i husholdningen',
      not_allowed: 'Det forsikring betalte\nKosmetisk behandling og barselsentre',
    },
    tw_mortgage: {
      title: 'Renter på boliglån',
      allowed:
        'Renter på banklånet til din egen bolig, der en av dere er registrert, over sparefradraget ditt',
      not_allowed: 'Oppussing og forbrukslån\nEn bolig du leier ut',
    },
    tw_disaster: {
      title: 'Katastrofetap',
      allowed: 'Tap fra tyfon, jordskjelv eller brann, med skattekontorets attest',
      not_allowed: 'Det forsikring eller nødhjelp dekket',
    },
    tw_charity: {
      title: 'Gaver til veldedighet',
      allowed: 'Registrerte veldedige organisasjoner, stiftelser og kulturgrupper',
      not_allowed: 'Gaver til en person\nUregistrerte grupper',
    },
    tw_government: {
      title: 'Gaver til staten',
      allowed: 'Offentlige organer og forsvaret',
      not_allowed: 'Private veldedige organisasjoner',
    },
    tw_political: {
      title: 'Politiske gaver',
      allowed: 'Registrerte kandidater, opptil NT$100 000 hver, partier og politiske grupper',
      not_allowed: 'Partier med under 1 % av stemmene ved forrige valg',
    },
    gb_interest: {
      title: 'Renter på sparing',
      allowed: 'Renter fra banker og building societies',
      not_allowed: 'ISA-renter',
    },
    gb_dividends: {
      title: 'Utbytte',
      allowed: 'Utbytte fra aksjer og fond',
      not_allowed: 'Utbytte i en ISA eller pensjon',
    },
    gb_personal: {
      title: 'Personal Allowance',
      allowed: 'Alle, mindre når inntekten går over £100 000',
    },
    gb_marriage: {
      title: 'Marriage Allowance',
      allowed:
        'Overført av en ektefelle eller registrert partner, mens du betaler grunnsats (i Skottland, opptil mellomsats)',
    },
    gb_blind: {
      title: 'Blind Person’s Allowance',
      allowed:
        'Alle som er registrert som alvorlig synshemmet\nI Skottland og Nord-Irland alle som ikke kan gjøre arbeid som krever syn',
    },
    gb_subscriptions: {
      title: 'Faglige kontingenter',
      allowed: 'Organer på HMRCs List 3, som et sykepleierregister',
      not_allowed: 'Livsvarig medlemskap\nKontingent arbeidsgiveren betalte',
    },
    gb_uniform: {
      title: 'Uniform og verktøy',
      allowed: 'HMRCs fastsats for jobben din, eller vask og reparasjon du betalte',
      not_allowed: 'Hverdagsklær, selv om du bare bruker dem på jobb',
    },
    gb_mileage: {
      title: 'Kjørt distanse for jobb',
      allowed:
        'HMRCs sats for hver mil til kunder eller andre steder, minus det arbeidsgiveren betalte',
      not_allowed:
        'Pendling\nDrivstoff utover satsen, eller en firmabil\nHel sats utover 10 000 miles i året: 25p derfra, 35p fra april 2027',
    },
    gb_travel: {
      title: 'Jobbreiser og utstyr',
      allowed: 'Tog, hoteller og utstyr bare til jobben din',
      not_allowed: 'Pendling\nDet arbeidsgiveren betalte tilbake',
    },
    gb_home_working: {
      title: 'Hjemmekontor',
      allowed: 'Et fast ukebeløp når jobben din ikke har et kontor du kan bruke',
      not_allowed: 'Å velge å jobbe hjemme',
    },
    gb_pension: {
      title: 'Pensjonsinnbetalinger',
      allowed: 'Det du betalte inn på en personlig pensjon fra beskattet lønn',
      not_allowed:
        'Net pay- og salary sacrifice-ordninger: allerede trukket fra lønnen\nArbeidsgiverens del\nMer enn £60 000 i året til sammen, uten ubrukt rom fra de tre siste årene',
    },
    gb_pension_gross: {
      title: 'Pensjon uten skattefradrag',
      allowed: 'Innbetalinger til en ordning som ikke selv legger til noe',
      not_allowed: 'Alt leverandøren din allerede har fylt opp',
    },
    gb_finance: {
      title: 'Utleierens lånerenter',
      allowed: 'Boliglånsrenter og lånegebyrer på boliger du leier ut',
      not_allowed: 'Avdrag på selve lånet',
    },
    gb_eis: {
      title: 'EIS-aksjer',
      allowed: 'Nye aksjer med et EIS3-sertifikat',
      not_allowed: 'Din egen arbeidsgivers aksjer',
    },
    gb_seis: {
      title: 'SEIS-aksjer',
      allowed: 'Nye aksjer med et SEIS3-sertifikat',
      not_allowed: 'Aksjer kjøpt fra noen andre',
    },
    gb_vct: {
      title: 'VCT-aksjer',
      allowed: 'Nye aksjer i en Venture Capital Trust',
      not_allowed: 'Aksjer kjøpt fra noen andre',
    },
    gb_gift_aid: {
      title: 'Gaver med Gift Aid',
      allowed: 'Gaver med en Gift Aid-erklæring',
      not_allowed: 'Arrangementsbilletter, lotterier og varer',
    },
    gb_shares: {
      title: 'Aksjer eller jord til veldedighet',
      allowed: 'Børsnoterte aksjer eller jord i Storbritannia gitt til en veldedig organisasjon',
      not_allowed: 'Gaver til en idrettsklubb',
    },
    ie_dividends: {
      title: 'Utbytte',
      allowed: 'Irsk utbytte før de 25 % som trekkes fra det: de 25 % regnes som betalt',
      not_allowed:
        'Utbytte fra utlandet: det er annen inntekt\nInnskuddsrenter og irske fond, skattlagt for seg',
    },
    ie_personal: {
      title: 'Personlig skattefradrag',
      allowed: 'Alle, dobbelt for et par som skattlegges sammen',
    },
    ie_work_credit: {
      title: 'Employee- og Earned Income-fradrag',
      allowed: 'Hver av dere med lønn eller overskudd',
    },
    ie_widowed: {
      title: 'Fradrag for enke eller enkemann',
      allowed: 'En enke eller enkemann uten fradrag for enslig forelder',
    },
    ie_single_parent: {
      title: 'Fradrag for enslig forelder',
      allowed: 'Et barn som bor hos deg, og et bredere standardbånd',
    },
    ie_home_carer: {
      title: 'Fradrag for hjemmeomsorg',
      allowed: 'En ektefelle som passer noen hjemme, når det lønner seg mer enn det bredere båndet',
    },
    ie_incapacitated: {
      title: 'Barn som ikke kan klare seg selv',
      allowed: 'Hvert barn som varig ikke kan forsørge seg selv',
    },
    ie_relatives: {
      title: 'Forsørgede slektninger',
      allowed: 'Slektninger med lav inntekt som du forsørger',
    },
    ie_age: {
      title: 'Aldersfradrag',
      allowed: 'Du eller ektefellen din, 65 år eller eldre',
    },
    ie_blind: {
      title: 'Fradrag for blinde',
      allowed: 'Med attest fra en øyespesialist',
    },
    ie_landlord: {
      title: 'Rental Income Relief',
      allowed: 'En femtedel av leieoverskuddet ditt, opptil en grense',
    },
    ie_health: {
      title: 'Helseutgifter',
      allowed:
        'Regninger hos fastlege, spesialist og sykehus, foreskrevet medisin\nKroner, rotfyllinger og tannregulering, med skjema Med 2',
      not_allowed: 'Fyllinger, rens, øyetester og briller\nDet forsikring betalte tilbake',
    },
    ie_rent: {
      title: 'Husleie',
      allowed: 'Boligen din, eller et studerende barns i semesteret',
      not_allowed:
        'Depositum og regninger\nLeieforhold med HAP eller RAS, eller med en slektning som utleier',
    },
    ie_tuition: {
      title: 'Studieavgifter',
      allowed: 'Skolepenger og studentbidraget\nBare den delen over et årlig beløp teller',
      not_allowed:
        'Registrerings- og eksamensavgifter\nDet et stipend eller arbeidsgiveren betalte',
    },
    ie_mortgage: {
      title: 'Boliglånsrenter',
      allowed:
        'Hvor mye mer rente du betalte enn i 2022, på hovedboligen din\nEn saldo på €80 000 til €500 000 ved utgangen av 2022',
      not_allowed: 'Utleieeiendom\nAlle rentene: bare økningen teller',
    },
    ie_employer_insurance: {
      title: 'Helseforsikring fra jobben',
      allowed: 'Premien arbeidsgiveren din betalte for deg og familien din',
      not_allowed: 'En polise du betaler selv: den er allerede billigere',
    },
    ie_pension: {
      title: 'Pensjonsinnbetalinger',
      allowed: 'AVC-er, en PRSA eller RAC du betalte selv',
      not_allowed:
        'Det lønnssystemet allerede trakk før skatt\nArbeidsgiverens innskudd\nMy Future Fund',
    },
    ie_flat_rate: {
      title: 'Fast jobbfradrag',
      allowed: 'Det faste beløpet for jobben din på Revenues liste, som sykepleier eller lærer',
      not_allowed: 'Jobber som ikke står på listen',
    },
    ie_remote: {
      title: 'Hjemmekontor',
      allowed: 'Strøm, oppvarming og bredbånd for dagene du jobbet hjemme',
      not_allowed: 'Bærbare PC-er og møbler\nDet arbeidsgiveren betalte til det',
    },
    ie_work_costs: {
      title: 'Andre jobbutgifter',
      allowed: 'Lovpålagt registrering, verktøy og uniformer jobben din krever',
      not_allowed: 'Pendling, kurs og fagforeningskontingent',
    },
    ie_nursing_home: {
      title: 'Sykehjem',
      allowed: 'Avgifter du betaler for omsorg med sykepleie hele døgnet',
      not_allowed: 'HSEs del av Fair Deal',
    },
    ie_carer: {
      title: 'Ansatt omsorgsperson',
      allowed: 'Noen du ansetter for å passe en slektning som ikke kan klare seg selv',
      not_allowed: 'Hushjelp\nKostnader HSE betalte',
    },
    ie_income_protection: {
      title: 'Inntektssikring',
      allowed: 'Godkjente poliser som erstatter lønnen din ved sykdom',
      not_allowed: 'Premier lønnssystemet allerede trakk før skatt',
    },
    ie_maintenance: {
      title: 'Underholdsbidrag',
      allowed: 'Betalinger til en tidligere partner etter kjennelse eller avtale',
      not_allowed: 'Betalinger for barn\nFrivillige betalinger',
    },
    us_interest: {
      title: 'Renter og ordinært utbytte',
      allowed: 'Bankrenter og utbytte skattlagt med din vanlige sats',
      not_allowed: 'Renter på kommuneobligasjoner',
    },
    us_dividends: {
      title: 'Kvalifisert utbytte og langsiktige gevinster',
      allowed: 'Rute 1b på 1099-DIV\nGevinster på eiendeler holdt i mer enn ett år',
      not_allowed: 'Gevinster på eiendeler holdt i ett år eller mindre',
    },
    us_standard: {
      title: 'Standardfradrag',
      allowed: 'Alle som ikke spesifiserer mer\nMer ved 65 år, eller når du er blind',
    },
    us_senior: {
      title: 'Seniorfradrag',
      allowed: 'Du eller ektefellen din, 65 år eller eldre, mindre ved høyere inntekt',
    },
    us_se_half: {
      title: 'Halvparten av egenvirksomhetsskatten',
      allowed: 'Alle som betaler egenvirksomhetsskatt',
    },
    us_qbi: {
      title: 'Fradrag for virksomhetsinntekt',
      allowed:
        'En femtedel av overskuddet i virksomheten din\nMindre over omtrent $200 000 i inntekt ($400 000 for et par) uten ansatte, og minst innen jus, helse, rådgivning eller finans',
    },
    us_children: {
      title: 'Child Tax Credit',
      allowed:
        'Barn under 17 år med et Social Security-nummer\nEt mindre beløp for andre forsørgede',
    },
    us_earned_income: {
      title: 'Earned Income Credit',
      allowed:
        'Lavere lønn eller overskudd, for det meste med barn\nUten barn, fra 25 til 64 år\nUtbetales selv om du ikke skylder skatt',
    },
    us_charity: {
      title: 'Gaver',
      allowed:
        'Gaver med kort, sjekk eller via lønn til en veldedig organisasjon\nNoen teller uten å spesifisere',
      not_allowed: 'Gaver til personer eller politiske kampanjer\nLoddbilletter',
    },
    us_goods: {
      title: 'Gitte varer',
      allowed:
        'Klær, møbler og andre ting gitt til en veldedig organisasjon, til verdien de har nå\nAksjer du har eid i mer enn ett år, opptil 30 % av inntekten din',
      not_allowed: 'Din tid\nGjenstander i dårlig stand',
    },
    us_mortgage: {
      title: 'Boliglånsrenter',
      allowed: 'Renter på opptil $750 000 lånt til å kjøpe, bygge eller forbedre boligen din',
      not_allowed: 'Avdrag på selve lånet\nBoliglån i egenkapital brukt til noe annet',
    },
    us_salt: {
      title: 'Stats- og lokalskatter',
      allowed: 'Inntekts- eller omsetningsskatt til staten, og eiendomsskatt',
      not_allowed: 'Føderale skatter og lønnsskatter\nAvgifter for tjenester',
    },
    us_medical: {
      title: 'Legeutgifter',
      allowed: 'Leger, tannleger, resepter og premier du betalte selv',
      not_allowed: 'Kosmetisk kirurgi\nPremier trukket fra lønnen før skatt',
    },
    us_ira: {
      title: 'Traditional IRA',
      allowed: 'Innbetalinger for året, frem til fristen for innlevering',
      not_allowed: 'Innbetalinger til Roth IRA og 401(k)',
    },
    us_student_loan: {
      title: 'Renter på studielån',
      allowed: 'Renter på 1098-E',
      not_allowed: 'Avdrag på selve lånet\nLån fra familie',
    },
    us_hsa: {
      title: 'Helsesparekonto',
      allowed: 'Det du betalte inn selv',
      not_allowed: 'Det arbeidsgiveren eller lønnssystemet betalte inn\nMåneder på Medicare',
    },
    us_educator: {
      title: 'Utgifter for lærere',
      allowed: 'Klasseromsmateriell for lærere og assistenter, fra førskole til 12. trinn',
      not_allowed: 'Hjemmeundervisning',
    },
    us_se_health: {
      title: 'Helseforsikring for selvstendige',
      allowed: 'Premier for deg og familien din',
      not_allowed: 'Måneder da en ordning på jobben var åpen for deg',
    },
    us_se_pension: {
      title: 'SEP IRA',
      allowed: 'Dine innbetalinger til en SEP IRA for virksomheten din',
      not_allowed:
        'En Roth-ordning\nInnbetalinger for de ansatte dine: de er en kostnad i virksomheten',
    },
    us_solo_401k: {
      title: 'Solo 401(k)',
      allowed:
        'Dine innbetalinger som eier og som ansatt, når du ikke har andre ansatte enn ektefellen din',
      not_allowed:
        'En Roth-ordning\nDen delen av årsgrensen du har brukt i en 401(k) hos en arbeidsgiver',
    },
    us_overtime: {
      title: 'Overtid',
      allowed: 'Det ekstra halve av time-and-a-half-lønnen, i rute 12 på W-2',
      not_allowed: 'Helligdagslønn\nOvertid bare en avtale gir',
    },
    us_tips: {
      title: 'Driks',
      allowed: 'Kontant- og kortdriks i jobber på IRS-listen',
      not_allowed: 'Automatiske serviceavgifter\nDriks utover overskuddet i din egen virksomhet',
    },
    us_car_loan: {
      title: 'Renter på billån',
      allowed: 'En ny bil satt sammen i USA til eget bruk, på et lån fra 2025',
      not_allowed: 'Brukte og leasede biler',
    },
    us_child_care: {
      title: 'Barne- og pårørendeomsorg',
      allowed: 'Barnehage, barnevakt eller dagleir slik at du kan jobbe',
      not_allowed: 'Overnattingsleirer og skoleavgifter\nDet en omsorgs-FSA betalte',
    },
    us_college: {
      title: 'College: de fire første årene',
      allowed: 'Studieavgifter og kursbøker for en student på minst halv tid',
      not_allowed:
        'Rom, kost og transport\nEn utbetaling utover skatten din, for de fleste studenter under 24',
    },
    us_learning: {
      title: 'Andre kurs',
      allowed: 'Studieavgifter for et senere år, videreutdanning eller en jobbferdighet',
      not_allowed: 'En student du krever college-skattefradraget for',
    },
    us_saver: {
      title: 'Saver’s credit',
      allowed: 'Det du betalte inn på en IRA eller 401(k), med lavere inntekt',
      not_allowed: 'Heltidsstudenter og forsørgede',
    },
    au_standard: {
      title: 'Standardfradrag',
      allowed: 'Alle med lønn, minus jobbutgiftene du krever',
    },
    au_low_income: {
      title: 'Low income offset',
      allowed: 'Lavere inntekter, beregnet av ATO',
    },
    au_worker: {
      title: 'Working Australians offset',
      allowed: 'Alle som betaler skatt på lønn eller virksomhet',
    },
    au_senior: {
      title: 'Seniors and pensioners offset',
      allowed: 'Pensjonsalder for Age Pension og lavere inntekt',
    },
    au_small_business: {
      title: 'Small business offset',
      allowed: 'En del av skatten på overskuddet i virksomheten din',
    },
    au_zone: {
      title: 'Zone offset',
      allowed: 'Din faste bolig i en utkantsone\nATO legger til mer for forsørgede',
    },
    au_home: {
      title: 'Hjemmekontor',
      allowed:
        'ATOs timesats dekker strøm, internett, telefon og kontorrekvisita\nEn logg over timene dine og én regning for hver kostnad',
      not_allowed: 'Husleie og boliglånsrenter\nTelefon eller internett krevd en gang til',
    },
    au_car: {
      title: 'Bil til jobben',
      allowed:
        'Kjøring til kunder eller mellom to jobber, opptil 5 000 km per bil\nMer med kjørebok, etter hva bilen faktisk kostet',
      not_allowed: 'Hjem til jobb\nEn bil arbeidsgiveren stiller til rådighet',
    },
    au_travel: {
      title: 'Jobbreiser',
      allowed: 'Fly, drosjer og bompenger for jobben\nHotell og måltider på overnattingsturer',
      not_allowed: 'Pendling\nDet arbeidsgiveren betalte tilbake',
    },
    au_clothing: {
      title: 'Arbeidsklær og vask',
      allowed: 'Uniform med logo, vernesko og verneklær\nVask av dem',
      not_allowed: 'Dresser og vanlige svarte bukser',
    },
    au_study: {
      title: 'Kurs for jobben din',
      allowed: 'Kursavgifter og lærebøker for jobben du har nå',
      not_allowed: 'HECS-HELP-beløp og lånebetalinger\nStudier for en ny karriere',
    },
    au_tools: {
      title: 'Verktøy, telefon og andre kostnader',
      allowed: 'Verktøy og utstyr, for den delen du bruker på jobb\nDyrere ting litt hvert år',
      not_allowed: 'Alt arbeidsgiveren betalte for\nBarnepass og bøter',
    },
    au_union: {
      title: 'Fagforening og faglige kontingenter',
      allowed:
        'Fagforeningskontingent og faglige medlemskap\nDisse teller i tillegg til standardfradraget',
      not_allowed: 'Avgifter til sosiale klubber',
    },
    au_tax_agent: {
      title: 'Skatterådgiver',
      allowed: 'Gebyr til en registrert rådgiver\nSkatteprogramvare',
      not_allowed: 'Gebyrer og ATO-renter',
    },
    au_super: {
      title: 'Personlig super',
      allowed:
        'Innbetalinger fra din bankkonto til ditt eget fond\nFondet har bekreftet meldingen din om hensikt\nOver $250 000 i inntekt og super til sammen faktureres ytterligere 15 % for seg',
      not_allowed:
        'Salary sacrifice og arbeidsgiverens del\nFra 67 år, med mindre du jobbet 40 timer på 30 dager; fra 75 år, ikke i det hele tatt',
    },
    au_income_protection: {
      title: 'Inntektssikring',
      allowed: 'Dekning som erstatter lønnen din når du ikke kan jobbe',
      not_allowed: 'Liv- eller traumedekning\nPremier betalt innenfor super',
    },
    au_investment_costs: {
      title: 'Investeringskostnader',
      allowed: 'Renter på et lån som kjøpte aksjer\nKontoførselsgebyrer',
      not_allowed: 'Gebyret for en første investeringsplan',
    },
    au_donations: {
      title: 'Gaver',
      allowed: 'Veldedige organisasjoner med DGR-status\nGaver via arbeidsplassen',
      not_allowed: 'Loddbilletter og folkefinansiering\nGaver til familie',
    },
    au_political: {
      title: 'Politiske gaver',
      allowed:
        'Gaver og medlemsavgifter til registrerte partier, opptil $1 500\nGaver til uavhengige kandidater, opptil $1 500',
      not_allowed: 'Gaver fra en virksomhet',
    },
    au_spouse_super: {
      title: 'Super for ektefellen din',
      allowed: 'Dine egne innbetalinger etter skatt til en ektefelles fond',
      not_allowed: 'Deling av innskudd du allerede har betalt',
    },
    au_benefits: {
      title: 'Offentlige ytelser',
      allowed: 'JobSeeker, Youth Allowance eller Austudy, også i den andre inntekten din',
      not_allowed: 'Age Pension og familieytelser',
    },
    au_private_health: {
      title: 'Privat helseforsikring',
      allowed:
        'Premier for sykehus eller tilleggsdekning du betalte uten at rabatten er trukket fra',
      not_allowed:
        'Premier forsikringsselskapet allerede har satt ned\nLifetime loading og legeregninger',
    },
    au_franking: {
      title: 'Franking credits',
      allowed: 'Fradrag på utbytteoppgavene dine, også i den andre inntekten din',
      not_allowed:
        'Aksjer holdt i mindre enn 45 dager, så snart fradragene dine kommer opp i $5 000 i året',
    },
    ca_basic: {
      title: 'Basic personal amount',
      allowed: 'Alle, mindre ved høy inntekt',
    },
    ca_employment: {
      title: 'Canada employment amount',
      allowed: 'Alle med jobb',
    },
    ca_contributions: {
      title: 'CPP og EI',
      allowed: 'Grunndelen av innskuddene dine, på T4',
    },
    ca_cpp: {
      title: 'CPP enhancement',
      allowed: 'Tilleggsdelen av CPP-innskuddene dine',
    },
    ca_spouse: {
      title: 'Spouse amount',
      allowed: 'En partner med lav eller ingen inntekt',
    },
    ca_eligible: {
      title: 'Eligible dependant',
      allowed: 'Ett barn som bor hos deg, når du ikke har partner',
    },
    ca_age: {
      title: 'Age amount',
      allowed: '65 år eller eldre, mindre når inntekten vokser',
    },
    ca_pension: {
      title: 'Pension amount',
      allowed: 'En privat pensjon eller utbetalinger fra RRIF',
    },
    ca_disability: {
      title: 'Disability amount',
      allowed: 'Alle med en godkjent T2201, og den delen et barn overfører',
    },
    ca_manitoba: {
      title: 'Familiestøtte i Manitoba',
      allowed: 'Du, en partner og barna dine, mindre når inntekten vokser',
    },
    ca_saskatchewan: {
      title: 'Familiefradrag i Saskatchewan',
      allowed: 'Hvert barn under 18 år\nDu, fra 65 år',
    },
    ca_home_buyers: {
      title: 'Home buyers’ amount',
      allowed:
        'Din første bolig, i året du kjøpte den\nÉn sum for boligen, delt av alle som kjøpte den',
    },
    ca_workers_benefit: {
      title: 'Workers benefit',
      allowed: 'Lavere lønn eller overskudd, fra 19 år\nUtbetales selv om du ikke skylder skatt',
    },
    ca_rrsp: {
      title: 'RRSP',
      allowed:
        'Din egen eller en RRSP for ektefelle\nInnbetalinger de første 60 dagene av neste år teller også',
      not_allowed: 'TFSA-innskudd\nAvdrag på Home Buyers’ Plan',
    },
    ca_fhsa: {
      title: 'Sparekonto for første bolig (FHSA)',
      allowed: 'Innbetalinger til din egen FHSA innen 31. desember',
      not_allowed: 'Overføringer fra en RRSP',
    },
    ca_child_care: {
      title: 'Barnepass',
      allowed:
        'Barnehage, barnevakt eller dagleir slik at du kan jobbe\nKreves av partneren som tjener minst',
      not_allowed:
        'Skoleavgifter og idrettskurs\nEn slektning under 18 år som omsorgsperson\nPass av et barn på 17',
    },
    ca_union: {
      title: 'Fagforening og faglige kontingenter',
      allowed: 'Årlig kontingent, i rute 44 på T4 eller på en kvittering',
      not_allowed: 'Innmeldingsavgifter og lisenser',
    },
    ca_home_office: {
      title: 'Hjemmekontor',
      allowed:
        'Jobbandelen av husleie, strøm, varme og internett\nArbeidsgiveren din har signert en T2200',
      not_allowed: 'Boliglånsrenter\nMøbler',
    },
    ca_moving: {
      title: 'Flytting for jobb',
      allowed: 'En ny bolig minst 40 km nærmere en ny jobb eller heltidsstudier',
      not_allowed: 'Det arbeidsgiveren betalte tilbake',
    },
    ca_investment_costs: {
      title: 'Investeringskostnader',
      allowed: 'Renter på penger lånt for å tjene inntekt\nGebyrer på skattepliktige kontoer',
      not_allowed:
        'Gebyrer på RRSP, FHSA eller TFSA\nHandelsprovisjoner\nEt lån til noe som bare kan gi kapitalgevinst',
    },
    ca_medical: {
      title: 'Legeutgifter',
      allowed:
        'Tannlege, resepter, briller og private helsepremier\nHvilke som helst 12 måneder som slutter i året',
      not_allowed: 'Treningssenter og vitaminer\nDet en ordning betalte tilbake',
    },
    ca_training: {
      title: 'Canada training credit',
      allowed:
        'Halvparten av kursavgiftene dine, opptil grensen på notice of assessment\nFør også inn avgiftene under Studieavgifter',
      not_allowed: 'Alle under 26 år eller over 65 år',
    },
    ca_tuition: {
      title: 'Studieavgifter',
      allowed: 'Avgifter på T2202, eller på en attest fra utlandet',
      not_allowed: 'Bøker og bolig\nDet arbeidsgiveren din betalte',
    },
    ca_student_loan: {
      title: 'Renter på studielån',
      allowed: 'Renter på et statlig studielån',
      not_allowed: 'Banklån og kredittlinjer\nAvdrag på selve lånet',
    },
    ca_accessibility: {
      title: 'Tilgjengelighet i hjemmet',
      allowed: 'Ramper, håndtak og dusjer uten kant',
      not_allowed: 'Reparasjoner og apparater\nKostnader du også krever som legeutgifter',
    },
    ca_dividends: {
      title: 'Skattefradrag for utbytte',
      allowed:
        'Det føderale skattefradraget på T5 (rute 12 og 26)\nProvinsen din gir også et, ikke regnet med her',
      not_allowed: 'Utenlandsk utbytte',
    },
    ca_educator: {
      title: 'Skolemateriell',
      allowed:
        'Materiell en lærer eller barnehagepedagog har betalt for\nEn datamaskin eller skriver som skolen ikke stilte med',
      not_allowed: 'Møbler\nDet skolen betalte tilbake',
    },
    ca_support_worker: {
      title: 'Skattefradrag for hjelpepleiere',
      allowed: 'Lønn arbeidsgiveren din har bekreftet som arbeid som hjelpepleier',
      not_allowed: 'Lønn for andre jobber',
    },
    ca_donations: {
      title: 'Gaver',
      allowed: 'Registrerte veldedige organisasjoner, med offisiell kvittering',
      not_allowed: 'Gaver til personer\nLoddbilletter',
    },
    ca_political: {
      title: 'Politiske gaver',
      allowed: 'Føderale partier og kandidater, med offisiell kvittering',
      not_allowed: 'Provinspartier, som har et eget skattefradrag',
    },
    de_work_lump: {
      title: 'Fast arbeidstakerfradrag',
      allowed: 'Alle med lønn, minus jobbkostnadene du krever',
    },
    de_special_lump: {
      title: 'Fast fradrag for særutgifter',
      allowed: 'Alle uten gaver, barnepass eller lignende kostnader',
    },
    de_single_parent: {
      title: 'Fradrag for enslig forelder',
      allowed: 'Ingen annen voksen hjemme\nMer for hvert ekstra barn',
    },
    de_disability: {
      title: 'Fast fradrag for funksjonshemming',
      allowed: 'Etter graden på vedtaket ditt, i stedet for faktiske pleiekostnader',
    },
    de_carer: {
      title: 'Fast fradrag for omsorg',
      allowed: 'Ulønnet omsorg hjemme, etter pleiegrad',
    },
    de_students: {
      title: 'Barn under utdanning',
      allowed: 'Et voksent barn under utdanning som bor borte fra hjemmet',
    },
    de_children: {
      title: 'Barnefradrag',
      allowed: 'Regnes med når de sparer mer enn barnetrygden, som da regnes av',
    },
    de_commute: {
      title: 'Arbeidsvei',
      allowed:
        'Én vei til jobben, for hver hele kilometer og kontordag\nMed egen bil uten grense; med tog, buss eller sykkel opptil €4 500, eller billettene hvis de koster mer',
      not_allowed: 'Veien tilbake\nDager hjemme',
    },
    de_home_office: {
      title: 'Hjemmekontor',
      allowed: 'Dager du for det meste jobbet hjemme, på en liste',
      not_allowed: 'Dager du også var på kontoret, med mindre du ikke har noen pult der',
    },
    de_work_costs: {
      title: 'Jobbutstyr og kurs',
      allowed: 'Bærbar PC, kurs, jobbsøknader og jobbreiser',
      not_allowed: 'Hverdagsklær\nDet arbeidsgiveren betalte tilbake',
    },
    de_second_home: {
      title: 'Andrebolig for jobb',
      allowed: 'Husleie og avgifter, opptil €1 000 i måneden\nÉn hjemreise i uken',
      not_allowed: 'En hovedbolig hos foreldrene dine der du ikke deler kostnader',
    },
    de_union: {
      title: 'Fagforeningskontingent',
      allowed: 'Kontingent til en fagforening, i tillegg til det faste fradraget',
      not_allowed: 'Faglige foreninger: de er jobbkostnader',
    },
    de_pension: {
      title: 'Trygdeavgift til pensjon',
      allowed: 'Din egen andel, linje 23 på attesten din',
      not_allowed: 'Arbeidsgiverens andel',
    },
    de_basisrente: {
      title: 'Basisrente (Rürup)',
      allowed: 'Dine innbetalinger til en godkjent basispensjon',
      not_allowed: 'Vanlige private pensjonsordninger',
    },
    de_health: {
      title: 'Helseforsikring',
      allowed: 'Lovfestet dekning, linje 25\nPrivat grunndekning, minus arbeidsgiverens andel',
      not_allowed: 'Tillegg som enkeltrom',
    },
    de_care: {
      title: 'Pleieforsikring',
      allowed: 'Din egen andel, linje 26 på attesten din',
      not_allowed: 'Arbeidsgiverens andel',
    },
    de_insurance: {
      title: 'Annen forsikring',
      allowed:
        'Arbeidsledighetsforsikring (linje 27)\nAnsvars-, ulykkes-, uføre- og risikolivsdekning',
      not_allowed: 'Innbo-, rettshjelps- og kaskodekning',
    },
    de_church_tax: {
      title: 'Betalt kirkeskatt',
      allowed: 'Det du betalte i året, minus refusjoner',
      not_allowed: 'Kirkeskatt på investeringer skattlagt med fast sats',
    },
    de_childcare: {
      title: 'Barnepass',
      allowed: 'Barnehage, dagmamma eller skolefritidsordning, betalt med overføring',
      not_allowed: 'Måltider, kurs og idrett\nKontanter',
    },
    de_school: {
      title: 'Skoleavgifter',
      allowed: 'En godkjent privatskole i EU eller EØS',
      not_allowed: 'Internat og måltider\nUniversiteter',
    },
    de_first_training: {
      title: 'Første grad eller utdanning',
      allowed: 'Avgifter, materiell og reiser for din første utdanning',
      not_allowed: 'Senere utdanning: det er en jobbkostnad',
    },
    de_medical: {
      title: 'Legeutgifter',
      allowed:
        'Tannlege, foreskrevet medisin, briller og pleiehjem\nEt fast beløp på €900 for reiser med en grad på 80, eller 70 med merket G; €4 500 med aG, H, Bl eller TBl',
      not_allowed: 'Det forsikringen din betalte\nDiettmat og skilsmissekostnader',
    },
    de_support: {
      title: 'Underhold til slektninger',
      allowed: 'Bankoverføringer til foreldre eller et voksent barn i nød',
      not_allowed: 'Et barn du får barnetrygd for\nDen delen av deres egen inntekt over €624',
    },
    de_household: {
      title: 'Hjelp hjemme',
      allowed: 'Renholder, gartner eller omsorgsperson, betalt med overføring',
      not_allowed: 'Materialer\nKontanter\nFor en hjelp på minijobb, mer enn €2 550 i året',
    },
    de_craftsmen: {
      title: 'Håndverkere',
      allowed: 'Arbeid og reise for arbeid på boligen din',
      not_allowed: 'Materialer og nybygg\nArbeid med offentlig tilskudd',
    },
    de_energy: {
      title: 'Energioppussing',
      allowed:
        'Hele kostnaden for isolasjon, vinduer eller oppvarming: før den inn igjen i hvert av de tre årene, seks syvendedeler av den i det tredje, høyst €171 428\nDitt eget hjem, over 10 år gammelt',
      not_allowed: 'En bolig du leier ut\nArbeid med offentlig tilskudd',
    },
    de_energy_2027: {
      title: 'Energioppussing',
      allowed:
        'Hele kostnaden for isolasjon, vinduer eller oppvarming: før den inn igjen i hvert av de tre årene\nDitt eget hjem, over 10 år gammelt',
      not_allowed: 'En bolig du leier ut\nArbeid med offentlig tilskudd',
    },
    de_donations: {
      title: 'Gaver',
      allowed: 'Veldedige organisasjoner, kirker og stiftelser',
      not_allowed: 'Kontingent til idrettsklubber\nLotterilodd',
    },
    de_party: {
      title: 'Gaver til politiske partier',
      allowed: 'Gaver og kontingent til et politisk parti',
      not_allowed: 'Partier som er utestengt fra statlig støtte',
    },
    fr_ten: {
      title: 'Ti prosent for jobbkostnader',
      allowed: 'Alle med lønn, hver for seg',
    },
    fr_pension_ten: {
      title: 'Ti prosent på pensjoner',
      allowed: 'Pensjoner og underholdsbidrag du har mottatt',
    },
    fr_elder: {
      title: 'Over 65 år eller funksjonshemmet',
      allowed: 'Hver av dere, med beskjeden inntekt',
    },
    fr_family: {
      title: 'Familiekvotient',
      allowed:
        'En halv andel for hvert av de to første barna, deretter en hel\nMer for funksjonshemming, eller når du oppdrar barn alene',
    },
    fr_rebate: {
      title: 'Rabatt ved lav skatt',
      allowed: 'Alle med lav skatt (décote)',
    },
    fr_real_costs: {
      title: 'Faktiske jobbkostnader',
      allowed:
        'Pendling, etter den offisielle satsen\nMåltider borte fra hjemmet, arbeidsklær og kurs',
      not_allowed: 'Mer enn 40 km hver vei uten grunn\nDet arbeidsgiveren betalte tilbake',
    },
    fr_home_help: {
      title: 'Hjelp hjemme',
      allowed: 'Rengjøring, leksehjelp eller barnepass i hjemmet ditt',
      not_allowed:
        'Kontanter\nEt fradrag som allerede er trukket fra regningen\nMer enn €5 000 til hagearbeid, €3 000 til IT-hjelp eller €500 til små reparasjoner',
    },
    fr_childcare: {
      title: 'Barnepass utenfor hjemmet',
      allowed: 'Barnehage, registrert dagmamma eller skolefritidsordning',
      not_allowed: 'Måltider\nBarn som er 6 år eller eldre per 1. januar',
    },
    fr_plan: {
      title: 'Pensjonssparing (PER)',
      allowed: 'Dine egne frivillige innbetalinger',
      not_allowed: 'Innbetalinger fra 70 års alder\nInnbetalinger du valgte å ikke trekke fra',
    },
    fr_maintenance: {
      title: 'Underholdsbidrag',
      allowed:
        'Et barn som bor hos den andre forelderen\nEn forelder i nød, eller en tidligere ektefelle etter dom',
      not_allowed: 'Delt omsorg\nKostnader til samvær',
    },
    fr_adult_child: {
      title: 'Underhold til voksne barn',
      allowed: 'Husleie, mat og overføringer til et barn i nød',
      not_allowed: 'Et barn i din egen skattemelding',
    },
    fr_union: {
      title: 'Fagforeningskontingent',
      allowed:
        'Fagforeninger for ansatte og pensjonister, opptil 1 % av medlemmets egen lønn eller pensjon',
      not_allowed: 'Kontingent du allerede teller med under faktiske arbeidskostnader',
    },
    fr_sme: {
      title: 'Aksjer i små selskaper',
      allowed: 'Nye aksjer i et ikke-børsnotert selskap, kjøpt med kontanter',
      not_allowed: 'Børsnoterte aksjer\nAksjer solgt igjen innen fem år',
    },
    fr_gifts_aid: {
      title: 'Gaver til hjelpeorganisasjoner',
      allowed:
        'Gratis måltider, omsorg eller bolig til folk i nød\nHjelp til ofre for vold i hjemmet',
      not_allowed: 'Gaver du får noe for',
    },
    fr_gifts: {
      title: 'Andre gaver',
      allowed: 'Forskning, kunst, idrett, religion og andre veldedige organisasjoner',
      not_allowed: 'Kjøp og loddbilletter',
    },
    fr_party: {
      title: 'Politiske partier',
      allowed: 'Medlemskontingent og gaver med kort eller overføring',
      not_allowed: 'Kontanter',
    },
    fr_care_home: {
      title: 'Pleiehjem',
      allowed: 'Opphold og pleie for noen i din skattemelding',
      not_allowed: 'Medisinsk behandling\nEn forelders regning: det er underhold',
    },
    nl_general: {
      title: 'Generelt skattefradrag',
      allowed: 'Alle, mindre når inntekten vokser',
    },
    nl_labour: {
      title: 'Skattefradrag for arbeid',
      allowed: 'Alle med lønn eller overskudd',
    },
    nl_parent: {
      title: 'Skattefradrag for yrkesaktive foreldre',
      allowed: 'Et barn under 12 år hjemme\nBare partneren som tjener minst',
    },
    nl_elderly: {
      title: 'Skattefradrag for eldre',
      allowed: 'Pensjonsalder for folketrygd, mindre ved høyere inntekt',
    },
    nl_elderly_single: {
      title: 'Skattefradrag for enslige eldre',
      allowed: 'Alle med folketrygd som enslig',
    },
    nl_self_employed: {
      title: 'Fradrag for selvstendige',
      allowed: '1 225 timer eller mer i virksomheten din\nMer for en starter',
    },
    nl_small_business: {
      title: 'Fritak for småbedrifter',
      allowed: 'En del av alt virksomhetsoverskudd',
    },
    nl_mortgage: {
      title: 'Boliglånsrenter',
      allowed:
        'Renter på lånet til boligen du bor i, i høyst 30 år\nLån siden 2013 bare hvis du betaler dem ned måned for måned\nNotar, taksering og rådgivning for lånet',
      not_allowed: 'Avdrag på selve lånet\nMegler- og oppussingsregninger',
    },
    nl_commute: {
      title: 'Kollektivtransport til jobb',
      allowed:
        'Beløpet i reisetabellen for avstanden og dagene dine, minus det arbeidsgiveren betalte',
      not_allowed: 'Bil eller sykkel\nMindre enn 10 km hver vei',
    },
    nl_annuity: {
      title: 'Privat pensjon (lijfrente)',
      allowed: 'Innbetalinger til en livrentekonto eller -polise, innenfor sparerommet ditt',
      not_allowed: 'Pensjonsinnskudd via arbeidsgiveren\nVanlig sparing',
    },
    nl_disability: {
      title: 'Uføreforsikring',
      allowed: 'Privat dekning som utbetaler en jevn inntekt',
      not_allowed: 'Dekning som utbetaler ett engangsbeløp\nPremier via arbeidsgiveren',
    },
    nl_medical: {
      title: 'Leger og tannleger',
      allowed: 'Behandling helseforsikringen din ikke dekker',
      not_allowed:
        'Helseforsikringspremier og egenandelen (eigen risico)\nDet som kunne vært betalt tilbake',
    },
    nl_medicine: {
      title: 'Medisin, hjelpemidler og transport',
      allowed:
        'Reseptbelagte legemidler, høreapparater og turer til lege\nDet faste beløpet for et kosthold på resept\nHjemmehjelp på grunn av sykdom, med faktura; over omtrent €40 000 i inntekt bare det som overstiger 1 til 3 % av den inntekten',
      not_allowed: 'Briller, rullestoler og elektriske scootere\nHelseforsikringspremier',
    },
    nl_gifts: {
      title: 'Enkeltgaver',
      allowed:
        'Overføringer til en veldedig organisasjon med ANBI-status\nEn gave til en kulturell ANBI teller 1,25 ganger: før den inn slik, høyst €1 250 ekstra',
      not_allowed: 'Kontanter og lotterilodd',
    },
    nl_gifts_periodic: {
      title: 'Gaver ved avtale',
      allowed:
        'Samme beløp hvert år i minst fem år, etter skriftlig avtale med en ANBI eller en forening med 25 medlemmer eller flere',
      not_allowed: 'Gaver fra før du signerte',
    },
    nl_alimony: {
      title: 'Underholdsbidrag til partner',
      allowed: 'Betalinger til en tidligere ektefelle',
      not_allowed: 'Barnebidrag\nAdvokatsalær',
    },
    nl_weekend_care: {
      title: 'Omsorg hjemme for en funksjonshemmet slektning',
      allowed:
        'Dager et barn, en bror, en søster eller noen du er verge for, på 21 år eller eldre, kommer hjem fra en institusjon\nHenting og bringing med bil, €0,25 per km',
      not_allowed: 'Kostnader som ble betalt tilbake',
    },
    es_savings: {
      title: 'Renter, utbytte og gevinster',
      allowed: 'Skattlagt etter en egen skala',
      not_allowed: 'Tap du ikke har regnet av',
    },
    es_flat_costs: {
      title: 'Faste jobbkostnader',
      allowed: 'Alle med lønn\nMer med funksjonshemming',
    },
    es_work_cut: {
      title: 'Nedsettelse for lavere lønn',
      allowed: 'Lavere lønn, uten mye annen inntekt',
    },
    es_joint: {
      title: 'Felles skattemelding',
      allowed: 'Et par, eller en enslig forelder med barn',
    },
    es_minimum: {
      title: 'Personlig og familiemessig minimum',
      allowed: 'Du, barna dine og foreldre hjemme\nMer fra 65 år, eller med funksjonshemming',
    },
    es_low_wage: {
      title: 'Skattefradrag for lav lønn',
      allowed: 'Lønn rundt minstelønnen',
    },
    es_maternity: {
      title: 'Skattefradrag for mødre',
      allowed: 'Hvert barn under 3 år\nUtbetales selv om du ikke skylder skatt',
    },
    es_large_family: {
      title: 'Skattefradrag for barnerike familier',
      allowed:
        'Familier med den offisielle tittelen, mens du jobber eller får en ytelse\nHalvparten hver når begge foreldre krever det\nUtbetales selv om du ikke skylder skatt',
    },
    es_social: {
      title: 'Trygdeavgift',
      allowed: 'Dine egne innskudd, på attesten din',
      not_allowed: 'Arbeidsgiverens innskudd',
    },
    es_union: {
      title: 'Fagforeningskontingent',
      allowed: 'Medlemskap i en fagforening',
      not_allowed: 'Kontingent til et politisk parti',
    },
    es_college: {
      title: 'Avgifter til faglige sammenslutninger',
      allowed: 'Avgifter jobben din krever at du betaler',
      not_allowed: 'Frivillige foreninger og kurs',
    },
    es_legal: {
      title: 'Advokatkostnader mot arbeidsgiveren',
      allowed: 'En advokat for en oppsigelse eller et lønnskrav',
      not_allowed: 'Skilsmisse og andre private saker',
    },
    es_pension: {
      title: 'Pensjonsordning',
      allowed: 'Dine egne innbetalinger til en pensjonsordning eller PPA',
      not_allowed: 'Vanlig liv- eller spareforsikring',
    },
    es_company_plan: {
      title: 'Bedriftspensjon',
      allowed:
        'Din egen andel i en bedriftsordning, og arbeidsgiverens del når lønnen din inkluderer den',
      not_allowed: 'Mer enn din egen andel',
    },
    es_maintenance: {
      title: 'Underhold til tidligere ektefelle',
      allowed: 'Betalinger en domstol har fastsatt',
      not_allowed: 'Barnebidrag\nFrivillige betalinger',
    },
    es_rent: {
      title: 'Husleie',
      allowed: 'Boligen du bor i, etter en kontrakt\nOverføringer som bevis',
      not_allowed: 'En andrebolig eller fritidsbolig\nNår familien din eier en bolig innen 50 km',
    },
    es_insulation: {
      title: 'Isolasjonsarbeid',
      allowed:
        'Arbeid som kutter behovet for oppvarming og kjøling\nEnergiattester fra før og etter',
      not_allowed: 'Kontanter\nKjeler som bruker fossilt brensel',
    },
    es_energy: {
      title: 'Energioppussing',
      allowed: 'Arbeid som kutter energibruken med 30 %, eller når klasse A eller B',
      not_allowed: 'Kontanter\nArbeid som også kreves som isolasjon',
    },
    es_building: {
      title: 'Oppussing av bygning',
      allowed: 'Din andel av energiarbeid på hele bygningen',
      not_allowed: 'Kontanter\nArbeid bare på din egen leilighet',
    },
    es_solar: {
      title: 'Solcellepaneler',
      allowed: 'Paneler på din egen bolig, og batterier montert sammen med dem',
      not_allowed: 'Et anlegg som også kreves som energiarbeid',
    },
    es_solar_building: {
      title: 'Felles solcellepaneler',
      allowed: 'Din andel av panelene bygningen din har satt opp for boligene sine',
      not_allowed: 'Et anlegg som også kreves som energiarbeid',
    },
    es_electric_car: {
      title: 'Elbil',
      allowed:
        'En ny elbil eller ladbar hybrid til eget bruk, kjøpt eller med en fjerdedel betalt innen utgangen av 2026',
      not_allowed: 'Brukte biler og firmabiler',
    },
    es_charger: {
      title: 'Ladepunkt',
      allowed: 'En lader hjemme, med installatørens faktura',
      not_allowed: 'En lader til en virksomhet',
    },
    es_startup: {
      title: 'Aksjer i en oppstart',
      allowed: 'Nye aksjer i et ungt, ikke-børsnotert selskap',
      not_allowed: 'Børsnoterte aksjer\nEn familieandel over 40 %',
    },
    es_old_mortgage: {
      title: 'Bolig kjøpt før 2013',
      allowed: 'Avdrag, renter og tilhørende forsikring',
      not_allowed: 'En bolig kjøpt fra 2013\nHvis du aldri krevde det før 2013',
    },
    es_donations: {
      title: 'Gaver',
      allowed: 'Veldedige organisasjoner, stiftelser og universiteter',
      not_allowed: 'Gaver eller folkefinansiering til en person',
    },
    es_party: {
      title: 'Partimedlemskap',
      allowed: 'Medlemskontingent til et politisk parti',
      not_allowed: 'Fagforeningskontingent',
    },
    es_regional: {
      title: 'Regionale skattefradrag',
      allowed:
        'Et skattefradrag i regionen din som du kvalifiserer for, som husleie for unge, barnehage, skolebøker eller en fødsel',
      not_allowed: 'Skattefradrag i en annen region',
    },
    es_nursery: {
      title: 'Barnehage',
      allowed: 'Innmelding, oppmøte og måltider ved et autorisert senter',
      not_allowed: 'Det kuponger eller et tilskudd betalte\nMåneder med bare delvis oppmøte',
    },
    it_work: {
      title: 'Skattefradrag for jobb eller pensjon',
      allowed: 'Alle med lønn, pensjon eller virksomhet, mindre når inntekten vokser',
    },
    it_wedge: {
      title: 'Ekstra skattefradrag for ansatte',
      allowed: 'Ansatte med middels inntekt',
    },
    it_spouse: {
      title: 'Ektefelle',
      allowed: 'En ektefelle eller registrert partner med lav inntekt',
    },
    it_children: {
      title: 'Barn fra 21 til 29 år',
      allowed: 'Barn med lav inntekt\nFor yngre barn betaler INPS familietillegget i stedet',
    },
    it_parents: {
      title: 'Foreldre hjemme',
      allowed: 'Foreldre og besteforeldre med lav inntekt som bor hos deg',
    },
    it_tenant: {
      title: 'Skattefradrag for leietakere',
      allowed:
        'En registrert leieavtale på hovedboligen din\nUtbetales selv om du ikke skylder skatt',
    },
    it_medical: {
      title: 'Legeutgifter',
      allowed:
        'Besøk, tester, tannlege og medisin med personnummeret ditt på kvitteringen\nFamilie du forsørger også',
      not_allowed: 'Opphold på pleiehjem\nDet helsefondet på jobben betalte tilbake',
    },
    it_mortgage: {
      title: 'Boliglånsrenter',
      allowed:
        'Renter og lånets notargebyr for hovedboligen din, din andel hvis dere lånte sammen\nEn bolig du flyttet inn i innen ett år etter kjøpet',
      not_allowed: 'En andrebolig\nNotargebyret for kjøpet',
    },
    it_renovation: {
      title: 'Oppussing, hovedbolig',
      allowed:
        'Hele kostnaden for arbeidene: før den inn igjen i hvert av de ti årene\nBetalt med den spesielle overføringen (bonifico parlante)',
      not_allowed: 'Vanlig vedlikehold av din egen leilighet\nKontanter og kort',
    },
    it_renovation_other: {
      title: 'Oppussing, andre boliger',
      allowed: 'Hele kostnaden for arbeidene: før den inn igjen i hvert av de ti årene',
      not_allowed: 'Vanlig vedlikehold av din egen leilighet\nKontanter og kort',
    },
    it_furniture: {
      title: 'Møbler og apparater',
      allowed:
        'Kjøpt til en bolig du pusser opp: før hele kostnaden inn igjen i hvert av de ti årene',
      not_allowed: 'Uten oppussing\nKontanter\nStore hvitevarer kjøpt fra 2027',
    },
    it_furniture_old: {
      title: 'Møbler kjøpt før 2024',
      allowed:
        'Til en bolig du har pusset opp: før hele kostnaden inn igjen i hvert av de ti årene\nOpptil €8 000 i 2023, €10 000 i 2022, €16 000 i 2021 og €10 000 før det',
      not_allowed: 'Uten oppussing\nKontanter',
    },
    it_school: {
      title: 'Skole',
      allowed: 'Avgifter, kantine, turer og skolebuss, fra barnehage til videregående',
      not_allowed: 'Krybbe\nBøker og skrivesaker',
    },
    it_creche: {
      title: 'Krybbe',
      allowed: 'Avgifter for barn under 3 år',
      not_allowed: 'Et år da INPS betaler krybbebonusen',
    },
    it_sport: {
      title: 'Barns idrett',
      allowed: 'Klubb, treningssenter eller basseng for barn fra 5 til 18 år',
      not_allowed: 'Klær og utstyr\nIdrett for voksne',
    },
    it_university: {
      title: 'Universitet',
      allowed:
        'Avgifter ved et statlig universitet\nEt privat, opptil det årlige beløpet for faget',
      not_allowed: 'Husleie og bøker',
    },
    it_student_rent: {
      title: 'Studenthusleie',
      allowed:
        'En leieavtale for en student ved et universitet over 100 km unna, i en annen provins',
      not_allowed: 'Depositum, felleskostnader og meglergebyrer',
    },
    it_transport: {
      title: 'Kollektivkort',
      allowed: 'Måneds- og årskort, for familien også',
      not_allowed: 'Enkeltbilletter',
    },
    it_insurance: {
      title: 'Liv- og ulykkesforsikring',
      allowed: 'Dekning ved død eller varig uførhet',
      not_allowed: 'Bilforsikring\nSparepoliser',
    },
    it_vet: {
      title: 'Veterinær',
      allowed: 'Besøk, operasjoner og medisin til kjæledyrene dine',
      not_allowed: 'Dyremat',
    },
    it_carer: {
      title: 'Omsorgsperson',
      allowed: 'Lønn til noen som tar seg av en person som ikke klarer seg alene, med legeattest',
      not_allowed: 'Barnepass og rengjøring',
    },
    it_donations: {
      title: 'Gaver',
      allowed: 'Registrerte veldedige organisasjoner (ETS), med kort eller overføring',
      not_allowed: 'Kontanter\nSamme gave trukket fra inntekten i stedet',
    },
    it_volunteers: {
      title: 'Frivillige organisasjoner',
      allowed: 'Registrerte frivillige organisasjoner, med kort eller overføring',
      not_allowed: 'Kontanter',
    },
    it_aid: {
      title: 'Katastrofe- og nødhjelp',
      allowed: 'Godkjente organer og offentlige innsamlinger',
      not_allowed: 'Kontanter',
    },
    it_party: {
      title: 'Politiske partier',
      allowed: 'Registrerte partier, med kort eller overføring',
      not_allowed: 'Kontanter\nMedlemskap i en fagforening',
    },
    it_pension_fund: {
      title: 'Pensjonsfond',
      allowed: 'Dine egne og arbeidsgiverens innbetalinger til et pensjonsfond',
      not_allowed: 'Det arbeidsgiveren din allerede trakk fra lønnen',
    },
    it_contributions: {
      title: 'Trygdeavgifter',
      allowed: 'INPS for selvstendige, frivillige innbetalinger og studieår kjøpt tilbake',
      not_allowed: 'INPS som allerede er trukket fra lønnen din',
    },
    it_domestic: {
      title: 'Hushjelp',
      allowed: 'Arbeidsgiverens INPS-andel for en renholder, barnevakt eller omsorgsperson',
      not_allowed: 'Lønnen deres',
    },
    it_church: {
      title: 'Kirkesamfunn',
      allowed: 'Gaver til prestefondene til anerkjente kirkesamfunn',
      not_allowed: 'Kollekt i kontanter',
    },
    pt_specific: {
      title: 'Fast fradrag',
      allowed: 'Alle med lønn eller pensjon, eller innskuddene dine når de er høyere',
    },
    pt_subsistence: {
      title: 'Eksistensminimum',
      allowed: 'Inntekt rundt minstelønnen',
    },
    pt_jovem: {
      title: 'IRS Jovem',
      allowed: 'En del av arbeidsinntekten din, etter hvilket år du er i',
    },
    pt_children: {
      title: 'Barn',
      allowed: 'Hvert barn opptil 25 år, mer for små',
    },
    pt_parents: {
      title: 'Foreldre hjemme',
      allowed: 'Foreldre og besteforeldre på minstepensjon som bor hos deg',
    },
    pt_disability: {
      title: 'Funksjonshemming',
      allowed: 'Du eller familien din, fra 60 %',
    },
    pt_general: {
      title: 'Hverdagsutgifter',
      allowed:
        'Supermarked, strøm, vann, telefon, drivstoff og klær, med NIF-nummeret ditt på fakturaen',
      not_allowed: 'Fakturaer uten NIF-nummeret ditt\nKjøp til en virksomhet',
    },
    pt_health: {
      title: 'Helse',
      allowed: 'Leger, tannleger, apotek og helseforsikring',
      not_allowed: 'Det et forsikringsselskap betalte tilbake\nVarer med 23 % mva uten resept',
    },
    pt_education: {
      title: 'Utdanning',
      allowed: 'Avgifter for barnehage, skole og universitet, skolebøker og skolemåltider',
      not_allowed: 'Skrivesaker og datamaskiner',
    },
    pt_student_rent: {
      title: 'Studenthusleie',
      allowed: 'En student opptil 25 år, over 50 km fra hjemmet, med studentleieavtale',
      not_allowed: 'Husleie du også krever for din egen bolig',
    },
    pt_rent: {
      title: 'Husleie',
      allowed: 'En registrert leieavtale for boligen du bor i',
      not_allowed:
        'En andrebolig\nDelen et tilskudd betaler\nOgså boliglånsrenter: bare den største av de to teller',
    },
    pt_loan: {
      title: 'Boliglånsrenter',
      allowed: 'Et lån til boligen din signert innen utgangen av 2011',
      not_allowed: 'Avdrag på selve lånet\nLån signert siden',
    },
    pt_invoice_vat: {
      title: 'Mva på fakturaer',
      allowed:
        'Beløpet e-Fatura viser for restauranter, verksteder, frisører, treningssentre, veterinærer og kollektivkort',
      not_allowed: 'Selve prisen\nFakturaer uten NIF-nummeret ditt',
    },
    pt_ppr: {
      title: 'Pensjonssparing (PPR)',
      allowed: 'Dine egne innbetalinger til en PPR',
      not_allowed: 'Innbetalinger etter at du har gått av med pensjon',
    },
    pt_care_home: {
      title: 'Pleiehjem',
      allowed: 'Et pleiehjem, dagsenter eller hjemmehjelp for deg eller familie med lav inntekt',
      not_allowed: 'Legeregninger: de er helsekostnader',
    },
    pt_alimony: {
      title: 'Barne- og ektefellebidrag',
      allowed: 'Betalinger en domstol eller en godkjent avtale har fastsatt',
      not_allowed: 'Et barn du også krever fradrag for',
    },
    pt_domestic: {
      title: 'Hushjelp i hjemmet',
      allowed: 'Lønn du melder til trygden',
      not_allowed: 'Lønn som ikke er meldt',
    },
    pt_donations: {
      title: 'Gaver',
      allowed: 'Penger gitt til sosiale og kulturelle organer',
      not_allowed: 'Varer\nOrganer som ikke er nevnt i loven',
    },
    pt_disability_education: {
      title: 'Utdanning med funksjonshemming',
      allowed: 'Skole og rehabilitering for deg eller et barn, fra 60 %',
      not_allowed: 'Det et stipend betalte',
    },
    pt_union: {
      title: 'Fagforeningskontingent',
      allowed: 'Medlemskap i en fagforening',
      not_allowed: 'Avgifter til en yrkesorden',
    },
    pt_order: {
      title: 'Yrkesorden',
      allowed: 'Avgifter yrket ditt krever, når de hever det faste fradraget',
      not_allowed: 'Frivillige foreninger',
    },
    pt_self_social: {
      title: 'Trygdeavgift for virksomheten din',
      allowed: 'Dine egne innskudd, for den delen over en tiendedel av inntektene dine',
      not_allowed: 'Innskudd trukket fra lønnen din',
    },
    id_free: {
      title: 'Skattefritt beløp (PTKP)',
      allowed: 'Deg selv, en ektefelle og opptil tre forsørgede',
    },
    id_job: {
      title: 'Jobbutgift',
      allowed: 'Alle med fast jobb (biaya jabatan)',
    },
    id_pension: {
      title: 'JHT og JP',
      allowed: 'Din egen andel av begge BPJS Ketenagakerjaan-innskuddene, på BPA1',
      not_allowed: 'BPJS Kesehatan\nArbeidsgiverens andel',
    },
    id_own_pension: {
      title: 'Pensjon betalt selv',
      allowed: 'Innbetalinger knyttet til lønnen din til et lisensiert pensjonsfond (DPLK)',
      not_allowed: 'Livsforsikring\nDet BPA1 allerede viser',
    },
    id_zakat: {
      title: 'Zakat',
      allowed:
        'Zakat på inntekt eller formue via BAZNAS eller en oppført LAZ, med kvittering\nIkke mer enn religionen din krever',
      not_allowed: 'Infak og sedekah\nZakat gitt rett til personer, eller allerede på BPA1',
    },
    id_religious: {
      title: 'Obligatoriske religiøse gaver',
      allowed:
        'Kristne, katolske, buddhistiske, hinduistiske eller Khonghucu-organer på DJPs liste',
      not_allowed: 'Frivillige gaver\nOrganer som ikke står på listen',
    },
    ph_pera: {
      title: 'PERA',
      allowed: 'Innskudd på PERA-attesten (skjema 2337) som du bruker i år',
      not_allowed: 'Pag-IBIG MP2\nOrdinære fond og forsikring',
    },
    ph_bonus: {
      title: '13. månedslønn og bonuser',
      allowed: '13. månedslønn, bonuser og andre goder, opptil den skattefrie grensen',
      not_allowed: 'Din vanlige lønn',
    },
    ph_contributions: {
      title: 'SSS, PhilHealth og Pag-IBIG',
      allowed: 'Dine egne obligatoriske innskudd, eller GSIS i staten',
      not_allowed: 'MP2 og annen frivillig sparing\nArbeidsgiverens andel',
    },
    ph_union: {
      title: 'Fagforeningskontingent',
      allowed: 'Kontingent trukket fra lønnen din',
      not_allowed: 'Avgifter til faglige organer',
    },
    ph_small_benefits: {
      title: 'Små goder',
      allowed: 'Ris, uniform, helse og lignende goder innenfor BIRs grenser (de minimis)',
      not_allowed: 'Det som er over disse grensene',
    },
    ph_donations: {
      title: 'Gaver',
      allowed: 'Godkjente veldedige organisasjoner, kirker og skoler, fra en virksomhet',
      not_allowed: 'Gaver til personer\nGrupper uten godkjenning',
    },
    ph_standard: {
      title: 'Standardfradrag',
      allowed: 'En fast andel av omsetningen din, uten kvitteringer',
    },
    ph_flat_free: {
      title: 'Skattefri omsetning',
      allowed: 'Alle på 8 %-satsen uten lønn',
    },
    pl_costs: {
      title: 'Kostnader for ansatte',
      allowed: 'Alle med jobb\nMer når du bor i en annen by',
    },
    pl_free_pay: {
      title: 'Skattefri lønn',
      allowed:
        'Lønn fra en jobb eller en oppdragskontrakt, opptil den årlige grensen\nOgså overskudd fra en virksomhet, men ikke under 26 år',
    },
    pl_child_relief: {
      title: 'Fradrag for barn',
      allowed:
        'Hvert barn, mer fra det tredje\nDen ubrukte delen utbetales, opptil innskuddene dine',
    },
    pl_social: {
      title: 'Trygdeavgifter',
      allowed: 'Din egen andel, på PIT-11',
      not_allowed: 'Arbeidsgiverens andel\nHelseinnskuddet på 9 %',
    },
    pl_own_social: {
      title: 'Trygd for virksomheten din',
      allowed: 'ZUS-innskudd for deg selv',
      not_allowed: 'Innskudd for de ansatte dine: de er kostnader',
    },
    pl_own_health: {
      title: 'Helseinnskudd',
      allowed: 'Helsedelen av dine egne ZUS-innbetalinger',
      not_allowed: 'Privat helsedekning',
    },
    pl_author: {
      title: 'Opphavsrettskostnader',
      allowed:
        'Femti prosent kostnader på PIT-11, for kreativt arbeid\nÉn grense sammen med skattefri lønn',
      not_allowed: 'Arbeid uten overdragelse av opphavsrett',
    },
    pl_tickets: {
      title: 'Periodekort',
      allowed:
        'Navngitte buss-, tog- eller bykort til jobb, når de koster mer enn det faste beløpet',
      not_allowed: 'Drivstoff og enkeltbilletter',
    },
    pl_union: {
      title: 'Fagforeningskontingent',
      allowed: 'Kontingent til en fagforening, betalt direkte eller fra lønnen din',
      not_allowed: 'Kontingent til andre organer',
    },
    pl_ikze: {
      title: 'IKZE',
      allowed: 'Dine egne innbetalinger til en IKZE-pensjonskonto',
      not_allowed: 'IKE og PPK',
    },
    pl_internet: {
      title: 'Internett',
      allowed: 'Internett hjemme eller på mobil på en regning\nI to år på rad, én gang i livet',
      not_allowed: 'Ruteren og installasjonen',
    },
    pl_thermo: {
      title: 'Energiarbeid i boligen',
      allowed:
        'Isolasjon, vinduer, varmepumpe eller solcellepaneler på et hus du eier\n53 000 zł per person til sammen, ikke hvert år',
      not_allowed: 'Gasskjeler og klimaanlegg\nDet et tilskudd betalte',
    },
    pl_rehab: {
      title: 'Kostnader ved funksjonshemming',
      allowed:
        'Terapi, rehabiliteringsopphold og medisinsk utstyr\nBilbruk, ledsager, servicehund og inkontinensprodukter: opptil 2 280 zł for hver',
      not_allowed: 'Husholdningsapparater\nKostnader betalt tilbake',
    },
    pl_medicines: {
      title: 'Medisin ved funksjonshemming',
      allowed: 'Medisin en spesialist anbefaler: før inn det hver måned kostet over 100 zł',
      not_allowed: 'Medisin uten spesialistråd',
    },
    pl_mortgage: {
      title: 'Renter på et gammelt boliglån',
      allowed: 'Et lån tatt opp fra 2002 til 2006',
      not_allowed:
        'Lån fra 2007 og senere\nAvdrag på selve lånet\nDen delen av et lån som er over grensen for året boligen din ble ferdig',
    },
    pl_donations: {
      title: 'Gaver',
      allowed:
        'Overføringer til veldedige organisasjoner og menigheter\nGitt blod: 130 zł per liter, 260 zł fra 2027',
      not_allowed: 'Kontanter og gaver til personer',
    },
    pl_church_care: {
      title: 'Kirkens veldedige arbeid',
      allowed: 'Gaver til omsorgsarbeidet til en kirke, med en rapport om bruken',
      not_allowed: 'Gaver til gudstjeneste',
    },
    se_capital: {
      title: 'Renter, utbytte og gevinster',
      allowed: 'Bankrenter, utbytte og gevinster ved salg',
      not_allowed: 'En ISK-konto: bare dens årlige standardinntekt teller',
    },
    se_basic: {
      title: 'Grunnavdrag',
      allowed: 'Alle med inntekt\nMer for eldre',
    },
    se_job: {
      title: 'Skattefradrag for arbeid',
      allowed: 'Lønn eller overskudd fra arbeid',
    },
    se_pension_fee: {
      title: 'Skattefradrag for pensjonsavgift',
      allowed: 'Hele pensjonsavgiften du betaler',
    },
    se_earned: {
      title: 'Skattefradrag for arbeidsinntekt',
      allowed: 'Inntekt over et lite årlig beløp',
    },
    se_region: {
      title: 'Regional nedsettelse',
      allowed: 'Nordlige kommuner og kommuner i innlandet',
    },
    se_travel: {
      title: 'Reise til jobb',
      allowed: 'Periodekort, eller din egen bil når den sparer to timer om dagen',
      not_allowed: 'Dager hjemme\nParkering',
    },
    se_work_costs: {
      title: 'Andre jobbkostnader',
      allowed: 'Verktøy, verneklær og lisenser jobben din krever',
      not_allowed:
        'Vanlige klær, et skrivebord eller en telefon\nDet arbeidsgiveren stiller til rådighet',
    },
    se_away: {
      title: 'Arbeid borte fra hjemmet',
      allowed:
        'Husleie på en arbeidsplass over 50 km unna, og måltider den første måneden\nÉn hjemreise i uken',
      not_allowed: 'Besøk av familien din',
    },
    se_business_trips: {
      title: 'Tjenestereiser',
      allowed: 'Din egen bil, og overnattinger borte',
      not_allowed: 'Reiser arbeidsgiveren betalte for',
    },
    se_pension: {
      title: 'Pensjonssparing',
      allowed: 'Din egen pensjonspolise eller IPS-konto',
      not_allowed:
        'Sparing i en ISK\nMer enn en andel av virksomhetens overskudd, når en arbeidsgiver betaler inn på en pensjon for deg',
    },
    se_support: {
      title: 'Underhold til tidligere ektefelle',
      allowed: 'Regelmessig underhold som er avtalt eller fastsatt av en domstol',
      not_allowed: 'Barnebidrag',
    },
    se_interest: {
      title: 'Renter på lån',
      allowed: 'Et boliglån, et billån med sikkerhet eller et lån på børsnoterte aksjer',
      not_allowed: 'Lån uten sikkerhet\nStudielån',
    },
    se_unemployment: {
      title: 'A-kasse',
      allowed: 'Avgiften til a-kassen din',
      not_allowed: 'Fagforeningskontingent og inntektsforsikring',
    },
    se_gifts: {
      title: 'Gaver',
      allowed:
        'Penger til en veldedig organisasjon Skatteverket godkjenner, minst 200 kr hver gang og 2 000 kr i løpet av året',
      not_allowed: 'Varer\nOrganer som ikke er godkjent',
    },
    se_rut: {
      title: 'Husholdningstjenester (RUT)',
      allowed: 'Arbeid til rengjøring, hagearbeid, flytting og barnepass',
      not_allowed: 'Materialer og reise\nKontanter',
    },
    se_rot: {
      title: 'Boligreparasjoner (ROT)',
      allowed: 'Arbeid til reparasjoner og påbygg på en bolig du eier',
      not_allowed: 'Materialer\nEn bolig du leier',
    },
    se_solar: {
      title: 'Solcellepaneler',
      allowed: 'Arbeid og materialer til paneler på en bolig du eier',
      not_allowed: 'Et nytt sikringsskap',
    },
    se_charger: {
      title: 'Batteri og ladepunkt',
      allowed: 'Arbeid og materialer til et batteri med solcellepaneler, eller en billader',
      not_allowed: 'Et batteri uten solcellepaneler',
    },
    no_savings: {
      title: 'Mottatte renter',
      allowed: 'Renter på bankinnskudd, forhåndsutfylt i skattemeldingen din',
      not_allowed: 'Renter du har betalt',
    },
    no_dividends: {
      title: 'Utbytte og aksjegevinst',
      allowed: 'Utbytte og gevinst, minus tap og skjermingsfradrag',
      not_allowed: 'Midler på en aksjesparekonto som du ikke har tatt ut',
    },
    no_allowance: {
      title: 'Personfradrag',
      allowed: 'Alle som bor i Norge',
    },
    no_flat: {
      title: 'Minstefradrag',
      allowed: 'En andel av lønn eller pensjon, i stedet for faktiske kostnader ved arbeid',
    },
    no_north: {
      title: 'Særfradrag Finnmark/Nord-Troms',
      allowed: 'Finnmark og Nord-Troms, også med lavere sats',
    },
    no_young: {
      title: 'Arbeidsfradrag for unge',
      allowed: 'Unge som er trukket ut til forsøket, mindre ved høyere lønn',
    },
    no_pension: {
      title: 'Skattefradrag for pensjon',
      allowed: 'Alderspensjon fra folketrygden, mindre når den vokser',
    },
    no_interest: {
      title: 'Gjeldsrenter',
      allowed: 'Boliglån, studielån, billån og forbrukslån, og din andel av et borettslags lån',
      not_allowed: 'Avdrag på selve lånet\nInkassogebyrer',
    },
    no_childcare: {
      title: 'Fradrag for pass og stell av barn',
      allowed: 'Barnehage, skolefritidsordning eller dagmamma',
      not_allowed: 'Måltider\nIdretts- og feriecamper',
    },
    no_ips: {
      title: 'Pensjonssparing (IPS)',
      allowed: 'Dine egne innbetalinger til en IPS-konto innen 31. desember',
      not_allowed: 'Vanlige fonds- og aksjekontoer',
    },
    no_donations: {
      title: 'Gave til frivillige organisasjoner',
      allowed: 'Penger til en godkjent organisasjon, minst 500 kr til én av dem i året',
      not_allowed: 'Varer\nGaver organisasjonen ikke har rapportert',
    },
    no_work_costs: {
      title: 'Faktiske kostnader ved arbeid',
      allowed:
        'Verktøy, arbeidsklær, hjemmekontor eller flytting for en jobb, når de overstiger minstefradraget',
      not_allowed: 'Studier til en ny grad\nPendling, som har sin egen rad',
    },
    no_union: {
      title: 'Fagforeningskontingent',
      allowed: 'Kontingent til en fagforening med tariffavtale',
      not_allowed: 'En ekstra grense for en fagforening til',
    },
    no_travel: {
      title: 'Arbeids- og pendlerreiser',
      allowed:
        'Korteste vei med alle transportmidler\nBom og ferge over 3 300 kr i året, når en bil sparer to timer om dagen',
      not_allowed: 'Parkering\nMindre enn 2,5 km hver vei',
    },
    no_lodging: {
      title: 'Merkostnader ved overnatting',
      allowed:
        'Husleie og strøm der du overnatter for jobb\nMåltider, bare når du ikke har kokemuligheter',
      not_allowed: 'Det arbeidsgiveren dekker\nMer enn 24 måneder på ett sted',
    },
    no_work_pension: {
      title: 'Premie til pensjonsordning',
      allowed: 'Din egen del, trukket fra lønnen',
      not_allowed: 'Det arbeidsgiveren betaler',
    },
    no_bsu: {
      title: 'Boligsparing for ungdom (BSU)',
      allowed:
        'Innskudd innen 31. desember, til og med året du fyller 33, opptil 300 000 kr til sammen',
      not_allowed: 'Et år du eier en bolig\nRenter kontoen har tjent',
    },
    dk_savings: {
      title: 'Mottatte renter',
      allowed: 'Renter fra banker og lån du har gitt',
      not_allowed: 'Utbytte, som har en egen rad',
    },
    dk_dividends: {
      title: 'Utbytte og aksjegevinst',
      allowed: 'Utbytte og gevinster på aksjer',
      not_allowed: 'En aktiesparekonto, som har en egen skatt',
    },
    dk_personal: {
      title: 'Personfradrag',
      allowed:
        'Alle; det du ikke bruker går til ektefellen din\nDet ektefellen din ikke bruker, teller ikke med her',
    },
    dk_employment: {
      title: 'Beskæftigelsesfradrag',
      allowed: 'Alle med arbeid, beregnet ut fra lønn og pensjon',
    },
    dk_job: {
      title: 'Jobfradrag',
      allowed: 'Alle med arbeid over et årlig beløp',
    },
    dk_single_parent: {
      title: 'Fradrag for enlig forsørger',
      allowed: 'Enlige forsørgere med arbeid',
    },
    dk_senior: {
      title: 'Seniorfradrag',
      allowed: 'Personer med arbeid de siste årene før pensjonsalder',
    },
    dk_pension_extra: {
      title: 'Ekstra pensjonsfradrag',
      allowed: 'En andel av det du og jobben din betaler inn på pensjon',
    },
    dk_commute_extra: {
      title: 'Ekstra pendlerfradrag',
      allowed: 'Lavere inntekter, i tillegg til pendlerfradraget',
    },
    dk_interest_relief: {
      title: 'Rentefradrag',
      allowed: 'Nettorenter du betaler, opptil en årlig grense',
    },
    dk_green: {
      title: 'Grøn check',
      allowed: 'Barn, opptil to, og pensjonister, med lavere inntekt',
    },
    dk_pension: {
      title: 'Privat pensjon (ratepension)',
      allowed: 'Dine egne innbetalinger til en ratepension',
      not_allowed:
        'Aldersopsparing\nDet lønnen din allerede har betalt inn: en ratepension der bruker den samme grensen',
    },
    dk_interest: {
      title: 'Renter på lån',
      allowed: 'Boliglån, banklån, kortlån og studielån',
      not_allowed: 'Avdrag på selve lånet\nRenter på skattegjeld',
    },
    dk_commuting: {
      title: 'Pendling',
      allowed:
        'Hver dag på jobb, over 24 km frem og tilbake, med hvilket som helst transportmiddel\nOver 120 km om dagen fører du inn halvparten av kilometerne\nI en utkantkommune teller alle, med 3,51 kr (2,70 kr fra 2027)',
      not_allowed: 'Dager hjemme eller syk\nEn firmabil',
    },
    dk_union: {
      title: 'Fagforeningskontingent',
      allowed: 'Vanlig kontingent som fagforeningen din har rapportert',
      not_allowed: 'Den delen som går til en a-kasse',
    },
    dk_akasse: {
      title: 'Arbeidsledighetsforsikring',
      allowed: 'A-kasse, efterløn og fleksydelse',
      not_allowed: 'Fagforeningskontingent',
    },
    dk_services: {
      title: 'Hjelp hjemme',
      allowed: 'Arbeid til rengjøring, barnepass hjemme eller hagearbeid, betalt digitalt',
      not_allowed: 'Materialer\nKontanter',
    },
    dk_renovation: {
      title: 'Grønn oppussing',
      allowed: 'Arbeid til isolasjon, vinduer eller varmepumpe, av en mva-registrert bedrift',
      not_allowed: 'Materialer og nybygg\nArbeid med offentlig tilskudd',
    },
    dk_exercise: {
      title: 'Trening og musikktimer',
      allowed:
        'Et kommersielt treningssenter, yoga eller musikktimer, hvis du er 30 år eller eldre',
      not_allowed: 'Idrettsklubber\nSubsidierte kveldskurs',
    },
    dk_work_costs: {
      title: 'Andre jobbkostnader',
      allowed: 'Kurs som holder ferdighetene dine ved like og faglitteratur',
      not_allowed: 'Vanlige klær og mat\nVidereutdanning',
    },
    dk_travel: {
      title: 'Jobbreiser og dobbel husholdning',
      allowed: 'Måltider og overnatting på en midlertidig arbeidsplass, i 24 timer eller lenger',
      not_allowed: 'Dagsturer\nDet arbeidsgiveren dekker',
    },
    dk_child_support: {
      title: 'Barnebidrag',
      allowed: 'Betalinger etter en skriftlig avtale, for den delen over månedsbeløpet',
      not_allowed: 'Et barn registrert hos deg',
    },
    dk_spouse_support: {
      title: 'Underhold til tidligere ektefelle',
      allowed: 'Betalinger etter separasjon eller skilsmisse',
      not_allowed: 'Betalinger mens dere bor sammen',
    },
    dk_charity: {
      title: 'Gaver',
      allowed: 'Godkjente veldedige organisasjoner og trossamfunn som har CPR-nummeret ditt',
      not_allowed: 'Medlemskontingent\nKjøp',
    },
    tr_contributions: {
      title: 'Trygdeavgift',
      allowed: 'Alle med lønn, etter et årlig tak',
    },
    tr_minimum_wage: {
      title: 'Fritak for minstelønn',
      allowed: 'Skatten på minstelønnen, for alle med lønn',
    },
    tr_disability: {
      title: 'Fradrag for funksjonshemming',
      allowed:
        'Etter grad, for deg eller noen du forsørger\nOgså for et frilansyrke, men ikke for en næringsdrivende med fullt regnskap',
    },
    tr_rent_free: {
      title: 'Skattefri leie',
      allowed:
        'Leie fra boliger du leier ut, ett beløp i året for alle: opptil det beløpet oppgir du den ikke\nIkke for en butikk eller et kontor',
    },
    tr_rent_costs: {
      title: 'Faste kostnader ved utleie',
      allowed: 'En fast andel av leien, uten kvitteringer',
    },
    tr_insurance: {
      title: 'Helse- og personforsikring',
      allowed: 'Helse-, ulykkes-, døds- eller uføredekning for deg, ektefellen din og barna',
      not_allowed: 'Privat pensjon (BES)\nDekning for neste år',
    },
    tr_life: {
      title: 'Livsforsikring med sparing',
      allowed: 'Premier for deg, ektefellen din og barna',
      not_allowed: 'Privat pensjon (BES)',
    },
    tr_union: {
      title: 'Fagforeningskontingent',
      allowed: 'Kontingent på lønnsslippen eller en kvittering fra fagforeningen',
      not_allowed: 'Avgifter til andre foreninger',
    },
    tr_education: {
      title: 'Utdanning',
      allowed:
        'Privatskole, barnehage, kurs, bøker og skolebuss, med faktura\nFor deg, ektefellen din og barn under 18 år (25 under utdanning)',
      not_allowed:
        'Avgifter ved statlige universiteter og stiftelsesuniversiteter\nSkoler i utlandet',
    },
    tr_health: {
      title: 'Helse',
      allowed:
        'Undersøkelser, tester, operasjon, medisin, briller og linser, med faktura\nFor deg, ektefellen din og barn under 18 år (25 under utdanning)',
      not_allowed: 'Behandling i utlandet',
    },
    tr_donations: {
      title: 'Gaver',
      allowed: 'Offentlige organer, allmennyttige foreninger og stiftelser med skattefritak',
      not_allowed: 'Andre foreninger\nGaver til personer',
    },
    tr_donations_full: {
      title: 'Gaver uten grense',
      allowed:
        'Pengegaver til Kızılay, Yeşilay eller Darülaceze\nOffentlige skoler, sykehus og AFAD-innsamlinger',
      not_allowed: 'Privatskoler og klinikker\nPrivate innsamlinger',
    },
    tr_bagkur: {
      title: 'Bağ-Kur',
      allowed: 'Premier du betalte i året for deg selv',
      not_allowed: 'Premier du fortsatt skylder',
    },
    tr_export: {
      title: 'Tjenester for kunder i utlandet',
      allowed:
        'Overskudd fra programvare, design, ingeniørarbeid eller dataarbeid for en kunde i utlandet, ført til Türkiye i tide',
      not_allowed: 'Tjenester brukt i Türkiye',
    },
    ua_rent: {
      title: 'Mottatt leie',
      allowed: 'Leie for en bolig eller en annen bygning, beskattet med 5 %',
      not_allowed:
        'Jord, beskattet med 18 %: før den inn under annen inntekt\nLeie fra et selskap eller en enkeltpersonforetak, som allerede tar skatten',
    },
    ua_rent_before: {
      title: 'Leie før 23. oktober 2026',
      allowed: 'Leie for eiendom mottatt mens den gamle satsen gjaldt',
      not_allowed: 'Leie mottatt siden da',
    },
    ua_benefit: {
      title: 'Sosialt skattefradrag (ПСП)',
      allowed: 'Det arbeidsgiveren din lot stå uten skatt hver måned, på inntektsattesten din',
      not_allowed: 'To arbeidsgivere samtidig',
    },
    ua_education: {
      title: 'Utdanning',
      allowed:
        'Avgifter for en ukrainsk barnehage, skole, musikk- eller idrettsskole, yrkesskole eller et universitet\nFor deg, ektefellen din, foreldre, barn eller et barn du har omsorg for',
      not_allowed: 'Skoler i utlandet\nStudenthjem',
    },
    ua_mortgage: {
      title: 'Boliglånsrenter',
      allowed:
        'Renter på lånet til hovedboligen din; over 100 m² bare den delen som gjelder 100 m²',
      not_allowed: 'Avdrag på selve lånet\nEn andrebolig\nEtter det tiende året',
    },
    ua_life: {
      title: 'Livsforsikring og pensjon',
      allowed: 'Din egen livspolise på fem år eller mer, et pensjonsfond eller et pensjonsinnskudd',
      not_allowed:
        'Helse-, bil- eller reiseforsikring\nMåneder uten dekning: grensen gjelder per måned',
    },
    ua_life_family: {
      title: 'Familiens livsforsikring og pensjon',
      allowed: 'Poliser og pensjonsinnbetalinger for en ektefelle, foreldre eller barn',
      not_allowed:
        'Helse-, bil- eller reiseforsikring\nMåneder uten dekning: grensen gjelder per måned',
    },
    ua_rent_home: {
      title: 'Husleie',
      allowed: 'Boligen du leier, med en ordentlig kontrakt',
      not_allowed: 'Når staten betaler deg for bolig',
    },
    ua_housing: {
      title: 'Rimelig bolig',
      allowed: 'Kostnader for en bolig under et statlig program for rimelige boliger',
      not_allowed: 'єОселя, der bare rentene teller\nEt vanlig boligkjøp',
    },
    ua_fertility: {
      title: 'Fertilitetsbehandling',
      allowed: 'Assistert befruktning, med kvitteringer i ditt navn',
      not_allowed: 'Medisin og annen behandling',
    },
    ua_adoption: {
      title: 'Adopsjon',
      allowed: 'Statlige tjenester og gebyr for en adopsjon',
      not_allowed: 'Andre kostnader',
    },
    ua_vehicle: {
      title: 'Ombygging av kjøretøy',
      allowed: 'Din egen bil ombygd til gass eller biodrivstoff',
      not_allowed: 'Ombygging til elektrisk\nKjøp eller reparasjon av en bil',
    },
    ua_donations: {
      title: 'Gaver',
      allowed: 'Penger eller varer til et organ i registeret over ideelle organisasjoner',
      not_allowed: 'Frivilliges personlige kort\nUNITED24 og kontoer i Nasjonalbanken',
    },
    br_flat: {
      title: 'Fast avslag',
      allowed: 'Alle, i stedet for alle andre krav',
    },
    br_dependants: {
      title: 'Forsørgede',
      allowed: 'Hver person du forsørger, i den fulle modellen',
    },
    br_senior: {
      title: 'Pensjon fra 65',
      allowed: 'En del av hver pensjon fra måneden du fyller 65',
    },
    br_reduction: {
      title: 'Nedsettelse for lavere inntekter',
      allowed: 'Lavere inntekter, og under en årlig grense hele skatten',
    },
    br_inss: {
      title: 'INSS',
      allowed: 'Trygd trukket fra lønnen din, eller betalt selv',
      not_allowed: 'INSS på 13. lønn\nINSS for hushjelp',
    },
    br_health: {
      title: 'Helse',
      allowed:
        'Leger, tannleger, psykologer, sykehus, tester og helseplaner, for deg og de du forsørger',
      not_allowed: 'Medisin og vaksiner utenom en sykehusregning\nDet en plan betalte tilbake',
    },
    br_education: {
      title: 'Utdanning',
      allowed:
        'Avgifter for skole, universitet, teknisk utdanning og videreutdanning, for deg og de du forsørger',
      not_allowed: 'Språk-, musikk- og idrettskurs\nBøker, uniformer og eksamenskurs',
    },
    br_pension: {
      title: 'Privat pensjon (PGBL)',
      allowed:
        'Innbetalinger til en PGBL eller din egen andel av en ordning på jobben\nBare hvis du også betaler til INSS eller en ordning for offentlige ansatte, eller mottar pensjon fra den',
      not_allowed: 'VGBL\nArbeidsgiverens andel',
    },
    br_alimony: {
      title: 'Underholdsbidrag',
      allowed: 'Penger en domstol eller en offentlig avtale har fastsatt',
      not_allowed: 'Frivillige betalinger\nEt barn du også krever som forsørget',
    },
    br_funds: {
      title: 'Fond for barn og eldre, kultur',
      allowed: 'Offisielle fond for barn og eldre\nGodkjente kultur- og gjenvinningsprosjekter',
      not_allowed:
        'Gaver rett til en veldedig organisasjon\nPolitiske partier\nRouanet-prosjekter etter artikkel 26, som teller delvis',
    },
    br_sport: {
      title: 'Idrettsprosjekter',
      allowed: 'Prosjekter godkjent av idrettsdepartementet',
      not_allowed: 'Klubbmedlemskap',
    },
    mx_exempt: {
      title: 'Skattefri lønn',
      allowed:
        'Den skattefrie delen av julebonusen, feriepremien, overskuddsdelingen og overtiden din',
      not_allowed: 'Din ordinære lønn',
    },
    mx_blind: {
      title: 'Fast 35 % av leien',
      allowed: 'Alle som ikke krever faktiske kostnader',
    },
    mx_dividends: {
      title: 'Utbytte',
      allowed: 'Utbytte fra meksikanske selskaper\nEnda 10 % trekkes endelig: la det stå utenfor',
      not_allowed: 'Gevinsten på børsnoterte aksjer, skattlagt for seg',
    },
    mx_predial: {
      title: 'Eiendomsskatt',
      allowed: 'Eiendomsskatten (predial) på eiendommen du leier ut',
      not_allowed: 'Andre kostnader: de faste 35 % dekker dem',
    },
    mx_medical: {
      title: 'Legeutgifter',
      allowed:
        'Leger, tannleger, psykologer, ernæringsfysiologer, sykehus og tester, med en CFDI\nFor deg, ektefellen din, foreldre, barn eller barnebarn',
      not_allowed: 'Medisin fra et apotek\nDet et forsikringsselskap betalte',
    },
    mx_glasses: {
      title: 'Briller',
      allowed: 'Korrigerende briller, med glassene beskrevet på CFDI',
      not_allowed: 'Solbriller',
    },
    mx_insurance: {
      title: 'Helseforsikring',
      allowed: 'Premier for helsedekning for deg, ektefellen din, foreldre, barn eller barnebarn',
      not_allowed: 'Liv- og bilforsikring',
    },
    mx_mortgage: {
      title: 'Boliglånsrenter',
      allowed: 'De reelle rentene på långiverens årsoppgave',
      not_allowed:
        'Avdrag og nominelle renter\nEn bolig du leier ut\nDen delen av et lån over 750 000 UDIS, omtrent $6,5 millioner',
    },
    mx_bus: {
      title: 'Skolebuss',
      allowed: 'En buss skolen til barnet eller barnebarnet ditt får alle elever til å betale for',
      not_allowed: 'Valgfri transport og bensin',
    },
    mx_funeral: {
      title: 'Begravelse',
      allowed:
        'Begravelsen til ektefellen din, en forelder, en besteforelder, et barn eller et barnebarn',
      not_allowed: 'Planer betalt på forhånd',
    },
    mx_donations: {
      title: 'Gaver',
      allowed:
        'Organer på SATs liste (donatarias autorizadas)\nGrensen følger fjorårets inntekt; årets inntekt står i for den her',
      not_allowed: 'Gaver til personer',
    },
    mx_tuition: {
      title: 'Privatskole',
      allowed:
        'Månedlige avgifter fra preescolar til bachillerato, ved en skole med RVOE\nFor et barn som byttet nivå i løpet av året: den høyere grensen',
      not_allowed: 'Innmelding, bøker og uniformer\nUniversitet',
    },
    mx_retirement: {
      title: 'Pensjonssparing',
      allowed: 'Frivillig langsiktig sparing i din Afore, eller en personlig pensjonsordning',
      not_allowed: 'Arbeidsgiverens innbetalinger\nSparing du kan ta ut før 65',
    },
    mx_savings: {
      title: 'Spesielle sparekontoer',
      allowed: 'Kontoer, forsikring eller fond etter artikkel 185',
      not_allowed: 'Vanlig sparing',
    },
    mx_disability: {
      title: 'Kostnader ved funksjonshemming',
      allowed: 'Behandling, pleie og hjelpemidler, med en attest på 50 % eller mer',
      not_allowed: 'Fakturaer som ikke nevner funksjonshemmingen',
    },
    in_standard: {
      title: 'Standardfradrag',
      allowed: 'Alle med lønn eller pensjon',
    },
    in_repairs: {
      title: 'Tretti prosent av leien',
      allowed: 'Alle som leier ut en bolig, for reparasjoner og forsikring',
    },
    in_disability: {
      title: 'Funksjonshemming',
      allowed: 'Deg selv, med en attest',
    },
    in_dependant_care: {
      title: 'Pleie av funksjonshemmet slektning',
      allowed:
        'Behandling, pleie, opplæring og rehabilitering du har betalt for\nEn godkjent forsikringsordning for slektningen',
      not_allowed: 'En slektning uten attest, eller som krever fradraget selv',
    },
    in_first_home_loan: {
      title: 'Ekstra renter på første bolig',
      allowed:
        'Renter over grensen for boliglån, på et lån godkjent fra april 2019 til mars 2022\nDin første bolig, med en verdi for stempelavgift på opptil ₹45 lakh',
      not_allowed: 'Lån som er godkjent senere',
    },
    in_vehicle_loan: {
      title: 'Lån til elektrisk kjøretøy',
      allowed: 'Renter på et lån godkjent fra april 2019 til mars 2023',
      not_allowed: 'Avdrag på selve lånet\nLån som er godkjent senere',
    },
    in_rebate: {
      title: 'Rabatt',
      allowed:
        'Lavere inntekter: ingen skatt under en årlig grense, som er høyere i det nye regimet',
    },
    in_savings: {
      title: 'Sparing og forsikring (80C)',
      allowed:
        'EPF, PPF, ELSS, NSC, Sukanya og et 5-årig skattesparende innskudd\nLivsforsikring, skolepenger for to barn, avdrag på boliglån',
      not_allowed: 'Arbeidsgiverens EPF-andel\nLivsforsikring for foreldrene dine',
    },
    in_rent: {
      title: 'Husleie',
      allowed:
        'Boligen du leier og bor i, med husleiekvitteringer\nHusleie betalt til en forelder som eier boligen',
      not_allowed:
        'En bolig du eier, eller som ektefellen eller barnet ditt eier der du bor\nUtleierens PAN mangler for husleie over ₹1 lakh',
    },
    in_health: {
      title: 'Helseforsikring',
      allowed:
        'Premier for deg, ektefellen din og barna, ikke kontant\nHelsesjekker, opptil ₹5 000\nLegeregninger for alle på 60 år eller eldre uten forsikring',
      not_allowed: 'Dekning arbeidsgiveren betaler for\nSvigerforeldre, søsken',
    },
    in_health_parents: {
      title: 'Helseforsikring for foreldre',
      allowed:
        'Premier for foreldrene dine, ikke kontant\nLegeregninger for en forelder på 60 år eller eldre uten forsikring',
      not_allowed: 'Svigerforeldre',
    },
    in_home_loan: {
      title: 'Renter på boliglån',
      allowed: 'Renter på boligen du bor i, når den er ferdig',
      not_allowed:
        'Avdrag på selve lånet: de er sparing (80C)\nMer enn ₹30 000 for reparasjoner, eller for en bolig som er ferdig over fem år etter lånet',
    },
    in_municipal_tax: {
      title: 'Kommunal skatt',
      allowed: 'Eiendomsskatt du betalte i året på boligen du leier ut',
      not_allowed: 'Fellesutgifter og reparasjoner: de tretti prosentene dekker dem',
    },
    in_let_interest: {
      title: 'Lånerenter på utleid bolig',
      allowed: 'Renter på lånet til boligen du leier ut',
      not_allowed: 'Avdrag på selve lånet',
    },
    in_nps: {
      title: 'Ekstra NPS',
      allowed: 'Dine egne innskudd i NPS, i tillegg til 80C',
      not_allowed: 'Rupier som allerede er regnet under 80C\nArbeidsgiverens andel',
    },
    in_nps_employer: {
      title: 'Arbeidsgiverens NPS',
      allowed: 'Det arbeidsgiveren din betaler inn i din NPS, i begge regimer',
      not_allowed: 'Dine egne innskudd',
    },
    in_education_loan: {
      title: 'Renter på studielån',
      allowed: 'Renter på et banklån til studier etter klasse 12\nI opptil åtte år',
      not_allowed: 'Avdrag på selve lånet\nLån fra familie',
    },
    in_deposit_interest: {
      title: 'Renter på innskudd',
      allowed:
        'Renter på sparekonto, allerede i den andre inntekten din\nFra 60 år, alle renter på innskudd',
      not_allowed: 'Fastrenteinnskudd før 60 år\nObligasjoner',
    },
    in_illness: {
      title: 'Alvorlig sykdom',
      allowed:
        'Kreft, nyresvikt og andre oppførte sykdommer, med spesialistens resept\nDin egen eller en forsørgets, en forelder medregnet',
      not_allowed: 'Vanlig sykdom\nDet forsikring betalte',
    },
    in_donations: {
      title: 'Gaver',
      allowed: 'Godkjente veldedige organisasjoner, via bank, med skjema 114',
      not_allowed: 'Kontanter over ₹2 000\nVarer og mat',
    },
    in_donations_full: {
      title: 'Gaver til nasjonale fond',
      allowed: 'PM CARES, statsministerens og regionsministrenes nødhjelpsfond',
      not_allowed: 'Kontanter over ₹2 000',
    },
    in_professional_tax: {
      title: 'Yrkesskatt',
      allowed: 'Delstatsskatt trukket fra lønnen din',
      not_allowed: 'Inntektsskatt og EPF',
    },
    in_child_allowance: {
      title: 'Tillegg for barn',
      allowed:
        'Tillegg arbeidsgiveren betaler for to barn: opptil ₹3 000 i måneden hver for skole, ₹9 000 for internat',
      not_allowed: 'Skolepenger uten tillegg',
    },
    cn_basic: {
      title: 'Grunnfradrag',
      allowed: 'Alle, for hele året',
    },
    cn_children: {
      title: 'Barn',
      allowed: 'Hvert barn fra fødselen til heltidsstudiene er ferdige, per måned',
    },
    cn_elders: {
      title: 'Foreldre på 60 år eller eldre',
      allowed: 'Ett beløp for begge foreldre, delt med søsken',
    },
    cn_rent: {
      title: 'Husleie',
      allowed: 'Et fast beløp etter by, uansett leie',
    },
    cn_loan: {
      title: 'Lån på første bolig',
      allowed: 'Et fast beløp i måneden, uansett renter',
    },
    cn_study: {
      title: 'Videre studier',
      allowed: 'Et gradsstudium i Kina per måned\nEt sertifikat på den offisielle listen, én gang',
    },
    cn_bonus: {
      title: 'Bonus ved årsslutt',
      allowed:
        'Bonusen som utbetales én gang i året (全年一次性奖金), skattlagt for seg når det koster mindre',
      not_allowed: 'Månedlige og kvartalsvise bonuser: de er lønn',
    },
    cn_contributions: {
      title: 'Trygd og boligfond',
      allowed:
        'Din egen andel av pensjon, helse, arbeidsledighet og boligfond\nSatsene varierer fra by til by: bruk tallet fra lønnsslippen',
      not_allowed: 'Arbeidsgiverens andel',
    },
    cn_pension: {
      title: 'Personlig pensjon',
      allowed: 'Innbetalt til 个人养老金-kontoen din i år',
      not_allowed: 'Andre pensjonsprodukter',
    },
    cn_illness: {
      title: 'Alvorlig sykdom',
      allowed:
        'Kostnader innenfor listen til den offentlige forsikringen som du betalte selv\nFor deg, ektefellen din eller barn under 18 år, én person om gangen',
      not_allowed: 'Poster utenfor listen\nForeldrenes regninger',
    },
    cn_health_insurance: {
      title: 'Skattegunstig helseforsikring',
      allowed: 'En polise med en skattekode (税优识别码)',
      not_allowed: 'All annen helseforsikring',
    },
    cn_annuity: {
      title: 'Pensjon på jobben',
      allowed:
        'Din egen andel av en bedrifts- eller bransjeannuitet, på lønn opptil tre gjennomsnittslønner i byen din',
      not_allowed: 'Arbeidsgiverens andel',
    },
    cn_donations: {
      title: 'Gaver',
      allowed:
        'Gjennom en kvalifisert veldedig organisasjon eller et offentlig kontor, med kvittering',
      not_allowed: 'Gaver rett til en person',
    },
    nz_earner: {
      title: 'Skattefradrag for selvstendige',
      allowed: 'En middels inntekt, uten familiefradrag eller ytelse',
    },
    nz_donations: {
      title: 'Gaver',
      allowed:
        'Skoler, barnehager, kirker og godkjente veldedige organisasjoner, $5 eller mer hver\nUtbetales selv om du ikke skylder skatt',
      not_allowed: 'Skole- og kursavgifter, loddbilletter og varer\nGaver via lønnen',
    },
    nz_family_boost: {
      title: 'FamilyBoost',
      allowed: 'Avgifter til et lisensiert senter for tidlig barndom, krevd hvert kvartal',
      not_allowed: 'Avgifter Childcare Subsidy betaler\nGaver til senteret',
    },
    nz_income_protection: {
      title: 'Inntektssikring',
      allowed: 'Dekning der utbetalingen er skattepliktig',
      not_allowed: 'Livsforsikring',
    },
    nz_tax_agent: {
      title: 'Skatterådgiver',
      allowed: 'Et gebyr for å lage skattemeldingen din\nRenter du betalte til Inland Revenue',
      not_allowed: 'Gebyrer',
    },
    nz_investment_costs: {
      title: 'Investeringskostnader',
      allowed: 'Renter på et lån til aksjer\nProvisjon på renter eller utbytte',
      not_allowed: 'Bankgebyrer og renter på boliglån',
    },
    nz_imputation: {
      title: 'Imputation credits',
      allowed:
        'Fradrag på utbytte fra New Zealand, også i den andre inntekten din\nUtbetales aldri: det som er til overs, går videre til neste år',
      not_allowed: 'Utenlandsk utbytte',
    },
    jp_disaster: {
      title: 'Opprydding etter en katastrofe',
      allowed: 'Fjerning av rusk og reparasjoner etter storm, jordskjelv eller snø, innen ett år',
      not_allowed: 'Det forsikring betalte',
    },
    th_gpf: {
      title: 'Statlig pensjonsfond (GPF)',
      allowed: 'Dine egne innskudd som statsansatt (กบข.)',
      not_allowed: 'Statens innskudd',
    },
    th_spouse_life: {
      title: 'Ektefellens livsforsikring',
      allowed: 'En polise på ti år eller mer for en ektefelle uten inntekt, gift hele året',
      not_allowed: 'En ektefelle som tjener penger: de krever det selv',
    },
    de_spouse_work: {
      title: 'Ektefellens jobbkostnader',
      allowed: 'Pendling, dager hjemme, utstyr og kurs for den andre personen i din skattemelding',
      not_allowed: 'Dine egne kostnader, som har egne rader',
    },
    de_riester: {
      title: 'Riester-avtale',
      allowed:
        'Dine egne innbetalinger, uten statlige tilskudd\nEn avtale fra før 2027: nyere har andre grenser, som ikke regnes ut her',
      not_allowed: 'En avtale uten attest\nBasispensjonen (Rürup)',
    },
    pl_internet_last: {
      title: 'Internett, andre år',
      allowed: 'Internett hjemme eller på mobil på en regning, hvis du først krevde det for 2026',
      not_allowed: 'Et første krav: fradraget er avsluttet\nRuteren og installasjonen',
    },
    fr_spouse_costs: {
      title: 'Ektefellens jobbkostnader',
      allowed:
        'Pendling, etter den offisielle satsen\nMåltider borte fra hjemmet, arbeidsklær og kurs',
      not_allowed: 'Mer enn 40 km hver vei uten grunn\nDet arbeidsgiveren betalte tilbake',
    },
    mx_subsidy: {
      title: 'Tilskudd til arbeid',
      allowed: 'Månedene lønnsslippene dine viser et, for lav lønn',
      not_allowed: 'Måneder med høyere lønn',
    },
    mx_business_income: {
      title: 'Inntekt fra virksomhet',
      allowed: 'Honorarer og salg med en CFDI',
      not_allowed: 'Inntekt under RESICO, som har en egen skattemelding',
    },
    ph_donations_full: {
      title: 'Gaver som teller fullt ut',
      allowed:
        'Statens prioriterte prosjekter\nGodkjente frivillige organisasjoner når attesten sier det',
      not_allowed: 'Andre gaver til godkjente veldedige organisasjoner',
    },
    es_disabled_family: {
      title: 'Funksjonshemming i familien',
      allowed:
        'Hvert barn eller hver forelder av deg med attest, mens du jobber eller får en ytelse\nHalvparten hver for barn begge foreldrene krever for\nUtbetales selv om du ikke skylder skatt',
    },
    us_scholarship: {
      title: 'Gaver til skolestipend',
      allowed: 'Kontantgaver til en stipendgruppe på delstatens liste',
      not_allowed:
        'Gaver i en delstat som ikke har sluttet seg til\nSamme gave krevd som en gave\nDet et skattefradrag fra delstaten allerede gir tilbake',
    },
    id_borne: {
      title: 'Skatt staten betaler',
      allowed:
        'Lønn opptil Rp10 millioner i måneden i bransjene den dekker\nArbeidsgiveren din legger det til lønnen din',
    },
    kr_insurance_disabled: {
      title: 'Forsikring ved funksjonshemming',
      allowed: 'En polise bare for funksjonshemmede, for deg eller en forsørget',
      not_allowed: 'Samme premie regnet med ovenfor',
    },
    kr_religious: {
      title: 'Religiøse gaver',
      allowed: 'Kirker, templer og andre religiøse organer',
      not_allowed: 'Offergaver uten kvittering',
    },
    se_rental_income: {
      title: 'Leie',
      allowed:
        'Leie for ditt eget hus eller din egen fritidsbolig: 40 000 kr og en femtedel av det forblir skattefritt',
      not_allowed: 'En borettslagsleilighet, der månedsavgiften teller i stedet for femtedelen',
    },
    ie_widowed_parent: {
      title: 'Skattefradrag gjenlevende forelder',
      allowed: 'En forelder med et barn hjemme, i de fem årene etter at en ektefelle døde',
    },
    it_pay_bonus: {
      title: 'Tillegg for lavere lønn',
      allowed:
        'Ansatte som ikke fikk disse bonusene i lønnen\nUtbetales selv om du ikke skylder skatt',
    },
    de_alimony: {
      title: 'Underhold til tidligere ektefelle',
      allowed:
        'Underhold, med samtykke på Anlage U\nDeres grunnleggende helseforsikring kommer i tillegg og teller ikke med her',
      not_allowed: 'Barnebidrag',
    },
    it_alimony: {
      title: 'Underhold til tidligere ektefelle',
      allowed: 'Regelmessige betalinger en domstol har fastsatt',
      not_allowed: 'Barnebidrag\nÉn engangssum',
    },
    it_disabled_care: {
      title: 'Omsorg ved funksjonshemming',
      allowed:
        'Sykepleiere, terapeuter, omsorgspersonell, fastleger og medisin, for deg eller nær familie',
      not_allowed: 'Spesialister og operasjoner: de er legeutgifter',
    },
    it_music: {
      title: 'Barns musikk',
      allowed: 'Konservatorier, kor, korps og registrerte musikkskoler, fra 5 til 18 år',
      not_allowed: 'Privattimer\nEn inntekt over €36 000',
    },
    it_agent: {
      title: 'Eiendomsmegler',
      allowed: 'Honoraret for kjøp av hovedboligen din',
      not_allowed: 'En bolig du leier ut eller en andrebolig',
    },
    it_funeral: {
      title: 'Begravelse',
      allowed: 'Begravelsen til hvem som helst, opptil grensen for hver',
      not_allowed: 'En grav kjøpt på forhånd',
    },
    it_aids: {
      title: 'Hjelpemidler ved funksjonshemming',
      allowed: 'Rullestoler, heiser, og telefoner eller datamaskiner som hjelper',
      not_allowed: 'Byggearbeid som også kreves som oppussing',
    },
    ca_caregiver: {
      title: 'Omsorgsfradrag (caregiver)',
      allowed: 'Et barn med funksjonshemming eller en voksen slektning som er avhengig av deg',
    },
    any_business_income: {
      title: 'Inntekt fra virksomhet',
      allowed: 'Betalinger fra kunder, salg og provisjoner\nAlt virksomheten din tjente i året',
      not_allowed: 'Lønnen din\nLån og dine egne penger satt inn',
    },
    br_business_expense: {
      title: 'Kostnader i virksomheten',
      allowed: 'Leie, strøm, telefon, rekvisita og ansatte til arbeidet ditt',
      not_allowed:
        'Drivstoff, transport og parkering, med mindre du er salgsrepresentant\nUtstyr og leasing\nPrivate utgifter',
    },
    fr_rental_expense: {
      title: 'Kostnader ved utleie',
      allowed:
        'Reparasjoner, forbedringer av en bolig, forsikring, eiendomsskatt og meglergebyrer\nRenter på lånet, så langt leien dekker dem',
      not_allowed:
        'Renter utover leien: de venter på senere leie\nBygging eller utvidelse\nAvdrag på selve lånet',
    },
    br_rental_expense: {
      title: 'Kostnader ved utleie',
      allowed:
        'Eiendomsskatt (IPTU) og felleskostnader du betalte\nGebyrer til megler, plattform og innkreving',
      not_allowed: 'Reparasjoner, forsikring og forbedringer\nRenter og avdrag på lån',
    },
    tr_business_income: {
      title: 'Inntekt fra virksomhet',
      allowed: 'Betalinger fra kunder, salg og provisjoner\nAlt virksomheten din tjente i året',
      not_allowed:
        'Lønnen din\nOverskudd etter den enkle metoden (basit usul)\nInntekt fra innhold eller apper via bankkontoen som trekker 15 %',
    },
    tr_rental_expense: {
      title: 'Kostnader ved utleie',
      allowed:
        'Reparasjoner, forsikring, eiendomsskatt og meglergebyrer\n5 % av det én utleid bolig kostet deg, i fem år, og leien du selv betaler for boligen din, opptil leien du mottar',
      not_allowed: 'Renter på lån\nForbedringer',
    },
    any_business_expense: {
      title: 'Kostnader i virksomheten',
      allowed:
        'Kostnader bare for virksomheten\nProgramvare, rekvisita, annonser, reiser til kunder',
      not_allowed: 'Private utgifter\nBøter',
    },
    no_rental_income: {
      title: 'Leieinntekt',
      allowed:
        'Leie fra en eiendom du ikke bor i\nKorttidsutleie av egen bolig eller fritidsbolig, under 30 dager: før inn 85 % av det som er over 15 000 kr, og ingen kostnader',
      not_allowed:
        'En del av egen bolig som leies ut lenger, når du selv bruker minst halvparten: det er skattefritt',
    },
    any_rental_income: {
      title: 'Leieinntekt',
      allowed: 'Leie mottatt i året',
      not_allowed: 'Depositum som skal tilbakebetales\nPenger fra salg av eiendommen',
    },
    vn_rental_income: {
      title: 'Leieinntekt',
      allowed: 'Leie mottatt i året',
      not_allowed: 'Korte opphold: de teller som virksomhet\nDepositum som skal tilbakebetales',
    },
    cn_rental_income: {
      title: 'Leieinntekt',
      allowed: 'Leie mottatt i året, minus skattene du betalte av den',
      not_allowed: 'Depositum som skal tilbakebetales\nPenger fra salg av eiendommen',
    },
    cn_repairs: {
      title: 'Reparasjoner på det du leier ut',
      allowed: 'Reparasjoner med faktura, opptil ¥800 i måneden',
      not_allowed: 'Forbedringer og møbler',
    },
    ie_rental_expense: {
      title: 'Kostnader ved utleie',
      allowed: 'Reparasjoner, forsikring, gebyrer til megler og RTB, og rentene på lånet',
      not_allowed: 'Local Property Tax\nAvdrag på selve lånet\nForbedringer',
    },
    any_rental_expense: {
      title: 'Kostnader ved utleie',
      allowed: 'Reparasjoner, forsikring, eiendomsskatt og meglergebyrer',
      not_allowed: 'Avdrag på lån, bortsett fra renter der de er tillatt\nForbedringer',
    },
  },
};

export default nb;
