const vi = {
  countries: {
    MY: 'Malaysia',
    SG: 'Singapore',
    ID: 'Indonesia',
    PH: 'Philippines',
    TH: 'Thái Lan',
    VN: 'Việt Nam',
    BN: 'Brunei',
    IN: 'Ấn Độ',
    HK: 'Hồng Kông',
    TW: 'Đài Loan',
    CN: 'Trung Quốc',
    JP: 'Nhật Bản',
    KR: 'Hàn Quốc',
    AU: 'Úc',
    NZ: 'New Zealand',
    GB: 'Vương quốc Anh',
    IE: 'Ireland',
    US: 'Hoa Kỳ',
    CA: 'Canada',
    DE: 'Đức',
    FR: 'Pháp',
    NL: 'Hà Lan',
    ES: 'Tây Ban Nha',
    IT: 'Italy',
    PT: 'Bồ Đào Nha',
    PL: 'Ba Lan',
    SE: 'Thụy Điển',
    NO: 'Na Uy',
    DK: 'Đan Mạch',
    TR: 'Thổ Nhĩ Kỳ',
    UA: 'Ukraina',
    AE: 'Các Tiểu Vương quốc Ả Rập Thống nhất',
    SA: 'Ả Rập Xê-út',
    BR: 'Brazil',
    MX: 'Mexico',
  },
  year_hint: 'Thu nhập từ {{start}} đến {{end}}',
  estimated: 'Ước tính',
  apart: 'Thu nhập tính thuế riêng',
  nothing_title: '{{country}} không thu thuế thu nhập cá nhân',
  nothing_body: 'Bạn không có khoản nào cần khai hay tờ khai nào cần nộp.',
  non_resident:
    'Người không cư trú nộp thuế theo quy định khác và thường không được khai các khoản này nên không có gì để theo dõi.',
  withheld: 'Thuế đã khấu trừ ({{withheld}})',
  paid_yourself: 'Thuế bạn tự nộp',
  bank_tax: 'Thuế ngân hàng đã khấu trừ, hoặc bạn đã nộp',
  income_hint:
    'Trên {{document}}, “{{salary}}” là tiền lương, “{{withheld}}” là số thuế đã khấu trừ từ lương.',
  prefilled:
    'Điền sẵn từ {{count}} khoản lương năm {{year}}. Hãy sửa theo mục “{{salary}}” trên {{document}}, tức lương trước thuế của bạn.',
  add_paid: 'Thêm số thuế đã khấu trừ từ lương để xem khoản hoàn thuế.',
  statement_hint: 'Không cần biên lai. Dùng {{document}} hoặc sao kê năm của bạn.',
  other_income: 'Tiền lãi, cổ tức, tiền bản quyền và các khoản thu nhập khác khai cùng tiền lương.',
  other_income_apart:
    'Tiền bản quyền, thu nhập từ nước ngoài và các khoản khác tính thuế cùng tiền lương. Bỏ qua tiền lãi và cổ tức vì được tính thuế riêng.',
  deductions: 'Các khoản giảm trừ',
  credits: 'Các khoản giảm thuế',
  gives_income: 'Trừ {{amount}} vào thu nhập',
  gives_tax: 'Trừ {{amount}} vào số thuế',
  amount_placeholder: 'VD: Sao kê năm',
  disclaimer:
    'Chỉ là ước tính theo quy định đã công bố của {{authority}}. Tính năng Giảm trừ thuế không khai thuế thay bạn và không thay thế tư vấn.',
  summary_other: 'Kinh doanh và cho thuê',
  summary_footer: 'Ước tính từ Money2Time. Hãy đối chiếu với {{document}} và sao kê năm của bạn.',
  hk_provisional: 'Thuế đã tạm nộp',
  hk_other_income:
    'Lương hưu và thu nhập khác chịu thuế như tiền lương. Lãi, cổ tức và lãi cổ phiếu không bị đánh thuế: đừng khai.',
  tw_other_income:
    'Phần chịu thuế của lương hưu và thu nhập khác trong tờ khai của bạn, của vợ/chồng bạn cũng vậy. Với nhuận bút viết và thù lao diễn thuyết, 70% phần vượt quá NT$180.000 được tính. Lãi và cổ tức có dòng riêng.',
  de_other_income:
    'Phần chịu thuế của lương hưu (Besteuerungsanteil) trừ €102, tiền bản quyền và thu nhập từ nước ngoài. Không khai lãi và cổ tức: các khoản này tính thuế riêng.',
  kr_other_income:
    'Lương hưu công sau khoản giảm trừ riêng (연금소득공제), tiền bản quyền và thu nhập khác tính thuế cùng tiền lương. Không khai lãi và cổ tức: các khoản này tính thuế riêng.',
  th_other_income:
    'Tiền bản quyền, thu nhập từ nước ngoài và mọi khoản khác tính thuế cùng tiền lương. Lương hưu khai ở mục lương. Không khai lãi và cổ tức: các khoản này tính thuế riêng.',
  pensions_income:
    'Lương hưu, thu nhập từ nước ngoài và mọi khoản khác tính thuế cùng tiền lương. Không khai lãi và cổ tức: các khoản này tính thuế riêng.',
  pt_other_income: 'Lương hưu. Không khai lãi và cổ tức: các khoản này tính thuế riêng.',
  pension_free_income:
    'Thu nhập từ nước ngoài và mọi khoản khác tính thuế cùng tiền lương. Không khai lương hưu nhà nước vì không bị đánh thuế, cũng như lãi và cổ tức vì tính thuế riêng.',
  tr_other_income:
    'Thu nhập từ nước ngoài và các khoản khác tính thuế cùng tiền lương, cùng một nửa cổ tức của bạn khi nửa đó vượt hạn mức hằng năm (₺400.000 năm 2026). Không khai lương hưu nhà nước vì không chịu thuế, và tiền lãi vì được tính thuế riêng.',
  ua_income_abroad:
    'Thu nhập từ nước ngoài và khoản khác bị tính thuế cùng lương của bạn, phải kê khai trước ngày 30 tháng 4. Không khai lương hưu nhà nước vì không chịu thuế, cũng không khai lãi và cổ tức vì các khoản này tính thuế riêng.',
  payment_dates: 'Nếu bạn nộp thuế theo đợt',
  other_dates: 'Các mốc khác',
  vn_rent_return: 'Tờ khai cho thuê bất động sản (01/BĐS)',
  vn_employer: 'Nơi làm việc quyết toán thuế thay bạn',
  vn_business_return: 'Tờ khai cho cá nhân kinh doanh (02/CNKD-TNCN-QTT)',
  cn_business_return: 'Tờ khai cho kinh doanh (经营所得 B表)',
  gb_register: 'Thông báo cho HMRC, nếu năm ngoái bạn chưa nộp tờ khai',
  instalment: 'Đợt {{n}} trên {{count}}',
  interim: 'Khoản tạm nộp',
  th_half_year: 'Tờ khai nửa năm (ภ.ง.ด.94)',
  gb_other_income:
    'Lương hưu, trợ cấp chịu thuế và thu nhập khác trên tờ khai. Tiền lãi và cổ tức có mục riêng. Bỏ qua ISA.',
  ie_other_income:
    'Thu nhập từ nước ngoài và thu nhập khác trên tờ khai. Lương hưu từ công việc khai ở mục lương, còn lương hưu nhà nước có câu hỏi riêng. Không khai lãi tiền gửi: DIRT trên khoản này là thuế cuối cùng.',
  us_other_income:
    'Lương hưu, phần chịu thuế của Social Security, trợ cấp thất nghiệp và thu nhập khác trên tờ khai. Tiền lãi và cổ tức có mục riêng.',
  us_estimated: 'Thuế ước tính đã nộp',
  au_other_income:
    'Tiền lãi, cổ tức kèm khoản giảm thuế franking, lương hưu và trợ cấp chịu thuế, cùng phần lãi vốn chịu thuế.',
  ca_other_income:
    'Tiền lãi, lương hưu, một nửa lãi vốn và cổ tức theo số tiền chịu thuế trên phiếu của bạn.',
  fr_other_income:
    'Lương hưu và tiền cấp dưỡng bạn nhận được. Lương hưu tự động được giảm trừ 10%. Bỏ qua tiền lãi và cổ tức vì được tính thuế riêng.',
  nl_other_income:
    'Lương hưu nhà nước và khác, trợ cấp và tiền cấp dưỡng từ bạn đời mà bạn nhận; khoản đóng góp y tế trên tiền cấp dưỡng không tính ở đây. Không khai tiền tiết kiệm và đầu tư: các khoản này tính thuế riêng, ở ô 3.',
  es_other_income:
    'Thu nhập khác theo biểu chung, kèm tiền thuê quy đổi của nhà ở thứ hai. Lương hưu hoặc trợ cấp thất nghiệp khai ở mục lương. Lãi và cổ tức có dòng riêng.',
  id_other_income:
    'Tiền bản quyền, tiền cho thuê xe, thu nhập từ nước ngoài và thu nhập khác trên tờ khai. Bỏ qua các khoản đã nộp thuế dứt điểm như lãi ngân hàng và cổ tức.',
  ph_other_income:
    'Thu nhập khác trên tờ khai. Bỏ qua lãi ngân hàng và cổ tức vì đã nộp thuế dứt điểm.',
  se_other_income:
    'Lương hưu và thu nhập từ lao động khác trên tờ khai. Trợ cấp ốm đau và chăm con có câu hỏi riêng, tiền lãi và cổ tức có mục riêng.',
  no_other_income:
    'Lương hưu từ Nav hoặc nơi làm việc. Trợ cấp khuyết tật và AAP khai ở mục lương. Tiền lãi và cổ tức có dòng riêng. Thuế tài sản ròng không được tính ở đây.',
  dk_other_income:
    'Lương hưu, trợ cấp, SU và thu nhập khác không phải đóng AM-bidrag. Tiền lãi, cổ tức và lãi vốn có mục riêng.',
  br_other_income:
    'Lương hưu và thu nhập chịu thuế khác. Bỏ qua lương tháng 13, khoản chia lợi nhuận và cổ tức vì được tính thuế riêng. Nếu thu nhập cả năm kể cả cổ tức vượt R$600.000, bạn có thể phải nộp thuế tối thiểu. Ứng dụng chưa tính khoản này.',
  mx_other_income:
    'Lãi thực trên sao kê năm của ngân hàng và thu nhập khác trên tờ khai. Chỉ tính phần lương hưu vượt 15 UMA mỗi ngày, khoảng $53.500 mỗi tháng. Cổ tức có mục riêng.',
  in_other_income:
    'Tiền lãi, cổ tức và trợ cấp tuất trừ một phần ba, tối đa ₹25.000 (₹15.000 theo chế độ cũ). Lương hưu do nơi làm việc chi trả khai ở mục lương. Bỏ qua lãi vốn, trúng xổ số và tiền mã hóa.',
  cn_other_income:
    'Phần chịu thuế của nhuận bút (56%) và tiền bản quyền (80%). Nếu chỉ chọn “Cho thuê”, hãy chọn thêm “Kinh doanh hoặc làm tự do” với “Thù lao dịch vụ”: chỉ khi đó các khoản giảm trừ mới được tính. Bỏ qua tiền lãi và cổ tức vì đã tính thuế tại nguồn.',
  nz_other_income:
    'NZ Super, lãi, cổ tức kèm khoản giảm thuế từ cổ tức của chúng, và thu nhập nhà thầu. Không khai thu nhập PIE và KiwiSaver: tính thuế riêng.',
  jp_other_income:
    'Lương hưu công sau khi trừ khoản giảm trừ riêng (公的年金等控除), và trừ thêm ¥100.000 nếu bạn cũng có tiền lương, tiền bản quyền và thu nhập khác tính thuế cùng tiền lương. Bỏ qua tiền lãi và cổ tức vì được tính thuế riêng.',
  section: {
    donations: 'Quyên góp',
  },
  section_note: {
    donations: 'Giữ biên lai chính thức của từng khoản quyên góp.',
  },
  rules: {
    off_income: 'Trừ vào thu nhập trước khi tính thuế.',
    part_off_income: 'Trừ {{percent}} khoản này vào thu nhập trước khi tính thuế.',
    scale_off_income: 'Trừ vào thu nhập trước khi tính thuế theo biểu quy định.',
    off_tax: 'Trừ thẳng vào số thuế phải nộp.',
    no_cash: 'Chỉ tính khi trả bằng thẻ hoặc chuyển khoản.',
    part_off_tax: 'Trừ {{percent}} khoản này vào số thuế phải nộp.',
    scale_off_tax: 'Trừ vào số thuế phải nộp theo biểu quy định.',
    per_day: '{{amount}} mỗi ngày.',
    per_hour: '{{amount}} mỗi giờ.',
    per_km: '{{amount}} mỗi kilômét.',
    per_mile: '{{amount}} mỗi dặm.',
    refundable: 'Bạn vẫn được nhận tiền dù không phải nộp thuế.',
    above: 'Chỉ tính phần vượt {{amount}}.',
    above_share: 'Chỉ tính phần vượt {{percent}} thu nhập của bạn.',
    above_lower:
      'Chỉ tính phần vượt {{amount}} hoặc vượt {{percent}} thu nhập nếu mức này thấp hơn.',
    above_formula: 'Chỉ tính phần vượt ngưỡng quy định theo thu nhập của bạn.',
    up_to_share: 'Tối đa {{percent}} thu nhập của bạn.',
    follows_income: 'Hạn mức tùy theo thu nhập của bạn.',
    shares: 'Dùng chung một hạn mức với {{name}}.',
    each_child: 'Mỗi con có hạn mức riêng. Bỏ qua phần vượt hạn mức đó.',
    each_person: 'Mỗi người có hạn mức riêng. Bỏ qua phần vượt hạn mức đó.',
    beats:
      'Bạn chỉ được lợi khi tổng các chi phí này vượt mức {{amount}} bạn mặc nhiên được giảm trừ.',
    estimated: 'Ước tính theo lương cho đến khi bạn nhập số thực tế.',
    both: 'Cộng số tiền của bạn và của vợ/chồng.',
    group: 'Các khoản này dùng chung hạn mức {{cap}}.',
    on_return: 'Trên tờ khai: {{name}}',
    cn_repairs: 'Trừ vào tiền thuê trước khi tính thuế.',
    gb_pension:
      'Đơn vị cung cấp tự xin hoàn thuế theo thuế suất cơ bản và cộng vào khoản bạn đóng. Bạn được hoàn phần thuế đã nộp vượt mức đó tại đây.',
    gb_gift_aid:
      'Tổ chức từ thiện tự xin hoàn thuế theo thuế suất cơ bản và cộng vào khoản bạn quyên góp. Bạn được hoàn phần thuế đã nộp vượt mức đó tại đây.',
    ca_credit: 'Giảm thuế theo thuế suất thấp nhất của liên bang và tỉnh.',
    fr_real_costs: 'Thay cho mức giảm trừ 10% tiền lương nếu khoản này cao hơn.',
    pt_union: 'Được trừ gấp đôi vào thu nhập.',
    pt_self_social: 'Trừ vào thu nhập kinh doanh phần vượt 10% doanh thu.',
    se_on_invoice: 'Đã trừ trên hóa đơn nên số tiền hoàn thuế không đổi. Vẫn áp dụng hạn mức năm.',
    dk_local:
      'Trừ vào thu nhập khi tính thuế địa phương và thuế nhà thờ, giúp bạn tiết kiệm khoảng một phần tư số tiền này.',
    dk_interest:
      'Trừ vào thu nhập khi tính thuế địa phương và thuế nhà thờ. Bạn còn được giảm thêm một ít thuế trong hạn mức năm.',
    ph_payroll: 'Nơi làm việc đã loại sẵn khoản này khỏi tiền lương chịu thuế của bạn.',
    br_full_tax:
      'Trừ vào số thuế phải nộp khi khai đầy đủ, nếu tổng các khoản bạn khai vượt mức giảm trừ cố định 20%.',
    br_full: 'Áp dụng khi khai đầy đủ nếu tổng các khoản bạn khai vượt mức giảm trừ cố định 20%.',
    in_old: 'Chỉ áp dụng theo chế độ cũ. Ứng dụng chọn chế độ có số thuế thấp hơn.',
    in_rent:
      'Chỉ áp dụng theo chế độ cũ cho phần tiền thuê vượt 10% tiền lương, trong hạn mức quy định.',
    de_riester:
      'Trừ vào thu nhập nếu số thuế tiết kiệm được cao hơn trợ cấp nhà nước. Khi đó, trợ cấp sẽ bị thu hồi.',
  },
  extras: {
    surcharge: 'Phụ thu',
    local: 'Thuế thu nhập địa phương',
    church: 'Thuế nhà thờ',
    social: 'Các khoản đóng góp xã hội',
    hk_property: 'Thuế bất động sản',
    hk_profits: 'Thuế lợi nhuận',
    business_tax: 'Thuế kinh doanh',
    rental_tax: 'Thuế cho thuê',
    jp_surtax: 'Phụ thu tái thiết',
    tw_dividends: 'Thuế cổ tức 28%',
    gb_class4: 'Class 4 National Insurance',
    gb_child_benefit: 'Khoản phải nộp do nhận Child Benefit',
    gb_gift_aid: 'Thuế cần nộp bù cho Gift Aid',
    ie_usc: 'Universal Social Charge',
    ie_prsi: 'PRSI',
    us_self_employment: 'Thuế tự kinh doanh',
    us_medicare: 'Thuế Medicare bổ sung và thuế đầu tư',
    au_medicare: 'Khoản đóng Medicare',
    au_surcharge: 'Phụ thu Medicare',
    au_study_loan: 'Trả nợ vay học tập',
    ca_provincial: 'Thuế tỉnh',
    ca_health_premium: 'Ontario Health Premium',
    ca_cpp: 'CPP trên thu nhập kinh doanh',
    de_child_benefit: 'Bù trừ trợ cấp con',
    de_trade_tax: 'Thuế thương mại',
    fr_high_income: 'Khoản đóng góp của người thu nhập cao',
    nl_adjustment: 'Giới hạn giảm trừ ở bậc thuế cao nhất',
    nl_health: 'Khoản đóng bảo hiểm y tế (Zvw)',
    it_region: 'Phụ thu cấp vùng',
    it_town: 'Phụ thu cấp đô thị',
    pl_solidarity: 'Thuế đoàn kết',
    se_pension_fee: 'Phí hưu trí chung',
    se_fees: 'Phí mai táng, nhà thờ và dịch vụ công',
    se_house_fee: 'Phí bất động sản',
    se_pension_tax: 'Thuế quỹ lương trên tiết kiệm hưu trí',
    se_capital: 'Thuế thu nhập từ vốn',
    no_bracket: 'Thuế theo bậc',
    no_insurance: 'Bảo hiểm quốc gia',
    dk_am: 'AM-bidrag',
    dk_shares: 'Thuế cổ tức và lãi vốn',
    ua_levy: 'Thuế quân sự',
    ua_other_income: 'Thuế thu nhập khác',
    in_cess: 'Phụ thu y tế và giáo dục',
    cn_bonus: 'Thuế tiền thưởng cuối năm',
    nz_acc: 'Phí ACC của người lao động',
    jp_surtax_defence: 'Phụ thu tái thiết và quốc phòng',
    de_riester: 'Trợ cấp Riester bị thu hồi',
    se_invoices: 'Giảm thuế RUT, ROT và xanh phải hoàn trả',
    ca_oas: 'Old Age Security phải hoàn trả',
  },
  filing: {
    form: '{{form}}',
    sign_in: 'Đăng nhập {{portal}} bằng {{login}}.',
    open: 'Mở {{form}} cho năm {{year}}.',
    check_pay: 'Đối chiếu lương và thuế đã điền sẵn với {{document}}.',
    add_income: 'Thêm thu nhập từ kinh doanh, cho thuê hoặc nguồn khác và các chi phí tương ứng.',
    claims: 'Nhập từng khoản khai từ bản tóm tắt khai thuế bên dưới.',
    submit: 'So sánh kết quả với ước tính ở đây, rồi nộp tờ khai chậm nhất ngày {{date}}.',
    pay: 'Nộp số thuế còn thiếu chậm nhất ngày {{date}}. Tiền hoàn thuế sẽ về tài khoản ngân hàng của bạn.',
    pay_bill: 'Chờ thông báo thuế và nộp chậm nhất vào ngày ghi trên đó.',
    refund: 'Tiền hoàn thuế được chuyển vào tài khoản ngân hàng của bạn.',
    keep: 'Lưu xác nhận, rồi đánh dấu tờ khai này là đã nộp.',
    kr_data: 'Từ ngày 15/1, mở dữ liệu quyết toán năm (연말정산 간소화) trên Hometax.',
    kr_add: 'Bổ sung biên lai còn thiếu, chẳng hạn như biên lai mua kính, thuê nhà hoặc quyên góp.',
    kr_employer: 'Nộp dữ liệu và tờ khai giảm trừ cho nơi làm việc đúng hạn họ quy định.',
    kr_result: 'Bạn sẽ được hoàn thuế hoặc bị trừ số thuế còn thiếu vào kỳ lương tháng 2.',
    kr_missed: 'Có khoản nào bị sót? Khai trong tờ khai tháng 5 hoặc trong vòng 5 năm.',
    us_open:
      'Mở IRS Free File hoặc phần mềm khai thuế của bạn và bắt đầu lập {{form}} cho năm {{year}}.',
    us_state: 'Hầu hết các bang có tờ khai riêng. Bạn nhớ nộp cả tờ khai đó.',
    ca_open:
      'Bắt đầu lập {{form}} cho năm {{year}} trong phần mềm {{portal}} và để phần mềm tự điền dữ liệu trên các phiếu từ {{login}}.',
    ca_quebec: 'Nộp cả tờ khai riêng của Quebec (TP-1) cho Revenu Québec cùng hạn đó.',
    it_payroll:
      'Từ tháng 7, nơi làm việc sẽ cộng tiền hoàn thuế vào lương hoặc trừ số thuế còn thiếu từ lương.',
    pt_invoices: 'Kiểm tra hóa đơn trên e-Fatura chậm nhất vào cuối tháng 2.',
    ph_substituted:
      'Bạn chỉ làm cho một nơi cả năm, đã được khấu trừ đúng số thuế, không có thu nhập khác và vợ/chồng bạn cũng vậy? Khi đó, {{document}} do nơi làm việc cấp được xem là tờ khai của bạn. Bạn không cần nộp gì thêm.',
    ph_open: 'Mở {{form}} trong bộ phần mềm {{portal}} và điền {{login}} của bạn.',
    br_parts: 'Phải nộp hơn R$100? Có thể chia tối đa 8 kỳ hằng tháng, tính lãi từ kỳ thứ hai.',
    ph_half: 'Phải nộp trên ₱2.000? Bạn có thể để đến ngày 15/10 mới nộp một nửa.',
    gb_no_return:
      'Nếu chỉ có tiền lương, bạn có thể không cần nộp tờ khai: khai chi phí công việc và ưu đãi lương hưu trực tuyến, lùi tối đa bốn năm.',
    gb_digital:
      'Nếu thu nhập từ kinh doanh và cho thuê trước chi phí vượt {{limit}} một năm, hãy dùng phần mềm cho Making Tax Digital: hạn cập nhật là 7/8, 7/11, 7/2 và 7/5.',
    nz_acc: 'ACC tự thu phí kinh doanh của bạn: khoản này không được tính ở đây.',
    id_rent:
      'Thuế 10% trên tiền thuê phải nộp chậm nhất ngày 15 của tháng sau khi bạn nhận tiền, trừ khi công ty thuê nhà của bạn đã khấu trừ.',
    vn_vat:
      'Kinh doanh hoặc cho thuê trên ₫1 tỷ một năm còn phải nộp thuế GTGT, khoản này không được tính ở đây.',
    cn_rent_monthly: 'Tiền thuê không nằm trong tờ khai này: hãy khai trong 15 ngày sau mỗi tháng.',
    tr_payroll:
      'Nộp biên lai bảo hiểm, chứng từ đóng đoàn phí công đoàn và giấy xác nhận khuyết tật cho nơi làm việc để được tính vào bảng lương hằng tháng.',
    tr_no_return:
      'Nếu chỉ làm cho một nơi và không có thu nhập từ cho thuê hay kinh doanh, bạn không cần nộp tờ khai. Thuế khấu trừ từ lương là số thuế cuối cùng.',
    ua_single_quarterly:
      'Tờ khai thuế đơn (Декларація платника єдиного податку) được nộp riêng, trong vòng 40 ngày sau mỗi quý. Tờ khai cuối cùng phải nộp chậm nhất ngày {{single}}.',
    ua_single_yearly:
      'Tờ khai thuế đơn (Декларація платника єдиного податку) được nộp riêng, mỗi năm một lần, chậm nhất ngày {{single}}.',
    nz_automatic:
      'Từ cuối tháng 5, Inland Revenue tự tính thuế cho bạn. Kiểm tra kết quả trên {{portal}}.',
    nz_other_costs:
      'Bổ sung phí bảo hiểm thu nhập, phí đại lý thuế hoặc chi phí đầu tư vào bản tính thuế đó.',
    nz_separate:
      'Khai riêng khoản quyên góp và chi phí giữ trẻ trên {{portal}}. Các khoản này được chi trả riêng, có thể khai lùi tối đa 4 năm.',
  },
  checklist: {
    document: '{{document}} năm {{year}} của từng nơi bạn làm việc.',
    statements: 'Sao kê năm về bảo hiểm, hưu trí và các khoản vay.',
    receipts: 'Biên lai và hóa đơn cho các khoản bạn khai.',
    business: 'Thu nhập và chi phí kinh doanh kèm hóa đơn.',
    rental: 'Tiền thuê đã nhận và biên lai chi phí liên quan đến bất động sản.',
    investments: 'Sao kê tiền lãi và cổ tức hằng năm.',
    keep: 'Giữ biên lai và hồ sơ trong {{years}} năm.',
  },
  questions: {
    resident: {
      title: 'Bạn có sống ở đó phần lớn thời gian trong năm {{year}} không?',
      info: 'Sống ở đó từ nửa năm trở lên thường được tính là cư trú thuế.',
    },
    marital: {
      title: 'Tình trạng hôn nhân',
    },
    disabled: {
      title: 'Bạn có giấy xác nhận khuyết tật không?',
    },
    incomeTypes: {
      title: 'Bạn kiếm thu nhập bằng cách nào?',
    },
    children: {
      title: 'Con bạn nuôi dưỡng',
    },
    hk_spouse: {
      title: 'Vợ/chồng bạn',
      info: 'Bạn được giảm trừ cho vợ/chồng nếu người đó không có lương hoặc hai bạn được tính thuế chung. Tính chung không bao giờ tốn hơn vì IRD sẽ tính riêng nếu tổng thuế thấp hơn.',
      options: {
        none: 'Không có lương',
        separate: 'Tính thuế riêng',
        joint: 'Tính thuế chung',
      },
    },
    hk_home: {
      title: 'Nhà ở của bạn',
      info: 'Tiền thuê theo hợp đồng đã đóng thuế tem được tính nếu cả hai bạn đều không sở hữu nhà ở Hồng Kông.',
      options: {
        rent: 'Tôi thuê nhà',
        loan: 'Tôi đang trả nợ vay mua nhà',
        neither: 'Không thuộc hai trường hợp trên',
      },
    },
    hk_sole_carer: {
      title: 'Bạn có phải là người chính tự chăm sóc các con không?',
      info: 'Không áp dụng nếu có thời gian trong năm bạn đã kết hôn và sống cùng vợ/chồng.',
    },
    hk_home_with_child: {
      title: 'Bạn có con sinh từ ngày 25/10/2023 sống cùng bạn không?',
      info: 'Con phải sống cùng bạn ít nhất 6 tháng trong năm. Khi đó, hạn mức tiền thuê nhà hoặc lãi vay mua nhà sẽ cao hơn.',
    },
    hk_dependants: {
      title: 'Người thân bạn chu cấp',
      info: 'Cha mẹ, ông bà hai bên sống ở Hồng Kông và chưa được ai khác khai. Nếu không sống cùng bạn, họ phải được bạn chu cấp ít nhất HK$12.000 trong năm.',
    },
    hk_insurance: {
      title: 'Bảo hiểm y tế tự nguyện (VHIS)',
      info: 'Bạn, vợ/chồng, con, cha mẹ, ông bà và anh chị em tham gia gói bảo hiểm được chứng nhận do bạn hoặc vợ/chồng đứng tên.',
    },
    vn_region: {
      title: 'Vùng lương tối thiểu nơi bạn làm việc',
      info: 'Vùng này quyết định mức tiền lương tối đa làm căn cứ đóng bảo hiểm thất nghiệp. Các thành phố lớn thường thuộc vùng I.',
    },
    vn_dependants: {
      title: 'Người phụ thuộc',
      info: 'Con dưới 18 tuổi hoặc đang theo học và có thu nhập thấp. Vợ/chồng hoặc cha mẹ ngoài độ tuổi lao động hoặc không có khả năng lao động và có thu nhập thấp. Mỗi người phụ thuộc chỉ được tính giảm trừ cho một người nộp thuế sau khi đăng ký.',
    },
    kr_spouse: {
      title: 'Vợ/chồng bạn có thu nhập thấp hoặc không có thu nhập không?',
      info: 'Thu nhập tối đa ₩1 triệu/năm hoặc tiền lương tối đa ₩5 triệu/năm. Từ năm 2027, hai mức này là ₩3 triệu và ₩7,5 triệu.',
    },
    kr_newly_wed: {
      title: 'Bạn có đăng ký kết hôn trong năm {{year}} không?',
    },
    kr_woman: {
      title: 'Bạn có phải là phụ nữ đã kết hôn hoặc là nữ chủ hộ có người phụ thuộc không?',
      info: 'Bạn được giảm trừ thêm một khoản nhỏ nếu thu nhập từ ₩30 triệu trở xuống.',
    },
    kr_expense_rate: {
      title: 'Tỷ lệ chi phí đơn giản theo mã ngành',
      info: 'Tỷ lệ 단순경비율 Hometax hiển thị cho mã của bạn; 64,1% với dịch vụ cá nhân khác. Áp dụng khi doanh thu năm trước dưới ₩36 triệu, hoặc năm đầu dưới ₩75 triệu: nếu không, nhập 0 và thêm chi phí thực tế. Khi không có lương, quyên góp từ thiện là một chi phí như vậy.',
    },
    kr_small_firm: {
      title: 'Giảm thuế thu nhập cho người làm ở doanh nghiệp nhỏ',
      info: 'Chỉ áp dụng nếu bạn đã đăng ký qua nơi làm việc. Nhóm thanh niên từ 15 đến 34 tuổi khi vào làm. Nhóm khác gồm người từ 60 tuổi, người khuyết tật hoặc người trở lại làm việc sau thời gian gián đoạn. Từ năm 2027, một số vùng giảm đến 90% cho nhóm khác, mức này không được tính ở đây.',
      options: {
        none: 'Không có',
        youth: 'Thanh niên (90%)',
        other: 'Nhóm khác (70%)',
      },
    },
    kr_children: {
      title: 'Con bạn nuôi dưỡng',
      info: 'Từ 20 tuổi trở xuống và có thu nhập thấp. Con khuyết tật được tính ở mọi độ tuổi.',
    },
    kr_dependants: {
      title: 'Người khác bạn chu cấp',
      info: 'Người thân có thu nhập thấp và chưa được ai khác khai.',
    },
    kr_home: {
      title: 'Nhà ở của bạn',
      info: 'Tiền thuê, khoản vay đặt cọc và tiền tiết kiệm mua nhà chỉ được tính nếu hộ gia đình bạn không sở hữu nhà vào ngày 31/12.',
      options: {
        rent: 'Tiền thuê nhà hằng tháng',
        jeonse: 'Thuê Jeonse, có khoản vay',
        free: 'Không có nhà, tiền thuê hay khoản vay',
        own: 'Nhà sở hữu, đang vay thế chấp',
        paid: 'Nhà sở hữu, không vay thế chấp',
      },
    },
    kr_mortgage_kind: {
      title: 'Khoản vay thế chấp của bạn',
      options: {
        both: 'Từ 15 năm, lãi suất cố định và đang trả gốc',
        one: 'Từ 15 năm, đáp ứng một trong hai điều kiện',
        neither: 'Từ 15 năm, không đáp ứng điều kiện nào',
        short: '10-15 năm, lãi suất cố định hoặc đang trả gốc',
      },
    },
    th_spouse: {
      title: 'Vợ/chồng bạn',
      info: 'Khai chung gộp hai nguồn thu nhập vào cùng một biểu thuế nên ít khi có lợi nếu cả hai đều có thu nhập.',
      options: {
        none: 'Không có thu nhập',
        separate: 'Khai riêng',
        joint: 'Có thu nhập, khai chung với tôi',
      },
    },
    th_senior: {
      title: 'Bạn đã đủ 65 tuổi hoặc có thẻ người khuyết tật không?',
    },
    th_spouse_senior: {
      title: 'Vợ/chồng bạn từ 65 tuổi trở lên, hoặc có thẻ khuyết tật?',
    },
    th_trade: {
      title: 'Bạn kinh doanh ngành gì?',
      info: 'Hầu hết các ngành được trừ chi phí theo tỷ lệ cố định mà không cần biên lai. Nếu chi phí thực tế cao hơn thì được tính theo thực tế, trừ thù lao tự do: thù lao này được trừ một nửa, tối đa ฿100.000 tính chung với tiền lương.',
      options: {
        shop: 'Bán hàng, ăn uống hoặc vận tải',
        freelance: 'Thù lao tự do hoặc hoa hồng',
        profession: 'Luật, kỹ thuật hoặc kế toán',
        medicine: 'Y khoa hoặc mỹ thuật',
        other: 'Ngành khác',
      },
    },
    th_children: {
      title: 'Con bạn nuôi dưỡng',
      info: 'Dưới 20 tuổi hoặc từ 25 tuổi trở xuống nếu đang học cao đẳng, đại học và có thu nhập dưới 30.000 baht. Khi xác định thứ tự, tính tất cả các con đã sinh.',
    },
    th_dependants: {
      title: 'Người khác bạn chu cấp',
      info: 'Cha mẹ từ 60 tuổi có thu nhập tối đa 30.000 baht, mỗi người chỉ do một con khai. Cha mẹ vợ/chồng được tính nếu vợ/chồng bạn không có thu nhập.',
    },
    jp_age: {
      title: 'Tuổi của bạn vào ngày 31/12',
    },
    jp_spouse_pay: {
      title: 'Lương cả năm của vợ/chồng',
      info: 'Lương trước thuế. Nhập 0 nếu không có. Mức giảm trừ giảm dần khi lương vượt ¥1,69 triệu và hết khi đạt ¥2,07 triệu.',
    },
    jp_spouse_70: {
      title: 'Vợ/chồng bạn đã đủ 70 tuổi chưa?',
    },
    jp_blue: {
      title: 'Bạn ghi sổ kế toán theo cách nào?',
      info: 'Tờ khai xanh cần được cơ quan thuế chấp thuận chậm nhất ngày 15/3 của năm đó. Với tiền thuê từ dưới khoảng mười phòng hoặc năm căn nhà, hãy chọn sổ sách đơn giản. Từ năm 2027, việc kinh doanh có doanh thu trên ¥10 triệu vào hai năm trước đó sẽ không được giảm trừ nếu dùng sổ sách đơn giản.',
      options: {
        white: 'Tờ khai trắng',
        simple: 'Tờ khai xanh, ghi sổ đơn giản',
        books: 'Tờ khai xanh, ghi sổ kép',
        full: 'Tờ khai xanh, ghi sổ kép và e-Tax',
        ebooks: 'Tờ khai xanh, sổ điện tử được duyệt và e-Tax',
      },
    },
    jp_pension: {
      title: 'Diện tham gia hưu trí của bạn',
      info: 'Diện này quyết định mức bạn được đóng vào iDeCo.',
      options: {
        employee: 'Người lao động',
        companyPension: 'Người lao động có chế độ hưu trí của công ty',
        civilServant: 'Công chức',
        selfEmployed: 'Người tự kinh doanh',
        spouse: 'Vợ/chồng phụ thuộc',
      },
    },
    jp_family: {
      title: 'Người thân bạn chu cấp theo độ tuổi',
      info: 'Tính đến 31/12, người thân có thu nhập tối đa ¥620.000 (lương tối đa ¥1,36 triệu). Không tính vợ/chồng.',
    },
    jp_student_pay: {
      title: 'Lương của con từ 19 đến 22 tuổi kiếm được trên mức đó',
      info: 'Bạn được giảm trừ đủ mức khi lương đến ¥1,59 triệu, và ở mức thấp hơn khi lương đến ¥1,97 triệu. Để 0 nếu không có.',
    },
    jp_disability: {
      title: 'Số người khuyết tật, tính cả bạn và gia đình',
    },
    jp_widow: {
      title: 'Bạn có phải là phụ nữ không có bạn đời sau khi chồng mất hoặc ly hôn không?',
      info: 'Sau ly hôn, chỉ áp dụng nếu bạn có người phải chu cấp.',
    },
    jp_working_student: {
      title: 'Bạn có vừa đi học vừa đi làm không?',
    },
    jp_home_loan: {
      title: 'Bạn có được giảm thuế cho khoản vay mua nhà không?',
      info: 'Áp dụng cho khoản vay từ 10 năm để mua căn nhà bạn đang ở, nếu bạn chuyển vào ở trong 10 năm gần đây, hoặc 13 năm với một số trường hợp.',
      options: {
        none: 'Không',
        since2022: 'Chuyển vào ở từ năm 2022',
        before2022: 'Chuyển vào ở năm 2021 trở về trước',
      },
    },
    jp_loan_limit: {
      title: 'Hạn mức vay cho nhà của bạn',
      info: 'Xem trên giấy chứng nhận giảm thuế. Nếu chuyển vào ở trong năm 2026, hạn mức là ¥45 triệu cho nhà mới được chứng nhận, ¥35 triệu cho ZEH, ¥20 triệu cho nhà đạt chuẩn năng lượng. Gia đình trẻ được hưởng mức cao hơn.',
    },
    tw_married: {
      title: 'Bạn đã kết hôn chưa?',
      info: 'Vợ chồng nộp một tờ khai. Ứng dụng chọn cách tính cả hai nguồn thu nhập sao cho thuế thấp nhất.',
    },
    tw_cost_rate: {
      title: 'Tỷ lệ chi phí làm tự do',
      info: 'Nếu không ghi sổ, chi phí được tính theo tỷ lệ chuẩn, 20% cho lập trình viên và hầu hết đại lý, 26% cho đại lý bảo hiểm, 30% cho luật sư, 35% cho kế toán, 45% cho nghệ sĩ biểu diễn. Nếu chi phí thực tế cao hơn thì tính theo thực tế. Với cửa hàng nhỏ, hãy nhập mức lợi nhuận do cơ quan thuế ấn định vào mục thu nhập khác.',
    },
    tw_seniors: {
      title: 'Có mấy người từ 70 tuổi trở lên?',
      info: 'Chỉ tính bạn và vợ/chồng. Cha mẹ và ông bà được tính ở bên dưới.',
    },
    tw_rents: {
      title: 'Bạn có thuê nhà để ở không?',
      info: 'Hộ gia đình không được sở hữu nhà, trừ khi bạn thuê nhà ở nơi khác để làm việc, học tập hoặc chữa bệnh. Tiền thuê không còn được tính khi có thu nhập nào bị đánh thuế 20% hoặc cổ tức bị đánh thuế 28%.',
    },
    tw_dependants: {
      title: 'Người khác trong hộ',
      info: 'Cha mẹ từ 60 tuổi và anh chị em chưa thành niên, đang đi học hoặc không có khả năng lao động.',
    },
    gb_scotland: {
      title: 'Nhà ở chính của bạn có ở Scotland không?',
    },
    gb_marriage: {
      title: 'Marriage Allowance',
      info: 'Người kiếm ít hơn, thu nhập tối đa £12.570, có thể chuyển £1.260 tiền giảm trừ cho vợ/chồng hoặc bạn đời có đăng ký chịu thuế suất cơ bản.',
      options: {
        none: 'Không sử dụng',
        get: 'Tôi nhận',
        give: 'Tôi chuyển cho bạn đời',
      },
    },
    gb_blind: {
      title: 'Bạn có đăng ký là người khiếm thị nặng không?',
      info: 'Ở Scotland và Bắc Ireland, hãy chọn Có nếu bạn không thể làm công việc cần đến thị lực.',
    },
    gb_pensioner: {
      title: 'Ngày 6/4/{{year}}, bạn đã qua tuổi hưởng State Pension chưa?',
    },
    gb_child_benefit: {
      title: 'Con mà bạn nhận Child Benefit',
    },
    gb_higher_earner: {
      title: 'Bạn có thu nhập cao hơn bạn đời không?',
      info: 'Khi thu nhập vượt £60.000, người kiếm nhiều hơn trong hai bạn phải hoàn trả một phần Child Benefit. Chọn Có nếu bạn sống một mình.',
    },
    age: {
      title: 'Tuổi của bạn vào cuối năm {{year}}',
    },
    ie_status: {
      title: 'Bạn được tính thuế thế nào?',
      info: 'Vợ chồng và các cặp có đăng ký quan hệ bạn đời thường được tính thuế chung trên thu nhập của cả hai.',
      options: {
        single: 'Độc thân',
        joint: 'Chung với vợ/chồng',
        widowed: 'Góa',
      },
    },
    ie_landlord: {
      title: 'Bạn có được hưởng Rental Income Relief không?',
      info: 'Áp dụng cho nhà cho thuê đã đăng ký với RTB và được bạn tiếp tục cho thuê trong 4 năm.',
    },
    ie_side_income: {
      title:
        'Thu nhập ngoài lương của bạn có trên €5.000 sau chi phí, hoặc €30.000 trước chi phí không?',
      info: 'Nếu có, bạn nộp Form 11. Dưới mức đó, Revenue thu thuế qua các khoản giảm thuế của bạn.',
    },
    ie_spouse_welfare: {
      title: 'Lương hưu nhà nước hoặc phúc lợi khác chịu thuế của vợ/chồng bạn',
    },
    ie_spouse_card: {
      title: 'Vợ/chồng bạn từ 70 tuổi trở lên, hoặc có thẻ y tế đầy đủ?',
    },
    ie_medical_card: {
      title: 'Bạn có thẻ y tế toàn diện không?',
      info: 'Thẻ này giúp giảm USC nếu thu nhập của bạn từ €60.000 trở xuống.',
    },
    ie_home_carer: {
      title: 'Một trong hai bạn có chăm sóc ai tại nhà không?',
      info: 'Chăm sóc trẻ em, người từ 65 tuổi hoặc người mất khả năng lao động, không tính vợ/chồng. Người chăm sóc có thu nhập thấp.',
    },
    ie_single_parent: {
      title: 'Bạn có một mình nuôi con không?',
      info: 'Con sống cùng bạn hơn nửa năm và bạn không sống cùng bạn đời.',
    },
    ie_people: {
      title: 'Bạn thuộc những trường hợp nào?',
    },
    us_resident: {
      title: 'Bạn có phải là công dân, người có thẻ xanh hoặc cư dân Hoa Kỳ không?',
      info: 'Công dân và người có thẻ xanh phải khai thuế dù sống ở đâu.',
    },
    us_spouse_plan: {
      title: 'Vợ/chồng bạn có chương trình hưu trí tại nơi làm việc không?',
      info: 'Nếu hai người khai riêng và sống riêng cả năm, hãy chọn Không.',
    },
    us_under_24: {
      title: 'Bạn có dưới 24 tuổi không?',
      info: 'Nếu dưới 24 tuổi, bạn hiếm khi được hoàn phần giảm thuế đại học vượt quá số thuế của mình.',
    },
    us_status: {
      title: 'Tình trạng khai thuế',
      info: 'Chủ hộ: chưa kết hôn và chi hơn một nửa chi phí cho nhà ở chung với con hoặc người thân. Người góa bụa có con có thể chọn Khai chung trong hai năm. Khai riêng: nếu vợ/chồng bạn khai chi tiết các khoản trừ, bạn không có mức giảm trừ tiêu chuẩn.',
      options: {
        single: 'Độc thân',
        joint: 'Đã kết hôn, khai chung',
        head: 'Chủ hộ',
        separate: 'Đã kết hôn, khai riêng',
      },
    },
    us_age: {
      title: 'Tuổi của bạn vào ngày 31/12',
    },
    us_work_plan: {
      title: 'Bạn có tham gia chương trình hưu trí tại nơi làm việc không?',
      info: 'Xem ô 13 trên W-2. Nếu có, mức giảm trừ IRA sẽ thấp hơn khi thu nhập cao.',
    },
    us_hsa: {
      title: 'Tài khoản tiết kiệm y tế (HSA)',
      info: 'Đi kèm gói bảo hiểm y tế có mức tự chi trả ban đầu cao cho bạn hoặc gia đình.',
      options: {
        none: 'Không có',
        self: 'Bảo hiểm cho tôi',
        family: 'Bảo hiểm cho gia đình tôi',
      },
    },
    au_resident: {
      title: 'Bạn có phải là đối tượng cư trú thuế tại Úc không?',
      info: 'Sống ở Úc từ 6 tháng thường được tính. Nếu có thị thực kết hợp du lịch và làm việc (417 hoặc 462), chọn Không vì áp dụng thuế suất khác.',
    },
    au_age: {
      title: 'Tuổi của bạn vào ngày 30/6',
    },
    au_new_rental: {
      title: 'Bạn có mua nhà cho thuê sau ngày 12/5/2026 không?',
      info: 'Từ năm 2027-28, khoản lỗ chỉ được trừ vào tiền cho thuê, trừ khi đó là nhà mới xây.',
    },
    au_medicare: {
      title: 'Bạn có được hưởng Medicare không?',
      info: 'Hầu hết người có thị thực tạm thời không được hưởng. Khi Services Australia xác nhận, họ không phải đóng Medicare.',
    },
    au_study_loan: {
      title: 'Dư nợ vay học tập',
      info: 'HELP, VSL và các khoản vay học tập khác trên tài khoản ATO. Để 0 nếu không có.',
    },
    au_partner: {
      title: 'Bạn có bạn đời vào ngày 30/6 không?',
      info: 'Đã kết hôn hoặc sống chung. Thu nhập của bạn đời ảnh hưởng đến khoản đóng Medicare và một số khoản giảm thuế.',
    },
    au_partner_income: {
      title: 'Thu nhập chịu thuế của bạn đời',
    },
    au_family: {
      title: 'Gia đình và bảo hiểm y tế',
    },
    au_unused_super: {
      title: 'Hạn mức đóng super còn dư từ các năm trước',
      info: 'Xem trên myGov. Chỉ áp dụng nếu số dư super của bạn dưới $500.000 vào cuối tháng 6 vừa qua.',
    },
    au_zone: {
      title: 'Bạn có sống ở vùng sâu vùng xa không?',
      info: 'Nơi bạn thường trú hơn nửa năm. Tra danh sách của ATO để biết bạn thuộc vùng nào.',
      options: {
        none: 'Không',
        a: 'Vùng A',
        b: 'Vùng B',
        special: 'Khu vực đặc biệt',
      },
    },
    ca_province: {
      title: 'Tỉnh cư trú vào ngày 31/12',
      info: 'Quyết định thuế tỉnh bang của bạn. Quebec có tờ khai riêng (TP-1), nên với Quebec phần này chỉ gồm tờ khai liên bang. Ở Alberta, Quebec và Nunavut, trợ cấp người lao động có mức riêng, không được tính ở đây.',
    },
    ca_age: {
      title: 'Tuổi của bạn vào ngày 31/12',
    },
    ca_pension: {
      title: 'Bạn có nhận lương hưu tư nhân hoặc tiền từ RRIF không?',
      info: 'Khai ở mục thu nhập khác. Trước 65 tuổi, chỉ lương hưu trọn đời từ quỹ hưu trí của chủ lao động được tính.',
    },
    ca_student: {
      title: 'Bạn có học toàn thời gian từ 13 tuần trở lên không?',
      info: 'Sinh viên toàn thời gian không có con không được hưởng trợ cấp người lao động.',
    },
    ca_disabled: {
      title: 'Bạn đã được duyệt giảm thuế do khuyết tật (T2201) chưa?',
    },
    ca_partner: {
      title: 'Bạn có vợ/chồng hoặc bạn đời chung sống như vợ chồng không?',
    },
    ca_partner_income: {
      title: 'Thu nhập ròng của bạn đời',
      info: 'Dòng 23600 trên tờ khai của người đó. Nhập 0 nếu không có.',
    },
    ca_partner_work: {
      title: 'Thu nhập từ công việc của bạn đời',
      info: 'Chỉ gồm tiền lương và lợi nhuận. Khoản này được tính cho trợ cấp người lao động.',
    },
    ca_children: {
      title: 'Con sống cùng bạn',
    },
    ca_rrsp_limit: {
      title: 'Hạn mức giảm trừ RRSP',
      info: 'Xem thông báo tính thuế gần nhất. Nếu để 0, ứng dụng tính theo lương năm nay.',
    },
    ca_fhsa_room: {
      title: 'Hạn mức FHSA còn dư từ năm trước',
      info: 'Phần này được cộng vào hạn mức năm nay. Để 0 nếu bạn mở tài khoản năm nay.',
    },
    ca_first_home: {
      title: 'Bạn có mua căn nhà đầu tiên trong năm {{year}} không?',
      info: 'Bạn và bạn đời đều không ở nhà riêng trong năm nay và bốn năm trước đó.',
    },
    de_status: {
      title: 'Bạn khai thuế theo cách nào?',
      info: 'Vợ chồng và các cặp có đăng ký quan hệ bạn đời thường nộp ít thuế hơn khi khai chung (Zusammenveranlagung).',
      options: {
        single: 'Khai riêng',
        joint: 'Khai chung với vợ/chồng',
      },
    },
    de_hebesatz: {
      title: 'Thuế suất thương mại của thị trấn bạn (Hebesatz)',
      info: 'Ghi trên thông báo thuế thương mại của bạn, ví dụ 400%. Để 0 với nghề tự do vì không phải nộp.',
    },
    de_turned_64: {
      title: 'Bạn tròn 64 tuổi vào năm nào?',
      options: {
        no: 'Chưa, hoặc trong năm nay',
      },
    },
    de_spouse_turned_64: {
      title: 'Vợ/chồng bạn tròn 64 tuổi vào năm nào?',
      options: {
        no: 'Chưa, hoặc trong năm nay',
      },
    },
    de_church: {
      title: 'Bạn có đóng thuế nhà thờ không?',
      options: {
        none: 'Không',
        south: 'Có, ở Bavaria hoặc Baden-Württemberg',
        other: 'Có, ở bang khác',
      },
    },
    de_disability: {
      title: 'Mức độ khuyết tật',
      info: 'Xem mức ghi trên thông báo. Người không tự phục vụ được hoặc người mù có ký hiệu H, Bl hoặc TBl, hoặc cấp độ chăm sóc 4 hay 5.',
      options: {
        none: 'Không có',
        helpless: 'Không tự phục vụ được hoặc mù',
      },
    },
    de_private_health: {
      title: 'Bảo hiểm y tế tư nhân',
    },
    de_benefits: {
      title: 'Trợ cấp chăm con, thất nghiệp hoặc ốm đau đã nhận',
      info: 'Elterngeld, Arbeitslosengeld, Kurzarbeitergeld hoặc Krankengeld. Các khoản này được miễn thuế nhưng làm tăng thuế suất của phần thu nhập còn lại.',
    },
    de_family: {
      title: 'Người thân bạn chu cấp',
    },
    de_single_parent: {
      title: 'Bạn có nuôi con mà không có người lớn nào khác sống cùng không?',
    },
    de_carer: {
      title: 'Bạn có chăm sóc người thân tại nhà mà không nhận thù lao không?',
      info: 'Cấp độ chăm sóc (Pflegegrad) của người bạn chăm sóc.',
      options: {
        none: 'Không',
      },
    },
    fr_status: {
      title: 'Tình trạng hôn nhân',
      info: 'Các cặp chưa kết hôn và không có PACS phải khai riêng.',
      options: {
        single: 'Độc thân hoặc đã ly hôn',
        couple: 'Đã kết hôn hoặc có PACS',
        widowed: 'Góa',
      },
    },
    fr_trade: {
      title: 'Bạn kinh doanh ngành gì?',
      info: 'Doanh nghiệp siêu nhỏ chịu thuế trên một tỷ lệ doanh thu cố định, bất kể chi phí thực tế.',
      options: {
        goods: 'Bán hàng hóa',
        services: 'Dịch vụ',
        professions: 'Hành nghề tự do',
        books: 'Chi phí thực tế (régime réel)',
      },
    },
    fr_maintenance_received: {
      title: 'Tiền cấp dưỡng bạn nhận',
      info: 'Trong thu nhập khác của bạn, phần nhận dưới dạng pension alimentaire. Mức sàn của khoản mười phần trăm chỉ áp dụng cho lương hưu.',
    },
    fr_first_hire: {
      title: 'Đây có phải năm đầu bạn tự thuê người giúp việc tại nhà?',
      info: 'Nếu có, được tính thêm €3.000.',
    },
    fr_letting: {
      title: 'Tiền cho thuê của bạn được tính thuế thế nào?',
      info: 'Thuế tính trên một tỷ lệ tiền thuê cố định, bất kể chi phí thực tế. Áp dụng cho tiền thuê tối đa €15.000/năm với nhà không có nội thất, €83.600/năm với nhà có nội thất.',
      options: {
        bare: 'Không có nội thất, micro-foncier',
        furnished: 'Có nội thất, micro-BIC',
        books: 'Không nội thất, chi phí thực tế (régime réel)',
        furnishedBooks: 'Có nội thất, chi phí thực tế (régime réel)',
      },
    },
    fr_home: {
      title: 'Bạn sống ở đâu?',
      options: {
        mainland: 'Pháp lục địa hoặc Corsica',
      },
    },
    fr_family: {
      title: 'Thành viên trong hộ',
      info: 'Con dưới 18 tuổi hoặc sinh viên từ 25 tuổi trở xuống nếu khai cùng bạn.',
    },
    fr_lone_parent: {
      title: 'Bạn có sống một mình với các con không?',
      info: 'Không sống cùng bạn đời vào ngày 1/1 (ô T).',
    },
    fr_low_tax: {
      title: 'Năm 2025 bạn có nhận lương hưu và thuế năm đó dưới €61 không?',
      info: 'Nếu có, khoản giảm trừ 10% cho lương hưu vẫn giữ hạn mức cũ cao hơn trong năm 2026.',
    },
    fr_raised_alone: {
      title: 'Bạn từng một mình nuôi con trong 5 năm chưa?',
      info: 'Và hiện đang sống một mình (ô L).',
    },
    fr_plan_ceiling: {
      title: 'Hạn mức tiết kiệm hưu trí',
      info: 'Mục “Plafond épargne retraite” trên thông báo thuế gần nhất. Nếu để 0, ứng dụng tính theo lương năm nay.',
    },
    nl_pensioner: {
      title: 'Bạn đã đến tuổi hưởng lương hưu nhà nước (AOW) chưa?',
      info: '67 tuổi trong năm này. Chọn Có từ năm sau sinh nhật của bạn; trong chính năm đó bạn còn được tín dụng thuế cho người cao tuổi, không tính ở đây.',
    },
    nl_hours: {
      title: 'Bạn có dành 1.225 giờ mỗi năm cho việc kinh doanh không?',
      info: 'Người mới kinh doanh phải có ít nhất một năm không kinh doanh trong 5 năm qua và trước đây chỉ khai khoản này tối đa 2 lần.',
      options: {
        no: 'Không',
        yes: 'Có',
        starter: 'Có, tôi mới kinh doanh',
      },
    },
    nl_home_value: {
      title: 'Giá trị nhà bạn sở hữu (WOZ)',
      info: 'Xem thông báo hằng năm của chính quyền địa phương. Để 0 nếu bạn thuê nhà.',
    },
    nl_annuity_room: {
      title: 'Hạn mức đóng niên kim (jaarruimte)',
      info: 'Lấy từ công cụ tính của Belastingdienst. Nếu là 0, mức này bằng 30% thu nhập của bạn vượt một ngưỡng nhất định; nếu có lương hưu từ nơi làm việc, hạn mức của bạn nhỏ hơn. Cộng thêm hạn mức chưa dùng của các năm trước (reserveringsruimte).',
    },
    nl_born_1945: {
      title: 'Bạn sinh trước năm 1946?',
    },
    nl_partner_pensioner: {
      title: 'Bạn đời của bạn đã đến tuổi nhận lương hưu nhà nước (AOW) chưa?',
    },
    nl_partner: {
      title: 'Bạn có bạn đời theo quy định thuế không?',
      info: 'Vợ/chồng hoặc người cùng địa chỉ với bạn và có chung con, nhà, di chúc hoặc chế độ hưu trí với bạn.',
    },
    nl_partner_income: {
      title: 'Thu nhập năm của bạn đời',
    },
    pl_partner_pay: {
      title: 'Lương cả năm của bạn đời',
      info: 'Trước thuế và các khoản đóng góp.',
    },
    nl_lower_earner: {
      title: 'Thu nhập từ công việc của bạn thấp hơn bạn đời?',
      info: 'Khi đó tín dụng thuế cho cha mẹ đi làm thuộc về bạn. Nếu thu nhập bằng nhau, khoản này thuộc về người lớn tuổi hơn.',
    },
    nl_young_child: {
      title: 'Bạn có con dưới 12 tuổi sống cùng không?',
      info: 'Con sinh sau ngày đầu năm cách đây 12 năm và sống cùng địa chỉ với bạn ít nhất 6 tháng.',
    },
    es_region: {
      title: 'Vùng cư trú vào ngày 31/12',
      info: 'Một nửa số thuế thuộc về vùng của bạn. Navarra và xứ Basque có thuế riêng mà ứng dụng chưa hỗ trợ.',
    },
    es_filing: {
      title: 'Bạn khai thuế theo cách nào?',
      info: 'Khai chung thường có lợi khi một trong hai bạn có ít hoặc không có thu nhập.',
      options: {
        single: 'Khai riêng',
        joint: 'Khai chung với vợ/chồng',
        parent: 'Khai cùng con với tư cách cha/mẹ đơn thân',
      },
    },
    es_letting: {
      title: 'Hợp đồng cho thuê',
      info: 'Một phần lợi nhuận từ việc cho thuê nhà để ở được miễn thuế. Mức miễn cao hơn nếu giảm tiền thuê hoặc cho người trẻ thuê ở khu vực khan hiếm nhà ở.',
      options: {
        before: 'Ký trước ngày 26/5/2023',
        since: 'Ký từ ngày đó trở đi',
        none: 'Cho thuê không nhằm mục đích để ở',
      },
    },
    es_family: {
      title: 'Người thân sống cùng bạn',
      info: 'Thu nhập tối đa €8.000. Con dưới 25 tuổi hoặc con khuyết tật ở mọi độ tuổi.',
    },
    es_halves: {
      title: 'Cha hoặc mẹ còn lại có cùng khai các con không?',
      info: 'Nếu khai riêng, mỗi người được hưởng một nửa.',
    },
    es_mother: {
      title: 'Bạn có phải là mẹ tham gia bảo hiểm từ khi sinh con không?',
      info: 'Tham gia bảo hiểm xã hội ít nhất 30 ngày hoặc đang hưởng trợ cấp khi sinh con.',
    },
    es_large_family: {
      title: 'Chứng nhận gia đình đông con',
      options: {
        none: 'Không có',
        general: 'Diện thông thường',
        special: 'Diện đặc biệt',
      },
    },
    it_region: {
      title: 'Vùng cư trú vào ngày 1/1',
    },
    it_town_rate: {
      title: 'Tỷ lệ phụ thu tại địa phương bạn',
      info: 'Xem mục “Addizionale comunale” trên phiếu lương hoặc trang web của Bộ Tài chính. Hầu hết các địa phương thu 0,8%.',
    },
    it_town_free: {
      title: 'Ngưỡng thu nhập miễn phụ thu địa phương',
      info: 'Dưới ngưỡng này, địa phương không thu phụ thu. Trên ngưỡng này, phụ thu tính trên toàn bộ thu nhập. Nhập 0 nếu không có ngưỡng.',
    },
    pension_as_pay: {
      title: 'Bạn nhận lương hưu thay cho lương?',
      info: 'Nhập lương hưu vào mục lương.',
    },
    it_regime: {
      title: 'Thu nhập kinh doanh của bạn được tính thuế thế nào?',
      info: 'Thông thường: tính trên doanh thu trừ chi phí. Chế độ thuế suất cố định (regime forfettario) tính 15%, hoặc 5% trong năm năm đầu của doanh nghiệp mới.',
      options: {
        ordinary: 'Thông thường, làm nghề tự do',
        trade: 'Thông thường, làm cửa hàng hoặc ngành buôn bán khác',
        flat15: 'Thuế suất cố định 15%',
        flat5: 'Thuế suất cố định 5%',
      },
    },
    it_coefficient: {
      title: 'Tỷ lệ lợi nhuận theo ngành',
      info: 'Phần doanh thu chịu thuế theo chế độ thuế suất cố định là 78% cho người hành nghề chuyên môn, 40% cho thương mại và ăn uống, 67% cho hầu hết các ngành khác.',
    },
    it_letting: {
      title: 'Tiền cho thuê của bạn được tính thuế thế nào?',
      options: {
        flat: 'Thuế suất cố định (cedolare secca)',
        agreed: 'Thuế suất cố định, giá thuê theo thỏa ước',
        ordinary: 'Tính cùng thu nhập khác',
      },
    },
    it_tenant: {
      title: 'Bạn có thuê nhà ở chính không?',
      info: 'Chuyển nhà vì công việc áp dụng cho người lao động chuyển sang vùng khác cách hơn 100 km trong 3 năm qua. Người thuê trẻ từ 20 đến 30 tuổi được tính trong 4 năm đầu.',
      options: {
        none: 'Không',
        free: 'Có, theo giá thị trường',
        agreed: 'Có, theo giá thỏa ước',
        moved: 'Có, tôi chuyển nhà vì công việc',
        young: 'Có, tôi thuộc diện người thuê trẻ',
      },
    },
    it_tenant_rent: {
      title: 'Tiền thuê nhà bạn trả trong một năm',
    },
    it_before_2025: {
      title: 'Khoản nào có từ trước năm 2025?',
      info: 'Với thu nhập trên €75.000, các khoản này vẫn nằm ngoài giới hạn chi phí. Tiền sửa nhà trả trước năm 2025 được hoàn lại một nửa với bất kỳ căn nhà nào.',
      options: {
        mortgage: 'Khoản vay mua nhà của bạn',
        insurance: 'Bảo hiểm nhân thọ hoặc tai nạn của bạn',
        renovation: 'Tiền bạn đã trả để sửa nhà',
      },
    },
    it_spouse: {
      title: 'Vợ/chồng bạn có thu nhập từ €2.840,51 trở xuống không?',
    },
    it_family: {
      title: 'Người thân bạn chu cấp',
      info: 'Con có thu nhập đến €4.000 cho đến 24 tuổi, hoặc đến €2.840,51 sau tuổi đó. Con khuyết tật từ 30 tuổi trở lên được tính cùng con từ 21 đến 29 tuổi. Cha mẹ sống cùng bạn và có thu nhập thấp. Người thân ở nước ngoài chỉ được tính với công dân EU hoặc EEA.',
    },
    it_whole: {
      title: 'Bạn có khai toàn bộ mức giảm trừ cho con không?',
      info: 'Cha mẹ chia đôi hoặc người có thu nhập cao hơn khai toàn bộ.',
    },
    pt_place: {
      title: 'Bạn sống ở đâu?',
      options: {
        mainland: 'Bồ Đào Nha lục địa',
      },
    },
    pt_town_rate: {
      title: 'Phần thuế địa phương bạn giữ lại',
      info: 'Địa phương giữ tối đa 5% và có thể hoàn lại một phần. Xem tỷ lệ trên Portal das Finanças. Nếu là 5% thì không được hoàn.',
    },
    pt_filing: {
      title: 'Bạn khai thuế theo cách nào?',
      info: 'Mỗi năm, các cặp đôi có thể chọn khai chung hoặc riêng.',
      options: {
        single: 'Độc thân',
        joint: 'Khai chung với vợ/chồng',
        separate: 'Đã kết hôn, khai riêng',
      },
    },
    pt_age: {
      title: 'Tuổi của bạn vào ngày 1/1',
    },
    pt_jovem: {
      title: 'IRS Jovem',
      info: 'Đến 35 tuổi và không nằm trong tờ khai của cha mẹ. Đếm các năm bạn có thu nhập từ công việc của riêng mình. Không áp dụng cùng các chế độ cho người chuyển đến Bồ Đào Nha.',
      options: {
        none: 'Không',
        first: 'Năm đầu',
        second: 'Năm thứ 2 đến thứ 4',
        fifth: 'Năm thứ 5 đến thứ 7',
        eighth: 'Năm thứ 8 đến thứ 10',
      },
    },
    pt_trade: {
      title: 'Bạn kinh doanh ngành gì?',
      options: {
        professions: 'Nghề trong danh mục',
        services: 'Dịch vụ khác',
        sales: 'Bán hàng, ăn uống hoặc khách sạn',
      },
    },
    pt_started: {
      title: 'Bạn hoạt động được bao nhiêu năm?',
      options: {
        first: 'Năm đầu',
        second: 'Năm thứ 2',
        later: 'Từ năm thứ 3',
      },
    },
    pt_lease: {
      title: 'Bạn cho thuê gì?',
      options: {
        moderate: 'Nhà ở, tối đa €2.300/tháng',
        usual: 'Nhà ở, giá thuê khác',
        five: 'Nhà ở, hợp đồng từ 5 năm',
        ten: 'Nhà ở, hợp đồng từ 10 năm',
        twenty: 'Nhà ở, hợp đồng từ 20 năm',
        other: 'Bất động sản khác ngoài nhà ở',
      },
    },
    pt_disability: {
      title: 'Mức khuyết tật được chứng nhận',
      options: {
        none: 'Không có hoặc dưới 60%',
      },
    },
    pt_spouse_disability: {
      title: 'Mức khuyết tật được chứng nhận của vợ/chồng',
      options: {
        none: 'Không có hoặc dưới 60%',
      },
    },
    pt_family: {
      title: 'Thành viên trong hộ',
      info: 'Con từ 25 tuổi trở xuống có thu nhập không quá lương tối thiểu. Cha mẹ sống cùng bạn và hưởng lương hưu tối thiểu.',
    },
    pt_lone_parent: {
      title: 'Bạn có phải là cha/mẹ đơn thân nuôi con không?',
    },
    id_method: {
      title: 'Thu nhập kinh doanh của bạn được tính thuế thế nào?',
      info: 'Norma và mức thuế 0,5% áp dụng cho doanh thu tối đa Rp4,8 tỷ/năm. Để dùng Norma, bạn phải báo cho DJP chậm nhất ngày 31/3 cùng năm. Thuế 0,5% tính trên phần doanh thu vượt Rp500 triệu, dành cho cửa hàng nhỏ và hộ kinh doanh, không áp dụng cho người hành nghề chuyên môn.',
      options: {
        norma: 'Norma, tỷ lệ lợi nhuận cố định',
        books: 'Theo sổ sách, lấy thu nhập trừ chi phí',
        final: 'Thuế kinh doanh nhỏ 0,5%',
      },
    },
    id_norma: {
      title: 'Tỷ lệ Norma cho nghề của bạn',
      info: 'DJP quy định tỷ lệ lợi nhuận theo nghề và thành phố, 50% cho hầu hết các nghề chuyên môn, khoảng 30% cho thiết kế và giảng dạy.',
    },
    id_family: {
      title: 'Người phụ thuộc vào ngày 1/1',
      info: 'Tối đa 3 người gồm con, cha mẹ hoặc cha mẹ vợ/chồng không có thu nhập. Không tính anh chị em.',
    },
    ph_job: {
      title: 'Công việc của bạn',
      options: {
        private: 'Công ty tư nhân',
        government: 'Cơ quan nhà nước',
        minimum: 'Hưởng lương tối thiểu',
      },
    },
    ph_regime: {
      title: 'Thu nhập kinh doanh của bạn được tính thuế thế nào?',
      info: 'Chọn trong quý đầu và áp dụng cả năm. Nếu doanh thu trên ₱3 triệu, mức 8% không áp dụng mà áp dụng thuế suất thông thường: khi đó hãy chọn “Chi phí theo từng khoản”. Với hai cách còn lại, bạn còn phải nộp thuế theo tỷ lệ 3% mỗi quý, trừ khi đã đăng ký thuế GTGT. Nhà cho thuê đến ₱15.000 một tháng được miễn khoản này.',
      options: {
        eight: '8% doanh thu',
        standard: 'Giảm trừ tiêu chuẩn 40% doanh thu',
        itemised: 'Chi phí theo từng khoản',
      },
    },
    pl_relief: {
      title: 'Bạn có được miễn thuế một phần lương không?',
      info: 'Miễn thuế tối đa 85.528 zł tiền lương nếu bạn dưới 26 tuổi, trong 4 năm sau khi về Ba Lan sinh sống, có từ 4 con hoặc vẫn làm việc sau tuổi nghỉ hưu mà chưa nhận lương hưu.',
      options: {
        none: 'Không',
        youth: 'Tôi dưới 26 tuổi',
        return: 'Tôi đã về Ba Lan sinh sống',
        large: 'Tôi có từ 4 con',
        senior: 'Tôi vẫn làm việc sau tuổi nghỉ hưu',
      },
    },
    pl_commutes: {
      title: 'Bạn có sống ở địa phương khác nơi làm việc không?',
      info: 'Bạn không nhận phụ cấp cho việc này từ nơi làm việc.',
    },
    pl_several_jobs: {
      title: 'Bạn có làm cho hơn một nơi cùng lúc không?',
    },
    pl_regime: {
      title: 'Thu nhập kinh doanh của bạn được tính thuế thế nào?',
      options: {
        scale: 'Theo biểu thuế 12% và 32%',
        flat: 'Thuế suất cố định 19%',
        lump: 'Thuế khoán trên doanh thu (ryczałt)',
      },
    },
    pl_lump_rate: {
      title: 'Thuế suất ryczałt của bạn',
      info: '8,5% cho hầu hết dịch vụ, 12% cho công nghệ thông tin, 3% cho thương mại, tối đa 17% cho nghề chuyên môn.',
    },
    pl_disabled: {
      title: 'Bạn hoặc người bạn chu cấp có giấy xác nhận khuyết tật không?',
      info: 'Hoặc đang hưởng trợ cấp khuyết tật. Bạn có thể khai cho vợ/chồng, cha mẹ hoặc anh chị em có thu nhập thấp. Trường hợp của con được tính ở bên dưới.',
    },
    pl_filing: {
      title: 'Bạn khai thuế theo cách nào?',
      info: 'Nếu kinh doanh chịu thuế 19% hoặc theo ryczałt, bạn không được chọn cách khai chung nào.',
      options: {
        single: 'Khai riêng',
        joint: 'Khai chung với vợ/chồng',
        parent: 'Khai với tư cách cha/mẹ đơn thân',
      },
    },
    pl_married: {
      title: 'Bạn đã kết hôn suốt cả năm?',
      info: 'Với một con, thu nhập của cả hai vợ chồng quyết định mức giảm trừ cho con.',
    },
    pl_children: {
      title: 'Con bạn khai giảm trừ',
      info: 'Con dưới 18 tuổi hoặc đang đi học, dưới 25 tuổi và có thu nhập thấp. Cha mẹ tùy ý chia khoản giảm trừ.',
    },
    se_town_rate: {
      title: 'Thuế suất địa phương',
      info: 'Tổng thuế suất của địa phương và vùng nơi bạn sống vào ngày 1/11 năm trước. Mức trung bình là 32,38%.',
    },
    se_church_rate: {
      title: 'Phí nhà thờ',
      info: 'Khoảng 1% cho thành viên Church of Sweden. Để 0 nếu bạn không phải thành viên.',
    },
    se_senior: {
      title: 'Bạn sinh năm 1959 trở về trước phải không?',
    },
    se_benefits: {
      title: 'Trợ cấp ốm đau, chăm con hoặc thất nghiệp',
      info: 'Số tiền trước thuế mà Försäkringskassan hoặc a-kassa của bạn đã trả cho bạn trong năm.',
    },
    se_work_pension: {
      title: 'Nơi làm việc có đóng quỹ hưu trí cho bạn không?',
      info: 'Tiền bạn tự tiết kiệm hưu trí chỉ được tính khi nơi làm việc không đóng, hoặc khi trích từ lợi nhuận kinh doanh.',
    },
    se_house_fee: {
      title: 'Phí bất động sản của nhà bạn',
      info: 'Phần phí của bạn trên tờ khai điền sẵn. Để 0 nếu ở căn hộ.',
    },
    se_place: {
      title: 'Bạn sống ở đâu?',
      info: 'Phí mai táng ở Stockholm thấp hơn. Một số địa phương phía bắc và trong nội địa được giảm thuế theo vùng: xem danh sách của Skatteverket.',
      options: {
        elsewhere: 'Nơi khác ở Thụy Điển',
        stockholm: 'Thành phố Stockholm',
        north: 'Địa phương được giảm thuế theo vùng',
      },
    },
    no_resident: {
      title: 'Bạn có được tính thuế theo diện cư trú không?',
      info: 'Sống ở Na Uy hơn nửa năm thường được tính. Nếu theo chế độ PAYE 25% cho lao động nước ngoài, chọn Không vì bạn không cần nộp tờ khai và không có khoản nào để khai.',
    },
    no_north: {
      title: 'Bạn có sống ở Finnmark hoặc Nord-Troms không?',
      info: 'Vào ngày 1/1, bạn sống ở Finnmark, Karlsøy, Kvænangen, Kåfjord, Lyngen, Nordreisa, Skjervøy hoặc Storfjord.',
    },
    no_drawn: {
      title: 'Bạn có được chọn tham gia thí điểm giảm trừ cho người đi làm không?',
      info: 'Chương trình “Arbeidsfradrag for unge” chọn ngẫu nhiên một số người sinh từ năm 1991 đến 2006. Skatteetaten sẽ thông báo cho bạn.',
    },
    no_state_pension: {
      title: 'Bạn có nhận lương hưu nhà nước không?',
      info: 'Lương hưu từ Nav (alderspensjon) hoặc AFP dành cho công chức.',
    },
    no_family: {
      title: 'Con sống cùng bạn',
    },
    no_halves: {
      title: 'Bạn có chia khoản giảm trừ chi phí giữ trẻ không?',
      info: 'Cha mẹ sống cùng nhau dùng chung một hạn mức và chia đôi trừ khi có thỏa thuận khác.',
    },
    dk_town_rate: {
      title: 'Thuế suất địa phương',
      info: 'Xem trên forskudsopgørelse của bạn. Mức trung bình năm 2026 là 25,05%.',
    },
    dk_church_rate: {
      title: 'Thuế suất thuế nhà thờ',
      info: 'Khoảng 0,87% cho thành viên giáo hội quốc gia. Để 0 nếu bạn không phải thành viên.',
    },
    dk_letting: {
      title: 'Bạn cho thuê gì?',
      info: 'Cho thuê dưới bốn tháng: một khoản cố định được miễn thuế và 60% phần còn lại bị tính thuế. Bất động sản bạn không ở bị tính thuế như kinh doanh; lãi vay của nó khai ở mục Lãi vay.',
      options: {
        platform: 'Nhà tôi ở, cho thuê qua nền tảng',
        private: 'Nhà tôi ở, tự cho thuê',
        other: 'Bất động sản tôi không ở',
      },
    },
    dk_work_pension: {
      title: 'Tiền đóng hưu trí qua nơi làm việc',
      info: 'Phần bạn và nơi làm việc đóng trong năm trên phiếu lương. Khoản này làm tăng mức giảm trừ cho người đi làm.',
    },
    dk_near_pension: {
      title: 'Bạn sẽ đến tuổi nghỉ hưu trong vòng 15 năm tới phải không?',
    },
    dk_born: {
      title: 'Năm sinh',
      info: 'Năm sinh quyết định mức giảm trừ thêm cho người sắp đến tuổi nghỉ hưu.',
      options: {
        other: 'Năm khác',
      },
    },
    dk_pensioner: {
      title: 'Bạn có đang hưởng lương hưu không?',
      info: 'Tức là đang hưởng folkepension, førtidspension, seniorpension hoặc tidlig pension. Nếu chỉ có lương hưu từ nơi làm việc hoặc hưu trí tư nhân thì không tính.',
    },
    dk_family: {
      title: 'Con',
    },
    dk_single_parent: {
      title: 'Bạn có nhận trợ cấp con bổ sung cho cha/mẹ đơn thân không?',
      info: 'Nhận “Ekstra børnetilskud” cả năm.',
    },
    tr_declared: {
      title: 'Bạn có phải khai tiền lương trên tờ khai không?',
      info: 'Nếu làm cho từ hai nơi, tổng lương chịu thuế từ các nơi còn lại sau khi loại một nơi vượt 400.000 TL năm 2026 (khoảng 511.000 TL năm 2027). Hoặc tổng lương vượt 5.300.000 TL (khoảng 6.774.000 TL).',
    },
    tr_abroad: {
      title: 'Bạn có thu nhập từ nước ngoài hoặc khoản cổ tức lớn không?',
      info: 'Nếu có, bạn nộp tờ khai cho các khoản này vào tháng 3.',
    },
    tr_trade: {
      title: 'Việc kinh doanh của bạn thuộc loại nào?',
      info: 'Bỏ qua lợi nhuận tính theo phương pháp đơn giản (basit usul) và thu nhập từ nội dung hoặc ứng dụng nhận qua tài khoản ngân hàng trừ sẵn 15%: cả hai không bị tính thuế thêm.',
      options: {
        trader: 'Sản xuất, buôn bán',
        freelance: 'Nghề tự do',
      },
    },
    tr_disability: {
      title: 'Mức độ khuyết tật',
      info: 'Bạn hoặc người bạn chu cấp bị suy giảm 80%, 60% hoặc 40% khả năng lao động theo giấy xác nhận được duyệt.',
      options: {
        none: 'Không có',
        first: 'Mức một',
        second: 'Mức hai',
        third: 'Mức ba',
      },
    },
    tr_young: {
      title:
        'Đây có phải việc kinh doanh đầu tiên của bạn, bắt đầu trước 29 tuổi và trong ba năm qua?',
      info: 'Nếu có, một phần lợi nhuận nhất định được miễn thuế mỗi năm.',
    },
    tr_letting: {
      title: 'Bạn trừ chi phí nào vào tiền cho thuê?',
      info: 'Chọn mức cố định mười lăm phần trăm sẽ ràng buộc bạn trong hai năm. Tiền lãi vay mua nhà cho thuê không được tính là chi phí.',
      options: {
        flat: 'Cố định 15%',
        actual: 'Chi phí thực tế',
      },
    },
    tr_punctual: {
      title: 'Bạn đã khai và nộp thuế đúng hạn trong 3 năm qua chưa?',
      info: 'Nếu có, bạn được giảm 5% số thuế kinh doanh.',
    },
    ua_trade: {
      title: 'Thu nhập kinh doanh của bạn được tính thuế thế nào?',
      info: 'Đóng góp xã hội (ЄСВ) nộp riêng và không tính ở đây. Với nhóm 1 và nhóm 2, ứng dụng dùng mức cao nhất mà hội đồng địa phương được phép thu.',
      options: {
        group3: 'Thuế đơn, nhóm 3 (5% và khoản thu 1%)',
        group3vat: 'Thuế đơn, nhóm 3 có thuế GTGT (3% và khoản thu 1%)',
        group2: 'Thuế đơn, nhóm 2 (một khoản cố định)',
        group1: 'Thuế đơn, nhóm 1 (một khoản cố định)',
        general: 'Chế độ chung',
        professional: 'Hành nghề độc lập',
      },
    },
    ua_abroad: {
      title: 'Bạn có thu nhập từ nước ngoài không?',
      info: 'Nếu có, bạn phải nộp tờ khai chậm nhất ngày 30/4.',
    },
    ua_work: {
      title: 'Ai trả lương cho bạn?',
      info: 'Phụ cấp phục vụ (грошове забезпечення) không được hoàn thuế.',
      options: {
        job: 'Chủ lao động',
        military: 'Nghĩa vụ quân sự',
        police: 'Cảnh sát hoặc cứu hộ',
      },
    },
    ua_displaced: {
      title: 'Bạn có phải di dời, tham chiến hoặc bị khuyết tật do chiến tranh không?',
      info: 'Khi đó tiền thuê được tính, nếu bạn, vợ/chồng, cha mẹ hay con đều không sở hữu nhà ngoài vùng bị chiếm đóng và không nhận trợ cấp nhà ở.',
    },
    ua_family: {
      title: 'Bảo hiểm nhân thọ cho gia đình',
    },
    br_senior: {
      title: 'Bạn đã đủ 65 tuổi và đang hưởng lương hưu chưa?',
      info: 'Khi đó, một phần lương hưu được miễn thuế từ tháng bạn đủ 65 tuổi.',
    },
    br_joint: {
      title: 'Bạn có khai chung một tờ khai với vợ/chồng không?',
      info: 'Cả hai nguồn thu nhập cùng tính theo một biểu thuế nên khai riêng thường ít tốn thuế hơn.',
    },
    br_family: {
      title: 'Người bạn chu cấp',
      info: 'Con đến 21 tuổi hoặc đến 24 tuổi nếu đang đi học và cha mẹ có thu nhập thấp. Mỗi người chỉ được tính trên một tờ khai.',
    },
    mx_letting: {
      title: 'Bạn trừ chi phí nào vào tiền cho thuê?',
      options: {
        blind: 'Cố định 35%, không cần biên lai',
        actual: 'Chi phí thực tế, có hóa đơn',
      },
    },
    mx_pupils: {
      title: 'Học sinh trường tư',
      info: 'Bạn, vợ/chồng, cha mẹ, con hoặc cháu nội ngoại có thu nhập dưới một UMA năm (42.794,64 peso năm 2026).',
    },
    mx_family: {
      title: 'Người thân bạn chi trả chi phí',
    },
    in_regime: {
      title: 'Chế độ thuế',
      info: 'Chế độ mới là chế độ tiêu chuẩn và gần như không cho phép khai giảm trừ. Chế độ cũ được chọn trong tờ khai nộp đúng hạn. Nếu có kinh doanh, lựa chọn đó được giữ và chỉ bỏ được một lần.',
      options: {
        best: 'Chế độ có số thuế thấp hơn',
        new: 'Chế độ mới',
        old: 'Chế độ cũ',
      },
    },
    in_age: {
      title: 'Tuổi của bạn vào ngày 31/3',
    },
    in_trade: {
      title: 'Thu nhập kinh doanh của bạn được tính thuế thế nào?',
      info: 'Cơ sở kinh doanh nhỏ được tính một tỷ lệ cố định của doanh thu là lợi nhuận mà không cần ghi sổ: nghề chuyên môn đến ₹50 lakh, ngành khác đến ₹2 crore, hoặc ₹75 lakh và ₹3 crore với tiền mặt tối đa 5%. Nghề chuyên môn gồm luật, y khoa, kỹ thuật, kiến trúc, kế toán, tư vấn kỹ thuật, thiết kế nội thất, công nghệ thông tin, thư ký công ty và điện ảnh. Hưởng hoa hồng hoặc làm đại lý thì phải ghi sổ.',
      options: {
        profession: 'Nghề chuyên môn, 50% doanh thu',
        online: 'Kinh doanh nhận tiền qua ngân hàng, 6%',
        cash: 'Kinh doanh nhận tiền mặt, 8%',
        books: 'Theo sổ sách, lấy doanh thu trừ chi phí',
      },
    },
    in_disability: {
      title: 'Bạn có giấy xác nhận khuyết tật không?',
      options: {
        none: 'Không',
        some: 'Từ 40%',
        severe: 'Từ 80%',
      },
    },
    in_dependant: {
      title: 'Bạn có chu cấp cho người khuyết tật không?',
      options: {
        none: 'Không',
        some: 'Từ 40%',
        severe: 'Từ 80%',
      },
    },
    in_senior_spouse: {
      title: 'Vợ/chồng bạn đã đủ 60 tuổi chưa?',
    },
    in_senior_parents: {
      title: 'Cha hoặc mẹ bạn đã đủ 60 tuổi chưa?',
    },
    in_basic: {
      title: 'Lương cơ bản và phụ cấp trượt giá',
      info: 'Tổng cả năm trên phiếu lương. Nếu để 0, ứng dụng dùng một nửa tiền lương.',
    },
    in_hra: {
      title: 'Phụ cấp thuê nhà (HRA)',
      info: 'Tổng phụ cấp trong lương cả năm. Để 0 nếu không có, khi đó tiền thuê được tính theo quy định khác.',
    },
    in_metro: {
      title: 'Bạn có thuê nhà ở một trong tám thành phố lớn không?',
      info: 'Mumbai, Delhi, Kolkata, Chennai, Hyderabad, Pune, Ahmedabad hoặc Bengaluru.',
    },
    in_government: {
      title: 'Bạn có làm việc cho nhà nước không?',
    },
    cn_trade: {
      title: 'Bạn có loại thu nhập kinh doanh nào?',
      info: 'Thù lao dịch vụ (劳务报酬) được quyết toán cùng tiền lương. Hộ kinh doanh cá thể (个体工商户) có tờ khai riêng và hiện được giảm một nửa số thuế; thành viên hợp danh hoặc chủ doanh nghiệp một chủ phải nộp gấp đôi số hiển thị.',
      options: {
        fees: 'Thù lao dịch vụ',
        trader: 'Hộ kinh doanh cá thể (个体工商户)',
      },
    },
    cn_rent: {
      title: 'Bạn có thuê nhà ở thành phố nơi bạn làm việc không?',
      info: 'Cả bạn và vợ/chồng đều không sở hữu nhà ở đó và không khai khoản vay mua nhà năm nay. Mức giảm trừ tùy theo thành phố.',
      options: {
        none: 'Không',
        big: 'Thành phố trực thuộc trung ương, tỉnh lỵ hoặc thành phố như Thâm Quyến',
        middle: 'Thành phố khác có trên một triệu dân có hộ khẩu',
        small: 'Thành phố nhỏ hơn',
      },
    },
    cn_loan: {
      title: 'Bạn có đang trả nợ vay mua nhà lần đầu không?',
      info: 'Tối đa 240 tháng và chỉ cho một căn nhà trong đời. Nếu cả hai đều mua nhà trước khi kết hôn thì mỗi người khai một nửa.',
      options: {
        none: 'Không',
        full: 'Có, tôi khai toàn bộ',
        half: 'Có, mỗi người khai một nửa',
      },
    },
    cn_study: {
      title: 'Bạn có đang đi học không?',
      info: 'Chương trình cấp bằng được tính tối đa 48 tháng, chứng chỉ được tính trong năm cấp.',
      options: {
        none: 'Không',
        degree: 'Chương trình cấp bằng',
        certificate: 'Chứng chỉ nghề nghiệp',
        both: 'Cả hai',
      },
    },
    cn_let: {
      title: 'Bạn cho thuê gì?',
      options: {
        home: 'Nhà ở',
        shop: 'Cửa hàng, văn phòng hoặc chỗ đỗ xe',
      },
    },
    cn_months: {
      title: 'Số tháng không được tính trong năm {{year}}',
      info: 'Mỗi khoản được tính theo tháng: tiền thuê từ khi bắt đầu hợp đồng, khoản vay từ lần trả nợ đầu tiên, con từ khi sinh ra, cha mẹ từ tháng đủ 60 tuổi. Để 0 nếu được tính cả năm.',
    },
    cn_children: {
      title: 'Con, từ khi sinh đến khi học xong toàn thời gian',
      info: 'Kể cả chương trình tiến sĩ. Cha hoặc mẹ khai toàn bộ hoặc mỗi người khai một nửa.',
    },
    cn_elders: {
      title: 'Cha hoặc mẹ bạn đã đủ 60 tuổi chưa?',
    },
    cn_siblings_question: {
      title: 'Còn ai cùng chu cấp cho cha mẹ?',
      info: 'Ứng dụng chia đều khoản này. Bạn có thể thỏa thuận chia theo tỷ lệ khác, tối đa ¥1.500/tháng mỗi người.',
    },
    nz_supported: {
      title:
        'Bạn có nhận trợ cấp hoặc NZ Super, hay một trong hai bạn có nhận Working for Families không?',
      info: 'Lương hưu cựu chiến binh được tính như NZ Super. Khi đó, bạn không được giảm thuế cho người có thu nhập độc lập. Ứng dụng chưa tính Working for Families.',
    },
    nz_childcare: {
      title: 'Bạn có trả tiền giữ trẻ cho con từ 5 tuổi trở xuống không?',
      info: 'Tại cơ sở giáo dục mầm non được cấp phép hoặc kōhanga reo.',
    },
    nz_partner_income: {
      title: 'Thu nhập năm của bạn đời',
      info: 'FamilyBoost xét thu nhập của cả hộ. Nhập 0 nếu không có.',
    },
    jp_single_parent: {
      title: 'Bạn có một mình nuôi con không?',
      info: 'Con ở bất kỳ độ tuổi nào có thu nhập tối đa ¥620.000 và bạn không sống chung với ai như vợ chồng.',
    },
    au_pension: {
      title: 'Bạn có nhận Age Pension không?',
      info: 'Bạn vẫn đủ điều kiện nếu chỉ vì thu nhập hoặc tài sản mà không được nhận. Điều này quyết định mức giảm thuế cho người cao tuổi và mức hoàn phí bảo hiểm y tế.',
      options: {
        paid: 'Có, tôi đang nhận',
        qualify: 'Không, nhưng tôi đủ điều kiện',
        no: 'Không, tôi không đủ điều kiện',
      },
    },
    au_partner_senior: {
      title: 'Bạn đời của bạn cũng đủ điều kiện hưởng Age Pension phải không?',
      info: 'Khi đó, phần giảm thuế cho người cao tuổi mà bạn đời chưa dùng hết sẽ chuyển cho bạn.',
    },
    es_loyal_giver: {
      title: 'Hai năm qua, mỗi năm bạn có tặng cùng các tổ chức đó số tiền như nhau không?',
      info: 'Nếu có, 45% khoản tặng trên €250 được trừ vào thuế của bạn, thay vì 40%.',
    },
    es_disability: {
      title: 'Bạn có giấy xác nhận khuyết tật không?',
      options: {
        none: 'Không',
        some: '33%-64%',
        help: '33%-64% và tôi cần trợ giúp',
        severe: 'Từ 65%',
      },
    },
    es_spouse_age: {
      title: 'Tuổi của vợ/chồng vào ngày 31/12',
    },
    es_spouse_disability: {
      title: 'Vợ/chồng bạn có giấy xác nhận khuyết tật không?',
      options: {
        none: 'Không',
        some: '33%-64%',
        help: '33%-64% và cần trợ giúp',
        severe: 'Từ 65%',
      },
    },
    es_disabled_family: {
      title: 'Trong số này có ai khuyết tật không?',
    },
    no_drawing: {
      title: 'Bạn đang nhận bao nhiêu phần trăm?',
      info: 'Xem uttaksgrad của bạn tại Nav.',
    },
    us_spouse_age: {
      title: 'Tuổi của vợ/chồng vào ngày 31/12',
    },
    id_marital: {
      title: 'Tình trạng hôn nhân vào ngày 1/1',
      info: 'Nếu vợ chỉ làm cho một nơi, số thuế đã khấu trừ riêng là thuế cuối cùng. Nếu vợ kinh doanh hoặc làm cho nhiều nơi thì cộng gộp thu nhập. Khi mỗi người nộp một tờ khai, do tách tài sản (PH) hoặc do vợ lựa chọn (MT), thuế được tính chung trên cả hai thu nhập rồi chia theo tỷ lệ thu nhập.',
      options: {
        single: 'Độc thân',
        apart: 'Đã kết hôn, không cộng thu nhập của vợ/chồng',
        wife: 'Đã kết hôn, tôi là vợ và chỉ khai lương của mình',
        added: 'Đã kết hôn, khai cả hai nguồn thu nhập trên một tờ khai',
        split: 'Đã kết hôn, mỗi người nộp một tờ khai',
      },
    },
    id_spouse_net: {
      title: 'Thu nhập ròng cả năm của vợ/chồng',
      info: 'Sau khi trừ chi phí công việc và khoản đóng hưu trí, như trên tờ khai của vợ/chồng bạn.',
    },
    id_spouse_pay: {
      title: 'Thu nhập còn lại có phải từ việc làm công không?',
      info: 'Nếu là kinh doanh, chọn Không và nhập lợi nhuận.',
    },
    id_borne: {
      title: 'Nhà nước có nộp thay thuế tiền lương của bạn không?',
      info: 'Năm 2026, PPh 21 DTP áp dụng cho ngành dệt, may mặc, giày dép, da, nội thất và du lịch với lương tối đa Rp10 triệu/tháng.',
    },
    se_born_1959: {
      title: 'Bạn sinh năm 1959 phải không?',
      info: 'Nếu có, cơ sở kinh doanh của bạn phải đóng đủ các khoản trong năm 2026. Chọn Không nếu bạn nhận đủ lương hưu nhà nước suốt năm.',
    },
    tr_high_income: {
      title: 'Tổng thu nhập của bạn có vượt ngưỡng miễn thuế tiền cho thuê không?',
      info: 'Trước thuế là 1.500.000 TL năm 2026, khoảng 1.917.000 TL năm 2027. Tính cả tiền lương, tiền lãi và lương hưu.',
    },
    vn_trade: {
      title: 'Bạn kinh doanh ngành nghề gì?',
      options: {
        services: 'Dịch vụ',
        goods: 'Phân phối, cung cấp hàng hóa',
        production: 'Sản xuất, vận tải',
        digital: 'Nội dung số, cho thuê tài sản, hoa hồng đại lý',
        other: 'Hoạt động kinh doanh khác',
      },
    },
    ca_oas: {
      title: 'Old Age Security đã nhận',
      info: 'Ô 18 trên T4A(OAS) của bạn. Cũng khai ở mục thu nhập khác. Thu nhập ròng trên $95.323 năm 2026, hoặc $97.801 năm 2027, sẽ phải hoàn lại một phần.',
    },
    ie_spouse_65: {
      title: 'Vợ/chồng bạn đã đủ 65 tuổi chưa?',
    },
    ie_bereaved: {
      title: 'Vợ/chồng bạn mất khi nào?',
      info: 'Nếu có con, bạn được giảm thêm thuế trong 5 năm sau đó.',
      options: {
        longer: 'Hơn 5 năm trước',
        same: 'Trong năm {{year}}',
        one: 'Năm trước đó',
        two: '2 năm trước đó',
        three: '3 năm trước đó',
        four: '4 năm trước đó',
        five: '5 năm trước đó',
      },
    },
    it_bonus_paid: {
      title: 'Nơi làm việc đã cộng các khoản bổ sung cho người lương thấp chưa?',
      info: 'Xem “Trattamento integrativo” và “somma aggiuntiva” trên phiếu lương. Người giúp việc gia đình được nhận qua tờ khai vì chủ nhà không khấu trừ thuế.',
    },
    ie_welfare: {
      title: 'Lương hưu nhà nước hoặc trợ cấp khác chịu thuế',
      info: 'Cho cả năm. Khoản này chịu thuế, nhưng không chịu USC và PRSI.',
    },
    ie_part_time: {
      title: 'Các khóa học đó đều là bán thời gian?',
    },
  },
  options: {
    single: 'Độc thân',
    married: 'Đã kết hôn',
    divorced: 'Đã ly hôn',
    widowed: 'Góa',
    salary: 'Lương',
    business: 'Kinh doanh hoặc làm tự do',
    rental: 'Cho thuê',
    investment: 'Cổ tức và tiền lãi',
  },
  counts: {
    child_under: 'Dưới {{age}} tuổi',
    child_between: 'Từ {{from}} đến {{to}} tuổi',
    child_disabled: 'Khuyết tật',
    hk_children_older: 'Con lớn hơn',
    hk_children_young: 'Sinh trong năm tính thuế này hoặc năm trước',
    hk_parents60_home: 'Cha mẹ từ 60 tuổi, sống cùng bạn',
    hk_parents60: 'Cha mẹ từ 60 tuổi, sống nơi khác',
    hk_parents55_home: 'Cha mẹ 55-59 tuổi, sống cùng bạn',
    hk_parents55: 'Cha mẹ 55-59 tuổi, sống nơi khác',
    hk_siblings: 'Anh chị em chưa kết hôn',
    hk_care_homes: 'Cha mẹ ở viện dưỡng lão do bạn trả phí',
    hk_disabled_dependants: 'Trong số trên, người khuyết tật',
    hk_insured: 'Người được bảo hiểm',
    dependants: 'Người phụ thuộc',
    kr_children_older: 'Sinh năm 2016 trở về trước',
    kr_children_younger: 'Sinh từ năm 2017',
    kr_newborns: 'Sinh hoặc được nhận nuôi trong năm tính thuế này',
    kr_parents: 'Cha mẹ hoặc anh chị em từ 60 tuổi',
    kr_seniors: 'Số người từ 70 tuổi trong nhóm trên, kể cả bạn',
    kr_disabled: 'Số người khuyết tật hoặc mắc bệnh nặng trong nhóm trên, kể cả bạn',
    kr_university: 'Người thân học đại học, bất kể thu nhập',
    th_children_first: 'Con',
    th_children_later: 'Từ con thứ hai, sinh từ năm 2018',
    th_parents: 'Cha mẹ',
    th_disabled_people: 'Người khuyết tật bạn chăm sóc',
    jp_elders: 'Từ 70 tuổi',
    jp_elders_home: 'Cha mẹ từ 70 tuổi, sống cùng bạn',
    jp_disabled: 'Khuyết tật',
    jp_severe: 'Khuyết tật nặng',
    jp_severe_home: 'Người thân khuyết tật nặng sống cùng bạn',
    tw_preschool: 'Con từ 6 tuổi trở xuống',
    tw_minors: 'Con 7-17 tuổi',
    tw_students: 'Con học đại học',
    tw_others: 'Cha mẹ và người phụ thuộc khác',
    tw_over70: 'Trong số cha mẹ và ông bà, người từ 70 tuổi trở lên',
    tw_disabled: 'Số người có thẻ khuyết tật trong nhóm trên, kể cả bạn',
    tw_in_care: 'Số người cần chăm sóc dài hạn trong nhóm trên, kể cả bạn',
    gb_children: 'Con',
    ie_courses: 'Khóa cao đẳng, đại học bạn đóng học phí',
    ie_incapacitated: 'Con mất khả năng lao động vĩnh viễn',
    ie_relatives: 'Người thân bạn nuôi dưỡng',
    ie_insured_children: 'Con có bảo hiểm y tế do nơi làm việc của bạn trả',
    ie_blind: 'Bạn hoặc vợ/chồng bị mù',
    us_in_care: 'Con dưới 13 tuổi hoặc khuyết tật được gửi chăm sóc ban ngày',
    us_dependents: 'Người phụ thuộc khác',
    us_students: 'Sinh viên trong 4 năm đầu đại học',
    us_blind: 'Bạn hoặc vợ/chồng bị mù',
    au_children: 'Con phụ thuộc',
    au_uncovered: 'Số tháng không có bảo hiểm nằm viện tư nhân',
    ca_disabled_children: 'Trong số này, người được giảm thuế do khuyết tật',
    de_children: 'Con mà bạn nhận trợ cấp',
    de_under_14: 'Trong đó, con dưới 14 tuổi',
    de_students: 'Con đã thành niên đi học nghề xa nhà',
    de_relatives: 'Người thân khó khăn được bạn hỗ trợ tiền',
    fr_children: 'Con sống cùng bạn',
    fr_shared: 'Con do cha mẹ cùng chia quyền nuôi dưỡng',
    fr_under_6: 'Trong số trên, con dưới 6 tuổi vào ngày 1/1',
    fr_disabled: 'Bạn hoặc người trong nhà có thẻ khuyết tật',
    fr_elders: 'Bạn hoặc vợ/chồng trên 65 tuổi hoặc khuyết tật',
    fr_adults: 'Con đã thành niên bạn chu cấp nhưng không khai trên tờ khai',
    es_children: 'Con',
    es_under_3: 'Trong đó, con dưới 3 tuổi',
    es_parents_65: 'Cha mẹ 65-74 tuổi',
    es_parents_75: 'Cha mẹ từ 75 tuổi',
    es_disabled_children: 'Con, 33%-64%',
    es_severe_children: 'Con, từ 65%',
    es_disabled_parents: 'Cha mẹ, 33%-64%',
    es_severe_parents: 'Cha mẹ, từ 65%',
    it_parents: 'Cha mẹ hoặc ông bà sống cùng bạn',
    pt_shared: 'Con của họ sống nửa thời gian với cha hoặc mẹ còn lại',
    pt_parents: 'Cha mẹ hoặc ông bà sống cùng bạn',
    pt_disabled_family: 'Trong số trên, người khuyết tật từ 60%',
    pl_children: 'Con',
    no_special: 'Từ 12 tuổi, cần chăm sóc đặc biệt',
    dk_supported: 'Con sống nơi khác được bạn cấp dưỡng',
    ua_insured: 'Vợ/chồng, cha mẹ hoặc con mà bạn đóng bảo hiểm nhân thọ hoặc lương hưu',
    br_pupils: 'Bạn và những người phụ thuộc mà bạn đóng học phí, kể cả theo lệnh tòa',
    mx_kindergarten: 'Preescolar',
    mx_primary: 'Primaria',
    mx_secondary: 'Secundaria',
    mx_technical: 'Profesional técnico',
    mx_high: 'Bachillerato',
    mx_relatives: 'Vợ/chồng, cha mẹ, ông bà, con hoặc cháu có thu nhập thấp',
    cn_whole: 'Tôi khai toàn bộ',
    cn_shared: 'Mỗi người khai một nửa',
    cn_siblings: 'Anh chị em',
    cn_months_home: 'Không có tiền thuê hoặc khoản vay',
    cn_months_study: 'Không theo học chương trình cấp bằng',
    cn_months_child: 'Trước khi con ra đời',
    cn_months_elder: 'Trước khi cha mẹ đủ 60 tuổi',
    ca_infirm: 'Người thân trưởng thành thu nhập thấp phụ thuộc vào bạn vì bệnh hoặc khuyết tật',
  },
  groups: {
    kr_retirement: {
      title: 'Tiết kiệm hưu trí và IRP',
      allowed: 'Tiền bạn tự đóng vào tài khoản tiết kiệm hưu trí hoặc IRP',
      not_allowed: 'Phần nơi làm việc đóng\nTài khoản của vợ/chồng',
    },
    th_retirement: {
      title: 'Tiết kiệm hưu trí',
      allowed:
        'Quỹ dự phòng, GPF, RMF và National Savings Fund\nBảo hiểm niên kim dùng phần hạn mức còn lại',
      not_allowed: 'Khoản đóng của nơi làm việc\nThai ESG có hạn mức riêng',
    },
    th_life: {
      title: 'Bảo hiểm nhân thọ và y tế',
      allowed: 'Bảo hiểm nhân thọ của bạn và bảo hiểm y tế dùng chung hạn mức',
      not_allowed: 'Hợp đồng bảo hiểm cho con\nHóa đơn y tế',
    },
    mx_general: {
      title: 'Hạn mức chung',
      allowed:
        'Chi phí y tế, kính mắt, bảo hiểm y tế, lãi vay thế chấp, xe đưa đón học sinh, tang lễ và quyên góp dùng chung hạn mức này',
      not_allowed: 'Học phí, tiết kiệm hưu trí và chi phí do khuyết tật có hạn mức riêng',
    },
    tr_schooling: {
      title: 'Giáo dục và y tế',
      allowed: 'Cả hai dùng chung hạn mức bằng 10% thu nhập trên tờ khai',
      not_allowed: 'Phí bảo hiểm có hạn mức riêng',
    },
  },
  lines: {
    hk_basic: {
      title: 'Giảm trừ cơ bản',
      allowed: 'Mọi người chịu thuế tiền lương tại Hồng Kông',
    },
    hk_married: {
      title: 'Giảm trừ cho vợ/chồng',
      allowed: 'Vợ/chồng không có lương\nVợ chồng được tính thuế chung',
    },
    hk_child: {
      title: 'Giảm trừ cho con',
      allowed:
        'Con chưa kết hôn dưới 18 tuổi\nĐến 24 tuổi nếu học toàn thời gian\nMức giảm trừ gấp đôi trong hai năm tính thuế đầu tiên',
    },
    hk_single_parent: {
      title: 'Giảm trừ cho cha/mẹ đơn thân',
      allowed: 'Bạn là người duy nhất hoặc người chính chăm sóc con mà bạn khai giảm trừ',
    },
    hk_parent: {
      title: 'Cha mẹ và ông bà',
      allowed: 'Sống ở Hồng Kông, từ 55 tuổi\nMức giảm trừ gấp đôi nếu sống cùng bạn',
    },
    hk_sibling: {
      title: 'Anh chị em',
      allowed: 'Chưa kết hôn, chủ yếu do bạn chăm sóc và đáp ứng điều kiện về tuổi như đối với con',
    },
    hk_disabled: {
      title: 'Giảm trừ khuyết tật cho bản thân',
      allowed: 'Người đủ điều kiện hưởng Disability Allowance',
    },
    hk_disabled_dependant: {
      title: 'Người phụ thuộc khuyết tật',
      allowed: 'Người thân bạn khai giảm trừ đủ điều kiện hưởng Disability Allowance',
    },
    hk_education: {
      title: 'Chi phí học tập của bạn',
      allowed:
        'Học phí khóa học liên quan đến công việc tại cơ sở được công nhận\nLệ phí thi lấy chứng chỉ nghề nghiệp',
      not_allowed:
        'Lớp học theo sở thích và gia sư riêng\nChi phí được nơi làm việc hoặc quỹ hoàn trả',
    },
    hk_rent: {
      title: 'Tiền thuê nhà',
      allowed:
        'Tiền thuê nhà ở chính theo hợp đồng đã đóng thuế tem\nPhí quản lý đã tính trong tiền thuê',
      not_allowed: 'Nhà ở công\nChủ nhà là người thân hoặc công ty của chính bạn',
    },
    hk_home_loan: {
      title: 'Lãi vay mua nhà',
      allowed: 'Phần lãi bạn trả cho khoản vay mua nhà đang ở\nTổng cộng tối đa 20 năm tính thuế',
      not_allowed: 'Tiền trả nợ gốc\nLãi phát sinh trước khi bạn chuyển vào ở',
    },
    hk_mpf: {
      title: 'Khoản đóng MPF',
      allowed: 'Phần 5% bạn bắt buộc phải đóng\nKhoản đóng ORSO tối đa bằng mức đó',
      not_allowed: 'Phần 5% nơi làm việc đóng\nKhoản đóng tự nguyện thông thường',
    },
    hk_vhis: {
      title: 'Bảo hiểm y tế tự nguyện (VHIS)',
      allowed:
        'Phí gói VHIS được chứng nhận\nGói bảo hiểm cho vợ/chồng, con, cha mẹ hoặc anh chị em',
      not_allowed:
        'Bảo hiểm y tế ngoài gói VHIS được chứng nhận\nPhần bảo hiểm nhân thọ trong hợp đồng',
    },
    hk_annuity: {
      title: 'Niên kim và đóng MPF tự nguyện',
      allowed:
        'Tiền đóng vào tài khoản TVC của bạn\nPhí bảo hiểm niên kim trả chậm được chứng nhận',
      not_allowed: 'Khoản đóng MPF tự nguyện thông thường\nNiên kim chưa được chứng nhận',
    },
    hk_care_home: {
      title: 'Viện dưỡng lão cho cha mẹ',
      allowed:
        'Tiền phòng, ăn uống và chăm sóc điều dưỡng tại viện dưỡng lão được cấp phép ở Hồng Kông',
      not_allowed: 'Hóa đơn y tế thu qua viện dưỡng lão\nCha mẹ mà bạn cũng khai giảm trừ',
    },
    hk_fertility: {
      title: 'Điều trị hiếm muộn',
      allowed:
        'Thụ tinh trong ống nghiệm, xét nghiệm và thuốc liên quan tại cơ sở được cấp phép ở Hồng Kông, có giấy xác nhận do cơ sở ký',
      not_allowed: 'Điều trị ngoài Hồng Kông\nTrữ đông trứng không vì lý do y tế',
    },
    hk_work_costs: {
      title: 'Chi phí công việc',
      allowed: 'Hội phí của một hội nghề nghiệp mà công việc yêu cầu\nPhí giặt đồng phục bắt buộc',
      not_allowed: 'Chi phí đi lại giữa nhà và nơi làm việc\nMọi khoản được nơi làm việc hoàn trả',
    },
    hk_let_interest: {
      title: 'Lãi vay mua nhà cho thuê',
      allowed: 'Lãi khoản vay mua căn nhà bạn cho thuê',
      not_allowed: 'Những tháng nhà bỏ trống hoặc bạn ở đó\nTiền trả nợ gốc',
    },
    hk_rental_expense: {
      title: 'Thuế nhà đất và tiền thuê bị mất',
      allowed: 'Thuế nhà đất bạn đóng với tư cách chủ nhà\nTiền thuê không còn khả năng thu hồi',
      not_allowed: 'Chi phí sửa chữa và quản lý vì đã được trừ 1/5 tiền thuê cho các khoản này',
    },
    hk_donations: {
      title: 'Quyên góp',
      allowed:
        'Tiền quyên góp cho tổ chức từ thiện trong danh sách của IRD hoặc cho chính phủ để làm từ thiện',
      not_allowed: 'Vé xổ số từ thiện, xem biểu diễn và hội chợ\nTổng quyên góp cả năm dưới HK$100',
    },
    vn_self: {
      title: 'Giảm trừ cho bản thân',
      allowed: 'Cá nhân cư trú có thu nhập từ tiền lương, tiền công, tính đủ cả năm',
    },
    vn_dependants: {
      title: 'Người phụ thuộc',
      allowed: 'Từng người phụ thuộc đã đăng ký, tính đủ cả năm',
    },
    vn_insurance: {
      title: 'Các khoản đóng bảo hiểm bắt buộc',
      allowed:
        'Bảo hiểm xã hội, bảo hiểm y tế, bảo hiểm thất nghiệp trích từ tiền lương, tiền công',
      not_allowed: 'Phần do người sử dụng lao động đóng',
    },
    vn_medical: {
      title: 'Chi khám bệnh, chữa bệnh',
      allowed:
        'Chi khám bệnh, chữa bệnh tại Việt Nam thuộc danh mục bảo hiểm y tế, cho bản thân hoặc người phụ thuộc\nHóa đơn và bảng kê chi phí của bệnh viện',
      not_allowed:
        'Khám bệnh, chữa bệnh ngoài danh mục đó hoặc ở nước ngoài\nPhần do bảo hiểm hoặc người sử dụng lao động chi trả\nTrường hợp ủy quyền quyết toán thuế',
    },
    vn_tuition: {
      title: 'Chi giáo dục - đào tạo',
      allowed:
        'Học phí từ mầm non đến đại học hoặc học nghề\nCho bản thân hoặc người phụ thuộc, có hóa đơn',
      not_allowed:
        'Trường ở nước ngoài và các khoản chi ngoài học phí\nTrường hợp ủy quyền quyết toán thuế',
    },
    vn_pension_life: {
      title: 'Bảo hiểm hưu trí bổ sung, nhân thọ',
      allowed:
        'Khoản đóng bảo hiểm hưu trí tự nguyện và phí bảo hiểm nhân thọ\nPhần người sử dụng lao động đóng thay cũng tính vào hạn mức',
      not_allowed: 'Bảo hiểm sức khỏe và các sản phẩm tiết kiệm',
    },
    vn_voluntary_insurance: {
      title: 'BHXH, BHYT tự nguyện',
      allowed:
        'Bảo hiểm xã hội, bảo hiểm y tế tự nguyện do bạn tự đóng\nBảo hiểm trách nhiệm nghề nghiệp bắt buộc',
      not_allowed: 'Bảo hiểm sức khỏe tư nhân\nPhần do Nhà nước hỗ trợ',
    },
    vn_charity: {
      title: 'Từ thiện, nhân đạo, khuyến học',
      allowed:
        'Quỹ từ thiện, quỹ khuyến học được Nhà nước công nhận\nCơ sở chăm sóc, nuôi dưỡng trẻ em, người khuyết tật, người cao tuổi',
      not_allowed: 'Tiền hỗ trợ trực tiếp cho cá nhân',
    },
    vn_hardship: {
      title: 'Thiên tai và bệnh hiểm nghèo',
      allowed:
        'Chi phí sửa chữa sau hỏa hoạn, lũ lụt hoặc tai nạn\nChi phí điều trị bệnh thuộc danh mục bệnh hiểm nghèo khi được cơ quan thuế chấp thuận',
      not_allowed: 'Khoản đã khai giảm trừ chi khám bệnh, chữa bệnh\nPhần bảo hiểm đã chi trả',
    },
    kr_employment: {
      title: 'Giảm trừ tiền lương',
      allowed: 'Mọi người có tiền lương, theo từng mức lương',
    },
    kr_people: {
      title: 'Bạn và gia đình',
      allowed:
        'Bạn cùng vợ/chồng, cha mẹ và con có thu nhập thấp\nMức cao hơn cho người từ 70 tuổi, người khuyết tật hoặc cha/mẹ đơn thân',
    },
    kr_family_credit: {
      title: 'Con và kết hôn',
      allowed:
        'Con sinh năm 2016 trở về trước\nSinh con, nhận con nuôi hoặc kết hôn trong năm nếu luật cho phép',
    },
    kr_pension: {
      title: 'Hưu trí quốc gia',
      allowed: 'Phần bạn đóng ghi trên giấy xác nhận lương',
      not_allowed: 'Phần nơi làm việc đóng',
    },
    kr_social: {
      title: 'Bảo hiểm y tế và việc làm',
      allowed: 'Phần bạn đóng cho bảo hiểm y tế, chăm sóc dài hạn và việc làm',
      not_allowed: 'Phần nơi làm việc đóng',
    },
    kr_credit_card: {
      title: 'Thẻ tín dụng',
      allowed:
        'Phần chi tiêu hằng ngày vượt 1/4 tiền lương\nThẻ của vợ/chồng, cha mẹ và con nếu họ có thu nhập thấp\nTừ năm 2027, tính cả vé xe buýt, tàu điện ngầm và tàu hỏa',
      not_allowed:
        'Điện nước, thuế và ô tô mới\nHọc phí, chi tiêu ở nước ngoài hoặc thẻ của anh chị em',
    },
    kr_debit_card: {
      title: 'Thẻ ghi nợ và biên lai tiền mặt',
      allowed:
        'Thanh toán bằng thẻ ghi nợ và tiền mặt có biên lai tiền mặt (현금영수증)\nTừ năm 2027, tính cả vé xe buýt, tàu điện ngầm và tàu hỏa',
      not_allowed: 'Điện nước, thuế và ô tô mới\nKhoản đã tính vào tiền thuê nhà hoặc bảo hiểm',
    },
    kr_culture: {
      title: 'Văn hóa và thể thao',
      allowed: 'Sách, phim, chương trình biểu diễn và bảo tàng\nVé vào phòng tập và hồ bơi',
      not_allowed:
        'Lớp học và huấn luyện cá nhân\nSách mua bằng thẻ đã tính ở trên\nMức cao hơn trong năm 2026 nếu lương trên ₩70 triệu',
    },
    kr_market: {
      title: 'Chợ truyền thống',
      allowed: 'Mua hàng tại chợ truyền thống đã đăng ký',
      not_allowed: 'Siêu thị và cửa hàng trực tuyến',
    },
    kr_transport: {
      title: 'Giao thông công cộng',
      allowed: 'Xe buýt, tàu điện ngầm và tàu hỏa',
      not_allowed: 'Taxi và máy bay',
    },
    kr_housing_savings: {
      title: 'Tiết kiệm đăng ký mua nhà',
      allowed: 'Tiền gửi vào tài khoản 주택청약종합저축',
      not_allowed: 'Tài khoản đóng trước hạn\nHộ đã sở hữu nhà hoặc lương trên ₩70 triệu',
    },
    kr_jeonse: {
      title: 'Vay Jeonse',
      allowed: 'Tiền gốc và lãi trả cho khoản vay đặt cọc thuê nhà',
      not_allowed: 'Khoản vay sau khi chuyển vào ở hơn 3 tháng',
    },
    kr_mortgage: {
      title: 'Lãi vay thế chấp',
      allowed: 'Lãi khoản vay của bạn để mua căn nhà duy nhất',
      not_allowed:
        'Tiền trả nợ gốc\nNhà thứ hai hoặc nhà vượt mức giá quy định\nTừ năm 2027, khoản vay mới cho căn nhà bạn không ở',
    },
    kr_rent: {
      title: 'Tiền thuê nhà hằng tháng',
      allowed:
        'Tiền thuê căn hộ, officetel hoặc goshiwon nơi bạn đăng ký cư trú\nChuyển khoản và hợp đồng thuê làm chứng từ\nTừ 2027 người lao động trẻ được 17%, không tính ở đây',
      not_allowed:
        'Tiền đặt cọc\nLương trên ₩80 triệu hoặc tổng thu nhập các nguồn trên ₩70 triệu\nNhà trên 85 m² và có giá chính thức trên ₩400 triệu\nTiền thuê đã tính vào chi tiêu qua thẻ',
    },
    kr_umbrella: {
      title: 'Yellow Umbrella',
      allowed: 'Khoản người tự kinh doanh đóng vào 노란우산',
      not_allowed: 'Khoản đóng cho người khác',
    },
    kr_growth_fund: {
      title: 'Quỹ tăng trưởng quốc gia',
      allowed: 'Tiền đóng vào tài khoản 국민성장펀드 từ tháng 5/2026',
      not_allowed:
        'Tiền rút trong vòng 3 năm\nNgười có trên ₩20 triệu tiền lãi và cổ tức vào một trong ba năm gần nhất',
    },
    kr_medical_self: {
      title: 'Y tế cho bạn, người 65+, trẻ nhỏ',
      allowed:
        'Viện phí và thuốc cho bạn, người từ 65 tuổi trở lên, con dưới 6 tuổi vào ngày 1/1, hoặc người thân khuyết tật\nKính mắt và trung tâm chăm sóc sau sinh, trong giới hạn của chúng',
      not_allowed: 'Khoản bảo hiểm đã hoàn trả\nPhẫu thuật thẩm mỹ và thực phẩm bổ sung',
    },
    kr_medical_family: {
      title: 'Y tế cho người thân khác',
      allowed: 'Viện phí và tiền thuốc cho vợ/chồng, con và người khác bạn chu cấp',
      not_allowed: 'Khoản bảo hiểm đã hoàn trả\nPhẫu thuật thẩm mỹ và thực phẩm bổ sung',
    },
    kr_fertility: {
      title: 'Điều trị hiếm muộn',
      allowed: 'Chi phí điều trị hiếm muộn và thuốc theo đơn',
      not_allowed: 'Chi phí do chương trình nhà nước chi trả',
    },
    kr_education_self: {
      title: 'Chi phí học tập của bạn',
      allowed:
        'Đại học, sau đại học và đào tạo nghề được công nhận\nTiền trả nợ vay học tập của bạn',
      not_allowed: 'Lớp ngoại ngữ và lớp học theo sở thích\nKhoản nơi làm việc đã trả',
    },
    kr_education_school: {
      title: 'Phổ thông và mầm non',
      allowed:
        'Học phí, tiền ăn và đồng phục trong hạn mức từng con\nMầm non và lớp nghệ thuật hoặc thể thao cho trẻ nhỏ nhất',
      not_allowed: 'Trung tâm dạy thêm tư nhân cho học sinh',
    },
    kr_education_university: {
      title: 'Học phí đại học cho người thân',
      allowed: 'Học phí cho con, vợ/chồng hoặc anh chị em, bất kể thu nhập của họ',
      not_allowed:
        'Học sau đại học của người thân\nPhần do học bổng hoặc khoản vay của chính sinh viên chi trả',
    },
    kr_insurance: {
      title: 'Bảo hiểm',
      allowed: 'Bảo hiểm nhân thọ, tai nạn và ô tô cho bạn hoặc người phụ thuộc',
      not_allowed: 'Bảo hiểm tích lũy\nHợp đồng bảo hiểm cho người không phải người phụ thuộc',
    },
    kr_pension_savings: {
      title: 'Tiết kiệm hưu trí',
      allowed: 'Tiền bạn đóng vào tài khoản 연금저축',
      not_allowed: 'Tài khoản của vợ/chồng',
    },
    kr_irp: {
      title: 'Tài khoản hưu trí (IRP)',
      allowed:
        'Khoản bạn tự đóng vào IRP hoặc chương trình DC\nTừ 2027 người lao động trẻ được 15%, không tính ở đây',
      not_allowed: 'Phần nơi làm việc đóng',
    },
    kr_donations: {
      title: 'Quyên góp',
      allowed: 'Tổ chức từ thiện đã đăng ký và đoàn phí công đoàn',
      not_allowed: 'Hội đồng tộc và họp lớp',
    },
    kr_hometown: {
      title: 'Quyên góp cho quê hương',
      allowed:
        'Tiền bạn tự quyên góp cho địa phương khác nơi bạn sống\nTừ năm 2027, quyên góp cho một số vùng được giảm nhiều hơn, không tính ở đây',
      not_allowed: 'Khoản quyên góp đứng tên người khác',
    },
    kr_political: {
      title: 'Quyên góp chính trị',
      allowed: 'Tiền bạn tự quyên góp cho một đảng hoặc quỹ của người ủng hộ đảng đó',
      not_allowed: 'Khoản quyên góp của công ty',
    },
    th_expenses: {
      title: 'Chi phí làm công',
      allowed: 'Một nửa tiền lương và thù lao tự do, trong hạn mức quy định',
    },
    th_senior: {
      title: 'Từ 65 tuổi hoặc khuyết tật',
      allowed: 'Trừ vào thu nhập trước các khoản khác',
    },
    th_self: {
      title: 'Giảm trừ cho bản thân',
      allowed: 'Mọi người nộp tờ khai',
    },
    th_spouse: {
      title: 'Vợ/chồng',
      allowed: 'Vợ/chồng hợp pháp không có thu nhập hoặc khai chung',
    },
    th_children: {
      title: 'Con',
      allowed: 'Mức cao hơn từ con thứ hai sinh từ năm 2018',
    },
    th_parents: {
      title: 'Cha mẹ',
      allowed: 'Từ 60 tuổi, thu nhập thấp, mỗi người chỉ khai một lần',
    },
    th_disabled: {
      title: 'Người phụ thuộc khuyết tật',
      allowed: 'Người có thẻ khuyết tật ghi tên bạn là người chăm sóc',
    },
    th_social: {
      title: 'Bảo hiểm xã hội',
      allowed: 'Khoản bạn tự đóng theo điều 33, 39 hoặc 40',
      not_allowed: 'Phần nơi làm việc đóng',
    },
    th_provident_fund: {
      title: 'Quỹ dự phòng',
      allowed: 'Tiền bạn tự đóng vào quỹ dự phòng hoặc quỹ giáo viên trường tư',
      not_allowed: 'Khoản nơi làm việc đóng',
    },
    th_life: {
      title: 'Bảo hiểm nhân thọ',
      allowed: 'Hợp đồng bảo hiểm tại Thái Lan có thời hạn từ 10 năm',
      not_allowed: 'Điều khoản bổ sung\nHợp đồng hoàn lại trên 1/5 phí bảo hiểm mỗi năm',
    },
    th_health: {
      title: 'Bảo hiểm y tế',
      allowed: 'Hợp đồng bảo hiểm y tế của bạn',
      not_allowed: 'Hóa đơn y tế\nHợp đồng của vợ/chồng hoặc con',
    },
    th_parents_health: {
      title: 'Bảo hiểm y tế cho cha mẹ',
      allowed:
        'Bảo hiểm y tế cho cha mẹ có thu nhập thấp\nMột hạn mức chung cho tất cả cha mẹ, chia với anh chị em cùng đóng',
      not_allowed: 'Cha mẹ vợ/chồng khi vợ/chồng bạn có thu nhập',
    },
    th_rmf: {
      title: 'RMF',
      allowed: 'Chứng chỉ quỹ mua năm nay, giữ đủ 5 năm và đến khi bạn đủ 55 tuổi',
      not_allowed: 'Chứng chỉ quỹ chuyển từ quỹ dự phòng',
    },
    th_annuity: {
      title: 'Bảo hiểm niên kim',
      allowed:
        'Hợp đồng niên kim từ mười năm trở lên, chi trả từ 55 tuổi\nChúng dùng trước phần hạn mức còn lại của bảo hiểm nhân thọ',
      not_allowed: 'Bảo hiểm nhân thọ thông thường',
    },
    th_nsf: {
      title: 'National Savings Fund',
      allowed: 'Tiền bạn tự đóng vào กอช.',
      not_allowed: 'Phần Nhà nước đóng',
    },
    th_thai_esg: {
      title: 'Thai ESG',
      allowed: 'Chứng chỉ quỹ mua chậm nhất ngày 31/12 và giữ đủ số năm quy định',
      not_allowed: 'SSF và các quỹ thông thường',
    },
    th_mortgage: {
      title: 'Lãi vay mua nhà',
      allowed: 'Lãi khoản vay thế chấp bằng nhà bạn đang ở\nChia đều cho những người cùng vay',
      not_allowed: 'Tiền trả nợ gốc',
    },
    th_maternity: {
      title: 'Khám thai và sinh con',
      allowed: 'Chi phí khám thai, thuốc và sinh con có biên lai',
      not_allowed: 'Phần bảo hiểm xã hội hoặc bảo hiểm khác đã trả',
    },
    th_solar: {
      title: 'Điện mặt trời mái nhà',
      allowed: 'Một hệ thống nối lưới tối đa 10 kW tại nhà, có hóa đơn e-Tax',
      not_allowed: 'Hệ thống không nối lưới\nHóa đơn giấy',
    },
    th_flood_home: {
      title: 'Sửa nhà sau lũ',
      allowed: 'Chi phí sửa chữa và vật liệu sau đợt lũ từ ngày 15/5 tại vùng đã công bố thiên tai',
      not_allowed: 'Đồ nội thất và thiết bị không gắn cố định\nThiệt hại ngoài vùng đã công bố',
    },
    th_flood_car: {
      title: 'Sửa xe sau lũ',
      allowed: 'Sửa ô tô hoặc xe máy sau đợt lũ từ ngày 15/5 tại vùng đã công bố thiên tai',
      not_allowed: 'Thiệt hại ngoài vùng đã công bố',
    },
    th_new_home: {
      title: 'Xây nhà mới',
      allowed:
        'Tiền trả cho nhà thầu đã đăng ký thuế GTGT từ ngày 9 tháng 4 năm 2024 đến ngày 31 tháng 12 năm 2025, tính vào năm nhà hoàn thành\nChỉ phần triệu tròn được tính',
      not_allowed:
        'Khoản trả từ tháng 1 năm 2026\nCông trình khởi công ngoài thời gian trên và cải tạo nhà',
    },
    th_art: {
      title: 'Nghệ thuật Thái Lan',
      allowed:
        'Tác phẩm nghệ thuật thị giác của nghệ sĩ quốc gia, nghệ sĩ Silpathorn hoặc nghệ sĩ đã đăng ký, có hóa đơn thuế',
      not_allowed: 'Tác phẩm của nghệ sĩ khác và đồ lưu niệm',
    },
    th_political: {
      title: 'Quyên góp cho đảng chính trị',
      allowed:
        'Khoản công dân Thái Lan quyên góp cho đảng đã đăng ký\nTừ năm 2027, chỉ tính khi quyên góp qua e-Donation',
      not_allowed: 'Khoản quyên góp của công ty',
    },
    th_donations_double: {
      title: 'Quyên góp được tính gấp đôi',
      allowed:
        'Trường học, đại học, bệnh viện công, tổ chức thể thao và quỹ trong danh sách\nChỉ qua e-Donation',
      not_allowed: 'Khoản đã tính bên dưới',
    },
    th_donations: {
      title: 'Quyên góp khác',
      allowed: 'Quyên góp cho chùa, quỹ và tổ chức từ thiện qua e-Donation',
      not_allowed:
        'Biên lai giấy do các đơn vị này cấp từ tháng 1/2026\nKhoản vợ/chồng quyên góp khi không có thu nhập',
    },
    jp_employment: {
      title: 'Giảm trừ tiền lương',
      allowed: 'Mọi người có lương, theo biểu quy định',
    },
    jp_basic: {
      title: 'Giảm trừ cơ bản',
      allowed: 'Áp dụng cho mọi người, giảm dần khi thu nhập tăng',
    },
    jp_spouse: {
      title: 'Vợ/chồng',
      allowed: 'Vợ/chồng hợp pháp có lương thấp và thu nhập của bạn không quá ¥10 triệu',
    },
    jp_relatives: {
      title: 'Người phụ thuộc',
      allowed:
        'Người thân từ 16 tuổi có thu nhập thấp\nMức cao hơn cho người 19-22 tuổi và từ 70 tuổi',
    },
    jp_disability: {
      title: 'Khuyết tật',
      allowed:
        'Bạn, hoặc vợ/chồng hay người thân bạn chu cấp có lương tối đa ¥1,36 triệu\nCó giấy xác nhận khuyết tật, hoặc xác nhận của địa phương nếu từ 65 tuổi',
    },
    jp_alone: {
      title: 'Cha/mẹ đơn thân hoặc phụ nữ góa chồng',
      allowed: 'Người một mình nuôi con hoặc phụ nữ góa chồng có thu nhập tối đa ¥5 triệu',
    },
    jp_working_student: {
      title: 'Sinh viên đi làm',
      allowed: 'Sinh viên có thu nhập riêng thấp',
    },
    jp_social: {
      title: 'Bảo hiểm xã hội',
      allowed:
        'Bảo hiểm hưu trí, y tế, chăm sóc và việc làm bạn đã đóng\nTính cả phần của gia đình nếu bạn đóng',
      not_allowed: 'Phí bảo hiểm trừ từ lương hưu của người thân',
    },
    jp_ideco: {
      title: 'iDeCo',
      allowed: 'Khoản bạn tự đóng đã được trích từ tài khoản trong năm dương lịch',
      not_allowed:
        'Khoản đóng vào iDeCo của vợ/chồng\nKhoản đóng góp của nơi làm việc, cũng làm giảm hạn mức của chính bạn',
    },
    jp_mutual_aid: {
      title: 'Quỹ tương trợ doanh nghiệp nhỏ',
      allowed: 'Tiền bạn tự đóng vào 小規模企業共済',
      not_allowed: 'Khoản đóng cho người khác',
    },
    jp_life: {
      title: 'Bảo hiểm nhân thọ',
      allowed: 'Phí trên giấy xác nhận của công ty bảo hiểm cho hợp đồng từ năm 2012',
      not_allowed: 'Bảo tức bạn đã nhận\nBảo hiểm tích lũy dưới 5 năm',
    },
    jp_life_medical: {
      title: 'Bảo hiểm y tế và chăm sóc',
      allowed: 'Bảo hiểm nằm viện, ung thư và chăm sóc theo hợp đồng từ năm 2012',
      not_allowed: 'Bảo hiểm y tế công, khai ở trên',
    },
    jp_life_pension: {
      title: 'Bảo hiểm hưu trí tư nhân',
      allowed: 'Hợp đồng có điều khoản bổ sung về hưu trí (税制適格特約)',
      not_allowed: 'Niên kim biến đổi không có điều khoản này',
    },
    jp_earthquake: {
      title: 'Bảo hiểm động đất',
      allowed: 'Bảo hiểm cho nhà bạn ở và đồ dùng của bạn',
      not_allowed: 'Phần bảo hiểm hỏa hoạn',
    },
    jp_medical: {
      title: 'Chi phí y tế',
      allowed:
        'Điều trị, thuốc theo đơn và chăm sóc răng miệng cho gia đình sống cùng bạn\nTiền tàu hoặc xe buýt đến bệnh viện',
      not_allowed: 'Khám sức khỏe và vitamin\nXăng và phí đỗ xe',
    },
    jp_self_medication: {
      title: 'Tự mua thuốc điều trị',
      allowed: 'Thuốc mua tại nhà thuốc có ký hiệu thuộc chương trình này',
      not_allowed:
        'Khai cùng chi phí y tế vì chỉ được chọn một trong hai\nNăm không khám sức khỏe hoặc tiêm chủng',
    },
    jp_casualty: {
      title: 'Thiên tai và trộm cắp',
      allowed: 'Thiệt hại do thiên tai hoặc trộm cắp sau khi trừ tiền bảo hiểm',
      not_allowed: 'Lừa đảo\nNhà nghỉ dưỡng và đồ quý giá',
    },
    jp_donations: {
      title: 'Furusato và quyên góp khác',
      allowed:
        'Furusato nozei và quyên góp cho các tổ chức được duyệt\nPhần lớn khoản furusato nozei được trừ vào thuế cư trú năm sau, không hiển thị ở đây',
      not_allowed:
        'Khoản quyên góp theo cơ chế một cửa nếu bạn không nộp tờ khai\nKhoản chi để được nhận vào trường',
    },
    jp_npo: {
      title: 'Quyên góp cho NPO được chứng nhận',
      allowed:
        'NPO được chứng nhận và tổ chức công ích khi giảm trực tiếp số thuế có lợi hơn giảm trừ thu nhập',
      not_allowed: 'Quyên góp Furusato\nKhoản đã tính ở trên',
    },
    jp_home_loan: {
      title: 'Giảm thuế vay mua nhà',
      allowed:
        'Dư nợ cuối năm trên giấy xác nhận của bên cho vay\nPhần còn dư được trừ vào thuế cư trú, không hiển thị ở đây',
      not_allowed: 'Vay người thân hoặc vay dưới 10 năm\nNăm bạn không sống trong căn nhà đó',
    },
    tw_interest: {
      title: 'Lãi ngân hàng',
      allowed: 'Lãi tiền gửi ngân hàng trước thuế',
      not_allowed: 'Lãi sổ tiết kiệm bưu điện\nLãi trái phiếu và tín phiếu đã tính thuế tại nguồn',
    },
    tw_dividends: {
      title: 'Cổ tức',
      allowed: 'Cổ tức trước thuế từ công ty Đài Loan',
      not_allowed: 'Cổ tức từ nước ngoài',
    },
    tw_exemption: {
      title: 'Các khoản miễn thuế',
      allowed:
        'Bạn, vợ/chồng và từng người phụ thuộc\nMức cao hơn cho người từ 70 tuổi và con chưa thành niên của bạn',
    },
    tw_standard: {
      title: 'Giảm trừ tiêu chuẩn',
      allowed: 'Người không khai từng khoản với tổng mức cao hơn',
    },
    tw_salary: {
      title: 'Giảm trừ tiền lương',
      allowed: 'Từng người có thu nhập từ lương',
    },
    tw_savings: {
      title: 'Giảm trừ tiền tiết kiệm',
      allowed: 'Lãi tiền gửi ngân hàng của cả hộ',
    },
    tw_disability: {
      title: 'Khuyết tật',
      allowed: 'Thành viên trong hộ có thẻ khuyết tật',
    },
    tw_preschool: {
      title: 'Con tuổi mầm non',
      allowed: 'Con của bạn từ 6 tuổi trở xuống, mức cao hơn từ con thứ hai',
    },
    tw_care: {
      title: 'Chăm sóc dài hạn',
      allowed:
        'Cấp độ chăm sóc 2-8 và có dùng dịch vụ, 90 ngày tại cơ sở chăm sóc, hoặc đủ điều kiện thuê người chăm sóc nước ngoài\nChỉ khi chưa có khoản thu nhập nào chịu thuế suất 20%, hoặc cổ tức chịu thuế suất 28%',
    },
    tw_living: {
      title: 'Chênh lệch chi phí sinh hoạt cơ bản',
      allowed: 'Phần chi phí sinh hoạt cơ bản vượt tổng các khoản giảm trừ khác',
    },
    tw_rent: {
      title: 'Tiền thuê nhà',
      allowed: 'Tiền thuê nhà cho bạn hoặc con đang đi học\nKý túc xá',
      not_allowed: 'Phần được trợ cấp tiền thuê chi trả\nNhà dùng để kinh doanh, hoặc ở nước ngoài',
    },
    tw_tuition: {
      title: 'Học phí đại học',
      allowed: 'Học phí cao đẳng, đại học cho con, kể cả ở nước ngoài',
      not_allowed:
        'Học phí của bạn hoặc của vợ/chồng\nĐại học mở, và ba năm đầu của trường cao đẳng năm năm\nPhần nhà nước đã trả',
    },
    tw_social: {
      title: 'Bảo hiểm y tế và xã hội',
      allowed:
        'Bảo hiểm y tế quốc gia, lao động và lương hưu quốc gia cho bạn, vợ/chồng, cha mẹ và con',
      not_allowed: 'Phần nơi làm việc đóng',
    },
    tw_insurance: {
      title: 'Bảo hiểm nhân thọ và y tế',
      allowed: 'Bảo hiểm nhân thọ, y tế và tai nạn trong hạn mức từng người được bảo hiểm',
      not_allowed: 'Bảo hiểm ô tô và nhà ở\nHợp đồng bảo hiểm cho anh chị em',
    },
    tw_medical: {
      title: 'Y tế và sinh con',
      allowed:
        'Chi phí cho thành viên trong hộ tại bệnh viện, phòng khám công hoặc có hợp đồng bảo hiểm y tế',
      not_allowed: 'Phần bảo hiểm đã trả\nĐiều trị thẩm mỹ và trung tâm chăm sóc sau sinh',
    },
    tw_mortgage: {
      title: 'Lãi vay mua nhà',
      allowed:
        'Lãi khoản vay ngân hàng mua nhà của bạn, nơi một trong hai người đăng ký hộ khẩu, vượt phần giảm trừ tiết kiệm',
      not_allowed: 'Vay cải tạo nhà và vay tiêu dùng\nNhà bạn cho thuê',
    },
    tw_disaster: {
      title: 'Thiệt hại do thiên tai, hỏa hoạn',
      allowed: 'Thiệt hại do bão, động đất hoặc hỏa hoạn có xác nhận của cơ quan thuế',
      not_allowed: 'Phần được bảo hiểm hoặc tiền cứu trợ bù đắp',
    },
    tw_charity: {
      title: 'Quyên góp từ thiện',
      allowed: 'Tổ chức từ thiện, quỹ và hội văn hóa đã đăng ký',
      not_allowed: 'Quà tặng cá nhân\nHội nhóm chưa đăng ký',
    },
    tw_government: {
      title: 'Quyên góp cho chính phủ',
      allowed: 'Cơ quan nhà nước và lực lượng vũ trang',
      not_allowed: 'Tổ chức từ thiện tư nhân',
    },
    tw_political: {
      title: 'Quyên góp chính trị',
      allowed: 'Ứng viên đã đăng ký, tối đa NT$100.000 mỗi người, đảng và nhóm chính trị',
      not_allowed: 'Đảng giành dưới 1% số phiếu trong kỳ bầu cử gần nhất',
    },
    gb_interest: {
      title: 'Lãi tiền tiết kiệm',
      allowed: 'Tiền lãi từ ngân hàng và hiệp hội tín dụng nhà ở',
      not_allowed: 'Lãi ISA',
    },
    gb_dividends: {
      title: 'Cổ tức',
      allowed: 'Cổ tức từ cổ phiếu và quỹ',
      not_allowed: 'Cổ tức trong ISA hoặc quỹ hưu trí',
    },
    gb_personal: {
      title: 'Personal Allowance',
      allowed: 'Áp dụng cho mọi người, giảm dần khi thu nhập vượt £100.000',
    },
    gb_marriage: {
      title: 'Marriage Allowance',
      allowed:
        'Vợ/chồng hoặc bạn đời có đăng ký chuyển cho bạn khi bạn chịu thuế suất cơ bản (ở Scotland, tối đa là thuế suất trung gian)',
    },
    gb_blind: {
      title: 'Blind Person’s Allowance',
      allowed:
        'Người đã đăng ký là người khiếm thị nặng\nỞ Scotland và Bắc Ireland, người không thể làm công việc cần đến thị lực',
    },
    gb_subscriptions: {
      title: 'Hội phí nghề nghiệp',
      allowed: 'Tổ chức thuộc List 3 của HMRC, chẳng hạn cơ quan đăng ký hành nghề điều dưỡng',
      not_allowed: 'Hội phí trọn đời\nPhí do nơi làm việc trả',
    },
    gb_uniform: {
      title: 'Đồng phục và dụng cụ',
      allowed: 'Mức cố định của HMRC cho nghề của bạn hoặc phí giặt và sửa chữa bạn đã trả',
      not_allowed: 'Quần áo thường ngày, dù chỉ mặc khi làm việc',
    },
    gb_mileage: {
      title: 'Quãng đường đi công tác',
      allowed:
        'Mức HMRC quy định cho mỗi dặm đến gặp khách hàng hoặc đến địa điểm khác, trừ phần nơi làm việc đã trả',
      not_allowed:
        'Đi lại giữa nhà và nơi làm việc\nTiền nhiên liệu ngoài mức quy định hoặc xe công ty\nÁp dụng đủ mức cho phần vượt 10.000 dặm/năm vì phần này chỉ tính 25p/dặm, từ tháng 4/2027 là 35p/dặm',
    },
    gb_travel: {
      title: 'Công tác và thiết bị',
      allowed: 'Tiền tàu, khách sạn và thiết bị chỉ dùng cho công việc',
      not_allowed: 'Đi lại giữa nhà và nơi làm việc\nKhoản nơi làm việc đã hoàn trả',
    },
    gb_home_working: {
      title: 'Làm việc tại nhà',
      allowed: 'Mức cố định theo tuần khi nơi làm việc không có văn phòng cho bạn sử dụng',
      not_allowed: 'Tự chọn làm việc tại nhà',
    },
    gb_pension: {
      title: 'Đóng quỹ hưu trí',
      allowed: 'Tiền bạn đóng vào quỹ hưu trí cá nhân từ lương sau thuế',
      not_allowed:
        'Chương trình net pay và salary sacrifice đã trừ vào lương\nPhần nơi làm việc đóng\nTổng vượt £60.000/năm nếu không còn hạn mức dư từ 3 năm trước',
    },
    gb_pension_gross: {
      title: 'Hưu trí chưa được giảm thuế',
      allowed: 'Khoản đóng vào chương trình không tự cộng thêm tiền',
      not_allowed: 'Khoản đã được đơn vị cung cấp cộng thêm tiền',
    },
    gb_finance: {
      title: 'Lãi vay của chủ nhà cho thuê',
      allowed: 'Lãi vay thế chấp và phí vay cho nhà bạn cho thuê',
      not_allowed: 'Tiền trả nợ gốc',
    },
    gb_eis: {
      title: 'Cổ phiếu EIS',
      allowed: 'Cổ phiếu phát hành mới có giấy chứng nhận EIS3',
      not_allowed: 'Cổ phiếu của chính nơi bạn làm việc',
    },
    gb_seis: {
      title: 'Cổ phiếu SEIS',
      allowed: 'Cổ phiếu phát hành mới có giấy chứng nhận SEIS3',
      not_allowed: 'Cổ phiếu mua lại từ người khác',
    },
    gb_vct: {
      title: 'Cổ phiếu VCT',
      allowed: 'Cổ phiếu phát hành mới của Venture Capital Trust',
      not_allowed: 'Cổ phiếu mua lại từ người khác',
    },
    gb_gift_aid: {
      title: 'Quyên góp Gift Aid',
      allowed: 'Khoản quyên góp có tờ khai Gift Aid',
      not_allowed: 'Vé sự kiện, vé xổ số từ thiện và hàng hóa',
    },
    gb_shares: {
      title: 'Tặng cổ phiếu hoặc đất làm từ thiện',
      allowed: 'Cổ phiếu niêm yết hoặc đất tại Anh quốc tặng cho tổ chức từ thiện',
      not_allowed: 'Quà tặng cho câu lạc bộ thể thao',
    },
    ie_dividends: {
      title: 'Cổ tức',
      allowed: 'Cổ tức Ireland trước khi bị khấu trừ 25%: khoản 25% đó được tính là đã nộp',
      not_allowed:
        'Cổ tức từ nước ngoài: đó là thu nhập khác\nLãi tiền gửi và quỹ Ireland, tính thuế riêng',
    },
    ie_personal: {
      title: 'Giảm thuế cá nhân',
      allowed: 'Mọi người, mức gấp đôi cho cặp đôi tính thuế chung',
    },
    ie_work_credit: {
      title: 'Giảm thuế từ lương và lao động',
      allowed: 'Từng người trong hai bạn có lương hoặc lợi nhuận',
    },
    ie_widowed: {
      title: 'Giảm thuế cho người góa',
      allowed: 'Người góa không hưởng giảm thuế cho cha/mẹ đơn thân',
    },
    ie_single_parent: {
      title: 'Giảm thuế cho cha/mẹ đơn thân',
      allowed: 'Con sống cùng bạn và bạn được mở rộng bậc thuế suất chuẩn',
    },
    ie_home_carer: {
      title: 'Giảm thuế cho người chăm sóc tại nhà',
      allowed: 'Vợ/chồng chăm sóc người thân tại nhà nếu giảm thuế có lợi hơn mở rộng bậc thuế',
    },
    ie_incapacitated: {
      title: 'Con mất khả năng tự nuôi sống',
      allowed: 'Từng con vĩnh viễn không thể tự nuôi sống bản thân',
    },
    ie_relatives: {
      title: 'Người thân phụ thuộc',
      allowed: 'Người thân thu nhập thấp bạn nuôi dưỡng',
    },
    ie_age: {
      title: 'Giảm thuế theo tuổi',
      allowed: 'Bạn hoặc vợ/chồng từ 65 tuổi',
    },
    ie_blind: {
      title: 'Giảm thuế cho người mù',
      allowed: 'Có giấy xác nhận của bác sĩ chuyên khoa mắt',
    },
    ie_landlord: {
      title: 'Rental Income Relief',
      allowed: 'Một phần năm lợi nhuận cho thuê trong hạn mức quy định',
    },
    ie_health: {
      title: 'Chi phí y tế',
      allowed:
        'Phí khám bác sĩ đa khoa, chuyên khoa, viện phí và thuốc theo đơn\nBọc răng, chữa tủy và niềng răng có Form Med 2',
      not_allowed: 'Trám răng, lấy cao răng, khám mắt và kính mắt\nPhần bảo hiểm đã hoàn trả',
    },
    ie_rent: {
      title: 'Tiền thuê nhà',
      allowed: 'Nhà bạn ở, hoặc chỗ ở trong kỳ học của con đang đi học',
      not_allowed:
        'Tiền đặt cọc và hóa đơn sinh hoạt\nHợp đồng thuê có HAP hoặc RAS hoặc chủ nhà là người thân',
    },
    ie_tuition: {
      title: 'Học phí cao đẳng, đại học',
      allowed: 'Học phí và khoản đóng góp của sinh viên\nChỉ tính phần vượt mức quy định hằng năm',
      not_allowed: 'Phí đăng ký và lệ phí thi\nPhần được tài trợ hoặc do nơi làm việc trả',
    },
    ie_mortgage: {
      title: 'Lãi vay thế chấp',
      allowed:
        'Phần lãi bạn trả cho nhà ở chính tăng thêm so với năm 2022\nDư nợ từ €80.000 đến €500.000 vào cuối năm 2022',
      not_allowed: 'Bất động sản cho thuê\nToàn bộ tiền lãi vì chỉ tính phần tăng thêm',
    },
    ie_employer_insurance: {
      title: 'Bảo hiểm y tế tại nơi làm việc',
      allowed: 'Phí bảo hiểm nơi làm việc đóng cho bạn và gia đình',
      not_allowed: 'Hợp đồng bạn tự đóng phí vì phí đã được giảm',
    },
    ie_pension: {
      title: 'Đóng quỹ hưu trí',
      allowed: 'Khoản bạn tự đóng vào AVC, PRSA hoặc RAC',
      not_allowed: 'Khoản đã trừ từ lương trước thuế\nKhoản nơi làm việc đóng\nMy Future Fund',
    },
    ie_flat_rate: {
      title: 'Chi phí theo mức cố định',
      allowed:
        'Mức cố định cho nghề của bạn trong danh sách của Revenue, như điều dưỡng hoặc giáo viên',
      not_allowed: 'Nghề ngoài danh sách',
    },
    ie_remote: {
      title: 'Làm việc tại nhà',
      allowed: 'Điện, sưởi và internet băng rộng cho những ngày làm việc tại nhà',
      not_allowed: 'Máy tính xách tay và đồ nội thất\nPhần nơi làm việc đã hỗ trợ',
    },
    ie_work_costs: {
      title: 'Chi phí công việc khác',
      allowed: 'Phí đăng ký theo luật, dụng cụ và đồng phục bắt buộc cho công việc',
      not_allowed: 'Đi lại giữa nhà và nơi làm việc, khóa học và đoàn phí công đoàn',
    },
    ie_nursing_home: {
      title: 'Viện dưỡng lão',
      allowed: 'Phí bạn trả cho dịch vụ chăm sóc có điều dưỡng túc trực 24 giờ',
      not_allowed: 'Phần HSE chi trả trong Fair Deal',
    },
    ie_carer: {
      title: 'Thuê người chăm sóc',
      allowed: 'Người bạn thuê để chăm sóc người thân mất khả năng tự chăm sóc',
      not_allowed: 'Người giúp việc nhà\nChi phí HSE đã trả',
    },
    ie_income_protection: {
      title: 'Bảo hiểm thu nhập',
      allowed: 'Hợp đồng được duyệt để bù lương khi bạn ốm',
      not_allowed: 'Phí bảo hiểm đã trừ từ lương trước thuế',
    },
    ie_maintenance: {
      title: 'Cấp dưỡng',
      allowed: 'Tiền trả cho bạn đời cũ theo lệnh tòa hoặc văn bản cam kết',
      not_allowed: 'Tiền cấp dưỡng cho con\nKhoản tự nguyện',
    },
    us_interest: {
      title: 'Tiền lãi và cổ tức thông thường',
      allowed: 'Lãi ngân hàng và cổ tức chịu thuế suất thông thường của bạn',
      not_allowed: 'Lãi trái phiếu địa phương',
    },
    us_dividends: {
      title: 'Cổ tức ưu đãi thuế và lãi dài hạn',
      allowed: 'Ô 1b trên 1099-DIV\nLãi từ tài sản nắm giữ trên một năm',
      not_allowed: 'Lãi từ tài sản nắm giữ một năm trở xuống',
    },
    us_standard: {
      title: 'Giảm trừ tiêu chuẩn',
      allowed:
        'Người không khai từng khoản với tổng mức cao hơn\nMức cao hơn từ 65 tuổi hoặc khi bị mù',
    },
    us_senior: {
      title: 'Giảm trừ cho người cao tuổi',
      allowed: 'Bạn hoặc vợ/chồng từ 65 tuổi, mức giảm trừ thấp hơn khi thu nhập cao',
    },
    us_se_half: {
      title: 'Một nửa thuế tự kinh doanh',
      allowed: 'Người nộp thuế tự kinh doanh',
    },
    us_qbi: {
      title: 'Giảm trừ thu nhập kinh doanh',
      allowed:
        'Một phần năm lợi nhuận kinh doanh\nMức thấp hơn nếu không có nhân viên và thu nhập vượt khoảng $200.000 ($400.000 cho hai vợ chồng), thấp nhất trong ngành luật, y tế, tư vấn hoặc tài chính',
    },
    us_children: {
      title: 'Child Tax Credit',
      allowed: 'Con dưới 17 tuổi có số Social Security\nMức thấp hơn cho người phụ thuộc khác',
    },
    us_earned_income: {
      title: 'Earned Income Credit',
      allowed:
        'Người có lương hoặc lợi nhuận thấp, chủ yếu là người có con\nNếu không có con, từ 25 đến 64 tuổi\nVẫn được nhận tiền dù không phải nộp thuế',
    },
    us_charity: {
      title: 'Quyên góp',
      allowed:
        'Quyên góp từ thiện qua thẻ, séc hoặc trích lương\nMột số khoản được tính dù không khai từng khoản',
      not_allowed: 'Quà tặng cá nhân hoặc quyên góp cho chiến dịch chính trị\nVé xổ số từ thiện',
    },
    us_goods: {
      title: 'Quyên góp bằng hiện vật',
      allowed:
        'Quần áo, đồ nội thất và đồ dùng khác tặng tổ chức từ thiện, tính theo giá trị hiện tại\nCổ phiếu nắm giữ trên một năm, tối đa 30% thu nhập của bạn',
      not_allowed: 'Thời gian bạn bỏ ra\nĐồ xuống cấp',
    },
    us_mortgage: {
      title: 'Lãi vay thế chấp',
      allowed: 'Lãi trên tối đa $750.000 tiền vay để mua, xây hoặc cải tạo nhà bạn ở',
      not_allowed: 'Tiền trả nợ gốc\nVay dựa trên giá trị nhà để chi vào việc khác',
    },
    us_salt: {
      title: 'Thuế bang và địa phương',
      allowed: 'Thuế thu nhập hoặc thuế bán hàng của bang và thuế bất động sản',
      not_allowed: 'Thuế liên bang và thuế trên tiền lương\nPhí dịch vụ',
    },
    us_medical: {
      title: 'Chi phí y tế',
      allowed: 'Phí bác sĩ, nha sĩ, thuốc theo đơn và phí bảo hiểm bạn tự trả',
      not_allowed: 'Phẫu thuật thẩm mỹ\nPhí bảo hiểm đã trừ từ lương trước thuế',
    },
    us_ira: {
      title: 'IRA truyền thống',
      allowed: 'Khoản đóng cho năm đó đến hết hạn nộp tờ khai',
      not_allowed: 'Khoản đóng vào Roth IRA và 401(k)',
    },
    us_student_loan: {
      title: 'Lãi vay học tập',
      allowed: 'Tiền lãi trên 1098-E',
      not_allowed: 'Tiền trả nợ gốc\nKhoản vay từ gia đình',
    },
    us_hsa: {
      title: 'Tài khoản tiết kiệm y tế',
      allowed: 'Tiền bạn tự đóng',
      not_allowed: 'Tiền nơi làm việc đóng hoặc trích từ lương\nCác tháng tham gia Medicare',
    },
    us_educator: {
      title: 'Chi phí của nhà giáo',
      allowed: 'Đồ dùng lớp học cho giáo viên và trợ giảng từ bậc mầm non đến lớp 12',
      not_allowed: 'Dạy con tại nhà',
    },
    us_se_health: {
      title: 'Bảo hiểm y tế khi tự kinh doanh',
      allowed: 'Phí bảo hiểm cho bạn và gia đình',
      not_allowed: 'Các tháng bạn có thể tham gia bảo hiểm tại nơi làm việc',
    },
    us_se_pension: {
      title: 'SEP IRA',
      allowed: 'Tiền bạn đóng vào SEP IRA cho việc kinh doanh của mình',
      not_allowed: 'Chương trình Roth\nTiền đóng cho nhân viên: đó là chi phí kinh doanh',
    },
    us_solo_401k: {
      title: 'Solo 401(k)',
      allowed:
        'Tiền bạn đóng với tư cách vừa là chủ vừa là người lao động, khi không có nhân viên nào ngoài vợ/chồng',
      not_allowed: 'Chương trình Roth\nPhần hạn mức năm bạn đã dùng cho 401(k) tại nơi làm việc',
    },
    us_overtime: {
      title: 'Làm thêm giờ',
      allowed: 'Phần 50% trả thêm khi hưởng lương gấp rưỡi, tại ô 12 trên W-2',
      not_allowed: 'Lương ngày lễ\nTiền làm thêm chỉ được hưởng theo hợp đồng',
    },
    us_tips: {
      title: 'Tiền boa',
      allowed: 'Tiền boa bằng tiền mặt hoặc qua thẻ cho nghề trong danh sách của IRS',
      not_allowed:
        'Phí dịch vụ tự động cộng vào hóa đơn\nTiền boa vượt quá lợi nhuận kinh doanh của bạn',
    },
    us_car_loan: {
      title: 'Lãi vay mua ô tô',
      allowed: 'Ô tô mới lắp ráp tại Mỹ để bạn tự sử dụng, vay từ năm 2025',
      not_allowed: 'Xe đã qua sử dụng và xe thuê',
    },
    us_child_care: {
      title: 'Chăm sóc con và người phụ thuộc',
      allowed: 'Nhà trẻ, bảo mẫu hoặc trại ban ngày để bạn có thể đi làm',
      not_allowed: 'Trại qua đêm và học phí\nPhần FSA chăm sóc người phụ thuộc đã trả',
    },
    us_college: {
      title: '4 năm đầu đại học',
      allowed: 'Học phí, lệ phí và giáo trình cho sinh viên học ít nhất nửa thời gian',
      not_allowed:
        'Tiền phòng, ăn uống và đi lại\nKhoản hoàn vượt quá số thuế của bạn, với phần lớn sinh viên dưới 24 tuổi',
    },
    us_learning: {
      title: 'Khóa học khác',
      allowed: 'Học phí các năm sau, chương trình sau đại học hoặc khóa học kỹ năng nghề',
      not_allowed: 'Sinh viên mà bạn đã khai giảm thuế cho 4 năm đầu đại học',
    },
    us_saver: {
      title: 'Giảm thuế tiết kiệm hưu trí',
      allowed: 'Tiền bạn đóng vào IRA hoặc 401(k) khi thu nhập thấp',
      not_allowed: 'Sinh viên toàn thời gian và người phụ thuộc',
    },
    au_standard: {
      title: 'Giảm trừ tiêu chuẩn',
      allowed: 'Mọi người có lương, trừ đi các chi phí công việc đã khai',
    },
    au_low_income: {
      title: 'Giảm thuế cho người thu nhập thấp',
      allowed: 'Thu nhập thấp, do ATO tính',
    },
    au_worker: {
      title: 'Giảm thuế cho người Úc đi làm',
      allowed: 'Người nộp thuế trên tiền lương hoặc thu nhập kinh doanh',
    },
    au_senior: {
      title: 'Giảm thuế cao tuổi và hưu trí',
      allowed: 'Đủ tuổi hưởng Age Pension và có thu nhập thấp',
    },
    au_small_business: {
      title: 'Giảm thuế kinh doanh nhỏ',
      allowed: 'Một phần thuế trên lợi nhuận kinh doanh của bạn',
    },
    au_zone: {
      title: 'Giảm thuế theo vùng',
      allowed:
        'Nơi ở thường xuyên của bạn thuộc vùng sâu vùng xa\nATO tính thêm cho người phụ thuộc',
    },
    au_home: {
      title: 'Làm việc tại nhà',
      allowed:
        'Mức theo giờ của ATO bao gồm điện, internet, điện thoại và văn phòng phẩm\nNhật ký giờ làm và một hóa đơn cho mỗi loại chi phí',
      not_allowed: 'Tiền thuê nhà và lãi vay thế chấp\nKhai lại chi phí điện thoại hoặc internet',
    },
    au_car: {
      title: 'Ô tô dùng cho công việc',
      allowed:
        'Lái xe đến gặp khách hàng hoặc giữa hai nơi làm việc, tối đa 5.000 km mỗi xe\nĐược tính nhiều hơn theo chi phí thực tế nếu có sổ hành trình',
      not_allowed: 'Đi từ nhà đến nơi làm việc\nXe do nơi làm việc cấp',
    },
    au_travel: {
      title: 'Đi công tác',
      allowed:
        'Vé máy bay, taxi và phí đường bộ cho công việc\nKhách sạn và tiền ăn khi công tác qua đêm',
      not_allowed: 'Đi lại giữa nhà và nơi làm việc\nKhoản nơi làm việc đã hoàn trả',
    },
    au_clothing: {
      title: 'Trang phục đi làm và giặt là',
      allowed: 'Đồng phục có logo, giày và quần áo bảo hộ\nChi phí giặt các món này',
      not_allowed: 'Bộ com lê và quần dài đen trơn',
    },
    au_study: {
      title: 'Khóa học phục vụ công việc',
      allowed: 'Học phí và giáo trình cho công việc hiện tại',
      not_allowed: 'Khoản HECS-HELP và tiền trả nợ vay\nHọc để chuyển nghề',
    },
    au_tools: {
      title: 'Dụng cụ, điện thoại và chi phí khác',
      allowed:
        'Dụng cụ và thiết bị tính theo phần dùng cho công việc\nĐồ đắt tiền được trừ dần mỗi năm',
      not_allowed: 'Mọi khoản nơi làm việc đã trả\nPhí giữ trẻ và tiền phạt',
    },
    au_union: {
      title: 'Đoàn phí và hội phí nghề nghiệp',
      allowed:
        'Đoàn phí công đoàn và hội phí nghề nghiệp\nĐược tính thêm ngoài mức giảm trừ tiêu chuẩn',
      not_allowed: 'Phí câu lạc bộ giao lưu',
    },
    au_tax_agent: {
      title: 'Đại lý thuế',
      allowed: 'Phí đại lý đã đăng ký\nPhần mềm khai thuế',
      not_allowed: 'Tiền phạt và tiền lãi ATO thu',
    },
    au_super: {
      title: 'Super cá nhân',
      allowed:
        'Khoản nộp từ tài khoản ngân hàng của bạn vào quỹ của chính bạn\nQuỹ đã xác nhận thông báo ý định của bạn\nTrên $250.000 tổng thu nhập và super, 15% nữa được tính riêng',
      not_allowed:
        'Salary sacrifice và phần nơi làm việc đóng\nTừ 67 tuổi trừ khi đã làm 40 giờ trong 30 ngày, từ 75 tuổi không được tính',
    },
    au_income_protection: {
      title: 'Bảo hiểm thu nhập',
      allowed: 'Bảo hiểm bù lương khi bạn không thể làm việc',
      not_allowed: 'Bảo hiểm nhân thọ hoặc bệnh hiểm nghèo\nPhí bảo hiểm đóng qua super',
    },
    au_investment_costs: {
      title: 'Chi phí đầu tư',
      allowed: 'Lãi vay mua cổ phiếu\nPhí duy trì tài khoản',
      not_allowed: 'Phí lập kế hoạch đầu tư ban đầu',
    },
    au_donations: {
      title: 'Quyên góp',
      allowed: 'Tổ chức từ thiện có tư cách DGR\nQuyên góp qua nơi làm việc',
      not_allowed: 'Vé xổ số từ thiện và gây quỹ cộng đồng\nQuà tặng gia đình',
    },
    au_political: {
      title: 'Quyên góp chính trị',
      allowed:
        'Quyên góp và hội phí cho đảng đã đăng ký, tối đa $1.500\nQuyên góp cho nghị sĩ hoặc ứng cử viên độc lập, tối đa $1.500',
      not_allowed: 'Khoản quyên góp của doanh nghiệp',
    },
    au_spouse_super: {
      title: 'Super cho vợ/chồng',
      allowed: 'Tiền sau thuế bạn tự đóng vào quỹ của vợ/chồng',
      not_allowed: 'Chia lại khoản bạn đã đóng',
    },
    au_benefits: {
      title: 'Trợ cấp chính phủ',
      allowed: 'JobSeeker, Youth Allowance hoặc Austudy, cũng khai vào thu nhập khác',
      not_allowed: 'Age Pension và các khoản trợ cấp gia đình',
    },
    au_private_health: {
      title: 'Bảo hiểm y tế tư nhân',
      allowed: 'Phí bảo hiểm nằm viện hoặc dịch vụ bổ sung bạn đã đóng khi chưa trừ khoản hoàn phí',
      not_allowed: 'Phí đã được công ty bảo hiểm giảm\nPhụ phí Lifetime và hóa đơn y tế',
    },
    au_franking: {
      title: 'Franking credits',
      allowed: 'Khoản giảm thuế trên sao kê cổ tức, cũng khai vào thu nhập khác',
      not_allowed: 'Cổ phiếu nắm giữ dưới 45 ngày, khi khoản giảm thuế cả năm đạt $5.000',
    },
    ca_basic: {
      title: 'Mức cơ bản cho cá nhân',
      allowed: 'Mọi người, mức thấp hơn khi thu nhập cao',
    },
    ca_employment: {
      title: 'Canada employment amount',
      allowed: 'Mọi người có việc làm',
    },
    ca_contributions: {
      title: 'CPP và EI',
      allowed: 'Phần đóng cơ bản của bạn trên T4',
    },
    ca_cpp: {
      title: 'CPP bổ sung',
      allowed: 'Phần bạn đóng thêm vào CPP',
    },
    ca_spouse: {
      title: 'Mức cho vợ/chồng',
      allowed: 'Bạn đời có ít hoặc không có thu nhập',
    },
    ca_eligible: {
      title: 'Người phụ thuộc đủ điều kiện',
      allowed: 'Một con sống cùng bạn khi bạn không có bạn đời',
    },
    ca_age: {
      title: 'Mức theo tuổi',
      allowed: 'Từ 65 tuổi, mức giảm dần khi thu nhập tăng',
    },
    ca_pension: {
      title: 'Mức cho lương hưu',
      allowed: 'Lương hưu tư nhân hoặc tiền nhận từ RRIF',
    },
    ca_disability: {
      title: 'Mức cho người khuyết tật',
      allowed: 'Người có T2201 được duyệt và phần con chuyển cho bạn',
    },
    ca_manitoba: {
      title: 'Trợ cấp gia đình Manitoba',
      allowed: 'Bạn, bạn đời và con của bạn, giảm dần khi thu nhập tăng',
    },
    ca_saskatchewan: {
      title: 'Mức cho gia đình ở Saskatchewan',
      allowed: 'Từng con dưới 18 tuổi\nBạn từ 65 tuổi',
    },
    ca_home_buyers: {
      title: 'Mức cho người mua nhà',
      allowed:
        'Nhà đầu tiên của bạn, trong năm bạn mua\nMột mức cho căn nhà, chia cho tất cả người mua',
    },
    ca_workers_benefit: {
      title: 'Trợ cấp người lao động',
      allowed:
        'Người từ 19 tuổi có lương hoặc lợi nhuận thấp\nVẫn được nhận tiền dù không phải nộp thuế',
    },
    ca_rrsp: {
      title: 'RRSP',
      allowed:
        'RRSP của bạn hoặc RRSP cho vợ/chồng\nTính cả các khoản đóng trong 60 ngày đầu năm sau',
      not_allowed: 'Tiền gửi TFSA\nKhoản hoàn trả Home Buyers’ Plan',
    },
    ca_fhsa: {
      title: 'Tài khoản tiết kiệm mua nhà lần đầu',
      allowed: 'Tiền đóng vào FHSA của bạn chậm nhất ngày 31/12',
      not_allowed: 'Tiền chuyển từ RRSP',
    },
    ca_child_care: {
      title: 'Giữ trẻ',
      allowed:
        'Nhà trẻ, bảo mẫu hoặc trại ban ngày để bạn có thể đi làm\nNgười có thu nhập thấp hơn trong hai bạn khai',
      not_allowed:
        'Học phí và lớp thể thao\nNgười thân dưới 18 tuổi làm người trông trẻ\nTrông trẻ 17 tuổi',
    },
    ca_union: {
      title: 'Đoàn phí và hội phí nghề nghiệp',
      allowed: 'Phí hằng năm tại ô 44 trên T4 hoặc trên biên lai',
      not_allowed: 'Phí gia nhập và phí giấy phép',
    },
    ca_home_office: {
      title: 'Văn phòng tại nhà',
      allowed:
        'Phần tiền thuê nhà, điện, sưởi và internet dùng cho công việc\nNơi làm việc đã ký T2200',
      not_allowed: 'Lãi vay thế chấp\nĐồ nội thất',
    },
    ca_moving: {
      title: 'Chuyển nhà vì công việc',
      allowed: 'Nhà mới gần nơi làm việc mới hoặc nơi học toàn thời gian hơn ít nhất 40 km',
      not_allowed: 'Khoản nơi làm việc đã hoàn trả',
    },
    ca_investment_costs: {
      title: 'Chi phí đầu tư',
      allowed: 'Lãi vay để tạo thu nhập\nPhí tài khoản chịu thuế',
      not_allowed:
        'Phí RRSP, FHSA hoặc TFSA\nHoa hồng giao dịch\nKhoản vay cho tài sản chỉ có thể sinh lãi vốn',
    },
    ca_medical: {
      title: 'Chi phí y tế',
      allowed:
        'Nha sĩ, thuốc theo đơn, kính mắt và phí bảo hiểm y tế tư nhân\nBất kỳ khoảng 12 tháng nào kết thúc trong năm',
      not_allowed: 'Phòng tập và vitamin\nPhần bảo hiểm đã hoàn trả',
    },
    ca_training: {
      title: 'Canada training credit',
      allowed:
        'Một nửa học phí, tối đa bằng hạn mức trên thông báo tính thuế\nNhập học phí này ở cả mục “Học phí”',
      not_allowed: 'Người dưới 26 hoặc trên 65 tuổi',
    },
    ca_tuition: {
      title: 'Học phí',
      allowed: 'Học phí trên T2202 hoặc giấy xác nhận từ nước ngoài',
      not_allowed: 'Sách và nhà ở\nPhần nơi làm việc đã trả',
    },
    ca_student_loan: {
      title: 'Lãi vay học tập',
      allowed: 'Lãi khoản vay học tập của chính phủ',
      not_allowed: 'Vay ngân hàng và hạn mức tín dụng\nTiền trả nợ gốc',
    },
    ca_accessibility: {
      title: 'Cải tạo nhà để dễ tiếp cận',
      allowed: 'Đường dốc, tay vịn và buồng tắm không bậc',
      not_allowed: 'Sửa chữa và thiết bị gia dụng\nChi phí bạn cũng khai ở mục y tế',
    },
    ca_dividends: {
      title: 'Giảm thuế cổ tức',
      allowed:
        'Khoản giảm thuế liên bang trên T5 (ô 12 và 26)\nTỉnh của bạn cũng có một khoản, không tính ở đây',
      not_allowed: 'Cổ tức nước ngoài',
    },
    ca_educator: {
      title: 'Vật dụng lớp học',
      allowed:
        'Vật dụng do giáo viên hoặc người giáo dục mầm non tự mua\nMáy tính hoặc máy in mà nhà trường không cấp',
      not_allowed: 'Đồ nội thất\nPhần nhà trường đã hoàn trả',
    },
    ca_support_worker: {
      title: 'Giảm thuế nhân viên hỗ trợ',
      allowed: 'Lương mà nơi làm việc xác nhận là công việc hỗ trợ cá nhân',
      not_allowed: 'Lương từ các công việc khác',
    },
    ca_donations: {
      title: 'Quyên góp',
      allowed: 'Tổ chức từ thiện đã đăng ký, có biên lai chính thức',
      not_allowed: 'Quà tặng cá nhân\nVé xổ số từ thiện',
    },
    ca_political: {
      title: 'Quyên góp chính trị',
      allowed: 'Đảng và ứng cử viên liên bang, có biên lai chính thức',
      not_allowed: 'Đảng cấp tỉnh, vốn có khoản giảm thuế riêng',
    },
    de_work_lump: {
      title: 'Mức khoán cho người làm công',
      allowed: 'Mọi người có lương, trừ đi chi phí công việc đã khai',
    },
    de_special_lump: {
      title: 'Mức khoán cho chi phí đặc biệt',
      allowed: 'Mọi người không có khoản quyên góp, phí giữ trẻ hoặc chi phí tương tự',
    },
    de_single_parent: {
      title: 'Giảm trừ cho cha/mẹ đơn thân',
      allowed: 'Không có người lớn khác trong nhà\nThêm cho mỗi con tiếp theo',
    },
    de_disability: {
      title: 'Mức khoán cho người khuyết tật',
      allowed: 'Theo mức độ ghi trong thông báo, thay cho chi phí chăm sóc thực tế',
    },
    de_carer: {
      title: 'Mức khoán cho người chăm sóc',
      allowed: 'Chăm sóc không lương tại nhà, theo cấp độ chăm sóc',
    },
    de_students: {
      title: 'Con đang học nghề',
      allowed: 'Con đã trưởng thành đang học nghề và sống xa nhà',
    },
    de_children: {
      title: 'Giảm trừ cho con',
      allowed:
        'Được tính khi tiết kiệm nhiều hơn trợ cấp trẻ em, khi đó trợ cấp trẻ em sẽ được bù trừ',
    },
    de_commute: {
      title: 'Đi lại đến nơi làm việc',
      allowed:
        'Một chiều đến nơi làm việc, cho mỗi km tròn và mỗi ngày đến văn phòng\nĐi xe riêng không giới hạn; đi tàu, xe buýt hoặc xe đạp tối đa €4.500, hoặc theo giá vé nếu cao hơn',
      not_allowed: 'Chiều về\nNgày làm việc tại nhà',
    },
    de_home_office: {
      title: 'Làm việc tại nhà',
      allowed: 'Những ngày bạn chủ yếu làm việc tại nhà, có trong danh sách',
      not_allowed: 'Những ngày bạn cũng đến văn phòng, trừ khi ở đó bạn không có bàn làm việc',
    },
    de_work_costs: {
      title: 'Thiết bị và khóa học cho công việc',
      allowed: 'Máy tính xách tay, khóa học, xin việc và đi công tác',
      not_allowed: 'Quần áo thường ngày\nKhoản nơi làm việc đã hoàn trả',
    },
    de_second_home: {
      title: 'Nhà ở thứ hai vì công việc',
      allowed: 'Tiền thuê và phí, tối đa €1.000 một tháng\nMột chuyến về nhà mỗi tuần',
      not_allowed: 'Nhà chính ở với bố mẹ mà bạn không chia sẻ chi phí',
    },
    de_union: {
      title: 'Phí công đoàn',
      allowed: 'Phí công đoàn, cộng thêm ngoài mức khoán',
      not_allowed: 'Hiệp hội nghề nghiệp: đó là chi phí công việc',
    },
    de_pension: {
      title: 'Đóng bảo hiểm hưu trí nhà nước',
      allowed: 'Phần bạn đóng, dòng 23 trên giấy xác nhận',
      not_allowed: 'Phần nơi làm việc đóng',
    },
    de_basisrente: {
      title: 'Basisrente (Rürup)',
      allowed: 'Khoản bạn đóng vào quỹ hưu trí cơ bản được chứng nhận',
      not_allowed: 'Chương trình hưu trí tư nhân thông thường',
    },
    de_health: {
      title: 'Bảo hiểm y tế',
      allowed: 'Bảo hiểm bắt buộc, dòng 25\nBảo hiểm tư nhân cơ bản, trừ đi phần nơi làm việc đóng',
      not_allowed: 'Quyền lợi thêm như phòng riêng',
    },
    de_care: {
      title: 'Bảo hiểm chăm sóc dài hạn',
      allowed: 'Phần bạn đóng, dòng 26 trên giấy xác nhận',
      not_allowed: 'Phần nơi làm việc đóng',
    },
    de_insurance: {
      title: 'Bảo hiểm khác',
      allowed:
        'Bảo hiểm thất nghiệp (dòng 27)\nBảo hiểm trách nhiệm, tai nạn, mất khả năng lao động và nhân thọ có thời hạn',
      not_allowed: 'Bảo hiểm tài sản trong nhà, pháp lý và thân xe',
    },
    de_church_tax: {
      title: 'Thuế nhà thờ đã nộp',
      allowed: 'Số bạn đã nộp trong năm, trừ khoản hoàn lại',
      not_allowed: 'Thuế nhà thờ trên khoản đầu tư chịu thuế suất cố định',
    },
    de_childcare: {
      title: 'Giữ trẻ',
      allowed: 'Nhà trẻ, người giữ trẻ hoặc trông trẻ sau giờ học, trả bằng chuyển khoản',
      not_allowed: 'Bữa ăn, lớp học và thể thao\nTiền mặt',
    },
    de_school: {
      title: 'Học phí',
      allowed: 'Trường tư được công nhận ở EU hoặc EEA',
      not_allowed: 'Nội trú và bữa ăn\nĐại học',
    },
    de_first_training: {
      title: 'Bằng đầu tiên hoặc đào tạo nghề',
      allowed: 'Học phí, tài liệu và đi lại cho lần đào tạo đầu tiên',
      not_allowed: 'Đào tạo về sau: đó là chi phí công việc',
    },
    de_medical: {
      title: 'Chi phí y tế',
      allowed:
        'Nha sĩ, thuốc kê đơn, kính mắt và viện dưỡng lão\nMức cố định €900 cho đi lại với mức độ 80, hoặc 70 có ký hiệu G; €4.500 với aG, H, Bl hoặc TBl',
      not_allowed: 'Phần bảo hiểm đã trả\nThực phẩm ăn kiêng và chi phí ly hôn',
    },
    de_support: {
      title: 'Hỗ trợ người thân',
      allowed: 'Chuyển khoản cho cha mẹ hoặc con đã trưởng thành đang gặp khó khăn',
      not_allowed: 'Con mà bạn nhận trợ cấp trẻ em\nPhần thu nhập riêng của họ vượt €624',
    },
    de_household: {
      title: 'Giúp việc tại nhà',
      allowed: 'Người dọn dẹp, làm vườn hoặc chăm sóc, trả bằng chuyển khoản',
      not_allowed: 'Vật liệu\nTiền mặt\nNgười giúp việc làm mini-job, trên €2.550 một năm',
    },
    de_craftsmen: {
      title: 'Thợ thủ công',
      allowed: 'Tiền công và đi lại cho công việc sửa chữa nhà',
      not_allowed: 'Vật liệu và xây mới\nCông việc được nhà nước trợ cấp',
    },
    de_energy: {
      title: 'Cải tạo tiết kiệm năng lượng',
      allowed:
        'Toàn bộ chi phí cách nhiệt, cửa sổ hoặc hệ thống sưởi: khai lại trong từng năm của ba năm, sáu phần bảy trong năm thứ ba, tối đa €171.428\nNhà của chính bạn, trên 10 năm tuổi',
      not_allowed: 'Nhà bạn cho thuê\nCông việc được nhà nước trợ cấp',
    },
    de_energy_2027: {
      title: 'Cải tạo tiết kiệm năng lượng',
      allowed:
        'Toàn bộ chi phí cách nhiệt, cửa sổ hoặc hệ thống sưởi: khai lại trong từng năm của ba năm\nNhà của chính bạn, trên 10 năm tuổi',
      not_allowed: 'Nhà bạn cho thuê\nCông việc được nhà nước trợ cấp',
    },
    de_donations: {
      title: 'Quyên góp',
      allowed: 'Tổ chức từ thiện, nhà thờ và quỹ',
      not_allowed: 'Phí câu lạc bộ thể thao\nVé số',
    },
    de_party: {
      title: 'Quyên góp cho đảng',
      allowed: 'Quà tặng và đảng phí cho một đảng chính trị',
      not_allowed: 'Đảng bị loại khỏi nguồn tài trợ của nhà nước',
    },
    fr_ten: {
      title: 'Trừ 10% cho chi phí công việc',
      allowed: 'Mọi người có lương, mỗi người tính riêng',
    },
    fr_pension_ten: {
      title: 'Trừ 10% cho lương hưu',
      allowed: 'Lương hưu và tiền cấp dưỡng bạn nhận',
    },
    fr_elder: {
      title: 'Trên 65 tuổi hoặc khuyết tật',
      allowed: 'Mỗi người trong hai bạn, khi thu nhập khiêm tốn',
    },
    fr_family: {
      title: 'Thương số gia đình',
      allowed:
        'Nửa phần cho mỗi con trong hai con đầu, sau đó một phần đầy đủ\nThêm khi khuyết tật hoặc nuôi con một mình',
    },
    fr_rebate: {
      title: 'Giảm thuế khi thuế thấp',
      allowed: 'Mọi người có thuế thấp (décote)',
    },
    fr_real_costs: {
      title: 'Chi phí công việc thực tế',
      allowed: 'Đi lại, theo biểu chính thức\nBữa ăn ngoài nhà, quần áo làm việc và khóa học',
      not_allowed: 'Hơn 40 km mỗi chiều mà không có lý do\nKhoản nơi làm việc đã hoàn trả',
    },
    fr_home_help: {
      title: 'Giúp việc tại nhà',
      allowed: 'Dọn dẹp, dạy kèm hoặc trông trẻ tại nhà bạn',
      not_allowed:
        'Tiền mặt\nKhoản giảm thuế đã trừ vào hóa đơn\nTrên €5.000 cho làm vườn, €3.000 cho hỗ trợ CNTT hoặc €500 cho sửa chữa nhỏ',
    },
    fr_childcare: {
      title: 'Giữ trẻ ngoài nhà',
      allowed: 'Nhà trẻ, người giữ trẻ đã đăng ký hoặc trông trẻ sau giờ học',
      not_allowed: 'Bữa ăn\nTrẻ từ 6 tuổi trở lên vào ngày 1/1',
    },
    fr_plan: {
      title: 'Kế hoạch hưu trí (PER)',
      allowed: 'Khoản bạn tự nguyện đóng',
      not_allowed: 'Khoản đóng từ tuổi 70\nKhoản đóng bạn chọn không trừ',
    },
    fr_maintenance: {
      title: 'Tiền cấp dưỡng',
      allowed: 'Con sống với phụ huynh kia\nCha mẹ gặp khó khăn, hoặc vợ/chồng cũ theo phán quyết',
      not_allowed: 'Quyền nuôi con chung\nChi phí thăm con',
    },
    fr_adult_child: {
      title: 'Hỗ trợ con đã trưởng thành',
      allowed: 'Tiền thuê nhà, ăn uống và chuyển khoản cho con đang gặp khó khăn',
      not_allowed: 'Con đã khai trong tờ khai của chính con',
    },
    fr_union: {
      title: 'Phí công đoàn',
      allowed:
        'Công đoàn của người làm công và người nghỉ hưu, tối đa 1% tiền lương hoặc lương hưu của chính đoàn viên',
      not_allowed: 'Hội phí bạn đã tính trong chi phí công việc thực tế',
    },
    fr_sme: {
      title: 'Cổ phần công ty nhỏ',
      allowed: 'Cổ phần mới của công ty chưa niêm yết, mua bằng tiền mặt',
      not_allowed: 'Cổ phiếu niêm yết\nCổ phần bán lại trong vòng năm năm',
    },
    fr_gifts_aid: {
      title: 'Quyên góp cho tổ chức trợ giúp',
      allowed:
        'Bữa ăn, chăm sóc hoặc chỗ ở miễn phí cho người khó khăn\nGiúp nạn nhân bạo lực gia đình',
      not_allowed: 'Quà tặng mà bạn nhận lại thứ gì đó',
    },
    fr_gifts: {
      title: 'Quyên góp khác',
      allowed: 'Nghiên cứu, nghệ thuật, thể thao, tôn giáo và các tổ chức từ thiện khác',
      not_allowed: 'Mua hàng và vé số',
    },
    fr_party: {
      title: 'Đảng chính trị',
      allowed: 'Hội phí và quà tặng bằng thẻ hoặc chuyển khoản',
      not_allowed: 'Tiền mặt',
    },
    fr_care_home: {
      title: 'Viện dưỡng lão',
      allowed: 'Chi phí ăn ở và chăm sóc của người có tên trong tờ khai của bạn',
      not_allowed: 'Chăm sóc y tế\nHóa đơn của cha mẹ: đó là tiền cấp dưỡng',
    },
    nl_general: {
      title: 'Giảm thuế chung',
      allowed: 'Mọi người, giảm dần khi thu nhập tăng',
    },
    nl_labour: {
      title: 'Giảm thuế lao động',
      allowed: 'Mọi người có lương hoặc lợi nhuận',
    },
    nl_parent: {
      title: 'Giảm thuế cho phụ huynh đi làm',
      allowed: 'Con dưới 12 tuổi sống cùng nhà\nChỉ người kiếm ít hơn',
    },
    nl_elderly: {
      title: 'Giảm thuế cho người cao tuổi',
      allowed: 'Đến tuổi hưởng lương hưu nhà nước, giảm dần khi thu nhập cao hơn',
    },
    nl_elderly_single: {
      title: 'Giảm thuế người cao tuổi độc thân',
      allowed: 'Mọi người nhận lương hưu nhà nước mức dành cho người độc thân',
    },
    nl_self_employed: {
      title: 'Giảm trừ cho người tự kinh doanh',
      allowed: 'Từ 1.225 giờ trở lên trong việc kinh doanh của bạn\nThêm cho người mới bắt đầu',
    },
    nl_small_business: {
      title: 'Miễn thuế kinh doanh nhỏ',
      allowed: 'Một phần của mọi khoản lợi nhuận kinh doanh',
    },
    nl_mortgage: {
      title: 'Lãi vay thế chấp',
      allowed:
        'Lãi khoản vay mua nhà bạn đang ở, tối đa 30 năm\nKhoản vay từ 2013 chỉ khi bạn trả dần hằng tháng\nCông chứng, định giá và tư vấn cho khoản vay',
      not_allowed: 'Tiền gốc trả cho chính khoản vay\nHóa đơn môi giới nhà đất và cải tạo',
    },
    nl_commute: {
      title: 'Phương tiện công cộng đi làm',
      allowed:
        'Số tiền trong bảng đi lại theo quãng đường và số ngày của bạn, trừ phần nơi làm việc đã trả',
      not_allowed: 'Ô tô hoặc xe đạp\nDưới 10 km mỗi chiều',
    },
    nl_annuity: {
      title: 'Hưu trí tư nhân (lijfrente)',
      allowed: 'Khoản đóng vào tài khoản hoặc hợp đồng niên kim, trong hạn mức niên kim của bạn',
      not_allowed: 'Khoản đóng hưu trí qua nơi làm việc\nTiền tiết kiệm thông thường',
    },
    nl_disability: {
      title: 'Bảo hiểm mất khả năng lao động',
      allowed: 'Bảo hiểm tư nhân chi trả thu nhập định kỳ',
      not_allowed: 'Bảo hiểm chi trả một lần\nPhí bảo hiểm qua nơi làm việc',
    },
    nl_medical: {
      title: 'Bác sĩ và nha sĩ',
      allowed: 'Điều trị mà bảo hiểm y tế của bạn không chi trả',
      not_allowed:
        'Phí bảo hiểm y tế và mức tự chi trả (eigen risico)\nPhần lẽ ra đã được hoàn trả',
    },
    nl_medicine: {
      title: 'Thuốc, thiết bị hỗ trợ và đi lại',
      allowed:
        'Thuốc theo đơn, máy trợ thính và đi khám bác sĩ\nMức cố định cho chế độ ăn theo đơn\nGiúp việc tại nhà vì bệnh, có hóa đơn; nếu thu nhập trên khoảng €40.000, chỉ tính phần vượt 1 đến 3% thu nhập đó',
      not_allowed: 'Kính mắt, xe lăn và xe điện cho người khuyết tật\nPhí bảo hiểm y tế',
    },
    nl_gifts: {
      title: 'Quyên góp một lần',
      allowed:
        'Chuyển khoản cho tổ chức từ thiện có tư cách ANBI\nANBI văn hóa được tính gấp 1,25 lần: hãy nhập số tiền đã nhân lên, phần thêm tối đa €1.250',
      not_allowed: 'Tiền mặt và vé số',
    },
    nl_gifts_periodic: {
      title: 'Quyên góp theo văn bản',
      allowed:
        'Cùng số tiền mỗi năm trong ít nhất năm năm, theo thỏa thuận bằng văn bản với một ANBI hoặc câu lạc bộ từ 25 thành viên trở lên',
      not_allowed: 'Quà tặng trước khi bạn ký',
    },
    nl_alimony: {
      title: 'Cấp dưỡng cho bạn đời',
      allowed: 'Khoản trả cho vợ/chồng cũ',
      not_allowed: 'Tiền cấp dưỡng nuôi con\nPhí luật sư',
    },
    nl_weekend_care: {
      title: 'Chăm sóc tại nhà người thân khuyết tật',
      allowed:
        'Những ngày con, anh chị em hoặc người bạn giám hộ, từ 21 tuổi trở lên, từ một cơ sở chăm sóc về nhà\nĐưa đón họ bằng ô tô, €0,25 mỗi km',
      not_allowed: 'Chi phí đã được hoàn lại',
    },
    es_savings: {
      title: 'Lãi, cổ tức và lãi vốn',
      allowed: 'Chịu thuế theo biểu riêng',
      not_allowed: 'Khoản lỗ bạn chưa bù trừ',
    },
    es_flat_costs: {
      title: 'Mức khoán chi phí công việc',
      allowed: 'Mọi người có lương\nThêm khi khuyết tật',
    },
    es_work_cut: {
      title: 'Giảm trừ cho lương thấp',
      allowed: 'Lương thấp, không có nhiều thu nhập khác',
    },
    es_joint: {
      title: 'Khai chung',
      allowed: 'Cặp vợ chồng, hoặc cha/mẹ đơn thân có con',
    },
    es_minimum: {
      title: 'Mức tối thiểu cá nhân và gia đình',
      allowed: 'Bạn, con và cha mẹ sống cùng nhà\nThêm từ 65 tuổi hoặc khi khuyết tật',
    },
    es_low_wage: {
      title: 'Giảm thuế cho lương thấp',
      allowed: 'Lương quanh mức lương tối thiểu',
    },
    es_maternity: {
      title: 'Giảm thuế thai sản',
      allowed: 'Mỗi con dưới 3 tuổi\nVẫn được nhận tiền dù không phải nộp thuế',
    },
    es_large_family: {
      title: 'Giảm thuế gia đình đông con',
      allowed:
        'Gia đình có danh hiệu chính thức, khi bạn đang đi làm hoặc nhận trợ cấp\nMỗi người một nửa khi cả cha và mẹ cùng khai\nVẫn được nhận tiền dù không phải nộp thuế',
    },
    es_social: {
      title: 'An sinh xã hội',
      allowed: 'Khoản bạn tự đóng, ghi trên giấy xác nhận',
      not_allowed: 'Khoản nơi làm việc đóng',
    },
    es_union: {
      title: 'Phí công đoàn',
      allowed: 'Tư cách thành viên công đoàn',
      not_allowed: 'Phí đảng chính trị',
    },
    es_college: {
      title: 'Phí hội nghề nghiệp',
      allowed: 'Khoản phí mà nghề nghiệp của bạn yêu cầu phải đóng',
      not_allowed: 'Hiệp hội tự nguyện và khóa học',
    },
    es_legal: {
      title: 'Chi phí pháp lý kiện chủ lao động',
      allowed: 'Luật sư cho vụ sa thải hoặc đòi lương',
      not_allowed: 'Ly hôn và các vụ việc riêng tư khác',
    },
    es_pension: {
      title: 'Quỹ hưu trí',
      allowed: 'Khoản bạn tự đóng vào quỹ hưu trí hoặc PPA',
      not_allowed: 'Bảo hiểm nhân thọ hoặc tiết kiệm thông thường',
    },
    es_company_plan: {
      title: 'Quỹ hưu trí của công ty',
      allowed:
        'Phần đóng tương ứng của bạn trong quỹ công ty, và phần của nơi làm việc khi lương của bạn đã gồm khoản này',
      not_allowed: 'Phần vượt quá mức đóng tương ứng',
    },
    es_maintenance: {
      title: 'Cấp dưỡng cho vợ/chồng cũ',
      allowed: 'Khoản tòa án đã ấn định',
      not_allowed: 'Tiền cấp dưỡng nuôi con\nKhoản trả tự nguyện',
    },
    es_rent: {
      title: 'Tiền thuê nhà',
      allowed: 'Căn nhà bạn ở, theo hợp đồng\nChuyển khoản làm bằng chứng',
      not_allowed: 'Nhà ở thứ hai hoặc nhà nghỉ\nKhi gia đình bạn có nhà trong bán kính 50 km',
    },
    es_insulation: {
      title: 'Công trình cách nhiệt',
      allowed: 'Công trình giúp giảm nhu cầu sưởi và làm mát\nChứng nhận năng lượng trước và sau',
      not_allowed: 'Tiền mặt\nNồi hơi dùng nhiên liệu hóa thạch',
    },
    es_energy: {
      title: 'Cải tạo năng lượng',
      allowed: 'Công trình giảm 30% mức dùng năng lượng, hoặc đạt hạng A hay B',
      not_allowed: 'Tiền mặt\nCông trình đã khai là cách nhiệt',
    },
    es_building: {
      title: 'Cải tạo tòa nhà',
      allowed: 'Phần của bạn trong công trình năng lượng cho cả tòa nhà',
      not_allowed: 'Tiền mặt\nCông trình chỉ cho căn hộ của riêng bạn',
    },
    es_solar: {
      title: 'Tấm pin mặt trời',
      allowed: 'Tấm pin trên nhà của chính bạn và pin lưu trữ lắp cùng',
      not_allowed: 'Hệ thống đã khai là công trình năng lượng',
    },
    es_solar_building: {
      title: 'Tấm pin mặt trời dùng chung',
      allowed: 'Phần bạn trả cho tấm pin mà tòa nhà lắp cho các căn hộ',
      not_allowed: 'Hệ thống đã khai là công trình năng lượng',
    },
    es_electric_car: {
      title: 'Ô tô điện',
      allowed:
        'Ô tô điện hoặc plug-in mới, dùng cho riêng bạn, đã mua hoặc đã trả một phần tư giá chậm nhất cuối năm 2026',
      not_allowed: 'Xe cũ và xe công ty',
    },
    es_charger: {
      title: 'Trạm sạc',
      allowed: 'Bộ sạc tại nhà, có hóa đơn của đơn vị lắp đặt',
      not_allowed: 'Bộ sạc cho doanh nghiệp',
    },
    es_startup: {
      title: 'Cổ phần công ty khởi nghiệp',
      allowed: 'Cổ phần mới của công ty trẻ chưa niêm yết',
      not_allowed: 'Cổ phiếu niêm yết\nGia đình nắm trên 40%',
    },
    es_old_mortgage: {
      title: 'Nhà mua trước năm 2013',
      allowed: 'Tiền trả nợ, lãi và bảo hiểm liên quan',
      not_allowed: 'Nhà mua từ năm 2013\nNếu bạn chưa từng khai trước năm 2013',
    },
    es_donations: {
      title: 'Quyên góp',
      allowed: 'Tổ chức từ thiện, quỹ và trường đại học',
      not_allowed: 'Quà tặng hoặc gây quỹ cho cá nhân',
    },
    es_party: {
      title: 'Đảng phí',
      allowed: 'Hội phí của một đảng chính trị',
      not_allowed: 'Phí công đoàn',
    },
    es_regional: {
      title: 'Giảm thuế của vùng',
      allowed:
        'Khoản giảm thuế của vùng bạn đủ điều kiện, như thuê nhà cho người trẻ, nhà trẻ, sách giáo khoa hoặc sinh con',
      not_allowed: 'Khoản giảm thuế của vùng khác',
    },
    es_nursery: {
      title: 'Nhà trẻ',
      allowed: 'Phí ghi danh, chuyên cần và bữa ăn tại cơ sở được cấp phép',
      not_allowed: 'Phần do phiếu hoặc khoản trợ cấp chi trả\nCác tháng chỉ theo học một phần',
    },
    it_work: {
      title: 'Giảm thuế cho việc làm hoặc lương hưu',
      allowed: 'Mọi người có lương, lương hưu hoặc kinh doanh, giảm dần khi thu nhập tăng',
    },
    it_wedge: {
      title: 'Giảm thuế thêm cho người làm công',
      allowed: 'Người làm công có thu nhập trung bình',
    },
    it_spouse: {
      title: 'Vợ/chồng',
      allowed: 'Chồng, vợ hoặc bạn đời đăng ký có thu nhập thấp',
    },
    it_children: {
      title: 'Con từ 21 đến 29 tuổi',
      allowed: 'Con có thu nhập thấp\nVới trẻ nhỏ hơn, INPS trả trợ cấp gia đình thay thế',
    },
    it_parents: {
      title: 'Cha mẹ sống cùng',
      allowed: 'Cha mẹ, ông bà có thu nhập thấp sống cùng bạn',
    },
    it_tenant: {
      title: 'Giảm thuế cho người thuê nhà',
      allowed:
        'Hợp đồng thuê đã đăng ký cho nhà ở chính\nVẫn được nhận tiền dù không phải nộp thuế',
    },
    it_medical: {
      title: 'Chi phí y tế',
      allowed:
        'Khám bệnh, xét nghiệm, nha khoa và thuốc có mã số thuế của bạn trên biên lai\nCả người thân bạn nuôi dưỡng',
      not_allowed: 'Tiền ăn ở tại viện dưỡng lão\nPhần quỹ y tế của nơi làm việc đã hoàn trả',
    },
    it_mortgage: {
      title: 'Lãi vay thế chấp',
      allowed:
        'Lãi và phí công chứng của khoản vay mua nhà chính, phần của bạn nếu vay chung\nNhà bạn chuyển vào ở trong vòng một năm sau khi mua',
      not_allowed: 'Nhà ở thứ hai\nPhí công chứng khi mua',
    },
    it_renovation: {
      title: 'Cải tạo nhà ở chính',
      allowed:
        'Toàn bộ chi phí công trình: khai lại trong mỗi năm của mười năm\nTrả bằng chuyển khoản đặc biệt (bonifico parlante)',
      not_allowed: 'Bảo trì thông thường căn hộ của bạn\nTiền mặt và thẻ',
    },
    it_renovation_other: {
      title: 'Cải tạo nhà khác',
      allowed: 'Toàn bộ chi phí công trình: khai lại trong mỗi năm của mười năm',
      not_allowed: 'Bảo trì thông thường căn hộ của bạn\nTiền mặt và thẻ',
    },
    it_furniture: {
      title: 'Đồ nội thất và thiết bị',
      allowed: 'Mua cho nhà bạn đang sửa: khai lại toàn bộ chi phí trong mỗi năm của mười năm',
      not_allowed: 'Không có cải tạo\nTiền mặt\nThiết bị lớn mua từ 2027',
    },
    it_furniture_old: {
      title: 'Đồ nội thất mua trước năm 2024',
      allowed:
        'Mua cho nhà bạn đã sửa: khai lại toàn bộ chi phí trong mỗi năm của mười năm\nTối đa €8.000 cho năm 2023, €10.000 cho năm 2022, €16.000 cho năm 2021 và €10.000 cho các năm trước đó',
      not_allowed: 'Không có cải tạo\nTiền mặt',
    },
    it_school: {
      title: 'Trường học',
      allowed: 'Học phí, căng tin, chuyến đi và xe buýt trường, từ mầm non đến trung học phổ thông',
      not_allowed: 'Nhà trẻ (crèche)\nSách và văn phòng phẩm',
    },
    it_creche: {
      title: 'Nhà trẻ',
      allowed: 'Học phí cho trẻ dưới 3 tuổi',
      not_allowed: 'Năm INPS trả trợ cấp nhà trẻ',
    },
    it_sport: {
      title: 'Thể thao cho trẻ em',
      allowed: 'Câu lạc bộ, phòng tập hoặc hồ bơi cho trẻ từ 5 đến 18 tuổi',
      not_allowed: 'Quần áo và dụng cụ\nThể thao của người lớn',
    },
    it_university: {
      title: 'Đại học',
      allowed: 'Học phí đại học công lập\nĐại học tư, tối đa theo mức hằng năm của ngành đó',
      not_allowed: 'Tiền thuê nhà và sách',
    },
    it_student_rent: {
      title: 'Thuê nhà cho sinh viên',
      allowed: 'Hợp đồng thuê cho sinh viên học đại học cách xa trên 100 km, ở tỉnh khác',
      not_allowed: 'Tiền đặt cọc, phí quản lý tòa nhà và phí môi giới',
    },
    it_transport: {
      title: 'Vé tháng phương tiện công cộng',
      allowed: 'Vé tháng và vé năm, cả cho gia đình',
      not_allowed: 'Vé lượt',
    },
    it_insurance: {
      title: 'Bảo hiểm nhân thọ và tai nạn',
      allowed: 'Bảo hiểm tử vong hoặc mất khả năng lao động vĩnh viễn',
      not_allowed: 'Bảo hiểm ô tô\nHợp đồng bảo hiểm tiết kiệm',
    },
    it_vet: {
      title: 'Thú y',
      allowed: 'Khám, phẫu thuật và thuốc cho thú cưng của bạn',
      not_allowed: 'Thức ăn cho thú cưng',
    },
    it_carer: {
      title: 'Người chăm sóc',
      allowed: 'Lương của người chăm sóc người không thể tự lo, có giấy chứng nhận y tế',
      not_allowed: 'Giữ trẻ và dọn dẹp',
    },
    it_donations: {
      title: 'Quyên góp',
      allowed: 'Tổ chức từ thiện đã đăng ký (ETS), bằng thẻ hoặc chuyển khoản',
      not_allowed: 'Tiền mặt\nChính khoản quà tặng đó nếu trừ vào thu nhập',
    },
    it_volunteers: {
      title: 'Tổ chức tình nguyện',
      allowed: 'Tổ chức tình nguyện đã đăng ký, bằng thẻ hoặc chuyển khoản',
      not_allowed: 'Tiền mặt',
    },
    it_aid: {
      title: 'Cứu trợ thiên tai và nhân đạo',
      allowed: 'Tổ chức được công nhận và lời kêu gọi của chính phủ',
      not_allowed: 'Tiền mặt',
    },
    it_party: {
      title: 'Đảng chính trị',
      allowed: 'Đảng đã đăng ký, bằng thẻ hoặc chuyển khoản',
      not_allowed: 'Tiền mặt\nTư cách thành viên công đoàn',
    },
    it_pension_fund: {
      title: 'Quỹ hưu trí',
      allowed: 'Khoản bạn và nơi làm việc đóng vào quỹ hưu trí',
      not_allowed: 'Khoản nơi làm việc đã trừ khỏi lương của bạn',
    },
    it_contributions: {
      title: 'Đóng góp an sinh xã hội',
      allowed: 'INPS cho người tự kinh doanh, khoản đóng tự nguyện và số năm đại học đóng bù',
      not_allowed: 'Khoản INPS đã trừ từ lương của bạn',
    },
    it_domestic: {
      title: 'Người giúp việc gia đình',
      allowed:
        'Phần INPS của người sử dụng lao động cho người dọn dẹp, bảo mẫu hoặc người chăm sóc',
      not_allowed: 'Tiền lương của họ',
    },
    it_church: {
      title: 'Nhà thờ',
      allowed: 'Quyên góp cho quỹ giáo sĩ của các giáo hội được công nhận',
      not_allowed: 'Các đợt quyên góp bằng tiền mặt',
    },
    pt_specific: {
      title: 'Giảm trừ đặc thù',
      allowed: 'Mọi người có lương hoặc lương hưu, hoặc khoản đóng của bạn nếu cao hơn',
    },
    pt_subsistence: {
      title: 'Mức sinh hoạt tối thiểu',
      allowed: 'Thu nhập quanh mức lương tối thiểu',
    },
    pt_jovem: {
      title: 'IRS Jovem',
      allowed: 'Một phần thu nhập từ công việc, theo năm bạn đang ở',
    },
    pt_children: {
      title: 'Con cái',
      allowed: 'Mỗi con đến 25 tuổi, nhiều hơn cho trẻ nhỏ',
    },
    pt_parents: {
      title: 'Cha mẹ sống cùng',
      allowed: 'Cha mẹ, ông bà nhận lương hưu tối thiểu sống cùng bạn',
    },
    pt_disability: {
      title: 'Khuyết tật',
      allowed: 'Bạn hoặc gia đình, từ 60%',
    },
    pt_general: {
      title: 'Chi tiêu hằng ngày',
      allowed: 'Siêu thị, điện, nước, điện thoại, xăng và quần áo, có NIF của bạn trên hóa đơn',
      not_allowed: 'Hóa đơn không có NIF của bạn\nMua hàng cho doanh nghiệp',
    },
    pt_health: {
      title: 'Sức khỏe',
      allowed: 'Bác sĩ, nha sĩ, hiệu thuốc và bảo hiểm y tế',
      not_allowed: 'Phần công ty bảo hiểm đã hoàn trả\nHàng chịu VAT 23% không có đơn thuốc',
    },
    pt_education: {
      title: 'Giáo dục',
      allowed: 'Học phí nhà trẻ, trường học và đại học, sách giáo khoa và bữa ăn ở trường',
      not_allowed: 'Văn phòng phẩm và máy tính',
    },
    pt_student_rent: {
      title: 'Thuê nhà cho sinh viên',
      allowed: 'Sinh viên đến 25 tuổi, cách nhà trên 50 km, có hợp đồng thuê cho sinh viên',
      not_allowed: 'Tiền thuê bạn cũng khai cho nhà của chính mình',
    },
    pt_rent: {
      title: 'Tiền thuê nhà',
      allowed: 'Hợp đồng thuê đã đăng ký cho căn nhà bạn ở',
      not_allowed:
        'Nhà thứ hai\nPhần do trợ cấp chi trả\nLãi vay mua nhà cũng vậy: chỉ khoản lớn hơn trong hai khoản được tính',
    },
    pt_loan: {
      title: 'Lãi vay thế chấp',
      allowed: 'Khoản vay mua nhà ký trước cuối năm 2011',
      not_allowed: 'Tiền gốc trả cho chính khoản vay\nKhoản vay ký sau đó',
    },
    pt_invoice_vat: {
      title: 'VAT trên hóa đơn',
      allowed:
        'Số tiền e-Fatura hiển thị cho nhà hàng, gara, tiệm cắt tóc, phòng tập, thú y và vé phương tiện công cộng',
      not_allowed: 'Chính giá tiền\nHóa đơn không có NIF của bạn',
    },
    pt_ppr: {
      title: 'Tiết kiệm hưu trí (PPR)',
      allowed: 'Khoản bạn tự đóng vào PPR',
      not_allowed: 'Khoản đóng sau khi bạn nghỉ hưu',
    },
    pt_care_home: {
      title: 'Viện dưỡng lão',
      allowed:
        'Viện dưỡng lão, trung tâm ban ngày hoặc giúp việc tại nhà cho bạn hoặc người thân có thu nhập thấp',
      not_allowed: 'Hóa đơn y tế: đó là chi phí sức khỏe',
    },
    pt_alimony: {
      title: 'Cấp dưỡng con và vợ/chồng',
      allowed: 'Khoản tòa án hoặc thỏa thuận được duyệt đã ấn định',
      not_allowed: 'Con mà bạn cũng khai',
    },
    pt_domestic: {
      title: 'Người giúp việc',
      allowed: 'Lương bạn kê khai với cơ quan an sinh xã hội',
      not_allowed: 'Lương không kê khai',
    },
    pt_donations: {
      title: 'Quyên góp',
      allowed: 'Tiền tặng cho các tổ chức xã hội và văn hóa',
      not_allowed: 'Hiện vật\nTổ chức không được nêu trong luật',
    },
    pt_disability_education: {
      title: 'Giáo dục cho người khuyết tật',
      allowed: 'Học tập và phục hồi chức năng cho bạn hoặc con, từ 60%',
      not_allowed: 'Phần học bổng đã trả',
    },
    pt_union: {
      title: 'Phí công đoàn',
      allowed: 'Tư cách thành viên công đoàn',
      not_allowed: 'Phí hội nghề nghiệp',
    },
    pt_order: {
      title: 'Hội nghề nghiệp',
      allowed: 'Khoản phí mà nghề nghiệp yêu cầu, khi làm tổng vượt mức giảm trừ cố định',
      not_allowed: 'Hiệp hội tự nguyện',
    },
    pt_self_social: {
      title: 'An sinh xã hội cho việc kinh doanh',
      allowed: 'Khoản bạn tự đóng, phần vượt một phần mười doanh thu',
      not_allowed: 'Khoản đóng trừ từ lương của bạn',
    },
    id_free: {
      title: 'Mức miễn thuế (PTKP)',
      allowed: 'Bạn, vợ/chồng và tối đa ba người phụ thuộc',
    },
    id_job: {
      title: 'Chi phí công việc',
      allowed: 'Mọi người có việc làm chính thức (biaya jabatan)',
    },
    id_pension: {
      title: 'JHT và JP',
      allowed: 'Phần bạn đóng cho cả hai khoản BPJS Ketenagakerjaan, ghi trên BPA1',
      not_allowed: 'BPJS Kesehatan\nPhần nơi làm việc đóng',
    },
    id_own_pension: {
      title: 'Hưu trí tự đóng',
      allowed: 'Khoản đóng gắn với lương vào quỹ hưu trí được cấp phép (DPLK)',
      not_allowed: 'Bảo hiểm nhân thọ\nKhoản BPA1 của bạn đã ghi',
    },
    id_zakat: {
      title: 'Zakat',
      allowed:
        'Zakat trên thu nhập hoặc tài sản qua BAZNAS hoặc LAZ có trong danh sách, có biên lai\nKhông quá mức tôn giáo của bạn yêu cầu',
      not_allowed: 'Infak và sedekah\nZakat đưa thẳng cho cá nhân, hoặc đã có trên BPA1',
    },
    id_religious: {
      title: 'Đóng góp tôn giáo bắt buộc',
      allowed:
        'Tổ chức Cơ đốc, Công giáo, Phật giáo, Ấn Độ giáo hoặc Khổng giáo trong danh sách của DJP',
      not_allowed: 'Quà tặng tự nguyện\nTổ chức không có trong danh sách',
    },
    ph_pera: {
      title: 'PERA',
      allowed: 'Khoản gửi ghi trên giấy chứng nhận PERA (Form 2337) bạn dùng năm nay',
      not_allowed: 'Pag-IBIG MP2\nQuỹ và bảo hiểm thông thường',
    },
    ph_bonus: {
      title: 'Lương tháng 13 và thưởng',
      allowed: 'Lương tháng 13, thưởng và các phúc lợi khác, trong hạn mức miễn thuế',
      not_allowed: 'Lương thường xuyên của bạn',
    },
    ph_contributions: {
      title: 'SSS, PhilHealth và Pag-IBIG',
      allowed: 'Khoản đóng bắt buộc của bạn, hoặc GSIS nếu làm cho nhà nước',
      not_allowed: 'MP2 và các khoản tiết kiệm tự nguyện khác\nPhần nơi làm việc đóng',
    },
    ph_union: {
      title: 'Phí công đoàn',
      allowed: 'Phí trừ từ lương của bạn',
      not_allowed: 'Phí của tổ chức nghề nghiệp',
    },
    ph_small_benefits: {
      title: 'Phúc lợi nhỏ',
      allowed: 'Gạo, đồng phục, y tế và phúc lợi tương tự trong hạn mức của BIR (de minimis)',
      not_allowed: 'Phần vượt các hạn mức đó',
    },
    ph_donations: {
      title: 'Quyên góp',
      allowed: 'Tổ chức từ thiện, nhà thờ và trường học được công nhận, từ doanh nghiệp',
      not_allowed: 'Quà tặng cá nhân\nNhóm không được công nhận',
    },
    ph_standard: {
      title: 'Giảm trừ tiêu chuẩn',
      allowed: 'Một tỷ lệ cố định trên doanh thu, không cần biên lai',
    },
    ph_flat_free: {
      title: 'Doanh thu miễn thuế',
      allowed: 'Mọi người dùng thuế suất 8% và không có lương',
    },
    pl_costs: {
      title: 'Chi phí của người làm công',
      allowed: 'Mọi người có việc làm\nThêm khi bạn sống ở thị trấn khác',
    },
    pl_free_pay: {
      title: 'Lương miễn thuế',
      allowed:
        'Lương từ công việc hoặc hợp đồng ủy nhiệm, trong hạn mức hằng năm\nCả thu nhập kinh doanh, trừ trường hợp dưới 26 tuổi',
    },
    pl_child_relief: {
      title: 'Giảm thuế cho con',
      allowed:
        'Mỗi con, nhiều hơn từ con thứ ba\nPhần chưa dùng hết được hoàn lại, tối đa bằng các khoản đóng của bạn',
    },
    pl_social: {
      title: 'Đóng góp xã hội',
      allowed: 'Phần bạn đóng, ghi trên PIT-11',
      not_allowed: 'Phần nơi làm việc đóng\nKhoản đóng bảo hiểm y tế 9%',
    },
    pl_own_social: {
      title: 'An sinh xã hội cho việc kinh doanh',
      allowed: 'Khoản ZUS đóng cho chính bạn',
      not_allowed: 'Khoản đóng cho nhân viên: đó là chi phí',
    },
    pl_own_health: {
      title: 'Đóng bảo hiểm y tế',
      allowed: 'Phần bảo hiểm y tế trong các khoản ZUS của bạn',
      not_allowed: 'Bảo hiểm y tế tư nhân',
    },
    pl_author: {
      title: 'Chi phí tác giả',
      allowed:
        'Chi phí năm mươi phần trăm ghi trên PIT-11, cho công việc sáng tạo\nChung một hạn mức với lương miễn thuế',
      not_allowed: 'Công việc không chuyển nhượng quyền tác giả',
    },
    pl_tickets: {
      title: 'Vé tháng',
      allowed:
        'Vé tháng xe buýt, tàu hoặc thành phố đứng tên bạn dùng đi làm, khi đắt hơn mức khoán',
      not_allowed: 'Xăng và vé lượt',
    },
    pl_union: {
      title: 'Phí công đoàn',
      allowed: 'Phí công đoàn, trả trực tiếp hoặc trừ từ lương',
      not_allowed: 'Phí cho các tổ chức khác',
    },
    pl_ikze: {
      title: 'IKZE',
      allowed: 'Khoản bạn tự đóng vào tài khoản hưu trí IKZE',
      not_allowed: 'IKE và PPK',
    },
    pl_internet: {
      title: 'Internet',
      allowed: 'Internet nhà hoặc di động có trên hóa đơn\nHai năm liên tiếp, một lần trong đời',
      not_allowed: 'Bộ định tuyến và phí lắp đặt',
    },
    pl_thermo: {
      title: 'Công trình năng lượng cho nhà',
      allowed:
        'Cách nhiệt, cửa sổ, bơm nhiệt hoặc pin mặt trời cho căn nhà bạn sở hữu\nTổng cộng 53.000 zł mỗi người, không phải mỗi năm',
      not_allowed: 'Nồi hơi gas và máy điều hòa\nPhần do trợ cấp chi trả',
    },
    pl_rehab: {
      title: 'Chi phí khuyết tật',
      allowed:
        'Trị liệu, đợt nghỉ phục hồi chức năng và thiết bị y tế\nĐi lại bằng ô tô, người dẫn đường, chó hỗ trợ và đồ dùng cho người tiểu không tự chủ: tối đa 2.280 zł mỗi khoản',
      not_allowed: 'Đồ gia dụng\nChi phí đã được hoàn lại',
    },
    pl_medicines: {
      title: 'Thuốc cho người khuyết tật',
      allowed: 'Thuốc do bác sĩ chuyên khoa khuyên dùng: khai số tiền mỗi tháng vượt 100 zł',
      not_allowed: 'Thuốc không có lời khuyên của bác sĩ chuyên khoa',
    },
    pl_mortgage: {
      title: 'Lãi khoản vay mua nhà cũ',
      allowed: 'Khoản vay từ năm 2002 đến 2006',
      not_allowed:
        'Khoản vay từ năm 2007\nTiền gốc trả cho chính khoản vay\nPhần khoản vay vượt hạn mức của năm nhà bạn hoàn thành',
    },
    pl_donations: {
      title: 'Quyên góp',
      allowed:
        'Chuyển khoản cho tổ chức từ thiện và giáo xứ\nHiến máu: 130 zł mỗi lít, 260 zł từ năm 2027',
      not_allowed: 'Tiền mặt và quà tặng cá nhân',
    },
    pl_church_care: {
      title: 'Công tác từ thiện của giáo hội',
      allowed: 'Quà tặng cho hoạt động chăm sóc của giáo hội, có báo cáo về việc sử dụng',
      not_allowed: 'Quà tặng cho việc thờ phượng',
    },
    se_capital: {
      title: 'Lãi, cổ tức và lãi vốn',
      allowed: 'Lãi ngân hàng, cổ tức và lãi từ bán tài sản',
      not_allowed: 'Tài khoản ISK: chỉ thu nhập tiêu chuẩn hằng năm được tính',
    },
    se_basic: {
      title: 'Giảm trừ cơ bản',
      allowed: 'Mọi người có thu nhập\nThêm cho người lớn tuổi',
    },
    se_job: {
      title: 'Giảm thuế việc làm',
      allowed: 'Lương hoặc lợi nhuận từ công việc',
    },
    se_pension_fee: {
      title: 'Giảm thuế phí hưu trí',
      allowed: 'Toàn bộ phí hưu trí bạn đóng',
    },
    se_earned: {
      title: 'Giảm thuế thu nhập lao động',
      allowed: 'Thu nhập trên một khoản nhỏ hằng năm',
    },
    se_region: {
      title: 'Giảm thuế theo khu vực',
      allowed: 'Các thành phố miền Bắc và nội địa',
    },
    se_travel: {
      title: 'Đi lại đến nơi làm việc',
      allowed: 'Vé tháng, hoặc xe riêng khi giúp tiết kiệm hai giờ mỗi ngày',
      not_allowed: 'Ngày làm việc tại nhà\nPhí đỗ xe',
    },
    se_work_costs: {
      title: 'Chi phí công việc khác',
      allowed: 'Dụng cụ, quần áo bảo hộ và giấy phép mà công việc yêu cầu',
      not_allowed: 'Quần áo thường, bàn làm việc hoặc điện thoại\nThứ nơi làm việc cung cấp',
    },
    se_away: {
      title: 'Làm việc xa nhà',
      allowed:
        'Tiền thuê tại nơi làm việc cách trên 50 km, và bữa ăn trong tháng đầu tiên\nMột chuyến về nhà mỗi tuần',
      not_allowed: 'Người nhà đến thăm',
    },
    se_business_trips: {
      title: 'Công tác',
      allowed: 'Xe riêng của bạn và số ngày đi qua đêm',
      not_allowed: 'Chuyến đi do nơi làm việc trả',
    },
    se_pension: {
      title: 'Tiết kiệm hưu trí',
      allowed: 'Hợp đồng hưu trí hoặc tài khoản IPS của bạn',
      not_allowed:
        'Tiền tiết kiệm trong ISK\nVượt quá một tỷ lệ lợi nhuận kinh doanh của bạn, khi chủ lao động đóng lương hưu cho bạn',
    },
    se_support: {
      title: 'Cấp dưỡng cho vợ/chồng cũ',
      allowed: 'Tiền cấp dưỡng định kỳ do thỏa thuận hoặc tòa án ấn định',
      not_allowed: 'Tiền cấp dưỡng nuôi con',
    },
    se_interest: {
      title: 'Lãi vay',
      allowed: 'Vay thế chấp, vay mua ô tô có bảo đảm hoặc vay bằng cổ phiếu niêm yết',
      not_allowed: 'Khoản vay không có bảo đảm\nKhoản vay sinh viên',
    },
    se_unemployment: {
      title: 'Quỹ thất nghiệp',
      allowed: 'Phí đóng cho a-kassa của bạn',
      not_allowed: 'Phí công đoàn và bảo hiểm thu nhập',
    },
    se_gifts: {
      title: 'Quyên góp',
      allowed:
        'Tiền tặng tổ chức từ thiện được Skatteverket chấp thuận, mỗi lần ít nhất 200 kr và cả năm ít nhất 2.000 kr',
      not_allowed: 'Hiện vật\nTổ chức không được chấp thuận',
    },
    se_rut: {
      title: 'Dịch vụ gia đình (RUT)',
      allowed: 'Tiền công dọn dẹp, làm vườn, chuyển nhà và giữ trẻ',
      not_allowed: 'Vật liệu và đi lại\nTiền mặt',
    },
    se_rot: {
      title: 'Sửa nhà (ROT)',
      allowed: 'Tiền công sửa chữa và mở rộng căn nhà bạn sở hữu',
      not_allowed: 'Vật liệu\nNhà bạn thuê',
    },
    se_solar: {
      title: 'Tấm pin mặt trời',
      allowed: 'Tiền công và vật liệu cho tấm pin trên căn nhà bạn sở hữu',
      not_allowed: 'Hộp cầu chì mới',
    },
    se_charger: {
      title: 'Pin lưu trữ và trạm sạc',
      allowed: 'Tiền công và vật liệu cho pin đi kèm tấm pin mặt trời, hoặc bộ sạc ô tô',
      not_allowed: 'Pin không có tấm pin mặt trời',
    },
    no_savings: {
      title: 'Lãi nhận được',
      allowed: 'Lãi tiền gửi ngân hàng, điền sẵn trong tờ khai của bạn',
      not_allowed: 'Lãi bạn đã trả',
    },
    no_dividends: {
      title: 'Cổ tức và lãi cổ phiếu',
      allowed:
        'Cổ tức và lãi, trừ các khoản lỗ và mức giảm trừ lợi suất phi rủi ro (skjermingsfradrag)',
      not_allowed: 'Tiền trong tài khoản tiết kiệm cổ phiếu mà bạn chưa rút',
    },
    no_allowance: {
      title: 'Giảm trừ cá nhân',
      allowed: 'Mọi người sống ở Na Uy',
    },
    no_flat: {
      title: 'Giảm trừ tối thiểu',
      allowed: 'Một phần lương hoặc lương hưu, thay cho chi phí công việc thực tế',
    },
    no_north: {
      title: 'Giảm trừ vùng phía Bắc',
      allowed: 'Finnmark và Nord-Troms, thuế suất cũng thấp hơn',
    },
    no_young: {
      title: 'Giảm trừ việc làm cho người trẻ',
      allowed: 'Người trẻ được bốc thăm chọn tham gia thử nghiệm, càng ít khi lương càng cao',
    },
    no_pension: {
      title: 'Giảm thuế lương hưu',
      allowed: 'Lương hưu tuổi già nhà nước, giảm dần khi mức lương hưu tăng',
    },
    no_interest: {
      title: 'Lãi vay',
      allowed:
        'Vay mua nhà, vay sinh viên, vay mua xe và vay tiêu dùng, cùng phần của bạn trong khoản vay của hợp tác xã nhà ở',
      not_allowed: 'Tiền gốc trả cho chính khoản vay\nPhí đòi nợ',
    },
    no_childcare: {
      title: 'Giữ trẻ',
      allowed: 'Mẫu giáo, trông trẻ sau giờ học hoặc người giữ trẻ',
      not_allowed: 'Bữa ăn\nThể thao và trại hè',
    },
    no_ips: {
      title: 'Tiết kiệm hưu trí (IPS)',
      allowed: 'Khoản bạn tự đóng vào tài khoản IPS trước ngày 31/12',
      not_allowed: 'Tài khoản quỹ và cổ phiếu thông thường',
    },
    no_donations: {
      title: 'Quyên góp',
      allowed: 'Tiền tặng tổ chức được chấp thuận, ít nhất 500 kr cho một tổ chức trong năm',
      not_allowed: 'Hiện vật\nQuà tặng mà tổ chức không báo cáo',
    },
    no_work_costs: {
      title: 'Chi phí công việc thực tế',
      allowed:
        'Dụng cụ, quần áo làm việc, văn phòng tại nhà hoặc chuyển nhà vì công việc, khi cao hơn giảm trừ tối thiểu',
      not_allowed: 'Học để lấy bằng mới\nĐi lại hằng ngày, đã có dòng riêng',
    },
    no_union: {
      title: 'Phí công đoàn',
      allowed: 'Phí đóng cho công đoàn có thỏa ước tập thể',
      not_allowed: 'Hạn mức thứ hai cho công đoàn thứ hai',
    },
    no_travel: {
      title: 'Đi làm và về thăm nhà',
      allowed:
        'Tuyến đường ngắn nhất bằng mọi phương tiện\nPhí cầu đường và phà trên 3.300 kr một năm, khi đi xe riêng giúp tiết kiệm hai giờ mỗi ngày',
      not_allowed: 'Phí đỗ xe\nDưới 2,5 km mỗi chiều',
    },
    no_lodging: {
      title: 'Sống xa nhà vì công việc',
      allowed:
        'Tiền thuê và điện tại nơi bạn ở qua đêm vì công việc\nBữa ăn, chỉ khi bạn không thể nấu ăn ở đó',
      not_allowed: 'Phần nơi làm việc chi trả\nTrên 24 tháng tại một nơi',
    },
    no_work_pension: {
      title: 'Hưu trí qua công việc',
      allowed: 'Phần của bạn, trừ từ lương',
      not_allowed: 'Phần nơi làm việc đóng',
    },
    no_bsu: {
      title: 'Tiết kiệm mua nhà (BSU)',
      allowed: 'Khoản gửi trước ngày 31/12, đến năm bạn tròn 33 tuổi, tổng cộng tối đa 300.000 kr',
      not_allowed: 'Năm bạn sở hữu nhà\nLãi tài khoản đã sinh ra',
    },
    dk_savings: {
      title: 'Lãi nhận được',
      allowed: 'Lãi từ ngân hàng và khoản bạn cho vay',
      not_allowed: 'Cổ tức, đã có dòng riêng',
    },
    dk_dividends: {
      title: 'Cổ tức và lãi cổ phiếu',
      allowed: 'Cổ tức và lãi cổ phiếu',
      not_allowed: 'Aktiesparekonto, có loại thuế riêng',
    },
    dk_personal: {
      title: 'Giảm trừ cá nhân',
      allowed:
        'Mọi người; phần bạn không dùng hết chuyển cho vợ/chồng\nPhần vợ/chồng bạn không dùng hết không tính ở đây',
    },
    dk_employment: {
      title: 'Giảm trừ việc làm',
      allowed: 'Mọi người có việc, tính từ lương và lương hưu',
    },
    dk_job: {
      title: 'Giảm trừ công việc',
      allowed: 'Mọi người có việc làm trên một mức hằng năm',
    },
    dk_single_parent: {
      title: 'Giảm trừ cho cha/mẹ đơn thân',
      allowed: 'Cha/mẹ đơn thân có việc làm',
    },
    dk_senior: {
      title: 'Giảm trừ cho người cao tuổi',
      allowed: 'Người có việc làm trong những năm cuối trước tuổi hưu',
    },
    dk_pension_extra: {
      title: 'Giảm trừ hưu trí thêm',
      allowed: 'Một phần khoản bạn và nơi làm việc đóng vào hưu trí',
    },
    dk_commute_extra: {
      title: 'Giảm trừ đi lại thêm',
      allowed: 'Thu nhập thấp hơn, cộng thêm vào giảm trừ đi lại',
    },
    dk_interest_relief: {
      title: 'Giảm lãi vay',
      allowed: 'Lãi ròng bạn trả, trong hạn mức hằng năm',
    },
    dk_green: {
      title: 'Séc xanh',
      allowed: 'Trẻ em, tối đa hai, và người hưu trí có thu nhập thấp hơn',
    },
    dk_pension: {
      title: 'Hưu trí tư nhân (ratepension)',
      allowed: 'Khoản bạn tự đóng vào ratepension',
      not_allowed:
        'Aldersopsparing\nPhần lương của bạn đã đóng: ratepension ở đó dùng chung một hạn mức',
    },
    dk_interest: {
      title: 'Lãi vay',
      allowed: 'Vay thế chấp, ngân hàng, thẻ và sinh viên',
      not_allowed: 'Tiền gốc trả cho chính khoản vay\nLãi nợ thuế',
    },
    dk_commuting: {
      title: 'Đi lại hằng ngày',
      allowed:
        'Mỗi ngày đi làm, trên 24 km cả đi lẫn về, bằng mọi phương tiện\nTrên 120 km mỗi ngày, khai một nửa số km\nNếu sống ở địa phương vùng xa, toàn bộ số km được tính, 3,51 kr mỗi km (2,70 kr từ năm 2027)',
      not_allowed: 'Ngày ở nhà hoặc nghỉ ốm\nXe công ty',
    },
    dk_union: {
      title: 'Phí công đoàn',
      allowed: 'Phí thông thường mà công đoàn của bạn đã báo cáo',
      not_allowed: 'Phần dành cho a-kasse',
    },
    dk_akasse: {
      title: 'Bảo hiểm thất nghiệp',
      allowed: 'A-kasse, efterløn và fleksydelse',
      not_allowed: 'Phí công đoàn',
    },
    dk_services: {
      title: 'Giúp việc tại nhà',
      allowed: 'Tiền công dọn dẹp, giữ trẻ tại nhà hoặc làm vườn, trả bằng hình thức điện tử',
      not_allowed: 'Vật liệu\nTiền mặt',
    },
    dk_renovation: {
      title: 'Cải tạo xanh',
      allowed: 'Tiền công cách nhiệt, cửa sổ hoặc bơm nhiệt, do công ty đăng ký VAT thực hiện',
      not_allowed: 'Vật liệu và xây mới\nCông việc được nhà nước trợ cấp',
    },
    dk_exercise: {
      title: 'Tập thể dục và học nhạc',
      allowed: 'Phòng tập thương mại, yoga hoặc học nhạc, nếu bạn từ 30 tuổi',
      not_allowed: 'Câu lạc bộ thể thao\nLớp buổi tối có trợ cấp',
    },
    dk_work_costs: {
      title: 'Chi phí công việc khác',
      allowed: 'Khóa học giữ vững kỹ năng và sách chuyên môn',
      not_allowed: 'Quần áo và đồ ăn thông thường\nGiáo dục nâng cao',
    },
    dk_travel: {
      title: 'Công tác và hai nơi ở',
      allowed: 'Bữa ăn và chỗ ở tại nơi làm việc tạm thời, từ 24 giờ trở lên',
      not_allowed: 'Chuyến đi trong ngày\nPhần nơi làm việc chi trả',
    },
    dk_child_support: {
      title: 'Tiền cấp dưỡng nuôi con',
      allowed: 'Khoản trả theo thỏa thuận bằng văn bản, phần vượt mức hằng tháng',
      not_allowed: 'Con đăng ký ở với bạn',
    },
    dk_spouse_support: {
      title: 'Cấp dưỡng cho vợ/chồng cũ',
      allowed: 'Khoản trả sau khi ly thân hoặc ly hôn',
      not_allowed: 'Khoản trả khi bạn còn sống chung',
    },
    dk_charity: {
      title: 'Quyên góp',
      allowed: 'Tổ chức từ thiện và nhóm tôn giáo được chấp thuận có số CPR của bạn',
      not_allowed: 'Hội phí\nMua hàng',
    },
    tr_contributions: {
      title: 'Bảo hiểm xã hội',
      allowed: 'Mọi người có lương, theo mức trần hằng năm',
    },
    tr_minimum_wage: {
      title: 'Miễn thuế lương tối thiểu',
      allowed: 'Thuế trên lương tối thiểu, cho mọi người có lương',
    },
    tr_disability: {
      title: 'Giảm trừ khuyết tật',
      allowed:
        'Theo mức độ, cho bạn hoặc người bạn nuôi dưỡng\nCũng áp dụng cho nghề tự do, nhưng không cho thương nhân có sổ sách đầy đủ',
    },
    tr_rent_free: {
      title: 'Tiền thuê nhà miễn thuế',
      allowed:
        'Tiền thuê từ các nhà bạn cho thuê, một mức mỗi năm cho tất cả: đến mức đó thì không phải khai\nKhông áp dụng cho cửa hàng hoặc văn phòng',
    },
    tr_rent_costs: {
      title: 'Chi phí khoán cho tiền thuê',
      allowed: 'Một tỷ lệ cố định của tiền thuê, không cần biên lai',
    },
    tr_insurance: {
      title: 'Bảo hiểm y tế và cá nhân',
      allowed:
        'Bảo hiểm sức khỏe, tai nạn, tử vong hoặc mất khả năng lao động cho bạn, vợ/chồng và con',
      not_allowed: 'Hưu trí tư nhân (BES)\nBảo hiểm cho năm sau',
    },
    tr_life: {
      title: 'Bảo hiểm nhân thọ có tiết kiệm',
      allowed: 'Phí bảo hiểm cho bạn, vợ/chồng và con',
      not_allowed: 'Hưu trí tư nhân (BES)',
    },
    tr_union: {
      title: 'Phí công đoàn',
      allowed: 'Phí ghi trên phiếu lương hoặc biên lai công đoàn',
      not_allowed: 'Phí của các hiệp hội khác',
    },
    tr_education: {
      title: 'Giáo dục',
      allowed:
        'Trường tư, nhà trẻ, khóa học, sách và xe buýt trường, có hóa đơn\nCho bạn, vợ/chồng và con dưới 18 tuổi (dưới 25 nếu đang đi học)',
      not_allowed: 'Học phí đại học công lập và đại học quỹ\nTrường ở nước ngoài',
    },
    tr_health: {
      title: 'Sức khỏe',
      allowed:
        'Khám, xét nghiệm, phẫu thuật, thuốc, kính mắt và kính áp tròng, có hóa đơn\nCho bạn, vợ/chồng và con dưới 18 tuổi (dưới 25 nếu đang đi học)',
      not_allowed: 'Điều trị ở nước ngoài',
    },
    tr_donations: {
      title: 'Quyên góp',
      allowed: 'Cơ quan nhà nước, hiệp hội vì lợi ích công và quỹ được miễn thuế',
      not_allowed: 'Các hiệp hội khác\nQuà tặng cá nhân',
    },
    tr_donations_full: {
      title: 'Quyên góp không giới hạn',
      allowed:
        'Tiền mặt cho Kızılay, Yeşilay hoặc Darülaceze\nTrường học, bệnh viện công và chiến dịch của AFAD',
      not_allowed: 'Trường tư và phòng khám tư\nChiến dịch tư nhân',
    },
    tr_bagkur: {
      title: 'Bağ-Kur',
      allowed: 'Phí bảo hiểm bạn đã đóng cho chính mình trong năm',
      not_allowed: 'Phí bảo hiểm còn nợ',
    },
    tr_export: {
      title: 'Dịch vụ cho khách hàng nước ngoài',
      allowed:
        'Lợi nhuận từ công việc phần mềm, thiết kế, kỹ thuật hoặc dữ liệu cho khách hàng nước ngoài, được chuyển về Thổ Nhĩ Kỳ đúng hạn',
      not_allowed: 'Dịch vụ được sử dụng tại Thổ Nhĩ Kỳ',
    },
    ua_rent: {
      title: 'Tiền thuê nhận được',
      allowed: 'Tiền thuê nhà hoặc công trình khác, chịu thuế 5%',
      not_allowed:
        'Đất, chịu thuế 18%: khai ở mục thu nhập khác\nTiền thuê từ công ty hoặc cá nhân kinh doanh, bên đã khấu trừ thuế',
    },
    ua_rent_before: {
      title: 'Tiền thuê trước ngày 23/10/2026',
      allowed: 'Tiền thuê bất động sản nhận khi thuế suất cũ còn áp dụng',
      not_allowed: 'Tiền thuê nhận từ đó đến nay',
    },
    ua_benefit: {
      title: 'Ưu đãi thuế xã hội (ПСП)',
      allowed: 'Phần nơi làm việc không tính thuế mỗi tháng, ghi trên giấy xác nhận thu nhập',
      not_allowed: 'Hai nơi làm việc cùng lúc',
    },
    ua_education: {
      title: 'Giáo dục',
      allowed:
        'Học phí mẫu giáo, trường học, trường nhạc hoặc thể thao, trường nghề hoặc đại học ở Ukraine\nCho bạn, vợ/chồng, cha mẹ, con hoặc trẻ bạn giám hộ',
      not_allowed: 'Trường ở nước ngoài\nKý túc xá',
    },
    ua_mortgage: {
      title: 'Lãi vay thế chấp',
      allowed: 'Lãi khoản vay cho nhà ở chính; trên 100 m², chỉ tính phần cho 100 m²',
      not_allowed: 'Tiền gốc trả cho chính khoản vay\nNhà ở thứ hai\nSau năm thứ mười',
    },
    ua_life: {
      title: 'Bảo hiểm nhân thọ và hưu trí',
      allowed:
        'Hợp đồng bảo hiểm nhân thọ của chính bạn từ năm năm trở lên, quỹ hưu trí hoặc tiền gửi hưu trí',
      not_allowed:
        'Bảo hiểm y tế, ô tô hoặc du lịch\nCác tháng không có bảo hiểm: hạn mức tính theo tháng',
    },
    ua_life_family: {
      title: 'Bảo hiểm nhân thọ và hưu trí của gia đình',
      allowed: 'Hợp đồng và khoản đóng hưu trí cho vợ/chồng, cha mẹ hoặc con',
      not_allowed:
        'Bảo hiểm y tế, ô tô hoặc du lịch\nTháng không có bảo hiểm: hạn mức tính theo tháng',
    },
    ua_rent_home: {
      title: 'Tiền thuê nhà',
      allowed: 'Căn nhà bạn thuê, theo hợp đồng đúng quy định',
      not_allowed: 'Khi nhà nước trả tiền nhà ở cho bạn',
    },
    ua_housing: {
      title: 'Nhà ở giá phải chăng',
      allowed: 'Chi phí nhà ở theo chương trình nhà ở giá phải chăng của nhà nước',
      not_allowed: 'єОселя, chỉ tính phần lãi\nMua nhà thông thường',
    },
    ua_fertility: {
      title: 'Điều trị hiếm muộn',
      allowed: 'Hỗ trợ sinh sản, với biên lai đứng tên bạn',
      not_allowed: 'Thuốc và các điều trị khác',
    },
    ua_adoption: {
      title: 'Nhận con nuôi',
      allowed: 'Phí dịch vụ nhà nước và lệ phí cho việc nhận con nuôi',
      not_allowed: 'Chi phí khác',
    },
    ua_vehicle: {
      title: 'Cải tạo phương tiện',
      allowed: 'Ô tô của bạn được cải tạo sang chạy gas hoặc nhiên liệu sinh học',
      not_allowed: 'Cải tạo sang chạy điện\nMua hoặc sửa ô tô',
    },
    ua_donations: {
      title: 'Quyên góp',
      allowed: 'Tiền hoặc hiện vật cho tổ chức có trong Sổ đăng ký tổ chức phi lợi nhuận',
      not_allowed: 'Thẻ cá nhân của tình nguyện viên\nTài khoản UNITED24 và Ngân hàng Quốc gia',
    },
    br_flat: {
      title: 'Giảm trừ theo mức cố định',
      allowed: 'Mọi người, thay cho mọi khoản khai khác',
    },
    br_dependants: {
      title: 'Người phụ thuộc',
      allowed: 'Mỗi người bạn nuôi dưỡng, trong mô hình đầy đủ',
    },
    br_senior: {
      title: 'Lương hưu từ 65 tuổi',
      allowed: 'Một phần của mọi khoản lương hưu từ tháng bạn tròn 65 tuổi',
    },
    br_reduction: {
      title: 'Giảm trừ cho thu nhập thấp',
      allowed: 'Thu nhập thấp, và dưới mức hằng năm thì được miễn toàn bộ thuế',
    },
    br_inss: {
      title: 'INSS',
      allowed: 'Bảo hiểm xã hội trừ từ lương, hoặc bạn tự đóng',
      not_allowed: 'INSS trên lương tháng 13\nINSS của người giúp việc',
    },
    br_health: {
      title: 'Sức khỏe',
      allowed:
        'Bác sĩ, nha sĩ, nhà tâm lý, bệnh viện, xét nghiệm và gói bảo hiểm sức khỏe, cho bạn và người phụ thuộc',
      not_allowed: 'Thuốc và vắc-xin ngoài hóa đơn bệnh viện\nPhần gói bảo hiểm đã hoàn trả',
    },
    br_education: {
      title: 'Giáo dục',
      allowed: 'Học phí trường học, đại học, kỹ thuật và sau đại học, cho bạn và người phụ thuộc',
      not_allowed: 'Lớp ngoại ngữ, âm nhạc và thể thao\nSách, đồng phục và khóa luyện thi',
    },
    br_pension: {
      title: 'Hưu trí tư nhân (PGBL)',
      allowed:
        'Khoản đóng vào PGBL hoặc phần của bạn trong gói ở nơi làm việc\nChỉ khi bạn cũng đóng INSS hoặc chế độ công chức, hoặc đang nhận lương hưu đó',
      not_allowed: 'VGBL\nPhần nơi làm việc đóng',
    },
    br_alimony: {
      title: 'Tiền cấp dưỡng',
      allowed: 'Số tiền tòa án hoặc văn bản công chứng đã ấn định',
      not_allowed: 'Khoản trả tự nguyện\nCon mà bạn cũng khai là người phụ thuộc',
    },
    br_funds: {
      title: 'Quỹ trẻ em, người cao tuổi và văn hóa',
      allowed: 'Quỹ chính thức cho trẻ em và người lớn tuổi\nDự án văn hóa và tái chế được duyệt',
      not_allowed:
        'Quà tặng trực tiếp cho tổ chức từ thiện\nĐảng chính trị\nDự án Rouanet theo điều 26, chỉ được tính một phần',
    },
    br_sport: {
      title: 'Dự án thể thao',
      allowed: 'Dự án được Bộ Thể thao duyệt',
      not_allowed: 'Hội viên câu lạc bộ',
    },
    mx_exempt: {
      title: 'Lương được miễn thuế',
      allowed:
        'Phần được miễn thuế của thưởng Giáng sinh, phụ cấp nghỉ lễ, chia lợi nhuận và làm thêm giờ',
      not_allowed: 'Lương thông thường của bạn',
    },
    mx_blind: {
      title: 'Trừ cố định 35% tiền thuê',
      allowed: 'Mọi người không khai chi phí thực tế',
    },
    mx_dividends: {
      title: 'Cổ tức',
      allowed: 'Cổ tức của các công ty Mexico\nThêm 10% bị khấu trừ vĩnh viễn: đừng khai khoản này',
      not_allowed: 'Lãi cổ phiếu niêm yết, tính thuế riêng',
    },
    mx_predial: {
      title: 'Thuế bất động sản',
      allowed: 'Predial của bất động sản bạn cho thuê',
      not_allowed: 'Chi phí khác: mức cố định 35% đã bao gồm',
    },
    mx_medical: {
      title: 'Chi phí y tế',
      allowed:
        'Bác sĩ, nha sĩ, nhà tâm lý, chuyên gia dinh dưỡng, bệnh viện và xét nghiệm, có CFDI\nCho bạn, vợ/chồng, cha mẹ, con hoặc cháu nội ngoại',
      not_allowed: 'Thuốc mua ở hiệu thuốc\nPhần công ty bảo hiểm đã trả',
    },
    mx_glasses: {
      title: 'Kính mắt',
      allowed: 'Kính có độ, có mô tả tròng kính trên CFDI',
      not_allowed: 'Kính râm',
    },
    mx_insurance: {
      title: 'Bảo hiểm y tế',
      allowed: 'Phí bảo hiểm y tế cho bạn, vợ/chồng, cha mẹ, con hoặc cháu nội ngoại',
      not_allowed: 'Bảo hiểm nhân thọ và ô tô',
    },
    mx_mortgage: {
      title: 'Lãi vay thế chấp',
      allowed: 'Lãi thực tế ghi trên sao kê hằng năm của bên cho vay',
      not_allowed:
        'Tiền gốc và lãi danh nghĩa\nNhà bạn cho thuê\nPhần khoản vay trên 750.000 UDIS, khoảng $6,5 triệu',
    },
    mx_bus: {
      title: 'Xe buýt trường',
      allowed: 'Xe buýt mà trường của con hoặc cháu bạn bắt mọi học sinh phải trả tiền',
      not_allowed: 'Phương tiện tùy chọn và xăng',
    },
    mx_funeral: {
      title: 'Tang lễ',
      allowed: 'Tang lễ của vợ/chồng, cha mẹ, ông bà, con hoặc cháu nội ngoại',
      not_allowed: 'Gói trả trước khi chưa dùng',
    },
    mx_donations: {
      title: 'Quyên góp',
      allowed:
        'Tổ chức trong danh sách của SAT (donatarias autorizadas)\nHạn mức theo thu nhập năm ngoái; ở đây dùng thu nhập năm nay thay thế',
      not_allowed: 'Quà tặng cá nhân',
    },
    mx_tuition: {
      title: 'Trường tư',
      allowed:
        'Học phí hằng tháng từ preescolar đến bachillerato, tại trường có RVOE\nCon chuyển cấp trong năm: tính theo hạn mức cao hơn',
      not_allowed: 'Phí ghi danh, sách và đồng phục\nĐại học',
    },
    mx_retirement: {
      title: 'Tiết kiệm hưu trí',
      allowed:
        'Tiền tiết kiệm tự nguyện dài hạn trong Afore của bạn, hoặc kế hoạch hưu trí cá nhân',
      not_allowed: 'Khoản nơi làm việc đóng\nTiền tiết kiệm có thể rút trước 65 tuổi',
    },
    mx_savings: {
      title: 'Tài khoản tiết kiệm đặc biệt',
      allowed: 'Tài khoản, bảo hiểm hoặc quỹ theo điều 185',
      not_allowed: 'Tiền tiết kiệm thông thường',
    },
    mx_disability: {
      title: 'Chi phí khuyết tật',
      allowed: 'Điều trị, điều dưỡng và thiết bị, có giấy chứng nhận từ 50% trở lên',
      not_allowed: 'Hóa đơn không nêu tình trạng khuyết tật',
    },
    in_standard: {
      title: 'Giảm trừ tiêu chuẩn',
      allowed: 'Mọi người có lương hoặc lương hưu',
    },
    in_repairs: {
      title: '30% tiền thuê',
      allowed: 'Mọi người cho thuê nhà, cho sửa chữa và bảo hiểm',
    },
    in_disability: {
      title: 'Khuyết tật',
      allowed: 'Bạn, có giấy chứng nhận',
    },
    in_dependant_care: {
      title: 'Chăm sóc người thân khuyết tật',
      allowed:
        'Chi phí điều trị, điều dưỡng, đào tạo và phục hồi chức năng bạn đã trả\nChương trình bảo hiểm được duyệt dành cho họ',
      not_allowed: 'Người thân không có giấy chứng nhận hoặc tự khai cho mình',
    },
    in_first_home_loan: {
      title: 'Lãi vay thêm cho nhà đầu tiên',
      allowed:
        'Phần lãi vượt hạn mức lãi vay mua nhà, với khoản vay được duyệt từ tháng 4/2019 đến tháng 3/2022\nCăn nhà đầu tiên của bạn, có giá tính thuế trước bạ tối đa ₹45 lakh',
      not_allowed: 'Khoản vay được duyệt sau đó',
    },
    in_vehicle_loan: {
      title: 'Vay mua xe điện',
      allowed: 'Lãi của khoản vay được duyệt từ tháng 4/2019 đến tháng 3/2023',
      not_allowed: 'Tiền gốc trả cho chính khoản vay\nKhoản vay được duyệt sau đó',
    },
    in_rebate: {
      title: 'Giảm thuế',
      allowed: 'Thu nhập thấp: không phải nộp thuế dưới mức hằng năm, mức này cao hơn ở chế độ mới',
    },
    in_savings: {
      title: 'Tiết kiệm và bảo hiểm (80C)',
      allowed:
        'EPF, PPF, ELSS, NSC, Sukanya và tiền gửi tiết kiệm thuế 5 năm\nBảo hiểm nhân thọ, học phí cho hai con, tiền gốc vay mua nhà',
      not_allowed: 'Phần EPF nơi làm việc đóng\nBảo hiểm nhân thọ cho cha mẹ bạn',
    },
    in_rent: {
      title: 'Tiền thuê nhà',
      allowed:
        'Căn nhà bạn thuê và ở, có biên lai tiền thuê\nTiền thuê trả cho cha/mẹ sở hữu căn nhà',
      not_allowed:
        'Nhà của bạn, hoặc nhà do vợ/chồng hay con sở hữu mà bạn ở\nThiếu PAN của chủ nhà khi tiền thuê trên ₹1 lakh',
    },
    in_health: {
      title: 'Bảo hiểm y tế',
      allowed:
        'Phí bảo hiểm cho bạn, vợ/chồng và con, không phải tiền mặt\nKhám sức khỏe, tối đa ₹5.000\nChi phí y tế của người từ 60 tuổi trở lên không có bảo hiểm',
      not_allowed: 'Bảo hiểm do nơi làm việc trả\nBố mẹ vợ/chồng, anh chị em',
    },
    in_health_parents: {
      title: 'Bảo hiểm y tế cho cha mẹ',
      allowed:
        'Phí bảo hiểm cho cha mẹ bạn, không phải tiền mặt\nChi phí y tế của cha hoặc mẹ từ 60 tuổi trở lên không có bảo hiểm',
      not_allowed: 'Bố mẹ vợ/chồng',
    },
    in_home_loan: {
      title: 'Lãi vay mua nhà',
      allowed: 'Lãi căn nhà bạn ở, sau khi hoàn thành',
      not_allowed:
        'Tiền gốc trả cho chính khoản vay: đó là tiết kiệm (80C)\nTrên ₹30.000 cho sửa chữa, hoặc nhà hoàn thành sau hơn năm năm kể từ khoản vay',
    },
    in_municipal_tax: {
      title: 'Thuế địa phương',
      allowed: 'Thuế bất động sản bạn đã nộp trong năm cho căn nhà cho thuê',
      not_allowed: 'Phí cộng đồng và sửa chữa: mức 30% đã bao gồm',
    },
    in_let_interest: {
      title: 'Lãi vay nhà cho thuê',
      allowed: 'Lãi khoản vay cho căn nhà bạn cho thuê',
      not_allowed: 'Tiền gốc trả cho chính khoản vay',
    },
    in_nps: {
      title: 'NPS thêm',
      allowed: 'Khoản bạn tự gửi vào NPS, ngoài 80C',
      not_allowed: 'Số rupee đã tính theo 80C\nPhần nơi làm việc đóng',
    },
    in_nps_employer: {
      title: 'NPS do nơi làm việc đóng',
      allowed: 'Khoản nơi làm việc đóng vào NPS của bạn, ở cả hai chế độ',
      not_allowed: 'Khoản bạn tự gửi',
    },
    in_education_loan: {
      title: 'Lãi vay học tập',
      allowed: 'Lãi khoản vay ngân hàng để học sau lớp 12\nTối đa tám năm',
      not_allowed: 'Tiền gốc trả cho chính khoản vay\nKhoản vay từ gia đình',
    },
    in_deposit_interest: {
      title: 'Lãi tiền gửi',
      allowed:
        'Lãi tài khoản tiết kiệm, đã có trong thu nhập khác\nTừ 60 tuổi, toàn bộ lãi tiền gửi',
      not_allowed: 'Tiền gửi cố định trước 60 tuổi\nTrái phiếu',
    },
    in_illness: {
      title: 'Bệnh hiểm nghèo',
      allowed:
        'Ung thư, suy thận và các bệnh khác trong danh sách, có đơn của bác sĩ chuyên khoa\nCủa bạn hoặc người phụ thuộc, kể cả cha mẹ',
      not_allowed: 'Bệnh thông thường\nPhần bảo hiểm đã trả',
    },
    in_donations: {
      title: 'Quyên góp',
      allowed: 'Tổ chức từ thiện được duyệt, qua ngân hàng, có Form 114',
      not_allowed: 'Tiền mặt trên ₹2.000\nHiện vật và thực phẩm',
    },
    in_donations_full: {
      title: 'Quyên góp cho quỹ quốc gia',
      allowed: 'PM CARES, quỹ cứu trợ của Thủ tướng và các Thủ hiến bang',
      not_allowed: 'Tiền mặt trên ₹2.000',
    },
    in_professional_tax: {
      title: 'Thuế nghề nghiệp',
      allowed: 'Thuế bang trừ từ lương của bạn',
      not_allowed: 'Thuế thu nhập và EPF',
    },
    in_child_allowance: {
      title: 'Trợ cấp cho con',
      allowed:
        'Trợ cấp do nơi làm việc trả cho hai con: tối đa ₹3.000 mỗi tháng cho mỗi con đi học, ₹9.000 cho ký túc xá',
      not_allowed: 'Học phí không có trợ cấp',
    },
    cn_basic: {
      title: 'Giảm trừ cơ bản',
      allowed: 'Mọi người, cho cả năm',
    },
    cn_children: {
      title: 'Con cái',
      allowed: 'Mỗi con từ khi sinh đến khi học xong toàn thời gian, tính theo tháng',
    },
    cn_elders: {
      title: 'Cha mẹ từ 60 tuổi',
      allowed: 'Một mức cho cả cha lẫn mẹ, chia sẻ với anh chị em',
    },
    cn_rent: {
      title: 'Tiền thuê nhà',
      allowed: 'Một mức cố định theo thành phố, bất kể tiền thuê',
    },
    cn_loan: {
      title: 'Vay mua nhà đầu tiên',
      allowed: 'Một mức cố định mỗi tháng, bất kể lãi',
    },
    cn_study: {
      title: 'Học nâng cao',
      allowed:
        'Chương trình cấp bằng tại Trung Quốc, tính theo tháng\nChứng chỉ trong danh sách chính thức, một lần',
    },
    cn_bonus: {
      title: 'Thưởng cuối năm',
      allowed:
        'Khoản thưởng trả một lần mỗi năm (全年一次性奖金), tính thuế riêng khi cách đó rẻ hơn',
      not_allowed: 'Thưởng hằng tháng và hằng quý: đó là lương',
    },
    cn_contributions: {
      title: 'Bảo hiểm xã hội và quỹ nhà ở',
      allowed:
        'Phần bạn đóng cho hưu trí, y tế, thất nghiệp và quỹ nhà ở\nMức đóng khác nhau theo thành phố: lấy số trên phiếu lương',
      not_allowed: 'Phần nơi làm việc đóng',
    },
    cn_pension: {
      title: 'Lương hưu cá nhân',
      allowed: 'Khoản đóng vào tài khoản 个人养老金 của bạn năm nay',
      not_allowed: 'Các sản phẩm hưu trí khác',
    },
    cn_illness: {
      title: 'Bệnh hiểm nghèo',
      allowed:
        'Chi phí nằm trong danh mục bảo hiểm công mà bạn tự trả\nCho bạn, vợ/chồng hoặc con dưới 18 tuổi, mỗi lần một người',
      not_allowed: 'Mục ngoài danh mục\nHóa đơn của cha mẹ bạn',
    },
    cn_health_insurance: {
      title: 'Bảo hiểm y tế ưu đãi thuế',
      allowed: 'Hợp đồng có mã thuế (税优识别码)',
      not_allowed: 'Mọi bảo hiểm y tế khác',
    },
    cn_annuity: {
      title: 'Hưu trí nơi làm việc',
      allowed:
        'Phần bạn đóng vào quỹ niên kim của công ty hoặc nghề nghiệp, trên mức lương tối đa ba lần lương trung bình của thành phố',
      not_allowed: 'Phần nơi làm việc đóng',
    },
    cn_donations: {
      title: 'Quyên góp',
      allowed: 'Qua tổ chức từ thiện đủ điều kiện hoặc cơ quan nhà nước, có biên lai',
      not_allowed: 'Quà tặng trực tiếp cho cá nhân',
    },
    nz_earner: {
      title: 'Giảm thuế cho người làm độc lập',
      allowed: 'Thu nhập trung bình, không có giảm thuế gia đình hoặc trợ cấp',
    },
    nz_donations: {
      title: 'Quyên góp',
      allowed:
        'Trường học, mẫu giáo, nhà thờ và tổ chức từ thiện được duyệt, từ $5 mỗi lần\nVẫn được nhận tiền dù không phải nộp thuế',
      not_allowed: 'Học phí, phí khóa học, vé số và hiện vật\nQuà tặng qua lương',
    },
    nz_family_boost: {
      title: 'FamilyBoost',
      allowed: 'Học phí trung tâm mầm non có giấy phép, khai theo từng quý',
      not_allowed: 'Phí do Childcare Subsidy chi trả\nQuyên góp cho trung tâm',
    },
    nz_income_protection: {
      title: 'Bảo hiểm thu nhập',
      allowed: 'Bảo hiểm có khoản chi trả bị tính thuế',
      not_allowed: 'Bảo hiểm nhân thọ',
    },
    nz_tax_agent: {
      title: 'Đại lý thuế',
      allowed: 'Phí lập tờ khai\nLãi bạn đã trả cho Inland Revenue',
      not_allowed: 'Tiền phạt',
    },
    nz_investment_costs: {
      title: 'Chi phí đầu tư',
      allowed: 'Lãi khoản vay mua cổ phiếu\nHoa hồng trên lãi hoặc cổ tức',
      not_allowed: 'Phí ngân hàng và lãi vay mua nhà',
    },
    nz_imputation: {
      title: 'Giảm thuế từ cổ tức',
      allowed:
        'Khoản giảm thuế trên cổ tức New Zealand, cũng khai vào thu nhập khác\nKhông được hoàn tiền: phần còn lại chuyển sang năm sau',
      not_allowed: 'Cổ tức nước ngoài',
    },
    jp_disaster: {
      title: 'Dọn dẹp sau thiên tai',
      allowed: 'Dọn đổ nát và sửa chữa sau bão, động đất hoặc tuyết, trong vòng một năm',
      not_allowed: 'Phần bảo hiểm đã trả',
    },
    th_gpf: {
      title: 'Quỹ hưu trí chính phủ (GPF)',
      allowed: 'Khoản bạn tự đóng với tư cách công chức (กบข.)',
      not_allowed: 'Khoản chính phủ đóng',
    },
    th_spouse_life: {
      title: 'Bảo hiểm nhân thọ của vợ/chồng',
      allowed: 'Hợp đồng từ mười năm trở lên cho vợ/chồng không có thu nhập, kết hôn cả năm',
      not_allowed: 'Vợ/chồng có thu nhập: họ tự khai',
    },
    de_spouse_work: {
      title: 'Chi phí công việc của vợ/chồng bạn',
      allowed:
        'Đi lại, ngày làm việc tại nhà, thiết bị và khóa học của người kia trong tờ khai của bạn',
      not_allowed: 'Chi phí của chính bạn, đã có dòng riêng',
    },
    de_riester: {
      title: 'Hợp đồng Riester',
      allowed:
        'Khoản bạn tự đóng, không tính trợ cấp nhà nước\nHợp đồng trước năm 2027: hợp đồng mới hơn có hạn mức khác, không tính ở đây',
      not_allowed: 'Hợp đồng không có chứng nhận\nHưu trí cơ bản (Rürup)',
    },
    pl_internet_last: {
      title: 'Internet, năm thứ hai',
      allowed: 'Internet nhà hoặc di động có trên hóa đơn, nếu lần đầu bạn khai là cho năm 2026',
      not_allowed: 'Khai lần đầu: ưu đãi đã hết\nBộ định tuyến và phí lắp đặt',
    },
    fr_spouse_costs: {
      title: 'Chi phí công việc của vợ/chồng bạn',
      allowed: 'Đi lại, theo biểu chính thức\nBữa ăn ngoài nhà, quần áo làm việc và khóa học',
      not_allowed: 'Hơn 40 km mỗi chiều mà không có lý do\nKhoản nơi làm việc đã hoàn trả',
    },
    mx_subsidy: {
      title: 'Trợ cấp việc làm',
      allowed: 'Những tháng phiếu lương của bạn có ghi, với lương thấp',
      not_allowed: 'Những tháng lương cao hơn',
    },
    mx_business_income: {
      title: 'Thu nhập kinh doanh',
      allowed: 'Phí dịch vụ và doanh thu có CFDI',
      not_allowed: 'Thu nhập theo RESICO, có tờ khai riêng',
    },
    ph_donations_full: {
      title: 'Quyên góp được tính đủ',
      allowed:
        'Dự án ưu tiên của chính phủ\nNGO được công nhận có giấy chứng nhận ghi rõ là được tính đủ',
      not_allowed: 'Quà tặng khác cho tổ chức từ thiện được công nhận',
    },
    es_disabled_family: {
      title: 'Khuyết tật trong gia đình',
      allowed:
        'Mỗi con hoặc cha mẹ của bạn có giấy chứng nhận, khi bạn đang đi làm hoặc nhận trợ cấp\nMỗi người một nửa với con mà cả cha và mẹ cùng khai\nVẫn được nhận tiền dù không phải nộp thuế',
    },
    us_scholarship: {
      title: 'Quyên góp học bổng cho trường',
      allowed: 'Quà tặng bằng tiền mặt cho nhóm học bổng trong danh sách của bang bạn',
      not_allowed:
        'Quà tặng ở bang chưa tham gia\nChính khoản quà tặng đó khai như quyên góp\nPhần đã được bang giảm thuế',
    },
    id_borne: {
      title: 'Thuế do Nhà nước trả',
      allowed:
        'Lương đến Rp10 triệu mỗi tháng trong các ngành được áp dụng\nNơi làm việc của bạn cộng vào lương của bạn',
    },
    kr_insurance_disabled: {
      title: 'Bảo hiểm cho người khuyết tật',
      allowed: 'Hợp đồng chỉ dành cho người khuyết tật, cho bạn hoặc người phụ thuộc',
      not_allowed: 'Chính khoản phí bảo hiểm đã tính ở trên',
    },
    kr_religious: {
      title: 'Quyên góp tôn giáo',
      allowed: 'Nhà thờ, chùa và các tổ chức tôn giáo khác',
      not_allowed: 'Khoản cúng dường không có biên lai',
    },
    se_rental_income: {
      title: 'Tiền thuê nhà',
      allowed:
        'Tiền thuê nhà hoặc nhà nghỉ của chính bạn: 40.000 kr và một phần năm số đó không bị tính thuế',
      not_allowed: 'Căn hộ hợp tác xã, nơi tính phí hằng tháng thay cho một phần năm',
    },
    ie_widowed_parent: {
      title: 'Giảm thuế cho cha/mẹ góa',
      allowed: 'Cha/mẹ có con ở nhà, trong năm năm sau khi vợ/chồng mất',
    },
    it_pay_bonus: {
      title: 'Thưởng cho lương thấp',
      allowed:
        'Người lao động không nhận các khoản thưởng này trong lương\nVẫn được chi trả dù bạn không nợ thuế',
    },
    de_alimony: {
      title: 'Cấp dưỡng cho vợ/chồng cũ',
      allowed:
        'Tiền cấp dưỡng, có sự đồng ý của họ trên Anlage U\nBảo hiểm y tế cơ bản của họ được cộng thêm, không tính ở đây',
      not_allowed: 'Tiền cấp dưỡng nuôi con',
    },
    it_alimony: {
      title: 'Cấp dưỡng cho vợ/chồng cũ',
      allowed: 'Khoản trả định kỳ do tòa án ấn định',
      not_allowed: 'Tiền cấp dưỡng nuôi con\nMột khoản trả gộp',
    },
    it_disabled_care: {
      title: 'Chăm sóc người khuyết tật',
      allowed:
        'Y tá, nhà trị liệu, nhân viên chăm sóc, bác sĩ gia đình và thuốc, cho bạn hoặc người thân gần',
      not_allowed: 'Bác sĩ chuyên khoa và phẫu thuật: đó là chi phí y tế',
    },
    it_music: {
      title: 'Âm nhạc cho trẻ em',
      allowed: 'Nhạc viện, dàn hợp xướng, ban nhạc và trường nhạc đã đăng ký, từ 5 đến 18 tuổi',
      not_allowed: 'Lớp học riêng\nThu nhập trên €36.000',
    },
    it_agent: {
      title: 'Môi giới nhà đất',
      allowed: 'Phí môi giới khi mua nhà ở chính',
      not_allowed: 'Nhà bạn cho thuê hoặc nhà ở thứ hai',
    },
    it_funeral: {
      title: 'Tang lễ',
      allowed: 'Tang lễ của bất kỳ ai, tối đa theo mức cho mỗi người',
      not_allowed: 'Phần mộ mua trước',
    },
    it_aids: {
      title: 'Thiết bị hỗ trợ người khuyết tật',
      allowed: 'Xe lăn, thang nâng, và điện thoại hoặc máy tính có tác dụng hỗ trợ',
      not_allowed: 'Công trình xây dựng cũng đã khai là cải tạo',
    },
    ca_caregiver: {
      title: 'Mức cho người chăm sóc',
      allowed: 'Con khuyết tật, hoặc người thân trưởng thành phụ thuộc vào bạn',
    },
    any_business_income: {
      title: 'Thu nhập kinh doanh',
      allowed:
        'Tiền khách hàng trả, doanh thu và hoa hồng\nMọi khoản việc kinh doanh của bạn kiếm được trong năm',
      not_allowed: 'Lương của bạn\nKhoản vay và tiền của chính bạn bỏ vào',
    },
    br_business_expense: {
      title: 'Chi phí kinh doanh',
      allowed: 'Tiền thuê, điện, điện thoại, vật tư và nhân viên phục vụ công việc của bạn',
      not_allowed:
        'Nhiên liệu, đi lại và đỗ xe, trừ khi bạn là đại diện bán hàng\nThiết bị và thuê tài chính\nChi tiêu cá nhân',
    },
    fr_rental_expense: {
      title: 'Chi phí cho thuê',
      allowed:
        'Sửa chữa, cải tạo nhà ở, bảo hiểm, thuế bất động sản và phí môi giới\nLãi vay, trong phạm vi tiền thuê đủ trả',
      not_allowed:
        'Lãi vay vượt tiền thuê: để trừ vào tiền thuê sau này\nXây mới hoặc mở rộng\nTiền gốc trả cho chính khoản vay',
    },
    br_rental_expense: {
      title: 'Chi phí cho thuê',
      allowed:
        'Thuế bất động sản (IPTU) và phí quản lý chung cư bạn đã trả\nPhí môi giới, phí nền tảng và phí thu hộ tiền thuê',
      not_allowed: 'Sửa chữa, bảo hiểm và cải tạo nâng cấp\nLãi vay và tiền trả nợ vay',
    },
    tr_business_income: {
      title: 'Thu nhập kinh doanh',
      allowed:
        'Tiền khách hàng trả, doanh thu và hoa hồng\nMọi khoản việc kinh doanh của bạn kiếm được trong năm',
      not_allowed:
        'Lương của bạn\nLợi nhuận tính theo phương pháp đơn giản (basit usul)\nThu nhập từ nội dung hoặc ứng dụng nhận qua tài khoản ngân hàng trừ sẵn 15%',
    },
    tr_rental_expense: {
      title: 'Chi phí cho thuê',
      allowed:
        'Sửa chữa, bảo hiểm, thuế bất động sản và phí môi giới\n5% giá mua của chỉ một căn nhà cho thuê, trong năm năm, và tiền thuê căn nhà bạn ở, tối đa bằng tiền thuê bạn nhận được',
      not_allowed: 'Lãi vay\nCải tạo nâng cấp',
    },
    any_business_expense: {
      title: 'Chi phí kinh doanh',
      allowed:
        'Chi phí chỉ cho việc kinh doanh\nPhần mềm, vật tư, quảng cáo, đi lại gặp khách hàng',
      not_allowed: 'Chi tiêu cá nhân\nTiền phạt',
    },
    no_rental_income: {
      title: 'Thu nhập cho thuê',
      allowed:
        'Tiền thuê từ bất động sản bạn không ở\nCho thuê ngắn ngày nhà bạn ở hoặc nhà nghỉ, dưới 30 ngày: nhập 85% của phần vượt 15.000 kr, không nhập chi phí',
      not_allowed:
        'Cho thuê dài hạn một phần nhà bạn ở, khi bạn vẫn dùng ít nhất một nửa: được miễn thuế',
    },
    any_rental_income: {
      title: 'Thu nhập cho thuê',
      allowed: 'Tiền thuê nhận được trong năm',
      not_allowed: 'Tiền đặt cọc phải hoàn lại\nTiền bán bất động sản',
    },
    vn_rental_income: {
      title: 'Thu nhập cho thuê',
      allowed: 'Tiền thuê nhận được trong năm',
      not_allowed: 'Cho thuê lưu trú ngắn ngày: tính là kinh doanh\nTiền đặt cọc phải hoàn lại',
    },
    cn_rental_income: {
      title: 'Thu nhập cho thuê',
      allowed: 'Tiền thuê nhận được trong năm, trừ đi các loại thuế bạn đã nộp cho tiền thuê đó',
      not_allowed: 'Tiền đặt cọc phải hoàn lại\nTiền bán bất động sản',
    },
    cn_repairs: {
      title: 'Sửa chữa tài sản cho thuê',
      allowed: 'Chi phí sửa chữa có hóa đơn, tối đa ¥800 mỗi tháng',
      not_allowed: 'Cải tạo nâng cấp và đồ nội thất',
    },
    ie_rental_expense: {
      title: 'Chi phí cho thuê',
      allowed: 'Sửa chữa, bảo hiểm, phí môi giới, phí RTB và lãi vay',
      not_allowed: 'Local Property Tax\nTiền gốc trả cho chính khoản vay\nCải tạo nâng cấp',
    },
    any_rental_expense: {
      title: 'Chi phí cho thuê',
      allowed: 'Sửa chữa, bảo hiểm, thuế bất động sản và phí môi giới',
      not_allowed: 'Tiền trả nợ vay, trừ phần lãi được phép\nCải tạo nâng cấp',
    },
  },
};

export default vi;
