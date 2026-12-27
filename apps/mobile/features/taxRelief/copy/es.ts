const es = {
  countries: {
    MY: 'Malasia',
    SG: 'Singapur',
    ID: 'Indonesia',
    PH: 'Filipinas',
    TH: 'Tailandia',
    VN: 'Vietnam',
    BN: 'Brunéi',
    IN: 'India',
    HK: 'Hong Kong',
    TW: 'Taiwán',
    CN: 'China',
    JP: 'Japón',
    KR: 'Corea del Sur',
    AU: 'Australia',
    NZ: 'Nueva Zelanda',
    GB: 'Reino Unido',
    IE: 'Irlanda',
    US: 'Estados Unidos',
    CA: 'Canadá',
    DE: 'Alemania',
    FR: 'Francia',
    NL: 'Países Bajos',
    ES: 'España',
    IT: 'Italia',
    PT: 'Portugal',
    PL: 'Polonia',
    SE: 'Suecia',
    NO: 'Noruega',
    DK: 'Dinamarca',
    TR: 'Turquía',
    UA: 'Ucrania',
    AE: 'Emiratos Árabes Unidos',
    SA: 'Arabia Saudí',
    BR: 'Brasil',
    MX: 'México',
  },
  year_hint: 'Ingresos del {{start}} al {{end}}',
  estimated: 'Estimación',
  apart: 'Tributa aparte',
  nothing_title: 'En {{country}} no hay impuesto sobre la renta de las personas físicas',
  nothing_body: 'No hay desgravaciones que solicitar ni declaración que presentar.',
  non_resident:
    'Los no residentes tributan según otras normas y, en general, no pueden aplicar estas desgravaciones, así que no hay nada que seguir.',
  withheld: 'Impuesto retenido ({{withheld}})',
  paid_yourself: 'Impuesto que pagaste directamente',
  bank_tax: 'Impuesto que retuvo el banco o que pagaste',
  income_hint:
    'En tu {{document}}, «{{salary}}» es tu salario y «{{withheld}}» es el impuesto retenido.',
  prefilled:
    'Rellenado con {{count}} entradas de salario de {{year}}. Sustituye el importe por «{{salary}}» de tu {{document}}, tu salario antes de impuestos.',
  add_paid: 'Añade las retenciones de tu nómina para ver tu devolución.',
  statement_hint: 'No hace falta recibo. Usa tu {{document}} o tu extracto anual.',
  other_income:
    'Intereses, dividendos, regalías y otros ingresos que declares junto con tu salario.',
  other_income_apart:
    'Regalías, ingresos del extranjero y otros ingresos que tributen junto con tu salario. Excluye los intereses y dividendos, que tributan aparte.',
  deductions: 'Deducciones de la base imponible',
  credits: 'Créditos fiscales',
  gives_income: '{{amount}} menos de renta imponible',
  gives_tax: '{{amount}} menos de impuesto',
  amount_placeholder: 'p. ej. extracto anual',
  disclaimer:
    'Solo estimaciones, según las normas publicadas por {{authority}}. Tax Relief no presenta la declaración por ti ni sustituye el asesoramiento fiscal.',
  summary_other: 'Negocio y alquiler',
  summary_footer:
    'Estimación de Money2Time. Compruébala con tu {{document}} y tus extractos anuales.',
  hk_provisional: 'Impuesto provisional ya pagado',
  hk_other_income:
    'Una pensión y otros ingresos que tributen como tu salario. Los intereses, los dividendos y las ganancias por acciones no tributan: exclúyelos.',
  tw_other_income:
    'La parte sujeta a impuestos de una pensión y otros ingresos de tu declaración, también los de tu cónyuge. De los honorarios por escritos y conferencias cuenta el 70 % de lo que supere NT$180,000. Los intereses y los dividendos tienen sus propias filas.',
  de_other_income:
    'La parte sujeta a impuestos de una pensión (Besteuerungsanteil) menos 102 €, regalías e ingresos del extranjero. Excluye los intereses y dividendos, que tributan aparte.',
  kr_other_income:
    'Una pensión pública tras aplicar su deducción (연금소득공제), regalías y otros ingresos que tributen junto con tu salario. Excluye los intereses y dividendos, que tributan aparte.',
  th_other_income:
    'Regalías, ingresos del extranjero y otros ingresos que tributen junto con tu salario. Una pensión se incluye en el salario. Excluye los intereses y dividendos, que tributan aparte.',
  pensions_income:
    'Pensiones, ingresos del extranjero y otros ingresos que tributen junto con tu salario. Excluye los intereses y dividendos, que tributan aparte.',
  pt_other_income: 'Pensiones. Excluye los intereses y dividendos: tributan aparte.',
  pension_free_income:
    'Ingresos del extranjero y otros ingresos que tributen junto con tu salario. Excluye la pensión pública, que no tributa, y los intereses y dividendos, que tributan aparte.',
  tr_other_income:
    'Ingresos del extranjero y otros que tributen junto con tu salario, y la mitad de tus dividendos cuando esa mitad supere un límite anual (400.000 ₺ en 2026). Excluye una pensión pública, que no tributa, y los intereses, que tributan aparte.',
  ua_income_abroad:
    'Ingresos del extranjero y cualquier otro que tribute junto con tu sueldo, que hay que declarar antes del 30 de abril. Excluye una pensión pública, que no tributa, y los intereses y dividendos, que tributan aparte.',
  payment_dates: 'Si pagas el impuesto a plazos',
  other_dates: 'Otras fechas',
  vn_rent_return: 'Declaración de alquileres (01/BĐS)',
  vn_employer: 'Tu empleador hace la liquidación por ti',
  vn_business_return: 'Declaración del negocio (02/CNKD-TNCN-QTT)',
  cn_business_return: 'Declaración de un negocio (经营所得 B表)',
  gb_register: 'Avisa a HMRC si no presentaste la declaración el año pasado',
  instalment: 'Plazo {{n}} de {{count}}',
  interim: 'Pago a cuenta',
  th_half_year: 'Declaración semestral (ภ.ง.ด.94)',
  gb_other_income:
    'Pensiones, prestaciones y otros ingresos sujetos a impuestos que declares. Los intereses y los dividendos tienen sus propias filas. Excluye las ISA.',
  ie_other_income:
    'Ingresos del extranjero y otros ingresos que declares. La pensión de un empleo se incluye en el salario y la pensión pública tiene su propia pregunta. Excluye los intereses de depósitos, ya que el DIRT es definitivo.',
  us_other_income:
    'Pensiones, parte sujeta a impuestos de Social Security, prestación por desempleo y otros ingresos que declares. Los intereses y los dividendos tienen sus propias filas.',
  us_estimated: 'Impuesto estimado ya pagado',
  au_other_income:
    'Intereses, dividendos con sus franking credits, pensiones y prestaciones sujetas a impuestos y parte gravada de las ganancias patrimoniales.',
  ca_other_income:
    'Intereses, pensiones, la mitad de tus ganancias patrimoniales y los dividendos por el importe sujeto a impuestos que figure en tus certificados.',
  fr_other_income:
    'Pensiones y pagos de manutención que hayas recibido. El 10 % de las pensiones se descuenta automáticamente. Excluye los intereses y dividendos, que tributan aparte.',
  nl_other_income:
    'Pensiones públicas y de otro tipo, prestaciones y pensión alimenticia de tu pareja que hayas recibido; la cotización sanitaria sobre la pensión alimenticia no se cuenta aquí. Excluye los ahorros e inversiones: tributan aparte, en la casilla 3.',
  es_other_income:
    'Otras rentas de la base imponible general, incluida la imputación de rentas inmobiliarias por una segunda vivienda. Las pensiones y la prestación por desempleo se incluyen en el salario. Los intereses y dividendos tienen su propia fila.',
  id_other_income:
    'Regalías, alquiler de vehículos, ingresos del extranjero y otros ingresos que declares. Excluye las rentas sujetas a un impuesto definitivo, como los intereses bancarios y dividendos.',
  ph_other_income:
    'Otros ingresos que declares. Excluye los intereses bancarios y dividendos, cuyo impuesto es definitivo.',
  se_other_income:
    'Pensiones y otros ingresos del trabajo que declares. Hay una pregunta específica sobre las prestaciones por enfermedad y por permiso parental y una fila para intereses y dividendos.',
  no_other_income:
    'Pensiones de Nav o de un empleador. La prestación por discapacidad y el AAP van en el salario. Los intereses y dividendos tienen cada uno su fila. Aquí no se calcula el impuesto sobre el patrimonio.',
  dk_other_income:
    'Pensiones, prestaciones, SU y otros ingresos sin AM-bidrag. Los intereses, dividendos y ganancias tienen sus propias filas.',
  br_other_income:
    'Pensiones y otros ingresos sujetos a impuestos. Excluye la paga extra de fin de año, la participación en beneficios y los dividendos, que tributan aparte. Si superas los 600.000 R$ anuales incluidos los dividendos, podrías tener que pagar un impuesto mínimo que aquí no se calcula.',
  mx_other_income:
    'Intereses reales de la constancia anual de tu banco y otros ingresos que declares. De las pensiones solo cuenta lo que supere 15 UMA diarias, unos $53,500 al mes. Los dividendos tienen su propia fila.',
  in_other_income:
    'Intereses, dividendos y una pensión familiar menos un tercio, hasta 25.000 ₹ (15.000 ₹ en el régimen antiguo). Una pensión de tu empleador va en el salario. Excluye ganancias de capital, lotería y criptomonedas.',
  cn_other_income:
    'Parte sujeta a impuestos de los honorarios de autor (56 %) y las regalías (80 %). Si solo elegiste «Alquiler», elige también «Negocio o freelance» con «Honorarios por servicios»: solo así cuentan tus desgravaciones. Excluye los intereses y dividendos, que tributan en origen.',
  nz_other_income:
    'NZ Super, intereses, dividendos con sus créditos por imputación e ingresos como contratista. Excluye los ingresos de PIE y KiwiSaver, que tributan aparte.',
  jp_other_income:
    'Pensiones públicas tras aplicar su deducción (公的年金等控除), menos otros 100.000 ¥ si además tienes salario, regalías y otros ingresos que tributen junto con tu salario. Excluye los intereses y dividendos, que tributan aparte.',
  section: {
    donations: 'Donaciones',
  },
  section_note: {
    donations: 'Guarda el recibo oficial de cada donación.',
  },
  rules: {
    off_income: 'Se resta de tus ingresos antes de calcular el impuesto.',
    part_off_income:
      'Se resta el {{percent}} de este importe de tus ingresos antes de calcular el impuesto.',
    scale_off_income:
      'Se resta de tus ingresos según una escala oficial antes de calcular el impuesto.',
    off_tax: 'Se resta directamente de tu impuesto.',
    no_cash: 'Solo cuenta si se paga con tarjeta o transferencia.',
    part_off_tax: 'El {{percent}} de este importe se resta de tu impuesto.',
    scale_off_tax: 'Se resta de tu impuesto según una escala oficial.',
    per_day: '{{amount}} por día.',
    per_hour: '{{amount}} por hora.',
    per_km: '{{amount}} por kilómetro.',
    per_mile: '{{amount}} por milla.',
    refundable: 'Lo cobras aunque no tengas que pagar impuestos.',
    above: 'Solo cuenta lo que supere {{amount}}.',
    above_share: 'Solo cuenta lo que supere el {{percent}} de tus ingresos.',
    above_lower:
      'Solo cuenta lo que supere {{amount}} o, si es menor, el {{percent}} de tus ingresos.',
    above_formula: 'Solo cuenta lo que supere un umbral que depende de tus ingresos.',
    up_to_share: 'Hasta el {{percent}} de tus ingresos.',
    follows_income: 'El límite depende de tus ingresos.',
    shares: 'Comparte un mismo límite con {{name}}.',
    each_child: 'Cada hijo tiene su propio límite. Excluye lo que lo supere.',
    each_person: 'Cada persona tiene su propio límite. Excluye lo que lo supere.',
    beats:
      'Ahorras cuando estos gastos suman más de {{amount}}, el importe que ya se te descuenta.',
    estimated: 'Se estima a partir de tu salario hasta que añadas el importe real.',
    both: 'Suma tu importe y el de tu cónyuge.',
    group: 'Comparten un límite de {{cap}}.',
    on_return: 'En tu declaración figura como {{name}}',
    cn_repairs: 'Se resta del alquiler antes de calcular su impuesto.',
    gb_pension:
      'Tu entidad solicita la devolución al tipo básico y la añade a tu aportación. Aquí recuperas lo que pagas por encima de ese tipo.',
    gb_gift_aid:
      'La entidad benéfica solicita la devolución al tipo básico y la añade a tu donación. Aquí recuperas lo que pagas por encima de ese tipo.',
    ca_credit: 'Se resta de tu impuesto aplicando los tipos federal y provincial más bajos.',
    fr_real_costs: 'Sustituye a la deducción del 10 % de tu salario si supera ese importe.',
    pt_union: 'Se resta de tus ingresos el doble del importe.',
    pt_self_social:
      'Se resta de los ingresos de tu negocio la parte que supere el 10 % de tu facturación.',
    se_on_invoice:
      'Ya se descontó en la factura, así que no cambia tu devolución. Sigue contando para el límite anual.',
    dk_local:
      'Se resta de tus ingresos al calcular los impuestos municipal y eclesiástico, así que ahorras cerca de una cuarta parte del importe.',
    dk_interest:
      'Se resta de tus ingresos al calcular los impuestos municipal y eclesiástico. Además, tienes un pequeño crédito fiscal con un límite anual.',
    ph_payroll: 'Tu empleador ya lo ha excluido de tu salario sujeto a impuestos.',
    br_full_tax:
      'Se resta de tu impuesto en la declaración completa si tus deducciones suman más que el descuento fijo del 20 %.',
    br_full:
      'Cuenta en la declaración completa si tus deducciones suman más que el descuento fijo del 20 %.',
    in_old: 'Solo cuenta en el régimen antiguo. Se aplica el más favorable de los dos.',
    in_rent:
      'Solo cuenta en el régimen antiguo la parte del alquiler que supere el 10 % de tu salario, hasta un límite.',
    de_riester:
      'Se resta de tus ingresos si ahorras más que con las ayudas estatales. En ese caso, se recupera el importe de las ayudas.',
  },
  extras: {
    surcharge: 'Recargo',
    local: 'Impuesto local sobre la renta',
    church: 'Impuesto eclesiástico',
    social: 'Cotizaciones sociales',
    hk_property: 'Impuesto sobre la propiedad',
    hk_profits: 'Impuesto sobre beneficios',
    business_tax: 'Impuesto sobre tu negocio',
    rental_tax: 'Impuesto sobre tu alquiler',
    jp_surtax: 'Recargo de reconstrucción',
    tw_dividends: 'Impuesto del 28 % sobre dividendos',
    gb_class4: 'National Insurance de clase 4',
    gb_child_benefit: 'Recargo por Child Benefit',
    gb_gift_aid: 'Impuesto que debes cubrir por Gift Aid',
    ie_usc: 'Universal Social Charge',
    ie_prsi: 'PRSI',
    us_self_employment: 'Impuesto sobre el trabajo por cuenta propia',
    us_medicare: 'Impuesto adicional de Medicare y sobre inversiones',
    au_medicare: 'Contribución a Medicare',
    au_surcharge: 'Recargo de Medicare',
    au_study_loan: 'Devolución del préstamo de estudios',
    ca_provincial: 'Impuesto provincial',
    ca_health_premium: 'Ontario Health Premium',
    ca_cpp: 'CPP por tu negocio',
    de_child_benefit: 'Prestación por hijos compensada',
    de_trade_tax: 'Impuesto comercial',
    fr_high_income: 'Contribución sobre rentas altas',
    nl_adjustment: 'Límite de deducciones al tipo máximo',
    nl_health: 'Cotización al seguro médico (Zvw)',
    it_region: 'Recargo regional',
    it_town: 'Recargo municipal',
    pl_solidarity: 'Contribución de solidaridad',
    se_pension_fee: 'Cotización general para pensiones',
    se_fees: 'Tasas funeraria, eclesiástica y de radiodifusión pública',
    se_house_fee: 'Tasa inmobiliaria',
    se_pension_tax: 'Impuesto salarial sobre el ahorro para la jubilación',
    se_capital: 'Impuesto sobre el capital',
    no_bracket: 'Impuesto por tramos',
    no_insurance: 'Seguro nacional',
    dk_am: 'AM-bidrag',
    dk_shares: 'Impuesto sobre dividendos y ganancias',
    ua_levy: 'Contribución militar',
    ua_other_income: 'Impuesto sobre otros ingresos',
    in_cess: 'Recargo de sanidad y educación',
    cn_bonus: 'Impuesto sobre tu bonus de fin de año',
    nz_acc: 'Cotización ACC sobre ingresos del trabajo',
    jp_surtax_defence: 'Recargo de reconstrucción y defensa',
    de_riester: 'Ayudas Riester que se recuperan',
    se_invoices: 'Créditos RUT, ROT y ecológicos a devolver',
    ca_oas: 'Prestación de Old Age Security a devolver',
  },
  filing: {
    form: '{{form}}',
    sign_in: 'Inicia sesión en {{portal}} con {{login}}.',
    open: 'Abre {{form}} de {{year}}.',
    check_pay:
      'Comprueba que el salario y el impuesto del borrador coincidan con los de tu {{document}}.',
    add_income: 'Añade los ingresos de tu negocio, del alquiler o de otras fuentes y sus gastos.',
    claims: 'Introduce cada desgravación del resumen de abajo.',
    submit:
      'Compara el resultado con tu estimación de aquí y presenta la declaración a más tardar el {{date}}.',
    pay: 'Paga el saldo pendiente a más tardar el {{date}}. Si te corresponde una devolución, la recibirás en tu cuenta bancaria.',
    pay_bill: 'Espera la liquidación y paga a más tardar en la fecha indicada.',
    refund: 'La devolución va a tu cuenta bancaria.',
    keep: 'Guarda la confirmación y marca esta declaración como presentada.',
    kr_data:
      'A partir del 15 de enero, abre los datos de la liquidación anual (연말정산 간소화) en Hometax.',
    kr_add: 'Añade los recibos que falten, como los de gafas, alquiler o donaciones.',
    kr_employer:
      'Entrega los datos y el formulario de deducciones a tu empleador dentro del plazo que indique.',
    kr_result: 'En la nómina de febrero recibirás la devolución o se te descontará lo que debas.',
    kr_missed: '¿Te faltó algo? Reclámalo en la declaración de mayo o en un plazo de cinco años.',
    us_open: 'Abre IRS Free File o tu programa de impuestos e inicia {{form}} de {{year}}.',
    us_state: 'La mayoría de los estados tienen su propia declaración. Preséntala también.',
    ca_open:
      'Inicia {{form}} de {{year}} en el programa de {{portal}} y deja que importe tus certificados desde {{login}}.',
    ca_quebec:
      'Presenta también la declaración de Quebec (TP-1) ante Revenu Québec dentro del mismo plazo.',
    it_payroll:
      'A partir de julio, tu empleador suma la devolución a tu nómina o descuenta lo que debas.',
    pt_invoices: 'Revisa tus facturas en e-Fatura antes de que termine febrero.',
    ph_substituted:
      '¿Tuviste un solo empleador todo el año, las retenciones correctas y ningún otro ingreso, y tu cónyuge también? En ese caso, el {{document}} de tu empleador sirve de declaración y no tienes que presentar nada más.',
    ph_open: 'Abre {{form}} en el programa de {{portal}} e introduce tu {{login}}.',
    br_parts:
      '¿Más de 100 R$ a pagar? Se puede abonar en hasta 8 cuotas mensuales, con intereses desde la segunda.',
    ph_half: '¿Debes pagar más de 2.000 ₱? Puedes aplazar la mitad hasta el 15 de octubre.',
    gb_no_return:
      'Con solo salario quizá no necesites declarar: reclama en línea los gastos del trabajo y la desgravación por pensión, hasta cuatro años atrás.',
    gb_digital:
      'Con más de {{limit}} al año de un negocio y alquileres antes de gastos, usa un programa para Making Tax Digital: las actualizaciones vencen el 7 de agosto, el 7 de noviembre, el 7 de febrero y el 7 de mayo.',
    nz_acc: 'ACC cobra por sí misma las cotizaciones de tu negocio: aquí no se cuentan.',
    id_rent:
      'El 10 % del alquiler vence el día 15 del mes siguiente a cobrarlo, salvo que lo retuviera una empresa que te alquila.',
    vn_vat:
      'Por encima de 1.000 millones de ₫ al año, un negocio o un alquiler también debe IVA, que aquí no se cuenta.',
    cn_rent_monthly:
      'El alquiler no forma parte de esta declaración: decláralo en los 15 días siguientes a cada mes.',
    tr_payroll:
      'Entrega a tu empleador los recibos de seguros, los justificantes de cuotas sindicales y el informe de discapacidad. Se aplican cada mes en la nómina.',
    tr_no_return:
      'Si tienes un solo empleador y no tienes ingresos por alquiler ni negocio, no tienes que presentar declaración. La retención en nómina es definitiva.',
    ua_single_quarterly:
      'La declaración del impuesto único (Декларація платника єдиного податку) va aparte: preséntala en los 40 días siguientes a cada trimestre, la última a más tardar el {{single}}.',
    ua_single_yearly:
      'La declaración del impuesto único (Декларація платника єдиного податку) va aparte: preséntala una vez al año, a más tardar el {{single}}.',
    nz_automatic:
      'Desde finales de mayo, Inland Revenue calcula tu impuesto automáticamente. Revisa el resultado en {{portal}}.',
    nz_other_costs:
      'Añade a esa liquidación el seguro de protección de ingresos, los honorarios del asesor fiscal o los gastos de inversión.',
    nz_separate:
      'Solicita por separado las ayudas por donaciones y cuidado infantil en {{portal}}. Se pagan aparte y puedes reclamarlas hasta cuatro años atrás.',
  },
  checklist: {
    document: 'Tu {{document}} de {{year}} de cada empleador.',
    statements: 'Extractos anuales de seguros, pensiones y préstamos.',
    receipts: 'Recibos y facturas de lo que deduces.',
    business: 'Ingresos y gastos del negocio con sus facturas.',
    rental: 'Alquiler cobrado y recibos de los gastos del inmueble.',
    investments: 'Extractos anuales de intereses y dividendos.',
    keep: 'Guarda los recibos y registros durante {{years}} años.',
  },
  questions: {
    resident: {
      title: '¿Viviste allí la mayor parte de {{year}}?',
      info: 'Si vives allí al menos medio año, normalmente eres residente fiscal.',
    },
    marital: {
      title: 'Estado civil',
    },
    disabled: {
      title: '¿Tienes una discapacidad reconocida oficialmente?',
    },
    incomeTypes: {
      title: '¿Cómo obtienes ingresos?',
    },
    children: {
      title: 'Hijos a tu cargo',
    },
    hk_spouse: {
      title: 'Tu cónyuge',
      info: 'La desgravación por cónyuge se aplica si tu cónyuge no tiene salario o si tributáis juntos. La tributación conjunta nunca sale más cara, porque el IRD emite dos liquidaciones si así pagáis menos.',
      options: {
        none: 'Sin salario',
        separate: 'Tributación individual',
        joint: 'Tributación conjunta',
      },
    },
    hk_home: {
      title: 'Tu vivienda',
      info: 'Cuenta el alquiler con contrato sellado si ninguno de los dos tiene vivienda en propiedad en Hong Kong.',
      options: {
        rent: 'Vivo de alquiler',
        loan: 'Pago un préstamo hipotecario',
        neither: 'Ninguna de las dos',
      },
    },
    hk_sole_carer: {
      title: '¿Eres la principal o la única persona que los cuida?',
      info: 'No cuenta si en algún momento del año estuviste casado y conviviste con tu cónyuge.',
    },
    hk_home_with_child: {
      title: '¿Vive contigo algún hijo nacido a partir del 25 de octubre de 2023?',
      info: 'Debe vivir contigo al menos seis meses del año. Así aumenta el límite del alquiler o de los intereses hipotecarios.',
    },
    hk_dependants: {
      title: 'Familiares a tu cargo',
      info: 'Padres y abuelos de cualquiera de los dos que vivan en Hong Kong y por los que nadie más deduzca. Si no viven contigo, debes haberles dado al menos 12.000 HK$ en el año.',
    },
    hk_insurance: {
      title: 'Seguro médico voluntario (VHIS)',
      info: 'Tú, tu cónyuge, hijos, padres, abuelos y hermanos cubiertos por un plan certificado del que tú o tu cónyuge seáis titulares.',
    },
    vn_region: {
      title: 'Región salarial de tu lugar de trabajo',
      info: 'Determina sobre qué parte de tu salario cotizas al seguro de desempleo. La mayoría de las grandes ciudades pertenecen a la región I.',
    },
    vn_dependants: {
      title: 'Personas a tu cargo',
      info: 'Hijos menores de 18 años o que estudien y tengan pocos ingresos. También tu cónyuge o tus padres con pocos ingresos si superan la edad laboral o no pueden trabajar. Una vez inscrita, cada persona cuenta para un solo contribuyente.',
    },
    kr_spouse: {
      title: '¿Tu cónyuge tiene pocos ingresos o ninguno?',
      info: 'Ingresos anuales de hasta 1 millón de ₩ o salarios de hasta 5 millones de ₩. Desde 2027, 3 millones y 7,5 millones de ₩, respectivamente.',
    },
    kr_newly_wed: {
      title: '¿Inscribiste tu matrimonio en {{year}}?',
    },
    kr_woman: {
      title: '¿Eres mujer y estás casada o eres cabeza de familia con personas a tu cargo?',
      info: 'Te da una pequeña deducción adicional si tus ingresos no superan los 30 millones de ₩.',
    },
    kr_expense_rate: {
      title: 'Porcentaje simplificado de gastos de tu actividad',
      info: 'El 단순경비율 que Hometax muestra para tu código; 64,1 % para otros servicios personales. Se aplica con ingresos de menos de 36 millones de ₩ el año pasado, o de menos de 75 millones de ₩ el primer año: si no, escribe 0 y añade tus gastos reales. Sin salario, los donativos son uno de esos gastos.',
    },
    kr_small_firm: {
      title: 'Desgravación por trabajar en una pequeña empresa',
      info: 'Solo si la solicitaste a través de tu empleador. Jóvenes de 15 a 34 años al empezar. Otros casos si tienes 60 años o más, tienes una discapacidad o vuelves tras una pausa laboral. Desde 2027, en algunas regiones los otros casos obtienen hasta el 90 %, que aquí no se cuenta.',
      options: {
        none: 'Ninguna',
        youth: 'Jóvenes (90 %)',
        other: 'Otros casos (70 %)',
      },
    },
    kr_children: {
      title: 'Hijos a tu cargo',
      info: 'Hasta 20 años inclusive y con pocos ingresos. Los hijos con discapacidad cuentan a cualquier edad.',
    },
    kr_dependants: {
      title: 'Otras personas a tu cargo',
      info: 'Familiares con pocos ingresos por los que nadie más deduzca.',
    },
    kr_home: {
      title: 'Tu vivienda',
      info: 'El alquiler, el préstamo para la fianza y el ahorro para vivienda solo cuentan si el 31 de diciembre nadie de tu hogar tiene vivienda en propiedad.',
      options: {
        rent: 'Alquiler mensual',
        jeonse: 'Jeonse, con préstamo',
        free: 'Sin vivienda, alquiler ni préstamo',
        own: 'Vivienda propia con hipoteca',
        paid: 'Vivienda propia sin hipoteca',
      },
    },
    kr_mortgage_kind: {
      title: 'Tu hipoteca',
      options: {
        both: '15 años o más, tipo fijo y amortización de capital',
        one: '15 años o más, una de las dos condiciones',
        neither: '15 años o más, ninguna de las dos',
        short: 'De 10 a 15 años, tipo fijo o amortización de capital',
      },
    },
    th_spouse: {
      title: 'Tu cónyuge',
      info: 'En la declaración conjunta se suman ambos ingresos y se aplica una sola escala, así que rara vez sale más barata si ambos tenéis ingresos.',
      options: {
        none: 'Sin ingresos',
        separate: 'Declara por separado',
        joint: 'Tiene ingresos y declara conmigo',
      },
    },
    th_senior: {
      title: '¿Tienes 65 años o más o una tarjeta de discapacidad?',
    },
    th_spouse_senior: {
      title: '¿Tu cónyuge tiene 65 años o más, o una tarjeta de discapacidad?',
    },
    th_trade: {
      title: '¿A qué se dedica tu negocio?',
      info: 'En la mayoría de las actividades puedes deducir un porcentaje fijo por gastos sin recibos. Si los gastos reales son mayores, cuentan estos, salvo en los honorarios freelance: de ellos se resta la mitad, hasta 100.000 ฿ en total junto con el salario.',
      options: {
        shop: 'Comercio, alimentación o transporte',
        freelance: 'Honorarios freelance o comisiones',
        profession: 'Derecho, ingeniería o contabilidad',
        medicine: 'Medicina o bellas artes',
        other: 'Otra actividad',
      },
    },
    th_children: {
      title: 'Hijos a tu cargo',
      info: 'Menores de 20 años o de hasta 25 si cursan estudios superiores, con ingresos inferiores a 30.000 baht. Para el orden de nacimiento, cuenta a todos los hijos que hayas tenido.',
    },
    th_dependants: {
      title: 'Otras personas a tu cargo',
      info: 'Padres de 60 años o más con ingresos de hasta 30.000 baht. Solo un hijo puede deducir por cada uno. Tus suegros cuentan si tu cónyuge no tiene ingresos.',
    },
    jp_age: {
      title: 'Tu edad el 31 de diciembre',
    },
    jp_spouse_pay: {
      title: 'Salario anual de tu cónyuge',
      info: 'Antes de impuestos. Pon 0 si no tiene salario. La deducción disminuye al superar 1,69 millones de ¥ y desaparece al llegar a 2,07 millones de ¥.',
    },
    jp_spouse_70: {
      title: '¿Tu cónyuge tiene 70 años o más?',
    },
    jp_blue: {
      title: '¿Cómo llevas la contabilidad?',
      info: 'La declaración azul requiere la aprobación de la oficina de impuestos antes del 15 de marzo del año. Para alquileres de menos de unas diez habitaciones o cinco casas, elige la contabilidad simple. Desde 2027, la contabilidad simple no da nada a un negocio que ingresó más de 10 millones de ¥ dos años antes.',
      options: {
        white: 'Declaración blanca',
        simple: 'Azul, contabilidad simple',
        books: 'Azul, partida doble',
        full: 'Azul, partida doble y e-Tax',
        ebooks: 'Azul, libros electrónicos autorizados y e-Tax',
      },
    },
    jp_pension: {
      title: 'Tu situación a efectos de pensión',
      info: 'Determina cuánto puedes aportar a iDeCo.',
      options: {
        employee: 'Empleado',
        companyPension: 'Empleado con pensión de empresa',
        civilServant: 'Funcionario',
        selfEmployed: 'Autónomo',
        spouse: 'Cónyuge a cargo',
      },
    },
    jp_family: {
      title: 'Familiares a tu cargo por edad',
      info: 'Familiares con ingresos de hasta 620.000 ¥ (salario de hasta 1,36 millones de ¥) a 31 de diciembre. Excluye a tu cónyuge.',
    },
    jp_student_pay: {
      title: 'Salario de un hijo de 19 a 22 años que supere ese límite',
      info: 'La deducción es completa hasta 1,59 millones de ¥ y menor hasta 1,97 millones de ¥. Deja el 0 si no hay ninguno.',
    },
    jp_disability: {
      title: 'Discapacidades en total, incluidas las tuyas y las de tu familia',
    },
    jp_widow: {
      title: '¿Eres mujer y no tienes pareja tras enviudar o divorciarte?',
      info: 'En caso de divorcio, solo si tienes a alguien a tu cargo.',
    },
    jp_working_student: {
      title: '¿Estudias y trabajas?',
    },
    jp_home_loan: {
      title: '¿Te aplicas el crédito fiscal por préstamo hipotecario?',
      info: 'Por un préstamo de diez años o más para la vivienda en la que vives, si te mudaste a ella en los últimos diez años, o 13 en algunos casos.',
      options: {
        none: 'No',
        since2022: 'Me mudé en 2022 o después',
        before2022: 'Me mudé en 2021 o antes',
      },
    },
    jp_loan_limit: {
      title: 'Límite del préstamo de tu vivienda',
      info: 'Figura en tu certificado de crédito fiscal. Si te mudaste en 2026, son 45 millones de ¥ para vivienda nueva certificada, 35 millones para ZEH y 20 millones para vivienda con eficiencia energética estándar. Las familias jóvenes tienen límites más altos.',
    },
    tw_married: {
      title: '¿Estás casado/a?',
      info: 'La pareja presenta una sola declaración. Se aplica la forma más favorable de sumar ambos ingresos.',
    },
    tw_cost_rate: {
      title: 'Porcentaje de gastos como autónomo',
      info: 'Sin libros contables se aplica un porcentaje fijo de gastos del 20 % para programadores y la mayoría de los agentes, 26 % para agentes de seguros, 30 % para abogados, 35 % para contables y 45 % para artistas escénicos. Si los gastos reales son mayores, cuentan estos. Para un pequeño comercio, introduce en otros ingresos el beneficio que fijó la oficina de impuestos.',
    },
    tw_seniors: {
      title: '¿Cuántos de vosotros tenéis 70 años o más?',
      info: 'Tú y tu cónyuge. Los padres y abuelos se cuentan más abajo.',
    },
    tw_rents: {
      title: '¿Vives de alquiler?',
      info: 'El hogar no puede tener vivienda en propiedad, salvo que alquiles en otro sitio por trabajo, estudios o tratamiento. El alquiler deja de contar en cuanto alguna renta tributa al 20 %, o los dividendos al 28 %.',
    },
    tw_dependants: {
      title: 'Otros miembros del hogar',
      info: 'Padres de 60 años o más y hermanos menores de edad, que estudien o que no puedan trabajar.',
    },
    gb_scotland: {
      title: '¿Está tu vivienda habitual en Escocia?',
    },
    gb_marriage: {
      title: 'Marriage Allowance',
      info: 'Quien gana menos, con ingresos de hasta 12.570 £, puede ceder 1.260 £ de su mínimo exento a su cónyuge o pareja de hecho registrada si tributa al tipo básico.',
      options: {
        none: 'No se aplica',
        get: 'La recibo',
        give: 'La cedo',
      },
    },
    gb_blind: {
      title: '¿Tienes reconocida una discapacidad visual grave?',
      info: 'En Escocia e Irlanda del Norte, elige Sí si no puedes hacer un trabajo que requiera la vista.',
    },
    gb_pensioner: {
      title: '¿Habías superado la edad de la State Pension el 6 de abril de {{year}}?',
    },
    gb_child_benefit: {
      title: 'Hijos por los que cobras Child Benefit',
    },
    gb_higher_earner: {
      title: '¿Ganas más que tu pareja?',
      info: 'Si los ingresos superan las 60.000 £, quien más gana de la pareja devuelve parte de Child Benefit. Elige Sí si vives sin pareja.',
    },
    age: {
      title: 'Tu edad al terminar {{year}}',
    },
    ie_status: {
      title: '¿Cómo tributas?',
      info: 'Los matrimonios y las parejas de hecho registradas suelen tributar conjuntamente por los ingresos de ambos.',
      options: {
        single: 'Soltero/a',
        joint: 'Con mi cónyuge',
        widowed: 'Viudo/a',
      },
    },
    ie_landlord: {
      title: '¿Te aplicas Rental Income Relief?',
      info: 'Por alquileres inscritos en el RTB si mantienes la vivienda en alquiler durante cuatro años.',
    },
    ie_side_income: {
      title:
        '¿Lo que ganas aparte de tu salario supera los 5.000 € tras gastos, o los 30.000 € antes?',
      info: 'Entonces presentas el Form 11. Por debajo, Revenue cobra el impuesto con tus créditos.',
    },
    ie_spouse_welfare: {
      title: 'Pensión estatal u otra prestación sujeta a impuestos de tu cónyuge',
    },
    ie_spouse_card: {
      title: '¿Tu cónyuge tiene 70 años o más, o una tarjeta médica completa?',
    },
    ie_medical_card: {
      title: '¿Tienes una tarjeta sanitaria de cobertura completa?',
      info: 'Reduce la USC si tus ingresos no superan los 60.000 €.',
    },
    ie_home_carer: {
      title: '¿Alguno de los dos cuida de alguien en casa?',
      info: 'De un hijo, una persona de 65 años o más o alguien incapacitado, salvo el cónyuge. Quien presta los cuidados tiene pocos ingresos.',
    },
    ie_single_parent: {
      title: '¿Crías a un hijo sin pareja?',
      info: 'Tu hijo vive contigo más de medio año y no convives con una pareja.',
    },
    ie_people: {
      title: '¿Cuáles de estos casos se aplican a ti?',
    },
    us_resident: {
      title: '¿Tienes la ciudadanía estadounidense, una green card o la residencia en EE. UU.?',
      info: 'Los ciudadanos y los titulares de una green card declaran vivan donde vivan.',
    },
    us_spouse_plan: {
      title: '¿Tu cónyuge tiene un plan de jubilación en el trabajo?',
      info: 'Si declaráis por separado y habéis vivido separados todo el año, elige No.',
    },
    us_under_24: {
      title: '¿Tienes menos de 24 años?',
      info: 'Antes de los 24 años, el crédito universitario rara vez se paga por encima de tu impuesto.',
    },
    us_status: {
      title: 'Estado civil para la declaración',
      info: 'Cabeza de familia: no casado y que paga más de la mitad de los gastos de un hogar que compartes con un hijo o familiar. Un cónyuge viudo con un hijo puede elegir «Conjunta» durante dos años. Por separado: si tu cónyuge detalla deducciones, no tienes deducción estándar.',
      options: {
        single: 'Soltero/a',
        joint: 'Casado/a, declaración conjunta',
        head: 'Cabeza de familia',
        separate: 'Casado/a, declaración por separado',
      },
    },
    us_age: {
      title: 'Tu edad el 31 de diciembre',
    },
    us_work_plan: {
      title: '¿Tienes un plan de jubilación en el trabajo?',
      info: 'Lo indica la casilla 13 de tu W-2. Si tienes ingresos altos, reduce lo que puedes deducir por una IRA.',
    },
    us_hsa: {
      title: 'Cuenta de ahorro para gastos médicos (HSA)',
      info: 'Con un seguro médico de deducible alto que te cubra a ti o a tu familia.',
      options: {
        none: 'Ninguna',
        self: 'Me cubre a mí',
        family: 'Cubre a mi familia',
      },
    },
    au_resident: {
      title: '¿Fuiste residente fiscal en Australia?',
      info: 'Suele bastar con vivir allí seis meses o más. Si tienes un visado de vacaciones y trabajo (417 o 462), elige No, ya que se aplican otros tipos.',
    },
    au_age: {
      title: 'Tu edad el 30 de junio',
    },
    au_new_rental: {
      title: '¿Compraste la vivienda que alquilas después del 12 de mayo de 2026?',
      info: 'Desde 2027-28, las pérdidas solo se restan de los ingresos por alquiler, salvo si era de obra nueva.',
    },
    au_medicare: {
      title: '¿Tienes derecho a Medicare?',
      info: 'La mayoría de las personas con visado temporal no lo tienen. Una vez que Services Australia lo certifica, no pagan la contribución a Medicare.',
    },
    au_study_loan: {
      title: 'Saldo pendiente del préstamo de estudios',
      info: 'HELP, VSL y otros préstamos de estudios según tu cuenta de la ATO. Deja el 0 si no tienes ninguno.',
    },
    au_partner: {
      title: '¿Tenías pareja el 30 de junio?',
      info: 'Por matrimonio o convivencia. Los ingresos de tu pareja afectan a la contribución a Medicare y a algunas bonificaciones.',
    },
    au_partner_income: {
      title: 'Renta imponible de tu pareja',
    },
    au_family: {
      title: 'Familia y cobertura médica',
    },
    au_unused_super: {
      title: 'Límite de super sin usar de años anteriores',
      info: 'Figura en myGov. Solo si tu saldo de super era inferior a 500.000 $ a finales del pasado junio.',
    },
    au_zone: {
      title: '¿Vives en una zona remota?',
      info: 'Debe ser tu vivienda habitual durante más de medio año. Consulta tu zona en la lista de la ATO.',
      options: {
        none: 'No',
        a: 'Zona A',
        b: 'Zona B',
        special: 'Zona especial',
      },
    },
    ca_province: {
      title: 'Provincia el 31 de diciembre',
      info: 'Determina tu impuesto provincial. Quebec tiene su propia declaración (TP-1), así que para Quebec esto cubre la federal. En Alberta, Quebec y Nunavut el beneficio para trabajadores tiene importes propios, que aquí no se cuentan.',
    },
    ca_age: {
      title: 'Tu edad el 31 de diciembre',
    },
    ca_pension: {
      title: '¿Cobras una pensión privada o recibes pagos de un RRIF?',
      info: 'Introdúcela en otros ingresos. Antes de los 65, solo cuenta una pensión vitalicia de un plan de empresa.',
    },
    ca_student: {
      title: '¿Estudiaste a tiempo completo durante 13 semanas o más?',
      info: 'Los estudiantes a tiempo completo sin hijos no pueden recibir la prestación para trabajadores.',
    },
    ca_disabled: {
      title: '¿Te han aprobado el crédito fiscal por discapacidad (T2201)?',
    },
    ca_partner: {
      title: '¿Tienes cónyuge o pareja de hecho?',
    },
    ca_partner_income: {
      title: 'Ingresos netos de tu pareja',
      info: 'Línea 23600 de su declaración. Pon 0 si no tiene ingresos.',
    },
    ca_partner_work: {
      title: 'Lo que ganó tu pareja con su trabajo',
      info: 'Solo salario y beneficio. Cuenta para el beneficio para trabajadores.',
    },
    ca_children: {
      title: 'Hijos que viven contigo',
    },
    ca_rrsp_limit: {
      title: 'Límite de deducción del RRSP',
      info: 'Figura en tu última liquidación. Si dejas el 0, se calcula a partir del salario de este año.',
    },
    ca_fhsa_room: {
      title: 'Margen de aportación a la FHSA sin usar el año pasado',
      info: 'Se suma al límite de este año. Deja el 0 si abriste la cuenta este año.',
    },
    ca_first_home: {
      title: '¿Compraste tu primera vivienda en {{year}}?',
      info: 'Ni tú ni tu pareja habéis vivido en una vivienda propia este año ni en los cuatro años anteriores.',
    },
    de_status: {
      title: '¿Cómo presentas la declaración?',
      info: 'Los matrimonios y las parejas registradas suelen pagar menos en la declaración conjunta (Zusammenveranlagung).',
      options: {
        single: 'Por separado',
        joint: 'Con mi cónyuge',
      },
    },
    de_hebesatz: {
      title: 'Tipo del impuesto comercial de tu municipio (Hebesatz)',
      info: 'En tu recibo del impuesto comercial, por ejemplo 400 %. Deja 0 para una profesión liberal, que no lo paga.',
    },
    de_turned_64: {
      title: '¿En qué año cumpliste 64 años?',
      options: {
        no: 'Todavía no, o este año',
      },
    },
    de_spouse_turned_64: {
      title: '¿En qué año cumplió 64 años tu cónyuge?',
      options: {
        no: 'Todavía no, o este año',
      },
    },
    de_church: {
      title: '¿Pagas el impuesto eclesiástico?',
      options: {
        none: 'No',
        south: 'Sí, en Baviera o Baden-Württemberg',
        other: 'Sí, en otro estado',
      },
    },
    de_disability: {
      title: 'Grado de discapacidad',
      info: 'El que figura en tu resolución. Para dependencia total o ceguera, códigos H, Bl o TBl o grado de dependencia 4 o 5.',
      options: {
        none: 'Ninguno',
        helpless: 'Dependencia total o ceguera',
      },
    },
    de_private_health: {
      title: 'Seguro médico privado',
    },
    de_benefits: {
      title: 'Prestaciones por permiso parental, desempleo o enfermedad recibidas',
      info: 'Elterngeld, Arbeitslosengeld, Kurzarbeitergeld o Krankengeld. Están exentas, pero aumentan el tipo aplicable al resto de tus ingresos.',
    },
    de_family: {
      title: 'Familiares a tu cargo',
    },
    de_single_parent: {
      title: '¿Crías a tus hijos sin otro adulto en casa?',
    },
    de_carer: {
      title: '¿Cuidas de un familiar en casa sin cobrar?',
      info: 'El grado de dependencia (Pflegegrad) de la persona que cuidas.',
      options: {
        none: 'No',
      },
    },
    fr_status: {
      title: 'Estado civil',
      info: 'Las parejas sin matrimonio ni PACS presentan declaraciones individuales.',
      options: {
        single: 'Soltero/a o divorciado/a',
        couple: 'Matrimonio o PACS',
        widowed: 'Viudo/a',
      },
    },
    fr_trade: {
      title: '¿A qué se dedica tu negocio?',
      info: 'Una microempresa tributa por una parte fija de su facturación, sean cuales sean sus gastos.',
      options: {
        goods: 'Venta de bienes',
        services: 'Servicios',
        professions: 'Profesión liberal',
        books: 'Gastos reales (régime réel)',
      },
    },
    fr_maintenance_received: {
      title: 'Pensiones alimenticias recibidas',
      info: 'De tus otros ingresos, lo que llegó como pension alimentaire. El mínimo del diez por ciento es solo para pensiones de jubilación.',
    },
    fr_first_hire: {
      title: '¿Es el primer año en que contratas tú mismo a alguien en casa?',
      info: 'Entonces cuentan 3.000 € más.',
    },
    fr_letting: {
      title: '¿Cómo tributa tu alquiler?',
      info: 'Tributa una parte fija del alquiler, sean cuales sean tus gastos, hasta 15.000 € al año sin muebles o 83.600 € con muebles.',
      options: {
        bare: 'Sin muebles, micro-foncier',
        furnished: 'Con muebles, micro-BIC',
        books: 'Sin muebles, gastos reales (régime réel)',
        furnishedBooks: 'Con muebles, gastos reales (régime réel)',
      },
    },
    fr_home: {
      title: '¿Dónde vives?',
      options: {
        mainland: 'Francia continental o Córcega',
      },
    },
    fr_family: {
      title: 'Miembros de tu hogar',
      info: 'Hijos menores de 18 años o estudiantes de hasta 25 incluidos en tu declaración.',
    },
    fr_lone_parent: {
      title: '¿Vives a solas con ellos?',
      info: 'A 1 de enero, sin pareja (casilla T).',
    },
    fr_low_tax: {
      title: '¿Cobraste una pensión en 2025 y tu impuesto de ese año fue inferior a 61 €?',
      info: 'Entonces la reducción del 10 % sobre las pensiones mantiene en 2026 su límite anterior, más alto.',
    },
    fr_raised_alone: {
      title: '¿Criaste a un hijo sin ayuda de una pareja durante cinco años?',
      info: 'Y ahora vives sin compañía (casilla L).',
    },
    fr_plan_ceiling: {
      title: 'Límite del plan de jubilación',
      info: '«Plafond épargne retraite» en tu última liquidación. Si dejas el 0, se calcula a partir del salario de este año.',
    },
    nl_pensioner: {
      title: '¿Has alcanzado la edad de la pensión estatal (AOW)?',
      info: '67 años este año. Elige Sí desde el año siguiente a tu cumpleaños; en el propio año también recibes la deducción para mayores, que no se cuenta aquí.',
    },
    nl_hours: {
      title: '¿Dedicas 1.225 horas al año a tu negocio?',
      info: 'Para contar como principiante, en al menos uno de los últimos cinco años no tuviste negocio y como máximo aplicaste esta deducción dos veces.',
      options: {
        no: 'No',
        yes: 'Sí',
        starter: 'Sí, como principiante',
      },
    },
    nl_home_value: {
      title: 'Valor de tu vivienda en propiedad (WOZ)',
      info: 'Figura en la notificación anual del ayuntamiento. Deja el 0 si vives de alquiler.',
    },
    nl_annuity_room: {
      title: 'Margen para rentas vitalicias (jaarruimte)',
      info: 'De la calculadora de la Belastingdienst. Con 0, es el 30 % de tus ingresos por encima de un importe fijado; con una pensión de empresa tu margen es menor. Añade el margen sin usar de años anteriores (reserveringsruimte).',
    },
    nl_born_1945: {
      title: '¿Naciste antes de 1946?',
    },
    nl_partner_pensioner: {
      title: '¿Tu pareja ha alcanzado la edad de la pensión estatal (AOW)?',
    },
    nl_partner: {
      title: '¿Tienes pareja a efectos fiscales?',
      info: 'Tu cónyuge o alguien que viva contigo y con quien compartas un hijo, vivienda, testamento o pensión.',
    },
    nl_partner_income: {
      title: 'Ingresos anuales de tu pareja',
    },
    pl_partner_pay: {
      title: 'Salario anual de tu pareja',
      info: 'Antes de impuestos y cotizaciones.',
    },
    nl_lower_earner: {
      title: '¿Ganas menos con tu trabajo que tu pareja?',
      info: 'Entonces la deducción para progenitores que trabajan es tuya. Si ganáis lo mismo, va para el mayor de los dos.',
    },
    nl_young_child: {
      title: '¿Vive contigo algún hijo menor de 12 años?',
      info: 'Debe haber nacido después del 1 de enero de hace doce años y haber vivido en tu domicilio al menos seis meses.',
    },
    es_region: {
      title: 'Comunidad autónoma a 31 de diciembre',
      info: 'La mitad del IRPF corresponde a tu comunidad autónoma. Aquí no se incluyen los regímenes forales de Navarra y del País Vasco.',
    },
    es_filing: {
      title: '¿Cómo presentas la declaración?',
      info: 'La tributación conjunta suele compensar cuando uno de los dos tiene pocos ingresos o ninguno.',
      options: {
        single: 'Individual',
        joint: 'Conjunta con mi cónyuge',
        parent: 'Conjunta con mis hijos en una familia monoparental',
      },
    },
    es_letting: {
      title: 'Contrato de arrendamiento',
      info: 'Se reduce parte del rendimiento neto del alquiler de vivienda. La reducción puede ser mayor si se rebaja la renta o se alquila a jóvenes en una zona de mercado residencial tensionado.',
      options: {
        before: 'Firmado antes del 26 de mayo de 2023',
        since: 'Firmado a partir de esa fecha',
        none: 'Alquiler para uso distinto del de vivienda',
      },
    },
    es_family: {
      title: 'Familiares que conviven contigo',
      info: 'Con rentas de hasta 8.000 €. Hijos menores de 25 años o con discapacidad a cualquier edad.',
    },
    es_halves: {
      title: '¿El otro progenitor también aplica el mínimo por descendientes?',
      info: 'Si declaráis por separado, el mínimo se reparte a partes iguales.',
    },
    es_mother: {
      title: '¿Eres madre y has estado de alta en la Seguridad Social desde el nacimiento?',
      info: 'Al menos 30 días de alta en la Seguridad Social o una prestación en el momento del nacimiento.',
    },
    es_large_family: {
      title: 'Título de familia numerosa',
      options: {
        none: 'Sin título',
        general: 'Categoría general',
        special: 'Categoría especial',
      },
    },
    it_region: {
      title: 'Región a 1 de enero',
    },
    it_town_rate: {
      title: 'Tipo de recargo de tu municipio',
      info: '«Addizionale comunale» en tu nómina o en la web del Ministerio de Hacienda. La mayoría de los municipios aplican el 0,8 %.',
    },
    it_town_free: {
      title: 'Umbral de exención de tu municipio',
      info: 'Por debajo del umbral no pagas nada al municipio. Por encima cuentan todos tus ingresos. Pon 0 si no hay umbral.',
    },
    pension_as_pay: {
      title: '¿Cobras una pensión en lugar de un salario?',
      info: 'Introduce la pensión como salario.',
    },
    it_regime: {
      title: '¿Cómo tributa tu negocio?',
      info: 'Ordinario: sobre ingresos menos gastos. El régimen de tipo fijo (regime forfettario) aplica un 15 %, o un 5 % durante los primeros cinco años de un negocio nuevo.',
      options: {
        ordinary: 'Ordinario, como profesional',
        trade: 'Ordinario, como tienda u otro comercio',
        flat15: 'Tipo fijo del 15 %',
        flat5: 'Tipo fijo del 5 %',
      },
    },
    it_coefficient: {
      title: 'Porcentaje de beneficio de tu actividad',
      info: 'Parte de la facturación que tributa en el régimen de tipo fijo. El 78 % para profesionales, el 40 % para comercio y alimentación y el 67 % en la mayoría de los demás casos.',
    },
    it_letting: {
      title: '¿Cómo tributa tu alquiler?',
      options: {
        flat: 'Tipo fijo (cedolare secca)',
        agreed: 'Tipo fijo, renta concertada',
        ordinary: 'Con tus demás ingresos',
      },
    },
    it_tenant: {
      title: '¿Vives de alquiler en tu vivienda habitual?',
      info: 'Por traslado si eres empleado y te mudaste a otra región a más de 100 km en los últimos tres años. Para jóvenes de 20 a 30 años, durante los cuatro primeros años.',
      options: {
        none: 'No',
        free: 'Sí, con renta libre',
        agreed: 'Sí, con renta concertada',
        moved: 'Sí, me mudé por trabajo',
        young: 'Sí, como inquilino joven',
      },
    },
    it_tenant_rent: {
      title: 'Alquiler que pagas en un año',
    },
    it_before_2025: {
      title: '¿Cuáles son de antes de 2025?',
      info: 'Con unos ingresos superiores a 75.000 €, quedan fuera del límite de gastos. Una reforma pagada antes de 2025 te devuelve la mitad en cualquier vivienda.',
      options: {
        mortgage: 'El préstamo de tu vivienda',
        insurance: 'Tu seguro de vida o de accidentes',
        renovation: 'Lo que pagaste por la reforma',
      },
    },
    it_spouse: {
      title: '¿Tu cónyuge gana 2.840,51 € o menos?',
    },
    it_family: {
      title: 'Familiares a tu cargo',
      info: 'Hijos con ingresos de hasta 4.000 € hasta los 24 años, o de hasta 2.840,51 € a partir de esa edad. Un hijo con discapacidad de 30 años o más cuenta con los de 21 a 29. Padres que viven contigo con pocos ingresos. Los familiares en el extranjero solo cuentan para ciudadanos de la UE o del EEE.',
    },
    it_whole: {
      title: '¿Te aplicas toda la desgravación por hijos?',
      info: 'Los padres se la reparten por igual o quien tiene más ingresos se la aplica íntegra.',
    },
    pt_place: {
      title: '¿Dónde vives?',
      options: {
        mainland: 'Portugal continental',
      },
    },
    pt_town_rate: {
      title: 'Parte del impuesto que retiene tu municipio',
      info: 'Los municipios se quedan hasta un 5 % y pueden devolver una parte. Consulta el porcentaje en Portal das Finanças. Con un 5 % no hay devolución.',
    },
    pt_filing: {
      title: '¿Cómo presentas la declaración?',
      info: 'Las parejas pueden elegir cada año cómo declarar.',
      options: {
        single: 'Soltero/a',
        joint: 'Con mi cónyuge',
        separate: 'Casado/a, por separado',
      },
    },
    pt_age: {
      title: 'Tu edad el 1 de enero',
    },
    pt_jovem: {
      title: 'IRS Jovem',
      info: 'Hasta 35 años y sin figurar en la declaración de tus padres. Cuenta los años en que tuviste ingresos del trabajo propios. No con los regímenes para quienes se mudaron a Portugal.',
      options: {
        none: 'No',
        first: '1.er año',
        second: 'Del 2.º al 4.º año',
        fifth: 'Del 5.º al 7.º año',
        eighth: 'Del 8.º al 10.º año',
      },
    },
    pt_trade: {
      title: '¿A qué se dedica tu negocio?',
      options: {
        professions: 'Profesión incluida en la lista',
        services: 'Otros servicios',
        sales: 'Ventas, alimentación u hostelería',
      },
    },
    pt_started: {
      title: 'Año de actividad',
      options: {
        first: '1.º',
        second: '2.º',
        later: '3.º o posterior',
      },
    },
    pt_lease: {
      title: '¿Qué alquilas?',
      options: {
        moderate: 'Vivienda, hasta 2.300 € al mes',
        usual: 'Vivienda, otro importe',
        five: 'Vivienda, contrato de 5 años o más',
        ten: 'Vivienda, contrato de 10 años o más',
        twenty: 'Vivienda, contrato de 20 años o más',
        other: 'Inmueble distinto de una vivienda',
      },
    },
    pt_disability: {
      title: 'Discapacidad reconocida',
      options: {
        none: 'Ninguna o inferior al 60 %',
      },
    },
    pt_spouse_disability: {
      title: 'Discapacidad reconocida de tu cónyuge',
      options: {
        none: 'Ninguna o inferior al 60 %',
      },
    },
    pt_family: {
      title: 'Miembros de tu hogar',
      info: 'Hijos de hasta 25 años que ganen como máximo el salario mínimo. Padres que viven contigo y cobran una pensión mínima.',
    },
    pt_lone_parent: {
      title: '¿Tu familia es monoparental?',
    },
    id_method: {
      title: '¿Cómo tributa tu negocio?',
      info: 'Norma y el impuesto del 0,5 % se aplican a ventas anuales de hasta 4.800 millones de Rp. Para usar Norma debes avisar a DJP a más tardar el 31 de marzo del mismo año. El 0,5 % sobre las ventas que superen los 500 millones de Rp se aplica a pequeños comercios y oficios, pero excluye las profesiones liberales.',
      options: {
        norma: 'Norma, porcentaje fijo de beneficio',
        books: 'Contabilidad, ingresos menos gastos',
        final: 'Impuesto del 0,5 % para pequeños negocios',
      },
    },
    id_norma: {
      title: 'Porcentaje de Norma para tu actividad',
      info: 'El porcentaje de beneficio que fija DJP según la profesión y la ciudad. El 50 % para la mayoría de las profesiones y alrededor del 30 % para diseño y enseñanza.',
    },
    id_family: {
      title: 'Personas a tu cargo el 1 de enero',
      info: 'Hasta tres hijos, padres o suegros sin ingresos. Los hermanos no cuentan.',
    },
    ph_job: {
      title: 'Tu empleo',
      options: {
        private: 'Empresa privada',
        government: 'Administración pública',
        minimum: 'Cobro el salario mínimo',
      },
    },
    ph_regime: {
      title: '¿Cómo tributa tu negocio?',
      info: 'Se elige en el primer trimestre, para todo el año. Por encima de 3 millones de ₱ de ventas, el 8 % deja de valer y se aplican las tarifas ordinarias: elige entonces «Gastos detallados». Con las otras dos, pagas además cada trimestre el impuesto del 3 % sobre las ventas, salvo que estés registrado en el IVA. Las viviendas alquiladas por hasta 15.000 ₱ al mes están libres de él.',
      options: {
        eight: '8 % de las ventas',
        standard: 'Deducción estándar del 40 % de las ventas',
        itemised: 'Gastos detallados',
      },
    },
    pl_relief: {
      title: '¿Está exenta parte de tu salario?',
      info: 'Hasta 85.528 zł de salario si eres menor de 26 años, durante cuatro años tras volver a Polonia, si tienes cuatro hijos o más o si trabajas pasada la edad de jubilación sin cobrar pensión.',
      options: {
        none: 'No',
        youth: 'Tengo menos de 26 años',
        return: 'Volví a vivir en Polonia',
        large: 'Tengo cuatro hijos o más',
        senior: 'Trabajo pasada la edad de jubilación',
      },
    },
    pl_commutes: {
      title: '¿Trabajas en un municipio distinto de aquel en el que vives?',
      info: 'Sin que tu empleador te pague un complemento por ello.',
    },
    pl_several_jobs: {
      title: '¿Tienes más de un empleo a la vez?',
    },
    pl_regime: {
      title: '¿Cómo tributa tu negocio?',
      options: {
        scale: 'Por tramos, al 12 % y al 32 %',
        flat: 'Tipo fijo del 19 %',
        lump: 'Tipo fijo sobre ingresos (ryczałt)',
      },
    },
    pl_lump_rate: {
      title: 'Tu tipo de ryczałt',
      info: '8,5 % para la mayoría de los servicios, 12 % para informática, 3 % para comercio y hasta el 17 % para profesionales.',
    },
    pl_disabled: {
      title: '¿Tienes tú, o alguien a tu cargo, un certificado de discapacidad?',
      info: 'También cuenta una pensión por discapacidad. Puedes deducir por tu cónyuge, padres o hermanos con pocos ingresos. La discapacidad de un hijo se indica más abajo.',
    },
    pl_filing: {
      title: '¿Cómo presentas la declaración?',
      info: 'Si tu negocio tributa al 19 % o por ryczałt, no puedes optar por ninguna de las dos modalidades de declaración conjunta.',
      options: {
        single: 'Individual',
        joint: 'Con mi cónyuge',
        parent: 'Como familia monoparental',
      },
    },
    pl_married: {
      title: '¿Estuviste casado todo el año?',
      info: 'Con un hijo, los ingresos de los dos deciden la desgravación por hijo.',
    },
    pl_children: {
      title: 'Hijos por los que aplicas la desgravación',
      info: 'Menores de 18 años o estudiantes menores de 25 con pocos ingresos. Los padres pueden repartir la desgravación como quieran.',
    },
    se_town_rate: {
      title: 'Tipo impositivo municipal',
      info: 'Suma los tipos del municipio y la región donde vivías el 1 de noviembre del año anterior. La media es del 32,38 %.',
    },
    se_church_rate: {
      title: 'Cuota eclesiástica',
      info: 'Alrededor del 1 % para miembros de la Iglesia de Suecia. Deja el 0 si no eres miembro.',
    },
    se_senior: {
      title: '¿Naciste en 1959 o antes?',
    },
    se_benefits: {
      title: 'Prestaciones por enfermedad, permiso parental o desempleo',
      info: 'Lo que te pagó Försäkringskassan o tu a-kassa durante el año, antes de impuestos.',
    },
    se_work_pension: {
      title: '¿Tu empleador aporta a un plan de pensiones para ti?',
      info: 'Tu propio ahorro para la jubilación solo cuenta si no tienes ese plan, o con los beneficios de un negocio.',
    },
    se_house_fee: {
      title: 'Tasa inmobiliaria de tu casa',
      info: 'Tu parte de la tasa, según el borrador de tu declaración. Deja el 0 si vives en un piso.',
    },
    se_place: {
      title: '¿Dónde vives?',
      info: 'La tasa funeraria es más baja en Estocolmo. Algunos municipios del norte y del interior tienen una reducción regional del impuesto: consulta la lista de Skatteverket.',
      options: {
        elsewhere: 'En otro lugar de Suecia',
        stockholm: 'En el municipio de Estocolmo',
        north: 'En un municipio con la reducción',
      },
    },
    no_resident: {
      title: '¿Tributas como residente?',
      info: 'Suele bastar con vivir en Noruega más de medio año. Si estás en el régimen PAYE del 25 % para trabajadores extranjeros, elige No. No hay declaración que presentar ni desgravaciones que solicitar.',
    },
    no_north: {
      title: '¿Vives en Finnmark o Nord-Troms?',
      info: 'A 1 de enero, en Finnmark, Karlsøy, Kvænangen, Kåfjord, Lyngen, Nordreisa, Skjervøy o Storfjord.',
    },
    no_drawn: {
      title: '¿Te tocó participar en la prueba de la deducción por trabajo?',
      info: 'Para «Arbeidsfradrag for unge» se eligió al azar a algunas personas nacidas entre 1991 y 2006. Skatteetaten te avisa.',
    },
    no_state_pension: {
      title: '¿Cobras una pensión pública de jubilación?',
      info: 'De Nav (alderspensjon) o una AFP de funcionarios.',
    },
    no_family: {
      title: 'Hijos que viven contigo',
    },
    no_halves: {
      title: '¿Compartes la deducción por cuidado infantil?',
      info: 'Los padres que conviven tienen un límite común y se lo reparten por igual salvo que acuerden otro reparto.',
    },
    dk_town_rate: {
      title: 'Tipo impositivo municipal',
      info: 'Figura en tu forskudsopgørelse. En 2026 la media es del 25,05 %.',
    },
    dk_church_rate: {
      title: 'Tipo del impuesto eclesiástico',
      info: 'Alrededor del 0,87 % para miembros de la iglesia nacional. Deja el 0 si no eres miembro.',
    },
    dk_letting: {
      title: '¿Qué alquilas?',
      info: 'En los alquileres de menos de cuatro meses, un importe fijo queda exento y tributa el 60 % del resto. Una vivienda en la que no vives tributa como un negocio; los intereses de su préstamo van en Intereses de préstamos.',
      options: {
        platform: 'Mi vivienda, a través de una plataforma',
        private: 'Mi vivienda, por mi cuenta',
        other: 'Un inmueble en el que no vivo',
      },
    },
    dk_work_pension: {
      title: 'Aportaciones al plan de pensiones del trabajo',
      info: 'Tu parte y la de tu empleador durante el año, según tu nómina. Aumentan las deducciones por trabajo.',
    },
    dk_near_pension: {
      title: '¿Te quedan 15 años o menos para la edad de jubilación?',
    },
    dk_born: {
      title: 'Año de nacimiento',
      info: 'Determina la deducción adicional para quienes se acercan a la edad de jubilación.',
      options: {
        other: 'Otro año',
      },
    },
    dk_pensioner: {
      title: '¿Eres pensionista?',
      info: 'Con folkepension, førtidspension, seniorpension o tidlig pension. Una pensión laboral o privada por sí sola no cuenta.',
    },
    dk_family: {
      title: 'Hijos',
    },
    dk_single_parent: {
      title: '¿Cobras el complemento por hijos para familias monoparentales?',
      info: '«Ekstra børnetilskud» durante todo el año.',
    },
    tr_declared: {
      title: '¿Tienes que declarar tus salarios?',
      info: 'Si tienes dos o más empleadores y, excluido uno, los demás te pagaron en total más de 400.000 TL en salarios sujetos a impuestos en 2026 (unas 511.000 TL en 2027). También si el total supera las 5.300.000 TL (unas 6.774.000 TL).',
    },
    tr_abroad: {
      title: '¿Tienes ingresos del extranjero o dividendos elevados?',
      info: 'Entonces tienes que declararlos en marzo.',
    },
    tr_trade: {
      title: '¿Qué tipo de negocio tienes?',
      info: 'Excluye el beneficio del método simplificado (basit usul) y los ingresos por contenidos o aplicaciones cobrados en la cuenta bancaria que retiene el 15 %: ya no tributan más.',
      options: {
        trader: 'Comercio u oficio',
        freelance: 'Profesión liberal',
      },
    },
    tr_disability: {
      title: 'Grado de discapacidad',
      info: 'El tuyo o el de una persona a tu cargo, según un informe autorizado que acredite una pérdida de capacidad laboral del 80 %, 60 % o 40 %.',
      options: {
        none: 'Ninguno',
        first: 'Primer grado',
        second: 'Segundo grado',
        third: 'Tercer grado',
      },
    },
    tr_young: {
      title: '¿Es tu primer negocio, iniciado antes de los 29 años y en los últimos tres años?',
      info: 'Entonces una parte fija de su beneficio queda libre de impuestos cada año.',
    },
    tr_letting: {
      title: '¿Qué gastos deduces de tus ingresos por alquiler?',
      info: 'Elegir el quince por ciento fijo te vincula durante dos años. Los intereses de un préstamo para una vivienda alquilada no cuentan como gasto.',
      options: {
        flat: '15 % fijo',
        actual: 'Gastos reales',
      },
    },
    tr_punctual: {
      title: '¿Has declarado y pagado a tiempo durante tres años?',
      info: 'En ese caso, el impuesto de tu negocio se reduce un 5 %.',
    },
    ua_trade: {
      title: '¿Cómo tributa tu negocio?',
      info: 'Las cotizaciones sociales (ЄСВ) se pagan aparte y no se incluyen aquí. En los grupos 1 y 2 se usa el máximo que puede exigir un municipio.',
      options: {
        group3: 'Impuesto único, grupo 3 (5 % y contribución del 1 %)',
        group3vat: 'Impuesto único, grupo 3 con IVA (3 % y contribución del 1 %)',
        group2: 'Impuesto único, grupo 2 (importe fijo)',
        group1: 'Impuesto único, grupo 1 (importe fijo)',
        general: 'Régimen general',
        professional: 'Profesión independiente',
      },
    },
    ua_abroad: {
      title: '¿Tienes ingresos del extranjero?',
      info: 'Entonces tienes que presentar la declaración antes del 30 de abril.',
    },
    ua_work: {
      title: '¿Quién te paga el sueldo?',
      info: 'La paga del servicio (грошове забезпечення) no da derecho a devolución de impuestos.',
      options: {
        job: 'Un empleador',
        military: 'Servicio militar',
        police: 'Policía o servicio de rescate',
      },
    },
    ua_displaced: {
      title: '¿Eres una persona desplazada, combatiente o con discapacidad a causa de la guerra?',
      info: 'Entonces cuenta el alquiler, cuando ni tú ni tu cónyuge, padres o hijos tenéis vivienda propia fuera del territorio ocupado ni recibís ayudas para vivienda.',
    },
    ua_family: {
      title: 'Seguro de vida para tu familia',
    },
    br_senior: {
      title: '¿Tienes 65 años o más y cobras una pensión?',
      info: 'Parte de la pensión queda exenta desde el mes en que cumpliste 65 años.',
    },
    br_joint: {
      title: '¿Presentas una declaración conjunta con tu cónyuge?',
      info: 'Se aplica una sola escala a ambos ingresos, así que suele salir más barato declarar por separado.',
    },
    br_family: {
      title: 'Personas a tu cargo',
      info: 'Hijos de hasta 21 años o hasta 24 si estudian, y padres con pocos ingresos. Cada uno solo puede figurar en una declaración.',
    },
    mx_letting: {
      title: '¿Qué deduces de tus ingresos por arrendamiento?',
      options: {
        blind: 'Deducción opcional del 35 %, sin comprobantes',
        actual: 'Gastos reales, con facturas',
      },
    },
    mx_pupils: {
      title: 'Alumnos de escuelas particulares',
      info: 'Tú, tu cónyuge, padres, hijos o nietos con ingresos inferiores a una UMA anual (42,794.64 pesos en 2026).',
    },
    mx_family: {
      title: 'Familiares cuyos gastos pagas',
    },
    in_regime: {
      title: 'Régimen fiscal',
      info: 'El régimen nuevo es el estándar y casi no admite desgravaciones. El antiguo se elige en una declaración presentada en plazo. Con un negocio, entonces se mantiene y solo puede dejarse una vez.',
      options: {
        best: 'El más favorable',
        new: 'Régimen nuevo',
        old: 'Régimen antiguo',
      },
    },
    in_age: {
      title: 'Tu edad el 31 de marzo',
    },
    in_trade: {
      title: '¿Cómo tributa tu negocio?',
      info: 'Un negocio pequeño puede tomar una parte fija de sus ingresos como beneficio, sin libros: profesiones hasta 50 lakh ₹, otros hasta 2 crore ₹, o 75 lakh ₹ y 3 crore ₹ con un máximo del 5 % en efectivo. Las profesiones son derecho, medicina, ingeniería, arquitectura, contabilidad, consultoría técnica, interiorismo, informática, secretaría de sociedades y cine. El trabajo a comisión o de agencia necesita libros.',
      options: {
        profession: 'Profesión liberal, 50 % de la facturación',
        online: 'Comercio con cobros bancarios, 6 %',
        cash: 'Comercio con cobros en efectivo, 8 %',
        books: 'Contabilidad, facturación menos gastos',
      },
    },
    in_disability: {
      title: '¿Tienes un certificado de discapacidad?',
      options: {
        none: 'No',
        some: '40 % o más',
        severe: '80 % o más',
      },
    },
    in_dependant: {
      title: '¿Tienes a tu cargo a alguien con discapacidad?',
      options: {
        none: 'No',
        some: '40 % o más',
        severe: '80 % o más',
      },
    },
    in_senior_spouse: {
      title: '¿Tu cónyuge tiene 60 años o más?',
    },
    in_senior_parents: {
      title: '¿Alguno de tus padres tiene 60 años o más?',
    },
    in_basic: {
      title: 'Salario base y complemento por coste de vida',
      info: 'Importe anual según tu nómina. Si dejas el 0, se usa la mitad de tu salario.',
    },
    in_hra: {
      title: 'Complemento de alquiler (HRA)',
      info: 'Importe anual incluido en tu salario. Si no lo cobras, deja el 0 y se aplicará otra norma al alquiler.',
    },
    in_metro: {
      title: '¿Vives de alquiler en una de las ocho grandes ciudades?',
      info: 'Bombay, Delhi, Calcuta, Chennai, Hyderabad, Pune, Ahmedabad o Bengaluru.',
    },
    in_government: {
      title: '¿Trabajas para el Gobierno?',
    },
    cn_trade: {
      title: '¿Qué tipo de ingresos genera tu negocio?',
      info: 'Los honorarios por servicios (劳务报酬) se liquidan con tu salario. Los empresarios individuales (个体工商户) presentan una declaración aparte y de momento pagan la mitad del impuesto; un socio o el dueño de una empresa de propietario único paga el doble de lo que se muestra.',
      options: {
        fees: 'Honorarios por servicios',
        trader: 'Empresario individual (个体工商户)',
      },
    },
    cn_rent: {
      title: '¿Vives de alquiler en la ciudad donde trabajas?',
      info: 'Ni tú ni tu cónyuge tenéis vivienda en propiedad allí ni deducís por un préstamo hipotecario este año. El importe depende de la ciudad.',
      options: {
        none: 'No',
        big: 'Municipio de administración directa, capital provincial o ciudad como Shenzhen',
        middle: 'Otra ciudad con más de un millón de habitantes registrados',
        small: 'Ciudad más pequeña',
      },
    },
    cn_loan: {
      title: '¿Pagas un préstamo por tu primera vivienda?',
      info: 'Hasta 240 meses y por una sola vivienda en toda la vida. La mitad cada uno si ambos comprasteis antes de casaros.',
      options: {
        none: 'No',
        full: 'Sí, deduzco el total',
        half: 'Sí, deducimos la mitad cada uno',
      },
    },
    cn_study: {
      title: '¿Estás estudiando?',
      info: 'Los estudios universitarios cuentan hasta 48 meses y los certificados, el año en que se expiden.',
      options: {
        none: 'No',
        degree: 'Estudios universitarios',
        certificate: 'Certificado profesional',
        both: 'Ambos',
      },
    },
    cn_let: {
      title: '¿Qué alquilas a terceros?',
      options: {
        home: 'Una vivienda',
        shop: 'Un local, una oficina o una plaza de aparcamiento',
      },
    },
    cn_months: {
      title: 'Meses que no cuentan en {{year}}',
      info: 'Cada importe se calcula por meses: un alquiler desde el inicio del contrato, un préstamo desde la primera cuota, un hijo desde que nace y un progenitor desde el mes en que cumple 60 años. Deja el 0 si cuenta todo el año.',
    },
    cn_children: {
      title: 'Hijos, desde el nacimiento hasta el final de los estudios a tiempo completo',
      info: 'Incluido el doctorado. Un progenitor deduce el total o cada uno la mitad.',
    },
    cn_elders: {
      title: '¿Alguno de tus padres tiene 60 años o más?',
    },
    cn_siblings_question: {
      title: '¿Quién más contribuye a mantenerlos?',
      info: 'Aquí se reparte por igual. Podéis acordar otro reparto, hasta 1.500 ¥ al mes por persona.',
    },
    nz_supported: {
      title:
        '¿Cobraste alguna prestación o NZ Super, o alguno de los dos cobró Working for Families?',
      info: 'La pensión de veterano cuenta igual que NZ Super. En estos casos no se aplica el crédito fiscal para trabajadores independientes. Aquí no se calcula la prestación Working for Families.',
    },
    nz_childcare: {
      title: '¿Pagas por el cuidado de un hijo de 5 años o menos?',
      info: 'En un centro de educación infantil autorizado o un kōhanga reo.',
    },
    nz_partner_income: {
      title: 'Ingresos anuales de tu pareja',
      info: 'FamilyBoost tiene en cuenta los ingresos del hogar. Pon 0 si tu pareja no tiene ingresos.',
    },
    jp_single_parent: {
      title: '¿Mantienes a un hijo sin convivir con una pareja?',
      info: 'Un hijo de cualquier edad con ingresos de hasta 620.000 ¥, sin que convivas con una pareja.',
    },
    au_pension: {
      title: '¿Cobras la Age Pension?',
      info: 'Cumples los requisitos si solo tus ingresos o tu patrimonio te impiden cobrarla. De ello dependen la bonificación para mayores y la del seguro médico.',
      options: {
        paid: 'Sí, la cobro',
        qualify: 'No, pero cumplo los requisitos',
        no: 'No, y no cumplo los requisitos',
      },
    },
    au_partner_senior: {
      title: '¿Tu pareja también cumple los requisitos de la Age Pension?',
      info: 'En ese caso, la parte de la bonificación para mayores que no use tu pareja pasa a ti.',
    },
    es_loyal_giver: {
      title:
        '¿Has donado a las mismas entidades un importe igual en cada uno de los dos últimos años?',
      info: 'Entonces el 45 % de un donativo por encima de 250 € se deduce de tu cuota, no el 40 %.',
    },
    es_disability: {
      title: '¿Tienes un certificado de discapacidad?',
      options: {
        none: 'No',
        some: 'Del 33 % al 64 %',
        help: 'Del 33 % al 64 % y necesito ayuda de terceras personas',
        severe: '65 % o más',
      },
    },
    es_spouse_age: {
      title: 'Edad de tu cónyuge a 31 de diciembre',
    },
    es_spouse_disability: {
      title: '¿Tu cónyuge tiene un certificado de discapacidad?',
      options: {
        none: 'No',
        some: 'Del 33 % al 64 %',
        help: 'Del 33 % al 64 % y necesita ayuda de terceras personas',
        severe: '65 % o más',
      },
    },
    es_disabled_family: {
      title: '¿Alguno de ellos tiene discapacidad?',
    },
    no_drawing: {
      title: '¿Qué porcentaje de la pensión cobras?',
      info: 'Tu uttaksgrad en Nav.',
    },
    us_spouse_age: {
      title: 'Edad de tu cónyuge el 31 de diciembre',
    },
    id_marital: {
      title: 'Estado civil el 1 de enero',
      info: 'Si la esposa tiene un solo empleador, su impuesto es definitivo y se mantiene aparte. Si tiene un negocio o varios empleadores, se suman sus ingresos. Si cada uno presenta su declaración, por separación de bienes (PH) o por decisión de la esposa (MT), el impuesto sobre ambos ingresos se reparte según lo que gana cada uno.',
      options: {
        single: 'Soltero/a',
        apart: 'Casado/a, sin sumar los ingresos de mi cónyuge',
        wife: 'Casada, solo por mi salario',
        added: 'Casado/a, ambos ingresos en una declaración',
        split: 'Casado/a, cada uno presenta su declaración',
      },
    },
    id_spouse_net: {
      title: 'Ingresos netos anuales de tu cónyuge',
      info: 'Después de los gastos del trabajo y las aportaciones a pensiones, como en su propia declaración.',
    },
    id_spouse_pay: {
      title: '¿Los otros ingresos proceden de un empleo?',
      info: 'Si proceden de un negocio, elige No e introduce el beneficio.',
    },
    id_borne: {
      title: '¿El Estado paga el impuesto sobre tu salario?',
      info: 'PPh 21 DTP en 2026 para los sectores textil, confección, calzado, cuero, muebles y turismo, con salarios de hasta 10 millones de Rp al mes.',
    },
    se_born_1959: {
      title: '¿Naciste en 1959?',
      info: 'En ese caso, tu negocio paga las cotizaciones íntegras en 2026. Elige No si cobraste la pensión estatal completa todo el año.',
    },
    tr_high_income: {
      title: '¿Superan tus ingresos totales el límite para la exención por alquiler?',
      info: '1.500.000 TL antes de impuestos en 2026 y unas 1.917.000 TL en 2027. También cuentan los salarios, intereses y pensiones.',
    },
    vn_trade: {
      title: '¿A qué se dedica tu negocio?',
      options: {
        services: 'Servicios',
        goods: 'Venta de bienes',
        production: 'Producción o transporte',
        digital: 'Contenido digital, alquiler de bienes o comisiones de agencia',
        other: 'Otra actividad',
      },
    },
    ca_oas: {
      title: 'Importe recibido de Old Age Security',
      info: 'Casilla 18 de tu T4A(OAS). Introdúcela también en otros ingresos. Si tus ingresos netos superan los 95.323 $ en 2026 o los 97.801 $ en 2027, devuelves una parte.',
    },
    ie_spouse_65: {
      title: '¿Tu cónyuge tiene 65 años o más?',
    },
    ie_bereaved: {
      title: '¿Cuándo enviudaste?',
      info: 'Si tienes hijos, recibes un crédito fiscal adicional durante los cinco años siguientes.',
      options: {
        longer: 'Hace más de cinco años',
        same: 'En {{year}}',
        one: 'El año anterior',
        two: 'Dos años antes',
        three: 'Tres años antes',
        four: 'Cuatro años antes',
        five: 'Cinco años antes',
      },
    },
    it_bonus_paid: {
      title: '¿Tu empleador añadió los complementos para salarios bajos?',
      info: '«Trattamento integrativo» y «somma aggiuntiva» en tu nómina. El personal doméstico cuyo empleador no practica retenciones los recibe a través de la declaración.',
    },
    ie_welfare: {
      title: 'Pensión pública u otras prestaciones sujetas a impuestos',
      info: 'Del año completo. Tributan, pero sin USC ni PRSI.',
    },
    ie_part_time: {
      title: '¿Son a tiempo parcial todos esos cursos?',
    },
  },
  options: {
    single: 'Soltero/a',
    married: 'Casado/a',
    divorced: 'Divorciado/a',
    widowed: 'Viudo/a',
    salary: 'Salario',
    business: 'Negocio o freelance',
    rental: 'Alquiler',
    investment: 'Dividendos e intereses',
  },
  counts: {
    child_under: 'Menores de {{age}} años',
    child_between: 'De {{from}} a {{to}} años',
    child_disabled: 'Con discapacidad',
    hk_children_older: 'Hijos mayores',
    hk_children_young: 'Nacidos este año fiscal o el anterior',
    hk_parents60_home: 'Padres de 60 años o más que viven contigo',
    hk_parents60: 'Padres de 60 años o más que viven en otro domicilio',
    hk_parents55_home: 'Padres de 55 a 59 años que viven contigo',
    hk_parents55: 'Padres de 55 a 59 años que viven en otro domicilio',
    hk_siblings: 'Hermanos solteros',
    hk_care_homes: 'Padres en una residencia que pagas tú',
    hk_disabled_dependants: 'De todos ellos, con discapacidad',
    hk_insured: 'Personas aseguradas',
    dependants: 'Personas a cargo',
    kr_children_older: 'Nacidos en 2016 o antes',
    kr_children_younger: 'Nacidos a partir de 2017',
    kr_newborns: 'Nacidos o adoptados este año fiscal',
    kr_parents: 'Padres o hermanos de 60 años o más',
    kr_seniors: 'Personas de 70 años o más, contándote a ti',
    kr_disabled: 'Personas con discapacidad o enfermedad grave, contándote a ti',
    kr_university: 'Familiares en la universidad, sean cuales sean sus ingresos',
    th_children_first: 'Hijos',
    th_children_later: 'A partir del segundo hijo, nacidos desde 2018',
    th_parents: 'Padres',
    th_disabled_people: 'Personas con discapacidad a tu cargo',
    jp_elders: '70 años o más',
    jp_elders_home: 'Padres de 70 años o más que viven contigo',
    jp_disabled: 'Con discapacidad',
    jp_severe: 'Con discapacidad grave',
    jp_severe_home: 'Familiar con discapacidad grave que vive contigo',
    tw_preschool: 'Hijos de 6 años o menos',
    tw_minors: 'Hijos de 7 a 17 años',
    tw_students: 'Hijos en la universidad',
    tw_others: 'Padres y otras personas a cargo',
    tw_over70: 'De tus padres y abuelos, los de 70 años o más',
    tw_disabled: 'Personas con tarjeta de discapacidad, contándote a ti',
    tw_in_care: 'Personas que necesitan cuidados de larga duración, contándote a ti',
    gb_children: 'Hijos',
    ie_courses: 'Estudios superiores cuya matrícula pagas',
    ie_incapacitated: 'Hijos con incapacidad permanente',
    ie_relatives: 'Familiares a los que mantienes',
    ie_insured_children: 'Hijos con un seguro médico que paga tu empleador',
    ie_blind: 'Tú o tu cónyuge, con ceguera',
    us_in_care: 'Hijos menores de 13 años o con discapacidad en centros de cuidado diurno',
    us_dependents: 'Otras personas a cargo',
    us_students: 'Estudiantes en sus primeros cuatro años de universidad',
    us_blind: 'Tú o tu cónyuge, con ceguera',
    au_children: 'Hijos a cargo',
    au_uncovered: 'Meses sin cobertura hospitalaria privada',
    ca_disabled_children: 'De ellos, con crédito fiscal por discapacidad',
    de_children: 'Hijos por los que cobras la prestación familiar',
    de_under_14: 'De ellos, menores de 14 años',
    de_students: 'Hijos adultos en formación que viven fuera de casa',
    de_relatives: 'Familiares necesitados a los que das dinero',
    fr_children: 'Hijos que viven contigo',
    fr_shared: 'Hijos en custodia compartida',
    fr_under_6: 'De todos ellos, menores de 6 años el 1 de enero',
    fr_disabled: 'Personas del hogar con tarjeta de discapacidad, contándote a ti',
    fr_elders: 'Tú o tu cónyuge, mayores de 65 años o con discapacidad',
    fr_adults: 'Hijos adultos a tu cargo que no figuran en tu declaración',
    es_children: 'Hijos',
    es_under_3: 'De ellos, menores de 3 años',
    es_parents_65: 'Padres de 65 a 74 años',
    es_parents_75: 'Padres de 75 años o más',
    es_disabled_children: 'Hijos con discapacidad del 33 % al 64 %',
    es_severe_children: 'Hijos con discapacidad del 65 % o más',
    es_disabled_parents: 'Padres con discapacidad del 33 % al 64 %',
    es_severe_parents: 'Padres con discapacidad del 65 % o más',
    it_parents: 'Padres o abuelos que viven contigo',
    pt_shared: 'Hijos de estos que viven la mitad del tiempo con el otro progenitor',
    pt_parents: 'Padres o abuelos que viven contigo',
    pt_disabled_family: 'De todos ellos, con discapacidad del 60 % o más',
    pl_children: 'Hijos',
    no_special: 'De 12 años o más que necesitan cuidados especiales',
    dk_supported: 'Hijos que viven en otro domicilio y por los que pagas alimentos',
    ua_insured: 'Tu cónyuge, padres o hijos cuyo seguro de vida o pensión pagas',
    br_pupils: 'Tú y las personas a tu cargo cuyos estudios pagas, también por orden judicial',
    mx_kindergarten: 'Preescolar',
    mx_primary: 'Primaria',
    mx_secondary: 'Secundaria',
    mx_technical: 'Profesional técnico',
    mx_high: 'Bachillerato',
    mx_relatives: 'Cónyuge, padres, abuelos, hijos o nietos con pocos ingresos',
    cn_whole: 'Deduzco el total',
    cn_shared: 'Deducimos la mitad cada uno',
    cn_siblings: 'Hermanos',
    cn_months_home: 'Sin el alquiler o el préstamo',
    cn_months_study: 'Sin los estudios universitarios',
    cn_months_child: 'Antes del nacimiento de un hijo',
    cn_months_elder: 'Antes de que tu padre o madre cumpliera 60 años',
    ca_infirm:
      'Familiares adultos con pocos ingresos que dependen de ti por una enfermedad o discapacidad',
  },
  groups: {
    kr_retirement: {
      title: 'Ahorro para la jubilación e IRP',
      allowed: 'Tus aportaciones a una cuenta de ahorro para la jubilación o a un IRP',
      not_allowed: 'La parte de tu empleador\nUna cuenta de tu cónyuge',
    },
    th_retirement: {
      title: 'Ahorro para la jubilación',
      allowed:
        'Fondo de previsión, GPF, RMF y National Savings Fund\nEl seguro de renta vitalicia aprovecha el límite restante',
      not_allowed: 'Aportaciones de tu empleador\nThai ESG, que tiene su propio límite',
    },
    th_life: {
      title: 'Seguros de vida y salud',
      allowed: 'Tu seguro de vida y el de salud dentro del mismo límite',
      not_allowed: 'Pólizas de tus hijos\nFacturas médicas',
    },
    mx_general: {
      title: 'Límite general',
      allowed:
        'Lo comparten los gastos médicos, lentes, seguro de gastos médicos, intereses hipotecarios, transporte escolar, gastos funerarios y donativos',
      not_allowed:
        'Colegiaturas, ahorro para el retiro y gastos por discapacidad, que tienen sus propios límites',
    },
    tr_schooling: {
      title: 'Educación y salud',
      allowed: 'Ambos comparten un límite del 10 % de los ingresos que declares',
      not_allowed: 'Primas de seguros, que tienen su propio límite',
    },
  },
  lines: {
    hk_basic: {
      title: 'Desgravación básica',
      allowed: 'Quienes tributen por un salario en Hong Kong',
    },
    hk_married: {
      title: 'Desgravación por matrimonio',
      allowed: 'Cónyuge sin salario\nParejas que tributan conjuntamente',
    },
    hk_child: {
      title: 'Desgravación por hijos',
      allowed:
        'Hijos solteros menores de 18 años\nHasta los 24 años si estudian a tiempo completo\nEl doble durante los dos primeros años fiscales',
    },
    hk_single_parent: {
      title: 'Familia monoparental',
      allowed: 'Cuidado exclusivo o principal de un hijo por el que deduces',
    },
    hk_parent: {
      title: 'Padres y abuelos',
      allowed: 'Residentes en Hong Kong de 55 años o más\nEl doble si viven contigo',
    },
    hk_sibling: {
      title: 'Hermanos',
      allowed:
        'Solteros y principalmente a tu cargo, con los mismos requisitos de edad que los hijos',
    },
    hk_disabled: {
      title: 'Discapacidad propia',
      allowed: 'Quienes tengan derecho a la Disability Allowance',
    },
    hk_disabled_dependant: {
      title: 'Personas a cargo con discapacidad',
      allowed: 'Familiares por los que deduces y que tienen derecho a la Disability Allowance',
    },
    hk_education: {
      title: 'Formación propia',
      allowed:
        'Matrícula de un curso relacionado con el trabajo en un centro reconocido\nTasas de examen para una cualificación profesional',
      not_allowed:
        'Cursos de ocio y profesores particulares\nImportes reembolsados por tu empleador o un fondo',
    },
    hk_rent: {
      title: 'Alquiler',
      allowed:
        'Alquiler de tu vivienda habitual con contrato sellado\nGastos de gestión incluidos en el alquiler',
      not_allowed: 'Vivienda pública\nSi el arrendador es un familiar o tu propia empresa',
    },
    hk_home_loan: {
      title: 'Intereses hipotecarios',
      allowed:
        'Tu parte de los intereses de la vivienda en la que vives\nDurante 20 años fiscales en total',
      not_allowed: 'Amortización del capital del préstamo\nIntereses anteriores a la mudanza',
    },
    hk_mpf: {
      title: 'Aportaciones al MPF',
      allowed: 'Tu 5 % obligatorio\nAportaciones a ORSO hasta el mismo importe',
      not_allowed: 'El 5 % de tu empleador\nAportaciones voluntarias ordinarias',
    },
    hk_vhis: {
      title: 'Seguro médico voluntario (VHIS)',
      allowed:
        'Primas de un plan VHIS certificado\nPlanes para tu cónyuge, hijos, padres o hermanos',
      not_allowed:
        'Cobertura médica ajena a un plan VHIS certificado\nLa parte de la póliza que corresponde al seguro de vida',
    },
    hk_annuity: {
      title: 'Renta vitalicia y MPF voluntario',
      allowed:
        'Aportaciones a tu propia cuenta TVC\nPrimas de una renta vitalicia diferida certificada',
      not_allowed: 'Aportaciones voluntarias ordinarias al MPF\nRentas vitalicias sin certificar',
    },
    hk_care_home: {
      title: 'Residencia para tus padres',
      allowed:
        'Alojamiento, comidas y cuidados de enfermería en una residencia autorizada de Hong Kong',
      not_allowed:
        'Gastos médicos facturados a través de la residencia\nUn progenitor por el que también aplicas la desgravación por padres',
    },
    hk_fertility: {
      title: 'Tratamiento de fertilidad',
      allowed:
        'Fecundación in vitro y pruebas y medicamentos relacionados en un centro autorizado de Hong Kong, con su justificante firmado',
      not_allowed: 'Tratamiento fuera de Hong Kong\nCongelación de óvulos sin motivo médico',
    },
    hk_work_costs: {
      title: 'Gastos del trabajo',
      allowed:
        'Cuota de una organización profesional exigida por tu trabajo\nLavado del uniforme obligatorio',
      not_allowed:
        'Desplazamientos de ida y vuelta al trabajo\nGastos que te reembolse tu empleador',
    },
    hk_let_interest: {
      title: 'Intereses de la vivienda alquilada',
      allowed: 'Intereses del préstamo con el que compraste la vivienda que alquilas',
      not_allowed:
        'Meses en que estuvo vacía o viviste allí\nAmortización del capital del préstamo',
    },
    hk_rental_expense: {
      title: 'Tasas y alquileres incobrables',
      allowed: 'Tasas que pagaste como propietario\nAlquileres que ya no puedes cobrar',
      not_allowed:
        'Reparaciones y gastos de gestión, por los que ya se descuenta la quinta parte del alquiler',
    },
    hk_donations: {
      title: 'Donaciones',
      allowed:
        'Dinero donado a entidades benéficas de la lista del IRD o al Gobierno con fines benéficos',
      not_allowed:
        'Boletos de rifas y entradas a espectáculos y bazares\nDonaciones que sumen menos de 100 HK$ en todo el año',
    },
    vn_self: {
      title: 'Deducción personal',
      allowed: 'Todos los residentes con salario, por el año completo',
    },
    vn_dependants: {
      title: 'Personas a cargo',
      allowed: 'Cada persona a cargo inscrita, por el año completo',
    },
    vn_insurance: {
      title: 'Seguros obligatorios',
      allowed: 'Seguros social, médico y de desempleo descontados de tu nómina',
      not_allowed: 'La parte de tu empleador',
    },
    vn_medical: {
      title: 'Gastos médicos',
      allowed:
        'Tratamiento en Vietnam incluido en la lista del seguro médico, para ti o una persona a tu cargo\nFactura y desglose de gastos del hospital',
      not_allowed:
        'Tratamiento fuera de esa lista o en el extranjero\nLo que pagó el seguro o tu empleador\nDeclaración que liquida tu empleador',
    },
    vn_tuition: {
      title: 'Matrícula',
      allowed:
        'Matrícula desde preescolar hasta la universidad o de un curso de formación profesional\nPara ti o una persona a tu cargo, con factura',
      not_allowed:
        'Centros en el extranjero y gastos distintos de la matrícula\nDeclaración que liquida tu empleador',
    },
    vn_pension_life: {
      title: 'Seguros de jubilación y vida',
      allowed:
        'Planes de pensiones voluntarios y primas de seguros de vida\nLas aportaciones de tu empleador a tu favor cuentan para el límite',
      not_allowed: 'Cobertura médica y productos de ahorro',
    },
    vn_voluntary_insurance: {
      title: 'Seguro público voluntario',
      allowed:
        'Seguro social o médico voluntario que contrates por tu cuenta\nSeguro de responsabilidad civil obligatorio en tu profesión',
      not_allowed: 'Seguro médico privado\nLa parte que paga el Estado',
    },
    vn_charity: {
      title: 'Donaciones',
      allowed:
        'Fondos benéficos y de estudios reconocidos por el Estado\nHogares para niños, personas con discapacidad o mayores',
      not_allowed: 'Dinero entregado directamente a una persona',
    },
    vn_hardship: {
      title: 'Siniestros y enfermedades graves',
      allowed:
        'Reparaciones tras un incendio, inundación o accidente\nTratamiento de una enfermedad grave de la lista, con la aprobación de la oficina tributaria',
      not_allowed: 'Gastos que también deduces como gastos médicos\nLo que cubrió el seguro',
    },
    kr_employment: {
      title: 'Deducción por trabajo',
      allowed: 'Todos los asalariados, según una escala salarial',
    },
    kr_people: {
      title: 'Tú y tu familia',
      allowed:
        'Tú y tu cónyuge, padres e hijos con pocos ingresos\nMás por tener 70 años o más, por discapacidad o por familia monoparental',
    },
    kr_family_credit: {
      title: 'Hijos y matrimonio',
      allowed:
        'Hijos nacidos en 2016 o antes\nNacimiento, adopción o matrimonio durante el año cuando la ley lo permita',
    },
    kr_pension: {
      title: 'Pensión nacional',
      allowed: 'Tu parte, según tu certificado salarial',
      not_allowed: 'La parte de tu empleador',
    },
    kr_social: {
      title: 'Seguro médico y de empleo',
      allowed: 'Tu parte de los seguros médico, de cuidados de larga duración y de empleo',
      not_allowed: 'La parte de tu empleador',
    },
    kr_credit_card: {
      title: 'Tarjeta de crédito',
      allowed:
        'Gastos cotidianos que superen la cuarta parte de tu salario\nTarjetas de tu cónyuge, padres e hijos si tienen pocos ingresos\nDesde 2027, también los billetes de autobús y tren',
      not_allowed:
        'Suministros, impuestos y coches nuevos\nGastos escolares, compras en el extranjero o tarjetas de tus hermanos',
    },
    kr_debit_card: {
      title: 'Tarjeta de débito y efectivo',
      allowed:
        'Pagos con tarjeta de débito y en efectivo con recibo (현금영수증)\nDesde 2027, también los billetes de autobús y tren',
      not_allowed:
        'Suministros, impuestos y coches nuevos\nLo que ya incluyes en alquiler o seguros',
    },
    kr_culture: {
      title: 'Cultura y deporte',
      allowed: 'Libros, cine, espectáculos y museos\nEntradas al gimnasio y a la piscina',
      not_allowed:
        'Clases y entrenamiento personal\nLibros comprados con una tarjeta ya incluida arriba\nEl porcentaje superior en 2026 para salarios de más de 70 millones de ₩',
    },
    kr_market: {
      title: 'Mercados tradicionales',
      allowed: 'Compras en un mercado tradicional registrado',
      not_allowed: 'Supermercados y tiendas en línea',
    },
    kr_transport: {
      title: 'Transporte público',
      allowed: 'Autobús, metro y tren',
      not_allowed: 'Taxis y vuelos',
    },
    kr_housing_savings: {
      title: 'Ahorro para acceso a vivienda',
      allowed: 'Depósitos en una cuenta 주택청약종합저축',
      not_allowed:
        'Cuentas cerradas antes de plazo\nHogares con vivienda en propiedad o salarios superiores a 70 millones de ₩',
    },
    kr_jeonse: {
      title: 'Préstamo Jeonse',
      allowed: 'Amortización e intereses de un préstamo para la fianza',
      not_allowed: 'Préstamos contratados más de tres meses después de la mudanza',
    },
    kr_mortgage: {
      title: 'Intereses hipotecarios',
      allowed: 'Intereses de tu propio préstamo para tu única vivienda',
      not_allowed:
        'Amortización del capital del préstamo\nSegunda vivienda o vivienda que supere el precio máximo\nDesde 2027, un préstamo nuevo para una vivienda en la que no vives',
    },
    kr_rent: {
      title: 'Alquiler mensual',
      allowed:
        'Alquiler de un piso, officetel o goshiwon en el que estés empadronado\nTransferencias y contrato como justificantes\nDesde 2027 los empleados jóvenes obtienen el 17 %, que aquí no se cuenta',
      not_allowed:
        'La fianza\nSalario superior a 80 millones de ₩ o ingresos totales superiores a 70 millones de ₩\nVivienda de más de 85 m² con un precio oficial superior a 400 millones de ₩\nAlquiler incluido en los gastos con tarjeta',
    },
    kr_umbrella: {
      title: 'Yellow Umbrella',
      allowed: 'Aportaciones de autónomos a 노란우산',
      not_allowed: 'Pagos por otra persona',
    },
    kr_growth_fund: {
      title: 'Fondo nacional de crecimiento',
      allowed: 'Aportaciones a la cuenta 국민성장펀드 desde mayo de 2026',
      not_allowed:
        'Dinero retirado antes de tres años\nQuienes hayan tenido más de 20 millones de ₩ en intereses y dividendos en alguno de los tres últimos años',
    },
    kr_medical_self: {
      title: 'Salud propia, de mayores y de niños',
      allowed:
        'Hospital y medicinas para ti, mayores de 65 años, niños menores de 6 el 1 de enero o un familiar con discapacidad\nGafas y centro posparto, hasta sus límites',
      not_allowed: 'Lo que reembolsó el seguro\nCirugía estética y suplementos',
    },
    kr_medical_family: {
      title: 'Salud del resto de la familia',
      allowed: 'Hospital y medicamentos para tu cónyuge, hijos y otras personas a tu cargo',
      not_allowed: 'Lo que reembolsó el seguro\nCirugía estética y suplementos',
    },
    kr_fertility: {
      title: 'Tratamiento de fertilidad',
      allowed: 'Tratamiento y medicamentos recetados para la infertilidad',
      not_allowed: 'Gastos cubiertos por un programa público',
    },
    kr_education_self: {
      title: 'Tus estudios',
      allowed:
        'Universidad, posgrado y formación laboral reconocida\nPagos de tu propio préstamo de estudios',
      not_allowed: 'Clases de idiomas y cursos de ocio\nLo que pagó tu empleador',
    },
    kr_education_school: {
      title: 'Colegio y preescolar',
      allowed:
        'Cuotas, comidas y uniformes, hasta un límite por hijo\nPreescolar y clases de arte o deporte para los más pequeños',
      not_allowed: 'Academias privadas para escolares',
    },
    kr_education_university: {
      title: 'Universidad de tu familia',
      allowed:
        'Matrícula de un hijo, tu cónyuge, un hermano o una hermana, sean cuales sean sus ingresos',
      not_allowed:
        'Posgrados de familiares\nLo que cubrió una beca o el préstamo del propio estudiante',
    },
    kr_insurance: {
      title: 'Seguros',
      allowed: 'Seguros de vida, accidentes y coche para ti o una persona a tu cargo',
      not_allowed: 'Seguros de ahorro\nPólizas de personas que no están a tu cargo',
    },
    kr_pension_savings: {
      title: 'Ahorro para la jubilación',
      allowed: 'Tus aportaciones a una cuenta 연금저축',
      not_allowed: 'Cuenta de tu cónyuge',
    },
    kr_irp: {
      title: 'Cuenta de jubilación (IRP)',
      allowed:
        'Tus propias aportaciones a un IRP o plan DC\nDesde 2027 los empleados jóvenes obtienen el 15 %, que aquí no se cuenta',
      not_allowed: 'La parte de tu empleador',
    },
    kr_donations: {
      title: 'Donaciones',
      allowed: 'Entidades benéficas registradas y cuotas sindicales',
      not_allowed: 'Asociaciones de clanes y reuniones de antiguos alumnos',
    },
    kr_hometown: {
      title: 'Donación a otro municipio',
      allowed:
        'Tu donación a un municipio distinto del de residencia\nDesde 2027, donar a algunas regiones da más, y aquí no se cuenta',
      not_allowed: 'Donaciones a nombre de otra persona',
    },
    kr_political: {
      title: 'Donación política',
      allowed: 'Tu donación a un partido o al fondo de sus simpatizantes',
      not_allowed: 'Donaciones de empresas',
    },
    th_expenses: {
      title: 'Gastos del trabajo',
      allowed: 'Salario y honorarios freelance: la mitad, hasta un límite',
    },
    th_senior: {
      title: '65 años o más o discapacidad',
      allowed: 'Se resta de tus ingresos en primer lugar',
    },
    th_self: {
      title: 'Desgravación personal',
      allowed: 'Todos los que presentan declaración',
    },
    th_spouse: {
      title: 'Cónyuge',
      allowed: 'Cónyuge legal sin ingresos o en declaración conjunta',
    },
    th_children: {
      title: 'Hijos',
      allowed: 'Más a partir del segundo hijo si nació en 2018 o después',
    },
    th_parents: {
      title: 'Padres',
      allowed: 'De 60 años o más con pocos ingresos, una vez por progenitor',
    },
    th_disabled: {
      title: 'Personas a cargo con discapacidad',
      allowed: 'Personas en cuya tarjeta de discapacidad figuras como cuidador',
    },
    th_social: {
      title: 'Seguridad social',
      allowed: 'Tus cotizaciones según los artículos 33, 39 o 40',
      not_allowed: 'La parte de tu empleador',
    },
    th_provident_fund: {
      title: 'Fondo de previsión',
      allowed:
        'Tus aportaciones a un fondo de previsión o a un fondo de profesores de centros privados',
      not_allowed: 'Aportaciones de tu empleador',
    },
    th_life: {
      title: 'Seguro de vida',
      allowed: 'Pólizas tailandesas de diez años o más',
      not_allowed:
        'Coberturas adicionales\nPólizas que devuelvan más de la quinta parte de la prima cada año',
    },
    th_health: {
      title: 'Seguro médico',
      allowed: 'Tu propia póliza médica',
      not_allowed: 'Facturas médicas\nPólizas de tu cónyuge o hijos',
    },
    th_parents_health: {
      title: 'Seguro médico de tus padres',
      allowed:
        'Pólizas médicas para padres con pocos ingresos\nUn solo límite para todos, compartido con los hermanos que también paguen',
      not_allowed: 'Tus suegros si tu cónyuge tiene ingresos',
    },
    th_rmf: {
      title: 'RMF',
      allowed: 'Participaciones compradas este año que conserves cinco años y hasta cumplir los 55',
      not_allowed: 'Participaciones traspasadas desde un fondo de previsión',
    },
    th_annuity: {
      title: 'Seguro de renta vitalicia',
      allowed:
        'Pólizas de renta vitalicia de diez años o más que paguen desde los 55 años\nPrimero usan el margen que quede del seguro de vida',
      not_allowed: 'Seguro de vida ordinario',
    },
    th_nsf: {
      title: 'National Savings Fund',
      allowed: 'Tus aportaciones a กอช.',
      not_allowed: 'Aportaciones del Estado',
    },
    th_thai_esg: {
      title: 'Thai ESG',
      allowed: 'Participaciones compradas hasta el 31 de diciembre y conservadas los años exigidos',
      not_allowed: 'SSF y fondos ordinarios',
    },
    th_mortgage: {
      title: 'Intereses hipotecarios',
      allowed:
        'Intereses de un préstamo garantizado con tu vivienda habitual\nA partes iguales entre los titulares del préstamo',
      not_allowed: 'Amortización del capital del préstamo',
    },
    th_maternity: {
      title: 'Atención prenatal y parto',
      allowed: 'Revisiones, medicamentos y parto, con recibos',
      not_allowed: 'Lo que pagó la seguridad social o el seguro',
    },
    th_solar: {
      title: 'Paneles solares en el tejado',
      allowed: 'Una instalación doméstica de hasta 10 kW conectada a la red, con factura e-Tax',
      not_allowed: 'Instalaciones sin conexión a la red\nFacturas en papel',
    },
    th_flood_home: {
      title: 'Inundación en la vivienda',
      allowed:
        'Reparaciones y materiales tras una inundación a partir del 15 de mayo en una zona declarada catastrófica',
      not_allowed:
        'Muebles y electrodomésticos que no sean fijos\nDaños fuera de una zona declarada catastrófica',
    },
    th_flood_car: {
      title: 'Inundación del vehículo',
      allowed:
        'Reparación de un coche o moto tras una inundación a partir del 15 de mayo en una zona declarada catastrófica',
      not_allowed: 'Daños fuera de una zona declarada catastrófica',
    },
    th_new_home: {
      title: 'Construcción de vivienda nueva',
      allowed:
        'Lo que pagaste del 9 de abril de 2024 al 31 de diciembre de 2025 a un constructor registrado en el IVA, en el año en que se termine la casa\nSolo cuentan los millones completos',
      not_allowed:
        'Todo lo pagado desde enero de 2026\nObras empezadas fuera de esas fechas y reformas',
    },
    th_art: {
      title: 'Arte tailandés',
      allowed:
        'Obras de artes visuales de artistas nacionales, Silpathorn o registrados, con factura fiscal',
      not_allowed: 'Obras de otros artistas y recuerdos',
    },
    th_political: {
      title: 'Donación a un partido político',
      allowed:
        'Donaciones de ciudadanos tailandeses a un partido registrado\nDesde 2027, solo a través de e-Donation',
      not_allowed: 'Donaciones de empresas',
    },
    th_donations_double: {
      title: 'Donaciones que cuentan el doble',
      allowed:
        'Colegios, universidades, hospitales públicos, entidades deportivas y fundaciones de la lista\nSolo a través de e-Donation',
      not_allowed: 'Donaciones que ya incluyes más abajo',
    },
    th_donations: {
      title: 'Otras donaciones',
      allowed: 'Templos, fundaciones y entidades benéficas a través de e-Donation',
      not_allowed:
        'Recibos en papel de esas entidades desde enero de 2026\nDonaciones de tu cónyuge si no tiene ingresos',
    },
    jp_employment: {
      title: 'Deducción por trabajo',
      allowed: 'Todos los asalariados, según una escala',
    },
    jp_basic: {
      title: 'Deducción básica',
      allowed: 'Para todos, con un importe menor a medida que aumentan los ingresos',
    },
    jp_spouse: {
      title: 'Cónyuge',
      allowed:
        'Cónyuge legal con un salario bajo si tus propios ingresos no superan los 10 millones de ¥',
    },
    jp_relatives: {
      title: 'Personas a cargo',
      allowed:
        'Familiares de 16 años o más con pocos ingresos\nMás de los 19 a los 22 años y a partir de los 70',
    },
    jp_disability: {
      title: 'Discapacidad',
      allowed:
        'Tú, o un cónyuge o familiar a tu cargo que gane hasta 1,36 millones de ¥\nCertificado de discapacidad o, desde los 65 años, reconocimiento del municipio',
    },
    jp_alone: {
      title: 'Familia monoparental o viuda',
      allowed: 'Si crías a un hijo sin pareja o eres viuda, con ingresos de hasta 5 millones de ¥',
    },
    jp_working_student: {
      title: 'Estudiantes que trabajan',
      allowed: 'Estudiantes con pocos ingresos propios',
    },
    jp_social: {
      title: 'Seguros sociales',
      allowed:
        'Seguros de pensiones, salud, dependencia y empleo que pagaste\nTambién los de tu familia si los pagaste tú',
      not_allowed: 'Primas descontadas de la pensión de un familiar',
    },
    jp_ideco: {
      title: 'iDeCo',
      allowed: 'Tus aportaciones cargadas durante el año natural',
      not_allowed:
        'Aportaciones al iDeCo de un cónyuge\nLas aportaciones de tu empleador, que también reducen tu propio límite',
    },
    jp_mutual_aid: {
      title: 'Mutualidad de pequeños negocios',
      allowed: 'Tus aportaciones a 小規模企業共済',
      not_allowed: 'Pagos por otra persona',
    },
    jp_life: {
      title: 'Seguro de vida',
      allowed: 'Primas del certificado de la aseguradora para contratos desde 2012',
      not_allowed:
        'Dividendos que recibiste de la póliza\nSeguros de ahorro de menos de cinco años',
    },
    jp_life_medical: {
      title: 'Seguro médico y de dependencia',
      allowed: 'Pólizas de hospitalización, cáncer y dependencia contratadas desde 2012',
      not_allowed: 'Seguro médico público, que se incluye más arriba',
    },
    jp_life_pension: {
      title: 'Seguro privado de pensiones',
      allowed: 'Pólizas con la cláusula adicional de pensión (税制適格特約)',
      not_allowed: 'Rentas vitalicias variables sin esa cláusula',
    },
    jp_earthquake: {
      title: 'Seguro de terremotos',
      allowed: 'Cobertura de tu vivienda habitual y tus pertenencias',
      not_allowed: 'La parte del seguro de incendios',
    },
    jp_medical: {
      title: 'Gastos médicos',
      allowed:
        'Tratamiento, medicamentos recetados y atención dental para la familia que vive contigo\nTren o autobús al hospital',
      not_allowed: 'Revisiones y vitaminas\nGasolina y aparcamiento',
    },
    jp_self_medication: {
      title: 'Automedicación',
      allowed: 'Medicamentos de farmacia identificados como incluidos en este régimen',
      not_allowed:
        'Combinarlo con gastos médicos, ya que solo cuenta una opción\nAños sin revisión médica ni vacunación',
    },
    jp_casualty: {
      title: 'Siniestros y robos',
      allowed: 'Coste de un siniestro o robo tras descontar lo cubierto por el seguro',
      not_allowed: 'Fraude\nViviendas de vacaciones y objetos de valor',
    },
    jp_donations: {
      title: 'Furusato y otras donaciones',
      allowed:
        'Furusato nozei y donaciones a entidades autorizadas\nLa mayor parte de furusato nozei se resta del impuesto de residencia del año siguiente, que aquí no se muestra',
      not_allowed:
        'Donaciones por el sistema de ventanilla única si no presentas declaración\nPagos para conseguir plaza en un colegio',
    },
    jp_npo: {
      title: 'Donaciones a ONG certificadas',
      allowed:
        'Organizaciones sin ánimo de lucro certificadas y entidades de interés público si el crédito fiscal te beneficia más que la deducción',
      not_allowed: 'Donaciones Furusato\nDonaciones ya incluidas arriba',
    },
    jp_home_loan: {
      title: 'Crédito fiscal hipotecario',
      allowed:
        'Saldo del préstamo a fin de año según el certificado del prestamista\nEl sobrante se resta del impuesto de residencia, que aquí no se muestra',
      not_allowed:
        'Préstamos de familiares o de menos de diez años\nAños en los que no vives en la vivienda',
    },
    tw_interest: {
      title: 'Intereses bancarios',
      allowed: 'Intereses de depósitos bancarios antes de impuestos',
      not_allowed:
        'Intereses de libretas de ahorro postal\nIntereses de bonos y letras que tributan en origen',
    },
    tw_dividends: {
      title: 'Dividendos',
      allowed: 'Dividendos de empresas taiwanesas antes de impuestos',
      not_allowed: 'Dividendos del extranjero',
    },
    tw_exemption: {
      title: 'Exenciones',
      allowed:
        'Tú, tu cónyuge y cada persona a tu cargo\nMás a partir de los 70 años y por tus hijos menores de edad',
    },
    tw_standard: {
      title: 'Deducción estándar',
      allowed: 'Quienes no superen ese importe al detallar sus deducciones',
    },
    tw_salary: {
      title: 'Deducción por salario',
      allowed: 'Cada persona que cobre un salario',
    },
    tw_savings: {
      title: 'Deducción por ahorro',
      allowed: 'Intereses de depósitos bancarios del hogar',
    },
    tw_disability: {
      title: 'Discapacidad',
      allowed: 'Cualquier miembro del hogar con tarjeta de discapacidad',
    },
    tw_preschool: {
      title: 'Hijos en edad preescolar',
      allowed: 'Tus hijos de 6 años o menos, con un importe mayor a partir del segundo',
    },
    tw_care: {
      title: 'Cuidados de larga duración',
      allowed:
        'Grado de dependencia de 2 a 8 y uso de los servicios, 90 días en una residencia o derecho a un cuidador extranjero\nHasta que alguna renta tribute al 20 %, o los dividendos al 28 %',
    },
    tw_living: {
      title: 'Diferencia por gastos básicos',
      allowed: 'La parte de los gastos básicos de manutención que no cubran tus demás deducciones',
    },
    tw_rent: {
      title: 'Alquiler',
      allowed: 'Alquiler de tu vivienda o de la de un hijo que estudie\nResidencia de estudiantes',
      not_allowed:
        'Parte cubierta por una ayuda al alquiler\nUna vivienda usada para un negocio, o en el extranjero',
    },
    tw_tuition: {
      title: 'Matrícula universitaria',
      allowed:
        'Matrícula de un hijo en la universidad o un centro de estudios superiores, también en el extranjero',
      not_allowed:
        'Tu matrícula o la de tu cónyuge\nLa universidad abierta y los tres primeros años de una universidad de cinco años\nLo que el Gobierno pagó de la matrícula',
    },
    tw_social: {
      title: 'Seguro médico y social',
      allowed:
        'Seguros nacionales de salud, laboral y de pensiones para ti, tu cónyuge, tus padres e hijos',
      not_allowed: 'La parte de tu empleador',
    },
    tw_insurance: {
      title: 'Seguros de vida y salud',
      allowed: 'Pólizas de vida, salud y accidentes, hasta un límite por asegurado',
      not_allowed: 'Seguros de coche y hogar\nPólizas de tus hermanos',
    },
    tw_medical: {
      title: 'Gastos médicos y parto',
      allowed:
        'Hospitales y clínicas públicos o concertados con el seguro médico, para cualquier miembro del hogar',
      not_allowed: 'Lo que pagó el seguro\nTratamientos estéticos y centros de posparto',
    },
    tw_mortgage: {
      title: 'Intereses hipotecarios',
      allowed:
        'Intereses del préstamo bancario con el que compraste tu vivienda, donde uno de vosotros está registrado, por encima de tu deducción por ahorro',
      not_allowed: 'Préstamos para reformas o consumo\nVivienda que alquilas a terceros',
    },
    tw_disaster: {
      title: 'Pérdidas por siniestros',
      allowed: 'Pérdidas por tifón, terremoto o incendio, con certificado de la oficina tributaria',
      not_allowed: 'Lo que cubrieron el seguro o las ayudas',
    },
    tw_charity: {
      title: 'Donaciones benéficas',
      allowed: 'Entidades benéficas, fundaciones y grupos culturales registrados',
      not_allowed: 'Donaciones a particulares\nGrupos sin registrar',
    },
    tw_government: {
      title: 'Donaciones al Gobierno',
      allowed: 'Organismos públicos y fuerzas armadas',
      not_allowed: 'Entidades benéficas privadas',
    },
    tw_political: {
      title: 'Donaciones políticas',
      allowed: 'Candidatos registrados, hasta NT$100,000 cada uno, partidos y grupos políticos',
      not_allowed: 'Partidos con menos del 1 % de los votos en las últimas elecciones',
    },
    gb_interest: {
      title: 'Intereses del ahorro',
      allowed: 'Intereses de bancos y sociedades de crédito hipotecario',
      not_allowed: 'Intereses de ISA',
    },
    gb_dividends: {
      title: 'Dividendos',
      allowed: 'Dividendos de acciones y fondos',
      not_allowed: 'Dividendos dentro de una ISA o un plan de pensiones',
    },
    gb_personal: {
      title: 'Personal Allowance',
      allowed: 'Para todos, con reducciones a medida que los ingresos superan las 100.000 £',
    },
    gb_marriage: {
      title: 'Marriage Allowance',
      allowed:
        'La que te cede tu cónyuge o pareja registrada si tributas al tipo básico (en Escocia, hasta el tipo intermedio)',
    },
    gb_blind: {
      title: 'Blind Person’s Allowance',
      allowed:
        'Personas con discapacidad visual grave reconocida\nEn Escocia e Irlanda del Norte, quienes no puedan hacer un trabajo que requiera la vista',
    },
    gb_subscriptions: {
      title: 'Cuotas profesionales',
      allowed: 'Entidades de la List 3 de HMRC, como un registro de enfermería',
      not_allowed: 'Cuotas vitalicias\nCuotas pagadas por tu empleador',
    },
    gb_uniform: {
      title: 'Uniforme y herramientas',
      allowed: 'Importe fijo de HMRC para tu profesión o gastos de lavado y reparación que pagaste',
      not_allowed: 'Ropa de uso cotidiano, aunque solo la lleves para trabajar',
    },
    gb_mileage: {
      title: 'Millas por trabajo',
      allowed:
        'Tarifa de HMRC por cada milla hasta clientes u otros centros de trabajo, menos lo que pagó tu empleador',
      not_allowed:
        'Trayectos habituales al trabajo\nCombustible además de la tarifa o coche de empresa\nTarifa completa a partir de 10.000 millas anuales, cuando pasa a 25 p y desde abril de 2027 a 35 p',
    },
    gb_travel: {
      title: 'Viajes y equipo de trabajo',
      allowed: 'Trenes, hoteles y equipo exclusivamente para el trabajo',
      not_allowed: 'Trayectos habituales al trabajo\nLo que reembolsó tu empleador',
    },
    gb_home_working: {
      title: 'Teletrabajo',
      allowed: 'Importe fijo semanal si no dispones de una oficina en tu trabajo',
      not_allowed: 'Trabajar en casa por decisión propia',
    },
    gb_pension: {
      title: 'Aportaciones a planes de pensiones',
      allowed:
        'Lo que aportaste a un plan personal de pensiones con tu salario después de impuestos',
      not_allowed:
        'Planes net pay y salary sacrifice, ya descontados de tu salario\nLa parte de tu empleador\nMás de 60.000 £ anuales en total si no queda margen de los tres años anteriores',
    },
    gb_pension_gross: {
      title: 'Pensión sin desgravación',
      allowed: 'Aportaciones a un plan que no añade nada por su cuenta',
      not_allowed: 'Aportaciones que tu entidad ya haya complementado',
    },
    gb_finance: {
      title: 'Intereses del arrendador',
      allowed:
        'Intereses hipotecarios y comisiones de préstamos por viviendas que alquilas a terceros',
      not_allowed: 'Amortización del capital del préstamo',
    },
    gb_eis: {
      title: 'Acciones EIS',
      allowed: 'Acciones nuevas con certificado EIS3',
      not_allowed: 'Acciones de tu propio empleador',
    },
    gb_seis: {
      title: 'Acciones SEIS',
      allowed: 'Acciones nuevas con certificado SEIS3',
      not_allowed: 'Acciones compradas a otra persona',
    },
    gb_vct: {
      title: 'Acciones VCT',
      allowed: 'Acciones nuevas de un Venture Capital Trust',
      not_allowed: 'Acciones compradas a otra persona',
    },
    gb_gift_aid: {
      title: 'Donaciones Gift Aid',
      allowed: 'Donaciones con declaración de Gift Aid',
      not_allowed: 'Entradas a eventos, boletos de rifas y bienes',
    },
    gb_shares: {
      title: 'Donación de acciones o terrenos',
      allowed: 'Acciones cotizadas o terrenos del Reino Unido donados a una entidad benéfica',
      not_allowed: 'Donaciones a un club deportivo',
    },
    ie_dividends: {
      title: 'Dividendos',
      allowed:
        'Dividendos irlandeses antes de la retención del 25 %: ese 25 % se cuenta como pagado',
      not_allowed:
        'Dividendos del extranjero: son otros ingresos\nIntereses de depósitos y fondos irlandeses, que tributan aparte',
    },
    ie_personal: {
      title: 'Crédito fiscal personal',
      allowed: 'Para todos, el doble para parejas que tributan conjuntamente',
    },
    ie_work_credit: {
      title: 'Créditos fiscales por trabajo',
      allowed: 'Cada uno de los dos que cobre un salario u obtenga beneficios',
    },
    ie_widowed: {
      title: 'Crédito fiscal por viudedad',
      allowed: 'Personas viudas sin crédito por familia monoparental',
    },
    ie_single_parent: {
      title: 'Crédito por familia monoparental',
      allowed: 'Un hijo que viva contigo y una ampliación del tramo ordinario',
    },
    ie_home_carer: {
      title: 'Crédito por cuidados en casa',
      allowed: 'Cónyuge que cuide a alguien en casa si resulta más favorable que ampliar el tramo',
    },
    ie_incapacitated: {
      title: 'Hijo con incapacidad',
      allowed: 'Cada hijo con incapacidad permanente para mantenerse por sí mismo',
    },
    ie_relatives: {
      title: 'Familiares a cargo',
      allowed: 'Familiares con pocos ingresos a los que mantienes',
    },
    ie_age: {
      title: 'Crédito fiscal por edad',
      allowed: 'Tú o tu cónyuge, a partir de los 65 años',
    },
    ie_blind: {
      title: 'Crédito fiscal por ceguera',
      allowed: 'Con certificado de un oftalmólogo',
    },
    ie_landlord: {
      title: 'Rental Income Relief',
      allowed: 'La quinta parte del beneficio del alquiler, hasta un límite',
    },
    ie_health: {
      title: 'Gastos de salud',
      allowed:
        'Facturas de medicina general, especialistas y hospitales y medicamentos recetados\nCoronas, endodoncias y ortodoncia, con Form Med 2',
      not_allowed:
        'Empastes, limpiezas dentales, revisiones de la vista y gafas\nLo que reembolsó el seguro',
    },
    ie_rent: {
      title: 'Alquiler',
      allowed: 'Tu vivienda, o la de un hijo estudiante durante el curso',
      not_allowed:
        'Fianzas y facturas de suministros\nAlquileres con HAP o RAS o con un familiar como arrendador',
    },
    ie_tuition: {
      title: 'Matrícula universitaria',
      allowed: 'Matrícula y aportación del estudiante\nSolo cuenta lo que supere un importe anual',
      not_allowed: 'Tasas de inscripción y examen\nLo que cubrió una beca o pagó tu empleador',
    },
    ie_mortgage: {
      title: 'Intereses hipotecarios',
      allowed:
        'Lo que pagaste de más en intereses por tu vivienda habitual respecto a 2022\nSaldo de 80.000 € a 500.000 € al cierre de 2022',
      not_allowed:
        'Inmuebles alquilados a terceros\nEl total de los intereses, ya que solo cuenta el aumento',
    },
    ie_employer_insurance: {
      title: 'Seguro médico del trabajo',
      allowed: 'La prima que pagó tu empleador por ti y por tu familia',
      not_allowed: 'Pólizas que pagas tú, que ya tienen descuento',
    },
    ie_pension: {
      title: 'Aportaciones a planes de pensiones',
      allowed: 'AVC, PRSA o RAC que pagaste tú',
      not_allowed:
        'Lo que ya se descontó de tu nómina antes de impuestos\nAportaciones de tu empleador\nMy Future Fund',
    },
    ie_flat_rate: {
      title: 'Gastos a tanto alzado',
      allowed:
        'Importe fijo para tu profesión según la lista de Revenue, como enfermería o docencia',
      not_allowed: 'Profesiones que no figuran en la lista',
    },
    ie_remote: {
      title: 'Teletrabajo',
      allowed:
        'Electricidad, calefacción e internet de banda ancha de los días que trabajaste en casa',
      not_allowed: 'Portátiles y muebles\nLa parte que pagó tu empleador',
    },
    ie_work_costs: {
      title: 'Otros gastos del trabajo',
      allowed: 'Inscripción obligatoria por ley, herramientas y uniformes exigidos por tu trabajo',
      not_allowed: 'Trayectos habituales al trabajo, cursos y cuotas sindicales',
    },
    ie_nursing_home: {
      title: 'Residencia asistida',
      allowed: 'Cuotas que pagas por cuidados con atención de enfermería las 24 horas',
      not_allowed: 'La parte del HSE en Fair Deal',
    },
    ie_carer: {
      title: 'Contratación de un cuidador',
      allowed: 'Persona que contratas para cuidar a un familiar incapacitado',
      not_allowed: 'Personal de limpieza doméstica\nGastos pagados por el HSE',
    },
    ie_income_protection: {
      title: 'Protección de ingresos',
      allowed: 'Pólizas autorizadas que sustituyen tu salario en caso de enfermedad',
      not_allowed: 'Primas ya descontadas de tu nómina antes de impuestos',
    },
    ie_maintenance: {
      title: 'Pensión compensatoria',
      allowed: 'Pagos a una expareja por orden judicial o escritura',
      not_allowed: 'Pagos por hijos\nPagos voluntarios',
    },
    us_interest: {
      title: 'Intereses y dividendos ordinarios',
      allowed: 'Intereses bancarios y dividendos que tributan a tu tipo habitual',
      not_allowed: 'Intereses de bonos municipales',
    },
    us_dividends: {
      title: 'Dividendos calif. y ganancias a largo plazo',
      allowed: 'Casilla 1b de tu 1099-DIV\nGanancias de activos que conservaste más de un año',
      not_allowed: 'Ganancias de activos que conservaste un año o menos',
    },
    us_standard: {
      title: 'Deducción estándar',
      allowed:
        'Quienes no superen ese importe al detallar sus deducciones\nMás a partir de los 65 años o por ceguera',
    },
    us_senior: {
      title: 'Deducción para mayores',
      allowed: 'Tú o tu cónyuge, a partir de los 65 años, con un importe menor para ingresos altos',
    },
    us_se_half: {
      title: '50 % del impuesto de autónomos',
      allowed: 'Quienes paguen el impuesto sobre el trabajo por cuenta propia',
    },
    us_qbi: {
      title: 'Deducción por ingresos del negocio',
      allowed:
        'La quinta parte del beneficio de tu negocio\nMenos si no tienes empleados y tus ingresos superan unos 200.000 $ (400.000 $ en pareja), sobre todo en derecho, salud, consultoría o finanzas',
    },
    us_children: {
      title: 'Crédito tributario por hijos',
      allowed:
        'Hijos menores de 17 años con número de Seguro Social\nUn importe menor por otras personas a cargo',
    },
    us_earned_income: {
      title: 'Crédito por ingreso del trabajo',
      allowed:
        'Salarios o beneficios bajos, sobre todo con hijos\nSin hijos, de 25 a 64 años\nLo cobras aunque no tengas que pagar impuestos',
    },
    us_charity: {
      title: 'Donaciones',
      allowed:
        'Donaciones a entidades benéficas con tarjeta, cheque o por nómina\nAlgunas cuentan sin detallar deducciones',
      not_allowed: 'Donaciones a particulares o campañas políticas\nBoletos de rifas',
    },
    us_goods: {
      title: 'Bienes donados',
      allowed:
        'Ropa, muebles y otros bienes donados a una entidad benéfica, por su valor actual\nAcciones que tenías desde hacía más de un año, hasta el 30 % de tus ingresos',
      not_allowed: 'Tu tiempo\nArtículos en mal estado',
    },
    us_mortgage: {
      title: 'Intereses hipotecarios',
      allowed:
        'Intereses de hasta 750.000 $ en préstamos para comprar, construir o mejorar tu vivienda',
      not_allowed:
        'Amortización del capital del préstamo\nPréstamos sobre el valor de la vivienda destinados a otros fines',
    },
    us_salt: {
      title: 'Impuestos estatales y locales',
      allowed: 'Impuesto estatal sobre la renta o las ventas e impuesto sobre la propiedad',
      not_allowed: 'Impuestos federales y sobre la nómina\nTasas por servicios',
    },
    us_medical: {
      title: 'Gastos médicos',
      allowed: 'Médicos, dentistas, medicamentos recetados y primas que pagaste tú',
      not_allowed: 'Cirugía estética\nPrimas descontadas de tu salario antes de impuestos',
    },
    us_ira: {
      title: 'IRA tradicional',
      allowed: 'Aportaciones del año hasta la fecha límite de presentación',
      not_allowed: 'Aportaciones a Roth IRA y 401(k)',
    },
    us_student_loan: {
      title: 'Intereses del préstamo de estudios',
      allowed: 'Intereses de tu 1098-E',
      not_allowed: 'Amortización del capital del préstamo\nPréstamos de familiares',
    },
    us_hsa: {
      title: 'Cuenta de ahorro para salud',
      allowed: 'Tus propias aportaciones',
      not_allowed: 'Aportaciones de tu empleador o por nómina\nMeses con Medicare',
    },
    us_educator: {
      title: 'Gastos de docentes',
      allowed:
        'Material de aula para profesores y auxiliares, desde la primera infancia hasta el 12.º grado',
      not_allowed: 'Enseñanza en casa',
    },
    us_se_health: {
      title: 'Seguro médico de autónomos',
      allowed: 'Primas para ti y tu familia',
      not_allowed: 'Meses en que podías acogerte a un plan del trabajo',
    },
    us_se_pension: {
      title: 'SEP IRA',
      allowed: 'Tus aportaciones a una SEP IRA por tu negocio',
      not_allowed: 'Planes Roth\nAportaciones por tus empleados, que son un gasto del negocio',
    },
    us_solo_401k: {
      title: 'Solo 401(k)',
      allowed: 'Tus aportaciones como dueño y como empleado, sin más personal que tu cónyuge',
      not_allowed: 'Planes Roth\nLa parte del límite anual que ya usaste en el 401(k) de un empleo',
    },
    us_overtime: {
      title: 'Horas extra',
      allowed: 'El 50 % adicional de las horas pagadas al 150 %, en la casilla 12 de tu W-2',
      not_allowed: 'Paga de festivos\nHoras extra reconocidas solo por contrato',
    },
    us_tips: {
      title: 'Propinas',
      allowed: 'Propinas en efectivo y con tarjeta en profesiones de la lista del IRS',
      not_allowed:
        'Cargos automáticos por servicio\nPropinas que superen el beneficio de tu propio negocio',
    },
    us_car_loan: {
      title: 'Intereses del préstamo del coche',
      allowed:
        'Coche nuevo ensamblado en EE. UU. para uso propio, con préstamo contratado desde 2025',
      not_allowed: 'Coches usados o en arrendamiento',
    },
    us_child_care: {
      title: 'Cuidado de hijos y dependientes',
      allowed: 'Guardería, niñera o campamento de día para que puedas trabajar',
      not_allowed: 'Campamentos con pernocta y cuotas escolares\nLo que pagó una FSA para cuidados',
    },
    us_college: {
      title: 'Primeros cuatro años universitarios',
      allowed:
        'Matrícula, tasas y libros del curso para estudiantes con al menos media carga lectiva',
      not_allowed:
        'Alojamiento, comidas y transporte\nUn pago por encima de tu impuesto, para la mayoría de los estudiantes menores de 24 años',
    },
    us_learning: {
      title: 'Otros cursos',
      allowed: 'Matrícula de años posteriores, posgrado o formación laboral',
      not_allowed: 'Estudiantes por los que solicitas el crédito universitario',
    },
    us_saver: {
      title: 'Crédito fiscal del ahorrador',
      allowed: 'Aportaciones a una IRA o un 401(k) si tienes ingresos bajos',
      not_allowed: 'Estudiantes a tiempo completo y personas a cargo',
    },
    au_standard: {
      title: 'Deducción estándar',
      allowed: 'Todos los asalariados, menos los gastos del trabajo que deduzcan',
    },
    au_low_income: {
      title: 'Bonificación por ingresos bajos',
      allowed: 'Ingresos bajos, según el cálculo de la ATO',
    },
    au_worker: {
      title: 'Bonificación para trabajadores',
      allowed: 'Quienes tributen por su salario o negocio',
    },
    au_senior: {
      title: 'Mayores y pensionistas',
      allowed: 'Edad de la Age Pension e ingresos bajos',
    },
    au_small_business: {
      title: 'Bonificación para pequeños negocios',
      allowed: 'Una parte del impuesto sobre el beneficio de tu negocio',
    },
    au_zone: {
      title: 'Bonificación por zona',
      allowed: 'Vivienda habitual en una zona remota\nLa ATO añade un importe por personas a cargo',
    },
    au_home: {
      title: 'Teletrabajo',
      allowed:
        'La tarifa por hora de la ATO cubre electricidad, internet, teléfono y papelería\nRegistro de horas y una factura por cada gasto',
      not_allowed: 'Alquiler e intereses hipotecarios\nDeducir dos veces el teléfono o internet',
    },
    au_car: {
      title: 'Coche para el trabajo',
      allowed:
        'Visitas a clientes o trayectos entre dos empleos, hasta 5.000 km por coche\nMás si llevas un registro de viajes, según el coste real del coche',
      not_allowed: 'Trayectos de casa al trabajo\nCoche facilitado por tu empleador',
    },
    au_travel: {
      title: 'Viajes de trabajo',
      allowed: 'Vuelos, taxis y peajes por trabajo\nHotel y comidas en viajes con pernocta',
      not_allowed: 'Trayectos habituales al trabajo\nLo que reembolsó tu empleador',
    },
    au_clothing: {
      title: 'Ropa de trabajo y lavado',
      allowed:
        'Uniforme con logotipo, botas de seguridad y ropa de protección\nLavado de estas prendas',
      not_allowed: 'Trajes y pantalones negros lisos',
    },
    au_study: {
      title: 'Cursos para tu trabajo',
      allowed: 'Matrícula y libros de texto para tu trabajo actual',
      not_allowed: 'Importes de HECS-HELP y pagos de préstamos\nEstudios para cambiar de profesión',
    },
    au_tools: {
      title: 'Herramientas, teléfono y otros',
      allowed:
        'Herramientas y equipo en proporción al uso laboral\nLos artículos más caros se deducen poco a poco cada año',
      not_allowed: 'Lo que pagó tu empleador\nCuidado infantil y multas',
    },
    au_union: {
      title: 'Cuotas sindicales y profesionales',
      allowed:
        'Cuotas sindicales y de asociaciones profesionales\nSe suman a la deducción estándar',
      not_allowed: 'Cuotas de clubes sociales',
    },
    au_tax_agent: {
      title: 'Asesor fiscal',
      allowed: 'Honorarios de un asesor registrado\nProgramas de impuestos',
      not_allowed: 'Sanciones e intereses de la ATO',
    },
    au_super: {
      title: 'Super personal',
      allowed:
        'Aportaciones desde tu cuenta bancaria a tu propio fondo\nEl fondo ha confirmado tu notificación de intención\nCon más de 250.000 $ entre ingresos y super, se factura aparte otro 15 %',
      not_allowed:
        'Salary sacrifice y la parte de tu empleador\nDesde los 67 años, salvo que hayas trabajado 40 horas en 30 días, y desde los 75 en ningún caso',
    },
    au_income_protection: {
      title: 'Protección de ingresos',
      allowed: 'Cobertura que sustituye tu salario cuando no puedes trabajar',
      not_allowed: 'Seguros de vida o de enfermedades graves\nPrimas pagadas dentro de super',
    },
    au_investment_costs: {
      title: 'Gastos de inversión',
      allowed:
        'Intereses de un préstamo para comprar acciones\nComisiones de mantenimiento de cuenta',
      not_allowed: 'Honorarios del primer plan de inversión',
    },
    au_donations: {
      title: 'Donaciones',
      allowed: 'Entidades benéficas con reconocimiento DGR\nDonaciones a través del trabajo',
      not_allowed: 'Boletos de rifas y financiación colectiva\nDonaciones a familiares',
    },
    au_political: {
      title: 'Donaciones políticas',
      allowed:
        'Donaciones y cuotas de afiliación a partidos registrados, hasta 1.500 $\nDonaciones a independientes, hasta 1.500 $',
      not_allowed: 'Donaciones de empresas',
    },
    au_spouse_super: {
      title: 'Super de tu cónyuge',
      allowed: 'Tus aportaciones después de impuestos al fondo de tu cónyuge',
      not_allowed: 'Repartir aportaciones ya realizadas',
    },
    au_benefits: {
      title: 'Prestaciones públicas',
      allowed: 'JobSeeker, Youth Allowance o Austudy, también en tus otros ingresos',
      not_allowed: 'Age Pension y prestaciones familiares',
    },
    au_private_health: {
      title: 'Seguro médico privado',
      allowed:
        'Primas de hospitalización o coberturas adicionales que pagaste sin descontar la bonificación',
      not_allowed: 'Primas ya reducidas por la aseguradora\nRecargo Lifetime y facturas médicas',
    },
    au_franking: {
      title: 'Franking credits',
      allowed: 'Créditos de tus extractos de dividendos, también en tus otros ingresos',
      not_allowed:
        'Acciones que conservaste menos de 45 días, si tus créditos llegan a 5.000 $ al año',
    },
    ca_basic: {
      title: 'Importe personal básico',
      allowed: 'Para todos, con un importe menor para ingresos altos',
    },
    ca_employment: {
      title: 'Importe por empleo en Canadá',
      allowed: 'Todos los empleados',
    },
    ca_contributions: {
      title: 'CPP y EI',
      allowed: 'Parte básica de tus cotizaciones, según tu T4',
    },
    ca_cpp: {
      title: 'Complemento del CPP',
      allowed: 'Parte adicional de tus cotizaciones al CPP',
    },
    ca_spouse: {
      title: 'Importe por cónyuge',
      allowed: 'Pareja con pocos ingresos o ninguno',
    },
    ca_eligible: {
      title: 'Persona a cargo con derecho a ayuda',
      allowed: 'Un hijo que viva contigo si no tienes pareja',
    },
    ca_age: {
      title: 'Importe por edad',
      allowed: 'A partir de los 65 años, con un importe menor a medida que aumentan los ingresos',
    },
    ca_pension: {
      title: 'Importe por pensión',
      allowed: 'Pensión privada o pagos de un RRIF',
    },
    ca_disability: {
      title: 'Importe por discapacidad',
      allowed: 'Personas con un T2201 aprobado y la parte que te ceda un hijo',
    },
    ca_manitoba: {
      title: 'Prestación familiar de Manitoba',
      allowed: 'Tú, una pareja y tus hijos, menos a medida que crecen los ingresos',
    },
    ca_saskatchewan: {
      title: 'Importes familiares de Saskatchewan',
      allowed: 'Cada hijo menor de 18 años\nTú, a partir de los 65 años',
    },
    ca_home_buyers: {
      title: 'Importe por compra de vivienda',
      allowed:
        'Tu primera vivienda, en el año en que la compraste\nUn solo importe por la vivienda, compartido por todos los que la compraron',
    },
    ca_workers_benefit: {
      title: 'Prestación para trabajadores',
      allowed:
        'Salarios o beneficios bajos, desde los 19 años\nLa cobras aunque no tengas que pagar impuestos',
    },
    ca_rrsp: {
      title: 'RRSP',
      allowed:
        'Tu RRSP o un RRSP conyugal\nTambién cuentan las aportaciones de los primeros 60 días del año siguiente',
      not_allowed: 'Depósitos en una TFSA\nReembolsos del Home Buyers’ Plan',
    },
    ca_fhsa: {
      title: 'Cuenta de ahorro primera vivienda',
      allowed: 'Aportaciones a tu propia FHSA hasta el 31 de diciembre',
      not_allowed: 'Traspasos desde un RRSP',
    },
    ca_child_care: {
      title: 'Cuidado infantil',
      allowed:
        'Guardería, niñera o campamento de día para que puedas trabajar\nLo deduce quien menos gana de la pareja',
      not_allowed:
        'Cuotas escolares y clases deportivas\nUn familiar menor de 18 años como cuidador\nEl cuidado de un hijo de 17 años',
    },
    ca_union: {
      title: 'Cuotas sindicales y profesionales',
      allowed: 'Cuotas anuales de la casilla 44 de tu T4 o de un recibo',
      not_allowed: 'Cuotas de inscripción y licencias',
    },
    ca_home_office: {
      title: 'Despacho en casa',
      allowed:
        'Parte del alquiler, electricidad, calefacción e internet que corresponde al trabajo\nTu empleador firmó un T2200',
      not_allowed: 'Intereses hipotecarios\nMuebles',
    },
    ca_moving: {
      title: 'Mudanza por trabajo',
      allowed:
        'Nueva vivienda al menos 40 km más cerca del nuevo trabajo o centro de estudios a tiempo completo',
      not_allowed: 'Lo que reembolsó tu empleador',
    },
    ca_investment_costs: {
      title: 'Gastos de inversión',
      allowed:
        'Intereses de préstamos para generar ingresos\nComisiones de cuentas sujetas a impuestos',
      not_allowed:
        'Comisiones de RRSP, FHSA o TFSA\nComisiones de compraventa\nPréstamo para algo que solo puede dar ganancias de capital',
    },
    ca_medical: {
      title: 'Gastos médicos',
      allowed:
        'Dentista, medicamentos recetados, gafas y primas de seguros médicos privados\nCualquier periodo de 12 meses que termine en el año',
      not_allowed: 'Gimnasio y vitaminas\nLo que reembolsó un plan',
    },
    ca_training: {
      title: 'Crédito por formación en Canadá',
      allowed:
        'La mitad de la matrícula de tus cursos, hasta el límite de tu liquidación\nIntroduce esos gastos también en Matrícula',
      not_allowed: 'Menores de 26 años o mayores de 65',
    },
    ca_tuition: {
      title: 'Matrícula',
      allowed: 'Importes de tu T2202 o de un certificado del extranjero',
      not_allowed: 'Libros y alojamiento\nLo que pagó tu empleador',
    },
    ca_student_loan: {
      title: 'Intereses del préstamo de estudios',
      allowed: 'Intereses de un préstamo público de estudios',
      not_allowed: 'Préstamos bancarios y líneas de crédito\nAmortización del capital del préstamo',
    },
    ca_accessibility: {
      title: 'Accesibilidad de la vivienda',
      allowed: 'Rampas, barras de apoyo y duchas a ras de suelo',
      not_allowed:
        'Reparaciones y electrodomésticos\nGastos que también deduces como gastos médicos',
    },
    ca_dividends: {
      title: 'Crédito fiscal por dividendos',
      allowed:
        'Crédito federal de tu T5 (casillas 12 y 26)\nTu provincia también concede uno, que aquí no se incluye',
      not_allowed: 'Dividendos del extranjero',
    },
    ca_educator: {
      title: 'Material escolar',
      allowed:
        'Material pagado por un docente o educador infantil\nUn ordenador o una impresora que el centro no facilitó',
      not_allowed: 'Muebles\nLo que reembolsó el centro',
    },
    ca_support_worker: {
      title: 'Crédito por asistencia personal',
      allowed: 'Salario que tu empleador certificó como trabajo de asistencia personal',
      not_allowed: 'Salario de otros empleos',
    },
    ca_donations: {
      title: 'Donaciones',
      allowed: 'Entidades benéficas registradas, con recibo oficial',
      not_allowed: 'Donaciones a particulares\nBoletos de rifas',
    },
    ca_political: {
      title: 'Donaciones políticas',
      allowed: 'Partidos y candidatos federales, con recibo oficial',
      not_allowed: 'Partidos provinciales, que tienen su propio crédito',
    },
    de_work_lump: {
      title: 'Importe fijo por trabajo',
      allowed: 'Todos los asalariados, menos los gastos del trabajo que deduzcan',
    },
    de_special_lump: {
      title: 'Importe fijo por gastos especiales',
      allowed: 'Quienes no tengan donaciones, gastos de cuidado infantil o similares',
    },
    de_single_parent: {
      title: 'Familia monoparental',
      allowed: 'Sin otro adulto en casa\nMás por cada hijo adicional',
    },
    de_disability: {
      title: 'Importe fijo por discapacidad',
      allowed: 'Según el grado de tu resolución, en lugar de los gastos reales de cuidados',
    },
    de_carer: {
      title: 'Importe fijo por cuidados',
      allowed: 'Cuidados no remunerados en casa, según el grado de dependencia',
    },
    de_students: {
      title: 'Hijos en formación',
      allowed: 'Hijo adulto en formación que vive fuera de casa',
    },
    de_children: {
      title: 'Desgravaciones por hijos',
      allowed:
        'Cuentan si ahorras más que con la prestación por hijos, cuyo importe se compensa en ese caso',
    },
    de_commute: {
      title: 'Trayecto al trabajo',
      allowed:
        'Solo ida, por cada kilómetro completo y día de oficina\nEn coche propio sin límite. En tren, autobús o bicicleta hasta 4.500 €, o el importe de los billetes si es mayor',
      not_allowed: 'Trayecto de vuelta\nDías en casa',
    },
    de_home_office: {
      title: 'Teletrabajo',
      allowed: 'Lista de los días en que trabajaste principalmente en casa',
      not_allowed:
        'Días en que también fuiste a la oficina, salvo que allí no dispongas de puesto de trabajo',
    },
    de_work_costs: {
      title: 'Equipo y cursos de trabajo',
      allowed: 'Portátil, cursos, solicitudes de empleo y viajes de trabajo',
      not_allowed: 'Ropa de uso cotidiano\nLo que reembolsó tu empleador',
    },
    de_second_home: {
      title: 'Segunda vivienda por trabajo',
      allowed: 'Alquiler y gastos, hasta 1.000 € al mes\nUn viaje a casa por semana',
      not_allowed: 'Vivienda habitual con tus padres sin compartir los gastos',
    },
    de_union: {
      title: 'Cuotas sindicales',
      allowed: 'Cuotas de un sindicato, además del importe fijo',
      not_allowed: 'Asociaciones profesionales, que se incluyen en los gastos del trabajo',
    },
    de_pension: {
      title: 'Cotización a la pensión pública',
      allowed: 'Tu parte, en la línea 23 de tu certificado',
      not_allowed: 'La parte de tu empleador',
    },
    de_basisrente: {
      title: 'Basisrente (Rürup)',
      allowed: 'Tus aportaciones a una pensión básica certificada',
      not_allowed: 'Planes de pensiones privados ordinarios',
    },
    de_health: {
      title: 'Seguro médico',
      allowed:
        'Cobertura obligatoria, línea 25\nCobertura privada básica, menos la parte de tu empleador',
      not_allowed: 'Extras como una habitación individual',
    },
    de_care: {
      title: 'Seguro de dependencia',
      allowed: 'Tu parte, en la línea 26 de tu certificado',
      not_allowed: 'La parte de tu empleador',
    },
    de_insurance: {
      title: 'Otros seguros',
      allowed:
        'Seguro de desempleo (línea 27)\nSeguros de responsabilidad civil, accidentes, incapacidad y vida temporal',
      not_allowed: 'Seguros de contenido del hogar, defensa jurídica y daños propios del coche',
    },
    de_church_tax: {
      title: 'Impuesto eclesiástico pagado',
      allowed: 'Lo que pagaste en el año, menos las devoluciones',
      not_allowed: 'Impuesto eclesiástico sobre inversiones que tributan a tipo fijo',
    },
    de_childcare: {
      title: 'Cuidado infantil',
      allowed: 'Guardería, cuidador infantil o cuidado extraescolar, pagados por transferencia',
      not_allowed: 'Comidas, clases y deporte\nEfectivo',
    },
    de_school: {
      title: 'Cuotas escolares',
      allowed: 'Colegio privado reconocido en la UE o el EEE',
      not_allowed: 'Alojamiento y comidas\nUniversidades',
    },
    de_first_training: {
      title: 'Primera titulación o formación',
      allowed: 'Matrícula, materiales y desplazamientos para tu primera formación',
      not_allowed: 'Formación posterior, que se incluye en los gastos del trabajo',
    },
    de_medical: {
      title: 'Gastos médicos',
      allowed:
        'Dentista, medicamentos recetados, gafas y residencia asistida\nUn importe fijo de 900 € por viajes con un grado de 80, o 70 con marca G; 4.500 € con aG, H, Bl o TBl',
      not_allowed: 'Lo que pagó tu seguro\nAlimentos dietéticos y gastos de divorcio',
    },
    de_support: {
      title: 'Manutención de familiares',
      allowed: 'Transferencias bancarias a padres o hijos adultos necesitados',
      not_allowed:
        'Hijos por los que cobras la prestación familiar\nLa parte de sus ingresos propios que supere los 624 €',
    },
    de_household: {
      title: 'Ayuda en casa',
      allowed: 'Limpieza, jardinería o cuidados pagados por transferencia',
      not_allowed: 'Materiales\nEfectivo\nDe un ayudante con minijob, más de 2.550 € al año',
    },
    de_craftsmen: {
      title: 'Trabajos de profesionales en casa',
      allowed: 'Mano de obra y desplazamientos para trabajos en tu vivienda',
      not_allowed: 'Materiales y obra nueva\nObras con subvenciones públicas',
    },
    de_energy: {
      title: 'Reforma energética',
      allowed:
        'El coste total del aislamiento, las ventanas o la calefacción: repítelo en cada uno de los tres años, con seis séptimas partes en el tercero, 171.428 € como máximo\nTu vivienda propia, de más de 10 años',
      not_allowed: 'Vivienda alquilada a terceros\nObras con subvenciones públicas',
    },
    de_energy_2027: {
      title: 'Reforma energética',
      allowed:
        'El coste total del aislamiento, las ventanas o la calefacción: repítelo en cada uno de los tres años\nTu vivienda propia, de más de 10 años',
      not_allowed: 'Vivienda alquilada a terceros\nObras con subvenciones públicas',
    },
    de_donations: {
      title: 'Donaciones',
      allowed: 'Entidades benéficas, iglesias y fundaciones',
      not_allowed: 'Cuotas de clubes deportivos\nBilletes de lotería',
    },
    de_party: {
      title: 'Donaciones a partidos',
      allowed: 'Donaciones y cuotas a un partido político',
      not_allowed: 'Partidos excluidos de la financiación pública',
    },
    fr_ten: {
      title: '10 % por gastos del trabajo',
      allowed: 'Cada asalariado por separado',
    },
    fr_pension_ten: {
      title: '10 % sobre pensiones',
      allowed: 'Pensiones y pagos de manutención que recibiste',
    },
    fr_elder: {
      title: 'Mayores de 65 o con discapacidad',
      allowed: 'Cada uno de los dos si tiene ingresos modestos',
    },
    fr_family: {
      title: 'Cociente familiar',
      allowed:
        'Media parte por cada uno de los dos primeros hijos y una entera por cada hijo posterior\nMás por discapacidad o por criar a tus hijos sin pareja',
    },
    fr_rebate: {
      title: 'Bonificación por impuesto bajo',
      allowed: 'Quienes paguen poco impuesto (décote)',
    },
    fr_real_costs: {
      title: 'Gastos reales del trabajo',
      allowed:
        'Trayectos al trabajo según la escala oficial\nComidas fuera de casa, ropa de trabajo y cursos',
      not_allowed: 'Más de 40 km por trayecto sin justificación\nLo que reembolsó tu empleador',
    },
    fr_home_help: {
      title: 'Ayuda en casa',
      allowed: 'Limpieza, clases particulares o cuidado infantil en casa',
      not_allowed:
        'Efectivo\nCrédito fiscal ya descontado de tu factura\nMás de 5.000 € de jardinería, 3.000 € de asistencia informática o 500 € de pequeñas reparaciones',
    },
    fr_childcare: {
      title: 'Cuidado infantil fuera de casa',
      allowed: 'Guardería, cuidador infantil registrado o cuidado extraescolar',
      not_allowed: 'Comidas\nHijos de 6 años o más el 1 de enero',
    },
    fr_plan: {
      title: 'Plan de jubilación (PER)',
      allowed: 'Tus aportaciones voluntarias',
      not_allowed: 'Aportaciones a partir de los 70 años\nAportaciones que decidiste no deducir',
    },
    fr_maintenance: {
      title: 'Pensión alimenticia',
      allowed:
        'Hijo que vive con el otro progenitor\nPadre o madre en situación de necesidad o excónyuge por sentencia judicial',
      not_allowed: 'Custodia compartida\nGastos de visitas',
    },
    fr_adult_child: {
      title: 'Manutención de hijos adultos',
      allowed: 'Alquiler, comida y transferencias a un hijo necesitado',
      not_allowed: 'Hijos incluidos en tu declaración',
    },
    fr_union: {
      title: 'Cuotas sindicales',
      allowed:
        'Sindicatos de trabajadores y pensionistas, hasta el 1 % del salario o la pensión de cada afiliado',
      not_allowed: 'Cuotas que ya cuentas en los gastos reales del trabajo',
    },
    fr_sme: {
      title: 'Acciones de pequeñas empresas',
      allowed: 'Acciones nuevas de una empresa no cotizada compradas con dinero',
      not_allowed: 'Acciones cotizadas\nAcciones vendidas antes de cinco años',
    },
    fr_gifts_aid: {
      title: 'Donaciones de ayuda social',
      allowed:
        'Comidas, cuidados o alojamiento gratuitos para personas necesitadas\nAyuda a víctimas de violencia doméstica',
      not_allowed: 'Donaciones a cambio de las que recibes algo',
    },
    fr_gifts: {
      title: 'Otras donaciones',
      allowed: 'Investigación, arte, deporte, religión y otras entidades benéficas',
      not_allowed: 'Compras y boletos de rifas',
    },
    fr_party: {
      title: 'Partidos políticos',
      allowed: 'Cuotas de afiliación y donaciones con tarjeta o por transferencia',
      not_allowed: 'Efectivo',
    },
    fr_care_home: {
      title: 'Residencia asistida',
      allowed: 'Alojamiento y cuidados de una persona incluida en tu declaración',
      not_allowed:
        'Atención médica\nFactura de uno de tus padres, que se incluye en la manutención',
    },
    nl_general: {
      title: 'Crédito fiscal general',
      allowed: 'Para todos, con un importe menor a medida que aumentan los ingresos',
    },
    nl_labour: {
      title: 'Crédito fiscal por trabajo',
      allowed: 'Quienes cobren un salario u obtengan beneficios',
    },
    nl_parent: {
      title: 'Crédito para padres trabajadores',
      allowed: 'Hijo menor de 12 años en casa\nSolo para quien menos gane de la pareja',
    },
    nl_elderly: {
      title: 'Crédito fiscal para mayores',
      allowed: 'Desde la edad de la pensión estatal, con un importe menor para ingresos altos',
    },
    nl_elderly_single: {
      title: 'Crédito para mayores sin pareja',
      allowed: 'Quienes cobren una pensión estatal para personas solas',
    },
    nl_self_employed: {
      title: 'Deducción para autónomos',
      allowed: '1.225 horas o más en tu negocio\nMás si acabas de empezar',
    },
    nl_small_business: {
      title: 'Exención para pequeños negocios',
      allowed: 'Una parte del beneficio de cada negocio',
    },
    nl_mortgage: {
      title: 'Intereses hipotecarios',
      allowed:
        'Intereses del préstamo de la vivienda en la que vives, durante 30 años como máximo\nLos préstamos desde 2013 solo si los pagas mes a mes\nNotaría, tasación y asesoramiento para el préstamo',
      not_allowed:
        'Amortización del capital del préstamo\nAgente inmobiliario y facturas de reformas',
    },
    nl_commute: {
      title: 'Transporte público al trabajo',
      allowed:
        'Importe de la tabla de desplazamientos según la distancia y los días, menos lo que pagó tu empleador',
      not_allowed: 'Coche o bicicleta\nMenos de 10 km por trayecto',
    },
    nl_annuity: {
      title: 'Pensión privada (lijfrente)',
      allowed:
        'Aportaciones a una cuenta o póliza de renta vitalicia dentro de tu margen disponible',
      not_allowed: 'Aportaciones a planes de pensiones a través de tu empleador\nAhorro ordinario',
    },
    nl_disability: {
      title: 'Seguro de incapacidad',
      allowed: 'Cobertura privada que te paga una renta periódica',
      not_allowed: 'Cobertura de pago único\nPrimas a través de tu empleador',
    },
    nl_medical: {
      title: 'Médicos y dentistas',
      allowed: 'Tratamientos que no cubre tu seguro médico',
      not_allowed:
        'Primas del seguro médico y franquicia (eigen risico)\nLo que podrías haber recuperado por reembolso',
    },
    nl_medicine: {
      title: 'Medicinas, ayudas y transporte',
      allowed:
        'Medicamentos recetados, audífonos y desplazamientos al médico\nEl importe fijado para una dieta con receta\nAyuda a domicilio por enfermedad, con factura; con más de unos 40.000 € de ingresos, solo lo que supere entre el 1 y el 3 % de ellos',
      not_allowed: 'Gafas, sillas de ruedas y escúteres de movilidad\nPrimas del seguro médico',
    },
    nl_gifts: {
      title: 'Donaciones puntuales',
      allowed:
        'Transferencias a una entidad benéfica con reconocimiento ANBI\nUna ANBI cultural cuenta 1,25 veces: introduce el importe ya aumentado, hasta 1.250 € más',
      not_allowed: 'Efectivo y billetes de lotería',
    },
    nl_gifts_periodic: {
      title: 'Donaciones por acuerdo escrito',
      allowed:
        'El mismo importe cada año durante al menos cinco años, por acuerdo escrito con una ANBI o un club de 25 socios o más',
      not_allowed: 'Donaciones anteriores a la firma',
    },
    nl_alimony: {
      title: 'Pensión compensatoria',
      allowed: 'Pagos a un excónyuge',
      not_allowed: 'Pensión de alimentos para los hijos\nHonorarios de abogados',
    },
    nl_weekend_care: {
      title: 'Familiar con discapacidad en casa',
      allowed:
        'Días que un hijo, un hermano, una hermana o alguien bajo tu tutela, de 21 años o más y que reside en una institución, pasa en tu casa\nIr a buscarlo y llevarlo en coche, 0,25 € por km',
      not_allowed: 'Gastos reembolsados',
    },
    es_savings: {
      title: 'Intereses, dividendos y ganancias',
      allowed: 'Tributan según una escala propia',
      not_allowed: 'Pérdidas que no hayas compensado',
    },
    es_flat_costs: {
      title: 'Otros gastos deducibles del trabajo',
      allowed: 'Todos los asalariados\nMás en caso de discapacidad',
    },
    es_work_cut: {
      title: 'Reducción por rentas del trabajo',
      allowed: 'Salarios bajos y pocas rentas de otro tipo',
    },
    es_joint: {
      title: 'Tributación conjunta',
      allowed: 'Matrimonio o familia monoparental con hijos',
    },
    es_minimum: {
      title: 'Mínimo personal y familiar',
      allowed:
        'Tú y los hijos y padres que convivan contigo\nMás a partir de los 65 años o en caso de discapacidad',
    },
    es_low_wage: {
      title: 'Deducción por rendimientos del trabajo',
      allowed: 'Salarios próximos al salario mínimo interprofesional',
    },
    es_maternity: {
      title: 'Deducción por maternidad',
      allowed: 'Cada hijo menor de 3 años\nLa cobras aunque no tengas que pagar impuestos',
    },
    es_large_family: {
      title: 'Deducción por familia numerosa',
      allowed:
        'Familias con título oficial mientras trabajes o cobres una prestación\nLa mitad para cada progenitor si ambos la solicitan\nLa cobras aunque no tengas que pagar impuestos',
    },
    es_social: {
      title: 'Cotizaciones a la Seguridad Social',
      allowed: 'Tus cotizaciones según tu certificado de retenciones',
      not_allowed: 'Cotizaciones de tu empleador',
    },
    es_union: {
      title: 'Cuotas satisfechas a sindicatos',
      allowed: 'Afiliación a un sindicato',
      not_allowed: 'Cuotas a un partido político',
    },
    es_college: {
      title: 'Cuotas a colegios profesionales',
      allowed: 'Cuotas obligatorias para ejercer tu trabajo',
      not_allowed: 'Asociaciones voluntarias y cursos',
    },
    es_legal: {
      title: 'Gastos de defensa jurídica laboral',
      allowed: 'Abogado por despido o reclamación de salarios',
      not_allowed: 'Divorcio y otros asuntos particulares',
    },
    es_pension: {
      title: 'Aportaciones a planes de pensiones',
      allowed: 'Tus aportaciones a un plan de pensiones o PPA',
      not_allowed: 'Seguros ordinarios de vida o ahorro',
    },
    es_company_plan: {
      title: 'Planes de pensiones de empleo',
      allowed:
        'Tu aportación al plan de empleo hasta igualar la de la empresa, más la aportación empresarial si figura en tu salario',
      not_allowed: 'Lo que supere la aportación de la empresa',
    },
    es_maintenance: {
      title: 'Pensiones compensatorias',
      allowed: 'Pagos a tu excónyuge fijados por resolución judicial',
      not_allowed: 'Anualidades por alimentos a favor de los hijos\nPagos voluntarios',
    },
    es_rent: {
      title: 'Alquiler de la vivienda habitual',
      allowed:
        'Tu vivienda habitual con contrato de arrendamiento\nTransferencias como justificante',
      not_allowed:
        'Segunda residencia o vivienda de vacaciones\nSi tu familia tiene una vivienda en propiedad en un radio de 50 km',
    },
    es_insulation: {
      title: 'Obras de aislamiento',
      allowed:
        'Obras que reduzcan la demanda de calefacción y refrigeración\nCertificados de eficiencia energética de antes y después de las obras',
      not_allowed: 'Pagos en efectivo\nCalderas de combustibles fósiles',
    },
    es_energy: {
      title: 'Mejora de la eficiencia energética',
      allowed:
        'Obras que reduzcan el consumo energético un 30 % o permitan alcanzar la calificación A o B',
      not_allowed: 'Pagos en efectivo\nObras que también deduzcas por aislamiento',
    },
    es_building: {
      title: 'Rehabilitación del edificio',
      allowed: 'Tu parte de las obras de mejora energética del edificio en su conjunto',
      not_allowed: 'Pagos en efectivo\nObras que afecten solo a tu vivienda',
    },
    es_solar: {
      title: 'Paneles solares',
      allowed: 'Paneles en tu propia vivienda y baterías instaladas junto con ellos',
      not_allowed: 'Instalaciones que también deduzcas como obras de mejora energética',
    },
    es_solar_building: {
      title: 'Paneles solares compartidos',
      allowed: 'Tu parte de los paneles que instaló la comunidad para las viviendas del edificio',
      not_allowed: 'Instalaciones que también deduzcas como obras de mejora energética',
    },
    es_electric_car: {
      title: 'Vehículos eléctricos',
      allowed:
        'Coche nuevo eléctrico o híbrido enchufable para uso particular, comprado o con una cuarta parte pagada antes de que acabe 2026',
      not_allowed: 'Coches usados y de empresa',
    },
    es_charger: {
      title: 'Puntos de recarga',
      allowed: 'Cargador en casa con factura del instalador',
      not_allowed: 'Cargador para un negocio',
    },
    es_startup: {
      title: 'Inversión en empresas nuevas',
      allowed: 'Acciones nuevas de una empresa de reciente creación que no cotice en bolsa',
      not_allowed: 'Acciones cotizadas\nParticipación familiar superior al 40 %',
    },
    es_old_mortgage: {
      title: 'Vivienda adquirida antes de 2013',
      allowed: 'Amortización del préstamo, intereses y seguros vinculados',
      not_allowed:
        'Vivienda adquirida a partir de 2013\nSi nunca aplicaste la deducción antes de 2013',
    },
    es_donations: {
      title: 'Donativos',
      allowed: 'Entidades benéficas, fundaciones y universidades',
      not_allowed: 'Donaciones o campañas de financiación colectiva para un particular',
    },
    es_party: {
      title: 'Cuotas de afiliación a partidos',
      allowed: 'Cuotas de afiliación a un partido político',
      not_allowed: 'Cuotas sindicales',
    },
    es_regional: {
      title: 'Deducciones autonómicas',
      allowed:
        'Deducciones de tu comunidad que te correspondan, como las de alquiler para jóvenes, guardería, libros de texto o nacimiento',
      not_allowed: 'Deducciones de otra comunidad autónoma',
    },
    es_nursery: {
      title: 'Gastos de custodia en guarderías',
      allowed: 'Matrícula, asistencia y alimentación en un centro autorizado',
      not_allowed: 'Lo que cubrieron cheques guardería o una beca\nMeses de asistencia parcial',
    },
    it_work: {
      title: 'Crédito por trabajo o pensión',
      allowed:
        'Quienes cobren un salario o pensión o tengan un negocio, con un importe menor al aumentar los ingresos',
    },
    it_wedge: {
      title: 'Crédito adicional para empleados',
      allowed: 'Empleados con ingresos medios',
    },
    it_spouse: {
      title: 'Cónyuge',
      allowed: 'Cónyuge o pareja registrada con pocos ingresos',
    },
    it_children: {
      title: 'Hijos de 21 a 29 años',
      allowed:
        'Hijos con pocos ingresos\nPor los menores de esa edad, INPS paga en su lugar la prestación familiar',
    },
    it_parents: {
      title: 'Padres en casa',
      allowed: 'Padres y abuelos con pocos ingresos que viven contigo',
    },
    it_tenant: {
      title: 'Crédito fiscal para inquilinos',
      allowed:
        'Contrato registrado de alquiler de tu vivienda habitual\nLo cobras aunque no tengas que pagar impuestos',
    },
    it_medical: {
      title: 'Gastos médicos',
      allowed:
        'Consultas, pruebas, dentista y medicamentos con tu código fiscal en el recibo\nTambién para familiares a tu cargo',
      not_allowed:
        'Manutención en una residencia\nLo que reembolsó el fondo sanitario de tu trabajo',
    },
    it_mortgage: {
      title: 'Intereses hipotecarios',
      allowed:
        'Intereses y gastos de notaría del préstamo de tu vivienda habitual, tu parte si lo pedisteis juntos\nUna vivienda en la que te instalaste en el plazo de un año desde la compra',
      not_allowed: 'Segunda vivienda\nGastos notariales de la compraventa',
    },
    it_renovation: {
      title: 'Reforma de la vivienda habitual',
      allowed:
        'El coste total de las obras: repítelo en cada uno de los diez años\nPagado con la transferencia especial (bonifico parlante)',
      not_allowed: 'Mantenimiento ordinario de tu piso\nEfectivo y tarjetas',
    },
    it_renovation_other: {
      title: 'Reforma de otras viviendas',
      allowed: 'El coste total de las obras: repítelo en cada uno de los diez años',
      not_allowed: 'Mantenimiento ordinario de tu piso\nEfectivo y tarjetas',
    },
    it_furniture: {
      title: 'Muebles y electrodomésticos',
      allowed:
        'Comprados para una vivienda que reformas: repite el coste total en cada uno de los diez años',
      not_allowed: 'Sin reforma\nEfectivo\nElectrodomésticos grandes comprados desde 2027',
    },
    it_furniture_old: {
      title: 'Muebles comprados antes de 2024',
      allowed:
        'Para una vivienda que reformaste: repite el coste total en cada uno de los diez años\nHasta 8.000 € en 2023, 10.000 € en 2022, 16.000 € en 2021 y 10.000 € antes',
      not_allowed: 'Sin reforma\nEfectivo',
    },
    it_school: {
      title: 'Colegio',
      allowed:
        'Cuotas, comedor, excursiones y transporte escolar desde infantil hasta bachillerato',
      not_allowed: 'Guardería\nLibros y material escolar',
    },
    it_creche: {
      title: 'Guardería',
      allowed: 'Cuotas de hijos menores de 3 años',
      not_allowed: 'Años en que INPS paga la ayuda de guardería',
    },
    it_sport: {
      title: 'Deporte infantil',
      allowed: 'Club, gimnasio o piscina para hijos de 5 a 18 años',
      not_allowed: 'Ropa y equipamiento\nDeporte para adultos',
    },
    it_university: {
      title: 'Universidad',
      allowed:
        'Matrícula de una universidad pública\nEn una privada, hasta el importe anual de la rama de estudios',
      not_allowed: 'Alquiler y libros',
    },
    it_student_rent: {
      title: 'Alquiler de estudiantes',
      allowed:
        'Contrato de alquiler para un estudiante de una universidad a más de 100 km y en otra provincia',
      not_allowed: 'Fianza, gastos de comunidad y comisiones de agencia',
    },
    it_transport: {
      title: 'Abonos de transporte',
      allowed: 'Abonos mensuales y anuales, también para tu familia',
      not_allowed: 'Billetes sencillos',
    },
    it_insurance: {
      title: 'Seguros de vida y accidentes',
      allowed: 'Cobertura por fallecimiento o incapacidad permanente',
      not_allowed: 'Seguro de coche\nSeguros de ahorro',
    },
    it_vet: {
      title: 'Veterinario',
      allowed: 'Consultas, operaciones y medicamentos para tus mascotas',
      not_allowed: 'Comida para mascotas',
    },
    it_carer: {
      title: 'Cuidador',
      allowed:
        'Salario de quien cuida a una persona que no puede valerse por sí misma, con certificado médico',
      not_allowed: 'Cuidado infantil y limpieza',
    },
    it_donations: {
      title: 'Donaciones',
      allowed: 'Entidades benéficas registradas (ETS), con tarjeta o por transferencia',
      not_allowed: 'Efectivo\nDonaciones que ya restes de tus ingresos',
    },
    it_volunteers: {
      title: 'Entidades de voluntariado',
      allowed: 'Organizaciones de voluntariado registradas, con tarjeta o por transferencia',
      not_allowed: 'Efectivo',
    },
    it_aid: {
      title: 'Catástrofes y ayuda humanitaria',
      allowed: 'Entidades reconocidas y campañas del Gobierno',
      not_allowed: 'Efectivo',
    },
    it_party: {
      title: 'Partidos políticos',
      allowed: 'Partidos registrados, con tarjeta o por transferencia',
      not_allowed: 'Efectivo\nAfiliación sindical',
    },
    it_pension_fund: {
      title: 'Fondo de pensiones',
      allowed: 'Tus aportaciones y las de tu empleador a un fondo de pensiones',
      not_allowed: 'Lo que tu empleador ya descontó de tu salario',
    },
    it_contributions: {
      title: 'Cotizaciones sociales',
      allowed:
        'INPS de autónomos, cotizaciones voluntarias y pagos para computar años de estudios universitarios',
      not_allowed: 'INPS ya descontado de tu salario',
    },
    it_domestic: {
      title: 'Personal doméstico',
      allowed: 'Parte del INPS que pagas como empleador de personal de limpieza, niñera o cuidador',
      not_allowed: 'Sus salarios',
    },
    it_church: {
      title: 'Iglesias',
      allowed: 'Donaciones a fondos del clero de iglesias reconocidas',
      not_allowed: 'Colectas en efectivo',
    },
    pt_specific: {
      title: 'Deducción específica',
      allowed: 'Quienes cobren un salario o pensión, o el importe de sus cotizaciones si es mayor',
    },
    pt_subsistence: {
      title: 'Mínimo de subsistencia',
      allowed: 'Ingresos cercanos al salario mínimo',
    },
    pt_jovem: {
      title: 'IRS Jovem',
      allowed: 'Una parte de tus ingresos del trabajo según el año en que estés',
    },
    pt_children: {
      title: 'Hijos',
      allowed: 'Cada hijo de hasta 25 años, con un importe mayor por los más pequeños',
    },
    pt_parents: {
      title: 'Padres en casa',
      allowed: 'Padres y abuelos que vivan contigo y cobren una pensión mínima',
    },
    pt_disability: {
      title: 'Discapacidad',
      allowed: 'Tú o tu familia, a partir del 60 %',
    },
    pt_general: {
      title: 'Gastos cotidianos',
      allowed:
        'Supermercado, electricidad, agua, teléfono, combustible y ropa, con tu NIF en la factura',
      not_allowed: 'Facturas sin tu NIF\nCompras para un negocio',
    },
    pt_health: {
      title: 'Salud',
      allowed: 'Médicos, dentistas, farmacia y seguro médico',
      not_allowed: 'Lo que reembolsó la aseguradora\nArtículos con IVA del 23 % sin receta',
    },
    pt_education: {
      title: 'Educación',
      allowed: 'Cuotas de guardería, colegio y universidad, libros de texto y comedor escolar',
      not_allowed: 'Material de papelería y ordenadores',
    },
    pt_student_rent: {
      title: 'Alquiler de estudiantes',
      allowed:
        'Estudiante de hasta 25 años a más de 50 km de casa, con contrato de alquiler para estudiantes',
      not_allowed: 'Alquiler que también deduces por tu propia vivienda',
    },
    pt_rent: {
      title: 'Alquiler',
      allowed: 'Contrato registrado de alquiler de tu vivienda habitual',
      not_allowed:
        'Una segunda vivienda\nLa parte que paga una subvención\nTambién los intereses de la hipoteca: solo cuenta el mayor de los dos',
    },
    pt_loan: {
      title: 'Intereses hipotecarios',
      allowed: 'Préstamo para tu vivienda firmado hasta finales de 2011',
      not_allowed: 'Amortización del capital del préstamo\nPréstamos firmados después',
    },
    pt_invoice_vat: {
      title: 'IVA de las facturas',
      allowed:
        'Importe que muestra e-Fatura por restaurantes, talleres, peluquerías, gimnasios, veterinarios y abonos de transporte',
      not_allowed: 'El precio de la compra\nFacturas sin tu NIF',
    },
    pt_ppr: {
      title: 'Ahorro para la jubilación (PPR)',
      allowed: 'Tus aportaciones a un PPR',
      not_allowed: 'Aportaciones posteriores a tu jubilación',
    },
    pt_care_home: {
      title: 'Residencia asistida',
      allowed:
        'Residencia, centro de día o ayuda a domicilio para ti o familiares con pocos ingresos',
      not_allowed: 'Facturas médicas, que se incluyen en salud',
    },
    pt_alimony: {
      title: 'Manutención de hijos y cónyuge',
      allowed: 'Pagos fijados por un tribunal o un acuerdo homologado',
      not_allowed: 'Hijos por los que también deduces',
    },
    pt_domestic: {
      title: 'Personal doméstico',
      allowed: 'Salario que declaras a la seguridad social',
      not_allowed: 'Salario sin declarar',
    },
    pt_donations: {
      title: 'Donaciones',
      allowed: 'Dinero donado a entidades sociales y culturales',
      not_allowed: 'Bienes\nEntidades que la ley no menciona',
    },
    pt_disability_education: {
      title: 'Educación y discapacidad',
      allowed: 'Escolarización y rehabilitación para ti o un hijo con discapacidad del 60 % o más',
      not_allowed: 'Lo que cubrió una beca',
    },
    pt_union: {
      title: 'Cuotas sindicales',
      allowed: 'Afiliación a un sindicato',
      not_allowed: 'Cuotas de colegios profesionales',
    },
    pt_order: {
      title: 'Colegio profesional',
      allowed: 'Cuotas obligatorias de tu profesión si aumentan la deducción fija',
      not_allowed: 'Asociaciones voluntarias',
    },
    pt_self_social: {
      title: 'Seguridad social de tu negocio',
      allowed: 'La parte de tus cotizaciones que supere el 10 % de tu facturación',
      not_allowed: 'Cotizaciones descontadas de tu salario',
    },
    id_free: {
      title: 'Importe exento (PTKP)',
      allowed: 'Tú, tu cónyuge y hasta tres personas a cargo',
    },
    id_job: {
      title: 'Gastos del trabajo',
      allowed: 'Quienes tengan un empleo permanente (biaya jabatan)',
    },
    id_pension: {
      title: 'JHT y JP',
      allowed: 'Tu parte de ambas cotizaciones a BPJS Ketenagakerjaan según tu BPA1',
      not_allowed: 'BPJS Kesehatan\nLa parte de tu empleador',
    },
    id_own_pension: {
      title: 'Pensión que pagas por tu cuenta',
      allowed: 'Aportaciones vinculadas a tu salario a un fondo de pensiones autorizado (DPLK)',
      not_allowed: 'Seguro de vida\nLo que ya figura en tu BPA1',
    },
    id_zakat: {
      title: 'Zakat',
      allowed:
        'Zakat sobre ingresos o patrimonio a través de BAZNAS o una LAZ de la lista, con recibo\nNo más de lo que exige tu religión',
      not_allowed:
        'Infak y sedekah\nZakat entregado directamente a particulares o ya incluido en tu BPA1',
    },
    id_religious: {
      title: 'Aportación religiosa obligatoria',
      allowed: 'Entidades cristianas, católicas, budistas, hindúes o Khonghucu de la lista de DJP',
      not_allowed: 'Donaciones voluntarias\nEntidades que no figuran en la lista',
    },
    ph_pera: {
      title: 'PERA',
      allowed: 'Depósitos del certificado PERA (Form 2337) que uses este año',
      not_allowed: 'Pag-IBIG MP2\nFondos y seguros ordinarios',
    },
    ph_bonus: {
      title: 'Paga extra y bonificaciones',
      allowed: 'Decimotercera paga, bonificaciones y otras prestaciones hasta el límite exento',
      not_allowed: 'Tu salario habitual',
    },
    ph_contributions: {
      title: 'SSS, PhilHealth y Pag-IBIG',
      allowed: 'Tus cotizaciones obligatorias o las de GSIS si trabajas para el Gobierno',
      not_allowed: 'MP2 y otros ahorros voluntarios\nLa parte de tu empleador',
    },
    ph_union: {
      title: 'Cuotas sindicales',
      allowed: 'Cuotas descontadas de tu nómina',
      not_allowed: 'Cuotas de organizaciones profesionales',
    },
    ph_small_benefits: {
      title: 'Prestaciones menores',
      allowed:
        'Ayudas para arroz, uniforme, gastos médicos y similares dentro de los límites del BIR (de minimis)',
      not_allowed: 'Lo que supere esos límites',
    },
    ph_donations: {
      title: 'Donaciones',
      allowed: 'Donaciones de un negocio a entidades benéficas, iglesias y colegios acreditados',
      not_allowed: 'Donaciones a particulares\nGrupos sin acreditación',
    },
    ph_standard: {
      title: 'Deducción estándar',
      allowed: 'Un porcentaje fijo de tus ventas, sin recibos',
    },
    ph_flat_free: {
      title: 'Ventas exentas',
      allowed: 'Quienes tributen al 8 % y no cobren un salario',
    },
    pl_costs: {
      title: 'Gastos del empleado',
      allowed: 'Todos los empleados\nMás si vives en otro municipio',
    },
    pl_free_pay: {
      title: 'Salario exento',
      allowed:
        'Remuneración de un empleo o contrato de mandato hasta el límite anual\nTambién los ingresos de un negocio, salvo si eres menor de 26 años',
    },
    pl_child_relief: {
      title: 'Desgravación por hijos',
      allowed:
        'Cada hijo, con un importe mayor a partir del tercero\nCobras la parte no utilizada hasta el importe de tus cotizaciones',
    },
    pl_social: {
      title: 'Cotizaciones sociales',
      allowed: 'Tu parte según tu PIT-11',
      not_allowed: 'La parte de tu empleador\nLa cotización sanitaria del 9 %',
    },
    pl_own_social: {
      title: 'Seguridad social de tu negocio',
      allowed: 'Tus propias cotizaciones a ZUS',
      not_allowed: 'Cotizaciones de tu personal, que se incluyen en los gastos',
    },
    pl_own_health: {
      title: 'Cotizaciones sanitarias',
      allowed: 'Parte sanitaria de tus propias cotizaciones a ZUS',
      not_allowed: 'Seguro médico privado',
    },
    pl_author: {
      title: 'Gastos de autor',
      allowed:
        'Gastos del 50 % que figuran en tu PIT-11 por trabajo creativo\nLímite compartido con el salario exento',
      not_allowed: 'Trabajo sin cesión de derechos de autor',
    },
    pl_tickets: {
      title: 'Abonos de transporte',
      allowed:
        'Abonos nominativos de autobús, tren o transporte urbano para ir al trabajo si cuestan más que el importe fijo',
      not_allowed: 'Combustible y billetes sencillos',
    },
    pl_union: {
      title: 'Cuotas sindicales',
      allowed: 'Cuotas de un sindicato pagadas directamente o por nómina',
      not_allowed: 'Cuotas de otras entidades',
    },
    pl_ikze: {
      title: 'IKZE',
      allowed: 'Tus aportaciones a una cuenta de pensiones IKZE',
      not_allowed: 'IKE y PPK',
    },
    pl_internet: {
      title: 'Internet',
      allowed:
        'Internet fijo o móvil con factura\nDurante dos años consecutivos, una sola vez en la vida',
      not_allowed: 'El rúter y la instalación',
    },
    pl_thermo: {
      title: 'Mejora energética de la vivienda',
      allowed:
        'Aislamiento, ventanas, bomba de calor o paneles solares en una casa de tu propiedad\n53.000 zł por persona en total, no cada año',
      not_allowed: 'Calderas de gas y aparatos de aire acondicionado\nLo que cubrió una subvención',
    },
    pl_rehab: {
      title: 'Gastos por discapacidad',
      allowed:
        'Terapia, estancias de rehabilitación y dispositivos médicos\nUso del coche, guía, perro de asistencia y productos para la incontinencia: hasta 2.280 zł por cada concepto',
      not_allowed: 'Electrodomésticos\nGastos reembolsados',
    },
    pl_medicines: {
      title: 'Medicamentos por discapacidad',
      allowed:
        'Medicamentos que recomienda un especialista: indica lo que costó cada mes por encima de 100 zł',
      not_allowed: 'Medicamentos sin recomendación de un especialista',
    },
    pl_mortgage: {
      title: 'Intereses de hipoteca antigua',
      allowed: 'Préstamo contratado entre 2002 y 2006',
      not_allowed:
        'Préstamos desde 2007\nAmortización del capital del préstamo\nLa parte del préstamo que supere el límite del año en que se terminó tu vivienda',
    },
    pl_donations: {
      title: 'Donaciones',
      allowed:
        'Transferencias a entidades benéficas y parroquias\nSangre donada: 130 zł por litro, 260 zł desde 2027',
      not_allowed: 'Efectivo y donaciones a particulares',
    },
    pl_church_care: {
      title: 'Obra social de la Iglesia',
      allowed: 'Donaciones para la labor asistencial de una iglesia, con informe sobre su uso',
      not_allowed: 'Donaciones para el culto',
    },
    se_capital: {
      title: 'Intereses, dividendos y ganancias',
      allowed: 'Intereses bancarios, dividendos y ganancias por ventas',
      not_allowed: 'Cuenta ISK, de la que solo cuenta el rendimiento anual estimado según la norma',
    },
    se_basic: {
      title: 'Desgravación básica',
      allowed: 'Quienes tengan ingresos\nMás para las personas mayores',
    },
    se_job: {
      title: 'Crédito fiscal por trabajo',
      allowed: 'Salario o beneficios del trabajo',
    },
    se_pension_fee: {
      title: 'Crédito por cuota de pensiones',
      allowed: 'Toda la cuota de pensiones que pagas',
    },
    se_earned: {
      title: 'Crédito por ingresos del trabajo',
      allowed: 'Ingresos que superen un pequeño importe anual',
    },
    se_region: {
      title: 'Reducción regional',
      allowed: 'Municipios del norte y del interior',
    },
    se_travel: {
      title: 'Desplazamientos al trabajo',
      allowed: 'Abonos de transporte o coche propio si te ahorra dos horas al día',
      not_allowed: 'Días en casa\nAparcamiento',
    },
    se_work_costs: {
      title: 'Otros gastos del trabajo',
      allowed: 'Herramientas, ropa de protección y licencias que exija tu trabajo',
      not_allowed: 'Ropa de uso cotidiano, escritorio o teléfono\nLo que te facilite tu empleador',
    },
    se_away: {
      title: 'Trabajo lejos de casa',
      allowed:
        'Alquiler en un lugar de trabajo a más de 50 km, y comidas durante el primer mes\nUn viaje semanal a casa',
      not_allowed: 'Visitas de tu familia',
    },
    se_business_trips: {
      title: 'Viajes de trabajo',
      allowed: 'Tu coche y los días que pases la noche fuera',
      not_allowed: 'Viajes pagados por tu empleador',
    },
    se_pension: {
      title: 'Ahorro para la jubilación',
      allowed: 'Tu propio seguro de pensiones o cuenta IPS',
      not_allowed:
        'Ahorros en una ISK\nMás de una parte del beneficio de tu negocio, cuando un empleo aporta a una pensión por ti',
    },
    se_support: {
      title: 'Pensión para un excónyuge',
      allowed: 'Pensión periódica acordada o fijada por un tribunal',
      not_allowed: 'Pensión de alimentos para los hijos',
    },
    se_interest: {
      title: 'Intereses de préstamos',
      allowed:
        'Hipoteca, préstamo con garantía para un coche o préstamo con garantía de acciones cotizadas',
      not_allowed: 'Préstamos sin garantía\nPréstamos de estudios',
    },
    se_unemployment: {
      title: 'Fondo de desempleo',
      allowed: 'La cuota de tu a-kassa',
      not_allowed: 'Cuotas sindicales y seguro de protección de ingresos',
    },
    se_gifts: {
      title: 'Donaciones',
      allowed:
        'Dinero donado a una entidad benéfica autorizada por Skatteverket, al menos 200 kr cada vez y 2.000 kr en el año',
      not_allowed: 'Bienes\nEntidades sin autorización',
    },
    se_rut: {
      title: 'Servicios domésticos (RUT)',
      allowed: 'Mano de obra de limpieza, jardinería, mudanzas y cuidado infantil',
      not_allowed: 'Materiales y desplazamientos\nEfectivo',
    },
    se_rot: {
      title: 'Reparaciones de la vivienda (ROT)',
      allowed: 'Mano de obra para reparar o ampliar una vivienda de tu propiedad',
      not_allowed: 'Materiales\nVivienda en la que vives de alquiler',
    },
    se_solar: {
      title: 'Paneles solares',
      allowed: 'Mano de obra y materiales para instalar paneles en una vivienda de tu propiedad',
      not_allowed: 'Cuadro eléctrico nuevo',
    },
    se_charger: {
      title: 'Batería y punto de recarga',
      allowed:
        'Mano de obra y materiales para una batería con paneles solares o un cargador de coche',
      not_allowed: 'Batería sin paneles solares',
    },
    no_savings: {
      title: 'Intereses cobrados',
      allowed: 'Intereses de depósitos bancarios ya incluidos en tu declaración',
      not_allowed: 'Intereses que pagaste',
    },
    no_dividends: {
      title: 'Dividendos y ganancias en acciones',
      allowed:
        'Dividendos y ganancias, menos las pérdidas y la deducción de protección (skjermingsfradrag)',
      not_allowed: 'Fondos que no hayas retirado de una cuenta de ahorro en acciones',
    },
    no_allowance: {
      title: 'Desgravación personal',
      allowed: 'Todas las personas que viven en Noruega',
    },
    no_flat: {
      title: 'Deducción mínima',
      allowed: 'Porcentaje del salario o pensión en lugar de los gastos reales del trabajo',
    },
    no_north: {
      title: 'Deducción por vivir en el norte',
      allowed: 'Finnmark y Nord-Troms, donde también se aplica un tipo reducido',
    },
    no_young: {
      title: 'Deducción laboral para jóvenes',
      allowed: 'Jóvenes elegidos por sorteo para la prueba, menos con un sueldo más alto',
    },
    no_pension: {
      title: 'Crédito fiscal por pensión',
      allowed: 'Pensión pública de jubilación, con un crédito menor cuanto mayor sea la pensión',
    },
    no_interest: {
      title: 'Intereses de préstamos',
      allowed:
        'Hipotecas, préstamos de estudios, coche y consumo y tu parte del préstamo de una cooperativa de viviendas',
      not_allowed: 'Amortización del capital del préstamo\nGastos de cobro de deudas',
    },
    no_childcare: {
      title: 'Cuidado infantil',
      allowed: 'Guardería, cuidado extraescolar o cuidador infantil',
      not_allowed: 'Comidas\nCampamentos deportivos y de vacaciones',
    },
    no_ips: {
      title: 'Ahorro para la jubilación (IPS)',
      allowed: 'Tus aportaciones a una cuenta IPS hasta el 31 de diciembre',
      not_allowed: 'Cuentas ordinarias de fondos y acciones',
    },
    no_donations: {
      title: 'Donaciones',
      allowed:
        'Dinero donado a una organización autorizada, al menos 500 kr a una misma entidad durante el año',
      not_allowed: 'Bienes\nDonaciones que la organización no haya comunicado',
    },
    no_work_costs: {
      title: 'Gastos reales del trabajo',
      allowed:
        'Herramientas, ropa de trabajo, despacho en casa o mudanza por trabajo si superan la deducción mínima',
      not_allowed:
        'Estudios para una nueva titulación\nTrayectos al trabajo, que tienen su propia fila',
    },
    no_union: {
      title: 'Cuotas sindicales',
      allowed: 'Cuotas de un sindicato con convenio colectivo',
      not_allowed: 'Un segundo límite por otro sindicato',
    },
    no_travel: {
      title: 'Trayectos al trabajo y a casa',
      allowed:
        'Ruta más corta en cualquier medio de transporte\nPeajes y ferris por más de 3.300 kr al año si el coche te ahorra dos horas al día',
      not_allowed: 'Aparcamiento\nMenos de 2,5 km por trayecto',
    },
    no_lodging: {
      title: 'Vivir fuera de casa por trabajo',
      allowed:
        'Alquiler y electricidad donde pases la noche por trabajo\nComidas, solo donde no puedas cocinar',
      not_allowed: 'Lo que cubra tu empleador\nMás de 24 meses en un mismo lugar',
    },
    no_work_pension: {
      title: 'Plan de pensiones del trabajo',
      allowed: 'Tu parte, descontada del salario',
      not_allowed: 'Lo que paga tu empleador',
    },
    no_bsu: {
      title: 'Ahorro para vivienda (BSU)',
      allowed:
        'Depósitos hasta el 31 de diciembre, hasta el año en que cumplas 33, con un máximo de 300.000 kr en total',
      not_allowed: 'Años en que tengas vivienda en propiedad\nIntereses generados por la cuenta',
    },
    dk_savings: {
      title: 'Intereses cobrados',
      allowed: 'Intereses bancarios y de préstamos que concediste',
      not_allowed: 'Dividendos, que tienen su propia fila',
    },
    dk_dividends: {
      title: 'Dividendos y ganancias en acciones',
      allowed: 'Dividendos y ganancias de acciones',
      not_allowed: 'Una aktiesparekonto, que tiene su propio impuesto',
    },
    dk_personal: {
      title: 'Desgravación personal',
      allowed:
        'Todos; lo que no uses pasa a tu cónyuge\nLo que tu cónyuge no use no se cuenta aquí',
    },
    dk_employment: {
      title: 'Deducción por empleo',
      allowed: 'Quienes trabajen, según su salario y sus aportaciones a pensiones',
    },
    dk_job: {
      title: 'Deducción por trabajo',
      allowed: 'Quienes tengan ingresos del trabajo superiores a un importe anual',
    },
    dk_single_parent: {
      title: 'Deducción por familia monoparental',
      allowed: 'Progenitores sin pareja que trabajen',
    },
    dk_senior: {
      title: 'Deducción para mayores',
      allowed: 'Quienes trabajen en los últimos años antes de la edad de jubilación',
    },
    dk_pension_extra: {
      title: 'Deducción adicional por pensiones',
      allowed: 'Una parte de lo que tú y tu empleador aportáis a planes de pensiones',
    },
    dk_commute_extra: {
      title: 'Extra por trayectos al trabajo',
      allowed: 'Para ingresos bajos, además de la deducción por desplazamientos al trabajo',
    },
    dk_interest_relief: {
      title: 'Desgravación por intereses',
      allowed: 'Intereses netos que pagas, hasta un límite anual',
    },
    dk_green: {
      title: 'Cheque verde',
      allowed: 'Hasta dos hijos y pensionistas con ingresos bajos',
    },
    dk_pension: {
      title: 'Pensión privada (ratepension)',
      allowed: 'Tus aportaciones a una ratepension',
      not_allowed:
        'Aldersopsparing\nLo que tu sueldo ya aportó: una ratepension usa ahí el mismo límite',
    },
    dk_interest: {
      title: 'Intereses de préstamos',
      allowed: 'Hipotecas, préstamos bancarios, de tarjeta y de estudios',
      not_allowed: 'Amortización del capital del préstamo\nIntereses de deudas tributarias',
    },
    dk_commuting: {
      title: 'Desplazamientos al trabajo',
      allowed:
        'Cada día de trabajo, por encima de 24 km de ida y vuelta, en cualquier transporte\nSi pasas de 120 km al día, introduce la mitad de los kilómetros\nEn un municipio periférico cuentan todos, a 3,51 kr (2,70 desde 2027)',
      not_allowed: 'Días en casa o de baja por enfermedad\nCoche de empresa',
    },
    dk_union: {
      title: 'Cuotas sindicales',
      allowed: 'Cuotas ordinarias declaradas por tu sindicato',
      not_allowed: 'La parte destinada a una a-kasse',
    },
    dk_akasse: {
      title: 'Seguro de desempleo',
      allowed: 'A-kasse, efterløn y fleksydelse',
      not_allowed: 'Cuotas sindicales',
    },
    dk_services: {
      title: 'Ayuda en casa',
      allowed:
        'Mano de obra de limpieza, cuidado infantil en casa o jardinería, pagada por medios electrónicos',
      not_allowed: 'Materiales\nEfectivo',
    },
    dk_renovation: {
      title: 'Reforma ecológica',
      allowed:
        'Mano de obra para aislamiento, ventanas o bomba de calor de una empresa registrada a efectos del IVA',
      not_allowed: 'Materiales y obra nueva\nObras con subvención pública',
    },
    dk_exercise: {
      title: 'Ejercicio y clases de música',
      allowed: 'Gimnasio comercial, yoga o clases de música si tienes 30 años o más',
      not_allowed: 'Clubes deportivos\nClases nocturnas subvencionadas',
    },
    dk_work_costs: {
      title: 'Otros gastos del trabajo',
      allowed: 'Cursos de actualización profesional y libros de tu profesión',
      not_allowed: 'Ropa de uso cotidiano y comida\nFormación complementaria',
    },
    dk_travel: {
      title: 'Viajes laborales y doble residencia',
      allowed: 'Comidas y alojamiento en un lugar de trabajo temporal durante al menos 24 horas',
      not_allowed: 'Viajes sin pernocta\nLo que cubra tu empleador',
    },
    dk_child_support: {
      title: 'Pensión de alimentos para hijos',
      allowed: 'Pagos según un acuerdo escrito, por la parte que supere el importe mensual',
      not_allowed: 'Hijos empadronados contigo',
    },
    dk_spouse_support: {
      title: 'Pensión para un excónyuge',
      allowed: 'Pagos tras una separación o divorcio',
      not_allowed: 'Pagos mientras convivís',
    },
    dk_charity: {
      title: 'Donaciones',
      allowed: 'Entidades benéficas y grupos religiosos autorizados que tengan tu número CPR',
      not_allowed: 'Cuotas de afiliación\nCompras',
    },
    tr_contributions: {
      title: 'Seguridad social',
      allowed: 'Todos los asalariados, con un tope anual',
    },
    tr_minimum_wage: {
      title: 'Exención del salario mínimo',
      allowed: 'El impuesto correspondiente al salario mínimo para todos los asalariados',
    },
    tr_disability: {
      title: 'Desgravación por discapacidad',
      allowed:
        'Según el grado, para ti o una persona a tu cargo\nTambién para profesionales independientes, salvo comerciantes con contabilidad completa',
    },
    tr_rent_free: {
      title: 'Alquiler exento',
      allowed:
        'Alquiler de las viviendas que cedes en alquiler, un único importe al año para todas: hasta ese importe no lo declaras\nNo para un local comercial ni una oficina',
    },
    tr_rent_costs: {
      title: 'Gastos fijos del alquiler',
      allowed: 'Un porcentaje fijo del alquiler, sin recibos',
    },
    tr_insurance: {
      title: 'Seguros médicos y personales',
      allowed:
        'Cobertura de salud, accidentes, fallecimiento o incapacidad para ti, tu cónyuge y tus hijos',
      not_allowed: 'Pensión privada (BES)\nCobertura del año siguiente',
    },
    tr_life: {
      title: 'Seguro de vida con ahorro',
      allowed: 'Primas para ti, tu cónyuge y tus hijos',
      not_allowed: 'Pensión privada (BES)',
    },
    tr_union: {
      title: 'Cuotas sindicales',
      allowed: 'Cuotas que figuren en tu nómina o en un recibo del sindicato',
      not_allowed: 'Cuotas de otras asociaciones',
    },
    tr_education: {
      title: 'Educación',
      allowed:
        'Colegio privado, guardería, cursos, libros y transporte escolar, con factura\nPara ti, tu cónyuge y tus hijos menores de 18 años (25 si estudian)',
      not_allowed:
        'Matrícula en universidades estatales y de fundaciones\nColegios en el extranjero',
    },
    tr_health: {
      title: 'Salud',
      allowed:
        'Consultas, pruebas, cirugía, medicamentos, gafas y lentillas, con factura\nPara ti, tu cónyuge y tus hijos menores de 18 años (25 si estudian)',
      not_allowed: 'Tratamiento en el extranjero',
    },
    tr_donations: {
      title: 'Donaciones',
      allowed:
        'Organismos públicos, asociaciones de utilidad pública y fundaciones con exención fiscal',
      not_allowed: 'Otras asociaciones\nDonaciones a particulares',
    },
    tr_donations_full: {
      title: 'Donaciones sin límite',
      allowed:
        'Dinero donado a Kızılay, Yeşilay o Darülaceze\nColegios y hospitales públicos y campañas de AFAD',
      not_allowed: 'Colegios y clínicas privados\nCampañas privadas',
    },
    tr_bagkur: {
      title: 'Bağ-Kur',
      allowed: 'Primas que pagaste por ti durante el año',
      not_allowed: 'Primas pendientes de pago',
    },
    tr_export: {
      title: 'Servicios a clientes extranjeros',
      allowed:
        'Beneficios de trabajos de software, diseño, ingeniería o datos para un cliente en el extranjero, transferidos a Turquía dentro del plazo',
      not_allowed: 'Servicios utilizados en Turquía',
    },
    ua_rent: {
      title: 'Alquiler cobrado',
      allowed: 'Alquiler de una vivienda u otro edificio, que tributa al 5 %',
      not_allowed:
        'Terreno, que tributa al 18 %: introdúcelo en otros ingresos\nAlquiler pagado por una empresa o un autónomo, que ya retiene el impuesto',
    },
    ua_rent_before: {
      title: 'Alquiler anterior al 23/10/2026',
      allowed: 'Alquiler de inmuebles cobrado mientras regía el tipo anterior',
      not_allowed: 'Alquiler cobrado desde entonces',
    },
    ua_benefit: {
      title: 'Beneficio fiscal social (ПСП)',
      allowed: 'Importe que tu empleador dejó exento cada mes, según tu certificado de ingresos',
      not_allowed: 'Dos empleadores al mismo tiempo',
    },
    ua_education: {
      title: 'Educación',
      allowed:
        'Cuotas de una guardería, un colegio, una escuela de música o deporte, un centro de formación profesional o una universidad de Ucrania\nPara ti, tu cónyuge, padres, hijos o un menor bajo tu tutela',
      not_allowed: 'Centros en el extranjero\nResidencias de estudiantes',
    },
    ua_mortgage: {
      title: 'Intereses hipotecarios',
      allowed:
        'Intereses del préstamo de tu vivienda habitual. Si supera los 100 m², solo la parte correspondiente a 100 m²',
      not_allowed:
        'Amortización del capital del préstamo\nSegunda vivienda\nIntereses a partir del undécimo año',
    },
    ua_life: {
      title: 'Seguro de vida y pensión',
      allowed:
        'Tu seguro de vida de cinco años o más, un fondo de pensiones o un depósito para la jubilación',
      not_allowed:
        'Seguros médicos, de coche o de viaje\nMeses sin cobertura: el límite se calcula por meses',
    },
    ua_life_family: {
      title: 'Seguro de vida y pensión familiar',
      allowed: 'Pólizas y aportaciones a pensiones para tu cónyuge, padres o hijos',
      not_allowed:
        'Seguros médicos, de coche o de viaje\nMeses sin cobertura: el límite se calcula por meses',
    },
    ua_rent_home: {
      title: 'Alquiler',
      allowed: 'Vivienda en la que vives de alquiler con contrato en regla',
      not_allowed: 'Si el Estado te paga una ayuda para la vivienda',
    },
    ua_housing: {
      title: 'Vivienda asequible',
      allowed: 'Gastos de una vivienda acogida a un programa estatal de vivienda asequible',
      not_allowed: 'єОселя, donde solo cuentan los intereses\nCompra ordinaria de vivienda',
    },
    ua_fertility: {
      title: 'Tratamiento de fertilidad',
      allowed: 'Reproducción asistida, con los recibos a tu nombre',
      not_allowed: 'Medicamentos y otros tratamientos',
    },
    ua_adoption: {
      title: 'Adopción',
      allowed: 'Servicios estatales y tasas de adopción',
      not_allowed: 'Otros gastos',
    },
    ua_vehicle: {
      title: 'Adaptación del vehículo',
      allowed: 'Conversión de tu propio coche a gas o biocombustible',
      not_allowed: 'Conversión a eléctrico\nCompra o reparación de un coche',
    },
    ua_donations: {
      title: 'Donaciones',
      allowed: 'Dinero o bienes para una entidad del Registro de organizaciones sin ánimo de lucro',
      not_allowed: 'Tarjetas personales de voluntarios\nCuentas de UNITED24 y del Banco Nacional',
    },
    br_flat: {
      title: 'Descuento fijo',
      allowed: 'Para todos, en lugar de las demás desgravaciones',
    },
    br_dependants: {
      title: 'Personas a cargo',
      allowed: 'Cada persona a tu cargo en la declaración completa',
    },
    br_senior: {
      title: 'Pensión desde los 65 años',
      allowed: 'Una parte de cada pensión desde el mes en que cumplas 65 años',
    },
    br_reduction: {
      title: 'Reducción por ingresos bajos',
      allowed:
        'Para ingresos bajos. Por debajo de un límite anual, la reducción cubre todo el impuesto',
    },
    br_inss: {
      title: 'INSS',
      allowed: 'Seguridad social descontada de tu salario o pagada por ti',
      not_allowed: 'INSS de la decimotercera paga\nINSS del personal doméstico',
    },
    br_health: {
      title: 'Salud',
      allowed:
        'Médicos, dentistas, psicólogos, hospitales, pruebas y planes de salud, para ti y las personas a tu cargo',
      not_allowed:
        'Medicamentos y vacunas fuera de la factura hospitalaria\nLo que reembolsó un plan',
    },
    br_education: {
      title: 'Educación',
      allowed:
        'Matrículas de escuela, universidad, formación técnica y posgrado, para ti y las personas a tu cargo',
      not_allowed:
        'Clases de idiomas, música y deporte\nLibros, uniformes y cursos de preparación de exámenes',
    },
    br_pension: {
      title: 'Pensión privada (PGBL)',
      allowed:
        'Aportaciones a un PGBL o tu parte de un plan del trabajo\nSolo si también cotizas al INSS o a un régimen de funcionarios o cobras su pensión',
      not_allowed: 'VGBL\nLa parte de tu empleador',
    },
    br_alimony: {
      title: 'Pensión alimenticia',
      allowed: 'Importe fijado por un tribunal o en escritura pública',
      not_allowed: 'Pagos voluntarios\nHijos por los que también deduces como personas a cargo',
    },
    br_funds: {
      title: 'Fondos de infancia, mayores y cultura',
      allowed:
        'Fondos oficiales para niños y personas mayores\nProyectos culturales y de reciclaje autorizados',
      not_allowed:
        'Donaciones directas a una entidad benéfica\nPartidos políticos\nProyectos Rouanet del artículo 26, que cuentan en parte',
    },
    br_sport: {
      title: 'Proyectos deportivos',
      allowed: 'Proyectos aprobados por el Ministerio de Deporte',
      not_allowed: 'Cuotas de clubes',
    },
    mx_exempt: {
      title: 'Ingresos exentos',
      allowed:
        'Parte exenta del aguinaldo, prima vacacional, participación de los trabajadores en las utilidades y horas extra',
      not_allowed: 'Tu sueldo ordinario',
    },
    mx_blind: {
      title: 'Deducción opcional del 35 %',
      allowed: 'Quienes no deduzcan gastos reales',
    },
    mx_dividends: {
      title: 'Dividendos',
      allowed:
        'Dividendos de empresas mexicanas\nExcluye la retención adicional del 10 %, que es definitiva',
      not_allowed: 'Ganancia por venta de acciones en bolsa, que tributa aparte',
    },
    mx_predial: {
      title: 'Impuesto predial',
      allowed: 'Predial del inmueble que das en arrendamiento',
      not_allowed: 'Otros gastos, ya cubiertos por la deducción del 35 %',
    },
    mx_medical: {
      title: 'Gastos médicos y hospitalarios',
      allowed:
        'Médicos, dentistas, psicólogos, nutriólogos, hospitales y análisis, con CFDI\nTuyos, de tu cónyuge, padres, hijos o nietos',
      not_allowed: 'Medicamentos de farmacia\nLo que pagó una aseguradora',
    },
    mx_glasses: {
      title: 'Lentes ópticos graduados',
      allowed: 'Lentes graduados con sus características descritas en el CFDI',
      not_allowed: 'Lentes de sol',
    },
    mx_insurance: {
      title: 'Primas de seguros de gastos médicos',
      allowed: 'Primas de seguros de gastos médicos para ti, tu cónyuge, padres, hijos o nietos',
      not_allowed: 'Seguros de vida y de auto',
    },
    mx_mortgage: {
      title: 'Intereses reales hipotecarios',
      allowed: 'Intereses reales de la constancia anual de tu institución de crédito',
      not_allowed:
        'Pagos de capital e intereses nominales\nVivienda que das en arrendamiento\nParte del crédito que exceda de 750,000 UDIS, unos $6.5 millones',
    },
    mx_bus: {
      title: 'Transportación escolar obligatoria',
      allowed:
        'Transporte escolar que la escuela de tu hijo o nieto obliga a pagar a todos los alumnos',
      not_allowed: 'Transporte opcional y gasolina',
    },
    mx_funeral: {
      title: 'Gastos funerarios',
      allowed: 'Funeral de tu cónyuge, padres, abuelos, hijos o nietos',
      not_allowed: 'Planes pagados antes de usarlos',
    },
    mx_donations: {
      title: 'Donativos',
      allowed:
        'Entidades de la lista del SAT (donatarias autorizadas)\nEl límite depende de los ingresos del año anterior. Aquí se usan los de este año como referencia',
      not_allowed: 'Donativos a particulares',
    },
    mx_tuition: {
      title: 'Colegiaturas',
      allowed:
        'Mensualidades de preescolar a bachillerato en una escuela con RVOE\nSi un hijo cambió de nivel en el año: el límite más alto',
      not_allowed: 'Inscripción, libros y uniformes\nUniversidad',
    },
    mx_retirement: {
      title: 'Aportaciones y planes de retiro',
      allowed: 'Ahorro voluntario a largo plazo en tu Afore o en un plan personal de retiro',
      not_allowed: 'Aportaciones de tu empleador\nAhorro que puedas retirar antes de los 65 años',
    },
    mx_savings: {
      title: 'Cuentas especiales para el ahorro',
      allowed: 'Cuentas, seguros o fondos del artículo 185',
      not_allowed: 'Ahorro ordinario',
    },
    mx_disability: {
      title: 'Gastos por incapacidad o discapacidad',
      allowed: 'Tratamiento, enfermería y aparatos con certificado del 50 % o más',
      not_allowed: 'Facturas que no indiquen la discapacidad',
    },
    in_standard: {
      title: 'Deducción estándar',
      allowed: 'Quienes cobren un salario o pensión',
    },
    in_repairs: {
      title: '30 % del alquiler',
      allowed: 'Quienes alquilen una vivienda a terceros, por reparaciones y seguros',
    },
    in_disability: {
      title: 'Discapacidad',
      allowed: 'Tú, con certificado',
    },
    in_dependant_care: {
      title: 'Cuidado de familiar con discapacidad',
      allowed:
        'Tratamiento, enfermería, formación y rehabilitación que pagaste\nUn seguro autorizado a su favor',
      not_allowed: 'Un familiar sin certificado o que solicita la deducción por su cuenta',
    },
    in_first_home_loan: {
      title: 'Intereses extra, primera vivienda',
      allowed:
        'Intereses por encima del límite del préstamo hipotecario, de un préstamo concedido entre abril de 2019 y marzo de 2022\nTu primera vivienda, con un valor de hasta 45 lakh ₹ a efectos del impuesto de timbre',
      not_allowed: 'Préstamos concedidos después',
    },
    in_vehicle_loan: {
      title: 'Préstamo para vehículo eléctrico',
      allowed: 'Intereses de un préstamo concedido entre abril de 2019 y marzo de 2023',
      not_allowed: 'Amortización del capital del préstamo\nPréstamos concedidos después',
    },
    in_rebate: {
      title: 'Bonificación',
      allowed:
        'Para ingresos bajos. No pagas impuestos por debajo de un límite anual, más alto en el régimen nuevo',
    },
    in_savings: {
      title: 'Ahorro y seguros (80C)',
      allowed:
        'EPF, PPF, ELSS, NSC, Sukanya y depósito a 5 años con ventajas fiscales\nSeguro de vida, matrícula de dos hijos y capital del préstamo hipotecario',
      not_allowed: 'Parte del EPF de tu empleador\nSeguro de vida de tus padres',
    },
    in_rent: {
      title: 'Alquiler',
      allowed:
        'Vivienda en la que vives de alquiler, con recibos\nAlquiler pagado a uno de tus padres si es propietario de la vivienda',
      not_allowed:
        'Vivienda de tu propiedad o de tu cónyuge o hijo en el lugar donde vives\nFalta del PAN del arrendador si el alquiler supera 1 lakh de ₹',
    },
    in_health: {
      title: 'Seguro médico',
      allowed:
        'Primas para ti, tu cónyuge e hijos, no en efectivo\nRevisiones médicas, hasta 5.000 ₹\nGastos médicos de cualquier persona de 60 años o más sin seguro',
      not_allowed: 'Cobertura pagada por tu empleador\nSuegros y hermanos',
    },
    in_health_parents: {
      title: 'Seguro médico de tus padres',
      allowed:
        'Primas para tus padres, no en efectivo\nGastos médicos de un padre de 60 años o más sin seguro',
      not_allowed: 'Suegros',
    },
    in_home_loan: {
      title: 'Intereses hipotecarios',
      allowed: 'Intereses de tu vivienda habitual una vez terminada la obra',
      not_allowed:
        'Amortización del capital, que se incluye en ahorro (80C)\nMás de 30.000 ₹ por reparaciones o por una vivienda terminada más de cinco años después de obtener el préstamo',
    },
    in_municipal_tax: {
      title: 'Impuesto municipal',
      allowed:
        'Impuesto sobre la propiedad que pagaste durante el año por la vivienda que alquilas a terceros',
      not_allowed: 'Gastos de comunidad y reparaciones, ya cubiertos por el 30 %',
    },
    in_let_interest: {
      title: 'Intereses de la vivienda alquilada',
      allowed: 'Intereses del préstamo de la vivienda que alquilas a terceros',
      not_allowed: 'Amortización del capital del préstamo',
    },
    in_nps: {
      title: 'NPS adicional',
      allowed: 'Tus depósitos en NPS, además de 80C',
      not_allowed: 'Rupias ya incluidas en 80C\nLa parte de tu empleador',
    },
    in_nps_employer: {
      title: 'NPS de tu empleador',
      allowed: 'Lo que aporta tu empleador a tu NPS en ambos regímenes',
      not_allowed: 'Tus propios depósitos',
    },
    in_education_loan: {
      title: 'Intereses del préstamo de estudios',
      allowed:
        'Intereses de un préstamo bancario para estudios posteriores al 12.º curso\nDurante un máximo de ocho años',
      not_allowed: 'Amortización del capital del préstamo\nPréstamos de familiares',
    },
    in_deposit_interest: {
      title: 'Intereses de depósitos',
      allowed:
        'Intereses de cuentas de ahorro ya incluidos en tus otros ingresos\nDesde los 60 años, todos los intereses de depósitos',
      not_allowed: 'Depósitos a plazo fijo antes de los 60 años\nBonos',
    },
    in_illness: {
      title: 'Enfermedad grave',
      allowed:
        'Cáncer, insuficiencia renal y otras enfermedades de la lista, con prescripción de un especialista\nPara ti o una persona a tu cargo, incluidos tus padres',
      not_allowed: 'Enfermedades comunes\nLo que pagó el seguro',
    },
    in_donations: {
      title: 'Donaciones',
      allowed: 'Entidades benéficas autorizadas, a través del banco, con Form 114',
      not_allowed: 'Más de 2.000 ₹ en efectivo\nBienes y alimentos',
    },
    in_donations_full: {
      title: 'Donaciones a fondos nacionales',
      allowed: 'PM CARES y fondos de ayuda del primer ministro y de los ministros principales',
      not_allowed: 'Más de 2.000 ₹ en efectivo',
    },
    in_professional_tax: {
      title: 'Impuesto profesional',
      allowed: 'Impuesto estatal descontado de tu salario',
      not_allowed: 'Impuesto sobre la renta y EPF',
    },
    in_child_allowance: {
      title: 'Complementos por hijos',
      allowed:
        'Complementos que paga tu empleador por dos hijos, hasta 3.000 ₹ mensuales por hijo para el colegio y 9.000 ₹ para la residencia',
      not_allowed: 'Cuotas escolares sin complemento',
    },
    cn_basic: {
      title: 'Deducción básica',
      allowed: 'Para todos, por el año completo',
    },
    cn_children: {
      title: 'Hijos',
      allowed:
        'Cada hijo, desde el nacimiento hasta el final de los estudios a tiempo completo, por meses',
    },
    cn_elders: {
      title: 'Padres de 60 años o más',
      allowed: 'Un solo importe por ambos padres, compartido con tus hermanos',
    },
    cn_rent: {
      title: 'Alquiler',
      allowed: 'Importe fijo según la ciudad, sea cual sea el alquiler',
    },
    cn_loan: {
      title: 'Préstamo para primera vivienda',
      allowed: 'Importe fijo mensual, sean cuales sean los intereses',
    },
    cn_study: {
      title: 'Formación continua',
      allowed:
        'Estudios universitarios en China, por meses\nCertificado de la lista oficial, una sola vez',
    },
    cn_bonus: {
      title: 'Bonus de fin de año',
      allowed:
        'Bonus que se cobra una vez al año (全年一次性奖金), con tributación separada si resulta más favorable',
      not_allowed: 'Bonus mensuales y trimestrales, que se incluyen en el salario',
    },
    cn_contributions: {
      title: 'Seguro social y fondo de vivienda',
      allowed:
        'Tu parte de las cotizaciones a pensiones, salud, desempleo y fondo de vivienda\nLos porcentajes varían por ciudad. Usa el importe de tu nómina',
      not_allowed: 'La parte de tu empleador',
    },
    cn_pension: {
      title: 'Pensión personal',
      allowed: 'Aportaciones a tu cuenta 个人养老金 este año',
      not_allowed: 'Otros productos de pensiones',
    },
    cn_illness: {
      title: 'Enfermedad grave',
      allowed:
        'Gastos de la lista del seguro público que pagaste tú\nPara ti, tu cónyuge o hijos menores de 18 años, una persona cada vez',
      not_allowed: 'Conceptos fuera de la lista\nFacturas de tus padres',
    },
    cn_health_insurance: {
      title: 'Seguro médico con ventaja fiscal',
      allowed: 'Póliza con código fiscal (税优识别码)',
      not_allowed: 'Cualquier otro seguro médico',
    },
    cn_annuity: {
      title: 'Pensión del trabajo',
      allowed:
        'Tu parte de una renta de empresa o profesional, sobre un salario de hasta tres veces el salario medio de tu ciudad',
      not_allowed: 'La parte de tu empleador',
    },
    cn_donations: {
      title: 'Donaciones',
      allowed: 'A través de una entidad benéfica autorizada o una oficina pública, con recibo',
      not_allowed: 'Donaciones directas a particulares',
    },
    nz_earner: {
      title: 'Crédito por trabajo independiente',
      allowed: 'Ingresos medios, sin créditos familiares ni prestaciones',
    },
    nz_donations: {
      title: 'Donaciones',
      allowed:
        'Colegios, guarderías, iglesias y entidades benéficas autorizadas, 5 $ o más por donación\nRecibes el crédito aunque no tengas que pagar impuestos',
      not_allowed: 'Cuotas escolares y de cursos, boletos de rifas y bienes\nDonaciones por nómina',
    },
    nz_family_boost: {
      title: 'FamilyBoost',
      allowed: 'Cuotas de un centro de educación infantil autorizado que solicitas cada trimestre',
      not_allowed: 'Cuotas cubiertas por Childcare Subsidy\nDonaciones al centro',
    },
    nz_income_protection: {
      title: 'Protección de ingresos',
      allowed: 'Seguros cuya indemnización tributa',
      not_allowed: 'Seguro de vida',
    },
    nz_tax_agent: {
      title: 'Asesor fiscal',
      allowed: 'Honorarios por preparar tu declaración\nIntereses que pagaste a Inland Revenue',
      not_allowed: 'Sanciones',
    },
    nz_investment_costs: {
      title: 'Gastos de inversión',
      allowed:
        'Intereses de préstamos para comprar acciones\nComisiones sobre intereses o dividendos',
      not_allowed: 'Comisiones bancarias e intereses hipotecarios',
    },
    nz_imputation: {
      title: 'Créditos por imputación',
      allowed:
        'Créditos por dividendos de Nueva Zelanda, también en tus otros ingresos\nNunca se cobran: lo que sobra pasa al año siguiente',
      not_allowed: 'Dividendos del extranjero',
    },
    jp_disaster: {
      title: 'Limpieza tras un siniestro',
      allowed:
        'Retirada de escombros y reparaciones tras una tormenta, terremoto o nevada, en el plazo de un año',
      not_allowed: 'Lo que pagó el seguro',
    },
    th_gpf: {
      title: 'Fondo público de pensiones (GPF)',
      allowed: 'Tus aportaciones como funcionario (กบข.)',
      not_allowed: 'Aportaciones del Gobierno',
    },
    th_spouse_life: {
      title: 'Seguro de vida de tu cónyuge',
      allowed:
        'Póliza de diez años o más para tu cónyuge sin ingresos si estuvisteis casados todo el año',
      not_allowed: 'Si tu cónyuge tiene ingresos, le corresponde solicitar la desgravación',
    },
    de_spouse_work: {
      title: 'Gastos de trabajo de tu cónyuge',
      allowed:
        'Trayectos al trabajo, días de teletrabajo, equipo y cursos de la otra persona incluida en tu declaración',
      not_allowed: 'Tus propios gastos, que tienen sus propias filas',
    },
    de_riester: {
      title: 'Contrato Riester',
      allowed:
        'Tus aportaciones sin las ayudas estatales\nUn contrato anterior a 2027: los más nuevos tienen otros límites, que aquí no se calculan',
      not_allowed: 'Contrato sin certificado\nPensión básica (Rürup)',
    },
    pl_internet_last: {
      title: 'Internet, segundo año',
      allowed: 'Internet fijo o móvil con factura si lo dedujiste por primera vez en 2026',
      not_allowed:
        'Primera solicitud, porque ya terminó la desgravación\nEl rúter y la instalación',
    },
    fr_spouse_costs: {
      title: 'Gastos de trabajo de tu cónyuge',
      allowed:
        'Trayectos al trabajo según la escala oficial\nComidas fuera de casa, ropa de trabajo y cursos',
      not_allowed: 'Más de 40 km por trayecto sin justificación\nLo que reembolsó el empleador',
    },
    mx_subsidy: {
      title: 'Subsidio para el empleo causado',
      allowed: 'Meses en que tus recibos de nómina muestran el subsidio por salario bajo',
      not_allowed: 'Meses con salario más alto',
    },
    mx_business_income: {
      title: 'Ingresos del negocio',
      allowed: 'Honorarios y ventas con CFDI',
      not_allowed: 'Ingresos del RESICO, que tiene su propia declaración',
    },
    ph_donations_full: {
      title: 'Donaciones que cuentan al 100 %',
      allowed: 'Proyectos prioritarios del Gobierno\nONG acreditadas cuyo certificado lo indique',
      not_allowed: 'Otras donaciones a entidades benéficas acreditadas',
    },
    es_disabled_family: {
      title: 'Discapacidad en la familia',
      allowed:
        'Por cada hijo o progenitor con certificado de discapacidad, mientras trabajes o cobres una prestación\nLa mitad cada uno por los hijos que deduzcan ambos progenitores\nCobras la deducción aunque no tengas que pagar impuestos',
    },
    us_scholarship: {
      title: 'Donaciones para becas escolares',
      allowed: 'Donaciones de dinero a una entidad de becas de la lista de tu estado',
      not_allowed:
        'Donaciones en un estado que no participe\nLa misma aportación deducida como donación\nLo que ya devuelve un crédito fiscal del estado',
    },
    id_borne: {
      title: 'Impuesto que paga el Estado',
      allowed:
        'Salarios de hasta 10 millones de Rp al mes en los sectores incluidos\nTu empleador lo suma a tu salario',
    },
    kr_insurance_disabled: {
      title: 'Seguro por discapacidad',
      allowed: 'Póliza exclusiva para personas con discapacidad, para ti o una persona a tu cargo',
      not_allowed: 'La misma prima ya incluida arriba',
    },
    kr_religious: {
      title: 'Donaciones religiosas',
      allowed: 'Iglesias, templos y otras entidades religiosas',
      not_allowed: 'Ofrendas sin recibo',
    },
    se_rental_income: {
      title: 'Alquiler',
      allowed:
        'Alquiler de tu casa o vivienda de vacaciones. Quedan exentas 40.000 kr y una quinta parte del alquiler',
      not_allowed: 'Piso de cooperativa, donde cuenta la cuota mensual en lugar de la quinta parte',
    },
    ie_widowed_parent: {
      title: 'Crédito por viudedad con hijos',
      allowed:
        'Progenitor con un hijo en casa durante los cinco años siguientes al fallecimiento de su cónyuge',
    },
    it_pay_bonus: {
      title: 'Complementos para salarios bajos',
      allowed:
        'Empleados que no recibieron estos bonus en su nómina\nSe cobra aunque no tengas que pagar impuestos',
    },
    de_alimony: {
      title: 'Pensión a un excónyuge',
      allowed:
        'Manutención, con su consentimiento en el Anlage U\nSu seguro médico básico se suma, y aquí no se cuenta',
      not_allowed: 'Manutención de los hijos',
    },
    it_alimony: {
      title: 'Pensión a un excónyuge',
      allowed: 'Pagos periódicos fijados por un juez',
      not_allowed: 'Manutención de los hijos\nUn pago único',
    },
    it_disabled_care: {
      title: 'Cuidados por discapacidad',
      allowed:
        'Enfermeros, terapeutas, cuidadores, médicos de familia y medicamentos, para ti o para familiares cercanos',
      not_allowed: 'Especialistas y cirugía: son gastos médicos',
    },
    it_music: {
      title: 'Música para los hijos',
      allowed: 'Conservatorios, coros, bandas y escuelas de música registradas, de 5 a 18 años',
      not_allowed: 'Clases particulares\nIngresos superiores a 36.000 €',
    },
    it_agent: {
      title: 'Agencia inmobiliaria',
      allowed: 'La comisión por la compra de tu vivienda habitual',
      not_allowed: 'Una vivienda que alquilas a otros o una segunda vivienda',
    },
    it_funeral: {
      title: 'Funeral',
      allowed: 'El funeral de cualquier persona, hasta el límite por cada uno',
      not_allowed: 'Una sepultura comprada por adelantado',
    },
    it_aids: {
      title: 'Ayudas técnicas por discapacidad',
      allowed: 'Sillas de ruedas, elevadores, y teléfonos u ordenadores de apoyo',
      not_allowed: 'Obras que también declares como reforma',
    },
    ca_caregiver: {
      title: 'Importe por cuidador',
      allowed: 'Un hijo con discapacidad o un familiar adulto que depende de ti',
    },
    any_business_income: {
      title: 'Ingresos del negocio',
      allowed:
        'Pagos de clientes, ventas y comisiones\nTodo lo que ingresó tu negocio durante el año',
      not_allowed: 'Tu salario\nPréstamos y dinero propio que aportaste',
    },
    br_business_expense: {
      title: 'Gastos del negocio',
      allowed: 'Alquiler, electricidad, teléfono, material y personal para tu trabajo',
      not_allowed:
        'Combustible, transporte y aparcamiento, salvo que seas representante comercial\nEquipos y leasing\nGastos personales',
    },
    fr_rental_expense: {
      title: 'Gastos del alquiler',
      allowed:
        'Reparaciones, mejoras de una vivienda, seguros, impuesto sobre la propiedad y comisiones de agencia\nIntereses del préstamo, hasta donde los cubra el alquiler',
      not_allowed:
        'Intereses del préstamo por encima del alquiler: quedan para alquileres posteriores\nConstrucción o ampliación\nAmortización del capital del préstamo',
    },
    br_rental_expense: {
      title: 'Gastos del alquiler',
      allowed:
        'Impuesto sobre la propiedad (IPTU) y gastos de comunidad que pagaste\nComisiones de agencia, de plataforma y de cobro',
      not_allowed: 'Reparaciones, seguros y mejoras\nIntereses y pagos del préstamo',
    },
    tr_business_income: {
      title: 'Ingresos del negocio',
      allowed:
        'Pagos de clientes, ventas y comisiones\nTodo lo que ingresó tu negocio durante el año',
      not_allowed:
        'Tu salario\nBeneficio del método simplificado (basit usul)\nIngresos por contenidos o aplicaciones cobrados en la cuenta bancaria que retiene el 15 %',
    },
    tr_rental_expense: {
      title: 'Gastos del alquiler',
      allowed:
        'Reparaciones, seguros, impuesto sobre la propiedad y comisiones de agencia\nEl 5 % de lo que te costó una sola vivienda alquilada a terceros, durante cinco años, y el alquiler de la vivienda en la que vives, hasta lo que cobras de alquiler',
      not_allowed: 'Intereses del préstamo\nMejoras',
    },
    any_business_expense: {
      title: 'Gastos del negocio',
      allowed:
        'Gastos exclusivos del negocio\nSoftware, suministros, publicidad y desplazamientos para visitar a clientes',
      not_allowed: 'Gastos personales\nMultas',
    },
    no_rental_income: {
      title: 'Alquiler',
      allowed:
        'Alquiler de un inmueble en el que no vives\nAlquileres de menos de 30 días de tu vivienda o casa de vacaciones: introduce el 85 % de lo que supere 15.000 kr, sin gastos',
      not_allowed:
        'Parte de tu vivienda alquilada por más tiempo, si usas al menos la mitad: está exenta',
    },
    any_rental_income: {
      title: 'Ingresos por alquiler',
      allowed: 'Alquiler cobrado durante el año',
      not_allowed: 'Fianzas reembolsables\nDinero de la venta del inmueble',
    },
    vn_rental_income: {
      title: 'Ingresos por alquiler',
      allowed: 'Alquiler cobrado durante el año',
      not_allowed: 'Estancias cortas: cuentan como negocio\nFianzas reembolsables',
    },
    cn_rental_income: {
      title: 'Ingresos por alquiler',
      allowed: 'Alquiler cobrado durante el año, menos los impuestos que pagaste por él',
      not_allowed: 'Fianzas reembolsables\nDinero de la venta del inmueble',
    },
    cn_repairs: {
      title: 'Reparaciones de lo que alquilas',
      allowed: 'Reparaciones con factura, hasta 800 ¥ al mes',
      not_allowed: 'Mejoras y muebles',
    },
    ie_rental_expense: {
      title: 'Gastos del alquiler',
      allowed: 'Reparaciones, seguros, comisiones de agencia y del RTB, e intereses del préstamo',
      not_allowed: 'Local Property Tax\nAmortización del capital del préstamo\nMejoras',
    },
    any_rental_expense: {
      title: 'Gastos del alquiler',
      allowed: 'Reparaciones, seguros, impuesto sobre la propiedad y comisiones de agencia',
      not_allowed: 'Pagos del préstamo, salvo los intereses cuando se admitan\nMejoras',
    },
  },
};

export default es;
