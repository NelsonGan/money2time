const fil = {
  countries: {
    MY: 'Malaysia',
    SG: 'Singapore',
    ID: 'Indonesia',
    PH: 'Pilipinas',
    TH: 'Thailand',
    VN: 'Vietnam',
    BN: 'Brunei',
    IN: 'India',
    HK: 'Hong Kong',
    TW: 'Taiwan',
    CN: 'China',
    JP: 'Japan',
    KR: 'Timog Korea',
    AU: 'Australia',
    NZ: 'New Zealand',
    GB: 'United Kingdom',
    IE: 'Ireland',
    US: 'Estados Unidos',
    CA: 'Canada',
    DE: 'Germany',
    FR: 'France',
    NL: 'Netherlands',
    ES: 'Spain',
    IT: 'Italy',
    PT: 'Portugal',
    PL: 'Poland',
    SE: 'Sweden',
    NO: 'Norway',
    DK: 'Denmark',
    TR: 'Türkiye',
    UA: 'Ukraine',
    AE: 'United Arab Emirates',
    SA: 'Saudi Arabia',
    BR: 'Brazil',
    MX: 'Mexico',
  },
  year_hint: 'Kita mula {{start}} hanggang {{end}}',
  estimated: 'Tantiya',
  apart: 'Hiwalay na binubuwisan',
  nothing_title: 'Walang personal income tax sa {{country}}',
  nothing_body: 'Walang kailangang i-claim o i-file.',
  non_resident:
    'Iba ang patakaran sa buwis ng mga non-resident, at kadalasan ay walang ganitong mga claim, kaya wala nang kailangang subaybayan.',
  withheld: 'Buwis na na-withhold ({{withheld}})',
  paid_yourself: 'Buwis na binayaran mo mismo',
  bank_tax: 'Buwis na ini-withhold ng bangko, o binayaran mo',
  income_hint:
    'Mula sa {{document}} mo: ang “{{salary}}” ang sahod mo, at ang “{{withheld}}” ang buwis na kinaltas dito.',
  prefilled:
    'Na-prefill mula sa {{count}} entry ng sahod noong {{year}}. Gawin itong “{{salary}}” sa {{document}} mo, ang sahod mo bago ang buwis.',
  add_paid: 'Idagdag ang buwis na kinaltas sa sahod mo para makita ang refund mo.',
  statement_hint: 'Hindi kailangan ng resibo. Gamitin ang {{document}} o taunang statement mo.',
  other_income:
    'Interes, dividend, royalty at anumang iba pang kita na kasama ng sahod mo sa return mo.',
  other_income_apart:
    'Royalty, kita mula sa ibang bansa at anumang iba pang kitang binubuwisan kasama ng sahod mo. Huwag isama ang interes at dividend: hiwalay ang buwis nila.',
  deductions: 'Mga bawas',
  credits: 'Mga tax credit',
  gives_income: '{{amount}} na bawas sa kita mo',
  gives_tax: '{{amount}} na bawas sa buwis mo',
  amount_placeholder: 'hal. Taunang statement',
  disclaimer:
    'Tantiya lang ito, batay sa mga patakaran ng {{authority}} ayon sa pagkakalathala. Hindi nagfa-file para sa iyo ang Tax Relief at hindi ito kapalit ng payo ng eksperto.',
  summary_other: 'Negosyo at paupahan',
  summary_footer:
    'Tantiya mula sa Money2Time. Ihambing ito sa {{document}} at mga taunang statement mo.',
  hk_provisional: 'Provisional tax na nabayaran na',
  hk_other_income:
    'Pensiyon at iba pang kitang binubuwisan tulad ng sahod mo. Hindi binubuwisan ang interes, dividend at tubo sa share: huwag isama ang mga ito.',
  tw_other_income:
    'Ang bahaging may buwis ng pensiyon at iba pang kita sa return mo, pati sa asawa mo. Sa mga fee sa pagsusulat at lecture, 70% ng lampas NT$180,000 ang binibilang. May sariling row ang interes at dividend.',
  de_other_income:
    'Ang bahaging may buwis ng pensiyon (Besteuerungsanteil) bawas €102, royalty at kita mula sa ibang bansa. Huwag isama ang interes at dividend: hiwalay ang buwis nila.',
  kr_other_income:
    'Pampublikong pensiyon pagkatapos ng sarili nitong bawas (연금소득공제), royalty at iba pang kitang binubuwisan kasama ng sahod mo. Huwag isama ang interes at dividend: hiwalay ang buwis nila.',
  th_other_income:
    'Royalty, kita mula sa ibang bansa at anumang iba pang kitang binubuwisan kasama ng sahod mo. Sa sahod napupunta ang pensiyon. Huwag isama ang interes at dividend: hiwalay ang buwis nila.',
  pensions_income:
    'Mga pensiyon, kita mula sa ibang bansa at anumang iba pang kitang binubuwisan kasama ng sahod mo. Huwag isama ang interes at dividend: hiwalay ang buwis nila.',
  pt_other_income: 'Mga pensiyon. Huwag isama ang interes at dividend: hiwalay ang buwis nila.',
  pension_free_income:
    'Kita mula sa ibang bansa at anumang iba pang kitang binubuwisan kasama ng sahod mo. Huwag isama ang state pension, na walang buwis, at ang interes at dividend, na hiwalay ang buwis.',
  tr_other_income:
    'Kita mula sa ibang bansa at anumang iba pang binubuwisan kasama ng sahod mo, at kalahati ng dividend mo kapag lampas sa taunang limit ang kalahating iyon (₺400,000 sa 2026). Huwag isama ang pensiyon ng estado, na walang buwis, at interes, na hiwalay ang buwis.',
  ua_income_abroad:
    'Kita mula sa ibang bansa at anumang iba pang kitang binubuwisan kasama ng sahod mo, na dapat i-declare bago mag-30 Abril. Huwag isama ang pensiyon ng estado, na walang buwis, at ang interes at dividend, na hiwalay ang buwis.',
  payment_dates: 'Kung hulugan ang bayad mo sa buwis',
  other_dates: 'Iba pang petsa',
  vn_rent_return: 'Return para sa upa (01/BĐS)',
  vn_employer: 'Ang employer mo ang nag-aayos nito para sa iyo',
  vn_business_return: 'Return para sa negosyo (02/CNKD-TNCN-QTT)',
  cn_business_return: 'Return para sa negosyo (经营所得 B表)',
  gb_register: 'Sabihin sa HMRC, kung hindi ka nag-file noong nakaraang taon',
  instalment: 'Hulog {{n}} sa {{count}}',
  interim: 'Pansamantalang bayad',
  th_half_year: 'Kalahating-taong return (ภ.ง.ด.94)',
  gb_other_income:
    'Mga pensiyon, benepisyo at iba pang kitang may buwis sa return mo. May sarili nilang row ang interes at dividend. Huwag isama ang mga ISA.',
  ie_other_income:
    'Kita mula sa ibang bansa at iba pang kita sa return mo. Sa sahod napupunta ang pensiyon mula sa trabaho, at may sariling tanong ang State pension. Huwag isama ang interes sa deposito: pinal na ang DIRT dito.',
  us_other_income:
    'Mga pensiyon, ang bahagi ng Social Security na may buwis, unemployment pay at iba pang kita sa return mo. May sarili nilang row ang interes at dividend.',
  us_estimated: 'Tinatayang buwis na binayaran mo',
  au_other_income:
    'Interes, dividend kasama ang franking credit nila, mga pensiyon at benepisyong may buwis, at ang bahagi ng capital gains na binubuwisan.',
  ca_other_income:
    'Interes, mga pensiyon, kalahati ng capital gains mo, at dividend sa halagang may buwis ayon sa mga slip mo.',
  fr_other_income:
    'Mga pensiyon, at sustento na natanggap mo. Kusang ibinabawas ang sampung porsiyento para sa mga pensiyon. Huwag isama ang interes at dividend: hiwalay ang buwis nila.',
  nl_other_income:
    'Pensiyon ng estado at iba pang pensiyon, mga benepisyo at alimony mula sa partner na natanggap mo; hindi binibilang dito ang health contribution sa alimony. Huwag isama ang ipon at puhunan: hiwalay ang buwis nila, sa box 3.',
  es_other_income:
    'Iba pang kita sa general scale, kasama ang imputed rent ng pangalawang bahay. Sa sahod napupunta ang pensiyon o unemployment benefit. May sariling row ang interes at dividend.',
  id_other_income:
    'Royalty, upa sa sasakyan, kita mula sa ibang bansa at iba pang kita sa return mo. Huwag isama ang may final tax, gaya ng interes sa bangko at dividend.',
  ph_other_income:
    'Iba pang kita sa return mo. Huwag isama ang interes sa bangko at dividend: pinal na ang buwis nila.',
  se_other_income:
    'Mga pensiyon at iba pang kitang kinita sa trabaho sa return mo. May sariling tanong ang sickness at parental benefit, at may sariling row ang interes at dividend.',
  no_other_income:
    'Mga pensiyon mula sa Nav o employer. Ang disability benefit at AAP ay sa sahod napupunta. May sarili nilang row ang interes at dividend. Hindi kinukuwenta rito ang wealth tax.',
  dk_other_income:
    'Mga pensiyon, benepisyo, SU at iba pang kita na walang AM-bidrag. May sarili nilang row ang interes, dividend at gains.',
  br_other_income:
    'Mga pensiyon at iba pang kitang may buwis, hindi kasama ang 13th month pay, profit sharing o dividend: hiwalay ang buwis nila. Kapag lampas R$600,000 sa isang taon kasama ang dividend, maaaring may minimum tax na hindi kinukuwenta rito.',
  mx_other_income:
    'Tunay na interes mula sa taunang statement ng bangko mo at iba pang kita sa return mo. Binibilang lang ang pensiyon kapag lampas 15 UMA kada araw, mga $53,500 kada buwan. May sariling row ang dividend.',
  in_other_income:
    'Interes, dividend at family pension bawas ang isang-katlo nito, hanggang ₹25,000 (₹15,000 sa lumang regime). Ang pensiyon mula sa employer mo ay sa sahod napupunta. Huwag isama ang capital gains, lottery at crypto.',
  cn_other_income:
    'Ang bahaging may buwis ng bayad sa may-akda (56%) at royalty (80%). Kung “Paupahan” lang ang pinili mo, piliin din ang “Negosyo o freelance” na may “Bayad sa serbisyo”: saka lang mabibilang ang mga claim mo. Huwag isama ang interes at dividend: binubuwisan na ang mga ito sa mismong pinagmulan.',
  nz_other_income:
    'NZ Super, interes, dividend kasama ang imputation credit nila, at bayad sa contractor. Huwag isama ang kita sa PIE at KiwiSaver: hiwalay ang buwis nito.',
  jp_other_income:
    'Mga pampublikong pensiyon matapos ang sarili nilang bawas (公的年金等控除), at bawas pa ng ¥100,000 kung may sahod ka rin, royalty at iba pang kitang binubuwisan kasama ng sahod mo. Huwag isama ang interes at dividend: hiwalay ang buwis nila.',
  section: {
    donations: 'Mga donasyon',
  },
  section_note: {
    donations: 'Itago ang opisyal na resibo ng bawat donasyon.',
  },
  rules: {
    off_income: 'Ibinabawas sa kita mo bago ang buwis.',
    part_off_income: '{{percent}} nito ay ibinabawas sa kita mo bago ang buwis.',
    scale_off_income: 'Ibinabawas sa kita mo bago ang buwis, ayon sa opisyal na scale.',
    off_tax: 'Direktang ibinabawas sa buwis mo.',
    no_cash: 'Binibilang lang kapag binayaran gamit ang card o transfer.',
    part_off_tax: '{{percent}} nito ay ibinabawas sa buwis mo.',
    scale_off_tax: 'Ibinabawas sa buwis mo, ayon sa opisyal na scale.',
    per_day: '{{amount}} bawat araw.',
    per_hour: '{{amount}} bawat oras.',
    per_km: '{{amount}} bawat kilometro.',
    per_mile: '{{amount}} bawat milya.',
    refundable: 'Ibinabayad kahit wala kang utang na buwis.',
    above: 'Ang bahaging lampas sa {{amount}} lang ang binibilang.',
    above_share: 'Ang bahaging lampas sa {{percent}} ng kita mo lang ang binibilang.',
    above_lower:
      'Ang bahaging lampas sa {{amount}}, o {{percent}} ng kita mo kung mas mababa iyon, ang binibilang.',
    above_formula: 'Ang bahaging lampas sa threshold na nakabatay sa kita mo lang ang binibilang.',
    up_to_share: 'Hanggang {{percent}} ng kita mo.',
    follows_income: 'Sumusunod sa kita mo ang limit.',
    shares: 'Iisang limit ang gamit nito at ng {{name}}.',
    each_child: 'May sariling limit ang bawat anak, kaya huwag isama ang lampas dito.',
    each_person: 'May sariling limit ang bawat tao, kaya huwag isama ang lampas dito.',
    beats:
      'Nakakatulong kapag lumampas na sa {{amount}} na makukuha mo na rin ang kabuuan ng mga ganitong gastos.',
    estimated: 'Tinatantiya mula sa sahod mo hanggang makapaglagay ka ng totoong halaga.',
    both: 'Pagsamahin ang sa iyo at sa asawa mo.',
    group: 'Iisang limit na {{cap}} ang pinagsasaluhan ng mga ito.',
    on_return: 'Sa return mo: {{name}}',
    cn_repairs: 'Ibinabawas sa upa bago ang buwis nito.',
    gb_pension:
      'Ang provider mo ang nagki-claim ng basic rate at siya na ang nagdaragdag nito. Ang bayad mo na lampas sa rate na iyon ay ibinabalik dito.',
    gb_gift_aid:
      'Ang charity ang nagki-claim ng basic rate at siya na ang nagdaragdag nito. Ang bayad mo na lampas sa rate na iyon ay ibinabalik dito.',
    ca_credit: 'Ibinabawas sa buwis mo sa pinakamababang federal at provincial na rate.',
    fr_real_costs:
      'Ito ang binibilang kapalit ng sampung porsiyentong ibinabawas sa sahod mo, kapag mas malaki ito.',
    pt_union: 'Dalawang beses itong ibinabawas sa kita mo.',
    pt_self_social:
      'Ibinabawas sa kita mo sa negosyo, para sa bahaging lampas sa ikasampung bahagi ng mga natanggap mo.',
    se_on_invoice:
      'Ibinawas na sa invoice, kaya hindi nito binabago ang refund mo. Binibilang pa rin ang taunang limit.',
    dk_local:
      'Ibinabawas sa kita mo para sa municipal at church tax, kaya halos isang-kapat ng halaga ang katumbas nito.',
    dk_interest:
      'Ibinabawas sa kita mo para sa municipal at church tax, na may maliit na dagdag na credit hanggang sa taunang limit.',
    ph_payroll: 'Hindi na ito isinama ng employer mo sa taxable na sahod mo.',
    br_full_tax:
      'Ibinabawas sa buwis mo sa buong modelo, kapag lumampas ang mga claim mo sa flat na dalawampung porsiyentong diskuwento.',
    br_full:
      'Binibilang sa buong modelo, kapag lumampas ang mga claim mo sa flat na dalawampung porsiyentong diskuwento.',
    in_old: 'Binibilang sa lumang regime lang. Ang mas mura sa dalawang regime ang ginagamit.',
    in_rent:
      'Binibilang sa lumang regime lang, para sa upang lampas sa ikasampung bahagi ng sahod mo, hanggang sa isang limit.',
    de_riester:
      'Ibinabawas sa kita mo kapag mas malaki ang natitipid nito kaysa sa mga allowance ng estado, na babawiin naman.',
  },
  extras: {
    surcharge: 'Surcharge',
    local: 'Local income tax',
    church: 'Church tax',
    social: 'Mga social contribution',
    hk_property: 'Property tax',
    hk_profits: 'Profits tax',
    business_tax: 'Buwis sa negosyo mo',
    rental_tax: 'Buwis sa upa mo',
    jp_surtax: 'Reconstruction surtax',
    tw_dividends: 'Buwis sa dividend na 28%',
    gb_class4: 'Class 4 National Insurance',
    gb_child_benefit: 'Child Benefit charge',
    gb_gift_aid: 'Gift Aid tax na sasagutin',
    ie_usc: 'Universal Social Charge',
    ie_prsi: 'PRSI',
    us_self_employment: 'Self-employment tax',
    us_medicare: 'Dagdag na Medicare at buwis sa investment',
    au_medicare: 'Medicare levy',
    au_surcharge: 'Medicare levy surcharge',
    au_study_loan: 'Bayad sa study loan',
    ca_provincial: 'Provincial tax',
    ca_health_premium: 'Ontario Health Premium',
    ca_cpp: 'CPP sa negosyo mo',
    de_child_benefit: 'Child benefit na ibinawas',
    de_trade_tax: 'Trade tax',
    fr_high_income: 'High-income contribution',
    nl_adjustment: 'Limit sa mga bawas sa pinakamataas na rate',
    nl_health: 'Kontribusyon sa health insurance (Zvw)',
    it_region: 'Regional surcharge',
    it_town: 'Municipal surcharge',
    pl_solidarity: 'Solidarity levy',
    se_pension_fee: 'General pension fee',
    se_fees: 'Mga bayad sa libing, simbahan at public service',
    se_house_fee: 'Property fee',
    se_pension_tax: 'Payroll tax sa ipon sa pensiyon',
    se_capital: 'Buwis sa kapital',
    no_bracket: 'Bracket tax',
    no_insurance: 'National insurance',
    dk_am: 'AM-bidrag',
    dk_shares: 'Buwis sa dividend at gains',
    ua_levy: 'Military levy',
    ua_other_income: 'Buwis sa iba pang kita',
    in_cess: 'Health and education cess',
    cn_bonus: 'Buwis sa year-end bonus mo',
    nz_acc: 'ACC earners’ levy',
    jp_surtax_defence: 'Reconstruction at defence surtax',
    de_riester: 'Mga Riester allowance na binawi',
    se_invoices: 'Mga RUT, ROT at green credit na ibabalik',
    ca_oas: 'Old age security na ibabalik',
  },
  filing: {
    form: '{{form}}',
    sign_in: 'Mag-sign in sa {{portal}} gamit ang {{login}}.',
    open: 'Buksan ang {{form}} para sa {{year}}.',
    check_pay: 'Suriin ang sahod at buwis na nakalagay na, ihambing sa {{document}} mo.',
    add_income: 'Idagdag ang kita mo sa negosyo, paupahan o iba pa, at ang mga gastos nito.',
    claims: 'Ilagay ang bawat claim mula sa buod ng pag-file mo sa ibaba.',
    submit: 'Ihambing ang resulta sa tantiya mo rito, saka i-submit bago ang {{date}}.',
    pay: 'Bayaran ang anumang balanse bago ang {{date}}. Mapupunta ang refund sa bank account mo.',
    pay_bill: 'Hintayin ang bill sa buwis at bayaran ito sa petsang nakasulat doon.',
    refund: 'Mapupunta ang refund sa bank account mo.',
    keep: 'I-save ang kumpirmasyon, saka markahang na-file ang return na ito.',
    kr_data: 'Mula 15 Enero, buksan ang data ng taunang settlement (연말정산 간소화) sa Hometax.',
    kr_add: 'Idagdag ang mga resibong hindi nito nakuha, gaya ng salamin, upa o donasyon.',
    kr_employer:
      'Ibigay ang data at ang deduction form mo sa employer mo bago ang araw na itinakda nila.',
    kr_result: 'Kasama ng sahod mo sa Pebrero ang refund, o ang natitira pang babayaran.',
    kr_missed: 'May nakalimutan? I-claim ito sa return sa Mayo, o sa loob ng limang taon.',
    us_open:
      'Buksan ang IRS Free File o ang tax software mo at simulan ang {{form}} para sa {{year}}.',
    us_state: 'Karamihan sa mga estado ay may sariling return: i-file din iyon.',
    ca_open:
      'Simulan ang {{form}} para sa {{year}} sa {{portal}} software, at hayaang punan nito ang mga slip mo mula sa {{login}} mo.',
    ca_quebec:
      'I-file din sa Revenu Québec ang sariling return ng Quebec (TP-1), sa parehong araw.',
    it_payroll:
      'Idinaragdag ng employer mo ang refund sa sahod mo mula Hulyo, o kinakaltas nila rito ang babayaran.',
    pt_invoices: 'Suriin ang mga invoice mo sa e-Fatura bago matapos ang Pebrero.',
    ph_substituted:
      'Isang employer buong taon, tama ang kinaltas na buwis, walang ibang kita, at ganoon din ang asawa mo? Kung gayon, ang {{document}} mo na ang bilang na return mo, at wala nang ipa-file.',
    ph_open: 'Buksan ang {{form}} sa {{portal}} package at punan ang {{login}} mo.',
    br_parts:
      'Higit sa R$100 ang babayaran? Puwede itong hulugan hanggang 8 buwan, may interes simula sa ikalawa.',
    ph_half:
      'Mahigit ₱2,000 ang babayaran? Puwedeng ipagpaliban hanggang 15 Oktubre ang kalahati nito.',
    gb_no_return:
      'Kung sahod lang ang kita mo, baka hindi mo kailangan ng return: i-claim online ang job expenses at pension relief, hanggang apat na taon pabalik.',
    gb_digital:
      'Kung higit sa {{limit}} kada taon ang kita mo mula sa negosyo at upa bago ang gastos, gumamit ng software para sa Making Tax Digital: due ang mga update sa 7 Agosto, 7 Nobyembre, 7 Pebrero at 7 Mayo.',
    nz_acc: 'Ang ACC mismo ang naniningil ng levy sa negosyo mo: hindi ito binibilang dito.',
    id_rent:
      'Ang 10% sa upa ay dapat bayaran bago mag-15 ng buwan matapos mong matanggap ang upa, maliban kung ibinawas na ito ng kumpanyang umuupa sa iyo.',
    vn_vat:
      'Kapag lampas ₫1 bilyon kada taon ang negosyo o upa, may VAT ka rin, na hindi binibilang dito.',
    cn_rent_monthly:
      'Hindi kasama ang upa sa return na ito: i-declare ito sa loob ng 15 araw pagkatapos ng bawat buwan.',
    tr_payroll:
      'Ibigay sa employer mo ang mga resibo ng insurance, union dues at disability report: binibilang ang mga ito sa payroll, buwan-buwan.',
    tr_no_return:
      'Kung iisa ang employer mo at walang upa o negosyo, walang return na ifa-file. Pinal na ang buwis mo sa payroll.',
    ua_single_quarterly:
      'Hiwalay ang single-tax return (Декларація платника єдиного податку): i-file ito sa loob ng 40 araw pagkatapos ng bawat quarter, ang huli ay hanggang {{single}}.',
    ua_single_yearly:
      'Hiwalay ang single-tax return (Декларація платника єдиного податку): i-file ito isang beses sa isang taon, hanggang {{single}}.',
    nz_automatic:
      'Kusang kinukuwenta ng Inland Revenue ang buwis mo mula huling bahagi ng Mayo. Suriin ang resulta sa {{portal}}.',
    nz_other_costs:
      'Idagdag sa assessment na iyon ang income protection, bayad sa tax agent o gastos sa investment.',
    nz_separate:
      'I-claim nang hiwalay ang mga donasyon at childcare sa {{portal}}: hiwalay silang binabayaran, hanggang apat na taon pabalik.',
  },
  checklist: {
    document: 'Ang {{document}} mo para sa {{year}}, mula sa bawat employer.',
    statements: 'Mga taunang statement para sa insurance, pensiyon at utang.',
    receipts: 'Mga resibo at invoice para sa mga ki-claim mo.',
    business: 'Kita at gastos sa negosyo, kasama ang mga invoice nila.',
    rental: 'Natanggap na upa, at mga resibo ng gastos mo sa ari-arian.',
    investments: 'Taunang statement ng interes at dividend.',
    keep: 'Itago ang mga resibo at tala nang {{years}} taon.',
  },
  questions: {
    resident: {
      title: 'Nanirahan ka ba roon sa halos buong {{year}}?',
      info: 'Kapag kalahati ng taon o higit pa, kadalasan ay tax resident ka na.',
    },
    marital: {
      title: 'Estado sibil',
    },
    disabled: {
      title: 'May opisyal bang kinikilalang kapansanan ka?',
    },
    incomeTypes: {
      title: 'Paano ka kumikita?',
    },
    children: {
      title: 'Mga anak na sinusuportahan mo',
    },
    hk_spouse: {
      title: 'Asawa mo',
      info: 'Ang married allowance ay para sa asawang walang sahod, o kapag pinagsama ang assessment ninyo. Hindi kailanman mas mahal kapag pinagsama: dalawang bill ang ibibigay ng IRD kapag mas mura iyon.',
      options: {
        none: 'Walang sahod',
        separate: 'Hiwalay ang assessment',
        joint: 'Pinagsamang assessment',
      },
    },
    hk_home: {
      title: 'Tirahan mo',
      info: 'Binibilang ang upa sa ilalim ng stamped tenancy kapag wala sa inyong dalawa ang may-ari ng bahay sa Hong Kong.',
      options: {
        rent: 'Umuupa ako',
        loan: 'Nagbabayad ako ng home loan',
        neither: 'Wala sa dalawa',
      },
    },
    hk_sole_carer: {
      title: 'Ikaw ba mismo ang pangunahing nag-aalaga sa kanila?',
      info: 'Hindi sa taong kasal kayo at magkasamang nakatira kahit sa bahagi lang nito.',
    },
    hk_home_with_child: {
      title: 'May anak bang ipinanganak mula 25 Oktubre 2023 na nakatira sa iyo?',
      info: 'Hindi bababa sa anim na buwan sa taon. Tumataas nito ang limit sa upa o interes ng home loan.',
    },
    hk_dependants: {
      title: 'Pamilyang sinusuportahan mo',
      info: 'Mga magulang at lolo at lola ng alinman sa inyo, na nakatira sa Hong Kong at hindi kini-claim ng iba. Kung hindi mo sila kasama sa bahay: nagbigay ka sa kanila ng hindi bababa sa HK$12,000 sa taon.',
    },
    hk_insurance: {
      title: 'Voluntary health insurance (VHIS)',
      info: 'Ikaw, ang asawa mo, mga anak, magulang, lolo at lola, at mga kapatid sa certified plan na hawak mo o ng asawa mo.',
    },
    vn_region: {
      title: 'Minimum wage region ng pinagtatrabahuhan mo',
      info: 'Dito nakabatay kung gaano kalaki sa sahod mo ang kakaltasan para sa unemployment insurance. Karamihan sa malalaking lungsod ay region I.',
    },
    vn_dependants: {
      title: 'Mga umaasa sa iyo',
      info: 'Mga anak na wala pang 18, o nag-aaral at maliit ang kita; asawa o magulang na lampas na sa edad ng pagtatrabaho o hindi na makapagtrabaho, at maliit ang kita. Bawat isa ay binibilang para sa isang taxpayer, kapag nairehistro na.',
    },
    kr_spouse: {
      title: 'Maliit o walang kita ba ang asawa mo?',
      info: 'Kita na hanggang ₩1 milyon sa isang taon, o sahod na hanggang ₩5 milyon. Mula 2027, ₩3 milyon at ₩7.5 milyon.',
    },
    kr_newly_wed: {
      title: 'Nairehistro mo ba ang kasal mo noong {{year}}?',
    },
    kr_woman: {
      title: 'Babae ka bang may asawa, o namumuno sa sambahayang may mga umaasa?',
      info: 'Nagbibigay ito ng maliit na dagdag na bawas kapag ₩30 milyon o mas mababa ang kita mo.',
    },
    kr_expense_rate: {
      title: 'Simple expense rate ng work code mo',
      info: 'Ang 단순경비율 na ipinapakita ng Hometax para sa code mo; 64.1% para sa iba pang personal na serbisyo. Para ito sa kitang wala pang ₩36 milyon noong nakaraang taon, o unang taon na wala pang ₩75 milyon: kung hindi, ilagay ang 0 at idagdag ang tunay mong gastos. Kung walang sahod, ang mga donasyon sa charity ay ganoong gastos.',
    },
    kr_small_firm: {
      title: 'Income tax relief para sa maliit na kompanya',
      info: 'Kung nag-apply ka lang para dito sa pamamagitan ng employer mo. Kabataan: 15 hanggang 34 noong sumali ka. Iba pa: 60 pataas, may kapansanan, o bumalik mula sa career break. Simula 2027, may ilang rehiyong nagbibigay ng hanggang 90% sa grupong Iba pa, hindi binibilang dito.',
      options: {
        none: 'Wala',
        youth: 'Kabataan (90%)',
        other: 'Iba pa (70%)',
      },
    },
    kr_children: {
      title: 'Mga anak na sinusuportahan mo',
      info: 'Edad 20 pababa at maliit ang kita. Binibilang ang batang may kapansanan sa anumang edad.',
    },
    kr_dependants: {
      title: 'Iba pang sinusuportahan mo',
      info: 'Pamilyang maliit ang kita at hindi kini-claim ng ibang tao.',
    },
    kr_home: {
      title: 'Tirahan mo',
      info: 'Binibilang lang ang upa, deposit loan at housing savings kapag walang bahay ang sambahayan mo sa 31 Disyembre.',
      options: {
        rent: 'Buwanang upa',
        jeonse: 'Jeonse, may loan',
        free: 'Walang sariling bahay, upa o loan',
        own: 'May-ari, may mortgage',
        paid: 'May-ari, walang mortgage',
      },
    },
    kr_mortgage_kind: {
      title: 'Mortgage mo',
      options: {
        both: '15+ taon, fixed rate at nagbabayad ng principal',
        one: '15+ taon, isa sa dalawa',
        neither: '15+ taon, wala sa dalawa',
        short: '10 hanggang 15 taon, fixed rate o nagbabayad ng principal',
      },
    },
    th_spouse: {
      title: 'Asawa mo',
      info: 'Pinagsasama ng joint return ang kita ninyong dalawa sa iisang scale, kaya bihira itong mas mura kapag pareho kayong kumikita.',
      options: {
        none: 'Walang kita',
        separate: 'Hiwalay mag-file',
        joint: 'May kita, kasama kong mag-file',
      },
    },
    th_senior: {
      title: '65 anyos ka na ba o pataas, o may disability card ka?',
    },
    th_spouse_senior: {
      title: '65 taong gulang pataas ba ang asawa mo, o may disability card?',
    },
    th_trade: {
      title: 'Ano ang ginagawa ng negosyo mo?',
      info: 'Karamihan ng mga negosyo ay puwedeng magbawas ng flat na bahagi para sa gastos, nang walang resibo. Binibilang ang tunay na gastos kapag mas mataas ito, pero hindi sa bayad sa freelance: kalahati nito ang ibinabawas, hanggang ฿100,000 kasama ng sahod.',
      options: {
        shop: 'Tindahan, pagkain o transportasyon',
        freelance: 'Bayad sa freelance o komisyon',
        profession: 'Abogasya, engineering o accounting',
        medicine: 'Medisina o fine arts',
        other: 'Iba pa',
      },
    },
    th_children: {
      title: 'Mga anak na sinusuportahan mo',
      info: 'Wala pang 20, o hanggang 25 kung nasa higher education, at may kitang wala pang 30,000 baht. Bilangin ang bawat batang naipanganak para sa pagkakasunod-sunod.',
    },
    th_dependants: {
      title: 'Iba pang sinusuportahan mo',
      info: 'Mga magulang na 60 pataas na may kitang hanggang 30,000 baht, na isang anak lang ang puwedeng mag-claim. Binibilang ang mga magulang ng asawa kapag walang kita ang asawa mo.',
    },
    jp_age: {
      title: 'Edad mo sa 31 Disyembre',
    },
    jp_spouse_pay: {
      title: 'Sahod ng asawa mo sa taon',
      info: 'Bago ang buwis; 0 kung wala. Lumiliit ang bawas kapag lampas ¥1.69 milyon at nawawala sa ¥2.07 milyon.',
    },
    jp_spouse_70: {
      title: '70 anyos na ba o pataas ang asawa mo?',
    },
    jp_blue: {
      title: 'Paano mo iniingatan ang mga libro mo?',
      info: 'Kailangan ng pag-apruba mula sa tax office bago mag-15 Marso ng taon para sa blue return. Para sa upa mula sa wala pang sampung kuwarto o limang bahay, piliin ang simpleng libro. Simula 2027, walang bawas ang simpleng libro para sa negosyong may natanggap na lampas ¥10 milyon dalawang taon bago iyon.',
      options: {
        white: 'White return',
        simple: 'Blue, simpleng libro',
        books: 'Blue, double entry',
        full: 'Blue, double entry at e-Tax',
        ebooks: 'Blue, aprubadong e-book at e-Tax',
      },
    },
    jp_pension: {
      title: 'Ang katayuan mo sa pensiyon',
      info: 'Dito nakabatay kung magkano ang puwede mong ibayad sa iDeCo.',
      options: {
        employee: 'Empleyado',
        companyPension: 'Empleyadong may company pension',
        civilServant: 'Civil servant',
        selfEmployed: 'Self-employed',
        spouse: 'Asawang dependent',
      },
    },
    jp_family: {
      title: 'Pamilyang sinusuportahan mo, ayon sa edad',
      info: 'Mga kamag-anak na may kitang hanggang ¥620,000 (sahod hanggang ¥1.36 milyon), sa 31 Disyembre. Hindi kasama ang asawa mo.',
    },
    jp_student_pay: {
      title: 'Sahod ng anak na 19 hanggang 22 anyos na mas malaki ang kita rito',
      info: 'Buo ang bawas hanggang ¥1.59 milyon, at lumiliit hanggang ¥1.97 milyon. Iwanang 0 kung wala.',
    },
    jp_disability: {
      title: 'Mga disability, ikaw at pamilya mo kasama',
    },
    jp_widow: {
      title: 'Babae ka bang walang partner matapos mamatayan ng asawa o magdiborsyo?',
      info: 'Pagkatapos ng diborsyo, kung may sinusuportahan ka lang.',
    },
    jp_working_student: {
      title: 'Working student ka ba?',
    },
    jp_home_loan: {
      title: 'Nakukuha mo ba ang housing loan credit?',
      info: 'Para sa loan na sampung taon o higit pa sa bahay na tinitirhan mo, na nilipatan mo sa nakaraang sampung taon, o 13 para sa ilan.',
      options: {
        none: 'Hindi',
        since2022: 'Lumipat mula 2022',
        before2022: 'Lumipat hanggang 2021',
      },
    },
    jp_loan_limit: {
      title: 'Limit ng loan sa bahay mo',
      info: 'Nasa credit certificate mo ito. Kung lilipat sa 2026: ¥45 milyon para sa bagong certified na bahay, ¥35 milyon para sa ZEH, ¥20 milyon para sa energy standard, mas mataas para sa mga batang pamilya.',
    },
    tw_married: {
      title: 'May asawa ka ba?',
      info: 'Isang return lang ang ifa-file ng mag-asawa. Ginagamit ang pinakamurang paraan ng pagsasama ng dalawang kita.',
    },
    tw_cost_rate: {
      title: 'Cost rate ng freelance mong trabaho',
      info: 'Kung walang libro, may standard na bahagi na binibilang na gastos: 20% para sa mga programmer at karamihan ng agent, 26% para sa insurance agent, 30% para sa abogado, 35% para sa accountant, 45% para sa mga performer. Binibilang ang tunay na gastos kapag mas mataas ito. Para sa maliit na tindahan, ilagay sa ibang kita ang tubong itinakda ng tax office.',
    },
    tw_seniors: {
      title: 'Ilan sa inyo ang 70 pataas?',
      info: 'Ikaw at ang asawa mo. Binibilang sa ibaba ang mga magulang, lolo at lola.',
    },
    tw_rents: {
      title: 'Umuupa ka ba ng tirahan?',
      info: 'Hindi dapat may sariling bahay ang sambahayan, maliban kung umuupa ka sa ibang lugar para sa trabaho, pag-aaral o paggamot. Hindi na binibilang ang upa kapag may kita nang binubuwisan sa 20%, o dividend sa 28%.',
    },
    tw_dependants: {
      title: 'Iba pa sa sambahayan',
      info: 'Mga magulang na 60 pataas, at mga kapatid na menor de edad, nag-aaral o hindi makapagtrabaho.',
    },
    gb_scotland: {
      title: 'Nasa Scotland ba ang pangunahing tirahan mo?',
    },
    gb_marriage: {
      title: 'Marriage Allowance',
      info: 'Ang mas mababa ang kita, na may kitang hanggang £12,570, ay puwedeng magpasa ng £1,260 na allowance sa asawa o civil partner na nagbabayad ng basic rate.',
      options: {
        none: 'Hindi ginagamit',
        get: 'Tinatanggap ko ito',
        give: 'Ibinibigay ko ito',
      },
    },
    gb_blind: {
      title: 'Nakarehistro ka ba bilang severely sight impaired?',
      info: 'Sa Scotland at Northern Ireland, piliin ang Oo kapag hindi ka makagawa ng trabahong nangangailangan ng paningin.',
    },
    gb_pensioner: {
      title: 'Lampas ka na ba sa State Pension age noong 6 Abril {{year}}?',
    },
    gb_child_benefit: {
      title: 'Mga anak na pinagkukunan mo ng Child Benefit',
    },
    gb_higher_earner: {
      title: 'Mas malaki ba ang kita mo kaysa sa partner mo?',
      info: 'Kung lampas £60,000, ang mas malaki ang kita sa mag-partner ay nagbabalik ng bahagi ng Child Benefit. Piliin ang Oo kung mag-isa kang nakatira.',
    },
    age: {
      title: 'Edad mo sa katapusan ng {{year}}',
    },
    ie_status: {
      title: 'Paano ka binubuwisan?',
      info: 'Karaniwang pinagsasama ang assessment ng mag-asawa at civil partner, sa dalawang kita.',
      options: {
        single: 'Single',
        joint: 'Kasama ang asawa ko',
        widowed: 'Biyudo/biyuda',
      },
    },
    ie_landlord: {
      title: 'Nakukuha mo ba ang Rental Income Relief?',
      info: 'Para sa mga paupahang nakarehistro sa RTB na patuloy mong pinapaupahan sa loob ng apat na taon.',
    },
    ie_side_income: {
      title:
        'Higit ba sa €5,000 pagkatapos ng gastos, o €30,000 bago ang gastos, ang kinikita mo bukod sa sahod?',
      info: 'Kung oo, mag-file ka ng Form 11. Kung mas mababa, kinukuha ng Revenue ang buwis sa pamamagitan ng mga credit mo.',
    },
    ie_spouse_welfare: {
      title: 'State pension o iba pang welfare ng asawa mo na may buwis',
    },
    ie_spouse_card: {
      title: '70 taong gulang pataas ba ang asawa mo, o may full medical card?',
    },
    ie_medical_card: {
      title: 'May full medical card ka ba?',
      info: 'Binabawasan nito ang USC kapag €60,000 o mas mababa ang kita mo.',
    },
    ie_home_carer: {
      title: 'Inaalagaan ba ng isa sa inyo ang isang tao sa bahay?',
      info: 'Bata, taong 65 pataas, o taong incapacitated, hindi asawa. Maliit ang kita ng nag-aalaga.',
    },
    ie_single_parent: {
      title: 'Mag-isa mo bang pinalalaki ang anak mo?',
      info: 'Nakatira sa iyo ang bata nang higit sa kalahati ng taon, at hindi ka nakatira kasama ng partner.',
    },
    ie_people: {
      title: 'Alin sa mga ito ang naaangkop?',
    },
    us_resident: {
      title: 'US citizen, green card holder o residente ka ba ng US?',
      info: 'Nagfa-file ang mga citizen at green card holder saan man sila nakatira.',
    },
    us_spouse_plan: {
      title: 'May retirement plan ba sa trabaho ang asawa mo?',
      info: 'Kung hiwalay kayong nagfa-file at hiwalay na nakatira buong taon, piliin ang Hindi.',
    },
    us_under_24: {
      title: 'Wala ka pa bang 24 anyos?',
      info: 'Kapag wala pang 24, bihirang ibayad ang college credit nang lampas sa buwis mo.',
    },
    us_status: {
      title: 'Filing status',
      info: 'Head of household: walang asawa, at sumasagot sa higit kalahati ng gastos sa bahay na kasama mo ang anak o kamag-anak. Ang biyudo o biyuda na may anak ay puwedeng pumili ng Magkasama sa loob ng dalawang taon. Magkahiwalay: kung nag-itemize ang asawa mo, wala kang standard deduction.',
      options: {
        single: 'Single',
        joint: 'May asawa, magkasama',
        head: 'Head of household',
        separate: 'May asawa, magkahiwalay',
      },
    },
    us_age: {
      title: 'Edad mo sa 31 Disyembre',
    },
    us_work_plan: {
      title: 'May retirement plan ka ba sa trabaho?',
      info: 'Sinasabi ito ng Box 13 ng W-2 mo. Binabawasan nito ang ibinabawas ng IRA kapag mas mataas ang kita.',
    },
    us_hsa: {
      title: 'Health savings account (HSA)',
      info: 'May high-deductible na health plan na sumasaklaw sa iyo, o sa pamilya mo.',
      options: {
        none: 'Wala',
        self: 'Sakop ako',
        family: 'Sakop ang pamilya ko',
      },
    },
    au_resident: {
      title: 'Australian resident ka ba para sa buwis?',
      info: 'Karaniwang binibilang ang paninirahan doon nang anim na buwan o higit pa. Kung nasa working holiday visa (417 o 462), piliin ang Hindi: iba ang mga rate.',
    },
    au_age: {
      title: 'Edad mo sa 30 Hunyo',
    },
    au_new_rental: {
      title: 'Binili mo ba ang paupahang bahay pagkatapos ng 12 Mayo 2026?',
      info: 'Mula 2027-28, ibabawas lang sa upa ang lugi rito, maliban kung bagong tayo ito.',
    },
    au_medicare: {
      title: 'May karapatan ka ba sa Medicare?',
      info: 'Karamihan ng nasa temporary visa ay wala. Hindi sila nagbabayad ng Medicare levy kapag na-certify ito ng Services Australia.',
    },
    au_study_loan: {
      title: 'Natitirang study loan na babayaran',
      info: 'HELP, VSL at iba pang study loan, mula sa ATO account mo. Iwanang 0 kung wala.',
    },
    au_partner: {
      title: 'May partner ka ba noong 30 Hunyo?',
      info: 'Kasal o magkasamang nakatira. Binabago ng kita ng partner mo ang Medicare levy at ilang offset.',
    },
    au_partner_income: {
      title: 'Kitang may buwis ng partner mo',
    },
    au_family: {
      title: 'Pamilya at health cover',
    },
    au_unused_super: {
      title: 'Hindi nagamit na super cap mula sa mga naunang taon',
      info: 'Makikita ito sa myGov. Kung ang super mo ay wala pang $500,000 sa katapusan ng nakaraang Hunyo lang.',
    },
    au_zone: {
      title: 'Nakatira ka ba sa malayong lugar?',
      info: 'Ang karaniwan mong tirahan, nang higit sa kalahati ng taon. Sasabihin ng zone list ng ATO kung alin.',
      options: {
        none: 'Hindi',
        a: 'Zone A',
        b: 'Zone B',
        special: 'Espesyal na lugar',
      },
    },
    ca_province: {
      title: 'Province sa 31 Disyembre',
      info: 'Dito nakabatay ang buwis mo sa probinsiya. May sariling return ang Quebec (TP-1), kaya para sa Quebec, ang pederal lang ang saklaw nito. Sa Alberta, Quebec at Nunavut, may sariling halaga ang workers benefit, na hindi binibilang dito.',
    },
    ca_age: {
      title: 'Edad mo sa 31 Disyembre',
    },
    ca_pension: {
      title: 'Nakakakuha ka ba ng private pension o RRIF payment?',
      info: 'Ilagay ito sa ibang kita. Bago mag-65, ang lifetime pension lang mula sa plano ng employer ang binibilang.',
    },
    ca_student: {
      title: 'Full-time student ka ba nang 13 linggo o higit pa?',
      info: 'Hindi makakakuha ng workers benefit ang mga full-time student na walang anak.',
    },
    ca_disabled: {
      title: 'May aprubado kang disability tax credit (T2201)?',
    },
    ca_partner: {
      title: 'May asawa o common-law partner ka ba?',
    },
    ca_partner_income: {
      title: 'Net income ng partner mo',
      info: 'Line 23600 ng return nila. 0 kung wala.',
    },
    ca_partner_work: {
      title: 'Kinita ng partner mo sa trabaho',
      info: 'Sahod at tubo lang. Binibilang ito sa workers benefit.',
    },
    ca_children: {
      title: 'Mga anak na kasama mo sa bahay',
    },
    ca_rrsp_limit: {
      title: 'RRSP deduction limit',
      info: 'Nasa pinakabago mong notice of assessment. Kapag 0, kinukuwenta ito mula sa sahod ngayong taon.',
    },
    ca_fhsa_room: {
      title: 'Hindi nagamit na FHSA room mula noong nakaraang taon',
      info: 'Idinadagdag ito sa limit ngayong taon. Iwanang 0 kung binuksan mo ang account ngayong taon.',
    },
    ca_first_home: {
      title: 'Binili mo ba ang una mong bahay noong {{year}}?',
      info: 'Ni ikaw o ang partner mo ay hindi tumira sa sariling bahay ngayong taon o sa nakaraang apat na taon.',
    },
    de_status: {
      title: 'Paano ka nagfa-file?',
      info: 'Karaniwang mas mababa ang binabayaran ng mag-asawa at registered partner kapag magkasama (Zusammenveranlagung).',
      options: {
        single: 'Mag-isa',
        joint: 'Kasama ang asawa ko',
      },
    },
    de_hebesatz: {
      title: 'Trade tax rate ng bayan mo (Hebesatz)',
      info: 'Nasa trade tax bill mo, 400% halimbawa. Iwanang 0 kung freelance profession, na walang binabayaran nito.',
    },
    de_turned_64: {
      title: 'Anong taon ka naging 64?',
      options: {
        no: 'Hindi pa, o ngayong taon',
      },
    },
    de_spouse_turned_64: {
      title: 'Anong taon naging 64 ang asawa mo?',
      options: {
        no: 'Hindi pa, o ngayong taon',
      },
    },
    de_church: {
      title: 'Nagbabayad ka ba ng church tax?',
      options: {
        none: 'Hindi',
        south: 'Oo, sa Bavaria o Baden-Württemberg',
        other: 'Oo, sa ibang estado',
      },
    },
    de_disability: {
      title: 'Antas ng disability',
      info: 'Ang antas sa notice mo. Helpless o bulag: mga marka H, Bl o TBl, o care grade 4 o 5.',
      options: {
        none: 'Wala',
        helpless: 'Helpless o bulag',
      },
    },
    de_private_health: {
      title: 'Pribadong health insurance',
    },
    de_benefits: {
      title: 'Parental, unemployment o sick pay na natanggap mo',
      info: 'Elterngeld, Arbeitslosengeld, Kurzarbeitergeld o Krankengeld. Walang buwis ito, pero tinataasan nito ang rate sa iba mong kita.',
    },
    de_family: {
      title: 'Pamilyang sinusuportahan mo',
    },
    de_single_parent: {
      title: 'Mag-isa mo ba silang pinalalaki, walang ibang adult sa bahay?',
    },
    de_carer: {
      title: 'Inaalagaan mo ba nang walang bayad ang kamag-anak sa bahay?',
      info: 'Ang care grade (Pflegegrad) ng inaalagaan mo.',
      options: {
        none: 'Hindi',
      },
    },
    fr_status: {
      title: 'Katayuang sibil',
      info: 'Mag-isang nagfa-file ang mga magkapareha na walang PACS.',
      options: {
        single: 'Single o diborsyado',
        couple: 'May asawa o PACS',
        widowed: 'Biyudo/biyuda',
      },
    },
    fr_trade: {
      title: 'Ano ang ginagawa ng negosyo mo?',
      info: 'Binubuwisan ang micro-business sa isang takdang bahagi ng mga natanggap nito, anuman ang ginastos.',
      options: {
        goods: 'Nagbebenta ng produkto',
        services: 'Serbisyo',
        professions: 'Liberal profession',
        books: 'Tunay na gastos (régime réel)',
      },
    },
    fr_maintenance_received: {
      title: 'Sustento na natanggap mo',
      info: 'Sa iba mong kita, ang dumating bilang pension alimentaire. Ang mababang limit ng sampung porsiyento ay para lang sa retirement pension.',
    },
    fr_first_hire: {
      title: 'Ito ba ang unang taon na ikaw mismo ang kumuha ng katulong sa bahay?',
      info: 'Kung oo, €3,000 pa ang mabibilang.',
    },
    fr_letting: {
      title: 'Paano binubuwisan ang upa mo?',
      info: 'Isang takdang bahagi ng upa ang binubuwisan, anuman ang ginastos mo: hanggang €15,000 kada taon kung walang kasangkapan, €83,600 kung may kasangkapan.',
      options: {
        bare: 'Walang kasangkapan, micro-foncier',
        furnished: 'May kasangkapan, micro-BIC',
        books: 'Walang kasangkapan, tunay na gastos (régime réel)',
        furnishedBooks: 'May kasangkapan, tunay na gastos (régime réel)',
      },
    },
    fr_home: {
      title: 'Saan ka nakatira?',
      options: {
        mainland: 'Mainland France o Corsica',
      },
    },
    fr_family: {
      title: 'Mga tao sa sambahayan mo',
      info: 'Mga anak na wala pang 18, o hanggang 25 kung estudyante na nakakabit sa return mo.',
    },
    fr_lone_parent: {
      title: 'Ikaw lang ba ang kasama nila sa bahay?',
      info: 'Sa 1 Enero, walang partner (box T).',
    },
    fr_low_tax: {
      title:
        'Tumanggap ka ba ng pensiyon noong 2025 at mas mababa sa €61 ang buwis mo sa taong iyon?',
      info: 'Kung oo, nananatili para sa 2026 ang luma at mas mataas na limit ng sampung porsiyentong bawas sa mga pensiyon.',
    },
    fr_raised_alone: {
      title: 'Mag-isa mo bang pinalaki ang isang anak sa loob ng limang taon?',
      info: 'At mag-isa ka ngayong nakatira (box L).',
    },
    fr_plan_ceiling: {
      title: 'Ceiling ng retirement plan',
      info: 'Ang “Plafond épargne retraite”, sa huling tax notice mo. Kapag 0, kinukuwenta ito mula sa sahod ngayong taon.',
    },
    nl_pensioner: {
      title: 'Umabot ka na ba sa state pension age (AOW)?',
      info: '67 sa taong ito. Piliin ang Oo mula sa taon pagkatapos ng kaarawan mo; sa mismong taon, may elderly credit ka rin, na hindi binibilang dito.',
    },
    nl_hours: {
      title: 'Gumugugol ka ba ng 1,225 oras kada taon sa negosyo mo?',
      info: 'Starter: hindi nasa negosyo sa isa sa huling limang taon, at hindi hihigit sa dalawang beses nang nag-claim.',
      options: {
        no: 'Hindi',
        yes: 'Oo',
        starter: 'Oo, bilang starter',
      },
    },
    nl_home_value: {
      title: 'Halaga ng sarili mong bahay (WOZ)',
      info: 'Nasa taunang notice ng munisipyo mo. Iwanang 0 kung umuupa ka.',
    },
    nl_annuity_room: {
      title: 'Annuity room (jaarruimte)',
      info: 'Mula sa calculator ng Belastingdienst. Kapag 0, 30% ito ng kita mo na lampas sa takdang halaga; kung may pensiyon sa trabaho, mas maliit ang room mo. Idagdag ang hindi nagamit na room ng mga nakaraang taon (reserveringsruimte).',
    },
    nl_born_1945: {
      title: 'Ipinanganak ka ba bago mag-1946?',
    },
    nl_partner_pensioner: {
      title: 'Nasa edad na ba ng state pension (AOW) ang partner mo?',
    },
    nl_partner: {
      title: 'May fiscal partner ka ba?',
      info: 'Ang asawa mo, o taong kapareho mo ng address na may kasama kang anak, bahay, testamento o pensiyon.',
    },
    nl_partner_income: {
      title: 'Taunang kita ng partner mo',
    },
    pl_partner_pay: {
      title: 'Taunang sahod ng partner mo',
      info: 'Bago ang buwis at mga kontribusyon.',
    },
    nl_lower_earner: {
      title: 'Mas mababa ba ang kita mo sa trabaho kaysa sa partner mo?',
      info: 'Sa iyo mapupunta ang working parent credit. Kung pareho ang kita, sa mas matanda sa inyo ito mapupunta.',
    },
    nl_young_child: {
      title: 'Nakatira ba sa iyo ang batang wala pang 12?',
      info: 'Ipinanganak pagkatapos ng simula ng taon, labindalawang taon na ang nakaraan, at nasa address mo nang hindi bababa sa anim na buwan.',
    },
    es_region: {
      title: 'Rehiyon sa 31 Disyembre',
      info: 'Kalahati ng buwis ay sa rehiyon mo. May sariling buwis ang Navarra at Basque Country, hindi sakop dito.',
    },
    es_filing: {
      title: 'Paano ka nagfa-file?',
      info: 'Kadalasang nakabubuti ang joint return kapag maliit o walang kita ang isa sa inyo.',
      options: {
        single: 'Mag-isa',
        joint: 'Kasama ang asawa ko',
        parent: 'Bilang solong magulang, kasama ang mga anak ko',
      },
    },
    es_letting: {
      title: 'Ang kasunduan sa upa',
      info: 'Hindi binubuwisan ang bahagi ng tubo sa bahay na tinitirhan ng iba. May ilang paupahang mas malaki ang makukuha: mas mababang upa, o mga batang umuupa sa stressed area.',
      options: {
        before: 'Pinirmahan bago ang 26 Mayo 2023',
        since: 'Pinirmahan mula noon',
        none: 'Hindi pinaupahan bilang tirahan',
      },
    },
    es_family: {
      title: 'Pamilyang kasama mo sa bahay',
      info: 'May kitang hanggang €8,000. Mga anak na wala pang 25, o may disability sa anumang edad.',
    },
    es_halves: {
      title: 'Kini-claim din ba sila ng kabilang magulang?',
      info: 'Tig-kalahati ang mga magulang na magkahiwalay mag-file.',
    },
    es_mother: {
      title: 'Ina ka bang may insurance mula nang ipanganak ang anak?',
      info: 'Social security nang hindi bababa sa 30 araw, o benepisyo noong ipinanganak ang bata.',
    },
    es_large_family: {
      title: 'Titulo ng malaking pamilya',
      options: {
        none: 'Wala',
        general: 'Pangkalahatan',
        special: 'Espesyal',
      },
    },
    it_region: {
      title: 'Rehiyon sa 1 Enero',
    },
    it_town_rate: {
      title: 'Surcharge rate ng bayan mo',
      info: 'Ang “Addizionale comunale”, sa payslip mo o sa site ng finance ministry. Karamihan ng bayan ay 0.8%.',
    },
    it_town_free: {
      title: 'Kitang hindi binubuwisan ng bayan mo',
      info: 'Sa ilalim nito, walang kinukuha ang bayan; sa itaas nito, binibilang ang buong kita mo. 0 kung walang ganoong limit.',
    },
    pension_as_pay: {
      title: 'Pensiyon ba ang natatanggap mo sa halip na sahod?',
      info: 'Ilagay ang pensiyon bilang sahod mo.',
    },
    it_regime: {
      title: 'Paano binubuwisan ang negosyo mo?',
      info: 'Ordinaryo: sa kita bawas ang gastos. Ang flat-rate scheme (regime forfettario) ay 15%, o 5% sa unang limang taon ng bagong negosyo.',
      options: {
        ordinary: 'Ordinaryo, bilang propesyon',
        trade: 'Ordinaryo, bilang tindahan o ibang kalakalan',
        flat15: 'Flat rate, 15%',
        flat5: 'Flat rate, 5%',
      },
    },
    it_coefficient: {
      title: 'Bahagi ng tubo ng gawain mo',
      info: 'Ang bahagi ng mga natanggap mo na binubuwisan ng flat-rate scheme: 78% para sa mga propesyon, 40% para sa kalakalan at pagkain, 67% para sa karamihan ng iba.',
    },
    it_letting: {
      title: 'Paano binubuwisan ang upa mo?',
      options: {
        flat: 'Flat tax (cedolare secca)',
        agreed: 'Flat tax, napagkasunduang upa',
        ordinary: 'Kasama ng iba mong kita',
      },
    },
    it_tenant: {
      title: 'Umuupa ka ba ng pangunahing tirahan mo?',
      info: 'Lumipat: empleyadong lumipat nang mahigit 100 km sa ibang rehiyon sa nakaraang tatlong taon. Bata: 20 hanggang 30 anyos, sa unang apat na taon.',
      options: {
        none: 'Hindi',
        free: 'Oo, sa malayang upa',
        agreed: 'Oo, sa napagkasunduang upa',
        moved: 'Oo, lumipat ako dahil sa trabaho',
        young: 'Oo, bilang batang umuupa',
      },
    },
    it_tenant_rent: {
      title: 'Upa na binabayaran mo sa isang taon',
    },
    it_before_2025: {
      title: 'Alin sa mga ito ang bago mag-2025?',
      info: 'Kapag lampas €75,000 ang kita, nananatili ang mga ito sa labas ng limit sa gastos. Kalahati ng renovation na binayaran bago mag-2025 ang ibinabalik, para sa anumang bahay.',
      options: {
        mortgage: 'Ang loan para sa bahay mo',
        insurance: 'Ang life o accident insurance mo',
        renovation: 'Ang binayaran mo sa renovation',
      },
    },
    it_spouse: {
      title: 'Kumikita ba ang asawa mo ng €2,840.51 o mas mababa?',
    },
    it_family: {
      title: 'Pamilyang sinusuportahan mo',
      info: 'Mga anak na may kita hanggang €4,000 hanggang edad 24, o hanggang €2,840.51 pagkatapos nito. Ang anak na may kapansanan na 30 pataas ay binibilang kasama ng mga edad 21 hanggang 29. Mga magulang na kasama mo sa bahay at maliit ang kita. Ang mga kamag-anak sa ibang bansa ay binibilang lang para sa mamamayan ng EU o EEA.',
    },
    it_whole: {
      title: 'Kini-claim mo ba nang buo ang mga anak?',
      info: 'Hati ang mga magulang nang tig-kalahati, o kinukuha lahat ng mas mataas ang kita.',
    },
    pt_place: {
      title: 'Saan ka nakatira?',
      options: {
        mainland: 'Mainland Portugal',
      },
    },
    pt_town_rate: {
      title: 'Bahagi ng bayan mo sa buwis',
      info: 'Hanggang 5% ang itinatago ng mga bayan at puwede nilang ibalik ang bahagi nito. Nasa Portal das Finanças ang rate; walang ibinabalik ang 5%.',
    },
    pt_filing: {
      title: 'Paano ka nagfa-file?',
      info: 'Puwedeng pumili ang mag-asawa ng alinman bawat taon.',
      options: {
        single: 'Single',
        joint: 'Kasama ang asawa ko',
        separate: 'May asawa, magkahiwalay',
      },
    },
    pt_age: {
      title: 'Edad mo sa 1 Enero',
    },
    pt_jovem: {
      title: 'IRS Jovem',
      info: 'Hanggang 35, at wala sa return ng mga magulang mo. Bilangin ang mga taon na may sarili kang kita sa trabaho. Hindi kasama sa mga regime para sa mga lumipat sa Portugal.',
      options: {
        none: 'Hindi',
        first: 'Ika-1 taon',
        second: 'Ika-2 hanggang ika-4 na taon',
        fifth: 'Ika-5 hanggang ika-7 taon',
        eighth: 'Ika-8 hanggang ika-10 taon',
      },
    },
    pt_trade: {
      title: 'Ano ang ginagawa ng negosyo mo?',
      options: {
        professions: 'Isang nakalistang propesyon',
        services: 'Ibang serbisyo',
        sales: 'Benta, pagkain o hotel',
      },
    },
    pt_started: {
      title: 'Taon ng gawain mo',
      options: {
        first: 'Ika-1',
        second: 'Ika-2',
        later: 'Ika-3 o mas huli',
      },
    },
    pt_lease: {
      title: 'Ano ang pinapaupahan mo?',
      options: {
        moderate: 'Bahay, hanggang €2,300 kada buwan',
        usual: 'Bahay, ibang upa',
        five: 'Bahay, lease na 5 taon o higit pa',
        ten: 'Bahay, lease na 10 taon o higit pa',
        twenty: 'Bahay, lease na 20 taon o higit pa',
        other: 'Hindi bahay',
      },
    },
    pt_disability: {
      title: 'Certified na disability',
      options: {
        none: 'Wala o wala pang 60%',
      },
    },
    pt_spouse_disability: {
      title: 'Certified na disability ng asawa mo',
      options: {
        none: 'Wala o wala pang 60%',
      },
    },
    pt_family: {
      title: 'Mga tao sa sambahayan mo',
      info: 'Mga anak hanggang 25 na hindi kumikita nang higit sa minimum wage. Mga magulang na kasama mo sa bahay at minimum pension ang tinatanggap.',
    },
    pt_lone_parent: {
      title: 'Single-parent household ka ba?',
    },
    id_method: {
      title: 'Paano binubuwisan ang negosyo mo?',
      info: 'Ang Norma at ang 0.5% na buwis ay para sa benta hanggang Rp4.8 bilyon kada taon. Kailangan ng Norma ng abiso sa DJP bago mag-31 Marso ng mismong taon. Ang 0.5% na buwis, sa benta na higit sa Rp500 milyon, ay para sa maliliit na tindahan at kalakalan, hindi sa mga propesyon.',
      options: {
        norma: 'Norma, takdang bahagi ng tubo',
        books: 'Libro, kita bawas gastos',
        final: 'Buwis ng maliit na negosyo, 0.5%',
      },
    },
    id_norma: {
      title: 'Norma rate para sa trabaho mo',
      info: 'Ang bahagi ng tubo na itinakda ng DJP ayon sa propesyon at lungsod: 50% para sa karamihan ng propesyon, mga 30% para sa design at pagtuturo.',
    },
    id_family: {
      title: 'Mga umaasa sa iyo sa 1 Enero',
      info: 'Mga anak, magulang o biyenan na walang kita, hanggang tatlo. Hindi kasama ang mga kapatid.',
    },
    ph_job: {
      title: 'Trabaho mo',
      options: {
        private: 'Pribadong kumpanya',
        government: 'Gobyerno',
        minimum: 'Minimum wage ang sahod',
      },
    },
    ph_regime: {
      title: 'Paano binubuwisan ang negosyo mo?',
      info: 'Pinipili sa unang quarter, para sa buong taon. Kapag lampas ₱3 milyon ang benta, natatapos ang 8% na rate at ang karaniwang mga rate ang ipinapataw: piliin na ang Itemized na gastos. Sa dalawa pa, magbabayad ka rin ng 3% na percentage tax kada quarter maliban kung VAT-registered ka. Ang mga bahay na pinauupahan nang hanggang ₱15,000 kada buwan ay walang ganitong buwis.',
      options: {
        eight: '8% ng benta',
        standard: 'Standard deduction, 40% ng benta',
        itemised: 'Itemized na gastos',
      },
    },
    pl_relief: {
      title: 'Libre ba sa buwis ang bahagi ng sahod mo?',
      info: 'Hanggang 85,528 zł na sahod: wala pang 26, sa loob ng apat na taon pagkabalik sa Poland, may apat o higit pang anak, o nagtatrabaho pa pagkalampas ng edad ng pensiyon nang hindi kumukuha ng pensiyon.',
      options: {
        none: 'Hindi',
        youth: 'Wala pa akong 26',
        return: 'Bumalik ako sa Poland',
        large: 'May apat o higit pa akong anak',
        senior: 'Nagtatrabaho ako pagkalampas ng edad ng pensiyon',
      },
    },
    pl_commutes: {
      title: 'Magkaiba ba ang bayan ng tirahan at trabaho mo?',
      info: 'Walang allowance para rito mula sa employer mo.',
    },
    pl_several_jobs: {
      title: 'May mahigit isang trabaho ka ba nang sabay?',
    },
    pl_regime: {
      title: 'Paano binubuwisan ang negosyo mo?',
      options: {
        scale: 'Sa scale, 12% at 32%',
        flat: 'Flat 19%',
        lump: 'Lump sum sa revenue (ryczałt)',
      },
    },
    pl_lump_rate: {
      title: 'Ang ryczałt rate mo',
      info: '8.5% para sa karamihan ng serbisyo, 12% para sa IT, 3% para sa kalakalan, hanggang 17% para sa mga propesyon.',
    },
    pl_disabled: {
      title: 'May disability certificate ka ba, o ang taong sinusuportahan mo?',
      info: 'O disability pension. Puwede kang mag-claim para sa asawa, magulang o kapatid na maliit ang kita. Binibilang sa ibaba ang sa anak.',
    },
    pl_filing: {
      title: 'Paano ka nagfa-file?',
      info: 'Kung ang negosyo mo ay binubuwisan ng 19% o ng ryczałt, hindi bukas sa iyo ang alinmang joint return.',
      options: {
        single: 'Mag-isa',
        joint: 'Kasama ang asawa ko',
        parent: 'Bilang solong magulang',
      },
    },
    pl_married: {
      title: 'Kasal ka ba sa buong taon?',
      info: 'Kapag may isang anak, ang kita ninyong dalawa ang magpapasya sa child relief.',
    },
    pl_children: {
      title: 'Mga anak na kini-claim mo ang relief',
      info: 'Wala pang 18, o mga estudyanteng wala pang 25 na maliit ang kita. Malayang naghahati ang mga magulang sa relief.',
    },
    se_town_rate: {
      title: 'Municipal tax rate',
      info: 'Pinagsamang munisipyo at rehiyon mo, para sa tinirhan mo noong 1 Nobyembre ng nakaraang taon. Ang average ay 32.38%.',
    },
    se_church_rate: {
      title: 'Church fee',
      info: 'Mga 1% para sa mga miyembro ng Church of Sweden. Iwanang 0 kung hindi ka miyembro.',
    },
    se_senior: {
      title: 'Ipinanganak ka ba noong 1959 o mas maaga?',
    },
    se_benefits: {
      title: 'Sickness, parental o unemployment benefit',
      info: 'Ang ibinayad sa iyo ng Försäkringskassan o ng a-kassa mo sa loob ng taon, bago ang buwis.',
    },
    se_work_pension: {
      title: 'Nagbabayad ba ang employer mo ng pensiyon para sa iyo?',
      info: 'Mabibilang lang ang sarili mong ipon sa pensiyon kapag wala ka nito, o kung mula sa kita ng negosyo.',
    },
    se_house_fee: {
      title: 'Property fee ng bahay mo',
      info: 'Ang bahagi mo nito, sa pre-filled return mo. Iwanang 0 kung apartment.',
    },
    se_place: {
      title: 'Saan ka nakatira?',
      info: 'Mas mababa ang bayad sa libing sa Stockholm. May regional tax reduction ang ilang munisipyo sa hilaga at inland: tingnan ang listahan ng Skatteverket.',
      options: {
        elsewhere: 'Ibang lugar sa Sweden',
        stockholm: 'Munisipyo ng Stockholm',
        north: 'Munisipyong may tax reduction',
      },
    },
    no_resident: {
      title: 'Binubuwisan ka ba bilang resident?',
      info: 'Karaniwang binibilang ang paninirahan sa Norway nang higit sa kalahati ng taon. Kung nasa 25% PAYE scheme para sa mga dayuhang manggagawa, piliin ang Hindi: walang ifa-file o iki-claim.',
    },
    no_north: {
      title: 'Nakatira ka ba sa Finnmark o Nord-Troms?',
      info: 'Sa 1 Enero, sa Finnmark, Karlsøy, Kvænangen, Kåfjord, Lyngen, Nordreisa, Skjervøy o Storfjord.',
    },
    no_drawn: {
      title: 'Napili ka ba sa trial ng job deduction?',
      info: 'Ang “Arbeidsfradrag for unge”: may ilang ipinanganak mula 1991 hanggang 2006 na random na napili. Sasabihin ito ng Skatteetaten.',
    },
    no_state_pension: {
      title: 'Kumukuha ka ba ng state old-age pension?',
      info: 'Mula sa Nav (alderspensjon), o AFP ng mga public servant.',
    },
    no_family: {
      title: 'Mga anak na kasama mo sa bahay',
    },
    no_halves: {
      title: 'Hinahati mo ba ang childcare deduction?',
      info: 'Isa lang ang limit ng mga magulang na magkasamang nakatira at hinahati ito nang kalahati maliban kung magkasundo sila sa iba.',
    },
    dk_town_rate: {
      title: 'Municipal tax rate',
      info: 'Nasa forskudsopgørelse mo. Ang average ay 25.05% sa 2026.',
    },
    dk_church_rate: {
      title: 'Church tax rate',
      info: 'Mga 0.87% para sa mga miyembro ng pambansang simbahan. Iwanang 0 kung hindi ka miyembro.',
    },
    dk_letting: {
      title: 'Ano ang pinapaupahan mo?',
      info: 'Sa mga paupahang wala pang apat na buwan, may takdang halagang libre at 60% ng natitira ang binubuwisan. Ang property na hindi mo tinitirhan ay binubuwisan na parang negosyo; ang interes ng loan nito ay napupunta sa Interes sa mga loan.',
      options: {
        platform: 'Ang bahay ko, sa pamamagitan ng platform',
        private: 'Ang bahay ko, ako mismo ang nagpapaupa',
        other: 'Property na hindi ko tinitirhan',
      },
    },
    dk_work_pension: {
      title: 'Pensiyon na binabayaran sa pamamagitan ng trabaho mo',
      info: 'Ang sarili mong bahagi at ng employer mo para sa taon, sa payslip mo. Tinataasan nito ang mga bawas para sa trabaho.',
    },
    dk_near_pension: {
      title: 'Aabot ka ba sa edad ng pensiyon sa loob ng 15 taon?',
    },
    dk_born: {
      title: 'Taon ng kapanganakan',
      info: 'Ito ang nagpapasya ng karagdagang bawas para sa mga malapit na sa edad ng pensiyon.',
      options: {
        other: 'Ibang taon',
      },
    },
    dk_pensioner: {
      title: 'Pensiyonado ka ba?',
      info: 'Kung may folkepension, førtidspension, seniorpension o tidlig pension ka. Hindi binibilang ang pensiyon sa trabaho o pribadong pensiyon lang.',
    },
    dk_family: {
      title: 'Mga anak',
    },
    dk_single_parent: {
      title: 'Nakukuha mo ba ang extra child allowance para sa mga single parent?',
      info: 'Ang “Ekstra børnetilskud”, buong taon.',
    },
    tr_declared: {
      title: 'Napupunta ba sa return ang sahod mo?',
      info: 'Kapag dalawa o higit pa ang employer, kung lahat maliban sa isa ay nagbayad sa iyo ng higit sa 400,000 TL na sahod na may buwis noong 2026 (mga 511,000 TL sa 2027). O kapag lampas 5,300,000 TL ang kabuuan (mga 6,774,000 TL).',
    },
    tr_abroad: {
      title: 'May kita ka ba mula sa ibang bansa, o malaking dividend?',
      info: 'Kung oo, magfa-file ka ng return sa Marso para sa mga ito.',
    },
    tr_trade: {
      title: 'Ano ang negosyo mo?',
      info: 'Huwag isama ang tubo sa simpleng paraan (basit usul), at ang kita sa content o app sa bank account na nagkakaltas ng 15%: wala nang iba pang buwis ang mga ito.',
      options: {
        trader: 'Kalakalan',
        freelance: 'Freelance na propesyon',
      },
    },
    tr_disability: {
      title: 'Antas ng disability',
      info: 'Sa iyo o sa sinusuportahan mo, mula sa aprubadong ulat: 80%, 60% o 40% na pagkawala ng kakayahang magtrabaho.',
      options: {
        none: 'Wala',
        first: 'Unang antas',
        second: 'Ikalawang antas',
        third: 'Ikatlong antas',
      },
    },
    tr_young: {
      title: 'Ito ba ang una mong negosyo, sinimulan bago mag-29 at sa nakaraang tatlong taon?',
      info: 'Kung oo, may takdang bahagi ng tubo nito na walang buwis bawat taon.',
    },
    tr_letting: {
      title: 'Aling mga gastos ang ibinabawas mo sa upa mo?',
      info: 'Kapag pinili ang flat na labinlimang porsiyento, nakatali ka rito sa loob ng dalawang taon. Ang interes sa utang para sa bahay na pinauupahan mo ay hindi binibilang na gastos.',
      options: {
        flat: 'Flat 15%',
        actual: 'Aktwal na gastos',
      },
    },
    tr_punctual: {
      title: 'Nag-file at nagbayad ka ba nang nasa oras sa loob ng tatlong taon?',
      info: 'Kung gayon, limang porsiyento ang ibabawas sa buwis ng negosyo mo.',
    },
    ua_trade: {
      title: 'Paano binubuwisan ang negosyo mo?',
      info: 'Hiwalay na binabayaran ang social contributions (ЄСВ) at hindi binibilang dito. Para sa group 1 at 2, ang pinakamataas na puwedeng singilin ng konseho ang ginagamit.',
      options: {
        group3: 'Single tax, group 3 (5% at 1% levy)',
        group3vat: 'Single tax, group 3 na may VAT (3% at 1% levy)',
        group2: 'Single tax, group 2 (takdang halaga)',
        group1: 'Single tax, group 1 (takdang halaga)',
        general: 'General system',
        professional: 'Independent na propesyon',
      },
    },
    ua_abroad: {
      title: 'May kita ka ba mula sa ibang bansa?',
      info: 'Kung oo, kailangan mong mag-file bago mag-30 Abril.',
    },
    ua_work: {
      title: 'Sino ang nagbabayad ng sahod mo?',
      info: 'Ang bayad sa serbisyo (грошове забезпечення) ay walang tax rebate.',
      options: {
        job: 'Employer',
        military: 'Serbisyong militar',
        police: 'Pulis o rescue service',
      },
    },
    ua_displaced: {
      title: 'Displaced ka ba, combatant, o naging disabled dahil sa digmaan?',
      info: 'Kung gayon, binibilang ang upa, kapag ni ikaw, asawa, magulang o anak mo ay walang pag-aari na bahay sa labas ng okupadong teritoryo o tumatanggap ng housing payment.',
    },
    ua_family: {
      title: 'Life insurance para sa pamilya mo',
    },
    br_senior: {
      title: '65 anyos o pataas ka ba at may pensiyon?',
      info: 'Libre sa buwis ang bahagi ng pensiyon, mula sa buwan na naging 65 ka.',
    },
    br_joint: {
      title: 'Isang return ba ang ifa-file mo kasama ang asawa mo?',
      info: 'Pinagsasama ang dalawang kita sa isang table, kaya karaniwang mas mura ang dalawang return.',
    },
    br_family: {
      title: 'Mga sinusuportahan mo',
      info: 'Mga anak hanggang 21, o 24 habang nag-aaral, at mga magulang na maliit ang kita. Isang return lang ang bawat isa.',
    },
    mx_letting: {
      title: 'Aling mga gastos ang ibinabawas mo sa upa mo?',
      options: {
        blind: 'Flat na 35%, walang resibo',
        actual: 'Aktwal na gastos, may invoice',
      },
    },
    mx_pupils: {
      title: 'Mga mag-aaral sa pribadong paaralan',
      info: 'Ikaw, asawa, mga magulang, anak o apo na kumikita ng mas mababa sa isang taunang UMA (42,794.64 pesos sa 2026).',
    },
    mx_family: {
      title: 'Pamilyang binabayaran mo ang gastos',
    },
    in_regime: {
      title: 'Tax regime',
      info: 'Ang bagong regime ang standard at halos walang pinapayagang claim. Ang luma ay pinipili sa return na naisampa sa oras. Kapag may negosyo, mananatili ito, at isang beses lang maaaring iwan.',
      options: {
        best: 'Alinman ang mas mura',
        new: 'Bagong regime',
        old: 'Lumang regime',
      },
    },
    in_age: {
      title: 'Edad mo sa 31 Marso',
    },
    in_trade: {
      title: 'Paano binubuwisan ang negosyo mo?',
      info: 'Puwedeng ituring ng maliit na negosyo ang isang takdang bahagi ng mga natanggap nito bilang tubo, nang walang libro: mga propesyon hanggang ₹50 lakh, iba pa hanggang ₹2 crore, o ₹75 lakh at ₹3 crore kung hindi hihigit sa 5% ang cash. Ang mga propesyon ay abogasya, medisina, engineering, arkitektura, accounting, technical consulting, interior design, IT, company secretary at pelikula. Kailangan ng libro para sa commission at agency na trabaho.',
      options: {
        profession: 'Propesyon, 50% ng natanggap',
        online: 'Kalakalang binayaran sa bangko, 6%',
        cash: 'Kalakalang binayaran ng cash, 8%',
        books: 'Libro, natanggap bawas gastos',
      },
    },
    in_disability: {
      title: 'May disability certificate ka ba?',
      options: {
        none: 'Hindi',
        some: '40% o higit pa',
        severe: '80% o higit pa',
      },
    },
    in_dependant: {
      title: 'Sinusuportahan mo ba ang taong may disability?',
      options: {
        none: 'Hindi',
        some: '40% o higit pa',
        severe: '80% o higit pa',
      },
    },
    in_senior_spouse: {
      title: '60 pataas na ba ang asawa mo?',
    },
    in_senior_parents: {
      title: '60 anyos o pataas ba ang isa sa mga magulang mo?',
    },
    in_basic: {
      title: 'Basic pay at dearness allowance',
      info: 'Para sa taon, sa payslip mo. Kapag 0, kalahati ng sahod mo ang gagamitin.',
    },
    in_hra: {
      title: 'House rent allowance (HRA)',
      info: 'Ang laman ng sahod mo para sa taon. Iwanang 0 kung wala: bibilangin ang upa sa ibang patakaran.',
    },
    in_metro: {
      title: 'Umuupa ka ba sa isa sa walong malalaking lungsod?',
      info: 'Mumbai, Delhi, Kolkata, Chennai, Hyderabad, Pune, Ahmedabad o Bengaluru.',
    },
    in_government: {
      title: 'Nagtatrabaho ka ba sa gobyerno?',
    },
    cn_trade: {
      title: 'Anong uri ng kita sa negosyo?',
      info: 'Ang mga fee para sa serbisyo (劳务报酬) ay inaayos kasama ng sahod mo. May sariling return ang sole trader (个体工商户), sa kalahati ng buwis sa ngayon; doble ng ipinapakita ang binabayaran ng partner o ng may-ari ng sole-owner firm.',
      options: {
        fees: 'Bayad sa serbisyo',
        trader: 'Sole trader (个体工商户)',
      },
    },
    cn_rent: {
      title: 'Umuupa ka ba sa lungsod na pinagtatrabahuhan mo?',
      info: 'Walang bahay roon na pag-aari mo o ng asawa mo, at walang nagki-claim ng home loan ngayong taon. Ang lungsod ang nagpapasya ng halaga.',
      options: {
        none: 'Hindi',
        big: 'Municipality, kabisera ng probinsiya o lungsod na tulad ng Shenzhen',
        middle: 'Ibang lungsod na may mahigit isang milyong rehistradong residente',
        small: 'Mas maliit na lungsod',
      },
    },
    cn_loan: {
      title: 'Nagbabayad ka ba ng loan sa unang bahay?',
      info: 'Hanggang 240 buwan, sa isang bahay lang sa buong buhay. Tig-kalahati kapag pareho kayong bumili bago kayo ikasal.',
      options: {
        none: 'Hindi',
        full: 'Oo, kini-claim ko nang buo',
        half: 'Oo, tig-kalahati kami',
      },
    },
    cn_study: {
      title: 'Nag-aaral ka ba?',
      info: 'Binibilang ang degree course hanggang 48 buwan, at ang certificate sa taon na ibinigay ito.',
      options: {
        none: 'Hindi',
        degree: 'Degree course',
        certificate: 'Professional certificate',
        both: 'Pareho',
      },
    },
    cn_let: {
      title: 'Ano ang pinapaupahan mo?',
      options: {
        home: 'Bahay',
        shop: 'Tindahan, opisina o parking space',
      },
    },
    cn_months: {
      title: 'Mga buwang hindi binibilang sa {{year}}',
      info: 'Kada buwan binibilang ang bawat halaga: ang upa mula sa simula ng lease, ang loan mula sa unang hulog, ang anak mula sa pagsilang, ang magulang mula sa buwan na mag-60 siya. Iwanang 0 para sa buong taon.',
    },
    cn_children: {
      title: 'Mga anak, mula pagsilang hanggang katapusan ng full-time na pag-aaral',
      info: 'Kasama ang doctorate. Isang magulang ang kumukuha ng lahat, o tig-kalahati.',
    },
    cn_elders: {
      title: '60 anyos o pataas ba ang isa sa mga magulang mo?',
    },
    cn_siblings_question: {
      title: 'Sino pa ang sumusuporta sa kanila?',
      info: 'Pantay ang hati rito. Puwede kayong magkasundo sa ibang hati, hanggang ¥1,500 kada buwan bawat isa.',
    },
    nz_supported: {
      title: 'Nakatanggap ka ba ng benefit o NZ Super, o isa sa inyo ng Working for Families?',
      info: 'Ang pensiyon ng beterano ay binibilang na parang NZ Super. Hindi na umiiral ang independent earner credit. Hindi kinukuwenta rito ang Working for Families mismo.',
    },
    nz_childcare: {
      title: 'Nagbabayad ka ba ng childcare para sa batang 5 pababa?',
      info: 'Sa licensed early childhood centre o kōhanga reo.',
    },
    nz_partner_income: {
      title: 'Taunang kita ng partner mo',
      info: 'Tinitingnan ng FamilyBoost ang kinikita ng sambahayan. 0 kung wala.',
    },
    jp_single_parent: {
      title: 'Mag-isa mo bang sinusuportahan ang anak?',
      info: 'Anak sa anumang edad na may kitang hanggang ¥620,000, at walang partner na kasama mong parang mag-asawa.',
    },
    au_pension: {
      title: 'Nakakakuha ka ba ng Age Pension?',
      info: 'Kwalipikado ka kapag ang kita o ari-arian mo lang ang pumipigil sa pagkuha nito. Ito ang nagpapasya ng seniors offset at ng health insurance rebate.',
      options: {
        paid: 'Oo, binabayaran ako nito',
        qualify: 'Hindi, pero kwalipikado ako',
        no: 'Hindi, at hindi ako kwalipikado',
      },
    },
    au_partner_senior: {
      title: 'Kwalipikado rin ba sa Age Pension ang partner mo?',
      info: 'Ang hindi nagamit ng partner mo sa seniors offset ay mapupunta sa iyo.',
    },
    es_loyal_giver: {
      title:
        'Pareho ba ang mga organisasyong binigyan mo, at kasing-dami, sa bawat isa sa nakaraang dalawang taon?',
      info: 'Kung oo, 45% ng donasyong higit sa €250 ang ibabawas sa buwis mo, hindi 40%.',
    },
    es_disability: {
      title: 'May disability certificate ka ba?',
      options: {
        none: 'Hindi',
        some: '33% hanggang 64%',
        help: '33% hanggang 64%, at kailangan ko ng tulong',
        severe: '65% o higit pa',
      },
    },
    es_spouse_age: {
      title: 'Edad ng asawa mo sa 31 Disyembre',
    },
    es_spouse_disability: {
      title: 'May disability certificate ba ang asawa mo?',
      options: {
        none: 'Hindi',
        some: '33% hanggang 64%',
        help: '33% hanggang 64%, kailangan ng tulong',
        severe: '65% o higit pa',
      },
    },
    es_disabled_family: {
      title: 'May disability ba ang sinuman sa kanila?',
    },
    no_drawing: {
      title: 'Gaano karami nito ang kinukuha mo?',
      info: 'Ang uttaksgrad mo sa Nav.',
    },
    us_spouse_age: {
      title: 'Edad ng asawa mo sa 31 Disyembre',
    },
    id_marital: {
      title: 'Katayuang sibil sa 1 Enero',
      info: 'Ang asawang babaeng may isang employer ay may sarili niyang final tax. Idinadagdag ang kita niya kapag may negosyo siya o maraming employer. Kapag tig-isa kayo ng return, dahil hiwalay ang ari-arian (PH) o pinili ito ng asawang babae (MT), iisang buwis sa pinagsamang kita ang hinahati ayon sa kita ng bawat isa.',
      options: {
        single: 'Single',
        apart: 'May asawa, hindi idinadagdag ang kita ng asawa ko',
        wife: 'May asawang babae, sa sarili kong sahod',
        added: 'May asawa, parehong kita sa isang return',
        split: 'May asawa, at tig-isa kami ng return',
      },
    },
    id_spouse_net: {
      title: 'Net na kita ng asawa mo sa taon',
      info: 'Pagkatapos ibawas ang gastos sa trabaho at kontribusyon sa pensiyon, gaya ng nasa sarili niyang return.',
    },
    id_spouse_pay: {
      title: 'Galing ba sa trabaho ang kabilang kita?',
      info: 'Piliin ang Hindi kung negosyo, at ilagay ang tubo nito.',
    },
    id_borne: {
      title: 'Binabayaran ba ng Estado ang buwis sa sahod mo?',
      info: 'PPh 21 DTP, sa 2026: tela, damit, sapatos, katad, muwebles at turismo, para sa sahod na hanggang Rp10 milyon kada buwan.',
    },
    se_born_1959: {
      title: 'Ipinanganak ka ba noong 1959?',
      info: 'Kung gayon, babayaran ng negosyo mo ang buong kontribusyon sa 2026. Piliin ang Hindi kung kinuha mo ang buong state pension mo buong taon.',
    },
    tr_high_income: {
      title: 'Lampas ba sa limit para sa tax-free na upa ang buong kita mo?',
      info: '1,500,000 TL bago ang buwis sa 2026, mga 1,917,000 TL sa 2027. Binibilang din ang sahod, interes at pensiyon.',
    },
    vn_trade: {
      title: 'Ano ang ginagawa ng negosyo mo?',
      options: {
        services: 'Serbisyo',
        goods: 'Nagbebenta ng produkto',
        production: 'Produksyon o transportasyon',
        digital: 'Digital content, pagpapaupa ng mga gamit, komisyon ng agent',
        other: 'Iba pa',
      },
    },
    ca_oas: {
      title: 'Old age security na natanggap mo',
      info: 'Box 18 ng T4A(OAS) mo. Ilagay din ito sa ibang kita. Ang net income na lampas $95,323 sa 2026, o $97,801 sa 2027, ay nagbabalik ng bahagi nito.',
    },
    ie_spouse_65: {
      title: '65 anyos o pataas ba ang asawa mo?',
    },
    ie_bereaved: {
      title: 'Kailan ka naging biyudo/biyuda?',
      info: 'May karagdagang credit ang magulang sa limang taon pagkatapos.',
      options: {
        longer: 'Mahigit limang taon na ang nakaraan',
        same: 'Noong {{year}}',
        one: 'Noong nakaraang taon',
        two: 'Dalawang taon na ang nakaraan',
        three: 'Tatlong taon na ang nakaraan',
        four: 'Apat na taon na ang nakaraan',
        five: 'Limang taon na ang nakaraan',
      },
    },
    it_bonus_paid: {
      title: 'Idinagdag ba ng employer mo ang mga bonus para sa mas mababang sahod?',
      info: 'Ang “Trattamento integrativo” at “somma aggiuntiva” sa payslip mo. Ang mga domestic staff, na hindi nagwi-withhold ng buwis ang employer, ay nakukuha ang mga ito sa pamamagitan ng return.',
    },
    ie_welfare: {
      title: 'State pension o iba pang welfare na may buwis',
      info: 'Para sa taon. May buwis ito, pero libre sa USC at PRSI.',
    },
    ie_part_time: {
      title: 'Part-time ba ang lahat ng kursong iyon?',
    },
  },
  options: {
    single: 'Single',
    married: 'May asawa',
    divorced: 'Diborsyado',
    widowed: 'Biyudo/biyuda',
    salary: 'Sahod',
    business: 'Negosyo o freelance',
    rental: 'Paupahan',
    investment: 'Dividend at interes',
  },
  counts: {
    child_under: 'Wala pang {{age}}',
    child_between: '{{from}} hanggang {{to}}',
    child_disabled: 'May disability',
    hk_children_older: 'Mas matatandang anak',
    hk_children_young: 'Ipinanganak ngayong tax year o noong nakaraan',
    hk_parents60_home: 'Mga magulang na 60 pataas, kasama mo sa bahay',
    hk_parents60: 'Mga magulang na 60 pataas, nakatira sa ibang lugar',
    hk_parents55_home: 'Mga magulang na 55 hanggang 59, kasama mo sa bahay',
    hk_parents55: 'Mga magulang na 55 hanggang 59, nakatira sa ibang lugar',
    hk_siblings: 'Mga kapatid na walang asawa',
    hk_care_homes: 'Mga magulang sa care home na binabayaran mo',
    hk_disabled_dependants: 'Sa lahat ng ito, may disability',
    hk_insured: 'Mga taong may insurance',
    dependants: 'Mga dependant',
    kr_children_older: 'Ipinanganak hanggang 2016',
    kr_children_younger: 'Ipinanganak mula 2017',
    kr_newborns: 'Ipinanganak o inampon ngayong tax year',
    kr_parents: 'Mga magulang o kapatid na 60 pataas',
    kr_seniors: 'Sa lahat ng ito at ikaw, 70 pataas',
    kr_disabled: 'Sa lahat ng ito at ikaw, may disability o malubhang sakit',
    kr_university: 'Pamilyang nasa unibersidad, anuman ang kita nila',
    th_children_first: 'Mga anak',
    th_children_later: 'Pangalawang anak o mas huli, ipinanganak mula 2018',
    th_parents: 'Mga magulang',
    th_disabled_people: 'Mga taong may disability na inaalagaan mo',
    jp_elders: '70 pataas',
    jp_elders_home: 'Mga magulang na 70 pataas, kasama mo sa bahay',
    jp_disabled: 'May disability',
    jp_severe: 'May malubhang disability',
    jp_severe_home: 'Malubha, kamag-anak na kasama mo sa bahay',
    tw_preschool: 'Mga anak mo, 6 pababa',
    tw_minors: 'Mga anak mo, 7-17',
    tw_students: 'Mga anak sa unibersidad',
    tw_others: 'Mga magulang at iba pang dependant',
    tw_over70: 'Sa mga magulang, lolo at lola mo, ang 70 pataas',
    tw_disabled: 'Sa lahat ng ito at ikaw, may disability card',
    tw_in_care: 'Sa lahat ng ito at ikaw, nangangailangan ng long-term care',
    gb_children: 'Mga anak',
    ie_courses: 'Mga third-level na kurso na binabayaran mo ang fee',
    ie_incapacitated: 'Mga anak na permanenteng incapacitated',
    ie_relatives: 'Mga kamag-anak na sinusuportahan mo',
    ie_insured_children: 'Mga anak sa health policy na binabayaran ng employer mo',
    ie_blind: 'Ikaw o ang asawa mo, bulag',
    us_in_care: 'Mga anak na wala pang 13, o may disability, sa day care',
    us_dependents: 'Iba pang dependent',
    us_students: 'Mga estudyante sa unang apat na taon ng kolehiyo',
    us_blind: 'Ikaw o ang asawa mo, bulag',
    au_children: 'Mga anak na dependent',
    au_uncovered: 'Mga buwang walang private hospital cover',
    ca_disabled_children: 'Sa mga ito, may disability tax credit',
    de_children: 'Mga anak na pinagkukunan mo ng child benefit',
    de_under_14: 'Sa mga ito, wala pang 14',
    de_students: 'Mga adult na anak na nagte-training, nakatira sa malayo',
    de_relatives: 'Mga kamag-anak na nangangailangan na binibigyan mo ng pera',
    fr_children: 'Mga anak na kasama mo sa bahay',
    fr_shared: 'Mga anak sa shared custody',
    fr_under_6: 'Sa lahat ng ito, wala pang 6 sa 1 Enero',
    fr_disabled: 'Ikaw o sinumang nasa bahay na may disability card',
    fr_elders: 'Ikaw o ang asawa mo, lampas 65 o may disability',
    fr_adults: 'Mga adult na anak na sinusuportahan mo, wala sa return mo',
    es_children: 'Mga anak',
    es_under_3: 'Sa mga ito, wala pang 3',
    es_parents_65: 'Mga magulang na 65 hanggang 74',
    es_parents_75: 'Mga magulang na 75 pataas',
    es_disabled_children: 'Mga anak, 33% hanggang 64%',
    es_severe_children: 'Mga anak, 65% o higit pa',
    es_disabled_parents: 'Mga magulang, 33% hanggang 64%',
    es_severe_parents: 'Mga magulang, 65% o higit pa',
    it_parents: "Mga magulang o lolo't lola na kasama mo sa bahay",
    pt_shared: 'Mga anak nila na kalahati ng panahon ay nakatira sa kabilang magulang',
    pt_parents: "Mga magulang o lolo't lola na kasama mo sa bahay",
    pt_disabled_family: 'Sa lahat ng ito, may disability na 60% o higit pa',
    pl_children: 'Mga anak',
    no_special: '12 pataas, nangangailangan ng espesyal na pangangalaga',
    dk_supported: 'Mga anak na nakatira sa ibang lugar na sinusuportahan mo',
    ua_insured: 'Ang asawa, magulang o anak mo na ikaw ang nagbabayad ng life insurance o pensiyon',
    br_pupils:
      'Ikaw at ang mga dependent na binabayaran mo ang school fee, pati kung utos ng korte',
    mx_kindergarten: 'Preescolar',
    mx_primary: 'Primaria',
    mx_secondary: 'Secundaria',
    mx_technical: 'Profesional técnico',
    mx_high: 'Bachillerato',
    mx_relatives: 'Asawa, magulang, lolo at lola, anak o apo na maliit ang kita',
    cn_whole: 'Kini-claim ko nang buo',
    cn_shared: 'Hati nang kalahati',
    cn_siblings: 'Mga kapatid',
    cn_months_home: 'Walang upa o loan',
    cn_months_study: 'Walang degree course',
    cn_months_child: 'Bago ipinanganak ang anak',
    cn_months_elder: 'Bago nag-60 ang magulang mo',
    ca_infirm:
      'Mga adultong kamag-anak na mababa ang kita at umaasa sa iyo dahil sa sakit o kapansanan',
  },
  groups: {
    kr_retirement: {
      title: 'Pension savings at IRP',
      allowed: 'Ang sarili mong bayad sa pension savings account o IRP',
      not_allowed: 'Bahagi ng employer mo\nAccount ng asawa mo',
    },
    th_retirement: {
      title: 'Ipon sa pagreretiro',
      allowed:
        'Provident fund, GPF, RMF at National Savings Fund\nGinagamit ng annuity insurance ang matitira sa mga ito',
      not_allowed: 'Mga kontribusyon ng employer mo\nThai ESG, na may sariling limit',
    },
    th_life: {
      title: 'Life at health insurance',
      allowed: 'Life insurance mo, kasama sa iisang limit ang health insurance',
      not_allowed: 'Mga policy sa mga anak\nMga medical bill',
    },
    mx_general: {
      title: 'Pangkalahatang limit',
      allowed:
        'Hati rito ang gastos sa medikal, salamin, health insurance, interes sa mortgage, school bus, libing at donasyon',
      not_allowed:
        'Tuition, ipon sa pagreretiro at gastos dahil sa disability, na may kani-kaniyang limit',
    },
    tr_schooling: {
      title: 'Edukasyon at kalusugan',
      allowed: 'Pareho silang hati sa ikasampung bahagi ng kita sa return mo',
      not_allowed: 'Mga insurance premium, na may sariling limit',
    },
  },
  lines: {
    hk_basic: {
      title: 'Basic allowance',
      allowed: 'Lahat ng binubuwisan sa sahod sa Hong Kong',
    },
    hk_married: {
      title: 'Married allowance',
      allowed: 'Asawang walang sahod\nMga mag-asawang magkasamang tinataya',
    },
    hk_child: {
      title: 'Child allowance',
      allowed:
        'Mga anak na wala pang 18 at walang asawa\nHanggang 24 kung full-time na nag-aaral\nDoble ang halaga sa unang dalawang tax year',
    },
    hk_single_parent: {
      title: 'Single parent allowance',
      allowed: 'Nag-iisa o pangunahing nag-aalaga sa anak na kini-claim mo',
    },
    hk_parent: {
      title: "Mga magulang at lolo't lola",
      allowed: 'Nakatira sa Hong Kong, 55 pataas\nDoble ang halaga kapag kasama mo sa bahay',
    },
    hk_sibling: {
      title: 'Mga kapatid',
      allowed: 'Walang asawa at pangunahing inaalagaan mo, ayon sa age rules ng anak',
    },
    hk_disabled: {
      title: 'Personal disability allowance',
      allowed: 'Sinumang eligible sa Disability Allowance',
    },
    hk_disabled_dependant: {
      title: 'Mga dependant na may disability',
      allowed: 'Pamilyang kini-claim mo na eligible sa Disability Allowance',
    },
    hk_education: {
      title: 'Self-education',
      allowed:
        'Tuition para sa kursong may kaugnayan sa trabaho sa kinikilalang provider\nBayad sa exam para sa work qualification',
      not_allowed:
        'Mga hobby class at private tutor\nMga fee na ibinalik ng employer mo o ng isang fund',
    },
    hk_rent: {
      title: 'Upa',
      allowed:
        'Upa sa pangunahing tirahan mo sa ilalim ng stamped na tenancy\nMga management fee na kasama sa upa',
      not_allowed: 'Public housing\nLandlord na kamag-anak, o sarili mong kumpanya',
    },
    hk_home_loan: {
      title: 'Interes sa home loan',
      allowed: 'Bahagi mo ng interes sa bahay na tinitirhan mo\nPara sa 20 tax year sa kabuuan',
      not_allowed: 'Mga bayad sa mismong loan\nInteres bago ka lumipat',
    },
    hk_mpf: {
      title: 'Mga kontribusyon sa MPF',
      allowed:
        'Ang sarili mong sapilitang 5%\nMga kontribusyon sa ORSO hanggang sa parehong halaga',
      not_allowed: '5% ng employer mo\nOrdinaryong boluntaryong kontribusyon',
    },
    hk_vhis: {
      title: 'Voluntary health insurance (VHIS)',
      allowed:
        'Mga premium ng certified na VHIS plan\nMga plan para sa asawa, anak, magulang o kapatid mo',
      not_allowed:
        'Medical cover na hindi certified na VHIS plan\nAng bahagi ng life insurance ng isang policy',
    },
    hk_annuity: {
      title: 'Annuity at boluntaryong MPF',
      allowed: 'Mga bayad sa sarili mong TVC account\nMga premium ng certified na deferred annuity',
      not_allowed: 'Ordinaryong boluntaryong kontribusyon sa MPF\nMga annuity na hindi certified',
    },
    hk_care_home: {
      title: 'Care home para sa mga magulang',
      allowed: 'Kuwarto, pagkain at nursing sa licensed na care home sa Hong Kong',
      not_allowed:
        'Mga medical bill na sinisingil sa pamamagitan ng care home\nMagulang na kini-claim mo na rin ang allowance',
    },
    hk_fertility: {
      title: 'Fertility treatment',
      allowed:
        'IVF at mga kaugnay na test at gamot sa licensed na center sa Hong Kong, may pirmadong patunay nito',
      not_allowed:
        'Treatment sa labas ng Hong Kong\nPag-freeze ng egg nang walang medikal na dahilan',
    },
    hk_work_costs: {
      title: 'Gastos sa trabaho mo',
      allowed:
        'Fee ng isang professional body na kailangan ng trabaho mo\nLaba ng uniporme na kailangan mong isuot',
      not_allowed: 'Pamasahe papunta at pauwi sa trabaho\nAnumang ibinabalik ng employer mo',
    },
    hk_let_interest: {
      title: 'Interes ng loan sa pinaupahang bahay',
      allowed: 'Interes ng loan na ginamit sa pagbili ng bahay na pinapaupahan mo',
      not_allowed: 'Mga buwang walang nakatira o ikaw ang nakatira\nMga bayad sa mismong loan',
    },
    hk_rental_expense: {
      title: 'Rates at nawalang upa',
      allowed: 'Mga rate na binayaran mo bilang may-ari\nUpa na hindi mo na makokolekta',
      not_allowed:
        'Pagkukumpuni at management fee: ikalimang bahagi ng upa ang ibinabawas para sa mga ito',
    },
    hk_donations: {
      title: 'Mga donasyon',
      allowed: 'Pera na ibinigay sa mga charity sa listahan ng IRD, o sa gobyerno para sa charity',
      not_allowed:
        'Mga ticket sa raffle, show at bazaar\nMga regalong wala pang HK$100 sa buong taon',
    },
    vn_self: {
      title: 'Sarili mong bawas',
      allowed: 'Bawat residenteng may sahod, para sa buong taon',
    },
    vn_dependants: {
      title: 'Mga dependant',
      allowed: 'Bawat rehistradong dependant, para sa buong taon',
    },
    vn_insurance: {
      title: 'Sapilitang insurance',
      allowed: 'Social, health at unemployment insurance na kinakaltas sa sahod mo',
      not_allowed: 'Bahagi ng employer mo',
    },
    vn_medical: {
      title: 'Gastos sa medikal',
      allowed:
        'Treatment sa Vietnam na nasa listahan ng health insurance, para sa iyo o sa dependant\nAng invoice at ang listahan ng gastos ng ospital',
      not_allowed:
        'Treatment na wala sa listahang iyon, o sa ibang bansa\nAng binayaran ng insurance o ng employer mo\nReturn na inaayos ng employer mo',
    },
    vn_tuition: {
      title: 'Tuition',
      allowed:
        'Mga fee mula preschool hanggang unibersidad, o vocational course\nPara sa iyo o sa dependant, may invoice',
      not_allowed:
        'Mga paaralan sa ibang bansa at gastos na hindi tuition\nReturn na inaayos ng employer mo',
    },
    vn_pension_life: {
      title: 'Pensiyon at life insurance',
      allowed:
        'Mga boluntaryong pension policy at premium ng life insurance\nBinibilang sa limit ang ibinabayad dito ng employer mo para sa iyo',
      not_allowed: 'Health cover at mga savings product',
    },
    vn_voluntary_insurance: {
      title: 'Boluntaryong public insurance',
      allowed:
        'Boluntaryong social o health insurance na ikaw mismo ang bumili\nLiability insurance na kailangan ng propesyon mo',
      not_allowed: 'Pribadong health insurance\nAng bahaging binabayaran ng estado',
    },
    vn_charity: {
      title: 'Mga donasyon',
      allowed:
        'Mga charity at study fund na kinikilala ng estado\nMga tahanan para sa mga bata, may disability o matatanda',
      not_allowed: 'Perang ibinigay nang diretso sa tao',
    },
    vn_hardship: {
      title: 'Kalamidad at malubhang sakit',
      allowed:
        'Pagkukumpuni pagkatapos ng sunog, baha o aksidente\nGamutan ng nakalistang malubhang sakit, kapag pumayag ang tax office',
      not_allowed:
        'Mga gastos na kini-claim na rin bilang gastos sa medikal\nAng sinaklaw ng insurance',
    },
    kr_employment: {
      title: 'Employment deduction',
      allowed: 'Lahat ng may sahod, ayon sa scale ng sahod',
    },
    kr_people: {
      title: 'Ikaw at pamilya mo',
      allowed:
        'Ikaw, asawa, magulang at mga anak na maliit ang kita\nMas mataas para sa 70 pataas, may disability, o single parent',
    },
    kr_family_credit: {
      title: 'Mga anak at kasal',
      allowed:
        'Mga anak na ipinanganak hanggang 2016\nPanganganak, pag-ampon o kasal sa taon, kung may ibinibigay ang batas',
    },
    kr_pension: {
      title: 'Pambansang pensiyon',
      allowed: 'Ang sarili mong bahagi, sa pay certificate mo',
      not_allowed: 'Bahagi ng employer mo',
    },
    kr_social: {
      title: 'Health at employment insurance',
      allowed: 'Ang sarili mong bahagi sa health, long-term care at employment insurance',
      not_allowed: 'Bahagi ng employer mo',
    },
    kr_credit_card: {
      title: 'Credit card',
      allowed:
        'Pang-araw-araw na gastos na lampas sa ikaapat na bahagi ng sahod mo\nMga card ng asawa, magulang at anak mo, kung maliit ang kita nila\nSimula 2027, pati pamasahe sa bus at tren',
      not_allowed:
        'Mga utility, buwis at bagong kotse\nSchool fee, gastos sa ibang bansa, o card ng kapatid',
    },
    kr_debit_card: {
      title: 'Debit card at cash receipt',
      allowed:
        'Mga debit card at cash na may cash receipt (현금영수증)\nSimula 2027, pati pamasahe sa bus at tren',
      not_allowed:
        'Mga utility, buwis at bagong kotse\nAng binibilang mo na bilang upa o insurance',
    },
    kr_culture: {
      title: 'Kultura at sports',
      allowed: 'Mga libro, pelikula, palabas at museo\nPasok sa gym at pool',
      not_allowed:
        'Mga klase at personal training\nMga librong binili sa card na nabilang na sa itaas\nAng mas mataas na rate sa 2026, para sa sahod na lampas ₩70 milyon',
    },
    kr_market: {
      title: 'Mga tradisyonal na palengke',
      allowed: 'Mga binili sa rehistradong tradisyonal na palengke',
      not_allowed: 'Mga supermarket at online shop',
    },
    kr_transport: {
      title: 'Pampublikong transportasyon',
      allowed: 'Mga bus, underground at tren',
      not_allowed: 'Mga taxi at flight',
    },
    kr_housing_savings: {
      title: 'Housing subscription savings',
      allowed: 'Mga deposito sa 주택청약종합저축 account',
      not_allowed:
        'Account na maagang isinara\nSambahayang may-ari ng bahay, o sahod na lampas ₩70 milyon',
    },
    kr_jeonse: {
      title: 'Jeonse loan',
      allowed: 'Mga bayad at interes sa loan para sa deposito mo',
      not_allowed: 'Loan na kinuha mahigit tatlong buwan matapos lumipat',
    },
    kr_mortgage: {
      title: 'Interes sa mortgage',
      allowed: 'Interes sa sarili mong loan para sa nag-iisa mong bahay',
      not_allowed:
        'Mga bayad sa mismong loan\nIkalawang bahay, o bahay na lampas sa price limit\nSimula 2027, bagong loan sa bahay na hindi mo tinitirhan',
    },
    kr_rent: {
      title: 'Buwanang upa',
      allowed:
        'Upa sa flat, officetel o goshiwon kung saan ka nakarehistro\nMga transfer at ang lease bilang patunay\nSimula 2027, 17% ang makukuha ng mga batang empleyado, hindi binibilang dito',
      not_allowed:
        'Ang deposito\nSahod na lampas ₩80 milyon, o kita ng bawat uri na lampas ₩70 milyon\nBahay na lampas 85 m² at may opisyal na presyong lampas ₩400 milyon\nUpa na binilang bilang gastos sa card',
    },
    kr_umbrella: {
      title: 'Yellow Umbrella',
      allowed: 'Mga bayad ng self-employed sa 노란우산',
      not_allowed: 'Mga bayad para sa ibang tao',
    },
    kr_growth_fund: {
      title: 'National growth fund',
      allowed: 'Mga bayad sa 국민성장펀드 account mula Mayo 2026',
      not_allowed:
        'Perang kinuha sa loob ng tatlong taon\nSinumang may mahigit ₩20 milyong interes at dividend sa isa sa nakaraang tatlong taon',
    },
    kr_medical_self: {
      title: 'Medikal: ikaw, 65+, maliliit na bata',
      allowed:
        'Ospital at gamot para sa iyo, sinumang 65 pataas, mga batang wala pang 6 noong 1 Enero, o kamag-anak na may disability\nSalamin sa mata, at postnatal center, hanggang sa kanilang limit',
      not_allowed: 'Ang ibinalik ng insurance\nCosmetic surgery at supplement',
    },
    kr_medical_family: {
      title: 'Medikal: ibang pamilya',
      allowed: 'Ospital at gamot para sa asawa, mga anak at iba pang sinusuportahan mo',
      not_allowed: 'Ang ibinalik ng insurance\nCosmetic surgery at supplement',
    },
    kr_fertility: {
      title: 'Fertility treatment',
      allowed: 'Treatment at iniresetang gamot para sa infertility',
      not_allowed: 'Mga gastos na binayaran ng public programme',
    },
    kr_education_self: {
      title: 'Sarili mong edukasyon',
      allowed:
        'Unibersidad, graduate school at kinikilalang job training\nMga bayad sa sarili mong student loan',
      not_allowed: 'Mga klase sa wika at hobby\nAng binayaran ng employer mo',
    },
    kr_education_school: {
      title: 'Paaralan at preschool',
      allowed:
        'Mga fee, pagkain at uniporme, hanggang sa limit para sa bawat anak\nPreschool, at mga klase sa sining o sports para sa pinakabata',
      not_allowed: 'Mga pribadong academy para sa mga mag-aaral',
    },
    kr_education_university: {
      title: 'Fee sa unibersidad ng pamilya',
      allowed: 'Tuition ng anak, asawa o kapatid, anuman ang kita nila',
      not_allowed:
        'Graduate school ng pamilya\nAng binayaran ng scholarship o ng sariling loan ng estudyante',
    },
    kr_insurance: {
      title: 'Insurance',
      allowed: 'Life, accident at car insurance para sa iyo o sa dependant',
      not_allowed: 'Mga savings policy\nMga policy sa taong hindi mo dependant',
    },
    kr_pension_savings: {
      title: 'Pension savings',
      allowed: 'Ang mga bayad mo sa 연금저축 account',
      not_allowed: 'Account ng asawa',
    },
    kr_irp: {
      title: 'Retirement account (IRP)',
      allowed:
        'Sarili mong bayad sa IRP o DC plan\nSimula 2027, 15% ang makukuha ng mga batang empleyado, hindi binibilang dito',
      not_allowed: 'Bahagi ng employer mo',
    },
    kr_donations: {
      title: 'Mga donasyon',
      allowed: 'Mga rehistradong charity at union dues',
      not_allowed: 'Mga clan group at school reunion',
    },
    kr_hometown: {
      title: 'Hometown donation',
      allowed:
        'Ang sarili mong regalo sa bayang hindi mo tinitirhan\nSimula 2027, mas malaki ang balik ng mga regalo sa ilang rehiyon, hindi binibilang dito',
      not_allowed: 'Regalong nasa pangalan ng iba',
    },
    kr_political: {
      title: 'Political donation',
      allowed: 'Ang sarili mong regalo sa isang partido o sa supporters’ fund nito',
      not_allowed: 'Regalo ng kumpanya',
    },
    th_expenses: {
      title: 'Gastos sa pagtatrabaho',
      allowed: 'Sahod at bayad sa freelance: kalahati ng mga ito, hanggang sa limit',
    },
    th_senior: {
      title: '65 pataas, o may disability',
      allowed: 'Unang ibinabawas sa kita mo',
    },
    th_self: {
      title: 'Personal allowance',
      allowed: 'Lahat ng nagfa-file',
    },
    th_spouse: {
      title: 'Asawa',
      allowed: 'Legal na asawang walang kita, o nasa joint return',
    },
    th_children: {
      title: 'Mga anak',
      allowed: 'Mas mataas para sa pangalawang anak o mas huli, ipinanganak mula 2018',
    },
    th_parents: {
      title: 'Mga magulang',
      allowed: '60 pataas na maliit ang kita, isang beses bawat magulang',
    },
    th_disabled: {
      title: 'Mga dependant na may disability',
      allowed: 'Mga taong ikaw ang pinangalanang tagapag-alaga sa disability card',
    },
    th_social: {
      title: 'Social security',
      allowed: 'Ang sarili mong kontribusyon sa section 33, 39 o 40',
      not_allowed: 'Bahagi ng employer mo',
    },
    th_provident_fund: {
      title: 'Provident fund',
      allowed: 'Ang sarili mong bayad sa provident fund o private teachers’ fund',
      not_allowed: 'Mga kontribusyon ng employer mo',
    },
    th_life: {
      title: 'Life insurance',
      allowed: 'Mga Thai policy na sampung taon o higit pa',
      not_allowed:
        'Mga rider\nMga policy na nagbabalik ng higit sa ikalimang bahagi ng premium bawat taon',
    },
    th_health: {
      title: 'Health insurance',
      allowed: 'Sarili mong health policy',
      not_allowed: 'Mga medical bill\nPolicy ng asawa o anak',
    },
    th_parents_health: {
      title: 'Health insurance ng mga magulang',
      allowed:
        'Mga health policy para sa mga magulang na maliit ang kita\nIsang limit para sa lahat ng ito, hati sa mga kapatid na nagbabayad',
      not_allowed: 'Mga magulang ng asawa mo, kapag may kita ang asawa mo',
    },
    th_rmf: {
      title: 'RMF',
      allowed: 'Mga unit na binili ngayong taon, hawak nang limang taon at hanggang 55 ka',
      not_allowed: 'Mga unit na inilipat mula sa provident fund',
    },
    th_annuity: {
      title: 'Annuity insurance',
      allowed:
        'Mga annuity policy na sampung taon o higit pa na nagbabayad mula edad 55\nUna nitong pinupuno ang natitirang room sa ilalim ng life insurance',
      not_allowed: 'Ordinaryong life insurance',
    },
    th_nsf: {
      title: 'National Savings Fund',
      allowed: 'Ang sarili mong bayad sa กอช.',
      not_allowed: 'Mga kontribusyon ng estado',
    },
    th_thai_esg: {
      title: 'Thai ESG',
      allowed: 'Mga unit na binili hanggang 31 Disyembre at hawak sa kinakailangang bilang ng taon',
      not_allowed: 'SSF at ordinaryong mga fund',
    },
    th_mortgage: {
      title: 'Interes sa home loan',
      allowed:
        'Interes sa loan na nakasangla sa bahay na tinitirhan mo\nPantay na hati ng mga co-borrower',
      not_allowed: 'Mga bayad sa mismong loan',
    },
    th_maternity: {
      title: 'Antenatal care at panganganak',
      allowed: 'Mga check-up, gamot at panganganak, may resibo',
      not_allowed: 'Ang binayaran ng social security o insurance',
    },
    th_solar: {
      title: 'Rooftop solar',
      allowed: 'Isang grid-connected na sistemang hanggang 10 kW sa bahay, may e-Tax invoice',
      not_allowed: 'Mga off-grid na sistema\nMga papel na invoice',
    },
    th_flood_home: {
      title: 'Pagkukumpuni dahil sa baha: bahay',
      allowed:
        'Pagkukumpuni at materyales pagkatapos ng baha mula 15 Mayo, sa idineklarang disaster area',
      not_allowed:
        'Muwebles at appliance na hindi nakakabit\nPinsala sa labas ng idineklarang lugar',
    },
    th_flood_car: {
      title: 'Pagkukumpuni dahil sa baha: kotse',
      allowed:
        'Pagkukumpuni ng kotse o motorsiklo pagkatapos ng baha mula 15 Mayo, sa idineklarang disaster area',
      not_allowed: 'Pinsala sa labas ng idineklarang lugar',
    },
    th_new_home: {
      title: 'Pagpapatayo ng bagong bahay',
      allowed:
        'Ang binayaran mo sa VAT-registered na builder mula Abril 9, 2024 hanggang Disyembre 31, 2025, sa taon na natapos ang bahay\nBuong milyon lang ang binibilang',
      not_allowed:
        'Anumang binayaran mula Enero 2026\nGawang sinimulan sa labas ng mga petsang iyon, at renovation',
    },
    th_art: {
      title: 'Thai art',
      allowed: 'Visual art ng mga national, Silpathorn o rehistradong artist, may tax invoice',
      not_allowed: 'Gawa ng ibang artist, at mga souvenir',
    },
    th_political: {
      title: 'Donasyon sa political party',
      allowed:
        'Mga regalo ng mga Thai national sa rehistradong partido\nSimula 2027, sa pamamagitan lang ng e-Donation',
      not_allowed: 'Mga regalo mula sa kumpanya',
    },
    th_donations_double: {
      title: 'Mga donasyong dalawang beses ang bilang',
      allowed:
        'Mga paaralan, unibersidad, ospital ng estado, sports body at nakalistang foundation\nSa pamamagitan lang ng e-Donation',
      not_allowed: 'Regalong binibilang mo na sa ibaba',
    },
    th_donations: {
      title: 'Iba pang donasyon',
      allowed: 'Mga templo, foundation at charity, sa pamamagitan ng e-Donation',
      not_allowed:
        'Mga papel na resibo mula sa kanila simula Enero 2026\nMga regalo ng asawa, kapag walang kita ang asawa mo',
    },
    jp_employment: {
      title: 'Employment deduction',
      allowed: 'Lahat ng may sahod, ayon sa scale',
    },
    jp_basic: {
      title: 'Basic deduction',
      allowed: 'Lahat, paliit habang tumataas ang kita',
    },
    jp_spouse: {
      title: 'Asawa',
      allowed:
        'Legal na asawang maliit ang sahod, habang ¥10 milyon o mas mababa ang sarili mong kita',
    },
    jp_relatives: {
      title: 'Mga dependant',
      allowed:
        'Mga kamag-anak na 16 pataas na maliit ang kita\nMas mataas mula 19 hanggang 22, at mula 70',
    },
    jp_disability: {
      title: 'Disability',
      allowed:
        'Ikaw, o ang asawa o kamag-anak na sinusuportahan mo na may sahod na hanggang ¥1.36 milyon\nDisability certificate, o pagkilala ng munisipyo mula edad 65',
    },
    jp_alone: {
      title: 'Single parent o biyuda',
      allowed: 'Mag-isang nagpapalaki ng anak, o biyuda, na may kitang hanggang ¥5 milyon',
    },
    jp_working_student: {
      title: 'Working student',
      allowed: 'Mga estudyanteng may maliit na sariling kita',
    },
    jp_social: {
      title: 'Social insurance',
      allowed:
        'Pension, health, care at employment insurance na binayaran mo\nPati sa pamilya mo, kung ikaw ang nagbayad',
      not_allowed: 'Mga premium na kinaltas sa pensiyon ng kamag-anak',
    },
    jp_ideco: {
      title: 'iDeCo',
      allowed: 'Ang sarili mong mga bayad na na-debit sa calendar year',
      not_allowed:
        'Mga bayad sa iDeCo ng asawa\nMga kontribusyon ng employer mo, na nagpapababa rin sa sarili mong limit',
    },
    jp_mutual_aid: {
      title: 'Small business mutual aid',
      allowed: 'Ang sarili mong mga bayad sa 小規模企業共済',
      not_allowed: 'Mga bayad para sa iba',
    },
    jp_life: {
      title: 'Life insurance',
      allowed: 'Mga premium sa certificate ng insurer, mga kontrata mula 2012',
      not_allowed:
        'Mga policy dividend na natanggap mo\nMga savings policy na wala pang limang taon',
    },
    jp_life_medical: {
      title: 'Medical at care insurance',
      allowed: 'Mga policy sa ospital, cancer at care, mga kontrata mula 2012',
      not_allowed: 'Public health insurance, na nasa itaas',
    },
    jp_life_pension: {
      title: 'Pribadong pension insurance',
      allowed: 'Mga policy na may pension rider (税制適格特約)',
      not_allowed: 'Mga variable annuity na walang rider',
    },
    jp_earthquake: {
      title: 'Earthquake insurance',
      allowed: 'Cover para sa bahay na tinitirhan mo at mga gamit mo',
      not_allowed: 'Ang bahagi ng fire insurance',
    },
    jp_medical: {
      title: 'Gastos sa medikal',
      allowed:
        'Treatment, iniresetang gamot at dental care para sa pamilyang kasama mo sa bahay\nTren o bus papunta sa ospital',
      not_allowed: 'Mga check-up at bitamina\nGasolina at parking',
    },
    jp_self_medication: {
      title: 'Self-medication',
      allowed: 'Mga gamot na may marka para sa scheme na ito, mula sa botika',
      not_allowed:
        'Kasama ng gastos sa medikal: isa lang sa dalawa ang binibilang\nIsang taon na walang check-up o bakuna',
    },
    jp_casualty: {
      title: 'Kalamidad at nakaw',
      allowed: 'Ang naging gastos mo sa kalamidad o nakaw, pagkatapos ng insurance',
      not_allowed: 'Panloloko\nMga holiday home at mamahaling gamit',
    },
    jp_donations: {
      title: 'Furusato at iba pang regalo',
      allowed:
        'Furusato nozei, at mga regalo sa aprubadong grupo\nKaramihan ng furusato nozei ay ibinabawas sa residence tax sa susunod na taon, hindi ipinapakita rito',
      not_allowed:
        'Mga regalo sa ilalim ng one-stop system, kung hindi ka nagfa-file ng return\nMga bayad para makapasok sa paaralan',
    },
    jp_npo: {
      title: 'Mga regalo sa certified na NPO',
      allowed:
        'Mga certified na NPO at public-interest body, kapag mas mabuti ang credit kaysa sa bawas',
      not_allowed: 'Mga regalong furusato\nRegalong binibilang mo na sa itaas',
    },
    jp_home_loan: {
      title: 'Housing loan credit',
      allowed:
        'Ang balanse ng loan sa katapusan ng taon, mula sa certificate ng nagpautang\nAng matitira ay ibinabawas sa residence tax, hindi ipinapakita rito',
      not_allowed:
        'Mga loan mula sa pamilya o wala pang sampung taon\nTaon na hindi ka nakatira sa bahay',
    },
    tw_interest: {
      title: 'Interes sa bangko',
      allowed: 'Interes mula sa mga deposito sa bangko, bago ang buwis',
      not_allowed:
        'Interes sa post office passbook\nInteres ng bond at bill, binubuwisan sa pinagmulan',
    },
    tw_dividends: {
      title: 'Dividend',
      allowed: 'Mga dividend mula sa mga kumpanya sa Taiwan, bago ang buwis',
      not_allowed: 'Mga dividend mula sa ibang bansa',
    },
    tw_exemption: {
      title: 'Mga exemption',
      allowed:
        'Ikaw, ang asawa mo at bawat dependant\nMas mataas mula 70, at para sa sarili mong mga menor de edad na anak',
    },
    tw_standard: {
      title: 'Standard deduction',
      allowed: 'Lahat ng hindi nag-i-itemize nang mas malaki',
    },
    tw_salary: {
      title: 'Salary deduction',
      allowed: 'Bawat kumikitang may sahod',
    },
    tw_savings: {
      title: 'Savings deduction',
      allowed: 'Interes mula sa mga deposito sa bangko, para sa sambahayan',
    },
    tw_disability: {
      title: 'Disability',
      allowed: 'Sinuman sa sambahayan na may disability card',
    },
    tw_preschool: {
      title: 'Mga batang preschool',
      allowed: 'Ang sarili mong mga anak na 6 pababa, mas mataas mula sa pangalawa',
    },
    tw_care: {
      title: 'Long-term care',
      allowed:
        'Care level 2 hanggang 8 na may ginamit na serbisyo, 90 araw sa care home, o kwalipikado sa dayuhang tagapag-alaga\nHanggang sa may kitang binubuwisan nang 20%, o dividend nang 28%',
    },
    tw_living: {
      title: 'Basic living difference',
      allowed: 'Ang bahagi ng basic living costs na hindi naaabot ng iba mong bawas',
    },
    tw_rent: {
      title: 'Upa',
      allowed: 'Upa sa bahay mo, o ng anak na nag-aaral\nDormitoryo',
      not_allowed:
        'Bahaging sakop ng rent subsidy\nBahay na ginagamit sa negosyo, o nasa ibang bansa',
    },
    tw_tuition: {
      title: 'Tuition sa unibersidad',
      allowed: 'Mga fee ng anak sa unibersidad o kolehiyo, kahit sa ibang bansa',
      not_allowed:
        'Mga fee mo o ng asawa mo\nAng open university, at ang unang tatlong taon ng limang-taong kolehiyo\nAng binayaran ng gobyerno',
    },
    tw_social: {
      title: 'Health at social insurance',
      allowed:
        'National health, labour at national pension insurance para sa iyo, asawa, mga magulang at mga anak',
      not_allowed: 'Bahagi ng employer mo',
    },
    tw_insurance: {
      title: 'Life at health insurance',
      allowed:
        'Mga life, medical at accident policy, hanggang sa limit para sa bawat may insurance',
      not_allowed: 'Car at home insurance\nMga policy sa mga kapatid',
    },
    tw_medical: {
      title: 'Medikal at panganganak',
      allowed:
        'Mga ospital at klinikang pampubliko o may kontrata sa health insurance, para sa sinuman sa sambahayan',
      not_allowed: 'Ang binayaran ng insurance\nCosmetic treatment at postnatal centre',
    },
    tw_mortgage: {
      title: 'Interes sa home loan',
      allowed:
        'Interes sa bank loan na ginamit sa pagbili ng sarili mong bahay, kung saan nakarehistro ang isa sa inyo, lampas sa savings deduction mo',
      not_allowed: 'Renovation at consumer loan\nBahay na pinapaupahan mo',
    },
    tw_disaster: {
      title: 'Pagkalugi sa kalamidad',
      allowed: 'Mga pagkalugi mula sa bagyo, lindol o sunog, may certificate ng tax office',
      not_allowed: 'Ang sinaklaw ng insurance o relief money',
    },
    tw_charity: {
      title: 'Mga donasyon sa charity',
      allowed: 'Mga rehistradong charity, foundation at cultural group',
      not_allowed: 'Mga regalo sa isang tao\nMga hindi rehistradong grupo',
    },
    tw_government: {
      title: 'Mga donasyon sa gobyerno',
      allowed: 'Mga ahensiya ng gobyerno at ang sandatahang lakas',
      not_allowed: 'Mga pribadong charity',
    },
    tw_political: {
      title: 'Mga political donation',
      allowed:
        'Mga rehistradong kandidato, hanggang NT$100,000 bawat isa, mga partido at political group',
      not_allowed: 'Mga partidong wala pang 1% ng huling boto',
    },
    gb_interest: {
      title: 'Interes sa ipon',
      allowed: 'Interes mula sa mga bangko at building society',
      not_allowed: 'Interes ng ISA',
    },
    gb_dividends: {
      title: 'Dividend',
      allowed: 'Mga dividend mula sa shares at funds',
      not_allowed: 'Mga dividend sa loob ng ISA o pension',
    },
    gb_personal: {
      title: 'Personal Allowance',
      allowed: 'Lahat, paliit habang lumalampas ang kita sa £100,000',
    },
    gb_marriage: {
      title: 'Marriage Allowance',
      allowed:
        'Ipinasa ng asawa o civil partner, habang nagbabayad ka ng basic rate (sa Scotland, hanggang intermediate rate)',
    },
    gb_blind: {
      title: 'Blind Person’s Allowance',
      allowed:
        'Sinumang nakarehistro bilang severely sight impaired\nSa Scotland at Northern Ireland, sinumang hindi makagawa ng trabahong nangangailangan ng paningin',
    },
    gb_subscriptions: {
      title: 'Professional fees',
      allowed: 'Mga grupong nasa List 3 ng HMRC, gaya ng nursing register',
      not_allowed: 'Life membership\nMga fee na binayaran ng employer mo',
    },
    gb_uniform: {
      title: 'Uniporme at gamit',
      allowed: 'Flat rate ng HMRC para sa trabaho mo, o labada at pagkukumpuning binayaran mo',
      not_allowed: 'Pang-araw-araw na damit, kahit sa trabaho mo lang isinusuot',
    },
    gb_mileage: {
      title: 'Mileage sa trabaho',
      allowed:
        'Rate ng HMRC bawat milya papunta sa mga kliyente o iba pang site, bawas ang binayaran ng employer mo',
      not_allowed:
        'Pagko-commute\nGasolina bukod sa rate, o company car\nAng buong rate na lampas 10,000 milya kada taon: 25p mula roon, 35p mula Abril 2027',
    },
    gb_travel: {
      title: 'Biyahe at kagamitan sa trabaho',
      allowed: 'Mga tren, hotel at kagamitang para lang sa trabaho mo',
      not_allowed: 'Pagko-commute\nAng ibinalik ng employer mo',
    },
    gb_home_working: {
      title: 'Pagtatrabaho sa bahay',
      allowed: 'Flat na halaga kada linggo kapag walang opisinang magagamit ang trabaho mo',
      not_allowed: 'Piniling magtrabaho sa bahay',
    },
    gb_pension: {
      title: 'Mga bayad sa pension',
      allowed: 'Ang ibinayad mo sa personal pension mula sa sahod na may buwis',
      not_allowed:
        'Net pay at salary sacrifice scheme: nabawas na sa sahod mo\nBahagi ng employer mo\nHigit sa £60,000 kada taon sa kabuuan, nang walang hindi nagamit na room mula sa huling tatlong taon',
    },
    gb_pension_gross: {
      title: 'Pension na walang relief',
      allowed: 'Mga bayad sa scheme na hindi nagdaragdag ng anuman',
      not_allowed: 'Anumang dinagdagan na ng provider mo',
    },
    gb_finance: {
      title: 'Interes ng loan ng landlord',
      allowed: 'Interes sa mortgage at fee ng loan sa mga bahay na pinapaupahan mo',
      not_allowed: 'Mga bayad sa mismong loan',
    },
    gb_eis: {
      title: 'EIS shares',
      allowed: 'Mga bagong share na may EIS3 certificate',
      not_allowed: 'Mga share ng sarili mong employer',
    },
    gb_seis: {
      title: 'SEIS shares',
      allowed: 'Mga bagong share na may SEIS3 certificate',
      not_allowed: 'Mga share na binili sa iba',
    },
    gb_vct: {
      title: 'VCT shares',
      allowed: 'Mga bagong share sa Venture Capital Trust',
      not_allowed: 'Mga share na binili sa iba',
    },
    gb_gift_aid: {
      title: 'Mga donasyong Gift Aid',
      allowed: 'Mga donasyong may Gift Aid declaration',
      not_allowed: 'Mga ticket sa event, raffle at paninda',
    },
    gb_shares: {
      title: 'Shares o lupa para sa charity',
      allowed: 'Mga nakalistang share o lupa sa UK na ibinigay sa charity',
      not_allowed: 'Mga regalo sa sports club',
    },
    ie_dividends: {
      title: 'Dividend',
      allowed:
        'Mga Irish na dividend bago ang 25% na kinuha rito: ang 25% na iyon ay binibilang na bayad na',
      not_allowed:
        'Mga dividend mula sa ibang bansa: ibang kita ang mga iyon\nInteres sa deposito at mga Irish fund, binubuwisan nang hiwalay',
    },
    ie_personal: {
      title: 'Personal credit',
      allowed: 'Lahat, dalawang beses para sa mag-asawang magkasamang binubuwisan',
    },
    ie_work_credit: {
      title: 'Employee at Earned Income credit',
      allowed: 'Bawat isa sa inyo na may sahod o kita',
    },
    ie_widowed: {
      title: 'Widowed credit',
      allowed: 'Biyudo o biyuda na walang credit ng single parent',
    },
    ie_single_parent: {
      title: 'Single parent credit',
      allowed: 'Anak na kasama mo sa bahay, at mas malawak na standard band',
    },
    ie_home_carer: {
      title: 'Home carer credit',
      allowed: 'Asawang nag-aalaga sa bahay, kapag mas mabuti ito kaysa sa mas malawak na band',
    },
    ie_incapacitated: {
      title: 'Anak na incapacitated',
      allowed: 'Bawat anak na permanenteng hindi kayang buhayin ang sarili',
    },
    ie_relatives: {
      title: 'Mga dependent na kamag-anak',
      allowed: 'Mga kamag-anak na maliit ang kita na sinusuportahan mo',
    },
    ie_age: {
      title: 'Age credit',
      allowed: 'Ikaw o ang asawa mo, 65 pataas',
    },
    ie_blind: {
      title: 'Blind person’s credit',
      allowed: 'May certificate mula sa eye specialist',
    },
    ie_landlord: {
      title: 'Rental Income Relief',
      allowed: 'Ikalimang bahagi ng tubo mo sa upa, hanggang sa limit',
    },
    ie_health: {
      title: 'Gastos sa kalusugan',
      allowed:
        'Mga bill ng GP, consultant at ospital, mga iniresetang gamot\nMga crown, root canal at braces, may Form Med 2',
      not_allowed: 'Mga pasta, paglilinis, eye test at salamin\nAng ibinalik ng insurance',
    },
    ie_rent: {
      title: 'Upa',
      allowed: 'Ang bahay mo, o ang tinitirhan ng anak na estudyante habang may klase',
      not_allowed:
        'Mga deposito at bill\nMga tenancy na may HAP o RAS, o may kamag-anak na landlord',
    },
    ie_tuition: {
      title: 'Fee sa kolehiyo',
      allowed:
        'Tuition at ang student contribution\nAng bahaging lampas sa taunang halaga lang ang binibilang',
      not_allowed: 'Mga registration at exam fee\nAng binayaran ng grant o employer',
    },
    ie_mortgage: {
      title: 'Interes sa mortgage',
      allowed:
        'Gaano kalaki ang dagdag na interes na binayaran mo kumpara sa 2022, sa pangunahing bahay mo\nBalanseng €80,000 hanggang €500,000 sa katapusan ng 2022',
      not_allowed: 'Paupahang property\nAng buong interes: ang pagtaas lang ang binibilang',
    },
    ie_employer_insurance: {
      title: 'Health insurance mula sa trabaho',
      allowed: 'Ang premium na binayaran ng employer mo para sa iyo at sa pamilya mo',
      not_allowed: 'Policy na ikaw mismo ang nagbabayad: mas mura na ito',
    },
    ie_pension: {
      title: 'Mga bayad sa pension',
      allowed: 'Mga AVC, PRSA o RAC na ikaw mismo ang nagbayad',
      not_allowed:
        'Ang kinuha na ng payroll bago ang buwis\nMga kontribusyon ng employer mo\nMy Future Fund',
    },
    ie_flat_rate: {
      title: 'Flat rate na gastos',
      allowed: 'Ang takdang halaga para sa trabaho mo sa listahan ng Revenue, gaya ng nurse o guro',
      not_allowed: 'Mga trabahong wala sa listahan',
    },
    ie_remote: {
      title: 'Pagtatrabaho sa bahay',
      allowed: 'Kuryente, heating at broadband sa mga araw na nagtrabaho ka sa bahay',
      not_allowed: 'Mga laptop at muwebles\nAng ibinayad ng employer mo rito',
    },
    ie_work_costs: {
      title: 'Iba pang gastos sa trabaho',
      allowed: 'Statutory registration, mga gamit at uniporme na kailangan ng trabaho mo',
      not_allowed: 'Pagko-commute, mga kurso at union fee',
    },
    ie_nursing_home: {
      title: 'Nursing home',
      allowed: 'Mga fee na binabayaran mo para sa pangangalagang may 24-oras na nursing',
      not_allowed: 'Ang bahagi ng HSE sa Fair Deal',
    },
    ie_carer: {
      title: 'Pagkuha ng carer',
      allowed: 'Taong inuupahan mo para alagaan ang incapacitated na kamag-anak',
      not_allowed: 'Mga kasambahay\nMga gastos na binayaran ng HSE',
    },
    ie_income_protection: {
      title: 'Income protection',
      allowed: 'Mga aprubadong policy na pumapalit sa sahod mo kapag may sakit',
      not_allowed: 'Mga premium na kinuha na ng payroll bago ang buwis',
    },
    ie_maintenance: {
      title: 'Maintenance',
      allowed: 'Mga bayad sa dating partner sa ilalim ng utos ng korte o deed',
      not_allowed: 'Mga bayad para sa mga anak\nMga boluntaryong bayad',
    },
    us_interest: {
      title: 'Interes at ordinaryong dividend',
      allowed: 'Interes sa bangko at mga dividend na binubuwisan sa karaniwan mong rate',
      not_allowed: 'Interes ng municipal bond',
    },
    us_dividends: {
      title: 'Qualified dividend at long-term gain',
      allowed: 'Box 1b ng 1099-DIV mo\nMga tubo sa asset na hawak nang higit sa isang taon',
      not_allowed: 'Mga tubo sa asset na hawak nang isang taon o mas maikli',
    },
    us_standard: {
      title: 'Standard deduction',
      allowed: 'Lahat ng hindi nag-i-itemize nang mas malaki\nMas mataas sa 65, o kapag bulag',
    },
    us_senior: {
      title: 'Senior deduction',
      allowed: 'Ikaw o ang asawa mo, 65 pataas, paliit sa mas mataas na kita',
    },
    us_se_half: {
      title: 'Kalahati ng self-employment tax',
      allowed: 'Sinumang nagbabayad ng self-employment tax',
    },
    us_qbi: {
      title: 'Bawas sa kita ng negosyo',
      allowed:
        'Ikalimang bahagi ng tubo ng negosyo mo\nPaliit kapag lampas mga $200,000 ang kita ($400,000 para sa mag-asawa) na walang empleyado, at pinakamababa sa batas, kalusugan, consulting o finance',
    },
    us_children: {
      title: 'Child Tax Credit',
      allowed:
        'Mga anak na wala pang 17 na may Social Security number\nMas maliit na halaga para sa ibang dependent',
    },
    us_earned_income: {
      title: 'Earned Income Credit',
      allowed:
        'Mas mababang sahod o kita, kadalasan may mga anak\nKung walang anak, mula 25 hanggang 64\nIbinabayad kahit wala kang utang na buwis',
    },
    us_charity: {
      title: 'Mga donasyon',
      allowed:
        'Mga regalo sa charity sa pamamagitan ng card, tseke o payroll\nMay ilang binibilang kahit hindi nag-i-itemize',
      not_allowed: 'Mga regalo sa tao o political campaign\nMga ticket sa raffle',
    },
    us_goods: {
      title: 'Mga naibigay na gamit',
      allowed:
        'Mga damit, muwebles at iba pang gamit na ibinigay sa charity, sa halaga nila ngayon\nMga share na hawak nang mahigit isang taon, hanggang 30% ng kita mo',
      not_allowed: 'Ang oras mo\nMga gamit na hindi maayos ang kondisyon',
    },
    us_mortgage: {
      title: 'Interes sa mortgage',
      allowed:
        'Interes sa hanggang $750,000 na inutang para bumili, magtayo o mag-improve ng bahay mo',
      not_allowed: 'Mga bayad sa mismong loan\nMga equity loan na ginastos sa iba',
    },
    us_salt: {
      title: 'Mga buwis ng estado at lokal',
      allowed: 'Income o sales tax ng estado, at property tax',
      not_allowed: 'Mga federal at payroll tax\nMga fee para sa serbisyo',
    },
    us_medical: {
      title: 'Gastos sa medikal',
      allowed: 'Mga doktor, dentista, reseta at premium na ikaw mismo ang nagbayad',
      not_allowed: 'Cosmetic surgery\nMga premium na kinuha sa sahod mo bago ang buwis',
    },
    us_ira: {
      title: 'Traditional IRA',
      allowed: 'Mga bayad para sa taon, hanggang sa filing deadline',
      not_allowed: 'Mga bayad sa Roth IRA at 401(k)',
    },
    us_student_loan: {
      title: 'Interes sa student loan',
      allowed: 'Interes sa 1098-E mo',
      not_allowed: 'Mga bayad sa mismong loan\nMga loan mula sa pamilya',
    },
    us_hsa: {
      title: 'Health savings account',
      allowed: 'Ang inilagay mo mismo',
      not_allowed: 'Ang inilagay ng employer mo o ng payroll\nMga buwang nasa Medicare',
    },
    us_educator: {
      title: 'Gastos ng educator',
      allowed:
        'Mga gamit sa silid-aralan para sa mga guro at aide, early childhood hanggang grade 12',
      not_allowed: 'Homeschooling',
    },
    us_se_health: {
      title: 'Health insurance ng self-employed',
      allowed: 'Mga premium para sa iyo at sa pamilya mo',
      not_allowed: 'Mga buwang may bukas na plan sa trabaho para sa iyo',
    },
    us_se_pension: {
      title: 'SEP IRA',
      allowed: 'Ang mga bayad mo sa SEP IRA para sa negosyo mo',
      not_allowed: 'Roth plan\nMga bayad para sa mga empleyado mo, na gastos ng negosyo',
    },
    us_solo_401k: {
      title: 'Solo 401(k)',
      allowed:
        'Ang mga bayad mo bilang may-ari at bilang empleyado, walang tauhan maliban sa asawa mo',
      not_allowed: 'Roth plan\nAng bahagi ng taunang limit na nagamit mo sa 401(k) sa trabaho',
    },
    us_overtime: {
      title: 'Overtime',
      allowed: 'Ang dagdag na kalahati ng time-and-a-half na bayad, sa box 12 ng W-2 mo',
      not_allowed: 'Holiday pay\nOvertime na kontrata lang ang nagbibigay',
    },
    us_tips: {
      title: 'Mga tip',
      allowed: 'Mga cash at card tip sa mga trabahong nasa listahan ng IRS',
      not_allowed:
        'Mga awtomatikong service charge\nMga tip na lampas sa tubo ng sarili mong negosyo',
    },
    us_car_loan: {
      title: 'Interes sa car loan',
      allowed: 'Bago at US-assembled na kotse para sa sarili mong gamit, sa loan mula 2025',
      not_allowed: 'Mga gamit na kotse at lease',
    },
    us_child_care: {
      title: 'Child at dependent care',
      allowed: 'Day care, yaya o day camp para makapagtrabaho ka',
      not_allowed: 'Mga overnight camp at school fee\nAng binayaran ng care FSA',
    },
    us_college: {
      title: 'Kolehiyo: unang apat na taon',
      allowed: 'Tuition, mga fee at libro sa kurso ng estudyanteng hindi bababa sa half-time',
      not_allowed:
        'Kuwarto, pagkain at transportasyon\nPayout na lampas sa buwis mo, para sa karamihan ng estudyanteng wala pang 24',
    },
    us_learning: {
      title: 'Iba pang kurso',
      allowed: 'Tuition sa anumang mas huling taon, graduate school o job skill',
      not_allowed: 'Estudyanteng kini-claim mo ang college credit',
    },
    us_saver: {
      title: 'Saver’s credit',
      allowed: 'Ang inilagay mo sa IRA o 401(k), sa mas mababang kita',
      not_allowed: 'Mga full-time student at dependent',
    },
    au_standard: {
      title: 'Standard deduction',
      allowed: 'Lahat ng may sahod, bawas ang anumang gastos sa trabaho na kini-claim mo',
    },
    au_low_income: {
      title: 'Low income offset',
      allowed: 'Mas mababang kita, kinukuwenta ng ATO',
    },
    au_worker: {
      title: 'Working Australians offset',
      allowed: 'Sinumang nagbabayad ng buwis sa sahod o negosyo',
    },
    au_senior: {
      title: 'Seniors and pensioners offset',
      allowed: 'Edad ng Age Pension at mas mababang kita',
    },
    au_small_business: {
      title: 'Small business offset',
      allowed: 'Bahagi ng buwis sa tubo ng negosyo mo',
    },
    au_zone: {
      title: 'Zone offset',
      allowed:
        'Ang karaniwan mong tirahan sa malayong zone\nMay dagdag pa ang ATO para sa mga dependant',
    },
    au_home: {
      title: 'Pagtatrabaho sa bahay',
      allowed:
        'Sakop ng hourly rate ng ATO ang kuryente, internet, telepono at stationery\nLog ng mga oras mo at isang bill para sa bawat gastos',
      not_allowed:
        'Upa at interes sa mortgage\nTelepono o internet na kini-claim nang pangalawang beses',
    },
    au_car: {
      title: 'Kotse para sa trabaho',
      allowed:
        'Pagmamaneho papunta sa mga kliyente o sa pagitan ng dalawang trabaho, hanggang 5,000 km kada kotse\nMas marami kung may logbook, ayon sa tunay na gastos ng kotse',
      not_allowed: 'Bahay papunta sa trabaho\nKotseng ibinibigay ng employer mo',
    },
    au_travel: {
      title: 'Biyahe sa trabaho',
      allowed:
        'Mga flight, taxi at toll para sa trabaho\nHotel at pagkain sa mga overnight na biyahe',
      not_allowed: 'Pagko-commute\nAng ibinalik ng employer mo',
    },
    au_clothing: {
      title: 'Damit at labada sa trabaho',
      allowed: 'Uniporme na may logo, safety boots at protective clothing\nPaglalaba ng mga ito',
      not_allowed: 'Mga suit at simpleng itim na pantalon',
    },
    au_study: {
      title: 'Mga kurso para sa trabaho mo',
      allowed: 'Mga fee sa kurso at textbook para sa kasalukuyan mong trabaho',
      not_allowed: 'Mga halaga ng HECS-HELP at bayad sa loan\nPag-aaral para sa bagong karera',
    },
    au_tools: {
      title: 'Mga gamit, telepono at iba pang gastos',
      allowed:
        'Mga gamit at kagamitan, para sa bahaging ginagamit mo sa trabaho\nMas mamahaling item, kaunti bawat taon',
      not_allowed: 'Anumang binayaran ng employer mo\nChildcare at multa',
    },
    au_union: {
      title: 'Union at professional fee',
      allowed:
        'Mga union dues at professional membership\nIsinasama ang mga ito bukod sa standard deduction',
      not_allowed: 'Mga fee ng social club',
    },
    au_tax_agent: {
      title: 'Tax agent',
      allowed: 'Fee ng rehistradong agent\nTax software',
      not_allowed: 'Mga penalty at interes ng ATO',
    },
    au_super: {
      title: 'Personal super',
      allowed:
        'Mga bayad mula sa bank account mo papunta sa sarili mong fund\nKinumpirma ng fund ang notice of intent mo\nKapag lampas $250,000 ang kita at super nang magkasama, hiwalay na sinisingil ang dagdag na 15%',
      not_allowed:
        'Salary sacrifice at bahagi ng employer mo\nMula 67, maliban kung nagtrabaho ka ng 40 oras sa loob ng 30 araw; mula 75, hindi na puwede',
    },
    au_income_protection: {
      title: 'Income protection',
      allowed: 'Cover na pumapalit sa sahod mo kapag hindi ka makapagtrabaho',
      not_allowed: 'Life o trauma cover\nMga premium na binayaran sa loob ng super',
    },
    au_investment_costs: {
      title: 'Gastos sa investment',
      allowed: 'Interes sa loan na ginamit sa pagbili ng share\nMga account-keeping fee',
      not_allowed: 'Fee para sa unang investment plan',
    },
    au_donations: {
      title: 'Mga donasyon',
      allowed: 'Mga charity na may DGR status\nWorkplace giving',
      not_allowed: 'Mga ticket sa raffle at crowdfunding\nMga regalo sa pamilya',
    },
    au_political: {
      title: 'Mga political donation',
      allowed:
        'Mga regalo at membership fee sa mga rehistradong partido, hanggang $1,500\nMga regalo sa mga independent, hanggang $1,500',
      not_allowed: 'Mga regalo ng negosyo',
    },
    au_spouse_super: {
      title: 'Super para sa asawa mo',
      allowed: 'Ang sarili mong bayad pagkatapos ng buwis sa fund ng asawa',
      not_allowed: 'Paghahati ng mga kontribusyong nabayaran mo na',
    },
    au_benefits: {
      title: 'Mga benepisyo ng gobyerno',
      allowed: 'JobSeeker, Youth Allowance o Austudy, kasama rin sa iba mong kita',
      not_allowed: 'Age Pension at mga family payment',
    },
    au_private_health: {
      title: 'Private health insurance',
      allowed: 'Mga premium ng hospital o extras na binayaran mo nang hindi binawasan ng rebate',
      not_allowed: 'Mga premium na binabaan na ng insurer mo\nLifetime loading at mga medical bill',
    },
    au_franking: {
      title: 'Franking credit',
      allowed: 'Mga credit sa dividend statement mo, kasama rin sa iba mong kita',
      not_allowed:
        'Mga share na hawak nang wala pang 45 araw, kapag umabot na sa $5,000 kada taon ang mga credit mo',
    },
    ca_basic: {
      title: 'Basic personal amount',
      allowed: 'Lahat, paliit sa mataas na kita',
    },
    ca_employment: {
      title: 'Canada employment amount',
      allowed: 'Lahat ng may trabaho',
    },
    ca_contributions: {
      title: 'CPP at EI',
      allowed: 'Ang base na bahagi ng mga kontribusyon mo, sa T4 mo',
    },
    ca_cpp: {
      title: 'CPP enhancement',
      allowed: 'Ang idinagdag na bahagi ng mga kontribusyon mo sa CPP',
    },
    ca_spouse: {
      title: 'Spouse amount',
      allowed: 'Partner na maliit o walang kita',
    },
    ca_eligible: {
      title: 'Eligible dependant',
      allowed: 'Isang anak na kasama mo sa bahay, kapag wala kang partner',
    },
    ca_age: {
      title: 'Age amount',
      allowed: '65 pataas, paliit habang lumalaki ang kita',
    },
    ca_pension: {
      title: 'Pension amount',
      allowed: 'Private pension o mga bayad sa RRIF',
    },
    ca_disability: {
      title: 'Disability amount',
      allowed: 'Sinumang may aprubadong T2201, at ang bahaging ipinapasa ng anak',
    },
    ca_manitoba: {
      title: 'Family benefit ng Manitoba',
      allowed: 'Ikaw, ang partner mo at ang mga anak mo, mas kaunti habang lumalaki ang kita',
    },
    ca_saskatchewan: {
      title: 'Saskatchewan family amounts',
      allowed: 'Bawat anak na wala pang 18\nIkaw, mula 65',
    },
    ca_home_buyers: {
      title: 'Home buyers’ amount',
      allowed:
        'Ang una mong bahay, sa taon na binili mo ito\nIsang halaga para sa bahay, hati ng lahat ng bumili nito',
    },
    ca_workers_benefit: {
      title: 'Workers benefit',
      allowed: 'Mas mababang sahod o kita, mula 19\nIbinabayad kahit wala kang utang na buwis',
    },
    ca_rrsp: {
      title: 'RRSP',
      allowed:
        'Ang sarili mong RRSP o spousal RRSP\nBinibilang din ang mga bayad sa unang 60 araw ng susunod na taon',
      not_allowed: 'Mga deposito sa TFSA\nMga bayad sa Home Buyers’ Plan',
    },
    ca_fhsa: {
      title: 'First home savings account',
      allowed: 'Mga bayad sa sarili mong FHSA hanggang 31 Disyembre',
      not_allowed: 'Mga transfer mula sa RRSP',
    },
    ca_child_care: {
      title: 'Child care',
      allowed:
        'Daycare, yaya o day camp para makapagtrabaho ka\nKini-claim ng partner na mas mababa ang kita',
      not_allowed:
        'Mga bayad sa paaralan at sports lesson\nIsang kamag-anak na wala pang 18 bilang tagapag-alaga\nPag-aalaga sa batang 17',
    },
    ca_union: {
      title: 'Union at professional dues',
      allowed: 'Taunang dues, sa box 44 ng T4 mo o sa resibo',
      not_allowed: 'Mga joining fee at lisensya',
    },
    ca_home_office: {
      title: 'Home office',
      allowed:
        'Ang bahagi para sa trabaho ng upa, kuryente, heating at internet\nPinirmahan ng employer mo ang T2200',
      not_allowed: 'Interes sa mortgage\nMuwebles',
    },
    ca_moving: {
      title: 'Paglipat para sa trabaho',
      allowed:
        'Bagong bahay na hindi bababa sa 40 km na mas malapit sa bagong trabaho o full-time na pag-aaral',
      not_allowed: 'Ang ibinalik ng employer mo',
    },
    ca_investment_costs: {
      title: 'Gastos sa investment',
      allowed: 'Interes sa perang inutang para kumita\nMga fee sa taxable account',
      not_allowed:
        'Mga fee ng RRSP, FHSA o TFSA\nMga trading commission\nLoan para sa bagay na capital gains lang ang puwedeng kitain',
    },
    ca_medical: {
      title: 'Gastos sa medikal',
      allowed:
        'Dentista, reseta, salamin at private health premium\nAnumang 12 buwan na nagtatapos sa taon',
      not_allowed: 'Gym at bitamina\nAng ibinalik ng plan',
    },
    ca_training: {
      title: 'Canada training credit',
      allowed:
        'Kalahati ng mga fee mo sa kurso, hanggang sa limit sa notice of assessment mo\nIlagay rin ang mga fee sa Tuition',
      not_allowed: 'Sinumang wala pang 26 o lampas 65',
    },
    ca_tuition: {
      title: 'Tuition',
      allowed: 'Mga fee sa T2202 mo, o sa certificate mula sa ibang bansa',
      not_allowed: 'Mga libro at tirahan\nAng binayaran ng employer mo',
    },
    ca_student_loan: {
      title: 'Interes sa student loan',
      allowed: 'Interes sa student loan ng gobyerno',
      not_allowed: 'Mga loan sa bangko at credit line\nMga bayad sa mismong loan',
    },
    ca_accessibility: {
      title: 'Home accessibility',
      allowed: 'Mga ramp, grab bar at walk-in shower',
      not_allowed: 'Pagkukumpuni at appliance\nMga gastos na kini-claim mo na rin bilang medikal',
    },
    ca_dividends: {
      title: 'Dividend tax credit',
      allowed:
        'Ang federal credit sa T5 mo (box 12 at 26)\nMay ibinibigay rin ang province mo, hindi binibilang dito',
      not_allowed: 'Mga dividend mula sa ibang bansa',
    },
    ca_educator: {
      title: 'Gamit sa paaralan',
      allowed:
        'Mga gamit na binayaran ng guro o early childhood educator\nComputer o printer na hindi ibinigay ng paaralan',
      not_allowed: 'Muwebles\nAng ibinalik ng paaralan',
    },
    ca_support_worker: {
      title: 'Support worker credit',
      allowed: 'Sahod na na-certify ng employer mo bilang personal support work',
      not_allowed: 'Sahod sa ibang trabaho',
    },
    ca_donations: {
      title: 'Mga donasyon',
      allowed: 'Mga rehistradong charity, may opisyal na resibo',
      not_allowed: 'Mga regalo sa tao\nMga ticket sa raffle',
    },
    ca_political: {
      title: 'Mga political donation',
      allowed: 'Mga federal na partido at kandidato, may opisyal na resibo',
      not_allowed: 'Mga provincial na partido, na may sariling credit',
    },
    de_work_lump: {
      title: 'Lump sum ng empleyado',
      allowed: 'Lahat ng may sahod, bawas ang gastos sa trabaho na kini-claim mo',
    },
    de_special_lump: {
      title: 'Lump sum sa special expenses',
      allowed: 'Lahat ng walang regalo, childcare o katulad na gastos',
    },
    de_single_parent: {
      title: 'Single parent relief',
      allowed: 'Walang ibang adult sa bahay\nMas mataas para sa bawat karagdagang anak',
    },
    de_disability: {
      title: 'Disability lump sum',
      allowed: 'Ayon sa antas sa notice mo, sa halip na tunay na gastos sa pangangalaga',
    },
    de_carer: {
      title: 'Carer’s lump sum',
      allowed: 'Walang bayad na pag-aalaga sa bahay, ayon sa care grade',
    },
    de_students: {
      title: 'Mga anak na nagte-training',
      allowed: 'Adult na anak na nagte-training at nakatira sa malayo',
    },
    de_children: {
      title: 'Child allowance',
      allowed:
        'Binibilang kapag mas malaki ang natitipid nila kaysa sa child benefit, na siyang ibinabawas',
    },
    de_commute: {
      title: 'Commute',
      allowed:
        'Isang daan papunta sa trabaho, bawat buong kilometro at araw sa opisina\nGamit ang sarili mong kotse nang walang limit; sa tren, bus o bisikleta hanggang €4,500, o ang mga ticket kung mas mahal',
      not_allowed: 'Ang pabalik\nMga araw sa bahay',
    },
    de_home_office: {
      title: 'Pagtatrabaho sa bahay',
      allowed: 'Mga araw na halos sa bahay ka nagtrabaho, ayon sa listahan',
      not_allowed: 'Mga araw na pumunta ka rin sa opisina, maliban kung wala kang mesa roon',
    },
    de_work_costs: {
      title: 'Kagamitan at kurso sa trabaho',
      allowed: 'Laptop, mga kurso, job application at mga biyahe sa trabaho',
      not_allowed: 'Pang-araw-araw na damit\nAng ibinalik ng employer mo',
    },
    de_second_home: {
      title: 'Pangalawang bahay para sa trabaho',
      allowed: 'Upa at mga singil, hanggang €1,000 kada buwan\nIsang uwi kada linggo',
      not_allowed: 'Pangunahing bahay kasama ang mga magulang mo na walang hati sa gastos',
    },
    de_union: {
      title: 'Union dues',
      allowed: 'Dues sa trade union, bukod sa lump sum',
      not_allowed: 'Mga professional association: gastos sa trabaho ang mga iyon',
    },
    de_pension: {
      title: 'Kontribusyon sa state pension',
      allowed: 'Ang sarili mong bahagi, line 23 ng certificate mo',
      not_allowed: 'Bahagi ng employer mo',
    },
    de_basisrente: {
      title: 'Basisrente (Rürup)',
      allowed: 'Ang mga bayad mo sa certified na basic pension',
      not_allowed: 'Ordinaryong private pension plan',
    },
    de_health: {
      title: 'Health insurance',
      allowed: 'Statutory cover, line 25\nBasic private cover, bawas ang bahagi ng employer mo',
      not_allowed: 'Mga extra gaya ng private room',
    },
    de_care: {
      title: 'Care insurance',
      allowed: 'Ang sarili mong bahagi, line 26 ng certificate mo',
      not_allowed: 'Bahagi ng employer mo',
    },
    de_insurance: {
      title: 'Iba pang insurance',
      allowed:
        'Unemployment insurance (line 27)\nLiability, accident, disability at term life cover',
      not_allowed: 'Household contents, legal at car hull cover',
    },
    de_church_tax: {
      title: 'Nabayarang church tax',
      allowed: 'Ang binayaran mo sa taon, bawas ang mga refund',
      not_allowed: 'Church tax sa mga investment na binubuwisan sa flat rate',
    },
    de_childcare: {
      title: 'Childcare',
      allowed: 'Nursery, childminder o after-school care, binayaran sa pamamagitan ng transfer',
      not_allowed: 'Pagkain, mga lesson at sports\nCash',
    },
    de_school: {
      title: 'Mga school fee',
      allowed: 'Kinikilalang pribadong paaralan sa EU o EEA',
      not_allowed: 'Boarding at pagkain\nMga unibersidad',
    },
    de_first_training: {
      title: 'Unang degree o training',
      allowed: 'Mga fee, materyales at biyahe para sa una mong training',
      not_allowed: 'Mas huling training: gastos iyon sa trabaho',
    },
    de_medical: {
      title: 'Gastos sa medikal',
      allowed:
        'Dentista, iniresetang gamot, salamin sa mata at care home\nTakdang €900 para sa biyahe kung may degree na 80, o 70 na may marka G; €4,500 kung may aG, H, Bl o TBl',
      not_allowed: 'Ang binayaran ng insurance mo\nDiet food at gastos sa diborsyo',
    },
    de_support: {
      title: 'Suporta sa mga kamag-anak',
      allowed: 'Mga bank transfer sa mga magulang o adult na anak na nangangailangan',
      not_allowed:
        'Anak na pinagkukunan mo ng child benefit\nAng bahagi ng sarili nilang kita na lampas €624',
    },
    de_household: {
      title: 'Tulong sa bahay',
      allowed: 'Tagalinis, hardinero o carer, binayaran sa pamamagitan ng transfer',
      not_allowed: 'Mga materyales\nCash\nSa katulong na may mini-job, higit sa €2,550 kada taon',
    },
    de_craftsmen: {
      title: 'Mga craftsman',
      allowed: 'Labor at biyahe para sa gawain sa bahay mo',
      not_allowed: 'Mga materyales at bagong gusali\nGawaing may public subsidy',
    },
    de_energy: {
      title: 'Energy renovation',
      allowed:
        'Ang buong gastos sa insulation, bintana o heating: ilagay ito ulit sa bawat isa sa tatlong taon, anim na pitong bahagi nito sa ikatlo, hanggang €171,428\nSarili mong bahay, mahigit 10 taon na',
      not_allowed: 'Bahay na pinapaupahan mo\nGawaing may public subsidy',
    },
    de_energy_2027: {
      title: 'Energy renovation',
      allowed:
        'Ang buong gastos sa insulation, bintana o heating: ilagay ito ulit sa bawat isa sa tatlong taon\nSarili mong bahay, mahigit 10 taon na',
      not_allowed: 'Bahay na pinapaupahan mo\nGawaing may public subsidy',
    },
    de_donations: {
      title: 'Mga donasyon',
      allowed: 'Mga charity, simbahan at foundation',
      not_allowed: 'Mga fee ng sports club\nMga lottery ticket',
    },
    de_party: {
      title: 'Mga donasyon sa partido',
      allowed: 'Mga regalo at dues sa political party',
      not_allowed: 'Mga partidong inalisan ng karapatan sa pondo ng estado',
    },
    fr_ten: {
      title: '10% para sa gastos sa trabaho',
      allowed: 'Lahat ng may sahod, bawat isa sa sarili',
    },
    fr_pension_ten: {
      title: '10% sa mga pensiyon',
      allowed: 'Mga pensiyon at sustento na natanggap mo',
    },
    fr_elder: {
      title: 'Lampas 65 o may disability',
      allowed: 'Bawat isa sa inyo, sa katamtamang kita',
    },
    fr_family: {
      title: 'Family quotient',
      allowed:
        'Kalahating bahagi para sa bawat isa sa unang dalawang anak, tapos buo na\nMas mataas para sa disability, o pagpapalaki ng mga anak nang mag-isa',
    },
    fr_rebate: {
      title: 'Rebate sa mababang buwis',
      allowed: 'Lahat na mababa ang buwis (décote)',
    },
    fr_real_costs: {
      title: 'Aktwal na gastos sa trabaho',
      allowed:
        'Pagko-commute, ayon sa opisyal na scale\nPagkain sa labas ng bahay, damit sa trabaho at mga kurso',
      not_allowed: 'Mahigit 40 km bawat daan nang walang dahilan\nAng ibinalik ng employer mo',
    },
    fr_home_help: {
      title: 'Tulong sa bahay',
      allowed: 'Paglilinis, pagtuturo o pag-aalaga ng bata sa bahay mo',
      not_allowed:
        'Cash\nCredit na ibinawas na sa bill mo\nHigit €5,000 sa paghahardin, €3,000 sa IT help o €500 sa maliliit na pagkukumpuni',
    },
    fr_childcare: {
      title: 'Childcare sa labas ng bahay',
      allowed: 'Nursery, rehistradong childminder o after-school care',
      not_allowed: 'Pagkain\nMga batang 6 pataas sa 1 Enero',
    },
    fr_plan: {
      title: 'Retirement plan (PER)',
      allowed: 'Ang sarili mong boluntaryong bayad',
      not_allowed: 'Mga bayad mula edad 70\nMga bayad na pinili mong huwag ibawas',
    },
    fr_maintenance: {
      title: 'Sustento',
      allowed:
        'Anak na nakatira sa kabilang magulang\nMagulang na nangangailangan, o dating asawa ayon sa hatol',
      not_allowed: 'Shared custody\nGastos sa pagdalaw',
    },
    fr_adult_child: {
      title: 'Suporta sa mga adult na anak',
      allowed: 'Upa, pagkain at mga transfer sa anak na nangangailangan',
      not_allowed: 'Anak na nasa sarili niyang return',
    },
    fr_union: {
      title: 'Union dues',
      allowed:
        'Mga union ng empleyado at pensioner, hanggang 1% ng sariling sahod o pensiyon ng miyembro',
      not_allowed: 'Mga dues na binibilang mo na sa actual work costs',
    },
    fr_sme: {
      title: 'Shares sa maliliit na kumpanya',
      allowed: 'Mga bagong share ng unlisted na kumpanya, binili ng cash',
      not_allowed: 'Mga nakalistang share\nMga share na ibinenta ulit sa loob ng limang taon',
    },
    fr_gifts_aid: {
      title: 'Mga regalo sa aid charity',
      allowed:
        'Libreng pagkain, pangangalaga o tirahan para sa mga nangangailangan\nTulong para sa mga biktima ng domestic violence',
      not_allowed: 'Mga regalong may kapalit',
    },
    fr_gifts: {
      title: 'Iba pang donasyon',
      allowed: 'Pananaliksik, sining, sports, relihiyon at iba pang charity',
      not_allowed: 'Mga binili at ticket sa raffle',
    },
    fr_party: {
      title: 'Mga political party',
      allowed: 'Mga membership fee at regalo sa pamamagitan ng card o transfer',
      not_allowed: 'Cash',
    },
    fr_care_home: {
      title: 'Care home',
      allowed: 'Gastos sa tuluyan at pangangalaga ng taong nasa return mo',
      not_allowed: 'Medikal na pangangalaga\nBill ng magulang: sustento iyon',
    },
    nl_general: {
      title: 'General tax credit',
      allowed: 'Lahat, paliit habang lumalaki ang kita',
    },
    nl_labour: {
      title: 'Labour tax credit',
      allowed: 'Sinumang may sahod o tubo',
    },
    nl_parent: {
      title: 'Working parent credit',
      allowed: 'Batang wala pang 12 sa bahay\nAng partner na mas mababa ang kita lang',
    },
    nl_elderly: {
      title: 'Elderly tax credit',
      allowed: 'Edad ng state pension, paliit sa mas mataas na kita',
    },
    nl_elderly_single: {
      title: 'Single elderly credit',
      allowed: 'Sinumang may state pension ng single person',
    },
    nl_self_employed: {
      title: 'Self-employed deduction',
      allowed: '1,225 oras o higit sa negosyo mo\nMas mataas para sa starter',
    },
    nl_small_business: {
      title: 'Small business exemption',
      allowed: 'Bahagi ng bawat tubo ng negosyo',
    },
    nl_mortgage: {
      title: 'Interes sa mortgage',
      allowed:
        'Interes sa loan para sa bahay na tinitirhan mo, hanggang 30 taon\nMga loan mula 2013 kung binabayaran mo lang buwan-buwan\nNotary, valuation at payo para sa loan',
      not_allowed: 'Mga bayad sa mismong loan\nMga bill ng estate agent at renovation',
    },
    nl_commute: {
      title: 'Public transport papuntang trabaho',
      allowed:
        'Ang halaga sa travel table para sa distansya at mga araw mo, bawas ang binayaran ng employer mo',
      not_allowed: 'Kotse o bisikleta\nMas mababa sa 10 km bawat daan',
    },
    nl_annuity: {
      title: 'Private pension (lijfrente)',
      allowed: 'Mga bayad sa annuity account o policy, sa loob ng annuity room mo',
      not_allowed: 'Mga kontribusyon sa pensiyon sa pamamagitan ng employer mo\nOrdinaryong ipon',
    },
    nl_disability: {
      title: 'Disability insurance',
      allowed: 'Pribadong cover na nagbibigay ng regular na kita',
      not_allowed:
        'Cover na nagbibigay ng isang lump sum\nMga premium sa pamamagitan ng employer mo',
    },
    nl_medical: {
      title: 'Doktor at dentista',
      allowed: 'Treatment na hindi saklaw ng health insurance mo',
      not_allowed:
        'Mga premium ng health insurance at ang own risk (eigen risico)\nAng puwede sanang naibalik',
    },
    nl_medicine: {
      title: 'Gamot, gamit at transportasyon',
      allowed:
        'Gamot na may reseta, hearing aid at biyahe sa doktor\nAng takdang halaga para sa diet na may reseta\nTulong sa bahay dahil sa sakit, may invoice; kapag lampas sa mga €40,000 ang kita, ang bahagi lang na lampas sa 1 hanggang 3% ng kitang iyon',
      not_allowed: 'Salamin, wheelchair at mobility scooter\nMga premium ng health insurance',
    },
    nl_gifts: {
      title: 'Isang beses na donasyon',
      allowed:
        'Mga transfer sa charity na may ANBI status\nAng cultural ANBI ay binibilang nang 1.25 beses: ganoon ang ilagay, hanggang €1,250 na dagdag',
      not_allowed: 'Cash at lottery ticket',
    },
    nl_gifts_periodic: {
      title: 'Mga donasyon sa pamamagitan ng deed',
      allowed:
        'Parehong halaga bawat taon nang hindi bababa sa limang taon, sa nakasulat na kasunduan sa isang ANBI o club na may 25 miyembro o higit pa',
      not_allowed: 'Mga regalong bago ka pumirma',
    },
    nl_alimony: {
      title: 'Alimony sa partner',
      allowed: 'Mga bayad sa dating asawa',
      not_allowed: 'Child support\nBayad sa abogado',
    },
    nl_weekend_care: {
      title: 'Pag-aalaga ng may disability sa bahay',
      allowed:
        'Mga araw na umuuwi mula sa institusyon ang anak, kapatid o taong nasa legal mong pangangalaga, 21 pataas\nPagsundo at paghatid sa kanila gamit ang kotse, €0.25 kada km',
      not_allowed: 'Mga gastos na ibinalik',
    },
    es_savings: {
      title: 'Interes, dividend at tubo',
      allowed: 'Binubuwisan sa sarili nilang scale',
      not_allowed: 'Mga lugi na hindi mo pa naibabawas',
    },
    es_flat_costs: {
      title: 'Flat na gastos sa trabaho',
      allowed: 'Lahat ng may sahod\nMas mataas kapag may disability',
    },
    es_work_cut: {
      title: 'Bawas para sa mas mababang sahod',
      allowed: 'Mas mababang sahod, na walang gaanong ibang kita',
    },
    es_joint: {
      title: 'Joint return',
      allowed: 'Mag-asawa, o single parent na may mga anak',
    },
    es_minimum: {
      title: 'Personal at family minimum',
      allowed: 'Ikaw, mga anak at mga magulang mo sa bahay\nMas mataas mula 65, o may disability',
    },
    es_low_wage: {
      title: 'Low-wage credit',
      allowed: 'Sahod na malapit sa minimum wage',
    },
    es_maternity: {
      title: 'Maternity credit',
      allowed: 'Bawat anak na wala pang 3\nIbinabayad kahit wala kang utang na buwis',
    },
    es_large_family: {
      title: 'Large family credit',
      allowed:
        'Mga pamilyang may opisyal na titulo, habang nagtatrabaho ka o kumukuha ng benepisyo\nTig-kalahati kapag parehong magulang ang nagki-claim\nIbinabayad kahit wala kang utang na buwis',
    },
    es_social: {
      title: 'Social security',
      allowed: 'Ang sarili mong kontribusyon, sa certificate mo',
      not_allowed: 'Mga kontribusyon ng employer mo',
    },
    es_union: {
      title: 'Union dues',
      allowed: 'Pagiging miyembro ng trade union',
      not_allowed: 'Dues sa political party',
    },
    es_college: {
      title: 'Fee sa professional college',
      allowed: 'Mga fee na kailangan mong bayaran ng trabaho mo',
      not_allowed: 'Mga boluntaryong asosasyon at kurso',
    },
    es_legal: {
      title: 'Gastos sa legal laban sa employer',
      allowed: 'Abogado para sa pagkakatanggal o claim sa sahod',
      not_allowed: 'Diborsyo at iba pang pribadong kaso',
    },
    es_pension: {
      title: 'Pension plan',
      allowed: 'Ang sarili mong bayad sa pension plan o PPA',
      not_allowed: 'Ordinaryong life o savings insurance',
    },
    es_company_plan: {
      title: 'Company pension plan',
      allowed:
        'Ang match mo sa company plan, at ang bahagi ng employer mo kapag kasama ito sa sahod mo',
      not_allowed: 'Higit sa match',
    },
    es_maintenance: {
      title: 'Maintenance sa dating asawa',
      allowed: 'Mga bayad na itinakda ng korte',
      not_allowed: 'Child support\nMga boluntaryong bayad',
    },
    es_rent: {
      title: 'Upa',
      allowed: 'Ang bahay na tinitirhan mo, sa ilalim ng kontrata\nMga transfer bilang patunay',
      not_allowed:
        'Pangalawang bahay o holiday home\nKapag may bahay ang pamilya mo sa loob ng 50 km',
    },
    es_insulation: {
      title: 'Insulation works',
      allowed:
        'Mga gawaing nagbabawas sa pangangailangan sa heating at cooling\nMga energy certificate bago at pagkatapos',
      not_allowed: 'Cash\nMga boiler na gumagamit ng fossil fuel',
    },
    es_energy: {
      title: 'Energy renovation',
      allowed: 'Mga gawaing nagbabawas ng 30% sa paggamit ng enerhiya, o umaabot sa class A o B',
      not_allowed: 'Cash\nMga gawaing kini-claim na rin bilang insulation',
    },
    es_building: {
      title: 'Building renovation',
      allowed: 'Ang bahagi mo sa energy works sa buong gusali',
      not_allowed: 'Cash\nMga gawain sa sarili mong apartment lang',
    },
    es_solar: {
      title: 'Solar panel',
      allowed: 'Mga panel sa sarili mong bahay, at mga bateryang kasama nito',
      not_allowed: 'Installation na kini-claim na rin bilang energy works',
    },
    es_solar_building: {
      title: 'Pinagsasaluhang solar panel',
      allowed: 'Ang bahagi mo sa mga panel na ipinakabit ng gusali ninyo para sa mga tirahan nito',
      not_allowed: 'Installation na kini-claim na rin bilang energy works',
    },
    es_electric_car: {
      title: 'Electric car',
      allowed:
        'Bagong electric o plug-in na kotse para sa sarili mong gamit, binili o nabayaran na ang ikaapat na bahagi bago matapos ang 2026',
      not_allowed: 'Mga gamit na kotse at company car',
    },
    es_charger: {
      title: 'Charging point',
      allowed: 'Charger sa bahay, may invoice ng installer',
      not_allowed: 'Charger para sa negosyo',
    },
    es_startup: {
      title: 'Shares sa start-up',
      allowed: 'Mga bagong share ng batang unlisted na kumpanya',
      not_allowed: 'Mga nakalistang share\nStake ng pamilya na higit sa 40%',
    },
    es_old_mortgage: {
      title: 'Bahay na binili bago ang 2013',
      allowed: 'Mga bayad, interes at kaugnay na insurance',
      not_allowed: 'Bahay na binili mula 2013\nKung hindi mo pa ito nai-claim bago ang 2013',
    },
    es_donations: {
      title: 'Mga donasyon',
      allowed: 'Mga charity, foundation at unibersidad',
      not_allowed: 'Mga regalo o crowdfunding para sa isang tao',
    },
    es_party: {
      title: 'Membership sa partido',
      allowed: 'Mga membership fee ng political party',
      not_allowed: 'Union dues',
    },
    es_regional: {
      title: 'Mga regional credit',
      allowed:
        'Credit ng rehiyon mo na kwalipikado ka, gaya ng upa para sa mga kabataan, nursery, school books o panganganak',
      not_allowed: 'Mga credit ng ibang rehiyon',
    },
    es_nursery: {
      title: 'Nursery',
      allowed: 'Enrolment, attendance at pagkain sa awtorisadong center',
      not_allowed: 'Ang binayaran ng voucher o grant\nMga buwang bahagi lang ang pasok',
    },
    it_work: {
      title: 'Credit para sa trabaho o pensiyon',
      allowed: 'Lahat ng may sahod, pensiyon o negosyo, paliit habang lumalaki ang kita',
    },
    it_wedge: {
      title: 'Extra credit para sa mga empleyado',
      allowed: 'Mga empleyadong katamtaman ang kita',
    },
    it_spouse: {
      title: 'Asawa',
      allowed: 'Asawang lalaki o babae o civil partner na maliit ang kita',
    },
    it_children: {
      title: 'Mga anak na 21 hanggang 29',
      allowed:
        'Mga anak na maliit ang kita\nPara sa mas bata, ang INPS ang nagbabayad ng family allowance',
    },
    it_parents: {
      title: 'Mga magulang sa bahay',
      allowed: 'Mga magulang at lolo’t lola na maliit ang kita at kasama mo sa bahay',
    },
    it_tenant: {
      title: 'Tenant’s credit',
      allowed:
        'Rehistradong lease sa pangunahing bahay mo\nIbinabayad kahit wala kang utang na buwis',
    },
    it_medical: {
      title: 'Gastos sa medikal',
      allowed:
        'Mga pagpapatingin, test, dentista at gamot na may tax code mo sa resibo\nPati pamilyang sinusuportahan mo',
      not_allowed: 'Board sa care home\nAng ibinalik ng health fund ng trabaho mo',
    },
    it_mortgage: {
      title: 'Interes sa mortgage',
      allowed:
        'Interes at notary fee ng loan para sa pangunahing bahay mo, bahagi mo kung magkasama kayong umutang\nBahay na nilipatan mo sa loob ng isang taon pagkabili',
      not_allowed: 'Pangalawang bahay\nNotary fee sa pagbili',
    },
    it_renovation: {
      title: 'Renovation, pangunahing bahay',
      allowed:
        'Ang buong gastos sa gawa: ilagay ulit sa bawat isa sa sampung taon\nBinayaran sa pamamagitan ng espesyal na transfer (bonifico parlante)',
      not_allowed: 'Ordinaryong maintenance ng sarili mong apartment\nCash at card',
    },
    it_renovation_other: {
      title: 'Renovation, ibang bahay',
      allowed: 'Ang buong gastos sa gawa: ilagay ulit sa bawat isa sa sampung taon',
      not_allowed: 'Ordinaryong maintenance ng sarili mong apartment\nCash at card',
    },
    it_furniture: {
      title: 'Muwebles at appliance',
      allowed:
        'Binili para sa bahay na nire-renovate mo: ilagay ulit ang buong gastos sa bawat isa sa sampung taon',
      not_allowed: 'Kung walang renovation\nCash\nMalalaking appliance na binili simula 2027',
    },
    it_furniture_old: {
      title: 'Muwebles na binili bago mag-2024',
      allowed:
        'Para sa bahay na ni-renovate mo: ilagay ulit ang buong gastos sa bawat isa sa sampung taon\nHanggang €8,000 noong 2023, €10,000 noong 2022, €16,000 noong 2021 at €10,000 bago iyon',
      not_allowed: 'Kung walang renovation\nCash',
    },
    it_school: {
      title: 'Paaralan',
      allowed: 'Mga fee, canteen, biyahe at school bus, nursery hanggang upper secondary',
      not_allowed: 'Crèche\nMga libro at stationery',
    },
    it_creche: {
      title: 'Crèche',
      allowed: 'Mga fee para sa mga batang wala pang 3',
      not_allowed: 'Taon na ang INPS ang nagbabayad ng crèche bonus',
    },
    it_sport: {
      title: 'Sports ng mga bata',
      allowed: 'Club, gym o pool para sa mga batang 5 hanggang 18',
      not_allowed: 'Damit at kagamitan\nSports para sa mga adult',
    },
    it_university: {
      title: 'Unibersidad',
      allowed:
        'Mga fee ng state university\nPribado, hanggang sa taunang halaga para sa kurso nito',
      not_allowed: 'Upa at mga libro',
    },
    it_student_rent: {
      title: 'Upa ng estudyante',
      allowed:
        'Lease para sa estudyante sa unibersidad na mahigit 100 km ang layo, sa ibang probinsiya',
      not_allowed: 'Ang deposito, building charges at agency fee',
    },
    it_transport: {
      title: 'Mga transport pass',
      allowed: 'Buwanan at taunang pass, pati sa pamilya',
      not_allowed: 'Mga single ticket',
    },
    it_insurance: {
      title: 'Life at accident insurance',
      allowed: 'Cover para sa kamatayan o permanenteng disability',
      not_allowed: 'Car insurance\nMga savings policy',
    },
    it_vet: {
      title: 'Beterinaryo',
      allowed: 'Pagpapatingin, operasyon at gamot para sa mga alaga mo',
      not_allowed: 'Pagkain ng alaga',
    },
    it_carer: {
      title: 'Carer',
      allowed: 'Sahod ng taong nag-aalaga sa taong hindi kayang mag-isa, may medical certificate',
      not_allowed: 'Childcare at paglilinis',
    },
    it_donations: {
      title: 'Mga donasyon',
      allowed: 'Mga rehistradong charity (ETS), sa pamamagitan ng card o transfer',
      not_allowed: 'Cash\nParehong regalo na ibinawas sa kita',
    },
    it_volunteers: {
      title: 'Mga volunteer body',
      allowed: 'Mga rehistradong volunteer organisation, sa pamamagitan ng card o transfer',
      not_allowed: 'Cash',
    },
    it_aid: {
      title: 'Tulong sa kalamidad at humanitarian',
      allowed: 'Mga kinikilalang grupo at apela ng gobyerno',
      not_allowed: 'Cash',
    },
    it_party: {
      title: 'Mga political party',
      allowed: 'Mga rehistradong partido, sa pamamagitan ng card o transfer',
      not_allowed: 'Cash\nMembership sa union',
    },
    it_pension_fund: {
      title: 'Pension fund',
      allowed: 'Ang sarili mong bayad at ng employer mo sa pension fund',
      not_allowed: 'Ang kinuha na ng employer mo sa sahod mo',
    },
    it_contributions: {
      title: 'Mga social contribution',
      allowed:
        'INPS para sa self-employed, boluntaryong bayad at mga taon sa degree na binili ulit',
      not_allowed: 'INPS na kinuha na sa sahod mo',
    },
    it_domestic: {
      title: 'Mga domestic staff',
      allowed: 'Bahagi ng INPS ng employer para sa tagalinis, yaya o carer',
      not_allowed: 'Ang sahod nila',
    },
    it_church: {
      title: 'Mga simbahan',
      allowed: 'Mga regalo sa clergy fund ng mga kinikilalang simbahan',
      not_allowed: 'Mga koleksyon sa cash',
    },
    pt_specific: {
      title: 'Specific deduction',
      allowed:
        'Lahat ng may sahod o pensiyon, o ang mga kontribusyon mo kapag mas mataas ang mga ito',
    },
    pt_subsistence: {
      title: 'Subsistence minimum',
      allowed: 'Kitang malapit sa minimum wage',
    },
    pt_jovem: {
      title: 'IRS Jovem',
      allowed: 'Bahagi ng kita mo sa trabaho, ayon sa taon mo',
    },
    pt_children: {
      title: 'Mga anak',
      allowed: 'Bawat anak hanggang 25, mas mataas para sa maliliit',
    },
    pt_parents: {
      title: 'Mga magulang sa bahay',
      allowed:
        'Mga magulang at lolo’t lola na minimum pension ang tinatanggap at kasama mo sa bahay',
    },
    pt_disability: {
      title: 'Disability',
      allowed: 'Ikaw o ang pamilya mo, mula 60%',
    },
    pt_general: {
      title: 'Pang-araw-araw na gastos',
      allowed: 'Supermarket, kuryente, tubig, telepono, gasolina at damit, may NIF mo sa invoice',
      not_allowed: 'Mga invoice na walang NIF mo\nMga binili para sa negosyo',
    },
    pt_health: {
      title: 'Kalusugan',
      allowed: 'Mga doktor, dentista, botika at health insurance',
      not_allowed: 'Ang ibinalik ng insurer\nMga item na may 23% VAT na walang reseta',
    },
    pt_education: {
      title: 'Edukasyon',
      allowed: 'Mga fee sa nursery, paaralan at unibersidad, schoolbook at pagkain sa paaralan',
      not_allowed: 'Stationery at mga computer',
    },
    pt_student_rent: {
      title: 'Upa ng estudyante',
      allowed: 'Estudyanteng hanggang 25, mahigit 50 km mula sa bahay, may student lease',
      not_allowed: 'Upa na kini-claim mo na rin para sa sarili mong bahay',
    },
    pt_rent: {
      title: 'Upa',
      allowed: 'Rehistradong lease para sa bahay na tinitirhan mo',
      not_allowed:
        'Pangalawang bahay\nAng bahaging binabayaran ng subsidy\nPati interes sa mortgage: ang mas malaki lang sa dalawa ang binibilang',
    },
    pt_loan: {
      title: 'Interes sa mortgage',
      allowed: 'Loan para sa bahay mo na pinirmahan hanggang katapusan ng 2011',
      not_allowed: 'Mga bayad sa mismong loan\nMga loan na pinirmahan mula noon',
    },
    pt_invoice_vat: {
      title: 'VAT sa mga invoice',
      allowed:
        'Ang halagang ipinapakita ng e-Fatura para sa mga restaurant, garahe, salon, gym, beterinaryo at transport pass',
      not_allowed: 'Ang presyo mismo\nMga invoice na walang NIF mo',
    },
    pt_ppr: {
      title: 'Ipon sa pagreretiro (PPR)',
      allowed: 'Ang sarili mong bayad sa PPR',
      not_allowed: 'Mga bayad pagkatapos mong magretiro',
    },
    pt_care_home: {
      title: 'Care home',
      allowed: 'Care home, day centre o home help para sa iyo o sa pamilyang maliit ang kita',
      not_allowed: 'Mga medical bill: gastos sa kalusugan ang mga iyon',
    },
    pt_alimony: {
      title: 'Child at spousal support',
      allowed: 'Mga bayad na itinakda ng korte o aprubadong kasunduan',
      not_allowed: 'Anak na kini-claim mo na rin',
    },
    pt_domestic: {
      title: 'Kasambahay',
      allowed: 'Sahod na dineklara mo sa Social Security',
      not_allowed: 'Sahod na hindi dineklara',
    },
    pt_donations: {
      title: 'Mga donasyon',
      allowed: 'Perang ibinigay sa mga social at cultural body',
      not_allowed: 'Mga gamit\nMga grupong hindi binanggit sa batas',
    },
    pt_disability_education: {
      title: 'Edukasyon na may disability',
      allowed: 'Paaralan at rehabilitation para sa iyo o sa anak, mula 60%',
      not_allowed: 'Ang binayaran ng grant',
    },
    pt_union: {
      title: 'Union dues',
      allowed: 'Pagiging miyembro ng trade union',
      not_allowed: 'Mga fee ng professional order',
    },
    pt_order: {
      title: 'Professional order',
      allowed: 'Mga fee na kailangan ng propesyon mo, kapag lumampas sa takdang bawas',
      not_allowed: 'Mga boluntaryong asosasyon',
    },
    pt_self_social: {
      title: 'Social security ng negosyo mo',
      allowed:
        'Ang sarili mong kontribusyon, para sa bahaging lampas sa ikasampung bahagi ng mga natanggap mo',
      not_allowed: 'Mga kontribusyong kinuha sa sahod mo',
    },
    id_free: {
      title: 'Halagang walang buwis (PTKP)',
      allowed: 'Ikaw, asawa, at hanggang tatlong dependant',
    },
    id_job: {
      title: 'Gastos sa trabaho',
      allowed: 'Lahat ng may permanenteng trabaho (biaya jabatan)',
    },
    id_pension: {
      title: 'JHT at JP',
      allowed:
        'Ang sarili mong bahagi sa dalawang kontribusyon ng BPJS Ketenagakerjaan, sa BPA1 mo',
      not_allowed: 'BPJS Kesehatan\nBahagi ng employer mo',
    },
    id_own_pension: {
      title: 'Pensiyong binabayaran mo mismo',
      allowed: 'Mga bayad na nakatali sa sahod mo sa licensed na pension fund (DPLK)',
      not_allowed: 'Life insurance\nAng nasa BPA1 mo na',
    },
    id_zakat: {
      title: 'Zakat',
      allowed:
        'Zakat sa kita o yaman sa pamamagitan ng BAZNAS o nakalistang LAZ, may resibo\nHindi hihigit sa hinihingi ng relihiyon mo',
      not_allowed: 'Infak at sedekah\nZakat na diretsong ibinigay sa tao, o nasa BPA1 mo na',
    },
    id_religious: {
      title: 'Sapilitang pagbibigay sa relihiyon',
      allowed: 'Mga grupong Christian, Catholic, Buddhist, Hindu o Khonghucu sa listahan ng DJP',
      not_allowed: 'Mga boluntaryong regalo\nMga grupong wala sa listahan',
    },
    ph_pera: {
      title: 'PERA',
      allowed: 'Mga deposito sa PERA certificate (Form 2337) na ginagamit mo ngayong taon',
      not_allowed: 'Pag-IBIG MP2\nOrdinaryong fund at insurance',
    },
    ph_bonus: {
      title: '13th month pay at mga bonus',
      allowed: '13th month pay, mga bonus at iba pang benepisyo, hanggang sa tax-free limit',
      not_allowed: 'Ang regular mong sahod',
    },
    ph_contributions: {
      title: 'SSS, PhilHealth at Pag-IBIG',
      allowed: 'Ang sarili mong sapilitang kontribusyon, o GSIS sa gobyerno',
      not_allowed: 'MP2 at iba pang boluntaryong ipon\nBahagi ng employer mo',
    },
    ph_union: {
      title: 'Union dues',
      allowed: 'Dues na kinuha sa sahod mo',
      not_allowed: 'Mga fee ng professional body',
    },
    ph_small_benefits: {
      title: 'Maliliit na benepisyo',
      allowed:
        'Bigas, uniporme, medikal at katulad na benepisyo sa loob ng limit ng BIR (de minimis)',
      not_allowed: 'Ang lampas sa mga limit na iyon',
    },
    ph_donations: {
      title: 'Mga donasyon',
      allowed: 'Mga accredited na charity, simbahan at paaralan, mula sa negosyo',
      not_allowed: 'Mga regalo sa tao\nMga grupong walang accreditation',
    },
    ph_standard: {
      title: 'Standard deduction',
      allowed: 'Takdang bahagi ng benta mo, walang resibo',
    },
    ph_flat_free: {
      title: 'Benta na walang buwis',
      allowed: 'Lahat ng nasa 8% na rate na walang sahod',
    },
    pl_costs: {
      title: 'Gastos ng empleyado',
      allowed: 'Lahat ng may trabaho\nMas mataas kapag nakatira ka sa ibang bayan',
    },
    pl_free_pay: {
      title: 'Sahod na libre sa buwis',
      allowed:
        'Sahod mula sa trabaho o mandate contract, hanggang sa taunang limit\nPati negosyo, maliban kung wala pang 26',
    },
    pl_child_relief: {
      title: 'Child relief',
      allowed:
        'Bawat anak, mas mataas mula sa pangatlo\nIbinabayad ang hindi nagamit na bahagi, hanggang sa mga kontribusyon mo',
    },
    pl_social: {
      title: 'Mga social contribution',
      allowed: 'Ang sarili mong bahagi, sa PIT-11 mo',
      not_allowed: 'Bahagi ng employer mo\nAng 9% na health contribution',
    },
    pl_own_social: {
      title: 'Social security ng negosyo mo',
      allowed: 'Mga kontribusyon sa ZUS para sa sarili mo',
      not_allowed: 'Mga kontribusyon para sa mga tauhan mo: gastos ang mga iyon',
    },
    pl_own_health: {
      title: 'Mga health contribution',
      allowed: 'Ang health na bahagi ng sarili mong bayad sa ZUS',
      not_allowed: 'Pribadong health cover',
    },
    pl_author: {
      title: 'Gastos ng may-akda',
      allowed:
        'Ang fifty percent na gastos sa PIT-11 mo, para sa malikhaing gawa\nIsang limit kasama ng sahod na libre sa buwis',
      not_allowed: 'Gawaing walang paglilipat ng karapatan ng may-akda',
    },
    pl_tickets: {
      title: 'Mga season ticket',
      allowed:
        'Mga may-pangalang bus, tren o city pass para sa trabaho, kapag mas mahal kaysa sa lump sum',
      not_allowed: 'Gasolina at mga single ticket',
    },
    pl_union: {
      title: 'Union dues',
      allowed: 'Dues sa trade union, binayaran nang direkta o mula sa sahod mo',
      not_allowed: 'Mga dues sa ibang grupo',
    },
    pl_ikze: {
      title: 'IKZE',
      allowed: 'Ang sarili mong bayad sa IKZE pension account',
      not_allowed: 'IKE at PPK',
    },
    pl_internet: {
      title: 'Internet',
      allowed:
        'Internet sa bahay o mobile sa bill\nSa dalawang magkasunod na taon, isang beses sa buong buhay',
      not_allowed: 'Ang router at installation',
    },
    pl_thermo: {
      title: 'Energy works sa bahay',
      allowed:
        'Insulation, bintana, heat pump o solar panel sa bahay na pag-aari mo\n53,000 zł bawat tao sa kabuuan, hindi taon-taon',
      not_allowed: 'Mga gas boiler at aircon\nAng binayaran ng subsidy',
    },
    pl_rehab: {
      title: 'Gastos sa disability',
      allowed:
        'Therapy, pananatili sa rehabilitation at mga medical device\nPaggamit ng kotse, guide, assistance dog at mga produktong pang-incontinence: hanggang 2,280 zł bawat isa',
      not_allowed: 'Mga gamit sa bahay\nMga gastos na ibinalik',
    },
    pl_medicines: {
      title: 'Gamot na may disability',
      allowed:
        'Gamot na inirekomenda ng espesyalista: ilagay ang gastos sa bawat buwan na higit sa 100 zł',
      not_allowed: 'Gamot na walang payo ng espesyalista',
    },
    pl_mortgage: {
      title: 'Interes sa lumang home loan',
      allowed: 'Loan na kinuha mula 2002 hanggang 2006',
      not_allowed:
        'Mga loan mula 2007\nMga bayad sa mismong loan\nAng bahagi ng loan na lampas sa limit para sa taon na natapos ang bahay mo',
    },
    pl_donations: {
      title: 'Mga donasyon',
      allowed:
        'Mga transfer sa charity at parokya\nDugong naibigay: 130 zł kada litro, 260 zł simula 2027',
      not_allowed: 'Cash at mga regalo sa tao',
    },
    pl_church_care: {
      title: 'Charity work ng simbahan',
      allowed: 'Mga regalo para sa care work ng isang simbahan, may ulat kung paano ginamit',
      not_allowed: 'Mga regalo para sa pagsamba',
    },
    se_capital: {
      title: 'Interes, dividend at tubo',
      allowed: 'Interes sa bangko, dividend at tubo sa pagbebenta',
      not_allowed: 'ISK account: ang taunang standard income lang nito ang binibilang',
    },
    se_basic: {
      title: 'Basic allowance',
      allowed: 'Lahat ng may kita\nMas mataas para sa mga matatanda',
    },
    se_job: {
      title: 'Job tax credit',
      allowed: 'Sahod o tubo mula sa trabaho',
    },
    se_pension_fee: {
      title: 'Pension fee credit',
      allowed: 'Buong pension fee na binabayaran mo',
    },
    se_earned: {
      title: 'Earned income credit',
      allowed: 'Kitang lampas sa maliit na taunang halaga',
    },
    se_region: {
      title: 'Regional reduction',
      allowed: 'Mga munisipyo sa hilaga at inland',
    },
    se_travel: {
      title: 'Biyahe papunta sa trabaho',
      allowed:
        'Mga season ticket, o sarili mong kotse kapag nakakatipid ito ng dalawang oras bawat araw',
      not_allowed: 'Mga araw sa bahay\nParking',
    },
    se_work_costs: {
      title: 'Iba pang gastos sa trabaho',
      allowed: 'Mga gamit, protective clothing at lisensyang kailangan ng trabaho mo',
      not_allowed: 'Ordinaryong damit, mesa o telepono\nAng ibinibigay ng employer mo',
    },
    se_away: {
      title: 'Trabaho sa malayo sa bahay',
      allowed:
        'Upa sa lugar ng trabahong mahigit 50 km ang layo, at pagkain sa unang buwan\nIsang biyahe pauwi kada linggo',
      not_allowed: 'Mga pagdalaw ng pamilya mo',
    },
    se_business_trips: {
      title: 'Mga business trip',
      allowed: 'Sarili mong kotse, at mga araw na magdamag ang layo',
      not_allowed: 'Mga biyaheng binayaran ng employer mo',
    },
    se_pension: {
      title: 'Ipon sa pensiyon',
      allowed: 'Ang sarili mong pension policy o IPS account',
      not_allowed:
        'Ipon sa isang ISK\nHigit sa isang bahagi ng tubo ng negosyo mo, kapag may trabahong nagbabayad sa pensiyon para sa iyo',
    },
    se_support: {
      title: 'Suporta sa dating asawa',
      allowed: 'Regular na maintenance na napagkasunduan o itinakda ng korte',
      not_allowed: 'Child support',
    },
    se_interest: {
      title: 'Interes sa mga loan',
      allowed: 'Mortgage, secured na car loan o loan sa mga nakalistang share',
      not_allowed: 'Mga loan na walang security\nMga student loan',
    },
    se_unemployment: {
      title: 'Unemployment fund',
      allowed: 'Ang fee sa a-kassa mo',
      not_allowed: 'Union dues at income insurance',
    },
    se_gifts: {
      title: 'Mga donasyon',
      allowed:
        'Pera sa charity na aprubado ng Skatteverket, hindi bababa sa 200 kr bawat beses at 2,000 kr sa taon',
      not_allowed: 'Mga gamit\nMga grupong hindi aprubado',
    },
    se_rut: {
      title: 'Household services (RUT)',
      allowed: 'Labor para sa paglilinis, paghahardin, paglilipat at childcare',
      not_allowed: 'Mga materyales at biyahe\nCash',
    },
    se_rot: {
      title: 'Pagkukumpuni sa bahay (ROT)',
      allowed: 'Labor para sa pagkukumpuni at extension ng bahay na pag-aari mo',
      not_allowed: 'Mga materyales\nBahay na inuupahan mo',
    },
    se_solar: {
      title: 'Solar panel',
      allowed: 'Labor at materyales para sa mga panel sa bahay na pag-aari mo',
      not_allowed: 'Bagong fuse box',
    },
    se_charger: {
      title: 'Baterya at charging point',
      allowed: 'Labor at materyales para sa baterya na may solar panel, o car charger',
      not_allowed: 'Baterya na walang solar panel',
    },
    no_savings: {
      title: 'Natanggap na interes',
      allowed: 'Interes sa mga deposito sa bangko, pre-filled sa return mo',
      not_allowed: 'Interes na binayaran mo',
    },
    no_dividends: {
      title: 'Dividend at tubo sa share',
      allowed:
        'Mga dividend at tubo, bawas ang lugi at ang shielding deduction (skjermingsfradrag)',
      not_allowed: 'Mga pondo sa share savings account na hindi mo pa nakukuha',
    },
    no_allowance: {
      title: 'Personal allowance',
      allowed: 'Lahat ng nakatira sa Norway',
    },
    no_flat: {
      title: 'Minimum deduction',
      allowed: 'Bahagi ng sahod o pensiyon, sa halip na tunay na gastos sa trabaho',
    },
    no_north: {
      title: 'Northern deduction',
      allowed: 'Finnmark at Nord-Troms, may mas mababang rate din',
    },
    no_young: {
      title: 'Job deduction para sa kabataan',
      allowed:
        'Mga kabataang pinili sa palabunutan para sa trial, mas kaunti sa mas mataas na sahod',
    },
    no_pension: {
      title: 'Pension credit',
      allowed: 'State old-age pension, paliit habang lumalaki ito',
    },
    no_interest: {
      title: 'Interes sa mga loan',
      allowed: 'Mortgage, student, car at consumer loan, at ang bahagi mo sa loan ng housing co-op',
      not_allowed: 'Mga bayad sa mismong loan\nMga fee sa debt collection',
    },
    no_childcare: {
      title: 'Childcare',
      allowed: 'Kindergarten, after-school care o childminder',
      not_allowed: 'Pagkain\nSports at holiday camp',
    },
    no_ips: {
      title: 'Ipon sa pensiyon (IPS)',
      allowed: 'Ang sarili mong bayad sa IPS account hanggang 31 Disyembre',
      not_allowed: 'Ordinaryong fund at share account',
    },
    no_donations: {
      title: 'Mga donasyon',
      allowed:
        'Pera sa aprubadong organisasyon, hindi bababa sa 500 kr sa isa sa mga ito sa loob ng taon',
      not_allowed: 'Mga gamit\nMga regalong hindi iniulat ng organisasyon',
    },
    no_work_costs: {
      title: 'Aktwal na gastos sa trabaho',
      allowed:
        'Mga gamit, damit sa trabaho, home office o paglipat para sa trabaho, kapag mas mataas kaysa sa minimum deduction',
      not_allowed: 'Pag-aaral para sa bagong degree\nPagko-commute, na may sariling row',
    },
    no_union: {
      title: 'Union dues',
      allowed: 'Dues sa union na may collective agreement',
      not_allowed: 'Pangalawang limit para sa pangalawang union',
    },
    no_travel: {
      title: 'Biyahe sa trabaho at pag-uwi',
      allowed:
        'Ang pinakamaikling ruta sa anumang transportasyon\nMga toll at ferry na lampas 3,300 kr kada taon, kapag nakakatipid ang kotse ng dalawang oras bawat araw',
      not_allowed: 'Parking\nMas mababa sa 2.5 km bawat daan',
    },
    no_lodging: {
      title: 'Pamumuhay sa malayo para sa trabaho',
      allowed:
        'Upa at kuryente kung saan ka natutulog para sa trabaho\nPagkain, sa mga lugar lang na hindi ka makapagluto',
      not_allowed: 'Ang sinasaklaw ng employer mo\nHigit 24 na buwan sa iisang lugar',
    },
    no_work_pension: {
      title: 'Pensiyon sa pamamagitan ng trabaho mo',
      allowed: 'Ang sarili mong bahagi, kinuha sa sahod mo',
      not_allowed: 'Ang binabayaran ng employer mo',
    },
    no_bsu: {
      title: 'Ipon para sa bahay (BSU)',
      allowed:
        'Mga deposito hanggang 31 Disyembre, hanggang sa taon na mag-33 ka, at hindi lalampas sa 300,000 kr sa kabuuan',
      not_allowed: 'Taon na may bahay ka\nInteres na kinita ng account',
    },
    dk_savings: {
      title: 'Natanggap na interes',
      allowed: 'Interes mula sa mga bangko at mga loan na ibinigay mo',
      not_allowed: 'Mga dividend, na may sariling row',
    },
    dk_dividends: {
      title: 'Dividend at tubo sa share',
      allowed: 'Mga dividend at tubo sa share',
      not_allowed: 'Aktiesparekonto, na may sariling buwis',
    },
    dk_personal: {
      title: 'Personal allowance',
      allowed:
        'Lahat; ang hindi mo nagamit ay napupunta sa asawa mo\nAng hindi nagamit ng asawa mo ay hindi binibilang dito',
    },
    dk_employment: {
      title: 'Employment deduction',
      allowed: 'Lahat ng may trabaho, kinukuwenta mula sa sahod at pensiyon',
    },
    dk_job: {
      title: 'Job deduction',
      allowed: 'Lahat ng may trabaho na lampas sa taunang halaga',
    },
    dk_single_parent: {
      title: 'Single parent deduction',
      allowed: 'Mga single parent na may trabaho',
    },
    dk_senior: {
      title: 'Senior deduction',
      allowed: 'Mga taong may trabaho sa huling mga taon bago ang edad ng pensiyon',
    },
    dk_pension_extra: {
      title: 'Extra pension deduction',
      allowed: 'Bahagi ng ibinabayad mo at ng trabaho mo sa mga pensiyon',
    },
    dk_commute_extra: {
      title: 'Extra commuting deduction',
      allowed: 'Mas mababang kita, bukod pa sa commuting deduction',
    },
    dk_interest_relief: {
      title: 'Interest relief',
      allowed: 'Net interes na binabayaran mo, hanggang sa taunang limit',
    },
    dk_green: {
      title: 'Green cheque',
      allowed: 'Mga anak, hanggang dalawa, at mga pensiyonado, sa mas mababang kita',
    },
    dk_pension: {
      title: 'Private pension (ratepension)',
      allowed: 'Ang sarili mong bayad sa ratepension',
      not_allowed:
        'Aldersopsparing\nAng naibayad na ng sahod mo: ang ratepension doon ay gumagamit ng parehong limit',
    },
    dk_interest: {
      title: 'Interes sa mga loan',
      allowed: 'Mortgage, bangko, card at student loan',
      not_allowed: 'Mga bayad sa mismong loan\nInteres sa utang sa buwis',
    },
    dk_commuting: {
      title: 'Commuting',
      allowed:
        'Bawat araw sa trabaho, lampas 24 km pabalik-balik, sa anumang sasakyan\nLampas 120 km bawat araw, ilagay ang kalahati ng kilometro\nSa liblib na munisipyo, binibilang ang lahat ng kilometro, sa 3.51 kr (2.70 simula 2027)',
      not_allowed: 'Mga araw sa bahay o may sakit\nCompany car',
    },
    dk_union: {
      title: 'Union dues',
      allowed: 'Normal na dues na iniulat ng union mo',
      not_allowed: 'Ang bahagi para sa a-kasse',
    },
    dk_akasse: {
      title: 'Unemployment insurance',
      allowed: 'A-kasse, efterløn at fleksydelse',
      not_allowed: 'Union dues',
    },
    dk_services: {
      title: 'Tulong sa bahay',
      allowed: 'Labor para sa paglilinis, childcare sa bahay o paghahardin, binayaran nang digital',
      not_allowed: 'Mga materyales\nCash',
    },
    dk_renovation: {
      title: 'Green renovation',
      allowed: 'Labor para sa insulation, bintana o heat pump, ng kumpanyang rehistrado sa VAT',
      not_allowed: 'Mga materyales at bagong gusali\nGawaing may public subsidy',
    },
    dk_exercise: {
      title: 'Ehersisyo at music lesson',
      allowed: 'Komersyal na gym, yoga o music lesson, kung 30 pataas ka',
      not_allowed: 'Mga sports club\nMga evening class na may subsidy',
    },
    dk_work_costs: {
      title: 'Iba pang gastos sa trabaho',
      allowed: 'Mga kursong nagpapanatili ng kasanayan mo at mga propesyonal na libro',
      not_allowed: 'Ordinaryong damit at pagkain\nFurther education',
    },
    dk_travel: {
      title: 'Biyahe at double household sa trabaho',
      allowed: 'Pagkain at tuluyan sa pansamantalang lugar ng trabaho, para sa 24 oras o higit pa',
      not_allowed: 'Mga day trip\nAng sinasaklaw ng employer mo',
    },
    dk_child_support: {
      title: 'Child support',
      allowed:
        'Mga bayad sa ilalim ng nakasulat na kasunduan, para sa bahaging lampas sa buwanang halaga',
      not_allowed: 'Anak na nakarehistro sa iyo',
    },
    dk_spouse_support: {
      title: 'Suporta sa dating asawa',
      allowed: 'Mga bayad pagkatapos ng paghihiwalay o diborsyo',
      not_allowed: 'Mga bayad habang magkasama kayong nakatira',
    },
    dk_charity: {
      title: 'Mga donasyon',
      allowed: 'Mga aprubadong charity at faith group na may CPR number mo',
      not_allowed: 'Mga membership fee\nMga binili',
    },
    tr_contributions: {
      title: 'Social security',
      allowed: 'Lahat ng may sahod, ayon sa taunang ceiling',
    },
    tr_minimum_wage: {
      title: 'Minimum wage exemption',
      allowed: 'Ang buwis sa minimum wage, para sa lahat ng may sahod',
    },
    tr_disability: {
      title: 'Disability allowance',
      allowed:
        'Ayon sa antas, para sa iyo o sa sinusuportahan mo\nPara rin sa freelance na propesyon, pero hindi sa trader na may buong libro',
    },
    tr_rent_free: {
      title: 'Tax-free na upa',
      allowed:
        'Upa mula sa mga bahay na ipinapaupa mo, isang halaga bawat taon para sa lahat: hanggang doon, hindi mo na ito idedeklara\nHindi para sa tindahan o opisina',
    },
    tr_rent_costs: {
      title: 'Flat na gastos sa upa',
      allowed: 'Takdang bahagi ng upa, walang resibo',
    },
    tr_insurance: {
      title: 'Health at personal insurance',
      allowed: 'Health, accident, death o disability cover para sa iyo, asawa at mga anak',
      not_allowed: 'Private pension (BES)\nCover para sa susunod na taon',
    },
    tr_life: {
      title: 'Life insurance na may ipon',
      allowed: 'Mga premium para sa iyo, asawa at mga anak',
      not_allowed: 'Private pension (BES)',
    },
    tr_union: {
      title: 'Union dues',
      allowed: 'Dues sa payslip mo o resibo ng union',
      not_allowed: 'Mga fee ng ibang asosasyon',
    },
    tr_education: {
      title: 'Edukasyon',
      allowed:
        'Pribadong paaralan, nursery, kurso, libro at school bus, may invoice\nPara sa iyo, sa asawa mo at mga anak na wala pang 18 (25 kung nag-aaral)',
      not_allowed: 'Mga fee sa state at foundation university\nMga paaralan sa ibang bansa',
    },
    tr_health: {
      title: 'Kalusugan',
      allowed:
        'Mga eksaminasyon, test, operasyon, gamot, salamin at lens, may invoice\nPara sa iyo, sa asawa mo at mga anak na wala pang 18 (25 kung nag-aaral)',
      not_allowed: 'Treatment sa ibang bansa',
    },
    tr_donations: {
      title: 'Mga donasyon',
      allowed:
        'Mga pampublikong grupo, asosasyon para sa public benefit at foundation na may tax exemption',
      not_allowed: 'Ibang asosasyon\nMga regalo sa tao',
    },
    tr_donations_full: {
      title: 'Donasyon na walang limit',
      allowed:
        'Cash sa Kızılay, Yeşilay o Darülaceze\nMga pampublikong paaralan, ospital at kampanya ng AFAD',
      not_allowed: 'Mga pribadong paaralan at klinika\nMga pribadong kampanya',
    },
    tr_bagkur: {
      title: 'Bağ-Kur',
      allowed: 'Mga premium na binayaran mo sa taon para sa sarili mo',
      not_allowed: 'Mga premium na may utang pa',
    },
    tr_export: {
      title: 'Serbisyo sa kliyente sa ibang bansa',
      allowed:
        'Tubo mula sa software, design, engineering o data work para sa kliyente sa ibang bansa, na naipasok sa Türkiye sa tamang oras',
      not_allowed: 'Mga serbisyong ginagamit sa Türkiye',
    },
    ua_rent: {
      title: 'Natanggap na upa',
      allowed: 'Upa sa bahay o ibang gusali, binubuwisan sa 5%',
      not_allowed:
        'Lupa, binubuwisan sa 18%: ilagay sa ibang kita\nUpa mula sa kumpanya o sole trader, na kumukuha na ng buwis',
    },
    ua_rent_before: {
      title: 'Upa bago ang 23 Oktubre 2026',
      allowed: 'Upa sa property na natanggap habang umiiral ang lumang rate',
      not_allowed: 'Upa na natanggap mula noon',
    },
    ua_benefit: {
      title: 'Social tax benefit (ПСП)',
      allowed: 'Ang hindi binuwisan ng employer mo bawat buwan, sa income certificate mo',
      not_allowed: 'Dalawang employer nang sabay',
    },
    ua_education: {
      title: 'Edukasyon',
      allowed:
        'Mga fee ng Ukrainian na kindergarten, paaralan, paaralan ng musika o sports, vocational school o unibersidad\nPara sa iyo, asawa, magulang, anak o batang nasa pangangalaga mo',
      not_allowed: 'Mga paaralan sa ibang bansa\nMga dormitoryo',
    },
    ua_mortgage: {
      title: 'Interes sa mortgage',
      allowed:
        'Interes sa loan para sa pangunahing bahay mo; lampas 100 m², ang bahagi lang para sa 100 m²',
      not_allowed: 'Mga bayad sa mismong loan\nPangalawang bahay\nPagkatapos ng ikasampung taon',
    },
    ua_life: {
      title: 'Life insurance at pensiyon',
      allowed:
        'Ang sarili mong life policy na limang taon o higit pa, pension fund o pension deposit',
      not_allowed:
        'Medical, car o travel insurance\nMga buwang walang cover: ang limit ay ayon sa buwan',
    },
    ua_life_family: {
      title: 'Life insurance at pensiyon ng pamilya',
      allowed: 'Mga policy at bayad sa pensiyon para sa asawa, magulang o mga anak',
      not_allowed:
        'Medical, car o travel insurance\nMga buwang walang cover: ang limit ay ayon sa buwan',
    },
    ua_rent_home: {
      title: 'Upa',
      allowed: 'Bahay na inuupahan mo, sa ilalim ng wastong kontrata',
      not_allowed: 'Kapag binabayaran ka ng estado para sa tirahan',
    },
    ua_housing: {
      title: 'Abot-kayang pabahay',
      allowed: 'Mga gastos sa bahay sa ilalim ng state affordable housing programme',
      not_allowed: 'єОселя, kung saan interes lang ang binibilang\nOrdinaryong pagbili ng bahay',
    },
    ua_fertility: {
      title: 'Fertility treatment',
      allowed: 'Assisted reproduction, na may mga resibong nasa pangalan mo',
      not_allowed: 'Gamot at iba pang treatment',
    },
    ua_adoption: {
      title: 'Pag-ampon',
      allowed: 'Mga serbisyo ng estado at duty para sa pag-ampon',
      not_allowed: 'Iba pang gastos',
    },
    ua_vehicle: {
      title: 'Pag-convert ng sasakyan',
      allowed: 'Sarili mong kotse na na-convert sa gas o biofuel',
      not_allowed: 'Electric conversion\nPagbili o pagkukumpuni ng kotse',
    },
    ua_donations: {
      title: 'Mga donasyon',
      allowed: 'Pera o gamit sa grupong nasa Register of non-profit organisations',
      not_allowed: 'Mga personal card ng volunteer\nMga account ng UNITED24 at National Bank',
    },
    br_flat: {
      title: 'Flat discount',
      allowed: 'Lahat, kapalit ng lahat ng iba pang claim',
    },
    br_dependants: {
      title: 'Mga dependant',
      allowed: 'Bawat taong sinusuportahan mo, sa full model',
    },
    br_senior: {
      title: 'Pensiyon mula 65',
      allowed: 'Bahagi ng bawat pensiyon mula sa buwan na mag-65 ka',
    },
    br_reduction: {
      title: 'Bawas para sa mas mababang kita',
      allowed: 'Mas mababang kita, at sa ilalim ng taunang limit, ang buong buwis',
    },
    br_inss: {
      title: 'INSS',
      allowed: 'Social security na kinuha sa sahod mo, o binayaran mo mismo',
      not_allowed: 'INSS sa 13th salary\nINSS ng kasambahay',
    },
    br_health: {
      title: 'Kalusugan',
      allowed:
        'Doktor, dentista, psychologist, ospital, laboratory test at health plan, para sa iyo at sa mga dependent mo',
      not_allowed: 'Gamot at bakuna na wala sa bill ng ospital\nAng ibinalik ng plan',
    },
    br_education: {
      title: 'Edukasyon',
      allowed:
        'Bayad sa paaralan, unibersidad, technical at postgraduate, para sa iyo at sa mga dependent mo',
      not_allowed: 'Mga klase sa wika, musika at sports\nMga libro, uniporme at exam course',
    },
    br_pension: {
      title: 'Private pension (PGBL)',
      allowed:
        'Mga bayad sa PGBL o sa sarili mong bahagi sa plan sa trabaho\nKung nagbabayad ka rin sa INSS o scheme ng mga public servant, o kumukuha ng pensiyon nito',
      not_allowed: 'VGBL\nBahagi ng employer mo',
    },
    br_alimony: {
      title: 'Alimony',
      allowed: 'Perang itinakda ng korte, o ng public deed',
      not_allowed: 'Mga boluntaryong bayad\nAnak na kini-claim mo na rin bilang dependant',
    },
    br_funds: {
      title: 'Pondo ng bata, matatanda at kultura',
      allowed:
        'Mga opisyal na pondo para sa mga bata at matatanda\nMga aprubadong proyekto sa kultura at recycling',
      not_allowed:
        'Mga regalong diretso sa charity\nMga political party\nMga proyektong Rouanet sa ilalim ng article 26, na bahagi lang ang binibilang',
    },
    br_sport: {
      title: 'Mga proyekto sa sports',
      allowed: 'Mga proyektong aprubado ng Ministry of Sport',
      not_allowed: 'Membership sa club',
    },
    mx_exempt: {
      title: 'Sahod na exempt',
      allowed:
        'Ang exempt na bahagi ng Christmas bonus, holiday premium, profit share at overtime mo',
      not_allowed: 'Ang ordinaryong sahod mo',
    },
    mx_blind: {
      title: 'Flat 35% bawas sa upa',
      allowed: 'Lahat ng hindi nagki-claim ng aktwal na gastos',
    },
    mx_dividends: {
      title: 'Dividend',
      allowed:
        'Mga dividend ng mga kumpanyang Mexican\nIsa pang 10% ang pinal na ini-withhold: huwag isama',
      not_allowed: 'Ang tubo sa mga nakalistang share, binubuwisan nang hiwalay',
    },
    mx_predial: {
      title: 'Property tax',
      allowed: 'Ang predial ng property na pinapaupahan mo',
      not_allowed: 'Iba pang gastos: sakop na ng flat 35%',
    },
    mx_medical: {
      title: 'Gastos sa medikal',
      allowed:
        'Mga doktor, dentista, psychologist, nutritionist, ospital at test, may CFDI\nPara sa iyo, o sa asawa, magulang, anak o apo mo',
      not_allowed: 'Gamot mula sa botika\nAng binayaran ng insurer',
    },
    mx_glasses: {
      title: 'Salamin',
      allowed: 'Salamin na may grado, na nakasulat ang mga lens sa CFDI',
      not_allowed: 'Sunglasses',
    },
    mx_insurance: {
      title: 'Health insurance',
      allowed: 'Mga premium para sa medical cover mo, o ng asawa, magulang, anak o apo mo',
      not_allowed: 'Life at car insurance',
    },
    mx_mortgage: {
      title: 'Interes sa mortgage',
      allowed: 'Ang tunay na interes sa taunang statement ng nagpautang',
      not_allowed:
        'Mga bayad at nominal na interes\nBahay na pinapaupahan mo\nAng bahagi ng loan na lampas 750,000 UDIS, mga $6.5 milyon',
    },
    mx_bus: {
      title: 'School bus',
      allowed: 'Bus na pinababayaran ng paaralan ng anak o apo mo sa bawat mag-aaral',
      not_allowed: 'Optional na transportasyon at gasolina',
    },
    mx_funeral: {
      title: 'Libing',
      allowed: 'Ang libing ng asawa, magulang, lolo o lola, anak o apo mo',
      not_allowed: 'Mga planong binayaran nang maaga',
    },
    mx_donations: {
      title: 'Mga donasyon',
      allowed:
        'Mga grupong nasa listahan ng SAT (donatarias autorizadas)\nAng limit ay batay sa kita noong nakaraang taon; ang kita ngayong taon ang ipinapalit dito',
      not_allowed: 'Mga regalo sa tao',
    },
    mx_tuition: {
      title: 'Pribadong paaralan',
      allowed:
        'Buwanang fee mula preescolar hanggang bachillerato, sa paaralang may RVOE\nAnak na lumipat ng antas sa taon: ang mas mataas na limit',
      not_allowed: 'Enrolment, libro at uniporme\nUnibersidad',
    },
    mx_retirement: {
      title: 'Ipon sa pagreretiro',
      allowed: 'Pangmatagalang boluntaryong ipon sa Afore mo, o personal retirement plan',
      not_allowed: 'Mga bayad ng employer mo\nIpon na puwede mong kunin bago mag-65',
    },
    mx_savings: {
      title: 'Mga espesyal na savings account',
      allowed: 'Mga account, insurance o fund sa ilalim ng article 185',
      not_allowed: 'Ordinaryong ipon',
    },
    mx_disability: {
      title: 'Gastos sa disability',
      allowed: 'Treatment, nursing at mga gamit, may certificate na 50% o higit pa',
      not_allowed: 'Mga invoice na hindi nakasulat ang disability',
    },
    in_standard: {
      title: 'Standard deduction',
      allowed: 'Lahat ng may sahod o pensiyon',
    },
    in_repairs: {
      title: 'Tatlumpung porsiyento ng upa',
      allowed: 'Lahat ng nagpapaupa ng bahay, para sa pagkukumpuni at insurance',
    },
    in_disability: {
      title: 'Disability',
      allowed: 'Ikaw, may certificate',
    },
    in_dependant_care: {
      title: 'Alaga sa kaanak na may disability',
      allowed:
        'Treatment, nursing, training at rehabilitation na binayaran mo\nAprubadong insurance scheme para sa kanila',
      not_allowed: 'Kamag-anak na walang certificate, o nagki-claim para sa sarili',
    },
    in_first_home_loan: {
      title: 'Dagdag na interes sa unang bahay',
      allowed:
        'Interes na lampas sa limit ng interes sa home loan, para sa loan na inaprubahan mula Abril 2019 hanggang Marso 2022\nUnang bahay mo, may stamp value na hanggang ₹45 lakh',
      not_allowed: 'Mga loan na inaprubahan nang mas huli',
    },
    in_vehicle_loan: {
      title: 'Loan sa electric vehicle',
      allowed: 'Interes sa loan na inaprubahan mula Abril 2019 hanggang Marso 2023',
      not_allowed: 'Mga bayad sa mismong loan\nMga loan na inaprubahan nang mas huli',
    },
    in_rebate: {
      title: 'Rebate',
      allowed:
        'Mas mababang kita: walang buwis sa ilalim ng taunang limit, na mas mataas sa bagong regime',
    },
    in_savings: {
      title: 'Ipon at insurance (80C)',
      allowed:
        'EPF, PPF, ELSS, NSC, Sukanya at 5-year tax-saver deposit\nLife insurance, tuition ng dalawang anak, principal ng home loan',
      not_allowed: 'Bahagi ng EPF ng employer mo\nLife insurance para sa mga magulang mo',
    },
    in_rent: {
      title: 'Upa',
      allowed:
        'Bahay na inuupahan at tinitirhan mo, may mga resibo ng upa\nUpa na binayaran sa magulang na may-ari ng bahay',
      not_allowed:
        'Bahay na pag-aari mo, o pag-aari ng asawa o anak mo kung saan ka nakatira\nWalang PAN ng landlord para sa upa na higit ₹1 lakh',
    },
    in_health: {
      title: 'Health insurance',
      allowed:
        'Premium para sa iyo, sa asawa at mga anak mo, hindi cash\nMga check-up, hanggang ₹5,000\nMga medical bill ng sinumang 60 pataas na walang insurance',
      not_allowed: 'Cover na binabayaran ng employer mo\nMga biyenan, kapatid',
    },
    in_health_parents: {
      title: 'Health insurance para sa mga magulang',
      allowed:
        'Premium para sa mga magulang mo, hindi cash\nMga medical bill ng magulang na 60 pataas na walang insurance',
      not_allowed: 'Mga biyenan',
    },
    in_home_loan: {
      title: 'Interes sa home loan',
      allowed: 'Interes sa bahay na tinitirhan mo, kapag tapos na ito',
      not_allowed:
        'Mga bayad sa mismong loan: ipon ang mga iyon (80C)\nHigit ₹30,000 para sa pagkukumpuni, o para sa bahay na natapos nang mahigit limang taon pagkatapos ng loan',
    },
    in_municipal_tax: {
      title: 'Municipal tax',
      allowed: 'Property tax na binayaran mo sa taon para sa bahay na pinapaupahan mo',
      not_allowed: 'Society charges at pagkukumpuni: sakop na ng tatlumpung porsiyento',
    },
    in_let_interest: {
      title: 'Interes ng loan sa pinaupahang bahay',
      allowed: 'Interes sa loan para sa bahay na pinapaupahan mo',
      not_allowed: 'Mga bayad sa mismong loan',
    },
    in_nps: {
      title: 'Extra NPS',
      allowed: 'Ang sarili mong deposito sa NPS, bukod sa 80C',
      not_allowed: 'Mga rupee na nabilang na sa 80C\nBahagi ng employer mo',
    },
    in_nps_employer: {
      title: 'NPS ng employer',
      allowed: 'Ang ibinabayad ng employer mo sa NPS mo, sa parehong regime',
      not_allowed: 'Ang sarili mong deposito',
    },
    in_education_loan: {
      title: 'Interes sa education loan',
      allowed:
        'Interes sa bank loan para sa pag-aaral pagkatapos ng class 12\nHanggang walong taon',
      not_allowed: 'Mga bayad sa mismong loan\nMga loan mula sa pamilya',
    },
    in_deposit_interest: {
      title: 'Interes sa mga deposito',
      allowed:
        'Interes ng savings account, kasama na sa iba mong kita\nMula 60, lahat ng interes sa deposito',
      not_allowed: 'Mga fixed deposit bago mag-60\nMga bond',
    },
    in_illness: {
      title: 'Malubhang sakit',
      allowed:
        'Cancer, kidney failure at iba pang nakalistang sakit, may reseta ng espesyalista\nIkaw o dependant, kasama ang magulang',
      not_allowed: 'Ordinaryong sakit\nAng binayaran ng insurance',
    },
    in_donations: {
      title: 'Mga donasyon',
      allowed: 'Mga aprubadong charity, sa pamamagitan ng bangko, may Form 114',
      not_allowed: 'Cash na higit ₹2,000\nMga gamit at pagkain',
    },
    in_donations_full: {
      title: 'Donasyon sa mga pambansang pondo',
      allowed: 'PM CARES, ang relief fund ng PM at ng mga Chief Minister',
      not_allowed: 'Cash na higit ₹2,000',
    },
    in_professional_tax: {
      title: 'Professional tax',
      allowed: 'Buwis ng estado na kinuha sa sahod mo',
      not_allowed: 'Income tax at EPF',
    },
    in_child_allowance: {
      title: 'Allowance para sa mga anak',
      allowed:
        'Mga allowance na binabayaran ng employer mo para sa dalawang anak: hanggang ₹3,000 kada buwan bawat isa para sa paaralan, ₹9,000 para sa hostel',
      not_allowed: 'Mga school fee na walang allowance',
    },
    cn_basic: {
      title: 'Basic deduction',
      allowed: 'Lahat, para sa buong taon',
    },
    cn_children: {
      title: 'Mga anak',
      allowed: 'Bawat anak mula pagsilang hanggang katapusan ng full-time na pag-aaral, kada buwan',
    },
    cn_elders: {
      title: 'Mga magulang na 60 pataas',
      allowed: 'Isang halaga para sa dalawang magulang, hati sa mga kapatid',
    },
    cn_rent: {
      title: 'Upa',
      allowed: 'Flat na halaga ayon sa lungsod, anuman ang upa',
    },
    cn_loan: {
      title: 'Loan sa unang bahay',
      allowed: 'Flat na halaga kada buwan, anuman ang interes',
    },
    cn_study: {
      title: 'Karagdagang pag-aaral',
      allowed:
        'Degree course sa China, kada buwan\nCertificate sa opisyal na listahan, isang beses',
    },
    cn_bonus: {
      title: 'Year-end bonus',
      allowed:
        'Ang bonus na binabayaran minsan sa isang taon (全年一次性奖金), binubuwisan nang hiwalay kapag mas mura ito',
      not_allowed: 'Mga buwanan at quarterly na bonus: sahod ang mga iyon',
    },
    cn_contributions: {
      title: 'Social insurance at housing fund',
      allowed:
        'Ang sarili mong bahagi sa pensiyon, medikal, unemployment at housing fund\nIba-iba ang rate ayon sa lungsod: kunin ang halaga sa payslip mo',
      not_allowed: 'Bahagi ng employer mo',
    },
    cn_pension: {
      title: 'Personal pension',
      allowed: 'Inilagay sa 个人养老金 account mo ngayong taon',
      not_allowed: 'Iba pang pension product',
    },
    cn_illness: {
      title: 'Malubhang sakit',
      allowed:
        'Mga gastos sa loob ng listahan ng public insurance na ikaw mismo ang nagbayad\nPara sa iyo, asawa o mga anak na wala pang 18, isang tao bawat pagkakataon',
      not_allowed: 'Mga item sa labas ng listahan\nMga bill ng mga magulang mo',
    },
    cn_health_insurance: {
      title: 'Health insurance na may tax benefit',
      allowed: 'Policy na may tax code (税优识别码)',
      not_allowed: 'Anumang ibang health insurance',
    },
    cn_annuity: {
      title: 'Pensiyon sa trabaho',
      allowed:
        'Ang sarili mong bahagi sa company o occupational annuity, sa sahod na hanggang tatlong average na sahod ng lungsod mo',
      not_allowed: 'Bahagi ng employer mo',
    },
    cn_donations: {
      title: 'Mga donasyon',
      allowed: 'Sa pamamagitan ng kwalipikadong charity o tanggapan ng gobyerno, may resibo',
      not_allowed: 'Mga regalong diretso sa tao',
    },
    nz_earner: {
      title: 'Independent earner credit',
      allowed: 'Katamtamang kita, walang family credit o benefit',
    },
    nz_donations: {
      title: 'Mga donasyon',
      allowed:
        'Mga paaralan, kindergarten, simbahan at aprubadong charity, $5 o higit pa bawat isa\nIbinabayad kahit wala kang utang na buwis',
      not_allowed:
        'Mga school at course fee, ticket sa raffle at gamit\nMga regalo sa pamamagitan ng sahod mo',
    },
    nz_family_boost: {
      title: 'FamilyBoost',
      allowed: 'Mga fee ng licensed early childhood centre, kini-claim kada quarter',
      not_allowed: 'Mga fee na binabayaran ng Childcare Subsidy\nMga donasyon sa center',
    },
    nz_income_protection: {
      title: 'Income protection',
      allowed: 'Cover na binubuwisan ang payout',
      not_allowed: 'Life insurance',
    },
    nz_tax_agent: {
      title: 'Tax agent',
      allowed: 'Fee sa paghahanda ng return mo\nInteres na binayaran mo sa Inland Revenue',
      not_allowed: 'Mga penalty',
    },
    nz_investment_costs: {
      title: 'Gastos sa investment',
      allowed: 'Interes sa loan para sa share\nKomisyon sa interes o dividend',
      not_allowed: 'Mga bank fee at interes sa home loan',
    },
    nz_imputation: {
      title: 'Imputation credit',
      allowed:
        'Mga credit sa mga dividend ng New Zealand, kasama na sa iba mong kita\nHindi ito ibinabayad sa iyo: ang natitira ay napupunta sa susunod na taon',
      not_allowed: 'Mga dividend mula sa ibang bansa',
    },
    jp_disaster: {
      title: 'Paglilinis pagkatapos ng kalamidad',
      allowed:
        'Pag-alis ng guho at pagkukumpuni pagkatapos ng bagyo, lindol o niyebe, sa loob ng isang taon',
      not_allowed: 'Ang binayaran ng insurance',
    },
    th_gpf: {
      title: 'Government pension fund (GPF)',
      allowed: 'Ang sarili mong kontribusyon bilang civil servant (กบข.)',
      not_allowed: 'Mga kontribusyon ng gobyerno',
    },
    th_spouse_life: {
      title: 'Life insurance ng asawa',
      allowed: 'Policy na sampung taon o higit pa para sa asawang walang kita, kasal buong taon',
      not_allowed: 'Asawang kumikita: sila mismo ang magki-claim nito',
    },
    de_spouse_work: {
      title: 'Gastos sa trabaho ng asawa mo',
      allowed: 'Pagko-commute, mga araw sa bahay, kagamitan at kurso ng kabilang tao sa return mo',
      not_allowed: 'Ang sarili mong gastos, na may kani-kaniyang row',
    },
    de_riester: {
      title: 'Riester contract',
      allowed:
        'Ang sarili mong bayad, hindi kasama ang state allowance\nKontrata bago ang 2027: iba ang limit ng mga mas bago, at hindi kinukuwenta rito',
      not_allowed: 'Kontratang walang certificate\nAng basic pension (Rürup)',
    },
    pl_internet_last: {
      title: 'Internet, ikalawang taon',
      allowed: 'Internet sa bahay o mobile sa bill, kung una mo itong kini-claim para sa 2026',
      not_allowed: 'Unang claim: tapos na ang relief\nAng router at installation',
    },
    fr_spouse_costs: {
      title: 'Gastos sa trabaho ng asawa mo',
      allowed:
        'Pagko-commute, ayon sa opisyal na scale\nPagkain sa labas ng bahay, damit sa trabaho at mga kurso',
      not_allowed: 'Mahigit 40 km bawat daan nang walang dahilan\nAng ibinalik ng employer',
    },
    mx_subsidy: {
      title: 'Employment subsidy',
      allowed: 'Mga buwang may nakasulat nito sa payslip mo, para sa mababang sahod',
      not_allowed: 'Mga buwan ng mas mataas na sahod',
    },
    mx_business_income: {
      title: 'Kita sa negosyo',
      allowed: 'Mga fee at benta na may CFDI',
      not_allowed: 'Kita sa ilalim ng RESICO, na may sariling return',
    },
    ph_donations_full: {
      title: 'Mga donasyong binibilang nang buo',
      allowed:
        'Mga priority project ng gobyerno\nMga accredited na NGO, kung iyon ang nakasaad sa certificate nila',
      not_allowed: 'Iba pang regalo sa mga accredited na charity',
    },
    es_disabled_family: {
      title: 'Disability sa pamilya',
      allowed:
        'Bawat anak o magulang mong may certificate, habang nagtatrabaho ka o kumukuha ng benepisyo\nTig-kalahati para sa mga anak na kini-claim ng parehong magulang\nIbinabayad kahit wala kang utang na buwis',
    },
    us_scholarship: {
      title: 'Mga regalo sa school scholarship',
      allowed: 'Mga cash na regalo sa scholarship group sa listahan ng estado mo',
      not_allowed:
        'Mga regalo sa estadong hindi sumali\nParehong regalo na kini-claim bilang donasyon\nAng ibinabalik na ng state credit',
    },
    id_borne: {
      title: 'Buwis na binabayaran ng Estado',
      allowed:
        'Sahod hanggang Rp10 milyon kada buwan sa mga trabahong sakop nito\nIdinadagdag ito ng employer mo sa sahod mo',
    },
    kr_insurance_disabled: {
      title: 'Insurance para sa disability',
      allowed: 'Policy na para lang sa mga may disability, para sa iyo o sa dependant',
      not_allowed: 'Parehong premium na binilang sa itaas',
    },
    kr_religious: {
      title: 'Mga religious donation',
      allowed: 'Mga simbahan, templo at iba pang religious body',
      not_allowed: 'Mga handog na walang resibo',
    },
    se_rental_income: {
      title: 'Upa',
      allowed:
        'Upa sa sarili mong bahay o holiday home: 40,000 kr at ikalimang bahagi nito ang hindi binubuwisan',
      not_allowed:
        'Co-op apartment, kung saan ang buwanang fee ang binibilang sa halip na ikalimang bahagi',
    },
    ie_widowed_parent: {
      title: 'Widowed parent credit',
      allowed: 'Magulang na may anak sa bahay, sa limang taon pagkamatay ng asawa',
    },
    it_pay_bonus: {
      title: 'Mga bonus para sa mas mababang sahod',
      allowed:
        'Mga empleyadong hindi nakatanggap ng mga bonus na ito sa sahod nila\nIbinabayad kahit wala kang utang na buwis',
    },
    de_alimony: {
      title: 'Suporta sa dating asawa',
      allowed:
        'Sustento, kasama ang pagsang-ayon nila sa Anlage U\nIdinaragdag ang basic health insurance nila, hindi binibilang dito',
      not_allowed: 'Child support',
    },
    it_alimony: {
      title: 'Suporta sa dating asawa',
      allowed: 'Mga regular na bayad na itinakda ng korte',
      not_allowed: 'Child support\nIsang lump sum',
    },
    it_disabled_care: {
      title: 'Pangangalaga sa disability',
      allowed:
        'Mga nurse, therapist, care staff, family doctor at gamot, para sa iyo o sa malapit na pamilya',
      not_allowed: 'Mga espesyalista at operasyon: gastos sa medikal ang mga iyon',
    },
    it_music: {
      title: 'Musika ng mga bata',
      allowed: 'Mga conservatory, koro, banda at rehistradong music school, mula 5 hanggang 18',
      not_allowed: 'Mga private lesson\nKitang lampas €36,000',
    },
    it_agent: {
      title: 'Estate agent',
      allowed: 'Ang fee sa pagbili ng pangunahing bahay mo',
      not_allowed: 'Bahay na pinapaupahan mo o pangalawang bahay',
    },
    it_funeral: {
      title: 'Libing',
      allowed: 'Ang libing ng sinuman, hanggang sa limit para sa bawat isa',
      not_allowed: 'Puntod na binili nang maaga',
    },
    it_aids: {
      title: 'Gamit para sa disability',
      allowed: 'Mga wheelchair, lift, at telepono o computer na nakakatulong',
      not_allowed: 'Gawaing pagpapatayo na kini-claim na rin bilang renovation',
    },
    ca_caregiver: {
      title: 'Caregiver amount',
      allowed: 'Anak na may kapansanan, o adultong kamag-anak na umaasa sa iyo',
    },
    any_business_income: {
      title: 'Kita sa negosyo',
      allowed: 'Bayad ng kliyente, benta at komisyon\nLahat ng kinita ng negosyo mo sa taon',
      not_allowed: 'Ang sahod mo\nMga loan at sarili mong perang inilagay',
    },
    br_business_expense: {
      title: 'Gastos sa negosyo',
      allowed: 'Upa, kuryente, telepono, supplies at tauhan para sa trabaho mo',
      not_allowed:
        'Gasolina, transportasyon at parking, maliban kung sales representative ka\nKagamitan at leasing\nPersonal na gastos',
    },
    fr_rental_expense: {
      title: 'Gastos sa paupahan',
      allowed:
        'Pagkukumpuni, pagpapaganda ng bahay, insurance, property tax at fee ng agent\nInteres ng loan, hanggang sa kaya ng upa',
      not_allowed:
        'Interes ng loan na lampas sa upa: maghihintay ito ng susunod na upa\nPagtatayo o pagpapalaki\nMga bayad sa mismong loan',
    },
    br_rental_expense: {
      title: 'Gastos sa paupahan',
      allowed:
        'Property tax (IPTU) at condominium fee na binayaran mo\nMga fee ng agent, platform at paniningil',
      not_allowed: 'Pagkukumpuni, insurance at mga improvement\nInteres at mga bayad sa loan',
    },
    tr_business_income: {
      title: 'Kita sa negosyo',
      allowed: 'Bayad ng kliyente, benta at komisyon\nLahat ng kinita ng negosyo mo sa taon',
      not_allowed:
        'Ang sahod mo\nTubo sa simpleng paraan (basit usul)\nKita sa content o app sa bank account na nagkakaltas ng 15%',
    },
    tr_rental_expense: {
      title: 'Gastos sa paupahan',
      allowed:
        'Pagkukumpuni, insurance, property tax at fee ng agent\n5% ng halaga ng pagkabili mo sa iisang pinapaupahang bahay, sa loob ng limang taon, at ang upa sa sarili mong tirahan, hanggang sa upang natatanggap mo',
      not_allowed: 'Interes sa loan\nMga improvement',
    },
    any_business_expense: {
      title: 'Gastos sa negosyo',
      allowed:
        'Mga gastos na para lang sa negosyo\nSoftware, supplies, ads, biyahe papunta sa kliyente',
      not_allowed: 'Personal na gastos\nMga multa',
    },
    no_rental_income: {
      title: 'Upa',
      allowed:
        'Upa mula sa property na hindi mo tinitirhan\nMaikling pagpapaupa ng sarili mong bahay o holiday home, wala pang 30 araw: ilagay ang 85% ng lampas sa 15,000 kr, at walang gastos',
      not_allowed:
        'Bahagi ng sarili mong bahay na mas matagal na pinapaupahan, kung ginagamit mo ang hindi bababa sa kalahati ng bahay: walang buwis ito',
    },
    any_rental_income: {
      title: 'Kita sa upa',
      allowed: 'Upa na natanggap sa taon',
      not_allowed: 'Mga deposito na ibabalik\nPera mula sa pagbebenta ng property',
    },
    vn_rental_income: {
      title: 'Kita sa upa',
      allowed: 'Upa na natanggap sa taon',
      not_allowed: 'Maiikling pananatili: negosyo ang bilang ng mga ito\nMga deposito na ibabalik',
    },
    cn_rental_income: {
      title: 'Kita sa upa',
      allowed: 'Upa na natanggap sa taon, bawas ang mga buwis na binayaran mo rito',
      not_allowed: 'Mga deposito na ibabalik\nPera mula sa pagbebenta ng property',
    },
    cn_repairs: {
      title: 'Kumpuni sa pinapaupahan mo',
      allowed: 'Pagkukumpuni na may invoice, hanggang ¥800 kada buwan',
      not_allowed: 'Mga improvement at muwebles',
    },
    ie_rental_expense: {
      title: 'Gastos sa paupahan',
      allowed: 'Pagkukumpuni, insurance, fee ng agent at RTB, at ang interes ng loan',
      not_allowed: 'Local Property Tax\nMga bayad sa mismong loan\nMga improvement',
    },
    any_rental_expense: {
      title: 'Gastos sa paupahan',
      allowed: 'Pagkukumpuni, insurance, property tax at fee ng agent',
      not_allowed: 'Mga bayad sa loan, maliban sa interes kung pinapayagan\nMga improvement',
    },
  },
};

export default fil;
