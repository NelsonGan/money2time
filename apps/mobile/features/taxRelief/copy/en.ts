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
  hk_provisional: 'Provisional tax already paid',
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
    hk_property: 'Property tax',
    hk_profits: 'Profits tax',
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
      info: 'Married allowance is for a spouse with no salary, or when you are assessed together. Together never costs more: the IRD charges two bills when that is less.',
      options: { none: 'No salary', separate: 'Assessed separately', joint: 'Assessed together' },
    },
    hk_home: {
      title: 'Your home',
      info: 'Rent under a stamped tenancy counts when neither of you owns a home in Hong Kong.',
      options: { rent: 'I rent', loan: 'I pay a home loan', neither: 'Neither' },
    },
    hk_sole_carer: { title: 'Do you care for them mainly on your own?' },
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
  },

  groups: {},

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
      allowed: 'Your share of the interest on the home you live in',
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
      not_allowed: 'Medical bills charged through the home\nHomes outside Hong Kong',
    },
    hk_fertility: {
      title: 'Fertility treatment',
      allowed: 'IVF and related tests and medicine at a licensed Hong Kong centre',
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
