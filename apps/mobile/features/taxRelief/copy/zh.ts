const zh = {
  countries: {
    MY: '马来西亚',
    SG: '新加坡',
    ID: '印度尼西亚',
    PH: '菲律宾',
    TH: '泰国',
    VN: '越南',
    BN: '文莱',
    IN: '印度',
    HK: '香港',
    TW: '台湾',
    CN: '中国',
    JP: '日本',
    KR: '韩国',
    AU: '澳大利亚',
    NZ: '新西兰',
    GB: '英国',
    IE: '爱尔兰',
    US: '美国',
    CA: '加拿大',
    DE: '德国',
    FR: '法国',
    NL: '荷兰',
    ES: '西班牙',
    IT: '意大利',
    PT: '葡萄牙',
    PL: '波兰',
    SE: '瑞典',
    NO: '挪威',
    DK: '丹麦',
    TR: '土耳其',
    UA: '乌克兰',
    AE: '阿拉伯联合酋长国',
    SA: '沙特阿拉伯',
    BR: '巴西',
    MX: '墨西哥',
  },
  year_hint: '{{start}} 至 {{end}} 的收入',
  estimated: '估算',
  apart: '单独计税的收入',
  nothing_title: '{{country}}不征收个人所得税',
  nothing_body: '没有可申报的减免，也无需报税。',
  non_resident: '非居民适用其他税务规定，大多不能申报这些减免，所以没有可记录的项目。',
  withheld: '预扣税款（{{withheld}}）',
  paid_yourself: '自行缴纳的税款',
  bank_tax: '银行代扣或你自行缴纳的税款',
  income_hint: '在你的 {{document}} 上，“{{salary}}”是薪水，“{{withheld}}”是从薪水中预扣的税款。',
  prefilled:
    '已根据 {{year}} 年的 {{count}} 笔薪资记录预填。请改为 {{document}} 上的“{{salary}}”，即你的税前薪水。',
  add_paid: '填写从薪水中预扣的税款，查看你的退税。',
  statement_hint: '无需收据。使用你的 {{document}} 或年度结单。',
  other_income: '报税时与薪水一并申报的利息、股息、特许权使用费及其他收入。',
  other_income_apart:
    '与薪水合并计税的特许权使用费、境外收入及其他收入。利息和股息单独计税，请勿计入。',
  deductions: '扣除额',
  credits: '税额抵免',
  gives_income: '从收入中扣除 {{amount}}',
  gives_tax: '抵免税款 {{amount}}',
  amount_placeholder: '例如：年度结单',
  disclaimer:
    '仅为估算，依据 {{authority}} 公布的规定。税务减免功能不会替你报税，也不能取代专业意见。',
  summary_other: '生意与租金',
  summary_footer: '来自 Money2Time 的估算。请对照你的 {{document}} 和年度结单检查。',
  hk_provisional: '已缴暂缴税',
  hk_other_income: '退休金及其他按薪俸计税的收入。利息、股息和股票收益无须缴税，请勿计入。',
  tw_other_income:
    '报税表上的退休金应税部分及其他收入，配偶的也计入。稿费和演讲费仅计入超过 NT$180,000 部分的 70%。利息和股息另有专栏。',
  de_other_income:
    '养老金的应税部分（Besteuerungsanteil）减去 €102 后的余额、特许权使用费和境外收入。利息和股息单独计税，请勿计入。',
  kr_other_income:
    '扣除연금소득공제后的公共养老金、特许权使用费及其他与薪水合并计税的收入。利息和股息单独计税，请勿计入。',
  th_other_income:
    '与薪水合并计税的特许权使用费、境外收入及其他收入。养老金填在薪水栏。利息和股息单独计税，请勿计入。',
  pensions_income: '与薪水合并计税的养老金、境外收入及其他收入。利息和股息单独计税，请勿计入。',
  pt_other_income: '退休金。利息和股息单独计税，请勿计入。',
  pension_free_income:
    '与薪水合并计税的境外收入及其他收入。国家养老金免税，利息和股息单独计税，均请勿计入。',
  tr_other_income:
    '境外收入及其他与薪水合并计税的收入，以及股息的一半（该一半须超过年度限额，2026 年为 ₺400,000）。免税的国家养老金和单独计税的利息请勿计入。',
  ua_income_abroad:
    '境外收入以及与工资合并计税的其他收入，须在 4 月 30 日前申报。不征税的国家养老金，以及单独计税的利息和股息，请勿计入。',
  payment_dates: '如果你分期缴税',
  other_dates: '其他日期',
  vn_rent_return: '租金报税表（01/BĐS）',
  vn_employer: '由雇主代你办理汇算',
  vn_business_return: '经营报税表（02/CNKD-TNCN-QTT）',
  cn_business_return: '生意的申报表（经营所得 B表）',
  gb_register: '去年没有报税的话，请告知 HMRC',
  instalment: '第 {{n}} 期（共 {{count}} 期）',
  interim: '中期缴款',
  th_half_year: '半年度报税表（ภ.ง.ด.94）',
  gb_other_income:
    '报税表上的应税养老金、福利金及其他收入。利息和股息另有专栏。请勿计入 ISA 收入。',
  ie_other_income:
    '报税表上的境外收入及其他收入。工作所得的养老金填在薪水栏，国家养老金另有专门问题。存款利息已由 DIRT 完税，请勿计入。',
  us_other_income:
    '报税表上的养老金、Social Security 的应税部分、失业金及其他收入。利息和股息另有专栏。',
  us_estimated: '已缴预估税款',
  au_other_income: '利息、股息及其所附的公司税抵免额、应税养老金和福利金，以及资本利得的应税部分。',
  ca_other_income: '利息、养老金、一半的资本利得，以及凭单上列明的股息应税额。',
  fr_other_income: '养老金和你收到的赡养费。养老金自动扣除 10%。利息和股息单独计税，请勿计入。',
  nl_other_income:
    '国家养老金等各类养老金、津贴，以及从伴侣处收到的赡养费；赡养费所涉的医疗保险缴费不在此计算。储蓄和投资单独计税，在 box 3 中，请勿计入。',
  es_other_income:
    '按一般税率表计税的其他收入，以及第二套住房的推定租金。养老金或失业金填在薪水栏。利息和股息另有专栏。',
  id_other_income:
    '报税表上的特许权使用费、车辆租金、境外收入及其他收入。银行利息、股息等已完税的收入请勿计入。',
  ph_other_income: '报税表上的其他收入。银行利息和股息已完税，请勿计入。',
  se_other_income:
    '报税表上的养老金及其他劳动收入。疾病和育儿津贴另有专门问题，利息和股息另有专栏。',
  no_other_income:
    '来自 Nav 或雇主的养老金。残疾津贴和 AAP 填在薪水栏。利息和股息各有专栏。这里不计算财富税。',
  dk_other_income: '养老金、福利金、SU 及其他无需缴纳 AM-bidrag 的收入。利息、股息和收益各有专栏。',
  br_other_income:
    '养老金及其他应税收入。第 13 个月薪水、利润分成和股息单独计税，请勿计入。含股息的年收入超过 R$600,000 时，可能须缴纳最低税，此处未计算。',
  mx_other_income:
    '银行年度结单上的实际利息及报税表上的其他收入。养老金仅计入每天超过 15 UMA（约每月 $53,500）的部分。股息另有专栏。',
  in_other_income:
    '利息、股息和遗属抚恤金。遗属抚恤金可扣除三分之一，最多 ₹25,000（旧税制为 ₹15,000）。雇主发放的养老金填在薪水栏。请勿计入资本利得、彩票奖金及加密货币收益。',
  cn_other_income:
    '稿酬所得按 56%、特许权使用费所得按 80% 计入收入额。如果只选了“租金”，请同时选“生意或自由职业”和“劳务报酬所得”，这样扣除才会计入。利息、股息所得已代扣代缴个人所得税，请勿计入。',
  nz_other_income:
    'NZ Super、利息、股息及其所附的税额抵免，以及承包报酬。PIE 和 KiwiSaver 收入单独计税，请勿计入。',
  jp_other_income:
    '扣除公的年金等控除后的公共养老金（若还有薪水，再减去 ¥100,000）、特许权使用费及其他与薪水合并计税的收入。利息和股息单独计税，请勿计入。',
  section: {
    donations: '捐款',
  },
  section_note: {
    donations: '请保留每笔捐款的正式收据。',
  },
  rules: {
    off_income: '计税前从收入中扣除。',
    part_off_income: '计税前从收入中扣除该金额的 {{percent}}。',
    scale_off_income: '计税前按官方标准从收入中扣除。',
    off_tax: '直接抵免税款。',
    no_cash: '仅限刷卡或转账支付的金额。',
    part_off_tax: '该金额的 {{percent}} 可抵免税款。',
    scale_off_tax: '按官方标准抵免税款。',
    per_day: '每天 {{amount}}。',
    per_hour: '每小时 {{amount}}。',
    per_km: '每公里 {{amount}}。',
    per_mile: '每英里 {{amount}}。',
    refundable: '即使无需缴税，也能领到这笔钱。',
    above: '只计入超过 {{amount}} 的部分。',
    above_share: '只计入超过你收入 {{percent}} 的部分。',
    above_lower: '只计入超过起扣额的部分。起扣额为 {{amount}} 或你收入的 {{percent}}，取较低者。',
    above_formula: '起扣额取决于你的收入，只计入超出部分。',
    up_to_share: '最高为你收入的 {{percent}}。',
    follows_income: '上限取决于你的收入。',
    shares: '与{{name}}共用一个上限。',
    each_child: '每个孩子各有上限，请勿计入超出部分。',
    each_person: '每人各有上限，请勿计入超出部分。',
    beats: '这类开销合计超过你本来就能扣除的 {{amount}}，才能多省税。',
    estimated: '填写实际金额前，先按你的薪水估算。',
    both: '将你和配偶的金额相加。',
    group: '这些项目共用 {{cap}} 的上限。',
    on_return: '报税表上的名称：{{name}}',
    cn_repairs: '计税前从租金中扣除。',
    gb_pension:
      '服务机构会按基本税率申请退税，直接存入你的账户。你按更高税率多缴的部分可在这里退回。',
    gb_gift_aid:
      '慈善机构会按基本税率申请退税，直接加到捐款中。你按更高税率多缴的部分可在这里退回。',
    ca_credit: '按联邦和省的最低税率分别抵免税款。',
    fr_real_costs: '金额超过薪水的 10% 时，改按该金额扣除。',
    pt_union: '可从收入中按双倍金额扣除。',
    pt_self_social: '超过营业收入 10% 的部分可从生意收入中扣除。',
    se_on_invoice: '已在发票中扣减，不影响退税。仍计入年度上限。',
    dk_local: '计算市政税和教会税时从收入中扣除，约可省下该金额四分之一的税款。',
    dk_interest: '计算市政税和教会税时从收入中扣除，另有少量税额抵免，设有年度上限。',
    ph_payroll: '雇主计算你的应税薪水时已经扣除。',
    br_full_tax: '申报总额超过统一的 20% 扣除额时，按完整申报方式抵免税款。',
    br_full: '申报总额超过统一的 20% 扣除额时，按完整申报方式计入。',
    in_old: '仅适用于旧税制。系统会采用税款较低的税制。',
    in_rent: '仅适用于旧税制。只计入租金超过薪水 10% 的部分，设有上限。',
    de_riester: '从收入中扣除比领取政府补贴更划算时，采用扣除方式，并收回补贴。',
  },
  extras: {
    surcharge: '附加税',
    local: '地方所得税',
    church: '教会税',
    social: '社保供款',
    hk_property: '物业税',
    hk_profits: '利得税',
    business_tax: '经营税款',
    rental_tax: '租金税款',
    jp_surtax: '复兴附加税',
    tw_dividends: '按 28% 计征的股息税',
    gb_class4: '第 4 类 National Insurance',
    gb_child_benefit: 'Child Benefit 补缴税款',
    gb_gift_aid: 'Gift Aid 须补足的税款',
    ie_usc: '统一社会费',
    ie_prsi: 'PRSI',
    us_self_employment: '自雇税',
    us_medicare: 'Medicare 附加税与投资税',
    au_medicare: 'Medicare 征费',
    au_surcharge: 'Medicare 附加费',
    au_study_loan: '助学贷款还款',
    ca_provincial: '省税',
    ca_health_premium: '安大略省医疗保险费',
    ca_cpp: '经营所得应缴的 CPP',
    de_child_benefit: '抵扣的子女津贴',
    de_trade_tax: '营业税',
    fr_high_income: '高收入者附加费',
    nl_adjustment: '最高税率档的扣除限制',
    nl_health: '医疗保险费（Zvw）',
    it_region: '地区附加税',
    it_town: '市政附加税',
    pl_solidarity: '团结附加税',
    se_pension_fee: '一般养老金缴费',
    se_fees: '丧葬、教会与公共服务费',
    se_house_fee: '房产费',
    se_pension_tax: '养老储蓄的工资税',
    se_capital: '资本所得税',
    no_bracket: '分级税',
    no_insurance: '国民保险',
    dk_am: 'AM-bidrag',
    dk_shares: '股息与收益税',
    ua_levy: '军事税',
    ua_other_income: '其他收入税款',
    in_cess: '医疗与教育附加税',
    cn_bonus: '全年一次性奖金应纳税额',
    nz_acc: 'ACC 劳动者征费',
    jp_surtax_defence: '复兴与国防附加税',
    de_riester: '收回的 Riester 补贴',
    se_invoices: '须退还的 RUT、ROT 和绿色税额抵免',
    ca_oas: '须退还的老年保障金',
  },
  filing: {
    form: '{{form}}',
    sign_in: '使用 {{login}} 登录 {{portal}}。',
    open: '打开 {{year}} 年的 {{form}}。',
    check_pay: '对照你的 {{document}} 核对预填的薪水和税款。',
    add_income: '填写生意、租金或其他收入及相关开销。',
    claims: '逐项填写下方报税摘要中的申报项目。',
    submit: '将结果与这里的估算核对，最迟于 {{date}} 提交。',
    pay: '如需补税，最迟于 {{date}} 缴清。退税会汇入你的银行账户。',
    pay_bill: '收到税单后，按税单上的期限缴税。',
    refund: '退税款会转入你的银行账户。',
    keep: '保存确认回执，再将这份报税表标记为已报税。',
    kr_data: '从 1 月 15 日起，在 Hometax 打开年终结算资料（연말정산 간소화）。',
    kr_add: '补上遗漏的收据，例如眼镜、租金或捐款收据。',
    kr_employer: '在雇主规定的期限内交上这些资料和扣除申报表。',
    kr_result: '退税会随 2 月薪水发放，应补缴的税款则从中扣除。',
    kr_missed: '有遗漏？可在 5 月报税时补报，或在五年内补报。',
    us_open: '打开 IRS Free File 或你的报税软件，开始填写 {{year}} 年的 {{form}}。',
    us_state: '大多数州另有州报税表，也要提交。',
    ca_open:
      '在 {{portal}} 软件中开始填写 {{year}} 年的 {{form}}，让软件从 {{login}} 自动导入你的凭单资料。',
    ca_quebec: '也要在同一天或之前向 Revenu Québec 提交魁北克省报税表（TP-1）。',
    it_payroll: '从 7 月起，雇主会随薪水发放退税，或从中扣除应补缴的税款。',
    pt_invoices: '最迟在 2 月底到 e-Fatura 核对发票。',
    ph_substituted:
      '你和配偶是否都全年只为一位雇主工作、预扣税款无误且没有其他收入？如果是，雇主发出的 {{document}} 就算作报税表，无需另行报税。',
    ph_open: '在 {{portal}} 软件包中打开 {{form}}，填入你的 {{login}}。',
    br_parts: '应缴超过 R$100？可分最多 8 个月缴纳，从第二期起加收利息。',
    ph_half: '应缴税款超过 ₱2,000？其中一半可延至 10 月 15 日缴纳。',
    gb_no_return: '只有薪水时可能无需报税：可在线申请工作开支和养老金税务减免，最多可追溯四年。',
    gb_digital:
      '经营和租金收入（扣除成本前）合计每年超过 {{limit}} 时，请使用 Making Tax Digital 软件：须在 8 月 7 日、11 月 7 日、2 月 7 日和 5 月 7 日前提交更新。',
    nz_acc: 'ACC 会直接向你的生意收取费用，这里不计入。',
    id_rent: '租金的 10% 须在收到租金次月 15 日前缴纳，除非租你房子的公司已代扣。',
    vn_vat: '每年超过 ₫10 亿的经营或租金收入还须缴纳增值税，这里不计入。',
    cn_rent_monthly: '租金不在这份申报表内，须在每月结束后 15 日内另行申报。',
    tr_payroll: '把保费收据、工会会费凭证和残障报告交给雇主，按月发薪时就会计入。',
    tr_no_return:
      '如果只有一位雇主，且没有租金或生意收入，就无需报税。薪水中扣缴的税款就是最终税款。',
    ua_single_quarterly:
      '单一税申报表（Декларація платника єдиного податку）须另外提交：每季度结束后 40 天内提交一次，最后一次的期限为 {{single}}。',
    ua_single_yearly:
      '单一税申报表（Декларація платника єдиного податку）须另外提交：每年一次，期限为 {{single}}。',
    nz_automatic: '从 5 月下旬起，Inland Revenue 会自动计算你的税款。请到 {{portal}} 核对结果。',
    nz_other_costs: '在该评税结果中补填收入保障保险费、税务代理费或投资开销。',
    nz_separate: '在 {{portal}} 单独申报捐款和托儿费。款项另行发放，最多可追溯四年。',
  },
  checklist: {
    document: '每位雇主发出的 {{year}} 年 {{document}}。',
    statements: '保险、养老金和贷款的年度结单。',
    receipts: '申报项目的收据和发票。',
    business: '生意收入和开销记录及相关发票。',
    rental: '已收租金及房产相关开销的收据。',
    investments: '利息和股息年度结单。',
    keep: '请将收据和记录保存 {{years}} 年。',
  },
  questions: {
    resident: {
      title: '{{year}} 年大部分时间你都住在那里吗？',
      info: '住满半年通常就算税务居民。',
    },
    marital: {
      title: '婚姻状况',
    },
    disabled: {
      title: '你有经官方认定的残障吗？',
    },
    incomeTypes: {
      title: '你的收入来源是？',
    },
    children: {
      title: '你供养的子女',
    },
    hk_spouse: {
      title: '你的配偶',
      info: '配偶没有薪俸或夫妻合并评税时，可享有已婚人士免税额。合并评税不会让你多缴税。如果分开评税税款较低，税务局会分别发出税单。',
      options: {
        none: '没有薪俸',
        separate: '分开评税',
        joint: '合并评税',
      },
    },
    hk_home: {
      title: '你的住房',
      info: '如果你和配偶在香港均无自有住宅，按已加盖印花的租约缴付的住宅租金可计入。',
      options: {
        rent: '我租房',
        loan: '我偿还住房贷款',
        neither: '都不是',
      },
    },
    hk_sole_carer: {
      title: '子女主要由你独力照顾吗？',
      info: '年内只要有一段时间已婚且与配偶同住，该年就不适用。',
    },
    hk_home_with_child: {
      title: '你是否与 2023 年 10 月 25 日或之后出生的子女同住？',
      info: '年内须同住至少六个月。符合条件可提高住宅租金或居所贷款利息的扣除上限。',
    },
    hk_dependants: {
      title: '你供养的家人',
      info: '你或配偶的父母、祖父母或外祖父母，须居于香港且无人另行申报供养。若未同住，年内须给付至少 HK$12,000 的生活费。',
    },
    hk_insurance: {
      title: '自愿医保计划（VHIS）',
      info: '你或配偶持有的认可产品所保障的本人、配偶、子女、父母、祖父母、外祖父母及兄弟姊妹。',
    },
    vn_region: {
      title: '工作地点所属的最低工资区',
      info: '这决定了按多少薪水扣缴失业保险费。大城市大多属于第 I 区。',
    },
    vn_dependants: {
      title: '你供养的人',
      info: '未满 18 岁或仍在读且收入微薄的子女，以及已过劳动年龄或无劳动能力且收入微薄的配偶或父母。登记后，每人只能由一名纳税人申报。',
    },
    kr_spouse: {
      title: '你的配偶收入微薄或没有收入吗？',
      info: '年所得不超过 ₩100 万，或年薪不超过 ₩500 万。2027 年起分别为 ₩300 万和 ₩750 万。',
    },
    kr_newly_wed: {
      title: '你在 {{year}} 年登记结婚了吗？',
    },
    kr_woman: {
      title: '你是已婚女性，或有家人要供养的女性户主吗？',
      info: '收入不超过 ₩3,000 万时，可额外扣除一小笔金额。',
    },
    kr_expense_rate: {
      title: '行业代码对应的简易经费率',
      info: '填写 Hometax 上你的行业代码对应的 단순경비율，其他个人服务为 64.1%。上年营业收入须低于 ₩3,600 万，或开业首年低于 ₩7,500 万。否则请填 0，并填写实际开销。没有薪水时，公益捐款算作这类开销。',
    },
    kr_small_firm: {
      title: '中小企业员工所得税减免',
      info: '仅适用于已通过雇主申请的人。青年指入职时 15 至 34 岁的人。其他包括年满 60 岁者、残障人士或中断职业后重返工作岗位的人。自 2027 年起，部分地区的“其他”最高可减免 90%，这里不计入。',
      options: {
        none: '无',
        youth: '青年（90%）',
        other: '其他（70%）',
      },
    },
    kr_children: {
      title: '你供养的子女',
      info: '20 岁或以下且收入微薄。残障子女不限年龄。',
    },
    kr_dependants: {
      title: '你供养的其他人',
      info: '收入微薄且无人另行申报供养的家人。',
    },
    kr_home: {
      title: '你的住房',
      info: '只有在 12 月 31 日全家名下均无住房时，才能计入租金、租房押金贷款和住房储蓄。',
      options: {
        rent: '按月付租',
        jeonse: '全租房（Jeonse），有贷款',
        free: '没有自有住房、租金或贷款',
        own: '自有住房，有房贷',
        paid: '自有住房，无房贷',
      },
    },
    kr_mortgage_kind: {
      title: '你的房贷',
      options: {
        both: '15 年及以上，固定利率且分期还本',
        one: '15 年及以上，符合其中一项',
        neither: '15 年及以上，两项均不符合',
        short: '10 至 15 年，固定利率或分期还本',
      },
    },
    th_spouse: {
      title: '你的配偶',
      info: '联合报税会将两人的收入合并，按同一税率表计税。双方都有收入时，联合报税通常省不了税。',
      options: {
        none: '没有收入',
        separate: '分开报税',
        joint: '有收入，与我联合报税',
      },
    },
    th_senior: {
      title: '你是否年满 65 岁或持有残障证？',
    },
    th_spouse_senior: {
      title: '你的配偶年满 65 岁，或持有残疾证吗？',
    },
    th_trade: {
      title: '你经营哪类生意？',
      info: '大多数行业可按固定比例扣除开销，无需收据。实际开销更高时可按实扣除，但自由职业报酬除外：这类报酬可扣除一半，与薪水合计最多 ฿10 万。',
      options: {
        shop: '零售、餐饮或运输',
        freelance: '自由职业报酬或佣金',
        profession: '法律、工程或会计',
        medicine: '医疗或美术',
        other: '其他',
      },
    },
    th_children: {
      title: '你供养的子女',
      info: '未满 20 岁，或在读高等教育且不超过 25 岁，收入须低于 30,000 泰铢。计算出生顺序时，所有出生过的子女都要算上。',
    },
    th_dependants: {
      title: '你供养的其他人',
      info: '年满 60 岁且收入不超过 30,000 泰铢的父母，每人只能由一名子女申报。配偶无收入时，其父母也可计入。',
    },
    jp_age: {
      title: '你在 12 月 31 日的年龄',
    },
    jp_spouse_pay: {
      title: '配偶的全年薪水',
      info: '填写税前金额，没有则填 0。超过 ¥169 万后扣除额递减，达到 ¥207 万时不再扣除。',
    },
    jp_spouse_70: {
      title: '你的配偶年满 70 岁了吗？',
    },
    jp_blue: {
      title: '你采用哪种记账方式？',
      info: '采用蓝色申报须在当年 3 月 15 日或之前获得税务署批准。出租少于约 10 个房间或 5 栋房屋时，请选简易记账。自 2027 年起，两年前收入超过 ¥1,000 万的生意采用简易记账时，不再享有扣除。',
      options: {
        white: '白色申报',
        simple: '蓝色申报，简易记账',
        books: '蓝色申报，复式记账',
        full: '蓝色申报，复式记账并使用 e-Tax',
        ebooks: '蓝色申报，认可电子账簿并使用 e-Tax',
      },
    },
    jp_pension: {
      title: '你的养老保险身份',
      info: '这决定了你可向 iDeCo 缴纳的金额。',
      options: {
        employee: '雇员',
        companyPension: '有企业年金的雇员',
        civilServant: '公务员',
        selfEmployed: '自雇人士',
        spouse: '受供养的配偶',
      },
    },
    jp_family: {
      title: '你供养的家人（按年龄）',
      info: '截至 12 月 31 日，所得不超过 ¥620,000（薪水不超过 ¥136 万）的亲属。配偶除外。',
    },
    jp_student_pay: {
      title: '19 至 22 岁子女超出上述标准时的全年薪水',
      info: '薪水不超过 ¥159 万时可享有全额扣除，不超过 ¥197 万时仍可享有较低的扣除额。没有则保留 0。',
    },
    jp_disability: {
      title: '本人及家人的残障情况',
    },
    jp_widow: {
      title: '你是丧偶或离婚后没有伴侣的女性吗？',
      info: '离婚后须有供养对象才符合条件。',
    },
    jp_working_student: {
      title: '你是勤工俭学的学生吗？',
    },
    jp_home_loan: {
      title: '你享有住房贷款税额抵免吗？',
      info: '适用于贷款期限至少十年的自住住房贷款，且须在最近十年内入住，部分情况为 13 年内。',
      options: {
        none: '否',
        since2022: '2022 年或之后入住',
        before2022: '2021 年或之前入住',
      },
    },
    jp_loan_limit: {
      title: '你的住房贷款限额',
      info: '见税额抵免证明。2026 年入住的新建认证住宅为 ¥4,500 万，ZEH 为 ¥3,500 万，符合节能标准的住宅为 ¥2,000 万。年轻家庭的限额更高。',
    },
    tw_married: {
      title: '你已婚吗？',
      info: '夫妻合报一份申报书。系统会采用税款最低的所得合并计算方式。',
    },
    tw_cost_rate: {
      title: '执行业务费用率',
      info: '未设账时，按规定比例认列必要费用。程序员和多数经纪人为 20%，保险经纪人为 26%，律师为 30%，会计师为 35%，表演人为 45%。实际费用更高时可按实认列。经营小商店的，请将税务机关核定的利润填在其他收入中。',
    },
    tw_seniors: {
      title: '有几人年满 70 岁？',
      info: '只算你和配偶。父母和祖父母在下方填写。',
    },
    tw_rents: {
      title: '你租屋自住吗？',
      info: '申报户须无自有房屋，但因工作、就学或就医在外地租房的除外。只要有所得适用 20% 的税率，或股息适用 28% 的税率，租金就不能再计入。',
    },
    tw_dependants: {
      title: '同一申报户的其他成员',
      info: '年满 60 岁的父母，以及未成年、在校就学或无谋生能力的兄弟姐妹。',
    },
    gb_scotland: {
      title: '你的主要住所位于苏格兰吗？',
    },
    gb_marriage: {
      title: 'Marriage Allowance',
      info: '收入较低且收入不超过 £12,570 的一方，可将 £1,260 的免税额转给按基本税率缴税的配偶或民事伴侣。',
      options: {
        none: '未使用',
        get: '由我接收',
        give: '由我转出',
      },
    },
    gb_blind: {
      title: '你已登记为重度视障人士吗？',
      info: '在苏格兰和北爱尔兰，如果你无法从事需要视力的工作，请选择“是”。',
    },
    gb_pensioner: {
      title: '{{year}} 年 4 月 6 日，你是否已超过领取 State Pension 的年龄？',
    },
    gb_child_benefit: {
      title: '你为多少名子女领取 Child Benefit？',
    },
    gb_higher_earner: {
      title: '你的收入比伴侣高吗？',
      info: '收入超过 £60,000 时，伴侣中收入较高的一方须退回部分 Child Benefit。独居请选择“是”。',
    },
    age: {
      title: '你在 {{year}} 年底的年龄',
    },
    ie_status: {
      title: '你采用哪种评税方式？',
      info: '夫妻和民事伴侣通常按双方收入合并评税。',
      options: {
        single: '单身',
        joint: '与配偶合并评税',
        widowed: '丧偶',
      },
    },
    ie_landlord: {
      title: '你享有 Rental Income Relief 吗？',
      info: '适用于已在 RTB 登记且持续出租四年的房屋。',
    },
    ie_side_income: {
      title: '你的薪水之外的收入，扣除成本后是否超过 €5,000，或扣除前超过 €30,000？',
      info: '超过则须填写 Form 11。未超过时，Revenue 会通过你的税额抵免来收税。',
    },
    ie_spouse_welfare: {
      title: '配偶领取的国家养老金（State pension）或其他应税福利',
    },
    ie_spouse_card: {
      title: '你的配偶年满 70 岁，或持有全额医疗卡（full medical card）吗？',
    },
    ie_medical_card: {
      title: '你持有全额医疗卡吗？',
      info: '收入不超过 €60,000 时，可少缴 USC。',
    },
    ie_home_carer: {
      title: '你们其中一人是否在家照顾他人？',
      info: '照顾子女、年满 65 岁的人或丧失行为能力的人，配偶除外。照顾者收入须较低。',
    },
    ie_single_parent: {
      title: '你独自抚养孩子吗？',
      info: '孩子一年中与你同住超过半年，且你没有与伴侣同住。',
    },
    ie_people: {
      title: '哪些情况适用于你？',
    },
    us_resident: {
      title: '你是美国公民、绿卡持有人或美国居民吗？',
      info: '公民和绿卡持有人无论住在哪里都要报税。',
    },
    us_spouse_plan: {
      title: '你的配偶有单位提供的退休计划吗？',
      info: '如果你们分开报税，且全年分居，请选择“否”。',
    },
    us_under_24: {
      title: '你未满 24 岁吗？',
      info: '未满 24 岁时，大学税额抵免超出应缴税款的部分很少会返还。',
    },
    us_status: {
      title: '报税身份',
      info: '户主须未婚，与子女或亲属同住，并承担超过一半的家庭开销。有子女的丧偶人士可在两年内选择联合报税。分开报税时，若配偶选择逐项扣除，你就不能使用标准扣除额。',
      options: {
        single: '单身',
        joint: '已婚，联合报税',
        head: '户主',
        separate: '已婚，分开报税',
      },
    },
    us_age: {
      title: '你在 12 月 31 日的年龄',
    },
    us_work_plan: {
      title: '你有单位提供的退休计划吗？',
      info: '见 W-2 第 13 栏。收入较高时，有单位退休计划会降低 IRA 可扣除的金额。',
    },
    us_hsa: {
      title: '健康储蓄账户（HSA）',
      info: '须搭配保障你本人或全家的高自付额医疗保险计划。',
      options: {
        none: '无',
        self: '保障本人',
        family: '保障全家',
      },
    },
    au_resident: {
      title: '你是澳大利亚税务居民吗？',
      info: '通常住满六个月就算。持打工度假签证（417 或 462）请选择“否”，另有适用税率。',
    },
    au_age: {
      title: '你在 6 月 30 日的年龄',
    },
    au_new_rental: {
      title: '你是在 2026 年 5 月 12 日之后购买这套出租房的吗？',
      info: '从 2027-28 年度起，除非购入的是新建住房，否则出租亏损只能抵减租金收入。',
    },
    au_medicare: {
      title: '你有资格享用 Medicare 吗？',
      info: '多数临时签证持有人没有资格。取得 Services Australia 的证明后，即可免缴 Medicare 征费。',
    },
    au_study_loan: {
      title: '助学贷款未还余额',
      info: '填写 ATO 账户上的 HELP、VSL 及其他助学贷款余额。没有则保留 0。',
    },
    au_partner: {
      title: '6 月 30 日你有伴侣吗？',
      info: '包括已婚或同居。伴侣的收入会影响 Medicare 征费和部分税额抵免。',
    },
    au_partner_income: {
      title: '伴侣的应税收入',
    },
    au_family: {
      title: '家庭与医疗保障',
    },
    au_unused_super: {
      title: '往年未用的退休金供款额度',
      info: '可在 myGov 查看。仅限去年 6 月底退休金余额低于 $500,000 的人。',
    },
    au_zone: {
      title: '你住在偏远地区吗？',
      info: '须为你的常住地，且年内居住超过半年。可查阅 ATO 的分区表确认所属区域。',
      options: {
        none: '否',
        a: 'A 区',
        b: 'B 区',
        special: '特殊地区',
      },
    },
    ca_province: {
      title: '12 月 31 日居住的省份',
      info: '这决定了你的省税。魁北克省另有报税表（TP-1），因此该省在这里仅计算联邦税。艾伯塔省、魁北克省和努纳武特地区的劳工福利金有各自的金额，这里不计入。',
    },
    ca_age: {
      title: '你在 12 月 31 日的年龄',
    },
    ca_pension: {
      title: '你有领取私人养老金或 RRIF 款项吗？',
      info: '请填在其他收入中。65 岁之前，只有雇主养老计划的终身养老金可计入。',
    },
    ca_student: {
      title: '你是否全日制就读了至少 13 周？',
      info: '没有子女的全日制学生不能领取劳工福利金。',
    },
    ca_disabled: {
      title: '你的残障税额抵免申请（T2201）获批了吗？',
    },
    ca_partner: {
      title: '你有配偶或同居伴侣吗？',
    },
    ca_partner_income: {
      title: '伴侣的净收入',
      info: '见伴侣报税表第 23600 行。没有则填 0。',
    },
    ca_partner_work: {
      title: '伴侣的工作收入',
      info: '仅限薪水和利润，会计入劳工福利金。',
    },
    ca_children: {
      title: '与你同住的子女',
    },
    ca_rrsp_limit: {
      title: 'RRSP 扣除上限',
      info: '见最新的评税通知书。填 0 则按今年的薪水计算。',
    },
    ca_fhsa_room: {
      title: '去年未用的 FHSA 额度',
      info: '会加到今年的额度中。今年才开户请保留 0。',
    },
    ca_first_home: {
      title: '你在 {{year}} 年首次购房吗？',
      info: '今年及之前四年内，你和你的伴侣都没有住过自己拥有的住房。',
    },
    de_status: {
      title: '你如何报税？',
      info: '夫妻和登记伴侣通常合并评税（Zusammenveranlagung）更省税。',
      options: {
        single: '单独报税',
        joint: '与配偶联合报税',
      },
    },
    de_hebesatz: {
      title: '你所在城镇的营业税税率（Hebesatz）',
      info: '见营业税税单，例如 400%。自由职业不缴营业税，请保持 0。',
    },
    de_turned_64: {
      title: '你在哪一年满 64 岁？',
      options: {
        no: '还没有，或就在今年',
      },
    },
    de_spouse_turned_64: {
      title: '你的配偶在哪一年满 64 岁？',
      options: {
        no: '还没有，或就在今年',
      },
    },
    de_church: {
      title: '你缴纳教会税吗？',
      options: {
        none: '否',
        south: '是，在巴伐利亚州或巴登-符腾堡州',
        other: '是，在其他州',
      },
    },
    de_disability: {
      title: '残障程度',
      info: '以通知书上的等级为准。生活不能自理或失明指有 H、Bl 或 TBl 标记，或护理等级为 4 或 5 级。',
      options: {
        none: '无',
        helpless: '生活不能自理或失明',
      },
    },
    de_private_health: {
      title: '私人医疗保险',
    },
    de_benefits: {
      title: '已领的育儿、失业或病假津贴',
      info: '包括 Elterngeld、Arbeitslosengeld、Kurzarbeitergeld 或 Krankengeld。这些收入免税，但会提高其他收入的适用税率。',
    },
    de_family: {
      title: '你供养的家人',
    },
    de_single_parent: {
      title: '你独自抚养子女，家中没有其他成年人吗？',
    },
    de_carer: {
      title: '你在家无偿照顾亲属吗？',
      info: '填写被照顾者的护理等级（Pflegegrad）。',
      options: {
        none: '否',
      },
    },
    fr_status: {
      title: '婚姻状况',
      info: '未签订 PACS 的未婚伴侣须各自报税。',
      options: {
        single: '单身或离婚',
        couple: '已婚或已签订 PACS',
        widowed: '丧偶',
      },
    },
    fr_trade: {
      title: '你经营哪类生意？',
      info: '微型企业按营业收入的固定比例计税，与实际开销无关。',
      options: {
        goods: '销售商品',
        services: '服务业',
        professions: '自由职业',
        books: '实际开销（régime réel）',
      },
    },
    fr_maintenance_received: {
      title: '收到的赡养费',
      info: '你的其他收入中，以 pension alimentaire 形式收到的部分。10% 扣除的最低限额仅适用于退休金。',
    },
    fr_first_hire: {
      title: '这是你第一年直接雇用家政帮手吗？',
      info: '那么多计入 €3,000。',
    },
    fr_letting: {
      title: '你的租金如何计税？',
      info: '按租金的固定比例计税，与实际开销无关。年租金上限为不带家具 €15,000，带家具 €83,600。',
      options: {
        bare: '不带家具，micro-foncier',
        furnished: '带家具，micro-BIC',
        books: '未配家具，实际费用（régime réel）',
        furnishedBooks: '配有家具，实际费用（régime réel）',
      },
    },
    fr_home: {
      title: '你住在哪里？',
      options: {
        mainland: '法国本土或科西嘉岛',
      },
    },
    fr_family: {
      title: '家庭成员',
      info: '未满 18 岁的子女，或与你一同申报且不超过 25 岁的在读子女。',
    },
    fr_lone_parent: {
      title: '只有你和子女一起生活吗？',
      info: '1 月 1 日没有伴侣同住（T 栏）。',
    },
    fr_low_tax: {
      title: '你 2025 年领取过养老金，且当年税款低于 €61 吗？',
      info: '那么 2026 年养老金的 10% 扣除仍沿用原先较高的上限。',
    },
    fr_raised_alone: {
      title: '你曾独自抚养子女五年吗？',
      info: '且你目前独居（L 栏）。',
    },
    fr_plan_ceiling: {
      title: '退休储蓄计划上限',
      info: '见上次税单上的“Plafond épargne retraite”。填 0 则按今年的薪水计算。',
    },
    nl_pensioner: {
      title: '你已达到领取国家养老金（AOW）的年龄吗？',
      info: '今年年满 67 岁。从生日的次年起选“是”；生日当年你还可享受老年人税额抵免，此处不计算。',
    },
    nl_hours: {
      title: '你每年投入 1,225 小时经营生意吗？',
      info: '创业新手指过去五年中至少有一年未经营生意，且此前最多申报过两次的人。',
      options: {
        no: '否',
        yes: '是',
        starter: '是，属于创业新手',
      },
    },
    nl_home_value: {
      title: '自有住房价值（WOZ）',
      info: '见市政府的年度通知。租房请保留 0。',
    },
    nl_annuity_room: {
      title: '年金缴费额度（jaarruimte）',
      info: '使用 Belastingdienst 的计算器得出的金额。填 0 时，为超过某一金额部分收入的 30%；有单位养老金的话，额度会更小。请加上以往年度未用完的额度（reserveringsruimte）。',
    },
    nl_born_1945: {
      title: '你是 1946 年之前出生的吗？',
    },
    nl_partner_pensioner: {
      title: '你的伴侣已到领取国家养老金（AOW）的年龄吗？',
    },
    nl_partner: {
      title: '你有税务伴侣吗？',
      info: '配偶，或与你同住且共同育有子女、共有住房、共同立有遗嘱或共享养老金的人。',
    },
    nl_partner_income: {
      title: '伴侣的年收入',
    },
    pl_partner_pay: {
      title: '伴侣的全年薪水',
      info: '税款和社保缴费前的金额。',
    },
    nl_lower_earner: {
      title: '你的工作收入比伴侣低吗？',
      info: '那么在职父母税额抵免归你。如果收入相同，则归年长的一方。',
    },
    nl_young_child: {
      title: '你有未满 12 岁的子女同住吗？',
      info: '在十二年前那一年的年初之后出生，且在你的住址居住至少六个月。',
    },
    es_region: {
      title: '12 月 31 日居住的自治区',
      info: '一半税款归自治区。纳瓦拉和巴斯克地区有自己的税制，此处不涵盖。',
    },
    es_filing: {
      title: '你如何报税？',
      info: '一方收入微薄或没有收入时，联合报税通常更划算。',
      options: {
        single: '单独报税',
        joint: '与配偶联合报税',
        parent: '以单亲家长身份与子女联合报税',
      },
    },
    es_letting: {
      title: '租约',
      info: '出租供人居住的住房，部分利润可免税。有些出租情况可享更多减免，例如降低租金，或在住房紧张地区租给年轻人。',
      options: {
        before: '2023 年 5 月 26 日前签订',
        since: '该日或之后签订',
        none: '非住宅用途出租',
      },
    },
    es_family: {
      title: '与你同住的家人',
      info: '收入不超过 €8,000。子女须未满 25 岁，残障子女不限年龄。',
    },
    es_halves: {
      title: '另一位家长也申报这些子女吗？',
      info: '父母分开报税时各申报一半。',
    },
    es_mother: {
      title: '你是母亲，并在孩子出生后参加了社会保险吗？',
      info: '参加社会保险至少 30 天，或在孩子出生时领取福利金。',
    },
    es_large_family: {
      title: '多子女家庭资格',
      options: {
        none: '无',
        general: '普通',
        special: '特殊',
      },
    },
    it_region: {
      title: '1 月 1 日居住的大区',
    },
    it_town_rate: {
      title: '所在市镇的附加税率',
      info: '见薪资单或财政部网站上的“Addizionale comunale”。多数市镇征收 0.8%。',
    },
    it_town_free: {
      title: '市镇免税门槛',
      info: '收入低于门槛时市镇不征税，超过时按全部收入计税。没有门槛则填 0。',
    },
    pension_as_pay: {
      title: '你领取的是养老金而不是薪水吗？',
      info: '请把养老金填作薪水。',
    },
    it_regime: {
      title: '你的生意如何计税？',
      info: '普通税制：按收入减去开销计税。定额税制（regime forfettario）的税率为 15%，新开业的前五年为 5%。',
      options: {
        ordinary: '普通税制，以专业人士身份',
        trade: '普通税制，经营商店或其他行业',
        flat15: '固定税率 15%',
        flat5: '固定税率 5%',
      },
    },
    it_coefficient: {
      title: '所属行业的核定利润率',
      info: '定额税制下，营业收入中计税的比例为专业服务 78%，商业和餐饮业 40%，其他大多数行业 67%。',
    },
    it_letting: {
      title: '你的租金如何计税？',
      options: {
        flat: '固定税率（cedolare secca）',
        agreed: '固定税率，协议租金',
        ordinary: '与其他收入合并计税',
      },
    },
    it_tenant: {
      title: '你的主要住所是租来的吗？',
      info: '搬迁指过去三年因工作搬到其他大区且搬迁距离超过 100 公里的雇员。年轻租户须为 20 至 30 岁，且在租住的前四年内。',
      options: {
        none: '否',
        free: '是，市场租金',
        agreed: '是，协议租金',
        moved: '是，因工作搬迁',
        young: '是，属于年轻租户',
      },
    },
    it_tenant_rent: {
      title: '你一年付的租金',
    },
    it_before_2025: {
      title: '以下哪些是 2025 年之前的？',
      info: '收入超过 €75,000 时，这些不受费用上限限制。2025 年之前付的装修费，不论哪套住房都可退回一半。',
      options: {
        mortgage: '购房贷款',
        insurance: '你的人寿保险或意外保险',
        renovation: '你付的装修费',
      },
    },
    it_spouse: {
      title: '配偶的收入是否不超过 €2,840.51？',
    },
    it_family: {
      title: '你供养的家人',
      info: '24 岁或以下子女的收入不得超过 €4,000，超过 24 岁则不得超过 €2,840.51。年满 30 岁的残障子女归入 21 至 29 岁组。父母须与你同住且收入微薄。境外亲属仅限欧盟或欧洲经济区公民。',
    },
    it_whole: {
      title: '子女减免全部由你申报吗？',
      info: '父母各申报一半，或由收入较高的一方全额申报。',
    },
    pt_place: {
      title: '你住在哪里？',
      options: {
        mainland: '葡萄牙本土',
      },
    },
    pt_town_rate: {
      title: '所在市镇分得的税款比例',
      info: '市镇最多保留 5%，可将其中一部分退给你。比例见 Portal das Finanças，若为 5% 则没有返还。',
    },
    pt_filing: {
      title: '你如何报税？',
      info: '夫妻每年都可以任选一种方式。',
      options: {
        single: '单身',
        joint: '与配偶联合报税',
        separate: '已婚，分开报税',
      },
    },
    pt_age: {
      title: '你在 1 月 1 日的年龄',
    },
    pt_jovem: {
      title: 'IRS Jovem',
      info: '35 岁或以下，且未列入父母的报税表。按你有自己工作收入的年数计算。不能与面向迁居葡萄牙者的税制同时使用。',
      options: {
        none: '否',
        first: '第 1 年',
        second: '第 2 至 4 年',
        fifth: '第 5 至 7 年',
        eighth: '第 8 至 10 年',
      },
    },
    pt_trade: {
      title: '你经营哪类生意？',
      options: {
        professions: '清单所列的专业服务',
        services: '其他服务',
        sales: '销售、餐饮或酒店业',
      },
    },
    pt_started: {
      title: '经营年数',
      options: {
        first: '第 1 年',
        second: '第 2 年',
        later: '第 3 年或之后',
      },
    },
    pt_lease: {
      title: '你出租哪类房产？',
      options: {
        moderate: '住宅，月租不超过 €2,300',
        usual: '住宅，其他租金',
        five: '住宅，租期至少 5 年',
        ten: '住宅，租期至少 10 年',
        twenty: '住宅，租期至少 20 年',
        other: '非住宅',
      },
    },
    pt_disability: {
      title: '经认定的残障程度',
      options: {
        none: '无或低于 60%',
      },
    },
    pt_spouse_disability: {
      title: '配偶经认定的残障程度',
      options: {
        none: '无或低于 60%',
      },
    },
    pt_family: {
      title: '家庭成员',
      info: '25 岁或以下且收入不超过最低工资的子女。父母须与你同住且领取最低养老金。',
    },
    pt_lone_parent: {
      title: '你家是单亲家庭吗？',
    },
    id_method: {
      title: '你的生意如何计税？',
      info: 'Norma 和 0.5% 税率适用于年销售额不超过 Rp48 亿的生意。采用 Norma 须最迟于当年 3 月 31 日通知 DJP。0.5% 税率适用于小店和小生意销售额超过 Rp5 亿的部分，专业服务除外。',
      options: {
        norma: 'Norma，固定利润率',
        books: '按账簿，以收入减去开销计税',
        final: '小企业税，0.5%',
      },
    },
    id_norma: {
      title: '你所在行业的 Norma 比率',
      info: 'DJP 按职业和城市规定的利润率。多数专业服务为 50%，设计和教学约为 30%。',
    },
    id_family: {
      title: '1 月 1 日你供养的人',
      info: '无收入的子女、父母或配偶的父母，最多三人。兄弟姐妹不计入。',
    },
    ph_job: {
      title: '你的工作',
      options: {
        private: '私营企业',
        government: '政府部门',
        minimum: '领取最低工资',
      },
    },
    ph_regime: {
      title: '你的生意如何计税？',
      info: '第一季度选定，全年适用。销售额超过 ₱300 万时不适用 8% 税率，改按普通税率计税，这时请选择“逐项列报开销”。选择另两种方式时，除非已登记增值税，否则还须每季度缴纳 3% 的营业额税。月租不超过 ₱15,000 的住房免缴此税。',
      options: {
        eight: '销售额的 8%',
        standard: '标准扣除，销售额的 40%',
        itemised: '逐项列报开销',
      },
    },
    pl_relief: {
      title: '你的部分薪水免税吗？',
      info: '以下人士最多可有 85,528 zł 薪水免税：未满 26 岁、迁回波兰后四年内、育有至少四名子女，或超过退休年龄仍工作且未领取养老金。',
      options: {
        none: '否',
        youth: '我未满 26 岁',
        return: '我已迁回波兰',
        large: '我有四名或更多子女',
        senior: '我超过退休年龄仍在工作',
      },
    },
    pl_commutes: {
      title: '你的住处和工作地点在不同的市镇吗？',
      info: '雇主没有为此发放津贴。',
    },
    pl_several_jobs: {
      title: '你同时有不止一份工作吗？',
    },
    pl_regime: {
      title: '你的生意如何计税？',
      options: {
        scale: '累进税率，12% 和 32%',
        flat: '固定税率 19%',
        lump: '按营业收入定率计税（ryczałt）',
      },
    },
    pl_lump_rate: {
      title: '你的 ryczałt 税率',
      info: '多数服务业为 8.5%，IT 业为 12%，商业为 3%，专业服务最高为 17%。',
    },
    pl_disabled: {
      title: '你或你供养的人有残障证明吗？',
      info: '领取残障养老金也算。你可以为收入微薄的配偶、父母或兄弟姐妹申报。子女的情况在下方填写。',
    },
    pl_filing: {
      title: '你如何报税？',
      info: '生意按 19% 税率或 ryczałt 计税时，两种联合报税方式均不适用。',
      options: {
        single: '单独报税',
        joint: '与配偶联合报税',
        parent: '以单亲家长身份报税',
      },
    },
    pl_married: {
      title: '你全年都已婚吗？',
      info: '有一个孩子时，由你们两人的收入决定子女减免额。',
    },
    pl_children: {
      title: '你申报减免的子女',
      info: '未满 18 岁，或未满 25 岁且收入微薄的学生。父母可自行分配减免额。',
    },
    se_town_rate: {
      title: '地方税率',
      info: '按上一年 11 月 1 日居住地的市镇和地区税率合计。平均为 32.38%。',
    },
    se_church_rate: {
      title: '教会费',
      info: '瑞典教会会员约缴 1%。非会员请保留 0。',
    },
    se_senior: {
      title: '你出生于 1959 年或之前吗？',
    },
    se_benefits: {
      title: '疾病、育儿或失业津贴',
      info: '填写年内 Försäkringskassan 或你的 a-kassa 发放的税前金额。',
    },
    se_work_pension: {
      title: '雇主有为你缴纳养老金吗？',
      info: '自己的养老储蓄只有在雇主未缴纳时，或用生意的利润存入时，才可计入。',
    },
    se_house_fee: {
      title: '房屋的房产费',
      info: '填写预填报税表上你承担的份额。公寓请保留 0。',
    },
    se_place: {
      title: '你住在哪里？',
      info: '斯德哥尔摩的丧葬费较低。北部和内陆的部分市镇有地区税务减免，见 Skatteverket 的名单。',
      options: {
        elsewhere: '瑞典其他地方',
        stockholm: '斯德哥尔摩市',
        north: '有地区税务减免的市镇',
      },
    },
    no_resident: {
      title: '你按居民身份缴税吗？',
      info: '在挪威居住超过半年通常就算。适用外籍员工 25% PAYE 制度的请选择“否”，无需报税，也没有可申报的减免。',
    },
    no_north: {
      title: '你住在芬马克或北特罗姆斯吗？',
      info: '1 月 1 日住在芬马克、Karlsøy、Kvænangen、Kåfjord、Lyngen、Nordreisa、Skjervøy 或 Storfjord。',
    },
    no_drawn: {
      title: '你被抽中参加就业扣除试点了吗？',
      info: '“Arbeidsfradrag for unge”从 1991 至 2006 年出生的人中随机抽选。Skatteetaten 会通知你。',
    },
    no_state_pension: {
      title: '你领取国家养老金吗？',
      info: '包括 Nav 发放的养老金（alderspensjon）或公务员 AFP。',
    },
    no_family: {
      title: '与你同住的子女',
    },
    no_halves: {
      title: '你和另一位家长分摊托儿费扣除额吗？',
      info: '同住的父母共用一个上限，除非另有约定，否则各占一半。',
    },
    dk_town_rate: {
      title: '市政税率',
      info: '见你的 forskudsopgørelse。2026 年平均为 25.05%。',
    },
    dk_church_rate: {
      title: '教会税率',
      info: '国教会会员约缴 0.87%。非会员请保留 0。',
    },
    dk_letting: {
      title: '你出租哪类房产？',
      info: '租期不足四个月时，有一笔固定金额免税，其余部分的 60% 计税。你不居住的房产按经营收入计税，其贷款利息填在“贷款利息”。',
      options: {
        platform: '通过平台出租自住房',
        private: '自行出租自住房',
        other: '非自住房',
      },
    },
    dk_work_pension: {
      title: '通过单位缴纳的养老金',
      info: '填写薪资单上全年本人和雇主的缴费合计。这会提高工作相关扣除额。',
    },
    dk_near_pension: {
      title: '你会在 15 年内达到退休年龄吗？',
    },
    dk_born: {
      title: '出生年份',
      info: '这决定了临近退休年龄人士的额外扣除额。',
      options: {
        other: '其他年份',
      },
    },
    dk_pensioner: {
      title: '你在领取养老金吗？',
      info: '指领取 folkepension、førtidspension、seniorpension 或 tidlig pension。只领取单位养老金或私人养老金的不算。',
    },
    dk_family: {
      title: '子女',
    },
    dk_single_parent: {
      title: '你有领取单亲家长额外子女津贴吗？',
      info: '全年领取“Ekstra børnetilskud”。',
    },
    tr_declared: {
      title: '你的薪水需要报税吗？',
      info: '有至少两位雇主，且除其中一位外，其余雇主在 2026 年支付的应税薪水合计超过 400,000 TL（2027 年约为 511,000 TL）。或全部应税薪水超过 5,300,000 TL（约 6,774,000 TL）。',
    },
    tr_abroad: {
      title: '你有境外收入或大额股息吗？',
      info: '那么你须在 3 月为这些收入报税。',
    },
    tr_trade: {
      title: '你经营哪类生意？',
      info: '请勿计入按简易方式计税（basit usul）的利润，以及经由预扣 15% 税款的银行账户收取的内容创作或应用收入：两者都不再另外缴税。',
      options: {
        trader: '工商业',
        freelance: '自由职业',
      },
    },
    tr_disability: {
      title: '残障等级',
      info: '以你或受你供养者的认可报告为准，劳动能力丧失程度分别为 80%、60% 或 40%。',
      options: {
        none: '无',
        first: '一级',
        second: '二级',
        third: '三级',
      },
    },
    tr_young: {
      title: '这是你 29 岁之前开办、且在最近三年内的第一家生意吗？',
      info: '那么其利润的一定部分每年免税。',
    },
    tr_letting: {
      title: '你如何从租金中扣除开销？',
      info: '选择固定扣除 15% 后，两年内不得更改。出租住房所借贷款的利息不算作成本。',
      options: {
        flat: '固定扣除 15%',
        actual: '实际开销',
      },
    },
    tr_punctual: {
      title: '你已连续三年按时报税和缴税吗？',
      info: '符合条件可减免 5% 的经营税款。',
    },
    ua_trade: {
      title: '你的生意如何计税？',
      info: '社会保险费（ЄСВ）需另行缴纳，此处未计入。第 1 组和第 2 组按地方议会可征收的最高金额计算。',
      options: {
        group3: '单一税，第 3 组（5% 加 1% 征费）',
        group3vat: '单一税，第 3 组，缴纳增值税（3% 加 1% 征费）',
        group2: '单一税，第 2 组（固定金额）',
        group1: '单一税，第 1 组（固定金额）',
        general: '一般税制',
        professional: '独立专业人士',
      },
    },
    ua_abroad: {
      title: '你有境外收入吗？',
      info: '那么你须在 4 月 30 日前报税。',
    },
    ua_work: {
      title: '谁给你发工资？',
      info: '服役津贴（грошове забезпечення）没有退税。',
      options: {
        job: '雇主',
        military: '军队服役',
        police: '警察或救援部门',
      },
    },
    ua_displaced: {
      title: '你是否因战争流离失所、参战或致残？',
      info: '如果你、配偶、父母和子女在被占领区以外都没有自有住房，也不领取住房补助，租金才可计入。',
    },
    ua_family: {
      title: '家人的人寿保险',
    },
    br_senior: {
      title: '你是否年满 65 岁且领取养老金？',
      info: '从年满 65 岁的当月起，部分养老金可免税。',
    },
    br_joint: {
      title: '你和配偶合报一份报税表吗？',
      info: '双方收入合并后按同一税率表计税，因此分开报税通常更省税。',
    },
    br_family: {
      title: '你供养的人',
      info: '21 岁或以下的子女（在读可至 24 岁）及收入微薄的父母。每人只能列入一份报税表。',
    },
    mx_letting: {
      title: '你如何从租金中扣除开销？',
      options: {
        blind: '固定扣除 35%，无需收据',
        actual: '实际开销，须有发票',
      },
    },
    mx_pupils: {
      title: '就读私立学校的学生',
      info: '收入低于一个年度 UMA（2026 年为 42,794.64 比索）的本人、配偶、父母、子女或孙子女。',
    },
    mx_family: {
      title: '由你承担开销的家人',
    },
    in_regime: {
      title: '税制',
      info: '默认采用新税制，几乎没有可申报的减免。要选旧税制，须按时报税并在报税表中选择。有生意时，选定后会一直沿用，只能退出一次。',
      options: {
        best: '选择税款较低的税制',
        new: '新税制',
        old: '旧税制',
      },
    },
    in_age: {
      title: '你在 3 月 31 日的年龄',
    },
    in_trade: {
      title: '你的生意如何计税？',
      info: '小企业可按营业收入的固定比例核定利润，无需账簿：专业服务上限为 ₹500 万，其他行业为 ₹2,000 万；现金收款不超过 5% 时，分别为 ₹750 万和 ₹3,000 万。专业服务指法律、医疗、工程、建筑设计、会计、技术咨询、室内设计、IT、公司秘书和电影。赚取佣金和从事代理的，须设账。',
      options: {
        profession: '专业服务，营业收入的 50%',
        online: '银行收款的生意，6%',
        cash: '现金收款的生意，8%',
        books: '按账簿，以营业收入减去开销计税',
      },
    },
    in_disability: {
      title: '你有残障证明吗？',
      options: {
        none: '否',
        some: '40% 或以上',
        severe: '80% 或以上',
      },
    },
    in_dependant: {
      title: '你供养残障人士吗？',
      options: {
        none: '否',
        some: '40% 或以上',
        severe: '80% 或以上',
      },
    },
    in_senior_spouse: {
      title: '你的配偶年满 60 岁了吗？',
    },
    in_senior_parents: {
      title: '你的父母中有人年满 60 岁吗？',
    },
    in_basic: {
      title: '基本工资与物价津贴',
      info: '填写薪资单上的全年金额。填 0 则按薪水的一半计算。',
    },
    in_hra: {
      title: '住房租金津贴（HRA）',
      info: '填写全年薪水中所含的津贴。没有则保留 0，租金按另一项规定计算。',
    },
    in_metro: {
      title: '你在八大城市之一租房吗？',
      info: '孟买、德里、加尔各答、金奈、海得拉巴、浦那、艾哈迈达巴德或班加罗尔。',
    },
    in_government: {
      title: '你在政府部门工作吗？',
    },
    cn_trade: {
      title: '你的业务收入属于哪一类？',
      info: '劳务报酬所得与工资、薪金所得合并汇算。个体工商户的经营所得单独申报，目前减半征收个人所得税；合伙企业的合伙人和个人独资企业的投资者，应缴税款为所示金额的两倍。',
      options: {
        fees: '劳务报酬所得',
        trader: '个体工商户经营所得',
      },
    },
    cn_rent: {
      title: '你在主要工作城市租房吗？',
      info: '你和配偶在该市均无自有住房，且本年度均未享受住房贷款利息专项附加扣除。扣除标准按城市确定。',
      options: {
        none: '否',
        big: '直辖市、省会（首府）城市、计划单列市',
        middle: '其他市辖区户籍人口超过 100 万的城市',
        small: '市辖区户籍人口不超过 100 万的其他城市',
      },
    },
    cn_loan: {
      title: '你在偿还首套住房贷款吗？',
      info: '扣除期限最长不超过 240 个月，只能享受一次首套住房贷款的利息扣除。夫妻双方婚前分别购买住房的，可各按扣除标准的 50% 扣除。',
      options: {
        none: '否',
        full: '是，由我按扣除标准的 100% 扣除',
        half: '是，双方各按扣除标准的 50% 扣除',
      },
    },
    cn_study: {
      title: '你在接受继续教育吗？',
      info: '同一学历（学位）继续教育的扣除期限不能超过 48 个月。职业资格继续教育在取得相关证书的当年扣除。',
      options: {
        none: '否',
        degree: '学历（学位）继续教育',
        certificate: '职业资格继续教育',
        both: '两者都有',
      },
    },
    cn_let: {
      title: '你出租哪类房产？',
      options: {
        home: '住房',
        shop: '商铺、办公室或车位',
      },
    },
    cn_months: {
      title: '{{year}} 年不能扣除的月数',
      info: '各项均按月扣除：租金从租赁期开始的当月起，贷款从开始还款的当月起，子女从出生的当月起，父母从年满 60 周岁的当月起。全年都可扣除则保留 0。',
    },
    cn_children: {
      title: '子女（从出生到全日制教育结束）',
      info: '包括博士研究生教育。父母可选择由一方按扣除标准的 100% 扣除，也可选择双方各按 50% 扣除。',
    },
    cn_elders: {
      title: '你的父母中是否有一位年满 60 周岁？',
    },
    cn_siblings_question: {
      title: '还有谁和你共同赡养老人？',
      info: '这里按均摊计算。也可约定分摊比例，每人每月分摊的额度不能超过 ¥1,500。',
    },
    nz_supported: {
      title: '你是否领取福利金或 NZ Super，或你和伴侣中有人领取 Working for Families？',
      info: '退伍军人养老金与 NZ Super 同样处理。上述情况均不能享有独立收入者税额抵免。此处不计算 Working for Families 的金额。',
    },
    nz_childcare: {
      title: '你有为 5 岁或以下的孩子支付托儿费吗？',
      info: '须为持牌幼儿教育中心或 kōhanga reo。',
    },
    nz_partner_income: {
      title: '伴侣的年收入',
      info: 'FamilyBoost 按家庭收入计算。没有则填 0。',
    },
    jp_single_parent: {
      title: '你独自抚养子女吗？',
      info: '子女不限年龄，所得不超过 ¥620,000，且你没有以夫妻名义共同生活的伴侣。',
    },
    au_pension: {
      title: '你有领取 Age Pension 吗？',
      info: '如果只是因为收入或资产超标而未领取，也算符合资格。这会影响长者税额抵免和医疗保险回扣。',
      options: {
        paid: '是，正在领取',
        qualify: '没有，但符合资格',
        no: '没有，也不符合资格',
      },
    },
    au_partner_senior: {
      title: '你的伴侣也符合 Age Pension 的资格吗？',
      info: '这样伴侣未用完的长者税额抵免可转给你。',
    },
    es_loyal_giver: {
      title: '前两年你每年都向同样的机构捐了同样多吗？',
      info: '那么超过 €250 的捐款，45% 可抵免你的税款，而不是 40%。',
    },
    es_disability: {
      title: '你有残障证明吗？',
      options: {
        none: '否',
        some: '33% 至 64%',
        help: '33% 至 64%，且需要他人协助',
        severe: '65% 或以上',
      },
    },
    es_spouse_age: {
      title: '配偶在 12 月 31 日的年龄',
    },
    es_spouse_disability: {
      title: '配偶有残障证明吗？',
      options: {
        none: '否',
        some: '33% 至 64%',
        help: '33% 至 64%，且需要他人协助',
        severe: '65% 或以上',
      },
    },
    es_disabled_family: {
      title: '其中有人有残障吗？',
    },
    no_drawing: {
      title: '你领取的比例是多少？',
      info: '见 Nav 记录中的 uttaksgrad。',
    },
    us_spouse_age: {
      title: '配偶在 12 月 31 日的年龄',
    },
    id_marital: {
      title: '1 月 1 日的婚姻状况',
      info: '妻子只有一位雇主时，其薪水单独完税。妻子经营生意或有多位雇主时，须合并计算收入。因夫妻财产分开（PH）或妻子自己选择（MT）而各自报税时，按双方的总收入计算一笔税款，再按收入比例分摊。',
      options: {
        single: '单身',
        apart: '已婚，不合并配偶收入',
        wife: '已婚女性，仅申报本人工资',
        added: '已婚，双方收入合并申报',
        split: '已婚，双方各自报税',
      },
    },
    id_spouse_net: {
      title: '配偶的全年净收入',
      info: '减去工作开销和养老金供款后的金额，见配偶自己的报税表。',
    },
    id_spouse_pay: {
      title: '另一笔收入来自受雇工作吗？',
      info: '经营生意请选择“否”，并填入利润。',
    },
    id_borne: {
      title: '你的薪水税款由政府承担吗？',
      info: '2026 年 PPh 21 DTP 适用于纺织、服装、鞋类、皮革、家具及旅游业，月薪不得超过 Rp1,000 万。',
    },
    se_born_1959: {
      title: '你出生于 1959 年吗？',
      info: '若是，2026 年须按全额缴纳经营相关社保费。若全年领取全额国家养老金，请选“否”。',
    },
    tr_high_income: {
      title: '你的总收入超过租金免税的收入上限吗？',
      info: '2026 年税前为 1,500,000 TL，2027 年约为 1,917,000 TL。薪水、利息和养老金也计入。',
    },
    vn_trade: {
      title: '你经营哪类生意？',
      options: {
        services: '服务业',
        goods: '销售商品',
        production: '生产或运输',
        digital: '数字内容、物品出租或代理佣金',
        other: '其他',
      },
    },
    ca_oas: {
      title: '已领的老年保障金',
      info: 'T4A(OAS) 的第 18 栏金额。也请填入其他收入。净收入 2026 年超过 $95,323、2027 年超过 $97,801 时，需退还一部分。',
    },
    ie_spouse_65: {
      title: '配偶年满 65 岁了吗？',
    },
    ie_bereaved: {
      title: '你在哪一年丧偶？',
      info: '有子女的家长在丧偶后五年内可额外享有税额抵免。',
      options: {
        longer: '五年多前',
        same: '{{year}} 年',
        one: '前一年',
        two: '前两年',
        three: '前三年',
        four: '前四年',
        five: '前五年',
      },
    },
    it_bonus_paid: {
      title: '雇主已发放低薪补贴吗？',
      info: '见薪资单上的“Trattamento integrativo”和“somma aggiuntiva”。家政人员的雇主不预扣税款，因此通过报税领取。',
    },
    ie_welfare: {
      title: '国家养老金或其他应税福利金',
      info: '全年金额。须缴所得税，但免缴 USC 和 PRSI。',
    },
    ie_part_time: {
      title: '这些课程都是非全日制吗？',
    },
  },
  options: {
    single: '单身',
    married: '已婚',
    divorced: '离婚',
    widowed: '丧偶',
    salary: '薪水',
    business: '生意或自由职业',
    rental: '租金',
    investment: '股息与利息',
  },
  counts: {
    child_under: '未满 {{age}} 岁',
    child_between: '{{from}} 至 {{to}} 岁',
    child_disabled: '有残障',
    hk_children_older: '年龄较大的子女',
    hk_children_young: '本课税年度或上一课税年度出生',
    hk_parents60_home: '年满 60 岁，同住的父母',
    hk_parents60: '年满 60 岁，未同住的父母',
    hk_parents55_home: '55 至 59 岁，同住的父母',
    hk_parents55: '55 至 59 岁，未同住的父母',
    hk_siblings: '未婚兄弟姊妹',
    hk_care_homes: '入住安老院并由你支付费用的父母',
    hk_disabled_dependants: '其中有伤残的人数',
    hk_insured: '受保人数',
    dependants: '受供养人数',
    kr_children_older: '2016 年或之前出生',
    kr_children_younger: '2017 年或之后出生',
    kr_newborns: '本纳税年度出生或领养',
    kr_parents: '年满 60 岁的父母或兄弟姐妹',
    kr_seniors: '年满 70 岁的人数（含本人）',
    kr_disabled: '有残障或患重病的人数（含本人）',
    kr_university: '就读大学的家人（不论收入）',
    th_children_first: '子女',
    th_children_later: '2018 年起出生的子女（从第二名算起）',
    th_parents: '父母',
    th_disabled_people: '由你照顾的残障人士',
    jp_elders: '70 岁或以上',
    jp_elders_home: '年满 70 岁且与你同住的父母',
    jp_disabled: '有残障',
    jp_severe: '重度残障',
    jp_severe_home: '与你同住的重度残障亲属',
    tw_preschool: '6 岁或以下的子女',
    tw_minors: '7 至 17 岁的子女',
    tw_students: '就读大专以上院校的子女',
    tw_others: '父母及其他受扶养亲属',
    tw_over70: '父母和祖父母中年满 70 岁的人',
    tw_disabled: '持有身心障碍证明的人数（含本人）',
    tw_in_care: '需要长期照顾的人数（含本人）',
    gb_children: '子女',
    ie_courses: '由你缴付学费的高等教育课程',
    ie_incapacitated: '永久丧失自理能力的子女',
    ie_relatives: '你供养的亲属',
    ie_insured_children: '由雇主支付医疗保险的子女',
    ie_blind: '本人及配偶中的失明人数',
    us_in_care: '接受日托的未满 13 岁或残障子女',
    us_dependents: '其他受扶养人',
    us_students: '就读大学前四年的学生',
    us_blind: '本人及配偶中的失明人数',
    au_children: '受供养的子女',
    au_uncovered: '没有私人住院保险的月数',
    ca_disabled_children: '其中享有残障税额抵免者',
    de_children: '你为其领取子女津贴的子女',
    de_under_14: '其中未满 14 岁者',
    de_students: '在外居住并接受培训的成年子女',
    de_relatives: '你资助的困难亲属',
    fr_children: '与你同住的子女',
    fr_shared: '共同监护的子女',
    fr_under_6: '其中在 1 月 1 日未满 6 岁者',
    fr_disabled: '本人及家人中持有残障证的人数',
    fr_elders: '本人及配偶中超过 65 岁或有残障的人数',
    fr_adults: '由你供养但未列入报税表的成年子女',
    es_children: '子女',
    es_under_3: '其中未满 3 岁者',
    es_parents_65: '65 至 74 岁的父母',
    es_parents_75: '年满 75 岁的父母',
    es_disabled_children: '残障程度 33% 至 64% 的子女',
    es_severe_children: '残障程度 65% 或以上的子女',
    es_disabled_parents: '残障程度 33% 至 64% 的父母',
    es_severe_parents: '残障程度 65% 或以上的父母',
    it_parents: '与你同住的父母或祖父母',
    pt_shared: '其中与另一方家长各住一半时间的子女',
    pt_parents: '与你同住的父母或祖父母',
    pt_disabled_family: '其中残障程度为 60% 或以上者',
    pl_children: '子女',
    no_special: '年满 12 岁且需要特殊照顾者',
    dk_supported: '未同住且由你支付抚养费的子女',
    ua_insured: '你为其支付人寿保险或养老金的配偶、父母或子女',
    br_pupils: '你本人和由你缴付学费的受抚养人，包括按法院命令缴付的',
    mx_kindergarten: 'Preescolar',
    mx_primary: 'Primaria',
    mx_secondary: 'Secundaria',
    mx_technical: 'Profesional técnico',
    mx_high: 'Bachillerato',
    mx_relatives: '配偶、父母、祖父母、子女或孙子女中收入微薄者',
    cn_whole: '由我全额扣除',
    cn_shared: '双方各扣除一半',
    cn_siblings: '兄弟姐妹',
    cn_months_home: '没有租金或贷款的月数',
    cn_months_study: '未接受学历（学位）继续教育的月数',
    cn_months_child: '子女出生前的月数',
    cn_months_elder: '父母年满 60 周岁前的月数',
    ca_infirm: '因疾病或残障而依赖你、收入较低的成年亲属',
  },
  groups: {
    kr_retirement: {
      title: '养老储蓄与 IRP',
      allowed: '你本人向养老储蓄账户或 IRP 缴纳的款项',
      not_allowed: '雇主缴纳的份额\n配偶的账户',
    },
    th_retirement: {
      title: '退休储蓄',
      allowed: '公积金、GPF、RMF 和 National Savings Fund\n年金保险可用上述项目剩余的额度',
      not_allowed: '雇主供款\n另有上限的 Thai ESG',
    },
    th_life: {
      title: '人寿与医疗保险',
      allowed: '你的人寿保险和医疗保险共用同一上限',
      not_allowed: '子女的保单\n医疗账单',
    },
    mx_general: {
      title: '一般上限',
      allowed: '医疗费、眼镜、医疗保险、房贷利息、校车费、丧葬费和捐款共用此上限',
      not_allowed: '学费、退休储蓄和残障相关开销各有上限',
    },
    tr_schooling: {
      title: '教育与医疗',
      allowed: '两项共用的上限为报税表所列收入的 10%',
      not_allowed: '另有上限的保险费',
    },
  },
  lines: {
    hk_basic: {
      title: '基本免税额',
      allowed: '所有须缴纳香港薪俸税的人士',
    },
    hk_married: {
      title: '已婚人士免税额',
      allowed: '配偶没有薪俸\n合并评税的夫妇',
    },
    hk_child: {
      title: '子女免税额',
      allowed:
        '未满 18 岁的未婚子女\n接受全日制教育的未婚子女可至 24 岁\n首两个课税年度的免税额加倍',
    },
    hk_single_parent: {
      title: '单亲免税额',
      allowed: '你独力或主要负责照顾已申报子女免税额的孩子',
    },
    hk_parent: {
      title: '供养父母及供养祖父母或外祖父母免税额',
      allowed: '通常居于香港且年满 55 岁\n与你同住时免税额加倍',
    },
    hk_sibling: {
      title: '供养兄弟姊妹免税额',
      allowed: '未婚、主要由你照顾，年龄条件与子女相同',
    },
    hk_disabled: {
      title: '伤残人士免税额',
      allowed: '符合资格领取伤残津贴的人士',
    },
    hk_disabled_dependant: {
      title: '伤残受养人免税额',
      allowed: '你申报供养且符合资格领取伤残津贴的家人',
    },
    hk_education: {
      title: '个人进修开支',
      allowed: '在认可机构修读与工作有关课程的学费\n取得工作资格的考试费',
      not_allowed: '兴趣班和私人补习费\n雇主或基金已发还的费用',
    },
    hk_rent: {
      title: '住宅租金',
      allowed: '按已加盖印花的租约支付的主要居所租金\n租金已包含的管理费',
      not_allowed: '公共房屋\n业主为家人或你自己的公司',
    },
    hk_home_loan: {
      title: '居所贷款利息',
      allowed: '自住居所贷款利息中你承担的部分\n合计最多 20 个课税年度',
      not_allowed: '偿还的贷款本金\n入住前的利息',
    },
    hk_mpf: {
      title: '强积金强制性供款',
      allowed: '你本人缴付的 5% 强制性供款\n不超过同一金额的 ORSO 供款',
      not_allowed: '雇主缴付的 5% 供款\n一般自愿性供款',
    },
    hk_vhis: {
      title: '自愿医保计划（VHIS）合资格保费',
      allowed: '自愿医保计划认可产品的保费\n为配偶、子女、父母或兄弟姊妹投保的计划',
      not_allowed: '未经自愿医保计划认可的医疗保障\n保单中的人寿保险部分',
    },
    hk_annuity: {
      title: '合资格年金保费及可扣税自愿性供款',
      allowed: '存入你本人可扣税自愿性供款（TVC）账户的款项\n合资格延期年金保单的保费',
      not_allowed: '一般强积金自愿性供款\n未经认证的年金',
    },
    hk_care_home: {
      title: '长者住宿照顾开支',
      allowed: '香港持牌安老院的住宿、膳食及护理费',
      not_allowed: '经安老院收取的医疗费\n你已为其申报供养父母免税额的长者',
    },
    hk_fertility: {
      title: '辅助生育服务开支',
      allowed: '香港持牌中心的体外受精及相关检查和药物费用，须有中心签发的证明',
      not_allowed: '在香港以外接受的治疗\n非基于医疗理由冷冻卵子',
    },
    hk_work_costs: {
      title: '受雇工作的支出及开支',
      allowed: '工作所需的一个专业团体的会费\n工作规定穿着的制服洗涤费',
      not_allowed: '上下班交通费\n雇主发还的任何开支',
    },
    hk_let_interest: {
      title: '为赚取租金收入而支付的利息',
      allowed: '购入出租住宅所借贷款的利息',
      not_allowed: '空置或自住月份的利息\n偿还的贷款本金',
    },
    hk_rental_expense: {
      title: '差饷及不能追回的租金',
      allowed: '你作为业主缴付的差饷\n已无法收回的租金',
      not_allowed: '修葺费及管理费，这些开支已按租金的五分之一扣除',
    },
    hk_donations: {
      title: '认可慈善捐款',
      allowed: '向税务局名单上的慈善机构捐款，或向政府捐款作慈善用途',
      not_allowed: '奖券、表演及义卖会门票\n全年合计少于 HK$100 的捐款',
    },
    vn_self: {
      title: '本人扣除额',
      allowed: '有薪水的居民均可享有全年扣除额',
    },
    vn_dependants: {
      title: '受供养人',
      allowed: '每名已登记的受供养人均按全年计算',
    },
    vn_insurance: {
      title: '强制保险',
      allowed: '从薪水中扣缴的社会保险、医疗保险和失业保险费',
      not_allowed: '雇主缴纳的份额',
    },
    vn_medical: {
      title: '医疗费',
      allowed: '本人或受供养人在越南接受的、列入医疗保险目录的治疗费用\n须有发票和医院的费用清单',
      not_allowed: '目录外的治疗，或境外治疗\n保险或雇主支付的部分\n由雇主代办汇算的情况',
    },
    vn_tuition: {
      title: '学费',
      allowed: '学前至大学的学费或职业课程学费\n须为本人或受供养人缴付，并有发票',
      not_allowed: '境外学校的学费及学费以外的开销\n由雇主代办汇算的情况',
    },
    vn_pension_life: {
      title: '养老与人寿保险',
      allowed: '自愿养老保险及人寿保险保费\n雇主为你缴付的部分也占用额度',
      not_allowed: '医疗保险和储蓄产品',
    },
    vn_voluntary_insurance: {
      title: '自愿参加的公共保险',
      allowed: '自己购买的自愿社会保险或医疗保险\n从事本职业必须购买的责任保险',
      not_allowed: '私人医疗保险\n政府承担的部分',
    },
    vn_charity: {
      title: '捐款',
      allowed: '政府认可的慈善基金和助学基金\n儿童、残障人士或老人福利院',
      not_allowed: '直接给个人的钱',
    },
    vn_hardship: {
      title: '灾害与重大疾病',
      allowed: '火灾、水灾或意外事故后的修缮费\n经税务机关核准的指定重大疾病治疗费',
      not_allowed: '已作为医疗费申报的开销\n保险承担的部分',
    },
    kr_employment: {
      title: '劳动所得扣除',
      allowed: '所有受薪人士按薪水分档扣除',
    },
    kr_people: {
      title: '你和家人',
      allowed: '本人以及收入微薄的配偶、父母和子女\n年满 70 岁、残障或单亲家长可多扣除',
    },
    kr_family_credit: {
      title: '子女与婚姻',
      allowed: '2016 年或之前出生的子女\n年内生育、领养或结婚且依法可享抵免的情况',
    },
    kr_pension: {
      title: '国民年金',
      allowed: '薪资证明上你本人缴纳的份额',
      not_allowed: '雇主缴纳的份额',
    },
    kr_social: {
      title: '医疗与就业保险',
      allowed: '本人缴纳的医疗、长期护理及就业保险费',
      not_allowed: '雇主缴纳的份额',
    },
    kr_credit_card: {
      title: '信用卡',
      allowed:
        '日常消费超过薪水四分之一的部分\n收入微薄的配偶、父母及子女的刷卡消费\n自 2027 年起，公交车、地铁及火车票也计入',
      not_allowed: '水电等公用事业费、税款和新车\n学费、境外消费或兄弟姐妹的刷卡消费',
    },
    kr_debit_card: {
      title: '借记卡与现金收据',
      allowed:
        '借记卡消费及有现金收据（현금영수증）的现金消费\n自 2027 年起，公交车、地铁及火车票也计入',
      not_allowed: '水电等公用事业费、税款和新车\n已计入租金或保险费的开销',
    },
    kr_culture: {
      title: '文化与体育',
      allowed: '书籍、电影、演出及博物馆门票\n健身房和泳池入场费',
      not_allowed:
        '课程和私教费\n上方刷卡消费已计入的购书费\n2026 年薪水超过 ₩7,000 万者不适用较高扣除率',
    },
    kr_market: {
      title: '传统市场',
      allowed: '在已登记的传统市场购物的开销',
      not_allowed: '超市和网店购物',
    },
    kr_transport: {
      title: '公共交通',
      allowed: '公交车、地铁及火车票',
      not_allowed: '出租车费和机票',
    },
    kr_housing_savings: {
      title: '住房认购储蓄',
      allowed: '存入 주택청약종합저축 账户的款项',
      not_allowed: '提前销户的账户\n家庭名下有住房或薪水超过 ₩7,000 万的情况',
    },
    kr_jeonse: {
      title: '全租房押金贷款',
      allowed: '偿还租房押金贷款的本金及利息',
      not_allowed: '入住超过三个月后才办理的贷款',
    },
    kr_mortgage: {
      title: '房贷利息',
      allowed: '本人为唯一住房所借贷款的利息',
      not_allowed:
        '偿还的贷款本金\n第二套住房或价格超限的住房\n自 2027 年起，为非自住住房新借的贷款',
    },
    kr_rent: {
      title: '月租金',
      allowed:
        '已登记为住所的公寓、商住公寓或考试院的租金\n须以转账记录和租约为证\n自 2027 年起青年雇员为 17%，这里不计入',
      not_allowed:
        '押金\n薪水超过 ₩8,000 万或各类所得合计超过 ₩7,000 万的情况\n面积超过 85 平方米，且官方定价也超过 ₩4 亿的住房\n已计入刷卡消费的租金',
    },
    kr_umbrella: {
      title: 'Yellow Umbrella',
      allowed: '自雇人士向 노란우산 缴纳的款项',
      not_allowed: '为他人缴纳的款项',
    },
    kr_growth_fund: {
      title: '国民成长基金',
      allowed: '自 2026 年 5 月起存入 국민성장펀드 账户的款项',
      not_allowed: '三年内取出的款项\n近三年中任何一年利息和股息超过 ₩2,000 万的人',
    },
    kr_medical_self: {
      title: '医疗费：本人、年满 65 岁者及幼儿',
      allowed:
        '你本人、65 岁以上的人、1 月 1 日未满 6 岁的子女或残疾亲属的医院费和药费\n眼镜和月子中心费用，各有限额',
      not_allowed: '保险已赔付的部分\n整容手术和保健品',
    },
    kr_medical_family: {
      title: '医疗费：其他家人',
      allowed: '配偶、子女及其他受你供养者的医院费用和药费',
      not_allowed: '保险已赔付的部分\n整容手术和保健品',
    },
    kr_fertility: {
      title: '生育治疗',
      allowed: '不孕不育治疗费及处方药费',
      not_allowed: '公共项目支付的费用',
    },
    kr_education_self: {
      title: '本人教育费',
      allowed: '大学、研究生院及认可职业培训的费用\n本人助学贷款还款',
      not_allowed: '语言班和兴趣班\n雇主支付的部分',
    },
    kr_education_school: {
      title: '中小学与学前教育',
      allowed: '学费、餐费和校服费，每名子女各有上限\n学前教育及低龄儿童的艺术或体育课程',
      not_allowed: '中小学生的补习班费用',
    },
    kr_education_university: {
      title: '家人大学学费',
      allowed: '子女、配偶或兄弟姐妹的学费，不论他们的收入',
      not_allowed: '家人就读研究生院的费用\n奖学金或学生本人的助学贷款支付的部分',
    },
    kr_insurance: {
      title: '保险',
      allowed: '本人或受供养人的人寿、意外及汽车保险费',
      not_allowed: '储蓄型保单\n为非受供养人投保的保单',
    },
    kr_pension_savings: {
      title: '养老储蓄',
      allowed: '你存入 연금저축 账户的款项',
      not_allowed: '配偶的账户',
    },
    kr_irp: {
      title: '个人退休账户（IRP）',
      allowed: '你本人向 IRP 或 DC 计划缴纳的款项\n自 2027 年起青年雇员为 15%，这里不计入',
      not_allowed: '雇主缴纳的份额',
    },
    kr_donations: {
      title: '捐款',
      allowed: '向注册慈善机构的捐款及工会会费',
      not_allowed: '宗亲会和校友聚会',
    },
    kr_hometown: {
      title: '故乡捐款',
      allowed: '你本人向居住地以外市镇的捐款\n自 2027 年起，捐给部分地区可享更高抵免，这里不计入',
      not_allowed: '以他人名义捐款',
    },
    kr_political: {
      title: '政治捐款',
      allowed: '你本人向政党或其后援基金的捐款',
      not_allowed: '公司捐款',
    },
    th_expenses: {
      title: '受雇开销',
      allowed: '薪水和自由职业报酬均可扣除一半，设有上限',
    },
    th_senior: {
      title: '年满 65 岁或有残障',
      allowed: '先从收入中扣除',
    },
    th_self: {
      title: '个人免税额',
      allowed: '所有报税人',
    },
    th_spouse: {
      title: '配偶',
      allowed: '无收入或与你联合报税的合法配偶',
    },
    th_children: {
      title: '子女',
      allowed: '2018 年起出生的第二名及其后的子女可多扣除',
    },
    th_parents: {
      title: '父母',
      allowed: '年满 60 岁且收入微薄，每位父母只能申报一次',
    },
    th_disabled: {
      title: '残障受供养人',
      allowed: '残障证上列明由你照顾的人',
    },
    th_social: {
      title: '社会保险',
      allowed: '本人按第 33、39 或 40 条缴纳的款项',
      not_allowed: '雇主缴纳的份额',
    },
    th_provident_fund: {
      title: '公积金',
      allowed: '你本人向公积金或私立学校教师基金缴纳的款项',
      not_allowed: '雇主供款',
    },
    th_life: {
      title: '人寿保险',
      allowed: '保险期至少十年的泰国保单',
      not_allowed: '附加险\n每年返还超过保费五分之一的保单',
    },
    th_health: {
      title: '医疗保险',
      allowed: '你本人的医疗保单',
      not_allowed: '医疗账单\n配偶或子女的保单',
    },
    th_parents_health: {
      title: '父母医疗保险',
      allowed: '为收入微薄的父母购买的医疗保险\n所有父母共用一个上限，与同样缴费的兄弟姐妹分摊',
      not_allowed: '配偶有收入时为其父母购买的保险',
    },
    th_rmf: {
      title: 'RMF',
      allowed: '今年购买、持有至少五年且持有至 55 岁的份额',
      not_allowed: '从公积金转入的份额',
    },
    th_annuity: {
      title: '年金保险',
      allowed: '10 年或以上、55 岁起领取的年金保险\n须先用完人寿保险剩余的额度',
      not_allowed: '普通人寿保险',
    },
    th_nsf: {
      title: 'National Savings Fund',
      allowed: '你本人向 กอช. 缴纳的款项',
      not_allowed: '政府供款',
    },
    th_thai_esg: {
      title: 'Thai ESG',
      allowed: '最迟于 12 月 31 日购买并持满规定年限的份额',
      not_allowed: 'SSF 和普通基金',
    },
    th_mortgage: {
      title: '住房贷款利息',
      allowed: '以自住住房作抵押的贷款利息\n共同借款人平均分摊',
      not_allowed: '偿还的贷款本金',
    },
    th_maternity: {
      title: '产前保健与分娩',
      allowed: '有收据的产检费、药费和分娩费',
      not_allowed: '社保或保险支付的部分',
    },
    th_solar: {
      title: '屋顶太阳能',
      allowed: '家中一套不超过 10 kW 的并网系统，须有 e-Tax 发票',
      not_allowed: '离网系统\n纸质发票',
    },
    th_flood_home: {
      title: '水灾修缮：住房',
      allowed: '在公告灾区内，因 5 月 15 日起发生的水灾而支出的修缮费和材料费',
      not_allowed: '非固定式家具和电器\n公告灾区外的损失',
    },
    th_flood_car: {
      title: '水灾维修：车辆',
      allowed: '在公告灾区内，因 5 月 15 日起发生的水灾而支出的汽车或摩托车维修费',
      not_allowed: '公告灾区外的损失',
    },
    th_new_home: {
      title: '新建住房',
      allowed:
        '2024 年 4 月 9 日至 2025 年 12 月 31 日付给已登记增值税的建筑商的款项，在房屋建成的那一年计入\n只计整百万的部分',
      not_allowed: '2026 年 1 月起支付的款项\n在上述期间以外动工的工程，以及翻修',
    },
    th_art: {
      title: '泰国艺术品',
      allowed: '国家级艺术家、Silpathorn 艺术家或注册艺术家的视觉艺术作品，须有税务发票',
      not_allowed: '其他艺术家的作品和纪念品',
    },
    th_political: {
      title: '政党捐款',
      allowed: '泰国公民向注册政党的捐款\n自 2027 年起，只限通过 e-Donation 捐款',
      not_allowed: '公司捐款',
    },
    th_donations_double: {
      title: '加倍扣除的捐款',
      allowed: '向学校、大学、公立医院、体育组织及指定基金会的捐款\n仅限通过 e-Donation 捐款',
      not_allowed: '已在下方计入的捐款',
    },
    th_donations: {
      title: '其他捐款',
      allowed: '通过 e-Donation 向寺庙、基金会和慈善机构的捐款',
      not_allowed: '上述机构自 2026 年 1 月起开具的纸质收据\n无收入配偶的捐款',
    },
    jp_employment: {
      title: '工资所得扣除',
      allowed: '所有受薪人士按规定分档扣除',
    },
    jp_basic: {
      title: '基础扣除',
      allowed: '人人适用，扣除额随所得增加而减少',
    },
    jp_spouse: {
      title: '配偶',
      allowed: '本人所得不超过 ¥1,000 万，且合法配偶薪水较低',
    },
    jp_relatives: {
      title: '受扶养亲属',
      allowed: '年满 16 岁且所得较低的亲属\n19 至 22 岁及年满 70 岁者可多扣除',
    },
    jp_disability: {
      title: '残障',
      allowed:
        '本人，或薪水不超过 ¥136 万、受你供养的配偶或亲属\n须有残障证明；年满 65 岁者，经市町村认定也可以',
    },
    jp_alone: {
      title: '单亲家长或寡妇',
      allowed: '独自抚养子女的家长或寡妇，所得不超过 ¥500 万',
    },
    jp_working_student: {
      title: '勤工俭学',
      allowed: '本人所得较低的学生',
    },
    jp_social: {
      title: '社会保险',
      allowed: '你缴纳的养老、医疗、护理和就业保险费\n由你缴纳的家人保费也计入',
      not_allowed: '从亲属养老金中扣缴的保费',
    },
    jp_ideco: {
      title: 'iDeCo',
      allowed: '本日历年内实际扣款的本人供款',
      not_allowed: '向配偶的 iDeCo 缴纳的款项\n雇主供款，这也会降低你本人的限额',
    },
    jp_mutual_aid: {
      title: '小型企业互助金',
      allowed: '你本人向小規模企業共済缴纳的款项',
      not_allowed: '为他人缴纳的款项',
    },
    jp_life: {
      title: '人寿保险',
      allowed: '2012 年起签订的合同，以保险公司证明上的保费为准',
      not_allowed: '已领取的保单红利\n期限不足五年的储蓄型保单',
    },
    jp_life_medical: {
      title: '医疗与护理保险',
      allowed: '2012 年起签订的住院、癌症和护理保单',
      not_allowed: '应填在上方的公共医疗保险',
    },
    jp_life_pension: {
      title: '个人年金保险',
      allowed: '附有年金税务优惠条款（税制適格特約）的保单',
      not_allowed: '没有该附加条款的变额年金',
    },
    jp_earthquake: {
      title: '地震保险',
      allowed: '自住住房和个人财物的保险',
      not_allowed: '火险部分',
    },
    jp_medical: {
      title: '医疗费',
      allowed: '同住家人的治疗费、处方药费和牙科费用\n去医院的火车或公交车费',
      not_allowed: '体检和维生素\n汽油费和停车费',
    },
    jp_self_medication: {
      title: '自行用药',
      allowed: '从药店购买且标有本计划标识的药品',
      not_allowed: '与医疗费同时申报，两者只能选一项\n全年未体检也未接种疫苗的情况',
    },
    jp_casualty: {
      title: '灾害与盗窃',
      allowed: '扣除保险赔偿后的灾害或盗窃损失',
      not_allowed: '诈骗\n度假屋和贵重物品',
    },
    jp_donations: {
      title: '故乡纳税及其他捐款',
      allowed:
        '故乡纳税（Furusato nozei）及向认可机构的捐款\n故乡纳税大部分从次年的居民税中抵减，此处未显示',
      not_allowed: '未报税时通过一站式特例制度申报的捐款\n为入学缴付的款项',
    },
    jp_npo: {
      title: '向认证非营利组织捐款',
      allowed: '向认证非营利组织及公益机构捐款，且税额抵免比所得扣除更划算',
      not_allowed: '故乡纳税\n上方已计入的捐款',
    },
    jp_home_loan: {
      title: '住房贷款税额抵免',
      allowed: '贷款机构证明上的年末贷款余额\n未抵完的部分可抵减居民税，此处未显示',
      not_allowed: '向家人借款或期限不足十年的贷款\n未在该住房居住的年份',
    },
    tw_interest: {
      title: '银行利息',
      allowed: '银行存款的税前利息',
      not_allowed: '邮政存簿储金利息\n已就源扣缴的债券及票券利息',
    },
    tw_dividends: {
      title: '股利',
      allowed: '台湾公司分配的税前股利',
      not_allowed: '海外股利',
    },
    tw_exemption: {
      title: '免税额',
      allowed: '本人、配偶及每位受扶养亲属\n年满 70 岁者及本人未成年子女可享较高免税额',
    },
    tw_standard: {
      title: '标准扣除额',
      allowed: '列举扣除额未超过标准扣除额的申报户',
    },
    tw_salary: {
      title: '薪资所得特别扣除额',
      allowed: '每位有薪资所得的人',
    },
    tw_savings: {
      title: '储蓄投资特别扣除额',
      allowed: '全户的银行存款利息',
    },
    tw_disability: {
      title: '身心障碍特别扣除额',
      allowed: '申报户内持有身心障碍证明者',
    },
    tw_preschool: {
      title: '幼儿学前特别扣除额',
      allowed: '本人 6 岁或以下的子女，第二名起扣除额较高',
    },
    tw_care: {
      title: '长期照顾特别扣除额',
      allowed:
        '长照需要等级第 2 至 8 级且使用了服务，入住住宿式机构满 90 天，或符合聘雇外籍看护的条件\n有所得适用 20% 税率，或股息适用 28% 税率时即不适用',
    },
    tw_living: {
      title: '基本生活费差额',
      allowed: '基本生活费超过其他扣除额的部分',
    },
    tw_rent: {
      title: '房屋租金支出特别扣除额',
      allowed: '本人或就学子女自住房屋的租金\n宿舍费',
      not_allowed: '租金补贴支付的部分\n供营业使用或位于境外的房屋',
    },
    tw_tuition: {
      title: '教育学费特别扣除额',
      allowed: '子女就读国内外大专以上院校的学费',
      not_allowed: '本人或配偶的学费\n空中大学，以及五专前三年的学费\n政府已支付的部分',
    },
    tw_social: {
      title: '全民健保费、劳保费',
      allowed: '你、配偶、父母和子女的全民健康保险费、劳工保险费及国民年金保险费',
      not_allowed: '雇主负担的部分',
    },
    tw_insurance: {
      title: '人身保险费',
      allowed: '人寿、医疗及伤害保险费，每位被保险人各有上限',
      not_allowed: '车险和住宅保险\n为兄弟姐妹投保的保单',
    },
    tw_medical: {
      title: '医药及生育费',
      allowed: '申报户内成员在公立或健保特约医院、诊所的就医费用',
      not_allowed: '保险给付的部分\n美容治疗和月子中心费用',
    },
    tw_mortgage: {
      title: '自用住宅购屋借款利息',
      allowed: '购买自住住房的银行贷款利息，须有一人设籍于该住房，超过储蓄投资特别扣除额的部分',
      not_allowed: '修缮贷款及消费性贷款\n出租的房屋',
    },
    tw_disaster: {
      title: '灾害损失',
      allowed: '台风、地震或火灾造成的损失，须有税捐稽征机关的证明',
      not_allowed: '保险赔偿或救济金已弥补的部分',
    },
    tw_charity: {
      title: '一般捐赠',
      allowed: '向已登记的慈善机构、基金会及文化团体捐赠',
      not_allowed: '向个人捐赠\n未登记的团体',
    },
    tw_government: {
      title: '对政府之捐献',
      allowed: '政府机关及军队',
      not_allowed: '民间慈善机构',
    },
    tw_political: {
      title: '政治献金',
      allowed: '已登记的候选人，每人最高 NT$100,000，以及政党和政治团体',
      not_allowed: '上次选举得票率低于 1% 的政党',
    },
    gb_interest: {
      title: '储蓄利息',
      allowed: '银行和建房互助协会的利息',
      not_allowed: 'ISA 利息',
    },
    gb_dividends: {
      title: '股息',
      allowed: '股票和基金的股息',
      not_allowed: 'ISA 或养老金账户内的股息',
    },
    gb_personal: {
      title: '个人免税额',
      allowed: '人人适用，收入超过 £100,000 后递减',
    },
    gb_marriage: {
      title: 'Marriage Allowance',
      allowed: '由配偶或民事伴侣转给你，你须按基本税率缴税（苏格兰最高可至中间税率）',
    },
    gb_blind: {
      title: '盲人免税额',
      allowed: '已登记为重度视障的人士\n在苏格兰和北爱尔兰，指无法从事需要视力的工作的人士',
    },
    gb_subscriptions: {
      title: '专业团体费用',
      allowed: 'HMRC 的 List 3 所列机构收取的费用，例如护士注册费',
      not_allowed: '终身会费\n雇主支付的费用',
    },
    gb_uniform: {
      title: '制服与工具',
      allowed: 'HMRC 为你的职业规定的定额，或你支付的洗涤和维修费',
      not_allowed: '日常服装，即使只在工作时穿着',
    },
    gb_mileage: {
      title: '公务行车里程',
      allowed: '前往客户处或其他工作地点，按 HMRC 每英里标准计算，减去雇主支付的金额',
      not_allowed:
        '上下班通勤\n定额以外的燃油费或公司配车\n每年超过 10,000 英里的部分不能按全额计算，每英里为 25p，2027 年 4 月起为 35p',
    },
    gb_travel: {
      title: '公务差旅与设备',
      allowed: '仅用于工作的火车票、住宿和设备费用',
      not_allowed: '上下班通勤\n雇主已报销的部分',
    },
    gb_home_working: {
      title: '居家办公',
      allowed: '单位没有可供你使用的办公室时，每周可扣除固定金额',
      not_allowed: '自行选择居家办公',
    },
    gb_pension: {
      title: '养老金供款',
      allowed: '从税后薪水中缴入个人养老金的款项',
      not_allowed:
        '已从薪水扣除的净薪供款和薪资转换计划供款\n雇主缴纳的部分\n没有前三年未用额度时，每年合计超过 £60,000 的部分',
    },
    gb_pension_gross: {
      title: '未享减免的养老金供款',
      allowed: '向不会自动补入退税款的计划缴纳的款项',
      not_allowed: '服务机构已补入退税款的供款',
    },
    gb_finance: {
      title: '房东贷款利息',
      allowed: '出租住房的房贷利息及贷款手续费',
      not_allowed: '偿还的贷款本金',
    },
    gb_eis: {
      title: 'EIS 股票',
      allowed: '有 EIS3 证明的新股',
      not_allowed: '你雇主的股票',
    },
    gb_seis: {
      title: 'SEIS 股票',
      allowed: '有 SEIS3 证明的新股',
      not_allowed: '从他人手中购买的股票',
    },
    gb_vct: {
      title: 'VCT 股票',
      allowed: 'Venture Capital Trust 发行的新股',
      not_allowed: '从他人手中购买的股票',
    },
    gb_gift_aid: {
      title: 'Gift Aid 捐款',
      allowed: '已作 Gift Aid 声明的捐款',
      not_allowed: '活动门票、奖券和商品',
    },
    gb_shares: {
      title: '向慈善机构捐赠股票或土地',
      allowed: '捐给慈善机构的上市股票或英国土地',
      not_allowed: '向体育俱乐部的捐赠',
    },
    ie_dividends: {
      title: '股息',
      allowed: '扣除 25% 税款前的爱尔兰股息，这 25% 会算作已缴税款',
      not_allowed: '境外股息，应计入其他收入\n存款利息和爱尔兰基金，单独计税',
    },
    ie_personal: {
      title: '个人税额抵免',
      allowed: '人人适用，合并评税的夫妻可享双倍金额',
    },
    ie_work_credit: {
      title: '雇员与劳动所得税额抵免',
      allowed: '双方中有薪水或经营利润者各自享有',
    },
    ie_widowed: {
      title: '丧偶人士税额抵免',
      allowed: '未享有单亲家长税额抵免的丧偶人士',
    },
    ie_single_parent: {
      title: '单亲家长税额抵免',
      allowed: '有子女与你同住，还可扩大标准税率适用范围',
    },
    ie_home_carer: {
      title: '居家照顾者税额抵免',
      allowed: '配偶在家照顾他人，且抵免比扩大标准税率适用范围更划算',
    },
    ie_incapacitated: {
      title: '无自立能力的子女',
      allowed: '每名永久无法自食其力的子女',
    },
    ie_relatives: {
      title: '受供养亲属',
      allowed: '由你供养且收入微薄的亲属',
    },
    ie_age: {
      title: '长者税额抵免',
      allowed: '你或配偶年满 65 岁',
    },
    ie_blind: {
      title: '盲人税额抵免',
      allowed: '须有眼科专科医生的证明',
    },
    ie_landlord: {
      title: 'Rental Income Relief',
      allowed: '租金净收益的五分之一，设有上限',
    },
    ie_health: {
      title: '医疗费',
      allowed:
        '全科医生、专科医生和医院的诊疗费及处方药费\n有 Form Med 2 的牙冠、根管治疗和牙齿矫正费用',
      not_allowed: '补牙、洗牙、验眼和眼镜\n保险已赔付的部分',
    },
    ie_rent: {
      title: '租金',
      allowed: '你自住住房的租金，或在读子女学期期间住处的租金',
      not_allowed: '押金及各项杂费\n享有 HAP 或 RAS 的租约，或房东为亲属的租约',
    },
    ie_tuition: {
      title: '大学费用',
      allowed: '学费及学生分担费\n只计入超过年度规定金额的部分',
      not_allowed: '注册费及考试费\n助学金或雇主支付的部分',
    },
    ie_mortgage: {
      title: '房贷利息',
      allowed: '主要住所的房贷利息比 2022 年多付的金额\n2022 年底贷款余额须为 €80,000 至 €500,000',
      not_allowed: '出租房产\n全部利息，只能计入增加的部分',
    },
    ie_employer_insurance: {
      title: '雇主提供的医疗保险',
      allowed: '雇主为你和家人支付的保费',
      not_allowed: '自己缴费的保单，保费已获减免',
    },
    ie_pension: {
      title: '养老金供款',
      allowed: '本人缴纳的 AVC、PRSA 或 RAC 供款',
      not_allowed: '已从税前薪水扣除的部分\n雇主供款\nMy Future Fund',
    },
    ie_flat_rate: {
      title: '定额开销',
      allowed: 'Revenue 清单为你的职业规定的固定金额，例如护士或教师',
      not_allowed: '清单以外的职业',
    },
    ie_remote: {
      title: '居家办公',
      allowed: '居家办公当天的电费、暖气费及宽带费',
      not_allowed: '笔记本电脑和家具\n雇主分担的费用',
    },
    ie_work_costs: {
      title: '其他工作开销',
      allowed: '工作所需的法定注册费、工具和制服',
      not_allowed: '上下班通勤、课程费和工会会费',
    },
    ie_nursing_home: {
      title: '护理院',
      allowed: '你为全天 24 小时护理支付的费用',
      not_allowed: 'Fair Deal 中由 HSE 承担的部分',
    },
    ie_carer: {
      title: '雇用护理人员',
      allowed: '雇人照顾无自理能力的亲属所付的费用',
      not_allowed: '家政人员\nHSE 支付的费用',
    },
    ie_income_protection: {
      title: '收入保障保险',
      allowed: '生病时补偿薪水损失的认可保单',
      not_allowed: '已从税前薪水扣除的保费',
    },
    ie_maintenance: {
      title: '赡养费',
      allowed: '按法院命令或契据付给前伴侣的款项',
      not_allowed: '子女抚养费\n自愿支付的款项',
    },
    us_interest: {
      title: '利息与普通股息',
      allowed: '银行利息及按普通税率计税的股息',
      not_allowed: '市政债券利息',
    },
    us_dividends: {
      title: '合格股息与长期资本利得',
      allowed: '1099-DIV 第 1b 栏的金额\n持有超过一年的资产产生的收益',
      not_allowed: '持有一年或以下的资产产生的收益',
    },
    us_standard: {
      title: '标准扣除额',
      allowed: '分项扣除额不超过标准扣除额的人\n年满 65 岁或失明者可多扣除',
    },
    us_senior: {
      title: '长者扣除额',
      allowed: '你或配偶年满 65 岁，收入较高时扣除额递减',
    },
    us_se_half: {
      title: '自雇税的一半',
      allowed: '所有缴纳自雇税的人',
    },
    us_qbi: {
      title: '经营所得扣除',
      allowed:
        '经营利润的五分之一\n没有雇员时，收入超过约 $200,000（夫妻为 $400,000）后扣除额减少，法律、医疗、咨询或金融业的扣除额最低',
    },
    us_children: {
      title: '子女税额抵免',
      allowed: '有社会安全号码且未满 17 岁的子女\n其他受扶养人的抵免额较低',
    },
    us_earned_income: {
      title: '劳动所得税额抵免',
      allowed: '薪水或经营利润较低者，大多有子女\n无子女者须为 25 至 64 岁\n即使无需缴税也能领到',
    },
    us_charity: {
      title: '捐款',
      allowed: '通过刷卡、支票或从薪水扣款向慈善机构捐款\n部分捐款无需分项列报也可扣除',
      not_allowed: '向个人或竞选活动捐款\n奖券',
    },
    us_goods: {
      title: '实物捐赠',
      allowed:
        '捐给慈善机构的衣物、家具及其他物品，按现值计算\n持有超过一年的股票，最高为你收入的 30%',
      not_allowed: '你投入的时间\n状况不佳的物品',
    },
    us_mortgage: {
      title: '房贷利息',
      allowed: '用于购买、建造或改善自住房的贷款利息，贷款本金最多计 $750,000',
      not_allowed: '偿还的贷款本金\n挪作他用的房屋净值贷款',
    },
    us_salt: {
      title: '州税与地方税',
      allowed: '州所得税或销售税，以及房产税',
      not_allowed: '联邦税和工资税\n服务费',
    },
    us_medical: {
      title: '医疗费',
      allowed: '你自付的诊疗费、牙科费用、处方药费及保费',
      not_allowed: '整容手术\n从税前薪水扣除的保费',
    },
    us_ira: {
      title: '传统 IRA',
      allowed: '截至报税期限为该年度缴纳的供款',
      not_allowed: 'Roth IRA 和 401(k) 供款',
    },
    us_student_loan: {
      title: '助学贷款利息',
      allowed: '1098-E 上的利息',
      not_allowed: '偿还的贷款本金\n向家人借款',
    },
    us_hsa: {
      title: '健康储蓄账户',
      allowed: '你自行存入的款项',
      not_allowed: '雇主缴纳或从薪水中代扣代缴的款项\n参加 Medicare 的月份',
    },
    us_educator: {
      title: '教育工作者开销',
      allowed: '幼儿教育阶段至 12 年级教师和助教购买的课堂用品',
      not_allowed: '在家上学',
    },
    us_se_health: {
      title: '自雇人士医疗保险',
      allowed: '你和家人的保费',
      not_allowed: '你有资格参加单位保险计划的月份',
    },
    us_se_pension: {
      title: 'SEP IRA',
      allowed: '你为自己的生意向 SEP IRA 缴纳的款项',
      not_allowed: 'Roth 计划\n为雇员缴纳的款项，属于生意开销',
    },
    us_solo_401k: {
      title: 'Solo 401(k)',
      allowed: '你以雇主和雇员双重身份缴纳的款项，除配偶外不得有其他员工',
      not_allowed: 'Roth 计划\n年度限额中已用于受雇工作 401(k) 的部分',
    },
    us_overtime: {
      title: '加班费',
      allowed: 'W-2 第 12 栏中，按 1.5 倍工资支付的额外 0.5 倍部分',
      not_allowed: '假日工资\n仅按合同约定支付的加班费',
    },
    us_tips: {
      title: '小费',
      allowed: 'IRS 清单所列职业收到的现金或刷卡小费',
      not_allowed: '自动加收的服务费\n超过自己生意利润的小费',
    },
    us_car_loan: {
      title: '车贷利息',
      allowed: '2025 年起贷款购买、在美国组装的自用新车',
      not_allowed: '二手车和租赁车辆',
    },
    us_child_care: {
      title: '子女及受扶养人照护',
      allowed: '为让你能够工作而支付的日托、保姆或日间营费用',
      not_allowed: '过夜营和学费\n照护 FSA 支付的部分',
    },
    us_college: {
      title: '大学前四年',
      allowed: '修课量至少达到全日制一半的学生的学杂费和课程用书费',
      not_allowed: '食宿和交通费\n多数 24 岁以下学生超出应缴税款的返还部分',
    },
    us_learning: {
      title: '其他课程',
      allowed: '大学后续学年、研究生课程或职业技能课程的学费',
      not_allowed: '已为其申报大学税额抵免的学生',
    },
    us_saver: {
      title: '储蓄者税额抵免',
      allowed: '收入较低时向 IRA 或 401(k) 缴纳的款项',
      not_allowed: '全日制学生和受扶养人',
    },
    au_standard: {
      title: '标准扣除额',
      allowed: '所有受薪人士均适用，须减去已申报的工作开销',
    },
    au_low_income: {
      title: '低收入税额抵免',
      allowed: '适用于低收入人士，由 ATO 计算',
    },
    au_worker: {
      title: '澳大利亚劳动者税额抵免',
      allowed: '所有就薪水或经营所得缴税的人',
    },
    au_senior: {
      title: '长者及养老金领取者税额抵免',
      allowed: '达到领取 Age Pension 的年龄且收入较低',
    },
    au_small_business: {
      title: '小企业税额抵免',
      allowed: '经营利润应缴税款的一部分',
    },
    au_zone: {
      title: '地区税额抵免',
      allowed: '常住地位于偏远地区\n如有受供养人，ATO 会增加抵免额',
    },
    au_home: {
      title: '居家办公',
      allowed: 'ATO 的每小时定额涵盖电费、网络费、电话费和文具费\n须有工时记录及每项开销各一张账单',
      not_allowed: '租金和房贷利息\n重复申报的电话费或网络费',
    },
    au_car: {
      title: '公务用车',
      allowed:
        '开车拜访客户或往返两处工作地点，每辆车最多 5,000 公里\n有行车日志可按实际用车开销申报更多',
      not_allowed: '从家到工作地点\n雇主提供的车辆',
    },
    au_travel: {
      title: '公务差旅',
      allowed: '公务机票、出租车费及通行费\n出差过夜的住宿费及餐费',
      not_allowed: '上下班通勤\n雇主已报销的部分',
    },
    au_clothing: {
      title: '工作服与洗衣费',
      allowed: '有标志的制服、安全靴及防护服\n清洗这些衣物的费用',
      not_allowed: '西装和普通黑色长裤',
    },
    au_study: {
      title: '工作相关课程',
      allowed: '与当前工作相关的课程费和教材费',
      not_allowed: 'HECS-HELP 金额和贷款还款\n为转行而进修的费用',
    },
    au_tools: {
      title: '工具、电话及其他开销',
      allowed: '工具及设备用于工作的部分\n较贵的物品分年扣除',
      not_allowed: '雇主支付的任何费用\n托儿费及罚款',
    },
    au_union: {
      title: '工会与专业团体会费',
      allowed: '工会会费和专业团体会费\n可在标准扣除额之外另行扣除',
      not_allowed: '社交俱乐部会费',
    },
    au_tax_agent: {
      title: '税务代理',
      allowed: '注册税务代理费\n报税软件',
      not_allowed: '罚款及 ATO 收取的利息',
    },
    au_super: {
      title: '个人退休金供款',
      allowed:
        '从你的银行账户存入本人退休金基金的款项\n基金已确认收到你的扣除意向通知\n收入与退休金供款合计超过 $250,000 的部分，另按 15% 征收',
      not_allowed:
        '薪资转换供款及雇主供款\n年满 67 岁后须在 30 天内工作满 40 小时，年满 75 岁后一律不适用',
    },
    au_income_protection: {
      title: '收入保障保险',
      allowed: '无法工作时补偿薪水损失的保险',
      not_allowed: '人寿险或重疾险\n从退休金账户支付的保费',
    },
    au_investment_costs: {
      title: '投资开销',
      allowed: '购股贷款利息\n账户管理费',
      not_allowed: '首次制定投资计划的费用',
    },
    au_donations: {
      title: '捐款',
      allowed: '向有 DGR 资格的慈善机构捐款\n通过工作单位捐款',
      not_allowed: '奖券及众筹\n赠予家人的款项',
    },
    au_political: {
      title: '政治捐款',
      allowed: '向注册政党支付的捐款及会费，最高 $1,500\n向独立议员或候选人的捐款，最高 $1,500',
      not_allowed: '企业捐款',
    },
    au_spouse_super: {
      title: '配偶退休金供款',
      allowed: '你用税后收入存入配偶退休金基金的款项',
      not_allowed: '分拆已缴纳的供款',
    },
    au_benefits: {
      title: '政府福利金',
      allowed: 'JobSeeker、Youth Allowance 或 Austudy，也须计入其他收入',
      not_allowed: 'Age Pension 和家庭津贴',
    },
    au_private_health: {
      title: '私人医疗保险',
      allowed: '你支付的尚未扣减回扣的住院险或附加医疗险保费',
      not_allowed: '保险公司已调低的保费\n终身医疗保险附加费及医疗账单',
    },
    au_franking: {
      title: '股息所附的公司税抵免',
      allowed: '股息结单上的抵免额，也须计入其他收入',
      not_allowed: '全年抵免额达到 $5,000 时，持有不足 45 天的股票',
    },
    ca_basic: {
      title: '基本个人免税额',
      allowed: '人人适用，高收入者的额度较低',
    },
    ca_employment: {
      title: '加拿大就业抵免额',
      allowed: '所有受雇人士',
    },
    ca_contributions: {
      title: 'CPP 与 EI',
      allowed: 'T4 上你缴费的基础部分',
    },
    ca_cpp: {
      title: 'CPP 增强供款',
      allowed: '你缴纳的 CPP 额外供款',
    },
    ca_spouse: {
      title: '配偶抵免额',
      allowed: '收入微薄或无收入的伴侣',
    },
    ca_eligible: {
      title: '合资格受供养人',
      allowed: '没有伴侣时，与你同住的一名子女',
    },
    ca_age: {
      title: '年龄抵免额',
      allowed: '年满 65 岁，抵免额随收入增加而减少',
    },
    ca_pension: {
      title: '养老金抵免额',
      allowed: '私人养老金或 RRIF 领取款项',
    },
    ca_disability: {
      title: '残障抵免额',
      allowed: 'T2201 已获批准的人士，以及子女转给你的额度',
    },
    ca_manitoba: {
      title: '曼尼托巴省家庭福利金',
      allowed: '你、伴侣和子女，收入越高领得越少',
    },
    ca_saskatchewan: {
      title: '萨斯喀彻温省家庭抵免额',
      allowed: '每名未满 18 岁的子女\n年满 65 岁的你本人',
    },
    ca_home_buyers: {
      title: '购房者抵免额',
      allowed: '你的首套住房，在购房当年\n每套住房只有一个额度，由所有购房人共用',
    },
    ca_workers_benefit: {
      title: '劳工福利金',
      allowed: '年满 19 岁且薪水或经营利润较低的人士\n即使无需缴税也能领到',
    },
    ca_rrsp: {
      title: 'RRSP',
      allowed: '本人或配偶 RRSP 的供款\n次年前 60 天内缴纳的款项也计入',
      not_allowed: 'TFSA 存款\nHome Buyers’ Plan 还款',
    },
    ca_fhsa: {
      title: '首次购房储蓄账户',
      allowed: '最迟于 12 月 31 日存入本人 FHSA 的款项',
      not_allowed: '从 RRSP 转入的款项',
    },
    ca_child_care: {
      title: '托儿费',
      allowed: '为让你能够工作而支付的日托、保姆或日间营费用\n由收入较低的一方申报',
      not_allowed: '学费和体育课\n由未满 18 岁的亲属照看\n照看 17 岁的孩子',
    },
    ca_union: {
      title: '工会与专业团体会费',
      allowed: 'T4 第 44 栏或收据上的年费',
      not_allowed: '入会费及执照费',
    },
    ca_home_office: {
      title: '居家办公',
      allowed: '租金、电费、暖气费及网络费中用于工作的部分\n雇主已签署 T2200',
      not_allowed: '房贷利息\n家具',
    },
    ca_moving: {
      title: '因工作搬迁',
      allowed: '新家到新工作地点或全日制就读学校的距离至少缩短 40 公里',
      not_allowed: '雇主已报销的部分',
    },
    ca_investment_costs: {
      title: '投资开销',
      allowed: '为赚取收入所借款项的利息\n应税账户的费用',
      not_allowed: 'RRSP、FHSA 或 TFSA 费用\n交易佣金\n为只能带来资本利得的投资所借的款项',
    },
    ca_medical: {
      title: '医疗费',
      allowed: '牙科费用、处方药费、眼镜及私人医疗保险费\n可任选在本年度结束的连续 12 个月',
      not_allowed: '健身费及维生素\n保险计划已赔付的部分',
    },
    ca_training: {
      title: '加拿大培训税额抵免',
      allowed: '课程费的一半，最高为评税通知书上的限额\n课程费也要填入“学费”',
      not_allowed: '未满 26 岁或超过 65 岁的人士',
    },
    ca_tuition: {
      title: '学费',
      allowed: 'T2202 或境外证明上的学费',
      not_allowed: '书费和住宿费\n雇主支付的部分',
    },
    ca_student_loan: {
      title: '助学贷款利息',
      allowed: '政府助学贷款的利息',
      not_allowed: '银行贷款及信贷额度\n偿还的贷款本金',
    },
    ca_accessibility: {
      title: '住房无障碍改造',
      allowed: '坡道、扶手及无门槛淋浴间',
      not_allowed: '维修费及家电\n同时作为医疗费申报的开销',
    },
    ca_dividends: {
      title: '股息税额抵免',
      allowed: 'T5 上的联邦抵免额（第 12 和 26 栏）\n省政府也提供抵免，此处未计入',
      not_allowed: '境外股息',
    },
    ca_educator: {
      title: '教学用品',
      allowed: '教师或幼儿教育工作者自费购买的用品\n学校没有提供的电脑或打印机',
      not_allowed: '家具\n学校已报销的部分',
    },
    ca_support_worker: {
      title: '个人护理员税额抵免',
      allowed: '雇主证明属于个人护理工作的薪水',
      not_allowed: '其他工作的薪水',
    },
    ca_donations: {
      title: '捐款',
      allowed: '向注册慈善机构捐款，须有正式收据',
      not_allowed: '向个人捐款\n奖券',
    },
    ca_political: {
      title: '政治捐款',
      allowed: '向联邦政党和候选人捐款，须有正式收据',
      not_allowed: '另有税额抵免的省级政党',
    },
    de_work_lump: {
      title: '雇员定额扣除',
      allowed: '所有受薪人士均适用，须减去已申报的工作开销',
    },
    de_special_lump: {
      title: '特别开支定额扣除',
      allowed: '没有捐款、托儿费等开销的人',
    },
    de_single_parent: {
      title: '单亲家长减免',
      allowed: '家中没有其他成年人\n每多一名子女可增加减免额',
    },
    de_disability: {
      title: '残障定额扣除',
      allowed: '按通知书上的残障等级定额扣除，代替实际护理费',
    },
    de_carer: {
      title: '照顾者定额扣除',
      allowed: '在家无偿照顾他人，按护理等级扣除',
    },
    de_students: {
      title: '接受培训的子女',
      allowed: '离家在外接受培训的成年子女',
    },
    de_children: {
      title: '子女免税额',
      allowed: '比领取子女津贴更省税时采用，已领津贴会抵销相应减免',
    },
    de_commute: {
      title: '通勤',
      allowed:
        '按到单位上班的天数和单程整公里数计算\n自驾私家车不限额，搭火车、公交车或骑自行车上限 €4,500，票价更高时按票价计算',
      not_allowed: '返程\n居家办公的日子',
    },
    de_home_office: {
      title: '居家办公',
      allowed: '主要在家工作的日子，须逐日列明',
      not_allowed: '也去了办公室的日子，除非那里没有你的工位',
    },
    de_work_costs: {
      title: '工作设备与课程',
      allowed: '笔记本电脑、课程、求职及出差费用',
      not_allowed: '日常服装\n雇主已报销的部分',
    },
    de_second_home: {
      title: '因工作另租住房',
      allowed: '房租和杂费，每月最多 €1,000\n每周一次回家的路费',
      not_allowed: '以父母家为主要住所但未分担开销',
    },
    de_union: {
      title: '工会会费',
      allowed: '向工会缴纳的会费，可在定额扣除之外另行扣除',
      not_allowed: '专业协会会费，应计入工作开销',
    },
    de_pension: {
      title: '法定养老保险费',
      allowed: '证明第 23 行的本人缴费',
      not_allowed: '雇主缴纳的份额',
    },
    de_basisrente: {
      title: 'Basisrente（Rürup）',
      allowed: '你向认证基础养老金计划缴纳的款项',
      not_allowed: '普通私人养老金计划',
    },
    de_health: {
      title: '医疗保险',
      allowed: '第 25 行的法定医疗保险\n私人医疗保险的基本保障，减去雇主承担的部分',
      not_allowed: '单人病房等额外保障',
    },
    de_care: {
      title: '护理保险',
      allowed: '证明第 26 行的本人缴费',
      not_allowed: '雇主缴纳的份额',
    },
    de_insurance: {
      title: '其他保险',
      allowed: '失业保险（第 27 行）\n责任险、意外险、失能险及定期寿险',
      not_allowed: '家财险、法律费用保险及车损险',
    },
    de_church_tax: {
      title: '已缴教会税',
      allowed: '年内实缴金额减去退税',
      not_allowed: '按固定税率计税的投资所得所缴的教会税',
    },
    de_childcare: {
      title: '托儿费',
      allowed: '通过转账支付的托儿所、保姆或课后托管费',
      not_allowed: '餐费、课程费和运动开销\n现金付款',
    },
    de_school: {
      title: '学费',
      allowed: '欧盟或欧洲经济区内获认可的私立学校',
      not_allowed: '食宿费\n大学',
    },
    de_first_training: {
      title: '首次攻读学位或接受培训',
      allowed: '首次培训的学费、材料费和交通费',
      not_allowed: '后续培训，应计入工作开销',
    },
    de_medical: {
      title: '医疗费',
      allowed:
        '牙科、处方药、眼镜和护理院费用\n残疾等级 80（或等级 70 且标有 G）可按定额 €900 计交通费；标有 aG、H、Bl 或 TBl 的为 €4,500',
      not_allowed: '保险支付的部分\n特殊膳食食品及离婚费用',
    },
    de_support: {
      title: '供养亲属',
      allowed: '通过银行转账资助生活困难的父母或成年子女',
      not_allowed: '你为其领取子女津贴的子女\n受供养人自身收入超过 €624 的部分',
    },
    de_household: {
      title: '家政服务',
      allowed: '通过转账支付的保洁、园艺或护理费',
      not_allowed: '材料费\n现金付款\n雇用迷你工作（mini-job）帮手时，每年超过 €2,550 的部分',
    },
    de_craftsmen: {
      title: '工匠服务',
      allowed: '住宅施工的人工费和交通费',
      not_allowed: '材料费及新建工程\n获政府补贴的工程',
    },
    de_energy: {
      title: '节能改造',
      allowed:
        '保温、门窗或供暖的全部费用：三年中每年都重新填入，第三年填其中的七分之六，最多 €171,428\n房龄超过 10 年的自住住房',
      not_allowed: '出租住房\n获政府补贴的工程',
    },
    de_energy_2027: {
      title: '节能改造',
      allowed: '保温、门窗或供暖的全部费用：三年中每年都重新填入\n房龄超过 10 年的自住住房',
      not_allowed: '出租住房\n获政府补贴的工程',
    },
    de_donations: {
      title: '捐款',
      allowed: '慈善机构、教会及基金会',
      not_allowed: '体育俱乐部会费\n彩票',
    },
    de_party: {
      title: '政党捐款',
      allowed: '向政党支付的捐款和党费',
      not_allowed: '被排除在国家资助之外的政党',
    },
    fr_ten: {
      title: '工作开销扣除 10%',
      allowed: '每位受薪人士分别计算',
    },
    fr_pension_ten: {
      title: '养老金扣除 10%',
      allowed: '你领取的养老金和赡养费',
    },
    fr_elder: {
      title: '超过 65 岁或有残障',
      allowed: '双方中收入不高者各自享有',
    },
    fr_family: {
      title: '家庭份额',
      allowed: '前两名子女每人半份，之后每人一份\n有残障或独自抚养子女可增加份额',
    },
    fr_rebate: {
      title: '低税额减免',
      allowed: '所有应缴税款较低的人（décote）',
    },
    fr_real_costs: {
      title: '实际工作开销',
      allowed: '按官方标准计算的通勤费\n在外用餐、工作服及课程费',
      not_allowed: '无正当理由单程超过 40 公里的部分\n雇主已报销的部分',
    },
    fr_home_help: {
      title: '家政服务',
      allowed: '在家中的清洁、辅导或育儿',
      not_allowed:
        '现金付款\n账单上已扣减的抵免额\n园艺费超过 €5,000、电脑服务费超过 €3,000 或小修费超过 €500 的部分',
    },
    fr_childcare: {
      title: '在外托儿',
      allowed: '托儿所、注册保姆或课后托管费',
      not_allowed: '餐费\n1 月 1 日已满 6 岁的子女',
    },
    fr_plan: {
      title: '退休储蓄计划（PER）',
      allowed: '本人自愿供款',
      not_allowed: '年满 70 岁起的供款\n你选择不扣除的供款',
    },
    fr_maintenance: {
      title: '扶养费',
      allowed: '与另一位家长同住的子女\n生活困难的父母，或按判决须供养的前配偶',
      not_allowed: '共同监护的子女\n探视费用',
    },
    fr_adult_child: {
      title: '供养成年子女',
      allowed: '为生活困难的子女支付的租金、伙食费及汇款',
      not_allowed: '已列入你报税表的子女',
    },
    fr_union: {
      title: '工会会费',
      allowed: '雇员工会及退休人员工会，最高为会员本人薪水或养老金的 1%',
      not_allowed: '已按实际工作开支计入的会费',
    },
    fr_sme: {
      title: '小企业股票',
      allowed: '用现金认购的非上市公司新股',
      not_allowed: '上市股票\n五年内转售的股票',
    },
    fr_gifts_aid: {
      title: '向救助机构捐款',
      allowed: '为困难人士免费提供餐食、照护或住房\n帮助家庭暴力受害者',
      not_allowed: '有回报的捐赠',
    },
    fr_gifts: {
      title: '其他捐款',
      allowed: '科研、艺术、体育、宗教及其他慈善机构',
      not_allowed: '购物和奖券',
    },
    fr_party: {
      title: '政党',
      allowed: '刷卡或转账支付的党费和捐款',
      not_allowed: '现金付款',
    },
    fr_care_home: {
      title: '护理院',
      allowed: '报税表所列人员的住宿费和护理费',
      not_allowed: '医疗费\n父母的账单，应计入扶养费',
    },
    nl_general: {
      title: '一般税额抵免',
      allowed: '人人适用，抵免额随收入增加而减少',
    },
    nl_labour: {
      title: '劳动税额抵免',
      allowed: '有薪水或经营利润的人',
    },
    nl_parent: {
      title: '在职家长税额抵免',
      allowed: '家中有未满 12 岁的子女\n仅限伴侣中收入较低的一方',
    },
    nl_elderly: {
      title: '长者税额抵免',
      allowed: '达到领取国家养老金的年龄，收入较高时抵免额递减',
    },
    nl_elderly_single: {
      title: '单身长者税额抵免',
      allowed: '按单身标准领取国家养老金的人',
    },
    nl_self_employed: {
      title: '自雇人士扣除',
      allowed: '投入至少 1,225 小时经营生意\n创业新手可多扣除',
    },
    nl_small_business: {
      title: '小企业免税额',
      allowed: '各项经营利润中的一部分',
    },
    nl_mortgage: {
      title: '房贷利息',
      allowed:
        '自住住房的贷款利息，最长 30 年\n2013 年以来的贷款，仅限按月还款的\n办理贷款的公证费、估价费和咨询费',
      not_allowed: '偿还的贷款本金\n房产中介费及装修费',
    },
    nl_commute: {
      title: '公共交通通勤',
      allowed: '按通勤距离和天数查表得出的金额，减去雇主支付的部分',
      not_allowed: '汽车或自行车\n单程不足 10 公里',
    },
    nl_annuity: {
      title: '私人养老金（lijfrente）',
      allowed: '在年金缴费额度内存入年金账户或缴入年金保单的款项',
      not_allowed: '通过雇主缴纳的养老金\n普通储蓄',
    },
    nl_disability: {
      title: '失能保险',
      allowed: '定期给付收入的私人保险',
      not_allowed: '一次性赔付的保险\n通过雇主缴纳的保费',
    },
    nl_medical: {
      title: '医疗与牙科',
      allowed: '医疗保险不承保的治疗',
      not_allowed: '医疗保险费及自付额（eigen risico）\n本可报销的费用',
    },
    nl_medicine: {
      title: '药品、辅助器具与交通',
      allowed:
        '处方药、助听器和就医交通费\n遵医嘱特殊膳食的定额\n因病所需的家政服务，须有发票；收入超过约 €40,000 时，只计超出该收入 1% 至 3% 的部分',
      not_allowed: '眼镜、轮椅及电动代步车\n医疗保险费',
    },
    nl_gifts: {
      title: '一次性捐款',
      allowed:
        '转账捐给有 ANBI 资格的慈善机构\n文化类 ANBI 按 1.25 倍计算：请直接填入乘以 1.25 后的金额，最多多计 €1,250',
      not_allowed: '现金和彩票',
    },
    nl_gifts_periodic: {
      title: '按契约捐款',
      allowed: '按书面协议，连续至少五年每年捐同一金额，捐给 ANBI 或有 25 名及以上成员的俱乐部',
      not_allowed: '签约前的捐款',
    },
    nl_alimony: {
      title: '配偶赡养费',
      allowed: '付给前配偶的款项',
      not_allowed: '子女抚养费\n律师费',
    },
    nl_weekend_care: {
      title: '在家照顾残障亲属',
      allowed:
        '21 岁或以上、住在机构的子女、兄弟姐妹或由你监护的人回家居住的天数\n开车接送，每公里 €0.25',
      not_allowed: '已获报销的费用',
    },
    es_savings: {
      title: '利息、股息与收益',
      allowed: '按单独的税率表计税',
      not_allowed: '尚未抵销的亏损',
    },
    es_flat_costs: {
      title: '工作开销定额扣除',
      allowed: '所有受薪人士\n残障人士可多扣除',
    },
    es_work_cut: {
      title: '低薪减免',
      allowed: '薪水较低且其他收入不多的人',
    },
    es_joint: {
      title: '联合报税',
      allowed: '夫妻或带子女的单亲家长',
    },
    es_minimum: {
      title: '个人及家庭最低免税额',
      allowed: '本人以及同住的子女和父母\n年满 65 岁或有残障者额度更高',
    },
    es_low_wage: {
      title: '低薪税额抵免',
      allowed: '薪水接近最低工资的人',
    },
    es_maternity: {
      title: '母亲税额抵免',
      allowed: '每名未满 3 岁的子女\n即使无需缴税也能领到',
    },
    es_large_family: {
      title: '多子女家庭税额抵免',
      allowed:
        '获官方认定的多子女家庭，在你工作或领取福利金期间适用\n父母双方都申报时各占一半\n即使无需缴税也能领到',
    },
    es_social: {
      title: '社会保险',
      allowed: '证明上的本人缴费',
      not_allowed: '雇主供款',
    },
    es_union: {
      title: '工会会费',
      allowed: '加入工会所缴的会费',
      not_allowed: '党费',
    },
    es_college: {
      title: '专业公会会费',
      allowed: '从事本职业必须缴纳的费用',
      not_allowed: '自愿加入的协会和课程',
    },
    es_legal: {
      title: '与雇主诉讼的费用',
      allowed: '因解雇或追讨薪水聘请律师的费用',
      not_allowed: '离婚及其他私人案件',
    },
    es_pension: {
      title: '养老金计划',
      allowed: '本人向养老金计划或 PPA 缴纳的款项',
      not_allowed: '普通寿险或储蓄保险',
    },
    es_company_plan: {
      title: '企业养老金计划',
      allowed: '本人在企业计划中的配套供款，以及已计入薪水的雇主供款',
      not_allowed: '超过配套供款的部分',
    },
    es_maintenance: {
      title: '前配偶赡养费',
      allowed: '法院裁定的金额',
      not_allowed: '子女抚养费\n自愿支付的款项',
    },
    es_rent: {
      title: '租金',
      allowed: '按租约支付的自住住房租金\n须有转账记录为证',
      not_allowed: '第二套住房或度假屋\n家人在 50 公里内拥有住房的情况',
    },
    es_insulation: {
      title: '隔热保温工程',
      allowed: '减少供暖和制冷需求的工程\n须有施工前后的能效证书',
      not_allowed: '现金付款\n化石燃料锅炉',
    },
    es_energy: {
      title: '节能改造',
      allowed: '能耗降低 30% 或能效达到 A 级或 B 级的工程',
      not_allowed: '现金付款\n同时作为隔热保温工程申报的项目',
    },
    es_building: {
      title: '整栋楼改造',
      allowed: '整栋楼节能工程中你承担的费用',
      not_allowed: '现金付款\n仅改造自己公寓的工程',
    },
    es_solar: {
      title: '太阳能板',
      allowed: '自有住房的太阳能板及一并安装的电池',
      not_allowed: '同时作为节能工程申报的安装项目',
    },
    es_solar_building: {
      title: '共用太阳能板',
      allowed: '你所住楼宇为各住户安装的太阳能板，由你分担的部分',
      not_allowed: '同时作为节能工程申报的安装项目',
    },
    es_electric_car: {
      title: '电动汽车',
      allowed: '自用的全新纯电动或插电式混合动力汽车，2026 年底前已购买或已付四分之一车款',
      not_allowed: '二手车和公司用车',
    },
    es_charger: {
      title: '充电桩',
      allowed: '家用充电桩，须有安装商发票',
      not_allowed: '经营用充电桩',
    },
    es_startup: {
      title: '初创企业股票',
      allowed: '未上市初创企业发行的新股',
      not_allowed: '上市股票\n家庭持股比例超过 40% 的情况',
    },
    es_old_mortgage: {
      title: '2013 年前购买的住房',
      allowed: '贷款还本付息及关联保险费',
      not_allowed: '2013 年起购买的住房\n2013 年前从未申报过此项减免的情况',
    },
    es_donations: {
      title: '捐款',
      allowed: '慈善机构、基金会和大学',
      not_allowed: '向个人捐款或为个人众筹',
    },
    es_party: {
      title: '党费',
      allowed: '政党成员缴纳的党费',
      not_allowed: '工会会费',
    },
    es_regional: {
      title: '自治区税额抵免',
      allowed: '你所在自治区提供且你符合条件的抵免，例如青年租房、托儿、课本或生育抵免',
      not_allowed: '其他自治区的抵免',
    },
    es_nursery: {
      title: '托儿所',
      allowed: '认可机构的注册费、托儿费和餐费',
      not_allowed: '代金券或补助支付的部分\n只入托了部分天数的月份',
    },
    it_work: {
      title: '工作或养老金税额抵免',
      allowed: '有薪水、养老金或经营所得的人，抵免额随收入增加而减少',
    },
    it_wedge: {
      title: '雇员额外税额抵免',
      allowed: '中等收入雇员',
    },
    it_spouse: {
      title: '配偶',
      allowed: '收入微薄的丈夫、妻子或民事伴侣',
    },
    it_children: {
      title: '21 至 29 岁的子女',
      allowed: '收入微薄的子女\n年龄更小的子女改由 INPS 发放家庭津贴',
    },
    it_parents: {
      title: '同住的父母',
      allowed: '与你同住且收入微薄的父母及祖父母',
    },
    it_tenant: {
      title: '租户税额抵免',
      allowed: '主要住所的已登记租约\n即使无需缴税也能领到',
    },
    it_medical: {
      title: '医疗费',
      allowed: '诊疗费、检查费、牙科费用及药费，收据上须有你的税号\n受你供养的家人也适用',
      not_allowed: '护理院的膳食费\n单位医疗基金已报销的部分',
    },
    it_mortgage: {
      title: '房贷利息',
      allowed: '主要住房的利息和贷款公证费，共同贷款时为你的份额\n购买后一年内搬入的住房',
      not_allowed: '第二套住房\n购房公证费',
    },
    it_renovation: {
      title: '主要住所翻修',
      allowed: '工程的全部费用：十年中每年都重新填入\n通过专用转账（bonifico parlante）支付',
      not_allowed: '自家公寓的日常维护\n现金或刷卡付款',
    },
    it_renovation_other: {
      title: '其他住房翻修',
      allowed: '工程的全部费用：十年中每年都重新填入',
      not_allowed: '自家公寓的日常维护\n现金或刷卡付款',
    },
    it_furniture: {
      title: '家具与家电',
      allowed: '为正在装修的住房购买：十年中每年都重新填入全部费用',
      not_allowed: '未翻修住房的情况\n现金付款\n2027 年起购买的大型家电',
    },
    it_furniture_old: {
      title: '2024 年之前购买的家具',
      allowed:
        '为已翻修的住房购买：十年中每年都重新填入全部费用\n上限：2023 年 €8,000，2022 年 €10,000，2021 年 €16,000，更早年份 €10,000',
      not_allowed: '未翻修住房的情况\n现金付款',
    },
    it_school: {
      title: '学校费用',
      allowed: '幼儿园至高中的学费、食堂餐费、校外活动费及校车费',
      not_allowed: '托儿所\n书籍和文具',
    },
    it_creche: {
      title: '托儿所',
      allowed: '未满 3 岁子女的托儿费',
      not_allowed: 'INPS 发放托儿补贴的年份',
    },
    it_sport: {
      title: '子女运动开销',
      allowed: '5 至 18 岁子女的俱乐部、健身房或泳池费用',
      not_allowed: '服装和器材\n成人运动开销',
    },
    it_university: {
      title: '大学',
      allowed: '公立大学学费\n私立大学学费以相应学科的年度限额为上限',
      not_allowed: '租金和书费',
    },
    it_student_rent: {
      title: '学生租金',
      allowed: '学生在外省且距离超过 100 公里的大学就读所签的租约',
      not_allowed: '押金、物业费和中介费',
    },
    it_transport: {
      title: '交通月票与年票',
      allowed: '月票和年票，家人的也算',
      not_allowed: '单程票',
    },
    it_insurance: {
      title: '人寿与意外保险',
      allowed: '身故或永久残障保障',
      not_allowed: '车险\n储蓄型保单',
    },
    it_vet: {
      title: '兽医费',
      allowed: '宠物的诊疗费、手术费和药费',
      not_allowed: '宠物食品',
    },
    it_carer: {
      title: '护理人员',
      allowed: '雇人照顾经医生证明无法自理者所付的薪水',
      not_allowed: '托儿和保洁费',
    },
    it_donations: {
      title: '捐款',
      allowed: '刷卡或转账捐给注册慈善机构（ETS）',
      not_allowed: '现金捐款\n已从收入中扣除的同一笔捐款',
    },
    it_volunteers: {
      title: '志愿服务组织',
      allowed: '刷卡或转账捐给已登记的志愿服务组织',
      not_allowed: '现金捐款',
    },
    it_aid: {
      title: '救灾与人道援助',
      allowed: '认可机构及政府发起的募捐',
      not_allowed: '现金捐款',
    },
    it_party: {
      title: '政党',
      allowed: '刷卡或转账捐给注册政党',
      not_allowed: '现金捐款\n工会会费',
    },
    it_pension_fund: {
      title: '养老基金',
      allowed: '本人和雇主向养老基金缴纳的款项',
      not_allowed: '雇主已从薪水中扣除的部分',
    },
    it_contributions: {
      title: '社保供款',
      allowed: '自雇人士的 INPS 供款、自愿供款及补缴大学就读年限的费用',
      not_allowed: '已从薪水中扣除的 INPS 供款',
    },
    it_domestic: {
      title: '家政人员',
      allowed: '为保洁员、保姆或护理人员缴纳的雇主部分 INPS 供款',
      not_allowed: '他们的薪水',
    },
    it_church: {
      title: '教会',
      allowed: '向认可教会的神职人员基金捐款',
      not_allowed: '现金募捐',
    },
    pt_specific: {
      title: '专项扣除',
      allowed: '所有受薪人士或养老金领取者均适用，实际供款更高时按供款额扣除',
    },
    pt_subsistence: {
      title: '最低生活保障额',
      allowed: '收入接近最低工资的人',
    },
    pt_jovem: {
      title: 'IRS Jovem',
      allowed: '按你所处的申报年次减免部分工作收入',
    },
    pt_children: {
      title: '子女',
      allowed: '每名 25 岁或以下的子女，年幼子女额度更高',
    },
    pt_parents: {
      title: '同住的父母',
      allowed: '与你同住且领取最低养老金的父母及祖父母',
    },
    pt_disability: {
      title: '残障',
      allowed: '本人或家人的残障程度达到 60% 或以上',
    },
    pt_general: {
      title: '日常开销',
      allowed: '超市购物、电费、水费、电话费、燃油费和服装费，发票上须有你的 NIF',
      not_allowed: '没有你的 NIF 的发票\n经营采购',
    },
    pt_health: {
      title: '医疗',
      allowed: '诊疗费、牙科费用、药房购药及医疗保险费',
      not_allowed: '保险公司已赔付的部分\n适用 23% 增值税且无处方的物品',
    },
    pt_education: {
      title: '教育',
      allowed: '托儿所、学校和大学学费、课本费及学校餐费',
      not_allowed: '文具及电脑',
    },
    pt_student_rent: {
      title: '学生租金',
      allowed: '25 岁或以下、离家超过 50 公里且签有学生租约的学生',
      not_allowed: '同时作为自住住房租金申报的费用',
    },
    pt_rent: {
      title: '租金',
      allowed: '自住住房的已登记租约',
      not_allowed: '第二套住房\n补贴支付的部分\n如同时有房贷利息：两者只计较大的一项',
    },
    pt_loan: {
      title: '房贷利息',
      allowed: '2011 年底或之前签约的自住住房贷款',
      not_allowed: '偿还的贷款本金\n之后签约的贷款',
    },
    pt_invoice_vat: {
      title: '发票上的增值税',
      allowed: 'e-Fatura 显示的餐厅、汽车维修店、理发店、健身房、兽医及交通通票的增值税额',
      not_allowed: '商品或服务本身的价格\n没有你的 NIF 的发票',
    },
    pt_ppr: {
      title: '退休储蓄（PPR）',
      allowed: '本人向 PPR 缴纳的款项',
      not_allowed: '退休后的供款',
    },
    pt_care_home: {
      title: '护理院',
      allowed: '本人或收入微薄的家人使用护理院、日间照护中心或居家照护服务的费用',
      not_allowed: '医疗账单，应计入医疗费',
    },
    pt_alimony: {
      title: '子女抚养费与配偶赡养费',
      allowed: '法院或经批准的协议规定的付款',
      not_allowed: '同时由你申报子女减免的子女',
    },
    pt_domestic: {
      title: '家政人员',
      allowed: '向社会保障部门申报的薪水',
      not_allowed: '未申报的薪水',
    },
    pt_donations: {
      title: '捐款',
      allowed: '捐给社会和文化机构的钱',
      not_allowed: '实物\n法律未列明的机构',
    },
    pt_disability_education: {
      title: '残障人士教育',
      allowed: '残障程度达 60% 或以上的本人或子女的教育和康复费用',
      not_allowed: '补助金支付的部分',
    },
    pt_union: {
      title: '工会会费',
      allowed: '加入工会所缴的会费',
      not_allowed: '专业公会会费',
    },
    pt_order: {
      title: '专业公会',
      allowed: '执业必须缴纳且能提高定额扣除额的会费',
      not_allowed: '自愿加入的协会',
    },
    pt_self_social: {
      title: '经营社保供款',
      allowed: '本人供款超过营业收入十分之一的部分',
      not_allowed: '从薪水扣缴的供款',
    },
    id_free: {
      title: '免税额（PTKP）',
      allowed: '你本人、配偶及最多三名受供养人',
    },
    id_job: {
      title: '工作开销',
      allowed: '所有固定雇员（biaya jabatan）',
    },
    id_pension: {
      title: 'JHT 与 JP',
      allowed: 'BPA1 上两项 BPJS Ketenagakerjaan 供款中本人缴纳的部分',
      not_allowed: 'BPJS Kesehatan\n雇主缴纳的份额',
    },
    id_own_pension: {
      title: '自行缴纳的养老金',
      allowed: '按薪水向持牌养老基金（DPLK）缴纳的款项',
      not_allowed: '人寿保险\nBPA1 已列明的款项',
    },
    id_zakat: {
      title: '天课',
      allowed: '通过 BAZNAS 或指定 LAZ 缴付的收入或财产天课，须有收据\n以教规要求的金额为限',
      not_allowed: 'Infak 和 sedekah\n直接给个人或已列入 BPA1 的天课',
    },
    id_religious: {
      title: '强制性宗教捐款',
      allowed: 'DJP 名单上的基督新教、天主教、佛教、印度教或孔教机构',
      not_allowed: '自愿捐款\n名单以外的机构',
    },
    ph_pera: {
      title: 'PERA',
      allowed: '今年使用的 PERA 证明（Form 2337）所列存款',
      not_allowed: 'Pag-IBIG MP2\n普通基金及保险',
    },
    ph_bonus: {
      title: '第 13 个月薪水与奖金',
      allowed: '免税限额内的第 13 个月薪水、奖金及其他福利',
      not_allowed: '平时的薪水',
    },
    ph_contributions: {
      title: 'SSS、PhilHealth 与 Pag-IBIG',
      allowed: '本人强制供款，政府雇员则为 GSIS 供款',
      not_allowed: 'MP2 及其他自愿储蓄\n雇主缴纳的份额',
    },
    ph_union: {
      title: '工会会费',
      allowed: '从薪水扣缴的会费',
      not_allowed: '专业团体会费',
    },
    ph_small_benefits: {
      title: '小额福利',
      allowed: 'BIR 限额内的大米、制服、医疗等小额福利（de minimis）',
      not_allowed: '超过限额的部分',
    },
    ph_donations: {
      title: '捐款',
      allowed: '企业向认可慈善机构、教会及学校的捐款',
      not_allowed: '向个人捐款\n未获认可的团体',
    },
    ph_standard: {
      title: '标准扣除额',
      allowed: '按销售额的固定比例扣除，无需收据',
    },
    ph_flat_free: {
      title: '免税销售额',
      allowed: '适用 8% 税率且无薪水的人',
    },
    pl_costs: {
      title: '雇员开销',
      allowed: '所有受雇人士\n住在工作地以外市镇的人可多扣除',
    },
    pl_free_pay: {
      title: '免税薪水',
      allowed: '年度限额内的受雇薪水或委托合同报酬\n生意收入也适用，但未满 26 岁的情况除外',
    },
    pl_child_relief: {
      title: '子女减免',
      allowed: '每名子女均适用，第三名起额度更高\n未用完的部分可领回，最多为你的供款额',
    },
    pl_social: {
      title: '社保供款',
      allowed: 'PIT-11 上本人缴纳的份额',
      not_allowed: '雇主缴纳的份额\n9% 的医疗保险费',
    },
    pl_own_social: {
      title: '经营社保供款',
      allowed: '为自己缴纳的 ZUS 供款',
      not_allowed: '为员工缴纳的供款，应计入经营开销',
    },
    pl_own_health: {
      title: '医疗保险费',
      allowed: '本人 ZUS 供款中的医疗保险部分',
      not_allowed: '私人医疗保险',
    },
    pl_author: {
      title: '创作费用',
      allowed: 'PIT-11 所列创作工作的 50% 费用扣除额\n与免税薪水共用一个上限',
      not_allowed: '未转让著作权的工作',
    },
    pl_tickets: {
      title: '交通通票',
      allowed: '费用超过定额扣除额的实名通勤公交、火车或市内交通通票',
      not_allowed: '燃油费和单程票',
    },
    pl_union: {
      title: '工会会费',
      allowed: '直接缴纳或从薪水扣缴的工会会费',
      not_allowed: '其他团体会费',
    },
    pl_ikze: {
      title: 'IKZE',
      allowed: '本人向 IKZE 养老金账户缴纳的款项',
      not_allowed: 'IKE 和 PPK',
    },
    pl_internet: {
      title: '网络费',
      allowed: '账单上的家庭或移动网络费\n连续两年，一生仅可享受一次',
      not_allowed: '路由器和安装费',
    },
    pl_thermo: {
      title: '住房节能工程',
      allowed: '自有住房的保温工程、窗户、热泵或太阳能板\n每人累计最高 53,000 zł，并非每年都有',
      not_allowed: '燃气锅炉及空调\n补贴支付的部分',
    },
    pl_rehab: {
      title: '残障相关开销',
      allowed: '治疗、住院康复及医疗器械费用\n用车、向导、辅助犬和失禁用品：每项最高 2,280 zł',
      not_allowed: '家电\n已报销的费用',
    },
    pl_medicines: {
      title: '残障人士药费',
      allowed: '专科医生建议使用的药品：填入每月超过 100 zł 的部分',
      not_allowed: '未经专科医生建议使用的药品',
    },
    pl_mortgage: {
      title: '旧房贷利息',
      allowed: '2002 至 2006 年办理的贷款',
      not_allowed: '2007 年起办理的贷款\n偿还的贷款本金\n贷款中超过住房完工年份限额的部分',
    },
    pl_donations: {
      title: '捐款',
      allowed: '转账捐给慈善机构及教区\n献血：每升 130 zł，2027 年起为 260 zł',
      not_allowed: '现金捐款和向个人捐赠',
    },
    pl_church_care: {
      title: '教会慈善服务',
      allowed: '用于教会照护服务的捐款，须有用途报告',
      not_allowed: '用于宗教礼拜的捐款',
    },
    se_capital: {
      title: '利息、股息与收益',
      allowed: '银行利息、股息和出售资产的收益',
      not_allowed: 'ISK 账户仅计入年度核定收入',
    },
    se_basic: {
      title: '基本免税额',
      allowed: '所有有收入的人\n长者额度更高',
    },
    se_job: {
      title: '就业税额抵免',
      allowed: '工作所得的薪水或利润',
    },
    se_pension_fee: {
      title: '养老金缴费抵免',
      allowed: '你缴纳的全部养老金费用',
    },
    se_earned: {
      title: '劳动所得税额抵免',
      allowed: '收入超过年度小额门槛的部分',
    },
    se_region: {
      title: '地区减免',
      allowed: '北部和内陆市镇',
    },
    se_travel: {
      title: '通勤',
      allowed: '交通通票，或每天能节省两小时的私家车通勤',
      not_allowed: '居家办公的日子\n停车费',
    },
    se_work_costs: {
      title: '其他工作开销',
      allowed: '工作所需的工具、防护服和执照',
      not_allowed: '普通服装、书桌或电话\n雇主提供的物品',
    },
    se_away: {
      title: '异地工作',
      allowed: '在离家超过 50 公里的工作地点支付的租金，以及第一个月的餐费\n每周一次回家的交通费',
      not_allowed: '家人探访的费用',
    },
    se_business_trips: {
      title: '公务出差',
      allowed: '使用私家车的费用及在外过夜的天数',
      not_allowed: '雇主支付的差旅费',
    },
    se_pension: {
      title: '养老储蓄',
      allowed: '本人的养老保单或 IPS 账户',
      not_allowed: '存入 ISK 的储蓄\n雇主已为你缴养老金时，超过经营利润一定比例的部分',
    },
    se_support: {
      title: '前配偶赡养费',
      allowed: '按协议或法院裁定定期支付的赡养费',
      not_allowed: '子女抚养费',
    },
    se_interest: {
      title: '贷款利息',
      allowed: '住房抵押贷款、有担保的车贷或以上市股票作抵押的贷款',
      not_allowed: '无担保贷款\n助学贷款',
    },
    se_unemployment: {
      title: '失业保险基金',
      allowed: '向 a-kassa 缴纳的费用',
      not_allowed: '工会会费及收入保险费',
    },
    se_gifts: {
      title: '捐款',
      allowed: '向 Skatteverket 认可的慈善机构捐款，每次至少 200 kr，全年至少 2,000 kr',
      not_allowed: '实物\n未获认可的机构',
    },
    se_rut: {
      title: '家政服务（RUT）',
      allowed: '保洁、园艺、搬家和托儿的人工费',
      not_allowed: '材料费和交通费\n现金付款',
    },
    se_rot: {
      title: '住房修缮（ROT）',
      allowed: '修缮和扩建自有住房的人工费',
      not_allowed: '材料费\n租住的住房',
    },
    se_solar: {
      title: '太阳能板',
      allowed: '为自有住房安装太阳能板的人工费和材料费',
      not_allowed: '新配电箱',
    },
    se_charger: {
      title: '电池与充电桩',
      allowed: '安装太阳能板配套电池或汽车充电桩的人工费和材料费',
      not_allowed: '未配套太阳能板的电池',
    },
    no_savings: {
      title: '利息收入',
      allowed: '报税表预填的银行存款利息',
      not_allowed: '你支付的利息',
    },
    no_dividends: {
      title: '股息与股票收益',
      allowed: '股息和收益，减去亏损和无风险收益扣除额（skjermingsfradrag）',
      not_allowed: '股票储蓄账户中尚未取出的资金',
    },
    no_allowance: {
      title: '个人免税额',
      allowed: '所有居住在挪威的人',
    },
    no_flat: {
      title: '最低扣除额',
      allowed: '按薪水或养老金的一定比例扣除，代替实际工作开销',
    },
    no_north: {
      title: '北部地区扣除',
      allowed: '芬马克及北特罗姆斯，另享较低税率',
    },
    no_young: {
      title: '青年就业扣除',
      allowed: '被抽中参加试点的年轻人，收入越高减得越少',
    },
    no_pension: {
      title: '养老金税额抵免',
      allowed: '领取国家养老金的人，抵免额随养老金增加而减少',
    },
    no_interest: {
      title: '贷款利息',
      allowed: '房贷、助学贷款、车贷、消费贷款及你分担的住房合作社贷款的利息',
      not_allowed: '偿还的贷款本金\n催收费',
    },
    no_childcare: {
      title: '托儿费',
      allowed: '幼儿园、课后托管或保姆费用',
      not_allowed: '餐费\n体育营及假期营费用',
    },
    no_ips: {
      title: '养老储蓄（IPS）',
      allowed: '最迟于 12 月 31 日存入本人 IPS 账户的款项',
      not_allowed: '普通基金及股票账户',
    },
    no_donations: {
      title: '捐款',
      allowed: '向认可机构捐款，年内向同一家机构捐款至少 500 kr',
      not_allowed: '实物\n机构未申报的捐款',
    },
    no_work_costs: {
      title: '实际工作开销',
      allowed: '工具、工作服、居家办公或因工作搬迁的开销，合计须超过最低扣除额',
      not_allowed: '攻读新学位\n另有专栏的通勤费',
    },
    no_union: {
      title: '工会会费',
      allowed: '向签有集体协议的工会缴纳的会费',
      not_allowed: '为第二个工会另计一份额度',
    },
    no_travel: {
      title: '通勤与回家探亲',
      allowed:
        '按最短路线计算，交通方式不限\n开车每天可节省两小时时，全年超过 3,300 kr 的通行费及渡轮费',
      not_allowed: '停车费\n单程不足 2.5 公里',
    },
    no_lodging: {
      title: '因工作在外居住',
      allowed: '因工作在外过夜期间的租金和电费\n餐费，仅限住处无法做饭的情况',
      not_allowed: '雇主承担的部分\n同一地点超过 24 个月的部分',
    },
    no_work_pension: {
      title: '单位养老金',
      allowed: '从薪水中扣缴的本人供款',
      not_allowed: '雇主供款',
    },
    no_bsu: {
      title: '住房储蓄（BSU）',
      allowed: '最迟于 12 月 31 日存入的款项，至年满 33 岁当年为止，累计最高 300,000 kr',
      not_allowed: '名下有住房的年份\n账户产生的利息',
    },
    dk_savings: {
      title: '利息收入',
      allowed: '银行利息及你借钱给他人收取的利息',
      not_allowed: '另有专栏的股息',
    },
    dk_dividends: {
      title: '股息与股票收益',
      allowed: '股息及股票交易收益',
      not_allowed: '单独计税的 aktiesparekonto 账户',
    },
    dk_personal: {
      title: '个人免税额',
      allowed: '人人适用，未用完的额度转给配偶\n配偶没用完的部分这里不计入',
    },
    dk_employment: {
      title: '受雇所得扣除',
      allowed: '所有在职人士，按薪水和养老金计算',
    },
    dk_job: {
      title: '工作扣除',
      allowed: '工作收入超过年度规定金额的人',
    },
    dk_single_parent: {
      title: '单亲家长扣除',
      allowed: '有工作的单亲家长',
    },
    dk_senior: {
      title: '长者扣除',
      allowed: '达到退休年龄前几年仍在工作的人',
    },
    dk_pension_extra: {
      title: '养老金额外扣除',
      allowed: '本人和单位养老金供款的一定比例',
    },
    dk_commute_extra: {
      title: '额外通勤扣除',
      allowed: '低收入者可在通勤扣除之外额外扣除',
    },
    dk_interest_relief: {
      title: '利息减免',
      allowed: '你支付的净利息，设有年度上限',
    },
    dk_green: {
      title: '绿色支票',
      allowed: '收入较低家庭的子女（最多两名）及低收入养老金领取者',
    },
    dk_pension: {
      title: '私人养老金（ratepension）',
      allowed: '本人向 ratepension 缴纳的款项',
      not_allowed: 'Aldersopsparing\n工资中已缴入的部分：那里的 ratepension 占用同一上限',
    },
    dk_interest: {
      title: '贷款利息',
      allowed: '房贷、银行贷款、信用卡贷款及助学贷款的利息',
      not_allowed: '偿还的贷款本金\n欠税利息',
    },
    dk_commuting: {
      title: '通勤',
      allowed:
        '每个上班日往返超过 24 公里的部分，交通方式不限\n每天超过 120 公里时，填入一半的公里数\n住在偏远市镇时，全部公里数都计入，每公里 3.51 kr（2027 年起为 2.70 kr）',
      not_allowed: '居家办公或病假的日子\n公司配车',
    },
    dk_union: {
      title: '工会会费',
      allowed: '工会申报的常规会费',
      not_allowed: '用于 a-kasse 的部分',
    },
    dk_akasse: {
      title: '失业保险',
      allowed: 'A-kasse、efterløn 和 fleksydelse',
      not_allowed: '工会会费',
    },
    dk_services: {
      title: '家政服务',
      allowed: '以电子方式支付的保洁、上门托儿或园艺人工费',
      not_allowed: '材料费\n现金付款',
    },
    dk_renovation: {
      title: '绿色改造',
      allowed: '已登记增值税的企业承接的保温、窗户或热泵工程人工费',
      not_allowed: '材料费和新建工程\n获政府补贴的工程',
    },
    dk_exercise: {
      title: '健身与音乐课程',
      allowed: '年满 30 岁者的商业健身房、瑜伽或音乐课程费用',
      not_allowed: '体育俱乐部\n获补贴的夜校课程',
    },
    dk_work_costs: {
      title: '其他工作开销',
      allowed: '维持职业技能的课程及专业书籍',
      not_allowed: '普通衣物和食品\n进修',
    },
    dk_travel: {
      title: '公务差旅与两地居住',
      allowed: '在临时工作地点停留至少 24 小时的食宿费',
      not_allowed: '当天往返的行程\n雇主承担的部分',
    },
    dk_child_support: {
      title: '子女抚养费',
      allowed: '按书面协议支付且超过每月规定金额的部分',
      not_allowed: '登记住址与你相同的子女',
    },
    dk_spouse_support: {
      title: '前配偶赡养费',
      allowed: '分居或离婚后支付的款项',
      not_allowed: '同住期间支付的款项',
    },
    dk_charity: {
      title: '捐款',
      allowed: '有你的 CPR 号码的认可慈善机构和宗教团体',
      not_allowed: '会费\n购物',
    },
    tr_contributions: {
      title: '社会保险',
      allowed: '所有受薪人士，设有年度上限',
    },
    tr_minimum_wage: {
      title: '最低工资免税',
      allowed: '所有受薪人士均可免除最低工资对应的税款',
    },
    tr_disability: {
      title: '残障减免',
      allowed: '按你或受你供养者的残障等级计算\n也适用于自由执业的专业人士，采用完整账簿的商户除外',
    },
    tr_rent_free: {
      title: '免税租金',
      allowed: '出租住房的租金，所有房屋合计每年一个额度：未超过额度时无需申报\n商店或办公室不适用',
    },
    tr_rent_costs: {
      title: '租金定额费用扣除',
      allowed: '按租金的固定比例扣除，无需收据',
    },
    tr_insurance: {
      title: '医疗与人身保险',
      allowed: '本人、配偶及子女的医疗、意外、身故或残障保障',
      not_allowed: '私人养老金（BES）\n下一年度的保障',
    },
    tr_life: {
      title: '储蓄型人寿保险',
      allowed: '本人、配偶及子女的保费',
      not_allowed: '私人养老金（BES）',
    },
    tr_union: {
      title: '工会会费',
      allowed: '薪资单或工会收据上的会费',
      not_allowed: '其他协会会费',
    },
    tr_education: {
      title: '教育',
      allowed:
        '有发票的私立学校、托儿所、课程、书籍及校车费用\n本人、配偶及未满 18 岁的子女（在读则为未满 25 岁）',
      not_allowed: '公立大学及基金会大学的学费\n境外学校',
    },
    tr_health: {
      title: '医疗',
      allowed:
        '有发票的诊疗、检查、手术、药品、眼镜及隐形眼镜费用\n本人、配偶及未满 18 岁的子女（在读则为未满 25 岁）',
      not_allowed: '境外治疗',
    },
    tr_donations: {
      title: '捐款',
      allowed: '公共机构、公益协会和免税基金会',
      not_allowed: '其他协会\n向个人捐款',
    },
    tr_donations_full: {
      title: '不设上限的捐款',
      allowed: '向 Kızılay、Yeşilay 或 Darülaceze 的现金捐款\n公立学校、公立医院及 AFAD 募捐活动',
      not_allowed: '私立学校和诊所\n私人募捐活动',
    },
    tr_bagkur: {
      title: 'Bağ-Kur',
      allowed: '年内为自己缴纳的保费',
      not_allowed: '尚未缴清的保费',
    },
    tr_export: {
      title: '为境外客户提供服务',
      allowed: '为境外客户提供软件、设计、工程或数据服务所得且按时汇入土耳其的利润',
      not_allowed: '在土耳其境内使用的服务',
    },
    ua_rent: {
      title: '已收租金',
      allowed: '住房或其他建筑的租金，按 5% 计税',
      not_allowed: '土地按 18% 计税：请填在其他收入中\n公司或个体经营者支付的租金，对方已代扣税款',
    },
    ua_rent_before: {
      title: '2026 年 10 月 23 日前的租金',
      allowed: '旧税率适用期间收到的房产租金',
      not_allowed: '该日或之后收到的租金',
    },
    ua_benefit: {
      title: '社会税收优惠（ПСП）',
      allowed: '收入证明上雇主每月未扣税的金额',
      not_allowed: '同时有两位雇主',
    },
    ua_education: {
      title: '教育',
      allowed:
        '乌克兰的幼儿园、学校、音乐或体育学校、职业学校或大学的学费\n你、配偶、父母、子女或由你监护的孩子的都可以',
      not_allowed: '境外学校\n宿舍费',
    },
    ua_mortgage: {
      title: '房贷利息',
      allowed: '主要住所的贷款利息，面积超过 100 平方米时仅计入 100 平方米对应的部分',
      not_allowed: '偿还的贷款本金\n第二套住房\n第十年之后的利息',
    },
    ua_life: {
      title: '人寿保险与养老金',
      allowed: '本人保险期至少五年的寿险、养老基金或养老储蓄存款',
      not_allowed: '医疗、汽车或旅行保险\n没有保障的月份：上限按月计算',
    },
    ua_life_family: {
      title: '家人的人寿保险与养老金',
      allowed: '为配偶、父母或子女缴付的寿险保费及养老金',
      not_allowed: '医疗险、车险或旅行险\n没有投保的月份：上限按月计算',
    },
    ua_rent_home: {
      title: '租金',
      allowed: '按正式合同租住的住房',
      not_allowed: '政府已向你发放住房补助的情况',
    },
    ua_housing: {
      title: '保障性住房',
      allowed: '通过政府保障性住房计划购买住房的费用',
      not_allowed: 'єОселя 仅计入利息\n普通购房',
    },
    ua_fertility: {
      title: '生育治疗',
      allowed: '辅助生殖，收据须为你本人名下',
      not_allowed: '药费及其他治疗费',
    },
    ua_adoption: {
      title: '收养',
      allowed: '办理收养的政府服务费及规费',
      not_allowed: '其他费用',
    },
    ua_vehicle: {
      title: '车辆改装',
      allowed: '将自用汽车改为使用燃气或生物燃料的费用',
      not_allowed: '改装为电动汽车\n购车或修车',
    },
    ua_donations: {
      title: '捐款',
      allowed: '向非营利组织名册内的机构捐赠款项或物品',
      not_allowed: '志愿者的个人银行卡\nUNITED24 和国家银行账户',
    },
    br_flat: {
      title: '统一比例扣除',
      allowed: '人人可选，用于替代其他所有扣除项目',
    },
    br_dependants: {
      title: '受供养人',
      allowed: '采用完整申报方式时，每名受你供养的人均可计入',
    },
    br_senior: {
      title: '年满 65 岁的养老金减免',
      allowed: '从年满 65 岁当月起，每笔养老金的一部分可免税',
    },
    br_reduction: {
      title: '低收入减免',
      allowed: '低收入者可减税，收入低于年度限额时全额免税',
    },
    br_inss: {
      title: 'INSS',
      allowed: '从薪水扣缴或自行缴纳的社保费',
      not_allowed: '第 13 个月薪水所缴的 INSS\n家政人员的 INSS',
    },
    br_health: {
      title: '医疗',
      allowed: '你本人和受抚养人的医生、牙医、心理医生、医院、检查和医疗计划费用',
      not_allowed: '未列入医院账单的药品和疫苗\n保险计划已赔付的部分',
    },
    br_education: {
      title: '教育',
      allowed: '你本人和受抚养人的学校、大学、技术和研究生学费',
      not_allowed: '语言、音乐和体育课程\n书籍、制服和应试课程',
    },
    br_pension: {
      title: '私人养老金（PGBL）',
      allowed:
        '向 PGBL 缴纳的款项或单位计划中的本人供款\n须同时向 INSS 或公务员计划供款，或领取相应养老金',
      not_allowed: 'VGBL\n雇主缴纳的份额',
    },
    br_alimony: {
      title: '扶养费',
      allowed: '法院裁定或公证文书规定的金额',
      not_allowed: '自愿支付的款项\n同时由你申报为受供养人的子女',
    },
    br_funds: {
      title: '儿童与老人基金及文化项目',
      allowed: '官方儿童及老人基金\n获批的文化及回收利用项目',
      not_allowed: '直接捐给慈善机构的款项\n政党\n按第 26 条仅可部分计入的 Rouanet 项目',
    },
    br_sport: {
      title: '体育项目',
      allowed: '体育部批准的项目',
      not_allowed: '俱乐部会费',
    },
    mx_exempt: {
      title: '免税薪酬',
      allowed: '圣诞奖金、休假津贴、利润分成及加班费中的免税部分',
      not_allowed: '平时的薪水',
    },
    mx_blind: {
      title: '租金固定扣除 35%',
      allowed: '未申报实际开销的出租人',
    },
    mx_dividends: {
      title: '股息',
      allowed: '墨西哥公司的股息\n另行预扣的 10% 为最终税款，请勿计入',
      not_allowed: '单独计税的上市股票收益',
    },
    mx_predial: {
      title: '房产税',
      allowed: '出租房产的 predial',
      not_allowed: '其他开销已包含在 35% 的定额扣除中',
    },
    mx_medical: {
      title: '医疗费',
      allowed:
        '诊疗、牙科、心理咨询、营养咨询、医院及检查费用，须有 CFDI\n本人、配偶、父母、子女或孙子女的费用',
      not_allowed: '药房购买的药品\n保险公司支付的部分',
    },
    mx_glasses: {
      title: '眼镜',
      allowed: '凭处方配制的眼镜，CFDI 上须注明镜片详情',
      not_allowed: '太阳镜',
    },
    mx_insurance: {
      title: '医疗保险',
      allowed: '本人、配偶、父母、子女或孙子女的医疗保险费',
      not_allowed: '人寿保险和汽车保险',
    },
    mx_mortgage: {
      title: '房贷利息',
      allowed: '贷款机构年度结单上的实际利息',
      not_allowed: '偿还的本金及名义利息\n出租住房\n贷款超过 750,000 UDIS（约 $650 万）的部分',
    },
    mx_bus: {
      title: '校车',
      allowed: '子女或孙子女的学校要求每名学生缴纳的校车费',
      not_allowed: '自选交通服务和汽油费',
    },
    mx_funeral: {
      title: '丧葬费',
      allowed: '配偶、父母、祖父母、子女或孙子女的丧葬费',
      not_allowed: '预付的殡葬服务计划',
    },
    mx_donations: {
      title: '捐款',
      allowed:
        'SAT 名单上的机构（donatarias autorizadas）\n上限取决于去年的收入，这里用今年的收入估算',
      not_allowed: '向个人捐款',
    },
    mx_tuition: {
      title: '私立学校',
      allowed:
        '有 RVOE 的学校从 preescolar 到 bachillerato 的月学费\n年内升入更高阶段的子女，适用较高的上限',
      not_allowed: '注册费、书费和校服费\n大学',
    },
    mx_retirement: {
      title: '退休储蓄',
      allowed: 'Afore 中的长期自愿储蓄或个人退休计划供款',
      not_allowed: '雇主供款\n未满 65 岁即可提取的储蓄',
    },
    mx_savings: {
      title: '特别储蓄账户',
      allowed: '第 185 条规定的账户、保险或基金',
      not_allowed: '普通储蓄',
    },
    mx_disability: {
      title: '残障相关开销',
      allowed: '治疗、护理及辅助器具费用，须有残障程度达 50% 或以上的证明',
      not_allowed: '未注明残障情况的发票',
    },
    in_standard: {
      title: '标准扣除额',
      allowed: '所有领取薪水或养老金的人',
    },
    in_repairs: {
      title: '租金的 30%',
      allowed: '所有出租住宅的人均可扣除，用于维修及保险',
    },
    in_disability: {
      title: '残障',
      allowed: '持有残障证明的本人',
    },
    in_dependant_care: {
      title: '照顾残障亲属',
      allowed: '你支付的治疗、护理、训练和康复费用\n为该亲属投保的认可保险计划',
      not_allowed: '没有残障证明或自行申报的亲属',
    },
    in_first_home_loan: {
      title: '首套住房额外利息',
      allowed:
        '2019 年 4 月至 2022 年 3 月批准的贷款，利息超过住房贷款上限的部分\n首套住房，印花税估值不超过 ₹450 万',
      not_allowed: '之后批准的贷款',
    },
    in_vehicle_loan: {
      title: '电动车贷款',
      allowed: '2019 年 4 月至 2023 年 3 月批准的贷款的利息',
      not_allowed: '偿还的贷款本金\n之后批准的贷款',
    },
    in_rebate: {
      title: '税务回扣',
      allowed: '低收入者的收入低于年度限额时无需缴税，新税制的限额更高',
    },
    in_savings: {
      title: '储蓄与保险（80C）',
      allowed: 'EPF、PPF、ELSS、NSC、Sukanya 及五年期节税存款\n人寿保险、两名子女的学费及房贷本金',
      not_allowed: '雇主缴纳的 EPF 份额\n为父母购买的人寿保险',
    },
    in_rent: {
      title: '租金',
      allowed: '你租住的住房，须有租金收据\n向拥有该住房的父母支付的租金',
      not_allowed:
        '你拥有的住房，或配偶、子女在你居住地拥有的住房\n租金超过 ₹10 万但缺少房东的 PAN',
    },
    in_health: {
      title: '医疗保险',
      allowed:
        '以非现金方式为本人、配偶及子女支付的保费\n体检费，最高 ₹5,000\n无保险的 60 岁及以上人士的医疗费',
      not_allowed: '雇主支付的保险费\n配偶的父母、你自己的兄弟姐妹',
    },
    in_health_parents: {
      title: '父母医疗保险',
      allowed: '以非现金方式为父母支付的保费\n无保险的 60 岁及以上父母的医疗费',
      not_allowed: '配偶的父母',
    },
    in_home_loan: {
      title: '住房贷款利息',
      allowed: '自住住房竣工后的贷款利息',
      not_allowed:
        '偿还的贷款本金，应计入储蓄（80C）\n维修贷款或借款超过五年后才竣工的住房贷款，利息超过 ₹30,000 的部分',
    },
    in_municipal_tax: {
      title: '市政税',
      allowed: '年内为出租住房缴纳的房产税',
      not_allowed: '业主协会收费及维修费已包含在 30% 的扣除额中',
    },
    in_let_interest: {
      title: '出租住房贷款利息',
      allowed: '出租住房的贷款利息',
      not_allowed: '偿还的贷款本金',
    },
    in_nps: {
      title: '额外 NPS 供款',
      allowed: '本人在 80C 额度之外存入 NPS 的款项',
      not_allowed: '已计入 80C 的款项\n雇主缴纳的份额',
    },
    in_nps_employer: {
      title: '雇主 NPS 供款',
      allowed: '雇主存入你 NPS 账户的款项，两种税制均适用',
      not_allowed: '本人存入的款项',
    },
    in_education_loan: {
      title: '助学贷款利息',
      allowed: '为 12 年级以后升学所借银行贷款的利息\n最多八年',
      not_allowed: '偿还的贷款本金\n向家人借款',
    },
    in_deposit_interest: {
      title: '存款利息',
      allowed: '已计入其他收入的储蓄账户利息\n年满 60 岁后包括所有存款利息',
      not_allowed: '未满 60 岁时的定期存款\n债券',
    },
    in_illness: {
      title: '重大疾病',
      allowed: '癌症、肾衰竭及其他指定疾病，须有专科医生处方\n本人或受供养人，包括父母',
      not_allowed: '普通疾病\n保险支付的部分',
    },
    in_donations: {
      title: '捐款',
      allowed: '通过银行捐给认可慈善机构的款项，须有 Form 114',
      not_allowed: '超过 ₹2,000 的现金捐款\n物品和食品',
    },
    in_donations_full: {
      title: '向国家基金捐款',
      allowed: 'PM CARES、总理及各邦首席部长救济基金',
      not_allowed: '超过 ₹2,000 的现金捐款',
    },
    in_professional_tax: {
      title: '职业税',
      allowed: '从薪水扣缴的邦税',
      not_allowed: '所得税和 EPF',
    },
    in_child_allowance: {
      title: '子女津贴',
      allowed: '雇主为两名子女发放的津贴，每人每月上学津贴最高 ₹3,000，住宿津贴最高 ₹9,000',
      not_allowed: '没有津贴的学费',
    },
    cn_basic: {
      title: '基本减除费用',
      allowed: '所有人均按全年计算',
    },
    cn_children: {
      title: '3 岁以下婴幼儿照护及子女教育',
      allowed: '每名子女从出生到全日制教育结束，按月扣除',
    },
    cn_elders: {
      title: '赡养老人（父母年满 60 周岁）',
      allowed: '赡养父母共用一个扣除额度，与兄弟姐妹分摊',
    },
    cn_rent: {
      title: '住房租金',
      allowed: '按城市定额扣除，与实际租金无关',
    },
    cn_loan: {
      title: '首套住房贷款利息',
      allowed: '按月定额扣除，与实际支付的利息无关',
    },
    cn_study: {
      title: '继续教育',
      allowed:
        '在中国境内接受学历（学位）继续教育，按月扣除\n取得国家职业资格目录内的职业资格证书，一次性扣除',
    },
    cn_bonus: {
      title: '全年一次性奖金',
      allowed: '单独计税更省税时，全年一次性奖金不并入当年综合所得',
      not_allowed: '月度奖和季度奖，应计入工资、薪金所得',
    },
    cn_contributions: {
      title: '专项扣除：三险一金',
      allowed:
        '个人缴纳的基本养老保险费、基本医疗保险费、失业保险费和住房公积金\n各地缴费比例不同，请填写工资条上的金额',
      not_allowed: '单位缴纳的部分',
    },
    cn_pension: {
      title: '个人养老金',
      allowed: '本年度向个人养老金资金账户缴纳的金额',
      not_allowed: '其他养老金融产品',
    },
    cn_illness: {
      title: '大病医疗',
      allowed:
        '与基本医保相关的医药费用支出中，扣除医保报销后个人负担的医保目录范围内自付部分\n本人、配偶或未满 18 周岁的子女，分别计算',
      not_allowed: '医保目录范围外的费用\n父母的医药费用',
    },
    cn_health_insurance: {
      title: '商业健康保险',
      allowed: '保单上注明税优识别码的商业健康保险',
      not_allowed: '其他健康保险',
    },
    cn_annuity: {
      title: '年金',
      allowed: '个人缴纳的企业年金或职业年金，缴费工资基数最高按所在城市职工平均工资的 3 倍计算',
      not_allowed: '单位缴纳的部分',
    },
    cn_donations: {
      title: '公益慈善事业捐赠',
      allowed: '通过具有公益性捐赠税前扣除资格的公益性社会组织或国家机关捐赠，须有捐赠票据',
      not_allowed: '直接向个人捐赠',
    },
    nz_earner: {
      title: '独立收入者税额抵免',
      allowed: '收入中等，且未享受家庭税额抵免、未领取福利金的人',
    },
    nz_donations: {
      title: '捐款',
      allowed: '向学校、幼儿园、教会及认可慈善机构捐款，每笔至少 $5\n即使无需缴税也能领到',
      not_allowed: '学费、课程费、奖券及实物\n从薪水中扣缴的捐款',
    },
    nz_family_boost: {
      title: 'FamilyBoost',
      allowed: '持牌幼儿教育中心的费用，按季度申报',
      not_allowed: 'Childcare Subsidy 支付的费用\n向中心捐款',
    },
    nz_income_protection: {
      title: '收入保障保险',
      allowed: '赔款须缴税的保险',
      not_allowed: '人寿保险',
    },
    nz_tax_agent: {
      title: '税务代理',
      allowed: '代填报税表的费用\n你付给 Inland Revenue 的利息',
      not_allowed: '罚款',
    },
    nz_investment_costs: {
      title: '投资开销',
      allowed: '购股贷款利息\n利息或股息收入所付的佣金',
      not_allowed: '银行手续费及房贷利息',
    },
    nz_imputation: {
      title: '股息所附的税额抵免',
      allowed: '新西兰股息所附的抵免额，也须计入其他收入\n不会退还，用不完的转到下一年',
      not_allowed: '境外股息',
    },
    jp_disaster: {
      title: '灾后清理',
      allowed: '风暴、地震或雪灾后一年内清理瓦砾和修缮的费用',
      not_allowed: '保险支付的部分',
    },
    th_gpf: {
      title: '政府养老基金（GPF）',
      allowed: '你作为公务员缴纳的个人供款（กบข.）',
      not_allowed: '政府供款',
    },
    th_spouse_life: {
      title: '配偶人寿保险',
      allowed: '全年维持婚姻关系，为无收入配偶购买的保险期至少十年的保单',
      not_allowed: '有收入的配偶应自行申报',
    },
    de_spouse_work: {
      title: '配偶的工作开销',
      allowed: '同一份报税表上另一方的通勤、居家办公天数、设备及课程费用',
      not_allowed: '你本人的开销，另有专栏',
    },
    de_riester: {
      title: 'Riester 合同',
      allowed: '本人供款，不含政府补贴\n2027 年之前的合同：较新的合同限额不同，这里不计算',
      not_allowed: '未经认证的合同\n基础养老金（Rürup）',
    },
    pl_internet_last: {
      title: '网络费，第 2 年',
      allowed: '若首次申报的是 2026 年的网络费，可计入账单上的家庭或移动网络费',
      not_allowed: '首次申报，此项减免已结束\n路由器和安装费',
    },
    fr_spouse_costs: {
      title: '配偶的工作开销',
      allowed: '按官方标准计算的通勤费\n在外用餐、工作服及课程费',
      not_allowed: '无正当理由单程超过 40 公里的部分\n雇主已报销的部分',
    },
    mx_subsidy: {
      title: '就业补贴',
      allowed: '薪资单上列有低薪补贴的月份',
      not_allowed: '薪水较高的月份',
    },
    mx_business_income: {
      title: '生意收入',
      allowed: '有 CFDI 的服务报酬及销售收入',
      not_allowed: '须另行报税的 RESICO 收入',
    },
    ph_donations_full: {
      title: '全额扣除的捐款',
      allowed: '政府优先项目\n证明书上写明可全额扣除的认可非政府组织',
      not_allowed: '向认可慈善机构的其他捐款',
    },
    es_disabled_family: {
      title: '残障家人',
      allowed:
        '你工作或领取福利金期间，每名持有残障证明的子女或父母均可计入\n父母双方都申报的子女，各计一半\n即使无需缴税也能领到',
    },
    us_scholarship: {
      title: '学校奖学金捐款',
      allowed: '向所在州名单上的奖学金组织捐赠现金',
      not_allowed: '在未参与计划的州捐款\n已作为捐款申报的同一笔款项\n州税额抵免已返还的部分',
    },
    id_borne: {
      title: '政府承担的税款',
      allowed: '适用行业中月薪不超过 Rp1,000 万的雇员\n雇主会将这笔钱加到薪水中',
    },
    kr_insurance_disabled: {
      title: '残障人士专属保险',
      allowed: '为本人或受供养人购买的残障人士专属保单',
      not_allowed: '上方已计入的同一笔保费',
    },
    kr_religious: {
      title: '宗教捐款',
      allowed: '教会、寺庙和其他宗教团体',
      not_allowed: '没有收据的奉献款',
    },
    se_rental_income: {
      title: '租金',
      allowed: '出租自有住宅或度假屋，可免税的金额为 40,000 kr 加上租金的五分之一',
      not_allowed: '合作社公寓，改按月费扣除，不扣租金的五分之一',
    },
    ie_widowed_parent: {
      title: '丧偶家长税额抵免',
      allowed: '配偶去世后五年内，有子女同住的家长',
    },
    it_pay_bonus: {
      title: '低薪补贴',
      allowed: '工资中没有发放这些奖金的雇员\n即使无需缴税也会发放',
    },
    de_alimony: {
      title: '前配偶赡养费',
      allowed: '前配偶在 Anlage U 上同意的赡养费\n另加其基本医疗保险，这里不计入',
      not_allowed: '子女抚养费',
    },
    it_alimony: {
      title: '前配偶赡养费',
      allowed: '法院判定的定期付款',
      not_allowed: '子女抚养费\n一次性付款',
    },
    it_disabled_care: {
      title: '残障护理',
      allowed: '为你或近亲提供服务的护士、治疗师、护理人员和家庭医生，以及药品',
      not_allowed: '专科医生和手术费用，属于医疗费用',
    },
    it_music: {
      title: '子女音乐学习',
      allowed: '5 至 18 岁子女的音乐学院、合唱团、乐队及注册音乐学校费用',
      not_allowed: '私人课程\n收入超过 €36,000',
    },
    it_agent: {
      title: '房产中介',
      allowed: '购买主要住所的中介费',
      not_allowed: '出租房或第二套住房',
    },
    it_funeral: {
      title: '丧葬费',
      allowed: '任何人的丧葬费，每次均有上限',
      not_allowed: '提前购买的墓地',
    },
    it_aids: {
      title: '残障辅助器具',
      allowed: '轮椅、升降设备，以及起辅助作用的手机或电脑',
      not_allowed: '已按翻修申报的工程',
    },
    ca_caregiver: {
      title: '照护者抵免额',
      allowed: '残障子女，或依赖你的成年亲属',
    },
    any_business_income: {
      title: '生意收入',
      allowed: '客户付款、销售收入及佣金\n全年所有生意收入',
      not_allowed: '你的薪水\n贷款及你自己投入的资金',
    },
    br_business_expense: {
      title: '生意开销',
      allowed: '工作所需的租金、电费、电话费、用品和员工开支',
      not_allowed: '燃料、交通和停车费（销售代表除外）\n设备和融资租赁\n私人开销',
    },
    fr_rental_expense: {
      title: '租金开销',
      allowed: '维修费、住房改良费、保险费、房产税和中介费\n租金足以抵付部分的贷款利息',
      not_allowed: '超出租金的贷款利息：留待日后的租金抵扣\n新建或扩建\n偿还的贷款本金',
    },
    br_rental_expense: {
      title: '租金开销',
      allowed: '你支付的房产税（IPTU）和物业管理费\n中介费、平台费和代收租金的费用',
      not_allowed: '维修费、保险费和改良工程费用\n贷款的利息和还款',
    },
    tr_business_income: {
      title: '生意收入',
      allowed: '客户付款、销售收入及佣金\n全年所有生意收入',
      not_allowed:
        '你的薪水\n按简易方式计税（basit usul）的利润\n经由预扣 15% 税款的银行账户收取的内容创作或应用收入',
    },
    tr_rental_expense: {
      title: '租金开销',
      allowed:
        '维修费、保险费、房产税和中介费\n一套出租住房购置成本的 5%（连续五年），以及你自住房的租金，以收到的租金为限',
      not_allowed: '贷款利息\n改良工程费用',
    },
    any_business_expense: {
      title: '生意开销',
      allowed: '纯粹用于生意的开销\n软件、用品、广告及拜访客户的交通费',
      not_allowed: '私人开销\n罚款',
    },
    no_rental_income: {
      title: '租金收入',
      allowed:
        '非自住房产的租金\n自住房或度假屋的短租，每次不足 30 天：填入超过 15,000 kr 部分的 85%，不填开销',
      not_allowed: '较长期出租自住房的一部分，且你自己至少使用一半：免税',
    },
    any_rental_income: {
      title: '租金收入',
      allowed: '年内收到的租金',
      not_allowed: '应退还的押金\n出售房产所得的款项',
    },
    vn_rental_income: {
      title: '租金收入',
      allowed: '年内收到的租金',
      not_allowed: '短期住宿，应计入生意收入\n应退还的押金',
    },
    cn_rental_income: {
      title: '租金收入',
      allowed: '年内收到的租金，减去为此缴纳的税费',
      not_allowed: '应退还的押金\n出售房产所得的款项',
    },
    cn_repairs: {
      title: '出租房产的修缮费用',
      allowed: '有发票的修缮费用，每月最高 ¥800',
      not_allowed: '改良工程和家具',
    },
    ie_rental_expense: {
      title: '租金开销',
      allowed: '维修费、保险费、中介费、RTB 登记费和贷款利息',
      not_allowed: 'Local Property Tax\n偿还的贷款本金\n改良工程费用',
    },
    any_rental_expense: {
      title: '租金开销',
      allowed: '维修费、保险费、房产税和中介费',
      not_allowed: '贷款还款，允许扣除的利息除外\n改良工程费用',
    },
  },
};

export default zh;
