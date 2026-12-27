const zhHant = {
  countries: {
    MY: '馬來西亞',
    SG: '新加坡',
    ID: '印尼',
    PH: '菲律賓',
    TH: '泰國',
    VN: '越南',
    BN: '汶萊',
    IN: '印度',
    HK: '香港',
    TW: '台灣',
    CN: '中國',
    JP: '日本',
    KR: '南韓',
    AU: '澳洲',
    NZ: '紐西蘭',
    GB: '英國',
    IE: '愛爾蘭',
    US: '美國',
    CA: '加拿大',
    DE: '德國',
    FR: '法國',
    NL: '荷蘭',
    ES: '西班牙',
    IT: '義大利',
    PT: '葡萄牙',
    PL: '波蘭',
    SE: '瑞典',
    NO: '挪威',
    DK: '丹麥',
    TR: '土耳其',
    UA: '烏克蘭',
    AE: '阿拉伯聯合大公國',
    SA: '沙烏地阿拉伯',
    BR: '巴西',
    MX: '墨西哥',
  },
  year_hint: '{{start}} 至 {{end}} 的收入',
  estimated: '估算',
  apart: '分開課稅的所得',
  nothing_title: '{{country}}不徵個人所得稅',
  nothing_body: '無需申報減免或報稅。',
  non_resident: '非居民適用其他課稅規定，大多不能申報這些減免，因此沒有可記錄的項目。',
  withheld: '已扣繳稅款（{{withheld}}）',
  paid_yourself: '自行繳納的稅款',
  bank_tax: '銀行已扣繳或你自行繳納的稅款',
  income_hint: '在你的 {{document}} 上，“{{salary}}”是薪資，“{{withheld}}”是從薪資扣繳的稅款。',
  prefilled:
    '已根據 {{year}} 年的 {{count}} 筆薪資紀錄預填。請改填 {{document}} 上“{{salary}}”欄的稅前薪資。',
  add_paid: '填寫薪資已扣繳的稅款，查看你的退稅。',
  statement_hint: '無需收據。請參照你的 {{document}} 或年度結單。',
  other_income: '利息、股息、權利金，以及報稅時與薪資合併申報的其他收入。',
  other_income_apart: '權利金、海外所得及其他與薪資合併課稅的收入。利息和股息分開課稅，請勿計入。',
  deductions: '扣除額',
  credits: '稅額抵減',
  gives_income: '從所得扣除 {{amount}}',
  gives_tax: '抵減稅款 {{amount}}',
  amount_placeholder: '例如年度結單',
  disclaimer:
    '僅為估算，依據 {{authority}} 公布的規定。稅務減免功能不會替你報稅，也不能取代專業意見。',
  summary_other: '生意與租金',
  summary_footer: '來自 Money2Time 的估算。請對照你的 {{document}} 和年度結單檢查。',
  hk_provisional: '已繳暫繳稅款',
  hk_other_income: '退休金及其他與薪俸一併課稅的收入。利息、股息及股票收益均不須課稅，請勿填寫。',
  tw_other_income:
    '退休金及其他列於申報書上的應稅所得部分，配偶的也計入。稿費和演講鐘點費超過 NT$180,000 的部分，按 70% 計入。利息和股利另有專屬項目。',
  de_other_income:
    '退休金的應稅部分（Besteuerungsanteil）減去 €102 後的餘額、權利金及海外所得。利息和股息分開課稅，請勿計入。',
  kr_other_income:
    '公共年金扣除其專屬扣除額（연금소득공제）後的金額、權利金及其他與薪資合併課稅的收入。利息和股息分開課稅，請勿計入。',
  th_other_income:
    '權利金、海外所得及其他與薪資合併課稅的收入。退休金請填在薪資項下。利息和股息分開課稅，請勿計入。',
  pensions_income: '退休金、海外所得及其他與薪資合併課稅的收入。利息和股息分開課稅，請勿計入。',
  pt_other_income: '退休金。利息和股息分開課稅，請勿計入。',
  pension_free_income:
    '海外所得及其他與薪資合併課稅的收入。請勿計入不課稅的國家年金，以及分開課稅的利息和股息。',
  tr_other_income:
    '海外所得及其他與薪資合併課稅的收入，以及股息的一半（該一半須超過年度上限，2026 年為 ₺400,000）。免稅的國家退休金和分開課稅的利息請勿計入。',
  ua_income_abroad:
    '海外所得及其他與薪資合併課稅的收入，須在 4 月 30 日前申報。不課稅的國家退休金，以及分開課稅的利息和股息，請勿計入。',
  payment_dates: '如果你分期繳稅',
  other_dates: '其他日期',
  vn_rent_return: '租金收入申報表（01/BĐS）',
  vn_employer: '由僱主代辦結算',
  vn_business_return: '營業所得申報表（02/CNKD-TNCN-QTT）',
  cn_business_return: '生意的申報表（经营所得 B表）',
  gb_register: '去年沒有報稅的話，請通知 HMRC',
  instalment: '第 {{n}} 期（共 {{count}} 期）',
  interim: '期中繳款',
  th_half_year: '半年申報表（ภ.ง.ด.94）',
  gb_other_income: '應稅退休金、福利給付及申報表上的其他收入。利息和股息另有欄位。請勿計入 ISA。',
  ie_other_income:
    '海外所得及申報書上的其他收入。工作退休金請填在薪資項下，State Pension 另有專屬問題。存款利息請勿計入：其 DIRT 已是最終稅款。',
  us_other_income:
    '退休金、Social Security 的應稅部分、失業給付及申報表上的其他收入。利息和股息另有欄位。',
  us_estimated: '已繳預估稅款',
  au_other_income:
    '利息、股息及其所附的公司稅抵減額、應稅退休金和福利給付，以及資本利得的應稅部分。',
  ca_other_income: '利息、退休金、資本利得的一半，以及憑單上列明的股息應稅金額。',
  fr_other_income: '退休金和收到的扶養費。退休金會自動扣除 10%。利息和股息分開課稅，請勿計入。',
  nl_other_income:
    '國家退休金等各類退休金、津貼，以及從伴侶收到的贍養費；贍養費所涉的健康保險費不在此計算。儲蓄和投資分開課稅，在 box 3，請勿計入。',
  es_other_income:
    '按一般稅率表課稅的其他所得，包括第二住所的推算租金收入。退休金或失業給付請填在薪資項下。利息和股息另有專屬項目。',
  id_other_income:
    '權利金、車輛租金、海外所得及申報表上的其他收入。銀行利息、股息等已就源完稅的收入請勿計入。',
  ph_other_income: '申報表上的其他收入。銀行利息和股息扣繳後即已完稅，請勿計入。',
  se_other_income:
    '退休金及申報表上的其他勞動所得。傷病和育兒給付另有專門的問題，利息和股息另有欄位。',
  no_other_income:
    '來自 Nav 或僱主的退休金。身心障礙給付和 AAP 填在薪資欄。利息和股息各有專屬欄位。這裡不計算財富稅。',
  dk_other_income: '退休金、福利給付、SU 及其他免繳 AM-bidrag 的收入。利息、股息和利得另有欄位。',
  br_other_income:
    '退休金及其他應稅收入。第 13 個月薪資、利潤分紅和股息分開課稅，請勿計入。年收入含股息超過 R$600,000 時，可能須繳最低稅負，此處未估算。',
  mx_other_income:
    '銀行年度結單上的實質利息及申報表上的其他收入。退休金只計每天超過 15 UMA（每月約 $53,500）的部分。股息另有欄位。',
  in_other_income:
    '利息、股息和遺屬年金。遺屬年金可減去三分之一，最多 ₹25,000（舊制為 ₹15,000）。僱主發放的退休金請填在薪資欄。請勿計入資本利得、彩券獎金和加密貨幣所得。',
  cn_other_income:
    '稿費和權利金的應稅部分，分別為 56% 和 80%。如果只選了“租金”，請同時選“生意或自由業”和“勞務報酬”，這樣扣除額才會計入。利息和股息已就源扣繳，請勿計入。',
  nz_other_income:
    'NZ Super、利息、附有股息可扣抵稅額的股息，以及承包商報酬。請勿計入 PIE 和 KiwiSaver 所得：其分開課稅。',
  jp_other_income:
    '扣除公的年金等控除後的公共年金（若還有薪資，再減去 ¥100,000）、權利金及其他與薪資合併課稅的收入。利息和股息分開課稅，請勿計入。',
  section: {
    donations: '捐款',
  },
  section_note: {
    donations: '請保留每筆捐款的正式收據。',
  },
  rules: {
    off_income: '計稅前從所得扣除。',
    part_off_income: '計稅前可從所得扣除這筆金額的 {{percent}}。',
    scale_off_income: '計稅前按官方標準從所得扣除。',
    off_tax: '直接抵減稅款。',
    no_cash: '僅限以刷卡或轉帳支付的金額。',
    part_off_tax: '可用這筆金額的 {{percent}} 抵減稅款。',
    scale_off_tax: '按官方標準抵減稅款。',
    per_day: '每天 {{amount}}。',
    per_hour: '每小時 {{amount}}。',
    per_km: '每公里 {{amount}}。',
    per_mile: '每英里 {{amount}}。',
    refundable: '即使無需繳稅也能領取。',
    above: '只計超過 {{amount}} 的部分。',
    above_share: '只計超過你所得 {{percent}} 的部分。',
    above_lower: '以 {{amount}} 和你所得的 {{percent}} 兩者中較低者為門檻，只計超過門檻的部分。',
    above_formula: '門檻依你的所得而定，只計超過門檻的部分。',
    up_to_share: '最高為你所得的 {{percent}}。',
    follows_income: '上限依你的所得而定。',
    shares: '與 {{name}} 共用一個上限。',
    each_child: '每名子女各有上限，請勿計入超出部分。',
    each_person: '每人各有上限，請勿計入超出部分。',
    beats: '這類費用合計超過原本就能扣除的 {{amount}}，才會更省稅。',
    estimated: '填寫實際金額前，先依你的薪資估算。',
    both: '將你和配偶的金額相加。',
    group: '這些項目共用 {{cap}} 的上限。',
    on_return: '申報表上的名稱為“{{name}}”',
    cn_repairs: '計稅前從租金扣除。',
    gb_pension: '承辦機構會自行按基本稅率申請退稅並存入你的帳戶。超過基本稅率的稅款在這裡退還。',
    gb_gift_aid: '慈善機構會自行按基本稅率申請退稅並加到捐款中。超過基本稅率的稅款在這裡退還。',
    ca_credit: '按聯邦和省的最低稅率抵減稅款。',
    fr_real_costs: '若高於薪資的 10%，就改按這筆金額扣除。',
    pt_union: '可從所得扣除這筆金額的兩倍。',
    pt_self_social: '超過營收 10% 的部分可從營業所得扣除。',
    se_on_invoice: '已從發票金額扣除，不影響退稅。仍計入年度限額。',
    dk_local: '計算市政稅和教會稅時可從所得扣除，約可省下這筆金額的四分之一。',
    dk_interest: '計算市政稅和教會稅時可從所得扣除，另有小額稅額抵減，設有年度上限。',
    ph_payroll: '僱主計算你的應稅薪資時已經扣除。',
    br_full_tax: '申報的扣除額合計超過 20% 的定額扣除額時，採完整申報方式可抵減稅款。',
    br_full: '申報的扣除額合計超過 20% 的定額扣除額時，採完整申報方式才會計入。',
    in_old: '僅適用舊制。會採用兩種制度中稅款較低的一種。',
    in_rent: '僅適用舊制。只計租金超過薪資 10% 的部分，設有上限。',
    de_riester: '若從所得扣除比領取政府補助更省稅，就改採扣除方式，並收回補助。',
  },
  extras: {
    surcharge: '附加稅',
    local: '地方所得稅',
    church: '教會稅',
    social: '社會保險費',
    hk_property: '物業稅',
    hk_profits: '利得稅',
    business_tax: '營業所得稅額',
    rental_tax: '租金所得稅額',
    jp_surtax: '復興特別所得稅',
    tw_dividends: '股利及盈餘按 28% 分開計稅的稅額',
    gb_class4: '第 4 類國民保險費',
    gb_child_benefit: 'Child Benefit 應補繳稅款',
    gb_gift_aid: 'Gift Aid 應補足稅款',
    ie_usc: 'Universal Social Charge',
    ie_prsi: 'PRSI',
    us_self_employment: '自僱稅',
    us_medicare: 'Medicare 附加稅及投資所得稅',
    au_medicare: 'Medicare 徵費',
    au_surcharge: 'Medicare 附加費',
    au_study_loan: '學貸還款',
    ca_provincial: '省稅',
    ca_health_premium: 'Ontario Health Premium',
    ca_cpp: '營業所得的 CPP 供款',
    de_child_benefit: '抵銷的兒童津貼',
    de_trade_tax: '營業稅',
    fr_high_income: '高所得附加稅',
    nl_adjustment: '最高稅率級距的扣除限制',
    nl_health: '健康保險費（Zvw）',
    it_region: '大區附加稅',
    it_town: '市政附加稅',
    pl_solidarity: '團結稅',
    se_pension_fee: '一般年金保費',
    se_fees: '喪葬、教會及公共服務費',
    se_house_fee: '房地產費',
    se_pension_tax: '退休儲蓄的薪資稅',
    se_capital: '資本所得稅',
    no_bracket: '累進級距稅',
    no_insurance: '國民保險費',
    dk_am: 'AM-bidrag',
    dk_shares: '股息及利得稅額',
    ua_levy: '軍事稅',
    ua_other_income: '其他所得稅額',
    in_cess: '健康與教育附加稅',
    cn_bonus: '年終獎金稅額',
    nz_acc: 'ACC 勞動所得徵費',
    jp_surtax_defence: '復興及防衛特別所得稅',
    de_riester: '收回的 Riester 補助',
    se_invoices: '須繳回的 RUT、ROT 及綠能抵減額',
    ca_oas: '須繳回的老年保障金',
  },
  filing: {
    form: '{{form}}',
    sign_in: '使用 {{login}} 登入 {{portal}}。',
    open: '開啟 {{year}} 年的 {{form}}。',
    check_pay: '對照你的 {{document}}，核對預填的薪資和稅款。',
    add_income: '填寫生意、租金或其他收入及相關費用。',
    claims: '依下方報稅摘要逐項填寫申報金額。',
    submit: '將結果與這裡的估算核對，最遲於 {{date}} 提交。',
    pay: '最遲於 {{date}} 繳清餘款。退稅會匯入你的銀行帳戶。',
    pay_bill: '等收到稅單後，依稅單上的期限繳款。',
    refund: '退稅款會匯入你的銀行帳戶。',
    keep: '保存確認紀錄，然後把這份申報表標記為已報稅。',
    kr_data: '1 月 15 日起，在 Hometax 開啟年度結算資料（연말정산 간소화）。',
    kr_add: '補上遺漏的收據，例如眼鏡、房租或捐款收據。',
    kr_employer: '在僱主指定的期限內，將資料和扣除額申報表交給僱主。',
    kr_result: '退稅或補繳稅款會併入 2 月薪資結算。',
    kr_missed: '有遺漏嗎？可在 5 月報稅時或 5 年內補申報。',
    us_open: '開啟 IRS Free File 或你的報稅軟體，開始填寫 {{year}} 年的 {{form}}。',
    us_state: '多數州另有州稅申報表，也要記得申報。',
    ca_open:
      '在 {{portal}} 軟體中開始填寫 {{year}} 年的 {{form}}，讓軟體從 {{login}} 自動帶入憑單資料。',
    ca_quebec: '最遲於同一天向 Revenu Québec 提交魁北克的申報表（TP-1）。',
    it_payroll: '從 7 月起，僱主會隨薪資發放退稅或從薪資扣除應補繳的稅款。',
    pt_invoices: '請在 2 月底前到 e-Fatura 核對發票。',
    ph_substituted:
      '你全年只為一位僱主工作、扣繳稅額正確且沒有其他收入，配偶也一樣嗎？這樣僱主開立的 {{document}} 就是你的申報表，無需另行報稅。',
    ph_open: '在 {{portal}} 套裝軟體中開啟 {{form}}，填入你的 {{login}}。',
    br_parts: '應繳超過 R$100？可分最多 8 個月繳納，第二期起加收利息。',
    ph_half: '應繳稅款超過 ₱2,000 嗎？其中一半可延至 10 月 15 日繳納。',
    gb_no_return: '只有薪資時可能不用申報：可在線上申請工作開支和退休金稅務減免，最多可追溯四年。',
    gb_digital:
      '事業和租金收入（扣除成本前）合計每年超過 {{limit}} 時，請使用 Making Tax Digital 軟體：須在 8 月 7 日、11 月 7 日、2 月 7 日和 5 月 7 日前提交更新。',
    nz_acc: 'ACC 會直接向你的事業收取費用，這裡不計入。',
    id_rent: '租金的 10% 須在收到租金次月 15 日前繳納，除非承租你房子的公司已代扣。',
    vn_vat: '每年超過 ₫10 億的事業或租金收入還須繳納加值稅，這裡不計入。',
    cn_rent_monthly: '租金不在這份申報表內，須在每月結束後 15 日內另行申報。',
    tr_payroll: '把保險收據、工會會費資料和身心障礙證明交給僱主，計算每月薪資時就能計入。',
    tr_no_return: '只有一位僱主且沒有租金或生意收入，就無需報稅。薪資扣繳後即已完稅。',
    ua_single_quarterly:
      '單一稅申報表（Декларація платника єдиного податку）須另外提交：每季結束後 40 天內提交一次，最後一次的期限為 {{single}}。',
    ua_single_yearly:
      '單一稅申報表（Декларація платника єдиного податку）須另外提交：每年一次，期限為 {{single}}。',
    nz_automatic: 'Inland Revenue 從 5 月下旬起自動計算你的稅款。請到 {{portal}} 核對結果。',
    nz_other_costs: '在這份核定資料中補填所得保障保險費、報稅代理費或投資費用。',
    nz_separate: '在 {{portal}} 分別申報捐款和托兒費。兩項會另行給付，最多可追溯 4 年。',
  },
  checklist: {
    document: '每位僱主開立的 {{year}} 年 {{document}}。',
    statements: '保險、退休金和貸款的年度結單。',
    receipts: '申報項目的收據和發票。',
    business: '生意收入和開銷紀錄及相關發票。',
    rental: '已收租金紀錄及房屋相關支出的收據。',
    investments: '利息和股息年度結單。',
    keep: '收據和紀錄請保存 {{years}} 年。',
  },
  questions: {
    resident: {
      title: '{{year}} 年大部分時間你都住在當地嗎？',
      info: '通常住滿半年就算是稅務居民。',
    },
    marital: {
      title: '婚姻狀況',
    },
    disabled: {
      title: '你有政府認定的身心障礙嗎？',
    },
    incomeTypes: {
      title: '你的收入來源是？',
    },
    children: {
      title: '你扶養的子女',
    },
    hk_spouse: {
      title: '你的配偶',
      info: '配偶沒有薪俸收入，或你們選擇合併評稅，可申索已婚人士免稅額。選擇合併評稅不會多繳稅，如分開評稅較划算，稅務局會分別發出稅單。',
      options: {
        none: '沒有薪俸收入',
        separate: '分開評稅',
        joint: '合併評稅',
      },
    },
    hk_home: {
      title: '你的住所',
      info: '如你和配偶均沒有在香港擁有住宅物業，便可申索已加蓋印花的租約下所付的住宅租金扣除。',
      options: {
        rent: '我租住住宅',
        loan: '我償還居所貸款',
        neither: '兩者皆非',
      },
    },
    hk_sole_carer: {
      title: '你是否主要獨力照顧子女？',
      info: '如你在該年度內任何時間曾與配偶同住，便不適用。',
    },
    hk_home_with_child: {
      title: '是否有於 2023 年 10 月 25 日或之後出生的子女與你同住？',
      info: '該年度內須同住至少 6 個月。符合條件可提高住宅租金或居所貸款利息的扣除上限。',
    },
    hk_dependants: {
      title: '你供養的家人',
      info: '你或配偶的父母、祖父母或外祖父母，須居於香港，且沒有其他人就他們申索免稅額。如沒有同住，你在該年度須提供至少 HK$12,000 供養費。',
    },
    hk_insurance: {
      title: '自願醫保計劃（VHIS）',
      info: '你或配偶持有的認可產品所保障的受保人，包括你、配偶、子女、父母、祖父母、外祖父母及兄弟姊妹。',
    },
    vn_region: {
      title: '工作地點的最低工資區域',
      info: '這會決定薪資中有多少須計繳失業保險費。大城市多屬第 I 區。',
    },
    vn_dependants: {
      title: '你扶養的人',
      info: '未滿 18 歲或仍在就學且收入微薄的子女，以及已超過工作年齡或無工作能力且收入微薄的配偶或父母。須先登記，每人只能由一位納稅人申報。',
    },
    kr_spouse: {
      title: '你的配偶收入微薄或沒有收入嗎？',
      info: '年所得不超過 ₩100 萬，或年薪不超過 ₩500 萬。2027 年起分別為 ₩300 萬和 ₩750 萬。',
    },
    kr_newly_wed: {
      title: '你在 {{year}} 年登記結婚嗎？',
    },
    kr_woman: {
      title: '你是已婚女性，或是有扶養親屬的女性戶長嗎？',
      info: '所得不超過 ₩3,000 萬時，可多扣除一小筆金額。',
    },
    kr_expense_rate: {
      title: '行業代碼適用的簡易費用率',
      info: '請填 Hometax 上你的行業代碼對應的 단순경비율，其他個人服務業為 64.1%。須上年度營收低於 ₩3,600 萬，或開業首年營收低於 ₩7,500 萬。否則請填 0，並填寫實際費用。沒有薪資時，公益捐款也算這類費用。',
    },
    kr_small_firm: {
      title: '中小企業員工所得稅減免',
      info: '僅限已透過僱主申請者。青年指到職時為 15 至 34 歲。其他包括年滿 60 歲、身心障礙或中斷職涯後重返職場者。2027 年起，部分地區的「其他」最高可減免 90%，這裡不計入。',
      options: {
        none: '無',
        youth: '青年（90%）',
        other: '其他（70%）',
      },
    },
    kr_children: {
      title: '你扶養的子女',
      info: '20 歲以下且收入微薄。身心障礙子女不限年齡。',
    },
    kr_dependants: {
      title: '你扶養的其他人',
      info: '收入微薄且無其他人申報扶養的家人。',
    },
    kr_home: {
      title: '你的住所',
      info: '只有在 12 月 31 日全戶都沒有自有住宅，才能計入房租、押金貸款和購屋儲蓄。',
      options: {
        rent: '按月付租金',
        jeonse: '全租房（Jeonse），有貸款',
        free: '沒有自有住宅、房租或貸款',
        own: '自有住宅，有房貸',
        paid: '自有住宅，無房貸',
      },
    },
    kr_mortgage_kind: {
      title: '你的房貸',
      options: {
        both: '15 年以上，固定利率且分期還本',
        one: '15 年以上，符合其中一項',
        neither: '15 年以上，兩項皆不符合',
        short: '10 至 15 年，固定利率或分期還本',
      },
    },
    th_spouse: {
      title: '你的配偶',
      info: '聯合報稅會將雙方所得合併後適用同一套累進稅率，兩人都有收入時通常較難省稅。',
      options: {
        none: '沒有收入',
        separate: '分開報稅',
        joint: '有所得，與我聯合報稅',
      },
    },
    th_senior: {
      title: '你已年滿 65 歲或持有身心障礙證明嗎？',
    },
    th_spouse_senior: {
      title: '你的配偶年滿 65 歲，或持有身心障礙證明嗎？',
    },
    th_trade: {
      title: '你經營哪一類生意？',
      info: '多數行業可按固定比例扣除費用，無需收據。實際費用較高時可按實際金額扣除，但自由工作者的酬勞除外：這類酬勞可扣除一半，與薪資合計最多 ฿10 萬。',
      options: {
        shop: '零售、餐飲或運輸',
        freelance: '自由工作者的酬勞或佣金',
        profession: '法律、工程或會計',
        medicine: '醫療或美術',
        other: '其他',
      },
    },
    th_children: {
      title: '你扶養的子女',
      info: '未滿 20 歲，或 25 歲以下且正接受高等教育，收入須低於 30,000 泰銖。計算出生順序時，所有曾出生的子女都要算入。',
    },
    th_dependants: {
      title: '你扶養的其他人',
      info: '年滿 60 歲且收入不超過 30,000 泰銖的父母，每人只能由一名子女申報。配偶沒有收入時，也可計入配偶的父母。',
    },
    jp_age: {
      title: '你在 12 月 31 日的年齡',
    },
    jp_spouse_pay: {
      title: '配偶的全年薪資',
      info: '請填稅前金額，沒有則填 0。超過 ¥169 萬時扣除額逐步減少，達 ¥207 萬時不再適用。',
    },
    jp_spouse_70: {
      title: '你的配偶已年滿 70 歲嗎？',
    },
    jp_blue: {
      title: '你用哪種方式記帳？',
      info: '採青色申報須在當年 3 月 15 日前取得稅務署核准。出租少於約 10 個房間或 5 棟房屋時，請選簡易記帳。2027 年起，兩年前收入超過 ¥1,000 萬的事業若採簡易記帳，就不再享有扣除額。',
      options: {
        white: '白色申報',
        simple: '青色申報，簡易記帳',
        books: '青色申報，複式簿記',
        full: '青色申報，複式簿記及 e-Tax',
        ebooks: '青色申報，經認可的電子帳簿及 e-Tax',
      },
    },
    jp_pension: {
      title: '你的年金身分',
      info: '這會決定你可以提繳多少錢到 iDeCo。',
      options: {
        employee: '受僱者',
        companyPension: '有企業年金的受僱者',
        civilServant: '公務員',
        selfEmployed: '自僱者',
        spouse: '受扶養的配偶',
      },
    },
    jp_family: {
      title: '你扶養的家人（按年齡分）',
      info: '截至 12 月 31 日，所得不超過 ¥62 萬（薪資不超過 ¥136 萬）的親屬。不含配偶。',
    },
    jp_student_pay: {
      title: '薪資超過上述上限的 19 至 22 歲子女的薪資',
      info: '薪資不超過 ¥159 萬時可全額扣除，不超過 ¥197 萬時仍可扣除較低的金額。沒有則填 0。',
    },
    jp_disability: {
      title: '你和家人的身心障礙人數合計',
    },
    jp_widow: {
      title: '你是喪偶或離婚後沒有伴侶的女性嗎？',
      info: '離婚者須有扶養對象才適用。',
    },
    jp_working_student: {
      title: '你是工讀生嗎？',
    },
    jp_home_loan: {
      title: '你享有房貸稅額抵減嗎？',
      info: '適用於貸款期間至少 10 年的自用住宅貸款，且須在最近 10 年內入住，部分情況為 13 年內。',
      options: {
        none: '否',
        since2022: '2022 年起入住',
        before2022: '2021 年底前入住',
      },
    },
    jp_loan_limit: {
      title: '你的住宅貸款限額',
      info: '請查看抵減證明。2026 年入住的新建認證住宅為 ¥4,500 萬，ZEH 為 ¥3,500 萬，符合節能標準的住宅為 ¥2,000 萬。年輕家庭的限額更高。',
    },
    tw_married: {
      title: '你已婚嗎？',
      info: '夫妻合併申報綜合所得稅，採稅額最低的計稅方式。',
    },
    tw_cost_rate: {
      title: '執行業務所得費用率',
      info: '未設帳時，可按費用標準計算必要費用。程式設計師及一般經紀人為 20%、保險經紀人 26%、律師 30%、會計師 35%、表演人 45%。實際費用較高時可核實認列。小規模營業人請將國稅局核定的營利所得填在其他所得項下。',
    },
    tw_seniors: {
      title: '年滿 70 歲的有幾人？',
      info: '只計算你和配偶。父母和祖父母請在下方填寫。',
    },
    tw_rents: {
      title: '你租屋自住嗎？',
      info: '申報戶成員均須無自有房屋，但因工作、就學或就醫而在外租屋者除外。只要有任何所得適用 20% 稅率，或股利及盈餘按 28% 分開計稅，就不能再列報租金支出。',
    },
    tw_dependants: {
      title: '同一申報戶的其他親屬',
      info: '年滿 60 歲的父母，以及未成年、在校就學或無謀生能力的兄弟姊妹。',
    },
    gb_scotland: {
      title: '你的主要住所位於蘇格蘭嗎？',
    },
    gb_marriage: {
      title: 'Marriage Allowance',
      info: '收入較低的一方若所得不超過 £12,570，可將 £1,260 的免稅額轉給適用基本稅率的配偶或民事伴侶。',
      options: {
        none: '未使用',
        get: '我接受轉讓',
        give: '我轉讓給對方',
      },
    },
    gb_blind: {
      title: '你已登記為重度視覺障礙者嗎？',
      info: '在蘇格蘭和北愛爾蘭，如果你無法從事需要視力的工作，請選「是」。',
    },
    gb_pensioner: {
      title: '{{year}} 年 4 月 6 日時，你已超過領取 State Pension 的年齡嗎？',
    },
    gb_child_benefit: {
      title: '你為哪些子女領取 Child Benefit？',
    },
    gb_higher_earner: {
      title: '你的收入比伴侶高嗎？',
      info: '收入超過 £60,000 時，伴侶中收入較高的一方須繳回部分 Child Benefit。獨居請選「是」。',
    },
    age: {
      title: '你在 {{year}} 年底的年齡',
    },
    ie_status: {
      title: '你採用哪種課稅方式？',
      info: '夫妻和民事伴侶通常合併雙方所得計稅。',
      options: {
        single: '單身',
        joint: '與配偶合併計稅',
        widowed: '喪偶',
      },
    },
    ie_landlord: {
      title: '你享有 Rental Income Relief 嗎？',
      info: '適用於已向 RTB 登記且持續出租 4 年的房屋。',
    },
    ie_side_income: {
      title: '你薪資以外的收入，扣除成本後是否超過 €5,000，或扣除前超過 €30,000？',
      info: '超過就須填寫 Form 11。未超過時，Revenue 會透過你的稅額抵減來收稅。',
    },
    ie_spouse_welfare: {
      title: '配偶領取的國家退休金（State pension）或其他應課稅福利給付',
    },
    ie_spouse_card: {
      title: '你的配偶年滿 70 歲，或持有全額醫療卡（full medical card）嗎？',
    },
    ie_medical_card: {
      title: '你持有全額醫療卡嗎？',
      info: '所得不超過 €60,000 時可減少 USC。',
    },
    ie_home_carer: {
      title: '你們其中一人有在家照顧他人嗎？',
      info: '照顧對象為子女、年滿 65 歲者或無自理能力者，不含配偶。照顧者的收入須微薄。',
    },
    ie_single_parent: {
      title: '你獨自扶養子女嗎？',
      info: '子女一年中與你同住超過半年，且你沒有與伴侶同住。',
    },
    ie_people: {
      title: '你符合哪些情況？',
    },
    us_resident: {
      title: '你是美國公民、綠卡持有人或美國居民嗎？',
      info: '公民和綠卡持有人不論住在哪裡都要報稅。',
    },
    us_spouse_plan: {
      title: '你的配偶有任職公司提供的退休計畫嗎？',
      info: '如果你們分開報稅，且全年分居，請選「否」。',
    },
    us_under_24: {
      title: '你未滿 24 歲嗎？',
      info: '未滿 24 歲時，大學稅額抵減超出應繳稅額的部分很少會退還。',
    },
    us_status: {
      title: '報稅身分',
      info: '戶長須未婚，與子女或親屬同住並負擔超過一半的家庭開銷。育有子女的喪偶者可在兩年內選擇聯合報稅。分開報稅時，若配偶選擇列舉扣除，你就不能使用標準扣除額。',
      options: {
        single: '單身',
        joint: '已婚，聯合報稅',
        head: '戶長',
        separate: '已婚，分開報稅',
      },
    },
    us_age: {
      title: '你在 12 月 31 日的年齡',
    },
    us_work_plan: {
      title: '你的工作有提供退休計畫嗎？',
      info: '請查看 W-2 第 13 欄。所得較高時，有這類計畫會降低 IRA 可扣除的金額。',
    },
    us_hsa: {
      title: '健康儲蓄帳戶（HSA）',
      info: '須搭配承保你本人或全家的高自付額健康保險。',
      options: {
        none: '無',
        self: '僅保障我本人',
        family: '保障全家',
      },
    },
    au_resident: {
      title: '你是澳洲稅務居民嗎？',
      info: '通常在澳洲住滿 6 個月就算。持打工度假簽證（417 或 462）者適用其他稅率，請選「否」。',
    },
    au_age: {
      title: '你在 6 月 30 日的年齡',
    },
    au_new_rental: {
      title: '你在 2026 年 5 月 12 日之後買下這間出租住宅嗎？',
      info: '自 2027-28 年度起，除非是新建住宅，否則虧損只能從租金收入扣除。',
    },
    au_medicare: {
      title: '你有資格享有 Medicare 嗎？',
      info: '多數臨時簽證持有人不符合資格。取得 Services Australia 證明後可免繳 Medicare 徵費。',
    },
    au_study_loan: {
      title: '學貸未還餘額',
      info: '請查看 ATO 帳戶中的 HELP、VSL 及其他學貸。沒有則填 0。',
    },
    au_partner: {
      title: '6 月 30 日時你有伴侶嗎？',
      info: '包括已婚或同居。伴侶的所得會影響 Medicare 徵費和部分稅額抵減。',
    },
    au_partner_income: {
      title: '伴侶的應稅所得',
    },
    au_family: {
      title: '家庭與醫療保障',
    },
    au_unused_super: {
      title: '往年未用完的退休金提繳額度',
      info: '可在 myGov 查看。僅限去年 6 月底退休金餘額低於 $500,000 者。',
    },
    au_zone: {
      title: '你住在偏遠地區嗎？',
      info: '須為你一年中居住超過半年的常住地。請查看 ATO 的分區清單確認所屬區域。',
      options: {
        none: '否',
        a: 'A 區',
        b: 'B 區',
        special: '特殊地區',
      },
    },
    ca_province: {
      title: '12 月 31 日居住的省份',
      info: '這會決定你的省稅。魁北克另有申報表（TP-1），因此在魁北克這裡只估算聯邦稅。亞伯達、魁北克和努納武特的勞工福利金有各自的金額，這裡不計入。',
    },
    ca_age: {
      title: '你在 12 月 31 日的年齡',
    },
    ca_pension: {
      title: '你有領取私人退休金或 RRIF 給付嗎？',
      info: '請填在其他所得項下。65 歲之前，只有雇主退休計畫的終身退休金可計入。',
    },
    ca_student: {
      title: '你全職就學滿 13 週嗎？',
      info: '沒有子女的全職學生不能領取勞工福利金。',
    },
    ca_disabled: {
      title: '你的身心障礙稅額抵減（T2201）已獲核准嗎？',
    },
    ca_partner: {
      title: '你有配偶或同居伴侶嗎？',
    },
    ca_partner_income: {
      title: '伴侶的淨所得',
      info: '請填對方申報表第 23600 行的金額。沒有則填 0。',
    },
    ca_partner_work: {
      title: '伴侶的工作收入',
      info: '僅限薪資和利潤，會計入勞工福利金。',
    },
    ca_children: {
      title: '與你同住的子女',
    },
    ca_rrsp_limit: {
      title: 'RRSP 扣除上限',
      info: '請查看最近一期核定通知書。填 0 時，會依今年的薪資計算。',
    },
    ca_fhsa_room: {
      title: '去年未用完的 FHSA 額度',
      info: '會併入今年的額度。今年才開戶請填 0。',
    },
    ca_first_home: {
      title: '你在 {{year}} 年首次購屋嗎？',
      info: '今年和前 4 年，你和你的伴侶都沒有住在自己名下的房屋。',
    },
    de_status: {
      title: '你如何報稅？',
      info: '夫妻和登記伴侶通常聯合報稅（Zusammenveranlagung）較省稅。',
      options: {
        single: '單獨報稅',
        joint: '與配偶聯合報稅',
      },
    },
    de_hebesatz: {
      title: '你所在城鎮的營業稅稅率（Hebesatz）',
      info: '見營業稅稅單，例如 400%。自由業不繳營業稅，請保持 0。',
    },
    de_turned_64: {
      title: '你是在哪一年滿 64 歲？',
      options: {
        no: '還沒有，或就在今年',
      },
    },
    de_spouse_turned_64: {
      title: '你的配偶是在哪一年滿 64 歲？',
      options: {
        no: '還沒有，或就在今年',
      },
    },
    de_church: {
      title: '你有繳教會稅嗎？',
      options: {
        none: '否',
        south: '有，在巴伐利亞邦或巴登符騰堡邦',
        other: '有，在其他邦',
      },
    },
    de_disability: {
      title: '身心障礙程度',
      info: '請查看核定通知書。無自理能力或視障者指註記為 H、Bl 或 TBl，或照護等級為 4 或 5 的人。',
      options: {
        none: '無',
        helpless: '無自理能力或失明',
      },
    },
    de_private_health: {
      title: '私人健康保險',
    },
    de_benefits: {
      title: '你領到的育兒、失業或傷病給付',
      info: 'Elterngeld、Arbeitslosengeld、Kurzarbeitergeld 或 Krankengeld。給付本身免稅，但會提高其他所得適用的稅率。',
    },
    de_family: {
      title: '你扶養的家人',
    },
    de_single_parent: {
      title: '你獨自扶養子女，家中沒有其他成年人嗎？',
    },
    de_carer: {
      title: '你有在家無償照顧親屬嗎？',
      info: '你照顧的人的照護等級（Pflegegrad）。',
      options: {
        none: '否',
      },
    },
    fr_status: {
      title: '婚姻狀況',
      info: '未婚且未締結 PACS 的伴侶須各自報稅。',
      options: {
        single: '單身或離婚',
        couple: '已婚或締結 PACS',
        widowed: '喪偶',
      },
    },
    fr_trade: {
      title: '你經營哪一類生意？',
      info: '微型企業不論實際支出多少，都按營收的固定比例計算應稅所得。',
      options: {
        goods: '銷售商品',
        services: '服務業',
        professions: '自由專業',
        books: '實際費用（régime réel）',
      },
    },
    fr_maintenance_received: {
      title: '收到的贍養費',
      info: '你的其他所得中，以 pension alimentaire 形式收到的部分。10% 扣除的最低上限只適用於退休金。',
    },
    fr_first_hire: {
      title: '這是你第一年直接僱用家務幫手嗎？',
      info: '那麼多計入 €3,000。',
    },
    fr_letting: {
      title: '你的租金收入如何課稅？',
      info: '不論實際支出多少，都按租金的固定比例計算應稅所得。年租金上限為不附家具 €15,000、附家具 €83,600。',
      options: {
        bare: '不附家具，micro-foncier',
        furnished: '附家具，micro-BIC',
        books: '無家具，實際費用（régime réel）',
        furnishedBooks: '附家具，實際費用（régime réel）',
      },
    },
    fr_home: {
      title: '你住在哪裡？',
      options: {
        mainland: '法國本土或科西嘉島',
      },
    },
    fr_family: {
      title: '家戶成員',
      info: '未滿 18 歲的子女，或併入你申報戶的 25 歲以下在學子女。',
    },
    fr_lone_parent: {
      title: '你只和子女同住嗎？',
      info: '1 月 1 日時沒有與伴侶同住（T 欄）。',
    },
    fr_low_tax: {
      title: '你 2025 年領過退休金，且當年稅款低於 €61 嗎？',
      info: '那麼 2026 年退休金的 10% 扣除仍沿用原本較高的上限。',
    },
    fr_raised_alone: {
      title: '你曾獨自扶養子女滿 5 年嗎？',
      info: '且目前獨居（L 欄）。',
    },
    fr_plan_ceiling: {
      title: '退休儲蓄計畫上限',
      info: '請查看上次稅單上的 “Plafond épargne retraite”。填 0 時，會依今年的薪資計算。',
    },
    nl_pensioner: {
      title: '你已達領取國家年金（AOW）的年齡嗎？',
      info: '今年年滿 67 歲。從生日的次年起選「是」；生日當年你還可享有高齡者稅額抵減，此處不計算。',
    },
    nl_hours: {
      title: '你每年投入自己的事業達 1,225 小時嗎？',
      info: '新創業者須在過去 5 年內至少有 1 年未經營事業，且過去最多申報過兩次。',
      options: {
        no: '否',
        yes: '是',
        starter: '是，我剛創業',
      },
    },
    nl_home_value: {
      title: '自有住宅價值（WOZ）',
      info: '請查看市政府的年度通知書。租屋請填 0。',
    },
    nl_annuity_room: {
      title: '年金額度（jaarruimte）',
      info: '請使用 Belastingdienst 的試算工具。填 0 時，是超過某一金額部分所得的 30%；有任職公司的退休金時，額度會更小。請加上往年未用完的額度（reserveringsruimte）。',
    },
    nl_born_1945: {
      title: '你是 1946 年以前出生的嗎？',
    },
    nl_partner_pensioner: {
      title: '你的伴侶已到領取國家退休金（AOW）的年齡嗎？',
    },
    nl_partner: {
      title: '你有稅務伴侶嗎？',
      info: '指配偶，或與你同住且和你有共同子女、房屋、遺囑或退休金的人。',
    },
    nl_partner_income: {
      title: '伴侶的年收入',
    },
    pl_partner_pay: {
      title: '伴侶的全年薪資',
      info: '扣除稅款和保費前的金額。',
    },
    nl_lower_earner: {
      title: '你的工作所得比伴侶低嗎？',
      info: '那麼在職父母稅額抵減歸你。若所得相同，則歸年長的一方。',
    },
    nl_young_child: {
      title: '有未滿 12 歲的子女與你同住嗎？',
      info: '須在 12 年前的年初之後出生，且在你的住址居住至少 6 個月。',
    },
    es_region: {
      title: '12 月 31 日居住的自治區',
      info: '一半稅款歸自治區。納瓦拉和巴斯克地區另有稅制，這裡未納入估算。',
    },
    es_filing: {
      title: '你如何報稅？',
      info: '其中一方收入微薄或沒有收入時，聯合報稅通常較省稅。',
      options: {
        single: '單獨報稅',
        joint: '與配偶聯合報稅',
        parent: '以單親身分與子女合併申報',
      },
    },
    es_letting: {
      title: '租約',
      info: '出租供人居住的房屋，部分租賃所得免稅。部分租約可享更高免稅額，例如調降租金，或在住房供需緊張地區租給年輕人。',
      options: {
        before: '2023 年 5 月 26 日前簽約',
        since: '當日或之後簽約',
        none: '非供居住用',
      },
    },
    es_family: {
      title: '與你同住的家人',
      info: '所得不超過 €8,000。子女須未滿 25 歲，身心障礙子女不限年齡。',
    },
    es_halves: {
      title: '另一方家長也申報扶養這些子女嗎？',
      info: '父母分開報稅時各申報一半。',
    },
    es_mother: {
      title: '你是孩子出生後有參加社會保險的母親嗎？',
      info: '參加社會保險至少 30 天，或在孩子出生時領有給付。',
    },
    es_large_family: {
      title: '多子女家庭資格',
      options: {
        none: '無',
        general: '一般',
        special: '特殊',
      },
    },
    it_region: {
      title: '1 月 1 日居住的大區',
    },
    it_town_rate: {
      title: '你所在市鎮的附加稅率',
      info: '請查看薪資單或財政部網站上的 “Addizionale comunale”。多數市鎮為 0.8%。',
    },
    it_town_free: {
      title: '市鎮免稅門檻',
      info: '低於門檻免繳市鎮稅，超過門檻則就全部所得課稅。沒有門檻請填 0。',
    },
    pension_as_pay: {
      title: '你領的是退休金而不是薪資嗎？',
      info: '請將退休金填為薪資。',
    },
    it_regime: {
      title: '你的營業所得如何課稅？',
      info: '一般制：按收入減去費用課稅。定率制（regime forfettario）稅率為 15%，新事業前 5 年為 5%。',
      options: {
        ordinary: '一般制，以專業人士身分',
        trade: '一般制，經營商店或其他行業',
        flat15: '固定稅率 15%',
        flat5: '固定稅率 5%',
      },
    },
    it_coefficient: {
      title: '你的行業適用的所得率',
      info: '定率制按營收的一定比例計算應稅所得。專業服務為 78%，商業及餐飲為 40%，其他多數行業為 67%。',
    },
    it_letting: {
      title: '你的租金收入如何課稅？',
      options: {
        flat: '固定稅率（cedolare secca）',
        agreed: '固定稅率，協定租金',
        ordinary: '與其他所得合併課稅',
      },
    },
    it_tenant: {
      title: '你的主要住所是租的嗎？',
      info: '搬遷者指過去 3 年內搬到其他大區且搬遷距離超過 100 公里的受僱者。青年指 20 至 30 歲的租客，限前 4 年。',
      options: {
        none: '否',
        free: '是，自由議定租金',
        agreed: '是，協定租金',
        moved: '是，因工作搬遷',
        young: '是，我是青年租客',
      },
    },
    it_tenant_rent: {
      title: '你一年付的租金',
    },
    it_before_2025: {
      title: '以下哪些是 2025 年之前的？',
      info: '所得超過 €75,000 時，這些不受費用上限限制。2025 年之前付的整修費用，不論哪一戶住宅都可退回一半。',
      options: {
        mortgage: '購屋貸款',
        insurance: '你的人壽保險或意外險',
        renovation: '你付的整修費用',
      },
    },
    it_spouse: {
      title: '你的配偶所得不超過 €2,840.51 嗎？',
    },
    it_family: {
      title: '你扶養的家人',
      info: '24 歲以下子女的所得上限為 €4,000，超過 24 歲為 €2,840.51。年滿 30 歲的身心障礙子女請併入 21 至 29 歲組。父母須與你同住且收入微薄。海外親屬僅限歐盟或歐洲經濟區公民。',
    },
    it_whole: {
      title: '你全額申報子女減免嗎？',
      info: '父母可各申報一半，或由所得較高的一方全額申報。',
    },
    pt_place: {
      title: '你住在哪裡？',
      options: {
        mainland: '葡萄牙本土',
      },
    },
    pt_town_rate: {
      title: '市鎮保留的稅款比例',
      info: '市鎮最多可保留 5%，也可退還其中一部分。請到 Portal das Finanças 查看比例，5% 表示不退還。',
    },
    pt_filing: {
      title: '你如何報稅？',
      info: '夫妻每年都可以選擇報稅方式。',
      options: {
        single: '單身',
        joint: '與配偶聯合報稅',
        separate: '已婚，分開報稅',
      },
    },
    pt_age: {
      title: '你在 1 月 1 日的年齡',
    },
    pt_jovem: {
      title: 'IRS Jovem',
      info: '限 35 歲以下且未併入父母申報戶者。請計算你有自己工作所得的年數。不能與針對遷居葡萄牙者的制度並用。',
      options: {
        none: '否',
        first: '第 1 年',
        second: '第 2 至 4 年',
        fifth: '第 5 至 7 年',
        eighth: '第 8 至 10 年',
      },
    },
    pt_trade: {
      title: '你經營哪一類生意？',
      options: {
        professions: '列入清單的專業服務',
        services: '其他服務',
        sales: '銷售、餐飲或旅宿',
      },
    },
    pt_started: {
      title: '開業第幾年',
      options: {
        first: '第 1 年',
        second: '第 2 年',
        later: '第 3 年起',
      },
    },
    pt_lease: {
      title: '你出租哪類房屋？',
      options: {
        moderate: '住宅，月租不超過 €2,300',
        usual: '住宅，其他租金',
        five: '住宅，租期 5 年以上',
        ten: '住宅，租期 10 年以上',
        twenty: '住宅，租期 20 年以上',
        other: '非住宅',
      },
    },
    pt_disability: {
      title: '核定的身心障礙程度',
      options: {
        none: '無或低於 60%',
      },
    },
    pt_spouse_disability: {
      title: '配偶核定的身心障礙程度',
      options: {
        none: '無或低於 60%',
      },
    },
    pt_family: {
      title: '家戶成員',
      info: '25 歲以下且收入不超過最低工資的子女，以及與你同住且領取最低年金的父母。',
    },
    pt_lone_parent: {
      title: '你是單親家庭嗎？',
    },
    id_method: {
      title: '你的營業所得如何課稅？',
      info: 'Norma 和 0.5% 稅率適用於年銷售額不超過 Rp48 億者。採 Norma 須在當年 3 月 31 日前通知 DJP。0.5% 稅率適用於小商店和小型商家的銷售額超過 Rp5 億的部分，專業人士不適用。',
      options: {
        norma: 'Norma，固定所得率',
        books: '設帳，收入扣除費用',
        final: '小型企業稅，0.5%',
      },
    },
    id_norma: {
      title: '你的行業適用的 Norma 所得率',
      info: 'DJP 依職業和城市訂定的所得率。多數專業為 50%，設計和教學約為 30%。',
    },
    id_family: {
      title: '1 月 1 日時你扶養的人',
      info: '沒有收入的子女、父母或配偶的父母，最多 3 人。不含兄弟姊妹。',
    },
    ph_job: {
      title: '你的工作',
      options: {
        private: '民營公司',
        government: '政府機關',
        minimum: '領取最低工資',
      },
    },
    ph_regime: {
      title: '你的營業所得如何課稅？',
      info: '第一季選定後全年適用。銷售額超過 ₱300 萬就不能選 8%，須按一般稅率課稅，這時請選「列舉費用」。選其他兩種方式，除非已辦理 VAT 登記，否則每季還須繳 3% 的百分比稅。月租不超過 ₱15,000 的住宅免繳此稅。',
      options: {
        eight: '按銷售額的 8% 課稅',
        standard: '標準扣除額，銷售額的 40%',
        itemised: '列舉費用',
      },
    },
    pl_relief: {
      title: '你的薪資有部分免稅嗎？',
      info: '未滿 26 歲、搬回波蘭後 4 年內、育有至少 4 名子女，或超過退休年齡仍工作且未領退休金者，薪資最高可免稅 85,528 zł。',
      options: {
        none: '否',
        youth: '我未滿 26 歲',
        return: '我搬回波蘭了',
        large: '我有 4 名以上子女',
        senior: '我超過退休年齡仍在工作',
      },
    },
    pl_commutes: {
      title: '你居住和工作的市鎮不同嗎？',
      info: '僱主未因此提供津貼。',
    },
    pl_several_jobs: {
      title: '你同時有不只一份工作嗎？',
    },
    pl_regime: {
      title: '你的營業所得如何課稅？',
      options: {
        scale: '累進稅率 12% 和 32%',
        flat: '固定稅率 19%',
        lump: '按營收定率課稅（ryczałt）',
      },
    },
    pl_lump_rate: {
      title: '你的 ryczałt 稅率',
      info: '多數服務業為 8.5%，資訊科技業 12%，商業 3%，專業服務最高 17%。',
    },
    pl_disabled: {
      title: '你或你扶養的人有身心障礙證明嗎？',
      info: '領取失能年金也算。你可以為收入微薄的配偶、父母或兄弟姊妹申報。子女的情況請在下方填寫。',
    },
    pl_filing: {
      title: '你如何報稅？',
      info: '營業所得適用 19% 稅率或 ryczałt 時，兩種合併申報方式都不適用。',
      options: {
        single: '單獨報稅',
        joint: '與配偶聯合報稅',
        parent: '以單親身分申報',
      },
    },
    pl_married: {
      title: '你全年都已婚嗎？',
      info: '有一個孩子時，由你們兩人的所得決定子女減免額。',
    },
    pl_children: {
      title: '你申報減免的子女',
      info: '未滿 18 歲，或未滿 25 歲且收入微薄的學生。父母可自行決定如何分攤減免。',
    },
    se_town_rate: {
      title: '地方稅率',
      info: '依你前一年 11 月 1 日的居住地，合計市政和地區稅率。平均為 32.38%。',
    },
    se_church_rate: {
      title: '教會費',
      info: '瑞典教會會員約繳 1%。非會員請填 0。',
    },
    se_senior: {
      title: '你在 1959 年或更早出生嗎？',
    },
    se_benefits: {
      title: '傷病、育兒或失業給付',
      info: '當年從 Försäkringskassan 或你的 a-kassa 領到的稅前金額。',
    },
    se_work_pension: {
      title: '僱主有為你提繳退休金嗎？',
      info: '自己的退休儲蓄只有在僱主未提繳時，或用事業的利潤存入時，才可計入。',
    },
    se_house_fee: {
      title: '你的房屋應繳的房地產費',
      info: '請填預填申報表上你應負擔的金額。公寓請填 0。',
    },
    se_place: {
      title: '你住在哪裡？',
      info: '斯德哥爾摩的喪葬費較低。北部和內陸的部分市鎮有地區稅務減免，請查看 Skatteverket 的清單。',
      options: {
        elsewhere: '瑞典其他地方',
        stockholm: '斯德哥爾摩市',
        north: '有地區稅務減免的市鎮',
      },
    },
    no_resident: {
      title: '你以居民身分納稅嗎？',
      info: '通常在挪威住超過半年就算。適用外籍勞工 25% PAYE 制度者請選「否」，無需報稅或申報減免。',
    },
    no_north: {
      title: '你住在 Finnmark 或 Nord-Troms 嗎？',
      info: '1 月 1 日時居住在 Finnmark、Karlsøy、Kvænangen、Kåfjord、Lyngen、Nordreisa、Skjervøy 或 Storfjord。',
    },
    no_drawn: {
      title: '你獲抽中參加就業扣除額試辦計畫嗎？',
      info: '“Arbeidsfradrag for unge” 從 1991 至 2006 年出生者中隨機抽選部分人參加。Skatteetaten 會通知你。',
    },
    no_state_pension: {
      title: '你有領取國家老年年金嗎？',
      info: '包括 Nav 的老年年金（alderspensjon）或公務員 AFP。',
    },
    no_family: {
      title: '與你同住的子女',
    },
    no_halves: {
      title: '你與另一方分攤托兒費扣除額嗎？',
      info: '同住的父母共用一個上限，除非另有約定，否則各分一半。',
    },
    dk_town_rate: {
      title: '市政稅率',
      info: '請查看你的 forskudsopgørelse。2026 年平均為 25.05%。',
    },
    dk_church_rate: {
      title: '教會稅率',
      info: '國教會會員約繳 0.87%。非會員請填 0。',
    },
    dk_letting: {
      title: '你出租哪類房屋？',
      info: '出租未滿四個月時，一定金額免稅，其餘的 60% 須課稅。你不住的房產按事業所得課稅；其貸款利息填在「貸款利息」項下。',
      options: {
        platform: '透過平台出租自住房屋',
        private: '自行出租自住房屋',
        other: '非自住房屋',
      },
    },
    dk_work_pension: {
      title: '透過工作提繳的退休金',
      info: '請填薪資單上你和僱主全年的提繳總額。這會提高工作相關扣除額。',
    },
    dk_near_pension: {
      title: '你會在 15 年內達到退休年齡嗎？',
    },
    dk_born: {
      title: '出生年份',
      info: '這會決定你接近退休年齡時可享的額外扣除額。',
      options: {
        other: '其他年份',
      },
    },
    dk_pensioner: {
      title: '你有領退休金嗎？',
      info: '指領取 folkepension、førtidspension、seniorpension 或 tidlig pension。只領公司退休金或私人退休金的不算。',
    },
    dk_family: {
      title: '子女',
    },
    dk_single_parent: {
      title: '你有領取單親家庭額外子女津貼嗎？',
      info: '全年領取 “Ekstra børnetilskud”。',
    },
    tr_declared: {
      title: '你的薪資須列入申報表嗎？',
      info: '有兩位以上僱主，扣除其中一位後，其餘僱主支付的應稅薪資合計在 2026 年超過 400,000 TL（2027 年約 511,000 TL），或全部合計超過 5,300,000 TL（約 6,774,000 TL）時，須申報。',
    },
    tr_abroad: {
      title: '你有海外所得或大額股息嗎？',
      info: '那麼你須在 3 月申報這些所得。',
    },
    tr_trade: {
      title: '你經營哪一類生意？',
      info: '請勿計入按簡易方式課稅（basit usul）的利潤，以及經由預扣 15% 稅款的銀行帳戶收取的內容創作或應用程式收入：兩者都不再另外課稅。',
      options: {
        trader: '工商業',
        freelance: '自由業',
      },
    },
    tr_disability: {
      title: '身心障礙等級',
      info: '依認可的鑑定報告，你或受你扶養者喪失工作能力的比例為 80%、60% 或 40%。',
      options: {
        none: '無',
        first: '第一級',
        second: '第二級',
        third: '第三級',
      },
    },
    tr_young: {
      title: '這是你 29 歲前開辦、且在最近三年內的第一個事業嗎？',
      info: '那麼其利潤的一定部分每年免稅。',
    },
    tr_letting: {
      title: '你如何從租金收入扣除費用？',
      info: '選擇固定扣除 15% 後，兩年內不得變更。出租住宅的貸款利息不算作成本。',
      options: {
        flat: '固定扣除 15%',
        actual: '實際費用',
      },
    },
    tr_punctual: {
      title: '你已連續 3 年按時報稅並繳稅嗎？',
      info: '符合條件可抵減營業所得稅額的 5%。',
    },
    ua_trade: {
      title: '你的營業所得如何課稅？',
      info: '社會保險費（ЄСВ）另外繳納，此處不計入。第 1 組和第 2 組按地方議會可徵收的最高金額計算。',
      options: {
        group3: '單一稅，第 3 組（5% 加 1% 徵費）',
        group3vat: '單一稅，第 3 組，繳納加值稅（3% 加 1% 徵費）',
        group2: '單一稅，第 2 組（固定金額）',
        group1: '單一稅，第 1 組（固定金額）',
        general: '一般制度',
        professional: '自由職業',
      },
    },
    ua_abroad: {
      title: '你有海外所得嗎？',
      info: '那麼你須在 4 月 30 日前報稅。',
    },
    ua_work: {
      title: '誰發你的薪水？',
      info: '服役津貼（грошове забезпечення）沒有退稅。',
      options: {
        job: '雇主',
        military: '軍隊服役',
        police: '警察或救援單位',
      },
    },
    ua_displaced: {
      title: '你因戰爭流離失所、曾參戰或因戰爭致殘嗎？',
      info: '你、配偶、父母和子女在占領區以外都沒有自有住宅，也未領取住房補助，才可計入租金。',
    },
    ua_family: {
      title: '家人的人壽保險',
    },
    br_senior: {
      title: '你已年滿 65 歲且有領退休金嗎？',
      info: '從年滿 65 歲的當月起，部分退休金免稅。',
    },
    br_joint: {
      title: '你與配偶聯合報稅嗎？',
      info: '聯合報稅會將雙方所得合併適用同一張稅率表，通常分開報稅較省稅。',
    },
    br_family: {
      title: '你扶養的人',
      info: '21 歲以下的子女、24 歲以下的在學子女，以及收入微薄的父母。每人只能列入一份申報表。',
    },
    mx_letting: {
      title: '你如何從租金收入扣除費用？',
      options: {
        blind: '固定扣除 35%，無需收據',
        actual: '按實際費用扣除，須有發票',
      },
    },
    mx_pupils: {
      title: '私立學校學生',
      info: '你、配偶、父母、子女或孫子女，所得須低於 1 個年度 UMA（2026 年為 42,794.64 披索）。',
    },
    mx_family: {
      title: '由你負擔費用的家人',
    },
    in_regime: {
      title: '稅制',
      info: '預設採新制，幾乎沒有可申報的減免。按時報稅才能在申報表上選擇舊制。有事業時，選定後會一直沿用，只能退出一次。',
      options: {
        best: '採稅款較低的制度',
        new: '新制',
        old: '舊制',
      },
    },
    in_age: {
      title: '你在 3 月 31 日的年齡',
    },
    in_trade: {
      title: '你的營業所得如何課稅？',
      info: '小型事業可免設帳，按營收的固定比例計算利潤：專業服務上限為 ₹500 萬，其他行業 ₹2,000 萬；現金收款不超過 5% 時，分別為 ₹750 萬和 ₹3,000 萬。專業服務指法律、醫療、工程、建築設計、會計、技術顧問、室內設計、IT、公司秘書和電影。賺取佣金和從事代理的，須設帳。',
      options: {
        profession: '專業服務，營收的 50%',
        online: '商業，銀行收款 6%',
        cash: '商業，現金收款 8%',
        books: '設帳，營收扣除費用',
      },
    },
    in_disability: {
      title: '你有身心障礙證明嗎？',
      options: {
        none: '否',
        some: '40% 以上',
        severe: '80% 以上',
      },
    },
    in_dependant: {
      title: '你有扶養身心障礙者嗎？',
      options: {
        none: '否',
        some: '40% 以上',
        severe: '80% 以上',
      },
    },
    in_senior_spouse: {
      title: '你的配偶已年滿 60 歲嗎？',
    },
    in_senior_parents: {
      title: '你的父母中有人年滿 60 歲嗎？',
    },
    in_basic: {
      title: '本薪和物價津貼',
      info: '請填薪資單上的全年金額。填 0 時，會採用薪資的一半。',
    },
    in_hra: {
      title: '租屋津貼（HRA）',
      info: '請填全年薪資中包含的津貼。沒有請填 0，租金會依其他規定計算。',
    },
    in_metro: {
      title: '你在八大城市之一租屋嗎？',
      info: '孟買、德里、加爾各答、清奈、海德拉巴、浦那、阿默達巴德或班加羅爾。',
    },
    in_government: {
      title: '你在政府機關工作嗎？',
    },
    cn_trade: {
      title: '你有哪一類業務收入？',
      info: '勞務報酬（劳务报酬）與薪資合併結算。個體工商戶（个体工商户）須另行申報，目前享有稅額減半優惠；合夥企業的合夥人和個人獨資企業的投資者，應繳稅款為所示金額的兩倍。',
      options: {
        fees: '勞務報酬',
        trader: '個體工商戶（个体工商户）',
      },
    },
    cn_rent: {
      title: '你在工作的城市租屋嗎？',
      info: '你和配偶在當地均無自有住宅，且今年都未申報房貸扣除。金額依城市而定。',
      options: {
        none: '否',
        big: '直轄市、省會或深圳等計畫單列市',
        middle: '其他戶籍人口超過 100 萬的城市',
        small: '較小的城市',
      },
    },
    cn_loan: {
      title: '你有償還首套住房貸款嗎？',
      info: '一生限一戶，最長 240 個月。雙方婚前各自購屋可各申報一半。',
      options: {
        none: '否',
        full: '是，我全額申報',
        half: '是，我們各申報一半',
      },
    },
    cn_study: {
      title: '你正在進修嗎？',
      info: '學位課程最多計 48 個月，證照只計取得當年。',
      options: {
        none: '否',
        degree: '學位課程',
        certificate: '專業證照',
        both: '兩者皆有',
      },
    },
    cn_let: {
      title: '你出租哪類房產？',
      options: {
        home: '住宅',
        shop: '店面、辦公室或車位',
      },
    },
    cn_months: {
      title: '{{year}} 年不能計入的月數',
      info: '各項都按月計算：房租從租約開始的當月起，貸款從首次還款的當月起，子女從出生的當月起，父母從年滿 60 歲的當月起。全年都符合則填 0。',
    },
    cn_children: {
      title: '子女（從出生到全日制就學結束）',
      info: '含博士班。父母可由一方全額申報，或各申報一半。',
    },
    cn_elders: {
      title: '你的父母中有人年滿 60 歲嗎？',
    },
    cn_siblings_question: {
      title: '還有誰一起扶養他們？',
      info: '這裡按人數均分。你們也可約定其他比例，每人每月最多 ¥1,500。',
    },
    nz_supported: {
      title: '你有領取福利給付或 NZ Super，或你和伴侶其中一人有領取 Working for Families 嗎？',
      info: '退伍軍人年金比照 NZ Super。上述情況均不適用獨立工作者稅額抵減。這裡未估算 Working for Families 本身的金額。',
    },
    nz_childcare: {
      title: '你有為 5 歲以下子女支付托兒費嗎？',
      info: '限持照幼兒教育中心或 kōhanga reo。',
    },
    nz_partner_income: {
      title: '伴侶的年收入',
      info: 'FamilyBoost 依家戶所得計算。沒有則填 0。',
    },
    jp_single_parent: {
      title: '你獨自扶養子女嗎？',
      info: '子女不限年齡，所得不超過 ¥62 萬，且你沒有以夫妻關係同居的伴侶。',
    },
    au_pension: {
      title: '你有領取 Age Pension 嗎？',
      info: '若只是因所得或資產超標而未能領取，也算符合資格。這會影響高齡者稅額抵減和健保費回扣。',
      options: {
        paid: '有，我正在領取',
        qualify: '沒有，但我符合資格',
        no: '沒有，也不符合資格',
      },
    },
    au_partner_senior: {
      title: '你的伴侶也符合 Age Pension 資格嗎？',
      info: '這樣伴侶未用完的高齡者稅額抵減就能轉給你。',
    },
    es_loyal_giver: {
      title: '前兩年你每年都捐給同樣的機構，且金額相同嗎？',
      info: '那麼超過 €250 的捐款，45% 可抵減你的稅款，而不是 40%。',
    },
    es_disability: {
      title: '你有身心障礙證明嗎？',
      options: {
        none: '否',
        some: '33% 至 64%',
        help: '33% 至 64%，且需要協助',
        severe: '65% 以上',
      },
    },
    es_spouse_age: {
      title: '配偶在 12 月 31 日的年齡',
    },
    es_spouse_disability: {
      title: '你的配偶有身心障礙證明嗎？',
      options: {
        none: '否',
        some: '33% 至 64%',
        help: '33% 至 64%，且需要協助',
        severe: '65% 以上',
      },
    },
    es_disabled_family: {
      title: '其中有人有身心障礙嗎？',
    },
    no_drawing: {
      title: '你領取的比例是多少？',
      info: '請查看 Nav 的 uttaksgrad。',
    },
    us_spouse_age: {
      title: '配偶在 12 月 31 日的年齡',
    },
    id_marital: {
      title: '1 月 1 日的婚姻狀況',
      info: '妻子只有一位僱主時，薪資扣繳後即已完稅。若經營事業或有多位僱主，須合併計入她的所得。因夫妻財產分開（PH）或妻子自己選擇（MT）而各自申報時，按雙方的總所得計算一筆稅款，再依所得比例分攤。',
      options: {
        single: '單身',
        apart: '已婚，不合併配偶所得',
        wife: '已婚女性，僅計本人薪資',
        added: '已婚，夫妻所得合併申報',
        split: '已婚，夫妻各自申報',
      },
    },
    id_spouse_net: {
      title: '配偶的全年淨所得',
      info: '減去職務費用和退休金提繳後的金額，請看配偶自己的申報表。',
    },
    id_spouse_pay: {
      title: '另一筆收入來自受僱工作嗎？',
      info: '營業收入請選「否」，並填寫利潤。',
    },
    id_borne: {
      title: '政府有替你負擔薪資所得稅嗎？',
      info: '2026 年的 PPh 21 DTP 適用於紡織、成衣、製鞋、皮革、家具和觀光業，月薪上限為 Rp1,000 萬。',
    },
    se_born_1959: {
      title: '你在 1959 年出生嗎？',
      info: '這樣你的事業在 2026 年須繳全額保費。若全年都領取全額國家年金，請選「否」。',
    },
    tr_high_income: {
      title: '你的總收入超過租金免稅的所得上限嗎？',
      info: '稅前上限在 2026 年為 1,500,000 TL，2027 年約為 1,917,000 TL。薪資、利息和退休金也要計入。',
    },
    vn_trade: {
      title: '你經營哪一類生意？',
      options: {
        services: '服務業',
        goods: '銷售商品',
        production: '生產或運輸',
        digital: '數位內容、物品出租或代理佣金',
        other: '其他',
      },
    },
    ca_oas: {
      title: '你領取的老年保障金',
      info: 'T4A(OAS) 的第 18 欄金額。也請填入其他所得。淨所得 2026 年超過 $95,323、2027 年超過 $97,801 時，須退還一部分。',
    },
    ie_spouse_65: {
      title: '你的配偶已年滿 65 歲嗎？',
    },
    ie_bereaved: {
      title: '你在哪一年喪偶？',
      info: '育有子女者可在喪偶後 5 年額外抵減稅款。',
      options: {
        longer: '超過 5 年前',
        same: '{{year}} 年',
        one: '前 1 年',
        two: '前 2 年',
        three: '前 3 年',
        four: '前 4 年',
        five: '前 5 年',
      },
    },
    it_bonus_paid: {
      title: '僱主有加發低薪補貼嗎？',
      info: '請查看薪資單上的 “Trattamento integrativo” 和 “somma aggiuntiva”。家事工作者若僱主未扣繳稅款，可透過報稅領取。',
    },
    ie_welfare: {
      title: '國家年金或其他須課稅的福利',
      info: '全年金額。須課稅，但免繳 USC 和 PRSI。',
    },
    ie_part_time: {
      title: '這些課程都是兼讀制嗎？',
    },
  },
  options: {
    single: '單身',
    married: '已婚',
    divorced: '離婚',
    widowed: '喪偶',
    salary: '薪資',
    business: '生意或自由業',
    rental: '租金',
    investment: '股息與利息',
  },
  counts: {
    child_under: '未滿 {{age}} 歲',
    child_between: '{{from}} 至 {{to}} 歲',
    child_disabled: '有身心障礙',
    hk_children_older: '較年長的子女',
    hk_children_young: '本課稅年度或上一課稅年度出生',
    hk_parents60_home: '年滿 60 歲的父母，與你同住',
    hk_parents60: '年滿 60 歲的父母，沒有同住',
    hk_parents55_home: '55 至 59 歲的父母，與你同住',
    hk_parents55: '55 至 59 歲的父母，沒有同住',
    hk_siblings: '未婚兄弟姊妹',
    hk_care_homes: '由你支付院舍住宿照顧開支的父母',
    hk_disabled_dependants: '上述人士中的傷殘人士',
    hk_insured: '受保人',
    dependants: '受扶養人',
    kr_children_older: '2016 年或之前出生',
    kr_children_younger: '2017 年起出生',
    kr_newborns: '本課稅年度出生或收養',
    kr_parents: '年滿 60 歲的父母或兄弟姊妹',
    kr_seniors: '上述人士及你本人中年滿 70 歲者',
    kr_disabled: '上述人士及你本人中有身心障礙或重病者',
    kr_university: '就讀大學的家人（不論所得）',
    th_children_first: '子女',
    th_children_later: '2018 年起出生的第 2 名及以後的子女',
    th_parents: '父母',
    th_disabled_people: '你照顧的身心障礙者',
    jp_elders: '年滿 70 歲',
    jp_elders_home: '與你同住且年滿 70 歲的父母',
    jp_disabled: '身心障礙',
    jp_severe: '重度身心障礙',
    jp_severe_home: '與你同住的重度身心障礙親屬',
    tw_preschool: '6 歲以下子女',
    tw_minors: '7 至 17 歲子女',
    tw_students: '就讀大專以上院校的子女',
    tw_others: '父母及其他受扶養親屬',
    tw_over70: '父母和祖父母中年滿 70 歲的人',
    tw_disabled: '上述親屬及你本人中領有身心障礙證明者',
    tw_in_care: '上述親屬及你本人中需長期照顧者',
    gb_children: '子女',
    ie_courses: '由你支付學費的高等教育課程',
    ie_incapacitated: '永久喪失自理能力的子女',
    ie_relatives: '你扶養的親屬',
    ie_insured_children: '由僱主支付健康保險的子女',
    ie_blind: '你或配偶失明',
    us_in_care: '接受日托的未滿 13 歲或身心障礙子女',
    us_dependents: '其他受扶養人',
    us_students: '就讀大學前 4 年的學生',
    us_blind: '你或配偶失明',
    au_children: '受扶養子女',
    au_uncovered: '沒有私人住院保險的月數',
    ca_disabled_children: '其中享有身心障礙稅額抵減者',
    de_children: '你為其領取兒童津貼的子女',
    de_under_14: '其中未滿 14 歲者',
    de_students: '在外居住並接受職業訓練的成年子女',
    de_relatives: '你出錢扶助的生活困難親屬',
    fr_children: '與你同住的子女',
    fr_shared: '共同監護的子女',
    fr_under_6: '其中在 1 月 1 日未滿 6 歲者',
    fr_disabled: '你或家中其他持有身心障礙證明者',
    fr_elders: '你或配偶超過 65 歲或有身心障礙',
    fr_adults: '你扶養但未列入申報戶的成年子女',
    es_children: '子女',
    es_under_3: '其中未滿 3 歲者',
    es_parents_65: '65 至 74 歲的父母',
    es_parents_75: '年滿 75 歲的父母',
    es_disabled_children: '子女，33% 至 64%',
    es_severe_children: '子女，65% 以上',
    es_disabled_parents: '父母，33% 至 64%',
    es_severe_parents: '父母，65% 以上',
    it_parents: '與你同住的父母或祖父母',
    pt_shared: '其中與另一方家長各住一半時間的子女',
    pt_parents: '與你同住的父母或祖父母',
    pt_disabled_family: '其中身心障礙程度達 60% 以上者',
    pl_children: '子女',
    no_special: '年滿 12 歲且需特殊照護者',
    dk_supported: '未同住且由你支付扶養費的子女',
    ua_insured: '你為其支付人壽保險或退休金的配偶、父母或子女',
    br_pupils: '你本人和由你支付學費的受扶養人，包括依法院命令支付的',
    mx_kindergarten: 'Preescolar',
    mx_primary: 'Primaria',
    mx_secondary: 'Secundaria',
    mx_technical: 'Profesional técnico',
    mx_high: 'Bachillerato',
    mx_relatives: '配偶、父母、祖父母、子女或孫子女中所得微薄者',
    cn_whole: '由我全額申報',
    cn_shared: '雙方各申報一半',
    cn_siblings: '兄弟姊妹',
    cn_months_home: '沒有房租或貸款的月數',
    cn_months_study: '沒有就讀學位課程的月數',
    cn_months_child: '子女出生前的月數',
    cn_months_elder: '父母年滿 60 歲前的月數',
    ca_infirm: '因疾病或身心障礙而依賴你、收入較低的成年親屬',
  },
  groups: {
    kr_retirement: {
      title: '退休儲蓄與 IRP',
      allowed: '你自行存入退休儲蓄帳戶或 IRP 的款項',
      not_allowed: '僱主提繳的部分\n配偶的帳戶',
    },
    th_retirement: {
      title: '退休儲蓄',
      allowed: '公積金、GPF、RMF 及 National Savings Fund\n剩餘額度可用於年金保險',
      not_allowed: '僱主提繳的款項\n另有上限的 Thai ESG',
    },
    th_life: {
      title: '人壽與健康保險',
      allowed: '你的人壽保險與健康保險共用同一上限',
      not_allowed: '子女的保單\n醫療費用',
    },
    mx_general: {
      title: '一般上限',
      allowed: '醫療費、眼鏡、健康保險、房貸利息、校車費、喪葬費及捐款共用此上限',
      not_allowed: '學費、退休儲蓄及身心障礙相關費用各有上限',
    },
    tr_schooling: {
      title: '教育與醫療',
      allowed: '兩項合計上限為申報所得的 10%',
      not_allowed: '另有上限的保險費',
    },
  },
  lines: {
    hk_basic: {
      title: '基本免稅額',
      allowed: '所有須就香港薪俸收入課稅的人士',
    },
    hk_married: {
      title: '已婚人士免稅額',
      allowed: '配偶沒有薪俸收入\n合併評稅的夫婦',
    },
    hk_child: {
      title: '子女免稅額',
      allowed: '未滿 18 歲的未婚子女\n接受全日制教育者可至 24 歲\n首兩個課稅年度的免稅額加倍',
    },
    hk_single_parent: {
      title: '單親免稅額',
      allowed: '獨力或主力照顧你申索子女免稅額的子女',
    },
    hk_parent: {
      title: '供養父母及供養祖父母或外祖父母免稅額',
      allowed: '居於香港，年滿 55 歲\n與你同住可獲雙倍免稅額',
    },
    hk_sibling: {
      title: '供養兄弟姊妹免稅額',
      allowed: '未婚並主要由你照顧，年齡規定與子女相同',
    },
    hk_disabled: {
      title: '傷殘人士免稅額',
      allowed: '符合資格申領傷殘津貼的人士',
    },
    hk_disabled_dependant: {
      title: '傷殘受養人免稅額',
      allowed: '你已為其申索免稅額且符合資格申領傷殘津貼的家人',
    },
    hk_education: {
      title: '個人進修開支',
      allowed: '認可機構開辦的工作相關課程學費\n取得工作所需資格的考試費',
      not_allowed: '興趣班及私人補習費\n僱主或基金已發還的費用',
    },
    hk_rent: {
      title: '住宅租金',
      allowed: '按已加蓋印花的租約就主要居所支付的租金\n租金已包括的管理費',
      not_allowed: '公共房屋\n業主是你的家人或你擁有的公司',
    },
    hk_home_loan: {
      title: '居所貸款利息',
      allowed: '你就自住居所分擔的貸款利息\n合共最多 20 個課稅年度',
      not_allowed: '償還的貸款本金\n入住前的利息',
    },
    hk_mpf: {
      title: '強積金強制性供款',
      allowed: '你本人 5% 的強制性供款\n以相同金額為上限的職業退休計劃（ORSO）供款',
      not_allowed: '僱主的 5% 供款\n一般自願性供款',
    },
    hk_vhis: {
      title: '自願醫保計劃（VHIS）保費',
      allowed: '自願醫保計劃認可產品的保費\n為配偶、子女、父母或兄弟姊妹投保的計劃',
      not_allowed: '非自願醫保計劃認可產品的醫療保障\n保單中的人壽保險部分',
    },
    hk_annuity: {
      title: '合資格年金保費及可扣稅強積金自願性供款',
      allowed: '存入你本人可扣稅自願性供款（TVC）帳戶的款項\n認可延期年金的保費',
      not_allowed: '一般強積金自願性供款\n未獲認可的年金',
    },
    hk_care_home: {
      title: '長者住宿照顧開支',
      allowed: '香港持牌安老院舍的住宿、膳食及護理費用',
      not_allowed: '經院舍收取的醫療費用\n你同時申索供養父母免稅額的父母',
    },
    hk_fertility: {
      title: '輔助生育服務開支',
      allowed: '在香港持牌中心接受體外受精及相關檢查和藥物治療的費用，須有中心簽署的證明',
      not_allowed: '在香港以外接受的治療\n非因醫療理由冷凍卵子',
    },
    hk_work_costs: {
      title: '受僱工作的支出及開支',
      allowed: '工作規定須繳付的一個專業團體的會費\n清洗工作規定須穿着的制服的費用',
      not_allowed: '上下班交通費\n僱主已發還的開支',
    },
    hk_let_interest: {
      title: '為賺取租金收入而支付的貸款利息',
      allowed: '購入出租住宅的貸款利息',
      not_allowed: '空置或自住月份的利息\n償還的貸款本金',
    },
    hk_rental_expense: {
      title: '差餉及不能追回的租金',
      allowed: '你以業主身分繳付的差餉\n已不能追回的租金',
      not_allowed: '修葺及管理費，租金已扣除五分之一作此用途',
    },
    hk_donations: {
      title: '認可慈善捐款',
      allowed: '捐給稅務局名單上的慈善機構或捐給政府作慈善用途的款項',
      not_allowed: '獎券、表演及義賣會門票\n全年合計少於 HK$100 的捐款',
    },
    vn_self: {
      title: '本人扣除額',
      allowed: '有薪資收入的居民均可扣除全年金額',
    },
    vn_dependants: {
      title: '受扶養人',
      allowed: '每名已登記的受扶養人均可扣除全年金額',
    },
    vn_insurance: {
      title: '強制保險',
      allowed: '從薪資扣繳的社會、健康及失業保險費',
      not_allowed: '僱主負擔的部分',
    },
    vn_medical: {
      title: '醫療費',
      allowed: '你或受扶養人在越南接受的、列入健康保險清單的治療\n須有發票及醫院費用明細',
      not_allowed: '清單以外的治療，或海外治療\n保險或僱主支付的部分\n由僱主代辦結算的申報案件',
    },
    vn_tuition: {
      title: '學費',
      allowed: '幼兒園至大學的學費或職業訓練課程費用\n限你或受扶養人的費用，須有發票',
      not_allowed: '海外學校及學費以外的費用\n由僱主代辦結算的申報案件',
    },
    vn_pension_life: {
      title: '退休金與人壽保險',
      allowed: '自願投保的退休年金保險及壽險保費\n僱主為你繳納的金額也計入上限',
      not_allowed: '醫療保障及儲蓄型商品',
    },
    vn_voluntary_insurance: {
      title: '自願參加的公辦保險',
      allowed: '自行投保的自願性社會保險或健康保險\n執業所需的責任保險',
      not_allowed: '私人健康保險\n政府負擔的部分',
    },
    vn_charity: {
      title: '捐款',
      allowed: '政府認可的慈善及助學基金\n兒童、身心障礙者或長者安置機構',
      not_allowed: '直接捐給個人的款項',
    },
    vn_hardship: {
      title: '災害與重大疾病',
      allowed: '火災、水災或意外事故後的修繕費\n經稅務機關核准的指定重大疾病治療費',
      not_allowed: '已申報為醫療費的支出\n保險理賠的部分',
    },
    kr_employment: {
      title: '薪資所得扣除額',
      allowed: '有薪資收入者均按薪資級距扣除',
    },
    kr_people: {
      title: '你和家人',
      allowed: '你本人及收入微薄的配偶、父母和子女\n年滿 70 歲者、身心障礙者或單親家長可多扣除',
    },
    kr_family_credit: {
      title: '子女與婚姻',
      allowed: '2016 年或之前出生的子女\n當年生育、收養或結婚，且依法可抵減稅款者',
    },
    kr_pension: {
      title: '國民年金',
      allowed: '薪資證明上你自行負擔的部分',
      not_allowed: '僱主負擔的部分',
    },
    kr_social: {
      title: '健康與就業保險',
      allowed: '你自行負擔的健康、長期照護及就業保險費',
      not_allowed: '僱主負擔的部分',
    },
    kr_credit_card: {
      title: '信用卡',
      allowed:
        '日常消費超過薪資四分之一的部分\n收入微薄的配偶、父母和子女的刷卡消費\n2027 年起，公車、地鐵及火車費用也計入',
      not_allowed: '水電瓦斯費、稅款及新車\n學費、海外消費或兄弟姊妹的刷卡消費',
    },
    kr_debit_card: {
      title: '簽帳金融卡與現金收據',
      allowed:
        '簽帳金融卡消費及取得現金收據（현금영수증）的現金消費\n2027 年起，公車、地鐵及火車費用也計入',
      not_allowed: '水電瓦斯費、稅款及新車\n已計入房租或保險費的支出',
    },
    kr_culture: {
      title: '文化與運動',
      allowed: '書籍、電影、表演及博物館門票\n健身房及游泳池入場費',
      not_allowed:
        '課程及私人教練費\n已計入上述刷卡消費的購書費\n2026 年薪資超過 ₩7,000 萬者不適用較高扣除率',
    },
    kr_market: {
      title: '傳統市場',
      allowed: '在已登記的傳統市場購物的支出',
      not_allowed: '超市和網路商店',
    },
    kr_transport: {
      title: '大眾運輸',
      allowed: '公車、地鐵及火車',
      not_allowed: '計程車及機票',
    },
    kr_housing_savings: {
      title: '住宅申購儲蓄',
      allowed: '存入 주택청약종합저축 帳戶的款項',
      not_allowed: '提前結清的帳戶\n家戶有自有住宅或薪資超過 ₩7,000 萬',
    },
    kr_jeonse: {
      title: '全租房（Jeonse）貸款',
      allowed: '租屋押金貸款的還本及利息支出',
      not_allowed: '入住超過 3 個月後才辦理的貸款',
    },
    kr_mortgage: {
      title: '房貸利息',
      allowed: '你為唯一自有住宅申辦的貸款利息',
      not_allowed:
        '償還的貸款本金\n第二戶住宅或超過房價上限的住宅\n2027 年起，為非自住住宅新申辦的貸款',
    },
    kr_rent: {
      title: '每月房租',
      allowed:
        '你登記居住的公寓、商住兩用套房或考試院的房租\n以轉帳紀錄和租約為憑\n2027 年起青年受僱者為 17%，這裡不計入',
      not_allowed:
        '押金\n薪資超過 ₩8,000 萬或各類所得合計超過 ₩7,000 萬\n面積超過 85 平方公尺，且官方定價也超過 ₩4 億的住宅\n已計入刷卡消費的租金',
    },
    kr_umbrella: {
      title: 'Yellow Umbrella',
      allowed: '自僱者繳入 노란우산 的款項',
      not_allowed: '替他人繳納的款項',
    },
    kr_growth_fund: {
      title: '國民成長基金',
      allowed: '2026 年 5 月起存入 국민성장펀드 帳戶的款項',
      not_allowed: '3 年內提領的款項\n近 3 年中任何一年利息和股息超過 ₩2,000 萬的人',
    },
    kr_medical_self: {
      title: '本人、年滿 65 歲者及幼兒醫療費',
      allowed:
        '你本人、65 歲以上者、1 月 1 日未滿 6 歲的子女或身心障礙親屬的醫院費和藥費\n眼鏡和月子中心費用，各有上限',
      not_allowed: '保險理賠的部分\n美容手術及保健食品',
    },
    kr_medical_family: {
      title: '其他家人的醫療費',
      allowed: '配偶、子女及其他受扶養人的就醫和藥品費',
      not_allowed: '保險理賠的部分\n美容手術及保健食品',
    },
    kr_fertility: {
      title: '不孕症治療',
      allowed: '不孕症治療及處方藥費',
      not_allowed: '政府計畫支付的費用',
    },
    kr_education_self: {
      title: '本人教育費',
      allowed: '大學、研究所及認可的職業訓練費用\n本人學貸還款',
      not_allowed: '語言及興趣課程\n僱主支付的部分',
    },
    kr_education_school: {
      title: '學校與學前教育',
      allowed: '學費、餐費和制服費，每名子女各有上限\n學前教育費及低齡兒童的藝術或體育課程費',
      not_allowed: '中小學生的補習班費用',
    },
    kr_education_university: {
      title: '家人大學學費',
      allowed: '子女、配偶或兄弟姊妹的學費，不論他們的所得',
      not_allowed: '家人的研究所學費\n獎學金或學生本人的學貸支付的部分',
    },
    kr_insurance: {
      title: '保險',
      allowed: '你或受扶養人的壽險、意外險及車險',
      not_allowed: '儲蓄險\n為非受扶養人投保的保單',
    },
    kr_pension_savings: {
      title: '退休儲蓄',
      allowed: '你存入 연금저축 帳戶的款項',
      not_allowed: '配偶的帳戶',
    },
    kr_irp: {
      title: '退休帳戶（IRP）',
      allowed: '你本人繳入 IRP 或 DC 計畫的款項\n2027 年起青年受僱者為 15%，這裡不計入',
      not_allowed: '僱主負擔的部分',
    },
    kr_donations: {
      title: '捐款',
      allowed: '捐給已登記慈善機構的款項及工會會費',
      not_allowed: '宗親會及校友聚會',
    },
    kr_hometown: {
      title: '故鄉捐款',
      allowed: '你本人捐給居住地以外市鎮的款項\n2027 年起，捐給部分地區可享較高抵減，這裡不計入',
      not_allowed: '以他人名義捐款',
    },
    kr_political: {
      title: '政治獻金',
      allowed: '你本人捐給政黨或其後援會基金的款項',
      not_allowed: '公司捐款',
    },
    th_expenses: {
      title: '受僱費用',
      allowed: '薪資和自由工作者的酬勞均可扣除一半，設有上限',
    },
    th_senior: {
      title: '年滿 65 歲或有身心障礙',
      allowed: '優先從所得扣除',
    },
    th_self: {
      title: '個人免稅額',
      allowed: '所有報稅者',
    },
    th_spouse: {
      title: '配偶',
      allowed: '沒有收入或與你聯合報稅的合法配偶',
    },
    th_children: {
      title: '子女',
      allowed: '2018 年起出生的第 2 名及以後的子女可多扣除',
    },
    th_parents: {
      title: '父母',
      allowed: '年滿 60 歲且收入微薄，父母各限申報一次',
    },
    th_disabled: {
      title: '身心障礙受扶養人',
      allowed: '身心障礙證明上登載你為照顧者的人',
    },
    th_social: {
      title: '社會保險',
      allowed: '你依第 33、39 或 40 條自行繳納的保費',
      not_allowed: '僱主負擔的部分',
    },
    th_provident_fund: {
      title: '公積金',
      allowed: '你自行繳入公積金或私校教師基金的款項',
      not_allowed: '僱主提繳的款項',
    },
    th_life: {
      title: '人壽保險',
      allowed: '保險期間至少 10 年的泰國保單',
      not_allowed: '附約\n每年還本金額超過保費五分之一的保單',
    },
    th_health: {
      title: '健康保險',
      allowed: '你本人的健康保險',
      not_allowed: '醫療費用\n配偶或子女的保單',
    },
    th_parents_health: {
      title: '父母的健康保險',
      allowed: '為收入微薄的父母投保的健康保險\n所有父母共用一個上限，與共同繳費的兄弟姊妹分攤',
      not_allowed: '配偶有收入時，為配偶父母投保的保險',
    },
    th_rmf: {
      title: 'RMF',
      allowed: '今年買入、持有滿 5 年且持有至年滿 55 歲的基金單位',
      not_allowed: '從公積金轉入的基金單位',
    },
    th_annuity: {
      title: '年金保險',
      allowed: '10 年以上、55 歲起給付的年金保險\n須先用完人壽保險剩餘的額度',
      not_allowed: '一般人壽保險',
    },
    th_nsf: {
      title: 'National Savings Fund',
      allowed: '你自行繳入 กอช. 的款項',
      not_allowed: '政府提撥的款項',
    },
    th_thai_esg: {
      title: 'Thai ESG',
      allowed: '最遲於 12 月 31 日買入並持有滿規定年限的基金單位',
      not_allowed: 'SSF 和一般基金',
    },
    th_mortgage: {
      title: '房貸利息',
      allowed: '以自住住宅作抵押的貸款利息\n共同借款人平均分攤',
      not_allowed: '償還的貸款本金',
    },
    th_maternity: {
      title: '產檢與生產',
      allowed: '有收據的產檢、藥品及生產費用',
      not_allowed: '社會保險或其他保險支付的部分',
    },
    th_solar: {
      title: '屋頂太陽能設備',
      allowed: '家中一套容量不超過 10 kW 的併網系統，須有 e-Tax 發票',
      not_allowed: '離網系統\n紙本發票',
    },
    th_flood_home: {
      title: '水災後房屋修繕',
      allowed: '5 月 15 日起在公告災區因水災支出的修繕費和材料費',
      not_allowed: '非固定式家具和家電\n公告災區以外的損害',
    },
    th_flood_car: {
      title: '水災後車輛維修',
      allowed: '5 月 15 日起在公告災區因水災支出的汽機車維修費',
      not_allowed: '公告災區以外的損害',
    },
    th_new_home: {
      title: '新建住宅',
      allowed:
        '2024 年 4 月 9 日至 2025 年 12 月 31 日付給已登記 VAT 的營造業者的款項，在房屋完工的那一年計入\n只計整百萬的部分',
      not_allowed: '2026 年 1 月起支付的款項\n在上述期間以外動工的工程，以及翻修',
    },
    th_art: {
      title: '泰國藝術品',
      allowed: '國家藝術家、Silpathorn 藝術家或已登記藝術家的視覺藝術作品，須有稅務發票',
      not_allowed: '其他藝術家的作品及紀念品',
    },
    th_political: {
      title: '政黨捐款',
      allowed: '泰國公民捐給已登記政黨的款項\n2027 年起，僅限透過 e-Donation 捐款',
      not_allowed: '公司捐款',
    },
    th_donations_double: {
      title: '可加倍扣除的捐款',
      allowed: '學校、大學、公立醫院、體育團體及指定基金會\n僅限透過 e-Donation 捐款',
      not_allowed: '已計入下方項目的捐款',
    },
    th_donations: {
      title: '其他捐款',
      allowed: '透過 e-Donation 捐給寺廟、基金會及慈善機構的款項',
      not_allowed: '這些機構自 2026 年 1 月起開立的紙本收據\n沒有收入的配偶所捐的款項',
    },
    jp_employment: {
      title: '薪資所得扣除額',
      allowed: '有薪資收入者均按級距扣除',
    },
    jp_basic: {
      title: '基本扣除額',
      allowed: '人人適用，所得越高扣除額越低',
    },
    jp_spouse: {
      title: '配偶',
      allowed: '合法配偶薪資微薄，且你本人的所得不超過 ¥1,000 萬',
    },
    jp_relatives: {
      title: '受扶養親屬',
      allowed: '年滿 16 歲且收入微薄的親屬\n19 至 22 歲及年滿 70 歲者可多扣除',
    },
    jp_disability: {
      title: '身心障礙',
      allowed:
        '你本人，或薪資不超過 ¥136 萬、受你扶養的配偶或親屬\n須有身心障礙證明；年滿 65 歲者，經市町村認定也可以',
    },
    jp_alone: {
      title: '單親或寡婦',
      allowed: '獨自扶養子女者或寡婦，所得不超過 ¥500 萬',
    },
    jp_working_student: {
      title: '工讀生',
      allowed: '自己有少量收入的學生',
    },
    jp_social: {
      title: '社會保險',
      allowed: '你繳納的年金、健康、照護及就業保險費\n由你繳納的家人保費也可計入',
      not_allowed: '從親屬年金扣繳的保費',
    },
    jp_ideco: {
      title: 'iDeCo',
      allowed: '當年 1 至 12 月從你帳戶扣繳的本人提繳款',
      not_allowed: '繳入配偶 iDeCo 的款項\n僱主提繳的款項，這也會降低你本人的上限',
    },
    jp_mutual_aid: {
      title: '小型企業互助金',
      allowed: '你自行繳入小規模企業共済的款項',
      not_allowed: '替他人繳納的款項',
    },
    jp_life: {
      title: '人壽保險',
      allowed: '2012 年起簽約，依保險公司證明所列的保費',
      not_allowed: '已領取的保單紅利\n保險期間未滿 5 年的儲蓄險',
    },
    jp_life_medical: {
      title: '醫療與照護保險',
      allowed: '2012 年起簽約的住院險、癌症險及照護險',
      not_allowed: '應填在上方的公共健康保險',
    },
    jp_life_pension: {
      title: '私人年金保險',
      allowed: '含年金附約（税制適格特約）的保單',
      not_allowed: '沒有該附約的變額年金',
    },
    jp_earthquake: {
      title: '地震保險',
      allowed: '自住住宅和個人物品的保障',
      not_allowed: '火險部分',
    },
    jp_medical: {
      title: '醫療費',
      allowed: '同住家人的治療、處方藥及牙科費用\n搭火車或公車就醫的車資',
      not_allowed: '健檢及維他命\n汽油和停車費',
    },
    jp_self_medication: {
      title: '自行用藥',
      allowed: '在藥局購買且標明適用本制度的藥品',
      not_allowed: '與醫療費同時申報，兩者只能擇一\n當年未接受健檢也未接種疫苗',
    },
    jp_casualty: {
      title: '災害與失竊',
      allowed: '扣除保險理賠後的災害或失竊損失',
      not_allowed: '詐騙\n度假屋及貴重物品',
    },
    jp_donations: {
      title: '故鄉納稅與其他捐贈',
      allowed: '故鄉納稅及捐給認可機構的款項\n故鄉納稅大多用於抵減次年住民稅，這裡未列入',
      not_allowed: '未報稅時適用一站式制度的捐款\n為取得入學資格而支付的款項',
    },
    jp_npo: {
      title: '捐給認證非營利組織',
      allowed: '捐給認證非營利組織及公益團體，且抵減稅額比扣除所得更省稅',
      not_allowed: '故鄉納稅\n已計入上方項目的捐款',
    },
    jp_home_loan: {
      title: '住宅貸款稅額抵減',
      allowed: '貸款機構證明上的年底貸款餘額\n未抵減完的部分可抵減住民稅，這裡未列入',
      not_allowed: '向家人借款或貸款期間未滿 10 年\n當年未住在該住宅',
    },
    tw_interest: {
      title: '銀行存款利息',
      allowed: '銀行存款的稅前利息',
      not_allowed: '郵政存簿儲金利息\n已就源扣繳的債券及票券利息',
    },
    tw_dividends: {
      title: '股利及盈餘',
      allowed: '國內公司分配的稅前股利及盈餘',
      not_allowed: '海外股利',
    },
    tw_exemption: {
      title: '免稅額',
      allowed: '納稅義務人、配偶及每一受扶養親屬\n年滿 70 歲者及自己的未成年子女可加計免稅額',
    },
    tw_standard: {
      title: '標準扣除額',
      allowed: '列舉扣除額未超過標準扣除額者',
    },
    tw_salary: {
      title: '薪資所得特別扣除額',
      allowed: '每一有薪資所得者',
    },
    tw_savings: {
      title: '儲蓄投資特別扣除額',
      allowed: '全戶的銀行存款利息',
    },
    tw_disability: {
      title: '身心障礙特別扣除額',
      allowed: '申報戶內領有身心障礙證明者',
    },
    tw_preschool: {
      title: '幼兒學前特別扣除額',
      allowed: '自己 6 歲以下的子女，第 2 名起扣除額較高',
    },
    tw_care: {
      title: '長期照顧特別扣除額',
      allowed:
        '長照需要等級第 2 至 8 級且使用長照服務、入住住宿式服務機構達 90 日，或符合聘僱外籍家庭看護工資格\n有所得適用 20% 以上稅率，或股利按 28% 分開計稅即不適用',
    },
    tw_living: {
      title: '基本生活費差額',
      allowed: '基本生活費總額超過其他各項扣除額合計數的部分',
    },
    tw_rent: {
      title: '房屋租金支出特別扣除額',
      allowed: '本人或就學子女租屋自住的租金\n宿舍費',
      not_allowed: '接受租金補貼的部分\n供營業使用或位於國外的房屋',
    },
    tw_tuition: {
      title: '教育學費特別扣除額',
      allowed: '子女就讀國內外大專以上院校的學費',
      not_allowed: '本人或配偶的學費\n空中大學，以及五年制專科學校前 3 年的學費\n政府已補助的部分',
    },
    tw_social: {
      title: '全民健保費、勞保費（列舉扣除額）',
      allowed: '你、配偶、父母和子女的全民健康保險費、勞工保險費及國民年金保險費',
      not_allowed: '雇主負擔的部分',
    },
    tw_insurance: {
      title: '人身保險費（列舉扣除額）',
      allowed: '人壽保險、醫療保險及傷害保險費，每一被保險人各有上限',
      not_allowed: '汽車及住宅保險費\n以兄弟姊妹為被保險人的保單',
    },
    tw_medical: {
      title: '醫藥及生育費（列舉扣除額）',
      allowed: '申報戶成員至公立醫院或全民健康保險特約醫療院所就醫的費用',
      not_allowed: '受有保險給付的部分\n美容醫療及產後護理之家費用',
    },
    tw_mortgage: {
      title: '自用住宅購屋借款利息（列舉扣除額）',
      allowed: '購買自用住宅的銀行借款利息，須有一人設籍於該住宅，超過儲蓄投資特別扣除額的部分',
      not_allowed: '修繕貸款及消費性貸款\n出租的房屋',
    },
    tw_disaster: {
      title: '災害損失（列舉扣除額）',
      allowed: '颱風、地震或火災造成的損失，須有國稅局核發的災害損失證明',
      not_allowed: '受有保險賠償或救濟金的部分',
    },
    tw_charity: {
      title: '一般捐贈（列舉扣除額）',
      allowed: '依法登記的慈善機構、基金會及文化團體',
      not_allowed: '對個人的捐贈\n未登記的團體',
    },
    tw_government: {
      title: '對政府之捐獻（列舉扣除額）',
      allowed: '政府機關及國軍',
      not_allowed: '民間慈善機構',
    },
    tw_political: {
      title: '政治獻金（列舉扣除額）',
      allowed: '已登記的候選人，每人最高 NT$100,000，以及政黨和政治團體',
      not_allowed: '上次選舉得票率未達 1% 的政黨',
    },
    gb_interest: {
      title: '儲蓄利息',
      allowed: '銀行及建屋互助協會的利息',
      not_allowed: 'ISA 利息',
    },
    gb_dividends: {
      title: '股息',
      allowed: '股票及基金的股息',
      not_allowed: 'ISA 或退休金帳戶內的股息',
    },
    gb_personal: {
      title: '個人免稅額',
      allowed: '人人適用，所得超過 £100,000 後逐步減少',
    },
    gb_marriage: {
      title: 'Marriage Allowance',
      allowed: '由配偶或民事伴侶轉讓給你，且你適用基本稅率（蘇格蘭最高可至中間稅率）',
    },
    gb_blind: {
      title: '視障人士免稅額',
      allowed: '已登記為重度視覺障礙者\n在蘇格蘭和北愛爾蘭，指無法從事需要視力的工作的人',
    },
    gb_subscriptions: {
      title: '專業團體會費',
      allowed: 'HMRC 的 List 3 所列團體，例如護理人員註冊機構',
      not_allowed: '終身會籍\n僱主支付的費用',
    },
    gb_uniform: {
      title: '制服與工具',
      allowed: 'HMRC 為你的職業訂定的固定金額，或你實付的清洗及維修費',
      not_allowed: '日常服裝，即使只在工作時穿著',
    },
    gb_mileage: {
      title: '公務行車里程',
      allowed: '前往客戶或其他工作地點的里程，按 HMRC 每英里標準計算，再減去僱主支付的金額',
      not_allowed:
        '上下班通勤\n另計的油費或公司車\n每年超過 10,000 英里的部分不適用全額費率，改按每英里 25p，2027 年 4 月起為 35p',
    },
    gb_travel: {
      title: '差旅與工作設備',
      allowed: '僅供工作所需的火車票、住宿及設備',
      not_allowed: '上下班通勤\n僱主已報銷的部分',
    },
    gb_home_working: {
      title: '居家辦公',
      allowed: '工作沒有可用的辦公場所時，每週可申報固定金額',
      not_allowed: '自行選擇居家辦公',
    },
    gb_pension: {
      title: '退休金提繳',
      allowed: '你從稅後薪資提繳至個人退休金計畫的款項',
      not_allowed:
        'Net pay 和 salary sacrifice 計畫已從薪資扣除的金額\n僱主提繳的部分\n前 3 年無剩餘額度時，每年合計超過 £60,000 的部分',
    },
    gb_pension_gross: {
      title: '未享減免的退休金提繳',
      allowed: '繳入不代為申請退稅加存的計畫的款項',
      not_allowed: '承辦機構已代為加存退稅的款項',
    },
    gb_finance: {
      title: '房東貸款利息',
      allowed: '出租住宅的房貸利息及貸款手續費',
      not_allowed: '償還的貸款本金',
    },
    gb_eis: {
      title: 'EIS 股票',
      allowed: '有 EIS3 證明的新股',
      not_allowed: '僱主公司的股票',
    },
    gb_seis: {
      title: 'SEIS 股票',
      allowed: '有 SEIS3 證明的新股',
      not_allowed: '向他人買入的股票',
    },
    gb_vct: {
      title: 'VCT 股票',
      allowed: 'Venture Capital Trust 發行的新股',
      not_allowed: '向他人買入的股票',
    },
    gb_gift_aid: {
      title: 'Gift Aid 捐款',
      allowed: '附有 Gift Aid 聲明的捐款',
      not_allowed: '活動門票、抽獎券及商品',
    },
    gb_shares: {
      title: '捐給慈善機構的股票或土地',
      allowed: '捐給慈善機構的上市股票或英國土地',
      not_allowed: '捐給體育俱樂部的財物',
    },
    ie_dividends: {
      title: '股息',
      allowed: '已預扣 25% 前的愛爾蘭股息：該 25% 視為已繳稅款',
      not_allowed: '海外股息：屬於其他所得\n分開課稅的存款利息及愛爾蘭基金收益',
    },
    ie_personal: {
      title: '個人稅額抵減',
      allowed: '人人適用，合併計稅的夫妻可抵減雙倍金額',
    },
    ie_work_credit: {
      title: '受僱者與勞動所得稅額抵減',
      allowed: '你們雙方中有薪資或營業利潤者各自適用',
    },
    ie_widowed: {
      title: '喪偶稅額抵減',
      allowed: '未享有單親稅額抵減的喪偶者',
    },
    ie_single_parent: {
      title: '單親稅額抵減',
      allowed: '有子女同住，另可擴大標準稅率適用級距',
    },
    ie_home_carer: {
      title: '居家照顧者稅額抵減',
      allowed: '配偶在家照顧他人，且抵減比擴大稅率級距更省稅',
    },
    ie_incapacitated: {
      title: '無自立能力的子女',
      allowed: '每名永久無法自立維生的子女',
    },
    ie_relatives: {
      title: '受扶養親屬',
      allowed: '由你扶養且收入微薄的親屬',
    },
    ie_age: {
      title: '高齡者稅額抵減',
      allowed: '你或配偶年滿 65 歲',
    },
    ie_blind: {
      title: '視障人士稅額抵減',
      allowed: '須有眼科專科醫師證明',
    },
    ie_landlord: {
      title: 'Rental Income Relief',
      allowed: '租賃淨所得的五分之一，設有上限',
    },
    ie_health: {
      title: '醫療費',
      allowed: '家庭醫師、專科醫師、醫院費用及處方藥費\n附 Form Med 2 的牙冠、根管治療及牙齒矯正費',
      not_allowed: '補牙、洗牙、驗光及眼鏡\n保險理賠的部分',
    },
    ie_rent: {
      title: '房租',
      allowed: '你的住所，或在學子女學期期間的住處',
      not_allowed: '押金和各項帳單\n適用 HAP 或 RAS，或由親屬擔任房東的租約',
    },
    ie_tuition: {
      title: '大專學費',
      allowed: '學費和學生分擔款\n只計超過年度門檻的部分',
      not_allowed: '註冊及考試費\n補助金或僱主支付的部分',
    },
    ie_mortgage: {
      title: '房貸利息',
      allowed: '主要住所房貸利息比 2022 年多付的金額\n2022 年底貸款餘額介於 €80,000 至 €500,000',
      not_allowed: '出租房屋\n全部利息，只能計入增加的部分',
    },
    ie_employer_insurance: {
      title: '僱主提供的健康保險',
      allowed: '僱主替你和家人支付的保費',
      not_allowed: '自行付費的保單，保費已享減免',
    },
    ie_pension: {
      title: '退休金提繳',
      allowed: '你自行繳納的 AVC、PRSA 或 RAC 款項',
      not_allowed: '已從稅前薪資扣除的款項\n僱主提繳的款項\nMy Future Fund',
    },
    ie_flat_rate: {
      title: '定額費用',
      allowed: 'Revenue 清單上你的職業適用的固定金額，例如護理師或教師',
      not_allowed: '未列入清單的職業',
    },
    ie_remote: {
      title: '居家辦公',
      allowed: '居家辦公日的電費、暖氣費及寬頻網路費',
      not_allowed: '筆電和家具\n僱主補助的部分',
    },
    ie_work_costs: {
      title: '其他工作費用',
      allowed: '工作所需的法定註冊費、工具及制服',
      not_allowed: '通勤、課程及工會會費',
    },
    ie_nursing_home: {
      title: '護理之家',
      allowed: '你支付的全天候 24 小時護理費',
      not_allowed: 'Fair Deal 中由 HSE 負擔的部分',
    },
    ie_carer: {
      title: '聘僱照顧者',
      allowed: '你聘請來照顧無自理能力親屬的人員',
      not_allowed: '家事人員\nHSE 支付的費用',
    },
    ie_income_protection: {
      title: '所得保障保險',
      allowed: '生病時可補償薪資損失的認可保單',
      not_allowed: '已從稅前薪資扣除的保費',
    },
    ie_maintenance: {
      title: '贍養費',
      allowed: '依法院命令或契約支付給前伴侶的款項',
      not_allowed: '子女扶養費\n自願支付的款項',
    },
    us_interest: {
      title: '利息及一般股息',
      allowed: '銀行利息，以及按一般稅率課稅的股息',
      not_allowed: '地方政府債券利息',
    },
    us_dividends: {
      title: '合格股息與長期資本利得',
      allowed: '1099-DIV 的 1b 欄\n持有超過一年的資產所得利得',
      not_allowed: '持有一年以內的資產利得',
    },
    us_standard: {
      title: '標準扣除額',
      allowed: '列舉扣除額沒有更高的所有人\n年滿 65 歲或失明者可多扣',
    },
    us_senior: {
      title: '年長者扣除額',
      allowed: '你或配偶年滿 65 歲，所得較高時金額減少',
    },
    us_se_half: {
      title: '自僱稅的一半',
      allowed: '所有繳納自僱稅的人',
    },
    us_qbi: {
      title: '營業所得扣除額',
      allowed:
        '營業利潤的五分之一\n沒有僱員且所得超過約 $200,000（夫妻合計 $400,000）時扣除較少，法律、醫療、顧問或金融業最少',
    },
    us_children: {
      title: '子女稅額抵減',
      allowed: '未滿 17 歲且有 Social Security 號碼的子女\n其他受扶養人可抵減較少金額',
    },
    us_earned_income: {
      title: '勞動所得稅額抵減',
      allowed: '薪資或利潤較低者，多數有子女\n無子女者須年滿 25 至 64 歲\n即使無須繳稅也會退還',
    },
    us_charity: {
      title: '捐款',
      allowed: '以信用卡、支票或薪資扣款捐給慈善機構\n部分捐款不必列舉也可扣除',
      not_allowed: '捐給個人或政治競選活動的款項\n抽獎券',
    },
    us_goods: {
      title: '捐贈物品',
      allowed:
        '捐給慈善機構的衣物、家具和其他物品，按目前價值計算\n持有超過一年的股票，最高為你所得的 30%',
      not_allowed: '你的時間\n狀況不佳的物品',
    },
    us_mortgage: {
      title: '房貸利息',
      allowed: '為購買、興建或整修自住房屋而借款，最多 $750,000 的利息',
      not_allowed: '貸款本金的還款\n另作他用的房屋淨值貸款',
    },
    us_salt: {
      title: '州稅及地方稅',
      allowed: '州所得稅或銷售稅，以及財產稅',
      not_allowed: '聯邦稅及薪資稅\n服務費',
    },
    us_medical: {
      title: '醫療費用',
      allowed: '醫生、牙醫、處方藥，以及你自付的保費',
      not_allowed: '整形手術\n從稅前薪資扣除的保費',
    },
    us_ira: {
      title: '傳統 IRA',
      allowed: '該年度的繳款，最遲至報稅期限',
      not_allowed: 'Roth IRA 和 401(k) 的繳款',
    },
    us_student_loan: {
      title: '學生貸款利息',
      allowed: '1098-E 上的利息',
      not_allowed: '貸款本金的還款\n親友的貸款',
    },
    us_hsa: {
      title: '健康儲蓄帳戶',
      allowed: '你自己存入的金額',
      not_allowed: '僱主或薪資扣繳存入的金額\n加入 Medicare 的月份',
    },
    us_educator: {
      title: '教育工作者費用',
      allowed: '幼兒教育階段至 12 年級教師和助教的教室用品',
      not_allowed: '在家自學',
    },
    us_se_health: {
      title: '自僱者健康保險',
      allowed: '你和家人的保費',
      not_allowed: '可參加工作單位計畫的月份',
    },
    us_se_pension: {
      title: 'SEP IRA',
      allowed: '你為自己的事業存入 SEP IRA 的款項',
      not_allowed: 'Roth 計畫\n為員工存入的款項，屬於營業成本',
    },
    us_solo_401k: {
      title: 'Solo 401(k)',
      allowed: '你以僱主和受僱者雙重身分存入的款項，除配偶外不得有其他員工',
      not_allowed: 'Roth 計畫\n年度限額中已用於受僱工作 401(k) 的部分',
    },
    us_overtime: {
      title: '加班費',
      allowed: 'W-2 第 12 欄中，1.5 倍加班費多出的那半倍',
      not_allowed: '假日工資\n僅由合約規定的加班費',
    },
    us_tips: {
      title: '小費',
      allowed: 'IRS 清單所列職業的現金及刷卡小費',
      not_allowed: '自動加收的服務費\n超過自己事業利潤的小費',
    },
    us_car_loan: {
      title: '汽車貸款利息',
      allowed: '供自用的美國組裝新車，2025 年起的貸款',
      not_allowed: '二手車及租賃車',
    },
    us_child_care: {
      title: '子女及受扶養人照顧費',
      allowed: '為了工作而支付的托兒所、保母或日間營隊費用',
      not_allowed: '過夜營隊及學費\n由照顧 FSA 支付的部分',
    },
    us_college: {
      title: '大學：前四年',
      allowed: '至少半修學生的學費、雜費和課本費',
      not_allowed: '住宿、膳食及交通\n多數 24 歲以下學生超出應繳稅額的退款部分',
    },
    us_learning: {
      title: '其他課程',
      allowed: '之後各年度、研究所或職業技能課程的學費',
      not_allowed: '你已申請大學稅額抵減的學生',
    },
    us_saver: {
      title: '儲蓄者稅額抵減',
      allowed: '所得較低時，你存入 IRA 或 401(k) 的款項',
      not_allowed: '全職學生及受扶養人',
    },
    au_standard: {
      title: '標準扣除額',
      allowed: '所有有薪資者，減去你已申報的工作費用',
    },
    au_low_income: {
      title: '低收入稅額抵減',
      allowed: '所得較低者，由 ATO 計算',
    },
    au_worker: {
      title: '澳洲勞工稅額抵減',
      allowed: '所有就薪資或營業利潤課稅的人',
    },
    au_senior: {
      title: '年長者及退休金領取者稅額抵減',
      allowed: '已達領取 Age Pension 年齡且所得較低',
    },
    au_small_business: {
      title: '小型企業稅額抵減',
      allowed: '營業利潤應納稅額的一部分',
    },
    au_zone: {
      title: '偏遠地區稅額抵減',
      allowed: '你的常住地位於偏遠地區\nATO 對受扶養人另加金額',
    },
    au_home: {
      title: '在家工作',
      allowed: 'ATO 的每小時費率已涵蓋電費、網路、電話和文具\n工作時數紀錄，以及每項費用各一張帳單',
      not_allowed: '房租和房貸利息\n重複申報的電話或網路費',
    },
    au_car: {
      title: '工作用車',
      allowed:
        '開車拜訪客戶或往返兩份工作之間，每輛車最多 5,000 公里\n有行車日誌可按汽車實際花費申報更多',
      not_allowed: '住家到公司\n僱主提供的汽車',
    },
    au_travel: {
      title: '出差',
      allowed: '工作所需的機票、計程車和過路費\n過夜出差的住宿和餐費',
      not_allowed: '通勤\n僱主已補償的部分',
    },
    au_clothing: {
      title: '工作服裝與洗衣',
      allowed: '有標誌的制服、安全鞋和防護服\n清洗這些衣物的費用',
      not_allowed: '西裝和一般黑色長褲',
    },
    au_study: {
      title: '工作進修課程',
      allowed: '你現職所需的課程費和教科書',
      not_allowed: 'HECS-HELP 金額及貸款還款\n為轉換職涯而進修',
    },
    au_tools: {
      title: '工具、手機及其他費用',
      allowed: '工具和設備，限工作上使用的部分\n較貴的物品每年分攤一部分',
      not_allowed: '僱主已支付的任何費用\n托兒費和罰款',
    },
    au_union: {
      title: '工會與專業會費',
      allowed: '工會會費和專業協會會員費\n這些可在標準扣除額之外另行扣除',
      not_allowed: '社交俱樂部會費',
    },
    au_tax_agent: {
      title: '稅務代理人',
      allowed: '註冊代理人的費用\n報稅軟體',
      not_allowed: '罰款和 ATO 利息',
    },
    au_super: {
      title: '個人退休金提繳',
      allowed:
        '從你的銀行帳戶存入自己退休基金的款項\n基金已確認你的意向通知\n所得與退休金提繳合計超過 $250,000 的部分，另按 15% 課徵',
      not_allowed:
        '薪資換福利及僱主提繳的部分\n67 歲起，除非 30 天內工作滿 40 小時；75 歲起則完全不可',
    },
    au_income_protection: {
      title: '所得保障保險',
      allowed: '無法工作時替代薪資的保障',
      not_allowed: '壽險或重大創傷險\n在退休金內支付的保費',
    },
    au_investment_costs: {
      title: '投資成本',
      allowed: '為購買股票所借貸款的利息\n帳戶管理費',
      not_allowed: '首次投資規劃的費用',
    },
    au_donations: {
      title: '捐款',
      allowed: '具 DGR 資格的慈善機構\n職場捐款',
      not_allowed: '抽獎券與群眾募資\n贈與家人的款項',
    },
    au_political: {
      title: '政治捐款',
      allowed: '捐給已登記政黨的款項和黨費，最高 $1,500\n捐給獨立議員或候選人的款項，最高 $1,500',
      not_allowed: '企業的捐款',
    },
    au_spouse_super: {
      title: '配偶的退休金提繳',
      allowed: '你以稅後收入存入配偶基金的款項',
      not_allowed: '分拆你已繳的提繳款',
    },
    au_benefits: {
      title: '政府福利',
      allowed: 'JobSeeker、Youth Allowance 或 Austudy，也計入你的其他所得',
      not_allowed: 'Age Pension 和家庭津貼',
    },
    au_private_health: {
      title: '私人健康保險',
      allowed: '你支付的住院或附加保障保費，且未扣除折扣',
      not_allowed: '保險公司已調降的保費\n終身加費及醫療帳單',
    },
    au_franking: {
      title: '股息可扣抵稅額',
      allowed: '股息對帳單上的抵減額，也計入你的其他所得',
      not_allowed: '全年抵減額達 $5,000 時，持有未滿 45 天的股份',
    },
    ca_basic: {
      title: '基本個人金額',
      allowed: '所有人，所得較高時金額減少',
    },
    ca_employment: {
      title: '加拿大就業金額',
      allowed: '所有有工作的人',
    },
    ca_contributions: {
      title: 'CPP 與 EI',
      allowed: '你繳納的基本部分，見 T4',
    },
    ca_cpp: {
      title: 'CPP 加強部分',
      allowed: '你繳納的 CPP 中增加的部分',
    },
    ca_spouse: {
      title: '配偶金額',
      allowed: '收入微薄或沒有收入的伴侶',
    },
    ca_eligible: {
      title: '合資格受扶養人',
      allowed: '與你同住的一名子女，且你沒有伴侶',
    },
    ca_age: {
      title: '年齡金額',
      allowed: '年滿 65 歲，所得增加時金額減少',
    },
    ca_pension: {
      title: '退休金金額',
      allowed: '私人退休金或 RRIF 給付',
    },
    ca_disability: {
      title: '身心障礙金額',
      allowed: '持有已核准 T2201 的任何人，以及子女轉讓的部分',
    },
    ca_manitoba: {
      title: '曼尼托巴省家庭福利金',
      allowed: '你、伴侶和子女，所得越高領得越少',
    },
    ca_saskatchewan: {
      title: '薩斯喀徹溫省家庭金額',
      allowed: '每名未滿 18 歲的子女\n你本人，年滿 65 歲起',
    },
    ca_home_buyers: {
      title: '首次購屋者金額',
      allowed: '你的第一間房屋，在購屋當年\n每間房屋只有一個額度，由所有購屋人共用',
    },
    ca_workers_benefit: {
      title: '勞工福利金',
      allowed: '薪資或利潤較低者，年滿 19 歲\n即使無須繳稅也會退還',
    },
    ca_rrsp: {
      title: 'RRSP',
      allowed: '你自己的或配偶的 RRSP\n明年前 60 天內的繳款也計入',
      not_allowed: 'TFSA 存款\nHome Buyers’ Plan 還款',
    },
    ca_fhsa: {
      title: '首次購屋儲蓄帳戶',
      allowed: '12 月 31 日前存入你自己 FHSA 的款項',
      not_allowed: '從 RRSP 轉入的款項',
    },
    ca_child_care: {
      title: '托兒費',
      allowed: '為了工作而支付的托兒所、保母或日間營隊費用\n由收入較低的一方申報',
      not_allowed: '學費和運動課程\n由未滿 18 歲的親屬照顧\n照顧 17 歲的孩子',
    },
    ca_union: {
      title: '工會與專業會費',
      allowed: '年度會費，見 T4 第 44 欄或收據',
      not_allowed: '入會費和執照費',
    },
    ca_home_office: {
      title: '居家辦公室',
      allowed: '租金、電費、暖氣費和網路費中屬於工作的部分\n僱主已簽署 T2200',
      not_allowed: '房貸利息\n家具',
    },
    ca_moving: {
      title: '因工作搬家',
      allowed: '新家距離新工作或全職就學地點至少近 40 公里',
      not_allowed: '僱主已補償的部分',
    },
    ca_investment_costs: {
      title: '投資成本',
      allowed: '為賺取收入而借款的利息\n課稅帳戶的費用',
      not_allowed: 'RRSP、FHSA 或 TFSA 的費用\n交易佣金\n為只能帶來資本利得的投資所借的款項',
    },
    ca_medical: {
      title: '醫療費用',
      allowed: '牙醫、處方藥、眼鏡及私人健康保險保費\n任何一段在該年度結束的 12 個月',
      not_allowed: '健身房和維他命\n保險計畫已補償的部分',
    },
    ca_training: {
      title: '加拿大培訓稅額抵減',
      allowed: '課程費的一半，最高為核定通知書上的額度\n課程費也要填入「學費」',
      not_allowed: '未滿 26 歲或超過 65 歲者',
    },
    ca_tuition: {
      title: '學費',
      allowed: 'T2202 上的學費，或國外開立證明上的學費',
      not_allowed: '書籍和住宿\n僱主已支付的部分',
    },
    ca_student_loan: {
      title: '學生貸款利息',
      allowed: '政府學生貸款的利息',
      not_allowed: '銀行貸款和信用額度\n貸款本金的還款',
    },
    ca_accessibility: {
      title: '住宅無障礙改善',
      allowed: '坡道、扶手和無門檻淋浴間',
      not_allowed: '維修和家電\n你同時列為醫療費用申報的費用',
    },
    ca_dividends: {
      title: '股息稅額抵減',
      allowed: '你 T5（第 12 和 26 欄）上的聯邦稅額抵減\n你所在省份也有一項，此處不計',
      not_allowed: '外國股息',
    },
    ca_educator: {
      title: '學校用品',
      allowed: '教師或幼教人員自費購買的用品\n學校沒有提供的電腦或印表機',
      not_allowed: '家具\n學校已補償的部分',
    },
    ca_support_worker: {
      title: '支援工作者稅額抵減',
      allowed: '僱主證明屬於個人支援工作的薪資',
      not_allowed: '其他工作的薪資',
    },
    ca_donations: {
      title: '捐款',
      allowed: '持有正式收據的登記慈善機構',
      not_allowed: '對個人的捐贈\n抽獎券',
    },
    ca_political: {
      title: '政治捐款',
      allowed: '聯邦政黨和候選人，須有正式收據',
      not_allowed: '省級政黨，另有專屬的稅額抵減',
    },
    de_work_lump: {
      title: '受僱者定額扣除額',
      allowed: '所有有薪資者，減去你已申報的工作費用',
    },
    de_special_lump: {
      title: '特別支出定額扣除額',
      allowed: '沒有捐款、托兒費或類似支出的所有人',
    },
    de_single_parent: {
      title: '單親減免額',
      allowed: '家中沒有其他成年人\n每多一名子女可多減免',
    },
    de_disability: {
      title: '身心障礙定額扣除額',
      allowed: '依通知書上的障礙程度計算，取代實際照護費用',
    },
    de_carer: {
      title: '照顧者定額扣除額',
      allowed: '在家無償照顧他人，依照護等級計算',
    },
    de_students: {
      title: '受訓中的子女',
      allowed: '在外居住、受訓中的成年子女',
    },
    de_children: {
      title: '子女免稅額',
      allowed: '節稅金額高於兒童津貼時才採用，此時兒童津貼會被抵銷',
    },
    de_commute: {
      title: '通勤',
      allowed:
        '單程到公司，每滿一公里、每個上班日計算\n自行開車無上限；搭火車、公車或騎單車最高 €4,500，車票費用更高時按車票計',
      not_allowed: '回程\n在家工作的日子',
    },
    de_home_office: {
      title: '在家工作',
      allowed: '主要在家工作的日子，須列在清單中',
      not_allowed: '同時到辦公室的日子，除非你在那裡沒有辦公桌',
    },
    de_work_costs: {
      title: '工作設備與課程',
      allowed: '筆電、課程、求職及出差',
      not_allowed: '日常衣物\n僱主已補償的部分',
    },
    de_second_home: {
      title: '工作用第二住所',
      allowed: '房租和雜費，每月最多 €1,000\n每週一次回家的路費',
      not_allowed: '與父母同住、你不分攤費用的主要住所',
    },
    de_union: {
      title: '工會會費',
      allowed: '工會的會費，可在定額之外另行扣除',
      not_allowed: '專業協會會費：屬於工作費用',
    },
    de_pension: {
      title: '法定年金保險費',
      allowed: '你自己負擔的部分，證明書第 23 行',
      not_allowed: '僱主負擔的部分',
    },
    de_basisrente: {
      title: 'Basisrente (Rürup)',
      allowed: '你繳入經認證基礎年金的款項',
      not_allowed: '一般私人年金計畫',
    },
    de_health: {
      title: '健康保險',
      allowed: '法定保險（第 25 行）\n基本私人保險，減去僱主負擔的部分',
      not_allowed: '額外給付，例如單人病房',
    },
    de_care: {
      title: '長期照護保險',
      allowed: '你自己負擔的部分，證明書第 26 行',
      not_allowed: '僱主負擔的部分',
    },
    de_insurance: {
      title: '其他保險',
      allowed: '失業保險（第 27 行）\n責任險、意外險、失能險及定期壽險',
      not_allowed: '家財險、法律保護險及車體險',
    },
    de_church_tax: {
      title: '已繳教會稅',
      allowed: '當年已繳金額，減去退稅',
      not_allowed: '按定率課稅的投資所繳的教會稅',
    },
    de_childcare: {
      title: '托兒費',
      allowed: '以轉帳支付的托兒所、保母或課後照顧費',
      not_allowed: '餐費、課程及運動\n現金',
    },
    de_school: {
      title: '學費',
      allowed: '歐盟或歐洲經濟區內經認可的私立學校',
      not_allowed: '住宿與餐費\n大學',
    },
    de_first_training: {
      title: '首次學位或職業訓練',
      allowed: '首次職業訓練的學費、教材及交通費',
      not_allowed: '之後的進修：屬於工作費用',
    },
    de_medical: {
      title: '醫療費用',
      allowed:
        '牙醫、處方藥、眼鏡及安養機構\n失能等級 80（或等級 70 且標有 G）可按定額 €900 計交通費；標有 aG、H、Bl 或 TBl 的為 €4,500',
      not_allowed: '保險已支付的部分\n特殊飲食食品及離婚費用',
    },
    de_support: {
      title: '扶養親屬',
      allowed: '轉帳給父母或需要照顧的成年子女',
      not_allowed: '你領有兒童津貼的子女\n對方自有所得超過 €624 的部分',
    },
    de_household: {
      title: '居家協助',
      allowed: '以轉帳支付的清潔工、園丁或照護者',
      not_allowed: '材料費\n現金\n僱用迷你工作（mini-job）幫手時，每年超過 €2,550 的部分',
    },
    de_craftsmen: {
      title: '工匠服務',
      allowed: '住宅施工的工資及交通費',
      not_allowed: '材料費及新建工程\n獲政府補貼的工程',
    },
    de_energy: {
      title: '節能改建',
      allowed:
        '隔熱、門窗或暖氣的全部費用：三年中每年都重新填入，第三年填其中的七分之六，最多 €171,428\n屋齡超過 10 年的自用住宅',
      not_allowed: '你出租的住宅\n獲政府補貼的工程',
    },
    de_energy_2027: {
      title: '節能改建',
      allowed: '隔熱、門窗或暖氣的全部費用：三年中每年都重新填入\n屋齡超過 10 年的自用住宅',
      not_allowed: '你出租的住宅\n獲政府補貼的工程',
    },
    de_donations: {
      title: '捐款',
      allowed: '慈善機構、教會及基金會',
      not_allowed: '運動俱樂部會費\n彩券',
    },
    de_party: {
      title: '政黨捐款',
      allowed: '對政黨的捐款和黨費',
      not_allowed: '被排除在國家補助之外的政黨',
    },
    fr_ten: {
      title: '工作費用 10% 扣除',
      allowed: '所有有薪資者，各人分別計算',
    },
    fr_pension_ten: {
      title: '退休金 10% 扣除',
      allowed: '你收到的退休金和贍養費',
    },
    fr_elder: {
      title: '年滿 65 歲或身心障礙',
      allowed: '你們各自適用，所得不高時',
    },
    fr_family: {
      title: '家庭商數',
      allowed: '前兩名子女各計半份，之後每名計一整份\n身心障礙或獨力扶養子女者可加計',
    },
    fr_rebate: {
      title: '低稅額減免',
      allowed: '所有稅額偏低者（décote）',
    },
    fr_real_costs: {
      title: '實際工作費用',
      allowed: '通勤費，依官方級距計算\n外食、工作服及課程',
      not_allowed: '單程超過 40 公里且無正當理由\n僱主已補償的部分',
    },
    fr_home_help: {
      title: '居家協助',
      allowed: '在家中的清潔、家教或育兒',
      not_allowed:
        '現金\n已從帳單中扣除的稅額抵減\n園藝超過 €5,000、資訊協助超過 €3,000 或小型維修超過 €500 的部分',
    },
    fr_childcare: {
      title: '家外托兒',
      allowed: '托兒所、登記有案的保母或課後照顧',
      not_allowed: '餐費\n1 月 1 日時已滿 6 歲的子女',
    },
    fr_plan: {
      title: '退休計畫（PER）',
      allowed: '你自願繳納的款項',
      not_allowed: '70 歲起的繳款\n你選擇不扣除的繳款',
    },
    fr_maintenance: {
      title: '贍養費',
      allowed: '與另一方父母同住的子女\n需要照顧的父母，或依判決須支付的前配偶',
      not_allowed: '共同監護\n探視費用',
    },
    fr_adult_child: {
      title: '扶養成年子女',
      allowed: '給需要幫助的子女的房租、伙食及轉帳',
      not_allowed: '已自行申報的子女',
    },
    fr_union: {
      title: '工會會費',
      allowed: '受僱者和退休者工會，最高為會員本人薪資或退休金的 1%',
      not_allowed: '已按實際工作費用計入的會費',
    },
    fr_sme: {
      title: '小型公司股份',
      allowed: '以現金購買的未上市公司新股',
      not_allowed: '上市股票\n五年內再次賣出的股份',
    },
    fr_gifts_aid: {
      title: '對救助機構的捐款',
      allowed: '為困難者提供免費餐食、照護或住所\n協助家暴受害者',
      not_allowed: '你有獲得回報的捐贈',
    },
    fr_gifts: {
      title: '其他捐款',
      allowed: '研究、藝術、體育、宗教及其他慈善機構',
      not_allowed: '購物和抽獎券',
    },
    fr_party: {
      title: '政黨',
      allowed: '以信用卡或轉帳支付的會費和捐款',
      not_allowed: '現金',
    },
    fr_care_home: {
      title: '安養機構',
      allowed: '你申報書上所列對象的住宿與照護費用',
      not_allowed: '醫療照護\n父母的費用：屬於贍養費',
    },
    nl_general: {
      title: '一般稅額抵減',
      allowed: '人人適用，所得增加時金額減少',
    },
    nl_labour: {
      title: '勞動稅額抵減',
      allowed: '有薪資或營業利潤者',
    },
    nl_parent: {
      title: '在職父母稅額抵減',
      allowed: '家中有未滿 12 歲的子女\n僅限收入較低的一方',
    },
    nl_elderly: {
      title: '年長者稅額抵減',
      allowed: '已達領取國家年金的年齡，所得較高時金額減少',
    },
    nl_elderly_single: {
      title: '單身年長者稅額抵減',
      allowed: '領取單身者國家年金的人',
    },
    nl_self_employed: {
      title: '自僱者扣除額',
      allowed: '在你的事業中投入 1,225 小時或以上\n新創者可多扣',
    },
    nl_small_business: {
      title: '小型企業免稅額',
      allowed: '每筆營業利潤的一部分',
    },
    nl_mortgage: {
      title: '房貸利息',
      allowed:
        '自住房屋的貸款利息，最長 30 年\n2013 年以來的貸款，僅限按月還款者\n辦理貸款的公證、估價及諮詢費',
      not_allowed: '貸款本金的還款\n房仲及整修費用',
    },
    nl_commute: {
      title: '搭乘大眾運輸上班',
      allowed: '依你的距離與天數在交通表中的金額，減去僱主已支付的部分',
      not_allowed: '汽車或單車\n單程少於 10 公里',
    },
    nl_annuity: {
      title: '私人年金（lijfrente）',
      allowed: '存入年金帳戶或保單、且在你的年金額度內的款項',
      not_allowed: '透過僱主的退休金提繳\n一般儲蓄',
    },
    nl_disability: {
      title: '失能保險',
      allowed: '定期給付收入的私人保障',
      not_allowed: '一次給付一筆款項的保障\n透過僱主繳的保費',
    },
    nl_medical: {
      title: '醫師與牙醫',
      allowed: '你的健康保險不給付的治療',
      not_allowed: '健康保險保費及自付額（eigen risico）\n原本可獲補償的部分',
    },
    nl_medicine: {
      title: '藥品、輔具與交通',
      allowed:
        '處方藥、助聽器及就醫交通\n處方開立的飲食療法定額\n因病所需的居家協助，須有發票；所得超過約 €40,000 時，只計超出該所得 1% 至 3% 的部分',
      not_allowed: '眼鏡、輪椅和電動代步車\n健康保險保費',
    },
    nl_gifts: {
      title: '一次性捐款',
      allowed:
        '轉帳給具 ANBI 資格的慈善機構\n文化類 ANBI 按 1.25 倍計算：請直接填入乘以 1.25 後的金額，最多多計 €1,250',
      not_allowed: '現金和彩券',
    },
    nl_gifts_periodic: {
      title: '立約定期捐款',
      allowed: '依書面約定，連續至少 5 年每年捐同一金額，捐給 ANBI 或 25 名以上成員的社團',
      not_allowed: '簽約前的捐款',
    },
    nl_alimony: {
      title: '配偶贍養費',
      allowed: '支付給前配偶的款項',
      not_allowed: '子女扶養費\n律師費',
    },
    nl_weekend_care: {
      title: '在家照顧身心障礙親屬',
      allowed:
        '21 歲以上、住在機構的子女、兄弟姊妹或由你監護的人回家居住的天數\n開車接送，每公里 €0.25',
      not_allowed: '已獲補償的費用',
    },
    es_savings: {
      title: '利息、股息與資本利得',
      allowed: '按各自的稅率表課稅',
      not_allowed: '你尚未抵銷的損失',
    },
    es_flat_costs: {
      title: '工作費用定額扣除',
      allowed: '所有有薪資者\n身心障礙者可多扣',
    },
    es_work_cut: {
      title: '低薪所得減額',
      allowed: '薪資較低且其他所得不多者',
    },
    es_joint: {
      title: '聯合申報',
      allowed: '夫妻，或帶著子女的單親',
    },
    es_minimum: {
      title: '個人及家庭基本生活費',
      allowed: '你本人、同住的子女和父母\n年滿 65 歲或身心障礙者可多扣',
    },
    es_low_wage: {
      title: '低薪稅額抵減',
      allowed: '薪資接近最低工資者',
    },
    es_maternity: {
      title: '母親稅額抵減',
      allowed: '每名未滿 3 歲的子女\n即使無須繳稅也會退還',
    },
    es_large_family: {
      title: '大家庭稅額抵減',
      allowed:
        '具官方資格的家庭，且你在工作或領取給付\n父母雙方都申報時各得一半\n即使無須繳稅也會退還',
    },
    es_social: {
      title: '社會保險費',
      allowed: '你自己繳納的部分，見證明書',
      not_allowed: '僱主繳納的部分',
    },
    es_union: {
      title: '工會會費',
      allowed: '工會的會員費',
      not_allowed: '政黨會費',
    },
    es_college: {
      title: '職業公會會費',
      allowed: '你的工作要求必須繳的費用',
      not_allowed: '自願性協會及課程',
    },
    es_legal: {
      title: '對僱主的法律訴訟費',
      allowed: '為解僱或薪資爭議聘請律師',
      not_allowed: '離婚及其他私人案件',
    },
    es_pension: {
      title: '退休金計畫',
      allowed: '你自己存入退休金計畫或 PPA 的款項',
      not_allowed: '一般壽險或儲蓄險',
    },
    es_company_plan: {
      title: '公司退休金計畫',
      allowed: '你在公司計畫中的對等提繳，以及薪資已計入時的僱主提繳部分',
      not_allowed: '超過對等提繳的部分',
    },
    es_maintenance: {
      title: '前配偶贍養費',
      allowed: '法院裁定的款項',
      not_allowed: '子女扶養費\n自願支付的款項',
    },
    es_rent: {
      title: '房租',
      allowed: '你自住的房屋，須有租約\n以轉帳為憑',
      not_allowed: '第二住所或度假屋\n你的家人在 50 公里內有自有住宅時',
    },
    es_insulation: {
      title: '隔熱工程',
      allowed: '降低暖氣和冷氣需求的工程\n工程前後的能源證明',
      not_allowed: '現金\n化石燃料鍋爐',
    },
    es_energy: {
      title: '節能改建',
      allowed: '讓能源使用減少 30%，或達到 A 級或 B 級的工程',
      not_allowed: '現金\n已列為隔熱工程申報的工程',
    },
    es_building: {
      title: '建築整修',
      allowed: '整棟建築節能工程中你分攤的部分',
      not_allowed: '現金\n只針對你自己單戶的工程',
    },
    es_solar: {
      title: '太陽能板',
      allowed: '你自有住宅的太陽能板及隨附安裝的電池',
      not_allowed: '已列為節能工程申報的設備',
    },
    es_solar_building: {
      title: '共用太陽能板',
      allowed: '你所住大樓為各住戶安裝的太陽能板，由你分擔的部分',
      not_allowed: '已列為節能工程申報的設備',
    },
    es_electric_car: {
      title: '電動車',
      allowed: '供自用的新電動車或插電式車輛，2026 年底前已購買或已付四分之一車款',
      not_allowed: '二手車和公司車',
    },
    es_charger: {
      title: '充電樁',
      allowed: '家用充電樁，須有安裝商發票',
      not_allowed: '事業用充電樁',
    },
    es_startup: {
      title: '新創公司股份',
      allowed: '年輕未上市公司的新股',
      not_allowed: '上市股票\n家族持股超過 40%',
    },
    es_old_mortgage: {
      title: '2013 年前購買的住宅',
      allowed: '還款、利息及相關保險',
      not_allowed: '2013 年起購買的住宅\n2013 年前從未申報過的情況',
    },
    es_donations: {
      title: '捐款',
      allowed: '慈善機構、基金會及大學',
      not_allowed: '對個人的捐贈或群眾募資',
    },
    es_party: {
      title: '政黨黨費',
      allowed: '政黨的會員費',
      not_allowed: '工會會費',
    },
    es_regional: {
      title: '地區稅額抵減',
      allowed: '你符合資格的所在地區稅額抵減，例如青年租屋、托兒、課本或生育',
      not_allowed: '其他地區的稅額抵減',
    },
    es_nursery: {
      title: '托兒所',
      allowed: '在經核准機構的註冊費、出席費和餐費',
      not_allowed: '由抵用券或補助支付的部分\n只出席部分月份的月份',
    },
    it_work: {
      title: '工作或退休金稅額抵減',
      allowed: '所有有薪資、退休金或事業者，所得增加時金額減少',
    },
    it_wedge: {
      title: '受僱者額外稅額抵減',
      allowed: '中等所得的受僱者',
    },
    it_spouse: {
      title: '配偶',
      allowed: '收入微薄的丈夫、妻子或民事伴侶',
    },
    it_children: {
      title: '21 至 29 歲的子女',
      allowed: '收入微薄的子女\n較年幼的子女改由 INPS 發放家庭津貼',
    },
    it_parents: {
      title: '同住的父母',
      allowed: '與你同住、收入微薄的父母和祖父母',
    },
    it_tenant: {
      title: '承租人稅額抵減',
      allowed: '主要住所的已登記租約\n即使無須繳稅也會退還',
    },
    it_medical: {
      title: '醫療費用',
      allowed: '收據上載有你的稅號的診療、檢驗、牙醫和藥品\n你扶養的家人也適用',
      not_allowed: '安養機構的膳宿費\n公司醫療基金已補償的部分',
    },
    it_mortgage: {
      title: '房貸利息',
      allowed: '主要住宅的利息和貸款公證費，共同貸款時為你的份額\n購買後一年內搬入的住宅',
      not_allowed: '第二住所\n購屋的公證費',
    },
    it_renovation: {
      title: '整修，主要住所',
      allowed: '工程的全部費用：十年中每年都重新填入\n以專用轉帳（bonifico parlante）支付',
      not_allowed: '自己公寓的日常維護\n現金和刷卡',
    },
    it_renovation_other: {
      title: '整修，其他住宅',
      allowed: '工程的全部費用：十年中每年都重新填入',
      not_allowed: '自己公寓的日常維護\n現金和刷卡',
    },
    it_furniture: {
      title: '家具與家電',
      allowed: '為整修中的住宅購買：十年中每年都重新填入全部費用',
      not_allowed: '沒有整修\n現金\n2027 年起購買的大型家電',
    },
    it_furniture_old: {
      title: '2024 年之前購買的家具',
      allowed:
        '為已整修的住宅購買：十年中每年都重新填入全部費用\n上限：2023 年 €8,000，2022 年 €10,000，2021 年 €16,000，更早年份 €10,000',
      not_allowed: '沒有整修\n現金',
    },
    it_school: {
      title: '學校',
      allowed: '學費、餐廳、旅行及校車，從幼兒園到高中',
      not_allowed: '托嬰中心\n書籍和文具',
    },
    it_creche: {
      title: '托嬰中心',
      allowed: '未滿 3 歲子女的費用',
      not_allowed: 'INPS 發放托嬰中心補助的年度',
    },
    it_sport: {
      title: '兒童運動',
      allowed: '5 至 18 歲兒童的俱樂部、健身房或游泳池',
      not_allowed: '服裝和器材\n成人運動',
    },
    it_university: {
      title: '大學',
      allowed: '公立大學的學費\n私立大學則最高為該科系的年度金額',
      not_allowed: '房租和書籍',
    },
    it_student_rent: {
      title: '學生租屋',
      allowed: '就讀於 100 公里以外、不同省份大學的學生租約',
      not_allowed: '押金、大樓管理費及仲介費',
    },
    it_transport: {
      title: '大眾運輸月票',
      allowed: '月票和年票，家人的也算',
      not_allowed: '單程票',
    },
    it_insurance: {
      title: '人壽及意外保險',
      allowed: '死亡或永久失能的保障',
      not_allowed: '汽車保險\n儲蓄型保單',
    },
    it_vet: {
      title: '獸醫',
      allowed: '寵物的看診、手術和藥品',
      not_allowed: '寵物食品',
    },
    it_carer: {
      title: '照護人員',
      allowed: '照顧無法自理者的人員薪資，須有醫療證明',
      not_allowed: '托兒及清潔',
    },
    it_donations: {
      title: '捐款',
      allowed: '登記的慈善機構（ETS），以信用卡或轉帳',
      not_allowed: '現金\n同一筆捐贈改從所得中扣除',
    },
    it_volunteers: {
      title: '志工團體',
      allowed: '登記的志工組織，以信用卡或轉帳',
      not_allowed: '現金',
    },
    it_aid: {
      title: '災難與人道救援',
      allowed: '經認可的機構和政府募款',
      not_allowed: '現金',
    },
    it_party: {
      title: '政黨',
      allowed: '登記政黨，以信用卡或轉帳',
      not_allowed: '現金\n工會會員資格',
    },
    it_pension_fund: {
      title: '退休基金',
      allowed: '你自己及僱主存入退休基金的款項',
      not_allowed: '僱主已從你薪資中扣除的部分',
    },
    it_contributions: {
      title: '社會保險費',
      allowed: '自僱者的 INPS 款項、自願繳款及補繳的大學年資',
      not_allowed: 'INPS 已從你薪資中扣繳的部分',
    },
    it_domestic: {
      title: '家庭幫傭',
      allowed: '僱主為清潔工、保母或照護者所負擔的 INPS 部分',
      not_allowed: '他們的薪資',
    },
    it_church: {
      title: '教會',
      allowed: '捐給經認可教會神職人員基金的款項',
      not_allowed: '現金募款',
    },
    pt_specific: {
      title: '特定扣除額',
      allowed: '所有有薪資或退休金者，或你的提繳款較高時採提繳款',
    },
    pt_subsistence: {
      title: '最低生活費',
      allowed: '所得約在最低工資附近',
    },
    pt_jovem: {
      title: 'IRS Jovem',
      allowed: '工作所得的一部分，依你所在的年度而定',
    },
    pt_children: {
      title: '子女',
      allowed: '每名 25 歲以下子女，年幼者較多',
    },
    pt_parents: {
      title: '同住的父母',
      allowed: '與你同住、領最低退休金的父母和祖父母',
    },
    pt_disability: {
      title: '身心障礙',
      allowed: '你或家人，障礙程度 60% 起',
    },
    pt_general: {
      title: '日常開支',
      allowed: '超市、電費、水費、電話、油料和服飾，發票上須有你的 NIF',
      not_allowed: '沒有你的 NIF 的發票\n事業用的採購',
    },
    pt_health: {
      title: '健康',
      allowed: '醫師、牙醫、藥局及健康保險',
      not_allowed: '保險公司已補償的部分\n無處方且適用 23% 增值稅的品項',
    },
    pt_education: {
      title: '教育',
      allowed: '托兒所、學校和大學的費用、課本及校餐',
      not_allowed: '文具和電腦',
    },
    pt_student_rent: {
      title: '學生租屋',
      allowed: '25 歲以下、住家距離超過 50 公里、有學生租約的學生',
      not_allowed: '你同時為自己住家申報的租金',
    },
    pt_rent: {
      title: '房租',
      allowed: '你自住房屋的已登記租約',
      not_allowed: '第二間住宅\n補貼支付的部分\n如同時有房貸利息：兩者只計較大的一項',
    },
    pt_loan: {
      title: '房貸利息',
      allowed: '2011 年底前簽訂的住宅貸款',
      not_allowed: '貸款本金的還款\n之後簽訂的貸款',
    },
    pt_invoice_vat: {
      title: '發票上的增值稅',
      allowed: 'e-Fatura 顯示的餐廳、修車廠、美髮院、健身房、獸醫及交通票券金額',
      not_allowed: '價格本身\n沒有你的 NIF 的發票',
    },
    pt_ppr: {
      title: '退休儲蓄（PPR）',
      allowed: '你自己存入 PPR 的款項',
      not_allowed: '退休後的繳款',
    },
    pt_care_home: {
      title: '安養機構',
      allowed: '為你或收入微薄的家人支付的安養機構、日間中心或居家協助',
      not_allowed: '醫療帳單：屬於健康費用',
    },
    pt_alimony: {
      title: '子女及配偶扶養費',
      allowed: '法院或經核准協議所訂的款項',
      not_allowed: '你同時申報為受扶養人的子女',
    },
    pt_domestic: {
      title: '家事人員',
      allowed: '你向社會保險申報的薪資',
      not_allowed: '未申報的薪資',
    },
    pt_donations: {
      title: '捐款',
      allowed: '捐給社會和文化團體的錢',
      not_allowed: '物品\n法律未列明的機構',
    },
    pt_disability_education: {
      title: '身心障礙者教育',
      allowed: '你或子女的學校教育及復健，障礙程度 60% 起',
      not_allowed: '補助已支付的部分',
    },
    pt_union: {
      title: '工會會費',
      allowed: '工會的會員費',
      not_allowed: '職業公會的會費',
    },
    pt_order: {
      title: '職業公會',
      allowed: '你的職業規定必繳的費用，使總額超過定額扣除額時',
      not_allowed: '自願性協會',
    },
    pt_self_social: {
      title: '事業的社會保險',
      allowed: '你自己繳納的款項，超過營業收入十分之一的部分',
      not_allowed: '從你薪資扣繳的提繳款',
    },
    id_free: {
      title: '免稅額（PTKP）',
      allowed: '你、配偶，以及最多三名受扶養人',
    },
    id_job: {
      title: '職務費用',
      allowed: '所有有正職工作者（biaya jabatan）',
    },
    id_pension: {
      title: 'JHT 與 JP',
      allowed: '你自己負擔的兩項 BPJS Ketenagakerjaan 提繳，見 BPA1',
      not_allowed: 'BPJS Kesehatan\n僱主負擔的部分',
    },
    id_own_pension: {
      title: '自行繳納的退休金',
      allowed: '與你薪資掛鉤、繳入有牌照退休基金（DPLK）的款項',
      not_allowed: '人壽保險\n你的 BPA1 已列示的部分',
    },
    id_zakat: {
      title: '天課',
      allowed: '透過 BAZNAS 或名單內 LAZ 繳納的所得或財富天課，須有收據\n以教規要求的金額為限',
      not_allowed: 'Infak 和 sedekah\n直接給個人的天課，或已列在你 BPA1 上的天課',
    },
    id_religious: {
      title: '強制性宗教捐獻',
      allowed: 'DJP 名單上的基督教、天主教、佛教、印度教或儒教機構',
      not_allowed: '自願性捐贈\n不在名單上的機構',
    },
    ph_pera: {
      title: 'PERA',
      allowed: '你今年使用的 PERA 證明（Form 2337）上的存款',
      not_allowed: 'Pag-IBIG MP2\n一般基金與保險',
    },
    ph_bonus: {
      title: '13 月薪與獎金',
      allowed: '13 月薪、獎金及其他福利，限免稅額度內',
      not_allowed: '你的正常薪資',
    },
    ph_contributions: {
      title: 'SSS、PhilHealth 與 Pag-IBIG',
      allowed: '你自己的強制提繳，政府機關人員則為 GSIS',
      not_allowed: 'MP2 及其他自願儲蓄\n僱主負擔的部分',
    },
    ph_union: {
      title: '工會會費',
      allowed: '從你薪資扣除的會費',
      not_allowed: '專業團體的會費',
    },
    ph_small_benefits: {
      title: '小額福利',
      allowed: '米糧、制服、醫療等 BIR 限額內的類似福利（de minimis）',
      not_allowed: '超過這些限額的部分',
    },
    ph_donations: {
      title: '捐款',
      allowed: '由事業捐給經認證的慈善機構、教會和學校',
      not_allowed: '對個人的捐贈\n未經認證的團體',
    },
    ph_standard: {
      title: '標準扣除額',
      allowed: '銷售額的固定比例，無須收據',
    },
    ph_flat_free: {
      title: '免稅銷售額',
      allowed: '適用 8% 稅率且沒有薪資的所有人',
    },
    pl_costs: {
      title: '受僱者費用',
      allowed: '所有有工作者\n住在其他城鎮時可多扣',
    },
    pl_free_pay: {
      title: '免稅薪資',
      allowed: '來自工作或委任契約的薪資，限年度額度內\n營業所得也適用，但未滿 26 歲的情況除外',
    },
    pl_child_relief: {
      title: '子女稅額抵減',
      allowed: '每名子女，第三名起金額更高\n未用完的部分會退還，最高以你的提繳額為限',
    },
    pl_social: {
      title: '社會保險費',
      allowed: '你自己負擔的部分，見 PIT-11',
      not_allowed: '僱主負擔的部分\n9% 的健康保險費',
    },
    pl_own_social: {
      title: '事業的社會保險',
      allowed: '你自己的 ZUS 提繳',
      not_allowed: '為員工繳的提繳款：屬於成本',
    },
    pl_own_health: {
      title: '健康保險費',
      allowed: '你自己 ZUS 款項中的健康保險部分',
      not_allowed: '私人健康保障',
    },
    pl_author: {
      title: '作者費用',
      allowed: 'PIT-11 上創作性工作的 50% 費用\n與免稅薪資共用一個額度',
      not_allowed: '未轉讓著作權的工作',
    },
    pl_tickets: {
      title: '定期票',
      allowed: '工作用的記名公車、火車或市區定期票，且費用高於定額時',
      not_allowed: '油費和單程票',
    },
    pl_union: {
      title: '工會會費',
      allowed: '直接或從薪資繳給工會的會費',
      not_allowed: '繳給其他團體的會費',
    },
    pl_ikze: {
      title: 'IKZE',
      allowed: '你自己存入 IKZE 退休帳戶的款項',
      not_allowed: 'IKE 與 PPK',
    },
    pl_internet: {
      title: '網路費',
      allowed: '帳單上的家用或行動網路費\n連續兩年內，一生僅限一次',
      not_allowed: '路由器和安裝費',
    },
    pl_thermo: {
      title: '住宅節能工程',
      allowed: '你自有房屋的隔熱、窗戶、熱泵或太陽能板\n每人累計最高 53,000 zł，並非每年都有',
      not_allowed: '瓦斯鍋爐和冷氣機\n補助已支付的部分',
    },
    pl_rehab: {
      title: '身心障礙費用',
      allowed: '治療、復健住宿和醫療器材\n用車、嚮導、輔助犬和失禁用品：每項最高 2,280 zł',
      not_allowed: '家電\n已獲補償的費用',
    },
    pl_medicines: {
      title: '身心障礙者的藥品',
      allowed: '專科醫師建議的藥品：填入每月超過 100 zł 的部分',
      not_allowed: '沒有專科醫師建議的藥品',
    },
    pl_mortgage: {
      title: '舊房貸利息',
      allowed: '2002 至 2006 年間簽訂的貸款',
      not_allowed: '2007 年起的貸款\n貸款本金的還款\n貸款中超過住宅完工年份限額的部分',
    },
    pl_donations: {
      title: '捐款',
      allowed: '轉帳給慈善機構和教區\n捐血：每公升 130 zł，2027 年起為 260 zł',
      not_allowed: '現金及對個人的贈與',
    },
    pl_church_care: {
      title: '教會慈善工作',
      allowed: '為教會的照護工作所捐的款項，並附使用情況報告',
      not_allowed: '為禮拜所捐的款項',
    },
    se_capital: {
      title: '利息、股息與資本利得',
      allowed: '銀行利息、股息及出售所得',
      not_allowed: 'ISK 帳戶：只計入其年度標準所得',
    },
    se_basic: {
      title: '基本扣除額',
      allowed: '所有有所得者\n年長者可多扣',
    },
    se_job: {
      title: '就業稅額抵減',
      allowed: '工作的薪資或利潤',
    },
    se_pension_fee: {
      title: '退休金提繳稅額抵減',
      allowed: '你繳納的全部退休金費用',
    },
    se_earned: {
      title: '勞動所得稅額抵減',
      allowed: '超過一小額年度金額的所得',
    },
    se_region: {
      title: '地區減額',
      allowed: '北部及內陸的市鎮',
    },
    se_travel: {
      title: '上下班交通',
      allowed: '定期票，或自行開車每天可節省兩小時的情況',
      not_allowed: '在家的日子\n停車費',
    },
    se_work_costs: {
      title: '其他工作費用',
      allowed: '你的工作所需的工具、防護服及執照',
      not_allowed: '一般衣物、書桌或手機\n僱主提供的物品',
    },
    se_away: {
      title: '外地工作',
      allowed: '距離超過 50 公里的工作地點的租金，以及第一個月的餐費\n每週一趟回家的旅費',
      not_allowed: '家人探訪',
    },
    se_business_trips: {
      title: '出差',
      allowed: '你自己的車，以及過夜出差的天數',
      not_allowed: '僱主已支付的行程',
    },
    se_pension: {
      title: '退休儲蓄',
      allowed: '你自己的退休保單或 IPS 帳戶',
      not_allowed: '存入 ISK 的儲蓄\n雇主已為你提撥退休金時，超過營業利潤一定比例的部分',
    },
    se_support: {
      title: '前配偶贍養費',
      allowed: '協議或法院裁定的定期贍養費',
      not_allowed: '子女扶養費',
    },
    se_interest: {
      title: '貸款利息',
      allowed: '房貸、有擔保的汽車貸款或以上市股票為擔保的貸款',
      not_allowed: '無擔保貸款\n學生貸款',
    },
    se_unemployment: {
      title: '失業基金',
      allowed: '繳給你的 a-kassa 的費用',
      not_allowed: '工會會費和所得保障保險',
    },
    se_gifts: {
      title: '捐款',
      allowed: '捐給 Skatteverket 核准的慈善機構，每次至少 200 kr，全年至少 2,000 kr',
      not_allowed: '物品\n未經核准的機構',
    },
    se_rut: {
      title: '家事服務（RUT）',
      allowed: '清潔、園藝、搬家及托兒的人工費',
      not_allowed: '材料費和交通費\n現金',
    },
    se_rot: {
      title: '住宅修繕（ROT）',
      allowed: '你自有住宅的修繕和增建的人工費',
      not_allowed: '材料費\n你承租的住宅',
    },
    se_solar: {
      title: '太陽能板',
      allowed: '你自有住宅的太陽能板人工費和材料費',
      not_allowed: '新的保險絲箱',
    },
    se_charger: {
      title: '電池與充電樁',
      allowed: '搭配太陽能板的電池或汽車充電器的人工費和材料費',
      not_allowed: '沒有太陽能板的電池',
    },
    no_savings: {
      title: '已收利息',
      allowed: '銀行存款利息，已預先填入你的申報書',
      not_allowed: '你支付的利息',
    },
    no_dividends: {
      title: '股息與股票利得',
      allowed: '股息和利得，減去損失和無風險報酬扣除額（skjermingsfradrag）',
      not_allowed: '你尚未提領的股票儲蓄帳戶資金',
    },
    no_allowance: {
      title: '個人免稅額',
      allowed: '所有居住在挪威的人',
    },
    no_flat: {
      title: '最低扣除額',
      allowed: '薪資或退休金的一定比例，取代實際工作費用',
    },
    no_north: {
      title: '北部扣除額',
      allowed: 'Finnmark 和 Nord-Troms，稅率也較低',
    },
    no_young: {
      title: '青年就業扣除額',
      allowed: '抽籤選中參加試辦的年輕人，薪資越高減得越少',
    },
    no_pension: {
      title: '退休金稅額抵減',
      allowed: '國家老年年金，隨金額增加而減少',
    },
    no_interest: {
      title: '貸款利息',
      allowed: '房貸、學貸、車貸和消費貸款，以及你在住宅合作社貸款中的分攤部分',
      not_allowed: '貸款本金的還款\n催收費用',
    },
    no_childcare: {
      title: '托兒費',
      allowed: '幼兒園、課後照顧或保母',
      not_allowed: '餐費\n運動和假期營隊',
    },
    no_ips: {
      title: '退休儲蓄（IPS）',
      allowed: '12 月 31 日前存入你自己 IPS 帳戶的款項',
      not_allowed: '一般基金和股票帳戶',
    },
    no_donations: {
      title: '捐款',
      allowed: '捐給核准的組織，一年內給其中一個至少 500 kr',
      not_allowed: '物品\n組織未申報的捐款',
    },
    no_work_costs: {
      title: '實際工作費用',
      allowed: '工具、工作服、居家辦公室或為工作搬家，且高於最低扣除額時',
      not_allowed: '為取得新學位而進修\n通勤，另有專屬項目',
    },
    no_union: {
      title: '工會會費',
      allowed: '繳給有團體協約的工會的會費',
      not_allowed: '第二個工會的第二個上限',
    },
    no_travel: {
      title: '上下班與返家交通',
      allowed:
        '任何交通工具的最短路線\n每年超過 3,300 kr 的過路費和渡輪費，且開車每天可節省兩小時的情況',
      not_allowed: '停車費\n單程少於 2.5 公里',
    },
    no_lodging: {
      title: '外地工作',
      allowed: '為工作而過夜住宿處的租金和電費\n餐費，僅限住處無法煮食的情況',
      not_allowed: '僱主已負擔的部分\n同一地點超過 24 個月',
    },
    no_work_pension: {
      title: '工作退休金',
      allowed: '從你薪資扣除的自付部分',
      not_allowed: '僱主繳納的部分',
    },
    no_bsu: {
      title: '購屋儲蓄（BSU）',
      allowed: '12 月 31 日前的存款，至你滿 33 歲的年度為止，累計最高 300,000 kr',
      not_allowed: '你擁有住宅的年度\n帳戶賺得的利息',
    },
    dk_savings: {
      title: '已收利息',
      allowed: '銀行及你借出款項的利息',
      not_allowed: '股息，另有專屬項目',
    },
    dk_dividends: {
      title: '股息與股票利得',
      allowed: '股息和股票利得',
      not_allowed: 'aktiesparekonto，另有專屬稅制',
    },
    dk_personal: {
      title: '個人免稅額',
      allowed: '所有人；未用完的部分轉給配偶\n配偶未用完的部分這裡不計入',
    },
    dk_employment: {
      title: '就業扣除額',
      allowed: '所有有工作者，依薪資和退休金計算',
    },
    dk_job: {
      title: '工作扣除額',
      allowed: '所有工作所得超過一年度金額者',
    },
    dk_single_parent: {
      title: '單親扣除額',
      allowed: '有工作的單親',
    },
    dk_senior: {
      title: '年長者扣除額',
      allowed: '退休年齡前最後幾年仍有工作者',
    },
    dk_pension_extra: {
      title: '額外退休金扣除額',
      allowed: '你和你的工作單位繳入退休金的一部分',
    },
    dk_commute_extra: {
      title: '額外通勤扣除額',
      allowed: '所得較低者，在通勤扣除額之外另加',
    },
    dk_interest_relief: {
      title: '利息減免',
      allowed: '你支付的淨利息，限年度上限內',
    },
    dk_green: {
      title: '綠色支票',
      allowed: '最多兩名子女和領退休金者，所得較低時',
    },
    dk_pension: {
      title: '私人年金（ratepension）',
      allowed: '你自己存入 ratepension 的款項',
      not_allowed: 'Aldersopsparing\n薪資中已繳入的部分：那裡的 ratepension 占用同一上限',
    },
    dk_interest: {
      title: '貸款利息',
      allowed: '房貸、銀行貸款、信用卡及學生貸款',
      not_allowed: '貸款本金的還款\n欠稅利息',
    },
    dk_commuting: {
      title: '通勤',
      allowed:
        '上班的每一天，來回超過 24 公里的部分，任何交通工具\n每天超過 120 公里時，填入一半的公里數\n住在偏遠市鎮時，全部公里數都計入，每公里 3.51 kr（2027 年起為 2.70 kr）',
      not_allowed: '在家或生病的日子\n公司車',
    },
    dk_union: {
      title: '工會會費',
      allowed: '你的工會申報的一般會費',
      not_allowed: '屬於 a-kasse 的部分',
    },
    dk_akasse: {
      title: '失業保險',
      allowed: 'A-kasse、efterløn 和 fleksydelse',
      not_allowed: '工會會費',
    },
    dk_services: {
      title: '居家協助',
      allowed: '清潔、居家托兒或園藝的人工費，以數位方式支付',
      not_allowed: '材料費\n現金',
    },
    dk_renovation: {
      title: '綠色整修',
      allowed: '隔熱、窗戶或熱泵的人工費，由已登記增值稅的公司施作',
      not_allowed: '材料費及新建工程\n獲公共補貼的工程',
    },
    dk_exercise: {
      title: '運動與音樂課程',
      allowed: '商業健身房、瑜伽或音樂課，限 30 歲以上',
      not_allowed: '運動俱樂部\n有補助的夜間課程',
    },
    dk_work_costs: {
      title: '其他工作費用',
      allowed: '維持專業技能的課程和專業書籍',
      not_allowed: '一般衣物和餐食\n進修',
    },
    dk_travel: {
      title: '出差與雙重家計',
      allowed: '臨時工作地點 24 小時以上的餐費與住宿費',
      not_allowed: '當日往返的行程\n僱主已負擔的部分',
    },
    dk_child_support: {
      title: '子女扶養費',
      allowed: '依書面協議支付的款項，超過每月標準金額的部分',
      not_allowed: '登記在你名下的子女',
    },
    dk_spouse_support: {
      title: '前配偶贍養費',
      allowed: '分居或離婚後的款項',
      not_allowed: '同居期間的款項',
    },
    dk_charity: {
      title: '捐款',
      allowed: '持有你 CPR 號碼的核准慈善機構和宗教團體',
      not_allowed: '會員費\n購買商品',
    },
    tr_contributions: {
      title: '社會保險',
      allowed: '所有有薪資者，以年度上限為限',
    },
    tr_minimum_wage: {
      title: '最低工資免稅',
      allowed: '最低工資的稅額，所有有薪資者適用',
    },
    tr_disability: {
      title: '身心障礙扣除額',
      allowed: '依障礙程度，適用於你或你扶養的人\n自由業也適用，但帳簿齊全的商人不適用',
    },
    tr_rent_free: {
      title: '免稅租金',
      allowed: '出租房屋的租金，所有房屋合計每年一個額度：未超過額度時無須申報\n商店或辦公室不適用',
    },
    tr_rent_costs: {
      title: '租金定額費用',
      allowed: '租金的固定比例，無須收據',
    },
    tr_insurance: {
      title: '健康與個人保險',
      allowed: '你、配偶和子女的健康險、意外險、死亡險或失能險',
      not_allowed: '個人退休金（BES）\n明年度的保障',
    },
    tr_life: {
      title: '儲蓄型壽險',
      allowed: '你、配偶和子女的保費',
      not_allowed: '個人退休金（BES）',
    },
    tr_union: {
      title: '工會會費',
      allowed: '薪資單上或工會收據上的會費',
      not_allowed: '其他協會的會費',
    },
    tr_education: {
      title: '教育',
      allowed:
        '私立學校、托兒所、課程、書籍和校車，須有發票\n你、配偶及未滿 18 歲的子女（在學則為未滿 25 歲）',
      not_allowed: '公立和基金會大學的學費\n國外學校',
    },
    tr_health: {
      title: '健康',
      allowed:
        '檢查、檢驗、手術、藥品、眼鏡和隱形眼鏡，須有發票\n你、配偶及未滿 18 歲的子女（在學則為未滿 25 歲）',
      not_allowed: '國外治療',
    },
    tr_donations: {
      title: '捐款',
      allowed: '享有免稅資格的公共機構、公益協會和基金會',
      not_allowed: '其他協會\n對個人的捐贈',
    },
    tr_donations_full: {
      title: '不受上限的捐款',
      allowed: '捐給 Kızılay、Yeşilay 或 Darülaceze 的現金\n公立學校、醫院及 AFAD 募款活動',
      not_allowed: '私立學校和診所\n民間募款活動',
    },
    tr_bagkur: {
      title: 'Bağ-Kur',
      allowed: '你當年為自己繳納的保費',
      not_allowed: '仍未繳的保費',
    },
    tr_export: {
      title: '對國外客戶的服務',
      allowed: '為國外客戶從事軟體、設計、工程或資料工作的利潤，且及時匯回土耳其',
      not_allowed: '在土耳其使用的服務',
    },
    ua_rent: {
      title: '已收租金',
      allowed: '住宅或其他建築的租金，按 5% 課稅',
      not_allowed: '土地按 18% 課稅：請填在其他所得項下\n公司或個人商號支付的租金，對方已代扣稅款',
    },
    ua_rent_before: {
      title: '2026 年 10 月 23 日前的租金',
      allowed: '舊稅率適用期間收到的不動產租金',
      not_allowed: '自那時起收到的租金',
    },
    ua_benefit: {
      title: '社會稅務優惠（ПСП）',
      allowed: '僱主每月未課稅的金額，見所得證明',
      not_allowed: '同時有兩位僱主',
    },
    ua_education: {
      title: '教育',
      allowed:
        '烏克蘭的幼兒園、學校、音樂或體育學校、職業學校或大學的學費\n你、配偶、父母、子女或由你監護的孩子的都可以',
      not_allowed: '國外學校\n宿舍',
    },
    ua_mortgage: {
      title: '房貸利息',
      allowed: '主要住所貸款的利息；超過 100 平方公尺時，只計算 100 平方公尺的部分',
      not_allowed: '貸款本金的還款\n第二住所\n第十年之後',
    },
    ua_life: {
      title: '人壽保險與退休金',
      allowed: '你自己五年以上的人壽保單、退休基金或退休金存款',
      not_allowed: '醫療、汽車或旅行保險\n沒有保障的月份：上限按月計算',
    },
    ua_life_family: {
      title: '家人的人壽保險與退休金',
      allowed: '配偶、父母或子女的保單和退休金繳款',
      not_allowed: '醫療險、車險或旅遊險\n沒有投保的月份：上限按月計算',
    },
    ua_rent_home: {
      title: '房租',
      allowed: '你承租的住宅，須有正式契約',
      not_allowed: '國家為你支付住房費用時',
    },
    ua_housing: {
      title: '平價住宅',
      allowed: '依國家平價住宅計畫購屋的費用',
      not_allowed: 'єОселя，只計利息\n一般購屋',
    },
    ua_fertility: {
      title: '生育治療',
      allowed: '輔助生殖，收據須為你本人名下',
      not_allowed: '藥品及其他治療',
    },
    ua_adoption: {
      title: '收養',
      allowed: '收養所需的國家服務費和規費',
      not_allowed: '其他費用',
    },
    ua_vehicle: {
      title: '車輛改裝',
      allowed: '你自己的汽車改裝為使用瓦斯或生質燃料',
      not_allowed: '改裝為電動\n購買或維修汽車',
    },
    ua_donations: {
      title: '捐款',
      allowed: '捐給非營利組織登記冊上機構的金錢或物品',
      not_allowed: '志工的個人卡片\nUNITED24 和國家銀行帳戶',
    },
    br_flat: {
      title: '定額扣除',
      allowed: '所有人，取代其他所有申報項目',
    },
    br_dependants: {
      title: '受扶養人',
      allowed: '你扶養的每個人，採完整模式',
    },
    br_senior: {
      title: '65 歲起的退休金',
      allowed: '從年滿 65 歲當月起，每筆退休金的一部分',
    },
    br_reduction: {
      title: '低所得減額',
      allowed: '所得較低者，低於年度上限時全部稅額免繳',
    },
    br_inss: {
      title: 'INSS',
      allowed: '從你薪資扣繳或自行繳納的社會保險',
      not_allowed: '第 13 個月薪資的 INSS\n家事人員的 INSS',
    },
    br_health: {
      title: '健康',
      allowed: '你本人和受扶養人的醫師、牙醫、心理師、醫院、檢查和醫療保險費用',
      not_allowed: '醫院帳單以外的藥品和疫苗\n健康計畫已補償的部分',
    },
    br_education: {
      title: '教育',
      allowed: '你本人和受扶養人的學校、大學、技職和研究所學費',
      not_allowed: '語言、音樂和運動課程\n書籍、制服及考試課程',
    },
    br_pension: {
      title: '私人年金（PGBL）',
      allowed:
        '存入 PGBL 或工作單位計畫中你自己負擔部分的款項\n限同時繳納 INSS 或公務員制度，或已領取其年金者',
      not_allowed: 'VGBL\n僱主負擔的部分',
    },
    br_alimony: {
      title: '贍養費',
      allowed: '法院或公證契約所訂的款項',
      not_allowed: '自願支付的款項\n你同時申報為受扶養人的子女',
    },
    br_funds: {
      title: '兒童與長者基金、文化',
      allowed: '兒童及長者的官方基金\n核准的文化及資源回收專案',
      not_allowed: '直接捐給慈善機構的款項\n政黨\n依第 26 條的 Rouanet 專案，只計入一部分',
    },
    br_sport: {
      title: '運動專案',
      allowed: '經運動部核准的專案',
      not_allowed: '俱樂部會籍',
    },
    mx_exempt: {
      title: '免稅薪資',
      allowed: '年終獎金、假期津貼、利潤分享及加班費中的免稅部分',
      not_allowed: '你的一般薪資',
    },
    mx_blind: {
      title: '租金定額扣除 35%',
      allowed: '所有不申報實際費用的人',
    },
    mx_dividends: {
      title: '股息',
      allowed: '墨西哥公司的股息\n另有 10% 已被永久扣繳：請勿填寫',
      not_allowed: '上市股票的利得，分開課稅',
    },
    mx_predial: {
      title: '財產稅',
      allowed: '你出租的不動產的 predial',
      not_allowed: '其他費用：定額 35% 已涵蓋',
    },
    mx_medical: {
      title: '醫療費用',
      allowed:
        '醫師、牙醫、心理師、營養師、醫院及檢驗，須有 CFDI\n你、配偶、父母、子女或孫子女的費用',
      not_allowed: '藥局購買的藥品\n保險公司已支付的部分',
    },
    mx_glasses: {
      title: '眼鏡',
      allowed: '有度數的眼鏡，CFDI 上載明鏡片',
      not_allowed: '太陽眼鏡',
    },
    mx_insurance: {
      title: '健康保險',
      allowed: '你、配偶、父母、子女或孫子女的醫療保障保費',
      not_allowed: '人壽險和車險',
    },
    mx_mortgage: {
      title: '房貸利息',
      allowed: '貸款機構年度對帳單上的實質利息',
      not_allowed: '還款和名目利息\n你出租的住宅\n貸款中超過 750,000 UDIS（約 $650 萬）的部分',
    },
    mx_bus: {
      title: '校車',
      allowed: '子女或孫子女的學校強制每位學生都要付費的校車',
      not_allowed: '自選的交通及汽油',
    },
    mx_funeral: {
      title: '喪葬',
      allowed: '配偶、父母、祖父母、子女或孫子女的喪葬費',
      not_allowed: '預先付費的計畫',
    },
    mx_donations: {
      title: '捐款',
      allowed: 'SAT 名單上的機構（donatarias autorizadas）\n上限依去年所得計算；此處以今年所得代替',
      not_allowed: '對個人的捐贈',
    },
    mx_tuition: {
      title: '私立學校',
      allowed:
        '從 preescolar 到 bachillerato、具 RVOE 的學校的月費\n年內升上更高階段的子女，適用較高的上限',
      not_allowed: '註冊費、書籍和制服\n大學',
    },
    mx_retirement: {
      title: '退休儲蓄',
      allowed: '存入你的 Afore 的長期自願儲蓄，或個人退休計畫',
      not_allowed: '僱主的繳款\n65 歲前可提領的儲蓄',
    },
    mx_savings: {
      title: '特別儲蓄帳戶',
      allowed: '依第 185 條的帳戶、保險或基金',
      not_allowed: '一般儲蓄',
    },
    mx_disability: {
      title: '身心障礙費用',
      allowed: '治療、護理和輔具，須有 50% 以上的證明',
      not_allowed: '未載明障礙的發票',
    },
    in_standard: {
      title: '標準扣除額',
      allowed: '所有有薪資或退休金者',
    },
    in_repairs: {
      title: '租金的 30%',
      allowed: '所有出租住宅者，用於維修和保險',
    },
    in_disability: {
      title: '身心障礙',
      allowed: '你本人，須有證明',
    },
    in_dependant_care: {
      title: '照顧身心障礙親屬',
      allowed: '你支付的治療、照護、訓練和復健費用\n為該親屬投保的核准保險計畫',
      not_allowed: '沒有證明或自行申報的親屬',
    },
    in_first_home_loan: {
      title: '首購住宅額外利息',
      allowed:
        '2019 年 4 月至 2022 年 3 月核准的貸款，利息超過房貸上限的部分\n你的首購住宅，印花稅估值不超過 ₹450 萬',
      not_allowed: '之後核准的貸款',
    },
    in_vehicle_loan: {
      title: '電動車貸款',
      allowed: '2019 年 4 月至 2023 年 3 月核准的貸款的利息',
      not_allowed: '貸款本金的還款\n之後核准的貸款',
    },
    in_rebate: {
      title: '稅額回扣',
      allowed: '所得較低者：低於年度上限不必繳稅，新制的上限更高',
    },
    in_savings: {
      title: '儲蓄與保險（80C）',
      allowed: 'EPF、PPF、ELSS、NSC、Sukanya 及五年期節稅定存\n人壽保險、兩名子女的學費、房貸本金',
      not_allowed: '僱主負擔的 EPF 部分\n你父母的人壽保險',
    },
    in_rent: {
      title: '房租',
      allowed: '你承租自住的住宅，須有租金收據\n付給擁有該住宅的父母的租金',
      not_allowed:
        '你自有的住宅，或你的配偶或子女所擁有、你居住的住宅\n租金超過 ₹1 lakh 時缺少房東的 PAN',
    },
    in_health: {
      title: '健康保險',
      allowed:
        '你、配偶和子女的保費，非現金支付\n健康檢查，最高 ₹5,000\n未投保且年滿 60 歲者的醫療費',
      not_allowed: '僱主支付的保障\n姻親、兄弟姊妹',
    },
    in_health_parents: {
      title: '父母的健康保險',
      allowed: '你父母的保費，非現金支付\n未投保且年滿 60 歲的父母的醫療費',
      not_allowed: '姻親',
    },
    in_home_loan: {
      title: '房貸利息',
      allowed: '你自住住宅的利息，須在房屋完工後',
      not_allowed:
        '貸款本金的還款：屬於儲蓄（80C）\n維修超過 ₹30,000，或在貸款後超過五年才完工的住宅',
    },
    in_municipal_tax: {
      title: '地方稅',
      allowed: '你出租住宅當年所繳的財產稅',
      not_allowed: '社區管理費和維修費：30% 已涵蓋',
    },
    in_let_interest: {
      title: '出租住宅的貸款利息',
      allowed: '你出租住宅的貸款利息',
      not_allowed: '貸款本金的還款',
    },
    in_nps: {
      title: '額外 NPS',
      allowed: '你自己存入 NPS 的款項，在 80C 之外',
      not_allowed: '已計入 80C 的盧比\n僱主負擔的部分',
    },
    in_nps_employer: {
      title: '僱主的 NPS',
      allowed: '僱主存入你 NPS 的款項，兩種稅制都適用',
      not_allowed: '你自己的存款',
    },
    in_education_loan: {
      title: '教育貸款利息',
      allowed: '為十二年級之後的學業所借銀行貸款的利息\n最長八年',
      not_allowed: '貸款本金的還款\n親友的貸款',
    },
    in_deposit_interest: {
      title: '存款利息',
      allowed: '儲蓄帳戶利息，也計入你的其他所得\n60 歲起，所有存款利息',
      not_allowed: '60 歲前的定期存款\n債券',
    },
    in_illness: {
      title: '重大疾病',
      allowed: '癌症、腎衰竭及其他列名疾病，須有專科醫師處方\n你本人或受扶養人，包括父母',
      not_allowed: '一般疾病\n保險已支付的部分',
    },
    in_donations: {
      title: '捐款',
      allowed: '經核准的慈善機構，以銀行付款，並附 Form 114',
      not_allowed: '超過 ₹2,000 的現金\n物品和食物',
    },
    in_donations_full: {
      title: '捐給國家基金的款項',
      allowed: 'PM CARES、總理及各邦首席部長救濟基金',
      not_allowed: '超過 ₹2,000 的現金',
    },
    in_professional_tax: {
      title: '職業稅',
      allowed: '從你薪資扣繳的邦稅',
      not_allowed: '所得稅和 EPF',
    },
    in_child_allowance: {
      title: '子女津貼',
      allowed: '僱主為兩名子女發放的津貼：學費每人每月最高 ₹3,000，宿舍 ₹9,000',
      not_allowed: '沒有津貼的學費',
    },
    cn_basic: {
      title: '基本減除費用',
      allowed: '所有人，全年計算',
    },
    cn_children: {
      title: '子女',
      allowed: '每名子女從出生到全日制就學結束，按月計算',
    },
    cn_elders: {
      title: '年滿 60 歲的父母',
      allowed: '兩位父母共用一個金額，與兄弟姊妹分攤',
    },
    cn_rent: {
      title: '房租',
      allowed: '依城市而定的固定金額，不論租金多少',
    },
    cn_loan: {
      title: '首套住房貸款',
      allowed: '每月固定金額，不論利息多少',
    },
    cn_study: {
      title: '繼續教育',
      allowed: '在中國就讀的學位課程，按月計算\n官方清單上的證書，一次',
    },
    cn_bonus: {
      title: '年終獎金',
      allowed: '每年發放一次的獎金（全年一次性獎金），較省稅時可分開課稅',
      not_allowed: '每月和每季的獎金：屬於薪資',
    },
    cn_contributions: {
      title: '社會保險與住房公積金',
      allowed:
        '你自己負擔的養老、醫療、失業保險和住房公積金\n各城市費率不同：請以薪資單上的數字為準',
      not_allowed: '僱主負擔的部分',
    },
    cn_pension: {
      title: '個人養老金',
      allowed: '今年存入你的個人養老金帳戶的款項',
      not_allowed: '其他養老金產品',
    },
    cn_illness: {
      title: '大病醫療',
      allowed: '你自己支付的、屬於公共保險目錄內的費用\n限你本人、配偶或未滿 18 歲子女，一次一人',
      not_allowed: '目錄以外的項目\n你父母的帳單',
    },
    cn_health_insurance: {
      title: '商業健康保險',
      allowed: '附有稅優識別碼的保單',
      not_allowed: '其他任何健康保險',
    },
    cn_annuity: {
      title: '企業年金',
      allowed: '你自己負擔的企業年金或職業年金部分，薪資上限為所在城市平均工資的三倍',
      not_allowed: '僱主負擔的部分',
    },
    cn_donations: {
      title: '公益慈善捐贈',
      allowed: '透過合格慈善機構或政府部門，並有收據',
      not_allowed: '直接贈與個人',
    },
    nz_earner: {
      title: '獨立所得者稅額抵減',
      allowed: '中等所得，沒有家庭稅額抵減或福利',
    },
    nz_donations: {
      title: '捐款',
      allowed: '學校、幼稚園、教會及核准的慈善機構，每筆 $5 以上\n即使無須繳稅也會退還',
      not_allowed: '學費、課程費、抽獎券和物品\n透過薪資的捐款',
    },
    nz_family_boost: {
      title: 'FamilyBoost',
      allowed: '領有執照的幼兒教育中心費用，每季申報',
      not_allowed: 'Childcare Subsidy 已支付的費用\n捐給中心的款項',
    },
    nz_income_protection: {
      title: '所得保障保險',
      allowed: '理賠金須課稅的保障',
      not_allowed: '人壽保險',
    },
    nz_tax_agent: {
      title: '稅務代理人',
      allowed: '準備申報書的費用\n你付給 Inland Revenue 的利息',
      not_allowed: '罰款',
    },
    nz_investment_costs: {
      title: '投資成本',
      allowed: '為購買股票所借貸款的利息\n利息或股息的佣金',
      not_allowed: '銀行費用和房貸利息',
    },
    nz_imputation: {
      title: '股息可扣抵稅額',
      allowed: '紐西蘭股息上的抵減額，也計入你的其他所得\n不會退還，用不完的留到下一年',
      not_allowed: '外國股息',
    },
    jp_disaster: {
      title: '災後清理',
      allowed: '暴風雨、地震或降雪後，一年內的清除瓦礫和修繕',
      not_allowed: '保險已支付的部分',
    },
    th_gpf: {
      title: '政府退休基金（GPF）',
      allowed: '你身為公務員自己的提繳（กบข.）',
      not_allowed: '政府的提繳',
    },
    th_spouse_life: {
      title: '配偶的人壽保險',
      allowed: '為無所得的配偶投保十年以上的保單，且全年已婚',
      not_allowed: '有收入的配偶：他們自行申報',
    },
    de_spouse_work: {
      title: '你配偶的工作費用',
      allowed: '申報書上另一人的通勤、在家工作日、設備與課程',
      not_allowed: '你自己的費用，另有專屬項目',
    },
    de_riester: {
      title: 'Riester 契約',
      allowed: '你自己的繳款，不含國家津貼\n2027 年以前的契約：較新的契約限額不同，這裡不計算',
      not_allowed: '沒有證書的契約\n基礎年金（Rürup）',
    },
    pl_internet_last: {
      title: '網路費，第二年',
      allowed: '帳單上的家用或行動網路費，若你首次申報是 2026 年',
      not_allowed: '首次申報：此減免已結束\n路由器和安裝費',
    },
    fr_spouse_costs: {
      title: '你配偶的工作費用',
      allowed: '通勤費，依官方級距計算\n外食、工作服及課程',
      not_allowed: '單程超過 40 公里且無正當理由\n僱主已補償的部分',
    },
    mx_subsidy: {
      title: '就業補貼',
      allowed: '你的薪資單上顯示有補貼的月份，限低薪者',
      not_allowed: '薪資較高的月份',
    },
    mx_business_income: {
      title: '營業收入',
      allowed: '附有 CFDI 的費用和銷售',
      not_allowed: 'RESICO 下的收入，另有專屬申報',
    },
    ph_donations_full: {
      title: '全額計入的捐款',
      allowed: '政府的優先專案\n證書上載明可全額計入的經認證非政府組織',
      not_allowed: '捐給經認證慈善機構的其他捐款',
    },
    es_disabled_family: {
      title: '家中有身心障礙者',
      allowed:
        '你每名持有證明的子女或父母，且你在工作或領取給付\n父母雙方都申報的子女，各計一半\n即使無須繳稅也會退還',
    },
    us_scholarship: {
      title: '學校獎學金捐贈',
      allowed: '捐給你所在州名單內獎學金團體的現金',
      not_allowed: '未加入計畫的州內的捐款\n同一筆捐贈已列為捐款申報\n州稅額抵減已退回的部分',
    },
    id_borne: {
      title: '國家代繳的稅',
      allowed: '在其涵蓋的行業中，月薪最高 Rp1,000 萬\n你的僱主將其加到你的薪資中',
    },
    kr_insurance_disabled: {
      title: '身心障礙保險',
      allowed: '專為身心障礙者設計的保單，為你或受扶養人投保',
      not_allowed: '已在上方計入的同一筆保費',
    },
    kr_religious: {
      title: '宗教捐款',
      allowed: '教會、寺廟和其他宗教團體',
      not_allowed: '沒有收據的奉獻',
    },
    se_rental_income: {
      title: '租金',
      allowed: '你自己的房屋或度假屋的租金：40,000 kr 及其五分之一免稅',
      not_allowed: '合作社公寓，改計月費而不是五分之一',
    },
    ie_widowed_parent: {
      title: '喪偶父母稅額抵減',
      allowed: '家中有子女的父母，在配偶過世後五年內',
    },
    it_pay_bonus: {
      title: '低薪獎金',
      allowed: '薪資中沒有發放這些獎金的員工\n即使無須繳稅也會發放',
    },
    de_alimony: {
      title: '前配偶贍養費',
      allowed: '前配偶在 Anlage U 上同意的贍養費\n另加其基本醫療保險，這裡不計入',
      not_allowed: '子女扶養費',
    },
    it_alimony: {
      title: '前配偶贍養費',
      allowed: '法院裁定的定期給付',
      not_allowed: '子女扶養費\n一次性給付',
    },
    it_disabled_care: {
      title: '身心障礙照護',
      allowed: '為你或近親聘請的護理師、治療師、照護人員和家庭醫師，以及藥品',
      not_allowed: '專科醫師和手術：屬於醫療費用',
    },
    it_music: {
      title: '兒童音樂',
      allowed: '5 至 18 歲就讀音樂學院、合唱團、樂隊和登記有案音樂學校',
      not_allowed: '私人課程\n所得超過 €36,000 者',
    },
    it_agent: {
      title: '房仲',
      allowed: '購買主要住所的仲介費',
      not_allowed: '你出租的住宅或第二住所',
    },
    it_funeral: {
      title: '喪葬',
      allowed: '任何人的喪葬費，每人有上限',
      not_allowed: '預先購買的墓地',
    },
    it_aids: {
      title: '身心障礙輔具',
      allowed: '輪椅、升降機，以及有輔助作用的手機或電腦',
      not_allowed: '已列為整修申報的建築工程',
    },
    ca_caregiver: {
      title: '照顧者金額',
      allowed: '身心障礙的子女，或依賴你的成年親屬',
    },
    any_business_income: {
      title: '營業收入',
      allowed: '客戶付款、銷售及佣金\n你的事業當年賺得的一切',
      not_allowed: '你的薪資\n貸款及你自己投入的資金',
    },
    br_business_expense: {
      title: '營業成本',
      allowed: '工作所需的租金、電費、電話費、用品和員工費用',
      not_allowed: '燃料、交通和停車費（業務代表除外）\n設備和融資租賃\n私人開銷',
    },
    fr_rental_expense: {
      title: '租賃成本',
      allowed: '維修、住宅改良、保險、財產稅及仲介費\n租金足以支應部分的貸款利息',
      not_allowed: '超出租金的貸款利息：留待日後的租金扣抵\n新建或擴建\n貸款本金的還款',
    },
    br_rental_expense: {
      title: '租賃成本',
      allowed: '你支付的財產稅（IPTU）和大樓管理費\n仲介費、平台費和代收租金的費用',
      not_allowed: '維修、保險及增建改良\n貸款的利息和還款',
    },
    tr_business_income: {
      title: '營業收入',
      allowed: '客戶付款、銷售及佣金\n你的事業當年賺得的一切',
      not_allowed:
        '你的薪資\n按簡易方式課稅（basit usul）的利潤\n經由預扣 15% 稅款的銀行帳戶收取的內容創作或應用程式收入',
    },
    tr_rental_expense: {
      title: '租賃成本',
      allowed:
        '維修、保險、財產稅及仲介費\n一戶出租住宅購置成本的 5%（連續五年），以及你自住房屋的租金，以收到的租金為限',
      not_allowed: '貸款利息\n增建改良',
    },
    any_business_expense: {
      title: '營業成本',
      allowed: '僅供事業使用的費用\n軟體、用品、廣告、拜訪客戶的交通',
      not_allowed: '私人開銷\n罰款',
    },
    no_rental_income: {
      title: '租金收入',
      allowed:
        '非自住房產的租金\n自住房屋或度假屋的短租，每次未滿 30 天：填入超過 15,000 kr 部分的 85%，不填成本',
      not_allowed: '較長期出租自住房屋的一部分，且你自己至少使用一半：免稅',
    },
    any_rental_income: {
      title: '租金收入',
      allowed: '當年收到的租金',
      not_allowed: '可退還的押金\n出售不動產的款項',
    },
    vn_rental_income: {
      title: '租金收入',
      allowed: '當年收到的租金',
      not_allowed: '短期住宿：屬於營業收入\n可退還的押金',
    },
    cn_rental_income: {
      title: '租金收入',
      allowed: '當年收到的租金，減去為此繳納的稅費',
      not_allowed: '可退還的押金\n出售不動產的款項',
    },
    cn_repairs: {
      title: '出租房產的修繕費用',
      allowed: '有發票的修繕費用，每月最高 ¥800',
      not_allowed: '增建改良和家具',
    },
    ie_rental_expense: {
      title: '租賃成本',
      allowed: '維修、保險、仲介費、RTB 登記費和貸款利息',
      not_allowed: 'Local Property Tax\n貸款本金的還款\n增建改良',
    },
    any_rental_expense: {
      title: '租賃成本',
      allowed: '維修、保險、財產稅及仲介費',
      not_allowed: '貸款還款，但允許的利息除外\n增建改良',
    },
  },
};

export default zhHant;
