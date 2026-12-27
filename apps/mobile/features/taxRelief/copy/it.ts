const it = {
  countries: {
    MY: 'Malaysia',
    SG: 'Singapore',
    ID: 'Indonesia',
    PH: 'Filippine',
    TH: 'Thailandia',
    VN: 'Vietnam',
    BN: 'Brunei',
    IN: 'India',
    HK: 'Hong Kong',
    TW: 'Taiwan',
    CN: 'Cina',
    JP: 'Giappone',
    KR: 'Corea del Sud',
    AU: 'Australia',
    NZ: 'Nuova Zelanda',
    GB: 'Regno Unito',
    IE: 'Irlanda',
    US: 'Stati Uniti',
    CA: 'Canada',
    DE: 'Germania',
    FR: 'Francia',
    NL: 'Paesi Bassi',
    ES: 'Spagna',
    IT: 'Italia',
    PT: 'Portogallo',
    PL: 'Polonia',
    SE: 'Svezia',
    NO: 'Norvegia',
    DK: 'Danimarca',
    TR: 'Turchia',
    UA: 'Ucraina',
    AE: 'Emirati Arabi Uniti',
    SA: 'Arabia Saudita',
    BR: 'Brasile',
    MX: 'Messico',
  },
  year_hint: 'Redditi dal {{start}} al {{end}}',
  estimated: 'Stima',
  apart: 'Tassato a parte',
  nothing_title: '{{country}} non applica imposte sul reddito delle persone fisiche',
  nothing_body: 'Non ci sono agevolazioni da richiedere né dichiarazioni da presentare.',
  non_resident:
    'Per i non residenti valgono regole diverse, che in genere escludono queste agevolazioni. Non c’è quindi nulla da registrare.',
  withheld: 'Ritenute ({{withheld}})',
  paid_yourself: 'Imposte versate direttamente da te',
  bank_tax: 'Imposta trattenuta dalla banca o versata da te',
  income_hint:
    'Su {{document}}, «{{salary}}» indica la retribuzione e «{{withheld}}» l’imposta trattenuta.',
  prefilled:
    'Importo precompilato in base a {{count}} voci di stipendio del {{year}}. Sostituiscilo con la retribuzione lorda indicata alla voce «{{salary}}» su {{document}}.',
  add_paid: 'Aggiungi le ritenute sullo stipendio per vedere il rimborso.',
  statement_hint: 'Non serve la ricevuta. Usa {{document}} o il riepilogo annuale.',
  other_income:
    'Interessi, dividendi, royalty e altri redditi da dichiarare insieme allo stipendio.',
  other_income_apart:
    'Royalty, redditi esteri e altri redditi tassati insieme allo stipendio. Escludi interessi e dividendi, tassati separatamente.',
  deductions: 'Deduzioni',
  credits: 'Detrazioni d’imposta',
  gives_income: '{{amount}} in meno sul reddito',
  gives_tax: '{{amount}} in meno sull’imposta',
  amount_placeholder: 'es. Riepilogo annuale',
  disclaimer:
    'Sono solo stime basate sulle regole pubblicate da {{authority}}. Detrazioni fiscali non presenta la dichiarazione per te e non sostituisce una consulenza.',
  summary_other: 'Attività e affitti',
  summary_footer: 'Stima di Money2Time. Verificala con {{document}} e i riepiloghi annuali.',
  hk_provisional: 'Acconto d’imposta già versato',
  hk_other_income:
    'Pensioni e altri redditi tassati come lo stipendio. Interessi, dividendi e guadagni su azioni non sono tassati: non inserirli.',
  tw_other_income:
    'La parte tassata di una pensione e gli altri redditi della tua dichiarazione, anche quelli del coniuge. Dei compensi per testi e conferenze conta il 70% di quanto supera NT$180.000. Interessi e dividendi hanno righe proprie.',
  de_other_income:
    'La parte tassata di una pensione (Besteuerungsanteil) meno 102 €, i diritti d’autore e i redditi esteri. Non inserire interessi e dividendi: sono tassati a parte.',
  kr_other_income:
    'La pensione pubblica al netto della sua deduzione (연금소득공제), i diritti d’autore e gli altri redditi tassati con lo stipendio. Non inserire interessi e dividendi: sono tassati a parte.',
  th_other_income:
    'Diritti d’autore, redditi esteri e tutto ciò che è tassato con lo stipendio. La pensione va inserita nello stipendio. Non inserire interessi e dividendi: sono tassati a parte.',
  pensions_income:
    'Pensioni, redditi esteri e tutto ciò che è tassato con lo stipendio. Non inserire interessi e dividendi: sono tassati a parte.',
  pt_other_income: 'Pensioni. Escludi interessi e dividendi: sono tassati a parte.',
  pension_free_income:
    'Redditi esteri e tutto ciò che è tassato con lo stipendio. Non inserire la pensione statale, che non è tassata, né interessi e dividendi, che sono tassati a parte.',
  tr_other_income:
    'Redditi esteri e altri redditi tassati con lo stipendio, più metà dei tuoi dividendi quando quella metà supera un limite annuo (400.000 ₺ nel 2026). Non inserire una pensione statale, che non è tassata, né gli interessi, tassati a parte.',
  ua_income_abroad:
    'Redditi dall’estero e ogni altro reddito tassato insieme allo stipendio, da dichiarare entro il 30 aprile. Escludi la pensione statale, che non è tassata, e gli interessi e i dividendi, tassati a parte.',
  payment_dates: 'Se paghi le imposte a rate',
  other_dates: 'Altre date',
  vn_rent_return: 'Dichiarazione degli affitti (01/BĐS)',
  vn_employer: 'Il datore di lavoro fa il conguaglio per te',
  vn_business_return: 'Dichiarazione dell’attività (02/CNKD-TNCN-QTT)',
  cn_business_return: 'Dichiarazione di un’attività (经营所得 B表)',
  gb_register: 'Avvisa l’HMRC se l’anno scorso non hai presentato la dichiarazione',
  instalment: 'Rata {{n}} di {{count}}',
  interim: 'Acconto',
  th_half_year: 'Dichiarazione semestrale (ภ.ง.ด.94)',
  gb_other_income:
    'Pensioni e sussidi imponibili e altri redditi da dichiarare. Interessi e dividendi hanno voci dedicate. Escludi gli ISA.',
  ie_other_income:
    'Redditi esteri e altri redditi della tua dichiarazione. Una pensione da lavoro va inserita nello stipendio, e per la pensione statale c’è una domanda apposita. Non inserire gli interessi sui depositi: la DIRT è definitiva.',
  us_other_income:
    'Pensioni, quota imponibile della Social Security, indennità di disoccupazione e altri redditi da dichiarare. Interessi e dividendi hanno voci dedicate.',
  us_estimated: 'Acconti d’imposta versati',
  au_other_income:
    'Interessi, dividendi con i relativi franking credits, pensioni e sussidi imponibili e quota imponibile delle plusvalenze.',
  ca_other_income:
    'Interessi, pensioni, metà delle plusvalenze e dividendi per l’importo imponibile indicato nelle certificazioni.',
  fr_other_income:
    'Pensioni e assegni di mantenimento ricevuti. La deduzione del 10% sulle pensioni è automatica. Escludi interessi e dividendi, tassati separatamente.',
  nl_other_income:
    'Pensioni pubbliche e di altro tipo, sussidi e assegno di mantenimento del partner che hai ricevuto; il contributo sanitario sull’assegno non è contato qui. Escludi risparmi e investimenti: sono tassati a parte, nel box 3.',
  es_other_income:
    'Altri redditi sulla scala generale, compresa la rendita imputata di una seconda casa. La pensione o l’indennità di disoccupazione va inserita nello stipendio. Interessi e dividendi hanno una riga propria.',
  id_other_income:
    'Royalty, proventi del noleggio di veicoli, redditi esteri e altri redditi da dichiarare. Escludi quelli già tassati a titolo definitivo, come interessi bancari e dividendi.',
  ph_other_income:
    'Altri redditi da dichiarare. Escludi interessi bancari e dividendi, già tassati a titolo definitivo.',
  se_other_income:
    'Pensioni e altri redditi da lavoro da dichiarare. C’è una domanda specifica per le indennità di malattia e di congedo parentale e una voce per interessi e dividendi.',
  no_other_income:
    'Pensioni della Nav o di un datore di lavoro. L’indennità di invalidità e l’AAP vanno nello stipendio. Interessi e dividendi hanno ciascuno la propria riga. L’imposta sul patrimonio qui non è calcolata.',
  dk_other_income:
    'Pensioni, sussidi, SU e altri redditi non soggetti ad AM-bidrag. Interessi, dividendi e plusvalenze hanno voci dedicate.',
  br_other_income:
    'Pensioni e altri redditi imponibili. Escludi tredicesima, partecipazione agli utili e dividendi, tassati separatamente. Oltre 600.000 R$ l’anno, dividendi inclusi, potresti dover pagare un’imposta minima che qui non viene calcolata.',
  mx_other_income:
    'Interessi reali indicati nel riepilogo annuale della banca e altri redditi da dichiarare. Per le pensioni conta solo la parte oltre 15 UMA al giorno, circa 53.500 $ al mese. I dividendi hanno una voce dedicata.',
  in_other_income:
    'Interessi, dividendi e una pensione ai familiari meno un terzo, fino a 25.000 ₹ (15.000 ₹ nel vecchio regime). Una pensione del datore di lavoro va nello stipendio. Non inserire plusvalenze, lotterie e criptovalute.',
  cn_other_income:
    'Quota imponibile dei compensi d’autore (56%) e delle royalty (80%). Se hai scelto solo «Affitti», scegli anche «Attività o libera professione» con «Compensi per servizi»: solo così contano le tue deduzioni. Escludi interessi e dividendi, tassati alla fonte.',
  nz_other_income:
    'NZ Super, interessi, dividendi con i loro crediti di imputazione e compensi da contractor. Non inserire i redditi PIE e KiwiSaver: sono tassati a parte.',
  jp_other_income:
    'Pensioni pubbliche al netto della relativa deduzione (公的年金等控除), meno altri 100.000 ¥ se hai anche uno stipendio, royalty e altri redditi tassati insieme allo stipendio. Escludi interessi e dividendi, tassati separatamente.',
  section: {
    donations: 'Donazioni',
  },
  section_note: {
    donations: 'Conserva la ricevuta ufficiale di ogni donazione.',
  },
  rules: {
    off_income: 'Si deduce dal reddito prima del calcolo dell’imposta.',
    part_off_income: 'Quota deducibile dal reddito prima del calcolo dell’imposta: {{percent}}.',
    scale_off_income:
      'Si deduce dal reddito prima del calcolo dell’imposta secondo le tabelle ufficiali.',
    off_tax: 'Si detrae direttamente dall’imposta.',
    no_cash: 'Conta solo se pagato con carta o bonifico.',
    part_off_tax: 'Quota detraibile dall’imposta: {{percent}}.',
    scale_off_tax: 'Si detrae dall’imposta secondo le tabelle ufficiali.',
    per_day: '{{amount}} per ogni giorno.',
    per_hour: '{{amount}} per ogni ora.',
    per_km: '{{amount}} per ogni chilometro.',
    per_mile: '{{amount}} per ogni miglio.',
    refundable: 'Ricevi l’importo anche se non devi pagare imposte.',
    above: 'Conta solo la parte che supera {{amount}}.',
    above_share: 'Conta solo la parte che supera questa quota del reddito: {{percent}}.',
    above_lower:
      'Conta solo la parte che supera {{amount}} o, se inferiore, questa quota del reddito: {{percent}}.',
    above_formula: 'Conta solo la parte che supera una soglia legata al tuo reddito.',
    up_to_share: 'Limite in percentuale del reddito: {{percent}}.',
    follows_income: 'Il limite varia in base al tuo reddito.',
    shares: 'Ha un limite unico con {{name}}.',
    each_child: 'Ogni figlio ha un limite distinto. Escludi la parte che lo supera.',
    each_person: 'Ogni persona ha un limite distinto. Escludi la parte che lo supera.',
    beats:
      'Risparmi quando il totale di queste spese supera l’importo che ti spetta comunque, pari a {{amount}}.',
    estimated: 'La stima si basa sullo stipendio finché non inserisci l’importo effettivo.',
    both: 'Somma il tuo importo e quello del coniuge.',
    group: 'Queste voci hanno un unico limite di {{cap}}.',
    on_return: 'In dichiarazione: {{name}}',
    cn_repairs: 'Si deduce dall’affitto prima del calcolo dell’imposta.',
    gb_pension:
      'Il gestore recupera e aggiunge direttamente l’importo calcolato all’aliquota base. Qui recuperi quanto hai pagato in più rispetto a quell’aliquota.',
    gb_gift_aid:
      'L’ente benefico recupera e aggiunge direttamente l’importo calcolato all’aliquota base. Qui recuperi quanto hai pagato in più rispetto a quell’aliquota.',
    ca_credit: 'Si detrae dall’imposta applicando le aliquote federale e provinciale più basse.',
    fr_real_costs: 'Sostituisce la deduzione del 10% sullo stipendio se l’importo è maggiore.',
    pt_union: 'Puoi dedurre dal reddito il doppio dell’importo.',
    pt_self_social: 'Dal reddito dell’attività deduci la parte che supera un decimo degli incassi.',
    se_on_invoice:
      'Lo sconto è già in fattura e non modifica il rimborso. Resta valido il limite annuo.',
    dk_local:
      'Si deduce dal reddito ai fini delle imposte comunale ed ecclesiastica. Risparmi circa un quarto dell’importo.',
    dk_interest:
      'Si deduce dal reddito ai fini delle imposte comunale ed ecclesiastica, con una piccola detrazione aggiuntiva entro un limite annuo.',
    ph_payroll: 'Il datore di lavoro ha già escluso questo importo dallo stipendio imponibile.',
    br_full_tax:
      'Si detrae dall’imposta nel modello completo se il totale delle deduzioni supera la deduzione forfettaria del 20%.',
    br_full:
      'Conta nel modello completo se il totale delle deduzioni supera la deduzione forfettaria del 20%.',
    in_old: 'Vale solo nel vecchio regime. Si applica il più conveniente dei due regimi.',
    in_rent:
      'Vale solo nel vecchio regime, entro un limite, per la parte di affitto che supera un decimo dello stipendio.',
    de_riester:
      'Si deduce dal reddito se il risparmio supera i contributi statali, che in tal caso vengono recuperati.',
  },
  extras: {
    surcharge: 'Addizionale',
    local: 'Imposta locale sul reddito',
    church: 'Imposta ecclesiastica',
    social: 'Contributi sociali',
    hk_property: 'Imposta sugli immobili',
    hk_profits: 'Imposta sugli utili',
    business_tax: 'Imposta sull’attività',
    rental_tax: 'Imposta sugli affitti',
    jp_surtax: 'Addizionale per la ricostruzione',
    tw_dividends: 'Imposta sui dividendi al 28%',
    gb_class4: 'Class 4 National Insurance',
    gb_child_benefit: 'Prelievo sul Child Benefit',
    gb_gift_aid: 'Imposta da coprire per Gift Aid',
    ie_usc: 'Universal Social Charge',
    ie_prsi: 'PRSI',
    us_self_employment: 'Imposta sul lavoro autonomo',
    us_medicare: 'Addizionale Medicare e imposta sugli investimenti',
    au_medicare: 'Medicare levy',
    au_surcharge: 'Medicare levy surcharge',
    au_study_loan: 'Rimborso del prestito per gli studi',
    ca_provincial: 'Imposta provinciale',
    ca_health_premium: 'Ontario Health Premium',
    ca_cpp: 'CPP sull’attività',
    de_child_benefit: 'Assegno per i figli compensato',
    de_trade_tax: 'Imposta commerciale',
    fr_high_income: 'Contributo sui redditi elevati',
    nl_adjustment: 'Limite alle deduzioni con aliquota massima',
    nl_health: 'Contributo per l’assicurazione sanitaria (Zvw)',
    it_region: 'Addizionale regionale all’IRPEF',
    it_town: 'Addizionale comunale all’IRPEF',
    pl_solidarity: 'Contributo di solidarietà',
    se_pension_fee: 'Contributo pensionistico generale',
    se_fees: 'Contributi per sepoltura, culto e servizio pubblico',
    se_house_fee: 'Tributo immobiliare',
    se_pension_tax: 'Imposta salariale sul risparmio previdenziale',
    se_capital: 'Imposta sui redditi di capitale',
    no_bracket: 'Imposta per scaglioni',
    no_insurance: 'Previdenza nazionale',
    dk_am: 'AM-bidrag',
    dk_shares: 'Imposta su dividendi e plusvalenze',
    ua_levy: 'Contributo militare',
    ua_other_income: 'Imposta sugli altri redditi',
    in_cess: 'Addizionale per sanità e istruzione',
    cn_bonus: 'Imposta sul premio di fine anno',
    nz_acc: 'Contributo ACC sul reddito da lavoro',
    jp_surtax_defence: 'Addizionale per ricostruzione e difesa',
    de_riester: 'Contributi Riester recuperati',
    se_invoices: 'Detrazioni RUT, ROT e verdi da restituire',
    ca_oas: 'Old Age Security da restituire',
  },
  filing: {
    form: '{{form}}',
    sign_in: 'Accedi a {{portal}} con {{login}}.',
    open: 'Apri {{form}} per il {{year}}.',
    check_pay: 'Confronta lo stipendio e le imposte già inseriti con i dati di {{document}}.',
    add_income:
      'Aggiungi i redditi dell’attività, gli affitti o altri redditi e le relative spese.',
    claims: 'Inserisci ogni richiesta riportata nel riepilogo della dichiarazione qui sotto.',
    submit: 'Confronta il risultato con la stima che vedi qui, poi invia entro il {{date}}.',
    pay: 'Paga l’eventuale saldo entro il {{date}}. Riceverai l’eventuale rimborso sul conto bancario.',
    pay_bill: 'Attendi l’avviso di pagamento e paga entro la data indicata.',
    refund: 'Il rimborso va sul tuo conto bancario.',
    keep: 'Salva la conferma, poi segna questa dichiarazione come presentata.',
    kr_data: 'Dal 15 gennaio apri su Hometax i dati del conguaglio annuale (연말정산 간소화).',
    kr_add: 'Aggiungi le ricevute mancanti, ad esempio per occhiali, affitto o donazioni.',
    kr_employer:
      'Consegna i dati e il modulo per le deduzioni al datore di lavoro entro la data che ti ha indicato.',
    kr_result: 'Il rimborso o la trattenuta del saldo arriva con lo stipendio di febbraio.',
    kr_missed:
      'Hai dimenticato qualcosa? Puoi richiederlo nella dichiarazione di maggio o entro cinque anni.',
    us_open:
      'Apri IRS Free File o il tuo software fiscale e inizia a compilare {{form}} per il {{year}}.',
    us_state: 'La maggior parte degli Stati ha una propria dichiarazione. Presenta anche quella.',
    ca_open:
      'Inizia a compilare {{form}} per il {{year}} nel software {{portal}} e lascia che importi le certificazioni da {{login}}.',
    ca_quebec:
      'Entro la stessa data presenta anche la dichiarazione del Québec (TP-1) a Revenu Québec.',
    it_payroll:
      'A partire da luglio il datore di lavoro ti rimborsa in busta paga o trattiene quanto dovuto.',
    pt_invoices: 'Controlla le fatture su e-Fatura entro fine febbraio.',
    ph_substituted:
      'Hai avuto un solo datore di lavoro tutto l’anno, ritenute corrette e nessun altro reddito? Se vale anche per il coniuge, {{document}} rilasciato dal datore di lavoro vale come dichiarazione e non devi presentare altro.',
    ph_open: 'Apri {{form}} nel pacchetto {{portal}} e inserisci {{login}}.',
    br_parts:
      'Più di 100 R$ da pagare? Si può pagare fino a 8 rate mensili, con interessi dalla seconda.',
    ph_half: 'Devi pagare più di 2.000 ₱? Puoi versare metà dell’importo entro il 15 ottobre.',
    gb_no_return:
      'Con il solo stipendio forse non devi presentare la dichiarazione: richiedi online le spese di lavoro e l’agevolazione sulla pensione, fino a quattro anni indietro.',
    gb_digital:
      'Con più di {{limit}} l’anno da un’attività e dagli affitti prima delle spese, usa un software per il Making Tax Digital: gli aggiornamenti scadono il 7 agosto, il 7 novembre, il 7 febbraio e il 7 maggio.',
    nz_acc: 'L’ACC fattura da sola i contributi sulla tua attività: qui non sono conteggiati.',
    id_rent:
      'Il 10% sugli affitti va versato entro il 15 del mese successivo all’incasso, salvo che lo abbia trattenuto la società che ti affitta.',
    vn_vat:
      'Oltre 1 miliardo di ₫ l’anno, un’attività o un affitto deve anche l’IVA, qui non conteggiata.',
    cn_rent_monthly:
      'L’affitto non fa parte di questa dichiarazione: dichiaralo entro 15 giorni dopo ogni mese.',
    tr_payroll:
      'Consegna al datore di lavoro le ricevute dell’assicurazione e delle quote sindacali e il certificato di disabilità. Ne terrà conto ogni mese in busta paga.',
    tr_no_return:
      'Se hai un solo datore di lavoro e nessun reddito da affitto o da attività, non devi presentare la dichiarazione. Le ritenute in busta paga sono definitive.',
    ua_single_quarterly:
      'La dichiarazione dell’imposta unica (Декларація платника єдиного податку) è a parte: presentala entro 40 giorni dalla fine di ogni trimestre, l’ultima entro il {{single}}.',
    ua_single_yearly:
      'La dichiarazione dell’imposta unica (Декларація платника єдиного податку) è a parte: presentala una volta l’anno, entro il {{single}}.',
    nz_automatic:
      'Da fine maggio Inland Revenue calcola automaticamente la tua imposta. Controlla il risultato su {{portal}}.',
    nz_other_costs:
      'Aggiungi al calcolo l’assicurazione a tutela del reddito, il compenso del consulente fiscale o le spese di investimento.',
    nz_separate:
      'Su {{portal}} richiedi separatamente le agevolazioni per donazioni e cura dei figli. Ricevi pagamenti distinti anche per i quattro anni precedenti.',
  },
  checklist: {
    document: '{{document}} del {{year}} di ogni datore di lavoro.',
    statements: 'Riepiloghi annuali di assicurazioni, pensioni e prestiti.',
    receipts: 'Ricevute e fatture delle spese per cui richiedi l’agevolazione.',
    business: 'Ricavi e spese dell’attività con le relative fatture.',
    rental: 'Affitti incassati e ricevute delle spese sostenute per l’immobile.',
    investments: 'Riepiloghi annuali di interessi e dividendi.',
    keep: 'Conserva ricevute e documenti per {{years}} anni.',
  },
  questions: {
    resident: {
      title: 'Hai vissuto lì per la maggior parte del {{year}}?',
      info: 'In genere basta viverci per almeno metà dell’anno per avere la residenza fiscale.',
    },
    marital: {
      title: 'Stato civile',
    },
    disabled: {
      title: 'Hai una disabilità riconosciuta ufficialmente?',
    },
    incomeTypes: {
      title: 'Come guadagni?',
    },
    children: {
      title: 'Figli a carico',
    },
    hk_spouse: {
      title: 'Il tuo coniuge',
      info: 'L’agevolazione per coniugi spetta se il coniuge non ha uno stipendio o se scegliete la tassazione congiunta. Insieme non pagate mai di più. Se conviene, l’IRD calcola due imposte separate.',
      options: {
        none: 'Nessuno stipendio',
        separate: 'Tassazione separata',
        joint: 'Tassazione congiunta',
      },
    },
    hk_home: {
      title: 'La tua casa',
      info: 'L’affitto con contratto in regola con l’imposta di bollo conta se nessuno dei due possiede una casa a Hong Kong.',
      options: {
        rent: 'Sono in affitto',
        loan: 'Pago un mutuo per la casa',
        neither: 'Nessuna delle due',
      },
    },
    hk_sole_carer: {
      title: 'Ti occupi dei figli principalmente da solo?',
      info: 'Non vale se, anche solo per parte dell’anno, eri sposato e vivevi con il coniuge.',
    },
    hk_home_with_child: {
      title: 'Vive con te un figlio nato dal 25 ottobre 2023 in poi?',
      info: 'Per almeno sei mesi nell’anno. Aumenta il limite per l’affitto o gli interessi sul mutuo.',
    },
    hk_dependants: {
      title: 'Familiari a carico',
      info: 'Genitori e nonni tuoi o del coniuge che vivono a Hong Kong e che nessun altro dichiara a carico. Se non vivono con te, devi aver dato loro almeno 12.000 HK$ nell’anno.',
    },
    hk_insurance: {
      title: 'Assicurazione sanitaria volontaria (VHIS)',
      info: 'Tu, coniuge, figli, genitori, nonni, fratelli e sorelle coperti da una polizza certificata intestata a te o al coniuge.',
    },
    vn_region: {
      title: 'Zona salariale del luogo di lavoro',
      info: 'La zona del salario minimo determina su quale parte dello stipendio si calcola il contributo per la disoccupazione. Le grandi città rientrano per lo più nella zona I.',
    },
    vn_dependants: {
      title: 'Persone a carico',
      info: 'Figli sotto i 18 anni o studenti con reddito basso. Coniuge o genitori con reddito basso che hanno superato l’età lavorativa o non possono lavorare. Dopo la registrazione, ciascuno può essere a carico di un solo contribuente.',
    },
    kr_spouse: {
      title: 'Il coniuge ha un reddito basso o nullo?',
      info: 'Reddito annuo fino a 1 milione di ₩ o stipendio fino a 5 milioni di ₩. Dal 2027, rispettivamente 3 milioni e 7,5 milioni di ₩.',
    },
    kr_newly_wed: {
      title: 'Hai registrato il matrimonio nel {{year}}?',
    },
    kr_woman: {
      title: 'Sei una donna sposata o una capofamiglia con persone a carico?',
      info: 'Ti spetta una piccola deduzione aggiuntiva se il tuo reddito non supera 30 milioni di ₩.',
    },
    kr_expense_rate: {
      title: 'Percentuale semplificata di spesa per il tuo codice attività',
      info: 'Il 단순경비율 che Hometax mostra per il tuo codice; 64,1% per gli altri servizi alla persona. Vale con ricavi sotto 36 milioni di ₩ l’anno scorso, o sotto 75 milioni di ₩ al primo anno: altrimenti inserisci 0 e aggiungi le spese reali. Senza stipendio, le donazioni sono una di queste spese.',
    },
    kr_small_firm: {
      title: 'Agevolazione fiscale per dipendenti di piccole imprese',
      info: 'Solo se l’hai richiesta tramite il datore di lavoro. Scegli Giovani se all’assunzione avevi da 15 a 34 anni. Scegli Altro se hai almeno 60 anni, hai una disabilità o hai ripreso a lavorare dopo una pausa. Dal 2027 in alcune regioni Altro arriva fino al 90%, qui non conteggiato.',
      options: {
        none: 'Nessuna',
        youth: 'Giovani (90%)',
        other: 'Altro (70%)',
      },
    },
    kr_children: {
      title: 'Figli a carico',
      info: 'Fino a 20 anni con reddito basso. I figli con disabilità contano a qualsiasi età.',
    },
    kr_dependants: {
      title: 'Altre persone a carico',
      info: 'Familiari con reddito basso che nessun altro dichiara a carico.',
    },
    kr_home: {
      title: 'La tua casa',
      info: 'Affitto, prestito per la cauzione e risparmi per la casa contano solo se al 31 dicembre nessuno in famiglia possiede una casa.',
      options: {
        rent: 'Affitto mensile',
        jeonse: 'Jeonse, con un prestito',
        free: 'Nessuna casa, affitto o prestito',
        own: 'Casa di proprietà con mutuo',
        paid: 'Casa di proprietà senza mutuo',
      },
    },
    kr_mortgage_kind: {
      title: 'Il tuo mutuo',
      options: {
        both: 'Almeno 15 anni, tasso fisso e rimborso del capitale',
        one: 'Almeno 15 anni, una delle due condizioni',
        neither: 'Almeno 15 anni, nessuna delle due',
        short: 'Da 10 a 15 anni, tasso fisso o rimborso del capitale',
      },
    },
    th_spouse: {
      title: 'Il tuo coniuge',
      info: 'Con la dichiarazione congiunta si applicano gli stessi scaglioni alla somma dei redditi. Se guadagnate entrambi, raramente conviene.',
      options: {
        none: 'Nessun reddito',
        separate: 'Dichiarazione separata',
        joint: 'Ha un reddito, dichiara con me',
      },
    },
    th_senior: {
      title: 'Hai almeno 65 anni o una tessera di disabilità?',
    },
    th_spouse_senior: {
      title: 'Il tuo coniuge ha 65 anni o più, o ha una tessera di disabilità?',
    },
    th_trade: {
      title: 'Di cosa si occupa la tua attività?',
      info: 'Per la maggior parte delle attività puoi dedurre una percentuale forfettaria per le spese senza ricevute. Se le spese effettive sono maggiori, puoi usare quelle, ma non per i compensi da freelance: se ne deduce la metà, fino a 100.000 ฿ in totale con lo stipendio.',
      options: {
        shop: 'Commercio, ristorazione o trasporti',
        freelance: 'Compensi o provvigioni da freelance',
        profession: 'Diritto, ingegneria o contabilità',
        medicine: 'Medicina o belle arti',
        other: 'Altro',
      },
    },
    th_children: {
      title: 'Figli a carico',
      info: 'Sotto i 20 anni o fino a 25 se frequentano studi superiori, con reddito inferiore a 30.000 baht. Per l’ordine di nascita conta tutti i figli che hai avuto.',
    },
    th_dependants: {
      title: 'Altre persone a carico',
      info: 'Genitori di almeno 60 anni con reddito fino a 30.000 baht, a carico di un solo figlio. I suoceri contano se il coniuge non ha reddito.',
    },
    jp_age: {
      title: 'La tua età al 31 dicembre',
    },
    jp_spouse_pay: {
      title: 'Stipendio annuo del coniuge',
      info: 'Al lordo delle imposte. Inserisci 0 se non ha uno stipendio. La deduzione diminuisce oltre 1,69 milioni di ¥ e si azzera a 2,07 milioni di ¥.',
    },
    jp_spouse_70: {
      title: 'Il coniuge ha almeno 70 anni?',
    },
    jp_blue: {
      title: 'Come tieni la contabilità?',
      info: 'La dichiarazione blu richiede l’approvazione dell’ufficio delle imposte entro il 15 marzo dell’anno. Per affitti di meno di circa dieci stanze o cinque case, scegli la contabilità semplice. Dal 2027 la contabilità semplice non dà più nulla a un’attività che due anni prima ha incassato oltre 10 milioni di ¥.',
      options: {
        white: 'Dichiarazione bianca',
        simple: 'Blu, contabilità semplice',
        books: 'Blu, partita doppia',
        full: 'Blu, partita doppia ed e-Tax',
        ebooks: 'Blu, registri elettronici approvati ed e-Tax',
      },
    },
    jp_pension: {
      title: 'La tua posizione previdenziale',
      info: 'Determina quanto puoi versare in iDeCo.',
      options: {
        employee: 'Dipendente',
        companyPension: 'Dipendente con pensione aziendale',
        civilServant: 'Dipendente pubblico',
        selfEmployed: 'Lavoratore autonomo',
        spouse: 'Coniuge a carico',
      },
    },
    jp_family: {
      title: 'Familiari a carico per età',
      info: 'Familiari con reddito fino a 620.000 ¥ (stipendio fino a 1,36 milioni di ¥) al 31 dicembre. Escludi il coniuge.',
    },
    jp_student_pay: {
      title: 'Stipendio di un figlio tra 19 e 22 anni che supera il limite',
      info: 'La deduzione è piena fino a 1,59 milioni di ¥ e ridotta fino a 1,97 milioni di ¥. Se non ce n’è nessuno, lascia 0.',
    },
    jp_disability: {
      title: 'Disabilità tue e dei familiari in totale',
    },
    jp_widow: {
      title: 'Sei una donna senza partner dopo la morte del coniuge o un divorzio?',
      info: 'In caso di divorzio, solo se hai persone a carico.',
    },
    jp_working_student: {
      title: 'Studi e lavori?',
    },
    jp_home_loan: {
      title: 'Hai diritto alla detrazione per il mutuo?',
      info: 'Per un mutuo di almeno dieci anni sulla casa in cui vivi, se ti ci sei trasferito negli ultimi dieci anni, o 13 in alcuni casi.',
      options: {
        none: 'No',
        since2022: 'Ci vivo dal 2022 o da un anno successivo',
        before2022: 'Ci vivo dal 2021 o da prima',
      },
    },
    jp_loan_limit: {
      title: 'Limite del mutuo per la tua casa',
      info: 'Lo trovi nel certificato della detrazione. Se ti trasferisci nel 2026, il limite è di 45 milioni di ¥ per una casa nuova certificata, 35 milioni di ¥ per ZEH e 20 milioni di ¥ per lo standard energetico. È più alto per le giovani famiglie.',
    },
    tw_married: {
      title: 'Sei sposato?',
      info: 'I coniugi presentano un’unica dichiarazione. Si applica il metodo più conveniente per sommare i due redditi.',
    },
    tw_cost_rate: {
      title: 'Percentuale di spese per il lavoro autonomo',
      info: 'Senza contabilità si applicano spese forfettarie del 20% per programmatori e la maggior parte degli agenti, del 26% per agenti assicurativi, del 30% per avvocati, del 35% per commercialisti e del 45% per artisti dello spettacolo. Se superiori, contano le spese effettive. Per un piccolo negozio, inserisci tra gli altri redditi l’utile stabilito dall’ufficio delle imposte.',
    },
    tw_seniors: {
      title: 'Quanti di voi hanno almeno 70 anni?',
      info: 'Tu e il coniuge. Genitori e nonni si contano più sotto.',
    },
    tw_rents: {
      title: 'Vivi in affitto?',
      info: 'Il nucleo non deve possedere una casa, a meno che tu non affitti altrove per lavoro, studio o cure. L’affitto non conta più se un qualsiasi reddito è tassato al 20%, o i dividendi al 28%.',
    },
    tw_dependants: {
      title: 'Altri componenti del nucleo familiare',
      info: 'Genitori di almeno 60 anni e fratelli o sorelle minorenni, studenti o inabili al lavoro.',
    },
    gb_scotland: {
      title: 'La tua abitazione principale è in Scozia?',
    },
    gb_marriage: {
      title: 'Marriage Allowance',
      info: 'Chi guadagna meno, con un reddito fino a 12.570 £, può trasferire 1.260 £ di franchigia al coniuge o al partner dell’unione civile soggetto all’aliquota base.',
      options: {
        none: 'Non utilizzata',
        get: 'La ricevo',
        give: 'La cedo',
      },
    },
    gb_blind: {
      title: 'Hai un riconoscimento ufficiale di grave disabilità visiva?',
      info: 'In Scozia e in Irlanda del Nord, scegli Sì se non puoi svolgere un lavoro che richiede la vista.',
    },
    gb_pensioner: {
      title: 'Al 6 aprile {{year}} avevi superato l’età per la State Pension?',
    },
    gb_child_benefit: {
      title: 'Figli per cui ricevi il Child Benefit',
    },
    gb_higher_earner: {
      title: 'Guadagni più del partner?',
      info: 'Oltre 60.000 £, chi guadagna di più nella coppia restituisce parte del Child Benefit. Se vivi da solo, scegli Sì.',
    },
    age: {
      title: 'La tua età a fine {{year}}',
    },
    ie_status: {
      title: 'Come viene tassato il tuo reddito?',
      info: 'Di solito per i coniugi e le coppie unite civilmente si applica la tassazione congiunta sui due redditi.',
      options: {
        single: 'Single',
        joint: 'Insieme al coniuge',
        widowed: 'Vedovo/a',
      },
    },
    ie_landlord: {
      title: 'Benefici del Rental Income Relief?',
      info: 'Per gli affitti registrati presso l’RTB, se continui ad affittare per quattro anni.',
    },
    ie_side_income: {
      title:
        'Ciò che guadagni oltre allo stipendio supera 5.000 € al netto delle spese, o 30.000 € al lordo?',
      info: 'Allora presenti il Form 11. Sotto questa soglia Revenue preleva l’imposta tramite i tuoi crediti.',
    },
    ie_spouse_welfare: {
      title: 'Pensione statale del coniuge o altra prestazione sociale tassata',
    },
    ie_spouse_card: {
      title: 'Il tuo coniuge ha 70 anni o più, o una medical card con copertura completa?',
    },
    ie_medical_card: {
      title: 'Hai una medical card con copertura completa?',
      info: 'Riduce l’USC se il tuo reddito non supera 60.000 €.',
    },
    ie_home_carer: {
      title: 'Uno di voi assiste qualcuno in casa?',
      info: 'Un figlio, una persona di almeno 65 anni o una persona non autosufficiente, escluso il coniuge. Chi presta assistenza deve avere un reddito basso.',
    },
    ie_single_parent: {
      title: 'Cresci un figlio da solo?',
      info: 'Il figlio vive con te per più di metà dell’anno e non convivi con un partner.',
    },
    ie_people: {
      title: 'Quali di queste condizioni ti riguardano?',
    },
    us_resident: {
      title: 'Hai la cittadinanza statunitense, una green card o la residenza negli USA?',
      info: 'I cittadini e i titolari di green card presentano la dichiarazione ovunque vivano.',
    },
    us_spouse_plan: {
      title: 'Il tuo coniuge ha un piano pensionistico sul lavoro?',
      info: 'Se presentate dichiarazioni separate e avete vissuto separati tutto l’anno, scegli No.',
    },
    us_under_24: {
      title: 'Hai meno di 24 anni?',
      info: 'Sotto i 24 anni, la detrazione per il college viene pagata di rado oltre la tua imposta.',
    },
    us_status: {
      title: 'Tipo di dichiarazione',
      info: 'Capofamiglia: non sposato e a carico tuo più della metà delle spese di una casa condivisa con un figlio o un familiare. Il coniuge superstite con un figlio può scegliere «Congiunta» per due anni. Separata: se il coniuge detrae le spese, non hai la deduzione standard.',
      options: {
        single: 'Single',
        joint: 'Coniugi, dichiarazione congiunta',
        head: 'Capofamiglia',
        separate: 'Coniugi, dichiarazione separata',
      },
    },
    us_age: {
      title: 'La tua età al 31 dicembre',
    },
    us_work_plan: {
      title: 'Hai un piano pensionistico aziendale?',
      info: 'Lo indica la casella 13 del W-2. Per i redditi più alti riduce la deduzione per l’IRA.',
    },
    us_hsa: {
      title: 'Conto di risparmio sanitario (HSA)',
      info: 'Con un piano sanitario a franchigia elevata che copre te o la tua famiglia.',
      options: {
        none: 'Nessuno',
        self: 'Copre me',
        family: 'Copre la mia famiglia',
      },
    },
    au_resident: {
      title: 'Avevi la residenza fiscale in Australia?',
      info: 'Di solito basta viverci per almeno sei mesi. Con un visto vacanza-lavoro (417 o 462) scegli No, perché si applicano altre aliquote.',
    },
    au_age: {
      title: 'La tua età al 30 giugno',
    },
    au_new_rental: {
      title: 'Hai acquistato la casa che affitti dopo il 12 maggio 2026?',
      info: 'Dal 2027-28 puoi dedurre le perdite solo dagli affitti, salvo che la casa fosse di nuova costruzione.',
    },
    au_medicare: {
      title: 'Hai diritto a Medicare?',
      info: 'La maggior parte di chi ha un visto temporaneo non ne ha diritto. Una volta ottenuta la certificazione da Services Australia, non paga la Medicare levy.',
    },
    au_study_loan: {
      title: 'Prestito per gli studi ancora da rimborsare',
      info: 'HELP, VSL e altri prestiti per gli studi indicati nel tuo account ATO. Se non ne hai, lascia 0.',
    },
    au_partner: {
      title: 'Avevi un partner al 30 giugno?',
      info: 'Coniuge o convivente. Il suo reddito incide sulla Medicare levy e su alcune detrazioni.',
    },
    au_partner_income: {
      title: 'Reddito imponibile del partner',
    },
    au_family: {
      title: 'Famiglia e copertura sanitaria',
    },
    au_unused_super: {
      title: 'Limite super non utilizzato negli anni precedenti',
      info: 'Lo trovi su myGov. Vale solo se a fine giugno scorso il saldo super era inferiore a 500.000 $.',
    },
    au_zone: {
      title: 'Vivi in una zona remota?',
      info: 'Devi averci abitato stabilmente per più di metà dell’anno. Trovi la tua zona nell’elenco dell’ATO.',
      options: {
        none: 'No',
        a: 'Zona A',
        b: 'Zona B',
        special: 'Zona speciale',
      },
    },
    ca_province: {
      title: 'Provincia al 31 dicembre',
      info: 'Determina la tua imposta provinciale. Il Québec ha una dichiarazione propria (TP-1), quindi per il Québec qui si considera quella federale. In Alberta, Québec e Nunavut il beneficio per i lavoratori ha importi propri, qui non conteggiati.',
    },
    ca_age: {
      title: 'La tua età al 31 dicembre',
    },
    ca_pension: {
      title: 'Ricevi una pensione privata o pagamenti da un RRIF?',
      info: 'Indicala tra gli altri redditi. Prima dei 65 anni conta solo una pensione vitalizia di un piano del datore di lavoro.',
    },
    ca_student: {
      title: 'Hai studiato a tempo pieno per almeno 13 settimane?',
      info: 'Gli studenti a tempo pieno senza figli non hanno diritto al sussidio per i lavoratori.',
    },
    ca_disabled: {
      title: 'Ti è stata riconosciuta la detrazione per disabilità (T2201)?',
    },
    ca_partner: {
      title: 'Hai un coniuge o un convivente di fatto?',
    },
    ca_partner_income: {
      title: 'Reddito netto del partner',
      info: 'Rigo 23600 della sua dichiarazione. Inserisci 0 se non ha reddito.',
    },
    ca_partner_work: {
      title: 'Quanto ha guadagnato il tuo partner con il lavoro',
      info: 'Solo stipendio e utile. Conta per il beneficio per i lavoratori.',
    },
    ca_children: {
      title: 'Figli che vivono con te',
    },
    ca_rrsp_limit: {
      title: 'Limite di deduzione RRSP',
      info: 'Lo trovi nell’ultimo avviso di accertamento. Se lasci 0, si calcola sullo stipendio di quest’anno.',
    },
    ca_fhsa_room: {
      title: 'Quota FHSA inutilizzata dell’anno scorso',
      info: 'Si aggiunge al limite di quest’anno. Lascia 0 se hai aperto il conto quest’anno.',
    },
    ca_first_home: {
      title: 'Hai acquistato la prima casa nel {{year}}?',
      info: 'Né tu né il tuo partner avete abitato in una casa di vostra proprietà quest’anno né nei quattro anni precedenti.',
    },
    de_status: {
      title: 'Come presenti la dichiarazione?',
      info: 'I coniugi e i partner di un’unione registrata di solito pagano meno con la tassazione congiunta (Zusammenveranlagung).',
      options: {
        single: 'Da solo',
        joint: 'Insieme al coniuge',
      },
    },
    de_hebesatz: {
      title: 'Aliquota dell’imposta commerciale del tuo comune (Hebesatz)',
      info: 'Sulla tua cartella dell’imposta commerciale, per esempio 400%. Lascia 0 per una libera professione, che non la paga.',
    },
    de_turned_64: {
      title: 'In che anno hai compiuto 64 anni?',
      options: {
        no: 'Non ancora, o quest’anno',
      },
    },
    de_spouse_turned_64: {
      title: 'In che anno il tuo coniuge ha compiuto 64 anni?',
      options: {
        no: 'Non ancora, o quest’anno',
      },
    },
    de_church: {
      title: 'Paghi l’imposta ecclesiastica?',
      options: {
        none: 'No',
        south: 'Sì, in Baviera o nel Baden-Württemberg',
        other: 'Sì, in un altro Land',
      },
    },
    de_disability: {
      title: 'Grado di disabilità',
      info: 'Usa il grado indicato sul verbale. Per non autosufficienza o cecità valgono i codici H, Bl o TBl oppure il grado di assistenza 4 o 5.',
      options: {
        none: 'Nessuno',
        helpless: 'Non autosufficienza o cecità',
      },
    },
    de_private_health: {
      title: 'Assicurazione sanitaria privata',
    },
    de_benefits: {
      title: 'Indennità ricevute per congedo parentale, disoccupazione o malattia',
      info: 'Elterngeld, Arbeitslosengeld, Kurzarbeitergeld o Krankengeld. Sono esenti, ma aumentano l’aliquota sugli altri redditi.',
    },
    de_family: {
      title: 'Familiari a carico',
    },
    de_single_parent: {
      title: 'Cresci i figli senza altri adulti in casa?',
    },
    de_carer: {
      title: 'Assisti gratuitamente un familiare a casa?',
      info: 'Il grado di assistenza (Pflegegrad) della persona che assisti.',
      options: {
        none: 'No',
      },
    },
    fr_status: {
      title: 'Stato civile',
      info: 'I conviventi non sposati senza PACS presentano dichiarazioni separate.',
      options: {
        single: 'Single o divorziato/a',
        couple: 'Matrimonio o PACS',
        widowed: 'Vedovo/a',
      },
    },
    fr_trade: {
      title: 'Di cosa si occupa la tua attività?',
      info: 'Per le microimprese si tassa una quota fissa degli incassi, indipendentemente dalle spese.',
      options: {
        goods: 'Vendita di beni',
        services: 'Servizi',
        professions: 'Libera professione',
        books: 'Spese effettive (régime réel)',
      },
    },
    fr_maintenance_received: {
      title: 'Assegno di mantenimento ricevuto',
      info: 'Dei tuoi altri redditi, ciò che è arrivato come pension alimentaire. Il minimo della deduzione del dieci per cento vale solo per le pensioni di vecchiaia.',
    },
    fr_first_hire: {
      title: 'È il primo anno in cui assumi tu stesso un aiuto a casa?',
      info: 'Allora contano 3.000 € in più.',
    },
    fr_letting: {
      title: 'Come sono tassati gli affitti?',
      info: 'Si tassa una quota fissa dell’affitto, indipendentemente dalle spese, fino a 15.000 € l’anno per gli immobili non arredati e a 83.600 € per quelli arredati.',
      options: {
        bare: 'Non arredato, micro-foncier',
        furnished: 'Arredato, micro-BIC',
        books: 'Non arredato, spese reali (régime réel)',
        furnishedBooks: 'Arredato, spese reali (régime réel)',
      },
    },
    fr_home: {
      title: 'Dove vivi?',
      options: {
        mainland: 'Francia continentale o Corsica',
      },
    },
    fr_family: {
      title: 'Componenti del nucleo familiare',
      info: 'Figli sotto i 18 anni o studenti fino a 25 anni inclusi nella tua dichiarazione.',
    },
    fr_lone_parent: {
      title: 'Vivi da solo con loro?',
      info: 'Al 1° gennaio, senza partner (casella T).',
    },
    fr_low_tax: {
      title:
        'Nel 2025 hai percepito una pensione e la tua imposta per quell’anno era inferiore a 61 €?',
      info: 'In tal caso la deduzione del 10% sulle pensioni mantiene per il 2026 il vecchio limite, più alto.',
    },
    fr_raised_alone: {
      title: 'Hai cresciuto un figlio da solo per cinque anni?',
      info: 'E ora vivi da solo (casella L).',
    },
    fr_plan_ceiling: {
      title: 'Massimale del piano pensionistico',
      info: '«Plafond épargne retraite» sull’ultimo avviso d’imposta. Se lasci 0, si calcola sullo stipendio di quest’anno.',
    },
    nl_pensioner: {
      title: 'Hai raggiunto l’età per la pensione statale (AOW)?',
      info: '67 anni in quest’anno. Scegli Sì dall’anno successivo al tuo compleanno; nell’anno stesso hai anche il credito per anziani, non contato qui.',
    },
    nl_hours: {
      title: 'Dedichi 1.225 ore l’anno alla tua attività?',
      info: 'Per chi inizia, occorre non aver esercitato l’attività per almeno uno degli ultimi cinque anni e aver già richiesto l’agevolazione al massimo due volte.',
      options: {
        no: 'No',
        yes: 'Sì',
        starter: 'Sì, ho appena iniziato',
      },
    },
    nl_home_value: {
      title: 'Valore della casa di proprietà (WOZ)',
      info: 'Lo trovi nell’avviso annuale del comune. Se vivi in affitto, lascia 0.',
    },
    nl_annuity_room: {
      title: 'Quota disponibile per la rendita (jaarruimte)',
      info: 'Dal calcolatore della Belastingdienst. A 0, è il 30% del tuo reddito oltre un importo fissato; con una pensione aziendale il tuo margine è minore. Aggiungi il margine non usato degli anni precedenti (reserveringsruimte).',
    },
    nl_born_1945: {
      title: 'Sei nato prima del 1946?',
    },
    nl_partner_pensioner: {
      title: 'Il tuo partner ha raggiunto l’età della pensione statale (AOW)?',
    },
    nl_partner: {
      title: 'Hai un partner fiscale?',
      info: 'Il coniuge o una persona che vive al tuo indirizzo e con cui hai in comune un figlio, la casa, un testamento o una pensione.',
    },
    nl_partner_income: {
      title: 'Reddito annuo del partner',
    },
    pl_partner_pay: {
      title: 'Stipendio annuo del partner',
      info: 'Al lordo di imposte e contributi.',
    },
    nl_lower_earner: {
      title: 'Guadagni meno del tuo partner con il lavoro?',
      info: 'Allora il credito per genitori che lavorano è tuo. Se guadagnate uguale, va al più anziano dei due.',
    },
    nl_young_child: {
      title: 'Vive con te un figlio sotto i 12 anni?',
      info: 'Nato dopo l’inizio dell’anno di dodici anni fa e residente al tuo indirizzo per almeno sei mesi.',
    },
    es_region: {
      title: 'Regione al 31 dicembre',
      info: 'Metà dell’imposta spetta alla regione. Navarra e Paesi Baschi hanno un’imposta propria che qui non viene calcolata.',
    },
    es_filing: {
      title: 'Come presenti la dichiarazione?',
      info: 'La dichiarazione congiunta conviene soprattutto se uno dei due ha un reddito basso o nullo.',
      options: {
        single: 'Da solo',
        joint: 'Insieme al coniuge',
        parent: 'Come genitore solo, con i figli',
      },
    },
    es_letting: {
      title: 'Contratto di locazione',
      info: 'Parte dell’utile di una locazione abitativa è esente. L’esenzione può aumentare se riduci il canone o affitti a giovani in una zona ad alta tensione abitativa.',
      options: {
        before: 'Stipulato prima del 26 maggio 2023',
        since: 'Stipulato da quella data in poi',
        none: 'Uso non abitativo',
      },
    },
    es_family: {
      title: 'Familiari conviventi',
      info: 'Con reddito fino a 8.000 €. Figli sotto i 25 anni o con disabilità a qualsiasi età.',
    },
    es_halves: {
      title: 'Anche l’altro genitore li dichiara a carico?',
      info: 'Se i genitori presentano dichiarazioni separate, a ciascuno spetta la metà.',
    },
    es_mother: {
      title: 'Sei una madre con copertura previdenziale dalla nascita del figlio?',
      info: 'Almeno 30 giorni di copertura previdenziale o un sussidio alla nascita del figlio.',
    },
    es_large_family: {
      title: 'Titolo di famiglia numerosa',
      options: {
        none: 'Nessuno',
        general: 'Generale',
        special: 'Speciale',
      },
    },
    it_region: {
      title: 'Regione al 1° gennaio',
    },
    it_town_rate: {
      title: 'Aliquota dell’addizionale comunale',
      info: 'Trovi l’«Addizionale comunale» in busta paga o sul sito del Ministero dell’Economia e delle Finanze. Nella maggior parte dei comuni l’aliquota è dello 0,8%.',
    },
    it_town_free: {
      title: 'Soglia di esenzione comunale',
      info: 'Sotto la soglia non paghi l’addizionale comunale. Se la superi, si applica all’intero reddito. Inserisci 0 se non è prevista una soglia.',
    },
    pension_as_pay: {
      title: 'Ricevi una pensione invece di uno stipendio?',
      info: 'Inserisci la pensione come stipendio.',
    },
    it_regime: {
      title: 'Quale regime fiscale applichi alla tua attività?',
      info: 'Ordinario: sui ricavi al netto dei costi. Il regime forfettario applica il 15%, o il 5% nei primi cinque anni di una nuova attività.',
      options: {
        ordinary: 'Ordinario, come professionista',
        trade: 'Ordinario, come negozio o altra attività d’impresa',
        flat15: 'Forfettario al 15%',
        flat5: 'Forfettario al 5%',
      },
    },
    it_coefficient: {
      title: 'Coefficiente di redditività dell’attività',
      info: 'È la quota di ricavi o compensi soggetta a imposta nel regime forfettario. È del 78% per le professioni, del 40% per commercio e ristorazione e del 67% per la maggior parte delle altre attività.',
    },
    it_letting: {
      title: 'Come sono tassati i canoni di locazione?',
      options: {
        flat: 'Cedolare secca',
        agreed: 'Cedolare secca a canone concordato',
        ordinary: 'Tassazione ordinaria con gli altri redditi',
      },
    },
    it_tenant: {
      title: 'Vivi in affitto nell’abitazione principale?',
      info: 'Per il trasferimento di lavoro devi essere un dipendente che negli ultimi tre anni ha trasferito la residenza in un’altra regione a oltre 100 km di distanza. Per i giovani vale dai 20 ai 30 anni, nei primi quattro anni di locazione.',
      options: {
        none: 'No',
        free: 'Sì, a canone libero',
        agreed: 'Sì, a canone concordato',
        moved: 'Sì, ho trasferito la residenza per lavoro',
        young: 'Sì, come giovane inquilino',
      },
    },
    it_tenant_rent: {
      title: 'Affitto che paghi in un anno',
    },
    it_before_2025: {
      title: 'Quali di questi sono precedenti al 2025?',
      info: 'Con un reddito superiore a 75.000 € restano fuori dal limite delle spese. La ristrutturazione pagata prima del 2025 dà la detrazione del 50% per qualsiasi abitazione.',
      options: {
        mortgage: 'Il mutuo per la tua casa',
        insurance: 'La tua assicurazione sulla vita o contro gli infortuni',
        renovation: 'Quanto hai pagato per la ristrutturazione',
      },
    },
    it_spouse: {
      title: 'Il coniuge ha un reddito non superiore a 2.840,51 €?',
    },
    it_family: {
      title: 'Familiari a carico',
      info: 'Figli con reddito fino a 4.000 € fino a 24 anni, o fino a 2.840,51 € oltre quell’età. Un figlio con disabilità di 30 anni o più conta con quelli da 21 a 29 anni. Genitori conviventi con basso reddito. I familiari all’estero contano solo per i cittadini UE o SEE.',
    },
    it_whole: {
      title: 'Richiedi il 100% della detrazione per figli a carico?',
      info: 'I genitori si dividono la detrazione al 50% oppure la richiede per intero il genitore con il reddito più alto.',
    },
    pt_place: {
      title: 'Dove vivi?',
      options: {
        mainland: 'Portogallo continentale',
      },
    },
    pt_town_rate: {
      title: 'Quota d’imposta del tuo comune',
      info: 'I comuni trattengono fino al 5% e possono restituirne una parte. Trovi l’aliquota su Portal das Finanças. Con il 5% non ricevi alcuna restituzione.',
    },
    pt_filing: {
      title: 'Come presenti la dichiarazione?',
      info: 'Le coppie possono scegliere ogni anno tra le due modalità.',
      options: {
        single: 'Single',
        joint: 'Insieme al coniuge',
        separate: 'Coniugi, dichiarazione separata',
      },
    },
    pt_age: {
      title: 'La tua età al 1° gennaio',
    },
    pt_jovem: {
      title: 'IRS Jovem',
      info: 'Fino a 35 anni, e non nella dichiarazione dei genitori. Conta gli anni in cui hai avuto un reddito da lavoro tuo. Non con i regimi per chi si è trasferito in Portogallo.',
      options: {
        none: 'No',
        first: '1° anno',
        second: 'Dal 2° al 4° anno',
        fifth: 'Dal 5° al 7° anno',
        eighth: 'Dall’8° al 10° anno',
      },
    },
    pt_trade: {
      title: 'Di cosa si occupa la tua attività?',
      options: {
        professions: 'Professione inclusa nell’elenco',
        services: 'Altri servizi',
        sales: 'Vendite, ristorazione o alberghi',
      },
    },
    pt_started: {
      title: 'Anno di attività',
      options: {
        first: '1°',
        second: '2°',
        later: 'Dal 3° in poi',
      },
    },
    pt_lease: {
      title: 'Cosa dai in affitto?',
      options: {
        moderate: 'Abitazione, fino a 2.300 € al mese',
        usual: 'Abitazione, altro canone',
        five: 'Abitazione, contratto di almeno 5 anni',
        ten: 'Abitazione, contratto di almeno 10 anni',
        twenty: 'Abitazione, contratto di almeno 20 anni',
        other: 'Immobile non abitativo',
      },
    },
    pt_disability: {
      title: 'Disabilità certificata',
      options: {
        none: 'Nessuna o inferiore al 60%',
      },
    },
    pt_spouse_disability: {
      title: 'Disabilità certificata del coniuge',
      options: {
        none: 'Nessuna o inferiore al 60%',
      },
    },
    pt_family: {
      title: 'Componenti del nucleo familiare',
      info: 'Figli fino a 25 anni con reddito non superiore al salario minimo. Genitori conviventi con pensione minima.',
    },
    pt_lone_parent: {
      title: 'Il tuo nucleo familiare ha un solo genitore?',
    },
    id_method: {
      title: 'Come viene tassata la tua attività?',
      info: 'Norma e l’imposta dello 0,5% valgono per vendite fino a 4,8 miliardi di Rp l’anno. Per Norma devi avvisare DJP entro il 31 marzo dello stesso anno. L’imposta dello 0,5% sulle vendite oltre 500 milioni di Rp è per piccoli negozi e attività artigianali, escluse le professioni.',
      options: {
        norma: 'Norma, quota fissa di utile',
        books: 'Contabilità, ricavi al netto delle spese',
        final: 'Imposta per piccole imprese allo 0,5%',
      },
    },
    id_norma: {
      title: 'Aliquota Norma per la tua attività',
      info: 'DJP fissa la quota di utile per professione e città. È del 50% per la maggior parte delle professioni e di circa il 30% per design e insegnamento.',
    },
    id_family: {
      title: 'Persone a carico al 1° gennaio',
      info: 'Fino a tre tra figli, genitori e suoceri senza reddito. Fratelli e sorelle non contano.',
    },
    ph_job: {
      title: 'Il tuo lavoro',
      options: {
        private: 'Azienda privata',
        government: 'Pubblica amministrazione',
        minimum: 'Salario minimo',
      },
    },
    ph_regime: {
      title: 'Come viene tassata la tua attività?',
      info: 'Si sceglie nel primo trimestre, per tutto l’anno. Oltre 3 milioni di ₱ di vendite l’aliquota dell’8% decade e valgono quelle ordinarie: scegli allora «Spese analitiche». Con gli altri due paghi anche ogni trimestre l’imposta del 3% sulle vendite, salvo che tu sia registrato all’IVA. Le case affittate fino a 15.000 ₱ al mese ne sono esenti.',
      options: {
        eight: '8% delle vendite',
        standard: 'Deduzione forfettaria del 40% delle vendite',
        itemised: 'Spese analitiche',
      },
    },
    pl_relief: {
      title: 'Una parte dello stipendio è esente?',
      info: 'Sono esenti fino a 85.528 zł di stipendio se hai meno di 26 anni, nei quattro anni dopo il rientro in Polonia, se hai almeno quattro figli o se lavori oltre l’età pensionabile senza percepire la pensione.',
      options: {
        none: 'No',
        youth: 'Ho meno di 26 anni',
        return: 'Sono rientrato in Polonia',
        large: 'Ho almeno quattro figli',
        senior: 'Lavoro oltre l’età pensionabile',
      },
    },
    pl_commutes: {
      title: 'Vivi in un comune diverso da quello in cui lavori?',
      info: 'Senza ricevere un’indennità per questo dal datore di lavoro.',
    },
    pl_several_jobs: {
      title: 'Hai più di un lavoro contemporaneamente?',
    },
    pl_regime: {
      title: 'Come viene tassata la tua attività?',
      options: {
        scale: 'Per scaglioni, 12% e 32%',
        flat: 'Aliquota fissa del 19%',
        lump: 'Forfettario sui ricavi (ryczałt)',
      },
    },
    pl_lump_rate: {
      title: 'La tua aliquota ryczałt',
      info: '8,5% per la maggior parte dei servizi, 12% per l’informatica, 3% per il commercio e fino al 17% per le professioni.',
    },
    pl_disabled: {
      title: 'Tu, o una persona a tuo carico, avete un certificato di disabilità?',
      info: 'Oppure una pensione di invalidità. Puoi richiedere l’agevolazione per il coniuge, un genitore, un fratello o una sorella con reddito basso. La disabilità di un figlio si indica più avanti.',
    },
    pl_filing: {
      title: 'Come presenti la dichiarazione?',
      info: 'Se la tua attività è tassata al 19% o con il ryczałt, non puoi scegliere nessuna delle due forme di dichiarazione congiunta.',
      options: {
        single: 'Da solo',
        joint: 'Insieme al coniuge',
        parent: 'Come genitore solo',
      },
    },
    pl_married: {
      title: 'Sei stato sposato tutto l’anno?',
      info: 'Con un figlio, il reddito di entrambi decide l’agevolazione per il figlio.',
    },
    pl_children: {
      title: 'Figli per cui richiedi l’agevolazione',
      info: 'Minorenni o studenti sotto i 25 anni con reddito basso. I genitori possono ripartire l’agevolazione come preferiscono.',
    },
    se_town_rate: {
      title: 'Aliquota dell’imposta comunale',
      info: 'Somma le aliquote del comune e della regione in cui vivevi il 1° novembre dell’anno precedente. La media è del 32,38%.',
    },
    se_church_rate: {
      title: 'Contributo ecclesiastico',
      info: 'Circa l’1% per i membri della Chiesa di Svezia. Se non ne fai parte, lascia 0.',
    },
    se_senior: {
      title: 'Sei nato nel 1959 o prima?',
    },
    se_benefits: {
      title: 'Indennità di malattia, congedo parentale o disoccupazione',
      info: 'Quanto hai ricevuto nell’anno da Försäkringskassan o dalla tua a-kassa, al lordo delle imposte.',
    },
    se_work_pension: {
      title: 'Il datore di lavoro versa contributi per la tua pensione?',
      info: 'I tuoi versamenti previdenziali contano solo se il datore di lavoro non versa per te, oppure dagli utili di un’attività.',
    },
    se_house_fee: {
      title: 'Tributo immobiliare sulla casa',
      info: 'La tua quota, indicata nella dichiarazione precompilata. Per un appartamento lascia 0.',
    },
    se_place: {
      title: 'Dove vivi?',
      info: 'Il contributo per la sepoltura è più basso a Stoccolma. Alcuni comuni del nord e dell’entroterra hanno una riduzione regionale dell’imposta: consulta l’elenco di Skatteverket.',
      options: {
        elsewhere: 'Altrove in Svezia',
        stockholm: 'Nel comune di Stoccolma',
        north: 'In un comune con la riduzione',
      },
    },
    no_resident: {
      title: 'Sei tassato come residente?',
      info: 'Di solito basta vivere in Norvegia per più di metà dell’anno. Se aderisci al regime PAYE al 25% per lavoratori stranieri, scegli No. Non ci sono dichiarazioni da presentare né agevolazioni da richiedere.',
    },
    no_north: {
      title: 'Vivi nel Finnmark o nel Nord-Troms?',
      info: 'Al 1° gennaio, nel Finnmark o a Karlsøy, Kvænangen, Kåfjord, Lyngen, Nordreisa, Skjervøy o Storfjord.',
    },
    no_drawn: {
      title: 'Sei stato sorteggiato per la deduzione sperimentale sul lavoro?',
      info: 'Per «Arbeidsfradrag for unge» sono state estratte a sorte alcune persone nate dal 1991 al 2006. Te lo comunica Skatteetaten.',
    },
    no_state_pension: {
      title: 'Percepisci una pensione pubblica di vecchiaia?',
      info: 'Una pensione di Nav (alderspensjon) o un’AFP per dipendenti pubblici.',
    },
    no_family: {
      title: 'Figli che vivono con te',
    },
    no_halves: {
      title: 'Dividi con l’altro genitore la deduzione per la cura dei figli?',
      info: 'I genitori conviventi hanno un unico limite e lo dividono a metà, salvo diverso accordo.',
    },
    dk_town_rate: {
      title: 'Aliquota dell’imposta comunale',
      info: 'La trovi sulla forskudsopgørelse. Nel 2026 la media è del 25,05%.',
    },
    dk_church_rate: {
      title: 'Aliquota dell’imposta ecclesiastica',
      info: 'Circa lo 0,87% per i membri della Chiesa nazionale. Se non ne fai parte, lascia 0.',
    },
    dk_letting: {
      title: 'Cosa dai in affitto?',
      info: 'Per affitti sotto i quattro mesi un importo fisso è esente e il 60% del resto è tassato. Un immobile in cui non vivi è tassato come un’attività; gli interessi del mutuo vanno tra gli interessi sui prestiti.',
      options: {
        platform: 'Casa mia, tramite una piattaforma',
        private: 'Casa mia, direttamente',
        other: 'Un immobile in cui non vivo',
      },
    },
    dk_work_pension: {
      title: 'Contributi pensionistici in busta paga',
      info: 'La somma delle quote annuali tue e del datore di lavoro, indicata in busta paga. Aumenta le deduzioni per lavoro.',
    },
    dk_near_pension: {
      title: 'Raggiungerai l’età pensionabile entro 15 anni?',
    },
    dk_born: {
      title: 'Anno di nascita',
      info: 'Determina la deduzione aggiuntiva per chi è vicino all’età pensionabile.',
      options: {
        other: 'Altro anno',
      },
    },
    dk_pensioner: {
      title: 'Sei in pensione?',
      info: 'Con folkepension, førtidspension, seniorpension o tidlig pension. Da sola, una pensione aziendale o privata non conta.',
    },
    dk_family: {
      title: 'Figli',
    },
    dk_single_parent: {
      title: 'Ricevi l’assegno supplementare per figli di genitori soli?',
      info: '«Ekstra børnetilskud» per tutto l’anno.',
    },
    tr_declared: {
      title: 'Devi dichiarare lo stipendio?',
      info: 'Se hai almeno due datori di lavoro e, escludendone uno, gli altri ti hanno versato complessivamente più di 400.000 TL di retribuzione imponibile nel 2026 (circa 511.000 TL nel 2027). Oppure se il totale supera 5.300.000 TL (circa 6.774.000 TL).',
    },
    tr_abroad: {
      title: 'Hai redditi esteri o dividendi elevati?',
      info: 'Allora devi dichiararli a marzo.',
    },
    tr_trade: {
      title: 'Che tipo di attività hai?',
      info: 'Escludi gli utili con il metodo semplificato (basit usul) e i redditi da contenuti o app incassati sul conto bancario che trattiene il 15%: non sono tassati ulteriormente.',
      options: {
        trader: 'Commercio o artigianato',
        freelance: 'Libera professione',
      },
    },
    tr_disability: {
      title: 'Grado di disabilità',
      info: 'Il tuo o quello di una persona a carico, da un certificato riconosciuto che attesti una riduzione della capacità lavorativa dell’80%, del 60% o del 40%.',
      options: {
        none: 'Nessuno',
        first: 'Primo grado',
        second: 'Secondo grado',
        third: 'Terzo grado',
      },
    },
    tr_young: {
      title: 'È la tua prima attività, avviata prima dei 29 anni e negli ultimi tre anni?',
      info: 'Allora una parte fissa del suo utile è esente da imposta ogni anno.',
    },
    tr_letting: {
      title: 'Quali spese deduci dagli affitti?',
      info: 'Scegliere il quindici per cento fisso ti vincola per due anni. Gli interessi di un prestito per una casa che affitti non contano come spesa.',
      options: {
        flat: 'Forfettarie al 15%',
        actual: 'Spese effettive',
      },
    },
    tr_punctual: {
      title: 'Da tre anni presenti la dichiarazione e paghi nei termini?',
      info: 'In tal caso hai diritto a una detrazione del 5% sull’imposta dell’attività.',
    },
    ua_trade: {
      title: 'Come viene tassata la tua attività?',
      info: 'I contributi sociali (ЄСВ) si versano a parte e qui non sono contati. Per i gruppi 1 e 2 si usa il massimo che un comune può chiedere.',
      options: {
        group3: 'Imposta unica, gruppo 3 (5% e contributo dell’1%)',
        group3vat: 'Imposta unica, gruppo 3 con IVA (3% e contributo dell’1%)',
        group2: 'Imposta unica, gruppo 2 (importo fisso)',
        group1: 'Imposta unica, gruppo 1 (importo fisso)',
        general: 'Regime generale',
        professional: 'Libera professione',
      },
    },
    ua_abroad: {
      title: 'Hai redditi esteri?',
      info: 'Allora devi presentare la dichiarazione entro il 30 aprile.',
    },
    ua_work: {
      title: 'Chi ti paga lo stipendio?',
      info: 'La paga di servizio (грошове забезпечення) non dà diritto a un rimborso d’imposta.',
      options: {
        job: 'Un datore di lavoro',
        military: 'Servizio militare',
        police: 'Polizia o soccorso',
      },
    },
    ua_displaced: {
      title: 'Sei sfollato, combattente o hai una disabilità dovuta alla guerra?',
      info: 'Allora l’affitto conta, quando né tu né il coniuge, i genitori o i figli possedete una casa fuori dai territori occupati né ricevete sussidi per la casa.',
    },
    ua_family: {
      title: 'Assicurazione sulla vita per i familiari',
    },
    br_senior: {
      title: 'Hai almeno 65 anni e percepisci una pensione?',
      info: 'Una parte della pensione è esente dal mese in cui hai compiuto 65 anni.',
    },
    br_joint: {
      title: 'Presenti una dichiarazione congiunta con il coniuge?',
      info: 'I due redditi sono soggetti a un’unica scala di aliquote, quindi di solito conviene presentare due dichiarazioni.',
    },
    br_family: {
      title: 'Persone a carico',
      info: 'Figli fino a 21 anni o fino a 24 se studiano e genitori con reddito basso. Ciascuno può figurare in una sola dichiarazione.',
    },
    mx_letting: {
      title: 'Quali spese deduci dagli affitti?',
      options: {
        blind: '35% forfettario, senza ricevute',
        actual: 'Spese effettive, con fatture',
      },
    },
    mx_pupils: {
      title: 'Alunni di scuole private',
      info: 'Tu, il coniuge, i genitori, i figli o i nipoti in linea diretta con reddito inferiore a un’UMA annua (42.794,64 pesos nel 2026).',
    },
    mx_family: {
      title: 'Familiari di cui sostieni le spese',
    },
    in_regime: {
      title: 'Regime fiscale',
      info: 'Il nuovo regime è quello standard e ammette quasi nessuna agevolazione. Il vecchio si sceglie in una dichiarazione presentata nei termini. Con un’attività, poi resta e si può lasciare una sola volta.',
      options: {
        best: 'Il più conveniente',
        new: 'Nuovo regime',
        old: 'Vecchio regime',
      },
    },
    in_age: {
      title: 'La tua età al 31 marzo',
    },
    in_trade: {
      title: 'Come viene tassata la tua attività?',
      info: 'Una piccola attività può considerare come utile una quota fissa dei ricavi, senza libri contabili: professioni fino a 50 lakh ₹, altre fino a 2 crore ₹, oppure 75 lakh ₹ e 3 crore ₹ con al massimo il 5% in contanti. Le professioni sono diritto, medicina, ingegneria, architettura, contabilità, consulenza tecnica, design d’interni, informatica, segreteria societaria e cinema. Per il lavoro a provvigione o di agenzia servono i libri contabili.',
      options: {
        profession: 'Professione, 50% degli incassi',
        online: 'Commercio, incassi tramite banca, 6%',
        cash: 'Commercio, incassi in contanti, 8%',
        books: 'Contabilità, incassi al netto delle spese',
      },
    },
    in_disability: {
      title: 'Hai un certificato di disabilità?',
      options: {
        none: 'No',
        some: 'Almeno il 40%',
        severe: 'Almeno l’80%',
      },
    },
    in_dependant: {
      title: 'Hai a carico una persona con disabilità?',
      options: {
        none: 'No',
        some: 'Almeno il 40%',
        severe: 'Almeno l’80%',
      },
    },
    in_senior_spouse: {
      title: 'Il coniuge ha almeno 60 anni?',
    },
    in_senior_parents: {
      title: 'Almeno uno dei tuoi genitori ha 60 anni o più?',
    },
    in_basic: {
      title: 'Paga base e indennità di carovita',
      info: 'Importo annuo in busta paga. Se lasci 0, si usa metà dello stipendio.',
    },
    in_hra: {
      title: 'Indennità di affitto (HRA)',
      info: 'Importo annuo incluso nello stipendio. Se non la ricevi, lascia 0. In tal caso per l’affitto vale un’altra regola.',
    },
    in_metro: {
      title: 'Vivi in affitto in una delle otto grandi città?',
      info: 'Mumbai, Delhi, Kolkata, Chennai, Hyderabad, Pune, Ahmedabad o Bengaluru.',
    },
    in_government: {
      title: 'Lavori per lo Stato?',
    },
    cn_trade: {
      title: 'Che tipo di reddito produce la tua attività?',
      info: 'Il conguaglio dei compensi per servizi (劳务报酬) avviene insieme allo stipendio. Le imprese individuali (个体工商户) presentano una dichiarazione separata e per ora pagano metà imposta; un socio o il titolare di un’impresa a proprietario unico paga il doppio di quanto indicato.',
      options: {
        fees: 'Compensi per servizi',
        trader: 'Impresa individuale (个体工商户)',
      },
    },
    cn_rent: {
      title: 'Vivi in affitto nella città in cui lavori?',
      info: 'Né tu né il coniuge possedete una casa in quella città e nessuno dei due richiede l’agevolazione per il mutuo quest’anno. L’importo dipende dalla città.',
      options: {
        none: 'No',
        big: 'Municipalità, capoluogo di provincia o città come Shenzhen',
        middle: 'Altra città con oltre un milione di residenti registrati',
        small: 'Città più piccola',
      },
    },
    cn_loan: {
      title: 'Stai rimborsando un mutuo per la prima casa?',
      info: 'Per un massimo di 240 mesi e per una sola casa nell’arco della vita. Metà ciascuno se entrambi avete acquistato casa prima del matrimonio.',
      options: {
        none: 'No',
        full: 'Sì, richiedo l’intero importo',
        half: 'Sì, richiediamo metà ciascuno',
      },
    },
    cn_study: {
      title: 'Stai studiando?',
      info: 'Un corso di laurea conta per un massimo di 48 mesi, una certificazione nell’anno di rilascio.',
      options: {
        none: 'No',
        degree: 'Corso di laurea',
        certificate: 'Certificazione professionale',
        both: 'Entrambi',
      },
    },
    cn_let: {
      title: 'Cosa dai in affitto?',
      options: {
        home: 'Una casa',
        shop: 'Un negozio, un ufficio o un posto auto',
      },
    },
    cn_months: {
      title: 'Mesi che non contano nel {{year}}',
      info: 'Ogni importo si calcola per mese: un affitto dall’inizio del contratto, un mutuo dalla prima rata, un figlio dalla nascita, un genitore dal mese in cui compie 60 anni. Se conta tutto l’anno, lascia 0.',
    },
    cn_children: {
      title: 'Figli, dalla nascita alla fine degli studi a tempo pieno',
      info: 'Dottorato incluso. Un genitore richiede l’intero importo oppure ciascuno ne richiede metà.',
    },
    cn_elders: {
      title: 'Almeno uno dei tuoi genitori ha 60 anni o più?',
    },
    cn_siblings_question: {
      title: 'Chi altro contribuisce a mantenerli?',
      info: 'Qui l’importo si divide in parti uguali. Potete concordare quote diverse, fino a 1.500 ¥ al mese a testa.',
    },
    nz_supported: {
      title: 'Hai ricevuto un sussidio o NZ Super? Uno di voi ha ricevuto Working for Families?',
      info: 'La pensione per veterani equivale a NZ Super. In questi casi non spetta l’Independent Earner Tax Credit. Qui non si calcola Working for Families.',
    },
    nz_childcare: {
      title: 'Paghi per la cura di un figlio fino a 5 anni?',
      info: 'Presso un centro autorizzato per la prima infanzia o un kōhanga reo.',
    },
    nz_partner_income: {
      title: 'Reddito annuo del partner',
      info: 'FamilyBoost considera il reddito del nucleo familiare. Inserisci 0 se il partner non ha reddito.',
    },
    jp_single_parent: {
      title: 'Mantieni un figlio da solo?',
      info: 'Un figlio di qualsiasi età con reddito fino a 620.000 ¥, se non convivi con un partner.',
    },
    au_pension: {
      title: 'Ricevi l’Age Pension?',
      info: 'Hai i requisiti anche se solo il reddito o il patrimonio ti impediscono di riceverla. Da questo dipendono la detrazione per anziani e lo sconto sull’assicurazione sanitaria.',
      options: {
        paid: 'Sì, la ricevo',
        qualify: 'No, ma ho i requisiti',
        no: 'No, non ho i requisiti',
      },
    },
    au_partner_senior: {
      title: 'Anche il partner ha i requisiti per l’Age Pension?',
      info: 'In tal caso la parte della detrazione per anziani che il partner non usa passa a te.',
    },
    es_loyal_giver: {
      title: 'Negli ultimi due anni hai donato lo stesso importo agli stessi enti ogni anno?',
      info: 'Allora il 45% di una donazione sopra 250 € si detrae dall’imposta, non il 40%.',
    },
    es_disability: {
      title: 'Hai un certificato di disabilità?',
      options: {
        none: 'No',
        some: 'Dal 33% al 64%',
        help: 'Dal 33% al 64%, con necessità di assistenza',
        severe: 'Almeno il 65%',
      },
    },
    es_spouse_age: {
      title: 'Età del coniuge al 31 dicembre',
    },
    es_spouse_disability: {
      title: 'Il coniuge ha un certificato di disabilità?',
      options: {
        none: 'No',
        some: 'Dal 33% al 64%',
        help: 'Dal 33% al 64%, con necessità di assistenza',
        severe: 'Almeno il 65%',
      },
    },
    es_disabled_family: {
      title: 'Qualcuno di loro ha una disabilità?',
    },
    no_drawing: {
      title: 'Quale percentuale della pensione percepisci?',
      info: 'Il tuo uttaksgrad presso Nav.',
    },
    us_spouse_age: {
      title: 'Età del coniuge al 31 dicembre',
    },
    id_marital: {
      title: 'Stato civile al 1° gennaio',
      info: 'Per la moglie con un solo datore di lavoro l’imposta resta separata e definitiva. Il suo reddito si somma al tuo se ha un’attività o più datori di lavoro. Se ciascuno presenta la propria dichiarazione, per separazione dei beni (PH) o per scelta della moglie (MT), l’imposta sui due redditi si divide in proporzione al reddito di ciascuno.',
      options: {
        single: 'Single',
        apart: 'Coniugato/a, senza cumulo dei redditi',
        wife: 'Donna sposata, solo il mio stipendio',
        added: 'Coniugato/a, entrambi i redditi in un’unica dichiarazione',
        split: 'Coniugato/a, ciascuno con la propria dichiarazione',
      },
    },
    id_spouse_net: {
      title: 'Reddito netto annuo del coniuge',
      info: 'Al netto delle spese di lavoro e dei contributi pensionistici, come nella sua dichiarazione.',
    },
    id_spouse_pay: {
      title: 'L’altro reddito deriva da lavoro dipendente?',
      info: 'Per un’attività scegli No e inserisci l’utile.',
    },
    id_borne: {
      title: 'Lo Stato paga l’imposta sul tuo stipendio?',
      info: 'PPh 21 DTP nel 2026 per tessile, abbigliamento, calzature, pelletteria, mobili e turismo, con stipendi fino a 10 milioni di Rp al mese.',
    },
    se_born_1959: {
      title: 'Sei nato nel 1959?',
      info: 'In tal caso nel 2026 la tua attività paga i contributi per intero. Scegli No se hai percepito la pensione statale per intero tutto l’anno.',
    },
    tr_high_income: {
      title: 'Il tuo reddito complessivo supera il limite per l’esenzione sugli affitti?',
      info: '1.500.000 TL lordi nel 2026, circa 1.917.000 TL nel 2027. Contano anche stipendi, interessi e pensioni.',
    },
    vn_trade: {
      title: 'Di cosa si occupa la tua attività?',
      options: {
        services: 'Servizi',
        goods: 'Vendita di beni',
        production: 'Produzione o trasporti',
        digital: 'Contenuti digitali, noleggio di beni, provvigioni di agenzia',
        other: 'Altro',
      },
    },
    ca_oas: {
      title: 'Old Age Security ricevuta',
      info: 'Casella 18 del T4A(OAS). Indicala anche tra gli altri redditi. Con un reddito netto superiore a 95.323 $ nel 2026, o a 97.801 $ nel 2027, ne restituisci una parte.',
    },
    ie_spouse_65: {
      title: 'Il coniuge ha almeno 65 anni?',
    },
    ie_bereaved: {
      title: 'Quando hai perso il coniuge?',
      info: 'Se hai figli, ti spetta una detrazione aggiuntiva per i cinque anni successivi.',
      options: {
        longer: 'Più di cinque anni fa',
        same: 'Nel {{year}}',
        one: 'L’anno prima',
        two: 'Due anni prima',
        three: 'Tre anni prima',
        four: 'Quattro anni prima',
        five: 'Cinque anni prima',
      },
    },
    it_bonus_paid: {
      title: 'Il datore di lavoro ha erogato i bonus per i redditi più bassi?',
      info: 'Cerca «Trattamento integrativo» e «somma aggiuntiva» in busta paga. I lavoratori domestici, per i quali il datore di lavoro non opera ritenute, li ricevono in dichiarazione.',
    },
    ie_welfare: {
      title: 'Pensione statale o altre prestazioni tassate',
      info: 'Importo dell’anno. È tassato, ma senza USC e PRSI.',
    },
    ie_part_time: {
      title: 'Tutti questi corsi sono part-time?',
    },
  },
  options: {
    single: 'Celibe/nubile',
    married: 'Sposato/a',
    divorced: 'Divorziato/a',
    widowed: 'Vedovo/a',
    salary: 'Stipendio',
    business: 'Attività o libera professione',
    rental: 'Affitti',
    investment: 'Dividendi e interessi',
  },
  counts: {
    child_under: 'Sotto i {{age}} anni',
    child_between: 'Da {{from}} a {{to}} anni',
    child_disabled: 'Con disabilità',
    hk_children_older: 'Figli più grandi',
    hk_children_young: 'Nati in questo anno fiscale o nel precedente',
    hk_parents60_home: 'Genitori di almeno 60 anni conviventi',
    hk_parents60: 'Genitori di almeno 60 anni non conviventi',
    hk_parents55_home: 'Genitori da 55 a 59 anni conviventi',
    hk_parents55: 'Genitori da 55 a 59 anni non conviventi',
    hk_siblings: 'Fratelli e sorelle non sposati',
    hk_care_homes: 'Genitori in casa di riposo con retta a tuo carico',
    hk_disabled_dependants: 'Di tutti questi, quanti con disabilità',
    hk_insured: 'Persone assicurate',
    dependants: 'Persone a carico',
    kr_children_older: 'Nati entro il 2016',
    kr_children_younger: 'Nati dal 2017',
    kr_newborns: 'Nati o adottati in questo anno fiscale',
    kr_parents: 'Genitori, fratelli o sorelle di almeno 60 anni',
    kr_seniors: 'Persone di almeno 70 anni, te compreso',
    kr_disabled: 'Persone con disabilità o malattie gravi, te compreso',
    kr_university: 'Familiari all’università, qualunque sia il loro reddito',
    th_children_first: 'Figli',
    th_children_later: 'Dal secondo figlio in poi, nati dal 2018',
    th_parents: 'Genitori',
    th_disabled_people: 'Persone con disabilità che assisti',
    jp_elders: 'Almeno 70 anni',
    jp_elders_home: 'Genitori di almeno 70 anni conviventi',
    jp_disabled: 'Con disabilità',
    jp_severe: 'Con disabilità grave',
    jp_severe_home: 'Familiari conviventi con disabilità grave',
    tw_preschool: 'Figli fino a 6 anni',
    tw_minors: 'Figli da 7 a 17 anni',
    tw_students: 'Figli all’università',
    tw_others: 'Genitori e altre persone a carico',
    tw_over70: 'Tra i tuoi genitori e nonni, chi ha 70 anni o più',
    tw_disabled: 'Persone con tessera di disabilità, te compreso',
    tw_in_care: 'Persone che necessitano di assistenza a lungo termine, te compreso',
    gb_children: 'Figli',
    ie_courses: 'Corsi universitari e post-secondari di cui paghi le tasse',
    ie_incapacitated: 'Figli con inabilità permanente',
    ie_relatives: 'Familiari che mantieni',
    ie_insured_children: 'Figli con una polizza sanitaria pagata dal datore di lavoro',
    ie_blind: 'Tu o il coniuge, in caso di cecità',
    us_in_care: 'Figli sotto i 13 anni o con disabilità in assistenza diurna',
    us_dependents: 'Altre persone a carico',
    us_students: 'Studenti nei primi quattro anni di college',
    us_blind: 'Tu o il coniuge, in caso di cecità',
    au_children: 'Figli a carico',
    au_uncovered: 'Mesi senza copertura ospedaliera privata',
    ca_disabled_children: 'Di questi, quanti con detrazione per disabilità',
    de_children: 'Figli per cui ricevi l’assegno familiare',
    de_under_14: 'Di questi, quanti sotto i 14 anni',
    de_students: 'Figli maggiorenni in formazione fuori sede',
    de_relatives: 'Familiari bisognosi che sostieni economicamente',
    fr_children: 'Figli che vivono con te',
    fr_shared: 'Figli in affidamento condiviso',
    fr_under_6: 'Di tutti questi, quanti sotto i 6 anni al 1° gennaio',
    fr_disabled: 'Persone in casa con tessera di disabilità, te compreso',
    fr_elders: 'Tu o il coniuge, oltre i 65 anni o con disabilità',
    fr_adults: 'Figli maggiorenni che mantieni, esclusi dalla tua dichiarazione',
    es_children: 'Figli',
    es_under_3: 'Di questi, quanti sotto i 3 anni',
    es_parents_65: 'Genitori da 65 a 74 anni',
    es_parents_75: 'Genitori di almeno 75 anni',
    es_disabled_children: 'Figli, dal 33% al 64%',
    es_severe_children: 'Figli, almeno il 65%',
    es_disabled_parents: 'Genitori, dal 33% al 64%',
    es_severe_parents: 'Genitori, almeno il 65%',
    it_parents: 'Genitori o nonni conviventi',
    pt_shared: 'Figli di questi che vivono metà del tempo con l’altro genitore',
    pt_parents: 'Genitori o nonni conviventi',
    pt_disabled_family: 'Di tutti questi, quanti con disabilità di almeno il 60%',
    pl_children: 'Figli',
    no_special: 'Dai 12 anni, con necessità di cure particolari',
    dk_supported: 'Figli non conviventi per cui versi il mantenimento',
    ua_insured: 'Il tuo coniuge, i genitori o i figli di cui paghi la polizza vita o la pensione',
    br_pupils:
      'Tu e le persone a carico di cui paghi le rette scolastiche, anche per ordine del giudice',
    mx_kindergarten: 'Preescolar',
    mx_primary: 'Primaria',
    mx_secondary: 'Secundaria',
    mx_technical: 'Profesional técnico',
    mx_high: 'Bachillerato',
    mx_relatives: 'Coniuge, genitori, nonni, figli o nipoti con reddito basso',
    cn_whole: 'Richiedo l’intero importo',
    cn_shared: 'Dividiamo a metà',
    cn_siblings: 'Fratelli e sorelle',
    cn_months_home: 'Senza affitto o mutuo',
    cn_months_study: 'Senza corso di laurea',
    cn_months_child: 'Prima della nascita di un figlio',
    cn_months_elder: 'Prima dei 60 anni del genitore',
    ca_infirm:
      'Parenti adulti con reddito basso che dipendono da te per una malattia o una disabilità',
  },
  groups: {
    kr_retirement: {
      title: 'Risparmio previdenziale e IRP',
      allowed: 'I tuoi versamenti su un conto di risparmio previdenziale o IRP',
      not_allowed: 'Quota del datore di lavoro\nConto del coniuge',
    },
    th_retirement: {
      title: 'Risparmio previdenziale',
      allowed:
        'Provident fund, GPF, RMF e National Savings Fund\nPer l’assicurazione di rendita vale il limite residuo',
      not_allowed: 'Contributi del datore di lavoro\nThai ESG, che ha un limite distinto',
    },
    th_life: {
      title: 'Assicurazione vita e salute',
      allowed: 'La tua assicurazione sulla vita e quella sanitaria, con un unico limite',
      not_allowed: 'Polizze sui figli\nSpese mediche',
    },
    mx_general: {
      title: 'Limite generale',
      allowed:
        'Limite comune a spese mediche, occhiali, assicurazione sanitaria, interessi sul mutuo, scuolabus, spese funebri e donazioni',
      not_allowed:
        'Rette scolastiche, risparmio previdenziale e spese per disabilità, con limiti distinti',
    },
    tr_schooling: {
      title: 'Istruzione e salute',
      allowed: 'Il limite complessivo è un decimo del reddito dichiarato',
      not_allowed: 'Premi assicurativi, che hanno un limite distinto',
    },
  },
  lines: {
    hk_basic: {
      title: 'Deduzione di base',
      allowed: 'Chiunque paghi imposte su uno stipendio a Hong Kong',
    },
    hk_married: {
      title: 'Deduzione per coniugi',
      allowed: 'Coniuge senza stipendio\nCoppie con tassazione congiunta',
    },
    hk_child: {
      title: 'Deduzione per figli',
      allowed:
        'Figli non sposati sotto i 18 anni\nFino a 24 anni se studiano a tempo pieno\nImporto doppio nei primi due anni fiscali',
    },
    hk_single_parent: {
      title: 'Deduzione per genitore solo',
      allowed: 'Cura esclusiva o prevalente di un figlio che dichiari a carico',
    },
    hk_parent: {
      title: 'Genitori e nonni',
      allowed: 'Residenti a Hong Kong di almeno 55 anni\nImporto doppio se vivono con te',
    },
    hk_sibling: {
      title: 'Fratelli e sorelle',
      allowed: 'Non sposati e prevalentemente a tuo carico, con gli stessi limiti di età dei figli',
    },
    hk_disabled: {
      title: 'Deduzione per disabilità personale',
      allowed: 'Chi ha diritto alla Disability Allowance',
    },
    hk_disabled_dependant: {
      title: 'Persone a carico con disabilità',
      allowed: 'Familiari che dichiari a carico e che hanno diritto alla Disability Allowance',
    },
    hk_education: {
      title: 'Formazione personale',
      allowed:
        'Rette di corsi attinenti al lavoro presso un ente riconosciuto\nTasse d’esame per qualifiche professionali',
      not_allowed:
        'Corsi per hobby e lezioni private\nSpese rimborsate dal datore di lavoro o da un fondo',
    },
    hk_rent: {
      title: 'Affitto',
      allowed:
        'Affitto dell’abitazione principale con contratto in regola con l’imposta di bollo\nSpese di gestione incluse nel canone',
      not_allowed: 'Edilizia residenziale pubblica\nLocatore che è un familiare o una tua società',
    },
    hk_home_loan: {
      title: 'Interessi sul mutuo',
      allowed:
        'La tua quota degli interessi sul mutuo della casa in cui vivi\nPer 20 anni fiscali in tutto',
      not_allowed:
        'Rimborso della quota capitale\nInteressi maturati prima del trasferimento nella casa',
    },
    hk_mpf: {
      title: 'Contributi MPF',
      allowed: 'Il 5% obbligatorio a tuo carico\nContributi ORSO fino allo stesso importo',
      not_allowed: 'Il 5% a carico del datore di lavoro\nContributi volontari ordinari',
    },
    hk_vhis: {
      title: 'Polizza sanitaria volontaria (VHIS)',
      allowed:
        'Premi di un piano VHIS certificato\nPiani per coniuge, figli, genitori, fratelli o sorelle',
      not_allowed:
        'Copertura sanitaria senza certificazione VHIS\nQuota della polizza relativa all’assicurazione sulla vita',
    },
    hk_annuity: {
      title: 'Rendita e contributi volontari MPF',
      allowed: 'Versamenti sul tuo conto TVC\nPremi per una rendita differita certificata',
      not_allowed: 'Contributi volontari MPF ordinari\nRendite non certificate',
    },
    hk_care_home: {
      title: 'Casa di riposo per i genitori',
      allowed:
        'Vitto, alloggio e assistenza infermieristica in una casa di riposo autorizzata a Hong Kong',
      not_allowed:
        'Spese mediche addebitate tramite la struttura\nGenitore per cui richiedi anche la deduzione',
    },
    hk_fertility: {
      title: 'Trattamenti per la fertilità',
      allowed:
        'Fecondazione in vitro e relativi esami e farmaci presso un centro autorizzato a Hong Kong, con attestazione firmata dal centro',
      not_allowed:
        'Trattamenti fuori da Hong Kong\nCongelamento degli ovociti senza indicazione medica',
    },
    hk_work_costs: {
      title: 'Spese di lavoro dipendente',
      allowed:
        'Quota di iscrizione a un solo ordine professionale richiesta per il lavoro\nLavaggio della divisa obbligatoria',
      not_allowed: 'Tragitto casa-lavoro\nSpese rimborsate dal datore di lavoro',
    },
    hk_let_interest: {
      title: 'Interessi sul mutuo di casa locata',
      allowed: 'Interessi sul mutuo per acquistare la casa che dai in affitto',
      not_allowed: 'Mesi in cui la casa era vuota o ci abitavi tu\nRimborso della quota capitale',
    },
    hk_rental_expense: {
      title: 'Tributi e affitti non riscossi',
      allowed: 'Tributi immobiliari che hai pagato come proprietario\nCanoni ormai inesigibili',
      not_allowed: 'Riparazioni e spese di gestione, per cui si deduce già un quinto dell’affitto',
    },
    hk_donations: {
      title: 'Donazioni',
      allowed: 'Denaro donato a enti benefici nell’elenco dell’IRD o al governo per beneficenza',
      not_allowed:
        'Biglietti per lotterie, spettacoli e mercatini\nDonazioni per un totale annuo inferiore a 100 HK$',
    },
    vn_self: {
      title: 'Deduzione personale',
      allowed: 'Tutti i residenti con uno stipendio, per l’intero anno',
    },
    vn_dependants: {
      title: 'Persone a carico',
      allowed: 'Ogni persona a carico registrata, per l’intero anno',
    },
    vn_insurance: {
      title: 'Assicurazioni obbligatorie',
      allowed:
        'Contributi previdenziali, sanitari e per la disoccupazione trattenuti dallo stipendio',
      not_allowed: 'Quota del datore di lavoro',
    },
    vn_medical: {
      title: 'Spese mediche',
      allowed:
        'Cure in Vietnam incluse nell’elenco dell’assicurazione sanitaria, per te o una persona a carico\nFattura e dettaglio delle spese fornito dall’ospedale',
      not_allowed:
        'Cure fuori da quell’elenco o all’estero\nImporti pagati dall’assicurazione o dal datore di lavoro\nConguaglio effettuato dal datore di lavoro',
    },
    vn_tuition: {
      title: 'Rette scolastiche e universitarie',
      allowed:
        'Rette dalla scuola dell’infanzia all’università o per un corso professionale\nPer te o una persona a carico, con fattura',
      not_allowed:
        'Scuole all’estero e spese diverse dalle rette\nConguaglio effettuato dal datore di lavoro',
    },
    vn_pension_life: {
      title: 'Previdenza e assicurazione vita',
      allowed:
        'Polizze pensionistiche volontarie e premi di assicurazione sulla vita\nNel limite rientrano anche i versamenti del datore di lavoro per te',
      not_allowed: 'Copertura sanitaria e prodotti di risparmio',
    },
    vn_voluntary_insurance: {
      title: 'Assicurazione pubblica volontaria',
      allowed:
        'Assicurazione sociale o sanitaria volontaria a tue spese\nAssicurazione di responsabilità civile obbligatoria per la tua professione',
      not_allowed: 'Assicurazione sanitaria privata\nQuota pagata dallo Stato',
    },
    vn_charity: {
      title: 'Donazioni',
      allowed:
        'Fondi di beneficenza e per lo studio riconosciuti dallo Stato\nStrutture di accoglienza per minori, persone con disabilità o anziani',
      not_allowed: 'Denaro dato direttamente a una persona',
    },
    vn_hardship: {
      title: 'Calamità e malattie gravi',
      allowed:
        'Riparazioni dopo un incendio, un’alluvione o un incidente\nCure per una malattia grave in elenco, previa autorizzazione dell’ufficio fiscale',
      not_allowed: 'Spese già indicate tra quelle mediche\nImporti coperti dall’assicurazione',
    },
    kr_employment: {
      title: 'Deduzione per lavoro dipendente',
      allowed: 'Tutti i dipendenti, in base agli scaglioni di retribuzione',
    },
    kr_people: {
      title: 'Tu e la tua famiglia',
      allowed:
        'Tu, il coniuge, i genitori e i figli con reddito basso\nImporto maggiore dai 70 anni, in caso di disabilità o per un genitore solo',
    },
    kr_family_credit: {
      title: 'Figli e matrimonio',
      allowed:
        'Figli nati entro il 2016\nNascita, adozione o matrimonio nell’anno, nei casi previsti dalla legge',
    },
    kr_pension: {
      title: 'Pensione nazionale',
      allowed: 'La tua quota indicata nella certificazione dello stipendio',
      not_allowed: 'Quota del datore di lavoro',
    },
    kr_social: {
      title: 'Assicurazione sanitaria e lavoro',
      allowed:
        'La tua quota di assicurazione sanitaria, per l’assistenza a lungo termine e per l’impiego',
      not_allowed: 'Quota del datore di lavoro',
    },
    kr_credit_card: {
      title: 'Carta di credito',
      allowed:
        'Spese quotidiane per la parte che supera un quarto dello stipendio\nCarte del coniuge, dei genitori e dei figli se hanno un reddito basso\nDal 2027, anche i biglietti di autobus e treni',
      not_allowed:
        'Utenze, imposte e auto nuove\nRette scolastiche, spese all’estero o carte di fratelli e sorelle',
    },
    kr_debit_card: {
      title: 'Carta di debito e contanti',
      allowed:
        'Pagamenti con carta di debito o in contanti con ricevuta (현금영수증)\nDal 2027, anche i biglietti di autobus e treni',
      not_allowed: 'Utenze, imposte e auto nuove\nSpese già indicate come affitto o assicurazione',
    },
    kr_culture: {
      title: 'Cultura e sport',
      allowed: 'Libri, film, spettacoli e musei\nIngresso in palestra e piscina',
      not_allowed:
        'Corsi e lezioni con personal trainer\nLibri acquistati con una carta già conteggiata sopra\nAliquota maggiorata nel 2026 per stipendi oltre 70 milioni di ₩',
    },
    kr_market: {
      title: 'Mercati tradizionali',
      allowed: 'Acquisti in un mercato tradizionale registrato',
      not_allowed: 'Supermercati e negozi online',
    },
    kr_transport: {
      title: 'Trasporti pubblici',
      allowed: 'Autobus, metropolitana e treni',
      not_allowed: 'Taxi e voli',
    },
    kr_housing_savings: {
      title: 'Risparmio per la casa',
      allowed: 'Versamenti su un conto 주택청약종합저축',
      not_allowed:
        'Conto chiuso in anticipo\nNucleo familiare con casa di proprietà o stipendio superiore a 70 milioni di ₩',
    },
    kr_jeonse: {
      title: 'Prestito Jeonse',
      allowed: 'Capitale e interessi rimborsati sul prestito per la cauzione',
      not_allowed: 'Prestito contratto oltre tre mesi dopo il trasferimento nella casa',
    },
    kr_mortgage: {
      title: 'Interessi sul mutuo',
      allowed: 'Interessi sul mutuo a te intestato per la tua unica casa',
      not_allowed:
        'Rimborso della quota capitale\nSeconda casa o casa di prezzo superiore al limite\nDal 2027, un nuovo mutuo per una casa in cui non vivi',
    },
    kr_rent: {
      title: 'Affitto mensile',
      allowed:
        'Affitto di un appartamento, officetel o goshiwon in cui hai la residenza\nBonifici e contratto di locazione come prova\nDal 2027 i giovani dipendenti ottengono il 17%, qui non conteggiato',
      not_allowed:
        'Deposito cauzionale\nStipendio oltre 80 milioni di ₩ o reddito complessivo oltre 70 milioni di ₩\nCasa di oltre 85 m² con prezzo ufficiale superiore a 400 milioni di ₩\nAffitto già incluso nelle spese con carta',
    },
    kr_umbrella: {
      title: 'Yellow Umbrella',
      allowed: 'Versamenti dei lavoratori autonomi a 노란우산',
      not_allowed: 'Versamenti per altre persone',
    },
    kr_growth_fund: {
      title: 'Fondo nazionale per la crescita',
      allowed: 'Versamenti sul conto 국민성장펀드 da maggio 2026',
      not_allowed:
        'Somme prelevate entro tre anni\nChi ha avuto oltre 20 milioni di ₩ di interessi e dividendi in uno degli ultimi tre anni',
    },
    kr_medical_self: {
      title: 'Cure per te, over 65 e bimbi',
      allowed:
        'Ospedale e farmaci per te, chi ha 65 anni o più, i figli sotto i 6 anni al 1º gennaio o un familiare con disabilità\nOcchiali e centro post-parto, entro i loro limiti',
      not_allowed: 'Rimborsi dell’assicurazione\nChirurgia estetica e integratori',
    },
    kr_medical_family: {
      title: 'Cure per gli altri familiari',
      allowed: 'Ospedale e farmaci per coniuge, figli e altre persone a carico',
      not_allowed: 'Rimborsi dell’assicurazione\nChirurgia estetica e integratori',
    },
    kr_fertility: {
      title: 'Trattamenti per la fertilità',
      allowed: 'Cure e farmaci prescritti per l’infertilità',
      not_allowed: 'Spese coperte da un programma pubblico',
    },
    kr_education_self: {
      title: 'La tua istruzione',
      allowed:
        'Università, studi post laurea e formazione professionale riconosciuta\nRimborso del tuo prestito per gli studi',
      not_allowed: 'Corsi di lingua e per hobby\nImporti pagati dal datore di lavoro',
    },
    kr_education_school: {
      title: 'Scuola e scuola dell’infanzia',
      allowed:
        'Rette, mensa e uniformi entro il limite per ciascun figlio\nScuola dell’infanzia e corsi artistici o sportivi per i più piccoli',
      not_allowed: 'Accademie private per scolari',
    },
    kr_education_university: {
      title: 'Tasse universitarie dei familiari',
      allowed:
        'Tasse universitarie per un figlio, il coniuge, un fratello o una sorella, qualunque sia il loro reddito',
      not_allowed:
        'Studi post laurea dei familiari\nSpese coperte da una borsa di studio o dal prestito dello studente stesso',
    },
    kr_insurance: {
      title: 'Assicurazioni',
      allowed: 'Assicurazioni vita, infortuni e auto per te o una persona a carico',
      not_allowed: 'Polizze di risparmio\nPolizze per persone non a carico',
    },
    kr_pension_savings: {
      title: 'Risparmio previdenziale',
      allowed: 'I tuoi versamenti su un conto 연금저축',
      not_allowed: 'Conto del coniuge',
    },
    kr_irp: {
      title: 'Conto pensionistico (IRP)',
      allowed:
        'I tuoi versamenti in un IRP o in un piano DC\nDal 2027 i giovani dipendenti ottengono il 15%, qui non conteggiato',
      not_allowed: 'Quota del datore di lavoro',
    },
    kr_donations: {
      title: 'Donazioni',
      allowed: 'Enti benefici registrati e quote sindacali',
      not_allowed: 'Associazioni di clan e raduni di ex alunni',
    },
    kr_hometown: {
      title: 'Donazioni ai comuni',
      allowed:
        'Una tua donazione a un comune diverso da quello in cui vivi\nDal 2027 donare ad alcune regioni dà di più, qui non conteggiato',
      not_allowed: 'Donazione a nome di un’altra persona',
    },
    kr_political: {
      title: 'Donazioni politiche',
      allowed: 'Una tua donazione a un partito o al fondo dei suoi sostenitori',
      not_allowed: 'Donazione di una società',
    },
    th_expenses: {
      title: 'Spese di lavoro dipendente',
      allowed: 'Stipendio e compensi da freelance: la metà, entro un limite',
    },
    th_senior: {
      title: 'Dai 65 anni o con disabilità',
      allowed: 'Si deduce dal reddito prima delle altre voci',
    },
    th_self: {
      title: 'Deduzione personale',
      allowed: 'Tutti coloro che presentano la dichiarazione',
    },
    th_spouse: {
      title: 'Coniuge',
      allowed: 'Coniuge legalmente sposato senza reddito o in dichiarazione congiunta',
    },
    th_children: {
      title: 'Figli',
      allowed: 'Importo maggiore dal secondo figlio in poi per i nati dal 2018',
    },
    th_parents: {
      title: 'Genitori',
      allowed: 'Dai 60 anni con reddito basso, una sola volta per genitore',
    },
    th_disabled: {
      title: 'Persone a carico con disabilità',
      allowed: 'Persone sulla cui tessera di disabilità risulti come assistente',
    },
    th_social: {
      title: 'Previdenza sociale',
      allowed: 'I tuoi contributi ai sensi delle sezioni 33, 39 o 40',
      not_allowed: 'Quota del datore di lavoro',
    },
    th_provident_fund: {
      title: 'Fondo di previdenza',
      allowed:
        'I tuoi versamenti a un fondo di previdenza o a un fondo per docenti di scuole private',
      not_allowed: 'Contributi del datore di lavoro',
    },
    th_life: {
      title: 'Assicurazione sulla vita',
      allowed: 'Polizze thailandesi di almeno dieci anni',
      not_allowed:
        'Garanzie accessorie\nPolizze che rimborsano ogni anno più di un quinto del premio',
    },
    th_health: {
      title: 'Assicurazione sanitaria',
      allowed: 'La tua polizza sanitaria',
      not_allowed: 'Spese mediche\nPolizza del coniuge o di un figlio',
    },
    th_parents_health: {
      title: 'Polizza sanitaria dei genitori',
      allowed:
        'Polizze sanitarie per genitori con reddito basso\nUn unico limite per tutti i genitori, da dividere con fratelli e sorelle che contribuiscono',
      not_allowed: 'Suoceri, se il coniuge ha un reddito',
    },
    th_rmf: {
      title: 'RMF',
      allowed: 'Quote acquistate quest’anno e detenute per cinque anni e fino ai 55 anni',
      not_allowed: 'Quote trasferite da un fondo di previdenza',
    },
    th_annuity: {
      title: 'Assicurazione di rendita',
      allowed:
        'Polizze di rendita di almeno dieci anni che pagano dai 55 anni\nUsano prima il margine rimasto sotto l’assicurazione sulla vita',
      not_allowed: 'Assicurazione sulla vita ordinaria',
    },
    th_nsf: {
      title: 'National Savings Fund',
      allowed: 'I tuoi versamenti a กอช.',
      not_allowed: 'Contributi dello Stato',
    },
    th_thai_esg: {
      title: 'Thai ESG',
      allowed: 'Quote acquistate entro il 31 dicembre e detenute per gli anni richiesti',
      not_allowed: 'SSF e fondi ordinari',
    },
    th_mortgage: {
      title: 'Interessi sul mutuo',
      allowed:
        'Interessi sul mutuo garantito dalla casa in cui vivi\nDivisi in parti uguali tra i cointestatari',
      not_allowed: 'Rimborso della quota capitale',
    },
    th_maternity: {
      title: 'Cure prenatali e parto',
      allowed: 'Visite di controllo, farmaci e parto, con ricevute',
      not_allowed: 'Importi pagati dalla previdenza sociale o dall’assicurazione',
    },
    th_solar: {
      title: 'Fotovoltaico sul tetto',
      allowed: 'Un solo impianto domestico fino a 10 kW collegato alla rete, con fattura e-Tax',
      not_allowed: 'Impianti non collegati alla rete\nFatture cartacee',
    },
    th_flood_home: {
      title: 'Casa, danni da alluvione',
      allowed:
        'Riparazioni e materiali dopo un’alluvione dal 15 maggio in una zona dichiarata calamitatosa',
      not_allowed: 'Mobili ed elettrodomestici non fissi\nDanni fuori dalla zona dichiarata',
    },
    th_flood_car: {
      title: 'Auto, danni da alluvione',
      allowed:
        'Riparazioni di auto o moto dopo un’alluvione dal 15 maggio in una zona dichiarata calamitatosa',
      not_allowed: 'Danni fuori dalla zona dichiarata',
    },
    th_new_home: {
      title: 'Costruzione di una nuova casa',
      allowed:
        'Quanto hai pagato dal 9 aprile 2024 al 31 dicembre 2025 a un costruttore registrato all’IVA, nell’anno in cui la casa è finita\nContano solo i milioni interi',
      not_allowed:
        'Tutto ciò che hai pagato da gennaio 2026\nLavori iniziati fuori da quelle date e ristrutturazione',
    },
    th_art: {
      title: 'Arte thailandese',
      allowed:
        'Opere di arti visive di artisti nazionali, Silpathorn o registrati, con fattura fiscale',
      not_allowed: 'Opere di altri artisti e souvenir',
    },
    th_political: {
      title: 'Donazioni a partiti politici',
      allowed:
        'Donazioni di cittadini thailandesi a un partito registrato\nDal 2027 solo tramite e-Donation',
      not_allowed: 'Donazioni di società',
    },
    th_donations_double: {
      title: 'Donazioni che valgono il doppio',
      allowed:
        'Scuole, università, ospedali pubblici, enti sportivi e fondazioni in elenco\nSolo tramite e-Donation',
      not_allowed: 'Donazione già conteggiata sotto',
    },
    th_donations: {
      title: 'Altre donazioni',
      allowed: 'Templi, fondazioni ed enti benefici tramite e-Donation',
      not_allowed:
        'Ricevute cartacee di questi enti da gennaio 2026\nDonazioni del coniuge se non ha reddito',
    },
    jp_employment: {
      title: 'Deduzione per lavoro dipendente',
      allowed: 'Tutti i dipendenti, in base agli scaglioni',
    },
    jp_basic: {
      title: 'Deduzione di base',
      allowed: 'Per tutti, con importo decrescente all’aumentare del reddito',
    },
    jp_spouse: {
      title: 'Coniuge',
      allowed:
        'Coniuge legalmente sposato con stipendio basso, se il tuo reddito non supera 10 milioni di ¥',
    },
    jp_relatives: {
      title: 'Persone a carico',
      allowed:
        'Familiari di almeno 16 anni con reddito basso\nImporto maggiore dai 19 ai 22 anni e dai 70 anni in poi',
    },
    jp_disability: {
      title: 'Disabilità',
      allowed:
        'Tu, oppure il coniuge o un familiare a carico che guadagna fino a 1,36 milioni di ¥\nCertificato di disabilità o, dai 65 anni, riconoscimento del comune',
    },
    jp_alone: {
      title: 'Genitore solo o vedova',
      allowed: 'Chi cresce un figlio da solo o è vedova, con reddito fino a 5 milioni di ¥',
    },
    jp_working_student: {
      title: 'Studenti lavoratori',
      allowed: 'Studenti con un reddito proprio modesto',
    },
    jp_social: {
      title: 'Assicurazioni sociali',
      allowed:
        'Contributi che hai pagato per pensione, sanità, assistenza e lavoro\nAnche quelli dei familiari, se li hai pagati tu',
      not_allowed: 'Premi trattenuti dalla pensione di un familiare',
    },
    jp_ideco: {
      title: 'iDeCo',
      allowed: 'I tuoi versamenti addebitati nell’anno solare',
      not_allowed:
        'Versamenti nell’iDeCo del coniuge\nContributi del tuo datore di lavoro, che riducono anche il tuo limite',
    },
    jp_mutual_aid: {
      title: 'Mutua per piccole imprese',
      allowed: 'I tuoi versamenti a 小規模企業共済',
      not_allowed: 'Versamenti per altre persone',
    },
    jp_life: {
      title: 'Assicurazione sulla vita',
      allowed: 'Premi sul certificato dell’assicuratore per contratti stipulati dal 2012',
      not_allowed:
        'Dividendi ricevuti dalla polizza\nPolizze di risparmio di durata inferiore a cinque anni',
    },
    jp_life_medical: {
      title: 'Polizze sanitarie e assistenziali',
      allowed: 'Polizze per ricovero, tumori e assistenza stipulate dal 2012',
      not_allowed: 'Assicurazione sanitaria pubblica, da indicare sopra',
    },
    jp_life_pension: {
      title: 'Polizza pensionistica privata',
      allowed: 'Polizze con clausola pensionistica (税制適格特約)',
      not_allowed: 'Rendite variabili senza la clausola',
    },
    jp_earthquake: {
      title: 'Assicurazione contro i terremoti',
      allowed: 'Copertura per la casa in cui vivi e i tuoi beni',
      not_allowed: 'Quota relativa all’assicurazione incendio',
    },
    jp_medical: {
      title: 'Spese mediche',
      allowed:
        'Cure, farmaci prescritti e cure dentistiche per i familiari conviventi\nTreno o autobus per raggiungere l’ospedale',
      not_allowed: 'Visite di controllo e vitamine\nBenzina e parcheggio',
    },
    jp_self_medication: {
      title: 'Automedicazione',
      allowed: 'Farmaci acquistati in farmacia con il contrassegno del regime',
      not_allowed:
        'Cumulo con le spese mediche, perché puoi scegliere una sola delle due voci\nAnno senza visite di controllo né vaccinazioni',
    },
    jp_casualty: {
      title: 'Calamità e furti',
      allowed: 'Danni da calamità o furto al netto del rimborso assicurativo',
      not_allowed: 'Truffe\nCase di vacanza e oggetti di valore',
    },
    jp_donations: {
      title: 'Furusato e altre donazioni',
      allowed:
        'Furusato nozei e donazioni a enti autorizzati\nGran parte del furusato nozei si detrae dall’imposta di residenza dell’anno prossimo, qui non indicata',
      not_allowed:
        'Donazioni con il sistema one-stop se non presenti la dichiarazione\nPagamenti per ottenere l’ammissione a una scuola',
    },
    jp_npo: {
      title: 'Donazioni a NPO certificate',
      allowed:
        'NPO certificate ed enti di interesse pubblico, se la detrazione conviene più della deduzione',
      not_allowed: 'Donazioni Furusato\nDonazione già conteggiata sopra',
    },
    jp_home_loan: {
      title: 'Detrazione per il mutuo',
      allowed:
        'Debito residuo a fine anno indicato sul certificato del mutuante\nL’eccedenza si detrae dall’imposta di residenza, qui non indicata',
      not_allowed:
        'Prestiti di familiari o di durata inferiore a dieci anni\nAnni in cui non abiti nella casa',
    },
    tw_interest: {
      title: 'Interessi bancari',
      allowed: 'Interessi lordi sui depositi bancari',
      not_allowed:
        'Interessi sui libretti postali\nInteressi su obbligazioni e cambiali, tassati alla fonte',
    },
    tw_dividends: {
      title: 'Dividendi',
      allowed: 'Dividendi lordi di società taiwanesi',
      not_allowed: 'Dividendi esteri',
    },
    tw_exemption: {
      title: 'Esenzioni',
      allowed:
        'Tu, il coniuge e ogni persona a carico\nImporto maggiore dai 70 anni e per i tuoi figli minorenni',
    },
    tw_standard: {
      title: 'Deduzione forfettaria',
      allowed: 'Chi non ha spese analitiche di importo superiore',
    },
    tw_salary: {
      title: 'Deduzione sullo stipendio',
      allowed: 'Ogni componente che percepisce uno stipendio',
    },
    tw_savings: {
      title: 'Deduzione sul risparmio',
      allowed: 'Interessi sui depositi bancari del nucleo familiare',
    },
    tw_disability: {
      title: 'Disabilità',
      allowed: 'Chiunque nel nucleo familiare abbia una tessera di disabilità',
    },
    tw_preschool: {
      title: 'Figli in età prescolare',
      allowed: 'I tuoi figli fino a 6 anni, con importo maggiore dal secondo',
    },
    tw_care: {
      title: 'Assistenza a lungo termine',
      allowed:
        'Livello di assistenza da 2 a 8 con uso dei servizi, 90 giorni in casa di riposo o diritto a un assistente straniero\nFinché nessuna parte del reddito è tassata al 20%, né i dividendi al 28%',
    },
    tw_living: {
      title: 'Differenza per spese essenziali',
      allowed: 'Quota delle spese essenziali non coperta dalle altre deduzioni',
    },
    tw_rent: {
      title: 'Affitto',
      allowed:
        'Affitto della tua casa o di quella di un figlio che studia\nResidenza universitaria',
      not_allowed:
        'Quota coperta da un sussidio per l’affitto\nUna casa usata per l’attività, o all’estero',
    },
    tw_tuition: {
      title: 'Tasse universitarie',
      allowed: 'Rette per un figlio all’università o al college, anche all’estero',
      not_allowed:
        'Le tue rette o quelle del coniuge\nL’università aperta e i primi tre anni di un college quinquennale\nQuanto ne ha pagato lo Stato',
    },
    tw_social: {
      title: 'Assicurazioni sanitarie e sociali',
      allowed:
        'Assicurazione sanitaria nazionale, assicurazione sul lavoro e pensione nazionale per te, il coniuge, i genitori e i figli',
      not_allowed: 'Quota del datore di lavoro',
    },
    tw_insurance: {
      title: 'Assicurazione vita e salute',
      allowed: 'Polizze vita, sanitarie e infortuni entro il limite per ciascun assicurato',
      not_allowed: 'Assicurazioni auto e casa\nPolizze su fratelli e sorelle',
    },
    tw_medical: {
      title: 'Spese mediche e parto',
      allowed:
        'Ospedali e cliniche pubblici o convenzionati con l’assicurazione sanitaria, per tutti i componenti del nucleo familiare',
      not_allowed: 'Importi pagati dall’assicurazione\nTrattamenti estetici e centri post parto',
    },
    tw_mortgage: {
      title: 'Interessi sul mutuo',
      allowed:
        'Interessi sul mutuo bancario con cui hai comprato la tua casa, dove uno di voi è registrato, oltre la deduzione sul risparmio',
      not_allowed: 'Prestiti per ristrutturazione e credito al consumo\nCasa che dai in affitto',
    },
    tw_disaster: {
      title: 'Danni da calamità',
      allowed: 'Danni da tifone, terremoto o incendio con certificazione dell’ufficio fiscale',
      not_allowed: 'Importi coperti dall’assicurazione o dagli aiuti ricevuti',
    },
    tw_charity: {
      title: 'Donazioni a enti benefici',
      allowed: 'Enti benefici, fondazioni e associazioni culturali registrati',
      not_allowed: 'Donazioni a persone fisiche\nGruppi non registrati',
    },
    tw_government: {
      title: 'Donazioni allo Stato',
      allowed: 'Enti pubblici e forze armate',
      not_allowed: 'Enti benefici privati',
    },
    tw_political: {
      title: 'Donazioni politiche',
      allowed: 'Candidati registrati, fino a NT$100.000 ciascuno, partiti e gruppi politici',
      not_allowed: 'Partiti con meno dell’1% dei voti alle ultime elezioni',
    },
    gb_interest: {
      title: 'Interessi sui risparmi',
      allowed: 'Interessi da banche e building societies',
      not_allowed: 'Interessi ISA',
    },
    gb_dividends: {
      title: 'Dividendi',
      allowed: 'Dividendi da azioni e fondi',
      not_allowed: 'Dividendi in un ISA o in un fondo pensione',
    },
    gb_personal: {
      title: 'Personal Allowance',
      allowed: 'Per tutti, con importo decrescente oltre 100.000 £ di reddito',
    },
    gb_marriage: {
      title: 'Marriage Allowance',
      allowed:
        'Ceduta dal coniuge o dal partner dell’unione civile se paghi l’aliquota base (in Scozia, fino all’aliquota intermedia)',
    },
    gb_blind: {
      title: 'Blind Person’s Allowance',
      allowed:
        'Chi ha un riconoscimento ufficiale di grave disabilità visiva\nIn Scozia e in Irlanda del Nord, chi non può svolgere un lavoro che richiede la vista',
    },
    gb_subscriptions: {
      title: 'Quote professionali',
      allowed: 'Enti nella List 3 di HMRC, come un albo degli infermieri',
      not_allowed: 'Iscrizioni a vita\nQuote pagate dal datore di lavoro',
    },
    gb_uniform: {
      title: 'Divise e attrezzi',
      allowed:
        'Importo forfettario di HMRC per il tuo lavoro o spese di lavaggio e riparazione a tuo carico',
      not_allowed: 'Abiti comuni, anche se li indossi solo per lavoro',
    },
    gb_mileage: {
      title: 'Miglia percorse per lavoro',
      allowed:
        'Tariffa HMRC per ogni miglio percorso per raggiungere clienti o altre sedi, al netto di quanto pagato dal datore di lavoro',
      not_allowed:
        'Tragitto casa-lavoro\nCarburante in aggiunta alla tariffa o auto aziendale\nTariffa piena oltre 10.000 miglia l’anno. Da lì si applicano 25p, poi 35p da aprile 2027',
    },
    gb_travel: {
      title: 'Trasferte e attrezzature',
      allowed: 'Treni, alberghi e attrezzature esclusivamente per lavoro',
      not_allowed: 'Tragitto casa-lavoro\nRimborsi del datore di lavoro',
    },
    gb_home_working: {
      title: 'Lavoro da casa',
      allowed: 'Importo fisso settimanale se non hai un ufficio a disposizione per il tuo lavoro',
      not_allowed: 'Lavoro da casa per scelta',
    },
    gb_pension: {
      title: 'Contributi pensionistici',
      allowed: 'Versamenti a una pensione individuale con lo stipendio già tassato',
      not_allowed:
        'Regimi net pay e salary sacrifice, già dedotti dallo stipendio\nQuota del datore di lavoro\nTotale oltre 60.000 £ l’anno se non hai quote inutilizzate dei tre anni precedenti',
    },
    gb_pension_gross: {
      title: 'Pensione senza agevolazione',
      allowed: 'Versamenti a un piano che non aggiunge alcun importo',
      not_allowed: 'Versamenti già integrati dal gestore',
    },
    gb_finance: {
      title: 'Interessi sui mutui del locatore',
      allowed: 'Interessi sul mutuo e spese di finanziamento per case che dai in affitto',
      not_allowed: 'Rimborso della quota capitale',
    },
    gb_eis: {
      title: 'Azioni EIS',
      allowed: 'Azioni di nuova emissione con certificato EIS3',
      not_allowed: 'Azioni del tuo datore di lavoro',
    },
    gb_seis: {
      title: 'Azioni SEIS',
      allowed: 'Azioni di nuova emissione con certificato SEIS3',
      not_allowed: 'Azioni acquistate da terzi',
    },
    gb_vct: {
      title: 'Azioni VCT',
      allowed: 'Azioni di nuova emissione di un Venture Capital Trust',
      not_allowed: 'Azioni acquistate da terzi',
    },
    gb_gift_aid: {
      title: 'Donazioni Gift Aid',
      allowed: 'Donazioni con dichiarazione Gift Aid',
      not_allowed: 'Biglietti per eventi o lotterie e acquisti di beni',
    },
    gb_shares: {
      title: 'Azioni o terreni in beneficenza',
      allowed: 'Azioni quotate o terreni nel Regno Unito donati a un ente benefico',
      not_allowed: 'Donazioni a un’associazione sportiva',
    },
    ie_dividends: {
      title: 'Dividendi',
      allowed: 'Dividendi irlandesi al lordo del 25% trattenuto: quel 25% conta come già pagato',
      not_allowed:
        'Dividendi esteri: sono altri redditi\nInteressi sui depositi e fondi irlandesi, tassati a parte',
    },
    ie_personal: {
      title: 'Detrazione personale',
      allowed: 'Per tutti, doppia per le coppie con tassazione congiunta',
    },
    ie_work_credit: {
      title: 'Detrazioni per redditi da lavoro',
      allowed: 'Ciascuno di voi che percepisce uno stipendio o realizza utili',
    },
    ie_widowed: {
      title: 'Detrazione per vedovanza',
      allowed: 'Chi ha perso il coniuge e non beneficia della detrazione per genitore solo',
    },
    ie_single_parent: {
      title: 'Detrazione per genitore solo',
      allowed: 'Figlio convivente e ampliamento dello scaglione ad aliquota ordinaria',
    },
    ie_home_carer: {
      title: 'Detrazione per assistenza in casa',
      allowed:
        'Coniuge che presta assistenza in casa, se la detrazione conviene più dell’ampliamento dello scaglione',
    },
    ie_incapacitated: {
      title: 'Figli con inabilità',
      allowed: 'Ogni figlio permanentemente impossibilitato a mantenersi da solo',
    },
    ie_relatives: {
      title: 'Familiari a carico',
      allowed: 'Familiari con reddito basso che mantieni',
    },
    ie_age: {
      title: 'Detrazione per età',
      allowed: 'Tu o il coniuge, dai 65 anni',
    },
    ie_blind: {
      title: 'Detrazione per cecità',
      allowed: 'Con certificato dell’oculista',
    },
    ie_landlord: {
      title: 'Rental Income Relief',
      allowed: 'Un quinto dell’utile da affitto, entro un limite',
    },
    ie_health: {
      title: 'Spese sanitarie',
      allowed:
        'Medico di base, specialisti, ospedale e farmaci prescritti\nCorone, devitalizzazioni e apparecchi ortodontici con Form Med 2',
      not_allowed:
        'Otturazioni, pulizia dentale, esami della vista e occhiali\nRimborsi dell’assicurazione',
    },
    ie_rent: {
      title: 'Affitto',
      allowed: 'La tua casa, o quella di un figlio studente durante i periodi di lezione',
      not_allowed: 'Cauzioni e bollette\nAffitti con HAP o RAS o con un parente come locatore',
    },
    ie_tuition: {
      title: 'Tasse universitarie',
      allowed: 'Rette e contributo studentesco\nConta solo la parte che supera la soglia annua',
      not_allowed:
        'Tasse di iscrizione e d’esame\nSpese coperte da una borsa di studio o dal datore di lavoro',
    },
    ie_mortgage: {
      title: 'Interessi sul mutuo',
      allowed:
        'Interessi pagati in più rispetto al 2022 sull’abitazione principale\nDebito residuo da 80.000 € a 500.000 € a fine 2022',
      not_allowed:
        'Immobili dati in affitto\nIntero importo degli interessi, perché conta solo l’aumento',
    },
    ie_employer_insurance: {
      title: 'Polizza sanitaria aziendale',
      allowed: 'Premio pagato per te e la tua famiglia dal datore di lavoro',
      not_allowed: 'Polizza che paghi tu, già scontata',
    },
    ie_pension: {
      title: 'Contributi pensionistici',
      allowed: 'Versamenti AVC, PRSA o RAC a tuo carico',
      not_allowed:
        'Importi già trattenuti in busta paga prima delle imposte\nContributi del datore di lavoro\nMy Future Fund',
    },
    ie_flat_rate: {
      title: 'Spese forfettarie',
      allowed:
        'Importo fisso previsto dall’elenco di Revenue per il tuo lavoro, ad esempio infermiere o insegnante',
      not_allowed: 'Lavori non inclusi nell’elenco',
    },
    ie_remote: {
      title: 'Lavoro da casa',
      allowed: 'Elettricità, riscaldamento e internet a banda larga per i giorni di lavoro da casa',
      not_allowed: 'Computer portatili e mobili\nQuota pagata dal datore di lavoro',
    },
    ie_work_costs: {
      title: 'Altre spese di lavoro',
      allowed: 'Iscrizioni obbligatorie per legge, attrezzi e divise richiesti dal lavoro',
      not_allowed: 'Tragitto casa-lavoro, corsi e quote sindacali',
    },
    ie_nursing_home: {
      title: 'Casa di riposo',
      allowed: 'Rette che paghi per l’assistenza infermieristica 24 ore su 24',
      not_allowed: 'Quota di Fair Deal a carico dell’HSE',
    },
    ie_carer: {
      title: 'Assunzione di un assistente',
      allowed: 'Persona che assumi per assistere un familiare non autosufficiente',
      not_allowed: 'Collaboratori domestici\nSpese pagate dall’HSE',
    },
    ie_income_protection: {
      title: 'Tutela del reddito',
      allowed: 'Polizze riconosciute che sostituiscono lo stipendio in caso di malattia',
      not_allowed: 'Premi già trattenuti in busta paga prima delle imposte',
    },
    ie_maintenance: {
      title: 'Assegni di mantenimento',
      allowed:
        'Versamenti all’ex partner in base a un provvedimento giudiziario o a un atto formale',
      not_allowed: 'Mantenimento dei figli\nVersamenti volontari',
    },
    us_interest: {
      title: 'Interessi e dividendi ordinari',
      allowed: 'Interessi bancari e dividendi tassati alla tua aliquota ordinaria',
      not_allowed: 'Interessi su obbligazioni comunali',
    },
    us_dividends: {
      title: 'Dividendi qualificati e plusvalenze',
      allowed: 'Casella 1b del 1099-DIV\nPlusvalenze su beni detenuti per più di un anno',
      not_allowed: 'Plusvalenze su beni detenuti per un anno o meno',
    },
    us_standard: {
      title: 'Deduzione forfettaria',
      allowed:
        'Chi non ha spese analitiche di importo superiore\nImporto maggiore dai 65 anni o in caso di cecità',
    },
    us_senior: {
      title: 'Deduzione per anziani',
      allowed: 'Tu o il coniuge, dai 65 anni, con importo ridotto per i redditi più alti',
    },
    us_se_half: {
      title: 'Metà imposta sul lavoro autonomo',
      allowed: 'Chi paga l’imposta sul lavoro autonomo',
    },
    us_qbi: {
      title: 'Deduzione sul reddito d’impresa',
      allowed:
        'Un quinto dell’utile dell’attività\nImporto ridotto oltre circa 200.000 $ di reddito (400.000 $ per una coppia) se non hai dipendenti, ancora più basso nei settori legale, sanitario, finanziario o della consulenza',
    },
    us_children: {
      title: 'Child Tax Credit',
      allowed:
        'Figli sotto i 17 anni con numero di Social Security\nImporto inferiore per le altre persone a carico',
    },
    us_earned_income: {
      title: 'Earned Income Credit',
      allowed:
        'Stipendi o utili bassi, soprattutto con figli\nSenza figli, dai 25 ai 64 anni\nRicevi l’importo anche se non devi pagare imposte',
    },
    us_charity: {
      title: 'Donazioni',
      allowed:
        'Donazioni a enti benefici con carta, assegno o trattenuta in busta paga\nAlcune contano anche senza indicare le spese analitiche',
      not_allowed: 'Donazioni a persone fisiche o campagne politiche\nBiglietti della lotteria',
    },
    us_goods: {
      title: 'Beni donati',
      allowed:
        'Abiti, mobili e altri beni donati a un ente benefico, al valore attuale\nAzioni possedute da più di un anno, fino al 30% del reddito',
      not_allowed: 'Il tuo tempo\nOggetti in cattive condizioni',
    },
    us_mortgage: {
      title: 'Interessi sul mutuo',
      allowed:
        'Interessi su un massimo di 750.000 $ presi a prestito per acquistare, costruire o migliorare la tua casa',
      not_allowed:
        'Rimborso della quota capitale\nPrestiti garantiti dalla casa usati per altri scopi',
    },
    us_salt: {
      title: 'Imposte statali e locali',
      allowed: 'Imposta statale sul reddito o sulle vendite e imposta sugli immobili',
      not_allowed: 'Imposte federali e sul monte salari\nTariffe per servizi',
    },
    us_medical: {
      title: 'Spese mediche',
      allowed: 'Medici, dentisti, farmaci prescritti e premi assicurativi a tuo carico',
      not_allowed: 'Chirurgia estetica\nPremi trattenuti dallo stipendio prima delle imposte',
    },
    us_ira: {
      title: 'IRA tradizionale',
      allowed: 'Versamenti per l’anno effettuati entro la scadenza della dichiarazione',
      not_allowed: 'Versamenti a Roth IRA e 401(k)',
    },
    us_student_loan: {
      title: 'Interessi sui prestiti per studi',
      allowed: 'Interessi indicati sul 1098-E',
      not_allowed: 'Rimborso della quota capitale\nPrestiti di familiari',
    },
    us_hsa: {
      title: 'Conto di risparmio sanitario',
      allowed: 'I tuoi versamenti diretti',
      not_allowed:
        'Versamenti del datore di lavoro o tramite busta paga\nMesi con copertura Medicare',
    },
    us_educator: {
      title: 'Spese degli insegnanti',
      allowed: 'Materiale didattico per insegnanti e assistenti, dalla prima infanzia al 12° anno',
      not_allowed: 'Istruzione a domicilio',
    },
    us_se_health: {
      title: 'Polizza sanitaria per autonomi',
      allowed: 'Premi per te e la tua famiglia',
      not_allowed: 'Mesi in cui potevi aderire a un piano aziendale',
    },
    us_se_pension: {
      title: 'SEP IRA',
      allowed: 'I tuoi versamenti a un SEP IRA per la tua attività',
      not_allowed: 'Piano Roth\nVersamenti per i tuoi dipendenti, che sono una spesa dell’attività',
    },
    us_solo_401k: {
      title: 'Solo 401(k)',
      allowed:
        'I tuoi versamenti come titolare e come dipendente, senza altro personale che il coniuge',
      not_allowed: 'Piano Roth\nLa parte del limite annuo già usata nel 401(k) di un altro lavoro',
    },
    us_overtime: {
      title: 'Straordinari',
      allowed:
        'La sola maggiorazione del 50% sulle ore pagate una volta e mezza, nella casella 12 del W-2',
      not_allowed: 'Retribuzione delle festività\nStraordinari previsti solo dal contratto',
    },
    us_tips: {
      title: 'Mance',
      allowed: 'Mance in contanti o con carta per i lavori nell’elenco dell’IRS',
      not_allowed: 'Supplementi di servizio automatici\nMance oltre l’utile della tua attività',
    },
    us_car_loan: {
      title: 'Interessi sul prestito auto',
      allowed: 'Auto nuova per uso personale assemblata negli USA, con prestito contratto dal 2025',
      not_allowed: 'Auto usate o in leasing',
    },
    us_child_care: {
      title: 'Cura di figli e persone a carico',
      allowed: 'Asilo, babysitter o centro diurno per consentirti di lavorare',
      not_allowed:
        'Campi con pernottamento e rette scolastiche\nSpese coperte da un FSA per l’assistenza',
    },
    us_college: {
      title: 'Primi quattro anni di college',
      allowed: 'Rette, tasse e libri di testo per chi studia almeno a metà tempo',
      not_allowed:
        'Alloggio, vitto e trasporti\nUn pagamento oltre la tua imposta, per la maggior parte degli studenti sotto i 24 anni',
    },
    us_learning: {
      title: 'Altri corsi',
      allowed: 'Rette per gli anni successivi, studi post laurea o formazione professionale',
      not_allowed: 'Studente per cui richiedi la detrazione per il college',
    },
    us_saver: {
      title: 'Saver’s Credit',
      allowed: 'Versamenti a un IRA o 401(k) se hai un reddito basso',
      not_allowed: 'Studenti a tempo pieno e persone a carico',
    },
    au_standard: {
      title: 'Deduzione forfettaria',
      allowed: 'Tutti i dipendenti, al netto delle spese di lavoro per cui chiedi la deduzione',
    },
    au_low_income: {
      title: 'Detrazione per redditi bassi',
      allowed: 'Redditi bassi, con calcolo a cura dell’ATO',
    },
    au_worker: {
      title: 'Working Australians offset',
      allowed: 'Chi paga imposte sullo stipendio o su un’attività',
    },
    au_senior: {
      title: 'Detrazione per anziani e pensionati',
      allowed: 'Età prevista per l’Age Pension e reddito basso',
    },
    au_small_business: {
      title: 'Detrazione per piccole imprese',
      allowed: 'Una parte dell’imposta sull’utile dell’attività',
    },
    au_zone: {
      title: 'Detrazione per zona',
      allowed:
        'Abitazione abituale in una zona remota\nL’ATO aumenta l’importo per le persone a carico',
    },
    au_home: {
      title: 'Lavoro da casa',
      allowed:
        'La tariffa oraria dell’ATO copre energia, internet, telefono e cancelleria\nRegistro delle ore e una fattura per ogni tipo di spesa',
      not_allowed: 'Affitto e interessi sul mutuo\nTelefono o internet indicati una seconda volta',
    },
    au_car: {
      title: 'Auto per lavoro',
      allowed:
        'Tragitti in auto verso clienti o tra due luoghi di lavoro, fino a 5.000 km per auto\nCon un registro dei tragitti puoi dedurre di più in base ai costi effettivi',
      not_allowed: 'Tragitto casa-lavoro\nAuto fornita dal datore di lavoro',
    },
    au_travel: {
      title: 'Trasferte di lavoro',
      allowed: 'Voli, taxi e pedaggi per lavoro\nAlbergo e pasti nelle trasferte con pernottamento',
      not_allowed: 'Tragitto casa-lavoro\nRimborsi del datore di lavoro',
    },
    au_clothing: {
      title: 'Abiti da lavoro e lavaggio',
      allowed:
        'Divise con logo, scarpe antinfortunistiche e indumenti protettivi\nLavaggio di questi capi',
      not_allowed: 'Abiti eleganti e normali pantaloni neri',
    },
    au_study: {
      title: 'Corsi per il tuo lavoro',
      allowed: 'Rette e libri di testo per il lavoro che svolgi attualmente',
      not_allowed: 'Importi HECS-HELP e rimborso di prestiti\nStudi per cambiare professione',
    },
    au_tools: {
      title: 'Attrezzi, telefono e altre spese',
      allowed:
        'Attrezzi e attrezzature per la quota di utilizzo lavorativo\nPer i beni più costosi, una quota ogni anno',
      not_allowed: 'Tutto ciò che ha pagato il datore di lavoro\nCura dei figli e multe',
    },
    au_union: {
      title: 'Quote sindacali e professionali',
      allowed:
        'Quote sindacali e iscrizioni ad associazioni professionali\nSi aggiungono alla deduzione forfettaria',
      not_allowed: 'Quote di circoli ricreativi',
    },
    au_tax_agent: {
      title: 'Consulente fiscale',
      allowed: 'Compenso di un consulente abilitato\nSoftware fiscale',
      not_allowed: 'Sanzioni e interessi dell’ATO',
    },
    au_super: {
      title: 'Versamenti personali al super',
      allowed:
        'Versamenti dal tuo conto bancario al tuo fondo\nIl fondo ha confermato la tua dichiarazione d’intenti\nOltre 250.000 $ di reddito e super insieme, un altro 15% è fatturato a parte',
      not_allowed:
        'Salary sacrifice e quota del datore di lavoro\nDai 67 anni, salvo che tu abbia lavorato 40 ore in 30 giorni. Dai 75 anni, sempre esclusi',
    },
    au_income_protection: {
      title: 'Tutela del reddito',
      allowed: 'Copertura che sostituisce lo stipendio quando non puoi lavorare',
      not_allowed: 'Copertura vita o per malattie gravi\nPremi pagati tramite super',
    },
    au_investment_costs: {
      title: 'Spese di investimento',
      allowed: 'Interessi su un prestito per acquistare azioni\nSpese di tenuta del conto',
      not_allowed: 'Compenso per il primo piano di investimento',
    },
    au_donations: {
      title: 'Donazioni',
      allowed: 'Enti benefici con qualifica DGR\nDonazioni tramite il datore di lavoro',
      not_allowed: 'Biglietti della lotteria e crowdfunding\nDonazioni ai familiari',
    },
    au_political: {
      title: 'Donazioni politiche',
      allowed:
        'Donazioni e quote di adesione a partiti registrati, fino a 1.500 $\nDonazioni a candidati indipendenti, fino a 1.500 $',
      not_allowed: 'Donazioni di imprese',
    },
    au_spouse_super: {
      title: 'Super per il coniuge',
      allowed: 'Versamenti al fondo del coniuge con il tuo reddito già tassato',
      not_allowed: 'Ripartizione di contributi già versati',
    },
    au_benefits: {
      title: 'Sussidi pubblici',
      allowed: 'JobSeeker, Youth Allowance o Austudy, da includere anche negli altri redditi',
      not_allowed: 'Age Pension e assegni familiari',
    },
    au_private_health: {
      title: 'Assicurazione sanitaria privata',
      allowed: 'Premi per copertura ospedaliera o integrativa che hai pagato senza sconto',
      not_allowed: 'Premi già ridotti dall’assicuratore\nMaggiorazione Lifetime e spese mediche',
    },
    au_franking: {
      title: 'Franking credits',
      allowed:
        'Crediti indicati nei prospetti dei dividendi, da includere anche negli altri redditi',
      not_allowed:
        'Azioni detenute per meno di 45 giorni, quando i tuoi crediti raggiungono 5.000 $ l’anno',
    },
    ca_basic: {
      title: 'Importo personale di base',
      allowed: 'Per tutti, con importo ridotto per i redditi alti',
    },
    ca_employment: {
      title: 'Canada employment amount',
      allowed: 'Chiunque abbia un lavoro',
    },
    ca_contributions: {
      title: 'CPP ed EI',
      allowed: 'Quota base dei tuoi contributi indicata sul T4',
    },
    ca_cpp: {
      title: 'Maggiorazione CPP',
      allowed: 'Quota aggiuntiva dei tuoi contributi CPP',
    },
    ca_spouse: {
      title: 'Importo per il coniuge',
      allowed: 'Partner con reddito basso o nullo',
    },
    ca_eligible: {
      title: 'Persona a carico idonea',
      allowed: 'Un figlio convivente, se non hai un partner',
    },
    ca_age: {
      title: 'Importo per età',
      allowed: 'Dai 65 anni, con importo decrescente all’aumentare del reddito',
    },
    ca_pension: {
      title: 'Importo per pensione',
      allowed: 'Pensione privata o pagamenti da un RRIF',
    },
    ca_disability: {
      title: 'Importo per disabilità',
      allowed: 'Chi ha un T2201 approvato e la quota ceduta da un figlio',
    },
    ca_manitoba: {
      title: 'Assegno familiare del Manitoba',
      allowed: 'Tu, un partner e i tuoi figli, meno al crescere del reddito',
    },
    ca_saskatchewan: {
      title: 'Importi familiari del Saskatchewan',
      allowed: 'Ogni figlio sotto i 18 anni\nTu, dai 65 anni',
    },
    ca_home_buyers: {
      title: 'Importo per l’acquisto della casa',
      allowed:
        'La tua prima casa, nell’anno in cui l’hai comprata\nUn solo importo per la casa, condiviso da tutti coloro che l’hanno comprata',
    },
    ca_workers_benefit: {
      title: 'Sussidio per i lavoratori',
      allowed:
        'Stipendi o utili bassi, dai 19 anni\nRicevi l’importo anche se non devi pagare imposte',
    },
    ca_rrsp: {
      title: 'RRSP',
      allowed:
        'RRSP personale o coniugale\nContano anche i versamenti nei primi 60 giorni dell’anno successivo',
      not_allowed: 'Depositi TFSA\nRimborsi dell’Home Buyers’ Plan',
    },
    ca_fhsa: {
      title: 'Conto di risparmio prima casa',
      allowed: 'Versamenti sul tuo FHSA entro il 31 dicembre',
      not_allowed: 'Trasferimenti da un RRSP',
    },
    ca_child_care: {
      title: 'Cura dei figli',
      allowed:
        'Asilo, babysitter o centro diurno per consentirti di lavorare\nLa deduzione spetta al partner che guadagna meno',
      not_allowed:
        'Rette scolastiche e corsi sportivi\nUn familiare sotto i 18 anni come assistente\nL’assistenza a un figlio di 17 anni',
    },
    ca_union: {
      title: 'Quote sindacali e professionali',
      allowed: 'Quote annuali nella casella 44 del T4 o su una ricevuta',
      not_allowed: 'Quote di prima iscrizione e licenze',
    },
    ca_home_office: {
      title: 'Lavoro da casa',
      allowed:
        'Quota di affitto, elettricità, riscaldamento e internet relativa al lavoro\nIl datore di lavoro ha firmato un T2200',
      not_allowed: 'Interessi sul mutuo\nMobili',
    },
    ca_moving: {
      title: 'Trasloco per lavoro',
      allowed:
        'Nuova casa almeno 40 km più vicina alla nuova sede di lavoro o di studio a tempo pieno',
      not_allowed: 'Rimborsi del datore di lavoro',
    },
    ca_investment_costs: {
      title: 'Spese di investimento',
      allowed:
        'Interessi su prestiti contratti per produrre reddito\nSpese per conti soggetti a tassazione',
      not_allowed:
        'Spese RRSP, FHSA o TFSA\nCommissioni di negoziazione\nPrestito per un investimento che può dare solo plusvalenze',
    },
    ca_medical: {
      title: 'Spese mediche',
      allowed:
        'Dentista, farmaci prescritti, occhiali e premi sanitari privati\nQualsiasi periodo di 12 mesi che termina nell’anno',
      not_allowed: 'Palestra e vitamine\nRimborsi di un piano assicurativo',
    },
    ca_training: {
      title: 'Canada training credit',
      allowed:
        'Metà delle rette dei corsi entro il limite indicato nell’avviso di accertamento\nInserisci le rette anche in Tasse di iscrizione ai corsi',
      not_allowed: 'Chi ha meno di 26 anni o più di 65',
    },
    ca_tuition: {
      title: 'Tasse di iscrizione ai corsi',
      allowed: 'Rette indicate sul T2202 o su un certificato estero',
      not_allowed: 'Libri e alloggio\nImporti pagati dal datore di lavoro',
    },
    ca_student_loan: {
      title: 'Interessi sui prestiti per studi',
      allowed: 'Interessi su un prestito pubblico per gli studi',
      not_allowed: 'Prestiti bancari e linee di credito\nRimborso della quota capitale',
    },
    ca_accessibility: {
      title: 'Accessibilità della casa',
      allowed: 'Rampe, maniglioni e docce a filo pavimento',
      not_allowed: 'Riparazioni ed elettrodomestici\nSpese già indicate tra quelle mediche',
    },
    ca_dividends: {
      title: 'Detrazione sui dividendi',
      allowed:
        'Detrazione federale sul T5 (caselle 12 e 26)\nAnche la provincia concede una detrazione, qui non calcolata',
      not_allowed: 'Dividendi esteri',
    },
    ca_educator: {
      title: 'Materiale scolastico',
      allowed:
        'Materiale pagato da insegnanti o educatori della prima infanzia\nUn computer o una stampante che la scuola non ha fornito',
      not_allowed: 'Mobili\nRimborsi della scuola',
    },
    ca_support_worker: {
      title: 'Detrazione per assistenti',
      allowed: 'Retribuzione certificata dal datore di lavoro per l’assistenza alla persona',
      not_allowed: 'Retribuzione per altri lavori',
    },
    ca_donations: {
      title: 'Donazioni',
      allowed: 'Enti benefici registrati, con ricevuta ufficiale',
      not_allowed: 'Donazioni a persone fisiche\nBiglietti della lotteria',
    },
    ca_political: {
      title: 'Donazioni politiche',
      allowed: 'Partiti e candidati federali, con ricevuta ufficiale',
      not_allowed: 'Partiti provinciali, per cui spetta una detrazione distinta',
    },
    de_work_lump: {
      title: 'Deduzione forfettaria dipendenti',
      allowed: 'Tutti i dipendenti, al netto delle spese di lavoro che deduci',
    },
    de_special_lump: {
      title: 'Forfait per spese speciali',
      allowed: 'Chi non sostiene spese per donazioni, cura dei figli o simili',
    },
    de_single_parent: {
      title: 'Agevolazione per genitore solo',
      allowed: 'Nessun altro adulto in casa\nImporto maggiore per ogni figlio successivo al primo',
    },
    de_disability: {
      title: 'Forfait per disabilità',
      allowed:
        'In base al grado indicato sul verbale, in sostituzione delle spese di assistenza effettive',
    },
    de_carer: {
      title: 'Forfait per chi presta assistenza',
      allowed: 'Assistenza gratuita in casa, in base al grado di assistenza',
    },
    de_students: {
      title: 'Figli in formazione',
      allowed: 'Figlio maggiorenne in formazione che vive fuori casa',
    },
    de_children: {
      title: 'Deduzioni per figli',
      allowed:
        'Si applicano se il risparmio supera l’assegno per i figli, che in tal caso viene compensato',
    },
    de_commute: {
      title: 'Tragitto casa-lavoro',
      allowed:
        'Solo andata, per ogni chilometro intero e ogni giorno in ufficio\nIn auto propria senza limite. In treno, autobus o bici fino a 4.500 € o al costo dei biglietti se superiore',
      not_allowed: 'Tragitto di ritorno\nGiorni a casa',
    },
    de_home_office: {
      title: 'Lavoro da casa',
      allowed: 'Elenco dei giorni in cui hai lavorato prevalentemente da casa',
      not_allowed:
        'Giorni in cui sei andato anche in ufficio, salvo che tu non abbia una postazione a disposizione',
    },
    de_work_costs: {
      title: 'Attrezzature e corsi di lavoro',
      allowed: 'Computer portatile, corsi, candidature e trasferte',
      not_allowed: 'Abiti comuni\nRimborsi del datore di lavoro',
    },
    de_second_home: {
      title: 'Seconda casa per lavoro',
      allowed: 'Affitto e spese, fino a 1.000 € al mese\nUn viaggio a casa a settimana',
      not_allowed: 'Abitazione principale presso i genitori senza partecipare alle spese',
    },
    de_union: {
      title: 'Quote sindacali',
      allowed: 'Quote versate a un sindacato in aggiunta alla deduzione forfettaria',
      not_allowed: 'Associazioni professionali, da includere nelle spese di lavoro',
    },
    de_pension: {
      title: 'Contributi pensionistici pubblici',
      allowed: 'La tua quota al rigo 23 della certificazione',
      not_allowed: 'Quota del datore di lavoro',
    },
    de_basisrente: {
      title: 'Basisrente (Rürup)',
      allowed: 'I tuoi versamenti a un piano pensionistico di base certificato',
      not_allowed: 'Piani pensionistici privati ordinari',
    },
    de_health: {
      title: 'Assicurazione sanitaria',
      allowed:
        'Copertura obbligatoria, rigo 25\nCopertura privata di base, meno la quota del datore di lavoro',
      not_allowed: 'Servizi aggiuntivi come la camera singola',
    },
    de_care: {
      title: 'Polizza per non autosufficienza',
      allowed: 'La tua quota al rigo 26 della certificazione',
      not_allowed: 'Quota del datore di lavoro',
    },
    de_insurance: {
      title: 'Altre assicurazioni',
      allowed:
        'Assicurazione contro la disoccupazione (rigo 27)\nResponsabilità civile, infortuni, invalidità e polizza temporanea caso morte',
      not_allowed: 'Polizze per il contenuto della casa, tutela legale e kasko auto',
    },
    de_church_tax: {
      title: 'Imposta ecclesiastica versata',
      allowed: 'Quanto hai pagato nell’anno al netto dei rimborsi',
      not_allowed: 'Imposta ecclesiastica sugli investimenti tassati ad aliquota fissa',
    },
    de_childcare: {
      title: 'Cura dei figli',
      allowed: 'Asilo, assistente all’infanzia o doposcuola, pagati con bonifico',
      not_allowed: 'Pasti, lezioni e sport\nContanti',
    },
    de_school: {
      title: 'Rette scolastiche',
      allowed: 'Scuola privata riconosciuta nell’UE o nel SEE',
      not_allowed: 'Vitto e alloggio\nUniversità',
    },
    de_first_training: {
      title: 'Prima laurea o formazione iniziale',
      allowed: 'Rette, materiali e viaggi per la formazione iniziale',
      not_allowed: 'Formazione successiva, da includere nelle spese di lavoro',
    },
    de_medical: {
      title: 'Spese mediche',
      allowed:
        'Dentista, farmaci prescritti, occhiali e casa di riposo\nUn importo fisso di 900 € per i viaggi con un grado di 80, o 70 con marchio G; 4.500 € con aG, H, Bl o TBl',
      not_allowed: 'Importi pagati dall’assicurazione\nAlimenti dietetici e spese di divorzio',
    },
    de_support: {
      title: 'Mantenimento di familiari',
      allowed: 'Bonifici a genitori o a un figlio maggiorenne in difficoltà',
      not_allowed:
        'Figlio per cui ricevi l’assegno familiare\nQuota del reddito del familiare superiore a 624 €',
    },
    de_household: {
      title: 'Aiuto in casa',
      allowed: 'Addetti alle pulizie, giardinieri o assistenti pagati con bonifico',
      not_allowed: 'Materiali\nContanti\nDi un aiutante con minijob, più di 2.550 € l’anno',
    },
    de_craftsmen: {
      title: 'Artigiani',
      allowed: 'Manodopera e trasferta per lavori sulla tua casa',
      not_allowed: 'Materiali e nuove costruzioni\nLavori con sovvenzioni pubbliche',
    },
    de_energy: {
      title: 'Riqualificazione energetica',
      allowed:
        'Il costo totale di isolamento, finestre o riscaldamento: da indicare di nuovo in ciascuno dei tre anni, sei settimi nel terzo, al massimo 171.428 €\nLa tua casa di proprietà, costruita da oltre 10 anni',
      not_allowed: 'Casa che dai in affitto\nLavori con sovvenzioni pubbliche',
    },
    de_energy_2027: {
      title: 'Riqualificazione energetica',
      allowed:
        'Il costo totale di isolamento, finestre o riscaldamento: da indicare di nuovo in ciascuno dei tre anni\nLa tua casa di proprietà, costruita da oltre 10 anni',
      not_allowed: 'Casa che dai in affitto\nLavori con sovvenzioni pubbliche',
    },
    de_donations: {
      title: 'Donazioni',
      allowed: 'Enti benefici, chiese e fondazioni',
      not_allowed: 'Quote di associazioni sportive\nBiglietti della lotteria',
    },
    de_party: {
      title: 'Donazioni ai partiti',
      allowed: 'Donazioni e quote versate a un partito politico',
      not_allowed: 'Partiti esclusi dal finanziamento pubblico',
    },
    fr_ten: {
      title: '10% per spese di lavoro',
      allowed: 'Tutti i dipendenti, ciascuno separatamente',
    },
    fr_pension_ten: {
      title: '10% sulle pensioni',
      allowed: 'Pensioni e assegni di mantenimento ricevuti',
    },
    fr_elder: {
      title: 'Oltre 65 anni o con disabilità',
      allowed: 'Ciascuno di voi con reddito modesto',
    },
    fr_family: {
      title: 'Quoziente familiare',
      allowed:
        'Mezza quota per ciascuno dei primi due figli, poi una quota intera\nQuota maggiore in caso di disabilità o per chi cresce i figli da solo',
    },
    fr_rebate: {
      title: 'Sconto per imposte basse',
      allowed: 'Chi ha un’imposta di importo ridotto (décote)',
    },
    fr_real_costs: {
      title: 'Spese di lavoro effettive',
      allowed:
        'Tragitto casa-lavoro secondo la tabella ufficiale\nPasti fuori casa, abiti da lavoro e corsi',
      not_allowed: 'Oltre 40 km per tratta senza giustificazione\nRimborsi del datore di lavoro',
    },
    fr_home_help: {
      title: 'Aiuto in casa',
      allowed: 'Pulizie, ripetizioni o cura dei figli a casa tua',
      not_allowed:
        'Contanti\nCredito già scontato in fattura\nOltre 5.000 € per giardinaggio, 3.000 € per assistenza informatica o 500 € per piccole riparazioni',
    },
    fr_childcare: {
      title: 'Cura dei figli fuori casa',
      allowed: 'Asilo, assistente all’infanzia autorizzato o doposcuola',
      not_allowed: 'Pasti\nFigli che al 1° gennaio hanno almeno 6 anni',
    },
    fr_plan: {
      title: 'Piano pensionistico (PER)',
      allowed: 'I tuoi versamenti volontari',
      not_allowed: 'Versamenti dai 70 anni in poi\nVersamenti che hai scelto di non dedurre',
    },
    fr_maintenance: {
      title: 'Assegni di mantenimento',
      allowed:
        'Figlio che vive con l’altro genitore\nGenitore in difficoltà o ex coniuge in base a una sentenza',
      not_allowed: 'Affidamento condiviso\nSpese per le visite',
    },
    fr_adult_child: {
      title: 'Mantenimento di figli maggiorenni',
      allowed: 'Affitto, vitto e bonifici per un figlio in difficoltà',
      not_allowed: 'Figlio incluso nella tua dichiarazione',
    },
    fr_union: {
      title: 'Quote sindacali',
      allowed:
        'Sindacati di dipendenti e pensionati, fino all’1% dello stipendio o della pensione di ciascun iscritto',
      not_allowed: 'Quote che conti già tra le spese di lavoro effettive',
    },
    fr_sme: {
      title: 'Azioni di piccole imprese',
      allowed: 'Azioni di nuova emissione di una società non quotata, sottoscritte in denaro',
      not_allowed: 'Azioni quotate\nAzioni rivendute entro cinque anni',
    },
    fr_gifts_aid: {
      title: 'Donazioni a enti di assistenza',
      allowed:
        'Pasti, cure o alloggi gratuiti per persone in difficoltà\nAiuti alle vittime di violenza domestica',
      not_allowed: 'Donazioni con qualcosa in cambio',
    },
    fr_gifts: {
      title: 'Altre donazioni',
      allowed: 'Ricerca, arte, sport, religione e altri enti benefici',
      not_allowed: 'Acquisti e biglietti della lotteria',
    },
    fr_party: {
      title: 'Partiti politici',
      allowed: 'Quote di iscrizione e donazioni con carta o bonifico',
      not_allowed: 'Contanti',
    },
    fr_care_home: {
      title: 'Casa di riposo',
      allowed: 'Spese di alloggio e assistenza per una persona inclusa nella tua dichiarazione',
      not_allowed: 'Cure mediche\nRetta di un genitore, da indicare tra le spese di mantenimento',
    },
    nl_general: {
      title: 'Detrazione generale',
      allowed: 'Per tutti, con importo decrescente all’aumentare del reddito',
    },
    nl_labour: {
      title: 'Detrazione per lavoro',
      allowed: 'Chi percepisce uno stipendio o realizza utili',
    },
    nl_parent: {
      title: 'Detrazione per genitori lavoratori',
      allowed: 'Figlio convivente sotto i 12 anni\nSolo per il partner che guadagna meno',
    },
    nl_elderly: {
      title: 'Detrazione per anziani',
      allowed: 'Dall’età per la pensione statale, con importo ridotto per i redditi più alti',
    },
    nl_elderly_single: {
      title: 'Detrazione per anziani soli',
      allowed: 'Chi percepisce la pensione statale per persone sole',
    },
    nl_self_employed: {
      title: 'Deduzione per lavoratori autonomi',
      allowed: 'Almeno 1.225 ore dedicate alla tua attività\nImporto maggiore per chi inizia',
    },
    nl_small_business: {
      title: 'Esenzione per piccole imprese',
      allowed: 'Una quota dell’utile di ogni attività',
    },
    nl_mortgage: {
      title: 'Interessi sul mutuo',
      allowed:
        'Interessi sul mutuo per la casa in cui vivi, per 30 anni al massimo\nMutui dal 2013 solo se li ripaghi mese per mese\nSpese notarili, perizia e consulenza per il mutuo',
      not_allowed:
        'Rimborso della quota capitale\nAgenzia immobiliare e fatture di ristrutturazione',
    },
    nl_commute: {
      title: 'Trasporti pubblici per il lavoro',
      allowed:
        'Importo della tabella dei trasporti per la tua distanza e i tuoi giorni, al netto di quanto pagato dal datore di lavoro',
      not_allowed: 'Auto o bicicletta\nMeno di 10 km per tratta',
    },
    nl_annuity: {
      title: 'Pensione privata (lijfrente)',
      allowed: 'Versamenti su un conto o una polizza di rendita entro la quota disponibile',
      not_allowed: 'Contributi pensionistici tramite il datore di lavoro\nRisparmi ordinari',
    },
    nl_disability: {
      title: 'Polizza per inabilità al lavoro',
      allowed: 'Copertura privata che eroga una rendita periodica',
      not_allowed: 'Copertura che paga in un’unica soluzione\nPremi tramite il datore di lavoro',
    },
    nl_medical: {
      title: 'Medici e dentisti',
      allowed: 'Cure non coperte dall’assicurazione sanitaria',
      not_allowed:
        'Premi sanitari e franchigia (eigen risico)\nImporti per cui potevi ottenere un rimborso',
    },
    nl_medicine: {
      title: 'Farmaci, ausili e trasporti',
      allowed:
        'Farmaci prescritti, apparecchi acustici e viaggi dal medico\nL’importo fissato per una dieta su prescrizione\nAssistenza domiciliare per malattia, con fattura; oltre circa 40.000 € di reddito, conta solo la parte che supera dall’1 al 3% di quel reddito',
      not_allowed:
        'Occhiali, sedie a rotelle e scooter per disabili\nPremi dell’assicurazione sanitaria',
    },
    nl_gifts: {
      title: 'Donazioni occasionali',
      allowed:
        'Bonifici a un ente benefico con qualifica ANBI\nUn ente ANBI culturale conta 1,25 volte: inserisci l’importo già aumentato, fino a 1.250 € in più',
      not_allowed: 'Contanti e biglietti della lotteria',
    },
    nl_gifts_periodic: {
      title: 'Donazioni con accordo scritto',
      allowed:
        'Lo stesso importo ogni anno per almeno cinque anni, con accordo scritto con un ANBI o un club di 25 soci o più',
      not_allowed: 'Donazioni anteriori alla firma',
    },
    nl_alimony: {
      title: 'Mantenimento dell’ex partner',
      allowed: 'Versamenti all’ex coniuge',
      not_allowed: 'Mantenimento dei figli\nSpese legali',
    },
    nl_weekend_care: {
      title: 'Familiari con disabilità a casa',
      allowed:
        'Giorni in cui un figlio, un fratello, una sorella o una persona sotto la tua tutela, di almeno 21 anni e residente in una struttura, sta da te\nViaggi in auto per andare a prenderli e riportarli, 0,25 € al km',
      not_allowed: 'Spese rimborsate',
    },
    es_savings: {
      title: 'Interessi, dividendi e plusvalenze',
      allowed: 'Tassati secondo scaglioni specifici',
      not_allowed: 'Perdite non ancora compensate',
    },
    es_flat_costs: {
      title: 'Spese di lavoro forfettarie',
      allowed: 'Tutti i dipendenti\nImporto maggiore in caso di disabilità',
    },
    es_work_cut: {
      title: 'Riduzione per stipendi bassi',
      allowed: 'Stipendio basso e pochi altri redditi',
    },
    es_joint: {
      title: 'Dichiarazione congiunta',
      allowed: 'Coppia o genitore solo con figli',
    },
    es_minimum: {
      title: 'Minimo personale e familiare',
      allowed:
        'Tu, i figli e i genitori conviventi\nImporto maggiore dai 65 anni o in caso di disabilità',
    },
    es_low_wage: {
      title: 'Detrazione per stipendi bassi',
      allowed: 'Stipendio vicino al salario minimo',
    },
    es_maternity: {
      title: 'Detrazione per maternità',
      allowed: 'Ogni figlio sotto i 3 anni\nRicevi l’importo anche se non devi pagare imposte',
    },
    es_large_family: {
      title: 'Detrazione per famiglie numerose',
      allowed:
        'Famiglie con riconoscimento ufficiale, se lavori o ricevi un sussidio\nMetà ciascuno se la richiedono entrambi i genitori\nRicevi l’importo anche se non devi pagare imposte',
    },
    es_social: {
      title: 'Previdenza sociale',
      allowed: 'I tuoi contributi indicati nella certificazione',
      not_allowed: 'Contributi del datore di lavoro',
    },
    es_union: {
      title: 'Quote sindacali',
      allowed: 'Iscrizione a un sindacato',
      not_allowed: 'Quote versate a un partito politico',
    },
    es_college: {
      title: 'Quote degli ordini professionali',
      allowed: 'Quote obbligatorie per il tuo lavoro',
      not_allowed: 'Associazioni facoltative e corsi',
    },
    es_legal: {
      title: 'Cause contro il datore di lavoro',
      allowed: 'Avvocato per un licenziamento o una vertenza retributiva',
      not_allowed: 'Divorzio e altre cause private',
    },
    es_pension: {
      title: 'Piano pensionistico',
      allowed: 'I tuoi versamenti a un piano pensionistico o PPA',
      not_allowed: 'Normali polizze vita o di risparmio',
    },
    es_company_plan: {
      title: 'Piano pensionistico aziendale',
      allowed:
        'I tuoi versamenti fino alla quota del datore di lavoro e la sua quota se inclusa nello stipendio',
      not_allowed: 'Versamenti superiori alla quota del datore di lavoro',
    },
    es_maintenance: {
      title: 'Mantenimento dell’ex coniuge',
      allowed: 'Versamenti stabiliti dal tribunale',
      not_allowed: 'Mantenimento dei figli\nVersamenti volontari',
    },
    es_rent: {
      title: 'Affitto',
      allowed: 'Casa in cui vivi con contratto di locazione\nBonifici come prova',
      not_allowed:
        'Seconda casa o casa di vacanza\nFamiglia che possiede una casa nel raggio di 50 km',
    },
    es_insulation: {
      title: 'Lavori di isolamento',
      allowed:
        'Lavori che riducono il fabbisogno di riscaldamento e raffrescamento\nCertificazioni energetiche prima e dopo i lavori',
      not_allowed: 'Contanti\nCaldaie a combustibili fossili',
    },
    es_energy: {
      title: 'Riqualificazione energetica',
      allowed: 'Lavori che riducono i consumi energetici del 30% o portano alla classe A o B',
      not_allowed: 'Contanti\nLavori già indicati come isolamento',
    },
    es_building: {
      title: 'Riqualificazione dell’edificio',
      allowed: 'La tua quota dei lavori di riqualificazione energetica dell’intero edificio',
      not_allowed: 'Contanti\nLavori limitati al tuo appartamento',
    },
    es_solar: {
      title: 'Pannelli solari',
      allowed: 'Pannelli sulla tua casa e batterie installate insieme ai pannelli',
      not_allowed: 'Impianto già indicato tra i lavori di riqualificazione energetica',
    },
    es_solar_building: {
      title: 'Pannelli solari condominiali',
      allowed: 'La tua quota dei pannelli installati dal condominio per le abitazioni',
      not_allowed: 'Impianto già indicato tra i lavori di riqualificazione energetica',
    },
    es_electric_car: {
      title: 'Auto elettrica',
      allowed:
        'Auto nuova elettrica o ibrida plug-in per uso personale, acquistata o pagata per un quarto entro la fine del 2026',
      not_allowed: 'Auto usate e aziendali',
    },
    es_charger: {
      title: 'Punto di ricarica',
      allowed: 'Dispositivo di ricarica a casa con fattura dell’installatore',
      not_allowed: 'Dispositivo di ricarica per un’attività',
    },
    es_startup: {
      title: 'Azioni di una start-up',
      allowed: 'Azioni di nuova emissione di una società non quotata di recente costituzione',
      not_allowed: 'Azioni quotate\nPartecipazione familiare superiore al 40%',
    },
    es_old_mortgage: {
      title: 'Casa acquistata prima del 2013',
      allowed: 'Quote capitale, interessi e assicurazione collegata',
      not_allowed: 'Casa acquistata dal 2013\nAgevolazione mai richiesta prima del 2013',
    },
    es_donations: {
      title: 'Donazioni',
      allowed: 'Enti benefici, fondazioni e università',
      not_allowed: 'Donazioni o crowdfunding per una persona',
    },
    es_party: {
      title: 'Iscrizione a partiti',
      allowed: 'Quote di iscrizione a un partito politico',
      not_allowed: 'Quote sindacali',
    },
    es_regional: {
      title: 'Detrazioni regionali',
      allowed:
        'Detrazione della tua regione a cui hai diritto, ad esempio per affitto per giovani, asilo nido, libri scolastici o nascita di un figlio',
      not_allowed: 'Detrazioni di un’altra regione',
    },
    es_nursery: {
      title: 'Asilo nido',
      allowed: 'Iscrizione, frequenza e pasti presso un centro autorizzato',
      not_allowed: 'Spese coperte da buoni o contributi\nMesi di frequenza parziale',
    },
    it_work: {
      title: 'Detrazione per lavoro o pensione',
      allowed:
        'Per chi ha redditi da lavoro dipendente, pensione o attività, con importo decrescente all’aumentare del reddito',
    },
    it_wedge: {
      title: 'Ulteriore detrazione per dipendenti',
      allowed: 'Lavoratori dipendenti con reddito medio',
    },
    it_spouse: {
      title: 'Coniuge a carico',
      allowed: 'Coniuge o parte dell’unione civile con reddito basso',
    },
    it_children: {
      title: 'Figli a carico da 21 a 29 anni',
      allowed:
        'Figli con reddito basso\nPer i più piccoli l’INPS eroga invece l’assegno unico e universale',
    },
    it_parents: {
      title: 'Ascendenti conviventi',
      allowed: 'Genitori e nonni conviventi con reddito basso',
    },
    it_tenant: {
      title: 'Detrazione per inquilini',
      allowed:
        'Contratto di locazione registrato per l’abitazione principale\nRicevi l’importo anche se non devi pagare imposte',
    },
    it_medical: {
      title: 'Spese sanitarie',
      allowed:
        'Visite, esami, cure dentistiche e farmaci con codice fiscale sullo scontrino\nAnche per i familiari a carico',
      not_allowed: 'Spese di vitto in casa di riposo\nRimborsi del fondo sanitario aziendale',
    },
    it_mortgage: {
      title: 'Interessi mutuo abitazione principale',
      allowed:
        'Interessi passivi e onorario del notaio per il mutuo dell’abitazione principale, la tua quota se lo avete contratto insieme\nUna casa in cui sei andato ad abitare entro un anno dall’acquisto',
      not_allowed: 'Seconda casa\nOnorario del notaio per l’atto di compravendita',
    },
    it_renovation: {
      title: 'Recupero edilizio, casa principale',
      allowed:
        'Il costo intero dei lavori: da indicare di nuovo in ciascuno dei dieci anni\nPagato con il bonifico apposito (bonifico parlante)',
      not_allowed:
        'Manutenzione ordinaria del singolo appartamento\nPagamenti in contanti o con carta',
    },
    it_renovation_other: {
      title: 'Recupero edilizio, altre abitazioni',
      allowed: 'Il costo intero dei lavori: da indicare di nuovo in ciascuno dei dieci anni',
      not_allowed:
        'Manutenzione ordinaria del singolo appartamento\nPagamenti in contanti o con carta',
    },
    it_furniture: {
      title: 'Bonus mobili ed elettrodomestici',
      allowed:
        'Acquistati per una casa che ristrutturi: indica di nuovo il costo intero in ciascuno dei dieci anni',
      not_allowed: 'Senza ristrutturazione\nContanti\nGrandi elettrodomestici acquistati dal 2027',
    },
    it_furniture_old: {
      title: 'Mobili acquistati prima del 2024',
      allowed:
        'Per una casa che hai ristrutturato: indica di nuovo il costo intero in ciascuno dei dieci anni\nFino a 8.000 € nel 2023, 10.000 € nel 2022, 16.000 € nel 2021 e 10.000 € prima',
      not_allowed: 'Senza ristrutturazione\nContanti',
    },
    it_school: {
      title: 'Spese di istruzione non universitaria',
      allowed:
        'Rette, mensa, gite e scuolabus dalla scuola dell’infanzia alla secondaria di secondo grado',
      not_allowed: 'Asilo nido\nLibri e cancelleria',
    },
    it_creche: {
      title: 'Rette per asili nido',
      allowed: 'Rette per bambini sotto i 3 anni',
      not_allowed: 'Anno in cui l’INPS eroga il bonus asilo nido',
    },
    it_sport: {
      title: 'Attività sportive dei ragazzi',
      allowed: 'Iscrizione a società sportiva, palestra o piscina per ragazzi dai 5 ai 18 anni',
      not_allowed: 'Abbigliamento e attrezzature\nAttività sportive per adulti',
    },
    it_university: {
      title: 'Spese per istruzione universitaria',
      allowed:
        'Tasse di un’università statale\nPer le università non statali, fino al limite annuo per l’area disciplinare',
      not_allowed: 'Affitto e libri',
    },
    it_student_rent: {
      title: 'Affitto studenti universitari',
      allowed:
        'Contratto di locazione per uno studente iscritto a un’università distante oltre 100 km, in un’altra provincia',
      not_allowed: 'Deposito cauzionale, spese condominiali e di agenzia',
    },
    it_transport: {
      title: 'Abbonamenti al trasporto pubblico',
      allowed: 'Abbonamenti mensili e annuali, anche per i familiari',
      not_allowed: 'Biglietti singoli',
    },
    it_insurance: {
      title: 'Assicurazioni vita e infortuni',
      allowed: 'Copertura del rischio di morte o invalidità permanente',
      not_allowed: 'Assicurazione auto\nPolizze di risparmio',
    },
    it_vet: {
      title: 'Spese veterinarie',
      allowed: 'Visite, interventi e farmaci per gli animali da compagnia',
      not_allowed: 'Alimenti per animali',
    },
    it_carer: {
      title: 'Addetti all’assistenza personale',
      allowed:
        'Retribuzione di chi assiste una persona non autosufficiente, con certificazione medica',
      not_allowed: 'Cura dei bambini e pulizie',
    },
    it_donations: {
      title: 'Erogazioni liberali a ETS',
      allowed: 'Enti del Terzo settore (ETS) iscritti al registro, con carta o bonifico',
      not_allowed: 'Contanti\nStessa erogazione già dedotta dal reddito',
    },
    it_volunteers: {
      title: 'Erogazioni al volontariato',
      allowed: 'Organizzazioni di volontariato iscritte al registro, con carta o bonifico',
      not_allowed: 'Contanti',
    },
    it_aid: {
      title: 'Calamità e iniziative umanitarie',
      allowed: 'Enti riconosciuti e raccolte promosse dallo Stato',
      not_allowed: 'Contanti',
    },
    it_party: {
      title: 'Erogazioni ai partiti politici',
      allowed: 'Partiti iscritti al registro, con carta o bonifico',
      not_allowed: 'Contanti\nIscrizione a un sindacato',
    },
    it_pension_fund: {
      title: 'Previdenza complementare',
      allowed: 'Contributi versati da te e dal datore di lavoro a un fondo pensione',
      not_allowed: 'Importi già dedotti dal datore di lavoro in busta paga',
    },
    it_contributions: {
      title: 'Contributi previd. e assistenziali',
      allowed:
        'Contributi INPS dei lavoratori autonomi, versamenti volontari e riscatto degli anni di laurea',
      not_allowed: 'Contributi INPS già trattenuti in busta paga',
    },
    it_domestic: {
      title: 'Contributi per servizi domestici',
      allowed: 'Quota INPS a carico del datore di lavoro per colf, babysitter o badanti',
      not_allowed: 'Retribuzioni dei lavoratori domestici',
    },
    it_church: {
      title: 'Erogazioni a istituzioni religiose',
      allowed: 'Erogazioni ai fondi per il sostentamento del clero delle confessioni riconosciute',
      not_allowed: 'Offerte in contanti',
    },
    pt_specific: {
      title: 'Deduzione specifica',
      allowed:
        'Per chi percepisce uno stipendio o una pensione. Se superiori, si deducono i contributi versati',
    },
    pt_subsistence: {
      title: 'Minimo vitale',
      allowed: 'Reddito vicino al salario minimo',
    },
    pt_jovem: {
      title: 'IRS Jovem',
      allowed: 'Una quota del reddito da lavoro in base all’anno in cui ti trovi',
    },
    pt_children: {
      title: 'Figli',
      allowed: 'Ogni figlio fino a 25 anni, con importo maggiore per i più piccoli',
    },
    pt_parents: {
      title: 'Genitori conviventi',
      allowed: 'Genitori e nonni conviventi con pensione minima',
    },
    pt_disability: {
      title: 'Disabilità',
      allowed: 'Tu o i tuoi familiari, con disabilità di almeno il 60%',
    },
    pt_general: {
      title: 'Spese quotidiane',
      allowed:
        'Supermercato, elettricità, acqua, telefono, carburante e abbigliamento, con il tuo NIF in fattura',
      not_allowed: 'Fatture senza il tuo NIF\nAcquisti per un’attività',
    },
    pt_health: {
      title: 'Salute',
      allowed: 'Medici, dentisti, farmacia e assicurazione sanitaria',
      not_allowed: 'Rimborsi dell’assicurazione\nProdotti con IVA al 23% senza prescrizione',
    },
    pt_education: {
      title: 'Istruzione',
      allowed: 'Rette di asilo, scuola e università, libri di testo e mensa scolastica',
      not_allowed: 'Cancelleria e computer',
    },
    pt_student_rent: {
      title: 'Affitto per studenti',
      allowed:
        'Studente fino a 25 anni a oltre 50 km da casa, con contratto di locazione per studenti',
      not_allowed: 'Affitto per cui richiedi anche l’agevolazione per la tua abitazione',
    },
    pt_rent: {
      title: 'Affitto',
      allowed: 'Contratto di locazione registrato per la casa in cui vivi',
      not_allowed:
        'Una seconda casa\nLa quota pagata da un sussidio\nAnche gli interessi del mutuo: conta solo il più alto dei due',
    },
    pt_loan: {
      title: 'Interessi sul mutuo',
      allowed: 'Mutuo per la tua casa stipulato entro la fine del 2011',
      not_allowed: 'Rimborso della quota capitale\nMutui stipulati successivamente',
    },
    pt_invoice_vat: {
      title: 'IVA sulle fatture',
      allowed:
        'Importo indicato da e-Fatura per ristoranti, officine, parrucchieri, palestre, veterinari e abbonamenti ai trasporti',
      not_allowed: 'Prezzo di acquisto\nFatture senza il tuo NIF',
    },
    pt_ppr: {
      title: 'Risparmio previdenziale (PPR)',
      allowed: 'I tuoi versamenti a un PPR',
      not_allowed: 'Versamenti dopo il pensionamento',
    },
    pt_care_home: {
      title: 'Casa di riposo',
      allowed:
        'Casa di riposo, centro diurno o assistenza domiciliare per te o familiari con reddito basso',
      not_allowed: 'Spese mediche, da indicare tra quelle sanitarie',
    },
    pt_alimony: {
      title: 'Mantenimento di figli e coniuge',
      allowed: 'Versamenti stabiliti da un tribunale o da un accordo omologato',
      not_allowed: 'Figlio che dichiari anche a carico',
    },
    pt_domestic: {
      title: 'Collaboratori domestici',
      allowed: 'Retribuzione dichiarata alla previdenza sociale',
      not_allowed: 'Retribuzione non dichiarata',
    },
    pt_donations: {
      title: 'Donazioni',
      allowed: 'Denaro donato a enti sociali e culturali',
      not_allowed: 'Beni\nEnti non previsti dalla legge',
    },
    pt_disability_education: {
      title: 'Istruzione e disabilità',
      allowed: 'Scuola e riabilitazione per te o un figlio con disabilità di almeno il 60%',
      not_allowed: 'Quota coperta da un contributo',
    },
    pt_union: {
      title: 'Quote sindacali',
      allowed: 'Iscrizione a un sindacato',
      not_allowed: 'Quote di un ordine professionale',
    },
    pt_order: {
      title: 'Ordine professionale',
      allowed: 'Quote obbligatorie per la tua professione se aumentano la deduzione fissa',
      not_allowed: 'Associazioni a cui aderisci volontariamente',
    },
    pt_self_social: {
      title: 'Previdenza per l’attività',
      allowed: 'I tuoi contributi per la parte che supera un decimo degli incassi',
      not_allowed: 'Contributi trattenuti dallo stipendio',
    },
    id_free: {
      title: 'Importo esente (PTKP)',
      allowed: 'Tu, il coniuge e fino a tre persone a carico',
    },
    id_job: {
      title: 'Spese di lavoro',
      allowed: 'Chi ha un lavoro stabile (biaya jabatan)',
    },
    id_pension: {
      title: 'JHT e JP',
      allowed: 'La tua quota di entrambi i contributi BPJS Ketenagakerjaan indicata sul BPA1',
      not_allowed: 'BPJS Kesehatan\nQuota del datore di lavoro',
    },
    id_own_pension: {
      title: 'Contributi pensionistici propri',
      allowed: 'Versamenti legati allo stipendio a un fondo pensione autorizzato (DPLK)',
      not_allowed: 'Assicurazione sulla vita\nImporti già indicati sul BPA1',
    },
    id_zakat: {
      title: 'Zakat',
      allowed:
        'Zakat sul reddito o sul patrimonio tramite BAZNAS o un LAZ in elenco, con ricevuta\nNon più di quanto richiede la tua religione',
      not_allowed:
        'Infak e sedekah\nZakat versata direttamente a persone fisiche o già indicata sul BPA1',
    },
    id_religious: {
      title: 'Donazioni religiose obbligatorie',
      allowed: 'Enti cristiani, cattolici, buddisti, induisti o Khonghucu nell’elenco di DJP',
      not_allowed: 'Donazioni volontarie\nEnti non inclusi nell’elenco',
    },
    ph_pera: {
      title: 'PERA 5%',
      allowed: 'Depositi indicati nel certificato PERA (Form 2337) che utilizzi quest’anno',
      not_allowed: 'Pag-IBIG MP2\nFondi e assicurazioni ordinarie',
    },
    ph_bonus: {
      title: 'Tredicesima e premi',
      allowed: 'Tredicesima, premi e altri benefici fino al limite di esenzione',
      not_allowed: 'Stipendio ordinario',
    },
    ph_contributions: {
      title: 'SSS, PhilHealth e Pag-IBIG',
      allowed: 'I tuoi contributi obbligatori o GSIS per il pubblico impiego',
      not_allowed: 'MP2 e altre forme di risparmio volontario\nQuota del datore di lavoro',
    },
    ph_union: {
      title: 'Quote sindacali',
      allowed: 'Quote trattenute dallo stipendio',
      not_allowed: 'Quote di associazioni professionali',
    },
    ph_small_benefits: {
      title: 'Benefici di modico valore',
      allowed:
        'Riso, divise, assistenza medica e benefici simili entro i limiti del BIR (de minimis)',
      not_allowed: 'Parte che supera questi limiti',
    },
    ph_donations: {
      title: 'Donazioni',
      allowed: 'Donazioni dell’attività a enti benefici, chiese e scuole accreditati',
      not_allowed: 'Donazioni a persone fisiche\nGruppi non accreditati',
    },
    ph_standard: {
      title: 'Deduzione forfettaria',
      allowed: 'Una quota fissa delle vendite, senza ricevute',
    },
    ph_flat_free: {
      title: 'Vendite esenti',
      allowed: 'Chi applica l’aliquota dell’8% e non percepisce uno stipendio',
    },
    pl_costs: {
      title: 'Spese di lavoro dipendente',
      allowed: 'Tutti i dipendenti\nImporto maggiore se vivi in un altro comune',
    },
    pl_free_pay: {
      title: 'Retribuzione esente',
      allowed:
        'Retribuzione da lavoro dipendente o contratto di mandato entro il limite annuo\nAnche i redditi di un’attività, tranne sotto i 26 anni',
    },
    pl_child_relief: {
      title: 'Agevolazione per figli',
      allowed:
        'Ogni figlio, con importo maggiore dal terzo\nLa parte inutilizzata viene rimborsata fino all’importo dei contributi',
    },
    pl_social: {
      title: 'Contributi sociali',
      allowed: 'La tua quota indicata sul PIT-11',
      not_allowed: 'Quota del datore di lavoro\nContributo sanitario del 9%',
    },
    pl_own_social: {
      title: 'Previdenza per l’attività',
      allowed: 'Contributi ZUS versati per te',
      not_allowed: 'Contributi per il personale, da indicare tra le spese',
    },
    pl_own_health: {
      title: 'Contributi sanitari',
      allowed: 'Quota sanitaria dei tuoi versamenti ZUS',
      not_allowed: 'Copertura sanitaria privata',
    },
    pl_author: {
      title: 'Spese per diritti d’autore',
      allowed:
        'Spese al 50% indicate sul PIT-11 per attività creative\nLimite unico con la retribuzione esente',
      not_allowed: 'Lavoro senza cessione dei diritti d’autore',
    },
    pl_tickets: {
      title: 'Abbonamenti ai trasporti',
      allowed:
        'Abbonamenti nominativi a bus, treni o mezzi urbani per lavoro, se il costo supera l’importo forfettario',
      not_allowed: 'Carburante e biglietti singoli',
    },
    pl_union: {
      title: 'Quote sindacali',
      allowed: 'Quote versate a un sindacato direttamente o tramite busta paga',
      not_allowed: 'Quote versate ad altri enti',
    },
    pl_ikze: {
      title: 'IKZE',
      allowed: 'I tuoi versamenti su un conto pensionistico IKZE',
      not_allowed: 'IKE e PPK',
    },
    pl_internet: {
      title: 'Internet',
      allowed:
        'Internet fisso o mobile con fattura\nPer due anni consecutivi, una sola volta nella vita',
      not_allowed: 'Router e installazione',
    },
    pl_thermo: {
      title: 'Riqualificazione energetica',
      allowed:
        'Isolamento, finestre, pompa di calore o pannelli solari su una casa di tua proprietà\n53.000 zł a persona in tutto, non ogni anno',
      not_allowed: 'Caldaie a gas e condizionatori\nQuota coperta da un sussidio',
    },
    pl_rehab: {
      title: 'Spese per disabilità',
      allowed:
        'Terapie, soggiorni riabilitativi e dispositivi medici\nUso dell’auto, accompagnatore, cane da assistenza e prodotti per l’incontinenza: fino a 2.280 zł per ciascuna voce',
      not_allowed: 'Elettrodomestici\nSpese rimborsate',
    },
    pl_medicines: {
      title: 'Farmaci in caso di disabilità',
      allowed:
        'Farmaci consigliati da uno specialista: indica quanto ogni mese è costato oltre 100 zł',
      not_allowed: 'Farmaci senza indicazione dello specialista',
    },
    pl_mortgage: {
      title: 'Interessi su vecchi mutui casa',
      allowed: 'Mutuo stipulato dal 2002 al 2006',
      not_allowed:
        'Mutui stipulati dal 2007\nRimborso della quota capitale\nParte del mutuo oltre il limite dell’anno in cui la casa è stata ultimata',
    },
    pl_donations: {
      title: 'Donazioni',
      allowed:
        'Bonifici a enti benefici e parrocchie\nSangue donato: 130 zł al litro, 260 zł dal 2027',
      not_allowed: 'Contanti e donazioni a persone fisiche',
    },
    pl_church_care: {
      title: 'Opere caritative della Chiesa',
      allowed:
        'Donazioni per le attività assistenziali di una chiesa, con relazione sul loro utilizzo',
      not_allowed: 'Donazioni per il culto',
    },
    se_capital: {
      title: 'Interessi, dividendi e plusvalenze',
      allowed: 'Interessi bancari, dividendi e plusvalenze da vendite',
      not_allowed: 'Conto ISK, per cui conta solo il reddito annuo forfettario',
    },
    se_basic: {
      title: 'Deduzione di base',
      allowed: 'Chiunque abbia un reddito\nImporto maggiore per gli anziani',
    },
    se_job: {
      title: 'Detrazione per lavoro',
      allowed: 'Stipendio o utili da lavoro',
    },
    se_pension_fee: {
      title: 'Detrazione contributo pensione',
      allowed: 'L’intero contributo pensionistico che versi',
    },
    se_earned: {
      title: 'Detrazione sui redditi da lavoro',
      allowed: 'Reddito superiore a una piccola soglia annua',
    },
    se_region: {
      title: 'Riduzione regionale',
      allowed: 'Comuni del nord e dell’entroterra',
    },
    se_travel: {
      title: 'Tragitto casa-lavoro',
      allowed: 'Abbonamenti o auto propria se fa risparmiare due ore al giorno',
      not_allowed: 'Giorni a casa\nParcheggio',
    },
    se_work_costs: {
      title: 'Altre spese di lavoro',
      allowed: 'Attrezzi, indumenti protettivi e licenze richiesti per il lavoro',
      not_allowed: 'Abiti comuni, scrivania o telefono\nQuanto fornito dal datore di lavoro',
    },
    se_away: {
      title: 'Lavoro fuori sede',
      allowed:
        'Affitto nella sede di lavoro a oltre 50 km da casa, e pasti nel primo mese\nUn viaggio di rientro a casa a settimana',
      not_allowed: 'Visite dei familiari',
    },
    se_business_trips: {
      title: 'Trasferte di lavoro',
      allowed: 'Auto propria e giornate di trasferta con pernottamento',
      not_allowed: 'Viaggi pagati dal datore di lavoro',
    },
    se_pension: {
      title: 'Risparmio previdenziale',
      allowed: 'La tua polizza pensionistica o il tuo conto IPS',
      not_allowed:
        'Risparmi in un ISK\nPiù di una quota dell’utile della tua attività, quando un lavoro versa contributi pensionistici per te',
    },
    se_support: {
      title: 'Mantenimento dell’ex coniuge',
      allowed: 'Assegno periodico di mantenimento concordato o stabilito dal tribunale',
      not_allowed: 'Mantenimento dei figli',
    },
    se_interest: {
      title: 'Interessi sui prestiti',
      allowed: 'Mutuo, prestito auto con garanzia o prestito garantito da azioni quotate',
      not_allowed: 'Prestiti senza garanzia\nPrestiti per gli studi',
    },
    se_unemployment: {
      title: 'Fondo di disoccupazione',
      allowed: 'Quota versata alla tua a-kassa',
      not_allowed: 'Quote sindacali e assicurazione sul reddito',
    },
    se_gifts: {
      title: 'Donazioni',
      allowed:
        'Denaro donato a un ente benefico approvato da Skatteverket, almeno 200 kr per volta e 2.000 kr nell’anno',
      not_allowed: 'Beni\nEnti non approvati',
    },
    se_rut: {
      title: 'Servizi domestici (RUT)',
      allowed: 'Manodopera per pulizie, giardinaggio, trasloco e cura dei figli',
      not_allowed: 'Materiali e trasferte\nContanti',
    },
    se_rot: {
      title: 'Riparazioni in casa (ROT)',
      allowed: 'Manodopera per riparazioni e ampliamenti di una casa di tua proprietà',
      not_allowed: 'Materiali\nCasa in cui vivi in affitto',
    },
    se_solar: {
      title: 'Pannelli solari',
      allowed: 'Manodopera e materiali per pannelli su una casa di tua proprietà',
      not_allowed: 'Nuovo quadro elettrico',
    },
    se_charger: {
      title: 'Batteria e punto di ricarica',
      allowed:
        'Manodopera e materiali per una batteria abbinata a pannelli solari o per una colonnina di ricarica auto',
      not_allowed: 'Batteria senza pannelli solari',
    },
    no_savings: {
      title: 'Interessi percepiti',
      allowed: 'Interessi sui depositi bancari già inseriti nella dichiarazione',
      not_allowed: 'Interessi pagati',
    },
    no_dividends: {
      title: 'Dividendi e plusvalenze azionarie',
      allowed:
        'Dividendi e plusvalenze, al netto delle perdite e della deduzione di protezione (skjermingsfradrag)',
      not_allowed: 'Somme non prelevate da un conto di risparmio azionario',
    },
    no_allowance: {
      title: 'Deduzione personale',
      allowed: 'Chiunque viva in Norvegia',
    },
    no_flat: {
      title: 'Deduzione minima',
      allowed:
        'Una quota dello stipendio o della pensione al posto delle spese di lavoro effettive',
    },
    no_north: {
      title: 'Deduzione per il nord',
      allowed: 'Finnmark e Nord-Troms, anche con aliquota ridotta',
    },
    no_young: {
      title: 'Deduzione per giovani lavoratori',
      allowed: 'Giovani sorteggiati per la sperimentazione, meno con uno stipendio più alto',
    },
    no_pension: {
      title: 'Detrazione per pensione',
      allowed:
        'Pensione pubblica di vecchiaia, con detrazione decrescente all’aumentare della pensione',
    },
    no_interest: {
      title: 'Interessi sui prestiti',
      allowed:
        'Mutuo, prestiti per studi, auto e consumi e la tua quota del prestito della cooperativa edilizia',
      not_allowed: 'Rimborso della quota capitale\nSpese di recupero crediti',
    },
    no_childcare: {
      title: 'Cura dei figli',
      allowed: 'Asilo, doposcuola o assistente all’infanzia',
      not_allowed: 'Pasti\nCampi sportivi e vacanze organizzate',
    },
    no_ips: {
      title: 'Risparmio previdenziale (IPS)',
      allowed: 'I tuoi versamenti su un conto IPS entro il 31 dicembre',
      not_allowed: 'Conti ordinari per fondi e azioni',
    },
    no_donations: {
      title: 'Donazioni',
      allowed: 'Denaro donato a enti approvati, almeno 500 kr nell’anno a uno stesso ente',
      not_allowed: 'Beni\nDonazioni non comunicate dall’ente',
    },
    no_work_costs: {
      title: 'Spese di lavoro effettive',
      allowed:
        'Attrezzi, abiti da lavoro, ufficio in casa o trasloco per lavoro, se la spesa supera la deduzione minima',
      not_allowed: 'Studi per una nuova laurea\nTragitto casa-lavoro, che ha una voce dedicata',
    },
    no_union: {
      title: 'Quote sindacali',
      allowed: 'Quote versate a un sindacato firmatario di un contratto collettivo',
      not_allowed: 'Secondo limite per un secondo sindacato',
    },
    no_travel: {
      title: 'Tragitto casa-lavoro e rientri',
      allowed:
        'Percorso più breve con qualsiasi mezzo\nPedaggi e traghetti oltre 3.300 kr l’anno se l’auto fa risparmiare due ore al giorno',
      not_allowed: 'Parcheggio\nMeno di 2,5 km per tratta',
    },
    no_lodging: {
      title: 'Soggiorno fuori sede per lavoro',
      allowed:
        'Affitto ed elettricità dove pernotti per lavoro\nPasti, solo dove non puoi cucinare',
      not_allowed: 'Spese coperte dal datore di lavoro\nOltre 24 mesi nella stessa località',
    },
    no_work_pension: {
      title: 'Pensione aziendale',
      allowed: 'La tua quota trattenuta dallo stipendio',
      not_allowed: 'Quota pagata dal datore di lavoro',
    },
    no_bsu: {
      title: 'Risparmio per la casa (BSU)',
      allowed:
        'Depositi entro il 31 dicembre, fino all’anno in cui compi 33 anni, per un massimo di 300.000 kr in tutto',
      not_allowed: 'Anno in cui possiedi una casa\nInteressi maturati sul conto',
    },
    dk_savings: {
      title: 'Interessi percepiti',
      allowed: 'Interessi bancari e su prestiti che hai concesso',
      not_allowed: 'Dividendi, che hanno una voce dedicata',
    },
    dk_dividends: {
      title: 'Dividendi e plusvalenze azionarie',
      allowed: 'Dividendi e plusvalenze su azioni',
      not_allowed: 'Aktiesparekonto, soggetto a un’imposta specifica',
    },
    dk_personal: {
      title: 'Agevolazione personale',
      allowed:
        'Tutti; ciò che non usi passa al coniuge\nCiò che il coniuge non usa qui non è conteggiato',
    },
    dk_employment: {
      title: 'Deduzione per lavoro',
      allowed: 'Per chi lavora, calcolata sulla retribuzione e sui contributi pensionistici',
    },
    dk_job: {
      title: 'Deduzione per attività lavorativa',
      allowed: 'Chi ha redditi da lavoro superiori a una soglia annua',
    },
    dk_single_parent: {
      title: 'Deduzione per genitore solo',
      allowed: 'Genitori soli che lavorano',
    },
    dk_senior: {
      title: 'Deduzione per anziani',
      allowed: 'Chi lavora negli ultimi anni prima dell’età pensionabile',
    },
    dk_pension_extra: {
      title: 'Deduzione pensionistica aggiuntiva',
      allowed: 'Una quota dei contributi pensionistici tuoi e del datore di lavoro',
    },
    dk_commute_extra: {
      title: 'Deduzione extra per pendolari',
      allowed: 'Redditi bassi, in aggiunta alla deduzione per il tragitto casa-lavoro',
    },
    dk_interest_relief: {
      title: 'Agevolazione sugli interessi',
      allowed: 'Interessi netti che paghi, entro un limite annuo',
    },
    dk_green: {
      title: 'Assegno verde',
      allowed: 'Fino a due figli e pensionati, con reddito basso',
    },
    dk_pension: {
      title: 'Pensione privata (ratepension)',
      allowed: 'I tuoi versamenti a una ratepension',
      not_allowed:
        'Aldersopsparing\nQuanto il tuo stipendio ha già versato: una ratepension usa lì lo stesso limite',
    },
    dk_interest: {
      title: 'Interessi sui prestiti',
      allowed: 'Mutui, prestiti bancari, credito su carta e prestiti per gli studi',
      not_allowed: 'Rimborso della quota capitale\nInteressi sui debiti fiscali',
    },
    dk_commuting: {
      title: 'Tragitto casa-lavoro',
      allowed:
        'Ogni giorno in sede, oltre 24 km tra andata e ritorno, con qualsiasi mezzo\nOltre 120 km al giorno, indica metà dei chilometri\nIn un comune periferico contano tutti, a 3,51 kr (2,70 dal 2027)',
      not_allowed: 'Giorni a casa o in malattia\nAuto aziendale',
    },
    dk_union: {
      title: 'Quote sindacali',
      allowed: 'Quote ordinarie comunicate dal sindacato',
      not_allowed: 'Quota destinata a una a-kasse',
    },
    dk_akasse: {
      title: 'Assicurazione di disoccupazione',
      allowed: 'A-kasse, efterløn e fleksydelse',
      not_allowed: 'Quote sindacali',
    },
    dk_services: {
      title: 'Aiuto in casa',
      allowed:
        'Manodopera per pulizie, cura dei figli a domicilio o giardinaggio, con pagamento elettronico',
      not_allowed: 'Materiali\nContanti',
    },
    dk_renovation: {
      title: 'Ristrutturazione ecologica',
      allowed:
        'Manodopera di un’impresa con partita IVA per isolamento, finestre o pompa di calore',
      not_allowed: 'Materiali e nuove costruzioni\nLavori con sovvenzioni pubbliche',
    },
    dk_exercise: {
      title: 'Attività fisica e lezioni di musica',
      allowed: 'Palestra commerciale, lezioni di yoga o musica se hai almeno 30 anni',
      not_allowed: 'Associazioni sportive\nCorsi serali sovvenzionati',
    },
    dk_work_costs: {
      title: 'Altre spese di lavoro',
      allowed: 'Corsi di aggiornamento e libri professionali',
      not_allowed: 'Abiti comuni e cibo\nStudi di perfezionamento',
    },
    dk_travel: {
      title: 'Trasferte e doppia residenza',
      allowed: 'Vitto e alloggio presso una sede di lavoro temporanea per almeno 24 ore',
      not_allowed: 'Trasferte in giornata\nSpese coperte dal datore di lavoro',
    },
    dk_child_support: {
      title: 'Mantenimento dei figli',
      allowed: 'Versamenti in base a un accordo scritto per la parte che supera la soglia mensile',
      not_allowed: 'Figlio residente al tuo indirizzo',
    },
    dk_spouse_support: {
      title: 'Mantenimento dell’ex coniuge',
      allowed: 'Versamenti dopo la separazione o il divorzio',
      not_allowed: 'Versamenti durante la convivenza',
    },
    dk_charity: {
      title: 'Donazioni',
      allowed: 'Enti benefici e gruppi religiosi approvati che hanno il tuo numero CPR',
      not_allowed: 'Quote associative\nAcquisti',
    },
    tr_contributions: {
      title: 'Previdenza sociale',
      allowed: 'Tutti i dipendenti, entro un massimale annuo',
    },
    tr_minimum_wage: {
      title: 'Esenzione sul salario minimo',
      allowed: 'Imposta sul salario minimo per tutti i dipendenti',
    },
    tr_disability: {
      title: 'Deduzione per disabilità',
      allowed:
        'In base al grado di disabilità tuo o di una persona a carico\nAnche per i liberi professionisti, esclusi i commercianti in contabilità ordinaria',
    },
    tr_rent_free: {
      title: 'Affitto esente',
      allowed:
        'Affitti delle case che dai in locazione, un solo importo all’anno per tutte: fino a quell’importo non li dichiari\nNon per un negozio o un ufficio',
    },
    tr_rent_costs: {
      title: 'Spese forfettarie sugli affitti',
      allowed: 'Una quota fissa dell’affitto, senza ricevute',
    },
    tr_insurance: {
      title: 'Polizze sanitarie e personali',
      allowed: 'Copertura sanitaria, infortuni, morte o invalidità per te, coniuge e figli',
      not_allowed: 'Pensione privata (BES)\nCopertura per l’anno prossimo',
    },
    tr_life: {
      title: 'Polizza vita con risparmio',
      allowed: 'Premi per te, coniuge e figli',
      not_allowed: 'Pensione privata (BES)',
    },
    tr_union: {
      title: 'Quote sindacali',
      allowed: 'Quote in busta paga o su ricevuta del sindacato',
      not_allowed: 'Quote di altre associazioni',
    },
    tr_education: {
      title: 'Istruzione',
      allowed:
        'Scuola privata, asilo, corsi, libri e scuolabus, con fattura\nPer te, il coniuge e i figli sotto i 18 anni (25 se studiano)',
      not_allowed: 'Tasse di università statali e di fondazioni\nScuole all’estero',
    },
    tr_health: {
      title: 'Salute',
      allowed:
        'Visite, esami, interventi, farmaci, occhiali e lenti, con fattura\nPer te, il coniuge e i figli sotto i 18 anni (25 se studiano)',
      not_allowed: 'Cure all’estero',
    },
    tr_donations: {
      title: 'Donazioni',
      allowed: 'Enti pubblici, associazioni di pubblica utilità e fondazioni fiscalmente esenti',
      not_allowed: 'Altre associazioni\nDonazioni a persone fisiche',
    },
    tr_donations_full: {
      title: 'Donazioni senza limite',
      allowed:
        'Donazioni in denaro a Kızılay, Yeşilay o Darülaceze\nScuole pubbliche, ospedali e campagne AFAD',
      not_allowed: 'Scuole e cliniche private\nCampagne private',
    },
    tr_bagkur: {
      title: 'Bağ-Kur',
      allowed: 'Premi che hai versato per te nell’anno',
      not_allowed: 'Premi ancora da pagare',
    },
    tr_export: {
      title: 'Servizi per clienti esteri',
      allowed:
        'Utili da software, design, ingegneria o elaborazione dati per un cliente estero, trasferiti in Turchia nei termini',
      not_allowed: 'Servizi utilizzati in Turchia',
    },
    ua_rent: {
      title: 'Affitti incassati',
      allowed: 'Canone di locazione di una casa o di un altro edificio, tassato al 5%',
      not_allowed:
        'Terreno, tassato al 18%: indicalo tra gli altri redditi\nAffitto pagato da una società o da un imprenditore individuale, che trattiene già l’imposta',
    },
    ua_rent_before: {
      title: 'Affitti prima del 23 ottobre 2026',
      allowed: 'Canoni incassati quando era in vigore la vecchia aliquota',
      not_allowed: 'Affitti incassati da quella data in poi',
    },
    ua_benefit: {
      title: 'Agevolazione fiscale sociale (ПСП)',
      allowed:
        'Importo mensile esentato dal datore di lavoro, indicato nella certificazione dei redditi',
      not_allowed: 'Due datori di lavoro contemporaneamente',
    },
    ua_education: {
      title: 'Istruzione',
      allowed:
        'Rette di un asilo, una scuola, una scuola di musica o di sport, un istituto professionale o un’università in Ucraina\nPer te, il coniuge, i genitori, i figli o un minore affidato a te',
      not_allowed: 'Scuole all’estero\nResidenze studentesche',
    },
    ua_mortgage: {
      title: 'Interessi sul mutuo',
      allowed:
        'Interessi sul mutuo per l’abitazione principale. Oltre 100 m² conta solo la quota relativa a 100 m²',
      not_allowed: 'Rimborso della quota capitale\nSeconda casa\nInteressi dopo il decimo anno',
    },
    ua_life: {
      title: 'Assicurazione vita e pensione',
      allowed:
        'La tua polizza vita di almeno cinque anni, un fondo pensione o un deposito previdenziale',
      not_allowed:
        'Assicurazione sanitaria, auto o viaggio\nMesi senza copertura: il limite si calcola per mese',
    },
    ua_life_family: {
      title: 'Polizze vita e pensioni familiari',
      allowed: 'Polizze e versamenti pensionistici per coniuge, genitori o figli',
      not_allowed:
        'Assicurazione sanitaria, auto o viaggio\nMesi senza copertura: il limite si calcola per mese',
    },
    ua_rent_home: {
      title: 'Affitto',
      allowed: 'Casa in cui vivi in affitto con regolare contratto',
      not_allowed: 'Se ricevi un contributo statale per l’alloggio',
    },
    ua_housing: {
      title: 'Edilizia agevolata',
      allowed: 'Spese per una casa nell’ambito di un programma statale di edilizia agevolata',
      not_allowed:
        'єОселя, per cui contano solo gli interessi\nAcquisto ordinario di un’abitazione',
    },
    ua_fertility: {
      title: 'Trattamenti per la fertilità',
      allowed: 'Procreazione assistita, con le ricevute a tuo nome',
      not_allowed: 'Farmaci e altre cure',
    },
    ua_adoption: {
      title: 'Adozione',
      allowed: 'Servizi statali e imposta per l’adozione',
      not_allowed: 'Altre spese',
    },
    ua_vehicle: {
      title: 'Conversione del veicolo',
      allowed: 'Conversione della tua auto a gas o biocarburante',
      not_allowed: 'Conversione elettrica\nAcquisto o riparazione di un’auto',
    },
    ua_donations: {
      title: 'Donazioni',
      allowed:
        'Denaro o beni a un ente iscritto nel registro delle organizzazioni senza scopo di lucro',
      not_allowed: 'Carte personali dei volontari\nConti di UNITED24 e della Banca nazionale',
    },
    br_flat: {
      title: 'Deduzione forfettaria',
      allowed: 'Per tutti, in sostituzione di ogni altra agevolazione',
    },
    br_dependants: {
      title: 'Persone a carico',
      allowed: 'Ogni persona a carico, nel modello completo',
    },
    br_senior: {
      title: 'Pensione dai 65 anni',
      allowed: 'Una quota di ogni pensione dal mese in cui compi 65 anni',
    },
    br_reduction: {
      title: 'Riduzione per redditi bassi',
      allowed: 'Per i redditi bassi, fino ad azzerare l’imposta sotto una soglia annua',
    },
    br_inss: {
      title: 'INSS',
      allowed: 'Contributi previdenziali trattenuti dallo stipendio o versati direttamente da te',
      not_allowed: 'INSS sulla tredicesima\nINSS di un collaboratore domestico',
    },
    br_health: {
      title: 'Salute',
      allowed:
        'Medici, dentisti, psicologi, ospedali, esami e piani sanitari, per te e le persone a tuo carico',
      not_allowed:
        'Farmaci e vaccini non inclusi nella fattura ospedaliera\nRimborsi del piano sanitario',
    },
    br_education: {
      title: 'Istruzione',
      allowed:
        'Rette di scuola, università, formazione tecnica e post-laurea, per te e le persone a tuo carico',
      not_allowed:
        'Corsi di lingua, musica e sport\nLibri, uniformi e corsi di preparazione agli esami',
    },
    br_pension: {
      title: 'Pensione privata (PGBL)',
      allowed:
        'Versamenti a un PGBL o la tua quota di un piano aziendale\nSolo se versi anche contributi all’INSS o a un regime per dipendenti pubblici o ne percepisci la pensione',
      not_allowed: 'VGBL\nQuota del datore di lavoro',
    },
    br_alimony: {
      title: 'Assegni di mantenimento',
      allowed: 'Somme stabilite dal tribunale o con atto pubblico',
      not_allowed: 'Versamenti volontari\nFiglio che dichiari anche a carico',
    },
    br_funds: {
      title: 'Fondi per minori, anziani e cultura',
      allowed:
        'Fondi ufficiali per minori e anziani\nProgetti culturali e di riciclaggio approvati',
      not_allowed:
        'Donazioni dirette a enti benefici\nPartiti politici\nProgetti Rouanet dell’articolo 26, che contano solo in parte',
    },
    br_sport: {
      title: 'Progetti sportivi',
      allowed: 'Progetti approvati dal Ministero dello Sport',
      not_allowed: 'Iscrizione a un’associazione sportiva',
    },
    mx_exempt: {
      title: 'Retribuzione esente',
      allowed:
        'Quota esente di gratifica natalizia, premio ferie, partecipazione agli utili e straordinari',
      not_allowed: 'Stipendio ordinario',
    },
    mx_blind: {
      title: 'Deduzione del 35% sugli affitti',
      allowed: 'Chi non deduce le spese effettive',
    },
    mx_dividends: {
      title: 'Dividendi',
      allowed:
        'Dividendi di società messicane\nEscludi l’ulteriore ritenuta del 10% a titolo definitivo',
      not_allowed: 'Plusvalenze su azioni quotate, tassate separatamente',
    },
    mx_predial: {
      title: 'Imposta sugli immobili',
      allowed: 'Il predial sull’immobile che dai in affitto',
      not_allowed: 'Altre spese, già coperte dal 35% forfettario',
    },
    mx_medical: {
      title: 'Spese mediche',
      allowed:
        'Medici, dentisti, psicologi, nutrizionisti, ospedali ed esami, con CFDI\nPer te, il coniuge, i genitori, i figli o i nipoti',
      not_allowed: 'Farmaci acquistati in farmacia\nImporti pagati dall’assicurazione',
    },
    mx_glasses: {
      title: 'Occhiali',
      allowed: 'Occhiali da vista con descrizione delle lenti sul CFDI',
      not_allowed: 'Occhiali da sole',
    },
    mx_insurance: {
      title: 'Assicurazione sanitaria',
      allowed:
        'Premi per la copertura sanitaria tua, del coniuge, dei genitori, dei figli o dei nipoti',
      not_allowed: 'Assicurazione vita e auto',
    },
    mx_mortgage: {
      title: 'Interessi sul mutuo',
      allowed: 'Interessi reali indicati nel riepilogo annuale del finanziatore',
      not_allowed:
        'Quota capitale e interessi nominali\nCasa che dai in affitto\nParte del mutuo oltre 750.000 UDIS, circa 6,5 milioni di $',
    },
    mx_bus: {
      title: 'Scuolabus',
      allowed: 'Scuolabus che la scuola di tuo figlio o nipote fa pagare a tutti gli alunni',
      not_allowed: 'Trasporto facoltativo e benzina',
    },
    mx_funeral: {
      title: 'Spese funebri',
      allowed: 'Funerale del coniuge, di un genitore, un nonno, un figlio o un nipote',
      not_allowed: 'Piani pagati prima di usufruire del servizio',
    },
    mx_donations: {
      title: 'Donazioni',
      allowed:
        'Enti nell’elenco del SAT (donatarias autorizadas)\nIl limite dipende dal reddito dell’anno scorso. Qui si usa quello di quest’anno',
      not_allowed: 'Donazioni a persone fisiche',
    },
    mx_tuition: {
      title: 'Scuola privata',
      allowed:
        'Rette mensili da preescolar a bachillerato in una scuola con RVOE\nPer un figlio che ha cambiato livello nell’anno vale il limite più alto',
      not_allowed: 'Iscrizione, libri e uniformi\nUniversità',
    },
    mx_retirement: {
      title: 'Risparmio previdenziale',
      allowed:
        'Risparmio volontario a lungo termine nel tuo Afore o in un piano pensionistico individuale',
      not_allowed: 'Versamenti del datore di lavoro\nRisparmi che puoi prelevare prima dei 65 anni',
    },
    mx_savings: {
      title: 'Conti di risparmio speciali',
      allowed: 'Conti, assicurazioni o fondi ai sensi dell’articolo 185',
      not_allowed: 'Risparmi ordinari',
    },
    mx_disability: {
      title: 'Spese per disabilità',
      allowed:
        'Cure, assistenza infermieristica e dispositivi con certificazione di disabilità di almeno il 50%',
      not_allowed: 'Fatture che non indicano la disabilità',
    },
    in_standard: {
      title: 'Deduzione forfettaria',
      allowed: 'Chi percepisce uno stipendio o una pensione',
    },
    in_repairs: {
      title: '30% dell’affitto',
      allowed: 'Chi dà in affitto un’abitazione, per riparazioni e assicurazione',
    },
    in_disability: {
      title: 'Disabilità',
      allowed: 'Tu, con certificato',
    },
    in_dependant_care: {
      title: 'Cura di un familiare con disabilità',
      allowed:
        'Cure, assistenza infermieristica, formazione e riabilitazione che hai pagato\nUna polizza approvata a suo favore',
      not_allowed: 'Familiare senza certificato o che richiede la deduzione per sé',
    },
    in_first_home_loan: {
      title: 'Interessi extra sulla prima casa',
      allowed:
        'Interessi oltre il limite previsto per il mutuo casa, su un mutuo approvato da aprile 2019 a marzo 2022\nLa tua prima casa, con un valore ai fini dell’imposta di bollo fino a 45 lakh ₹',
      not_allowed: 'Mutui approvati in seguito',
    },
    in_vehicle_loan: {
      title: 'Prestito per veicolo elettrico',
      allowed: 'Interessi su un prestito approvato da aprile 2019 a marzo 2023',
      not_allowed: 'Rimborso della quota capitale\nPrestiti approvati in seguito',
    },
    in_rebate: {
      title: 'Sgravio',
      allowed:
        'Per i redditi bassi non si pagano imposte sotto una soglia annua, più alta nel nuovo regime',
    },
    in_savings: {
      title: 'Risparmio e assicurazioni (80C)',
      allowed:
        'EPF, PPF, ELSS, NSC, Sukanya e deposito agevolato a 5 anni\nAssicurazione sulla vita, rette per due figli e quota capitale del mutuo',
      not_allowed: 'Quota EPF del datore di lavoro\nAssicurazione sulla vita dei genitori',
    },
    in_rent: {
      title: 'Affitto',
      allowed:
        'Casa in cui vivi in affitto, con ricevute dei canoni\nAffitto pagato a un genitore proprietario della casa',
      not_allowed:
        'Casa di proprietà tua, del coniuge o di un figlio nel luogo in cui vivi\nPAN del locatore mancante per affitti oltre 1 lakh di ₹',
    },
    in_health: {
      title: 'Assicurazione sanitaria',
      allowed:
        'Premi per te, il coniuge e i figli, non in contanti\nVisite di controllo, fino a 5.000 ₹\nSpese mediche di chiunque abbia 60 anni o più senza assicurazione',
      not_allowed: 'Copertura pagata dal datore di lavoro\nSuoceri, fratelli e sorelle',
    },
    in_health_parents: {
      title: 'Polizza sanitaria dei genitori',
      allowed:
        'Premi per i tuoi genitori, non in contanti\nSpese mediche di un genitore di 60 anni o più senza assicurazione',
      not_allowed: 'Suoceri',
    },
    in_home_loan: {
      title: 'Interessi sul mutuo',
      allowed: 'Interessi sulla casa in cui vivi, una volta ultimata',
      not_allowed:
        'Quota capitale del mutuo, da indicare tra i risparmi (80C)\nOltre 30.000 ₹ per riparazioni o per una casa ultimata più di cinque anni dopo la stipula del mutuo',
    },
    in_municipal_tax: {
      title: 'Imposta comunale',
      allowed: 'Imposta immobiliare pagata nell’anno sulla casa che dai in affitto',
      not_allowed: 'Spese condominiali e riparazioni, già coperte dal 30%',
    },
    in_let_interest: {
      title: 'Interessi sul mutuo di casa locata',
      allowed: 'Interessi sul mutuo per la casa che dai in affitto',
      not_allowed: 'Rimborso della quota capitale',
    },
    in_nps: {
      title: 'NPS aggiuntivo',
      allowed: 'I tuoi versamenti a NPS in aggiunta a quelli della sezione 80C',
      not_allowed: 'Somme già conteggiate nella sezione 80C\nQuota del datore di lavoro',
    },
    in_nps_employer: {
      title: 'NPS del datore di lavoro',
      allowed: 'Versamenti del datore di lavoro al tuo NPS, in entrambi i regimi',
      not_allowed: 'I tuoi versamenti',
    },
    in_education_loan: {
      title: 'Interessi sui prestiti per studi',
      allowed:
        'Interessi su un prestito bancario per studi successivi al 12° anno di scuola\nPer un massimo di otto anni',
      not_allowed: 'Rimborso della quota capitale\nPrestiti di familiari',
    },
    in_deposit_interest: {
      title: 'Interessi sui depositi',
      allowed:
        'Interessi sul conto di risparmio già inclusi negli altri redditi\nDai 60 anni, tutti gli interessi sui depositi',
      not_allowed: 'Depositi vincolati prima dei 60 anni\nObbligazioni',
    },
    in_illness: {
      title: 'Malattie gravi',
      allowed:
        'Tumori, insufficienza renale e altre malattie in elenco, con prescrizione specialistica\nPer te o una persona a carico, anche un genitore',
      not_allowed: 'Malattie comuni\nImporti pagati dall’assicurazione',
    },
    in_donations: {
      title: 'Donazioni',
      allowed: 'Enti benefici approvati, tramite banca, con Form 114',
      not_allowed: 'Contanti oltre 2.000 ₹\nBeni e alimenti',
    },
    in_donations_full: {
      title: 'Donazioni a fondi nazionali',
      allowed: 'PM CARES e fondi di soccorso del primo ministro e dei Chief Ministers',
      not_allowed: 'Contanti oltre 2.000 ₹',
    },
    in_professional_tax: {
      title: 'Imposta professionale',
      allowed: 'Imposta statale trattenuta dallo stipendio',
      not_allowed: 'Imposta sul reddito ed EPF',
    },
    in_child_allowance: {
      title: 'Indennità per i figli',
      allowed:
        'Indennità del datore di lavoro per due figli, fino a 3.000 ₹ al mese per figlio per la scuola e 9.000 ₹ per il convitto',
      not_allowed: 'Rette scolastiche senza indennità',
    },
    cn_basic: {
      title: 'Deduzione di base',
      allowed: 'Per tutti, per l’intero anno',
    },
    cn_children: {
      title: 'Figli',
      allowed: 'Per ogni mese e per ogni figlio, dalla nascita alla fine degli studi a tempo pieno',
    },
    cn_elders: {
      title: 'Genitori di almeno 60 anni',
      allowed: 'Un unico importo per entrambi i genitori, da dividere con fratelli e sorelle',
    },
    cn_rent: {
      title: 'Affitto',
      allowed: 'Importo fisso per città, indipendentemente dal canone',
    },
    cn_loan: {
      title: 'Mutuo prima casa',
      allowed: 'Importo fisso mensile, indipendentemente dagli interessi',
    },
    cn_study: {
      title: 'Proseguimento degli studi',
      allowed:
        'Corso di laurea in Cina, per ogni mese\nCertificazione nell’elenco ufficiale, una sola volta',
    },
    cn_bonus: {
      title: 'Premio di fine anno',
      allowed:
        'Premio corrisposto una volta l’anno (全年一次性奖金), tassato separatamente se conviene',
      not_allowed: 'Premi mensili e trimestrali, da includere nello stipendio',
    },
    cn_contributions: {
      title: 'Assicurazioni sociali e fondo casa',
      allowed:
        'La tua quota per pensione, sanità, disoccupazione e fondo casa\nLe aliquote variano per città. Usa l’importo in busta paga',
      not_allowed: 'Quota del datore di lavoro',
    },
    cn_pension: {
      title: 'Pensione individuale',
      allowed: 'Versamenti di quest’anno sul tuo conto 个人养老金',
      not_allowed: 'Altri prodotti pensionistici',
    },
    cn_illness: {
      title: 'Malattie gravi',
      allowed:
        'Spese a tuo carico incluse nell’elenco dell’assicurazione pubblica\nPer te, il coniuge o i figli sotto i 18 anni, una persona alla volta',
      not_allowed: 'Voci fuori elenco\nSpese dei tuoi genitori',
    },
    cn_health_insurance: {
      title: 'Polizza sanitaria agevolata',
      allowed: 'Polizza con codice di agevolazione fiscale (税优识别码)',
      not_allowed: 'Qualsiasi altra assicurazione sanitaria',
    },
    cn_annuity: {
      title: 'Pensione aziendale',
      allowed:
        'La tua quota di una rendita aziendale o professionale, su una retribuzione fino al triplo dello stipendio medio della tua città',
      not_allowed: 'Quota del datore di lavoro',
    },
    cn_donations: {
      title: 'Donazioni',
      allowed: 'Tramite un ente benefico autorizzato o un ufficio pubblico, con ricevuta',
      not_allowed: 'Donazioni dirette a una persona',
    },
    nz_earner: {
      title: 'Independent Earner Tax Credit',
      allowed: 'Reddito medio, senza crediti per la famiglia né sussidi',
    },
    nz_donations: {
      title: 'Donazioni',
      allowed:
        'Scuole, asili, chiese ed enti benefici approvati, almeno 5 $ per donazione\nRicevi l’importo anche se non devi pagare imposte',
      not_allowed:
        'Rette scolastiche e di corsi, biglietti della lotteria e beni\nDonazioni tramite busta paga',
    },
    nz_family_boost: {
      title: 'FamilyBoost',
      allowed: 'Rette di un centro autorizzato per la prima infanzia, con richiesta trimestrale',
      not_allowed: 'Rette coperte dal Childcare Subsidy\nDonazioni al centro',
    },
    nz_income_protection: {
      title: 'Tutela del reddito',
      allowed: 'Copertura che eroga un’indennità imponibile',
      not_allowed: 'Assicurazione sulla vita',
    },
    nz_tax_agent: {
      title: 'Consulente fiscale',
      allowed:
        'Compenso per la preparazione della dichiarazione\nInteressi che hai pagato a Inland Revenue',
      not_allowed: 'Sanzioni',
    },
    nz_investment_costs: {
      title: 'Spese di investimento',
      allowed:
        'Interessi su un prestito per acquistare azioni\nCommissioni su interessi o dividendi',
      not_allowed: 'Spese bancarie e interessi sul mutuo per la casa',
    },
    nz_imputation: {
      title: 'Imputation credits',
      allowed:
        'Crediti sui dividendi neozelandesi, da includere anche negli altri redditi\nNon vengono mai pagati: ciò che avanza passa all’anno successivo',
      not_allowed: 'Dividendi esteri',
    },
    jp_disaster: {
      title: 'Sgombero dopo una calamità',
      allowed:
        'Rimozione delle macerie e riparazioni entro un anno da una tempesta, un terremoto o una nevicata',
      not_allowed: 'Importi pagati dall’assicurazione',
    },
    th_gpf: {
      title: 'Fondo pensione pubblico (GPF)',
      allowed: 'I tuoi contributi da dipendente pubblico (กบข.)',
      not_allowed: 'Contributi dello Stato',
    },
    th_spouse_life: {
      title: 'Polizza vita del coniuge',
      allowed:
        'Polizza di almeno dieci anni per il coniuge senza reddito, se il matrimonio è durato tutto l’anno',
      not_allowed: 'Coniuge con reddito, che richiede l’agevolazione per conto proprio',
    },
    de_spouse_work: {
      title: 'Spese di lavoro del coniuge',
      allowed:
        'Tragitto casa-lavoro, giorni di lavoro da casa, attrezzature e corsi dell’altra persona inclusa nella dichiarazione',
      not_allowed: 'Le tue spese, che hanno voci dedicate',
    },
    de_riester: {
      title: 'Contratto Riester',
      allowed:
        'I tuoi versamenti, esclusi i contributi statali\nUn contratto precedente al 2027: quelli più recenti hanno altri limiti, qui non calcolati',
      not_allowed: 'Contratto senza certificazione\nPensione di base (Rürup)',
    },
    pl_internet_last: {
      title: 'Internet, secondo anno',
      allowed:
        'Internet fisso o mobile con fattura, se hai richiesto l’agevolazione per la prima volta per il 2026',
      not_allowed: 'Prima richiesta, perché l’agevolazione è terminata\nRouter e installazione',
    },
    fr_spouse_costs: {
      title: 'Spese di lavoro del coniuge',
      allowed:
        'Tragitto casa-lavoro secondo la tabella ufficiale\nPasti fuori casa, abiti da lavoro e corsi',
      not_allowed: 'Oltre 40 km per tratta senza giustificazione\nRimborsi del datore di lavoro',
    },
    mx_subsidy: {
      title: 'Sussidio per il lavoro',
      allowed: 'Mesi in cui il sussidio per stipendi bassi compare in busta paga',
      not_allowed: 'Mesi con stipendio più alto',
    },
    mx_business_income: {
      title: 'Ricavi dell’attività',
      allowed: 'Compensi e vendite con CFDI',
      not_allowed: 'Redditi in regime RESICO, che ha una dichiarazione separata',
    },
    ph_donations_full: {
      title: 'Donazioni interamente deducibili',
      allowed: 'Progetti prioritari del governo\nONG accreditate il cui certificato lo indica',
      not_allowed: 'Altre donazioni a enti benefici accreditati',
    },
    es_disabled_family: {
      title: 'Disabilità in famiglia',
      allowed:
        'Ogni tuo figlio o genitore con certificato, se lavori o ricevi un sussidio\nMetà ciascuno per i figli che entrambi i genitori dichiarano\nRicevi l’importo anche se non devi pagare imposte',
    },
    us_scholarship: {
      title: 'Donazioni per borse di studio',
      allowed:
        'Donazioni in denaro a un ente che assegna borse di studio incluso nell’elenco del tuo Stato',
      not_allowed:
        'Donazioni in uno Stato che non ha aderito\nStessa somma già indicata tra le donazioni\nQuanto già ti restituisce una detrazione dello Stato',
    },
    id_borne: {
      title: 'Imposta pagata dallo Stato',
      allowed:
        'Stipendi fino a 10 milioni di Rp al mese nei settori previsti\nIl datore di lavoro aggiunge l’importo allo stipendio',
    },
    kr_insurance_disabled: {
      title: 'Polizza per persone con disabilità',
      allowed: 'Polizza riservata alle persone con disabilità, per te o una persona a carico',
      not_allowed: 'Stesso premio già conteggiato sopra',
    },
    kr_religious: {
      title: 'Donazioni religiose',
      allowed: 'Chiese, templi e altri enti religiosi',
      not_allowed: 'Offerte senza ricevuta',
    },
    se_rental_income: {
      title: 'Affitto',
      allowed:
        'Affitto della tua casa o casa di vacanza. Sono esenti 40.000 kr più un quinto dell’affitto',
      not_allowed:
        'Appartamento in cooperativa, per cui conta la quota mensile al posto del quinto',
    },
    ie_widowed_parent: {
      title: 'Detrazione per genitore vedovo',
      allowed:
        'Genitore con un figlio convivente nei cinque anni successivi alla morte del coniuge',
    },
    it_pay_bonus: {
      title: 'Bonus per redditi da lavoro bassi',
      allowed:
        'Dipendenti che non hanno ricevuto questi bonus in busta paga\nVersato anche se non devi imposte',
    },
    de_alimony: {
      title: 'Mantenimento dell’ex coniuge',
      allowed:
        'Mantenimento, con il suo consenso nell’Anlage U\nLa sua assicurazione sanitaria di base si aggiunge, qui non conteggiata',
      not_allowed: 'Mantenimento dei figli',
    },
    it_alimony: {
      title: 'Assegno all’ex coniuge',
      allowed: 'Assegni periodici stabiliti dal giudice',
      not_allowed: 'Mantenimento dei figli\nVersamento in un’unica soluzione',
    },
    it_disabled_care: {
      title: 'Assistenza per disabilità',
      allowed:
        'Infermieri, terapisti, personale di assistenza, medico di base e farmaci, per te o i familiari stretti',
      not_allowed: 'Specialisti e interventi chirurgici: vanno tra le spese sanitarie',
    },
    it_music: {
      title: 'Musica per i figli',
      allowed: 'Conservatori, cori, bande e scuole di musica riconosciute, dai 5 ai 18 anni',
      not_allowed: 'Lezioni private\nUn reddito oltre 36.000 €',
    },
    it_agent: {
      title: 'Agenzia immobiliare',
      allowed: 'La provvigione per l’acquisto dell’abitazione principale',
      not_allowed: 'Una casa che affitti o una seconda casa',
    },
    it_funeral: {
      title: 'Spese funebri',
      allowed: 'Il funerale di chiunque, fino al limite previsto per ciascuno',
      not_allowed: 'Una tomba acquistata in anticipo',
    },
    it_aids: {
      title: 'Ausili per disabilità',
      allowed: 'Sedie a rotelle, montascale e telefoni o computer di ausilio',
      not_allowed: 'Lavori edilizi già indicati come ristrutturazione',
    },
    ca_caregiver: {
      title: 'Importo per chi assiste',
      allowed: 'Un figlio con disabilità o un parente adulto che dipende da te',
    },
    any_business_income: {
      title: 'Ricavi dell’attività',
      allowed:
        'Pagamenti dei clienti, vendite e provvigioni\nTutti i ricavi dell’attività nell’anno',
      not_allowed: 'Il tuo stipendio\nPrestiti e denaro personale versato nell’attività',
    },
    br_business_expense: {
      title: 'Spese dell’attività',
      allowed: 'Affitto, elettricità, telefono, materiali e personale per il tuo lavoro',
      not_allowed:
        'Carburante, trasporti e parcheggio, salvo che tu sia rappresentante di commercio\nAttrezzature e leasing\nSpese private',
    },
    fr_rental_expense: {
      title: 'Spese di locazione',
      allowed:
        'Riparazioni, migliorie a un’abitazione, assicurazione, imposta immobiliare e provvigioni di agenzia\nInteressi sul mutuo, fin dove li copre l’affitto',
      not_allowed:
        'Interessi sul mutuo oltre l’affitto: restano per gli affitti futuri\nCostruzione o ampliamento\nRimborso della quota capitale',
    },
    br_rental_expense: {
      title: 'Spese di locazione',
      allowed:
        'Imposta immobiliare (IPTU) e spese condominiali che hai pagato\nCommissioni di agenzia, di piattaforma e di riscossione',
      not_allowed: 'Riparazioni, assicurazione e migliorie\nInteressi e rate del prestito',
    },
    tr_business_income: {
      title: 'Ricavi dell’attività',
      allowed:
        'Pagamenti dei clienti, vendite e provvigioni\nTutti i ricavi dell’attività nell’anno',
      not_allowed:
        'Il tuo stipendio\nUtili con il metodo semplificato (basit usul)\nRedditi da contenuti o app incassati sul conto bancario che trattiene il 15%',
    },
    tr_rental_expense: {
      title: 'Spese di locazione',
      allowed:
        'Riparazioni, assicurazione, imposta immobiliare e provvigioni di agenzia\nIl 5% del costo di una sola casa che dai in affitto, per cinque anni, e l’affitto della casa in cui vivi, fino all’importo degli affitti che ricevi',
      not_allowed: 'Interessi sul prestito\nMigliorie',
    },
    any_business_expense: {
      title: 'Spese dell’attività',
      allowed:
        'Spese sostenute esclusivamente per l’attività\nSoftware, forniture, pubblicità e viaggi per raggiungere i clienti',
      not_allowed: 'Spese private\nMulte',
    },
    no_rental_income: {
      title: 'Affitto',
      allowed:
        'Affitto di un immobile in cui non vivi\nAffitti sotto i 30 giorni della tua casa o casa di vacanza: inserisci l’85% della parte oltre 15.000 kr, senza spese',
      not_allowed: 'Parte della tua casa affittata più a lungo, se ne usi almeno metà: è esente',
    },
    any_rental_income: {
      title: 'Redditi da affitto',
      allowed: 'Affitti incassati nell’anno',
      not_allowed: 'Depositi cauzionali rimborsabili\nRicavi dalla vendita dell’immobile',
    },
    vn_rental_income: {
      title: 'Redditi da affitto',
      allowed: 'Affitti incassati nell’anno',
      not_allowed: 'Soggiorni brevi: contano come attività\nDepositi cauzionali rimborsabili',
    },
    cn_rental_income: {
      title: 'Redditi da affitto',
      allowed: 'Affitti incassati nell’anno, al netto delle imposte pagate su di essi',
      not_allowed: 'Depositi cauzionali rimborsabili\nRicavi dalla vendita dell’immobile',
    },
    cn_repairs: {
      title: 'Riparazioni dell’immobile affittato',
      allowed: 'Riparazioni con fattura, fino a 800 ¥ al mese',
      not_allowed: 'Migliorie e mobili',
    },
    ie_rental_expense: {
      title: 'Spese di locazione',
      allowed:
        'Riparazioni, assicurazione, provvigioni di agenzia, costi dell’RTB e interessi sul mutuo',
      not_allowed: 'Local Property Tax\nRimborso della quota capitale\nMigliorie',
    },
    any_rental_expense: {
      title: 'Spese di locazione',
      allowed: 'Riparazioni, assicurazione, imposta immobiliare e provvigioni di agenzia',
      not_allowed: 'Rate del prestito, esclusi gli interessi se ammessi\nMigliorie',
    },
  },
};

export default it;
