const ms = {
  countries: {
    MY: 'Malaysia',
    SG: 'Singapura',
    ID: 'Indonesia',
    PH: 'Filipina',
    TH: 'Thailand',
    VN: 'Vietnam',
    BN: 'Brunei',
    IN: 'India',
    HK: 'Hong Kong',
    TW: 'Taiwan',
    CN: 'China',
    JP: 'Jepun',
    KR: 'Korea Selatan',
    AU: 'Australia',
    NZ: 'New Zealand',
    GB: 'United Kingdom',
    IE: 'Ireland',
    US: 'Amerika Syarikat',
    CA: 'Kanada',
    DE: 'Jerman',
    FR: 'Perancis',
    NL: 'Belanda',
    ES: 'Sepanyol',
    IT: 'Itali',
    PT: 'Portugal',
    PL: 'Poland',
    SE: 'Sweden',
    NO: 'Norway',
    DK: 'Denmark',
    TR: 'Turkiye',
    UA: 'Ukraine',
    AE: 'Emiriah Arab Bersatu',
    SA: 'Arab Saudi',
    BR: 'Brazil',
    MX: 'Mexico',
  },
  year_hint: 'Pendapatan dari {{start}} hingga {{end}}',
  estimated: 'Anggaran',
  apart: 'Dicukai berasingan',
  nothing_title: '{{country}} tidak mengenakan cukai pendapatan individu',
  nothing_body: 'Tiada apa yang perlu dituntut atau difailkan.',
  non_resident:
    'Peraturan cukai lain terpakai kepada bukan pemastautin. Kebanyakan tuntutan ini tidak dibenarkan, jadi tiada apa untuk dijejaki.',
  withheld: 'Cukai dipotong ({{withheld}})',
  paid_yourself: 'Cukai yang anda bayar sendiri',
  bank_tax: 'Cukai yang ditahan oleh bank, atau yang anda bayar',
  income_hint:
    'Dalam {{document}} anda, “{{salary}}” ialah gaji anda dan “{{withheld}}” ialah cukai yang dipotong daripada gaji itu.',
  prefilled:
    'Diisi awal daripada {{count}} catatan gaji pada {{year}}. Tukar kepada amaun “{{salary}}” dalam {{document}} anda, iaitu gaji sebelum cukai.',
  add_paid: 'Tambah cukai yang dipotong daripada gaji untuk melihat bayaran balik anda.',
  statement_hint: 'Tiada resit diperlukan. Guna {{document}} atau penyata tahunan anda.',
  other_income:
    'Faedah, dividen, royalti dan pendapatan lain yang dilaporkan bersama gaji dalam borang nyata anda.',
  other_income_apart:
    'Royalti, pendapatan luar negara dan pendapatan lain yang dicukai bersama gaji anda. Jangan masukkan faedah dan dividen kerana kedua-duanya dicukai berasingan.',
  deductions: 'Potongan',
  credits: 'Rebat cukai',
  gives_income: '{{amount}} ditolak daripada pendapatan anda',
  gives_tax: '{{amount}} ditolak daripada cukai anda',
  amount_placeholder: 'cth. Penyata tahunan',
  disclaimer:
    'Anggaran sahaja, berdasarkan peraturan yang diterbitkan oleh {{authority}}. Pelepasan Cukai tidak memfailkan borang bagi pihak anda dan bukan pengganti nasihat.',
  summary_other: 'Perniagaan dan sewaan',
  summary_footer:
    'Anggaran daripada Money2Time. Semak dengan {{document}} dan penyata tahunan anda.',
  hk_provisional: 'Cukai sementara yang sudah dibayar',
  hk_other_income:
    'Pencen dan pendapatan lain yang dicukai seperti gaji anda. Faedah, dividen dan untung saham tidak dicukai: jangan masukkan.',
  tw_other_income:
    'Bahagian bercukai bagi pencen dan pendapatan lain dalam borang nyata anda, termasuk milik pasangan. Bagi yuran penulisan dan syarahan, 70% daripada jumlah melebihi NT$180,000 dikira. Faedah dan dividen ada ruangan masing-masing.',
  de_other_income:
    'Bahagian bercukai bagi pencen (Besteuerungsanteil) tolak €102, royalti dan pendapatan luar negara. Jangan masukkan faedah dan dividen kerana kedua-duanya dicukai berasingan.',
  kr_other_income:
    'Pencen awam selepas potongannya sendiri (연금소득공제), royalti dan pendapatan lain yang dicukai bersama gaji anda. Jangan masukkan faedah dan dividen kerana kedua-duanya dicukai berasingan.',
  th_other_income:
    'Royalti, pendapatan luar negara dan apa-apa lagi yang dicukai bersama gaji anda. Pencen dimasukkan di bawah gaji. Jangan masukkan faedah dan dividen kerana kedua-duanya dicukai berasingan.',
  pensions_income:
    'Pencen, pendapatan luar negara dan apa-apa lagi yang dicukai bersama gaji anda. Jangan masukkan faedah dan dividen kerana kedua-duanya dicukai berasingan.',
  pt_other_income: 'Pencen. Jangan masukkan faedah dan dividen kerana dicukai berasingan.',
  pension_free_income:
    'Pendapatan luar negara dan apa-apa lagi yang dicukai bersama gaji anda. Jangan masukkan pencen kerajaan, yang tidak dicukai, serta faedah dan dividen, yang dicukai berasingan.',
  tr_other_income:
    'Pendapatan luar negara dan apa-apa lagi yang dicukai bersama gaji, serta separuh dividen anda apabila separuh itu melebihi had tahunan (₺400,000 pada 2026). Jangan masukkan pencen negeri, yang tidak dicukai, dan faedah, yang dicukai berasingan.',
  ua_income_abroad:
    'Pendapatan dari luar negara dan apa-apa pendapatan lain yang dicukai bersama gaji anda, yang mesti diisytiharkan paling lewat 30 April. Jangan masukkan pencen kerajaan yang tidak dicukai, serta faedah dan dividen yang dicukai berasingan.',
  payment_dates: 'Jika anda membayar cukai secara ansuran',
  other_dates: 'Tarikh lain',
  vn_rent_return: 'Borang nyata sewaan (01/BĐS)',
  vn_employer: 'Majikan menguruskan penyelesaian cukai anda',
  vn_business_return: 'Borang nyata perniagaan (02/CNKD-TNCN-QTT)',
  cn_business_return: 'Borang untuk perniagaan (经营所得 B表)',
  gb_register: 'Maklumkan kepada HMRC, jika anda tidak memfailkan tahun lepas',
  instalment: 'Ansuran {{n}} daripada {{count}}',
  interim: 'Bayaran interim',
  th_half_year: 'Borang nyata setengah tahun (ภ.ง.ด.94)',
  gb_other_income:
    'Pencen, manfaat dan pendapatan lain yang dikenakan cukai dalam borang nyata anda. Faedah dan dividen ada ruangan masing-masing. Jangan masukkan ISA.',
  ie_other_income:
    'Pendapatan luar negara dan pendapatan lain dalam borang nyata anda. Pencen daripada pekerjaan dimasukkan di bawah gaji, dan pencen kerajaan ada soalan tersendiri. Jangan masukkan faedah deposit kerana DIRT atas faedah itu ialah cukai muktamad.',
  us_other_income:
    'Pencen, bahagian Social Security yang dikenakan cukai, elaun pengangguran dan pendapatan lain dalam borang nyata anda. Faedah dan dividen ada ruangan masing-masing.',
  us_estimated: 'Bayaran anggaran cukai anda',
  au_other_income:
    'Faedah, dividen termasuk kredit franking, pencen dan manfaat bercukai serta bahagian keuntungan modal yang dikenakan cukai.',
  ca_other_income:
    'Faedah, pencen, separuh keuntungan modal anda dan amaun dividen bercukai pada slip anda.',
  fr_other_income:
    'Pencen dan nafkah yang anda terima. Potongan 10% untuk pencen dibuat secara automatik. Jangan masukkan faedah dan dividen kerana kedua-duanya dicukai berasingan.',
  nl_other_income:
    'Pencen kerajaan dan pencen lain, manfaat serta nafkah pasangan yang anda terima; caruman kesihatan atas nafkah tidak dikira di sini. Jangan masukkan simpanan dan pelaburan kerana kedua-duanya dicukai berasingan dalam kotak 3.',
  es_other_income:
    'Pendapatan lain mengikut skala am, termasuk nilai sewa anggapan rumah kedua. Pencen atau manfaat pengangguran dimasukkan di bawah gaji. Faedah dan dividen ada ruangan tersendiri.',
  id_other_income:
    'Royalti, sewa kenderaan, pendapatan luar negara dan pendapatan lain dalam borang nyata anda. Jangan masukkan pendapatan yang tertakluk kepada cukai muktamad seperti faedah bank dan dividen.',
  ph_other_income:
    'Pendapatan lain dalam borang nyata anda. Jangan masukkan faedah bank dan dividen kerana cukainya muktamad.',
  se_other_income:
    'Pencen dan pendapatan diperoleh lain dalam borang nyata anda. Ada soalan khusus untuk manfaat sakit dan keibubapaan serta ruangan untuk faedah dan dividen.',
  no_other_income:
    'Pencen daripada Nav atau majikan. Faedah hilang upaya dan AAP dimasukkan di bawah gaji. Faedah bank dan dividen ada ruangan masing-masing. Cukai kekayaan tidak dikira di sini.',
  dk_other_income:
    'Pencen, manfaat, SU dan pendapatan lain yang tidak tertakluk kepada AM-bidrag. Faedah, dividen dan keuntungan ada ruangan masing-masing.',
  br_other_income:
    'Pencen dan pendapatan bercukai lain. Jangan masukkan gaji bulan ke-13, perkongsian untung atau dividen kerana semuanya dicukai berasingan. Jika pendapatan termasuk dividen melebihi R$600,000 setahun, anda mungkin perlu membayar cukai minimum yang tidak dikira di sini.',
  mx_other_income:
    'Faedah sebenar pada penyata tahunan bank anda dan pendapatan lain dalam borang nyata anda. Hanya bahagian pencen yang melebihi 15 UMA sehari, iaitu kira-kira $53,500 sebulan, dikira. Dividen ada ruangan tersendiri.',
  in_other_income:
    'Faedah, dividen dan pencen keluarga tolak satu pertiganya, sehingga ₹25,000 (₹15,000 dalam rejim lama). Pencen daripada majikan dimasukkan di bawah gaji. Jangan masukkan keuntungan modal, loteri dan kripto.',
  cn_other_income:
    'Bahagian bayaran penulis (56%) dan royalti (80%) yang dikenakan cukai. Jika anda hanya memilih “Sewaan”, pilih juga “Perniagaan atau kerja bebas” dengan “Fi perkhidmatan”: barulah tuntutan anda dikira. Jangan masukkan faedah dan dividen kerana cukainya dipotong di punca.',
  nz_other_income:
    'NZ Super, faedah, dividen berserta rebat imputasinya, dan bayaran kontraktor. Jangan masukkan pendapatan PIE dan KiwiSaver kerana kedua-duanya dicukai berasingan.',
  jp_other_income:
    'Pencen awam selepas potongan khasnya (公的年金等控除), tolak ¥100,000 lagi jika anda juga ada gaji, royalti dan pendapatan lain yang dicukai bersama gaji. Jangan masukkan faedah dan dividen kerana kedua-duanya dicukai berasingan.',
  section: {
    donations: 'Derma',
  },
  section_note: {
    donations: 'Simpan resit rasmi bagi setiap derma.',
  },
  rules: {
    off_income: 'Ditolak daripada pendapatan anda sebelum cukai.',
    part_off_income:
      '{{percent}} daripada jumlah ini ditolak daripada pendapatan anda sebelum cukai.',
    scale_off_income: 'Ditolak daripada pendapatan anda sebelum cukai mengikut skala rasmi.',
    off_tax: 'Ditolak terus daripada cukai anda.',
    no_cash: 'Dikira hanya jika dibayar dengan kad atau pindahan.',
    part_off_tax: '{{percent}} daripada jumlah ini ditolak daripada cukai anda.',
    scale_off_tax: 'Ditolak daripada cukai anda mengikut skala rasmi.',
    per_day: '{{amount}} sehari.',
    per_hour: '{{amount}} sejam.',
    per_km: '{{amount}} setiap kilometer.',
    per_mile: '{{amount}} setiap batu.',
    refundable: 'Dibayar kepada anda walaupun tiada cukai perlu dibayar.',
    above: 'Hanya bahagian yang melebihi {{amount}} dikira.',
    above_share: 'Hanya bahagian yang melebihi {{percent}} daripada pendapatan anda dikira.',
    above_lower:
      'Hanya bahagian yang melebihi {{amount}} atau {{percent}} daripada pendapatan anda, mana yang lebih rendah, dikira.',
    above_formula: 'Hanya bahagian yang melebihi ambang berdasarkan pendapatan anda dikira.',
    up_to_share: 'Sehingga {{percent}} daripada pendapatan anda.',
    follows_income: 'Had bergantung pada pendapatan anda.',
    shares: 'Berkongsi satu had dengan {{name}}.',
    each_child: 'Setiap anak ada had tersendiri. Jangan masukkan lebihan bagi setiap anak.',
    each_person: 'Setiap orang ada had tersendiri. Jangan masukkan lebihan bagi setiap orang.',
    beats:
      'Anda mula berjimat apabila jumlah kos seperti ini melebihi potongan automatik {{amount}}.',
    estimated: 'Dianggarkan berdasarkan gaji anda sehingga anda memasukkan amaun sebenar.',
    both: 'Jumlahkan amaun anda dan pasangan.',
    group: 'Semua ini berkongsi had {{cap}}.',
    on_return: 'Dalam borang nyata anda: {{name}}',
    cn_repairs: 'Ditolak daripada sewa sebelum sewa itu dicukai.',
    gb_pension:
      'Penyedia anda sendiri menuntut dan menambah amaun pada kadar asas. Anda mendapat kembali cukai yang dibayar melebihi kadar itu di sini.',
    gb_gift_aid:
      'Badan amal itu sendiri menuntut dan menambah amaun pada kadar asas. Anda mendapat kembali cukai yang dibayar melebihi kadar itu di sini.',
    ca_credit: 'Ditolak daripada cukai anda pada kadar persekutuan dan wilayah yang terendah.',
    fr_real_costs: 'Menggantikan potongan 10% daripada gaji anda jika amaunnya lebih tinggi.',
    pt_union: 'Dua kali ganda amaun ini ditolak daripada pendapatan anda.',
    pt_self_social:
      'Bahagian yang melebihi satu persepuluh hasil kasar anda ditolak daripada pendapatan perniagaan anda.',
    se_on_invoice:
      'Sudah ditolak dalam invois, jadi bayaran balik anda tidak berubah. Had tahunan masih terpakai.',
    dk_local:
      'Ditolak daripada pendapatan anda untuk cukai perbandaran dan gereja. Penjimatan kira-kira satu perempat daripada amaun itu.',
    dk_interest:
      'Ditolak daripada pendapatan anda untuk cukai perbandaran dan gereja, dengan sedikit rebat tambahan sehingga had tahunan.',
    ph_payroll: 'Majikan anda sudah mengecualikannya daripada gaji bercukai anda.',
    br_full_tax:
      'Ditolak daripada cukai anda dalam kaedah penuh apabila jumlah tuntutan anda melebihi potongan tetap 20%.',
    br_full: 'Dikira dalam kaedah penuh apabila jumlah tuntutan anda melebihi potongan tetap 20%.',
    in_old:
      'Dikira di bawah rejim lama sahaja. Rejim yang menghasilkan cukai lebih rendah digunakan.',
    in_rent:
      'Dikira di bawah rejim lama sahaja bagi bahagian sewa yang melebihi satu persepuluh gaji anda, tertakluk kepada had.',
    de_riester:
      'Ditolak daripada pendapatan anda jika penjimatan melebihi elaun kerajaan. Elaun itu kemudian ditarik balik.',
  },
  extras: {
    surcharge: 'Surcaj',
    local: 'Cukai pendapatan tempatan',
    church: 'Cukai gereja',
    social: 'Caruman sosial',
    hk_property: 'Cukai harta',
    hk_profits: 'Cukai keuntungan',
    business_tax: 'Cukai perniagaan anda',
    rental_tax: 'Cukai sewaan anda',
    jp_surtax: 'Cukai tambahan pembinaan semula',
    tw_dividends: 'Cukai dividen pada kadar 28%',
    gb_class4: 'National Insurance Kelas 4',
    gb_child_benefit: 'Caj Child Benefit',
    gb_gift_aid: 'Cukai Gift Aid yang perlu ditanggung',
    ie_usc: 'Universal Social Charge',
    ie_prsi: 'PRSI',
    us_self_employment: 'Cukai bekerja sendiri',
    us_medicare: 'Cukai tambahan Medicare & pelaburan',
    au_medicare: 'Levi Medicare',
    au_surcharge: 'Surcaj levi Medicare',
    au_study_loan: 'Bayaran balik pinjaman pengajian',
    ca_provincial: 'Cukai wilayah',
    ca_health_premium: 'Ontario Health Premium',
    ca_cpp: 'CPP atas pendapatan perniagaan anda',
    de_child_benefit: 'Manfaat anak yang ditolak',
    de_trade_tax: 'Cukai perdagangan',
    fr_high_income: 'Sumbangan golongan berpendapatan tinggi',
    nl_adjustment: 'Had potongan pada kadar tertinggi',
    nl_health: 'Caruman insurans kesihatan (Zvw)',
    it_region: 'Surcaj wilayah',
    it_town: 'Surcaj perbandaran',
    pl_solidarity: 'Levi solidariti',
    se_pension_fee: 'Caruman pencen am',
    se_fees: 'Fi pengebumian, gereja dan perkhidmatan awam',
    se_house_fee: 'Fi harta',
    se_pension_tax: 'Cukai gaji atas simpanan pencen',
    se_capital: 'Cukai modal',
    no_bracket: 'Cukai mengikut julat pendapatan',
    no_insurance: 'Insurans nasional',
    dk_am: 'AM-bidrag',
    dk_shares: 'Cukai dividen & keuntungan',
    ua_levy: 'Levi ketenteraan',
    ua_other_income: 'Cukai pendapatan lain',
    in_cess: 'Ses kesihatan dan pendidikan',
    cn_bonus: 'Cukai bonus akhir tahun anda',
    nz_acc: 'Levi ACC bagi penerima pendapatan',
    jp_surtax_defence: 'Cukai tambahan pembinaan semula & pertahanan',
    de_riester: 'Elaun Riester yang ditarik balik',
    se_invoices: 'Rebat RUT, ROT & hijau perlu dibayar balik',
    ca_oas: 'Old Age Security perlu dibayar balik',
  },
  filing: {
    form: '{{form}}',
    sign_in: 'Log masuk ke {{portal}} dengan {{login}}.',
    open: 'Buka {{form}} untuk {{year}}.',
    check_pay: 'Semak gaji dan cukai yang diisi awal dengan {{document}} anda.',
    add_income:
      'Tambah pendapatan perniagaan, sewaan atau pendapatan lain serta kos yang berkaitan.',
    claims: 'Masukkan setiap tuntutan daripada ringkasan pemfailan di bawah.',
    submit:
      'Bandingkan hasilnya dengan anggaran anda di sini, kemudian hantar selewat-lewatnya pada {{date}}.',
    pay: 'Bayar sebarang baki selewat-lewatnya pada {{date}}. Bayaran balik akan dimasukkan ke akaun bank anda.',
    pay_bill: 'Tunggu bil cukai dan bayar selewat-lewatnya pada tarikh yang tertera.',
    refund: 'Bayaran balik masuk ke akaun bank anda.',
    keep: 'Simpan pengesahan, kemudian tandakan borang nyata ini sebagai sudah difailkan.',
    kr_data: 'Mulai 15 Januari, buka data penyelesaian cukai tahunan (연말정산 간소화) di Hometax.',
    kr_add: 'Tambah resit yang tertinggal, seperti resit cermin mata, sewa atau derma.',
    kr_employer:
      'Serahkan data dan borang potongan anda kepada majikan selewat-lewatnya pada tarikh yang ditetapkan oleh majikan.',
    kr_result: 'Bayaran balik atau potongan baki cukai dibuat bersama gaji Februari anda.',
    kr_missed:
      'Ada yang tertinggal? Tuntut dalam borang nyata bulan Mei atau dalam tempoh lima tahun.',
    us_open: 'Buka IRS Free File atau perisian cukai anda dan mula isi {{form}} untuk {{year}}.',
    us_state: 'Kebanyakan negeri ada borang nyata sendiri. Failkan borang itu juga.',
    ca_open:
      'Mula isi {{form}} untuk {{year}} dalam perisian {{portal}} dan benarkan perisian mengisi butiran slip daripada {{login}} anda.',
    ca_quebec:
      'Failkan juga borang nyata Quebec (TP-1) dengan Revenu Québec selewat-lewatnya pada tarikh yang sama.',
    it_payroll:
      'Mulai Julai, majikan anda menambah bayaran balik pada gaji anda atau memotong baki cukai daripada gaji itu.',
    pt_invoices: 'Semak invois anda dalam e-Fatura selewat-lewatnya pada akhir Februari.',
    ph_substituted:
      'Anda dan pasangan masing-masing hanya ada seorang majikan sepanjang tahun, cukai dipotong dengan betul dan tiada pendapatan lain? Jika ya, {{document}} daripada majikan dikira sebagai borang nyata anda. Tiada borang lain perlu difailkan.',
    ph_open: 'Buka {{form}} dalam pakej {{portal}} dan masukkan {{login}} anda.',
    br_parts:
      'Lebih daripada R$100 untuk dibayar? Boleh dibayar sehingga 8 ansuran bulanan, dengan faedah bermula ansuran kedua.',
    ph_half:
      'Perlu bayar lebih daripada ₱2,000? Anda boleh tangguhkan bayaran separuh daripadanya sehingga 15 Oktober.',
    gb_no_return:
      'Jika anda hanya ada gaji, anda mungkin tidak perlu memfailkan borang: tuntut perbelanjaan kerja dan pelepasan pencen dalam talian, sehingga empat tahun ke belakang.',
    gb_digital:
      'Jika pendapatan daripada perniagaan dan sewa sebelum kos melebihi {{limit}} setahun, gunakan perisian untuk Making Tax Digital: kemas kini perlu dihantar selewat-lewatnya pada 7 Ogos, 7 November, 7 Februari dan 7 Mei.',
    nz_acc: 'ACC mengebilkan levi perniagaan anda sendiri: tidak dikira di sini.',
    id_rent:
      'PPh 10% atas sewa perlu dibayar selewat-lewatnya pada 15 haribulan selepas sewa diterima, kecuali syarikat yang menyewa daripada anda telah memotongnya.',
    vn_vat:
      'Perniagaan atau sewa melebihi ₫1 bilion setahun juga dikenakan VAT, yang tidak dikira di sini.',
    cn_rent_monthly:
      'Sewa bukan sebahagian daripada borang ini: isytiharkannya dalam masa 15 hari selepas setiap bulan.',
    tr_payroll:
      'Serahkan resit insurans, butiran yuran kesatuan dan laporan ketidakupayaan kepada majikan untuk diambil kira dalam pengiraan gaji setiap bulan.',
    tr_no_return:
      'Jika anda hanya ada seorang majikan dan tiada pendapatan sewaan atau perniagaan, anda tidak perlu memfailkan borang nyata. Cukai yang dipotong daripada gaji anda ialah cukai muktamad.',
    ua_single_quarterly:
      'Borang nyata cukai tunggal (Декларація платника єдиного податку) adalah berasingan: failkan dalam masa 40 hari selepas setiap suku tahun, yang terakhir selewat-lewatnya pada {{single}}.',
    ua_single_yearly:
      'Borang nyata cukai tunggal (Декларація платника єдиного податку) adalah berasingan: failkan sekali setahun, selewat-lewatnya pada {{single}}.',
    nz_automatic:
      'Mulai akhir Mei, Inland Revenue mengira cukai anda secara automatik. Semak hasilnya di {{portal}}.',
    nz_other_costs:
      'Tambah perlindungan pendapatan, fi ejen cukai atau kos pelaburan pada taksiran itu.',
    nz_separate:
      'Tuntut derma dan penjagaan anak secara berasingan di {{portal}}. Bayarannya dibuat berasingan dan tuntutan boleh dibuat sehingga empat tahun ke belakang.',
  },
  checklist: {
    document: '{{document}} anda untuk {{year}} daripada setiap majikan.',
    statements: 'Penyata tahunan insurans, pencen dan pinjaman.',
    receipts: 'Resit dan invois bagi tuntutan anda.',
    business: 'Pendapatan dan kos perniagaan berserta invois.',
    rental: 'Sewa diterima dan resit perbelanjaan hartanah.',
    investments: 'Penyata tahunan faedah dan dividen.',
    keep: 'Simpan resit dan rekod selama {{years}} tahun.',
  },
  questions: {
    resident: {
      title: 'Adakah anda tinggal di sana hampir sepanjang tahun {{year}}?',
      info: 'Tinggal di sana selama setengah tahun atau lebih biasanya menjadikan anda pemastautin cukai.',
    },
    marital: {
      title: 'Status perkahwinan',
    },
    disabled: {
      title: 'Adakah anda mempunyai ketidakupayaan yang diiktiraf secara rasmi?',
    },
    incomeTypes: {
      title: 'Bagaimana anda memperoleh pendapatan?',
    },
    children: {
      title: 'Anak yang anda sara',
    },
    hk_spouse: {
      title: 'Pasangan anda',
      info: 'Pelepasan pasangan diberikan jika pasangan tiada gaji atau anda memilih taksiran bersama. Taksiran bersama tidak akan lebih mahal kerana IRD mengeluarkan dua bil jika jumlahnya lebih rendah.',
      options: {
        none: 'Tiada gaji',
        separate: 'Taksiran berasingan',
        joint: 'Taksiran bersama',
      },
    },
    hk_home: {
      title: 'Rumah anda',
      info: 'Sewa di bawah perjanjian sewa yang disetemkan dikira jika anda dan pasangan masing-masing tidak memiliki rumah di Hong Kong.',
      options: {
        rent: 'Saya menyewa',
        loan: 'Saya membayar pinjaman rumah',
        neither: 'Kedua-duanya tidak berkenaan',
      },
    },
    hk_sole_carer: {
      title: 'Adakah anda sendiri yang menguruskan sebahagian besar penjagaan mereka?',
      info: 'Tidak layak jika pada bila-bila masa dalam tahun itu anda berkahwin dan tinggal bersama pasangan.',
    },
    hk_home_with_child: {
      title: 'Adakah anak yang lahir pada atau selepas 25 Oktober 2023 tinggal bersama anda?',
      info: 'Sekurang-kurangnya enam bulan dalam tahun itu. Ini menaikkan had sewa atau faedah pinjaman rumah.',
    },
    hk_dependants: {
      title: 'Ahli keluarga yang anda sara',
      info: 'Ibu bapa dan datuk nenek anda atau pasangan yang tinggal di Hong Kong dan tidak dituntut orang lain. Jika mereka tidak tinggal bersama anda, anda mesti memberi mereka sekurang-kurangnya HK$12,000 dalam tahun itu.',
    },
    hk_insurance: {
      title: 'Insurans kesihatan sukarela (VHIS)',
      info: 'Anda, pasangan, anak, ibu bapa, datuk nenek dan adik-beradik yang dilindungi pelan diperakui atas nama anda atau pasangan.',
    },
    vn_region: {
      title: 'Wilayah gaji minimum tempat kerja anda',
      info: 'Wilayah ini menentukan bahagian gaji yang tertakluk kepada caruman insurans pengangguran. Kebanyakan bandar besar terletak di wilayah I.',
    },
    vn_dependants: {
      title: 'Tanggungan anda',
      info: 'Anak bawah 18 tahun atau yang masih belajar dan berpendapatan rendah. Pasangan atau ibu bapa yang berpendapatan rendah dan sudah melepasi usia bekerja atau tidak mampu bekerja. Selepas didaftarkan, setiap tanggungan dikira untuk seorang pembayar cukai sahaja.',
    },
    kr_spouse: {
      title: 'Adakah pasangan anda berpendapatan rendah atau tiada pendapatan?',
      info: 'Pendapatan sehingga ₩1 juta setahun atau gaji sehingga ₩5 juta. Mulai 2027, hadnya ₩3 juta dan ₩7.5 juta.',
    },
    kr_newly_wed: {
      title: 'Adakah anda mendaftarkan perkahwinan pada {{year}}?',
    },
    kr_woman: {
      title:
        'Adakah anda wanita yang berkahwin atau ketua isi rumah wanita yang mempunyai tanggungan?',
      info: 'Anda mendapat sedikit potongan tambahan jika pendapatan anda ₩30 juta atau kurang.',
    },
    kr_expense_rate: {
      title: 'Kadar perbelanjaan ringkas bagi kod kerja anda',
      info: '단순경비율 yang dipaparkan di Hometax bagi kod anda; 64.1% untuk perkhidmatan peribadi lain. Ia untuk hasil di bawah ₩36 juta tahun lepas, atau tahun pertama di bawah ₩75 juta: jika tidak, masukkan 0 dan tambah kos sebenar anda. Tanpa gaji, derma kepada badan amal ialah kos sedemikian.',
    },
    kr_small_firm: {
      title: 'Pelepasan cukai pendapatan syarikat kecil',
      info: 'Hanya jika anda memohon melalui majikan. Belia berumur 15 hingga 34 tahun semasa mula bekerja. Kategori lain meliputi mereka yang berumur 60 tahun ke atas, kurang upaya atau kembali bekerja selepas berehat daripada kerjaya. Mulai 2027, beberapa wilayah memberi kategori lain sehingga 90%, tidak dikira di sini.',
      options: {
        none: 'Tiada',
        youth: 'Belia (90%)',
        other: 'Lain-lain (70%)',
      },
    },
    kr_children: {
      title: 'Anak yang anda sara',
      info: 'Berumur 20 tahun ke bawah dan berpendapatan rendah. Anak kurang upaya dikira tanpa mengira umur.',
    },
    kr_dependants: {
      title: 'Tanggungan lain',
      info: 'Ahli keluarga berpendapatan rendah yang tidak dituntut orang lain.',
    },
    kr_home: {
      title: 'Rumah anda',
      info: 'Sewa, pinjaman deposit dan simpanan perumahan hanya dikira jika tiada ahli isi rumah anda yang memiliki rumah pada 31 Disember.',
      options: {
        rent: 'Sewa bulanan',
        jeonse: 'Jeonse, dengan pinjaman',
        free: 'Tiada rumah sendiri, sewa atau pinjaman',
        own: 'Rumah sendiri dengan gadai janji',
        paid: 'Rumah sendiri tanpa gadai janji',
      },
    },
    kr_mortgage_kind: {
      title: 'Gadai janji anda',
      options: {
        both: '15 tahun ke atas, kadar tetap dan membayar balik pokok',
        one: '15 tahun ke atas, salah satu syarat',
        neither: '15 tahun ke atas, kedua-dua syarat tidak dipenuhi',
        short: '10 hingga 15 tahun, kadar tetap atau membayar balik pokok',
      },
    },
    th_spouse: {
      title: 'Pasangan anda',
      info: 'Borang nyata bersama menggabungkan kedua-dua pendapatan dalam satu skala cukai. Jadi, cukai jarang lebih rendah jika kedua-duanya berpendapatan.',
      options: {
        none: 'Tiada pendapatan',
        separate: 'Fail berasingan',
        joint: 'Ada pendapatan, fail bersama saya',
      },
    },
    th_senior: {
      title: 'Adakah anda berumur 65 tahun ke atas atau mempunyai kad OKU?',
    },
    th_spouse_senior: {
      title: 'Adakah pasangan anda berumur 65 tahun ke atas, atau memegang kad OKU?',
    },
    th_trade: {
      title: 'Apakah jenis perniagaan anda?',
      info: 'Kebanyakan perniagaan boleh menolak kos pada kadar tetap tanpa resit. Kos sebenar dikira jika lebih tinggi, tetapi tidak untuk bayaran bebas: separuh daripadanya ditolak, dengan had ฿100,000 yang dikongsi dengan gaji.',
      options: {
        shop: 'Kedai, makanan atau pengangkutan',
        freelance: 'Bayaran bebas atau komisen',
        profession: 'Undang-undang, kejuruteraan atau perakaunan',
        medicine: 'Perubatan atau seni halus',
        other: 'Lain-lain',
      },
    },
    th_children: {
      title: 'Anak yang anda sara',
      info: 'Bawah 20 tahun atau sehingga 25 tahun jika mengikuti pengajian tinggi, dengan pendapatan di bawah 30,000 baht. Kira semua anak yang pernah dilahirkan untuk menentukan urutan kelahiran.',
    },
    th_dependants: {
      title: 'Tanggungan lain',
      info: 'Ibu bapa berumur 60 tahun ke atas dengan pendapatan sehingga 30,000 baht. Hanya seorang anak boleh menuntut bagi setiap ibu atau bapa. Ibu bapa mentua dikira jika pasangan anda tiada pendapatan.',
    },
    jp_age: {
      title: 'Umur anda pada 31 Disember',
    },
    jp_spouse_pay: {
      title: 'Gaji tahunan pasangan anda',
      info: 'Sebelum cukai. Masukkan 0 jika tiada. Potongan berkurang apabila gaji melebihi ¥1.69 juta dan tamat pada ¥2.07 juta.',
    },
    jp_spouse_70: {
      title: 'Adakah pasangan anda berumur 70 tahun ke atas?',
    },
    jp_blue: {
      title: 'Bagaimana anda menyimpan rekod perakaunan?',
      info: 'Borang biru memerlukan kelulusan pejabat cukai selewat-lewatnya pada 15 Mac tahun itu. Bagi sewa daripada kurang kira-kira sepuluh bilik atau lima rumah, pilih rekod ringkas. Mulai 2027, rekod ringkas tidak memberi apa-apa potongan kepada perniagaan yang hasil kasarnya melebihi ¥10 juta dua tahun sebelumnya.',
      options: {
        white: 'Borang nyata putih',
        simple: 'Biru, rekod ringkas',
        books: 'Biru, catatan bergu',
        full: 'Biru, catatan bergu dan e-Tax',
        ebooks: 'Biru, rekod elektronik diluluskan dan e-Tax',
      },
    },
    jp_pension: {
      title: 'Status pencen anda',
      info: 'Status ini menentukan jumlah yang boleh anda carumkan ke dalam iDeCo.',
      options: {
        employee: 'Pekerja',
        companyPension: 'Pekerja dengan pencen syarikat',
        civilServant: 'Penjawat awam',
        selfEmployed: 'Bekerja sendiri',
        spouse: 'Pasangan di bawah tanggungan',
      },
    },
    jp_family: {
      title: 'Ahli keluarga yang anda sara mengikut umur',
      info: 'Saudara yang berpendapatan sehingga ¥620,000 (gaji sehingga ¥1.36 juta) pada 31 Disember. Tidak termasuk pasangan anda.',
    },
    jp_student_pay: {
      title: 'Gaji anak berumur 19 hingga 22 tahun yang memperoleh lebih daripada itu',
      info: 'Amaun penuh dikira bagi gaji sehingga ¥1.59 juta, kemudian berkurang sehingga ¥1.97 juta. Biarkan 0 jika tiada.',
    },
    jp_disability: {
      title: 'Ketidakupayaan anda dan ahli keluarga',
    },
    jp_widow: {
      title: 'Adakah anda wanita tanpa pasangan selepas kematian suami atau perceraian?',
      info: 'Jika bercerai, anda hanya layak jika ada tanggungan.',
    },
    jp_working_student: {
      title: 'Adakah anda pelajar yang bekerja?',
    },
    jp_home_loan: {
      title: 'Adakah anda mendapat rebat pinjaman perumahan?',
      info: 'Untuk pinjaman sepuluh tahun atau lebih bagi rumah yang anda diami, yang mula didiami dalam tempoh sepuluh tahun lepas, atau 13 tahun bagi sesetengah rumah.',
      options: {
        none: 'Tidak',
        since2022: 'Mula mendiami rumah mulai 2022',
        before2022: 'Mula mendiami rumah pada 2021 atau sebelumnya',
      },
    },
    jp_loan_limit: {
      title: 'Had pinjaman rumah anda',
      info: 'Lihat sijil rebat anda. Jika mula mendiami rumah pada 2026, hadnya ¥45 juta untuk rumah baharu yang diperakui, ¥35 juta untuk ZEH dan ¥20 juta untuk rumah yang memenuhi piawaian tenaga. Had lebih tinggi bagi keluarga muda.',
    },
    tw_married: {
      title: 'Adakah anda berkahwin?',
      info: 'Pasangan memfailkan satu borang nyata. Kaedah pengiraan kedua-dua pendapatan yang menghasilkan cukai terendah digunakan.',
    },
    tw_cost_rate: {
      title: 'Kadar kos kerja bebas anda',
      info: 'Tanpa rekod perakaunan, kos dikira pada kadar standard 20% untuk pengatur cara dan kebanyakan ejen, 26% untuk ejen insurans, 30% untuk peguam, 35% untuk akauntan dan 45% untuk artis persembahan. Kos sebenar dikira jika lebih tinggi. Bagi kedai kecil, masukkan untung yang ditetapkan pejabat cukai di bawah pendapatan lain.',
    },
    tw_seniors: {
      title: 'Berapa orang antara anda yang berumur 70 tahun ke atas?',
      info: 'Anda dan pasangan. Ibu bapa dan datuk nenek dikira di bawah.',
    },
    tw_rents: {
      title: 'Adakah anda menyewa rumah yang anda diami?',
      info: 'Isi rumah tidak boleh memiliki rumah, kecuali anda menyewa di tempat lain untuk bekerja, belajar atau berubat. Sewa tidak dikira lagi apabila apa-apa pendapatan dicukai pada kadar 20%, atau dividen pada kadar 28%.',
    },
    tw_dependants: {
      title: 'Ahli isi rumah lain',
      info: 'Ibu bapa berumur 60 tahun ke atas serta adik-beradik yang belum dewasa, masih belajar atau tidak mampu bekerja.',
    },
    gb_scotland: {
      title: 'Adakah kediaman utama anda di Scotland?',
    },
    gb_marriage: {
      title: 'Marriage Allowance',
      info: 'Pasangan yang berpendapatan lebih rendah, sehingga £12,570, boleh memindahkan £1,260 daripada pelepasannya kepada suami, isteri atau pasangan sivil yang membayar cukai pada kadar asas.',
      options: {
        none: 'Tidak digunakan',
        get: 'Saya menerimanya',
        give: 'Saya memindahkannya',
      },
    },
    gb_blind: {
      title: 'Adakah anda berdaftar sebagai individu dengan masalah penglihatan yang teruk?',
      info: 'Di Scotland dan Ireland Utara, pilih Ya jika anda tidak dapat melakukan kerja yang memerlukan penglihatan.',
    },
    gb_pensioner: {
      title: 'Adakah umur anda melebihi umur kelayakan State Pension pada 6 April {{year}}?',
    },
    gb_child_benefit: {
      title: 'Anak yang anda terima Child Benefit untuknya',
    },
    gb_higher_earner: {
      title: 'Adakah pendapatan anda lebih tinggi daripada pasangan anda?',
      info: 'Jika pendapatan melebihi £60,000, pasangan yang berpendapatan lebih tinggi perlu membayar balik sebahagian Child Benefit. Pilih Ya jika anda tinggal sendiri.',
    },
    age: {
      title: 'Umur anda pada akhir {{year}}',
    },
    ie_status: {
      title: 'Bagaimana cukai anda ditaksir?',
      info: 'Suami isteri dan pasangan sivil biasanya ditaksir bersama atas kedua-dua pendapatan.',
      options: {
        single: 'Bujang',
        joint: 'Bersama pasangan saya',
        widowed: 'Balu / duda',
      },
    },
    ie_landlord: {
      title: 'Adakah anda mendapat Rental Income Relief?',
      info: 'Untuk sewaan berdaftar dengan RTB yang anda teruskan selama empat tahun.',
    },
    ie_side_income: {
      title:
        'Adakah pendapatan anda selain gaji melebihi €5,000 selepas kos, atau €30,000 sebelum kos?',
      info: 'Jika ya, anda memfailkan Form 11. Di bawah itu, Revenue mengutip cukai melalui kredit anda.',
    },
    ie_spouse_welfare: {
      title: 'Pencen Negeri pasangan anda atau kebajikan lain yang dicukai',
    },
    ie_spouse_card: {
      title: 'Adakah pasangan anda berumur 70 tahun ke atas, atau mempunyai kad perubatan penuh?',
    },
    ie_medical_card: {
      title: 'Adakah anda mempunyai kad perubatan penuh?',
      info: 'Kad ini mengurangkan USC jika pendapatan anda €60,000 atau kurang.',
    },
    ie_home_carer: {
      title: 'Adakah anda atau pasangan menjaga seseorang di rumah?',
      info: 'Anak, orang berumur 65 tahun ke atas atau orang yang tidak berupaya, selain pasangan. Penjaga berpendapatan rendah.',
    },
    ie_single_parent: {
      title: 'Adakah anda membesarkan anak seorang diri?',
      info: 'Anak itu tinggal bersama anda lebih daripada setengah tahun dan anda tidak tinggal bersama pasangan.',
    },
    ie_people: {
      title: 'Yang mana berkenaan dengan anda?',
    },
    us_resident: {
      title: 'Adakah anda warganegara AS, pemegang green card atau pemastautin AS?',
      info: 'Warganegara dan pemegang green card tetap memfailkan borang di mana-mana sahaja mereka tinggal.',
    },
    us_spouse_plan: {
      title: 'Adakah pasangan anda mempunyai pelan persaraan di tempat kerja?',
      info: 'Jika anda memfailkan berasingan dan tinggal berasingan sepanjang tahun, pilih Tidak.',
    },
    us_under_24: {
      title: 'Adakah anda berumur bawah 24 tahun?',
      info: 'Bagi umur bawah 24 tahun, rebat kolej jarang dibayar melebihi cukai anda.',
    },
    us_status: {
      title: 'Status pemfailan',
      info: 'Ketua isi rumah: tidak berkahwin, dan menanggung lebih separuh kos rumah yang didiami bersama anak atau saudara. Pasangan yang kematian suami atau isteri dan mempunyai anak boleh memilih Bersama selama dua tahun. Berasingan: jika pasangan anda memerincikan potongan, anda tiada potongan standard.',
      options: {
        single: 'Bujang',
        joint: 'Berkahwin, bersama',
        head: 'Ketua isi rumah',
        separate: 'Berkahwin, berasingan',
      },
    },
    us_age: {
      title: 'Umur anda pada 31 Disember',
    },
    us_work_plan: {
      title: 'Adakah anda mempunyai pelan persaraan di tempat kerja?',
      info: 'Lihat kotak 13 pada W-2 anda. Pelan ini mengurangkan potongan IRA bagi pendapatan yang lebih tinggi.',
    },
    us_hsa: {
      title: 'Akaun simpanan kesihatan (HSA)',
      info: 'Dengan pelan kesihatan berdeduktibel tinggi yang melindungi anda atau keluarga anda.',
      options: {
        none: 'Tiada',
        self: 'Melindungi saya',
        family: 'Melindungi keluarga saya',
      },
    },
    au_resident: {
      title: 'Adakah anda pemastautin cukai Australia?',
      info: 'Tinggal di sana selama enam bulan atau lebih biasanya dikira. Jika anda memegang visa cuti bekerja (417 atau 462), pilih Tidak kerana kadar lain terpakai.',
    },
    au_age: {
      title: 'Umur anda pada 30 Jun',
    },
    au_new_rental: {
      title: 'Adakah anda membeli rumah yang disewakan itu selepas 12 Mei 2026?',
      info: 'Mulai 2027-28, kerugian daripada rumah itu hanya ditolak daripada pendapatan sewaan, kecuali jika rumah itu baru dibina.',
    },
    au_medicare: {
      title: 'Adakah anda layak mendapat Medicare?',
      info: 'Kebanyakan pemegang visa sementara tidak layak. Mereka tidak perlu membayar levi Medicare selepas Services Australia mengesahkannya.',
    },
    au_study_loan: {
      title: 'Baki pinjaman pengajian',
      info: 'HELP, VSL dan pinjaman pengajian lain dalam akaun ATO anda. Biarkan 0 jika tiada.',
    },
    au_partner: {
      title: 'Adakah anda mempunyai pasangan pada 30 Jun?',
      info: 'Berkahwin atau tinggal bersama. Pendapatan pasangan mempengaruhi levi Medicare dan beberapa rebat.',
    },
    au_partner_income: {
      title: 'Pendapatan bercukai pasangan anda',
    },
    au_family: {
      title: 'Keluarga & perlindungan kesihatan',
    },
    au_unused_super: {
      title: 'Baki had caruman super tahun terdahulu',
      info: 'Lihat di myGov. Hanya jika baki super anda di bawah $500,000 pada akhir Jun lalu.',
    },
    au_zone: {
      title: 'Adakah anda tinggal di kawasan terpencil?',
      info: 'Kediaman biasa anda selama lebih daripada setengah tahun. Semak zon anda dalam senarai ATO.',
      options: {
        none: 'Tidak',
        a: 'Zon A',
        b: 'Zon B',
        special: 'Kawasan khas',
      },
    },
    ca_province: {
      title: 'Wilayah pada 31 Disember',
      info: 'Ia menentukan cukai wilayah anda. Quebec ada borang sendiri (TP-1), jadi bagi Quebec ini hanya meliputi borang persekutuan. Di Alberta, Quebec dan Nunavut, faedah pekerja ada jumlah sendiri, yang tidak dikira di sini.',
    },
    ca_age: {
      title: 'Umur anda pada 31 Disember',
    },
    ca_pension: {
      title: 'Adakah anda menerima pencen swasta atau bayaran RRIF?',
      info: 'Masukkan di bawah pendapatan lain. Sebelum umur 65, hanya pencen seumur hidup daripada pelan majikan yang dikira.',
    },
    ca_student: {
      title: 'Adakah anda pelajar sepenuh masa selama 13 minggu atau lebih?',
      info: 'Pelajar sepenuh masa tanpa anak tidak layak mendapat manfaat pekerja.',
    },
    ca_disabled: {
      title: 'Adakah rebat cukai kurang upaya anda diluluskan (T2201)?',
    },
    ca_partner: {
      title: 'Adakah anda berkahwin atau mempunyai pasangan common-law?',
    },
    ca_partner_income: {
      title: 'Pendapatan bersih pasangan anda',
      info: 'Baris 23600 dalam borang nyata pasangan anda. Masukkan 0 jika tiada.',
    },
    ca_partner_work: {
      title: 'Pendapatan pasangan anda daripada kerja',
      info: 'Gaji dan untung sahaja. Ia dikira untuk faedah pekerja.',
    },
    ca_children: {
      title: 'Anak yang tinggal bersama anda',
    },
    ca_rrsp_limit: {
      title: 'Had potongan RRSP',
      info: 'Lihat notis taksiran terkini anda. Jika 0, had dikira berdasarkan gaji tahun ini.',
    },
    ca_fhsa_room: {
      title: 'Baki had FHSA tahun lepas',
      info: 'Baki ini ditambah pada had tahun ini. Biarkan 0 jika anda membuka akaun tahun ini.',
    },
    ca_first_home: {
      title: 'Adakah anda membeli rumah pertama pada {{year}}?',
      info: 'Anda dan pasangan anda tidak tinggal di rumah sendiri tahun ini atau dalam empat tahun sebelumnya.',
    },
    de_status: {
      title: 'Bagaimana anda memfailkan borang nyata?',
      info: 'Suami isteri dan pasangan berdaftar biasanya membayar cukai lebih rendah dengan taksiran bersama (Zusammenveranlagung).',
      options: {
        single: 'Sendiri',
        joint: 'Bersama pasangan saya',
      },
    },
    de_hebesatz: {
      title: 'Kadar cukai perdagangan bandar anda (Hebesatz)',
      info: 'Pada bil cukai perdagangan anda, 400% sebagai contoh. Biarkan 0 untuk profesion bebas, yang tidak membayarnya.',
    },
    de_turned_64: {
      title: 'Pada tahun berapa anda berumur 64 tahun?',
      options: {
        no: 'Belum, atau tahun ini',
      },
    },
    de_spouse_turned_64: {
      title: 'Pada tahun berapa pasangan anda berumur 64 tahun?',
      options: {
        no: 'Belum, atau tahun ini',
      },
    },
    de_church: {
      title: 'Adakah anda membayar cukai gereja?',
      options: {
        none: 'Tidak',
        south: 'Ya, di Bavaria atau Baden-Württemberg',
        other: 'Ya, di negeri lain',
      },
    },
    de_disability: {
      title: 'Tahap ketidakupayaan',
      info: 'Lihat tahap pada notis anda. Tidak berdaya atau buta ditandai dengan H, Bl atau TBl, atau gred penjagaan 4 atau 5.',
      options: {
        none: 'Tiada',
        helpless: 'Tidak berdaya atau buta',
      },
    },
    de_private_health: {
      title: 'Insurans kesihatan swasta',
    },
    de_benefits: {
      title: 'Elaun keibubapaan, pengangguran atau sakit yang diterima',
      info: 'Elterngeld, Arbeitslosengeld, Kurzarbeitergeld atau Krankengeld. Elaun ini bebas cukai tetapi menaikkan kadar cukai atas pendapatan lain.',
    },
    de_family: {
      title: 'Ahli keluarga yang anda sara',
    },
    de_single_parent: {
      title: 'Adakah anda membesarkan mereka tanpa orang dewasa lain di rumah?',
    },
    de_carer: {
      title: 'Adakah anda menjaga saudara di rumah tanpa bayaran?',
      info: 'Gred penjagaan (Pflegegrad) orang yang anda jaga.',
      options: {
        none: 'Tidak',
      },
    },
    fr_status: {
      title: 'Status perkahwinan',
      info: 'Pasangan yang tidak berkahwin dan tiada PACS masing-masing memfailkan borang nyata sendiri.',
      options: {
        single: 'Bujang atau bercerai',
        couple: 'Berkahwin atau PACS',
        widowed: 'Balu / duda',
      },
    },
    fr_trade: {
      title: 'Apakah jenis perniagaan anda?',
      info: 'Bagi perniagaan mikro, bahagian tetap daripada hasil kasar dikenakan cukai tanpa mengira perbelanjaan sebenar.',
      options: {
        goods: 'Jualan barangan',
        services: 'Perkhidmatan',
        professions: 'Profesion bebas',
        books: 'Kos sebenar (régime réel)',
      },
    },
    fr_maintenance_received: {
      title: 'Nafkah yang anda terima',
      info: 'Daripada pendapatan lain anda, jumlah yang datang sebagai pension alimentaire. Had rendah bagi sepuluh peratus itu hanya untuk pencen persaraan.',
    },
    fr_first_hire: {
      title: 'Adakah ini tahun pertama anda mengupah pembantu di rumah sendiri?',
      info: 'Jika ya, €3,000 lagi dikira.',
    },
    fr_letting: {
      title: 'Bagaimana pendapatan sewaan anda dicukai?',
      info: 'Bahagian tetap daripada sewa dikenakan cukai tanpa mengira perbelanjaan sebenar, bagi sewa tahunan sehingga €15,000 tanpa perabot atau €83,600 dengan perabot.',
      options: {
        bare: 'Tanpa perabot, micro-foncier',
        furnished: 'Dengan perabot, micro-BIC',
        books: 'Tanpa perabot, kos sebenar (régime réel)',
        furnishedBooks: 'Berperabot, kos sebenar (régime réel)',
      },
    },
    fr_home: {
      title: 'Di mana anda tinggal?',
      options: {
        mainland: 'Tanah besar Perancis atau Corsica',
      },
    },
    fr_family: {
      title: 'Ahli isi rumah anda',
      info: 'Anak bawah 18 tahun atau pelajar sehingga umur 25 tahun yang disertakan dalam borang nyata anda.',
    },
    fr_lone_parent: {
      title: 'Adakah anda tinggal dengan mereka sahaja?',
      info: 'Tanpa pasangan pada 1 Januari (kotak T).',
    },
    fr_low_tax: {
      title: 'Adakah anda menerima pencen pada 2025 dan cukai anda tahun itu di bawah €61?',
      info: 'Jika ya, potongan 10% untuk pencen mengekalkan had lamanya yang lebih tinggi bagi 2026.',
    },
    fr_raised_alone: {
      title: 'Pernahkah anda membesarkan anak seorang diri selama lima tahun?',
      info: 'Anda juga tinggal sendiri sekarang (kotak L).',
    },
    fr_plan_ceiling: {
      title: 'Had pelan persaraan',
      info: '“Plafond épargne retraite” pada notis cukai terakhir anda. Jika 0, had dikira berdasarkan gaji tahun ini.',
    },
    nl_pensioner: {
      title: 'Adakah anda sudah mencapai umur kelayakan pencen kerajaan (AOW)?',
      info: 'Berumur 67 tahun pada tahun ini. Pilih Ya mulai tahun selepas hari lahir anda; pada tahun itu sendiri anda juga mendapat kredit warga emas, yang tidak dikira di sini.',
    },
    nl_hours: {
      title: 'Adakah anda meluangkan 1,225 jam setahun untuk perniagaan anda?',
      info: 'Usahawan baharu tidak menjalankan perniagaan sekurang-kurangnya satu daripada lima tahun lepas dan pernah menuntut paling banyak dua kali.',
      options: {
        no: 'Tidak',
        yes: 'Ya',
        starter: 'Ya, sebagai usahawan baharu',
      },
    },
    nl_home_value: {
      title: 'Nilai rumah sendiri (WOZ)',
      info: 'Lihat notis tahunan pihak berkuasa tempatan anda. Biarkan 0 jika menyewa.',
    },
    nl_annuity_room: {
      title: 'Had caruman anuiti (jaarruimte)',
      info: 'Daripada kalkulator Belastingdienst. Jika 0, ia ialah 30% daripada pendapatan anda melebihi jumlah tertentu; dengan pencen di tempat kerja, ruang anda lebih kecil. Tambah ruang yang belum digunakan dari tahun-tahun sebelumnya (reserveringsruimte).',
    },
    nl_born_1945: {
      title: 'Adakah anda dilahirkan sebelum 1946?',
    },
    nl_partner_pensioner: {
      title: 'Adakah pasangan anda telah mencapai umur pencen negeri (AOW)?',
    },
    nl_partner: {
      title: 'Adakah anda mempunyai pasangan bagi tujuan cukai?',
      info: 'Suami, isteri atau seseorang di alamat yang sama yang berkongsi anak, rumah, wasiat atau pencen dengan anda.',
    },
    nl_partner_income: {
      title: 'Pendapatan tahunan pasangan anda',
    },
    pl_partner_pay: {
      title: 'Gaji setahun pasangan anda',
      info: 'Sebelum cukai dan caruman.',
    },
    nl_lower_earner: {
      title: 'Adakah pendapatan kerja anda lebih rendah daripada pasangan?',
      info: 'Maka kredit ibu bapa bekerja adalah milik anda. Jika pendapatan sama, kredit itu diberi kepada yang lebih tua antara anda berdua.',
    },
    nl_young_child: {
      title: 'Adakah anak bawah 12 tahun tinggal bersama anda?',
      info: 'Lahir selepas awal tahun 12 tahun lalu dan tinggal di alamat anda selama sekurang-kurangnya enam bulan.',
    },
    es_region: {
      title: 'Wilayah pada 31 Disember',
      info: 'Separuh cukai diperuntukkan kepada wilayah anda. Navarra dan Negara Basque mempunyai cukai sendiri yang tidak diliputi di sini.',
    },
    es_filing: {
      title: 'Bagaimana anda memfailkan borang nyata?',
      info: 'Pemfailan bersama biasanya menjimatkan cukai jika salah seorang daripada anda berpendapatan rendah atau tiada pendapatan.',
      options: {
        single: 'Sendiri',
        joint: 'Bersama pasangan saya',
        parent: 'Sebagai ibu atau bapa tunggal, bersama anak',
      },
    },
    es_letting: {
      title: 'Perjanjian sewa',
      info: 'Sebahagian keuntungan daripada rumah yang disewa sebagai kediaman bebas cukai. Pengecualian lebih tinggi bagi sewaan tertentu jika sewa diturunkan atau penyewa muda tinggal di kawasan yang menghadapi tekanan sewa.',
      options: {
        before: 'Ditandatangani sebelum 26 Mei 2023',
        since: 'Ditandatangani pada atau selepas tarikh itu',
        none: 'Disewakan untuk tujuan selain kediaman',
      },
    },
    es_family: {
      title: 'Ahli keluarga yang tinggal bersama anda',
      info: 'Berpendapatan sehingga €8,000. Anak bawah 25 tahun atau anak kurang upaya tanpa had umur.',
    },
    es_halves: {
      title: 'Adakah ibu atau bapa mereka yang seorang lagi turut menuntut?',
      info: 'Jika memfailkan secara berasingan, ibu dan bapa masing-masing menuntut separuh.',
    },
    es_mother: {
      title: 'Adakah anda ibu yang mendapat perlindungan sejak anak lahir?',
      info: 'Perlindungan keselamatan sosial sekurang-kurangnya 30 hari atau manfaat semasa anak lahir.',
    },
    es_large_family: {
      title: 'Status keluarga besar',
      options: {
        none: 'Tiada',
        general: 'Umum',
        special: 'Khas',
      },
    },
    it_region: {
      title: 'Wilayah pada 1 Januari',
    },
    it_town_rate: {
      title: 'Kadar surcaj perbandaran anda',
      info: '“Addizionale comunale” pada slip gaji atau laman kementerian kewangan. Kebanyakan perbandaran mengenakan 0.8%.',
    },
    it_town_free: {
      title: 'Had pengecualian pendapatan perbandaran',
      info: 'Di bawah had ini, tiada cukai perbandaran. Jika melebihi had, semua pendapatan anda dikira. Masukkan 0 jika tiada had.',
    },
    pension_as_pay: {
      title: 'Adakah anda menerima pencen sebagai ganti gaji?',
      info: 'Masukkan pencen itu sebagai gaji anda.',
    },
    it_regime: {
      title: 'Bagaimana perniagaan anda dicukai?',
      info: 'Biasa: atas penerimaan tolak kos. Skim kadar tetap (regime forfettario) mengenakan 15%, atau 5% bagi lima tahun pertama perniagaan baharu.',
      options: {
        ordinary: 'Biasa, sebagai profesion',
        trade: 'Biasa, sebagai kedai atau perniagaan lain',
        flat15: 'Kadar tetap, 15%',
        flat5: 'Kadar tetap, 5%',
      },
    },
    it_coefficient: {
      title: 'Bahagian hasil yang dikira sebagai untung',
      info: 'Bahagian hasil kasar yang dicukai di bawah skim kadar tetap ialah 78% untuk khidmat profesional, 40% untuk perdagangan dan makanan serta 67% untuk kebanyakan aktiviti lain.',
    },
    it_letting: {
      title: 'Bagaimana pendapatan sewaan anda dicukai?',
      options: {
        flat: 'Cukai tetap (cedolare secca)',
        agreed: 'Cukai tetap, sewa dipersetujui',
        ordinary: 'Bersama pendapatan lain anda',
      },
    },
    it_tenant: {
      title: 'Adakah anda menyewa kediaman utama anda?',
      info: 'Berpindah merujuk kepada pekerja yang berpindah lebih 100 km ke wilayah lain dalam tiga tahun lepas. Penyewa muda berumur 20 hingga 30 tahun dalam empat tahun pertama sewaan.',
      options: {
        none: 'Tidak',
        free: 'Ya, pada kadar sewa pasaran',
        agreed: 'Ya, pada kadar sewa yang dipersetujui',
        moved: 'Ya, saya berpindah kerana kerja',
        young: 'Ya, sebagai penyewa muda',
      },
    },
    it_tenant_rent: {
      title: 'Sewa yang anda bayar setahun',
    },
    it_before_2025: {
      title: 'Yang mana bermula sebelum 2025?',
      info: 'Dengan pendapatan melebihi €75,000, semuanya kekal di luar had perbelanjaan. Pengubahsuaian yang dibayar sebelum 2025 memulangkan separuh kosnya bagi mana-mana rumah.',
      options: {
        mortgage: 'Pinjaman untuk rumah anda',
        insurance: 'Insurans hayat atau kemalangan anda',
        renovation: 'Apa yang anda bayar untuk pengubahsuaian',
      },
    },
    it_spouse: {
      title: 'Adakah pendapatan pasangan anda €2,840.51 atau kurang?',
    },
    it_family: {
      title: 'Ahli keluarga yang anda sara',
      info: 'Anak berpendapatan sehingga €4,000 hingga umur 24 tahun, atau sehingga €2,840.51 selepas itu. Anak kurang upaya berumur 30 tahun ke atas dikira bersama anak berumur 21 hingga 29 tahun. Ibu bapa yang tinggal bersama anda dengan pendapatan rendah. Saudara di luar negara hanya dikira bagi warganegara EU atau EEA.',
    },
    it_whole: {
      title: 'Adakah anda menuntut pelepasan penuh untuk anak?',
      info: 'Ibu dan bapa masing-masing menuntut separuh atau pihak yang berpendapatan lebih tinggi menuntut semuanya.',
    },
    pt_place: {
      title: 'Di mana anda tinggal?',
      options: {
        mainland: 'Tanah besar Portugal',
      },
    },
    pt_town_rate: {
      title: 'Bahagian cukai perbandaran anda',
      info: 'Perbandaran menyimpan sehingga 5% dan boleh memulangkan sebahagiannya. Semak kadar di Portal das Finanças. Tiada bayaran balik jika kadarnya 5%.',
    },
    pt_filing: {
      title: 'Bagaimana anda memfailkan borang nyata?',
      info: 'Pasangan boleh memilih salah satu cara setiap tahun.',
      options: {
        single: 'Bujang',
        joint: 'Bersama pasangan saya',
        separate: 'Berkahwin, berasingan',
      },
    },
    pt_age: {
      title: 'Umur anda pada 1 Januari',
    },
    pt_jovem: {
      title: 'IRS Jovem',
      info: 'Sehingga umur 35 tahun, dan tiada dalam borang ibu bapa anda. Kira tahun anda mempunyai pendapatan kerja sendiri. Tidak dengan rejim bagi mereka yang berpindah ke Portugal.',
      options: {
        none: 'Tidak',
        first: 'Tahun pertama',
        second: 'Tahun ke-2 hingga ke-4',
        fifth: 'Tahun ke-5 hingga ke-7',
        eighth: 'Tahun ke-8 hingga ke-10',
      },
    },
    pt_trade: {
      title: 'Apakah jenis perniagaan anda?',
      options: {
        professions: 'Profesion yang disenaraikan',
        services: 'Perkhidmatan lain',
        sales: 'Jualan, makanan atau hotel',
      },
    },
    pt_started: {
      title: 'Tahun operasi perniagaan anda',
      options: {
        first: 'Pertama',
        second: 'Kedua',
        later: 'Ketiga atau seterusnya',
      },
    },
    pt_lease: {
      title: 'Apakah yang anda sewakan?',
      options: {
        moderate: 'Rumah, sehingga €2,300 sebulan',
        usual: 'Rumah, kadar sewa lain',
        five: 'Rumah, tempoh sewa 5 tahun atau lebih',
        ten: 'Rumah, tempoh sewa 10 tahun atau lebih',
        twenty: 'Rumah, tempoh sewa 20 tahun atau lebih',
        other: 'Selain rumah',
      },
    },
    pt_disability: {
      title: 'Ketidakupayaan yang disahkan',
      options: {
        none: 'Tiada atau bawah 60%',
      },
    },
    pt_spouse_disability: {
      title: 'Ketidakupayaan pasangan anda yang disahkan',
      options: {
        none: 'Tiada atau bawah 60%',
      },
    },
    pt_family: {
      title: 'Ahli isi rumah anda',
      info: 'Anak sehingga umur 25 tahun dengan pendapatan tidak melebihi gaji minimum. Ibu bapa yang tinggal bersama anda dan menerima pencen minimum.',
    },
    pt_lone_parent: {
      title: 'Adakah anda ibu atau bapa tunggal dalam isi rumah ini?',
    },
    id_method: {
      title: 'Bagaimana perniagaan anda dicukai?',
      info: 'Norma dan cukai 0.5% terpakai bagi jualan sehingga Rp4.8 bilion setahun. Untuk Norma, beri notis kepada DJP selewat-lewatnya pada 31 Mac tahun berkenaan. Cukai 0.5% atas jualan melebihi Rp500 juta adalah untuk kedai dan perniagaan kecil. Khidmat profesional tidak layak.',
      options: {
        norma: 'Norma, bahagian untung tetap',
        books: 'Rekod perakaunan, pendapatan ditolak kos',
        final: 'Cukai perniagaan kecil, 0.5%',
      },
    },
    id_norma: {
      title: 'Kadar Norma bagi kerja anda',
      info: 'Bahagian untung yang ditetapkan DJP mengikut profesion dan bandar ialah 50% untuk kebanyakan profesion dan kira-kira 30% untuk reka bentuk dan pengajaran.',
    },
    id_family: {
      title: 'Tanggungan anda pada 1 Januari',
      info: 'Sehingga tiga orang anak, ibu bapa atau ibu bapa mentua tanpa pendapatan. Adik-beradik tidak dikira.',
    },
    ph_job: {
      title: 'Pekerjaan anda',
      options: {
        private: 'Syarikat swasta',
        government: 'Kerajaan',
        minimum: 'Menerima gaji minimum',
      },
    },
    ph_regime: {
      title: 'Bagaimana perniagaan anda dicukai?',
      info: 'Dipilih pada suku pertama, untuk sepanjang tahun. Jika jualan melebihi ₱3 juta, kadar 8% tamat dan kadar biasa terpakai: dalam hal itu, pilih Kos terperinci. Bagi dua pilihan lain, anda juga membayar cukai peratusan 3% setiap suku kecuali anda berdaftar VAT. Rumah yang disewakan sehingga ₱15,000 sebulan bebas daripadanya.',
      options: {
        eight: '8% daripada jualan',
        standard: 'Potongan standard, 40% daripada jualan',
        itemised: 'Kos terperinci',
      },
    },
    pl_relief: {
      title: 'Adakah sebahagian gaji anda bebas cukai?',
      info: 'Gaji sehingga 85,528 zł jika anda berumur bawah 26 tahun, dalam empat tahun selepas berpindah semula ke Poland, mempunyai empat anak atau lebih, atau bekerja selepas umur persaraan tanpa menerima pencen.',
      options: {
        none: 'Tidak',
        youth: 'Saya berumur bawah 26 tahun',
        return: 'Saya berpindah semula ke Poland',
        large: 'Saya mempunyai empat anak atau lebih',
        senior: 'Saya bekerja selepas umur persaraan',
      },
    },
    pl_commutes: {
      title: 'Adakah anda tinggal dan bekerja di bandar yang berlainan?',
      info: 'Tanpa menerima elaun daripada majikan untuk tujuan itu.',
    },
    pl_several_jobs: {
      title: 'Adakah anda mempunyai lebih daripada satu pekerjaan pada masa yang sama?',
    },
    pl_regime: {
      title: 'Bagaimana perniagaan anda dicukai?',
      options: {
        scale: 'Mengikut skala, 12% dan 32%',
        flat: 'Kadar tetap 19%',
        lump: 'Cukai sekali gus atas hasil (ryczałt)',
      },
    },
    pl_lump_rate: {
      title: 'Kadar ryczałt anda',
      info: '8.5% untuk kebanyakan perkhidmatan, 12% untuk IT, 3% untuk perdagangan dan sehingga 17% untuk khidmat profesional.',
    },
    pl_disabled: {
      title: 'Adakah anda, atau orang yang anda sara, mempunyai sijil ketidakupayaan?',
      info: 'Atau menerima pencen hilang upaya. Anda boleh menuntut bagi pasangan, ibu bapa atau adik-beradik yang berpendapatan rendah. Ketidakupayaan anak dikira di bawah.',
    },
    pl_filing: {
      title: 'Bagaimana anda memfailkan borang nyata?',
      info: 'Jika perniagaan anda dicukai pada kadar 19% atau melalui ryczałt, kedua-dua pilihan pemfailan bersama tidak tersedia untuk anda.',
      options: {
        single: 'Sendiri',
        joint: 'Bersama pasangan saya',
        parent: 'Sebagai ibu atau bapa tunggal',
      },
    },
    pl_married: {
      title: 'Adakah anda berkahwin sepanjang tahun?',
      info: 'Dengan seorang anak, pendapatan anda berdua menentukan pelepasan anak.',
    },
    pl_children: {
      title: 'Anak yang anda tuntut pelepasannya',
      info: 'Bawah 18 tahun atau pelajar bawah 25 tahun yang berpendapatan rendah. Ibu bapa bebas membahagikan pelepasan sesama sendiri.',
    },
    se_town_rate: {
      title: 'Kadar cukai perbandaran',
      info: 'Jumlah kadar perbandaran dan wilayah tempat anda tinggal pada 1 November tahun sebelumnya. Puratanya 32.38%.',
    },
    se_church_rate: {
      title: 'Yuran gereja',
      info: 'Kira-kira 1% bagi ahli Church of Sweden. Biarkan 0 jika anda bukan ahli.',
    },
    se_senior: {
      title: 'Adakah anda lahir pada 1959 atau sebelumnya?',
    },
    se_benefits: {
      title: 'Manfaat sakit, keibubapaan atau pengangguran',
      info: 'Bayaran sebelum cukai yang anda terima daripada Försäkringskassan atau a-kassa anda dalam tahun itu.',
    },
    se_work_pension: {
      title: 'Adakah majikan anda mencarum untuk pencen anda?',
      info: 'Simpanan pencen anda sendiri hanya dikira jika majikan tidak mencarum, atau jika datang daripada untung perniagaan.',
    },
    se_house_fee: {
      title: 'Fi harta rumah anda',
      info: 'Bahagian anda seperti yang diisi awal dalam borang nyata. Biarkan 0 untuk pangsapuri.',
    },
    se_place: {
      title: 'Di manakah anda tinggal?',
      info: 'Fi pengebumian lebih rendah di Stockholm. Beberapa perbandaran di utara dan pedalaman mempunyai pengurangan cukai wilayah: lihat senarai Skatteverket.',
      options: {
        elsewhere: 'Tempat lain di Sweden',
        stockholm: 'Perbandaran Stockholm',
        north: 'Perbandaran dengan pengurangan cukai wilayah',
      },
    },
    no_resident: {
      title: 'Adakah anda dicukai sebagai pemastautin?',
      info: 'Tinggal di Norway lebih daripada setengah tahun biasanya dikira. Jika anda menyertai skim PAYE 25% untuk pekerja asing, pilih Tidak kerana tiada apa yang perlu difailkan atau dituntut.',
    },
    no_north: {
      title: 'Adakah anda tinggal di Finnmark atau Nord-Troms?',
      info: 'Pada 1 Januari, di Finnmark, Karlsøy, Kvænangen, Kåfjord, Lyngen, Nordreisa, Skjervøy atau Storfjord.',
    },
    no_drawn: {
      title: 'Adakah anda terpilih untuk percubaan potongan pekerjaan?',
      info: 'Bagi “Arbeidsfradrag for unge”, sebahagian individu yang lahir dari 1991 hingga 2006 dipilih secara rawak. Skatteetaten akan memaklumkan anda.',
    },
    no_state_pension: {
      title: 'Adakah anda menerima pencen hari tua kerajaan?',
      info: 'Daripada Nav (alderspensjon) atau AFP penjawat awam.',
    },
    no_family: {
      title: 'Anak yang tinggal bersama anda',
    },
    no_halves: {
      title: 'Adakah anda berkongsi potongan penjagaan anak?',
      info: 'Ibu bapa yang tinggal bersama berkongsi satu had dan masing-masing mendapat separuh kecuali jika bersetuju dengan pembahagian lain.',
    },
    dk_town_rate: {
      title: 'Kadar cukai perbandaran',
      info: 'Lihat forskudsopgørelse anda. Puratanya 25.05% pada 2026.',
    },
    dk_church_rate: {
      title: 'Kadar cukai gereja',
      info: 'Kira-kira 0.87% bagi ahli gereja kebangsaan. Biarkan 0 jika anda bukan ahli.',
    },
    dk_letting: {
      title: 'Apakah yang anda sewakan?',
      info: 'Bagi sewaan kurang empat bulan, amaun tetap dikecualikan dan 60% daripada bakinya dicukai. Harta yang tidak anda diami dicukai seperti perniagaan; faedah pinjamannya dimasukkan di bawah Faedah pinjaman.',
      options: {
        platform: 'Rumah saya, melalui platform',
        private: 'Rumah saya, saya sewakan sendiri',
        other: 'Hartanah yang tidak saya diami',
      },
    },
    dk_work_pension: {
      title: 'Caruman pencen melalui pekerjaan',
      info: 'Bahagian anda dan majikan untuk tahun itu pada slip gaji anda. Caruman ini menaikkan potongan pekerjaan.',
    },
    dk_near_pension: {
      title: 'Adakah anda akan mencapai umur persaraan dalam tempoh 15 tahun?',
    },
    dk_born: {
      title: 'Tahun lahir',
      info: 'Tahun lahir menentukan potongan tambahan bagi mereka yang hampir mencapai umur persaraan.',
      options: {
        other: 'Tahun lain',
      },
    },
    dk_pensioner: {
      title: 'Adakah anda pesara?',
      info: 'Dengan folkepension, førtidspension, seniorpension atau tidlig pension. Pencen kerja atau pencen swasta sahaja tidak dikira.',
    },
    dk_family: {
      title: 'Anak',
    },
    dk_single_parent: {
      title: 'Adakah anda menerima elaun anak tambahan untuk ibu atau bapa tunggal?',
      info: '“Ekstra børnetilskud” sepanjang tahun.',
    },
    tr_declared: {
      title: 'Adakah gaji anda perlu dilaporkan dalam borang nyata?',
      info: 'Jika anda mempunyai sekurang-kurangnya dua majikan, jumlah gaji bercukai daripada semua majikan kecuali seorang mesti melebihi 400,000 TL pada 2026 (kira-kira 511,000 TL pada 2027). Atau jumlah keseluruhan melebihi 5,300,000 TL (kira-kira 6,774,000 TL).',
    },
    tr_abroad: {
      title: 'Adakah anda mempunyai pendapatan dari luar negara, atau dividen yang besar?',
      info: 'Jika ya, anda memfailkan borang nyata untuk pendapatan itu pada bulan Mac.',
    },
    tr_trade: {
      title: 'Apakah jenis perniagaan anda?',
      info: 'Jangan masukkan untung di bawah kaedah ringkas (basit usul), serta pendapatan kandungan atau aplikasi melalui akaun bank yang memotong 15%: kedua-duanya tidak dicukai lagi.',
      options: {
        trader: 'Perdagangan',
        freelance: 'Profesion bebas',
      },
    },
    tr_disability: {
      title: 'Tahap ketidakupayaan',
      info: 'Kehilangan keupayaan bekerja sebanyak 80%, 60% atau 40% bagi anda atau tanggungan anda mengikut laporan yang diluluskan.',
      options: {
        none: 'Tiada',
        first: 'Tahap pertama',
        second: 'Tahap kedua',
        third: 'Tahap ketiga',
      },
    },
    tr_young: {
      title:
        'Adakah ini perniagaan pertama anda, dimulakan sebelum umur 29 dan dalam tiga tahun lepas?',
      info: 'Jika ya, sebahagian tetap daripada untungnya bebas cukai setiap tahun.',
    },
    tr_letting: {
      title: 'Kos manakah yang anda tolak daripada pendapatan sewaan?',
      info: 'Memilih kadar tetap lima belas peratus mengikat anda selama dua tahun. Faedah pinjaman bagi rumah yang anda sewakan tidak dikira sebagai kos.',
      options: {
        flat: 'Kadar tetap 15%',
        actual: 'Kos sebenar',
      },
    },
    tr_punctual: {
      title:
        'Adakah anda memfailkan borang dan membayar cukai tepat pada masanya selama tiga tahun?',
      info: 'Jika ya, cukai perniagaan anda dikurangkan sebanyak 5%.',
    },
    ua_trade: {
      title: 'Bagaimana perniagaan anda dicukai?',
      info: 'Caruman sosial (ЄСВ) dibayar berasingan dan tidak dikira di sini. Bagi kumpulan 1 dan 2, amaun tertinggi yang boleh dikenakan oleh majlis tempatan digunakan.',
      options: {
        group3: 'Cukai tunggal, kumpulan 3 (5% dan levi 1%)',
        group3vat: 'Cukai tunggal, kumpulan 3 dengan VAT (3% dan levi 1%)',
        group2: 'Cukai tunggal, kumpulan 2 (amaun tetap)',
        group1: 'Cukai tunggal, kumpulan 1 (amaun tetap)',
        general: 'Sistem am',
        professional: 'Profesion bebas',
      },
    },
    ua_abroad: {
      title: 'Adakah anda ada pendapatan dari luar negara?',
      info: 'Jika ya, anda mesti memfailkan selewat-lewatnya pada 30 April.',
    },
    ua_work: {
      title: 'Siapa yang membayar gaji anda?',
      info: 'Bayaran perkhidmatan (грошове забезпечення) tidak memberi rebat cukai.',
      options: {
        job: 'Majikan',
        military: 'Perkhidmatan tentera',
        police: 'Polis atau perkhidmatan menyelamat',
      },
    },
    ua_displaced: {
      title:
        'Adakah anda terpaksa berpindah, terlibat dalam pertempuran atau mengalami ketidakupayaan akibat perang?',
      info: 'Maka sewa dikira, apabila anda, pasangan, ibu bapa atau anak anda tidak memiliki rumah di luar wilayah yang diduduki atau menerima bayaran perumahan.',
    },
    ua_family: {
      title: 'Insurans hayat keluarga anda',
    },
    br_senior: {
      title: 'Adakah anda berumur 65 tahun ke atas dan menerima pencen?',
      info: 'Jika ya, sebahagian pencen bebas cukai mulai bulan anda mencapai umur 65 tahun.',
    },
    br_joint: {
      title: 'Adakah anda memfailkan satu borang nyata bersama pasangan?',
      info: 'Kedua-dua pendapatan dikenakan cukai mengikut satu jadual, jadi dua borang nyata biasanya lebih menjimatkan.',
    },
    br_family: {
      title: 'Tanggungan anda',
      info: 'Anak sehingga umur 21 tahun atau 24 tahun jika masih belajar, serta ibu bapa berpendapatan rendah. Setiap orang hanya boleh disertakan dalam satu borang nyata.',
    },
    mx_letting: {
      title: 'Kos manakah yang anda tolak daripada pendapatan sewaan?',
      options: {
        blind: 'Kadar tetap 35%, tanpa resit',
        actual: 'Kos sebenar, dengan invois',
      },
    },
    mx_pupils: {
      title: 'Murid sekolah swasta',
      info: 'Anda, pasangan, ibu bapa, anak atau cucu dengan pendapatan kurang daripada satu UMA tahunan (42,794.64 peso pada 2026).',
    },
    mx_family: {
      title: 'Ahli keluarga yang anda tanggung kosnya',
    },
    in_regime: {
      title: 'Rejim cukai',
      info: 'Rejim baharu ialah yang standard dan hampir tidak membenarkan tuntutan. Rejim lama dipilih dalam borang yang difailkan tepat pada masanya. Jika anda ada perniagaan, pilihan itu kekal, dan hanya boleh ditinggalkan sekali.',
      options: {
        best: 'Mana yang lebih menjimatkan',
        new: 'Rejim baharu',
        old: 'Rejim lama',
      },
    },
    in_age: {
      title: 'Umur anda pada 31 Mac',
    },
    in_trade: {
      title: 'Bagaimana perniagaan anda dicukai?',
      info: 'Perniagaan kecil boleh mengambil bahagian tetap daripada hasil kasarnya sebagai untung, tanpa rekod perakaunan: profesion sehingga ₹50 lakh, yang lain sehingga ₹2 crore, atau ₹75 lakh dan ₹3 crore dengan tunai paling banyak 5%. Profesion yang dimaksudkan ialah undang-undang, perubatan, kejuruteraan, seni bina, perakaunan, perundingan teknikal, reka bentuk dalaman, IT, setiausaha syarikat dan filem. Kerja komisen dan agensi memerlukan rekod perakaunan.',
      options: {
        profession: 'Khidmat profesional, 50% daripada hasil kasar',
        online: 'Perniagaan, bayaran melalui bank, 6%',
        cash: 'Perniagaan, bayaran tunai, 8%',
        books: 'Rekod perakaunan, hasil ditolak kos',
      },
    },
    in_disability: {
      title: 'Adakah anda mempunyai sijil ketidakupayaan?',
      options: {
        none: 'Tidak',
        some: '40% atau lebih',
        severe: '80% atau lebih',
      },
    },
    in_dependant: {
      title: 'Adakah anda menyara orang kurang upaya?',
      options: {
        none: 'Tidak',
        some: '40% atau lebih',
        severe: '80% atau lebih',
      },
    },
    in_senior_spouse: {
      title: 'Adakah pasangan anda berumur 60 tahun ke atas?',
    },
    in_senior_parents: {
      title: 'Adakah ibu atau bapa anda berumur 60 tahun ke atas?',
    },
    in_basic: {
      title: 'Gaji pokok dan elaun sara hidup',
      info: 'Jumlah tahunan pada slip gaji anda. Jika 0, separuh gaji anda digunakan.',
    },
    in_hra: {
      title: 'Elaun sewa rumah (HRA)',
      info: 'Jumlah elaun dalam gaji anda sepanjang tahun. Biarkan 0 jika tiada. Sewa akan dikira mengikut peraturan lain.',
    },
    in_metro: {
      title: 'Adakah anda menyewa di salah satu daripada lapan bandar besar?',
      info: 'Mumbai, Delhi, Kolkata, Chennai, Hyderabad, Pune, Ahmedabad atau Bengaluru.',
    },
    in_government: {
      title: 'Adakah anda bekerja dengan kerajaan?',
    },
    cn_trade: {
      title: 'Apakah jenis pendapatan perniagaan anda?',
      info: 'Cukai fi perkhidmatan (劳务报酬) diselesaikan bersama cukai gaji. Pemilik tunggal (个体工商户) mempunyai borang nyata sendiri dan buat masa ini hanya membayar separuh cukai; rakan kongsi atau pemilik firma milikan tunggal membayar dua kali ganda amaun yang ditunjukkan.',
      options: {
        fees: 'Fi perkhidmatan',
        trader: 'Pemilik tunggal (个体工商户)',
      },
    },
    cn_rent: {
      title: 'Adakah anda menyewa di bandar tempat anda bekerja?',
      info: 'Anda dan pasangan masing-masing tidak memiliki rumah di sana dan tidak menuntut potongan pinjaman rumah tahun ini. Amaun bergantung pada bandar.',
      options: {
        none: 'Tidak',
        big: 'Perbandaran, ibu wilayah atau bandar setaraf Shenzhen',
        middle: 'Bandar lain dengan lebih sejuta penduduk berdaftar',
        small: 'Bandar lebih kecil',
      },
    },
    cn_loan: {
      title: 'Adakah anda membayar balik pinjaman rumah pertama?',
      info: 'Sehingga 240 bulan untuk satu rumah sahaja sepanjang hayat. Masing-masing menuntut separuh jika kedua-duanya membeli rumah sebelum berkahwin.',
      options: {
        none: 'Tidak',
        full: 'Ya, saya menuntut sepenuhnya',
        half: 'Ya, kami masing-masing menuntut separuh',
      },
    },
    cn_study: {
      title: 'Adakah anda sedang belajar?',
      info: 'Pengajian ijazah dikira sehingga 48 bulan dan sijil dikira pada tahun dikeluarkan.',
      options: {
        none: 'Tidak',
        degree: 'Pengajian ijazah',
        certificate: 'Sijil profesional',
        both: 'Kedua-duanya',
      },
    },
    cn_let: {
      title: 'Apakah yang anda sewakan?',
      options: {
        home: 'Rumah',
        shop: 'Kedai, pejabat atau tempat letak kereta',
      },
    },
    cn_months: {
      title: 'Bulan yang tidak dikira pada {{year}}',
      info: 'Setiap amaun dikira mengikut bulan: sewa dari permulaan perjanjian sewa, pinjaman dari bayaran balik pertama, anak dari kelahiran, ibu atau bapa dari bulan genap umur 60 tahun. Biarkan 0 untuk setahun penuh.',
    },
    cn_children: {
      title: 'Anak, dari lahir hingga tamat pengajian sepenuh masa',
      info: 'Termasuk ijazah kedoktoran. Ibu atau bapa menuntut sepenuhnya atau masing-masing menuntut separuh.',
    },
    cn_elders: {
      title: 'Adakah ibu atau bapa anda berumur 60 tahun ke atas?',
    },
    cn_siblings_question: {
      title: 'Siapa lagi yang menyara mereka?',
      info: 'Dibahagi sama rata di sini. Anda boleh bersetuju dengan pembahagian lain sehingga ¥1,500 sebulan seorang.',
    },
    nz_supported: {
      title:
        'Adakah anda menerima bantuan atau NZ Super, atau anda atau pasangan menerima Working for Families?',
      info: 'Pencen veteran dikira seperti NZ Super. Jika ya, rebat penerima pendapatan bebas tidak terpakai. Working for Families sendiri tidak dikira di sini.',
    },
    nz_childcare: {
      title: 'Adakah anda membayar kos penjagaan anak berumur 5 tahun ke bawah?',
      info: 'Di pusat pendidikan awal kanak-kanak berlesen atau kōhanga reo.',
    },
    nz_partner_income: {
      title: 'Pendapatan tahunan pasangan anda',
      info: 'FamilyBoost mengambil kira pendapatan isi rumah. Masukkan 0 jika tiada.',
    },
    jp_single_parent: {
      title: 'Adakah anda menyara anak seorang diri?',
      info: 'Anak tanpa had umur dengan pendapatan sehingga ¥620,000 dan anda tidak tinggal bersama pasangan.',
    },
    au_pension: {
      title: 'Adakah anda menerima Age Pension?',
      info: 'Anda dikira layak jika hanya pendapatan atau aset yang menghalang anda daripada menerimanya. Kelayakan ini menentukan rebat warga emas dan rebat insurans kesihatan.',
      options: {
        paid: 'Ya, saya menerimanya',
        qualify: 'Tidak, tetapi saya layak',
        no: 'Tidak, saya tidak layak',
      },
    },
    au_partner_senior: {
      title: 'Adakah pasangan anda juga layak mendapat Age Pension?',
      info: 'Baki rebat warga emas yang tidak digunakan oleh pasangan akan dipindahkan kepada anda.',
    },
    es_loyal_giver: {
      title:
        'Adakah anda memberi kepada badan yang sama sebanyak itu setiap tahun dalam dua tahun lepas?',
      info: 'Jika ya, 45% daripada derma melebihi €250 ditolak daripada cukai anda, bukan 40%.',
    },
    es_disability: {
      title: 'Adakah anda mempunyai sijil ketidakupayaan?',
      options: {
        none: 'Tidak',
        some: '33% hingga 64%',
        help: '33% hingga 64% dan saya memerlukan bantuan',
        severe: '65% atau lebih',
      },
    },
    es_spouse_age: {
      title: 'Umur pasangan anda pada 31 Disember',
    },
    es_spouse_disability: {
      title: 'Adakah pasangan anda mempunyai sijil ketidakupayaan?',
      options: {
        none: 'Tidak',
        some: '33% hingga 64%',
        help: '33% hingga 64% dan memerlukan bantuan',
        severe: '65% atau lebih',
      },
    },
    es_disabled_family: {
      title: 'Adakah sesiapa antara mereka kurang upaya?',
    },
    no_drawing: {
      title: 'Berapakah bahagian pencen yang anda terima?',
      info: 'Lihat uttaksgrad anda di Nav.',
    },
    us_spouse_age: {
      title: 'Umur pasangan anda pada 31 Disember',
    },
    id_marital: {
      title: 'Status perkahwinan pada 1 Januari',
      info: 'Cukai muktamad isteri yang mempunyai seorang majikan kekal berasingan. Pendapatannya digabungkan jika dia menjalankan perniagaan atau mempunyai beberapa majikan. Jika suami dan isteri masing-masing memfailkan borang nyata, kerana harta berasingan (PH) atau atas pilihan isteri (MT), satu cukai atas kedua-dua pendapatan dibahagi mengikut pendapatan masing-masing.',
      options: {
        single: 'Bujang',
        apart: 'Berkahwin, pendapatan pasangan tidak digabungkan',
        wife: 'Wanita berkahwin, atas gaji sendiri',
        added: 'Berkahwin, kedua-dua pendapatan dalam satu borang nyata',
        split: 'Berkahwin, masing-masing memfailkan borang nyata',
      },
    },
    id_spouse_net: {
      title: 'Pendapatan bersih tahunan pasangan anda',
      info: 'Selepas ditolak perbelanjaan pekerjaan dan caruman pencen, seperti dalam borang nyata pasangan.',
    },
    id_spouse_pay: {
      title: 'Adakah pendapatan yang satu lagi daripada pekerjaan?',
      info: 'Pilih Tidak untuk perniagaan dan masukkan keuntungannya.',
    },
    id_borne: {
      title: 'Adakah kerajaan menanggung cukai atas gaji anda?',
      info: 'PPh 21 DTP pada 2026 meliputi tekstil, pakaian, kasut, kulit, perabot dan pelancongan bagi gaji sehingga Rp10 juta sebulan.',
    },
    se_born_1959: {
      title: 'Adakah anda lahir pada 1959?',
      info: 'Jika ya, perniagaan anda membayar caruman penuh pada 2026. Pilih Tidak jika anda menerima pencen kerajaan penuh sepanjang tahun.',
    },
    tr_high_income: {
      title: 'Adakah jumlah pendapatan anda melebihi had pengecualian cukai sewa?',
      info: '1,500,000 TL sebelum cukai pada 2026 dan kira-kira 1,917,000 TL pada 2027. Gaji, faedah dan pencen turut dikira.',
    },
    vn_trade: {
      title: 'Apakah jenis perniagaan anda?',
      options: {
        services: 'Perkhidmatan',
        goods: 'Jualan barangan',
        production: 'Pengeluaran atau pengangkutan',
        digital: 'Kandungan digital, sewaan barangan, komisen ejen',
        other: 'Lain-lain',
      },
    },
    ca_oas: {
      title: 'Old Age Security yang anda terima',
      info: 'Kotak 18 pada T4A(OAS) anda. Masukkan juga di bawah pendapatan lain. Pendapatan bersih melebihi $95,323 pada 2026, atau $97,801 pada 2027, bermakna sebahagian perlu dibayar balik.',
    },
    ie_spouse_65: {
      title: 'Adakah pasangan anda berumur 65 tahun ke atas?',
    },
    ie_bereaved: {
      title: 'Bilakah pasangan anda meninggal dunia?',
      info: 'Ibu atau bapa mendapat rebat tambahan selama lima tahun selepas itu.',
      options: {
        longer: 'Lebih lima tahun lalu',
        same: 'Pada {{year}}',
        one: 'Setahun sebelumnya',
        two: 'Dua tahun sebelumnya',
        three: 'Tiga tahun sebelumnya',
        four: 'Empat tahun sebelumnya',
        five: 'Lima tahun sebelumnya',
      },
    },
    it_bonus_paid: {
      title: 'Adakah majikan anda memasukkan bonus untuk pekerja bergaji rendah?',
      info: '“Trattamento integrativo” dan “somma aggiuntiva” pada slip gaji anda. Pekerja domestik yang majikannya tidak memotong cukai menerima bonus ini melalui borang nyata.',
    },
    ie_welfare: {
      title: 'Pencen kerajaan atau bantuan kebajikan bercukai lain',
      info: 'Untuk tahun itu. Ia dicukai, tetapi bebas USC dan PRSI.',
    },
    ie_part_time: {
      title: 'Adakah semua kursus itu separuh masa?',
    },
  },
  options: {
    single: 'Bujang',
    married: 'Berkahwin',
    divorced: 'Bercerai',
    widowed: 'Balu / duda',
    salary: 'Gaji',
    business: 'Perniagaan atau kerja bebas',
    rental: 'Sewaan',
    investment: 'Dividen & faedah',
  },
  counts: {
    child_under: 'Bawah {{age}} tahun',
    child_between: '{{from}} hingga {{to}}',
    child_disabled: 'Kurang upaya',
    hk_children_older: 'Anak yang lebih tua',
    hk_children_young: 'Lahir pada tahun cukai ini atau sebelumnya',
    hk_parents60_home: 'Ibu bapa 60 tahun ke atas, tinggal bersama anda',
    hk_parents60: 'Ibu bapa 60 tahun ke atas, tinggal di tempat lain',
    hk_parents55_home: 'Ibu bapa 55 hingga 59 tahun, tinggal bersama anda',
    hk_parents55: 'Ibu bapa 55 hingga 59 tahun, tinggal di tempat lain',
    hk_siblings: 'Adik-beradik yang belum berkahwin',
    hk_care_homes: 'Ibu bapa di rumah jagaan yang anda biayai',
    hk_disabled_dependants: 'Daripada semua ini, yang kurang upaya',
    hk_insured: 'Orang yang diinsuranskan',
    dependants: 'Tanggungan',
    kr_children_older: 'Lahir pada 2016 atau sebelumnya',
    kr_children_younger: 'Lahir mulai 2017',
    kr_newborns: 'Lahir atau diambil sebagai anak angkat pada tahun cukai ini',
    kr_parents: 'Ibu bapa atau adik-beradik 60 tahun ke atas',
    kr_seniors: 'Bilangan yang berumur 70 tahun ke atas, termasuk anda',
    kr_disabled: 'Bilangan yang kurang upaya atau menghidap penyakit serius, termasuk anda',
    kr_university: 'Ahli keluarga di universiti, tanpa mengira pendapatan',
    th_children_first: 'Anak',
    th_children_later: 'Anak kedua dan seterusnya yang lahir mulai 2018',
    th_parents: 'Ibu bapa',
    th_disabled_people: 'Orang kurang upaya dalam jagaan anda',
    jp_elders: '70 tahun ke atas',
    jp_elders_home: 'Ibu bapa 70 tahun ke atas, tinggal bersama anda',
    jp_disabled: 'Kurang upaya',
    jp_severe: 'Ketidakupayaan teruk',
    jp_severe_home: 'Saudara dengan ketidakupayaan teruk yang tinggal bersama anda',
    tw_preschool: 'Anak anda, 6 tahun ke bawah',
    tw_minors: 'Anak anda, 7 hingga 17 tahun',
    tw_students: 'Anak di universiti',
    tw_others: 'Ibu bapa dan tanggungan lain',
    tw_over70: 'Antara ibu bapa dan datuk nenek anda, yang berumur 70 tahun atau lebih',
    tw_disabled: 'Bilangan pemegang kad OKU, termasuk anda',
    tw_in_care: 'Bilangan yang memerlukan penjagaan jangka panjang, termasuk anda',
    gb_children: 'Anak',
    ie_courses: 'Kursus pengajian tinggi yang anda bayar yurannya',
    ie_incapacitated: 'Anak yang hilang upaya secara kekal',
    ie_relatives: 'Saudara yang anda sara',
    ie_insured_children: 'Anak dalam polisi kesihatan yang dibayar majikan anda',
    ie_blind: 'Anda atau pasangan yang buta',
    us_in_care: 'Anak bawah 13 tahun atau kurang upaya di pusat jagaan harian',
    us_dependents: 'Tanggungan lain',
    us_students: 'Pelajar dalam empat tahun pertama pengajian kolej',
    us_blind: 'Anda atau pasangan yang buta',
    au_children: 'Anak dalam tanggungan',
    au_uncovered: 'Bilangan bulan tanpa perlindungan hospital swasta',
    ca_disabled_children: 'Daripada jumlah ini, yang mendapat rebat cukai kurang upaya',
    de_children: 'Anak yang melayakkan anda menerima manfaat anak',
    de_under_14: 'Daripada jumlah ini, yang berumur bawah 14 tahun',
    de_students: 'Anak dewasa yang mengikuti latihan dan tinggal berasingan',
    de_relatives: 'Saudara yang memerlukan bantuan kewangan daripada anda dan menerimanya',
    fr_children: 'Anak yang tinggal bersama anda',
    fr_shared: 'Anak di bawah hak penjagaan bersama',
    fr_under_6: 'Daripada semua ini, yang berumur bawah 6 tahun pada 1 Januari',
    fr_disabled: 'Anda atau ahli isi rumah yang mempunyai kad OKU',
    fr_elders: 'Anda atau pasangan yang berumur lebih 65 tahun atau kurang upaya',
    fr_adults: 'Anak dewasa yang anda sara tetapi tidak disertakan dalam borang nyata anda',
    es_children: 'Anak',
    es_under_3: 'Daripada jumlah ini, yang berumur bawah 3 tahun',
    es_parents_65: 'Ibu bapa 65 hingga 74 tahun',
    es_parents_75: 'Ibu bapa 75 tahun ke atas',
    es_disabled_children: 'Anak, 33% hingga 64%',
    es_severe_children: 'Anak, 65% atau lebih',
    es_disabled_parents: 'Ibu bapa, 33% hingga 64%',
    es_severe_parents: 'Ibu bapa, 65% atau lebih',
    it_parents: 'Ibu bapa atau datuk nenek yang tinggal bersama anda',
    pt_shared: 'Anak mereka yang tinggal separuh masa dengan ibu atau bapa yang lain',
    pt_parents: 'Ibu bapa atau datuk nenek yang tinggal bersama anda',
    pt_disabled_family: 'Daripada semua ini, yang tahap ketidakupayaannya 60% atau lebih',
    pl_children: 'Anak',
    no_special: '12 tahun ke atas dan memerlukan penjagaan khas',
    dk_supported: 'Anak yang tinggal di tempat lain dan anda bayar nafkahnya',
    ua_insured: 'Pasangan, ibu bapa atau anak anda yang insurans hayat atau pencennya anda bayar',
    br_pupils:
      'Anda dan tanggungan yang yuran sekolahnya anda bayar, termasuk atas perintah mahkamah',
    mx_kindergarten: 'Preescolar',
    mx_primary: 'Primaria',
    mx_secondary: 'Secundaria',
    mx_technical: 'Profesional técnico',
    mx_high: 'Bachillerato',
    mx_relatives: 'Pasangan, ibu bapa, datuk nenek, anak atau cucu yang berpendapatan rendah',
    cn_whole: 'Saya tuntut sepenuhnya',
    cn_shared: 'Dikongsi sama rata',
    cn_siblings: 'Adik-beradik',
    cn_months_home: 'Tanpa sewa atau pinjaman',
    cn_months_study: 'Tanpa kursus ijazah',
    cn_months_child: 'Sebelum anak lahir',
    cn_months_elder: 'Sebelum ibu atau bapa berumur 60 tahun',
    ca_infirm:
      'Saudara dewasa berpendapatan rendah yang bergantung pada anda kerana sakit atau kurang upaya',
  },
  groups: {
    kr_retirement: {
      title: 'Simpanan pencen & IRP',
      allowed: 'Bayaran anda sendiri ke dalam akaun simpanan pencen atau IRP',
      not_allowed: 'Bahagian majikan anda\nAkaun pasangan anda',
    },
    th_retirement: {
      title: 'Simpanan persaraan',
      allowed:
        'Kumpulan wang simpanan pekerja, GPF, RMF dan National Savings Fund\nInsurans anuiti menggunakan baki had',
      not_allowed: 'Caruman majikan anda\nThai ESG yang mempunyai had tersendiri',
    },
    th_life: {
      title: 'Insurans hayat & kesihatan',
      allowed: 'Insurans hayat anda dan insurans kesihatan berkongsi had yang sama',
      not_allowed: 'Polisi untuk anak\nBil perubatan',
    },
    mx_general: {
      title: 'Had umum',
      allowed:
        'Kos perubatan, cermin mata, insurans kesihatan, faedah gadai janji, bas sekolah, pengebumian dan derma berkongsi had ini',
      not_allowed:
        'Yuran pengajian, simpanan persaraan dan kos berkaitan ketidakupayaan yang mempunyai had masing-masing',
    },
    tr_schooling: {
      title: 'Pendidikan & kesihatan',
      allowed:
        'Kedua-duanya berkongsi had satu persepuluh daripada pendapatan dalam borang nyata anda',
      not_allowed: 'Premium insurans yang mempunyai had tersendiri',
    },
  },
  lines: {
    hk_basic: {
      title: 'Pelepasan asas',
      allowed: 'Semua yang dikenakan cukai atas gaji di Hong Kong',
    },
    hk_married: {
      title: 'Pelepasan pasangan',
      allowed: 'Pasangan tanpa gaji\nPasangan yang ditaksir bersama',
    },
    hk_child: {
      title: 'Pelepasan anak',
      allowed:
        'Anak belum berkahwin di bawah 18 tahun\nSehingga umur 24 tahun jika belajar sepenuh masa\nDua kali ganda amaun bagi dua tahun cukai pertama',
    },
    hk_single_parent: {
      title: 'Pelepasan ibu atau bapa tunggal',
      allowed: 'Anda penjaga tunggal atau utama anak yang anda tuntut',
    },
    hk_parent: {
      title: 'Ibu bapa dan datuk nenek',
      allowed:
        'Tinggal di Hong Kong dan berumur 55 tahun ke atas\nDua kali ganda amaun jika tinggal bersama anda',
    },
    hk_sibling: {
      title: 'Adik-beradik',
      allowed: 'Belum berkahwin dan kebanyakannya di bawah jagaan anda, mengikut syarat umur anak',
    },
    hk_disabled: {
      title: 'Pelepasan individu kurang upaya',
      allowed: 'Sesiapa yang layak menerima Disability Allowance',
    },
    hk_disabled_dependant: {
      title: 'Tanggungan kurang upaya',
      allowed: 'Ahli keluarga yang anda tuntut dan layak menerima Disability Allowance',
    },
    hk_education: {
      title: 'Pendidikan sendiri',
      allowed:
        'Yuran kursus berkaitan kerja di institusi yang diiktiraf\nYuran peperiksaan untuk kelayakan kerja',
      not_allowed:
        'Kelas hobi dan guru tuisyen persendirian\nYuran yang dibayar balik oleh majikan atau dana',
    },
    hk_rent: {
      title: 'Sewa',
      allowed:
        'Sewa kediaman utama di bawah perjanjian sewa yang disetemkan\nFi pengurusan yang termasuk dalam sewa',
      not_allowed: 'Perumahan awam\nTuan rumah ialah ahli keluarga atau syarikat anda sendiri',
    },
    hk_home_loan: {
      title: 'Faedah pinjaman rumah',
      allowed:
        'Bahagian anda daripada faedah pinjaman rumah yang anda diami\nUntuk 20 tahun cukai kesemuanya',
      not_allowed: 'Bayaran balik pokok pinjaman\nFaedah sebelum anda mula mendiami rumah',
    },
    hk_mpf: {
      title: 'Caruman MPF',
      allowed: 'Caruman wajib anda sebanyak 5%\nCaruman ORSO sehingga amaun yang sama',
      not_allowed: 'Caruman 5% majikan anda\nCaruman sukarela biasa',
    },
    hk_vhis: {
      title: 'Insurans kesihatan sukarela (VHIS)',
      allowed:
        'Premium bagi pelan VHIS yang diperakui\nPelan untuk pasangan, anak, ibu bapa atau adik-beradik anda',
      not_allowed:
        'Perlindungan perubatan yang bukan pelan VHIS diperakui\nBahagian insurans hayat dalam sesuatu polisi',
    },
    hk_annuity: {
      title: 'Anuiti & caruman sukarela MPF',
      allowed: 'Bayaran ke akaun TVC anda sendiri\nPremium anuiti tertunda yang diperakui',
      not_allowed: 'Caruman sukarela MPF biasa\nAnuiti yang tidak diperakui',
    },
    hk_care_home: {
      title: 'Rumah jagaan ibu bapa',
      allowed: 'Bilik, makanan dan penjagaan kejururawatan di rumah jagaan berlesen di Hong Kong',
      not_allowed:
        'Bil perubatan yang dikenakan melalui rumah jagaan\nIbu atau bapa yang anda tuntut elaunnya juga',
    },
    hk_fertility: {
      title: 'Rawatan kesuburan',
      allowed:
        'IVF serta ujian dan ubat berkaitan di pusat berlesen di Hong Kong, dengan bukti yang ditandatangani pusat itu',
      not_allowed: 'Rawatan di luar Hong Kong\nPembekuan telur tanpa sebab perubatan',
    },
    hk_work_costs: {
      title: 'Kos pekerjaan anda',
      allowed:
        'Yuran satu badan profesional yang diwajibkan oleh pekerjaan anda\nDobi untuk pakaian seragam yang wajib dipakai',
      not_allowed: 'Perjalanan ke tempat kerja dan pulang\nApa-apa yang dibayar balik oleh majikan',
    },
    hk_let_interest: {
      title: 'Faedah pinjaman rumah sewa',
      allowed: 'Faedah pinjaman yang digunakan untuk membeli rumah yang anda sewakan',
      not_allowed:
        'Bulan rumah itu kosong atau anda tinggal di situ\nBayaran balik pinjaman itu sendiri',
    },
    hk_rental_expense: {
      title: 'Cukai pintu dan sewa tak dapat dikutip',
      allowed: 'Cukai pintu yang anda bayar sebagai pemilik\nSewa yang tidak lagi dapat dikutip',
      not_allowed: 'Pembaikan dan yuran pengurusan: seperlima daripada sewa ditolak untuk kos ini',
    },
    hk_donations: {
      title: 'Derma',
      allowed:
        'Wang yang diberikan kepada badan amal dalam senarai IRD, atau kepada kerajaan untuk tujuan amal',
      not_allowed:
        'Tiket cabutan bertuah, pertunjukan dan bazar\nHadiah di bawah HK$100 sepanjang tahun',
    },
    vn_self: {
      title: 'Potongan diri anda',
      allowed: 'Setiap pemastautin yang bergaji, untuk tahun penuh',
    },
    vn_dependants: {
      title: 'Tanggungan',
      allowed: 'Setiap tanggungan yang didaftarkan, untuk tahun penuh',
    },
    vn_insurance: {
      title: 'Insurans wajib',
      allowed: 'Insurans sosial, kesihatan dan pengangguran yang dipotong daripada gaji anda',
      not_allowed: 'Bahagian majikan anda',
    },
    vn_medical: {
      title: 'Kos perubatan',
      allowed:
        'Rawatan di Vietnam dalam senarai insurans kesihatan, untuk anda atau tanggungan\nInvois dan senarai kos daripada hospital',
      not_allowed:
        'Rawatan di luar senarai itu, atau di luar negara\nApa yang dibayar oleh insurans atau majikan anda\nBorang nyata yang diselesaikan oleh majikan anda',
    },
    vn_tuition: {
      title: 'Yuran pengajian',
      allowed:
        'Yuran dari prasekolah hingga universiti, atau kursus vokasional\nUntuk anda atau tanggungan, dengan invois',
      not_allowed:
        'Sekolah di luar negara dan kos yang bukan yuran pengajian\nPenyata yang diselesaikan oleh majikan anda',
    },
    vn_pension_life: {
      title: 'Pencen & insurans hayat',
      allowed:
        'Polisi pencen sukarela dan premium insurans hayat\nCaruman majikan anda untuk anda dikira dalam had',
      not_allowed: 'Perlindungan kesihatan dan produk simpanan',
    },
    vn_voluntary_insurance: {
      title: 'Insurans awam sukarela',
      allowed:
        'Insurans sosial atau kesihatan sukarela yang anda beli sendiri\nInsurans liabiliti yang diwajibkan oleh profesion anda',
      not_allowed: 'Insurans kesihatan swasta\nBahagian yang dibayar oleh kerajaan',
    },
    vn_charity: {
      title: 'Derma',
      allowed:
        'Dana amal dan dana pengajian yang diiktiraf kerajaan\nRumah untuk kanak-kanak, orang kurang upaya atau warga emas',
      not_allowed: 'Wang yang diberikan terus kepada seseorang',
    },
    vn_hardship: {
      title: 'Bencana & penyakit serius',
      allowed:
        'Pembaikan selepas kebakaran, banjir atau kemalangan\nRawatan penyakit serius yang tersenarai, setelah pejabat cukai bersetuju',
      not_allowed:
        'Kos yang juga dituntut sebagai kos perubatan\nApa yang ditanggung oleh insurans',
    },
    kr_employment: {
      title: 'Potongan pekerjaan',
      allowed: 'Semua orang yang bergaji, mengikut skala gaji',
    },
    kr_people: {
      title: 'Anda dan keluarga anda',
      allowed:
        'Anda, pasangan, ibu bapa dan anak yang berpendapatan rendah\nLebih banyak bagi mereka yang berumur 70 tahun ke atas, orang kurang upaya atau ibu atau bapa tunggal',
    },
    kr_family_credit: {
      title: 'Rebat anak & perkahwinan',
      allowed:
        'Anak yang lahir sehingga 2016\nKelahiran, pengangkatan atau perkahwinan dalam tahun itu, jika undang-undang memberikannya',
    },
    kr_pension: {
      title: 'Pencen kebangsaan',
      allowed: 'Bahagian anda sendiri, seperti dalam perakuan gaji anda',
      not_allowed: 'Bahagian majikan anda',
    },
    kr_social: {
      title: 'Insurans kesihatan & pekerjaan',
      allowed:
        'Bahagian anda sendiri bagi insurans kesihatan, penjagaan jangka panjang dan pekerjaan',
      not_allowed: 'Bahagian majikan anda',
    },
    kr_credit_card: {
      title: 'Kad kredit',
      allowed:
        'Perbelanjaan harian melebihi suku daripada gaji anda\nKad pasangan, ibu bapa dan anak anda, jika pendapatan mereka rendah\nMulai 2027, tambang bas dan kereta api juga',
      not_allowed:
        'Utiliti, cukai dan kereta baharu\nYuran sekolah, perbelanjaan di luar negara, atau kad abang atau kakak anda',
    },
    kr_debit_card: {
      title: 'Kad debit & resit tunai',
      allowed:
        'Kad debit dan wang tunai dengan resit tunai (현금영수증)\nMulai 2027, tambang bas dan kereta api juga',
      not_allowed:
        'Utiliti, cukai dan kereta baharu\nApa yang sudah anda kira sebagai sewa atau insurans',
    },
    kr_culture: {
      title: 'Budaya & sukan',
      allowed: 'Buku, filem, pertunjukan dan muzium\nMasuk gim dan kolam renang',
      not_allowed:
        'Kelas dan latihan peribadi\nBuku yang dibeli dengan kad yang sudah dikira di atas\nKadar lebih tinggi pada 2026, bagi gaji melebihi ₩70 juta',
    },
    kr_market: {
      title: 'Pasar tradisional',
      allowed: 'Pembelian di pasar tradisional yang berdaftar',
      not_allowed: 'Pasar raya dan kedai dalam talian',
    },
    kr_transport: {
      title: 'Pengangkutan awam',
      allowed: 'Bas, kereta api bawah tanah dan kereta api',
      not_allowed: 'Teksi dan penerbangan',
    },
    kr_housing_savings: {
      title: 'Simpanan langganan perumahan',
      allowed: 'Deposit ke akaun 주택청약종합저축',
      not_allowed:
        'Akaun yang ditutup awal\nIsi rumah yang memiliki rumah, atau gaji melebihi ₩70 juta',
    },
    kr_jeonse: {
      title: 'Pinjaman jeonse',
      allowed: 'Bayaran balik dan faedah pinjaman untuk deposit anda',
      not_allowed: 'Pinjaman yang diambil lebih tiga bulan selepas berpindah masuk',
    },
    kr_mortgage: {
      title: 'Faedah gadai janji',
      allowed: 'Faedah pinjaman anda sendiri untuk satu-satunya rumah anda',
      not_allowed:
        'Bayaran balik pinjaman itu sendiri\nRumah kedua, atau rumah yang melebihi had harga\nMulai 2027, pinjaman baharu bagi rumah yang tidak anda diami',
    },
    kr_rent: {
      title: 'Sewa bulanan',
      allowed:
        'Sewa flat, officetel atau goshiwon tempat anda berdaftar\nPindahan wang dan perjanjian sewa sebagai bukti\nMulai 2027 pekerja muda mendapat 17%, tidak dikira di sini',
      not_allowed:
        'Deposit\nGaji melebihi ₩80 juta, atau pendapatan semua jenis melebihi ₩70 juta\nRumah melebihi 85 m² dengan harga rasmi melebihi ₩400 juta\nSewa yang dikira sebagai perbelanjaan kad',
    },
    kr_umbrella: {
      title: 'Payung Kuning',
      allowed: 'Bayaran ke 노란우산 oleh orang yang bekerja sendiri',
      not_allowed: 'Bayaran untuk orang lain',
    },
    kr_growth_fund: {
      title: 'Dana pertumbuhan negara',
      allowed: 'Bayaran ke akaun 국민성장펀드 sejak Mei 2026',
      not_allowed:
        'Wang yang dikeluarkan dalam tempoh tiga tahun\nSesiapa yang faedah dan dividennya melebihi ₩20 juta dalam salah satu daripada tiga tahun lepas',
    },
    kr_medical_self: {
      title: 'Perubatan: anda, 65+, anak kecil',
      allowed:
        'Hospital dan ubat untuk anda, sesiapa berumur 65 tahun ke atas, anak bawah 6 tahun pada 1 Januari, atau saudara kurang upaya\nCermin mata dan pusat pantang, sehingga had masing-masing',
      not_allowed: 'Apa yang dibayar balik oleh insurans\nPembedahan kosmetik dan makanan tambahan',
    },
    kr_medical_family: {
      title: 'Perubatan: ahli keluarga lain',
      allowed: 'Hospital dan ubat untuk pasangan, anak dan orang lain yang anda tanggung',
      not_allowed: 'Apa yang dibayar balik oleh insurans\nPembedahan kosmetik dan makanan tambahan',
    },
    kr_fertility: {
      title: 'Rawatan kesuburan',
      allowed: 'Rawatan dan ubat yang dipreskripsikan untuk ketidaksuburan',
      not_allowed: 'Kos yang dibayar oleh program awam',
    },
    kr_education_self: {
      title: 'Pendidikan anda sendiri',
      allowed:
        'Universiti, sekolah siswazah dan latihan kerja yang diiktiraf\nBayaran balik pinjaman pelajar anda sendiri',
      not_allowed: 'Kelas bahasa dan hobi\nApa yang dibayar oleh majikan anda',
    },
    kr_education_school: {
      title: 'Sekolah & prasekolah',
      allowed:
        'Yuran, makanan dan pakaian seragam, sehingga had bagi setiap anak\nPrasekolah, serta kelas seni atau sukan untuk kanak-kanak paling kecil',
      not_allowed: 'Akademi swasta untuk murid',
    },
    kr_education_university: {
      title: 'Yuran universiti keluarga',
      allowed: 'Yuran pengajian anak, pasangan atau adik-beradik, tanpa mengira pendapatan mereka',
      not_allowed:
        'Sekolah siswazah untuk ahli keluarga\nApa yang dibayar oleh biasiswa atau pinjaman pelajar itu sendiri',
    },
    kr_insurance: {
      title: 'Insurans',
      allowed: 'Insurans hayat, kemalangan dan kereta untuk anda atau tanggungan',
      not_allowed: 'Polisi simpanan\nPolisi ke atas orang yang bukan tanggungan',
    },
    kr_pension_savings: {
      title: 'Simpanan pencen',
      allowed: 'Bayaran anda ke akaun 연금저축',
      not_allowed: 'Akaun pasangan',
    },
    kr_irp: {
      title: 'Akaun persaraan (IRP)',
      allowed:
        'Bayaran anda sendiri ke dalam IRP atau pelan DC\nMulai 2027 pekerja muda mendapat 15%, tidak dikira di sini',
      not_allowed: 'Bahagian majikan anda',
    },
    kr_donations: {
      title: 'Derma',
      allowed: 'Badan amal berdaftar dan yuran kesatuan',
      not_allowed: 'Kumpulan keturunan dan perjumpaan semula sekolah',
    },
    kr_hometown: {
      title: 'Derma kampung halaman',
      allowed:
        'Pemberian anda sendiri kepada bandar selain tempat anda tinggal\nMulai 2027, pemberian kepada beberapa wilayah membawa manfaat lebih besar, tidak dikira di sini',
      not_allowed: 'Pemberian atas nama orang lain',
    },
    kr_political: {
      title: 'Derma politik',
      allowed: 'Pemberian anda sendiri kepada parti atau dana penyokongnya',
      not_allowed: 'Pemberian oleh syarikat',
    },
    th_expenses: {
      title: 'Kos pekerjaan',
      allowed: 'Gaji dan bayaran bebas: separuh daripadanya, sehingga had',
    },
    th_senior: {
      title: 'Berumur 65 tahun ke atas, atau OKU',
      allowed: 'Ditolak daripada pendapatan anda dahulu',
    },
    th_self: {
      title: 'Elaun peribadi',
      allowed: 'Semua orang yang memfailkan',
    },
    th_spouse: {
      title: 'Pasangan',
      allowed: 'Pasangan sah yang tiada pendapatan, atau dalam borang nyata bersama',
    },
    th_children: {
      title: 'Anak',
      allowed: 'Lebih banyak untuk anak kedua dan seterusnya, yang lahir dari 2018',
    },
    th_parents: {
      title: 'Ibu bapa',
      allowed:
        'Berumur 60 tahun ke atas dengan pendapatan rendah, sekali bagi setiap ibu atau bapa',
    },
    th_disabled: {
      title: 'Tanggungan OKU',
      allowed: 'Orang yang kad OKU-nya menamakan anda sebagai penjaga',
    },
    th_social: {
      title: 'Keselamatan sosial',
      allowed: 'Caruman anda sendiri di bawah seksyen 33, 39 atau 40',
      not_allowed: 'Bahagian majikan anda',
    },
    th_provident_fund: {
      title: 'Dana simpanan',
      allowed: 'Bayaran anda sendiri ke dana simpanan atau dana guru swasta',
      not_allowed: 'Caruman majikan anda',
    },
    th_life: {
      title: 'Insurans hayat',
      allowed: 'Polisi Thailand selama sepuluh tahun atau lebih',
      not_allowed: 'Rider\nPolisi yang membayar balik lebih seperlima premium setiap tahun',
    },
    th_health: {
      title: 'Insurans kesihatan',
      allowed: 'Polisi kesihatan anda sendiri',
      not_allowed: 'Bil perubatan\nPolisi pasangan atau anak',
    },
    th_parents_health: {
      title: 'Insurans kesihatan ibu bapa',
      allowed:
        'Polisi kesihatan untuk ibu bapa yang berpendapatan rendah\nSatu had untuk semua polisi itu, dikongsi dengan adik-beradik yang membayar',
      not_allowed: 'Ibu bapa pasangan anda, apabila pasangan anda berpendapatan',
    },
    th_rmf: {
      title: 'RMF',
      allowed: 'Unit yang dibeli tahun ini, dipegang lima tahun dan sehingga anda berumur 55 tahun',
      not_allowed: 'Unit yang dipindahkan daripada dana simpanan',
    },
    th_annuity: {
      title: 'Insurans anuiti',
      allowed:
        'Polisi anuiti sepuluh tahun atau lebih yang membayar mulai umur 55 tahun\nPolisi ini menggunakan dahulu baki ruang di bawah insurans hayat',
      not_allowed: 'Insurans hayat biasa',
    },
    th_nsf: {
      title: 'Dana Simpanan Negara',
      allowed: 'Bayaran anda sendiri ke กอช.',
      not_allowed: 'Caruman kerajaan',
    },
    th_thai_esg: {
      title: 'Thai ESG',
      allowed: 'Unit yang dibeli sebelum 31 Disember dan dipegang untuk tahun yang diperlukan',
      not_allowed: 'SSF dan dana biasa',
    },
    th_mortgage: {
      title: 'Faedah pinjaman rumah',
      allowed:
        'Faedah pinjaman yang dicagarkan pada rumah yang anda diami\nDibahagi sama rata antara peminjam bersama',
      not_allowed: 'Bayaran balik pinjaman itu sendiri',
    },
    th_maternity: {
      title: 'Penjagaan antenatal & bersalin',
      allowed: 'Pemeriksaan, ubat dan kelahiran, dengan resit',
      not_allowed: 'Apa yang dibayar oleh keselamatan sosial atau insurans',
    },
    th_solar: {
      title: 'Solar bumbung',
      allowed: 'Satu sistem bersambung grid sehingga 10 kW di rumah, dengan invois e-Tax',
      not_allowed: 'Sistem luar grid\nInvois kertas',
    },
    th_flood_home: {
      title: 'Pembaikan banjir: rumah',
      allowed:
        'Pembaikan dan bahan selepas banjir dari 15 Mei, di kawasan bencana yang diisytiharkan',
      not_allowed:
        'Perabot dan perkakas yang tidak dipasang tetap\nKerosakan di luar kawasan yang diisytiharkan',
    },
    th_flood_car: {
      title: 'Pembaikan banjir: kereta',
      allowed:
        'Pembaikan kereta atau motosikal selepas banjir dari 15 Mei, di kawasan bencana yang diisytiharkan',
      not_allowed: 'Kerosakan di luar kawasan yang diisytiharkan',
    },
    th_new_home: {
      title: 'Membina rumah baharu',
      allowed:
        'Apa yang anda bayar kepada kontraktor berdaftar VAT dari 9 April 2024 hingga 31 Disember 2025, pada tahun rumah siap\nHanya jutaan penuh dikira',
      not_allowed:
        'Apa-apa yang dibayar sejak Januari 2026\nKerja yang dimulakan di luar tempoh itu, dan pengubahsuaian',
    },
    th_art: {
      title: 'Seni Thailand',
      allowed: 'Seni visual oleh artis kebangsaan, Silpathorn atau berdaftar, dengan invois cukai',
      not_allowed: 'Karya artis lain, dan cenderamata',
    },
    th_political: {
      title: 'Derma parti politik',
      allowed:
        'Pemberian oleh warganegara Thailand kepada parti berdaftar\nMulai 2027 hanya melalui e-Donation',
      not_allowed: 'Pemberian daripada syarikat',
    },
    th_donations_double: {
      title: 'Derma yang dikira dua kali ganda',
      allowed:
        'Sekolah, universiti, hospital kerajaan, badan sukan dan yayasan tersenarai\nHanya melalui e-Donation',
      not_allowed: 'Pemberian yang sudah anda kira di bawah',
    },
    th_donations: {
      title: 'Derma lain',
      allowed: 'Kuil, yayasan dan badan amal, melalui e-Donation',
      not_allowed:
        'Resit kertas daripada mereka sejak Januari 2026\nPemberian pasangan, apabila pasangan anda tiada pendapatan',
    },
    jp_employment: {
      title: 'Potongan pekerjaan',
      allowed: 'Semua orang yang bergaji, mengikut skala',
    },
    jp_basic: {
      title: 'Potongan asas',
      allowed: 'Semua orang, berkurang apabila pendapatan meningkat',
    },
    jp_spouse: {
      title: 'Pasangan',
      allowed:
        'Pasangan sah yang bergaji rendah, selagi pendapatan anda sendiri ¥10 juta atau kurang',
    },
    jp_relatives: {
      title: 'Tanggungan',
      allowed:
        'Saudara berumur 16 tahun ke atas yang berpendapatan rendah\nLebih banyak bagi umur 19 hingga 22 tahun, dan dari 70 tahun',
    },
    jp_disability: {
      title: 'Ketidakupayaan',
      allowed:
        'Anda, atau pasangan atau saudara yang anda sara dengan gaji sehingga ¥1.36 juta\nPerakuan OKU, atau pengiktirafan pihak perbandaran mulai umur 65 tahun',
    },
    jp_alone: {
      title: 'Ibu atau bapa tunggal atau balu',
      allowed: 'Membesarkan anak seorang diri, atau balu, dengan pendapatan sehingga ¥5 juta',
    },
    jp_working_student: {
      title: 'Pelajar bekerja',
      allowed: 'Pelajar yang mempunyai pendapatan kecil sendiri',
    },
    jp_social: {
      title: 'Insurans sosial',
      allowed:
        'Insurans pencen, kesihatan, penjagaan dan pekerjaan yang anda bayar\nKeluarga anda juga, jika anda yang membayarnya',
      not_allowed: 'Premium yang dipotong daripada pencen saudara',
    },
    jp_ideco: {
      title: 'iDeCo',
      allowed: 'Bayaran anda sendiri yang didebitkan dalam tahun kalendar',
      not_allowed:
        'Bayaran ke dalam iDeCo pasangan\nCaruman majikan anda, yang juga mengurangkan had anda sendiri',
    },
    jp_mutual_aid: {
      title: 'Bantuan bersama perniagaan kecil',
      allowed: 'Bayaran anda sendiri ke 小規模企業共済',
      not_allowed: 'Bayaran untuk orang lain',
    },
    jp_life: {
      title: 'Insurans hayat',
      allowed: 'Premium pada perakuan penanggung insurans, kontrak dari 2012',
      not_allowed: 'Dividen polisi yang anda terima\nPolisi simpanan kurang lima tahun',
    },
    jp_life_medical: {
      title: 'Insurans perubatan & penjagaan',
      allowed: 'Polisi hospital, kanser dan penjagaan, kontrak dari 2012',
      not_allowed: 'Insurans kesihatan awam, yang diletakkan di atas',
    },
    jp_life_pension: {
      title: 'Insurans pencen persendirian',
      allowed: 'Polisi dengan rider pencen (税制適格特約)',
      not_allowed: 'Anuiti boleh ubah tanpa rider',
    },
    jp_earthquake: {
      title: 'Insurans gempa bumi',
      allowed: 'Perlindungan untuk rumah yang anda diami dan barang anda',
      not_allowed: 'Bahagian insurans kebakaran',
    },
    jp_medical: {
      title: 'Perbelanjaan perubatan',
      allowed:
        'Rawatan, ubat yang dipreskripsikan dan penjagaan gigi untuk keluarga yang tinggal bersama anda\nKereta api atau bas ke hospital',
      not_allowed: 'Pemeriksaan kesihatan dan vitamin\nPetrol dan tempat letak kereta',
    },
    jp_self_medication: {
      title: 'Ubat sendiri',
      allowed: 'Ubat bertanda untuk skim ini, dari farmasi',
      not_allowed:
        'Bersama perbelanjaan perubatan: hanya satu daripadanya dikira\nTahun tanpa pemeriksaan kesihatan atau vaksinasi',
    },
    jp_casualty: {
      title: 'Bencana & kecurian',
      allowed: 'Kos bencana atau kecurian kepada anda, selepas insurans',
      not_allowed: 'Penipuan\nRumah percutian dan barang berharga',
    },
    jp_donations: {
      title: 'Furusato & pemberian lain',
      allowed:
        'Furusato nozei, dan pemberian kepada badan yang diluluskan\nKebanyakan furusato nozei ditolak daripada cukai kediaman tahun depan, tidak ditunjukkan di sini',
      not_allowed:
        'Pemberian di bawah sistem sekali henti, jika anda tidak memfailkan borang nyata\nBayaran untuk masuk ke sekolah',
    },
    jp_npo: {
      title: 'Pemberian kepada NPO yang diperakui',
      allowed:
        'NPO yang diperakui dan badan kepentingan awam, apabila rebat lebih baik daripada potongan',
      not_allowed: 'Pemberian furusato\nPemberian yang sudah anda kira di atas',
    },
    jp_home_loan: {
      title: 'Rebat pinjaman perumahan',
      allowed:
        'Baki pinjaman pada akhir tahun, daripada perakuan pemberi pinjaman anda\nBaki yang tinggal ditolak daripada cukai kediaman, tidak ditunjukkan di sini',
      not_allowed:
        'Pinjaman daripada keluarga atau kurang sepuluh tahun\nTahun anda tidak tinggal di rumah itu',
    },
    tw_interest: {
      title: 'Faedah bank',
      allowed: 'Faedah daripada deposit bank, sebelum cukai',
      not_allowed: 'Faedah buku akaun pejabat pos\nFaedah bon dan bil, dicukai di punca',
    },
    tw_dividends: {
      title: 'Dividen',
      allowed: 'Dividen daripada syarikat Taiwan, sebelum cukai',
      not_allowed: 'Dividen dari luar negara',
    },
    tw_exemption: {
      title: 'Pengecualian',
      allowed:
        'Anda, pasangan dan setiap tanggungan\nLebih banyak dari umur 70 tahun, dan bagi anak bawah umur anda sendiri',
    },
    tw_standard: {
      title: 'Potongan standard',
      allowed: 'Semua orang yang tidak membuat potongan terperinci yang lebih besar',
    },
    tw_salary: {
      title: 'Potongan gaji',
      allowed: 'Setiap pencari nafkah yang bergaji',
    },
    tw_savings: {
      title: 'Potongan simpanan',
      allowed: 'Faedah daripada deposit bank, untuk isi rumah',
    },
    tw_disability: {
      title: 'Ketidakupayaan',
      allowed: 'Sesiapa dalam isi rumah yang mempunyai kad OKU',
    },
    tw_preschool: {
      title: 'Anak prasekolah',
      allowed: 'Anak anda sendiri berumur 6 tahun atau kurang, lebih banyak dari anak kedua',
    },
    tw_care: {
      title: 'Penjagaan jangka panjang',
      allowed:
        'Tahap penjagaan 2 hingga 8 dengan perkhidmatan yang digunakan, 90 hari di rumah jagaan, atau layak menggaji penjaga asing\nSehingga mana-mana pendapatan dicukai pada 20%, atau dividen pada 28%',
    },
    tw_living: {
      title: 'Perbezaan sara hidup asas',
      allowed: 'Bahagian kos sara hidup asas yang tidak dicapai oleh potongan anda yang lain',
    },
    tw_rent: {
      title: 'Sewa',
      allowed: 'Sewa untuk rumah anda, atau rumah anak yang belajar\nAsrama',
      not_allowed:
        'Bahagian yang ditanggung subsidi sewa\nRumah yang digunakan untuk perniagaan, atau di luar negara',
    },
    tw_tuition: {
      title: 'Yuran pengajian universiti',
      allowed: 'Yuran untuk anak di universiti atau kolej, termasuk di luar negara',
      not_allowed:
        'Yuran anda sendiri atau pasangan\nUniversiti terbuka, dan tiga tahun pertama kolej lima tahun\nApa yang dibayar kerajaan',
    },
    tw_social: {
      title: 'Insurans kesihatan & sosial',
      allowed:
        'Insurans kesihatan kebangsaan, buruh dan pencen kebangsaan untuk anda, pasangan, ibu bapa dan anak',
      not_allowed: 'Bahagian majikan anda',
    },
    tw_insurance: {
      title: 'Insurans hayat & kesihatan',
      allowed:
        'Polisi hayat, perubatan dan kemalangan, sehingga had bagi setiap orang yang diinsuranskan',
      not_allowed: 'Insurans kereta dan rumah\nPolisi ke atas adik-beradik',
    },
    tw_medical: {
      title: 'Perubatan & bersalin',
      allowed:
        'Hospital dan klinik awam atau yang dikontrak insurans kesihatan, untuk sesiapa dalam isi rumah',
      not_allowed: 'Apa yang dibayar oleh insurans\nRawatan kosmetik dan pusat pascakelahiran',
    },
    tw_mortgage: {
      title: 'Faedah pinjaman rumah',
      allowed:
        'Faedah pinjaman bank untuk membeli rumah sendiri, tempat salah seorang daripada anda berdaftar, melebihi potongan simpanan anda',
      not_allowed: 'Pinjaman pengubahsuaian dan pengguna\nRumah yang anda sewakan',
    },
    tw_disaster: {
      title: 'Kerugian bencana',
      allowed: 'Kerugian akibat taufan, gempa bumi atau kebakaran, dengan perakuan pejabat cukai',
      not_allowed: 'Apa yang ditanggung oleh insurans atau wang bantuan',
    },
    tw_charity: {
      title: 'Derma kepada badan amal',
      allowed: 'Badan amal, yayasan dan kumpulan budaya yang berdaftar',
      not_allowed: 'Pemberian kepada individu\nKumpulan yang tidak berdaftar',
    },
    tw_government: {
      title: 'Derma kepada kerajaan',
      allowed: 'Badan kerajaan dan angkatan tentera',
      not_allowed: 'Badan amal swasta',
    },
    tw_political: {
      title: 'Derma politik',
      allowed: 'Calon berdaftar, sehingga NT$100,000 setiap seorang, parti dan kumpulan politik',
      not_allowed: 'Parti yang mendapat kurang 1% undi pada pilihan raya lalu',
    },
    gb_interest: {
      title: 'Faedah simpanan',
      allowed: 'Faedah daripada bank dan persatuan pembangunan',
      not_allowed: 'Faedah ISA',
    },
    gb_dividends: {
      title: 'Dividen',
      allowed: 'Dividen daripada saham dan dana',
      not_allowed: 'Dividen dalam ISA atau pencen',
    },
    gb_personal: {
      title: 'Elaun Peribadi',
      allowed: 'Semua orang, berkurang apabila pendapatan melebihi £100,000',
    },
    gb_marriage: {
      title: 'Elaun Perkahwinan',
      allowed:
        'Dipindahkan oleh pasangan atau pasangan sivil, selagi anda membayar kadar asas (di Scotland, sehingga kadar pertengahan)',
    },
    gb_blind: {
      title: 'Elaun Orang Buta',
      allowed:
        'Sesiapa yang didaftarkan sebagai sangat terjejas penglihatan\nDi Scotland dan Ireland Utara, sesiapa yang tidak dapat melakukan kerja yang memerlukan penglihatan',
    },
    gb_subscriptions: {
      title: 'Yuran profesional',
      allowed: 'Badan dalam Senarai 3 HMRC, seperti daftar jururawat',
      not_allowed: 'Keahlian seumur hidup\nYuran yang dibayar oleh majikan anda',
    },
    gb_uniform: {
      title: 'Pakaian seragam & alatan',
      allowed: 'Kadar tetap HMRC untuk pekerjaan anda, atau basuhan dan pembaikan yang anda bayar',
      not_allowed: 'Pakaian harian, walaupun anda memakainya hanya untuk bekerja',
    },
    gb_mileage: {
      title: 'Batu perjalanan kerja',
      allowed:
        'Kadar HMRC bagi setiap batu ke pelanggan atau tapak lain, ditolak apa yang dibayar oleh majikan anda',
      not_allowed:
        'Perjalanan ulang-alik\nBahan api tambahan kepada kadar itu, atau kereta syarikat\nKadar penuh melebihi 10,000 batu setahun: 25p dari situ, 35p dari April 2027',
    },
    gb_travel: {
      title: 'Perjalanan & peralatan kerja',
      allowed: 'Kereta api, hotel dan peralatan yang hanya untuk kerja anda',
      not_allowed: 'Perjalanan ulang-alik\nApa yang dibayar balik oleh majikan anda',
    },
    gb_home_working: {
      title: 'Bekerja dari rumah',
      allowed: 'Jumlah mingguan tetap apabila pekerjaan anda tiada pejabat yang boleh anda gunakan',
      not_allowed: 'Memilih untuk bekerja di rumah',
    },
    gb_pension: {
      title: 'Bayaran pencen',
      allowed: 'Apa yang anda bayar ke pencen peribadi daripada gaji yang sudah dicukai',
      not_allowed:
        'Skim gaji bersih dan pengorbanan gaji: sudah ditolak daripada gaji anda\nBahagian majikan anda\nLebih £60,000 setahun secara keseluruhan, tanpa ruang tidak digunakan daripada tiga tahun lepas',
    },
    gb_pension_gross: {
      title: 'Pencen tanpa pelepasan',
      allowed: 'Bayaran ke skim yang tidak menambah apa-apa sendiri',
      not_allowed: 'Apa-apa yang sudah ditambah oleh penyedia anda',
    },
    gb_finance: {
      title: 'Faedah pinjaman tuan rumah',
      allowed: 'Faedah gadai janji dan yuran pinjaman bagi rumah yang anda sewakan',
      not_allowed: 'Bayaran balik pinjaman itu sendiri',
    },
    gb_eis: {
      title: 'Saham EIS',
      allowed: 'Saham baharu dengan perakuan EIS3',
      not_allowed: 'Saham majikan anda sendiri',
    },
    gb_seis: {
      title: 'Saham SEIS',
      allowed: 'Saham baharu dengan perakuan SEIS3',
      not_allowed: 'Saham yang dibeli daripada orang lain',
    },
    gb_vct: {
      title: 'Saham VCT',
      allowed: 'Saham baharu dalam Venture Capital Trust',
      not_allowed: 'Saham yang dibeli daripada orang lain',
    },
    gb_gift_aid: {
      title: 'Derma Gift Aid',
      allowed: 'Derma dengan akuan Gift Aid',
      not_allowed: 'Tiket acara, cabutan bertuah dan barangan',
    },
    gb_shares: {
      title: 'Saham atau tanah untuk badan amal',
      allowed: 'Saham tersenarai atau tanah di UK yang diberikan kepada badan amal',
      not_allowed: 'Pemberian kepada kelab sukan',
    },
    ie_dividends: {
      title: 'Dividen',
      allowed:
        'Dividen Ireland sebelum 25% ditolak daripadanya: 25% itu dikira sebagai sudah dibayar',
      not_allowed:
        'Dividen luar negara: itu pendapatan lain\nFaedah deposit dan dana Ireland, dicukai berasingan',
    },
    ie_personal: {
      title: 'Rebat peribadi',
      allowed: 'Semua orang, dua kali ganda bagi pasangan yang dicukai bersama',
    },
    ie_work_credit: {
      title: 'Rebat pekerja & pendapatan diperoleh',
      allowed: 'Setiap seorang daripada anda yang bergaji atau beruntung',
    },
    ie_widowed: {
      title: 'Rebat balu',
      allowed: 'Balu atau duda yang tidak mendapat rebat ibu atau bapa tunggal',
    },
    ie_single_parent: {
      title: 'Rebat ibu atau bapa tunggal',
      allowed: 'Anak yang tinggal bersama anda, dan jalur standard yang lebih luas',
    },
    ie_home_carer: {
      title: 'Rebat penjaga di rumah',
      allowed:
        'Pasangan yang menjaga di rumah, apabila ia lebih baik daripada jalur yang lebih luas',
    },
    ie_incapacitated: {
      title: 'Anak tidak berupaya',
      allowed: 'Setiap anak yang tidak mampu menyara diri secara kekal',
    },
    ie_relatives: {
      title: 'Saudara tanggungan',
      allowed: 'Saudara berpendapatan kecil yang anda sara',
    },
    ie_age: {
      title: 'Rebat umur',
      allowed: 'Anda atau pasangan, berumur 65 tahun ke atas',
    },
    ie_blind: {
      title: 'Rebat orang buta',
      allowed: 'Dengan perakuan pakar mata',
    },
    ie_landlord: {
      title: 'Pelepasan pendapatan sewaan',
      allowed: 'Seperlima daripada keuntungan sewaan anda, sehingga had',
    },
    ie_health: {
      title: 'Perbelanjaan kesihatan',
      allowed:
        'Bil doktor am, pakar dan hospital, ubat yang dipreskripsikan\nMahkota gigi, rawatan saluran akar dan pendakap, dengan Borang Med 2',
      not_allowed:
        'Tampalan, pembersihan, ujian mata dan cermin mata\nApa yang dibayar balik oleh insurans',
    },
    ie_rent: {
      title: 'Sewa',
      allowed: 'Rumah anda, atau tempat tinggal anak pelajar semasa penggal pengajian',
      not_allowed:
        'Deposit dan bil\nSewaan dengan HAP atau RAS, atau dengan saudara sebagai tuan rumah',
    },
    ie_tuition: {
      title: 'Yuran kolej',
      allowed:
        'Yuran pengajian dan sumbangan pelajar\nHanya bahagian yang melebihi jumlah tahunan dikira',
      not_allowed: 'Yuran pendaftaran dan peperiksaan\nApa yang dibayar oleh geran atau majikan',
    },
    ie_mortgage: {
      title: 'Faedah gadai janji',
      allowed:
        'Tambahan faedah yang anda bayar berbanding 2022, bagi rumah utama anda\nBaki antara €80,000 hingga €500,000 pada akhir 2022',
      not_allowed: 'Hartanah sewaan\nSemua faedah: hanya pertambahan yang dikira',
    },
    ie_employer_insurance: {
      title: 'Insurans kesihatan daripada kerja',
      allowed: 'Premium yang dibayar oleh majikan anda untuk anda dan keluarga',
      not_allowed: 'Polisi yang anda bayar sendiri: ia sudah lebih murah',
    },
    ie_pension: {
      title: 'Bayaran pencen',
      allowed: 'AVC, PRSA atau RAC yang anda bayar sendiri',
      not_allowed:
        'Apa yang sudah ditolak daripada gaji sebelum cukai\nCaruman majikan anda\nMy Future Fund',
    },
    ie_flat_rate: {
      title: 'Perbelanjaan kadar tetap',
      allowed:
        'Jumlah tetap bagi pekerjaan anda dalam senarai Revenue, seperti jururawat atau guru',
      not_allowed: 'Pekerjaan yang tiada dalam senarai',
    },
    ie_remote: {
      title: 'Bekerja dari rumah',
      allowed: 'Elektrik, pemanasan dan jalur lebar untuk hari anda bekerja di rumah',
      not_allowed: 'Komputer riba dan perabot\nApa yang dibayar oleh majikan anda untuknya',
    },
    ie_work_costs: {
      title: 'Perbelanjaan kerja lain',
      allowed:
        'Pendaftaran berkanun, alatan dan pakaian seragam yang diwajibkan oleh pekerjaan anda',
      not_allowed: 'Perjalanan ulang-alik, kursus dan yuran kesatuan',
    },
    ie_nursing_home: {
      title: 'Rumah jagaan',
      allowed: 'Yuran yang anda bayar untuk penjagaan dengan kejururawatan 24 jam',
      not_allowed: 'Bahagian HSE dalam Fair Deal',
    },
    ie_carer: {
      title: 'Mengambil penjaga bekerja',
      allowed: 'Orang yang anda ambil bekerja untuk menjaga saudara yang tidak berupaya',
      not_allowed: 'Pembantu rumah\nKos yang dibayar oleh HSE',
    },
    ie_income_protection: {
      title: 'Perlindungan pendapatan',
      allowed: 'Polisi diluluskan yang menggantikan gaji anda apabila sakit',
      not_allowed: 'Premium yang sudah ditolak oleh gaji sebelum cukai',
    },
    ie_maintenance: {
      title: 'Nafkah',
      allowed: 'Bayaran kepada bekas pasangan di bawah perintah mahkamah atau suratcara',
      not_allowed: 'Bayaran untuk anak\nBayaran sukarela',
    },
    us_interest: {
      title: 'Faedah & dividen biasa',
      allowed: 'Faedah bank dan dividen yang dicukai pada kadar biasa anda',
      not_allowed: 'Faedah bon perbandaran',
    },
    us_dividends: {
      title: 'Dividen layak & untung jangka panjang',
      allowed: 'Kotak 1b pada 1099-DIV anda\nUntung daripada aset yang dipegang lebih setahun',
      not_allowed: 'Untung daripada aset yang dipegang setahun atau kurang',
    },
    us_standard: {
      title: 'Potongan standard',
      allowed:
        'Semua orang yang tidak membuat potongan terperinci yang lebih besar\nLebih banyak pada umur 65 tahun, atau apabila buta',
    },
    us_senior: {
      title: 'Potongan warga emas',
      allowed:
        'Anda atau pasangan, berumur 65 tahun ke atas, berkurang pada pendapatan lebih tinggi',
    },
    us_se_half: {
      title: 'Separuh cukai bekerja sendiri',
      allowed: 'Sesiapa yang membayar cukai bekerja sendiri',
    },
    us_qbi: {
      title: 'Potongan pendapatan perniagaan',
      allowed:
        'Seperlima daripada keuntungan perniagaan anda\nBerkurang melebihi kira-kira $200,000 pendapatan ($400,000 bagi pasangan) tanpa pekerja, dan paling sedikit dalam undang-undang, kesihatan, perundingan atau kewangan',
    },
    us_children: {
      title: 'Rebat cukai anak',
      allowed:
        'Anak di bawah 17 tahun yang mempunyai nombor Social Security\nJumlah lebih kecil bagi tanggungan lain',
    },
    us_earned_income: {
      title: 'Rebat pendapatan diperoleh',
      allowed:
        'Gaji atau keuntungan lebih rendah, kebanyakannya dengan anak\nTanpa anak, dari umur 25 hingga 64 tahun\nDibayar walaupun anda tidak berhutang cukai',
    },
    us_charity: {
      title: 'Derma',
      allowed:
        'Derma melalui kad, cek atau gaji kepada badan amal\nSesetengahnya dikira tanpa potongan terperinci',
      not_allowed: 'Pemberian kepada individu atau kempen politik\nTiket cabutan bertuah',
    },
    us_goods: {
      title: 'Barangan yang didermakan',
      allowed:
        'Pakaian, perabot dan barangan lain yang diberikan kepada badan amal, pada nilai semasanya\nSaham yang dipegang lebih daripada setahun, sehingga 30% daripada pendapatan anda',
      not_allowed: 'Masa anda\nBarangan dalam keadaan buruk',
    },
    us_mortgage: {
      title: 'Faedah gadai janji',
      allowed:
        'Faedah sehingga $750,000 yang dipinjam untuk membeli, membina atau menambah baik rumah anda',
      not_allowed:
        'Bayaran balik pinjaman itu sendiri\nPinjaman ekuiti yang dibelanjakan untuk perkara lain',
    },
    us_salt: {
      title: 'Cukai negeri & tempatan',
      allowed: 'Cukai pendapatan atau jualan negeri, dan cukai harta',
      not_allowed: 'Cukai persekutuan dan gaji\nBayaran untuk perkhidmatan',
    },
    us_medical: {
      title: 'Perbelanjaan perubatan',
      allowed: 'Doktor, doktor gigi, preskripsi dan premium yang anda bayar sendiri',
      not_allowed: 'Pembedahan kosmetik\nPremium yang ditolak daripada gaji sebelum cukai',
    },
    us_ira: {
      title: 'IRA tradisional',
      allowed: 'Bayaran untuk tahun itu, sehingga tarikh akhir pemfailan',
      not_allowed: 'Bayaran Roth IRA dan 401(k)',
    },
    us_student_loan: {
      title: 'Faedah pinjaman pelajar',
      allowed: 'Faedah pada 1098-E anda',
      not_allowed: 'Bayaran balik pinjaman itu sendiri\nPinjaman daripada keluarga',
    },
    us_hsa: {
      title: 'Akaun simpanan kesihatan',
      allowed: 'Apa yang anda bayar sendiri',
      not_allowed: 'Apa yang dibayar oleh majikan atau gaji\nBulan yang menerima Medicare',
    },
    us_educator: {
      title: 'Perbelanjaan pendidik',
      allowed:
        'Bekalan bilik darjah untuk guru dan pembantu, pendidikan awal kanak-kanak hingga gred 12',
      not_allowed: 'Persekolahan di rumah',
    },
    us_se_health: {
      title: 'Insurans kesihatan bekerja sendiri',
      allowed: 'Premium untuk anda dan keluarga anda',
      not_allowed: 'Bulan apabila pelan di tempat kerja terbuka kepada anda',
    },
    us_se_pension: {
      title: 'SEP IRA',
      allowed: 'Bayaran anda ke SEP IRA untuk perniagaan anda',
      not_allowed: 'Pelan Roth\nBayaran untuk pekerja anda, yang merupakan kos perniagaan',
    },
    us_solo_401k: {
      title: 'Solo 401(k)',
      allowed:
        'Bayaran anda sebagai pemilik dan sebagai pekerja, tanpa kakitangan selain pasangan anda',
      not_allowed:
        'Pelan Roth\nBahagian had tahunan yang sudah anda gunakan dalam 401(k) di tempat kerja',
    },
    us_overtime: {
      title: 'Kerja lebih masa',
      allowed: 'Separuh tambahan bayaran satu setengah kali ganda, dalam kotak 12 W-2 anda',
      not_allowed: 'Gaji cuti\nKerja lebih masa yang hanya diberikan oleh kontrak',
    },
    us_tips: {
      title: 'Tip',
      allowed: 'Tip tunai dan kad dalam pekerjaan yang tersenarai oleh IRS',
      not_allowed: 'Caj perkhidmatan automatik\nTip yang melebihi untung perniagaan anda sendiri',
    },
    us_car_loan: {
      title: 'Faedah pinjaman kereta',
      allowed:
        'Kereta baharu yang dipasang di AS untuk kegunaan sendiri, dengan pinjaman dari 2025',
      not_allowed: 'Kereta terpakai dan kereta pajakan',
    },
    us_child_care: {
      title: 'Penjagaan anak & tanggungan',
      allowed: 'Taska, pengasuh atau kem harian supaya anda dapat bekerja',
      not_allowed: 'Kem bermalam dan yuran sekolah\nApa yang dibayar oleh FSA penjagaan',
    },
    us_college: {
      title: 'Kolej: empat tahun pertama',
      allowed:
        'Yuran pengajian, bayaran dan buku kursus bagi pelajar sekurang-kurangnya separuh masa',
      not_allowed:
        'Bilik, makan dan pengangkutan\nBayaran melebihi cukai anda, bagi kebanyakan pelajar bawah 24 tahun',
    },
    us_learning: {
      title: 'Kursus lain',
      allowed:
        'Yuran pengajian untuk mana-mana tahun kemudian, sekolah siswazah atau kemahiran kerja',
      not_allowed: 'Pelajar yang anda tuntut rebat kolejnya',
    },
    us_saver: {
      title: 'Rebat penyimpan',
      allowed: 'Apa yang anda bayar ke IRA atau 401(k), pada pendapatan lebih rendah',
      not_allowed: 'Pelajar sepenuh masa dan tanggungan',
    },
    au_standard: {
      title: 'Potongan standard',
      allowed: 'Semua orang yang bergaji, ditolak mana-mana perbelanjaan kerja yang anda tuntut',
    },
    au_low_income: {
      title: 'Rebat pendapatan rendah',
      allowed: 'Pendapatan lebih rendah, dikira oleh ATO',
    },
    au_worker: {
      title: 'Rebat pekerja Australia',
      allowed: 'Sesiapa yang membayar cukai atas gaji atau perniagaan',
    },
    au_senior: {
      title: 'Rebat warga emas dan pesara',
      allowed: 'Umur Age Pension dan pendapatan lebih rendah',
    },
    au_small_business: {
      title: 'Rebat perniagaan kecil',
      allowed: 'Sebahagian daripada cukai atas keuntungan perniagaan anda',
    },
    au_zone: {
      title: 'Rebat zon',
      allowed: 'Kediaman tetap anda di zon terpencil\nATO menambah lagi untuk tanggungan',
    },
    au_home: {
      title: 'Bekerja dari rumah',
      allowed:
        'Kadar sejam ATO meliputi elektrik, internet, telefon dan alat tulis\nCatatan jam anda dan satu bil bagi setiap kos',
      not_allowed: 'Sewa dan faedah gadai janji\nTelefon atau internet yang dituntut kali kedua',
    },
    au_car: {
      title: 'Kereta untuk kerja',
      allowed:
        'Memandu ke pelanggan atau antara dua pekerjaan, sehingga 5,000 km bagi setiap kereta\nLebih banyak dengan buku log, mengikut kos sebenar kereta itu',
      not_allowed: 'Rumah ke tempat kerja\nKereta yang disediakan oleh majikan anda',
    },
    au_travel: {
      title: 'Perjalanan kerja',
      allowed:
        'Penerbangan, teksi dan tol untuk kerja\nHotel dan makanan semasa perjalanan bermalam',
      not_allowed: 'Perjalanan ulang-alik\nApa yang dibayar balik oleh majikan anda',
    },
    au_clothing: {
      title: 'Pakaian kerja & dobi',
      allowed: 'Pakaian seragam berlogo, kasut keselamatan dan pakaian pelindung\nMembasuhnya',
      not_allowed: 'Sut dan seluar hitam biasa',
    },
    au_study: {
      title: 'Kursus untuk pekerjaan anda',
      allowed: 'Yuran kursus dan buku teks untuk pekerjaan anda sekarang',
      not_allowed: 'Jumlah HECS-HELP dan bayaran balik pinjaman\nPengajian untuk kerjaya baharu',
    },
    au_tools: {
      title: 'Alatan, telefon & kos lain',
      allowed:
        'Alatan dan peralatan, bagi bahagian yang anda gunakan di tempat kerja\nBarangan lebih mahal sedikit setiap tahun',
      not_allowed: 'Apa-apa yang dibayar oleh majikan anda\nPenjagaan anak dan denda',
    },
    au_union: {
      title: 'Yuran kesatuan & profesional',
      allowed: 'Yuran kesatuan dan keahlian profesional\nIni dikira di atas potongan standard',
      not_allowed: 'Yuran kelab sosial',
    },
    au_tax_agent: {
      title: 'Ejen cukai',
      allowed: 'Yuran ejen berdaftar\nPerisian cukai',
      not_allowed: 'Penalti dan faedah ATO',
    },
    au_super: {
      title: 'Super peribadi',
      allowed:
        'Bayaran daripada akaun bank anda ke dana anda sendiri\nDana telah mengesahkan notis hasrat anda\nMelebihi $250,000 pendapatan dan super bersama, 15% lagi dibilkan berasingan',
      not_allowed:
        'Pengorbanan gaji dan bahagian majikan anda\nDari umur 67 tahun, kecuali anda bekerja 40 jam dalam 30 hari; dari umur 75 tahun, tidak langsung',
    },
    au_income_protection: {
      title: 'Perlindungan pendapatan',
      allowed: 'Perlindungan yang menggantikan gaji anda apabila anda tidak dapat bekerja',
      not_allowed: 'Perlindungan hayat atau trauma\nPremium yang dibayar dalam super',
    },
    au_investment_costs: {
      title: 'Kos pelaburan',
      allowed: 'Faedah pinjaman yang digunakan untuk membeli saham\nYuran penyelenggaraan akaun',
      not_allowed: 'Yuran untuk pelan pelaburan pertama',
    },
    au_donations: {
      title: 'Derma',
      allowed: 'Badan amal yang berstatus DGR\nPemberian di tempat kerja',
      not_allowed: 'Tiket cabutan bertuah dan dana ramai\nPemberian kepada keluarga',
    },
    au_political: {
      title: 'Derma politik',
      allowed:
        'Pemberian dan yuran keahlian kepada parti berdaftar, sehingga $1,500\nPemberian kepada calon bebas, sehingga $1,500',
      not_allowed: 'Pemberian oleh perniagaan',
    },
    au_spouse_super: {
      title: 'Super untuk pasangan anda',
      allowed: 'Bayaran anda sendiri selepas cukai ke dana pasangan',
      not_allowed: 'Pembahagian caruman yang sudah anda buat',
    },
    au_benefits: {
      title: 'Manfaat kerajaan',
      allowed: 'JobSeeker, Youth Allowance atau Austudy, yang juga ada dalam pendapatan lain anda',
      not_allowed: 'Age Pension dan bayaran keluarga',
    },
    au_private_health: {
      title: 'Insurans kesihatan swasta',
      allowed: 'Premium hospital atau tambahan yang anda bayar tanpa rebat ditolak',
      not_allowed:
        'Premium yang sudah diturunkan oleh penanggung insurans anda\nCaj tambahan seumur hidup dan bil perubatan',
    },
    au_franking: {
      title: 'Rebat franking',
      allowed: 'Rebat pada penyata dividen anda, yang juga ada dalam pendapatan lain anda',
      not_allowed: 'Saham yang dipegang kurang 45 hari, apabila rebat anda mencecah $5,000 setahun',
    },
    ca_basic: {
      title: 'Jumlah peribadi asas',
      allowed: 'Semua orang, berkurang pada pendapatan tinggi',
    },
    ca_employment: {
      title: 'Jumlah pekerjaan Kanada',
      allowed: 'Semua orang yang bekerja',
    },
    ca_contributions: {
      title: 'CPP & EI',
      allowed: 'Bahagian asas caruman anda, pada T4 anda',
    },
    ca_cpp: {
      title: 'Tambahan CPP',
      allowed: 'Bahagian tambahan caruman CPP anda',
    },
    ca_spouse: {
      title: 'Jumlah pasangan',
      allowed: 'Pasangan yang berpendapatan rendah atau tiada pendapatan',
    },
    ca_eligible: {
      title: 'Tanggungan layak',
      allowed: 'Seorang anak yang tinggal bersama anda, apabila anda tiada pasangan',
    },
    ca_age: {
      title: 'Jumlah umur',
      allowed: 'Berumur 65 tahun ke atas, berkurang apabila pendapatan meningkat',
    },
    ca_pension: {
      title: 'Jumlah pencen',
      allowed: 'Pencen swasta atau bayaran RRIF',
    },
    ca_disability: {
      title: 'Jumlah OKU',
      allowed:
        'Sesiapa yang mempunyai T2201 yang diluluskan, dan bahagian yang dipindahkan oleh anak',
    },
    ca_manitoba: {
      title: 'Faedah keluarga Manitoba',
      allowed: 'Anda, pasangan dan anak anda, berkurang apabila pendapatan meningkat',
    },
    ca_saskatchewan: {
      title: 'Jumlah keluarga Saskatchewan',
      allowed: 'Setiap anak di bawah 18 tahun\nAnda, dari umur 65 tahun',
    },
    ca_home_buyers: {
      title: 'Jumlah pembeli rumah',
      allowed:
        'Rumah pertama anda, pada tahun anda membelinya\nSatu jumlah untuk rumah itu, dikongsi oleh semua yang membelinya',
    },
    ca_workers_benefit: {
      title: 'Manfaat pekerja',
      allowed:
        'Gaji atau keuntungan lebih rendah, dari umur 19 tahun\nDibayar walaupun anda tidak berhutang cukai',
    },
    ca_rrsp: {
      title: 'RRSP',
      allowed:
        'RRSP anda sendiri atau RRSP pasangan\nBayaran dalam 60 hari pertama tahun depan turut dikira',
      not_allowed: 'Deposit TFSA\nBayaran balik Home Buyers’ Plan',
    },
    ca_fhsa: {
      title: 'Akaun simpanan rumah pertama',
      allowed: 'Bayaran ke FHSA anda sendiri sebelum 31 Disember',
      not_allowed: 'Pemindahan daripada RRSP',
    },
    ca_child_care: {
      title: 'Penjagaan anak',
      allowed:
        'Taska, pengasuh atau kem harian supaya anda dapat bekerja\nDituntut oleh pasangan yang berpendapatan lebih rendah',
      not_allowed:
        'Yuran sekolah dan kelas sukan\nSaudara di bawah 18 tahun sebagai penjaga\nPenjagaan kanak-kanak berumur 17 tahun',
    },
    ca_union: {
      title: 'Yuran kesatuan & profesional',
      allowed: 'Yuran tahunan, dalam kotak 44 T4 anda atau pada resit',
      not_allowed: 'Yuran pendaftaran dan lesen',
    },
    ca_home_office: {
      title: 'Pejabat di rumah',
      allowed:
        'Bahagian kerja bagi sewa, elektrik, pemanasan dan internet\nMajikan anda telah menandatangani T2200',
      not_allowed: 'Faedah gadai janji\nPerabot',
    },
    ca_moving: {
      title: 'Berpindah kerana kerja',
      allowed:
        'Rumah baharu sekurang-kurangnya 40 km lebih dekat dengan pekerjaan baharu atau pengajian sepenuh masa',
      not_allowed: 'Apa yang dibayar balik oleh majikan anda',
    },
    ca_investment_costs: {
      title: 'Kos pelaburan',
      allowed: 'Faedah wang yang dipinjam untuk menjana pendapatan\nYuran pada akaun bercukai',
      not_allowed:
        'Yuran RRSP, FHSA atau TFSA\nKomisen dagangan\nPinjaman untuk sesuatu yang hanya boleh menghasilkan keuntungan modal',
    },
    ca_medical: {
      title: 'Perbelanjaan perubatan',
      allowed:
        'Doktor gigi, preskripsi, cermin mata dan premium kesihatan swasta\nMana-mana 12 bulan yang berakhir dalam tahun itu',
      not_allowed: 'Gim dan vitamin\nApa yang dibayar balik oleh pelan',
    },
    ca_training: {
      title: 'Rebat latihan Kanada',
      allowed:
        'Separuh daripada yuran kursus anda, sehingga had pada notis taksiran anda\nMasukkan juga yuran itu di bawah Yuran pengajian',
      not_allowed: 'Sesiapa yang berumur di bawah 26 atau melebihi 65 tahun',
    },
    ca_tuition: {
      title: 'Yuran pengajian',
      allowed: 'Yuran pada T2202 anda, atau pada perakuan dari luar negara',
      not_allowed: 'Buku dan perumahan\nApa yang dibayar oleh majikan anda',
    },
    ca_student_loan: {
      title: 'Faedah pinjaman pelajar',
      allowed: 'Faedah pinjaman pelajar kerajaan',
      not_allowed: 'Pinjaman bank dan kemudahan kredit\nBayaran balik pinjaman itu sendiri',
    },
    ca_accessibility: {
      title: 'Kebolehcapaian rumah',
      allowed: 'Tanjakan, pemegang tangan dan pancuran mandi tanpa ambang',
      not_allowed: 'Pembaikan dan perkakas\nKos yang juga anda tuntut sebagai perubatan',
    },
    ca_dividends: {
      title: 'Rebat cukai dividen',
      allowed:
        'Rebat persekutuan pada T5 anda (kotak 12 dan 26)\nWilayah anda juga memberi satu, tidak dikira di sini',
      not_allowed: 'Dividen luar negara',
    },
    ca_educator: {
      title: 'Bekalan sekolah',
      allowed:
        'Bekalan yang dibayar oleh guru atau pendidik awal kanak-kanak\nKomputer atau pencetak yang tidak disediakan oleh sekolah',
      not_allowed: 'Perabot\nApa yang dibayar balik oleh sekolah',
    },
    ca_support_worker: {
      title: 'Rebat pekerja sokongan',
      allowed: 'Gaji yang diperakui majikan anda sebagai kerja sokongan peribadi',
      not_allowed: 'Gaji bagi pekerjaan lain',
    },
    ca_donations: {
      title: 'Derma',
      allowed: 'Badan amal berdaftar, dengan resit rasmi',
      not_allowed: 'Pemberian kepada individu\nTiket cabutan bertuah',
    },
    ca_political: {
      title: 'Derma politik',
      allowed: 'Parti dan calon persekutuan, dengan resit rasmi',
      not_allowed: 'Parti wilayah, yang mempunyai rebat tersendiri',
    },
    de_work_lump: {
      title: 'Jumlah tetap pekerja',
      allowed: 'Semua orang yang bergaji, ditolak kos kerja yang anda tuntut',
    },
    de_special_lump: {
      title: 'Jumlah tetap perbelanjaan khas',
      allowed: 'Semua orang tanpa derma, penjagaan anak atau kos yang serupa',
    },
    de_single_parent: {
      title: 'Pelepasan ibu atau bapa tunggal',
      allowed: 'Tiada orang dewasa lain di rumah\nLebih banyak bagi setiap anak tambahan',
    },
    de_disability: {
      title: 'Jumlah tetap OKU',
      allowed: 'Mengikut tahap pada notis anda, sebagai ganti kos penjagaan sebenar',
    },
    de_carer: {
      title: 'Jumlah tetap penjaga',
      allowed: 'Penjagaan tanpa gaji di rumah, mengikut gred penjagaan',
    },
    de_students: {
      title: 'Anak dalam latihan',
      allowed: 'Anak dewasa dalam latihan yang tinggal jauh dari rumah',
    },
    de_children: {
      title: 'Elaun anak',
      allowed: 'Dikira apabila ia menjimatkan lebih daripada elaun anak, yang kemudian ditolak',
    },
    de_commute: {
      title: 'Ulang-alik',
      allowed:
        'Sehala ke tempat kerja, bagi setiap kilometer penuh dan hari ke pejabat\nDengan kereta sendiri tanpa had; dengan kereta api, bas atau basikal sehingga €4,500, atau tiket jika lebih mahal',
      not_allowed: 'Perjalanan pulang\nHari di rumah',
    },
    de_home_office: {
      title: 'Bekerja dari rumah',
      allowed: 'Hari anda kebanyakannya bekerja di rumah, dalam senarai',
      not_allowed: 'Hari anda juga ke pejabat, kecuali anda tiada meja di sana',
    },
    de_work_costs: {
      title: 'Peralatan kerja & kursus',
      allowed: 'Komputer riba, kursus, permohonan kerja dan perjalanan kerja',
      not_allowed: 'Pakaian harian\nApa yang dibayar balik oleh majikan anda',
    },
    de_second_home: {
      title: 'Rumah kedua untuk kerja',
      allowed: 'Sewa dan caj, sehingga €1,000 sebulan\nSatu perjalanan pulang seminggu',
      not_allowed: 'Rumah utama bersama ibu bapa yang kos tidak anda kongsi',
    },
    de_union: {
      title: 'Yuran kesatuan',
      allowed: 'Yuran kepada kesatuan sekerja, di atas jumlah tetap',
      not_allowed: 'Persatuan profesional: itu kos kerja',
    },
    de_pension: {
      title: 'Caruman pencen kerajaan',
      allowed: 'Bahagian anda sendiri, baris 23 pada perakuan anda',
      not_allowed: 'Bahagian majikan anda',
    },
    de_basisrente: {
      title: 'Basisrente (Rürup)',
      allowed: 'Bayaran anda ke pencen asas yang diperakui',
      not_allowed: 'Pelan pencen swasta biasa',
    },
    de_health: {
      title: 'Insurans kesihatan',
      allowed:
        'Perlindungan berkanun, baris 25\nPerlindungan swasta asas, ditolak bahagian majikan anda',
      not_allowed: 'Tambahan seperti bilik persendirian',
    },
    de_care: {
      title: 'Insurans penjagaan',
      allowed: 'Bahagian anda sendiri, baris 26 pada perakuan anda',
      not_allowed: 'Bahagian majikan anda',
    },
    de_insurance: {
      title: 'Insurans lain',
      allowed:
        'Insurans pengangguran (baris 27)\nPerlindungan liabiliti, kemalangan, ketidakupayaan dan hayat berjangka',
      not_allowed: 'Perlindungan isi rumah, guaman dan kerosakan badan kereta',
    },
    de_church_tax: {
      title: 'Cukai gereja dibayar',
      allowed: 'Apa yang anda bayar dalam tahun itu, ditolak bayaran balik',
      not_allowed: 'Cukai gereja atas pelaburan yang dicukai pada kadar tetap',
    },
    de_childcare: {
      title: 'Penjagaan anak',
      allowed: 'Taska, pengasuh atau penjagaan lepas sekolah, dibayar melalui pemindahan',
      not_allowed: 'Makanan, kelas dan sukan\nTunai',
    },
    de_school: {
      title: 'Yuran sekolah',
      allowed: 'Sekolah swasta yang diiktiraf di EU atau EEA',
      not_allowed: 'Asrama dan makanan\nUniversiti',
    },
    de_first_training: {
      title: 'Ijazah atau latihan pertama',
      allowed: 'Yuran, bahan dan perjalanan untuk latihan pertama anda',
      not_allowed: 'Latihan kemudian: itu kos kerja',
    },
    de_medical: {
      title: 'Kos perubatan',
      allowed:
        'Doktor gigi, ubat preskripsi, cermin mata dan rumah jagaan\n€900 tetap untuk perjalanan dengan tahap 80, atau 70 dengan tanda G; €4,500 dengan aG, H, Bl atau TBl',
      not_allowed: 'Apa yang dibayar oleh insurans anda\nMakanan diet dan kos perceraian',
    },
    de_support: {
      title: 'Sara saudara',
      allowed: 'Pemindahan bank kepada ibu bapa atau anak dewasa yang memerlukan',
      not_allowed:
        'Anak yang anda terima elaun anak untuknya\nBahagian pendapatan mereka sendiri melebihi €624',
    },
    de_household: {
      title: 'Bantuan di rumah',
      allowed: 'Tukang bersih, tukang kebun atau penjaga, dibayar melalui pemindahan',
      not_allowed: 'Bahan\nTunai\nPembantu mini-job, lebih daripada €2,550 setahun',
    },
    de_craftsmen: {
      title: 'Tukang',
      allowed: 'Upah dan perjalanan untuk kerja di rumah anda',
      not_allowed: 'Bahan dan binaan baharu\nKerja dengan subsidi awam',
    },
    de_energy: {
      title: 'Pengubahsuaian tenaga',
      allowed:
        'Kos penuh penebat, tingkap atau pemanas: masukkan semula pada setiap satu daripada tiga tahun, enam per tujuh daripadanya pada tahun ketiga, paling banyak €171,428\nRumah anda sendiri, berumur lebih 10 tahun',
      not_allowed: 'Rumah yang anda sewakan\nKerja dengan subsidi awam',
    },
    de_energy_2027: {
      title: 'Pengubahsuaian tenaga',
      allowed:
        'Kos penuh penebat, tingkap atau pemanas: masukkan semula pada setiap satu daripada tiga tahun\nRumah anda sendiri, berumur lebih 10 tahun',
      not_allowed: 'Rumah yang anda sewakan\nKerja dengan subsidi awam',
    },
    de_donations: {
      title: 'Derma',
      allowed: 'Badan amal, gereja dan yayasan',
      not_allowed: 'Yuran kelab sukan\nTiket loteri',
    },
    de_party: {
      title: 'Derma parti',
      allowed: 'Pemberian dan yuran kepada parti politik',
      not_allowed: 'Parti yang disekat daripada menerima dana negara',
    },
    fr_ten: {
      title: 'Sepuluh peratus untuk kos kerja',
      allowed: 'Semua orang yang bergaji, masing-masing sendiri',
    },
    fr_pension_ten: {
      title: 'Sepuluh peratus untuk pencen',
      allowed: 'Pencen dan nafkah yang anda terima',
    },
    fr_elder: {
      title: 'Berumur lebih 65 tahun atau OKU',
      allowed: 'Setiap seorang daripada anda, berpendapatan sederhana',
    },
    fr_family: {
      title: 'Quotient keluarga',
      allowed:
        'Setengah bahagian bagi setiap daripada dua anak pertama, kemudian satu bahagian penuh\nLebih banyak bagi ketidakupayaan, atau membesarkan anak seorang diri',
    },
    fr_rebate: {
      title: 'Rebat cukai rendah',
      allowed: 'Semua orang yang cukainya rendah (décote)',
    },
    fr_real_costs: {
      title: 'Kos kerja sebenar',
      allowed: 'Ulang-alik, mengikut skala rasmi\nMakan di luar rumah, pakaian kerja dan kursus',
      not_allowed: 'Lebih 40 km sehala tanpa sebab\nApa yang dibayar balik oleh majikan anda',
    },
    fr_home_help: {
      title: 'Bantuan di rumah',
      allowed: 'Pembersihan, tuisyen atau penjagaan kanak-kanak di rumah anda',
      not_allowed:
        'Tunai\nRebat yang sudah ditolak daripada bil anda\nLebih €5,000 untuk berkebun, €3,000 untuk bantuan IT atau €500 untuk pembaikan kecil',
    },
    fr_childcare: {
      title: 'Penjagaan anak di luar rumah',
      allowed: 'Taska, pengasuh berdaftar atau penjagaan lepas sekolah',
      not_allowed: 'Makanan\nAnak berumur 6 tahun ke atas pada 1 Januari',
    },
    fr_plan: {
      title: 'Pelan persaraan (PER)',
      allowed: 'Bayaran sukarela anda sendiri',
      not_allowed: 'Bayaran dari umur 70 tahun\nBayaran yang anda pilih untuk tidak ditolak',
    },
    fr_maintenance: {
      title: 'Nafkah',
      allowed:
        'Anak yang tinggal bersama ibu atau bapa yang lain\nIbu atau bapa yang memerlukan, atau bekas pasangan melalui penghakiman',
      not_allowed: 'Hak penjagaan bersama\nKos lawatan',
    },
    fr_adult_child: {
      title: 'Sara anak dewasa',
      allowed: 'Sewa, makanan dan pemindahan kepada anak yang memerlukan',
      not_allowed: 'Anak yang ada dalam borang nyata anda sendiri',
    },
    fr_union: {
      title: 'Yuran kesatuan',
      allowed:
        'Kesatuan pekerja dan pesara, sehingga 1% daripada gaji atau pencen ahli itu sendiri',
      not_allowed: 'Yuran yang sudah anda kira di bawah kos kerja sebenar',
    },
    fr_sme: {
      title: 'Saham syarikat kecil',
      allowed: 'Saham baharu syarikat tidak tersenarai, dibeli dengan tunai',
      not_allowed: 'Saham tersenarai\nSaham yang dijual semula dalam tempoh lima tahun',
    },
    fr_gifts_aid: {
      title: 'Derma kepada badan bantuan',
      allowed:
        'Makanan, penjagaan atau perumahan percuma untuk orang yang memerlukan\nBantuan untuk mangsa keganasan rumah tangga',
      not_allowed: 'Pemberian yang anda mendapat sesuatu sebagai balasan',
    },
    fr_gifts: {
      title: 'Derma lain',
      allowed: 'Penyelidikan, seni, sukan, agama dan badan amal lain',
      not_allowed: 'Pembelian dan tiket cabutan bertuah',
    },
    fr_party: {
      title: 'Parti politik',
      allowed: 'Yuran keahlian dan pemberian melalui kad atau pemindahan',
      not_allowed: 'Tunai',
    },
    fr_care_home: {
      title: 'Rumah jagaan',
      allowed: 'Kos penginapan dan penjagaan seseorang dalam borang nyata anda',
      not_allowed: 'Penjagaan perubatan\nBil ibu atau bapa: itu nafkah',
    },
    nl_general: {
      title: 'Rebat cukai am',
      allowed: 'Semua orang, berkurang apabila pendapatan meningkat',
    },
    nl_labour: {
      title: 'Rebat cukai pekerjaan',
      allowed: 'Sesiapa yang bergaji atau beruntung',
    },
    nl_parent: {
      title: 'Rebat ibu bapa bekerja',
      allowed: 'Anak di bawah 12 tahun di rumah\nHanya pasangan yang berpendapatan lebih rendah',
    },
    nl_elderly: {
      title: 'Rebat cukai warga emas',
      allowed: 'Umur pencen kerajaan, berkurang pada pendapatan lebih tinggi',
    },
    nl_elderly_single: {
      title: 'Rebat warga emas bujang',
      allowed: 'Sesiapa yang menerima pencen kerajaan orang bujang',
    },
    nl_self_employed: {
      title: 'Potongan bekerja sendiri',
      allowed: '1,225 jam atau lebih dalam perniagaan anda\nLebih banyak bagi pemula',
    },
    nl_small_business: {
      title: 'Pengecualian perniagaan kecil',
      allowed: 'Sebahagian daripada setiap keuntungan perniagaan',
    },
    nl_mortgage: {
      title: 'Faedah gadai janji',
      allowed:
        'Faedah pinjaman bagi rumah yang anda diami, selama 30 tahun paling lama\nPinjaman sejak 2013 hanya jika anda membayarnya balik setiap bulan\nNotari, penilaian dan nasihat untuk pinjaman',
      not_allowed: 'Bayaran balik pinjaman itu sendiri\nBil ejen hartanah dan pengubahsuaian',
    },
    nl_commute: {
      title: 'Pengangkutan awam ke tempat kerja',
      allowed:
        'Jumlah dalam jadual perjalanan bagi jarak dan hari anda, ditolak apa yang dibayar oleh majikan anda',
      not_allowed: 'Kereta atau basikal\nKurang 10 km sehala',
    },
    nl_annuity: {
      title: 'Pencen swasta (lijfrente)',
      allowed: 'Bayaran ke akaun atau polisi anuiti, dalam ruang anuiti anda',
      not_allowed: 'Caruman pencen melalui majikan anda\nSimpanan biasa',
    },
    nl_disability: {
      title: 'Insurans ketidakupayaan',
      allowed: 'Perlindungan swasta yang membayar pendapatan tetap',
      not_allowed:
        'Perlindungan yang membayar satu jumlah sekali gus\nPremium melalui majikan anda',
    },
    nl_medical: {
      title: 'Doktor & doktor gigi',
      allowed: 'Rawatan yang tidak ditanggung oleh insurans kesihatan anda',
      not_allowed:
        'Premium insurans kesihatan dan risiko sendiri (eigen risico)\nApa yang sepatutnya boleh dibayar balik',
    },
    nl_medicine: {
      title: 'Ubat, alat bantu & pengangkutan',
      allowed:
        'Ubat yang dipreskripsikan, alat bantu pendengaran dan perjalanan ke doktor\nJumlah tetap untuk diet atas preskripsi\nBantuan di rumah kerana sakit, dengan invois; jika pendapatan melebihi kira-kira €40,000, hanya bahagian yang melebihi 1 hingga 3% daripada pendapatan itu',
      not_allowed: 'Cermin mata, kerusi roda dan skuter mobiliti\nPremium insurans kesihatan',
    },
    nl_gifts: {
      title: 'Derma sekali sahaja',
      allowed:
        'Pemindahan kepada badan amal berstatus ANBI\nANBI budaya dikira 1.25 kali: masukkan amaun itu, tambahannya sehingga €1,250',
      not_allowed: 'Tunai dan tiket loteri',
    },
    nl_gifts_periodic: {
      title: 'Derma melalui suratcara',
      allowed:
        'Jumlah sama setiap tahun sekurang-kurangnya lima tahun, melalui perjanjian bertulis dengan ANBI atau kelab yang mempunyai 25 ahli atau lebih',
      not_allowed: 'Pemberian sebelum anda menandatangani',
    },
    nl_alimony: {
      title: 'Nafkah pasangan',
      allowed: 'Bayaran kepada bekas pasangan',
      not_allowed: 'Nafkah anak\nYuran peguam',
    },
    nl_weekend_care: {
      title: 'Penjagaan di rumah untuk saudara OKU',
      allowed:
        'Hari anak, adik-beradik atau orang di bawah jagaan sah anda, berumur 21 tahun ke atas, pulang ke rumah dari sebuah institusi\nMengambil dan menghantar mereka dengan kereta, €0.25 setiap km',
      not_allowed: 'Kos yang sudah dibayar balik',
    },
    es_savings: {
      title: 'Faedah, dividen & untung',
      allowed: 'Dicukai pada skala tersendiri',
      not_allowed: 'Kerugian yang belum anda tolak',
    },
    es_flat_costs: {
      title: 'Kos kerja tetap',
      allowed: 'Semua orang yang bergaji\nLebih banyak bagi OKU',
    },
    es_work_cut: {
      title: 'Pengurangan bagi gaji rendah',
      allowed: 'Gaji rendah, tanpa banyak pendapatan lain',
    },
    es_joint: {
      title: 'Borang nyata bersama',
      allowed: 'Pasangan, atau ibu atau bapa tunggal dengan anak',
    },
    es_minimum: {
      title: 'Minimum peribadi dan keluarga',
      allowed:
        'Anda, anak dan ibu bapa anda di rumah\nLebih banyak dari umur 65 tahun, atau bagi OKU',
    },
    es_low_wage: {
      title: 'Rebat gaji rendah',
      allowed: 'Gaji sekitar gaji minimum',
    },
    es_maternity: {
      title: 'Rebat keibuan',
      allowed: 'Setiap anak di bawah 3 tahun\nDibayar walaupun anda tidak berhutang cukai',
    },
    es_large_family: {
      title: 'Rebat keluarga besar',
      allowed:
        'Keluarga yang bergelar rasmi, selagi anda bekerja atau menerima manfaat\nSetengah setiap seorang apabila kedua-dua ibu bapa menuntut\nDibayar walaupun anda tidak berhutang cukai',
    },
    es_social: {
      title: 'Keselamatan sosial',
      allowed: 'Caruman anda sendiri, pada perakuan anda',
      not_allowed: 'Caruman majikan anda',
    },
    es_union: {
      title: 'Yuran kesatuan',
      allowed: 'Keahlian kesatuan sekerja',
      not_allowed: 'Yuran kepada parti politik',
    },
    es_college: {
      title: 'Yuran kolej profesional',
      allowed: 'Yuran yang pekerjaan anda wajibkan anda bayar',
      not_allowed: 'Persatuan sukarela dan kursus',
    },
    es_legal: {
      title: 'Kos guaman terhadap majikan',
      allowed: 'Peguam untuk pemecatan atau tuntutan gaji',
      not_allowed: 'Perceraian dan kes peribadi lain',
    },
    es_pension: {
      title: 'Pelan pencen',
      allowed: 'Bayaran anda sendiri ke pelan pencen atau PPA',
      not_allowed: 'Insurans hayat atau simpanan biasa',
    },
    es_company_plan: {
      title: 'Pelan pencen syarikat',
      allowed:
        'Bahagian anda dalam pelan syarikat, dan bahagian majikan anda apabila gaji anda termasuknya',
      not_allowed: 'Lebih daripada padanan',
    },
    es_maintenance: {
      title: 'Nafkah kepada bekas pasangan',
      allowed: 'Bayaran yang ditetapkan oleh mahkamah',
      not_allowed: 'Nafkah anak\nBayaran sukarela',
    },
    es_rent: {
      title: 'Sewa',
      allowed: 'Rumah yang anda diami, di bawah kontrak\nPemindahan sebagai bukti',
      not_allowed:
        'Rumah kedua atau rumah percutian\nApabila keluarga anda memiliki rumah dalam lingkungan 50 km',
    },
    es_insulation: {
      title: 'Kerja penebat',
      allowed:
        'Kerja yang mengurangkan keperluan pemanasan dan penyejukan\nPerakuan tenaga sebelum dan selepas',
      not_allowed: 'Tunai\nBoiler bahan api fosil',
    },
    es_energy: {
      title: 'Pengubahsuaian tenaga',
      allowed:
        'Kerja yang mengurangkan penggunaan tenaga sebanyak 30%, atau mencapai kelas A atau B',
      not_allowed: 'Tunai\nKerja yang juga dituntut sebagai penebat',
    },
    es_building: {
      title: 'Pengubahsuaian bangunan',
      allowed: 'Bahagian anda daripada kerja tenaga pada seluruh bangunan',
      not_allowed: 'Tunai\nKerja pada pangsapuri anda sahaja',
    },
    es_solar: {
      title: 'Panel solar',
      allowed: 'Panel di rumah anda sendiri, dan bateri yang dipasang bersamanya',
      not_allowed: 'Pemasangan yang juga dituntut sebagai kerja tenaga',
    },
    es_solar_building: {
      title: 'Panel solar kongsi',
      allowed:
        'Bahagian anda bagi panel yang dipasang oleh bangunan anda untuk kediaman di dalamnya',
      not_allowed: 'Pemasangan yang juga dituntut sebagai kerja tenaga',
    },
    es_electric_car: {
      title: 'Kereta elektrik',
      allowed:
        'Kereta elektrik atau plug-in baharu untuk kegunaan sendiri, yang dibeli atau dibayar suku harganya selewat-lewatnya pada akhir 2026',
      not_allowed: 'Kereta terpakai dan kereta syarikat',
    },
    es_charger: {
      title: 'Pusat pengecasan',
      allowed: 'Pengecas di rumah, dengan invois pemasang',
      not_allowed: 'Pengecas untuk perniagaan',
    },
    es_startup: {
      title: 'Saham syarikat permulaan',
      allowed: 'Saham baharu syarikat muda yang tidak tersenarai',
      not_allowed: 'Saham tersenarai\nPegangan keluarga melebihi 40%',
    },
    es_old_mortgage: {
      title: 'Rumah dibeli sebelum 2013',
      allowed: 'Bayaran balik, faedah dan insurans berkaitan',
      not_allowed: 'Rumah yang dibeli dari 2013\nJika anda tidak pernah menuntutnya sebelum 2013',
    },
    es_donations: {
      title: 'Derma',
      allowed: 'Badan amal, yayasan dan universiti',
      not_allowed: 'Pemberian atau dana ramai untuk individu',
    },
    es_party: {
      title: 'Keahlian parti',
      allowed: 'Yuran keahlian parti politik',
      not_allowed: 'Yuran kesatuan',
    },
    es_regional: {
      title: 'Rebat wilayah',
      allowed:
        'Rebat wilayah anda yang anda layak, seperti sewa untuk orang muda, taska, buku sekolah atau kelahiran',
      not_allowed: 'Rebat wilayah lain',
    },
    es_nursery: {
      title: 'Taska',
      allowed: 'Pendaftaran, kehadiran dan makanan di pusat yang dibenarkan',
      not_allowed: 'Apa yang dibayar oleh baucar atau geran\nBulan yang dihadiri sebahagian sahaja',
    },
    it_work: {
      title: 'Rebat bekerja atau pencen',
      allowed:
        'Semua orang yang bergaji, berpencen atau berniaga, berkurang apabila pendapatan meningkat',
    },
    it_wedge: {
      title: 'Rebat tambahan untuk pekerja',
      allowed: 'Pekerja berpendapatan pertengahan',
    },
    it_spouse: {
      title: 'Pasangan',
      allowed: 'Suami, isteri atau pasangan sivil yang berpendapatan rendah',
    },
    it_children: {
      title: 'Anak berumur 21 hingga 29 tahun',
      allowed:
        'Anak berpendapatan rendah\nBagi yang lebih muda INPS membayar elaun keluarga sebagai ganti',
    },
    it_parents: {
      title: 'Ibu bapa di rumah',
      allowed: 'Ibu bapa dan datuk nenek berpendapatan rendah yang tinggal bersama anda',
    },
    it_tenant: {
      title: 'Rebat penyewa',
      allowed:
        'Pajakan berdaftar bagi rumah utama anda\nDibayar walaupun anda tidak berhutang cukai',
    },
    it_medical: {
      title: 'Kos perubatan',
      allowed:
        'Lawatan, ujian, doktor gigi dan ubat dengan kod cukai anda pada resit\nKeluarga yang anda sara juga',
      not_allowed:
        'Penginapan di rumah jagaan\nApa yang dibayar balik oleh dana kesihatan tempat kerja anda',
    },
    it_mortgage: {
      title: 'Faedah gadai janji',
      allowed:
        'Faedah dan yuran notari pinjaman bagi rumah utama anda, bahagian anda jika anda meminjam bersama\nRumah yang anda diami dalam setahun selepas membelinya',
      not_allowed: 'Rumah kedua\nYuran notari bagi pembelian',
    },
    it_renovation: {
      title: 'Pengubahsuaian, rumah utama',
      allowed:
        'Kos penuh kerja: masukkan semula dalam setiap tahun daripada sepuluh tahun\nDibayar melalui pemindahan khas (bonifico parlante)',
      not_allowed: 'Penyelenggaraan biasa pangsapuri anda sendiri\nTunai dan kad',
    },
    it_renovation_other: {
      title: 'Pengubahsuaian, rumah lain',
      allowed: 'Kos penuh kerja: masukkan semula dalam setiap tahun daripada sepuluh tahun',
      not_allowed: 'Penyelenggaraan biasa pangsapuri anda sendiri\nTunai dan kad',
    },
    it_furniture: {
      title: 'Perabot & perkakas',
      allowed:
        'Dibeli untuk rumah yang anda ubah suai: masukkan semula kos penuh dalam setiap tahun daripada sepuluh tahun',
      not_allowed: 'Tanpa ubah suai\nTunai\nPeralatan besar yang dibeli mulai 2027',
    },
    it_furniture_old: {
      title: 'Perabot yang dibeli sebelum 2024',
      allowed:
        'Untuk rumah yang anda ubah suai: masukkan semula kos penuh dalam setiap tahun daripada sepuluh tahun\nSehingga €8,000 pada 2023, €10,000 pada 2022, €16,000 pada 2021 dan €10,000 sebelumnya',
      not_allowed: 'Tanpa ubah suai\nTunai',
    },
    it_school: {
      title: 'Sekolah',
      allowed: 'Yuran, kantin, lawatan dan bas sekolah, dari taska hingga menengah atas',
      not_allowed: 'Pusat asuhan\nBuku dan alat tulis',
    },
    it_creche: {
      title: 'Pusat asuhan',
      allowed: 'Yuran untuk anak di bawah 3 tahun',
      not_allowed: 'Tahun INPS membayar bonus pusat asuhan',
    },
    it_sport: {
      title: 'Sukan kanak-kanak',
      allowed: 'Kelab, gim atau kolam renang untuk kanak-kanak berumur 5 hingga 18 tahun',
      not_allowed: 'Pakaian dan peralatan\nSukan untuk orang dewasa',
    },
    it_university: {
      title: 'Universiti',
      allowed:
        'Yuran universiti kerajaan\nUniversiti swasta, sehingga jumlah tahunan bagi bidangnya',
      not_allowed: 'Sewa dan buku',
    },
    it_student_rent: {
      title: 'Sewa pelajar',
      allowed: 'Pajakan bagi pelajar di universiti yang lebih 100 km jauhnya, di wilayah lain',
      not_allowed: 'Deposit, caj bangunan dan yuran ejen',
    },
    it_transport: {
      title: 'Pas pengangkutan',
      allowed: 'Pas bulanan dan tahunan, untuk keluarga juga',
      not_allowed: 'Tiket sekali jalan',
    },
    it_insurance: {
      title: 'Insurans hayat & kemalangan',
      allowed: 'Perlindungan bagi kematian atau ketidakupayaan kekal',
      not_allowed: 'Insurans kereta\nPolisi simpanan',
    },
    it_vet: {
      title: 'Doktor haiwan',
      allowed: 'Lawatan, pembedahan dan ubat untuk haiwan peliharaan anda',
      not_allowed: 'Makanan haiwan peliharaan',
    },
    it_carer: {
      title: 'Penjaga',
      allowed:
        'Gaji orang yang menjaga seseorang yang tidak dapat berdikari, dengan perakuan perubatan',
      not_allowed: 'Penjagaan anak dan pembersihan',
    },
    it_donations: {
      title: 'Derma',
      allowed: 'Badan amal berdaftar (ETS), melalui kad atau pemindahan',
      not_allowed: 'Tunai\nPemberian yang sama ditolak daripada pendapatan sebagai ganti',
    },
    it_volunteers: {
      title: 'Badan sukarelawan',
      allowed: 'Pertubuhan sukarelawan berdaftar, melalui kad atau pemindahan',
      not_allowed: 'Tunai',
    },
    it_aid: {
      title: 'Bantuan bencana & kemanusiaan',
      allowed: 'Badan yang diiktiraf dan rayuan kerajaan',
      not_allowed: 'Tunai',
    },
    it_party: {
      title: 'Parti politik',
      allowed: 'Parti berdaftar, melalui kad atau pemindahan',
      not_allowed: 'Tunai\nKeahlian kesatuan sekerja',
    },
    it_pension_fund: {
      title: 'Dana pencen',
      allowed: 'Bayaran anda sendiri dan majikan anda ke dana pencen',
      not_allowed: 'Apa yang sudah ditolak oleh majikan anda daripada gaji anda',
    },
    it_contributions: {
      title: 'Caruman sosial',
      allowed:
        'INPS bagi yang bekerja sendiri, bayaran sukarela dan tahun ijazah yang dibeli balik',
      not_allowed: 'INPS yang sudah dipotong daripada gaji anda',
    },
    it_domestic: {
      title: 'Pekerja domestik',
      allowed: 'Bahagian INPS majikan bagi tukang bersih, pengasuh atau penjaga',
      not_allowed: 'Gaji mereka',
    },
    it_church: {
      title: 'Gereja',
      allowed: 'Pemberian kepada dana paderi gereja yang diiktiraf',
      not_allowed: 'Kutipan tunai',
    },
    pt_specific: {
      title: 'Potongan khusus',
      allowed: 'Semua orang yang bergaji atau berpencen, atau caruman anda apabila lebih tinggi',
    },
    pt_subsistence: {
      title: 'Minimum sara hidup',
      allowed: 'Pendapatan sekitar gaji minimum',
    },
    pt_jovem: {
      title: 'IRS Jovem',
      allowed: 'Sebahagian pendapatan kerja anda, mengikut tahun anda berada',
    },
    pt_children: {
      title: 'Anak',
      allowed: 'Setiap anak sehingga umur 25 tahun, lebih banyak bagi yang kecil',
    },
    pt_parents: {
      title: 'Ibu bapa di rumah',
      allowed: 'Ibu bapa dan datuk nenek yang menerima pencen minimum dan tinggal bersama anda',
    },
    pt_disability: {
      title: 'Ketidakupayaan',
      allowed: 'Anda atau keluarga anda, dari 60%',
    },
    pt_general: {
      title: 'Perbelanjaan harian',
      allowed:
        'Pasar raya, elektrik, air, telefon, bahan api dan pakaian, dengan NIF anda pada invois',
      not_allowed: 'Invois tanpa NIF anda\nPembelian untuk perniagaan',
    },
    pt_health: {
      title: 'Kesihatan',
      allowed: 'Doktor, doktor gigi, farmasi dan insurans kesihatan',
      not_allowed:
        'Apa yang dibayar balik oleh penanggung insurans\nBarangan dengan VAT 23% tanpa preskripsi',
    },
    pt_education: {
      title: 'Pendidikan',
      allowed: 'Yuran taska, sekolah dan universiti, buku sekolah dan makanan sekolah',
      not_allowed: 'Alat tulis dan komputer',
    },
    pt_student_rent: {
      title: 'Sewa pelajar',
      allowed: 'Pelajar sehingga umur 25 tahun, lebih 50 km dari rumah, dengan pajakan pelajar',
      not_allowed: 'Sewa yang juga anda tuntut bagi rumah anda sendiri',
    },
    pt_rent: {
      title: 'Sewa',
      allowed: 'Pajakan berdaftar bagi rumah yang anda diami',
      not_allowed:
        'Rumah kedua\nBahagian yang dibayar subsidi\nFaedah gadai janji juga: hanya yang lebih besar antara kedua-duanya dikira',
    },
    pt_loan: {
      title: 'Faedah gadai janji',
      allowed: 'Pinjaman rumah anda yang ditandatangani sebelum akhir 2011',
      not_allowed: 'Bayaran balik pinjaman itu sendiri\nPinjaman yang ditandatangani sejak itu',
    },
    pt_invoice_vat: {
      title: 'VAT pada invois',
      allowed:
        'Jumlah yang ditunjukkan e-Fatura bagi restoran, bengkel, kedai gunting rambut, gim, doktor haiwan dan pas pengangkutan',
      not_allowed: 'Harga itu sendiri\nInvois tanpa NIF anda',
    },
    pt_ppr: {
      title: 'Simpanan persaraan (PPR)',
      allowed: 'Bayaran anda sendiri ke PPR',
      not_allowed: 'Bayaran selepas anda bersara',
    },
    pt_care_home: {
      title: 'Rumah jagaan',
      allowed:
        'Rumah jagaan, pusat harian atau bantuan di rumah untuk anda atau keluarga berpendapatan rendah',
      not_allowed: 'Bil perubatan: itu kos kesihatan',
    },
    pt_alimony: {
      title: 'Nafkah anak & pasangan',
      allowed: 'Bayaran yang ditetapkan oleh mahkamah atau perjanjian yang diluluskan',
      not_allowed: 'Anak yang juga anda tuntut',
    },
    pt_domestic: {
      title: 'Pekerja domestik',
      allowed: 'Gaji yang anda isytiharkan kepada Keselamatan Sosial',
      not_allowed: 'Gaji yang tidak diisytiharkan',
    },
    pt_donations: {
      title: 'Derma',
      allowed: 'Wang yang diberikan kepada badan sosial dan budaya',
      not_allowed: 'Barangan\nBadan yang tidak dinamakan dalam undang-undang',
    },
    pt_disability_education: {
      title: 'Pendidikan bagi OKU',
      allowed: 'Sekolah dan pemulihan untuk anda atau anak, dari 60%',
      not_allowed: 'Apa yang dibayar oleh geran',
    },
    pt_union: {
      title: 'Yuran kesatuan',
      allowed: 'Keahlian kesatuan sekerja',
      not_allowed: 'Yuran badan profesional',
    },
    pt_order: {
      title: 'Badan profesional',
      allowed: 'Yuran yang diwajibkan oleh profesion anda, apabila ia menaikkan potongan tetap',
      not_allowed: 'Persatuan sukarela',
    },
    pt_self_social: {
      title: 'Keselamatan sosial bagi perniagaan anda',
      allowed: 'Caruman anda sendiri, bagi bahagian melebihi sepersepuluh daripada terimaan anda',
      not_allowed: 'Caruman yang dipotong daripada gaji anda',
    },
    id_free: {
      title: 'Jumlah bebas cukai (PTKP)',
      allowed: 'Anda, pasangan, dan sehingga tiga tanggungan',
    },
    id_job: {
      title: 'Perbelanjaan pekerjaan',
      allowed: 'Semua orang yang mempunyai pekerjaan tetap (biaya jabatan)',
    },
    id_pension: {
      title: 'JHT & JP',
      allowed: 'Bahagian anda sendiri bagi kedua-dua caruman BPJS Ketenagakerjaan, pada BPA1 anda',
      not_allowed: 'BPJS Kesehatan\nBahagian majikan anda',
    },
    id_own_pension: {
      title: 'Pencen yang dibayar sendiri',
      allowed: 'Bayaran berkaitan gaji anda ke dana pencen berlesen (DPLK)',
      not_allowed: 'Insurans hayat\nApa yang sudah ditunjukkan oleh BPA1 anda',
    },
    id_zakat: {
      title: 'Zakat',
      allowed:
        'Zakat pendapatan atau harta melalui BAZNAS atau LAZ tersenarai, dengan resit\nTidak melebihi apa yang diwajibkan agama anda',
      not_allowed:
        'Infak dan sedekah\nZakat yang diberikan terus kepada orang, atau yang sudah ada pada BPA1 anda',
    },
    id_religious: {
      title: 'Derma agama wajib',
      allowed: 'Badan Kristian, Katolik, Buddha, Hindu atau Khonghucu dalam senarai DJP',
      not_allowed: 'Pemberian sukarela\nBadan yang tiada dalam senarai',
    },
    ph_pera: {
      title: 'PERA',
      allowed: 'Deposit pada perakuan PERA (Borang 2337) yang anda gunakan tahun ini',
      not_allowed: 'Pag-IBIG MP2\nDana dan insurans biasa',
    },
    ph_bonus: {
      title: 'Gaji bulan ke-13 & bonus',
      allowed: 'Gaji bulan ke-13, bonus dan manfaat lain, sehingga had bebas cukai',
      not_allowed: 'Gaji tetap anda',
    },
    ph_contributions: {
      title: 'SSS, PhilHealth & Pag-IBIG',
      allowed: 'Caruman wajib anda sendiri, atau GSIS dalam kerajaan',
      not_allowed: 'MP2 dan simpanan sukarela lain\nBahagian majikan anda',
    },
    ph_union: {
      title: 'Yuran kesatuan',
      allowed: 'Yuran yang dipotong daripada gaji anda',
      not_allowed: 'Yuran badan profesional',
    },
    ph_small_benefits: {
      title: 'Manfaat kecil',
      allowed: 'Beras, pakaian seragam, perubatan dan manfaat serupa dalam had BIR (de minimis)',
      not_allowed: 'Apa yang melebihi had itu',
    },
    ph_donations: {
      title: 'Derma',
      allowed: 'Badan amal, gereja dan sekolah yang diakreditasi, daripada sesebuah perniagaan',
      not_allowed: 'Pemberian kepada individu\nKumpulan tanpa akreditasi',
    },
    ph_standard: {
      title: 'Potongan standard',
      allowed: 'Bahagian tetap daripada jualan anda, tanpa resit',
    },
    ph_flat_free: {
      title: 'Jualan bebas cukai',
      allowed: 'Semua orang pada kadar 8% tanpa gaji',
    },
    pl_costs: {
      title: 'Kos pekerja',
      allowed: 'Semua orang yang bekerja\nLebih banyak apabila anda tinggal di bandar lain',
    },
    pl_free_pay: {
      title: 'Gaji bebas cukai',
      allowed:
        'Gaji daripada pekerjaan atau kontrak mandat, sehingga had tahunan\nPerniagaan juga, kecuali di bawah umur 26 tahun',
    },
    pl_child_relief: {
      title: 'Pelepasan anak',
      allowed:
        'Setiap anak, lebih banyak dari anak ketiga\nBahagian yang tidak digunakan dibayar, sehingga caruman anda',
    },
    pl_social: {
      title: 'Caruman sosial',
      allowed: 'Bahagian anda sendiri, pada PIT-11 anda',
      not_allowed: 'Bahagian majikan anda\nCaruman kesihatan 9%',
    },
    pl_own_social: {
      title: 'Keselamatan sosial bagi perniagaan anda',
      allowed: 'Caruman ZUS untuk diri anda',
      not_allowed: 'Caruman untuk kakitangan anda: itu kos',
    },
    pl_own_health: {
      title: 'Caruman kesihatan',
      allowed: 'Bahagian kesihatan bayaran ZUS anda sendiri',
      not_allowed: 'Perlindungan kesihatan swasta',
    },
    pl_author: {
      title: 'Kos pengarang',
      allowed:
        'Kos lima puluh peratus pada PIT-11 anda, bagi kerja kreatif\nSatu had bersama gaji bebas cukai',
      not_allowed: 'Kerja tanpa pemindahan hak pengarang',
    },
    pl_tickets: {
      title: 'Tiket musim',
      allowed:
        'Pas bas, kereta api atau bandar bernama untuk kerja, apabila lebih mahal daripada jumlah tetap',
      not_allowed: 'Bahan api dan tiket sekali jalan',
    },
    pl_union: {
      title: 'Yuran kesatuan',
      allowed: 'Yuran kepada kesatuan sekerja, dibayar terus atau daripada gaji anda',
      not_allowed: 'Yuran kepada badan lain',
    },
    pl_ikze: {
      title: 'IKZE',
      allowed: 'Bayaran anda sendiri ke akaun pencen IKZE',
      not_allowed: 'IKE dan PPK',
    },
    pl_internet: {
      title: 'Internet',
      allowed:
        'Internet rumah atau mudah alih pada bil\nDalam dua tahun berturut-turut, sekali seumur hidup',
      not_allowed: 'Penghala dan pemasangan',
    },
    pl_thermo: {
      title: 'Kerja tenaga rumah',
      allowed:
        'Penebat, tingkap, pam haba atau panel solar pada rumah yang anda miliki\n53,000 zł seorang kesemuanya, bukan setiap tahun',
      not_allowed: 'Dandang gas dan penyaman udara\nApa yang dibayar oleh subsidi',
    },
    pl_rehab: {
      title: 'Kos ketidakupayaan',
      allowed:
        'Terapi, penginapan pemulihan dan peranti perubatan\nPenggunaan kereta, pengiring, anjing bantuan dan produk inkontinens: sehingga 2,280 zł setiap satu',
      not_allowed: 'Perkakas rumah\nKos yang dibayar balik',
    },
    pl_medicines: {
      title: 'Ubat bagi OKU',
      allowed: 'Ubat yang disyorkan pakar: masukkan kos setiap bulan melebihi 100 zł',
      not_allowed: 'Ubat tanpa nasihat pakar',
    },
    pl_mortgage: {
      title: 'Faedah pinjaman rumah lama',
      allowed: 'Pinjaman yang diambil dari 2002 hingga 2006',
      not_allowed:
        'Pinjaman dari 2007 dan seterusnya\nBayaran balik pinjaman itu sendiri\nBahagian pinjaman yang melebihi had bagi tahun rumah anda siap',
    },
    pl_donations: {
      title: 'Derma',
      allowed:
        'Pemindahan kepada badan amal dan paroki\nDarah yang didermakan: 130 zł seliter, 260 zł mulai 2027',
      not_allowed: 'Tunai dan pemberian kepada individu',
    },
    pl_church_care: {
      title: 'Kerja amal gereja',
      allowed: 'Pemberian untuk kerja penjagaan sebuah gereja, dengan laporan penggunaannya',
      not_allowed: 'Pemberian untuk ibadat',
    },
    se_capital: {
      title: 'Faedah, dividen & untung',
      allowed: 'Faedah bank, dividen dan untung daripada jualan',
      not_allowed: 'Akaun ISK: hanya pendapatan standard tahunannya dikira',
    },
    se_basic: {
      title: 'Elaun asas',
      allowed: 'Semua orang yang berpendapatan\nLebih banyak bagi warga emas',
    },
    se_job: {
      title: 'Rebat cukai pekerjaan',
      allowed: 'Gaji atau keuntungan daripada kerja',
    },
    se_pension_fee: {
      title: 'Rebat yuran pencen',
      allowed: 'Seluruh yuran pencen yang anda bayar',
    },
    se_earned: {
      title: 'Rebat pendapatan diperoleh',
      allowed: 'Pendapatan melebihi jumlah tahunan yang kecil',
    },
    se_region: {
      title: 'Pengurangan wilayah',
      allowed: 'Perbandaran utara dan pedalaman',
    },
    se_travel: {
      title: 'Perjalanan ke tempat kerja',
      allowed: 'Tiket musim, atau kereta sendiri apabila ia menjimatkan dua jam sehari',
      not_allowed: 'Hari di rumah\nTempat letak kereta',
    },
    se_work_costs: {
      title: 'Kos kerja lain',
      allowed: 'Alatan, pakaian pelindung dan lesen yang diwajibkan oleh pekerjaan anda',
      not_allowed: 'Pakaian biasa, meja atau telefon\nApa yang disediakan oleh majikan anda',
    },
    se_away: {
      title: 'Bekerja jauh dari rumah',
      allowed:
        'Sewa di tempat kerja lebih 50 km jauhnya, dan makanan pada bulan pertama\nSatu perjalanan pulang seminggu',
      not_allowed: 'Lawatan oleh keluarga anda',
    },
    se_business_trips: {
      title: 'Perjalanan perniagaan',
      allowed: 'Kereta sendiri, dan hari bermalam di luar',
      not_allowed: 'Perjalanan yang dibayar oleh majikan anda',
    },
    se_pension: {
      title: 'Simpanan pencen',
      allowed: 'Polisi pencen anda sendiri atau akaun IPS',
      not_allowed:
        'Simpanan dalam ISK\nLebih daripada sebahagian keuntungan perniagaan anda, apabila majikan mencarum pencen untuk anda',
    },
    se_support: {
      title: 'Sara bekas pasangan',
      allowed: 'Nafkah berkala yang dipersetujui atau ditetapkan oleh mahkamah',
      not_allowed: 'Nafkah anak',
    },
    se_interest: {
      title: 'Faedah pinjaman',
      allowed: 'Gadai janji, pinjaman kereta bercagar atau pinjaman atas saham tersenarai',
      not_allowed: 'Pinjaman tanpa cagaran\nPinjaman pelajar',
    },
    se_unemployment: {
      title: 'Dana pengangguran',
      allowed: 'Yuran kepada a-kassa anda',
      not_allowed: 'Yuran kesatuan dan insurans pendapatan',
    },
    se_gifts: {
      title: 'Derma',
      allowed:
        'Wang kepada badan amal yang diluluskan Skatteverket, sekurang-kurangnya 200 kr setiap kali dan 2,000 kr dalam setahun',
      not_allowed: 'Barangan\nBadan yang tidak diluluskan',
    },
    se_rut: {
      title: 'Perkhidmatan isi rumah (RUT)',
      allowed: 'Upah untuk pembersihan, berkebun, berpindah dan penjagaan anak',
      not_allowed: 'Bahan dan perjalanan\nTunai',
    },
    se_rot: {
      title: 'Pembaikan rumah (ROT)',
      allowed: 'Upah untuk pembaikan dan sambungan rumah yang anda miliki',
      not_allowed: 'Bahan\nRumah yang anda sewa',
    },
    se_solar: {
      title: 'Panel solar',
      allowed: 'Upah dan bahan untuk panel pada rumah yang anda miliki',
      not_allowed: 'Kotak fius baharu',
    },
    se_charger: {
      title: 'Bateri & pusat pengecasan',
      allowed: 'Upah dan bahan untuk bateri dengan panel solar, atau pengecas kereta',
      not_allowed: 'Bateri tanpa panel solar',
    },
    no_savings: {
      title: 'Faedah diterima',
      allowed: 'Faedah deposit bank, diisi awal dalam borang nyata anda',
      not_allowed: 'Faedah yang anda bayar',
    },
    no_dividends: {
      title: 'Dividen & untung saham',
      allowed: 'Dividen dan untung, ditolak kerugian dan potongan perlindungan (skjermingsfradrag)',
      not_allowed: 'Dana dalam akaun simpanan saham yang belum anda keluarkan',
    },
    no_allowance: {
      title: 'Elaun peribadi',
      allowed: 'Semua orang yang tinggal di Norway',
    },
    no_flat: {
      title: 'Potongan minimum',
      allowed: 'Bahagian gaji atau pencen, sebagai ganti kos kerja sebenar',
    },
    no_north: {
      title: 'Potongan utara',
      allowed: 'Finnmark dan Nord-Troms, dengan kadar lebih rendah juga',
    },
    no_young: {
      title: 'Potongan pekerjaan untuk orang muda',
      allowed:
        'Orang muda yang dipilih secara undian untuk percubaan ini, kurang pada gaji lebih tinggi',
    },
    no_pension: {
      title: 'Rebat pencen',
      allowed: 'Pencen hari tua kerajaan, berkurang apabila ia bertambah',
    },
    no_interest: {
      title: 'Faedah pinjaman',
      allowed:
        'Pinjaman gadai janji, pelajar, kereta dan pengguna, serta bahagian anda daripada pinjaman koperasi perumahan',
      not_allowed: 'Bayaran balik pinjaman itu sendiri\nYuran kutipan hutang',
    },
    no_childcare: {
      title: 'Penjagaan anak',
      allowed: 'Tadika, penjagaan lepas sekolah atau pengasuh',
      not_allowed: 'Makanan\nKem sukan dan cuti',
    },
    no_ips: {
      title: 'Simpanan pencen (IPS)',
      allowed: 'Bayaran anda sendiri ke akaun IPS sebelum 31 Disember',
      not_allowed: 'Akaun dana dan saham biasa',
    },
    no_donations: {
      title: 'Derma',
      allowed:
        'Wang kepada pertubuhan yang diluluskan, sekurang-kurangnya 500 kr kepada salah satunya dalam tahun itu',
      not_allowed: 'Barangan\nPemberian yang tidak dilaporkan oleh pertubuhan itu',
    },
    no_work_costs: {
      title: 'Kos kerja sebenar',
      allowed:
        'Alatan, pakaian kerja, pejabat di rumah atau berpindah kerana kerja, apabila lebih baik daripada potongan minimum',
      not_allowed:
        'Belajar untuk ijazah baharu\nPerjalanan ulang-alik, yang mempunyai barisnya sendiri',
    },
    no_union: {
      title: 'Yuran kesatuan',
      allowed: 'Yuran kepada kesatuan yang mempunyai perjanjian kolektif',
      not_allowed: 'Had kedua untuk kesatuan kedua',
    },
    no_travel: {
      title: 'Perjalanan kerja & pulang ke rumah',
      allowed:
        'Laluan terpendek dengan apa-apa pengangkutan\nTol dan feri melebihi 3,300 kr setahun, apabila kereta menjimatkan dua jam sehari',
      not_allowed: 'Tempat letak kereta\nKurang 2.5 km sehala',
    },
    no_lodging: {
      title: 'Tinggal jauh kerana kerja',
      allowed:
        'Sewa dan elektrik di tempat anda bermalam kerana kerja\nMakanan, hanya jika anda tidak dapat memasak di sana',
      not_allowed: 'Apa yang ditanggung oleh majikan anda\nLebih 24 bulan di satu tempat',
    },
    no_work_pension: {
      title: 'Pencen melalui pekerjaan anda',
      allowed: 'Bahagian anda sendiri, dipotong daripada gaji anda',
      not_allowed: 'Apa yang dibayar oleh majikan anda',
    },
    no_bsu: {
      title: 'Simpanan rumah (BSU)',
      allowed:
        'Deposit hingga 31 Disember, sampai tahun anda berumur 33 tahun, tidak melebihi 300,000 kr kesemuanya',
      not_allowed: 'Tahun anda memiliki rumah\nFaedah yang diperoleh akaun',
    },
    dk_savings: {
      title: 'Faedah diterima',
      allowed: 'Faedah daripada bank dan pinjaman yang anda berikan',
      not_allowed: 'Dividen, yang mempunyai barisnya sendiri',
    },
    dk_dividends: {
      title: 'Dividen & untung saham',
      allowed: 'Dividen dan untung atas saham',
      not_allowed: 'Aktiesparekonto, yang mempunyai cukai tersendiri',
    },
    dk_personal: {
      title: 'Elaun peribadi',
      allowed:
        'Semua orang; yang tidak anda gunakan beralih kepada pasangan anda\nYang tidak digunakan pasangan anda tidak dikira di sini',
    },
    dk_employment: {
      title: 'Potongan pekerjaan',
      allowed: 'Semua orang yang bekerja, dikira daripada gaji dan pencen',
    },
    dk_job: {
      title: 'Potongan kerja',
      allowed: 'Semua orang yang bekerja melebihi jumlah tahunan',
    },
    dk_single_parent: {
      title: 'Potongan ibu atau bapa tunggal',
      allowed: 'Ibu atau bapa tunggal yang bekerja',
    },
    dk_senior: {
      title: 'Potongan warga emas',
      allowed: 'Orang yang bekerja pada tahun-tahun terakhir sebelum umur pencen',
    },
    dk_pension_extra: {
      title: 'Potongan pencen tambahan',
      allowed: 'Bahagian daripada apa yang anda dan majikan bayar ke pencen',
    },
    dk_commute_extra: {
      title: 'Potongan ulang-alik tambahan',
      allowed: 'Pendapatan lebih rendah, di atas potongan ulang-alik',
    },
    dk_interest_relief: {
      title: 'Pelepasan faedah',
      allowed: 'Faedah bersih yang anda bayar, sehingga had tahunan',
    },
    dk_green: {
      title: 'Cek hijau',
      allowed: 'Anak, sehingga dua orang, dan pesara, berpendapatan lebih rendah',
    },
    dk_pension: {
      title: 'Pencen swasta (ratepension)',
      allowed: 'Bayaran anda sendiri ke ratepension',
      not_allowed:
        'Aldersopsparing\nApa yang sudah dibayar daripada gaji anda: ratepension di sana menggunakan had yang sama',
    },
    dk_interest: {
      title: 'Faedah pinjaman',
      allowed: 'Pinjaman gadai janji, bank, kad dan pelajar',
      not_allowed: 'Bayaran balik pinjaman itu sendiri\nFaedah atas hutang cukai',
    },
    dk_commuting: {
      title: 'Ulang-alik',
      allowed:
        'Setiap hari bekerja, melebihi 24 km pergi balik, dengan apa-apa pengangkutan\nMelebihi 120 km sehari, masukkan separuh daripada kilometer\nDi perbandaran terpencil, semua kilometer dikira, pada 3.51 kr (2.70 mulai 2027)',
      not_allowed: 'Hari di rumah atau sakit\nKereta syarikat',
    },
    dk_union: {
      title: 'Yuran kesatuan',
      allowed: 'Yuran biasa yang dilaporkan kesatuan anda',
      not_allowed: 'Bahagian untuk a-kasse',
    },
    dk_akasse: {
      title: 'Insurans pengangguran',
      allowed: 'A-kasse, efterløn dan fleksydelse',
      not_allowed: 'Yuran kesatuan',
    },
    dk_services: {
      title: 'Bantuan di rumah',
      allowed:
        'Upah untuk pembersihan, penjagaan anak di rumah atau berkebun, dibayar secara digital',
      not_allowed: 'Bahan\nTunai',
    },
    dk_renovation: {
      title: 'Pengubahsuaian hijau',
      allowed: 'Upah untuk penebat, tingkap atau pam haba, oleh firma berdaftar VAT',
      not_allowed: 'Bahan dan binaan baharu\nKerja dengan subsidi awam',
    },
    dk_exercise: {
      title: 'Senaman & kelas muzik',
      allowed: 'Gim komersial, yoga atau kelas muzik, jika anda berumur 30 tahun ke atas',
      not_allowed: 'Kelab sukan\nKelas malam bersubsidi',
    },
    dk_work_costs: {
      title: 'Kos kerja lain',
      allowed: 'Kursus yang mengekalkan kemahiran anda dan buku profesional',
      not_allowed: 'Pakaian dan makanan biasa\nPendidikan lanjutan',
    },
    dk_travel: {
      title: 'Perjalanan kerja & isi rumah berganda',
      allowed: 'Makanan dan penginapan di tempat kerja sementara, selama 24 jam atau lebih',
      not_allowed: 'Perjalanan sehari\nApa yang ditanggung oleh majikan anda',
    },
    dk_child_support: {
      title: 'Nafkah anak',
      allowed: 'Bayaran di bawah perjanjian bertulis, bagi bahagian melebihi jumlah bulanan',
      not_allowed: 'Anak yang didaftarkan bersama anda',
    },
    dk_spouse_support: {
      title: 'Sara bekas pasangan',
      allowed: 'Bayaran selepas perpisahan atau perceraian',
      not_allowed: 'Bayaran semasa anda tinggal bersama',
    },
    dk_charity: {
      title: 'Derma',
      allowed: 'Badan amal dan kumpulan agama yang diluluskan dan mempunyai nombor CPR anda',
      not_allowed: 'Yuran keahlian\nPembelian',
    },
    tr_contributions: {
      title: 'Keselamatan sosial',
      allowed: 'Semua orang yang bergaji, mengikut siling tahunan',
    },
    tr_minimum_wage: {
      title: 'Pengecualian gaji minimum',
      allowed: 'Cukai atas gaji minimum, bagi semua orang yang bergaji',
    },
    tr_disability: {
      title: 'Elaun ketidakupayaan',
      allowed:
        'Mengikut tahap, untuk anda atau orang yang anda sara\nUntuk profesion bebas juga, tetapi tidak untuk peniaga yang mempunyai buku penuh',
    },
    tr_rent_free: {
      title: 'Sewa bebas cukai',
      allowed:
        'Sewa daripada rumah yang anda sewakan, satu jumlah setahun untuk semuanya: sehingga jumlah itu anda tidak perlu mengisytiharkannya\nBukan untuk kedai atau pejabat',
    },
    tr_rent_costs: {
      title: 'Kos tetap sewa',
      allowed: 'Bahagian tetap daripada sewa, tanpa resit',
    },
    tr_insurance: {
      title: 'Insurans kesihatan & peribadi',
      allowed:
        'Perlindungan kesihatan, kemalangan, kematian atau ketidakupayaan untuk anda, pasangan dan anak anda',
      not_allowed: 'Pencen swasta (BES)\nPerlindungan untuk tahun depan',
    },
    tr_life: {
      title: 'Insurans hayat dengan simpanan',
      allowed: 'Premium untuk anda, pasangan dan anak anda',
      not_allowed: 'Pencen swasta (BES)',
    },
    tr_union: {
      title: 'Yuran kesatuan',
      allowed: 'Yuran pada slip gaji anda atau resit kesatuan',
      not_allowed: 'Yuran persatuan lain',
    },
    tr_education: {
      title: 'Pendidikan',
      allowed:
        'Sekolah swasta, taska, kursus, buku dan bas sekolah, dengan invois\nUntuk anda, pasangan dan anak bawah 18 tahun (25 tahun jika masih belajar)',
      not_allowed: 'Yuran universiti kerajaan dan yayasan\nSekolah di luar negara',
    },
    tr_health: {
      title: 'Kesihatan',
      allowed:
        'Pemeriksaan, ujian, pembedahan, ubat, cermin mata dan kanta, dengan invois\nUntuk anda, pasangan dan anak bawah 18 tahun (25 tahun jika masih belajar)',
      not_allowed: 'Rawatan di luar negara',
    },
    tr_donations: {
      title: 'Derma',
      allowed: 'Badan awam, persatuan kepentingan awam dan yayasan yang dikecualikan cukai',
      not_allowed: 'Persatuan lain\nPemberian kepada individu',
    },
    tr_donations_full: {
      title: 'Derma tanpa had',
      allowed:
        'Wang tunai kepada Kızılay, Yeşilay atau Darülaceze\nSekolah awam, hospital dan kempen AFAD',
      not_allowed: 'Sekolah dan klinik swasta\nKempen swasta',
    },
    tr_bagkur: {
      title: 'Bağ-Kur',
      allowed: 'Premium yang anda bayar dalam tahun itu untuk diri sendiri',
      not_allowed: 'Premium yang masih terhutang',
    },
    tr_export: {
      title: 'Perkhidmatan untuk pelanggan luar negara',
      allowed:
        'Untung daripada kerja perisian, reka bentuk, kejuruteraan atau data untuk pelanggan luar negara, dibawa ke Türkiye tepat pada masanya',
      not_allowed: 'Perkhidmatan yang digunakan di Türkiye',
    },
    ua_rent: {
      title: 'Sewa diterima',
      allowed: 'Sewa rumah atau bangunan lain, dicukai pada 5%',
      not_allowed:
        'Tanah, dicukai pada 18%: masukkan di bawah pendapatan lain\nSewa daripada syarikat atau pemilik tunggal, yang sudah memotong cukai',
    },
    ua_rent_before: {
      title: 'Sewa sebelum 23 Oktober 2026',
      allowed: 'Sewa harta yang diterima semasa kadar lama terpakai',
      not_allowed: 'Sewa yang diterima sejak itu',
    },
    ua_benefit: {
      title: 'Manfaat cukai sosial (ПСП)',
      allowed: 'Apa yang majikan anda tidak cukai setiap bulan, pada perakuan pendapatan anda',
      not_allowed: 'Dua majikan pada masa yang sama',
    },
    ua_education: {
      title: 'Pendidikan',
      allowed:
        'Yuran tadika, sekolah, sekolah muzik atau sukan, sekolah vokasional atau universiti Ukraine\nUntuk anda, pasangan, ibu bapa, anak atau kanak-kanak di bawah jagaan anda',
      not_allowed: 'Sekolah di luar negara\nAsrama',
    },
    ua_mortgage: {
      title: 'Faedah gadai janji',
      allowed:
        'Faedah pinjaman bagi rumah utama anda; melebihi 100 m², hanya bahagian untuk 100 m²',
      not_allowed: 'Bayaran balik pinjaman itu sendiri\nRumah kedua\nSelepas tahun kesepuluh',
    },
    ua_life: {
      title: 'Insurans hayat & pencen',
      allowed:
        'Polisi hayat anda sendiri selama lima tahun atau lebih, dana pencen atau deposit pencen',
      not_allowed:
        'Insurans perubatan, kereta atau perjalanan\nBulan tanpa perlindungan: had mengikut bulan',
    },
    ua_life_family: {
      title: 'Insurans hayat & pencen keluarga',
      allowed: 'Polisi dan bayaran pencen untuk pasangan, ibu bapa atau anak',
      not_allowed:
        'Insurans perubatan, kereta atau perjalanan\nBulan tanpa perlindungan: had mengikut bulan',
    },
    ua_rent_home: {
      title: 'Sewa',
      allowed: 'Rumah yang anda sewa, di bawah kontrak yang sah',
      not_allowed: 'Apabila kerajaan membayar anda untuk perumahan',
    },
    ua_housing: {
      title: 'Rumah mampu milik',
      allowed: 'Kos rumah di bawah program perumahan mampu milik kerajaan',
      not_allowed: 'єОселя, yang hanya faedahnya dikira\nPembelian rumah biasa',
    },
    ua_fertility: {
      title: 'Rawatan kesuburan',
      allowed: 'Pembiakan dibantu, dengan resit atas nama anda',
      not_allowed: 'Ubat dan rawatan lain',
    },
    ua_adoption: {
      title: 'Pengangkatan anak',
      allowed: 'Perkhidmatan kerajaan dan duti untuk pengangkatan',
      not_allowed: 'Kos lain',
    },
    ua_vehicle: {
      title: 'Pengubahsuaian kenderaan',
      allowed: 'Kereta anda sendiri yang ditukar kepada gas atau biobahan api',
      not_allowed: 'Penukaran elektrik\nMembeli atau membaiki kereta',
    },
    ua_donations: {
      title: 'Derma',
      allowed:
        'Wang atau barangan kepada badan dalam Daftar pertubuhan tidak berorientasikan keuntungan',
      not_allowed: 'Kad peribadi sukarelawan\nAkaun UNITED24 dan Bank Negara',
    },
    br_flat: {
      title: 'Diskaun tetap',
      allowed: 'Semua orang, sebagai ganti semua tuntutan lain',
    },
    br_dependants: {
      title: 'Tanggungan',
      allowed: 'Setiap orang yang anda sara, dalam model penuh',
    },
    br_senior: {
      title: 'Pencen dari umur 65 tahun',
      allowed: 'Sebahagian daripada setiap pencen dari bulan anda berumur 65 tahun',
    },
    br_reduction: {
      title: 'Pengurangan bagi pendapatan lebih rendah',
      allowed: 'Pendapatan lebih rendah, dan di bawah had tahunan seluruh cukai',
    },
    br_inss: {
      title: 'INSS',
      allowed: 'Keselamatan sosial yang dipotong daripada gaji anda, atau dibayar sendiri',
      not_allowed: 'INSS atas gaji ke-13\nINSS pekerja domestik',
    },
    br_health: {
      title: 'Kesihatan',
      allowed:
        'Doktor, doktor gigi, ahli psikologi, hospital, ujian dan pelan kesihatan, untuk anda dan tanggungan anda',
      not_allowed: 'Ubat dan vaksin di luar bil hospital\nApa yang dibayar balik oleh pelan',
    },
    br_education: {
      title: 'Pendidikan',
      allowed:
        'Yuran sekolah, universiti, teknikal dan pascasiswazah, untuk anda dan tanggungan anda',
      not_allowed: 'Kelas bahasa, muzik dan sukan\nBuku, pakaian seragam dan kursus peperiksaan',
    },
    br_pension: {
      title: 'Pencen swasta (PGBL)',
      allowed:
        'Bayaran ke PGBL atau bahagian anda sendiri dalam pelan di tempat kerja\nHanya jika anda juga membayar ke INSS atau skim penjawat awam, atau menerima pencennya',
      not_allowed: 'VGBL\nBahagian majikan anda',
    },
    br_alimony: {
      title: 'Nafkah',
      allowed: 'Wang yang ditetapkan oleh mahkamah, atau suratcara awam',
      not_allowed: 'Bayaran sukarela\nAnak yang juga anda tuntut sebagai tanggungan',
    },
    br_funds: {
      title: 'Dana kanak-kanak & warga emas, budaya',
      allowed:
        'Dana rasmi untuk kanak-kanak dan warga emas\nProjek budaya dan kitar semula yang diluluskan',
      not_allowed:
        'Pemberian terus kepada badan amal\nParti politik\nProjek Rouanet di bawah artikel 26, yang dikira sebahagian',
    },
    br_sport: {
      title: 'Projek sukan',
      allowed: 'Projek yang diluluskan oleh Kementerian Sukan',
      not_allowed: 'Keahlian kelab',
    },
    mx_exempt: {
      title: 'Gaji dikecualikan',
      allowed:
        'Bahagian dikecualikan daripada bonus Krismas, premium cuti, bahagian untung dan kerja lebih masa anda',
      not_allowed: 'Gaji biasa anda',
    },
    mx_blind: {
      title: 'Potongan tetap 35% atas sewa',
      allowed: 'Semua orang yang tidak menuntut kos sebenar',
    },
    mx_dividends: {
      title: 'Dividen',
      allowed: 'Dividen syarikat Mexico\n10% lagi ditahan secara muktamad: jangan masukkan',
      not_allowed: 'Untung atas saham tersenarai, dicukai berasingan',
    },
    mx_predial: {
      title: 'Cukai harta',
      allowed: 'Predial bagi harta yang anda sewakan',
      not_allowed: 'Kos lain: 35% tetap itu meliputinya',
    },
    mx_medical: {
      title: 'Kos perubatan',
      allowed:
        'Doktor, doktor gigi, ahli psikologi, pakar pemakanan, hospital dan ujian, dengan CFDI\nUntuk anda, pasangan, ibu bapa, anak atau cucu',
      not_allowed: 'Ubat dari farmasi\nApa yang dibayar oleh penanggung insurans',
    },
    mx_glasses: {
      title: 'Cermin mata',
      allowed: 'Cermin mata preskripsi, dengan kanta dihuraikan pada CFDI',
      not_allowed: 'Cermin mata hitam',
    },
    mx_insurance: {
      title: 'Insurans kesihatan',
      allowed: 'Premium perlindungan perubatan untuk anda, pasangan, ibu bapa, anak atau cucu',
      not_allowed: 'Insurans hayat dan kereta',
    },
    mx_mortgage: {
      title: 'Faedah gadai janji',
      allowed: 'Faedah sebenar pada penyata tahunan pemberi pinjaman anda',
      not_allowed:
        'Bayaran balik dan faedah nominal\nRumah yang anda sewakan\nBahagian pinjaman melebihi 750,000 UDIS, kira-kira $6.5 juta',
    },
    mx_bus: {
      title: 'Bas sekolah',
      allowed: 'Bas sekolah anak atau cucu anda yang wajib dibayar oleh setiap murid',
      not_allowed: 'Pengangkutan pilihan dan petrol',
    },
    mx_funeral: {
      title: 'Pengebumian',
      allowed: 'Pengebumian pasangan, ibu bapa, datuk nenek, anak atau cucu anda',
      not_allowed: 'Pelan yang dibayar sebelum digunakan',
    },
    mx_donations: {
      title: 'Derma',
      allowed:
        'Badan dalam senarai SAT (donatarias autorizadas)\nHad mengikut pendapatan tahun lepas; pendapatan tahun ini menggantikannya di sini',
      not_allowed: 'Pemberian kepada individu',
    },
    mx_tuition: {
      title: 'Sekolah swasta',
      allowed:
        'Yuran bulanan dari preescolar hingga bachillerato, di sekolah yang ada RVOE\nAnak yang bertukar peringkat dalam tahun itu: had yang lebih tinggi',
      not_allowed: 'Pendaftaran, buku dan pakaian seragam\nUniversiti',
    },
    mx_retirement: {
      title: 'Simpanan persaraan',
      allowed: 'Simpanan sukarela jangka panjang dalam Afore anda, atau pelan persaraan peribadi',
      not_allowed: 'Bayaran majikan anda\nSimpanan yang boleh dikeluarkan sebelum umur 65 tahun',
    },
    mx_savings: {
      title: 'Akaun simpanan khas',
      allowed: 'Akaun, insurans atau dana di bawah artikel 185',
      not_allowed: 'Simpanan biasa',
    },
    mx_disability: {
      title: 'Kos ketidakupayaan',
      allowed: 'Rawatan, kejururawatan dan peranti, dengan perakuan 50% atau lebih',
      not_allowed: 'Invois yang tidak menamakan ketidakupayaan itu',
    },
    in_standard: {
      title: 'Potongan standard',
      allowed: 'Semua orang yang bergaji atau berpencen',
    },
    in_repairs: {
      title: 'Tiga puluh peratus daripada sewa',
      allowed: 'Semua orang yang menyewakan rumah, untuk pembaikan dan insurans',
    },
    in_disability: {
      title: 'Ketidakupayaan',
      allowed: 'Anda, dengan perakuan',
    },
    in_dependant_care: {
      title: 'Penjagaan saudara OKU',
      allowed:
        'Rawatan, kejururawatan, latihan dan pemulihan yang anda bayar\nSkim insurans yang diluluskan untuk mereka',
      not_allowed: 'Saudara tanpa perakuan, atau yang menuntut untuk diri sendiri',
    },
    in_first_home_loan: {
      title: 'Faedah tambahan rumah pertama',
      allowed:
        'Faedah yang melebihi had faedah pinjaman rumah, bagi pinjaman yang diluluskan dari April 2019 hingga Mac 2022\nRumah pertama anda, dengan nilai untuk duti setem sehingga ₹45 lakh',
      not_allowed: 'Pinjaman yang diluluskan kemudian',
    },
    in_vehicle_loan: {
      title: 'Pinjaman kenderaan elektrik',
      allowed: 'Faedah pinjaman yang diluluskan dari April 2019 hingga Mac 2023',
      not_allowed: 'Bayaran balik pinjaman itu sendiri\nPinjaman yang diluluskan kemudian',
    },
    in_rebate: {
      title: 'Rebat',
      allowed:
        'Pendapatan lebih rendah: tiada cukai di bawah had tahunan, yang lebih tinggi dalam rejim baharu',
    },
    in_savings: {
      title: 'Simpanan dan insurans (80C)',
      allowed:
        'EPF, PPF, ELSS, NSC, Sukanya dan deposit penjimat cukai 5 tahun\nInsurans hayat, yuran pengajian dua anak, pokok pinjaman rumah',
      not_allowed: 'Bahagian EPF majikan anda\nInsurans hayat untuk ibu bapa anda',
    },
    in_rent: {
      title: 'Sewa',
      allowed:
        'Rumah yang anda sewa dan diami, dengan resit sewa\nSewa yang dibayar kepada ibu atau bapa yang memiliki rumah itu',
      not_allowed:
        'Rumah yang anda miliki, atau yang dimiliki pasangan atau anak anda tempat anda tinggal\nPAN tuan rumah tiada bagi sewa melebihi ₹1 lakh',
    },
    in_health: {
      title: 'Insurans kesihatan',
      allowed:
        'Premium untuk anda, pasangan dan anak, bukan tunai\nPemeriksaan kesihatan, sehingga ₹5,000\nBil perubatan sesiapa berumur 60 tahun ke atas tanpa insurans',
      not_allowed: 'Perlindungan yang dibayar oleh majikan anda\nMertua, adik-beradik',
    },
    in_health_parents: {
      title: 'Insurans kesihatan ibu bapa',
      allowed:
        'Premium untuk ibu bapa anda, bukan tunai\nBil perubatan ibu atau bapa berumur 60 tahun ke atas tanpa insurans',
      not_allowed: 'Mertua',
    },
    in_home_loan: {
      title: 'Faedah pinjaman rumah',
      allowed: 'Faedah bagi rumah yang anda diami, setelah ia siap',
      not_allowed:
        'Bayaran balik pinjaman itu sendiri: itu simpanan (80C)\nLebih ₹30,000 untuk pembaikan, atau bagi rumah yang siap lebih lima tahun selepas pinjaman',
    },
    in_municipal_tax: {
      title: 'Cukai perbandaran',
      allowed: 'Cukai harta yang anda bayar dalam tahun itu bagi rumah yang anda sewakan',
      not_allowed: 'Caj persatuan dan pembaikan: tiga puluh peratus itu meliputinya',
    },
    in_let_interest: {
      title: 'Faedah pinjaman rumah sewa',
      allowed: 'Faedah pinjaman bagi rumah yang anda sewakan',
      not_allowed: 'Bayaran balik pinjaman itu sendiri',
    },
    in_nps: {
      title: 'NPS tambahan',
      allowed: 'Deposit anda sendiri ke NPS, di atas 80C',
      not_allowed: 'Rupee yang sudah dikira di bawah 80C\nBahagian majikan anda',
    },
    in_nps_employer: {
      title: 'NPS majikan',
      allowed: 'Apa yang majikan anda bayar ke NPS anda, dalam kedua-dua rejim',
      not_allowed: 'Deposit anda sendiri',
    },
    in_education_loan: {
      title: 'Faedah pinjaman pendidikan',
      allowed: 'Faedah pinjaman bank untuk pengajian selepas kelas 12\nSehingga lapan tahun',
      not_allowed: 'Bayaran balik pinjaman itu sendiri\nPinjaman daripada keluarga',
    },
    in_deposit_interest: {
      title: 'Faedah deposit',
      allowed:
        'Faedah akaun simpanan, yang sudah ada dalam pendapatan lain anda\nDari umur 60 tahun, semua faedah deposit',
      not_allowed: 'Deposit tetap sebelum umur 60 tahun\nBon',
    },
    in_illness: {
      title: 'Penyakit serius',
      allowed:
        'Kanser, kegagalan buah pinggang dan penyakit tersenarai lain, dengan preskripsi pakar\nMilik anda atau tanggungan, termasuk ibu atau bapa',
      not_allowed: 'Penyakit biasa\nApa yang dibayar oleh insurans',
    },
    in_donations: {
      title: 'Derma',
      allowed: 'Badan amal yang diluluskan, melalui bank, dengan Borang 114',
      not_allowed: 'Tunai melebihi ₹2,000\nBarangan dan makanan',
    },
    in_donations_full: {
      title: 'Derma kepada dana kebangsaan',
      allowed: 'PM CARES, dana bantuan Perdana Menteri dan Ketua Menteri',
      not_allowed: 'Tunai melebihi ₹2,000',
    },
    in_professional_tax: {
      title: 'Cukai profesional',
      allowed: 'Cukai negeri yang dipotong daripada gaji anda',
      not_allowed: 'Cukai pendapatan dan EPF',
    },
    in_child_allowance: {
      title: 'Elaun anak',
      allowed:
        'Elaun yang dibayar majikan anda untuk dua anak: sehingga ₹3,000 sebulan seorang bagi sekolah, ₹9,000 bagi asrama',
      not_allowed: 'Yuran sekolah tanpa elaun',
    },
    cn_basic: {
      title: 'Potongan asas',
      allowed: 'Semua orang, untuk tahun penuh',
    },
    cn_children: {
      title: 'Anak',
      allowed: 'Setiap anak dari lahir hingga tamat pengajian sepenuh masa, mengikut bulan',
    },
    cn_elders: {
      title: 'Ibu bapa berumur 60 tahun ke atas',
      allowed: 'Satu jumlah untuk kedua-dua ibu bapa, dikongsi dengan adik-beradik',
    },
    cn_rent: {
      title: 'Sewa',
      allowed: 'Jumlah tetap mengikut bandar, berapa pun sewanya',
    },
    cn_loan: {
      title: 'Pinjaman rumah pertama',
      allowed: 'Jumlah tetap sebulan, berapa pun faedahnya',
    },
    cn_study: {
      title: 'Pengajian lanjutan',
      allowed: 'Kursus ijazah di China mengikut bulan\nSijil dalam senarai rasmi, sekali',
    },
    cn_bonus: {
      title: 'Bonus akhir tahun',
      allowed:
        'Bonus yang dibayar sekali setahun (全年一次性奖金), dicukai berasingan apabila kosnya lebih rendah',
      not_allowed: 'Bonus bulanan dan suku tahunan: itu gaji',
    },
    cn_contributions: {
      title: 'Insurans sosial & dana perumahan',
      allowed:
        'Bahagian anda sendiri bagi pencen, perubatan, pengangguran dan dana perumahan\nKadar berbeza mengikut bandar: ambil angka daripada slip gaji anda',
      not_allowed: 'Bahagian majikan anda',
    },
    cn_pension: {
      title: 'Pencen peribadi',
      allowed: 'Dibayar ke akaun 个人养老金 anda tahun ini',
      not_allowed: 'Produk pencen lain',
    },
    cn_illness: {
      title: 'Penyakit serius',
      allowed:
        'Kos dalam senarai insurans awam yang anda bayar sendiri\nUntuk anda, pasangan atau anak di bawah 18 tahun, seorang pada satu masa',
      not_allowed: 'Perkara di luar senarai\nBil ibu bapa anda',
    },
    cn_health_insurance: {
      title: 'Insurans kesihatan berinsentif cukai',
      allowed: 'Polisi dengan kod cukai (税优识别码)',
      not_allowed: 'Insurans kesihatan lain',
    },
    cn_annuity: {
      title: 'Pencen tempat kerja',
      allowed:
        'Bahagian anda sendiri bagi anuiti syarikat atau pekerjaan, pada gaji sehingga tiga kali ganda purata gaji bandar anda',
      not_allowed: 'Bahagian majikan anda',
    },
    cn_donations: {
      title: 'Derma',
      allowed: 'Melalui badan amal yang layak atau pejabat kerajaan, dengan resit',
      not_allowed: 'Pemberian terus kepada individu',
    },
    nz_earner: {
      title: 'Rebat pencari nafkah bebas',
      allowed: 'Pendapatan pertengahan, tanpa rebat keluarga atau manfaat',
    },
    nz_donations: {
      title: 'Derma',
      allowed:
        'Sekolah, tadika, gereja dan badan amal yang diluluskan, $5 atau lebih setiap satu\nDibayar walaupun anda tidak berhutang cukai',
      not_allowed:
        'Yuran sekolah dan kursus, tiket cabutan bertuah dan barangan\nPemberian melalui gaji anda',
    },
    nz_family_boost: {
      title: 'FamilyBoost',
      allowed: 'Yuran pusat awal kanak-kanak berlesen, dituntut setiap suku tahun',
      not_allowed: 'Yuran yang dibayar oleh Childcare Subsidy\nDerma kepada pusat itu',
    },
    nz_income_protection: {
      title: 'Perlindungan pendapatan',
      allowed: 'Perlindungan yang bayarannya dicukai',
      not_allowed: 'Insurans hayat',
    },
    nz_tax_agent: {
      title: 'Ejen cukai',
      allowed: 'Yuran menyediakan borang nyata anda\nFaedah yang anda bayar kepada Inland Revenue',
      not_allowed: 'Penalti',
    },
    nz_investment_costs: {
      title: 'Kos pelaburan',
      allowed: 'Faedah pinjaman untuk saham\nKomisen atas faedah atau dividen',
      not_allowed: 'Yuran bank dan faedah pinjaman rumah',
    },
    nz_imputation: {
      title: 'Rebat imputasi',
      allowed:
        'Rebat atas dividen New Zealand, yang juga ada dalam pendapatan lain anda\nTidak pernah dibayar kepada anda: bakinya dibawa ke tahun berikutnya',
      not_allowed: 'Dividen luar negara',
    },
    jp_disaster: {
      title: 'Pembersihan selepas bencana',
      allowed:
        'Mengalihkan runtuhan dan pembaikan selepas ribut, gempa bumi atau salji, dalam tempoh setahun',
      not_allowed: 'Apa yang dibayar oleh insurans',
    },
    th_gpf: {
      title: 'Dana pencen kerajaan (GPF)',
      allowed: 'Caruman anda sendiri sebagai penjawat awam (กบข.)',
      not_allowed: 'Caruman kerajaan',
    },
    th_spouse_life: {
      title: 'Insurans hayat pasangan',
      allowed:
        'Polisi sepuluh tahun atau lebih bagi pasangan tanpa pendapatan, berkahwin sepanjang tahun',
      not_allowed: 'Pasangan yang berpendapatan: mereka menuntutnya sendiri',
    },
    de_spouse_work: {
      title: 'Kos kerja pasangan anda',
      allowed: 'Ulang-alik, hari di rumah, peralatan dan kursus orang lain dalam borang nyata anda',
      not_allowed: 'Kos anda sendiri, yang mempunyai baris tersendiri',
    },
    de_riester: {
      title: 'Kontrak Riester',
      allowed:
        'Bayaran anda sendiri, tanpa elaun kerajaan\nKontrak sebelum 2027: kontrak lebih baharu ada had lain yang tidak dikira di sini',
      not_allowed: 'Kontrak tanpa perakuan\nPencen asas (Rürup)',
    },
    pl_internet_last: {
      title: 'Internet, tahun kedua',
      allowed: 'Internet rumah atau mudah alih pada bil, jika anda mula menuntutnya bagi 2026',
      not_allowed: 'Tuntutan pertama: pelepasan itu sudah tamat\nPenghala dan pemasangan',
    },
    fr_spouse_costs: {
      title: 'Kos kerja pasangan anda',
      allowed: 'Ulang-alik, mengikut skala rasmi\nMakan di luar rumah, pakaian kerja dan kursus',
      not_allowed: 'Lebih 40 km sehala tanpa sebab\nApa yang dibayar balik oleh majikan',
    },
    mx_subsidy: {
      title: 'Subsidi pekerjaan',
      allowed: 'Bulan yang slip gaji anda menunjukkannya, bagi gaji rendah',
      not_allowed: 'Bulan bergaji lebih tinggi',
    },
    mx_business_income: {
      title: 'Pendapatan perniagaan',
      allowed: 'Yuran dan jualan dengan CFDI',
      not_allowed: 'Pendapatan di bawah RESICO, yang mempunyai borang nyata tersendiri',
    },
    ph_donations_full: {
      title: 'Derma yang dikira penuh',
      allowed: 'Projek keutamaan kerajaan\nNGO diakreditasi yang perakuannya menyatakan demikian',
      not_allowed: 'Pemberian lain kepada badan amal yang diakreditasi',
    },
    es_disabled_family: {
      title: 'Ketidakupayaan dalam keluarga',
      allowed:
        'Setiap anak atau ibu atau bapa anda yang mempunyai perakuan, selagi anda bekerja atau menerima manfaat\nMasing-masing separuh bagi anak yang dituntut kedua-dua ibu bapa\nDibayar walaupun anda tidak berhutang cukai',
    },
    us_scholarship: {
      title: 'Derma biasiswa sekolah',
      allowed: 'Pemberian tunai kepada kumpulan biasiswa dalam senarai negeri anda',
      not_allowed:
        'Pemberian di negeri yang belum menyertai\nPemberian yang sama dituntut sebagai derma\nApa yang sudah dikembalikan melalui rebat cukai negeri',
    },
    id_borne: {
      title: 'Cukai yang ditanggung Negara',
      allowed:
        'Gaji sehingga Rp10 juta sebulan dalam pekerjaan yang dilindunginya\nMajikan anda menambahnya pada gaji anda',
    },
    kr_insurance_disabled: {
      title: 'Insurans bagi ketidakupayaan',
      allowed: 'Polisi khusus untuk OKU, untuk anda atau tanggungan',
      not_allowed: 'Premium yang sama yang dikira di atas',
    },
    kr_religious: {
      title: 'Derma agama',
      allowed: 'Gereja, kuil dan badan agama lain',
      not_allowed: 'Persembahan tanpa resit',
    },
    se_rental_income: {
      title: 'Sewa',
      allowed:
        'Sewa rumah sendiri atau rumah percutian anda: 40,000 kr dan seperlimanya kekal tidak dicukai',
      not_allowed: 'Pangsapuri koperasi, yang yuran bulanan dikira sebagai ganti seperlima',
    },
    ie_widowed_parent: {
      title: 'Rebat ibu atau bapa balu',
      allowed:
        'Ibu atau bapa yang mempunyai anak di rumah, dalam lima tahun selepas pasangan meninggal dunia',
    },
    it_pay_bonus: {
      title: 'Bonus bagi gaji lebih rendah',
      allowed:
        'Pekerja yang tidak menerima bonus ini dalam gaji mereka\nDibayar walaupun anda tiada cukai untuk dibayar',
    },
    de_alimony: {
      title: 'Sara bekas pasangan',
      allowed:
        'Nafkah, dengan persetujuan mereka pada Anlage U\nInsurans kesihatan asas mereka ditambah, tidak dikira di sini',
      not_allowed: 'Nafkah anak',
    },
    it_alimony: {
      title: 'Sara bekas pasangan',
      allowed: 'Bayaran berkala yang ditetapkan oleh mahkamah',
      not_allowed: 'Nafkah anak\nSatu jumlah sekali gus',
    },
    it_disabled_care: {
      title: 'Penjagaan bagi ketidakupayaan',
      allowed:
        'Jururawat, ahli terapi, kakitangan penjagaan, doktor keluarga dan ubat, untuk anda atau keluarga terdekat',
      not_allowed: 'Doktor pakar dan pembedahan: itu kos perubatan',
    },
    it_music: {
      title: 'Muzik kanak-kanak',
      allowed: 'Konservatori, koir, band dan sekolah muzik berdaftar, dari umur 5 hingga 18 tahun',
      not_allowed: 'Kelas persendirian\nPendapatan melebihi €36,000',
    },
    it_agent: {
      title: 'Ejen hartanah',
      allowed: 'Yuran bagi pembelian rumah utama anda',
      not_allowed: 'Rumah yang anda sewakan atau rumah kedua',
    },
    it_funeral: {
      title: 'Pengebumian',
      allowed: 'Pengebumian sesiapa sahaja, sehingga had bagi setiap seorang',
      not_allowed: 'Kubur yang dibeli lebih awal',
    },
    it_aids: {
      title: 'Alat bantu OKU',
      allowed: 'Kerusi roda, lif, serta telefon atau komputer yang membantu',
      not_allowed: 'Kerja pembinaan yang juga dituntut sebagai pengubahsuaian',
    },
    ca_caregiver: {
      title: 'Jumlah penjaga',
      allowed: 'Anak kurang upaya, atau saudara dewasa yang bergantung pada anda',
    },
    any_business_income: {
      title: 'Pendapatan perniagaan',
      allowed:
        'Bayaran pelanggan, jualan dan komisen\nSemua yang diperoleh perniagaan anda dalam tahun itu',
      not_allowed: 'Gaji anda\nPinjaman dan wang anda sendiri yang dimasukkan',
    },
    br_business_expense: {
      title: 'Kos perniagaan',
      allowed: 'Sewa, elektrik, telefon, bekalan dan kakitangan untuk kerja anda',
      not_allowed:
        'Bahan api, pengangkutan dan parkir, kecuali anda wakil jualan\nPeralatan dan pajakan\nPerbelanjaan peribadi',
    },
    fr_rental_expense: {
      title: 'Kos sewaan',
      allowed:
        'Pembaikan, penambahbaikan rumah, insurans, cukai harta dan yuran ejen\nFaedah pinjaman, setakat yang ditampung oleh sewa',
      not_allowed:
        'Faedah pinjaman melebihi sewa: menunggu sewa kemudian\nPembinaan atau pembesaran\nBayaran balik pinjaman itu sendiri',
    },
    br_rental_expense: {
      title: 'Kos sewaan',
      allowed:
        'Cukai harta (IPTU) dan yuran kondominium yang anda bayar\nYuran ejen, platform dan kutipan',
      not_allowed: 'Pembaikan, insurans dan penambahbaikan\nFaedah dan bayaran balik pinjaman',
    },
    tr_business_income: {
      title: 'Pendapatan perniagaan',
      allowed:
        'Bayaran pelanggan, jualan dan komisen\nSemua yang diperoleh perniagaan anda dalam tahun itu',
      not_allowed:
        'Gaji anda\nUntung di bawah kaedah ringkas (basit usul)\nPendapatan kandungan atau aplikasi melalui akaun bank yang memotong 15%',
    },
    tr_rental_expense: {
      title: 'Kos sewaan',
      allowed:
        'Pembaikan, insurans, cukai harta dan yuran ejen\n5% daripada harga belian satu rumah yang disewakan, selama lima tahun, dan sewa rumah yang anda sendiri diami, sehingga jumlah sewa yang anda terima',
      not_allowed: 'Faedah pinjaman\nPenambahbaikan',
    },
    any_business_expense: {
      title: 'Kos perniagaan',
      allowed: 'Kos untuk perniagaan sahaja\nPerisian, bekalan, iklan, perjalanan ke pelanggan',
      not_allowed: 'Perbelanjaan peribadi\nDenda',
    },
    no_rental_income: {
      title: 'Sewa',
      allowed:
        'Sewa daripada harta yang tidak anda diami\nSewaan jangka pendek rumah sendiri atau rumah percutian anda, bawah 30 hari: masukkan 85% daripada jumlah melebihi 15,000 kr, tanpa kos',
      not_allowed:
        'Sebahagian rumah sendiri yang disewakan lebih lama, jika anda menggunakan sekurang-kurangnya separuh rumah itu: ia bebas cukai',
    },
    any_rental_income: {
      title: 'Pendapatan sewaan',
      allowed: 'Sewa yang diterima dalam tahun itu',
      not_allowed: 'Deposit boleh dikembalikan\nWang daripada penjualan harta',
    },
    vn_rental_income: {
      title: 'Pendapatan sewaan',
      allowed: 'Sewa yang diterima dalam tahun itu',
      not_allowed:
        'Penginapan jangka pendek: dikira sebagai perniagaan\nDeposit boleh dikembalikan',
    },
    cn_rental_income: {
      title: 'Pendapatan sewaan',
      allowed: 'Sewa yang diterima dalam tahun itu, ditolak cukai yang anda bayar atas sewa itu',
      not_allowed: 'Deposit boleh dikembalikan\nWang daripada penjualan harta',
    },
    cn_repairs: {
      title: 'Pembaikan harta yang disewakan',
      allowed: 'Pembaikan dengan invois, sehingga ¥800 sebulan',
      not_allowed: 'Penambahbaikan dan perabot',
    },
    ie_rental_expense: {
      title: 'Kos sewaan',
      allowed: 'Pembaikan, insurans, yuran ejen dan RTB, serta faedah pinjaman',
      not_allowed: 'Local Property Tax\nBayaran balik pinjaman itu sendiri\nPenambahbaikan',
    },
    any_rental_expense: {
      title: 'Kos sewaan',
      allowed: 'Pembaikan, insurans, cukai harta dan yuran ejen',
      not_allowed: 'Bayaran balik pinjaman, selain faedah jika dibenarkan\nPenambahbaikan',
    },
  },
};

export default ms;
