const id = {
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
    CN: 'Tiongkok',
    JP: 'Jepang',
    KR: 'Korea Selatan',
    AU: 'Australia',
    NZ: 'Selandia Baru',
    GB: 'Inggris Raya',
    IE: 'Irlandia',
    US: 'Amerika Serikat',
    CA: 'Kanada',
    DE: 'Jerman',
    FR: 'Prancis',
    NL: 'Belanda',
    ES: 'Spanyol',
    IT: 'Italia',
    PT: 'Portugal',
    PL: 'Polandia',
    SE: 'Swedia',
    NO: 'Norwegia',
    DK: 'Denmark',
    TR: 'Turki',
    UA: 'Ukraina',
    AE: 'Uni Emirat Arab',
    SA: 'Arab Saudi',
    BR: 'Brasil',
    MX: 'Meksiko',
  },
  year_hint: 'Penghasilan dari {{start}} sampai {{end}}',
  estimated: 'Perkiraan',
  apart: 'Dipajaki terpisah',
  nothing_title: '{{country}} tidak mengenakan pajak penghasilan orang pribadi',
  nothing_body: 'Tidak ada yang perlu diklaim atau dilaporkan.',
  non_resident:
    'Aturan pajak untuk bukan penduduk berbeda dan umumnya tidak mencakup klaim ini, jadi tidak ada yang perlu dicatat.',
  withheld: 'Pajak yang dipotong ({{withheld}})',
  paid_yourself: 'Pajak yang Anda bayar sendiri',
  bank_tax: 'Pajak yang dipotong bank, atau yang Anda bayar',
  income_hint:
    'Di {{document}} Anda, “{{salary}}” adalah gaji Anda dan “{{withheld}}” adalah pajak yang dipotong dari gaji tersebut.',
  prefilled:
    'Terisi dari {{count}} catatan gaji pada {{year}}. Sesuaikan dengan “{{salary}}” di {{document}} Anda, yaitu gaji sebelum pajak.',
  add_paid: 'Tambahkan pajak yang dipotong dari gaji Anda untuk melihat pengembalian.',
  statement_hint: 'Tidak perlu kwitansi. Pakai {{document}} atau laporan tahunan Anda.',
  other_income:
    'Bunga, dividen, royalti, dan penghasilan lain yang Anda laporkan bersama gaji di SPT.',
  other_income_apart:
    'Royalti, penghasilan dari luar negeri, dan penghasilan lain yang dikenai pajak bersama gaji. Jangan masukkan bunga dan dividen karena pajaknya terpisah.',
  deductions: 'Pengurangan penghasilan',
  credits: 'Kredit pajak',
  gives_income: 'Penghasilan Anda berkurang {{amount}}',
  gives_tax: 'Pajak Anda berkurang {{amount}}',
  amount_placeholder: 'Mis. laporan tahunan',
  disclaimer:
    'Hanya perkiraan berdasarkan aturan yang diterbitkan {{authority}}. Keringanan Pajak tidak melaporkan SPT untuk Anda dan bukan pengganti saran profesional.',
  summary_other: 'Usaha dan sewa',
  summary_footer:
    'Perkiraan dari Money2Time. Cocokkan dengan {{document}} dan laporan tahunan Anda.',
  hk_provisional: 'Pajak sementara yang sudah dibayar',
  hk_other_income:
    'Pensiun dan penghasilan lain yang dikenai pajak seperti gaji Anda. Bunga, dividen, dan laba saham tidak dikenai pajak: jangan dimasukkan.',
  tw_other_income:
    'Bagian pensiun dan penghasilan lain yang dikenai pajak di SPT Anda, termasuk milik pasangan. Dari honorarium menulis dan ceramah, 70% dari jumlah di atas NT$180.000 dihitung. Bunga dan dividen punya baris sendiri.',
  de_other_income:
    'Bagian pensiun yang dikenai pajak (Besteuerungsanteil) dikurangi €102, royalti, dan penghasilan dari luar negeri. Jangan masukkan bunga dan dividen: pajaknya dipisah.',
  kr_other_income:
    'Pensiun publik setelah pengurangannya sendiri (연금소득공제), royalti, dan penghasilan lain yang dipajaki bersama gaji Anda. Jangan masukkan bunga dan dividen: pajaknya dipisah.',
  th_other_income:
    'Royalti, penghasilan dari luar negeri, dan apa pun yang dipajaki bersama gaji Anda. Pensiun masuk ke gaji. Jangan masukkan bunga dan dividen: pajaknya dipisah.',
  pensions_income:
    'Pensiun, penghasilan dari luar negeri, dan apa pun yang dipajaki bersama gaji Anda. Jangan masukkan bunga dan dividen: pajaknya dipisah.',
  pt_other_income: 'Pensiun. Jangan masukkan bunga dan dividen karena pajaknya terpisah.',
  pension_free_income:
    'Penghasilan dari luar negeri dan apa pun yang dipajaki bersama gaji Anda. Jangan masukkan pensiun negara, yang tidak dikenai pajak, serta bunga dan dividen, yang pajaknya dipisah.',
  tr_other_income:
    'Penghasilan dari luar negeri dan penghasilan lain yang dikenai pajak bersama gaji, serta setengah dividen Anda jika setengah itu melebihi batas tahunan (₺400.000 pada 2026). Jangan masukkan pensiun negara, yang tidak dikenai pajak, dan bunga, yang pajaknya dipisah.',
  ua_income_abroad:
    'Penghasilan dari luar negeri dan penghasilan lain yang dipajaki bersama gaji Anda, yang harus dilaporkan paling lambat 30 April. Jangan masukkan pensiun negara yang tidak dipajaki, serta bunga dan dividen yang dipajaki terpisah.',
  payment_dates: 'Jika Anda membayar pajak secara mencicil',
  other_dates: 'Tanggal lainnya',
  vn_rent_return: 'SPT sewa (01/BĐS)',
  vn_employer: 'Pemberi kerja menyelesaikan kewajiban pajak Anda',
  vn_business_return: 'SPT usaha (02/CNKD-TNCN-QTT)',
  cn_business_return: 'SPT untuk usaha (经营所得 B表)',
  gb_register: 'Beri tahu HMRC, jika Anda tidak melapor tahun lalu',
  instalment: 'Cicilan {{n}} dari {{count}}',
  interim: 'Pembayaran sementara',
  th_half_year: 'SPT tengah tahun (ภ.ง.ด.94)',
  gb_other_income:
    'Pensiun, tunjangan, dan penghasilan lain yang kena pajak di SPT Anda. Bunga dan dividen punya baris tersendiri. Jangan masukkan ISA.',
  ie_other_income:
    'Penghasilan dari luar negeri dan penghasilan lain di SPT Anda. Pensiun dari pekerjaan masuk ke gaji, dan pensiun negara punya pertanyaan sendiri. Jangan masukkan bunga deposito: DIRT atasnya bersifat final.',
  us_other_income:
    'Pensiun, bagian Social Security yang kena pajak, tunjangan pengangguran, dan penghasilan lain di SPT Anda. Bunga dan dividen punya baris tersendiri.',
  us_estimated: 'Pajak yang Anda bayar berdasarkan perkiraan',
  au_other_income:
    'Bunga, dividen beserta franking credits, pensiun dan tunjangan kena pajak, serta bagian keuntungan modal yang kena pajak.',
  ca_other_income:
    'Bunga, pensiun, separuh keuntungan modal, dan dividen sebesar nilai kena pajak di slip Anda.',
  fr_other_income:
    'Pensiun dan nafkah yang Anda terima. Pengurangan sepuluh persen untuk pensiun berlaku otomatis. Jangan masukkan bunga dan dividen karena pajaknya terpisah.',
  nl_other_income:
    'Pensiun dari negara dan sumber lain, tunjangan, serta nafkah dari pasangan yang Anda terima. Iuran kesehatan atas nafkah tidak dihitung di sini. Jangan masukkan tabungan dan investasi karena pajaknya terpisah di kotak 3.',
  es_other_income:
    'Penghasilan lain pada tarif umum, dengan nilai sewa imputasi rumah kedua. Pensiun atau tunjangan pengangguran masuk ke gaji. Bunga dan dividen punya baris sendiri.',
  id_other_income:
    'Royalti, sewa kendaraan, penghasilan dari luar negeri, dan penghasilan lain di SPT Anda. Jangan masukkan penghasilan yang dikenai PPh final, seperti bunga bank dan dividen.',
  ph_other_income:
    'Penghasilan lain di SPT Anda. Jangan masukkan bunga bank dan dividen karena pajaknya final.',
  se_other_income:
    'Pensiun dan penghasilan kerja lain di SPT Anda. Ada pertanyaan tersendiri untuk tunjangan sakit dan cuti orang tua, serta baris tersendiri untuk bunga dan dividen.',
  no_other_income:
    'Pensiun dari Nav atau pemberi kerja. Tunjangan disabilitas dan AAP masuk ke gaji. Bunga dan dividen punya baris masing-masing. Pajak kekayaan tidak dihitung di sini.',
  dk_other_income:
    'Pensiun, tunjangan, SU, dan penghasilan lain yang tidak dikenai AM-bidrag. Bunga, dividen, dan keuntungan punya baris masing-masing.',
  br_other_income:
    'Pensiun dan penghasilan kena pajak lainnya. Jangan masukkan gaji ke-13, bagi hasil, atau dividen karena pajaknya terpisah. Jika penghasilan termasuk dividen melebihi R$600.000 setahun, Anda mungkin harus membayar pajak minimum yang tidak dihitung di sini.',
  mx_other_income:
    'Bunga riil di laporan tahunan bank dan penghasilan lain di SPT Anda. Pensiun hanya dihitung untuk bagian di atas 15 UMA sehari, sekitar $53.500 sebulan. Dividen punya baris tersendiri.',
  in_other_income:
    'Bunga, dividen, dan pensiun keluarga dikurangi sepertiganya, maksimal ₹25.000 (₹15.000 pada rezim lama). Pensiun dari pemberi kerja masuk ke gaji. Jangan masukkan keuntungan modal, lotre, dan kripto.',
  cn_other_income:
    'Bagian honor penulis (56%) dan royalti (80%) yang kena pajak. Jika Anda hanya memilih “Sewa”, pilih juga “Usaha atau pekerjaan lepas” dengan “Imbalan jasa”: baru setelah itu klaim Anda dihitung. Jangan masukkan bunga dan dividen karena pajaknya dipotong langsung oleh pembayar.',
  nz_other_income:
    'NZ Super, bunga, dividen beserta kredit imputasinya, dan gaji kontraktor. Jangan masukkan penghasilan PIE dan KiwiSaver: pajaknya dipisah.',
  jp_other_income:
    'Pensiun negara setelah pengurangan khususnya (公的年金等控除), dikurangi ¥100.000 lagi jika Anda juga punya gaji, royalti, dan penghasilan lain yang dikenai pajak bersama gaji. Jangan masukkan bunga dan dividen: pajaknya dipisah.',
  section: {
    donations: 'Donasi',
  },
  section_note: {
    donations: 'Simpan kwitansi resmi untuk setiap donasi.',
  },
  rules: {
    off_income: 'Mengurangi penghasilan Anda sebelum pajak dihitung.',
    part_off_income:
      'Sebesar {{percent}} dari jumlah ini mengurangi penghasilan Anda sebelum pajak dihitung.',
    scale_off_income: 'Mengurangi penghasilan Anda sebelum pajak dihitung, sesuai tabel resmi.',
    off_tax: 'Langsung mengurangi pajak Anda.',
    no_cash: 'Hanya dihitung jika dibayar dengan kartu atau transfer.',
    part_off_tax: 'Sebesar {{percent}} dari jumlah ini mengurangi pajak Anda.',
    scale_off_tax: 'Mengurangi pajak Anda sesuai tabel resmi.',
    per_day: '{{amount}} per hari.',
    per_hour: '{{amount}} per jam.',
    per_km: '{{amount}} per kilometer.',
    per_mile: '{{amount}} per mil.',
    refundable: 'Tetap dibayarkan meski Anda tidak punya pajak terutang.',
    above: 'Hanya bagian di atas {{amount}} yang dihitung.',
    above_share: 'Hanya bagian di atas {{percent}} dari penghasilan Anda yang dihitung.',
    above_lower:
      'Hanya bagian yang melebihi {{amount}} atau {{percent}} dari penghasilan Anda yang dihitung, mana yang lebih rendah.',
    above_formula:
      'Hanya bagian di atas ambang yang ditentukan berdasarkan penghasilan Anda yang dihitung.',
    up_to_share: 'Maksimal {{percent}} dari penghasilan Anda.',
    follows_income: 'Batasnya tergantung penghasilan Anda.',
    shares: 'Berbagi satu batas dengan {{name}}.',
    each_child: 'Setiap anak punya batas sendiri. Jangan masukkan kelebihannya.',
    each_person: 'Setiap orang punya batas sendiri. Jangan masukkan kelebihannya.',
    beats:
      'Baru menghemat pajak jika total biaya sejenis melebihi pengurangan otomatis sebesar {{amount}}.',
    estimated: 'Diperkirakan dari gaji Anda sampai Anda memasukkan angka sebenarnya.',
    both: 'Jumlahkan milik Anda dan pasangan.',
    group: 'Batas gabungannya {{cap}}.',
    on_return: 'Di SPT Anda: {{name}}',
    cn_repairs: 'Mengurangi penghasilan sewa sebelum pajaknya dihitung.',
    gb_pension:
      'Penyedia Anda mengklaim dan menambahkan sendiri keringanan sebesar tarif dasar. Di sini Anda mendapat kembali selisih pajak yang Anda bayar di atas tarif itu.',
    gb_gift_aid:
      'Lembaga amal mengklaim dan menambahkan sendiri keringanan sebesar tarif dasar. Di sini Anda mendapat kembali selisih pajak yang Anda bayar di atas tarif itu.',
    ca_credit: 'Mengurangi pajak Anda berdasarkan tarif federal dan provinsi terendah.',
    fr_real_costs: 'Menggantikan pengurangan sepuluh persen dari gaji jika jumlahnya lebih besar.',
    pt_union: 'Mengurangi penghasilan Anda sebesar dua kali jumlah ini.',
    pt_self_social:
      'Mengurangi penghasilan usaha Anda sebesar bagian yang melebihi sepersepuluh penerimaan Anda.',
    se_on_invoice:
      'Sudah dipotong dari tagihan, jadi pengembalian Anda tetap sama. Batas tahunan tetap berlaku.',
    dk_local:
      'Mengurangi penghasilan yang dikenai pajak kota dan gereja. Penghematan pajaknya sekitar seperempat dari jumlah ini.',
    dk_interest:
      'Mengurangi penghasilan yang dikenai pajak kota dan gereja. Ada sedikit tambahan kredit pajak hingga batas tahunan.',
    ph_payroll: 'Pemberi kerja sudah mengeluarkannya dari gaji kena pajak Anda.',
    br_full_tax:
      'Mengurangi pajak Anda dalam metode lengkap jika total klaim Anda melebihi pengurangan tetap dua puluh persen.',
    br_full:
      'Dihitung dalam metode lengkap jika total klaim Anda melebihi pengurangan tetap dua puluh persen.',
    in_old:
      'Hanya dihitung dalam skema lama. Dari kedua skema, yang dipakai adalah yang pajaknya lebih rendah.',
    in_rent:
      'Hanya dihitung dalam skema lama untuk bagian sewa di atas sepersepuluh gaji Anda, hingga batas tertentu.',
    de_riester:
      'Mengurangi penghasilan Anda jika penghematan pajaknya lebih besar dari tunjangan negara. Jika demikian, tunjangan ditarik kembali.',
  },
  extras: {
    surcharge: 'Pajak tambahan',
    local: 'Pajak penghasilan daerah',
    church: 'Pajak gereja',
    social: 'Iuran sosial',
    hk_property: 'Pajak properti',
    hk_profits: 'Pajak laba',
    business_tax: 'Pajak usaha Anda',
    rental_tax: 'Pajak sewa Anda',
    jp_surtax: 'Pajak tambahan rekonstruksi',
    tw_dividends: 'Pajak dividen 28%',
    gb_class4: 'Class 4 National Insurance',
    gb_child_benefit: 'Pungutan Child Benefit',
    gb_gift_aid: 'Pajak untuk menutup Gift Aid',
    ie_usc: 'Universal Social Charge',
    ie_prsi: 'PRSI',
    us_self_employment: 'Pajak wiraswasta',
    us_medicare: 'Pajak tambahan Medicare & investasi',
    au_medicare: 'Iuran Medicare',
    au_surcharge: 'Tambahan iuran Medicare',
    au_study_loan: 'Pembayaran pinjaman pendidikan',
    ca_provincial: 'Pajak provinsi',
    ca_health_premium: 'Ontario Health Premium',
    ca_cpp: 'CPP atas usaha Anda',
    de_child_benefit: 'Tunjangan anak yang diperhitungkan',
    de_trade_tax: 'Pajak usaha',
    fr_high_income: 'Iuran penghasilan tinggi',
    nl_adjustment: 'Batas pengurangan pada tarif tertinggi',
    nl_health: 'Iuran asuransi kesehatan (Zvw)',
    it_region: 'Pajak tambahan regional',
    it_town: 'Pajak tambahan kota',
    pl_solidarity: 'Pungutan solidaritas',
    se_pension_fee: 'Iuran pensiun umum',
    se_fees: 'Iuran pemakaman, gereja, dan layanan publik',
    se_house_fee: 'Iuran properti',
    se_pension_tax: 'Pajak gaji atas tabungan pensiun',
    se_capital: 'Pajak modal',
    no_bracket: 'Pajak progresif',
    no_insurance: 'Asuransi nasional',
    dk_am: 'AM-bidrag',
    dk_shares: 'Pajak dividen & keuntungan',
    ua_levy: 'Pungutan militer',
    ua_other_income: 'Pajak penghasilan lainnya',
    in_cess: 'Pungutan kesehatan dan pendidikan',
    cn_bonus: 'Pajak bonus akhir tahun Anda',
    nz_acc: 'Iuran ACC pekerja',
    jp_surtax_defence: 'Pajak tambahan rekonstruksi & pertahanan',
    de_riester: 'Tunjangan Riester yang ditarik kembali',
    se_invoices: 'Pengembalian kredit RUT, ROT & energi hijau',
    ca_oas: 'Old Age Security yang harus dikembalikan',
  },
  filing: {
    form: '{{form}}',
    sign_in: 'Masuk ke {{portal}} dengan {{login}}.',
    open: 'Buka {{form}} untuk {{year}}.',
    check_pay: 'Cocokkan gaji dan pajak yang sudah terisi dengan {{document}} Anda.',
    add_income: 'Tambahkan penghasilan usaha, sewa, atau penghasilan lain beserta biayanya.',
    claims: 'Masukkan setiap klaim dari ringkasan pelaporan di bawah.',
    submit: 'Bandingkan hasilnya dengan perkiraan di sini, lalu kirim paling lambat {{date}}.',
    pay: 'Bayar sisa pajak paling lambat {{date}}. Pengembalian masuk ke rekening bank Anda.',
    pay_bill: 'Tunggu tagihan pajak dan bayar paling lambat pada tanggal yang tertera.',
    refund: 'Pengembalian pajak masuk ke rekening bank Anda.',
    keep: 'Simpan bukti pelaporan, lalu tandai SPT ini sudah dilaporkan.',
    kr_data: 'Mulai 15 Januari, buka data penghitungan pajak tahunan (연말정산 간소화) di Hometax.',
    kr_add: 'Tambahkan kwitansi yang belum tercatat, seperti kwitansi kacamata, sewa, atau donasi.',
    kr_employer:
      'Serahkan data dan formulir pengurangan penghasilan kepada pemberi kerja paling lambat pada tanggal yang mereka tentukan.',
    kr_result: 'Anda menerima pengembalian atau membayar kekurangan pajak lewat gaji Februari.',
    kr_missed: 'Ada yang terlewat? Klaim di SPT bulan Mei atau dalam lima tahun.',
    us_open: 'Buka IRS Free File atau aplikasi pajak Anda dan mulai isi {{form}} untuk {{year}}.',
    us_state: 'Sebagian besar negara bagian punya SPT sendiri. Laporkan juga SPT tersebut.',
    ca_open:
      'Mulai isi {{form}} untuk {{year}} di aplikasi {{portal}} dan izinkan aplikasi mengisi data slip dari {{login}} Anda.',
    ca_quebec:
      'Laporkan juga SPT khusus Quebec (TP-1) ke Revenu Québec paling lambat pada hari yang sama.',
    it_payroll:
      'Mulai Juli, pemberi kerja menambahkan pengembalian ke gaji Anda atau memotong kekurangan pajak dari gaji.',
    pt_invoices: 'Periksa faktur Anda di e-Fatura paling lambat akhir Februari.',
    ph_substituted:
      'Sepanjang tahun Anda hanya punya satu pemberi kerja, pajak dipotong dengan benar, tidak ada penghasilan lain, dan pasangan Anda juga demikian? Jika ya, {{document}} dari pemberi kerja berlaku sebagai SPT Anda. Tidak perlu melapor lagi.',
    ph_open: 'Buka {{form}} di paket {{portal}} dan isi {{login}} Anda.',
    br_parts:
      'Lebih dari R$100 yang harus dibayar? Bisa dicicil hingga 8 kali sebulan, dengan bunga mulai cicilan kedua.',
    ph_half: 'Harus membayar lebih dari ₱2.000? Separuhnya bisa dibayar paling lambat 15 Oktober.',
    gb_no_return:
      'Jika hanya punya gaji, Anda mungkin tidak perlu SPT: klaim biaya pekerjaan dan keringanan pensiun secara online, hingga empat tahun ke belakang.',
    gb_digital:
      'Jika penghasilan dari usaha dan sewa sebelum biaya lebih dari {{limit}} setahun, gunakan perangkat lunak untuk Making Tax Digital: pembaruan jatuh tempo pada 7 Agustus, 7 November, 7 Februari, dan 7 Mei.',
    nz_acc: 'ACC menagih iuran usaha Anda sendiri: tidak dihitung di sini.',
    id_rent:
      'PPh 10% atas sewa harus dibayar paling lambat tanggal 15 bulan setelah sewa diterima, kecuali sudah dipotong oleh perusahaan penyewa.',
    vn_vat:
      'Usaha atau sewa di atas ₫1 miliar setahun juga terutang PPN, yang tidak dihitung di sini.',
    cn_rent_monthly: 'Sewa bukan bagian SPT ini: laporkan dalam 15 hari setelah setiap bulan.',
    tr_payroll:
      'Serahkan kwitansi asuransi, bukti iuran serikat pekerja, dan surat keterangan disabilitas kepada pemberi kerja agar diperhitungkan dalam gaji tiap bulan.',
    tr_no_return:
      'Jika Anda hanya punya satu pemberi kerja dan tidak punya penghasilan sewa atau usaha, Anda tidak perlu melaporkan SPT. Pajak atas gaji Anda bersifat final.',
    ua_single_quarterly:
      'SPT pajak tunggal (Декларація платника єдиного податку) terpisah: laporkan dalam 40 hari setelah setiap kuartal, yang terakhir paling lambat {{single}}.',
    ua_single_yearly:
      'SPT pajak tunggal (Декларація платника єдиного податку) terpisah: laporkan sekali setahun, paling lambat {{single}}.',
    nz_automatic:
      'Mulai akhir Mei, Inland Revenue menghitung pajak Anda secara otomatis. Periksa hasilnya di {{portal}}.',
    nz_other_costs:
      'Tambahkan biaya perlindungan penghasilan, jasa konsultan pajak, atau investasi ke penghitungan tersebut.',
    nz_separate:
      'Klaim donasi dan penitipan anak secara terpisah di {{portal}}. Keduanya dibayarkan terpisah dan bisa diklaim hingga empat tahun ke belakang.',
  },
  checklist: {
    document: '{{document}} Anda untuk {{year}} dari setiap pemberi kerja.',
    statements: 'Laporan tahunan asuransi, pensiun, dan pinjaman.',
    receipts: 'Kwitansi dan faktur untuk pengeluaran yang Anda klaim.',
    business: 'Penghasilan dan biaya usaha beserta fakturnya.',
    rental: 'Sewa yang diterima dan kwitansi biaya properti tersebut.',
    investments: 'Laporan tahunan bunga dan dividen.',
    keep: 'Simpan kwitansi dan catatan selama {{years}} tahun.',
  },
  questions: {
    resident: {
      title: 'Apakah Anda tinggal di sana hampir sepanjang {{year}}?',
      info: 'Jika tinggal setengah tahun atau lebih, Anda biasanya dianggap sebagai wajib pajak dalam negeri.',
    },
    marital: {
      title: 'Status pernikahan',
    },
    disabled: {
      title: 'Apakah Anda memiliki disabilitas yang diakui secara resmi?',
    },
    incomeTypes: {
      title: 'Dari mana penghasilan Anda?',
    },
    children: {
      title: 'Anak yang Anda tanggung',
    },
    hk_spouse: {
      title: 'Pasangan Anda',
      info: 'Keringanan bagi pasangan menikah berlaku jika pasangan Anda tidak menerima gaji atau pajak Anda dihitung bersama. Penghitungan bersama tidak akan lebih mahal karena IRD menerbitkan dua tagihan jika totalnya lebih rendah.',
      options: {
        none: 'Tidak menerima gaji',
        separate: 'Pajak dihitung terpisah',
        joint: 'Pajak dihitung bersama',
      },
    },
    hk_home: {
      title: 'Tempat tinggal Anda',
      info: 'Sewa dengan perjanjian bermeterai dihitung jika Anda dan pasangan sama-sama tidak memiliki rumah di Hong Kong.',
      options: {
        rent: 'Saya menyewa',
        loan: 'Saya mencicil KPR',
        neither: 'Tidak keduanya',
      },
    },
    hk_sole_carer: {
      title: 'Apakah Anda mengasuh mereka terutama seorang diri?',
      info: 'Tidak berlaku jika pada tahun itu Anda pernah tinggal bersama sebagai suami istri, meski hanya sebentar.',
    },
    hk_home_with_child: {
      title:
        'Apakah ada anak yang lahir pada atau setelah 25 Oktober 2023 yang tinggal bersama Anda?',
      info: 'Setidaknya enam bulan dalam tahun itu. Batas sewa atau bunga KPR Anda menjadi lebih tinggi.',
    },
    hk_dependants: {
      title: 'Keluarga yang Anda tanggung',
      info: 'Orang tua dan kakek-nenek Anda atau pasangan yang tinggal di Hong Kong dan tidak diklaim orang lain. Jika mereka tidak tinggal bersama Anda, Anda harus memberi mereka minimal HK$12.000 dalam tahun itu.',
    },
    hk_insurance: {
      title: 'Asuransi kesehatan sukarela (VHIS)',
      info: 'Anda, pasangan, anak, orang tua, kakek-nenek, dan saudara kandung yang tercakup dalam polis bersertifikat atas nama Anda atau pasangan.',
    },
    vn_region: {
      title: 'Wilayah upah minimum tempat kerja Anda',
      info: 'Wilayah ini menentukan porsi gaji yang menjadi dasar iuran asuransi pengangguran. Sebagian besar kota besar masuk wilayah I.',
    },
    vn_dependants: {
      title: 'Tanggungan Anda',
      info: 'Anak di bawah 18 tahun atau yang masih belajar dan berpenghasilan rendah. Pasangan atau orang tua berpenghasilan rendah yang sudah melewati usia kerja atau tidak mampu bekerja. Setelah didaftarkan, tiap tanggungan hanya bisa diklaim oleh satu wajib pajak.',
    },
    kr_spouse: {
      title: 'Apakah pasangan Anda berpenghasilan rendah atau tidak berpenghasilan?',
      info: 'Penghasilan maksimal ₩1 juta setahun atau gaji maksimal ₩5 juta. Mulai 2027, batasnya ₩3 juta dan ₩7,5 juta.',
    },
    kr_newly_wed: {
      title: 'Apakah Anda mencatatkan pernikahan pada {{year}}?',
    },
    kr_woman: {
      title:
        'Apakah Anda perempuan yang sudah menikah atau kepala keluarga yang memiliki tanggungan?',
      info: 'Ada sedikit tambahan pengurangan penghasilan jika penghasilan Anda ₩30 juta atau kurang.',
    },
    kr_expense_rate: {
      title: 'Tarif biaya sederhana untuk kode pekerjaan Anda',
      info: '단순경비율 yang tertera di Hometax untuk kode Anda; 64,1% untuk jasa pribadi lainnya. Berlaku untuk omzet di bawah ₩36 juta tahun lalu, atau di bawah ₩75 juta pada tahun pertama: jika tidak, masukkan 0 dan tambahkan biaya sebenarnya. Tanpa gaji, sumbangan amal termasuk biaya seperti itu.',
    },
    kr_small_firm: {
      title: 'Keringanan PPh untuk pekerja usaha kecil',
      info: 'Hanya jika Anda sudah mengajukannya lewat pemberi kerja. Kategori muda untuk usia 15-34 tahun saat mulai bekerja. Kategori lainnya untuk usia 60 tahun ke atas, penyandang disabilitas, atau yang kembali bekerja setelah jeda karier. Mulai 2027, beberapa daerah memberi kategori lainnya hingga 90%, tidak dihitung di sini.',
      options: {
        none: 'Tidak ada',
        youth: 'Muda (90%)',
        other: 'Lainnya (70%)',
      },
    },
    kr_children: {
      title: 'Anak yang Anda tanggung',
      info: 'Usia maksimal 20 tahun dengan penghasilan rendah. Anak penyandang disabilitas dihitung tanpa batas usia.',
    },
    kr_dependants: {
      title: 'Tanggungan lainnya',
      info: 'Anggota keluarga berpenghasilan rendah yang tidak diklaim orang lain.',
    },
    kr_home: {
      title: 'Tempat tinggal Anda',
      info: 'Sewa, pinjaman untuk uang jaminan sewa, dan tabungan perumahan hanya dihitung jika keluarga Anda tidak memiliki rumah pada 31 Desember.',
      options: {
        rent: 'Sewa bulanan',
        jeonse: 'Jeonse, dengan pinjaman',
        free: 'Tanpa rumah sendiri, sewa, atau pinjaman',
        own: 'Rumah sendiri dengan KPR',
        paid: 'Rumah sendiri tanpa KPR',
      },
    },
    kr_mortgage_kind: {
      title: 'KPR Anda',
      options: {
        both: '15+ tahun, bunga tetap dan mencicil pokok',
        one: '15+ tahun, memenuhi salah satu syarat',
        neither: '15+ tahun, tidak memenuhi keduanya',
        short: '10-15 tahun, bunga tetap atau mencicil pokok',
      },
    },
    th_spouse: {
      title: 'Pasangan Anda',
      info: 'SPT bersama menggabungkan penghasilan Anda berdua dalam satu skala tarif, jadi pajaknya jarang lebih rendah jika Anda berdua berpenghasilan.',
      options: {
        none: 'Tidak berpenghasilan',
        separate: 'Melapor terpisah',
        joint: 'Punya penghasilan, melapor bersama saya',
      },
    },
    th_senior: {
      title: 'Apakah Anda berusia 65 tahun ke atas atau memiliki kartu disabilitas?',
    },
    th_spouse_senior: {
      title: 'Apakah pasangan Anda berusia 65 tahun ke atas, atau memiliki kartu disabilitas?',
    },
    th_trade: {
      title: 'Apa bidang usaha Anda?',
      info: 'Sebagian besar jenis usaha boleh mengurangi penghasilan dengan persentase biaya tetap tanpa kwitansi. Biaya sebenarnya bisa dipakai jika lebih tinggi, tetapi tidak untuk honor lepas: yang dikurangkan adalah setengahnya, maksimal ฿100.000 digabung dengan gaji.',
      options: {
        shop: 'Toko, makanan, atau transportasi',
        freelance: 'Honor lepas atau komisi',
        profession: 'Hukum, teknik, atau akuntansi',
        medicine: 'Kedokteran atau seni rupa',
        other: 'Lainnya',
      },
    },
    th_children: {
      title: 'Anak yang Anda tanggung',
      info: 'Di bawah 20 tahun atau maksimal 25 tahun jika kuliah, dengan penghasilan di bawah 30.000 baht. Untuk menentukan urutan kelahiran, hitung semua anak yang pernah lahir.',
    },
    th_dependants: {
      title: 'Tanggungan lainnya',
      info: 'Orang tua berusia 60 tahun ke atas dengan penghasilan maksimal 30.000 baht. Hanya satu anak yang boleh mengklaim. Mertua dihitung jika pasangan Anda tidak berpenghasilan.',
    },
    jp_age: {
      title: 'Usia Anda pada 31 Desember',
    },
    jp_spouse_pay: {
      title: 'Gaji pasangan Anda setahun',
      info: 'Sebelum pajak. Masukkan 0 jika tidak ada. Pengurangan penghasilan mengecil di atas ¥1,69 juta dan berakhir pada ¥2,07 juta.',
    },
    jp_spouse_70: {
      title: 'Apakah pasangan Anda berusia 70 tahun ke atas?',
    },
    jp_blue: {
      title: 'Bagaimana Anda menyelenggarakan pembukuan?',
      info: 'SPT biru perlu persetujuan kantor pajak paling lambat 15 Maret tahun itu. Untuk sewa kurang dari sekitar sepuluh kamar atau lima rumah, pilih pembukuan sederhana. Mulai 2027, pembukuan sederhana tidak memberi pengurangan apa pun bagi usaha dengan omzet di atas ¥10 juta dua tahun sebelumnya.',
      options: {
        white: 'SPT putih',
        simple: 'Biru, pembukuan sederhana',
        books: 'Biru, pembukuan berpasangan',
        full: 'Biru, pembukuan berpasangan dan e-Tax',
        ebooks: 'Biru, pembukuan elektronik yang disetujui dan e-Tax',
      },
    },
    jp_pension: {
      title: 'Status kepesertaan pensiun Anda',
      info: 'Status ini menentukan berapa besar iuran yang boleh Anda setor ke iDeCo.',
      options: {
        employee: 'Karyawan',
        companyPension: 'Karyawan dengan program pensiun perusahaan',
        civilServant: 'Pegawai negeri',
        selfEmployed: 'Wiraswasta',
        spouse: 'Pasangan yang menjadi tanggungan',
      },
    },
    jp_family: {
      title: 'Tanggungan keluarga menurut usia',
      info: 'Kerabat dengan penghasilan maksimal ¥620.000 (gaji maksimal ¥1,36 juta) per 31 Desember. Tidak termasuk pasangan Anda.',
    },
    jp_student_pay: {
      title: 'Gaji anak usia 19-22 tahun yang melebihi batas itu',
      info: 'Pengurangan penuh berlaku untuk gaji hingga ¥1,59 juta, lalu mengecil sampai ¥1,97 juta. Biarkan 0 jika tidak ada.',
    },
    jp_disability: {
      title: 'Jumlah penyandang disabilitas, termasuk Anda dan keluarga',
    },
    jp_widow: {
      title: 'Apakah Anda perempuan tanpa pasangan setelah suami meninggal atau bercerai?',
      info: 'Jika bercerai, hanya berlaku bila Anda punya tanggungan.',
    },
    jp_working_student: {
      title: 'Apakah Anda pelajar atau mahasiswa yang bekerja?',
    },
    jp_home_loan: {
      title: 'Apakah Anda mendapat kredit pajak KPR?',
      info: 'Untuk pinjaman minimal sepuluh tahun atas rumah yang Anda tempati, yang mulai ditempati dalam sepuluh tahun terakhir, atau 13 tahun untuk sebagian rumah.',
      options: {
        none: 'Tidak',
        since2022: 'Mulai menempati sejak 2022',
        before2022: 'Mulai menempati pada 2021 atau sebelumnya',
      },
    },
    jp_loan_limit: {
      title: 'Batas pinjaman untuk rumah Anda',
      info: 'Lihat sertifikat kredit pajak Anda. Jika mulai menempati rumah pada 2026, batasnya ¥45 juta untuk rumah baru bersertifikat, ¥35 juta untuk ZEH, dan ¥20 juta untuk rumah berstandar energi. Batasnya lebih tinggi untuk keluarga muda.',
    },
    tw_married: {
      title: 'Apakah Anda sudah menikah?',
      info: 'Suami istri melaporkan satu SPT. Penghasilan keduanya digabung dengan cara yang menghasilkan pajak terendah.',
    },
    tw_cost_rate: {
      title: 'Persentase biaya pekerjaan lepas Anda',
      info: 'Tanpa pembukuan, biaya dihitung dengan persentase standar sebesar 20% untuk pemrogram dan sebagian besar agen, 26% untuk agen asuransi, 30% untuk pengacara, 35% untuk akuntan, dan 45% untuk artis pertunjukan. Biaya sebenarnya dihitung jika lebih tinggi. Untuk toko kecil, masukkan laba yang ditetapkan kantor pajak di penghasilan lain.',
    },
    tw_seniors: {
      title: 'Berapa di antara Anda yang berusia 70 tahun ke atas?',
      info: 'Anda dan pasangan. Orang tua dan kakek-nenek dihitung di bawah.',
    },
    tw_rents: {
      title: 'Apakah Anda menyewa tempat tinggal?',
      info: 'Rumah tangga tidak boleh memiliki rumah, kecuali Anda menyewa di tempat lain untuk bekerja, belajar, atau berobat. Sewa tidak dihitung lagi begitu ada penghasilan yang dipajaki 20%, atau dividen yang dipajaki 28%.',
    },
    tw_dependants: {
      title: 'Anggota keluarga lainnya',
      info: 'Orang tua berusia 60 tahun ke atas serta saudara kandung yang masih di bawah umur, masih belajar, atau tidak mampu bekerja.',
    },
    gb_scotland: {
      title: 'Apakah tempat tinggal utama Anda di Skotlandia?',
    },
    gb_marriage: {
      title: 'Marriage Allowance',
      info: 'Pasangan dengan penghasilan lebih rendah, maksimal £12.570, bisa mengalihkan £1.260 dari jatah penghasilan bebas pajaknya kepada suami, istri, atau pasangan sipil yang dikenai tarif dasar.',
      options: {
        none: 'Tidak digunakan',
        get: 'Saya menerimanya',
        give: 'Saya mengalihkannya',
      },
    },
    gb_blind: {
      title: 'Apakah Anda terdaftar sebagai penyandang gangguan penglihatan berat?',
      info: 'Di Skotlandia dan Irlandia Utara, pilih Ya jika Anda tidak bisa melakukan pekerjaan yang membutuhkan penglihatan.',
    },
    gb_pensioner: {
      title: 'Apakah usia Anda sudah melewati usia State Pension pada 6 April {{year}}?',
    },
    gb_child_benefit: {
      title: 'Anak yang mendapat Child Benefit melalui Anda',
    },
    gb_higher_earner: {
      title: 'Apakah penghasilan Anda lebih tinggi dari pasangan?',
      info: 'Jika penghasilannya di atas £60.000, pasangan yang berpenghasilan lebih tinggi harus mengembalikan sebagian Child Benefit. Pilih Ya jika Anda tinggal sendiri.',
    },
    age: {
      title: 'Usia Anda pada akhir {{year}}',
    },
    ie_status: {
      title: 'Bagaimana pajak Anda dihitung?',
      info: 'Pajak suami istri dan pasangan sipil biasanya dihitung bersama atas penghasilan keduanya.',
      options: {
        single: 'Lajang',
        joint: 'Bersama pasangan',
        widowed: 'Janda atau duda',
      },
    },
    ie_landlord: {
      title: 'Apakah Anda mendapat Rental Income Relief?',
      info: 'Untuk properti sewaan yang terdaftar di RTB dan tetap Anda sewakan selama empat tahun.',
    },
    ie_side_income: {
      title:
        'Apakah penghasilan Anda di luar gaji lebih dari €5.000 setelah biaya, atau €30.000 sebelum biaya?',
      info: 'Jika ya, Anda mengisi Form 11. Di bawah itu Revenue memungut pajaknya lewat kredit pajak Anda.',
    },
    ie_spouse_welfare: {
      title: 'Pensiun Negara atau tunjangan sosial lain pasangan Anda yang dikenai pajak',
    },
    ie_spouse_card: {
      title: 'Apakah pasangan Anda berusia 70 tahun ke atas, atau memiliki kartu medis penuh?',
    },
    ie_medical_card: {
      title: 'Apakah Anda memiliki kartu kesehatan dengan cakupan penuh?',
      info: 'Kartu ini menurunkan USC jika penghasilan Anda €60.000 atau kurang.',
    },
    ie_home_carer: {
      title: 'Apakah salah satu dari Anda merawat seseorang di rumah?',
      info: 'Anak, orang berusia 65 tahun ke atas, atau orang yang tidak mampu mengurus diri sendiri. Pasangan tidak termasuk. Penghasilan perawat harus rendah.',
    },
    ie_single_parent: {
      title: 'Apakah Anda membesarkan anak seorang diri?',
      info: 'Anak tinggal bersama Anda lebih dari setengah tahun dan Anda tidak tinggal bersama pasangan.',
    },
    ie_people: {
      title: 'Mana yang berlaku bagi Anda?',
    },
    us_resident: {
      title: 'Apakah Anda warga negara AS, pemegang green card, atau penduduk AS?',
      info: 'Warga negara dan pemegang green card tetap melapor di mana pun mereka tinggal.',
    },
    us_spouse_plan: {
      title: 'Apakah pasangan Anda punya program pensiun di tempat kerja?',
      info: 'Jika Anda melapor terpisah dan tinggal terpisah sepanjang tahun, pilih Tidak.',
    },
    us_under_24: {
      title: 'Apakah usia Anda di bawah 24 tahun?',
      info: 'Di bawah usia 24 tahun, kredit kuliah jarang dibayarkan melebihi pajak Anda.',
    },
    us_status: {
      title: 'Status pelaporan',
      info: 'Kepala keluarga: tidak menikah, dan menanggung lebih dari separuh biaya rumah yang dihuni bersama anak atau kerabat. Pasangan yang meninggal dengan anak boleh memilih Bersama selama dua tahun. Terpisah: jika pasangan Anda merinci pengurangan, Anda tidak mendapat pengurangan standar.',
      options: {
        single: 'Lajang',
        joint: 'Menikah, melapor bersama',
        head: 'Kepala keluarga',
        separate: 'Menikah, melapor terpisah',
      },
    },
    us_age: {
      title: 'Usia Anda pada 31 Desember',
    },
    us_work_plan: {
      title: 'Apakah Anda mengikuti program pensiun di tempat kerja?',
      info: 'Lihat kotak 13 di W-2. Jika penghasilan Anda tinggi, program ini mengurangi jumlah iuran IRA yang bisa diklaim sebagai pengurang penghasilan.',
    },
    us_hsa: {
      title: 'Rekening tabungan kesehatan (HSA)',
      info: 'Dengan asuransi kesehatan yang memiliki batas tanggungan sendiri yang tinggi untuk Anda atau keluarga.',
      options: {
        none: 'Tidak ada',
        self: 'Menanggung saya',
        family: 'Menanggung keluarga saya',
      },
    },
    au_resident: {
      title: 'Apakah Anda wajib pajak dalam negeri Australia?',
      info: 'Biasanya berlaku jika Anda tinggal di sana minimal enam bulan. Jika menggunakan visa liburan sambil bekerja (417 atau 462), pilih Tidak karena tarifnya berbeda.',
    },
    au_age: {
      title: 'Usia Anda pada 30 Juni',
    },
    au_new_rental: {
      title: 'Apakah Anda membeli rumah yang disewakan setelah 12 Mei 2026?',
      info: 'Mulai 2027-28, kerugian hanya mengurangi penghasilan sewa, kecuali jika rumah itu baru dibangun saat dibeli.',
    },
    au_medicare: {
      title: 'Apakah Anda berhak atas Medicare?',
      info: 'Sebagian besar pemegang visa sementara tidak berhak. Mereka bebas iuran Medicare setelah mendapat surat keterangan dari Services Australia.',
    },
    au_study_loan: {
      title: 'Sisa pinjaman pendidikan',
      info: 'HELP, VSL, dan pinjaman pendidikan lain di akun ATO Anda. Biarkan 0 jika tidak ada.',
    },
    au_partner: {
      title: 'Apakah Anda punya pasangan pada 30 Juni?',
      info: 'Menikah atau tinggal bersama. Penghasilan pasangan memengaruhi iuran Medicare dan beberapa pengurang pajak.',
    },
    au_partner_income: {
      title: 'Penghasilan kena pajak pasangan',
    },
    au_family: {
      title: 'Keluarga & asuransi kesehatan',
    },
    au_unused_super: {
      title: 'Sisa batas iuran super dari tahun sebelumnya',
      info: 'Lihat di myGov. Hanya berlaku jika saldo super Anda di bawah $500.000 pada akhir Juni lalu.',
    },
    au_zone: {
      title: 'Apakah Anda tinggal di daerah terpencil?',
      info: 'Tempat tinggal utama Anda selama lebih dari setengah tahun. Lihat zonanya di daftar ATO.',
      options: {
        none: 'Tidak',
        a: 'Zona A',
        b: 'Zona B',
        special: 'Daerah khusus',
      },
    },
    ca_province: {
      title: 'Provinsi pada 31 Desember',
      info: 'Menentukan pajak provinsi Anda. Quebec punya SPT sendiri (TP-1), jadi untuk Quebec ini hanya mencakup SPT federal. Di Alberta, Quebec, dan Nunavut, tunjangan pekerja punya jumlah sendiri, yang tidak dihitung di sini.',
    },
    ca_age: {
      title: 'Usia Anda pada 31 Desember',
    },
    ca_pension: {
      title: 'Apakah Anda menerima pensiun swasta atau pembayaran RRIF?',
      info: 'Masukkan di penghasilan lain. Sebelum usia 65, hanya pensiun seumur hidup dari program pemberi kerja yang dihitung.',
    },
    ca_student: {
      title: 'Apakah Anda belajar penuh waktu selama minimal 13 minggu?',
      info: 'Pelajar atau mahasiswa penuh waktu tanpa anak tidak berhak atas tunjangan pekerja.',
    },
    ca_disabled: {
      title: 'Apakah kredit pajak disabilitas Anda sudah disetujui (T2201)?',
    },
    ca_partner: {
      title: 'Apakah Anda punya suami, istri, atau pasangan common-law?',
    },
    ca_partner_income: {
      title: 'Penghasilan neto pasangan',
      info: 'Baris 23600 di SPT pasangan. Isi 0 jika tidak ada.',
    },
    ca_partner_work: {
      title: 'Penghasilan pasangan Anda dari bekerja',
      info: 'Hanya gaji dan laba. Dihitung untuk tunjangan pekerja.',
    },
    ca_children: {
      title: 'Anak yang tinggal bersama Anda',
    },
    ca_rrsp_limit: {
      title: 'Batas pengurangan penghasilan untuk RRSP',
      info: 'Lihat surat ketetapan pajak terakhir Anda. Jika diisi 0, batas dihitung dari gaji tahun ini.',
    },
    ca_fhsa_room: {
      title: 'Sisa batas setoran FHSA tahun lalu',
      info: 'Sisa ini menambah batas tahun ini. Biarkan 0 jika Anda membuka rekening tahun ini.',
    },
    ca_first_home: {
      title: 'Apakah Anda membeli rumah pertama pada {{year}}?',
      info: 'Anda dan pasangan tidak tinggal di rumah milik sendiri tahun ini maupun empat tahun sebelumnya.',
    },
    de_status: {
      title: 'Bagaimana Anda melapor?',
      info: 'Suami istri dan pasangan terdaftar biasanya membayar lebih sedikit jika melapor bersama (Zusammenveranlagung).',
      options: {
        single: 'Sendiri',
        joint: 'Bersama pasangan',
      },
    },
    de_hebesatz: {
      title: 'Tarif pajak usaha kota Anda (Hebesatz)',
      info: 'Tertera di tagihan pajak usaha Anda, misalnya 400%. Isi 0 untuk profesi bebas, yang tidak membayarnya.',
    },
    de_turned_64: {
      title: 'Pada tahun berapa Anda berusia 64 tahun?',
      options: {
        no: 'Belum, atau tahun ini',
      },
    },
    de_spouse_turned_64: {
      title: 'Pada tahun berapa pasangan Anda berusia 64 tahun?',
      options: {
        no: 'Belum, atau tahun ini',
      },
    },
    de_church: {
      title: 'Apakah Anda membayar pajak gereja?',
      options: {
        none: 'Tidak',
        south: 'Ya, di Bayern atau Baden-Württemberg',
        other: 'Ya, di negara bagian lain',
      },
    },
    de_disability: {
      title: 'Tingkat disabilitas',
      info: 'Lihat tingkat yang tertera di surat penetapan Anda. Kategori perlu bantuan atau tunanetra ditandai dengan H, Bl, atau TBl, atau tingkat perawatan 4 atau 5.',
      options: {
        none: 'Tidak ada',
        helpless: 'Perlu bantuan atau tunanetra',
      },
    },
    de_private_health: {
      title: 'Asuransi kesehatan swasta',
    },
    de_benefits: {
      title: 'Tunjangan cuti orang tua, pengangguran, atau sakit yang Anda terima',
      info: 'Elterngeld, Arbeitslosengeld, Kurzarbeitergeld, atau Krankengeld. Tunjangan ini bebas pajak, tetapi menaikkan tarif pajak atas penghasilan lainnya.',
    },
    de_family: {
      title: 'Keluarga yang Anda tanggung',
    },
    de_single_parent: {
      title: 'Apakah Anda membesarkan mereka tanpa orang dewasa lain di rumah?',
    },
    de_carer: {
      title: 'Apakah Anda merawat kerabat di rumah tanpa dibayar?',
      info: 'Tingkat perawatan (Pflegegrad) orang yang Anda rawat.',
      options: {
        none: 'Tidak',
      },
    },
    fr_status: {
      title: 'Status pernikahan',
      info: 'Pasangan yang belum menikah dan tidak terikat PACS melapor sendiri-sendiri.',
      options: {
        single: 'Lajang atau bercerai',
        couple: 'Menikah atau terikat PACS',
        widowed: 'Janda atau duda',
      },
    },
    fr_trade: {
      title: 'Apa bidang usaha Anda?',
      info: 'Pajak usaha mikro dihitung dari persentase tetap atas penerimaan, berapa pun pengeluarannya.',
      options: {
        goods: 'Penjualan barang',
        services: 'Jasa',
        professions: 'Pekerjaan bebas',
        books: 'Biaya sebenarnya (régime réel)',
      },
    },
    fr_maintenance_received: {
      title: 'Nafkah yang Anda terima',
      info: 'Dari penghasilan lain Anda, bagian yang berupa pension alimentaire. Batas bawah dari sepuluh persen itu hanya berlaku untuk pensiun hari tua.',
    },
    fr_first_hire: {
      title: 'Apakah ini tahun pertama Anda mempekerjakan pembantu rumah tangga sendiri?',
      info: 'Jika ya, €3.000 lagi ikut dihitung.',
    },
    fr_letting: {
      title: 'Bagaimana pajak sewa Anda dihitung?',
      info: 'Persentase tetap dari penghasilan sewa dikenai pajak, berapa pun pengeluaran Anda. Berlaku untuk sewa hingga €15.000 setahun tanpa perabot atau €83.600 dengan perabot.',
      options: {
        bare: 'Tanpa perabot, micro-foncier',
        furnished: 'Dengan perabot, micro-BIC',
        books: 'Tanpa perabot, biaya sebenarnya (régime réel)',
        furnishedBooks: 'Berperabot, biaya sebenarnya (régime réel)',
      },
    },
    fr_home: {
      title: 'Di mana Anda tinggal?',
      options: {
        mainland: 'Prancis daratan atau Korsika',
      },
    },
    fr_family: {
      title: 'Anggota keluarga Anda',
      info: 'Anak di bawah 18 tahun atau pelajar dan mahasiswa hingga usia 25 tahun yang tercantum di SPT Anda.',
    },
    fr_lone_parent: {
      title: 'Apakah Anda hanya tinggal bersama mereka?',
      info: 'Tanpa pasangan pada 1 Januari (kotak T).',
    },
    fr_low_tax: {
      title: 'Apakah Anda menerima pensiun pada 2025 dan pajak Anda tahun itu di bawah €61?',
      info: 'Jika ya, pengurangan sepuluh persen untuk pensiun tetap memakai batas lama yang lebih tinggi untuk 2026.',
    },
    fr_raised_alone: {
      title: 'Pernahkah Anda membesarkan anak seorang diri selama lima tahun?',
      info: 'Dan kini Anda tinggal sendiri (kotak L).',
    },
    fr_plan_ceiling: {
      title: 'Batas iuran program pensiun',
      info: 'Lihat “Plafond épargne retraite” di surat ketetapan pajak terakhir Anda. Jika diisi 0, batas dihitung dari gaji tahun ini.',
    },
    nl_pensioner: {
      title: 'Apakah Anda sudah mencapai usia pensiun negara (AOW)?',
      info: 'Usia 67 pada tahun ini. Pilih Ya mulai tahun setelah ulang tahun Anda; pada tahun itu sendiri Anda juga mendapat kredit lansia, yang tidak dihitung di sini.',
    },
    nl_hours: {
      title: 'Apakah Anda menghabiskan 1.225 jam setahun untuk usaha Anda?',
      info: 'Pemula berarti Anda tidak menjalankan usaha setidaknya satu tahun dalam lima tahun terakhir dan sebelumnya baru mengklaim paling banyak dua kali.',
      options: {
        no: 'Tidak',
        yes: 'Ya',
        starter: 'Ya, sebagai pemula',
      },
    },
    nl_home_value: {
      title: 'Nilai rumah milik sendiri (WOZ)',
      info: 'Lihat surat tahunan dari pemerintah kota Anda. Biarkan 0 jika Anda menyewa.',
    },
    nl_annuity_room: {
      title: 'Batas iuran anuitas (jaarruimte)',
      info: 'Dari kalkulator Belastingdienst. Jika 0, besarnya 30% dari penghasilan Anda di atas jumlah tertentu; dengan pensiun dari tempat kerja, ruang Anda lebih kecil. Tambahkan sisa ruang dari tahun-tahun sebelumnya (reserveringsruimte).',
    },
    nl_born_1945: {
      title: 'Apakah Anda lahir sebelum 1946?',
    },
    nl_partner_pensioner: {
      title: 'Apakah pasangan Anda sudah mencapai usia pensiun negara (AOW)?',
    },
    nl_partner: {
      title: 'Apakah Anda punya pasangan untuk keperluan pajak?',
      info: 'Suami atau istri, atau orang yang tinggal di alamat Anda dan bersama Anda memiliki anak, rumah, surat wasiat, atau program pensiun.',
    },
    nl_partner_income: {
      title: 'Penghasilan tahunan pasangan',
    },
    pl_partner_pay: {
      title: 'Gaji setahun pasangan Anda',
      info: 'Sebelum pajak dan iuran.',
    },
    nl_lower_earner: {
      title: 'Apakah penghasilan kerja Anda lebih rendah dari pasangan?',
      info: 'Maka kredit orang tua bekerja menjadi hak Anda. Jika penghasilan sama, kredit itu untuk yang lebih tua di antara Anda.',
    },
    nl_young_child: {
      title: 'Apakah ada anak di bawah 12 tahun yang tinggal bersama Anda?',
      info: 'Lahir setelah awal tahun kalender 12 tahun lalu dan tinggal di alamat Anda minimal enam bulan.',
    },
    es_region: {
      title: 'Wilayah pada 31 Desember',
      info: 'Separuh pajak menjadi bagian wilayah Anda. Navarra dan País Vasco punya aturan pajak sendiri yang tidak dicakup di sini.',
    },
    es_filing: {
      title: 'Bagaimana Anda melapor?',
      info: 'Pelaporan bersama biasanya menguntungkan jika salah satu dari Anda berpenghasilan rendah atau tidak berpenghasilan.',
      options: {
        single: 'Sendiri',
        joint: 'Bersama pasangan',
        parent: 'Sebagai orang tua tunggal, bersama anak',
      },
    },
    es_letting: {
      title: 'Perjanjian sewa',
      info: 'Sebagian laba dari penyewaan rumah yang dihuni penyewa bebas pajak. Porsinya bisa lebih besar jika harga sewa diturunkan atau penyewanya masih muda di daerah dengan tekanan harga sewa.',
      options: {
        before: 'Ditandatangani sebelum 26 Mei 2023',
        since: 'Ditandatangani sejak tanggal itu',
        none: 'Disewakan untuk keperluan selain tempat tinggal',
      },
    },
    es_family: {
      title: 'Keluarga yang tinggal bersama Anda',
      info: 'Berpenghasilan maksimal €8.000. Anak di bawah 25 tahun atau penyandang disabilitas tanpa batas usia.',
    },
    es_halves: {
      title: 'Apakah orang tua satunya juga mengklaim mereka?',
      info: 'Jika melapor terpisah, masing-masing orang tua mendapat separuh.',
    },
    es_mother: {
      title: 'Apakah Anda ibu yang terdaftar dalam jaminan sosial sejak anak lahir?',
      info: 'Mengikuti jaminan sosial minimal 30 hari atau menerima tunjangan saat anak lahir.',
    },
    es_large_family: {
      title: 'Status resmi keluarga besar',
      options: {
        none: 'Tidak ada',
        general: 'Umum',
        special: 'Khusus',
      },
    },
    it_region: {
      title: 'Wilayah pada 1 Januari',
    },
    it_town_rate: {
      title: 'Tarif pajak tambahan kota Anda',
      info: 'Lihat “Addizionale comunale” di slip gaji atau situs kementerian keuangan. Kebanyakan kota mengenakan tarif 0,8%.',
    },
    it_town_free: {
      title: 'Batas penghasilan bebas pajak kota',
      info: 'Di bawah batas ini, kota tidak memungut pajak. Di atasnya, seluruh penghasilan Anda dihitung. Isi 0 jika tidak ada batas.',
    },
    pension_as_pay: {
      title: 'Apakah Anda menerima pensiun, bukan gaji?',
      info: 'Masukkan pensiun sebagai gaji Anda.',
    },
    it_regime: {
      title: 'Bagaimana pajak usaha Anda dihitung?',
      info: 'Biasa: atas imbalan dikurangi biaya. Skema tarif tetap (regime forfettario) mengenakan 15%, atau 5% selama lima tahun pertama usaha baru.',
      options: {
        ordinary: 'Biasa, sebagai profesi',
        trade: 'Biasa, sebagai toko atau usaha dagang lain',
        flat15: 'Tarif tetap 15%',
        flat5: 'Tarif tetap 5%',
      },
    },
    it_coefficient: {
      title: 'Persentase laba bidang usaha Anda',
      info: 'Porsi penerimaan yang dikenai pajak dalam skema tarif tetap sebesar 78% untuk pekerjaan bebas, 40% untuk perdagangan dan makanan, serta 67% untuk sebagian besar usaha lainnya.',
    },
    it_letting: {
      title: 'Bagaimana pajak sewa Anda dihitung?',
      options: {
        flat: 'Pajak tetap (cedolare secca)',
        agreed: 'Pajak tetap, sewa sesuai kesepakatan resmi',
        ordinary: 'Bersama penghasilan lainnya',
      },
    },
    it_tenant: {
      title: 'Apakah Anda menyewa tempat tinggal utama Anda?',
      info: 'Pindah berlaku bagi karyawan yang pindah lebih dari 100 km ke wilayah lain dalam tiga tahun terakhir. Penyewa muda berusia 20-30 tahun dan masih dalam empat tahun pertama masa sewa.',
      options: {
        none: 'Tidak',
        free: 'Ya, dengan harga sewa bebas',
        agreed: 'Ya, dengan harga sewa sesuai kesepakatan resmi',
        moved: 'Ya, saya pindah karena pekerjaan',
        young: 'Ya, sebagai penyewa muda',
      },
    },
    it_tenant_rent: {
      title: 'Sewa yang Anda bayar dalam setahun',
    },
    it_before_2025: {
      title: 'Mana yang berasal dari sebelum 2025?',
      info: 'Dengan penghasilan di atas €75.000, semuanya tetap di luar batas pengeluaran. Renovasi yang dibayar sebelum 2025 memberi pengembalian separuh biayanya, untuk rumah mana pun.',
      options: {
        mortgage: 'Pinjaman untuk rumah Anda',
        insurance: 'Asuransi jiwa atau kecelakaan Anda',
        renovation: 'Yang Anda bayar untuk renovasi',
      },
    },
    it_spouse: {
      title: 'Apakah penghasilan pasangan Anda €2.840,51 atau kurang?',
    },
    it_family: {
      title: 'Keluarga yang Anda tanggung',
      info: 'Anak berpenghasilan hingga €4.000 sampai usia 24 tahun, atau hingga €2.840,51 di atas usia itu. Anak penyandang disabilitas berusia 30 tahun atau lebih dihitung bersama anak usia 21 sampai 29. Orang tua yang tinggal bersama Anda dan berpenghasilan kecil. Kerabat di luar negeri hanya dihitung untuk warga negara UE atau EEA.',
    },
    it_whole: {
      title: 'Apakah Anda mengklaim seluruh keringanan anak?',
      info: 'Orang tua membagi keringanan sama rata atau orang tua dengan penghasilan lebih tinggi mengklaim seluruhnya.',
    },
    pt_place: {
      title: 'Di mana Anda tinggal?',
      options: {
        mainland: 'Portugal daratan',
      },
    },
    pt_town_rate: {
      title: 'Bagian pajak untuk kota Anda',
      info: 'Kota mendapat bagian hingga 5% dan bisa mengembalikan sebagian kepada Anda. Lihat tarif di Portal das Finanças. Jika tarifnya 5%, tidak ada pengembalian.',
    },
    pt_filing: {
      title: 'Bagaimana Anda melapor?',
      info: 'Pasangan bisa memilih salah satu cara setiap tahun.',
      options: {
        single: 'Lajang',
        joint: 'Bersama pasangan',
        separate: 'Menikah, melapor terpisah',
      },
    },
    pt_age: {
      title: 'Usia Anda pada 1 Januari',
    },
    pt_jovem: {
      title: 'IRS Jovem',
      info: 'Hingga usia 35, dan tidak tercantum di SPT orang tua. Hitung tahun-tahun Anda punya penghasilan kerja sendiri. Tidak berlaku dengan rezim untuk orang yang pindah ke Portugal.',
      options: {
        none: 'Tidak',
        first: 'Tahun pertama',
        second: 'Tahun ke-2 sampai ke-4',
        fifth: 'Tahun ke-5 sampai ke-7',
        eighth: 'Tahun ke-8 sampai ke-10',
      },
    },
    pt_trade: {
      title: 'Apa bidang usaha Anda?',
      options: {
        professions: 'Profesi yang tercantum dalam daftar',
        services: 'Jasa lainnya',
        sales: 'Penjualan, makanan, atau perhotelan',
      },
    },
    pt_started: {
      title: 'Tahun keberapa Anda menjalankan usaha?',
      options: {
        first: 'Pertama',
        second: 'Kedua',
        later: 'Ketiga atau lebih',
      },
    },
    pt_lease: {
      title: 'Apa yang Anda sewakan?',
      options: {
        moderate: 'Rumah, maksimal €2.300 sebulan',
        usual: 'Rumah, harga sewa lainnya',
        five: 'Rumah, masa sewa minimal 5 tahun',
        ten: 'Rumah, masa sewa minimal 10 tahun',
        twenty: 'Rumah, masa sewa minimal 20 tahun',
        other: 'Selain rumah',
      },
    },
    pt_disability: {
      title: 'Disabilitas sesuai surat keterangan',
      options: {
        none: 'Tidak ada atau di bawah 60%',
      },
    },
    pt_spouse_disability: {
      title: 'Disabilitas pasangan sesuai surat keterangan',
      options: {
        none: 'Tidak ada atau di bawah 60%',
      },
    },
    pt_family: {
      title: 'Anggota keluarga Anda',
      info: 'Anak hingga usia 25 tahun dengan penghasilan maksimal sebesar upah minimum. Orang tua yang tinggal bersama Anda dan menerima pensiun minimum.',
    },
    pt_lone_parent: {
      title: 'Apakah Anda orang tua tunggal dalam keluarga ini?',
    },
    id_method: {
      title: 'Bagaimana pengenaan PPh atas usaha Anda?',
      info: 'Norma Penghitungan Penghasilan Neto (NPPN) dan PPh Final 0,5% berlaku untuk peredaran bruto hingga Rp4,8 miliar setahun. Pemberitahuan penggunaan NPPN harus disampaikan kepada DJP paling lambat 31 Maret tahun pajak yang bersangkutan. PPh Final 0,5% dikenakan atas bagian peredaran bruto di atas Rp500 juta untuk usaha kecil seperti toko dan perdagangan, tidak termasuk pekerjaan bebas.',
      options: {
        norma: 'Norma Penghitungan Penghasilan Neto (NPPN)',
        books: 'Pembukuan, penghasilan dikurangi biaya',
        final: 'PPh Final UMKM 0,5%',
      },
    },
    id_norma: {
      title: 'Persentase NPPN untuk pekerjaan Anda',
      info: 'Persentase penghasilan neto yang ditetapkan DJP menurut jenis pekerjaan dan kota. Untuk sebagian besar profesi 50%, untuk desain dan pengajaran sekitar 30%.',
    },
    id_family: {
      title: 'Jumlah tanggungan per 1 Januari',
      info: 'Anak, orang tua, atau mertua yang tidak berpenghasilan, paling banyak tiga orang. Saudara kandung tidak termasuk.',
    },
    ph_job: {
      title: 'Pekerjaan Anda',
      options: {
        private: 'Perusahaan swasta',
        government: 'Pemerintah',
        minimum: 'Menerima upah minimum',
      },
    },
    ph_regime: {
      title: 'Bagaimana pajak usaha Anda dihitung?',
      info: 'Dipilih pada kuartal pertama, untuk satu tahun penuh. Di atas ₱3 juta penjualan, tarif 8% berakhir dan tarif biasa yang berlaku: dalam hal itu, pilih Biaya terperinci. Dengan dua pilihan lainnya, Anda juga membayar pajak persentase 3% tiap kuartal kecuali terdaftar PPN. Rumah yang disewakan hingga ₱15.000 sebulan bebas dari pajak itu.',
      options: {
        eight: '8% dari penjualan',
        standard: 'Pengurangan standar, 40% dari penjualan',
        itemised: 'Biaya terperinci',
      },
    },
    pl_relief: {
      title: 'Apakah sebagian gaji Anda bebas pajak?',
      info: 'Berlaku untuk gaji hingga 85.528 zł jika Anda berusia di bawah 26 tahun, dalam empat tahun pertama setelah kembali tinggal di Polandia, memiliki minimal empat anak, atau bekerja melewati usia pensiun tanpa menerima pensiun.',
      options: {
        none: 'Tidak',
        youth: 'Usia saya di bawah 26 tahun',
        return: 'Saya kembali tinggal di Polandia',
        large: 'Saya punya minimal empat anak',
        senior: 'Saya bekerja melewati usia pensiun',
      },
    },
    pl_commutes: {
      title: 'Apakah Anda tinggal dan bekerja di kota yang berbeda?',
      info: 'Tanpa tunjangan untuk itu dari pemberi kerja.',
    },
    pl_several_jobs: {
      title: 'Apakah Anda punya lebih dari satu pekerjaan pada saat yang sama?',
    },
    pl_regime: {
      title: 'Bagaimana pajak usaha Anda dihitung?',
      options: {
        scale: 'Tarif progresif 12% dan 32%',
        flat: 'Tarif tetap 19%',
        lump: 'Pajak atas omzet (ryczałt)',
      },
    },
    pl_lump_rate: {
      title: 'Tarif ryczałt Anda',
      info: '8,5% untuk sebagian besar jasa, 12% untuk TI, 3% untuk perdagangan, dan hingga 17% untuk pekerjaan bebas.',
    },
    pl_disabled: {
      title: 'Apakah Anda, atau orang yang Anda tanggung, punya surat keterangan disabilitas?',
      info: 'Atau menerima pensiun disabilitas. Anda boleh mengklaim untuk pasangan, orang tua, atau saudara kandung yang berpenghasilan kecil. Disabilitas anak dihitung di bawah.',
    },
    pl_filing: {
      title: 'Bagaimana Anda melapor?',
      info: 'Jika usaha Anda dikenai tarif 19% atau ryczałt, kedua pilihan pelaporan bersama tidak tersedia.',
      options: {
        single: 'Sendiri',
        joint: 'Bersama pasangan',
        parent: 'Sebagai orang tua tunggal',
      },
    },
    pl_married: {
      title: 'Apakah Anda menikah sepanjang tahun?',
      info: 'Dengan satu anak, penghasilan Anda berdua menentukan keringanan anak.',
    },
    pl_children: {
      title: 'Anak yang Anda klaim untuk keringanan',
      info: 'Di bawah 18 tahun atau masih belajar, berusia di bawah 25 tahun, dan berpenghasilan rendah. Orang tua bebas membagi keringanan sesuai kesepakatan.',
    },
    se_town_rate: {
      title: 'Tarif pajak kota',
      info: 'Gabungan tarif kota dan wilayah tempat Anda tinggal pada 1 November tahun lalu. Rata-ratanya 32,38%.',
    },
    se_church_rate: {
      title: 'Iuran gereja',
      info: 'Sekitar 1% untuk anggota Church of Sweden. Biarkan 0 jika Anda bukan anggota.',
    },
    se_senior: {
      title: 'Apakah Anda lahir pada 1959 atau sebelumnya?',
    },
    se_benefits: {
      title: 'Tunjangan sakit, cuti orang tua, atau pengangguran',
      info: 'Jumlah sebelum pajak yang Anda terima dari Försäkringskassan atau a-kassa selama tahun itu.',
    },
    se_work_pension: {
      title: 'Apakah pemberi kerja membayar iuran pensiun untuk Anda?',
      info: 'Tabungan pensiun Anda sendiri hanya dihitung jika tidak ada iuran dari pemberi kerja, atau jika berasal dari laba usaha.',
    },
    se_house_fee: {
      title: 'Iuran properti rumah Anda',
      info: 'Bagian Anda yang sudah terisi di SPT. Biarkan 0 untuk apartemen.',
    },
    se_place: {
      title: 'Di mana Anda tinggal?',
      info: 'Iuran pemakaman lebih rendah di Stockholm. Beberapa kota di wilayah utara dan pedalaman mendapat pengurangan pajak daerah: lihat daftar Skatteverket.',
      options: {
        elsewhere: 'Di tempat lain di Swedia',
        stockholm: 'Kota Stockholm',
        north: 'Kota dengan pengurangan pajak daerah',
      },
    },
    no_resident: {
      title: 'Apakah Anda dikenai pajak sebagai penduduk?',
      info: 'Biasanya berlaku jika Anda tinggal di Norwegia lebih dari setengah tahun. Jika mengikuti skema PAYE 25% untuk pekerja asing, pilih Tidak karena tidak ada yang perlu dilaporkan atau diklaim.',
    },
    no_north: {
      title: 'Apakah Anda tinggal di Finnmark atau Nord-Troms?',
      info: 'Pada 1 Januari di Finnmark, Karlsøy, Kvænangen, Kåfjord, Lyngen, Nordreisa, Skjervøy, atau Storfjord.',
    },
    no_drawn: {
      title: 'Apakah Anda terpilih dalam uji coba pengurangan penghasilan kerja?',
      info: 'Untuk “Arbeidsfradrag for unge”, sebagian orang yang lahir pada 1991-2006 dipilih secara acak. Skatteetaten akan memberi tahu Anda.',
    },
    no_state_pension: {
      title: 'Apakah Anda menerima pensiun hari tua dari negara?',
      info: 'Dari Nav (alderspensjon) atau AFP pegawai negeri.',
    },
    no_family: {
      title: 'Anak yang tinggal bersama Anda',
    },
    no_halves: {
      title: 'Apakah Anda berbagi pengurangan penghasilan untuk biaya penitipan anak?',
      info: 'Orang tua yang tinggal bersama punya satu batas yang dibagi rata, kecuali ada kesepakatan lain.',
    },
    dk_town_rate: {
      title: 'Tarif pajak kota',
      info: 'Lihat forskudsopgørelse Anda. Rata-ratanya 25,05% pada 2026.',
    },
    dk_church_rate: {
      title: 'Tarif pajak gereja',
      info: 'Sekitar 0,87% untuk anggota gereja nasional. Biarkan 0 jika Anda bukan anggota.',
    },
    dk_letting: {
      title: 'Apa yang Anda sewakan?',
      info: 'Untuk sewa di bawah empat bulan, jumlah tertentu bebas pajak dan 60% sisanya dikenai pajak. Properti yang tidak Anda tempati dipajaki seperti usaha; bunga pinjamannya masuk ke Bunga pinjaman.',
      options: {
        platform: 'Rumah saya, lewat platform',
        private: 'Rumah saya, saya sewakan sendiri',
        other: 'Properti yang tidak saya tempati',
      },
    },
    dk_work_pension: {
      title: 'Iuran pensiun lewat tempat kerja',
      info: 'Total iuran Anda dan pemberi kerja selama setahun di slip gaji. Iuran ini menambah pengurangan penghasilan kerja.',
    },
    dk_near_pension: {
      title: 'Apakah Anda akan mencapai usia pensiun dalam 15 tahun?',
    },
    dk_born: {
      title: 'Tahun lahir',
      info: 'Tahun lahir menentukan tambahan pengurangan penghasilan bagi yang mendekati usia pensiun.',
      options: {
        other: 'Tahun lain',
      },
    },
    dk_pensioner: {
      title: 'Apakah Anda pensiunan?',
      info: 'Dengan folkepension, førtidspension, seniorpension, atau tidlig pension. Pensiun dari tempat kerja atau pensiun swasta saja tidak dihitung.',
    },
    dk_family: {
      title: 'Anak',
    },
    dk_single_parent: {
      title: 'Apakah Anda menerima tunjangan anak tambahan untuk orang tua tunggal?',
      info: '“Ekstra børnetilskud” sepanjang tahun.',
    },
    tr_declared: {
      title: 'Apakah gaji Anda harus dilaporkan di SPT?',
      info: 'Jika ada beberapa pemberi kerja, jumlah gaji kena pajak dari semua pemberi kerja kecuali satu harus melebihi 400.000 TL pada 2026 (sekitar 511.000 TL pada 2027). Atau total gaji melebihi 5.300.000 TL (sekitar 6.774.000 TL).',
    },
    tr_abroad: {
      title: 'Apakah Anda punya penghasilan dari luar negeri atau dividen besar?',
      info: 'Jika ya, Anda melaporkannya dalam SPT pada bulan Maret.',
    },
    tr_trade: {
      title: 'Apa jenis usaha Anda?',
      info: 'Jangan masukkan laba dengan metode sederhana (basit usul), serta penghasilan konten atau aplikasi lewat rekening bank yang memotong 15%: keduanya tidak dipajaki lagi.',
      options: {
        trader: 'Usaha komersial',
        freelance: 'Profesi bebas',
      },
    },
    tr_disability: {
      title: 'Tingkat disabilitas',
      info: 'Untuk Anda atau tanggungan Anda, sesuai laporan yang disahkan. Penurunan kemampuan kerja sebesar 80%, 60%, atau 40%.',
      options: {
        none: 'Tidak ada',
        first: 'Tingkat pertama',
        second: 'Tingkat kedua',
        third: 'Tingkat ketiga',
      },
    },
    tr_young: {
      title:
        'Apakah ini usaha pertama Anda, dimulai sebelum usia 29 dan dalam tiga tahun terakhir?',
      info: 'Jika ya, sebagian tertentu dari labanya bebas pajak setiap tahun.',
    },
    tr_letting: {
      title: 'Biaya apa yang Anda kurangkan dari penghasilan sewa?',
      info: 'Memilih tarif tetap lima belas persen mengikat Anda selama dua tahun. Bunga pinjaman untuk rumah yang Anda sewakan tidak dihitung sebagai biaya.',
      options: {
        flat: 'Tarif tetap 15%',
        actual: 'Biaya sebenarnya',
      },
    },
    tr_punctual: {
      title: 'Apakah Anda melapor dan membayar tepat waktu selama tiga tahun?',
      info: 'Jika ya, pajak usaha Anda berkurang lima persen.',
    },
    ua_trade: {
      title: 'Bagaimana pajak usaha Anda dihitung?',
      info: 'Iuran sosial (ЄСВ) dibayar terpisah dan tidak dihitung di sini. Untuk kelompok 1 dan 2, yang dipakai adalah jumlah tertinggi yang boleh dipungut dewan setempat.',
      options: {
        group3: 'Pajak tunggal, kelompok 3 (5% dan pungutan 1%)',
        group3vat: 'Pajak tunggal, kelompok 3 dengan PPN (3% dan pungutan 1%)',
        group2: 'Pajak tunggal, kelompok 2 (jumlah tetap)',
        group1: 'Pajak tunggal, kelompok 1 (jumlah tetap)',
        general: 'Sistem umum',
        professional: 'Profesi bebas',
      },
    },
    ua_abroad: {
      title: 'Apakah Anda punya penghasilan dari luar negeri?',
      info: 'Jika ya, Anda harus melapor paling lambat 30 April.',
    },
    ua_work: {
      title: 'Siapa yang membayar gaji Anda?',
      info: 'Tunjangan dinas (грошове забезпечення) tidak memberi rabat pajak.',
      options: {
        job: 'Pemberi kerja',
        military: 'Dinas militer',
        police: 'Polisi atau dinas penyelamatan',
      },
    },
    ua_displaced: {
      title: 'Apakah Anda mengungsi, ikut bertempur, atau mengalami disabilitas akibat perang?',
      info: 'Maka sewa dihitung, jika Anda, pasangan, orang tua, maupun anak tidak memiliki rumah di luar wilayah pendudukan atau menerima tunjangan perumahan.',
    },
    ua_family: {
      title: 'Asuransi jiwa keluarga Anda',
    },
    br_senior: {
      title: 'Apakah Anda berusia 65 tahun ke atas dan menerima pensiun?',
      info: 'Sebagian pensiun bebas pajak mulai bulan Anda berusia 65 tahun.',
    },
    br_joint: {
      title: 'Apakah Anda melaporkan satu SPT bersama pasangan?',
      info: 'Kedua penghasilan dikenai satu tabel tarif, jadi pajak biasanya lebih rendah jika melapor terpisah.',
    },
    br_family: {
      title: 'Tanggungan Anda',
      info: 'Anak hingga usia 21 tahun atau 24 tahun jika masih belajar, serta orang tua berpenghasilan rendah. Tiap orang hanya boleh masuk satu SPT.',
    },
    mx_letting: {
      title: 'Biaya apa yang Anda kurangkan dari penghasilan sewa?',
      options: {
        blind: 'Tarif tetap 35%, tanpa kwitansi',
        actual: 'Biaya sebenarnya, dengan faktur',
      },
    },
    mx_pupils: {
      title: 'Siswa sekolah swasta',
      info: 'Anda, pasangan, orang tua, anak, atau cucu dengan penghasilan di bawah satu UMA tahunan (42.794,64 peso pada 2026).',
    },
    mx_family: {
      title: 'Keluarga yang biayanya Anda tanggung',
    },
    in_regime: {
      title: 'Skema pajak',
      info: 'Rezim baru adalah yang standar dan hampir tidak memperbolehkan klaim. Rezim lama dipilih dalam SPT yang diajukan tepat waktu. Jika punya usaha, pilihan itu tetap berlaku dan hanya bisa ditinggalkan sekali.',
      options: {
        best: 'Yang pajaknya lebih rendah',
        new: 'Skema baru',
        old: 'Skema lama',
      },
    },
    in_age: {
      title: 'Usia Anda pada 31 Maret',
    },
    in_trade: {
      title: 'Bagaimana pajak usaha Anda dihitung?',
      info: 'Usaha kecil boleh mengambil bagian tetap dari penerimaannya sebagai laba, tanpa pembukuan: profesi hingga ₹50 lakh, lainnya hingga ₹2 crore, atau ₹75 lakh dan ₹3 crore dengan tunai paling banyak 5%. Yang termasuk profesi adalah hukum, kedokteran, teknik, arsitektur, akuntansi, konsultasi teknis, desain interior, TI, sekretaris perusahaan, dan film. Usaha komisi dan keagenan memerlukan pembukuan.',
      options: {
        profession: 'Pekerjaan bebas, 50% dari penerimaan',
        online: 'Perdagangan dengan pembayaran lewat bank, 6%',
        cash: 'Perdagangan tunai, 8%',
        books: 'Pembukuan, penerimaan dikurangi biaya',
      },
    },
    in_disability: {
      title: 'Apakah Anda punya surat keterangan disabilitas?',
      options: {
        none: 'Tidak',
        some: '40% atau lebih',
        severe: '80% atau lebih',
      },
    },
    in_dependant: {
      title: 'Apakah Anda menanggung penyandang disabilitas?',
      options: {
        none: 'Tidak',
        some: '40% atau lebih',
        severe: '80% atau lebih',
      },
    },
    in_senior_spouse: {
      title: 'Apakah pasangan Anda berusia 60 tahun ke atas?',
    },
    in_senior_parents: {
      title: 'Apakah salah satu orang tua Anda berusia 60 tahun ke atas?',
    },
    in_basic: {
      title: 'Gaji pokok dan tunjangan biaya hidup',
      info: 'Jumlah setahun di slip gaji. Jika diisi 0, yang dipakai adalah separuh gaji Anda.',
    },
    in_hra: {
      title: 'Tunjangan sewa rumah (HRA)',
      info: 'Jumlah dalam gaji Anda selama setahun. Biarkan 0 jika tidak ada. Sewa akan dihitung berdasarkan aturan lain.',
    },
    in_metro: {
      title: 'Apakah Anda menyewa di salah satu dari delapan kota besar?',
      info: 'Mumbai, Delhi, Kolkata, Chennai, Hyderabad, Pune, Ahmedabad, atau Bengaluru.',
    },
    in_government: {
      title: 'Apakah Anda bekerja untuk pemerintah?',
    },
    cn_trade: {
      title: 'Apa jenis penghasilan usaha Anda?',
      info: 'Pajak imbalan jasa (劳务报酬) dihitung bersama gaji. Usaha perseorangan (个体工商户) punya SPT sendiri dan untuk saat ini hanya membayar separuh pajak; sekutu dalam persekutuan atau pemilik perusahaan milik tunggal membayar dua kali jumlah yang ditampilkan.',
      options: {
        fees: 'Imbalan jasa',
        trader: 'Usaha perseorangan (个体工商户)',
      },
    },
    cn_rent: {
      title: 'Apakah Anda menyewa rumah di kota tempat Anda bekerja?',
      info: 'Anda dan pasangan sama-sama tidak punya rumah di sana dan tidak mengklaim KPR tahun ini. Jumlahnya tergantung kota.',
      options: {
        none: 'Tidak',
        big: 'Kota setingkat provinsi, ibu kota provinsi, atau kota sejenis Shenzhen',
        middle: 'Kota lain dengan lebih dari satu juta penduduk terdaftar',
        small: 'Kota yang lebih kecil',
      },
    },
    cn_loan: {
      title: 'Apakah Anda mencicil KPR rumah pertama?',
      info: 'Maksimal 240 bulan untuk satu rumah seumur hidup. Masing-masing mendapat separuh jika Anda berdua membeli rumah sebelum menikah.',
      options: {
        none: 'Tidak',
        full: 'Ya, saya klaim seluruhnya',
        half: 'Ya, kami masing-masing mengklaim separuh',
      },
    },
    cn_study: {
      title: 'Apakah Anda sedang menempuh pendidikan?',
      info: 'Program gelar dihitung maksimal 48 bulan dan sertifikat dihitung pada tahun penerbitannya.',
      options: {
        none: 'Tidak',
        degree: 'Program gelar',
        certificate: 'Sertifikat profesi',
        both: 'Keduanya',
      },
    },
    cn_let: {
      title: 'Apa yang Anda sewakan?',
      options: {
        home: 'Rumah',
        shop: 'Toko, kantor, atau tempat parkir',
      },
    },
    cn_months: {
      title: 'Bulan yang tidak dihitung pada {{year}}',
      info: 'Setiap jumlah dihitung per bulan: sewa sejak awal masa sewa, pinjaman sejak cicilan pertama, anak sejak lahir, orang tua sejak bulan mencapai usia 60 tahun. Biarkan 0 untuk setahun penuh.',
    },
    cn_children: {
      title: 'Anak, sejak lahir hingga selesai belajar penuh waktu',
      info: 'Termasuk program doktor. Satu orang tua mengklaim seluruhnya atau masing-masing separuh.',
    },
    cn_elders: {
      title: 'Apakah salah satu orang tua Anda berusia 60 tahun ke atas?',
    },
    cn_siblings_question: {
      title: 'Siapa lagi yang menanggung mereka?',
      info: 'Di sini keringanan dibagi rata. Anda bisa menyepakati pembagian lain, maksimal ¥1.500 sebulan per orang.',
    },
    nz_supported: {
      title:
        'Apakah Anda menerima tunjangan atau NZ Super, atau salah satu dari Anda menerima Working for Families?',
      info: 'Pensiun veteran dianggap sama dengan NZ Super. Dalam hal ini, kredit pajak pekerja mandiri tidak berlaku. Working for Families sendiri tidak dihitung di sini.',
    },
    nz_childcare: {
      title: 'Apakah Anda membayar penitipan anak usia 5 tahun ke bawah?',
      info: 'Di pusat pendidikan anak usia dini berizin atau kōhanga reo.',
    },
    nz_partner_income: {
      title: 'Penghasilan tahunan pasangan',
      info: 'FamilyBoost memperhitungkan penghasilan keluarga. Isi 0 jika tidak ada.',
    },
    jp_single_parent: {
      title: 'Apakah Anda menanggung anak seorang diri?',
      info: 'Anak dari segala usia dengan penghasilan maksimal ¥620.000 dan Anda tidak hidup bersama pasangan.',
    },
    au_pension: {
      title: 'Apakah Anda menerima Age Pension?',
      info: 'Anda tetap memenuhi syarat jika hanya penghasilan atau aset yang membuat Anda tidak menerimanya. Ini menentukan pengurang pajak lansia dan rebat asuransi kesehatan.',
      options: {
        paid: 'Ya, saya menerimanya',
        qualify: 'Tidak, tetapi saya memenuhi syarat',
        no: 'Tidak dan saya tidak memenuhi syarat',
      },
    },
    au_partner_senior: {
      title: 'Apakah pasangan Anda juga memenuhi syarat untuk Age Pension?',
      info: 'Sisa pengurang pajak lansia yang tidak dipakai pasangan akan dialihkan kepada Anda.',
    },
    es_loyal_giver: {
      title:
        'Apakah dalam dua tahun terakhir Anda memberi kepada lembaga yang sama dengan jumlah yang sama besar setiap tahun?',
      info: 'Jika ya, 45% dari sumbangan di atas €250 mengurangi pajak Anda, bukan 40%.',
    },
    es_disability: {
      title: 'Apakah Anda punya surat keterangan disabilitas?',
      options: {
        none: 'Tidak',
        some: '33% sampai 64%',
        help: '33% sampai 64% dan saya perlu bantuan',
        severe: '65% atau lebih',
      },
    },
    es_spouse_age: {
      title: 'Usia pasangan pada 31 Desember',
    },
    es_spouse_disability: {
      title: 'Apakah pasangan Anda punya surat keterangan disabilitas?',
      options: {
        none: 'Tidak',
        some: '33% sampai 64%',
        help: '33% sampai 64% dan perlu bantuan',
        severe: '65% atau lebih',
      },
    },
    es_disabled_family: {
      title: 'Apakah ada di antara mereka yang menyandang disabilitas?',
    },
    no_drawing: {
      title: 'Berapa persen yang Anda ambil?',
      info: 'Lihat uttaksgrad Anda di Nav.',
    },
    us_spouse_age: {
      title: 'Usia pasangan pada 31 Desember',
    },
    id_marital: {
      title: 'Status perkawinan per 1 Januari',
      info: 'Penghasilan istri dari satu pemberi kerja dikenai PPh yang bersifat final. Penghasilan istri digabung jika istri menjalankan usaha atau bekerja pada lebih dari satu pemberi kerja. Jika suami dan istri masing-masing melaporkan SPT, karena pisah harta (PH) atau karena istri memilih menjalankan kewajiban pajaknya sendiri (MT), PPh dihitung atas gabungan penghasilan neto keduanya, lalu dibagi menurut perbandingan penghasilan neto masing-masing.',
      options: {
        single: 'Tidak kawin',
        apart: 'Kawin, penghasilan pasangan tidak digabung',
        wife: 'Wanita kawin, hanya atas penghasilan sendiri dari pekerjaan',
        added: 'Kawin, penghasilan suami istri digabung dalam satu SPT',
        split: 'Kawin, suami dan istri masing-masing melaporkan SPT',
      },
    },
    id_spouse_net: {
      title: 'Penghasilan neto pasangan Anda setahun',
      info: 'Setelah dikurangi biaya jabatan dan iuran pensiun, seperti di SPT pasangan.',
    },
    id_spouse_pay: {
      title: 'Apakah penghasilan pasangan berasal dari pekerjaan?',
      info: 'Pilih Tidak untuk usaha, lalu masukkan laba usaha.',
    },
    id_borne: {
      title: 'Apakah PPh atas gaji Anda ditanggung pemerintah?',
      info: 'PPh Pasal 21 Ditanggung Pemerintah (DTP) tahun 2026 berlaku untuk sektor tekstil, pakaian jadi, alas kaki, kulit, furnitur, dan pariwisata dengan gaji maksimal Rp10 juta sebulan.',
    },
    se_born_1959: {
      title: 'Apakah Anda lahir pada 1959?',
      info: 'Jika ya, usaha Anda membayar iuran penuh pada 2026. Pilih Tidak jika Anda menerima pensiun negara secara penuh sepanjang tahun.',
    },
    tr_high_income: {
      title: 'Apakah total penghasilan Anda melebihi batas pembebasan pajak sewa?',
      info: '1.500.000 TL sebelum pajak pada 2026, sekitar 1.917.000 TL pada 2027. Gaji, bunga, dan pensiun juga dihitung.',
    },
    vn_trade: {
      title: 'Apa bidang usaha Anda?',
      options: {
        services: 'Jasa',
        goods: 'Penjualan barang',
        production: 'Produksi atau transportasi',
        digital: 'Konten digital, penyewaan barang, komisi agen',
        other: 'Lainnya',
      },
    },
    ca_oas: {
      title: 'Old Age Security yang Anda terima',
      info: 'Kotak 18 di T4A(OAS) Anda. Masukkan juga di penghasilan lain. Penghasilan bersih di atas $95.323 pada 2026, atau $97.801 pada 2027, mengharuskan Anda mengembalikan sebagian.',
    },
    ie_spouse_65: {
      title: 'Apakah pasangan Anda berusia 65 tahun ke atas?',
    },
    ie_bereaved: {
      title: 'Kapan pasangan Anda meninggal?',
      info: 'Orang tua mendapat tambahan kredit pajak selama lima tahun setelahnya.',
      options: {
        longer: 'Lebih dari lima tahun lalu',
        same: 'Pada {{year}}',
        one: 'Setahun sebelumnya',
        two: 'Dua tahun sebelumnya',
        three: 'Tiga tahun sebelumnya',
        four: 'Empat tahun sebelumnya',
        five: 'Lima tahun sebelumnya',
      },
    },
    it_bonus_paid: {
      title: 'Apakah pemberi kerja sudah menambahkan bonus untuk pekerja bergaji rendah?',
      info: 'Lihat “Trattamento integrativo” dan “somma aggiuntiva” di slip gaji Anda. Pekerja rumah tangga yang pemberi kerjanya tidak memotong pajak menerimanya lewat SPT.',
    },
    ie_welfare: {
      title: 'Pensiun negara atau tunjangan sosial kena pajak lainnya',
      info: 'Untuk setahun. Dikenai pajak, tetapi bebas USC dan PRSI.',
    },
    ie_part_time: {
      title: 'Apakah semua kursus itu paruh waktu?',
    },
  },
  options: {
    single: 'Lajang',
    married: 'Menikah',
    divorced: 'Bercerai',
    widowed: 'Janda atau duda',
    salary: 'Gaji',
    business: 'Usaha atau pekerjaan lepas',
    rental: 'Sewa',
    investment: 'Dividen & bunga',
  },
  counts: {
    child_under: 'Di bawah {{age}}',
    child_between: '{{from}} sampai {{to}}',
    child_disabled: 'Penyandang disabilitas',
    hk_children_older: 'Anak yang lebih besar',
    hk_children_young: 'Lahir tahun pajak ini atau sebelumnya',
    hk_parents60_home: 'Orang tua usia 60+, tinggal bersama Anda',
    hk_parents60: 'Orang tua usia 60+, tinggal terpisah',
    hk_parents55_home: 'Orang tua usia 55-59 tahun, tinggal bersama Anda',
    hk_parents55: 'Orang tua usia 55-59 tahun, tinggal terpisah',
    hk_siblings: 'Saudara kandung yang belum menikah',
    hk_care_homes: 'Orang tua di panti yang Anda biayai',
    hk_disabled_dependants: 'Di antaranya, penyandang disabilitas',
    hk_insured: 'Jumlah tertanggung',
    dependants: 'Tanggungan',
    kr_children_older: 'Lahir pada 2016 atau sebelumnya',
    kr_children_younger: 'Lahir sejak 2017',
    kr_newborns: 'Lahir atau diadopsi tahun pajak ini',
    kr_parents: 'Orang tua atau saudara kandung usia 60 tahun ke atas',
    kr_seniors: 'Yang berusia 70 tahun ke atas, termasuk Anda',
    kr_disabled: 'Yang menyandang disabilitas atau sakit berat, termasuk Anda',
    kr_university: 'Keluarga yang kuliah, berapa pun penghasilannya',
    th_children_first: 'Anak',
    th_children_later: 'Anak kedua dan seterusnya, lahir sejak 2018',
    th_parents: 'Orang tua',
    th_disabled_people: 'Penyandang disabilitas yang Anda rawat',
    jp_elders: 'Usia 70 tahun ke atas',
    jp_elders_home: 'Orang tua usia 70+ yang tinggal bersama Anda',
    jp_disabled: 'Penyandang disabilitas',
    jp_severe: 'Penyandang disabilitas berat',
    jp_severe_home: 'Kerabat dengan disabilitas berat yang tinggal bersama Anda',
    tw_preschool: 'Anak Anda usia 6 tahun ke bawah',
    tw_minors: 'Anak Anda usia 7-17 tahun',
    tw_students: 'Anak yang kuliah',
    tw_others: 'Orang tua dan tanggungan lainnya',
    tw_over70: 'Dari orang tua dan kakek-nenek, yang berusia 70 tahun ke atas',
    tw_disabled: 'Yang memiliki kartu disabilitas, termasuk Anda',
    tw_in_care: 'Yang perlu perawatan jangka panjang, termasuk Anda',
    gb_children: 'Anak',
    ie_courses: 'Program pendidikan tinggi yang Anda biayai',
    ie_incapacitated: 'Anak yang secara permanen tidak mampu mengurus diri sendiri',
    ie_relatives: 'Kerabat yang Anda nafkahi',
    ie_insured_children: 'Anak dalam polis kesehatan yang dibayar pemberi kerja',
    ie_blind: 'Anda atau pasangan yang tunanetra',
    us_in_care: 'Anak di bawah 13 tahun atau penyandang disabilitas di tempat penitipan',
    us_dependents: 'Tanggungan lainnya',
    us_students: 'Mahasiswa dalam empat tahun pertama kuliah',
    us_blind: 'Anda atau pasangan yang tunanetra',
    au_children: 'Anak yang menjadi tanggungan',
    au_uncovered: 'Jumlah bulan tanpa asuransi rawat inap swasta',
    ca_disabled_children: 'Di antaranya, penerima kredit pajak disabilitas',
    de_children: 'Anak yang tunjangannya Anda terima',
    de_under_14: 'Di antaranya, yang berusia di bawah 14 tahun',
    de_students: 'Anak dewasa yang mengikuti pelatihan dan tinggal terpisah',
    de_relatives: 'Kerabat kurang mampu yang Anda bantu secara finansial',
    fr_children: 'Anak yang tinggal bersama Anda',
    fr_shared: 'Anak dengan hak asuh bersama',
    fr_under_6: 'Di antaranya, yang berusia di bawah 6 tahun pada 1 Januari',
    fr_disabled: 'Pemegang kartu disabilitas di rumah, termasuk Anda',
    fr_elders: 'Anda atau pasangan yang berusia di atas 65 tahun atau menyandang disabilitas',
    fr_adults: 'Anak dewasa yang Anda tanggung di luar SPT Anda',
    es_children: 'Anak',
    es_under_3: 'Di antaranya, yang berusia di bawah 3 tahun',
    es_parents_65: 'Orang tua usia 65-74 tahun',
    es_parents_75: 'Orang tua usia 75 tahun ke atas',
    es_disabled_children: 'Anak, 33% sampai 64%',
    es_severe_children: 'Anak, 65% atau lebih',
    es_disabled_parents: 'Orang tua, 33% sampai 64%',
    es_severe_parents: 'Orang tua, 65% atau lebih',
    it_parents: 'Orang tua atau kakek-nenek yang tinggal bersama Anda',
    pt_shared: 'Anak-anak mereka yang tinggal separuh waktu dengan orang tua lainnya',
    pt_parents: 'Orang tua atau kakek-nenek yang tinggal bersama Anda',
    pt_disabled_family: 'Di antaranya, yang memiliki tingkat disabilitas minimal 60%',
    pl_children: 'Anak',
    no_special: 'Usia 12 tahun ke atas, perlu perawatan khusus',
    dk_supported: 'Anak yang tinggal terpisah dan Anda nafkahi',
    ua_insured: 'Pasangan, orang tua, atau anak yang asuransi jiwa atau pensiunnya Anda bayar',
    br_pupils:
      'Anda dan tanggungan yang biaya sekolahnya Anda bayar, termasuk atas perintah pengadilan',
    mx_kindergarten: 'Preescolar',
    mx_primary: 'Primaria',
    mx_secondary: 'Secundaria',
    mx_technical: 'Profesional técnico',
    mx_high: 'Bachillerato',
    mx_relatives: 'Pasangan, orang tua, kakek nenek, anak, atau cucu yang berpenghasilan kecil',
    cn_whole: 'Saya klaim seluruhnya',
    cn_shared: 'Dibagi sama rata',
    cn_siblings: 'Saudara kandung',
    cn_months_home: 'Tanpa sewa atau pinjaman',
    cn_months_study: 'Tanpa program gelar',
    cn_months_child: 'Sebelum anak lahir',
    cn_months_elder: 'Sebelum orang tua berusia 60 tahun',
    ca_infirm:
      'Kerabat dewasa berpenghasilan rendah yang bergantung pada Anda karena sakit atau disabilitas',
  },
  groups: {
    kr_retirement: {
      title: 'Tabungan pensiun & IRP',
      allowed: 'Setoran Anda sendiri ke rekening tabungan pensiun atau IRP',
      not_allowed: 'Bagian pemberi kerja\nRekening pasangan Anda',
    },
    th_retirement: {
      title: 'Tabungan pensiun',
      allowed:
        'Dana hari tua, GPF, RMF, dan National Savings Fund\nAsuransi anuitas memakai sisa batasnya',
      not_allowed: 'Iuran pemberi kerja\nThai ESG yang punya batas sendiri',
    },
    th_life: {
      title: 'Asuransi jiwa & kesehatan',
      allowed: 'Asuransi jiwa Anda dan asuransi kesehatan dalam satu batas',
      not_allowed: 'Polis untuk anak\nTagihan medis',
    },
    mx_general: {
      title: 'Batas umum',
      allowed:
        'Batas gabungan untuk biaya medis, kacamata, asuransi kesehatan, bunga KPR, bus sekolah, pemakaman, dan donasi',
      not_allowed:
        'Biaya pendidikan, tabungan pensiun, dan biaya terkait disabilitas yang punya batas masing-masing',
    },
    tr_schooling: {
      title: 'Pendidikan & kesehatan',
      allowed: 'Batas gabungannya sepersepuluh dari penghasilan di SPT Anda',
      not_allowed: 'Premi asuransi yang punya batas sendiri',
    },
  },
  lines: {
    hk_basic: {
      title: 'Keringanan dasar',
      allowed: 'Semua orang yang dikenai pajak atas gaji di Hong Kong',
    },
    hk_married: {
      title: 'Keringanan pasangan menikah',
      allowed: 'Pasangan yang tidak menerima gaji\nPasangan yang pajaknya dihitung bersama',
    },
    hk_child: {
      title: 'Keringanan anak',
      allowed:
        'Anak belum menikah di bawah 18 tahun\nHingga usia 24 tahun jika belajar penuh waktu\nDua kali lipat dalam dua tahun pajak pertama',
    },
    hk_single_parent: {
      title: 'Keringanan orang tua tunggal',
      allowed: 'Anda pengasuh tunggal atau utama anak yang Anda klaim',
    },
    hk_parent: {
      title: 'Orang tua dan kakek-nenek',
      allowed:
        'Tinggal di Hong Kong, usia 55 tahun ke atas\nDua kali lipat jika tinggal bersama Anda',
    },
    hk_sibling: {
      title: 'Saudara kandung',
      allowed: 'Belum menikah dan terutama Anda asuh, dengan batas usia yang sama seperti anak',
    },
    hk_disabled: {
      title: 'Keringanan disabilitas pribadi',
      allowed: 'Siapa saja yang berhak atas Disability Allowance',
    },
    hk_disabled_dependant: {
      title: 'Tanggungan dengan disabilitas',
      allowed: 'Keluarga yang Anda klaim dan berhak atas Disability Allowance',
    },
    hk_education: {
      title: 'Pendidikan sendiri',
      allowed:
        'Biaya kursus terkait pekerjaan di lembaga yang diakui\nBiaya ujian kualifikasi kerja',
      not_allowed:
        'Kelas hobi dan guru privat\nBiaya yang diganti pemberi kerja atau lembaga pendanaan',
    },
    hk_rent: {
      title: 'Sewa',
      allowed:
        'Sewa tempat tinggal utama dengan perjanjian bermeterai\nBiaya pengelolaan yang termasuk dalam sewa',
      not_allowed: 'Perumahan publik\nPemilik rumah adalah keluarga atau perusahaan Anda sendiri',
    },
    hk_home_loan: {
      title: 'Bunga KPR',
      allowed:
        'Bagian bunga yang Anda tanggung atas rumah yang Anda tempati\nUntuk total 20 tahun pajak',
      not_allowed: 'Cicilan pokok pinjaman\nBunga sebelum Anda menempati rumah',
    },
    hk_mpf: {
      title: 'Iuran MPF',
      allowed: 'Iuran wajib Anda sebesar 5%\nIuran ORSO hingga jumlah yang sama',
      not_allowed: 'Iuran 5% dari pemberi kerja\nIuran sukarela biasa',
    },
    hk_vhis: {
      title: 'Asuransi kesehatan sukarela (VHIS)',
      allowed:
        'Premi program VHIS bersertifikat\nProgram untuk pasangan, anak, orang tua, atau saudara kandung',
      not_allowed:
        'Asuransi kesehatan di luar program VHIS bersertifikat\nBagian asuransi jiwa dalam polis',
    },
    hk_annuity: {
      title: 'Anuitas & iuran sukarela MPF',
      allowed: 'Setoran ke rekening TVC sendiri\nPremi anuitas tangguhan bersertifikat',
      not_allowed: 'Iuran sukarela MPF biasa\nAnuitas tanpa sertifikasi',
    },
    hk_care_home: {
      title: 'Panti lansia untuk orang tua',
      allowed: 'Kamar, makan, dan perawatan di panti lansia berizin di Hong Kong',
      not_allowed: 'Tagihan medis lewat panti\nOrang tua yang keringanannya juga Anda klaim',
    },
    hk_fertility: {
      title: 'Perawatan kesuburan',
      allowed:
        'Bayi tabung serta pemeriksaan dan obat terkait di pusat berizin di Hong Kong, dengan bukti yang ditandatangani pusat tersebut',
      not_allowed: 'Perawatan di luar Hong Kong\nPembekuan sel telur tanpa alasan medis',
    },
    hk_work_costs: {
      title: 'Biaya pekerjaan',
      allowed:
        'Iuran satu organisasi profesi yang diwajibkan pekerjaan Anda\nBiaya cuci seragam wajib',
      not_allowed: 'Perjalanan pulang pergi ke tempat kerja\nBiaya yang diganti pemberi kerja',
    },
    hk_let_interest: {
      title: 'Bunga KPR rumah yang disewakan',
      allowed: 'Bunga pinjaman untuk membeli rumah yang Anda sewakan',
      not_allowed: 'Bulan saat rumah kosong atau Anda tempati\nCicilan pokok pinjaman',
    },
    hk_rental_expense: {
      title: 'Pajak properti & sewa tak tertagih',
      allowed: 'Pajak properti yang Anda bayar sebagai pemilik\nSewa yang tidak bisa ditagih lagi',
      not_allowed:
        'Biaya perbaikan dan pengelolaan yang sudah diperhitungkan lewat pengurangan seperlima dari sewa',
    },
    hk_donations: {
      title: 'Donasi',
      allowed:
        'Donasi uang kepada lembaga amal dalam daftar IRD atau kepada pemerintah untuk tujuan amal',
      not_allowed: 'Tiket undian, pertunjukan, dan bazar\nTotal donasi di bawah HK$100 setahun',
    },
    vn_self: {
      title: 'Pengurangan untuk diri sendiri',
      allowed: 'Semua penduduk yang menerima gaji, dihitung setahun penuh',
    },
    vn_dependants: {
      title: 'Tanggungan',
      allowed: 'Setiap tanggungan terdaftar, dihitung setahun penuh',
    },
    vn_insurance: {
      title: 'Asuransi wajib',
      allowed: 'Iuran asuransi sosial, kesehatan, dan pengangguran yang dipotong dari gaji',
      not_allowed: 'Bagian pemberi kerja',
    },
    vn_medical: {
      title: 'Biaya medis',
      allowed:
        'Pengobatan di Vietnam yang masuk daftar asuransi kesehatan, untuk Anda atau tanggungan\nFaktur dan rincian biaya rumah sakit',
      not_allowed:
        'Pengobatan di luar daftar itu, atau di luar negeri\nBiaya yang dibayar asuransi atau pemberi kerja\nSPT yang diselesaikan pemberi kerja',
    },
    vn_tuition: {
      title: 'Biaya pendidikan',
      allowed:
        'Biaya pendidikan dari prasekolah hingga perguruan tinggi atau kursus kejuruan\nUntuk Anda atau tanggungan, dengan faktur',
      not_allowed:
        'Sekolah di luar negeri dan biaya selain uang sekolah\nSPT yang diselesaikan pemberi kerja',
    },
    vn_pension_life: {
      title: 'Pensiun & asuransi jiwa',
      allowed:
        'Premi polis pensiun sukarela dan asuransi jiwa\nPembayaran pemberi kerja untuk Anda ikut dihitung dalam batas',
      not_allowed: 'Asuransi kesehatan dan produk tabungan',
    },
    vn_voluntary_insurance: {
      title: 'Asuransi publik sukarela',
      allowed:
        'Asuransi sosial atau kesehatan sukarela yang Anda beli sendiri\nAsuransi tanggung gugat yang diwajibkan profesi Anda',
      not_allowed: 'Asuransi kesehatan swasta\nBagian yang dibayar negara',
    },
    vn_charity: {
      title: 'Donasi',
      allowed:
        'Dana amal dan pendidikan yang diakui negara\nPanti untuk anak, penyandang disabilitas, atau lansia',
      not_allowed: 'Uang yang diberikan langsung kepada perorangan',
    },
    vn_hardship: {
      title: 'Bencana & penyakit berat',
      allowed:
        'Perbaikan setelah kebakaran, banjir, atau kecelakaan\nPengobatan penyakit berat dalam daftar setelah disetujui kantor pajak',
      not_allowed: 'Biaya yang juga diklaim sebagai biaya medis\nBiaya yang ditanggung asuransi',
    },
    kr_employment: {
      title: 'Pengurangan penghasilan kerja',
      allowed: 'Semua penerima gaji, sesuai kelompok gaji',
    },
    kr_people: {
      title: 'Anda dan keluarga',
      allowed:
        'Anda serta pasangan, orang tua, dan anak berpenghasilan rendah\nLebih besar untuk usia 70 tahun ke atas, penyandang disabilitas, atau orang tua tunggal',
    },
    kr_family_credit: {
      title: 'Anak & pernikahan',
      allowed:
        'Anak yang lahir pada 2016 atau sebelumnya\nKelahiran, adopsi, atau pernikahan tahun itu jika diatur dalam undang-undang',
    },
    kr_pension: {
      title: 'Pensiun nasional',
      allowed: 'Bagian Anda sesuai surat keterangan gaji',
      not_allowed: 'Bagian pemberi kerja',
    },
    kr_social: {
      title: 'Asuransi kesehatan & tenaga kerja',
      allowed:
        'Bagian iuran Anda untuk asuransi kesehatan, perawatan jangka panjang, dan ketenagakerjaan',
      not_allowed: 'Bagian pemberi kerja',
    },
    kr_credit_card: {
      title: 'Kartu kredit',
      allowed:
        'Pengeluaran sehari-hari yang melebihi seperempat gaji Anda\nKartu pasangan, orang tua, dan anak jika mereka berpenghasilan rendah\nMulai 2027, ongkos bus dan kereta juga',
      not_allowed:
        'Tagihan utilitas, pajak, dan mobil baru\nUang sekolah, belanja di luar negeri, atau kartu saudara kandung',
    },
    kr_debit_card: {
      title: 'Kartu debit & kwitansi tunai',
      allowed:
        'Pembayaran dengan kartu debit dan uang tunai dengan kwitansi tunai (현금영수증)\nMulai 2027, ongkos bus dan kereta juga',
      not_allowed:
        'Tagihan utilitas, pajak, dan mobil baru\nBiaya yang sudah dihitung sebagai sewa atau asuransi',
    },
    kr_culture: {
      title: 'Budaya & olahraga',
      allowed: 'Buku, film, pertunjukan, dan museum\nTiket masuk pusat kebugaran dan kolam renang',
      not_allowed:
        'Kelas dan pelatihan pribadi\nBuku yang dibeli dengan kartu dan sudah dihitung di atas\nTarif lebih tinggi pada 2026 untuk gaji di atas ₩70 juta',
    },
    kr_market: {
      title: 'Pasar tradisional',
      allowed: 'Belanja di pasar tradisional terdaftar',
      not_allowed: 'Supermarket dan toko online',
    },
    kr_transport: {
      title: 'Transportasi umum',
      allowed: 'Bus, kereta bawah tanah, dan kereta api',
      not_allowed: 'Taksi dan pesawat',
    },
    kr_housing_savings: {
      title: 'Tabungan pemesanan rumah',
      allowed: 'Setoran ke rekening 주택청약종합저축',
      not_allowed:
        'Rekening yang ditutup lebih awal\nKeluarga yang memiliki rumah atau gaji di atas ₩70 juta',
    },
    kr_jeonse: {
      title: 'Pinjaman Jeonse',
      allowed: 'Cicilan pokok dan bunga pinjaman untuk uang jaminan sewa',
      not_allowed: 'Pinjaman yang diambil lebih dari tiga bulan setelah mulai menempati rumah',
    },
    kr_mortgage: {
      title: 'Bunga KPR',
      allowed: 'Bunga pinjaman Anda sendiri untuk satu-satunya rumah Anda',
      not_allowed:
        'Cicilan pokok pinjaman\nRumah kedua atau rumah dengan harga di atas batas\nMulai 2027, pinjaman baru untuk rumah yang tidak Anda tempati',
    },
    kr_rent: {
      title: 'Sewa bulanan',
      allowed:
        'Sewa flat, officetel, atau goshiwon tempat Anda terdaftar\nBukti transfer dan perjanjian sewa\nMulai 2027 karyawan muda mendapat 17%, tidak dihitung di sini',
      not_allowed:
        'Uang jaminan\nGaji di atas ₩80 juta atau total seluruh penghasilan di atas ₩70 juta\nRumah di atas 85 m² dengan harga resmi di atas ₩400 juta\nSewa yang dihitung sebagai belanja dengan kartu',
    },
    kr_umbrella: {
      title: 'Yellow Umbrella',
      allowed: 'Setoran wiraswasta ke 노란우산',
      not_allowed: 'Pembayaran untuk orang lain',
    },
    kr_growth_fund: {
      title: 'Dana pertumbuhan nasional',
      allowed: 'Setoran ke rekening 국민성장펀드 sejak Mei 2026',
      not_allowed:
        'Dana yang ditarik dalam tiga tahun\nSiapa pun dengan bunga dan dividen di atas ₩20 juta pada salah satu dari tiga tahun terakhir',
    },
    kr_medical_self: {
      title: 'Medis: Anda, usia 65+, anak kecil',
      allowed:
        'Rumah sakit dan obat untuk Anda, siapa pun berusia 65 tahun ke atas, anak di bawah 6 tahun pada 1 Januari, atau kerabat penyandang disabilitas\nKacamata dan pusat perawatan pascapersalinan, hingga batasnya',
      not_allowed: 'Biaya yang diganti asuransi\nOperasi kosmetik dan suplemen',
    },
    kr_medical_family: {
      title: 'Medis: anggota keluarga lain',
      allowed: 'Rumah sakit dan obat untuk pasangan, anak, dan tanggungan lain',
      not_allowed: 'Biaya yang diganti asuransi\nOperasi kosmetik dan suplemen',
    },
    kr_fertility: {
      title: 'Perawatan kesuburan',
      allowed: 'Perawatan dan obat resep untuk infertilitas',
      not_allowed: 'Biaya yang dibayar program pemerintah',
    },
    kr_education_self: {
      title: 'Pendidikan Anda sendiri',
      allowed:
        'Universitas, pascasarjana, dan pelatihan kerja yang diakui\nCicilan pinjaman kuliah Anda sendiri',
      not_allowed: 'Kursus bahasa dan hobi\nBiaya yang dibayar pemberi kerja',
    },
    kr_education_school: {
      title: 'Sekolah & prasekolah',
      allowed:
        'Uang sekolah, makan, dan seragam, hingga batas untuk tiap anak\nPrasekolah, serta kursus seni atau olahraga untuk anak paling kecil',
      not_allowed: 'Bimbel swasta untuk pelajar',
    },
    kr_education_university: {
      title: 'Uang kuliah keluarga',
      allowed: 'Uang kuliah anak, pasangan, atau saudara kandung, berapa pun penghasilan mereka',
      not_allowed:
        'Pascasarjana untuk anggota keluarga\nBiaya yang dibayar beasiswa atau pinjaman mahasiswa itu sendiri',
    },
    kr_insurance: {
      title: 'Asuransi',
      allowed: 'Asuransi jiwa, kecelakaan, dan mobil untuk Anda atau tanggungan',
      not_allowed: 'Polis tabungan\nPolis atas orang yang bukan tanggungan',
    },
    kr_pension_savings: {
      title: 'Tabungan pensiun',
      allowed: 'Setoran Anda ke rekening 연금저축',
      not_allowed: 'Rekening pasangan',
    },
    kr_irp: {
      title: 'Rekening pensiun (IRP)',
      allowed:
        'Pembayaran Anda sendiri ke IRP atau program DC\nMulai 2027 karyawan muda mendapat 15%, tidak dihitung di sini',
      not_allowed: 'Bagian pemberi kerja',
    },
    kr_donations: {
      title: 'Donasi',
      allowed: 'Lembaga amal terdaftar dan iuran serikat pekerja',
      not_allowed: 'Kelompok marga dan reuni sekolah',
    },
    kr_hometown: {
      title: 'Donasi kampung halaman',
      allowed:
        'Donasi Anda sendiri ke kota selain tempat tinggal Anda\nMulai 2027, donasi ke beberapa daerah memberi manfaat lebih besar, tidak dihitung di sini',
      not_allowed: 'Donasi atas nama orang lain',
    },
    kr_political: {
      title: 'Donasi politik',
      allowed: 'Donasi Anda sendiri ke partai atau dana pendukungnya',
      not_allowed: 'Donasi perusahaan',
    },
    th_expenses: {
      title: 'Biaya pekerjaan',
      allowed: 'Gaji dan honor lepas: setengahnya, hingga batas tertentu',
    },
    th_senior: {
      title: 'Usia 65 tahun ke atas atau disabilitas',
      allowed: 'Dikurangkan lebih dulu dari penghasilan Anda',
    },
    th_self: {
      title: 'Pengurangan pribadi',
      allowed: 'Semua yang melapor',
    },
    th_spouse: {
      title: 'Pasangan',
      allowed: 'Pasangan sah tanpa penghasilan, atau dalam SPT bersama',
    },
    th_children: {
      title: 'Anak',
      allowed: 'Lebih besar untuk anak kedua dan seterusnya, yang lahir mulai 2018',
    },
    th_parents: {
      title: 'Orang tua',
      allowed: 'Usia 60 tahun ke atas dengan penghasilan kecil, sekali untuk tiap orang tua',
    },
    th_disabled: {
      title: 'Tanggungan penyandang disabilitas',
      allowed: 'Orang yang kartu disabilitasnya mencantumkan Anda sebagai pengasuh',
    },
    th_social: {
      title: 'Jaminan sosial',
      allowed: 'Iuran Anda sendiri berdasarkan pasal 33, 39, atau 40',
      not_allowed: 'Bagian pemberi kerja',
    },
    th_provident_fund: {
      title: 'Dana cadangan hari tua',
      allowed: 'Setoran Anda sendiri ke dana cadangan hari tua atau dana guru swasta',
      not_allowed: 'Iuran pemberi kerja',
    },
    th_life: {
      title: 'Asuransi jiwa',
      allowed: 'Polis Thailand berjangka sepuluh tahun atau lebih',
      not_allowed:
        'Rider tambahan\nPolis yang membayar kembali lebih dari seperlima premi tiap tahun',
    },
    th_health: {
      title: 'Asuransi kesehatan',
      allowed: 'Polis kesehatan Anda sendiri',
      not_allowed: 'Tagihan medis\nPolis pasangan atau anak',
    },
    th_parents_health: {
      title: 'Asuransi kesehatan orang tua',
      allowed:
        'Polis kesehatan untuk orang tua berpenghasilan kecil\nSatu batas untuk semuanya, dibagi dengan saudara kandung yang ikut membayar',
      not_allowed: 'Orang tua pasangan Anda, jika pasangan Anda berpenghasilan',
    },
    th_rmf: {
      title: 'RMF',
      allowed: 'Unit yang dibeli tahun ini, ditahan lima tahun dan sampai Anda berusia 55 tahun',
      not_allowed: 'Unit yang dipindahkan dari dana cadangan hari tua',
    },
    th_annuity: {
      title: 'Asuransi anuitas',
      allowed:
        'Polis anuitas berjangka sepuluh tahun atau lebih yang membayar mulai usia 55 tahun\nPolis ini mengisi dulu sisa ruang di bawah asuransi jiwa',
      not_allowed: 'Asuransi jiwa biasa',
    },
    th_nsf: {
      title: 'Dana Tabungan Nasional',
      allowed: 'Setoran Anda sendiri ke กอช.',
      not_allowed: 'Iuran dari negara',
    },
    th_thai_esg: {
      title: 'Thai ESG',
      allowed: 'Unit yang dibeli sampai 31 Desember dan ditahan selama tahun yang disyaratkan',
      not_allowed: 'SSF dan dana biasa',
    },
    th_mortgage: {
      title: 'Bunga pinjaman rumah',
      allowed:
        'Bunga pinjaman yang dijaminkan atas rumah tempat Anda tinggal\nDibagi rata di antara peminjam bersama',
      not_allowed: 'Cicilan pokok pinjaman',
    },
    th_maternity: {
      title: 'Pemeriksaan kehamilan & persalinan',
      allowed: 'Pemeriksaan, obat, dan persalinan, dengan kwitansi',
      not_allowed: 'Biaya yang dibayar jaminan sosial atau asuransi',
    },
    th_solar: {
      title: 'Panel surya atap',
      allowed: 'Satu sistem tersambung jaringan listrik hingga 10 kW di rumah, dengan faktur e-Tax',
      not_allowed: 'Sistem di luar jaringan\nFaktur kertas',
    },
    th_flood_home: {
      title: 'Perbaikan banjir: rumah',
      allowed:
        'Perbaikan dan bahan bangunan setelah banjir sejak 15 Mei, di daerah bencana yang ditetapkan',
      not_allowed:
        'Perabot dan peralatan yang tidak terpasang tetap\nKerusakan di luar daerah yang ditetapkan',
    },
    th_flood_car: {
      title: 'Perbaikan banjir: mobil',
      allowed:
        'Perbaikan mobil atau sepeda motor setelah banjir sejak 15 Mei, di daerah bencana yang ditetapkan',
      not_allowed: 'Kerusakan di luar daerah yang ditetapkan',
    },
    th_new_home: {
      title: 'Membangun rumah baru',
      allowed:
        'Yang Anda bayar kepada kontraktor terdaftar PPN dari 9 April 2024 sampai 31 Desember 2025, pada tahun rumah selesai dibangun\nHanya jutaan penuh yang dihitung',
      not_allowed:
        'Apa pun yang dibayar sejak Januari 2026\nPekerjaan yang dimulai di luar periode itu, dan renovasi',
    },
    th_art: {
      title: 'Seni Thailand',
      allowed:
        'Seni rupa karya seniman nasional, Silpathorn, atau seniman terdaftar, dengan faktur pajak',
      not_allowed: 'Karya seniman lain, dan suvenir',
    },
    th_political: {
      title: 'Donasi ke partai politik',
      allowed:
        'Donasi warga negara Thailand ke partai terdaftar\nMulai 2027 hanya lewat e-Donation',
      not_allowed: 'Donasi dari perusahaan',
    },
    th_donations_double: {
      title: 'Donasi yang dihitung dua kali',
      allowed:
        'Sekolah, universitas, rumah sakit negeri, lembaga olahraga, dan yayasan dalam daftar\nHanya lewat e-Donation',
      not_allowed: 'Donasi yang sudah Anda hitung di bawah',
    },
    th_donations: {
      title: 'Donasi lainnya',
      allowed: 'Kuil, yayasan, dan lembaga amal, lewat e-Donation',
      not_allowed:
        'Kwitansi kertas dari mereka sejak Januari 2026\nDonasi pasangan, jika pasangan Anda tidak berpenghasilan',
    },
    jp_employment: {
      title: 'Pengurangan pekerjaan',
      allowed: 'Semua penerima gaji, menurut tabel',
    },
    jp_basic: {
      title: 'Pengurangan dasar',
      allowed: 'Semua orang, semakin kecil jika penghasilan naik',
    },
    jp_spouse: {
      title: 'Pasangan',
      allowed:
        'Pasangan sah dengan gaji kecil, selama penghasilan Anda sendiri ¥10 juta atau kurang',
    },
    jp_relatives: {
      title: 'Tanggungan',
      allowed:
        'Kerabat berusia 16 tahun ke atas dengan penghasilan kecil\nLebih besar untuk usia 19 sampai 22 tahun, dan mulai 70 tahun',
    },
    jp_disability: {
      title: 'Disabilitas',
      allowed:
        'Anda, atau pasangan atau kerabat yang Anda tanggung dengan gaji maksimal ¥1,36 juta\nSurat keterangan disabilitas, atau pengakuan dari pemerintah kota mulai usia 65 tahun',
    },
    jp_alone: {
      title: 'Orang tua tunggal atau janda',
      allowed: 'Membesarkan anak sendirian, atau janda, dengan penghasilan hingga ¥5 juta',
    },
    jp_working_student: {
      title: 'Pelajar yang bekerja',
      allowed: 'Pelajar dengan penghasilan sendiri yang kecil',
    },
    jp_social: {
      title: 'Asuransi sosial',
      allowed:
        'Iuran pensiun, kesehatan, perawatan, dan ketenagakerjaan yang Anda bayar\nTermasuk milik keluarga Anda, jika Anda yang membayar',
      not_allowed: 'Iuran yang dipotong dari pensiun kerabat',
    },
    jp_ideco: {
      title: 'iDeCo',
      allowed: 'Setoran Anda sendiri yang didebet pada tahun kalender',
      not_allowed:
        'Iuran ke iDeCo pasangan\nIuran pemberi kerja Anda, yang juga menurunkan batas Anda sendiri',
    },
    jp_mutual_aid: {
      title: 'Bantuan timbal balik usaha kecil',
      allowed: 'Setoran Anda sendiri ke 小規模企業共済',
      not_allowed: 'Setoran untuk orang lain',
    },
    jp_life: {
      title: 'Asuransi jiwa',
      allowed: 'Premi menurut sertifikat perusahaan asuransi, kontrak sejak 2012',
      not_allowed: 'Dividen polis yang Anda terima\nPolis tabungan di bawah lima tahun',
    },
    jp_life_medical: {
      title: 'Asuransi medis & perawatan',
      allowed: 'Polis rawat inap, kanker, dan perawatan, kontrak sejak 2012',
      not_allowed: 'Asuransi kesehatan publik, yang masuk ke bagian di atas',
    },
    jp_life_pension: {
      title: 'Asuransi pensiun pribadi',
      allowed: 'Polis dengan rider pensiun (税制適格特約)',
      not_allowed: 'Anuitas variabel tanpa rider',
    },
    jp_earthquake: {
      title: 'Asuransi gempa bumi',
      allowed: 'Pertanggungan untuk rumah yang Anda tempati dan barang-barang Anda',
      not_allowed: 'Bagian asuransi kebakaran',
    },
    jp_medical: {
      title: 'Biaya medis',
      allowed:
        'Pengobatan, obat resep, dan perawatan gigi untuk keluarga yang tinggal bersama Anda\nKereta atau bus ke rumah sakit',
      not_allowed: 'Pemeriksaan kesehatan dan vitamin\nBensin dan parkir',
    },
    jp_self_medication: {
      title: 'Pengobatan mandiri',
      allowed: 'Obat bertanda khusus program ini, dari apotek',
      not_allowed:
        'Bersama biaya medis: hanya salah satunya yang dihitung\nTahun tanpa pemeriksaan kesehatan atau vaksinasi',
    },
    jp_casualty: {
      title: 'Bencana & pencurian',
      allowed: 'Kerugian Anda akibat bencana atau pencurian, setelah dikurangi asuransi',
      not_allowed: 'Penipuan\nRumah liburan dan barang berharga',
    },
    jp_donations: {
      title: 'Furusato & donasi lainnya',
      allowed:
        'Furusato nozei, dan donasi ke lembaga yang disetujui\nSebagian besar furusato nozei dikurangkan dari pajak penduduk tahun depan, tidak ditampilkan di sini',
      not_allowed:
        'Donasi lewat sistem satu pintu, jika Anda tidak melapor SPT\nPembayaran untuk masuk sekolah',
    },
    jp_npo: {
      title: 'Donasi ke NPO bersertifikat',
      allowed:
        'NPO bersertifikat dan lembaga kepentingan umum, jika kreditnya lebih menguntungkan daripada pengurangan',
      not_allowed: 'Donasi furusato\nDonasi yang sudah Anda hitung di atas',
    },
    jp_home_loan: {
      title: 'Kredit pinjaman rumah',
      allowed:
        'Saldo pinjaman akhir tahun, menurut surat keterangan pemberi pinjaman\nSisanya dikurangkan dari pajak penduduk, tidak ditampilkan di sini',
      not_allowed:
        'Pinjaman dari keluarga atau di bawah sepuluh tahun\nTahun saat Anda tidak tinggal di rumah itu',
    },
    tw_interest: {
      title: 'Bunga bank',
      allowed: 'Bunga simpanan bank, sebelum pajak',
      not_allowed:
        'Bunga buku tabungan kantor pos\nBunga obligasi dan surat berharga, yang pajaknya dipotong langsung',
    },
    tw_dividends: {
      title: 'Dividen',
      allowed: 'Dividen dari perusahaan Taiwan, sebelum pajak',
      not_allowed: 'Dividen dari luar negeri',
    },
    tw_exemption: {
      title: 'Pembebasan',
      allowed:
        'Anda, pasangan, dan tiap tanggungan\nLebih besar untuk usia 70 tahun ke atas, dan untuk anak di bawah umur Anda sendiri',
    },
    tw_standard: {
      title: 'Pengurangan standar',
      allowed: 'Semua orang yang tidak merinci pengurangan lebih besar',
    },
    tw_salary: {
      title: 'Pengurangan gaji',
      allowed: 'Setiap pencari nafkah yang bergaji',
    },
    tw_savings: {
      title: 'Pengurangan tabungan',
      allowed: 'Bunga simpanan bank, untuk rumah tangga',
    },
    tw_disability: {
      title: 'Disabilitas',
      allowed: 'Anggota rumah tangga mana pun yang memiliki kartu disabilitas',
    },
    tw_preschool: {
      title: 'Anak prasekolah',
      allowed: 'Anak Anda sendiri berusia 6 tahun ke bawah, lebih besar mulai anak kedua',
    },
    tw_care: {
      title: 'Perawatan jangka panjang',
      allowed:
        'Tingkat perawatan 2 sampai 8 dengan layanan yang dipakai, 90 hari di panti perawatan, atau memenuhi syarat memakai perawat asing\nSampai penghasilan apa pun dikenai pajak 20%, atau dividen 28%',
    },
    tw_living: {
      title: 'Selisih biaya hidup dasar',
      allowed: 'Bagian biaya hidup dasar yang tidak terjangkau pengurangan Anda lainnya',
    },
    tw_rent: {
      title: 'Sewa rumah',
      allowed: 'Sewa rumah Anda, atau rumah anak yang kuliah\nAsrama',
      not_allowed: 'Bagian yang ditanggung subsidi sewa\nRumah untuk usaha, atau di luar negeri',
    },
    tw_tuition: {
      title: 'Uang kuliah',
      allowed: 'Biaya kuliah anak di universitas atau akademi, juga di luar negeri',
      not_allowed:
        'Biaya kuliah Anda sendiri atau pasangan\nUniversitas terbuka, dan tiga tahun pertama kuliah lima tahun\nBagian yang dibayar pemerintah',
    },
    tw_social: {
      title: 'Asuransi kesehatan & sosial',
      allowed:
        'Asuransi kesehatan nasional, ketenagakerjaan, dan pensiun nasional untuk Anda, pasangan, orang tua, dan anak',
      not_allowed: 'Bagian pemberi kerja',
    },
    tw_insurance: {
      title: 'Asuransi jiwa & kesehatan',
      allowed:
        'Polis jiwa, medis, dan kecelakaan, hingga batas untuk tiap orang yang diasuransikan',
      not_allowed: 'Asuransi mobil dan rumah\nPolis atas saudara kandung',
    },
    tw_medical: {
      title: 'Medis & persalinan',
      allowed:
        'Rumah sakit dan klinik negeri atau yang bekerja sama dengan asuransi kesehatan, untuk anggota rumah tangga mana pun',
      not_allowed:
        'Biaya yang dibayar asuransi\nPerawatan kosmetik dan pusat perawatan pascapersalinan',
    },
    tw_mortgage: {
      title: 'Bunga pinjaman rumah',
      allowed:
        'Bunga pinjaman bank untuk membeli rumah Anda sendiri, tempat salah satu dari Anda terdaftar, di atas pengurangan tabungan Anda',
      not_allowed: 'Renovasi dan pinjaman konsumtif\nRumah yang Anda sewakan',
    },
    tw_disaster: {
      title: 'Kerugian bencana',
      allowed:
        'Kerugian akibat topan, gempa bumi, atau kebakaran, dengan surat keterangan kantor pajak',
      not_allowed: 'Biaya yang ditutup asuransi atau dana bantuan',
    },
    tw_charity: {
      title: 'Donasi ke lembaga amal',
      allowed: 'Lembaga amal, yayasan, dan kelompok budaya terdaftar',
      not_allowed: 'Pemberian kepada perorangan\nKelompok yang tidak terdaftar',
    },
    tw_government: {
      title: 'Donasi ke pemerintah',
      allowed: 'Instansi pemerintah dan angkatan bersenjata',
      not_allowed: 'Lembaga amal swasta',
    },
    tw_political: {
      title: 'Donasi politik',
      allowed: 'Calon terdaftar, hingga NT$100.000 masing-masing, partai, dan kelompok politik',
      not_allowed: 'Partai dengan kurang dari 1% suara pemilu terakhir',
    },
    gb_interest: {
      title: 'Bunga tabungan',
      allowed: 'Bunga dari bank dan building society',
      not_allowed: 'Bunga ISA',
    },
    gb_dividends: {
      title: 'Dividen',
      allowed: 'Dividen dari saham dan dana investasi',
      not_allowed: 'Dividen di dalam ISA atau pensiun',
    },
    gb_personal: {
      title: 'Pengurangan pribadi',
      allowed: 'Semua orang, semakin kecil jika penghasilan melewati £100.000',
    },
    gb_marriage: {
      title: 'Pengurangan pernikahan',
      allowed:
        'Dilimpahkan oleh pasangan atau pasangan sipil, selama Anda membayar tarif dasar (di Skotlandia, hingga tarif menengah)',
    },
    gb_blind: {
      title: 'Pengurangan tunanetra',
      allowed:
        'Siapa pun yang terdaftar sebagai penyandang gangguan penglihatan berat\nDi Skotlandia dan Irlandia Utara, siapa pun yang tidak bisa melakukan pekerjaan yang membutuhkan penglihatan',
    },
    gb_subscriptions: {
      title: 'Iuran profesi',
      allowed: 'Organisasi dalam Daftar 3 HMRC, seperti register perawat',
      not_allowed: 'Keanggotaan seumur hidup\nIuran yang dibayar pemberi kerja',
    },
    gb_uniform: {
      title: 'Seragam & perkakas',
      allowed:
        'Tarif tetap HMRC untuk pekerjaan Anda, atau biaya cuci dan perbaikan yang Anda bayar',
      not_allowed: 'Pakaian sehari-hari, meski hanya dipakai untuk bekerja',
    },
    gb_mileage: {
      title: 'Jarak tempuh kerja',
      allowed:
        'Tarif HMRC untuk tiap mil ke klien atau lokasi lain, dikurangi yang dibayar pemberi kerja',
      not_allowed:
        'Perjalanan pulang pergi ke tempat kerja\nBahan bakar di luar tarif ini, atau mobil perusahaan\nTarif penuh di atas 10.000 mil setahun: 25p mulai dari sana, 35p mulai April 2027',
    },
    gb_travel: {
      title: 'Perjalanan & peralatan kerja',
      allowed: 'Kereta, hotel, dan peralatan yang hanya untuk pekerjaan Anda',
      not_allowed: 'Perjalanan pulang pergi ke tempat kerja\nYang dibayar kembali pemberi kerja',
    },
    gb_home_working: {
      title: 'Bekerja dari rumah',
      allowed: 'Jumlah tetap mingguan jika pekerjaan Anda tidak punya kantor yang bisa dipakai',
      not_allowed: 'Memilih bekerja di rumah',
    },
    gb_pension: {
      title: 'Setoran pensiun',
      allowed: 'Yang Anda setor ke pensiun pribadi dari gaji yang sudah kena pajak',
      not_allowed:
        'Skema net pay dan salary sacrifice: sudah dikurangkan dari gaji\nBagian pemberi kerja\nDi atas £60.000 setahun secara total, tanpa sisa ruang dari tiga tahun terakhir',
    },
    gb_pension_gross: {
      title: 'Pensiun tanpa keringanan',
      allowed: 'Setoran ke skema yang tidak menambahkan apa pun',
      not_allowed: 'Apa pun yang sudah ditambah penyedia Anda',
    },
    gb_finance: {
      title: 'Bunga pinjaman pemilik sewa',
      allowed: 'Bunga KPR dan biaya pinjaman untuk rumah yang Anda sewakan',
      not_allowed: 'Cicilan pokok pinjaman',
    },
    gb_eis: {
      title: 'Saham EIS',
      allowed: 'Saham baru dengan sertifikat EIS3',
      not_allowed: 'Saham perusahaan tempat Anda bekerja',
    },
    gb_seis: {
      title: 'Saham SEIS',
      allowed: 'Saham baru dengan sertifikat SEIS3',
      not_allowed: 'Saham yang dibeli dari orang lain',
    },
    gb_vct: {
      title: 'Saham VCT',
      allowed: 'Saham baru di Venture Capital Trust',
      not_allowed: 'Saham yang dibeli dari orang lain',
    },
    gb_gift_aid: {
      title: 'Donasi Gift Aid',
      allowed: 'Donasi dengan pernyataan Gift Aid',
      not_allowed: 'Tiket acara, undian, dan barang',
    },
    gb_shares: {
      title: 'Saham atau tanah untuk amal',
      allowed: 'Saham tercatat atau tanah di Inggris yang diberikan kepada lembaga amal',
      not_allowed: 'Donasi ke klub olahraga',
    },
    ie_dividends: {
      title: 'Dividen',
      allowed:
        'Dividen Irlandia sebelum 25% yang dipotong darinya: 25% itu dihitung sebagai sudah dibayar',
      not_allowed:
        'Dividen dari luar negeri: itu penghasilan lain\nBunga deposito dan dana investasi Irlandia, yang pajaknya dipisah',
    },
    ie_personal: {
      title: 'Kredit pribadi',
      allowed: 'Semua orang, dua kali untuk pasangan yang dikenai pajak bersama',
    },
    ie_work_credit: {
      title: 'Kredit pekerja & penghasilan kerja',
      allowed: 'Masing-masing dari Anda yang bergaji atau berlaba',
    },
    ie_widowed: {
      title: 'Kredit janda atau duda',
      allowed: 'Janda atau duda yang tidak mendapat kredit orang tua tunggal',
    },
    ie_single_parent: {
      title: 'Kredit orang tua tunggal',
      allowed: 'Anak yang tinggal bersama Anda, dan pita tarif standar yang lebih lebar',
    },
    ie_home_carer: {
      title: 'Kredit pengurus rumah',
      allowed:
        'Pasangan yang mengurus rumah, jika lebih menguntungkan daripada pita yang lebih lebar',
    },
    ie_incapacitated: {
      title: 'Anak yang tidak mampu mandiri',
      allowed: 'Setiap anak yang secara permanen tidak mampu menghidupi diri sendiri',
    },
    ie_relatives: {
      title: 'Kerabat tanggungan',
      allowed: 'Kerabat berpenghasilan kecil yang Anda nafkahi',
    },
    ie_age: {
      title: 'Kredit usia',
      allowed: 'Anda atau pasangan, berusia 65 tahun ke atas',
    },
    ie_blind: {
      title: 'Kredit tunanetra',
      allowed: 'Dengan surat keterangan dokter mata',
    },
    ie_landlord: {
      title: 'Keringanan penghasilan sewa',
      allowed: 'Seperlima dari laba sewa Anda, hingga batas tertentu',
    },
    ie_health: {
      title: 'Biaya kesehatan',
      allowed:
        'Tagihan dokter umum, dokter spesialis, dan rumah sakit, obat resep\nMahkota gigi, perawatan saluran akar, dan kawat gigi, dengan Form Med 2',
      not_allowed:
        'Tambal gigi, pembersihan, tes mata, dan kacamata\nYang dibayar kembali asuransi',
    },
    ie_rent: {
      title: 'Sewa rumah',
      allowed: 'Rumah Anda, atau tempat tinggal anak yang kuliah selama masa kuliah',
      not_allowed:
        'Uang jaminan dan tagihan\nSewa dengan HAP atau RAS, atau dengan kerabat sebagai pemilik',
    },
    ie_tuition: {
      title: 'Biaya kuliah',
      allowed:
        'Uang kuliah dan kontribusi mahasiswa\nHanya bagian di atas jumlah tahunan yang dihitung',
      not_allowed: 'Biaya pendaftaran dan ujian\nYang dibayar beasiswa atau pemberi kerja',
    },
    ie_mortgage: {
      title: 'Bunga KPR',
      allowed:
        'Berapa lebih banyak bunga yang Anda bayar dibanding 2022, untuk rumah utama Anda\nSaldo €80.000 sampai €500.000 pada akhir 2022',
      not_allowed: 'Rumah sewaan\nSeluruh bunga: hanya kenaikannya yang dihitung',
    },
    ie_employer_insurance: {
      title: 'Asuransi kesehatan dari kantor',
      allowed: 'Premi yang dibayar pemberi kerja untuk Anda dan keluarga',
      not_allowed: 'Polis yang Anda bayar sendiri: sudah lebih murah',
    },
    ie_pension: {
      title: 'Setoran pensiun',
      allowed: 'AVC, PRSA, atau RAC yang Anda bayar sendiri',
      not_allowed:
        'Yang sudah dipotong dari gaji sebelum pajak\nIuran pemberi kerja\nMy Future Fund',
    },
    ie_flat_rate: {
      title: 'Biaya tarif tetap',
      allowed: 'Jumlah tetap untuk pekerjaan Anda dalam daftar Revenue, seperti perawat atau guru',
      not_allowed: 'Pekerjaan yang tidak ada dalam daftar',
    },
    ie_remote: {
      title: 'Bekerja dari rumah',
      allowed: 'Listrik, pemanas, dan internet pita lebar untuk hari-hari Anda bekerja di rumah',
      not_allowed: 'Laptop dan perabot\nYang dibayar pemberi kerja untuk itu',
    },
    ie_work_costs: {
      title: 'Biaya kerja lainnya',
      allowed: 'Registrasi wajib, perkakas, dan seragam yang diperlukan pekerjaan Anda',
      not_allowed: 'Perjalanan pulang pergi ke tempat kerja, kursus, dan iuran serikat',
    },
    ie_nursing_home: {
      title: 'Panti jompo',
      allowed: 'Biaya yang Anda bayar untuk perawatan dengan perawat 24 jam',
      not_allowed: 'Bagian HSE dalam Fair Deal',
    },
    ie_carer: {
      title: 'Mempekerjakan perawat',
      allowed: 'Orang yang Anda pekerjakan untuk merawat kerabat yang tidak berdaya',
      not_allowed: 'Pengurus rumah tangga\nBiaya yang dibayar HSE',
    },
    ie_income_protection: {
      title: 'Perlindungan penghasilan',
      allowed: 'Polis yang disetujui, yang menggantikan gaji Anda saat sakit',
      not_allowed: 'Premi yang sudah dipotong gaji sebelum pajak',
    },
    ie_maintenance: {
      title: 'Tunjangan nafkah',
      allowed: 'Pembayaran kepada mantan pasangan berdasarkan putusan pengadilan atau akta',
      not_allowed: 'Pembayaran untuk anak\nPembayaran sukarela',
    },
    us_interest: {
      title: 'Bunga & dividen biasa',
      allowed: 'Bunga bank dan dividen yang dikenai pajak dengan tarif normal Anda',
      not_allowed: 'Bunga obligasi daerah',
    },
    us_dividends: {
      title: 'Dividen terkualifikasi & laba jangka panjang',
      allowed: 'Kotak 1b pada 1099-DIV Anda\nLaba atas aset yang ditahan lebih dari setahun',
      not_allowed: 'Laba atas aset yang ditahan setahun atau kurang',
    },
    us_standard: {
      title: 'Pengurangan standar',
      allowed:
        'Semua orang yang tidak merinci pengurangan lebih besar\nLebih besar pada usia 65 tahun, atau jika tunanetra',
    },
    us_senior: {
      title: 'Pengurangan lansia',
      allowed:
        'Anda atau pasangan, berusia 65 tahun ke atas, semakin kecil pada penghasilan lebih tinggi',
    },
    us_se_half: {
      title: 'Setengah pajak wiraswasta',
      allowed: 'Siapa pun yang membayar pajak wiraswasta',
    },
    us_qbi: {
      title: 'Pengurangan penghasilan usaha',
      allowed:
        'Seperlima dari laba usaha Anda\nLebih kecil di atas sekitar $200.000 penghasilan ($400.000 untuk pasangan) tanpa karyawan, dan paling kecil di bidang hukum, kesehatan, konsultasi, atau keuangan',
    },
    us_children: {
      title: 'Kredit pajak anak',
      allowed:
        'Anak di bawah 17 tahun dengan nomor Social Security\nJumlah lebih kecil untuk tanggungan lain',
    },
    us_earned_income: {
      title: 'Kredit penghasilan kerja',
      allowed:
        'Gaji atau laba yang lebih rendah, terutama dengan anak\nTanpa anak, usia 25 sampai 64 tahun\nDibayarkan walaupun Anda tidak berutang pajak',
    },
    us_charity: {
      title: 'Donasi',
      allowed:
        'Donasi lewat kartu, cek, atau potongan gaji ke lembaga amal\nSebagian dihitung tanpa merinci',
      not_allowed: 'Pemberian kepada perorangan atau kampanye politik\nTiket undian',
    },
    us_goods: {
      title: 'Barang donasi',
      allowed:
        'Pakaian, perabot, dan barang lain yang diberikan kepada lembaga amal, sebesar nilainya sekarang\nSaham yang dimiliki lebih dari setahun, hingga 30% dari penghasilan Anda',
      not_allowed: 'Waktu Anda\nBarang dalam kondisi buruk',
    },
    us_mortgage: {
      title: 'Bunga KPR',
      allowed:
        'Bunga atas pinjaman hingga $750.000 untuk membeli, membangun, atau memperbaiki rumah Anda',
      not_allowed: 'Cicilan pokok pinjaman\nPinjaman ekuitas yang dipakai untuk hal lain',
    },
    us_salt: {
      title: 'Pajak negara bagian & daerah',
      allowed: 'Pajak penghasilan atau penjualan negara bagian, dan pajak properti',
      not_allowed: 'Pajak federal dan pajak gaji\nBiaya jasa',
    },
    us_medical: {
      title: 'Biaya medis',
      allowed: 'Dokter, dokter gigi, resep, dan premi yang Anda bayar sendiri',
      not_allowed: 'Operasi kosmetik\nPremi yang dipotong dari gaji sebelum pajak',
    },
    us_ira: {
      title: 'IRA tradisional',
      allowed: 'Setoran untuk tahun itu, hingga batas waktu pelaporan',
      not_allowed: 'Setoran Roth IRA dan 401(k)',
    },
    us_student_loan: {
      title: 'Bunga pinjaman kuliah',
      allowed: 'Bunga pada 1098-E Anda',
      not_allowed: 'Cicilan pokok pinjaman\nPinjaman dari keluarga',
    },
    us_hsa: {
      title: 'Rekening tabungan kesehatan',
      allowed: 'Yang Anda setor sendiri',
      not_allowed:
        'Yang disetor pemberi kerja atau lewat payroll\nBulan saat Anda memakai Medicare',
    },
    us_educator: {
      title: 'Biaya pendidik',
      allowed:
        'Perlengkapan kelas untuk guru dan asisten, pendidikan anak usia dini sampai kelas 12',
      not_allowed: 'Sekolah di rumah',
    },
    us_se_health: {
      title: 'Asuransi kesehatan wiraswasta',
      allowed: 'Premi untuk Anda dan keluarga',
      not_allowed: 'Bulan saat Anda bisa memakai program dari tempat kerja',
    },
    us_se_pension: {
      title: 'SEP IRA',
      allowed: 'Setoran Anda ke SEP IRA untuk usaha Anda',
      not_allowed: 'Program Roth\nSetoran untuk karyawan Anda, yang termasuk biaya usaha',
    },
    us_solo_401k: {
      title: 'Solo 401(k)',
      allowed:
        'Setoran Anda sebagai pemilik dan sebagai karyawan, tanpa pegawai selain pasangan Anda',
      not_allowed: 'Program Roth\nBagian dari batas tahunan yang Anda pakai di 401(k) tempat kerja',
    },
    us_overtime: {
      title: 'Lembur',
      allowed: 'Setengah tambahan dari upah satu setengah kali, di kotak 12 W-2 Anda',
      not_allowed: 'Upah hari libur\nLembur yang hanya diberikan kontrak',
    },
    us_tips: {
      title: 'Tip',
      allowed: 'Tip tunai dan kartu pada pekerjaan dalam daftar IRS',
      not_allowed: 'Biaya layanan otomatis\nTip yang melebihi laba usaha Anda sendiri',
    },
    us_car_loan: {
      title: 'Bunga kredit mobil',
      allowed: 'Mobil baru rakitan AS untuk keperluan pribadi, dengan kredit mulai 2025',
      not_allowed: 'Mobil bekas dan sewa',
    },
    us_child_care: {
      title: 'Perawatan anak & tanggungan',
      allowed: 'Penitipan anak, pengasuh, atau kamp harian agar Anda bisa bekerja',
      not_allowed: 'Kamp menginap dan uang sekolah\nYang dibayar FSA perawatan',
    },
    us_college: {
      title: 'Kuliah: empat tahun pertama',
      allowed: 'Uang kuliah, biaya, dan buku kuliah untuk mahasiswa minimal setengah waktu',
      not_allowed:
        'Kamar, makan, dan transportasi\nPembayaran di luar pajak Anda, untuk sebagian besar mahasiswa di bawah 24 tahun',
    },
    us_learning: {
      title: 'Kursus lainnya',
      allowed: 'Uang kuliah untuk tahun berikutnya, pascasarjana, atau keterampilan kerja',
      not_allowed: 'Mahasiswa yang Anda klaim kredit kuliahnya',
    },
    us_saver: {
      title: 'Kredit penabung',
      allowed: 'Yang Anda setor ke IRA atau 401(k), pada penghasilan lebih rendah',
      not_allowed: 'Mahasiswa penuh waktu dan tanggungan',
    },
    au_standard: {
      title: 'Pengurangan standar',
      allowed: 'Semua penerima gaji, dikurangi biaya kerja yang Anda klaim',
    },
    au_low_income: {
      title: 'Kredit pajak penghasilan rendah',
      allowed: 'Penghasilan lebih rendah, dihitung oleh ATO',
    },
    au_worker: {
      title: 'Kredit pajak pekerja Australia',
      allowed: 'Siapa pun yang membayar pajak atas upah atau usaha',
    },
    au_senior: {
      title: 'Kredit pajak lansia dan pensiunan',
      allowed: 'Usia penerima Age Pension dan penghasilan lebih rendah',
    },
    au_small_business: {
      title: 'Kredit pajak usaha kecil',
      allowed: 'Sebagian dari pajak atas laba usaha Anda',
    },
    au_zone: {
      title: 'Kredit pajak zona',
      allowed:
        'Tempat tinggal tetap Anda di zona terpencil\nATO menambah lebih banyak untuk tanggungan',
    },
    au_home: {
      title: 'Bekerja dari rumah',
      allowed:
        'Tarif per jam ATO mencakup listrik, internet, telepon, dan alat tulis\nCatatan jam kerja Anda dan satu tagihan untuk tiap biaya',
      not_allowed: 'Sewa dan bunga KPR\nTelepon atau internet yang diklaim dua kali',
    },
    au_car: {
      title: 'Mobil untuk kerja',
      allowed:
        'Mengemudi ke klien atau antara dua pekerjaan, hingga 5.000 km per mobil\nLebih banyak dengan buku catatan perjalanan, sesuai biaya mobil yang sebenarnya',
      not_allowed: 'Dari rumah ke tempat kerja\nMobil yang disediakan pemberi kerja',
    },
    au_travel: {
      title: 'Perjalanan kerja',
      allowed:
        'Tiket pesawat, taksi, dan tol untuk pekerjaan\nHotel dan makan dalam perjalanan menginap',
      not_allowed: 'Perjalanan pulang pergi ke tempat kerja\nYang dibayar kembali pemberi kerja',
    },
    au_clothing: {
      title: 'Pakaian kerja & cuci',
      allowed: 'Seragam berlogo, sepatu keselamatan, dan pakaian pelindung\nBiaya mencucinya',
      not_allowed: 'Setelan jas dan celana hitam polos',
    },
    au_study: {
      title: 'Kursus untuk pekerjaan Anda',
      allowed: 'Biaya kursus dan buku teks untuk pekerjaan Anda saat ini',
      not_allowed: 'Jumlah HECS-HELP dan cicilan pinjaman\nStudi untuk karier baru',
    },
    au_tools: {
      title: 'Perkakas, telepon & biaya lain',
      allowed:
        'Perkakas dan peralatan, untuk bagian yang Anda pakai di tempat kerja\nBarang yang lebih mahal sedikit demi sedikit tiap tahun',
      not_allowed: 'Apa pun yang dibayar pemberi kerja\nPenitipan anak dan denda',
    },
    au_union: {
      title: 'Iuran serikat & profesi',
      allowed:
        'Iuran serikat pekerja dan keanggotaan profesi\nDihitung di luar pengurangan standar',
      not_allowed: 'Iuran klub sosial',
    },
    au_tax_agent: {
      title: 'Agen pajak',
      allowed: 'Biaya agen terdaftar\nPerangkat lunak pajak',
      not_allowed: 'Denda dan bunga ATO',
    },
    au_super: {
      title: 'Super pribadi',
      allowed:
        'Pembayaran dari rekening bank Anda ke dana Anda sendiri\nDana sudah mengonfirmasi pemberitahuan niat Anda\nDi atas $250.000 penghasilan dan super sekaligus, tambahan 15% ditagih terpisah',
      not_allowed:
        'Salary sacrifice dan bagian pemberi kerja\nMulai usia 67 tahun, kecuali Anda bekerja 40 jam dalam 30 hari; mulai 75 tahun, tidak bisa sama sekali',
    },
    au_income_protection: {
      title: 'Perlindungan penghasilan',
      allowed: 'Perlindungan yang menggantikan gaji Anda saat tidak bisa bekerja',
      not_allowed: 'Perlindungan jiwa atau trauma\nPremi yang dibayar di dalam super',
    },
    au_investment_costs: {
      title: 'Biaya investasi',
      allowed: 'Bunga pinjaman untuk membeli saham\nBiaya pengelolaan rekening',
      not_allowed: 'Biaya rencana investasi pertama',
    },
    au_donations: {
      title: 'Donasi',
      allowed: 'Lembaga amal berstatus DGR\nDonasi lewat tempat kerja',
      not_allowed: 'Tiket undian dan crowdfunding\nPemberian kepada keluarga',
    },
    au_political: {
      title: 'Donasi politik',
      allowed:
        'Donasi dan iuran keanggotaan ke partai terdaftar, hingga $1.500\nDonasi ke calon independen, hingga $1.500',
      not_allowed: 'Donasi dari usaha',
    },
    au_spouse_super: {
      title: 'Super untuk pasangan',
      allowed: 'Setoran Anda sendiri setelah pajak ke dana pasangan',
      not_allowed: 'Pembagian iuran yang sudah Anda setor',
    },
    au_benefits: {
      title: 'Tunjangan pemerintah',
      allowed: 'JobSeeker, Youth Allowance, atau Austudy, juga di penghasilan lain Anda',
      not_allowed: 'Age Pension dan tunjangan keluarga',
    },
    au_private_health: {
      title: 'Asuransi kesehatan swasta',
      allowed: 'Premi rawat inap atau tambahan yang Anda bayar tanpa potongan rebat',
      not_allowed:
        'Premi yang sudah diturunkan perusahaan asuransi Anda\nBeban seumur hidup dan tagihan medis',
    },
    au_franking: {
      title: 'Kredit franking',
      allowed: 'Kredit pada laporan dividen Anda, juga di penghasilan lain Anda',
      not_allowed:
        'Saham yang ditahan kurang dari 45 hari, begitu kredit Anda mencapai $5.000 setahun',
    },
    ca_basic: {
      title: 'Jumlah pribadi dasar',
      allowed: 'Semua orang, semakin kecil pada penghasilan tinggi',
    },
    ca_employment: {
      title: 'Jumlah pekerjaan Kanada',
      allowed: 'Semua yang bekerja',
    },
    ca_contributions: {
      title: 'CPP & EI',
      allowed: 'Bagian dasar iuran Anda, di T4 Anda',
    },
    ca_cpp: {
      title: 'Peningkatan CPP',
      allowed: 'Bagian tambahan dari iuran CPP Anda',
    },
    ca_spouse: {
      title: 'Jumlah pasangan',
      allowed: 'Pasangan dengan penghasilan kecil atau tanpa penghasilan',
    },
    ca_eligible: {
      title: 'Tanggungan yang memenuhi syarat',
      allowed: 'Satu anak yang tinggal bersama Anda, jika Anda tidak punya pasangan',
    },
    ca_age: {
      title: 'Jumlah usia',
      allowed: 'Usia 65 tahun ke atas, semakin kecil jika penghasilan naik',
    },
    ca_pension: {
      title: 'Jumlah pensiun',
      allowed: 'Pensiun swasta atau pembayaran RRIF',
    },
    ca_disability: {
      title: 'Jumlah disabilitas',
      allowed: 'Siapa pun dengan T2201 yang disetujui, dan bagian yang dilimpahkan anak',
    },
    ca_manitoba: {
      title: 'Tunjangan keluarga Manitoba',
      allowed: 'Anda, pasangan, dan anak Anda, berkurang seiring penghasilan naik',
    },
    ca_saskatchewan: {
      title: 'Jumlah keluarga Saskatchewan',
      allowed: 'Setiap anak di bawah 18 tahun\nAnda, mulai usia 65 tahun',
    },
    ca_home_buyers: {
      title: 'Jumlah pembeli rumah',
      allowed:
        'Rumah pertama Anda, pada tahun Anda membelinya\nSatu jumlah untuk rumah itu, dibagi semua pembelinya',
    },
    ca_workers_benefit: {
      title: 'Tunjangan pekerja',
      allowed:
        'Gaji atau laba lebih rendah, mulai usia 19 tahun\nDibayarkan walaupun Anda tidak berutang pajak',
    },
    ca_rrsp: {
      title: 'RRSP',
      allowed:
        'RRSP Anda sendiri atau RRSP pasangan\nSetoran dalam 60 hari pertama tahun depan juga dihitung',
      not_allowed: 'Setoran TFSA\nCicilan Home Buyers’ Plan',
    },
    ca_fhsa: {
      title: 'Rekening tabungan rumah pertama',
      allowed: 'Setoran ke FHSA Anda sendiri sampai 31 Desember',
      not_allowed: 'Pemindahan dari RRSP',
    },
    ca_child_care: {
      title: 'Penitipan anak',
      allowed:
        'Penitipan anak, pengasuh, atau kamp harian agar Anda bisa bekerja\nDiklaim oleh pasangan yang berpenghasilan lebih kecil',
      not_allowed:
        'Biaya sekolah dan les olahraga\nKerabat di bawah 18 tahun sebagai pengasuh\nPengasuhan anak berusia 17 tahun',
    },
    ca_union: {
      title: 'Iuran serikat & profesi',
      allowed: 'Iuran tahunan, di kotak 44 T4 Anda atau pada kwitansi',
      not_allowed: 'Biaya pendaftaran dan lisensi',
    },
    ca_home_office: {
      title: 'Kantor di rumah',
      allowed:
        'Bagian kerja dari sewa, listrik, pemanas, dan internet\nPemberi kerja Anda menandatangani T2200',
      not_allowed: 'Bunga KPR\nPerabot',
    },
    ca_moving: {
      title: 'Pindah karena pekerjaan',
      allowed:
        'Rumah baru yang paling sedikit 40 km lebih dekat ke pekerjaan baru atau kuliah penuh waktu',
      not_allowed: 'Yang dibayar kembali pemberi kerja',
    },
    ca_investment_costs: {
      title: 'Biaya investasi',
      allowed:
        'Bunga atas uang yang dipinjam untuk menghasilkan penghasilan\nBiaya pada rekening kena pajak',
      not_allowed:
        'Biaya RRSP, FHSA, atau TFSA\nKomisi perdagangan\nPinjaman untuk sesuatu yang hanya bisa menghasilkan keuntungan modal',
    },
    ca_medical: {
      title: 'Biaya medis',
      allowed:
        'Dokter gigi, resep, kacamata, dan premi kesehatan swasta\nSetiap 12 bulan yang berakhir pada tahun itu',
      not_allowed: 'Pusat kebugaran dan vitamin\nYang dibayar kembali program asuransi',
    },
    ca_training: {
      title: 'Kredit pelatihan Kanada',
      allowed:
        'Setengah dari biaya kursus Anda, hingga batas pada pemberitahuan penilaian Anda\nMasukkan juga biayanya di Uang kuliah',
      not_allowed: 'Siapa pun di bawah 26 atau di atas 65 tahun',
    },
    ca_tuition: {
      title: 'Uang kuliah',
      allowed: 'Biaya pada T2202 Anda, atau pada surat keterangan dari luar negeri',
      not_allowed: 'Buku dan tempat tinggal\nYang dibayar pemberi kerja',
    },
    ca_student_loan: {
      title: 'Bunga pinjaman kuliah',
      allowed: 'Bunga pinjaman kuliah pemerintah',
      not_allowed: 'Pinjaman bank dan jalur kredit\nCicilan pokok pinjaman',
    },
    ca_accessibility: {
      title: 'Aksesibilitas rumah',
      allowed: 'Ramp, pegangan tangan, dan kamar mandi tanpa ambang',
      not_allowed: 'Perbaikan dan peralatan\nBiaya yang juga Anda klaim sebagai biaya medis',
    },
    ca_dividends: {
      title: 'Kredit pajak dividen',
      allowed:
        'Kredit federal pada T5 Anda (kotak 12 dan 26)\nProvinsi Anda juga memberi kredit, tidak dihitung di sini',
      not_allowed: 'Dividen luar negeri',
    },
    ca_educator: {
      title: 'Perlengkapan sekolah',
      allowed:
        'Perlengkapan yang dibayar sendiri oleh guru atau pendidik anak usia dini\nKomputer atau printer yang tidak disediakan sekolah',
      not_allowed: 'Perabot\nYang dibayar kembali sekolah',
    },
    ca_support_worker: {
      title: 'Kredit pekerja pendamping',
      allowed:
        'Gaji yang oleh pemberi kerja Anda dinyatakan sebagai pekerjaan pendampingan pribadi',
      not_allowed: 'Gaji dari pekerjaan lain',
    },
    ca_donations: {
      title: 'Donasi',
      allowed: 'Lembaga amal terdaftar, dengan kwitansi resmi',
      not_allowed: 'Pemberian kepada perorangan\nTiket undian',
    },
    ca_political: {
      title: 'Donasi politik',
      allowed: 'Partai dan calon federal, dengan kwitansi resmi',
      not_allowed: 'Partai provinsi, yang punya kredit tersendiri',
    },
    de_work_lump: {
      title: 'Pengurangan tetap karyawan',
      allowed: 'Semua penerima gaji, dikurangi biaya kerja yang Anda klaim',
    },
    de_special_lump: {
      title: 'Pengurangan tetap biaya khusus',
      allowed: 'Semua orang yang tidak punya donasi, penitipan anak, atau biaya serupa',
    },
    de_single_parent: {
      title: 'Keringanan orang tua tunggal',
      allowed: 'Tidak ada orang dewasa lain di rumah\nLebih besar untuk tiap anak berikutnya',
    },
    de_disability: {
      title: 'Pengurangan tetap disabilitas',
      allowed: 'Menurut tingkat pada surat keputusan Anda, sebagai pengganti biaya perawatan nyata',
    },
    de_carer: {
      title: 'Pengurangan tetap perawat keluarga',
      allowed: 'Perawatan di rumah tanpa bayaran, menurut tingkat perawatan',
    },
    de_students: {
      title: 'Anak yang sedang menempuh pendidikan',
      allowed: 'Anak dewasa yang sedang menempuh pendidikan dan tinggal terpisah dari rumah',
    },
    de_children: {
      title: 'Pengurangan anak',
      allowed:
        'Dihitung jika lebih menguntungkan daripada tunjangan anak, yang kemudian diperhitungkan kembali',
    },
    de_commute: {
      title: 'Perjalanan ke tempat kerja',
      allowed:
        'Satu arah ke tempat kerja, untuk tiap kilometer penuh dan hari kerja di kantor\nDengan mobil sendiri tanpa batas; dengan kereta, bus, atau sepeda hingga €4.500, atau tiketnya jika lebih mahal',
      not_allowed: 'Perjalanan pulang\nHari-hari di rumah',
    },
    de_home_office: {
      title: 'Bekerja dari rumah',
      allowed: 'Hari-hari Anda sebagian besar bekerja di rumah, menurut daftar',
      not_allowed: 'Hari-hari Anda juga ke kantor, kecuali Anda tidak punya meja di sana',
    },
    de_work_costs: {
      title: 'Peralatan & kursus kerja',
      allowed: 'Laptop, kursus, lamaran kerja, dan perjalanan dinas',
      not_allowed: 'Pakaian sehari-hari\nYang dibayar kembali pemberi kerja',
    },
    de_second_home: {
      title: 'Rumah kedua untuk kerja',
      allowed: 'Sewa dan biaya, hingga €1.000 sebulan\nSatu perjalanan pulang seminggu',
      not_allowed: 'Rumah utama bersama orang tua yang biayanya tidak Anda tanggung bersama',
    },
    de_union: {
      title: 'Iuran serikat pekerja',
      allowed: 'Iuran serikat pekerja, di luar pengurangan tetap',
      not_allowed: 'Asosiasi profesi: itu termasuk biaya kerja',
    },
    de_pension: {
      title: 'Iuran pensiun negara',
      allowed: 'Bagian Anda sendiri, baris 23 pada surat keterangan Anda',
      not_allowed: 'Bagian pemberi kerja',
    },
    de_basisrente: {
      title: 'Basisrente (Rürup)',
      allowed: 'Setoran Anda ke pensiun dasar bersertifikat',
      not_allowed: 'Program pensiun swasta biasa',
    },
    de_health: {
      title: 'Asuransi kesehatan',
      allowed:
        'Pertanggungan wajib, baris 25\nPertanggungan swasta dasar, dikurangi bagian pemberi kerja',
      not_allowed: 'Tambahan seperti kamar pribadi',
    },
    de_care: {
      title: 'Asuransi perawatan',
      allowed: 'Bagian Anda sendiri, baris 26 pada surat keterangan Anda',
      not_allowed: 'Bagian pemberi kerja',
    },
    de_insurance: {
      title: 'Asuransi lainnya',
      allowed:
        'Asuransi pengangguran (baris 27)\nAsuransi tanggung gugat, kecelakaan, disabilitas, dan jiwa berjangka',
      not_allowed: 'Asuransi isi rumah, bantuan hukum, dan kasko mobil',
    },
    de_church_tax: {
      title: 'Pajak gereja yang dibayar',
      allowed: 'Yang Anda bayar pada tahun itu, dikurangi pengembalian',
      not_allowed: 'Pajak gereja atas investasi yang dikenai tarif flat',
    },
    de_childcare: {
      title: 'Penitipan anak',
      allowed: 'Penitipan anak, pengasuh, atau asuhan sepulang sekolah, dibayar lewat transfer',
      not_allowed: 'Makan, les, dan olahraga\nTunai',
    },
    de_school: {
      title: 'Uang sekolah',
      allowed: 'Sekolah swasta yang diakui di UE atau EEA',
      not_allowed: 'Asrama dan makan\nUniversitas',
    },
    de_first_training: {
      title: 'Gelar atau pelatihan pertama',
      allowed: 'Biaya, bahan, dan perjalanan untuk pelatihan pertama Anda',
      not_allowed: 'Pelatihan berikutnya: itu termasuk biaya kerja',
    },
    de_medical: {
      title: 'Biaya medis',
      allowed:
        'Dokter gigi, obat resep, kacamata, dan panti perawatan\nTetap €900 untuk perjalanan dengan derajat 80, atau 70 dengan tanda G; €4.500 dengan aG, H, Bl, atau TBl',
      not_allowed: 'Yang dibayar asuransi Anda\nMakanan diet dan biaya perceraian',
    },
    de_support: {
      title: 'Nafkah untuk kerabat',
      allowed: 'Transfer bank kepada orang tua atau anak dewasa yang membutuhkan',
      not_allowed:
        'Anak yang Anda terima tunjangan anaknya\nBagian penghasilan mereka sendiri di atas €624',
    },
    de_household: {
      title: 'Bantuan di rumah',
      allowed: 'Tukang bersih-bersih, tukang kebun, atau perawat, dibayar lewat transfer',
      not_allowed: 'Bahan\nTunai\nPekerja bantu mini-job, lebih dari €2.550 setahun',
    },
    de_craftsmen: {
      title: 'Tukang',
      allowed: 'Upah dan perjalanan untuk pekerjaan di rumah Anda',
      not_allowed: 'Bahan dan bangunan baru\nPekerjaan dengan subsidi pemerintah',
    },
    de_energy: {
      title: 'Renovasi energi',
      allowed:
        'Seluruh biaya isolasi, jendela, atau pemanas: masukkan lagi setiap tahun selama tiga tahun, enam per tujuh darinya pada tahun ketiga, paling banyak €171.428\nRumah Anda sendiri, berusia lebih dari 10 tahun',
      not_allowed: 'Rumah yang Anda sewakan\nPekerjaan dengan subsidi pemerintah',
    },
    de_energy_2027: {
      title: 'Renovasi energi',
      allowed:
        'Seluruh biaya isolasi, jendela, atau pemanas: masukkan lagi setiap tahun selama tiga tahun\nRumah Anda sendiri, berusia lebih dari 10 tahun',
      not_allowed: 'Rumah yang Anda sewakan\nPekerjaan dengan subsidi pemerintah',
    },
    de_donations: {
      title: 'Donasi',
      allowed: 'Lembaga amal, gereja, dan yayasan',
      not_allowed: 'Iuran klub olahraga\nTiket lotre',
    },
    de_party: {
      title: 'Donasi ke partai',
      allowed: 'Donasi dan iuran ke partai politik',
      not_allowed: 'Partai yang dikecualikan dari pendanaan negara',
    },
    fr_ten: {
      title: 'Sepuluh persen untuk biaya kerja',
      allowed: 'Semua penerima gaji, masing-masing sendiri',
    },
    fr_pension_ten: {
      title: 'Sepuluh persen untuk pensiun',
      allowed: 'Pensiun dan tunjangan nafkah yang Anda terima',
    },
    fr_elder: {
      title: 'Usia di atas 65 tahun atau disabilitas',
      allowed: 'Masing-masing dari Anda, dengan penghasilan sederhana',
    },
    fr_family: {
      title: 'Kuosien keluarga',
      allowed:
        'Setengah bagian untuk tiap dari dua anak pertama, lalu satu bagian penuh\nLebih besar untuk disabilitas, atau membesarkan anak sendirian',
    },
    fr_rebate: {
      title: 'Keringanan pajak rendah',
      allowed: 'Semua orang yang pajaknya rendah (décote)',
    },
    fr_real_costs: {
      title: 'Biaya kerja sebenarnya',
      allowed:
        'Perjalanan pulang pergi ke tempat kerja, menurut tabel resmi\nMakan di luar rumah, pakaian kerja, dan kursus',
      not_allowed: 'Lebih dari 40 km tiap arah tanpa alasan\nYang dibayar kembali pemberi kerja',
    },
    fr_home_help: {
      title: 'Bantuan di rumah',
      allowed: 'Pembersihan, les, atau penitipan anak di rumah Anda',
      not_allowed:
        'Tunai\nKredit yang sudah dipotong dari tagihan Anda\nLebih dari €5.000 untuk berkebun, €3.000 untuk bantuan TI, atau €500 untuk perbaikan kecil',
    },
    fr_childcare: {
      title: 'Penitipan anak di luar rumah',
      allowed: 'Penitipan, pengasuh terdaftar, atau asuhan sepulang sekolah',
      not_allowed: 'Makan\nAnak berusia 6 tahun ke atas pada 1 Januari',
    },
    fr_plan: {
      title: 'Dana pensiun (PER)',
      allowed: 'Setoran sukarela Anda sendiri',
      not_allowed: 'Setoran mulai usia 70 tahun\nSetoran yang Anda pilih untuk tidak dikurangkan',
    },
    fr_maintenance: {
      title: 'Tunjangan nafkah',
      allowed:
        'Anak yang tinggal bersama orang tua lainnya\nOrang tua yang membutuhkan, atau mantan pasangan berdasarkan putusan',
      not_allowed: 'Hak asuh bersama\nBiaya kunjungan',
    },
    fr_adult_child: {
      title: 'Nafkah untuk anak dewasa',
      allowed: 'Sewa, makan, dan transfer kepada anak yang membutuhkan',
      not_allowed: 'Anak yang ada di SPT Anda sendiri',
    },
    fr_union: {
      title: 'Iuran serikat pekerja',
      allowed:
        'Serikat karyawan dan pensiunan, hingga 1% dari gaji atau pensiun anggota itu sendiri',
      not_allowed: 'Iuran yang sudah Anda hitung dalam biaya kerja riil',
    },
    fr_sme: {
      title: 'Saham perusahaan kecil',
      allowed: 'Saham baru perusahaan tidak tercatat, dibeli dengan uang tunai',
      not_allowed: 'Saham tercatat\nSaham yang dijual lagi dalam lima tahun',
    },
    fr_gifts_aid: {
      title: 'Donasi ke lembaga bantuan',
      allowed:
        'Makan, perawatan, atau tempat tinggal gratis untuk orang yang membutuhkan\nBantuan untuk korban kekerasan dalam rumah tangga',
      not_allowed: 'Donasi yang Anda dapat imbalannya',
    },
    fr_gifts: {
      title: 'Donasi lainnya',
      allowed: 'Penelitian, seni, olahraga, agama, dan lembaga amal lainnya',
      not_allowed: 'Pembelian dan tiket undian',
    },
    fr_party: {
      title: 'Partai politik',
      allowed: 'Iuran keanggotaan dan donasi lewat kartu atau transfer',
      not_allowed: 'Tunai',
    },
    fr_care_home: {
      title: 'Panti perawatan',
      allowed: 'Biaya tempat tinggal dan perawatan orang yang ada di SPT Anda',
      not_allowed: 'Perawatan medis\nTagihan orang tua: itu termasuk nafkah',
    },
    nl_general: {
      title: 'Kredit pajak umum',
      allowed: 'Semua orang, semakin kecil jika penghasilan naik',
    },
    nl_labour: {
      title: 'Kredit pajak kerja',
      allowed: 'Siapa pun yang bergaji atau berlaba',
    },
    nl_parent: {
      title: 'Kredit orang tua bekerja',
      allowed: 'Anak di bawah 12 tahun di rumah\nHanya pasangan yang berpenghasilan lebih kecil',
    },
    nl_elderly: {
      title: 'Kredit pajak lansia',
      allowed: 'Usia pensiun negara, semakin kecil pada penghasilan lebih tinggi',
    },
    nl_elderly_single: {
      title: 'Kredit lansia lajang',
      allowed: 'Siapa pun dengan pensiun negara untuk orang lajang',
    },
    nl_self_employed: {
      title: 'Pengurangan wiraswasta',
      allowed: '1.225 jam atau lebih di usaha Anda\nLebih besar untuk pemula',
    },
    nl_small_business: {
      title: 'Pembebasan usaha kecil',
      allowed: 'Sebagian dari setiap laba usaha',
    },
    nl_mortgage: {
      title: 'Bunga KPR',
      allowed:
        'Bunga pinjaman untuk rumah yang Anda tempati, paling lama 30 tahun\nPinjaman sejak 2013 hanya jika Anda melunasinya tiap bulan\nNotaris, penilaian, dan konsultasi untuk pinjaman',
      not_allowed: 'Cicilan pokok pinjaman\nTagihan agen properti dan renovasi',
    },
    nl_commute: {
      title: 'Angkutan umum ke tempat kerja',
      allowed:
        'Jumlah dalam tabel perjalanan untuk jarak dan hari Anda, dikurangi yang dibayar pemberi kerja',
      not_allowed: 'Mobil atau sepeda\nKurang dari 10 km tiap arah',
    },
    nl_annuity: {
      title: 'Pensiun swasta (lijfrente)',
      allowed: 'Setoran ke rekening atau polis anuitas, dalam batas ruang anuitas Anda',
      not_allowed: 'Iuran pensiun lewat pemberi kerja\nTabungan biasa',
    },
    nl_disability: {
      title: 'Asuransi disabilitas',
      allowed: 'Pertanggungan swasta yang membayar penghasilan berkala',
      not_allowed: 'Pertanggungan yang membayar satu jumlah sekaligus\nPremi lewat pemberi kerja',
    },
    nl_medical: {
      title: 'Dokter & dokter gigi',
      allowed: 'Perawatan yang tidak ditanggung asuransi kesehatan Anda',
      not_allowed:
        'Premi asuransi kesehatan dan risiko sendiri (eigen risico)\nYang seharusnya bisa dibayar kembali',
    },
    nl_medicine: {
      title: 'Obat, alat bantu & transportasi',
      allowed:
        'Obat resep, alat bantu dengar, dan perjalanan ke dokter\nJumlah tetap untuk diet dengan resep\nBantuan di rumah karena sakit, dengan faktur; di atas penghasilan sekitar €40.000, hanya bagian yang melebihi 1 sampai 3% dari penghasilan itu',
      not_allowed: 'Kacamata, kursi roda, dan skuter mobilitas\nPremi asuransi kesehatan',
    },
    nl_gifts: {
      title: 'Donasi sekali',
      allowed:
        'Transfer ke lembaga amal berstatus ANBI\nANBI budaya dihitung 1,25 kali: masukkan sebesar itu, tambahannya hingga €1.250',
      not_allowed: 'Tunai dan tiket lotre',
    },
    nl_gifts_periodic: {
      title: 'Donasi dengan akta',
      allowed:
        'Jumlah sama tiap tahun selama minimal lima tahun, dengan perjanjian tertulis dengan ANBI atau klub beranggota 25 orang atau lebih',
      not_allowed: 'Donasi sebelum Anda menandatangani',
    },
    nl_alimony: {
      title: 'Nafkah mantan pasangan',
      allowed: 'Pembayaran kepada mantan pasangan',
      not_allowed: 'Nafkah anak\nBiaya pengacara',
    },
    nl_weekend_care: {
      title: 'Perawatan di rumah untuk kerabat penyandang disabilitas',
      allowed:
        'Hari-hari saat anak, saudara kandung, atau orang di bawah perwalian Anda yang berusia 21 tahun atau lebih pulang ke rumah dari sebuah lembaga\nMenjemput dan mengantar mereka dengan mobil, €0,25 per km',
      not_allowed: 'Biaya yang sudah dibayar kembali',
    },
    es_savings: {
      title: 'Bunga, dividen & laba',
      allowed: 'Dikenai pajak dengan tarif tersendiri',
      not_allowed: 'Kerugian yang belum Anda perhitungkan',
    },
    es_flat_costs: {
      title: 'Biaya kerja tetap',
      allowed: 'Semua penerima gaji\nLebih besar jika disabilitas',
    },
    es_work_cut: {
      title: 'Pengurangan untuk gaji rendah',
      allowed: 'Gaji lebih rendah, tanpa banyak penghasilan lain',
    },
    es_joint: {
      title: 'SPT bersama',
      allowed: 'Pasangan, atau orang tua tunggal dengan anak',
    },
    es_minimum: {
      title: 'Minimum pribadi dan keluarga',
      allowed:
        'Anda, anak, dan orang tua di rumah\nLebih besar mulai usia 65 tahun, atau dengan disabilitas',
    },
    es_low_wage: {
      title: 'Kredit upah rendah',
      allowed: 'Gaji sekitar upah minimum',
    },
    es_maternity: {
      title: 'Kredit ibu',
      allowed: 'Setiap anak di bawah 3 tahun\nDibayarkan walaupun Anda tidak berutang pajak',
    },
    es_large_family: {
      title: 'Kredit keluarga besar',
      allowed:
        'Keluarga dengan gelar resmi, selama Anda bekerja atau menerima tunjangan\nMasing-masing separuh jika kedua orang tua mengklaim\nDibayarkan walaupun Anda tidak berutang pajak',
    },
    es_social: {
      title: 'Jaminan sosial',
      allowed: 'Iuran Anda sendiri, pada surat keterangan Anda',
      not_allowed: 'Iuran pemberi kerja',
    },
    es_union: {
      title: 'Iuran serikat pekerja',
      allowed: 'Keanggotaan serikat pekerja',
      not_allowed: 'Iuran ke partai politik',
    },
    es_college: {
      title: 'Iuran asosiasi profesi',
      allowed: 'Iuran yang diwajibkan pekerjaan Anda',
      not_allowed: 'Perkumpulan sukarela dan kursus',
    },
    es_legal: {
      title: 'Biaya hukum melawan pemberi kerja',
      allowed: 'Pengacara untuk pemecatan atau tuntutan upah',
      not_allowed: 'Perceraian dan perkara pribadi lainnya',
    },
    es_pension: {
      title: 'Dana pensiun',
      allowed: 'Setoran Anda sendiri ke dana pensiun atau PPA',
      not_allowed: 'Asuransi jiwa atau tabungan biasa',
    },
    es_company_plan: {
      title: 'Dana pensiun perusahaan',
      allowed:
        'Iuran Anda di dana perusahaan, dan bagian pemberi kerja jika gaji Anda memasukkannya',
      not_allowed: 'Lebih dari iuran Anda',
    },
    es_maintenance: {
      title: 'Nafkah untuk mantan pasangan',
      allowed: 'Pembayaran yang ditetapkan pengadilan',
      not_allowed: 'Nafkah anak\nPembayaran sukarela',
    },
    es_rent: {
      title: 'Sewa rumah',
      allowed: 'Rumah yang Anda tempati, dengan kontrak\nTransfer sebagai bukti',
      not_allowed:
        'Rumah kedua atau rumah liburan\nJika keluarga Anda punya rumah dalam jarak 50 km',
    },
    es_insulation: {
      title: 'Pekerjaan isolasi',
      allowed:
        'Pekerjaan yang mengurangi kebutuhan pemanas dan pendingin\nSertifikat energi sebelum dan sesudah',
      not_allowed: 'Tunai\nBoiler berbahan bakar fosil',
    },
    es_energy: {
      title: 'Renovasi energi',
      allowed:
        'Pekerjaan yang menurunkan pemakaian energi sebesar 30%, atau mencapai kelas A atau B',
      not_allowed: 'Tunai\nPekerjaan yang juga diklaim sebagai isolasi',
    },
    es_building: {
      title: 'Renovasi gedung',
      allowed: 'Bagian Anda dari pekerjaan energi untuk seluruh gedung',
      not_allowed: 'Tunai\nPekerjaan hanya di apartemen Anda sendiri',
    },
    es_solar: {
      title: 'Panel surya',
      allowed: 'Panel di rumah Anda sendiri, dan baterai yang dipasang bersamanya',
      not_allowed: 'Instalasi yang juga diklaim sebagai pekerjaan energi',
    },
    es_solar_building: {
      title: 'Panel surya bersama',
      allowed: 'Bagian Anda atas panel yang dipasang gedung Anda untuk hunian di dalamnya',
      not_allowed: 'Instalasi yang juga diklaim sebagai pekerjaan energi',
    },
    es_electric_car: {
      title: 'Mobil listrik',
      allowed:
        'Mobil listrik atau plug-in baru untuk keperluan pribadi, yang dibeli atau dibayar seperempatnya paling lambat akhir 2026',
      not_allowed: 'Mobil bekas dan mobil perusahaan',
    },
    es_charger: {
      title: 'Titik pengisian daya',
      allowed: 'Pengisi daya di rumah, dengan faktur pemasang',
      not_allowed: 'Pengisi daya untuk usaha',
    },
    es_startup: {
      title: 'Saham perusahaan rintisan',
      allowed: 'Saham baru perusahaan muda yang tidak tercatat',
      not_allowed: 'Saham tercatat\nKepemilikan keluarga di atas 40%',
    },
    es_old_mortgage: {
      title: 'Rumah dibeli sebelum 2013',
      allowed: 'Cicilan, bunga, dan asuransi terkait',
      not_allowed: 'Rumah yang dibeli mulai 2013\nJika Anda tidak pernah mengklaimnya sebelum 2013',
    },
    es_donations: {
      title: 'Donasi',
      allowed: 'Lembaga amal, yayasan, dan universitas',
      not_allowed: 'Pemberian atau crowdfunding untuk perorangan',
    },
    es_party: {
      title: 'Keanggotaan partai',
      allowed: 'Iuran keanggotaan partai politik',
      not_allowed: 'Iuran serikat pekerja',
    },
    es_regional: {
      title: 'Kredit daerah',
      allowed:
        'Kredit daerah Anda yang memenuhi syarat, seperti sewa untuk kaum muda, penitipan anak, buku sekolah, atau kelahiran',
      not_allowed: 'Kredit daerah lain',
    },
    es_nursery: {
      title: 'Penitipan anak',
      allowed: 'Pendaftaran, kehadiran, dan makan di pusat berizin',
      not_allowed: 'Yang dibayar voucher atau beasiswa\nBulan yang hanya dihadiri sebagian',
    },
    it_work: {
      title: 'Kredit untuk kerja atau pensiun',
      allowed: 'Semua yang bergaji, berpensiun, atau berusaha, semakin kecil jika penghasilan naik',
    },
    it_wedge: {
      title: 'Kredit tambahan karyawan',
      allowed: 'Karyawan berpenghasilan menengah',
    },
    it_spouse: {
      title: 'Pasangan',
      allowed: 'Suami, istri, atau pasangan sipil berpenghasilan kecil',
    },
    it_children: {
      title: 'Anak usia 21 sampai 29 tahun',
      allowed:
        'Anak berpenghasilan kecil\nUntuk yang lebih muda, INPS membayar tunjangan keluarga sebagai gantinya',
    },
    it_parents: {
      title: 'Orang tua di rumah',
      allowed: 'Orang tua dan kakek-nenek berpenghasilan kecil yang tinggal bersama Anda',
    },
    it_tenant: {
      title: 'Kredit penyewa',
      allowed:
        'Kontrak sewa terdaftar untuk rumah utama Anda\nDibayarkan walaupun Anda tidak berutang pajak',
    },
    it_medical: {
      title: 'Biaya medis',
      allowed:
        'Kunjungan, tes, dokter gigi, dan obat dengan kode pajak Anda di kwitansi\nKeluarga yang Anda tanggung juga',
      not_allowed:
        'Biaya menginap di panti perawatan\nYang dibayar kembali dana kesehatan dari tempat kerja Anda',
    },
    it_mortgage: {
      title: 'Bunga KPR',
      allowed:
        'Bunga dan biaya notaris pinjaman untuk rumah utama Anda, bagian Anda jika meminjam bersama\nRumah yang Anda tempati dalam setahun setelah membelinya',
      not_allowed: 'Rumah kedua\nBiaya notaris untuk pembelian',
    },
    it_renovation: {
      title: 'Renovasi, rumah utama',
      allowed:
        'Seluruh biaya pekerjaan: masukkan lagi di tiap tahun dari sepuluh tahun\nDibayar dengan transfer khusus (bonifico parlante)',
      not_allowed: 'Perawatan biasa apartemen Anda sendiri\nTunai dan kartu',
    },
    it_renovation_other: {
      title: 'Renovasi, rumah lain',
      allowed: 'Seluruh biaya pekerjaan: masukkan lagi di tiap tahun dari sepuluh tahun',
      not_allowed: 'Perawatan biasa apartemen Anda sendiri\nTunai dan kartu',
    },
    it_furniture: {
      title: 'Perabot & peralatan rumah',
      allowed:
        'Dibeli untuk rumah yang Anda renovasi: masukkan lagi seluruh biayanya di tiap tahun dari sepuluh tahun',
      not_allowed: 'Tanpa renovasi\nTunai\nPeralatan besar yang dibeli mulai 2027',
    },
    it_furniture_old: {
      title: 'Perabot yang dibeli sebelum 2024',
      allowed:
        'Untuk rumah yang Anda renovasi: masukkan lagi seluruh biayanya di tiap tahun dari sepuluh tahun\nHingga €8.000 pada 2023, €10.000 pada 2022, €16.000 pada 2021, dan €10.000 sebelumnya',
      not_allowed: 'Tanpa renovasi\nTunai',
    },
    it_school: {
      title: 'Sekolah',
      allowed: 'Biaya, kantin, perjalanan, dan bus sekolah, dari penitipan anak sampai SMA',
      not_allowed: 'Penitipan bayi\nBuku dan alat tulis',
    },
    it_creche: {
      title: 'Penitipan bayi',
      allowed: 'Biaya untuk anak di bawah 3 tahun',
      not_allowed: 'Tahun saat INPS membayar bonus penitipan bayi',
    },
    it_sport: {
      title: 'Olahraga anak',
      allowed: 'Klub, pusat kebugaran, atau kolam renang untuk anak usia 5 sampai 18 tahun',
      not_allowed: 'Pakaian dan peralatan\nOlahraga untuk orang dewasa',
    },
    it_university: {
      title: 'Universitas',
      allowed:
        'Biaya universitas negeri\nUniversitas swasta, hingga jumlah tahunan untuk jurusannya',
      not_allowed: 'Sewa dan buku',
    },
    it_student_rent: {
      title: 'Sewa mahasiswa',
      allowed:
        'Kontrak sewa untuk mahasiswa di universitas yang berjarak lebih dari 100 km, di provinsi lain',
      not_allowed: 'Uang jaminan, biaya gedung, dan biaya agen',
    },
    it_transport: {
      title: 'Kartu angkutan',
      allowed: 'Kartu bulanan dan tahunan, juga untuk keluarga',
      not_allowed: 'Tiket sekali jalan',
    },
    it_insurance: {
      title: 'Asuransi jiwa & kecelakaan',
      allowed: 'Pertanggungan untuk kematian atau disabilitas permanen',
      not_allowed: 'Asuransi mobil\nPolis tabungan',
    },
    it_vet: {
      title: 'Dokter hewan',
      allowed: 'Kunjungan, operasi, dan obat untuk hewan peliharaan Anda',
      not_allowed: 'Makanan hewan peliharaan',
    },
    it_carer: {
      title: 'Perawat',
      allowed:
        'Gaji orang yang merawat seseorang yang tidak bisa mengurus diri sendiri, dengan surat keterangan dokter',
      not_allowed: 'Penitipan anak dan bersih-bersih',
    },
    it_donations: {
      title: 'Donasi',
      allowed: 'Lembaga amal terdaftar (ETS), lewat kartu atau transfer',
      not_allowed: 'Tunai\nDonasi yang sama yang dikurangkan dari penghasilan',
    },
    it_volunteers: {
      title: 'Organisasi sukarelawan',
      allowed: 'Organisasi sukarelawan terdaftar, lewat kartu atau transfer',
      not_allowed: 'Tunai',
    },
    it_aid: {
      title: 'Bantuan bencana & kemanusiaan',
      allowed: 'Lembaga yang diakui dan penggalangan dana pemerintah',
      not_allowed: 'Tunai',
    },
    it_party: {
      title: 'Partai politik',
      allowed: 'Partai terdaftar, lewat kartu atau transfer',
      not_allowed: 'Tunai\nKeanggotaan serikat pekerja',
    },
    it_pension_fund: {
      title: 'Dana pensiun',
      allowed: 'Setoran Anda sendiri dan pemberi kerja ke dana pensiun',
      not_allowed: 'Yang sudah dipotong pemberi kerja dari gaji Anda',
    },
    it_contributions: {
      title: 'Iuran sosial',
      allowed: 'INPS untuk wiraswasta, setoran sukarela, dan tahun kuliah yang ditebus',
      not_allowed: 'INPS yang sudah dipotong dari gaji Anda',
    },
    it_domestic: {
      title: 'Pekerja rumah tangga',
      allowed: 'Bagian INPS pemberi kerja untuk tukang bersih-bersih, pengasuh, atau perawat',
      not_allowed: 'Upah mereka',
    },
    it_church: {
      title: 'Gereja',
      allowed: 'Donasi ke dana rohaniwan gereja yang diakui',
      not_allowed: 'Kolekte tunai',
    },
    pt_specific: {
      title: 'Pengurangan khusus',
      allowed: 'Semua yang bergaji atau berpensiun, atau iuran Anda jika lebih tinggi',
    },
    pt_subsistence: {
      title: 'Minimum penghidupan',
      allowed: 'Penghasilan sekitar upah minimum',
    },
    pt_jovem: {
      title: 'IRS Jovem',
      allowed: 'Sebagian penghasilan kerja Anda, menurut tahun yang sedang Anda jalani',
    },
    pt_children: {
      title: 'Anak',
      allowed: 'Setiap anak hingga usia 25 tahun, lebih besar untuk yang kecil',
    },
    pt_parents: {
      title: 'Orang tua di rumah',
      allowed: 'Orang tua dan kakek-nenek dengan pensiun minimum yang tinggal bersama Anda',
    },
    pt_disability: {
      title: 'Disabilitas',
      allowed: 'Anda atau keluarga Anda, mulai 60%',
    },
    pt_general: {
      title: 'Belanja sehari-hari',
      allowed:
        'Supermarket, listrik, air, telepon, bahan bakar, dan pakaian, dengan NIF Anda pada faktur',
      not_allowed: 'Faktur tanpa NIF Anda\nPembelian untuk usaha',
    },
    pt_health: {
      title: 'Kesehatan',
      allowed: 'Dokter, dokter gigi, apotek, dan asuransi kesehatan',
      not_allowed: 'Yang dibayar kembali perusahaan asuransi\nBarang dengan PPN 23% tanpa resep',
    },
    pt_education: {
      title: 'Pendidikan',
      allowed: 'Biaya penitipan anak, sekolah, dan universitas, buku sekolah, dan makan di sekolah',
      not_allowed: 'Alat tulis dan komputer',
    },
    pt_student_rent: {
      title: 'Sewa mahasiswa',
      allowed:
        'Mahasiswa hingga usia 25 tahun, lebih dari 50 km dari rumah, dengan kontrak sewa mahasiswa',
      not_allowed: 'Sewa yang juga Anda klaim untuk rumah Anda sendiri',
    },
    pt_rent: {
      title: 'Sewa rumah',
      allowed: 'Kontrak sewa terdaftar untuk rumah yang Anda tempati',
      not_allowed:
        'Rumah kedua\nBagian yang dibayar subsidi\nBunga KPR juga: hanya yang lebih besar dari keduanya yang dihitung',
    },
    pt_loan: {
      title: 'Bunga KPR',
      allowed: 'Pinjaman rumah yang ditandatangani paling lambat akhir 2011',
      not_allowed: 'Cicilan pokok pinjaman\nPinjaman yang ditandatangani sesudahnya',
    },
    pt_invoice_vat: {
      title: 'PPN pada faktur',
      allowed:
        'Jumlah yang ditampilkan e-Fatura untuk restoran, bengkel, salon, pusat kebugaran, dokter hewan, dan kartu angkutan',
      not_allowed: 'Harga itu sendiri\nFaktur tanpa NIF Anda',
    },
    pt_ppr: {
      title: 'Tabungan pensiun (PPR)',
      allowed: 'Setoran Anda sendiri ke PPR',
      not_allowed: 'Setoran setelah Anda pensiun',
    },
    pt_care_home: {
      title: 'Panti perawatan',
      allowed:
        'Panti perawatan, pusat penitipan siang, atau bantuan di rumah untuk Anda atau keluarga berpenghasilan kecil',
      not_allowed: 'Tagihan medis: itu termasuk biaya kesehatan',
    },
    pt_alimony: {
      title: 'Nafkah anak & pasangan',
      allowed: 'Pembayaran yang ditetapkan pengadilan atau perjanjian yang disahkan',
      not_allowed: 'Anak yang juga Anda klaim',
    },
    pt_domestic: {
      title: 'Pekerja rumah tangga',
      allowed: 'Gaji yang Anda laporkan ke Jaminan Sosial',
      not_allowed: 'Gaji yang tidak dilaporkan',
    },
    pt_donations: {
      title: 'Donasi',
      allowed: 'Uang yang diberikan kepada lembaga sosial dan budaya',
      not_allowed: 'Barang\nLembaga yang tidak disebut dalam undang-undang',
    },
    pt_disability_education: {
      title: 'Pendidikan dengan disabilitas',
      allowed: 'Sekolah dan rehabilitasi untuk Anda atau anak, mulai 60%',
      not_allowed: 'Yang dibayar beasiswa',
    },
    pt_union: {
      title: 'Iuran serikat pekerja',
      allowed: 'Keanggotaan serikat pekerja',
      not_allowed: 'Iuran organisasi profesi (ordem)',
    },
    pt_order: {
      title: 'Organisasi profesi',
      allowed: 'Iuran yang diwajibkan profesi Anda, jika melampaui pengurangan tetap',
      not_allowed: 'Perkumpulan sukarela',
    },
    pt_self_social: {
      title: 'Jaminan sosial untuk usaha Anda',
      allowed: 'Iuran Anda sendiri, untuk bagian di atas sepersepuluh dari penerimaan Anda',
      not_allowed: 'Iuran yang dipotong dari gaji Anda',
    },
    id_free: {
      title: 'Penghasilan Tidak Kena Pajak (PTKP)',
      allowed: 'Anda, pasangan, dan hingga tiga tanggungan',
    },
    id_job: {
      title: 'Biaya jabatan',
      allowed: 'Semua pegawai tetap (biaya jabatan)',
    },
    id_pension: {
      title: 'JHT & JP',
      allowed: 'Bagian Anda sendiri dari kedua iuran BPJS Ketenagakerjaan, pada BPA1 Anda',
      not_allowed: 'BPJS Kesehatan\nBagian pemberi kerja',
    },
    id_own_pension: {
      title: 'Iuran pensiun dibayar sendiri',
      allowed: 'Pembayaran terkait penghasilan Anda ke dana pensiun berizin (DPLK)',
      not_allowed: 'Asuransi jiwa\nYang sudah tercantum di BPA1 Anda',
    },
    id_zakat: {
      title: 'Zakat',
      allowed:
        'Zakat penghasilan atau harta lewat BAZNAS atau LAZ resmi, dengan bukti penerimaan\nTidak lebih dari yang diwajibkan agama Anda',
      not_allowed:
        'Infak dan sedekah\nZakat yang diberikan langsung kepada perorangan, atau sudah ada di BPA1 Anda',
    },
    id_religious: {
      title: 'Sumbangan keagamaan wajib',
      allowed: 'Lembaga agama Kristen, Katolik, Buddha, Hindu, atau Khonghucu dalam daftar DJP',
      not_allowed: 'Sumbangan sukarela\nLembaga yang tidak ada dalam daftar',
    },
    ph_pera: {
      title: 'PERA',
      allowed: 'Setoran pada sertifikat PERA (Form 2337) yang Anda pakai tahun ini',
      not_allowed: 'Pag-IBIG MP2\nDana dan asuransi biasa',
    },
    ph_bonus: {
      title: 'Gaji ke-13 & bonus',
      allowed: 'Gaji ke-13, bonus, dan tunjangan lain, hingga batas bebas pajak',
      not_allowed: 'Gaji rutin Anda',
    },
    ph_contributions: {
      title: 'SSS, PhilHealth & Pag-IBIG',
      allowed: 'Iuran wajib Anda sendiri, atau GSIS di pemerintahan',
      not_allowed: 'MP2 dan tabungan sukarela lainnya\nBagian pemberi kerja',
    },
    ph_union: {
      title: 'Iuran serikat pekerja',
      allowed: 'Iuran yang dipotong dari gaji Anda',
      not_allowed: 'Iuran lembaga profesi',
    },
    ph_small_benefits: {
      title: 'Tunjangan kecil',
      allowed: 'Beras, seragam, medis, dan tunjangan serupa dalam batas BIR (de minimis)',
      not_allowed: 'Yang melebihi batas itu',
    },
    ph_donations: {
      title: 'Donasi',
      allowed: 'Lembaga amal, gereja, dan sekolah terakreditasi, dari usaha',
      not_allowed: 'Pemberian kepada perorangan\nKelompok tanpa akreditasi',
    },
    ph_standard: {
      title: 'Pengurangan standar',
      allowed: 'Persentase tetap dari penjualan Anda, tanpa kwitansi',
    },
    ph_flat_free: {
      title: 'Penjualan bebas pajak',
      allowed: 'Semua yang memakai tarif 8% tanpa gaji',
    },
    pl_costs: {
      title: 'Biaya karyawan',
      allowed: 'Semua yang bekerja\nLebih besar jika Anda tinggal di kota lain',
    },
    pl_free_pay: {
      title: 'Gaji bebas pajak',
      allowed:
        'Gaji dari pekerjaan atau kontrak mandat, hingga batas tahunan\nUsaha juga, kecuali di bawah usia 26 tahun',
    },
    pl_child_relief: {
      title: 'Keringanan anak',
      allowed:
        'Setiap anak, lebih besar mulai anak ketiga\nBagian yang tidak terpakai dibayarkan, hingga sebesar iuran Anda',
    },
    pl_social: {
      title: 'Iuran sosial',
      allowed: 'Bagian Anda sendiri, pada PIT-11 Anda',
      not_allowed: 'Bagian pemberi kerja\nIuran kesehatan 9%',
    },
    pl_own_social: {
      title: 'Jaminan sosial untuk usaha Anda',
      allowed: 'Iuran ZUS untuk diri Anda sendiri',
      not_allowed: 'Iuran untuk karyawan Anda: itu termasuk biaya',
    },
    pl_own_health: {
      title: 'Iuran kesehatan',
      allowed: 'Bagian kesehatan dari pembayaran ZUS Anda sendiri',
      not_allowed: 'Asuransi kesehatan swasta',
    },
    pl_author: {
      title: 'Biaya karya cipta',
      allowed:
        'Biaya lima puluh persen pada PIT-11 Anda, untuk karya kreatif\nSatu batas bersama dengan gaji bebas pajak',
      not_allowed: 'Pekerjaan tanpa pengalihan hak cipta',
    },
    pl_tickets: {
      title: 'Tiket langganan',
      allowed:
        'Kartu langganan bus, kereta, atau kota atas nama Anda untuk bekerja, jika lebih mahal daripada jumlah tetap',
      not_allowed: 'Bahan bakar dan tiket sekali jalan',
    },
    pl_union: {
      title: 'Iuran serikat pekerja',
      allowed: 'Iuran serikat pekerja, dibayar langsung atau dari gaji Anda',
      not_allowed: 'Iuran ke lembaga lain',
    },
    pl_ikze: {
      title: 'IKZE',
      allowed: 'Setoran Anda sendiri ke rekening pensiun IKZE',
      not_allowed: 'IKE dan PPK',
    },
    pl_internet: {
      title: 'Internet',
      allowed:
        'Internet rumah atau seluler pada tagihan\nDalam dua tahun berturut-turut, sekali seumur hidup',
      not_allowed: 'Router dan pemasangan',
    },
    pl_thermo: {
      title: 'Pekerjaan energi rumah',
      allowed:
        'Isolasi, jendela, pompa panas, atau panel surya pada rumah milik Anda\nTotal 53.000 zł per orang, bukan setiap tahun',
      not_allowed: 'Boiler gas dan pendingin udara\nYang dibayar subsidi',
    },
    pl_rehab: {
      title: 'Biaya disabilitas',
      allowed:
        'Terapi, masa rehabilitasi, dan alat kesehatan\nPemakaian mobil, pemandu, anjing pendamping, dan produk inkontinensia: masing-masing hingga 2.280 zł',
      not_allowed: 'Peralatan rumah tangga\nBiaya yang sudah dibayar kembali',
    },
    pl_medicines: {
      title: 'Obat untuk disabilitas',
      allowed: 'Obat yang dianjurkan dokter spesialis: masukkan biaya tiap bulan di atas 100 zł',
      not_allowed: 'Obat tanpa anjuran dokter spesialis',
    },
    pl_mortgage: {
      title: 'Bunga pinjaman rumah lama',
      allowed: 'Pinjaman yang diambil pada 2002 sampai 2006',
      not_allowed:
        'Pinjaman mulai 2007\nCicilan pokok pinjaman\nBagian pinjaman di atas batas untuk tahun rumah Anda selesai dibangun',
    },
    pl_donations: {
      title: 'Donasi',
      allowed:
        'Transfer ke lembaga amal dan paroki\nDarah yang didonorkan: 130 zł per liter, 260 zł mulai 2027',
      not_allowed: 'Tunai dan pemberian kepada perorangan',
    },
    pl_church_care: {
      title: 'Karya amal gereja',
      allowed: 'Donasi untuk karya perawatan gereja, dengan laporan penggunaannya',
      not_allowed: 'Donasi untuk ibadah',
    },
    se_capital: {
      title: 'Bunga, dividen & laba',
      allowed: 'Bunga bank, dividen, dan laba penjualan',
      not_allowed: 'Rekening ISK: hanya penghasilan standar tahunannya yang dihitung',
    },
    se_basic: {
      title: 'Pengurangan dasar',
      allowed: 'Semua yang berpenghasilan\nLebih besar untuk lansia',
    },
    se_job: {
      title: 'Kredit pajak kerja',
      allowed: 'Gaji atau laba dari pekerjaan',
    },
    se_pension_fee: {
      title: 'Kredit iuran pensiun',
      allowed: 'Seluruh iuran pensiun yang Anda bayar',
    },
    se_earned: {
      title: 'Kredit penghasilan kerja',
      allowed: 'Penghasilan di atas jumlah tahunan kecil',
    },
    se_region: {
      title: 'Pengurangan regional',
      allowed: 'Kotamadya di utara dan pedalaman',
    },
    se_travel: {
      title: 'Perjalanan ke tempat kerja',
      allowed: 'Kartu langganan, atau mobil sendiri jika menghemat dua jam sehari',
      not_allowed: 'Hari-hari di rumah\nParkir',
    },
    se_work_costs: {
      title: 'Biaya kerja lainnya',
      allowed: 'Perkakas, pakaian pelindung, dan lisensi yang diperlukan pekerjaan Anda',
      not_allowed: 'Pakaian biasa, meja, atau telepon\nYang disediakan pemberi kerja',
    },
    se_away: {
      title: 'Bekerja jauh dari rumah',
      allowed:
        'Sewa di tempat kerja yang berjarak lebih dari 50 km, dan makan pada bulan pertama\nSatu perjalanan pulang seminggu',
      not_allowed: 'Kunjungan keluarga Anda',
    },
    se_business_trips: {
      title: 'Perjalanan dinas',
      allowed: 'Mobil sendiri, dan hari-hari menginap di luar',
      not_allowed: 'Perjalanan yang dibayar pemberi kerja',
    },
    se_pension: {
      title: 'Tabungan pensiun',
      allowed: 'Polis pensiun atau rekening IPS Anda sendiri',
      not_allowed:
        'Tabungan di ISK\nLebih dari sebagian laba usaha Anda, ketika pemberi kerja menyetor dana pensiun untuk Anda',
    },
    se_support: {
      title: 'Nafkah untuk mantan pasangan',
      allowed: 'Nafkah berkala yang disepakati atau ditetapkan pengadilan',
      not_allowed: 'Nafkah anak',
    },
    se_interest: {
      title: 'Bunga pinjaman',
      allowed: 'KPR, kredit mobil dengan jaminan, atau pinjaman atas saham tercatat',
      not_allowed: 'Pinjaman tanpa jaminan\nPinjaman kuliah',
    },
    se_unemployment: {
      title: 'Dana pengangguran',
      allowed: 'Iuran ke a-kassa Anda',
      not_allowed: 'Iuran serikat pekerja dan asuransi penghasilan',
    },
    se_gifts: {
      title: 'Donasi',
      allowed:
        'Uang ke lembaga amal yang disetujui Skatteverket, paling sedikit 200 kr tiap kali dan 2.000 kr dalam setahun',
      not_allowed: 'Barang\nLembaga yang tidak disetujui',
    },
    se_rut: {
      title: 'Jasa rumah tangga (RUT)',
      allowed: 'Upah untuk bersih-bersih, berkebun, pindahan, dan penitipan anak',
      not_allowed: 'Bahan dan perjalanan\nTunai',
    },
    se_rot: {
      title: 'Perbaikan rumah (ROT)',
      allowed: 'Upah untuk perbaikan dan perluasan rumah milik Anda',
      not_allowed: 'Bahan\nRumah yang Anda sewa',
    },
    se_solar: {
      title: 'Panel surya',
      allowed: 'Upah dan bahan untuk panel di rumah milik Anda',
      not_allowed: 'Kotak sekering baru',
    },
    se_charger: {
      title: 'Baterai & titik pengisian daya',
      allowed: 'Upah dan bahan untuk baterai dengan panel surya, atau pengisi daya mobil',
      not_allowed: 'Baterai tanpa panel surya',
    },
    no_savings: {
      title: 'Bunga yang diterima',
      allowed: 'Bunga simpanan bank, sudah terisi di SPT Anda',
      not_allowed: 'Bunga yang Anda bayar',
    },
    no_dividends: {
      title: 'Dividen & laba saham',
      allowed:
        'Dividen dan laba, dikurangi kerugian dan pengurangan perlindungan (skjermingsfradrag)',
      not_allowed: 'Dana di rekening tabungan saham yang belum Anda tarik',
    },
    no_allowance: {
      title: 'Pengurangan pribadi',
      allowed: 'Semua yang tinggal di Norwegia',
    },
    no_flat: {
      title: 'Pengurangan minimum',
      allowed: 'Persentase dari gaji atau pensiun, sebagai pengganti biaya kerja nyata',
    },
    no_north: {
      title: 'Pengurangan wilayah utara',
      allowed: 'Finnmark dan Nord-Troms, dengan tarif lebih rendah juga',
    },
    no_young: {
      title: 'Pengurangan kerja untuk kaum muda',
      allowed:
        'Anak muda yang dipilih lewat undian untuk percobaan ini, makin sedikit pada gaji yang lebih tinggi',
    },
    no_pension: {
      title: 'Kredit pensiun',
      allowed: 'Pensiun hari tua negara, semakin kecil jika naik',
    },
    no_interest: {
      title: 'Bunga pinjaman',
      allowed:
        'Pinjaman rumah, kuliah, mobil, dan konsumtif, serta bagian Anda dari pinjaman koperasi perumahan',
      not_allowed: 'Cicilan pokok pinjaman\nBiaya penagihan utang',
    },
    no_childcare: {
      title: 'Penitipan anak',
      allowed: 'Taman kanak-kanak, asuhan sepulang sekolah, atau pengasuh',
      not_allowed: 'Makan\nOlahraga dan kamp liburan',
    },
    no_ips: {
      title: 'Tabungan pensiun (IPS)',
      allowed: 'Setoran Anda sendiri ke rekening IPS sampai 31 Desember',
      not_allowed: 'Rekening dana dan saham biasa',
    },
    no_donations: {
      title: 'Donasi',
      allowed:
        'Uang ke organisasi yang disetujui, paling sedikit 500 kr ke satu organisasi dalam setahun',
      not_allowed: 'Barang\nDonasi yang tidak dilaporkan organisasinya',
    },
    no_work_costs: {
      title: 'Biaya kerja sebenarnya',
      allowed:
        'Perkakas, pakaian kerja, kantor di rumah, atau pindah untuk pekerjaan, jika lebih besar dari pengurangan minimum',
      not_allowed: 'Kuliah untuk gelar baru\nPerjalanan ke tempat kerja, yang punya baris sendiri',
    },
    no_union: {
      title: 'Iuran serikat pekerja',
      allowed: 'Iuran serikat pekerja dengan perjanjian kerja bersama',
      not_allowed: 'Batas kedua untuk serikat kedua',
    },
    no_travel: {
      title: 'Perjalanan kerja & pulang',
      allowed:
        'Rute terpendek dengan angkutan apa pun\nTol dan feri di atas 3.300 kr setahun, jika mobil menghemat dua jam sehari',
      not_allowed: 'Parkir\nKurang dari 2,5 km tiap arah',
    },
    no_lodging: {
      title: 'Tinggal jauh untuk bekerja',
      allowed:
        'Sewa dan listrik di tempat Anda menginap untuk bekerja\nMakan, hanya jika Anda tidak bisa memasak di sana',
      not_allowed: 'Yang ditanggung pemberi kerja\nLebih dari 24 bulan di satu tempat',
    },
    no_work_pension: {
      title: 'Pensiun lewat pekerjaan',
      allowed: 'Bagian Anda sendiri, dipotong dari gaji',
      not_allowed: 'Yang dibayar pemberi kerja',
    },
    no_bsu: {
      title: 'Tabungan rumah (BSU)',
      allowed:
        'Setoran sampai 31 Desember, hingga tahun Anda berusia 33 tahun, total maksimal 300.000 kr',
      not_allowed: 'Tahun saat Anda memiliki rumah\nBunga yang diperoleh rekening',
    },
    dk_savings: {
      title: 'Bunga yang diterima',
      allowed: 'Bunga dari bank dan pinjaman yang Anda berikan',
      not_allowed: 'Dividen, yang punya baris sendiri',
    },
    dk_dividends: {
      title: 'Dividen & laba saham',
      allowed: 'Dividen dan laba saham',
      not_allowed: 'Aktiesparekonto, yang punya pajak sendiri',
    },
    dk_personal: {
      title: 'Pengurangan pribadi',
      allowed:
        'Semua orang; yang tidak terpakai beralih ke pasangan Anda\nYang tidak dipakai pasangan Anda tidak dihitung di sini',
    },
    dk_employment: {
      title: 'Pengurangan pekerjaan',
      allowed: 'Semua yang bekerja, dihitung dari gaji dan pensiun',
    },
    dk_job: {
      title: 'Pengurangan kerja',
      allowed: 'Semua yang bekerja di atas jumlah tahunan tertentu',
    },
    dk_single_parent: {
      title: 'Pengurangan orang tua tunggal',
      allowed: 'Orang tua tunggal yang bekerja',
    },
    dk_senior: {
      title: 'Pengurangan lansia',
      allowed: 'Orang yang bekerja pada tahun-tahun terakhir sebelum usia pensiun',
    },
    dk_pension_extra: {
      title: 'Pengurangan pensiun tambahan',
      allowed: 'Sebagian dari yang Anda dan pemberi kerja setor ke pensiun',
    },
    dk_commute_extra: {
      title: 'Pengurangan tambahan perjalanan kerja',
      allowed: 'Penghasilan lebih rendah, di luar pengurangan perjalanan ke tempat kerja',
    },
    dk_interest_relief: {
      title: 'Keringanan bunga',
      allowed: 'Bunga bersih yang Anda bayar, hingga batas tahunan',
    },
    dk_green: {
      title: 'Cek hijau',
      allowed: 'Anak, hingga dua, dan pensiunan, berpenghasilan lebih rendah',
    },
    dk_pension: {
      title: 'Pensiun swasta (ratepension)',
      allowed: 'Setoran Anda sendiri ke ratepension',
      not_allowed:
        'Aldersopsparing\nYang sudah dibayarkan dari gaji Anda: ratepension di sana memakai batas yang sama',
    },
    dk_interest: {
      title: 'Bunga pinjaman',
      allowed: 'KPR, pinjaman bank, kartu, dan kuliah',
      not_allowed: 'Cicilan pokok pinjaman\nBunga utang pajak',
    },
    dk_commuting: {
      title: 'Perjalanan ke tempat kerja',
      allowed:
        'Tiap hari kerja, di atas 24 km pulang pergi, dengan angkutan apa pun\nDi atas 120 km sehari, masukkan setengah dari kilometernya\nDi kota terpencil semua kilometer dihitung, sebesar 3,51 kr (2,70 mulai 2027)',
      not_allowed: 'Hari-hari di rumah atau sakit\nMobil perusahaan',
    },
    dk_union: {
      title: 'Iuran serikat pekerja',
      allowed: 'Iuran normal yang dilaporkan serikat Anda',
      not_allowed: 'Bagian untuk a-kasse',
    },
    dk_akasse: {
      title: 'Asuransi pengangguran',
      allowed: 'A-kasse, efterløn, dan fleksydelse',
      not_allowed: 'Iuran serikat pekerja',
    },
    dk_services: {
      title: 'Bantuan di rumah',
      allowed:
        'Upah untuk bersih-bersih, penitipan anak di rumah, atau berkebun, dibayar secara digital',
      not_allowed: 'Bahan\nTunai',
    },
    dk_renovation: {
      title: 'Renovasi hijau',
      allowed: 'Upah untuk isolasi, jendela, atau pompa panas, oleh perusahaan terdaftar PPN',
      not_allowed: 'Bahan dan bangunan baru\nPekerjaan dengan subsidi pemerintah',
    },
    dk_exercise: {
      title: 'Olahraga & les musik',
      allowed:
        'Pusat kebugaran komersial, yoga, atau les musik, jika Anda berusia 30 tahun ke atas',
      not_allowed: 'Klub olahraga\nKelas malam bersubsidi',
    },
    dk_work_costs: {
      title: 'Biaya kerja lainnya',
      allowed: 'Kursus untuk menjaga keterampilan Anda dan buku profesi',
      not_allowed: 'Pakaian dan makanan biasa\nPendidikan lanjutan',
    },
    dk_travel: {
      title: 'Perjalanan dinas & rumah ganda',
      allowed: 'Makan dan penginapan di tempat kerja sementara, selama 24 jam atau lebih',
      not_allowed: 'Perjalanan sehari\nYang ditanggung pemberi kerja',
    },
    dk_child_support: {
      title: 'Nafkah anak',
      allowed: 'Pembayaran berdasarkan perjanjian tertulis, untuk bagian di atas jumlah bulanan',
      not_allowed: 'Anak yang terdaftar bersama Anda',
    },
    dk_spouse_support: {
      title: 'Nafkah untuk mantan pasangan',
      allowed: 'Pembayaran setelah pisah ranjang atau cerai',
      not_allowed: 'Pembayaran selama Anda tinggal bersama',
    },
    dk_charity: {
      title: 'Donasi',
      allowed: 'Lembaga amal dan kelompok agama yang disetujui dan memiliki nomor CPR Anda',
      not_allowed: 'Iuran keanggotaan\nPembelian',
    },
    tr_contributions: {
      title: 'Jaminan sosial',
      allowed: 'Semua yang bergaji, menurut batas tahunan',
    },
    tr_minimum_wage: {
      title: 'Pembebasan upah minimum',
      allowed: 'Pajak atas upah minimum, untuk semua yang bergaji',
    },
    tr_disability: {
      title: 'Pengurangan disabilitas',
      allowed:
        'Menurut tingkat, untuk Anda atau orang yang Anda tanggung\nJuga untuk profesi bebas, tetapi tidak untuk pedagang dengan pembukuan lengkap',
    },
    tr_rent_free: {
      title: 'Sewa bebas pajak',
      allowed:
        'Sewa dari rumah yang Anda sewakan, satu jumlah per tahun untuk semuanya: hingga jumlah itu tidak perlu dilaporkan\nTidak untuk toko atau kantor',
    },
    tr_rent_costs: {
      title: 'Biaya sewa tetap',
      allowed: 'Persentase tetap dari sewa, tanpa kwitansi',
    },
    tr_insurance: {
      title: 'Asuransi kesehatan & pribadi',
      allowed:
        'Pertanggungan kesehatan, kecelakaan, kematian, atau disabilitas untuk Anda, pasangan, dan anak',
      not_allowed: 'Pensiun swasta (BES)\nPertanggungan untuk tahun depan',
    },
    tr_life: {
      title: 'Asuransi jiwa dengan tabungan',
      allowed: 'Premi untuk Anda, pasangan, dan anak',
      not_allowed: 'Pensiun swasta (BES)',
    },
    tr_union: {
      title: 'Iuran serikat pekerja',
      allowed: 'Iuran pada slip gaji Anda atau kwitansi serikat',
      not_allowed: 'Iuran perkumpulan lain',
    },
    tr_education: {
      title: 'Pendidikan',
      allowed:
        'Sekolah swasta, penitipan anak, kursus, buku, dan bus sekolah, dengan faktur\nUntuk Anda, pasangan, dan anak di bawah 18 tahun (25 tahun jika masih belajar)',
      not_allowed: 'Biaya universitas negeri dan yayasan\nSekolah di luar negeri',
    },
    tr_health: {
      title: 'Kesehatan',
      allowed:
        'Pemeriksaan, tes, operasi, obat, kacamata, dan lensa, dengan faktur\nUntuk Anda, pasangan, dan anak di bawah 18 tahun (25 tahun jika masih belajar)',
      not_allowed: 'Perawatan di luar negeri',
    },
    tr_donations: {
      title: 'Donasi',
      allowed: 'Lembaga publik, perkumpulan kepentingan umum, dan yayasan yang bebas pajak',
      not_allowed: 'Perkumpulan lain\nPemberian kepada perorangan',
    },
    tr_donations_full: {
      title: 'Donasi tanpa batas',
      allowed:
        'Uang tunai ke Kızılay, Yeşilay, atau Darülaceze\nSekolah negeri, rumah sakit, dan kampanye AFAD',
      not_allowed: 'Sekolah dan klinik swasta\nKampanye swasta',
    },
    tr_bagkur: {
      title: 'Bağ-Kur',
      allowed: 'Premi yang Anda bayar pada tahun itu untuk diri sendiri',
      not_allowed: 'Premi yang masih terutang',
    },
    tr_export: {
      title: 'Jasa untuk klien luar negeri',
      allowed:
        'Laba dari perangkat lunak, desain, rekayasa, atau pekerjaan data untuk klien di luar negeri, yang dibawa ke Türkiye tepat waktu',
      not_allowed: 'Jasa yang dipakai di Türkiye',
    },
    ua_rent: {
      title: 'Sewa yang diterima',
      allowed: 'Sewa rumah atau bangunan lain, dipajaki 5%',
      not_allowed:
        'Tanah, dipajaki 18%: masukkan di penghasilan lain\nSewa dari perusahaan atau pengusaha perorangan, yang sudah memotong pajaknya',
    },
    ua_rent_before: {
      title: 'Sewa sebelum 23 Oktober 2026',
      allowed: 'Sewa properti yang diterima saat tarif lama berlaku',
      not_allowed: 'Sewa yang diterima sejak saat itu',
    },
    ua_benefit: {
      title: 'Keringanan pajak sosial (ПСП)',
      allowed:
        'Yang tidak dipajaki pemberi kerja Anda tiap bulan, pada surat keterangan penghasilan Anda',
      not_allowed: 'Dua pemberi kerja sekaligus',
    },
    ua_education: {
      title: 'Pendidikan',
      allowed:
        'Biaya taman kanak-kanak, sekolah, sekolah musik atau olahraga, sekolah kejuruan, atau universitas di Ukraina\nUntuk Anda, pasangan, orang tua, anak, atau anak yang Anda asuh',
      not_allowed: 'Sekolah di luar negeri\nAsrama',
    },
    ua_mortgage: {
      title: 'Bunga KPR',
      allowed: 'Bunga pinjaman untuk rumah utama Anda; di atas 100 m², hanya bagian untuk 100 m²',
      not_allowed: 'Cicilan pokok pinjaman\nRumah kedua\nSetelah tahun kesepuluh',
    },
    ua_life: {
      title: 'Asuransi jiwa & pensiun',
      allowed:
        'Polis jiwa Anda sendiri berjangka lima tahun atau lebih, dana pensiun, atau deposito pensiun',
      not_allowed:
        'Asuransi kesehatan, mobil, atau perjalanan\nBulan tanpa perlindungan: batasnya dihitung per bulan',
    },
    ua_life_family: {
      title: 'Asuransi jiwa & pensiun keluarga',
      allowed: 'Polis dan setoran pensiun untuk pasangan, orang tua, atau anak',
      not_allowed:
        'Asuransi medis, mobil, atau perjalanan\nBulan tanpa perlindungan: batasnya dihitung per bulan',
    },
    ua_rent_home: {
      title: 'Sewa rumah',
      allowed: 'Rumah yang Anda sewa, dengan kontrak yang sah',
      not_allowed: 'Jika negara membayar Anda untuk perumahan',
    },
    ua_housing: {
      title: 'Rumah terjangkau',
      allowed: 'Biaya rumah dalam program rumah terjangkau pemerintah',
      not_allowed: 'єОселя, yang hanya bunganya dihitung\nPembelian rumah biasa',
    },
    ua_fertility: {
      title: 'Perawatan kesuburan',
      allowed: 'Reproduksi berbantu, dengan kwitansi atas nama Anda',
      not_allowed: 'Obat dan perawatan lain',
    },
    ua_adoption: {
      title: 'Adopsi',
      allowed: 'Layanan dan bea negara untuk adopsi',
      not_allowed: 'Biaya lain',
    },
    ua_vehicle: {
      title: 'Konversi kendaraan',
      allowed: 'Mobil Anda sendiri yang dikonversi ke gas atau bahan bakar nabati',
      not_allowed: 'Konversi ke listrik\nMembeli atau memperbaiki mobil',
    },
    ua_donations: {
      title: 'Donasi',
      allowed: 'Uang atau barang kepada lembaga dalam Register organisasi nirlaba',
      not_allowed: 'Kartu pribadi sukarelawan\nRekening UNITED24 dan Bank Nasional',
    },
    br_flat: {
      title: 'Potongan tetap',
      allowed: 'Semua orang, sebagai pengganti semua klaim lain',
    },
    br_dependants: {
      title: 'Tanggungan',
      allowed: 'Setiap orang yang Anda tanggung, pada model lengkap',
    },
    br_senior: {
      title: 'Pensiun mulai usia 65',
      allowed: 'Sebagian dari setiap pensiun mulai bulan Anda berusia 65 tahun',
    },
    br_reduction: {
      title: 'Pengurangan penghasilan rendah',
      allowed: 'Penghasilan lebih rendah, dan di bawah batas tahunan seluruh pajaknya',
    },
    br_inss: {
      title: 'INSS',
      allowed: 'Jaminan sosial yang dipotong dari gaji Anda, atau dibayar sendiri',
      not_allowed: 'INSS atas gaji ke-13\nINSS pekerja rumah tangga',
    },
    br_health: {
      title: 'Kesehatan',
      allowed:
        'Dokter, dokter gigi, psikolog, rumah sakit, tes, dan asuransi kesehatan, untuk Anda dan tanggungan Anda',
      not_allowed:
        'Obat dan vaksin di luar tagihan rumah sakit\nYang dibayar kembali rencana kesehatan',
    },
    br_education: {
      title: 'Pendidikan',
      allowed:
        'Biaya sekolah, universitas, teknik, dan pascasarjana, untuk Anda dan tanggungan Anda',
      not_allowed: 'Kursus bahasa, musik, dan olahraga\nBuku, seragam, dan kursus ujian',
    },
    br_pension: {
      title: 'Pensiun swasta (PGBL)',
      allowed:
        'Setoran ke PGBL atau bagian Anda sendiri dari program di tempat kerja\nHanya jika Anda juga membayar ke INSS atau skema pegawai negeri, atau menerima pensiunnya',
      not_allowed: 'VGBL\nBagian pemberi kerja',
    },
    br_alimony: {
      title: 'Nafkah',
      allowed: 'Uang yang ditetapkan pengadilan, atau akta publik',
      not_allowed: 'Pembayaran sukarela\nAnak yang juga Anda klaim sebagai tanggungan',
    },
    br_funds: {
      title: 'Dana anak & lansia, budaya',
      allowed: 'Dana resmi untuk anak dan lansia\nProyek budaya dan daur ulang yang disetujui',
      not_allowed:
        'Donasi langsung ke lembaga amal\nPartai politik\nProyek Rouanet berdasarkan pasal 26, yang dihitung sebagian',
    },
    br_sport: {
      title: 'Proyek olahraga',
      allowed: 'Proyek yang disetujui Kementerian Olahraga',
      not_allowed: 'Keanggotaan klub',
    },
    mx_exempt: {
      title: 'Gaji dibebaskan',
      allowed:
        'Bagian yang dibebaskan dari bonus Natal, premi liburan, bagi hasil, dan lembur Anda',
      not_allowed: 'Gaji biasa Anda',
    },
    mx_blind: {
      title: 'Potongan tetap 35% dari sewa',
      allowed: 'Semua yang tidak mengklaim biaya nyata',
    },
    mx_dividends: {
      title: 'Dividen',
      allowed: 'Dividen perusahaan Meksiko\n10% lagi dipotong secara final: jangan dimasukkan',
      not_allowed: 'Laba saham tercatat, yang pajaknya dipisah',
    },
    mx_predial: {
      title: 'Pajak properti',
      allowed: 'Predial atas properti yang Anda sewakan',
      not_allowed: 'Biaya lain: sudah tercakup dalam 35% tetap',
    },
    mx_medical: {
      title: 'Biaya medis',
      allowed:
        'Dokter, dokter gigi, psikolog, ahli gizi, rumah sakit, dan tes, dengan CFDI\nUntuk Anda, pasangan, orang tua, anak, atau cucu',
      not_allowed: 'Obat dari apotek\nYang dibayar perusahaan asuransi',
    },
    mx_glasses: {
      title: 'Kacamata',
      allowed: 'Kacamata resep, dengan lensa yang dijelaskan pada CFDI',
      not_allowed: 'Kacamata hitam',
    },
    mx_insurance: {
      title: 'Asuransi kesehatan',
      allowed: 'Premi pertanggungan medis untuk Anda, pasangan, orang tua, anak, atau cucu',
      not_allowed: 'Asuransi jiwa dan mobil',
    },
    mx_mortgage: {
      title: 'Bunga KPR',
      allowed: 'Bunga riil pada laporan tahunan pemberi pinjaman Anda',
      not_allowed:
        'Cicilan dan bunga nominal\nRumah yang Anda sewakan\nBagian pinjaman di atas 750.000 UDIS, sekitar $6,5 juta',
    },
    mx_bus: {
      title: 'Bus sekolah',
      allowed: 'Bus sekolah anak atau cucu Anda yang wajib dibayar semua murid',
      not_allowed: 'Transportasi opsional dan bensin',
    },
    mx_funeral: {
      title: 'Pemakaman',
      allowed: 'Pemakaman pasangan, orang tua, kakek-nenek, anak, atau cucu Anda',
      not_allowed: 'Paket yang dibayar sebelum dipakai',
    },
    mx_donations: {
      title: 'Donasi',
      allowed:
        'Lembaga dalam daftar SAT (donatarias autorizadas)\nBatasnya mengikuti penghasilan tahun lalu; di sini diganti dengan penghasilan tahun ini',
      not_allowed: 'Pemberian kepada perorangan',
    },
    mx_tuition: {
      title: 'Sekolah swasta',
      allowed:
        'Biaya bulanan dari preescolar sampai bachillerato, di sekolah ber-RVOE\nAnak yang pindah jenjang pada tahun itu: batas yang lebih tinggi',
      not_allowed: 'Pendaftaran, buku, dan seragam\nUniversitas',
    },
    mx_retirement: {
      title: 'Tabungan pensiun',
      allowed: 'Tabungan sukarela jangka panjang di Afore Anda, atau program pensiun pribadi',
      not_allowed: 'Setoran pemberi kerja\nTabungan yang bisa ditarik sebelum usia 65 tahun',
    },
    mx_savings: {
      title: 'Rekening tabungan khusus',
      allowed: 'Rekening, asuransi, atau dana berdasarkan pasal 185',
      not_allowed: 'Tabungan biasa',
    },
    mx_disability: {
      title: 'Biaya disabilitas',
      allowed: 'Perawatan, keperawatan, dan alat bantu, dengan surat keterangan 50% atau lebih',
      not_allowed: 'Faktur yang tidak menyebut disabilitasnya',
    },
    in_standard: {
      title: 'Pengurangan standar',
      allowed: 'Semua yang bergaji atau berpensiun',
    },
    in_repairs: {
      title: 'Tiga puluh persen dari sewa',
      allowed: 'Semua yang menyewakan rumah, untuk perbaikan dan asuransi',
    },
    in_disability: {
      title: 'Disabilitas',
      allowed: 'Anda, dengan surat keterangan',
    },
    in_dependant_care: {
      title: 'Perawatan kerabat disabilitas',
      allowed:
        'Pengobatan, perawatan, pelatihan, dan rehabilitasi yang Anda bayar\nProgram asuransi yang disetujui untuk mereka',
      not_allowed: 'Kerabat tanpa surat keterangan, atau yang mengklaim untuk dirinya sendiri',
    },
    in_first_home_loan: {
      title: 'Bunga tambahan rumah pertama',
      allowed:
        'Bunga yang melebihi batas bunga pinjaman rumah, untuk pinjaman yang disetujui dari April 2019 sampai Maret 2022\nRumah pertama Anda, dengan nilai untuk bea meterai hingga ₹45 lakh',
      not_allowed: 'Pinjaman yang disetujui setelahnya',
    },
    in_vehicle_loan: {
      title: 'Pinjaman kendaraan listrik',
      allowed: 'Bunga pinjaman yang disetujui dari April 2019 sampai Maret 2023',
      not_allowed: 'Cicilan pokok pinjaman\nPinjaman yang disetujui setelahnya',
    },
    in_rebate: {
      title: 'Rebat',
      allowed:
        'Penghasilan lebih rendah: tanpa pajak di bawah batas tahunan, yang lebih tinggi pada rezim baru',
    },
    in_savings: {
      title: 'Tabungan dan asuransi (80C)',
      allowed:
        'EPF, PPF, ELSS, NSC, Sukanya, dan deposito penghemat pajak 5 tahun\nAsuransi jiwa, uang sekolah untuk dua anak, cicilan pokok KPR',
      not_allowed: 'Bagian EPF pemberi kerja Anda\nAsuransi jiwa untuk orang tua Anda',
    },
    in_rent: {
      title: 'Sewa rumah',
      allowed:
        'Rumah yang Anda sewa dan tempati, dengan kwitansi sewa\nSewa yang dibayar kepada orang tua pemilik rumah',
      not_allowed:
        'Rumah milik Anda, atau milik pasangan atau anak Anda yang Anda tempati\nPAN pemilik rumah tidak ada untuk sewa di atas ₹1 lakh',
    },
    in_health: {
      title: 'Asuransi kesehatan',
      allowed:
        'Premi untuk Anda, pasangan, dan anak, tidak tunai\nPemeriksaan kesehatan, hingga ₹5.000\nBiaya medis siapa pun berusia 60 tahun ke atas tanpa asuransi',
      not_allowed: 'Pertanggungan yang dibayar pemberi kerja\nMertua, saudara kandung',
    },
    in_health_parents: {
      title: 'Asuransi kesehatan orang tua',
      allowed:
        'Premi untuk orang tua Anda, tidak tunai\nBiaya medis orang tua berusia 60 tahun ke atas tanpa asuransi',
      not_allowed: 'Mertua',
    },
    in_home_loan: {
      title: 'Bunga pinjaman rumah',
      allowed: 'Bunga rumah yang Anda tempati, setelah selesai dibangun',
      not_allowed:
        'Cicilan pokok pinjaman: itu termasuk tabungan (80C)\nLebih dari ₹30.000 untuk perbaikan, atau untuk rumah yang selesai lebih dari lima tahun setelah pinjaman',
    },
    in_municipal_tax: {
      title: 'Pajak kota',
      allowed: 'Pajak properti yang Anda bayar pada tahun itu untuk rumah yang Anda sewakan',
      not_allowed: 'Biaya perkumpulan dan perbaikan: sudah tercakup dalam tiga puluh persen',
    },
    in_let_interest: {
      title: 'Bunga pinjaman rumah sewaan',
      allowed: 'Bunga pinjaman untuk rumah yang Anda sewakan',
      not_allowed: 'Cicilan pokok pinjaman',
    },
    in_nps: {
      title: 'NPS tambahan',
      allowed: 'Setoran Anda sendiri ke NPS, di luar 80C',
      not_allowed: 'Rupee yang sudah dihitung di 80C\nBagian pemberi kerja',
    },
    in_nps_employer: {
      title: 'NPS pemberi kerja',
      allowed: 'Yang dibayar pemberi kerja ke NPS Anda, pada kedua rezim',
      not_allowed: 'Setoran Anda sendiri',
    },
    in_education_loan: {
      title: 'Bunga pinjaman pendidikan',
      allowed: 'Bunga pinjaman bank untuk kuliah setelah kelas 12\nHingga delapan tahun',
      not_allowed: 'Cicilan pokok pinjaman\nPinjaman dari keluarga',
    },
    in_deposit_interest: {
      title: 'Bunga deposito',
      allowed:
        'Bunga rekening tabungan, yang sudah ada di penghasilan lain Anda\nMulai usia 60 tahun, seluruh bunga deposito',
      not_allowed: 'Deposito berjangka sebelum usia 60 tahun\nObligasi',
    },
    in_illness: {
      title: 'Penyakit berat',
      allowed:
        'Kanker, gagal ginjal, dan penyakit lain dalam daftar, dengan resep dokter spesialis\nMilik Anda atau tanggungan, termasuk orang tua',
      not_allowed: 'Penyakit biasa\nYang dibayar asuransi',
    },
    in_donations: {
      title: 'Donasi',
      allowed: 'Lembaga amal yang disetujui, lewat bank, dengan Form 114',
      not_allowed: 'Tunai di atas ₹2.000\nBarang dan makanan',
    },
    in_donations_full: {
      title: 'Donasi ke dana nasional',
      allowed: 'PM CARES, dana bantuan Perdana Menteri dan Kepala Menteri',
      not_allowed: 'Tunai di atas ₹2.000',
    },
    in_professional_tax: {
      title: 'Pajak profesi',
      allowed: 'Pajak negara bagian yang dipotong dari gaji Anda',
      not_allowed: 'Pajak penghasilan dan EPF',
    },
    in_child_allowance: {
      title: 'Tunjangan anak',
      allowed:
        'Tunjangan yang dibayar pemberi kerja untuk dua anak: hingga ₹3.000 sebulan masing-masing untuk sekolah, ₹9.000 untuk asrama',
      not_allowed: 'Uang sekolah tanpa tunjangan',
    },
    cn_basic: {
      title: 'Pengurangan dasar',
      allowed: 'Semua orang, untuk setahun penuh',
    },
    cn_children: {
      title: 'Anak',
      allowed: 'Setiap anak sejak lahir hingga selesai belajar penuh waktu, per bulan',
    },
    cn_elders: {
      title: 'Orang tua berusia 60 tahun ke atas',
      allowed: 'Satu jumlah untuk kedua orang tua, dibagi dengan saudara kandung',
    },
    cn_rent: {
      title: 'Sewa rumah',
      allowed: 'Jumlah tetap menurut kota, berapa pun sewanya',
    },
    cn_loan: {
      title: 'Pinjaman rumah pertama',
      allowed: 'Jumlah tetap sebulan, berapa pun bunganya',
    },
    cn_study: {
      title: 'Studi lanjutan',
      allowed: 'Program gelar di Tiongkok, per bulan\nSertifikat dalam daftar resmi, sekali',
    },
    cn_bonus: {
      title: 'Bonus akhir tahun',
      allowed:
        'Bonus yang dibayar setahun sekali (全年一次性奖金), dipajaki terpisah jika lebih murah',
      not_allowed: 'Bonus bulanan dan triwulanan: itu termasuk gaji',
    },
    cn_contributions: {
      title: 'Asuransi sosial & dana perumahan',
      allowed:
        'Bagian Anda sendiri dari pensiun, medis, pengangguran, dan dana perumahan\nTarif berbeda tiap kota: ambil angkanya dari slip gaji Anda',
      not_allowed: 'Bagian pemberi kerja',
    },
    cn_pension: {
      title: 'Pensiun pribadi',
      allowed: 'Disetor ke rekening 个人养老金 Anda tahun ini',
      not_allowed: 'Produk pensiun lain',
    },
    cn_illness: {
      title: 'Penyakit berat',
      allowed:
        'Biaya dalam daftar asuransi publik yang Anda bayar sendiri\nUntuk Anda, pasangan, atau anak di bawah 18 tahun, satu orang dalam satu waktu',
      not_allowed: 'Barang di luar daftar\nTagihan orang tua Anda',
    },
    cn_health_insurance: {
      title: 'Asuransi kesehatan berinsentif pajak',
      allowed: 'Polis dengan kode pajak (税优识别码)',
      not_allowed: 'Asuransi kesehatan lainnya',
    },
    cn_annuity: {
      title: 'Pensiun tempat kerja',
      allowed:
        'Bagian Anda sendiri dari anuitas perusahaan atau jabatan, atas gaji hingga tiga kali upah rata-rata kota Anda',
      not_allowed: 'Bagian pemberi kerja',
    },
    cn_donations: {
      title: 'Donasi',
      allowed: 'Lewat lembaga amal yang memenuhi syarat atau kantor pemerintah, dengan kwitansi',
      not_allowed: 'Donasi langsung kepada perorangan',
    },
    nz_earner: {
      title: 'Kredit pencari nafkah mandiri',
      allowed: 'Penghasilan menengah, tanpa kredit keluarga atau tunjangan',
    },
    nz_donations: {
      title: 'Donasi',
      allowed:
        'Sekolah, taman kanak-kanak, gereja, dan lembaga amal yang disetujui, masing-masing $5 atau lebih\nDibayarkan walaupun Anda tidak berutang pajak',
      not_allowed: 'Biaya sekolah dan kursus, tiket undian, dan barang\nDonasi lewat gaji Anda',
    },
    nz_family_boost: {
      title: 'FamilyBoost',
      allowed: 'Biaya pusat anak usia dini berizin, diklaim tiap kuartal',
      not_allowed: 'Biaya yang dibayar Childcare Subsidy\nDonasi ke pusat tersebut',
    },
    nz_income_protection: {
      title: 'Perlindungan penghasilan',
      allowed: 'Pertanggungan yang pembayarannya dikenai pajak',
      not_allowed: 'Asuransi jiwa',
    },
    nz_tax_agent: {
      title: 'Agen pajak',
      allowed: 'Biaya penyusunan SPT Anda\nBunga yang Anda bayar ke Inland Revenue',
      not_allowed: 'Denda',
    },
    nz_investment_costs: {
      title: 'Biaya investasi',
      allowed: 'Bunga pinjaman untuk membeli saham\nKomisi atas bunga atau dividen',
      not_allowed: 'Biaya bank dan bunga pinjaman rumah',
    },
    nz_imputation: {
      title: 'Kredit imputasi',
      allowed:
        'Kredit pada dividen Selandia Baru, yang juga ada di penghasilan lain Anda\nTidak pernah dibayarkan: sisanya dibawa ke tahun berikutnya',
      not_allowed: 'Dividen luar negeri',
    },
    jp_disaster: {
      title: 'Pembersihan setelah bencana',
      allowed:
        'Pembersihan puing dan perbaikan setelah badai, gempa bumi, atau salju, dalam setahun',
      not_allowed: 'Yang dibayar asuransi',
    },
    th_gpf: {
      title: 'Dana pensiun pemerintah (GPF)',
      allowed: 'Iuran Anda sendiri sebagai pegawai negeri (กบข.)',
      not_allowed: 'Iuran pemerintah',
    },
    th_spouse_life: {
      title: 'Asuransi jiwa pasangan',
      allowed:
        'Polis berjangka sepuluh tahun atau lebih untuk pasangan tanpa penghasilan, menikah sepanjang tahun',
      not_allowed: 'Pasangan yang berpenghasilan: mereka mengklaim sendiri',
    },
    de_spouse_work: {
      title: 'Biaya kerja pasangan Anda',
      allowed:
        'Perjalanan ke tempat kerja, hari-hari di rumah, peralatan, dan kursus orang lain yang ada di SPT Anda',
      not_allowed: 'Biaya Anda sendiri, yang punya baris sendiri',
    },
    de_riester: {
      title: 'Kontrak Riester',
      allowed:
        'Setoran Anda sendiri, tanpa tunjangan negara\nKontrak dari sebelum 2027: yang lebih baru punya batas lain dan tidak dihitung di sini',
      not_allowed: 'Kontrak tanpa sertifikat\nPensiun dasar (Rürup)',
    },
    pl_internet_last: {
      title: 'Internet, tahun kedua',
      allowed: 'Internet rumah atau seluler pada tagihan, jika pertama kali Anda klaim untuk 2026',
      not_allowed: 'Klaim pertama: keringanannya sudah berakhir\nRouter dan pemasangan',
    },
    fr_spouse_costs: {
      title: 'Biaya kerja pasangan Anda',
      allowed:
        'Perjalanan pulang pergi ke tempat kerja, menurut tabel resmi\nMakan di luar rumah, pakaian kerja, dan kursus',
      not_allowed: 'Lebih dari 40 km tiap arah tanpa alasan\nYang dibayar kembali pemberi kerja',
    },
    mx_subsidy: {
      title: 'Subsidi kerja',
      allowed: 'Bulan-bulan saat slip gaji Anda menunjukkannya, untuk gaji rendah',
      not_allowed: 'Bulan dengan gaji lebih tinggi',
    },
    mx_business_income: {
      title: 'Penghasilan usaha',
      allowed: 'Honorarium dan penjualan dengan CFDI',
      not_allowed: 'Penghasilan di bawah RESICO, yang punya SPT sendiri',
    },
    ph_donations_full: {
      title: 'Donasi yang dihitung penuh',
      allowed:
        'Proyek prioritas pemerintah\nLSM terakreditasi yang sertifikatnya menyatakan demikian',
      not_allowed: 'Donasi lain ke lembaga amal terakreditasi',
    },
    es_disabled_family: {
      title: 'Disabilitas dalam keluarga',
      allowed:
        'Setiap anak atau orang tua Anda yang memiliki surat keterangan, selama Anda bekerja atau menerima tunjangan\nMasing-masing separuh untuk anak yang diklaim kedua orang tua\nDibayarkan walaupun Anda tidak berutang pajak',
    },
    us_scholarship: {
      title: 'Donasi beasiswa sekolah',
      allowed: 'Donasi tunai ke kelompok beasiswa dalam daftar negara bagian Anda',
      not_allowed:
        'Donasi di negara bagian yang belum bergabung\nDonasi yang sama yang diklaim sebagai donasi\nYang sudah dikembalikan lewat kredit pajak negara bagian',
    },
    id_borne: {
      title: 'Pajak ditanggung pemerintah',
      allowed:
        'Gaji hingga Rp10 juta sebulan di sektor yang dicakup\nPemberi kerja menambahkannya ke gaji Anda',
    },
    kr_insurance_disabled: {
      title: 'Asuransi disabilitas',
      allowed: 'Polis khusus penyandang disabilitas, untuk Anda atau tanggungan',
      not_allowed: 'Premi yang sama yang sudah dihitung di atas',
    },
    kr_religious: {
      title: 'Donasi keagamaan',
      allowed: 'Gereja, kuil, dan lembaga keagamaan lain',
      not_allowed: 'Persembahan tanpa kwitansi',
    },
    se_rental_income: {
      title: 'Sewa',
      allowed:
        'Sewa rumah atau rumah liburan Anda sendiri: 40.000 kr dan seperlimanya tidak dipajaki',
      not_allowed: 'Apartemen koperasi, yang iuran bulanannya dihitung sebagai pengganti seperlima',
    },
    ie_widowed_parent: {
      title: 'Kredit orang tua janda atau duda',
      allowed: 'Orang tua dengan anak di rumah, dalam lima tahun setelah pasangan meninggal',
    },
    it_pay_bonus: {
      title: 'Bonus untuk gaji lebih rendah',
      allowed:
        'Karyawan yang tidak menerima bonus ini dalam gajinya\nDibayarkan walaupun Anda tidak berutang pajak',
    },
    de_alimony: {
      title: 'Nafkah untuk mantan pasangan',
      allowed:
        'Nafkah, dengan persetujuan mereka pada Anlage U\nAsuransi kesehatan dasar mereka ditambahkan, tidak dihitung di sini',
      not_allowed: 'Nafkah anak',
    },
    it_alimony: {
      title: 'Nafkah untuk mantan pasangan',
      allowed: 'Pembayaran berkala yang ditetapkan pengadilan',
      not_allowed: 'Nafkah anak\nSatu jumlah sekaligus',
    },
    it_disabled_care: {
      title: 'Perawatan disabilitas',
      allowed:
        'Perawat, terapis, petugas perawatan, dokter keluarga, dan obat, untuk Anda atau keluarga dekat',
      not_allowed: 'Dokter spesialis dan operasi: itu biaya medis',
    },
    it_music: {
      title: 'Musik untuk anak',
      allowed:
        'Konservatorium, paduan suara, band, dan sekolah musik terdaftar, untuk usia 5 sampai 18 tahun',
      not_allowed: 'Les privat\nPenghasilan di atas €36.000',
    },
    it_agent: {
      title: 'Agen properti',
      allowed: 'Biaya pembelian rumah utama Anda',
      not_allowed: 'Rumah yang Anda sewakan atau rumah kedua',
    },
    it_funeral: {
      title: 'Pemakaman',
      allowed: 'Pemakaman siapa pun, hingga batas untuk masing-masing',
      not_allowed: 'Makam yang dibeli di muka',
    },
    it_aids: {
      title: 'Alat bantu disabilitas',
      allowed: 'Kursi roda, lift, serta telepon atau komputer yang membantu',
      not_allowed: 'Pekerjaan bangunan yang juga diklaim sebagai renovasi',
    },
    ca_caregiver: {
      title: 'Jumlah pengasuh',
      allowed: 'Anak penyandang disabilitas, atau kerabat dewasa yang bergantung pada Anda',
    },
    any_business_income: {
      title: 'Penghasilan usaha',
      allowed:
        'Pembayaran klien, penjualan, dan komisi\nSemua yang dihasilkan usaha Anda pada tahun itu',
      not_allowed: 'Gaji Anda\nPinjaman dan uang Anda sendiri yang disetor',
    },
    br_business_expense: {
      title: 'Biaya usaha',
      allowed: 'Sewa, listrik, telepon, perlengkapan, dan karyawan untuk pekerjaan Anda',
      not_allowed:
        'Bahan bakar, transportasi, dan parkir, kecuali Anda perwakilan penjualan\nPeralatan dan leasing\nPengeluaran pribadi',
    },
    fr_rental_expense: {
      title: 'Biaya properti sewaan',
      allowed:
        'Perbaikan, peningkatan rumah, asuransi, pajak properti, dan biaya agen\nBunga pinjaman, sejauh tertutup uang sewa',
      not_allowed:
        'Bunga pinjaman di atas uang sewa: menunggu sewa berikutnya\nMembangun atau memperluas\nCicilan pokok pinjaman',
    },
    br_rental_expense: {
      title: 'Biaya properti sewaan',
      allowed:
        'Pajak properti (IPTU) dan iuran kondominium yang Anda bayar\nBiaya agen, platform, dan penagihan',
      not_allowed:
        'Perbaikan, asuransi, dan peningkatan nilai properti\nBunga dan cicilan pinjaman',
    },
    tr_business_income: {
      title: 'Penghasilan usaha',
      allowed:
        'Pembayaran klien, penjualan, dan komisi\nSemua yang dihasilkan usaha Anda pada tahun itu',
      not_allowed:
        'Gaji Anda\nLaba dengan metode sederhana (basit usul)\nPenghasilan konten atau aplikasi lewat rekening bank yang memotong 15%',
    },
    tr_rental_expense: {
      title: 'Biaya properti sewaan',
      allowed:
        'Perbaikan, asuransi, pajak properti, dan biaya agen\n5% dari harga beli satu rumah yang disewakan, selama lima tahun, dan sewa rumah yang Anda tempati sendiri, hingga sebesar sewa yang Anda terima',
      not_allowed: 'Bunga pinjaman\nPeningkatan nilai properti',
    },
    any_business_expense: {
      title: 'Biaya usaha',
      allowed:
        'Biaya yang hanya untuk usaha\nPerangkat lunak, perlengkapan, iklan, perjalanan ke klien',
      not_allowed: 'Pengeluaran pribadi\nDenda',
    },
    no_rental_income: {
      title: 'Sewa',
      allowed:
        'Sewa dari properti yang tidak Anda tempati\nSewa jangka pendek rumah sendiri atau rumah liburan, di bawah 30 hari: masukkan 85% dari jumlah di atas 15.000 kr, tanpa biaya',
      not_allowed:
        'Bagian rumah sendiri yang disewakan lebih lama, jika Anda memakai minimal separuh rumah itu: bebas pajak',
    },
    any_rental_income: {
      title: 'Penghasilan sewa',
      allowed: 'Sewa yang diterima pada tahun itu',
      not_allowed: 'Uang jaminan yang bisa dikembalikan\nUang hasil penjualan properti',
    },
    vn_rental_income: {
      title: 'Penghasilan sewa',
      allowed: 'Sewa yang diterima pada tahun itu',
      not_allowed:
        'Sewa jangka pendek: dihitung sebagai usaha\nUang jaminan yang bisa dikembalikan',
    },
    cn_rental_income: {
      title: 'Penghasilan sewa',
      allowed: 'Sewa yang diterima pada tahun itu, dikurangi pajak yang Anda bayar atas sewa itu',
      not_allowed: 'Uang jaminan yang bisa dikembalikan\nUang hasil penjualan properti',
    },
    cn_repairs: {
      title: 'Perbaikan properti sewaan',
      allowed: 'Perbaikan dengan faktur, hingga ¥800 sebulan',
      not_allowed: 'Peningkatan nilai properti dan perabot',
    },
    ie_rental_expense: {
      title: 'Biaya properti sewaan',
      allowed: 'Perbaikan, asuransi, biaya agen dan RTB, serta bunga pinjaman',
      not_allowed: 'Local Property Tax\nCicilan pokok pinjaman\nPeningkatan nilai properti',
    },
    any_rental_expense: {
      title: 'Biaya properti sewaan',
      allowed: 'Perbaikan, asuransi, pajak properti, dan biaya agen',
      not_allowed: 'Cicilan pinjaman, selain bunga jika diizinkan\nPeningkatan nilai properti',
    },
  },
};

export default id;
