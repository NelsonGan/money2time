const ko = {
  countries: {
    MY: '말레이시아',
    SG: '싱가포르',
    ID: '인도네시아',
    PH: '필리핀',
    TH: '태국',
    VN: '베트남',
    BN: '브루나이',
    IN: '인도',
    HK: '홍콩',
    TW: '대만',
    CN: '중국',
    JP: '일본',
    KR: '대한민국',
    AU: '오스트레일리아',
    NZ: '뉴질랜드',
    GB: '영국',
    IE: '아일랜드',
    US: '미국',
    CA: '캐나다',
    DE: '독일',
    FR: '프랑스',
    NL: '네덜란드',
    ES: '스페인',
    IT: '이탈리아',
    PT: '포르투갈',
    PL: '폴란드',
    SE: '스웨덴',
    NO: '노르웨이',
    DK: '덴마크',
    TR: '튀르키예',
    UA: '우크라이나',
    AE: '아랍에미리트',
    SA: '사우디아라비아',
    BR: '브라질',
    MX: '멕시코',
  },
  year_hint: '{{start}}부터 {{end}}까지의 소득',
  estimated: '예상',
  apart: '분리과세 소득',
  nothing_title: '{{country}}에서는 개인소득세를 부과하지 않습니다',
  nothing_body: '청구하거나 신고할 항목이 없습니다.',
  non_resident:
    '비거주자는 다른 과세 규정을 적용받아 대부분의 공제를 청구할 수 없으므로 관리할 항목이 없습니다.',
  withheld: '원천징수세액({{withheld}})',
  paid_yourself: '직접 납부한 세금',
  bank_tax: '은행이 원천징수했거나 본인이 낸 세금',
  income_hint:
    '{{document}}에서 “{{salary}}”는 급여, “{{withheld}}”는 급여에서 원천징수한 세금입니다.',
  prefilled:
    '{{year}}년 급여 기록 {{count}}건으로 미리 채웠습니다. {{document}}에 기재된 세전 급여인 “{{salary}}” 금액으로 수정하세요.',
  add_paid: '급여에서 원천징수한 세금을 추가하면 환급액을 볼 수 있습니다.',
  statement_hint: '영수증은 필요 없습니다. {{document}} 또는 연간 명세서를 사용하세요.',
  other_income: '이자, 배당금, 로열티 등 급여와 함께 신고하는 소득입니다.',
  other_income_apart:
    '로열티, 해외 소득 등 급여와 함께 과세되는 소득입니다. 이자와 배당금은 별도로 과세되므로 제외하세요.',
  deductions: '소득공제',
  credits: '세액공제',
  gives_income: '소득에서 {{amount}} 공제',
  gives_tax: '세액에서 {{amount}} 공제',
  amount_placeholder: '예: 연간 명세서',
  disclaimer:
    '{{authority}}에서 공개한 규정에 따른 예상치입니다. 세금 공제는 대신 신고해 주지 않으며 전문가의 조언을 대체하지 않습니다.',
  summary_other: '사업 및 임대',
  summary_footer: 'Money2Time의 예상치입니다. {{document}} 및 연간 명세서와 대조하세요.',
  hk_provisional: '이미 납부한 예납세액',
  hk_other_income:
    '급여와 같이 과세되는 연금과 기타 소득입니다. 이자, 배당금, 주식 양도차익은 과세되지 않으므로 제외하세요.',
  tw_other_income:
    '신고서에 기재된 연금의 과세 대상 부분과 기타 소득이며, 배우자의 소득도 포함합니다. 원고료와 강연료는 NT$180,000을 넘는 금액의 70%가 반영됩니다. 이자와 배당금은 별도 항목이 있습니다.',
  de_other_income:
    '연금의 과세 대상 부분(Besteuerungsanteil)에서 €102를 뺀 금액, 로열티, 해외 소득입니다. 이자와 배당금은 따로 과세되므로 제외하세요.',
  kr_other_income:
    '연금소득공제를 적용한 공적연금, 로열티, 근로소득과 합산해 과세되는 기타 소득입니다. 이자와 배당금은 따로 과세되므로 제외하세요.',
  th_other_income:
    '로열티, 해외 소득, 급여와 함께 과세되는 그 밖의 소득입니다. 연금은 급여에 입력하세요. 이자와 배당금은 따로 과세되므로 제외하세요.',
  pensions_income:
    '연금, 해외 소득, 급여와 함께 과세되는 그 밖의 소득입니다. 이자와 배당금은 따로 과세되므로 제외하세요.',
  pt_other_income: '연금입니다. 이자와 배당금은 따로 과세되므로 제외하세요.',
  pension_free_income:
    '해외 소득과 급여와 함께 과세되는 그 밖의 소득입니다. 과세되지 않는 공적연금과, 따로 과세되는 이자와 배당금은 제외하세요.',
  tr_other_income:
    '해외 소득 등 급여와 함께 과세되는 소득, 그리고 배당금의 절반(그 절반이 연간 한도, 2026년 ₺400,000을 넘는 경우)입니다. 과세되지 않는 공적연금과 별도로 과세되는 이자는 제외하세요.',
  ua_income_abroad:
    '해외 소득과 급여와 함께 과세되는 기타 소득으로, 4월 30일까지 신고해야 합니다. 과세되지 않는 공적연금과 따로 과세되는 이자와 배당금은 제외하세요.',
  payment_dates: '세금을 분할 납부하는 경우',
  other_dates: '기타 일정',
  vn_rent_return: '임대 소득 신고(01/BĐS)',
  vn_employer: '고용주가 대신 정산',
  vn_business_return: '사업 소득 신고(02/CNKD-TNCN-QTT)',
  cn_business_return: '사업 신고서(经营所得 B表)',
  gb_register: '작년에 신고하지 않았다면 HMRC에 알리기',
  instalment: '분할 납부 {{n}} / {{count}}',
  interim: '중간예납',
  th_half_year: '반기 신고(ภ.ง.ด.94)',
  gb_other_income:
    '과세 대상 연금과 급여성 지원금 등 신고할 기타 소득입니다. 이자와 배당금은 각각 별도 항목에 입력하고 ISA는 제외하세요.',
  ie_other_income:
    '해외 소득과 신고서에 기재할 기타 소득입니다. 직장 연금은 급여에 입력하고, State pension은 별도 질문에 답하세요. 예금 이자는 DIRT로 납세가 끝나므로 제외하세요.',
  us_other_income:
    '연금, Social Security 중 과세분, 실업급여 등 신고할 기타 소득입니다. 이자와 배당금은 각각 별도 항목에 입력하세요.',
  us_estimated: '납부한 추정세액',
  au_other_income:
    '이자, 법인세 공제액을 포함한 배당금, 과세 대상 연금과 급여성 지원금, 양도차익 중 과세분입니다.',
  ca_other_income: '이자, 연금, 양도차익의 절반, 명세서에 기재된 배당금 과세 대상액입니다.',
  fr_other_income:
    '연금과 받은 부양료입니다. 연금의 10%는 자동 공제됩니다. 이자와 배당금은 별도로 과세되므로 제외하세요.',
  nl_other_income:
    '공적연금과 기타 연금, 급여성 지원금, 배우자나 파트너에게 받은 부양료입니다. 부양료에 붙는 건강보험 분담금은 여기에 포함하지 않습니다. 저축과 투자는 box 3에서 별도로 과세되므로 제외하세요.',
  es_other_income:
    '일반세율이 적용되는 기타 소득과 두 번째 주택의 간주 임대료입니다. 연금이나 실업 급여는 급여에 입력하세요. 이자와 배당금은 별도 항목이 있습니다.',
  id_other_income:
    '로열티, 차량 임대료, 해외 소득 등 신고할 기타 소득입니다. 은행 이자와 배당금 등 원천징수로 납세가 끝나는 소득은 제외하세요.',
  ph_other_income:
    '신고할 기타 소득입니다. 은행 이자와 배당금은 원천징수로 납세가 끝나므로 제외하세요.',
  se_other_income:
    '연금 등 신고할 기타 근로소득입니다. 상병급여와 부모급여는 별도 질문에 답하고 이자와 배당금은 별도 항목에 입력하세요.',
  no_other_income:
    'Nav 또는 고용주가 지급하는 연금입니다. 장애급여와 AAP는 급여에 포함합니다. 이자와 배당금은 각각 별도 항목이 있습니다. 부유세는 여기서 계산하지 않습니다.',
  dk_other_income:
    '연금, 급여성 지원금, SU 등 AM-bidrag가 부과되지 않는 소득입니다. 이자, 배당금, 양도차익은 각각 별도 항목에 입력하세요.',
  br_other_income:
    '연금 등 기타 과세 소득입니다. 13월 급여, 이익분배금, 배당금은 별도로 과세되므로 제외하세요. 배당금을 포함해 연 R$600,000을 넘으면 최저한세를 내야 할 수 있습니다. 여기서는 계산하지 않습니다.',
  mx_other_income:
    '은행 연간 명세서의 실질 이자와 신고할 기타 소득입니다. 연금은 하루 15 UMA(월 약 $53,500)를 초과하는 금액만 포함합니다. 배당금은 별도 항목에 입력하세요.',
  in_other_income:
    '이자, 배당금, 유족연금입니다. 유족연금에서는 3분의 1을 뺄 수 있으며, 최대 ₹25,000(구제도는 ₹15,000)까지입니다. 고용주에게 받는 연금은 급여에 입력하세요. 양도차익, 복권 당첨금, 가상자산 소득은 제외하세요.',
  cn_other_income:
    '원고료의 과세분(56%)과 로열티의 과세분(80%)입니다. “임대”만 선택했다면 “사업 또는 프리랜서”와 “용역 보수”도 선택하세요. 그래야 공제가 반영됩니다. 이자와 배당금은 원천징수되므로 제외하세요.',
  nz_other_income:
    'NZ Super, 이자, 배당 귀속 세액공제가 붙은 배당금, 도급 보수입니다. PIE와 KiwiSaver 소득은 따로 과세되므로 제외하세요.',
  jp_other_income:
    '공적연금 공제(公的年金等控除)를 뺀 공적연금(급여도 있으면 ¥100,000를 더 뺀 금액), 로열티 등 급여와 함께 과세되는 소득입니다. 이자와 배당금은 별도로 과세되므로 제외하세요.',
  section: {
    donations: '기부금',
  },
  section_note: {
    donations: '기부할 때마다 공식 영수증을 받아 보관하세요.',
  },
  rules: {
    off_income: '세금을 계산하기 전에 소득에서 공제합니다.',
    part_off_income: '금액의 {{percent}}를 세금 계산 전에 소득에서 공제합니다.',
    scale_off_income: '세금을 계산하기 전에 법정 기준에 따라 소득에서 공제합니다.',
    off_tax: '세액에서 직접 공제합니다.',
    no_cash: '카드나 계좌이체로 낸 금액만 인정됩니다.',
    part_off_tax: '금액의 {{percent}}를 세액에서 공제합니다.',
    scale_off_tax: '법정 기준에 따라 세액에서 공제합니다.',
    per_day: '하루에 {{amount}}입니다.',
    per_hour: '시간당 {{amount}}입니다.',
    per_km: '1km당 {{amount}}입니다.',
    per_mile: '1마일당 {{amount}}입니다.',
    refundable: '낼 세금이 없어도 지급됩니다.',
    above: '{{amount}} 초과분만 인정됩니다.',
    above_share: '소득의 {{percent}}를 초과하는 금액만 인정됩니다.',
    above_lower: '{{amount}} 또는 소득의 {{percent}} 중 적은 금액을 초과하는 부분만 인정됩니다.',
    above_formula: '소득에 따라 정해지는 기준액을 초과하는 부분만 인정됩니다.',
    up_to_share: '소득의 {{percent}}까지 인정됩니다.',
    follows_income: '한도는 소득에 따라 달라집니다.',
    shares: '{{name}}과(와) 한도를 공유합니다.',
    each_child: '자녀별로 한도가 있으므로 초과분은 제외하세요.',
    each_person: '개인별로 한도가 있으므로 초과분은 제외하세요.',
    beats: '이런 비용의 합계가 기본으로 공제되는 {{amount}}보다 많아야 절세 효과가 있습니다.',
    estimated: '실제 금액을 입력하기 전까지는 급여를 기준으로 추정합니다.',
    both: '본인과 배우자의 금액을 합산하세요.',
    group: '이 항목들의 합산 한도는 {{cap}}입니다.',
    on_return: '신고서 항목: {{name}}',
    cn_repairs: '세금을 계산하기 전에 임대료에서 공제합니다.',
    gb_pension:
      '가입 기관이 기본세율에 해당하는 금액을 직접 청구해 납입금에 더합니다. 기본세율을 초과해 낸 세금은 여기서 돌려받습니다.',
    gb_gift_aid:
      '자선단체가 기본세율에 해당하는 금액을 직접 청구해 기부금에 더합니다. 기본세율을 초과해 낸 세금은 여기서 돌려받습니다.',
    ca_credit: '연방과 주의 최저세율을 적용해 세액에서 공제합니다.',
    fr_real_costs: '급여의 10%보다 많으면 10% 공제 대신 이 금액을 공제합니다.',
    pt_union: '금액의 두 배를 소득에서 공제합니다.',
    pt_self_social: '수입금액의 10%를 초과하는 부분을 사업소득에서 공제합니다.',
    se_on_invoice: '청구서에서 이미 차감돼 환급액은 달라지지 않습니다. 연간 한도에는 포함됩니다.',
    dk_local: '지방세와 교회세를 계산할 때 소득에서 공제하므로 약 4분의 1만큼 세금이 줄어듭니다.',
    dk_interest:
      '지방세와 교회세를 계산할 때 소득에서 공제하고 연간 한도 내에서 소액의 세액공제도 적용합니다.',
    ph_payroll: '고용주가 이미 과세 급여에서 제외한 금액입니다.',
    br_full_tax:
      '공제 합계가 일괄 공제율 20%로 계산한 금액보다 많으면 일반 신고 방식에 따라 세액에서 공제합니다.',
    br_full: '공제 합계가 일괄 공제율 20%로 계산한 금액보다 많을 때 일반 신고 방식에서 적용됩니다.',
    in_old: '기존 과세 방식에서만 적용됩니다. 두 방식 중 세금이 적은 쪽을 사용합니다.',
    in_rent: '기존 과세 방식에서만 급여의 10%를 초과하는 임대료에 한도 내에서 적용됩니다.',
    de_riester: '정부 보조금보다 절세액이 크면 소득에서 공제하고 보조금은 환수합니다.',
  },
  extras: {
    surcharge: '부가세액',
    local: '지방소득세',
    church: '교회세',
    social: '사회보험료',
    hk_property: '재산세',
    hk_profits: '이윤세',
    business_tax: '사업소득세',
    rental_tax: '임대소득세',
    jp_surtax: '부흥특별소득세',
    tw_dividends: '배당소득세 28%',
    gb_class4: 'Class 4 National Insurance',
    gb_child_benefit: 'Child Benefit 환수세',
    gb_gift_aid: '추가 부담할 Gift Aid 세금',
    ie_usc: 'Universal Social Charge',
    ie_prsi: 'PRSI',
    us_self_employment: '자영업세',
    us_medicare: '추가 Medicare세 및 투자소득세',
    au_medicare: 'Medicare 부담금',
    au_surcharge: 'Medicare 추가 부담금',
    au_study_loan: '학자금 대출 상환액',
    ca_provincial: '주세',
    ca_health_premium: 'Ontario Health Premium',
    ca_cpp: '사업소득에 대한 CPP',
    de_child_benefit: '아동수당 상계액',
    de_trade_tax: '영업세',
    fr_high_income: '고소득자 부담금',
    nl_adjustment: '최고세율 구간 공제 한도',
    nl_health: '건강보험료(Zvw)',
    it_region: '지역 추가세',
    it_town: '지방자치단체 추가세',
    pl_solidarity: '연대세',
    se_pension_fee: '일반 연금보험료',
    se_fees: '장례·교회·공공서비스 부담금',
    se_house_fee: '부동산 부담금',
    se_pension_tax: '연금 저축에 대한 급여세',
    se_capital: '자본소득세',
    no_bracket: '구간별 누진세',
    no_insurance: '국민보험료',
    dk_am: 'AM-bidrag',
    dk_shares: '배당금 및 양도차익에 대한 세금',
    ua_levy: '군사세',
    ua_other_income: '기타소득세',
    in_cess: '보건·교육 목적세',
    cn_bonus: '연말 상여금에 대한 세금',
    nz_acc: 'ACC 소득자 부담금',
    jp_surtax_defence: '부흥·방위 특별소득세',
    de_riester: 'Riester 보조금 환수액',
    se_invoices: 'RUT·ROT·친환경 세액공제 반환액',
    ca_oas: '노령보장연금 반환액',
  },
  filing: {
    form: '{{form}}',
    sign_in: '{{login}} 인증으로 {{portal}}에 로그인하세요.',
    open: '{{year}}년 {{form}} 양식을 여세요.',
    check_pay: '미리 채워진 급여와 세금을 {{document}} 기재 내용과 대조하세요.',
    add_income: '사업·임대 소득이나 기타 소득과 관련 경비를 추가하세요.',
    claims: '아래 신고 요약을 보고 청구 항목을 하나씩 입력하세요.',
    submit: '결과를 여기의 예상치와 비교한 뒤 {{date}}까지 제출하세요.',
    pay: '남은 세금은 {{date}}까지 납부하세요. 환급금은 은행 계좌로 들어옵니다.',
    pay_bill: '납세고지서를 받으면 기재된 기한까지 납부하세요.',
    refund: '환급금은 은행 계좌로 들어옵니다.',
    keep: '접수 확인서를 저장한 뒤 신고 완료로 표시하세요.',
    kr_data: '1월 15일부터 홈택스에서 연말정산 간소화 자료를 조회하세요.',
    kr_add: '안경 구입비, 월세액, 기부금 등 조회되지 않는 항목의 영수증을 추가하세요.',
    kr_employer: '회사에서 정한 기한까지 증명자료와 소득·세액공제신고서를 회사에 제출하세요.',
    kr_result: '2월 급여를 받을 때 세금을 돌려받거나 추가로 납부합니다.',
    kr_missed: '빠뜨린 공제가 있나요? 5월 종합소득세 신고 때 신청하거나 5년 이내에 경정청구하세요.',
    us_open: 'IRS Free File이나 세금 신고 프로그램을 열고 {{year}}년 {{form}} 작성을 시작하세요.',
    us_state: '대부분의 주에서는 별도 신고가 필요하므로 주 세금도 신고하세요.',
    ca_open:
      '{{portal}} 프로그램에서 {{year}}년 {{form}} 작성을 시작하고 {{login}}에서 명세서를 자동으로 불러오세요.',
    ca_quebec: '같은 기한까지 Revenu Québec에도 퀘벡주 신고서(TP-1)를 제출하세요.',
    it_payroll: '7월부터 고용주가 급여에 환급금을 더하거나 낼 세금을 뺍니다.',
    pt_invoices: '2월 말까지 e-Fatura에서 인보이스를 확인하세요.',
    ph_substituted:
      '한 해 동안 직장이 한 곳이고 세금이 정확히 원천징수됐으며 다른 소득이 없나요? 배우자도 마찬가지라면 직장에서 발급한 {{document}} 문서가 신고서를 대신하므로 따로 신고할 필요가 없습니다.',
    ph_open: '{{portal}} 패키지에서 {{form}} 양식을 열고 {{login}} 정보를 입력하세요.',
    br_parts:
      'R$100을 넘는 금액을 내야 하나요? 최대 8회까지 매월 나눠 낼 수 있으며, 2회차부터 이자가 붙습니다.',
    ph_half: '낼 세금이 ₱2,000을 넘나요? 절반은 10월 15일까지 내도 됩니다.',
    gb_no_return:
      '급여만 있다면 신고서가 필요 없을 수 있습니다. 직무 경비와 연금 세금 감면은 온라인으로 최대 4년 전 것까지 청구할 수 있습니다.',
    gb_digital:
      '사업과 임대의 경비 차감 전 수입이 연 {{limit}} 초과이면 Making Tax Digital용 소프트웨어를 사용하세요. 업데이트 기한은 8월 7일, 11월 7일, 2월 7일, 5월 7일입니다.',
    nz_acc: 'ACC가 사업의 부담금을 직접 청구하므로 여기에는 포함하지 않습니다.',
    id_rent:
      '임대료에 대한 10%는 받은 달의 다음 달 15일까지 납부합니다. 임차한 회사가 원천징수한 경우는 제외합니다.',
    vn_vat:
      '연 ₫1,000,000,000을 넘는 사업이나 임대 수입에는 VAT도 부과되며, 여기에는 포함하지 않습니다.',
    cn_rent_monthly:
      '임대료는 이 신고서에 포함되지 않습니다. 매월이 끝난 뒤 15일 이내에 신고하세요.',
    tr_payroll:
      '보험료 영수증, 노조비 납부 내역, 장애 진단서를 고용주에게 제출하세요. 매달 급여 계산에 반영됩니다.',
    tr_no_return:
      '직장이 한 곳이고 임대·사업 소득이 없으면 급여에서 원천징수한 세금으로 납세가 끝나므로 신고할 필요가 없습니다.',
    ua_single_quarterly:
      '단일세 신고서(Декларація платника єдиного податку)는 따로 제출합니다. 분기가 끝날 때마다 40일 이내에 제출하며, 마지막 기한은 {{single}}입니다.',
    ua_single_yearly:
      '단일세 신고서(Декларація платника єдиного податку)는 따로 제출합니다. 1년에 한 번, {{single}}까지 제출하세요.',
    nz_automatic:
      '5월 말부터 Inland Revenue가 세금을 자동으로 계산합니다. {{portal}}에서 결과를 확인하세요.',
    nz_other_costs:
      '해당 산정 내역에 소득보장보험료, 세무 대리 수수료 또는 투자 경비를 추가하세요.',
    nz_separate:
      '기부금과 보육비는 {{portal}}에서 따로 청구하세요. 최대 4년 전 지출까지 별도로 지급됩니다.',
  },
  checklist: {
    document: '각 고용주가 발급한 {{year}}년 {{document}}',
    statements: '보험·연금·대출 연간 명세서',
    receipts: '공제 청구 항목의 영수증과 인보이스',
    business: '사업 수입 및 경비 내역과 관련 인보이스',
    rental: '받은 임대료 내역과 해당 부동산에 든 비용의 영수증',
    investments: '이자와 배당금 연간 명세서',
    keep: '영수증과 기록을 {{years}}년간 보관하세요.',
  },
  questions: {
    resident: {
      title: '{{year}}년 대부분을 그곳에서 지냈나요?',
      info: '보통 한 해의 절반 이상을 거주하면 세법상 거주자에 해당합니다.',
    },
    marital: {
      title: '혼인 상태',
    },
    disabled: {
      title: '공식적으로 인정받은 장애가 있나요?',
    },
    incomeTypes: {
      title: '소득은 어떻게 얻나요?',
    },
    children: {
      title: '부양하는 자녀',
    },
    hk_spouse: {
      title: '배우자',
      info: '배우자에게 급여 소득이 없거나 부부가 합산 과세를 받으면 기혼자 공제가 적용됩니다. 합산 과세를 선택해도 각자 내는 편이 더 저렴하면 IRD가 따로 고지하므로 세금이 늘지 않습니다.',
      options: {
        none: '급여 소득 없음',
        separate: '개별 과세',
        joint: '합산 과세',
      },
    },
    hk_home: {
      title: '거주 주택',
      info: '부부 모두 홍콩에 주택을 소유하지 않은 경우 인지세를 낸 임대차계약의 임대료가 인정됩니다.',
      options: {
        rent: '임차 거주',
        loan: '주택 대출 상환 중',
        neither: '해당 없음',
      },
    },
    hk_sole_carer: {
      title: '주로 혼자 자녀를 돌보나요?',
      info: '해당 연도에 결혼한 상태로 배우자와 함께 산 기간이 조금이라도 있으면 제외됩니다.',
    },
    hk_home_with_child: {
      title: '2023년 10월 25일 이후 출생한 자녀와 함께 사나요?',
      info: '해당 연도에 6개월 이상 함께 살면 임대료 또는 주택 대출 이자 공제 한도가 올라갑니다.',
    },
    hk_dependants: {
      title: '부양가족',
      info: '홍콩에 거주하고 다른 사람이 공제를 청구하지 않은 본인이나 배우자의 부모님과 조부모님입니다. 따로 살면 한 해 동안 HK$12,000 이상을 지원해야 합니다.',
    },
    hk_insurance: {
      title: '자발적 건강보험(VHIS)',
      info: '본인이나 배우자가 가입한 인증 보험으로 보장받는 본인, 배우자, 자녀, 부모님, 조부모님, 형제자매입니다.',
    },
    vn_region: {
      title: '근무지의 최저임금 적용 지역',
      info: '급여 중 실업보험료 부과 대상 금액이 결정됩니다. 대도시는 대부분 I 지역입니다.',
    },
    vn_dependants: {
      title: '부양가족',
      info: '18세 미만 자녀 또는 소득이 적은 학생 자녀, 근로 연령이 지났거나 일을 할 수 없고 소득이 적은 배우자나 부모님이 해당합니다. 등록 후 한 사람당 납세자 한 명만 공제받을 수 있습니다.',
    },
    kr_spouse: {
      title: '배우자의 소득이 적거나 없나요?',
      info: '연간 소득금액이 100만 원 이하이거나 근로소득만 있는 경우 총급여액이 500만 원 이하여야 합니다. 2027년부터는 각각 300만 원, 750만 원입니다.',
    },
    kr_newly_wed: {
      title: '{{year}}년에 혼인신고를 했나요?',
    },
    kr_woman: {
      title: '배우자가 있거나 부양가족이 있는 세대주인 여성인가요?',
      info: '종합소득금액이 3천만 원 이하면 부녀자 추가공제를 받을 수 있습니다.',
    },
    kr_expense_rate: {
      title: '업종코드별 단순경비율',
      info: '홈택스에서 업종코드별로 조회한 단순경비율입니다. 기타자영업은 64.1%입니다. 직전 과세기간 수입금액이 3,600만 원 미만이거나 신규사업자로서 해당 과세기간 수입금액이 7,500만 원 미만이어야 합니다. 그 외에는 0을 입력하고 실제 필요경비를 추가하세요. 근로소득이 없으면 기부금도 필요경비에 해당합니다.',
    },
    kr_small_firm: {
      title: '중소기업 취업자 소득세 감면',
      info: '회사를 통해 감면을 신청한 경우에만 해당합니다. 취업일 현재 15-34세는 청년, 60세 이상인 사람, 장애인, 경력단절자는 기타에 해당합니다. 2027년부터 일부 지역에서는 기타의 감면율이 최대 90%이지만 여기에는 반영하지 않습니다.',
      options: {
        none: '해당 없음',
        youth: '청년(90%)',
        other: '기타(70%)',
      },
    },
    kr_children: {
      title: '부양하는 자녀',
      info: '소득이 적은 20세 이하 자녀입니다. 장애인인 자녀는 나이 제한이 없습니다.',
    },
    kr_dependants: {
      title: '그 밖의 부양가족',
      info: '소득이 적고 다른 사람이 공제를 받지 않는 가족입니다.',
    },
    kr_home: {
      title: '거주 주택',
      info: '월세액, 주택임차차입금, 주택마련저축은 12월 31일 현재 무주택 세대인 경우에만 공제됩니다.',
      options: {
        rent: '월세',
        jeonse: '전세(대출 있음)',
        free: '무주택, 월세·대출 없음',
        own: '자가(주택담보대출 있음)',
        paid: '자가(주택담보대출 없음)',
      },
    },
    kr_mortgage_kind: {
      title: '주택담보대출 조건',
      options: {
        both: '15년 이상, 고정금리·비거치식 분할상환',
        one: '15년 이상, 두 조건 중 하나만 충족',
        neither: '15년 이상, 두 조건 모두 미충족',
        short: '10년 이상 15년 미만, 고정금리 또는 비거치식 분할상환',
      },
    },
    th_spouse: {
      title: '배우자',
      info: '합산 신고를 하면 두 사람의 소득을 합쳐 하나의 세율표를 적용하므로 맞벌이 부부는 세금이 줄어드는 경우가 드뭅니다.',
      options: {
        none: '소득 없음',
        separate: '개별 신고',
        joint: '소득 있음, 나와 합산 신고',
      },
    },
    th_senior: {
      title: '65세 이상이거나 장애인 카드가 있나요?',
    },
    th_spouse_senior: {
      title: '배우자가 만 65세 이상이거나 장애인 카드를 가지고 있나요?',
    },
    th_trade: {
      title: '사업 업종은 무엇인가요?',
      info: '대부분의 업종은 영수증 없이 일정 비율을 경비로 공제할 수 있습니다. 실제 경비가 더 많으면 그 금액을 인정합니다. 단, 프리랜서 보수는 실제 경비를 인정하지 않고, 급여와 합쳐 ฿100,000까지 절반을 공제합니다.',
      options: {
        shop: '소매·음식·운송업',
        freelance: '프리랜서 보수 또는 수수료',
        profession: '법률·엔지니어링·회계',
        medicine: '의료·미술',
        other: '기타',
      },
    },
    th_children: {
      title: '부양하는 자녀',
      info: '20세 미만이거나 고등교육을 받는 25세 이하 자녀로 소득이 30,000바트 미만이어야 합니다. 출생 순서는 지금까지 태어난 모든 자녀를 포함해 계산하세요.',
    },
    th_dependants: {
      title: '그 밖의 부양가족',
      info: '소득이 30,000바트 이하인 60세 이상 부모님으로 자녀 한 명만 공제를 청구할 수 있습니다. 배우자에게 소득이 없으면 배우자의 부모님도 해당합니다.',
    },
    jp_age: {
      title: '12월 31일 기준 나이',
    },
    jp_spouse_pay: {
      title: '배우자의 연간 급여',
      info: '세전 금액이며 없으면 0입니다. ¥1,690,000을 넘으면 공제액이 줄고 ¥2,070,000부터는 공제가 없습니다.',
    },
    jp_spouse_70: {
      title: '배우자가 70세 이상인가요?',
    },
    jp_blue: {
      title: '장부는 어떻게 작성하나요?',
      info: '청색신고는 해당 연도 3월 15일까지 세무서의 승인을 받아야 합니다. 임대 객실이 약 10실 미만이거나 주택이 약 5채 미만이면 간편장부를 선택하세요. 2027년부터는 2년 전 수입이 ¥10,000,000을 넘은 사업이면 간편장부로 공제를 받을 수 없습니다.',
      options: {
        white: '백색신고',
        simple: '청색신고, 간편장부',
        books: '청색신고, 복식부기',
        full: '청색신고, 복식부기 및 e-Tax',
        ebooks: '청색신고, 승인된 전자장부 및 e-Tax',
      },
    },
    jp_pension: {
      title: '연금 가입 유형',
      info: 'iDeCo에 납입할 수 있는 금액이 결정됩니다.',
      options: {
        employee: '근로자',
        companyPension: '기업연금 가입 근로자',
        civilServant: '공무원',
        selfEmployed: '자영업자',
        spouse: '피부양 배우자',
      },
    },
    jp_family: {
      title: '나이별 부양가족',
      info: '12월 31일 기준 소득이 ¥620,000 이하(급여 ¥1,360,000 이하)인 친족입니다. 배우자는 제외하세요.',
    },
    jp_student_pay: {
      title: '위 기준을 초과하는 19-22세 자녀의 급여',
      info: '¥1,590,000까지는 전액, ¥1,970,000까지는 일부 공제를 받을 수 있습니다. 없으면 0으로 두세요.',
    },
    jp_disability: {
      title: '본인과 가족의 장애인 수',
    },
    jp_widow: {
      title: '사별 또는 이혼 후 배우자나 동거인이 없는 여성인가요?',
      info: '이혼한 경우 부양가족이 있어야 합니다.',
    },
    jp_working_student: {
      title: '일하는 학생인가요?',
    },
    jp_home_loan: {
      title: '주택 대출 세액공제를 받나요?',
      info: '거주하는 주택의 대출 기간이 10년 이상이고, 입주한 지 10년(일부는 13년) 이내인 경우입니다.',
      options: {
        none: '아니요',
        since2022: '2022년 이후 입주',
        before2022: '2021년까지 입주',
      },
    },
    jp_loan_limit: {
      title: '거주 주택의 대출 한도',
      info: '공제 증명서에서 확인하세요. 2026년 입주 시 신축 인증 주택은 ¥45,000,000, ZEH는 ¥35,000,000, 에너지 기준 충족 주택은 ¥20,000,000이며 젊은 가구는 한도가 더 높습니다.',
    },
    tw_married: {
      title: '결혼했나요?',
      info: '부부는 신고서 한 장을 제출합니다. 두 사람의 소득을 합산하는 방식 중 세금이 가장 적은 방식을 적용합니다.',
    },
    tw_cost_rate: {
      title: '프리랜서 업종별 경비율',
      info: '장부가 없으면 일정 비율을 경비로 인정합니다. 프로그래머와 대부분의 대리인은 20%, 보험 대리인은 26%, 변호사는 30%, 회계사는 35%, 공연 예술인은 45%입니다. 실제 경비가 더 많으면 그 금액을 인정합니다. 작은 가게라면 세무서가 정한 이익을 기타 소득에 입력하세요.',
    },
    tw_seniors: {
      title: '70세 이상은 몇 명인가요?',
      info: '본인과 배우자만 셉니다. 부모님과 조부모님은 아래에 입력하세요.',
    },
    tw_rents: {
      title: '임차한 집에 사나요?',
      info: '가구원이 소유한 주택이 없어야 합니다. 다만 일, 학업, 치료 때문에 다른 곳에서 임차하는 경우는 예외입니다. 소득 중 일부라도 20% 세율이 적용되거나 배당금에 28% 세율이 적용되면 임대료는 인정되지 않습니다.',
    },
    tw_dependants: {
      title: '그 밖의 가구원',
      info: '60세 이상 부모님과 미성년자이거나 재학 중이거나 일할 수 없는 형제자매입니다.',
    },
    gb_scotland: {
      title: '주 거주지가 스코틀랜드에 있나요?',
    },
    gb_marriage: {
      title: 'Marriage Allowance',
      info: '소득이 더 적은 쪽의 소득이 £12,570 이하면 기본세율이 적용되는 배우자나 법적 동반자에게 공제액 중 £1,260을 넘길 수 있습니다.',
      options: {
        none: '사용 안 함',
        get: '공제액을 받음',
        give: '공제액을 넘김',
      },
    },
    gb_blind: {
      title: '중증 시각장애인으로 등록돼 있나요?',
      info: '스코틀랜드와 북아일랜드에서는 시력이 필요한 일을 할 수 없으면 예를 선택하세요.',
    },
    gb_pensioner: {
      title: '{{year}}년 4월 6일에 State Pension 수급 연령을 넘었나요?',
    },
    gb_child_benefit: {
      title: 'Child Benefit을 받는 자녀',
    },
    gb_higher_earner: {
      title: '배우자나 동거인보다 소득이 많나요?',
      info: '두 사람 중 소득이 더 많은 쪽의 소득이 £60,000을 넘으면 Child Benefit 일부를 반환합니다. 혼자 살면 예를 선택하세요.',
    },
    age: {
      title: '{{year}}년 말 기준 나이',
    },
    ie_status: {
      title: '어떤 방식으로 과세되나요?',
      info: '부부와 법적 동반자는 보통 두 사람의 소득을 합산해 과세합니다.',
      options: {
        single: '미혼',
        joint: '배우자와 합산',
        widowed: '사별',
      },
    },
    ie_landlord: {
      title: 'Rental Income Relief를 받나요?',
      info: 'RTB에 등록하고 4년간 계속 임대하는 경우입니다.',
    },
    ie_side_income: {
      title: '급여 외 수입이 경비를 뺀 후 €5,000 초과이거나, 경비를 빼기 전 €30,000 초과인가요?',
      info: '그렇다면 Form 11로 신고합니다. 그 이하이면 Revenue가 세액공제 조정으로 세금을 걷습니다.',
    },
    ie_spouse_welfare: {
      title: '배우자의 State pension 또는 그 밖의 과세 대상 복지 급여',
    },
    ie_spouse_card: {
      title: '배우자가 만 70세 이상이거나 풀 메디컬 카드를 가지고 있나요?',
    },
    ie_medical_card: {
      title: '모든 혜택을 받는 의료 카드가 있나요?',
      info: '소득이 €60,000 이하면 USC가 줄어듭니다.',
    },
    ie_home_carer: {
      title: '두 분 중 한 분이 집에서 누군가를 돌보나요?',
      info: '자녀, 65세 이상인 사람 또는 자력으로 생활하기 어려운 사람을 돌보며 소득이 적은 경우입니다. 배우자를 돌보는 경우는 제외됩니다.',
    },
    ie_single_parent: {
      title: '혼자 자녀를 키우나요?',
      info: '한 해의 절반 넘게 자녀와 함께 살고 동거하는 배우자나 파트너가 없어야 합니다.',
    },
    ie_people: {
      title: '해당하는 항목을 선택하세요',
    },
    us_resident: {
      title: '미국 시민권자, 영주권자 또는 거주자인가요?',
      info: '시민권자와 영주권자는 어디에 살든 신고해야 합니다.',
    },
    us_spouse_plan: {
      title: '배우자가 직장에서 퇴직연금에 가입되어 있나요?',
      info: '부부 개별 신고를 하고 1년 내내 따로 살았다면 아니요를 선택하세요.',
    },
    us_under_24: {
      title: '24세 미만인가요?',
      info: '24세 미만이면 대학 교육비 세액공제액이 낼 세금보다 많아도 초과분은 거의 지급되지 않습니다.',
    },
    us_status: {
      title: '신고 유형',
      info: '세대주는 미혼으로 자녀나 친족과 함께 사는 집의 유지비를 절반 넘게 부담하는 경우입니다. 자녀가 있는 사별 배우자는 2년간 부부 합산 신고를 선택할 수 있습니다. 부부 개별 신고에서 배우자가 항목별 공제를 선택하면 표준공제를 받을 수 없습니다.',
      options: {
        single: '미혼',
        joint: '기혼, 부부 합산 신고',
        head: '세대주',
        separate: '기혼, 부부 개별 신고',
      },
    },
    us_age: {
      title: '12월 31일 기준 나이',
    },
    us_work_plan: {
      title: '직장에서 퇴직연금에 가입했나요?',
      info: 'W-2의 13번 칸에서 확인하세요. 가입자는 소득이 높으면 IRA 공제액이 줄어듭니다.',
    },
    us_hsa: {
      title: '의료비 저축계좌(HSA)',
      info: '본인 또는 가족을 보장하는 고액 자기부담금 건강보험에 가입한 경우입니다.',
      options: {
        none: '없음',
        self: '본인 보장',
        family: '가족 보장',
      },
    },
    au_resident: {
      title: '호주 세법상 거주자였나요?',
      info: '보통 6개월 이상 거주하면 해당합니다. 워킹홀리데이 비자(417 또는 462)는 다른 세율이 적용되므로 아니요를 선택하세요.',
    },
    au_age: {
      title: '6월 30일 기준 나이',
    },
    au_new_rental: {
      title: '2026년 5월 12일이 지난 뒤 임대용 주택을 샀나요?',
      info: '2027-28년부터는 신축 주택이 아닌 경우 임대 손실을 임대 소득에서만 공제합니다.',
    },
    au_medicare: {
      title: 'Medicare 혜택을 받을 자격이 있나요?',
      info: '임시 비자 소지자는 대부분 대상이 아닙니다. Services Australia에서 이를 확인받으면 Medicare 부담금을 내지 않습니다.',
    },
    au_study_loan: {
      title: '남은 학자금 대출 잔액',
      info: 'ATO 계정에 표시된 HELP, VSL 등 학자금 대출입니다. 없으면 0으로 두세요.',
    },
    au_partner: {
      title: '6월 30일에 배우자나 동거인이 있었나요?',
      info: '결혼했거나 함께 사는 경우입니다. 상대방의 소득에 따라 Medicare 부담금과 일부 세액공제액이 달라집니다.',
    },
    au_partner_income: {
      title: '배우자나 동거인의 과세 소득',
    },
    au_family: {
      title: '가족 및 건강보험',
    },
    au_unused_super: {
      title: '이전 연도에 쓰지 않은 퇴직연금 납입 한도',
      info: 'myGov에서 확인하세요. 지난 6월 말 퇴직연금 잔액이 $500,000 미만인 경우만 해당합니다.',
    },
    au_zone: {
      title: '오지에 사나요?',
      info: '한 해의 절반 넘게 평소 거주한 곳입니다. ATO 지역 목록에서 해당 구역을 확인하세요.',
      options: {
        none: '아니요',
        a: 'A 구역',
        b: 'B 구역',
        special: '특별 구역',
      },
    },
    ca_province: {
      title: '12월 31일 기준 거주 주',
      info: '주세가 결정됩니다. 퀘벡주는 별도 신고서(TP-1)가 있어 퀘벡의 경우 여기서는 연방 신고만 다룹니다. 앨버타, 퀘벡, 누나부트에서는 근로자 지원금에 별도 금액이 있으며 여기에는 포함하지 않습니다.',
    },
    ca_age: {
      title: '12월 31일 기준 나이',
    },
    ca_pension: {
      title: '사적연금이나 RRIF 지급금을 받나요?',
      info: '기타 소득에 입력하세요. 65세 전에는 고용주 연금제도의 종신연금만 인정됩니다.',
    },
    ca_student: {
      title: '13주 이상 전일제 학생이었나요?',
      info: '자녀가 없는 전일제 학생은 근로자 지원금을 받을 수 없습니다.',
    },
    ca_disabled: {
      title: '장애인 세액공제(T2201) 승인을 받았나요?',
    },
    ca_partner: {
      title: '법률상 또는 사실혼 배우자가 있나요?',
    },
    ca_partner_income: {
      title: '배우자의 순소득',
      info: '배우자 신고서의 23600번 항목입니다. 없으면 0입니다.',
    },
    ca_partner_work: {
      title: '파트너의 근로 소득',
      info: '급여와 사업 이익만 해당합니다. 근로자 지원금 계산에 반영됩니다.',
    },
    ca_children: {
      title: '함께 사는 자녀',
    },
    ca_rrsp_limit: {
      title: 'RRSP 공제 한도',
      info: '최근 세액결정통지서에서 확인하세요. 0이면 올해 급여로 계산합니다.',
    },
    ca_fhsa_room: {
      title: '작년에 쓰지 않은 FHSA 납입 한도',
      info: '올해 한도에 더해집니다. 올해 계좌를 개설했다면 0으로 두세요.',
    },
    ca_first_home: {
      title: '{{year}}년에 첫 집을 샀나요?',
      info: '본인과 배우자 모두 올해와 직전 4년 동안 본인 소유의 집에 거주한 적이 없어야 합니다.',
    },
    de_status: {
      title: '어떻게 신고하나요?',
      info: '부부와 등록 동반자는 대개 합산 신고(Zusammenveranlagung)를 하면 세금이 줄어듭니다.',
      options: {
        single: '개별 신고',
        joint: '배우자와 합산 신고',
      },
    },
    de_hebesatz: {
      title: '거주 도시의 영업세율(Hebesatz)',
      info: '영업세 고지서에 있으며, 예를 들면 400%입니다. 영업세를 내지 않는 자유직업은 0으로 두세요.',
    },
    de_turned_64: {
      title: '몇 년도에 만 64세가 되었나요?',
      options: {
        no: '아직 아니거나 올해',
      },
    },
    de_spouse_turned_64: {
      title: '배우자는 몇 년도에 만 64세가 되었나요?',
      options: {
        no: '아직 아니거나 올해',
      },
    },
    de_church: {
      title: '교회세를 내나요?',
      options: {
        none: '아니요',
        south: '예, 바이에른주 또는 바덴뷔르템베르크주',
        other: '예, 그 밖의 주',
      },
    },
    de_disability: {
      title: '장애 정도',
      info: '통지서에 기재된 장애 정도입니다. 상시 도움이 필요하거나 시각을 잃은 경우는 H, Bl, TBl 표시 또는 요양등급 4·5에 해당합니다.',
      options: {
        none: '없음',
        helpless: '상시 도움 필요 또는 실명',
      },
    },
    de_private_health: {
      title: '민간 건강보험',
    },
    de_benefits: {
      title: '받은 육아·실업·상병 급여',
      info: 'Elterngeld, Arbeitslosengeld, Kurzarbeitergeld 또는 Krankengeld입니다. 비과세이지만 나머지 소득에 적용되는 세율이 올라갑니다.',
    },
    de_family: {
      title: '부양가족',
    },
    de_single_parent: {
      title: '함께 사는 다른 성인 없이 자녀를 키우나요?',
    },
    de_carer: {
      title: '집에서 친족을 무보수로 돌보나요?',
      info: '돌보는 분의 요양등급(Pflegegrad)입니다.',
      options: {
        none: '아니요',
      },
    },
    fr_status: {
      title: '혼인 상태',
      info: '혼인이나 PACS 등록을 하지 않은 동거인은 각자 신고합니다.',
      options: {
        single: '미혼 또는 이혼',
        couple: '기혼 또는 PACS',
        widowed: '사별',
      },
    },
    fr_trade: {
      title: '사업 업종은 무엇인가요?',
      info: '영세사업자는 실제 지출과 관계없이 수입금액의 일정 비율에 세금이 부과됩니다.',
      options: {
        goods: '상품 판매',
        services: '서비스업',
        professions: '자유전문직',
        books: '실제 경비(régime réel)',
      },
    },
    fr_maintenance_received: {
      title: '받은 부양료',
      info: '기타 소득 중 pension alimentaire로 받은 금액입니다. 10% 공제의 최저 한도는 퇴직연금에만 적용됩니다.',
    },
    fr_first_hire: {
      title: '집안일 도우미를 직접 고용하는 첫해인가요?',
      info: '그러면 €3,000만큼 더 인정됩니다.',
    },
    fr_letting: {
      title: '임대 소득은 어떻게 과세되나요?',
      info: '가구 미제공 시 연 €15,000, 가구 제공 시 연 €83,600까지는 실제 지출과 관계없이 임대료의 일정 비율에 세금이 부과됩니다.',
      options: {
        bare: '가구 미제공, micro-foncier',
        furnished: '가구 제공, micro-BIC',
        books: '가구 없음, 실제 비용(régime réel)',
        furnishedBooks: '가구 포함, 실제 비용(régime réel)',
      },
    },
    fr_home: {
      title: '어디에 사나요?',
      options: {
        mainland: '프랑스 본토 또는 코르시카',
      },
    },
    fr_family: {
      title: '가구원',
      info: '18세 미만 자녀 또는 본인 신고서에 포함한 25세 이하 학생 자녀입니다.',
    },
    fr_lone_parent: {
      title: '자녀와만 함께 사나요?',
      info: '1월 1일 기준 배우자나 동거인이 없는 경우입니다(T칸).',
    },
    fr_low_tax: {
      title: '2025년에 연금을 받았고 그해 세금이 €61 미만이었나요?',
      info: '그러면 2026년에도 연금 10% 공제에 예전의 더 높은 한도가 적용됩니다.',
    },
    fr_raised_alone: {
      title: '5년간 혼자 자녀를 키웠나요?',
      info: '현재도 혼자 살아야 합니다(L칸).',
    },
    fr_plan_ceiling: {
      title: '퇴직연금 한도',
      info: '최근 납세고지서의 “Plafond épargne retraite”입니다. 0이면 올해 급여로 계산합니다.',
    },
    nl_pensioner: {
      title: '국가연금(AOW) 수급 연령에 도달했나요?',
      info: "올해 67세가 되는 경우입니다. 생일이 지난 다음 해부터 '예'를 선택하세요. 생일이 있는 해에는 고령자 세액공제도 받을 수 있으며, 여기에는 포함되지 않습니다.",
    },
    nl_hours: {
      title: '사업에 연간 1,225시간을 쓰나요?',
      info: '신규 사업자는 지난 5년 중 사업을 하지 않은 해가 있고 이전에 공제를 청구한 횟수가 2회 이하여야 합니다.',
      options: {
        no: '아니요',
        yes: '예',
        starter: '예, 신규 사업자',
      },
    },
    nl_home_value: {
      title: '자가 주택 평가액(WOZ)',
      info: '지방자치단체의 연간 통지서에서 확인하세요. 임차한 경우 0으로 두세요.',
    },
    nl_annuity_room: {
      title: '연금 납입 여유 한도(jaarruimte)',
      info: 'Belastingdienst 계산기에서 확인하세요. 0이면 일정 금액을 넘는 소득의 30%이며, 직장 연금이 있으면 한도가 더 작아집니다. 이전 연도에 쓰지 않은 한도(reserveringsruimte)도 더하세요.',
    },
    nl_born_1945: {
      title: '1946년 이전에 태어났나요?',
    },
    nl_partner_pensioner: {
      title: '파트너가 국가연금(AOW) 수급 연령에 도달했나요?',
    },
    nl_partner: {
      title: '세법상 파트너가 있나요?',
      info: '배우자 또는 같은 주소에 살면서 자녀, 주택, 유언장이나 연금을 공유하는 사람입니다.',
    },
    nl_partner_income: {
      title: '파트너의 연 소득',
    },
    pl_partner_pay: {
      title: '배우자나 동거인의 연간 급여',
      info: '세금과 보험료를 빼기 전 금액입니다.',
    },
    nl_lower_earner: {
      title: '배우자보다 근로소득이 적나요?',
      info: '그러면 일하는 부모 세액공제는 본인 몫입니다. 소득이 같으면 나이가 많은 쪽이 받습니다.',
    },
    nl_young_child: {
      title: '12세 미만 자녀와 함께 사나요?',
      info: '12년 전 1월 1일이 지난 뒤 태어났고 6개월 이상 같은 주소에 거주한 자녀입니다.',
    },
    es_region: {
      title: '12월 31일 기준 거주 지역',
      info: '세금의 절반은 거주 지역에 귀속됩니다. 나바라와 바스크 지방은 자체 세제가 있어 여기서는 다루지 않습니다.',
    },
    es_filing: {
      title: '어떻게 신고하나요?',
      info: '합산 신고는 대개 한쪽의 소득이 적거나 없을 때 유리합니다.',
      options: {
        single: '개별 신고',
        joint: '배우자와 합산 신고',
        parent: '한부모로 자녀와 합산 신고',
      },
    },
    es_letting: {
      title: '임대차계약',
      info: '주거용 임대 소득은 일부가 비과세됩니다. 임대료를 낮추거나 주택 수급이 불안정한 지역에서 청년에게 임대하면 비과세액이 더 클 수 있습니다.',
      options: {
        before: '2023년 5월 26일 전 계약',
        since: '2023년 5월 26일부터 계약',
        none: '주거용 외 임대',
      },
    },
    es_family: {
      title: '함께 사는 가족',
      info: '소득이 €8,000 이하여야 합니다. 자녀는 25세 미만이어야 하며 장애가 있으면 나이 제한이 없습니다.',
    },
    es_halves: {
      title: '다른 부모도 자녀 공제를 청구하나요?',
      info: '부모가 따로 신고하면 절반씩 공제받습니다.',
    },
    es_mother: {
      title: '출산 이후 사회보험에 가입한 어머니인가요?',
      info: '사회보험에 30일 이상 가입했거나 출산 당시 급여를 받은 경우입니다.',
    },
    es_large_family: {
      title: '다자녀가족 자격',
      options: {
        none: '없음',
        general: '일반',
        special: '특별',
      },
    },
    it_region: {
      title: '1월 1일 기준 거주 지역',
    },
    it_town_rate: {
      title: '거주지의 지방 추가세율',
      info: '급여명세서나 재무부 사이트의 “Addizionale comunale”입니다. 대부분의 지방자치단체는 0.8%입니다.',
    },
    it_town_free: {
      title: '거주지 지방세 면제 기준액',
      info: '기준액 미만이면 지방세가 없고 초과하면 소득 전액에 부과됩니다. 기준이 없으면 0입니다.',
    },
    pension_as_pay: {
      title: '급여 대신 연금을 받나요?',
      info: '연금을 급여로 입력하세요.',
    },
    it_regime: {
      title: '사업소득은 어떻게 과세되나요?',
      info: '일반 과세는 수입에서 비용을 뺀 금액에 과세합니다. 정률 과세 제도(regime forfettario)의 세율은 15%이며 신규 사업자는 첫 5년간 5%입니다.',
      options: {
        ordinary: '일반 과세, 전문직으로',
        trade: '일반 과세, 가게나 다른 사업으로',
        flat15: '단일세율 15%',
        flat5: '단일세율 5%',
      },
    },
    it_coefficient: {
      title: '업종별 이익률',
      info: '정률 과세 제도에서 과세하는 수입금액의 비율입니다. 전문직은 78%, 상업·음식업은 40%, 그 밖의 업종은 대부분 67%입니다.',
    },
    it_letting: {
      title: '임대 소득은 어떻게 과세되나요?',
      options: {
        flat: '단일세율(cedolare secca)',
        agreed: '단일세율, 협약 임대료',
        ordinary: '다른 소득과 합산',
      },
    },
    it_tenant: {
      title: '주 거주지를 임차했나요?',
      info: '직장 이전은 최근 3년 내 100km 넘게 떨어진 다른 지역으로 이사한 근로자, 청년은 임차 첫 4년 이내인 20-30세 임차인입니다.',
      options: {
        none: '아니요',
        free: '예, 자유계약 임대료',
        agreed: '예, 협약 임대료',
        moved: '예, 직장 때문에 이사함',
        young: '예, 청년 임차인',
      },
    },
    it_tenant_rent: {
      title: '1년 동안 내는 임대료',
    },
    it_before_2025: {
      title: '2025년 이전에 시작한 것은 무엇인가요?',
      info: '소득이 €75,000을 넘으면 이 항목은 경비 한도에 포함되지 않습니다. 2025년이 되기 전에 낸 리모델링 비용은 어떤 주택이든 절반을 돌려받습니다.',
      options: {
        mortgage: '주택 대출',
        insurance: '생명보험 또는 상해보험',
        renovation: '리모델링에 낸 비용',
      },
    },
    it_spouse: {
      title: '배우자의 소득이 €2,840.51 이하인가요?',
    },
    it_family: {
      title: '부양가족',
      info: '자녀는 24세까지 소득이 €4,000 이하, 그 이후에는 €2,840.51 이하여야 합니다. 30세 이상 장애인 자녀는 21-29세 자녀에 포함하세요. 부모님은 소득이 적고 함께 살아야 합니다. 해외 친족은 EU 또는 EEA 시민인 경우에만 인정됩니다.',
    },
    it_whole: {
      title: '자녀 공제를 전액 청구하나요?',
      info: '부모가 절반씩 나누거나 소득이 더 많은 쪽이 전액 공제받습니다.',
    },
    pt_place: {
      title: '어디에 사나요?',
      options: {
        mainland: '포르투갈 본토',
      },
    },
    pt_town_rate: {
      title: '지방자치단체의 세금 배분율',
      info: '지방자치단체는 세금의 최대 5%를 배분받고 일부를 돌려줄 수 있습니다. Portal das Finanças에서 비율을 확인하세요. 5%면 돌려받을 금액이 없습니다.',
    },
    pt_filing: {
      title: '어떻게 신고하나요?',
      info: '부부는 매년 신고 방식을 선택할 수 있습니다.',
      options: {
        single: '미혼',
        joint: '배우자와 합산 신고',
        separate: '기혼, 개별 신고',
      },
    },
    pt_age: {
      title: '1월 1일 기준 나이',
    },
    pt_jovem: {
      title: 'IRS Jovem',
      info: '35세 이하로 부모님의 신고서에 포함되지 않아야 합니다. 본인의 근로소득이 있던 연수를 세세요. 포르투갈로 이주한 사람을 위한 제도와는 함께 쓸 수 없습니다.',
      options: {
        none: '아니요',
        first: '1년 차',
        second: '2-4년 차',
        fifth: '5-7년 차',
        eighth: '8-10년 차',
      },
    },
    pt_trade: {
      title: '사업 업종은 무엇인가요?',
      options: {
        professions: '지정 전문직',
        services: '기타 서비스업',
        sales: '판매·음식·숙박업',
      },
    },
    pt_started: {
      title: '사업 연차',
      options: {
        first: '1년 차',
        second: '2년 차',
        later: '3년 차 이상',
      },
    },
    pt_lease: {
      title: '무엇을 임대하나요?',
      options: {
        moderate: '주택, 월 €2,300 이하',
        usual: '주택, 그 밖의 임대료',
        five: '주택, 임대 기간 5년 이상',
        ten: '주택, 임대 기간 10년 이상',
        twenty: '주택, 임대 기간 20년 이상',
        other: '주택 외 부동산',
      },
    },
    pt_disability: {
      title: '공인 장애율',
      options: {
        none: '없음 또는 60% 미만',
      },
    },
    pt_spouse_disability: {
      title: '배우자의 공인 장애율',
      options: {
        none: '없음 또는 60% 미만',
      },
    },
    pt_family: {
      title: '가구원',
      info: '소득이 최저임금 이하인 25세 이하 자녀와 최저연금을 받으며 함께 사는 부모님입니다.',
    },
    pt_lone_parent: {
      title: '한부모 가구인가요?',
    },
    id_method: {
      title: '사업소득은 어떻게 과세되나요?',
      info: 'Norma와 0.5% 세율은 연 매출 Rp4,800,000,000 이하인 경우 적용됩니다. Norma는 해당 연도 3월 31일까지 DJP에 신고해야 합니다. 매출 Rp500,000,000 초과분에 부과되는 0.5% 세금은 소규모 상점과 자영업에 적용되며 전문직은 제외됩니다.',
      options: {
        norma: 'Norma, 정해진 이익률 적용',
        books: '장부 기장, 수입에서 경비 차감',
        final: '소규모 사업자 세율 0.5%',
      },
    },
    id_norma: {
      title: '업종별 Norma 비율',
      info: 'DJP가 직종과 도시별로 정하는 이익률입니다. 대부분의 전문직은 50%, 디자인과 교육은 약 30%입니다.',
    },
    id_family: {
      title: '1월 1일 기준 부양가족',
      info: '소득이 없는 자녀, 본인 또는 배우자의 부모님 중 최대 3명입니다. 형제자매는 제외됩니다.',
    },
    ph_job: {
      title: '직업',
      options: {
        private: '민간 기업 근무',
        government: '정부 기관 근무',
        minimum: '최저임금 근로자',
      },
    },
    ph_regime: {
      title: '사업소득은 어떻게 과세되나요?',
      info: '1분기에 선택하면 한 해 동안 적용됩니다. 매출이 ₱3,000,000을 넘으면 8% 세율 대신 일반세율이 적용됩니다. 그때는 “항목별 경비”를 선택하세요. 나머지 두 방식에서는 VAT 등록 사업자가 아니면 분기마다 3% 비율세도 냅니다. 월 ₱15,000 이하로 임대하는 주택은 비율세가 면제됩니다.',
      options: {
        eight: '매출의 8%',
        standard: '표준공제, 매출의 40%',
        itemised: '항목별 경비',
      },
    },
    pl_relief: {
      title: '급여 중 비과세되는 부분이 있나요?',
      info: '26세 미만, 폴란드 귀국 후 4년 이내, 자녀가 4명 이상인 경우 또는 연금 수급 연령이 지나 연금을 받지 않고 일하는 경우 급여 중 85,528 zł까지 비과세됩니다.',
      options: {
        none: '아니요',
        youth: '26세 미만',
        return: '폴란드로 귀국',
        large: '자녀 4명 이상',
        senior: '연금 수급 연령 이후 근무',
      },
    },
    pl_commutes: {
      title: '직장과 거주지가 다른 도시에 있나요?',
      info: '고용주에게 관련 수당을 받지 않는 경우입니다.',
    },
    pl_several_jobs: {
      title: '동시에 두 곳 이상의 직장에 다니나요?',
    },
    pl_regime: {
      title: '사업소득은 어떻게 과세되나요?',
      options: {
        scale: '누진세율 12%, 32%',
        flat: '단일세율 19%',
        lump: '수입금액 기준 정률 과세(ryczałt)',
      },
    },
    pl_lump_rate: {
      title: '적용되는 ryczałt 세율',
      info: '대부분의 서비스업은 8.5%, IT는 12%, 상업은 3%, 전문직은 최대 17%입니다.',
    },
    pl_disabled: {
      title: '본인이나 부양하는 사람에게 장애인 증명서가 있나요?',
      info: '장애연금을 받는 경우도 해당합니다. 소득이 적은 배우자, 부모, 형제자매에 대해서도 청구할 수 있습니다. 자녀의 장애는 아래에 입력하세요.',
    },
    pl_filing: {
      title: '어떻게 신고하나요?',
      info: '사업소득에 19% 세율이나 ryczałt가 적용되면 두 합산 신고 방식 모두 선택할 수 없습니다.',
      options: {
        single: '개별 신고',
        joint: '배우자와 합산 신고',
        parent: '한부모로 신고',
      },
    },
    pl_married: {
      title: '1년 내내 결혼한 상태였나요?',
      info: '자녀가 1명이면 두 사람의 소득으로 자녀 공제가 정해집니다.',
    },
    pl_children: {
      title: '공제를 청구할 자녀',
      info: '18세 미만 자녀 또는 소득이 적은 25세 미만 학생 자녀입니다. 부모가 원하는 비율로 공제를 나눌 수 있습니다.',
    },
    se_town_rate: {
      title: '지방세율',
      info: '전년도 11월 1일 거주지의 기초·광역 지방세율 합계입니다. 평균은 32.38%입니다.',
    },
    se_church_rate: {
      title: '교회 부담금',
      info: 'Church of Sweden 교인은 약 1%입니다. 교인이 아니면 0으로 두세요.',
    },
    se_senior: {
      title: '1959년 또는 그 이전에 태어났나요?',
    },
    se_benefits: {
      title: '상병·육아·실업 급여',
      info: '한 해 동안 Försäkringskassan 또는 가입한 a-kassa에서 받은 세전 금액입니다.',
    },
    se_work_pension: {
      title: '고용주가 퇴직연금을 납입해 주나요?',
      info: '본인의 연금저축은 고용주가 납입하는 연금이 없거나 사업 이익에서 낸 경우에만 인정됩니다.',
    },
    se_house_fee: {
      title: '주택에 부과된 부동산 부담금',
      info: '미리 채워진 신고서에서 본인 부담분을 확인하세요. 아파트라면 0으로 두세요.',
    },
    se_place: {
      title: '어디에 사나요?',
      info: '스톡홀름은 장례 부담금이 더 낮습니다. 북부와 내륙의 일부 지방자치단체에는 지역 세액 감면이 있습니다. Skatteverket 목록에서 확인하세요.',
      options: {
        elsewhere: '스웨덴의 다른 지역',
        stockholm: '스톡홀름시',
        north: '세액 감면 대상 지방자치단체',
      },
    },
    no_resident: {
      title: '거주자로 과세되나요?',
      info: '보통 한 해의 절반 넘게 노르웨이에 거주하면 해당합니다. 외국인 근로자 대상 25% PAYE 제도를 이용하면 신고하거나 청구할 항목이 없으므로 아니요를 선택하세요.',
    },
    no_north: {
      title: '핀마르크 또는 북트롬스에 사나요?',
      info: '1월 1일 기준 Finnmark, Karlsøy, Kvænangen, Kåfjord, Lyngen, Nordreisa, Skjervøy 또는 Storfjord에 거주하는 경우입니다.',
    },
    no_drawn: {
      title: '근로소득공제 시범사업 대상자로 선정됐나요?',
      info: '“Arbeidsfradrag for unge”는 1991-2006년생 중 일부를 무작위로 선정합니다. Skatteetaten에서 알려 줍니다.',
    },
    no_state_pension: {
      title: '공적 노령연금을 받나요?',
      info: 'Nav의 노령연금(alderspensjon) 또는 공무원 AFP입니다.',
    },
    no_family: {
      title: '함께 사는 자녀',
    },
    no_halves: {
      title: '보육비 공제를 나눠 받나요?',
      info: '함께 사는 부모는 한도를 공유하며 따로 합의하지 않으면 절반씩 나눕니다.',
    },
    dk_town_rate: {
      title: '지방세율',
      info: 'forskudsopgørelse에서 확인하세요. 2026년 평균은 25.05%입니다.',
    },
    dk_church_rate: {
      title: '교회세율',
      info: '국교회 교인은 약 0.87%입니다. 교인이 아니면 0으로 두세요.',
    },
    dk_letting: {
      title: '무엇을 임대하나요?',
      info: '임대 기간이 4개월 미만이면 일정 금액은 면세이고 나머지의 60%에 과세합니다. 본인이 살지 않는 부동산은 사업처럼 과세되며, 그 대출 이자는 대출 이자 항목에 입력하세요.',
      options: {
        platform: '거주 주택, 플랫폼 이용',
        private: '거주 주택, 직접 임대',
        other: '거주하지 않는 부동산',
      },
    },
    dk_work_pension: {
      title: '직장을 통해 납입한 연금',
      info: '급여명세서의 연간 본인 부담분과 고용주 부담분입니다. 근로 관련 공제액이 늘어납니다.',
    },
    dk_near_pension: {
      title: '15년 안에 연금 수급 연령이 되나요?',
    },
    dk_born: {
      title: '출생 연도',
      info: '연금 수급 연령에 가까운 사람의 추가 공제액이 결정됩니다.',
      options: {
        other: '그 밖의 연도',
      },
    },
    dk_pensioner: {
      title: '연금을 받고 있나요?',
      info: 'folkepension, førtidspension, seniorpension 또는 tidlig pension을 받는 경우입니다. 직장 연금이나 개인연금만 받으면 해당하지 않습니다.',
    },
    dk_family: {
      title: '자녀',
    },
    dk_single_parent: {
      title: '한부모 추가 아동수당을 받나요?',
      info: '한 해 내내 “Ekstra børnetilskud”를 받은 경우입니다.',
    },
    tr_declared: {
      title: '급여를 신고해야 하나요?',
      info: '직장이 2곳 이상이고 한 곳을 제외한 나머지 직장의 과세 급여 합계가 2026년 400,000 TL(2027년 약 511,000 TL)을 넘거나 전체 과세 급여가 5,300,000 TL(약 6,774,000 TL)을 넘는 경우입니다.',
    },
    tr_abroad: {
      title: '해외 소득이나 큰 금액의 배당금이 있나요?',
      info: '그러면 해당 소득을 3월에 신고합니다.',
    },
    tr_trade: {
      title: '어떤 사업을 하나요?',
      info: '간이 과세(basit usul)로 얻은 이익과, 15%를 떼는 은행 계좌로 받은 콘텐츠나 앱 수입은 제외하세요. 둘 다 추가로 과세되지 않습니다.',
      options: {
        trader: '상공업',
        freelance: '자유직업',
      },
    },
    tr_disability: {
      title: '장애 등급',
      info: '공인 진단서상 본인이나 부양가족의 근로능력 상실률이 80%, 60% 또는 40%인 경우입니다.',
      options: {
        none: '없음',
        first: '1급',
        second: '2급',
        third: '3급',
      },
    },
    tr_young: {
      title: '29세 이전에 시작했고 최근 3년 안에 연 첫 사업인가요?',
      info: '그러면 매년 이익의 일정 부분이 비과세입니다.',
    },
    tr_letting: {
      title: '임대료에서 어떤 경비를 공제하나요?',
      info: '정률 15%를 선택하면 2년간 바꿀 수 없습니다. 임대하는 집의 대출 이자는 비용으로 인정되지 않습니다.',
      options: {
        flat: '정률 15%',
        actual: '실제 경비',
      },
    },
    tr_punctual: {
      title: '3년간 기한 내에 신고하고 납부했나요?',
      info: '사업소득에 대한 세금의 5%를 공제받을 수 있습니다.',
    },
    ua_trade: {
      title: '사업소득은 어떻게 과세되나요?',
      info: '사회보험료(ЄСВ)는 따로 내며 여기서는 계산하지 않습니다. 1그룹과 2그룹은 지방의회가 정할 수 있는 최고 금액을 적용합니다.',
      options: {
        group3: '단일세, 3그룹(5%와 1% 부과금)',
        group3vat: '단일세, VAT 납부 3그룹(3%와 1% 부과금)',
        group2: '단일세, 2그룹(정액)',
        group1: '단일세, 1그룹(정액)',
        general: '일반 과세 제도',
        professional: '독립 전문직',
      },
    },
    ua_abroad: {
      title: '해외 소득이 있나요?',
      info: '그러면 4월 30일까지 신고해야 합니다.',
    },
    ua_work: {
      title: '급여는 누가 지급하나요?',
      info: '복무 수당(грошове забезпечення)은 세금 환급 대상이 아닙니다.',
      options: {
        job: '고용주',
        military: '군 복무',
        police: '경찰 또는 구조대',
      },
    },
    ua_displaced: {
      title: '전쟁으로 피란했거나 참전했거나 장애를 입었나요?',
      info: '본인, 배우자, 부모, 자녀 모두 점령 지역 밖에 소유한 주택이 없고 주거비 지원도 받지 않으면 임대료가 인정됩니다.',
    },
    ua_family: {
      title: '가족 생명보험',
    },
    br_senior: {
      title: '65세 이상으로 연금을 받나요?',
      info: '65세가 된 달부터 연금 일부가 비과세됩니다.',
    },
    br_joint: {
      title: '배우자와 한 장의 신고서로 신고하나요?',
      info: '두 사람의 소득에 하나의 세율표를 적용하므로 보통 따로 신고할 때 세금이 더 적습니다.',
    },
    br_family: {
      title: '부양가족',
      info: '21세 이하 자녀(재학 중이면 24세 이하)와 소득이 적은 부모님입니다. 한 사람당 신고서 한 장에만 포함할 수 있습니다.',
    },
    mx_letting: {
      title: '임대료에서 어떤 경비를 공제하나요?',
      options: {
        blind: '영수증 없이 일괄 35%',
        actual: '인보이스로 증빙한 실제 경비',
      },
    },
    mx_pupils: {
      title: '사립학교 학생',
      info: '소득이 연간 1 UMA(2026년 42,794.64페소) 미만인 본인, 배우자, 부모님, 자녀 또는 손자녀입니다.',
    },
    mx_family: {
      title: '비용을 대신 내는 가족',
    },
    in_regime: {
      title: '과세 제도',
      info: '기본으로 적용되는 신제도에서는 공제를 거의 청구할 수 없습니다. 구제도는 기한 내에 제출하는 신고서에서 선택합니다. 사업이 있으면 그 뒤로도 유지되며, 벗어날 수 있는 것은 한 번뿐입니다.',
      options: {
        best: '세금이 더 적은 쪽',
        new: '신제도',
        old: '구제도',
      },
    },
    in_age: {
      title: '3월 31일 기준 나이',
    },
    in_trade: {
      title: '사업소득은 어떻게 과세되나요?',
      info: '소규모 사업자는 장부 없이 수입금액의 일정 비율을 이익으로 신고할 수 있습니다. 전문직은 ₹5,000,000 이하, 그 밖의 업종은 ₹20,000,000 이하이며, 현금 수취가 5% 이하이면 각각 ₹7,500,000, ₹30,000,000 이하입니다. 전문직은 법률, 의료, 엔지니어링, 건축, 회계, 기술 컨설팅, 인테리어 디자인, IT, 회사 비서(Company Secretary), 영화입니다. 수수료 수입과 대리업은 장부가 필요합니다.',
      options: {
        profession: '전문직, 수입금액의 50%',
        online: '상업, 은행 결제분 6%',
        cash: '상업, 현금 결제분 8%',
        books: '장부 기장, 수입에서 경비 차감',
      },
    },
    in_disability: {
      title: '장애인 증명서가 있나요?',
      options: {
        none: '아니요',
        some: '40% 이상',
        severe: '80% 이상',
      },
    },
    in_dependant: {
      title: '장애인을 부양하나요?',
      options: {
        none: '아니요',
        some: '40% 이상',
        severe: '80% 이상',
      },
    },
    in_senior_spouse: {
      title: '배우자가 60세 이상인가요?',
    },
    in_senior_parents: {
      title: '부모님 중 60세 이상인 분이 있나요?',
    },
    in_basic: {
      title: '기본급 및 물가수당',
      info: '급여명세서의 연간 금액입니다. 0이면 급여의 절반을 적용합니다.',
    },
    in_hra: {
      title: '주택 임차수당(HRA)',
      info: '연간 급여에 포함된 금액입니다. 수당이 없으면 0으로 두세요. 이때는 다른 규정에 따라 임대료를 인정합니다.',
    },
    in_metro: {
      title: '8대 도시 중 한 곳에서 집을 임차했나요?',
      info: '뭄바이, 델리, 콜카타, 첸나이, 하이데라바드, 푸네, 아메다바드 또는 벵갈루루입니다.',
    },
    in_government: {
      title: '정부 기관에서 일하나요?',
    },
    cn_trade: {
      title: '사업소득의 종류는 무엇인가요?',
      info: '용역 보수(劳务报酬)는 급여와 함께 정산합니다. 개인사업자(个体工商户)는 별도로 신고하며 현재는 세금의 절반만 냅니다. 동업 기업의 동업자나 1인 소유 기업의 소유주는 표시된 금액의 두 배를 냅니다.',
      options: {
        fees: '용역 보수',
        trader: '개인사업자(个体工商户)',
      },
    },
    cn_rent: {
      title: '직장이 있는 도시에서 집을 임차했나요?',
      info: '부부 모두 그 도시에 소유한 주택이 없고 올해 주택 대출 공제를 청구하지 않아야 합니다. 금액은 도시에 따라 달라집니다.',
      options: {
        none: '아니요',
        big: '직할시, 성도 또는 선전 등 계획단열시',
        middle: '호적 인구 100만 명 초과 기타 도시',
        small: '그보다 작은 도시',
      },
    },
    cn_loan: {
      title: '첫 주택 대출을 상환하고 있나요?',
      info: '평생 한 채에 한해 최대 240개월간 적용됩니다. 결혼 전에 각자 집을 샀다면 절반씩 공제받습니다.',
      options: {
        none: '아니요',
        full: '예, 전액 청구',
        half: '예, 절반씩 청구',
      },
    },
    cn_study: {
      title: '공부하고 있나요?',
      info: '학위 과정은 최대 48개월, 자격증은 발급받은 해에 인정됩니다.',
      options: {
        none: '아니요',
        degree: '학위 과정',
        certificate: '전문 자격증',
        both: '둘 다',
      },
    },
    cn_let: {
      title: '무엇을 임대하나요?',
      options: {
        home: '주택',
        shop: '상가, 사무실 또는 주차 공간',
      },
    },
    cn_months: {
      title: '{{year}}년에 해당하지 않는 개월 수',
      info: '공제액은 월 단위로 계산합니다. 월세는 임대차를 시작한 달, 대출은 첫 상환 달, 자녀는 태어난 달, 부모님은 60세가 되는 달부터 인정됩니다. 1년 내내 해당하면 0으로 두세요.',
    },
    cn_children: {
      title: '자녀(출생부터 전일제 교육을 마칠 때까지)',
      info: '박사과정도 포함합니다. 부모 중 한 명이 전액을 청구하거나 절반씩 청구합니다.',
    },
    cn_elders: {
      title: '부모님 중 60세 이상인 분이 있나요?',
    },
    cn_siblings_question: {
      title: '함께 부양하는 사람은 누구인가요?',
      info: '여기서는 균등하게 나눕니다. 1인당 월 ¥1,500 한도에서 다른 비율로 합의할 수 있습니다.',
    },
    nz_supported: {
      title: '복지 급여나 NZ Super를 받았거나 두 분 중 한 분이 Working for Families를 받았나요?',
      info: '참전용사 연금도 NZ Super와 동일하게 봅니다. 이 경우 독립 소득자 세액공제는 적용되지 않습니다. Working for Families 금액은 여기서 계산하지 않습니다.',
    },
    nz_childcare: {
      title: '5세 이하 자녀의 보육비를 내나요?',
      info: '인가받은 유아교육기관 또는 kōhanga reo에 내는 비용입니다.',
    },
    nz_partner_income: {
      title: '배우자나 동거인의 연 소득',
      info: 'FamilyBoost는 가구 소득을 기준으로 합니다. 없으면 0입니다.',
    },
    jp_single_parent: {
      title: '혼자 자녀를 부양하나요?',
      info: '나이와 관계없이 소득이 ¥620,000 이하인 자녀가 있고 부부처럼 함께 사는 사람이 없어야 합니다.',
    },
    au_pension: {
      title: 'Age Pension을 받나요?',
      info: '소득이나 자산 기준 때문에 못 받는 경우에도 자격이 있는 것으로 봅니다. 고령자 세액공제와 건강보험료 환급액이 결정됩니다.',
      options: {
        paid: '예, 받고 있음',
        qualify: '아니요, 자격은 있음',
        no: '아니요, 자격도 없음',
      },
    },
    au_partner_senior: {
      title: '배우자나 동거인도 Age Pension 수급 자격이 있나요?',
      info: '상대방이 쓰지 않은 고령자 세액공제액을 넘겨받습니다.',
    },
    es_loyal_giver: {
      title: '지난 2년 동안 매년 같은 단체에 같은 금액을 기부했나요?',
      info: '그러면 €250를 넘는 기부금의 40%가 아니라 45%가 세액에서 공제됩니다.',
    },
    es_disability: {
      title: '장애인 증명서가 있나요?',
      options: {
        none: '아니요',
        some: '33-64%',
        help: '33-64%, 도움 필요',
        severe: '65% 이상',
      },
    },
    es_spouse_age: {
      title: '12월 31일 기준 배우자 나이',
    },
    es_spouse_disability: {
      title: '배우자에게 장애인 증명서가 있나요?',
      options: {
        none: '아니요',
        some: '33-64%',
        help: '33-64%, 도움 필요',
        severe: '65% 이상',
      },
    },
    es_disabled_family: {
      title: '이 중 장애가 있는 사람이 있나요?',
    },
    no_drawing: {
      title: '연금의 몇 퍼센트를 받나요?',
      info: 'Nav에 등록된 uttaksgrad입니다.',
    },
    us_spouse_age: {
      title: '12월 31일 기준 배우자 나이',
    },
    id_marital: {
      title: '1월 1일 기준 혼인 상태',
      info: '아내의 직장이 한 곳이면 급여에서 원천징수한 세금으로 납세가 끝납니다. 사업을 하거나 직장이 여러 곳이면 소득을 합산합니다. 재산 분리(PH)나 아내의 선택(MT)으로 부부가 각자 신고하면, 두 사람의 소득을 합쳐 계산한 세금을 소득 비율에 따라 나눕니다.',
      options: {
        single: '미혼',
        apart: '기혼, 배우자 소득 합산 안 함',
        wife: '기혼 여성, 본인 급여만 신고',
        added: '기혼, 부부 소득 합산 신고',
        split: '기혼, 부부 각자 신고',
      },
    },
    id_spouse_net: {
      title: '배우자의 연간 순소득',
      info: '직무 경비와 연금 납입금을 뺀 금액으로, 배우자의 신고서에 적힌 금액입니다.',
    },
    id_spouse_pay: {
      title: '상대방의 소득은 근로소득인가요?',
      info: '사업소득이면 아니요를 선택하고 이익을 입력하세요.',
    },
    id_borne: {
      title: '정부가 급여에 대한 세금을 대신 내 주나요?',
      info: '2026년 PPh 21 DTP는 섬유·의류·신발·가죽·가구·관광 업종에서 월 급여가 Rp10,000,000 이하인 경우 적용됩니다.',
    },
    se_born_1959: {
      title: '1959년생인가요?',
      info: '그렇다면 2026년에는 사업자로서 보험료 전액을 냅니다. 한 해 내내 국가연금을 전액 받았다면 아니요를 선택하세요.',
    },
    tr_high_income: {
      title: '총소득이 임대 소득 비과세 기준을 넘나요?',
      info: '세전 기준 2026년 1,500,000 TL, 2027년 약 1,917,000 TL입니다. 급여, 이자, 연금도 포함합니다.',
    },
    vn_trade: {
      title: '사업 업종은 무엇인가요?',
      options: {
        services: '서비스업',
        goods: '상품 판매',
        production: '제조·운송업',
        digital: '디지털 콘텐츠, 물품 임대, 중개 수수료',
        other: '기타',
      },
    },
    ca_oas: {
      title: '받은 노령보장연금',
      info: 'T4A(OAS)의 18번 칸 금액입니다. 기타 소득에도 입력하세요. 순소득이 2026년에 $95,323, 2027년에 $97,801을 넘으면 일부를 반납합니다.',
    },
    ie_spouse_65: {
      title: '배우자가 65세 이상인가요?',
    },
    ie_bereaved: {
      title: '언제 배우자와 사별했나요?',
      info: '자녀가 있으면 사별 후 5년간 추가 세액공제를 받습니다.',
      options: {
        longer: '5년보다 더 오래전',
        same: '{{year}}년',
        one: '1년 전',
        two: '2년 전',
        three: '3년 전',
        four: '4년 전',
        five: '5년 전',
      },
    },
    it_bonus_paid: {
      title: '고용주가 저임금 근로자 지원금을 급여에 더했나요?',
      info: '급여명세서의 “Trattamento integrativo”와 “somma aggiuntiva”입니다. 고용주가 세금을 원천징수하지 않는 가사근로자는 신고를 통해 받습니다.',
    },
    ie_welfare: {
      title: 'State pension 또는 기타 과세 복지 급여',
      info: '1년 기준입니다. 과세되지만 USC와 PRSI는 없습니다.',
    },
    ie_part_time: {
      title: '그 과정이 모두 시간제인가요?',
    },
  },
  options: {
    single: '미혼',
    married: '기혼',
    divorced: '이혼',
    widowed: '사별',
    salary: '급여',
    business: '사업 또는 프리랜서',
    rental: '임대',
    investment: '배당금 및 이자',
  },
  counts: {
    child_under: '{{age}}세 미만',
    child_between: '{{from}}-{{to}}세',
    child_disabled: '장애 있음',
    hk_children_older: '나이가 더 많은 자녀',
    hk_children_young: '이번 또는 직전 과세연도에 출생',
    hk_parents60_home: '함께 사는 60세 이상 부모님',
    hk_parents60: '따로 사는 60세 이상 부모님',
    hk_parents55_home: '함께 사는 55-59세 부모님',
    hk_parents55: '따로 사는 55-59세 부모님',
    hk_siblings: '미혼 형제자매',
    hk_care_homes: '본인이 요양시설 비용을 내는 부모님',
    hk_disabled_dependants: '이 중 장애인',
    hk_insured: '피보험자',
    dependants: '부양가족',
    kr_children_older: '2016년 이전 출생(2016년 포함)',
    kr_children_younger: '2017년 이후 출생(2017년 포함)',
    kr_newborns: '해당 과세기간에 출산·입양한 자녀',
    kr_parents: '60세 이상 부모님 또는 형제자매',
    kr_seniors: '본인과 위 가족 중 70세 이상',
    kr_disabled: '본인과 위 가족 중 장애인 또는 중증환자',
    kr_university: '대학생 가족(소득 무관)',
    th_children_first: '자녀',
    th_children_later: '2018년 이후 출생한 둘째 이상 자녀',
    th_parents: '부모님',
    th_disabled_people: '돌보는 장애인',
    jp_elders: '70세 이상',
    jp_elders_home: '함께 사는 70세 이상 부모님',
    jp_disabled: '장애인',
    jp_severe: '중증장애인',
    jp_severe_home: '함께 사는 중증장애인 친족',
    tw_preschool: '6세 이하 자녀',
    tw_minors: '7-17세 자녀',
    tw_students: '대학생 자녀',
    tw_others: '부모님 및 기타 부양가족',
    tw_over70: '부모, 조부모 중 70세 이상인 사람',
    tw_disabled: '본인과 위 가족 중 장애인 카드 소지자',
    tw_in_care: '본인과 위 가족 중 장기요양이 필요한 사람',
    gb_children: '자녀',
    ie_courses: '본인이 학비를 내는 고등교육 과정',
    ie_incapacitated: '영구적으로 자립이 어려운 자녀',
    ie_relatives: '생계를 지원하는 친족',
    ie_insured_children: '고용주가 내주는 건강보험에 가입된 자녀',
    ie_blind: '본인 또는 배우자 중 시각을 잃은 사람',
    us_in_care: '주간 돌봄을 받는 13세 미만 또는 장애인 자녀',
    us_dependents: '기타 부양가족',
    us_students: '대학 입학 후 첫 4년 이내인 학생',
    us_blind: '본인 또는 배우자 중 시각을 잃은 사람',
    au_children: '부양 자녀',
    au_uncovered: '민간 입원보험 미가입 개월 수',
    ca_disabled_children: '이 중 장애인 세액공제 대상자',
    de_children: '아동수당을 받는 자녀',
    de_under_14: '이 중 14세 미만',
    de_students: '따로 살며 직업교육을 받는 성년 자녀',
    de_relatives: '형편이 어려워 금전적으로 지원하는 친족',
    fr_children: '함께 사는 자녀',
    fr_shared: '공동 양육 자녀',
    fr_under_6: '이 중 1월 1일 기준 6세 미만',
    fr_disabled: '본인과 가구원 중 장애인 카드 소지자',
    fr_elders: '본인 또는 배우자 중 65세 초과 또는 장애인',
    fr_adults: '부양하지만 신고서에 포함하지 않은 성년 자녀',
    es_children: '자녀',
    es_under_3: '이 중 3세 미만',
    es_parents_65: '65-74세 부모님',
    es_parents_75: '75세 이상 부모님',
    es_disabled_children: '장애율 33-64%인 자녀',
    es_severe_children: '장애율 65% 이상인 자녀',
    es_disabled_parents: '장애율 33-64%인 부모님',
    es_severe_parents: '장애율 65% 이상인 부모님',
    it_parents: '함께 사는 부모님 또는 조부모님',
    pt_shared: '이 중 다른 부모와 절반씩 함께 사는 자녀',
    pt_parents: '함께 사는 부모님 또는 조부모님',
    pt_disabled_family: '이 중 장애율 60% 이상',
    pl_children: '자녀',
    no_special: '특별한 돌봄이 필요한 12세 이상',
    dk_supported: '따로 살며 양육비를 지급하는 자녀',
    ua_insured: '생명보험료나 연금을 내주는 배우자, 부모 또는 자녀',
    br_pupils: '본인과 학비를 내는 부양가족(법원 명령에 따른 경우 포함)',
    mx_kindergarten: 'Preescolar',
    mx_primary: 'Primaria',
    mx_secondary: 'Secundaria',
    mx_technical: 'Profesional técnico',
    mx_high: 'Bachillerato',
    mx_relatives: '소득이 적은 배우자, 부모, 조부모, 자녀 또는 손주',
    cn_whole: '본인이 전액 청구',
    cn_shared: '절반씩 나눠 청구',
    cn_siblings: '형제자매',
    cn_months_home: '월세도 대출도 없는 달',
    cn_months_study: '학위 과정을 다니지 않는 달',
    cn_months_child: '자녀가 태어나기 전의 달',
    cn_months_elder: '부모님이 60세가 되기 전의 달',
    ca_infirm: '질병이나 장애로 본인에게 의존하는 소득이 적은 성인 친족',
  },
  groups: {
    kr_retirement: {
      title: '연금저축 및 IRP',
      allowed: '본인이 연금저축계좌 또는 IRP에 납입한 금액',
      not_allowed: '사용자 부담금\n배우자 명의 계좌',
    },
    th_retirement: {
      title: '노후 저축',
      allowed: '퇴직적립기금, GPF, RMF 및 National Savings Fund\n연금보험은 남은 한도 내에서 적용',
      not_allowed: '고용주 부담금\n별도 한도가 있는 Thai ESG',
    },
    th_life: {
      title: '생명보험 및 건강보험',
      allowed: '본인의 생명보험과 같은 한도를 공유하는 건강보험',
      not_allowed: '자녀 보험\n의료비',
    },
    mx_general: {
      title: '공통 한도',
      allowed:
        '의료비, 안경 구입비, 건강보험료, 주택담보대출 이자, 통학버스비, 장례비, 기부금이 한도를 공유',
      not_allowed: '각각 별도 한도가 있는 수업료, 노후 저축 및 장애 관련 비용',
    },
    tr_schooling: {
      title: '교육비 및 의료비',
      allowed: '두 항목 합산 한도는 신고 소득의 10%',
      not_allowed: '별도 한도가 있는 보험료',
    },
  },
  lines: {
    hk_basic: {
      title: '기본공제',
      allowed: '홍콩에서 급여에 대해 세금을 내는 모든 사람',
    },
    hk_married: {
      title: '기혼자 공제',
      allowed: '급여 소득이 없는 배우자\n합산 과세를 받는 부부',
    },
    hk_child: {
      title: '자녀 공제',
      allowed:
        '18세 미만 미혼 자녀\n전일제 교육을 받으면 24세까지\n첫 두 과세연도에는 공제액 두 배',
    },
    hk_single_parent: {
      title: '한부모 공제',
      allowed: '공제를 청구하는 자녀를 혼자 또는 주로 돌보는 경우',
    },
    hk_parent: {
      title: '부모님 및 조부모님',
      allowed: '홍콩에 거주하는 55세 이상 부모님 및 조부모님\n함께 살면 공제액 두 배',
    },
    hk_sibling: {
      title: '형제자매',
      allowed: '자녀와 같은 나이 요건을 충족하며 본인이 주로 돌보는 미혼 형제자매',
    },
    hk_disabled: {
      title: '본인 장애인 공제',
      allowed: 'Disability Allowance 수급 자격이 있는 사람',
    },
    hk_disabled_dependant: {
      title: '장애인 부양가족',
      allowed: '공제를 청구하는 가족 중 Disability Allowance 수급 자격이 있는 사람',
    },
    hk_education: {
      title: '본인 교육비',
      allowed: '인정 교육기관의 업무 관련 과정 수업료\n직무 자격시험 응시료',
      not_allowed: '취미 강좌 및 개인 과외\n고용주나 기금에서 돌려받은 비용',
    },
    hk_rent: {
      title: '임대료',
      allowed: '인지세를 낸 임대차계약에 따른 주 거주지 임대료\n임대료에 포함된 관리비',
      not_allowed: '공공주택\n임대인이 가족이거나 본인 소유 회사인 경우',
    },
    hk_home_loan: {
      title: '주택 대출 이자',
      allowed: '거주 주택의 대출 이자 중 본인 부담분\n총 20개 과세연도까지',
      not_allowed: '대출 원금 상환액\n입주 전 이자',
    },
    hk_mpf: {
      title: 'MPF 납입금',
      allowed: '본인 의무 납입분 5%\n같은 금액 한도 내의 ORSO 납입금',
      not_allowed: '고용주 부담분 5%\n일반 임의 납입금',
    },
    hk_vhis: {
      title: '자발적 건강보험(VHIS)',
      allowed: '인증된 VHIS 상품 보험료\n배우자, 자녀, 부모님 또는 형제자매를 위한 보험',
      not_allowed: 'VHIS 인증을 받지 않은 의료보험\n보험료 중 생명보험에 해당하는 부분',
    },
    hk_annuity: {
      title: '연금보험 및 MPF 임의 납입금',
      allowed: '본인 TVC 계좌 납입금\n인증된 거치식 연금보험 보험료',
      not_allowed: '일반 MPF 임의 납입금\n인증받지 않은 연금보험',
    },
    hk_care_home: {
      title: '부모님 요양시설 비용',
      allowed: '홍콩의 허가받은 요양시설 숙식비 및 간호비',
      not_allowed: '요양시설을 통해 청구된 의료비\n부모 공제도 청구하는 부모님',
    },
    hk_fertility: {
      title: '난임시술비',
      allowed:
        '홍콩의 허가받은 기관에서 받은 체외수정 시술과 관련 검사비 및 약값, 기관이 서명한 증명서 필요',
      not_allowed: '홍콩 외 지역에서 받은 치료\n의학적 사유 없는 난자 냉동',
    },
    hk_work_costs: {
      title: '근로 경비',
      allowed: '업무상 가입이 필수인 전문 단체 한 곳의 회비\n의무 착용 제복 세탁비',
      not_allowed: '출퇴근 비용\n고용주에게 돌려받은 비용',
    },
    hk_let_interest: {
      title: '임대 주택 대출 이자',
      allowed: '임대 중인 주택을 살 때 받은 대출의 이자',
      not_allowed: '집이 비어 있거나 본인이 거주한 달\n대출 원금 상환액',
    },
    hk_rental_expense: {
      title: '부동산세 및 미수 임대료',
      allowed: '소유자로서 낸 부동산세\n더 이상 받을 수 없는 임대료',
      not_allowed: '수리비와 관리비(해당 비용으로 임대료의 20%를 일괄 공제)',
    },
    hk_donations: {
      title: '기부금',
      allowed: 'IRD 목록에 있는 자선단체 또는 자선 목적으로 정부에 기부한 금액',
      not_allowed: '경품 추첨권, 공연 및 바자회 입장권\n연간 합계 HK$100 미만 기부금',
    },
    vn_self: {
      title: '본인 공제',
      allowed: '급여를 받는 모든 거주자에게 1년분 적용',
    },
    vn_dependants: {
      title: '부양가족',
      allowed: '등록한 부양가족 1인당 1년분 적용',
    },
    vn_insurance: {
      title: '의무보험료',
      allowed: '급여에서 공제된 사회보험료, 건강보험료 및 실업보험료',
      not_allowed: '고용주 부담분',
    },
    vn_medical: {
      title: '의료비',
      allowed:
        '건강보험 목록에 있는 치료 중 베트남에서 본인이나 부양가족이 받은 치료\n인보이스 및 병원 진료비 세부 내역서',
      not_allowed:
        '목록에 없는 치료 또는 해외 치료\n보험사나 고용주가 부담한 금액\n고용주가 대신 정산하는 경우',
    },
    vn_tuition: {
      title: '수업료',
      allowed:
        '유치원부터 대학교까지의 수업료 또는 직업교육 과정 수강료\n인보이스가 있는 본인 또는 부양가족의 교육비',
      not_allowed: '해외 학교 및 수업료 외 비용\n고용주가 대신 정산하는 경우',
    },
    vn_pension_life: {
      title: '연금 및 생명보험',
      allowed: '임의 가입 연금보험 및 생명보험 보험료\n고용주가 대신 납입한 금액도 한도에 포함',
      not_allowed: '건강보험 및 저축 상품',
    },
    vn_voluntary_insurance: {
      title: '임의 가입 공적보험',
      allowed:
        '본인이 직접 가입한 임의 사회보험 또는 건강보험\n직업상 의무적으로 가입하는 배상책임보험',
      not_allowed: '민간 건강보험\n정부 부담분',
    },
    vn_charity: {
      title: '기부금',
      allowed: '정부가 인정한 자선기금 및 장학기금\n아동·장애인·노인 보호시설',
      not_allowed: '개인에게 직접 준 돈',
    },
    vn_hardship: {
      title: '재해 및 중증질환',
      allowed: '화재, 홍수 또는 사고 후 수리비\n세무서의 승인을 받은 지정 중증질환 치료비',
      not_allowed: '의료비로도 청구한 비용\n보험으로 보상받은 금액',
    },
    kr_employment: {
      title: '근로소득공제',
      allowed: '근로소득이 있는 모든 사람에게 총급여액 구간별로 적용',
    },
    kr_people: {
      title: '인적공제',
      allowed:
        '본인과 소득 요건을 충족하는 배우자, 부모님, 자녀\n경로우대자(70세 이상), 장애인, 한부모 추가공제',
    },
    kr_family_credit: {
      title: '자녀세액공제 및 혼인세액공제',
      allowed:
        '2016년까지 출생한 자녀\n해당 과세기간에 출산·입양하거나 혼인신고를 한 경우로 법정 요건을 충족하는 경우',
    },
    kr_pension: {
      title: '국민연금보험료',
      allowed: '근로소득 원천징수영수증에 기재된 본인 부담금',
      not_allowed: '사용자 부담금',
    },
    kr_social: {
      title: '건강·장기요양·고용보험료',
      allowed: '건강보험료, 노인장기요양보험료 및 고용보험료 중 본인 부담금',
      not_allowed: '사용자 부담금',
    },
    kr_credit_card: {
      title: '신용카드 사용액',
      allowed:
        '총급여액의 25%를 초과하는 일상생활비 지출액\n소득 요건을 충족하는 배우자, 부모님, 자녀의 카드 사용액\n2027년부터는 버스, 지하철, 철도 이용료도 포함',
      not_allowed: '공과금, 세금, 신차 구입비\n학교 납입금, 국외 사용액, 형제자매의 카드 사용액',
    },
    kr_debit_card: {
      title: '직불카드 등 및 현금영수증 사용액',
      allowed:
        '직불카드·체크카드 사용액 및 현금영수증 발급분\n2027년부터는 버스, 지하철, 철도 이용료도 포함',
      not_allowed: '공과금, 세금, 신차 구입비\n월세액이나 보험료로 이미 공제받은 금액',
    },
    kr_culture: {
      title: '문화체육사용분',
      allowed: '도서 구입비, 영화·공연 관람료, 박물관 입장료\n체력단련장·수영장 시설 이용료',
      not_allowed:
        '강습비 및 개인 지도비\n위 카드 사용액에 이미 포함한 도서 구입비\n2026년 총급여액 7천만 원 초과자의 우대 공제율 적용',
    },
    kr_market: {
      title: '전통시장사용분',
      allowed: '등록된 전통시장에서 사용한 금액',
      not_allowed: '대형마트 및 온라인 쇼핑몰',
    },
    kr_transport: {
      title: '대중교통이용분',
      allowed: '버스, 지하철, 철도 이용료',
      not_allowed: '택시 및 항공 요금',
    },
    kr_housing_savings: {
      title: '주택청약종합저축',
      allowed: '주택청약종합저축 납입액',
      not_allowed: '중도 해지한 계좌\n주택을 소유한 세대 또는 총급여액이 7천만 원을 초과하는 경우',
    },
    kr_jeonse: {
      title: '주택임차차입금 원리금상환액',
      allowed: '임차보증금 마련을 위해 차입한 자금의 원리금상환액',
      not_allowed: '입주일부터 3개월이 지나 차입한 자금',
    },
    kr_mortgage: {
      title: '장기주택저당차입금 이자상환액',
      allowed: '1주택자가 해당 주택을 취득하기 위해 본인 명의로 차입한 자금의 이자상환액',
      not_allowed:
        '원금상환액\n두 번째 주택 또는 기준시가 요건을 초과하는 주택\n2027년부터 본인이 거주하지 않는 주택의 신규 차입금',
    },
    kr_rent: {
      title: '월세액',
      allowed:
        '전입신고한 아파트, 오피스텔 또는 고시원의 월세액\n계좌이체 내역과 임대차계약서로 증빙\n2027년부터 청년 근로자는 17%이지만 여기에는 반영하지 않음',
      not_allowed:
        '임차보증금\n총급여액 8천만 원 초과 또는 종합소득금액 7천만 원 초과\n전용면적 85㎡를 초과하면서 기준시가도 4억 원을 초과하는 주택\n신용카드 등 사용금액에 포함한 월세액',
    },
    kr_umbrella: {
      title: '소기업·소상공인 공제부금(노란우산)',
      allowed: '개인사업자가 노란우산에 납입한 공제부금',
      not_allowed: '다른 사람을 대신해 납입한 금액',
    },
    kr_growth_fund: {
      title: '국민성장집합투자증권저축',
      allowed: '2026년 5월부터 국민성장펀드 계좌에 납입한 금액',
      not_allowed:
        '3년 이내에 인출한 금액\n직전 3년 중 한 해라도 이자·배당소득이 2천만 원을 초과한 사람',
    },
    kr_medical_self: {
      title: '의료비(본인·65세 이상·6세 이하·장애인)',
      allowed:
        '본인, 만 65세 이상인 사람, 1월 1일 기준 만 6세 미만 자녀 또는 장애인 친족의 병원비와 약값\n안경과 산후조리원 비용(각각 한도 내)',
      not_allowed: '실손의료보험금으로 보전받은 금액\n미용·성형수술비 및 건강기능식품 구입비',
    },
    kr_medical_family: {
      title: '의료비(그 밖의 부양가족)',
      allowed: '배우자, 자녀 등 부양가족의 진료비와 의약품 구입비',
      not_allowed: '실손의료보험금으로 보전받은 금액\n미용·성형수술비 및 건강기능식품 구입비',
    },
    kr_fertility: {
      title: '난임시술비',
      allowed: '난임시술비 및 처방받은 의약품 구입비',
      not_allowed: '공적 지원을 받은 금액',
    },
    kr_education_self: {
      title: '교육비(본인)',
      allowed: '대학·대학원 교육비 및 인정되는 직업능력개발훈련비\n본인의 학자금대출 원리금상환액',
      not_allowed: '어학·취미 강좌 수강료\n회사 부담분',
    },
    kr_education_school: {
      title: '교육비(취학 전·초중고)',
      allowed:
        '자녀 1명당 한도 내에서 수업료, 급식비, 교복 구입비\n취학 전 아동의 유치원비와 예체능 학원비',
      not_allowed: '취학 후 사설 학원비',
    },
    kr_education_university: {
      title: '교육비(대학생)',
      allowed: '소득과 관계없이 자녀, 배우자, 형제자매의 대학 등록금',
      not_allowed: '가족의 대학원 교육비\n장학금이나 학생 본인의 학자금대출로 충당한 금액',
    },
    kr_insurance: {
      title: '보장성보험료',
      allowed: '본인 또는 부양가족을 위한 생명보험료, 상해보험료, 자동차보험료',
      not_allowed: '저축성보험\n부양가족이 아닌 사람을 피보험자로 한 보험',
    },
    kr_pension_savings: {
      title: '연금계좌(연금저축)',
      allowed: '본인이 연금저축계좌에 납입한 금액',
      not_allowed: '배우자 명의 계좌',
    },
    kr_irp: {
      title: '연금계좌(퇴직연금 IRP)',
      allowed:
        '본인이 IRP 또는 DC에 납입한 금액\n2027년부터 청년 근로자는 15%이지만 여기에는 반영하지 않음',
      not_allowed: '사용자 부담금',
    },
    kr_donations: {
      title: '기부금(일반기부금, 종교단체 외)',
      allowed: '등록된 자선단체에 낸 기부금 및 노동조합비',
      not_allowed: '종친회비 및 동창회비',
    },
    kr_hometown: {
      title: '고향사랑기부금',
      allowed:
        '본인의 주소지 외 지방자치단체에 본인이 기부한 금액\n2027년부터 일부 지역에 기부하면 공제가 더 크지만 여기에는 반영하지 않음',
      not_allowed: '다른 사람 명의로 기부한 금액',
    },
    kr_political: {
      title: '정치자금기부금',
      allowed: '본인이 정당이나 후원회에 기부한 금액',
      not_allowed: '법인 명의 기부금',
    },
    th_expenses: {
      title: '근로 경비',
      allowed: '급여와 프리랜서 보수의 절반을 한도 내에서 공제',
    },
    th_senior: {
      title: '65세 이상 또는 장애인',
      allowed: '소득에서 우선 공제',
    },
    th_self: {
      title: '본인 공제',
      allowed: '신고자 전원',
    },
    th_spouse: {
      title: '배우자',
      allowed: '소득이 없거나 합산 신고하는 법률상 배우자',
    },
    th_children: {
      title: '자녀',
      allowed: '2018년 이후 출생한 둘째 이상 자녀는 추가 공제',
    },
    th_parents: {
      title: '부모님',
      allowed: '소득이 적은 60세 이상 부모님 1인당 한 번만 적용',
    },
    th_disabled: {
      title: '장애인 부양가족',
      allowed: '장애인 카드에 본인이 돌봄 제공자로 기재된 사람',
    },
    th_social: {
      title: '사회보장보험료',
      allowed: '제33조, 제39조 또는 제40조에 따른 본인 납입금',
      not_allowed: '고용주 부담분',
    },
    th_provident_fund: {
      title: '퇴직적립기금',
      allowed: '퇴직적립기금 또는 사립학교 교원기금에 낸 본인 납입금',
      not_allowed: '고용주 납입금',
    },
    th_life: {
      title: '생명보험',
      allowed: '보험 기간이 10년 이상인 태국 보험',
      not_allowed: '특약\n매년 보험료의 20%를 초과해 돌려주는 보험',
    },
    th_health: {
      title: '건강보험',
      allowed: '본인의 건강보험',
      not_allowed: '의료비\n배우자나 자녀의 보험',
    },
    th_parents_health: {
      title: '부모님 건강보험',
      allowed:
        '소득이 적은 부모님의 건강보험\n부모님 전체에 적용되는 한도를 보험료를 내는 형제자매와 공유',
      not_allowed: '배우자에게 소득이 있는 경우 배우자의 부모님',
    },
    th_rmf: {
      title: 'RMF',
      allowed: '올해 매입해 5년 이상 보유하고 55세까지 유지하는 수익증권',
      not_allowed: '퇴직적립기금에서 이전한 수익증권',
    },
    th_annuity: {
      title: '연금보험',
      allowed:
        '55세부터 지급되는 10년 이상의 연금보험\n생명보험 한도가 남아 있으면 그것을 먼저 사용합니다',
      not_allowed: '일반 생명보험',
    },
    th_nsf: {
      title: 'National Savings Fund',
      allowed: 'กอช.에 낸 본인 납입금',
      not_allowed: '정부 납입금',
    },
    th_thai_esg: {
      title: 'Thai ESG',
      allowed: '12월 31일까지 매입해 의무 보유 기간을 채운 수익증권',
      not_allowed: 'SSF 및 일반 펀드',
    },
    th_mortgage: {
      title: '주택 대출 이자',
      allowed: '거주 주택을 담보로 받은 대출의 이자\n공동 차입자가 균등하게 분할',
      not_allowed: '대출 원금 상환액',
    },
    th_maternity: {
      title: '산전 진료 및 출산',
      allowed: '영수증이 있는 검진비, 약값 및 출산비',
      not_allowed: '사회보장제도나 보험으로 보전받은 금액',
    },
    th_solar: {
      title: '옥상 태양광 설비',
      allowed: 'e-Tax 인보이스가 있는 가정용 전력망 연결 설비 1대(10kW 이하)',
      not_allowed: '독립형 설비\n종이 인보이스',
    },
    th_flood_home: {
      title: '수해 복구비(주택)',
      allowed: '재난 선포 지역에서 5월 15일 이후 발생한 홍수로 인한 수리비와 자재비',
      not_allowed: '고정 설치하지 않은 가구 및 가전제품\n재난 선포 지역 밖의 피해',
    },
    th_flood_car: {
      title: '수해 복구비(차량)',
      allowed: '재난 선포 지역에서 5월 15일 이후 발생한 홍수로 인한 자동차 또는 오토바이 수리비',
      not_allowed: '재난 선포 지역 밖의 피해',
    },
    th_new_home: {
      title: '주택 신축',
      allowed:
        '2024년 4월 9일부터 2025년 12월 31일까지 VAT 등록 시공업자에게 낸 금액으로, 주택이 완공된 해에 인정\n백만 단위의 정수 부분만 인정됩니다',
      not_allowed: '2026년 1월 이후에 낸 금액\n해당 기간 외에 시작한 공사 및 리모델링',
    },
    th_art: {
      title: '태국 미술품',
      allowed:
        '세금계산서가 있는 국가 예술가, Silpathorn 수상 작가 또는 등록 예술가의 시각예술 작품',
      not_allowed: '다른 작가의 작품과 기념품',
    },
    th_political: {
      title: '정당 기부금',
      allowed: '태국 국민이 등록 정당에 낸 기부금\n2027년부터는 e-Donation을 통한 기부만 인정',
      not_allowed: '법인 기부금',
    },
    th_donations_double: {
      title: '두 배로 인정되는 기부금',
      allowed: '학교, 대학, 국립병원, 체육단체 및 지정 재단\ne-Donation을 통한 기부만 인정',
      not_allowed: '아래에 이미 포함한 기부금',
    },
    th_donations: {
      title: '기타 기부금',
      allowed: 'e-Donation을 통해 사찰, 재단 및 자선단체에 낸 기부금',
      not_allowed: '2026년 1월부터 해당 기관이 발급한 종이 영수증\n소득이 없는 배우자의 기부금',
    },
    jp_employment: {
      title: '급여소득공제',
      allowed: '급여를 받는 모든 사람에게 구간별로 적용',
    },
    jp_basic: {
      title: '기초공제',
      allowed: '누구나 적용되며 소득이 높을수록 공제액 감소',
    },
    jp_spouse: {
      title: '배우자',
      allowed: '본인 소득이 ¥10,000,000 이하이고 법률상 배우자의 급여가 적은 경우',
    },
    jp_relatives: {
      title: '부양가족',
      allowed: '소득이 적은 16세 이상 친족\n19-22세와 70세 이상은 추가 공제',
    },
    jp_disability: {
      title: '장애인',
      allowed:
        '본인, 또는 급여가 ¥1,360,000 이하인 배우자나 부양 친족\n장애인 증명서, 65세부터는 지방자치단체의 인정도 가능',
    },
    jp_alone: {
      title: '한부모 또는 과부',
      allowed: '소득이 ¥5,000,000 이하로 혼자 자녀를 키우거나 과부인 경우',
    },
    jp_working_student: {
      title: '근로학생',
      allowed: '본인 소득이 적은 학생',
    },
    jp_social: {
      title: '사회보험료',
      allowed: '본인이 낸 연금·건강·요양·고용보험료\n본인이 대신 낸 가족 보험료도 포함',
      not_allowed: '친족의 연금에서 공제된 보험료',
    },
    jp_ideco: {
      title: 'iDeCo',
      allowed: '해당 연도에 계좌에서 출금된 본인 납입금',
      not_allowed: '배우자의 iDeCo 납입금\n고용주 납입금(본인 납입 한도도 줄어듦)',
    },
    jp_mutual_aid: {
      title: '소규모 기업 공제',
      allowed: '小規模企業共済에 낸 본인 부담금',
      not_allowed: '다른 사람을 대신해 낸 금액',
    },
    jp_life: {
      title: '생명보험',
      allowed: '2012년부터 체결한 계약으로 보험사 증명서에 기재된 보험료',
      not_allowed: '받은 보험계약자 배당금\n5년 미만 저축성보험',
    },
    jp_life_medical: {
      title: '의료·요양보험',
      allowed: '2012년부터 가입한 입원·암·요양보험',
      not_allowed: '위 항목에 입력하는 공적 건강보험',
    },
    jp_life_pension: {
      title: '개인연금보험',
      allowed: '연금 세제 적격 특약(税制適格特約)이 있는 보험',
      not_allowed: '해당 특약이 없는 변액연금',
    },
    jp_earthquake: {
      title: '지진보험',
      allowed: '거주 주택 및 가재도구 보장분',
      not_allowed: '화재보험에 해당하는 부분',
    },
    jp_medical: {
      title: '의료비',
      allowed: '함께 사는 가족의 진료비, 처방약값 및 치과 치료비\n통원 시 기차·버스 요금',
      not_allowed: '건강검진 및 비타민\n주유비와 주차비',
    },
    jp_self_medication: {
      title: '자가 치료비',
      allowed: '약국에서 구입한 제도 대상 표시 의약품',
      not_allowed: '의료비와 중복 공제(둘 중 하나만 인정)\n건강검진이나 예방접종을 받지 않은 해',
    },
    jp_casualty: {
      title: '재해 및 도난',
      allowed: '재해나 도난으로 인한 손실에서 보험금을 뺀 금액',
      not_allowed: '사기 피해\n별장 및 귀중품',
    },
    jp_donations: {
      title: '후루사토 납세 및 기타 기부금',
      allowed:
        '후루사토 납세 및 승인 단체 기부금\n후루사토 납세액 대부분은 다음 해 주민세에서 공제되며 여기에는 표시되지 않음',
      not_allowed:
        '세금 신고를 하지 않는 경우 원스톱 제도를 이용한 기부금\n학교 입학을 위해 낸 기부금',
    },
    jp_npo: {
      title: '인증 NPO 기부금',
      allowed: '소득공제보다 세액공제가 유리한 경우 인증 NPO 및 공익단체에 낸 기부금',
      not_allowed: '후루사토 납세\n위에 이미 포함한 기부금',
    },
    jp_home_loan: {
      title: '주택 대출 세액공제',
      allowed:
        '대출기관 증명서의 연말 대출 잔액\n남은 공제액은 주민세에서 차감되며 여기에는 표시되지 않음',
      not_allowed: '가족에게 빌린 돈 또는 기간이 10년 미만인 대출\n해당 주택에 거주하지 않은 해',
    },
    tw_interest: {
      title: '은행 이자',
      allowed: '은행 예금의 세전 이자',
      not_allowed: '우체국 통장 이자\n원천징수되는 채권 및 어음 이자',
    },
    tw_dividends: {
      title: '배당금',
      allowed: '대만 기업에서 받은 세전 배당금',
      not_allowed: '해외 배당금',
    },
    tw_exemption: {
      title: '인적공제',
      allowed: '본인, 배우자 및 부양가족 각 1명\n70세 이상 및 본인의 미성년 자녀는 추가 공제',
    },
    tw_standard: {
      title: '표준공제',
      allowed: '항목별 공제액이 표준공제액보다 크지 않은 모든 사람',
    },
    tw_salary: {
      title: '급여소득공제',
      allowed: '급여를 받는 사람 1명당 적용',
    },
    tw_savings: {
      title: '저축 공제',
      allowed: '가구원의 은행 예금 이자',
    },
    tw_disability: {
      title: '장애인',
      allowed: '장애인 카드가 있는 가구원',
    },
    tw_preschool: {
      title: '취학 전 아동',
      allowed: '본인의 6세 이하 자녀로 둘째부터 추가 공제',
    },
    tw_care: {
      title: '장기요양',
      allowed:
        '요양등급 2-8등급으로 서비스를 이용한 경우, 요양시설 90일 입소 또는 외국인 간병인 고용 요건 충족\n소득 중 일부라도 20%, 또는 배당금에 28% 세율이 적용되면 제외',
    },
    tw_living: {
      title: '기본생활비 차액',
      allowed: '기본생활비 중 다른 공제 합계액을 초과하는 부분',
    },
    tw_rent: {
      title: '임대료',
      allowed: '본인 또는 재학 중인 자녀의 주택 임대료\n기숙사비',
      not_allowed: '임대료 보조금으로 충당한 금액\n사업용 주택 또는 해외 주택',
    },
    tw_tuition: {
      title: '대학 등록금',
      allowed: '해외 대학을 포함한 자녀의 대학·전문대학 등록금',
      not_allowed:
        '본인 또는 배우자의 등록금\n방송통신대학, 5년제 전문대학의 첫 3년간 등록금\n정부가 부담한 금액',
    },
    tw_social: {
      title: '건강보험 및 사회보험',
      allowed: '본인, 배우자, 부모, 자녀의 국민건강보험료, 노동보험료 및 국민연금보험료',
      not_allowed: '고용주 부담분',
    },
    tw_insurance: {
      title: '생명보험 및 건강보험',
      allowed: '피보험자별 한도 내에서 생명·의료·상해보험료',
      not_allowed: '자동차보험 및 주택보험\n형제자매의 보험',
    },
    tw_medical: {
      title: '의료비 및 출산비',
      allowed: '가구원이 공립 또는 건강보험 계약 병의원에 낸 비용',
      not_allowed: '보험으로 보전받은 금액\n미용 시술 및 산후조리원 비용',
    },
    tw_mortgage: {
      title: '주택 대출 이자',
      allowed:
        '가구원 중 한 명이 주소를 둔 본인 주택을 사려고 받은 은행 대출의 이자 중 저축 공제를 넘는 금액',
      not_allowed: '리모델링 대출 및 소비자 대출\n임대 중인 주택',
    },
    tw_disaster: {
      title: '재해 손실',
      allowed: '세무서 확인서가 있는 태풍, 지진 또는 화재 피해액',
      not_allowed: '보험금이나 구호금으로 보전받은 금액',
    },
    tw_charity: {
      title: '자선 기부금',
      allowed: '등록된 자선단체, 재단 및 문화단체',
      not_allowed: '개인에게 준 돈\n미등록 단체',
    },
    tw_government: {
      title: '정부 기부금',
      allowed: '정부 기관 및 군대',
      not_allowed: '민간 자선단체',
    },
    tw_political: {
      title: '정치 기부금',
      allowed: '등록된 후보자는 1인당 NT$100,000까지, 정당과 정치단체',
      not_allowed: '직전 선거 득표율이 1% 미만인 정당',
    },
    gb_interest: {
      title: '저축 이자',
      allowed: '은행과 주택금융조합에서 받은 이자',
      not_allowed: 'ISA 이자',
    },
    gb_dividends: {
      title: '배당금',
      allowed: '주식 및 펀드 배당금',
      not_allowed: 'ISA 또는 연금 계좌 내 배당금',
    },
    gb_personal: {
      title: 'Personal Allowance',
      allowed: '누구나 적용되며 소득이 £100,000을 넘으면 공제액 감소',
    },
    gb_marriage: {
      title: 'Marriage Allowance',
      allowed:
        '기본세율(스코틀랜드는 중간세율까지)이 적용될 때 배우자나 법적 동반자가 넘겨준 공제액',
    },
    gb_blind: {
      title: 'Blind Person’s Allowance',
      allowed:
        '중증 시각장애인으로 등록된 사람\n스코틀랜드와 북아일랜드에서는 시력이 필요한 일을 할 수 없는 사람',
    },
    gb_subscriptions: {
      title: '전문 단체 회비',
      allowed: '간호사 등록기관 등 HMRC의 List 3에 있는 단체',
      not_allowed: '평생회비\n고용주가 낸 회비',
    },
    gb_uniform: {
      title: '제복 및 도구',
      allowed: 'HMRC 직종별 정액 또는 본인이 낸 세탁비와 수리비',
      not_allowed: '업무에만 입더라도 일반 의류는 제외',
    },
    gb_mileage: {
      title: '업무용 주행거리',
      allowed:
        '고객이나 다른 근무지 방문 시 마일당 HMRC 단가로 계산한 금액에서 고용주 지급액을 뺀 금액',
      not_allowed:
        '출퇴근\n단가 외 추가 유류비 또는 회사 차량\n연 10,000마일 초과분에 기본 단가 전액 적용(초과분은 25p, 2027년 4월부터 35p)',
    },
    gb_travel: {
      title: '출장 및 업무 장비',
      allowed: '업무 전용 기차 요금, 숙박비 및 장비 구입비',
      not_allowed: '출퇴근\n고용주에게 돌려받은 금액',
    },
    gb_home_working: {
      title: '재택근무',
      allowed: '직장에 이용할 수 있는 사무실이 없는 경우 주당 정액',
      not_allowed: '본인이 선택한 재택근무',
    },
    gb_pension: {
      title: '연금 납입금',
      allowed: '세후 급여에서 개인연금에 납입한 금액',
      not_allowed:
        '급여에서 이미 공제된 Net pay 및 salary sacrifice 방식의 납입금\n고용주 부담분\n직전 3년간 남은 한도가 없을 때 연간 합계 £60,000 초과분',
    },
    gb_pension_gross: {
      title: '공제 미적용 연금',
      allowed: '가입 기관이 공제액을 더해 주지 않는 연금에 낸 금액',
      not_allowed: '가입 기관이 이미 공제액을 더한 납입금',
    },
    gb_finance: {
      title: '임대인 대출 이자',
      allowed: '임대 중인 주택의 주택담보대출 이자와 대출 수수료',
      not_allowed: '대출 원금 상환액',
    },
    gb_eis: {
      title: 'EIS 주식',
      allowed: 'EIS3 증명서가 있는 신주',
      not_allowed: '본인이 근무하는 회사의 주식',
    },
    gb_seis: {
      title: 'SEIS 주식',
      allowed: 'SEIS3 증명서가 있는 신주',
      not_allowed: '다른 사람에게서 매입한 주식',
    },
    gb_vct: {
      title: 'VCT 주식',
      allowed: 'Venture Capital Trust의 신주',
      not_allowed: '다른 사람에게서 매입한 주식',
    },
    gb_gift_aid: {
      title: 'Gift Aid 기부금',
      allowed: 'Gift Aid 신고서가 있는 기부금',
      not_allowed: '행사 입장권, 경품 추첨권 및 물품',
    },
    gb_shares: {
      title: '자선단체에 기부한 주식 또는 토지',
      allowed: '자선단체에 기부한 상장주식 또는 영국 내 토지',
      not_allowed: '스포츠클럽에 기부한 재산',
    },
    ie_dividends: {
      title: '배당금',
      allowed: '25% 원천징수 전 아일랜드 배당금: 그 25%는 납부한 것으로 계산됩니다',
      not_allowed: '해외 배당금: 기타 소득에 해당\n별도 과세되는 예금 이자와 아일랜드 펀드',
    },
    ie_personal: {
      title: '본인 세액공제',
      allowed: '누구나 적용되며 합산 과세 부부는 두 배',
    },
    ie_work_credit: {
      title: '근로자 및 근로소득 세액공제',
      allowed: '급여나 사업 이익이 있는 사람마다 적용',
    },
    ie_widowed: {
      title: '사별자 세액공제',
      allowed: '한부모 세액공제를 받지 않는 사별자',
    },
    ie_single_parent: {
      title: '한부모 세액공제',
      allowed: '자녀와 함께 살면 기본세율 적용 구간도 확대',
    },
    ie_home_carer: {
      title: '가정 돌봄 세액공제',
      allowed: '배우자가 집에서 가족을 돌보고 기본세율 구간 확대보다 공제가 유리한 경우',
    },
    ie_incapacitated: {
      title: '자립이 어려운 자녀',
      allowed: '영구적으로 스스로 생계를 유지할 수 없는 자녀 1명당 적용',
    },
    ie_relatives: {
      title: '부양 친족',
      allowed: '소득이 적고 본인이 생계를 지원하는 친족',
    },
    ie_age: {
      title: '고령자 세액공제',
      allowed: '65세 이상인 본인 또는 배우자',
    },
    ie_blind: {
      title: '시각장애인 세액공제',
      allowed: '안과 전문의 증명서가 있는 경우',
    },
    ie_landlord: {
      title: 'Rental Income Relief',
      allowed: '한도 내에서 임대 순이익의 20%',
    },
    ie_health: {
      title: '의료비',
      allowed:
        '일반의·전문의 진료비, 병원비, 처방약값\nForm Med 2가 있는 크라운, 신경치료 및 치아 교정',
      not_allowed: '충전 치료, 스케일링, 시력검사 및 안경\n보험으로 돌려받은 금액',
    },
    ie_rent: {
      title: '임대료',
      allowed: '본인 거주지 또는 학생 자녀가 학기 중에 사는 집의 임대료',
      not_allowed: '보증금 및 공과금\nHAP 또는 RAS 적용 주택이나 친족이 임대인인 주택',
    },
    ie_tuition: {
      title: '대학 등록금',
      allowed: '수업료와 학생 부담금\n연간 기준액 초과분만 인정',
      not_allowed: '등록 수수료 및 시험 응시료\n지원금이나 고용주가 부담한 금액',
    },
    ie_mortgage: {
      title: '주택담보대출 이자',
      allowed: '주 거주지 대출 이자 중 2022년보다 더 낸 금액\n2022년 말 대출 잔액 €80,000-500,000',
      not_allowed: '임대 부동산\n이자 전액(증가분만 인정)',
    },
    ie_employer_insurance: {
      title: '직장 건강보험',
      allowed: '고용주가 본인과 가족을 위해 낸 보험료',
      not_allowed: '본인이 직접 낸 보험료(이미 할인 적용)',
    },
    ie_pension: {
      title: '연금 납입금',
      allowed: '본인이 낸 AVC, PRSA 또는 RAC 납입금',
      not_allowed: '세전 급여에서 이미 공제한 금액\n고용주 납입금\nMy Future Fund',
    },
    ie_flat_rate: {
      title: '정액 경비',
      allowed: '간호사나 교사 등 Revenue 목록에 있는 직종별 정액',
      not_allowed: '목록에 없는 직종',
    },
    ie_remote: {
      title: '재택근무',
      allowed: '재택근무일에 해당하는 전기료, 난방비 및 인터넷 요금',
      not_allowed: '노트북 및 가구\n고용주 지원금',
    },
    ie_work_costs: {
      title: '기타 근로 경비',
      allowed: '업무에 필요한 법정 등록비, 도구 및 제복',
      not_allowed: '출퇴근, 교육 과정 및 노조비',
    },
    ie_nursing_home: {
      title: '요양시설',
      allowed: '24시간 간호 서비스가 제공되는 요양시설에 낸 비용',
      not_allowed: 'Fair Deal 중 HSE 부담분',
    },
    ie_carer: {
      title: '돌봄 인력 고용',
      allowed: '자립이 어려운 친족을 돌보도록 고용한 사람',
      not_allowed: '가사도우미\nHSE가 낸 비용',
    },
    ie_income_protection: {
      title: '소득보장보험',
      allowed: '질병으로 인한 급여 손실을 보장하는 승인 보험',
      not_allowed: '세전 급여에서 이미 공제한 보험료',
    },
    ie_maintenance: {
      title: '부양료',
      allowed: '법원 명령이나 약정 증서에 따라 전 배우자나 동반자에게 지급한 금액',
      not_allowed: '자녀 양육비\n자발적으로 지급한 금액',
    },
    us_interest: {
      title: '이자 및 일반 배당금',
      allowed: '일반세율로 과세되는 은행 이자 및 배당금',
      not_allowed: '지방채 이자',
    },
    us_dividends: {
      title: '적격 배당금 및 장기 양도차익',
      allowed: '1099-DIV의 1b칸\n1년을 초과해 보유한 자산의 양도차익',
      not_allowed: '1년 이하 보유한 자산의 양도차익',
    },
    us_standard: {
      title: '표준공제',
      allowed:
        '항목별 공제액이 표준공제액보다 크지 않은 모든 사람\n65세 이상 또는 시각장애인은 추가 공제',
    },
    us_senior: {
      title: '고령자 공제',
      allowed: '65세 이상인 본인 또는 배우자에게 적용되며 고소득자는 공제액 감소',
    },
    us_se_half: {
      title: '자영업세의 절반',
      allowed: '자영업세를 내는 사람',
    },
    us_qbi: {
      title: '사업소득공제',
      allowed:
        '사업 순이익의 20%\n소득이 약 $200,000(부부 $400,000)을 넘고 직원이 없으면 공제액이 줄며 법률·의료·컨설팅·금융업은 가장 적게 적용',
    },
    us_children: {
      title: '자녀 세액공제',
      allowed: 'Social Security 번호가 있는 17세 미만 자녀\n그 밖의 부양가족은 더 적은 금액 적용',
    },
    us_earned_income: {
      title: '근로소득 세액공제',
      allowed:
        '급여나 사업 이익이 적고 주로 자녀가 있는 경우\n자녀가 없으면 25-64세\n낼 세금이 없어도 지급',
    },
    us_charity: {
      title: '기부금',
      allowed: '카드, 수표 또는 급여 공제로 자선단체에 낸 기부금\n일부는 항목별 공제 없이도 인정',
      not_allowed: '개인이나 선거운동에 낸 기부금\n경품 추첨권',
    },
    us_goods: {
      title: '현물 기부',
      allowed:
        '자선단체에 기부한 의류, 가구 등 물품의 현재 가치\n1년 넘게 보유한 주식, 소득의 30%까지',
      not_allowed: '본인의 봉사 시간\n상태가 좋지 않은 물품',
    },
    us_mortgage: {
      title: '주택담보대출 이자',
      allowed: '주택 구입·신축·개량을 위한 대출금 중 최대 $750,000에 대한 이자',
      not_allowed: '대출 원금 상환액\n다른 용도에 쓴 주택 순자산 담보대출',
    },
    us_salt: {
      title: '주세 및 지방세',
      allowed: '주 소득세 또는 판매세와 재산세',
      not_allowed: '연방세 및 급여세\n서비스 수수료',
    },
    us_medical: {
      title: '의료비',
      allowed: '본인이 부담한 진료비, 치과 치료비, 처방약값 및 보험료',
      not_allowed: '미용 성형수술\n세전 급여에서 공제된 보험료',
    },
    us_ira: {
      title: 'Traditional IRA',
      allowed: '신고 기한까지 납입한 해당 연도 납입금',
      not_allowed: 'Roth IRA 및 401(k) 납입금',
    },
    us_student_loan: {
      title: '학자금 대출 이자',
      allowed: '1098-E에 기재된 이자',
      not_allowed: '대출 원금 상환액\n가족에게 빌린 돈',
    },
    us_hsa: {
      title: '의료비 저축계좌',
      allowed: '본인이 직접 납입한 금액',
      not_allowed: '고용주 납입금 또는 급여를 통해 납입한 금액\nMedicare 가입 기간에 해당하는 달',
    },
    us_educator: {
      title: '교직원 경비',
      allowed: '유아교육부터 12학년까지 교사와 보조교사가 구입한 수업용품',
      not_allowed: '홈스쿨링',
    },
    us_se_health: {
      title: '자영업자 건강보험',
      allowed: '본인과 가족의 보험료',
      not_allowed: '직장 보험에 가입할 수 있었던 달',
    },
    us_se_pension: {
      title: 'SEP IRA',
      allowed: '본인 사업을 위한 SEP IRA 납입금',
      not_allowed: 'Roth 방식 연금\n직원을 위한 납입금(사업 경비에 해당)',
    },
    us_solo_401k: {
      title: 'Solo 401(k)',
      allowed: '배우자 외에 직원이 없을 때, 사업주이자 근로자로서 낸 본인 납입금',
      not_allowed: 'Roth 방식 연금\n연간 한도 중 직장 401(k)에서 이미 쓴 부분',
    },
    us_overtime: {
      title: '초과근무수당',
      allowed: 'W-2의 12번 칸에 기재된 1.5배 급여 중 추가 지급분 0.5배',
      not_allowed: '휴일수당\n계약상으로만 인정되는 초과근무수당',
    },
    us_tips: {
      title: '팁',
      allowed: 'IRS 지정 직종에서 현금이나 카드로 받은 팁',
      not_allowed: '자동 부과되는 서비스 요금\n본인 사업의 이익을 초과하는 팁',
    },
    us_car_loan: {
      title: '자동차 대출 이자',
      allowed: '2025년부터 받은 대출로 본인용으로 구입한 미국 조립 신차',
      not_allowed: '중고차 및 리스 차량',
    },
    us_child_care: {
      title: '자녀 및 부양가족 돌봄비',
      allowed: '일하기 위해 이용한 주간 돌봄, 아이돌보미 또는 당일 캠프 비용',
      not_allowed: '숙박 캠프 및 학비\n돌봄 FSA에서 지급한 금액',
    },
    us_college: {
      title: '대학 교육비(첫 4년)',
      allowed: '전일제의 절반 이상을 이수하는 학생의 수업료, 수수료 및 교재비',
      not_allowed: '숙식비와 교통비\n세액을 넘는 환급분(24세 미만 대부분의 학생)',
    },
    us_learning: {
      title: '기타 교육 과정',
      allowed: '대학 5년 차 이후, 대학원 또는 직무교육 수업료',
      not_allowed: '대학 교육비 세액공제를 청구한 학생',
    },
    us_saver: {
      title: '저축자 세액공제',
      allowed: '소득이 적은 경우 본인이 IRA 또는 401(k)에 납입한 금액',
      not_allowed: '전일제 학생 및 부양가족',
    },
    au_standard: {
      title: '표준공제',
      allowed: '급여를 받는 모든 사람에게 청구한 근로 경비를 빼고 적용',
    },
    au_low_income: {
      title: '저소득자 세액공제',
      allowed: 'ATO가 계산하는 저소득자 공제액',
    },
    au_worker: {
      title: '호주 근로자 세액공제',
      allowed: '급여나 사업소득에 대해 세금을 내는 사람',
    },
    au_senior: {
      title: '고령자 및 연금 수급자 세액공제',
      allowed: 'Age Pension 수급 연령에 도달하고 소득이 적은 경우',
    },
    au_small_business: {
      title: '소규모 사업자 세액공제',
      allowed: '사업 순이익에 부과된 세금의 일부',
    },
    au_zone: {
      title: '지역 세액공제',
      allowed: '평소 거주지가 오지에 있는 경우\n부양가족이 있으면 ATO가 추가 공제',
    },
    au_home: {
      title: '재택근무',
      allowed:
        'ATO 시간당 정액에 전기료, 인터넷·전화 요금 및 문구비 포함\n근무시간 기록과 비용 항목별 청구서 1장',
      not_allowed: '임대료 및 주택담보대출 이자\n전화·인터넷 요금 중복 청구',
    },
    au_car: {
      title: '업무용 차량',
      allowed:
        '고객 방문 또는 두 근무지 사이의 이동 거리로 차량당 최대 5,000km\n운행일지가 있으면 실제 차량 비용에 따라 초과분도 인정',
      not_allowed: '집과 직장 간 이동\n고용주가 제공한 차량',
    },
    au_travel: {
      title: '출장비',
      allowed: '업무상 항공료, 택시비 및 통행료\n숙박 출장 시 숙박비 및 식비',
      not_allowed: '출퇴근\n고용주에게 돌려받은 비용',
    },
    au_clothing: {
      title: '작업복 및 세탁비',
      allowed: '로고가 있는 제복, 안전화 및 보호복\n해당 의류 세탁비',
      not_allowed: '정장 및 무늬 없는 검은색 바지',
    },
    au_study: {
      title: '직무교육',
      allowed: '현재 업무에 필요한 수강료와 교재비',
      not_allowed: 'HECS-HELP 금액 및 대출 상환액\n다른 직종으로 옮기기 위한 교육',
    },
    au_tools: {
      title: '도구·전화 및 기타 경비',
      allowed: '도구와 장비의 업무 사용분\n고가 물품은 매년 일부씩 공제',
      not_allowed: '고용주가 낸 비용\n보육비 및 벌금',
    },
    au_union: {
      title: '노조비 및 전문 단체 회비',
      allowed: '노동조합비와 전문 단체 회비\n표준공제와 별도로 추가 인정',
      not_allowed: '친목회비',
    },
    au_tax_agent: {
      title: '세무 대리 비용',
      allowed: '등록 세무 대리인 수수료\n세금 신고 프로그램',
      not_allowed: '과태료 및 ATO 부과 이자',
    },
    au_super: {
      title: '개인 퇴직연금',
      allowed:
        '본인 은행 계좌에서 본인 퇴직연금 기금에 납입한 금액\n기금이 공제 신청 의향서 접수를 확인한 경우\n소득과 퇴직연금 납입액 합계가 $250,000를 넘는 부분에는 별도로 15%가 부과됨',
      not_allowed:
        '급여 전환 납입금 및 고용주 부담분\n67세부터는 30일 내 40시간 근무하지 않으면 제외, 75세부터는 전면 제외',
    },
    au_income_protection: {
      title: '소득보장보험',
      allowed: '일할 수 없을 때 급여 손실을 보장하는 보험',
      not_allowed: '생명보험 또는 중대질병보험\n퇴직연금에서 낸 보험료',
    },
    au_investment_costs: {
      title: '투자 경비',
      allowed: '주식 매입용 대출 이자\n계좌 관리 수수료',
      not_allowed: '최초 투자계획 수립 수수료',
    },
    au_donations: {
      title: '기부금',
      allowed: 'DGR 자격이 있는 자선단체\n직장을 통한 기부',
      not_allowed: '경품 추첨권 및 크라우드펀딩\n가족에게 준 돈',
    },
    au_political: {
      title: '정치 기부금',
      allowed: '등록 정당에 낸 기부금과 회비, $1,500까지\n무소속 정치인에게 낸 기부금, $1,500까지',
      not_allowed: '사업체 명의 기부금',
    },
    au_spouse_super: {
      title: '배우자 퇴직연금',
      allowed: '본인의 세후 소득으로 배우자 퇴직연금 기금에 납입한 금액',
      not_allowed: '이미 납입한 금액을 나누는 경우',
    },
    au_benefits: {
      title: '정부 지원금',
      allowed: '기타 소득에도 포함한 JobSeeker, Youth Allowance 또는 Austudy',
      not_allowed: 'Age Pension 및 가족 지원금',
    },
    au_private_health: {
      title: '민간 건강보험',
      allowed: '환급액을 미리 차감하지 않고 낸 입원 또는 추가 보장 보험료',
      not_allowed: '보험사가 이미 할인한 보험료\n평생건강보험 할증료 및 의료비',
    },
    au_franking: {
      title: '배당세액공제',
      allowed: '배당금 명세서에 기재되고 기타 소득에도 포함한 세액공제액',
      not_allowed: '45일 미만 보유한 주식(연간 세액공제액이 $5,000 이상인 경우)',
    },
    ca_basic: {
      title: '기본 인적공제액',
      allowed: '누구나 적용되며 고소득자는 공제액 감소',
    },
    ca_employment: {
      title: '캐나다 근로자 공제액',
      allowed: '직장이 있는 모든 사람',
    },
    ca_contributions: {
      title: 'CPP 및 EI',
      allowed: 'T4에 기재된 본인 납입금 중 기본분',
    },
    ca_cpp: {
      title: 'CPP 추가 납입분',
      allowed: '본인의 CPP 납입금 중 추가분',
    },
    ca_spouse: {
      title: '배우자 공제액',
      allowed: '소득이 적거나 없는 배우자',
    },
    ca_eligible: {
      title: '적격 부양가족',
      allowed: '배우자가 없을 때 함께 사는 자녀 1명',
    },
    ca_age: {
      title: '고령자 공제액',
      allowed: '65세 이상이며 소득이 높을수록 공제액 감소',
    },
    ca_pension: {
      title: '연금 공제액',
      allowed: '사적연금 또는 RRIF 지급금',
    },
    ca_disability: {
      title: '장애인 공제액',
      allowed: 'T2201 승인을 받은 사람 및 자녀가 넘겨준 공제액',
    },
    ca_manitoba: {
      title: '매니토바주 가족 급여',
      allowed: '본인, 파트너, 자녀(소득이 늘수록 줄어듦)',
    },
    ca_saskatchewan: {
      title: '서스캐처원주 가족 공제액',
      allowed: '18세 미만 자녀 1명당 적용\n본인은 65세부터 적용',
    },
    ca_home_buyers: {
      title: '주택 구입자 공제액',
      allowed: '첫 집을 산 해\n주택 한 채에 금액 하나이며, 공동 구매자 모두가 나눠 씁니다',
    },
    ca_workers_benefit: {
      title: '근로자 지원금',
      allowed: '급여나 사업 이익이 적은 19세 이상 근로자 또는 사업자\n낼 세금이 없어도 지급',
    },
    ca_rrsp: {
      title: 'RRSP',
      allowed: '본인 또는 배우자용 RRSP\n다음 해 첫 60일간 납입한 금액도 인정',
      not_allowed: 'TFSA 입금액\nHome Buyers’ Plan 상환액',
    },
    ca_fhsa: {
      title: '첫 주택 저축계좌',
      allowed: '12월 31일까지 본인 FHSA에 납입한 금액',
      not_allowed: 'RRSP에서 이전한 금액',
    },
    ca_child_care: {
      title: '보육비',
      allowed:
        '일하기 위해 이용한 어린이집, 아이돌보미 또는 당일 캠프 비용\n부부 중 소득이 더 적은 쪽이 청구',
      not_allowed: '학비와 스포츠 강습\n돌보는 사람이 18세 미만 친족인 경우\n17세 자녀의 돌봄',
    },
    ca_union: {
      title: '노조비 및 전문 단체 회비',
      allowed: 'T4의 44번 칸 또는 영수증에 기재된 연회비',
      not_allowed: '가입비 및 면허 비용',
    },
    ca_home_office: {
      title: '재택근무 공간',
      allowed: '임대료, 전기료, 난방비, 인터넷 요금 중 업무 사용분\n고용주가 T2200에 서명한 경우',
      not_allowed: '주택담보대출 이자\n가구',
    },
    ca_moving: {
      title: '취업·학업을 위한 이사',
      allowed: '새 직장이나 전일제 교육기관까지 거리가 40km 이상 가까워진 새집',
      not_allowed: '고용주에게 돌려받은 금액',
    },
    ca_investment_costs: {
      title: '투자 경비',
      allowed: '소득을 얻기 위해 빌린 돈의 이자\n과세 계좌 수수료',
      not_allowed:
        'RRSP, FHSA 또는 TFSA 수수료\n매매 수수료\n양도차익만 얻을 수 있는 투자를 위한 대출',
    },
    ca_medical: {
      title: '의료비',
      allowed:
        '치과 치료비, 처방약값, 안경 구입비 및 민간 건강보험료\n해당 연도에 끝나는 연속 12개월 중 선택',
      not_allowed: '헬스장 및 비타민\n보험으로 돌려받은 금액',
    },
    ca_training: {
      title: '캐나다 직업훈련 세액공제',
      allowed: '세액결정통지서 한도 내에서 수강료의 절반\n수강료는 “수업료” 항목에도 입력하세요',
      not_allowed: '26세 미만 또는 65세 초과',
    },
    ca_tuition: {
      title: '수업료',
      allowed: 'T2202 또는 해외 발급 증명서에 기재된 수업료',
      not_allowed: '교재비 및 주거비\n고용주 부담분',
    },
    ca_student_loan: {
      title: '학자금 대출 이자',
      allowed: '정부 학자금 대출 이자',
      not_allowed: '은행 대출 및 한도대출\n대출 원금 상환액',
    },
    ca_accessibility: {
      title: '주택 접근성 개선',
      allowed: '경사로, 안전 손잡이 및 문턱 없는 샤워실',
      not_allowed: '수리비 및 가전제품\n의료비로도 청구한 비용',
    },
    ca_dividends: {
      title: '배당세액공제',
      allowed:
        'T5에 기재된 연방 세액공제액(12번 및 26번 칸)\n주 세액공제도 있지만 여기서는 계산하지 않음',
      not_allowed: '해외 배당금',
    },
    ca_educator: {
      title: '학용품',
      allowed:
        '교사나 유아교육 종사자가 직접 구입한 수업용품\n학교에서 제공하지 않은 컴퓨터나 프린터',
      not_allowed: '가구\n학교에서 돌려받은 금액',
    },
    ca_support_worker: {
      title: '돌봄 근로자 세액공제',
      allowed: '고용주가 일상생활 지원 업무의 대가로 확인한 급여',
      not_allowed: '다른 업무의 급여',
    },
    ca_donations: {
      title: '기부금',
      allowed: '공식 영수증이 있는 등록 자선단체 기부금',
      not_allowed: '개인에게 준 돈\n경품 추첨권',
    },
    ca_political: {
      title: '정치 기부금',
      allowed: '공식 영수증이 있는 연방 정당 및 후보자 기부금',
      not_allowed: '별도 세액공제가 적용되는 주 정당',
    },
    de_work_lump: {
      title: '근로자 정액공제',
      allowed: '급여를 받는 모든 사람에게 청구한 근로 경비를 빼고 적용',
    },
    de_special_lump: {
      title: '특별경비 정액공제',
      allowed: '기부금, 보육비 등의 지출이 없는 모든 사람',
    },
    de_single_parent: {
      title: '한부모 공제',
      allowed: '함께 사는 다른 성인이 없는 경우\n둘째부터 자녀 1명당 추가 공제',
    },
    de_disability: {
      title: '장애인 정액공제',
      allowed: '실제 돌봄 비용 대신 통지서의 장애 정도에 따라 적용',
    },
    de_carer: {
      title: '돌봄 제공자 정액공제',
      allowed: '집에서 무보수로 돌보는 경우 요양등급별로 적용',
    },
    de_students: {
      title: '직업교육을 받는 자녀',
      allowed: '집을 떠나 살며 직업교육을 받는 성년 자녀',
    },
    de_children: {
      title: '자녀 공제',
      allowed: '절세액이 아동수당보다 크면 공제를 적용하고 아동수당은 상계',
    },
    de_commute: {
      title: '통근비',
      allowed:
        '사무실 출근일마다 편도 거리 1km 단위로 계산(1km 미만 버림)\n자가용은 한도 없음, 기차·버스·자전거는 최대 €4,500 또는 승차권 비용이 더 크면 실제 요금',
      not_allowed: '퇴근 거리\n재택근무일',
    },
    de_home_office: {
      title: '재택근무',
      allowed: '주로 집에서 일한 날을 기록한 목록',
      not_allowed: '사무실에도 출근한 날(사무실에 본인 자리가 없는 경우 제외)',
    },
    de_work_costs: {
      title: '업무 장비 및 교육비',
      allowed: '노트북, 교육 과정, 입사 지원 및 출장 비용',
      not_allowed: '일상복\n고용주에게 돌려받은 금액',
    },
    de_second_home: {
      title: '근무지의 두 번째 거주지',
      allowed: '월 €1,000까지의 월세와 관리비\n주 1회 귀가 교통비',
      not_allowed: '부모님과 함께 사는 주 거주지에서 비용을 분담하지 않는 경우',
    },
    de_union: {
      title: '노동조합비',
      allowed: '정액공제 외에 추가로 인정되는 노동조합 회비',
      not_allowed: '전문 단체 회비(근로 경비에 포함)',
    },
    de_pension: {
      title: '공적연금 보험료',
      allowed: '증명서 23번 항목의 본인 부담분',
      not_allowed: '고용주 부담분',
    },
    de_basisrente: {
      title: 'Basisrente(Rürup)',
      allowed: '인증받은 기초연금에 낸 본인 납입금',
      not_allowed: '일반 개인연금',
    },
    de_health: {
      title: '건강보험',
      allowed: '25번 항목의 법정 건강보험\n민간 건강보험 기본 보장분에서 고용주 부담분을 뺀 금액',
      not_allowed: '1인실 등 추가 보장분',
    },
    de_care: {
      title: '요양보험',
      allowed: '증명서 26번 항목의 본인 부담분',
      not_allowed: '고용주 부담분',
    },
    de_insurance: {
      title: '기타 보험',
      allowed: '실업보험(27번 항목)\n배상책임보험, 상해보험, 장애보험 및 정기 생명보험',
      not_allowed: '가재보험, 법률비용보험 및 자기차량손해보험',
    },
    de_church_tax: {
      title: '납부한 교회세',
      allowed: '한 해 동안 납부한 금액에서 환급액을 뺀 금액',
      not_allowed: '단일세율로 과세되는 투자소득에 대한 교회세',
    },
    de_childcare: {
      title: '보육비',
      allowed: '계좌이체로 낸 어린이집, 아이돌보미 또는 방과 후 돌봄 비용',
      not_allowed: '식비, 수업료 및 체육 활동비\n현금 지급분',
    },
    de_school: {
      title: '학비',
      allowed: 'EU 또는 EEA 내 인가 사립학교',
      not_allowed: '기숙사비 및 식비\n대학교',
    },
    de_first_training: {
      title: '첫 학위 또는 직업교육',
      allowed: '첫 교육 과정의 수업료, 교재비 및 교통비',
      not_allowed: '이후 교육비(근로 경비에 포함)',
    },
    de_medical: {
      title: '의료비',
      allowed:
        '치과 치료비, 처방약값, 안경 구입비 및 요양시설 비용\n장애 정도 80(또는 G 표시가 있는 70)이면 교통비 정액 €900, aG, H, Bl 또는 TBl이면 €4,500',
      not_allowed: '보험으로 보전받은 금액\n식이요법용 식품 및 이혼 비용',
    },
    de_support: {
      title: '친족 부양비',
      allowed: '형편이 어려운 부모님이나 성년 자녀에게 은행으로 송금한 금액',
      not_allowed: '아동수당을 받는 자녀\n부양받는 사람의 소득 중 €624 초과분',
    },
    de_household: {
      title: '가사 지원',
      allowed: '계좌이체로 지급한 청소, 정원 관리 또는 돌봄 비용',
      not_allowed: '자재비\n현금 지급분\n미니잡 도우미의 경우 연 €2,550 초과분',
    },
    de_craftsmen: {
      title: '주택 수리 기술자 비용',
      allowed: '거주 주택 공사의 인건비와 출장비',
      not_allowed: '자재비 및 신축비\n공적 보조금을 받은 공사',
    },
    de_energy: {
      title: '에너지 효율 개선',
      allowed:
        '단열, 창문, 난방에 든 전체 비용: 3년 동안 매년 다시 입력하며, 3년째는 7분의 6, 최대 €171,428\n10년이 넘은 본인 주택',
      not_allowed: '임대 중인 주택\n공적 보조금을 받은 공사',
    },
    de_energy_2027: {
      title: '에너지 효율 개선',
      allowed:
        '단열, 창문, 난방에 든 전체 비용: 3년 동안 매년 다시 입력합니다\n10년이 넘은 본인 주택',
      not_allowed: '임대 중인 주택\n공적 보조금을 받은 공사',
    },
    de_donations: {
      title: '기부금',
      allowed: '자선단체, 교회 및 재단',
      not_allowed: '스포츠클럽 회비\n복권',
    },
    de_party: {
      title: '정당 기부금',
      allowed: '정당에 낸 기부금과 당비',
      not_allowed: '국가 보조금 지급에서 배제된 정당',
    },
    fr_ten: {
      title: '근로 경비 10% 공제',
      allowed: '급여를 받는 사람마다 개별 적용',
    },
    fr_pension_ten: {
      title: '연금 10% 공제',
      allowed: '받은 연금과 부양료',
    },
    fr_elder: {
      title: '65세 초과 또는 장애인',
      allowed: '소득이 많지 않은 경우 각자 적용',
    },
    fr_family: {
      title: '가족계수',
      allowed:
        '첫째와 둘째는 각각 0.5단위, 셋째부터는 각각 1단위\n장애가 있거나 혼자 자녀를 키우면 추가 적용',
    },
    fr_rebate: {
      title: '소액 납세자 세액 감면',
      allowed: '세액이 적은 모든 사람(décote)',
    },
    fr_real_costs: {
      title: '실제 근로 경비',
      allowed: '공식 기준에 따른 통근비\n외부 식비, 작업복 및 교육비',
      not_allowed: '사유 없이 편도 40km를 초과한 거리\n고용주에게 돌려받은 금액',
    },
    fr_home_help: {
      title: '가사 지원',
      allowed: '집에서의 청소, 과외, 보육',
      not_allowed:
        '현금 지급분\n청구서에서 이미 차감한 세액공제액\n정원 관리 €5,000, IT 지원 €3,000, 간단한 수리 €500 초과분',
    },
    fr_childcare: {
      title: '집 밖에서 받는 보육 서비스',
      allowed: '어린이집, 등록 아이돌보미 또는 방과 후 돌봄',
      not_allowed: '식비\n1월 1일 기준 6세 이상 자녀',
    },
    fr_plan: {
      title: '퇴직연금(PER)',
      allowed: '본인의 임의 납입금',
      not_allowed: '70세부터 낸 금액\n공제받지 않기로 선택한 납입금',
    },
    fr_maintenance: {
      title: '부양료',
      allowed:
        '다른 부모와 사는 자녀\n형편이 어려운 부모님 또는 판결에 따라 부양료를 받는 전 배우자',
      not_allowed: '공동 양육\n면접교섭 비용',
    },
    fr_adult_child: {
      title: '성년 자녀 부양비',
      allowed: '형편이 어려운 자녀의 임대료와 식비 및 자녀에게 송금한 금액',
      not_allowed: '본인 신고서에 포함한 자녀',
    },
    fr_union: {
      title: '노동조합비',
      allowed: '근로자 및 연금 수급자 조합, 조합원 본인의 급여나 연금의 1%까지',
      not_allowed: '이미 실제 근무 경비로 계산한 조합비',
    },
    fr_sme: {
      title: '소규모 기업 주식',
      allowed: '현금으로 매입한 비상장기업 신주',
      not_allowed: '상장주식\n5년 이내에 다시 매도한 주식',
    },
    fr_gifts_aid: {
      title: '구호단체 기부금',
      allowed: '취약계층에 무료 식사, 돌봄 또는 주거 제공\n가정폭력 피해자 지원',
      not_allowed: '대가를 받은 기부',
    },
    fr_gifts: {
      title: '기타 기부금',
      allowed: '연구, 예술, 스포츠, 종교 및 기타 자선단체',
      not_allowed: '물품 구입비 및 경품 추첨권',
    },
    fr_party: {
      title: '정당',
      allowed: '카드나 계좌이체로 낸 당비와 기부금',
      not_allowed: '현금 지급분',
    },
    fr_care_home: {
      title: '요양시설',
      allowed: '신고서에 포함된 사람의 숙박비 및 돌봄 비용',
      not_allowed: '의료비\n부모님 비용(부양료에 포함)',
    },
    nl_general: {
      title: '일반 세액공제',
      allowed: '누구나 적용되며 소득이 높을수록 공제액 감소',
    },
    nl_labour: {
      title: '근로 세액공제',
      allowed: '급여 또는 사업 이익이 있는 사람',
    },
    nl_parent: {
      title: '일하는 부모 세액공제',
      allowed: '함께 사는 12세 미만 자녀가 있는 경우\n두 사람 중 소득이 더 적은 쪽만 적용',
    },
    nl_elderly: {
      title: '고령자 세액공제',
      allowed: '국가연금 수급 연령부터 적용되며 고소득자는 공제액 감소',
    },
    nl_elderly_single: {
      title: '독거 고령자 세액공제',
      allowed: '독신자용 국가연금을 받는 사람',
    },
    nl_self_employed: {
      title: '자영업자 공제',
      allowed: '사업에 1,225시간 이상 종사한 경우\n신규 사업자는 추가 공제',
    },
    nl_small_business: {
      title: '소규모 사업자 비과세',
      allowed: '모든 사업 이익의 일부',
    },
    nl_mortgage: {
      title: '주택담보대출 이자',
      allowed:
        '거주 주택의 대출 이자, 최장 30년\n2013년 이후 대출은 매달 상환하는 경우만\n대출 관련 공증료, 감정평가비 및 상담료',
      not_allowed: '대출 원금 상환액\n부동산 중개 수수료와 리모델링 비용',
    },
    nl_commute: {
      title: '대중교통 통근비',
      allowed: '거리와 출근일 수에 따른 교통비 기준표 금액에서 고용주 지급액을 뺀 금액',
      not_allowed: '자동차 또는 자전거\n편도 10km 미만',
    },
    nl_annuity: {
      title: '개인연금(lijfrente)',
      allowed: '남은 납입 한도 내에서 연금 계좌나 연금보험에 낸 금액',
      not_allowed: '고용주를 통한 연금 납입금\n일반 저축',
    },
    nl_disability: {
      title: '장애보험',
      allowed: '정기적으로 소득을 지급하는 민간보험',
      not_allowed: '일시금을 지급하는 보험\n고용주를 통해 낸 보험료',
    },
    nl_medical: {
      title: '일반 진료 및 치과 치료',
      allowed: '건강보험으로 보장되지 않는 치료',
      not_allowed: '건강보험료 및 자기부담금(eigen risico)\n돌려받을 수 있었던 금액',
    },
    nl_medicine: {
      title: '의약품·보조기기·교통비',
      allowed:
        '처방약, 보청기 및 통원 교통비\n의사 처방에 따른 식이요법의 정액\n질병으로 인한 가사 지원(청구서 필요), 소득이 약 €40,000을 넘으면 소득의 1-3%를 초과하는 금액만',
      not_allowed: '안경, 휠체어 및 전동스쿠터\n건강보험료',
    },
    nl_gifts: {
      title: '일시 기부금',
      allowed:
        'ANBI 자격이 있는 자선단체에 이체한 금액\n문화 분야 ANBI는 1.25배로 인정: 늘어난 금액으로 입력하세요(추가분은 €1,250까지)',
      not_allowed: '현금 및 복권',
    },
    nl_gifts_periodic: {
      title: '약정 기부금',
      allowed:
        'ANBI 또는 회원 25명 이상의 클럽에 서면 약정으로 최소 5년 동안 매년 같은 금액을 낸 기부',
      not_allowed: '서명 전에 낸 기부금',
    },
    nl_alimony: {
      title: '전 배우자 부양료',
      allowed: '전 배우자에게 지급한 금액',
      not_allowed: '자녀 양육비\n변호사 비용',
    },
    nl_weekend_care: {
      title: '장애인 친족의 가정 돌봄',
      allowed:
        '시설에 있는 21세 이상의 자녀, 형제자매 또는 법적으로 보호하는 사람이 집에 와서 지낸 날\n자동차로 데려오고 데려다주는 비용, 1km당 €0.25',
      not_allowed: '돌려받은 비용',
    },
    es_savings: {
      title: '이자·배당금·양도차익',
      allowed: '별도 세율표에 따라 과세',
      not_allowed: '아직 상계하지 않은 손실',
    },
    es_flat_costs: {
      title: '정액 근로 경비',
      allowed: '급여를 받는 모든 사람\n장애인은 추가 공제',
    },
    es_work_cut: {
      title: '저임금 근로자 소득공제',
      allowed: '급여가 적고 다른 소득도 많지 않은 경우',
    },
    es_joint: {
      title: '합산 신고',
      allowed: '부부 또는 자녀가 있는 한부모',
    },
    es_minimum: {
      title: '본인 및 가족 최저생계비',
      allowed:
        '본인과 함께 사는 자녀 및 부모님, 본인 포함\n65세 이상이거나 장애가 있으면 추가 적용',
    },
    es_low_wage: {
      title: '저임금 근로자 세액공제',
      allowed: '최저임금 수준의 급여',
    },
    es_maternity: {
      title: '출산·육아 세액공제',
      allowed: '3세 미만 자녀 1명당 적용\n낼 세금이 없어도 지급',
    },
    es_large_family: {
      title: '다자녀가족 세액공제',
      allowed:
        '근로 중이거나 급여성 지원금을 받는 공식 다자녀가족 자격 보유자\n부모 모두 청구하면 절반씩 적용\n낼 세금이 없어도 지급',
    },
    es_social: {
      title: '사회보장보험료',
      allowed: '증명서에 기재된 본인 납입금',
      not_allowed: '고용주 납입금',
    },
    es_union: {
      title: '노동조합비',
      allowed: '노동조합 회비',
      not_allowed: '정당에 낸 당비',
    },
    es_college: {
      title: '전문직 협회비',
      allowed: '업무상 의무적으로 내야 하는 회비',
      not_allowed: '임의 가입 단체 및 교육 과정',
    },
    es_legal: {
      title: '고용주 상대 소송 비용',
      allowed: '해고 또는 임금 청구 관련 변호사 비용',
      not_allowed: '이혼 등 개인 소송',
    },
    es_pension: {
      title: '연금',
      allowed: '연금 또는 PPA에 낸 본인 납입금',
      not_allowed: '일반 생명보험 또는 저축성보험',
    },
    es_company_plan: {
      title: '기업연금',
      allowed: '기업연금에 낸 본인 매칭 납입금과 급여에 포함된 고용주 부담금',
      not_allowed: '매칭 금액 초과분',
    },
    es_maintenance: {
      title: '전 배우자 부양료',
      allowed: '법원이 정한 지급액',
      not_allowed: '자녀 양육비\n자발적으로 지급한 금액',
    },
    es_rent: {
      title: '임대료',
      allowed: '계약을 맺고 거주하는 주택\n계좌이체 내역으로 증빙',
      not_allowed: '두 번째 주택이나 별장\n가족이 50km 이내에 주택을 소유한 경우',
    },
    es_insulation: {
      title: '단열 공사',
      allowed: '냉난방 수요를 줄이는 공사\n공사 전후 에너지 인증서',
      not_allowed: '현금 지급분\n화석연료 보일러',
    },
    es_energy: {
      title: '에너지 효율 개선',
      allowed: '에너지 사용량을 30% 줄이거나 A 또는 B 등급을 달성한 공사',
      not_allowed: '현금 지급분\n단열 공사로도 청구한 공사',
    },
    es_building: {
      title: '건물 개보수',
      allowed: '건물 전체 에너지 효율 개선 공사비 중 본인 부담분',
      not_allowed: '현금 지급분\n본인 세대만 진행한 공사',
    },
    es_solar: {
      title: '태양광 패널',
      allowed: '본인 주택의 패널 및 함께 설치한 배터리',
      not_allowed: '에너지 효율 개선 공사로도 청구한 설비',
    },
    es_solar_building: {
      title: '공용 태양광 패널',
      allowed: '건물이 입주 세대를 위해 설치한 패널 비용 중 본인 부담분',
      not_allowed: '에너지 효율 개선 공사로도 청구한 설비',
    },
    es_electric_car: {
      title: '전기차',
      allowed:
        '개인용으로 구입한 신차 중 전기차 또는 플러그인 차량, 2026년 말까지 구입했거나 대금의 4분의 1을 낸 경우',
      not_allowed: '중고차 및 회사 차량',
    },
    es_charger: {
      title: '충전기',
      allowed: '설치업체 인보이스가 있는 가정용 충전기',
      not_allowed: '사업용 충전기',
    },
    es_startup: {
      title: '창업기업 주식',
      allowed: '설립 초기 비상장기업의 신주',
      not_allowed: '상장주식\n가족 지분율이 40%를 초과하는 경우',
    },
    es_old_mortgage: {
      title: '2013년 전에 구입한 주택',
      allowed: '원금 상환액, 이자 및 연계 보험료',
      not_allowed: '2013년부터 구입한 주택\n2013년 전에 공제를 청구한 적이 없는 경우',
    },
    es_donations: {
      title: '기부금',
      allowed: '자선단체, 재단 및 대학교',
      not_allowed: '개인을 위한 기부금이나 크라우드펀딩',
    },
    es_party: {
      title: '정당 가입',
      allowed: '정당에 낸 당비',
      not_allowed: '노동조합비',
    },
    es_regional: {
      title: '지역별 세액공제',
      allowed: '청년 임대료, 어린이집, 교과서, 출산 등 거주 지역에서 요건을 충족하는 세액공제',
      not_allowed: '다른 지역의 세액공제',
    },
    es_nursery: {
      title: '어린이집',
      allowed: '인가 시설의 입소비, 보육료 및 식비',
      not_allowed: '바우처나 지원금으로 낸 금액\n한 달 중 일부 기간만 다닌 달',
    },
    it_work: {
      title: '근로·연금 세액공제',
      allowed: '급여, 연금 또는 사업소득이 있는 모든 사람에게 적용되며 소득이 높을수록 공제액 감소',
    },
    it_wedge: {
      title: '근로자 추가 세액공제',
      allowed: '중간 소득층 근로자',
    },
    it_spouse: {
      title: '배우자',
      allowed: '소득이 적은 배우자 또는 법적 동반자',
    },
    it_children: {
      title: '21-29세 자녀',
      allowed: '소득이 적은 자녀\n더 어린 자녀는 INPS가 대신 가족수당 지급',
    },
    it_parents: {
      title: '동거 부모님',
      allowed: '함께 사는 소득이 적은 부모님과 조부모님',
    },
    it_tenant: {
      title: '임차인 세액공제',
      allowed: '주 거주지의 등록된 임대차계약\n낼 세금이 없어도 지급',
    },
    it_medical: {
      title: '의료비',
      allowed: '영수증에 납세자 번호가 기재된 진료비, 검사비, 치과 치료비 및 약값\n부양가족도 포함',
      not_allowed: '요양시설 식비\n직장 의료기금에서 돌려받은 금액',
    },
    it_mortgage: {
      title: '주택담보대출 이자',
      allowed:
        '주된 주택의 이자와 대출 공증료, 공동 대출이면 본인 몫\n구입 후 1년 안에 입주한 주택',
      not_allowed: '두 번째 주택\n매매계약 공증료',
    },
    it_renovation: {
      title: '주 거주지 개보수',
      allowed:
        '공사비 전액: 10년 동안 매년 다시 입력합니다\n특별 이체(bonifico parlante)로 낸 금액',
      not_allowed: '본인 아파트의 일상적인 유지관리\n현금 및 카드 결제분',
    },
    it_renovation_other: {
      title: '기타 주택 개보수',
      allowed: '공사비 전액: 10년 동안 매년 다시 입력합니다',
      not_allowed: '본인 아파트의 일상적인 유지관리\n현금 및 카드 결제분',
    },
    it_furniture: {
      title: '가구 및 가전제품',
      allowed: '리모델링하는 주택을 위해 산 것: 10년 동안 매년 전체 비용을 다시 입력합니다',
      not_allowed: '개보수하지 않은 경우\n현금 지급분\n2027년부터 구입한 대형 가전',
    },
    it_furniture_old: {
      title: '2023년까지 산 가구',
      allowed:
        '개보수한 주택을 위해 산 것: 10년 동안 매년 전체 비용을 다시 입력합니다\n한도는 2023년 €8,000, 2022년 €10,000, 2021년 €16,000, 그 이전은 €10,000',
      not_allowed: '개보수하지 않은 경우\n현금 지급분',
    },
    it_school: {
      title: '학교 교육비',
      allowed: '유치원부터 고등학교까지의 학비, 급식비, 현장학습비 및 통학버스비',
      not_allowed: '어린이집\n도서 및 문구류',
    },
    it_creche: {
      title: '어린이집',
      allowed: '3세 미만 자녀의 보육료',
      not_allowed: 'INPS에서 어린이집 지원금을 받은 해',
    },
    it_sport: {
      title: '자녀 체육 활동',
      allowed: '5-18세 자녀의 스포츠클럽, 체육관 또는 수영장 이용료',
      not_allowed: '의류 및 장비\n성인 체육 활동',
    },
    it_university: {
      title: '대학교',
      allowed: '국립대학 등록금\n사립대학은 전공별 연간 한도까지 인정',
      not_allowed: '임대료 및 도서 구입비',
    },
    it_student_rent: {
      title: '대학생 임대료',
      allowed: '100km 넘게 떨어진 다른 주의 대학에 다니는 학생의 임대차계약',
      not_allowed: '보증금, 관리비 및 중개 수수료',
    },
    it_transport: {
      title: '교통 정기권',
      allowed: '월간 및 연간 정기권(가족 포함)',
      not_allowed: '일회용 승차권',
    },
    it_insurance: {
      title: '생명보험 및 상해보험',
      allowed: '사망 또는 영구장애 보장분',
      not_allowed: '자동차보험\n저축성보험',
    },
    it_vet: {
      title: '동물병원비',
      allowed: '반려동물 진료비, 수술비 및 약값',
      not_allowed: '반려동물 사료',
    },
    it_carer: {
      title: '돌봄 인력',
      allowed: '의사 진단서로 혼자 생활하기 어렵다고 확인된 사람을 돌보는 인력의 급여',
      not_allowed: '보육 및 청소',
    },
    it_donations: {
      title: '기부금',
      allowed: '카드나 계좌이체로 등록 자선단체(ETS)에 낸 기부금',
      not_allowed: '현금 지급분\n같은 기부금을 소득에서 공제한 경우',
    },
    it_volunteers: {
      title: '자원봉사단체',
      allowed: '카드나 계좌이체로 등록 자원봉사단체에 낸 기부금',
      not_allowed: '현금 지급분',
    },
    it_aid: {
      title: '재난 및 인도적 지원',
      allowed: '인정 단체 및 정부 모금 활동',
      not_allowed: '현금 지급분',
    },
    it_party: {
      title: '정당',
      allowed: '카드나 계좌이체로 등록 정당에 낸 금액',
      not_allowed: '현금 지급분\n노동조합 회비',
    },
    it_pension_fund: {
      title: '연금기금',
      allowed: '본인과 고용주가 연금기금에 납입한 금액',
      not_allowed: '고용주가 급여에서 이미 공제한 금액',
    },
    it_contributions: {
      title: '사회보험료',
      allowed: '자영업자 INPS 보험료, 임의 납입금 및 대학 재학 기간 추납액',
      not_allowed: '급여에서 이미 공제된 INPS 보험료',
    },
    it_domestic: {
      title: '가사 도우미',
      allowed: '청소부, 보모, 간병인에 대해 고용주가 낸 INPS 몫',
      not_allowed: '그들의 급여',
    },
    it_church: {
      title: '교회',
      allowed: '인정된 교회의 성직자 기금에 낸 기부',
      not_allowed: '현금으로 낸 헌금',
    },
    pt_specific: {
      title: '특정 공제',
      allowed: '급여나 연금이 있는 모든 사람, 또는 본인 부담 보험료가 더 클 때는 그 금액',
    },
    pt_subsistence: {
      title: '최저생계비',
      allowed: '최저임금 수준의 소득',
    },
    pt_jovem: {
      title: 'IRS Jovem',
      allowed: '근로소득의 일부, 해당 연차에 따라',
    },
    pt_children: {
      title: '자녀',
      allowed: '25세까지 자녀 1명당, 어린 자녀는 더 많이',
    },
    pt_parents: {
      title: '함께 사는 부모',
      allowed: '최저 연금을 받으며 함께 사는 부모와 조부모',
    },
    pt_disability: {
      title: '장애',
      allowed: '본인 또는 가족, 장애 정도 60% 이상',
    },
    pt_general: {
      title: '일상 지출',
      allowed: '청구서에 본인 NIF가 있는 슈퍼마켓, 전기, 수도, 통신, 연료, 의류 지출',
      not_allowed: 'NIF가 없는 청구서\n사업용 구매',
    },
    pt_health: {
      title: '의료비',
      allowed: '병원, 치과, 약국, 건강보험',
      not_allowed: '보험사가 돌려준 금액\n처방전 없이 구입한 부가세 23% 품목',
    },
    pt_education: {
      title: '교육비',
      allowed: '어린이집, 학교, 대학 수업료, 교과서, 학교 급식',
      not_allowed: '문구류와 컴퓨터',
    },
    pt_student_rent: {
      title: '학생 월세',
      allowed: '25세까지 학생, 집에서 50km 넘게 떨어진 곳, 학생용 임대차 계약',
      not_allowed: '본인 집에 대해 함께 청구하는 월세',
    },
    pt_rent: {
      title: '월세',
      allowed: '거주하는 집의 등록된 임대차 계약',
      not_allowed:
        '두 번째 주택\n보조금으로 충당한 부분\n주택담보대출 이자도 내는 경우: 둘 중 큰 쪽만 인정됩니다',
    },
    pt_loan: {
      title: '주택담보대출 이자',
      allowed: '2011년 말까지 체결한 주택 대출',
      not_allowed: '대출 원금 상환액\n그 이후 체결한 대출',
    },
    pt_invoice_vat: {
      title: '청구서 부가세',
      allowed:
        '음식점, 정비소, 미용실, 헬스장, 동물병원, 교통 정기권에 대해 e-Fatura에 표시된 금액',
      not_allowed: '가격 자체\nNIF가 없는 청구서',
    },
    pt_ppr: {
      title: '노후 저축(PPR)',
      allowed: 'PPR에 직접 낸 납입금',
      not_allowed: '은퇴 후 납입금',
    },
    pt_care_home: {
      title: '요양원',
      allowed: '소득이 적은 본인 또는 가족을 위한 요양원, 주간보호센터, 방문 돌봄',
      not_allowed: '치료비: 의료비에 해당',
    },
    pt_alimony: {
      title: '자녀 및 배우자 부양비',
      allowed: '법원 또는 승인된 합의로 정한 지급액',
      not_allowed: '함께 청구하는 자녀',
    },
    pt_domestic: {
      title: '가사 근로자',
      allowed: '사회보장에 신고한 급여',
      not_allowed: '신고하지 않은 급여',
    },
    pt_donations: {
      title: '기부금',
      allowed: '사회·문화 단체에 낸 기부금',
      not_allowed: '물품\n법에 명시되지 않은 단체',
    },
    pt_disability_education: {
      title: '장애인 교육',
      allowed: '본인 또는 자녀의 학교 및 재활 비용, 장애 정도 60% 이상',
      not_allowed: '보조금으로 지급된 금액',
    },
    pt_union: {
      title: '노동조합비',
      allowed: '노동조합 조합원 회비',
      not_allowed: '전문직 협회 회비',
    },
    pt_order: {
      title: '전문직 협회',
      allowed: '직업상 필요한 회비, 정액공제를 넘을 때',
      not_allowed: '임의 단체',
    },
    pt_self_social: {
      title: '사업자 사회보장료',
      allowed: '본인 부담 보험료, 수입의 10분의 1을 넘는 부분',
      not_allowed: '급여에서 공제된 보험료',
    },
    id_free: {
      title: '비과세 금액(PTKP)',
      allowed: '본인, 배우자, 부양가족 최대 3명',
    },
    id_job: {
      title: '직무 경비',
      allowed: '정규 직업이 있는 모든 사람(biaya jabatan)',
    },
    id_pension: {
      title: 'JHT 및 JP',
      allowed: 'BPJS Ketenagakerjaan 두 보험료의 본인 부담분, BPA1 기준',
      not_allowed: 'BPJS Kesehatan\n고용주 부담분',
    },
    id_own_pension: {
      title: '직접 낸 연금',
      allowed: '급여와 연계해 인가된 연금기금(DPLK)에 낸 납입금',
      not_allowed: '생명보험\nBPA1에 이미 표시된 금액',
    },
    id_zakat: {
      title: '자카트',
      allowed:
        'BAZNAS 또는 등록된 LAZ를 통해 낸 소득·재산 자카트, 영수증 필요\n종교상 의무 금액까지만',
      not_allowed: '인팍과 세데카\n사람에게 직접 준 자카트 또는 BPA1에 이미 있는 자카트',
    },
    id_religious: {
      title: '의무적 종교 기부',
      allowed: 'DJP 목록에 있는 기독교, 가톨릭, 불교, 힌두교, 유교 단체',
      not_allowed: '자발적 기부\n목록에 없는 단체',
    },
    ph_pera: {
      title: 'PERA',
      allowed: '올해 사용하는 PERA 증명서(Form 2337)의 납입액',
      not_allowed: 'Pag-IBIG MP2\n일반 기금과 보험',
    },
    ph_bonus: {
      title: '13개월 급여 및 상여금',
      allowed: '13개월 급여, 상여금 및 기타 수당, 비과세 한도까지',
      not_allowed: '정기 급여',
    },
    ph_contributions: {
      title: 'SSS, PhilHealth 및 Pag-IBIG',
      allowed: '본인 의무 납부액, 공무원은 GSIS',
      not_allowed: 'MP2 및 기타 임의 저축\n고용주 부담분',
    },
    ph_union: {
      title: '노동조합비',
      allowed: '급여에서 공제된 회비',
      not_allowed: '전문직 단체 회비',
    },
    ph_small_benefits: {
      title: '소액 수당',
      allowed: 'BIR 한도(de minimis) 안의 쌀, 유니폼, 의료 등 유사 수당',
      not_allowed: '한도를 넘는 부분',
    },
    ph_donations: {
      title: '기부금',
      allowed: '사업체가 낸 인가된 자선단체, 교회, 학교 기부',
      not_allowed: '개인에게 준 선물\n인가받지 않은 단체',
    },
    ph_standard: {
      title: '표준 공제',
      allowed: '영수증 없이 매출의 정해진 비율',
    },
    ph_flat_free: {
      title: '비과세 매출',
      allowed: '급여 없이 8% 세율을 적용받는 모든 사람',
    },
    pl_costs: {
      title: '근로 경비',
      allowed: '일하는 모든 사람\n다른 도시에 살면 더 많이',
    },
    pl_free_pay: {
      title: '비과세 급여',
      allowed: '근로 또는 위임 계약 급여, 연 한도까지\n사업소득도 해당(26세 미만인 경우는 제외)',
    },
    pl_child_relief: {
      title: '자녀 세액공제',
      allowed: '자녀 1명당, 셋째부터 더 많이\n쓰지 못한 부분은 낸 보험료 한도까지 환급',
    },
    pl_social: {
      title: '사회보험료',
      allowed: 'PIT-11에 기재된 본인 부담분',
      not_allowed: '고용주 부담분\n건강보험료 9%',
    },
    pl_own_social: {
      title: '사업자 사회보장료',
      allowed: '본인을 위한 ZUS 납부액',
      not_allowed: '직원을 위한 보험료: 경비에 해당',
    },
    pl_own_health: {
      title: '건강보험료',
      allowed: '본인 ZUS 납부액 중 건강보험 부분',
      not_allowed: '민간 건강보험',
    },
    pl_author: {
      title: '저작권 경비',
      allowed: '창작 활동에 대해 PIT-11에 기재된 50% 경비\n비과세 급여와 한도 공통',
      not_allowed: '저작권 양도가 없는 업무',
    },
    pl_tickets: {
      title: '정기권',
      allowed: '업무용 기명 버스, 기차, 시내 정기권 중 정액 경비보다 비쌀 때',
      not_allowed: '연료와 1회권',
    },
    pl_union: {
      title: '노동조합비',
      allowed: '직접 또는 급여에서 낸 노동조합 회비',
      not_allowed: '다른 단체에 낸 회비',
    },
    pl_ikze: {
      title: 'IKZE',
      allowed: 'IKZE 연금 계좌에 직접 낸 납입금',
      not_allowed: 'IKE와 PPK',
    },
    pl_internet: {
      title: '인터넷',
      allowed: '청구서에 기재된 가정용 또는 모바일 인터넷\n2년 연속, 평생 1회',
      not_allowed: '공유기와 설치비',
    },
    pl_thermo: {
      title: '주택 에너지 공사',
      allowed:
        '본인 소유 주택의 단열, 창문, 히트펌프, 태양광 패널\n매년이 아니라 1인당 총 53,000 zł까지',
      not_allowed: '가스보일러와 에어컨\n보조금으로 지급된 금액',
    },
    pl_rehab: {
      title: '장애 관련 비용',
      allowed:
        '치료, 재활 체류, 의료기기\n자동차 이용, 안내인, 보조견, 요실금 용품: 각각 2,280 zł까지',
      not_allowed: '가전제품\n환급받은 비용',
    },
    pl_medicines: {
      title: '장애인 의약품',
      allowed: '전문의가 권장한 의약품: 매월 100 zł 초과분을 입력',
      not_allowed: '전문의 권고 없는 의약품',
    },
    pl_mortgage: {
      title: '옛 주택대출 이자',
      allowed: '2002년부터 2006년 사이에 받은 대출',
      not_allowed:
        '2007년 이후 대출\n대출 원금 상환액\n대출 중 주택이 완공된 해의 한도를 넘는 부분',
    },
    pl_donations: {
      title: '기부금',
      allowed: '자선단체와 교구에 계좌이체\n헌혈: 1리터당 130 zł, 2027년부터 260 zł',
      not_allowed: '현금 및 개인에게 준 선물',
    },
    pl_church_care: {
      title: '교회 자선 활동',
      allowed: '교회의 돌봄 사업을 위한 기부, 사용 보고서 포함',
      not_allowed: '예배를 위한 기부',
    },
    se_capital: {
      title: '이자, 배당금 및 양도차익',
      allowed: '은행 이자, 배당금, 매각 차익',
      not_allowed: 'ISK 계좌: 연간 표준소득만 인정',
    },
    se_basic: {
      title: '기본 공제',
      allowed: '소득이 있는 모든 사람\n고령자는 더 많이',
    },
    se_job: {
      title: '근로 세액공제',
      allowed: '일에서 얻은 급여 또는 이익',
    },
    se_pension_fee: {
      title: '연금 보험료 세액공제',
      allowed: '납부한 연금 보험료 전액',
    },
    se_earned: {
      title: '근로소득 세액공제',
      allowed: '연간 소액을 넘는 소득',
    },
    se_region: {
      title: '지역 감면',
      allowed: '북부 및 내륙 지자체',
    },
    se_travel: {
      title: '출퇴근',
      allowed: '정기권, 또는 하루 2시간을 절약할 때 본인 자동차',
      not_allowed: '집에 있던 날\n주차',
    },
    se_work_costs: {
      title: '기타 근로 경비',
      allowed: '직업상 필요한 도구, 보호복, 면허',
      not_allowed: '평상복, 책상, 전화기\n고용주가 제공한 것',
    },
    se_away: {
      title: '집을 떠난 근무',
      allowed: '50km 넘게 떨어진 근무지의 숙박비와 첫 달 식비\n주 1회 귀가',
      not_allowed: '가족의 방문',
    },
    se_business_trips: {
      title: '출장',
      allowed: '본인 자동차, 숙박 출장일',
      not_allowed: '고용주가 비용을 낸 출장',
    },
    se_pension: {
      title: '연금 저축',
      allowed: '본인 연금보험 또는 IPS 계좌',
      not_allowed: 'ISK 저축\n직장에서 연금을 납입해 주는 경우, 사업소득의 일정 비율을 넘는 금액',
    },
    se_support: {
      title: '전 배우자 부양비',
      allowed: '합의했거나 법원이 정한 정기 부양비',
      not_allowed: '자녀 양육비',
    },
    se_interest: {
      title: '대출 이자',
      allowed: '주택담보대출, 담보 자동차 대출, 상장 주식 담보 대출',
      not_allowed: '무담보 대출\n학자금 대출',
    },
    se_unemployment: {
      title: '실업보험 기금',
      allowed: 'a-kassa에 내는 회비',
      not_allowed: '노동조합비와 소득보험',
    },
    se_gifts: {
      title: '기부금',
      allowed: 'Skatteverket가 승인한 자선단체에 1회 200 kr 이상, 연간 2,000 kr 이상 낸 금전',
      not_allowed: '물품\n승인받지 않은 단체',
    },
    se_rut: {
      title: '가사 서비스(RUT)',
      allowed: '청소, 정원 관리, 이사, 보육 인건비',
      not_allowed: '자재와 교통비\n현금',
    },
    se_rot: {
      title: '주택 수리(ROT)',
      allowed: '본인 소유 주택의 수리와 증축 인건비',
      not_allowed: '자재\n임차한 집',
    },
    se_solar: {
      title: '태양광 패널',
      allowed: '본인 소유 주택의 패널 인건비와 자재비',
      not_allowed: '새 두꺼비집',
    },
    se_charger: {
      title: '배터리 및 충전기',
      allowed: '태양광 패널과 함께 설치한 배터리 또는 자동차 충전기의 인건비와 자재비',
      not_allowed: '태양광 패널 없는 배터리',
    },
    no_savings: {
      title: '받은 이자',
      allowed: '소득신고서에 미리 입력된 은행 예금 이자',
      not_allowed: '낸 이자',
    },
    no_dividends: {
      title: '배당금 및 주식 양도차익',
      allowed: '배당금과 차익에서 손실과 무위험수익 공제(skjermingsfradrag)를 뺀 금액',
      not_allowed: '찾지 않은 주식저축계좌의 자금',
    },
    no_allowance: {
      title: '개인 공제',
      allowed: '노르웨이에 사는 모든 사람',
    },
    no_flat: {
      title: '최저 공제',
      allowed: '실제 근로 경비 대신 급여 또는 연금의 일정 비율',
    },
    no_north: {
      title: '북부 공제',
      allowed: 'Finnmark와 Nord-Troms, 낮은 세율도 적용',
    },
    no_young: {
      title: '청년 근로 공제',
      allowed: '시범 사업을 위해 추첨으로 선정된 청년, 급여가 높을수록 적게',
    },
    no_pension: {
      title: '연금 세액공제',
      allowed: '공적 노령연금, 연금이 늘수록 감소',
    },
    no_interest: {
      title: '대출 이자',
      allowed: '주택담보, 학자금, 자동차, 소비자 대출과 주택협동조합 대출 중 본인 몫',
      not_allowed: '대출 원금 상환액\n채권 추심 수수료',
    },
    no_childcare: {
      title: '보육비',
      allowed: '유치원, 방과 후 돌봄, 보모',
      not_allowed: '식비\n스포츠 및 방학 캠프',
    },
    no_ips: {
      title: '연금 저축(IPS)',
      allowed: '12월 31일까지 IPS 계좌에 직접 낸 납입금',
      not_allowed: '일반 펀드 및 주식 계좌',
    },
    no_donations: {
      title: '기부금',
      allowed: '승인된 단체에 낸 금전, 1년에 단체당 500 kr 이상',
      not_allowed: '물품\n단체가 신고하지 않은 기부',
    },
    no_work_costs: {
      title: '실제 근로 경비',
      allowed: '최저 공제를 넘을 때의 도구, 작업복, 재택 사무실, 이직 이사 비용',
      not_allowed: '새 학위 공부\n출퇴근: 별도 항목이 있음',
    },
    no_union: {
      title: '노동조합비',
      allowed: '단체협약이 있는 노동조합에 낸 회비',
      not_allowed: '두 번째 노동조합의 두 번째 한도',
    },
    no_travel: {
      title: '출퇴근 및 귀가 여행',
      allowed:
        '교통수단과 관계없이 최단 경로\n하루 2시간을 절약하는 자동차는 연 3,300 kr 초과 통행료와 페리',
      not_allowed: '주차\n편도 2.5km 미만',
    },
    no_lodging: {
      title: '출장 거주',
      allowed: '일 때문에 숙박하는 곳의 월세, 전기\n식비는 취사할 수 없는 곳만',
      not_allowed: '고용주가 부담한 비용\n한 곳에서 24개월 초과',
    },
    no_work_pension: {
      title: '직장 연금',
      allowed: '급여에서 공제된 본인 부담분',
      not_allowed: '고용주가 낸 금액',
    },
    no_bsu: {
      title: '주택 저축(BSU)',
      allowed: '12월 31일까지의 납입금, 33세가 되는 해까지, 총 300,000 kr까지',
      not_allowed: '주택을 소유한 해\n계좌에서 발생한 이자',
    },
    dk_savings: {
      title: '받은 이자',
      allowed: '은행과 빌려준 대출에서 받은 이자',
      not_allowed: '배당금: 별도 항목이 있음',
    },
    dk_dividends: {
      title: '배당금 및 주식 양도차익',
      allowed: '주식 배당금과 양도차익',
      not_allowed: 'aktiesparekonto: 별도 세금이 있음',
    },
    dk_personal: {
      title: '개인 공제',
      allowed:
        '모든 사람, 쓰지 않은 부분은 배우자에게 이전\n배우자가 쓰지 않은 부분은 여기에 포함하지 않음',
    },
    dk_employment: {
      title: '근로 공제',
      allowed: '근로하는 모든 사람, 급여와 연금으로 계산',
    },
    dk_job: {
      title: '직무 공제',
      allowed: '연간 일정액을 넘게 일하는 모든 사람',
    },
    dk_single_parent: {
      title: '한부모 공제',
      allowed: '일하는 한부모',
    },
    dk_senior: {
      title: '고령자 공제',
      allowed: '연금 수령 연령 직전 몇 해 동안 일하는 사람',
    },
    dk_pension_extra: {
      title: '추가 연금 공제',
      allowed: '본인과 직장이 연금에 내는 금액의 일정 비율',
    },
    dk_commute_extra: {
      title: '추가 통근 공제',
      allowed: '소득이 낮은 사람, 통근 공제에 더해',
    },
    dk_interest_relief: {
      title: '이자 공제',
      allowed: '연간 한도까지 낸 순이자',
    },
    dk_green: {
      title: '그린 체크',
      allowed: '자녀 2명까지와 연금 수급자, 소득이 낮은 경우',
    },
    dk_pension: {
      title: '개인연금(ratepension)',
      allowed: 'ratepension에 직접 낸 납입금',
      not_allowed:
        'Aldersopsparing\n급여에서 이미 납입된 금액: 그곳의 ratepension이 같은 한도를 사용합니다',
    },
    dk_interest: {
      title: '대출 이자',
      allowed: '주택담보, 은행, 카드, 학자금 대출',
      not_allowed: '대출 원금 상환액\n세금 체납 이자',
    },
    dk_commuting: {
      title: '통근',
      allowed:
        '근무한 날마다, 왕복 24km 초과, 모든 교통수단\n하루 120km를 넘으면 거리의 절반만 입력합니다\n외곽 지방자치단체에서는 전체 거리를 인정하며 1km당 3.51 kr(2027년부터 2.70 kr)',
      not_allowed: '집에 있거나 아픈 날\n회사 차량',
    },
    dk_union: {
      title: '노동조합비',
      allowed: '노동조합이 신고한 일반 회비',
      not_allowed: 'a-kasse에 해당하는 부분',
    },
    dk_akasse: {
      title: '실업보험',
      allowed: 'A-kasse, efterløn, fleksydelse',
      not_allowed: '노동조합비',
    },
    dk_services: {
      title: '가사 도움',
      allowed: '디지털로 결제한 청소, 재택 보육, 정원 관리 인건비',
      not_allowed: '자재\n현금',
    },
    dk_renovation: {
      title: '친환경 리모델링',
      allowed: '부가세 등록 업체가 한 단열, 창문, 히트펌프 인건비',
      not_allowed: '자재와 신축\n공공 보조금을 받은 공사',
    },
    dk_exercise: {
      title: '운동 및 음악 수업',
      allowed: '30세 이상일 때 상업 헬스장, 요가, 음악 수업',
      not_allowed: '스포츠 클럽\n보조금을 받는 야간 강좌',
    },
    dk_work_costs: {
      title: '기타 근로 경비',
      allowed: '직무 능력을 유지하는 강좌와 전문 서적',
      not_allowed: '평상복과 식비\n추가 교육',
    },
    dk_travel: {
      title: '출장 및 이중 생활',
      allowed: '임시 근무지에서 24시간 이상 지낼 때의 식비와 숙박비',
      not_allowed: '당일 출장\n고용주가 부담한 비용',
    },
    dk_child_support: {
      title: '자녀 양육비',
      allowed: '서면 합의에 따른 지급액 중 월 정액을 넘는 부분',
      not_allowed: '본인에게 등록된 자녀',
    },
    dk_spouse_support: {
      title: '전 배우자 부양비',
      allowed: '별거 또는 이혼 후 지급액',
      not_allowed: '함께 사는 동안의 지급액',
    },
    dk_charity: {
      title: '기부금',
      allowed: '본인 CPR 번호를 보유한 승인된 자선단체와 종교 단체',
      not_allowed: '회비\n구매',
    },
    tr_contributions: {
      title: '사회보장',
      allowed: '임금을 받는 모든 사람, 연간 상한까지',
    },
    tr_minimum_wage: {
      title: '최저임금 면세',
      allowed: '임금을 받는 모든 사람의 최저임금에 대한 세금',
    },
    tr_disability: {
      title: '장애 공제',
      allowed:
        '장애 정도에 따라, 본인 또는 부양가족\n프리랜서 직업에도 적용, 장부를 완전히 쓰는 상인은 제외',
    },
    tr_rent_free: {
      title: '비과세 임대소득',
      allowed:
        '임대한 주택의 임대료, 전체를 합쳐 연간 하나의 금액: 그 금액까지는 신고하지 않습니다\n가게나 사무실은 제외',
    },
    tr_rent_costs: {
      title: '임대 정액 경비',
      allowed: '영수증 없이 임대료의 정해진 비율',
    },
    tr_insurance: {
      title: '건강 및 개인 보험',
      allowed: '본인, 배우자, 자녀의 건강, 상해, 사망 또는 장해 보장',
      not_allowed: '개인연금(BES)\n다음 해 보장분',
    },
    tr_life: {
      title: '저축성 생명보험',
      allowed: '본인, 배우자, 자녀의 보험료',
      not_allowed: '개인연금(BES)',
    },
    tr_union: {
      title: '노동조합비',
      allowed: '급여명세서 또는 노동조합 영수증에 기재된 회비',
      not_allowed: '다른 단체의 회비',
    },
    tr_education: {
      title: '교육비',
      allowed:
        '청구서가 있는 사립학교, 어린이집, 강좌, 도서, 통학 버스\n본인, 배우자, 18세 미만(재학 중이면 25세 미만) 자녀',
      not_allowed: '국립 및 재단 대학 수업료\n해외 학교',
    },
    tr_health: {
      title: '의료비',
      allowed:
        '청구서가 있는 진찰, 검사, 수술, 약, 안경과 렌즈\n본인, 배우자, 18세 미만(재학 중이면 25세 미만) 자녀',
      not_allowed: '해외 치료',
    },
    tr_donations: {
      title: '기부금',
      allowed: '공공기관, 공익 단체, 면세 재단',
      not_allowed: '기타 단체\n개인에게 준 선물',
    },
    tr_donations_full: {
      title: '한도 없는 기부금',
      allowed: 'Kızılay, Yeşilay 또는 Darülaceze에 낸 현금\n공립학교, 병원, AFAD 모금',
      not_allowed: '사립학교와 병원\n민간 모금',
    },
    tr_bagkur: {
      title: 'Bağ-Kur',
      allowed: '해당 연도에 본인 몫으로 낸 보험료',
      not_allowed: '아직 내지 않은 보험료',
    },
    tr_export: {
      title: '해외 고객 대상 서비스',
      allowed:
        '해외 고객을 위한 소프트웨어, 디자인, 엔지니어링, 데이터 작업의 이익 중 기한 내에 튀르키예로 들여온 금액',
      not_allowed: '튀르키예에서 이용한 서비스',
    },
    ua_rent: {
      title: '받은 임대료',
      allowed: '주택이나 다른 건물의 임대료, 5% 과세',
      not_allowed:
        '토지는 18% 과세: 기타 소득에 입력하세요\n회사나 개인사업자에게 받은 임대료는 상대방이 세금을 미리 떼므로 제외',
    },
    ua_rent_before: {
      title: '2026년 10월 23일 이전 임대료',
      allowed: '예전 세율이 적용되던 때 받은 부동산 임대료',
      not_allowed: '그 이후에 받은 임대료',
    },
    ua_benefit: {
      title: '사회 세금 혜택(ПСП)',
      allowed: '소득 증명서에 기재된, 고용주가 매달 과세하지 않은 금액',
      not_allowed: '동시에 두 고용주',
    },
    ua_education: {
      title: '교육비',
      allowed:
        '우크라이나의 유치원, 학교, 음악학교나 체육학교, 직업학교 또는 대학 등록금\n본인, 배우자, 부모, 자녀 또는 후견하는 아동',
      not_allowed: '해외 학교\n기숙사',
    },
    ua_mortgage: {
      title: '주택담보대출 이자',
      allowed: '주 거주 주택 대출의 이자, 100 m²를 넘으면 100 m²에 해당하는 부분만',
      not_allowed: '대출 원금 상환액\n두 번째 집\n10년 차 이후',
    },
    ua_life: {
      title: '생명보험 및 연금',
      allowed: '5년 이상 본인 생명보험, 연금기금 또는 연금 예금',
      not_allowed: '의료, 자동차 또는 여행 보험\n보장이 없는 달: 한도는 월별로 계산합니다',
    },
    ua_life_family: {
      title: '가족의 생명보험 및 연금',
      allowed: '배우자, 부모 또는 자녀의 보험과 연금 납입금',
      not_allowed: '의료, 자동차, 여행 보험\n보험에 들지 않은 달: 한도는 월 단위로 계산',
    },
    ua_rent_home: {
      title: '월세',
      allowed: '정식 계약으로 임차한 집',
      not_allowed: '국가가 주거비를 지급하는 경우',
    },
    ua_housing: {
      title: '저렴한 주택',
      allowed: '국가 저렴한 주택 프로그램에 따른 주택 비용',
      not_allowed: '이자만 인정되는 єОселя\n일반 주택 구입',
    },
    ua_fertility: {
      title: '난임 치료',
      allowed: '보조생식술, 본인 이름으로 된 영수증이 있는 경우',
      not_allowed: '약과 기타 치료',
    },
    ua_adoption: {
      title: '입양',
      allowed: '입양을 위한 국가 서비스와 수수료',
      not_allowed: '기타 비용',
    },
    ua_vehicle: {
      title: '차량 개조',
      allowed: '가스 또는 바이오 연료로 개조한 본인 자동차',
      not_allowed: '전기 개조\n자동차 구입 또는 수리',
    },
    ua_donations: {
      title: '기부금',
      allowed: '비영리단체 등록부에 있는 단체에 낸 금전 또는 물품',
      not_allowed: '자원봉사자 개인 카드\nUNITED24와 국립은행 계좌',
    },
    br_flat: {
      title: '정액 할인',
      allowed: '모든 사람, 다른 모든 공제를 대신해',
    },
    br_dependants: {
      title: '부양가족',
      allowed: '본인이 부양하는 사람 1명당, 완전 모델에서',
    },
    br_senior: {
      title: '65세 이후 연금',
      allowed: '65세가 되는 달부터 모든 연금의 일부',
    },
    br_reduction: {
      title: '저소득 감면',
      allowed: '소득이 낮은 경우, 연간 한도 아래에서는 세금 전액',
    },
    br_inss: {
      title: 'INSS',
      allowed: '급여에서 공제되었거나 직접 낸 사회보장',
      not_allowed: '13번째 급여의 INSS\n가사 근로자의 INSS',
    },
    br_health: {
      title: '의료비',
      allowed: '본인과 부양가족의 의사, 치과의사, 심리상담사, 병원, 검사, 건강보험 비용',
      not_allowed: '병원 청구서 밖의 약과 백신\n보험이 돌려준 금액',
    },
    br_education: {
      title: '교육비',
      allowed: '본인과 부양가족의 학교, 대학, 기술교육, 대학원 학비',
      not_allowed: '어학, 음악, 스포츠 수업\n도서, 교복, 시험 준비 과정',
    },
    br_pension: {
      title: '개인연금(PGBL)',
      allowed:
        'PGBL 납입금 또는 직장 플랜의 본인 부담분\nINSS나 공무원 제도에도 납입하거나 그 연금을 받는 경우에만',
      not_allowed: 'VGBL\n고용주 부담분',
    },
    br_alimony: {
      title: '부양비',
      allowed: '법원 또는 공정증서로 정한 금액',
      not_allowed: '자발적 지급\n부양가족으로도 청구하는 자녀',
    },
    br_funds: {
      title: '아동·노인 기금 및 문화',
      allowed: '아동과 노인을 위한 공식 기금\n승인된 문화 및 재활용 프로젝트',
      not_allowed: '자선단체에 직접 낸 기부\n정당\nRouanet 법 26조 프로젝트, 일부만 인정',
    },
    br_sport: {
      title: '스포츠 프로젝트',
      allowed: '체육부가 승인한 프로젝트',
      not_allowed: '클럽 회비',
    },
    mx_exempt: {
      title: '면세 급여',
      allowed: '성탄 보너스, 휴가 수당, 이익 배분, 초과근무 수당 중 면세 부분',
      not_allowed: '정상 급여',
    },
    mx_blind: {
      title: '임대료 35% 정액 공제',
      allowed: '실제 비용을 청구하지 않는 모든 사람',
    },
    mx_dividends: {
      title: '배당금',
      allowed: '멕시코 기업의 배당금\n10%가 추가로 최종 원천징수되므로 제외하세요',
      not_allowed: '별도로 과세되는 상장 주식 차익',
    },
    mx_predial: {
      title: '재산세',
      allowed: '임대하는 부동산의 predial',
      not_allowed: '기타 비용: 정액 35%에 포함',
    },
    mx_medical: {
      title: '의료비',
      allowed:
        '의사, 치과, 심리상담사, 영양사, 병원, 검사, CFDI 필요\n본인, 배우자, 부모, 자녀 또는 손주의 비용',
      not_allowed: '약국에서 산 약\n보험이 지급한 금액',
    },
    mx_glasses: {
      title: '안경',
      allowed: 'CFDI에 렌즈가 기재된 처방 안경',
      not_allowed: '선글라스',
    },
    mx_insurance: {
      title: '건강보험',
      allowed: '본인, 배우자, 부모, 자녀 또는 손주를 위한 의료 보장 보험료',
      not_allowed: '생명보험과 자동차보험',
    },
    mx_mortgage: {
      title: '주택담보대출 이자',
      allowed: '대출기관의 연간 명세서에 기재된 실질 이자',
      not_allowed: '원금 상환액과 명목 이자\n임대하는 집\n750,000 UDIS(약 $650만)를 넘는 대출 부분',
    },
    mx_bus: {
      title: '통학 버스',
      allowed: '자녀나 손주의 학교가 모든 학생에게 요금을 받는 버스',
      not_allowed: '선택 이동 수단과 휘발유',
    },
    mx_funeral: {
      title: '장례비',
      allowed: '배우자, 부모, 조부모, 자녀 또는 손주의 장례',
      not_allowed: '사용 전에 미리 납부한 상품',
    },
    mx_donations: {
      title: '기부금',
      allowed:
        'SAT 목록의 단체(donatarias autorizadas)\n한도는 전년도 소득 기준이며 여기서는 올해 소득으로 대신함',
      not_allowed: '개인에게 준 선물',
    },
    mx_tuition: {
      title: '사립학교',
      allowed:
        'RVOE가 있는 학교의 preescolar부터 bachillerato까지 월 수업료\n그해에 상급 과정으로 올라간 자녀는 더 높은 한도 적용',
      not_allowed: '등록금, 도서, 교복\n대학',
    },
    mx_retirement: {
      title: '노후 저축',
      allowed: 'Afore의 장기 임의 저축 또는 개인 은퇴 플랜',
      not_allowed: '고용주 납입금\n65세 전에 인출할 수 있는 저축',
    },
    mx_savings: {
      title: '특별 저축 계좌',
      allowed: '185조에 따른 계좌, 보험, 펀드',
      not_allowed: '일반 저축',
    },
    mx_disability: {
      title: '장애 비용',
      allowed: '50% 이상 장애 증명서가 있는 치료, 간병, 기기',
      not_allowed: '장애가 명시되지 않은 청구서',
    },
    in_standard: {
      title: '표준 공제',
      allowed: '급여나 연금이 있는 모든 사람',
    },
    in_repairs: {
      title: '임대료의 30%',
      allowed: '수리와 보험 명목으로 집을 임대하는 모든 사람',
    },
    in_disability: {
      title: '장애',
      allowed: '증명서가 있는 본인',
    },
    in_dependant_care: {
      title: '장애인 친족 돌봄',
      allowed: '본인이 낸 치료, 간호, 훈련, 재활 비용\n그 친족을 위한 승인된 보험',
      not_allowed: '증명서가 없거나 직접 공제를 청구하는 친족',
    },
    in_first_home_loan: {
      title: '첫 주택 추가 이자',
      allowed:
        '2019년 4월부터 2022년 3월까지 승인된 대출에서 주택대출 이자 한도를 초과하는 이자\n인지세 평가액이 ₹4,500,000 이하인 첫 주택',
      not_allowed: '그 이후에 승인된 대출',
    },
    in_vehicle_loan: {
      title: '전기 차량 대출',
      allowed: '2019년 4월부터 2023년 3월까지 승인된 대출의 이자',
      not_allowed: '대출 원금 상환액\n그 이후에 승인된 대출',
    },
    in_rebate: {
      title: '세액 감면',
      allowed: '저소득: 연간 한도 아래에서는 세금 없음, 새 제도에서 한도가 더 높음',
    },
    in_savings: {
      title: '저축 및 보험(80C)',
      allowed:
        'EPF, PPF, ELSS, NSC, Sukanya, 5년 세금 절감 예금\n생명보험, 자녀 2명의 수업료, 주택대출 원금',
      not_allowed: '고용주의 EPF 부담분\n부모의 생명보험',
    },
    in_rent: {
      title: '월세',
      allowed: '임차해 사는 집, 임대료 영수증 필요\n집 소유주인 부모에게 낸 월세',
      not_allowed:
        '본인 소유 집, 또는 배우자나 자녀가 소유한 거주 집\n월세가 ₹100,000를 넘는데 집주인 PAN이 없는 경우',
    },
    in_health: {
      title: '건강보험',
      allowed:
        '본인, 배우자, 자녀의 현금이 아닌 보험료\n건강검진, ₹5,000까지\n보험이 없는 60세 이상인 사람의 의료비',
      not_allowed: '고용주가 내는 보장\n배우자의 부모, 형제자매',
    },
    in_health_parents: {
      title: '부모 건강보험',
      allowed: '부모의 현금이 아닌 보험료\n보험이 없는 60세 이상 부모의 의료비',
      not_allowed: '배우자의 부모',
    },
    in_home_loan: {
      title: '주택대출 이자',
      allowed: '거주하는 집의 완공 후 이자',
      not_allowed:
        '대출 원금 상환액: 저축(80C)에 해당\n수리 목적으로 ₹30,000 초과, 또는 대출 후 5년이 지나 완공된 집',
    },
    in_municipal_tax: {
      title: '지방세',
      allowed: '임대하는 집에 대해 해당 연도에 낸 재산세',
      not_allowed: '관리비와 수리: 30%에 포함',
    },
    in_let_interest: {
      title: '임대 주택 대출 이자',
      allowed: '임대하는 집의 대출 이자',
      not_allowed: '대출 원금 상환액',
    },
    in_nps: {
      title: '추가 NPS',
      allowed: '80C 외에 본인이 NPS에 직접 낸 납입금',
      not_allowed: '80C에서 이미 반영된 루피\n고용주 부담분',
    },
    in_nps_employer: {
      title: '고용주 NPS',
      allowed: '두 제도 모두에서 고용주가 본인 NPS에 낸 금액',
      not_allowed: '본인이 낸 납입금',
    },
    in_education_loan: {
      title: '학자금 대출 이자',
      allowed: '12학년 이후 학업을 위한 은행 대출의 이자\n최대 8년',
      not_allowed: '대출 원금 상환액\n가족에게 받은 대출',
    },
    in_deposit_interest: {
      title: '예금 이자',
      allowed: '다른 소득에 이미 포함된 저축계좌 이자\n60세부터는 모든 예금 이자',
      not_allowed: '60세 이전의 정기예금\n채권',
    },
    in_illness: {
      title: '중증 질환',
      allowed: '전문의 처방이 있는 암, 신부전 등 목록에 있는 질환\n본인 또는 부양가족, 부모 포함',
      not_allowed: '일반 질환\n보험이 지급한 금액',
    },
    in_donations: {
      title: '기부금',
      allowed: '은행으로 낸 승인된 자선단체 기부, Form 114 필요',
      not_allowed: '₹2,000 초과 현금\n물품과 음식',
    },
    in_donations_full: {
      title: '국가 기금 기부',
      allowed: 'PM CARES, 총리 및 주 총리 구호 기금',
      not_allowed: '₹2,000 초과 현금',
    },
    in_professional_tax: {
      title: '직업세',
      allowed: '급여에서 공제되는 주 세금',
      not_allowed: '소득세와 EPF',
    },
    in_child_allowance: {
      title: '자녀 수당',
      allowed: '고용주가 자녀 2명에 지급하는 수당: 자녀 1명당 월 최대 학교 ₹3,000, 기숙사 ₹9,000',
      not_allowed: '수당 없이 낸 학비',
    },
    cn_basic: {
      title: '기본 공제',
      allowed: '모든 사람, 연간 전체',
    },
    cn_children: {
      title: '자녀',
      allowed: '출생부터 전일제 교육을 마칠 때까지 자녀 1명당, 월 단위',
    },
    cn_elders: {
      title: '60세 이상 부모',
      allowed: '부모 두 분에 대해 하나의 금액, 형제자매와 나눔',
    },
    cn_rent: {
      title: '월세',
      allowed: '임대료와 관계없이 도시별 정액',
    },
    cn_loan: {
      title: '첫 주택 대출',
      allowed: '이자와 관계없이 월 정액',
    },
    cn_study: {
      title: '계속 교육',
      allowed: '중국 내 학위 과정은 월 단위\n공식 목록의 자격증은 1회',
    },
    cn_bonus: {
      title: '연말 상여금',
      allowed: '1년에 한 번 지급되는 상여금(全年一次性奖金), 세금이 더 적으면 따로 과세',
      not_allowed: '월별 및 분기 상여금: 급여에 해당',
    },
    cn_contributions: {
      title: '사회보험 및 주택기금',
      allowed:
        '연금, 의료, 실업보험과 주택기금의 본인 부담분\n요율은 도시마다 다르니 급여명세서의 금액을 사용하세요',
      not_allowed: '고용주 부담분',
    },
    cn_pension: {
      title: '개인연금',
      allowed: '올해 个人养老金 계좌에 낸 금액',
      not_allowed: '기타 연금 상품',
    },
    cn_illness: {
      title: '중대 질병 의료비',
      allowed:
        '본인이 낸 공공보험 목록 안의 비용\n본인, 배우자 또는 18세 미만 자녀, 한 번에 한 사람',
      not_allowed: '목록에 없는 항목\n부모의 청구서',
    },
    cn_health_insurance: {
      title: '세제 혜택 건강보험',
      allowed: '세금 코드(税优识别码)가 있는 보험',
      not_allowed: '그 밖의 건강보험',
    },
    cn_annuity: {
      title: '직장 연금',
      allowed: '기업 또는 직업 연금(年金)의 본인 부담분, 도시 평균 임금 3배까지의 급여 기준',
      not_allowed: '고용주 부담분',
    },
    cn_donations: {
      title: '기부금',
      allowed: '공인 자선단체 또는 정부 기관을 통해 영수증을 받은 경우',
      not_allowed: '개인에게 직접 준 선물',
    },
    nz_earner: {
      title: '독립 근로자 세액공제',
      allowed: '가족 세액공제나 복지 급여를 받지 않는 중간 소득',
    },
    nz_donations: {
      title: '기부금',
      allowed: '학교, 유치원, 교회, 승인된 자선단체, 각각 $5 이상\n세금이 없어도 환급',
      not_allowed: '학교 및 강좌 수업료, 경품권, 물품\n급여를 통한 기부',
    },
    nz_family_boost: {
      title: 'FamilyBoost',
      allowed: '허가받은 유아 교육 기관의 비용, 분기마다 청구',
      not_allowed: 'Childcare Subsidy가 지급하는 비용\n기관에 낸 기부금',
    },
    nz_income_protection: {
      title: '소득 보호 보험',
      allowed: '지급금이 과세되는 보장',
      not_allowed: '생명보험',
    },
    nz_tax_agent: {
      title: '세무 대리인',
      allowed: '신고서 작성 수수료\n국세청(Inland Revenue)에 낸 이자',
      not_allowed: '벌금',
    },
    nz_investment_costs: {
      title: '투자 비용',
      allowed: '주식 구입 대출 이자\n이자 또는 배당금 수수료',
      not_allowed: '은행 수수료와 주택대출 이자',
    },
    nz_imputation: {
      title: '배당 귀속 세액공제',
      allowed:
        '뉴질랜드 배당금에 붙은 세액공제, 다른 소득에도 포함\n환급되지 않으며 남은 금액은 다음 해로 이월',
      not_allowed: '해외 배당금',
    },
    jp_disaster: {
      title: '재해 후 정리 비용',
      allowed: '폭풍, 지진, 눈 피해 후 1년 안의 잔해 제거와 수리',
      not_allowed: '보험이 지급한 금액',
    },
    th_gpf: {
      title: '공무원연금기금(GPF)',
      allowed: '공무원으로서 본인이 낸 납입금(กบข.)',
      not_allowed: '정부 납입금',
    },
    th_spouse_life: {
      title: '배우자 생명보험',
      allowed: '소득이 없는 배우자를 위한 10년 이상 보험, 1년 내내 혼인 상태',
      not_allowed: '소득이 있는 배우자: 본인이 직접 청구',
    },
    de_spouse_work: {
      title: '배우자 근로 경비',
      allowed: '신고서에 함께 있는 상대방의 통근, 재택 일수, 장비, 강좌',
      not_allowed: '본인 경비: 별도 항목이 있음',
    },
    de_riester: {
      title: 'Riester 계약',
      allowed:
        '국가 보조금을 제외한 본인 납입금\n2027년 이전 계약: 그 이후 계약은 한도가 달라 여기서 계산하지 않습니다',
      not_allowed: '인증서 없는 계약\n기초연금(Rürup)',
    },
    pl_internet_last: {
      title: '인터넷, 2년 차',
      allowed: '청구서에 기재된 가정용 또는 모바일 인터넷, 2026년에 처음 청구했다면',
      not_allowed: '첫 청구: 이 공제는 종료됨\n공유기와 설치비',
    },
    fr_spouse_costs: {
      title: '배우자 근로 경비',
      allowed: '공식 요율표에 따른 통근\n집 밖 식사, 작업복, 강좌',
      not_allowed: '이유 없이 편도 40km 초과\n고용주가 돌려준 금액',
    },
    mx_subsidy: {
      title: '고용 보조금',
      allowed: '급여가 낮아 급여명세서에 보조금이 나온 달',
      not_allowed: '급여가 높았던 달',
    },
    mx_business_income: {
      title: '사업 소득',
      allowed: 'CFDI가 있는 수수료와 매출',
      not_allowed: '별도 신고서가 있는 RESICO 소득',
    },
    ph_donations_full: {
      title: '전액 인정되는 기부금',
      allowed: '정부 우선 사업\n증명서에 전액 인정이 명시된 인가 NGO',
      not_allowed: '인가된 자선단체에 낸 기타 기부',
    },
    es_disabled_family: {
      title: '가족의 장애',
      allowed:
        '증명서가 있는 자녀 또는 부모 1명당, 본인이 일하거나 급여를 받는 동안\n부모가 모두 청구하는 자녀는 각각 절반\n세금이 없어도 환급',
    },
    us_scholarship: {
      title: '학교 장학금 기부',
      allowed: '주 목록에 있는 장학금 단체에 낸 현금 기부',
      not_allowed:
        '참여하지 않은 주에서 낸 기부\n기부금으로도 청구한 같은 기부\n주 세액공제로 이미 돌려받는 금액',
    },
    id_borne: {
      title: '국가가 내는 세금',
      allowed: '해당 업종에서 월 Rp1,000만까지의 급여\n고용주가 급여에 더해 지급',
    },
    kr_insurance_disabled: {
      title: '장애인 보험',
      allowed: '본인 또는 부양가족을 위한 장애인 전용 보험',
      not_allowed: '위에서 이미 반영한 같은 보험료',
    },
    kr_religious: {
      title: '종교단체 기부금',
      allowed: '교회, 사찰, 기타 종교 단체',
      not_allowed: '영수증이 없는 헌금',
    },
    se_rental_income: {
      title: '임대료',
      allowed: '본인 소유 주택이나 별장의 임대료: 40,000 kr과 그 5분의 1은 과세되지 않음',
      not_allowed: '협동조합 아파트: 5분의 1 대신 월 관리비를 반영',
    },
    ie_widowed_parent: {
      title: '사별 부모 세액공제',
      allowed: '배우자 사망 후 5년 동안 집에 자녀가 있는 부모',
    },
    it_pay_bonus: {
      title: '저임금 근로자 보너스',
      allowed: '급여로 이 보너스를 받지 못한 근로자\n낼 세금이 없어도 지급됩니다',
    },
    de_alimony: {
      title: '전 배우자 부양비',
      allowed:
        '전 배우자가 Anlage U로 동의한 부양료\n전 배우자의 기본 건강보험료는 별도로 더해지며 여기에는 포함하지 않음',
      not_allowed: '자녀 양육비',
    },
    it_alimony: {
      title: '전 배우자 부양비',
      allowed: '법원이 정한 정기 지급액',
      not_allowed: '자녀 양육비\n일시불',
    },
    it_disabled_care: {
      title: '장애 돌봄',
      allowed: '본인 또는 가까운 가족을 위한 간호사, 치료사, 돌봄 인력, 가정의, 의약품',
      not_allowed: '전문의 진료와 수술: 의료비에 해당',
    },
    it_music: {
      title: '자녀 음악 교육',
      allowed: '5세부터 18세까지 음악원, 합창단, 밴드, 등록된 음악 학교',
      not_allowed: '개인 레슨\n€36,000 초과 소득',
    },
    it_agent: {
      title: '부동산 중개',
      allowed: '주 거주 주택 구입 중개 수수료',
      not_allowed: '임대하는 집 또는 두 번째 집',
    },
    it_funeral: {
      title: '장례비',
      allowed: '누구의 장례든, 1인당 한도까지',
      not_allowed: '미리 구입한 묘지',
    },
    it_aids: {
      title: '장애 보조 기기',
      allowed: '휠체어, 승강기, 도움이 되는 전화기와 컴퓨터',
      not_allowed: '리모델링으로도 청구한 공사',
    },
    ca_caregiver: {
      title: '돌봄 제공자 공제액',
      allowed: '장애가 있는 자녀 또는 본인에게 의존하는 성인 친족',
    },
    any_business_income: {
      title: '사업 소득',
      allowed: '고객 결제, 매출, 수수료\n사업이 해당 연도에 번 모든 금액',
      not_allowed: '본인 급여\n대출과 본인이 넣은 돈',
    },
    br_business_expense: {
      title: '사업 경비',
      allowed: '업무용 임대료, 전기, 전화, 소모품, 직원 비용',
      not_allowed: '연료비, 교통비, 주차비(영업 대리인은 인정)\n장비와 리스\n개인 지출',
    },
    fr_rental_expense: {
      title: '임대 경비',
      allowed: '수리, 주택 개량, 보험, 재산세, 중개 수수료\n임대료로 충당되는 만큼의 대출 이자',
      not_allowed:
        '임대료를 초과하는 대출 이자: 이후 임대료에서 공제됩니다\n신축 또는 증축\n대출 원금 상환액',
    },
    br_rental_expense: {
      title: '임대 경비',
      allowed: '본인이 낸 재산세(IPTU)와 공동주택 관리비\n중개, 플랫폼, 수금 수수료',
      not_allowed: '수리, 보험, 개량 공사\n대출 이자와 원금 상환액',
    },
    tr_business_income: {
      title: '사업 소득',
      allowed: '고객 결제, 매출, 수수료\n사업이 해당 연도에 번 모든 금액',
      not_allowed:
        '본인 급여\n간이 과세(basit usul)로 얻은 이익\n15%를 떼는 은행 계좌로 받은 콘텐츠나 앱 수입',
    },
    tr_rental_expense: {
      title: '임대 경비',
      allowed:
        '수리, 보험, 재산세, 중개 수수료\n임대 주택 한 채 취득가의 5%(5년간)와 본인이 사는 집의 임차료, 받는 임대료 한도 내',
      not_allowed: '대출 이자\n개량 공사',
    },
    any_business_expense: {
      title: '사업 경비',
      allowed: '사업에만 쓴 비용\n소프트웨어, 소모품, 광고, 고객 방문 교통비',
      not_allowed: '개인 지출\n벌금',
    },
    no_rental_income: {
      title: '임대 소득',
      allowed:
        '본인이 살지 않는 부동산의 임대료\n본인 집이나 별장의 30일 미만 단기 임대: 15,000 kr 초과분의 85%를 입력하고, 경비는 입력하지 마세요',
      not_allowed: '본인 집의 절반 이상을 직접 쓰면서 나머지를 장기 임대한 경우: 비과세',
    },
    any_rental_income: {
      title: '임대 소득',
      allowed: '해당 연도에 받은 임대료',
      not_allowed: '돌려줄 보증금\n부동산 매각 대금',
    },
    vn_rental_income: {
      title: '임대 소득',
      allowed: '해당 연도에 받은 임대료',
      not_allowed: '단기 숙박: 사업 소득에 해당\n돌려줄 보증금',
    },
    cn_rental_income: {
      title: '임대 소득',
      allowed: '해당 연도에 받은 임대료에서 그에 대해 낸 세금을 뺀 금액',
      not_allowed: '돌려줄 보증금\n부동산 매각 대금',
    },
    cn_repairs: {
      title: '임대 부동산 수리비',
      allowed: '인보이스가 있는 수리비, 월 ¥800까지',
      not_allowed: '개량 공사와 가구',
    },
    ie_rental_expense: {
      title: '임대 경비',
      allowed: '수리, 보험, 중개 수수료, RTB 등록비, 대출 이자',
      not_allowed: 'Local Property Tax\n대출 원금 상환액\n개량 공사',
    },
    any_rental_expense: {
      title: '임대 경비',
      allowed: '수리, 보험, 재산세, 중개 수수료',
      not_allowed: '대출 원금 상환액, 허용되는 경우의 이자는 제외\n개량 공사',
    },
  },
};

export default ko;
