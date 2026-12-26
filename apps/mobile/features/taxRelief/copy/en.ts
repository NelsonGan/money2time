/**
 * What Tax Relief says for every country but Malaysia and Singapore, whose
 * text is with the app's own (`lib/i18n/locales`). Kept apart, one file per
 * language, and read only once Tax Relief needs it (`./index.ts`).
 *
 * Figures never go in here: a line's limits, rates and floors are written from
 * its rules (`rules`, by `lib/copy.ts`), so a new year needs no new text.
 * `lines` is each line's name with what counts and what does not, one per row.
 */
const en = {
  year_hint: 'Income from {{start}} to {{end}}',
  estimated: 'Estimated',
  nothing_title: '{{country}} has no personal income tax',
  nothing_body: 'There is nothing to claim or file.',
  no_reliefs_title: 'Nothing to claim in {{country}}',
  no_reliefs_body: 'Its income tax has no personal reliefs, so there is nothing to track.',
  non_resident:
    'Non-residents pay tax under other rules, mostly without these claims, so there is nothing to track.',

  withheld: 'Tax withheld ({{withheld}})',
  paid_yourself: 'Tax you paid yourself',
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
  payment_dates: 'If you pay tax in instalments',
  instalment: 'Instalment {{n}} of {{count}}',

  section: { donations: 'Donations' },
  section_note: { donations: 'Keep the official receipt of each gift.' },

  /** Written under What counts, from the line's own figures. */
  rules: {
    off_income: 'Comes off your income before tax.',
    part_off_income: '{{percent}} of it comes off your income before tax.',
    scale_off_income: 'Comes off your income before tax, by an official scale.',
    off_tax: 'Comes straight off your tax.',
    part_off_tax: '{{percent}} of it comes off your tax.',
    scale_off_tax: 'Comes off your tax, by an official scale.',
    refundable: 'Paid out even when you owe no tax.',
    above: 'Only the part above {{amount}} counts.',
    above_share: 'Only the part above {{percent}} of your income counts.',
    above_lower:
      'Only the part above {{amount}}, or {{percent}} of your income if that is less, counts.',
    above_formula: 'Only the part above a threshold tied to your income counts.',
    up_to_share: 'Up to {{percent}} of your income.',
    follows_income: 'The limit follows your income.',
    beats: 'Helps once costs like this add up to more than the {{amount}} you get anyway.',
    estimated: 'Estimated from your pay until you add the real figure.',
    group: 'These share one {{cap}} limit.',
    on_return: 'On your return: {{name}}',
  },

  /** Taxes worked out beside income tax, as rows of the estimate. */
  extras: {
    surcharge: 'Surcharge',
    local: 'Local income tax',
    church: 'Church tax',
    social: 'Social contributions',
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
    keep: 'Save the confirmation, then mark this return as filed.',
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
      info: 'Married allowance is for a spouse with no income, or when you file together. Together, both incomes go on one bill.',
      options: { none: 'No income', separate: 'Files separately', joint: 'Files with me' },
    },
    hk_dependants: {
      title: 'Family you support',
      info: 'Parents and grandparents of either of you, living in Hong Kong. Count each person once.',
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
    child_from: '{{age}} or older',
    child_studying: '{{from}} to {{to}}, studying',
    child_disabled: 'With a disability',
    hk_children: 'Born before this tax year',
    hk_newborns: 'Born in this tax year',
    hk_parents60: 'Parents 60 or older',
    hk_parents60_home: 'Parents 60 or older, living with you',
    hk_parents55: 'Parents 55 to 59',
    hk_parents55_home: 'Parents 55 to 59, living with you',
    hk_siblings: 'Unmarried brothers and sisters',
    hk_disabled_dependants: 'Family with a disability',
  },

  groups: {},

  lines: {
    hk_basic: { title: 'Basic allowance', allowed: 'Everyone taxed in Hong Kong' },
    hk_married: {
      title: 'Married allowance',
      allowed: 'A spouse with no income, or filing together',
    },
    hk_child: {
      title: 'Child allowance',
      allowed: 'Unmarried children under 18\nUp to 25 in full-time study',
    },
    hk_mpf: {
      title: 'MPF contributions',
      allowed: 'Your compulsory MPF contributions\nThe same part of a recognised scheme',
      not_allowed: 'Your employer’s share\nVoluntary contributions beyond the compulsory part',
    },
    hk_education: {
      title: 'Self-education',
      allowed: 'Course and exam fees for a skill you use at work',
      not_allowed: 'Fees your employer paid\nHobby classes',
    },
    hk_home_loan: {
      title: 'Home loan interest',
      allowed: 'Interest on the loan for the home you live in',
      not_allowed: 'Repayments of the loan itself\nA home you rent out',
    },
    hk_donations: {
      title: 'Donations',
      allowed: 'Money given to approved charities or the government',
      not_allowed: 'Raffle and charity show tickets\nGoods instead of money',
    },
    any_business_income: {
      title: 'Business income',
      allowed:
        'Client payments, sales and commissions\nEverything your business earned in the year',
      not_allowed: 'Your salary\nLoans and your own money put in',
    },
    any_business_expense: {
      title: 'Business costs',
      allowed: 'Costs only for the business\nSoftware, supplies, ads, travel to clients',
      not_allowed: 'Private spending\nFines',
    },
    any_rental_income: {
      title: 'Rental income',
      allowed: 'Rent received in the year',
      not_allowed: 'Refundable deposits\nMoney from selling the property',
    },
    any_rental_expense: {
      title: 'Rental costs',
      allowed: 'Repairs, insurance, property tax and agent fees',
      not_allowed: 'Loan repayments, apart from the interest where allowed\nImprovements',
    },
  },
};

export default en;
