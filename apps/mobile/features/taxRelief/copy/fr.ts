const fr = {
  countries: {
    MY: 'Malaisie',
    SG: 'Singapour',
    ID: 'Indonésie',
    PH: 'Philippines',
    TH: 'Thaïlande',
    VN: 'Viêt Nam',
    BN: 'Brunei',
    IN: 'Inde',
    HK: 'Hong Kong',
    TW: 'Taïwan',
    CN: 'Chine',
    JP: 'Japon',
    KR: 'Corée du Sud',
    AU: 'Australie',
    NZ: 'Nouvelle-Zélande',
    GB: 'Royaume-Uni',
    IE: 'Irlande',
    US: 'États-Unis',
    CA: 'Canada',
    DE: 'Allemagne',
    FR: 'France',
    NL: 'Pays-Bas',
    ES: 'Espagne',
    IT: 'Italie',
    PT: 'Portugal',
    PL: 'Pologne',
    SE: 'Suède',
    NO: 'Norvège',
    DK: 'Danemark',
    TR: 'Turquie',
    UA: 'Ukraine',
    AE: 'Émirats arabes unis',
    SA: 'Arabie saoudite',
    BR: 'Brésil',
    MX: 'Mexique',
  },
  year_hint: 'Revenus du {{start}} au {{end}}',
  estimated: 'Estimation',
  apart: 'Imposé séparément',
  nothing_title: '{{country}} : pas d’impôt sur le revenu des particuliers',
  nothing_body: 'Vous n’avez aucun allègement à demander ni aucune déclaration à déposer.',
  non_resident:
    'Les non-résidents suivent d’autres règles et n’ont généralement pas droit à ces allègements. Il n’y a donc rien à suivre.',
  withheld: 'Impôt retenu ({{withheld}})',
  paid_yourself: 'Impôt payé par vous-même',
  bank_tax: 'Impôt retenu par une banque ou payé par vous-même',
  income_hint:
    'Sur votre {{document}}, « {{salary}} » correspond à votre salaire et « {{withheld}} » à l’impôt retenu sur ce salaire.',
  prefilled:
    'Montant prérempli à partir de {{count}} salaires en {{year}}. Remplacez-le par le montant « {{salary}} » de votre {{document}}, votre salaire avant impôt.',
  add_paid: 'Ajoutez l’impôt retenu sur votre salaire pour voir votre remboursement.',
  statement_hint: 'Pas de reçu nécessaire. Utilisez votre {{document}} ou votre relevé annuel.',
  other_income: 'Intérêts, dividendes, redevances et autres revenus à déclarer avec votre salaire.',
  other_income_apart:
    'Redevances, revenus de l’étranger et autres revenus imposés avec votre salaire. Excluez les intérêts et dividendes, imposés séparément.',
  deductions: 'Déductions',
  credits: 'Crédits d’impôt',
  gives_income: '{{amount}} à déduire de vos revenus',
  gives_tax: '{{amount}} à déduire de votre impôt',
  amount_placeholder: 'P. ex. relevé annuel',
  disclaimer:
    'Estimations uniquement, selon les règles publiées par {{authority}}. Tax Relief ne dépose rien pour vous et ne remplace pas les conseils d’un spécialiste.',
  summary_other: 'Activité et location',
  summary_footer:
    'Estimation de Money2Time. Vérifiez-la avec votre {{document}} et vos relevés annuels.',
  hk_provisional: 'Impôt provisionnel déjà payé',
  hk_other_income:
    'Pension et autres revenus imposés comme votre salaire. Excluez les intérêts, dividendes et plus-values sur actions, qui sont exonérés.',
  tw_other_income:
    'Part imposable d’une pension et autres revenus de votre déclaration, ceux de votre conjoint aussi. Pour les droits d’auteur et les conférences, 70 % de ce qui dépasse 180 000 NT$ comptent. Les intérêts et dividendes ont leurs propres lignes.',
  de_other_income:
    'Part imposable d’une pension (Besteuerungsanteil) moins 102 €, redevances et revenus de l’étranger. Excluez les intérêts et dividendes, imposés séparément.',
  kr_other_income:
    'Pension publique après déduction spécifique (연금소득공제), redevances et autres revenus imposés avec votre salaire. Excluez les intérêts et dividendes, imposés séparément.',
  th_other_income:
    'Redevances, revenus de l’étranger et autres revenus imposés avec votre salaire. Indiquez votre pension dans les salaires. Excluez les intérêts et dividendes, imposés séparément.',
  pensions_income:
    'Pensions, revenus de l’étranger et autres revenus imposés avec votre salaire. Excluez les intérêts et dividendes, imposés séparément.',
  pt_other_income: 'Pensions. Excluez les intérêts et dividendes : ils sont imposés séparément.',
  pension_free_income:
    'Revenus de l’étranger et autres revenus imposés avec votre salaire. Excluez la pension publique, qui est exonérée, ainsi que les intérêts et dividendes, imposés séparément.',
  tr_other_income:
    'Revenus de l’étranger et autres revenus imposés avec votre salaire, plus la moitié de vos dividendes quand cette moitié dépasse un plafond annuel (400 000 ₺ en 2026). Excluez une pension publique, non imposée, et les intérêts, imposés séparément.',
  ua_income_abroad:
    'Revenus de l’étranger et tout autre revenu imposé avec votre salaire, à déclarer avant le 30 avril. Excluez une pension publique, qui n’est pas imposée, ainsi que les intérêts et dividendes, imposés séparément.',
  payment_dates: 'Si vous payez des acomptes',
  other_dates: 'Autres dates',
  vn_rent_return: 'Déclaration des loyers (01/BĐS)',
  vn_employer: 'Votre employeur régularise votre impôt',
  vn_business_return: 'Déclaration d’activité (02/CNKD-TNCN-QTT)',
  cn_business_return: 'Déclaration d’une activité (经营所得 B表)',
  gb_register: 'Prévenir le HMRC si vous n’avez pas déclaré l’an dernier',
  instalment: 'Acompte {{n}} sur {{count}}',
  interim: 'Acompte provisionnel',
  th_half_year: 'Déclaration semestrielle (ภ.ง.ด.94)',
  gb_other_income:
    'Pensions et prestations imposables et autres revenus à déclarer. Les intérêts et dividendes ont leurs propres lignes. Excluez les ISA.',
  ie_other_income:
    'Revenus de l’étranger et autres revenus à déclarer. Indiquez votre retraite professionnelle dans les salaires. Une question porte sur la pension de l’État. Excluez les intérêts des dépôts, soumis à la DIRT à titre définitif.',
  us_other_income:
    'Pensions, part imposable de la Social Security, allocations chômage et autres revenus à déclarer. Les intérêts et dividendes ont leurs propres lignes.',
  us_estimated: 'Acomptes d’impôt estimé versés',
  au_other_income:
    'Intérêts, dividendes avec leurs crédits d’impôt (franking credits), pensions et prestations imposables et part imposable des plus-values.',
  ca_other_income:
    'Intérêts, pensions, moitié de vos gains en capital et montant imposable des dividendes indiqué sur vos feuillets.',
  fr_other_income:
    'Pensions de retraite et pensions alimentaires perçues. L’abattement de 10 % sur les retraites s’applique automatiquement. Excluez les intérêts et dividendes, imposés séparément.',
  nl_other_income:
    'Pensions publiques et autres pensions, prestations et pension alimentaire de votre partenaire que vous avez reçues ; la cotisation santé sur la pension alimentaire n’est pas comptée ici. Excluez l’épargne et les placements : ils sont imposés séparément, dans la case 3.',
  es_other_income:
    'Autres revenus soumis au barème général, y compris la valeur locative imputée d’une résidence secondaire. Indiquez votre pension ou vos allocations chômage dans les salaires. Les intérêts et dividendes ont une ligne dédiée.',
  id_other_income:
    'Redevances, location de véhicules, revenus de l’étranger et autres revenus à déclarer. Excluez les revenus déjà imposés à titre définitif, comme les intérêts bancaires et les dividendes.',
  ph_other_income:
    'Autres revenus à déclarer. Excluez les intérêts bancaires et les dividendes, déjà imposés à titre définitif.',
  se_other_income:
    'Pensions et autres revenus d’activité à déclarer. Une question porte sur les indemnités de maladie et de congé parental. Une ligne est réservée aux intérêts et dividendes.',
  no_other_income:
    'Pensions de la Nav ou d’un employeur. L’allocation d’invalidité et l’AAP vont dans les salaires. Les intérêts et dividendes ont chacun leur ligne. L’impôt sur la fortune n’est pas calculé ici.',
  dk_other_income:
    'Pensions, prestations, SU et autres revenus sans AM-bidrag. Les intérêts, dividendes et plus-values ont leurs propres lignes.',
  br_other_income:
    'Pensions et autres revenus imposables, hors 13e mois, participation aux bénéfices et dividendes, imposés séparément. Au-delà de 600 000 R$ par an, dividendes compris, un impôt minimum peut s’appliquer. Il n’est pas calculé ici.',
  mx_other_income:
    'Intérêts réels figurant sur votre relevé bancaire annuel et autres revenus à déclarer. Seule la part de la pension au-delà de 15 UMA par jour compte, soit environ 53 500 $ par mois. Les dividendes ont leur propre ligne.',
  in_other_income:
    'Intérêts, dividendes et pension de famille moins un tiers, jusqu’à 25 000 ₹ (15 000 ₹ dans l’ancien régime). Une pension de votre employeur va dans le salaire. Excluez plus-values, gains de loterie et cryptomonnaies.',
  cn_other_income:
    'Part imposable des droits d’auteur (56 %) et des redevances (80 %). Si vous n’avez choisi que « Location », choisissez aussi « Activité ou freelance » avec « Rémunération de services » : vos allègements ne comptent qu’à cette condition. Excluez les intérêts et dividendes, imposés à la source.',
  nz_other_income:
    'NZ Super, intérêts, dividendes avec leurs crédits d’impôt et rémunérations de prestataire. Excluez les revenus PIE et KiwiSaver, imposés séparément.',
  jp_other_income:
    'Pensions publiques après leur déduction spécifique (公的年金等控除), moins encore 100 000 ¥ si vous avez aussi un salaire, redevances et autres revenus imposés avec votre salaire. Excluez les intérêts et dividendes, imposés séparément.',
  section: {
    donations: 'Dons',
  },
  section_note: {
    donations: 'Conservez le reçu officiel de chaque don.',
  },
  rules: {
    off_income: 'Se déduit de vos revenus avant impôt.',
    part_off_income: '{{percent}} du montant se déduisent de vos revenus avant impôt.',
    scale_off_income: 'Se déduit de vos revenus avant impôt selon le barème officiel.',
    off_tax: 'Se déduit directement de votre impôt.',
    no_cash: 'Ne compte que si le paiement est fait par carte ou par virement.',
    part_off_tax: '{{percent}} du montant se déduisent de votre impôt.',
    scale_off_tax: 'Se déduit de votre impôt selon le barème officiel.',
    per_day: '{{amount}} par jour.',
    per_hour: '{{amount}} par heure.',
    per_km: '{{amount}} par kilomètre.',
    per_mile: '{{amount}} par mile.',
    refundable: 'Montant versé même si vous ne devez aucun impôt.',
    above: 'Seule la part au-delà de {{amount}} compte.',
    above_share: 'Seule la part au-delà de {{percent}} de vos revenus compte.',
    above_lower:
      'Seule compte la part au-delà de {{amount}} ou, si ce seuil est plus bas, de {{percent}} de vos revenus.',
    above_formula: 'Seule la part au-delà d’un seuil lié à vos revenus compte.',
    up_to_share: 'Jusqu’à {{percent}} de vos revenus.',
    follows_income: 'Le plafond varie selon vos revenus.',
    shares: 'Plafond commun avec {{name}}.',
    each_child: 'Le plafond s’applique par enfant. Excluez tout dépassement pour chacun.',
    each_person: 'Le plafond s’applique par personne. Excluez tout dépassement pour chacune.',
    beats: 'Vous y gagnez dès que le total de ces frais dépasse les {{amount}} accordés d’office.',
    estimated: 'Estimation basée sur votre salaire jusqu’à ce que vous saisissiez le montant réel.',
    both: 'Additionnez votre montant et celui de votre conjoint.',
    group: 'Ces allègements partagent un plafond de {{cap}}.',
    on_return: 'Sur votre déclaration : {{name}}',
    cn_repairs: 'Se déduit des loyers avant leur imposition.',
    gb_pension:
      'Votre organisme réclame l’allègement au taux de base et l’ajoute à votre versement. Vous récupérez ici l’impôt payé au-delà de ce taux.',
    gb_gift_aid:
      'L’association réclame l’allègement au taux de base et l’ajoute à votre don. Vous récupérez ici l’impôt payé au-delà de ce taux.',
    ca_credit: 'Se déduit de votre impôt aux taux fédéral et provincial les plus bas.',
    fr_real_costs:
      'Remplace la déduction forfaitaire de 10 % sur vos salaires si le montant est plus élevé.',
    pt_union: 'Le double du montant se déduit de vos revenus.',
    pt_self_social:
      'Seule la part dépassant un dixième de vos recettes se déduit de vos revenus d’activité.',
    se_on_invoice:
      'Déjà déduit de la facture, ce montant ne change pas votre remboursement. Le plafond annuel s’applique toujours.',
    dk_local:
      'Se déduit de vos revenus pour les impôts communal et cultuel. Vous économisez donc environ un quart du montant.',
    dk_interest:
      'Se déduit de vos revenus pour les impôts communal et cultuel, avec un petit crédit d’impôt supplémentaire plafonné par an.',
    ph_payroll: 'Votre employeur a déjà exclu ce montant de votre salaire imposable.',
    br_full_tax:
      'Se déduit de votre impôt dans la déclaration complète si vos déductions dépassent l’abattement forfaitaire de 20 %.',
    br_full:
      'Compte dans la déclaration complète si vos déductions dépassent l’abattement forfaitaire de 20 %.',
    in_old: 'Compte uniquement sous l’ancien régime. Le régime le plus avantageux est retenu.',
    in_rent:
      'Compte uniquement sous l’ancien régime, pour la part du loyer dépassant un dixième de votre salaire, dans la limite du plafond.',
    de_riester:
      'Se déduit de vos revenus si l’économie dépasse les allocations de l’État. Celles-ci sont alors reprises.',
  },
  extras: {
    surcharge: 'Surtaxe',
    local: 'Impôt local sur le revenu',
    church: 'Impôt cultuel',
    social: 'Prélèvements sociaux',
    hk_property: 'Impôt foncier',
    hk_profits: 'Impôt sur les bénéfices',
    business_tax: 'Impôt sur votre activité',
    rental_tax: 'Impôt sur vos loyers',
    jp_surtax: 'Surtaxe de reconstruction',
    tw_dividends: 'Impôt de 28 % sur les dividendes',
    gb_class4: 'National Insurance de classe 4',
    gb_child_benefit: 'Prélèvement sur le Child Benefit',
    gb_gift_aid: 'Impôt à couvrir pour Gift Aid',
    ie_usc: 'Universal Social Charge',
    ie_prsi: 'PRSI',
    us_self_employment: 'Impôt sur le travail indépendant',
    us_medicare: 'Supplément Medicare et impôt sur les placements',
    au_medicare: 'Prélèvement Medicare',
    au_surcharge: 'Surtaxe Medicare',
    au_study_loan: 'Remboursement du prêt étudiant',
    ca_provincial: 'Impôt provincial',
    ca_health_premium: 'Contribution-santé de l’Ontario',
    ca_cpp: 'RPC sur vos revenus d’activité',
    de_child_benefit: 'Allocations familiales imputées',
    de_trade_tax: 'Taxe professionnelle',
    fr_high_income: 'Contribution exceptionnelle sur les hauts revenus',
    nl_adjustment: 'Plafonnement des déductions au taux maximal',
    nl_health: 'Cotisation d’assurance maladie (Zvw)',
    it_region: 'Surtaxe régionale',
    it_town: 'Surtaxe communale',
    pl_solidarity: 'Contribution de solidarité',
    se_pension_fee: 'Cotisation générale de retraite',
    se_fees: 'Frais funéraires, cultuels et de service public',
    se_house_fee: 'Taxe foncière',
    se_pension_tax: 'Taxe salariale sur l’épargne retraite',
    se_capital: 'Impôt sur le capital',
    no_bracket: 'Impôt par tranches',
    no_insurance: 'Assurance nationale',
    dk_am: 'AM-bidrag',
    dk_shares: 'Impôt sur les dividendes et plus-values',
    ua_levy: 'Prélèvement militaire',
    ua_other_income: 'Impôt sur les autres revenus',
    in_cess: 'Contribution santé et éducation',
    cn_bonus: 'Impôt sur votre prime de fin d’année',
    nz_acc: 'Cotisation ACC sur les revenus d’activité',
    jp_surtax_defence: 'Surtaxe de reconstruction et de défense',
    de_riester: 'Reprise des aides Riester',
    se_invoices: 'Crédits RUT, ROT et verts à rembourser',
    ca_oas: 'Remboursement de la Sécurité de la vieillesse',
  },
  filing: {
    form: '{{form}}',
    sign_in: 'Connectez-vous à {{portal}} avec {{login}}.',
    open: 'Ouvrez {{form}} pour {{year}}.',
    check_pay: 'Vérifiez le salaire et l’impôt préremplis à l’aide de votre {{document}}.',
    add_income:
      'Ajoutez vos revenus d’activité, vos loyers ou vos autres revenus et les frais correspondants.',
    claims: 'Saisissez chaque allègement figurant dans le récapitulatif ci-dessous.',
    submit:
      'Comparez le résultat à votre estimation ici, puis envoyez votre déclaration au plus tard le {{date}}.',
    pay: 'Réglez le solde au plus tard le {{date}}. Tout remboursement sera versé sur votre compte bancaire.',
    pay_bill: 'Attendez l’avis d’imposition et payez au plus tard à la date indiquée.',
    refund: 'Le remboursement est versé sur votre compte bancaire.',
    keep: 'Enregistrez la confirmation, puis marquez cette déclaration comme déposée.',
    kr_data:
      'À partir du 15 janvier, consultez les données de régularisation annuelle (연말정산 간소화) sur Hometax.',
    kr_add: 'Ajoutez les reçus manquants, par exemple pour vos lunettes, votre loyer ou vos dons.',
    kr_employer:
      'Remettez les données et votre formulaire de déductions à votre employeur au plus tard à la date qu’il fixe.',
    kr_result:
      'Votre remboursement ou le prélèvement du solde dû figurera sur votre paie de février.',
    kr_missed: 'Un oubli ? Demandez l’allègement dans la déclaration de mai ou dans les cinq ans.',
    us_open:
      'Ouvrez IRS Free File ou votre logiciel fiscal et commencez à remplir {{form}} pour {{year}}.',
    us_state: 'La plupart des États ont leur propre déclaration. Déposez-la aussi.',
    ca_open:
      'Commencez à remplir {{form}} pour {{year}} dans un logiciel {{portal}} et laissez-le importer vos feuillets depuis {{login}}.',
    ca_quebec:
      'Déposez aussi la déclaration du Québec (TP-1) auprès de Revenu Québec au plus tard à la même date.',
    it_payroll:
      'À partir de juillet, votre employeur ajoute le remboursement à votre paie ou en déduit le solde dû.',
    pt_invoices: 'Vérifiez vos factures dans e-Fatura d’ici la fin février.',
    ph_substituted:
      'Un seul employeur toute l’année, le bon montant d’impôt retenu, aucun autre revenu et la même situation pour votre conjoint ? Le document {{document}} de votre employeur vaut alors déclaration. Vous n’avez rien d’autre à déposer.',
    ph_open: 'Ouvrez {{form}} dans le logiciel {{portal}} et saisissez votre {{login}}.',
    br_parts:
      'Plus de 100 R$ à payer ? Le paiement peut se faire en 8 mensualités au plus, avec intérêts dès la deuxième.',
    ph_half:
      'Plus de 2 000 ₱ à payer ? Vous pouvez attendre le 15 octobre pour en payer la moitié.',
    gb_no_return:
      'Avec un salaire seul, vous n’avez peut-être pas à déclarer : demandez en ligne vos frais professionnels et l’allègement pour cotisations de retraite, jusqu’à quatre ans en arrière.',
    gb_digital:
      'Avec plus de {{limit}} par an de revenus d’activité et de loyers avant frais, utilisez un logiciel pour le Making Tax Digital : mises à jour avant le 7 août, le 7 novembre, le 7 février et le 7 mai.',
    nz_acc:
      'L’ACC facture elle-même les cotisations sur votre activité : elles ne sont pas comptées ici.',
    id_rent:
      'Les 10 % sur les loyers sont dus avant le 15 du mois suivant leur encaissement, sauf si l’entreprise locataire les a retenus.',
    vn_vat:
      'Au-delà de 1 milliard ₫ par an, une activité ou un loyer doit aussi la TVA, non comptée ici.',
    cn_rent_monthly:
      'Les loyers ne font pas partie de cette déclaration : déclarez-les dans les 15 jours suivant chaque mois.',
    tr_payroll:
      'Remettez à votre employeur vos reçus d’assurance, vos justificatifs de cotisations syndicales et votre certificat de handicap. Il en tient compte chaque mois sur votre paie.',
    tr_no_return:
      'Avec un seul employeur et sans loyers ni activité indépendante, vous n’avez rien à déclarer. L’impôt retenu sur votre paie est définitif.',
    ua_single_quarterly:
      'La déclaration de l’impôt unique (Декларація платника єдиного податку) se fait à part : déposez-la dans les 40 jours suivant chaque trimestre, la dernière au plus tard le {{single}}.',
    ua_single_yearly:
      'La déclaration de l’impôt unique (Декларація платника єдиного податку) se fait à part : déposez-la une fois par an, au plus tard le {{single}}.',
    nz_automatic:
      'Inland Revenue calcule automatiquement votre impôt à partir de fin mai. Vérifiez le résultat dans {{portal}}.',
    nz_other_costs:
      'Ajoutez à ce calcul votre assurance perte de revenus, les honoraires de votre conseiller fiscal ou vos frais de placement.',
    nz_separate:
      'Dans {{portal}}, demandez séparément les allègements pour dons et garde d’enfants. Ils sont versés à part et peuvent remonter à quatre ans.',
  },
  checklist: {
    document: 'Votre {{document}} de {{year}} pour chaque employeur.',
    statements: 'Relevés annuels d’assurance, de retraite et de prêts.',
    receipts: 'Reçus et factures des dépenses déclarées.',
    business: 'Recettes et dépenses de votre activité, avec les factures.',
    rental: 'Loyers perçus et reçus des dépenses liées au bien.',
    investments: 'Relevés annuels d’intérêts et de dividendes.',
    keep: 'Conservez les reçus et justificatifs pendant {{years}} ans.',
  },
  questions: {
    resident: {
      title: 'Y avez-vous vécu la majeure partie de {{year}} ?',
      info: 'Un séjour d’au moins la moitié de l’année suffit généralement pour être résident fiscal.',
    },
    marital: {
      title: 'Situation familiale',
    },
    disabled: {
      title: 'Avez-vous un handicap officiellement reconnu ?',
    },
    incomeTypes: {
      title: 'D’où viennent vos revenus ?',
    },
    children: {
      title: 'Enfants à charge',
    },
    hk_spouse: {
      title: 'Votre conjoint',
      info: 'L’abattement pour couples mariés s’applique si votre conjoint n’a pas de salaire ou si vous êtes imposés ensemble. L’imposition commune ne coûte jamais plus cher. L’IRD établit deux avis séparés si c’est plus avantageux.',
      options: {
        none: 'Sans salaire',
        separate: 'Imposition séparée',
        joint: 'Imposition commune',
      },
    },
    hk_home: {
      title: 'Votre logement',
      info: 'Le loyer d’un bail timbré compte si aucun de vous deux n’est propriétaire d’un logement à Hong Kong.',
      options: {
        rent: 'Je suis locataire',
        loan: 'Je rembourse un prêt immobilier',
        neither: 'Ni l’un ni l’autre',
      },
    },
    hk_sole_carer: {
      title: 'Vous en occupez-vous principalement seul(e) ?',
      info: 'Cela ne s’applique pas si vous avez vécu ensemble en couple marié, même une partie de l’année.',
    },
    hk_home_with_child: {
      title: 'Un enfant né à partir du 25 octobre 2023 vit-il avec vous ?',
      info: 'Il doit vivre avec vous au moins six mois dans l’année. Le plafond du loyer ou des intérêts du prêt immobilier augmente alors.',
    },
    hk_dependants: {
      title: 'Proches à charge',
      info: 'Vos parents et grands-parents ou ceux de votre conjoint qui vivent à Hong Kong et que personne d’autre ne déclare. S’ils ne vivent pas avec vous, vous devez leur avoir versé au moins 12 000 HK$ dans l’année.',
    },
    hk_insurance: {
      title: 'Assurance maladie volontaire (VHIS)',
      info: 'Vous, votre conjoint, vos enfants, parents, grands-parents, frères et sœurs couverts par un contrat certifié souscrit par vous ou votre conjoint.',
    },
    vn_region: {
      title: 'Zone de salaire minimum de votre lieu de travail',
      info: 'Elle détermine la part de votre salaire soumise à l’assurance chômage. Les grandes villes relèvent surtout de la zone I.',
    },
    vn_dependants: {
      title: 'Personnes à charge',
      info: 'Enfants de moins de 18 ans ou étudiants à faibles revenus. Conjoint ou parents à faibles revenus ayant dépassé l’âge de travailler ou inaptes au travail. Chaque personne inscrite compte pour un seul contribuable.',
    },
    kr_spouse: {
      title: 'Votre conjoint a-t-il peu ou pas de revenus ?',
      info: 'Jusqu’à 1 million ₩ de revenus par an ou 5 millions ₩ de salaire. À partir de 2027, ces plafonds passent à 3 millions ₩ et 7,5 millions ₩.',
    },
    kr_newly_wed: {
      title: 'Avez-vous fait enregistrer votre mariage en {{year}} ?',
    },
    kr_woman: {
      title:
        'Êtes-vous une femme mariée ou une femme à la tête d’un foyer avec des personnes à charge ?',
      info: 'Vous bénéficiez d’une petite déduction supplémentaire si vos revenus ne dépassent pas 30 millions ₩.',
    },
    kr_expense_rate: {
      title: 'Taux de frais simplifié de votre activité',
      info: 'Le 단순경비율 indiqué par Hometax pour votre code ; 64,1 % pour les autres services personnels. Il vaut pour un chiffre d’affaires inférieur à 36 millions ₩ l’an dernier, ou à 75 millions ₩ la première année : sinon saisissez 0 et ajoutez vos frais réels. Sans salaire, les dons à des œuvres sont un tel frais.',
    },
    kr_small_firm: {
      title: 'Allègement d’impôt pour salariés de PME',
      info: 'Uniquement si vous en avez fait la demande par votre employeur. Jeunes : 15 à 34 ans à l’embauche. Autres : 60 ans ou plus, handicap ou reprise après une interruption de carrière. À partir de 2027, certaines régions accordent jusqu’à 90 % aux autres, non compté ici.',
      options: {
        none: 'Aucun',
        youth: 'Jeunes (90 %)',
        other: 'Autres (70 %)',
      },
    },
    kr_children: {
      title: 'Enfants à charge',
      info: '20 ans ou moins et faibles revenus. Un enfant handicapé compte à tout âge.',
    },
    kr_dependants: {
      title: 'Autres personnes à charge',
      info: 'Proches à faibles revenus que personne d’autre ne déclare.',
    },
    kr_home: {
      title: 'Votre logement',
      info: 'Le loyer, le prêt pour le dépôt de garantie et l’épargne logement ne comptent que si votre foyer ne possède aucun logement au 31 décembre.',
      options: {
        rent: 'Loyer mensuel',
        jeonse: 'Jeonse, avec un prêt',
        free: 'Ni logement, ni loyer, ni prêt',
        own: 'Propriétaire avec prêt immobilier',
        paid: 'Propriétaire sans prêt immobilier',
      },
    },
    kr_mortgage_kind: {
      title: 'Votre prêt immobilier',
      options: {
        both: '15 ans ou plus, taux fixe et remboursement du capital',
        one: '15 ans ou plus, une seule condition remplie',
        neither: '15 ans ou plus, aucune des deux',
        short: '10 à 15 ans, taux fixe ou remboursement du capital',
      },
    },
    th_spouse: {
      title: 'Votre conjoint',
      info: 'Une déclaration commune soumet les deux revenus au même barème. Elle est donc rarement plus avantageuse si vous avez tous deux des revenus.',
      options: {
        none: 'Sans revenus',
        separate: 'Déclare séparément',
        joint: 'A des revenus, déclare avec moi',
      },
    },
    th_senior: {
      title: 'Avez-vous 65 ans ou plus ou une carte de handicap ?',
    },
    th_spouse_senior: {
      title: 'Votre conjoint a-t-il 65 ans ou plus, ou une carte d’invalidité ?',
    },
    th_trade: {
      title: 'Quelle activité exercez-vous ?',
      info: 'La plupart des professions peuvent déduire un forfait pour frais sans reçus. Les frais réels comptent s’ils sont plus élevés, mais pas pour les honoraires en freelance : la moitié en est déduite, jusqu’à 100 000 ฿ au total avec le salaire.',
      options: {
        shop: 'Commerce, restauration ou transport',
        freelance: 'Honoraires ou commissions en freelance',
        profession: 'Droit, ingénierie ou comptabilité',
        medicine: 'Médecine ou beaux-arts',
        other: 'Autre activité',
      },
    },
    th_children: {
      title: 'Enfants à charge',
      info: 'Moins de 20 ans, ou jusqu’à 25 ans dans l’enseignement supérieur, avec des revenus inférieurs à 30 000 bahts. Pour déterminer le rang, comptez tous les enfants nés dans la famille.',
    },
    th_dependants: {
      title: 'Autres personnes à charge',
      info: 'Parents de 60 ans ou plus dont les revenus ne dépassent pas 30 000 bahts, déclarés par un seul enfant. Les parents de votre conjoint comptent si celui-ci n’a pas de revenus.',
    },
    jp_age: {
      title: 'Votre âge au 31 décembre',
    },
    jp_spouse_pay: {
      title: 'Salaire annuel de votre conjoint',
      info: 'Avant impôt. Indiquez 0 en l’absence de salaire. La déduction diminue au-delà de 1,69 million ¥ et disparaît à 2,07 millions ¥.',
    },
    jp_spouse_70: {
      title: 'Votre conjoint a-t-il 70 ans ou plus ?',
    },
    jp_blue: {
      title: 'Comment tenez-vous votre comptabilité ?',
      info: 'La déclaration bleue exige l’accord du fisc avant le 15 mars de l’année. Pour des loyers de moins d’une dizaine de chambres ou de cinq maisons, choisissez la comptabilité simple. À partir de 2027, la comptabilité simple ne donne plus rien à une activité qui a encaissé plus de 10 millions ¥ deux ans plus tôt.',
      options: {
        white: 'Déclaration blanche',
        simple: 'Bleue, comptabilité simple',
        books: 'Bleue, comptabilité en partie double',
        full: 'Bleue, partie double et e-Tax',
        ebooks: 'Bleue, livres électroniques agréés et e-Tax',
      },
    },
    jp_pension: {
      title: 'Votre régime de retraite',
      info: 'Il détermine combien vous pouvez verser sur votre iDeCo.',
      options: {
        employee: 'Salarié',
        companyPension: 'Salarié avec retraite d’entreprise',
        civilServant: 'Fonctionnaire',
        selfEmployed: 'Indépendant',
        spouse: 'Conjoint à charge',
      },
    },
    jp_family: {
      title: 'Proches à charge par âge',
      info: 'Proches dont les revenus au 31 décembre ne dépassent pas 620 000 ¥ (1,36 million ¥ de salaire). Ne comptez pas votre conjoint.',
    },
    jp_student_pay: {
      title: 'Salaire d’un enfant de 19 à 22 ans dépassant ce seuil',
      info: 'La déduction est entière jusqu’à 1,59 million ¥, puis réduite jusqu’à 1,97 million ¥. Laissez 0 si aucun enfant n’est concerné.',
    },
    jp_disability: {
      title: 'Handicaps dans votre famille, vous compris',
    },
    jp_widow: {
      title: 'Êtes-vous une femme sans partenaire après un décès ou un divorce ?',
      info: 'Après un divorce, uniquement si vous avez une personne à charge.',
    },
    jp_working_student: {
      title: 'Travaillez-vous pendant vos études ?',
    },
    jp_home_loan: {
      title: 'Bénéficiez-vous du crédit d’impôt pour prêt immobilier ?',
      info: 'Pour un prêt d’au moins dix ans sur le logement que vous habitez, si vous y avez emménagé au cours des dix dernières années, ou des 13 dernières dans certains cas.',
      options: {
        none: 'Non',
        since2022: 'Emménagement à partir de 2022',
        before2022: 'Emménagement en 2021 ou avant',
      },
    },
    jp_loan_limit: {
      title: 'Plafond du prêt pour votre logement',
      info: 'Il figure sur votre attestation de crédit d’impôt. Pour un emménagement en 2026, comptez 45 millions ¥ pour un logement neuf certifié, 35 millions ¥ pour un logement ZEH et 20 millions ¥ pour un logement conforme à la norme énergétique. Les plafonds sont plus élevés pour les jeunes familles.',
    },
    tw_married: {
      title: 'Êtes-vous marié(e) ?',
      info: 'Un couple dépose une seule déclaration. Le mode de calcul le plus avantageux pour vos deux revenus est retenu.',
    },
    tw_cost_rate: {
      title: 'Taux de frais de votre activité indépendante',
      info: 'Sans comptabilité, un forfait couvre les frais : 20 % pour les programmeurs et la plupart des agents, 26 % pour les agents d’assurance, 30 % pour les avocats, 35 % pour les comptables et 45 % pour les artistes du spectacle. Les frais réels comptent s’ils sont plus élevés. Pour un petit commerce, saisissez le bénéfice fixé par le fisc dans les autres revenus.',
    },
    tw_seniors: {
      title: 'Combien d’entre vous ont 70 ans ou plus ?',
      info: 'Vous et votre conjoint. Vos parents et grands-parents sont comptés plus bas.',
    },
    tw_rents: {
      title: 'Êtes-vous locataire de votre logement ?',
      info: 'Le foyer ne doit posséder aucun logement, sauf si vous louez ailleurs pour le travail, les études ou des soins. Le loyer ne compte plus dès qu’un revenu est imposé à 20 %, ou les dividendes à 28 %.',
    },
    tw_dependants: {
      title: 'Autres membres du foyer',
      info: 'Parents de 60 ans ou plus et frères ou sœurs mineurs, étudiants ou inaptes au travail.',
    },
    gb_scotland: {
      title: 'Votre résidence principale est-elle en Écosse ?',
    },
    gb_marriage: {
      title: 'Marriage Allowance',
      info: 'Le conjoint qui gagne le moins, jusqu’à 12 570 £ de revenus, peut transférer 1 260 £ d’abattement à son époux ou partenaire civil imposé au taux de base.',
      options: {
        none: 'Non utilisé',
        get: 'Je le reçois',
        give: 'Je le transfère',
      },
    },
    gb_blind: {
      title: 'Avez-vous une déficience visuelle grave officiellement reconnue ?',
      info: 'En Écosse et en Irlande du Nord, répondez Oui si vous ne pouvez pas exercer un travail qui exige la vue.',
    },
    gb_pensioner: {
      title: 'Aviez-vous dépassé l’âge de la State Pension au 6 avril {{year}} ?',
    },
    gb_child_benefit: {
      title: 'Enfants pour lesquels vous percevez le Child Benefit',
    },
    gb_higher_earner: {
      title: 'Gagnez-vous plus que votre partenaire ?',
      info: 'Au-delà de 60 000 £, le membre du couple qui gagne le plus rembourse une partie du Child Benefit. Choisissez Oui si vous vivez seul(e).',
    },
    age: {
      title: 'Votre âge fin {{year}}',
    },
    ie_status: {
      title: 'Comment êtes-vous imposé(e) ?',
      info: 'Les couples mariés et les partenaires civils sont généralement imposés ensemble sur leurs deux revenus.',
      options: {
        single: 'Célibataire',
        joint: 'Avec mon conjoint',
        widowed: 'Veuf/veuve',
      },
    },
    ie_landlord: {
      title: 'Bénéficiez-vous du Rental Income Relief ?',
      info: 'Pour les locations enregistrées auprès du RTB que vous continuez à louer pendant quatre ans.',
    },
    ie_side_income: {
      title:
        'Ce que vous gagnez en plus de votre salaire dépasse-t-il 5 000 € après frais, ou 30 000 € avant ?',
      info: 'Alors vous déposez le Form 11. En dessous, Revenue prélève l’impôt via vos crédits.',
    },
    ie_spouse_welfare: {
      title: 'Pension d’État de votre conjoint ou autre aide sociale imposée',
    },
    ie_spouse_card: {
      title: 'Votre conjoint a-t-il 70 ans ou plus, ou une carte médicale complète ?',
    },
    ie_medical_card: {
      title: 'Avez-vous une carte médicale complète ?',
      info: 'Elle réduit l’USC si vos revenus ne dépassent pas 60 000 €.',
    },
    ie_home_carer: {
      title: 'L’un de vous s’occupe-t-il d’une personne à domicile ?',
      info: 'Un enfant, une personne de 65 ans ou plus ou une personne en incapacité, hors conjoint. L’aidant doit avoir de faibles revenus.',
    },
    ie_single_parent: {
      title: 'Élevez-vous seul(e) un enfant ?',
      info: 'L’enfant vit avec vous plus de la moitié de l’année et vous ne vivez pas en couple.',
    },
    ie_people: {
      title: 'Quels cas vous concernent ?',
    },
    us_resident: {
      title:
        'Avez-vous la nationalité américaine, une green card ou votre résidence aux États-Unis ?',
      info: 'Les citoyens et les titulaires d’une green card déclarent leurs revenus où qu’ils vivent.',
    },
    us_spouse_plan: {
      title: 'Votre conjoint a-t-il un plan de retraite par son travail ?',
      info: 'Si vous déclarez séparément et avez vécu chacun de votre côté toute l’année, répondez Non.',
    },
    us_under_24: {
      title: 'Avez-vous moins de 24 ans ?',
      info: 'Avant 24 ans, le crédit pour études supérieures est rarement versé au-delà de votre impôt.',
    },
    us_status: {
      title: 'Situation fiscale',
      info: 'Chef de famille : non marié(e) et payant plus de la moitié des frais d’un logement partagé avec un enfant ou un proche. Un conjoint survivant avec enfant peut choisir « Conjointement » pendant deux ans. Séparément : si votre conjoint détaille ses déductions, vous n’avez pas de déduction standard.',
      options: {
        single: 'Célibataire',
        joint: 'Marié(e), déclaration commune',
        head: 'Chef de famille',
        separate: 'Marié(e), déclaration séparée',
      },
    },
    us_age: {
      title: 'Votre âge au 31 décembre',
    },
    us_work_plan: {
      title: 'Avez-vous un régime de retraite au travail ?',
      info: 'La case 13 de votre W-2 l’indique. Si vos revenus sont élevés, cela réduit la déduction liée à votre IRA.',
    },
    us_hsa: {
      title: 'Compte d’épargne santé (HSA)',
      info: 'Avec une assurance santé à franchise élevée qui vous couvre ou couvre votre famille.',
      options: {
        none: 'Aucun',
        self: 'Couverture individuelle',
        family: 'Couverture familiale',
      },
    },
    au_resident: {
      title: 'Étiez-vous résident fiscal en Australie ?',
      info: 'Il suffit généralement d’y vivre au moins six mois. Avec un visa vacances-travail (417 ou 462), choisissez Non. D’autres taux s’appliquent.',
    },
    au_age: {
      title: 'Votre âge au 30 juin',
    },
    au_new_rental: {
      title: 'Avez-vous acheté le logement loué après le 12 mai 2026 ?',
      info: 'À partir de 2027-28, un déficit ne se déduit que des loyers, sauf si le logement était neuf.',
    },
    au_medicare: {
      title: 'Avez-vous droit à Medicare ?',
      info: 'La plupart des titulaires d’un visa temporaire n’y ont pas droit. Ils sont exonérés du prélèvement Medicare dès que Services Australia le confirme.',
    },
    au_study_loan: {
      title: 'Solde de vos prêts étudiants',
      info: 'HELP, VSL et autres prêts étudiants indiqués sur votre compte ATO. Laissez 0 si vous n’en avez pas.',
    },
    au_partner: {
      title: 'Étiez-vous en couple au 30 juin ?',
      info: 'Mariage ou vie commune. Les revenus de votre partenaire influent sur le prélèvement Medicare et certaines réductions d’impôt.',
    },
    au_partner_income: {
      title: 'Revenu imposable de votre partenaire',
    },
    au_family: {
      title: 'Famille et couverture santé',
    },
    au_unused_super: {
      title: 'Plafond de super inutilisé des années précédentes',
      info: 'Consultez myGov. Uniquement si le solde de votre super était inférieur à 500 000 $ fin juin dernier.',
    },
    au_zone: {
      title: 'Habitez-vous une région isolée ?',
      info: 'Votre résidence habituelle pendant plus de la moitié de l’année. Consultez la liste de l’ATO pour connaître votre zone.',
      options: {
        none: 'Non',
        a: 'Zone A',
        b: 'Zone B',
        special: 'Zone spéciale',
      },
    },
    ca_province: {
      title: 'Province au 31 décembre',
      info: 'Elle détermine votre impôt provincial. Le Québec a sa propre déclaration (TP-1) : pour le Québec, ceci couvre la déclaration fédérale. En Alberta, au Québec et au Nunavut, la prestation pour les travailleurs a ses propres montants, non comptés ici.',
    },
    ca_age: {
      title: 'Votre âge au 31 décembre',
    },
    ca_pension: {
      title: 'Recevez-vous une pension privée ou des paiements d’un FERR ?',
      info: 'Indiquez-la dans les autres revenus. Avant 65 ans, seule une pension viagère d’un régime d’employeur compte.',
    },
    ca_student: {
      title: 'Avez-vous étudié à temps plein pendant au moins 13 semaines ?',
      info: 'Les étudiants à temps plein sans enfant n’ont pas droit à l’Allocation canadienne pour les travailleurs.',
    },
    ca_disabled: {
      title:
        'Votre demande de crédit d’impôt pour personnes handicapées (T2201) a-t-elle été approuvée ?',
    },
    ca_partner: {
      title: 'Avez-vous un époux ou conjoint de fait ?',
    },
    ca_partner_income: {
      title: 'Revenu net de votre conjoint',
      info: 'Ligne 23600 de sa déclaration. Indiquez 0 en l’absence de revenu.',
    },
    ca_partner_work: {
      title: 'Ce que votre conjoint a gagné par son travail',
      info: 'Salaire et bénéfice seulement. Compté pour la prestation pour les travailleurs.',
    },
    ca_children: {
      title: 'Enfants vivant avec vous',
    },
    ca_rrsp_limit: {
      title: 'Maximum déductible au titre des REER',
      info: 'Il figure sur votre dernier avis de cotisation. Si vous laissez 0, il sera calculé à partir de votre salaire de cette année.',
    },
    ca_fhsa_room: {
      title: 'Droits de participation au CELIAPP inutilisés l’an dernier',
      info: 'Ils s’ajoutent au plafond de cette année. Laissez 0 si vous avez ouvert le compte cette année.',
    },
    ca_first_home: {
      title: 'Avez-vous acheté votre première habitation en {{year}} ?',
      info: 'Ni vous ni votre conjoint n’avez habité un logement dont vous étiez propriétaire cette année ni au cours des quatre années précédentes.',
    },
    de_status: {
      title: 'Comment déclarez-vous ?',
      info: 'Les couples mariés et les partenaires enregistrés paient généralement moins d’impôt ensemble (Zusammenveranlagung).',
      options: {
        single: 'Seul(e)',
        joint: 'Avec mon conjoint',
      },
    },
    de_hebesatz: {
      title: 'Taux de la taxe professionnelle de votre commune (Hebesatz)',
      info: 'Sur votre avis de taxe professionnelle, 400 % par exemple. Laissez 0 pour une profession libérale, qui n’en paie pas.',
    },
    de_turned_64: {
      title: 'En quelle année avez-vous eu 64 ans ?',
      options: {
        no: 'Pas encore, ou cette année',
      },
    },
    de_spouse_turned_64: {
      title: 'En quelle année votre conjoint a-t-il eu 64 ans ?',
      options: {
        no: 'Pas encore, ou cette année',
      },
    },
    de_church: {
      title: 'Payez-vous l’impôt cultuel ?',
      options: {
        none: 'Non',
        south: 'Oui, en Bavière ou dans le Bade-Wurtemberg',
        other: 'Oui, dans un autre Land',
      },
    },
    de_disability: {
      title: 'Degré de handicap',
      info: 'Indiquez le degré figurant sur votre notification. Dépendance totale ou cécité : mention H, Bl ou TBl ou niveau de dépendance 4 ou 5.',
      options: {
        none: 'Aucun',
        helpless: 'Dépendance totale ou cécité',
      },
    },
    de_private_health: {
      title: 'Assurance maladie privée',
    },
    de_benefits: {
      title: 'Indemnités parentales, de chômage ou de maladie perçues',
      info: 'Elterngeld, Arbeitslosengeld, Kurzarbeitergeld ou Krankengeld. Ces prestations sont exonérées mais augmentent le taux appliqué au reste de vos revenus.',
    },
    de_family: {
      title: 'Proches à charge',
    },
    de_single_parent: {
      title: 'Les élevez-vous sans autre adulte au foyer ?',
    },
    de_carer: {
      title: 'Vous occupez-vous gratuitement d’un proche à domicile ?',
      info: 'Niveau de dépendance (Pflegegrad) de la personne dont vous vous occupez.',
      options: {
        none: 'Non',
      },
    },
    fr_status: {
      title: 'Situation de famille',
      info: 'Les concubins non pacsés déposent chacun leur déclaration.',
      options: {
        single: 'Célibataire ou divorcé(e)',
        couple: 'Marié(e) ou pacsé(e)',
        widowed: 'Veuf/veuve',
      },
    },
    fr_trade: {
      title: 'Quelle activité exercez-vous ?',
      info: 'En micro-entreprise, une part fixe de votre chiffre d’affaires est imposée, quels que soient vos frais.',
      options: {
        goods: 'Vente de marchandises',
        services: 'Prestations de services',
        professions: 'Profession libérale',
        books: 'Frais réels (régime réel)',
      },
    },
    fr_maintenance_received: {
      title: 'Pensions alimentaires reçues',
      info: 'Dans vos autres revenus, ce qui est venu sous forme de pension alimentaire. Le minimum de l’abattement de dix pour cent ne vaut que pour les pensions de retraite.',
    },
    fr_first_hire: {
      title: 'Est-ce la première année où vous employez vous-même quelqu’un à domicile ?',
      info: 'Alors 3 000 € de plus sont pris en compte.',
    },
    fr_letting: {
      title: 'Comment vos loyers sont-ils imposés ?',
      info: 'Une part fixe des loyers est imposée, quels que soient vos frais, jusqu’à 15 000 € par an en location nue et 83 600 € en meublé.',
      options: {
        bare: 'Location nue, micro-foncier',
        furnished: 'Location meublée, micro-BIC',
        books: 'Location nue, frais réels (régime réel)',
        furnishedBooks: 'Location meublée, frais réels (régime réel)',
      },
    },
    fr_home: {
      title: 'Où résidez-vous ?',
      options: {
        mainland: 'France continentale ou Corse',
      },
    },
    fr_family: {
      title: 'Membres de votre foyer fiscal',
      info: 'Enfants de moins de 18 ans ou étudiants jusqu’à 25 ans rattachés à votre foyer fiscal.',
    },
    fr_lone_parent: {
      title: 'Vivez-vous seul(e) avec eux ?',
      info: 'Au 1er janvier, sans vivre en couple (case T).',
    },
    fr_low_tax: {
      title:
        'Avez-vous perçu une pension en 2025, avec moins de 61 € d’impôt pour cette année-là ?',
      info: 'L’abattement de 10 % sur les pensions garde alors pour 2026 son ancien plafond, plus élevé.',
    },
    fr_raised_alone: {
      title: 'Avez-vous élevé seul(e) un enfant pendant cinq ans ?',
      info: 'Vous devez aussi vivre seul(e) aujourd’hui (case L).',
    },
    fr_plan_ceiling: {
      title: 'Plafond épargne retraite',
      info: '« Plafond épargne retraite » sur votre dernier avis d’impôt. Si vous laissez 0, le plafond sera calculé à partir de votre salaire de cette année.',
    },
    nl_pensioner: {
      title: 'Avez-vous atteint l’âge de la retraite publique (AOW) ?',
      info: '67 ans cette année. Choisissez Oui dès l’année qui suit votre anniversaire ; l’année même, vous avez aussi le crédit pour personnes âgées, non compté ici.',
    },
    nl_hours: {
      title: 'Consacrez-vous 1 225 heures par an à votre activité ?',
      info: 'Débutant : vous n’avez pas exercé d’activité indépendante pendant au moins une des cinq dernières années et avez déjà demandé cet avantage deux fois au plus.',
      options: {
        no: 'Non',
        yes: 'Oui',
        starter: 'Oui, en tant que débutant',
      },
    },
    nl_home_value: {
      title: 'Valeur de votre logement (WOZ)',
      info: 'Elle figure sur l’avis annuel de votre commune. Laissez 0 si vous êtes locataire.',
    },
    nl_annuity_room: {
      title: 'Plafond de cotisation à une rente (jaarruimte)',
      info: 'Du calculateur de la Belastingdienst. À 0, c’est 30 % de votre revenu au-delà d’un montant fixé ; avec une retraite d’entreprise, votre marge est plus petite. Ajoutez la marge inutilisée des années précédentes (reserveringsruimte).',
    },
    nl_born_1945: {
      title: 'Êtes-vous né(e) avant 1946 ?',
    },
    nl_partner_pensioner: {
      title: 'Votre partenaire a-t-il atteint l’âge de la pension d’État (AOW) ?',
    },
    nl_partner: {
      title: 'Avez-vous un partenaire fiscal ?',
      info: 'Votre conjoint ou une personne qui vit à votre adresse et avec qui vous avez un enfant, un logement, un testament ou une retraite en commun.',
    },
    nl_partner_income: {
      title: 'Revenus annuels de votre partenaire',
    },
    pl_partner_pay: {
      title: 'Salaire annuel de votre partenaire',
      info: 'Avant impôt et cotisations.',
    },
    nl_lower_earner: {
      title: 'Gagnez-vous moins par votre travail que votre partenaire ?',
      info: 'Alors le crédit pour parent qui travaille est pour vous. Si vous gagnez autant, il revient à l’aîné de vous deux.',
    },
    nl_young_child: {
      title: 'Un enfant de moins de 12 ans vit-il avec vous ?',
      info: 'Il doit être né après le 1er janvier d’il y a douze ans et habiter à votre adresse pendant au moins six mois.',
    },
    es_region: {
      title: 'Région au 31 décembre',
      info: 'La moitié de l’impôt revient à votre région. La Navarre et le Pays basque ont leur propre impôt, non pris en compte ici.',
    },
    es_filing: {
      title: 'Comment déclarez-vous ?',
      info: 'La déclaration commune est surtout avantageuse si l’un de vous a peu ou pas de revenus.',
      options: {
        single: 'Seul(e)',
        joint: 'Avec mon conjoint',
        parent: 'Comme parent isolé, avec mes enfants',
      },
    },
    es_letting: {
      title: 'Votre bail',
      info: 'Une partie du bénéfice d’une location à usage d’habitation est exonérée. L’exonération peut augmenter en cas de baisse du loyer ou de location à des jeunes en zone tendue.',
      options: {
        before: 'Signé avant le 26 mai 2023',
        since: 'Signé à partir de cette date',
        none: 'Location à un autre usage',
      },
    },
    es_family: {
      title: 'Proches vivant avec vous',
      info: 'Revenus de 8 000 € maximum. Enfants de moins de 25 ans ou handicapés sans limite d’âge.',
    },
    es_halves: {
      title: 'L’autre parent les déclare-t-il aussi ?',
      info: 'Les parents qui déclarent séparément bénéficient chacun de la moitié.',
    },
    es_mother: {
      title: 'Êtes-vous mère et assurée depuis la naissance ?',
      info: 'Affiliation à la sécurité sociale pendant au moins 30 jours ou prestation perçue à la naissance de l’enfant.',
    },
    es_large_family: {
      title: 'Titre de famille nombreuse',
      options: {
        none: 'Aucun',
        general: 'Catégorie générale',
        special: 'Catégorie spéciale',
      },
    },
    it_region: {
      title: 'Région au 1er janvier',
    },
    it_town_rate: {
      title: 'Taux de la surtaxe communale',
      info: '« Addizionale comunale » sur votre fiche de paie ou sur le site du ministère des Finances. La plupart des communes prélèvent 0,8 %.',
    },
    it_town_free: {
      title: 'Seuil d’exonération de votre commune',
      info: 'En dessous du seuil, la commune ne prélève rien. Au-delà, tous vos revenus comptent. Indiquez 0 s’il n’y a pas de seuil.',
    },
    pension_as_pay: {
      title: 'Percevez-vous une pension à la place d’un salaire ?',
      info: 'Indiquez la pension comme salaire.',
    },
    it_regime: {
      title: 'Comment votre activité est-elle imposée ?',
      info: 'Ordinaire : sur les recettes moins les frais. Le régime forfaitaire (regime forfettario) applique 15 %, ou 5 % pendant les cinq premières années d’une nouvelle activité.',
      options: {
        ordinary: 'Ordinaire, en profession libérale',
        trade: 'Ordinaire, en commerce ou autre activité',
        flat15: 'Forfait de 15 %',
        flat5: 'Forfait de 5 %',
      },
    },
    it_coefficient: {
      title: 'Part de bénéfice de votre activité',
      info: 'Part de vos recettes imposée au forfait : 78 % pour les professions libérales, 40 % pour le commerce et la restauration, 67 % dans la plupart des autres cas.',
    },
    it_letting: {
      title: 'Comment vos loyers sont-ils imposés ?',
      options: {
        flat: 'Impôt forfaitaire (cedolare secca)',
        agreed: 'Impôt forfaitaire, loyer conventionné',
        ordinary: 'Avec vos autres revenus',
      },
    },
    it_tenant: {
      title: 'Êtes-vous locataire de votre résidence principale ?',
      info: 'Déménagement : salarié ayant déménagé à plus de 100 km dans une autre région ces trois dernières années. Jeune : locataire de 20 à 30 ans pendant les quatre premières années du bail.',
      options: {
        none: 'Non',
        free: 'Oui, à loyer libre',
        agreed: 'Oui, à loyer conventionné',
        moved: 'Oui, j’ai déménagé pour le travail',
        young: 'Oui, comme jeune locataire',
      },
    },
    it_tenant_rent: {
      title: 'Loyer payé sur un an',
    },
    it_before_2025: {
      title: 'Lesquels datent d’avant 2025 ?',
      info: 'Avec un revenu supérieur à 75 000 €, ils restent hors du plafond des dépenses. Une rénovation payée avant 2025 vous rend la moitié de son coût, quel que soit le logement.',
      options: {
        mortgage: 'Le prêt pour votre logement',
        insurance: 'Votre assurance vie ou accidents',
        renovation: 'Ce que vous avez payé pour la rénovation',
      },
    },
    it_spouse: {
      title: 'Votre conjoint gagne-t-il au plus 2 840,51 € ?',
    },
    it_family: {
      title: 'Proches à charge',
      info: 'Enfants gagnant au plus 4 000 € jusqu’à 24 ans, ou au plus 2 840,51 € au-delà. Un enfant handicapé de 30 ans ou plus compte avec ceux de 21 à 29 ans. Parents vivant chez vous avec de faibles revenus. Les proches à l’étranger ne comptent que pour les citoyens de l’UE ou de l’EEE.',
    },
    it_whole: {
      title: 'Demandez-vous la totalité de l’allègement pour enfants ?',
      info: 'Les parents se partagent l’allègement à parts égales ou celui qui gagne le plus en bénéficie en totalité.',
    },
    pt_place: {
      title: 'Où résidez-vous ?',
      options: {
        mainland: 'Portugal continental',
      },
    },
    pt_town_rate: {
      title: 'Part de l’impôt revenant à votre commune',
      info: 'Les communes conservent jusqu’à 5 % et peuvent en restituer une partie. Consultez le taux sur le Portal das Finanças. À 5 %, rien ne vous est restitué.',
    },
    pt_filing: {
      title: 'Comment déclarez-vous ?',
      info: 'Les couples peuvent choisir chaque année entre les deux modes de déclaration.',
      options: {
        single: 'Célibataire',
        joint: 'Avec mon conjoint',
        separate: 'Marié(e), déclaration séparée',
      },
    },
    pt_age: {
      title: 'Votre âge au 1er janvier',
    },
    pt_jovem: {
      title: 'IRS Jovem',
      info: 'Jusqu’à 35 ans, et pas sur la déclaration de vos parents. Comptez les années où vous avez eu des revenus du travail à vous. Pas avec les régimes pour les personnes installées au Portugal.',
      options: {
        none: 'Non',
        first: '1re année',
        second: '2e à 4e année',
        fifth: '5e à 7e année',
        eighth: '8e à 10e année',
      },
    },
    pt_trade: {
      title: 'Quelle activité exercez-vous ?',
      options: {
        professions: 'Profession figurant sur la liste',
        services: 'Autres services',
        sales: 'Vente, restauration ou hôtellerie',
      },
    },
    pt_started: {
      title: 'Année d’activité',
      options: {
        first: '1re',
        second: '2e',
        later: '3e ou suivante',
      },
    },
    pt_lease: {
      title: 'Que louez-vous ?',
      options: {
        moderate: 'Logement, jusqu’à 2 300 € par mois',
        usual: 'Logement, autre loyer',
        five: 'Logement, bail d’au moins 5 ans',
        ten: 'Logement, bail d’au moins 10 ans',
        twenty: 'Logement, bail d’au moins 20 ans',
        other: 'Bien autre qu’un logement',
      },
    },
    pt_disability: {
      title: 'Handicap reconnu',
      options: {
        none: 'Aucun ou moins de 60 %',
      },
    },
    pt_spouse_disability: {
      title: 'Handicap reconnu de votre conjoint',
      options: {
        none: 'Aucun ou moins de 60 %',
      },
    },
    pt_family: {
      title: 'Membres de votre foyer',
      info: 'Enfants jusqu’à 25 ans gagnant au plus le salaire minimum. Parents vivant avec vous et percevant la pension minimale.',
    },
    pt_lone_parent: {
      title: 'Êtes-vous une famille monoparentale ?',
    },
    id_method: {
      title: 'Comment votre activité est-elle imposée ?',
      info: 'Norma et l’impôt de 0,5 % s’appliquent jusqu’à 4,8 milliards Rp de chiffre d’affaires annuel. Pour Norma, prévenez la DJP au plus tard le 31 mars de l’année concernée. L’impôt de 0,5 % sur les ventes au-delà de 500 millions Rp est réservé aux petits commerces et artisans, hors professions libérales.',
      options: {
        norma: 'Norma, part fixe de bénéfice',
        books: 'Comptabilité, recettes moins frais',
        final: 'Petite entreprise, impôt de 0,5 %',
      },
    },
    id_norma: {
      title: 'Taux Norma de votre activité',
      info: 'La DJP fixe la part de bénéfice par profession et par ville. Elle est de 50 % pour la plupart des professions et d’environ 30 % pour le design et l’enseignement.',
    },
    id_family: {
      title: 'Personnes à charge au 1er janvier',
      info: 'Jusqu’à trois enfants, parents ou beaux-parents sans revenus. Les frères et sœurs ne comptent pas.',
    },
    ph_job: {
      title: 'Votre emploi',
      options: {
        private: 'Entreprise privée',
        government: 'Administration publique',
        minimum: 'Au salaire minimum',
      },
    },
    ph_regime: {
      title: 'Comment votre activité est-elle imposée ?',
      info: 'Choisi au premier trimestre, pour toute l’année. Au-delà de 3 millions ₱ de ventes, le taux de 8 % prend fin et les taux ordinaires s’appliquent : choisissez alors « Frais détaillés ». Avec les deux autres, vous payez aussi chaque trimestre la taxe de 3 % sur le chiffre d’affaires, sauf si vous êtes assujetti à la TVA. Les logements loués jusqu’à 15 000 ₱ par mois en sont exemptés.',
      options: {
        eight: '8 % des ventes',
        standard: 'Déduction forfaitaire de 40 % des ventes',
        itemised: 'Frais détaillés',
      },
    },
    pl_relief: {
      title: 'Une partie de votre salaire est-elle exonérée ?',
      info: 'Jusqu’à 85 528 zł de salaire si vous avez moins de 26 ans, pendant les quatre ans suivant votre retour en Pologne, si vous avez au moins quatre enfants ou si vous travaillez après l’âge de la retraite sans percevoir de pension.',
      options: {
        none: 'Non',
        youth: 'J’ai moins de 26 ans',
        return: 'Je suis de retour en Pologne',
        large: 'J’ai au moins quatre enfants',
        senior: 'Je travaille après l’âge de la retraite',
      },
    },
    pl_commutes: {
      title: 'Habitez-vous dans une autre ville que celle où vous travaillez ?',
      info: 'Sans indemnité de votre employeur à ce titre.',
    },
    pl_several_jobs: {
      title: 'Avez-vous plusieurs emplois en même temps ?',
    },
    pl_regime: {
      title: 'Comment votre activité est-elle imposée ?',
      options: {
        scale: 'Barème à 12 % et 32 %',
        flat: 'Taux fixe de 19 %',
        lump: 'Forfait sur les recettes (ryczałt)',
      },
    },
    pl_lump_rate: {
      title: 'Votre taux de ryczałt',
      info: '8,5 % pour la plupart des services, 12 % pour l’informatique, 3 % pour le commerce et jusqu’à 17 % pour les professions libérales.',
    },
    pl_disabled: {
      title: 'Vous ou une personne à votre charge avez-vous un certificat de handicap ?',
      info: 'Ou une pension d’invalidité. Vous pouvez demander la déduction pour un conjoint, un parent, un frère ou une sœur à faibles revenus. Indiquez le handicap d’un enfant plus bas.',
    },
    pl_filing: {
      title: 'Comment déclarez-vous ?',
      info: 'Si votre activité est imposée à 19 % ou au ryczałt, aucune des deux déclarations communes n’est possible.',
      options: {
        single: 'Seul(e)',
        joint: 'Avec mon conjoint',
        parent: 'Comme parent isolé',
      },
    },
    pl_married: {
      title: 'Étiez-vous marié(e) toute l’année ?',
      info: 'Avec un enfant, le revenu de vous deux décide de l’allègement pour l’enfant.',
    },
    pl_children: {
      title: 'Enfants pour lesquels vous demandez l’allègement',
      info: 'Moins de 18 ans ou étudiants de moins de 25 ans à faibles revenus. Les parents répartissent l’allègement comme ils le souhaitent.',
    },
    se_town_rate: {
      title: 'Taux d’imposition locale',
      info: 'Taux cumulés de la commune et de la région où vous viviez le 1er novembre de l’année précédente. La moyenne est de 32,38 %.',
    },
    se_church_rate: {
      title: 'Cotisation religieuse',
      info: 'Environ 1 % pour les membres de l’Église de Suède. Laissez 0 si vous n’en êtes pas membre.',
    },
    se_senior: {
      title: 'Êtes-vous né(e) en 1959 ou avant ?',
    },
    se_benefits: {
      title: 'Indemnités de maladie, de congé parental ou de chômage',
      info: 'Montant avant impôt versé dans l’année par Försäkringskassan ou votre a-kassa.',
    },
    se_work_pension: {
      title: 'Votre employeur cotise-t-il pour votre retraite ?',
      info: 'Votre propre épargne retraite ne compte que si votre employeur ne cotise pas, ou sur les bénéfices d’une activité.',
    },
    se_house_fee: {
      title: 'Taxe foncière sur votre maison',
      info: 'Votre part sur la déclaration préremplie. Laissez 0 pour un appartement.',
    },
    se_place: {
      title: 'Où résidez-vous ?',
      info: 'La redevance funéraire est plus basse à Stockholm. Certaines communes du nord et de l’intérieur bénéficient d’une réduction d’impôt régionale : consultez la liste de Skatteverket.',
      options: {
        elsewhere: 'Ailleurs en Suède',
        stockholm: 'Commune de Stockholm',
        north: 'Commune bénéficiant de la réduction',
      },
    },
    no_resident: {
      title: 'Êtes-vous imposé(e) comme résident ?',
      info: 'Il suffit généralement de vivre en Norvège plus de la moitié de l’année. Si vous relevez du régime PAYE à 25 % pour travailleurs étrangers, choisissez Non. Vous n’avez rien à déclarer ni à demander.',
    },
    no_north: {
      title: 'Vivez-vous dans le Finnmark ou le Nord-Troms ?',
      info: 'Au 1er janvier, dans le Finnmark ou à Karlsøy, Kvænangen, Kåfjord, Lyngen, Nordreisa, Skjervøy ou Storfjord.',
    },
    no_drawn: {
      title: 'Avez-vous été tiré(e) au sort pour tester la déduction pour emploi ?',
      info: '« Arbeidsfradrag for unge » : des personnes nées entre 1991 et 2006 ont été tirées au sort. Skatteetaten vous informe du résultat.',
    },
    no_state_pension: {
      title: 'Percevez-vous une pension de vieillesse publique ?',
      info: 'Pension de Nav (alderspensjon) ou AFP de la fonction publique.',
    },
    no_family: {
      title: 'Enfants vivant avec vous',
    },
    no_halves: {
      title: 'Partagez-vous la déduction pour frais de garde ?',
      info: 'Les parents qui vivent ensemble ont un plafond commun qu’ils se partagent à parts égales, sauf accord contraire.',
    },
    dk_town_rate: {
      title: 'Taux de l’impôt communal',
      info: 'Sur votre forskudsopgørelse. La moyenne est de 25,05 % en 2026.',
    },
    dk_church_rate: {
      title: 'Taux de l’impôt cultuel',
      info: 'Environ 0,87 % pour les membres de l’Église nationale. Laissez 0 si vous n’en êtes pas membre.',
    },
    dk_letting: {
      title: 'Que louez-vous ?',
      info: 'Pour les locations de moins de quatre mois, un montant forfaitaire est exonéré et 60 % du reste est imposé. Un bien que vous n’habitez pas est imposé comme une activité indépendante. Indiquez les intérêts du prêt dans la rubrique Intérêts d’emprunt.',
      options: {
        platform: 'Mon logement, via une plateforme',
        private: 'Mon logement, en direct',
        other: 'Un bien que je n’habite pas',
      },
    },
    dk_work_pension: {
      title: 'Cotisations de retraite liées à votre emploi',
      info: 'Votre part et celle de votre employeur pour l’année, sur votre fiche de paie. Elles augmentent les déductions liées au travail.',
    },
    dk_near_pension: {
      title: 'Atteindrez-vous l’âge de la retraite d’ici 15 ans ?',
    },
    dk_born: {
      title: 'Année de naissance',
      info: 'Elle détermine la déduction supplémentaire accordée à l’approche de la retraite.',
      options: {
        other: 'Autre année',
      },
    },
    dk_pensioner: {
      title: 'Êtes-vous à la retraite ?',
      info: 'Avec une folkepension, førtidspension, seniorpension ou tidlig pension. Une retraite professionnelle ou privée seule ne compte pas.',
    },
    dk_family: {
      title: 'Enfants',
    },
    dk_single_parent: {
      title: 'Percevez-vous le supplément pour parent isolé ?',
      info: '« Ekstra børnetilskud » pendant toute l’année.',
    },
    tr_declared: {
      title: 'Devez-vous déclarer vos salaires ?',
      info: 'Si vous avez plusieurs employeurs, lorsque les salaires imposables versés par tous sauf un dépassent ensemble 400 000 TL en 2026 (environ 511 000 TL en 2027). Ou si le total dépasse 5 300 000 TL (environ 6 774 000 TL).',
    },
    tr_abroad: {
      title: 'Avez-vous des revenus de l’étranger ou des dividendes élevés ?',
      info: 'Vous devez alors les déclarer en mars.',
    },
    tr_trade: {
      title: 'Quelle est votre activité ?',
      info: 'N’incluez ni les bénéfices au régime simplifié (basit usul), ni les revenus de contenus en ligne ou d’applications versés sur le compte bancaire qui retient 15 % : ils ne sont pas imposés davantage.',
      options: {
        trader: 'Commerce ou artisanat',
        freelance: 'Profession libérale',
      },
    },
    tr_disability: {
      title: 'Degré de handicap',
      info: 'Le vôtre ou celui d’une personne à charge, selon un rapport agréé attestant une perte de capacité de travail de 80 %, 60 % ou 40 %.',
      options: {
        none: 'Aucun',
        first: 'Premier degré',
        second: 'Deuxième degré',
        third: 'Troisième degré',
      },
    },
    tr_young: {
      title:
        'Est-ce votre première entreprise, créée avant 29 ans et au cours des trois dernières années ?',
      info: 'Alors une part fixe de son bénéfice est exonérée chaque année.',
    },
    tr_letting: {
      title: 'Quels frais déduisez-vous de vos loyers ?',
      info: 'Choisir le forfait de quinze pour cent vous lie pour deux ans. Les intérêts d’un prêt pour un logement loué ne comptent pas comme frais.',
      options: {
        flat: 'Forfait de 15 %',
        actual: 'Frais réels',
      },
    },
    tr_punctual: {
      title: 'Avez-vous déclaré et payé dans les délais depuis trois ans ?',
      info: 'Vous bénéficiez alors d’une réduction de 5 % de l’impôt sur votre activité.',
    },
    ua_trade: {
      title: 'Comment votre activité est-elle imposée ?',
      info: 'Les cotisations sociales (ЄСВ) se paient à part et ne sont pas comptées ici. Pour les groupes 1 et 2, le calcul retient le maximum qu’une commune peut demander.',
      options: {
        group3: 'Impôt unique, groupe 3 (5 % et prélèvement de 1 %)',
        group3vat: 'Impôt unique, groupe 3 avec TVA (3 % et prélèvement de 1 %)',
        group2: 'Impôt unique, groupe 2 (montant fixe)',
        group1: 'Impôt unique, groupe 1 (montant fixe)',
        general: 'Régime général',
        professional: 'Profession libérale',
      },
    },
    ua_abroad: {
      title: 'Avez-vous des revenus de l’étranger ?',
      info: 'Alors vous devez déposer avant le 30 avril.',
    },
    ua_work: {
      title: 'Qui verse votre salaire ?',
      info: 'La solde (грошове забезпечення) ne donne pas droit à un remboursement d’impôt.',
      options: {
        job: 'Un employeur',
        military: 'Service militaire',
        police: 'Police ou services de secours',
      },
    },
    ua_displaced: {
      title:
        'Êtes-vous une personne déplacée, un combattant ou une personne handicapée du fait de la guerre ?',
      info: 'Alors le loyer compte, quand ni vous ni votre conjoint, vos parents ou vos enfants ne possédez de logement hors des territoires occupés ni ne recevez d’aide au logement.',
    },
    ua_family: {
      title: 'Assurance vie de votre famille',
    },
    br_senior: {
      title: 'Avez-vous 65 ans ou plus et percevez-vous une pension ?',
      info: 'Une partie de la pension est alors exonérée dès le mois de vos 65 ans.',
    },
    br_joint: {
      title: 'Déposez-vous une déclaration commune avec votre conjoint ?',
      info: 'Les deux revenus sont soumis au même barème. Deux déclarations sont donc généralement plus avantageuses.',
    },
    br_family: {
      title: 'Personnes à charge',
      info: 'Enfants jusqu’à 21 ans ou 24 ans s’ils étudient, et parents à faibles revenus. Chaque personne ne peut figurer que sur une déclaration.',
    },
    mx_letting: {
      title: 'Quels frais déduisez-vous de vos loyers ?',
      options: {
        blind: 'Forfait de 35 %, sans reçus',
        actual: 'Frais réels, avec factures',
      },
    },
    mx_pupils: {
      title: 'Élèves du privé',
      info: 'Vous, votre conjoint, vos parents, enfants ou petits-enfants gagnant moins d’une UMA annuelle (42 794,64 pesos en 2026).',
    },
    mx_family: {
      title: 'Proches dont vous payez les frais',
    },
    in_regime: {
      title: 'Régime fiscal',
      info: 'Le nouveau régime est le régime standard et n’admet presque aucune déduction. L’ancien se choisit dans une déclaration déposée à temps. Avec une activité, il reste alors, et on ne peut le quitter qu’une fois.',
      options: {
        best: 'Le plus avantageux',
        new: 'Nouveau régime',
        old: 'Ancien régime',
      },
    },
    in_age: {
      title: 'Votre âge au 31 mars',
    },
    in_trade: {
      title: 'Comment votre activité est-elle imposée ?',
      info: 'Une petite entreprise peut retenir une part fixe de ses recettes comme bénéfice, sans comptabilité : professions jusqu’à 50 lakh ₹, autres jusqu’à 2 crore ₹, ou 75 lakh ₹ et 3 crore ₹ avec au plus 5 % en espèces. Ces professions sont le droit, la médecine, l’ingénierie, l’architecture, la comptabilité, le conseil technique, l’architecture d’intérieur, l’informatique, le secrétariat de sociétés et le cinéma. Les activités d’agent ou à la commission exigent une comptabilité.',
      options: {
        profession: 'Profession libérale, 50 % des recettes',
        online: 'Commerce, règlements bancaires, 6 %',
        cash: 'Commerce, paiements en espèces, 8 %',
        books: 'Comptabilité, recettes moins frais',
      },
    },
    in_disability: {
      title: 'Avez-vous un certificat de handicap ?',
      options: {
        none: 'Non',
        some: '40 % ou plus',
        severe: '80 % ou plus',
      },
    },
    in_dependant: {
      title: 'Avez-vous une personne handicapée à charge ?',
      options: {
        none: 'Non',
        some: '40 % ou plus',
        severe: '80 % ou plus',
      },
    },
    in_senior_spouse: {
      title: 'Votre conjoint a-t-il 60 ans ou plus ?',
    },
    in_senior_parents: {
      title: 'L’un de vos parents a-t-il 60 ans ou plus ?',
    },
    in_basic: {
      title: 'Salaire de base et indemnité de vie chère',
      info: 'Montant annuel sur votre fiche de paie. Si vous laissez 0, la moitié de votre salaire sera retenue.',
    },
    in_hra: {
      title: 'Indemnité de logement (HRA)',
      info: 'Montant inclus dans votre salaire annuel. Laissez 0 si vous n’en percevez pas. Une autre règle s’applique alors au loyer.',
    },
    in_metro: {
      title: 'Êtes-vous locataire dans l’une des huit grandes villes ?',
      info: 'Mumbai, Delhi, Kolkata, Chennai, Hyderabad, Pune, Ahmedabad ou Bengaluru.',
    },
    in_government: {
      title: 'Travaillez-vous pour l’État ?',
    },
    cn_trade: {
      title: 'Quel type de revenus d’activité percevez-vous ?',
      info: 'La rémunération des services (劳务报酬) est imposée avec votre salaire. Une entreprise individuelle (个体工商户) dépose sa propre déclaration et bénéficie actuellement d’une réduction d’impôt de moitié ; un associé ou le propriétaire d’une entreprise à propriétaire unique paie le double du montant affiché.',
      options: {
        fees: 'Rémunération de services',
        trader: 'Entreprise individuelle (个体工商户)',
      },
    },
    cn_rent: {
      title: 'Êtes-vous locataire dans la ville où vous travaillez ?',
      info: 'Ni vous ni votre conjoint ne devez y posséder de logement ni demander de déduction pour prêt immobilier cette année. Le montant dépend de la ville.',
      options: {
        none: 'Non',
        big: 'Municipalité, capitale provinciale ou ville du type de Shenzhen',
        middle: 'Autre ville de plus d’un million d’habitants enregistrés',
        small: 'Ville plus petite',
      },
    },
    cn_loan: {
      title: 'Remboursez-vous un prêt pour un premier logement ?',
      info: 'Pendant 240 mois au maximum, pour un seul logement au cours de votre vie. Chacun déduit la moitié si vous avez tous deux acheté avant le mariage.',
      options: {
        none: 'Non',
        full: 'Oui, je déduis la totalité',
        half: 'Oui, nous déduisons chacun la moitié',
      },
    },
    cn_study: {
      title: 'Faites-vous des études ?',
      info: 'Un cursus diplômant compte pendant 48 mois au plus, un certificat l’année de sa délivrance.',
      options: {
        none: 'Non',
        degree: 'Cursus diplômant',
        certificate: 'Certificat professionnel',
        both: 'Les deux',
      },
    },
    cn_let: {
      title: 'Que donnez-vous en location ?',
      options: {
        home: 'Un logement',
        shop: 'Un commerce, un bureau ou une place de parking',
      },
    },
    cn_months: {
      title: 'Mois à ne pas compter en {{year}}',
      info: 'Chaque montant se calcule au mois : un loyer à partir du début du bail, un prêt à partir de la première mensualité, un enfant à partir de sa naissance, un parent à partir du mois de ses 60 ans. Laissez 0 pour une année entière.',
    },
    cn_children: {
      title: 'Enfants, de la naissance à la fin des études à temps plein',
      info: 'Doctorat compris. Un parent déduit la totalité ou chacun la moitié.',
    },
    cn_elders: {
      title: 'L’un de vos parents a-t-il 60 ans ou plus ?',
    },
    cn_siblings_question: {
      title: 'Qui d’autre subvient à leurs besoins ?',
      info: 'Le calcul suppose un partage égal. Vous pouvez convenir d’une autre répartition, jusqu’à 1 500 ¥ par mois chacun.',
    },
    nz_supported: {
      title:
        'Avez-vous perçu une prestation ou NZ Super, ou l’un de vous a-t-il bénéficié de Working for Families ?',
      info: 'Une pension d’ancien combattant compte comme NZ Super. Le crédit d’impôt pour revenu autonome ne s’applique alors pas. Working for Families n’est pas calculé ici.',
    },
    nz_childcare: {
      title: 'Payez-vous des frais de garde pour un enfant de 5 ans ou moins ?',
      info: 'Dans un centre agréé de la petite enfance ou un kōhanga reo.',
    },
    nz_partner_income: {
      title: 'Revenus annuels de votre partenaire',
      info: 'FamilyBoost tient compte des revenus du foyer. Indiquez 0 en l’absence de revenus.',
    },
    jp_single_parent: {
      title: 'Assumez-vous seul(e) la charge d’un enfant ?',
      info: 'Enfant de tout âge dont les revenus ne dépassent pas 620 000 ¥. Vous ne devez pas vivre en couple.',
    },
    au_pension: {
      title: 'Percevez-vous l’Age Pension ?',
      info: 'Vous remplissez les conditions même si seuls vos revenus ou votre patrimoine vous empêchent de la percevoir. Cela détermine la réduction d’impôt pour les seniors et la remise sur l’assurance maladie.',
      options: {
        paid: 'Oui, je la perçois',
        qualify: 'Non, mais je remplis les conditions',
        no: 'Non, je ne remplis pas les conditions',
      },
    },
    au_partner_senior: {
      title: 'Votre partenaire remplit-il aussi les conditions de l’Age Pension ?',
      info: 'La part de la réduction pour seniors que votre partenaire n’utilise pas vous revient alors.',
    },
    es_loyal_giver: {
      title: 'Avez-vous donné autant aux mêmes organismes chacune des deux dernières années ?',
      info: 'Alors 45 % d’un don supérieur à 250 € se déduit de votre impôt, et non 40 %.',
    },
    es_disability: {
      title: 'Avez-vous un certificat de handicap ?',
      options: {
        none: 'Non',
        some: '33 % à 64 %',
        help: '33 % à 64 %, avec besoin d’aide',
        severe: '65 % ou plus',
      },
    },
    es_spouse_age: {
      title: 'Âge de votre conjoint au 31 décembre',
    },
    es_spouse_disability: {
      title: 'Votre conjoint a-t-il un certificat de handicap ?',
      options: {
        none: 'Non',
        some: '33 % à 64 %',
        help: '33 % à 64 %, avec besoin d’aide',
        severe: '65 % ou plus',
      },
    },
    es_disabled_family: {
      title: 'Certains ont-ils un handicap ?',
    },
    no_drawing: {
      title: 'Quelle part de la pension percevez-vous ?',
      info: 'Votre uttaksgrad auprès de Nav.',
    },
    us_spouse_age: {
      title: 'Âge de votre conjoint au 31 décembre',
    },
    id_marital: {
      title: 'Situation familiale au 1er janvier',
      info: 'L’impôt d’une épouse ayant un seul employeur reste séparé et définitif. Ses revenus s’ajoutent à ceux du conjoint si elle exerce une activité indépendante ou a plusieurs employeurs. Si vous déposez chacun une déclaration, en séparation de biens (PH) ou par choix de l’épouse (MT), l’impôt calculé sur les deux revenus est réparti en proportion de ceux-ci.',
      options: {
        single: 'Célibataire',
        apart: 'Marié(e), revenus du conjoint exclus',
        wife: 'Femme mariée, sur mon seul salaire',
        added: 'Marié(e), deux revenus sur une déclaration',
        split: 'Marié(e), une déclaration chacun',
      },
    },
    id_spouse_net: {
      title: 'Revenu net annuel de votre conjoint',
      info: 'Après frais professionnels et cotisations de retraite, comme sur sa propre déclaration.',
    },
    id_spouse_pay: {
      title: 'L’autre revenu provient-il d’un emploi ?',
      info: 'Pour une activité indépendante, choisissez Non et indiquez le bénéfice.',
    },
    id_borne: {
      title: 'L’État paie-t-il l’impôt sur votre salaire ?',
      info: 'PPh 21 DTP en 2026 : textile, habillement, chaussures, cuir, meubles et tourisme, pour un salaire mensuel de 10 millions Rp maximum.',
    },
    se_born_1959: {
      title: 'Êtes-vous né(e) en 1959 ?',
      info: 'Votre activité est alors soumise à la totalité des cotisations en 2026. Choisissez Non si vous avez perçu votre pension publique à taux plein toute l’année.',
    },
    tr_high_income: {
      title: 'Vos revenus totaux dépassent-ils le seuil d’exonération des loyers ?',
      info: '1 500 000 TL avant impôt en 2026, environ 1 917 000 TL en 2027. Les salaires, intérêts et pensions comptent aussi.',
    },
    vn_trade: {
      title: 'Quelle activité exercez-vous ?',
      options: {
        services: 'Services',
        goods: 'Vente de marchandises',
        production: 'Production ou transport',
        digital: 'Contenu numérique, location de biens, commissions d’agence',
        other: 'Autre activité',
      },
    },
    ca_oas: {
      title: 'Pension de la Sécurité de la vieillesse reçue',
      info: 'Case 18 de votre T4A(OAS). Indiquez-la aussi dans les autres revenus. Un revenu net supérieur à 95 323 $ en 2026, ou à 97 801 $ en 2027, en fait rembourser une partie.',
    },
    ie_spouse_65: {
      title: 'Votre conjoint a-t-il 65 ans ou plus ?',
    },
    ie_bereaved: {
      title: 'En quelle année avez-vous perdu votre conjoint ?',
      info: 'Les parents bénéficient d’un crédit d’impôt supplémentaire pendant les cinq années suivantes.',
      options: {
        longer: 'Il y a plus de cinq ans',
        same: 'En {{year}}',
        one: 'L’année précédente',
        two: 'Deux ans avant',
        three: 'Trois ans avant',
        four: 'Quatre ans avant',
        five: 'Cinq ans avant',
      },
    },
    it_bonus_paid: {
      title: 'Votre employeur a-t-il ajouté les primes pour bas salaires ?',
      info: '« Trattamento integrativo » et « somma aggiuntiva » sur votre fiche de paie. Les employés de maison dont l’employeur ne retient pas l’impôt les obtiennent via leur déclaration.',
    },
    ie_welfare: {
      title: 'Pension de l’État ou autres prestations imposables',
      info: 'Montant annuel imposable, mais exonéré d’USC et de PRSI.',
    },
    ie_part_time: {
      title: 'Toutes ces formations sont-elles à temps partiel ?',
    },
  },
  options: {
    single: 'Célibataire',
    married: 'Marié(e)',
    divorced: 'Divorcé(e)',
    widowed: 'Veuf/veuve',
    salary: 'Salaire',
    business: 'Activité ou freelance',
    rental: 'Location',
    investment: 'Dividendes et intérêts',
  },
  counts: {
    child_under: 'Moins de {{age}} ans',
    child_between: 'De {{from}} à {{to}} ans',
    child_disabled: 'En situation de handicap',
    hk_children_older: 'Enfants plus âgés',
    hk_children_young: 'Nés cette année fiscale ou la précédente',
    hk_parents60_home: 'Parents de 60 ans ou plus vivant avec vous',
    hk_parents60: 'Parents de 60 ans ou plus vivant ailleurs',
    hk_parents55_home: 'Parents de 55 à 59 ans vivant avec vous',
    hk_parents55: 'Parents de 55 à 59 ans vivant ailleurs',
    hk_siblings: 'Frères et sœurs célibataires',
    hk_care_homes: 'Parents dont vous payez la maison de retraite',
    hk_disabled_dependants: 'Dont personnes handicapées',
    hk_insured: 'Personnes assurées',
    dependants: 'Personnes à charge',
    kr_children_older: 'Nés en 2016 ou avant',
    kr_children_younger: 'Nés à partir de 2017',
    kr_newborns: 'Nés ou adoptés cette année fiscale',
    kr_parents: 'Parents, frères ou sœurs de 60 ans ou plus',
    kr_seniors: 'Dont personnes de 70 ans ou plus, vous compris',
    kr_disabled: 'Dont personnes handicapées ou gravement malades, vous compris',
    kr_university: 'Proches à l’université, quels que soient leurs revenus',
    th_children_first: 'Enfants',
    th_children_later: 'À partir du 2e enfant, né en 2018 ou après',
    th_parents: 'Parents',
    th_disabled_people: 'Personnes handicapées à votre charge',
    jp_elders: '70 ans ou plus',
    jp_elders_home: 'Parents de 70 ans ou plus vivant avec vous',
    jp_disabled: 'Handicap',
    jp_severe: 'Handicap lourd',
    jp_severe_home: 'Handicap lourd, proche vivant avec vous',
    tw_preschool: 'Vos enfants de 6 ans ou moins',
    tw_minors: 'Vos enfants de 7 à 17 ans',
    tw_students: 'Enfants à l’université',
    tw_others: 'Parents et autres personnes à charge',
    tw_over70: 'Parmi vos parents et grands-parents, ceux de 70 ans ou plus',
    tw_disabled: 'Dont titulaires d’une carte de handicap, vous compris',
    tw_in_care: 'Dont personnes nécessitant des soins de longue durée, vous compris',
    gb_children: 'Enfants',
    ie_courses: 'Formations supérieures dont vous payez les frais',
    ie_incapacitated: 'Enfants en incapacité permanente',
    ie_relatives: 'Proches à votre charge',
    ie_insured_children: 'Enfants couverts par une assurance santé que paie votre employeur',
    ie_blind: 'Cécité chez vous ou votre conjoint',
    us_in_care: 'Enfants de moins de 13 ans ou handicapés en garde de jour',
    us_dependents: 'Autres personnes à charge',
    us_students: 'Étudiants dans leurs quatre premières années d’études supérieures',
    us_blind: 'Cécité chez vous ou votre conjoint',
    au_children: 'Enfants à charge',
    au_uncovered: 'Mois sans assurance hospitalisation privée',
    ca_disabled_children: 'Dont bénéficiaires du crédit d’impôt pour personnes handicapées',
    de_children: 'Enfants ouvrant droit aux allocations familiales',
    de_under_14: 'Dont enfants de moins de 14 ans',
    de_students: 'Enfants majeurs en formation vivant hors du foyer',
    de_relatives: 'Proches dans le besoin que vous aidez financièrement',
    fr_children: 'Enfants vivant avec vous',
    fr_shared: 'Enfants en résidence alternée',
    fr_under_6: 'Dont enfants de moins de 6 ans au 1er janvier',
    fr_disabled: 'Titulaires d’une carte d’invalidité dans le foyer, vous compris',
    fr_elders: 'Vous ou votre conjoint, de plus de 65 ans ou invalide',
    fr_adults: 'Enfants majeurs à votre charge non rattachés au foyer fiscal',
    es_children: 'Enfants',
    es_under_3: 'Dont enfants de moins de 3 ans',
    es_parents_65: 'Parents de 65 à 74 ans',
    es_parents_75: 'Parents de 75 ans ou plus',
    es_disabled_children: 'Enfants, 33 % à 64 %',
    es_severe_children: 'Enfants, 65 % ou plus',
    es_disabled_parents: 'Parents, 33 % à 64 %',
    es_severe_parents: 'Parents, 65 % ou plus',
    it_parents: 'Parents ou grands-parents vivant avec vous',
    pt_shared: 'Parmi eux, les enfants qui vivent la moitié du temps chez l’autre parent',
    pt_parents: 'Parents ou grands-parents vivant avec vous',
    pt_disabled_family: 'Dont personnes ayant un handicap d’au moins 60 %',
    pl_children: 'Enfants',
    no_special: '12 ans ou plus, avec besoin de soins particuliers',
    dk_supported: 'Enfants vivant ailleurs pour qui vous versez une pension',
    ua_insured:
      'Votre conjoint, vos parents ou vos enfants dont vous payez l’assurance vie ou la retraite',
    br_pupils:
      'Vous et les personnes à charge dont vous payez les frais de scolarité, y compris par décision de justice',
    mx_kindergarten: 'Preescolar',
    mx_primary: 'Primaria',
    mx_secondary: 'Secundaria',
    mx_technical: 'Profesional técnico',
    mx_high: 'Bachillerato',
    mx_relatives:
      'Un conjoint, des parents, grands-parents, enfants ou petits-enfants à faibles revenus',
    cn_whole: 'Déduction intégrale pour moi',
    cn_shared: 'Partage à parts égales',
    cn_siblings: 'Frères et sœurs',
    cn_months_home: 'Sans le loyer ni le prêt',
    cn_months_study: 'Sans le cursus diplômant',
    cn_months_child: 'Avant la naissance d’un enfant',
    cn_months_elder: 'Avant les 60 ans de votre parent',
    ca_infirm:
      'Proches adultes à faible revenu qui dépendent de vous à cause d’une maladie ou d’un handicap',
  },
  groups: {
    kr_retirement: {
      title: 'Épargne retraite et IRP',
      allowed: 'Vos versements sur un compte d’épargne retraite ou un IRP',
      not_allowed: 'Part de votre employeur\nCompte de votre conjoint',
    },
    th_retirement: {
      title: 'Épargne retraite',
      allowed:
        'Fonds de prévoyance, GPF, RMF et National Savings Fund\nLe plafond restant s’applique à l’assurance rente',
      not_allowed: 'Cotisations de votre employeur\nThai ESG, qui a son propre plafond',
    },
    th_life: {
      title: 'Assurances vie et santé',
      allowed: 'Votre assurance vie et votre assurance santé dans la limite du même plafond',
      not_allowed: 'Contrats couvrant vos enfants\nFactures médicales',
    },
    mx_general: {
      title: 'Plafond général',
      allowed:
        'Plafond commun aux frais médicaux, lunettes, assurance santé, intérêts hypothécaires, transport scolaire, obsèques et dons',
      not_allowed:
        'Frais de scolarité, épargne retraite et frais liés à un handicap, qui ont leurs propres plafonds',
    },
    tr_schooling: {
      title: 'Éducation et santé',
      allowed: 'Plafond commun fixé à un dixième des revenus déclarés',
      not_allowed: 'Primes d’assurance, qui ont leur propre plafond',
    },
  },
  lines: {
    hk_basic: {
      title: 'Abattement de base',
      allowed: 'Toute personne imposée sur un salaire à Hong Kong',
    },
    hk_married: {
      title: 'Abattement pour couple marié',
      allowed: 'Conjoint sans salaire\nCouples imposés ensemble',
    },
    hk_child: {
      title: 'Abattement pour enfant',
      allowed:
        'Enfants célibataires de moins de 18 ans\nJusqu’à 24 ans en cas d’études à temps plein\nMontant doublé les deux premières années fiscales',
    },
    hk_single_parent: {
      title: 'Abattement pour parent isolé',
      allowed: 'Vous assumez seul(e) ou principalement la charge d’un enfant que vous déclarez',
    },
    hk_parent: {
      title: 'Parents et grands-parents',
      allowed: 'Résidents de Hong Kong de 55 ans ou plus\nMontant doublé s’ils vivent avec vous',
    },
    hk_sibling: {
      title: 'Frères et sœurs',
      allowed:
        'Célibataires et principalement à votre charge, selon les mêmes conditions d’âge que les enfants',
    },
    hk_disabled: {
      title: 'Abattement personnel pour handicap',
      allowed: 'Toute personne ayant droit à la Disability Allowance',
    },
    hk_disabled_dependant: {
      title: 'Personnes handicapées à charge',
      allowed: 'Proches que vous déclarez et qui ont droit à la Disability Allowance',
    },
    hk_education: {
      title: 'Formation personnelle',
      allowed:
        'Frais de formation liée au travail auprès d’un organisme reconnu\nFrais d’examen pour une qualification professionnelle',
      not_allowed:
        'Cours de loisirs et cours particuliers\nFrais remboursés par votre employeur ou un fonds',
    },
    hk_rent: {
      title: 'Loyer',
      allowed:
        'Loyer de votre résidence principale avec bail timbré\nFrais de gestion inclus dans le loyer',
      not_allowed: 'Logement social\nBailleur membre de votre famille ou société vous appartenant',
    },
    hk_home_loan: {
      title: 'Intérêts du prêt immobilier',
      allowed:
        'Votre part des intérêts sur le logement que vous habitez\nPendant 20 années fiscales au total',
      not_allowed: 'Remboursement du capital emprunté\nIntérêts antérieurs à votre emménagement',
    },
    hk_mpf: {
      title: 'Cotisations MPF',
      allowed: 'Votre cotisation obligatoire de 5 %\nCotisations ORSO dans la même limite',
      not_allowed: 'Part de 5 % de votre employeur\nCotisations volontaires ordinaires',
    },
    hk_vhis: {
      title: 'Assurance santé volontaire (VHIS)',
      allowed:
        'Primes d’un contrat VHIS certifié\nContrats pour votre conjoint, vos enfants, parents, frères ou sœurs',
      not_allowed:
        'Couverture santé hors contrat VHIS certifié\nPart du contrat correspondant à l’assurance vie',
    },
    hk_annuity: {
      title: 'Rente et versements libres MPF',
      allowed: 'Versements sur votre propre compte TVC\nPrimes d’une rente différée certifiée',
      not_allowed: 'Cotisations volontaires ordinaires au MPF\nRentes non certifiées',
    },
    hk_care_home: {
      title: 'Maison de retraite des parents',
      allowed: 'Hébergement, repas et soins infirmiers en établissement agréé à Hong Kong',
      not_allowed:
        'Frais médicaux facturés par l’établissement\nParent pour lequel vous demandez aussi l’abattement',
    },
    hk_fertility: {
      title: 'Traitement de l’infertilité',
      allowed:
        'FIV, examens et médicaments associés dans un centre agréé à Hong Kong, avec son attestation signée',
      not_allowed: 'Traitement hors de Hong Kong\nCongélation d’ovocytes sans motif médical',
    },
    hk_work_costs: {
      title: 'Frais professionnels',
      allowed:
        'Cotisation à un seul organisme professionnel exigée pour votre emploi\nBlanchissage d’un uniforme obligatoire',
      not_allowed: 'Trajets domicile-travail\nFrais remboursés par votre employeur',
    },
    hk_let_interest: {
      title: 'Intérêts du prêt du logement loué',
      allowed: 'Intérêts du prêt ayant financé l’achat du logement que vous louez',
      not_allowed:
        'Mois où le logement était vide ou occupé par vous\nRemboursement du capital emprunté',
    },
    hk_rental_expense: {
      title: 'Taxes locales et loyers impayés',
      allowed: 'Taxes locales payées en tant que propriétaire\nLoyers devenus irrécouvrables',
      not_allowed:
        'Réparations et frais de gestion, déjà couverts par une déduction d’un cinquième du loyer',
    },
    hk_donations: {
      title: 'Dons',
      allowed:
        'Dons d’argent aux associations figurant sur la liste de l’IRD ou à l’État à des fins caritatives',
      not_allowed:
        'Billets de tombola, de spectacle ou de kermesse\nDons totalisant moins de 100 HK$ sur l’année',
    },
    vn_self: {
      title: 'Déduction personnelle',
      allowed: 'Tout résident salarié, pour l’année entière',
    },
    vn_dependants: {
      title: 'Personnes à charge',
      allowed: 'Chaque personne à charge enregistrée, pour l’année entière',
    },
    vn_insurance: {
      title: 'Assurances obligatoires',
      allowed: 'Cotisations d’assurance sociale, maladie et chômage retenues sur votre salaire',
      not_allowed: 'Part de votre employeur',
    },
    vn_medical: {
      title: 'Frais médicaux',
      allowed:
        'Soins au Vietnam figurant sur la liste de l’assurance maladie, pour vous ou une personne à charge\nFacture et relevé des frais de l’hôpital',
      not_allowed:
        'Soins hors de cette liste ou à l’étranger\nPart payée par l’assurance ou votre employeur\nRégularisation par votre employeur',
    },
    vn_tuition: {
      title: 'Frais de scolarité',
      allowed:
        'Frais de la maternelle à l’université ou de formation professionnelle\nPour vous ou une personne à charge, sur facture',
      not_allowed:
        'Établissements à l’étranger et frais autres que les droits de scolarité\nRégularisation par votre employeur',
    },
    vn_pension_life: {
      title: 'Retraite et assurance vie',
      allowed:
        'Contrats de retraite volontaire et primes d’assurance vie\nLes versements de votre employeur pour votre compte entrent dans le plafond',
      not_allowed: 'Couverture santé et produits d’épargne',
    },
    vn_voluntary_insurance: {
      title: 'Assurance publique volontaire',
      allowed:
        'Assurance sociale ou maladie volontaire souscrite par vous-même\nAssurance responsabilité civile exigée par votre profession',
      not_allowed: 'Assurance santé privée\nPart payée par l’État',
    },
    vn_charity: {
      title: 'Dons',
      allowed:
        'Fonds caritatifs et fonds d’aide aux études reconnus par l’État\nFoyers pour enfants, personnes handicapées ou âgées',
      not_allowed: 'Argent donné directement à un particulier',
    },
    vn_hardship: {
      title: 'Sinistre et maladie grave',
      allowed:
        'Réparations après un incendie, une inondation ou un accident\nTraitement d’une maladie grave figurant sur la liste, après accord du fisc',
      not_allowed: 'Frais déjà déclarés comme frais médicaux\nPart couverte par l’assurance',
    },
    kr_employment: {
      title: 'Déduction sur les salaires',
      allowed: 'Tous les salariés, selon un barème lié au salaire',
    },
    kr_people: {
      title: 'Vous et votre famille',
      allowed:
        'Vous-même, ainsi que votre conjoint, vos parents et enfants à faibles revenus\nMajoration dès 70 ans, en cas de handicap ou pour un parent isolé',
    },
    kr_family_credit: {
      title: 'Enfants et mariage',
      allowed:
        'Enfants nés en 2016 ou avant\nNaissance, adoption ou mariage dans l’année, dans les cas prévus par la loi',
    },
    kr_pension: {
      title: 'Retraite nationale',
      allowed: 'Votre part, indiquée sur votre attestation de salaire',
      not_allowed: 'Part de votre employeur',
    },
    kr_social: {
      title: 'Assurances maladie et emploi',
      allowed: 'Votre part des cotisations d’assurance maladie, dépendance et emploi',
      not_allowed: 'Part de votre employeur',
    },
    kr_credit_card: {
      title: 'Carte de crédit',
      allowed:
        'Dépenses courantes dépassant le quart de votre salaire\nCartes de votre conjoint, de vos parents et de vos enfants s’ils ont de faibles revenus\nÀ partir de 2027, aussi les trajets en bus et en train',
      not_allowed:
        'Eau, gaz, électricité, impôts et voitures neuves\nFrais de scolarité, dépenses à l’étranger ou carte d’un frère ou d’une sœur',
    },
    kr_debit_card: {
      title: 'Carte de débit et reçus en espèces',
      allowed:
        'Paiements par carte de débit et paiements en espèces avec reçu (현금영수증)\nÀ partir de 2027, aussi les trajets en bus et en train',
      not_allowed:
        'Eau, gaz, électricité, impôts et voitures neuves\nMontants déjà comptés comme loyer ou assurance',
    },
    kr_culture: {
      title: 'Culture et sport',
      allowed: 'Livres, films, spectacles et musées\nEntrées en salle de sport et à la piscine',
      not_allowed:
        'Cours et entraînement individuel\nLivres achetés avec une carte déjà prise en compte ci-dessus\nTaux majoré en 2026 pour les salaires dépassant 70 millions ₩',
    },
    kr_market: {
      title: 'Marchés traditionnels',
      allowed: 'Achats sur un marché traditionnel enregistré',
      not_allowed: 'Supermarchés et boutiques en ligne',
    },
    kr_transport: {
      title: 'Transports en commun',
      allowed: 'Bus, métro et trains',
      not_allowed: 'Taxis et vols',
    },
    kr_housing_savings: {
      title: 'Épargne pour l’achat d’un logement',
      allowed: 'Versements sur un compte 주택청약종합저축',
      not_allowed:
        'Compte clôturé avant terme\nFoyer propriétaire d’un logement ou salaire dépassant 70 millions ₩',
    },
    kr_jeonse: {
      title: 'Prêt Jeonse',
      allowed: 'Capital et intérêts remboursés sur un prêt pour votre dépôt de garantie',
      not_allowed: 'Prêt souscrit plus de trois mois après l’emménagement',
    },
    kr_mortgage: {
      title: 'Intérêts hypothécaires',
      allowed: 'Intérêts de votre propre prêt pour votre unique logement',
      not_allowed:
        'Remboursement du capital emprunté\nRésidence secondaire ou logement dépassant le prix plafond\nÀ partir de 2027, nouveau prêt pour un logement que vous n’habitez pas',
    },
    kr_rent: {
      title: 'Loyer mensuel',
      allowed:
        'Loyer d’un appartement, officetel ou goshiwon où vous êtes domicilié(e)\nVirements et bail comme justificatifs\nÀ partir de 2027, les jeunes salariés obtiennent 17 %, non compté ici',
      not_allowed:
        'Dépôt de garantie\nSalaire dépassant 80 millions ₩ ou revenus totaux dépassant 70 millions ₩\nLogement de plus de 85 m² dont le prix officiel dépasse 400 millions ₩\nLoyer compté comme dépense par carte',
    },
    kr_umbrella: {
      title: 'Yellow Umbrella',
      allowed: 'Versements des indépendants à 노란우산',
      not_allowed: 'Versements pour une autre personne',
    },
    kr_growth_fund: {
      title: 'Fonds national de croissance',
      allowed: 'Versements sur le compte 국민성장펀드 depuis mai 2026',
      not_allowed:
        'Sommes retirées dans les trois ans\nPersonnes ayant perçu plus de 20 millions ₩ d’intérêts et de dividendes pendant l’une des trois dernières années',
    },
    kr_medical_self: {
      title: 'Soins : vous, 65 ans et +, petits',
      allowed:
        'Hôpital et médicaments pour vous, toute personne de 65 ans ou plus, les enfants de moins de 6 ans au 1er janvier, ou un proche handicapé\nLunettes et centre de soins postnatals, dans leurs limites',
      not_allowed:
        'Remboursements de l’assurance\nChirurgie esthétique et compléments alimentaires',
    },
    kr_medical_family: {
      title: 'Soins du reste de la famille',
      allowed:
        'Hôpital et médicaments pour votre conjoint, vos enfants et les autres personnes à votre charge',
      not_allowed:
        'Remboursements de l’assurance\nChirurgie esthétique et compléments alimentaires',
    },
    kr_fertility: {
      title: 'Traitement de l’infertilité',
      allowed: 'Soins et médicaments prescrits contre l’infertilité',
      not_allowed: 'Frais pris en charge par un programme public',
    },
    kr_education_self: {
      title: 'Vos études',
      allowed:
        'Université, études supérieures après la licence et formations professionnelles reconnues\nRemboursements de votre propre prêt étudiant',
      not_allowed: 'Cours de langue et de loisirs\nPart payée par votre employeur',
    },
    kr_education_school: {
      title: 'École et maternelle',
      allowed:
        'Frais de scolarité, repas et uniformes, dans la limite du plafond par enfant\nMaternelle et cours d’art ou de sport pour les plus jeunes',
      not_allowed: 'Cours privés de soutien scolaire',
    },
    kr_education_university: {
      title: 'Frais universitaires de la famille',
      allowed:
        'Frais de scolarité d’un enfant, du conjoint, d’un frère ou d’une sœur, quels que soient leurs revenus',
      not_allowed:
        'Études après la licence des membres de votre famille\nPart couverte par une bourse ou par le prêt de l’étudiant lui-même',
    },
    kr_insurance: {
      title: 'Assurances',
      allowed: 'Assurance vie, accidents et automobile pour vous ou une personne à charge',
      not_allowed:
        'Contrats d’épargne\nContrats couvrant une personne qui n’est pas à votre charge',
    },
    kr_pension_savings: {
      title: 'Épargne retraite',
      allowed: 'Vos versements sur un compte 연금저축',
      not_allowed: 'Compte de votre conjoint',
    },
    kr_irp: {
      title: 'Compte retraite (IRP)',
      allowed:
        'Vos propres versements sur un IRP ou un plan DC\nÀ partir de 2027, les jeunes salariés obtiennent 15 %, non compté ici',
      not_allowed: 'Part de votre employeur',
    },
    kr_donations: {
      title: 'Dons',
      allowed: 'Dons aux associations caritatives enregistrées et cotisations syndicales',
      not_allowed: 'Associations de clan et réunions d’anciens élèves',
    },
    kr_hometown: {
      title: 'Don à une commune',
      allowed:
        'Don personnel à une commune autre que celle où vous habitez\nÀ partir de 2027, les dons à certaines régions rapportent davantage, non compté ici',
      not_allowed: 'Don au nom d’une autre personne',
    },
    kr_political: {
      title: 'Don politique',
      allowed: 'Don personnel à un parti ou à son fonds de soutien',
      not_allowed: 'Don d’une entreprise',
    },
    th_expenses: {
      title: 'Frais professionnels',
      allowed:
        'Salaires et honoraires en freelance, à hauteur de la moitié dans la limite du plafond',
    },
    th_senior: {
      title: '65 ans ou plus, ou handicap',
      allowed: 'Déduction appliquée en premier à vos revenus',
    },
    th_self: {
      title: 'Abattement personnel',
      allowed: 'Toute personne déposant une déclaration',
    },
    th_spouse: {
      title: 'Conjoint',
      allowed: 'Conjoint légal sans revenus ou figurant sur une déclaration commune',
    },
    th_children: {
      title: 'Enfants',
      allowed: 'Majoration à partir du deuxième enfant s’il est né en 2018 ou après',
    },
    th_parents: {
      title: 'Parents',
      allowed: '60 ans ou plus et faibles revenus, une seule fois par parent',
    },
    th_disabled: {
      title: 'Personnes handicapées à charge',
      allowed: 'Personnes dont la carte de handicap vous désigne comme aidant',
    },
    th_social: {
      title: 'Sécurité sociale',
      allowed: 'Vos cotisations au titre des articles 33, 39 ou 40',
      not_allowed: 'Part de votre employeur',
    },
    th_provident_fund: {
      title: 'Fonds de prévoyance',
      allowed: 'Vos versements à un fonds de prévoyance ou à un fonds pour enseignants du privé',
      not_allowed: 'Cotisations de votre employeur',
    },
    th_life: {
      title: 'Assurance vie',
      allowed: 'Contrats thaïlandais d’au moins dix ans',
      not_allowed:
        'Garanties complémentaires\nContrats reversant chaque année plus d’un cinquième de la prime',
    },
    th_health: {
      title: 'Assurance santé',
      allowed: 'Votre propre contrat d’assurance santé',
      not_allowed: 'Factures médicales\nContrat d’un conjoint ou d’un enfant',
    },
    th_parents_health: {
      title: 'Assurance santé des parents',
      allowed:
        'Contrats santé de parents à faibles revenus\nUn plafond pour tous les parents, à partager avec les frères et sœurs qui contribuent',
      not_allowed: 'Parents de votre conjoint si celui-ci a des revenus',
    },
    th_rmf: {
      title: 'RMF',
      allowed: 'Parts achetées cette année, conservées cinq ans et jusqu’à vos 55 ans',
      not_allowed: 'Parts transférées d’un fonds de prévoyance',
    },
    th_annuity: {
      title: 'Assurance rente',
      allowed:
        'Contrats de rente de dix ans ou plus, versée dès 55 ans\nIls utilisent d’abord ce qui reste du plafond de l’assurance vie',
      not_allowed: 'Assurance vie ordinaire',
    },
    th_nsf: {
      title: 'National Savings Fund',
      allowed: 'Vos propres versements à กอช.',
      not_allowed: 'Cotisations de l’État',
    },
    th_thai_esg: {
      title: 'Thai ESG',
      allowed:
        'Parts achetées au plus tard le 31 décembre et conservées pendant le nombre d’années requis',
      not_allowed: 'SSF et fonds ordinaires',
    },
    th_mortgage: {
      title: 'Intérêts du prêt immobilier',
      allowed:
        'Intérêts d’un prêt garanti par le logement que vous habitez\nPartage à parts égales entre coemprunteurs',
      not_allowed: 'Remboursement du capital emprunté',
    },
    th_maternity: {
      title: 'Suivi prénatal et accouchement',
      allowed: 'Examens, médicaments et accouchement, avec reçus',
      not_allowed: 'Part payée par la sécurité sociale ou l’assurance',
    },
    th_solar: {
      title: 'Panneaux solaires en toiture',
      allowed:
        'Une installation de 10 kW maximum à domicile, raccordée au réseau, avec facture e-Tax',
      not_allowed: 'Installations hors réseau\nFactures papier',
    },
    th_flood_home: {
      title: 'Inondation : travaux du logement',
      allowed:
        'Réparations et matériaux après une inondation survenue à partir du 15 mai dans une zone déclarée sinistrée',
      not_allowed: 'Meubles et appareils non fixés\nDégâts hors zone déclarée',
    },
    th_flood_car: {
      title: 'Inondation : réparation du véhicule',
      allowed:
        'Réparation d’une voiture ou d’une moto après une inondation survenue à partir du 15 mai dans une zone déclarée sinistrée',
      not_allowed: 'Dégâts hors zone déclarée',
    },
    th_new_home: {
      title: 'Construction d’une maison neuve',
      allowed:
        'Sommes versées du 9 avril 2024 au 31 décembre 2025 à un constructeur assujetti à la TVA, l’année d’achèvement de la maison\nSeuls les millions entiers comptent',
      not_allowed:
        'Tout versement depuis janvier 2026\nTravaux commencés hors de ces dates et rénovation',
    },
    th_art: {
      title: 'Art thaïlandais',
      allowed:
        'Œuvres d’art visuel d’artistes nationaux, lauréats du prix Silpathorn ou enregistrés, avec facture fiscale',
      not_allowed: 'Œuvres d’autres artistes et souvenirs',
    },
    th_political: {
      title: 'Don à un parti politique',
      allowed:
        'Dons de citoyens thaïlandais à un parti enregistré\nÀ partir de 2027, uniquement via e-Donation',
      not_allowed: 'Dons d’une entreprise',
    },
    th_donations_double: {
      title: 'Dons déductibles au double',
      allowed:
        'Écoles, universités, hôpitaux publics, organismes sportifs et fondations figurant sur la liste\nUniquement via e-Donation',
      not_allowed: 'Don déjà compté ci-dessous',
    },
    th_donations: {
      title: 'Autres dons',
      allowed: 'Temples, fondations et associations caritatives via e-Donation',
      not_allowed:
        'Reçus papier de ces organismes depuis janvier 2026\nDons de votre conjoint s’il n’a pas de revenus',
    },
    jp_employment: {
      title: 'Déduction sur les salaires',
      allowed: 'Tous les salariés, selon un barème',
    },
    jp_basic: {
      title: 'Déduction de base',
      allowed: 'Pour tous, dégressive selon les revenus',
    },
    jp_spouse: {
      title: 'Conjoint',
      allowed:
        'Conjoint légal à faible salaire si vos propres revenus ne dépassent pas 10 millions ¥',
    },
    jp_relatives: {
      title: 'Personnes à charge',
      allowed:
        'Proches de 16 ans ou plus à faibles revenus\nMajoration de 19 à 22 ans et à partir de 70 ans',
    },
    jp_disability: {
      title: 'Handicap',
      allowed:
        'Vous, ou un conjoint ou un proche à charge gagnant jusqu’à 1,36 million ¥\nCertificat de handicap ou, à partir de 65 ans, reconnaissance par la commune',
    },
    jp_alone: {
      title: 'Parent isolé ou veuve',
      allowed: 'Parent élevant seul un enfant ou veuve, avec des revenus de 5 millions ¥ maximum',
    },
    jp_working_student: {
      title: 'Étudiant salarié',
      allowed: 'Étudiants ayant de faibles revenus personnels',
    },
    jp_social: {
      title: 'Assurances sociales',
      allowed:
        'Cotisations de retraite, maladie, dépendance et emploi que vous avez payées\nCelles de votre famille aussi si vous les avez payées',
      not_allowed: 'Cotisations retenues sur la pension d’un proche',
    },
    jp_ideco: {
      title: 'iDeCo',
      allowed: 'Vos propres versements débités pendant l’année civile',
      not_allowed:
        'Versements à l’iDeCo d’un conjoint\nCotisations de votre employeur, qui réduisent aussi votre propre plafond',
    },
    jp_mutual_aid: {
      title: 'Entraide des petites entreprises',
      allowed: 'Vos propres versements à 小規模企業共済',
      not_allowed: 'Versements pour une autre personne',
    },
    jp_life: {
      title: 'Assurance vie',
      allowed:
        'Primes figurant sur l’attestation de l’assureur pour les contrats souscrits depuis 2012',
      not_allowed: 'Participations aux bénéfices reçues\nContrats d’épargne de moins de cinq ans',
    },
    jp_life_medical: {
      title: 'Assurance santé et dépendance',
      allowed: 'Contrats hospitalisation, cancer et dépendance souscrits depuis 2012',
      not_allowed: 'Assurance maladie publique, à indiquer plus haut',
    },
    jp_life_pension: {
      title: 'Assurance retraite privée',
      allowed: 'Contrats avec clause de rente (税制適格特約)',
      not_allowed: 'Rentes variables sans cette clause',
    },
    jp_earthquake: {
      title: 'Assurance séisme',
      allowed: 'Couverture du logement où vous vivez et de vos biens personnels',
      not_allowed: 'Part de l’assurance incendie',
    },
    jp_medical: {
      title: 'Frais médicaux',
      allowed:
        'Soins, médicaments prescrits et soins dentaires pour la famille vivant avec vous\nTrain ou bus pour aller à l’hôpital',
      not_allowed: 'Bilans de santé et vitamines\nEssence et stationnement',
    },
    jp_self_medication: {
      title: 'Automédication',
      allowed: 'Médicaments achetés en pharmacie portant la mention prévue par ce dispositif',
      not_allowed:
        'Cumul avec les frais médicaux, une seule déduction étant possible\nAnnée sans bilan de santé ni vaccination',
    },
    jp_casualty: {
      title: 'Sinistre et vol',
      allowed: 'Pertes dues à un sinistre ou à un vol, après indemnisation de l’assurance',
      not_allowed: 'Fraude\nRésidences de vacances et objets de valeur',
    },
    jp_donations: {
      title: 'Furusato et autres dons',
      allowed:
        'Furusato nozei et dons à des organismes agréés\nL’essentiel du furusato nozei se déduit de l’impôt de résidence de l’année suivante, non affiché ici',
      not_allowed:
        'Dons via le guichet unique si vous ne déposez pas de déclaration\nVersements pour obtenir une admission dans une école',
    },
    jp_npo: {
      title: 'Dons aux OBNL certifiés',
      allowed:
        'OBNL certifiés et organismes d’intérêt général si le crédit d’impôt est plus avantageux que la déduction',
      not_allowed: 'Dons Furusato\nDon déjà compté ci-dessus',
    },
    jp_home_loan: {
      title: 'Crédit d’impôt sur prêt immobilier',
      allowed:
        'Capital restant dû en fin d’année selon l’attestation du prêteur\nLe solde du crédit d’impôt se déduit de l’impôt de résidence, non affiché ici',
      not_allowed:
        'Prêts familiaux ou de moins de dix ans\nAnnée où vous n’habitez pas le logement',
    },
    tw_interest: {
      title: 'Intérêts bancaires',
      allowed: 'Intérêts des dépôts bancaires avant impôt',
      not_allowed:
        'Intérêts du livret postal\nIntérêts des obligations et des bons, imposés à la source',
    },
    tw_dividends: {
      title: 'Dividendes',
      allowed: 'Dividendes de sociétés taïwanaises avant impôt',
      not_allowed: 'Dividendes de l’étranger',
    },
    tw_exemption: {
      title: 'Exonérations',
      allowed:
        'Vous, votre conjoint et chaque personne à charge\nMajoration dès 70 ans et pour vos propres enfants mineurs',
    },
    tw_standard: {
      title: 'Déduction forfaitaire',
      allowed: 'Toute personne dont les frais détaillés ne dépassent pas le forfait',
    },
    tw_salary: {
      title: 'Déduction sur les salaires',
      allowed: 'Chaque personne percevant un salaire',
    },
    tw_savings: {
      title: 'Déduction pour épargne',
      allowed: 'Intérêts des dépôts bancaires du foyer',
    },
    tw_disability: {
      title: 'Handicap',
      allowed: 'Tout membre du foyer titulaire d’une carte de handicap',
    },
    tw_preschool: {
      title: 'Enfants d’âge préscolaire',
      allowed: 'Vos propres enfants de 6 ans ou moins, avec majoration à partir du deuxième',
    },
    tw_care: {
      title: 'Soins de longue durée',
      allowed:
        'Niveau de dépendance de 2 à 8 avec recours aux services, 90 jours en établissement de soins ou droit à un aidant étranger\nTant qu’aucune part des revenus n’est imposée à 20 %, ni les dividendes à 28 %',
    },
    tw_living: {
      title: 'Frais de subsistance non couverts',
      allowed: 'Part des frais de subsistance de base non couverte par vos autres déductions',
    },
    tw_rent: {
      title: 'Loyer',
      allowed:
        'Loyer de votre logement ou de celui d’un enfant étudiant\nChambre en résidence étudiante',
      not_allowed:
        'Part couverte par une aide au loyer\nUn logement à usage professionnel, ou à l’étranger',
    },
    tw_tuition: {
      title: 'Frais universitaires',
      allowed: 'Frais de scolarité d’un enfant dans l’enseignement supérieur, même à l’étranger',
      not_allowed:
        'Vos frais ou ceux de votre conjoint\nL’université ouverte et les trois premières années d’une école supérieure de cinq ans\nCe que l’État en a payé',
    },
    tw_social: {
      title: 'Assurances maladie et sociales',
      allowed:
        'Assurance maladie nationale, assurance des travailleurs et retraite nationale pour vous, votre conjoint, vos parents et vos enfants',
      not_allowed: 'Part de votre employeur',
    },
    tw_insurance: {
      title: 'Assurances vie et santé',
      allowed: 'Contrats vie, santé et accidents, dans la limite du plafond par assuré',
      not_allowed: 'Assurances auto et habitation\nContrats couvrant les frères et sœurs',
    },
    tw_medical: {
      title: 'Soins médicaux et accouchement',
      allowed:
        'Hôpitaux et cliniques publics ou conventionnés par l’assurance maladie, pour tout membre du foyer',
      not_allowed: 'Part payée par l’assurance\nSoins esthétiques et centres postnatals',
    },
    tw_mortgage: {
      title: 'Intérêts du prêt immobilier',
      allowed:
        'Intérêts du prêt bancaire ayant servi à acheter votre logement, où l’un de vous est inscrit, au-delà de votre déduction pour épargne',
      not_allowed: 'Prêts à la rénovation et à la consommation\nLogement mis en location',
    },
    tw_disaster: {
      title: 'Pertes après un sinistre',
      allowed: 'Pertes dues à un typhon, un séisme ou un incendie, avec attestation du fisc',
      not_allowed: 'Part couverte par l’assurance ou les aides aux sinistrés',
    },
    tw_charity: {
      title: 'Dons caritatifs',
      allowed: 'Associations caritatives, fondations et groupes culturels enregistrés',
      not_allowed: 'Dons à un particulier\nGroupes non enregistrés',
    },
    tw_government: {
      title: 'Dons à l’État',
      allowed: 'Organismes publics et forces armées',
      not_allowed: 'Associations caritatives privées',
    },
    tw_political: {
      title: 'Dons politiques',
      allowed: 'Candidats enregistrés, jusqu’à 100 000 NT$ chacun, partis et groupes politiques',
      not_allowed: 'Partis ayant obtenu moins de 1 % des voix au dernier scrutin',
    },
    gb_interest: {
      title: 'Intérêts de l’épargne',
      allowed: 'Intérêts versés par les banques et les sociétés de crédit immobilier',
      not_allowed: 'Intérêts des ISA',
    },
    gb_dividends: {
      title: 'Dividendes',
      allowed: 'Dividendes d’actions et de fonds',
      not_allowed: 'Dividendes dans un ISA ou un plan de retraite',
    },
    gb_personal: {
      title: 'Personal Allowance',
      allowed: 'Pour tous, avec réduction au-delà de 100 000 £ de revenus',
    },
    gb_marriage: {
      title: 'Marriage Allowance',
      allowed:
        'Transfert par un époux ou partenaire civil si vous êtes imposé(e) au taux de base (en Écosse, jusqu’au taux intermédiaire)',
    },
    gb_blind: {
      title: 'Blind Person’s Allowance',
      allowed:
        'Toute personne ayant une déficience visuelle grave officiellement reconnue\nEn Écosse et en Irlande du Nord, toute personne qui ne peut pas exercer un travail exigeant la vue',
    },
    gb_subscriptions: {
      title: 'Cotisations professionnelles',
      allowed: 'Organismes de la liste 3 de HMRC, comme l’ordre infirmier',
      not_allowed: 'Adhésion à vie\nCotisations payées par votre employeur',
    },
    gb_uniform: {
      title: 'Uniforme et outils',
      allowed:
        'Forfait de HMRC pour votre métier ou frais de lavage et de réparation à votre charge',
      not_allowed: 'Vêtements courants, même portés uniquement pour le travail',
    },
    gb_mileage: {
      title: 'Kilométrage professionnel',
      allowed:
        'Barème de HMRC par mile parcouru pour aller chez des clients ou sur d’autres sites, déduction faite des versements de votre employeur',
      not_allowed:
        'Trajets domicile-travail\nCarburant en plus du forfait ou voiture de fonction\nPlein tarif au-delà de 10 000 miles par an, puis tarif réduit à 25 p, ou 35 p dès avril 2027',
    },
    gb_travel: {
      title: 'Déplacements et matériel de travail',
      allowed: 'Trains, hôtels et matériel exclusivement professionnels',
      not_allowed: 'Trajets domicile-travail\nFrais remboursés par votre employeur',
    },
    gb_home_working: {
      title: 'Télétravail',
      allowed: 'Forfait hebdomadaire si vous ne disposez d’aucun bureau au travail',
      not_allowed: 'Télétravail par choix',
    },
    gb_pension: {
      title: 'Cotisations de retraite',
      allowed: 'Versements à un régime de retraite personnel sur votre salaire après impôt',
      not_allowed:
        'Régimes net pay et salary sacrifice, déjà déduits du salaire\nPart de votre employeur\nTotal supérieur à 60 000 £ par an sans plafond inutilisé des trois dernières années',
    },
    gb_pension_gross: {
      title: 'Retraite sans allègement à la source',
      allowed: 'Versements à un régime qui n’ajoute rien de lui-même',
      not_allowed: 'Versements déjà majorés par votre organisme',
    },
    gb_finance: {
      title: 'Intérêts d’emprunt du bailleur',
      allowed: 'Intérêts hypothécaires et frais de prêt des logements mis en location',
      not_allowed: 'Remboursement du capital emprunté',
    },
    gb_eis: {
      title: 'Actions EIS',
      allowed: 'Actions nouvelles avec certificat EIS3',
      not_allowed: 'Actions de votre propre employeur',
    },
    gb_seis: {
      title: 'Actions SEIS',
      allowed: 'Actions nouvelles avec certificat SEIS3',
      not_allowed: 'Actions rachetées à un tiers',
    },
    gb_vct: {
      title: 'Actions VCT',
      allowed: 'Actions nouvelles d’un Venture Capital Trust',
      not_allowed: 'Actions rachetées à un tiers',
    },
    gb_gift_aid: {
      title: 'Dons Gift Aid',
      allowed: 'Dons accompagnés d’une déclaration Gift Aid',
      not_allowed: 'Billets d’événements, tombolas et marchandises',
    },
    gb_shares: {
      title: 'Dons d’actions ou de terrains',
      allowed: 'Actions cotées ou terrains au Royaume-Uni donnés à une association caritative',
      not_allowed: 'Dons à un club sportif',
    },
    ie_dividends: {
      title: 'Dividendes',
      allowed: 'Dividendes irlandais avant la retenue de 25 %, comptée comme impôt déjà payé',
      not_allowed:
        'Dividendes de l’étranger, à inclure dans les autres revenus\nIntérêts des dépôts et fonds irlandais, imposés séparément',
    },
    ie_personal: {
      title: 'Crédit d’impôt personnel',
      allowed: 'Pour tous, montant doublé pour un couple imposé ensemble',
    },
    ie_work_credit: {
      title: 'Crédits salarié et revenu d’activité',
      allowed: 'Chacun de vous percevant un salaire ou des bénéfices',
    },
    ie_widowed: {
      title: 'Crédit d’impôt pour veuvage',
      allowed: 'Personne veuve sans crédit d’impôt pour parent isolé',
    },
    ie_single_parent: {
      title: 'Crédit pour parent isolé',
      allowed: 'Enfant vivant avec vous, avec élargissement de la tranche au taux normal',
    },
    ie_home_carer: {
      title: 'Crédit pour aidant à domicile',
      allowed:
        'Conjoint aidant à domicile si le crédit est plus avantageux que l’élargissement de la tranche',
    },
    ie_incapacitated: {
      title: 'Enfant en incapacité',
      allowed: 'Chaque enfant durablement incapable de subvenir à ses besoins',
    },
    ie_relatives: {
      title: 'Proches à charge',
      allowed: 'Proches à faibles revenus dont vous assurez l’entretien',
    },
    ie_age: {
      title: 'Crédit d’impôt lié à l’âge',
      allowed: 'Vous ou votre conjoint à partir de 65 ans',
    },
    ie_blind: {
      title: 'Crédit d’impôt pour cécité',
      allowed: 'Avec certificat d’un ophtalmologue',
    },
    ie_landlord: {
      title: 'Rental Income Relief',
      allowed: 'Un cinquième de votre bénéfice locatif dans la limite du plafond',
    },
    ie_health: {
      title: 'Frais de santé',
      allowed:
        'Généraliste, spécialiste, hôpital et médicaments prescrits\nCouronnes, dévitalisations et appareils dentaires avec le formulaire Med 2',
      not_allowed:
        'Plombages, détartrages, examens de la vue et lunettes\nRemboursements de l’assurance',
    },
    ie_rent: {
      title: 'Loyer',
      allowed: 'Votre logement ou celui d’un enfant étudiant en période de cours',
      not_allowed:
        'Dépôts de garantie et charges\nLocations avec HAP ou RAS ou dont un proche est propriétaire',
    },
    ie_tuition: {
      title: 'Frais d’études supérieures',
      allowed:
        'Droits de scolarité et contribution étudiante\nSeule la part dépassant un montant annuel compte',
      not_allowed: 'Frais d’inscription et d’examen\nPart couverte par une bourse ou l’employeur',
    },
    ie_mortgage: {
      title: 'Intérêts hypothécaires',
      allowed:
        'Surcroît d’intérêts payé par rapport à 2022 pour votre résidence principale\nCapital restant dû de 80 000 € à 500 000 € fin 2022',
      not_allowed: 'Bien mis en location\nTotalité des intérêts, seule la hausse étant retenue',
    },
    ie_employer_insurance: {
      title: 'Assurance santé d’entreprise',
      allowed: 'Prime payée pour vous et votre famille par votre employeur',
      not_allowed: 'Contrat payé par vous-même, dont le tarif est déjà réduit',
    },
    ie_pension: {
      title: 'Cotisations de retraite',
      allowed: 'Cotisations AVC, PRSA ou RAC que vous avez versées vous-même',
      not_allowed:
        'Sommes déjà prélevées sur votre salaire avant impôt\nCotisations de votre employeur\nMy Future Fund',
    },
    ie_flat_rate: {
      title: 'Frais forfaitaires',
      allowed: 'Forfait prévu par Revenue pour votre métier, par exemple infirmier ou enseignant',
      not_allowed: 'Métiers absents de la liste',
    },
    ie_remote: {
      title: 'Télétravail',
      allowed: 'Électricité, chauffage et internet haut débit pour les jours travaillés à domicile',
      not_allowed: 'Ordinateurs portables et mobilier\nParticipation de votre employeur',
    },
    ie_work_costs: {
      title: 'Autres frais professionnels',
      allowed: 'Inscription obligatoire, outils et uniformes exigés pour votre emploi',
      not_allowed: 'Trajets domicile-travail, cours et cotisations syndicales',
    },
    ie_nursing_home: {
      title: 'Maison de retraite médicalisée',
      allowed: 'Frais que vous payez pour une prise en charge avec soins infirmiers 24 h sur 24',
      not_allowed: 'Part du HSE dans Fair Deal',
    },
    ie_carer: {
      title: 'Emploi d’un auxiliaire de vie',
      allowed: 'Personne que vous employez pour s’occuper d’un proche en incapacité',
      not_allowed: 'Personnel de ménage\nFrais payés par le HSE',
    },
    ie_income_protection: {
      title: 'Assurance perte de revenus',
      allowed: 'Contrats agréés garantissant un revenu de remplacement en cas de maladie',
      not_allowed: 'Primes déjà prélevées sur votre salaire avant impôt',
    },
    ie_maintenance: {
      title: 'Pension alimentaire',
      allowed:
        'Versements à un ancien partenaire en vertu d’une décision de justice ou d’un acte officiel',
      not_allowed: 'Versements pour les enfants\nVersements volontaires',
    },
    us_interest: {
      title: 'Intérêts et dividendes ordinaires',
      allowed: 'Intérêts bancaires et dividendes imposés à votre taux habituel',
      not_allowed: 'Intérêts des obligations municipales',
    },
    us_dividends: {
      title: 'Dividendes qualifiés et gains longs',
      allowed: 'Case 1b de votre 1099-DIV\nPlus-values sur des actifs détenus plus d’un an',
      not_allowed: 'Plus-values sur des actifs détenus un an ou moins',
    },
    us_standard: {
      title: 'Déduction forfaitaire',
      allowed:
        'Toute personne dont les déductions détaillées ne dépassent pas le forfait\nMajoration dès 65 ans ou en cas de cécité',
    },
    us_senior: {
      title: 'Déduction pour seniors',
      allowed: 'Vous ou votre conjoint dès 65 ans, avec réduction pour les revenus élevés',
    },
    us_se_half: {
      title: 'Moitié de l’impôt des indépendants',
      allowed: 'Toute personne payant l’impôt sur le travail indépendant',
    },
    us_qbi: {
      title: 'Déduction sur le revenu d’activité',
      allowed:
        'Un cinquième du bénéfice de votre activité\nDéduction réduite sans salariés au-delà d’environ 200 000 $ de revenus (400 000 $ pour un couple), surtout en droit, santé, conseil ou finance',
    },
    us_children: {
      title: 'Child Tax Credit',
      allowed:
        'Enfants de moins de 17 ans ayant un numéro de Social Security\nMontant réduit pour les autres personnes à charge',
    },
    us_earned_income: {
      title: 'Earned Income Credit',
      allowed:
        'Salaires ou bénéfices modestes, surtout avec enfants\nSans enfant, de 25 à 64 ans\nMontant versé même si vous ne devez aucun impôt',
    },
    us_charity: {
      title: 'Dons',
      allowed:
        'Dons à une association caritative par carte, chèque ou retenue sur salaire\nCertains dons comptent même sans détailler vos déductions',
      not_allowed: 'Dons à des particuliers ou à des campagnes politiques\nBillets de tombola',
    },
    us_goods: {
      title: 'Dons en nature',
      allowed:
        'Vêtements, meubles et autres biens donnés à une association caritative, à leur valeur actuelle\nActions détenues depuis plus d’un an, jusqu’à 30 % de vos revenus',
      not_allowed: 'Temps consacré au bénévolat\nObjets en mauvais état',
    },
    us_mortgage: {
      title: 'Intérêts hypothécaires',
      allowed:
        'Intérêts sur un emprunt de 750 000 $ maximum pour acheter, construire ou améliorer votre logement',
      not_allowed:
        'Remboursement du capital emprunté\nPrêts garantis par le logement utilisés à d’autres fins',
    },
    us_salt: {
      title: 'Impôts locaux et des États',
      allowed: 'Impôt de l’État sur le revenu ou taxe de vente, et impôt foncier',
      not_allowed: 'Impôts fédéraux et taxes sur les salaires\nRedevances pour services rendus',
    },
    us_medical: {
      title: 'Frais médicaux',
      allowed: 'Médecins, dentistes, médicaments prescrits et primes à votre charge',
      not_allowed: 'Chirurgie esthétique\nPrimes prélevées sur votre salaire avant impôt',
    },
    us_ira: {
      title: 'IRA traditionnel',
      allowed: 'Versements pour l’année effectués au plus tard à la date limite de dépôt',
      not_allowed: 'Versements sur un Roth IRA ou un 401(k)',
    },
    us_student_loan: {
      title: 'Intérêts du prêt étudiant',
      allowed: 'Intérêts figurant sur votre 1098-E',
      not_allowed: 'Remboursement du capital emprunté\nPrêts familiaux',
    },
    us_hsa: {
      title: 'Compte d’épargne santé',
      allowed: 'Vos versements personnels',
      not_allowed:
        'Versements de l’employeur ou retenues sur salaire\nMois de couverture par Medicare',
    },
    us_educator: {
      title: 'Frais des enseignants',
      allowed:
        'Fournitures de classe pour enseignants et assistants, de la petite enfance à la 12e année',
      not_allowed: 'Instruction à domicile',
    },
    us_se_health: {
      title: 'Assurance santé des indépendants',
      allowed: 'Primes pour vous et votre famille',
      not_allowed: 'Mois où vous aviez accès à une couverture au travail',
    },
    us_se_pension: {
      title: 'SEP IRA',
      allowed: 'Vos versements sur un SEP IRA pour votre activité',
      not_allowed:
        'Régime Roth\nVersements pour vos salariés, à compter dans les frais de l’activité',
    },
    us_solo_401k: {
      title: 'Solo 401(k)',
      allowed:
        'Vos versements comme patron et comme salarié, sans autre personnel que votre conjoint',
      not_allowed: 'Régime Roth\nPart du plafond annuel déjà utilisée sur le 401(k) d’un emploi',
    },
    us_overtime: {
      title: 'Heures supplémentaires',
      allowed: 'Majoration de 50 % des heures payées à 150 %, case 12 de votre W-2',
      not_allowed:
        'Rémunération des jours fériés\nHeures supplémentaires prévues uniquement par contrat',
    },
    us_tips: {
      title: 'Pourboires',
      allowed: 'Pourboires en espèces ou par carte pour les métiers figurant sur la liste de l’IRS',
      not_allowed:
        'Frais de service automatiques\nPourboires dépassant le bénéfice de votre propre activité',
    },
    us_car_loan: {
      title: 'Intérêts du prêt auto',
      allowed:
        'Voiture neuve assemblée aux États-Unis pour votre usage personnel, avec prêt souscrit à partir de 2025',
      not_allowed: 'Voitures d’occasion ou en location',
    },
    us_child_care: {
      title: 'Garde de personnes à charge',
      allowed:
        'Garderie, nounou ou centre de loisirs sans hébergement pour vous permettre de travailler',
      not_allowed:
        'Séjours avec hébergement et frais de scolarité\nPart payée par un FSA pour frais de garde',
    },
    us_college: {
      title: 'Études supérieures : 4 premières années',
      allowed: 'Droits de scolarité, frais et manuels pour un étudiant inscrit au moins à mi-temps',
      not_allowed:
        'Logement, repas et transport\nUn versement au-delà de votre impôt, pour la plupart des étudiants de moins de 24 ans',
    },
    us_learning: {
      title: 'Autres formations',
      allowed:
        'Frais de scolarité des années suivantes, des études après la licence ou d’une formation professionnelle',
      not_allowed: 'Étudiant pour lequel vous demandez déjà le crédit pour études supérieures',
    },
    us_saver: {
      title: 'Crédit d’impôt pour épargne',
      allowed: 'Versements sur un IRA ou un 401(k) si vos revenus sont modestes',
      not_allowed: 'Étudiants à temps plein et personnes à charge',
    },
    au_standard: {
      title: 'Déduction forfaitaire',
      allowed: 'Tous les salariés, après déduction des frais professionnels déjà déclarés',
    },
    au_low_income: {
      title: 'Réduction pour revenus modestes',
      allowed: 'Revenus modestes, selon le calcul de l’ATO',
    },
    au_worker: {
      title: 'Réduction pour actifs australiens',
      allowed: 'Toute personne imposée sur un salaire ou une activité indépendante',
    },
    au_senior: {
      title: 'Réduction seniors et retraités',
      allowed: 'Âge requis pour l’Age Pension et revenus modestes',
    },
    au_small_business: {
      title: 'Réduction pour petite entreprise',
      allowed: 'Une partie de l’impôt sur le bénéfice de votre activité',
    },
    au_zone: {
      title: 'Réduction par zone',
      allowed:
        'Résidence habituelle en zone isolée\nMajoration par l’ATO pour les personnes à charge',
    },
    au_home: {
      title: 'Télétravail',
      allowed:
        'Le forfait horaire de l’ATO couvre l’énergie, internet, le téléphone et les fournitures de bureau\nRelevé de vos heures et une facture par type de frais',
      not_allowed:
        'Loyer et intérêts hypothécaires\nTéléphone ou internet déduits une seconde fois',
    },
    au_car: {
      title: 'Voiture à usage professionnel',
      allowed:
        'Trajets chez les clients ou entre deux emplois, jusqu’à 5 000 km par voiture\nAu-delà, frais réels avec carnet de bord',
      not_allowed: 'Trajets domicile-travail\nVoiture fournie par votre employeur',
    },
    au_travel: {
      title: 'Déplacements professionnels',
      allowed:
        'Vols, taxis et péages professionnels\nHôtel et repas lors de déplacements avec nuitée',
      not_allowed: 'Trajets domicile-travail\nFrais remboursés par votre employeur',
    },
    au_clothing: {
      title: 'Tenues de travail et entretien',
      allowed:
        'Uniforme avec logo, chaussures de sécurité et vêtements de protection\nLavage de ces articles',
      not_allowed: 'Costumes et pantalons noirs ordinaires',
    },
    au_study: {
      title: 'Formation professionnelle',
      allowed: 'Frais de cours et manuels pour votre emploi actuel',
      not_allowed: 'Montants HECS-HELP et remboursements de prêts\nÉtudes pour changer de métier',
    },
    au_tools: {
      title: 'Outils, téléphone et autres frais',
      allowed:
        'Outils et matériel au prorata de leur usage professionnel\nDéduction étalée sur plusieurs années pour les achats plus coûteux',
      not_allowed: 'Achats payés par votre employeur\nGarde d’enfants et amendes',
    },
    au_union: {
      title: 'Cotisations pro et syndicales',
      allowed:
        'Cotisations syndicales et adhésions professionnelles\nEn plus de la déduction forfaitaire',
      not_allowed: 'Cotisations à des clubs de loisirs',
    },
    au_tax_agent: {
      title: 'Conseiller fiscal',
      allowed: 'Honoraires d’un conseiller agréé\nLogiciel fiscal',
      not_allowed: 'Pénalités et intérêts facturés par l’ATO',
    },
    au_super: {
      title: 'Versements personnels au super',
      allowed:
        'Versements depuis votre compte bancaire à votre propre fonds\nConfirmation de votre avis d’intention par le fonds\nAu-delà de 250 000 $ de revenus et de super réunis, 15 % de plus sont facturés à part',
      not_allowed:
        'Salary sacrifice et part de votre employeur\nDès 67 ans, sauf si vous avez travaillé 40 heures en 30 jours, et dans tous les cas dès 75 ans',
    },
    au_income_protection: {
      title: 'Assurance perte de revenus',
      allowed: 'Couverture remplaçant votre salaire en cas d’incapacité de travail',
      not_allowed: 'Assurance vie ou maladies graves\nPrimes payées via le super',
    },
    au_investment_costs: {
      title: 'Frais de placement',
      allowed: 'Intérêts d’un emprunt pour acheter des actions\nFrais de tenue de compte',
      not_allowed: 'Honoraires du premier plan de placement',
    },
    au_donations: {
      title: 'Dons',
      allowed: 'Associations caritatives au statut DGR\nDons sur le lieu de travail',
      not_allowed: 'Billets de tombola et financement participatif\nDons à la famille',
    },
    au_political: {
      title: 'Dons politiques',
      allowed:
        'Dons et cotisations à des partis enregistrés, jusqu’à 1 500 $\nDons à des candidats indépendants, jusqu’à 1 500 $',
      not_allowed: 'Dons d’une entreprise',
    },
    au_spouse_super: {
      title: 'Super de votre conjoint',
      allowed: 'Versements personnels après impôt au fonds de votre conjoint',
      not_allowed: 'Partage de cotisations déjà versées',
    },
    au_benefits: {
      title: 'Prestations publiques',
      allowed: 'JobSeeker, Youth Allowance ou Austudy, à inclure aussi dans vos autres revenus',
      not_allowed: 'Age Pension et prestations familiales',
    },
    au_private_health: {
      title: 'Assurance santé privée',
      allowed: 'Primes d’hospitalisation ou de garanties complémentaires payées sans remise',
      not_allowed:
        'Primes déjà réduites par votre assureur\nMajoration Lifetime et factures médicales',
    },
    au_franking: {
      title: 'Franking credits',
      allowed:
        'Crédits figurant sur vos relevés de dividendes, à inclure aussi dans vos autres revenus',
      not_allowed:
        'Actions détenues moins de 45 jours, dès que vos crédits atteignent 5 000 $ par an',
    },
    ca_basic: {
      title: 'Montant personnel de base',
      allowed: 'Pour tous, avec réduction pour les revenus élevés',
    },
    ca_employment: {
      title: 'Montant canadien pour emploi',
      allowed: 'Toute personne ayant un emploi',
    },
    ca_contributions: {
      title: 'RPC et AE',
      allowed: 'Part de base de vos cotisations figurant sur votre T4',
    },
    ca_cpp: {
      title: 'Bonification du RPC',
      allowed: 'Part supplémentaire de vos cotisations au RPC',
    },
    ca_spouse: {
      title: 'Montant pour conjoint',
      allowed: 'Époux ou conjoint de fait ayant peu ou pas de revenus',
    },
    ca_eligible: {
      title: 'Personne à charge admissible',
      allowed: 'Un enfant vivant avec vous si vous n’avez pas de conjoint',
    },
    ca_age: {
      title: 'Montant en raison de l’âge',
      allowed: 'Dès 65 ans, montant dégressif selon le revenu',
    },
    ca_pension: {
      title: 'Montant pour revenu de pension',
      allowed: 'Pension privée ou paiements d’un FERR',
    },
    ca_disability: {
      title: 'Montant pour personnes handicapées',
      allowed: 'Toute personne dont le T2201 a été approuvé et part transférée par un enfant',
    },
    ca_manitoba: {
      title: 'Allocation familiale du Manitoba',
      allowed: 'Vous, un conjoint et vos enfants, moins quand le revenu augmente',
    },
    ca_saskatchewan: {
      title: 'Montants familiaux de Saskatchewan',
      allowed: 'Chaque enfant de moins de 18 ans\nVous-même dès 65 ans',
    },
    ca_home_buyers: {
      title: 'Montant pour achat d’une habitation',
      allowed:
        'Votre première habitation, l’année de l’achat\nUn seul montant pour le logement, partagé entre tous ceux qui l’ont acheté',
    },
    ca_workers_benefit: {
      title: 'Allocation pour les travailleurs',
      allowed:
        'Salaire ou bénéfices modestes, dès 19 ans\nMontant versé même si vous ne devez aucun impôt',
    },
    ca_rrsp: {
      title: 'REER',
      allowed:
        'Votre REER ou un REER de conjoint\nLes cotisations des 60 premiers jours de l’année suivante comptent aussi',
      not_allowed:
        'Dépôts dans un CELI\nRemboursements au titre du Régime d’accession à la propriété',
    },
    ca_fhsa: {
      title: 'CELIAPP',
      allowed: 'Cotisations à votre propre CELIAPP au plus tard le 31 décembre',
      not_allowed: 'Transferts depuis un REER',
    },
    ca_child_care: {
      title: 'Frais de garde d’enfants',
      allowed:
        'Garderie, garde à domicile ou camp de jour pour vous permettre de travailler\nDéduction demandée par le conjoint ayant le revenu le moins élevé',
      not_allowed:
        'Frais de scolarité et cours de sport\nUn proche de moins de 18 ans comme gardien\nLa garde d’un enfant de 17 ans',
    },
    ca_union: {
      title: 'Cotisations syndicales et professionnelles',
      allowed: 'Cotisations annuelles à la case 44 de votre T4 ou sur un reçu',
      not_allowed: 'Droits d’adhésion et permis',
    },
    ca_home_office: {
      title: 'Bureau à domicile',
      allowed:
        'Part du loyer, de l’électricité, du chauffage et d’internet liée au travail\nFormulaire T2200 signé par votre employeur',
      not_allowed: 'Intérêts hypothécaires\nMobilier',
    },
    ca_moving: {
      title: 'Frais de déménagement',
      allowed:
        'Nouveau logement vous rapprochant d’au moins 40 km d’un nouvel emploi ou de votre lieu d’études à temps plein',
      not_allowed: 'Frais remboursés par votre employeur',
    },
    ca_investment_costs: {
      title: 'Frais financiers et frais d’intérêt',
      allowed:
        'Intérêts sur les sommes empruntées pour gagner un revenu\nFrais des comptes imposables',
      not_allowed:
        'Frais de REER, CELIAPP ou CELI\nCommissions de courtage\nEmprunt pour un placement qui ne peut rapporter que des gains en capital',
    },
    ca_medical: {
      title: 'Frais médicaux',
      allowed:
        'Dentiste, médicaments prescrits, lunettes et primes d’assurance maladie privée\nToute période de 12 mois se terminant dans l’année',
      not_allowed: 'Salle de sport et vitamines\nRemboursements d’un régime d’assurance',
    },
    ca_training: {
      title: 'Crédit canadien pour la formation',
      allowed:
        'Moitié des frais de formation, jusqu’au plafond indiqué sur votre avis de cotisation\nSaisissez aussi ces frais dans la rubrique Frais de scolarité',
      not_allowed: 'Personnes de moins de 26 ans ou de plus de 65 ans',
    },
    ca_tuition: {
      title: 'Frais de scolarité',
      allowed: 'Frais figurant sur votre T2202 ou sur une attestation étrangère',
      not_allowed: 'Livres et logement\nPart payée par votre employeur',
    },
    ca_student_loan: {
      title: 'Intérêts sur vos prêts étudiants',
      allowed: 'Intérêts d’un prêt étudiant gouvernemental',
      not_allowed: 'Prêts et marges de crédit bancaires\nRemboursement du capital emprunté',
    },
    ca_accessibility: {
      title: 'Accessibilité domiciliaire',
      allowed: 'Rampes, barres d’appui et douches de plain-pied',
      not_allowed:
        'Réparations et appareils électroménagers\nDépenses aussi déclarées comme frais médicaux',
    },
    ca_dividends: {
      title: 'Crédit d’impôt pour dividendes',
      allowed:
        'Crédit fédéral sur votre T5 (cases 12 et 26)\nVotre province accorde aussi un crédit, non pris en compte ici',
      not_allowed: 'Dividendes étrangers',
    },
    ca_educator: {
      title: 'Fournitures scolaires',
      allowed:
        'Fournitures payées par un enseignant ou un éducateur de la petite enfance\nOrdinateur ou imprimante que l’école n’a pas fournis',
      not_allowed: 'Mobilier\nFrais remboursés par l’école',
    },
    ca_support_worker: {
      title: 'Crédit pour préposés aux soins',
      allowed: 'Salaire attesté par votre employeur pour des services de soutien à la personne',
      not_allowed: 'Salaire d’autres emplois',
    },
    ca_donations: {
      title: 'Dons',
      allowed: 'Organismes de bienfaisance enregistrés, avec reçu officiel',
      not_allowed: 'Dons à des particuliers\nBillets de tombola',
    },
    ca_political: {
      title: 'Contributions politiques',
      allowed: 'Partis et candidats fédéraux, avec reçu officiel',
      not_allowed: 'Partis provinciaux, qui donnent droit à un crédit distinct',
    },
    de_work_lump: {
      title: 'Forfait pour salariés',
      allowed: 'Tous les salariés, déduction faite des frais professionnels déclarés',
    },
    de_special_lump: {
      title: 'Forfait pour dépenses spéciales',
      allowed: 'Toute personne sans dons, frais de garde ni dépenses similaires',
    },
    de_single_parent: {
      title: 'Allègement pour parent isolé',
      allowed: 'Aucun autre adulte au foyer\nMajoration pour chaque enfant supplémentaire',
    },
    de_disability: {
      title: 'Forfait pour handicap',
      allowed: 'Selon le degré indiqué sur votre notification, à la place des frais de soins réels',
    },
    de_carer: {
      title: 'Forfait pour aidant',
      allowed: 'Aide non rémunérée à domicile, selon le niveau de dépendance',
    },
    de_students: {
      title: 'Enfants en formation',
      allowed: 'Enfant majeur en formation vivant hors du foyer',
    },
    de_children: {
      title: 'Abattements pour enfants',
      allowed:
        'Retenus si l’économie dépasse les allocations familiales, qui sont alors imputées sur cet avantage',
    },
    de_commute: {
      title: 'Trajets domicile-travail',
      allowed:
        'Aller simple, par kilomètre entier et par jour au bureau\nSans plafond avec votre voiture, jusqu’à 4 500 € en train, bus ou vélo, ou au prix des billets s’il est plus élevé',
      not_allowed: 'Trajet retour\nJours à domicile',
    },
    de_home_office: {
      title: 'Télétravail',
      allowed: 'Liste des jours où vous avez travaillé principalement à domicile',
      not_allowed:
        'Jours où vous êtes aussi allé(e) au bureau, sauf si vous n’y avez pas de poste de travail',
    },
    de_work_costs: {
      title: 'Matériel et formation',
      allowed: 'Ordinateur portable, formations, candidatures et déplacements professionnels',
      not_allowed: 'Vêtements courants\nFrais remboursés par votre employeur',
    },
    de_second_home: {
      title: 'Double résidence professionnelle',
      allowed: 'Loyer et charges, jusqu’à 1 000 € par mois\nUn voyage par semaine au domicile',
      not_allowed: 'Résidence principale chez vos parents sans participation aux frais',
    },
    de_union: {
      title: 'Cotisations syndicales',
      allowed: 'Cotisations à un syndicat en plus du forfait',
      not_allowed: 'Associations professionnelles, à déclarer dans les frais professionnels',
    },
    de_pension: {
      title: 'Cotisations de retraite publique',
      allowed: 'Votre part, ligne 23 de votre attestation',
      not_allowed: 'Part de votre employeur',
    },
    de_basisrente: {
      title: 'Basisrente (Rürup)',
      allowed: 'Vos versements à un régime de retraite de base certifié',
      not_allowed: 'Régimes de retraite privés ordinaires',
    },
    de_health: {
      title: 'Assurance maladie',
      allowed:
        'Couverture légale, ligne 25\nCouverture privée de base, moins la part de votre employeur',
      not_allowed: 'Options comme la chambre individuelle',
    },
    de_care: {
      title: 'Assurance dépendance',
      allowed: 'Votre part, ligne 26 de votre attestation',
      not_allowed: 'Part de votre employeur',
    },
    de_insurance: {
      title: 'Autres assurances',
      allowed:
        'Assurance chômage (ligne 27)\nResponsabilité civile, accidents, invalidité et assurance temporaire décès',
      not_allowed: 'Assurances du mobilier, protection juridique et dommages à votre véhicule',
    },
    de_church_tax: {
      title: 'Impôt cultuel payé',
      allowed: 'Montant payé dans l’année, déduction faite des remboursements',
      not_allowed: 'Impôt cultuel sur les placements imposés au taux forfaitaire',
    },
    de_childcare: {
      title: 'Garde d’enfants',
      allowed: 'Crèche, assistante maternelle ou accueil périscolaire, payés par virement',
      not_allowed: 'Repas, cours et sport\nPaiements en espèces',
    },
    de_school: {
      title: 'Frais de scolarité',
      allowed: 'Établissement privé reconnu dans l’UE ou l’EEE',
      not_allowed: 'Internat et repas\nUniversités',
    },
    de_first_training: {
      title: 'Premier diplôme ou formation',
      allowed: 'Frais de scolarité, matériel et déplacements pour votre formation initiale',
      not_allowed: 'Formations ultérieures, à déclarer dans les frais professionnels',
    },
    de_medical: {
      title: 'Frais médicaux',
      allowed:
        'Dentiste, médicaments prescrits, lunettes et maison de retraite\nForfait de 900 € de déplacements avec un taux de 80, ou 70 avec la marque G ; 4 500 € avec aG, H, Bl ou TBl',
      not_allowed: 'Part payée par votre assurance\nAliments diététiques et frais de divorce',
    },
    de_support: {
      title: 'Aide aux proches',
      allowed: 'Virements à des parents ou à un enfant majeur dans le besoin',
      not_allowed:
        'Enfant ouvrant droit aux allocations familiales\nPart des revenus personnels du bénéficiaire dépassant 624 €',
    },
    de_household: {
      title: 'Aide à domicile',
      allowed: 'Ménage, jardinage ou aide à la personne, payés par virement',
      not_allowed:
        'Matériaux\nPaiements en espèces\nPour un aide en mini-job, plus de 2 550 € par an',
    },
    de_craftsmen: {
      title: 'Travaux d’artisans',
      allowed: 'Main-d’œuvre et déplacements pour des travaux chez vous',
      not_allowed: 'Matériaux et construction neuve\nTravaux bénéficiant de subventions publiques',
    },
    de_energy: {
      title: 'Rénovation énergétique',
      allowed:
        'Le coût total de l’isolation, des fenêtres ou du chauffage : à saisir de nouveau chacune des trois années, dont six septièmes la troisième, 171 428 € au plus\nVotre propre logement, de plus de 10 ans',
      not_allowed: 'Logement mis en location\nTravaux bénéficiant de subventions publiques',
    },
    de_energy_2027: {
      title: 'Rénovation énergétique',
      allowed:
        'Le coût total de l’isolation, des fenêtres ou du chauffage : à saisir de nouveau chacune des trois années\nVotre propre logement, de plus de 10 ans',
      not_allowed: 'Logement mis en location\nTravaux bénéficiant de subventions publiques',
    },
    de_donations: {
      title: 'Dons',
      allowed: 'Associations caritatives, Églises et fondations',
      not_allowed: 'Cotisations à un club sportif\nBillets de loterie',
    },
    de_party: {
      title: 'Dons aux partis',
      allowed: 'Dons et cotisations à un parti politique',
      not_allowed: 'Partis exclus du financement public',
    },
    fr_ten: {
      title: 'Déduction forfaitaire de 10 %',
      allowed: 'Chaque salarié, à titre individuel',
    },
    fr_pension_ten: {
      title: 'Abattement de 10 % sur les pensions',
      allowed: 'Pensions de retraite et pensions alimentaires perçues',
    },
    fr_elder: {
      title: 'Plus de 65 ans ou invalidité',
      allowed: 'Chacun de vous si vos revenus sont modestes',
    },
    fr_family: {
      title: 'Quotient familial',
      allowed:
        'Une demi-part pour chacun des deux premiers enfants, puis une part par enfant\nMajoration en cas d’invalidité ou pour un parent isolé',
    },
    fr_rebate: {
      title: 'Décote',
      allowed: 'Toute personne dont l’impôt est faible (décote)',
    },
    fr_real_costs: {
      title: 'Frais réels',
      allowed:
        'Trajets domicile-travail selon le barème officiel\nRepas hors du domicile, vêtements professionnels et formations',
      not_allowed:
        'Au-delà de 40 km par trajet sans justification\nFrais remboursés par votre employeur',
    },
    fr_home_help: {
      title: 'Emploi à domicile',
      allowed: 'Ménage, soutien scolaire ou garde d’enfants à votre domicile',
      not_allowed:
        'Paiements en espèces\nCrédit d’impôt déjà déduit de la facture\nDépenses au-delà de 5 000 € pour le jardinage, 3 000 € pour l’assistance informatique ou 500 € pour le petit bricolage',
    },
    fr_childcare: {
      title: 'Garde d’enfants hors du domicile',
      allowed: 'Crèche, assistante maternelle agréée ou garderie périscolaire',
      not_allowed: 'Repas\nEnfants de 6 ans ou plus au 1er janvier',
    },
    fr_plan: {
      title: 'Plan d’épargne retraite (PER)',
      allowed: 'Vos versements volontaires',
      not_allowed:
        'Versements à partir de 70 ans\nVersements pour lesquels vous avez renoncé à la déduction',
    },
    fr_maintenance: {
      title: 'Pensions alimentaires',
      allowed:
        'Enfant vivant chez l’autre parent\nParent dans le besoin ou ex-conjoint en vertu d’un jugement',
      not_allowed: 'Résidence alternée\nFrais liés au droit de visite',
    },
    fr_adult_child: {
      title: 'Pensions à des enfants majeurs',
      allowed: 'Loyer, nourriture et virements à un enfant dans le besoin',
      not_allowed: 'Enfant rattaché à votre foyer fiscal',
    },
    fr_union: {
      title: 'Cotisations syndicales',
      allowed:
        'Syndicats de salariés et de retraités, dans la limite de 1 % du salaire ou de la pension de chaque adhérent',
      not_allowed: 'Cotisations que vous comptez déjà dans les frais réels',
    },
    fr_sme: {
      title: 'Souscription au capital de PME',
      allowed: 'Actions nouvelles d’une société non cotée souscrites en numéraire',
      not_allowed: 'Actions cotées\nActions revendues dans les cinq ans',
    },
    fr_gifts_aid: {
      title: 'Dons aux organismes d’aide',
      allowed:
        'Repas, soins ou hébergement gratuits pour les personnes en difficulté\nAide aux victimes de violences domestiques',
      not_allowed: 'Dons avec contrepartie',
    },
    fr_gifts: {
      title: 'Autres dons',
      allowed:
        'Organismes d’intérêt général dans la recherche, les arts, le sport, les cultes ou d’autres domaines',
      not_allowed: 'Achats et billets de tombola',
    },
    fr_party: {
      title: 'Partis politiques',
      allowed: 'Cotisations et dons par carte ou virement',
      not_allowed: 'Paiements en espèces',
    },
    fr_care_home: {
      title: 'Hébergement en établissement',
      allowed: 'Frais d’hébergement et de dépendance d’un membre de votre foyer fiscal',
      not_allowed: 'Soins médicaux\nFacture d’un parent, à déclarer comme pension alimentaire',
    },
    nl_general: {
      title: 'Crédit d’impôt général',
      allowed: 'Pour tous, montant dégressif selon les revenus',
    },
    nl_labour: {
      title: 'Crédit d’impôt sur le travail',
      allowed: 'Toute personne percevant un salaire ou des bénéfices',
    },
    nl_parent: {
      title: 'Crédit pour parent actif',
      allowed:
        'Enfant de moins de 12 ans au foyer\nUniquement pour le partenaire qui gagne le moins',
    },
    nl_elderly: {
      title: 'Crédit pour personnes âgées',
      allowed: 'Âge de la retraite publique, avec réduction pour les revenus élevés',
    },
    nl_elderly_single: {
      title: 'Crédit pour senior seul',
      allowed: 'Toute personne percevant une pension publique pour personne seule',
    },
    nl_self_employed: {
      title: 'Déduction pour indépendants',
      allowed: 'Au moins 1 225 heures consacrées à votre activité\nMajoration pour les débutants',
    },
    nl_small_business: {
      title: 'Exonération des petites entreprises',
      allowed: 'Une partie du bénéfice de chaque entreprise',
    },
    nl_mortgage: {
      title: 'Intérêts hypothécaires',
      allowed:
        'Intérêts du prêt pour le logement que vous habitez, 30 ans au maximum\nPrêts depuis 2013 seulement si vous les remboursez mois après mois\nNotaire, évaluation et conseil pour le prêt',
      not_allowed:
        'Remboursement du capital emprunté\nFrais d’agence immobilière et factures de rénovation',
    },
    nl_commute: {
      title: 'Transports en commun pour le travail',
      allowed:
        'Montant du barème selon la distance et les jours de trajet, déduction faite de la part de votre employeur',
      not_allowed: 'Voiture ou vélo\nMoins de 10 km à l’aller',
    },
    nl_annuity: {
      title: 'Retraite privée (lijfrente)',
      allowed: 'Versements sur un compte ou un contrat de rente dans la limite de votre plafond',
      not_allowed: 'Cotisations de retraite via votre employeur\nÉpargne ordinaire',
    },
    nl_disability: {
      title: 'Assurance incapacité de travail',
      allowed: 'Assurance privée versant un revenu régulier',
      not_allowed: 'Assurance versant un capital unique\nPrimes versées via votre employeur',
    },
    nl_medical: {
      title: 'Médecins et dentistes',
      allowed: 'Soins non couverts par votre assurance maladie',
      not_allowed:
        'Primes d’assurance maladie et franchise (eigen risico)\nFrais qui auraient pu être remboursés',
    },
    nl_medicine: {
      title: 'Médicaments, aides et transport',
      allowed:
        'Médicaments prescrits, appareils auditifs et trajets chez le médecin\nLe montant fixé pour un régime sur ordonnance\nAide à domicile pour cause de maladie, sur facture ; au-delà d’environ 40 000 € de revenus, seule compte la part dépassant 1 à 3 % de ces revenus',
      not_allowed:
        'Lunettes, fauteuils roulants et scooters de mobilité\nPrimes d’assurance maladie',
    },
    nl_gifts: {
      title: 'Dons ponctuels',
      allowed:
        'Virements à une association caritative ayant le statut ANBI\nUne ANBI culturelle compte 1,25 fois : saisissez le montant ainsi majoré, jusqu’à 1 250 € de plus',
      not_allowed: 'Espèces et billets de loterie',
    },
    nl_gifts_periodic: {
      title: 'Dons par convention',
      allowed:
        'Même montant chaque année pendant au moins cinq ans, par accord écrit avec un ANBI ou un club de 25 membres ou plus',
      not_allowed: 'Dons antérieurs à la signature',
    },
    nl_alimony: {
      title: 'Pension versée à un ex-conjoint',
      allowed: 'Versements à un ancien conjoint',
      not_allowed: 'Pension pour enfant\nHonoraires d’avocat',
    },
    nl_weekend_care: {
      title: 'Accueil d’un proche handicapé',
      allowed:
        'Jours où un enfant, un frère, une sœur ou une personne sous votre tutelle, de 21 ans ou plus et vivant en établissement, séjourne chez vous\nTrajets en voiture pour aller les chercher et les ramener, 0,25 € par km',
      not_allowed: 'Frais remboursés',
    },
    es_savings: {
      title: 'Intérêts, dividendes et plus-values',
      allowed: 'Imposés selon un barème spécifique',
      not_allowed: 'Pertes non encore imputées',
    },
    es_flat_costs: {
      title: 'Forfait pour frais professionnels',
      allowed: 'Tous les salariés\nMajoration en cas de handicap',
    },
    es_work_cut: {
      title: 'Déduction pour bas salaires',
      allowed: 'Salaire modeste et peu d’autres revenus',
    },
    es_joint: {
      title: 'Déclaration commune',
      allowed: 'Couple ou parent isolé avec enfants',
    },
    es_minimum: {
      title: 'Minimum personnel et familial',
      allowed:
        'Vous, vos enfants et vos parents vivant chez vous\nMajoration dès 65 ans ou en cas de handicap',
    },
    es_low_wage: {
      title: 'Crédit pour bas salaires',
      allowed: 'Salaire proche du salaire minimum',
    },
    es_maternity: {
      title: 'Crédit d’impôt maternité',
      allowed: 'Chaque enfant de moins de 3 ans\nMontant versé même si vous ne devez aucun impôt',
    },
    es_large_family: {
      title: 'Crédit pour famille nombreuse',
      allowed:
        'Familles titulaires du titre officiel si vous travaillez ou percevez une prestation\nMoitié chacun si les deux parents le demandent\nMontant versé même si vous ne devez aucun impôt',
    },
    es_social: {
      title: 'Sécurité sociale',
      allowed: 'Vos propres cotisations sur votre attestation',
      not_allowed: 'Cotisations de votre employeur',
    },
    es_union: {
      title: 'Cotisations syndicales',
      allowed: 'Adhésion à un syndicat',
      not_allowed: 'Cotisations à un parti politique',
    },
    es_college: {
      title: 'Cotisations à un ordre professionnel',
      allowed: 'Cotisations obligatoires pour exercer votre métier',
      not_allowed: 'Adhésions facultatives et formations',
    },
    es_legal: {
      title: 'Litige avec votre employeur',
      allowed: 'Avocat pour un licenciement ou une réclamation de salaire',
      not_allowed: 'Divorce et autres affaires privées',
    },
    es_pension: {
      title: 'Plan de retraite',
      allowed: 'Vos propres versements à un plan de retraite ou à un PPA',
      not_allowed: 'Assurance vie ou contrat d’épargne ordinaire',
    },
    es_company_plan: {
      title: 'Plan de retraite d’entreprise',
      allowed:
        'Vos versements en contrepartie de ceux de l’employeur et la part patronale si elle est incluse dans votre salaire',
      not_allowed: 'Versements dépassant la contrepartie',
    },
    es_maintenance: {
      title: 'Pension versée à un ex-conjoint',
      allowed: 'Versements fixés par décision de justice',
      not_allowed: 'Pension pour enfant\nVersements volontaires',
    },
    es_rent: {
      title: 'Loyer',
      allowed: 'Logement que vous habitez avec un bail\nVirements comme justificatifs',
      not_allowed:
        'Résidence secondaire ou de vacances\nFamille propriétaire d’un logement dans un rayon de 50 km',
    },
    es_insulation: {
      title: 'Travaux d’isolation',
      allowed:
        'Travaux réduisant les besoins en chauffage et en climatisation\nCertificats énergétiques avant et après travaux',
      not_allowed: 'Paiements en espèces\nChaudières à combustibles fossiles',
    },
    es_energy: {
      title: 'Rénovation énergétique',
      allowed:
        'Travaux réduisant la consommation d’énergie de 30 % ou permettant d’atteindre la classe A ou B',
      not_allowed: 'Paiements en espèces\nTravaux déjà déclarés au titre de l’isolation',
    },
    es_building: {
      title: 'Rénovation de l’immeuble',
      allowed: 'Votre part des travaux énergétiques portant sur l’ensemble de l’immeuble',
      not_allowed: 'Paiements en espèces\nTravaux limités à votre appartement',
    },
    es_solar: {
      title: 'Panneaux solaires',
      allowed: 'Panneaux sur votre propre logement et batteries installées en même temps',
      not_allowed: 'Installation déjà déclarée au titre des travaux énergétiques',
    },
    es_solar_building: {
      title: 'Panneaux solaires collectifs',
      allowed: 'Votre part des panneaux installés par votre immeuble pour ses logements',
      not_allowed: 'Installation déjà déclarée au titre des travaux énergétiques',
    },
    es_electric_car: {
      title: 'Voiture électrique',
      allowed:
        'Voiture neuve électrique ou hybride rechargeable pour votre usage personnel, achetée ou payée au quart d’ici fin 2026',
      not_allowed: 'Voitures d’occasion et voitures de fonction',
    },
    es_charger: {
      title: 'Borne de recharge',
      allowed: 'Borne à domicile, avec facture de l’installateur',
      not_allowed: 'Borne à usage professionnel',
    },
    es_startup: {
      title: 'Actions d’une jeune entreprise',
      allowed: 'Actions nouvelles d’une jeune société non cotée',
      not_allowed: 'Actions cotées\nParticipation familiale supérieure à 40 %',
    },
    es_old_mortgage: {
      title: 'Logement acheté avant 2013',
      allowed: 'Remboursement du capital, intérêts et assurance liée au prêt',
      not_allowed: 'Logement acheté à partir de 2013\nAucune demande avant 2013',
    },
    es_donations: {
      title: 'Dons',
      allowed: 'Associations caritatives, fondations et universités',
      not_allowed: 'Dons ou financement participatif au profit d’un particulier',
    },
    es_party: {
      title: 'Adhésion à un parti',
      allowed: 'Cotisations à un parti politique',
      not_allowed: 'Cotisations syndicales',
    },
    es_regional: {
      title: 'Crédits d’impôt régionaux',
      allowed:
        'Crédit de votre région auquel vous avez droit, par exemple pour le loyer des jeunes, la crèche, les manuels scolaires ou une naissance',
      not_allowed: 'Crédits d’une autre région',
    },
    es_nursery: {
      title: 'Crèche',
      allowed: 'Inscription, accueil et repas dans un établissement agréé',
      not_allowed:
        'Part payée par des chèques de garde ou une aide\nMois de fréquentation incomplets',
    },
    it_work: {
      title: 'Crédit pour activité ou retraite',
      allowed: 'Salariés, retraités et indépendants, montant dégressif selon les revenus',
    },
    it_wedge: {
      title: 'Crédit supplémentaire des salariés',
      allowed: 'Salariés à revenus moyens',
    },
    it_spouse: {
      title: 'Conjoint',
      allowed: 'Époux, épouse ou partenaire civil à faibles revenus',
    },
    it_children: {
      title: 'Enfants de 21 à 29 ans',
      allowed:
        'Enfants à faibles revenus\nPour les plus jeunes, l’INPS verse à la place l’allocation familiale',
    },
    it_parents: {
      title: 'Parents vivant chez vous',
      allowed: 'Parents et grands-parents à faibles revenus vivant avec vous',
    },
    it_tenant: {
      title: 'Crédit d’impôt du locataire',
      allowed:
        'Bail enregistré de votre résidence principale\nMontant versé même si vous ne devez aucun impôt',
    },
    it_medical: {
      title: 'Frais médicaux',
      allowed:
        'Consultations, examens, dentiste et médicaments avec votre code fiscal sur le reçu\nÉgalement pour les proches à charge',
      not_allowed:
        'Pension en maison de retraite\nRemboursements du fonds de santé de votre entreprise',
    },
    it_mortgage: {
      title: 'Intérêts hypothécaires',
      allowed:
        'Intérêts et frais de notaire du prêt pour votre résidence principale, votre part si vous avez emprunté ensemble\nUn logement où vous avez emménagé dans l’année suivant l’achat',
      not_allowed: 'Résidence secondaire\nFrais de notaire liés à l’achat',
    },
    it_renovation: {
      title: 'Rénovation du logement principal',
      allowed:
        'Le coût total des travaux : à saisir de nouveau chacune des dix années\nPayé par virement spécial (bonifico parlante)',
      not_allowed: 'Entretien courant de votre appartement\nPaiements en espèces ou par carte',
    },
    it_renovation_other: {
      title: 'Rénovation des autres logements',
      allowed: 'Le coût total des travaux : à saisir de nouveau chacune des dix années',
      not_allowed: 'Entretien courant de votre appartement\nPaiements en espèces ou par carte',
    },
    it_furniture: {
      title: 'Meubles et électroménager',
      allowed:
        'Achetés pour un logement que vous rénovez : saisissez de nouveau le coût total chacune des dix années',
      not_allowed:
        'Sans rénovation\nPaiements en espèces\nGros électroménager acheté à partir de 2027',
    },
    it_furniture_old: {
      title: 'Meubles achetés avant 2024',
      allowed:
        'Pour un logement que vous avez rénové : saisissez de nouveau le coût total chacune des dix années\nJusqu’à 8 000 € en 2023, 10 000 € en 2022, 16 000 € en 2021 et 10 000 € avant',
      not_allowed: 'Sans rénovation\nPaiements en espèces',
    },
    it_school: {
      title: 'École',
      allowed:
        'Frais de scolarité, cantine, sorties et transport scolaire de la maternelle au lycée',
      not_allowed: 'Crèche\nLivres et fournitures scolaires',
    },
    it_creche: {
      title: 'Crèche',
      allowed: 'Frais pour les enfants de moins de 3 ans',
      not_allowed: 'Année où l’INPS verse la prime de crèche',
    },
    it_sport: {
      title: 'Sport des enfants',
      allowed: 'Club, salle de sport ou piscine pour les enfants de 5 à 18 ans',
      not_allowed: 'Vêtements et matériel\nSport des adultes',
    },
    it_university: {
      title: 'Université',
      allowed:
        'Frais d’une université publique\nUniversité privée, dans la limite du plafond annuel de la discipline',
      not_allowed: 'Loyer et livres',
    },
    it_student_rent: {
      title: 'Loyer étudiant',
      allowed:
        'Bail d’un étudiant inscrit dans une université à plus de 100 km, dans une autre province',
      not_allowed: 'Dépôt de garantie, charges de copropriété et frais d’agence',
    },
    it_transport: {
      title: 'Abonnements de transport',
      allowed: 'Abonnements mensuels et annuels, y compris pour la famille',
      not_allowed: 'Billets à l’unité',
    },
    it_insurance: {
      title: 'Assurances vie et accidents',
      allowed: 'Couverture décès ou invalidité permanente',
      not_allowed: 'Assurance automobile\nContrats d’épargne',
    },
    it_vet: {
      title: 'Frais vétérinaires',
      allowed: 'Consultations, opérations et médicaments pour vos animaux de compagnie',
      not_allowed: 'Nourriture pour animaux',
    },
    it_carer: {
      title: 'Auxiliaire de vie',
      allowed:
        'Salaire d’un auxiliaire aidant une personne dont la perte d’autonomie est attestée par certificat médical',
      not_allowed: 'Garde d’enfants et ménage',
    },
    it_donations: {
      title: 'Dons',
      allowed: 'Associations caritatives enregistrées (ETS), par carte ou virement',
      not_allowed: 'Paiements en espèces\nMême don déjà déduit de vos revenus',
    },
    it_volunteers: {
      title: 'Organismes de bénévolat',
      allowed: 'Organismes de bénévolat enregistrés, par carte ou virement',
      not_allowed: 'Paiements en espèces',
    },
    it_aid: {
      title: 'Aide humanitaire et aux sinistrés',
      allowed: 'Organismes reconnus et appels aux dons de l’État',
      not_allowed: 'Paiements en espèces',
    },
    it_party: {
      title: 'Partis politiques',
      allowed: 'Partis enregistrés, par carte ou virement',
      not_allowed: 'Paiements en espèces\nAdhésion à un syndicat',
    },
    it_pension_fund: {
      title: 'Fonds de pension',
      allowed: 'Vos versements et ceux de votre employeur à un fonds de pension',
      not_allowed: 'Sommes déjà déduites de votre salaire par votre employeur',
    },
    it_contributions: {
      title: 'Cotisations sociales',
      allowed:
        'Cotisations INPS des indépendants, versements volontaires et rachat d’années d’études',
      not_allowed: 'Cotisations INPS déjà retenues sur votre salaire',
    },
    it_domestic: {
      title: 'Personnel de maison',
      allowed:
        'Part patronale des cotisations INPS pour le ménage, la garde d’enfants ou l’aide à la personne',
      not_allowed: 'Salaires du personnel',
    },
    it_church: {
      title: 'Églises',
      allowed: 'Dons aux fonds de soutien du clergé des Églises reconnues',
      not_allowed: 'Quêtes en espèces',
    },
    pt_specific: {
      title: 'Déduction spécifique',
      allowed:
        'Tous les salariés et retraités, ou le montant de vos cotisations s’il est supérieur',
    },
    pt_subsistence: {
      title: 'Minimum vital',
      allowed: 'Revenus proches du salaire minimum',
    },
    pt_jovem: {
      title: 'IRS Jovem',
      allowed: 'Une partie de vos revenus d’activité selon l’année du dispositif',
    },
    pt_children: {
      title: 'Enfants',
      allowed: 'Chaque enfant jusqu’à 25 ans, avec majoration pour les plus jeunes',
    },
    pt_parents: {
      title: 'Parents vivant chez vous',
      allowed: 'Parents et grands-parents percevant la pension minimale et vivant avec vous',
    },
    pt_disability: {
      title: 'Handicap',
      allowed: 'Vous ou votre famille, à partir de 60 %',
    },
    pt_general: {
      title: 'Dépenses courantes',
      allowed:
        'Supermarché, électricité, eau, téléphone, carburant et vêtements, avec votre NIF sur la facture',
      not_allowed: 'Factures sans votre NIF\nAchats professionnels',
    },
    pt_health: {
      title: 'Santé',
      allowed: 'Médecins, dentistes, pharmacie et assurance santé',
      not_allowed: 'Remboursements de l’assureur\nArticles soumis à la TVA de 23 % sans ordonnance',
    },
    pt_education: {
      title: 'Éducation',
      allowed: 'Frais de crèche, de scolarité et d’université, manuels et repas scolaires',
      not_allowed: 'Fournitures scolaires et ordinateurs',
    },
    pt_student_rent: {
      title: 'Loyer étudiant',
      allowed: 'Étudiant de 25 ans ou moins à plus de 50 km du domicile, avec un bail étudiant',
      not_allowed: 'Loyer déjà déclaré pour votre propre logement',
    },
    pt_rent: {
      title: 'Loyer',
      allowed: 'Bail enregistré du logement que vous habitez',
      not_allowed:
        'Une résidence secondaire\nLa part payée par une aide\nLes intérêts d’un prêt aussi : seul le plus élevé des deux compte',
    },
    pt_loan: {
      title: 'Intérêts hypothécaires',
      allowed: 'Prêt pour votre logement signé au plus tard fin 2011',
      not_allowed: 'Remboursement du capital emprunté\nPrêts signés depuis',
    },
    pt_invoice_vat: {
      title: 'TVA sur les factures',
      allowed:
        'Montant indiqué par e-Fatura pour les restaurants, garages, coiffeurs, salles de sport, vétérinaires et abonnements de transport',
      not_allowed: 'Prix de l’achat lui-même\nFactures sans votre NIF',
    },
    pt_ppr: {
      title: 'Épargne retraite (PPR)',
      allowed: 'Vos propres versements sur un PPR',
      not_allowed: 'Versements après votre départ à la retraite',
    },
    pt_care_home: {
      title: 'Maison de retraite',
      allowed:
        'Maison de retraite, accueil de jour ou aide à domicile pour vous ou des proches à faibles revenus',
      not_allowed: 'Factures médicales, à déclarer dans les frais de santé',
    },
    pt_alimony: {
      title: 'Pensions pour enfant ou conjoint',
      allowed: 'Versements fixés par un tribunal ou un accord homologué',
      not_allowed: 'Enfant que vous déclarez aussi à charge',
    },
    pt_domestic: {
      title: 'Employé de maison',
      allowed: 'Salaire déclaré à la sécurité sociale',
      not_allowed: 'Salaire non déclaré',
    },
    pt_donations: {
      title: 'Dons',
      allowed: 'Dons d’argent à des organismes sociaux et culturels',
      not_allowed: 'Dons en nature\nOrganismes que la loi ne cite pas',
    },
    pt_disability_education: {
      title: 'Éducation et handicap',
      allowed: 'Scolarité et rééducation pour vous ou un enfant, dès 60 % de handicap',
      not_allowed: 'Part couverte par une aide',
    },
    pt_union: {
      title: 'Cotisations syndicales',
      allowed: 'Adhésion à un syndicat',
      not_allowed: 'Cotisations à un ordre professionnel',
    },
    pt_order: {
      title: 'Ordre professionnel',
      allowed:
        'Cotisations obligatoires pour votre profession si elles augmentent la déduction forfaitaire',
      not_allowed: 'Adhésions facultatives',
    },
    pt_self_social: {
      title: 'Sécurité sociale des indépendants',
      allowed: 'Part de vos propres cotisations dépassant un dixième de vos recettes',
      not_allowed: 'Cotisations retenues sur votre salaire',
    },
    id_free: {
      title: 'Montant exonéré (PTKP)',
      allowed: 'Vous, votre conjoint et jusqu’à trois personnes à charge',
    },
    id_job: {
      title: 'Frais professionnels',
      allowed: 'Tous les salariés permanents (biaya jabatan)',
    },
    id_pension: {
      title: 'JHT et JP',
      allowed: 'Votre part des deux cotisations BPJS Ketenagakerjaan sur votre BPA1',
      not_allowed: 'BPJS Kesehatan\nPart de votre employeur',
    },
    id_own_pension: {
      title: 'Retraite versée à titre personnel',
      allowed: 'Versements liés à votre salaire à un fonds de pension agréé (DPLK)',
      not_allowed: 'Assurance vie\nMontants déjà indiqués sur votre BPA1',
    },
    id_zakat: {
      title: 'Zakat',
      allowed:
        'Zakat sur le revenu ou le patrimoine via BAZNAS ou un LAZ répertorié, avec reçu\nPas plus que ce que votre religion exige',
      not_allowed:
        'Infak et sedekah\nZakat versée directement à des particuliers ou figurant déjà sur votre BPA1',
    },
    id_religious: {
      title: 'Dons religieux obligatoires',
      allowed:
        'Organismes chrétiens, catholiques, bouddhistes, hindous ou Khonghucu figurant sur la liste de la DJP',
      not_allowed: 'Dons volontaires\nOrganismes absents de la liste',
    },
    ph_pera: {
      title: 'PERA',
      allowed: 'Dépôts figurant sur le certificat PERA (Form 2337) utilisé cette année',
      not_allowed: 'Pag-IBIG MP2\nFonds et assurances ordinaires',
    },
    ph_bonus: {
      title: '13e mois et primes',
      allowed: '13e mois, primes et autres avantages dans la limite du plafond d’exonération',
      not_allowed: 'Salaire habituel',
    },
    ph_contributions: {
      title: 'SSS, PhilHealth et Pag-IBIG',
      allowed: 'Vos cotisations obligatoires ou GSIS dans la fonction publique',
      not_allowed: 'MP2 et autres formes d’épargne volontaire\nPart de votre employeur',
    },
    ph_union: {
      title: 'Cotisations syndicales',
      allowed: 'Cotisations retenues sur votre salaire',
      not_allowed: 'Cotisations à des organismes professionnels',
    },
    ph_small_benefits: {
      title: 'Avantages de faible valeur',
      allowed:
        'Riz, uniforme, soins médicaux et avantages similaires dans les limites du BIR (de minimis)',
      not_allowed: 'Part dépassant ces limites',
    },
    ph_donations: {
      title: 'Dons',
      allowed: 'Dons d’une entreprise à des associations caritatives, Églises et écoles agréées',
      not_allowed: 'Dons à des particuliers\nGroupes sans agrément',
    },
    ph_standard: {
      title: 'Déduction forfaitaire',
      allowed: 'Part fixe de vos ventes, sans reçus',
    },
    ph_flat_free: {
      title: 'Ventes exonérées',
      allowed: 'Toute personne imposée à 8 % sans salaire',
    },
    pl_costs: {
      title: 'Frais des salariés',
      allowed: 'Tous les salariés\nMajoration si vous vivez dans une autre ville',
    },
    pl_free_pay: {
      title: 'Salaire exonéré',
      allowed:
        'Salaire ou rémunération d’un contrat de mandat dans la limite du plafond annuel\nRevenus d’une activité indépendante aussi, sauf pour les moins de 26 ans',
    },
    pl_child_relief: {
      title: 'Allègement pour enfant',
      allowed:
        'Chaque enfant, avec majoration à partir du troisième\nSolde inutilisé versé dans la limite de vos cotisations',
    },
    pl_social: {
      title: 'Cotisations sociales',
      allowed: 'Votre part, sur votre PIT-11',
      not_allowed: 'Part de votre employeur\nCotisation maladie de 9 %',
    },
    pl_own_social: {
      title: 'Sécurité sociale des indépendants',
      allowed: 'Cotisations ZUS pour vous-même',
      not_allowed: 'Cotisations pour votre personnel, à déclarer dans les charges',
    },
    pl_own_health: {
      title: 'Cotisations maladie',
      allowed: 'Part de vos versements ZUS personnels destinée à l’assurance maladie',
      not_allowed: 'Assurance santé privée',
    },
    pl_author: {
      title: 'Frais d’auteur',
      allowed:
        'Forfait de 50 % sur votre PIT-11 pour les travaux de création\nPlafond commun avec le salaire exonéré',
      not_allowed: 'Travaux sans cession de droits d’auteur',
    },
    pl_tickets: {
      title: 'Abonnements de transport',
      allowed:
        'Abonnements nominatifs de bus, de train ou de transports urbains pour le travail si leur coût dépasse le forfait',
      not_allowed: 'Carburant et billets à l’unité',
    },
    pl_union: {
      title: 'Cotisations syndicales',
      allowed: 'Cotisations à un syndicat payées directement ou retenues sur votre salaire',
      not_allowed: 'Cotisations à d’autres organismes',
    },
    pl_ikze: {
      title: 'IKZE',
      allowed: 'Vos propres versements sur un compte retraite IKZE',
      not_allowed: 'IKE et PPK',
    },
    pl_internet: {
      title: 'Internet',
      allowed:
        'Internet fixe ou mobile sur facture\nDeux années consécutives, une seule fois dans votre vie',
      not_allowed: 'Routeur et installation',
    },
    pl_thermo: {
      title: 'Rénovation énergétique du logement',
      allowed:
        'Isolation, fenêtres, pompe à chaleur ou panneaux solaires pour une maison dont vous êtes propriétaire\n53 000 zł par personne au total, et non chaque année',
      not_allowed: 'Chaudières à gaz et climatiseurs\nPart couverte par une subvention',
    },
    pl_rehab: {
      title: 'Frais liés au handicap',
      allowed:
        'Thérapies, séjours de rééducation et dispositifs médicaux\nVoiture, guide, chien d’assistance et protections contre l’incontinence : jusqu’à 2 280 zł par poste',
      not_allowed: 'Appareils électroménagers\nFrais remboursés',
    },
    pl_medicines: {
      title: 'Médicaments liés au handicap',
      allowed:
        'Médicaments recommandés par un spécialiste : saisissez ce que chaque mois a coûté au-delà de 100 zł',
      not_allowed: 'Médicaments sans avis d’un spécialiste',
    },
    pl_mortgage: {
      title: 'Intérêts d’un ancien prêt immobilier',
      allowed: 'Prêt souscrit de 2002 à 2006',
      not_allowed:
        'Prêts souscrits à partir de 2007\nRemboursement du capital emprunté\nPart du prêt au-delà du plafond de l’année d’achèvement de votre logement',
    },
    pl_donations: {
      title: 'Dons',
      allowed:
        'Virements à des associations caritatives et paroisses\nDons de sang : 130 zł par litre, 260 zł à partir de 2027',
      not_allowed: 'Espèces et dons à des particuliers',
    },
    pl_church_care: {
      title: 'Œuvres caritatives des Églises',
      allowed: 'Dons aux œuvres d’assistance d’une Église, avec rapport sur leur utilisation',
      not_allowed: 'Dons pour le culte',
    },
    se_capital: {
      title: 'Intérêts, dividendes et plus-values',
      allowed: 'Intérêts bancaires, dividendes et plus-values de cession',
      not_allowed: 'Compte ISK, dont seul le revenu forfaitaire annuel compte',
    },
    se_basic: {
      title: 'Abattement de base',
      allowed: 'Toute personne percevant un revenu\nMajoration pour les personnes âgées',
    },
    se_job: {
      title: 'Crédit d’impôt pour emploi',
      allowed: 'Salaire ou bénéfice tiré du travail',
    },
    se_pension_fee: {
      title: 'Crédit pour cotisation retraite',
      allowed: 'Totalité de la cotisation retraite que vous payez',
    },
    se_earned: {
      title: 'Crédit sur les revenus d’activité',
      allowed: 'Revenus dépassant un faible seuil annuel',
    },
    se_region: {
      title: 'Réduction régionale',
      allowed: 'Communes du nord et de l’intérieur du pays',
    },
    se_travel: {
      title: 'Trajets domicile-travail',
      allowed:
        'Abonnements de transport ou voiture personnelle si elle vous fait gagner deux heures par jour',
      not_allowed: 'Jours à domicile\nStationnement',
    },
    se_work_costs: {
      title: 'Autres frais professionnels',
      allowed: 'Outils, vêtements de protection et permis exigés pour votre travail',
      not_allowed: 'Vêtements courants, bureau ou téléphone\nMatériel fourni par votre employeur',
    },
    se_away: {
      title: 'Travail loin du domicile',
      allowed:
        'Loyer sur un lieu de travail à plus de 50 km, et repas le premier mois\nUn aller-retour par semaine à votre domicile',
      not_allowed: 'Visites de votre famille',
    },
    se_business_trips: {
      title: 'Déplacements professionnels',
      allowed: 'Utilisation de votre voiture et déplacements avec nuitée',
      not_allowed: 'Déplacements payés par votre employeur',
    },
    se_pension: {
      title: 'Épargne retraite',
      allowed: 'Votre propre contrat retraite ou compte IPS',
      not_allowed:
        'Épargne sur un ISK\nPlus qu’une part du bénéfice de votre activité, quand un emploi cotise pour votre retraite',
    },
    se_support: {
      title: 'Pension versée à un ex-conjoint',
      allowed: 'Pension alimentaire régulière convenue ou fixée par un tribunal',
      not_allowed: 'Pension pour enfant',
    },
    se_interest: {
      title: 'Intérêts d’emprunt',
      allowed: 'Prêt hypothécaire, crédit auto garanti ou prêt garanti par des actions cotées',
      not_allowed: 'Prêts sans garantie\nPrêts étudiants',
    },
    se_unemployment: {
      title: 'Caisse de chômage',
      allowed: 'Cotisation à votre a-kassa',
      not_allowed: 'Cotisations syndicales et assurance perte de revenus',
    },
    se_gifts: {
      title: 'Dons',
      allowed:
        'Dons d’argent à une association agréée par Skatteverket, au moins 200 kr par don et 2 000 kr dans l’année',
      not_allowed: 'Dons en nature\nOrganismes non agréés',
    },
    se_rut: {
      title: 'Services à domicile (RUT)',
      allowed: 'Main-d’œuvre pour le ménage, le jardinage, le déménagement et la garde d’enfants',
      not_allowed: 'Matériaux et déplacements\nPaiements en espèces',
    },
    se_rot: {
      title: 'Travaux du logement (ROT)',
      allowed: 'Main-d’œuvre pour réparer ou agrandir un logement dont vous êtes propriétaire',
      not_allowed: 'Matériaux\nLogement dont vous êtes locataire',
    },
    se_solar: {
      title: 'Panneaux solaires',
      allowed:
        'Main-d’œuvre et matériel pour des panneaux sur un logement dont vous êtes propriétaire',
      not_allowed: 'Nouveau tableau électrique',
    },
    se_charger: {
      title: 'Batterie et borne de recharge',
      allowed:
        'Main-d’œuvre et matériel pour une batterie associée à des panneaux solaires ou une borne de recharge automobile',
      not_allowed: 'Batterie sans panneaux solaires',
    },
    no_savings: {
      title: 'Intérêts perçus',
      allowed: 'Intérêts des dépôts bancaires préremplis sur votre déclaration',
      not_allowed: 'Intérêts que vous avez payés',
    },
    no_dividends: {
      title: 'Dividendes et gains sur actions',
      allowed:
        'Dividendes et plus-values, moins les pertes et l’abattement de protection (skjermingsfradrag)',
      not_allowed: 'Sommes non retirées d’un compte d’épargne en actions',
    },
    no_allowance: {
      title: 'Abattement personnel',
      allowed: 'Toute personne vivant en Norvège',
    },
    no_flat: {
      title: 'Déduction minimale',
      allowed: 'Part du salaire ou de la pension à la place des frais professionnels réels',
    },
    no_north: {
      title: 'Déduction pour le Nord',
      allowed: 'Finnmark et Nord-Troms, avec aussi un taux réduit',
    },
    no_young: {
      title: 'Déduction pour jeunes actifs',
      allowed: 'Jeunes tirés au sort pour l’essai, moins avec un salaire plus élevé',
    },
    no_pension: {
      title: 'Crédit d’impôt sur les pensions',
      allowed: 'Pension publique de vieillesse, crédit dégressif selon son montant',
    },
    no_interest: {
      title: 'Intérêts d’emprunt',
      allowed:
        'Prêts immobiliers, étudiants, automobiles et à la consommation, et votre part du prêt d’une coopérative d’habitation',
      not_allowed: 'Remboursement du capital emprunté\nFrais de recouvrement',
    },
    no_childcare: {
      title: 'Garde d’enfants',
      allowed: 'Jardin d’enfants, accueil périscolaire ou assistante maternelle',
      not_allowed: 'Repas\nStages sportifs et colonies de vacances',
    },
    no_ips: {
      title: 'Épargne retraite (IPS)',
      allowed: 'Vos propres versements sur un compte IPS au plus tard le 31 décembre',
      not_allowed: 'Comptes ordinaires de fonds et d’actions',
    },
    no_donations: {
      title: 'Dons',
      allowed:
        'Dons d’argent à un organisme agréé, au moins 500 kr à un même organisme dans l’année',
      not_allowed: 'Dons en nature\nDons que l’organisme n’a pas déclarés',
    },
    no_work_costs: {
      title: 'Frais professionnels réels',
      allowed:
        'Outils, vêtements de travail, bureau à domicile ou déménagement professionnel si ces frais dépassent la déduction minimale',
      not_allowed:
        'Études pour obtenir un nouveau diplôme\nTrajets domicile-travail, qui ont leur propre ligne',
    },
    no_union: {
      title: 'Cotisations syndicales',
      allowed: 'Cotisations à un syndicat signataire d’une convention collective',
      not_allowed: 'Second plafond pour un deuxième syndicat',
    },
    no_travel: {
      title: 'Trajets et retours au domicile',
      allowed:
        'Trajet le plus court, tous modes de transport confondus\nPéages et ferries au-delà de 3 300 kr par an si la voiture fait gagner deux heures par jour',
      not_allowed: 'Stationnement\nMoins de 2,5 km à l’aller',
    },
    no_lodging: {
      title: 'Séjours professionnels',
      allowed:
        'Loyer et électricité sur le lieu où vous passez la nuit pour le travail\nRepas, uniquement là où vous ne pouvez pas cuisiner',
      not_allowed: 'Part prise en charge par votre employeur\nPlus de 24 mois au même endroit',
    },
    no_work_pension: {
      title: 'Retraite d’entreprise',
      allowed: 'Votre part retenue sur votre salaire',
      not_allowed: 'Part payée par votre employeur',
    },
    no_bsu: {
      title: 'Épargne logement (BSU)',
      allowed:
        'Dépôts au plus tard le 31 décembre, jusqu’à l’année de vos 33 ans, dans la limite de 300 000 kr au total',
      not_allowed: 'Année où vous êtes propriétaire d’un logement\nIntérêts produits par le compte',
    },
    dk_savings: {
      title: 'Intérêts perçus',
      allowed: 'Intérêts bancaires et intérêts des prêts que vous avez accordés',
      not_allowed: 'Dividendes, qui ont leur propre ligne',
    },
    dk_dividends: {
      title: 'Dividendes et gains sur actions',
      allowed: 'Dividendes et plus-values sur actions',
      not_allowed: 'Compte aktiesparekonto, soumis à un impôt distinct',
    },
    dk_personal: {
      title: 'Abattement personnel',
      allowed:
        'Tout le monde ; ce que vous n’utilisez pas va à votre conjoint\nCe que votre conjoint n’utilise pas n’est pas compté ici',
    },
    dk_employment: {
      title: 'Déduction pour activité',
      allowed:
        'Toutes les personnes qui travaillent, selon le salaire et les cotisations de retraite',
    },
    dk_job: {
      title: 'Déduction pour emploi',
      allowed: 'Toute personne dont les revenus du travail dépassent un seuil annuel',
    },
    dk_single_parent: {
      title: 'Déduction pour parent isolé',
      allowed: 'Parents isolés qui travaillent',
    },
    dk_senior: {
      title: 'Déduction pour seniors',
      allowed: 'Personnes qui travaillent dans les dernières années avant l’âge de la retraite',
    },
    dk_pension_extra: {
      title: 'Déduction retraite supplémentaire',
      allowed: 'Une part de vos cotisations de retraite et de celles de votre employeur',
    },
    dk_commute_extra: {
      title: 'Complément pour les trajets',
      allowed: 'Revenus modestes, en plus de la déduction pour trajets domicile-travail',
    },
    dk_interest_relief: {
      title: 'Allègement sur les intérêts',
      allowed: 'Intérêts nets que vous payez, dans la limite du plafond annuel',
    },
    dk_green: {
      title: 'Chèque vert',
      allowed: 'Jusqu’à deux enfants et retraités, sous condition de revenus modestes',
    },
    dk_pension: {
      title: 'Retraite privée (ratepension)',
      allowed: 'Vos propres versements sur une ratepension',
      not_allowed:
        'Aldersopsparing\nCe que votre salaire a déjà versé : une ratepension y utilise le même plafond',
    },
    dk_interest: {
      title: 'Intérêts d’emprunt',
      allowed: 'Prêts hypothécaires, bancaires et étudiants et crédits sur carte',
      not_allowed: 'Remboursement du capital emprunté\nIntérêts sur une dette fiscale',
    },
    dk_commuting: {
      title: 'Trajets domicile-travail',
      allowed:
        'Chaque jour travaillé, au-delà de 24 km aller-retour, quel que soit le transport\nAu-delà de 120 km par jour, saisissez la moitié des kilomètres\nDans une commune périphérique, tous les kilomètres comptent, à 3,51 kr (2,70 à partir de 2027)',
      not_allowed: 'Jours à domicile ou en arrêt maladie\nVoiture de fonction',
    },
    dk_union: {
      title: 'Cotisations syndicales',
      allowed: 'Cotisations ordinaires déclarées par votre syndicat',
      not_allowed: 'Part destinée à une a-kasse',
    },
    dk_akasse: {
      title: 'Assurance chômage',
      allowed: 'A-kasse, efterløn et fleksydelse',
      not_allowed: 'Cotisations syndicales',
    },
    dk_services: {
      title: 'Aide à domicile',
      allowed:
        'Main-d’œuvre pour le ménage, la garde d’enfants à domicile ou le jardinage, réglée par paiement électronique',
      not_allowed: 'Matériaux\nPaiements en espèces',
    },
    dk_renovation: {
      title: 'Rénovation énergétique',
      allowed:
        'Main-d’œuvre pour l’isolation, les fenêtres ou une pompe à chaleur, facturée par une entreprise inscrite à la TVA',
      not_allowed: 'Matériaux et construction neuve\nTravaux bénéficiant d’une subvention publique',
    },
    dk_exercise: {
      title: 'Sport et cours de musique',
      allowed:
        'Salle de sport commerciale, cours de yoga ou de musique si vous avez 30 ans ou plus',
      not_allowed: 'Clubs sportifs\nCours du soir subventionnés',
    },
    dk_work_costs: {
      title: 'Autres frais professionnels',
      allowed: 'Formations de maintien des compétences et livres professionnels',
      not_allowed: 'Vêtements courants et alimentation\nÉtudes complémentaires',
    },
    dk_travel: {
      title: 'Déplacements et double résidence',
      allowed: 'Repas et hébergement sur un lieu de travail temporaire pendant au moins 24 heures',
      not_allowed: 'Déplacements à la journée\nPart prise en charge par votre employeur',
    },
    dk_child_support: {
      title: 'Pension pour enfant',
      allowed: 'Part des versements prévus par accord écrit qui dépasse le montant mensuel',
      not_allowed: 'Enfant domicilié chez vous',
    },
    dk_spouse_support: {
      title: 'Pension versée à un ex-conjoint',
      allowed: 'Versements après une séparation ou un divorce',
      not_allowed: 'Versements pendant la vie commune',
    },
    dk_charity: {
      title: 'Dons',
      allowed: 'Associations caritatives et groupes religieux agréés disposant de votre numéro CPR',
      not_allowed: 'Cotisations\nAchats',
    },
    tr_contributions: {
      title: 'Sécurité sociale',
      allowed: 'Tous les salariés, dans la limite du plafond annuel',
    },
    tr_minimum_wage: {
      title: 'Exonération du salaire minimum',
      allowed: 'Impôt correspondant au salaire minimum, pour tous les salariés',
    },
    tr_disability: {
      title: 'Abattement pour handicap',
      allowed:
        'Selon le degré de handicap, pour vous ou une personne à charge\nAussi pour les professions libérales, hors commerçants tenant une comptabilité complète',
    },
    tr_rent_free: {
      title: 'Loyers exonérés',
      allowed:
        'Loyers des logements que vous donnez en location, un seul montant par an pour tous : jusqu’à ce montant, vous ne les déclarez pas\nPas pour un commerce ou un bureau',
    },
    tr_rent_costs: {
      title: 'Forfait de frais locatifs',
      allowed: 'Part fixe du loyer, sans reçus',
    },
    tr_insurance: {
      title: 'Assurance santé et prévoyance',
      allowed:
        'Assurance maladie, accidents, décès ou invalidité pour vous, votre conjoint et vos enfants',
      not_allowed: 'Retraite privée (BES)\nCouverture de l’année prochaine',
    },
    tr_life: {
      title: 'Assurance vie avec épargne',
      allowed: 'Primes pour vous, votre conjoint et vos enfants',
      not_allowed: 'Retraite privée (BES)',
    },
    tr_union: {
      title: 'Cotisations syndicales',
      allowed: 'Cotisations figurant sur votre fiche de paie ou un reçu syndical',
      not_allowed: 'Cotisations à d’autres associations',
    },
    tr_education: {
      title: 'Éducation',
      allowed:
        'École privée, crèche, cours, livres et transport scolaire, sur facture\nPour vous, votre conjoint et vos enfants de moins de 18 ans (25 ans s’ils font des études)',
      not_allowed:
        'Frais des universités publiques et des universités de fondation\nÉcoles à l’étranger',
    },
    tr_health: {
      title: 'Santé',
      allowed:
        'Consultations, analyses, chirurgie, médicaments, lunettes et lentilles, sur facture\nPour vous, votre conjoint et vos enfants de moins de 18 ans (25 ans s’ils font des études)',
      not_allowed: 'Soins à l’étranger',
    },
    tr_donations: {
      title: 'Dons',
      allowed:
        'Organismes publics, associations d’utilité publique et fondations exonérées d’impôt',
      not_allowed: 'Autres associations\nDons à des particuliers',
    },
    tr_donations_full: {
      title: 'Dons sans plafond',
      allowed:
        'Dons d’argent à Kızılay, Yeşilay ou Darülaceze\nÉcoles et hôpitaux publics et campagnes de l’AFAD',
      not_allowed: 'Écoles et cliniques privées\nCampagnes privées',
    },
    tr_bagkur: {
      title: 'Bağ-Kur',
      allowed: 'Cotisations payées pour vous-même dans l’année',
      not_allowed: 'Cotisations restant dues',
    },
    tr_export: {
      title: 'Services aux clients à l’étranger',
      allowed:
        'Bénéfices des prestations de logiciel, de conception, d’ingénierie ou de traitement de données pour un client à l’étranger, rapatriés en Turquie dans les délais',
      not_allowed: 'Services utilisés en Turquie',
    },
    ua_rent: {
      title: 'Loyers perçus',
      allowed: 'Loyer d’un logement ou d’un autre bâtiment, imposé à 5 %',
      not_allowed:
        'Terrain, imposé à 18 % : saisissez-le dans les autres revenus\nLoyer versé par une société ou un entrepreneur individuel, qui prélève déjà l’impôt',
    },
    ua_rent_before: {
      title: 'Loyers avant le 23 octobre 2026',
      allowed: 'Loyers immobiliers perçus sous l’ancien taux',
      not_allowed: 'Loyers perçus depuis cette date',
    },
    ua_benefit: {
      title: 'Allègement fiscal social (ПСП)',
      allowed: 'Montant exonéré chaque mois par votre employeur, sur votre attestation de revenus',
      not_allowed: 'Deux employeurs en même temps',
    },
    ua_education: {
      title: 'Éducation',
      allowed:
        'Frais d’une maternelle, d’une école, d’une école de musique ou de sport, d’un établissement professionnel ou d’une université d’Ukraine\nPour vous, votre conjoint, vos parents, vos enfants ou un enfant qui vous est confié',
      not_allowed: 'Écoles à l’étranger\nRésidences étudiantes',
    },
    ua_mortgage: {
      title: 'Intérêts hypothécaires',
      allowed:
        'Intérêts du prêt de votre résidence principale, limités à la part correspondant à 100 m² si la surface est supérieure',
      not_allowed:
        'Remboursement du capital emprunté\nRésidence secondaire\nIntérêts au-delà de la dixième année',
    },
    ua_life: {
      title: 'Assurance vie et retraite',
      allowed:
        'Votre contrat d’assurance vie d’au moins cinq ans, un fonds de pension ou un dépôt d’épargne retraite',
      not_allowed:
        'Assurance santé, auto ou voyage\nMois sans couverture : le plafond se calcule au mois',
    },
    ua_life_family: {
      title: 'Assurance vie et retraite familiale',
      allowed:
        'Contrats et cotisations de retraite pour votre conjoint, vos parents ou vos enfants',
      not_allowed:
        'Assurance santé, auto ou voyage\nMois sans couverture : le plafond se calcule au mois',
    },
    ua_rent_home: {
      title: 'Loyer',
      allowed: 'Logement que vous louez avec un bail en règle',
      not_allowed: 'Aide au logement versée par l’État',
    },
    ua_housing: {
      title: 'Logement abordable',
      allowed: 'Frais d’un logement relevant d’un programme public de logement abordable',
      not_allowed: 'єОселя, où seuls les intérêts comptent\nAchat immobilier ordinaire',
    },
    ua_fertility: {
      title: 'Traitement de l’infertilité',
      allowed: 'Procréation médicalement assistée, avec les reçus à votre nom',
      not_allowed: 'Médicaments et autres traitements',
    },
    ua_adoption: {
      title: 'Adoption',
      allowed: 'Frais de services publics et droits liés à l’adoption',
      not_allowed: 'Autres frais',
    },
    ua_vehicle: {
      title: 'Conversion d’un véhicule',
      allowed: 'Conversion de votre voiture au gaz ou au biocarburant',
      not_allowed: 'Conversion à l’électricité\nAchat ou réparation d’une voiture',
    },
    ua_donations: {
      title: 'Dons',
      allowed:
        'Dons d’argent ou en nature à un organisme inscrit au registre des organismes sans but lucratif',
      not_allowed:
        'Cartes bancaires personnelles de bénévoles\nComptes d’UNITED24 et de la Banque nationale',
    },
    br_flat: {
      title: 'Abattement forfaitaire',
      allowed: 'Pour tous, à la place de tous les autres allègements',
    },
    br_dependants: {
      title: 'Personnes à charge',
      allowed: 'Chaque personne à votre charge dans la déclaration complète',
    },
    br_senior: {
      title: 'Pension à partir de 65 ans',
      allowed: 'Une partie de chaque pension dès le mois de vos 65 ans',
    },
    br_reduction: {
      title: 'Réduction pour revenus modestes',
      allowed: 'Revenus modestes, avec annulation totale de l’impôt sous un seuil annuel',
    },
    br_inss: {
      title: 'INSS',
      allowed: 'Cotisations sociales retenues sur votre salaire ou payées par vous-même',
      not_allowed: 'INSS sur le 13e mois\nINSS d’un employé de maison',
    },
    br_health: {
      title: 'Santé',
      allowed:
        'Médecins, dentistes, psychologues, hôpitaux, analyses et assurances santé, pour vous et vos personnes à charge',
      not_allowed: 'Médicaments et vaccins hors facture d’hôpital\nRemboursements de l’assurance',
    },
    br_education: {
      title: 'Éducation',
      allowed:
        'Frais de scolarité, d’université, de formation technique et de troisième cycle, pour vous et vos personnes à charge',
      not_allowed:
        'Cours de langues, de musique et de sport\nLivres, uniformes et préparation aux examens',
    },
    br_pension: {
      title: 'Retraite privée (PGBL)',
      allowed:
        'Versements sur un PGBL ou votre part d’un régime d’entreprise\nUniquement si vous cotisez aussi à l’INSS ou à un régime de fonctionnaires ou en percevez une pension',
      not_allowed: 'VGBL\nPart de votre employeur',
    },
    br_alimony: {
      title: 'Pension alimentaire',
      allowed: 'Montant fixé par un tribunal ou par acte authentique',
      not_allowed: 'Versements volontaires\nEnfant également déclaré à charge',
    },
    br_funds: {
      title: 'Fonds jeunesse, seniors et culture',
      allowed:
        'Fonds officiels pour les enfants et les personnes âgées\nProjets culturels et de recyclage agréés',
      not_allowed:
        'Dons directs à une association caritative\nPartis politiques\nProjets Rouanet relevant de l’article 26, qui comptent en partie',
    },
    br_sport: {
      title: 'Projets sportifs',
      allowed: 'Projets agréés par le ministère des Sports',
      not_allowed: 'Adhésion à un club',
    },
    mx_exempt: {
      title: 'Salaire exonéré',
      allowed:
        'Part exonérée de votre prime de Noël, prime de vacances, participation aux bénéfices et rémunération des heures supplémentaires',
      not_allowed: 'Salaire ordinaire',
    },
    mx_blind: {
      title: 'Forfait de 35 % sur les loyers',
      allowed: 'Toute personne qui ne déduit pas ses frais réels',
    },
    mx_dividends: {
      title: 'Dividendes',
      allowed:
        'Dividendes de sociétés mexicaines\nExcluez la retenue supplémentaire de 10 %, qui est définitive',
      not_allowed: 'Plus-values sur actions cotées, imposées séparément',
    },
    mx_predial: {
      title: 'Taxe foncière',
      allowed: 'Predial du bien que vous mettez en location',
      not_allowed: 'Autres frais, couverts par le forfait de 35 %',
    },
    mx_medical: {
      title: 'Frais médicaux',
      allowed:
        'Médecins, dentistes, psychologues, nutritionnistes, hôpitaux et analyses, avec CFDI\nPour vous, votre conjoint, vos parents, vos enfants ou vos petits-enfants',
      not_allowed: 'Médicaments achetés en pharmacie\nPart payée par l’assureur',
    },
    mx_glasses: {
      title: 'Lunettes',
      allowed: 'Lunettes de vue avec description des verres sur le CFDI',
      not_allowed: 'Lunettes de soleil',
    },
    mx_insurance: {
      title: 'Assurance santé',
      allowed:
        'Primes de couverture médicale pour vous, votre conjoint, vos parents, vos enfants ou vos petits-enfants',
      not_allowed: 'Assurances vie et auto',
    },
    mx_mortgage: {
      title: 'Intérêts hypothécaires',
      allowed: 'Intérêts réels indiqués sur le relevé annuel de votre prêteur',
      not_allowed:
        'Remboursement du capital et intérêts nominaux\nLogement mis en location\nPart du prêt dépassant 750 000 UDIS, soit environ 6,5 millions $',
    },
    mx_bus: {
      title: 'Transport scolaire',
      allowed: 'Bus que l’école de votre enfant ou petit-enfant fait payer à tous les élèves',
      not_allowed: 'Transport facultatif et essence',
    },
    mx_funeral: {
      title: 'Obsèques',
      allowed:
        'Obsèques de votre conjoint, d’un parent, d’un grand-parent, d’un enfant ou d’un petit-enfant',
      not_allowed: 'Contrats payés avant les obsèques',
    },
    mx_donations: {
      title: 'Dons',
      allowed:
        'Organismes figurant sur la liste du SAT (donatarias autorizadas)\nLe plafond dépend des revenus de l’an dernier, estimés ici à partir de ceux de cette année',
      not_allowed: 'Dons à des particuliers',
    },
    mx_tuition: {
      title: 'École privée',
      allowed:
        'Mensualités du preescolar au bachillerato dans un établissement ayant le RVOE\nEnfant ayant changé de niveau dans l’année : le plafond le plus élevé',
      not_allowed: 'Inscription, livres et uniformes\nUniversité',
    },
    mx_retirement: {
      title: 'Épargne retraite',
      allowed: 'Épargne volontaire à long terme sur votre Afore ou plan de retraite personnel',
      not_allowed: 'Versements de votre employeur\nÉpargne que vous pouvez retirer avant 65 ans',
    },
    mx_savings: {
      title: 'Comptes d’épargne spéciaux',
      allowed: 'Comptes, assurances ou fonds relevant de l’article 185',
      not_allowed: 'Épargne ordinaire',
    },
    mx_disability: {
      title: 'Frais liés au handicap',
      allowed:
        'Traitements, soins infirmiers et appareils avec certificat attestant un taux d’au moins 50 %',
      not_allowed: 'Factures ne précisant pas le handicap',
    },
    in_standard: {
      title: 'Déduction forfaitaire',
      allowed: 'Toute personne percevant un salaire ou une pension',
    },
    in_repairs: {
      title: '30 % des loyers',
      allowed: 'Pour toute personne louant un logement, au titre des réparations et de l’assurance',
    },
    in_disability: {
      title: 'Handicap',
      allowed: 'Vous, avec certificat',
    },
    in_dependant_care: {
      title: 'Soins d’un proche handicapé',
      allowed:
        'Traitement, soins infirmiers, formation et rééducation que vous avez payés\nContrat d’assurance agréé en sa faveur',
      not_allowed: 'Proche sans certificat ou qui demande la déduction pour lui-même',
    },
    in_first_home_loan: {
      title: 'Intérêts en plus, premier logement',
      allowed:
        'Intérêts au-delà du plafond du prêt immobilier, pour un prêt accordé d’avril 2019 à mars 2022\nVotre premier logement, si sa valeur pour le droit de timbre ne dépasse pas 45 lakh ₹',
      not_allowed: 'Prêts accordés plus tard',
    },
    in_vehicle_loan: {
      title: 'Prêt pour véhicule électrique',
      allowed: 'Intérêts d’un prêt accordé d’avril 2019 à mars 2023',
      not_allowed: 'Remboursement du capital emprunté\nPrêts accordés plus tard',
    },
    in_rebate: {
      title: 'Réduction d’impôt',
      allowed:
        'Revenus modestes, avec exonération sous un seuil annuel plus élevé dans le nouveau régime',
    },
    in_savings: {
      title: 'Épargne et assurance (80C)',
      allowed:
        'EPF, PPF, ELSS, NSC, Sukanya et dépôt défiscalisé de 5 ans\nAssurance vie, scolarité de deux enfants et capital remboursé sur un prêt immobilier',
      not_allowed: 'Part de l’employeur dans l’EPF\nAssurance vie de vos parents',
    },
    in_rent: {
      title: 'Loyer',
      allowed:
        'Logement que vous louez et habitez, avec quittances de loyer\nLoyer versé à un parent propriétaire du logement',
      not_allowed:
        'Logement vous appartenant ou appartenant à votre conjoint ou enfant dans votre lieu de résidence\nAbsence du PAN du bailleur pour un loyer dépassant 1 lakh ₹',
    },
    in_health: {
      title: 'Assurance santé',
      allowed:
        'Primes pour vous, votre conjoint et vos enfants, non en espèces\nBilans de santé, jusqu’à 5 000 ₹\nFrais médicaux d’une personne de 60 ans ou plus sans assurance',
      not_allowed: 'Couverture payée par votre employeur\nBeaux-parents, frères et sœurs',
    },
    in_health_parents: {
      title: 'Assurance santé des parents',
      allowed:
        'Primes pour vos parents, non en espèces\nFrais médicaux d’un parent de 60 ans ou plus sans assurance',
      not_allowed: 'Beaux-parents',
    },
    in_home_loan: {
      title: 'Intérêts du prêt immobilier',
      allowed:
        'Intérêts du prêt pour le logement que vous habitez, une fois la construction achevée',
      not_allowed:
        'Capital remboursé, à déclarer en épargne (80C)\nAu-delà de 30 000 ₹ pour des réparations ou pour un logement achevé plus de cinq ans après le prêt',
    },
    in_municipal_tax: {
      title: 'Taxe municipale',
      allowed: 'Taxe foncière payée dans l’année pour le logement que vous louez à un tiers',
      not_allowed: 'Charges de copropriété et réparations, couvertes par les 30 %',
    },
    in_let_interest: {
      title: 'Intérêts du prêt du logement loué',
      allowed: 'Intérêts du prêt pour le logement que vous mettez en location',
      not_allowed: 'Remboursement du capital emprunté',
    },
    in_nps: {
      title: 'Complément NPS',
      allowed: 'Vos propres versements au NPS en plus de la déduction 80C',
      not_allowed: 'Sommes déjà comptées au titre de la déduction 80C\nPart de votre employeur',
    },
    in_nps_employer: {
      title: 'NPS de l’employeur',
      allowed: 'Versements de votre employeur sur votre NPS, dans les deux régimes',
      not_allowed: 'Vos propres versements',
    },
    in_education_loan: {
      title: 'Intérêts du prêt étudiant',
      allowed:
        'Intérêts d’un prêt bancaire pour des études après la 12e année\nPendant huit ans au maximum',
      not_allowed: 'Remboursement du capital emprunté\nPrêts familiaux',
    },
    in_deposit_interest: {
      title: 'Intérêts des dépôts',
      allowed:
        'Intérêts de comptes d’épargne déjà inclus dans vos autres revenus\nDès 60 ans, tous les intérêts des dépôts',
      not_allowed: 'Dépôts à terme avant 60 ans\nObligations',
    },
    in_illness: {
      title: 'Maladie grave',
      allowed:
        'Cancer, insuffisance rénale et autres maladies figurant sur la liste, sur ordonnance d’un spécialiste\nPour vous ou une personne à charge, y compris un parent',
      not_allowed: 'Maladie ordinaire\nPart payée par l’assurance',
    },
    in_donations: {
      title: 'Dons',
      allowed: 'Associations caritatives agréées, par voie bancaire, avec Form 114',
      not_allowed: 'Dons en espèces dépassant 2 000 ₹\nObjets et denrées alimentaires',
    },
    in_donations_full: {
      title: 'Dons aux fonds nationaux',
      allowed: 'PM CARES et fonds de secours du Premier ministre et des ministres en chef',
      not_allowed: 'Dons en espèces dépassant 2 000 ₹',
    },
    in_professional_tax: {
      title: 'Taxe professionnelle',
      allowed: 'Taxe de l’État retenue sur votre salaire',
      not_allowed: 'Impôt sur le revenu et EPF',
    },
    in_child_allowance: {
      title: 'Indemnités pour enfants',
      allowed:
        'Indemnités de l’employeur pour deux enfants, jusqu’à 3 000 ₹ par mois et par enfant pour l’école et 9 000 ₹ pour l’internat',
      not_allowed: 'Frais de scolarité sans indemnité',
    },
    cn_basic: {
      title: 'Déduction de base',
      allowed: 'Pour tous, pour l’année entière',
    },
    cn_children: {
      title: 'Enfants',
      allowed: 'Chaque enfant, de la naissance à la fin des études à temps plein, par mois',
    },
    cn_elders: {
      title: 'Parents de 60 ans ou plus',
      allowed: 'Un seul montant pour les deux parents, à partager avec vos frères et sœurs',
    },
    cn_rent: {
      title: 'Loyer',
      allowed: 'Forfait selon la ville, quel que soit le loyer',
    },
    cn_loan: {
      title: 'Prêt pour un premier logement',
      allowed: 'Forfait mensuel, quels que soient les intérêts',
    },
    cn_study: {
      title: 'Formation continue',
      allowed:
        'Cursus diplômant en Chine, par mois\nCertificat figurant sur la liste officielle, une seule fois',
    },
    cn_bonus: {
      title: 'Prime de fin d’année',
      allowed:
        'Prime versée une fois par an (全年一次性奖金), imposée séparément si c’est plus avantageux',
      not_allowed: 'Primes mensuelles et trimestrielles, à inclure dans le salaire',
    },
    cn_contributions: {
      title: 'Assurances sociales et logement',
      allowed:
        'Votre part des cotisations de retraite, maladie, chômage et du fonds pour le logement\nLes taux varient selon la ville. Reprenez le montant de votre fiche de paie',
      not_allowed: 'Part de votre employeur',
    },
    cn_pension: {
      title: 'Retraite individuelle',
      allowed: 'Versements de l’année sur votre compte 个人养老金',
      not_allowed: 'Autres produits de retraite',
    },
    cn_illness: {
      title: 'Maladie grave',
      allowed:
        'Frais à votre charge figurant sur la liste de l’assurance publique\nPour vous, votre conjoint ou vos enfants de moins de 18 ans, une personne à la fois',
      not_allowed: 'Frais hors liste\nFactures de vos parents',
    },
    cn_health_insurance: {
      title: 'Assurance santé défiscalisée',
      allowed: 'Contrat portant un code fiscal (税优识别码)',
      not_allowed: 'Toute autre assurance santé',
    },
    cn_annuity: {
      title: 'Retraite d’entreprise',
      allowed:
        'Votre part des cotisations à une rente d’entreprise ou professionnelle, sur un salaire plafonné à trois fois le salaire moyen de votre ville',
      not_allowed: 'Part de votre employeur',
    },
    cn_donations: {
      title: 'Dons',
      allowed:
        'Par l’intermédiaire d’une association caritative agréée ou d’une administration, avec reçu',
      not_allowed: 'Dons directs à un particulier',
    },
    nz_earner: {
      title: 'Independent Earner Tax Credit',
      allowed: 'Revenus moyens, sans crédits d’impôt familiaux ni prestation',
    },
    nz_donations: {
      title: 'Dons',
      allowed:
        'Écoles, jardins d’enfants, Églises et associations caritatives agréées, au moins 5 $ par don\nMontant versé même si vous ne devez aucun impôt',
      not_allowed:
        'Frais de scolarité et de cours, billets de tombola et dons en nature\nDons par retenue sur salaire',
    },
    nz_family_boost: {
      title: 'FamilyBoost',
      allowed: 'Frais d’un centre agréé de la petite enfance, à déclarer chaque trimestre',
      not_allowed: 'Frais couverts par la Childcare Subsidy\nDons au centre',
    },
    nz_income_protection: {
      title: 'Assurance perte de revenus',
      allowed: 'Assurance dont les indemnités sont imposables',
      not_allowed: 'Assurance vie',
    },
    nz_tax_agent: {
      title: 'Conseiller fiscal',
      allowed: 'Honoraires de préparation de votre déclaration\nIntérêts versés à Inland Revenue',
      not_allowed: 'Pénalités',
    },
    nz_investment_costs: {
      title: 'Frais de placement',
      allowed:
        'Intérêts d’un prêt pour acheter des actions\nCommissions sur les intérêts ou dividendes',
      not_allowed: 'Frais bancaires et intérêts du prêt immobilier',
    },
    nz_imputation: {
      title: 'Crédits d’impôt sur dividendes',
      allowed:
        'Crédits sur les dividendes néo-zélandais, à inclure aussi dans vos autres revenus\nJamais versés : le reste est reporté à l’année suivante',
      not_allowed: 'Dividendes étrangers',
    },
    jp_disaster: {
      title: 'Déblaiement après sinistre',
      allowed:
        'Déblaiement et réparations dans l’année suivant une tempête, un séisme ou des dégâts dus à la neige',
      not_allowed: 'Part payée par l’assurance',
    },
    th_gpf: {
      title: 'Retraite des fonctionnaires (GPF)',
      allowed: 'Vos propres cotisations de fonctionnaire (กบข.)',
      not_allowed: 'Cotisations de l’État',
    },
    th_spouse_life: {
      title: 'Assurance vie du conjoint',
      allowed:
        'Contrat d’au moins dix ans pour un conjoint sans revenus si vous avez été mariés toute l’année',
      not_allowed: 'Conjoint ayant des revenus, qui demande lui-même l’allègement',
    },
    de_spouse_work: {
      title: 'Frais professionnels du conjoint',
      allowed:
        'Trajets domicile-travail, jours de télétravail, matériel et formations de l’autre personne figurant sur votre déclaration',
      not_allowed: 'Vos propres frais, qui ont leurs propres lignes',
    },
    de_riester: {
      title: 'Contrat Riester',
      allowed:
        'Vos propres versements, hors aides de l’État\nUn contrat d’avant 2027 : les plus récents ont d’autres plafonds, non calculés ici',
      not_allowed: 'Contrat sans certificat\nRetraite de base (Rürup)',
    },
    pl_internet_last: {
      title: 'Internet, deuxième année',
      allowed: 'Internet fixe ou mobile sur facture si votre première demande portait sur 2026',
      not_allowed: 'Première demande, l’allègement ayant pris fin\nRouteur et installation',
    },
    fr_spouse_costs: {
      title: 'Frais réels du conjoint',
      allowed:
        'Trajets domicile-travail selon le barème officiel\nRepas hors du domicile, vêtements professionnels et formations',
      not_allowed:
        'Au-delà de 40 km par trajet sans justification\nFrais remboursés par l’employeur',
    },
    mx_subsidy: {
      title: 'Aide à l’emploi',
      allowed: 'Mois où l’aide pour bas salaire figure sur vos fiches de paie',
      not_allowed: 'Mois de salaire plus élevé',
    },
    mx_business_income: {
      title: 'Revenus d’activité',
      allowed: 'Honoraires et ventes avec CFDI',
      not_allowed: 'Revenus relevant du RESICO, qui a sa propre déclaration',
    },
    ph_donations_full: {
      title: 'Dons intégralement déductibles',
      allowed: 'Projets prioritaires de l’État\nONG agréées dont le certificat l’indique',
      not_allowed: 'Autres dons aux associations caritatives agréées',
    },
    es_disabled_family: {
      title: 'Handicap dans la famille',
      allowed:
        'Chacun de vos enfants ou parents ayant un certificat si vous travaillez ou percevez une prestation\nLa moitié chacun pour les enfants que les deux parents déclarent\nMontant versé même si vous ne devez aucun impôt',
    },
    us_scholarship: {
      title: 'Dons pour des bourses scolaires',
      allowed: 'Dons d’argent à un organisme de bourses figurant sur la liste de votre État',
      not_allowed:
        'Dons dans un État non participant\nMême don déjà déclaré au titre des dons\nPart déjà rendue par un crédit d’impôt de l’État',
    },
    id_borne: {
      title: 'Impôt payé par l’État',
      allowed:
        'Salaire de 10 millions Rp maximum par mois dans les secteurs concernés\nVotre employeur ajoute le montant à votre salaire',
    },
    kr_insurance_disabled: {
      title: 'Assurance spéciale handicap',
      allowed: 'Contrat réservé aux personnes handicapées, pour vous ou une personne à charge',
      not_allowed: 'Même prime déjà comptée plus haut',
    },
    kr_religious: {
      title: 'Dons religieux',
      allowed: 'Églises, temples et autres organismes religieux',
      not_allowed: 'Offrandes sans reçu',
    },
    se_rental_income: {
      title: 'Loyers',
      allowed:
        'Loyers de votre maison ou résidence de vacances, avec exonération de 40 000 kr et d’un cinquième du loyer',
      not_allowed: 'Appartement en coopérative, où la redevance mensuelle remplace le cinquième',
    },
    ie_widowed_parent: {
      title: 'Crédit pour parent veuf',
      allowed: 'Parent vivant avec un enfant dans les cinq années suivant le décès de son conjoint',
    },
    it_pay_bonus: {
      title: 'Primes pour bas salaires',
      allowed:
        'Salariés qui n’ont pas reçu ces primes dans leur paie\nVersé même si vous ne devez aucun impôt',
    },
    de_alimony: {
      title: 'Pension versée à un ex-conjoint',
      allowed:
        'Pension alimentaire, avec son accord sur l’Anlage U\nSon assurance maladie de base s’y ajoute, non comptée ici',
      not_allowed: 'Pension pour enfant',
    },
    it_alimony: {
      title: 'Pension versée à un ex-conjoint',
      allowed: 'Versements périodiques fixés par un tribunal',
      not_allowed: 'Pension pour enfant\nVersement unique en capital',
    },
    it_disabled_care: {
      title: 'Soins liés au handicap',
      allowed:
        'Personnel infirmier, thérapeutes, auxiliaires de vie, médecins de famille et médicaments, pour vous ou vos proches parents',
      not_allowed: 'Spécialistes et chirurgie, à déclarer dans les frais médicaux',
    },
    it_music: {
      title: 'Musique pour les enfants',
      allowed:
        'Conservatoires, chorales, orchestres et écoles de musique enregistrées, de 5 à 18 ans',
      not_allowed: 'Cours particuliers\nRevenus supérieurs à 36 000 €',
    },
    it_agent: {
      title: 'Agent immobilier',
      allowed: 'Honoraires pour l’achat de votre résidence principale',
      not_allowed: 'Logement mis en location ou résidence secondaire',
    },
    it_funeral: {
      title: 'Obsèques',
      allowed: 'Obsèques de toute personne, dans la limite du plafond par défunt',
      not_allowed: 'Sépulture achetée à l’avance',
    },
    it_aids: {
      title: 'Aides techniques au handicap',
      allowed: 'Fauteuils roulants, élévateurs, téléphones ou ordinateurs facilitant l’autonomie',
      not_allowed: 'Travaux également déclarés au titre de la rénovation',
    },
    ca_caregiver: {
      title: 'Montant pour aidants naturels',
      allowed: 'Un enfant handicapé ou un proche adulte qui dépend de vous',
    },
    any_business_income: {
      title: 'Revenus de l’activité',
      allowed:
        'Règlements des clients, ventes et commissions\nToutes les recettes de votre activité dans l’année',
      not_allowed: 'Votre salaire\nEmprunts et apports personnels',
    },
    br_business_expense: {
      title: 'Dépenses de l’activité',
      allowed: 'Loyer, électricité, téléphone, fournitures et personnel pour votre travail',
      not_allowed:
        'Carburant, transport et stationnement, sauf si vous êtes représentant de commerce\nMatériel et crédit-bail\nDépenses personnelles',
    },
    fr_rental_expense: {
      title: 'Dépenses locatives',
      allowed:
        'Réparations, améliorations d’un logement, assurance, taxe foncière et frais d’agence\nIntérêts du prêt, dans la limite du loyer',
      not_allowed:
        'Intérêts du prêt au-delà du loyer : ils attendent les loyers suivants\nConstruction ou agrandissement\nRemboursement du capital emprunté',
    },
    br_rental_expense: {
      title: 'Dépenses locatives',
      allowed:
        'Taxe foncière (IPTU) et charges de copropriété que vous avez payées\nFrais d’agence, de plateforme et de recouvrement',
      not_allowed:
        'Réparations, assurance et travaux d’amélioration\nIntérêts et remboursement du prêt',
    },
    tr_business_income: {
      title: 'Revenus de l’activité',
      allowed:
        'Règlements des clients, ventes et commissions\nToutes les recettes de votre activité dans l’année',
      not_allowed:
        'Votre salaire\nBénéfices au régime simplifié (basit usul)\nRevenus de contenus en ligne ou d’applications versés sur le compte bancaire qui retient 15 %',
    },
    tr_rental_expense: {
      title: 'Dépenses locatives',
      allowed:
        'Réparations, assurance, taxe foncière et frais d’agence\n5 % du prix d’achat d’un seul logement loué, pendant cinq ans, et le loyer du logement où vous vivez, dans la limite des loyers perçus',
      not_allowed: 'Intérêts du prêt\nTravaux d’amélioration',
    },
    any_business_expense: {
      title: 'Dépenses de l’activité',
      allowed:
        'Frais exclusivement liés à l’activité\nLogiciels, fournitures, publicité et déplacements chez les clients',
      not_allowed: 'Dépenses personnelles\nAmendes',
    },
    no_rental_income: {
      title: 'Loyers',
      allowed:
        'Loyers d’un bien que vous n’habitez pas\nLocations de moins de 30 jours de votre logement ou résidence de vacances : saisissez 85 % de la part au-delà de 15 000 kr, sans dépenses',
      not_allowed:
        'Partie de votre logement louée plus longtemps, si vous en occupez au moins la moitié : ce loyer est exonéré',
    },
    any_rental_income: {
      title: 'Revenus locatifs',
      allowed: 'Loyers perçus dans l’année',
      not_allowed: 'Dépôts de garantie remboursables\nProduit de la vente du bien',
    },
    vn_rental_income: {
      title: 'Revenus locatifs',
      allowed: 'Loyers perçus dans l’année',
      not_allowed:
        'Séjours de courte durée, à déclarer comme une activité\nDépôts de garantie remboursables',
    },
    cn_rental_income: {
      title: 'Revenus locatifs',
      allowed: 'Loyers perçus dans l’année, moins les taxes payées sur ces loyers',
      not_allowed: 'Dépôts de garantie remboursables\nProduit de la vente du bien',
    },
    cn_repairs: {
      title: 'Réparations du bien loué',
      allowed: 'Réparations avec facture, jusqu’à 800 ¥ par mois',
      not_allowed: 'Travaux d’amélioration et mobilier',
    },
    ie_rental_expense: {
      title: 'Dépenses locatives',
      allowed: 'Réparations, assurance, frais d’agence et du RTB, intérêts du prêt',
      not_allowed: 'Local Property Tax\nRemboursement du capital emprunté\nTravaux d’amélioration',
    },
    any_rental_expense: {
      title: 'Dépenses locatives',
      allowed: 'Réparations, assurance, taxe foncière et frais d’agence',
      not_allowed: 'Remboursements de prêt, sauf intérêts déductibles\nTravaux d’amélioration',
    },
  },
};

export default fr;
