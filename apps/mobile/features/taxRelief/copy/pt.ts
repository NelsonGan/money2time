const pt = {
  countries: {
    MY: 'Malásia',
    SG: 'Singapura',
    ID: 'Indonésia',
    PH: 'Filipinas',
    TH: 'Tailândia',
    VN: 'Vietnã',
    BN: 'Brunei',
    IN: 'Índia',
    HK: 'Hong Kong',
    TW: 'Taiwan',
    CN: 'China',
    JP: 'Japão',
    KR: 'Coreia do Sul',
    AU: 'Austrália',
    NZ: 'Nova Zelândia',
    GB: 'Reino Unido',
    IE: 'Irlanda',
    US: 'Estados Unidos',
    CA: 'Canadá',
    DE: 'Alemanha',
    FR: 'França',
    NL: 'Países Baixos',
    ES: 'Espanha',
    IT: 'Itália',
    PT: 'Portugal',
    PL: 'Polônia',
    SE: 'Suécia',
    NO: 'Noruega',
    DK: 'Dinamarca',
    TR: 'Turquia',
    UA: 'Ucrânia',
    AE: 'Emirados Árabes Unidos',
    SA: 'Arábia Saudita',
    BR: 'Brasil',
    MX: 'México',
  },
  year_hint: 'Renda de {{start}} a {{end}}',
  estimated: 'Estimativa',
  apart: 'Tributado à parte',
  nothing_title: 'Não há imposto de renda da pessoa física em {{country}}',
  nothing_body: 'Não há nada a deduzir ou declarar.',
  non_resident:
    'Não residentes seguem outras regras e, em geral, não têm direito a essas deduções. Por isso, não há nada para acompanhar.',
  withheld: 'Imposto retido ({{withheld}})',
  paid_yourself: 'Imposto pago por você',
  bank_tax: 'Imposto retido pelo banco ou pago por você',
  income_hint:
    'Confira em {{document}}. “{{salary}}” é sua remuneração e “{{withheld}}” é o imposto retido sobre ela.',
  prefilled:
    'Preenchido com {{count}} lançamentos de salário de {{year}}. Substitua pelo valor de “{{salary}}” em {{document}}, sua remuneração antes dos impostos.',
  add_paid: 'Adicione o imposto retido do seu salário para ver sua restituição.',
  statement_hint: 'Não precisa de recibo. Use {{document}} ou seu extrato anual.',
  other_income:
    'Juros, dividendos, royalties e qualquer outra renda que você declara junto com o salário.',
  other_income_apart:
    'Royalties, renda do exterior e tudo o que é tributado junto com o salário. Deixe de fora juros e dividendos, que são tributados à parte.',
  deductions: 'Deduções',
  credits: 'Créditos de imposto',
  gives_income: '{{amount}} a menos na sua renda tributável',
  gives_tax: '{{amount}} a menos no seu imposto',
  amount_placeholder: 'Ex.: extrato anual',
  disclaimer:
    'Apenas estimativas, com base nas regras publicadas por {{authority}}. As Deduções fiscais não fazem a declaração por você nem substituem a orientação profissional.',
  summary_other: 'Negócio e aluguel',
  summary_footer: 'Estimativa do Money2Time. Confira com {{document}} e seus extratos anuais.',
  hk_provisional: 'Imposto provisório já pago',
  hk_other_income:
    'Aposentadoria, pensão e outras rendas tributadas como o salário. Deixe de fora juros, dividendos e ganhos com ações, que são isentos.',
  tw_other_income:
    'A parte tributada de uma pensão e outros rendimentos da sua declaração, também os do seu cônjuge. Dos honorários por textos e palestras, contam 70% do que ultrapassar NT$ 180.000. Juros e dividendos têm linhas próprias.',
  de_other_income:
    'Parcela tributável da aposentadoria ou pensão (Besteuerungsanteil) menos € 102, royalties e renda do exterior. Deixe de fora juros e dividendos, tributados à parte.',
  kr_other_income:
    'Aposentadoria ou pensão pública após a dedução específica (연금소득공제), royalties e outras rendas tributadas junto com o salário. Deixe de fora juros e dividendos, tributados à parte.',
  th_other_income:
    'Royalties, renda do exterior e tudo o que é tributado junto com o salário. Informe a aposentadoria ou pensão como salário. Deixe de fora juros e dividendos, tributados à parte.',
  pensions_income:
    'Aposentadorias, pensões, renda do exterior e tudo o que é tributado junto com o salário. Deixe de fora juros e dividendos, tributados à parte.',
  pt_other_income: 'Pensões. Deixe de fora juros e dividendos: são tributados autonomamente.',
  pension_free_income:
    'Renda do exterior e tudo o que é tributado junto com o salário. Deixe de fora a aposentadoria pública, que é isenta, e os juros e dividendos, tributados à parte.',
  tr_other_income:
    'Renda do exterior e o que mais é tributado junto com o salário, e metade dos seus dividendos quando essa metade passa de um limite anual (₺ 400.000 em 2026). Deixe de fora a aposentadoria pública, que não é tributada, e os juros, tributados à parte.',
  ua_income_abroad:
    'Rendimentos do estrangeiro e qualquer outro tributado com o seu salário, que tem de declarar até 30 de abril. Deixe de fora a pensão do Estado, que não é tributada, e juros e dividendos, tributados à parte.',
  payment_dates: 'Se você paga o imposto em parcelas',
  other_dates: 'Outras datas',
  vn_rent_return: 'Declaração de aluguel (01/BĐS)',
  vn_employer: 'Seu empregador faz o ajuste por você',
  vn_business_return: 'Declaração do negócio (02/CNKD-TNCN-QTT)',
  cn_business_return: 'Declaração de um negócio (经营所得 B表)',
  gb_register: 'Avise o HMRC se você não declarou no ano passado',
  instalment: 'Parcela {{n}} de {{count}}',
  interim: 'Antecipação do imposto',
  th_half_year: 'Declaração semestral (ภ.ง.ด.94)',
  gb_other_income:
    'Aposentadorias, pensões, benefícios e outras rendas tributáveis da declaração. Juros e dividendos têm linhas próprias. Deixe de fora as ISAs.',
  ie_other_income:
    'Renda do exterior e outras rendas da declaração. Informe a aposentadoria do emprego como salário. Há uma pergunta específica para a aposentadoria pública. Deixe de fora os juros de depósitos, pois o DIRT sobre eles é definitivo.',
  us_other_income:
    'Aposentadorias, pensões, parcela tributável da Social Security, seguro-desemprego e outras rendas da declaração. Juros e dividendos têm linhas próprias.',
  us_estimated: 'Imposto pago por estimativa',
  au_other_income:
    'Juros, dividendos com seus franking credits, aposentadorias, pensões e benefícios tributáveis e a parcela tributável dos ganhos de capital.',
  ca_other_income:
    'Juros, aposentadorias, pensões, metade dos ganhos de capital e dividendos pelo valor tributável dos informes.',
  fr_other_income:
    'Aposentadorias, pensões e pensão alimentícia recebida. A dedução de 10% sobre aposentadorias e pensões é automática. Deixe de fora juros e dividendos, que são tributados à parte.',
  nl_other_income:
    'Pensões do Estado e outras, subsídios e pensão de alimentos do parceiro que recebeu; a contribuição de saúde sobre a pensão de alimentos não conta aqui. Deixe de fora poupança e investimentos: são tributados à parte, no box 3.',
  es_other_income:
    'Outras rendas sujeitas à tabela geral, incluindo o aluguel presumido de um segundo imóvel. Informe aposentadoria, pensão ou seguro-desemprego como salário. Juros e dividendos têm uma linha própria.',
  id_other_income:
    'Royalties, aluguel de veículos, renda do exterior e outras rendas da declaração. Deixe de fora os rendimentos com tributação definitiva, como juros bancários e dividendos.',
  ph_other_income:
    'Outras rendas da declaração. Deixe de fora juros bancários e dividendos, que têm tributação definitiva.',
  se_other_income:
    'Aposentadorias, pensões e outros rendimentos do trabalho da declaração. Há uma pergunta específica para o auxílio-doença e o benefício parental e uma linha para juros e dividendos.',
  no_other_income:
    'Aposentadorias ou pensões da Nav ou de um empregador. Auxílio por invalidez e AAP entram no salário. Juros e dividendos têm linhas próprias. O imposto sobre o patrimônio não é calculado aqui.',
  dk_other_income:
    'Aposentadorias, pensões, benefícios, SU e outras rendas sem incidência de AM-bidrag. Juros, dividendos e ganhos têm linhas próprias.',
  br_other_income:
    'Aposentadorias, pensões e outros rendimentos tributáveis. Deixe de fora o 13º salário, a participação nos lucros ou resultados e os dividendos, tributados à parte. Se os rendimentos anuais, incluindo dividendos, passarem de R$ 600.000, pode haver imposto mínimo a pagar. Esse cálculo não é feito aqui.',
  mx_other_income:
    'Juros reais do informe anual do banco e outras rendas da declaração. Aposentadorias e pensões só contam na parcela acima de 15 UMA por dia, cerca de $ 53.500 por mês. Dividendos têm uma linha própria.',
  in_other_income:
    'Juros, dividendos e uma pensão familiar menos um terço, até ₹ 25.000 (₹ 15.000 no regime antigo). A aposentadoria paga pelo empregador entra no salário. Deixe de fora ganhos de capital, loteria e criptomoedas.',
  cn_other_income:
    'Parcela tributável da remuneração de autores (56%) e dos royalties (80%). Se você escolheu apenas “Aluguel”, escolha também “Negócio ou freelancer” com “Remuneração por serviços”: só assim suas deduções contam. Deixe de fora juros e dividendos, tributados na fonte.',
  nz_other_income:
    'NZ Super, juros, dividendos com seus imputation credits e remuneração por serviços prestados como autônomo. Deixe de fora os rendimentos do PIE e do KiwiSaver, tributados à parte.',
  jp_other_income:
    'Aposentadorias e pensões públicas após a dedução específica (公的年金等控除), menos mais ¥ 100.000 se você também tem salário, royalties e outras rendas tributadas junto com o salário. Deixe de fora juros e dividendos, tributados à parte.',
  section: {
    donations: 'Doações',
  },
  section_note: {
    donations: 'Guarde o recibo oficial de cada doação.',
  },
  rules: {
    off_income: 'Você deduz o valor da renda antes do cálculo do imposto.',
    part_off_income: 'Você deduz {{percent}} do valor da renda antes do cálculo do imposto.',
    scale_off_income:
      'Você deduz o valor da renda antes do cálculo do imposto, conforme a tabela oficial.',
    off_tax: 'O valor é abatido diretamente do imposto.',
    no_cash: 'Só conta se for pago com cartão ou transferência.',
    part_off_tax: 'Você abate {{percent}} do valor do imposto a pagar.',
    scale_off_tax: 'O valor é abatido do imposto conforme a tabela oficial.',
    per_day: '{{amount}} por dia.',
    per_hour: '{{amount}} por hora.',
    per_km: '{{amount}} por quilômetro.',
    per_mile: '{{amount}} por milha.',
    refundable: 'Você recebe mesmo se não tiver imposto a pagar.',
    above: 'Só conta a parte acima de {{amount}}.',
    above_share: 'Só conta a parte acima de {{percent}} da sua renda.',
    above_lower:
      'Só conta o que passar de {{amount}} ou de {{percent}} da sua renda, o que for menor.',
    above_formula: 'Só conta a parte acima de um valor que varia conforme a sua renda.',
    up_to_share: 'Até {{percent}} da sua renda.',
    follows_income: 'O limite varia conforme a sua renda.',
    shares: 'Divide o mesmo limite com {{name}}.',
    each_child: 'Cada filho tem seu próprio limite. Deixe de fora o que passar dele.',
    each_person: 'Cada pessoa tem seu próprio limite. Deixe de fora o que passar dele.',
    beats:
      'Você economiza quando a soma desses gastos ultrapassa a dedução automática de {{amount}}.',
    estimated: 'A estimativa usa seu salário até você informar o valor real.',
    both: 'Some o seu valor e o do seu cônjuge.',
    group: 'Estas deduções dividem um limite de {{cap}}.',
    on_return: 'Na declaração: {{name}}',
    cn_repairs: 'O valor é descontado do aluguel antes do cálculo do imposto.',
    gb_pension:
      'A instituição pede o abatimento pela alíquota básica e o acrescenta ao seu plano. Aqui você recupera o que pagou acima dessa alíquota.',
    gb_gift_aid:
      'A entidade pede o abatimento pela alíquota básica e o acrescenta à doação. Aqui você recupera o que pagou acima dessa alíquota.',
    ca_credit: 'O abatimento no imposto usa as menores alíquotas federal e provincial.',
    fr_real_costs: 'Substitui a dedução de 10% do salário se o valor for maior.',
    pt_union: 'Você deduz o dobro do valor dos seus rendimentos.',
    pt_self_social:
      'Você deduz dos rendimentos da atividade a parcela que ultrapassar 10% da receita.',
    se_on_invoice:
      'O desconto já veio na fatura e não muda sua restituição. O limite anual continua valendo.',
    dk_local:
      'Reduz a base de cálculo dos impostos municipal e religioso. A economia é de cerca de um quarto do valor.',
    dk_interest:
      'Reduz a base de cálculo dos impostos municipal e religioso e dá um pequeno crédito adicional até um limite anual.',
    ph_payroll: 'Seu empregador já deixou este valor fora do salário tributável.',
    br_full_tax:
      'O valor é abatido do imposto na opção por deduções legais, quando a soma das deduções supera o desconto simplificado de 20%.',
    br_full:
      'Conta na opção por deduções legais, quando a soma das deduções supera o desconto simplificado de 20%.',
    in_old: 'Só conta no regime antigo. O cálculo usa o regime mais vantajoso dos dois.',
    in_rent:
      'Só conta no regime antigo, até um limite, sobre a parte do aluguel que ultrapassa 10% do salário.',
    de_riester:
      'Você deduz o valor da renda se a economia superar os subsídios do governo. Nesse caso, os subsídios são descontados de volta.',
  },
  extras: {
    surcharge: 'Adicional de imposto',
    local: 'Imposto de renda local',
    church: 'Imposto religioso',
    social: 'Contribuições sociais',
    hk_property: 'Imposto predial',
    hk_profits: 'Imposto sobre lucros',
    business_tax: 'Imposto sobre o negócio',
    rental_tax: 'Imposto sobre aluguéis',
    jp_surtax: 'Adicional para reconstrução',
    tw_dividends: 'Imposto de 28% sobre dividendos',
    gb_class4: 'Class 4 National Insurance',
    gb_child_benefit: 'Cobrança sobre o Child Benefit',
    gb_gift_aid: 'Imposto a cobrir pelo Gift Aid',
    ie_usc: 'Universal Social Charge',
    ie_prsi: 'PRSI',
    us_self_employment: 'Imposto sobre trabalho autônomo',
    us_medicare: 'Adicional do Medicare e imposto sobre investimentos',
    au_medicare: 'Medicare levy',
    au_surcharge: 'Medicare levy surcharge',
    au_study_loan: 'Pagamento do financiamento estudantil',
    ca_provincial: 'Imposto provincial',
    ca_health_premium: 'Ontario Health Premium',
    ca_cpp: 'CPP sobre a renda do negócio',
    de_child_benefit: 'Compensação do benefício por filho',
    de_trade_tax: 'Imposto comercial',
    fr_high_income: 'Contribuição sobre altas rendas',
    nl_adjustment: 'Limite das deduções na maior alíquota',
    nl_health: 'Contribuição ao seguro-saúde (Zvw)',
    it_region: 'Adicional regional',
    it_town: 'Adicional municipal',
    pl_solidarity: 'Contribuição de solidariedade',
    se_pension_fee: 'Contribuição previdenciária geral',
    se_fees: 'Taxas funerária, religiosa e de serviço público',
    se_house_fee: 'Taxa sobre imóveis',
    se_pension_tax: 'Imposto salarial sobre a poupança para aposentadoria',
    se_capital: 'Imposto sobre capital',
    no_bracket: 'Imposto por faixa de renda',
    no_insurance: 'Seguro nacional',
    dk_am: 'AM-bidrag',
    dk_shares: 'Imposto sobre dividendos e ganhos',
    ua_levy: 'Contribuição militar',
    ua_other_income: 'Imposto sobre outras rendas',
    in_cess: 'Adicional para saúde e educação',
    cn_bonus: 'Imposto sobre o bônus de fim de ano',
    nz_acc: 'ACC earners’ levy',
    jp_surtax_defence: 'Adicional para reconstrução e defesa',
    de_riester: 'Devolução dos subsídios Riester',
    se_invoices: 'Créditos RUT, ROT e verdes a devolver',
    ca_oas: 'Old Age Security a devolver',
  },
  filing: {
    form: '{{form}}',
    sign_in: 'Acesse {{portal}} com {{login}}.',
    open: 'Abra {{form}} de {{year}}.',
    check_pay: 'Confira o salário e o imposto já preenchidos com os valores de {{document}}.',
    add_income:
      'Adicione a renda do negócio, de aluguel ou de outras fontes e as despesas correspondentes.',
    claims: 'Informe cada dedução e crédito do resumo da declaração abaixo.',
    submit: 'Compare o resultado com a estimativa daqui e envie até {{date}}.',
    pay: 'Pague o saldo até {{date}}. Se houver restituição, ela vai para sua conta bancária.',
    pay_bill: 'Aguarde a cobrança do imposto e pague até a data indicada.',
    refund: 'O reembolso vai para a sua conta bancária.',
    keep: 'Salve a confirmação e marque a declaração como enviada.',
    kr_data:
      'A partir de 15 de janeiro, abra os dados do ajuste anual (연말정산 간소화) no Hometax.',
    kr_add: 'Adicione os recibos que faltarem, como os de óculos, aluguel ou doações.',
    kr_employer:
      'Entregue os dados e o formulário de deduções ao empregador até a data que ele definir.',
    kr_result: 'A restituição ou o desconto do saldo a pagar vem no salário de fevereiro.',
    kr_missed: 'Esqueceu algo? Peça a dedução na declaração de maio ou em até cinco anos.',
    us_open: 'Abra o IRS Free File ou seu programa de declaração e inicie {{form}} de {{year}}.',
    us_state: 'A maioria dos estados tem declaração própria. Envie também a estadual.',
    ca_open:
      'Inicie {{form}} de {{year}} no programa {{portal}} e deixe que ele importe os informes de {{login}}.',
    ca_quebec: 'Envie também a declaração de Quebec (TP-1) à Revenu Québec até a mesma data.',
    it_payroll:
      'A partir de julho, seu empregador acrescenta a restituição ao salário ou desconta o saldo a pagar.',
    pt_invoices: 'Confira suas faturas no e-Fatura até o fim de fevereiro.',
    ph_substituted:
      'Você teve um só empregador o ano todo, com o imposto correto retido e sem outras rendas? Se o mesmo vale para seu cônjuge, o documento {{document}} do empregador já serve de declaração. Não precisa enviar mais nada.',
    ph_open: 'Abra {{form}} no pacote {{portal}} e preencha o campo {{login}}.',
    br_parts:
      'Mais de R$ 100 a pagar? Pode ser pago em até 8 quotas mensais, com juros a partir da segunda.',
    ph_half: 'Mais de ₱ 2.000 a pagar? Você pode deixar metade para 15 de outubro.',
    gb_no_return:
      'Só com salário, talvez você não precise declarar: peça online a dedução das despesas do trabalho e do benefício da previdência, até quatro anos atrás.',
    gb_digital:
      'Com mais de {{limit}} por ano de negócio e de aluguéis antes das despesas, use um software para o Making Tax Digital: as atualizações vencem em 7 de agosto, 7 de novembro, 7 de fevereiro e 7 de maio.',
    nz_acc:
      'A ACC cobra por conta própria as contribuições sobre o seu negócio: elas não entram aqui.',
    id_rent:
      'Os 10% sobre o aluguel vencem no dia 15 do mês seguinte ao recebimento, a menos que a empresa locatária os tenha retido.',
    vn_vat:
      'Acima de ₫ 1 bilhão por ano, um negócio ou aluguel também deve IVA, que não entra aqui.',
    cn_rent_monthly:
      'O aluguel não faz parte desta declaração: declare-o em até 15 dias após cada mês.',
    tr_payroll:
      'Entregue ao empregador os recibos de seguro, os comprovantes das contribuições sindicais e o laudo de deficiência. Eles contam na folha de pagamento mês a mês.',
    tr_no_return:
      'Com um só empregador e sem renda de aluguel ou negócio, você não precisa declarar. O imposto retido na folha é definitivo.',
    ua_single_quarterly:
      'A declaração do imposto único (Декларація платника єдиного податку) é separada: entregue-a em até 40 dias após cada trimestre, a última até {{single}}.',
    ua_single_yearly:
      'A declaração do imposto único (Декларація платника єдиного податку) é separada: entregue-a uma vez por ano, até {{single}}.',
    nz_automatic:
      'A Inland Revenue calcula seu imposto automaticamente a partir do fim de maio. Confira o resultado em {{portal}}.',
    nz_other_costs:
      'Acrescente a esse cálculo o seguro de proteção de renda, os honorários do contador ou as despesas com investimentos.',
    nz_separate:
      'Peça os créditos de doações e cuidados infantis separadamente em {{portal}}. O pagamento é feito à parte e pode cobrir até quatro anos anteriores.',
  },
  checklist: {
    document: '{{document}} de {{year}} de cada empregador.',
    statements: 'Extratos anuais de seguros, previdência e empréstimos.',
    receipts: 'Recibos e notas fiscais das despesas que você deduz.',
    business: 'Receitas e despesas do negócio com as respectivas notas fiscais.',
    rental: 'Aluguéis recebidos e recibos das despesas com o imóvel.',
    investments: 'Informes anuais de juros e dividendos.',
    keep: 'Guarde recibos e registros por {{years}} anos.',
  },
  questions: {
    resident: {
      title: 'Você morou lá na maior parte de {{year}}?',
      info: 'Em geral, morar lá por pelo menos metade do ano já faz de você residente fiscal.',
    },
    marital: {
      title: 'Estado civil',
    },
    disabled: {
      title: 'Você tem alguma deficiência reconhecida oficialmente?',
    },
    incomeTypes: {
      title: 'Como você ganha renda?',
    },
    children: {
      title: 'Filhos que você sustenta',
    },
    hk_spouse: {
      title: 'Seu cônjuge',
      info: 'A dedução por casamento vale se seu cônjuge não recebe salário ou se a tributação é conjunta. A opção conjunta nunca sai mais cara. O IRD faz duas cobranças se isso custar menos.',
      options: {
        none: 'Sem salário',
        separate: 'Tributação separada',
        joint: 'Tributação conjunta',
      },
    },
    hk_home: {
      title: 'Sua moradia',
      info: 'O aluguel com contrato selado conta se nenhum dos dois tiver imóvel residencial em Hong Kong.',
      options: {
        rent: 'Moro de aluguel',
        loan: 'Pago financiamento imobiliário',
        neither: 'Nenhum dos dois',
      },
    },
    hk_sole_carer: {
      title: 'Você cuida dos filhos principalmente por conta própria?',
      info: 'Não vale se, em algum momento do ano, você e seu cônjuge estavam casados e moravam juntos.',
    },
    hk_home_with_child: {
      title: 'Mora com você algum filho nascido a partir de 25 de outubro de 2023?',
      info: 'Por pelo menos seis meses no ano. Isso aumenta o limite do aluguel ou dos juros do financiamento imobiliário.',
    },
    hk_dependants: {
      title: 'Familiares que você sustenta',
      info: 'Pais e avós seus ou do seu cônjuge que moram em Hong Kong e que ninguém mais declara como dependentes. Se não moram com você, é preciso ter contribuído com pelo menos HK$ 12.000 no ano para o sustento deles.',
    },
    hk_insurance: {
      title: 'Seguro-saúde voluntário (VHIS)',
      info: 'Você, seu cônjuge, filhos, pais, avós e irmãos em um plano certificado em seu nome ou no do seu cônjuge.',
    },
    vn_region: {
      title: 'Região do salário mínimo do seu local de trabalho',
      info: 'Define a parcela do salário sobre a qual incide o seguro-desemprego. A maioria das grandes cidades fica na região I.',
    },
    vn_dependants: {
      title: 'Seus dependentes',
      info: 'Filhos menores de 18 anos ou que estudam e têm baixa renda. Cônjuge ou pais de baixa renda acima da idade de trabalhar ou sem condições de trabalhar. Após o cadastro, cada dependente conta para um único contribuinte.',
    },
    kr_spouse: {
      title: 'Seu cônjuge tem pouca ou nenhuma renda?',
      info: 'Renda anual de até ₩ 1 milhão ou salário anual de até ₩ 5 milhões. A partir de 2027, os limites são ₩ 3 milhões e ₩ 7,5 milhões.',
    },
    kr_newly_wed: {
      title: 'Você registrou seu casamento em {{year}}?',
    },
    kr_woman: {
      title: 'Você é mulher e é casada ou chefe de família com dependentes?',
      info: 'Dá uma pequena dedução extra se sua renda for de até ₩ 30 milhões.',
    },
    kr_expense_rate: {
      title: 'Percentual simplificado de despesas da sua atividade',
      info: 'O 단순경비율 que o Hometax mostra para o seu código; 64,1% para outros serviços pessoais. Vale para receita abaixo de ₩ 36 milhões no ano passado, ou de ₩ 75 milhões no primeiro ano: caso contrário, informe 0 e some suas despesas reais. Sem salário, as doações a entidades são uma dessas despesas.',
    },
    kr_small_firm: {
      title: 'Redução de imposto para quem trabalha em pequena empresa',
      info: 'Só vale se você pediu pelo empregador. Jovens de 15 a 34 anos na contratação. Os demais devem ter 60 anos ou mais, ter deficiência ou ter voltado ao trabalho após uma pausa na carreira. A partir de 2027, algumas regiões dão até 90% aos demais, o que não entra aqui.',
      options: {
        none: 'Nenhuma',
        youth: 'Jovens (90%)',
        other: 'Outros (70%)',
      },
    },
    kr_children: {
      title: 'Filhos que você sustenta',
      info: 'Até 20 anos e com baixa renda. Filhos com deficiência contam em qualquer idade.',
    },
    kr_dependants: {
      title: 'Outras pessoas que você sustenta',
      info: 'Familiares de baixa renda que ninguém mais declara como dependentes.',
    },
    kr_home: {
      title: 'Sua moradia',
      info: 'Aluguel, empréstimo para caução e poupança habitacional só contam se em 31 de dezembro ninguém da família tiver imóvel residencial.',
      options: {
        rent: 'Aluguel mensal',
        jeonse: 'Jeonse, com empréstimo',
        free: 'Sem imóvel, aluguel nem empréstimo',
        own: 'Imóvel próprio financiado',
        paid: 'Imóvel próprio sem financiamento',
      },
    },
    kr_mortgage_kind: {
      title: 'Seu financiamento imobiliário',
      options: {
        both: '15 anos ou mais, taxa fixa e amortização',
        one: '15 anos ou mais, uma das duas condições',
        neither: '15 anos ou mais, nenhuma das duas',
        short: '10 a 15 anos, taxa fixa ou amortização',
      },
    },
    th_spouse: {
      title: 'Seu cônjuge',
      info: 'Na declaração conjunta, as duas rendas entram na mesma tabela. Por isso, raramente sai mais barato quando ambos têm renda.',
      options: {
        none: 'Sem renda',
        separate: 'Declara separadamente',
        joint: 'Tem renda, declara comigo',
      },
    },
    th_senior: {
      title: 'Você tem 65 anos ou mais ou tem carteira de pessoa com deficiência?',
    },
    th_spouse_senior: {
      title: 'Seu cônjuge tem 65 anos ou mais, ou tem um cartão de deficiência?',
    },
    th_trade: {
      title: 'Qual é a atividade do seu negócio?',
      info: 'Na maioria das atividades, você pode deduzir um percentual fixo de despesas sem recibos. As despesas reais contam se forem maiores, mas não para honorários de freelancer: deles você deduz metade, até ฿ 100.000 no total com o salário.',
      options: {
        shop: 'Comércio, alimentação ou transporte',
        freelance: 'Honorários de freelancer ou comissões',
        profession: 'Advocacia, engenharia ou contabilidade',
        medicine: 'Medicina ou belas-artes',
        other: 'Outra atividade',
      },
    },
    th_children: {
      title: 'Filhos que você sustenta',
      info: 'Menores de 20 anos ou de até 25 anos no ensino superior, com renda inferior a 30.000 baht. Para definir a ordem de nascimento, conte todos os filhos que já nasceram.',
    },
    th_dependants: {
      title: 'Outras pessoas que você sustenta',
      info: 'Pais com 60 anos ou mais e renda de até 30.000 baht, declarados por um único filho. Os sogros contam se seu cônjuge não tiver renda.',
    },
    jp_age: {
      title: 'Sua idade em 31 de dezembro',
    },
    jp_spouse_pay: {
      title: 'Salário anual do seu cônjuge',
      info: 'Antes dos impostos. Informe 0 se não houver salário. A dedução diminui acima de ¥ 1,69 milhão e acaba em ¥ 2,07 milhões.',
    },
    jp_spouse_70: {
      title: 'Seu cônjuge tem 70 anos ou mais?',
    },
    jp_blue: {
      title: 'Como você faz a contabilidade?',
      info: 'A declaração azul precisa de aprovação da receita até 15 de março do ano. Para aluguéis de menos de cerca de dez quartos ou cinco casas, escolha a escrituração simples. A partir de 2027, a escrituração simples não dá nada a um negócio que faturou mais de ¥ 10 milhões dois anos antes.',
      options: {
        white: 'Declaração branca',
        simple: 'Azul, escrituração simples',
        books: 'Azul, partidas dobradas',
        full: 'Azul, partidas dobradas e e-Tax',
        ebooks: 'Azul, livros digitais aprovados e e-Tax',
      },
    },
    jp_pension: {
      title: 'Sua situação previdenciária',
      info: 'Define quanto você pode contribuir para o iDeCo.',
      options: {
        employee: 'Empregado',
        companyPension: 'Empregado com previdência da empresa',
        civilServant: 'Servidor público',
        selfEmployed: 'Autônomo',
        spouse: 'Cônjuge dependente',
      },
    },
    jp_family: {
      title: 'Familiares que você sustenta, por idade',
      info: 'Parentes com renda de até ¥ 620.000 (salário de até ¥ 1,36 milhão) em 31 de dezembro. Não inclua seu cônjuge.',
    },
    jp_student_pay: {
      title: 'Salário de filho de 19 a 22 anos que ganha mais que isso',
      info: 'A dedução é integral até ¥ 1,59 milhão e menor até ¥ 1,97 milhão. Deixe 0 se não for o caso.',
    },
    jp_disability: {
      title: 'Pessoas com deficiência, incluindo você e sua família',
    },
    jp_widow: {
      title: 'Você é mulher e está sem companheiro(a) após ficar viúva ou se divorciar?',
      info: 'Em caso de divórcio, só vale se você sustenta alguém.',
    },
    jp_working_student: {
      title: 'Você estuda e trabalha?',
    },
    jp_home_loan: {
      title: 'Você recebe o crédito por financiamento imobiliário?',
      info: 'Para financiamento de dez anos ou mais do imóvel onde você mora, se você se mudou para ele nos últimos dez anos, ou 13 em alguns casos.',
      options: {
        none: 'Não',
        since2022: 'Mudei para o imóvel a partir de 2022',
        before2022: 'Mudei para o imóvel até 2021',
      },
    },
    jp_loan_limit: {
      title: 'Limite do financiamento do seu imóvel',
      info: 'Consulte seu certificado de crédito. Para quem se muda em 2026, o limite é de ¥ 45 milhões para imóvel novo certificado, ¥ 35 milhões para ZEH e ¥ 20 milhões para o padrão de eficiência energética. Famílias jovens têm limites maiores.',
    },
    tw_married: {
      title: 'Você é casado(a)?',
      info: 'O casal entrega uma única declaração. O cálculo combina as duas rendas da forma mais vantajosa.',
    },
    tw_cost_rate: {
      title: 'Percentual de despesas do trabalho autônomo',
      info: 'Sem escrituração, vale um percentual padrão de despesas de 20% para programadores e a maioria dos agentes, 26% para agentes de seguros, 30% para advogados, 35% para contadores e 45% para artistas. As despesas reais contam se forem maiores. Para um pequeno comércio, informe em outras rendas o lucro que o fisco definiu.',
    },
    tw_seniors: {
      title: 'Quantos de vocês têm 70 anos ou mais?',
      info: 'Você e seu cônjuge. Pais e avós são contados abaixo.',
    },
    tw_rents: {
      title: 'Você mora de aluguel?',
      info: 'A família não pode ter imóvel próprio, a não ser que você alugue em outro lugar por trabalho, estudo ou tratamento. O aluguel deixa de contar assim que alguma renda é tributada a 20%, ou os dividendos a 28%.',
    },
    tw_dependants: {
      title: 'Outras pessoas da família',
      info: 'Pais com 60 anos ou mais e irmãos menores de idade, que estudam ou que não podem trabalhar.',
    },
    gb_scotland: {
      title: 'Sua residência principal fica na Escócia?',
    },
    gb_marriage: {
      title: 'Marriage Allowance',
      info: 'Quem ganha menos e tem renda de até £ 12.570 pode transferir £ 1.260 da faixa de isenção para o cônjuge ou parceiro de união civil que paga a alíquota básica.',
      options: {
        none: 'Não uso',
        get: 'Recebo',
        give: 'Transfiro',
      },
    },
    gb_blind: {
      title: 'Você tem registro de deficiência visual grave?',
      info: 'Na Escócia e na Irlanda do Norte, escolha Sim se você não consegue fazer um trabalho que exija visão.',
    },
    gb_pensioner: {
      title: 'Em 6 de abril de {{year}}, você já tinha passado da idade da State Pension?',
    },
    gb_child_benefit: {
      title: 'Filhos pelos quais você recebe Child Benefit',
    },
    gb_higher_earner: {
      title: 'Você ganha mais que seu parceiro?',
      info: 'Acima de £ 60.000, quem ganha mais no casal devolve parte do Child Benefit. Se você mora só, escolha Sim.',
    },
    age: {
      title: 'Sua idade no fim de {{year}}',
    },
    ie_status: {
      title: 'Como sua renda é tributada?',
      info: 'Em geral, casais casados ou em união civil têm tributação conjunta sobre as duas rendas.',
      options: {
        single: 'Solteiro(a)',
        joint: 'Em conjunto com meu cônjuge',
        widowed: 'Viúvo(a)',
      },
    },
    ie_landlord: {
      title: 'Você recebe Rental Income Relief?',
      info: 'Para imóveis com locação registrada no RTB que você mantém alugados por quatro anos.',
    },
    ie_side_income: {
      title:
        'O que você ganha além do salário passa de € 5.000 depois das despesas, ou de € 30.000 antes?',
      info: 'Então você entrega o Form 11. Abaixo disso, a Revenue cobra o imposto por meio dos seus créditos.',
    },
    ie_spouse_welfare: {
      title: 'Pensão estatal do cônjuge ou outro benefício social tributado',
    },
    ie_spouse_card: {
      title: 'Seu cônjuge tem 70 anos ou mais, ou tem um medical card com cobertura integral?',
    },
    ie_medical_card: {
      title: 'Você tem um medical card com cobertura integral?',
      info: 'Ele reduz a USC se sua renda for de até € 60.000.',
    },
    ie_home_carer: {
      title: 'Um de vocês cuida de alguém em casa?',
      info: 'Pode ser uma criança, uma pessoa com 65 anos ou mais ou alguém incapacitado, exceto o cônjuge. Quem cuida deve ter baixa renda.',
    },
    ie_single_parent: {
      title: 'Você cria um filho sem companheiro(a)?',
      info: 'O filho mora com você por mais da metade do ano e você não mora com um parceiro.',
    },
    ie_people: {
      title: 'Quais opções se aplicam a você?',
    },
    us_resident: {
      title: 'Você tem cidadania americana, green card ou residência nos EUA?',
      info: 'Cidadãos e portadores de green card declaram onde quer que morem.',
    },
    us_spouse_plan: {
      title: 'Seu cônjuge tem um plano de aposentadoria no trabalho?',
      info: 'Se vocês declaram em separado e viveram separados o ano todo, escolha Não.',
    },
    us_under_24: {
      title: 'Você tem menos de 24 anos?',
      info: 'Antes dos 24 anos, o crédito para faculdade raramente é pago além do seu imposto.',
    },
    us_status: {
      title: 'Modalidade de declaração',
      info: 'Chefe de família: solteiro(a) e pagando mais da metade das despesas de uma casa dividida com um filho ou parente. Quem ficou viúvo(a) e tem filho pode escolher «Em conjunto» por dois anos. Separadamente: se o cônjuge detalha as deduções, você não tem a dedução padrão.',
      options: {
        single: 'Solteiro(a)',
        joint: 'Casado(a), em conjunto',
        head: 'Chefe de família',
        separate: 'Casado(a), em separado',
      },
    },
    us_age: {
      title: 'Sua idade em 31 de dezembro',
    },
    us_work_plan: {
      title: 'Você tem plano de previdência no trabalho?',
      info: 'Confira o campo 13 do W-2. Para rendas mais altas, o plano reduz a dedução da IRA.',
    },
    us_hsa: {
      title: 'Conta de poupança para saúde (HSA)',
      info: 'Com um plano de saúde de franquia alta que cobre você ou sua família.',
      options: {
        none: 'Nenhuma',
        self: 'Cobre só a mim',
        family: 'Cobre minha família',
      },
    },
    au_resident: {
      title: 'Você foi residente fiscal na Austrália?',
      info: 'Em geral, morar lá por seis meses ou mais já conta. Se você tem visto de férias e trabalho (417 ou 462), escolha Não. As alíquotas são outras.',
    },
    au_age: {
      title: 'Sua idade em 30 de junho',
    },
    au_new_rental: {
      title: 'Você comprou o imóvel que aluga após 12 de maio de 2026?',
      info: 'A partir de 2027-28, o prejuízo só pode ser deduzido dos aluguéis, a menos que o imóvel fosse recém-construído.',
    },
    au_medicare: {
      title: 'Você tem direito ao Medicare?',
      info: 'A maioria das pessoas com visto temporário não tem. Com a certificação da Services Australia, elas ficam isentas da Medicare levy.',
    },
    au_study_loan: {
      title: 'Saldo do financiamento estudantil',
      info: 'HELP, VSL e outros financiamentos estudantis da sua conta na ATO. Deixe 0 se não houver.',
    },
    au_partner: {
      title: 'Você tinha companheiro(a) em 30 de junho?',
      info: 'Vale para quem é casado ou vive junto. A renda do seu companheiro afeta a Medicare levy e alguns abatimentos.',
    },
    au_partner_income: {
      title: 'Renda tributável do seu companheiro',
    },
    au_family: {
      title: 'Família e cobertura de saúde',
    },
    au_unused_super: {
      title: 'Limite do super não usado em anos anteriores',
      info: 'Consulte o myGov. Só vale se o saldo do super era inferior a $ 500.000 no fim de junho passado.',
    },
    au_zone: {
      title: 'Você mora em uma área remota?',
      info: 'Considere sua residência habitual por mais da metade do ano. Consulte a lista de zonas da ATO para identificar a sua.',
      options: {
        none: 'Não',
        a: 'Zona A',
        b: 'Zona B',
        special: 'Área especial',
      },
    },
    ca_province: {
      title: 'Província em 31 de dezembro',
      info: 'Define seu imposto provincial. Quebec tem declaração própria (TP-1), então para Quebec isto cobre a federal. Em Alberta, Quebec e Nunavut, o benefício dos trabalhadores tem valores próprios, que não entram aqui.',
    },
    ca_age: {
      title: 'Sua idade em 31 de dezembro',
    },
    ca_pension: {
      title: 'Você recebe aposentadoria privada ou pagamentos de um RRIF?',
      info: 'Indique-a em outros rendimentos. Antes dos 65 anos, só conta uma pensão vitalícia de um plano do empregador.',
    },
    ca_student: {
      title: 'Você estudou em tempo integral por 13 semanas ou mais?',
      info: 'Estudantes em tempo integral sem filhos não têm direito ao benefício para trabalhadores.',
    },
    ca_disabled: {
      title: 'Seu crédito de imposto por deficiência foi aprovado (T2201)?',
    },
    ca_partner: {
      title: 'Você é casado(a) ou vive em união estável?',
    },
    ca_partner_income: {
      title: 'Renda líquida do seu companheiro',
      info: 'Linha 23600 da declaração dele. Informe 0 se não houver renda.',
    },
    ca_partner_work: {
      title: 'O que seu parceiro ganhou com o trabalho',
      info: 'Só salário e lucro. Conta para o benefício dos trabalhadores.',
    },
    ca_children: {
      title: 'Filhos que moram com você',
    },
    ca_rrsp_limit: {
      title: 'Limite de dedução do RRSP',
      info: 'Consulte seu último aviso de apuração do imposto. Se você deixar 0, o cálculo usa o salário deste ano.',
    },
    ca_fhsa_room: {
      title: 'Limite do FHSA não usado no ano passado',
      info: 'É somado ao limite deste ano. Deixe 0 se você abriu a conta este ano.',
    },
    ca_first_home: {
      title: 'Você comprou seu primeiro imóvel em {{year}}?',
      info: 'Nem você nem o seu parceiro moraram em casa própria este ano nem nos quatro anos anteriores.',
    },
    de_status: {
      title: 'Como você declara?',
      info: 'Em geral, casais casados ou em união registrada pagam menos em conjunto (Zusammenveranlagung).',
      options: {
        single: 'Individualmente',
        joint: 'Em conjunto com meu cônjuge',
      },
    },
    de_hebesatz: {
      title: 'Alíquota do imposto comercial da sua cidade (Hebesatz)',
      info: 'Na guia do seu imposto comercial, 400%, por exemplo. Deixe 0 para uma profissão liberal, que não paga.',
    },
    de_turned_64: {
      title: 'Em que ano você fez 64 anos?',
      options: {
        no: 'Ainda não, ou neste ano',
      },
    },
    de_spouse_turned_64: {
      title: 'Em que ano seu cônjuge fez 64 anos?',
      options: {
        no: 'Ainda não, ou neste ano',
      },
    },
    de_church: {
      title: 'Você paga imposto religioso?',
      options: {
        none: 'Não',
        south: 'Sim, na Baviera ou em Baden-Württemberg',
        other: 'Sim, em outro estado',
      },
    },
    de_disability: {
      title: 'Grau de deficiência',
      info: 'Use o grau indicado no seu documento. Dependência de cuidados ou cegueira corresponde aos códigos H, Bl ou TBl ou ao grau de cuidados 4 ou 5.',
      options: {
        none: 'Nenhum',
        helpless: 'Dependência de cuidados ou cegueira',
      },
    },
    de_private_health: {
      title: 'Seguro-saúde privado',
    },
    de_benefits: {
      title: 'Benefício parental, seguro-desemprego ou auxílio-doença recebido',
      info: 'Elterngeld, Arbeitslosengeld, Kurzarbeitergeld ou Krankengeld. São isentos, mas aumentam a alíquota sobre o restante da renda.',
    },
    de_family: {
      title: 'Familiares que você sustenta',
    },
    de_single_parent: {
      title: 'Você cria os filhos sem outro adulto em casa?',
    },
    de_carer: {
      title: 'Você cuida de um parente em casa sem receber por isso?',
      info: 'Grau de cuidados (Pflegegrad) de quem você cuida.',
      options: {
        none: 'Não',
      },
    },
    fr_status: {
      title: 'Estado civil',
      info: 'Quem vive em casal sem casamento nem PACS declara separadamente.',
      options: {
        single: 'Solteiro(a) ou divorciado(a)',
        couple: 'Casamento ou PACS',
        widowed: 'Viúvo(a)',
      },
    },
    fr_trade: {
      title: 'Qual é a atividade do seu negócio?',
      info: 'Na microempresa, o imposto incide sobre uma parcela fixa da receita, independentemente das despesas.',
      options: {
        goods: 'Venda de mercadorias',
        services: 'Serviços',
        professions: 'Profissão liberal',
        books: 'Despesas reais (régime réel)',
      },
    },
    fr_maintenance_received: {
      title: 'Pensão alimentícia recebida',
      info: 'Da sua outra renda, o que veio como pension alimentaire. O mínimo do abatimento de dez por cento vale só para aposentadorias.',
    },
    fr_first_hire: {
      title: 'Este é o primeiro ano em que você mesmo contrata ajuda em casa?',
      info: 'Então contam mais € 3.000.',
    },
    fr_letting: {
      title: 'Como são tributados os aluguéis que você recebe?',
      info: 'O imposto incide sobre uma parcela fixa do aluguel, independentemente das despesas, para aluguéis anuais de até € 15.000 sem mobília ou € 83.600 com mobília.',
      options: {
        bare: 'Sem mobília, micro-foncier',
        furnished: 'Com mobília, micro-BIC',
        books: 'Sem mobília, despesas reais (régime réel)',
        furnishedBooks: 'Com mobília, despesas reais (régime réel)',
      },
    },
    fr_home: {
      title: 'Onde você mora?',
      options: {
        mainland: 'França continental ou Córsega',
      },
    },
    fr_family: {
      title: 'Pessoas da sua família',
      info: 'Filhos menores de 18 anos ou estudantes de até 25 anos incluídos na sua declaração.',
    },
    fr_lone_parent: {
      title: 'Você mora só com eles?',
      info: 'Em 1º de janeiro, sem companheiro(a) (campo T).',
    },
    fr_low_tax: {
      title:
        'Você recebeu aposentadoria ou pensão em 2025 e teve menos de € 61 de imposto naquele ano?',
      info: 'Nesse caso, o abatimento de 10% sobre aposentadorias e pensões mantém em 2026 o limite antigo, mais alto.',
    },
    fr_raised_alone: {
      title: 'Você criou um filho sem companheiro(a) por cinco anos?',
      info: 'E hoje mora só (campo L).',
    },
    fr_plan_ceiling: {
      title: 'Teto do plano de previdência',
      info: 'Veja “Plafond épargne retraite” no último aviso de imposto. Se deixar 0, o cálculo usa o salário deste ano.',
    },
    nl_pensioner: {
      title: 'Você já atingiu a idade da aposentadoria pública (AOW)?',
      info: '67 anos neste ano. Escolha Sim a partir do ano seguinte ao seu aniversário; no próprio ano também recebe o crédito para idosos, que não conta aqui.',
    },
    nl_hours: {
      title: 'Você dedica 1.225 horas por ano ao seu negócio?',
      info: 'Para ser iniciante, você precisa ter passado pelo menos um dos últimos cinco anos sem exercer a atividade e ter usado a dedução no máximo duas vezes.',
      options: {
        no: 'Não',
        yes: 'Sim',
        starter: 'Sim, como iniciante',
      },
    },
    nl_home_value: {
      title: 'Valor da sua casa própria (WOZ)',
      info: 'Consulte o aviso anual da prefeitura. Deixe 0 se você mora de aluguel.',
    },
    nl_annuity_room: {
      title: 'Limite para renda vitalícia (jaarruimte)',
      info: 'Da calculadora da Belastingdienst. Com 0, é 30% da sua renda acima de um valor fixado; com previdência da empresa, sua margem é menor. Some a margem não usada de anos anteriores (reserveringsruimte).',
    },
    nl_born_1945: {
      title: 'Você nasceu antes de 1946?',
    },
    nl_partner_pensioner: {
      title: 'Seu parceiro já chegou à idade da pensão estatal (AOW)?',
    },
    nl_partner: {
      title: 'Você tem parceiro fiscal?',
      info: 'Seu cônjuge ou alguém que mora com você e com quem você tem um filho, imóvel, testamento ou plano de previdência em comum.',
    },
    nl_partner_income: {
      title: 'Renda anual do seu parceiro',
    },
    pl_partner_pay: {
      title: 'Salário anual do seu companheiro',
      info: 'Antes de impostos e contribuições.',
    },
    nl_lower_earner: {
      title: 'Você ganha menos com o trabalho do que o seu parceiro?',
      info: 'Então o crédito para pais que trabalham é seu. Se ganham o mesmo, fica com o mais velho dos dois.',
    },
    nl_young_child: {
      title: 'Mora com você algum filho menor de 12 anos?',
      info: 'Nascido após o início do ano de 12 anos atrás e morando no seu endereço por pelo menos seis meses.',
    },
    es_region: {
      title: 'Região em 31 de dezembro',
      info: 'Metade do imposto cabe à sua região. Navarra e o País Basco têm impostos próprios que não entram neste cálculo.',
    },
    es_filing: {
      title: 'Como você declara?',
      info: 'A declaração conjunta costuma compensar quando um dos dois tem pouca ou nenhuma renda.',
      options: {
        single: 'Individualmente',
        joint: 'Em conjunto com meu cônjuge',
        parent: 'Sem companheiro(a), com meus filhos',
      },
    },
    es_letting: {
      title: 'Contrato de aluguel',
      info: 'Parte do lucro com aluguel residencial é isenta. A isenção pode ser maior se o aluguel baixar ou os inquilinos forem jovens em uma área com pressão imobiliária.',
      options: {
        before: 'Assinado antes de 26 de maio de 2023',
        since: 'Assinado a partir dessa data',
        none: 'Aluguel não residencial',
      },
    },
    es_family: {
      title: 'Familiares que moram com você',
      info: 'Com renda de até € 8.000. Filhos menores de 25 anos ou com deficiência em qualquer idade.',
    },
    es_halves: {
      title: 'O outro responsável também os declara como dependentes?',
      info: 'Quando os pais declaram separadamente, cada um deduz metade.',
    },
    es_mother: {
      title: 'Você é mãe e está segurada desde o nascimento do filho?',
      info: 'Inscrição na previdência por pelo menos 30 dias ou recebimento de benefício na data do nascimento.',
    },
    es_large_family: {
      title: 'Título de família numerosa',
      options: {
        none: 'Nenhum',
        general: 'Geral',
        special: 'Especial',
      },
    },
    it_region: {
      title: 'Região em 1º de janeiro',
    },
    it_town_rate: {
      title: 'Alíquota do adicional municipal',
      info: 'Veja “Addizionale comunale” no holerite ou no site do Ministério das Finanças. A maioria dos municípios cobra 0,8%.',
    },
    it_town_free: {
      title: 'Limite de isenção do município',
      info: 'Abaixo desse valor, o município não cobra nada. Acima dele, toda a renda conta. Informe 0 se não houver limite.',
    },
    pension_as_pay: {
      title: 'Você recebe aposentadoria ou pensão em vez de salário?',
      info: 'Informe a aposentadoria ou pensão como salário.',
    },
    it_regime: {
      title: 'Como seu negócio é tributado?',
      info: 'Ordinário: sobre as receitas menos os custos. O regime forfetário (regime forfettario) cobra 15% ou, nos primeiros cinco anos de um negócio novo, 5%.',
      options: {
        ordinary: 'Ordinário, como profissional liberal',
        trade: 'Ordinário, como loja ou outro comércio',
        flat15: 'Alíquota fixa de 15%',
        flat5: 'Alíquota fixa de 5%',
      },
    },
    it_coefficient: {
      title: 'Percentual de lucro da sua atividade',
      info: 'Parcela da receita tributada no regime de alíquota fixa. São 78% para profissionais liberais, 40% para comércio e alimentação e 67% para a maioria das outras atividades.',
    },
    it_letting: {
      title: 'Como são tributados os aluguéis que você recebe?',
      options: {
        flat: 'Alíquota fixa (cedolare secca)',
        agreed: 'Alíquota fixa, aluguel tabelado',
        ordinary: 'Junto com as outras rendas',
      },
    },
    it_tenant: {
      title: 'Você paga aluguel pela sua residência principal?',
      info: 'Mudança a trabalho vale para empregados que se mudaram mais de 100 km para outra região nos últimos três anos. A opção para jovens vale dos 20 aos 30 anos, nos primeiros quatro anos de aluguel.',
      options: {
        none: 'Não',
        free: 'Sim, aluguel livre',
        agreed: 'Sim, aluguel tabelado',
        moved: 'Sim, mudei a trabalho',
        young: 'Sim, sou inquilino jovem',
      },
    },
    it_tenant_rent: {
      title: 'Aluguel que você paga num ano',
    },
    it_before_2025: {
      title: 'Quais destes são de antes de 2025?',
      info: 'Com rendimento acima de € 75.000, ficam fora do limite das despesas. Uma reforma paga antes de 2025 devolve metade do valor em qualquer imóvel.',
      options: {
        mortgage: 'O empréstimo da sua casa',
        insurance: 'O seu seguro de vida ou de acidentes',
        renovation: 'O que pagou pela obra de renovação',
      },
    },
    it_spouse: {
      title: 'Seu cônjuge ganha até € 2.840,51?',
    },
    it_family: {
      title: 'Familiares que você sustenta',
      info: 'Filhos com rendimento de até € 4.000 até aos 24 anos, ou de até € 2.840,51 acima dessa idade. Um filho com deficiência de 30 anos ou mais conta com os de 21 a 29 anos. Pais que vivem consigo com pouco rendimento. Familiares no estrangeiro só contam para cidadãos da UE ou do EEE.',
    },
    it_whole: {
      title: 'Você usa toda a dedução por filhos?',
      info: 'Os pais dividem a dedução em partes iguais ou quem tem a renda maior fica com o valor integral.',
    },
    pt_place: {
      title: 'Onde você mora?',
      options: {
        mainland: 'Portugal continental',
      },
    },
    pt_town_rate: {
      title: 'Participação do seu município no IRS',
      info: 'Os municípios ficam com até 5% e podem devolver parte desse valor. Consulte a taxa no Portal das Finanças. Com 5%, não há devolução.',
    },
    pt_filing: {
      title: 'Como você declara?',
      info: 'O casal pode escolher a modalidade a cada ano.',
      options: {
        single: 'Solteiro(a)',
        joint: 'Tributação conjunta com meu cônjuge',
        separate: 'Casado(a), tributação separada',
      },
    },
    pt_age: {
      title: 'Sua idade em 1º de janeiro',
    },
    pt_jovem: {
      title: 'IRS Jovem',
      info: 'Até aos 35 anos e fora da declaração dos seus pais. Conte os anos em que teve rendimentos do trabalho próprios. Não se aplica com os regimes para quem se mudou para Portugal.',
      options: {
        none: 'Não',
        first: '1º ano',
        second: '2º ao 4º ano',
        fifth: '5º ao 7º ano',
        eighth: '8º ao 10º ano',
      },
    },
    pt_trade: {
      title: 'Qual é a sua atividade?',
      options: {
        professions: 'Profissão prevista na tabela',
        services: 'Outras prestações de serviços',
        sales: 'Vendas, restauração ou hotelaria',
      },
    },
    pt_started: {
      title: 'Ano de atividade',
      options: {
        first: '1º',
        second: '2º',
        later: '3º ou posterior',
      },
    },
    pt_lease: {
      title: 'Que tipo de imóvel você arrenda?',
      options: {
        moderate: 'Habitação, renda de até € 2.300 por mês',
        usual: 'Habitação, outra renda',
        five: 'Habitação, contrato de 5 anos ou mais',
        ten: 'Habitação, contrato de 10 anos ou mais',
        twenty: 'Habitação, contrato de 20 anos ou mais',
        other: 'Imóvel não habitacional',
      },
    },
    pt_disability: {
      title: 'Grau de incapacidade certificado',
      options: {
        none: 'Nenhum ou inferior a 60%',
      },
    },
    pt_spouse_disability: {
      title: 'Grau de incapacidade certificado do seu cônjuge',
      options: {
        none: 'Nenhum ou inferior a 60%',
      },
    },
    pt_family: {
      title: 'Pessoas do seu agregado familiar',
      info: 'Filhos de até 25 anos que ganham no máximo o salário mínimo. Pais que moram com você e recebem a pensão mínima.',
    },
    pt_lone_parent: {
      title: 'Seu agregado familiar é monoparental?',
    },
    id_method: {
      title: 'Como seu negócio é tributado?',
      info: 'A Norma e o imposto de 0,5% valem para vendas anuais de até Rp 4,8 bilhões. Para usar a Norma, avise a DJP até 31 de março do próprio ano. O imposto de 0,5% incide sobre as vendas acima de Rp 500 milhões e vale para pequenos comércios e ofícios, exceto profissões liberais.',
      options: {
        norma: 'Norma, percentual fixo de lucro',
        books: 'Escrituração, receita menos despesas',
        final: 'Imposto de 0,5% para pequenos negócios',
      },
    },
    id_norma: {
      title: 'Percentual da Norma para sua atividade',
      info: 'A DJP define o percentual de lucro por profissão e cidade. São 50% para a maioria das profissões e cerca de 30% para design e ensino.',
    },
    id_family: {
      title: 'Seus dependentes em 1º de janeiro',
      info: 'Até três filhos, pais ou sogros sem renda. Irmãos não contam.',
    },
    ph_job: {
      title: 'Seu emprego',
      options: {
        private: 'Empresa privada',
        government: 'Governo',
        minimum: 'Recebo o salário mínimo',
      },
    },
    ph_regime: {
      title: 'Como seu negócio é tributado?',
      info: 'Escolhido no primeiro trimestre, para o ano todo. Acima de ₱ 3 milhões em vendas, a alíquota de 8% deixa de valer e se aplicam as alíquotas comuns: escolha então “Despesas discriminadas”. Com os outros dois, você também paga todo trimestre o imposto de 3% sobre as vendas, a menos que esteja registrado no IVA. Casas alugadas por até ₱ 15.000 por mês ficam livres dele.',
      options: {
        eight: '8% das vendas',
        standard: 'Dedução padrão de 40% das vendas',
        itemised: 'Despesas discriminadas',
      },
    },
    pl_relief: {
      title: 'Parte do seu salário é isenta?',
      info: 'Até 85.528 zł de salário para menores de 26 anos, por quatro anos após voltar à Polônia, para quem tem quatro filhos ou mais ou continua trabalhando após a idade de aposentadoria sem receber o benefício.',
      options: {
        none: 'Não',
        youth: 'Tenho menos de 26 anos',
        return: 'Voltei para a Polônia',
        large: 'Tenho quatro filhos ou mais',
        senior: 'Trabalho após a idade de aposentadoria',
      },
    },
    pl_commutes: {
      title: 'Você mora e trabalha em cidades diferentes?',
      info: 'Sem receber auxílio do empregador por isso.',
    },
    pl_several_jobs: {
      title: 'Você tem mais de um emprego ao mesmo tempo?',
    },
    pl_regime: {
      title: 'Como seu negócio é tributado?',
      options: {
        scale: 'Tabela progressiva de 12% e 32%',
        flat: 'Alíquota fixa de 19%',
        lump: 'Alíquota sobre a receita (ryczałt)',
      },
    },
    pl_lump_rate: {
      title: 'Sua alíquota de ryczałt',
      info: '8,5% para a maioria dos serviços, 12% para TI, 3% para comércio e até 17% para profissionais liberais.',
    },
    pl_disabled: {
      title: 'Você, ou alguém que você sustenta, tem certificado de deficiência?',
      info: 'Também vale aposentadoria por incapacidade. Você pode deduzir por cônjuge, pai, mãe, irmão ou irmã com baixa renda. Informe a deficiência de filhos abaixo.',
    },
    pl_filing: {
      title: 'Como você declara?',
      info: 'Se seu negócio é tributado a 19% ou pelo ryczałt, nenhuma das duas opções de declaração conjunta está disponível.',
      options: {
        single: 'Individualmente',
        joint: 'Em conjunto com meu cônjuge',
        parent: 'Como pai ou mãe solo',
      },
    },
    pl_married: {
      title: 'Você foi casado(a) o ano todo?',
      info: 'Com um filho, a renda dos dois decide o abatimento pelo filho.',
    },
    pl_children: {
      title: 'Filhos pelos quais você pede a dedução',
      info: 'Menores de 18 anos ou estudantes menores de 25 anos com baixa renda. Os pais dividem a dedução como preferirem.',
    },
    se_town_rate: {
      title: 'Alíquota municipal',
      info: 'Some as alíquotas do município e da região onde você morava em 1º de novembro do ano anterior. A média é 32,38%.',
    },
    se_church_rate: {
      title: 'Contribuição religiosa',
      info: 'Cerca de 1% para membros da Igreja da Suécia. Deixe 0 se não for membro.',
    },
    se_senior: {
      title: 'Você nasceu em 1959 ou antes?',
    },
    se_benefits: {
      title: 'Auxílio-doença, benefício parental ou seguro-desemprego',
      info: 'Quanto a Försäkringskassan ou sua a-kassa pagou a você no ano, antes dos impostos.',
    },
    se_work_pension: {
      title: 'Seu empregador contribui para um plano de previdência em seu nome?',
      info: 'Suas próprias contribuições só contam se você não tiver esse plano, ou com o lucro de um negócio.',
    },
    se_house_fee: {
      title: 'Taxa sobre a casa própria',
      info: 'Sua parte da taxa, conforme a declaração pré-preenchida. Deixe 0 para apartamento.',
    },
    se_place: {
      title: 'Onde você mora?',
      info: 'A taxa funerária é menor em Estocolmo. Alguns municípios do norte e do interior têm uma redução regional do imposto: veja a lista da Skatteverket.',
      options: {
        elsewhere: 'Em outro lugar da Suécia',
        stockholm: 'No município de Estocolmo',
        north: 'Em um município com a redução',
      },
    },
    no_resident: {
      title: 'Você paga imposto como residente?',
      info: 'Em geral, morar na Noruega por mais da metade do ano já conta. Se você está no regime PAYE de 25% para trabalhadores estrangeiros, escolha Não. Não há nada a declarar ou deduzir.',
    },
    no_north: {
      title: 'Você mora em Finnmark ou Nord-Troms?',
      info: 'Em 1º de janeiro, em Finnmark, Karlsøy, Kvænangen, Kåfjord, Lyngen, Nordreisa, Skjervøy ou Storfjord.',
    },
    no_drawn: {
      title: 'Você foi sorteado para o teste da dedução por trabalho?',
      info: 'Para o “Arbeidsfradrag for unge”, algumas pessoas nascidas de 1991 a 2006 foram sorteadas. A Skatteetaten avisa você.',
    },
    no_state_pension: {
      title: 'Você recebe aposentadoria pública por idade?',
      info: 'Da Nav (alderspensjon) ou pelo AFP dos servidores públicos.',
    },
    no_family: {
      title: 'Filhos que moram com você',
    },
    no_halves: {
      title: 'Você divide a dedução de cuidados infantis?',
      info: 'Pais que moram juntos têm um único limite e o dividem ao meio, salvo acordo diferente.',
    },
    dk_town_rate: {
      title: 'Alíquota municipal',
      info: 'Consulte sua forskudsopgørelse. A média em 2026 é 25,05%.',
    },
    dk_church_rate: {
      title: 'Alíquota do imposto religioso',
      info: 'Cerca de 0,87% para membros da igreja nacional. Deixe 0 se não for membro.',
    },
    dk_letting: {
      title: 'Qual imóvel você aluga para terceiros?',
      info: 'Em locações de menos de quatro meses, um valor fixo é isento e o imposto incide sobre 60% do restante. O aluguel de imóvel onde você não mora é tributado como negócio. Informe os juros do financiamento em Juros de empréstimos.',
      options: {
        platform: 'Minha casa, por uma plataforma',
        private: 'Minha casa, por conta própria',
        other: 'Um imóvel onde não moro',
      },
    },
    dk_work_pension: {
      title: 'Contribuições à previdência pelo emprego',
      info: 'Sua parte e a do empregador no ano, conforme o holerite. O valor aumenta as deduções pelo trabalho.',
    },
    dk_near_pension: {
      title: 'Faltam até 15 anos para você atingir a idade de aposentadoria?',
    },
    dk_born: {
      title: 'Ano de nascimento',
      info: 'Define a dedução extra para quem está perto da idade de aposentadoria.',
      options: {
        other: 'Outro ano',
      },
    },
    dk_pensioner: {
      title: 'Você recebe aposentadoria ou pensão?',
      info: 'Com folkepension, førtidspension, seniorpension ou tidlig pension. Ter só uma previdência do trabalho ou privada não conta.',
    },
    dk_family: {
      title: 'Filhos',
    },
    dk_single_parent: {
      title: 'Você recebe o adicional por filho para pais ou mães solo?',
      info: '“Ekstra børnetilskud” durante o ano todo.',
    },
    tr_declared: {
      title: 'Você precisa declarar seus salários?',
      info: 'Se teve dois ou mais empregadores e, excluindo um deles, a soma dos salários tributáveis passou de 400.000 TL em 2026 (cerca de 511.000 TL em 2027). Ou se o total passou de 5.300.000 TL (cerca de 6.774.000 TL).',
    },
    tr_abroad: {
      title: 'Você tem renda do exterior ou dividendos altos?',
      info: 'Então você precisa declará-los em março.',
    },
    tr_trade: {
      title: 'Qual é o tipo do seu negócio?',
      info: 'Deixe de fora o lucro no método simplificado (basit usul) e a renda de conteúdo ou aplicativos recebida na conta bancária que retém 15%: nenhum dos dois é tributado além disso.',
      options: {
        trader: 'Comércio ou ofício',
        freelance: 'Profissão liberal',
      },
    },
    tr_disability: {
      title: 'Grau de deficiência',
      info: 'Seu ou de alguém que você sustenta, conforme laudo aprovado. Perda de 80%, 60% ou 40% da capacidade de trabalho.',
      options: {
        none: 'Nenhum',
        first: 'Primeiro grau',
        second: 'Segundo grau',
        third: 'Terceiro grau',
      },
    },
    tr_young: {
      title: 'É o seu primeiro negócio, aberto antes dos 29 anos e nos últimos três anos?',
      info: 'Então uma parte fixa do lucro fica isenta de imposto a cada ano.',
    },
    tr_letting: {
      title: 'Quais despesas você deduz do aluguel recebido?',
      info: 'Escolher os quinze por cento fixos prende você por dois anos. Os juros de um empréstimo para casa alugada não contam como despesa.',
      options: {
        flat: 'Percentual fixo de 15%',
        actual: 'Despesas reais',
      },
    },
    tr_punctual: {
      title: 'Você declarou e pagou em dia por três anos?',
      info: 'Nesse caso, o imposto sobre seu negócio tem desconto de 5%.',
    },
    ua_trade: {
      title: 'Como seu negócio é tributado?',
      info: 'As contribuições sociais (ЄСВ) são pagas à parte e não entram nesta conta. Para os grupos 1 e 2, vale o máximo que um município pode cobrar.',
      options: {
        group3: 'Imposto único, grupo 3 (5% e contribuição de 1%)',
        group3vat: 'Imposto único, grupo 3 com IVA (3% e contribuição de 1%)',
        group2: 'Imposto único, grupo 2 (valor fixo)',
        group1: 'Imposto único, grupo 1 (valor fixo)',
        general: 'Regime geral',
        professional: 'Profissional autônomo',
      },
    },
    ua_abroad: {
      title: 'Você tem renda do exterior?',
      info: 'Então você precisa declarar até 30 de abril.',
    },
    ua_work: {
      title: 'Quem lhe paga o salário?',
      info: 'O pagamento do serviço (грошове забезпечення) não dá direito a reembolso de imposto.',
      options: {
        job: 'Um empregador',
        military: 'Serviço militar',
        police: 'Polícia ou serviço de socorro',
      },
    },
    ua_displaced: {
      title:
        'Você teve que se deslocar por causa da guerra, é combatente ou tem deficiência decorrente da guerra?',
      info: 'Então o aluguel conta, quando nem você nem seu cônjuge, pais ou filhos têm casa própria fora do território ocupado nem recebem auxílio-moradia.',
    },
    ua_family: {
      title: 'Seguro de vida da família',
    },
    br_senior: {
      title: 'Você tem 65 anos ou mais e recebe aposentadoria ou pensão?',
      info: 'Parte dos rendimentos de aposentadoria ou pensão fica isenta a partir do mês em que você completou 65 anos.',
    },
    br_joint: {
      title: 'Você declara em conjunto com seu cônjuge?',
      info: 'As duas rendas entram na mesma tabela progressiva. Em geral, declarar em separado sai mais barato.',
    },
    br_family: {
      title: 'Dependentes',
      info: 'Filhos de até 21 anos ou de até 24 anos se estiverem estudando, e pais com baixa renda. Cada dependente só pode constar em uma declaração.',
    },
    mx_letting: {
      title: 'Quais despesas você deduz do aluguel recebido?',
      options: {
        blind: 'Percentual fixo de 35%, sem recibos',
        actual: 'Despesas reais, com notas fiscais',
      },
    },
    mx_pupils: {
      title: 'Alunos de escola particular',
      info: 'Você, seu cônjuge, pais, filhos ou netos com renda inferior a uma UMA anual (42.794,64 pesos em 2026).',
    },
    mx_family: {
      title: 'Familiares cujas despesas você paga',
    },
    in_regime: {
      title: 'Regime tributário',
      info: 'O novo regime é o padrão e quase não permite deduções. O antigo se escolhe em uma declaração entregue no prazo. Com um negócio, ele então permanece e só pode ser deixado uma vez.',
      options: {
        best: 'O mais vantajoso',
        new: 'Regime novo',
        old: 'Regime antigo',
      },
    },
    in_age: {
      title: 'Sua idade em 31 de março',
    },
    in_trade: {
      title: 'Como seu negócio é tributado?',
      info: 'Um negócio pequeno pode tomar uma parte fixa da receita como lucro, sem livros: profissões até ₹ 50 lakh, outros até ₹ 2 crore, ou ₹ 75 lakh e ₹ 3 crore com no máximo 5% em dinheiro. As profissões são direito, medicina, engenharia, arquitetura, contabilidade, consultoria técnica, design de interiores, TI, secretariado societário e cinema. Trabalho por comissão ou de agência exige livros.',
      options: {
        profession: 'Profissão liberal, 50% da receita',
        online: 'Comércio, recebimento bancário, 6%',
        cash: 'Comércio, recebimento em dinheiro, 8%',
        books: 'Escrituração, receita menos despesas',
      },
    },
    in_disability: {
      title: 'Você tem certificado de deficiência?',
      options: {
        none: 'Não',
        some: '40% ou mais',
        severe: '80% ou mais',
      },
    },
    in_dependant: {
      title: 'Você sustenta alguém com deficiência?',
      options: {
        none: 'Não',
        some: '40% ou mais',
        severe: '80% ou mais',
      },
    },
    in_senior_spouse: {
      title: 'Seu cônjuge tem 60 anos ou mais?',
    },
    in_senior_parents: {
      title: 'Seu pai ou sua mãe tem 60 anos ou mais?',
    },
    in_basic: {
      title: 'Salário-base e adicional pelo custo de vida',
      info: 'Valor anual conforme o holerite. Se deixar 0, o cálculo usa metade do salário.',
    },
    in_hra: {
      title: 'Auxílio-aluguel (HRA)',
      info: 'Total incluído no salário ao longo do ano. Se não recebe, deixe 0. Nesse caso, outra regra se aplica ao aluguel.',
    },
    in_metro: {
      title: 'Você mora de aluguel em uma das oito grandes cidades?',
      info: 'Mumbai, Délhi, Calcutá, Chennai, Hyderabad, Pune, Ahmedabad ou Bengaluru.',
    },
    in_government: {
      title: 'Você trabalha para o governo?',
    },
    cn_trade: {
      title: 'Qual é o tipo de renda do negócio?',
      info: 'A remuneração por serviços (劳务报酬) entra no ajuste junto com o salário. O empresário individual (个体工商户) entrega declaração própria e, por enquanto, paga metade do imposto; um sócio ou o dono de uma empresa de proprietário único paga o dobro do valor mostrado.',
      options: {
        fees: 'Remuneração por serviços',
        trader: 'Empresário individual (个体工商户)',
      },
    },
    cn_rent: {
      title: 'Você mora de aluguel na cidade onde trabalha?',
      info: 'Nem você nem seu cônjuge podem ter imóvel residencial na cidade ou deduzir financiamento imobiliário neste ano. O valor depende da cidade.',
      options: {
        none: 'Não',
        big: 'Município de administração direta, capital provincial ou cidade como Shenzhen',
        middle: 'Outra cidade com mais de um milhão de habitantes registrados',
        small: 'Cidade menor',
      },
    },
    cn_loan: {
      title: 'Você paga financiamento do primeiro imóvel?',
      info: 'Por até 240 meses, para um único imóvel na vida. Metade para cada um se ambos compraram antes do casamento.',
      options: {
        none: 'Não',
        full: 'Sim, deduzo o valor integral',
        half: 'Sim, cada um deduz metade',
      },
    },
    cn_study: {
      title: 'Você estuda?',
      info: 'Cursos superiores contam por até 48 meses e certificados contam no ano de emissão.',
      options: {
        none: 'Não',
        degree: 'Curso superior',
        certificate: 'Certificado profissional',
        both: 'Ambos',
      },
    },
    cn_let: {
      title: 'O que você aluga para terceiros?',
      options: {
        home: 'Um imóvel residencial',
        shop: 'Uma loja, um escritório ou uma vaga de garagem',
      },
    },
    cn_months: {
      title: 'Meses que não contam em {{year}}',
      info: 'Cada valor é contado por mês: um aluguel desde o início do contrato, um financiamento desde a primeira parcela, um filho desde o nascimento, pai ou mãe desde o mês em que completa 60 anos. Deixe 0 se o ano inteiro contar.',
    },
    cn_children: {
      title: 'Filhos, do nascimento ao fim dos estudos em tempo integral',
      info: 'Inclusive doutorado. Um dos pais deduz tudo ou cada um deduz metade.',
    },
    cn_elders: {
      title: 'Seu pai ou sua mãe tem 60 anos ou mais?',
    },
    cn_siblings_question: {
      title: 'Quem mais ajuda a sustentá-los?',
      info: 'Aqui a divisão é em partes iguais. Vocês podem combinar outra divisão, até ¥ 1.500 por mês por pessoa.',
    },
    nz_supported: {
      title:
        'Você recebeu algum benefício ou NZ Super, ou um de vocês recebeu Working for Families?',
      info: 'A pensão de veterano equivale ao NZ Super. Nesses casos, não se aplica o crédito para trabalhadores independentes. O cálculo do Working for Families não é feito aqui.',
    },
    nz_childcare: {
      title: 'Você paga pelos cuidados de um filho de até 5 anos?',
      info: 'Em um centro de educação infantil autorizado ou kōhanga reo.',
    },
    nz_partner_income: {
      title: 'Renda anual do seu companheiro',
      info: 'O FamilyBoost considera a renda familiar. Informe 0 se não houver renda.',
    },
    jp_single_parent: {
      title: 'Você sustenta um filho sem companheiro(a)?',
      info: 'Filho de qualquer idade com renda de até ¥ 620.000, sem que você viva em casal.',
    },
    au_pension: {
      title: 'Você recebe a Age Pension?',
      info: 'Se só a sua renda ou seu patrimônio impedem o recebimento, você atende aos requisitos. Isso define o abatimento para idosos e o desconto no seguro-saúde.',
      options: {
        paid: 'Sim, recebo',
        qualify: 'Não, mas atendo aos requisitos',
        no: 'Não e não atendo aos requisitos',
      },
    },
    au_partner_senior: {
      title: 'Seu companheiro também atende aos requisitos da Age Pension?',
      info: 'Nesse caso, a parte do abatimento para idosos que ele não usar passa para você.',
    },
    es_loyal_giver: {
      title: 'Você doou o mesmo valor às mesmas entidades em cada um dos dois últimos anos?',
      info: 'Então 45% de uma doação acima de € 250 sai do seu imposto, e não 40%.',
    },
    es_disability: {
      title: 'Você tem certificado de deficiência?',
      options: {
        none: 'Não',
        some: '33% a 64%',
        help: '33% a 64%, preciso de ajuda',
        severe: '65% ou mais',
      },
    },
    es_spouse_age: {
      title: 'Idade do seu cônjuge em 31 de dezembro',
    },
    es_spouse_disability: {
      title: 'Seu cônjuge tem certificado de deficiência?',
      options: {
        none: 'Não',
        some: '33% a 64%',
        help: '33% a 64%, precisa de ajuda',
        severe: '65% ou mais',
      },
    },
    es_disabled_family: {
      title: 'Algum deles tem deficiência?',
    },
    no_drawing: {
      title: 'Que percentual da aposentadoria você recebe?',
      info: 'Seu uttaksgrad na Nav.',
    },
    us_spouse_age: {
      title: 'Idade do seu cônjuge em 31 de dezembro',
    },
    id_marital: {
      title: 'Estado civil em 1º de janeiro',
      info: 'Se a esposa tem um só empregador, o imposto sobre o salário dela é definitivo e separado. Se tem negócio próprio ou vários empregadores, a renda dela entra na soma. Se cada um entrega sua declaração, por separação de bens (PH) ou por escolha da esposa (MT), o imposto sobre as duas rendas é dividido na proporção da renda de cada um.',
      options: {
        single: 'Solteiro(a)',
        apart: 'Casado(a), sem somar a renda do cônjuge',
        wife: 'Mulher casada, só meu salário',
        added: 'Casado(a), duas rendas na mesma declaração',
        split: 'Casado(a), cada um com sua declaração',
      },
    },
    id_spouse_net: {
      title: 'Renda líquida anual do seu cônjuge',
      info: 'Depois das despesas de trabalho e das contribuições à previdência, como na declaração do próprio cônjuge.',
    },
    id_spouse_pay: {
      title: 'A outra renda vem de um emprego?',
      info: 'Para negócio próprio, escolha Não e informe o lucro.',
    },
    id_borne: {
      title: 'O governo paga o imposto sobre seu salário?',
      info: 'Em 2026, o PPh 21 DTP vale nos setores têxtil, de vestuário, calçados, couro, móveis e turismo, para salários de até Rp 10 milhões por mês.',
    },
    se_born_1959: {
      title: 'Você nasceu em 1959?',
      info: 'Nesse caso, seu negócio paga as contribuições integrais em 2026. Escolha Não se você recebeu a aposentadoria pública integral o ano todo.',
    },
    tr_high_income: {
      title: 'Sua renda total supera o limite para isenção dos aluguéis?',
      info: '1.500.000 TL antes dos impostos em 2026 e cerca de 1.917.000 TL em 2027. Salários, juros, aposentadorias e pensões também contam.',
    },
    vn_trade: {
      title: 'Qual é a atividade do seu negócio?',
      options: {
        services: 'Serviços',
        goods: 'Venda de mercadorias',
        production: 'Produção ou transporte',
        digital: 'Conteúdo digital, aluguel de bens ou comissão de agente',
        other: 'Outra atividade',
      },
    },
    ca_oas: {
      title: 'Valor recebido de Old Age Security',
      info: 'Campo 18 do seu T4A(OAS). Indique-o também em outros rendimentos. Um rendimento líquido acima de $ 95.323 em 2026, ou de $ 97.801 em 2027, devolve parte dele.',
    },
    ie_spouse_65: {
      title: 'Seu cônjuge tem 65 anos ou mais?',
    },
    ie_bereaved: {
      title: 'Quando você ficou viúvo(a)?',
      info: 'Quem tem filhos recebe um crédito extra nos cinco anos seguintes.',
      options: {
        longer: 'Há mais de cinco anos',
        same: 'Em {{year}}',
        one: 'No ano anterior',
        two: 'Dois anos antes',
        three: 'Três anos antes',
        four: 'Quatro anos antes',
        five: 'Cinco anos antes',
      },
    },
    it_bonus_paid: {
      title: 'Seu empregador incluiu os adicionais para salários mais baixos?',
      info: 'Veja “Trattamento integrativo” e “somma aggiuntiva” no holerite. Empregados domésticos cujo empregador não retém imposto recebem os adicionais pela declaração.',
    },
    ie_welfare: {
      title: 'Aposentadoria pública ou outro benefício social tributável',
      info: 'Informe o valor anual. Ele é tributável, mas isento de USC e PRSI.',
    },
    ie_part_time: {
      title: 'Todos esses cursos são de meio período?',
    },
  },
  options: {
    single: 'Solteiro(a)',
    married: 'Casado(a)',
    divorced: 'Divorciado(a)',
    widowed: 'Viúvo(a)',
    salary: 'Salário',
    business: 'Negócio ou freelancer',
    rental: 'Aluguel',
    investment: 'Dividendos e juros',
  },
  counts: {
    child_under: 'Menos de {{age}}',
    child_between: '{{from}} a {{to}}',
    child_disabled: 'Com deficiência',
    hk_children_older: 'Filhos mais velhos',
    hk_children_young: 'Nascidos neste ano fiscal ou no anterior',
    hk_parents60_home: 'Pais com 60 anos ou mais que moram com você',
    hk_parents60: 'Pais com 60 anos ou mais que moram em outro lugar',
    hk_parents55_home: 'Pais de 55 a 59 anos que moram com você',
    hk_parents55: 'Pais de 55 a 59 anos que moram em outro lugar',
    hk_siblings: 'Irmãos solteiros',
    hk_care_homes: 'Pais em casa de repouso paga por você',
    hk_disabled_dependants: 'Desses familiares, quantos têm deficiência',
    hk_insured: 'Pessoas seguradas',
    dependants: 'Dependentes',
    kr_children_older: 'Nascidos até 2016',
    kr_children_younger: 'Nascidos a partir de 2017',
    kr_newborns: 'Nascidos ou adotados neste ano fiscal',
    kr_parents: 'Pais ou irmãos com 60 anos ou mais',
    kr_seniors: 'Pessoas com 70 anos ou mais, incluindo você',
    kr_disabled: 'Pessoas com deficiência ou doença grave, incluindo você',
    kr_university: 'Familiares na universidade, seja qual for a renda deles',
    th_children_first: 'Filhos',
    th_children_later: 'Do segundo filho em diante, nascidos a partir de 2018',
    th_parents: 'Pais',
    th_disabled_people: 'Pessoas com deficiência sob seus cuidados',
    jp_elders: '70 anos ou mais',
    jp_elders_home: 'Pais com 70 anos ou mais que moram com você',
    jp_disabled: 'Com deficiência',
    jp_severe: 'Com deficiência grave',
    jp_severe_home: 'Parente com deficiência grave que mora com você',
    tw_preschool: 'Filhos de até 6 anos',
    tw_minors: 'Filhos de 7 a 17 anos',
    tw_students: 'Filhos na universidade',
    tw_others: 'Pais e outros dependentes',
    tw_over70: 'Entre seus pais e avós, os de 70 anos ou mais',
    tw_disabled: 'Pessoas com carteira de pessoa com deficiência, incluindo você',
    tw_in_care: 'Pessoas que precisam de cuidados prolongados, incluindo você',
    gb_children: 'Filhos',
    ie_courses: 'Cursos superiores que você paga',
    ie_incapacitated: 'Filhos com incapacidade permanente',
    ie_relatives: 'Parentes que você sustenta',
    ie_insured_children: 'Filhos em um seguro-saúde pago pelo seu empregador',
    ie_blind: 'Cegueira sua ou do seu cônjuge',
    us_in_care: 'Filhos menores de 13 anos ou com deficiência em creche',
    us_dependents: 'Outros dependentes',
    us_students: 'Estudantes nos primeiros quatro anos do ensino superior',
    us_blind: 'Cegueira sua ou do seu cônjuge',
    au_children: 'Filhos dependentes',
    au_uncovered: 'Meses sem cobertura hospitalar privada',
    ca_disabled_children: 'Destes, quantos têm crédito de imposto por deficiência',
    de_children: 'Filhos pelos quais você recebe benefício',
    de_under_14: 'Destes, quantos têm menos de 14 anos',
    de_students: 'Filhos adultos em formação que moram fora',
    de_relatives: 'Parentes necessitados que você ajuda com dinheiro',
    fr_children: 'Filhos que moram com você',
    fr_shared: 'Filhos em guarda compartilhada',
    fr_under_6: 'Destes, quantos tinham menos de 6 anos em 1º de janeiro',
    fr_disabled: 'Pessoas em casa com carteira de pessoa com deficiência, incluindo você',
    fr_elders: 'Você ou seu cônjuge, com mais de 65 anos ou com deficiência',
    fr_adults: 'Filhos adultos que você sustenta e não inclui na declaração',
    es_children: 'Filhos',
    es_under_3: 'Destes, quantos têm menos de 3 anos',
    es_parents_65: 'Pais de 65 a 74 anos',
    es_parents_75: 'Pais com 75 anos ou mais',
    es_disabled_children: 'Filhos, 33% a 64%',
    es_severe_children: 'Filhos, 65% ou mais',
    es_disabled_parents: 'Pais, 33% a 64%',
    es_severe_parents: 'Pais, 65% ou mais',
    it_parents: 'Pais ou avós que moram com você',
    pt_shared: 'Filhos destes que vivem metade do tempo com o outro progenitor',
    pt_parents: 'Pais ou avós que moram com você',
    pt_disabled_family: 'Destes, quantos têm incapacidade de 60% ou mais',
    pl_children: 'Filhos',
    no_special: '12 anos ou mais, com necessidade de cuidados especiais',
    dk_supported: 'Filhos que moram fora e recebem pensão alimentícia de você',
    ua_insured: 'O seu cônjuge, pais ou filhos cujo seguro de vida ou pensão você paga',
    br_pupils:
      'Você e os dependentes cujas despesas com instrução você paga, também por ordem judicial',
    mx_kindergarten: 'Preescolar',
    mx_primary: 'Primaria',
    mx_secondary: 'Secundaria',
    mx_technical: 'Profesional técnico',
    mx_high: 'Bachillerato',
    mx_relatives: 'Cônjuge, pais, avós, filhos ou netos com pouca renda',
    cn_whole: 'Dedução integral por mim',
    cn_shared: 'Metade para cada um',
    cn_siblings: 'Irmãos',
    cn_months_home: 'Sem o aluguel ou o financiamento',
    cn_months_study: 'Sem o curso superior',
    cn_months_child: 'Antes do nascimento de um filho',
    cn_months_elder: 'Antes dos 60 anos do pai ou da mãe',
    ca_infirm:
      'Parentes adultos com baixo rendimento que dependem de você por doença ou deficiência',
  },
  groups: {
    kr_retirement: {
      title: 'Previdência e IRP',
      allowed: 'Suas contribuições para uma conta de previdência ou IRP',
      not_allowed: 'Parte do empregador\nConta do seu cônjuge',
    },
    th_retirement: {
      title: 'Poupança para aposentadoria',
      allowed:
        'Fundo de previdência, GPF, RMF e National Savings Fund\nO seguro de renda vitalícia usa o limite restante',
      not_allowed: 'Contribuições do empregador\nThai ESG, que tem limite próprio',
    },
    th_life: {
      title: 'Seguros de vida e saúde',
      allowed: 'Seu seguro de vida e o seguro-saúde dentro do mesmo limite',
      not_allowed: 'Apólices dos filhos\nDespesas médicas',
    },
    mx_general: {
      title: 'Limite geral',
      allowed:
        'Despesas médicas, óculos, seguro-saúde, juros do financiamento imobiliário, transporte escolar, funerais e doações dividem esse limite',
      not_allowed:
        'Mensalidades escolares, poupança para aposentadoria e despesas com deficiência, que têm limites próprios',
    },
    tr_schooling: {
      title: 'Educação e saúde',
      allowed: 'As duas dividem um limite de 10% da renda da declaração',
      not_allowed: 'Prêmios de seguro, que têm limite próprio',
    },
  },
  lines: {
    hk_basic: {
      title: 'Dedução básica',
      allowed: 'Quem paga imposto sobre salário em Hong Kong',
    },
    hk_married: {
      title: 'Dedução por casamento',
      allowed: 'Cônjuge sem salário\nCasais com tributação conjunta',
    },
    hk_child: {
      title: 'Dedução por filho',
      allowed:
        'Filhos solteiros menores de 18 anos\nAté 24 anos se estudarem em tempo integral\nValor em dobro nos dois primeiros anos fiscais',
    },
    hk_single_parent: {
      title: 'Dedução para pai ou mãe solo',
      allowed:
        'Responsabilidade exclusiva ou principal pelos cuidados de um filho que você declara como dependente',
    },
    hk_parent: {
      title: 'Pais e avós',
      allowed: 'Moram em Hong Kong e têm 55 anos ou mais\nValor em dobro se moram com você',
    },
    hk_sibling: {
      title: 'Irmãos',
      allowed:
        'Solteiros e principalmente sob seus cuidados, com os mesmos limites de idade dos filhos',
    },
    hk_disabled: {
      title: 'Dedução por deficiência própria',
      allowed: 'Quem tem direito ao Disability Allowance',
    },
    hk_disabled_dependant: {
      title: 'Dependentes com deficiência',
      allowed: 'Familiares que você declara como dependentes e têm direito ao Disability Allowance',
    },
    hk_education: {
      title: 'Sua formação',
      allowed:
        'Mensalidades de curso ligado ao trabalho em instituição reconhecida\nTaxas de exames de qualificação profissional',
      not_allowed:
        'Cursos por lazer e aulas particulares\nTaxas reembolsadas pelo empregador ou por um fundo',
    },
    hk_rent: {
      title: 'Aluguel',
      allowed:
        'Aluguel da residência principal com contrato selado\nTaxas de administração incluídas no aluguel',
      not_allowed: 'Habitação pública\nImóvel alugado de um familiar ou da sua própria empresa',
    },
    hk_home_loan: {
      title: 'Juros do financiamento imobiliário',
      allowed: 'Sua parte dos juros do imóvel onde você mora\nPor 20 anos fiscais no total',
      not_allowed: 'Amortização do financiamento\nJuros anteriores à mudança',
    },
    hk_mpf: {
      title: 'Contribuições ao MPF',
      allowed: 'Sua contribuição obrigatória de 5%\nContribuições ao ORSO até o mesmo valor',
      not_allowed: 'Os 5% do empregador\nContribuições voluntárias comuns',
    },
    hk_vhis: {
      title: 'Seguro-saúde voluntário (VHIS)',
      allowed: 'Prêmios de plano VHIS certificado\nPlanos para cônjuge, filhos, pais ou irmãos',
      not_allowed:
        'Cobertura médica fora de um plano VHIS certificado\nParcela da apólice referente ao seguro de vida',
    },
    hk_annuity: {
      title: 'Renda vitalícia e MPF voluntário',
      allowed: 'Aportes na sua própria conta TVC\nPrêmios de renda vitalícia diferida certificada',
      not_allowed:
        'Contribuições voluntárias comuns ao MPF\nPlanos de renda vitalícia sem certificação',
    },
    hk_care_home: {
      title: 'Casa de repouso para os pais',
      allowed: 'Hospedagem, refeições e enfermagem em casa de repouso licenciada em Hong Kong',
      not_allowed:
        'Despesas médicas cobradas pela casa de repouso\nPai ou mãe por quem você também pede a dedução por dependente',
    },
    hk_fertility: {
      title: 'Tratamento de fertilidade',
      allowed:
        'Fertilização in vitro, exames e medicamentos relacionados em centro licenciado em Hong Kong, com comprovante assinado pelo centro',
      not_allowed: 'Tratamento fora de Hong Kong\nCongelamento de óvulos sem indicação médica',
    },
    hk_work_costs: {
      title: 'Despesas de trabalho',
      allowed:
        'Anuidade de uma entidade profissional exigida pelo emprego\nLavagem de uniforme obrigatório',
      not_allowed:
        'Transporte de ida e volta ao trabalho\nQualquer despesa reembolsada pelo empregador',
    },
    hk_let_interest: {
      title: 'Juros do imóvel alugado a terceiros',
      allowed: 'Juros do financiamento usado para comprar o imóvel que você aluga a terceiros',
      not_allowed:
        'Meses em que o imóvel ficou vazio ou você morou nele\nAmortização do financiamento',
    },
    hk_rental_expense: {
      title: 'Taxas e aluguéis incobráveis',
      allowed: 'Taxas pagas por você como proprietário\nAluguéis que não há mais como receber',
      not_allowed:
        'Reparos e taxas de administração, já cobertos pela dedução de um quinto do aluguel',
    },
    hk_donations: {
      title: 'Doações',
      allowed: 'Dinheiro doado a entidades da lista do IRD ou ao governo para fins beneficentes',
      not_allowed:
        'Bilhetes de rifas e ingressos para shows e bazares\nDoações que somam menos de HK$ 100 no ano todo',
    },
    vn_self: {
      title: 'Dedução pessoal',
      allowed: 'Todos os residentes com salário, pelo ano inteiro',
    },
    vn_dependants: {
      title: 'Dependentes',
      allowed: 'Cada dependente cadastrado, pelo ano inteiro',
    },
    vn_insurance: {
      title: 'Seguros obrigatórios',
      allowed: 'Contribuições para seguro social, saúde e seguro-desemprego descontadas do salário',
      not_allowed: 'Parte do empregador',
    },
    vn_medical: {
      title: 'Despesas médicas',
      allowed:
        'Tratamento no Vietnã que consta da lista do seguro-saúde, para você ou um dependente\nNota fiscal e relação de despesas do hospital',
      not_allowed:
        'Tratamento fora dessa lista ou no exterior\nParte paga pelo seguro ou empregador\nDeclaração com ajuste feito pelo empregador',
    },
    vn_tuition: {
      title: 'Mensalidades escolares',
      allowed:
        'Mensalidades da pré-escola à universidade ou de curso profissionalizante\nPara você ou um dependente, com nota fiscal',
      not_allowed:
        'Escolas no exterior e despesas além das mensalidades\nDeclaração com ajuste feito pelo empregador',
    },
    vn_pension_life: {
      title: 'Previdência e seguro de vida',
      allowed:
        'Planos de previdência voluntária e prêmios de seguro de vida\nO que o empregador paga por você também entra no limite',
      not_allowed: 'Cobertura de saúde e produtos de poupança',
    },
    vn_voluntary_insurance: {
      title: 'Seguro público voluntário',
      allowed:
        'Seguro social ou de saúde voluntário contratado por você\nSeguro de responsabilidade civil exigido pela profissão',
      not_allowed: 'Seguro-saúde privado\nParcela paga pelo governo',
    },
    vn_charity: {
      title: 'Doações',
      allowed:
        'Fundos beneficentes e de apoio aos estudos reconhecidos pelo governo\nLares para crianças, pessoas com deficiência ou idosos',
      not_allowed: 'Dinheiro doado diretamente a uma pessoa',
    },
    vn_hardship: {
      title: 'Desastres e doenças graves',
      allowed:
        'Reparos após incêndio, enchente ou acidente\nTratamento de doença grave da lista, após aprovação do fisco',
      not_allowed: 'Valores já incluídos nas despesas médicas\nParcela coberta pelo seguro',
    },
    kr_employment: {
      title: 'Dedução por trabalho assalariado',
      allowed: 'Todos os assalariados, conforme a faixa salarial',
    },
    kr_people: {
      title: 'Você e sua família',
      allowed:
        'Você e seu cônjuge, pais e filhos de baixa renda\nValor maior a partir dos 70 anos, por deficiência ou para pai ou mãe solo',
    },
    kr_family_credit: {
      title: 'Filhos e casamento',
      allowed:
        'Filhos nascidos até 2016\nNascimento, adoção ou casamento no ano, nos casos previstos em lei',
    },
    kr_pension: {
      title: 'Previdência nacional',
      allowed: 'Sua parte, conforme o informe de rendimentos',
      not_allowed: 'Parte do empregador',
    },
    kr_social: {
      title: 'Seguros de saúde e emprego',
      allowed: 'Sua parte dos seguros de saúde, cuidados prolongados e emprego',
      not_allowed: 'Parte do empregador',
    },
    kr_credit_card: {
      title: 'Cartão de crédito',
      allowed:
        'Gastos do dia a dia que ultrapassam um quarto do salário\nCartões do cônjuge, dos pais e dos filhos se eles tiverem baixa renda\nA partir de 2027, também passagens de ônibus e trem',
      not_allowed:
        'Contas de serviços públicos, impostos e carros novos\nMensalidades escolares, gastos no exterior ou cartão de irmão ou irmã',
    },
    kr_debit_card: {
      title: 'Débito e recibos em dinheiro',
      allowed:
        'Compras no débito e pagamentos em dinheiro com recibo (현금영수증)\nA partir de 2027, também passagens de ônibus e trem',
      not_allowed:
        'Contas de serviços públicos, impostos e carros novos\nValores já incluídos em aluguel ou seguro',
    },
    kr_culture: {
      title: 'Cultura e esporte',
      allowed: 'Livros, filmes, espetáculos e museus\nEntrada em academias e piscinas',
      not_allowed:
        'Aulas e treinos com personal trainer\nLivros comprados com cartão já incluído acima\nAlíquota maior em 2026 para salários acima de ₩ 70 milhões',
    },
    kr_market: {
      title: 'Mercados tradicionais',
      allowed: 'Compras em mercado tradicional registrado',
      not_allowed: 'Supermercados e lojas virtuais',
    },
    kr_transport: {
      title: 'Transporte público',
      allowed: 'Ônibus, metrô e trens',
      not_allowed: 'Táxis e passagens aéreas',
    },
    kr_housing_savings: {
      title: 'Poupança habitacional',
      allowed: 'Depósitos em conta 주택청약종합저축',
      not_allowed:
        'Conta encerrada antes do prazo\nFamília com imóvel próprio ou salário acima de ₩ 70 milhões',
    },
    kr_jeonse: {
      title: 'Empréstimo Jeonse',
      allowed: 'Amortização e juros do empréstimo para a caução',
      not_allowed: 'Empréstimo contratado mais de três meses após a mudança',
    },
    kr_mortgage: {
      title: 'Juros do financiamento imobiliário',
      allowed: 'Juros do financiamento em seu nome para seu único imóvel residencial',
      not_allowed:
        'Amortização do financiamento\nSegundo imóvel ou imóvel acima do limite de preço\nA partir de 2027, financiamento novo de imóvel onde você não mora',
    },
    kr_rent: {
      title: 'Aluguel mensal',
      allowed:
        'Aluguel de apartamento, officetel ou goshiwon onde você tem residência registrada\nComprovantes de transferência e contrato de aluguel\nA partir de 2027, jovens empregados recebem 17%, que não entra aqui',
      not_allowed:
        'Caução\nSalário acima de ₩ 80 milhões ou renda total de todas as fontes acima de ₩ 70 milhões\nImóvel de mais de 85 m² com preço oficial acima de ₩ 400 milhões\nAluguel já incluído nos gastos com cartão',
    },
    kr_umbrella: {
      title: 'Yellow Umbrella',
      allowed: 'Contribuições de autônomos ao 노란우산',
      not_allowed: 'Pagamentos em nome de outra pessoa',
    },
    kr_growth_fund: {
      title: 'Fundo nacional de crescimento',
      allowed: 'Aportes na conta 국민성장펀드 desde maio de 2026',
      not_allowed:
        'Valores resgatados em até três anos\nQuem teve mais de ₩ 20 milhões de juros e dividendos em um dos últimos três anos',
    },
    kr_medical_self: {
      title: 'Saúde de você, idosos 65+ e crianças',
      allowed:
        'Hospital e remédios para você, qualquer pessoa de 65 anos ou mais, crianças com menos de 6 anos em 1º de janeiro ou um parente com deficiência\nÓculos e centro pós-parto, até os seus limites',
      not_allowed: 'Valores reembolsados pelo seguro\nCirurgia estética e suplementos',
    },
    kr_medical_family: {
      title: 'Saúde dos demais familiares',
      allowed: 'Hospital e medicamentos para cônjuge, filhos e outras pessoas que você sustenta',
      not_allowed: 'Valores reembolsados pelo seguro\nCirurgia estética e suplementos',
    },
    kr_fertility: {
      title: 'Tratamento de fertilidade',
      allowed: 'Tratamento e medicamentos prescritos para infertilidade',
      not_allowed: 'Despesas pagas por programa público',
    },
    kr_education_self: {
      title: 'Sua educação',
      allowed:
        'Graduação, pós-graduação e formação profissional reconhecida\nPagamento do seu próprio financiamento estudantil',
      not_allowed: 'Cursos de idiomas e por lazer\nParte paga pelo empregador',
    },
    kr_education_school: {
      title: 'Escola e pré-escola',
      allowed:
        'Mensalidades, refeições e uniformes até o limite por filho\nPré-escola e aulas de arte ou esporte para os menores',
      not_allowed: 'Cursos particulares de reforço escolar',
    },
    kr_education_university: {
      title: 'Faculdade da família',
      allowed: 'Mensalidades de filho, cônjuge, irmão ou irmã, seja qual for a renda deles',
      not_allowed:
        'Pós-graduação de familiares\nParcela coberta por bolsa de estudos ou pelo empréstimo do próprio estudante',
    },
    kr_insurance: {
      title: 'Seguros',
      allowed: 'Seguros de vida, acidentes e automóvel para você ou um dependente',
      not_allowed: 'Seguros com poupança\nApólices de quem não é seu dependente',
    },
    kr_pension_savings: {
      title: 'Poupança para aposentadoria',
      allowed: 'Seus aportes em conta 연금저축',
      not_allowed: 'Conta do cônjuge',
    },
    kr_irp: {
      title: 'Conta de aposentadoria (IRP)',
      allowed:
        'Seus próprios aportes em um IRP ou plano DC\nA partir de 2027, jovens empregados recebem 15%, que não entra aqui',
      not_allowed: 'Parte do empregador',
    },
    kr_donations: {
      title: 'Doações',
      allowed: 'Entidades beneficentes registradas e contribuições sindicais',
      not_allowed: 'Associações de clãs e encontros de ex-alunos',
    },
    kr_hometown: {
      title: 'Doação a município de origem',
      allowed:
        'Doação feita por você a um município diferente daquele onde mora\nA partir de 2027, doar a algumas regiões rende mais, o que não entra aqui',
      not_allowed: 'Doação em nome de outra pessoa',
    },
    kr_political: {
      title: 'Doação política',
      allowed: 'Doação feita por você a um partido ou ao fundo de apoiadores dele',
      not_allowed: 'Doação de empresa',
    },
    th_expenses: {
      title: 'Despesas de trabalho',
      allowed: 'Salário e honorários de freelancer: metade do valor, até um limite',
    },
    th_senior: {
      title: '65 anos ou mais ou deficiência',
      allowed: 'Dedução aplicada primeiro sobre a renda',
    },
    th_self: {
      title: 'Dedução pessoal',
      allowed: 'Todos que entregam declaração',
    },
    th_spouse: {
      title: 'Cônjuge',
      allowed: 'Cônjuge legal sem renda ou incluído na declaração conjunta',
    },
    th_children: {
      title: 'Filhos',
      allowed: 'Valor maior do segundo filho em diante, para nascidos a partir de 2018',
    },
    th_parents: {
      title: 'Pais',
      allowed: 'Pais de baixa renda com 60 anos ou mais, uma única vez por pessoa',
    },
    th_disabled: {
      title: 'Dependentes com deficiência',
      allowed: 'Pessoas cuja carteira de pessoa com deficiência indica você como cuidador',
    },
    th_social: {
      title: 'Previdência social',
      allowed: 'Suas contribuições pelas seções 33, 39 ou 40',
      not_allowed: 'Parte do empregador',
    },
    th_provident_fund: {
      title: 'Fundo de previdência',
      allowed:
        'Suas contribuições para fundo de previdência ou fundo de professores da rede privada',
      not_allowed: 'Contribuições do empregador',
    },
    th_life: {
      title: 'Seguro de vida',
      allowed: 'Apólices tailandesas de dez anos ou mais',
      not_allowed:
        'Coberturas adicionais\nApólices que devolvem mais de um quinto do prêmio a cada ano',
    },
    th_health: {
      title: 'Seguro-saúde',
      allowed: 'Seu próprio seguro-saúde',
      not_allowed: 'Despesas médicas\nApólice de cônjuge ou filho',
    },
    th_parents_health: {
      title: 'Seguro-saúde dos pais',
      allowed:
        'Seguros de saúde de pais com baixa renda\nLimite único para todos, dividido com os irmãos que também pagam',
      not_allowed: 'Pais do seu cônjuge, se ele tiver renda',
    },
    th_rmf: {
      title: 'RMF',
      allowed: 'Cotas compradas este ano e mantidas por cinco anos e até você completar 55 anos',
      not_allowed: 'Cotas transferidas de fundo de previdência',
    },
    th_annuity: {
      title: 'Seguro de renda vitalícia',
      allowed:
        'Apólices de renda de dez anos ou mais que pagam a partir dos 55 anos\nPrimeiro usam o que sobrar do limite do seguro de vida',
      not_allowed: 'Seguro de vida comum',
    },
    th_nsf: {
      title: 'National Savings Fund',
      allowed: 'Suas contribuições ao กอช.',
      not_allowed: 'Contribuições do governo',
    },
    th_thai_esg: {
      title: 'Thai ESG',
      allowed: 'Cotas compradas até 31 de dezembro e mantidas pelo número de anos exigido',
      not_allowed: 'SSF e fundos comuns',
    },
    th_mortgage: {
      title: 'Juros do financiamento imobiliário',
      allowed:
        'Juros de empréstimo com garantia do imóvel onde você mora\nDivisão em partes iguais entre os devedores',
      not_allowed: 'Amortização do empréstimo',
    },
    th_maternity: {
      title: 'Pré-natal e parto',
      allowed: 'Consultas de rotina, medicamentos e parto, com recibos',
      not_allowed: 'Parte paga pela previdência social ou pelo seguro',
    },
    th_solar: {
      title: 'Energia solar no telhado',
      allowed: 'Um sistema residencial de até 10 kW ligado à rede, com nota fiscal e-Tax',
      not_allowed: 'Sistemas isolados da rede\nNotas fiscais em papel',
    },
    th_flood_home: {
      title: 'Reparos após enchente em casa',
      allowed:
        'Reparos e materiais após enchente a partir de 15 de maio em área declarada em situação de desastre',
      not_allowed: 'Móveis e eletrodomésticos que não sejam fixos\nDanos fora da área declarada',
    },
    th_flood_car: {
      title: 'Reparos após enchente no veículo',
      allowed:
        'Reparos de carro ou moto após enchente a partir de 15 de maio em área declarada em situação de desastre',
      not_allowed: 'Danos fora da área declarada',
    },
    th_new_home: {
      title: 'Construção de casa nova',
      allowed:
        'O que você pagou de 9 de abril de 2024 a 31 de dezembro de 2025 a um construtor registrado no IVA, no ano em que a casa fica pronta\nSó contam os milhões inteiros',
      not_allowed:
        'Tudo o que foi pago a partir de janeiro de 2026\nObras iniciadas fora desse período e reforma',
    },
    th_art: {
      title: 'Arte tailandesa',
      allowed:
        'Obras de artes visuais de artistas nacionais, Silpathorn ou registrados, com nota fiscal',
      not_allowed: 'Obras de outros artistas e lembranças',
    },
    th_political: {
      title: 'Doação a partido político',
      allowed:
        'Doações de cidadãos tailandeses a partido registrado\nA partir de 2027, só pelo e-Donation',
      not_allowed: 'Doações de empresas',
    },
    th_donations_double: {
      title: 'Doações que contam em dobro',
      allowed:
        'Escolas, universidades, hospitais públicos, entidades esportivas e fundações da lista\nSomente pelo e-Donation',
      not_allowed: 'Doação já incluída abaixo',
    },
    th_donations: {
      title: 'Outras doações',
      allowed: 'Templos, fundações e entidades beneficentes pelo e-Donation',
      not_allowed:
        'Recibos em papel dessas entidades desde janeiro de 2026\nDoações do cônjuge quando ele não tem renda',
    },
    jp_employment: {
      title: 'Dedução por trabalho assalariado',
      allowed: 'Todos os assalariados, conforme a tabela',
    },
    jp_basic: {
      title: 'Dedução básica',
      allowed: 'Para todos, com valor menor à medida que a renda aumenta',
    },
    jp_spouse: {
      title: 'Cônjuge',
      allowed: 'Cônjuge legal com salário baixo, se a sua renda for de até ¥ 10 milhões',
    },
    jp_relatives: {
      title: 'Dependentes',
      allowed:
        'Parentes de baixa renda com 16 anos ou mais\nValor maior dos 19 aos 22 anos e a partir dos 70',
    },
    jp_disability: {
      title: 'Deficiência',
      allowed:
        'Você, ou um cônjuge ou parente que você sustenta e que ganha até ¥ 1,36 milhão\nCertificado de deficiência ou, a partir dos 65 anos, reconhecimento do município',
    },
    jp_alone: {
      title: 'Pai ou mãe solo ou viúva',
      allowed: 'Quem cria um filho sem companheiro ou é viúva, com renda de até ¥ 5 milhões',
    },
    jp_working_student: {
      title: 'Estudante que trabalha',
      allowed: 'Estudantes com renda própria baixa',
    },
    jp_social: {
      title: 'Seguro social',
      allowed:
        'Seguros de previdência, saúde, cuidados e emprego pagos por você\nOs da sua família também, se você pagou',
      not_allowed: 'Prêmios descontados da aposentadoria ou pensão de um parente',
    },
    jp_ideco: {
      title: 'iDeCo',
      allowed: 'Suas contribuições debitadas no ano-calendário',
      not_allowed:
        'Aportes no iDeCo do cônjuge\nContribuições do seu empregador, que também reduzem o seu próprio limite',
    },
    jp_mutual_aid: {
      title: 'Ajuda mútua de pequenos negócios',
      allowed: 'Suas contribuições ao 小規模企業共済',
      not_allowed: 'Pagamentos em nome de outra pessoa',
    },
    jp_life: {
      title: 'Seguro de vida',
      allowed: 'Prêmios do certificado da seguradora para contratos a partir de 2012',
      not_allowed:
        'Dividendos da apólice recebidos por você\nSeguros com poupança de menos de cinco anos',
    },
    jp_life_medical: {
      title: 'Seguro de saúde e cuidados',
      allowed: 'Apólices hospitalares, contra câncer e de cuidados contratadas a partir de 2012',
      not_allowed: 'Seguro público de saúde, que entra acima',
    },
    jp_life_pension: {
      title: 'Seguro de previdência privada',
      allowed: 'Apólices com cláusula adicional de previdência (税制適格特約)',
      not_allowed: 'Rendas vitalícias variáveis sem essa cláusula',
    },
    jp_earthquake: {
      title: 'Seguro contra terremotos',
      allowed: 'Cobertura do imóvel onde você mora e dos seus pertences',
      not_allowed: 'Parcela do seguro contra incêndio',
    },
    jp_medical: {
      title: 'Despesas médicas',
      allowed:
        'Tratamento, medicamentos prescritos e atendimento odontológico dos familiares que moram com você\nTrem ou ônibus até o hospital',
      not_allowed: 'Exames de rotina e vitaminas\nGasolina e estacionamento',
    },
    jp_self_medication: {
      title: 'Automedicação',
      allowed: 'Medicamentos identificados como participantes do programa, comprados em farmácia',
      not_allowed:
        'Acumular com despesas médicas, pois só uma das duas deduções conta\nAno sem exame de rotina nem vacinação',
    },
    jp_casualty: {
      title: 'Desastres e furtos',
      allowed: 'Prejuízo com desastre ou furto após descontar o seguro',
      not_allowed: 'Fraude\nCasas de veraneio e objetos de valor',
    },
    jp_donations: {
      title: 'Furusato e outras doações',
      allowed:
        'Furusato nozei e doações a entidades aprovadas\nA maior parte do furusato nozei abate o imposto de residência do ano seguinte, que não aparece aqui',
      not_allowed:
        'Doações pelo sistema one-stop se você não entregar declaração\nPagamentos para conseguir vaga em escola',
    },
    jp_npo: {
      title: 'Doações a NPOs certificadas',
      allowed:
        'NPOs certificadas e entidades de interesse público quando o crédito for mais vantajoso que a dedução',
      not_allowed: 'Doações Furusato\nDoação já incluída acima',
    },
    jp_home_loan: {
      title: 'Crédito por financiamento da casa',
      allowed:
        'Saldo devedor no fim do ano, conforme o certificado do credor\nO excedente abate o imposto de residência, que não aparece aqui',
      not_allowed:
        'Empréstimos de familiares ou de menos de dez anos\nAno em que você não mora no imóvel',
    },
    tw_interest: {
      title: 'Juros bancários',
      allowed: 'Juros de depósitos bancários antes dos impostos',
      not_allowed:
        'Juros da caderneta de poupança dos correios\nJuros de títulos e letras, tributados na fonte',
    },
    tw_dividends: {
      title: 'Dividendos',
      allowed: 'Dividendos de empresas de Taiwan antes dos impostos',
      not_allowed: 'Dividendos do exterior',
    },
    tw_exemption: {
      title: 'Isenções',
      allowed:
        'Você, seu cônjuge e cada dependente\nValor maior a partir dos 70 anos e para seus filhos menores',
    },
    tw_standard: {
      title: 'Dedução padrão',
      allowed: 'Quem não tem deduções discriminadas de valor maior',
    },
    tw_salary: {
      title: 'Dedução sobre salários',
      allowed: 'Cada pessoa que recebe salário',
    },
    tw_savings: {
      title: 'Dedução de poupança',
      allowed: 'Juros de depósitos bancários da família',
    },
    tw_disability: {
      title: 'Deficiência',
      allowed: 'Qualquer pessoa da família com carteira de pessoa com deficiência',
    },
    tw_preschool: {
      title: 'Filhos em idade pré-escolar',
      allowed: 'Seus filhos de até 6 anos, com valor maior a partir do segundo',
    },
    tw_care: {
      title: 'Cuidados prolongados',
      allowed:
        'Grau de cuidados de 2 a 8 com uso dos serviços, 90 dias em casa de repouso ou direito a um cuidador estrangeiro\nAté que alguma parcela da renda seja tributada a 20%, ou os dividendos a 28%',
    },
    tw_living: {
      title: 'Diferença nas despesas básicas',
      allowed: 'Parcela das despesas básicas que as outras deduções não cobrem',
    },
    tw_rent: {
      title: 'Aluguel',
      allowed: 'Aluguel da sua casa ou da moradia de filho que estuda\nAlojamento estudantil',
      not_allowed:
        'Parte coberta por um subsídio de aluguel\nCasa usada para negócio, ou no exterior',
    },
    tw_tuition: {
      title: 'Mensalidades do ensino superior',
      allowed: 'Mensalidades de filho em universidade ou faculdade, inclusive no exterior',
      not_allowed:
        'Suas mensalidades ou as do cônjuge\nA universidade aberta e os três primeiros anos de um curso superior de cinco anos\nO que o governo pagou das mensalidades',
    },
    tw_social: {
      title: 'Seguro-saúde e seguro social',
      allowed:
        'Seguro nacional de saúde, de trabalho e de pensão nacional para você, cônjuge, pais e filhos',
      not_allowed: 'Parte do empregador',
    },
    tw_insurance: {
      title: 'Seguros de vida e saúde',
      allowed: 'Seguros de vida, saúde e acidentes até o limite por segurado',
      not_allowed: 'Seguros de carro e residência\nApólices de irmãos',
    },
    tw_medical: {
      title: 'Saúde e parto',
      allowed:
        'Hospitais e clínicas públicos ou conveniados ao seguro-saúde, para qualquer pessoa da família',
      not_allowed: 'Parte paga pelo seguro\nTratamentos estéticos e centros de cuidados pós-parto',
    },
    tw_mortgage: {
      title: 'Juros do financiamento imobiliário',
      allowed:
        'Juros do empréstimo bancário que comprou a sua casa, onde um de vocês está registado, acima da sua dedução de poupança',
      not_allowed: 'Empréstimos para reforma e consumo\nImóvel que você aluga a terceiros',
    },
    tw_disaster: {
      title: 'Perdas por desastre',
      allowed: 'Perdas por tufão, terremoto ou incêndio, com certificado do fisco',
      not_allowed: 'Parcela coberta pelo seguro ou por auxílio financeiro',
    },
    tw_charity: {
      title: 'Doações beneficentes',
      allowed: 'Entidades beneficentes, fundações e grupos culturais registrados',
      not_allowed: 'Doações a pessoas físicas\nGrupos sem registro',
    },
    tw_government: {
      title: 'Doações ao governo',
      allowed: 'Órgãos do governo e forças armadas',
      not_allowed: 'Entidades beneficentes privadas',
    },
    tw_political: {
      title: 'Doações políticas',
      allowed: 'Candidatos registrados, até NT$ 100.000 cada, partidos e grupos políticos',
      not_allowed: 'Partidos com menos de 1% dos votos na última eleição',
    },
    gb_interest: {
      title: 'Juros de poupança',
      allowed: 'Juros de bancos e sociedades de crédito imobiliário',
      not_allowed: 'Juros de ISA',
    },
    gb_dividends: {
      title: 'Dividendos',
      allowed: 'Dividendos de ações e fundos',
      not_allowed: 'Dividendos dentro de ISA ou plano de previdência',
    },
    gb_personal: {
      title: 'Personal Allowance',
      allowed: 'Para todos, com redução à medida que a renda ultrapassa £ 100.000',
    },
    gb_marriage: {
      title: 'Marriage Allowance',
      allowed:
        'Transferido pelo cônjuge ou parceiro de união civil se você paga a alíquota básica (na Escócia, até a intermediária)',
    },
    gb_blind: {
      title: 'Blind Person’s Allowance',
      allowed:
        'Quem tem registro de deficiência visual grave\nNa Escócia e na Irlanda do Norte, quem não consegue fazer um trabalho que exija visão',
    },
    gb_subscriptions: {
      title: 'Anuidades profissionais',
      allowed: 'Entidades da List 3 do HMRC, como um conselho de enfermagem',
      not_allowed: 'Associação vitalícia\nTaxas pagas pelo empregador',
    },
    gb_uniform: {
      title: 'Uniforme e ferramentas',
      allowed:
        'Valor fixo do HMRC para sua profissão ou gastos com lavagem e reparos pagos por você',
      not_allowed: 'Roupas comuns, mesmo que usadas só no trabalho',
    },
    gb_mileage: {
      title: 'Milhas a trabalho',
      allowed:
        'Valor do HMRC por milha até clientes ou outros locais de trabalho, menos o que o empregador pagou',
      not_allowed:
        'Trajeto de casa ao trabalho\nCombustível além do valor por milha ou carro da empresa\nValor integral acima de 10.000 milhas por ano. A partir daí, valem 25p ou 35p a partir de abril de 2027',
    },
    gb_travel: {
      title: 'Viagens e equipamentos de trabalho',
      allowed: 'Trens, hotéis e equipamentos exclusivamente para o trabalho',
      not_allowed: 'Trajeto de casa ao trabalho\nValores reembolsados pelo empregador',
    },
    gb_home_working: {
      title: 'Trabalho em casa',
      allowed: 'Valor fixo semanal se o empregador não oferece escritório que você possa usar',
      not_allowed: 'Trabalhar em casa por escolha própria',
    },
    gb_pension: {
      title: 'Contribuições à previdência',
      allowed: 'Contribuições para previdência individual feitas com salário já tributado',
      not_allowed:
        'Planos net pay e salary sacrifice, já descontados do salário\nParte do empregador\nTotal acima de £ 60.000 por ano se não houver limite disponível dos três anos anteriores',
    },
    gb_pension_gross: {
      title: 'Previdência sem abatimento',
      allowed: 'Contribuições a plano que não acrescenta o abatimento por conta própria',
      not_allowed: 'Valores que a instituição já complementou',
    },
    gb_finance: {
      title: 'Juros de imóveis alugados',
      allowed: 'Juros e taxas de financiamento de imóveis residenciais que você aluga a terceiros',
      not_allowed: 'Amortização do financiamento',
    },
    gb_eis: {
      title: 'Ações EIS',
      allowed: 'Ações novas com certificado EIS3',
      not_allowed: 'Ações do seu empregador',
    },
    gb_seis: {
      title: 'Ações SEIS',
      allowed: 'Ações novas com certificado SEIS3',
      not_allowed: 'Ações compradas de terceiros',
    },
    gb_vct: {
      title: 'Ações VCT',
      allowed: 'Ações novas de um Venture Capital Trust',
      not_allowed: 'Ações compradas de terceiros',
    },
    gb_gift_aid: {
      title: 'Doações pelo Gift Aid',
      allowed: 'Doações com declaração de Gift Aid',
      not_allowed: 'Ingressos para eventos, rifas e mercadorias',
    },
    gb_shares: {
      title: 'Doação de ações ou terrenos',
      allowed: 'Ações negociadas em bolsa ou terrenos no Reino Unido doados a entidade beneficente',
      not_allowed: 'Doações a clube esportivo',
    },
    ie_dividends: {
      title: 'Dividendos',
      allowed: 'Dividendos irlandeses antes da retenção de 25%. Esses 25% contam como imposto pago',
      not_allowed:
        'Dividendos do exterior, que entram em outras rendas\nJuros de depósitos e fundos irlandeses, tributados à parte',
    },
    ie_personal: {
      title: 'Crédito pessoal',
      allowed: 'Para todos, em dobro para casais com tributação conjunta',
    },
    ie_work_credit: {
      title: 'Créditos Employee e Earned Income',
      allowed: 'Cada um de vocês que recebe salário ou tem lucro',
    },
    ie_widowed: {
      title: 'Crédito por viuvez',
      allowed: 'Pessoa viúva sem o crédito de pai ou mãe solo',
    },
    ie_single_parent: {
      title: 'Crédito para pai ou mãe solo',
      allowed: 'Filho que mora com você e ampliação da faixa da alíquota padrão',
    },
    ie_home_carer: {
      title: 'Crédito por cuidados em casa',
      allowed:
        'Cônjuge que cuida de alguém em casa, quando o crédito compensa mais que a ampliação da faixa',
    },
    ie_incapacitated: {
      title: 'Filho com incapacidade',
      allowed: 'Cada filho permanentemente incapaz de se sustentar',
    },
    ie_relatives: {
      title: 'Parentes dependentes',
      allowed: 'Parentes de baixa renda que você sustenta',
    },
    ie_age: {
      title: 'Crédito por idade',
      allowed: 'Você ou seu cônjuge com 65 anos ou mais',
    },
    ie_blind: {
      title: 'Crédito por cegueira',
      allowed: 'Com atestado de oftalmologista',
    },
    ie_landlord: {
      title: 'Rental Income Relief',
      allowed: 'Um quinto do lucro com aluguéis, até um limite',
    },
    ie_health: {
      title: 'Despesas de saúde',
      allowed:
        'Clínico geral, especialistas, hospitais e medicamentos prescritos\nCoroas, tratamentos de canal e aparelhos ortodônticos, com Form Med 2',
      not_allowed:
        'Restaurações, limpeza dentária, exames de vista e óculos\nValores reembolsados pelo seguro',
    },
    ie_rent: {
      title: 'Aluguel',
      allowed: 'Sua moradia, ou a de filho estudante durante o período letivo',
      not_allowed: 'Caução e contas\nAluguéis com HAP ou RAS ou pagos a um parente',
    },
    ie_tuition: {
      title: 'Mensalidades do ensino superior',
      allowed: 'Mensalidades e contribuição estudantil\nSó conta a parcela acima de um valor anual',
      not_allowed: 'Taxas de matrícula e de exames\nParte paga por bolsa ou pelo empregador',
    },
    ie_mortgage: {
      title: 'Juros do financiamento imobiliário',
      allowed:
        'Quanto você pagou a mais de juros pela residência principal em relação a 2022\nSaldo devedor de € 80.000 a € 500.000 no fim de 2022',
      not_allowed: 'Imóvel alugado a terceiros\nTotal dos juros, pois só o aumento conta',
    },
    ie_employer_insurance: {
      title: 'Seguro-saúde do trabalho',
      allowed: 'Prêmio pago pelo empregador para você e sua família',
      not_allowed: 'Apólice paga por você, que já tem desconto',
    },
    ie_pension: {
      title: 'Contribuições à previdência',
      allowed: 'AVCs, PRSA ou RAC pagos por você',
      not_allowed:
        'Valores já descontados na folha antes dos impostos\nContribuições do empregador\nMy Future Fund',
    },
    ie_flat_rate: {
      title: 'Despesas de valor fixo',
      allowed: 'Valor fixo da sua profissão na lista da Revenue, como enfermagem ou ensino',
      not_allowed: 'Profissões fora da lista',
    },
    ie_remote: {
      title: 'Trabalho em casa',
      allowed: 'Energia, aquecimento e internet banda larga nos dias em que você trabalhou em casa',
      not_allowed: 'Notebooks e móveis\nParte paga pelo empregador',
    },
    ie_work_costs: {
      title: 'Outras despesas de trabalho',
      allowed: 'Registro obrigatório por lei, ferramentas e uniformes exigidos pelo trabalho',
      not_allowed: 'Trajeto de casa ao trabalho, cursos e contribuições sindicais',
    },
    ie_nursing_home: {
      title: 'Casa de repouso',
      allowed: 'Mensalidades que você paga por cuidados com enfermagem 24 horas',
      not_allowed: 'Parte do HSE no Fair Deal',
    },
    ie_carer: {
      title: 'Contratação de cuidador',
      allowed: 'Pessoa que você contrata para cuidar de parente incapacitado',
      not_allowed: 'Empregados domésticos\nDespesas pagas pelo HSE',
    },
    ie_income_protection: {
      title: 'Proteção de renda',
      allowed: 'Apólices aprovadas que substituem o salário em caso de doença',
      not_allowed: 'Prêmios já descontados na folha antes dos impostos',
    },
    ie_maintenance: {
      title: 'Pensão alimentícia',
      allowed: 'Pagamentos a ex-companheiro por ordem judicial ou escritura',
      not_allowed: 'Pagamentos para filhos\nPagamentos voluntários',
    },
    us_interest: {
      title: 'Juros e dividendos ordinários',
      allowed: 'Juros bancários e dividendos tributados pela sua alíquota normal',
      not_allowed: 'Juros de títulos municipais',
    },
    us_dividends: {
      title: 'Dividendos qualif. e ganhos longos',
      allowed: 'Campo 1b do 1099-DIV\nGanhos com bens mantidos por mais de um ano',
      not_allowed: 'Ganhos com bens mantidos por um ano ou menos',
    },
    us_standard: {
      title: 'Dedução padrão',
      allowed:
        'Quem não tem deduções discriminadas de valor maior\nValor maior a partir dos 65 anos ou em caso de cegueira',
    },
    us_senior: {
      title: 'Dedução para idosos',
      allowed: 'Você ou seu cônjuge com 65 anos ou mais, com valor menor para rendas mais altas',
    },
    us_se_half: {
      title: 'Metade do imposto de autônomo',
      allowed: 'Quem paga imposto sobre trabalho autônomo',
    },
    us_qbi: {
      title: 'Dedução da renda do negócio',
      allowed:
        'Um quinto do lucro do negócio\nDedução menor para quem não tem empregados e tem renda acima de cerca de $ 200.000 ($ 400.000 para casais), com redução maior em direito, saúde, consultoria ou finanças',
    },
    us_children: {
      title: 'Child Tax Credit',
      allowed:
        'Filhos menores de 17 anos com número da Social Security\nValor menor para outros dependentes',
    },
    us_earned_income: {
      title: 'Earned Income Credit',
      allowed:
        'Salários ou lucros mais baixos, principalmente para quem tem filhos\nSem filhos, dos 25 aos 64 anos\nVocê recebe mesmo sem imposto a pagar',
    },
    us_charity: {
      title: 'Doações',
      allowed:
        'Doações a entidade beneficente por cartão, cheque ou desconto em folha\nAlgumas contam mesmo sem discriminar as deduções',
      not_allowed: 'Doações a pessoas físicas ou campanhas políticas\nBilhetes de rifa',
    },
    us_goods: {
      title: 'Bens doados',
      allowed:
        'Roupas, móveis e outros bens doados a entidade beneficente, pelo valor atual\nAções que você tinha há mais de um ano, até 30% da sua renda',
      not_allowed: 'Seu tempo\nItens em mau estado',
    },
    us_mortgage: {
      title: 'Juros do financiamento imobiliário',
      allowed:
        'Juros sobre até $ 750.000 de empréstimo para comprar, construir ou melhorar sua casa',
      not_allowed:
        'Amortização do empréstimo\nEmpréstimos com garantia do imóvel usados para outros fins',
    },
    us_salt: {
      title: 'Impostos estaduais e locais',
      allowed: 'Imposto estadual sobre renda ou vendas e imposto predial',
      not_allowed: 'Impostos federais e sobre a folha de pagamento\nTaxas por serviços',
    },
    us_medical: {
      title: 'Despesas médicas',
      allowed: 'Médicos, dentistas, medicamentos prescritos e prêmios de seguro pagos por você',
      not_allowed: 'Cirurgia estética\nPrêmios descontados do salário antes dos impostos',
    },
    us_ira: {
      title: 'IRA tradicional',
      allowed: 'Contribuições referentes ao ano feitas até o prazo de entrega da declaração',
      not_allowed: 'Contribuições para Roth IRA e 401(k)',
    },
    us_student_loan: {
      title: 'Juros do financiamento estudantil',
      allowed: 'Juros do seu 1098-E',
      not_allowed: 'Amortização do financiamento\nEmpréstimos de familiares',
    },
    us_hsa: {
      title: 'Conta de poupança para saúde',
      allowed: 'Aportes feitos por você',
      not_allowed:
        'Aportes do empregador ou pela folha de pagamento\nMeses com cobertura do Medicare',
    },
    us_educator: {
      title: 'Despesas de educadores',
      allowed:
        'Material para sala de aula de professores e auxiliares, da primeira infância ao 12º ano',
      not_allowed: 'Ensino domiciliar',
    },
    us_se_health: {
      title: 'Seguro-saúde de autônomo',
      allowed: 'Prêmios para você e sua família',
      not_allowed: 'Meses em que você podia aderir a um plano no trabalho',
    },
    us_se_pension: {
      title: 'SEP IRA',
      allowed: 'Suas contribuições para um SEP IRA pelo seu negócio',
      not_allowed: 'Plano Roth\nContribuições para seus empregados, que são despesa do negócio',
    },
    us_solo_401k: {
      title: 'Solo 401(k)',
      allowed:
        'Suas contribuições como dono e como empregado, sem outros funcionários além do cônjuge',
      not_allowed: 'Plano Roth\nA parte do limite anual que você já usou no 401(k) de um emprego',
    },
    us_overtime: {
      title: 'Horas extras',
      allowed: 'Apenas o adicional de 50% da hora extra paga a 150%, no campo 12 do W-2',
      not_allowed: 'Pagamento de feriados\nHoras extras previstas apenas em contrato',
    },
    us_tips: {
      title: 'Gorjetas',
      allowed: 'Gorjetas em dinheiro ou cartão nas profissões da lista do IRS',
      not_allowed: 'Taxas de serviço automáticas\nGorjetas acima do lucro do seu próprio negócio',
    },
    us_car_loan: {
      title: 'Juros do financiamento de veículo',
      allowed: 'Carro novo de uso próprio montado nos EUA, com financiamento a partir de 2025',
      not_allowed: 'Carros usados ou em leasing',
    },
    us_child_care: {
      title: 'Cuidados de filhos e dependentes',
      allowed: 'Creche, babá ou acampamento diurno para você poder trabalhar',
      not_allowed:
        'Acampamentos com pernoite e mensalidades escolares\nParcela paga por uma FSA de cuidados',
    },
    us_college: {
      title: 'Faculdade, primeiros quatro anos',
      allowed:
        'Mensalidades, taxas e livros do curso para estudante com pelo menos metade da carga horária integral',
      not_allowed:
        'Moradia, alimentação e transporte\nUm pagamento além do seu imposto, para a maioria dos estudantes com menos de 24 anos',
    },
    us_learning: {
      title: 'Outros cursos',
      allowed: 'Mensalidades dos anos seguintes, de pós-graduação ou de capacitação profissional',
      not_allowed: 'Estudante pelo qual você já pede o crédito de faculdade',
    },
    us_saver: {
      title: 'Saver’s Credit',
      allowed: 'Suas contribuições para IRA ou 401(k) se você tem renda mais baixa',
      not_allowed: 'Estudantes em tempo integral e dependentes',
    },
    au_standard: {
      title: 'Dedução padrão',
      allowed: 'Para quem recebe salário, descontadas as despesas de trabalho que você deduz',
    },
    au_low_income: {
      title: 'Abatimento por baixa renda',
      allowed: 'Para rendas mais baixas, calculado pela ATO',
    },
    au_worker: {
      title: 'Abatimento Working Australians',
      allowed: 'Quem paga imposto sobre salário ou negócio',
    },
    au_senior: {
      title: 'Abatimento para idosos e aposentados',
      allowed: 'Quem atingiu a idade da Age Pension e tem renda mais baixa',
    },
    au_small_business: {
      title: 'Abatimento para pequenos negócios',
      allowed: 'Parte do imposto sobre o lucro do negócio',
    },
    au_zone: {
      title: 'Abatimento por zona',
      allowed: 'Residência habitual em zona remota\nA ATO acrescenta um valor por dependente',
    },
    au_home: {
      title: 'Trabalho em casa',
      allowed:
        'O valor por hora da ATO cobre energia, internet, telefone e material de escritório\nRegistro das horas e uma conta de cada despesa',
      not_allowed:
        'Aluguel e juros do financiamento imobiliário\nDeduzir telefone ou internet de novo',
    },
    au_car: {
      title: 'Carro a trabalho',
      allowed:
        'Viagens a clientes ou entre dois empregos, até 5.000 km por carro\nCom diário de bordo, pode contar mais conforme os custos reais do carro',
      not_allowed: 'Trajeto de casa ao trabalho\nCarro fornecido pelo empregador',
    },
    au_travel: {
      title: 'Viagens a trabalho',
      allowed: 'Voos, táxis e pedágios a trabalho\nHotel e refeições em viagens com pernoite',
      not_allowed: 'Trajeto de casa ao trabalho\nValores reembolsados pelo empregador',
    },
    au_clothing: {
      title: 'Roupa de trabalho e lavagem',
      allowed:
        'Uniforme com logotipo, botas de segurança e roupas de proteção\nLavagem dessas peças',
      not_allowed: 'Ternos e calças pretas comuns',
    },
    au_study: {
      title: 'Cursos para seu trabalho',
      allowed: 'Mensalidades e livros didáticos ligados ao trabalho atual',
      not_allowed:
        'Valores de HECS-HELP e pagamentos de empréstimos\nEstudos para mudar de carreira',
    },
    au_tools: {
      title: 'Ferramentas, telefone e outros',
      allowed:
        'Ferramentas e equipamentos na proporção do uso profissional\nItens mais caros, um pouco a cada ano',
      not_allowed: 'Tudo que o empregador pagou\nCuidados infantis e multas',
    },
    au_union: {
      title: 'Taxas sindicais e profissionais',
      allowed: 'Contribuições sindicais e anuidades profissionais\nContam além da dedução padrão',
      not_allowed: 'Mensalidades de clubes sociais',
    },
    au_tax_agent: {
      title: 'Agente fiscal',
      allowed: 'Honorários de agente registrado\nPrograma de declaração de imposto',
      not_allowed: 'Multas e juros da ATO',
    },
    au_super: {
      title: 'Super pessoal',
      allowed:
        'Aportes da sua conta bancária para seu próprio fundo\nO fundo confirmou o recebimento do seu aviso de intenção\nAcima de $ 250.000 de renda e super somados, outros 15% são cobrados à parte',
      not_allowed:
        'Salary sacrifice e parte do empregador\nA partir dos 67 anos, salvo se trabalhou 40 horas em 30 dias. A partir dos 75 anos, não conta em nenhum caso',
    },
    au_income_protection: {
      title: 'Proteção de renda',
      allowed: 'Cobertura que substitui o salário quando você não pode trabalhar',
      not_allowed: 'Cobertura de vida ou de doenças graves\nPrêmios pagos dentro do super',
    },
    au_investment_costs: {
      title: 'Despesas com investimentos',
      allowed: 'Juros de empréstimo usado para comprar ações\nTaxas de manutenção de conta',
      not_allowed: 'Taxa pelo primeiro plano de investimentos',
    },
    au_donations: {
      title: 'Doações',
      allowed: 'Entidades beneficentes com status DGR\nDoações pelo trabalho',
      not_allowed: 'Bilhetes de rifa e financiamento coletivo\nDoações a familiares',
    },
    au_political: {
      title: 'Doações políticas',
      allowed:
        'Doações e taxas de filiação a partidos registrados, até $ 1.500\nDoações a candidatos independentes, até $ 1.500',
      not_allowed: 'Doações feitas por empresa',
    },
    au_spouse_super: {
      title: 'Super para o cônjuge',
      allowed: 'Aportes feitos por você no fundo do cônjuge com renda já tributada',
      not_allowed: 'Divisão de contribuições que você já fez',
    },
    au_benefits: {
      title: 'Benefícios do governo',
      allowed: 'JobSeeker, Youth Allowance ou Austudy, também incluídos em outras rendas',
      not_allowed: 'Age Pension e benefícios familiares',
    },
    au_private_health: {
      title: 'Seguro-saúde privado',
      allowed: 'Prêmios de cobertura hospitalar ou adicional pagos sem o abatimento',
      not_allowed:
        'Prêmios que a seguradora já reduziu\nAdicional por adesão tardia e despesas médicas',
    },
    au_franking: {
      title: 'Franking credits',
      allowed: 'Créditos dos informes de dividendos, também incluídos em outras rendas',
      not_allowed:
        'Ações mantidas por menos de 45 dias, quando seus créditos chegam a $ 5.000 por ano',
    },
    ca_basic: {
      title: 'Valor pessoal básico',
      allowed: 'Para todos, com valor menor para rendas altas',
    },
    ca_employment: {
      title: 'Canada employment amount',
      allowed: 'Quem tem emprego',
    },
    ca_contributions: {
      title: 'CPP e EI',
      allowed: 'Parcela básica das suas contribuições no T4',
    },
    ca_cpp: {
      title: 'Adicional do CPP',
      allowed: 'Parcela adicional das suas contribuições ao CPP',
    },
    ca_spouse: {
      title: 'Valor por cônjuge',
      allowed: 'Companheiro com pouca ou nenhuma renda',
    },
    ca_eligible: {
      title: 'Dependente elegível',
      allowed: 'Um filho que mora com você, se você não tem companheiro',
    },
    ca_age: {
      title: 'Valor por idade',
      allowed: 'A partir dos 65 anos, com valor menor à medida que a renda aumenta',
    },
    ca_pension: {
      title: 'Valor por aposentadoria',
      allowed: 'Aposentadoria privada ou pagamentos de RRIF',
    },
    ca_disability: {
      title: 'Valor por deficiência',
      allowed: 'Quem tem T2201 aprovado e a parcela transferida por um filho',
    },
    ca_manitoba: {
      title: 'Benefício familiar de Manitoba',
      allowed: 'Você, um parceiro e seus filhos, menos conforme a renda cresce',
    },
    ca_saskatchewan: {
      title: 'Valores familiares de Saskatchewan',
      allowed: 'Cada filho menor de 18 anos\nVocê, a partir dos 65 anos',
    },
    ca_home_buyers: {
      title: 'Valor pela compra da casa própria',
      allowed:
        'A sua primeira casa, no ano em que a comprou\nUm só valor pela casa, partilhado por todos os que a compraram',
    },
    ca_workers_benefit: {
      title: 'Benefício para trabalhadores',
      allowed:
        'Salários ou lucros mais baixos, a partir dos 19 anos\nVocê recebe mesmo sem imposto a pagar',
    },
    ca_rrsp: {
      title: 'RRSP',
      allowed:
        'Seu RRSP ou um RRSP conjugal\nContribuições nos primeiros 60 dias do ano seguinte também contam',
      not_allowed: 'Depósitos em TFSA\nPagamentos do Home Buyers’ Plan',
    },
    ca_fhsa: {
      title: 'Poupança para o primeiro imóvel',
      allowed: 'Aportes no seu próprio FHSA até 31 de dezembro',
      not_allowed: 'Transferências de um RRSP',
    },
    ca_child_care: {
      title: 'Cuidados infantis',
      allowed:
        'Creche, babá ou acampamento diurno para você poder trabalhar\nQuem ganha menos no casal pede a dedução',
      not_allowed:
        'Propinas escolares e aulas de desporto\nUm familiar com menos de 18 anos como cuidador\nCuidados a uma criança de 17 anos',
    },
    ca_union: {
      title: 'Taxas sindicais e profissionais',
      allowed: 'Anuidades no campo 44 do T4 ou em recibo',
      not_allowed: 'Taxas de adesão e licenças',
    },
    ca_home_office: {
      title: 'Trabalho em casa',
      allowed:
        'Parcela de aluguel, energia, aquecimento e internet usada no trabalho\nO empregador assinou um T2200',
      not_allowed: 'Juros do financiamento imobiliário\nMóveis',
    },
    ca_moving: {
      title: 'Mudança a trabalho',
      allowed:
        'Nova casa pelo menos 40 km mais perto do novo emprego ou do local de estudo em tempo integral',
      not_allowed: 'Valores reembolsados pelo empregador',
    },
    ca_investment_costs: {
      title: 'Despesas com investimentos',
      allowed: 'Juros de empréstimo usado para gerar renda\nTaxas de contas tributáveis',
      not_allowed:
        'Taxas de RRSP, FHSA ou TFSA\nComissões de negociação\nEmpréstimo para algo que só pode render ganhos de capital',
    },
    ca_medical: {
      title: 'Despesas médicas',
      allowed:
        'Dentista, medicamentos prescritos, óculos e prêmios de seguro-saúde privado\nQualquer período de 12 meses que termine no ano',
      not_allowed: 'Academia e vitaminas\nValores reembolsados pelo plano',
    },
    ca_training: {
      title: 'Canada Training Credit',
      allowed:
        'Metade das mensalidades dos cursos, até o limite do aviso de apuração do imposto\nInforme esses valores também em Mensalidades',
      not_allowed: 'Quem tem menos de 26 ou mais de 65 anos',
    },
    ca_tuition: {
      title: 'Mensalidades',
      allowed: 'Mensalidades no T2202 ou em certificado do exterior',
      not_allowed: 'Livros e moradia\nParte paga pelo empregador',
    },
    ca_student_loan: {
      title: 'Juros do financiamento estudantil',
      allowed: 'Juros de financiamento estudantil do governo',
      not_allowed: 'Empréstimos bancários e linhas de crédito\nAmortização do financiamento',
    },
    ca_accessibility: {
      title: 'Acessibilidade em casa',
      allowed: 'Rampas, barras de apoio e chuveiros sem degrau',
      not_allowed: 'Reparos e eletrodomésticos\nGastos já incluídos nas despesas médicas',
    },
    ca_dividends: {
      title: 'Crédito sobre dividendos',
      allowed:
        'Crédito federal do T5 (campos 12 e 26)\nSua província também concede um crédito, que não entra aqui',
      not_allowed: 'Dividendos do exterior',
    },
    ca_educator: {
      title: 'Material escolar',
      allowed:
        'Material pago por professor ou educador infantil\nComputador ou impressora que a escola não forneceu',
      not_allowed: 'Móveis\nValores reembolsados pela escola',
    },
    ca_support_worker: {
      title: 'Crédito para cuidadores',
      allowed: 'Remuneração que o empregador certificou como trabalho de assistência pessoal',
      not_allowed: 'Remuneração de outros empregos',
    },
    ca_donations: {
      title: 'Doações',
      allowed: 'Entidades beneficentes registradas, com recibo oficial',
      not_allowed: 'Doações a pessoas físicas\nBilhetes de rifa',
    },
    ca_political: {
      title: 'Doações políticas',
      allowed: 'Partidos e candidatos federais, com recibo oficial',
      not_allowed: 'Partidos provinciais, que têm crédito próprio',
    },
    de_work_lump: {
      title: 'Dedução fixa para assalariados',
      allowed: 'Para quem recebe salário, descontadas as despesas de trabalho que você deduz',
    },
    de_special_lump: {
      title: 'Dedução fixa de despesas especiais',
      allowed: 'Quem não tem doações, gastos com cuidados infantis ou despesas semelhantes',
    },
    de_single_parent: {
      title: 'Dedução para pai ou mãe solo',
      allowed: 'Sem outro adulto em casa\nValor maior por filho adicional',
    },
    de_disability: {
      title: 'Dedução fixa por deficiência',
      allowed: 'Conforme o grau indicado no documento, em lugar dos gastos reais com cuidados',
    },
    de_carer: {
      title: 'Dedução fixa para cuidador',
      allowed: 'Cuidados não remunerados em casa, conforme o grau de cuidados',
    },
    de_students: {
      title: 'Filhos em formação',
      allowed: 'Filho adulto em formação que mora fora de casa',
    },
    de_children: {
      title: 'Deduções por filho',
      allowed:
        'Contam se a economia superar o benefício por filho, que nesse caso é compensado no cálculo',
    },
    de_commute: {
      title: 'Trajeto até o trabalho',
      allowed:
        'Só ida, por quilômetro completo e dia no escritório\nSem limite de carro próprio. De trem, ônibus ou bicicleta, até € 4.500 ou o valor das passagens se for maior',
      not_allowed: 'Trajeto de volta\nDias de trabalho em casa',
    },
    de_home_office: {
      title: 'Trabalho em casa',
      allowed: 'Lista dos dias em que você trabalhou principalmente em casa',
      not_allowed: 'Dias em que você também foi ao escritório, salvo se não tem mesa lá',
    },
    de_work_costs: {
      title: 'Equipamentos e cursos de trabalho',
      allowed: 'Notebook, cursos, candidaturas a vagas e viagens a trabalho',
      not_allowed: 'Roupas comuns\nValores reembolsados pelo empregador',
    },
    de_second_home: {
      title: 'Segunda moradia a trabalho',
      allowed: 'Aluguel e encargos, até € 1.000 por mês\nUma viagem para casa por semana',
      not_allowed: 'Residência principal com os pais sem participar das despesas',
    },
    de_union: {
      title: 'Contribuições sindicais',
      allowed: 'Contribuições ao sindicato, além da dedução fixa',
      not_allowed: 'Associações profissionais, que entram nas despesas de trabalho',
    },
    de_pension: {
      title: 'Previdência pública',
      allowed: 'Sua parte, na linha 23 do informe',
      not_allowed: 'Parte do empregador',
    },
    de_basisrente: {
      title: 'Basisrente (Rürup)',
      allowed: 'Suas contribuições para um plano de previdência básica certificado',
      not_allowed: 'Planos comuns de previdência privada',
    },
    de_health: {
      title: 'Seguro-saúde',
      allowed:
        'Cobertura obrigatória, linha 25\nCobertura privada básica, menos a parte do empregador',
      not_allowed: 'Adicionais como quarto privativo',
    },
    de_care: {
      title: 'Seguro de cuidados',
      allowed: 'Sua parte, na linha 26 do informe',
      not_allowed: 'Parte do empregador',
    },
    de_insurance: {
      title: 'Outros seguros',
      allowed:
        'Seguro-desemprego (linha 27)\nSeguros de responsabilidade civil, acidentes, invalidez e vida temporário',
      not_allowed: 'Seguros de bens da casa, proteção jurídica e casco do automóvel',
    },
    de_church_tax: {
      title: 'Imposto religioso pago',
      allowed: 'Total pago no ano, menos restituições',
      not_allowed: 'Imposto religioso sobre investimentos tributados à alíquota fixa',
    },
    de_childcare: {
      title: 'Cuidados infantis',
      allowed: 'Creche, babá ou cuidados após a escola, pagos por transferência',
      not_allowed: 'Refeições, aulas e esportes\nPagamento em dinheiro',
    },
    de_school: {
      title: 'Mensalidades escolares',
      allowed: 'Escola particular reconhecida na UE ou no EEE',
      not_allowed: 'Hospedagem e refeições\nUniversidades',
    },
    de_first_training: {
      title: 'Primeira graduação ou formação',
      allowed: 'Mensalidades, materiais e transporte da sua primeira formação',
      not_allowed: 'Formação posterior, que entra nas despesas de trabalho',
    },
    de_medical: {
      title: 'Despesas médicas',
      allowed:
        'Dentista, medicamentos prescritos, óculos e casa de repouso\nValor fixo de € 900 para viagens com grau 80, ou 70 com marca G; € 4.500 com aG, H, Bl ou TBl',
      not_allowed: 'Parte paga pelo seguro\nAlimentos dietéticos e despesas de divórcio',
    },
    de_support: {
      title: 'Sustento de parentes',
      allowed: 'Transferências bancárias a pais ou filho adulto em situação de necessidade',
      not_allowed:
        'Filho pelo qual você recebe benefício\nParcela da renda própria do dependente acima de € 624',
    },
    de_household: {
      title: 'Ajuda em casa',
      allowed: 'Serviços de limpeza, jardinagem ou cuidados pagos por transferência',
      not_allowed:
        'Materiais\nPagamento em dinheiro\nDe um ajudante em minijob, mais de € 2.550 por ano',
    },
    de_craftsmen: {
      title: 'Serviços de profissionais em casa',
      allowed: 'Mão de obra e deslocamento para serviços na sua casa',
      not_allowed: 'Materiais e construção nova\nObras com subsídios públicos',
    },
    de_energy: {
      title: 'Reforma para eficiência energética',
      allowed:
        'O custo total do isolamento, das janelas ou do aquecimento: indique-o de novo em cada um dos três anos, seis sétimos dele no terceiro, no máximo € 171.428\nA sua casa própria, com mais de 10 anos',
      not_allowed: 'Imóvel alugado a terceiros\nObras com subsídios públicos',
    },
    de_energy_2027: {
      title: 'Reforma para eficiência energética',
      allowed:
        'O custo total do isolamento, das janelas ou do aquecimento: indique-o de novo em cada um dos três anos\nA sua casa própria, com mais de 10 anos',
      not_allowed: 'Imóvel alugado a terceiros\nObras com subsídios públicos',
    },
    de_donations: {
      title: 'Doações',
      allowed: 'Entidades beneficentes, igrejas e fundações',
      not_allowed: 'Mensalidades de clubes esportivos\nBilhetes de loteria',
    },
    de_party: {
      title: 'Doações a partidos',
      allowed: 'Doações e contribuições a partido político',
      not_allowed: 'Partidos excluídos do financiamento público',
    },
    fr_ten: {
      title: '10% para despesas de trabalho',
      allowed: 'Todos os assalariados, cada um separadamente',
    },
    fr_pension_ten: {
      title: '10% sobre aposentadorias e pensões',
      allowed: 'Aposentadorias, pensões e pensão alimentícia recebida',
    },
    fr_elder: {
      title: 'Mais de 65 anos ou deficiência',
      allowed: 'Cada um de vocês que tenha renda modesta',
    },
    fr_family: {
      title: 'Quociente familiar',
      allowed:
        'Meia cota para cada um dos dois primeiros filhos e uma cota inteira por filho a partir do terceiro\nValor maior por deficiência ou para quem cria os filhos sem companheiro',
    },
    fr_rebate: {
      title: 'Abatimento para imposto baixo',
      allowed: 'Quem tem pouco imposto a pagar (décote)',
    },
    fr_real_costs: {
      title: 'Despesas reais de trabalho',
      allowed:
        'Trajeto até o trabalho conforme a tabela oficial\nRefeições fora de casa, roupas de trabalho e cursos',
      not_allowed:
        'Mais de 40 km por trecho sem justificativa\nValores reembolsados pelo empregador',
    },
    fr_home_help: {
      title: 'Ajuda em casa',
      allowed: 'Limpeza, aulas particulares ou cuidados infantis na sua casa',
      not_allowed:
        'Pagamento em dinheiro\nCrédito já descontado da fatura\nMais de € 5.000 em jardinagem, € 3.000 em suporte de informática ou € 500 em pequenos reparos',
    },
    fr_childcare: {
      title: 'Cuidados infantis fora de casa',
      allowed: 'Creche, babá registrada ou cuidados após a escola',
      not_allowed: 'Refeições\nFilhos com 6 anos ou mais em 1º de janeiro',
    },
    fr_plan: {
      title: 'Plano de previdência (PER)',
      allowed: 'Suas contribuições voluntárias',
      not_allowed:
        'Contribuições a partir dos 70 anos\nContribuições que você optou por não deduzir',
    },
    fr_maintenance: {
      title: 'Pensão alimentícia',
      allowed:
        'Filho que mora com o outro responsável\nPai ou mãe em situação de necessidade ou ex-cônjuge por decisão judicial',
      not_allowed: 'Guarda compartilhada\nDespesas com visitas',
    },
    fr_adult_child: {
      title: 'Sustento de filhos adultos',
      allowed: 'Aluguel, alimentação e transferências para filho em situação de necessidade',
      not_allowed: 'Filho incluído na sua declaração',
    },
    fr_union: {
      title: 'Contribuições sindicais',
      allowed:
        'Sindicatos de empregados e aposentados, até 1% do salário ou da aposentadoria de cada filiado',
      not_allowed: 'Quotas que já conta nas despesas reais de trabalho',
    },
    fr_sme: {
      title: 'Ações de pequenas empresas',
      allowed: 'Ações novas de empresa de capital fechado, compradas com dinheiro',
      not_allowed: 'Ações negociadas em bolsa\nAções revendidas em até cinco anos',
    },
    fr_gifts_aid: {
      title: 'Doações a entidades assistenciais',
      allowed:
        'Refeições, cuidados ou moradia gratuitos para pessoas necessitadas\nAjuda a vítimas de violência doméstica',
      not_allowed: 'Doações com benefício em troca',
    },
    fr_gifts: {
      title: 'Outras doações',
      allowed: 'Pesquisa, artes, esportes, religião e outras causas beneficentes',
      not_allowed: 'Compras e bilhetes de rifa',
    },
    fr_party: {
      title: 'Partidos políticos',
      allowed: 'Contribuições de filiados e doações por cartão ou transferência',
      not_allowed: 'Pagamento em dinheiro',
    },
    fr_care_home: {
      title: 'Casa de repouso',
      allowed: 'Hospedagem e cuidados de alguém incluído na sua declaração',
      not_allowed: 'Atendimento médico\nConta do pai ou da mãe, que entra como pensão alimentícia',
    },
    nl_general: {
      title: 'Crédito geral de imposto',
      allowed: 'Para todos, com valor menor à medida que a renda aumenta',
    },
    nl_labour: {
      title: 'Crédito pelo trabalho',
      allowed: 'Quem recebe salário ou tem lucro',
    },
    nl_parent: {
      title: 'Crédito para pais que trabalham',
      allowed: 'Filho menor de 12 anos em casa\nSó para quem ganha menos no casal',
    },
    nl_elderly: {
      title: 'Crédito para idosos',
      allowed: 'A partir da idade de aposentadoria pública, com valor menor para rendas mais altas',
    },
    nl_elderly_single: {
      title: 'Crédito para idosos sem parceiro',
      allowed: 'Quem recebe aposentadoria pública de pessoa sem parceiro',
    },
    nl_self_employed: {
      title: 'Dedução para autônomos',
      allowed: 'Pelo menos 1.225 horas dedicadas ao negócio\nValor maior para iniciantes',
    },
    nl_small_business: {
      title: 'Isenção para pequenos negócios',
      allowed: 'Uma parcela do lucro de cada negócio',
    },
    nl_mortgage: {
      title: 'Juros do financiamento imobiliário',
      allowed:
        'Juros do empréstimo da casa onde mora, no máximo durante 30 anos\nEmpréstimos desde 2013 só se os pagar mês a mês\nNotário, avaliação e aconselhamento para o empréstimo',
      not_allowed: 'Amortização do financiamento\nCorretagem imobiliária e despesas de reforma',
    },
    nl_commute: {
      title: 'Transporte público ao trabalho',
      allowed:
        'Valor da tabela de transporte para sua distância e seus dias de trabalho, menos a parte paga pelo empregador',
      not_allowed: 'Carro ou bicicleta\nMenos de 10 km por trecho',
    },
    nl_annuity: {
      title: 'Previdência privada (lijfrente)',
      allowed: 'Aportes em conta ou apólice de renda vitalícia dentro do limite disponível',
      not_allowed: 'Contribuições à previdência pelo empregador\nPoupança comum',
    },
    nl_disability: {
      title: 'Seguro por incapacidade',
      allowed: 'Cobertura privada que paga renda periódica',
      not_allowed: 'Cobertura paga em parcela única\nPrêmios pagos por meio do empregador',
    },
    nl_medical: {
      title: 'Médicos e dentistas',
      allowed: 'Tratamento que o seguro-saúde não cobre',
      not_allowed:
        'Prêmios de seguro-saúde e franquia (eigen risico)\nValores que poderiam ter sido reembolsados',
    },
    nl_medicine: {
      title: 'Remédios, aparelhos e transporte',
      allowed:
        'Medicamentos prescritos, aparelhos auditivos e deslocamentos até o médico\nO valor fixado para uma dieta prescrita\nAjuda em casa por motivo de doença, com nota fiscal; acima de cerca de € 40.000 de renda, só o que passar de 1 a 3% dessa renda',
      not_allowed: 'Óculos, cadeiras de rodas e scooters de mobilidade\nPrêmios de seguro-saúde',
    },
    nl_gifts: {
      title: 'Doações avulsas',
      allowed:
        'Transferências a entidade beneficente com status ANBI\nUma ANBI cultural conta 1,25 vez: informe o valor já aumentado, até € 1.250 a mais',
      not_allowed: 'Dinheiro em espécie e bilhetes de loteria',
    },
    nl_gifts_periodic: {
      title: 'Doações por acordo escrito',
      allowed:
        'O mesmo valor todos os anos durante pelo menos cinco anos, por acordo escrito com uma ANBI ou um clube de 25 membros ou mais',
      not_allowed: 'Doações anteriores à assinatura',
    },
    nl_alimony: {
      title: 'Pensão para ex-cônjuge',
      allowed: 'Pagamentos a ex-cônjuge',
      not_allowed: 'Pensão dos filhos\nHonorários de advogado',
    },
    nl_weekend_care: {
      title: 'Cuidados de parente com deficiência',
      allowed:
        'Dias em que um filho, um irmão, uma irmã ou alguém sob sua tutela, de 21 anos ou mais e que vive em uma instituição, fica na sua casa\nBuscar e levar de carro, € 0,25 por km',
      not_allowed: 'Despesas reembolsadas',
    },
    es_savings: {
      title: 'Juros, dividendos e ganhos',
      allowed: 'Tributados por tabela própria',
      not_allowed: 'Perdas que você ainda não compensou',
    },
    es_flat_costs: {
      title: 'Despesas fixas de trabalho',
      allowed: 'Todos os assalariados\nValor maior para quem tem deficiência',
    },
    es_work_cut: {
      title: 'Redução para salários mais baixos',
      allowed: 'Salário mais baixo, com pouca renda de outras fontes',
    },
    es_joint: {
      title: 'Declaração conjunta',
      allowed: 'Casal ou pai ou mãe solo com filhos',
    },
    es_minimum: {
      title: 'Mínimo pessoal e familiar',
      allowed:
        'Você, seus filhos e pais que moram com você\nValor maior a partir dos 65 anos ou em caso de deficiência',
    },
    es_low_wage: {
      title: 'Crédito para salários baixos',
      allowed: 'Salário próximo ao mínimo',
    },
    es_maternity: {
      title: 'Crédito por maternidade',
      allowed: 'Cada filho menor de 3 anos\nVocê recebe mesmo sem imposto a pagar',
    },
    es_large_family: {
      title: 'Crédito para família numerosa',
      allowed:
        'Famílias com título oficial enquanto você trabalha ou recebe benefício\nMetade para cada um se ambos os pais pedirem o crédito\nVocê recebe mesmo sem imposto a pagar',
    },
    es_social: {
      title: 'Previdência social',
      allowed: 'Suas contribuições, conforme o informe',
      not_allowed: 'Contribuições do empregador',
    },
    es_union: {
      title: 'Contribuições sindicais',
      allowed: 'Filiação a sindicato',
      not_allowed: 'Contribuições a partido político',
    },
    es_college: {
      title: 'Anuidades de conselho profissional',
      allowed: 'Taxas obrigatórias para exercer sua profissão',
      not_allowed: 'Associações voluntárias e cursos',
    },
    es_legal: {
      title: 'Ação contra o empregador',
      allowed: 'Advogado em caso de demissão ou cobrança de salário',
      not_allowed: 'Divórcio e outros processos pessoais',
    },
    es_pension: {
      title: 'Plano de previdência',
      allowed: 'Suas contribuições para plano de previdência ou PPA',
      not_allowed: 'Seguro de vida comum ou seguro com poupança',
    },
    es_company_plan: {
      title: 'Plano de previdência da empresa',
      allowed:
        'Sua contrapartida no plano da empresa e a parte do empregador se estiver incluída no salário',
      not_allowed: 'Valores acima da contrapartida',
    },
    es_maintenance: {
      title: 'Pensão para ex-cônjuge',
      allowed: 'Pagamentos fixados pela Justiça',
      not_allowed: 'Pensão dos filhos\nPagamentos voluntários',
    },
    es_rent: {
      title: 'Aluguel',
      allowed: 'Imóvel onde você mora, com contrato\nTransferências como comprovante',
      not_allowed:
        'Segundo imóvel ou casa de veraneio\nSe sua família tiver imóvel residencial num raio de 50 km',
    },
    es_insulation: {
      title: 'Obras de isolamento térmico',
      allowed:
        'Obras que reduzem a necessidade de aquecimento e refrigeração\nCertificados energéticos de antes e depois',
      not_allowed: 'Pagamento em dinheiro\nCaldeiras a combustíveis fósseis',
    },
    es_energy: {
      title: 'Reforma para eficiência energética',
      allowed: 'Obras que reduzem o consumo de energia em 30% ou atingem a classe A ou B',
      not_allowed: 'Pagamento em dinheiro\nObras já incluídas em isolamento térmico',
    },
    es_building: {
      title: 'Reforma do edifício',
      allowed: 'Sua parte nas obras de eficiência energética do edifício inteiro',
      not_allowed: 'Pagamento em dinheiro\nObras só no seu apartamento',
    },
    es_solar: {
      title: 'Painéis solares',
      allowed: 'Painéis na sua própria casa e baterias instaladas junto com eles',
      not_allowed: 'Instalação já incluída nas obras de eficiência energética',
    },
    es_solar_building: {
      title: 'Painéis solares compartilhados',
      allowed: 'Sua parte dos painéis que o prédio instalou para as moradias',
      not_allowed: 'Instalação já incluída nas obras de eficiência energética',
    },
    es_electric_car: {
      title: 'Carro elétrico',
      allowed:
        'Carro elétrico ou híbrido plug-in novo para uso próprio, comprado ou com um quarto pago até o fim de 2026',
      not_allowed: 'Carros usados e carros da empresa',
    },
    es_charger: {
      title: 'Ponto de recarga',
      allowed: 'Carregador residencial com nota fiscal do instalador',
      not_allowed: 'Carregador para o negócio',
    },
    es_startup: {
      title: 'Ações de startup',
      allowed: 'Ações novas de empresa recente de capital fechado',
      not_allowed: 'Ações negociadas em bolsa\nParticipação familiar acima de 40%',
    },
    es_old_mortgage: {
      title: 'Imóvel comprado antes de 2013',
      allowed: 'Amortização, juros e seguros vinculados ao financiamento',
      not_allowed: 'Imóvel comprado a partir de 2013\nSe você nunca pediu a dedução antes de 2013',
    },
    es_donations: {
      title: 'Doações',
      allowed: 'Entidades beneficentes, fundações e universidades',
      not_allowed: 'Doações ou vaquinhas para uma pessoa',
    },
    es_party: {
      title: 'Filiação partidária',
      allowed: 'Contribuições de filiado a partido político',
      not_allowed: 'Contribuições sindicais',
    },
    es_regional: {
      title: 'Créditos regionais',
      allowed:
        'Crédito da sua região a que você tem direito, como aluguel para jovens, creche, livros escolares ou nascimento',
      not_allowed: 'Créditos de outra região',
    },
    es_nursery: {
      title: 'Creche',
      allowed: 'Matrícula, mensalidades e refeições em instituição autorizada',
      not_allowed: 'Parte paga com vales ou auxílio\nMeses de frequência parcial',
    },
    it_work: {
      title: 'Crédito por trabalho ou pensão',
      allowed:
        'Quem recebe salário, aposentadoria ou pensão ou tem negócio, com valor menor à medida que a renda aumenta',
    },
    it_wedge: {
      title: 'Crédito adicional para empregados',
      allowed: 'Empregados de renda média',
    },
    it_spouse: {
      title: 'Cônjuge',
      allowed: 'Marido, esposa ou parceiro de união civil com baixa renda',
    },
    it_children: {
      title: 'Filhos de 21 a 29 anos',
      allowed:
        'Filhos de baixa renda\nPara os mais novos, o INPS paga o benefício familiar em vez do crédito',
    },
    it_parents: {
      title: 'Pais que moram com você',
      allowed: 'Pais e avós de baixa renda que moram com você',
    },
    it_tenant: {
      title: 'Crédito para inquilinos',
      allowed:
        'Contrato registrado de aluguel da residência principal\nVocê recebe mesmo sem imposto a pagar',
    },
    it_medical: {
      title: 'Despesas médicas',
      allowed:
        'Consultas, exames, dentista e medicamentos com seu código fiscal no recibo\nTambém para familiares que você sustenta',
      not_allowed:
        'Hospedagem em casa de repouso\nValores reembolsados pelo fundo de saúde do trabalho',
    },
    it_mortgage: {
      title: 'Juros do financiamento imobiliário',
      allowed:
        'Juros e custos notariais do empréstimo da sua residência principal, a sua parte se pediram juntos\nUma casa onde passou a morar no prazo de um ano após a compra',
      not_allowed: 'Segundo imóvel\nTaxas de cartório da compra',
    },
    it_renovation: {
      title: 'Reforma da residência principal',
      allowed:
        'O custo total da obra: indique-o de novo em cada um dos dez anos\nPago com a transferência especial (bonifico parlante)',
      not_allowed: 'Manutenção comum do seu apartamento\nPagamento em dinheiro ou cartão',
    },
    it_renovation_other: {
      title: 'Reforma de outros imóveis',
      allowed: 'O custo total da obra: indique-o de novo em cada um dos dez anos',
      not_allowed: 'Manutenção comum do seu apartamento\nPagamento em dinheiro ou cartão',
    },
    it_furniture: {
      title: 'Móveis e eletrodomésticos',
      allowed:
        'Comprados para uma casa que renova: indique de novo o custo total em cada um dos dez anos',
      not_allowed:
        'Sem reforma\nPagamento em dinheiro\nGrandes eletrodomésticos comprados a partir de 2027',
    },
    it_furniture_old: {
      title: 'Móveis comprados antes de 2024',
      allowed:
        'Para uma casa que você reformou: indique de novo o custo total em cada um dos dez anos\nAté € 8.000 em 2023, € 10.000 em 2022, € 16.000 em 2021 e € 10.000 antes',
      not_allowed: 'Sem reforma\nPagamento em dinheiro',
    },
    it_school: {
      title: 'Escola',
      allowed:
        'Mensalidades, cantina, excursões e transporte escolar da pré-escola ao ensino médio',
      not_allowed: 'Creche\nLivros e material escolar',
    },
    it_creche: {
      title: 'Creche',
      allowed: 'Mensalidades de filhos menores de 3 anos',
      not_allowed: 'Ano em que o INPS paga o bônus de creche',
    },
    it_sport: {
      title: 'Esporte dos filhos',
      allowed: 'Clube, academia ou piscina para filhos de 5 a 18 anos',
      not_allowed: 'Roupas e equipamentos\nEsportes para adultos',
    },
    it_university: {
      title: 'Universidade',
      allowed:
        'Mensalidades de universidade pública\nUniversidade particular até o limite anual da área de estudo',
      not_allowed: 'Aluguel e livros',
    },
    it_student_rent: {
      title: 'Aluguel de estudante',
      allowed:
        'Contrato de aluguel para estudante de universidade a mais de 100 km, em outra província',
      not_allowed: 'Caução, condomínio e taxas da imobiliária',
    },
    it_transport: {
      title: 'Passes de transporte',
      allowed: 'Passes mensais e anuais, inclusive para a família',
      not_allowed: 'Passagens avulsas',
    },
    it_insurance: {
      title: 'Seguros de vida e acidentes',
      allowed: 'Cobertura por morte ou invalidez permanente',
      not_allowed: 'Seguro de carro\nSeguros com poupança',
    },
    it_vet: {
      title: 'Veterinário',
      allowed: 'Consultas, cirurgias e medicamentos para seus animais de estimação',
      not_allowed: 'Ração',
    },
    it_carer: {
      title: 'Cuidador',
      allowed: 'Remuneração de quem cuida de pessoa sem autonomia, com atestado médico',
      not_allowed: 'Cuidados infantis e limpeza',
    },
    it_donations: {
      title: 'Doações',
      allowed: 'Entidades beneficentes registradas (ETS), por cartão ou transferência',
      not_allowed: 'Pagamento em dinheiro\nA mesma doação já deduzida da renda',
    },
    it_volunteers: {
      title: 'Entidades de voluntariado',
      allowed: 'Organizações de voluntariado registradas, por cartão ou transferência',
      not_allowed: 'Pagamento em dinheiro',
    },
    it_aid: {
      title: 'Desastres e ajuda humanitária',
      allowed: 'Entidades reconhecidas e campanhas do governo',
      not_allowed: 'Pagamento em dinheiro',
    },
    it_party: {
      title: 'Partidos políticos',
      allowed: 'Partidos registrados, por cartão ou transferência',
      not_allowed: 'Pagamento em dinheiro\nFiliação a sindicato',
    },
    it_pension_fund: {
      title: 'Fundo de previdência',
      allowed: 'Contribuições suas e do empregador para fundo de previdência',
      not_allowed: 'Valores que o empregador já deduziu do salário',
    },
    it_contributions: {
      title: 'Contribuições sociais',
      allowed:
        'INPS de autônomos, contribuições voluntárias e recolhimento referente aos anos de graduação',
      not_allowed: 'INPS já descontado do salário',
    },
    it_domestic: {
      title: 'Empregados domésticos',
      allowed: 'Parte do empregador no INPS de faxineiro, babá ou cuidador',
      not_allowed: 'Salários desses empregados',
    },
    it_church: {
      title: 'Igrejas',
      allowed: 'Doações a fundos de sustento do clero de igrejas reconhecidas',
      not_allowed: 'Coletas em dinheiro',
    },
    pt_specific: {
      title: 'Dedução específica',
      allowed: 'Quem recebe salário ou pensão, ou o valor das contribuições se for maior',
    },
    pt_subsistence: {
      title: 'Mínimo de existência',
      allowed: 'Rendimentos próximos ao salário mínimo',
    },
    pt_jovem: {
      title: 'IRS Jovem',
      allowed: 'Parte dos rendimentos do trabalho, conforme o ano do benefício',
    },
    pt_children: {
      title: 'Dependentes',
      allowed: 'Cada filho de até 25 anos, com valor maior para os mais novos',
    },
    pt_parents: {
      title: 'Ascendentes em casa',
      allowed: 'Pais e avós que recebem a pensão mínima e moram com você',
    },
    pt_disability: {
      title: 'Deficiência',
      allowed: 'Você ou seus familiares com incapacidade de 60% ou mais',
    },
    pt_general: {
      title: 'Despesas gerais familiares',
      allowed:
        'Supermercado, eletricidade, água, telefone, combustível e roupas, com seu NIF na fatura',
      not_allowed: 'Faturas sem seu NIF\nCompras para a atividade profissional',
    },
    pt_health: {
      title: 'Despesas de saúde',
      allowed: 'Médicos, dentistas, farmácia e seguros de saúde',
      not_allowed:
        'Valores reembolsados pela seguradora\nProdutos com IVA de 23% sem receita médica',
    },
    pt_education: {
      title: 'Despesas de formação e educação',
      allowed:
        'Mensalidades de creche, escola e universidade, manuais escolares e refeições escolares',
      not_allowed: 'Material de papelaria e computadores',
    },
    pt_student_rent: {
      title: 'Renda de estudante deslocado',
      allowed:
        'Estudante de até 25 anos a mais de 50 km de casa, com contrato de arrendamento para estudante',
      not_allowed: 'Renda que você também deduz pela sua habitação',
    },
    pt_rent: {
      title: 'Rendas de habitação permanente',
      allowed: 'Contrato de arrendamento registrado da habitação onde você mora',
      not_allowed:
        'Uma segunda habitação\nA parte paga por um subsídio\nJuros do crédito à habitação também: só conta o maior dos dois',
    },
    pt_loan: {
      title: 'Juros de dívidas da habitação',
      allowed: 'Crédito à habitação contratado até o fim de 2011',
      not_allowed: 'Amortização do empréstimo\nEmpréstimos contratados depois dessa data',
    },
    pt_invoice_vat: {
      title: 'Dedução pela exigência de fatura',
      allowed:
        'Valor indicado no e-Fatura para restaurantes, oficinas, cabeleireiros, academias, veterinários e passes de transporte',
      not_allowed: 'Preço total da compra\nFaturas sem seu NIF',
    },
    pt_ppr: {
      title: 'Planos de poupança-reforma (PPR)',
      allowed: 'Suas entregas para um PPR',
      not_allowed: 'Entregas após a aposentadoria',
    },
    pt_care_home: {
      title: 'Encargos com lares',
      allowed: 'Lar, centro de dia ou apoio domiciliário para você ou familiares de baixa renda',
      not_allowed: 'Despesas médicas, que entram em saúde',
    },
    pt_alimony: {
      title: 'Pensões de alimentos',
      allowed: 'Pagamentos fixados por decisão judicial ou acordo homologado',
      not_allowed: 'Filho que você também inclui como dependente',
    },
    pt_domestic: {
      title: 'Retribuição do trabalho doméstico',
      allowed: 'Remuneração que você declara à Segurança Social',
      not_allowed: 'Remuneração não declarada',
    },
    pt_donations: {
      title: 'Donativos',
      allowed: 'Dinheiro doado a entidades sociais e culturais',
      not_allowed: 'Bens\nEntidades não previstas na lei',
    },
    pt_disability_education: {
      title: 'Educação e reabilitação por deficiência',
      allowed: 'Educação e reabilitação para você ou um filho com incapacidade de 60% ou mais',
      not_allowed: 'Parcela paga por bolsa',
    },
    pt_union: {
      title: 'Quotizações sindicais',
      allowed: 'Filiação a sindicato',
      not_allowed: 'Quotas de ordem profissional',
    },
    pt_order: {
      title: 'Quotas de ordens profissionais',
      allowed:
        'Quotas obrigatórias para exercer a profissão quando aumentam a dedução específica fixa',
      not_allowed: 'Associações voluntárias',
    },
    pt_self_social: {
      title: 'Contribuições obrigatórias',
      allowed: 'Suas contribuições sobre a parte que excede 10% da receita da atividade',
      not_allowed: 'Contribuições descontadas do salário',
    },
    id_free: {
      title: 'Valor isento (PTKP)',
      allowed: 'Você, seu cônjuge e até três dependentes',
    },
    id_job: {
      title: 'Despesas de trabalho',
      allowed: 'Quem tem emprego permanente (biaya jabatan)',
    },
    id_pension: {
      title: 'JHT e JP',
      allowed: 'Sua parte nas duas contribuições ao BPJS Ketenagakerjaan, conforme o BPA1',
      not_allowed: 'BPJS Kesehatan\nParte do empregador',
    },
    id_own_pension: {
      title: 'Previdência paga por você',
      allowed: 'Contribuições vinculadas ao salário para fundo de previdência autorizado (DPLK)',
      not_allowed: 'Seguro de vida\nValores já incluídos no BPA1',
    },
    id_zakat: {
      title: 'Zakat',
      allowed:
        'Zakat sobre renda ou patrimônio pago pela BAZNAS ou por uma LAZ da lista, com recibo\nNão mais do que a sua religião exige',
      not_allowed: 'Infak e sedekah\nZakat entregue diretamente a pessoas ou já incluído no BPA1',
    },
    id_religious: {
      title: 'Doações religiosas obrigatórias',
      allowed: 'Entidades cristãs, católicas, budistas, hindus ou Khonghucu da lista da DJP',
      not_allowed: 'Doações voluntárias\nEntidades fora da lista',
    },
    ph_pera: {
      title: 'PERA',
      allowed: 'Depósitos do certificado PERA (Form 2337) que você usa neste ano',
      not_allowed: 'Pag-IBIG MP2\nFundos comuns e seguros',
    },
    ph_bonus: {
      title: '13º salário e bônus',
      allowed: '13º salário, bônus e outros benefícios até o limite de isenção',
      not_allowed: 'Salário normal',
    },
    ph_contributions: {
      title: 'SSS, PhilHealth e Pag-IBIG',
      allowed: 'Suas contribuições obrigatórias ou GSIS no serviço público',
      not_allowed: 'MP2 e outras formas de poupança voluntária\nParte do empregador',
    },
    ph_union: {
      title: 'Contribuições sindicais',
      allowed: 'Contribuições descontadas do salário',
      not_allowed: 'Anuidades de entidades profissionais',
    },
    ph_small_benefits: {
      title: 'Pequenos benefícios',
      allowed:
        'Auxílios para arroz, uniforme, saúde e similares dentro dos limites do BIR (de minimis)',
      not_allowed: 'Parcela acima desses limites',
    },
    ph_donations: {
      title: 'Doações',
      allowed: 'Doações do negócio a entidades beneficentes, igrejas e escolas credenciadas',
      not_allowed: 'Doações a pessoas físicas\nGrupos sem credenciamento',
    },
    ph_standard: {
      title: 'Dedução padrão',
      allowed: 'Percentual fixo das vendas, sem recibos',
    },
    ph_flat_free: {
      title: 'Vendas isentas',
      allowed: 'Quem paga a alíquota de 8% e não recebe salário',
    },
    pl_costs: {
      title: 'Despesas de empregados',
      allowed: 'Quem tem emprego\nValor maior se você mora em outra cidade',
    },
    pl_free_pay: {
      title: 'Remuneração isenta',
      allowed:
        'Remuneração de emprego ou contrato de mandato até o limite anual\nTambém a renda de um negócio, exceto para menores de 26 anos',
    },
    pl_child_relief: {
      title: 'Dedução por filho',
      allowed:
        'Cada filho, com valor maior a partir do terceiro\nVocê recebe a parcela não usada até o valor das suas contribuições',
    },
    pl_social: {
      title: 'Contribuições sociais',
      allowed: 'Sua parte, conforme o PIT-11',
      not_allowed: 'Parte do empregador\nContribuição de 9% para a saúde',
    },
    pl_own_social: {
      title: 'Previdência social do negócio',
      allowed: 'Contribuições ao ZUS em seu nome',
      not_allowed: 'Contribuições dos funcionários, que entram como despesas',
    },
    pl_own_health: {
      title: 'Contribuições para a saúde',
      allowed: 'Parcela de saúde das suas contribuições ao ZUS',
      not_allowed: 'Seguro-saúde privado',
    },
    pl_author: {
      title: 'Despesas de autor',
      allowed:
        'Despesas de 50% do PIT-11 por trabalho criativo\nLimite único com a remuneração isenta',
      not_allowed: 'Trabalho sem cessão de direitos autorais',
    },
    pl_tickets: {
      title: 'Passes de transporte',
      allowed:
        'Passes nominais de ônibus, trem ou transporte urbano para o trabalho quando custam mais que a dedução fixa',
      not_allowed: 'Combustível e passagens avulsas',
    },
    pl_union: {
      title: 'Contribuições sindicais',
      allowed: 'Contribuições ao sindicato pagas diretamente ou descontadas do salário',
      not_allowed: 'Contribuições a outras entidades',
    },
    pl_ikze: {
      title: 'IKZE',
      allowed: 'Suas contribuições para uma conta de previdência IKZE',
      not_allowed: 'IKE e PPK',
    },
    pl_internet: {
      title: 'Internet',
      allowed: 'Internet residencial ou móvel com fatura\nDois anos seguidos, uma vez na vida',
      not_allowed: 'Roteador e instalação',
    },
    pl_thermo: {
      title: 'Eficiência energética da casa',
      allowed:
        'Isolamento, janelas, bomba de calor ou painéis solares em casa própria\n53.000 zł por pessoa no total, e não por ano',
      not_allowed: 'Caldeiras a gás e aparelhos de ar-condicionado\nParcela paga por subsídio',
    },
    pl_rehab: {
      title: 'Despesas com deficiência',
      allowed:
        'Terapia, estadias para reabilitação e dispositivos médicos\nUso do carro, guia, cão de assistência e produtos para incontinência: até 2.280 zł por item',
      not_allowed: 'Eletrodomésticos\nDespesas reembolsadas',
    },
    pl_medicines: {
      title: 'Remédios para quem tem deficiência',
      allowed:
        'Remédios recomendados por um especialista: informe o que cada mês custou acima de 100 zł',
      not_allowed: 'Medicamentos sem recomendação de especialista',
    },
    pl_mortgage: {
      title: 'Juros de financiamento antigo',
      allowed: 'Financiamento imobiliário contratado de 2002 a 2006',
      not_allowed:
        'Financiamentos a partir de 2007\nAmortização do financiamento\nParte do financiamento acima do limite do ano em que sua casa ficou pronta',
    },
    pl_donations: {
      title: 'Doações',
      allowed:
        'Transferências a entidades beneficentes e paróquias\nSangue doado: 130 zł por litro, 260 zł a partir de 2027',
      not_allowed: 'Dinheiro em espécie e doações a pessoas físicas',
    },
    pl_church_care: {
      title: 'Obras sociais de igrejas',
      allowed:
        'Doações para atividades assistenciais de igreja, com relatório sobre o uso dos recursos',
      not_allowed: 'Doações para culto',
    },
    se_capital: {
      title: 'Juros, dividendos e ganhos',
      allowed: 'Juros bancários, dividendos e ganhos com vendas',
      not_allowed: 'Conta ISK, da qual só conta o rendimento anual presumido',
    },
    se_basic: {
      title: 'Dedução básica',
      allowed: 'Quem tem renda\nValor maior para pessoas mais velhas',
    },
    se_job: {
      title: 'Crédito pelo trabalho',
      allowed: 'Salário ou lucro do trabalho',
    },
    se_pension_fee: {
      title: 'Crédito por contribuição à pensão',
      allowed: 'Toda a contribuição previdenciária que você paga',
    },
    se_earned: {
      title: 'Crédito por renda do trabalho',
      allowed: 'Renda acima de um pequeno valor anual',
    },
    se_region: {
      title: 'Redução regional',
      allowed: 'Municípios do norte e do interior',
    },
    se_travel: {
      title: 'Trajeto até o trabalho',
      allowed: 'Passes de transporte ou carro próprio se você economiza duas horas por dia',
      not_allowed: 'Dias de trabalho em casa\nEstacionamento',
    },
    se_work_costs: {
      title: 'Outras despesas de trabalho',
      allowed: 'Ferramentas, roupas de proteção e licenças exigidas pelo trabalho',
      not_allowed: 'Roupas comuns, mesa ou telefone\nO que o empregador fornece',
    },
    se_away: {
      title: 'Trabalho longe de casa',
      allowed:
        'Aluguel em local de trabalho a mais de 50 km, e refeições no primeiro mês\nUma viagem para casa por semana',
      not_allowed: 'Visitas da sua família',
    },
    se_business_trips: {
      title: 'Viagens a trabalho',
      allowed: 'Uso do carro próprio e dias de viagem com pernoite',
      not_allowed: 'Viagens pagas pelo empregador',
    },
    se_pension: {
      title: 'Poupança para aposentadoria',
      allowed: 'Seu próprio plano de previdência ou conta IPS',
      not_allowed:
        'Poupança num ISK\nMais do que uma parte do lucro do seu negócio, quando um emprego desconta para uma pensão sua',
    },
    se_support: {
      title: 'Pensão para ex-cônjuge',
      allowed: 'Pensão alimentícia periódica por acordo ou decisão judicial',
      not_allowed: 'Pensão dos filhos',
    },
    se_interest: {
      title: 'Juros de empréstimos',
      allowed:
        'Financiamento imobiliário, financiamento de carro com garantia ou empréstimo garantido por ações negociadas em bolsa',
      not_allowed: 'Empréstimos sem garantia\nFinanciamentos estudantis',
    },
    se_unemployment: {
      title: 'Fundo de desemprego',
      allowed: 'Contribuição à sua a-kassa',
      not_allowed: 'Contribuições sindicais e seguro de renda',
    },
    se_gifts: {
      title: 'Doações',
      allowed:
        'Dinheiro doado a entidade aprovada pela Skatteverket, pelo menos 200 kr por doação e 2.000 kr no ano',
      not_allowed: 'Bens\nEntidades não aprovadas',
    },
    se_rut: {
      title: 'Serviços domésticos (RUT)',
      allowed: 'Mão de obra de limpeza, jardinagem, mudança e cuidados infantis',
      not_allowed: 'Materiais e deslocamento\nPagamento em dinheiro',
    },
    se_rot: {
      title: 'Reparos na casa (ROT)',
      allowed: 'Mão de obra para reparos e ampliações de casa própria',
      not_allowed: 'Materiais\nCasa onde você mora de aluguel',
    },
    se_solar: {
      title: 'Painéis solares',
      allowed: 'Mão de obra e materiais para painéis em casa própria',
      not_allowed: 'Quadro de fusíveis novo',
    },
    se_charger: {
      title: 'Bateria e ponto de recarga',
      allowed: 'Mão de obra e materiais para bateria com painéis solares ou carregador de carro',
      not_allowed: 'Bateria sem painéis solares',
    },
    no_savings: {
      title: 'Juros recebidos',
      allowed: 'Juros de depósitos bancários já preenchidos na declaração',
      not_allowed: 'Juros pagos por você',
    },
    no_dividends: {
      title: 'Dividendos e ganhos com ações',
      allowed: 'Dividendos e ganhos, menos as perdas e a dedução de proteção (skjermingsfradrag)',
      not_allowed: 'Valores que você ainda não retirou da conta de poupança em ações',
    },
    no_allowance: {
      title: 'Dedução pessoal',
      allowed: 'Quem mora na Noruega',
    },
    no_flat: {
      title: 'Dedução mínima',
      allowed:
        'Parcela do salário, aposentadoria ou pensão em lugar das despesas reais de trabalho',
    },
    no_north: {
      title: 'Dedução do norte',
      allowed: 'Finnmark e Nord-Troms, também com alíquota menor',
    },
    no_young: {
      title: 'Dedução para jovens trabalhadores',
      allowed: 'Jovens escolhidos por sorteio para o teste, menos com salário mais alto',
    },
    no_pension: {
      title: 'Crédito por aposentadoria',
      allowed:
        'Aposentadoria pública por idade, com crédito menor à medida que o benefício aumenta',
    },
    no_interest: {
      title: 'Juros de empréstimos',
      allowed:
        'Financiamentos imobiliários, estudantis, de carro e de consumo e sua parte no empréstimo da cooperativa habitacional',
      not_allowed: 'Amortização do empréstimo\nTaxas de cobrança de dívidas',
    },
    no_childcare: {
      title: 'Cuidados infantis',
      allowed: 'Jardim de infância, cuidados após a escola ou babá',
      not_allowed: 'Refeições\nAcampamentos esportivos e de férias',
    },
    no_ips: {
      title: 'Poupança para aposentadoria (IPS)',
      allowed: 'Seus aportes em conta IPS até 31 de dezembro',
      not_allowed: 'Contas comuns de fundos e ações',
    },
    no_donations: {
      title: 'Doações',
      allowed:
        'Dinheiro doado a entidade aprovada, pelo menos 500 kr para uma mesma entidade no ano',
      not_allowed: 'Bens\nDoações que a entidade não informou',
    },
    no_work_costs: {
      title: 'Despesas reais de trabalho',
      allowed:
        'Ferramentas, roupas de trabalho, escritório em casa ou mudança a trabalho se o total superar a dedução mínima',
      not_allowed: 'Estudos para uma nova graduação\nTrajeto até o trabalho, que tem linha própria',
    },
    no_union: {
      title: 'Contribuições sindicais',
      allowed: 'Contribuições a sindicato com acordo coletivo',
      not_allowed: 'Um segundo limite para outro sindicato',
    },
    no_travel: {
      title: 'Trajeto ao trabalho e idas a casa',
      allowed:
        'Caminho mais curto por qualquer meio de transporte\nPedágios e balsas acima de 3.300 kr por ano se o carro economizar duas horas por dia',
      not_allowed: 'Estacionamento\nMenos de 2,5 km por trecho',
    },
    no_lodging: {
      title: 'Moradia fora de casa a trabalho',
      allowed:
        'Aluguel e energia onde você pernoita a trabalho\nRefeições, só onde você não pode cozinhar',
      not_allowed: 'Parte coberta pelo empregador\nMais de 24 meses no mesmo lugar',
    },
    no_work_pension: {
      title: 'Previdência pelo emprego',
      allowed: 'Sua parte descontada do salário',
      not_allowed: 'Parte paga pelo empregador',
    },
    no_bsu: {
      title: 'Poupança habitacional (BSU)',
      allowed:
        'Depósitos até 31 de dezembro, até o ano em que você completa 33 anos, com limite de 300.000 kr no total',
      not_allowed: 'Ano em que você tem casa própria\nJuros que a conta rendeu',
    },
    dk_savings: {
      title: 'Juros recebidos',
      allowed: 'Juros de bancos e de empréstimos que você concedeu',
      not_allowed: 'Dividendos, que têm linha própria',
    },
    dk_dividends: {
      title: 'Dividendos e ganhos com ações',
      allowed: 'Dividendos e ganhos com ações',
      not_allowed: 'Conta aktiesparekonto, que tem tributação própria',
    },
    dk_personal: {
      title: 'Dedução pessoal',
      allowed:
        'Todos; o que você não usa vai para o seu cônjuge\nO que o seu cônjuge não usa não entra aqui',
    },
    dk_employment: {
      title: 'Dedução por emprego',
      allowed: 'Quem trabalha, com cálculo sobre salário e contribuições à previdência',
    },
    dk_job: {
      title: 'Dedução por trabalho',
      allowed: 'Quem recebe mais que um determinado valor anual pelo trabalho',
    },
    dk_single_parent: {
      title: 'Dedução para pai ou mãe solo',
      allowed: 'Pais e mães solo que trabalham',
    },
    dk_senior: {
      title: 'Dedução para trabalhadores maduros',
      allowed: 'Quem trabalha nos últimos anos antes da idade de aposentadoria',
    },
    dk_pension_extra: {
      title: 'Dedução extra de previdência',
      allowed: 'Parcela das contribuições suas e do empregador para a previdência',
    },
    dk_commute_extra: {
      title: 'Dedução extra de transporte',
      allowed: 'Para rendas mais baixas, além da dedução de transporte ao trabalho',
    },
    dk_interest_relief: {
      title: 'Abatimento de juros',
      allowed: 'Juros líquidos pagos por você até um limite anual',
    },
    dk_green: {
      title: 'Cheque verde',
      allowed: 'Até dois filhos e aposentados ou pensionistas, em caso de renda mais baixa',
    },
    dk_pension: {
      title: 'Previdência privada (ratepension)',
      allowed: 'Suas contribuições para uma ratepension',
      not_allowed:
        'Aldersopsparing\nO que o seu salário já pagou: uma ratepension aí usa o mesmo limite',
    },
    dk_interest: {
      title: 'Juros de empréstimos',
      allowed:
        'Financiamento imobiliário, empréstimos bancários, cartão e financiamento estudantil',
      not_allowed: 'Amortização do empréstimo\nJuros de dívidas fiscais',
    },
    dk_commuting: {
      title: 'Trajeto até o trabalho',
      allowed:
        'Cada dia de trabalho presencial, acima de 24 km de ida e volta, em qualquer transporte\nAcima de 120 km por dia, informe metade dos quilômetros\nEm um município periférico contam todos, a 3,51 kr (2,70 a partir de 2027)',
      not_allowed: 'Dias em casa ou de licença médica\nCarro da empresa',
    },
    dk_union: {
      title: 'Contribuições sindicais',
      allowed: 'Contribuições normais informadas pelo sindicato',
      not_allowed: 'Parcela destinada a uma a-kasse',
    },
    dk_akasse: {
      title: 'Seguro-desemprego',
      allowed: 'A-kasse, efterløn e fleksydelse',
      not_allowed: 'Contribuições sindicais',
    },
    dk_services: {
      title: 'Ajuda em casa',
      allowed:
        'Mão de obra de limpeza, cuidados infantis em casa ou jardinagem com pagamento digital',
      not_allowed: 'Materiais\nPagamento em dinheiro',
    },
    dk_renovation: {
      title: 'Reforma sustentável',
      allowed:
        'Mão de obra para isolamento, janelas ou bomba de calor por empresa registrada para o IVA',
      not_allowed: 'Materiais e construção nova\nObras com subsídio público',
    },
    dk_exercise: {
      title: 'Exercícios e aulas de música',
      allowed: 'Academia comercial, aulas de ioga ou música para quem tem 30 anos ou mais',
      not_allowed: 'Clubes esportivos\nAulas noturnas subsidiadas',
    },
    dk_work_costs: {
      title: 'Outras despesas de trabalho',
      allowed: 'Cursos de atualização e livros profissionais',
      not_allowed: 'Roupas comuns e alimentação\nFormação complementar',
    },
    dk_travel: {
      title: 'Viagens a trabalho e duas moradias',
      allowed: 'Refeições e hospedagem em local de trabalho temporário por 24 horas ou mais',
      not_allowed: 'Viagens sem pernoite\nParte coberta pelo empregador',
    },
    dk_child_support: {
      title: 'Pensão dos filhos',
      allowed: 'Parcela acima do valor mensal nos pagamentos por acordo escrito',
      not_allowed: 'Filho registrado no seu endereço',
    },
    dk_spouse_support: {
      title: 'Pensão para ex-cônjuge',
      allowed: 'Pagamentos após separação ou divórcio',
      not_allowed: 'Pagamentos enquanto vocês moram juntos',
    },
    dk_charity: {
      title: 'Doações',
      allowed: 'Entidades beneficentes e grupos religiosos aprovados que têm seu número CPR',
      not_allowed: 'Taxas de associação\nCompras',
    },
    tr_contributions: {
      title: 'Previdência social',
      allowed: 'Todos os assalariados, até o teto anual',
    },
    tr_minimum_wage: {
      title: 'Isenção do salário mínimo',
      allowed: 'Imposto sobre o salário mínimo para todos os assalariados',
    },
    tr_disability: {
      title: 'Dedução por deficiência',
      allowed:
        'Conforme o grau de deficiência seu ou de alguém que você sustenta\nVale também para profissionais autônomos, exceto comerciantes com escrituração completa',
    },
    tr_rent_free: {
      title: 'Aluguel isento',
      allowed:
        'Aluguel das casas que você aluga a terceiros, um único valor por ano para todas: até esse valor, você não declara\nNão vale para loja ou escritório',
    },
    tr_rent_costs: {
      title: 'Despesas fixas de aluguel',
      allowed: 'Percentual fixo do aluguel, sem recibos',
    },
    tr_insurance: {
      title: 'Seguros de saúde e pessoais',
      allowed: 'Cobertura de saúde, acidentes, morte ou invalidez para você, seu cônjuge e filhos',
      not_allowed: 'Previdência privada (BES)\nCobertura para o ano seguinte',
    },
    tr_life: {
      title: 'Seguro de vida com poupança',
      allowed: 'Prêmios para você, seu cônjuge e filhos',
      not_allowed: 'Previdência privada (BES)',
    },
    tr_union: {
      title: 'Contribuições sindicais',
      allowed: 'Contribuições no holerite ou em recibo do sindicato',
      not_allowed: 'Taxas de outras associações',
    },
    tr_education: {
      title: 'Educação',
      allowed:
        'Escola particular, creche, cursos, livros e transporte escolar, com nota fiscal\nPara você, seu cônjuge e filhos menores de 18 anos (25 se estudarem)',
      not_allowed: 'Mensalidades de universidades públicas e de fundações\nEscolas no exterior',
    },
    tr_health: {
      title: 'Saúde',
      allowed:
        'Consultas, exames, cirurgias, medicamentos, óculos e lentes, com nota fiscal\nPara você, seu cônjuge e filhos menores de 18 anos (25 se estudarem)',
      not_allowed: 'Tratamento no exterior',
    },
    tr_donations: {
      title: 'Doações',
      allowed: 'Órgãos públicos, associações de utilidade pública e fundações com isenção fiscal',
      not_allowed: 'Outras associações\nDoações a pessoas físicas',
    },
    tr_donations_full: {
      title: 'Doações sem limite',
      allowed:
        'Dinheiro doado a Kızılay, Yeşilay ou Darülaceze\nEscolas públicas, hospitais públicos e campanhas da AFAD',
      not_allowed: 'Escolas e clínicas particulares\nCampanhas privadas',
    },
    tr_bagkur: {
      title: 'Bağ-Kur',
      allowed: 'Prêmios pagos no ano em seu próprio nome',
      not_allowed: 'Prêmios ainda não pagos',
    },
    tr_export: {
      title: 'Serviços a clientes no exterior',
      allowed:
        'Lucro com software, design, engenharia ou serviços de dados para cliente no exterior, transferido para a Turquia no prazo',
      not_allowed: 'Serviços utilizados na Turquia',
    },
    ua_rent: {
      title: 'Aluguéis recebidos',
      allowed: 'Aluguel de uma casa ou de outro imóvel, tributado a 5%',
      not_allowed:
        'Terreno, tributado a 18%: informe em outra renda tributável\nAluguel pago por empresa ou empresário individual, que já retém o imposto',
    },
    ua_rent_before: {
      title: 'Aluguel antes de 23 de out. de 2026',
      allowed: 'Aluguel de imóvel recebido na vigência da alíquota antiga',
      not_allowed: 'Aluguel recebido a partir dessa data',
    },
    ua_benefit: {
      title: 'Benefício fiscal social (ПСП)',
      allowed: 'Valor que o empregador deixou isento a cada mês, conforme o informe de rendimentos',
      not_allowed: 'Dois empregadores ao mesmo tempo',
    },
    ua_education: {
      title: 'Educação',
      allowed:
        'Mensalidades de jardim de infância, escola, escola de música ou de esportes, escola profissionalizante ou universidade da Ucrânia\nPara você, cônjuge, pais, filhos ou uma criança sob sua guarda',
      not_allowed: 'Escolas no exterior\nAlojamentos estudantis',
    },
    ua_mortgage: {
      title: 'Juros do financiamento imobiliário',
      allowed:
        'Juros do financiamento da residência principal. Acima de 100 m², só conta a parcela referente a 100 m²',
      not_allowed: 'Amortização do financiamento\nSegundo imóvel\nJuros depois do décimo ano',
    },
    ua_life: {
      title: 'Seguro de vida e previdência',
      allowed:
        'Seu seguro de vida de cinco anos ou mais, fundo de previdência ou depósito previdenciário',
      not_allowed:
        'Seguro de saúde, automóvel ou viagem\nMeses sem cobertura: o limite conta-se por mês',
    },
    ua_life_family: {
      title: 'Seguro de vida e previdência familiar',
      allowed: 'Apólices e contribuições à previdência para cônjuge, pais ou filhos',
      not_allowed:
        'Seguro de saúde, carro ou viagem\nMeses sem cobertura: o limite conta-se por mês',
    },
    ua_rent_home: {
      title: 'Aluguel',
      allowed: 'Moradia que você aluga com contrato regular',
      not_allowed: 'Quando o governo paga auxílio-moradia a você',
    },
    ua_housing: {
      title: 'Habitação popular',
      allowed: 'Despesas com imóvel em programa público de habitação popular',
      not_allowed: 'єОселя, em que só os juros contam\nCompra comum de imóvel',
    },
    ua_fertility: {
      title: 'Tratamento de fertilidade',
      allowed: 'Reprodução medicamente assistida, com os recibos em seu nome',
      not_allowed: 'Medicamentos e outros tratamentos',
    },
    ua_adoption: {
      title: 'Adoção',
      allowed: 'Serviços públicos e taxas de adoção',
      not_allowed: 'Outras despesas',
    },
    ua_vehicle: {
      title: 'Conversão de veículo',
      allowed: 'Conversão do seu carro para gás ou biocombustível',
      not_allowed: 'Conversão para motor elétrico\nCompra ou conserto de carro',
    },
    ua_donations: {
      title: 'Doações',
      allowed:
        'Dinheiro ou bens doados a entidade inscrita no cadastro de organizações sem fins lucrativos',
      not_allowed: 'Cartões pessoais de voluntários\nContas da UNITED24 e do Banco Nacional',
    },
    br_flat: {
      title: 'Desconto simplificado',
      allowed: 'Para todos, em substituição a todas as deduções legais',
    },
    br_dependants: {
      title: 'Dependentes',
      allowed: 'Cada dependente, na opção por deduções legais',
    },
    br_senior: {
      title: 'Aposentadoria a partir dos 65 anos',
      allowed:
        'Parcela isenta de cada aposentadoria ou pensão a partir do mês em que você completa 65 anos',
    },
    br_reduction: {
      title: 'Redução para rendas mais baixas',
      allowed: 'Redução do imposto para rendas mais baixas, integral abaixo do limite anual',
    },
    br_inss: {
      title: 'Previdência oficial (INSS)',
      allowed: 'Contribuição previdenciária descontada do salário ou recolhida por você',
      not_allowed: 'INSS sobre o 13º salário\nINSS de empregado doméstico',
    },
    br_health: {
      title: 'Despesas médicas',
      allowed:
        'Médicos, dentistas, psicólogos, hospitais, exames e planos de saúde, seus e de seus dependentes',
      not_allowed:
        'Medicamentos e vacinas fora da conta hospitalar\nValores reembolsados pelo plano de saúde',
    },
    br_education: {
      title: 'Despesas com instrução',
      allowed: 'Escola, faculdade, ensino técnico e pós-graduação, seus e de seus dependentes',
      not_allowed: 'Aulas de idiomas, música e esportes\nLivros, uniformes e cursos preparatórios',
    },
    br_pension: {
      title: 'Previdência complementar (PGBL)',
      allowed:
        'Contribuições para PGBL ou sua parte no plano da empresa\nSó se você também contribui para o INSS ou regime próprio de previdência social ou recebe aposentadoria ou pensão de um deles',
      not_allowed: 'VGBL\nParte do empregador',
    },
    br_alimony: {
      title: 'Pensão alimentícia',
      allowed: 'Valores fixados por decisão judicial ou escritura pública',
      not_allowed: 'Pagamentos voluntários\nFilho que você também declara como dependente',
    },
    br_funds: {
      title: 'Fundos da criança, do idoso e cultura',
      allowed:
        'Fundos oficiais dos direitos da criança e do adolescente e da pessoa idosa\nProjetos aprovados de cultura e reciclagem',
      not_allowed:
        'Doações diretas a entidades beneficentes\nPartidos políticos\nProjetos do artigo 26 da Lei Rouanet, que contam em parte',
    },
    br_sport: {
      title: 'Incentivo ao esporte',
      allowed: 'Projetos aprovados pelo Ministério do Esporte',
      not_allowed: 'Mensalidades de clubes',
    },
    mx_exempt: {
      title: 'Remuneração isenta',
      allowed:
        'Parcela isenta do bônus de Natal, adicional de férias, participação nos lucros e horas extras',
      not_allowed: 'Salário normal',
    },
    mx_blind: {
      title: 'Dedução fixa de 35% do aluguel',
      allowed: 'Quem não deduz as despesas reais',
    },
    mx_dividends: {
      title: 'Dividendos',
      allowed:
        'Dividendos de empresas mexicanas\nHá uma retenção adicional definitiva de 10%. Deixe esse valor de fora',
      not_allowed: 'Ganho com ações negociadas em bolsa, tributado à parte',
    },
    mx_predial: {
      title: 'Imposto predial',
      allowed: 'Predial do imóvel que você aluga a terceiros',
      not_allowed: 'Outras despesas, já cobertas pela dedução fixa de 35%',
    },
    mx_medical: {
      title: 'Despesas médicas',
      allowed:
        'Médicos, dentistas, psicólogos, nutricionistas, hospitais e exames, com CFDI\nSeus, do cônjuge, dos pais, dos filhos ou dos netos',
      not_allowed: 'Medicamentos de farmácia\nParte paga pela seguradora',
    },
    mx_glasses: {
      title: 'Óculos',
      allowed: 'Óculos de grau com descrição das lentes no CFDI',
      not_allowed: 'Óculos de sol',
    },
    mx_insurance: {
      title: 'Seguro-saúde',
      allowed: 'Prêmios de cobertura médica para você, cônjuge, pais, filhos ou netos',
      not_allowed: 'Seguros de vida e de carro',
    },
    mx_mortgage: {
      title: 'Juros do financiamento imobiliário',
      allowed: 'Juros reais do informe anual do credor',
      not_allowed:
        'Amortização e juros nominais\nImóvel alugado a terceiros\nParcela do financiamento acima de 750.000 UDIS, cerca de $ 6,5 milhões',
    },
    mx_bus: {
      title: 'Transporte escolar',
      allowed: 'Ônibus que a escola do seu filho ou neto exige que todos os alunos paguem',
      not_allowed: 'Transporte opcional e gasolina',
    },
    mx_funeral: {
      title: 'Funeral',
      allowed: 'Funeral do cônjuge, dos pais, dos avós, de um filho ou de um neto',
      not_allowed: 'Planos pagos antes do uso',
    },
    mx_donations: {
      title: 'Doações',
      allowed:
        'Entidades da lista do SAT (donatarias autorizadas)\nO limite depende da renda do ano passado. Aqui o cálculo usa a deste ano como referência',
      not_allowed: 'Doações a pessoas físicas',
    },
    mx_tuition: {
      title: 'Escola particular',
      allowed:
        'Mensalidades do preescolar ao bachillerato em escola com RVOE\nPara um filho que mudou de nível no ano, vale o limite maior',
      not_allowed: 'Matrícula, livros e uniformes\nUniversidade',
    },
    mx_retirement: {
      title: 'Poupança para aposentadoria',
      allowed: 'Poupança voluntária de longo prazo na sua Afore ou plano individual de previdência',
      not_allowed: 'Contribuições do empregador\nPoupança que você pode resgatar antes dos 65 anos',
    },
    mx_savings: {
      title: 'Contas especiais de poupança',
      allowed: 'Contas, seguros ou fundos do artigo 185',
      not_allowed: 'Poupança comum',
    },
    mx_disability: {
      title: 'Despesas com deficiência',
      allowed: 'Tratamento, enfermagem e aparelhos com certificado de deficiência de 50% ou mais',
      not_allowed: 'Notas fiscais que não identificam a deficiência',
    },
    in_standard: {
      title: 'Dedução padrão',
      allowed: 'Quem recebe salário, aposentadoria ou pensão',
    },
    in_repairs: {
      title: '30% do aluguel',
      allowed: 'Para quem aluga imóvel residencial a terceiros, para cobrir reparos e seguro',
    },
    in_disability: {
      title: 'Deficiência',
      allowed: 'Você, com certificado',
    },
    in_dependant_care: {
      title: 'Cuidados de parente com deficiência',
      allowed:
        'Tratamento, enfermagem, treinamento e reabilitação pagos por você\nUm seguro aprovado em favor da pessoa',
      not_allowed: 'Parente sem certificado ou que pede a dedução para si',
    },
    in_first_home_loan: {
      title: 'Juros extras do primeiro imóvel',
      allowed:
        'Juros acima do limite do financiamento imobiliário, em um empréstimo aprovado de abril de 2019 a março de 2022\nSeu primeiro imóvel, com valor de até ₹ 45 lakh para o imposto do selo',
      not_allowed: 'Empréstimos aprovados depois',
    },
    in_vehicle_loan: {
      title: 'Financiamento de veículo elétrico',
      allowed: 'Juros de um empréstimo aprovado de abril de 2019 a março de 2023',
      not_allowed: 'Amortização do empréstimo\nEmpréstimos aprovados depois',
    },
    in_rebate: {
      title: 'Abatimento',
      allowed:
        'Para rendas mais baixas, o imposto é zerado abaixo de um limite anual, que é maior no regime novo',
    },
    in_savings: {
      title: 'Poupança e seguros (80C)',
      allowed:
        'EPF, PPF, ELSS, NSC, Sukanya e depósito de 5 anos com benefício fiscal\nSeguro de vida, mensalidades escolares de dois filhos e amortização do financiamento imobiliário',
      not_allowed: 'Parte do empregador no EPF\nSeguro de vida dos seus pais',
    },
    in_rent: {
      title: 'Aluguel',
      allowed:
        'Imóvel que você aluga para morar, com recibos de aluguel\nAluguel pago ao pai ou à mãe que é dono do imóvel',
      not_allowed:
        'Imóvel próprio ou imóvel do seu cônjuge ou filho onde você mora\nFalta do PAN do proprietário para aluguel acima de ₹ 1 lakh',
    },
    in_health: {
      title: 'Seguro-saúde',
      allowed:
        'Prêmios para você, seu cônjuge e seus filhos, não em dinheiro\nCheck-ups, até ₹ 5.000\nDespesas médicas de qualquer pessoa de 60 anos ou mais sem seguro',
      not_allowed: 'Cobertura paga pelo empregador\nSogros e irmãos',
    },
    in_health_parents: {
      title: 'Seguro-saúde dos pais',
      allowed:
        'Prêmios para seus pais, não em dinheiro\nDespesas médicas de um dos pais de 60 anos ou mais sem seguro',
      not_allowed: 'Sogros',
    },
    in_home_loan: {
      title: 'Juros do financiamento imobiliário',
      allowed: 'Juros do imóvel onde você mora, após a conclusão da obra',
      not_allowed:
        'Amortização do financiamento, que entra em poupança (80C)\nMais de ₹ 30.000 para reparos ou para imóvel concluído mais de cinco anos após o financiamento',
    },
    in_municipal_tax: {
      title: 'Imposto municipal',
      allowed: 'Imposto predial que você pagou no ano pelo imóvel alugado a terceiros',
      not_allowed: 'Condomínio e reparos, já cobertos pelos 30%',
    },
    in_let_interest: {
      title: 'Juros de imóvel alugado a terceiros',
      allowed: 'Juros do financiamento do imóvel que você aluga a terceiros',
      not_allowed: 'Amortização do financiamento',
    },
    in_nps: {
      title: 'NPS adicional',
      allowed: 'Seus depósitos no NPS além do limite do 80C',
      not_allowed: 'Valores já incluídos no 80C\nParte do empregador',
    },
    in_nps_employer: {
      title: 'NPS do empregador',
      allowed: 'Contribuições do empregador ao seu NPS, nos dois regimes',
      not_allowed: 'Seus próprios depósitos',
    },
    in_education_loan: {
      title: 'Juros do financiamento estudantil',
      allowed: 'Juros de empréstimo bancário para estudos após o 12º ano\nPor até oito anos',
      not_allowed: 'Amortização do empréstimo\nEmpréstimos de familiares',
    },
    in_deposit_interest: {
      title: 'Juros de depósitos',
      allowed:
        'Juros de poupança já incluídos em outras rendas\nA partir dos 60 anos, todos os juros de depósitos',
      not_allowed: 'Depósitos a prazo antes dos 60 anos\nTítulos de dívida',
    },
    in_illness: {
      title: 'Doença grave',
      allowed:
        'Câncer, insuficiência renal e outras doenças da lista, com prescrição de especialista\nSua doença ou a de dependente, inclusive pai ou mãe',
      not_allowed: 'Doença comum\nParte paga pelo seguro',
    },
    in_donations: {
      title: 'Doações',
      allowed: 'Entidades beneficentes aprovadas, por banco, com Form 114',
      not_allowed: 'Dinheiro em espécie acima de ₹ 2.000\nBens e alimentos',
    },
    in_donations_full: {
      title: 'Doações a fundos nacionais',
      allowed:
        'PM CARES e fundos de assistência do primeiro-ministro e dos ministros-chefes estaduais',
      not_allowed: 'Dinheiro em espécie acima de ₹ 2.000',
    },
    in_professional_tax: {
      title: 'Imposto profissional',
      allowed: 'Imposto estadual descontado do salário',
      not_allowed: 'Imposto de renda e EPF',
    },
    in_child_allowance: {
      title: 'Auxílios para filhos',
      allowed:
        'Auxílios do empregador para dois filhos, por mês e por filho, de até ₹ 3.000 para escola e ₹ 9.000 para alojamento',
      not_allowed: 'Mensalidades escolares sem auxílio',
    },
    cn_basic: {
      title: 'Dedução básica',
      allowed: 'Para todos, pelo ano inteiro',
    },
    cn_children: {
      title: 'Filhos',
      allowed: 'Cada filho, do nascimento ao fim dos estudos em tempo integral, por mês',
    },
    cn_elders: {
      title: 'Pais com 60 anos ou mais',
      allowed: 'Valor único para ambos os pais, dividido com os irmãos',
    },
    cn_rent: {
      title: 'Aluguel',
      allowed: 'Valor fixo por cidade, independentemente do aluguel',
    },
    cn_loan: {
      title: 'Financiamento do primeiro imóvel',
      allowed: 'Valor fixo por mês, independentemente dos juros',
    },
    cn_study: {
      title: 'Formação continuada',
      allowed: 'Curso superior na China, por mês\nCertificado da lista oficial, uma única vez',
    },
    cn_bonus: {
      title: 'Bônus de fim de ano',
      allowed:
        'Bônus pago uma vez por ano (全年一次性奖金), tributado à parte quando isso sair mais barato',
      not_allowed: 'Bônus mensais e trimestrais, que entram no salário',
    },
    cn_contributions: {
      title: 'Seguro social e fundo habitacional',
      allowed:
        'Sua parte na previdência, seguro-saúde, seguro-desemprego e fundo habitacional\nAs alíquotas variam por cidade. Use o valor do holerite',
      not_allowed: 'Parte do empregador',
    },
    cn_pension: {
      title: 'Previdência individual',
      allowed: 'Aportes na sua conta 个人养老金 neste ano',
      not_allowed: 'Outros produtos de previdência',
    },
    cn_illness: {
      title: 'Doença grave',
      allowed:
        'Despesas da lista do seguro público que você pagou do próprio bolso\nPara você, seu cônjuge ou filhos menores de 18 anos, uma pessoa por vez',
      not_allowed: 'Itens fora da lista\nContas dos seus pais',
    },
    cn_health_insurance: {
      title: 'Seguro-saúde com benefício fiscal',
      allowed: 'Apólice com código fiscal (税优识别码)',
      not_allowed: 'Qualquer outro seguro-saúde',
    },
    cn_annuity: {
      title: 'Previdência pelo emprego',
      allowed:
        'Sua parte no plano de renda da empresa ou da categoria profissional, sobre o salário até três vezes o salário médio da sua cidade',
      not_allowed: 'Parte do empregador',
    },
    cn_donations: {
      title: 'Doações',
      allowed: 'Por entidade beneficente habilitada ou órgão público, com recibo',
      not_allowed: 'Doações diretas a uma pessoa',
    },
    nz_earner: {
      title: 'Crédito para trabalhador independente',
      allowed: 'Renda média, sem créditos familiares nem benefício',
    },
    nz_donations: {
      title: 'Doações',
      allowed:
        'Escolas, jardins de infância, igrejas e entidades beneficentes aprovadas, a partir de $ 5 por doação\nVocê recebe mesmo sem imposto a pagar',
      not_allowed:
        'Mensalidades escolares e de cursos, bilhetes de rifa e bens\nDoações descontadas do salário',
    },
    nz_family_boost: {
      title: 'FamilyBoost',
      allowed: 'Mensalidades de centro de educação infantil autorizado, com pedido trimestral',
      not_allowed: 'Mensalidades cobertas pelo Childcare Subsidy\nDoações ao centro',
    },
    nz_income_protection: {
      title: 'Proteção de renda',
      allowed: 'Seguro cuja indenização é tributada',
      not_allowed: 'Seguro de vida',
    },
    nz_tax_agent: {
      title: 'Agente fiscal',
      allowed: 'Honorários pela preparação da declaração\nJuros pagos à Inland Revenue',
      not_allowed: 'Multas',
    },
    nz_investment_costs: {
      title: 'Despesas com investimentos',
      allowed: 'Juros de empréstimo para compra de ações\nComissão sobre juros ou dividendos',
      not_allowed: 'Tarifas bancárias e juros do financiamento imobiliário',
    },
    nz_imputation: {
      title: 'Imputation credits',
      allowed:
        'Créditos sobre dividendos da Nova Zelândia, também incluídos em outras rendas\nNunca são pagos a você: o que sobra passa para o ano seguinte',
      not_allowed: 'Dividendos do exterior',
    },
    jp_disaster: {
      title: 'Limpeza após desastre',
      allowed: 'Remoção de entulho e reparos em até um ano após tempestade, terremoto ou nevasca',
      not_allowed: 'Parte paga pelo seguro',
    },
    th_gpf: {
      title: 'Fundo de previdência público (GPF)',
      allowed: 'Suas contribuições como servidor público (กบข.)',
      not_allowed: 'Contribuições do governo',
    },
    th_spouse_life: {
      title: 'Seguro de vida do cônjuge',
      allowed:
        'Apólice de dez anos ou mais para cônjuge sem renda, se vocês estiveram casados o ano todo',
      not_allowed: 'Cônjuge com renda, que pede a própria dedução',
    },
    de_spouse_work: {
      title: 'Despesas de trabalho do cônjuge',
      allowed:
        'Trajeto até o trabalho, dias de trabalho em casa, equipamentos e cursos da outra pessoa na sua declaração',
      not_allowed: 'Suas próprias despesas, que têm linhas específicas',
    },
    de_riester: {
      title: 'Contrato Riester',
      allowed:
        'Suas contribuições, sem os subsídios do governo\nUm contrato anterior a 2027: os mais novos têm outros limites, não calculados aqui',
      not_allowed: 'Contrato sem certificado\nPrevidência básica (Rürup)',
    },
    pl_internet_last: {
      title: 'Internet, segundo ano',
      allowed:
        'Internet residencial ou móvel com fatura se você pediu a dedução pela primeira vez em 2026',
      not_allowed: 'Primeiro pedido, pois o benefício terminou\nRoteador e instalação',
    },
    fr_spouse_costs: {
      title: 'Despesas de trabalho do cônjuge',
      allowed:
        'Trajeto até o trabalho conforme a tabela oficial\nRefeições fora de casa, roupas de trabalho e cursos',
      not_allowed:
        'Mais de 40 km por trecho sem justificativa\nValores reembolsados pelo empregador',
    },
    mx_subsidy: {
      title: 'Subsídio ao emprego',
      allowed: 'Meses em que o subsídio por salário baixo aparece no holerite',
      not_allowed: 'Meses com salário mais alto',
    },
    mx_business_income: {
      title: 'Receita do negócio',
      allowed: 'Honorários e vendas com CFDI',
      not_allowed: 'Renda sujeita ao RESICO, que tem declaração própria',
    },
    ph_donations_full: {
      title: 'Doações que contam por inteiro',
      allowed: 'Projetos prioritários do governo\nONGs credenciadas cujo certificado indica isso',
      not_allowed: 'Outras doações a entidades beneficentes credenciadas',
    },
    es_disabled_family: {
      title: 'Deficiência na família',
      allowed:
        'Cada filho, pai ou mãe com certificado enquanto você trabalha ou recebe benefício\nMetade para cada um pelos filhos que ambos os pais declaram\nVocê recebe mesmo sem imposto a pagar',
    },
    us_scholarship: {
      title: 'Doações para bolsas escolares',
      allowed: 'Doações em dinheiro a entidade de bolsas de estudo da lista do seu estado',
      not_allowed:
        'Doações em estado que não aderiu\nA mesma doação já incluída em doações\nO que um crédito estadual já devolve',
    },
    id_borne: {
      title: 'Imposto pago pelo governo',
      allowed:
        'Salário de até Rp 10 milhões por mês nas atividades abrangidas\nO empregador acrescenta o valor ao salário',
    },
    kr_insurance_disabled: {
      title: 'Seguro para pessoa com deficiência',
      allowed: 'Apólice exclusiva para pessoas com deficiência, para você ou um dependente',
      not_allowed: 'Mesmo prêmio já incluído acima',
    },
    kr_religious: {
      title: 'Doações religiosas',
      allowed: 'Igrejas, templos e outras entidades religiosas',
      not_allowed: 'Ofertas sem recibo',
    },
    se_rental_income: {
      title: 'Aluguel',
      allowed:
        'Aluguel da sua casa ou casa de veraneio, com isenção de 40.000 kr mais um quinto do aluguel',
      not_allowed: 'Apartamento de cooperativa, em que a taxa mensal substitui o quinto',
    },
    ie_widowed_parent: {
      title: 'Crédito por viuvez com filhos',
      allowed: 'Pai ou mãe com filho em casa nos cinco anos após a morte do cônjuge',
    },
    it_pay_bonus: {
      title: 'Adicionais para salários mais baixos',
      allowed:
        'Empregados que não receberam estes bónus no salário\nPago mesmo que não tenha imposto a pagar',
    },
    de_alimony: {
      title: 'Pensão para ex-cônjuge',
      allowed:
        'Pensão, com o consentimento da pessoa na Anlage U\nO seguro-saúde básico dela vem além, e não entra aqui',
      not_allowed: 'Pensão dos filhos',
    },
    it_alimony: {
      title: 'Pensão para ex-cônjuge',
      allowed: 'Pagamentos periódicos fixados pela Justiça',
      not_allowed: 'Pensão dos filhos\nPagamento em parcela única',
    },
    it_disabled_care: {
      title: 'Cuidados por deficiência',
      allowed:
        'Enfermeiros, terapeutas, cuidadores, médicos de família e medicamentos, para você ou familiares próximos',
      not_allowed: 'Especialistas e cirurgias, que entram nas despesas médicas',
    },
    it_music: {
      title: 'Música para os filhos',
      allowed: 'Conservatórios, corais, bandas e escolas de música registradas, dos 5 aos 18 anos',
      not_allowed: 'Aulas particulares\nRenda acima de € 36.000',
    },
    it_agent: {
      title: 'Corretagem imobiliária',
      allowed: 'Comissão pela compra da residência principal',
      not_allowed: 'Imóvel que você aluga a terceiros ou segunda residência',
    },
    it_funeral: {
      title: 'Funeral',
      allowed: 'Funeral de qualquer pessoa, até o limite por pessoa',
      not_allowed: 'Jazigo comprado com antecedência',
    },
    it_aids: {
      title: 'Recursos de acessibilidade',
      allowed:
        'Cadeiras de rodas, elevadores e telefones ou computadores que auxiliam a pessoa com deficiência',
      not_allowed: 'Obras já incluídas na dedução por reforma',
    },
    ca_caregiver: {
      title: 'Valor para cuidador',
      allowed: 'Um filho com deficiência ou um parente adulto que depende de você',
    },
    any_business_income: {
      title: 'Receita do negócio',
      allowed: 'Pagamentos de clientes, vendas e comissões\nTudo que seu negócio faturou no ano',
      not_allowed: 'Seu salário\nEmpréstimos e dinheiro próprio investido no negócio',
    },
    br_business_expense: {
      title: 'Despesas do negócio (livro-caixa)',
      allowed: 'Aluguel, luz, telefone, material de consumo e empregados para o seu trabalho',
      not_allowed:
        'Combustível, transporte e estacionamento, salvo se você for representante comercial autônomo\nEquipamentos e leasing\nGastos pessoais',
    },
    fr_rental_expense: {
      title: 'Despesas de aluguel',
      allowed:
        'Reparos, melhorias em uma moradia, seguro, imposto predial e corretagem\nJuros do financiamento, até onde o aluguel os cubra',
      not_allowed:
        'Juros do financiamento acima do aluguel: ficam para aluguéis futuros\nConstrução ou ampliação\nAmortização do financiamento',
    },
    br_rental_expense: {
      title: 'Despesas de aluguel',
      allowed:
        'IPTU e condomínio pagos por você\nTaxas de imobiliária, de plataforma e de cobrança',
      not_allowed: 'Reparos, seguro e benfeitorias\nJuros e parcelas do financiamento',
    },
    tr_business_income: {
      title: 'Receita do negócio',
      allowed: 'Pagamentos de clientes, vendas e comissões\nTudo que seu negócio faturou no ano',
      not_allowed:
        'Seu salário\nLucro no método simplificado (basit usul)\nRenda de conteúdo ou aplicativos recebida na conta bancária que retém 15%',
    },
    tr_rental_expense: {
      title: 'Despesas de aluguel',
      allowed:
        'Reparos, seguro, imposto predial e corretagem\n5% do custo de um só imóvel que você aluga a terceiros, por cinco anos, e o aluguel da casa onde você mora, até o valor dos aluguéis que recebe',
      not_allowed: 'Juros do financiamento\nBenfeitorias',
    },
    any_business_expense: {
      title: 'Despesas do negócio',
      allowed: 'Despesas exclusivas do negócio\nSoftware, materiais, anúncios e viagens a clientes',
      not_allowed: 'Gastos pessoais\nMultas',
    },
    no_rental_income: {
      title: 'Aluguel',
      allowed:
        'Aluguel de um imóvel onde você não mora\nLocações de menos de 30 dias da sua casa ou casa de veraneio: informe 85% do que passar de 15.000 kr, sem despesas',
      not_allowed:
        'Parte da sua casa alugada por mais tempo, se você usa pelo menos metade dela: é isenta',
    },
    any_rental_income: {
      title: 'Receita de aluguel',
      allowed: 'Aluguéis recebidos no ano',
      not_allowed: 'Cauções reembolsáveis\nValores recebidos pela venda do imóvel',
    },
    vn_rental_income: {
      title: 'Receita de aluguel',
      allowed: 'Aluguéis recebidos no ano',
      not_allowed: 'Estadias curtas: contam como negócio\nCauções reembolsáveis',
    },
    cn_rental_income: {
      title: 'Receita de aluguel',
      allowed: 'Aluguéis recebidos no ano, menos os impostos que você pagou sobre eles',
      not_allowed: 'Cauções reembolsáveis\nValores recebidos pela venda do imóvel',
    },
    cn_repairs: {
      title: 'Reparos no imóvel alugado',
      allowed: 'Reparos com nota fiscal, até ¥ 800 por mês',
      not_allowed: 'Benfeitorias e móveis',
    },
    ie_rental_expense: {
      title: 'Despesas de aluguel',
      allowed: 'Reparos, seguro, corretagem, taxas do RTB e juros do financiamento',
      not_allowed: 'Local Property Tax\nAmortização do financiamento\nBenfeitorias',
    },
    any_rental_expense: {
      title: 'Despesas de aluguel',
      allowed: 'Reparos, seguro, imposto predial e corretagem',
      not_allowed: 'Parcelas do financiamento, exceto os juros quando permitidos\nBenfeitorias',
    },
  },
};

export default pt;
