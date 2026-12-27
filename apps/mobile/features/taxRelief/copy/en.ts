/**
 * What Tax Relief says for every country but Malaysia and Singapore, whose
 * text is with the app's own (`lib/i18n/locales`). Kept apart, one file per
 * language, and read only once Tax Relief needs it (`./index.ts`).
 *
 * A line's limits, rates and floors never go in here: they are written from
 * its rules (`rules`, by `lib/copy.ts`), so a new year needs no new text. What
 * the law itself fixes for good may (an age, a distance, a date).
 * `lines` is each line's name with what counts and what does not, one per row.
 */
const en = {
  // Every country the setup lists. Phones cannot name them: Hermes has no `Intl.DisplayNames`.
  countries: {
    MY: 'Malaysia',
    SG: 'Singapore',
    ID: 'Indonesia',
    PH: 'Philippines',
    TH: 'Thailand',
    VN: 'Vietnam',
    BN: 'Brunei',
    IN: 'India',
    HK: 'Hong Kong',
    TW: 'Taiwan',
    CN: 'China',
    JP: 'Japan',
    KR: 'South Korea',
    AU: 'Australia',
    NZ: 'New Zealand',
    GB: 'United Kingdom',
    IE: 'Ireland',
    US: 'United States',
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

  year_hint: 'Income from {{start}} to {{end}}',
  estimated: 'Estimated',
  apart: 'Taxed separately',
  nothing_title: '{{country}} has no personal income tax',
  nothing_body: 'There is nothing to claim or file.',
  non_resident:
    'Non-residents pay tax under other rules, mostly without these claims, so there is nothing to track.',

  withheld: 'Tax withheld ({{withheld}})',
  paid_yourself: 'Tax you paid yourself',
  bank_tax: 'Tax a bank withheld, or you paid',
  income_hint:
    'From your {{document}}: “{{salary}}” is your pay, “{{withheld}}” the tax taken from it.',
  prefilled:
    'Prefilled from {{count}} salary entries in {{year}}. Change it to “{{salary}}” on your {{document}}, your pay before tax.',
  add_paid: 'Add the tax withheld from your pay to see your refund.',
  statement_hint: 'No receipt needed. Use your {{document}} or yearly statement.',
  other_income:
    'Interest, dividends, royalties and any other income that goes on your return with your pay.',
  other_income_apart:
    'Royalties, income from abroad and anything else taxed with your pay. Leave out interest and dividends: they are taxed apart.',
  deductions: 'Deductions',
  credits: 'Tax credits',
  gives_income: '{{amount}} off your income',
  gives_tax: '{{amount}} off your tax',
  amount_placeholder: 'e.g. Yearly statement',
  disclaimer:
    'Estimates only, from {{authority}} rules as published. Tax Relief does not file for you or replace advice.',
  summary_other: 'Business and rental',
  summary_footer:
    'Estimate from Money2Time. Check it against your {{document}} and yearly statements.',
  hk_provisional: 'Provisional tax already paid',
  hk_other_income:
    'A pension and other income taxed like your salary. Interest, dividends and share gains are not taxed: leave them out.',
  tw_other_income:
    'The taxed part of a pension and other income on your return, your spouse’s too. Of writing and lecture fees, 70% of what is above NT$180,000 counts. Interest and dividends have rows of their own.',
  de_other_income:
    'The taxed part of a pension (Besteuerungsanteil) less €102, royalties and income from abroad. Leave out interest and dividends: they are taxed apart.',
  kr_other_income:
    'A public pension after its own deduction (연금소득공제), royalties and other income taxed with your pay. Leave out interest and dividends: they are taxed apart.',
  th_other_income:
    'Royalties, income from abroad and anything else taxed with your pay. A pension goes under salary. Leave out interest and dividends: they are taxed apart.',
  pensions_income:
    'Pensions, income from abroad and anything else taxed with your pay. Leave out interest and dividends: they are taxed apart.',
  pt_other_income: 'Pensions. Leave out interest and dividends: they are taxed apart.',
  pension_free_income:
    'Income from abroad and anything else taxed with your pay. Leave out a state pension, which is not taxed, and interest and dividends, which are taxed apart.',
  tr_other_income:
    'Income from abroad and anything else taxed with your pay, and half of your dividends once that half is above a yearly limit (₺400,000 in 2026). Leave out a state pension, which is not taxed, and interest, which is taxed apart.',
  ua_income_abroad:
    'Income from abroad and anything else taxed with your pay, which has to be declared by 30 April. Leave out a state pension, which is not taxed, and interest and dividends, which are taxed apart.',
  payment_dates: 'If you pay tax in instalments',
  other_dates: 'Other dates',
  vn_rent_return: 'Return for rent (01/BĐS)',
  vn_employer: 'Your employer settles for you',
  vn_business_return: 'Return for a business (02/CNKD-TNCN-QTT)',
  cn_business_return: 'Return for a business (经营所得 B表)',
  gb_register: 'Tell HMRC, if you did not file last year',
  instalment: 'Instalment {{n}} of {{count}}',
  interim: 'Interim payment',

  th_half_year: 'Half-year return (ภ.ง.ด.94)',
  gb_other_income:
    'Taxable pensions, benefits and other income on your return. Interest and dividends have their own rows. Leave out ISAs.',
  ie_other_income:
    'Income from abroad and other income on your return. A pension from a job goes under salary, and the State pension has a question of its own. Leave out deposit interest: DIRT on it is final.',
  us_other_income:
    'Pensions, the taxable part of Social Security, unemployment pay and other income on your return. Interest and dividends have their own rows.',
  us_estimated: 'Estimated tax you paid',
  au_other_income:
    'Interest, dividends with their franking credits, taxable pensions and benefits, and the taxed part of capital gains.',
  ca_other_income:
    'Interest, pensions, half of your capital gains, and dividends at the taxable amount on your slips.',
  fr_other_income:
    'Pensions, and maintenance you received. The ten percent for pensions comes off by itself. Leave out interest and dividends: they are taxed apart.',
  nl_other_income:
    'State and other pensions, benefits and partner alimony you received; the health contribution on alimony is not counted here. Leave out savings and investments: they are taxed apart, in box 3.',
  es_other_income:
    'Other income on the general scale, with the imputed rent of a second home. A pension or unemployment benefit goes under salary. Interest and dividends have their own row.',
  id_other_income:
    'Royalties, vehicle rent, income from abroad and other income on your return. Leave out what is under final tax, such as bank interest and dividends.',
  ph_other_income:
    'Other income on your return. Leave out bank interest and dividends: their tax is final.',
  se_other_income:
    'Pensions and other earned income on your return. Sickness and parental benefit have a question of their own, interest and dividends a row.',
  no_other_income:
    'Pensions from Nav or an employer. Disability benefit and AAP go under pay. Interest and dividends have rows of their own. Wealth tax is not worked out here.',
  dk_other_income:
    'Pensions, benefits, SU and other income without AM-bidrag. Interest, dividends and gains have rows of their own.',
  br_other_income:
    'Pensions and other taxable income, not the 13th salary, profit sharing or dividends: those are taxed apart. Above R$600,000 a year with dividends, a minimum tax can be due that is not worked out here.',
  mx_other_income:
    'Real interest from your bank’s yearly statement and other income on your return. A pension counts only above 15 UMA a day, about $53,500 a month. Dividends have a row of their own.',
  in_other_income:
    'Interest, dividends and a family pension less a third of it, up to ₹25,000 (₹15,000 in the old regime). A pension from your employer goes under salary. Leave out capital gains, lottery and crypto.',
  cn_other_income:
    'The taxed part of author’s fees (56%) and royalties (80%). If you picked only “Rental”, pick “Business or freelance” with “Fees for services” too: only then do your claims count. Leave out interest and dividends: they are taxed at source.',
  nz_other_income:
    'NZ Super, interest, dividends with their imputation credits, and contractor pay. Leave out PIE and KiwiSaver income: it is taxed apart.',
  jp_other_income:
    'Public pensions after their own deduction (公的年金等控除), and less another ¥100,000 if you also have pay, royalties and other income taxed with your pay. Leave out interest and dividends: they are taxed apart.',
  section: { donations: 'Donations' },
  section_note: { donations: 'Keep the official receipt of each gift.' },

  /** Written under What counts, from the line's own figures. */
  rules: {
    off_income: 'Comes off your income before tax.',
    part_off_income: '{{percent}} of it comes off your income before tax.',
    scale_off_income: 'Comes off your income before tax, by an official scale.',
    off_tax: 'Comes straight off your tax.',
    no_cash: 'Counts only when paid by card or transfer.',
    part_off_tax: '{{percent}} of it comes off your tax.',
    scale_off_tax: 'Comes off your tax, by an official scale.',
    per_day: '{{amount}} for each day.',
    per_hour: '{{amount}} for each hour.',
    per_km: '{{amount}} for each kilometre.',
    per_mile: '{{amount}} for each mile.',
    refundable: 'Paid out even when you owe no tax.',
    above: 'Only the part above {{amount}} counts.',
    above_share: 'Only the part above {{percent}} of your income counts.',
    above_lower:
      'Only the part above {{amount}}, or {{percent}} of your income if that is less, counts.',
    above_formula: 'Only the part above a threshold tied to your income counts.',
    up_to_share: 'Up to {{percent}} of your income.',
    follows_income: 'The limit follows your income.',
    shares: 'Shares one limit with {{name}}.',
    each_child: 'Each child has a limit of their own, so leave out what goes above it.',
    each_person: 'Each person has a limit of their own, so leave out what goes above it.',
    beats: 'Helps once costs like this add up to more than the {{amount}} you get anyway.',
    estimated: 'Estimated from your pay until you add the real figure.',
    both: 'Add yours and your spouse’s together.',
    group: 'These share one {{cap}} limit.',
    on_return: 'On your return: {{name}}',
    cn_repairs: 'Comes off the rent before its tax.',
    gb_pension:
      'Your provider claims the basic rate and adds it itself. What you pay above that rate comes back here.',
    gb_gift_aid:
      'The charity claims the basic rate and adds it itself. What you pay above that rate comes back here.',
    ca_credit: 'Comes off your tax at the lowest federal and provincial rates.',
    fr_real_costs: 'Counts instead of the ten percent taken off your pay, when it is more.',
    pt_union: 'Comes off your income twice over.',
    pt_self_social: 'Comes off your business income, for the part above a tenth of your receipts.',
    se_on_invoice:
      'Already taken off the invoice, so it does not change your refund. The yearly limit still counts.',
    dk_local:
      'Comes off your income for municipal and church tax, so it is worth about a quarter of the amount.',
    dk_interest:
      'Comes off your income for municipal and church tax, with a small extra credit up to a yearly limit.',
    ph_payroll: 'Your employer has already left it out of your taxable pay.',
    br_full_tax:
      'Comes off your tax in the full model, when your claims add up to more than the flat twenty percent discount.',
    br_full:
      'Counts in the full model, when your claims add up to more than the flat twenty percent discount.',
    in_old: 'Counts in the old regime only. The cheaper of the two regimes is used.',
    in_rent:
      'Counts in the old regime only, for the rent above a tenth of your pay, up to a limit.',
    de_riester:
      'Comes off your income when that saves more than the state allowances, which are then taken back.',
  },

  /** Taxes worked out beside income tax, as rows of the estimate. */
  extras: {
    surcharge: 'Surcharge',
    local: 'Local income tax',
    church: 'Church tax',
    social: 'Social contributions',
    hk_property: 'Property tax',
    hk_profits: 'Profits tax',
    business_tax: 'Tax on your business',
    rental_tax: 'Tax on your rent',
    jp_surtax: 'Reconstruction surtax',
    tw_dividends: 'Tax on dividends at 28%',
    gb_class4: 'Class 4 National Insurance',
    gb_child_benefit: 'Child Benefit charge',
    gb_gift_aid: 'Gift Aid tax to cover',
    ie_usc: 'Universal Social Charge',
    ie_prsi: 'PRSI',
    us_self_employment: 'Self-employment tax',
    us_medicare: 'Additional Medicare & investment tax',
    au_medicare: 'Medicare levy',
    au_surcharge: 'Medicare levy surcharge',
    au_study_loan: 'Study loan repayment',
    ca_provincial: 'Provincial tax',
    ca_health_premium: 'Ontario Health Premium',
    ca_cpp: 'CPP on your business',
    de_child_benefit: 'Child benefit set off',
    de_trade_tax: 'Trade tax',
    fr_high_income: 'High-income contribution',
    nl_adjustment: 'Limit on deductions at the top rate',
    nl_health: 'Health insurance contribution (Zvw)',
    it_region: 'Regional surcharge',
    it_town: 'Municipal surcharge',
    pl_solidarity: 'Solidarity levy',
    se_pension_fee: 'General pension fee',
    se_fees: 'Burial, church and public service fees',
    se_house_fee: 'Property fee',
    se_pension_tax: 'Payroll tax on pension savings',
    se_capital: 'Tax on capital',
    no_bracket: 'Bracket tax',
    no_insurance: 'National insurance',
    dk_am: 'AM-bidrag',
    dk_shares: 'Tax on dividends & gains',
    ua_levy: 'Military levy',
    ua_other_income: 'Tax on other income',
    in_cess: 'Health and education cess',
    cn_bonus: 'Tax on your year-end bonus',
    nz_acc: 'ACC earners’ levy',
    jp_surtax_defence: 'Reconstruction & defence surtax',
    de_riester: 'Riester allowances taken back',
    se_invoices: 'RUT, ROT & green credits to pay back',
    ca_oas: 'Old age security to pay back',
  },

  filing: {
    form: '{{form}}',
    sign_in: 'Sign in to {{portal}} with {{login}}.',
    open: 'Open {{form}} for {{year}}.',
    check_pay: 'Check the pay and tax already filled in against your {{document}}.',
    add_income: 'Add your business, rental or other income and its costs.',
    claims: 'Enter each claim from your filing summary below.',
    submit: 'Compare the result with your estimate here, then submit by {{date}}.',
    pay: 'Pay any balance by {{date}}. A refund goes to your bank account.',
    pay_bill: 'Wait for the tax bill and pay by the date on it.',
    refund: 'The refund goes to your bank account.',
    keep: 'Save the confirmation, then mark this return as filed.',
    kr_data: 'From 15 January, open the yearly settlement data (연말정산 간소화) on Hometax.',
    kr_add: 'Add receipts it misses, such as glasses, rent or donations.',
    kr_employer: 'Give the data and your deduction form to your employer by the day they set.',
    kr_result: 'The refund, or what is still due, comes with your February pay.',
    kr_missed: 'Missed something? Claim it in the May return, or within five years.',
    us_open: 'Open IRS Free File or your tax software and start {{form}} for {{year}}.',
    us_state: 'Most states have a return of their own: file that too.',
    ca_open:
      'Start {{form}} for {{year}} in {{portal}} software, and let it fill in your slips from your {{login}}.',
    ca_quebec: 'File Quebec’s own return (TP-1) with Revenu Québec too, by the same day.',
    it_payroll:
      'Your employer adds the refund to your pay from July, or takes what is due from it.',
    pt_invoices: 'Check your invoices in e-Fatura by the end of February.',
    ph_substituted:
      'One employer all year, the right tax withheld, no other income, and the same for your spouse? Then its {{document}} counts as your return, with nothing more to file.',
    ph_open: 'Open {{form}} in the {{portal}} package and fill in your {{login}}.',
    br_parts:
      'More than R$100 to pay? It can go in up to 8 monthly parts, with interest from the second.',
    ph_half: 'More than ₱2,000 to pay? Half of it can wait until 15 October.',
    gb_no_return:
      'With pay alone you may not need a return: claim job expenses and pension relief online, up to four years back.',
    gb_digital:
      'With more than {{limit}} a year from a business and rent before costs, use software for Making Tax Digital: updates are due by 7 August, 7 November, 7 February and 7 May.',
    nz_acc: 'ACC bills the levies on your business itself: they are not counted here.',
    id_rent:
      'The 10% on rent is due by the 15th of the month after you received it, unless a company renting from you withheld it.',
    vn_vat: 'Above ₫1 billion a year a business or rent also owes VAT, which is not counted here.',
    cn_rent_monthly: 'Rent is not part of this return: declare it within 15 days after each month.',
    tr_payroll:
      'Give insurance receipts, union dues and a disability report to your employer: they count in payroll, month by month.',
    tr_no_return:
      'With one employer and no rent or business, there is no return to file. Your payroll tax is final.',
    ua_single_quarterly:
      'The single-tax return (Декларація платника єдиного податку) is separate: file it within 40 days of each quarter, the last one by {{single}}.',
    ua_single_yearly:
      'The single-tax return (Декларація платника єдиного податку) is separate: file it once a year, by {{single}}.',
    nz_automatic:
      'Inland Revenue works out your tax by itself from late May. Check the result in {{portal}}.',
    nz_other_costs:
      'Add income protection, a tax agent’s fee or investment costs to that assessment.',
    nz_separate:
      'Claim donations and childcare on their own in {{portal}}: they are paid out apart, up to four years back.',
  },
  checklist: {
    document: 'Your {{document}} for {{year}}, from each employer.',
    statements: 'Yearly statements for insurance, pension and loans.',
    receipts: 'Receipts and invoices for what you claim.',
    business: 'Business income and costs, with their invoices.',
    rental: 'Rent received, and receipts for what the property cost you.',
    investments: 'Yearly interest and dividend statements.',
    keep: 'Keep receipts and records for {{years}} years.',
  },

  /** Setup questions. `options` are shared by every question that offers them. */
  questions: {
    resident: {
      title: 'Did you live there for most of {{year}}?',
      info: 'Half the year or more usually makes you a tax resident.',
    },
    marital: { title: 'Marital status' },
    disabled: { title: 'Do you have an officially recognised disability?' },
    incomeTypes: { title: 'How do you earn income?' },
    children: { title: 'Children you support' },
    hk_spouse: {
      title: 'Your spouse',
      info: 'Married allowance is for a spouse with no salary, or when you are assessed together. Together never costs more: the IRD charges two bills when that is less.',
      options: { none: 'No salary', separate: 'Assessed separately', joint: 'Assessed together' },
    },
    hk_home: {
      title: 'Your home',
      info: 'Rent under a stamped tenancy counts when neither of you owns a home in Hong Kong.',
      options: { rent: 'I rent', loan: 'I pay a home loan', neither: 'Neither' },
    },
    hk_sole_carer: {
      title: 'Do you care for them mainly on your own?',
      info: 'Not in a year in which you were married and living together for any part of it.',
    },
    hk_home_with_child: {
      title: 'Does a child born from 25 October 2023 live with you?',
      info: 'For at least six months in the year. It raises the limit on rent or home loan interest.',
    },
    hk_dependants: {
      title: 'Family you support',
      info: 'Parents and grandparents of either of you, living in Hong Kong, whom no one else claims. Not living with you: you gave them at least HK$12,000 in the year.',
    },
    hk_insurance: {
      title: 'Voluntary health insurance (VHIS)',
      info: 'You, your spouse, children, parents, grandparents, brothers and sisters on a certified plan that you or your spouse hold.',
    },
    vn_region: {
      title: 'Minimum wage region of your workplace',
      info: 'It sets how much of your pay unemployment insurance is taken from. Big cities are mostly region I.',
    },
    vn_dependants: {
      title: 'People who depend on you',
      info: 'Children under 18, or studying with little income; a spouse or parents past working age or unable to work, with little income. Each counts for one taxpayer, once registered.',
    },
    kr_spouse: {
      title: 'Does your spouse earn little or nothing?',
      info: 'Income up to ₩1 million a year, or wages up to ₩5 million. From 2027, ₩3 million and ₩7.5 million.',
    },
    kr_newly_wed: {
      title: 'Did you register your marriage in {{year}}?',
    },
    kr_woman: {
      title: 'Are you a woman who is married, or who heads a household with dependants?',
      info: 'It gives a small extra deduction when your income is ₩30 million or less.',
    },
    kr_expense_rate: {
      title: 'Simple expense rate of your work code',
      info: 'The 단순경비율 Hometax shows for your code; 64.1% for other personal services. It takes revenue under ₩36 million last year, or a first year under ₩75 million: otherwise enter 0 and add your real costs. Without pay, gifts to charity are such a cost.',
    },
    kr_small_firm: {
      title: 'Small-firm income tax relief',
      info: 'Only if you applied for it through your employer. Youth: 15 to 34 when you joined. Other: 60 or older, disabled, or back from a career break. From 2027 some regions give the others up to 90%, not counted here.',
      options: {
        none: 'None',
        youth: 'Youth (90%)',
        other: 'Other (70%)',
      },
    },
    kr_children: {
      title: 'Children you support',
      info: 'Aged 20 or under with little income. A disabled child counts at any age.',
    },
    kr_dependants: {
      title: 'Others you support',
      info: 'Family with little income whom no one else claims.',
    },
    kr_home: {
      title: 'Your home',
      info: 'Rent, deposit loan and housing savings count only when your household owns no home on 31 December.',
      options: {
        rent: 'Monthly rent',
        jeonse: 'Jeonse, with a loan',
        free: 'No home, rent or loan',
        own: 'Own, with a mortgage',
        paid: 'Own, without a mortgage',
      },
    },
    kr_mortgage_kind: {
      title: 'Your mortgage',
      options: {
        both: '15+ years, fixed rate and repaying',
        one: '15+ years, one of the two',
        neither: '15+ years, neither',
        short: '10 to 15 years, fixed rate or repaying',
      },
    },
    th_spouse: {
      title: 'Your spouse',
      info: 'A joint return adds both incomes on one scale, so it rarely costs less when both of you earn.',
      options: {
        none: 'No income',
        separate: 'Files separately',
        joint: 'Has income, files with me',
      },
    },
    th_senior: {
      title: 'Are you 65 or older, or do you hold a disability card?',
    },
    th_spouse_senior: {
      title: 'Is your spouse 65 or older, or do they hold a disability card?',
    },
    th_trade: {
      title: 'What does your business do?',
      info: 'Most trades may take a flat share off for costs, without receipts. Real costs count when they are higher, but not for freelance fees: half of those comes off, up to ฿100,000 together with pay.',
      options: {
        shop: 'Shop, food or transport',
        freelance: 'Freelance fees or commission',
        profession: 'Law, engineering or accounting',
        medicine: 'Medicine or fine arts',
        other: 'Something else',
      },
    },
    th_children: {
      title: 'Children you support',
      info: 'Under 20, or up to 25 in higher education, with income under 30,000 baht. Count every child ever born for the order.',
    },
    th_dependants: {
      title: 'Others you support',
      info: 'Parents of 60 or older with income up to 30,000 baht, claimed by one child only. A spouse’s parents count when your spouse has no income.',
    },
    jp_age: {
      title: 'Your age on 31 December',
    },
    jp_spouse_pay: {
      title: 'Your spouse’s pay for the year',
      info: 'Before tax; 0 for none. The deduction shrinks above ¥1.69 million and ends at ¥2.07 million.',
    },
    jp_spouse_70: {
      title: 'Is your spouse 70 or older?',
    },
    jp_blue: {
      title: 'How do you keep your books?',
      info: 'Blue returns need approval from the tax office by 15 March of the year. For rent from fewer than about ten rooms or five houses, pick the simple books. From 2027 simple books give nothing to a business that took in over ¥10 million two years before.',
      options: {
        white: 'White return',
        simple: 'Blue, simple books',
        books: 'Blue, double entry',
        full: 'Blue, double entry and e-Tax',
        ebooks: 'Blue, approved e-books and e-Tax',
      },
    },
    jp_pension: {
      title: 'Your pension status',
      info: 'It sets how much you may pay into iDeCo.',
      options: {
        employee: 'Employee',
        companyPension: 'Employee with a company pension',
        civilServant: 'Civil servant',
        selfEmployed: 'Self-employed',
        spouse: 'Dependent spouse',
      },
    },
    jp_family: {
      title: 'Family you support, by age',
      info: 'Relatives with income up to ¥620,000 (pay up to ¥1.36 million), on 31 December. Not your spouse.',
    },
    jp_student_pay: {
      title: 'Pay of a child aged 19 to 22 who earns more than that',
      info: 'The full amount counts up to ¥1.59 million, and less up to ¥1.97 million. Leave 0 if none.',
    },
    jp_disability: {
      title: 'Disabilities, you and family together',
    },
    jp_widow: {
      title: 'Are you a woman without a partner after a death or divorce?',
      info: 'After a divorce, only with someone you support.',
    },
    jp_working_student: {
      title: 'Are you a working student?',
    },
    jp_home_loan: {
      title: 'Do you get the housing loan credit?',
      info: 'For a loan of ten years or longer on the home you live in, moved into in the last ten years, or 13 for some.',
      options: {
        none: 'No',
        since2022: 'Moved in from 2022',
        before2022: 'Moved in by 2021',
      },
    },
    jp_loan_limit: {
      title: 'Loan limit for your home',
      info: 'It is on your credit certificate. Moving in during 2026: ¥45 million for a new certified home, ¥35 million for ZEH, ¥20 million for energy standard, more for young families.',
    },
    tw_married: {
      title: 'Are you married?',
      info: 'A couple files one return. The cheapest way of adding both incomes up is used.',
    },
    tw_cost_rate: {
      title: 'Cost rate of your freelance work',
      info: 'Without books, a standard share counts as costs: 20% for programmers and most agents, 26% for insurance agents, 30% for lawyers, 35% for accountants, 45% for performers. Real costs count when higher. For a small shop, enter the profit the tax office set under other income.',
    },
    tw_seniors: {
      title: 'How many of you are 70 or older?',
      info: 'You and your spouse. Parents and grandparents are counted below.',
    },
    tw_rents: {
      title: 'Do you rent your home?',
      info: 'The household must not own a home, unless you rent elsewhere for work, study or treatment. Rent stops counting once any income is taxed at 20%, or dividends at 28%.',
    },
    tw_dependants: {
      title: 'Others in the household',
      info: 'Parents of 60 or older, and brothers or sisters who are minors, studying or unable to work.',
    },
    gb_scotland: {
      title: 'Is your main home in Scotland?',
    },
    gb_marriage: {
      title: 'Marriage Allowance',
      info: 'The lower earner, with income up to £12,570, can pass £1,260 of allowance to a spouse or civil partner who pays basic rate.',
      options: {
        none: 'Not used',
        get: 'I receive it',
        give: 'I give it away',
      },
    },
    gb_blind: {
      title: 'Are you registered as severely sight impaired?',
      info: 'In Scotland and Northern Ireland, say Yes when you cannot do work that needs eyesight.',
    },
    gb_pensioner: {
      title: 'Were you over State Pension age on 6 April {{year}}?',
    },
    gb_child_benefit: {
      title: 'Children you get Child Benefit for',
    },
    gb_higher_earner: {
      title: 'Do you earn more than your partner?',
      info: 'Above £60,000, the higher earner of a couple pays part of Child Benefit back. Pick Yes if you live alone.',
    },
    age: {
      title: 'Your age at the end of {{year}}',
    },
    ie_status: {
      title: 'How are you taxed?',
      info: 'Married couples and civil partners are usually assessed together, on both incomes.',
      options: {
        single: 'Single',
        joint: 'Together with my spouse',
        widowed: 'Widowed',
      },
    },
    ie_landlord: {
      title: 'Do you get Rental Income Relief?',
      info: 'For lets registered with the RTB that you keep letting for four years.',
    },
    ie_side_income: {
      title: 'Is what you earn beside your pay above €5,000 after costs, or €30,000 before?',
      info: 'Then you file Form 11. Below that Revenue takes the tax through your credits.',
    },
    ie_spouse_welfare: {
      title: 'Your spouse’s State pension or other taxed welfare',
    },
    ie_spouse_card: {
      title: 'Is your spouse 70 or older, or do they have a full medical card?',
    },
    ie_medical_card: {
      title: 'Do you have a full medical card?',
      info: 'It lowers USC when your income is €60,000 or less.',
    },
    ie_home_carer: {
      title: 'Does one of you care for someone at home?',
      info: 'A child, someone of 65 or older, or someone incapacitated, not a spouse. The carer earns little.',
    },
    ie_single_parent: {
      title: 'Are you raising a child on your own?',
      info: 'The child lives with you for more than half the year, and you do not live with a partner.',
    },
    ie_people: {
      title: 'Which of these apply?',
    },
    us_resident: {
      title: 'Are you a US citizen, green card holder or resident?',
      info: 'Citizens and green card holders file wherever they live.',
    },
    us_spouse_plan: {
      title: 'Does your spouse have a retirement plan at work?',
      info: 'If you file separately and lived apart all year, say No.',
    },
    us_under_24: {
      title: 'Are you under 24?',
      info: 'Under 24, the college credit is rarely paid out beyond your tax.',
    },
    us_status: {
      title: 'Filing status',
      info: 'Head of household: unmarried, and paying more than half the cost of a home you share with a child or relative. A surviving spouse with a child may pick Jointly for two years. Separately: if your spouse itemizes, you have no standard deduction.',
      options: {
        single: 'Single',
        joint: 'Married, jointly',
        head: 'Head of household',
        separate: 'Married, separately',
      },
    },
    us_age: {
      title: 'Your age on 31 December',
    },
    us_work_plan: {
      title: 'Do you have a retirement plan at work?',
      info: 'Box 13 of your W-2 says so. It lowers what an IRA takes off at higher incomes.',
    },
    us_hsa: {
      title: 'Health savings account (HSA)',
      info: 'With a high-deductible health plan that covers you, or your family.',
      options: {
        none: 'None',
        self: 'Covers me',
        family: 'Covers my family',
      },
    },
    au_resident: {
      title: 'Were you an Australian resident for tax?',
      info: 'Living there for six months or more usually counts. On a working holiday visa (417 or 462), pick No: other rates apply.',
    },
    au_age: {
      title: 'Your age on 30 June',
    },
    au_new_rental: {
      title: 'Did you buy the rental home after 12 May 2026?',
      info: 'From 2027-28, a loss on it only comes off rent, unless it was newly built.',
    },
    au_medicare: {
      title: 'Are you entitled to Medicare?',
      info: 'Most people on a temporary visa are not. They pay no Medicare levy once Services Australia certifies it.',
    },
    au_study_loan: {
      title: 'Study loan left to repay',
      info: 'HELP, VSL and other study loans, from your ATO account. Leave 0 for none.',
    },
    au_partner: {
      title: 'Did you have a partner on 30 June?',
      info: 'Married or living together. Your partner’s income changes the Medicare levy and some offsets.',
    },
    au_partner_income: {
      title: 'Your partner’s taxable income',
    },
    au_family: {
      title: 'Family & health cover',
    },
    au_unused_super: {
      title: 'Unused super cap from earlier years',
      info: 'myGov shows it. Only if your super was under $500,000 at the end of last June.',
    },
    au_zone: {
      title: 'Do you live in a remote area?',
      info: 'Your usual home, for more than half the year. The ATO’s zone list tells you which one.',
      options: {
        none: 'No',
        a: 'Zone A',
        b: 'Zone B',
        special: 'Special area',
      },
    },
    ca_province: {
      title: 'Province on 31 December',
      info: 'It decides your provincial tax. Quebec has a return of its own (TP-1), so for Quebec this covers the federal one. In Alberta, Quebec and Nunavut the workers benefit has amounts of its own, not counted here.',
    },
    ca_age: {
      title: 'Your age on 31 December',
    },
    ca_pension: {
      title: 'Do you get a private pension or RRIF payments?',
      info: 'Enter it under other income. Before 65, only a lifetime pension from an employer’s plan counts.',
    },
    ca_student: {
      title: 'Were you a full-time student for 13 weeks or more?',
      info: 'Full-time students without a child cannot get the workers benefit.',
    },
    ca_disabled: {
      title: 'Do you have an approved disability tax credit (T2201)?',
    },
    ca_partner: {
      title: 'Do you have a spouse or common-law partner?',
    },
    ca_partner_income: {
      title: 'Your partner’s net income',
      info: 'Line 23600 of their return. 0 for none.',
    },
    ca_partner_work: {
      title: 'What your partner earned from work',
      info: 'Pay and profit only. It counts for the workers benefit.',
    },
    ca_children: {
      title: 'Children living with you',
    },
    ca_rrsp_limit: {
      title: 'RRSP deduction limit',
      info: 'On your latest notice of assessment. At 0, it is worked out from this year’s pay.',
    },
    ca_fhsa_room: {
      title: 'Unused FHSA room from last year',
      info: 'It adds to this year’s limit. Leave 0 if you opened the account this year.',
    },
    ca_first_home: {
      title: 'Did you buy your first home in {{year}}?',
      info: 'Neither you nor your partner lived in a home of your own this year or in the four years before.',
    },
    de_status: {
      title: 'How do you file?',
      info: 'Married couples and registered partners mostly pay less together (Zusammenveranlagung).',
      options: {
        single: 'Alone',
        joint: 'Together with my spouse',
      },
    },
    de_hebesatz: {
      title: 'Trade tax rate of your town (Hebesatz)',
      info: 'On your trade tax bill, 400% for example. Leave 0 for a freelance profession, which pays none.',
    },
    de_turned_64: {
      title: 'In which year did you turn 64?',
      options: {
        no: 'Not yet, or this year',
      },
    },
    de_spouse_turned_64: {
      title: 'In which year did your spouse turn 64?',
      options: {
        no: 'Not yet, or this year',
      },
    },
    de_church: {
      title: 'Do you pay church tax?',
      options: {
        none: 'No',
        south: 'Yes, in Bavaria or Baden-Württemberg',
        other: 'Yes, in another state',
      },
    },
    de_disability: {
      title: 'Degree of disability',
      info: 'The degree on your notice. Helpless or blind: marks H, Bl or TBl, or care grade 4 or 5.',
      options: {
        none: 'None',
        helpless: 'Helpless or blind',
      },
    },
    de_private_health: { title: 'Private health insurance' },
    de_benefits: {
      title: 'Parental, unemployment or sick pay you got',
      info: 'Elterngeld, Arbeitslosengeld, Kurzarbeitergeld or Krankengeld. It is free of tax, but raises the rate on the rest.',
    },
    de_family: {
      title: 'Family you support',
    },
    de_single_parent: {
      title: 'Are you raising them without another adult at home?',
    },
    de_carer: {
      title: 'Do you care for a relative at home, unpaid?',
      info: 'The care grade (Pflegegrad) of the person you care for.',
      options: {
        none: 'No',
      },
    },
    fr_status: {
      title: 'Marital status',
      info: 'Unmarried partners without a PACS each file alone.',
      options: {
        single: 'Single or divorced',
        couple: 'Married or PACS',
        widowed: 'Widowed',
      },
    },
    fr_trade: {
      title: 'What does your business do?',
      info: 'A micro-business is taxed on a set part of its receipts, whatever it spent.',
      options: {
        goods: 'Selling goods',
        services: 'Services',
        professions: 'Liberal profession',
        books: 'Real costs (régime réel)',
      },
    },
    fr_maintenance_received: {
      title: 'Maintenance you received',
      info: 'Of your other income, what came as a pension alimentaire. The low limit of the ten percent is for retirement pensions only.',
    },
    fr_first_hire: {
      title: 'Is this the first year you hire help at home yourself?',
      info: 'Then €3,000 more of it counts.',
    },
    fr_letting: {
      title: 'How is your rent taxed?',
      info: 'A set part of the rent is taxed, whatever you spent: up to €15,000 a year unfurnished, €83,600 furnished.',
      options: {
        bare: 'Unfurnished, micro-foncier',
        furnished: 'Furnished, micro-BIC',
        books: 'Unfurnished, real costs (régime réel)',
        furnishedBooks: 'Furnished, real costs (régime réel)',
      },
    },
    fr_home: {
      title: 'Where do you live?',
      options: {
        mainland: 'Mainland France or Corsica',
      },
    },
    fr_family: {
      title: 'People in your household',
      info: 'Children under 18, or up to 25 as students when attached to your return.',
    },
    fr_lone_parent: {
      title: 'Do you live alone with them?',
      info: 'On 1 January, without a partner (box T).',
    },
    fr_low_tax: {
      title: 'Did you draw a pension in 2025 and owe under €61 of tax for that year?',
      info: 'Then the ten percent off pensions keeps its old, higher limit for 2026.',
    },
    fr_raised_alone: {
      title: 'Did you raise a child on your own for five years?',
      info: 'And you live alone now (box L).',
    },
    fr_plan_ceiling: {
      title: 'Retirement plan ceiling',
      info: '“Plafond épargne retraite”, on your last tax notice. At 0, it is worked out from this year’s pay.',
    },
    nl_pensioner: {
      title: 'Have you reached state pension age (AOW)?',
      info: '67 in this year. Pick Yes from the year after your birthday; in the year itself you also get the elderly credit, not counted here.',
    },
    nl_hours: {
      title: 'Do you spend 1,225 hours a year on your business?',
      info: 'Starter: not in business in one of the last five years, and claimed at most twice before.',
      options: {
        no: 'No',
        yes: 'Yes',
        starter: 'Yes, as a starter',
      },
    },
    nl_home_value: {
      title: 'Value of your own home (WOZ)',
      info: 'On the yearly notice of your municipality. Leave 0 if you rent.',
    },
    nl_annuity_room: {
      title: 'Annuity room (jaarruimte)',
      info: 'From the Belastingdienst’s calculator. At 0, it is 30% of your income above a set amount; with a pension at work your room is smaller. Add unused room of earlier years (reserveringsruimte).',
    },
    nl_born_1945: {
      title: 'Were you born before 1946?',
    },
    nl_partner_pensioner: {
      title: 'Has your partner reached state pension age (AOW)?',
    },
    nl_partner: {
      title: 'Do you have a fiscal partner?',
      info: 'Your spouse, or someone at your address with whom you share a child, home, will or pension.',
    },
    nl_partner_income: {
      title: 'Your partner’s yearly income',
    },
    pl_partner_pay: {
      title: 'Your partner’s yearly pay',
      info: 'Before tax and contributions.',
    },
    nl_lower_earner: {
      title: 'Do you earn less from work than your partner?',
      info: 'Then the working parent credit is yours. If you earn the same, it goes to the older of you.',
    },
    nl_young_child: {
      title: 'Does a child under 12 live with you?',
      info: 'Born after the start of the year twelve years ago, and at your address for at least six months.',
    },
    es_region: {
      title: 'Region on 31 December',
      info: 'Half of the tax is your region’s. Navarra and the Basque Country have a tax of their own, not covered here.',
    },
    es_filing: {
      title: 'How do you file?',
      info: 'A joint return mostly pays off when one of you earns little or nothing.',
      options: {
        single: 'On my own',
        joint: 'Together with my spouse',
        parent: 'As a single parent, with my children',
      },
    },
    es_letting: {
      title: 'The tenancy',
      info: 'Part of the profit on a home someone lives in stays untaxed. Some lets get more: a lower rent, or young tenants in a stressed area.',
      options: {
        before: 'Signed before 26 May 2023',
        since: 'Signed since then',
        none: 'Not let as a home',
      },
    },
    es_family: {
      title: 'Family living with you',
      info: 'With income up to €8,000. Children under 25, or disabled at any age.',
    },
    es_halves: {
      title: 'Does the other parent claim them too?',
      info: 'Parents who file apart each take half.',
    },
    es_mother: {
      title: 'Are you a mother insured since the birth?',
      info: 'Social security for at least 30 days, or a benefit when the child was born.',
    },
    es_large_family: {
      title: 'Large family title',
      options: {
        none: 'None',
        general: 'General',
        special: 'Special',
      },
    },
    it_region: {
      title: 'Region on 1 January',
    },
    it_town_rate: {
      title: 'Your town’s surcharge rate',
      info: '“Addizionale comunale”, on your payslip or the finance ministry’s site. Most towns take 0.8%.',
    },
    it_town_free: {
      title: 'Income your town leaves free',
      info: 'Below it the town takes nothing; above it, all of your income counts. 0 when there is no such limit.',
    },
    pension_as_pay: {
      title: 'Do you get a pension instead of pay?',
      info: 'Enter the pension as your salary.',
    },
    it_regime: {
      title: 'How is your business taxed?',
      info: 'Ordinary: on receipts less costs. The flat-rate scheme (regime forfettario) takes 15%, or 5% in a new business’s first five years.',
      options: {
        ordinary: 'Ordinary, as a profession',
        trade: 'Ordinary, as a shop or another trade',
        flat15: 'Flat rate, 15%',
        flat5: 'Flat rate, 5%',
      },
    },
    it_coefficient: {
      title: 'Profit share of your activity',
      info: 'The part of your receipts the flat-rate scheme taxes: 78% for professions, 40% for trade and food, 67% for most others.',
    },
    it_letting: {
      title: 'How is your rent taxed?',
      options: {
        flat: 'Flat tax (cedolare secca)',
        agreed: 'Flat tax, agreed rent',
        ordinary: 'With your other income',
      },
    },
    it_tenant: {
      title: 'Do you rent your main home?',
      info: 'Moved: an employee who moved over 100 km to another region in the last three years. Young: aged 20 to 30, in the first four years.',
      options: {
        none: 'No',
        free: 'Yes, at a free rent',
        agreed: 'Yes, at an agreed rent',
        moved: 'Yes, I moved for work',
        young: 'Yes, as a young tenant',
      },
    },
    it_tenant_rent: {
      title: 'Rent you pay in a year',
    },
    it_before_2025: {
      title: 'Which of these are from before 2025?',
      info: 'With an income above €75,000 they stay outside the limit on expenses. Renovation paid before 2025 gives half back for any home.',
      options: {
        mortgage: 'The loan for your home',
        insurance: 'Your life or accident insurance',
        renovation: 'What you paid for renovation',
      },
    },
    it_spouse: {
      title: 'Does your spouse earn €2,840.51 or less?',
    },
    it_family: {
      title: 'Family you support',
      info: 'Children with an income up to €4,000 to the age of 24, or up to €2,840.51 above it. A disabled child of 30 or older counts with those from 21 to 29. Parents live with you on little income. Relatives abroad count only for citizens of the EU or EEA.',
    },
    it_whole: {
      title: 'Do you claim the children in full?',
      info: 'Parents share them half and half, or the one with the higher income takes all.',
    },
    pt_place: {
      title: 'Where do you live?',
      options: {
        mainland: 'Mainland Portugal',
      },
    },
    pt_town_rate: {
      title: 'Your town’s share of the tax',
      info: 'Towns keep up to 5% and may give part of it back. The rate is on Portal das Finanças; 5% gives nothing back.',
    },
    pt_filing: {
      title: 'How do you file?',
      info: 'Couples may choose either way each year.',
      options: {
        single: 'Single',
        joint: 'Together with my spouse',
        separate: 'Married, separately',
      },
    },
    pt_age: {
      title: 'Your age on 1 January',
    },
    pt_jovem: {
      title: 'IRS Jovem',
      info: 'Up to 35, and not on your parents’ return. Count the years you had work income of your own. Not with the regimes for people who moved to Portugal.',
      options: {
        none: 'No',
        first: '1st year',
        second: '2nd to 4th year',
        fifth: '5th to 7th year',
        eighth: '8th to 10th year',
      },
    },
    pt_trade: {
      title: 'What does your business do?',
      options: {
        professions: 'A listed profession',
        services: 'Other services',
        sales: 'Sales, food or hotels',
      },
    },
    pt_started: {
      title: 'Year of your activity',
      options: {
        first: '1st',
        second: '2nd',
        later: '3rd or later',
      },
    },
    pt_lease: {
      title: 'What do you let?',
      options: {
        moderate: 'A home, up to €2,300 a month',
        usual: 'A home, other rent',
        five: 'A home, lease of 5 years or more',
        ten: 'A home, lease of 10 years or more',
        twenty: 'A home, lease of 20 years or more',
        other: 'Not a home',
      },
    },
    pt_disability: {
      title: 'Certified disability',
      options: {
        none: 'None or below 60%',
      },
    },
    pt_spouse_disability: {
      title: 'Your spouse’s certified disability',
      options: {
        none: 'None or below 60%',
      },
    },
    pt_family: {
      title: 'People in your household',
      info: 'Children up to 25 who earn no more than the minimum wage. Parents live with you on a minimum pension.',
    },
    pt_lone_parent: {
      title: 'Are you a single-parent household?',
    },
    id_method: {
      title: 'How is your business taxed?',
      info: 'Norma and the 0.5% tax are for sales up to Rp4.8 billion a year. Norma needs a notice to DJP by 31 March of the year itself. The 0.5% tax, on sales above Rp500 million, is for small shops and trades, not for professions.',
      options: {
        norma: 'Norma, a set profit share',
        books: 'Books, income less costs',
        final: 'Small business tax, 0.5%',
      },
    },
    id_norma: {
      title: 'Norma rate for your work',
      info: 'The profit share DJP sets by profession and city: 50% for most professions, about 30% for design and teaching.',
    },
    id_family: {
      title: 'People who depend on you on 1 January',
      info: 'Children, parents or parents-in-law without income, up to three. Brothers and sisters do not count.',
    },
    ph_job: {
      title: 'Your job',
      options: {
        private: 'Private company',
        government: 'Government',
        minimum: 'Paid the minimum wage',
      },
    },
    ph_regime: {
      title: 'How is your business taxed?',
      info: 'Chosen in the first quarter, for the whole year. Above ₱3 million of sales the 8% rate ends and the ordinary rates apply: then pick Itemised costs. With the other two, you also pay the 3% percentage tax each quarter unless you are VAT-registered. Homes let for up to ₱15,000 a month are free of it.',
      options: {
        eight: '8% of sales',
        standard: 'Standard deduction, 40% of sales',
        itemised: 'Itemised costs',
      },
    },
    pl_relief: {
      title: 'Is part of your pay free of tax?',
      info: 'Up to 85,528 zł of pay: under 26, for four years after moving back to Poland, with four or more children, or working past pension age without drawing a pension.',
      options: {
        none: 'No',
        youth: 'I am under 26',
        return: 'I moved back to Poland',
        large: 'I have four or more children',
        senior: 'I work past pension age',
      },
    },
    pl_commutes: {
      title: 'Do you live in another town than you work in?',
      info: 'Without an allowance for it from your employer.',
    },
    pl_several_jobs: { title: 'Do you have more than one job at the same time?' },
    pl_regime: {
      title: 'How is your business taxed?',
      options: {
        scale: 'On the scale, 12% and 32%',
        flat: 'Flat 19%',
        lump: 'Lump sum on revenue (ryczałt)',
      },
    },
    pl_lump_rate: {
      title: 'Your ryczałt rate',
      info: '8.5% for most services, 12% for IT, 3% for trade, up to 17% for professions.',
    },
    pl_disabled: {
      title: 'Do you, or someone you support, have a disability certificate?',
      info: 'Or a disability pension. You may claim for a spouse, parent, brother or sister who earns little. A child’s counts below.',
    },
    pl_filing: {
      title: 'How do you file?',
      info: 'With a business taxed at 19% or by ryczałt, neither joint return is open to you.',
      options: {
        single: 'On my own',
        joint: 'Together with my spouse',
        parent: 'As a single parent',
      },
    },
    pl_married: {
      title: 'Were you married all year?',
      info: 'With one child, the income of both of you decides the child relief.',
    },
    pl_children: {
      title: 'Children you claim the relief for',
      info: 'Under 18, or students under 25 who earn little. Parents share the relief as they like.',
    },
    se_town_rate: {
      title: 'Municipal tax rate',
      info: 'Your municipality and region together, for where you lived on 1 November the year before. The average is 32.38%.',
    },
    se_church_rate: {
      title: 'Church fee',
      info: 'About 1% for members of the Church of Sweden. Leave 0 if you are not a member.',
    },
    se_senior: {
      title: 'Were you born in 1959 or earlier?',
    },
    se_benefits: {
      title: 'Sickness, parental or unemployment benefit',
      info: 'What Försäkringskassan or your a-kassa paid you in the year, before tax.',
    },
    se_work_pension: {
      title: 'Does your employer pay into a pension for you?',
      info: 'Your own pension savings count only without one, or from the profit of a business.',
    },
    se_house_fee: {
      title: 'Property fee for your house',
      info: 'Your share of it, on your pre-filled return. Leave 0 for a flat.',
    },
    se_place: {
      title: 'Where do you live?',
      info: 'The burial fee is lower in Stockholm. Some northern and inland municipalities have a regional tax reduction: see Skatteverket’s list.',
      options: {
        elsewhere: 'Elsewhere in Sweden',
        stockholm: 'The municipality of Stockholm',
        north: 'A municipality with the reduction',
      },
    },
    no_resident: {
      title: 'Are you taxed as a resident?',
      info: 'Living in Norway for more than half the year usually counts. In the 25% PAYE scheme for foreign workers, pick No: there is nothing to file or claim.',
    },
    no_north: {
      title: 'Do you live in Finnmark or Nord-Troms?',
      info: 'On 1 January, in Finnmark, Karlsøy, Kvænangen, Kåfjord, Lyngen, Nordreisa, Skjervøy or Storfjord.',
    },
    no_drawn: {
      title: 'Were you drawn for the job deduction trial?',
      info: '“Arbeidsfradrag for unge”: some people born from 1991 to 2006 were drawn at random. Skatteetaten tells you.',
    },
    no_state_pension: {
      title: 'Do you draw a state old-age pension?',
      info: 'From Nav (alderspensjon), or a public servants’ AFP.',
    },
    no_family: {
      title: 'Children living with you',
    },
    no_halves: {
      title: 'Do you share the childcare deduction?',
      info: 'Parents who live together have one limit and split it in half unless they agree otherwise.',
    },
    dk_town_rate: {
      title: 'Municipal tax rate',
      info: 'On your forskudsopgørelse. The average is 25.05% in 2026.',
    },
    dk_church_rate: {
      title: 'Church tax rate',
      info: 'About 0.87% for members of the national church. Leave 0 if you are not a member.',
    },
    dk_letting: {
      title: 'What do you let?',
      info: 'For lets under four months, a set amount is free and 60% of the rest is taxed. A property you do not live in is taxed like a business; its loan interest goes under Interest on loans.',
      options: {
        platform: 'My home, through a platform',
        private: 'My home, on my own',
        other: 'A property I do not live in',
      },
    },
    dk_work_pension: {
      title: 'Pension paid through your job',
      info: 'Your own and your employer’s part for the year, on your payslip. It raises the deductions for work.',
    },
    dk_near_pension: {
      title: 'Do you reach pension age within 15 years?',
    },
    dk_born: {
      title: 'Year of birth',
      info: 'It decides the extra deduction for people close to pension age.',
      options: {
        other: 'Another year',
      },
    },
    dk_pensioner: {
      title: 'Are you a pensioner?',
      info: 'With folkepension, førtidspension, seniorpension or tidlig pension. A work or private pension alone does not count.',
    },
    dk_family: {
      title: 'Children',
    },
    dk_single_parent: {
      title: 'Do you get the extra child allowance for single parents?',
      info: '“Ekstra børnetilskud”, all year.',
    },
    tr_declared: {
      title: 'Do your wages go on a return?',
      info: 'With two or more employers, when all but one paid you more than 400,000 TL of taxable wages in 2026 (about 511,000 TL in 2027). Or when the total is above 5,300,000 TL (about 6,774,000 TL).',
    },
    tr_abroad: {
      title: 'Do you have income from abroad, or large dividends?',
      info: 'Then you file a return in March for them.',
    },
    tr_trade: {
      title: 'What is your business?',
      info: 'Leave out profit on the simple method (basit usul), and content or app income through the bank account that takes 15%: neither is taxed further.',
      options: { trader: 'A trade', freelance: 'A freelance profession' },
    },
    tr_disability: {
      title: 'Disability degree',
      info: 'Yours or that of someone you support, from an approved report: 80%, 60% or 40% loss of working capacity.',
      options: {
        none: 'None',
        first: 'First degree',
        second: 'Second degree',
        third: 'Third degree',
      },
    },
    tr_young: {
      title: 'Is this your first business, begun before 29 and in the last three years?',
      info: 'Then a set part of its profit is free of tax each year.',
    },
    tr_letting: {
      title: 'Which costs do you take off your rent?',
      info: 'Choosing the flat fifteen percent binds you for two years. The interest on a loan for a home you let does not count as a cost.',
      options: {
        flat: 'Flat 15%',
        actual: 'Actual costs',
      },
    },
    tr_punctual: {
      title: 'Have you filed and paid on time for three years?',
      info: 'Then five percent comes off the tax on your business.',
    },
    ua_trade: {
      title: 'How is your business taxed?',
      info: 'Social contributions (ЄСВ) are paid apart and not counted here. For groups 1 and 2, the most a council may ask is used.',
      options: {
        group3: 'Single tax, group 3 (5% and a 1% levy)',
        group3vat: 'Single tax, group 3 with VAT (3% and a 1% levy)',
        group2: 'Single tax, group 2 (a fixed sum)',
        group1: 'Single tax, group 1 (a fixed sum)',
        general: 'General system',
        professional: 'Independent profession',
      },
    },
    ua_abroad: {
      title: 'Do you have income from abroad?',
      info: 'Then you have to file by 30 April.',
    },
    ua_work: {
      title: 'What pays your salary?',
      info: 'Pay for service (грошове забезпечення) gives no tax rebate.',
      options: {
        job: 'An employer',
        military: 'Military service',
        police: 'Police or rescue service',
      },
    },
    ua_displaced: {
      title: 'Are you displaced, a combatant or disabled by the war?',
      info: 'Then rent counts, when neither you nor your spouse, parents or children own a home outside occupied territory or get housing payments.',
    },
    ua_family: {
      title: 'Life insurance for your family',
    },
    br_senior: {
      title: 'Are you 65 or older with a pension?',
      info: 'Part of the pension is then free of tax, from the month you turned 65.',
    },
    br_joint: {
      title: 'Do you file one return with your spouse?',
      info: 'Both incomes go on one table, so two returns mostly cost less.',
    },
    br_family: {
      title: 'People you support',
      info: 'Children up to 21, or 24 while studying, and parents with little income. Each on one return only.',
    },
    mx_letting: {
      title: 'Which costs do you take off your rent?',
      options: {
        blind: 'A flat 35%, without receipts',
        actual: 'Actual costs, with invoices',
      },
    },
    mx_pupils: {
      title: 'Pupils in private school',
      info: 'You, a spouse, parents, children or grandchildren who earn less than one yearly UMA (42,794.64 pesos in 2026).',
    },
    mx_family: {
      title: 'Family whose costs you pay',
    },
    in_regime: {
      title: 'Tax regime',
      info: 'The new regime is the standard one and allows almost no claims. The old one is picked in a return filed on time. With a business it then stays, and can be left only once.',
      options: {
        best: 'Whichever costs less',
        new: 'New regime',
        old: 'Old regime',
      },
    },
    in_age: {
      title: 'Your age on 31 March',
    },
    in_trade: {
      title: 'How is your business taxed?',
      info: 'A small business may take a set share of its receipts as profit, without books: professions up to ₹50 lakh, others up to ₹2 crore, or ₹75 lakh and ₹3 crore with at most 5% in cash. The professions are law, medicine, engineering, architecture, accounts, technical consulting, interior design, IT, company secretary and film. Commission and agency work needs books.',
      options: {
        profession: 'Profession, 50% of receipts',
        online: 'Trade paid by bank, 6%',
        cash: 'Trade paid in cash, 8%',
        books: 'Books, receipts less costs',
      },
    },
    in_disability: {
      title: 'Do you have a disability certificate?',
      options: {
        none: 'No',
        some: '40% or more',
        severe: '80% or more',
      },
    },
    in_dependant: {
      title: 'Do you support someone with a disability?',
      options: {
        none: 'No',
        some: '40% or more',
        severe: '80% or more',
      },
    },
    in_senior_spouse: {
      title: 'Is your spouse 60 or older?',
    },
    in_senior_parents: {
      title: 'Is one of your parents 60 or older?',
    },
    in_basic: {
      title: 'Basic pay and dearness allowance',
      info: 'For the year, on your payslip. At 0, half of your salary is used.',
    },
    in_hra: {
      title: 'House rent allowance (HRA)',
      info: 'What your pay holds for the year. Leave 0 without one: rent then counts under another rule.',
    },
    in_metro: {
      title: 'Do you rent in one of the eight big cities?',
      info: 'Mumbai, Delhi, Kolkata, Chennai, Hyderabad, Pune, Ahmedabad or Bengaluru.',
    },
    in_government: {
      title: 'Do you work for the government?',
    },
    cn_trade: {
      title: 'What kind of business income?',
      info: 'Fees for services (劳务报酬) are settled with your pay. A sole trader (个体工商户) has a return of its own, at half the tax for now; a partner or the owner of a sole-owner firm pays twice what is shown.',
      options: {
        fees: 'Fees for services',
        trader: 'A sole trader (个体工商户)',
      },
    },
    cn_rent: {
      title: 'Do you rent in the city you work in?',
      info: 'Neither you nor your spouse owns a home there, and neither claims a home loan this year. The city decides the amount.',
      options: {
        none: 'No',
        big: 'Municipality, provincial capital or Shenzhen-type city',
        middle: 'Other city with over a million registered residents',
        small: 'Smaller city',
      },
    },
    cn_loan: {
      title: 'Do you repay a first-home loan?',
      info: 'For 240 months at most, on one home in a lifetime. Half each when you both bought before you married.',
      options: {
        none: 'No',
        full: 'Yes, I claim it in full',
        half: 'Yes, we claim half each',
      },
    },
    cn_study: {
      title: 'Are you studying?',
      info: 'A degree course counts for 48 months at most, a certificate in the year it is issued.',
      options: {
        none: 'No',
        degree: 'A degree course',
        certificate: 'A professional certificate',
        both: 'Both',
      },
    },
    cn_let: {
      title: 'What do you let?',
      options: { home: 'A home', shop: 'A shop, office or parking space' },
    },
    cn_months: {
      title: 'Months that do not count in {{year}}',
      info: 'Each amount runs by the month: rent from the start of the lease, a loan from the first repayment, a child from birth, a parent from the month of turning 60. Leave 0 for a whole year.',
    },
    cn_children: {
      title: 'Children, from birth to the end of full-time study',
      info: 'A doctorate included. One parent claims all of it, or each half.',
    },
    cn_elders: {
      title: 'Is one of your parents 60 or older?',
    },
    cn_siblings_question: {
      title: 'Who else supports them?',
      info: 'Shared equally here. You may agree on other shares, up to ¥1,500 a month each.',
    },
    nz_supported: {
      title: 'Did you get a benefit or NZ Super, or either of you Working for Families?',
      info: 'A veteran’s pension counts like NZ Super. Then the independent earner credit does not apply. Working for Families itself is not worked out here.',
    },
    nz_childcare: {
      title: 'Do you pay for childcare for a child of 5 or younger?',
      info: 'At a licensed early childhood centre or kōhanga reo.',
    },
    nz_partner_income: {
      title: 'Your partner’s yearly income',
      info: 'FamilyBoost looks at what the household earns. 0 for none.',
    },
    jp_single_parent: {
      title: 'Do you support a child on your own?',
      info: 'A child of any age with an income up to ¥620,000, and no partner you live with as a couple.',
    },
    au_pension: {
      title: 'Do you get the Age Pension?',
      info: 'You qualify when only your income or assets keep you from getting it. It decides the seniors offset and the health insurance rebate.',
      options: {
        paid: 'Yes, I am paid it',
        qualify: 'No, but I qualify',
        no: 'No, and I do not qualify',
      },
    },
    au_partner_senior: {
      title: 'Does your partner qualify for the Age Pension too?',
      info: 'What your partner does not use of the seniors offset then passes to you.',
    },
    es_loyal_giver: {
      title: 'Did you give the same bodies as much in each of the last two years?',
      info: 'Then 45% of a gift above €250 comes off your tax, not 40%.',
    },
    es_disability: {
      title: 'Do you have a disability certificate?',
      options: {
        none: 'No',
        some: '33% to 64%',
        help: '33% to 64%, and I need help',
        severe: '65% or more',
      },
    },
    es_spouse_age: {
      title: 'Your spouse’s age on 31 December',
    },
    es_spouse_disability: {
      title: 'Does your spouse have a disability certificate?',
      options: {
        none: 'No',
        some: '33% to 64%',
        help: '33% to 64%, with help needed',
        severe: '65% or more',
      },
    },
    es_disabled_family: {
      title: 'Do any of them have a disability?',
    },
    no_drawing: {
      title: 'How much of it do you draw?',
      info: 'Your uttaksgrad with Nav.',
    },
    us_spouse_age: {
      title: 'Your spouse’s age on 31 December',
    },
    id_marital: {
      title: 'Marital status on 1 January',
      info: 'A wife with one employer keeps her own final tax. Her income is added when she has a business or several employers. When you each file a return, for separate property (PH) or by a wife’s choice (MT), one tax on both incomes is shared by income.',
      options: {
        single: 'Single',
        apart: 'Married, my spouse’s income is not added',
        wife: 'Married woman, on my own pay',
        added: 'Married, both incomes on one return',
        split: 'Married, and we each file a return',
      },
    },
    id_spouse_net: {
      title: 'Your spouse’s net income for the year',
      info: 'After job expense and pension contributions, as on their own return.',
    },
    id_spouse_pay: {
      title: 'Is the other income from a job?',
      info: 'Pick No for a business, and enter its profit.',
    },
    id_borne: {
      title: 'Does the State pay the tax on your pay?',
      info: 'PPh 21 DTP, in 2026: textiles, clothing, shoes, leather, furniture and tourism, for pay up to Rp10 million a month.',
    },
    se_born_1959: {
      title: 'Were you born in 1959?',
      info: 'Then your business pays the full contributions in 2026. Pick No if you drew your whole state pension all year.',
    },
    tr_high_income: {
      title: 'Is your whole income above the limit for tax-free rent?',
      info: '1,500,000 TL before tax in 2026, about 1,917,000 TL in 2027. Wages, interest and pensions count too.',
    },
    vn_trade: {
      title: 'What does your business do?',
      options: {
        services: 'Services',
        goods: 'Selling goods',
        production: 'Production or transport',
        digital: 'Digital content, hiring out things, agent’s commission',
        other: 'Something else',
      },
    },
    ca_oas: {
      title: 'Old age security you received',
      info: 'Box 18 of your T4A(OAS). Enter it under other income too. A net income above $95,323 in 2026, or $97,801 in 2027, pays part of it back.',
    },
    ie_spouse_65: {
      title: 'Is your spouse 65 or older?',
    },
    ie_bereaved: {
      title: 'When were you widowed?',
      info: 'A parent gets an extra credit for the five years after.',
      options: {
        longer: 'More than five years ago',
        same: 'In {{year}}',
        one: 'The year before',
        two: 'Two years before',
        three: 'Three years before',
        four: 'Four years before',
        five: 'Five years before',
      },
    },
    it_bonus_paid: {
      title: 'Did your employer add the bonuses for lower pay?',
      info: '“Trattamento integrativo” and “somma aggiuntiva” on your payslip. Domestic staff, whose employer does not withhold tax, get them through the return.',
    },
    ie_welfare: {
      title: 'State pension or other taxed welfare',
      info: 'For the year. It is taxed, but free of USC and PRSI.',
    },
    ie_part_time: {
      title: 'Are all those courses part-time?',
    },
  },
  options: {
    single: 'Single',
    married: 'Married',
    divorced: 'Divorced',
    widowed: 'Widowed',
    salary: 'Salary',
    business: 'Business or freelance',
    rental: 'Rental',
    investment: 'Dividends & interest',
  },
  counts: {
    child_under: 'Under {{age}}',
    child_between: '{{from}} to {{to}}',
    child_disabled: 'With a disability',
    hk_children_older: 'Older children',
    hk_children_young: 'Born this tax year or the one before',
    hk_parents60_home: 'Parents 60 or older, living with you',
    hk_parents60: 'Parents 60 or older, living elsewhere',
    hk_parents55_home: 'Parents 55 to 59, living with you',
    hk_parents55: 'Parents 55 to 59, living elsewhere',
    hk_siblings: 'Unmarried brothers and sisters',
    hk_care_homes: 'Parents in a care home you pay for',
    hk_disabled_dependants: 'Of all these, with a disability',
    hk_insured: 'People insured',
    dependants: 'Dependants',
    kr_children_older: 'Born by 2016',
    kr_children_younger: 'Born from 2017',
    kr_newborns: 'Born or adopted this tax year',
    kr_parents: 'Parents, brothers or sisters, 60 or older',
    kr_seniors: 'Of all these and you, 70 or older',
    kr_disabled: 'Of all these and you, with a disability or serious illness',
    kr_university: 'Family in university, whatever they earn',
    th_children_first: 'Children',
    th_children_later: 'Second child or later, born from 2018',
    th_parents: 'Parents',
    th_disabled_people: 'Disabled people in your care',
    jp_elders: '70 or older',
    jp_elders_home: 'Parents 70 or older, living with you',
    jp_disabled: 'With a disability',
    jp_severe: 'With a severe disability',
    jp_severe_home: 'Severe, a relative living with you',
    tw_preschool: 'Your children, 6 or under',
    tw_minors: 'Your children, 7 to 17',
    tw_students: 'Children at university',
    tw_others: 'Parents and other dependants',
    tw_over70: 'Of your parents and grandparents, 70 or older',
    tw_disabled: 'Of all these and you, with a disability card',
    tw_in_care: 'Of all these and you, needing long-term care',
    gb_children: 'Children',
    ie_courses: 'Third-level courses you pay fees for',
    ie_incapacitated: 'Children who are permanently incapacitated',
    ie_relatives: 'Relatives you maintain',
    ie_insured_children: 'Children on a health policy your employer pays',
    ie_blind: 'You or your spouse, blind',
    us_in_care: 'Children under 13, or disabled, in day care',
    us_dependents: 'Other dependents',
    us_students: 'Students in their first four years of college',
    us_blind: 'You or your spouse, blind',
    au_children: 'Dependent children',
    au_uncovered: 'Months without private hospital cover',
    ca_disabled_children: 'Of these, with the disability tax credit',
    de_children: 'Children you get child benefit for',
    de_under_14: 'Of these, under 14',
    de_students: 'Adult children in training, living away',
    de_relatives: 'Relatives in need you give money to',
    fr_children: 'Children living with you',
    fr_shared: 'Children in shared custody',
    fr_under_6: 'Of all these, under 6 on 1 January',
    fr_disabled: 'You or anyone at home with a disability card',
    fr_elders: 'You or your spouse, over 65 or disabled',
    fr_adults: 'Adult children you support, not on your return',
    es_children: 'Children',
    es_under_3: 'Of these, under 3',
    es_parents_65: 'Parents of 65 to 74',
    es_parents_75: 'Parents of 75 or older',
    es_disabled_children: 'Children, 33% to 64%',
    es_severe_children: 'Children, 65% or more',
    es_disabled_parents: 'Parents, 33% to 64%',
    es_severe_parents: 'Parents, 65% or more',
    it_parents: 'Parents or grandparents living with you',
    pt_shared: 'Children of these who live half the time with the other parent',
    pt_parents: 'Parents or grandparents living with you',
    pt_disabled_family: 'Of all these, with a disability of 60% or more',
    pl_children: 'Children',
    no_special: '12 or older, needing special care',
    dk_supported: 'Children living elsewhere you pay support for',
    ua_insured: 'Your spouse, parents or children whose life insurance or pension you pay',
    br_pupils: 'You and dependants whose school fees you pay, also by court order',
    mx_kindergarten: 'Preescolar',
    mx_primary: 'Primaria',
    mx_secondary: 'Secundaria',
    mx_technical: 'Profesional técnico',
    mx_high: 'Bachillerato',
    mx_relatives: 'A spouse, parents, grandparents, children or grandchildren with little income',
    cn_whole: 'Claimed by me in full',
    cn_shared: 'Shared half and half',
    cn_siblings: 'Brothers and sisters',
    cn_months_home: 'Without the rent or loan',
    cn_months_study: 'Without the degree course',
    cn_months_child: 'Before a child was born',
    cn_months_elder: 'Before your parent turned 60',
    ca_infirm:
      'Grown relatives on a low income who depend on you because of an illness or disability',
  },

  groups: {
    kr_retirement: {
      title: 'Pension savings & IRP',
      allowed: 'Your own payments into a pension savings account or IRP',
      not_allowed: 'Your employer’s share\nAn account of your spouse’s',
    },
    th_retirement: {
      title: 'Retirement savings',
      allowed:
        'Provident fund, GPF, RMF and the National Savings Fund\nAnnuity insurance uses what they leave',
      not_allowed: 'Your employer’s contributions\nThai ESG, which has its own limit',
    },
    th_life: {
      title: 'Life & health insurance',
      allowed: 'Your life insurance, with health insurance inside the same limit',
      not_allowed: 'Policies on children\nMedical bills',
    },
    mx_general: {
      title: 'General limit',
      allowed:
        'Medical costs, glasses, health insurance, mortgage interest, school bus, funerals and donations share it',
      not_allowed:
        'Tuition, retirement savings and costs of a disability, which have limits of their own',
    },
    tr_schooling: {
      title: 'Education & health',
      allowed: 'Both share a tenth of the income on your return',
      not_allowed: 'Insurance premiums, which have a limit of their own',
    },
  },

  lines: {
    hk_basic: { title: 'Basic allowance', allowed: 'Everyone taxed on a Hong Kong salary' },
    hk_married: {
      title: 'Married allowance',
      allowed: 'A spouse with no salary\nCouples assessed together',
    },
    hk_child: {
      title: 'Child allowance',
      allowed:
        'Unmarried children under 18\nUp to 24 in full-time education\nTwice the amount in the first two tax years',
    },
    hk_single_parent: {
      title: 'Single parent allowance',
      allowed: 'Sole or main care of a child you claim for',
    },
    hk_parent: {
      title: 'Parents and grandparents',
      allowed: 'Living in Hong Kong, aged 55 or older\nTwice the amount when they live with you',
    },
    hk_sibling: {
      title: 'Brothers and sisters',
      allowed: 'Unmarried and mainly in your care, by a child’s age rules',
    },
    hk_disabled: {
      title: 'Personal disability allowance',
      allowed: 'Anyone eligible for the Disability Allowance',
    },
    hk_disabled_dependant: {
      title: 'Disabled dependants',
      allowed: 'Family you claim for who are eligible for the Disability Allowance',
    },
    hk_education: {
      title: 'Self-education',
      allowed:
        'Tuition for a work-related course at a recognised provider\nExam fees for a work qualification',
      not_allowed: 'Hobby classes and private tutors\nFees your employer or a fund paid back',
    },
    hk_rent: {
      title: 'Rent',
      allowed:
        'Rent for your main home under a stamped tenancy\nManagement fees included in the rent',
      not_allowed: 'Public housing\nA landlord who is family, or your own company',
    },
    hk_home_loan: {
      title: 'Home loan interest',
      allowed: 'Your share of the interest on the home you live in\nFor 20 tax years in all',
      not_allowed: 'Repayments of the loan itself\nInterest from before you moved in',
    },
    hk_mpf: {
      title: 'MPF contributions',
      allowed: 'Your own compulsory 5%\nORSO contributions up to the same amount',
      not_allowed: 'Your employer’s 5%\nOrdinary voluntary contributions',
    },
    hk_vhis: {
      title: 'Voluntary health insurance (VHIS)',
      allowed:
        'Premiums for a certified VHIS plan\nPlans for your spouse, children, parents or siblings',
      not_allowed:
        'Medical cover that is not a certified VHIS plan\nThe life insurance part of a policy',
    },
    hk_annuity: {
      title: 'Annuity & MPF voluntary contributions',
      allowed: 'Payments into your own TVC account\nPremiums for a certified deferred annuity',
      not_allowed: 'Ordinary MPF voluntary contributions\nAnnuities that are not certified',
    },
    hk_care_home: {
      title: 'Care home for parents',
      allowed: 'Room, meals and nursing at a licensed Hong Kong care home',
      not_allowed:
        'Medical bills charged through the home\nA parent you also claim the allowance for',
    },
    hk_fertility: {
      title: 'Fertility treatment',
      allowed:
        'IVF and related tests and medicine at a licensed Hong Kong centre, with its signed proof',
      not_allowed: 'Treatment outside Hong Kong\nFreezing eggs without a medical reason',
    },
    hk_work_costs: {
      title: 'Costs of your job',
      allowed: 'One professional body’s fee your job requires\nLaundry of a uniform you must wear',
      not_allowed: 'Travel to and from work\nAnything your employer pays back',
    },
    hk_let_interest: {
      title: 'Loan interest on a let home',
      allowed: 'Interest on the loan that bought the home you let',
      not_allowed: 'Months it was empty or you lived there\nRepayments of the loan itself',
    },
    hk_rental_expense: {
      title: 'Rates and lost rent',
      allowed: 'Rates you paid as the owner\nRent you can no longer collect',
      not_allowed: 'Repairs and management fees: a fifth of the rent is taken off for these',
    },
    hk_donations: {
      title: 'Donations',
      allowed: 'Money given to charities on the IRD’s list, or to the government for charity',
      not_allowed: 'Raffle, show and bazaar tickets\nGifts under HK$100 in the whole year',
    },
    vn_self: {
      title: 'Your own deduction',
      allowed: 'Every resident with pay, for the full year',
    },
    vn_dependants: {
      title: 'Dependants',
      allowed: 'Each registered dependant, for the full year',
    },
    vn_insurance: {
      title: 'Compulsory insurance',
      allowed: 'Social, health and unemployment insurance taken from your pay',
      not_allowed: 'Your employer’s share',
    },
    vn_medical: {
      title: 'Medical costs',
      allowed:
        'Treatment in Vietnam on the health insurance list, for you or a dependant\nThe invoice and the hospital’s list of costs',
      not_allowed:
        'Treatment outside that list, or abroad\nWhat insurance or your employer paid\nA return your employer settles',
    },
    vn_tuition: {
      title: 'Tuition',
      allowed:
        'Fees from preschool to university, or a vocational course\nFor you or a dependant, with an invoice',
      not_allowed: 'Schools abroad and costs that are not tuition\nA return your employer settles',
    },
    vn_pension_life: {
      title: 'Pension & life insurance',
      allowed:
        'Voluntary pension policies and life insurance premiums\nWhat your employer pays into them for you counts in the limit',
      not_allowed: 'Health cover and savings products',
    },
    vn_voluntary_insurance: {
      title: 'Voluntary public insurance',
      allowed:
        'Voluntary social or health insurance you buy yourself\nLiability insurance your profession requires',
      not_allowed: 'Private health insurance\nThe part the state pays',
    },
    vn_charity: {
      title: 'Donations',
      allowed:
        'State-recognised charity and study funds\nHomes for children, disabled or elderly people',
      not_allowed: 'Money given straight to a person',
    },
    vn_hardship: {
      title: 'Disaster & serious illness',
      allowed:
        'Repairs after a fire, flood or accident\nTreatment of a listed serious illness, once the tax office agrees',
      not_allowed: 'Costs also claimed as medical costs\nWhat insurance covered',
    },
    kr_employment: {
      title: 'Employment deduction',
      allowed: 'Everyone with wages, by a scale of pay',
    },
    kr_people: {
      title: 'You and your family',
      allowed:
        'You, a spouse, parents and children with little income\nMore for 70 or older, a disability, or a single parent',
    },
    kr_family_credit: {
      title: 'Children & marriage',
      allowed:
        'Children born by 2016\nA birth, adoption or marriage in the year, where the law gives one',
    },
    kr_pension: {
      title: 'National pension',
      allowed: 'Your own share, on your pay certificate',
      not_allowed: 'Your employer’s share',
    },
    kr_social: {
      title: 'Health & employment insurance',
      allowed: 'Your own share of health, long-term care and employment insurance',
      not_allowed: 'Your employer’s share',
    },
    kr_credit_card: {
      title: 'Credit card',
      allowed:
        'Everyday spending above a quarter of your pay\nYour spouse’s, parents’ and children’s cards, if they earn little\nFrom 2027, bus and train fares too',
      not_allowed:
        'Utilities, taxes and new cars\nSchool fees, spending abroad, or a brother’s or sister’s card',
    },
    kr_debit_card: {
      title: 'Debit card & cash receipts',
      allowed:
        'Debit cards and cash with a cash receipt (현금영수증)\nFrom 2027, bus and train fares too',
      not_allowed: 'Utilities, taxes and new cars\nWhat you already count as rent or insurance',
    },
    kr_culture: {
      title: 'Culture & sport',
      allowed: 'Books, films, shows and museums\nGym and pool entry',
      not_allowed:
        'Classes and personal training\nBooks bought on a card already counted above\nThe higher rate in 2026, for pay above ₩70 million',
    },
    kr_market: {
      title: 'Traditional markets',
      allowed: 'Purchases at a registered traditional market',
      not_allowed: 'Supermarkets and online shops',
    },
    kr_transport: {
      title: 'Public transport',
      allowed: 'Buses, underground and trains',
      not_allowed: 'Taxis and flights',
    },
    kr_housing_savings: {
      title: 'Housing subscription savings',
      allowed: 'Deposits into a 주택청약종합저축 account',
      not_allowed:
        'An account closed early\nA household that owns a home, or pay above ₩70 million',
    },
    kr_jeonse: {
      title: 'Jeonse loan',
      allowed: 'Repayments and interest on a loan for your deposit',
      not_allowed: 'A loan taken more than three months after moving in',
    },
    kr_mortgage: {
      title: 'Mortgage interest',
      allowed: 'Interest on your own loan for your only home',
      not_allowed:
        'Repayments of the loan itself\nA second home, or a home above the price limit\nFrom 2027, a new loan on a home you do not live in',
    },
    kr_rent: {
      title: 'Monthly rent',
      allowed:
        'Rent for a flat, officetel or goshiwon where you are registered\nTransfers and the lease as proof\nFrom 2027 young employees get 17%, not counted here',
      not_allowed:
        'The deposit\nPay above ₩80 million, or income of every kind above ₩70 million\nA home above 85 m² with an official price above ₩400 million\nRent counted as card spending',
    },
    kr_umbrella: {
      title: 'Yellow Umbrella',
      allowed: 'Payments into 노란우산 by the self-employed',
      not_allowed: 'Payments for someone else',
    },
    kr_growth_fund: {
      title: 'National growth fund',
      allowed: 'Payments into the 국민성장펀드 account since May 2026',
      not_allowed:
        'Money taken out within three years\nAnyone with over ₩20 million of interest and dividends in one of the last three years',
    },
    kr_medical_self: {
      title: 'Medical: you, 65+, small children',
      allowed:
        'Hospital and medicine for you, anyone 65 or older, children under 6 on 1 January, or a disabled relative\nGlasses, and a postnatal centre, up to their limits',
      not_allowed: 'What insurance paid back\nCosmetic surgery and supplements',
    },
    kr_medical_family: {
      title: 'Medical: rest of the family',
      allowed: 'Hospital and medicine for a spouse, children and others you support',
      not_allowed: 'What insurance paid back\nCosmetic surgery and supplements',
    },
    kr_fertility: {
      title: 'Fertility treatment',
      allowed: 'Treatment and prescribed medicine for infertility',
      not_allowed: 'Costs a public programme paid',
    },
    kr_education_self: {
      title: 'Your own education',
      allowed:
        'University, graduate school and recognised job training\nRepayments of your own student loan',
      not_allowed: 'Language and hobby classes\nWhat your employer paid',
    },
    kr_education_school: {
      title: 'School & preschool',
      allowed:
        'Fees, meals and uniforms, up to a limit for each child\nPreschool, and arts or sport classes for the youngest',
      not_allowed: 'Private academies for pupils',
    },
    kr_education_university: {
      title: 'University fees for family',
      allowed: 'Tuition for a child, spouse, brother or sister, whatever they earn',
      not_allowed:
        'Graduate school for the family\nWhat a scholarship or the student’s own loan paid',
    },
    kr_insurance: {
      title: 'Insurance',
      allowed: 'Life, accident and car insurance for you or a dependant',
      not_allowed: 'Savings policies\nPolicies on someone who is not a dependant',
    },
    kr_pension_savings: {
      title: 'Pension savings',
      allowed: 'Your payments into a 연금저축 account',
      not_allowed: 'A spouse’s account',
    },
    kr_irp: {
      title: 'Retirement account (IRP)',
      allowed:
        'Your own payments into an IRP or DC plan\nFrom 2027 young employees get 15%, not counted here',
      not_allowed: 'Your employer’s share',
    },
    kr_donations: {
      title: 'Donations',
      allowed: 'Registered charities and union dues',
      not_allowed: 'Clan groups and school reunions',
    },
    kr_hometown: {
      title: 'Hometown donation',
      allowed:
        'Your own gift to a town other than where you live\nFrom 2027 gifts to some regions give more, not counted here',
      not_allowed: 'A gift in someone else’s name',
    },
    kr_political: {
      title: 'Political donation',
      allowed: 'Your own gift to a party or its supporters’ fund',
      not_allowed: 'A company’s gift',
    },
    th_expenses: {
      title: 'Costs of employment',
      allowed: 'Pay and freelance fees: half of them, up to a limit',
    },
    th_senior: {
      title: '65 or older, or disabled',
      allowed: 'Taken off your income first',
    },
    th_self: {
      title: 'Personal allowance',
      allowed: 'Everyone who files',
    },
    th_spouse: {
      title: 'Spouse',
      allowed: 'A legal spouse with no income, or on a joint return',
    },
    th_children: {
      title: 'Children',
      allowed: 'More for a second child or later, born from 2018',
    },
    th_parents: {
      title: 'Parents',
      allowed: 'Aged 60 or older with little income, once per parent',
    },
    th_disabled: {
      title: 'Disabled dependants',
      allowed: 'People whose disability card names you as carer',
    },
    th_social: {
      title: 'Social security',
      allowed: 'Your own section 33, 39 or 40 contributions',
      not_allowed: 'Your employer’s share',
    },
    th_provident_fund: {
      title: 'Provident fund',
      allowed: 'Your own payments into a provident fund or a private teachers’ fund',
      not_allowed: 'Your employer’s contributions',
    },
    th_life: {
      title: 'Life insurance',
      allowed: 'Thai policies of ten years or longer',
      not_allowed: 'Riders\nPolicies that pay back over a fifth of the premium each year',
    },
    th_health: {
      title: 'Health insurance',
      allowed: 'Your own health policy',
      not_allowed: 'Medical bills\nA spouse’s or child’s policy',
    },
    th_parents_health: {
      title: 'Parents’ health insurance',
      allowed:
        'Health policies for parents with little income\nOne limit for all of them, shared with brothers and sisters who pay',
      not_allowed: 'Your spouse’s parents, when your spouse has income',
    },
    th_rmf: {
      title: 'RMF',
      allowed: 'Units bought this year, held five years and until you are 55',
      not_allowed: 'Units moved over from a provident fund',
    },
    th_annuity: {
      title: 'Annuity insurance',
      allowed:
        'Annuity policies of ten years or longer that pay from age 55\nThey first use up any room left under life insurance',
      not_allowed: 'Ordinary life insurance',
    },
    th_nsf: {
      title: 'National Savings Fund',
      allowed: 'Your own payments into กอช.',
      not_allowed: 'The state’s contributions',
    },
    th_thai_esg: {
      title: 'Thai ESG',
      allowed: 'Units bought by 31 December and held for the years required',
      not_allowed: 'SSF and ordinary funds',
    },
    th_mortgage: {
      title: 'Home loan interest',
      allowed: 'Interest on a loan secured on the home you live in\nShared equally by co-borrowers',
      not_allowed: 'Repayments of the loan itself',
    },
    th_maternity: {
      title: 'Antenatal care & birth',
      allowed: 'Check-ups, medicine and the birth, with receipts',
      not_allowed: 'What social security or insurance paid',
    },
    th_solar: {
      title: 'Rooftop solar',
      allowed: 'One grid-connected system up to 10 kW at home, with an e-Tax invoice',
      not_allowed: 'Off-grid systems\nPaper invoices',
    },
    th_flood_home: {
      title: 'Flood repairs: home',
      allowed: 'Repairs and materials after a flood from 15 May, in a declared disaster area',
      not_allowed: 'Furniture and appliances that are not fixed\nDamage outside a declared area',
    },
    th_flood_car: {
      title: 'Flood repairs: car',
      allowed:
        'Repairs of a car or motorcycle after a flood from 15 May, in a declared disaster area',
      not_allowed: 'Damage outside a declared area',
    },
    th_new_home: {
      title: 'Building a new home',
      allowed:
        'What you paid a VAT-registered builder from 9 April 2024 to 31 December 2025, in the year the house is finished\nOnly whole millions count',
      not_allowed:
        'Anything paid since January 2026\nWork begun outside those dates, and renovation',
    },
    th_art: {
      title: 'Thai art',
      allowed: 'Visual art by national, Silpathorn or registered artists, with a tax invoice',
      not_allowed: 'Work by other artists, and souvenirs',
    },
    th_political: {
      title: 'Political party donation',
      allowed: 'Gifts by Thai nationals to a registered party\nFrom 2027 only through e-Donation',
      not_allowed: 'Gifts from a company',
    },
    th_donations_double: {
      title: 'Donations that count double',
      allowed:
        'Schools, universities, state hospitals, sports bodies and listed foundations\nOnly through e-Donation',
      not_allowed: 'A gift you already count below',
    },
    th_donations: {
      title: 'Other donations',
      allowed: 'Temples, foundations and charities, through e-Donation',
      not_allowed:
        'Paper receipts from them since January 2026\nA spouse’s gifts, when your spouse has no income',
    },
    jp_employment: {
      title: 'Employment deduction',
      allowed: 'Everyone with pay, by a scale',
    },
    jp_basic: {
      title: 'Basic deduction',
      allowed: 'Everyone, less as income rises',
    },
    jp_spouse: {
      title: 'Spouse',
      allowed: 'A legal spouse with little pay, while your own income is ¥10 million or less',
    },
    jp_relatives: {
      title: 'Dependants',
      allowed: 'Relatives of 16 or older with little income\nMore from 19 to 22, and from 70',
    },
    jp_disability: {
      title: 'Disability',
      allowed:
        'You, or a spouse or relative you support who earns up to ¥1.36 million\nA disability certificate, or the municipality’s recognition from 65',
    },
    jp_alone: {
      title: 'Single parent or widow',
      allowed: 'Raising a child alone, or a widow, with income up to ¥5 million',
    },
    jp_working_student: {
      title: 'Working student',
      allowed: 'Students with a small income of their own',
    },
    jp_social: {
      title: 'Social insurance',
      allowed:
        'Pension, health, care and employment insurance you paid\nYour family’s too, if you paid it',
      not_allowed: 'Premiums taken from a relative’s pension',
    },
    jp_ideco: {
      title: 'iDeCo',
      allowed: 'Your own payments debited in the calendar year',
      not_allowed:
        'Payments into a spouse’s iDeCo\nYour employer’s contributions, which also lower your own limit',
    },
    jp_mutual_aid: {
      title: 'Small business mutual aid',
      allowed: 'Your own payments into 小規模企業共済',
      not_allowed: 'Payments for someone else',
    },
    jp_life: {
      title: 'Life insurance',
      allowed: 'Premiums on the insurer’s certificate, contracts from 2012',
      not_allowed: 'Policy dividends you received\nSavings policies under five years',
    },
    jp_life_medical: {
      title: 'Medical & care insurance',
      allowed: 'Hospital, cancer and care policies, contracts from 2012',
      not_allowed: 'Public health insurance, which goes above',
    },
    jp_life_pension: {
      title: 'Private pension insurance',
      allowed: 'Policies with the pension rider (税制適格特約)',
      not_allowed: 'Variable annuities without the rider',
    },
    jp_earthquake: {
      title: 'Earthquake insurance',
      allowed: 'Cover for the home you live in and your belongings',
      not_allowed: 'The fire insurance part',
    },
    jp_medical: {
      title: 'Medical expenses',
      allowed:
        'Treatment, prescribed medicine and dental care for the family you live with\nTrain or bus to the hospital',
      not_allowed: 'Check-ups and vitamins\nPetrol and parking',
    },
    jp_self_medication: {
      title: 'Self-medication',
      allowed: 'Medicines marked for this scheme, from a pharmacy',
      not_allowed:
        'Together with medical expenses: only one of them counts\nA year without a check-up or vaccination',
    },
    jp_casualty: {
      title: 'Disaster & theft',
      allowed: 'What a disaster or theft cost you, after insurance',
      not_allowed: 'Fraud\nHoliday homes and valuables',
    },
    jp_donations: {
      title: 'Furusato & other gifts',
      allowed:
        'Furusato nozei, and gifts to approved bodies\nMost of furusato nozei comes off next year’s residence tax, not shown here',
      not_allowed:
        'Gifts under the one-stop system, if you file no return\nPayments for getting into a school',
    },
    jp_npo: {
      title: 'Gifts to certified NPOs',
      allowed:
        'Certified NPOs and public-interest bodies, when the credit is better than the deduction',
      not_allowed: 'Furusato gifts\nA gift you already count above',
    },
    jp_home_loan: {
      title: 'Housing loan credit',
      allowed:
        'The loan balance at the end of the year, from your lender’s certificate\nWhat it leaves over comes off residence tax, not shown here',
      not_allowed: 'Loans from family or under ten years\nA year you do not live in the home',
    },
    tw_interest: {
      title: 'Bank interest',
      allowed: 'Interest from bank deposits, before tax',
      not_allowed: 'Post office passbook interest\nBond and bill interest, taxed at source',
    },
    tw_dividends: {
      title: 'Dividends',
      allowed: 'Dividends from Taiwanese companies, before tax',
      not_allowed: 'Dividends from abroad',
    },
    tw_exemption: {
      title: 'Exemptions',
      allowed: 'You, your spouse and each dependant\nMore from 70, and for your own minor children',
    },
    tw_standard: {
      title: 'Standard deduction',
      allowed: 'Everyone who does not itemise more',
    },
    tw_salary: {
      title: 'Salary deduction',
      allowed: 'Each earner with a salary',
    },
    tw_savings: {
      title: 'Savings deduction',
      allowed: 'Interest from bank deposits, for the household',
    },
    tw_disability: {
      title: 'Disability',
      allowed: 'Anyone in the household with a disability card',
    },
    tw_preschool: {
      title: 'Preschool children',
      allowed: 'Your own children of 6 or under, more from the second',
    },
    tw_care: {
      title: 'Long-term care',
      allowed:
        'Care level 2 to 8 with services used, 90 days in a care home, or fit for a foreign carer\nUntil any income is taxed at 20%, or dividends at 28%',
    },
    tw_living: {
      title: 'Basic living difference',
      allowed: 'The part of basic living costs your other deductions do not reach',
    },
    tw_rent: {
      title: 'Rent',
      allowed: 'Rent for your home, or a studying child’s\nA dormitory',
      not_allowed: 'Part covered by a rent subsidy\nA home used for business, or abroad',
    },
    tw_tuition: {
      title: 'University tuition',
      allowed: 'Fees for a child at university or college, also abroad',
      not_allowed:
        'Your own or your spouse’s fees\nThe open university, and the first three years of a five-year college\nWhat the government paid of them',
    },
    tw_social: {
      title: 'Health & social insurance',
      allowed:
        'National health, labour and national pension insurance for you, your spouse, parents and children',
      not_allowed: 'Your employer’s share',
    },
    tw_insurance: {
      title: 'Life & health insurance',
      allowed: 'Life, medical and accident policies, up to a limit for each insured person',
      not_allowed: 'Car and home insurance\nPolicies on brothers and sisters',
    },
    tw_medical: {
      title: 'Medical & childbirth',
      allowed:
        'Public or health-insurance contracted hospitals and clinics, for anyone in the household',
      not_allowed: 'What insurance paid\nCosmetic treatment and postnatal centres',
    },
    tw_mortgage: {
      title: 'Home loan interest',
      allowed:
        'Interest on the bank loan that bought your own home, where one of you is registered, above your savings deduction',
      not_allowed: 'Renovation and consumer loans\nA home you let',
    },
    tw_disaster: {
      title: 'Disaster loss',
      allowed: 'Losses from a typhoon, earthquake or fire, with the tax office’s certificate',
      not_allowed: 'What insurance or relief money covered',
    },
    tw_charity: {
      title: 'Donations to charity',
      allowed: 'Registered charities, foundations and cultural groups',
      not_allowed: 'Gifts to a person\nUnregistered groups',
    },
    tw_government: {
      title: 'Donations to government',
      allowed: 'Government bodies and the armed forces',
      not_allowed: 'Private charities',
    },
    tw_political: {
      title: 'Political donations',
      allowed: 'Registered candidates, up to NT$100,000 each, parties and political groups',
      not_allowed: 'Parties with under 1% of the last vote',
    },
    gb_interest: {
      title: 'Savings interest',
      allowed: 'Interest from banks and building societies',
      not_allowed: 'ISA interest',
    },
    gb_dividends: {
      title: 'Dividends',
      allowed: 'Dividends from shares and funds',
      not_allowed: 'Dividends inside an ISA or pension',
    },
    gb_personal: {
      title: 'Personal Allowance',
      allowed: 'Everyone, less as income passes £100,000',
    },
    gb_marriage: {
      title: 'Marriage Allowance',
      allowed:
        'Passed on by a spouse or civil partner, while you pay the basic rate (in Scotland, up to the intermediate rate)',
    },
    gb_blind: {
      title: 'Blind Person’s Allowance',
      allowed:
        'Anyone registered as severely sight impaired\nIn Scotland and Northern Ireland, anyone who cannot do work that needs eyesight',
    },
    gb_subscriptions: {
      title: 'Professional fees',
      allowed: 'Bodies on HMRC’s List 3, such as a nursing register',
      not_allowed: 'Life membership\nFees your employer paid',
    },
    gb_uniform: {
      title: 'Uniform & tools',
      allowed: 'HMRC’s flat rate for your job, or washing and repairs you paid',
      not_allowed: 'Everyday clothes, even if you wear them only for work',
    },
    gb_mileage: {
      title: 'Work mileage',
      allowed: 'HMRC’s rate for each mile to clients or other sites, less what your employer paid',
      not_allowed:
        'Commuting\nFuel on top of the rate, or a company car\nThe full rate beyond 10,000 miles a year: 25p from there, 35p from April 2027',
    },
    gb_travel: {
      title: 'Work travel & equipment',
      allowed: 'Trains, hotels and equipment only for your work',
      not_allowed: 'Commuting\nWhat your employer paid back',
    },
    gb_home_working: {
      title: 'Working from home',
      allowed: 'A flat weekly amount when your job has no office you can use',
      not_allowed: 'Choosing to work at home',
    },
    gb_pension: {
      title: 'Pension payments',
      allowed: 'What you paid into a personal pension from taxed pay',
      not_allowed:
        'Net pay and salary sacrifice schemes: already off your pay\nYour employer’s part\nMore than £60,000 a year in all, without unused room from the last three years',
    },
    gb_pension_gross: {
      title: 'Pension without relief',
      allowed: 'Payments to a scheme that adds nothing itself',
      not_allowed: 'Anything your provider already topped up',
    },
    gb_finance: {
      title: 'Landlord’s loan interest',
      allowed: 'Mortgage interest and loan fees on homes you let',
      not_allowed: 'Repayments of the loan itself',
    },
    gb_eis: {
      title: 'EIS shares',
      allowed: 'New shares with an EIS3 certificate',
      not_allowed: 'Your own employer’s shares',
    },
    gb_seis: {
      title: 'SEIS shares',
      allowed: 'New shares with an SEIS3 certificate',
      not_allowed: 'Shares bought from someone else',
    },
    gb_vct: {
      title: 'VCT shares',
      allowed: 'New shares in a Venture Capital Trust',
      not_allowed: 'Shares bought from someone else',
    },
    gb_gift_aid: {
      title: 'Gift Aid donations',
      allowed: 'Donations with a Gift Aid declaration',
      not_allowed: 'Event tickets, raffles and goods',
    },
    gb_shares: {
      title: 'Shares or land to charity',
      allowed: 'Listed shares or UK land given to a charity',
      not_allowed: 'Gifts to a sports club',
    },
    ie_dividends: {
      title: 'Dividends',
      allowed: 'Irish dividends before the 25% taken from them: that 25% is counted as paid',
      not_allowed:
        'Dividends from abroad: those are other income\nDeposit interest and Irish funds, taxed apart',
    },
    ie_personal: {
      title: 'Personal credit',
      allowed: 'Everyone, twice for a couple taxed together',
    },
    ie_work_credit: {
      title: 'Employee & Earned Income credits',
      allowed: 'Each of you with pay or profits',
    },
    ie_widowed: {
      title: 'Widowed credit',
      allowed: 'A widowed person without a single parent’s credit',
    },
    ie_single_parent: {
      title: 'Single parent credit',
      allowed: 'A child living with you, and a wider standard band',
    },
    ie_home_carer: {
      title: 'Home carer credit',
      allowed: 'A spouse caring at home, when it beats the wider band',
    },
    ie_incapacitated: {
      title: 'Incapacitated child',
      allowed: 'Each child permanently unable to support themselves',
    },
    ie_relatives: {
      title: 'Dependent relatives',
      allowed: 'Relatives with a small income you maintain',
    },
    ie_age: {
      title: 'Age credit',
      allowed: 'You or your spouse, 65 or older',
    },
    ie_blind: {
      title: 'Blind person’s credit',
      allowed: 'With an eye specialist’s certificate',
    },
    ie_landlord: {
      title: 'Rental Income Relief',
      allowed: 'A fifth of your rental profit, up to a limit',
    },
    ie_health: {
      title: 'Health expenses',
      allowed:
        'GP, consultant and hospital bills, prescribed medicines\nCrowns, root canals and braces, with Form Med 2',
      not_allowed: 'Fillings, cleaning, eye tests and glasses\nWhat insurance paid back',
    },
    ie_rent: {
      title: 'Rent',
      allowed: 'Your home, or a student child’s in term time',
      not_allowed: 'Deposits and bills\nTenancies with HAP or RAS, or with a relative as landlord',
    },
    ie_tuition: {
      title: 'College fees',
      allowed: 'Tuition and the student contribution\nOnly the part above a yearly amount counts',
      not_allowed: 'Registration and exam fees\nWhat a grant or employer paid',
    },
    ie_mortgage: {
      title: 'Mortgage interest',
      allowed:
        'How much more interest you paid than in 2022, on your main home\nA balance of €80,000 to €500,000 at the end of 2022',
      not_allowed: 'Rental property\nAll of the interest: only the increase counts',
    },
    ie_employer_insurance: {
      title: 'Health insurance from work',
      allowed: 'The premium your employer paid for you and your family',
      not_allowed: 'A policy you pay yourself: it is already cheaper',
    },
    ie_pension: {
      title: 'Pension payments',
      allowed: 'AVCs, a PRSA or RAC you paid yourself',
      not_allowed:
        'What payroll already took before tax\nYour employer’s contributions\nMy Future Fund',
    },
    ie_flat_rate: {
      title: 'Flat rate expenses',
      allowed: 'The fixed amount for your job on Revenue’s list, such as nurse or teacher',
      not_allowed: 'Jobs that are not on the list',
    },
    ie_remote: {
      title: 'Working from home',
      allowed: 'Electricity, heating and broadband for the days you worked at home',
      not_allowed: 'Laptops and furniture\nWhat your employer paid towards it',
    },
    ie_work_costs: {
      title: 'Other job expenses',
      allowed: 'Statutory registration, tools and uniforms your job requires',
      not_allowed: 'Commuting, courses and union fees',
    },
    ie_nursing_home: {
      title: 'Nursing home',
      allowed: 'Fees you pay for care with 24-hour nursing',
      not_allowed: 'The HSE’s part of Fair Deal',
    },
    ie_carer: {
      title: 'Employing a carer',
      allowed: 'Someone you employ to care for an incapacitated relative',
      not_allowed: 'Housekeepers\nCosts the HSE paid',
    },
    ie_income_protection: {
      title: 'Income protection',
      allowed: 'Approved policies that replace your pay when ill',
      not_allowed: 'Premiums payroll already took before tax',
    },
    ie_maintenance: {
      title: 'Maintenance',
      allowed: 'Payments to a former partner under a court order or deed',
      not_allowed: 'Payments for children\nVoluntary payments',
    },
    us_interest: {
      title: 'Interest & ordinary dividends',
      allowed: 'Bank interest and dividends taxed at your normal rate',
      not_allowed: 'Municipal bond interest',
    },
    us_dividends: {
      title: 'Qualified dividends & long-term gains',
      allowed: 'Box 1b of your 1099-DIV\nGains on assets held for more than a year',
      not_allowed: 'Gains on assets held for a year or less',
    },
    us_standard: {
      title: 'Standard deduction',
      allowed: 'Everyone who does not itemize more\nMore at 65, or when blind',
    },
    us_senior: {
      title: 'Senior deduction',
      allowed: 'You or your spouse, 65 or older, less at higher incomes',
    },
    us_se_half: {
      title: 'Half of self-employment tax',
      allowed: 'Anyone paying self-employment tax',
    },
    us_qbi: {
      title: 'Business income deduction',
      allowed:
        'A fifth of your business profit\nLess above about $200,000 of income ($400,000 for a couple) without employees, and least in law, health, consulting or finance',
    },
    us_children: {
      title: 'Child Tax Credit',
      allowed:
        'Children under 17 with a Social Security number\nA smaller amount for other dependents',
    },
    us_earned_income: {
      title: 'Earned Income Credit',
      allowed:
        'Lower wages or profits, mostly with children\nWithout children, from 25 to 64\nPaid out even when you owe no tax',
    },
    us_charity: {
      title: 'Donations',
      allowed: 'Card, check or payroll gifts to a charity\nSome count without itemizing',
      not_allowed: 'Gifts to people or political campaigns\nRaffle tickets',
    },
    us_goods: {
      title: 'Donated goods',
      allowed:
        'Clothes, furniture and other goods given to a charity, at what they are worth now\nShares held for more than a year, up to 30% of your income',
      not_allowed: 'Your time\nItems in poor condition',
    },
    us_mortgage: {
      title: 'Mortgage interest',
      allowed: 'Interest on up to $750,000 borrowed to buy, build or improve your home',
      not_allowed: 'Repayments of the loan itself\nEquity loans spent on something else',
    },
    us_salt: {
      title: 'State & local taxes',
      allowed: 'State income or sales tax, and property tax',
      not_allowed: 'Federal and payroll taxes\nFees for services',
    },
    us_medical: {
      title: 'Medical expenses',
      allowed: 'Doctors, dentists, prescriptions and premiums you paid yourself',
      not_allowed: 'Cosmetic surgery\nPremiums taken from your pay before tax',
    },
    us_ira: {
      title: 'Traditional IRA',
      allowed: 'Payments for the year, up to the filing deadline',
      not_allowed: 'Roth IRA and 401(k) payments',
    },
    us_student_loan: {
      title: 'Student loan interest',
      allowed: 'Interest on your 1098-E',
      not_allowed: 'Repayments of the loan itself\nLoans from family',
    },
    us_hsa: {
      title: 'Health savings account',
      allowed: 'What you paid in yourself',
      not_allowed: 'What your employer or payroll paid in\nMonths on Medicare',
    },
    us_educator: {
      title: 'Educator expenses',
      allowed: 'Classroom supplies for teachers and aides, early childhood to grade 12',
      not_allowed: 'Homeschooling',
    },
    us_se_health: {
      title: 'Self-employed health insurance',
      allowed: 'Premiums for you and your family',
      not_allowed: 'Months when a plan at work was open to you',
    },
    us_se_pension: {
      title: 'SEP IRA',
      allowed: 'Your payments into a SEP IRA for your business',
      not_allowed: 'A Roth plan\nPayments for your employees, which are a business cost',
    },
    us_solo_401k: {
      title: 'Solo 401(k)',
      allowed: 'Your payments as owner and as employee, with no staff but your spouse',
      not_allowed: 'A Roth plan\nThe part of the yearly limit you used in a 401(k) at a job',
    },
    us_overtime: {
      title: 'Overtime',
      allowed: 'The extra half of time-and-a-half pay, in box 12 of your W-2',
      not_allowed: 'Holiday pay\nOvertime only a contract gives',
    },
    us_tips: {
      title: 'Tips',
      allowed: 'Cash and card tips in jobs on the IRS list',
      not_allowed: 'Automatic service charges\nTips above the profit of your own business',
    },
    us_car_loan: {
      title: 'Car loan interest',
      allowed: 'A new, US-assembled car for your own use, on a loan from 2025',
      not_allowed: 'Used and leased cars',
    },
    us_child_care: {
      title: 'Child & dependent care',
      allowed: 'Day care, nanny or day camp so that you can work',
      not_allowed: 'Overnight camps and school fees\nWhat a care FSA paid',
    },
    us_college: {
      title: 'College: first four years',
      allowed: 'Tuition, fees and course books for a student at least half-time',
      not_allowed:
        'Room, board and transport\nA payout beyond your tax, for most students under 24',
    },
    us_learning: {
      title: 'Other courses',
      allowed: 'Tuition for any later year, graduate school or a job skill',
      not_allowed: 'A student you claim the college credit for',
    },
    us_saver: {
      title: 'Saver’s credit',
      allowed: 'What you paid into an IRA or 401(k), on a lower income',
      not_allowed: 'Full-time students and dependents',
    },
    au_standard: {
      title: 'Standard deduction',
      allowed: 'Everyone with pay, less any work expenses you claim',
    },
    au_low_income: {
      title: 'Low income offset',
      allowed: 'Lower incomes, worked out by the ATO',
    },
    au_worker: {
      title: 'Working Australians offset',
      allowed: 'Anyone who pays tax on wages or a business',
    },
    au_senior: {
      title: 'Seniors and pensioners offset',
      allowed: 'Age Pension age and a lower income',
    },
    au_small_business: {
      title: 'Small business offset',
      allowed: 'A part of the tax on your business profit',
    },
    au_zone: {
      title: 'Zone offset',
      allowed: 'Your usual home in a remote zone\nThe ATO adds more for dependants',
    },
    au_home: {
      title: 'Working from home',
      allowed:
        'The ATO’s hourly rate covers power, internet, phone and stationery\nA log of your hours and one bill for each cost',
      not_allowed: 'Rent and mortgage interest\nPhone or internet claimed a second time',
    },
    au_car: {
      title: 'Car for work',
      allowed:
        'Driving to clients or between two jobs, up to 5,000 km a car\nMore with a logbook, by what the car really cost',
      not_allowed: 'Home to work\nA car your employer provides',
    },
    au_travel: {
      title: 'Work travel',
      allowed: 'Flights, taxis and tolls for work\nHotel and meals on overnight trips',
      not_allowed: 'Commuting\nWhat your employer paid back',
    },
    au_clothing: {
      title: 'Work clothing & laundry',
      allowed: 'Uniform with a logo, safety boots and protective clothing\nWashing them',
      not_allowed: 'Suits and plain black trousers',
    },
    au_study: {
      title: 'Courses for your job',
      allowed: 'Course fees and textbooks for the job you have now',
      not_allowed: 'HECS-HELP amounts and loan repayments\nStudy for a new career',
    },
    au_tools: {
      title: 'Tools, phone & other costs',
      allowed: 'Tools and equipment, for the part you use at work\nDearer items a little each year',
      not_allowed: 'Anything your employer paid for\nChildcare and fines',
    },
    au_union: {
      title: 'Union & professional fees',
      allowed:
        'Union dues and professional memberships\nThese count on top of the standard deduction',
      not_allowed: 'Social club fees',
    },
    au_tax_agent: {
      title: 'Tax agent',
      allowed: 'A registered agent’s fee\nTax software',
      not_allowed: 'Penalties and ATO interest',
    },
    au_super: {
      title: 'Personal super',
      allowed:
        'Payments from your bank account into your own fund\nThe fund has confirmed your notice of intent\nAbove $250,000 of income and super together, another 15% is billed apart',
      not_allowed:
        'Salary sacrifice and your employer’s part\nFrom 67, unless you worked 40 hours in 30 days; from 75, not at all',
    },
    au_income_protection: {
      title: 'Income protection',
      allowed: 'Cover that replaces your pay when you cannot work',
      not_allowed: 'Life or trauma cover\nPremiums paid inside super',
    },
    au_investment_costs: {
      title: 'Investment costs',
      allowed: 'Interest on a loan that bought shares\nAccount-keeping fees',
      not_allowed: 'The fee for a first investment plan',
    },
    au_donations: {
      title: 'Donations',
      allowed: 'Charities with DGR status\nWorkplace giving',
      not_allowed: 'Raffle tickets and crowdfunding\nGifts to family',
    },
    au_political: {
      title: 'Political donations',
      allowed:
        'Gifts and membership fees to registered parties, up to $1,500\nGifts to independents, up to $1,500',
      not_allowed: 'Gifts by a business',
    },
    au_spouse_super: {
      title: 'Super for your spouse',
      allowed: 'Your own after-tax payments into a spouse’s fund',
      not_allowed: 'Splitting contributions you already made',
    },
    au_benefits: {
      title: 'Government benefits',
      allowed: 'JobSeeker, Youth Allowance or Austudy, also in your other income',
      not_allowed: 'Age Pension and family payments',
    },
    au_private_health: {
      title: 'Private health insurance',
      allowed: 'Hospital or extras premiums you paid without the rebate taken off',
      not_allowed: 'Premiums your insurer already lowered\nLifetime loading and medical bills',
    },
    au_franking: {
      title: 'Franking credits',
      allowed: 'Credits on your dividend statements, also in your other income',
      not_allowed: 'Shares held for less than 45 days, once your credits reach $5,000 a year',
    },
    ca_basic: {
      title: 'Basic personal amount',
      allowed: 'Everyone, less at high incomes',
    },
    ca_employment: {
      title: 'Canada employment amount',
      allowed: 'Everyone with a job',
    },
    ca_contributions: {
      title: 'CPP & EI',
      allowed: 'The base part of your contributions, on your T4',
    },
    ca_cpp: {
      title: 'CPP enhancement',
      allowed: 'The added part of your CPP contributions',
    },
    ca_spouse: {
      title: 'Spouse amount',
      allowed: 'A partner with little or no income',
    },
    ca_eligible: {
      title: 'Eligible dependant',
      allowed: 'One child living with you, when you have no partner',
    },
    ca_age: {
      title: 'Age amount',
      allowed: '65 or older, less as income grows',
    },
    ca_pension: {
      title: 'Pension amount',
      allowed: 'A private pension or RRIF payments',
    },
    ca_disability: {
      title: 'Disability amount',
      allowed: 'Anyone with an approved T2201, and the part a child passes on',
    },
    ca_manitoba: {
      title: 'Manitoba family benefit',
      allowed: 'You, a partner and your children, less as income grows',
    },
    ca_saskatchewan: {
      title: 'Saskatchewan family amounts',
      allowed: 'Each child under 18\nYou, from 65',
    },
    ca_home_buyers: {
      title: 'Home buyers’ amount',
      allowed:
        'Your first home, in the year you bought it\nOne amount for the home, shared by all who bought it',
    },
    ca_workers_benefit: {
      title: 'Workers benefit',
      allowed: 'Lower pay or profits, from 19\nPaid out even when you owe no tax',
    },
    ca_rrsp: {
      title: 'RRSP',
      allowed: 'Your own or a spousal RRSP\nPayments in the first 60 days of next year count too',
      not_allowed: 'TFSA deposits\nHome Buyers’ Plan repayments',
    },
    ca_fhsa: {
      title: 'First home savings account',
      allowed: 'Payments into your own FHSA by 31 December',
      not_allowed: 'Transfers from an RRSP',
    },
    ca_child_care: {
      title: 'Child care',
      allowed:
        'Daycare, a nanny or day camp so that you can work\nClaimed by the partner who earns less',
      not_allowed:
        'School fees and sports lessons\nA relative under 18 as the carer\nCare of a child of 17',
    },
    ca_union: {
      title: 'Union & professional dues',
      allowed: 'Yearly dues, in box 44 of your T4 or on a receipt',
      not_allowed: 'Joining fees and licences',
    },
    ca_home_office: {
      title: 'Home office',
      allowed: 'The work share of rent, power, heat and internet\nYour employer signed a T2200',
      not_allowed: 'Mortgage interest\nFurniture',
    },
    ca_moving: {
      title: 'Moving for work',
      allowed: 'A new home at least 40 km closer to a new job or full-time study',
      not_allowed: 'What your employer paid back',
    },
    ca_investment_costs: {
      title: 'Investment costs',
      allowed: 'Interest on money borrowed to earn income\nFees on taxable accounts',
      not_allowed:
        'RRSP, FHSA or TFSA fees\nTrading commissions\nA loan for something that can only bring capital gains',
    },
    ca_medical: {
      title: 'Medical expenses',
      allowed:
        'Dentist, prescriptions, glasses and private health premiums\nAny 12 months that end in the year',
      not_allowed: 'Gym and vitamins\nWhat a plan paid back',
    },
    ca_training: {
      title: 'Canada training credit',
      allowed:
        'Half of your course fees, up to the limit on your notice of assessment\nEnter the fees under Tuition as well',
      not_allowed: 'Anyone under 26 or over 65',
    },
    ca_tuition: {
      title: 'Tuition',
      allowed: 'Fees on your T2202, or on a certificate from abroad',
      not_allowed: 'Books and housing\nWhat your employer paid',
    },
    ca_student_loan: {
      title: 'Student loan interest',
      allowed: 'Interest on a government student loan',
      not_allowed: 'Bank loans and credit lines\nRepayments of the loan itself',
    },
    ca_accessibility: {
      title: 'Home accessibility',
      allowed: 'Ramps, grab bars and walk-in showers',
      not_allowed: 'Repairs and appliances\nCosts you also claim as medical',
    },
    ca_dividends: {
      title: 'Dividend tax credit',
      allowed:
        'The federal credit on your T5 (boxes 12 and 26)\nYour province gives one too, not counted here',
      not_allowed: 'Foreign dividends',
    },
    ca_educator: {
      title: 'School supplies',
      allowed:
        'Supplies a teacher or early childhood educator paid for\nA computer or printer the school did not provide',
      not_allowed: 'Furniture\nWhat the school paid back',
    },
    ca_support_worker: {
      title: 'Support worker credit',
      allowed: 'Pay your employer certified as personal support work',
      not_allowed: 'Pay for other jobs',
    },
    ca_donations: {
      title: 'Donations',
      allowed: 'Registered charities, with an official receipt',
      not_allowed: 'Gifts to people\nRaffle tickets',
    },
    ca_political: {
      title: 'Political donations',
      allowed: 'Federal parties and candidates, with an official receipt',
      not_allowed: 'Provincial parties, which have a credit of their own',
    },
    de_work_lump: {
      title: 'Employee lump sum',
      allowed: 'Everyone with pay, less the work costs you claim',
    },
    de_special_lump: {
      title: 'Special expenses lump sum',
      allowed: 'Everyone without gifts, childcare or similar costs',
    },
    de_single_parent: {
      title: 'Single parent relief',
      allowed: 'No other adult at home\nMore for each further child',
    },
    de_disability: {
      title: 'Disability lump sum',
      allowed: 'By the degree on your notice, instead of real care costs',
    },
    de_carer: {
      title: 'Carer’s lump sum',
      allowed: 'Unpaid care at home, by care grade',
    },
    de_students: {
      title: 'Children in training',
      allowed: 'An adult child in training who lives away from home',
    },
    de_children: {
      title: 'Child allowances',
      allowed: 'Counted when they save more than child benefit, which is then set off',
    },
    de_commute: {
      title: 'Commute',
      allowed:
        'One way to work, for each full kilometre and office day\nBy your own car without a limit; by train, bus or bike up to €4,500, or the tickets if they cost more',
      not_allowed: 'The way back\nDays at home',
    },
    de_home_office: {
      title: 'Working from home',
      allowed: 'Days you mostly worked at home, on a list',
      not_allowed: 'Days you also went to the office, unless you have no desk there',
    },
    de_work_costs: {
      title: 'Work equipment & courses',
      allowed: 'Laptop, courses, job applications and work trips',
      not_allowed: 'Everyday clothes\nWhat your employer paid back',
    },
    de_second_home: {
      title: 'Second home for work',
      allowed: 'Rent and charges, up to €1,000 a month\nOne trip home a week',
      not_allowed: 'A main home with your parents where you share no costs',
    },
    de_union: {
      title: 'Union dues',
      allowed: 'Dues to a trade union, on top of the lump sum',
      not_allowed: 'Professional associations: those are work costs',
    },
    de_pension: {
      title: 'State pension contributions',
      allowed: 'Your own share, line 23 of your certificate',
      not_allowed: 'Your employer’s share',
    },
    de_basisrente: {
      title: 'Basisrente (Rürup)',
      allowed: 'Your payments into a certified basic pension',
      not_allowed: 'Ordinary private pension plans',
    },
    de_health: {
      title: 'Health insurance',
      allowed: 'Statutory cover, line 25\nBasic private cover, less your employer’s share',
      not_allowed: 'Extras such as a private room',
    },
    de_care: {
      title: 'Care insurance',
      allowed: 'Your own share, line 26 of your certificate',
      not_allowed: 'Your employer’s share',
    },
    de_insurance: {
      title: 'Other insurance',
      allowed:
        'Unemployment insurance (line 27)\nLiability, accident, disability and term life cover',
      not_allowed: 'Household contents, legal and car hull cover',
    },
    de_church_tax: {
      title: 'Church tax paid',
      allowed: 'What you paid in the year, less refunds',
      not_allowed: 'Church tax on investments taxed at the flat rate',
    },
    de_childcare: {
      title: 'Childcare',
      allowed: 'Nursery, childminder or after-school care, paid by transfer',
      not_allowed: 'Meals, lessons and sport\nCash',
    },
    de_school: {
      title: 'School fees',
      allowed: 'A recognised private school in the EU or EEA',
      not_allowed: 'Boarding and meals\nUniversities',
    },
    de_first_training: {
      title: 'First degree or training',
      allowed: 'Fees, materials and travel for your first training',
      not_allowed: 'Later training: that is a work cost',
    },
    de_medical: {
      title: 'Medical costs',
      allowed:
        'Dentist, prescribed medicine, glasses and care home\nA set €900 for travel with a degree of 80, or 70 with mark G; €4,500 with aG, H, Bl or TBl',
      not_allowed: 'What your insurance paid\nDiet food and divorce costs',
    },
    de_support: {
      title: 'Support for relatives',
      allowed: 'Bank transfers to parents or an adult child in need',
      not_allowed: 'A child you get child benefit for\nThe part of their own income above €624',
    },
    de_household: {
      title: 'Help at home',
      allowed: 'Cleaner, gardener or carer, paid by transfer',
      not_allowed: 'Materials\nCash\nOf a helper on a mini-job, more than €2,550 a year',
    },
    de_craftsmen: {
      title: 'Craftsmen',
      allowed: 'Labour and travel for work on your home',
      not_allowed: 'Materials and new building\nWork with public subsidies',
    },
    de_energy: {
      title: 'Energy renovation',
      allowed:
        'The full cost of insulation, windows or heating: enter it again in each of the three years, six sevenths of it in the third, at most €171,428\nYour own home, over 10 years old',
      not_allowed: 'A home you let\nWork with public subsidies',
    },
    de_energy_2027: {
      title: 'Energy renovation',
      allowed:
        'The full cost of insulation, windows or heating: enter it again in each of the three years\nYour own home, over 10 years old',
      not_allowed: 'A home you let\nWork with public subsidies',
    },
    de_donations: {
      title: 'Donations',
      allowed: 'Charities, churches and foundations',
      not_allowed: 'Sports club fees\nLottery tickets',
    },
    de_party: {
      title: 'Party donations',
      allowed: 'Gifts and dues to a political party',
      not_allowed: 'Parties shut out of state funding',
    },
    fr_ten: {
      title: 'Ten percent for work costs',
      allowed: 'Everyone with pay, each on their own',
    },
    fr_pension_ten: {
      title: 'Ten percent on pensions',
      allowed: 'Pensions and maintenance you received',
    },
    fr_elder: {
      title: 'Over 65 or disabled',
      allowed: 'Each of you, on a modest income',
    },
    fr_family: {
      title: 'Family quotient',
      allowed:
        'A half share for each of the first two children, then a whole one\nMore for a disability, or raising children alone',
    },
    fr_rebate: {
      title: 'Low-tax rebate',
      allowed: 'Everyone whose tax is low (décote)',
    },
    fr_real_costs: {
      title: 'Actual work costs',
      allowed: 'Commuting, by the official scale\nMeals away from home, work clothes and courses',
      not_allowed: 'More than 40 km each way without a reason\nWhat your employer paid back',
    },
    fr_home_help: {
      title: 'Help at home',
      allowed: 'Cleaning, tutoring or childcare in your home',
      not_allowed:
        'Cash\nA credit already taken off your bill\nMore than €5,000 of gardening, €3,000 of IT help or €500 of small repairs',
    },
    fr_childcare: {
      title: 'Childcare outside the home',
      allowed: 'Nursery, registered childminder or after-school care',
      not_allowed: 'Meals\nChildren aged 6 or older on 1 January',
    },
    fr_plan: {
      title: 'Retirement plan (PER)',
      allowed: 'Your own voluntary payments',
      not_allowed: 'Payments from the age of 70\nPayments you chose not to deduct',
    },
    fr_maintenance: {
      title: 'Maintenance',
      allowed:
        'A child living with the other parent\nA parent in need, or a former spouse by judgment',
      not_allowed: 'Shared custody\nVisiting costs',
    },
    fr_adult_child: {
      title: 'Support for adult children',
      allowed: 'Rent, food and transfers to a child in need',
      not_allowed: 'A child on your own return',
    },
    fr_union: {
      title: 'Union dues',
      allowed: 'Employee and pensioner unions, up to 1% of the member’s own pay or pension',
      not_allowed: 'Dues you already count under actual work costs',
    },
    fr_sme: {
      title: 'Shares in small companies',
      allowed: 'New shares of an unlisted company, bought with cash',
      not_allowed: 'Listed shares\nShares sold again within five years',
    },
    fr_gifts_aid: {
      title: 'Gifts to aid charities',
      allowed:
        'Free meals, care or housing for people in need\nHelp for victims of domestic violence',
      not_allowed: 'Gifts you get something for',
    },
    fr_gifts: {
      title: 'Other donations',
      allowed: 'Research, arts, sports, religion and other charities',
      not_allowed: 'Purchases and raffle tickets',
    },
    fr_party: {
      title: 'Political parties',
      allowed: 'Membership fees and gifts by card or transfer',
      not_allowed: 'Cash',
    },
    fr_care_home: {
      title: 'Care home',
      allowed: 'Lodging and care costs of someone on your return',
      not_allowed: 'Medical care\nA parent’s bill: that is maintenance',
    },
    nl_general: {
      title: 'General tax credit',
      allowed: 'Everyone, less as income grows',
    },
    nl_labour: {
      title: 'Labour tax credit',
      allowed: 'Anyone with pay or profit',
    },
    nl_parent: {
      title: 'Working parent credit',
      allowed: 'A child under 12 at home\nOnly the partner who earns less',
    },
    nl_elderly: {
      title: 'Elderly tax credit',
      allowed: 'State pension age, less at higher incomes',
    },
    nl_elderly_single: {
      title: 'Single elderly credit',
      allowed: 'Anyone with a single person’s state pension',
    },
    nl_self_employed: {
      title: 'Self-employed deduction',
      allowed: '1,225 hours or more in your business\nMore for a starter',
    },
    nl_small_business: {
      title: 'Small business exemption',
      allowed: 'A part of every business profit',
    },
    nl_mortgage: {
      title: 'Mortgage interest',
      allowed:
        'Interest on the loan for the home you live in, for 30 years at most\nLoans since 2013 only if you repay them month by month\nNotary, valuation and advice for the loan',
      not_allowed: 'Repayments of the loan itself\nThe estate agent and renovation bills',
    },
    nl_commute: {
      title: 'Public transport to work',
      allowed:
        'The amount in the travel table for your distance and days, less what your employer paid',
      not_allowed: 'Car or bicycle\nLess than 10 km each way',
    },
    nl_annuity: {
      title: 'Private pension (lijfrente)',
      allowed: 'Payments into an annuity account or policy, within your annuity room',
      not_allowed: 'Pension contributions through your employer\nOrdinary savings',
    },
    nl_disability: {
      title: 'Disability insurance',
      allowed: 'Private cover that pays a regular income',
      not_allowed: 'Cover that pays one lump sum\nPremiums through your employer',
    },
    nl_medical: {
      title: 'Doctors & dentists',
      allowed: 'Treatment your health insurance does not cover',
      not_allowed:
        'Health insurance premiums and the own risk (eigen risico)\nWhat could have been paid back',
    },
    nl_medicine: {
      title: 'Medicine, aids & transport',
      allowed:
        'Prescribed medicine, hearing aids and trips to a doctor\nThe set amount for a diet on prescription\nHome help because of illness, on an invoice; above about €40,000 of income, only what exceeds 1 to 3% of that income',
      not_allowed: 'Glasses, wheelchairs and mobility scooters\nHealth insurance premiums',
    },
    nl_gifts: {
      title: 'One-off donations',
      allowed:
        'Transfers to a charity with ANBI status\nA cultural ANBI counts 1.25 times: enter it so, up to €1,250 more',
      not_allowed: 'Cash and lottery tickets',
    },
    nl_gifts_periodic: {
      title: 'Donations by deed',
      allowed:
        'The same amount every year for at least five years, by written agreement with an ANBI or a club of 25 members or more',
      not_allowed: 'Gifts from before you signed',
    },
    nl_alimony: {
      title: 'Partner alimony',
      allowed: 'Payments to a former spouse',
      not_allowed: 'Child support\nLawyer’s fees',
    },
    nl_weekend_care: {
      title: 'Care at home for a disabled relative',
      allowed:
        'Days a child, brother, sister or someone in your legal care, 21 or older, comes home from an institution\nFetching and bringing them by car, €0.25 a km',
      not_allowed: 'Costs that were paid back',
    },
    es_savings: {
      title: 'Interest, dividends & gains',
      allowed: 'Taxed on a scale of their own',
      not_allowed: 'Losses you have not set off',
    },
    es_flat_costs: {
      title: 'Flat work costs',
      allowed: 'Everyone with pay\nMore with a disability',
    },
    es_work_cut: {
      title: 'Reduction for lower pay',
      allowed: 'Lower pay, without much other income',
    },
    es_joint: {
      title: 'Joint return',
      allowed: 'A couple, or a single parent with children',
    },
    es_minimum: {
      title: 'Personal and family minimum',
      allowed: 'You, your children and parents at home\nMore from 65, or with a disability',
    },
    es_low_wage: {
      title: 'Low-wage credit',
      allowed: 'Pay around the minimum wage',
    },
    es_maternity: {
      title: 'Maternity credit',
      allowed: 'Each child under 3\nPaid out even when you owe no tax',
    },
    es_large_family: {
      title: 'Large family credit',
      allowed:
        'Families with the official title, while you work or draw a benefit\nHalf each when both parents claim\nPaid out even when you owe no tax',
    },
    es_social: {
      title: 'Social security',
      allowed: 'Your own contributions, on your certificate',
      not_allowed: 'Your employer’s contributions',
    },
    es_union: {
      title: 'Union dues',
      allowed: 'Membership of a trade union',
      not_allowed: 'Dues to a political party',
    },
    es_college: {
      title: 'Professional college fees',
      allowed: 'Fees your job requires you to pay',
      not_allowed: 'Voluntary associations and courses',
    },
    es_legal: {
      title: 'Legal costs against your employer',
      allowed: 'A lawyer for a dismissal or a pay claim',
      not_allowed: 'Divorce and other private cases',
    },
    es_pension: {
      title: 'Pension plan',
      allowed: 'Your own payments into a pension plan or PPA',
      not_allowed: 'Ordinary life or savings insurance',
    },
    es_company_plan: {
      title: 'Company pension plan',
      allowed: 'Your match in a company plan, and your employer’s part when your pay includes it',
      not_allowed: 'More than the match',
    },
    es_maintenance: {
      title: 'Maintenance to a former spouse',
      allowed: 'Payments a court has set',
      not_allowed: 'Child support\nVoluntary payments',
    },
    es_rent: {
      title: 'Rent',
      allowed: 'The home you live in, under a contract\nTransfers as proof',
      not_allowed: 'A second or holiday home\nWhen your family owns a home within 50 km',
    },
    es_insulation: {
      title: 'Insulation works',
      allowed:
        'Works that cut heating and cooling needs\nEnergy certificates from before and after',
      not_allowed: 'Cash\nFossil-fuel boilers',
    },
    es_energy: {
      title: 'Energy renovation',
      allowed: 'Works that cut energy use by 30%, or reach class A or B',
      not_allowed: 'Cash\nWorks also claimed as insulation',
    },
    es_building: {
      title: 'Building renovation',
      allowed: 'Your share of energy works on the whole building',
      not_allowed: 'Cash\nWorks on your own flat alone',
    },
    es_solar: {
      title: 'Solar panels',
      allowed: 'Panels on your own home, and batteries fitted with them',
      not_allowed: 'An installation also claimed as energy works',
    },
    es_solar_building: {
      title: 'Shared solar panels',
      allowed: 'Your share of the panels your building put up for its homes',
      not_allowed: 'An installation also claimed as energy works',
    },
    es_electric_car: {
      title: 'Electric car',
      allowed:
        'A new electric or plug-in car for your own use, bought or a quarter paid by the end of 2026',
      not_allowed: 'Used cars and company cars',
    },
    es_charger: {
      title: 'Charging point',
      allowed: 'A charger at home, with the installer’s invoice',
      not_allowed: 'A charger for a business',
    },
    es_startup: {
      title: 'Shares in a start-up',
      allowed: 'New shares of a young unlisted company',
      not_allowed: 'Listed shares\nA family stake above 40%',
    },
    es_old_mortgage: {
      title: 'Home bought before 2013',
      allowed: 'Repayments, interest and linked insurance',
      not_allowed: 'A home bought from 2013\nIf you never claimed it before 2013',
    },
    es_donations: {
      title: 'Donations',
      allowed: 'Charities, foundations and universities',
      not_allowed: 'Gifts or crowdfunding for a person',
    },
    es_party: {
      title: 'Party membership',
      allowed: 'Membership fees of a political party',
      not_allowed: 'Union dues',
    },
    es_regional: {
      title: 'Regional credits',
      allowed:
        'A credit of your region you qualify for, such as rent for young people, nursery, school books or a birth',
      not_allowed: 'Credits of another region',
    },
    es_nursery: {
      title: 'Nursery',
      allowed: 'Enrolment, attendance and meals at an authorised centre',
      not_allowed: 'What vouchers or a grant paid\nMonths attended only in part',
    },
    it_work: {
      title: 'Credit for work or pension',
      allowed: 'Everyone with pay, a pension or a business, less as income grows',
    },
    it_wedge: {
      title: 'Extra credit for employees',
      allowed: 'Employees on a middle income',
    },
    it_spouse: {
      title: 'Spouse',
      allowed: 'A husband, wife or civil partner with little income',
    },
    it_children: {
      title: 'Children from 21 to 29',
      allowed:
        'Children with little income\nFor younger ones INPS pays the family allowance instead',
    },
    it_parents: {
      title: 'Parents at home',
      allowed: 'Parents and grandparents on little income who live with you',
    },
    it_tenant: {
      title: 'Tenant’s credit',
      allowed: 'A registered lease on your main home\nPaid out even when you owe no tax',
    },
    it_medical: {
      title: 'Medical costs',
      allowed:
        'Visits, tests, dentist and medicines with your tax code on the receipt\nFamily you support too',
      not_allowed: 'Board in a care home\nWhat your work’s health fund paid back',
    },
    it_mortgage: {
      title: 'Mortgage interest',
      allowed:
        'Interest and the loan’s notary fee for your main home, your share if you borrowed together\nA home you moved into within a year of buying it',
      not_allowed: 'A second home\nThe notary fee for the purchase',
    },
    it_renovation: {
      title: 'Renovation, main home',
      allowed:
        'The full cost of the works: enter it again in each of the ten years\nPaid by the special transfer (bonifico parlante)',
      not_allowed: 'Ordinary upkeep of your own flat\nCash and cards',
    },
    it_renovation_other: {
      title: 'Renovation, other homes',
      allowed: 'The full cost of the works: enter it again in each of the ten years',
      not_allowed: 'Ordinary upkeep of your own flat\nCash and cards',
    },
    it_furniture: {
      title: 'Furniture & appliances',
      allowed: 'Bought for a home you renovate: enter the full cost again in each of the ten years',
      not_allowed: 'Without a renovation\nCash\nLarge appliances bought from 2027',
    },
    it_furniture_old: {
      title: 'Furniture bought before 2024',
      allowed:
        'For a home you renovated: enter the full cost again in each of the ten years\nUp to €8,000 in 2023, €10,000 in 2022, €16,000 in 2021 and €10,000 before',
      not_allowed: 'Without a renovation\nCash',
    },
    it_school: {
      title: 'School',
      allowed: 'Fees, canteen, trips and school bus, nursery to upper secondary',
      not_allowed: 'Crèche\nBooks and stationery',
    },
    it_creche: {
      title: 'Crèche',
      allowed: 'Fees for children under 3',
      not_allowed: 'A year in which INPS pays the crèche bonus',
    },
    it_sport: {
      title: 'Children’s sport',
      allowed: 'Club, gym or pool for children aged 5 to 18',
      not_allowed: 'Clothing and equipment\nSports for adults',
    },
    it_university: {
      title: 'University',
      allowed: 'Fees of a state university\nA private one, up to the yearly amount for its subject',
      not_allowed: 'Rent and books',
    },
    it_student_rent: {
      title: 'Student rent',
      allowed: 'A lease for a student at a university over 100 km away, in another province',
      not_allowed: 'The deposit, building charges and agency fees',
    },
    it_transport: {
      title: 'Transport passes',
      allowed: 'Monthly and yearly passes, for the family too',
      not_allowed: 'Single tickets',
    },
    it_insurance: {
      title: 'Life & accident insurance',
      allowed: 'Cover for death or permanent disability',
      not_allowed: 'Car insurance\nSavings policies',
    },
    it_vet: {
      title: 'Vet',
      allowed: 'Visits, operations and medicines for your pets',
      not_allowed: 'Pet food',
    },
    it_carer: {
      title: 'Carer',
      allowed:
        'Pay of someone who looks after a person who cannot manage alone, with a medical certificate',
      not_allowed: 'Childcare and cleaning',
    },
    it_donations: {
      title: 'Donations',
      allowed: 'Registered charities (ETS), by card or transfer',
      not_allowed: 'Cash\nThe same gift taken off income instead',
    },
    it_volunteers: {
      title: 'Volunteer bodies',
      allowed: 'Registered volunteer organisations, by card or transfer',
      not_allowed: 'Cash',
    },
    it_aid: {
      title: 'Disaster & humanitarian aid',
      allowed: 'Recognised bodies and government appeals',
      not_allowed: 'Cash',
    },
    it_party: {
      title: 'Political parties',
      allowed: 'Registered parties, by card or transfer',
      not_allowed: 'Cash\nMembership of a union',
    },
    it_pension_fund: {
      title: 'Pension fund',
      allowed: 'Your own and your employer’s payments into a pension fund',
      not_allowed: 'What your employer already took off your pay',
    },
    it_contributions: {
      title: 'Social contributions',
      allowed: 'INPS for the self-employed, voluntary payments and degree years bought back',
      not_allowed: 'INPS already taken from your pay',
    },
    it_domestic: {
      title: 'Domestic staff',
      allowed: 'The employer’s INPS share for a cleaner, nanny or carer',
      not_allowed: 'Their wages',
    },
    it_church: {
      title: 'Churches',
      allowed: 'Gifts to the clergy funds of recognised churches',
      not_allowed: 'Collections in cash',
    },
    pt_specific: {
      title: 'Specific deduction',
      allowed: 'Everyone with pay or a pension, or your contributions when they are higher',
    },
    pt_subsistence: {
      title: 'Subsistence minimum',
      allowed: 'Income around the minimum wage',
    },
    pt_jovem: {
      title: 'IRS Jovem',
      allowed: 'A part of your work income, by the year you are in',
    },
    pt_children: {
      title: 'Children',
      allowed: 'Each child up to 25, more for small ones',
    },
    pt_parents: {
      title: 'Parents at home',
      allowed: 'Parents and grandparents on a minimum pension who live with you',
    },
    pt_disability: {
      title: 'Disability',
      allowed: 'You or your family, from 60%',
    },
    pt_general: {
      title: 'Everyday spending',
      allowed: 'Supermarket, power, water, phone, fuel and clothes, with your NIF on the invoice',
      not_allowed: 'Invoices without your NIF\nPurchases for a business',
    },
    pt_health: {
      title: 'Health',
      allowed: 'Doctors, dentists, pharmacy and health insurance',
      not_allowed: 'What an insurer paid back\nItems at 23% VAT without a prescription',
    },
    pt_education: {
      title: 'Education',
      allowed: 'Nursery, school and university fees, schoolbooks and school meals',
      not_allowed: 'Stationery and computers',
    },
    pt_student_rent: {
      title: 'Student rent',
      allowed: 'A student up to 25, over 50 km from home, with a student lease',
      not_allowed: 'Rent you also claim for your own home',
    },
    pt_rent: {
      title: 'Rent',
      allowed: 'A registered lease for the home you live in',
      not_allowed:
        'A second home\nThe part a subsidy pays\nMortgage interest as well: only the larger of the two counts',
    },
    pt_loan: {
      title: 'Mortgage interest',
      allowed: 'A loan for your home signed by the end of 2011',
      not_allowed: 'Repayments of the loan itself\nLoans signed since',
    },
    pt_invoice_vat: {
      title: 'VAT on invoices',
      allowed:
        'The amount e-Fatura shows for restaurants, garages, hairdressers, gyms, vets and transport passes',
      not_allowed: 'The price itself\nInvoices without your NIF',
    },
    pt_ppr: {
      title: 'Retirement savings (PPR)',
      allowed: 'Your own payments into a PPR',
      not_allowed: 'Payments after you retire',
    },
    pt_care_home: {
      title: 'Care home',
      allowed: 'A care home, day centre or home help for you or family on little income',
      not_allowed: 'Medical bills: those are health costs',
    },
    pt_alimony: {
      title: 'Child & spousal support',
      allowed: 'Payments a court or an approved agreement has set',
      not_allowed: 'A child you also claim',
    },
    pt_domestic: {
      title: 'Domestic worker',
      allowed: 'Pay you declare to Social Security',
      not_allowed: 'Undeclared pay',
    },
    pt_donations: {
      title: 'Donations',
      allowed: 'Money given to social and cultural bodies',
      not_allowed: 'Goods\nBodies the law does not name',
    },
    pt_disability_education: {
      title: 'Education with a disability',
      allowed: 'School and rehabilitation for you or a child, from 60%',
      not_allowed: 'What a grant paid',
    },
    pt_union: {
      title: 'Union dues',
      allowed: 'Membership of a trade union',
      not_allowed: 'Fees of a professional order',
    },
    pt_order: {
      title: 'Professional order',
      allowed: 'Fees your profession requires, when they lift the fixed deduction',
      not_allowed: 'Voluntary associations',
    },
    pt_self_social: {
      title: 'Social security for your business',
      allowed: 'Your own contributions, for the part above a tenth of your receipts',
      not_allowed: 'Contributions taken from your pay',
    },
    id_free: {
      title: 'Tax-free amount (PTKP)',
      allowed: 'You, a spouse, and up to three dependants',
    },
    id_job: {
      title: 'Job expense',
      allowed: 'Everyone with a permanent job (biaya jabatan)',
    },
    id_pension: {
      title: 'JHT & JP',
      allowed: 'Your own share of both BPJS Ketenagakerjaan contributions, on your BPA1',
      not_allowed: 'BPJS Kesehatan\nYour employer’s share',
    },
    id_own_pension: {
      title: 'Pension paid yourself',
      allowed: 'Payments tied to your pay into a licensed pension fund (DPLK)',
      not_allowed: 'Life insurance\nWhat your BPA1 already shows',
    },
    id_zakat: {
      title: 'Zakat',
      allowed:
        'Zakat on income or wealth through BAZNAS or a listed LAZ, with a receipt\nNo more than your religion requires',
      not_allowed: 'Infak and sedekah\nZakat given straight to people, or already on your BPA1',
    },
    id_religious: {
      title: 'Compulsory religious giving',
      allowed: 'Christian, Catholic, Buddhist, Hindu or Khonghucu bodies on DJP’s list',
      not_allowed: 'Voluntary gifts\nBodies that are not on the list',
    },
    ph_pera: {
      title: 'PERA',
      allowed: 'Deposits on the PERA certificate (Form 2337) you use this year',
      not_allowed: 'Pag-IBIG MP2\nOrdinary funds and insurance',
    },
    ph_bonus: {
      title: '13th month pay & bonuses',
      allowed: '13th month pay, bonuses and other benefits, up to the tax-free limit',
      not_allowed: 'Your regular pay',
    },
    ph_contributions: {
      title: 'SSS, PhilHealth & Pag-IBIG',
      allowed: 'Your own compulsory contributions, or GSIS in government',
      not_allowed: 'MP2 and other voluntary savings\nYour employer’s share',
    },
    ph_union: {
      title: 'Union dues',
      allowed: 'Dues taken from your pay',
      not_allowed: 'Fees of professional bodies',
    },
    ph_small_benefits: {
      title: 'Small benefits',
      allowed: 'Rice, uniform, medical and similar benefits inside the BIR’s limits (de minimis)',
      not_allowed: 'What is above those limits',
    },
    ph_donations: {
      title: 'Donations',
      allowed: 'Accredited charities, churches and schools, from a business',
      not_allowed: 'Gifts to people\nGroups without accreditation',
    },
    ph_standard: {
      title: 'Standard deduction',
      allowed: 'A set share of your sales, without receipts',
    },
    ph_flat_free: {
      title: 'Tax-free sales',
      allowed: 'Everyone on the 8% rate without a salary',
    },
    pl_costs: {
      title: 'Employee costs',
      allowed: 'Everyone with a job\nMore when you live in another town',
    },
    pl_free_pay: {
      title: 'Pay free of tax',
      allowed:
        'Pay from a job or a mandate contract, up to the yearly limit\nA business too, except under 26',
    },
    pl_child_relief: {
      title: 'Child relief',
      allowed:
        'Each child, more from the third\nThe unused part is paid out, up to your contributions',
    },
    pl_social: {
      title: 'Social contributions',
      allowed: 'Your own share, on your PIT-11',
      not_allowed: 'Your employer’s share\nThe 9% health contribution',
    },
    pl_own_social: {
      title: 'Social security for your business',
      allowed: 'ZUS contributions for yourself',
      not_allowed: 'Contributions for your staff: those are costs',
    },
    pl_own_health: {
      title: 'Health contributions',
      allowed: 'The health part of your own ZUS payments',
      not_allowed: 'Private health cover',
    },
    pl_author: {
      title: 'Author’s costs',
      allowed:
        'The fifty percent costs on your PIT-11, for creative work\nOne limit together with pay free of tax',
      not_allowed: 'Work without a transfer of author’s rights',
    },
    pl_tickets: {
      title: 'Season tickets',
      allowed: 'Named bus, train or city passes for work, when they cost more than the lump sum',
      not_allowed: 'Fuel and single tickets',
    },
    pl_union: {
      title: 'Union dues',
      allowed: 'Dues to a trade union, paid directly or from your pay',
      not_allowed: 'Dues to other bodies',
    },
    pl_ikze: {
      title: 'IKZE',
      allowed: 'Your own payments into an IKZE pension account',
      not_allowed: 'IKE and PPK',
    },
    pl_internet: {
      title: 'Internet',
      allowed: 'Home or mobile internet on a bill\nIn two years in a row, once in a lifetime',
      not_allowed: 'The router and installation',
    },
    pl_thermo: {
      title: 'Home energy works',
      allowed:
        'Insulation, windows, a heat pump or solar panels on a house you own\n53,000 zł a person in all, not every year',
      not_allowed: 'Gas boilers and air conditioners\nWhat a subsidy paid',
    },
    pl_rehab: {
      title: 'Disability costs',
      allowed:
        'Therapy, rehabilitation stays and medical devices\nCar use, a guide, an assistance dog and incontinence products: up to 2,280 zł each',
      not_allowed: 'Household appliances\nCosts paid back',
    },
    pl_medicines: {
      title: 'Medicine with a disability',
      allowed: 'Medicine a specialist recommends: enter what each month cost above 100 zł',
      not_allowed: 'Medicine without a specialist’s advice',
    },
    pl_mortgage: {
      title: 'Interest on an old home loan',
      allowed: 'A loan taken from 2002 to 2006',
      not_allowed:
        'Loans from 2007 on\nRepayments of the loan itself\nThe part of a loan above the limit for the year your home was finished',
    },
    pl_donations: {
      title: 'Donations',
      allowed:
        'Transfers to charities and parishes\nDonated blood: 130 zł a litre, 260 zł from 2027',
      not_allowed: 'Cash and gifts to people',
    },
    pl_church_care: {
      title: 'Church charity work',
      allowed: 'Gifts for the care work of a church, with a report on their use',
      not_allowed: 'Gifts for worship',
    },
    se_capital: {
      title: 'Interest, dividends & gains',
      allowed: 'Bank interest, dividends and gains on sales',
      not_allowed: 'An ISK account: only its yearly standard income counts',
    },
    se_basic: {
      title: 'Basic allowance',
      allowed: 'Everyone with income\nMore for older people',
    },
    se_job: {
      title: 'Job tax credit',
      allowed: 'Pay or profit from work',
    },
    se_pension_fee: {
      title: 'Pension fee credit',
      allowed: 'All of the pension fee you pay',
    },
    se_earned: {
      title: 'Earned income credit',
      allowed: 'Income above a small yearly amount',
    },
    se_region: {
      title: 'Regional reduction',
      allowed: 'Northern and inland municipalities',
    },
    se_travel: {
      title: 'Travel to work',
      allowed: 'Season tickets, or your own car when it saves two hours a day',
      not_allowed: 'Days at home\nParking',
    },
    se_work_costs: {
      title: 'Other work costs',
      allowed: 'Tools, protective clothing and licences your job requires',
      not_allowed: 'Ordinary clothes, a desk or a phone\nWhat your employer supplies',
    },
    se_away: {
      title: 'Work away from home',
      allowed:
        'Rent at a workplace over 50 km away, and meals in the first month\nOne trip home a week',
      not_allowed: 'Visits by your family',
    },
    se_business_trips: {
      title: 'Business trips',
      allowed: 'Your own car, and days away overnight',
      not_allowed: 'Trips your employer paid for',
    },
    se_pension: {
      title: 'Pension savings',
      allowed: 'Your own pension policy or IPS account',
      not_allowed:
        'Savings in an ISK\nMore than a share of your business profit, when a job pays into a pension for you',
    },
    se_support: {
      title: 'Support for a former spouse',
      allowed: 'Regular maintenance that is agreed or set by a court',
      not_allowed: 'Child support',
    },
    se_interest: {
      title: 'Interest on loans',
      allowed: 'A mortgage, a secured car loan or a loan on listed shares',
      not_allowed: 'Loans without security\nStudent loans',
    },
    se_unemployment: {
      title: 'Unemployment fund',
      allowed: 'The fee to your a-kassa',
      not_allowed: 'Union dues and income insurance',
    },
    se_gifts: {
      title: 'Donations',
      allowed:
        'Money to a charity Skatteverket approves, at least 200 kr each time and 2,000 kr in the year',
      not_allowed: 'Goods\nBodies that are not approved',
    },
    se_rut: {
      title: 'Household services (RUT)',
      allowed: 'Labour for cleaning, gardening, moving and childcare',
      not_allowed: 'Materials and travel\nCash',
    },
    se_rot: {
      title: 'Home repairs (ROT)',
      allowed: 'Labour for repairs and extensions of a home you own',
      not_allowed: 'Materials\nA home you rent',
    },
    se_solar: {
      title: 'Solar panels',
      allowed: 'Labour and materials for panels on a home you own',
      not_allowed: 'A new fuse box',
    },
    se_charger: {
      title: 'Battery & charging point',
      allowed: 'Labour and materials for a battery with solar panels, or a car charger',
      not_allowed: 'A battery without solar panels',
    },
    no_savings: {
      title: 'Interest received',
      allowed: 'Interest on bank deposits, pre-filled on your return',
      not_allowed: 'Interest you paid',
    },
    no_dividends: {
      title: 'Dividends & share gains',
      allowed: 'Dividends and gains, less losses and the shielding deduction (skjermingsfradrag)',
      not_allowed: 'Funds in a share savings account you have not taken out',
    },
    no_allowance: {
      title: 'Personal allowance',
      allowed: 'Everyone who lives in Norway',
    },
    no_flat: {
      title: 'Minimum deduction',
      allowed: 'A share of pay or pension, instead of real work costs',
    },
    no_north: {
      title: 'Northern deduction',
      allowed: 'Finnmark and Nord-Troms, with a lower rate too',
    },
    no_young: {
      title: 'Job deduction for the young',
      allowed: 'Young people chosen by lot for the trial, less at higher pay',
    },
    no_pension: {
      title: 'Pension credit',
      allowed: 'A state old-age pension, less as it grows',
    },
    no_interest: {
      title: 'Interest on loans',
      allowed: 'Mortgage, student, car and consumer loans, and your part of a housing co-op’s loan',
      not_allowed: 'Repayments of the loan itself\nDebt collection fees',
    },
    no_childcare: {
      title: 'Childcare',
      allowed: 'Kindergarten, after-school care or a childminder',
      not_allowed: 'Meals\nSports and holiday camps',
    },
    no_ips: {
      title: 'Pension savings (IPS)',
      allowed: 'Your own payments into an IPS account by 31 December',
      not_allowed: 'Ordinary fund and share accounts',
    },
    no_donations: {
      title: 'Donations',
      allowed: 'Money to an approved organisation, at least 500 kr to one of them in the year',
      not_allowed: 'Goods\nGifts the organisation did not report',
    },
    no_work_costs: {
      title: 'Actual work costs',
      allowed:
        'Tools, work clothes, a home office or moving for a job, when they beat the minimum deduction',
      not_allowed: 'Studying for a new degree\nCommuting, which has a row of its own',
    },
    no_union: {
      title: 'Union dues',
      allowed: 'Dues to a union with a collective agreement',
      not_allowed: 'A second limit for a second union',
    },
    no_travel: {
      title: 'Travel to work & visits home',
      allowed:
        'The shortest route by any transport\nTolls and ferries over 3,300 kr a year, when a car saves two hours a day',
      not_allowed: 'Parking\nLess than 2.5 km each way',
    },
    no_lodging: {
      title: 'Living away for work',
      allowed:
        'Rent and power where you stay overnight for work\nMeals, only where you cannot cook',
      not_allowed: 'What your employer covers\nMore than 24 months at one place',
    },
    no_work_pension: {
      title: 'Pension through your job',
      allowed: 'Your own part, taken from your pay',
      not_allowed: 'What your employer pays',
    },
    no_bsu: {
      title: 'Home savings (BSU)',
      allowed: 'Deposits by 31 December, until the year you turn 33, up to 300,000 kr in all',
      not_allowed: 'A year in which you own a home\nInterest the account earned',
    },
    dk_savings: {
      title: 'Interest received',
      allowed: 'Interest from banks and loans you gave',
      not_allowed: 'Dividends, which have a row of their own',
    },
    dk_dividends: {
      title: 'Dividends & share gains',
      allowed: 'Dividends and gains on shares',
      not_allowed: 'An aktiesparekonto, which has a tax of its own',
    },
    dk_personal: {
      title: 'Personal allowance',
      allowed:
        'Everyone; what you do not use goes to your spouse\nWhat your spouse does not use is not counted here',
    },
    dk_employment: {
      title: 'Employment deduction',
      allowed: 'Everyone with work, worked out from pay and pension',
    },
    dk_job: {
      title: 'Job deduction',
      allowed: 'Everyone with work above a yearly amount',
    },
    dk_single_parent: {
      title: 'Single parent deduction',
      allowed: 'Single parents with work',
    },
    dk_senior: {
      title: 'Senior deduction',
      allowed: 'People with work in the last years before pension age',
    },
    dk_pension_extra: {
      title: 'Extra pension deduction',
      allowed: 'A share of what you and your job pay into pensions',
    },
    dk_commute_extra: {
      title: 'Extra commuting deduction',
      allowed: 'Lower incomes, on top of the commuting deduction',
    },
    dk_interest_relief: {
      title: 'Interest relief',
      allowed: 'Net interest you pay, up to a yearly limit',
    },
    dk_green: {
      title: 'Green cheque',
      allowed: 'Children, up to two, and pensioners, on lower incomes',
    },
    dk_pension: {
      title: 'Private pension (ratepension)',
      allowed: 'Your own payments into a ratepension',
      not_allowed:
        'Aldersopsparing\nWhat your pay already paid in: a ratepension there uses up the same limit',
    },
    dk_interest: {
      title: 'Interest on loans',
      allowed: 'Mortgage, bank, card and student loans',
      not_allowed: 'Repayments of the loan itself\nInterest on tax debt',
    },
    dk_commuting: {
      title: 'Commuting',
      allowed:
        'Each day at work, above 24 km there and back, by any transport\nAbove 120 km a day, enter half of the kilometres\nIn an outlying municipality all of them count, at 3.51 kr (2.70 from 2027)',
      not_allowed: 'Days at home or ill\nA company car',
    },
    dk_union: {
      title: 'Union dues',
      allowed: 'Normal dues your union reported',
      not_allowed: 'The part for an a-kasse',
    },
    dk_akasse: {
      title: 'Unemployment insurance',
      allowed: 'A-kasse, efterløn and fleksydelse',
      not_allowed: 'Union dues',
    },
    dk_services: {
      title: 'Help at home',
      allowed: 'Labour for cleaning, childcare at home or gardening, paid digitally',
      not_allowed: 'Materials\nCash',
    },
    dk_renovation: {
      title: 'Green renovation',
      allowed: 'Labour for insulation, windows or a heat pump, by a VAT-registered firm',
      not_allowed: 'Materials and new building\nWork with a public subsidy',
    },
    dk_exercise: {
      title: 'Exercise & music lessons',
      allowed: 'A commercial gym, yoga or music lessons, if you are 30 or older',
      not_allowed: 'Sports clubs\nSubsidised evening classes',
    },
    dk_work_costs: {
      title: 'Other work costs',
      allowed: 'Courses that keep your skills up and professional books',
      not_allowed: 'Ordinary clothes and food\nFurther education',
    },
    dk_travel: {
      title: 'Work travel & double household',
      allowed: 'Meals and lodging at a temporary workplace, for 24 hours or longer',
      not_allowed: 'Day trips\nWhat your employer covers',
    },
    dk_child_support: {
      title: 'Child support',
      allowed: 'Payments under a written agreement, for the part above the monthly amount',
      not_allowed: 'A child registered with you',
    },
    dk_spouse_support: {
      title: 'Support for a former spouse',
      allowed: 'Payments after a separation or divorce',
      not_allowed: 'Payments while you live together',
    },
    dk_charity: {
      title: 'Donations',
      allowed: 'Approved charities and faith groups that have your CPR number',
      not_allowed: 'Membership fees\nPurchases',
    },
    tr_contributions: {
      title: 'Social security',
      allowed: 'Everyone with a wage, by a yearly ceiling',
    },
    tr_minimum_wage: {
      title: 'Minimum wage exemption',
      allowed: 'The tax on the minimum wage, for everyone with a wage',
    },
    tr_disability: {
      title: 'Disability allowance',
      allowed:
        'By degree, for you or someone you support\nFor a freelance profession too, but not for a trader with full books',
    },
    tr_rent_free: {
      title: 'Tax-free rent',
      allowed:
        'Rent from homes you let, one amount a year for all of them: up to that you do not declare it\nNot for a shop or an office',
    },
    tr_rent_costs: {
      title: 'Flat costs of rent',
      allowed: 'A set share of the rent, without receipts',
    },
    tr_insurance: {
      title: 'Health & personal insurance',
      allowed: 'Health, accident, death or disability cover for you, your spouse and children',
      not_allowed: 'Private pension (BES)\nCover for next year',
    },
    tr_life: {
      title: 'Life insurance with savings',
      allowed: 'Premiums for you, your spouse and children',
      not_allowed: 'Private pension (BES)',
    },
    tr_union: {
      title: 'Union dues',
      allowed: 'Dues on your payslip or a union receipt',
      not_allowed: 'Fees of other associations',
    },
    tr_education: {
      title: 'Education',
      allowed:
        'Private school, nursery, courses, books and the school bus, with an invoice\nFor you, your spouse and children under 18 (25 if studying)',
      not_allowed: 'State and foundation university fees\nSchools abroad',
    },
    tr_health: {
      title: 'Health',
      allowed:
        'Examinations, tests, surgery, medicine, glasses and lenses, with an invoice\nFor you, your spouse and children under 18 (25 if studying)',
      not_allowed: 'Treatment abroad',
    },
    tr_donations: {
      title: 'Donations',
      allowed:
        'Public bodies, associations for public benefit and foundations with a tax exemption',
      not_allowed: 'Other associations\nGifts to people',
    },
    tr_donations_full: {
      title: 'Donations without a limit',
      allowed:
        'Cash to Kızılay, Yeşilay or Darülaceze\nPublic schools, hospitals and AFAD campaigns',
      not_allowed: 'Private schools and clinics\nPrivate campaigns',
    },
    tr_bagkur: {
      title: 'Bağ-Kur',
      allowed: 'Premiums you paid in the year for yourself',
      not_allowed: 'Premiums still owed',
    },
    tr_export: {
      title: 'Services for clients abroad',
      allowed:
        'Profit from software, design, engineering or data work for a client abroad, brought to Türkiye in time',
      not_allowed: 'Services used in Türkiye',
    },
    ua_rent: {
      title: 'Rent received',
      allowed: 'Rent for a home or another building, taxed at 5%',
      not_allowed:
        'Land, taxed at 18%: enter it under other income\nRent from a company or sole trader, who takes the tax already',
    },
    ua_rent_before: {
      title: 'Rent before 23 October 2026',
      allowed: 'Rent for property received while the old rate applied',
      not_allowed: 'Rent received since then',
    },
    ua_benefit: {
      title: 'Social tax benefit (ПСП)',
      allowed: 'What your employer left untaxed each month, on your income certificate',
      not_allowed: 'Two employers at the same time',
    },
    ua_education: {
      title: 'Education',
      allowed:
        'Fees for a Ukrainian kindergarten, school, music or sports school, vocational school or university\nFor you, your spouse, parents, children or a child in your care',
      not_allowed: 'Schools abroad\nDormitories',
    },
    ua_mortgage: {
      title: 'Mortgage interest',
      allowed: 'Interest on the loan for your main home; above 100 m², only the part for 100 m²',
      not_allowed: 'Repayments of the loan itself\nA second home\nAfter the tenth year',
    },
    ua_life: {
      title: 'Life insurance & pension',
      allowed: 'Your own life policy of five years or longer, a pension fund or a pension deposit',
      not_allowed:
        'Medical, car or travel insurance\nMonths without cover: the limit goes by the month',
    },
    ua_life_family: {
      title: 'Family’s life insurance & pension',
      allowed: 'Policies and pension payments for a spouse, parents or children',
      not_allowed:
        'Medical, car or travel insurance\nMonths without cover: the limit goes by the month',
    },
    ua_rent_home: {
      title: 'Rent',
      allowed: 'The home you rent, under a proper contract',
      not_allowed: 'When the state pays you for housing',
    },
    ua_housing: {
      title: 'Affordable housing',
      allowed: 'Costs of a home under a state affordable housing programme',
      not_allowed: 'єОселя, where only the interest counts\nAn ordinary home purchase',
    },
    ua_fertility: {
      title: 'Fertility treatment',
      allowed: 'Assisted reproduction, with the receipts in your name',
      not_allowed: 'Medicine and other treatment',
    },
    ua_adoption: {
      title: 'Adoption',
      allowed: 'State services and duty for an adoption',
      not_allowed: 'Other costs',
    },
    ua_vehicle: {
      title: 'Vehicle conversion',
      allowed: 'Your own car converted to gas or biofuel',
      not_allowed: 'Electric conversion\nBuying or repairing a car',
    },
    ua_donations: {
      title: 'Donations',
      allowed: 'Money or goods to a body in the Register of non-profit organisations',
      not_allowed: 'Volunteers’ personal cards\nUNITED24 and National Bank accounts',
    },
    br_flat: {
      title: 'Flat discount',
      allowed: 'Everyone, in place of all other claims',
    },
    br_dependants: {
      title: 'Dependants',
      allowed: 'Each person you support, in the full model',
    },
    br_senior: {
      title: 'Pension from 65',
      allowed: 'A part of every pension from the month you turn 65',
    },
    br_reduction: {
      title: 'Reduction for lower incomes',
      allowed: 'Lower incomes, and below a yearly limit all of the tax',
    },
    br_inss: {
      title: 'INSS',
      allowed: 'Social security taken from your salary, or paid yourself',
      not_allowed: 'INSS on the 13th salary\nA domestic worker’s INSS',
    },
    br_health: {
      title: 'Health',
      allowed:
        'Doctors, dentists, psychologists, hospitals, tests and health plans, for you and your dependants',
      not_allowed: 'Medicine and vaccines outside a hospital bill\nWhat a plan paid back',
    },
    br_education: {
      title: 'Education',
      allowed: 'School, university, technical and postgraduate fees, for you and your dependants',
      not_allowed: 'Language, music and sports classes\nBooks, uniforms and exam courses',
    },
    br_pension: {
      title: 'Private pension (PGBL)',
      allowed:
        'Payments into a PGBL or your own share of a plan at work\nOnly if you also pay into INSS or a public servants’ scheme, or draw its pension',
      not_allowed: 'VGBL\nYour employer’s share',
    },
    br_alimony: {
      title: 'Alimony',
      allowed: 'Money a court, or a public deed, has set',
      not_allowed: 'Voluntary payments\nA child you also claim as a dependant',
    },
    br_funds: {
      title: 'Children’s & elderly funds, culture',
      allowed:
        'Official funds for children and older people\nApproved culture and recycling projects',
      not_allowed:
        'Gifts straight to a charity\nPolitical parties\nRouanet projects under article 26, which count in part',
    },
    br_sport: {
      title: 'Sport projects',
      allowed: 'Projects approved by the Ministry of Sport',
      not_allowed: 'Club membership',
    },
    mx_exempt: {
      title: 'Exempt pay',
      allowed:
        'The exempt part of your Christmas bonus, holiday premium, profit share and overtime',
      not_allowed: 'Your ordinary pay',
    },
    mx_blind: {
      title: 'Flat 35% off rent',
      allowed: 'Everyone who does not claim actual costs',
    },
    mx_dividends: {
      title: 'Dividends',
      allowed: 'Dividends of Mexican companies\nA further 10% is withheld for good: leave it out',
      not_allowed: 'The gain on listed shares, taxed apart',
    },
    mx_predial: {
      title: 'Property tax',
      allowed: 'The predial of the property you let',
      not_allowed: 'Other costs: the flat 35% covers them',
    },
    mx_medical: {
      title: 'Medical costs',
      allowed:
        'Doctors, dentists, psychologists, nutritionists, hospitals and tests, with a CFDI\nYours, your spouse’s, parents’, children’s or grandchildren’s',
      not_allowed: 'Medicine from a pharmacy\nWhat an insurer paid',
    },
    mx_glasses: {
      title: 'Glasses',
      allowed: 'Prescription glasses, with the lenses described on the CFDI',
      not_allowed: 'Sunglasses',
    },
    mx_insurance: {
      title: 'Health insurance',
      allowed:
        'Premiums for medical cover for you, your spouse, parents, children or grandchildren',
      not_allowed: 'Life and car insurance',
    },
    mx_mortgage: {
      title: 'Mortgage interest',
      allowed: 'The real interest on your lender’s yearly statement',
      not_allowed:
        'Repayments and nominal interest\nA home you let\nThe part of a loan above 750,000 UDIS, about $6.5 million',
    },
    mx_bus: {
      title: 'School bus',
      allowed: 'A bus the school of your child or grandchild makes every pupil pay for',
      not_allowed: 'Optional transport and petrol',
    },
    mx_funeral: {
      title: 'Funeral',
      allowed: 'The funeral of your spouse, a parent, grandparent, child or grandchild',
      not_allowed: 'Plans paid ahead of use',
    },
    mx_donations: {
      title: 'Donations',
      allowed:
        'Bodies on SAT’s list (donatarias autorizadas)\nThe limit follows last year’s income; this year’s stands in for it here',
      not_allowed: 'Gifts to people',
    },
    mx_tuition: {
      title: 'Private school',
      allowed:
        'Monthly fees from preescolar to bachillerato, at a school with RVOE\nA child who changed level in the year: the higher limit',
      not_allowed: 'Enrolment, books and uniforms\nUniversity',
    },
    mx_retirement: {
      title: 'Retirement savings',
      allowed: 'Long-term voluntary savings in your Afore, or a personal retirement plan',
      not_allowed: 'Your employer’s payments\nSavings you can take out before 65',
    },
    mx_savings: {
      title: 'Special savings accounts',
      allowed: 'Accounts, insurance or funds under article 185',
      not_allowed: 'Ordinary savings',
    },
    mx_disability: {
      title: 'Costs of a disability',
      allowed: 'Treatment, nursing and devices, with a certificate of 50% or more',
      not_allowed: 'Invoices that do not name the disability',
    },
    in_standard: {
      title: 'Standard deduction',
      allowed: 'Everyone with a salary or pension',
    },
    in_repairs: {
      title: 'Thirty percent of rent',
      allowed: 'Everyone who lets a home, for repairs and insurance',
    },
    in_disability: {
      title: 'Disability',
      allowed: 'You, with a certificate',
    },
    in_dependant_care: {
      title: 'Care of a disabled relative',
      allowed:
        'Treatment, nursing, training and rehabilitation you paid for\nAn approved insurance scheme for them',
      not_allowed: 'A relative without a certificate, or who claims for themselves',
    },
    in_first_home_loan: {
      title: 'Extra interest on a first home',
      allowed:
        'Interest above the limit for a home loan, on a loan approved from April 2019 to March 2022\nYour first home, with a stamp value up to ₹45 lakh',
      not_allowed: 'Loans approved later',
    },
    in_vehicle_loan: {
      title: 'Electric vehicle loan',
      allowed: 'Interest on a loan approved from April 2019 to March 2023',
      not_allowed: 'Repayments of the loan itself\nLoans approved later',
    },
    in_rebate: {
      title: 'Rebate',
      allowed: 'Lower incomes: no tax below a yearly limit, which is higher in the new regime',
    },
    in_savings: {
      title: 'Savings and insurance (80C)',
      allowed:
        'EPF, PPF, ELSS, NSC, Sukanya and a 5-year tax-saver deposit\nLife insurance, tuition for two children, home loan principal',
      not_allowed: 'Your employer’s EPF share\nLife insurance for your parents',
    },
    in_rent: {
      title: 'Rent',
      allowed:
        'The home you rent and live in, with rent receipts\nRent paid to a parent who owns the home',
      not_allowed:
        'A home you own, or your spouse or child owns where you live\nThe landlord’s PAN is missing for rent above ₹1 lakh',
    },
    in_health: {
      title: 'Health insurance',
      allowed:
        'Premiums for you, your spouse and children, not in cash\nCheck-ups, up to ₹5,000\nMedical bills of anyone of 60 or older without insurance',
      not_allowed: 'Cover your employer pays for\nIn-laws, brothers and sisters',
    },
    in_health_parents: {
      title: 'Health insurance for parents',
      allowed:
        'Premiums for your parents, not in cash\nMedical bills of a parent of 60 or older without insurance',
      not_allowed: 'In-laws',
    },
    in_home_loan: {
      title: 'Home loan interest',
      allowed: 'Interest on the home you live in, once it is finished',
      not_allowed:
        'Repayments of the loan itself: those are savings (80C)\nMore than ₹30,000 for repairs, or for a home finished over five years after the loan',
    },
    in_municipal_tax: {
      title: 'Municipal tax',
      allowed: 'Property tax you paid in the year on the home you let',
      not_allowed: 'Society charges and repairs: the thirty percent covers them',
    },
    in_let_interest: {
      title: 'Loan interest on a let home',
      allowed: 'Interest on the loan for the home you let',
      not_allowed: 'Repayments of the loan itself',
    },
    in_nps: {
      title: 'Extra NPS',
      allowed: 'Your own deposits into NPS, on top of 80C',
      not_allowed: 'Rupees already counted under 80C\nYour employer’s share',
    },
    in_nps_employer: {
      title: 'Employer’s NPS',
      allowed: 'What your employer pays into your NPS, in both regimes',
      not_allowed: 'Your own deposits',
    },
    in_education_loan: {
      title: 'Education loan interest',
      allowed: 'Interest on a bank loan for study after class 12\nFor up to eight years',
      not_allowed: 'Repayments of the loan itself\nLoans from family',
    },
    in_deposit_interest: {
      title: 'Interest on deposits',
      allowed:
        'Savings account interest, already in your other income\nFrom 60, all interest on deposits',
      not_allowed: 'Fixed deposits before 60\nBonds',
    },
    in_illness: {
      title: 'Serious illness',
      allowed:
        'Cancer, kidney failure and other listed illnesses, with a specialist’s prescription\nYours or a dependant’s, a parent included',
      not_allowed: 'Ordinary illness\nWhat insurance paid',
    },
    in_donations: {
      title: 'Donations',
      allowed: 'Approved charities, by bank, with Form 114',
      not_allowed: 'Cash above ₹2,000\nGoods and food',
    },
    in_donations_full: {
      title: 'Donations to national funds',
      allowed: 'PM CARES, the PM’s and Chief Ministers’ relief funds',
      not_allowed: 'Cash above ₹2,000',
    },
    in_professional_tax: {
      title: 'Professional tax',
      allowed: 'State tax taken from your pay',
      not_allowed: 'Income tax and EPF',
    },
    in_child_allowance: {
      title: 'Children’s allowances',
      allowed:
        'Allowances your employer pays for two children: up to ₹3,000 a month each for school, ₹9,000 for a hostel',
      not_allowed: 'School fees without an allowance',
    },
    cn_basic: {
      title: 'Basic deduction',
      allowed: 'Everyone, for the full year',
    },
    cn_children: {
      title: 'Children',
      allowed: 'Each child from birth to the end of full-time study, by the month',
    },
    cn_elders: {
      title: 'Parents of 60 or older',
      allowed: 'One amount for both parents, shared with brothers and sisters',
    },
    cn_rent: {
      title: 'Rent',
      allowed: 'A flat amount by city, whatever the rent',
    },
    cn_loan: {
      title: 'First-home loan',
      allowed: 'A flat amount a month, whatever the interest',
    },
    cn_study: {
      title: 'Further study',
      allowed: 'A degree course in China by the month\nA certificate on the official list, once',
    },
    cn_bonus: {
      title: 'Year-end bonus',
      allowed: 'The bonus paid once a year (全年一次性奖金), taxed apart when that costs less',
      not_allowed: 'Monthly and quarterly bonuses: those are pay',
    },
    cn_contributions: {
      title: 'Social insurance & housing fund',
      allowed:
        'Your own share of pension, medical, unemployment and housing fund\nRates differ by city: take the figure from your payslip',
      not_allowed: 'Your employer’s share',
    },
    cn_pension: {
      title: 'Personal pension',
      allowed: 'Paid into your 个人养老金 account this year',
      not_allowed: 'Other pension products',
    },
    cn_illness: {
      title: 'Serious illness',
      allowed:
        'Costs inside the public insurance list you paid yourself\nFor you, your spouse or children under 18, one person at a time',
      not_allowed: 'Items outside the list\nYour parents’ bills',
    },
    cn_health_insurance: {
      title: 'Tax-favoured health insurance',
      allowed: 'A policy with a tax code (税优识别码)',
      not_allowed: 'Any other health insurance',
    },
    cn_annuity: {
      title: 'Workplace pension',
      allowed:
        'Your own share of a company or occupational annuity, on pay up to three average wages of your city',
      not_allowed: 'Your employer’s share',
    },
    cn_donations: {
      title: 'Donations',
      allowed: 'Through a qualified charity or a government office, with a receipt',
      not_allowed: 'Gifts straight to a person',
    },
    nz_earner: {
      title: 'Independent earner credit',
      allowed: 'A middle income, without family credits or a benefit',
    },
    nz_donations: {
      title: 'Donations',
      allowed:
        'Schools, kindergartens, churches and approved charities, $5 or more each\nPaid out even when you owe no tax',
      not_allowed: 'School and course fees, raffle tickets and goods\nGifts through your pay',
    },
    nz_family_boost: {
      title: 'FamilyBoost',
      allowed: 'Fees of a licensed early childhood centre, claimed each quarter',
      not_allowed: 'Fees the Childcare Subsidy pays\nDonations to the centre',
    },
    nz_income_protection: {
      title: 'Income protection',
      allowed: 'Cover whose payout is taxed',
      not_allowed: 'Life insurance',
    },
    nz_tax_agent: {
      title: 'Tax agent',
      allowed: 'A fee for preparing your return\nInterest you paid Inland Revenue',
      not_allowed: 'Penalties',
    },
    nz_investment_costs: {
      title: 'Investment costs',
      allowed: 'Interest on a loan for shares\nCommission on interest or dividends',
      not_allowed: 'Bank fees and home loan interest',
    },
    nz_imputation: {
      title: 'Imputation credits',
      allowed:
        'Credits on New Zealand dividends, also in your other income\nNever paid out: what is left goes to next year',
      not_allowed: 'Foreign dividends',
    },
    jp_disaster: {
      title: 'Clearing up after a disaster',
      allowed: 'Removing rubble and repairs after a storm, an earthquake or snow, within a year',
      not_allowed: 'What insurance paid',
    },
    th_gpf: {
      title: 'Government pension fund (GPF)',
      allowed: 'Your own contributions as a civil servant (กบข.)',
      not_allowed: 'The government’s contributions',
    },
    th_spouse_life: {
      title: 'Spouse’s life insurance',
      allowed: 'A policy of ten years or longer for a spouse with no income, married all year',
      not_allowed: 'A spouse who earns: they claim it themselves',
    },
    de_spouse_work: {
      title: 'Your spouse’s work costs',
      allowed: 'Commuting, days at home, equipment and courses of the other person on your return',
      not_allowed: 'Your own costs, which have rows of their own',
    },
    de_riester: {
      title: 'Riester contract',
      allowed:
        'Your own payments, without the state allowances\nA contract from before 2027: newer ones have other limits, not worked out here',
      not_allowed: 'A contract without a certificate\nThe basic pension (Rürup)',
    },
    pl_internet_last: {
      title: 'Internet, second year',
      allowed: 'Home or mobile internet on a bill, if you first claimed it for 2026',
      not_allowed: 'A first claim: the relief has ended\nThe router and installation',
    },
    fr_spouse_costs: {
      title: 'Your spouse’s work costs',
      allowed: 'Commuting, by the official scale\nMeals away from home, work clothes and courses',
      not_allowed: 'More than 40 km each way without a reason\nWhat the employer paid back',
    },
    mx_subsidy: {
      title: 'Employment subsidy',
      allowed: 'The months your payslips show one, for low pay',
      not_allowed: 'Months of higher pay',
    },
    mx_business_income: {
      title: 'Business income',
      allowed: 'Fees and sales with a CFDI',
      not_allowed: 'Income under RESICO, which has a return of its own',
    },
    ph_donations_full: {
      title: 'Donations that count in full',
      allowed: 'Priority projects of the government\nAccredited NGOs whose certificate says so',
      not_allowed: 'Other gifts to accredited charities',
    },
    es_disabled_family: {
      title: 'Disability in the family',
      allowed:
        'Each child or parent of yours with a certificate, while you work or draw a benefit\nHalf each for children both parents claim\nPaid out even when you owe no tax',
    },
    us_scholarship: {
      title: 'School scholarship gifts',
      allowed: 'Cash gifts to a scholarship group on your state’s list',
      not_allowed:
        'Gifts in a state that has not joined\nThe same gift claimed as a donation\nWhat a state credit already gives back',
    },
    id_borne: {
      title: 'Tax the State pays',
      allowed:
        'Pay up to Rp10 million a month in the trades it covers\nYour employer adds it to your pay',
    },
    kr_insurance_disabled: {
      title: 'Insurance for a disability',
      allowed: 'A policy only for disabled people, for you or a dependant',
      not_allowed: 'The same premium counted above',
    },
    kr_religious: {
      title: 'Religious donations',
      allowed: 'Churches, temples and other religious bodies',
      not_allowed: 'Offerings without a receipt',
    },
    se_rental_income: {
      title: 'Rent',
      allowed: 'Rent for your own house or holiday home: 40,000 kr and a fifth of it stay untaxed',
      not_allowed: 'A co-op flat, where the monthly fee counts instead of the fifth',
    },
    ie_widowed_parent: {
      title: 'Widowed parent credit',
      allowed: 'A parent with a child at home, in the five years after a spouse died',
    },
    it_pay_bonus: {
      title: 'Bonuses for lower pay',
      allowed:
        'Employees who did not get these bonuses in their pay\nPaid out even when you owe no tax',
    },
    de_alimony: {
      title: 'Support for a former spouse',
      allowed:
        'Maintenance, with their consent on Anlage U\nTheir basic health insurance comes on top, not counted here',
      not_allowed: 'Child support',
    },
    it_alimony: {
      title: 'Support for a former spouse',
      allowed: 'Regular payments a court has set',
      not_allowed: 'Child support\nOne lump sum',
    },
    it_disabled_care: {
      title: 'Care for a disability',
      allowed:
        'Nurses, therapists, care staff, family doctors and medicines, for you or close family',
      not_allowed: 'Specialists and surgery: those are medical costs',
    },
    it_music: {
      title: 'Children’s music',
      allowed: 'Conservatories, choirs, bands and registered music schools, from 5 to 18',
      not_allowed: 'Private lessons\nAn income above €36,000',
    },
    it_agent: {
      title: 'Estate agent',
      allowed: 'The fee for buying your main home',
      not_allowed: 'A home you let or a second home',
    },
    it_funeral: {
      title: 'Funeral',
      allowed: 'The funeral of anyone, up to the limit for each',
      not_allowed: 'A grave bought in advance',
    },
    it_aids: {
      title: 'Aids for a disability',
      allowed: 'Wheelchairs, lifts, and phones or computers that help',
      not_allowed: 'Building works also claimed as renovation',
    },
    ca_caregiver: {
      title: 'Caregiver amount',
      allowed: 'A child with a disability, or a grown relative who depends on you',
    },
    any_business_income: {
      title: 'Business income',
      allowed:
        'Client payments, sales and commissions\nEverything your business earned in the year',
      not_allowed: 'Your salary\nLoans and your own money put in',
    },
    br_business_expense: {
      title: 'Business costs',
      allowed: 'Rent, power, phone, supplies and staff for your work',
      not_allowed:
        'Fuel, transport and parking, unless you are a sales representative\nEquipment and leasing\nPrivate spending',
    },
    fr_rental_expense: {
      title: 'Rental costs',
      allowed:
        'Repairs, improvements to a home, insurance, property tax and agent fees\nLoan interest, as far as the rent covers it',
      not_allowed:
        'Loan interest above the rent: it waits for later rent\nBuilding or enlarging\nRepayments of the loan itself',
    },
    br_rental_expense: {
      title: 'Rental costs',
      allowed:
        'Property tax (IPTU) and condominium fees you paid\nAgent, platform and collection fees',
      not_allowed: 'Repairs, insurance and improvements\nLoan interest and repayments',
    },
    tr_business_income: {
      title: 'Business income',
      allowed:
        'Client payments, sales and commissions\nEverything your business earned in the year',
      not_allowed:
        'Your salary\nProfit on the simple method (basit usul)\nContent or app income through the bank account that takes 15%',
    },
    tr_rental_expense: {
      title: 'Rental costs',
      allowed:
        'Repairs, insurance, property tax and agent fees\n5% of the cost of just one let home, for five years, and the rent of your own home, up to the rent you receive',
      not_allowed: 'Loan interest\nImprovements',
    },
    any_business_expense: {
      title: 'Business costs',
      allowed: 'Costs only for the business\nSoftware, supplies, ads, travel to clients',
      not_allowed: 'Private spending\nFines',
    },
    no_rental_income: {
      title: 'Rent',
      allowed:
        'Rent from a property you do not live in\nShort lets of your own or holiday home, under 30 days: enter 85% of what is above 15,000 kr, and no costs',
      not_allowed: 'Part of your own home let for longer, if you use at least half: it is tax-free',
    },
    any_rental_income: {
      title: 'Rental income',
      allowed: 'Rent received in the year',
      not_allowed: 'Refundable deposits\nMoney from selling the property',
    },
    vn_rental_income: {
      title: 'Rental income',
      allowed: 'Rent received in the year',
      not_allowed: 'Short stays: they count as a business\nRefundable deposits',
    },
    cn_rental_income: {
      title: 'Rental income',
      allowed: 'Rent received in the year, less the taxes you paid on it',
      not_allowed: 'Refundable deposits\nMoney from selling the property',
    },
    cn_repairs: {
      title: 'Repairs to what you let',
      allowed: 'Repairs with an invoice, up to ¥800 a month',
      not_allowed: 'Improvements and furniture',
    },
    ie_rental_expense: {
      title: 'Rental costs',
      allowed: 'Repairs, insurance, agent and RTB fees, and the loan’s interest',
      not_allowed: 'Local Property Tax\nRepayments of the loan itself\nImprovements',
    },
    any_rental_expense: {
      title: 'Rental costs',
      allowed: 'Repairs, insurance, property tax and agent fees',
      not_allowed: 'Loan repayments, apart from the interest where allowed\nImprovements',
    },
  },
};

export default en;
