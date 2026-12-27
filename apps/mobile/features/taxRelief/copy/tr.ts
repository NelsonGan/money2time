const tr = {
  countries: {
    MY: 'Malezya',
    SG: 'Singapur',
    ID: 'Endonezya',
    PH: 'Filipinler',
    TH: 'Tayland',
    VN: 'Vietnam',
    BN: 'Brunei',
    IN: 'Hindistan',
    HK: 'Hong Kong',
    TW: 'Tayvan',
    CN: 'Çin',
    JP: 'Japonya',
    KR: 'Güney Kore',
    AU: 'Avustralya',
    NZ: 'Yeni Zelanda',
    GB: 'Birleşik Krallık',
    IE: 'İrlanda',
    US: 'Amerika Birleşik Devletleri',
    CA: 'Kanada',
    DE: 'Almanya',
    FR: 'Fransa',
    NL: 'Hollanda',
    ES: 'İspanya',
    IT: 'İtalya',
    PT: 'Portekiz',
    PL: 'Polonya',
    SE: 'İsveç',
    NO: 'Norveç',
    DK: 'Danimarka',
    TR: 'Türkiye',
    UA: 'Ukrayna',
    AE: 'Birleşik Arap Emirlikleri',
    SA: 'Suudi Arabistan',
    BR: 'Brezilya',
    MX: 'Meksika',
  },
  year_hint: '{{start}} ile {{end}} arasındaki gelir',
  estimated: 'Tahmini',
  apart: 'Ayrı vergilendirilen gelir',
  nothing_title: '{{country}} için kişisel gelir vergisi yok',
  nothing_body: 'Talep edilecek indirim veya verilecek beyanname yok.',
  non_resident:
    'Mukim olmayanlar farklı kurallara göre vergi öder ve genellikle bu indirimlerden yararlanamaz. Bu yüzden takip edilecek bir şey yok.',
  withheld: 'Kesilen vergi ({{withheld}})',
  paid_yourself: 'Kendinizin ödediği vergi',
  bank_tax: 'Bankanın kestiği veya sizin ödediğiniz vergi',
  income_hint:
    '{{document}} belgesinde “{{salary}}” ücretinizi, “{{withheld}}” ise ücretinizden kesilen vergiyi gösterir.',
  prefilled:
    '{{year}} yılındaki {{count}} maaş kaydından dolduruldu. Bunun yerine {{document}} belgesinde “{{salary}}” alanında yazan vergi öncesi ücretinizi girin.',
  add_paid: 'İadenizi görmek için ücretinizden kesilen vergiyi ekleyin.',
  statement_hint: 'Fiş gerekmez. {{document}} belgenizi veya yıllık dökümünüzü kullanın.',
  other_income:
    'Faiz, temettü, telif ücretleri ve ücretinizle birlikte beyan ettiğiniz diğer gelirler.',
  other_income_apart:
    'Telif ücretleri, yurt dışı gelirleri ve ücretinizle birlikte vergilendirilen diğer gelirler. Ayrı vergilendirilen faiz ve temettüleri eklemeyin.',
  deductions: 'Gelirden indirimler',
  credits: 'Vergiden indirimler',
  gives_income: 'Gelirinizden {{amount}} düşülür',
  gives_tax: 'Verginizden {{amount}} düşülür',
  amount_placeholder: 'Örn. yıllık döküm',
  disclaimer:
    'Tutarlar yalnızca tahmindir ve {{authority}} tarafından yayımlanan kurallara dayanır. Vergi İndirimi sizin yerinize beyanname vermez ve danışmanlık hizmetinin yerini tutmaz.',
  summary_other: 'İş ve kira',
  summary_footer:
    'Money2Time tahmini. {{document}} belgeniz ve yıllık dökümlerinizle karşılaştırın.',
  hk_provisional: 'Ödenmiş geçici vergi',
  hk_other_income:
    'Ücretiniz gibi vergilendirilen emekli aylığı ve diğer gelirler. Faiz, temettü ve hisse kazançları vergilendirilmez: dahil etmeyin.',
  tw_other_income:
    'Beyannamenizdeki emekli aylığının ve diğer gelirlerin vergilendirilen kısmı, eşinizinki de dahil. Yazı ve konferans ücretlerinde NT$180.000’i aşan kısmın %70’i sayılır. Faiz ve temettülerin ayrı satırları var.',
  de_other_income:
    'Emekli aylığının vergilendirilen kısmı (Besteuerungsanteil) eksi 102 €, telif ücretleri ve yurt dışı gelirleri. Ayrı vergilendirilen faiz ve temettüleri eklemeyin.',
  kr_other_income:
    'Kendi indiriminden (연금소득공제) sonra kamu emekli aylığı, telif ücretleri ve ücretinizle birlikte vergilendirilen diğer gelirler. Ayrı vergilendirilen faiz ve temettüleri eklemeyin.',
  th_other_income:
    'Telif ücretleri, yurt dışı gelirleri ve ücretinizle birlikte vergilendirilen diğer gelirler. Emekli aylığı maaşın altına girer. Ayrı vergilendirilen faiz ve temettüleri eklemeyin.',
  pensions_income:
    'Emekli aylıkları, yurt dışı gelirleri ve ücretinizle birlikte vergilendirilen diğer gelirler. Ayrı vergilendirilen faiz ve temettüleri eklemeyin.',
  pt_other_income: 'Emekli aylıkları. Faiz ve temettüleri eklemeyin: bunlar ayrı vergilendirilir.',
  pension_free_income:
    'Yurt dışı gelirleri ve ücretinizle birlikte vergilendirilen diğer gelirler. Vergilendirilmeyen devlet emekli aylığını ve ayrı vergilendirilen faiz ile temettüleri eklemeyin.',
  tr_other_income:
    'Yurt dışı gelirleri ve ücretinizle birlikte vergilendirilen diğer gelirler ile temettülerinizin yarısı, bu yarı yıllık sınırı (2026’da ₺400.000) aşıyorsa. Vergilendirilmeyen devlet emekli aylığını ve ayrı vergilendirilen faizi eklemeyin.',
  ua_income_abroad:
    'Yurt dışından gelen gelir ve maaşınızla birlikte vergilendirilen diğer gelirler; 30 Nisan’a kadar beyan edilmelidir. Vergilendirilmeyen devlet emekli aylığını ve ayrı vergilendirilen faiz ile temettüleri eklemeyin.',
  payment_dates: 'Vergiyi taksitle ödüyorsanız',
  other_dates: 'Diğer tarihler',
  vn_rent_return: 'Kira beyannamesi (01/BĐS)',
  vn_employer: 'Hesabınızı işvereniniz kapatır',
  vn_business_return: 'İşletme beyannamesi (02/CNKD-TNCN-QTT)',
  cn_business_return: 'İşletme için beyanname (经营所得 B表)',
  gb_register: 'Geçen yıl beyanname vermediyseniz HMRC’ye bildirin',
  instalment: 'Taksit {{n}} / {{count}}',
  interim: 'Ara ödeme',
  th_half_year: 'Altı aylık beyanname (ภ.ง.ด.94)',
  gb_other_income:
    'Beyannamenizdeki vergiye tabi emekli aylıkları, yardımlar ve diğer gelirler. Faiz ve temettüler için ayrı satırlar var. ISA hesaplarını eklemeyin.',
  ie_other_income:
    'Yurt dışı gelirleri ve beyannamenizdeki diğer gelirler. İşten alınan emekli aylığı maaşın altına girer, Devlet emekli aylığının ise kendi sorusu var. Mevduat faizini eklemeyin: üzerindeki DIRT kesindir.',
  us_other_income:
    'Emekli aylıkları, Social Security ödemelerinin vergiye tabi kısmı, işsizlik ödeneği ve beyannamenizdeki diğer gelirler. Faiz ve temettüler için ayrı satırlar var.',
  us_estimated: 'Tahmini vergi olarak ödediğiniz tutar',
  au_other_income:
    'Faiz, franking credits dahil temettüler, vergiye tabi emekli aylıkları ve yardımlar ile değer artış kazançlarının vergilendirilen kısmı.',
  ca_other_income:
    'Faiz, emekli aylıkları, değer artış kazançlarınızın yarısı ve belgelerinizdeki vergiye tabi tutarlarıyla temettüler.',
  fr_other_income:
    'Emekli aylıkları ve aldığınız nafaka. Emekli aylıklarından %10 otomatik düşülür. Ayrı vergilendirilen faiz ve temettüleri eklemeyin.',
  nl_other_income:
    'Aldığınız devlet ve diğer emekli aylıkları, yardımlar ve partner nafakası; nafaka üzerindeki sağlık katkı payı burada sayılmaz. Birikim ve yatırımları eklemeyin. Bunlar 3. kutuda ayrı vergilendirilir.',
  es_other_income:
    'Genel tarifedeki diğer gelirler, ikinci evin zımni kirasıyla birlikte. Emekli aylığı veya işsizlik ödeneği maaşın altına girer. Faiz ve temettülerin kendi satırı var.',
  id_other_income:
    'Telif ücretleri, araç kira geliri, yurt dışı gelirleri ve beyannamenizdeki diğer gelirler. Banka faizi ve temettü gibi nihai vergiye tabi gelirleri eklemeyin.',
  ph_other_income:
    'Beyannamenizdeki diğer gelirler. Banka faizi ve temettüleri eklemeyin. Bunlardan kesilen vergi nihaidir.',
  se_other_income:
    'Emekli aylıkları ve beyannamenizdeki diğer çalışma gelirleri. Hastalık ve ebeveynlik ödenekleri için ayrı bir soru, faiz ve temettüler için ayrı bir satır var.',
  no_other_income:
    'Nav’dan veya işverenden alınan emekli aylıkları. Engellilik yardımı ve AAP maaş bölümüne girilir. Faiz ve temettülerin ayrı satırları var. Servet vergisi burada hesaplanmaz.',
  dk_other_income:
    'Emekli aylıkları, yardımlar, SU ve AM-bidrag kesilmeyen diğer gelirler. Faiz, temettü ve kazançlar için ayrı satırlar var.',
  br_other_income:
    'Emekli aylıkları ve vergiye tabi diğer gelirler. Ayrı vergilendirilen 13. maaşı, kâr payı primlerini ve temettüleri eklemeyin. Temettüler dahil yıllık geliriniz R$600.000’i aşarsa burada hesaplanmayan bir asgari vergi doğabilir.',
  mx_other_income:
    'Bankanızın yıllık dökümündeki reel faiz ve beyannamenizdeki diğer gelirler. Emekli aylığının yalnızca günlük 15 UMA’yı (ayda yaklaşık $53.500) aşan kısmı sayılır. Temettüler için ayrı bir satır var.',
  in_other_income:
    'Faiz, temettü ve dul ve yetim aylığının üçte biri düşüldükten sonraki tutarı, en fazla ₹25.000 (eski rejimde ₹15.000). İşvereninizden aldığınız emekli aylığı maaş bölümüne girilir. Değer artış kazançlarını, piyango ve kripto gelirlerini eklemeyin.',
  cn_other_income:
    'Yazarlık ücretlerinin (%56) ve telif gelirlerinin (%80) vergiye tabi kısmı. Yalnızca “Kira” seçtiyseniz “İş veya serbest çalışma” ile “Hizmet bedelleri” seçeneklerini de seçin: indirimleriniz ancak o zaman sayılır. Kaynakta vergilendirilen faiz ve temettüleri eklemeyin.',
  nz_other_income:
    'NZ Super, faiz, imputation indirimleriyle temettüler ve yüklenici ücreti. PIE ve KiwiSaver gelirini eklemeyin: ayrı vergilendirilir.',
  jp_other_income:
    'Kendi indiriminden (公的年金等控除) sonra kamu emekli aylıkları; ücret de alıyorsanız ayrıca ¥100.000 daha düşülür; telif ücretleri ve ücretinizle birlikte vergilendirilen diğer gelirler. Ayrı vergilendirilen faiz ve temettüleri eklemeyin.',
  section: {
    donations: 'Bağışlar',
  },
  section_note: {
    donations: 'Her bağışın resmî makbuzunu saklayın.',
  },
  rules: {
    off_income: 'Vergi hesaplanmadan önce gelirinizden düşülür.',
    part_off_income: 'Tutarın {{percent}} kadarı vergi hesaplanmadan önce gelirinizden düşülür.',
    scale_off_income: 'Vergi hesaplanmadan önce resmî tarifeye göre gelirinizden düşülür.',
    off_tax: 'Doğrudan verginizden düşülür.',
    no_cash: 'Yalnızca kartla veya havale ile ödendiğinde sayılır.',
    part_off_tax: 'Tutarın {{percent}} kadarı verginizden düşülür.',
    scale_off_tax: 'Resmî tarifeye göre verginizden düşülür.',
    per_day: 'Gün başına {{amount}}.',
    per_hour: 'Saat başına {{amount}}.',
    per_km: 'Kilometre başına {{amount}}.',
    per_mile: 'Mil başına {{amount}}.',
    refundable: 'Vergi borcunuz olmasa bile size ödenir.',
    above: 'Yalnızca {{amount}} üzerindeki kısım sayılır.',
    above_share: 'Yalnızca gelirinizin {{percent}} kadarını aşan kısım sayılır.',
    above_lower:
      'Yalnızca {{amount}} üzerindeki kısım sayılır. Gelirinizin {{percent}} kadarı daha düşükse bu tutarı aşan kısım sayılır.',
    above_formula: 'Yalnızca gelirinize göre belirlenen eşiği aşan kısım sayılır.',
    up_to_share: 'Gelirinizin {{percent}} kadarına kadar.',
    follows_income: 'Sınır gelirinize göre değişir.',
    shares: '{{name}} ile aynı sınırı paylaşır.',
    each_child: 'Her çocuk için ayrı bir sınır var. Sınırı aşan kısmı eklemeyin.',
    each_person: 'Her kişi için ayrı bir sınır var. Sınırı aşan kısmı eklemeyin.',
    beats:
      'Bu tür giderlerin toplamı, her durumda yararlandığınız {{amount}} tutarındaki indirimi aşarsa avantaj sağlar.',
    estimated: 'Gerçek tutarı ekleyene kadar ücretinize göre tahmin edilir.',
    both: 'Kendi tutarınızla eşinizinkini toplayın.',
    group: 'Bunların toplam sınırı {{cap}}.',
    on_return: 'Beyannamedeki adı: {{name}}',
    cn_repairs: 'Vergi hesaplanmadan önce kiradan düşülür.',
    gb_pension:
      'Hizmet sağlayıcınız temel oran üzerinden vergi iadesini kendisi talep edip tutara ekler. Bu oranın üzerinde ödediğiniz vergiyi buradan geri alırsınız.',
    gb_gift_aid:
      'Hayır kurumu temel oran üzerinden vergi iadesini kendisi talep edip bağışa ekler. Bu oranın üzerinde ödediğiniz vergiyi buradan geri alırsınız.',
    ca_credit: 'En düşük federal ve eyalet vergi oranları üzerinden verginizden düşülür.',
    fr_real_costs: 'Ücretinizden düşülen %10’dan fazlaysa bu indirimin yerine geçer.',
    pt_union: 'Tutarın iki katı gelirinizden düşülür.',
    pt_self_social: 'Hasılatınızın onda birini aşan kısmı iş gelirinizden düşülür.',
    se_on_invoice:
      'Faturadan zaten düşüldüğü için iadenizi değiştirmez. Yıllık sınır yine geçerlidir.',
    dk_local:
      'Belediye ve kilise vergileri hesaplanırken gelirinizden düşülür. Böylece tutarın yaklaşık dörtte biri kadar vergi tasarrufu sağlarsınız.',
    dk_interest:
      'Belediye ve kilise vergileri hesaplanırken gelirinizden düşülür. Ayrıca yıllık sınıra kadar verginizden küçük bir indirim yapılır.',
    ph_payroll: 'İşvereniniz bunu zaten vergiye tabi ücretinizin dışında tutmuştur.',
    br_full_tax:
      'İndirimlerinizin toplamı %20’lik götürü indirimi aşarsa ayrıntılı beyan yönteminde verginizden düşülür.',
    br_full:
      'İndirimlerinizin toplamı %20’lik götürü indirimi aşarsa ayrıntılı beyan yönteminde sayılır.',
    in_old: 'Yalnızca eski rejimde geçerlidir. İki rejimden daha az vergi çıkaran uygulanır.',
    in_rent:
      'Yalnızca eski rejimde, kiranın ücretinizin onda birini aşan kısmı için belirli bir sınıra kadar geçerlidir.',
    de_riester:
      'Devlet yardımlarından daha fazla tasarruf sağlıyorsa gelirinizden düşülür. Bu durumda yardımlar geri alınır.',
  },
  extras: {
    surcharge: 'Ek vergi',
    local: 'Yerel gelir vergisi',
    church: 'Kilise vergisi',
    social: 'Sosyal güvenlik primleri',
    hk_property: 'Emlak vergisi',
    hk_profits: 'Kazanç vergisi',
    business_tax: 'İş gelirinizin vergisi',
    rental_tax: 'Kira gelirinizin vergisi',
    jp_surtax: 'Yeniden inşa ek vergisi',
    tw_dividends: '%28 temettü vergisi',
    gb_class4: 'Class 4 National Insurance',
    gb_child_benefit: 'Child Benefit için ek vergi',
    gb_gift_aid: 'Karşılanacak Gift Aid vergisi',
    ie_usc: 'Universal Social Charge',
    ie_prsi: 'PRSI',
    us_self_employment: 'Serbest meslek vergisi',
    us_medicare: 'Ek Medicare ve yatırım vergisi',
    au_medicare: 'Medicare levy',
    au_surcharge: 'Medicare levy surcharge',
    au_study_loan: 'Öğrenim kredisi geri ödemesi',
    ca_provincial: 'Eyalet vergisi',
    ca_health_premium: 'Ontario Health Premium',
    ca_cpp: 'İş geliriniz üzerinden CPP',
    de_child_benefit: 'Mahsup edilen çocuk yardımı',
    de_trade_tax: 'Ticaret vergisi',
    fr_high_income: 'Yüksek gelir katkı payı',
    nl_adjustment: 'En yüksek oranda indirim sınırı',
    nl_health: 'Sağlık sigortası primi (Zvw)',
    it_region: 'Bölge ek vergisi',
    it_town: 'Belediye ek vergisi',
    pl_solidarity: 'Dayanışma vergisi',
    se_pension_fee: 'Genel emeklilik primi',
    se_fees: 'Defin, kilise ve kamu hizmeti ücretleri',
    se_house_fee: 'Emlak harcı',
    se_pension_tax: 'Emeklilik birikimi üzerinden bordro vergisi',
    se_capital: 'Sermaye vergisi',
    no_bracket: 'Dilimlere göre ek vergi',
    no_insurance: 'Ulusal sigorta primi',
    dk_am: 'AM-bidrag',
    dk_shares: 'Temettü ve kazanç vergisi',
    ua_levy: 'Askerî vergi',
    ua_other_income: 'Diğer gelirlerin vergisi',
    in_cess: 'Sağlık ve eğitim ek vergisi',
    cn_bonus: 'Yıl sonu priminizin vergisi',
    nz_acc: 'ACC earners’ levy',
    jp_surtax_defence: 'Yeniden inşa ve savunma ek vergisi',
    de_riester: 'Geri alınan Riester yardımları',
    se_invoices: 'İade edilecek RUT, ROT ve yeşil vergi indirimleri',
    ca_oas: 'Geri ödenecek yaşlılık aylığı',
  },
  filing: {
    form: '{{form}}',
    sign_in: '{{login}} ile {{portal}} portalına giriş yapın.',
    open: '{{year}} yılı için {{form}} formunu açın.',
    check_pay:
      'Önceden doldurulan ücret ve vergi tutarlarını {{document}} belgenizle karşılaştırın.',
    add_income: 'İş, kira veya diğer gelirlerinizi ve bunlara ait giderleri ekleyin.',
    claims: 'Aşağıdaki beyan özetindeki her indirimi girin.',
    submit: 'Sonucu buradaki tahmininizle karşılaştırın ve en geç {{date}} tarihinde gönderin.',
    pay: 'Kalan borcunuzu en geç {{date}} tarihinde ödeyin. İadeniz banka hesabınıza yatar.',
    pay_bill: 'Vergi bildiriminin gelmesini bekleyin ve üzerindeki son tarihe kadar ödeyin.',
    refund: 'İade banka hesabınıza yatırılır.',
    keep: 'Onay belgesini kaydedin, ardından bu beyannameyi beyan edildi olarak işaretleyin.',
    kr_data:
      '15 Ocak’tan itibaren Hometax’te yıl sonu hesaplaşma verilerini (연말정산 간소화) açın.',
    kr_add: 'Gözlük, kira veya bağış gibi eksik kalan harcamaların makbuzlarını ekleyin.',
    kr_employer:
      'Verileri ve indirim formunuzu işvereninizin belirlediği tarihe kadar kendisine verin.',
    kr_result: 'İadeniz şubat maaşınıza eklenir veya kalan borcunuz bu maaştan kesilir.',
    kr_missed:
      'Bir şey mi unuttunuz? İndirimi mayıs beyannamesinde veya beş yıl içinde talep edin.',
    us_open:
      'IRS Free File’ı veya vergi yazılımınızı açıp {{year}} yılı için {{form}} formunu doldurmaya başlayın.',
    us_state: 'Çoğu eyaletin kendi beyannamesi vardır. Onu da verin.',
    ca_open:
      '{{portal}} yazılımında {{year}} yılı için {{form}} formunu açın ve yazılımın {{login}} hesabınızdaki belgelerden bilgileri aktarmasına izin verin.',
    ca_quebec: 'Quebec’in kendi beyannamesini de (TP-1) aynı tarihe kadar Revenu Québec’e verin.',
    it_payroll:
      'İşvereniniz temmuzdan itibaren iadenizi maaşınıza ekler veya borcunuzu maaşınızdan keser.',
    pt_invoices: 'Şubat sonuna kadar e-Fatura’daki faturalarınızı kontrol edin.',
    ph_substituted:
      'Yıl boyunca tek işvereniniz mi vardı, verginiz doğru kesildi mi ve başka geliriniz yok muydu? Eşiniz için de aynısı geçerliyse işverenin verdiği {{document}} belgesi beyanname yerine geçer. Başka beyanname vermeniz gerekmez.',
    ph_open: '{{portal}} paketinde {{form}} formunu açın ve {{login}} bilgilerinizi girin.',
    br_parts:
      'R$100’den fazla ödemeniz mi var? En fazla 8 aylık taksite bölünebilir, ikinci taksitten itibaren faiz işler.',
    ph_half: 'Ödenecek verginiz ₱2.000’den fazla mı? Yarısını 15 Ekim’e kadar erteleyebilirsiniz.',
    gb_no_return:
      'Yalnızca ücret geliriniz varsa beyanname vermeniz gerekmeyebilir: iş giderlerinizi ve emeklilik indiriminizi çevrim içi talep edin, dört yıl geriye kadar.',
    gb_digital:
      'İşletme ve kiradan giderler düşülmeden yılda {{limit}} üzeri geliriniz varsa Making Tax Digital için yazılım kullanın: güncellemelerin son tarihleri 7 Ağustos, 7 Kasım, 7 Şubat ve 7 Mayıs’tır.',
    nz_acc: 'ACC işletmenizin primlerini kendisi faturalar: burada hesaba katılmaz.',
    id_rent:
      'Kira üzerindeki %10, kirayı aldığınız ayı izleyen ayın 15’ine kadar ödenmelidir; size kiracı olan bir şirket stopaj yaptıysa ödenmez.',
    vn_vat:
      'Yılda ₫1 milyarı aşan işletme veya kira gelirinde ayrıca KDV de ödenir; burada hesaba katılmaz.',
    cn_rent_monthly:
      'Kira bu beyannamenin parçası değildir: her ayı izleyen 15 gün içinde bildirin.',
    tr_payroll:
      'Şahıs sigortası prim makbuzlarını, sendika aidatı belgelerini ve engelli sağlık kurulu raporunu işvereninize verin. İndirimler her ay ücret bordronuza yansır.',
    tr_no_return:
      'Tek işverenden ücret alıyorsanız ve kira geliriniz veya ticari kazancınız yoksa yıllık beyanname vermezsiniz. Ücretinizden tevkif yoluyla kesilen vergi nihaidir.',
    ua_single_quarterly:
      'Tek vergi beyannamesi (Декларація платника єдиного податку) ayrıdır: her çeyreğin ardından 40 gün içinde, sonuncusunu en geç {{single}} tarihinde verin.',
    ua_single_yearly:
      'Tek vergi beyannamesi (Декларація платника єдиного податку) ayrıdır: yılda bir kez, en geç {{single}} tarihinde verin.',
    nz_automatic:
      'Inland Revenue mayıs sonundan itibaren verginizi otomatik hesaplar. Sonucu {{portal}} üzerinden kontrol edin.',
    nz_other_costs:
      'Gelir koruma sigortası primini, vergi danışmanı ücretini veya yatırım giderlerini bu hesaba ekleyin.',
    nz_separate:
      'Bağış ve çocuk bakımı için {{portal}} üzerinden ayrı ayrı başvurun. Ödemeler ayrı yapılır ve dört yıl geriye gidebilir.',
  },
  checklist: {
    document: 'Her işverenden {{year}} yılına ait {{document}} belgeniz.',
    statements: 'Sigorta, emeklilik ve kredi yıllık dökümleri.',
    receipts: 'Beyan ettiğiniz harcamaların fiş ve faturaları.',
    business: 'İş gelir ve giderleri ile bunlara ait faturalar.',
    rental: 'Aldığınız kiralar ve taşınmaza ait giderlerin makbuzları.',
    investments: 'Yıllık faiz ve temettü dökümleri.',
    keep: 'Fiş ve kayıtları {{years}} yıl saklayın.',
  },
  questions: {
    resident: {
      title: '{{year}} yılının çoğunu orada mı geçirdiniz?',
      info: 'Yılın en az yarısını orada geçirmeniz genellikle vergi mukimi sayılmanız için yeterlidir.',
    },
    marital: {
      title: 'Medeni durum',
    },
    disabled: {
      title: 'Resmî olarak belgelenmiş bir engeliniz var mı?',
    },
    incomeTypes: {
      title: 'Nasıl gelir elde ediyorsunuz?',
    },
    children: {
      title: 'Geçimini sağladığınız çocuklar',
    },
    hk_spouse: {
      title: 'Eşiniz',
      info: 'Eşiniz maaş almıyorsa veya birlikte vergilendiriliyorsanız evlilik indiriminden yararlanabilirsiniz. Birlikte vergilendirmede daha fazla ödemezsiniz. Ayrı hesaplamak daha avantajlıysa IRD iki ayrı vergi bildirimi düzenler.',
      options: {
        none: 'Maaş almıyor',
        separate: 'Ayrı vergilendiriliyoruz',
        joint: 'Birlikte vergilendiriliyoruz',
      },
    },
    hk_home: {
      title: 'Eviniz',
      info: 'İkinizin de Hong Kong’da evi yoksa damga vergisi ödenmiş sözleşme kapsamındaki kira sayılır.',
      options: {
        rent: 'Kiracıyım',
        loan: 'Konut kredisi ödüyorum',
        neither: 'İkisi de değil',
      },
    },
    hk_sole_carer: {
      title: 'Bakımlarını büyük ölçüde tek başınıza mı üstleniyorsunuz?',
      info: 'Yılın bir bölümünde bile evliyseniz ve eşinizle birlikte yaşadıysanız o yıl için geçerli değildir.',
    },
    hk_home_with_child: {
      title: '25 Ekim 2023 veya sonrasında doğan bir çocuk sizinle yaşıyor mu?',
      info: 'Yıl içinde en az altı ay sizinle yaşamalı. Bu durumda kira veya konut kredisi faizi sınırı yükselir.',
    },
    hk_dependants: {
      title: 'Geçimini sağladığınız aile üyeleri',
      info: 'Sizin veya eşinizin Hong Kong’da yaşayan ve başkasının indirim talep etmediği anne babası, büyükanne ve büyükbabası. Sizinle yaşamıyorlarsa yıl içinde kendilerine en az HK$12.000 vermiş olmalısınız.',
    },
    hk_insurance: {
      title: 'İsteğe bağlı sağlık sigortası (VHIS)',
      info: 'Sizin veya eşinizin yaptırdığı onaylı poliçe kapsamındaki siz, eşiniz, çocuklarınız, anne babanız, büyükanne ve büyükbabalarınız ve kardeşleriniz.',
    },
    vn_region: {
      title: 'İş yerinizin asgari ücret bölgesi',
      info: 'Ücretinizin ne kadarı üzerinden işsizlik sigortası primi kesileceğini belirler. Büyük şehirler genellikle I. bölgededir.',
    },
    vn_dependants: {
      title: 'Bakmakla yükümlü olduğunuz kişiler',
      info: '18 yaş altı çocuklar veya geliri düşük öğrenciler ile çalışma yaşını geçmiş ya da çalışamayacak durumda olan düşük gelirli eş veya anne baba. Kayıt sonrasında her kişi yalnızca bir mükellef için sayılır.',
    },
    kr_spouse: {
      title: 'Eşinizin geliri düşük mü veya hiç geliri yok mu?',
      info: 'Yıllık gelir en fazla ₩1 milyon veya ücret en fazla ₩5 milyon. 2027’den itibaren sınırlar ₩3 milyon ve ₩7,5 milyon.',
    },
    kr_newly_wed: {
      title: 'Evliliğinizi {{year}} yılında mı tescil ettirdiniz?',
    },
    kr_woman: {
      title:
        'Evli veya bakmakla yükümlü olduğu kişiler bulunan bir hane reisi olan bir kadın mısınız?',
      info: 'Geliriniz ₩30 milyon veya altındaysa küçük bir ek indirim sağlar.',
    },
    kr_expense_rate: {
      title: 'Faaliyet kodunuzun basit gider oranı',
      info: 'Hometax’in kodunuz için gösterdiği 단순경비율; diğer kişisel hizmetlerde %64,1. Geçen yıl hasılatı ₩36 milyonun altında olanlar veya ilk yılında ₩75 milyonun altında olanlar içindir: aksi halde 0 girip gerçek giderlerinizi ekleyin. Ücret geliri yoksa hayır bağışları böyle bir giderdir.',
    },
    kr_small_firm: {
      title: 'Küçük işletmelerde gelir vergisi indirimi',
      info: 'Yalnızca işvereniniz aracılığıyla başvurduysanız geçerlidir. Gençler işe başladığında 15-34 yaşında olanlardır. Diğer gruba 60 yaş ve üzerindekiler, engelliler ve ara verdikten sonra işe dönenler girer. 2027’den itibaren bazı bölgeler diğer gruba %90’a kadar indirim verir, burada hesaba katılmaz.',
      options: {
        none: 'Yok',
        youth: 'Gençler (%90)',
        other: 'Diğer (%70)',
      },
    },
    kr_children: {
      title: 'Geçimini sağladığınız çocuklar',
      info: 'Geliri düşük, 20 yaş ve altındaki çocuklar. Engelli çocuklar her yaşta sayılır.',
    },
    kr_dependants: {
      title: 'Geçimini sağladığınız diğer kişiler',
      info: 'Başkasının indirim talep etmediği düşük gelirli aile üyeleri.',
    },
    kr_home: {
      title: 'Eviniz',
      info: 'Kira, depozito kredisi ve konut birikimleri yalnızca 31 Aralık’ta hanenizde kimsenin evi yoksa sayılır.',
      options: {
        rent: 'Aylık kira',
        jeonse: 'Kredili Jeonse',
        free: 'Evim, kiram veya kredim yok',
        own: 'Kredili ev sahibiyim',
        paid: 'Kredisiz ev sahibiyim',
      },
    },
    kr_mortgage_kind: {
      title: 'Konut krediniz',
      options: {
        both: '15 yıl ve üzeri, sabit faizli ve anapara ödemeli',
        one: '15 yıl ve üzeri, iki koşuldan biri',
        neither: '15 yıl ve üzeri, ikisi de değil',
        short: '10-15 yıl, sabit faizli veya anapara ödemeli',
      },
    },
    th_spouse: {
      title: 'Eşiniz',
      info: 'Ortak beyanda iki gelir toplanarak tek tarifeye göre vergilendirilir. İkinizin de geliri varsa ortak beyan nadiren daha avantajlıdır.',
      options: {
        none: 'Geliri yok',
        separate: 'Ayrı beyanname veriyor',
        joint: 'Geliri var, benimle beyanname veriyor',
      },
    },
    th_senior: {
      title: '65 yaşında veya daha büyük müsünüz ya da engelli kartınız var mı?',
    },
    th_spouse_senior: {
      title: 'Eşiniz 65 yaşında veya daha büyük mü, ya da engelli kartı var mı?',
    },
    th_trade: {
      title: 'İşletmenizin faaliyet alanı nedir?',
      info: 'Çoğu iş kolunda fiş olmadan sabit bir oranda götürü gider düşülebilir. Gerçek giderler daha yüksekse onlar sayılır, ancak serbest çalışma ücretlerinde sayılmaz: bunların yarısı düşülür, maaşla birlikte en fazla ฿100.000.',
      options: {
        shop: 'Perakende, gıda veya taşımacılık',
        freelance: 'Serbest çalışma ücreti veya komisyon',
        profession: 'Hukuk, mühendislik veya muhasebe',
        medicine: 'Tıp veya güzel sanatlar',
        other: 'Başka bir alan',
      },
    },
    th_children: {
      title: 'Geçimini sağladığınız çocuklar',
      info: 'Geliri 30.000 bahtın altında olan 20 yaş altı çocuklar veya yükseköğrenim gören 25 yaş ve altı çocuklar. Doğum sırasını belirlerken doğan tüm çocukları sayın.',
    },
    th_dependants: {
      title: 'Geçimini sağladığınız diğer kişiler',
      info: 'Geliri en fazla 30.000 baht olan 60 yaş ve üzeri anne babalar için yalnızca bir çocuk indirim talep edebilir. Eşinizin geliri yoksa onun anne babası da sayılır.',
    },
    jp_age: {
      title: '31 Aralık’taki yaşınız',
    },
    jp_spouse_pay: {
      title: 'Eşinizin yıllık ücreti',
      info: 'Vergi öncesi tutarı girin. Ücret yoksa 0 girin. İndirim ¥1,69 milyonun üzerinde azalır ve ¥2,07 milyonda sona erer.',
    },
    jp_spouse_70: {
      title: 'Eşiniz 70 yaşında veya daha büyük mü?',
    },
    jp_blue: {
      title: 'Defterlerinizi nasıl tutuyorsunuz?',
      info: 'Mavi beyanname için ilgili yılın 15 Mart gününe kadar vergi dairesinden onay almalısınız. Yaklaşık on odadan veya beş evden az kira için basit defter seçin. 2027’den itibaren basit defter, iki yıl önceki hasılatı ¥10 milyonu aşan bir işletmeye hiçbir indirim sağlamaz.',
      options: {
        white: 'Beyaz beyanname',
        simple: 'Mavi, basit usulde defter',
        books: 'Mavi, çift taraflı kayıt',
        full: 'Mavi, çift taraflı kayıt ve e-Tax',
        ebooks: 'Mavi, onaylı e-defter ve e-Tax',
      },
    },
    jp_pension: {
      title: 'Emeklilik statünüz',
      info: 'iDeCo’ya yatırabileceğiniz tutarı belirler.',
      options: {
        employee: 'Ücretli çalışan',
        companyPension: 'İş yeri emeklilik planına dahil çalışan',
        civilServant: 'Memur',
        selfEmployed: 'Kendi hesabına çalışan',
        spouse: 'Geçimini eşinin sağladığı kişi',
      },
    },
    jp_family: {
      title: 'Yaşa göre geçimini sağladığınız aile üyeleri',
      info: '31 Aralık itibarıyla geliri en fazla ¥620.000 (ücreti en fazla ¥1,36 milyon) olan akrabalar. Eşiniz hariç.',
    },
    jp_student_pay: {
      title: 'Bu sınırı aşan 19-22 yaşındaki çocuğun ücreti',
      info: '¥1,59 milyona kadar indirimin tamamı uygulanır, ¥1,97 milyona kadar giderek azalır. Yoksa 0 bırakın.',
    },
    jp_disability: {
      title: 'Siz ve ailenizdeki engelli kişiler',
    },
    jp_widow: {
      title: 'Eşinizin ölümü veya boşanma sonrası partneri olmayan bir kadın mısınız?',
      info: 'Boşanma sonrası yalnızca geçimini sağladığınız biri varsa geçerlidir.',
    },
    jp_working_student: {
      title: 'Çalışan bir öğrenci misiniz?',
    },
    jp_home_loan: {
      title: 'Konut kredisi için vergi indiriminden yararlanıyor musunuz?',
      info: 'Oturduğunuz ev için en az on yıl vadeli kredilerde geçerlidir. Eve son on yıl içinde taşınmış olmalısınız, bazı evlerde son 13 yıl içinde.',
      options: {
        none: 'Hayır',
        since2022: '2022 veya sonrasında taşındım',
        before2022: '2021 veya öncesinde taşındım',
      },
    },
    jp_loan_limit: {
      title: 'Evinizin kredi sınırı',
      info: 'Vergi indirimi belgenizde yazar. 2026’da taşınanlar için sınır yeni sertifikalı konutta ¥45 milyon, ZEH için ¥35 milyon, enerji standardını karşılayan konutta ¥20 milyondur. Genç ailelerde sınır daha yüksektir.',
    },
    tw_married: {
      title: 'Evli misiniz?',
      info: 'Eşler tek beyanname verir. İki geliri birleştirirken en az vergi çıkan yöntem kullanılır.',
    },
    tw_cost_rate: {
      title: 'Serbest meslek gider oranınız',
      info: 'Defter tutmuyorsanız standart bir oran gider sayılır. Yazılımcılar ve çoğu aracı için %20, sigorta aracıları için %26, avukatlar için %30, muhasebeciler için %35, sahne sanatçıları için %45. Gerçek giderler daha yüksekse onlar sayılır. Küçük bir dükkân için vergi dairesinin belirlediği kârı diğer gelir altına girin.',
    },
    tw_seniors: {
      title: 'Kaçınız 70 yaşında veya daha büyük?',
      info: 'Siz ve eşiniz. Anne baba, büyükanne ve büyükbabalar aşağıda sayılır.',
    },
    tw_rents: {
      title: 'Kirada mı oturuyorsunuz?',
      info: 'Hanenin evi olmamalıdır; iş, eğitim veya tedavi için başka yerde kiracı olmanız hariç. Herhangi bir gelir %20 veya temettüler %28 vergilendirilmeye başladığında kira artık sayılmaz.',
    },
    tw_dependants: {
      title: 'Hanedeki diğer kişiler',
      info: '60 yaş ve üzeri anne baba ile reşit olmayan, okuyan veya çalışamayan kardeşler.',
    },
    gb_scotland: {
      title: 'Asıl ikametgâhınız İskoçya’da mı?',
    },
    gb_marriage: {
      title: 'Marriage Allowance',
      info: 'Daha az kazanan eşin geliri en fazla £12.570 ise indiriminin £1.260’luk kısmını temel oranda vergi ödeyen eşine veya kayıtlı partnerine devredebilir.',
      options: {
        none: 'Kullanmıyorum',
        get: 'Devralıyorum',
        give: 'Devrediyorum',
      },
    },
    gb_blind: {
      title: 'İleri derecede görme engelli olarak kayıtlı mısınız?',
      info: 'İskoçya ve Kuzey İrlanda’da, görme gerektiren bir işi yapamıyorsanız Evet’i seçin.',
    },
    gb_pensioner: {
      title: '6 Nisan {{year}} tarihinde State Pension yaşını geçmiş miydiniz?',
    },
    gb_child_benefit: {
      title: 'Child Benefit aldığınız çocuklar',
    },
    gb_higher_earner: {
      title: 'Partnerinizden fazla mı kazanıyorsunuz?',
      info: '£60.000’in üzerinde, çiftlerden daha çok kazanan kişi Child Benefit’in bir kısmını geri öder. Yalnız yaşıyorsanız Evet’i seçin.',
    },
    age: {
      title: '{{year}} yılı sonundaki yaşınız',
    },
    ie_status: {
      title: 'Nasıl vergilendiriliyorsunuz?',
      info: 'Evli çiftler ve kayıtlı partnerler genellikle iki gelir üzerinden birlikte vergilendirilir.',
      options: {
        single: 'Bekâr',
        joint: 'Eşimle birlikte',
        widowed: 'Dul',
      },
    },
    ie_landlord: {
      title: 'Rental Income Relief’ten yararlanıyor musunuz?',
      info: 'RTB’ye kayıtlı olup dört yıl boyunca kiraya vermeye devam ettiğiniz konutlar için geçerlidir.',
    },
    ie_side_income: {
      title:
        'Ücretiniz dışındaki kazancınız giderlerden sonra 5.000 €’yu, ya da giderlerden önce 30.000 €’yu aşıyor mu?',
      info: 'Öyleyse Form 11 verirsiniz. Bunun altında Revenue vergiyi indirimleriniz üzerinden tahsil eder.',
    },
    ie_spouse_welfare: {
      title: 'Eşinizin vergilendirilen devlet emekli aylığı veya diğer sosyal yardımı',
    },
    ie_spouse_card: {
      title: 'Eşiniz 70 yaşında veya daha büyük mü, ya da tam sağlık kartı var mı?',
    },
    ie_medical_card: {
      title: 'Tam kapsamlı sağlık kartınız var mı?',
      info: 'Geliriniz €60.000 veya altındaysa USC’yi azaltır.',
    },
    ie_home_carer: {
      title: 'İkinizden biri evde birine bakıyor mu?',
      info: 'Bakılan kişi eş dışında bir çocuk, 65 yaş ve üzeri biri veya iş göremez durumdaki biri olmalı. Bakımı üstlenen kişinin geliri düşük olmalı.',
    },
    ie_single_parent: {
      title: 'Tek başınıza çocuk yetiştiriyor musunuz?',
      info: 'Çocuk yılın yarısından fazlasında sizinle yaşıyor ve siz bir partnerle yaşamıyorsunuz.',
    },
    ie_people: {
      title: 'Hangileri sizin için geçerli?',
    },
    us_resident: {
      title: 'ABD vatandaşı, yeşil kart sahibi veya ABD mukimi misiniz?',
      info: 'Vatandaşlar ve yeşil kart sahipleri nerede yaşarsa yaşasın beyanname verir.',
    },
    us_spouse_plan: {
      title: 'Eşinizin iş yerinde emeklilik planı var mı?',
      info: 'Ayrı beyanname veriyorsanız ve yıl boyunca ayrı yaşadıysanız Hayır’ı seçin.',
    },
    us_under_24: {
      title: '24 yaşından küçük müsünüz?',
      info: '24 yaşın altında, üniversite vergi indiriminin verginizi aşan kısmı nadiren ödenir.',
    },
    us_status: {
      title: 'Beyan durumu',
      info: 'Hane reisi: bekâr olup çocuk veya akrabayla paylaştığınız evin giderlerinin yarısından fazlasını karşılayansınız. Çocuklu dul eş iki yıl boyunca Ortak beyanı seçebilir. Ayrı: eşiniz giderlerini kalem kalem beyan ederse standart indirimden yararlanamazsınız.',
      options: {
        single: 'Bekâr',
        joint: 'Evli, ortak beyan',
        head: 'Hane reisi',
        separate: 'Evli, ayrı beyan',
      },
    },
    us_age: {
      title: '31 Aralık’taki yaşınız',
    },
    us_work_plan: {
      title: 'İş yerinde emeklilik planınız var mı?',
      info: 'W-2 formunuzun 13. kutusunda belirtilir. Yüksek gelirlerde IRA için düşebileceğiniz tutarı azaltır.',
    },
    us_hsa: {
      title: 'Sağlık birikim hesabı (HSA)',
      info: 'Sizi veya ailenizi kapsayan yüksek muafiyetli bir sağlık planıyla birlikte.',
      options: {
        none: 'Yok',
        self: 'Beni kapsıyor',
        family: 'Ailemi kapsıyor',
      },
    },
    au_resident: {
      title: 'Avustralya’da vergi mukimi miydiniz?',
      info: 'Orada en az altı ay yaşamak genellikle yeterlidir. Çalışma ve tatil vizeniz (417 veya 462) varsa Hayır’ı seçin. Farklı oranlar uygulanır.',
    },
    au_age: {
      title: '30 Haziran’daki yaşınız',
    },
    au_new_rental: {
      title: 'Kiraya verdiğiniz evi 12 Mayıs 2026’dan sonra mı aldınız?',
      info: '2027-28’den itibaren ev yeni inşa edilmiş değilse zararı yalnızca kira gelirinden düşülür.',
    },
    au_medicare: {
      title: 'Medicare’den yararlanma hakkınız var mı?',
      info: 'Geçici vize sahiplerinin çoğunun bu hakkı yoktur. Services Australia bunu belgelediğinde Medicare levy ödemezler.',
    },
    au_study_loan: {
      title: 'Kalan öğrenim kredisi borcu',
      info: 'ATO hesabınızdaki HELP, VSL ve diğer öğrenim kredileri. Yoksa 0 bırakın.',
    },
    au_partner: {
      title: '30 Haziran’da eşiniz veya partneriniz var mıydı?',
      info: 'Evli olmanız veya birlikte yaşamanız yeterli. Partnerinizin geliri Medicare levy tutarını ve bazı vergi indirimlerini etkiler.',
    },
    au_partner_income: {
      title: 'Partnerinizin vergiye tabi geliri',
    },
    au_family: {
      title: 'Aile ve sağlık güvencesi',
    },
    au_unused_super: {
      title: 'Önceki yıllardan kalan super katkı limiti',
      info: 'myGov’da görünür. Yalnızca geçen haziran sonunda super bakiyeniz $500.000’in altındaysa geçerlidir.',
    },
    au_zone: {
      title: 'Uzak bir bölgede mi yaşıyorsunuz?',
      info: 'Yılın yarısından fazlasında asıl ikametgâhınız orada olmalı. Hangi bölgede olduğunuzu ATO’nun bölge listesinden öğrenebilirsiniz.',
      options: {
        none: 'Hayır',
        a: 'A bölgesi',
        b: 'B bölgesi',
        special: 'Özel bölge',
      },
    },
    ca_province: {
      title: '31 Aralık’ta yaşadığınız eyalet',
      info: 'Eyalet vergisini belirler. Quebec’in kendi beyannamesi (TP-1) vardır, bu yüzden Quebec için bu yalnızca federal beyannameyi kapsar. Alberta, Quebec ve Nunavut’ta çalışan yardımının kendi tutarları vardır, burada hesaba katılmaz.',
    },
    ca_age: {
      title: '31 Aralık’taki yaşınız',
    },
    ca_pension: {
      title: 'Özel emekli aylığı veya RRIF ödemesi alıyor musunuz?',
      info: 'Diğer gelir altına girin. 65 yaşından önce yalnızca işverenin planından ömür boyu aylık sayılır.',
    },
    ca_student: {
      title: 'En az 13 hafta tam zamanlı öğrenci miydiniz?',
      info: 'Çocuğu olmayan tam zamanlı öğrenciler çalışan yardımından yararlanamaz.',
    },
    ca_disabled: {
      title: 'Onaylanmış engellilik vergi indiriminiz (T2201) var mı?',
    },
    ca_partner: {
      title: 'Eşiniz veya fiilen evli sayıldığınız bir partneriniz var mı?',
    },
    ca_partner_income: {
      title: 'Partnerinizin net geliri',
      info: 'Beyannamesinin 23600 numaralı satırı. Yoksa 0 girin.',
    },
    ca_partner_work: {
      title: 'Partnerinizin çalışarak kazandığı gelir',
      info: 'Yalnızca ücret ve kâr. Çalışan yardımı için sayılır.',
    },
    ca_children: {
      title: 'Sizinle yaşayan çocuklar',
    },
    ca_rrsp_limit: {
      title: 'RRSP indirim sınırı',
      info: 'Son vergi bildiriminizde yazar. 0 girerseniz bu yılki ücretinize göre hesaplanır.',
    },
    ca_fhsa_room: {
      title: 'Geçen yıldan kalan FHSA limiti',
      info: 'Bu yılın limitine eklenir. Hesabı bu yıl açtıysanız 0 bırakın.',
    },
    ca_first_home: {
      title: 'İlk evinizi {{year}} yılında mı aldınız?',
      info: 'Ne siz ne de partneriniz bu yıl ve önceki dört yılda kendi evinizde oturmadınız.',
    },
    de_status: {
      title: 'Beyannameyi nasıl veriyorsunuz?',
      info: 'Evli çiftler ve kayıtlı partnerler genellikle ortak beyanda (Zusammenveranlagung) daha az vergi öder.',
      options: {
        single: 'Tek başıma',
        joint: 'Eşimle birlikte',
      },
    },
    de_hebesatz: {
      title: 'Kasabanızın ticaret vergisi oranı (Hebesatz)',
      info: 'Ticaret vergisi faturanızda yazar, örneğin %400. Vergi ödemeyen serbest meslek için 0 bırakın.',
    },
    de_turned_64: {
      title: '64 yaşını hangi yıl doldurdunuz?',
      options: {
        no: 'Henüz değil veya bu yıl',
      },
    },
    de_spouse_turned_64: {
      title: 'Eşiniz 64 yaşını hangi yıl doldurdu?',
      options: {
        no: 'Henüz değil veya bu yıl',
      },
    },
    de_church: {
      title: 'Kilise vergisi ödüyor musunuz?',
      options: {
        none: 'Hayır',
        south: 'Evet, Bavyera veya Baden-Württemberg’de',
        other: 'Evet, başka bir eyalette',
      },
    },
    de_disability: {
      title: 'Engellilik derecesi',
      info: 'Resmî bildiriminizdeki dereceyi girin. Bakıma muhtaçlık veya görme engeli için H, Bl ya da TBl işareti veya 4 ya da 5. derece bakım gerekir.',
      options: {
        none: 'Yok',
        helpless: 'Bakıma muhtaç veya görme engelli',
      },
    },
    de_private_health: {
      title: 'Özel sağlık sigortası',
    },
    de_benefits: {
      title: 'Aldığınız ebeveynlik, işsizlik veya hastalık ödeneği',
      info: 'Elterngeld, Arbeitslosengeld, Kurzarbeitergeld veya Krankengeld. Vergiden muaftır ancak diğer gelirlerinize uygulanan oranı yükseltir.',
    },
    de_family: {
      title: 'Geçimini sağladığınız aile üyeleri',
    },
    de_single_parent: {
      title: 'Çocuklarınızı evde başka bir yetişkin olmadan mı yetiştiriyorsunuz?',
    },
    de_carer: {
      title: 'Evde bir yakınınıza ücretsiz bakıyor musunuz?',
      info: 'Baktığınız kişinin bakım derecesi (Pflegegrad).',
      options: {
        none: 'Hayır',
      },
    },
    fr_status: {
      title: 'Medeni durum',
      info: 'Evli olmayan ve PACS kaydı bulunmayan çiftler ayrı beyanname verir.',
      options: {
        single: 'Bekâr veya boşanmış',
        couple: 'Evli veya PACS kayıtlı',
        widowed: 'Dul',
      },
    },
    fr_trade: {
      title: 'İşletmenizin faaliyet alanı nedir?',
      info: 'Mikro işletmeler, giderleri ne olursa olsun hasılatlarının belirli bir kısmı üzerinden vergilendirilir.',
      options: {
        goods: 'Mal satışı',
        services: 'Hizmet',
        professions: 'Serbest meslek',
        books: 'Gerçek giderler (régime réel)',
      },
    },
    fr_maintenance_received: {
      title: 'Aldığınız nafaka',
      info: 'Diğer gelirleriniz içinde pension alimentaire olarak gelen kısım. Yüzde onluk indirimin alt sınırı yalnızca emekli aylıkları içindir.',
    },
    fr_first_hire: {
      title: 'Evde yardımcıyı kendiniz çalıştırdığınız ilk yıl mı?',
      info: 'Öyleyse 3.000 € daha sayılır.',
    },
    fr_letting: {
      title: 'Kira geliriniz nasıl vergilendiriliyor?',
      info: 'Yıllık kira geliri eşyasız konutta €15.000’e, eşyalı konutta €83.600’e kadarsa gideriniz ne olursa olsun kiranın sabit bir kısmı vergilendirilir.',
      options: {
        bare: 'Eşyasız, micro-foncier',
        furnished: 'Eşyalı, micro-BIC',
        books: 'Eşyasız, gerçek giderler (régime réel)',
        furnishedBooks: 'Eşyalı, gerçek giderler (régime réel)',
      },
    },
    fr_home: {
      title: 'Nerede yaşıyorsunuz?',
      options: {
        mainland: 'Fransa ana karası veya Korsika',
      },
    },
    fr_family: {
      title: 'Hanenizdeki kişiler',
      info: '18 yaş altı çocuklar veya beyannamenize dahil ettiğiniz 25 yaş ve altı öğrenciler.',
    },
    fr_lone_parent: {
      title: 'Evde yalnızca siz ve çocuklarınız mı yaşıyorsunuz?',
      info: '1 Ocak’ta bir partnerle yaşamıyorsanız geçerlidir (T kutusu).',
    },
    fr_low_tax: {
      title: '2025’te emekli aylığı aldınız mı ve o yılın vergisi €61’in altında mıydı?',
      info: 'Öyleyse emekli aylıklarından düşülen %10’un eski, daha yüksek sınırı 2026 için geçerli kalır.',
    },
    fr_raised_alone: {
      title: 'Beş yıl boyunca tek başınıza çocuk yetiştirdiniz mi?',
      info: 'Şu anda da yalnız yaşıyor olmalısınız (L kutusu).',
    },
    fr_plan_ceiling: {
      title: 'Emeklilik planı üst sınırı',
      info: 'Son vergi bildiriminizdeki “Plafond épargne retraite” tutarı. 0 girerseniz bu yılki ücretinize göre hesaplanır.',
    },
    nl_pensioner: {
      title: 'Devlet emeklilik yaşına (AOW) ulaştınız mı?',
      info: 'Bu yıl 67 yaşında. Doğum gününüzü izleyen yıldan itibaren Evet seçin; o yılın kendisinde yaşlılık kredisi de alırsınız, bu burada sayılmaz.',
    },
    nl_hours: {
      title: 'İşinize yılda 1.225 saat ayırıyor musunuz?',
      info: 'Yeni girişimci sayılmak için son beş yılın en az birinde işletme sahibi olmamanız ve daha önce en fazla iki kez indirim talep etmiş olmanız gerekir.',
      options: {
        no: 'Hayır',
        yes: 'Evet',
        starter: 'Evet, yeni girişimciyim',
      },
    },
    nl_home_value: {
      title: 'Kendi evinizin değeri (WOZ)',
      info: 'Belediyenizin yıllık bildiriminde yazar. Kiracıysanız 0 bırakın.',
    },
    nl_annuity_room: {
      title: 'Yıllık gelir sigortası limiti (jaarruimte)',
      info: 'Belastingdienst’in hesaplayıcısından. 0 ise, gelirinizin belirli bir tutarı aşan kısmının %30’udur; iş yerinde emeklilik planı varsa hakkınız daha küçüktür. Önceki yıllardan kalan kullanılmamış hakkınızı da ekleyin (reserveringsruimte).',
    },
    nl_born_1945: {
      title: '1946’dan önce mi doğdunuz?',
    },
    nl_partner_pensioner: {
      title: 'Partneriniz devlet emekli aylığı yaşına (AOW) ulaştı mı?',
    },
    nl_partner: {
      title: 'Vergi açısından partneriniz var mı?',
      info: 'Eşiniz veya sizinle aynı adreste yaşayan ve ortak çocuğunuz, eviniz, vasiyetnameniz ya da emeklilik planınız olan kişi.',
    },
    nl_partner_income: {
      title: 'Partnerinizin yıllık geliri',
    },
    pl_partner_pay: {
      title: 'Partnerinizin yıllık maaşı',
      info: 'Vergi ve primlerden önce.',
    },
    nl_lower_earner: {
      title: 'Partnerinizden daha az mı kazanıyorsunuz?',
      info: 'O zaman çalışan ebeveyn kredisi sizindir. Kazancınız eşitse, ikinizden büyük olana verilir.',
    },
    nl_young_child: {
      title: '12 yaşından küçük bir çocuk sizinle yaşıyor mu?',
      info: 'Çocuk 12 yıl önceki yılın ilk gününden sonra doğmuş ve en az altı ay adresinizde yaşamış olmalı.',
    },
    es_region: {
      title: '31 Aralık’ta yaşadığınız bölge',
      info: 'Verginin yarısı bölgenize aittir. Navarra ve Bask Bölgesi’nin kendi vergileri burada hesaplanmaz.',
    },
    es_filing: {
      title: 'Beyannameyi nasıl veriyorsunuz?',
      info: 'Ortak beyan genellikle birinizin geliri düşükse veya hiç yoksa avantajlıdır.',
      options: {
        single: 'Tek başıma',
        joint: 'Eşimle birlikte',
        parent: 'Tek ebeveyn olarak çocuklarımla birlikte',
      },
    },
    es_letting: {
      title: 'Kira sözleşmesi',
      info: 'Konut olarak kullanılan evden elde edilen kazancın bir kısmı vergilendirilmez. Kira düşürülürse veya konut sıkıntısı yaşanan bir bölgede gençlere kiralanırsa bu pay artabilir.',
      options: {
        before: '26 Mayıs 2023’ten önce imzalandı',
        since: 'O tarihte veya sonrasında imzalandı',
        none: 'Konut olarak kiraya verilmedi',
      },
    },
    es_family: {
      title: 'Sizinle yaşayan aile üyeleri',
      info: 'Geliri en fazla €8.000 olanlar. Çocuklar 25 yaşından küçük olmalı. Engelli çocuklarda yaş sınırı yoktur.',
    },
    es_halves: {
      title: 'Diğer ebeveyn de onlar için indirim talep ediyor mu?',
      info: 'Ayrı beyanname veren ebeveynlerin her biri yarısını alır.',
    },
    es_mother: {
      title: 'Doğumdan bu yana sigortalı bir anne misiniz?',
      info: 'En az 30 gün sosyal güvenlik kapsamında olmanız veya doğum sırasında ödenek almanız gerekir.',
    },
    es_large_family: {
      title: 'Çok çocuklu aile belgesi',
      options: {
        none: 'Yok',
        general: 'Genel',
        special: 'Özel',
      },
    },
    it_region: {
      title: '1 Ocak’ta yaşadığınız bölge',
    },
    it_town_rate: {
      title: 'Belediyenizin ek vergi oranı',
      info: 'Bordronuzda veya maliye bakanlığının sitesinde “Addizionale comunale” olarak geçer. Çoğu belediyede oran %0,8’dir.',
    },
    it_town_free: {
      title: 'Belediyenizin vergiden muaf tuttuğu gelir',
      info: 'Bu tutarın altında belediye vergi almaz. Üzerindeyse gelirinizin tamamı sayılır. Sınır yoksa 0 girin.',
    },
    pension_as_pay: {
      title: 'Ücret yerine emekli aylığı mı alıyorsunuz?',
      info: 'Emekli aylığını maaşınız olarak girin.',
    },
    it_regime: {
      title: 'İş geliriniz nasıl vergilendiriliyor?',
      info: 'Normal: hasılattan giderler düşülerek. Sabit oranlı rejim (regime forfettario) %15 alır; yeni bir işletmenin ilk beş yılında %5.',
      options: {
        ordinary: 'Normal usul, serbest meslek olarak',
        trade: 'Normal usul, dükkân veya başka bir ticaret olarak',
        flat15: 'Sabit oran, %15',
        flat5: 'Sabit oran, %5',
      },
    },
    it_coefficient: {
      title: 'Faaliyetinizin kâr oranı',
      info: 'Sabit oranlı rejimde hasılatınızın vergilendirilen kısmıdır. Serbest mesleklerde %78, ticaret ve gıdada %40, diğer çoğu faaliyette %67’dir.',
    },
    it_letting: {
      title: 'Kira geliriniz nasıl vergilendiriliyor?',
      options: {
        flat: 'Sabit vergi (cedolare secca)',
        agreed: 'Sabit vergi, anlaşmalı kira',
        ordinary: 'Diğer gelirlerinizle birlikte',
      },
    },
    it_tenant: {
      title: 'Asıl konutunuzda kiracı mısınız?',
      info: 'Taşınan çalışanlar son üç yılda 100 km’den uzağa, başka bir bölgeye taşınmış olmalı. Gençler için 20-30 yaş aralığında ve kiranın ilk dört yılında olma koşulu aranır.',
      options: {
        none: 'Hayır',
        free: 'Evet, serbest kira bedeliyle',
        agreed: 'Evet, anlaşmalı kira bedeliyle',
        moved: 'Evet, iş için taşındım',
        young: 'Evet, genç kiracıyım',
      },
    },
    it_tenant_rent: {
      title: 'Bir yılda ödediğiniz kira',
    },
    it_before_2025: {
      title: 'Hangileri 2025’ten önce?',
      info: '75.000 €’nun üzerindeki gelirde bunlar gider sınırının dışında kalır. 2025’ten önce ödenen tadilatta, hangi ev olursa olsun tutarın yarısı geri alınır.',
      options: {
        mortgage: 'Evinizin kredisi',
        insurance: 'Hayat veya kaza sigortanız',
        renovation: 'Tadilat için ödedikleriniz',
      },
    },
    it_spouse: {
      title: 'Eşinizin geliri €2.840,51 veya altında mı?',
    },
    it_family: {
      title: 'Geçimini sağladığınız aile üyeleri',
      info: 'Geliri 4.000 €’ya kadar olan çocuklar 24 yaşına kadar, sonrasında 2.840,51 €’ya kadar. 30 yaş ve üzeri engelli çocuk, 21-29 yaş arasındakilerle birlikte sayılır. Sizinle yaşayan, geliri az olan ebeveynler. Yurt dışındaki akrabalar yalnızca AB veya AEA vatandaşları için sayılır.',
    },
    it_whole: {
      title: 'Çocuk indiriminin tamamını siz mi talep ediyorsunuz?',
      info: 'Ebeveynler indirimi yarı yarıya paylaşır veya geliri daha yüksek olan tamamını alır.',
    },
    pt_place: {
      title: 'Nerede yaşıyorsunuz?',
      options: {
        mainland: 'Portekiz ana karası',
      },
    },
    pt_town_rate: {
      title: 'Belediyenizin vergi payı',
      info: 'Belediyeler en fazla %5 pay alır ve bunun bir kısmını iade edebilir. Oranı Portal das Finanças’ta bulabilirsiniz. Oran %5 ise iade yapılmaz.',
    },
    pt_filing: {
      title: 'Beyannameyi nasıl veriyorsunuz?',
      info: 'Çiftler her yıl iki yöntemden birini seçebilir.',
      options: {
        single: 'Bekâr',
        joint: 'Eşimle birlikte',
        separate: 'Evli, ayrı beyan',
      },
    },
    pt_age: {
      title: '1 Ocak’taki yaşınız',
    },
    pt_jovem: {
      title: 'IRS Jovem',
      info: '35 yaşına kadar ve ebeveynlerinizin beyannamesinde olmayan. Kendi iş geliriniz olan yılları sayın. Portekiz’e taşınanlara yönelik rejimlerle birlikte olmaz.',
      options: {
        none: 'Hayır',
        first: '1. yıl',
        second: '2-4. yıllar',
        fifth: '5-7. yıllar',
        eighth: '8-10. yıllar',
      },
    },
    pt_trade: {
      title: 'İşletmenizin faaliyet alanı nedir?',
      options: {
        professions: 'Listede yer alan bir meslek',
        services: 'Diğer hizmetler',
        sales: 'Satış, gıda veya otelcilik',
      },
    },
    pt_started: {
      title: 'Faaliyetinizin kaçıncı yılı?',
      options: {
        first: '1. yıl',
        second: '2. yıl',
        later: '3. yıl veya sonrası',
      },
    },
    pt_lease: {
      title: 'Neyi kiraya veriyorsunuz?',
      options: {
        moderate: 'Konut, aylık en fazla €2.300',
        usual: 'Konut, diğer kira bedelleri',
        five: 'Konut, en az 5 yıllık sözleşme',
        ten: 'Konut, en az 10 yıllık sözleşme',
        twenty: 'Konut, en az 20 yıllık sözleşme',
        other: 'Konut dışı',
      },
    },
    pt_disability: {
      title: 'Belgelenmiş engellilik',
      options: {
        none: 'Yok veya %60’ın altında',
      },
    },
    pt_spouse_disability: {
      title: 'Eşinizin belgelenmiş engelliliği',
      options: {
        none: 'Yok veya %60’ın altında',
      },
    },
    pt_family: {
      title: 'Hanenizdeki kişiler',
      info: 'En fazla asgari ücret kazanan 25 yaş ve altı çocuklar. Sizinle yaşayan ve asgari emekli aylığı alan anne baba.',
    },
    pt_lone_parent: {
      title: 'Tek ebeveynli bir aile misiniz?',
    },
    id_method: {
      title: 'İş geliriniz nasıl vergilendiriliyor?',
      info: 'Norma ve %0,5 vergi, yıllık satışları en fazla Rp4,8 milyar olanlar içindir. Norma için aynı yıl 31 Mart’a kadar DJP’ye bildirim gerekir. Satışların Rp500 milyonu aşan kısmına uygulanan %0,5 vergi küçük dükkân ve esnaf içindir. Serbest mesleklerde geçerli değildir.',
      options: {
        norma: 'Norma, sabit kâr oranı',
        books: 'Defter usulü, gelirden giderler düşülerek',
        final: 'Küçük işletme vergisi, %0,5',
      },
    },
    id_norma: {
      title: 'Faaliyetinizin Norma oranı',
      info: 'DJP’nin mesleğe ve şehre göre belirlediği kâr oranıdır. Çoğu meslekte %50, tasarım ve öğretmenlikte yaklaşık %30’dur.',
    },
    id_family: {
      title: '1 Ocak’ta bakmakla yükümlü olduğunuz kişiler',
      info: 'Geliri olmayan çocuklar, anne baba veya kayınvalide ve kayınpederden en fazla üç kişi. Kardeşler sayılmaz.',
    },
    ph_job: {
      title: 'İşiniz',
      options: {
        private: 'Özel şirket',
        government: 'Kamu',
        minimum: 'Asgari ücretli',
      },
    },
    ph_regime: {
      title: 'İş geliriniz nasıl vergilendiriliyor?',
      info: 'İlk çeyrekte tüm yıl için seçilir. Satışlar ₱3 milyonu aşarsa %8 oranı sona erer ve normal oranlar uygulanır: bu durumda Kalem kalem giderler seçeneğini seçin. Diğer iki yöntemde KDV kaydınız yoksa ayrıca her çeyrekte %3 oranında yüzde vergisi ödersiniz. Ayda ₱15.000’e kadar kiraya verilen evler bundan muaftır.',
      options: {
        eight: 'Satışların %8’i',
        standard: 'Standart indirim, satışların %40’ı',
        itemised: 'Kalem kalem giderler',
      },
    },
    pl_relief: {
      title: 'Ücretinizin bir kısmı vergiden muaf mı?',
      info: '26 yaşından küçükseniz, Polonya’ya dönüşünüzü izleyen dört yıl içindeyseniz, en az dört çocuğunuz varsa veya emeklilik yaşını geçip aylık almadan çalışıyorsanız ücretinizin 85.528 zł’ye kadar olan kısmı muaftır.',
      options: {
        none: 'Hayır',
        youth: '26 yaşından küçüğüm',
        return: 'Polonya’ya geri döndüm',
        large: 'En az dört çocuğum var',
        senior: 'Emeklilik yaşını geçtim ve çalışıyorum',
      },
    },
    pl_commutes: {
      title: 'Çalıştığınız şehirden başka bir şehirde mi yaşıyorsunuz?',
      info: 'Bunun için işvereninizden ödenek almıyor olmalısınız.',
    },
    pl_several_jobs: {
      title: 'Aynı anda birden fazla işte mi çalışıyorsunuz?',
    },
    pl_regime: {
      title: 'İş geliriniz nasıl vergilendiriliyor?',
      options: {
        scale: 'Tarifeye göre %12 ve %32',
        flat: 'Sabit %19',
        lump: 'Hasılat üzerinden götürü vergi (ryczałt)',
      },
    },
    pl_lump_rate: {
      title: 'Ryczałt oranınız',
      info: 'Çoğu hizmette %8,5, bilişimde %12, ticarette %3, serbest mesleklerde en fazla %17.',
    },
    pl_disabled: {
      title: 'Sizin veya geçimini sağladığınız birinin engellilik belgesi var mı?',
      info: 'Engelli aylığı da geçerlidir. Geliri düşük olan eş, anne, baba veya kardeş için indirim talep edebilirsiniz. Çocuğunuzunki aşağıda sayılır.',
    },
    pl_filing: {
      title: 'Beyannameyi nasıl veriyorsunuz?',
      info: 'İş geliriniz %19 oranında veya ryczałt ile vergilendiriliyorsa iki ortak beyan seçeneğinden de yararlanamazsınız.',
      options: {
        single: 'Tek başıma',
        joint: 'Eşimle birlikte',
        parent: 'Tek ebeveyn olarak',
      },
    },
    pl_married: {
      title: 'Yıl boyunca evli miydiniz?',
      info: 'Bir çocukla, çocuk indirimini ikinizin geliri belirler.',
    },
    pl_children: {
      title: 'İndirim talep ettiğiniz çocuklar',
      info: '18 yaş altı çocuklar veya geliri düşük, 25 yaş altı öğrenciler. Ebeveynler indirimi diledikleri gibi paylaşabilir.',
    },
    se_town_rate: {
      title: 'Belediye vergisi oranı',
      info: 'Önceki yıl 1 Kasım’da yaşadığınız yerdeki belediye ve bölge oranlarının toplamı. Ortalama %32,38’dir.',
    },
    se_church_rate: {
      title: 'Kilise aidatı',
      info: 'İsveç Kilisesi üyeleri için yaklaşık %1. Üye değilseniz 0 bırakın.',
    },
    se_senior: {
      title: '1959 veya öncesinde mi doğdunuz?',
    },
    se_benefits: {
      title: 'Hastalık, ebeveynlik veya işsizlik ödeneği',
      info: 'Försäkringskassan veya a-kassa tarafından yıl içinde size ödenen vergi öncesi tutar.',
    },
    se_work_pension: {
      title: 'İşvereniniz sizin için emeklilik katkısı ödüyor mu?',
      info: 'Kendi emeklilik birikimleriniz yalnızca işvereniniz katkı ödemiyorsa veya bir işletmenin kârından geliyorsa sayılır.',
    },
    se_house_fee: {
      title: 'Evinizin emlak harcı',
      info: 'Önceden doldurulmuş beyannamenizde payınıza düşen tutar. Daire için 0 bırakın.',
    },
    se_place: {
      title: 'Nerede yaşıyorsunuz?',
      info: 'Stockholm’de defin ücreti daha düşüktür. Kuzeydeki ve iç kesimlerdeki bazı belediyelerde bölgesel vergi indirimi vardır: Skatteverket’in listesine bakın.',
      options: {
        elsewhere: 'İsveç’in başka bir yerinde',
        stockholm: 'Stockholm belediyesinde',
        north: 'Vergi indirimi olan bir belediyede',
      },
    },
    no_resident: {
      title: 'Mukim olarak mı vergilendiriliyorsunuz?',
      info: 'Yılın yarısından fazlasında Norveç’te yaşamak genellikle yeterlidir. Yabancı çalışanlara yönelik %25’lik PAYE kapsamındaysanız Hayır’ı seçin. Verilecek beyanname veya talep edilecek indirim yoktur.',
    },
    no_north: {
      title: 'Finnmark veya Nord-Troms’ta mı yaşıyorsunuz?',
      info: '1 Ocak’ta Finnmark, Karlsøy, Kvænangen, Kåfjord, Lyngen, Nordreisa, Skjervøy veya Storfjord’da.',
    },
    no_drawn: {
      title: 'Çalışan indirimi denemesi için kurayla seçildiniz mi?',
      info: '“Arbeidsfradrag for unge” için 1991-2006 arasında doğan bazı kişiler kurayla seçildi. Skatteetaten size bildirir.',
    },
    no_state_pension: {
      title: 'Devletten yaşlılık aylığı alıyor musunuz?',
      info: 'Nav’dan alınan alderspensjon veya kamu çalışanlarına yönelik AFP.',
    },
    no_family: {
      title: 'Sizinle yaşayan çocuklar',
    },
    no_halves: {
      title: 'Çocuk bakımı indirimini paylaşıyor musunuz?',
      info: 'Birlikte yaşayan ebeveynler için tek sınır geçerlidir. Aksini kararlaştırmadıkça indirimi eşit paylaşırlar.',
    },
    dk_town_rate: {
      title: 'Belediye vergisi oranı',
      info: 'Forskudsopgørelse belgenizde yazar. 2026 ortalaması %25,05’tir.',
    },
    dk_church_rate: {
      title: 'Kilise vergisi oranı',
      info: 'Ulusal kilisenin üyeleri için yaklaşık %0,87. Üye değilseniz 0 bırakın.',
    },
    dk_letting: {
      title: 'Neyi kiraya veriyorsunuz?',
      info: 'Dört aydan kısa kiralamalarda sabit bir tutar vergisizdir, kalanın %60’ı vergilendirilir. Oturmadığınız bir taşınmaz iş gibi vergilendirilir; kredi faizi Kredi faizi altına girer.',
      options: {
        platform: 'Evimi bir platform üzerinden',
        private: 'Evimi kendim',
        other: 'Oturmadığım bir taşınmazı',
      },
    },
    dk_work_pension: {
      title: 'İş yerinden ödenen emeklilik katkıları',
      info: 'Bordronuzdaki yıllık çalışan ve işveren paylarının toplamı. Çalışan indirimlerini artırır.',
    },
    dk_near_pension: {
      title: 'Önümüzdeki 15 yıl içinde emeklilik yaşına ulaşacak mısınız?',
    },
    dk_born: {
      title: 'Doğum yılı',
      info: 'Emeklilik yaşına yaklaşanlara verilen ek indirimi belirler.',
      options: {
        other: 'Başka bir yıl',
      },
    },
    dk_pensioner: {
      title: 'Emekli misiniz?',
      info: 'Folkepension, førtidspension, seniorpension veya tidlig pension alıyorsanız geçerlidir. Tek başına iş yeri emekliliği veya özel emeklilik sayılmaz.',
    },
    dk_family: {
      title: 'Çocuklar',
    },
    dk_single_parent: {
      title: 'Tek ebeveynlere verilen ek çocuk yardımını alıyor musunuz?',
      info: 'Yıl boyunca “Ekstra børnetilskud” almış olmalısınız.',
    },
    tr_declared: {
      title: 'Ücret gelirlerinizi yıllık beyanname ile beyan ediyor musunuz?',
      info: 'Birden fazla işverenden ücret aldıysanız birinci işverenden sonraki işverenlerden aldığınız vergiye tabi ücretlerin toplamı 2026’da 400.000 TL’yi (2027’de yaklaşık 511.000 TL’yi) aşarsa beyanname verilir. Tüm ücretlerinizin toplamı 5.300.000 TL’yi (yaklaşık 6.774.000 TL’yi) aşarsa da beyanname verilir.',
    },
    tr_abroad: {
      title: 'Yurt dışı geliriniz veya yüksek tutarda temettünüz var mı?',
      info: 'Öyleyse bunlar için mart ayında yıllık beyanname verirsiniz.',
    },
    tr_trade: {
      title: 'İşinizin türü nedir?',
      info: 'Basit usulde tespit edilen kazancı ve bankanın %15 stopaj yaptığı hesaba gelen içerik veya uygulama gelirini eklemeyin: ikisi de ayrıca vergilendirilmez.',
      options: {
        trader: 'Ticari faaliyet',
        freelance: 'Serbest meslek',
      },
    },
    tr_disability: {
      title: 'Engellilik derecesi',
      info: 'Sizin veya bakmakla yükümlü olduğunuz kişinin onaylı sağlık kurulu raporuna göre çalışma gücü kayıp oranı (%80, %60 veya %40).',
      options: {
        none: 'Yok',
        first: 'Birinci derece',
        second: 'İkinci derece',
        third: 'Üçüncü derece',
      },
    },
    tr_young: {
      title: 'Bu, 29 yaşından önce ve son üç yıl içinde başladığınız ilk işletmeniz mi?',
      info: 'Öyleyse kârının belirli bir kısmı her yıl vergiden muaftır.',
    },
    tr_letting: {
      title: 'Kira gelirinizde hangi gider yöntemini seçiyorsunuz?',
      info: 'Sabit yüzde on beşi seçmek sizi iki yıl bağlar. Kiraya verdiğiniz konutun kredi faizi gider sayılmaz.',
      options: {
        flat: 'Götürü gider (%15)',
        actual: 'Gerçek gider',
      },
    },
    tr_punctual: {
      title: 'Üç yıldır beyannamelerinizi süresinde verip vergilerinizi süresinde ödediniz mi?',
      info: 'Bu durumda ticari kazancınız üzerinden hesaplanan verginin %5’i indirilir.',
    },
    ua_trade: {
      title: 'İş geliriniz nasıl vergilendiriliyor?',
      info: 'Sosyal sigorta primleri (ЄСВ) ayrı ödenir ve burada sayılmaz. 1. ve 2. gruplar için yerel meclisin isteyebileceği en yüksek tutar kullanılır.',
      options: {
        group3: 'Tek vergi, 3. grup (%5 ve %1 kesinti)',
        group3vat: 'Tek vergi, KDV’li 3. grup (%3 ve %1 kesinti)',
        group2: 'Tek vergi, 2. grup (sabit tutar)',
        group1: 'Tek vergi, 1. grup (sabit tutar)',
        general: 'Genel sistem',
        professional: 'Serbest meslek',
      },
    },
    ua_abroad: {
      title: 'Yurt dışından geliriniz var mı?',
      info: 'Öyleyse 30 Nisan’a kadar beyanname vermeniz gerekir.',
    },
    ua_work: {
      title: 'Maaşınızı kim ödüyor?',
      info: 'Hizmet ödeneği (грошове забезпечення) vergi iadesi vermez.',
      options: {
        job: 'Bir işveren',
        military: 'Askerlik hizmeti',
        police: 'Polis veya kurtarma servisi',
      },
    },
    ua_displaced: {
      title: 'Savaş nedeniyle yerinden edilmiş, savaşmış veya engelli kalmış biri misiniz?',
      info: 'O zaman kira sayılır; siz, eşiniz, ebeveynleriniz veya çocuklarınız işgal altındaki bölge dışında bir eve sahip değilse ya da konut ödemesi almıyorsa.',
    },
    ua_family: {
      title: 'Aileniz için hayat sigortası',
    },
    br_senior: {
      title: '65 yaşında veya daha büyük müsünüz ve emekli aylığı alıyor musunuz?',
      info: 'Bu durumda 65 yaşını doldurduğunuz aydan itibaren emekli aylığınızın bir kısmı vergiden muaftır.',
    },
    br_joint: {
      title: 'Eşinizle tek beyanname mi veriyorsunuz?',
      info: 'İki gelir tek tarifeye tabi olduğundan ayrı beyanname vermek genellikle daha avantajlıdır.',
    },
    br_family: {
      title: 'Geçimini sağladığınız kişiler',
      info: '21 yaş ve altı çocuklar, okuyan 24 yaş ve altı çocuklar ve geliri düşük anne baba. Her kişi yalnızca bir beyannamede yer alabilir.',
    },
    mx_letting: {
      title: 'Kira gelirinizde hangi gider yöntemini seçiyorsunuz?',
      options: {
        blind: 'Fişsiz %35 götürü gider',
        actual: 'Faturalı gerçek giderler',
      },
    },
    mx_pupils: {
      title: 'Özel okul öğrencileri',
      info: 'Siz, eşiniz, anne babanız, çocuklarınız veya torunlarınızdan geliri bir yıllık UMA’nın (2026’da 42.794,64 peso) altında olanlar.',
    },
    mx_family: {
      title: 'Giderlerini karşıladığınız aile üyeleri',
    },
    in_regime: {
      title: 'Vergi rejimi',
      info: 'Yeni rejim standart olandır ve neredeyse hiç indirime izin vermez. Eski rejim, zamanında verilen beyannamede seçilir. İşletmeniz varsa seçim sürer ve yalnızca bir kez bırakılabilir.',
      options: {
        best: 'Hangisi daha az vergi çıkarırsa',
        new: 'Yeni rejim',
        old: 'Eski rejim',
      },
    },
    in_age: {
      title: '31 Mart’taki yaşınız',
    },
    in_trade: {
      title: 'İş geliriniz nasıl vergilendiriliyor?',
      info: 'Küçük işletme, defter tutmadan hasılatının sabit bir kısmını kâr sayabilir: serbest meslekler ₹50 lakh’a, diğerleri ₹2 crore’a kadar, nakit en fazla %5 ise ₹75 lakh ve ₹3 crore’a kadar. Bu meslekler hukuk, tıp, mühendislik, mimarlık, muhasebe, teknik danışmanlık, iç mimarlık, bilişim, şirket sekreterliği ve sinemadır. Komisyonculuk ve acentelik için defter gerekir.',
      options: {
        profession: 'Serbest meslek, hasılatın %50’si',
        online: 'Banka yoluyla tahsil edilen satışlar, %6',
        cash: 'Nakit tahsil edilen satışlar, %8',
        books: 'Defter usulü, hasılattan giderler düşülerek',
      },
    },
    in_disability: {
      title: 'Engellilik belgeniz var mı?',
      options: {
        none: 'Hayır',
        some: '%40 ve üzeri',
        severe: '%80 ve üzeri',
      },
    },
    in_dependant: {
      title: 'Engelli birinin geçimini sağlıyor musunuz?',
      options: {
        none: 'Hayır',
        some: '%40 ve üzeri',
        severe: '%80 ve üzeri',
      },
    },
    in_senior_spouse: {
      title: 'Eşiniz 60 yaşında veya daha büyük mü?',
    },
    in_senior_parents: {
      title: 'Anneniz veya babanız 60 yaşında ya da daha büyük mü?',
    },
    in_basic: {
      title: 'Temel ücret ve hayat pahalılığı ödeneği',
      info: 'Bordronuzdaki yıllık tutar. 0 girerseniz maaşınızın yarısı esas alınır.',
    },
    in_hra: {
      title: 'Konut kira ödeneği (HRA)',
      info: 'Yıl boyunca maaşınıza dahil edilen tutar. Ödenek yoksa 0 bırakın. Bu durumda kira başka bir kurala göre sayılır.',
    },
    in_metro: {
      title: 'Sekiz büyük şehirden birinde mi kiracısınız?',
      info: 'Mumbai, Delhi, Kalküta, Chennai, Haydarabad, Pune, Ahmedabad veya Bengaluru.',
    },
    in_government: {
      title: 'Kamuda mı çalışıyorsunuz?',
    },
    cn_trade: {
      title: 'Ne tür iş geliri elde ediyorsunuz?',
      info: 'Hizmet bedelleri (劳务报酬) ücretinizle birlikte vergilendirilir. Şahıs işletmesi (个体工商户) ayrı beyanname verir ve şimdilik verginin yarısını öder; ortaklar ve tek sahipli firmaların sahipleri ise gösterilenin iki katını öder.',
      options: {
        fees: 'Hizmet bedelleri',
        trader: 'Şahıs işletmesi (个体工商户)',
      },
    },
    cn_rent: {
      title: 'Çalıştığınız şehirde mi kiracısınız?',
      info: 'Orada sizin veya eşinizin evi olmamalı ve ikiniz de bu yıl konut kredisi indirimi talep etmemelisiniz. Tutar şehre göre değişir.',
      options: {
        none: 'Hayır',
        big: 'Doğrudan merkeze bağlı şehir, eyalet başkenti veya Shenzhen benzeri şehir',
        middle: 'Kayıtlı nüfusu bir milyonu aşan diğer şehirler',
        small: 'Daha küçük şehir',
      },
    },
    cn_loan: {
      title: 'İlk konut kredinizi mi ödüyorsunuz?',
      info: 'Ömür boyu tek konut için en fazla 240 ay geçerlidir. İkiniz de evlenmeden önce ev aldıysanız yarı yarıya paylaşılır.',
      options: {
        none: 'Hayır',
        full: 'Evet, tamamını ben talep ediyorum',
        half: 'Evet, yarı yarıya talep ediyoruz',
      },
    },
    cn_study: {
      title: 'Eğitim görüyor musunuz?',
      info: 'Yükseköğrenim en fazla 48 ay, sertifika ise verildiği yıl sayılır.',
      options: {
        none: 'Hayır',
        degree: 'Yükseköğrenim',
        certificate: 'Mesleki sertifika',
        both: 'Her ikisi',
      },
    },
    cn_let: {
      title: 'Neyi kiraya veriyorsunuz?',
      options: {
        home: 'Konut',
        shop: 'Dükkân, ofis veya park yeri',
      },
    },
    cn_months: {
      title: '{{year}} yılında sayılmayan aylar',
      info: 'Her tutar aya göre işler: kira sözleşmenin başlangıcından, kredi ilk taksitten, çocuk doğumdan, anne veya baba 60 yaşını doldurduğu aydan itibaren. Tüm yıl için 0 bırakın.',
    },
    cn_children: {
      title: 'Doğumdan tam zamanlı eğitimin sonuna kadar çocuklar',
      info: 'Doktora dahildir. Bir ebeveyn tamamını veya her biri yarısını talep eder.',
    },
    cn_elders: {
      title: 'Anneniz veya babanız 60 yaşında ya da daha büyük mü?',
    },
    cn_siblings_question: {
      title: 'Geçimlerine başka kim katkıda bulunuyor?',
      info: 'Burada eşit paylaşılır. Kişi başına ayda en fazla ¥1.500 olmak üzere farklı paylar belirleyebilirsiniz.',
    },
    nz_supported: {
      title:
        'Siz sosyal yardım veya NZ Super aldınız mı ya da ikinizden biri Working for Families aldı mı?',
      info: 'Gazi aylığı da NZ Super gibi sayılır. Bu durumda bağımsız çalışan vergi indirimi uygulanmaz. Working for Families tutarı burada hesaplanmaz.',
    },
    nz_childcare: {
      title: '5 yaşında veya daha küçük bir çocuk için bakım ücreti ödüyor musunuz?',
      info: 'Ruhsatlı bir okul öncesi eğitim merkezinde veya kōhanga reo’da.',
    },
    nz_partner_income: {
      title: 'Partnerinizin yıllık geliri',
      info: 'FamilyBoost hane gelirini esas alır. Gelir yoksa 0 girin.',
    },
    jp_single_parent: {
      title: 'Bir çocuğun geçimini tek başınıza mı sağlıyorsunuz?',
      info: 'Çocuğun yaşı ne olursa olsun geliri en fazla ¥620.000 olmalı ve çift olarak birlikte yaşadığınız bir partneriniz olmamalı.',
    },
    au_pension: {
      title: 'Age Pension alıyor musunuz?',
      info: 'Aylık almanıza yalnızca geliriniz veya mal varlığınız engelse koşulları karşılıyor sayılırsınız. Bu durum yaşlılara yönelik vergi indirimini ve sağlık sigortası iadesini belirler.',
      options: {
        paid: 'Evet, alıyorum',
        qualify: 'Hayır, ama koşulları karşılıyorum',
        no: 'Hayır, koşulları da karşılamıyorum',
      },
    },
    au_partner_senior: {
      title: 'Partneriniz de Age Pension koşullarını karşılıyor mu?',
      info: 'Bu durumda yaşlılara yönelik vergi indiriminin partnerinizin kullanmadığı kısmı size geçer.',
    },
    es_loyal_giver: {
      title: 'Son iki yılın her birinde aynı kuruluşlara aynı tutarda bağış yaptınız mı?',
      info: 'Öyleyse 250 €’yu aşan bağışın %40 yerine %45’i verginizden düşülür.',
    },
    es_disability: {
      title: 'Engellilik belgeniz var mı?',
      options: {
        none: 'Hayır',
        some: '%33-%64',
        help: '%33-%64, yardıma ihtiyacım var',
        severe: '%65 ve üzeri',
      },
    },
    es_spouse_age: {
      title: 'Eşinizin 31 Aralık’taki yaşı',
    },
    es_spouse_disability: {
      title: 'Eşinizin engellilik belgesi var mı?',
      options: {
        none: 'Hayır',
        some: '%33-%64',
        help: '%33-%64, yardıma ihtiyacı var',
        severe: '%65 ve üzeri',
      },
    },
    es_disabled_family: {
      title: 'Aralarında engelli biri var mı?',
    },
    no_drawing: {
      title: 'Aylığın ne kadarını alıyorsunuz?',
      info: 'Nav’daki uttaksgrad oranınız.',
    },
    us_spouse_age: {
      title: 'Eşinizin 31 Aralık’taki yaşı',
    },
    id_marital: {
      title: '1 Ocak’taki medeni durumunuz',
      info: 'Tek işverenden ücret alan evli kadının vergisi ayrı ve nihaidir. İşletmesi veya birden fazla işvereni varsa geliri eşinin gelirine eklenir. Mal ayrılığı (PH) nedeniyle veya kadının tercihiyle (MT) ikiniz de ayrı beyanname verirseniz, iki gelir üzerinden tek vergi hesaplanır ve gelirlerinize göre paylaştırılır.',
      options: {
        single: 'Bekâr',
        apart: 'Evli, eşimin geliri eklenmiyor',
        wife: 'Evli kadın, yalnızca kendi ücretim',
        added: 'Evli, iki gelir tek beyannamede',
        split: 'Evli, ikimiz de ayrı beyanname veriyoruz',
      },
    },
    id_spouse_net: {
      title: 'Eşinizin yıllık net geliri',
      info: 'İş gideri ve emeklilik katkıları düşüldükten sonra, kendi beyannamesindeki gibi.',
    },
    id_spouse_pay: {
      title: 'Diğer gelir ücretli bir işten mi?',
      info: 'İşletme geliri için Hayır’ı seçip kârı girin.',
    },
    id_borne: {
      title: 'Ücretinizin vergisini devlet mi ödüyor?',
      info: '2026’da PPh 21 DTP tekstil, giyim, ayakkabı, deri, mobilya ve turizm sektörlerinde aylık ücreti en fazla Rp10 milyon olanlara uygulanır.',
    },
    se_born_1959: {
      title: '1959’da mı doğdunuz?',
      info: 'Bu durumda işletmeniz 2026’da primleri tam öder. Yıl boyunca devlet emekli aylığınızın tamamını aldıysanız Hayır’ı seçin.',
    },
    tr_high_income: {
      title: 'Toplam geliriniz mesken kira geliri istisnasından yararlanma sınırını aşıyor mu?',
      info: 'Gayrisafi gelir sınırı 2026’da 1.500.000 TL, 2027’de yaklaşık 1.917.000 TL’dir. Ücretler, faizler ve emekli aylıkları da hesaba katılır.',
    },
    vn_trade: {
      title: 'İşletmenizin faaliyet alanı nedir?',
      options: {
        services: 'Hizmet',
        goods: 'Mal satışı',
        production: 'Üretim veya taşımacılık',
        digital: 'Dijital içerik, eşya kiralama, aracılık komisyonu',
        other: 'Başka bir alan',
      },
    },
    ca_oas: {
      title: 'Aldığınız yaşlılık aylığı',
      info: 'T4A(OAS) belgenizin 18. kutusu. Diğer gelire de girin. 2026’da 95.323 $’ı, 2027’de 97.801 $’ı aşan net gelir, bir kısmını geri ödetir.',
    },
    ie_spouse_65: {
      title: 'Eşiniz 65 yaşında veya daha büyük mü?',
    },
    ie_bereaved: {
      title: 'Eşinizi ne zaman kaybettiniz?',
      info: 'Çocuğunuz varsa sonraki beş yıl için ek vergi indirimi alırsınız.',
      options: {
        longer: 'Beş yıldan uzun süre önce',
        same: '{{year}} yılında',
        one: 'Bir önceki yıl',
        two: 'İki yıl önce',
        three: 'Üç yıl önce',
        four: 'Dört yıl önce',
        five: 'Beş yıl önce',
      },
    },
    it_bonus_paid: {
      title: 'İşvereniniz düşük ücretlilere yönelik ek ödemeleri maaşınıza ekledi mi?',
      info: 'Bordronuzda “Trattamento integrativo” ve “somma aggiuntiva” olarak geçer. İşvereni vergi kesintisi yapmayan ev hizmetleri çalışanları bu ödemeleri beyanname yoluyla alır.',
    },
    ie_welfare: {
      title: 'Devlet emekli aylığı veya vergilendirilen diğer yardımlar',
      info: 'Yıl için. Vergilendirilir, ancak USC ve PRSI’dan muaftır.',
    },
    ie_part_time: {
      title: 'Bu kursların hepsi yarı zamanlı mı?',
    },
  },
  options: {
    single: 'Bekâr',
    married: 'Evli',
    divorced: 'Boşanmış',
    widowed: 'Dul',
    salary: 'Maaş',
    business: 'İş veya serbest çalışma',
    rental: 'Kira',
    investment: 'Temettü ve faiz',
  },
  counts: {
    child_under: '{{age}} yaş altı',
    child_between: '{{from}}-{{to}} yaş',
    child_disabled: 'Engelli',
    hk_children_older: 'Daha büyük çocuklar',
    hk_children_young: 'Bu vergi yılında veya önceki yıl doğanlar',
    hk_parents60_home: 'Sizinle yaşayan 60 yaş ve üzeri anne baba',
    hk_parents60: 'Başka yerde yaşayan 60 yaş ve üzeri anne baba',
    hk_parents55_home: 'Sizinle yaşayan 55-59 yaşındaki anne baba',
    hk_parents55: 'Başka yerde yaşayan 55-59 yaşındaki anne baba',
    hk_siblings: 'Bekâr kardeşler',
    hk_care_homes: 'Bakımevi ücretini ödediğiniz anne baba',
    hk_disabled_dependants: 'Bunlardan engelli olanlar',
    hk_insured: 'Sigortalı kişiler',
    dependants: 'Bakmakla yükümlü olduğunuz kişiler',
    kr_children_older: '2016 veya öncesinde doğanlar',
    kr_children_younger: '2017 veya sonrasında doğanlar',
    kr_newborns: 'Bu vergi yılında doğan veya evlat edinilenler',
    kr_parents: '60 yaş ve üzeri anne baba veya kardeşler',
    kr_seniors: 'Siz dahil 70 yaş ve üzeri olanlar',
    kr_disabled: 'Siz dahil engeli veya ciddi hastalığı olanlar',
    kr_university: 'Geliri ne olursa olsun üniversitede okuyan aile üyeleri',
    th_children_first: 'Çocuklar',
    th_children_later: '2018 veya sonrasında doğan ikinci ve sonraki çocuklar',
    th_parents: 'Anne baba',
    th_disabled_people: 'Bakımını üstlendiğiniz engelli kişiler',
    jp_elders: '70 yaş ve üzeri',
    jp_elders_home: 'Sizinle yaşayan 70 yaş ve üzeri anne baba',
    jp_disabled: 'Engelli',
    jp_severe: 'Ağır engelli',
    jp_severe_home: 'Sizinle yaşayan ağır engelli akraba',
    tw_preschool: '6 yaş ve altındaki çocuklarınız',
    tw_minors: '7-17 yaşındaki çocuklarınız',
    tw_students: 'Üniversitede okuyan çocuklar',
    tw_others: 'Anne baba ve bakmakla yükümlü olduğunuz diğer kişiler',
    tw_over70: 'Anne baba, büyükanne ve büyükbabalardan 70 yaş ve üzeri olanlar',
    tw_disabled: 'Siz dahil engelli kartı olanlar',
    tw_in_care: 'Siz dahil uzun süreli bakıma ihtiyaç duyanlar',
    gb_children: 'Çocuklar',
    ie_courses: 'Ücretini ödediğiniz yükseköğrenim programları',
    ie_incapacitated: 'Sürekli iş göremez durumdaki çocuklar',
    ie_relatives: 'Geçimini sağladığınız akrabalar',
    ie_insured_children: 'İşvereninizin ödediği sağlık poliçesindeki çocuklar',
    ie_blind: 'Siz veya eşinizden görme engelli olanlar',
    us_in_care: 'Gündüz bakımındaki 13 yaş altı veya engelli çocuklar',
    us_dependents: 'Bakmakla yükümlü olduğunuz diğer kişiler',
    us_students: 'Üniversitenin ilk dört yılındaki öğrenciler',
    us_blind: 'Siz veya eşinizden görme engelli olanlar',
    au_children: 'Bakmakla yükümlü olduğunuz çocuklar',
    au_uncovered: 'Özel hastane teminatı olmayan aylar',
    ca_disabled_children: 'Bunlardan engellilik vergi indirimi alanlar',
    de_children: 'Çocuk yardımı aldığınız çocuklar',
    de_under_14: 'Bunlardan 14 yaş altı olanlar',
    de_students: 'Evden uzakta eğitim gören yetişkin çocuklar',
    de_relatives: 'Maddi destek verdiğiniz ihtiyaç sahibi akrabalar',
    fr_children: 'Sizinle yaşayan çocuklar',
    fr_shared: 'Ortak velayet altındaki çocuklar',
    fr_under_6: 'Bunlardan 1 Ocak’ta 6 yaşından küçük olanlar',
    fr_disabled: 'Siz dahil evde engelli kartı olanlar',
    fr_elders: 'Siz veya eşinizden 65 yaş üstü ya da engelli olanlar',
    fr_adults: 'Geçimini sağladığınız, beyannamenizde yer almayan yetişkin çocuklar',
    es_children: 'Çocuklar',
    es_under_3: 'Bunlardan 3 yaş altı olanlar',
    es_parents_65: '65-74 yaşındaki anne baba',
    es_parents_75: '75 yaş ve üzeri anne baba',
    es_disabled_children: 'Çocuklar, %33-%64',
    es_severe_children: 'Çocuklar, %65 ve üzeri',
    es_disabled_parents: 'Anne baba, %33-%64',
    es_severe_parents: 'Anne baba, %65 ve üzeri',
    it_parents: 'Sizinle yaşayan anne baba, büyükanne veya büyükbaba',
    pt_shared: 'Bunların, zamanının yarısını diğer ebeveynle geçiren çocukları',
    pt_parents: 'Sizinle yaşayan anne baba, büyükanne veya büyükbaba',
    pt_disabled_family: 'Bunlardan engellilik oranı en az %60 olanlar',
    pl_children: 'Çocuklar',
    no_special: 'Özel bakım gereken 12 yaş ve üzeri çocuklar',
    dk_supported: 'Başka yerde yaşayan, nafaka ödediğiniz çocuklar',
    ua_insured:
      'Hayat sigortasını veya emekli aylığını sizin ödediğiniz eşiniz, ebeveynleriniz veya çocuklarınız',
    br_pupils:
      'Siz ve okul ücretini ödediğiniz bakmakla yükümlü olduklarınız, mahkeme kararıyla olanlar dahil',
    mx_kindergarten: 'Preescolar',
    mx_primary: 'Primaria',
    mx_secondary: 'Secundaria',
    mx_technical: 'Profesional técnico',
    mx_high: 'Bachillerato',
    mx_relatives: 'Geliri düşük eş, ebeveyn, büyükanne ve büyükbaba, çocuk veya torunlar',
    cn_whole: 'Tamamını ben talep ediyorum',
    cn_shared: 'Yarı yarıya paylaşıyoruz',
    cn_siblings: 'Kardeşler',
    cn_months_home: 'Kira veya kredi olmadan',
    cn_months_study: 'Diploma programı olmadan',
    cn_months_child: 'Çocuk doğmadan önce',
    cn_months_elder: 'Anne veya babanız 60 yaşını doldurmadan önce',
    ca_infirm: 'Hastalık veya engel nedeniyle size bağımlı, düşük gelirli yetişkin akrabalar',
  },
  groups: {
    kr_retirement: {
      title: 'Emeklilik birikimleri ve IRP',
      allowed: 'Emeklilik birikim hesabına veya IRP’ye kendi yaptığınız ödemeler',
      not_allowed: 'İşvereninizin payı\nEşinize ait hesap',
    },
    th_retirement: {
      title: 'Emeklilik birikimleri',
      allowed:
        'Provident fund, GPF, RMF ve National Savings Fund\nYıllık gelir sigortası için bunlardan kalan limit kullanılır',
      not_allowed: 'İşvereninizin katkıları\nAyrı sınırı olan Thai ESG',
    },
    th_life: {
      title: 'Hayat ve sağlık sigortası',
      allowed: 'Hayat sigortanız ve aynı sınıra tabi sağlık sigortanız',
      not_allowed: 'Çocuklar için poliçeler\nSağlık faturaları',
    },
    mx_general: {
      title: 'Genel sınır',
      allowed:
        'Sağlık giderleri, gözlük, sağlık sigortası, konut kredisi faizi, okul servisi, cenaze giderleri ve bağışlar aynı sınıra tabidir',
      not_allowed:
        'Kendi sınırları olan öğrenim ücretleri, emeklilik birikimleri ve engellilik giderleri',
    },
    tr_schooling: {
      title: 'Eğitim ve sağlık harcamaları',
      allowed: 'Eğitim ve sağlık harcamaları toplamı beyan edilen gelirin %10’unu aşamaz',
      not_allowed: 'Ayrı bir sınıra tabi olan şahıs sigortası primleri',
    },
  },
  lines: {
    hk_basic: {
      title: 'Temel indirim',
      allowed: 'Hong Kong’da ücret geliri üzerinden vergi ödeyen herkes',
    },
    hk_married: {
      title: 'Evlilik indirimi',
      allowed: 'Maaş almayan eş\nBirlikte vergilendirilen çiftler',
    },
    hk_child: {
      title: 'Çocuk indirimi',
      allowed:
        '18 yaş altı bekâr çocuklar\nTam zamanlı eğitimde 24 yaşına kadar\nİlk iki vergi yılında iki kat indirim',
    },
    hk_single_parent: {
      title: 'Tek ebeveyn indirimi',
      allowed:
        'İndirim talep ettiğiniz çocuğun bakımını tek başınıza veya ağırlıklı olarak üstlenmeniz',
    },
    hk_parent: {
      title: 'Anne baba, büyükanne ve büyükbaba',
      allowed: 'Hong Kong’da yaşayan 55 yaş ve üzeri kişiler\nSizinle yaşıyorlarsa iki kat indirim',
    },
    hk_sibling: {
      title: 'Kardeşler',
      allowed:
        'Çocuklar için yaş koşullarını karşılayan, bakımını ağırlıklı olarak sizin üstlendiğiniz bekâr kardeşler',
    },
    hk_disabled: {
      title: 'Kişisel engellilik indirimi',
      allowed: 'Disability Allowance almaya hak kazanan herkes',
    },
    hk_disabled_dependant: {
      title: 'Bakmakla yükümlü olunan engelliler',
      allowed: 'İndirim talep ettiğiniz ve Disability Allowance almaya hak kazanan aile üyeleri',
    },
    hk_education: {
      title: 'Kendi eğitiminiz',
      allowed:
        'Tanınmış bir kurumda işle ilgili kurs ücretleri\nMesleki yeterlilik sınavı ücretleri',
      not_allowed:
        'Hobi kursları ve özel dersler\nİşvereninizin veya bir fonun geri ödediği ücretler',
    },
    hk_rent: {
      title: 'Kira',
      allowed:
        'Asıl konutunuz için damga vergisi ödenmiş sözleşme kapsamındaki kira\nKiraya dahil aidatlar',
      not_allowed: 'Kamu konutları\nEv sahibinin aileden biri veya kendi şirketiniz olması',
    },
    hk_home_loan: {
      title: 'Konut kredisi faizi',
      allowed: 'Oturduğunuz evin kredi faizinden payınıza düşen tutar\nToplam 20 vergi yılı için',
      not_allowed: 'Kredinin anapara ödemeleri\nTaşınmadan önceki döneme ait faiz',
    },
    hk_mpf: {
      title: 'MPF katkıları',
      allowed: 'Zorunlu %5 çalışan payınız\nAynı tutara kadar ORSO katkıları',
      not_allowed: 'İşvereninizin %5’lik payı\nOlağan gönüllü katkılar',
    },
    hk_vhis: {
      title: 'İsteğe bağlı sağlık sigortası (VHIS)',
      allowed:
        'Onaylı VHIS planı primleri\nEşiniz, çocuklarınız, anne babanız veya kardeşleriniz için planlar',
      not_allowed: 'Onaylı VHIS planı dışındaki sağlık teminatı\nPoliçenin hayat sigortası kısmı',
    },
    hk_annuity: {
      title: 'Yıllık gelir ve gönüllü MPF katkısı',
      allowed: 'Kendi TVC hesabınıza ödemeler\nOnaylı ertelenmiş yıllık gelir sigortası primleri',
      not_allowed: 'Olağan gönüllü MPF katkıları\nOnaysız yıllık gelir sigortaları',
    },
    hk_care_home: {
      title: 'Anne baba için bakımevi',
      allowed: 'Hong Kong’da ruhsatlı bir bakımevinde konaklama, yemek ve hemşirelik hizmetleri',
      not_allowed:
        'Bakımevi üzerinden faturalanan sağlık giderleri\nAyrıca anne baba indirimi talep ettiğiniz ebeveyn',
    },
    hk_fertility: {
      title: 'Kısırlık tedavisi',
      allowed:
        'Hong Kong’da ruhsatlı bir merkezde tüp bebek tedavisi ve ilgili tetkik ve ilaçlar, merkezin imzalı belgesiyle',
      not_allowed: 'Hong Kong dışında tedavi\nTıbbi gerekçe olmadan yumurta dondurma',
    },
    hk_work_costs: {
      title: 'İş giderleriniz',
      allowed:
        'İşinizin gerektirdiği tek bir meslek kuruluşunun aidatı\nGiymek zorunda olduğunuz üniformanın yıkama gideri',
      not_allowed: 'İşe gidiş geliş\nİşvereninizin geri ödediği her türlü gider',
    },
    hk_let_interest: {
      title: 'Kiraya verilen evin kredi faizi',
      allowed: 'Kiraya verdiğiniz evi almak için kullandığınız kredinin faizi',
      not_allowed: 'Evin boş kaldığı veya sizin oturduğunuz aylar\nKredinin anapara ödemeleri',
    },
    hk_rental_expense: {
      title: 'Emlak vergisi ve kira kaybı',
      allowed: 'Ev sahibi olarak ödediğiniz emlak vergisi\nArtık tahsil edemeyeceğiniz kira',
      not_allowed: 'Onarım ve yönetim giderleri. Bunlar için kiranın beşte biri düşülür',
    },
    hk_donations: {
      title: 'Bağışlar',
      allowed:
        'IRD listesindeki hayır kurumlarına veya hayır amacıyla devlete yapılan nakit bağışlar',
      not_allowed:
        'Çekiliş, gösteri ve kermes biletleri\nYıllık toplamı HK$100’ün altında kalan bağışlar',
    },
    vn_self: {
      title: 'Kişisel indirim',
      allowed: 'Ücret alan tüm mukimler için yılın tamamı',
    },
    vn_dependants: {
      title: 'Bakmakla yükümlü olunan kişiler',
      allowed: 'Bakmakla yükümlü olduğunuz kayıtlı her kişi için yılın tamamı',
    },
    vn_insurance: {
      title: 'Zorunlu sigorta',
      allowed: 'Ücretinizden kesilen sosyal sigorta, sağlık ve işsizlik sigortası primleri',
      not_allowed: 'İşvereninizin payı',
    },
    vn_medical: {
      title: 'Sağlık giderleri',
      allowed:
        'Sizin veya bakmakla yükümlü olduğunuz birinin Vietnam’daki, sağlık sigortası listesinde olan tedavisi\nFatura ve hastanenin gider dökümü',
      not_allowed:
        'Bu listenin dışındaki veya yurt dışındaki tedavi\nSigortanın veya işvereninizin ödediği tutar\nVergi hesabını işvereninizin kapattığı beyanname',
    },
    vn_tuition: {
      title: 'Öğrenim ücretleri',
      allowed:
        'Okul öncesinden üniversiteye kadar öğrenim ücretleri veya meslek kursu ücretleri\nKendiniz veya bakmakla yükümlü olduğunuz biri için faturalı ödemeler',
      not_allowed:
        'Yurt dışındaki okullar ve öğrenim ücreti dışındaki giderler\nVergi hesabını işvereninizin kapattığı beyanname',
    },
    vn_pension_life: {
      title: 'Emeklilik ve hayat sigortası',
      allowed:
        'Gönüllü emeklilik poliçeleri ve hayat sigortası primleri\nİşvereninizin sizin için yaptığı ödemeler de sınıra dahildir',
      not_allowed: 'Sağlık teminatı ve tasarruf ürünleri',
    },
    vn_voluntary_insurance: {
      title: 'İsteğe bağlı kamu sigortası',
      allowed:
        'Kendinizin yaptırdığı isteğe bağlı sosyal sigorta veya sağlık sigortası\nMesleğinizin gerektirdiği sorumluluk sigortası',
      not_allowed: 'Özel sağlık sigortası\nDevletin ödediği kısım',
    },
    vn_charity: {
      title: 'Bağışlar',
      allowed:
        'Devletçe tanınan yardım ve eğitim fonları\nÇocuklar, engelliler veya yaşlılar için bakımevleri',
      not_allowed: 'Doğrudan bir kişiye verilen para',
    },
    vn_hardship: {
      title: 'Afet ve ciddi hastalık',
      allowed:
        'Yangın, sel veya kaza sonrası onarım\nVergi dairesinin onayıyla listedeki ciddi bir hastalığın tedavisi',
      not_allowed: 'Sağlık gideri olarak da beyan edilen giderler\nSigortanın karşıladığı tutar',
    },
    kr_employment: {
      title: 'Ücret geliri indirimi',
      allowed: 'Ücret tarifesine göre tüm ücretliler',
    },
    kr_people: {
      title: 'Siz ve aileniz',
      allowed:
        'Siz ve geliri düşük eşiniz, anne babanız ve çocuklarınız\n70 yaş ve üzerindekiler, engelliler veya tek ebeveynler için daha yüksek indirim',
    },
    kr_family_credit: {
      title: 'Çocuklar ve evlilik',
      allowed:
        '2016 veya öncesinde doğan çocuklar\nKanunun indirim tanıdığı durumlarda yıl içindeki doğum, evlat edinme veya evlilik',
    },
    kr_pension: {
      title: 'Ulusal emeklilik sigortası',
      allowed: 'Ücret belgenizdeki çalışan payınız',
      not_allowed: 'İşvereninizin payı',
    },
    kr_social: {
      title: 'Sağlık ve istihdam sigortası',
      allowed: 'Sağlık, uzun süreli bakım ve istihdam sigortasındaki çalışan payınız',
      not_allowed: 'İşvereninizin payı',
    },
    kr_credit_card: {
      title: 'Kredi kartı',
      allowed:
        'Günlük harcamaların ücretinizin dörtte birini aşan kısmı\nGelirleri düşükse eşinizin, anne babanızın ve çocuklarınızın kartları\n2027’den itibaren otobüs ve tren ücretleri de',
      not_allowed:
        'Elektrik, su gibi faturalar, vergiler ve yeni otomobiller\nOkul ücretleri, yurt dışı harcamaları veya kardeşinizin kartı',
    },
    kr_debit_card: {
      title: 'Banka kartı ve nakit fişleri',
      allowed:
        'Banka kartı harcamaları ve nakit ödeme fişi (현금영수증) olan harcamalar\n2027’den itibaren otobüs ve tren ücretleri de',
      not_allowed:
        'Elektrik, su gibi faturalar, vergiler ve yeni otomobiller\nKira veya sigorta olarak zaten saydığınız tutarlar',
    },
    kr_culture: {
      title: 'Kültür ve spor',
      allowed: 'Kitaplar, filmler, gösteriler ve müzeler\nSpor salonu ve havuz girişleri',
      not_allowed:
        'Dersler ve kişisel antrenör ücretleri\nYukarıda sayılan kart harcamalarına dahil kitaplar\n2026’da ücreti ₩70 milyonu aşanlar için yüksek oran',
    },
    kr_market: {
      title: 'Geleneksel pazarlar',
      allowed: 'Kayıtlı geleneksel pazarlardaki alışverişler',
      not_allowed: 'Süpermarketler ve çevrim içi mağazalar',
    },
    kr_transport: {
      title: 'Toplu taşıma',
      allowed: 'Otobüs, metro ve tren',
      not_allowed: 'Taksi ve uçak',
    },
    kr_housing_savings: {
      title: 'Konut başvurusu birikimleri',
      allowed: '주택청약종합저축 hesabına yatırılan tutarlar',
      not_allowed: 'Erken kapatılan hesap\nEv sahibi olan haneler veya ₩70 milyonu aşan ücret',
    },
    kr_jeonse: {
      title: 'Jeonse kredisi',
      allowed: 'Depozito kredinizin anapara ve faiz ödemeleri',
      not_allowed: 'Taşındıktan üç aydan fazla süre sonra alınan kredi',
    },
    kr_mortgage: {
      title: 'Konut kredisi faizi',
      allowed: 'Tek konutunuz için kendi adınıza aldığınız kredinin faizi',
      not_allowed:
        'Kredinin anapara ödemeleri\nİkinci konut veya fiyat sınırını aşan konut\n2027’den itibaren, oturmadığınız bir ev için alınan yeni kredi',
    },
    kr_rent: {
      title: 'Aylık kira',
      allowed:
        'Kayıtlı olduğunuz daire, officetel veya goshiwon kirası\nKanıt olarak havaleler ve kira sözleşmesi\n2027’den itibaren genç çalışanlar %17 alır, burada hesaba katılmaz',
      not_allowed:
        'Depozito\n₩80 milyonu aşan ücret veya ₩70 milyonu aşan toplam gelir\n85 m²’den büyük ve resmî değeri ₩400 milyonu aşan ev\nKart harcaması olarak sayılan kira',
    },
    kr_umbrella: {
      title: 'Yellow Umbrella',
      allowed: 'Kendi hesabına çalışanların 노란우산 ödemeleri',
      not_allowed: 'Başkası için yapılan ödemeler',
    },
    kr_growth_fund: {
      title: 'Ulusal büyüme fonu',
      allowed: 'Mayıs 2026’dan itibaren 국민성장펀드 hesabına yapılan ödemeler',
      not_allowed:
        'Üç yıl içinde çekilen para\nSon üç yılın birinde ₩20 milyondan fazla faiz ve temettü alan herkes',
    },
    kr_medical_self: {
      title: 'Sağlık (siz, 65+, küçük çocuklar)',
      allowed:
        'Sizin, 65 yaşında veya daha büyük birinin, 1 Ocak’ta 6 yaşından küçük çocukların ya da engelli bir yakınınızın hastane ve ilaç giderleri\nGözlük ve doğum sonrası bakım merkezi, kendi sınırlarına kadar',
      not_allowed: 'Sigortanın geri ödediği tutar\nEstetik ameliyat ve takviye ürünleri',
    },
    kr_medical_family: {
      title: 'Sağlık (diğer aile üyeleri)',
      allowed:
        'Eşiniz, çocuklarınız ve geçimini sağladığınız diğer kişiler için hastane ve ilaç giderleri',
      not_allowed: 'Sigortanın geri ödediği tutar\nEstetik ameliyat ve takviye ürünleri',
    },
    kr_fertility: {
      title: 'Kısırlık tedavisi',
      allowed: 'Kısırlık tedavisi ve reçeteli ilaçlar',
      not_allowed: 'Kamu programının ödediği giderler',
    },
    kr_education_self: {
      title: 'Kendi eğitiminiz',
      allowed:
        'Üniversite, lisansüstü eğitim ve tanınan mesleki eğitimler\nKendi öğrenim kredinizin geri ödemeleri',
      not_allowed: 'Dil ve hobi kursları\nİşvereninizin ödediği tutar',
    },
    kr_education_school: {
      title: 'Okul ve okul öncesi',
      allowed:
        'Her çocuk için belirli bir sınıra kadar okul ücreti, yemek ve üniforma\nKüçük çocuklar için okul öncesi eğitim, sanat veya spor dersleri',
      not_allowed: 'Okul öğrencileri için özel dershaneler',
    },
    kr_education_university: {
      title: 'Ailenin üniversite ücretleri',
      allowed: 'Geliri ne olursa olsun çocuğun, eşin veya kardeşin öğrenim ücreti',
      not_allowed:
        'Aile üyelerinin lisansüstü eğitimi\nBursla veya öğrencinin kendi kredisiyle karşılanan tutar',
    },
    kr_insurance: {
      title: 'Sigorta',
      allowed: 'Kendiniz veya bakmakla yükümlü olduğunuz biri için hayat, kaza ve araç sigortası',
      not_allowed: 'Birikimli poliçeler\nBakmakla yükümlü olmadığınız kişiler için poliçeler',
    },
    kr_pension_savings: {
      title: 'Emeklilik birikimleri',
      allowed: '연금저축 hesabına yaptığınız ödemeler',
      not_allowed: 'Eşinize ait hesap',
    },
    kr_irp: {
      title: 'Emeklilik hesabı (IRP)',
      allowed:
        'IRP veya DC planına kendi ödemeleriniz\n2027’den itibaren genç çalışanlar %15 alır, burada hesaba katılmaz',
      not_allowed: 'İşvereninizin payı',
    },
    kr_donations: {
      title: 'Bağışlar',
      allowed: 'Kayıtlı hayır kurumlarına bağışlar ve sendika aidatları',
      not_allowed: 'Soy dernekleri ve mezun buluşmaları',
    },
    kr_hometown: {
      title: 'Memleket bağışı',
      allowed:
        'Yaşadığınız yer dışındaki bir belediyeye kendi yaptığınız bağış\n2027’den itibaren bazı bölgelere yapılan bağışlar daha çok kazandırır, burada hesaba katılmaz',
      not_allowed: 'Başkası adına yapılan bağış',
    },
    kr_political: {
      title: 'Siyasi bağış',
      allowed: 'Bir partiye veya destekçileri fonuna kendi yaptığınız bağış',
      not_allowed: 'Şirket bağışı',
    },
    th_expenses: {
      title: 'Ücretli çalışma giderleri',
      allowed: 'Maaş ve serbest çalışma ücretleri: belirli bir sınıra kadar yarısı',
    },
    th_senior: {
      title: '65 yaş ve üzeri veya engelli',
      allowed: 'Önce bu tutar gelirinizden düşülür',
    },
    th_self: {
      title: 'Kişisel indirim',
      allowed: 'Beyanname veren herkes',
    },
    th_spouse: {
      title: 'Eş',
      allowed: 'Geliri olmayan veya ortak beyanname verdiğiniz resmî nikâhlı eş',
    },
    th_children: {
      title: 'Çocuklar',
      allowed: '2018 veya sonrasında doğan ikinci ve sonraki çocuklar için daha yüksek indirim',
    },
    th_parents: {
      title: 'Anne baba',
      allowed: '60 yaş ve üzeri, geliri düşük her ebeveyn için bir kez',
    },
    th_disabled: {
      title: 'Bakmakla yükümlü olunan engelliler',
      allowed: 'Engelli kartında bakıcı olarak adınızın yazdığı kişiler',
    },
    th_social: {
      title: 'Sosyal güvenlik',
      allowed: '33, 39 veya 40. madde kapsamındaki kendi primleriniz',
      not_allowed: 'İşvereninizin payı',
    },
    th_provident_fund: {
      title: 'Provident fund',
      allowed: 'Provident fund veya özel okul öğretmenleri fonuna kendi yaptığınız ödemeler',
      not_allowed: 'İşvereninizin katkıları',
    },
    th_life: {
      title: 'Hayat sigortası',
      allowed: 'Tayland’da düzenlenen en az on yıllık poliçeler',
      not_allowed: 'Ek teminatlar\nHer yıl primin beşte birinden fazlasını geri ödeyen poliçeler',
    },
    th_health: {
      title: 'Sağlık sigortası',
      allowed: 'Kendi sağlık poliçeniz',
      not_allowed: 'Sağlık faturaları\nEşinize veya çocuğunuza ait poliçe',
    },
    th_parents_health: {
      title: 'Anne babanın sağlık sigortası',
      allowed:
        'Düşük gelirli anne baba için sağlık poliçeleri\nTümü için tek sınır geçerlidir ve ödeme yapan kardeşlerle paylaşılır',
      not_allowed: 'Eşinizin geliri varsa onun anne babası',
    },
    th_rmf: {
      title: 'RMF',
      allowed: 'Bu yıl alınan, beş yıl boyunca ve 55 yaşınıza kadar elde tutulan paylar',
      not_allowed: 'Provident fund’dan aktarılan paylar',
    },
    th_annuity: {
      title: 'Yıllık gelir sigortası',
      allowed:
        '55 yaşından itibaren ödeme yapan on yıl veya daha uzun süreli rant poliçeleri\nÖnce hayat sigortasında kalan payı doldururlar',
      not_allowed: 'Normal hayat sigortası',
    },
    th_nsf: {
      title: 'National Savings Fund',
      allowed: 'กอช. fonuna kendi yaptığınız ödemeler',
      not_allowed: 'Devlet katkıları',
    },
    th_thai_esg: {
      title: 'Thai ESG',
      allowed: '31 Aralık’a kadar alınan ve gerekli süre boyunca elde tutulan paylar',
      not_allowed: 'SSF ve normal fonlar',
    },
    th_mortgage: {
      title: 'Konut kredisi faizi',
      allowed:
        'Oturduğunuz evin teminat gösterildiği kredinin faizi\nKrediyi birlikte kullananlar arasında eşit paylaşılır',
      not_allowed: 'Kredinin anapara ödemeleri',
    },
    th_maternity: {
      title: 'Gebelik takibi ve doğum',
      allowed: 'Fişli muayene, ilaç ve doğum giderleri',
      not_allowed: 'Sosyal güvenlik kurumunun veya sigortanın ödediği tutar',
    },
    th_solar: {
      title: 'Çatı tipi güneş enerjisi',
      allowed: 'Evinizde şebekeye bağlı, en fazla 10 kW gücünde, e-Tax faturalı tek sistem',
      not_allowed: 'Şebekeye bağlı olmayan sistemler\nKâğıt faturalar',
    },
    th_flood_home: {
      title: 'Sel sonrası ev onarımı',
      allowed:
        'Afet bölgesi ilan edilen yerlerde 15 Mayıs veya sonrasındaki selin ardından yapılan onarımlar ve kullanılan malzemeler',
      not_allowed: 'Sabit olmayan mobilya ve ev aletleri\nİlan edilen bölge dışındaki hasar',
    },
    th_flood_car: {
      title: 'Sel sonrası araç onarımı',
      allowed:
        'Afet bölgesi ilan edilen yerlerde 15 Mayıs veya sonrasındaki selin ardından otomobil veya motosiklet onarımı',
      not_allowed: 'İlan edilen bölge dışındaki hasar',
    },
    th_new_home: {
      title: 'Yeni ev inşaatı',
      allowed:
        '9 Nisan 2024 ile 31 Aralık 2025 arasında KDV kaydı olan bir müteahhide ödedikleriniz, evin tamamlandığı yılda\nYalnızca tam milyonlar sayılır',
      not_allowed:
        'Ocak 2026’dan itibaren ödenen her şey\nBu tarihler dışında başlayan işler ve tadilat',
    },
    th_art: {
      title: 'Tayland sanatı',
      allowed:
        'Ulusal sanatçı, Silpathorn sanatçısı veya kayıtlı sanatçıların vergi faturasıyla alınan görsel sanat eserleri',
      not_allowed: 'Diğer sanatçıların eserleri ve hediyelik eşyalar',
    },
    th_political: {
      title: 'Siyasi parti bağışı',
      allowed:
        'Tayland vatandaşlarının kayıtlı bir partiye bağışları\n2027’den itibaren yalnızca e-Donation üzerinden',
      not_allowed: 'Şirket bağışları',
    },
    th_donations_double: {
      title: 'İki kat sayılan bağışlar',
      allowed:
        'Okullar, üniversiteler, devlet hastaneleri, spor kuruluşları ve listedeki vakıflar\nYalnızca e-Donation üzerinden',
      not_allowed: 'Aşağıda zaten saydığınız bağış',
    },
    th_donations: {
      title: 'Diğer bağışlar',
      allowed: 'e-Donation üzerinden tapınaklara, vakıflara ve hayır kurumlarına yapılan bağışlar',
      not_allowed:
        'Bu kuruluşların Ocak 2026’dan itibaren verdiği kâğıt makbuzlar\nGeliri olmayan eşinizin bağışları',
    },
    jp_employment: {
      title: 'Ücret geliri indirimi',
      allowed: 'Tarifeye göre tüm ücretliler',
    },
    jp_basic: {
      title: 'Temel indirim',
      allowed: 'Herkes için geçerlidir, gelir arttıkça azalır',
    },
    jp_spouse: {
      title: 'Eş',
      allowed: 'Kendi geliriniz en fazla ¥10 milyon ise düşük ücretli resmî nikâhlı eşiniz',
    },
    jp_relatives: {
      title: 'Bakmakla yükümlü olunan kişiler',
      allowed:
        'Geliri düşük, 16 yaş ve üzeri akrabalar\n19-22 yaş arası ve 70 yaş ve üzeri için daha yüksek indirim',
    },
    jp_disability: {
      title: 'Engellilik',
      allowed:
        'Siz veya yılda en fazla ¥1,36 milyon ücret alan, geçimini sağladığınız eşiniz ya da akrabanız\nEngellilik belgesi veya 65 yaşından itibaren belediyenin onayı',
    },
    jp_alone: {
      title: 'Tek ebeveyn veya dul kadın',
      allowed: 'Geliri en fazla ¥5 milyon olan, tek başına çocuk yetiştiren kişi veya dul kadın',
    },
    jp_working_student: {
      title: 'Çalışan öğrenci',
      allowed: 'Kendi geliri düşük olan öğrenciler',
    },
    jp_social: {
      title: 'Sosyal sigorta',
      allowed:
        'Ödediğiniz emeklilik, sağlık, bakım ve istihdam sigortası primleri\nSiz ödediyseniz ailenizin primleri de dahil',
      not_allowed: 'Bir akrabanızın emekli aylığından kesilen primler',
    },
    jp_ideco: {
      title: 'iDeCo',
      allowed: 'Takvim yılı içinde hesabınızdan çekilen kendi katkılarınız',
      not_allowed:
        'Eşin iDeCo’suna yapılan ödemeler\nİşverenin katkıları, bunlar kendi sınırınızı da düşürür',
    },
    jp_mutual_aid: {
      title: 'Küçük işletme dayanışma fonu',
      allowed: '小規模企業共済 fonuna kendi yaptığınız ödemeler',
      not_allowed: 'Başkası için yapılan ödemeler',
    },
    jp_life: {
      title: 'Hayat sigortası',
      allowed: '2012 veya sonrasında yapılan sözleşmeler için sigortacının belgesindeki primler',
      not_allowed: 'Aldığınız poliçe kâr payları\nBeş yıldan kısa süreli birikimli poliçeler',
    },
    jp_life_medical: {
      title: 'Sağlık ve bakım sigortası',
      allowed: '2012 veya sonrasında yapılan hastane, kanser ve bakım sigortaları',
      not_allowed: 'Yukarıya girilen kamu sağlık sigortası',
    },
    jp_life_pension: {
      title: 'Özel emeklilik sigortası',
      allowed: 'Emeklilik ek teminatı (税制適格特約) olan poliçeler',
      not_allowed: 'Bu ek teminatı olmayan değişken yıllık gelir sigortaları',
    },
    jp_earthquake: {
      title: 'Deprem sigortası',
      allowed: 'Oturduğunuz ev ve eşyalarınız için teminat',
      not_allowed: 'Yangın sigortası kısmı',
    },
    jp_medical: {
      title: 'Sağlık giderleri',
      allowed:
        'Birlikte yaşadığınız aileniz için tedavi, reçeteli ilaç ve diş bakımı\nHastaneye tren veya otobüsle ulaşım',
      not_allowed: 'Sağlık kontrolleri ve vitaminler\nBenzin ve otopark',
    },
    jp_self_medication: {
      title: 'Reçetesiz ilaçlar',
      allowed: 'Eczaneden alınan ve bu programa dahil olduğu belirtilen ilaçlar',
      not_allowed:
        'Sağlık giderleriyle birlikte beyan. İkisinden yalnızca biri sayılır\nSağlık kontrolü veya aşı yaptırmadığınız yıl',
    },
    jp_casualty: {
      title: 'Afet ve hırsızlık',
      allowed: 'Afet veya hırsızlık zararınızın sigortadan sonra kalan kısmı',
      not_allowed: 'Dolandırıcılık\nTatil evleri ve değerli eşyalar',
    },
    jp_donations: {
      title: 'Furusato ve diğer bağışlar',
      allowed:
        'Furusato nozei ve onaylı kuruluşlara bağışlar\nFurusato nozei’nin çoğu gelecek yılın burada gösterilmeyen ikamet vergisinden düşülür',
      not_allowed:
        'Beyanname vermiyorsanız tek noktadan başvuru sistemi kapsamındaki bağışlar\nOkula kabul için yapılan ödemeler',
    },
    jp_npo: {
      title: 'Onaylı NPO’lara bağışlar',
      allowed:
        'Vergiden indirim gelirden indirime göre daha avantajlıysa onaylı NPO’lar ve kamu yararına çalışan kuruluşlar',
      not_allowed: 'Furusato bağışları\nYukarıda zaten saydığınız bağış',
    },
    jp_home_loan: {
      title: 'Konut kredisi vergi indirimi',
      allowed:
        'Kredi kuruluşunuzun belgesindeki yıl sonu kredi bakiyesi\nİndirimin kalan kısmı burada gösterilmeyen ikamet vergisinden düşülür',
      not_allowed: 'Aileden alınan veya on yıldan kısa vadeli krediler\nEvde oturmadığınız yıl',
    },
    tw_interest: {
      title: 'Banka faizi',
      allowed: 'Banka mevduatının vergi öncesi faizi',
      not_allowed:
        'Postane tasarruf hesabı faizi\nKaynakta vergilendirilen tahvil ve bono faizleri',
    },
    tw_dividends: {
      title: 'Temettüler',
      allowed: 'Tayvan şirketlerinden alınan vergi öncesi temettüler',
      not_allowed: 'Yurt dışından alınan temettüler',
    },
    tw_exemption: {
      title: 'Muafiyetler',
      allowed:
        'Siz, eşiniz ve bakmakla yükümlü olduğunuz her kişi\n70 yaş ve üzerindekiler ve reşit olmayan kendi çocuklarınız için daha yüksek tutar',
    },
    tw_standard: {
      title: 'Standart indirim',
      allowed: 'Kalem kalem beyan ettiği giderler bu tutarı aşmayan herkes',
    },
    tw_salary: {
      title: 'Maaş indirimi',
      allowed: 'Maaş alan her kişi',
    },
    tw_savings: {
      title: 'Tasarruf indirimi',
      allowed: 'Hane halkının banka mevduatı faizleri',
    },
    tw_disability: {
      title: 'Engellilik',
      allowed: 'Hanede engelli kartı olan herkes',
    },
    tw_preschool: {
      title: 'Okul öncesi çocuklar',
      allowed:
        '6 yaş ve altındaki kendi çocuklarınız, ikinci çocuktan itibaren daha yüksek indirim',
    },
    tw_care: {
      title: 'Uzun süreli bakım',
      allowed:
        'Hizmet alınan 2-8. derece bakım, bakımevinde 90 gün veya yabancı bakıcı çalıştırma hakkı\nGelirin herhangi bir kısmı %20 veya temettüler %28 oranında vergilendirilene kadar',
    },
    tw_living: {
      title: 'Temel geçim gideri farkı',
      allowed: 'Temel geçim giderlerinin diğer indirimlerinizle karşılanmayan kısmı',
    },
    tw_rent: {
      title: 'Kira',
      allowed: 'Kendi evinizin veya okuyan çocuğunuzun evinin kirası\nÖğrenci yurdu',
      not_allowed: 'Kira desteğiyle karşılanan kısım\nİş için kullanılan veya yurt dışındaki ev',
    },
    tw_tuition: {
      title: 'Üniversite öğrenim ücreti',
      allowed: 'Yurt dışı dahil üniversite veya yüksekokulda okuyan çocuğun ücretleri',
      not_allowed:
        'Sizin veya eşinizin ücretleri\nAçık üniversite ve beş yıllık kolejin ilk üç yılı\nBunlardan devletin ödediği kısım',
    },
    tw_social: {
      title: 'Sağlık sigortası ve sosyal sigorta',
      allowed:
        'Sizin, eşinizin, ebeveynlerinizin ve çocuklarınızın ulusal sağlık, iş ve ulusal emeklilik sigortası',
      not_allowed: 'İşvereninizin payı',
    },
    tw_insurance: {
      title: 'Hayat ve sağlık sigortası',
      allowed: 'Her sigortalı için belirli bir sınıra kadar hayat, sağlık ve kaza poliçeleri',
      not_allowed: 'Araç ve konut sigortası\nKardeşler için poliçeler',
    },
    tw_medical: {
      title: 'Sağlık ve doğum',
      allowed:
        'Hanedeki herkes için kamuya ait veya sağlık sigortasıyla anlaşmalı hastane ve klinikler',
      not_allowed: 'Sigortanın ödediği tutar\nEstetik tedaviler ve doğum sonrası bakım merkezleri',
    },
    tw_mortgage: {
      title: 'Konut kredisi faizi',
      allowed:
        'İkinizden birinin kayıtlı olduğu kendi evinizi almak için kullanılan banka kredisinin faizi, tasarruf indiriminizi aşan kısım',
      not_allowed: 'Tadilat ve tüketici kredileri\nKiraya verdiğiniz ev',
    },
    tw_disaster: {
      title: 'Afet zararı',
      allowed: 'Tayfun, deprem veya yangın zararları, vergi dairesinin belgesiyle',
      not_allowed: 'Sigortanın veya yardım parasının karşıladığı tutar',
    },
    tw_charity: {
      title: 'Hayır kurumlarına bağışlar',
      allowed: 'Kayıtlı hayır kurumları, vakıflar ve kültür grupları',
      not_allowed: 'Kişilere yapılan bağışlar\nKayıtsız gruplar',
    },
    tw_government: {
      title: 'Devlete bağışlar',
      allowed: 'Devlet kurumları ve silahlı kuvvetler',
      not_allowed: 'Özel hayır kurumları',
    },
    tw_political: {
      title: 'Siyasi bağışlar',
      allowed: 'Kayıtlı adaylar, kişi başı en çok NT$100.000, partiler ve siyasi gruplar',
      not_allowed: 'Son seçimde oyların %1’inin altında kalan partiler',
    },
    gb_interest: {
      title: 'Tasarruf faizi',
      allowed: 'Bankalardan ve yapı kooperatiflerinden alınan faiz',
      not_allowed: 'ISA faizi',
    },
    gb_dividends: {
      title: 'Temettüler',
      allowed: 'Hisse senetlerinden ve fonlardan temettüler',
      not_allowed: 'ISA veya emeklilik hesabı içindeki temettüler',
    },
    gb_personal: {
      title: 'Kişisel indirim',
      allowed: 'Herkes; gelir £100.000’ı aştıkça azalır',
    },
    gb_marriage: {
      title: 'Evlilik indirimi',
      allowed:
        'Eşiniz veya medeni birlikteliğiniz tarafından devredilir; temel orandan vergi ödediğiniz sürece (İskoçya’da orta orana kadar)',
    },
    gb_blind: {
      title: 'Görme engelli indirimi',
      allowed:
        'Ağır görme engelli olarak kayıtlı herkes\nİskoçya ve Kuzey İrlanda’da, görme gerektiren bir işi yapamayan herkes',
    },
    gb_subscriptions: {
      title: 'Meslek aidatları',
      allowed: 'HMRC’nin List 3 listesindeki kuruluşlar, örneğin bir hemşire sicili',
      not_allowed: 'Ömür boyu üyelik\nİşvereninizin ödediği aidatlar',
    },
    gb_uniform: {
      title: 'Üniforma ve aletler',
      allowed:
        'HMRC’nin mesleğiniz için belirlediği götürü tutar veya ödediğiniz yıkama ve onarım giderleri',
      not_allowed: 'Yalnızca iş için giyseniz bile günlük kıyafetler',
    },
    gb_mileage: {
      title: 'İş yolculuğu mesafesi',
      allowed:
        'Müşterilere veya diğer iş yerlerine her mil için HMRC’nin oranı, işvereninizin ödediği tutar düşülerek',
      not_allowed:
        'İşe gidiş geliş\nOranın üzerine yakıt veya şirket aracı\nYılda 10.000 milin üzerinde tam oran: oradan sonra 25 peni, Nisan 2027’den itibaren 35 peni',
    },
    gb_travel: {
      title: 'İş yolculuğu ve ekipman',
      allowed: 'Yalnızca işiniz için trenler, oteller ve ekipman',
      not_allowed: 'İşe gidiş geliş\nİşvereninizin geri ödediği tutar',
    },
    gb_home_working: {
      title: 'Evden çalışma',
      allowed: 'Kullanabileceğiniz bir ofisin bulunmadığı işlerde haftalık götürü tutar',
      not_allowed: 'Evden çalışmayı kendi isteğinizle seçmeniz',
    },
    gb_pension: {
      title: 'Emeklilik ödemeleri',
      allowed: 'Vergisi kesilmiş ücretinizden bireysel emeklilik planına ödedikleriniz',
      not_allowed:
        'Net ücret ve maaştan feragat planları: zaten ücretinizden düşülmüştür\nİşvereninizin payı\nSon üç yıldan kullanılmayan hak olmadan yılda toplam £60.000’ın üzeri',
    },
    gb_pension_gross: {
      title: 'İndirimsiz emeklilik',
      allowed: 'Kendisi herhangi bir ekleme yapmayan bir plana ödemeler',
      not_allowed: 'Sağlayıcınızın zaten tamamladığı tutarlar',
    },
    gb_finance: {
      title: 'Ev sahibinin kredi faizi',
      allowed: 'Kiraya verdiğiniz konutların mortgage faizi ve kredi masrafları',
      not_allowed: 'Kredinin anapara ödemeleri',
    },
    gb_eis: {
      title: 'EIS hisseleri',
      allowed: 'EIS3 belgesi olan yeni hisseler',
      not_allowed: 'Kendi işvereninizin hisseleri',
    },
    gb_seis: {
      title: 'SEIS hisseleri',
      allowed: 'SEIS3 belgesi olan yeni hisseler',
      not_allowed: 'Başkasından satın alınan hisseler',
    },
    gb_vct: {
      title: 'VCT hisseleri',
      allowed: 'Bir Venture Capital Trust’ın yeni hisseleri',
      not_allowed: 'Başkasından satın alınan hisseler',
    },
    gb_gift_aid: {
      title: 'Gift Aid bağışları',
      allowed: 'Gift Aid beyanı olan bağışlar',
      not_allowed: 'Etkinlik biletleri, çekilişler ve mallar',
    },
    gb_shares: {
      title: 'Hayır kurumuna hisse veya arazi',
      allowed:
        'Bir hayır kurumuna verilen borsada işlem gören hisseler veya Birleşik Krallık arazisi',
      not_allowed: 'Bir spor kulübüne yapılan bağışlar',
    },
    ie_dividends: {
      title: 'Temettüler',
      allowed: 'Kesilen %25’ten önceki İrlanda temettüleri: bu %25 ödenmiş sayılır',
      not_allowed:
        'Yurt dışı temettüleri: bunlar diğer gelirdir\nMevduat faizi ve İrlanda fonları, ayrı vergilendirilir',
    },
    ie_personal: {
      title: 'Kişisel vergi indirimi',
      allowed: 'Herkes; birlikte vergilendirilen çiftler için iki katı',
    },
    ie_work_credit: {
      title: 'Çalışan ve kazanç vergi indirimleri',
      allowed: 'Ücreti veya kazancı olan her biriniz',
    },
    ie_widowed: {
      title: 'Dul vergi indirimi',
      allowed: 'Tek ebeveyn vergi indirimi olmayan dul kişi',
    },
    ie_single_parent: {
      title: 'Tek ebeveyn vergi indirimi',
      allowed: 'Sizinle yaşayan bir çocuk ve daha geniş bir standart dilim',
    },
    ie_home_carer: {
      title: 'Evde bakım vergi indirimi',
      allowed: 'Evde bakım veren eş, daha geniş dilimden daha avantajlı olduğunda',
    },
    ie_incapacitated: {
      title: 'Bakıma muhtaç çocuk',
      allowed: 'Kendi geçimini kalıcı olarak sağlayamayan her çocuk',
    },
    ie_relatives: {
      title: 'Bakmakla yükümlü olunan akrabalar',
      allowed: 'Bakımını üstlendiğiniz, düşük gelirli akrabalar',
    },
    ie_age: {
      title: 'Yaş vergi indirimi',
      allowed: 'Siz veya eşiniz, 65 yaş ve üzeri',
    },
    ie_blind: {
      title: 'Görme engelli vergi indirimi',
      allowed: 'Göz uzmanından alınmış belgeyle',
    },
    ie_landlord: {
      title: 'Kira geliri indirimi',
      allowed: 'Kira kazancınızın beşte biri, bir sınıra kadar',
    },
    ie_health: {
      title: 'Sağlık giderleri',
      allowed:
        'Pratisyen hekim, uzman ve hastane faturaları, reçeteli ilaçlar\nDiş kaplamaları, kanal tedavisi ve tel tedavisi, Form Med 2 ile',
      not_allowed: 'Dolgu, temizlik, göz muayenesi ve gözlük\nSigortanın geri ödediği tutar',
    },
    ie_rent: {
      title: 'Kira',
      allowed: 'Kendi eviniz veya öğrenci çocuğunuzun eğitim dönemindeki evi',
      not_allowed:
        'Depozito ve faturalar\nHAP veya RAS kapsamındaki kiralar veya ev sahibinin akrabanız olduğu kiralar',
    },
    ie_tuition: {
      title: 'Üniversite harçları',
      allowed:
        'Öğrenim ücreti ve öğrenci katkı payı\nYalnızca yıllık bir tutarın üzerindeki kısım sayılır',
      not_allowed: 'Kayıt ve sınav harçları\nBursun veya işvereninizin ödediği tutar',
    },
    ie_mortgage: {
      title: 'Konut kredisi faizi',
      allowed:
        'Ana konutunuz için 2022’ye göre ne kadar fazla faiz ödediğiniz\n2022 sonunda €80.000 ile €500.000 arasında kredi bakiyesi',
      not_allowed: 'Kiralık mülk\nFaizin tamamı: yalnızca artış sayılır',
    },
    ie_employer_insurance: {
      title: 'İşten sağlık sigortası',
      allowed: 'İşvereninizin siz ve aileniz için ödediği prim',
      not_allowed: 'Kendinizin ödediği poliçe: zaten daha ucuzdur',
    },
    ie_pension: {
      title: 'Emeklilik ödemeleri',
      allowed: 'Kendinizin ödediği AVC, PRSA veya RAC',
      not_allowed:
        'Bordronun vergiden önce zaten kestiği tutar\nİşvereninizin katkıları\nMy Future Fund',
    },
    ie_flat_rate: {
      title: 'Götürü giderler',
      allowed:
        'Revenue’nun listesindeki mesleğiniz için sabit tutar, örneğin hemşire veya öğretmen',
      not_allowed: 'Listede olmayan meslekler',
    },
    ie_remote: {
      title: 'Evden çalışma',
      allowed: 'Evden çalıştığınız günler için elektrik, ısınma ve geniş bant internet',
      not_allowed: 'Dizüstü bilgisayar ve mobilya\nİşvereninizin buna katkı olarak ödediği tutar',
    },
    ie_work_costs: {
      title: 'Diğer iş giderleri',
      allowed: 'Mesleğinizin gerektirdiği yasal sicil, aletler ve üniformalar',
      not_allowed: 'İşe gidiş geliş, kurslar ve sendika aidatları',
    },
    ie_nursing_home: {
      title: 'Huzurevi',
      allowed: 'Günün 24 saati hemşire bakımı olan bakım için ödediğiniz ücretler',
      not_allowed: 'HSE’nin Fair Deal kapsamındaki payı',
    },
    ie_carer: {
      title: 'Bakıcı çalıştırma',
      allowed: 'Bakıma muhtaç bir akrabanın bakımı için çalıştırdığınız kişi',
      not_allowed: 'Ev işlerine bakan çalışanlar\nHSE’nin ödediği giderler',
    },
    ie_income_protection: {
      title: 'Gelir koruma sigortası',
      allowed: 'Hastalandığınızda ücretinizin yerini alan onaylı poliçeler',
      not_allowed: 'Bordronun vergiden önce zaten kestiği primler',
    },
    ie_maintenance: {
      title: 'Nafaka',
      allowed: 'Mahkeme kararı veya senet gereği eski eşe yapılan ödemeler',
      not_allowed: 'Çocuklar için ödemeler\nGönüllü ödemeler',
    },
    us_interest: {
      title: 'Faiz ve olağan temettüler',
      allowed: 'Normal oranınızdan vergilendirilen banka faizi ve temettüler',
      not_allowed: 'Belediye tahvili faizi',
    },
    us_dividends: {
      title: 'Nitelikli temettüler ve uzun vadeli kazançlar',
      allowed:
        '1099-DIV formunuzun 1b kutusu\nBir yıldan uzun süre elde tutulan varlıklardan kazançlar',
      not_allowed: 'Bir yıl veya daha kısa süre elde tutulan varlıklardan kazançlar',
    },
    us_standard: {
      title: 'Standart indirim',
      allowed:
        'Daha fazlasını kalem kalem indirmeyen herkes\n65 yaşında veya görme engelliyseniz daha fazla',
    },
    us_senior: {
      title: 'Yaşlı indirimi',
      allowed: 'Siz veya eşiniz, 65 yaş ve üzeri; gelir yükseldikçe azalır',
    },
    us_se_half: {
      title: 'Serbest meslek vergisinin yarısı',
      allowed: 'Serbest meslek vergisi ödeyen herkes',
    },
    us_qbi: {
      title: 'İş geliri indirimi',
      allowed:
        'İş kazancınızın beşte biri\nYaklaşık $200.000 gelirin üzerinde (çiftler için $400.000) ve çalışanı yoksa daha az; hukuk, sağlık, danışmanlık veya finansta en az',
    },
    us_children: {
      title: 'Çocuk vergi indirimi',
      allowed:
        'Sosyal güvenlik numarası olan 17 yaşın altındaki çocuklar\nBakmakla yükümlü olunan diğer kişiler için daha küçük bir tutar',
    },
    us_earned_income: {
      title: 'Kazanç vergi indirimi',
      allowed:
        'Düşük ücret veya kazançlar, çoğunlukla çocuklu olanlar\nÇocuksuzlar için 25 ile 64 yaş arası\nVergi borcunuz olmasa bile ödenir',
    },
    us_charity: {
      title: 'Bağışlar',
      allowed:
        'Bir hayır kurumuna kartla, çekle veya bordro yoluyla yapılan bağışlar\nBir kısmı kalem kalem indirmeden de sayılır',
      not_allowed: 'Kişilere veya siyasi kampanyalara yapılan bağışlar\nÇekiliş biletleri',
    },
    us_goods: {
      title: 'Bağışlanan mallar',
      allowed:
        'Bir hayır kurumuna verilen kıyafetler, mobilyalar ve diğer eşyalar, şimdiki değerleriyle\nBir yıldan uzun süre elde tutulan hisseler, gelirinizin %30’una kadar',
      not_allowed: 'Zamanınız\nKötü durumdaki eşyalar',
    },
    us_mortgage: {
      title: 'Konut kredisi faizi',
      allowed:
        'Evinizi satın almak, yapmak veya iyileştirmek için borçlanılan $750.000’a kadar tutarın faizi',
      not_allowed: 'Kredinin anapara ödemeleri\nBaşka bir şey için harcanan konut değeri kredileri',
    },
    us_salt: {
      title: 'Eyalet ve yerel vergiler',
      allowed: 'Eyalet gelir veya satış vergisi ve emlak vergisi',
      not_allowed: 'Federal ve bordro vergileri\nHizmet ücretleri',
    },
    us_medical: {
      title: 'Sağlık giderleri',
      allowed: 'Doktorlar, diş hekimleri, reçeteler ve kendinizin ödediği primler',
      not_allowed: 'Estetik ameliyat\nVergiden önce ücretinizden kesilen primler',
    },
    us_ira: {
      title: 'Geleneksel IRA',
      allowed: 'Yıl için yapılan ödemeler, beyan süresine kadar',
      not_allowed: 'Roth IRA ve 401(k) ödemeleri',
    },
    us_student_loan: {
      title: 'Öğrenim kredisi faizi',
      allowed: '1098-E formunuzdaki faiz',
      not_allowed: 'Kredinin anapara ödemeleri\nAileden alınan krediler',
    },
    us_hsa: {
      title: 'Sağlık tasarruf hesabı',
      allowed: 'Kendinizin yatırdığı tutar',
      not_allowed: 'İşvereninizin veya bordronun yatırdığı tutar\nMedicare kapsamında geçen aylar',
    },
    us_educator: {
      title: 'Eğitimci giderleri',
      allowed: 'Okul öncesinden 12. sınıfa kadar öğretmenler ve yardımcılar için sınıf malzemeleri',
      not_allowed: 'Evde eğitim',
    },
    us_se_health: {
      title: 'Serbest meslek sağlık sigortası',
      allowed: 'Sizin ve aileniz için primler',
      not_allowed: 'İşyerindeki bir planın size açık olduğu aylar',
    },
    us_se_pension: {
      title: 'SEP IRA',
      allowed: 'İşletmeniz için SEP IRA’ya yaptığınız ödemeler',
      not_allowed: 'Roth planı\nÇalışanlarınız için yaptığınız, işletme gideri sayılan ödemeler',
    },
    us_solo_401k: {
      title: 'Solo 401(k)',
      allowed:
        'Eşiniz dışında çalışanınız yoksa, işletme sahibi ve çalışan olarak yaptığınız ödemeler',
      not_allowed:
        'Roth planı\nYıllık sınırın iş yerindeki bir 401(k) planında kullandığınız kısmı',
    },
    us_overtime: {
      title: 'Fazla mesai',
      allowed: 'W-2 formunuzun 12. kutusundaki, bir buçuk kat ödenen mesainin ek yarısı',
      not_allowed: 'Tatil ücreti\nYalnızca sözleşmenin tanıdığı fazla mesai',
    },
    us_tips: {
      title: 'Bahşişler',
      allowed: 'IRS listesindeki işlerde nakit ve kartla alınan bahşişler',
      not_allowed: 'Otomatik servis ücretleri\nKendi işletmenizin kârını aşan bahşişler',
    },
    us_car_loan: {
      title: 'Araç kredisi faizi',
      allowed:
        'Kendi kullanımınız için, ABD’de monte edilmiş yeni bir araç, 2025’ten itibaren alınan kredi ile',
      not_allowed: 'İkinci el ve kiralık araçlar',
    },
    us_child_care: {
      title: 'Çocuk ve bakıma muhtaç kişi bakımı',
      allowed: 'Çalışabilmeniz için kreş, bakıcı veya gündüz kampı',
      not_allowed: 'Geceli kamplar ve okul ücretleri\nBakım FSA’sının ödediği tutar',
    },
    us_college: {
      title: 'Üniversite: ilk dört yıl',
      allowed: 'En az yarım zamanlı öğrenci için öğrenim ücreti, harçlar ve ders kitapları',
      not_allowed:
        'Oda, yemek ve ulaşım\nVergisinizi aşan ödeme, 24 yaşından küçük çoğu öğrenci için',
    },
    us_learning: {
      title: 'Diğer kurslar',
      allowed: 'Sonraki yıllar, yüksek lisans veya mesleki beceri için öğrenim ücreti',
      not_allowed: 'Üniversite vergi indirimi talep ettiğiniz öğrenci',
    },
    us_saver: {
      title: 'Tasarrufçu vergi indirimi',
      allowed: 'Düşük gelirle IRA veya 401(k) hesabına yatırdıklarınız',
      not_allowed: 'Tam zamanlı öğrenciler ve bakmakla yükümlü olunanlar',
    },
    au_standard: {
      title: 'Standart indirim',
      allowed: 'Ücreti olan herkes, talep ettiğiniz iş giderleri düşüldükten sonra',
    },
    au_low_income: {
      title: 'Düşük gelir vergi indirimi',
      allowed: 'Düşük gelirler, ATO tarafından hesaplanır',
    },
    au_worker: {
      title: 'Çalışan Avustralyalılar vergi indirimi',
      allowed: 'Ücret veya iş geliri üzerinden vergi ödeyen herkes',
    },
    au_senior: {
      title: 'Yaşlılar ve emekliler vergi indirimi',
      allowed: 'Yaşlılık aylığı yaşında ve düşük gelirli olanlar',
    },
    au_small_business: {
      title: 'Küçük işletme vergi indirimi',
      allowed: 'İş kazancınız üzerindeki verginin bir kısmı',
    },
    au_zone: {
      title: 'Bölge vergi indirimi',
      allowed:
        'Uzak bir bölgedeki asıl konutunuz\nATO bakmakla yükümlü olunanlar için daha fazlasını ekler',
    },
    au_home: {
      title: 'Evden çalışma',
      allowed:
        'ATO’nun saatlik oranı elektrik, internet, telefon ve kırtasiyeyi kapsar\nÇalışma saatlerinizin kaydı ve her gider için bir fatura',
      not_allowed: 'Kira ve mortgage faizi\nİkinci kez talep edilen telefon veya internet',
    },
    au_car: {
      title: 'İş için araba',
      allowed:
        'Müşterilere veya iki iş arasında sürüş, araç başına 5.000 km’ye kadar\nSürüş defteriyle, aracın gerçek maliyetine göre daha fazlası',
      not_allowed: 'Evden işe\nİşvereninizin sağladığı araç',
    },
    au_travel: {
      title: 'İş seyahati',
      allowed:
        'İş için uçak bileti, taksi ve geçiş ücretleri\nGeceleme gerektiren seyahatlerde otel ve yemek',
      not_allowed: 'İşe gidiş geliş\nİşvereninizin geri ödediği tutar',
    },
    au_clothing: {
      title: 'İş kıyafeti ve yıkama',
      allowed: 'Logolu üniforma, güvenlik botları ve koruyucu kıyafetler\nBunların yıkanması',
      not_allowed: 'Takım elbiseler ve sade siyah pantolonlar',
    },
    au_study: {
      title: 'İşiniz için kurslar',
      allowed: 'Şu anki işiniz için kurs ücretleri ve ders kitapları',
      not_allowed: 'HECS-HELP tutarları ve kredi geri ödemeleri\nYeni bir meslek için eğitim',
    },
    au_tools: {
      title: 'Aletler, telefon ve diğer giderler',
      allowed:
        'Aletler ve ekipman, işte kullandığınız kısım için\nPahalı eşyalar her yıl biraz biraz',
      not_allowed: 'İşvereninizin ödediği her şey\nÇocuk bakımı ve para cezaları',
    },
    au_union: {
      title: 'Sendika ve meslek aidatları',
      allowed: 'Sendika aidatları ve meslek üyelikleri\nBunlar standart indirimin üstüne sayılır',
      not_allowed: 'Sosyal kulüp ücretleri',
    },
    au_tax_agent: {
      title: 'Vergi danışmanı',
      allowed: 'Kayıtlı bir danışmanın ücreti\nVergi yazılımı',
      not_allowed: 'Cezalar ve ATO faizi',
    },
    au_super: {
      title: 'Kişisel super',
      allowed:
        'Banka hesabınızdan kendi fonunuza yapılan ödemeler\nFon, niyet bildiriminizi onayladı\nGelir ve super toplamı 250.000 $’ı aşarsa ek %15 ayrıca faturalanır',
      not_allowed:
        'Salary sacrifice ve işvereninizin payı\n67 yaşından itibaren, 30 günde 40 saat çalışmadıysanız geçersiz; 75 yaşından itibaren hiç geçerli değil',
    },
    au_income_protection: {
      title: 'Gelir koruma sigortası',
      allowed: 'Çalışamadığınızda ücretinizin yerini alan teminat',
      not_allowed: 'Hayat veya travma sigortası\nSuper içinde ödenen primler',
    },
    au_investment_costs: {
      title: 'Yatırım giderleri',
      allowed: 'Hisse almak için kullanılan kredinin faizi\nHesap işletim ücretleri',
      not_allowed: 'İlk yatırım planı için ücret',
    },
    au_donations: {
      title: 'Bağışlar',
      allowed: 'DGR statüsü olan hayır kurumları\nİş yerinden bağış',
      not_allowed: 'Çekiliş biletleri ve kitle fonlaması\nAileye hediyeler',
    },
    au_political: {
      title: 'Siyasi bağışlar',
      allowed:
        'Kayıtlı partilere bağışlar ve üyelik aidatları, $1.500’e kadar\nBağımsız adaylara bağışlar, $1.500’e kadar',
      not_allowed: 'Bir işletmenin yaptığı bağışlar',
    },
    au_spouse_super: {
      title: 'Eşiniz için super',
      allowed: 'Eşinizin fonuna kendi vergilenmiş gelirinizden yaptığınız ödemeler',
      not_allowed: 'Zaten yaptığınız katkıları bölmek',
    },
    au_benefits: {
      title: 'Devlet yardımları',
      allowed: 'JobSeeker, Youth Allowance veya Austudy, diğer gelirinize de dahildir',
      not_allowed: 'Yaşlılık aylığı ve aile ödemeleri',
    },
    au_private_health: {
      title: 'Özel sağlık sigortası',
      allowed: 'İndirim düşülmeden ödediğiniz hastane veya ek teminat primleri',
      not_allowed: 'Sigortacınızın zaten düşürdüğü primler\nÖmür boyu ek ücret ve tıbbi faturalar',
    },
    au_franking: {
      title: 'Franking vergi indirimi',
      allowed: 'Temettü belgelerinizdeki indirimler, diğer gelirinize de dahildir',
      not_allowed:
        'İndirimleriniz yılda $5.000’e ulaştığında, 45 günden kısa süre elde tutulan hisseler',
    },
    ca_basic: {
      title: 'Temel kişisel tutar',
      allowed: 'Herkes; yüksek gelirde daha az',
    },
    ca_employment: {
      title: 'Kanada çalışma tutarı',
      allowed: 'İşi olan herkes',
    },
    ca_contributions: {
      title: 'CPP ve EI',
      allowed: 'Katkılarınızın temel kısmı, T4 formunuzda',
    },
    ca_cpp: {
      title: 'CPP artışı',
      allowed: 'CPP katkılarınızın eklenen kısmı',
    },
    ca_spouse: {
      title: 'Eş tutarı',
      allowed: 'Geliri az olan veya hiç olmayan partner',
    },
    ca_eligible: {
      title: 'Bakmakla yükümlü kişi',
      allowed: 'Partneriniz yoksa sizinle yaşayan bir çocuk',
    },
    ca_age: {
      title: 'Yaş tutarı',
      allowed: '65 yaş ve üzeri; gelir arttıkça azalır',
    },
    ca_pension: {
      title: 'Emekli aylığı tutarı',
      allowed: 'Özel emeklilik veya RRIF ödemeleri',
    },
    ca_disability: {
      title: 'Engellilik tutarı',
      allowed: 'Onaylı T2201 formu olan herkes ve çocuğun devrettiği kısım',
    },
    ca_manitoba: {
      title: 'Manitoba aile yardımı',
      allowed: 'Siz, partneriniz ve çocuklarınız; gelir arttıkça azalır',
    },
    ca_saskatchewan: {
      title: 'Saskatchewan aile tutarları',
      allowed: '18 yaşın altındaki her çocuk\n65 yaşından itibaren siz',
    },
    ca_home_buyers: {
      title: 'Ev alıcıları tutarı',
      allowed:
        'İlk eviniz, satın aldığınız yılda\nEv için tek bir tutar, evi alanların hepsi arasında paylaşılır',
    },
    ca_workers_benefit: {
      title: 'Çalışanlar yardımı',
      allowed: 'Düşük ücret veya kazanç, 19 yaşından itibaren\nVergi borcunuz olmasa bile ödenir',
    },
    ca_rrsp: {
      title: 'RRSP',
      allowed:
        'Kendi RRSP’niz veya eşinizin RRSP’si\nGelecek yılın ilk 60 günündeki ödemeler de sayılır',
      not_allowed: 'TFSA yatırımları\nHome Buyers’ Plan geri ödemeleri',
    },
    ca_fhsa: {
      title: 'İlk ev tasarruf hesabı',
      allowed: '31 Aralık’a kadar kendi FHSA’nıza yapılan ödemeler',
      not_allowed: 'RRSP’den aktarımlar',
    },
    ca_child_care: {
      title: 'Çocuk bakımı',
      allowed:
        'Çalışabilmeniz için kreş, bakıcı veya gündüz kampı\nDaha az kazanan partner tarafından talep edilir',
      not_allowed:
        'Okul ücretleri ve spor dersleri\n18 yaşından küçük bir akraba bakıcı olarak\n17 yaşındaki bir çocuğun bakımı',
    },
    ca_union: {
      title: 'Sendika ve meslek aidatları',
      allowed: 'Yıllık aidatlar, T4 formunuzun 44. kutusunda veya makbuzda',
      not_allowed: 'Giriş ücretleri ve lisanslar',
    },
    ca_home_office: {
      title: 'Ev ofisi',
      allowed:
        'Kira, elektrik, ısınma ve internetin iş için kullanılan payı\nİşvereniniz T2200 formunu imzaladı',
      not_allowed: 'Mortgage faizi\nMobilya',
    },
    ca_moving: {
      title: 'İş için taşınma',
      allowed: 'Yeni bir işe veya tam zamanlı öğrenime en az 40 km daha yakın yeni bir ev',
      not_allowed: 'İşvereninizin geri ödediği tutar',
    },
    ca_investment_costs: {
      title: 'Yatırım giderleri',
      allowed:
        'Gelir elde etmek için borçlanılan paranın faizi\nVergiye tabi hesaplardaki ücretler',
      not_allowed:
        'RRSP, FHSA veya TFSA ücretleri\nAlım satım komisyonları\nYalnızca değer artış kazancı getirebilecek bir şey için alınan kredi',
    },
    ca_medical: {
      title: 'Sağlık giderleri',
      allowed:
        'Diş hekimi, reçeteler, gözlük ve özel sağlık primleri\nYıl içinde biten herhangi 12 ay',
      not_allowed: 'Spor salonu ve vitaminler\nBir planın geri ödediği tutar',
    },
    ca_training: {
      title: 'Kanada eğitim vergi indirimi',
      allowed:
        'Kurs ücretlerinizin yarısı, vergi değerlendirme bildiriminizdeki sınıra kadar\nBu ücretleri Öğrenim ücretleri altına da girin',
      not_allowed: '26 yaşın altındaki veya 65 yaşın üzerindeki herkes',
    },
    ca_tuition: {
      title: 'Öğrenim ücretleri',
      allowed: 'T2202 formunuzdaki veya yurt dışından bir belgedeki ücretler',
      not_allowed: 'Kitaplar ve konaklama\nİşvereninizin ödediği tutar',
    },
    ca_student_loan: {
      title: 'Öğrenim kredisi faizi',
      allowed: 'Devlet öğrenim kredisinin faizi',
      not_allowed: 'Banka kredileri ve kredi limitleri\nKredinin anapara ödemeleri',
    },
    ca_accessibility: {
      title: 'Konut erişilebilirliği',
      allowed: 'Rampalar, tutunma barları ve eşiksiz duşlar',
      not_allowed: 'Onarımlar ve beyaz eşyalar\nSağlık gideri olarak da talep ettiğiniz giderler',
    },
    ca_dividends: {
      title: 'Temettü vergi indirimi',
      allowed:
        'T5 formunuzdaki (12 ve 26. kutular) federal vergi indirimi\nEyaletiniz de bir indirim verir, burada sayılmaz',
      not_allowed: 'Yurt dışı temettüleri',
    },
    ca_educator: {
      title: 'Okul malzemeleri',
      allowed:
        'Öğretmenin veya okul öncesi eğitimcisinin kendi cebinden ödediği malzemeler\nOkulun sağlamadığı bilgisayar veya yazıcı',
      not_allowed: 'Mobilya\nOkulun geri ödediği tutar',
    },
    ca_support_worker: {
      title: 'Destek çalışanı vergi indirimi',
      allowed: 'İşvereninizin kişisel destek işi olarak onayladığı ücret',
      not_allowed: 'Diğer işlerden alınan ücret',
    },
    ca_donations: {
      title: 'Bağışlar',
      allowed: 'Resmî makbuzla kayıtlı hayır kurumları',
      not_allowed: 'Kişilere yapılan bağışlar\nÇekiliş biletleri',
    },
    ca_political: {
      title: 'Siyasi bağışlar',
      allowed: 'Resmî makbuzla federal partiler ve adaylar',
      not_allowed: 'Kendi vergi indirimi olan eyalet partileri',
    },
    de_work_lump: {
      title: 'Çalışan götürü indirimi',
      allowed: 'Ücreti olan herkes; talep ettiğiniz iş giderleri düşülür',
    },
    de_special_lump: {
      title: 'Özel giderler götürü indirimi',
      allowed: 'Bağış, çocuk bakımı veya benzeri gideri olmayan herkes',
    },
    de_single_parent: {
      title: 'Tek ebeveyn indirimi',
      allowed: 'Evde başka yetişkin yok\nHer ek çocuk için daha fazla',
    },
    de_disability: {
      title: 'Engellilik götürü indirimi',
      allowed: 'Gerçek bakım giderleri yerine, bildiriminizdeki dereceye göre',
    },
    de_carer: {
      title: 'Bakım götürü indirimi',
      allowed: 'Evde ücretsiz bakım, bakım derecesine göre',
    },
    de_students: {
      title: 'Eğitimdeki çocuklar',
      allowed: 'Evden uzakta yaşayan, eğitimdeki yetişkin çocuk',
    },
    de_children: {
      title: 'Çocuk indirimleri',
      allowed:
        'Çocuk parasından daha fazla vergi tasarrufu sağladıklarında sayılır; o zaman çocuk parası mahsup edilir',
    },
    de_commute: {
      title: 'İşe gidiş geliş',
      allowed:
        'İşe tek yön, her tam kilometre ve ofis günü için\nKendi arabanızla sınırsız; tren, otobüs veya bisikletle €4.500’e kadar, biletler daha pahalıysa biletlerin tutarı',
      not_allowed: 'Dönüş yolu\nEvde geçen günler',
    },
    de_home_office: {
      title: 'Evden çalışma',
      allowed: 'Çoğunlukla evde çalıştığınız günler, listeye göre',
      not_allowed: 'Ofise de gittiğiniz günler, orada masanız yoksa hariç',
    },
    de_work_costs: {
      title: 'İş ekipmanı ve kurslar',
      allowed: 'Dizüstü bilgisayar, kurslar, iş başvuruları ve iş seyahatleri',
      not_allowed: 'Günlük kıyafetler\nİşvereninizin geri ödediği tutar',
    },
    de_second_home: {
      title: 'İş için ikinci ev',
      allowed: 'Kira ve masraflar, ayda 1.000 €’ya kadar\nHaftada bir eve dönüş yolculuğu',
      not_allowed: 'Giderleri paylaşmadığınız, anne babanızla ortak ana konut',
    },
    de_union: {
      title: 'Sendika aidatları',
      allowed: 'Sendika aidatları, götürü indirimin üstüne',
      not_allowed: 'Meslek dernekleri: bunlar iş giderleridir',
    },
    de_pension: {
      title: 'Devlet emeklilik primleri',
      allowed: 'Kendi payınız, belgenizin 23. satırı',
      not_allowed: 'İşvereninizin payı',
    },
    de_basisrente: {
      title: 'Basisrente (Rürup)',
      allowed: 'Onaylı bir temel emekli aylığına yaptığınız ödemeler',
      not_allowed: 'Olağan özel emeklilik planları',
    },
    de_health: {
      title: 'Sağlık sigortası',
      allowed: 'Yasal teminat, 25. satır\nTemel özel teminat, işvereninizin payı düşülerek',
      not_allowed: 'Tek kişilik oda gibi ek hizmetler',
    },
    de_care: {
      title: 'Bakım sigortası',
      allowed: 'Kendi payınız, belgenizin 26. satırı',
      not_allowed: 'İşvereninizin payı',
    },
    de_insurance: {
      title: 'Diğer sigortalar',
      allowed:
        'İşsizlik sigortası (27. satır)\nSorumluluk, kaza, maluliyet ve süreli hayat sigortası',
      not_allowed: 'Ev eşyası, hukuki koruma ve araç kasko sigortası',
    },
    de_church_tax: {
      title: 'Ödenen kilise vergisi',
      allowed: 'Yıl içinde ödediğiniz tutar, iadeler düşülerek',
      not_allowed: 'Sabit oranla vergilendirilen yatırımlar üzerindeki kilise vergisi',
    },
    de_childcare: {
      title: 'Çocuk bakımı',
      allowed: 'Havale ile ödenen kreş, çocuk bakıcısı veya okul çıkışı bakım',
      not_allowed: 'Yemek, dersler ve spor\nNakit',
    },
    de_school: {
      title: 'Okul ücretleri',
      allowed: 'AB veya AEA’da tanınmış bir özel okul',
      not_allowed: 'Yurt ve yemek\nÜniversiteler',
    },
    de_first_training: {
      title: 'İlk diploma veya mesleki eğitim',
      allowed: 'İlk eğitiminiz için ücretler, malzemeler ve yol giderleri',
      not_allowed: 'Sonraki eğitimler: bunlar iş giderleridir',
    },
    de_medical: {
      title: 'Sağlık giderleri',
      allowed:
        'Diş hekimi, reçeteli ilaç, gözlük ve bakım evi\n80 derecede veya G işaretiyle 70 derecede yol için sabit 900 €; aG, H, Bl veya TBl ile 4.500 €',
      not_allowed: 'Sigortanızın ödediği tutar\nDiyet gıdaları ve boşanma giderleri',
    },
    de_support: {
      title: 'Akrabalara destek',
      allowed: 'Muhtaç anne babaya veya yetişkin çocuğa banka havaleleri',
      not_allowed: 'Çocuk parası aldığınız çocuk\nKendi gelirinin €624’ü aşan kısmı',
    },
    de_household: {
      title: 'Evde yardım',
      allowed: 'Havale ile ödenen temizlikçi, bahçıvan veya bakıcı',
      not_allowed:
        'Malzemeler\nNakit\nMini-job çalışan bir yardımcı için yılda 2.550 €’yu aşan kısım',
    },
    de_craftsmen: {
      title: 'Ustalar',
      allowed: 'Evinizdeki işler için işçilik ve yol giderleri',
      not_allowed: 'Malzemeler ve yeni inşaat\nKamu desteği alan işler',
    },
    de_energy: {
      title: 'Enerji tadilatı',
      allowed:
        'Yalıtım, pencere veya ısıtmanın tüm maliyeti: üç yılın her birinde yeniden girin, üçüncü yılda yedide altısı, en fazla €171.428\nKendi eviniz, 10 yaşından büyük',
      not_allowed: 'Kiraya verdiğiniz ev\nKamu desteği alan işler',
    },
    de_energy_2027: {
      title: 'Enerji tadilatı',
      allowed:
        'Yalıtım, pencere veya ısıtmanın tüm maliyeti: üç yılın her birinde yeniden girin\nKendi eviniz, 10 yaşından büyük',
      not_allowed: 'Kiraya verdiğiniz ev\nKamu desteği alan işler',
    },
    de_donations: {
      title: 'Bağışlar',
      allowed: 'Hayır kurumları, kiliseler ve vakıflar',
      not_allowed: 'Spor kulübü aidatları\nPiyango biletleri',
    },
    de_party: {
      title: 'Parti bağışları',
      allowed: 'Bir siyasi partiye bağışlar ve aidatlar',
      not_allowed: 'Devlet yardımı dışında bırakılan partiler',
    },
    fr_ten: {
      title: 'İş giderleri için yüzde on',
      allowed: 'Ücreti olan herkes, her biri kendi adına',
    },
    fr_pension_ten: {
      title: 'Emekli aylıklarında yüzde on',
      allowed: 'Aldığınız emekli aylıkları ve nafaka',
    },
    fr_elder: {
      title: '65 yaş üstü veya engelli',
      allowed: 'Her biriniz, gelir mütevazıysa',
    },
    fr_family: {
      title: 'Aile katsayısı',
      allowed:
        'İlk iki çocuğun her biri için yarım pay, sonrakiler için bütün pay\nEngellilik veya çocuk yalnız büyütme için daha fazla',
    },
    fr_rebate: {
      title: 'Düşük vergi indirimi',
      allowed: 'Vergisi düşük olan herkes (décote)',
    },
    fr_real_costs: {
      title: 'Gerçek iş giderleri',
      allowed:
        'İşe gidiş geliş, resmî tarifeye göre\nEvden uzakta yemek, iş kıyafetleri ve kurslar',
      not_allowed: 'Nedensiz, tek yönde 40 km’den fazla\nİşvereninizin geri ödediği tutar',
    },
    fr_home_help: {
      title: 'Evde yardım',
      allowed: 'Evinizde temizlik, ders veya çocuk bakımı',
      not_allowed:
        'Nakit\nFaturanızdan zaten düşülmüş bir vergi indirimi\n€5.000’den fazla bahçe işi, €3.000’den fazla bilişim yardımı veya €500’den fazla küçük onarım',
    },
    fr_childcare: {
      title: 'Ev dışında çocuk bakımı',
      allowed: 'Kreş, kayıtlı çocuk bakıcısı veya okul çıkışı bakım',
      not_allowed: 'Yemekler\n1 Ocak’ta 6 yaş ve üzeri çocuklar',
    },
    fr_plan: {
      title: 'Emeklilik planı (PER)',
      allowed: 'Kendi gönüllü ödemeleriniz',
      not_allowed: '70 yaşından itibaren yapılan ödemeler\nİndirmemeyi seçtiğiniz ödemeler',
    },
    fr_maintenance: {
      title: 'Nafaka',
      allowed: 'Diğer ebeveynle yaşayan çocuk\nMuhtaç bir anne baba veya karar gereği eski eş',
      not_allowed: 'Ortak velayet\nZiyaret giderleri',
    },
    fr_adult_child: {
      title: 'Yetişkin çocuklara destek',
      allowed: 'Muhtaç bir çocuğa kira, yiyecek ve havaleler',
      not_allowed: 'Kendi beyannamenizdeki çocuk',
    },
    fr_union: {
      title: 'Sendika aidatları',
      allowed:
        'Çalışan ve emekli sendikaları, üyenin kendi ücretinin veya emekli aylığının %1’ine kadar',
      not_allowed: 'Gerçek iş giderleri altında zaten saydığınız aidatlar',
    },
    fr_sme: {
      title: 'Küçük şirketlerin hisseleri',
      allowed: 'Borsada işlem görmeyen bir şirketin nakitle alınan yeni hisseleri',
      not_allowed: 'Borsada işlem gören hisseler\nBeş yıl içinde yeniden satılan hisseler',
    },
    fr_gifts_aid: {
      title: 'Yardım kuruluşlarına bağışlar',
      allowed:
        'Muhtaç kişilere ücretsiz yemek, bakım veya barınma\nAile içi şiddet mağdurlarına yardım',
      not_allowed: 'Karşılığında bir şey aldığınız bağışlar',
    },
    fr_gifts: {
      title: 'Diğer bağışlar',
      allowed: 'Araştırma, sanat, spor, din ve diğer hayır kurumları',
      not_allowed: 'Satın almalar ve çekiliş biletleri',
    },
    fr_party: {
      title: 'Siyasi partiler',
      allowed: 'Kartla veya havaleyle üyelik aidatları ve bağışlar',
      not_allowed: 'Nakit',
    },
    fr_care_home: {
      title: 'Bakımevi',
      allowed: 'Beyannamenizdeki bir kişinin konaklama ve bakım giderleri',
      not_allowed: 'Tıbbi bakım\nAnne babanın faturası: bu nafakadır',
    },
    nl_general: {
      title: 'Genel vergi indirimi',
      allowed: 'Herkes; gelir arttıkça azalır',
    },
    nl_labour: {
      title: 'Çalışma vergi indirimi',
      allowed: 'Ücreti veya kazancı olan herkes',
    },
    nl_parent: {
      title: 'Çalışan ebeveyn vergi indirimi',
      allowed: 'Evdeki 12 yaşın altındaki çocuk\nYalnızca daha az kazanan partner',
    },
    nl_elderly: {
      title: 'Yaşlı vergi indirimi',
      allowed: 'Devlet emeklilik yaşı; yüksek gelirde daha az',
    },
    nl_elderly_single: {
      title: 'Tek yaşayan yaşlı vergi indirimi',
      allowed: 'Tek kişilik devlet emekli aylığı alan herkes',
    },
    nl_self_employed: {
      title: 'Serbest meslek indirimi',
      allowed: 'İşletmenizde 1.225 saat veya daha fazla\nYeni başlayanlara daha fazla',
    },
    nl_small_business: {
      title: 'Küçük işletme muafiyeti',
      allowed: 'Her iş kazancının bir kısmı',
    },
    nl_mortgage: {
      title: 'Mortgage faizi',
      allowed:
        'Oturduğunuz ev için kredinin faizi, en çok 30 yıl\n2013’ten beri alınan krediler yalnızca ay ay geri ödüyorsanız\nKredi için noter, değerleme ve danışmanlık',
      not_allowed: 'Kredinin anapara ödemeleri\nEmlakçı ve tadilat faturaları',
    },
    nl_commute: {
      title: 'İşe toplu taşıma',
      allowed:
        'Mesafeniz ve gün sayınız için seyahat tablosundaki tutar, işvereninizin ödediği düşülerek',
      not_allowed: 'Araba veya bisiklet\nTek yönde 10 km’den az',
    },
    nl_annuity: {
      title: 'Özel emeklilik (lijfrente)',
      allowed:
        'Yıllık gelir hakkınız dahilinde, bir yıllık gelir hesabına veya poliçesine yapılan ödemeler',
      not_allowed: 'İşvereniniz aracılığıyla emeklilik katkıları\nOlağan birikimler',
    },
    nl_disability: {
      title: 'Maluliyet sigortası',
      allowed: 'Düzenli gelir ödeyen özel teminat',
      not_allowed:
        'Tek seferlik toplu ödeme yapan teminat\nİşvereniniz aracılığıyla ödenen primler',
    },
    nl_medical: {
      title: 'Doktorlar ve diş hekimleri',
      allowed: 'Sağlık sigortanızın karşılamadığı tedavi',
      not_allowed: 'Sağlık sigortası primleri ve muafiyet (eigen risico)\nGeri ödenebilecek tutar',
    },
    nl_medicine: {
      title: 'İlaç, yardımcı cihazlar ve ulaşım',
      allowed:
        'Reçeteli ilaçlar, işitme cihazları ve doktora gidiş\nReçeteli diyet için belirlenmiş tutar\nHastalık nedeniyle evde yardım, faturayla; geliriniz yaklaşık €40.000’i aşıyorsa yalnızca bu gelirin %1-3’ünü aşan kısım',
      not_allowed: 'Gözlük, tekerlekli sandalye ve mobilite scooterları\nSağlık sigortası primleri',
    },
    nl_gifts: {
      title: 'Tek seferlik bağışlar',
      allowed:
        'ANBI statüsündeki bir hayır kurumuna havaleler\nKültürel ANBI’ye bağış 1,25 kat sayılır: bu tutarı girin, artış en fazla €1.250',
      not_allowed: 'Nakit ve piyango biletleri',
    },
    nl_gifts_periodic: {
      title: 'Senetle bağışlar',
      allowed:
        'En az beş yıl boyunca her yıl aynı tutar, bir ANBI veya 25 ya da daha fazla üyesi olan bir kulüple yazılı sözleşmeyle',
      not_allowed: 'İmzalamanızdan önceki bağışlar',
    },
    nl_alimony: {
      title: 'Partner nafakası',
      allowed: 'Eski eşe yapılan ödemeler',
      not_allowed: 'Çocuk nafakası\nAvukat ücretleri',
    },
    nl_weekend_care: {
      title: 'Engelli akrabanın evde bakımı',
      allowed:
        '21 yaş ve üzeri çocuğun, kardeşin veya yasal olarak bakımınızdaki birinin kurumdan eve geldiği günler\nOnları arabayla alıp geri götürme, km başına €0,25',
      not_allowed: 'Geri ödenen giderler',
    },
    es_savings: {
      title: 'Faiz, temettü ve kazançlar',
      allowed: 'Kendi tarifesine göre vergilendirilir',
      not_allowed: 'Mahsup etmediğiniz zararlar',
    },
    es_flat_costs: {
      title: 'Götürü iş giderleri',
      allowed: 'Ücreti olan herkes\nEngellilikte daha fazla',
    },
    es_work_cut: {
      title: 'Düşük ücret indirimi',
      allowed: 'Düşük ücret, başka fazla geliri olmayanlar',
    },
    es_joint: {
      title: 'Ortak beyanname',
      allowed: 'Bir çift veya çocuklu tek ebeveyn',
    },
    es_minimum: {
      title: 'Kişisel ve ailevi asgari tutar',
      allowed:
        'Siz, çocuklarınız ve evdeki anne babanız\n65 yaşından itibaren veya engelliyse daha fazla',
    },
    es_low_wage: {
      title: 'Düşük ücret vergi indirimi',
      allowed: 'Asgari ücret civarında ücret',
    },
    es_maternity: {
      title: 'Annelik vergi indirimi',
      allowed: '3 yaşın altındaki her çocuk\nVergi borcunuz olmasa bile ödenir',
    },
    es_large_family: {
      title: 'Kalabalık aile vergi indirimi',
      allowed:
        'Resmî unvanı olan aileler, siz çalıştığınız veya yardım aldığınız sürece\nİki ebeveyn de talep ederse her biri yarım\nVergi borcunuz olmasa bile ödenir',
    },
    es_social: {
      title: 'Sosyal güvenlik',
      allowed: 'Kendi primleriniz, belgenizde',
      not_allowed: 'İşvereninizin primleri',
    },
    es_union: {
      title: 'Sendika aidatları',
      allowed: 'Bir sendikaya üyelik',
      not_allowed: 'Siyasi parti aidatları',
    },
    es_college: {
      title: 'Meslek odası aidatları',
      allowed: 'İşinizin ödemenizi gerektirdiği ücretler',
      not_allowed: 'Gönüllü dernekler ve kurslar',
    },
    es_legal: {
      title: 'İşverene karşı hukuki giderler',
      allowed: 'İşten çıkarma veya ücret alacağı için avukat',
      not_allowed: 'Boşanma ve diğer özel davalar',
    },
    es_pension: {
      title: 'Emeklilik planı',
      allowed: 'Bir emeklilik planına veya PPA’ya kendi ödemeleriniz',
      not_allowed: 'Olağan hayat veya tasarruf sigortası',
    },
    es_company_plan: {
      title: 'Şirket emeklilik planı',
      allowed: 'Şirket planındaki payınız ve ücretinize dahilse işvereninizin payı',
      not_allowed: 'Eşleşen tutardan fazlası',
    },
    es_maintenance: {
      title: 'Eski eşe nafaka',
      allowed: 'Mahkemenin belirlediği ödemeler',
      not_allowed: 'Çocuk nafakası\nGönüllü ödemeler',
    },
    es_rent: {
      title: 'Kira',
      allowed: 'Sözleşmeyle oturduğunuz ev\nKanıt olarak havaleler',
      not_allowed: 'İkinci veya yazlık ev\nAileniz 50 km içinde bir eve sahipse',
    },
    es_insulation: {
      title: 'Yalıtım işleri',
      allowed: 'Isıtma ve soğutma ihtiyacını azaltan işler\nÖncesi ve sonrası enerji belgeleri',
      not_allowed: 'Nakit\nFosil yakıtlı kazanlar',
    },
    es_energy: {
      title: 'Enerji tadilatı',
      allowed: 'Enerji kullanımını %30 azaltan veya A ya da B sınıfına ulaşan işler',
      not_allowed: 'Nakit\nYalıtım olarak da talep edilen işler',
    },
    es_building: {
      title: 'Bina tadilatı',
      allowed: 'Binanın tamamındaki enerji işlerinden payınız',
      not_allowed: 'Nakit\nYalnızca kendi daireniz içindeki işler',
    },
    es_solar: {
      title: 'Güneş panelleri',
      allowed: 'Kendi evinizdeki paneller ve birlikte takılan bataryalar',
      not_allowed: 'Enerji işi olarak da talep edilen bir tesisat',
    },
    es_solar_building: {
      title: 'Ortak güneş panelleri',
      allowed: 'Binanızın daireleri için kurduğu panellerdeki payınız',
      not_allowed: 'Enerji işi olarak da talep edilen bir tesisat',
    },
    es_electric_car: {
      title: 'Elektrikli araç',
      allowed:
        'Kendi kullanımınız için, 2026 sonuna kadar alınan veya dörtte biri ödenen yeni elektrikli veya şarj edilebilir hibrit araç',
      not_allowed: 'İkinci el araçlar ve şirket araçları',
    },
    es_charger: {
      title: 'Şarj noktası',
      allowed: 'Evde şarj cihazı, montajcının faturasıyla',
      not_allowed: 'İş yeri için şarj cihazı',
    },
    es_startup: {
      title: 'Start-up hisseleri',
      allowed: 'Borsada işlem görmeyen genç bir şirketin yeni hisseleri',
      not_allowed: 'Borsada işlem gören hisseler\n%40’ı aşan bir aile payı',
    },
    es_old_mortgage: {
      title: '2013’ten önce alınan ev',
      allowed: 'Geri ödemeler, faiz ve bağlı sigorta',
      not_allowed: '2013’ten itibaren alınan ev\n2013’ten önce hiç talep etmediyseniz',
    },
    es_donations: {
      title: 'Bağışlar',
      allowed: 'Hayır kurumları, vakıflar ve üniversiteler',
      not_allowed: 'Bir kişi için bağış veya kitle fonlaması',
    },
    es_party: {
      title: 'Parti üyeliği',
      allowed: 'Bir siyasi partinin üyelik aidatları',
      not_allowed: 'Sendika aidatları',
    },
    es_regional: {
      title: 'Bölgesel vergi indirimleri',
      allowed:
        'Hak kazandığınız bölgenizin bir vergi indirimi, örneğin gençler için kira, kreş, okul kitapları veya doğum',
      not_allowed: 'Başka bir bölgenin vergi indirimleri',
    },
    es_nursery: {
      title: 'Kreş',
      allowed: 'Yetkili bir merkezde kayıt, devam ve yemek',
      not_allowed: 'Çeklerin veya bir hibenin ödediği tutar\nYalnızca kısmen devam edilen aylar',
    },
    it_work: {
      title: 'Çalışma veya emekli aylığı vergi indirimi',
      allowed: 'Ücreti, emekli aylığı veya işi olan herkes; gelir arttıkça azalır',
    },
    it_wedge: {
      title: 'Çalışanlar için ek vergi indirimi',
      allowed: 'Orta gelirli çalışanlar',
    },
    it_spouse: {
      title: 'Eş',
      allowed: 'Geliri az olan bir koca, karı veya medeni ortak',
    },
    it_children: {
      title: '21 ile 29 yaş arası çocuklar',
      allowed: 'Geliri az olan çocuklar\nDaha küçükler için bunun yerine INPS aile yardımı öder',
    },
    it_parents: {
      title: 'Evdeki anne baba',
      allowed: 'Sizinle yaşayan, geliri az olan anne baba ve büyükanne büyükbabalar',
    },
    it_tenant: {
      title: 'Kiracı vergi indirimi',
      allowed: 'Ana konutunuz için tescilli kira sözleşmesi\nVergi borcunuz olmasa bile ödenir',
    },
    it_medical: {
      title: 'Sağlık giderleri',
      allowed:
        'Fişte vergi kimlik numaranız olan muayeneler, tetkikler, diş hekimi ve ilaçlar\nBakmakta olduğunuz aile de dahil',
      not_allowed: 'Bakımevinde konaklama\nİş yerinizin sağlık fonunun geri ödediği tutar',
    },
    it_mortgage: {
      title: 'Mortgage faizi',
      allowed:
        'Ana eviniz için kredinin faizi ve noter ücreti, birlikte borçlandıysanız payınız\nSatın aldıktan sonra bir yıl içinde taşındığınız ev',
      not_allowed: 'İkinci ev\nSatın alma için noter ücreti',
    },
    it_renovation: {
      title: 'Tadilat, ana konut',
      allowed:
        'İşlerin tam maliyeti: on yılın her birinde yeniden girin\nÖzel havale ile ödenen (bonifico parlante)',
      not_allowed: 'Kendi dairenizin olağan bakımı\nNakit ve kartlar',
    },
    it_renovation_other: {
      title: 'Tadilat, diğer konutlar',
      allowed: 'İşlerin tam maliyeti: on yılın her birinde yeniden girin',
      not_allowed: 'Kendi dairenizin olağan bakımı\nNakit ve kartlar',
    },
    it_furniture: {
      title: 'Mobilya ve beyaz eşya',
      allowed: 'Tadilat yaptığınız ev için alınan: tam maliyeti on yılın her birinde yeniden girin',
      not_allowed: 'Tadilat olmadan\nNakit\n2027’den itibaren alınan büyük cihazlar',
    },
    it_furniture_old: {
      title: '2024’ten önce alınan mobilya',
      allowed:
        'Tadilat yaptığınız ev için: tam maliyeti on yılın her birinde yeniden girin\n2023’te €8.000’e, 2022’de €10.000’e, 2021’de €16.000’e ve öncesinde €10.000’e kadar',
      not_allowed: 'Tadilat olmadan\nNakit',
    },
    it_school: {
      title: 'Okul',
      allowed: 'Kreşten liseye kadar ücretler, yemekhane, geziler ve okul servisi',
      not_allowed: 'Kreş (crèche)\nKitaplar ve kırtasiye',
    },
    it_creche: {
      title: 'Kreş',
      allowed: '3 yaşın altındaki çocuklar için ücretler',
      not_allowed: 'INPS’nin kreş desteği ödediği bir yıl',
    },
    it_sport: {
      title: 'Çocukların sporu',
      allowed: '5 ile 18 yaş arası çocuklar için kulüp, spor salonu veya havuz',
      not_allowed: 'Kıyafet ve ekipman\nYetişkinler için spor',
    },
    it_university: {
      title: 'Üniversite',
      allowed: 'Devlet üniversitesi ücretleri\nÖzel üniversite, bölümü için yıllık tutara kadar',
      not_allowed: 'Kira ve kitaplar',
    },
    it_student_rent: {
      title: 'Öğrenci kirası',
      allowed:
        'Başka bir ilde, 100 km’den uzaktaki bir üniversitede okuyan öğrenci için kira sözleşmesi',
      not_allowed: 'Depozito, bina giderleri ve emlakçı ücretleri',
    },
    it_transport: {
      title: 'Ulaşım kartları',
      allowed: 'Aylık ve yıllık kartlar, aile için de',
      not_allowed: 'Tek biniş biletleri',
    },
    it_insurance: {
      title: 'Hayat ve kaza sigortası',
      allowed: 'Ölüm veya kalıcı maluliyet teminatı',
      not_allowed: 'Araç sigortası\nTasarruf poliçeleri',
    },
    it_vet: {
      title: 'Veteriner',
      allowed: 'Evcil hayvanlarınız için muayene, ameliyat ve ilaçlar',
      not_allowed: 'Evcil hayvan maması',
    },
    it_carer: {
      title: 'Bakıcı',
      allowed: 'Tek başına yaşayamayan bir kişiye bakan kişinin ücreti, sağlık raporuyla',
      not_allowed: 'Çocuk bakımı ve temizlik',
    },
    it_donations: {
      title: 'Bağışlar',
      allowed: 'Kartla veya havaleyle, kayıtlı hayır kurumları (ETS)',
      not_allowed: 'Nakit\nGelirden indirilen aynı bağış',
    },
    it_volunteers: {
      title: 'Gönüllü kuruluşlar',
      allowed: 'Kartla veya havaleyle, kayıtlı gönüllü kuruluşlar',
      not_allowed: 'Nakit',
    },
    it_aid: {
      title: 'Afet ve insani yardım',
      allowed: 'Tanınmış kuruluşlar ve devletin yardım kampanyaları',
      not_allowed: 'Nakit',
    },
    it_party: {
      title: 'Siyasi partiler',
      allowed: 'Kartla veya havaleyle, kayıtlı partiler',
      not_allowed: 'Nakit\nSendika üyeliği',
    },
    it_pension_fund: {
      title: 'Emeklilik fonu',
      allowed: 'Sizin ve işvereninizin bir emeklilik fonuna yaptığı ödemeler',
      not_allowed: 'İşvereninizin ücretinizden zaten düştüğü tutar',
    },
    it_contributions: {
      title: 'Sosyal güvenlik primleri',
      allowed:
        'Serbest çalışanlar için INPS, gönüllü ödemeler ve geriye dönük satın alınan okul yılları',
      not_allowed: 'Ücretinizden zaten kesilen INPS',
    },
    it_domestic: {
      title: 'Ev hizmetlisi',
      allowed: 'Temizlikçi, çocuk bakıcısı veya bakıcı için işverenin INPS payı',
      not_allowed: 'Maaşları',
    },
    it_church: {
      title: 'Kiliseler',
      allowed: 'Tanınmış kiliselerin din görevlisi fonlarına bağışlar',
      not_allowed: 'Nakit toplanan bağışlar',
    },
    pt_specific: {
      title: 'Özel indirim',
      allowed: 'Ücreti veya emekli aylığı olan herkes ya da daha yüksekse primleriniz',
    },
    pt_subsistence: {
      title: 'Geçim asgarisi',
      allowed: 'Asgari ücret civarında gelir',
    },
    pt_jovem: {
      title: 'IRS Jovem',
      allowed: 'Çalışma gelirinizin bir kısmı, bulunduğunuz yıla göre',
    },
    pt_children: {
      title: 'Çocuklar',
      allowed: '25 yaşına kadar her çocuk, küçükler için daha fazla',
    },
    pt_parents: {
      title: 'Evdeki anne baba',
      allowed: 'Sizinle yaşayan, asgari emekli aylığı alan anne baba ve büyükanne büyükbabalar',
    },
    pt_disability: {
      title: 'Engellilik',
      allowed: 'Siz veya aileniz, %60’tan itibaren',
    },
    pt_general: {
      title: 'Günlük harcamalar',
      allowed: 'Süpermarket, elektrik, su, telefon, akaryakıt ve kıyafet, faturada NIF numaranızla',
      not_allowed: 'NIF numaranız olmayan faturalar\nİş için yapılan alımlar',
    },
    pt_health: {
      title: 'Sağlık',
      allowed: 'Doktorlar, diş hekimleri, eczane ve sağlık sigortası',
      not_allowed: 'Sigortacının geri ödediği tutar\nReçetesiz %23 KDV’li ürünler',
    },
    pt_education: {
      title: 'Eğitim',
      allowed: 'Kreş, okul ve üniversite ücretleri, ders kitapları ve okul yemekleri',
      not_allowed: 'Kırtasiye ve bilgisayarlar',
    },
    pt_student_rent: {
      title: 'Öğrenci kirası',
      allowed: 'Evden 50 km’den uzakta, öğrenci kira sözleşmesi olan, 25 yaşına kadar öğrenci',
      not_allowed: 'Kendi eviniz için de talep ettiğiniz kira',
    },
    pt_rent: {
      title: 'Kira',
      allowed: 'Oturduğunuz ev için tescilli kira sözleşmesi',
      not_allowed:
        'İkinci ev\nDesteğin ödediği kısım\nKonut kredisi faizi de: ikisinden yalnızca büyük olanı sayılır',
    },
    pt_loan: {
      title: 'Mortgage faizi',
      allowed: '2011 sonuna kadar imzalanan, eviniz için kredi',
      not_allowed: 'Kredinin anapara ödemeleri\nSonradan imzalanan krediler',
    },
    pt_invoice_vat: {
      title: 'Faturalardaki KDV',
      allowed:
        'Restoranlar, tamirhaneler, kuaförler, spor salonları, veterinerler ve ulaşım kartları için e-Fatura’nın gösterdiği tutar',
      not_allowed: 'Fiyatın kendisi\nNIF numaranız olmayan faturalar',
    },
    pt_ppr: {
      title: 'Emeklilik tasarrufu (PPR)',
      allowed: 'PPR’ye kendi ödemeleriniz',
      not_allowed: 'Emekli olduktan sonraki ödemeler',
    },
    pt_care_home: {
      title: 'Bakımevi',
      allowed: 'Sizin veya geliri düşük ailenizin bakımevi, gündüz merkezi veya evde yardımı',
      not_allowed: 'Tıbbi faturalar: bunlar sağlık giderleridir',
    },
    pt_alimony: {
      title: 'Çocuk ve eş nafakası',
      allowed: 'Mahkemenin veya onaylı bir anlaşmanın belirlediği ödemeler',
      not_allowed: 'Ayrıca talep ettiğiniz çocuk',
    },
    pt_domestic: {
      title: 'Ev çalışanı',
      allowed: 'Sosyal Güvenlik’e bildirdiğiniz ücret',
      not_allowed: 'Bildirilmemiş ücret',
    },
    pt_donations: {
      title: 'Bağışlar',
      allowed: 'Sosyal ve kültürel kuruluşlara verilen para',
      not_allowed: 'Mallar\nKanunda adı geçmeyen kuruluşlar',
    },
    pt_disability_education: {
      title: 'Engelli eğitimi',
      allowed: 'Sizin veya çocuğunuzun okulu ve rehabilitasyonu, %60’tan itibaren',
      not_allowed: 'Bir hibenin ödediği tutar',
    },
    pt_union: {
      title: 'Sendika aidatları',
      allowed: 'Bir sendikaya üyelik',
      not_allowed: 'Bir meslek odasının ücretleri',
    },
    pt_order: {
      title: 'Meslek odası',
      allowed: 'Mesleğinizin gerektirdiği ücretler, sabit indirimi aştığında',
      not_allowed: 'Gönüllü dernekler',
    },
    pt_self_social: {
      title: 'İşletmeniz için sosyal güvenlik',
      allowed: 'Kendi primleriniz, hasılatınızın onda birini aşan kısım için',
      not_allowed: 'Ücretinizden kesilen primler',
    },
    id_free: {
      title: 'Vergisiz tutar (PTKP)',
      allowed: 'Siz, eşiniz ve en fazla üç bakmakla yükümlü olunan kişi',
    },
    id_job: {
      title: 'İş gideri',
      allowed: 'Sürekli işi olan herkes (biaya jabatan)',
    },
    id_pension: {
      title: 'JHT ve JP',
      allowed: 'BPA1 formunuzda, her iki BPJS Ketenagakerjaan priminin kendi payınız',
      not_allowed: 'BPJS Kesehatan\nİşvereninizin payı',
    },
    id_own_pension: {
      title: 'Kendinizin ödediği emeklilik',
      allowed: 'Ruhsatlı bir emeklilik fonuna (DPLK) ücretinize bağlı ödemeler',
      not_allowed: 'Hayat sigortası\nBPA1 formunuzun zaten gösterdiği tutar',
    },
    id_zakat: {
      title: 'Zekât',
      allowed:
        'BAZNAS veya listedeki bir LAZ aracılığıyla gelir veya servet zekâtı, makbuzla\nDininizin gerektirdiğinden fazlası değil',
      not_allowed:
        'Infak ve sedekah\nDoğrudan kişilere verilen veya BPA1 formunuzda zaten bulunan zekât',
    },
    id_religious: {
      title: 'Zorunlu dini bağışlar',
      allowed: 'DJP’nin listesindeki Hristiyan, Katolik, Budist, Hindu veya Konfüçyüsçü kuruluşlar',
      not_allowed: 'Gönüllü bağışlar\nListede olmayan kuruluşlar',
    },
    ph_pera: {
      title: 'PERA',
      allowed: 'Bu yıl kullandığınız PERA belgesindeki (Form 2337) yatırımlar',
      not_allowed: 'Pag-IBIG MP2\nOlağan fonlar ve sigorta',
    },
    ph_bonus: {
      title: '13. ay maaşı ve primler',
      allowed: '13. ay maaşı, primler ve diğer yardımlar, vergisiz sınıra kadar',
      not_allowed: 'Olağan ücretiniz',
    },
    ph_contributions: {
      title: 'SSS, PhilHealth ve Pag-IBIG',
      allowed: 'Kendi zorunlu primleriniz veya devlette GSIS',
      not_allowed: 'MP2 ve diğer gönüllü tasarruflar\nİşvereninizin payı',
    },
    ph_union: {
      title: 'Sendika aidatları',
      allowed: 'Ücretinizden kesilen aidatlar',
      not_allowed: 'Meslek kuruluşlarının ücretleri',
    },
    ph_small_benefits: {
      title: 'Küçük yardımlar',
      allowed: 'BIR’in sınırları içinde pirinç, üniforma, sağlık ve benzeri yardımlar (de minimis)',
      not_allowed: 'Bu sınırların üzerindeki tutar',
    },
    ph_donations: {
      title: 'Bağışlar',
      allowed: 'Bir işletmeden, akredite hayır kurumları, kiliseler ve okullar',
      not_allowed: 'Kişilere yapılan bağışlar\nAkreditasyonu olmayan gruplar',
    },
    ph_standard: {
      title: 'Standart indirim',
      allowed: 'Satışlarınızın makbuzsuz sabit bir oranı',
    },
    ph_flat_free: {
      title: 'Vergisiz satışlar',
      allowed: '%8 orana tabi, maaşı olmayan herkes',
    },
    pl_costs: {
      title: 'Çalışan giderleri',
      allowed: 'İşi olan herkes\nBaşka bir kentte yaşıyorsanız daha fazla',
    },
    pl_free_pay: {
      title: 'Vergiden muaf ücret',
      allowed:
        'İş veya hizmet sözleşmesinden (mandat) ücret, yıllık sınıra kadar\nİşletme geliri de, 26 yaş altı hariç',
    },
    pl_child_relief: {
      title: 'Çocuk indirimi',
      allowed:
        'Her çocuk, üçüncüden itibaren daha fazla\nKullanılmayan kısım, primlerinize kadar ödenir',
    },
    pl_social: {
      title: 'Sosyal sigorta primleri',
      allowed: 'Kendi payınız, PIT-11 belgenizde',
      not_allowed: 'İşvereninizin payı\n%9 sağlık primi',
    },
    pl_own_social: {
      title: 'İşletmeniz için sosyal güvenlik',
      allowed: 'Kendiniz için ZUS primleri',
      not_allowed: 'Personeliniz için primler: bunlar giderdir',
    },
    pl_own_health: {
      title: 'Sağlık primleri',
      allowed: 'Kendi ZUS ödemelerinizin sağlık kısmı',
      not_allowed: 'Özel sağlık teminatı',
    },
    pl_author: {
      title: 'Yazar giderleri',
      allowed:
        'Yaratıcı çalışma için PIT-11 formunuzdaki yüzde elli gider\nVergiden muaf ücretle birlikte tek sınır',
      not_allowed: 'Telif haklarının devredilmediği çalışma',
    },
    pl_tickets: {
      title: 'Dönemlik biletler',
      allowed: 'İş için adı yazılı otobüs, tren veya şehir kartları, götürü tutardan pahalıysa',
      not_allowed: 'Yakıt ve tek biniş biletleri',
    },
    pl_union: {
      title: 'Sendika aidatları',
      allowed: 'Doğrudan veya ücretinizden ödenen sendika aidatları',
      not_allowed: 'Diğer kuruluşlara aidatlar',
    },
    pl_ikze: {
      title: 'IKZE',
      allowed: 'Kendi IKZE emeklilik hesabınıza yaptığınız ödemeler',
      not_allowed: 'IKE ve PPK',
    },
    pl_internet: {
      title: 'İnternet',
      allowed: 'Faturada ev veya mobil internet\nArdışık iki yılda, ömürde bir kez',
      not_allowed: 'Modem ve kurulum',
    },
    pl_thermo: {
      title: 'Evde enerji işleri',
      allowed:
        'Sahibi olduğunuz evde yalıtım, pencere, ısı pompası veya güneş panelleri\nKişi başına toplam 53.000 zł, her yıl için değil',
      not_allowed: 'Gaz kazanları ve klimalar\nBir desteğin ödediği tutar',
    },
    pl_rehab: {
      title: 'Engellilik giderleri',
      allowed:
        'Terapi, rehabilitasyon konaklamaları ve tıbbi cihazlar\nAraç kullanımı, rehber, yardımcı köpek ve inkontinans ürünleri: her biri için en fazla 2.280 zł',
      not_allowed: 'Ev aletleri\nGeri ödenen giderler',
    },
    pl_medicines: {
      title: 'Engelli için ilaç',
      allowed: 'Uzmanın önerdiği ilaç: her ayın 100 zł’yi aşan kısmını girin',
      not_allowed: 'Uzman tavsiyesi olmayan ilaç',
    },
    pl_mortgage: {
      title: 'Eski konut kredisi faizi',
      allowed: '2002 ile 2006 arasında alınan kredi',
      not_allowed:
        '2007’den itibaren krediler\nKredinin anapara ödemeleri\nKredinin, evinizin tamamlandığı yılın sınırını aşan kısmı',
    },
    pl_donations: {
      title: 'Bağışlar',
      allowed:
        'Hayır kurumlarına ve cemaatlere havaleler\nBağışlanan kan: litre başına 130 zł, 2027’den itibaren 260 zł',
      not_allowed: 'Nakit ve kişilere hediyeler',
    },
    pl_church_care: {
      title: 'Kilisenin hayır çalışmaları',
      allowed: 'Bir kilisenin bakım çalışmaları için, kullanım raporuyla bağışlar',
      not_allowed: 'İbadet için bağışlar',
    },
    se_capital: {
      title: 'Faiz, temettü ve kazançlar',
      allowed: 'Banka faizi, temettüler ve satış kazançları',
      not_allowed: 'Bir ISK hesabı: yalnızca yıllık standart geliri sayılır',
    },
    se_basic: {
      title: 'Temel indirim',
      allowed: 'Geliri olan herkes\nYaşlılar için daha fazla',
    },
    se_job: {
      title: 'İş vergi indirimi',
      allowed: 'Çalışmadan ücret veya kazanç',
    },
    se_pension_fee: {
      title: 'Emeklilik primi vergi indirimi',
      allowed: 'Ödediğiniz emeklilik priminin tamamı',
    },
    se_earned: {
      title: 'Kazanılan gelir vergi indirimi',
      allowed: 'Küçük bir yıllık tutarı aşan gelir',
    },
    se_region: {
      title: 'Bölgesel indirim',
      allowed: 'Kuzeydeki ve iç bölgelerdeki belediyeler',
    },
    se_travel: {
      title: 'İşe gidiş geliş',
      allowed: 'Dönemlik biletler veya günde iki saat kazandırıyorsa kendi arabanız',
      not_allowed: 'Evde geçen günler\nOtopark',
    },
    se_work_costs: {
      title: 'Diğer iş giderleri',
      allowed: 'Mesleğinizin gerektirdiği aletler, koruyucu kıyafetler ve ruhsatlar',
      not_allowed: 'Sıradan kıyafetler, bir masa veya telefon\nİşvereninizin sağladıkları',
    },
    se_away: {
      title: 'Evden uzakta çalışma',
      allowed:
        '50 km’den uzak bir iş yerinde kira ve ilk ay için yemek\nHaftada bir eve dönüş yolculuğu',
      not_allowed: 'Ailenizin ziyaretleri',
    },
    se_business_trips: {
      title: 'İş seyahatleri',
      allowed: 'Kendi arabanız ve geceleme yapılan günler',
      not_allowed: 'İşvereninizin ödediği seyahatler',
    },
    se_pension: {
      title: 'Emeklilik tasarrufu',
      allowed: 'Kendi emeklilik poliçeniz veya IPS hesabınız',
      not_allowed:
        'ISK’deki birikim\nİşyeri sizin için emekli aylığına ödeme yaptığında, işletme kârınızın bir payından fazlası',
    },
    se_support: {
      title: 'Eski eşe destek',
      allowed: 'Anlaşmayla veya mahkemece belirlenen düzenli nafaka',
      not_allowed: 'Çocuk nafakası',
    },
    se_interest: {
      title: 'Kredi faizi',
      allowed:
        'Mortgage, teminatlı taşıt kredisi veya borsada işlem gören hisseler karşılığı kredi',
      not_allowed: 'Teminatsız krediler\nÖğrenim kredileri',
    },
    se_unemployment: {
      title: 'İşsizlik fonu',
      allowed: 'a-kassa’nıza ödenen ücret',
      not_allowed: 'Sendika aidatları ve gelir sigortası',
    },
    se_gifts: {
      title: 'Bağışlar',
      allowed:
        'Skatteverket’in onayladığı bir hayır kurumuna, her seferinde en az 200 kr ve yılda en az 2.000 kr',
      not_allowed: 'Mallar\nOnaylanmamış kuruluşlar',
    },
    se_rut: {
      title: 'Ev hizmetleri (RUT)',
      allowed: 'Temizlik, bahçe işleri, taşınma ve çocuk bakımı için işçilik',
      not_allowed: 'Malzemeler ve yol giderleri\nNakit',
    },
    se_rot: {
      title: 'Ev onarımı (ROT)',
      allowed: 'Sahibi olduğunuz evin onarım ve ek yapıları için işçilik',
      not_allowed: 'Malzemeler\nKiraladığınız ev',
    },
    se_solar: {
      title: 'Güneş panelleri',
      allowed: 'Sahibi olduğunuz evdeki paneller için işçilik ve malzeme',
      not_allowed: 'Yeni bir sigorta kutusu',
    },
    se_charger: {
      title: 'Batarya ve şarj noktası',
      allowed: 'Güneş paneliyle birlikte batarya veya araç şarj cihazı için işçilik ve malzeme',
      not_allowed: 'Güneş paneli olmayan batarya',
    },
    no_savings: {
      title: 'Alınan faiz',
      allowed: 'Banka mevduatı faizi, beyannamenizde önceden doldurulmuş',
      not_allowed: 'Ödediğiniz faiz',
    },
    no_dividends: {
      title: 'Temettüler ve hisse kazançları',
      allowed: 'Temettüler ve kazançlar, zararlar ve koruma indirimi (skjermingsfradrag) düşülerek',
      not_allowed: 'Çekmediğiniz hisse tasarruf hesabındaki fonlar',
    },
    no_allowance: {
      title: 'Kişisel indirim',
      allowed: 'Norveç’te yaşayan herkes',
    },
    no_flat: {
      title: 'Asgari indirim',
      allowed: 'Gerçek iş giderleri yerine ücretin veya emekli aylığının bir oranı',
    },
    no_north: {
      title: 'Kuzey indirimi',
      allowed: 'Finnmark ve Nord-Troms, daha düşük oranla birlikte',
    },
    no_young: {
      title: 'Gençler için iş indirimi',
      allowed: 'Deneme için kura ile seçilen gençler, daha yüksek maaşta daha az',
    },
    no_pension: {
      title: 'Emekli aylığı vergi indirimi',
      allowed: 'Devlet yaşlılık aylığı; arttıkça azalır',
    },
    no_interest: {
      title: 'Kredi faizi',
      allowed:
        'Mortgage, öğrenim, taşıt ve tüketici kredileri ve konut kooperatifi kredisindeki payınız',
      not_allowed: 'Kredinin anapara ödemeleri\nBorç tahsil ücretleri',
    },
    no_childcare: {
      title: 'Çocuk bakımı',
      allowed: 'Anaokulu, okul çıkışı bakım veya çocuk bakıcısı',
      not_allowed: 'Yemekler\nSpor ve tatil kampları',
    },
    no_ips: {
      title: 'Emeklilik tasarrufu (IPS)',
      allowed: '31 Aralık’a kadar kendi IPS hesabınıza yaptığınız ödemeler',
      not_allowed: 'Olağan fon ve hisse hesapları',
    },
    no_donations: {
      title: 'Bağışlar',
      allowed: 'Onaylı bir kuruluşa verilen para, yıl içinde birine en az 500 kr',
      not_allowed: 'Mallar\nKuruluşun bildirmediği bağışlar',
    },
    no_work_costs: {
      title: 'Gerçek iş giderleri',
      allowed: 'Aletler, iş kıyafetleri, ev ofisi veya iş için taşınma, asgari indirimi aştığında',
      not_allowed: 'Yeni bir diploma için eğitim\nKendi satırı olan işe gidiş geliş',
    },
    no_union: {
      title: 'Sendika aidatları',
      allowed: 'Toplu sözleşmesi olan bir sendikaya aidatlar',
      not_allowed: 'İkinci sendika için ikinci bir sınır',
    },
    no_travel: {
      title: 'İşe gidiş geliş ve eve ziyaretler',
      allowed:
        'Herhangi bir ulaşımla en kısa yol\nGünde iki saat kazandıran araba için yılda 3.300 kr’yi aşan geçiş ve feribot ücretleri',
      not_allowed: 'Otopark\nTek yönde 2,5 km’den az',
    },
    no_lodging: {
      title: 'İş için evden uzakta kalma',
      allowed:
        'İş için geceleme yaptığınız yerde kira ve elektrik\nYemek, yalnızca yemek pişiremediğiniz yerlerde',
      not_allowed: 'İşvereninizin karşıladığı tutar\nAynı yerde 24 aydan fazla',
    },
    no_work_pension: {
      title: 'İş yeri emekli aylığı',
      allowed: 'Ücretinizden kesilen kendi payınız',
      not_allowed: 'İşvereninizin ödediği tutar',
    },
    no_bsu: {
      title: 'Ev tasarrufu (BSU)',
      allowed:
        '33 yaşına girdiğiniz yıla kadar, 31 Aralık’a kadar yatırılanlar, toplamda en fazla 300.000 kr',
      not_allowed: 'Ev sahibi olduğunuz bir yıl\nHesabın kazandığı faiz',
    },
    dk_savings: {
      title: 'Alınan faiz',
      allowed: 'Bankalardan ve verdiğiniz borçlardan faiz',
      not_allowed: 'Kendi satırı olan temettüler',
    },
    dk_dividends: {
      title: 'Temettüler ve hisse kazançları',
      allowed: 'Hisselerden temettüler ve kazançlar',
      not_allowed: 'Kendi vergisi olan bir aktiesparekonto',
    },
    dk_personal: {
      title: 'Kişisel indirim',
      allowed:
        'Herkes; kullanmadığınız kısım eşinize geçer\nEşinizin kullanmadığı kısım burada hesaba katılmaz',
    },
    dk_employment: {
      title: 'Çalışma indirimi',
      allowed: 'Çalışan herkes, ücret ve emekli aylığından hesaplanır',
    },
    dk_job: {
      title: 'İş indirimi',
      allowed: 'Yıllık bir tutarın üzerinde çalışan herkes',
    },
    dk_single_parent: {
      title: 'Tek ebeveyn indirimi',
      allowed: 'Çalışan tek ebeveynler',
    },
    dk_senior: {
      title: 'Kıdemli indirimi',
      allowed: 'Emeklilik yaşından önceki son yıllarda çalışanlar',
    },
    dk_pension_extra: {
      title: 'Ek emeklilik indirimi',
      allowed: 'Sizin ve işinizin emekli aylığına ödediklerinin bir kısmı',
    },
    dk_commute_extra: {
      title: 'Ek işe gidiş geliş indirimi',
      allowed: 'Düşük gelirler, işe gidiş geliş indiriminin üstüne',
    },
    dk_interest_relief: {
      title: 'Faiz indirimi',
      allowed: 'Ödediğiniz net faiz, yıllık sınıra kadar',
    },
    dk_green: {
      title: 'Yeşil çek',
      allowed: 'İki çocuğa kadar çocuklar ve emekliler, düşük gelirliler',
    },
    dk_pension: {
      title: 'Özel emeklilik (ratepension)',
      allowed: 'Bir ratepension’a kendi ödemeleriniz',
      not_allowed:
        'Aldersopsparing\nMaaşınızın zaten ödediği kısım: oradaki ratepension aynı sınırı kullanır',
    },
    dk_interest: {
      title: 'Kredi faizi',
      allowed: 'Mortgage, banka, kart ve öğrenim kredileri',
      not_allowed: 'Kredinin anapara ödemeleri\nVergi borcu faizi',
    },
    dk_commuting: {
      title: 'İşe gidiş geliş',
      allowed:
        'İşteki her gün, gidiş dönüş 24 km’nin üzerinde, her türlü ulaşımla\nGünde 120 km’nin üzerinde, kilometrenin yarısını girin\nUzak bir belediyede tüm kilometreler sayılır, 3,51 kr üzerinden (2027’den itibaren 2,70)',
      not_allowed: 'Evde geçen veya hasta olduğunuz günler\nŞirket aracı',
    },
    dk_union: {
      title: 'Sendika aidatları',
      allowed: 'Sendikanızın bildirdiği olağan aidatlar',
      not_allowed: 'Bir a-kasse’ye giden kısım',
    },
    dk_akasse: {
      title: 'İşsizlik sigortası',
      allowed: 'A-kasse, efterløn ve fleksydelse',
      not_allowed: 'Sendika aidatları',
    },
    dk_services: {
      title: 'Evde yardım',
      allowed: 'Dijital ödenen temizlik, evde çocuk bakımı veya bahçe işleri için işçilik',
      not_allowed: 'Malzemeler\nNakit',
    },
    dk_renovation: {
      title: 'Yeşil tadilat',
      allowed:
        'KDV mükellefi bir firma tarafından yapılan yalıtım, pencere veya ısı pompası için işçilik',
      not_allowed: 'Malzemeler ve yeni inşaat\nKamu desteği alan işler',
    },
    dk_exercise: {
      title: 'Egzersiz ve müzik dersleri',
      allowed: '30 yaş ve üzeriyseniz ticari bir spor salonu, yoga veya müzik dersleri',
      not_allowed: 'Spor kulüpleri\nDestekli akşam kursları',
    },
    dk_work_costs: {
      title: 'Diğer iş giderleri',
      allowed: 'Becerilerinizi güncel tutan kurslar ve mesleki kitaplar',
      not_allowed: 'Sıradan kıyafetler ve yiyecek\nİleri eğitim',
    },
    dk_travel: {
      title: 'İş seyahati ve ikinci hane',
      allowed: 'Geçici bir iş yerinde 24 saat veya daha uzun süre için yemek ve konaklama',
      not_allowed: 'Günübirlik geziler\nİşvereninizin karşıladığı tutar',
    },
    dk_child_support: {
      title: 'Çocuk nafakası',
      allowed: 'Yazılı anlaşma gereği ödemeler, aylık tutarı aşan kısım için',
      not_allowed: 'Sizin adınıza kayıtlı çocuk',
    },
    dk_spouse_support: {
      title: 'Eski eşe destek',
      allowed: 'Ayrılık veya boşanmadan sonraki ödemeler',
      not_allowed: 'Birlikte yaşarken yapılan ödemeler',
    },
    dk_charity: {
      title: 'Bağışlar',
      allowed: 'CPR numaranızı alan onaylı hayır kurumları ve inanç grupları',
      not_allowed: 'Üyelik aidatları\nSatın almalar',
    },
    tr_contributions: {
      title: 'Sosyal güvenlik primleri',
      allowed: 'Ücreti olan herkes, yıllık tavana göre',
    },
    tr_minimum_wage: {
      title: 'Asgari ücret istisnası',
      allowed: 'Asgari ücrete isabet eden vergi, ücretli herkes için',
    },
    tr_disability: {
      title: 'Engellilik indirimi',
      allowed:
        'Derecesine göre, sizin veya bakmakla yükümlü olduğunuz biri için\nSerbest meslek için de, ancak bilanço esasına göre defter tutan tacir için değil',
    },
    tr_rent_free: {
      title: 'Vergiden istisna konut kirası',
      allowed:
        'Kiraya verdiğiniz evlerden gelen kira, hepsi için yılda tek bir tutar: bu tutara kadar beyan etmezsiniz\nDükkân veya ofis için değil',
    },
    tr_rent_costs: {
      title: 'Kira götürü gideri',
      allowed: 'Makbuz olmadan kiranın sabit bir oranı',
    },
    tr_insurance: {
      title: 'Sağlık ve şahıs sigortası',
      allowed: 'Sizin, eşinizin ve çocuklarınızın sağlık, kaza, ölüm veya maluliyet teminatı',
      not_allowed: 'Bireysel emeklilik (BES)\nGelecek yıl için teminat',
    },
    tr_life: {
      title: 'Tasarruflu hayat sigortası',
      allowed: 'Sizin, eşinizin ve çocuklarınızın primleri',
      not_allowed: 'Bireysel emeklilik (BES)',
    },
    tr_union: {
      title: 'Sendika aidatı',
      allowed: 'Maaş bordronuzdaki aidat veya sendika makbuzu',
      not_allowed: 'Diğer derneklerin ücretleri',
    },
    tr_education: {
      title: 'Eğitim harcamaları',
      allowed:
        'Özel okul, kreş, kurs, kitap ve okul servisi, faturayla\nSiz, eşiniz ve 18 yaşını (öğrenciyse 25) doldurmamış çocuklarınız için',
      not_allowed: 'Devlet ve vakıf üniversitesi ücretleri\nYurt dışındaki okullar',
    },
    tr_health: {
      title: 'Sağlık harcamaları',
      allowed:
        'Muayene, tetkik, ameliyat, ilaç, gözlük ve lens, faturayla\nSiz, eşiniz ve 18 yaşını (öğrenciyse 25) doldurmamış çocuklarınız için',
      not_allowed: 'Yurt dışında tedavi',
    },
    tr_donations: {
      title: 'Bağış ve yardımlar',
      allowed: 'Kamu kurumları, kamu yararına dernekler ve vergi muafiyeti olan vakıflar',
      not_allowed: 'Diğer dernekler\nKişilere yapılan bağışlar',
    },
    tr_donations_full: {
      title: 'Sınırsız bağışlar',
      allowed:
        'Kızılay’a, Yeşilay’a veya Darülaceze’ye nakit\nDevlet okulları, hastaneleri ve AFAD kampanyaları',
      not_allowed: 'Özel okullar ve klinikler\nÖzel kampanyalar',
    },
    tr_bagkur: {
      title: 'Bağ-Kur primi',
      allowed: 'Yıl içinde kendiniz için ödediğiniz primler',
      not_allowed: 'Hâlâ ödenmesi gereken primler',
    },
    tr_export: {
      title: 'Yurt dışına hizmet indirimi',
      allowed:
        'Yurt dışındaki bir müşteri için yazılım, tasarım, mühendislik veya veri işinden elde edilen, zamanında Türkiye’ye getirilen kazanç',
      not_allowed: 'Türkiye’de yararlanılan hizmetler',
    },
    ua_rent: {
      title: 'Alınan kira',
      allowed: 'Bir ev veya başka bir bina kirası, %5 vergilendirilir',
      not_allowed:
        'Arazi, %18 vergilendirilir: diğer gelir altına girin\nVergiyi zaten kesen bir şirketten veya şahıs işletmesinden gelen kira',
    },
    ua_rent_before: {
      title: '23 Ekim 2026’dan önceki kira',
      allowed: 'Eski oran geçerliyken alınan taşınmaz kirası',
      not_allowed: 'O tarihten sonra alınan kira',
    },
    ua_benefit: {
      title: 'Sosyal vergi avantajı (ПСП)',
      allowed: 'İşvereninizin her ay vergilendirmediği tutar, gelir belgenizde',
      not_allowed: 'Aynı anda iki işveren',
    },
    ua_education: {
      title: 'Eğitim',
      allowed:
        'Ukrayna’daki anaokulu, okul, müzik veya spor okulu, meslek okulu veya üniversite ücretleri\nSizin, eşinizin, ebeveynlerinizin, çocuklarınızın veya bakımınızdaki bir çocuğun',
      not_allowed: 'Yurt dışındaki okullar\nYurtlar',
    },
    ua_mortgage: {
      title: 'İpotek kredisi faizi',
      allowed: 'Ana konutunuzun kredisinin faizi; 100 m²’nin üzerinde yalnızca 100 m²’lik kısım',
      not_allowed: 'Kredinin anapara ödemeleri\nİkinci ev\nOnuncu yıldan sonra',
    },
    ua_life: {
      title: 'Hayat sigortası ve emeklilik katkıları',
      allowed:
        'Beş yıl veya daha uzun süreli kendi hayat poliçeniz, bir emeklilik fonu veya emeklilik mevduatı',
      not_allowed: 'Sağlık, araç veya seyahat sigortası\nTeminatsız aylar: sınır aya göre işler',
    },
    ua_life_family: {
      title: 'Ailenin hayat sigortası ve emeklilik katkıları',
      allowed: 'Eşiniz, anne babanız veya çocuklarınız için poliçeler ve emeklilik ödemeleri',
      not_allowed: 'Sağlık, araç veya seyahat sigortası\nTeminatsız aylar: sınır aya göre işler',
    },
    ua_rent_home: {
      title: 'Kira',
      allowed: 'Düzgün bir sözleşmeyle kiraladığınız ev',
      not_allowed: 'Devletin size konut için ödeme yaptığı durumlar',
    },
    ua_housing: {
      title: 'Uygun fiyatlı konut',
      allowed: 'Devletin uygun fiyatlı konut programı kapsamındaki bir evin giderleri',
      not_allowed: 'Yalnızca faizin sayıldığı єОселя\nSıradan bir ev alımı',
    },
    ua_fertility: {
      title: 'Kısırlık tedavisi',
      allowed: 'Yardımcı üreme, adınıza düzenlenmiş fişlerle',
      not_allowed: 'İlaç ve diğer tedaviler',
    },
    ua_adoption: {
      title: 'Evlat edinme',
      allowed: 'Evlat edinme için devlet hizmetleri ve harçlar',
      not_allowed: 'Diğer giderler',
    },
    ua_vehicle: {
      title: 'Araç dönüşümü',
      allowed: 'Gaza veya biyoyakıta çevrilen kendi arabanız',
      not_allowed: 'Elektrikli dönüşüm\nAraba satın alma veya onarma',
    },
    ua_donations: {
      title: 'Bağışlar',
      allowed: 'Kâr amacı gütmeyen kuruluşlar sicilindeki bir kuruluşa para veya mal',
      not_allowed: 'Gönüllülerin kişisel kartları\nUNITED24 ve Ulusal Banka hesapları',
    },
    br_flat: {
      title: 'Götürü indirim',
      allowed: 'Herkes, diğer tüm indirimlerin yerine',
    },
    br_dependants: {
      title: 'Bakmakla yükümlü olunanlar',
      allowed: 'Bakmakta olduğunuz her kişi, ayrıntılı yöntemde',
    },
    br_senior: {
      title: '65 yaşından itibaren emekli aylığı',
      allowed: '65 yaşına girdiğiniz aydan itibaren her emekli aylığının bir kısmı',
    },
    br_reduction: {
      title: 'Düşük gelirler için indirim',
      allowed: 'Düşük gelirler; yıllık sınırın altında verginin tamamı',
    },
    br_inss: {
      title: 'INSS',
      allowed: 'Maaşınızdan kesilen veya kendinizin ödediği sosyal güvenlik',
      not_allowed: '13. maaş üzerinden INSS\nEv çalışanının INSS’i',
    },
    br_health: {
      title: 'Sağlık',
      allowed:
        'Doktor, diş hekimi, psikolog, hastane, tahlil ve sağlık planları; sizin ve bakmakla yükümlü olduklarınız için',
      not_allowed: 'Hastane faturası dışındaki ilaç ve aşılar\nBir planın geri ödediği tutar',
    },
    br_education: {
      title: 'Eğitim',
      allowed:
        'Okul, üniversite, teknik ve lisansüstü ücretleri; sizin ve bakmakla yükümlü olduklarınız için',
      not_allowed: 'Dil, müzik ve spor dersleri\nKitaplar, üniformalar ve sınav kursları',
    },
    br_pension: {
      title: 'Özel emeklilik (PGBL)',
      allowed:
        'PGBL’e veya işyerindeki bir planın kendi payınıza yapılan ödemeler\nYalnızca INSS’e veya bir kamu görevlileri sistemine de ödüyorsanız ya da aylığını alıyorsanız',
      not_allowed: 'VGBL\nİşvereninizin payı',
    },
    br_alimony: {
      title: 'Nafaka',
      allowed: 'Mahkemenin veya resmî senedin belirlediği tutar',
      not_allowed: 'Gönüllü ödemeler\nBakmakla yükümlü olunan kişi olarak da talep ettiğiniz çocuk',
    },
    br_funds: {
      title: 'Çocuk ve yaşlı fonları, kültür',
      allowed: 'Çocuklar ve yaşlılar için resmî fonlar\nOnaylı kültür ve geri dönüşüm projeleri',
      not_allowed:
        'Doğrudan bir hayır kurumuna bağışlar\nSiyasi partiler\n26. maddeye göre Rouanet projeleri, bunlar kısmen sayılır',
    },
    br_sport: {
      title: 'Spor projeleri',
      allowed: 'Spor Bakanlığı’nın onayladığı projeler',
      not_allowed: 'Kulüp üyeliği',
    },
    mx_exempt: {
      title: 'Muaf ücret',
      allowed: 'Noel ikramiyesinin, tatil primi, kâr payı ve fazla mesainin muaf kısmı',
      not_allowed: 'Olağan ücretiniz',
    },
    mx_blind: {
      title: 'Kiradan götürü %35 indirim',
      allowed: 'Gerçek giderleri talep etmeyen herkes',
    },
    mx_dividends: {
      title: 'Temettüler',
      allowed:
        'Meksika şirketlerinin temettüleri\nBir %10 daha kesin olarak kesilir: dahil etmeyin',
      not_allowed: 'Borsada işlem gören hisselerin kazancı, ayrı vergilendirilir',
    },
    mx_predial: {
      title: 'Emlak vergisi',
      allowed: 'Kiraya verdiğiniz taşınmazın predial vergisi',
      not_allowed: 'Diğer giderler: götürü %35 bunları kapsar',
    },
    mx_medical: {
      title: 'Sağlık giderleri',
      allowed:
        'Doktorlar, diş hekimleri, psikologlar, diyetisyenler, hastaneler ve tetkikler, CFDI ile\nSizin, eşinizin, anne babanızın, çocuklarınızın veya torunlarınızın',
      not_allowed: 'Eczaneden ilaç\nSigortacının ödediği tutar',
    },
    mx_glasses: {
      title: 'Gözlük',
      allowed: 'Camları CFDI’da belirtilen numaralı gözlükler',
      not_allowed: 'Güneş gözlükleri',
    },
    mx_insurance: {
      title: 'Sağlık sigortası',
      allowed:
        'Siz, eşiniz, anne babanız, çocuklarınız veya torunlarınız için sağlık teminatı primleri',
      not_allowed: 'Hayat ve araç sigortası',
    },
    mx_mortgage: {
      title: 'Mortgage faizi',
      allowed: 'Kredi verenin yıllık ekstresindeki gerçek faiz',
      not_allowed:
        'Anapara ödemeleri ve nominal faiz\nKiraya verdiğiniz ev\nKredinin 750.000 UDIS’i aşan kısmı, yaklaşık 6,5 milyon peso',
    },
    mx_bus: {
      title: 'Okul servisi',
      allowed:
        'Çocuğunuzun veya torununuzun okulunun her öğrenci için zorunlu tuttuğu ücretli servis',
      not_allowed: 'İsteğe bağlı ulaşım ve benzin',
    },
    mx_funeral: {
      title: 'Cenaze',
      allowed:
        'Eşinizin, anne babanızın, büyükanne veya büyükbabanızın, çocuğunuzun veya torununuzun cenazesi',
      not_allowed: 'Kullanımdan önce ödenen planlar',
    },
    mx_donations: {
      title: 'Bağışlar',
      allowed:
        'SAT’ın listesindeki kuruluşlar (donatarias autorizadas)\nSınır geçen yılın gelirine bağlıdır; burada bu yılın geliri onun yerine kullanılır',
      not_allowed: 'Kişilere yapılan bağışlar',
    },
    mx_tuition: {
      title: 'Özel okul',
      allowed:
        'RVOE’si olan bir okulda preescolar’dan bachillerato’ya aylık ücretler\nYıl içinde kademe değiştiren çocuk: daha yüksek olan sınır',
      not_allowed: 'Kayıt, kitaplar ve üniformalar\nÜniversite',
    },
    mx_retirement: {
      title: 'Emeklilik tasarrufu',
      allowed: 'Afore’nizdeki uzun vadeli gönüllü birikim veya kişisel emeklilik planı',
      not_allowed: 'İşvereninizin ödemeleri\n65 yaşından önce çekebileceğiniz birikim',
    },
    mx_savings: {
      title: 'Özel tasarruf hesapları',
      allowed: '185. madde kapsamındaki hesaplar, sigortalar veya fonlar',
      not_allowed: 'Olağan tasarruflar',
    },
    mx_disability: {
      title: 'Engellilik giderleri',
      allowed: '%50 veya daha fazla raporla tedavi, hemşirelik ve cihazlar',
      not_allowed: 'Engelliliği belirtmeyen faturalar',
    },
    in_standard: {
      title: 'Standart indirim',
      allowed: 'Maaşı veya emekli aylığı olan herkes',
    },
    in_repairs: {
      title: 'Kiranın yüzde otuzu',
      allowed: 'Ev kiraya veren herkes, onarım ve sigorta için',
    },
    in_disability: {
      title: 'Engellilik',
      allowed: 'Siz, raporla',
    },
    in_dependant_care: {
      title: 'Engelli akrabanın bakımı',
      allowed:
        'Ödediğiniz tedavi, hemşirelik, eğitim ve rehabilitasyon\nOnlar için onaylı bir sigorta planı',
      not_allowed: 'Raporu olmayan veya kendisi için indirim talep eden akraba',
    },
    in_first_home_loan: {
      title: 'İlk ev için ek faiz',
      allowed:
        'Konut kredisi faizi sınırını aşan faiz, Nisan 2019 ile Mart 2022 arasında onaylanan kredide\nİlk eviniz, damga vergisine esas değeri en fazla ₹45 lakh',
      not_allowed: 'Daha sonra onaylanan krediler',
    },
    in_vehicle_loan: {
      title: 'Elektrikli araç kredisi',
      allowed: 'Nisan 2019 ile Mart 2023 arasında onaylanan kredinin faizi',
      not_allowed: 'Kredinin anapara ödemeleri\nDaha sonra onaylanan krediler',
    },
    in_rebate: {
      title: 'Vergi iadesi',
      allowed: 'Düşük gelirler: yıllık sınırın altında vergi yok, yeni rejimde sınır daha yüksek',
    },
    in_savings: {
      title: 'Tasarruf ve sigorta (80C)',
      allowed:
        'EPF, PPF, ELSS, NSC, Sukanya ve 5 yıllık vergi tasarrufu mevduatı\nHayat sigortası, iki çocuğun öğrenim ücreti, konut kredisi anaparası',
      not_allowed: 'İşvereninizin EPF payı\nAnne babanız için hayat sigortası',
    },
    in_rent: {
      title: 'Kira',
      allowed:
        'Kiraladığınız ve oturduğunuz ev, kira makbuzlarıyla\nEvin sahibi olan anne baba için ödenen kira',
      not_allowed:
        'Sahibi olduğunuz ev veya eşinizin ya da çocuğunuzun sahibi olduğu ve sizin oturduğunuz ev\n₹1 lakh’ın üzerindeki kirada ev sahibinin PAN numarası eksik',
    },
    in_health: {
      title: 'Sağlık sigortası',
      allowed:
        'Sizin, eşinizin ve çocuklarınızın primleri, nakit olmayan\nSağlık kontrolleri, ₹5.000’e kadar\nSigortası olmayan 60 yaşında veya daha büyük birinin tıbbi masrafları',
      not_allowed: 'İşvereninizin ödediği teminat\nEş tarafı anne babası, kardeşler',
    },
    in_health_parents: {
      title: 'Anne baba için sağlık sigortası',
      allowed:
        'Ebeveynlerinizin primleri, nakit olmayan\nSigortası olmayan 60 yaşında veya daha büyük bir ebeveynin tıbbi masrafları',
      not_allowed: 'Eş tarafı anne babası',
    },
    in_home_loan: {
      title: 'Konut kredisi faizi',
      allowed: 'Oturduğunuz evin faizi, ev tamamlandıktan sonra',
      not_allowed:
        'Kredinin anapara ödemeleri: bunlar tasarruftur (80C)\nOnarım için ₹30.000’in üzeri veya krediden beş yıldan fazla sonra tamamlanan ev',
    },
    in_municipal_tax: {
      title: 'Belediye vergisi',
      allowed: 'Kiraya verdiğiniz ev için yıl içinde ödediğiniz emlak vergisi',
      not_allowed: 'Site giderleri ve onarımlar: yüzde otuz bunları kapsar',
    },
    in_let_interest: {
      title: 'Kiraya verilen evin kredi faizi',
      allowed: 'Kiraya verdiğiniz evin kredisinin faizi',
      not_allowed: 'Kredinin anapara ödemeleri',
    },
    in_nps: {
      title: 'Ek NPS',
      allowed: '80C’nin üstüne, kendi NPS yatırımlarınız',
      not_allowed: '80C kapsamında zaten sayılan rupiler\nİşvereninizin payı',
    },
    in_nps_employer: {
      title: 'İşverenin NPS’si',
      allowed: 'İşvereninizin NPS’nize ödediği tutar, her iki rejimde',
      not_allowed: 'Kendi yatırımlarınız',
    },
    in_education_loan: {
      title: 'Öğrenim kredisi faizi',
      allowed: '12. sınıftan sonra eğitim için banka kredisinin faizi\nEn fazla sekiz yıl',
      not_allowed: 'Kredinin anapara ödemeleri\nAileden alınan krediler',
    },
    in_deposit_interest: {
      title: 'Mevduat faizi',
      allowed:
        'Diğer gelirinize zaten dahil olan tasarruf hesabı faizi\n60 yaşından itibaren mevduatın tüm faizi',
      not_allowed: '60 yaşından önce vadeli mevduat\nTahviller',
    },
    in_illness: {
      title: 'Ciddi hastalık',
      allowed:
        'Kanser, böbrek yetmezliği ve listedeki diğer hastalıklar, uzman reçetesiyle\nSizin veya bakmakla yükümlü olduğunuz kişinin, anne baba dahil',
      not_allowed: 'Olağan hastalık\nSigortanın ödediği tutar',
    },
    in_donations: {
      title: 'Bağışlar',
      allowed: 'Onaylı hayır kurumları, banka yoluyla, Form 114 ile',
      not_allowed: '₹2.000’in üzerinde nakit\nMallar ve yiyecek',
    },
    in_donations_full: {
      title: 'Ulusal fonlara bağışlar',
      allowed: 'PM CARES, Başbakan’ın ve eyalet başbakanlarının yardım fonları',
      not_allowed: '₹2.000’in üzerinde nakit',
    },
    in_professional_tax: {
      title: 'Meslek vergisi',
      allowed: 'Ücretinizden kesilen eyalet vergisi',
      not_allowed: 'Gelir vergisi ve EPF',
    },
    in_child_allowance: {
      title: 'Çocuk yardımları',
      allowed:
        'İşvereninizin iki çocuk için ödediği yardımlar: okul için aylık çocuk başına ₹3.000’e kadar, yurt için ₹9.000',
      not_allowed: 'Yardımı olmayan okul ücretleri',
    },
    cn_basic: {
      title: 'Temel indirim',
      allowed: 'Herkes, yılın tamamı için',
    },
    cn_children: {
      title: 'Çocuklar',
      allowed: 'Doğumdan tam zamanlı eğitimin sonuna kadar her çocuk, aylık',
    },
    cn_elders: {
      title: '60 yaş ve üzeri anne baba',
      allowed: 'Her iki anne baba için tek tutar, kardeşlerle paylaşılır',
    },
    cn_rent: {
      title: 'Kira',
      allowed: 'Kira ne olursa olsun, şehre göre sabit tutar',
    },
    cn_loan: {
      title: 'İlk ev kredisi',
      allowed: 'Faiz ne olursa olsun, aylık sabit tutar',
    },
    cn_study: {
      title: 'İleri eğitim',
      allowed: 'Çin’de bir lisans programı, aylık\nResmî listedeki bir sertifika, bir kez',
    },
    cn_bonus: {
      title: 'Yıl sonu primi',
      allowed:
        'Yılda bir ödenen prim (全年一次性奖金), daha az vergi çıktığında ayrı vergilendirilir',
      not_allowed: 'Aylık ve üç aylık primler: bunlar ücrettir',
    },
    cn_contributions: {
      title: 'Sosyal sigorta ve konut fonu',
      allowed:
        'Emeklilik, sağlık, işsizlik ve konut fonundaki kendi payınız\nOranlar şehre göre değişir: rakamı maaş bordronuzdan alın',
      not_allowed: 'İşvereninizin payı',
    },
    cn_pension: {
      title: 'Kişisel emeklilik',
      allowed: 'Bu yıl 个人养老金 hesabınıza yatırılan',
      not_allowed: 'Diğer emeklilik ürünleri',
    },
    cn_illness: {
      title: 'Ciddi hastalık',
      allowed:
        'Kendinizin ödediği, kamu sigortası listesi içindeki giderler\nSizin, eşinizin veya 18 yaşın altındaki çocuklarınızın, her seferinde bir kişi için',
      not_allowed: 'Liste dışındaki kalemler\nAnne babanızın faturaları',
    },
    cn_health_insurance: {
      title: 'Vergi avantajlı sağlık sigortası',
      allowed: 'Vergi kodu (税优识别码) olan bir poliçe',
      not_allowed: 'Diğer tüm sağlık sigortaları',
    },
    cn_annuity: {
      title: 'İş yeri emekli aylığı',
      allowed:
        'Şehrinizin ortalama ücretinin üç katına kadar ücret üzerinden, bir şirketin veya mesleki yıllık gelirin kendi payınız',
      not_allowed: 'İşvereninizin payı',
    },
    cn_donations: {
      title: 'Bağışlar',
      allowed: 'Nitelikli bir hayır kurumu veya devlet dairesi aracılığıyla, makbuzla',
      not_allowed: 'Doğrudan bir kişiye yapılan bağışlar',
    },
    nz_earner: {
      title: 'Bağımsız kazanç vergi indirimi',
      allowed: 'Aile vergi indirimi veya yardım almayan, orta gelir',
    },
    nz_donations: {
      title: 'Bağış vergi indirimi',
      allowed:
        'Okullar, anaokulları, kiliseler ve onaylı hayır kurumları, her biri $5 veya daha fazla\nVergi borcunuz olmasa bile ödenir',
      not_allowed:
        'Okul ve kurs ücretleri, çekiliş biletleri ve mallar\nÜcretiniz yoluyla yapılan bağışlar',
    },
    nz_family_boost: {
      title: 'FamilyBoost',
      allowed: 'Ruhsatlı bir erken çocukluk merkezinin ücretleri, her çeyrek için talep edilir',
      not_allowed: 'Çocuk bakım desteğinin ödediği ücretler\nMerkeze yapılan bağışlar',
    },
    nz_income_protection: {
      title: 'Gelir koruma sigortası',
      allowed: 'Ödemesi vergilendirilen teminat',
      not_allowed: 'Hayat sigortası',
    },
    nz_tax_agent: {
      title: 'Vergi danışmanı',
      allowed: 'Beyannamenizi hazırlama ücreti\nInland Revenue’ya ödediğiniz faiz',
      not_allowed: 'Cezalar',
    },
    nz_investment_costs: {
      title: 'Yatırım giderleri',
      allowed: 'Hisse almak için kullanılan kredinin faizi\nFaiz veya temettü komisyonu',
      not_allowed: 'Banka ücretleri ve konut kredisi faizi',
    },
    nz_imputation: {
      title: 'Temettü vergi mahsubu',
      allowed:
        'Diğer gelirinize de dahil olan, Yeni Zelanda temettülerindeki indirimler\nHiçbir zaman nakit ödenmez: kalanı sonraki yıla geçer',
      not_allowed: 'Yurt dışı temettüleri',
    },
    jp_disaster: {
      title: 'Afet sonrası temizlik',
      allowed: 'Bir yıl içinde fırtına, deprem veya kardan sonra enkaz kaldırma ve onarım',
      not_allowed: 'Sigortanın ödediği tutar',
    },
    th_gpf: {
      title: 'Devlet emeklilik fonu (กบข.)',
      allowed: 'Devlet memuru olarak kendi katkılarınız (กบข.)',
      not_allowed: 'Devletin katkıları',
    },
    th_spouse_life: {
      title: 'Eşin hayat sigortası',
      allowed:
        'Geliri olmayan, yıl boyunca evli olduğunuz eş için on yıl veya daha uzun süreli poliçe',
      not_allowed: 'Geliri olan eş: kendisi talep eder',
    },
    de_spouse_work: {
      title: 'Eşinizin iş giderleri',
      allowed:
        'Beyannamenizdeki diğer kişinin işe gidiş gelişi, evde geçen günleri, ekipmanı ve kursları',
      not_allowed: 'Kendi satırı olan kendi giderleriniz',
    },
    de_riester: {
      title: 'Riester sözleşmesi',
      allowed:
        'Devlet yardımları hariç, kendi ödemeleriniz\n2027 öncesi bir sözleşme: daha yenilerin sınırları farklıdır ve burada hesaplanmaz',
      not_allowed: 'Belgesiz sözleşme\nTemel emeklilik (Rürup)',
    },
    pl_internet_last: {
      title: 'İnternet, ikinci yıl',
      allowed: 'Faturada ev veya mobil internet, ilk kez 2026 için talep ettiyseniz',
      not_allowed: 'İlk talep: indirim sona erdi\nModem ve kurulum',
    },
    fr_spouse_costs: {
      title: 'Eşinizin iş giderleri',
      allowed:
        'İşe gidiş geliş, resmî tarifeye göre\nEvden uzakta yemek, iş kıyafetleri ve kurslar',
      not_allowed: 'Nedensiz, tek yönde 40 km’den fazla\nİşverenin geri ödediği tutar',
    },
    mx_subsidy: {
      title: 'İstihdam desteği',
      allowed: 'Düşük ücret için, bordronuzun bir destek gösterdiği aylar',
      not_allowed: 'Daha yüksek ücretli aylar',
    },
    mx_business_income: {
      title: 'İş geliri',
      allowed: 'CFDI’lı ücretler ve satışlar',
      not_allowed: 'Kendi beyannamesi olan RESICO kapsamındaki gelir',
    },
    ph_donations_full: {
      title: 'Tamamı sayılan bağışlar',
      allowed: 'Devletin öncelikli projeleri\nBelgesinde bunun yazdığı akredite STK’lar',
      not_allowed: 'Akredite hayır kurumlarına diğer bağışlar',
    },
    es_disabled_family: {
      title: 'Ailede engellilik',
      allowed:
        'Siz çalışırken veya yardım alırken, raporu olan her çocuğunuz veya anne babanız\nİki ebeveynin de talep ettiği çocuklarda her birine yarısı\nVergi borcunuz olmasa bile ödenir',
    },
    us_scholarship: {
      title: 'Okul bursu bağışları',
      allowed: 'Eyaletinizin listesindeki bir burs grubuna nakit bağışlar',
      not_allowed:
        'Katılmayan bir eyaletteki bağışlar\nBağış olarak da talep edilen aynı bağış\nEyalet vergi indiriminin zaten geri verdiği tutar',
    },
    id_borne: {
      title: 'Devletin ödediği vergi',
      allowed:
        'Kapsadığı sektörlerde ayda Rp10 milyona kadar ücret\nİşvereniniz bunu ücretinize ekler',
    },
    kr_insurance_disabled: {
      title: 'Engellilik sigortası',
      allowed: 'Sizin veya bakmakla yükümlü olduğunuz kişi için yalnızca engellilere özel poliçe',
      not_allowed: 'Yukarıda sayılan aynı prim',
    },
    kr_religious: {
      title: 'Dini bağışlar',
      allowed: 'Kiliseler, tapınaklar ve diğer dini kuruluşlar',
      not_allowed: 'Makbuzsuz bağışlar',
    },
    se_rental_income: {
      title: 'Kira',
      allowed:
        'Kendi evinizin veya yazlığınızın kirası: 40.000 kr ve kalanın beşte biri vergisiz kalır',
      not_allowed: 'Beşte bir yerine aylık aidatın sayıldığı kooperatif dairesi',
    },
    ie_widowed_parent: {
      title: 'Dul ebeveyn vergi indirimi',
      allowed: 'Eşin ölümünden sonraki beş yılda, evde çocuğu olan ebeveyn',
    },
    it_pay_bonus: {
      title: 'Düşük ücret için primler',
      allowed: 'Bu primleri maaşında almamış çalışanlar\nVergi borcunuz olmasa bile ödenir',
    },
    de_alimony: {
      title: 'Eski eşe destek',
      allowed:
        'Nafaka, onların Anlage U’daki onayıyla\nTemel sağlık sigortaları ayrıca eklenir, burada hesaba katılmaz',
      not_allowed: 'Çocuk nafakası',
    },
    it_alimony: {
      title: 'Eski eşe destek',
      allowed: 'Mahkemenin belirlediği düzenli ödemeler',
      not_allowed: 'Çocuk nafakası\nTek seferlik toplu ödeme',
    },
    it_disabled_care: {
      title: 'Engelli bakımı',
      allowed:
        'Siz veya yakın aileniz için hemşireler, terapistler, bakım personeli, aile hekimleri ve ilaçlar',
      not_allowed: 'Uzman hekimler ve ameliyatlar: bunlar sağlık giderleridir',
    },
    it_music: {
      title: 'Çocukların müziği',
      allowed:
        '5 ile 18 yaş arası için konservatuvarlar, korolar, bandolar ve kayıtlı müzik okulları',
      not_allowed: 'Özel dersler\n€36.000’in üzerinde gelir',
    },
    it_agent: {
      title: 'Emlakçı',
      allowed: 'Ana konutunuzu satın alırken ödenen ücret',
      not_allowed: 'Kiraya verdiğiniz veya ikinci ev',
    },
    it_funeral: {
      title: 'Cenaze',
      allowed: 'Herhangi birinin cenazesi, kişi başına sınıra kadar',
      not_allowed: 'Önceden satın alınan mezar',
    },
    it_aids: {
      title: 'Engelli yardımcı araçları',
      allowed: 'Tekerlekli sandalyeler, asansörler ve yardımcı olan telefonlar veya bilgisayarlar',
      not_allowed: 'Tadilat olarak da talep edilen inşaat işleri',
    },
    ca_caregiver: {
      title: 'Bakıcı tutarı',
      allowed: 'Engelli bir çocuk veya size bağımlı yetişkin bir akraba',
    },
    any_business_income: {
      title: 'İş geliri',
      allowed:
        'Müşteri ödemeleri, satışlar ve komisyonlar\nİşletmenizin yıl içinde kazandığı her şey',
      not_allowed: 'Maaşınız\nKrediler ve kendi koyduğunuz para',
    },
    br_business_expense: {
      title: 'İş giderleri',
      allowed: 'İşiniz için kira, elektrik, telefon, malzeme ve personel',
      not_allowed:
        'Yakıt, ulaşım ve otopark, satış temsilcisi olmanız hariç\nEkipman ve leasing\nÖzel harcamalar',
    },
    fr_rental_expense: {
      title: 'Kira giderleri',
      allowed:
        'Onarımlar, konutta iyileştirmeler, sigorta, emlak vergisi ve emlakçı ücretleri\nKiranın karşıladığı kadar kredi faizi',
      not_allowed:
        'Kirayı aşan kredi faizi: sonraki kiraları bekler\nİnşaat veya genişletme\nKredinin anapara ödemeleri',
    },
    br_rental_expense: {
      title: 'Kira giderleri',
      allowed:
        'Ödediğiniz emlak vergisi (IPTU) ve apartman aidatları\nEmlakçı, platform ve tahsilat ücretleri',
      not_allowed: 'Onarımlar, sigorta ve iyileştirmeler\nKredi faizi ve geri ödemeleri',
    },
    tr_business_income: {
      title: 'İş geliri',
      allowed:
        'Müşteri ödemeleri, satışlar ve komisyonlar\nİşletmenizin yıl içinde kazandığı her şey',
      not_allowed:
        'Maaşınız\nBasit usulde tespit edilen kazanç\nBankanın %15 stopaj yaptığı hesaba gelen içerik veya uygulama geliri',
    },
    tr_rental_expense: {
      title: 'Kira giderleri',
      allowed:
        'Onarımlar, sigorta, emlak vergisi ve emlakçı ücretleri\nKiraya verdiğiniz tek bir konut için beş yıl süreyle iktisap bedelinin %5’i ve kendi oturduğunuz evin kirası, aldığınız kirayı aşmamak üzere',
      not_allowed: 'Kredi faizi\nDeğer artırıcı harcamalar',
    },
    any_business_expense: {
      title: 'İş giderleri',
      allowed:
        'Yalnızca işletme için giderler\nYazılım, malzemeler, reklamlar, müşterilere seyahat',
      not_allowed: 'Özel harcamalar\nPara cezaları',
    },
    no_rental_income: {
      title: 'Kira',
      allowed:
        'Oturmadığınız bir taşınmazın kirası\nKendi evinizi veya yazlığınızı 30 günden kısa süreyle kiraya verme: 15.000 kr üzerindeki kısmın %85’ini girin, gider girmeyin',
      not_allowed:
        'Kendi evinizin daha uzun süreyle kiraya verilen bölümü, evin en az yarısını siz kullanıyorsanız: vergisizdir',
    },
    any_rental_income: {
      title: 'Kira geliri',
      allowed: 'Yıl içinde alınan kira',
      not_allowed: 'İade edilebilir depozitolar\nTaşınmazın satışından gelen para',
    },
    vn_rental_income: {
      title: 'Kira geliri',
      allowed: 'Yıl içinde alınan kira',
      not_allowed: 'Kısa süreli konaklamalar: iş geliri sayılır\nİade edilebilir depozitolar',
    },
    cn_rental_income: {
      title: 'Kira geliri',
      allowed: 'Yıl içinde alınan kira, kira için ödediğiniz vergiler düşülerek',
      not_allowed: 'İade edilebilir depozitolar\nTaşınmazın satışından gelen para',
    },
    cn_repairs: {
      title: 'Kiraya verdiğiniz yerin onarımı',
      allowed: 'Faturalı onarımlar, ayda ¥800’e kadar',
      not_allowed: 'İyileştirmeler ve mobilya',
    },
    ie_rental_expense: {
      title: 'Kira giderleri',
      allowed: 'Onarımlar, sigorta, emlakçı ve RTB ücretleri ile kredinin faizi',
      not_allowed: 'Local Property Tax\nKredinin anapara ödemeleri\nİyileştirmeler',
    },
    any_rental_expense: {
      title: 'Kira giderleri',
      allowed: 'Onarımlar, sigorta, emlak vergisi ve emlakçı ücretleri',
      not_allowed: 'Kredi geri ödemeleri, izin verilen yerlerde faiz hariç\nİyileştirmeler',
    },
  },
};

export default tr;
