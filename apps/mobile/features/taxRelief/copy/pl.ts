const pl = {
  countries: {
    MY: 'Malezja',
    SG: 'Singapur',
    ID: 'Indonezja',
    PH: 'Filipiny',
    TH: 'Tajlandia',
    VN: 'Wietnam',
    BN: 'Brunei',
    IN: 'Indie',
    HK: 'Hongkong',
    TW: 'Tajwan',
    CN: 'Chiny',
    JP: 'Japonia',
    KR: 'Korea Południowa',
    AU: 'Australia',
    NZ: 'Nowa Zelandia',
    GB: 'Wielka Brytania',
    IE: 'Irlandia',
    US: 'Stany Zjednoczone',
    CA: 'Kanada',
    DE: 'Niemcy',
    FR: 'Francja',
    NL: 'Holandia',
    ES: 'Hiszpania',
    IT: 'Włochy',
    PT: 'Portugalia',
    PL: 'Polska',
    SE: 'Szwecja',
    NO: 'Norwegia',
    DK: 'Dania',
    TR: 'Turcja',
    UA: 'Ukraina',
    AE: 'Zjednoczone Emiraty Arabskie',
    SA: 'Arabia Saudyjska',
    BR: 'Brazylia',
    MX: 'Meksyk',
  },
  year_hint: 'Dochód od {{start}} do {{end}}',
  estimated: 'Szacunek',
  apart: 'Opodatkowane osobno',
  nothing_title: '{{country}}: brak podatku dochodowego od osób fizycznych',
  nothing_body: 'Nie ma czego odliczać ani składać.',
  non_resident:
    'Nierezydenci rozliczają się na innych zasadach, zwykle bez tych ulg, więc nie ma czego śledzić.',
  withheld: 'Pobrany podatek ({{withheld}})',
  paid_yourself: 'Podatek wpłacony samodzielnie',
  bank_tax: 'Podatek pobrany przez bank lub zapłacony przez Ciebie',
  income_hint:
    'W dokumencie {{document}} pozycja „{{salary}}” to Twoje wynagrodzenie, a „{{withheld}}” to pobrany od niego podatek.',
  prefilled:
    'Uzupełniono na podstawie wpisów wynagrodzenia za {{year}} r. ({{count}}). Wpisz wynagrodzenie brutto z pozycji „{{salary}}” w dokumencie {{document}}.',
  add_paid: 'Dodaj podatek pobrany z wynagrodzenia, aby zobaczyć zwrot.',
  statement_hint:
    'Paragon nie jest potrzebny. Użyj dokumentu {{document}} lub rocznego zestawienia.',
  other_income:
    'Odsetki, dywidendy, tantiemy i inne dochody, które wykazujesz w zeznaniu razem z wynagrodzeniem.',
  other_income_apart:
    'Tantiemy, dochody z zagranicy i inne dochody opodatkowane razem z wynagrodzeniem. Pomiń odsetki i dywidendy, bo są opodatkowane osobno.',
  deductions: 'Odliczenia od dochodu',
  credits: 'Odliczenia od podatku',
  gives_income: 'Od dochodu odliczasz {{amount}}',
  gives_tax: 'Od podatku odliczasz {{amount}}',
  amount_placeholder: 'np. roczne zestawienie',
  disclaimer:
    'To tylko szacunki na podstawie zasad opublikowanych przez {{authority}}. Funkcja Ulgi podatkowe nie składa za Ciebie zeznania i nie zastępuje porady podatkowej.',
  summary_other: 'Firma i wynajem',
  summary_footer:
    'Szacunek z Money2Time. Porównaj go z dokumentem {{document}} i rocznymi zestawieniami.',
  hk_provisional: 'Wpłacone zaliczki na podatek',
  hk_other_income:
    'Emerytura i inne dochody opodatkowane jak wynagrodzenie. Odsetki, dywidendy i zyski z akcji nie są opodatkowane: pomiń je.',
  tw_other_income:
    'Opodatkowana część emerytury i inne dochody z zeznania, także małżonka. Z honorariów za pisanie i wykłady liczy się 70% kwoty powyżej 180 000 NT$. Odsetki i dywidendy mają osobne wiersze.',
  de_other_income:
    'Opodatkowana część emerytury (Besteuerungsanteil) pomniejszona o 102 €, tantiemy i dochody z zagranicy. Pomiń odsetki i dywidendy, bo są opodatkowane osobno.',
  kr_other_income:
    'Państwowa emerytura po własnym odliczeniu (연금소득공제), tantiemy i inne dochody opodatkowane razem z wynagrodzeniem. Pomiń odsetki i dywidendy, bo są opodatkowane osobno.',
  th_other_income:
    'Tantiemy, dochody z zagranicy i wszystko inne opodatkowane razem z wynagrodzeniem. Emerytura idzie do wynagrodzenia. Pomiń odsetki i dywidendy, bo są opodatkowane osobno.',
  pensions_income:
    'Emerytury, dochody z zagranicy i wszystko inne opodatkowane razem z wynagrodzeniem. Pomiń odsetki i dywidendy, bo są opodatkowane osobno.',
  pt_other_income: 'Emerytury. Pomiń odsetki i dywidendy, bo są opodatkowane osobno.',
  pension_free_income:
    'Dochody z zagranicy i wszystko inne opodatkowane razem z wynagrodzeniem. Pomiń państwową emeryturę, która nie jest opodatkowana, oraz odsetki i dywidendy, które są opodatkowane osobno.',
  tr_other_income:
    'Dochody z zagranicy i wszystko inne opodatkowane razem z wynagrodzeniem oraz połowa Twoich dywidend, gdy ta połowa przekracza roczny limit (400 000 ₺ w 2026 r.). Pomiń państwową emeryturę, która nie jest opodatkowana, i odsetki, które są opodatkowane osobno.',
  ua_income_abroad:
    'Dochody z zagranicy i wszystko, co jest opodatkowane razem z Twoją pensją i trzeba wykazać do 30 kwietnia. Pomiń emeryturę państwową, która nie jest opodatkowana, oraz odsetki i dywidendy, które są opodatkowane osobno.',
  payment_dates: 'Jeśli płacisz podatek w ratach',
  other_dates: 'Inne terminy',
  vn_rent_return: 'Zeznanie z najmu (01/BĐS)',
  vn_employer: 'Rozlicza Cię pracodawca',
  vn_business_return: 'Zeznanie z działalności (02/CNKD-TNCN-QTT)',
  cn_business_return: 'Zeznanie dla firmy (经营所得 B表)',
  gb_register: 'Powiadom HMRC, jeśli za zeszły rok nie złożono zeznania',
  instalment: 'Rata {{n}} z {{count}}',
  interim: 'Zaliczka',
  th_half_year: 'Zeznanie półroczne (ภ.ง.ด.94)',
  gb_other_income:
    'Podlegające opodatkowaniu emerytury, świadczenia i inne dochody wykazywane w zeznaniu. Odsetki i dywidendy mają osobne wiersze. Pomiń konta ISA.',
  ie_other_income:
    'Dochody z zagranicy i inne dochody wykazywane w zeznaniu. Emerytura z pracy idzie do wynagrodzenia, a State pension ma osobne pytanie. Pomiń odsetki od depozytów, bo pobrany od nich DIRT jest podatkiem ostatecznym.',
  us_other_income:
    'Emerytury, opodatkowana część świadczeń Social Security, zasiłek dla bezrobotnych i inne dochody wykazywane w zeznaniu. Odsetki i dywidendy mają osobne wiersze.',
  us_estimated: 'Wpłacone zaliczki na poczet szacowanego podatku',
  au_other_income:
    'Odsetki, dywidendy wraz z franking credits, opodatkowane emerytury i świadczenia oraz opodatkowana część zysków kapitałowych.',
  ca_other_income:
    'Odsetki, emerytury, połowa zysków kapitałowych i dywidendy w kwocie podlegającej opodatkowaniu podanej w informacjach podatkowych.',
  fr_other_income:
    'Emerytury i otrzymane alimenty. Odliczenie 10% emerytury naliczamy automatycznie. Pomiń odsetki i dywidendy, bo są opodatkowane osobno.',
  nl_other_income:
    'Emerytury państwowe i inne, świadczenia oraz otrzymane alimenty od partnera; składka zdrowotna od alimentów nie jest tu liczona. Pomiń oszczędności i inwestycje, bo są opodatkowane osobno w box 3.',
  es_other_income:
    'Inne dochody opodatkowane według skali ogólnej, w tym hipotetyczny czynsz z drugiego mieszkania. Emeryturę lub zasiłek dla bezrobotnych wpisz do wynagrodzenia. Odsetki i dywidendy mają osobny wiersz.',
  id_other_income:
    'Tantiemy, przychody z wynajmu pojazdów, dochody z zagranicy i inne dochody wykazywane w zeznaniu. Pomiń dochody objęte podatkiem ostatecznym, np. odsetki bankowe i dywidendy.',
  ph_other_income:
    'Inne dochody wykazywane w zeznaniu. Pomiń odsetki bankowe i dywidendy, bo pobrany od nich podatek jest ostateczny.',
  se_other_income:
    'Emerytury i inne dochody z pracy wykazywane w zeznaniu. O zasiłki chorobowe i rodzicielskie pytamy osobno. Odsetki i dywidendy mają osobny wiersz.',
  no_other_income:
    'Emerytury z Nav lub od pracodawcy. Zasiłek z tytułu niepełnosprawności i AAP wpisz jako wynagrodzenie. Odsetki i dywidendy mają osobne wiersze. Podatku od majątku tu nie obliczamy.',
  dk_other_income:
    'Emerytury, świadczenia, SU i inne dochody nieobjęte AM-bidrag. Odsetki, dywidendy i zyski mają osobne wiersze.',
  br_other_income:
    'Emerytury i inne dochody podlegające opodatkowaniu. Pomiń trzynastkę, udział w zyskach i dywidendy, bo są opodatkowane osobno. Przy rocznym dochodzie z dywidendami powyżej 600 000 R$ może obowiązywać podatek minimalny, którego tu nie obliczamy.',
  mx_other_income:
    'Odsetki realne z rocznego zestawienia bankowego i inne dochody wykazywane w zeznaniu. Z emerytury liczy się tylko nadwyżka ponad 15 UMA dziennie, czyli ok. 53 500 $ miesięcznie. Dywidendy mają osobny wiersz.',
  in_other_income:
    'Odsetki, dywidendy i renta rodzinna pomniejszona o jedną trzecią, maksymalnie o 25 000 ₹ (15 000 ₹ w starym systemie). Emeryturę od pracodawcy wpisz jako wynagrodzenie. Pomiń zyski kapitałowe, wygrane na loterii i kryptowaluty.',
  cn_other_income:
    'Opodatkowana część honorariów autorskich (56%) i tantiem (80%). Jeśli wybrano tylko „Wynajem”, wybierz też „Firma lub freelance” z opcją „Wynagrodzenie za usługi”: dopiero wtedy liczą się odliczenia. Pomiń odsetki i dywidendy, bo podatek pobierany jest u źródła.',
  nz_other_income:
    'NZ Super, odsetki, dywidendy wraz z imputation credits i wynagrodzenie za zlecenia. Pomiń dochody z PIE i KiwiSaver, bo są opodatkowane osobno.',
  jp_other_income:
    'Emerytury publiczne po odliczeniu przysługującej na nie ulgi (公的年金等控除), pomniejszone o kolejne 100 000 ¥, jeśli masz też wynagrodzenie, a także tantiemy i inne dochody opodatkowane razem z wynagrodzeniem. Pomiń odsetki i dywidendy, bo są opodatkowane osobno.',
  section: {
    donations: 'Darowizny',
  },
  section_note: {
    donations: 'Zachowaj oficjalne pokwitowanie każdej darowizny.',
  },
  rules: {
    off_income: 'Odliczasz od dochodu przed obliczeniem podatku.',
    part_off_income: 'Od dochodu przed obliczeniem podatku odliczasz {{percent}} tej kwoty.',
    scale_off_income: 'Odliczasz od dochodu przed obliczeniem podatku według urzędowej skali.',
    off_tax: 'Odliczasz bezpośrednio od podatku.',
    no_cash: 'Liczy się tylko przy płatności kartą lub przelewem.',
    part_off_tax: 'Od podatku odliczasz {{percent}} tej kwoty.',
    scale_off_tax: 'Odliczasz od podatku według urzędowej skali.',
    per_day: '{{amount}} za każdy dzień.',
    per_hour: '{{amount}} za każdą godzinę.',
    per_km: '{{amount}} za każdy kilometr.',
    per_mile: '{{amount}} za każdą milę.',
    refundable: 'Zwrot przysługuje nawet wtedy, gdy nie masz podatku do zapłaty.',
    above: 'Liczy się tylko nadwyżka ponad {{amount}}.',
    above_share: 'Liczy się tylko nadwyżka ponad {{percent}} Twojego dochodu.',
    above_lower:
      'Liczy się tylko nadwyżka ponad {{amount}} lub ponad {{percent}} Twojego dochodu, jeśli to mniej.',
    above_formula: 'Liczy się tylko nadwyżka ponad próg zależny od Twojego dochodu.',
    up_to_share: 'Do {{percent}} Twojego dochodu.',
    follows_income: 'Limit zależy od Twojego dochodu.',
    shares: 'Dzieli jeden limit z: {{name}}.',
    each_child: 'Każde dziecko ma osobny limit. Pomiń kwoty ponad ten limit.',
    each_person: 'Każda osoba ma osobny limit. Pomiń kwoty ponad ten limit.',
    beats:
      'Odliczenie daje korzyść, gdy suma takich kosztów przekroczy przysługującą Ci automatycznie kwotę {{amount}}.',
    estimated: 'Do czasu wpisania rzeczywistej kwoty szacujemy ją na podstawie wynagrodzenia.',
    both: 'Zsumuj kwoty swoje i małżonka.',
    group: 'Wspólny limit wynosi {{cap}}.',
    on_return: 'W zeznaniu: {{name}}',
    cn_repairs: 'Odliczasz od czynszu przed obliczeniem podatku.',
    gb_pension:
      'Instytucja prowadząca konto sama występuje o zwrot według stawki podstawowej i dopisuje go do konta. Tu odzyskasz różnicę, jeśli płacisz wyższą stawkę.',
    gb_gift_aid:
      'Organizacja charytatywna sama występuje o zwrot według stawki podstawowej i dolicza go do darowizny. Tu odzyskasz różnicę, jeśli płacisz wyższą stawkę.',
    ca_credit: 'Odliczasz od podatku według najniższych stawek federalnych i prowincjonalnych.',
    fr_real_costs: 'Zastępuje ryczałtowe odliczenie 10% wynagrodzenia, jeśli jest od niego wyższe.',
    pt_union: 'Odliczasz od dochodu podwójną kwotę.',
    pt_self_social: 'Od dochodu z działalności odliczasz nadwyżkę ponad jedną dziesiątą przychodu.',
    se_on_invoice:
      'Ulgę uwzględniono już na fakturze, więc nie zmienia kwoty zwrotu. Nadal obowiązuje roczny limit.',
    dk_local:
      'Odliczasz od dochodu do celów podatku gminnego i kościelnego, więc oszczędzasz około jednej czwartej tej kwoty.',
    dk_interest:
      'Odliczasz od dochodu do celów podatku gminnego i kościelnego. Dodatkowo odliczasz niewielką kwotę od podatku do rocznego limitu.',
    ph_payroll: 'Pracodawca już wyłączył tę kwotę z wynagrodzenia podlegającego opodatkowaniu.',
    br_full_tax:
      'Odliczasz od podatku w pełnym rozliczeniu, gdy suma odliczeń przekracza ryczałtowe odliczenie 20%.',
    br_full:
      'Liczy się w pełnym rozliczeniu, gdy suma odliczeń przekracza ryczałtowe odliczenie 20%.',
    in_old:
      'Liczy się tylko na starych zasadach. Stosujemy korzystniejszy z dwóch sposobów rozliczenia.',
    in_rent:
      'Liczy się tylko na starych zasadach. Odliczasz część czynszu ponad jedną dziesiątą wynagrodzenia, do wysokości limitu.',
    de_riester:
      'Odliczasz od dochodu, jeśli zaoszczędzisz więcej, niż wynoszą dopłaty państwowe. Wtedy dopłaty podlegają zwrotowi.',
  },
  extras: {
    surcharge: 'Dodatkowy podatek',
    local: 'Lokalny podatek dochodowy',
    church: 'Podatek kościelny',
    social: 'Składki na ubezpieczenia społeczne',
    hk_property: 'Podatek od nieruchomości',
    hk_profits: 'Podatek od zysków',
    business_tax: 'Podatek od działalności',
    rental_tax: 'Podatek od najmu',
    jp_surtax: 'Dodatkowy podatek na odbudowę',
    tw_dividends: 'Podatek od dywidend (28%)',
    gb_class4: 'National Insurance klasy 4',
    gb_child_benefit: 'Opłata z tytułu Child Benefit',
    gb_gift_aid: 'Podatek do pokrycia w Gift Aid',
    ie_usc: 'Universal Social Charge',
    ie_prsi: 'PRSI',
    us_self_employment: 'Podatek od samozatrudnienia',
    us_medicare: 'Dodatkowy podatek Medicare i podatek od inwestycji',
    au_medicare: 'Składka Medicare',
    au_surcharge: 'Dodatkowa składka Medicare',
    au_study_loan: 'Spłata kredytu studenckiego',
    ca_provincial: 'Podatek prowincjonalny',
    ca_health_premium: 'Ontario Health Premium',
    ca_cpp: 'CPP od działalności',
    de_child_benefit: 'Uwzględniony zasiłek na dziecko',
    de_trade_tax: 'Gewerbesteuer',
    fr_high_income: 'Składka od wysokich dochodów',
    nl_adjustment: 'Limit odliczeń przy najwyższej stawce',
    nl_health: 'Składka na ubezpieczenie zdrowotne (Zvw)',
    it_region: 'Dodatek regionalny do podatku',
    it_town: 'Dodatek gminny do podatku',
    pl_solidarity: 'Danina solidarnościowa',
    se_pension_fee: 'Powszechna składka emerytalna',
    se_fees: 'Opłaty pogrzebowe, kościelne i na media publiczne',
    se_house_fee: 'Opłata od nieruchomości',
    se_pension_tax: 'Podatek płacowy od oszczędności emerytalnych',
    se_capital: 'Podatek od kapitału',
    no_bracket: 'Podatek według progów',
    no_insurance: 'Ubezpieczenie społeczne',
    dk_am: 'AM-bidrag',
    dk_shares: 'Podatek od dywidend i zysków',
    ua_levy: 'Danina wojskowa',
    ua_other_income: 'Podatek od innych dochodów',
    in_cess: 'Opłata na zdrowie i edukację',
    cn_bonus: 'Podatek od premii rocznej',
    nz_acc: 'Składka ACC od zarobków',
    jp_surtax_defence: 'Dodatkowy podatek na odbudowę i obronę',
    de_riester: 'Dopłaty Riester do zwrotu',
    se_invoices: 'Ulgi RUT, ROT i ekologiczne do zwrotu',
    ca_oas: 'Old Age Security do zwrotu',
  },
  filing: {
    form: '{{form}}',
    sign_in: 'Zaloguj się do {{portal}} za pomocą {{login}}.',
    open: 'Otwórz {{form}} za {{year}} r.',
    check_pay: 'Porównaj wstępnie wpisane wynagrodzenie i podatek z dokumentem {{document}}.',
    add_income:
      'Dodaj przychody z działalności, najmu lub innych źródeł oraz związane z nimi koszty.',
    claims: 'Wpisz każde odliczenie z poniższego podsumowania zeznania.',
    submit: 'Porównaj wynik z szacunkiem w aplikacji i złóż zeznanie do {{date}}.',
    pay: 'Dopłać brakującą kwotę do {{date}}. Zwrot trafi na Twoje konto bankowe.',
    pay_bill: 'Poczekaj na decyzję podatkową i zapłać w podanym w niej terminie.',
    refund: 'Zwrot trafia na Twoje konto bankowe.',
    keep: 'Zapisz potwierdzenie, a potem oznacz zeznanie jako złożone.',
    kr_data:
      'Od 15 stycznia możesz otworzyć w Hometax dane do rocznego rozliczenia (연말정산 간소화).',
    kr_add: 'Dodaj brakujące dowody płatności, np. za okulary, czynsz lub darowizny.',
    kr_employer: 'Przekaż pracodawcy dane i formularz odliczeń w wyznaczonym przez niego terminie.',
    kr_result: 'Zwrot lub potrącenie zaległej kwoty nastąpi przy wypłacie za luty.',
    kr_missed: 'Coś Ci umknęło? Skorzystaj z odliczenia w majowym zeznaniu lub w ciągu pięciu lat.',
    us_open:
      'Otwórz IRS Free File lub swój program podatkowy i zacznij wypełniać {{form}} za {{year}} r.',
    us_state: 'Większość stanów ma własne zeznanie. Złóż je również.',
    ca_open:
      'W programie {{portal}} zacznij wypełniać {{form}} za {{year}} r. i zezwól na pobranie informacji podatkowych z {{login}}.',
    ca_quebec: 'W tym samym terminie złóż też w Revenu Québec osobne zeznanie dla Quebecu (TP-1).',
    it_payroll:
      'Od lipca pracodawca doliczy zwrot do wynagrodzenia lub potrąci z niego należną kwotę.',
    pt_invoices: 'Do końca lutego sprawdź faktury w e-Fatura.',
    ph_substituted:
      'Jeden pracodawca przez cały rok, prawidłowo pobrany podatek, brak innych dochodów i tak samo u małżonka? Wtedy {{document}} od pracodawcy zastępuje zeznanie i nie musisz już nic składać.',
    ph_open: 'Otwórz {{form}} w pakiecie {{portal}} i wpisz {{login}}.',
    br_parts:
      'Do zapłaty ponad 100 R$? Możesz zapłacić w maksymalnie 8 ratach miesięcznych, z odsetkami od drugiej raty.',
    ph_half: 'Masz do zapłaty ponad 2 000 ₱? Z zapłatą połowy możesz poczekać do 15 października.',
    gb_no_return:
      'Przy samym wynagrodzeniu zeznanie może nie być potrzebne: wydatki związane z pracą i ulgę emerytalną możesz zgłosić online, do czterech lat wstecz.',
    gb_digital:
      'Jeśli z firmy i najmu masz ponad {{limit}} rocznie przed odliczeniem kosztów, użyj oprogramowania do Making Tax Digital: aktualizacje trzeba przesłać do 7 sierpnia, 7 listopada, 7 lutego i 7 maja.',
    nz_acc: 'ACC samo nalicza składki za Twoją firmę: nie są tu wliczone.',
    id_rent:
      '10% od czynszu płacisz do 15. dnia miesiąca po jego otrzymaniu, chyba że firma, która wynajmuje od Ciebie, już je potrąciła.',
    vn_vat: 'Powyżej 1 mld ₫ rocznie firma lub najem podlega też VAT, którego tu nie liczymy.',
    cn_rent_monthly:
      'Czynsz nie wchodzi do tego zeznania: zgłoś go w ciągu 15 dni po każdym miesiącu.',
    tr_payroll:
      'Przekaż pracodawcy potwierdzenia opłacenia składek ubezpieczeniowych i związkowych oraz orzeczenie o niepełnosprawności. Uwzględni je co miesiąc przy wypłacie.',
    tr_no_return:
      'Jeśli masz jednego pracodawcę i nie zarabiasz na wynajmie ani działalności, nie składasz zeznania. Podatek pobrany z wynagrodzenia jest ostateczny.',
    ua_single_quarterly:
      'Zeznanie z podatku jednolitego (Декларація платника єдиного податку) składasz osobno: w ciągu 40 dni po każdym kwartale, ostatnie do {{single}}.',
    ua_single_yearly:
      'Zeznanie z podatku jednolitego (Декларація платника єдиного податку) składasz osobno: raz w roku, do {{single}}.',
    nz_automatic:
      'Od końca maja Inland Revenue samodzielnie oblicza Twój podatek. Sprawdź wynik w {{portal}}.',
    nz_other_costs:
      'Dodaj do tego rozliczenia ubezpieczenie od utraty dochodu, wynagrodzenie doradcy podatkowego lub koszty inwestycji.',
    nz_separate:
      'W {{portal}} złóż osobne wnioski o ulgi na darowizny i opiekę nad dziećmi. Zwroty są wypłacane oddzielnie, do czterech lat wstecz.',
  },
  checklist: {
    document: '{{document}} za {{year}} r. od każdego pracodawcy.',
    statements: 'Roczne zestawienia ubezpieczeń, składek emerytalnych i kredytów.',
    receipts: 'Paragony i faktury za odliczane wydatki.',
    business: 'Przychody i koszty firmy wraz z fakturami.',
    rental: 'Otrzymany czynsz i rachunki za wydatki związane z nieruchomością.',
    investments: 'Roczne zestawienia odsetek i dywidend.',
    keep: 'Przechowuj paragony i dokumentację przez {{years}} lat.',
  },
  questions: {
    resident: {
      title: 'Czy mieszkałeś(-aś) tam przez większość {{year}} roku?',
      info: 'Pobyt przez co najmniej pół roku zwykle oznacza rezydencję podatkową.',
    },
    marital: {
      title: 'Stan cywilny',
    },
    disabled: {
      title: 'Czy masz orzeczenie o niepełnosprawności?',
    },
    incomeTypes: {
      title: 'Skąd masz dochód?',
    },
    children: {
      title: 'Dzieci na Twoim utrzymaniu',
    },
    hk_spouse: {
      title: 'Twój małżonek',
      info: 'Ulga na małżonka przysługuje, gdy małżonek nie pobiera wynagrodzenia lub gdy rozliczacie się wspólnie. Na wspólnym rozliczeniu nie stracicie. IRD rozliczy Was osobno, jeśli tak zapłacicie mniej.',
      options: {
        none: 'Bez wynagrodzenia',
        separate: 'Rozliczenie osobne',
        joint: 'Rozliczenie wspólne',
      },
    },
    hk_home: {
      title: 'Twoje mieszkanie',
      info: 'Czynsz z umowy najmu z opłaconą opłatą skarbową liczy się, jeśli żadne z Was nie ma własnego mieszkania w Hongkongu.',
      options: {
        rent: 'Wynajmuję mieszkanie',
        loan: 'Spłacam kredyt mieszkaniowy',
        neither: 'Żadne z powyższych',
      },
    },
    hk_sole_carer: {
      title: 'Czy opiekujesz się nimi głównie samodzielnie?',
      info: 'Nie dotyczy roku, w którym choć przez krótki czas mieszkaliście razem jako małżeństwo.',
    },
    hk_home_with_child: {
      title: 'Czy mieszka z Tobą dziecko urodzone 25 października 2023 r. lub później?',
      info: 'Przez co najmniej sześć miesięcy w roku. Podwyższa to limit odliczenia czynszu lub odsetek od kredytu mieszkaniowego.',
    },
    hk_dependants: {
      title: 'Rodzina na Twoim utrzymaniu',
      info: 'Rodzice i dziadkowie każdego z Was, którzy mieszkają w Hongkongu i na których nikt inny nie odlicza ulgi. Jeśli nie mieszkają z Tobą, warunkiem jest wsparcie w wysokości co najmniej 12 000 HK$ w roku.',
    },
    hk_insurance: {
      title: 'Dobrowolne ubezpieczenie zdrowotne (VHIS)',
      info: 'Ty, małżonek, dzieci, rodzice, dziadkowie i rodzeństwo objęci certyfikowanym planem wykupionym przez Ciebie lub małżonka.',
    },
    vn_region: {
      title: 'Region płacy minimalnej w miejscu pracy',
      info: 'Od regionu zależy, od jakiej części wynagrodzenia pobierana jest składka na ubezpieczenie od bezrobocia. Duże miasta należą zwykle do regionu I.',
    },
    vn_dependants: {
      title: 'Osoby na Twoim utrzymaniu',
      info: 'Dzieci poniżej 18 lat lub uczące się z niskim dochodem. Małżonek lub rodzice z niskim dochodem, którzy przekroczyli wiek produkcyjny lub są niezdolni do pracy. Po rejestracji każdą osobę może uwzględnić jeden podatnik.',
    },
    kr_spouse: {
      title: 'Czy Twój małżonek zarabia niewiele lub wcale?',
      info: 'Dochód do 1 mln ₩ rocznie lub wynagrodzenie do 5 mln ₩. Od 2027 r. odpowiednio 3 mln ₩ i 7,5 mln ₩.',
    },
    kr_newly_wed: {
      title: 'Czy Wasze małżeństwo zarejestrowano w {{year}} roku?',
    },
    kr_woman: {
      title:
        'Czy jesteś mężatką lub kobietą prowadzącą gospodarstwo domowe z osobami na utrzymaniu?',
      info: 'Przy dochodzie do 30 mln ₩ przysługuje Ci niewielkie dodatkowe odliczenie.',
    },
    kr_expense_rate: {
      title: 'Uproszczona stawka kosztów dla Twojego kodu działalności',
      info: 'Stawka 단순경비율 podana w Hometax dla Twojego kodu; 64,1% dla pozostałych usług osobistych. Warunkiem jest przychód poniżej 36 mln ₩ w poprzednim roku lub poniżej 75 mln ₩ w pierwszym roku: w przeciwnym razie wpisz 0 i dodaj rzeczywiste koszty. Bez wynagrodzenia takim kosztem są darowizny na cele charytatywne.',
    },
    kr_small_firm: {
      title: 'Ulga w podatku dochodowym dla pracowników małych firm',
      info: 'Tylko jeśli wniosek złożono za pośrednictwem pracodawcy. Młodzi to osoby w wieku 15-34 lat w chwili zatrudnienia. Pozostali to osoby od 60 lat, z niepełnosprawnością lub wracające po przerwie w pracy. Od 2027 r. w niektórych regionach pozostali dostają do 90%, tego tu nie liczymy.',
      options: {
        none: 'Brak',
        youth: 'Młodzi (90%)',
        other: 'Pozostali (70%)',
      },
    },
    kr_children: {
      title: 'Dzieci na Twoim utrzymaniu',
      info: 'W wieku do 20 lat z niskim dochodem. Dziecko z niepełnosprawnością liczy się bez względu na wiek.',
    },
    kr_dependants: {
      title: 'Inne osoby na Twoim utrzymaniu',
      info: 'Członkowie rodziny z niskim dochodem, na których nikt inny nie odlicza ulgi.',
    },
    kr_home: {
      title: 'Twoje mieszkanie',
      info: 'Czynsz, kredyt na kaucję i oszczędności mieszkaniowe liczą się tylko wtedy, gdy 31 grudnia nikt w Twoim gospodarstwie domowym nie ma własnego mieszkania.',
      options: {
        rent: 'Miesięczny czynsz',
        jeonse: 'Jeonse z kredytem',
        free: 'Bez własnego mieszkania, czynszu i kredytu',
        own: 'Własne mieszkanie z hipoteką',
        paid: 'Własne mieszkanie bez hipoteki',
      },
    },
    kr_mortgage_kind: {
      title: 'Twój kredyt hipoteczny',
      options: {
        both: 'Od 15 lat, stałe oprocentowanie i spłata kapitału',
        one: 'Od 15 lat, jeden z tych warunków',
        neither: 'Od 15 lat, żaden z tych warunków',
        short: '10-15 lat, stałe oprocentowanie lub spłata kapitału',
      },
    },
    th_spouse: {
      title: 'Twój małżonek',
      info: 'Przy wspólnym rozliczeniu suma dochodów podlega jednej skali podatkowej, więc gdy oboje zarabiacie, rzadko płacicie mniej.',
      options: {
        none: 'Bez dochodu',
        separate: 'Rozlicza się osobno',
        joint: 'Ma dochód i rozlicza się ze mną',
      },
    },
    th_senior: {
      title: 'Czy masz co najmniej 65 lat lub legitymację osoby niepełnosprawnej?',
    },
    th_spouse_senior: {
      title: 'Czy Twój małżonek ma co najmniej 65 lat lub legitymację osoby niepełnosprawnej?',
    },
    th_trade: {
      title: 'Czym zajmuje się Twoja firma?',
      info: 'W większości branż możesz odliczyć ryczałtowe koszty bez paragonów. Jeśli rzeczywiste koszty są wyższe, możesz odliczyć je w tej wysokości. Nie dotyczy to honorariów freelancera: odliczasz ich połowę, łącznie z wynagrodzeniem do 100 000 ฿.',
      options: {
        shop: 'Handel, gastronomia lub transport',
        freelance: 'Honoraria lub prowizje freelancera',
        profession: 'Prawo, inżynieria lub księgowość',
        medicine: 'Medycyna lub sztuki piękne',
        other: 'Inna działalność',
      },
    },
    th_children: {
      title: 'Dzieci na Twoim utrzymaniu',
      info: 'Poniżej 20 lat lub do 25 lat na studiach, z dochodem poniżej 30 000 bahtów. Przy ustalaniu kolejności uwzględnij wszystkie urodzone dzieci.',
    },
    th_dependants: {
      title: 'Inne osoby na Twoim utrzymaniu',
      info: 'Rodzice w wieku co najmniej 60 lat z dochodem do 30 000 bahtów. Ulgę może odliczyć tylko jedno dziecko. Rodzice małżonka liczą się, gdy małżonek nie ma dochodu.',
    },
    jp_age: {
      title: 'Twój wiek na 31 grudnia',
    },
    jp_spouse_pay: {
      title: 'Roczne wynagrodzenie małżonka',
      info: 'Brutto. Jeśli nie ma wynagrodzenia, wpisz 0. Odliczenie maleje powyżej 1,69 mln ¥ i znika przy 2,07 mln ¥.',
    },
    jp_spouse_70: {
      title: 'Czy Twój małżonek ma co najmniej 70 lat?',
    },
    jp_blue: {
      title: 'Jak prowadzisz księgowość?',
      info: 'Niebieskie zeznanie wymaga zgody urzędu skarbowego do 15 marca danego roku. Przy najmie mniej niż około dziesięciu pokoi lub pięciu domów wybierz prostą księgowość. Od 2027 r. prosta księgowość nic nie daje firmie, która dwa lata wcześniej miała ponad 10 mln ¥ przychodu.',
      options: {
        white: 'Białe zeznanie',
        simple: 'Niebieskie, księgowość uproszczona',
        books: 'Niebieskie, podwójny zapis',
        full: 'Niebieskie, podwójny zapis i e-Tax',
        ebooks: 'Niebieskie, zatwierdzone księgi elektroniczne i e-Tax',
      },
    },
    jp_pension: {
      title: 'Twój status w systemie emerytalnym',
      info: 'Od niego zależy, ile możesz wpłacić na iDeCo.',
      options: {
        employee: 'Pracownik',
        companyPension: 'Pracownik z zakładowym planem emerytalnym',
        civilServant: 'Urzędnik państwowy',
        selfEmployed: 'Osoba samozatrudniona',
        spouse: 'Małżonek na utrzymaniu',
      },
    },
    jp_family: {
      title: 'Rodzina na Twoim utrzymaniu według wieku',
      info: 'Krewni z dochodem do 620 000 ¥ (wynagrodzenie do 1,36 mln ¥) według stanu na 31 grudnia. Pomiń małżonka.',
    },
    jp_student_pay: {
      title: 'Wynagrodzenie dziecka w wieku 19-22 lat zarabiającego powyżej tego limitu',
      info: 'Do 1,59 mln ¥ przysługuje pełne odliczenie, a do 1,97 mln ¥ mniejsze. Jeśli nie dotyczy, zostaw 0.',
    },
    jp_disability: {
      title: 'Osoby z niepełnosprawnością łącznie z Tobą',
    },
    jp_widow: {
      title: 'Czy jesteś kobietą bez partnera po śmierci małżonka lub rozwodzie?',
      info: 'Po rozwodzie tylko wtedy, gdy masz kogoś na utrzymaniu.',
    },
    jp_working_student: {
      title: 'Czy studiujesz i pracujesz?',
    },
    jp_home_loan: {
      title: 'Czy korzystasz z odliczenia od podatku na kredyt mieszkaniowy?',
      info: 'Na kredyt na co najmniej dziesięć lat na mieszkanie, w którym mieszkasz nie dłużej niż dziesięć lat, a w niektórych przypadkach 13.',
      options: {
        none: 'Nie',
        since2022: 'Przeprowadzka w 2022 r. lub później',
        before2022: 'Przeprowadzka do końca 2021 r.',
      },
    },
    jp_loan_limit: {
      title: 'Limit kredytu dla Twojego mieszkania',
      info: 'Znajdziesz go w zaświadczeniu o prawie do ulgi. Przy przeprowadzce w 2026 r. to 45 mln ¥ za nowy dom z certyfikatem, 35 mln ¥ za ZEH i 20 mln ¥ za dom spełniający normę energetyczną. Młode rodziny mają wyższe limity.',
    },
    tw_married: {
      title: 'Czy jesteś w związku małżeńskim?',
      info: 'Małżonkowie składają jedno zeznanie. Stosujemy najkorzystniejszy sposób łączenia dochodów.',
    },
    tw_cost_rate: {
      title: 'Stawka kosztów pracy na własny rachunek',
      info: 'Bez ksiąg koszty ustala się ryczałtowo. Dla programistów i większości agentów to 20%, agentów ubezpieczeniowych 26%, prawników 30%, księgowych 35%, a artystów wykonawców 45%. Jeśli rzeczywiste koszty są wyższe, liczą się w tej wysokości. W przypadku małego sklepu wpisz w innych dochodach zysk ustalony przez urząd skarbowy.',
    },
    tw_seniors: {
      title: 'Ile osób spośród Was ma co najmniej 70 lat?',
      info: 'Ty i małżonek. Rodziców i dziadków policzysz poniżej.',
    },
    tw_rents: {
      title: 'Czy wynajmujesz mieszkanie dla siebie?',
      info: 'Gospodarstwo domowe nie może mieć własnego mieszkania, chyba że wynajmujesz gdzie indziej z powodu pracy, nauki lub leczenia. Czynsz przestaje się liczyć, gdy jakikolwiek dochód jest opodatkowany stawką 20% lub dywidendy stawką 28%.',
    },
    tw_dependants: {
      title: 'Inni domownicy',
      info: 'Rodzice w wieku co najmniej 60 lat oraz rodzeństwo małoletnie, uczące się lub niezdolne do pracy.',
    },
    gb_scotland: {
      title: 'Czy Twoje główne miejsce zamieszkania jest w Szkocji?',
    },
    gb_marriage: {
      title: 'Marriage Allowance',
      info: 'Osoba zarabiająca mniej, z dochodem do 12 570 £, może przekazać 1 260 £ kwoty wolnej małżonkowi lub partnerowi z zarejestrowanego związku, który płaci podatek według stawki podstawowej.',
      options: {
        none: 'Nie korzystam',
        get: 'Otrzymuję',
        give: 'Przekazuję',
      },
    },
    gb_blind: {
      title: 'Czy masz urzędowo potwierdzone poważne uszkodzenie wzroku?',
      info: 'W Szkocji i Irlandii Północnej wybierz Tak, jeśli nie możesz wykonywać pracy wymagającej wzroku.',
    },
    gb_pensioner: {
      title: 'Czy 6 kwietnia {{year}} r. Twój wiek przekraczał wiek emerytalny dla State Pension?',
    },
    gb_child_benefit: {
      title: 'Dzieci, na które pobierasz Child Benefit',
    },
    gb_higher_earner: {
      title: 'Czy zarabiasz więcej niż partner?',
      info: 'Przy dochodzie powyżej 60 000 £ osoba zarabiająca więcej zwraca część Child Benefit. Jeśli mieszkasz samotnie, wybierz Tak.',
    },
    age: {
      title: 'Twój wiek na koniec {{year}} roku',
    },
    ie_status: {
      title: 'Jak się rozliczasz?',
      info: 'Małżonkowie i osoby w zarejestrowanych związkach partnerskich zwykle rozliczają oba dochody wspólnie.',
      options: {
        single: 'Stanu wolnego',
        joint: 'Wspólnie z małżonkiem',
        widowed: 'Wdowa/wdowiec',
      },
    },
    ie_landlord: {
      title: 'Czy korzystasz z Rental Income Relief?',
      info: 'Dotyczy najmu zarejestrowanego w RTB, jeśli nadal wynajmujesz lokal przez cztery lata.',
    },
    ie_side_income: {
      title:
        'Czy poza wynagrodzeniem zarabiasz ponad 5 000 € po odliczeniu kosztów lub 30 000 € przed ich odliczeniem?',
      info: 'Wtedy składasz Form 11. Poniżej tej kwoty Revenue pobiera podatek przez Twoje ulgi.',
    },
    ie_spouse_welfare: {
      title: 'State pension małżonka lub inne opodatkowane świadczenie',
    },
    ie_spouse_card: {
      title: 'Czy Twój małżonek ma co najmniej 70 lat lub pełną kartę medyczną?',
    },
    ie_medical_card: {
      title: 'Czy masz pełną kartę medyczną?',
      info: 'Obniża USC przy dochodzie do 60 000 €.',
    },
    ie_home_carer: {
      title: 'Czy jedno z Was opiekuje się kimś w domu?',
      info: 'Chodzi o dziecko, osobę w wieku co najmniej 65 lat lub osobę niesamodzielną, z wyjątkiem małżonka. Opiekun zarabia niewiele.',
    },
    ie_single_parent: {
      title: 'Czy samotnie wychowujesz dziecko?',
      info: 'Dziecko mieszka z Tobą przez ponad pół roku, a Ty nie mieszkasz z partnerem.',
    },
    ie_people: {
      title: 'Co Cię dotyczy?',
    },
    us_resident: {
      title: 'Czy masz obywatelstwo USA lub zieloną kartę albo jesteś rezydentem USA?',
      info: 'Obywatele i posiadacze zielonej karty składają zeznanie bez względu na miejsce zamieszkania.',
    },
    us_spouse_plan: {
      title: 'Czy Twój małżonek ma plan emerytalny w pracy?',
      info: 'Wybierz Nie, jeśli rozliczacie się osobno i przez cały rok nie mieszkaliście razem.',
    },
    us_under_24: {
      title: 'Czy masz mniej niż 24 lata?',
      info: 'Przed ukończeniem 24 lat ulga za studia rzadko jest wypłacana ponad kwotę podatku.',
    },
    us_status: {
      title: 'Sposób rozliczenia',
      info: 'Głowa rodziny to osoba poza związkiem małżeńskim, która pokrywa ponad połowę kosztów domu dzielonego z dzieckiem lub krewnym. Po śmierci małżonka osoba z dzieckiem może przez dwa lata wybierać wspólne rozliczenie. Małżeństwo, osobno: jeśli małżonek rozlicza koszty szczegółowo, nie przysługuje Ci odliczenie standardowe.',
      options: {
        single: 'Stanu wolnego',
        joint: 'Małżeństwo, wspólnie',
        head: 'Głowa rodziny',
        separate: 'Małżeństwo, osobno',
      },
    },
    us_age: {
      title: 'Twój wiek na 31 grudnia',
    },
    us_work_plan: {
      title: 'Czy masz plan emerytalny w pracy?',
      info: 'Sprawdź pole 13 formularza W-2. Przy wyższych dochodach taki plan zmniejsza odliczenie z tytułu IRA.',
    },
    us_hsa: {
      title: 'Konto oszczędnościowe na zdrowie (HSA)',
      info: 'Przy planie zdrowotnym z wysokim udziałem własnym, który obejmuje Ciebie lub Twoją rodzinę.',
      options: {
        none: 'Brak',
        self: 'Obejmuje mnie',
        family: 'Obejmuje moją rodzinę',
      },
    },
    au_resident: {
      title: 'Czy byłeś(-aś) rezydentem podatkowym Australii?',
      info: 'Zwykle wystarczy mieszkać tam co najmniej sześć miesięcy. Jeśli masz wizę working holiday (417 lub 462), wybierz Nie, bo obowiązują inne stawki.',
    },
    au_age: {
      title: 'Twój wiek na 30 czerwca',
    },
    au_new_rental: {
      title: 'Czy mieszkanie na wynajem kupiłeś(-aś) po 12 maja 2026 r.?',
      info: 'Od roku 2027/28 stratę odliczysz tylko od dochodu z najmu, chyba że mieszkanie było nowo wybudowane.',
    },
    au_medicare: {
      title: 'Czy przysługuje Ci Medicare?',
      info: 'Większość osób z wizą tymczasową nie ma tego prawa. Po uzyskaniu potwierdzenia od Services Australia nie płacą składki Medicare.',
    },
    au_study_loan: {
      title: 'Kredyt studencki pozostały do spłaty',
      info: 'HELP, VSL i inne kredyty studenckie z Twojego konta ATO. Jeśli ich nie masz, zostaw 0.',
    },
    au_partner: {
      title: 'Czy 30 czerwca byłeś(-aś) w związku?',
      info: 'Małżeństwo lub wspólne pożycie. Dochód partnera wpływa na składkę Medicare i niektóre odliczenia od podatku.',
    },
    au_partner_income: {
      title: 'Dochód partnera do opodatkowania',
    },
    au_family: {
      title: 'Rodzina i ubezpieczenie zdrowotne',
    },
    au_unused_super: {
      title: 'Niewykorzystany limit super z poprzednich lat',
      info: 'Sprawdź w myGov. Tylko jeśli na koniec ostatniego czerwca saldo super wynosiło poniżej 500 000 $.',
    },
    au_zone: {
      title: 'Czy mieszkasz na obszarze oddalonym od dużych ośrodków?',
      info: 'Chodzi o stałe miejsce zamieszkania przez ponad pół roku. Sprawdź swoją strefę na liście ATO.',
      options: {
        none: 'Nie',
        a: 'Strefa A',
        b: 'Strefa B',
        special: 'Obszar specjalny',
      },
    },
    ca_province: {
      title: 'Prowincja zamieszkania na 31 grudnia',
      info: 'Od niej zależy podatek prowincjonalny. Quebec ma własne zeznanie (TP-1), więc dla Quebecu uwzględniamy tu tylko zeznanie federalne. W Albercie, Quebecu i Nunavut Canada Workers Benefit ma własne kwoty, których tu nie liczymy.',
    },
    ca_age: {
      title: 'Twój wiek na 31 grudnia',
    },
    ca_pension: {
      title: 'Czy otrzymujesz prywatną emeryturę lub wypłaty z RRIF?',
      info: 'Wpisz ją w innych dochodach. Przed 65. rokiem życia liczy się tylko dożywotnia emerytura z programu pracodawcy.',
    },
    ca_student: {
      title: 'Czy studiowałeś(-aś) w pełnym wymiarze przez co najmniej 13 tygodni?',
      info: 'Studentom studiów stacjonarnych bez dzieci nie przysługuje świadczenie dla pracujących.',
    },
    ca_disabled: {
      title: 'Czy przyznano Ci ulgę podatkową z tytułu niepełnosprawności (T2201)?',
    },
    ca_partner: {
      title: 'Czy masz małżonka lub partnera w związku nieformalnym?',
    },
    ca_partner_income: {
      title: 'Dochód netto partnera',
      info: 'Pozycja 23600 w zeznaniu partnera. Przy braku dochodu wpisz 0.',
    },
    ca_partner_work: {
      title: 'Zarobki partnera z pracy',
      info: 'Tylko wynagrodzenie i zysk. Liczy się do Canada Workers Benefit.',
    },
    ca_children: {
      title: 'Dzieci mieszkające z Tobą',
    },
    ca_rrsp_limit: {
      title: 'Limit odliczenia RRSP',
      info: 'Znajdziesz go w ostatnim notice of assessment. Jeśli wpiszesz 0, obliczymy limit na podstawie tegorocznego wynagrodzenia.',
    },
    ca_fhsa_room: {
      title: 'Niewykorzystany limit FHSA z zeszłego roku',
      info: 'Powiększa tegoroczny limit. Jeśli konto otwarto w tym roku, zostaw 0.',
    },
    ca_first_home: {
      title: 'Czy w {{year}} roku kupiłeś(-aś) pierwsze mieszkanie?',
      info: 'Ani Ty, ani Twój partner nie mieszkaliście we własnym lokalu w tym roku ani w czterech latach wcześniej.',
    },
    de_status: {
      title: 'Jak się rozliczasz?',
      info: 'Małżonkowie i zarejestrowani partnerzy zwykle płacą mniej przy wspólnym rozliczeniu (Zusammenveranlagung).',
      options: {
        single: 'Osobno',
        joint: 'Wspólnie z małżonkiem',
      },
    },
    de_hebesatz: {
      title: 'Stawka Gewerbesteuer w Twojej gminie (Hebesatz)',
      info: 'Znajdziesz ją na rachunku za Gewerbesteuer, np. 400%. Dla wolnego zawodu, który jej nie płaci, zostaw 0.',
    },
    de_turned_64: {
      title: 'W którym roku przypadły Twoje 64. urodziny?',
      options: {
        no: 'Jeszcze nie lub w tym roku',
      },
    },
    de_spouse_turned_64: {
      title: 'W którym roku przypadły 64. urodziny małżonka?',
      options: {
        no: 'Jeszcze nie lub w tym roku',
      },
    },
    de_church: {
      title: 'Czy płacisz podatek kościelny?',
      options: {
        none: 'Nie',
        south: 'Tak, w Bawarii lub Badenii-Wirtembergii',
        other: 'Tak, w innym kraju związkowym',
      },
    },
    de_disability: {
      title: 'Stopień niepełnosprawności',
      info: 'Stopień podany w orzeczeniu. Osoby niesamodzielne lub niewidome mają oznaczenie H, Bl lub TBl albo stopień opieki 4 lub 5.',
      options: {
        none: 'Brak',
        helpless: 'Osoba niesamodzielna lub niewidoma',
      },
    },
    de_private_health: {
      title: 'Prywatne ubezpieczenie zdrowotne',
    },
    de_benefits: {
      title: 'Otrzymane zasiłki rodzicielskie, dla bezrobotnych lub chorobowe',
      info: 'Elterngeld, Arbeitslosengeld, Kurzarbeitergeld lub Krankengeld. Są zwolnione z podatku, ale podwyższają stawkę dla pozostałych dochodów.',
    },
    de_family: {
      title: 'Rodzina na Twoim utrzymaniu',
    },
    de_single_parent: {
      title: 'Czy wychowujesz dzieci bez innej osoby dorosłej w domu?',
    },
    de_carer: {
      title: 'Czy nieodpłatnie opiekujesz się krewnym w domu?',
      info: 'Stopień opieki (Pflegegrad) osoby, którą się opiekujesz.',
      options: {
        none: 'Nie',
      },
    },
    fr_status: {
      title: 'Stan cywilny',
      info: 'Partnerzy bez ślubu i bez PACS rozliczają się osobno.',
      options: {
        single: 'Stanu wolnego lub po rozwodzie',
        couple: 'Małżeństwo lub PACS',
        widowed: 'Wdowa/wdowiec',
      },
    },
    fr_trade: {
      title: 'Czym zajmuje się Twoja firma?',
      info: 'Mikrofirma płaci podatek od ustalonej części przychodu bez względu na wydatki.',
      options: {
        goods: 'Sprzedaż towarów',
        services: 'Usługi',
        professions: 'Wolny zawód',
        books: 'Rzeczywiste koszty (régime réel)',
      },
    },
    fr_maintenance_received: {
      title: 'Otrzymane alimenty',
      info: 'Z pozostałych dochodów: to, co wpłynęło jako pension alimentaire. Niski limit dziesięciu procent dotyczy tylko emerytur.',
    },
    fr_first_hire: {
      title: 'Czy to pierwszy rok, w którym zatrudniasz pomoc domową bezpośrednio?',
      info: 'Wtedy do podstawy wlicza się o 3 000 € więcej.',
    },
    fr_letting: {
      title: 'Jak rozliczasz najem?',
      info: 'Podatek płacisz od ustalonej części czynszu bez względu na wydatki. Dotyczy to rocznego czynszu do 15 000 € za lokal nieumeblowany lub 83 600 € za umeblowany.',
      options: {
        bare: 'Bez mebli, micro-foncier',
        furnished: 'Z meblami, micro-BIC',
        books: 'Bez mebli, rzeczywiste koszty (régime réel)',
        furnishedBooks: 'Z meblami, rzeczywiste koszty (régime réel)',
      },
    },
    fr_home: {
      title: 'Gdzie mieszkasz?',
      options: {
        mainland: 'Francja kontynentalna lub Korsyka',
      },
    },
    fr_family: {
      title: 'Osoby w Twoim gospodarstwie domowym',
      info: 'Dzieci poniżej 18 lat lub studiujące do 25 lat, jeśli uwzględniasz je w zeznaniu.',
    },
    fr_lone_parent: {
      title: 'Czy mieszkasz tylko z dziećmi?',
      info: 'Na 1 stycznia, bez partnera (pole T).',
    },
    fr_low_tax: {
      title:
        'Czy w 2025 r. przysługiwała Ci emerytura lub renta, a podatek za ten rok był niższy niż 61 €?',
      info: 'Wtedy dla odliczenia 10% emerytur w 2026 r. nadal obowiązuje stary, wyższy limit.',
    },
    fr_raised_alone: {
      title: 'Czy przez pięć lat samotnie wychowywałeś(-aś) dziecko?',
      info: 'Obecnie też mieszkasz samotnie (pole L).',
    },
    fr_plan_ceiling: {
      title: 'Limit planu emerytalnego',
      info: '„Plafond épargne retraite” w ostatniej decyzji podatkowej. Jeśli wpiszesz 0, obliczymy limit na podstawie tegorocznego wynagrodzenia.',
    },
    nl_pensioner: {
      title: 'Czy osiągnąłeś(-ęłaś) wiek emerytalny (AOW)?',
      info: '67 lat w tym roku. Wybierz Tak od roku po urodzinach; w samym roku dostajesz też ulgę dla starszych (ouderenkorting), której tu nie liczymy.',
    },
    nl_hours: {
      title: 'Czy poświęcasz na działalność 1 225 godzin rocznie?',
      info: 'Osoba rozpoczynająca działalność przez co najmniej jeden z ostatnich pięciu lat nie prowadziła firmy i wcześniej korzystała z ulgi najwyżej dwa razy.',
      options: {
        no: 'Nie',
        yes: 'Tak',
        starter: 'Tak, rozpoczynam działalność',
      },
    },
    nl_home_value: {
      title: 'Wartość własnego mieszkania (WOZ)',
      info: 'Znajdziesz ją w rocznym zawiadomieniu z gminy. Jeśli jesteś najemcą, zostaw 0.',
    },
    nl_annuity_room: {
      title: 'Limit składek na rentę dożywotnią (jaarruimte)',
      info: 'Z kalkulatora Belastingdienst. Przy 0 to 30% Twojego dochodu powyżej ustalonej kwoty; przy planie emerytalnym w pracy limit jest mniejszy. Dodaj niewykorzystany limit z poprzednich lat (reserveringsruimte).',
    },
    nl_born_1945: {
      title: 'Czy Twój rok urodzenia to 1945 lub wcześniejszy?',
    },
    nl_partner_pensioner: {
      title: 'Czy Twój partner osiągnął wiek emerytalny (AOW)?',
    },
    nl_partner: {
      title: 'Czy masz partnera podatkowego?',
      info: 'Małżonek lub osoba mieszkająca pod Twoim adresem, z którą łączy Cię wspólne dziecko, mieszkanie, testament lub plan emerytalny.',
    },
    nl_partner_income: {
      title: 'Roczny dochód partnera',
    },
    pl_partner_pay: {
      title: 'Roczne wynagrodzenie partnera',
      info: 'Przed podatkiem i składkami.',
    },
    nl_lower_earner: {
      title: 'Czy zarabiasz mniej z pracy niż Twój partner?',
      info: 'Wtedy ulga dla pracujących rodziców (combinatiekorting) przysługuje Tobie. Przy równych zarobkach dostaje ją starszy z Was.',
    },
    nl_young_child: {
      title: 'Czy mieszka z Tobą dziecko poniżej 12 lat?',
      info: 'Dziecko urodzone po 1 stycznia roku przypadającego 12 lat temu, mieszkające pod Twoim adresem przez co najmniej sześć miesięcy.',
    },
    es_region: {
      title: 'Region zamieszkania na 31 grudnia',
      info: 'Połowa podatku przypada Twojemu regionowi. Nawarra i Kraj Basków mają własne podatki, których tu nie uwzględniamy.',
    },
    es_filing: {
      title: 'Jak się rozliczasz?',
      info: 'Wspólne rozliczenie zwykle się opłaca, gdy jedno z Was zarabia niewiele lub wcale.',
      options: {
        single: 'Samodzielnie',
        joint: 'Wspólnie z małżonkiem',
        parent: 'Jako samotny rodzic z dziećmi',
      },
    },
    es_letting: {
      title: 'Umowa najmu',
      info: 'Część dochodu z wynajmu lokalu na cele mieszkaniowe jest zwolniona z podatku. Zwolnienie może być wyższe przy obniżeniu czynszu lub wynajmie młodym osobom w strefie o trudnej sytuacji mieszkaniowej.',
      options: {
        before: 'Zawarta przed 26 maja 2023 r.',
        since: 'Zawarta od tego dnia',
        none: 'Najem na inne cele niż mieszkaniowe',
      },
    },
    es_family: {
      title: 'Rodzina mieszkająca z Tobą',
      info: 'Z dochodem do 8 000 €. Dzieci poniżej 25 lat lub z niepełnosprawnością bez względu na wiek.',
    },
    es_halves: {
      title: 'Czy drugi rodzic też odlicza ulgę na te dzieci?',
      info: 'Przy osobnych zeznaniach każdy rodzic odlicza połowę.',
    },
    es_mother: {
      title: 'Czy jesteś matką objętą ubezpieczeniem od porodu?',
      info: 'Ubezpieczenie społeczne przez co najmniej 30 dni lub pobieranie świadczenia w chwili narodzin dziecka.',
    },
    es_large_family: {
      title: 'Status rodziny wielodzietnej',
      options: {
        none: 'Brak',
        general: 'Ogólny',
        special: 'Specjalny',
      },
    },
    it_region: {
      title: 'Region zamieszkania na 1 stycznia',
    },
    it_town_rate: {
      title: 'Stawka dodatku gminnego do podatku',
      info: '„Addizionale comunale” na pasku wypłaty lub stronie ministerstwa finansów. W większości gmin to 0,8%.',
    },
    it_town_free: {
      title: 'Próg zwolnienia w Twojej gminie',
      info: 'Poniżej tego progu gmina nie pobiera podatku, a powyżej liczy się cały dochód. Wpisz 0, jeśli nie ma progu.',
    },
    pension_as_pay: {
      title: 'Dostajesz emeryturę zamiast wynagrodzenia?',
      info: 'Wpisz emeryturę jako wynagrodzenie.',
    },
    it_regime: {
      title: 'Jak rozliczasz działalność?',
      info: 'Zasady ogólne: od przychodów minus koszty. Stawka ryczałtu (regime forfettario) wynosi 15% lub 5% przez pierwsze pięć lat nowej firmy.',
      options: {
        ordinary: 'Zasady ogólne, jako wolny zawód',
        trade: 'Zasady ogólne, jako sklep lub inna działalność',
        flat15: 'Ryczałt 15%',
        flat5: 'Ryczałt 5%',
      },
    },
    it_coefficient: {
      title: 'Wskaźnik rentowności działalności',
      info: 'Część przychodu opodatkowana ryczałtem. Dla wolnych zawodów to 78%, dla handlu i gastronomii 40%, a dla większości pozostałych branż 67%.',
    },
    it_letting: {
      title: 'Jak rozliczasz najem?',
      options: {
        flat: 'Podatek liniowy (cedolare secca)',
        agreed: 'Podatek liniowy, czynsz uzgodniony',
        ordinary: 'Razem z innymi dochodami',
      },
    },
    it_tenant: {
      title: 'Czy wynajmujesz lokal będący Twoim głównym miejscem zamieszkania?',
      info: 'Przeprowadzka dotyczy pracownika, który w ostatnich trzech latach przeniósł się o ponad 100 km do innego regionu. Młody najemca ma 20-30 lat i jest w pierwszych czterech latach najmu.',
      options: {
        none: 'Nie',
        free: 'Tak, z czynszem rynkowym',
        agreed: 'Tak, z czynszem uzgodnionym',
        moved: 'Tak, po przeprowadzce za pracą',
        young: 'Tak, jako młody najemca',
      },
    },
    it_tenant_rent: {
      title: 'Czynsz płacony w ciągu roku',
    },
    it_before_2025: {
      title: 'Które pochodzą sprzed 2025 roku?',
      info: 'Przy dochodzie powyżej 75 000 € pozostają poza limitem wydatków. Za remont opłacony przed 2025 r. odzyskasz połowę kosztów przy każdym mieszkaniu.',
      options: {
        mortgage: 'Kredyt na Twoje mieszkanie',
        insurance: 'Twoje ubezpieczenie na życie lub od wypadków',
        renovation: 'Wydatki poniesione na remont',
      },
    },
    it_spouse: {
      title: 'Czy Twój małżonek zarabia do 2 840,51 €?',
    },
    it_family: {
      title: 'Rodzina na Twoim utrzymaniu',
      info: 'Dzieci z dochodem do 4 000 € do 24. roku życia lub do 2 840,51 € po nim. Niepełnosprawne dziecko w wieku 30 lat lub więcej liczy się z tymi od 21 do 29 lat. Rodzice mieszkający z Tobą i mający niski dochód. Krewni za granicą liczą się tylko dla obywateli UE lub EOG.',
    },
    it_whole: {
      title: 'Czy odliczasz całą ulgę na dzieci?',
      info: 'Rodzice dzielą ulgę po połowie albo całość odlicza rodzic z wyższym dochodem.',
    },
    pt_place: {
      title: 'Gdzie mieszkasz?',
      options: {
        mainland: 'Portugalia kontynentalna',
      },
    },
    pt_town_rate: {
      title: 'Udział Twojej gminy w podatku',
      info: 'Gminy zatrzymują do 5% i mogą zwrócić część tej kwoty. Stawkę sprawdzisz w Portal das Finanças. Przy 5% nie ma zwrotu.',
    },
    pt_filing: {
      title: 'Jak się rozliczasz?',
      info: 'Pary mogą co roku wybrać sposób rozliczenia.',
      options: {
        single: 'Stanu wolnego',
        joint: 'Wspólnie z małżonkiem',
        separate: 'Małżeństwo, osobno',
      },
    },
    pt_age: {
      title: 'Twój wiek na 1 stycznia',
    },
    pt_jovem: {
      title: 'IRS Jovem',
      info: 'Do 35 lat i nie w zeznaniu rodziców. Policz lata z własnym dochodem z pracy. Nie łączy się z reżimami dla osób, które przeniosły się do Portugalii.',
      options: {
        none: 'Nie',
        first: '1. rok',
        second: 'Lata 2-4',
        fifth: 'Lata 5-7',
        eighth: 'Lata 8-10',
      },
    },
    pt_trade: {
      title: 'Czym zajmuje się Twoja firma?',
      options: {
        professions: 'Zawód z wykazu',
        services: 'Inne usługi',
        sales: 'Handel, gastronomia lub hotelarstwo',
      },
    },
    pt_started: {
      title: 'Rok prowadzenia działalności',
      options: {
        first: '1.',
        second: '2.',
        later: '3. lub kolejny',
      },
    },
    pt_lease: {
      title: 'Co wynajmujesz?',
      options: {
        moderate: 'Mieszkanie, do 2 300 € miesięcznie',
        usual: 'Mieszkanie, inny czynsz',
        five: 'Mieszkanie, umowa na co najmniej 5 lat',
        ten: 'Mieszkanie, umowa na co najmniej 10 lat',
        twenty: 'Mieszkanie, umowa na co najmniej 20 lat',
        other: 'Lokal niemieszkalny',
      },
    },
    pt_disability: {
      title: 'Orzeczona niepełnosprawność',
      options: {
        none: 'Brak lub poniżej 60%',
      },
    },
    pt_spouse_disability: {
      title: 'Orzeczona niepełnosprawność małżonka',
      options: {
        none: 'Brak lub poniżej 60%',
      },
    },
    pt_family: {
      title: 'Osoby w Twoim gospodarstwie domowym',
      info: 'Dzieci do 25 lat zarabiające najwyżej płacę minimalną. Rodzice mieszkają z Tobą i pobierają minimalną emeryturę.',
    },
    pt_lone_parent: {
      title: 'Czy samotnie wychowujesz dzieci?',
    },
    id_method: {
      title: 'Jak rozliczasz działalność?',
      info: 'Norma i podatek 0,5% dotyczą sprzedaży do 4,8 mld Rp rocznie. Wybór Norma zgłoś do DJP do 31 marca danego roku. Podatek 0,5% od sprzedaży powyżej 500 mln Rp dotyczy małych sklepów i zakładów rzemieślniczych. Nie obejmuje wolnych zawodów.',
      options: {
        norma: 'Norma, ustalony udział zysku w przychodzie',
        books: 'Księgi, przychód pomniejszony o koszty',
        final: 'Podatek dla małych firm 0,5%',
      },
    },
    id_norma: {
      title: 'Stawka Norma dla Twojej działalności',
      info: 'Udział zysku w przychodzie ustalony przez DJP według zawodu i miasta. Dla większości wolnych zawodów to 50%, a dla projektowania i nauczania około 30%.',
    },
    id_family: {
      title: 'Osoby na Twoim utrzymaniu na 1 stycznia',
      info: 'Do trzech osób bez dochodu spośród dzieci, rodziców i teściów. Rodzeństwo się nie liczy.',
    },
    ph_job: {
      title: 'Twoja praca',
      options: {
        private: 'Firma prywatna',
        government: 'Sektor publiczny',
        minimum: 'Płaca minimalna',
      },
    },
    ph_regime: {
      title: 'Jak rozliczasz działalność?',
      info: 'Wyboru dokonujesz w pierwszym kwartale na cały rok. Przy sprzedaży powyżej 3 mln ₱ stawka 8% przestaje obowiązywać i stosuje się stawki ogólne: wybierz wtedy „Koszty według dokumentów”. Przy dwóch pozostałych opcjach płacisz też co kwartał 3% podatku od obrotu, chyba że masz rejestrację VAT. Mieszkania wynajmowane za najwyżej 15 000 ₱ miesięcznie są z niego zwolnione.',
      options: {
        eight: '8% sprzedaży',
        standard: 'Standardowe odliczenie 40% sprzedaży',
        itemised: 'Koszty według dokumentów',
      },
    },
    pl_relief: {
      title: 'Czy część Twojego wynagrodzenia jest zwolniona z podatku?',
      info: 'Zwolnienie do 85 528 zł przychodu przysługuje osobom poniżej 26 lat, przez cztery lata po powrocie do Polski, rodzicom co najmniej czworga dzieci oraz osobom pracującym po osiągnięciu wieku emerytalnego, które nie pobierają emerytury.',
      options: {
        none: 'Nie',
        youth: 'Mam mniej niż 26 lat',
        return: 'Wróciłem(-am) do Polski',
        large: 'Mam co najmniej czworo dzieci',
        senior: 'Pracuję po osiągnięciu wieku emerytalnego',
      },
    },
    pl_commutes: {
      title: 'Czy mieszkasz poza miejscowością, w której znajduje się zakład pracy?',
      info: 'Pod warunkiem że nie otrzymujesz od pracodawcy dodatku za rozłąkę.',
    },
    pl_several_jobs: {
      title: 'Czy pracujesz jednocześnie na więcej niż jednym etacie?',
    },
    pl_regime: {
      title: 'Jaką formę opodatkowania działalności stosujesz?',
      options: {
        scale: 'Skala podatkowa (12% i 32%)',
        flat: 'Podatek liniowy (19%)',
        lump: 'Ryczałt od przychodów ewidencjonowanych',
      },
    },
    pl_lump_rate: {
      title: 'Twoja stawka ryczałtu',
      info: '8,5% dla większości usług, 12% dla usług informatycznych, 3% dla handlu i do 17% dla wolnych zawodów.',
    },
    pl_disabled: {
      title: 'Czy Ty lub osoba na Twoim utrzymaniu ma orzeczenie o niepełnosprawności?',
      info: 'Liczy się też renta z tytułu niezdolności do pracy. Możesz odliczyć wydatki na małżonka, rodzica, brata lub siostrę z niskimi dochodami. Niepełnosprawność dziecka uwzględnij poniżej.',
    },
    pl_filing: {
      title: 'Jak się rozliczasz?',
      info: 'Jeśli rozliczasz działalność podatkiem liniowym 19% lub ryczałtem, nie możesz rozliczyć się wspólnie z małżonkiem ani jako osoba samotnie wychowująca dzieci.',
      options: {
        single: 'Indywidualnie',
        joint: 'Wspólnie z małżonkiem',
        parent: 'Jako osoba samotnie wychowująca dzieci',
      },
    },
    pl_married: {
      title: 'Czy małżeństwo trwało przez cały rok?',
      info: 'Przy jednym dziecku o ulgi na dziecko decyduje dochód Was obojga.',
    },
    pl_children: {
      title: 'Dzieci, na które odliczasz ulgę',
      info: 'Dzieci małoletnie lub uczące się do ukończenia 25 lat, z niskimi dochodami. Rodzice mogą dowolnie podzielić między siebie ulgę.',
    },
    se_town_rate: {
      title: 'Stawka podatku gminnego',
      info: 'Łączna stawka gminy i regionu według miejsca zamieszkania na 1 listopada poprzedniego roku. Średnia wynosi 32,38%.',
    },
    se_church_rate: {
      title: 'Opłata kościelna',
      info: 'Około 1% dla członków Kościoła Szwecji. Jeśli do niego nie należysz, zostaw 0.',
    },
    se_senior: {
      title: 'Czy urodziłeś(-aś) się w 1959 r. lub wcześniej?',
    },
    se_benefits: {
      title: 'Zasiłek chorobowy, rodzicielski lub dla bezrobotnych',
      info: 'Kwota brutto wypłacona Ci w ciągu roku przez Försäkringskassan lub Twoją a-kassa.',
    },
    se_work_pension: {
      title: 'Czy pracodawca opłaca za Ciebie składki emerytalne?',
      info: 'Własne oszczędności emerytalne liczą się tylko wtedy, gdy pracodawca nie opłaca składek, albo z zysku firmy.',
    },
    se_house_fee: {
      title: 'Opłata od nieruchomości za Twój dom',
      info: 'Twoja część opłaty ze wstępnie wypełnionego zeznania. W przypadku mieszkania zostaw 0.',
    },
    se_place: {
      title: 'Gdzie mieszkasz?',
      info: 'W Sztokholmie opłata pogrzebowa jest niższa. W niektórych gminach na północy i w głębi kraju obowiązuje regionalna ulga podatkowa: sprawdź listę Skatteverket.',
      options: {
        elsewhere: 'Gdzie indziej w Szwecji',
        stockholm: 'W gminie Sztokholm',
        north: 'W gminie z ulgą',
      },
    },
    no_resident: {
      title: 'Czy rozliczasz się jako rezydent?',
      info: 'Zwykle wystarczy mieszkać w Norwegii ponad pół roku. Jeśli korzystasz z systemu PAYE ze stawką 25% dla pracowników zagranicznych, wybierz Nie. Nie składasz zeznania ani nie korzystasz z odliczeń.',
    },
    no_north: {
      title: 'Czy mieszkasz w Finnmark lub Nord-Troms?',
      info: 'Na 1 stycznia w Finnmark, Karlsøy, Kvænangen, Kåfjord, Lyngen, Nordreisa, Skjervøy lub Storfjord.',
    },
    no_drawn: {
      title: 'Czy wylosowano Cię do pilotażu ulgi na pracę?',
      info: 'Do programu „Arbeidsfradrag for unge” wylosowano część osób urodzonych w latach 1991-2006. Powiadomi Cię o tym Skatteetaten.',
    },
    no_state_pension: {
      title: 'Czy pobierasz emeryturę państwową?',
      info: 'Z Nav (alderspensjon) lub AFP dla pracowników sektora publicznego.',
    },
    no_family: {
      title: 'Dzieci mieszkające z Tobą',
    },
    no_halves: {
      title: 'Czy dzielisz się odliczeniem za opiekę nad dziećmi?',
      info: 'Rodzice mieszkający razem mają wspólny limit i dzielą go po połowie, chyba że ustalą inaczej.',
    },
    dk_town_rate: {
      title: 'Stawka podatku gminnego',
      info: 'Znajdziesz ją w forskudsopgørelse. W 2026 r. średnia wynosi 25,05%.',
    },
    dk_church_rate: {
      title: 'Stawka podatku kościelnego',
      info: 'Około 0,87% dla członków kościoła państwowego. Jeśli do niego nie należysz, zostaw 0.',
    },
    dk_letting: {
      title: 'Co wynajmujesz?',
      info: 'Przy najmie na mniej niż cztery miesiące stała kwota jest wolna od podatku, a podatek płacisz od 60% reszty. Nieruchomość, w której nie mieszkasz, jest opodatkowana jak firma; odsetki od jej kredytu wpisz w Odsetki od kredytów.',
      options: {
        platform: 'Swoje mieszkanie przez platformę',
        private: 'Swoje mieszkanie bez pośredników',
        other: 'Nieruchomość, w której nie mieszkam',
      },
    },
    dk_work_pension: {
      title: 'Składki emerytalne z pracy',
      info: 'Suma składek Twoich i pracodawcy za rok z paska wypłaty. Zwiększa odliczenia z tytułu pracy.',
    },
    dk_near_pension: {
      title: 'Czy w ciągu 15 lat osiągniesz wiek emerytalny?',
    },
    dk_born: {
      title: 'Rok urodzenia',
      info: 'Decyduje o dodatkowym odliczeniu dla osób w wieku przedemerytalnym.',
      options: {
        other: 'Inny rok',
      },
    },
    dk_pensioner: {
      title: 'Czy jesteś na emeryturze?',
      info: 'Z folkepension, førtidspension, seniorpension lub tidlig pension. Sama emerytura zakładowa lub prywatna się nie liczy.',
    },
    dk_family: {
      title: 'Dzieci',
    },
    dk_single_parent: {
      title: 'Czy pobierasz dodatkowy zasiłek na dziecko dla samotnych rodziców?',
      info: '„Ekstra børnetilskud” przez cały rok.',
    },
    tr_declared: {
      title: 'Czy wykazujesz wynagrodzenie w zeznaniu?',
      info: 'Przy co najmniej dwóch pracodawcach, jeśli po pominięciu jednego z nich pozostałe wynagrodzenia do opodatkowania przekroczyły łącznie 400 000 TL w 2026 r. (ok. 511 000 TL w 2027 r.). Także gdy suma wszystkich wynagrodzeń przekracza 5 300 000 TL (ok. 6 774 000 TL).',
    },
    tr_abroad: {
      title: 'Czy masz dochody z zagranicy lub wysokie dywidendy?',
      info: 'Wtedy w marcu składasz z nich zeznanie.',
    },
    tr_trade: {
      title: 'Jaką działalność prowadzisz?',
      info: 'Pomiń dochód rozliczany metodą uproszczoną (basit usul) oraz dochód z treści lub aplikacji wpływający na rachunek bankowy, z którego potrącane jest 15%: żaden z nich nie jest dalej opodatkowany.',
      options: {
        trader: 'Działalność handlowa',
        freelance: 'Wolny zawód',
      },
    },
    tr_disability: {
      title: 'Stopień niepełnosprawności',
      info: 'Twój lub osoby na Twoim utrzymaniu, zgodnie z uznanym orzeczeniem o utracie 80%, 60% lub 40% zdolności do pracy.',
      options: {
        none: 'Brak',
        first: 'Pierwszy stopień',
        second: 'Drugi stopień',
        third: 'Trzeci stopień',
      },
    },
    tr_young: {
      title:
        'Czy to Twoja pierwsza firma, założona przed ukończeniem 29 lat i w ostatnich trzech latach?',
      info: 'Wtedy ustalona część zysku jest co roku wolna od podatku.',
    },
    tr_letting: {
      title: 'Jakie koszty odliczasz od przychodu z najmu?',
      info: 'Wybór ryczałtu 15% obowiązuje przez dwa lata. Odsetki od kredytu na wynajmowane mieszkanie nie są kosztem.',
      options: {
        flat: 'Ryczałt 15%',
        actual: 'Rzeczywiste koszty',
      },
    },
    tr_punctual: {
      title: 'Czy od trzech lat składasz zeznania i płacisz podatek w terminie?',
      info: 'Wtedy odliczasz 5% podatku od działalności.',
    },
    ua_trade: {
      title: 'Jak rozliczasz działalność?',
      info: 'Składki społeczne (ЄСВ) płaci się osobno i nie liczy się ich tu. Dla grup 1 i 2 przyjmujemy najwyższą kwotę, jakiej może żądać gmina.',
      options: {
        group3: 'Podatek jednolity, grupa 3 (5% i danina 1%)',
        group3vat: 'Podatek jednolity, grupa 3 z VAT (3% i danina 1%)',
        group2: 'Podatek jednolity, grupa 2 (stała kwota)',
        group1: 'Podatek jednolity, grupa 1 (stała kwota)',
        general: 'Zasady ogólne',
        professional: 'Wolny zawód',
      },
    },
    ua_abroad: {
      title: 'Czy masz dochody z zagranicy?',
      info: 'Wtedy musisz złożyć zeznanie do 30 kwietnia.',
    },
    ua_work: {
      title: 'Kto wypłaca Ci pensję?',
      info: 'Żołd (грошове забезпечення) nie daje ulgi socjalnej.',
      options: {
        job: 'Pracodawca',
        military: 'Służba wojskowa',
        police: 'Policja lub służby ratunkowe',
      },
    },
    ua_displaced: {
      title:
        'Czy jesteś osobą przesiedloną, uczestnikiem działań bojowych lub osobą z niepełnosprawnością wskutek wojny?',
      info: 'Wtedy czynsz się liczy, jeśli ani Ty, ani Twój małżonek, rodzice czy dzieci nie posiadacie własnego mieszkania poza terytorium okupowanym ani nie pobieracie świadczeń mieszkaniowych.',
    },
    ua_family: {
      title: 'Ubezpieczenie na życie dla rodziny',
    },
    br_senior: {
      title: 'Czy masz co najmniej 65 lat i pobierasz emeryturę?',
      info: 'Od miesiąca ukończenia 65 lat część emerytury jest wtedy zwolniona z podatku.',
    },
    br_joint: {
      title: 'Czy składasz wspólne zeznanie z małżonkiem?',
      info: 'Oba dochody podlegają jednej skali, więc przy osobnych zeznaniach zwykle zapłacicie mniej.',
    },
    br_family: {
      title: 'Osoby na Twoim utrzymaniu',
      info: 'Dzieci do 21 lat lub do 24 lat, jeśli się uczą, oraz rodzice z niskim dochodem. Każdą osobę można uwzględnić tylko w jednym zeznaniu.',
    },
    mx_letting: {
      title: 'Jakie koszty odliczasz od przychodu z najmu?',
      options: {
        blind: 'Ryczałt 35% bez paragonów',
        actual: 'Rzeczywiste koszty z faktur',
      },
    },
    mx_pupils: {
      title: 'Uczniowie szkół prywatnych',
      info: 'Ty, małżonek, rodzice, dzieci lub wnuki z dochodem poniżej jednej rocznej UMA (42 794,64 peso w 2026 r.).',
    },
    mx_family: {
      title: 'Rodzina, której wydatki pokrywasz',
    },
    in_regime: {
      title: 'Zasady opodatkowania',
      info: 'Domyślnie obowiązują nowe zasady, które pozwalają na bardzo niewiele odliczeń. Stare zasady możesz wybrać w zeznaniu złożonym w terminie. Przy działalności gospodarczej zostają wtedy na stałe i można z nich zrezygnować tylko raz.',
      options: {
        best: 'Korzystniejszy wariant',
        new: 'Nowe zasady',
        old: 'Stare zasady',
      },
    },
    in_age: {
      title: 'Twój wiek na 31 marca',
    },
    in_trade: {
      title: 'Jak rozliczasz działalność?',
      info: 'Mała firma może bez prowadzenia ksiąg uznać ustaloną część przychodu za dochód: wolne zawody do 50 lakh ₹, inne firmy do 2 crore ₹, albo 75 lakh ₹ i 3 crore ₹, jeśli najwyżej 5% wpływa gotówką. Wolne zawody to prawo, medycyna, inżynieria, architektura, księgowość, doradztwo techniczne, projektowanie wnętrz, IT, company secretary i film. Praca za prowizję i pośrednictwo wymagają prowadzenia ksiąg.',
      options: {
        profession: 'Wolny zawód, 50% przychodu',
        online: 'Handel, płatności przez bank, 6%',
        cash: 'Handel, płatności gotówką, 8%',
        books: 'Księgi, przychód pomniejszony o koszty',
      },
    },
    in_disability: {
      title: 'Czy masz orzeczenie o niepełnosprawności?',
      options: {
        none: 'Nie',
        some: 'Co najmniej 40%',
        severe: 'Co najmniej 80%',
      },
    },
    in_dependant: {
      title: 'Czy utrzymujesz osobę z niepełnosprawnością?',
      options: {
        none: 'Nie',
        some: 'Co najmniej 40%',
        severe: 'Co najmniej 80%',
      },
    },
    in_senior_spouse: {
      title: 'Czy Twój małżonek ma co najmniej 60 lat?',
    },
    in_senior_parents: {
      title: 'Czy któreś z Twoich rodziców ma co najmniej 60 lat?',
    },
    in_basic: {
      title: 'Płaca zasadnicza i dodatek drożyźniany',
      info: 'Kwota za rok z paska wypłaty. Jeśli wpiszesz 0, przyjmiemy połowę wynagrodzenia.',
    },
    in_hra: {
      title: 'Dodatek na wynajem mieszkania (HRA)',
      info: 'Roczna kwota dodatku w wynagrodzeniu. Jeśli go nie otrzymujesz, zostaw 0. Czynsz rozliczysz wtedy na innych zasadach.',
    },
    in_metro: {
      title: 'Czy wynajmujesz mieszkanie w jednym z ośmiu dużych miast?',
      info: 'Mumbaj, Delhi, Kolkata, Ćennaj, Hajdarabad, Pune, Ahmadabad lub Bengaluru.',
    },
    in_government: {
      title: 'Czy pracujesz w administracji państwowej?',
    },
    cn_trade: {
      title: 'Jaki rodzaj dochodu z działalności uzyskujesz?',
      info: 'Wynagrodzenie za usługi (劳务报酬) rozliczasz razem z pensją. Dla jednoosobowej działalności (个体工商户) składasz osobne zeznanie i na razie płacisz połowę podatku. Wspólnik lub właściciel przedsiębiorstwa indywidualnego płaci dwa razy tyle, ile tu pokazujemy.',
      options: {
        fees: 'Wynagrodzenie za usługi',
        trader: 'Jednoosobowa działalność (个体工商户)',
      },
    },
    cn_rent: {
      title: 'Czy wynajmujesz mieszkanie w mieście, w którym pracujesz?',
      info: 'Żadne z Was nie ma tam własnego mieszkania ani nie korzysta w tym roku z ulgi na kredyt mieszkaniowy. Kwota zależy od miasta.',
      options: {
        none: 'Nie',
        big: 'Miasto wydzielone, stolica prowincji lub miasto o statusie Shenzhen',
        middle: 'Inne miasto z ponad milionem zameldowanych mieszkańców',
        small: 'Mniejsze miasto',
      },
    },
    cn_loan: {
      title: 'Czy spłacasz kredyt na pierwsze mieszkanie?',
      info: 'Maksymalnie przez 240 miesięcy, na jedno mieszkanie w życiu. Jeśli oboje kupiliście mieszkania przed ślubem, każdemu przysługuje połowa.',
      options: {
        none: 'Nie',
        full: 'Tak, odliczam całość',
        half: 'Tak, odliczamy po połowie',
      },
    },
    cn_study: {
      title: 'Czy się uczysz?',
      info: 'Studia liczą się przez maksymalnie 48 miesięcy, a certyfikat w roku wydania.',
      options: {
        none: 'Nie',
        degree: 'Studia',
        certificate: 'Certyfikat zawodowy',
        both: 'Jedno i drugie',
      },
    },
    cn_let: {
      title: 'Co wynajmujesz?',
      options: {
        home: 'Mieszkanie',
        shop: 'Sklep, biuro lub miejsce parkingowe',
      },
    },
    cn_months: {
      title: 'Miesiące, które nie liczą się w {{year}} r.',
      info: 'Każdą kwotę liczy się za miesiące: czynsz od początku umowy najmu, kredyt od pierwszej raty, dziecko od urodzenia, a rodzica od miesiąca, w którym kończy 60 lat. Jeśli liczy się cały rok, zostaw 0.',
    },
    cn_children: {
      title: 'Dzieci od urodzenia do końca nauki w pełnym wymiarze',
      info: 'W tym studia doktoranckie. Jeden rodzic odlicza całość lub oboje po połowie.',
    },
    cn_elders: {
      title: 'Czy któreś z Twoich rodziców ma co najmniej 60 lat?',
    },
    cn_siblings_question: {
      title: 'Kto jeszcze ich utrzymuje?',
      info: 'Tu dzielimy ulgę po równo. Możecie ustalić inny podział, do 1 500 ¥ miesięcznie na osobę.',
    },
    nz_supported: {
      title:
        'Czy pobierałeś(-aś) zasiłek lub NZ Super albo czy któreś z Was korzystało z Working for Families?',
      info: 'Emeryturę weterana traktuje się jak NZ Super. Wtedy nie przysługuje ulga independent earner credit. Nie obliczamy tu świadczenia Working for Families.',
    },
    nz_childcare: {
      title: 'Czy płacisz za opiekę nad dzieckiem w wieku do 5 lat?',
      info: 'W licencjonowanej placówce wczesnej edukacji lub kōhanga reo.',
    },
    nz_partner_income: {
      title: 'Roczny dochód partnera',
      info: 'W FamilyBoost liczy się dochód gospodarstwa domowego. Przy braku dochodu wpisz 0.',
    },
    jp_single_parent: {
      title: 'Czy samodzielnie utrzymujesz dziecko?',
      info: 'Dziecko w dowolnym wieku z dochodem do 620 000 ¥, jeśli nie mieszkasz z partnerem.',
    },
    au_pension: {
      title: 'Czy pobierasz Age Pension?',
      info: 'Spełniasz warunki również wtedy, gdy tylko dochód lub majątek wyklucza wypłatę. Ma to wpływ na ulgę dla seniorów i zwrot części składki zdrowotnej.',
      options: {
        paid: 'Tak, pobieram',
        qualify: 'Nie, ale spełniam warunki',
        no: 'Nie i nie spełniam warunków',
      },
    },
    au_partner_senior: {
      title: 'Czy Twój partner też spełnia warunki Age Pension?',
      info: 'Niewykorzystana część ulgi dla seniorów partnera przechodzi wtedy na Ciebie.',
    },
    es_loyal_giver: {
      title: 'Czy w każdym z dwóch ostatnich lat te same organizacje dostały od Ciebie tyle samo?',
      info: 'Wtedy od podatku odliczasz 45% darowizny powyżej 250 €, a nie 40%.',
    },
    es_disability: {
      title: 'Czy masz orzeczenie o niepełnosprawności?',
      options: {
        none: 'Nie',
        some: '33-64%',
        help: '33-64%, potrzebuję pomocy',
        severe: 'Co najmniej 65%',
      },
    },
    es_spouse_age: {
      title: 'Wiek małżonka na 31 grudnia',
    },
    es_spouse_disability: {
      title: 'Czy Twój małżonek ma orzeczenie o niepełnosprawności?',
      options: {
        none: 'Nie',
        some: '33-64%',
        help: '33-64%, potrzebuje pomocy',
        severe: 'Co najmniej 65%',
      },
    },
    es_disabled_family: {
      title: 'Czy ktoś z nich ma niepełnosprawność?',
    },
    no_drawing: {
      title: 'Jaką część emerytury pobierasz?',
      info: 'Twój uttaksgrad w Nav.',
    },
    us_spouse_age: {
      title: 'Wiek małżonka na 31 grudnia',
    },
    id_marital: {
      title: 'Stan cywilny na 1 stycznia',
      info: 'Jeśli żona ma jednego pracodawcę, pobrany od niej podatek jest ostateczny i rozliczany osobno. Jej dochód dolicza się, gdy prowadzi firmę lub ma kilku pracodawców. Gdy każde z Was składa własne zeznanie, z powodu rozdzielności majątkowej (PH) lub z wyboru żony (MT), podatek od obu dochodów oblicza się łącznie i dzieli według dochodu.',
      options: {
        single: 'Stanu wolnego',
        apart: 'Małżeństwo, bez doliczania dochodu małżonka',
        wife: 'Mężatka, tylko własne wynagrodzenie',
        added: 'Małżeństwo, oba dochody w jednym zeznaniu',
        split: 'Małżeństwo, każde składa własne zeznanie',
      },
    },
    id_spouse_net: {
      title: 'Roczny dochód netto małżonka',
      info: 'Po odliczeniu kosztów pracy i składek emerytalnych, jak w jego własnym zeznaniu.',
    },
    id_spouse_pay: {
      title: 'Czy drugi dochód pochodzi z pracy?',
      info: 'W przypadku firmy wybierz Nie i wpisz dochód z działalności.',
    },
    id_borne: {
      title: 'Czy państwo płaci podatek od Twojego wynagrodzenia?',
      info: 'W 2026 r. PPh 21 DTP obejmuje branżę tekstylną, odzieżową, obuwniczą, skórzaną, meblarską i turystyczną przy wynagrodzeniu do 10 mln Rp miesięcznie.',
    },
    se_born_1959: {
      title: 'Czy urodziłeś(-aś) się w 1959 r.?',
      info: 'Wtedy w 2026 r. płacisz pełne składki z działalności. Wybierz Nie, jeśli przez cały rok pobierałeś(-aś) pełną emeryturę państwową.',
    },
    tr_high_income: {
      title: 'Czy Twój łączny dochód przekracza limit zwolnienia z podatku od najmu?',
      info: '1 500 000 TL brutto w 2026 r., około 1 917 000 TL w 2027 r. Liczą się też wynagrodzenia, odsetki i emerytury.',
    },
    vn_trade: {
      title: 'Czym zajmuje się Twoja firma?',
      options: {
        services: 'Usługi',
        goods: 'Sprzedaż towarów',
        production: 'Produkcja lub transport',
        digital: 'Treści cyfrowe, wynajem rzeczy, prowizje agencyjne',
        other: 'Inna działalność',
      },
    },
    ca_oas: {
      title: 'Otrzymane świadczenie Old Age Security',
      info: 'Pole 18 formularza T4A(OAS). Wpisz je także w innych dochodach. Przy dochodzie netto powyżej 95 323 $ w 2026 r. lub 97 801 $ w 2027 r. zwracasz część świadczenia.',
    },
    ie_spouse_65: {
      title: 'Czy Twój małżonek ma co najmniej 65 lat?',
    },
    ie_bereaved: {
      title: 'Kiedy zmarł Twój małżonek?',
      info: 'Przez pięć kolejnych lat rodzicowi przysługuje dodatkowe odliczenie od podatku.',
      options: {
        longer: 'Ponad pięć lat temu',
        same: 'W {{year}} roku',
        one: 'Rok wcześniej',
        two: 'Dwa lata wcześniej',
        three: 'Trzy lata wcześniej',
        four: 'Cztery lata wcześniej',
        five: 'Pięć lat wcześniej',
      },
    },
    it_bonus_paid: {
      title: 'Czy pracodawca doliczył dodatki dla osób o niższych zarobkach?',
      info: '„Trattamento integrativo” i „somma aggiuntiva” na pasku wypłaty. Pracownicy domowi, którym pracodawca nie potrąca podatku, otrzymują je w rozliczeniu rocznym.',
    },
    ie_welfare: {
      title: 'State pension lub inne opodatkowane świadczenie',
      info: 'Za cały rok. Jest opodatkowane, ale wolne od USC i PRSI.',
    },
    ie_part_time: {
      title: 'Czy wszystkie te kursy są w niepełnym wymiarze?',
    },
  },
  options: {
    single: 'Stanu wolnego',
    married: 'W związku małżeńskim',
    divorced: 'Po rozwodzie',
    widowed: 'Wdowa/wdowiec',
    salary: 'Pensja',
    business: 'Firma lub freelance',
    rental: 'Wynajem',
    investment: 'Dywidendy i odsetki',
  },
  counts: {
    child_under: 'Poniżej {{age}} lat',
    child_between: '{{from}}-{{to}} lat',
    child_disabled: 'Z niepełnosprawnością',
    hk_children_older: 'Starsze dzieci',
    hk_children_young: 'Urodzone w tym lub poprzednim roku podatkowym',
    hk_parents60_home: 'Rodzice od 60 lat, mieszkający z Tobą',
    hk_parents60: 'Rodzice od 60 lat, mieszkający osobno',
    hk_parents55_home: 'Rodzice w wieku 55-59 lat, mieszkający z Tobą',
    hk_parents55: 'Rodzice w wieku 55-59 lat, mieszkający osobno',
    hk_siblings: 'Rodzeństwo stanu wolnego',
    hk_care_homes: 'Rodzice w opłacanym przez Ciebie domu opieki',
    hk_disabled_dependants: 'W tym osoby z niepełnosprawnością',
    hk_insured: 'Osoby ubezpieczone',
    dependants: 'Osoby na utrzymaniu',
    kr_children_older: 'Urodzone do końca 2016 r.',
    kr_children_younger: 'Urodzone od 2017 r.',
    kr_newborns: 'Urodzone lub przysposobione w tym roku podatkowym',
    kr_parents: 'Rodzice lub rodzeństwo w wieku co najmniej 60 lat',
    kr_seniors: 'W tym osoby w wieku co najmniej 70 lat, łącznie z Tobą',
    kr_disabled: 'W tym osoby z niepełnosprawnością lub ciężko chore, łącznie z Tobą',
    kr_university: 'Członkowie rodziny na studiach, bez względu na zarobki',
    th_children_first: 'Dzieci',
    th_children_later: 'Drugie lub kolejne dziecko urodzone od 2018 r.',
    th_parents: 'Rodzice',
    th_disabled_people: 'Osoby z niepełnosprawnością pod Twoją opieką',
    jp_elders: 'Co najmniej 70 lat',
    jp_elders_home: 'Rodzice w wieku co najmniej 70 lat mieszkający z Tobą',
    jp_disabled: 'Z niepełnosprawnością',
    jp_severe: 'Ze znaczną niepełnosprawnością',
    jp_severe_home: 'Krewni ze znaczną niepełnosprawnością mieszkający z Tobą',
    tw_preschool: 'Twoje dzieci do 6 lat',
    tw_minors: 'Twoje dzieci w wieku 7-17 lat',
    tw_students: 'Dzieci na studiach',
    tw_others: 'Rodzice i inne osoby na utrzymaniu',
    tw_over70: 'W tym rodzice i dziadkowie w wieku co najmniej 70 lat',
    tw_disabled: 'W tym osoby z legitymacją osoby niepełnosprawnej, łącznie z Tobą',
    tw_in_care: 'W tym osoby wymagające opieki długoterminowej, łącznie z Tobą',
    gb_children: 'Dzieci',
    ie_courses: 'Kierunki studiów, za które płacisz czesne',
    ie_incapacitated: 'Dzieci trwale niezdolne do samodzielnego życia',
    ie_relatives: 'Krewni na Twoim utrzymaniu',
    ie_insured_children: 'Dzieci objęte polisą zdrowotną opłacaną przez Twojego pracodawcę',
    ie_blind: 'Osoby niewidome wśród Was (Ty i małżonek)',
    us_in_care: 'Dzieci poniżej 13 lat lub z niepełnosprawnością objęte opieką dzienną',
    us_dependents: 'Inne osoby na utrzymaniu',
    us_students: 'Studenci na pierwszych czterech latach studiów',
    us_blind: 'Osoby niewidome wśród Was (Ty i małżonek)',
    au_children: 'Dzieci na utrzymaniu',
    au_uncovered: 'Miesiące bez prywatnego ubezpieczenia szpitalnego',
    ca_disabled_children: 'W tym dzieci z prawem do ulgi z tytułu niepełnosprawności',
    de_children: 'Dzieci, na które pobierasz zasiłek',
    de_under_14: 'W tym poniżej 14 lat',
    de_students: 'Pełnoletnie dzieci uczące się zawodu poza domem i mieszkające osobno',
    de_relatives: 'Potrzebujący krewni, których wspierasz finansowo',
    fr_children: 'Dzieci mieszkające z Tobą',
    fr_shared: 'Dzieci pod opieką naprzemienną',
    fr_under_6: 'W tym dzieci poniżej 6 lat na 1 stycznia',
    fr_disabled: 'Domownicy z legitymacją osoby niepełnosprawnej, łącznie z Tobą',
    fr_elders: 'Ty lub małżonek powyżej 65 lat lub z niepełnosprawnością',
    fr_adults: 'Pełnoletnie dzieci na Twoim utrzymaniu poza Twoim zeznaniem',
    es_children: 'Dzieci',
    es_under_3: 'W tym poniżej 3 lat',
    es_parents_65: 'Rodzice w wieku 65-74 lat',
    es_parents_75: 'Rodzice w wieku co najmniej 75 lat',
    es_disabled_children: 'Dzieci, 33-64%',
    es_severe_children: 'Dzieci, co najmniej 65%',
    es_disabled_parents: 'Rodzice, 33-64%',
    es_severe_parents: 'Rodzice, co najmniej 65%',
    it_parents: 'Rodzice lub dziadkowie mieszkający z Tobą',
    pt_shared: 'Ich dzieci, które mieszkają połowę czasu u drugiego rodzica',
    pt_parents: 'Rodzice lub dziadkowie mieszkający z Tobą',
    pt_disabled_family: 'W tym osoby z niepełnosprawnością co najmniej 60%',
    pl_children: 'Dzieci',
    no_special: 'Od 12 lat, wymagające szczególnej opieki',
    dk_supported: 'Dzieci mieszkające osobno, na które płacisz alimenty',
    ua_insured:
      'Twój małżonek, rodzice lub dzieci, za których płacisz ubezpieczenie na życie lub składki emerytalne',
    br_pupils: 'Ty i osoby na utrzymaniu, za które płacisz czesne, także na mocy orzeczenia sądu',
    mx_kindergarten: 'Preescolar',
    mx_primary: 'Primaria',
    mx_secondary: 'Secundaria',
    mx_technical: 'Profesional técnico',
    mx_high: 'Bachillerato',
    mx_relatives: 'Małżonek, rodzice, dziadkowie, dzieci lub wnuki z niskim dochodem',
    cn_whole: 'Odliczam całość',
    cn_shared: 'Odliczamy po połowie',
    cn_siblings: 'Rodzeństwo',
    cn_months_home: 'Bez czynszu lub kredytu',
    cn_months_study: 'Bez studiów',
    cn_months_child: 'Przed narodzinami dziecka',
    cn_months_elder: 'Przed 60. urodzinami rodzica',
    ca_infirm:
      'Dorośli krewni z niskim dochodem, którzy są od Ciebie zależni z powodu choroby lub niepełnosprawności',
  },
  groups: {
    kr_retirement: {
      title: 'Oszczędności emerytalne i IRP',
      allowed: 'Własne wpłaty na emerytalne konto oszczędnościowe lub IRP',
      not_allowed: 'Część opłacana przez pracodawcę\nKonto małżonka',
    },
    th_retirement: {
      title: 'Oszczędności emerytalne',
      allowed:
        'Fundusz pracowniczy, GPF, RMF i National Savings Fund\nPozostały limit możesz wykorzystać na ubezpieczenie rentowe',
      not_allowed: 'Składki pracodawcy\nThai ESG z osobnym limitem',
    },
    th_life: {
      title: 'Ubezpieczenie na życie i zdrowotne',
      allowed: 'Twoje ubezpieczenie na życie i zdrowotne w ramach wspólnego limitu',
      not_allowed: 'Polisy na dzieci\nRachunki za leczenie',
    },
    mx_general: {
      title: 'Limit ogólny',
      allowed:
        'Wspólny dla kosztów leczenia, okularów, ubezpieczenia zdrowotnego, odsetek hipotecznych, autobusu szkolnego, pogrzebów i darowizn',
      not_allowed:
        'Czesne, oszczędności emerytalne i wydatki związane z niepełnosprawnością mają osobne limity',
    },
    tr_schooling: {
      title: 'Edukacja i zdrowie',
      allowed: 'Łącznie do jednej dziesiątej dochodu wykazanego w zeznaniu',
      not_allowed: 'Składki ubezpieczeniowe mają osobny limit',
    },
  },
  lines: {
    hk_basic: {
      title: 'Ulga podstawowa',
      allowed: 'Każdy, kto płaci podatek od wynagrodzenia w Hongkongu',
    },
    hk_married: {
      title: 'Ulga na małżonka',
      allowed: 'Małżonek bez wynagrodzenia\nMałżonkowie rozliczający się wspólnie',
    },
    hk_child: {
      title: 'Ulga na dzieci',
      allowed:
        'Dzieci stanu wolnego poniżej 18 lat\nDo 24 lat przy nauce w pełnym wymiarze\nPodwójna kwota przez pierwsze dwa lata podatkowe',
    },
    hk_single_parent: {
      title: 'Ulga dla samotnego rodzica',
      allowed: 'Wyłączna lub główna opieka nad dzieckiem, na które odliczasz ulgę',
    },
    hk_parent: {
      title: 'Rodzice i dziadkowie',
      allowed:
        'Mieszkający w Hongkongu, w wieku co najmniej 55 lat\nPodwójna kwota, jeśli mieszkają z Tobą',
    },
    hk_sibling: {
      title: 'Rodzeństwo',
      allowed:
        'Rodzeństwo stanu wolnego, głównie pod Twoją opieką, z takim samym limitem wieku jak dzieci',
    },
    hk_disabled: {
      title: 'Ulga na własną niepełnosprawność',
      allowed: 'Każdy uprawniony do Disability Allowance',
    },
    hk_disabled_dependant: {
      title: 'Niepełnosprawni na utrzymaniu',
      allowed: 'Członkowie rodziny uprawnieni do Disability Allowance, na których odliczasz ulgę',
    },
    hk_education: {
      title: 'Własne kształcenie',
      allowed:
        'Opłaty za kurs związany z pracą w uznanej placówce\nOpłaty za egzamin potwierdzający kwalifikacje zawodowe',
      not_allowed:
        'Zajęcia hobbystyczne i korepetycje\nOpłaty zwrócone przez pracodawcę lub fundusz',
    },
    hk_rent: {
      title: 'Czynsz',
      allowed:
        'Czynsz za główne miejsce zamieszkania na podstawie umowy objętej opłatą skarbową, którą uiszczono\nOpłaty za zarządzanie wliczone w czynsz',
      not_allowed: 'Mieszkania publiczne\nNajem od członka rodziny lub własnej firmy',
    },
    hk_home_loan: {
      title: 'Odsetki od kredytu mieszkaniowego',
      allowed:
        'Twoja część odsetek od kredytu na mieszkanie, w którym mieszkasz\nŁącznie przez 20 lat podatkowych',
      not_allowed: 'Spłata kapitału kredytu\nOdsetki sprzed przeprowadzki',
    },
    hk_mpf: {
      title: 'Składki MPF',
      allowed: 'Twoja obowiązkowa składka 5%\nSkładki ORSO do tej samej kwoty',
      not_allowed: '5% opłacane przez pracodawcę\nZwykłe składki dobrowolne',
    },
    hk_vhis: {
      title: 'Dobrowolne ubezpieczenie VHIS',
      allowed:
        'Składki na certyfikowany plan VHIS\nPlany dla małżonka, dzieci, rodziców lub rodzeństwa',
      not_allowed:
        'Ubezpieczenie zdrowotne poza certyfikowanym planem VHIS\nCzęść polisy obejmująca ubezpieczenie na życie',
    },
    hk_annuity: {
      title: 'Renta i dobrowolne składki MPF',
      allowed: 'Wpłaty na własne konto TVC\nSkładki na certyfikowaną rentę odroczoną',
      not_allowed: 'Zwykłe dobrowolne składki MPF\nRenty bez certyfikatu',
    },
    hk_care_home: {
      title: 'Dom opieki dla rodziców',
      allowed:
        'Zakwaterowanie, wyżywienie i opieka pielęgniarska w licencjonowanym domu opieki w Hongkongu',
      not_allowed:
        'Rachunki za leczenie rozliczane przez dom opieki\nRodzic, na którego odliczasz też ulgę',
    },
    hk_fertility: {
      title: 'Leczenie niepłodności',
      allowed:
        'In vitro oraz związane z nim badania i leki w licencjonowanym ośrodku w Hongkongu, z podpisanym przez niego potwierdzeniem',
      not_allowed: 'Leczenie poza Hongkongiem\nMrożenie komórek jajowych bez wskazań medycznych',
    },
    hk_work_costs: {
      title: 'Koszty związane z pracą',
      allowed:
        'Składka na jedną organizację zawodową wymagana w pracy\nPranie obowiązkowego stroju służbowego',
      not_allowed: 'Dojazdy do pracy i z powrotem\nWydatki zwrócone przez pracodawcę',
    },
    hk_let_interest: {
      title: 'Odsetki od kredytu na wynajem',
      allowed: 'Odsetki od kredytu na zakup wynajmowanego przez Ciebie mieszkania',
      not_allowed:
        'Miesiące, gdy lokal stał pusty lub w nim mieszkałeś(-aś)\nSpłata kapitału kredytu',
    },
    hk_rental_expense: {
      title: 'Opłaty lokalne i utracony czynsz',
      allowed:
        'Opłaty lokalne poniesione przez właściciela\nCzynsz, którego nie da się już odzyskać',
      not_allowed:
        'Naprawy i opłaty za zarządzanie, na które odlicza się ryczałtowo jedną piątą czynszu',
    },
    hk_donations: {
      title: 'Darowizny',
      allowed:
        'Pieniądze przekazane organizacjom charytatywnym z listy IRD lub rządowi na cele charytatywne',
      not_allowed:
        'Losy na loterię, bilety na występy i kiermasze\nDarowizny na łączną kwotę poniżej 100 HK$ w roku',
    },
    vn_self: {
      title: 'Odliczenie na siebie',
      allowed: 'Każdy rezydent otrzymujący wynagrodzenie, za cały rok',
    },
    vn_dependants: {
      title: 'Osoby na utrzymaniu',
      allowed: 'Każda zarejestrowana osoba na utrzymaniu, za cały rok',
    },
    vn_insurance: {
      title: 'Ubezpieczenia obowiązkowe',
      allowed:
        'Składki na ubezpieczenia społeczne, zdrowotne i od bezrobocia potrącone z wynagrodzenia',
      not_allowed: 'Część opłacana przez pracodawcę',
    },
    vn_medical: {
      title: 'Koszty leczenia',
      allowed:
        'Leczenie w Wietnamie z listy ubezpieczenia zdrowotnego, Twoje lub osoby na Twoim utrzymaniu\nFaktura i zestawienie kosztów ze szpitala',
      not_allowed:
        'Leczenie spoza tej listy lub za granicą\nKoszty pokryte przez ubezpieczyciela lub pracodawcę\nRozliczenie przez pracodawcę',
    },
    vn_tuition: {
      title: 'Czesne',
      allowed:
        'Opłaty za naukę od przedszkola po studia lub za kurs zawodowy\nZa siebie lub osobę na utrzymaniu, z fakturą',
      not_allowed: 'Szkoły za granicą i wydatki inne niż czesne\nRozliczenie przez pracodawcę',
    },
    vn_pension_life: {
      title: 'Emerytura i ubezpieczenie na życie',
      allowed:
        'Dobrowolne polisy emerytalne i składki na ubezpieczenie na życie\nWpłaty pracodawcy na Twoją rzecz wliczają się do limitu',
      not_allowed: 'Ubezpieczenie zdrowotne i produkty oszczędnościowe',
    },
    vn_voluntary_insurance: {
      title: 'Dobrowolne ubezpieczenia publiczne',
      allowed:
        'Samodzielnie opłacane dobrowolne ubezpieczenie społeczne lub zdrowotne\nUbezpieczenie OC wymagane w Twoim zawodzie',
      not_allowed: 'Prywatne ubezpieczenie zdrowotne\nCzęść opłacana przez państwo',
    },
    vn_charity: {
      title: 'Darowizny',
      allowed:
        'Uznane przez państwo fundusze charytatywne i stypendialne\nDomy dziecka, domy opieki dla osób z niepełnosprawnością lub starszych',
      not_allowed: 'Pieniądze przekazane bezpośrednio osobie prywatnej',
    },
    vn_hardship: {
      title: 'Klęski żywiołowe i ciężka choroba',
      allowed:
        'Naprawy po pożarze, powodzi lub wypadku\nLeczenie ciężkiej choroby z wykazu po uzyskaniu zgody urzędu skarbowego',
      not_allowed: 'Wydatki odliczone też jako koszty leczenia\nKoszty pokryte z ubezpieczenia',
    },
    kr_employment: {
      title: 'Odliczenie z tytułu pracy',
      allowed: 'Każdy, kto otrzymuje wynagrodzenie, według skali zależnej od jego wysokości',
    },
    kr_people: {
      title: 'Ty i Twoja rodzina',
      allowed:
        'Ty oraz małżonek, rodzice i dzieci z niskim dochodem\nWięcej dla osób od 70 lat, osób z niepełnosprawnością i samotnych rodziców',
    },
    kr_family_credit: {
      title: 'Dzieci i małżeństwo',
      allowed:
        'Dzieci urodzone do końca 2016 r.\nNarodziny, przysposobienie lub ślub w danym roku, jeśli przepisy przewidują ulgę',
    },
    kr_pension: {
      title: 'Emerytura państwowa',
      allowed: 'Twoja część składki z zaświadczenia o wynagrodzeniu',
      not_allowed: 'Część opłacana przez pracodawcę',
    },
    kr_social: {
      title: 'Zdrowie i utrata pracy',
      allowed:
        'Twoja część składek na ubezpieczenie zdrowotne, opiekę długoterminową i ubezpieczenie od utraty pracy',
      not_allowed: 'Część opłacana przez pracodawcę',
    },
    kr_credit_card: {
      title: 'Karta kredytowa',
      allowed:
        'Codzienne wydatki powyżej jednej czwartej wynagrodzenia\nKarty małżonka, rodziców i dzieci, jeśli mają niskie dochody\nOd 2027 r. także bilety autobusowe i kolejowe',
      not_allowed:
        'Media, podatki i nowe samochody\nCzesne, wydatki za granicą lub karta brata albo siostry',
    },
    kr_debit_card: {
      title: 'Karta debetowa i gotówka',
      allowed:
        'Płatności kartą debetową i gotówką z pokwitowaniem (현금영수증)\nOd 2027 r. także bilety autobusowe i kolejowe',
      not_allowed:
        'Media, podatki i nowe samochody\nWydatki uwzględnione już jako czynsz lub ubezpieczenie',
    },
    kr_culture: {
      title: 'Kultura i sport',
      allowed: 'Książki, filmy, spektakle i muzea\nWstęp na siłownię i basen',
      not_allowed:
        'Zajęcia i treningi indywidualne\nKsiążki opłacone kartą i uwzględnione już powyżej\nWyższa stawka w 2026 r. przy wynagrodzeniu powyżej 70 mln ₩',
    },
    kr_market: {
      title: 'Tradycyjne targowiska',
      allowed: 'Zakupy na zarejestrowanym tradycyjnym targowisku',
      not_allowed: 'Supermarkety i sklepy internetowe',
    },
    kr_transport: {
      title: 'Transport publiczny',
      allowed: 'Autobusy, metro i pociągi',
      not_allowed: 'Taksówki i loty',
    },
    kr_housing_savings: {
      title: 'Oszczędności na zakup mieszkania',
      allowed: 'Wpłaty na konto 주택청약종합저축',
      not_allowed:
        'Konto zamknięte przed terminem\nGospodarstwo domowe z własnym mieszkaniem lub wynagrodzenie powyżej 70 mln ₩',
    },
    kr_jeonse: {
      title: 'Kredyt Jeonse',
      allowed: 'Spłata kapitału i odsetek od kredytu na kaucję',
      not_allowed: 'Kredyt zaciągnięty ponad trzy miesiące po przeprowadzce',
    },
    kr_mortgage: {
      title: 'Odsetki od kredytu hipotecznego',
      allowed: 'Odsetki od własnego kredytu na jedyne mieszkanie',
      not_allowed:
        'Spłata kapitału kredytu\nDrugie mieszkanie lub lokal w cenie powyżej limitu\nOd 2027 r. nowy kredyt na mieszkanie, w którym nie mieszkasz',
    },
    kr_rent: {
      title: 'Miesięczny czynsz',
      allowed:
        'Czynsz za mieszkanie, officetel lub goshiwon, gdzie masz meldunek\nPotwierdzenia przelewów i umowa najmu jako dowody\nOd 2027 r. młodzi pracownicy dostają 17%, tego tu nie liczymy',
      not_allowed:
        'Kaucja\nWynagrodzenie powyżej 80 mln ₩ lub łączny dochód ze wszystkich źródeł powyżej 70 mln ₩\nMieszkanie powyżej 85 m² o cenie urzędowej powyżej 400 mln ₩\nCzynsz uwzględniony jako wydatek kartą',
    },
    kr_umbrella: {
      title: 'Yellow Umbrella',
      allowed: 'Wpłaty samozatrudnionych na 노란우산',
      not_allowed: 'Wpłaty za inną osobę',
    },
    kr_growth_fund: {
      title: 'Narodowy fundusz wzrostu',
      allowed: 'Wpłaty na konto 국민성장펀드 od maja 2026 r.',
      not_allowed:
        'Środki wypłacone w ciągu trzech lat\nOsoby, które w jednym z trzech ostatnich lat miały ponad 20 mln ₩ odsetek i dywidend',
    },
    kr_medical_self: {
      title: 'Leczenie: Ty, osoby 65+ i dzieci',
      allowed:
        'Szpital i leki dla Ciebie, osób od 65 lat, dzieci poniżej 6 lat na 1 stycznia lub krewnego z niepełnosprawnością\nOkulary i ośrodek opieki poporodowej do właściwych limitów',
      not_allowed: 'Kwoty zwrócone przez ubezpieczyciela\nChirurgia estetyczna i suplementy',
    },
    kr_medical_family: {
      title: 'Leczenie pozostałej rodziny',
      allowed: 'Szpital i leki dla małżonka, dzieci i innych osób na Twoim utrzymaniu',
      not_allowed: 'Kwoty zwrócone przez ubezpieczyciela\nChirurgia estetyczna i suplementy',
    },
    kr_fertility: {
      title: 'Leczenie niepłodności',
      allowed: 'Leczenie niepłodności i przepisane leki',
      not_allowed: 'Koszty pokryte z programu publicznego',
    },
    kr_education_self: {
      title: 'Własne kształcenie',
      allowed:
        'Studia, w tym magisterskie i doktoranckie, oraz uznane szkolenia zawodowe\nSpłata własnego kredytu studenckiego',
      not_allowed: 'Kursy językowe i zajęcia hobbystyczne\nKoszty pokryte przez pracodawcę',
    },
    kr_education_school: {
      title: 'Szkoła i przedszkole',
      allowed:
        'Czesne, posiłki i mundurki do limitu na każde dziecko\nPrzedszkole oraz zajęcia artystyczne lub sportowe dla najmłodszych',
      not_allowed: 'Prywatne szkoły zajęć dodatkowych dla uczniów',
    },
    kr_education_university: {
      title: 'Czesne za studia w rodzinie',
      allowed: 'Czesne za dziecko, małżonka, brata lub siostrę, bez względu na ich zarobki',
      not_allowed:
        'Studia magisterskie i doktoranckie członków rodziny\nKoszty pokryte ze stypendium lub z własnego kredytu studenta',
    },
    kr_insurance: {
      title: 'Ubezpieczenie',
      allowed: 'Ubezpieczenie na życie, wypadkowe i samochodowe dla Ciebie lub osoby na utrzymaniu',
      not_allowed: 'Polisy oszczędnościowe\nPolisy na osoby, których nie utrzymujesz',
    },
    kr_pension_savings: {
      title: 'Oszczędności emerytalne',
      allowed: 'Twoje wpłaty na konto 연금저축',
      not_allowed: 'Konto małżonka',
    },
    kr_irp: {
      title: 'Konto emerytalne (IRP)',
      allowed:
        'Własne wpłaty do IRP lub planu DC\nOd 2027 r. młodzi pracownicy dostają 15%, tego tu nie liczymy',
      not_allowed: 'Część opłacana przez pracodawcę',
    },
    kr_donations: {
      title: 'Darowizny',
      allowed: 'Zarejestrowane organizacje charytatywne i składki związkowe',
      not_allowed: 'Stowarzyszenia rodowe i zjazdy absolwentów',
    },
    kr_hometown: {
      title: 'Darowizna na rzecz miejscowości',
      allowed:
        'Twoja darowizna na rzecz miejscowości innej niż ta, w której mieszkasz\nOd 2027 r. darowizny na niektóre regiony dają więcej, tego tu nie liczymy',
      not_allowed: 'Darowizna w cudzym imieniu',
    },
    kr_political: {
      title: 'Darowizna na cele polityczne',
      allowed: 'Twoja darowizna na partię lub fundusz jej sympatyków',
      not_allowed: 'Darowizna od firmy',
    },
    th_expenses: {
      title: 'Koszty uzyskania przychodu z pracy',
      allowed: 'Wynagrodzenie i honoraria freelancera: odliczasz ich połowę do wysokości limitu',
    },
    th_senior: {
      title: 'Wiek 65+ lub niepełnosprawność',
      allowed: 'Odliczenie od dochodu w pierwszej kolejności',
    },
    th_self: {
      title: 'Ulga osobista',
      allowed: 'Każdy, kto składa zeznanie',
    },
    th_spouse: {
      title: 'Małżonek',
      allowed: 'Prawny małżonek bez dochodu lub uwzględniony we wspólnym zeznaniu',
    },
    th_children: {
      title: 'Dzieci',
      allowed: 'Więcej na drugie i każde kolejne dziecko urodzone od 2018 r.',
    },
    th_parents: {
      title: 'Rodzice',
      allowed: 'W wieku co najmniej 60 lat z niskim dochodem, raz na każdego rodzica',
    },
    th_disabled: {
      title: 'Niepełnosprawni na utrzymaniu',
      allowed: 'Osoby, w których legitymacji osoby niepełnosprawnej figurujesz jako opiekun',
    },
    th_social: {
      title: 'Ubezpieczenia społeczne',
      allowed: 'Twoje składki na podstawie art. 33, 39 lub 40',
      not_allowed: 'Część opłacana przez pracodawcę',
    },
    th_provident_fund: {
      title: 'Fundusz pracowniczy',
      allowed: 'Własne wpłaty na fundusz pracowniczy lub fundusz nauczycieli szkół prywatnych',
      not_allowed: 'Składki pracodawcy',
    },
    th_life: {
      title: 'Ubezpieczenie na życie',
      allowed: 'Tajskie polisy na co najmniej dziesięć lat',
      not_allowed: 'Umowy dodatkowe\nPolisy z rocznym zwrotem ponad jednej piątej składki',
    },
    th_health: {
      title: 'Ubezpieczenie zdrowotne',
      allowed: 'Twoja własna polisa zdrowotna',
      not_allowed: 'Rachunki za leczenie\nPolisa małżonka lub dziecka',
    },
    th_parents_health: {
      title: 'Ubezpieczenie zdrowotne rodziców',
      allowed:
        'Polisy zdrowotne rodziców z niskim dochodem\nJeden limit na wszystkich rodziców, dzielony z rodzeństwem opłacającym składki',
      not_allowed: 'Rodzice małżonka, jeśli małżonek ma dochód',
    },
    th_rmf: {
      title: 'RMF',
      allowed: 'Jednostki kupione w tym roku i utrzymane przez pięć lat oraz do ukończenia 55 lat',
      not_allowed: 'Jednostki przeniesione z funduszu pracowniczego',
    },
    th_annuity: {
      title: 'Ubezpieczenie rentowe',
      allowed:
        'Polisy rentowe na co najmniej dziesięć lat z wypłatą od 55. roku życia\nNajpierw zużywają limit, który zostaje z ubezpieczenia na życie',
      not_allowed: 'Zwykłe ubezpieczenie na życie',
    },
    th_nsf: {
      title: 'National Savings Fund',
      allowed: 'Twoje wpłaty na กอช.',
      not_allowed: 'Wpłaty państwa',
    },
    th_thai_esg: {
      title: 'Thai ESG',
      allowed: 'Jednostki kupione do 31 grudnia i utrzymane przez wymaganą liczbę lat',
      not_allowed: 'SSF i zwykłe fundusze',
    },
    th_mortgage: {
      title: 'Odsetki od kredytu mieszkaniowego',
      allowed:
        'Odsetki od kredytu zabezpieczonego na mieszkaniu, w którym mieszkasz\nPodział po równo między współkredytobiorców',
      not_allowed: 'Spłata kapitału kredytu',
    },
    th_maternity: {
      title: 'Opieka w ciąży i poród',
      allowed: 'Badania kontrolne, leki i poród potwierdzone rachunkami',
      not_allowed: 'Koszty pokryte przez system ubezpieczeń społecznych lub ubezpieczyciela',
    },
    th_solar: {
      title: 'Fotowoltaika na dachu',
      allowed: 'Jedna domowa instalacja do 10 kW podłączona do sieci, z fakturą e-Tax',
      not_allowed: 'Instalacje poza siecią\nFaktury papierowe',
    },
    th_flood_home: {
      title: 'Dom po powodzi',
      allowed:
        'Naprawy i materiały po powodzi, która wystąpiła 15 maja lub później na obszarze oficjalnie uznanym za dotknięty klęską',
      not_allowed: 'Meble i sprzęty niezainstalowane na stałe\nSzkody poza wyznaczonym obszarem',
    },
    th_flood_car: {
      title: 'Samochód po powodzi',
      allowed:
        'Naprawy samochodu lub motocykla po powodzi, która wystąpiła 15 maja lub później na obszarze oficjalnie uznanym za dotknięty klęską',
      not_allowed: 'Szkody poza wyznaczonym obszarem',
    },
    th_new_home: {
      title: 'Budowa nowego domu',
      allowed:
        'Kwoty zapłacone wykonawcy z rejestracją VAT od 9 kwietnia 2024 r. do 31 grudnia 2025 r., w roku ukończenia domu\nLiczą się tylko pełne miliony',
      not_allowed:
        'Wszystko, co zapłacono od stycznia 2026 r.\nPrace rozpoczęte poza tym okresem oraz remont',
    },
    th_art: {
      title: 'Sztuka tajska',
      allowed:
        'Dzieła sztuk wizualnych twórców z tytułem artysty narodowego, laureatów Silpathorn lub zarejestrowanych artystów, z fakturą podatkową',
      not_allowed: 'Dzieła innych artystów i pamiątki',
    },
    th_political: {
      title: 'Darowizna na partię polityczną',
      allowed:
        'Darowizny obywateli Tajlandii na zarejestrowaną partię\nOd 2027 r. tylko przez e-Donation',
      not_allowed: 'Darowizny od firmy',
    },
    th_donations_double: {
      title: 'Darowizny odliczane podwójnie',
      allowed:
        'Szkoły, uczelnie, szpitale państwowe, organizacje sportowe i fundacje z wykazu\nWyłącznie przez e-Donation',
      not_allowed: 'Darowizna uwzględniona już poniżej',
    },
    th_donations: {
      title: 'Inne darowizny',
      allowed: 'Świątynie, fundacje i organizacje charytatywne, przez e-Donation',
      not_allowed:
        'Papierowe pokwitowania od tych instytucji od stycznia 2026 r.\nDarowizny małżonka, jeśli nie ma dochodu',
    },
    jp_employment: {
      title: 'Odliczenie z tytułu pracy',
      allowed: 'Każdy, kto otrzymuje wynagrodzenie, według skali',
    },
    jp_basic: {
      title: 'Odliczenie podstawowe',
      allowed: 'Dla każdego, maleje wraz ze wzrostem dochodu',
    },
    jp_spouse: {
      title: 'Małżonek',
      allowed: 'Prawny małżonek z niskim wynagrodzeniem, jeśli Twój dochód nie przekracza 10 mln ¥',
    },
    jp_relatives: {
      title: 'Osoby na utrzymaniu',
      allowed:
        'Krewni w wieku co najmniej 16 lat z niskimi dochodami\nWięcej w wieku 19-22 lat i od 70 lat',
    },
    jp_disability: {
      title: 'Niepełnosprawność',
      allowed:
        'Ty albo małżonek lub krewny na Twoim utrzymaniu, który zarabia do 1,36 mln ¥\nOrzeczenie o niepełnosprawności lub, od 65 lat, uznanie przez gminę',
    },
    jp_alone: {
      title: 'Samotny rodzic lub wdowa',
      allowed: 'Osoba samotnie wychowująca dziecko lub wdowa z dochodem do 5 mln ¥',
    },
    jp_working_student: {
      title: 'Pracujący student',
      allowed: 'Studenci z niewielkim własnym dochodem',
    },
    jp_social: {
      title: 'Ubezpieczenia społeczne',
      allowed:
        'Opłacone przez Ciebie składki emerytalne, zdrowotne, opiekuńcze i od utraty pracy\nTakże składki rodziny, jeśli to Ty je opłacasz',
      not_allowed: 'Składki potrącone z emerytury krewnego',
    },
    jp_ideco: {
      title: 'iDeCo',
      allowed: 'Twoje wpłaty pobrane z konta w roku kalendarzowym',
      not_allowed:
        'Wpłaty na iDeCo małżonka\nSkładki pracodawcy, które obniżają też Twój własny limit',
    },
    jp_mutual_aid: {
      title: 'Wzajemna pomoc małych firm',
      allowed: 'Twoje wpłaty na 小規模企業共済',
      not_allowed: 'Wpłaty za inną osobę',
    },
    jp_life: {
      title: 'Ubezpieczenie na życie',
      allowed: 'Składki z zaświadczenia ubezpieczyciela, umowy zawarte od 2012 r.',
      not_allowed: 'Otrzymane dywidendy z polisy\nPolisy oszczędnościowe na mniej niż pięć lat',
    },
    jp_life_medical: {
      title: 'Ubezpieczenie zdrowotne i opieka',
      allowed: 'Polisy szpitalne, onkologiczne i opiekuńcze, umowy od 2012 r.',
      not_allowed: 'Publiczne ubezpieczenie zdrowotne, które wpisujesz wyżej',
    },
    jp_life_pension: {
      title: 'Prywatne ubezpieczenie emerytalne',
      allowed: 'Polisy z dodatkową klauzulą emerytalną (税制適格特約)',
      not_allowed: 'Renty zmienne bez tej klauzuli',
    },
    jp_earthquake: {
      title: 'Ubezpieczenie od trzęsień ziemi',
      allowed: 'Ochrona mieszkania, w którym mieszkasz, i Twojego mienia',
      not_allowed: 'Część składki za ubezpieczenie od ognia',
    },
    jp_medical: {
      title: 'Wydatki na leczenie',
      allowed:
        'Leczenie, leki na receptę i opieka stomatologiczna dla rodziny, z którą mieszkasz\nDojazd do szpitala pociągiem lub autobusem',
      not_allowed: 'Badania kontrolne i witaminy\nPaliwo i parking',
    },
    jp_self_medication: {
      title: 'Samoleczenie',
      allowed: 'Leki z apteki oznaczone jako objęte tym programem',
      not_allowed:
        'Łączenie z wydatkami na leczenie, bo można wybrać tylko jedno odliczenie\nRok bez badania kontrolnego ani szczepienia',
    },
    jp_casualty: {
      title: 'Klęski żywiołowe i kradzież',
      allowed: 'Straty wskutek klęski żywiołowej lub kradzieży po odjęciu odszkodowania',
      not_allowed: 'Oszustwa\nDomy letniskowe i kosztowności',
    },
    jp_donations: {
      title: 'Furusato i inne darowizny',
      allowed:
        'Furusato nozei i darowizny na zatwierdzone organizacje\nWiększość furusato nozei odliczasz od przyszłorocznego podatku lokalnego, którego tu nie pokazujemy',
      not_allowed:
        'Darowizny w systemie one-stop, jeśli nie składasz zeznania\nWpłaty za przyjęcie do szkoły',
    },
    jp_npo: {
      title: 'Darowizny na certyfikowane NPO',
      allowed:
        'Certyfikowane NPO i organizacje pożytku publicznego, gdy odliczenie od podatku jest korzystniejsze niż od dochodu',
      not_allowed: 'Darowizny Furusato\nDarowizna uwzględniona już powyżej',
    },
    jp_home_loan: {
      title: 'Ulga na kredyt mieszkaniowy',
      allowed:
        'Saldo kredytu na koniec roku z zaświadczenia kredytodawcy\nPozostałą kwotę odliczasz od podatku lokalnego, którego tu nie pokazujemy',
      not_allowed:
        'Pożyczki od rodziny lub kredyty na mniej niż dziesięć lat\nRok, w którym nie mieszkasz w tym lokalu',
    },
    tw_interest: {
      title: 'Odsetki bankowe',
      allowed: 'Odsetki od depozytów bankowych przed opodatkowaniem',
      not_allowed:
        'Odsetki od pocztowej książeczki oszczędnościowej\nOdsetki od obligacji i bonów opodatkowane u źródła',
    },
    tw_dividends: {
      title: 'Dywidendy',
      allowed: 'Dywidendy od tajwańskich spółek przed opodatkowaniem',
      not_allowed: 'Dywidendy z zagranicy',
    },
    tw_exemption: {
      title: 'Zwolnienia',
      allowed:
        'Ty, małżonek i każda osoba na utrzymaniu\nWięcej od 70 lat i na własne małoletnie dzieci',
    },
    tw_standard: {
      title: 'Odliczenie standardowe',
      allowed: 'Każdy, komu suma poszczególnych odliczeń nie daje wyższej kwoty',
    },
    tw_salary: {
      title: 'Odliczenie od wynagrodzenia',
      allowed: 'Każda osoba otrzymująca wynagrodzenie',
    },
    tw_savings: {
      title: 'Odliczenie na oszczędności',
      allowed: 'Odsetki od depozytów bankowych całego gospodarstwa domowego',
    },
    tw_disability: {
      title: 'Niepełnosprawność',
      allowed: 'Każdy domownik z legitymacją osoby niepełnosprawnej',
    },
    tw_preschool: {
      title: 'Dzieci w wieku przedszkolnym',
      allowed: 'Własne dzieci do 6 lat, więcej od drugiego dziecka',
    },
    tw_care: {
      title: 'Opieka długoterminowa',
      allowed:
        'Stopień opieki 2-8 i korzystanie z usług, 90 dni w domu opieki lub prawo do zagranicznego opiekuna\nDo czasu objęcia choćby części dochodu stawką 20% lub dywidend stawką 28%',
    },
    tw_living: {
      title: 'Różnica w kosztach utrzymania',
      allowed: 'Część podstawowych kosztów utrzymania, której nie pokrywają inne odliczenia',
    },
    tw_rent: {
      title: 'Czynsz',
      allowed: 'Czynsz za mieszkanie Twoje lub uczącego się dziecka\nAkademik',
      not_allowed:
        'Część pokryta dopłatą do czynszu\nMieszkanie używane na potrzeby firmy lub za granicą',
    },
    tw_tuition: {
      title: 'Czesne za studia',
      allowed: 'Opłaty za studia dziecka na uczelni lub w college’u, także za granicą',
      not_allowed:
        'Twoje czesne lub czesne małżonka\nUniwersytet otwarty i pierwsze trzy lata pięcioletniego college’u\nTo, co z nich zapłaciło państwo',
    },
    tw_social: {
      title: 'Ubezpieczenia zdrowotne i społeczne',
      allowed:
        'Krajowe ubezpieczenie zdrowotne, pracownicze i emerytalne dla Ciebie, małżonka, rodziców i dzieci',
      not_allowed: 'Część opłacana przez pracodawcę',
    },
    tw_insurance: {
      title: 'Ubezpieczenie na życie i zdrowotne',
      allowed: 'Polisy na życie, zdrowotne i wypadkowe do limitu na każdego ubezpieczonego',
      not_allowed: 'Ubezpieczenie samochodu i mieszkania\nPolisy na rodzeństwo',
    },
    tw_medical: {
      title: 'Leczenie i poród',
      allowed:
        'Leczenie domowników w publicznych szpitalach i przychodniach lub placówkach z umową z ubezpieczycielem zdrowotnym',
      not_allowed:
        'Koszty pokryte z ubezpieczenia\nZabiegi kosmetyczne i ośrodki opieki poporodowej',
    },
    tw_mortgage: {
      title: 'Odsetki od kredytu mieszkaniowego',
      allowed:
        'Odsetki od kredytu bankowego na zakup własnego mieszkania, w którym jedno z Was jest zameldowane, powyżej odliczenia za oszczędności',
      not_allowed: 'Kredyty remontowe i konsumpcyjne\nMieszkanie wynajmowane innym',
    },
    tw_disaster: {
      title: 'Straty wskutek klęsk żywiołowych',
      allowed:
        'Straty po tajfunie, trzęsieniu ziemi lub pożarze potwierdzone zaświadczeniem urzędu skarbowego',
      not_allowed: 'Straty pokryte z ubezpieczenia lub zapomogi',
    },
    tw_charity: {
      title: 'Darowizny na cele charytatywne',
      allowed: 'Zarejestrowane organizacje charytatywne, fundacje i grupy kulturalne',
      not_allowed: 'Darowizny dla osób prywatnych\nNiezarejestrowane grupy',
    },
    tw_government: {
      title: 'Darowizny dla państwa',
      allowed: 'Instytucje państwowe i siły zbrojne',
      not_allowed: 'Prywatne organizacje charytatywne',
    },
    tw_political: {
      title: 'Darowizny na cele polityczne',
      allowed: 'Zarejestrowani kandydaci, do 100 000 NT$ na każdego, partie i grupy polityczne',
      not_allowed: 'Partie z wynikiem poniżej 1% głosów w ostatnich wyborach',
    },
    gb_interest: {
      title: 'Odsetki od oszczędności',
      allowed: 'Odsetki z banków i kas mieszkaniowych',
      not_allowed: 'Odsetki z ISA',
    },
    gb_dividends: {
      title: 'Dywidendy',
      allowed: 'Dywidendy z akcji i funduszy',
      not_allowed: 'Dywidendy w ramach ISA lub planu emerytalnego',
    },
    gb_personal: {
      title: 'Personal Allowance',
      allowed: 'Dla każdego, maleje po przekroczeniu 100 000 £ dochodu',
    },
    gb_marriage: {
      title: 'Marriage Allowance',
      allowed:
        'Kwota przekazana przez małżonka lub zarejestrowanego partnera, jeśli płacisz stawkę podstawową (w Szkocji do stawki pośredniej włącznie)',
    },
    gb_blind: {
      title: 'Blind Person’s Allowance',
      allowed:
        'Każdy z urzędowo potwierdzonym poważnym uszkodzeniem wzroku\nW Szkocji i Irlandii Północnej każdy, kto nie może wykonywać pracy wymagającej wzroku',
    },
    gb_subscriptions: {
      title: 'Składki zawodowe',
      allowed: 'Organizacje z List 3 HMRC, np. prowadzące rejestr pielęgniarek',
      not_allowed: 'Członkostwo dożywotnie\nOpłaty pokryte przez pracodawcę',
    },
    gb_uniform: {
      title: 'Strój służbowy i narzędzia',
      allowed: 'Ryczałt HMRC dla Twojego zawodu lub poniesione koszty prania i napraw',
      not_allowed: 'Zwykła odzież, nawet jeśli nosisz ją tylko w pracy',
    },
    gb_mileage: {
      title: 'Przejazdy służbowe',
      allowed:
        'Stawka HMRC za każdą milę do klientów lub innych miejsc pracy po odjęciu kwoty wypłaconej przez pracodawcę',
      not_allowed:
        'Dojazdy do pracy\nPaliwo doliczone do stawki lub samochód służbowy\nPełna stawka powyżej 10 000 mil rocznie. Dalej obowiązuje 25 p, a od kwietnia 2027 r. 35 p',
    },
    gb_travel: {
      title: 'Podróże służbowe i sprzęt',
      allowed: 'Przejazdy pociągiem, hotele i sprzęt wyłącznie do celów służbowych',
      not_allowed: 'Dojazdy do pracy\nWydatki zwrócone przez pracodawcę',
    },
    gb_home_working: {
      title: 'Praca z domu',
      allowed: 'Tygodniowy ryczałt, gdy nie masz do dyspozycji biura w pracy',
      not_allowed: 'Praca z domu z własnego wyboru',
    },
    gb_pension: {
      title: 'Wpłaty emerytalne',
      allowed: 'Wpłaty na indywidualny plan emerytalny z wynagrodzenia po opodatkowaniu',
      not_allowed:
        'Programy net pay i salary sacrifice uwzględnione już w wynagrodzeniu\nCzęść pracodawcy\nŁącznie ponad 60 000 £ rocznie przy braku niewykorzystanego limitu z ostatnich trzech lat',
    },
    gb_pension_gross: {
      title: 'Wpłaty emerytalne bez ulgi',
      allowed: 'Wpłaty do programu, który sam nie dolicza ulgi',
      not_allowed: 'Wpłaty, do których instytucja prowadząca plan doliczyła już ulgę',
    },
    gb_finance: {
      title: 'Odsetki od kredytu wynajmującego',
      allowed: 'Odsetki hipoteczne i opłaty kredytowe za mieszkania, które wynajmujesz innym',
      not_allowed: 'Spłata kapitału kredytu',
    },
    gb_eis: {
      title: 'Akcje EIS',
      allowed: 'Nowe akcje z certyfikatem EIS3',
      not_allowed: 'Akcje własnego pracodawcy',
    },
    gb_seis: {
      title: 'Akcje SEIS',
      allowed: 'Nowe akcje z certyfikatem SEIS3',
      not_allowed: 'Akcje odkupione od innej osoby',
    },
    gb_vct: {
      title: 'Akcje VCT',
      allowed: 'Nowe akcje Venture Capital Trust',
      not_allowed: 'Akcje odkupione od innej osoby',
    },
    gb_gift_aid: {
      title: 'Darowizny Gift Aid',
      allowed: 'Darowizny z deklaracją Gift Aid',
      not_allowed: 'Bilety na wydarzenia, losy na loterię i towary',
    },
    gb_shares: {
      title: 'Akcje lub grunty na cele dobroczynne',
      allowed: 'Akcje giełdowe lub grunty w Wielkiej Brytanii przekazane organizacji charytatywnej',
      not_allowed: 'Darowizny na klub sportowy',
    },
    ie_dividends: {
      title: 'Dywidendy',
      allowed: 'Irlandzkie dywidendy przed potrąceniem 25%: te 25% liczy się jako zapłacone',
      not_allowed:
        'Dywidendy z zagranicy: to inne dochody\nOdsetki od depozytów i irlandzkie fundusze, opodatkowane osobno',
    },
    ie_personal: {
      title: 'Ulga osobista',
      allowed: 'Dla każdego, podwójna dla pary rozliczającej się wspólnie',
    },
    ie_work_credit: {
      title: 'Ulgi Employee i Earned Income',
      allowed: 'Każde z Was, które otrzymuje wynagrodzenie lub osiąga zysk',
    },
    ie_widowed: {
      title: 'Ulga dla wdów i wdowców',
      allowed: 'Wdowa lub wdowiec bez ulgi dla samotnego rodzica',
    },
    ie_single_parent: {
      title: 'Ulga dla samotnego rodzica',
      allowed: 'Dziecko mieszkające z Tobą oraz wyższy próg stawki podstawowej',
    },
    ie_home_carer: {
      title: 'Ulga dla opiekuna domowego',
      allowed: 'Małżonek sprawujący opiekę w domu, gdy ulga jest korzystniejsza niż wyższy próg',
    },
    ie_incapacitated: {
      title: 'Dziecko niesamodzielne',
      allowed: 'Każde dziecko trwale niezdolne do samodzielnego utrzymania się',
    },
    ie_relatives: {
      title: 'Krewni na utrzymaniu',
      allowed: 'Krewni z niskim dochodem, których utrzymujesz',
    },
    ie_age: {
      title: 'Ulga z tytułu wieku',
      allowed: 'Ty lub małżonek w wieku co najmniej 65 lat',
    },
    ie_blind: {
      title: 'Ulga dla osób niewidomych',
      allowed: 'Z zaświadczeniem od okulisty',
    },
    ie_landlord: {
      title: 'Rental Income Relief',
      allowed: 'Jedna piąta dochodu z najmu do wysokości limitu',
    },
    ie_health: {
      title: 'Wydatki na zdrowie',
      allowed:
        'Wizyty u lekarza rodzinnego i specjalisty, pobyt w szpitalu i leki na receptę\nKorony, leczenie kanałowe i aparaty ortodontyczne z Form Med 2',
      not_allowed:
        'Plomby, czyszczenie zębów, badanie wzroku i okulary\nKwoty zwrócone przez ubezpieczyciela',
    },
    ie_rent: {
      title: 'Czynsz',
      allowed: 'Twoje mieszkanie lub mieszkanie studiującego dziecka w czasie semestru',
      not_allowed: 'Kaucje i rachunki\nNajem w ramach HAP lub RAS albo od krewnego',
    },
    ie_tuition: {
      title: 'Opłaty za studia',
      allowed: 'Czesne i opłata studencka\nLiczy się tylko nadwyżka ponad ustaloną kwotę roczną',
      not_allowed:
        'Opłaty rejestracyjne i egzaminacyjne\nKoszty pokryte z dotacji lub przez pracodawcę',
    },
    ie_mortgage: {
      title: 'Odsetki od kredytu hipotecznego',
      allowed:
        'Wzrost odsetek zapłaconych za główne miejsce zamieszkania w stosunku do 2022 r.\nSaldo kredytu od 80 000 do 500 000 € na koniec 2022 r.',
      not_allowed: 'Nieruchomość na wynajem\nCałość odsetek, bo liczy się tylko wzrost',
    },
    ie_employer_insurance: {
      title: 'Ubezpieczenie zdrowotne z pracy',
      allowed: 'Składka opłacona przez pracodawcę za Ciebie i Twoją rodzinę',
      not_allowed: 'Polisa opłacana samodzielnie, bo jej cena już uwzględnia ulgę',
    },
    ie_pension: {
      title: 'Wpłaty emerytalne',
      allowed: 'Samodzielnie opłacone AVC, PRSA lub RAC',
      not_allowed:
        'Kwoty potrącone już z wynagrodzenia przed opodatkowaniem\nSkładki pracodawcy\nMy Future Fund',
    },
    ie_flat_rate: {
      title: 'Koszty ryczałtowe',
      allowed: 'Stała kwota z wykazu Revenue dla Twojego zawodu, np. pielęgniarki lub nauczyciela',
      not_allowed: 'Zawody spoza wykazu',
    },
    ie_remote: {
      title: 'Praca z domu',
      allowed: 'Prąd, ogrzewanie i internet szerokopasmowy za dni pracy z domu',
      not_allowed: 'Laptopy i meble\nDopłaty od pracodawcy',
    },
    ie_work_costs: {
      title: 'Inne wydatki związane z pracą',
      allowed: 'Ustawowa rejestracja, narzędzia i stroje służbowe wymagane w pracy',
      not_allowed: 'Dojazdy do pracy, kursy i składki związkowe',
    },
    ie_nursing_home: {
      title: 'Dom opieki',
      allowed: 'Opłaty za całodobową opiekę pielęgniarską',
      not_allowed: 'Część pokryta przez HSE w ramach Fair Deal',
    },
    ie_carer: {
      title: 'Zatrudnienie opiekuna',
      allowed: 'Osoba zatrudniona przez Ciebie do opieki nad niesamodzielnym krewnym',
      not_allowed: 'Pomoc domowa\nKoszty pokryte przez HSE',
    },
    ie_income_protection: {
      title: 'Ubezpieczenie od utraty dochodu',
      allowed: 'Zatwierdzone polisy zapewniające dochód w czasie choroby',
      not_allowed: 'Składki potrącone już z wynagrodzenia przed opodatkowaniem',
    },
    ie_maintenance: {
      title: 'Alimenty',
      allowed:
        'Płatności na rzecz byłego partnera na podstawie orzeczenia sądu lub formalnej umowy',
      not_allowed: 'Alimenty na dzieci\nDobrowolne wpłaty',
    },
    us_interest: {
      title: 'Odsetki i zwykłe dywidendy',
      allowed: 'Odsetki bankowe i dywidendy opodatkowane według Twojej zwykłej stawki',
      not_allowed: 'Odsetki od obligacji komunalnych',
    },
    us_dividends: {
      title: 'Dywidendy kwalif. i zyski długoterm.',
      allowed: 'Pole 1b formularza 1099-DIV\nZyski z aktywów posiadanych ponad rok',
      not_allowed: 'Zyski z aktywów posiadanych rok lub krócej',
    },
    us_standard: {
      title: 'Odliczenie standardowe',
      allowed:
        'Każdy, komu suma poszczególnych odliczeń nie daje wyższej kwoty\nWięcej od 65 lat lub dla osób niewidomych',
    },
    us_senior: {
      title: 'Odliczenie dla seniorów',
      allowed: 'Ty lub małżonek w wieku co najmniej 65 lat, mniej przy wyższych dochodach',
    },
    us_se_half: {
      title: 'Połowa podatku od samozatrudnienia',
      allowed: 'Każdy, kto płaci podatek od samozatrudnienia',
    },
    us_qbi: {
      title: 'Odliczenie od dochodu z firmy',
      allowed:
        'Jedna piąta dochodu z firmy\nMniej przy braku pracowników i dochodzie powyżej ok. 200 000 $ (400 000 $ dla pary), najmniej w branży prawnej, medycznej, doradczej lub finansowej',
    },
    us_children: {
      title: 'Child Tax Credit',
      allowed:
        'Dzieci poniżej 17 lat z numerem Social Security\nMniejsza kwota na inne osoby na utrzymaniu',
    },
    us_earned_income: {
      title: 'Earned Income Credit',
      allowed:
        'Niższe wynagrodzenia lub zyski, głównie u osób z dziećmi\nBez dzieci w wieku 25-64 lat\nZwrot nawet wtedy, gdy nie masz podatku do zapłaty',
    },
    us_charity: {
      title: 'Darowizny',
      allowed:
        'Darowizny na organizację charytatywną kartą, czekiem lub z wynagrodzenia\nNiektóre liczą się też przy odliczeniu standardowym',
      not_allowed: 'Darowizny dla osób prywatnych lub na kampanie polityczne\nLosy na loterię',
    },
    us_goods: {
      title: 'Darowizny rzeczowe',
      allowed:
        'Odzież, meble i inne rzeczy przekazane organizacji charytatywnej według ich obecnej wartości\nAkcje posiadane dłużej niż rok, do 30% Twojego dochodu',
      not_allowed: 'Twój czas\nRzeczy w złym stanie',
    },
    us_mortgage: {
      title: 'Odsetki od kredytu hipotecznego',
      allowed: 'Odsetki od kredytu do 750 000 $ na zakup, budowę lub ulepszenie własnego domu',
      not_allowed: 'Spłata kapitału kredytu\nPożyczki pod zastaw domu wykorzystane na inny cel',
    },
    us_salt: {
      title: 'Podatki stanowe i lokalne',
      allowed: 'Stanowy podatek dochodowy lub od sprzedaży oraz podatek od nieruchomości',
      not_allowed: 'Podatki federalne i od wynagrodzeń\nOpłaty za usługi',
    },
    us_medical: {
      title: 'Wydatki na leczenie',
      allowed:
        'Samodzielnie opłacone wizyty lekarskie i stomatologiczne, leki na receptę i składki',
      not_allowed: 'Chirurgia estetyczna\nSkładki potrącone z wynagrodzenia przed opodatkowaniem',
    },
    us_ira: {
      title: 'Traditional IRA',
      allowed: 'Wpłaty za dany rok do terminu złożenia zeznania',
      not_allowed: 'Wpłaty na Roth IRA i 401(k)',
    },
    us_student_loan: {
      title: 'Odsetki od kredytu studenckiego',
      allowed: 'Odsetki z formularza 1098-E',
      not_allowed: 'Spłata kapitału kredytu\nPożyczki od rodziny',
    },
    us_hsa: {
      title: 'Konto oszczędnościowe na zdrowie',
      allowed: 'Twoje samodzielne wpłaty',
      not_allowed: 'Wpłaty pracodawcy lub z listy płac\nMiesiące objęte Medicare',
    },
    us_educator: {
      title: 'Wydatki nauczycieli',
      allowed: 'Materiały do zajęć dla nauczycieli i ich asystentów od przedszkola do klasy 12',
      not_allowed: 'Edukacja domowa',
    },
    us_se_health: {
      title: 'Polisa zdrowotna samozatrudnionych',
      allowed: 'Składki za Ciebie i Twoją rodzinę',
      not_allowed: 'Miesiące, w których można było przystąpić do planu w pracy',
    },
    us_se_pension: {
      title: 'SEP IRA',
      allowed: 'Twoje wpłaty na SEP IRA w ramach działalności',
      not_allowed: 'Plan Roth\nWpłaty za pracowników: to koszt firmy',
    },
    us_solo_401k: {
      title: 'Solo 401(k)',
      allowed:
        'Twoje wpłaty jako właściciela i jako pracownika, jeśli oprócz małżonka nikogo nie zatrudniasz',
      not_allowed: 'Plan Roth\nCzęść rocznego limitu wykorzystana w planie 401(k) u pracodawcy',
    },
    us_overtime: {
      title: 'Nadgodziny',
      allowed: 'Dodatek 50% za pracę płatną według stawki 150%, z pola 12 formularza W-2',
      not_allowed: 'Wynagrodzenie za święta\nNadgodziny przysługujące wyłącznie na podstawie umowy',
    },
    us_tips: {
      title: 'Napiwki',
      allowed: 'Napiwki gotówką i kartą w zawodach z listy IRS',
      not_allowed:
        'Automatycznie doliczane opłaty za obsługę\nNapiwki ponad zysk z Twojej własnej firmy',
    },
    us_car_loan: {
      title: 'Odsetki od kredytu samochodowego',
      allowed: 'Nowe auto zmontowane w USA na własny użytek, na kredyt zaciągnięty od 2025 r.',
      not_allowed: 'Auta używane i w leasingu',
    },
    us_child_care: {
      title: 'Opieka nad dziećmi i podopiecznymi',
      allowed: 'Opieka dzienna, niania lub półkolonie umożliwiające Ci pracę',
      not_allowed: 'Obozy z noclegiem i czesne\nKoszty pokryte z FSA na opiekę',
    },
    us_college: {
      title: 'Pierwsze cztery lata studiów',
      allowed:
        'Czesne, opłaty i podręczniki dla osoby studiującej co najmniej w połowie pełnego wymiaru',
      not_allowed:
        'Zakwaterowanie, wyżywienie i transport\nWypłata ponad Twój podatek, dla większości studentów poniżej 24 lat',
    },
    us_learning: {
      title: 'Inne formy nauki',
      allowed:
        'Czesne za kolejne lata studiów, studia magisterskie lub doktoranckie albo kurs zawodowy',
      not_allowed: 'Student, na którego odliczasz już ulgę za studia',
    },
    us_saver: {
      title: 'Ulga dla oszczędzających',
      allowed: 'Wpłaty na IRA lub 401(k) przy niższych dochodach',
      not_allowed: 'Studenci studiów stacjonarnych i osoby na utrzymaniu',
    },
    au_standard: {
      title: 'Odliczenie standardowe',
      allowed: 'Dla każdego z wynagrodzeniem, po pomniejszeniu o odliczane koszty pracy',
    },
    au_low_income: {
      title: 'Ulga dla osób o niskich dochodach',
      allowed: 'Niższe dochody, ulgę oblicza ATO',
    },
    au_worker: {
      title: 'Ulga dla pracujących Australijczyków',
      allowed: 'Każdy, kto płaci podatek od wynagrodzenia lub działalności',
    },
    au_senior: {
      title: 'Ulga dla seniorów i emerytów',
      allowed: 'Wiek uprawniający do Age Pension i niższy dochód',
    },
    au_small_business: {
      title: 'Ulga dla małych firm',
      allowed: 'Część podatku od dochodu z firmy',
    },
    au_zone: {
      title: 'Ulga strefowa',
      allowed:
        'Stałe miejsce zamieszkania w strefie oddalonej od dużych ośrodków\nATO zwiększa ulgę za osoby na utrzymaniu',
    },
    au_home: {
      title: 'Praca z domu',
      allowed:
        'Stawka godzinowa ATO obejmuje prąd, internet, telefon i materiały biurowe\nEwidencja godzin i po jednym rachunku za każdy rodzaj wydatku',
      not_allowed: 'Czynsz i odsetki hipoteczne\nPonowne odliczenie telefonu lub internetu',
    },
    au_car: {
      title: 'Samochód do pracy',
      allowed:
        'Dojazdy do klientów lub między miejscami pracy, do 5 000 km na samochód\nWięcej z ewidencją przebiegu, według rzeczywistych kosztów auta',
      not_allowed: 'Dojazdy z domu do pracy\nSamochód udostępniony przez pracodawcę',
    },
    au_travel: {
      title: 'Podróże służbowe',
      allowed:
        'Loty, taksówki i opłaty drogowe w celach służbowych\nHotel i posiłki w podróży z noclegiem',
      not_allowed: 'Dojazdy do pracy\nWydatki zwrócone przez pracodawcę',
    },
    au_clothing: {
      title: 'Odzież robocza i pranie',
      allowed: 'Strój służbowy z logo, obuwie i odzież ochronna\nPranie tej odzieży',
      not_allowed: 'Garnitury i zwykłe czarne spodnie',
    },
    au_study: {
      title: 'Kursy związane z pracą',
      allowed: 'Opłaty za kursy i podręczniki związane z obecną pracą',
      not_allowed: 'Kwoty HECS-HELP i spłata kredytów\nNauka nowego zawodu',
    },
    au_tools: {
      title: 'Narzędzia, telefon i inne koszty',
      allowed:
        'Narzędzia i sprzęt w części wykorzystywanej do pracy\nDroższe rzeczy odliczane częściowo co roku',
      not_allowed: 'Wydatki pokryte przez pracodawcę\nOpieka nad dziećmi i grzywny',
    },
    au_union: {
      title: 'Składki związkowe i zawodowe',
      allowed:
        'Składki na związki zawodowe i organizacje zawodowe\nPrzysługują dodatkowo obok odliczenia standardowego',
      not_allowed: 'Składki na kluby towarzyskie',
    },
    au_tax_agent: {
      title: 'Doradca podatkowy',
      allowed: 'Wynagrodzenie zarejestrowanego doradcy\nProgram do rozliczania podatków',
      not_allowed: 'Kary i odsetki naliczone przez ATO',
    },
    au_super: {
      title: 'Własne wpłaty na super',
      allowed:
        'Wpłaty z Twojego konta bankowego na własny fundusz\nFundusz potwierdził przyjęcie zawiadomienia o zamiarze odliczenia\nPowyżej 250 000 $ dochodu i super łącznie dodatkowe 15% jest naliczane osobno',
      not_allowed:
        'Salary sacrifice i część pracodawcy\nOd 67 lat, chyba że przepracowano 40 godzin w ciągu 30 dni. Od 75 lat bez wyjątków',
    },
    au_income_protection: {
      title: 'Ubezpieczenie od utraty dochodu',
      allowed: 'Polisa zastępująca wynagrodzenie, gdy nie możesz pracować',
      not_allowed: 'Ubezpieczenie na życie lub na wypadek ciężkiej choroby\nSkładki w ramach super',
    },
    au_investment_costs: {
      title: 'Koszty inwestycji',
      allowed: 'Odsetki od kredytu na zakup akcji\nOpłaty za prowadzenie rachunku',
      not_allowed: 'Opłata za pierwszy plan inwestycyjny',
    },
    au_donations: {
      title: 'Darowizny',
      allowed: 'Organizacje charytatywne ze statusem DGR\nDarowizny za pośrednictwem pracodawcy',
      not_allowed: 'Losy na loterię i zbiórki społecznościowe\nDarowizny dla rodziny',
    },
    au_political: {
      title: 'Darowizny na cele polityczne',
      allowed:
        'Darowizny i składki członkowskie na rzecz zarejestrowanych partii, do 1 500 $\nDarowizny na rzecz niezależnych kandydatów, do 1 500 $',
      not_allowed: 'Darowizny od firmy',
    },
    au_spouse_super: {
      title: 'Super dla małżonka',
      allowed: 'Twoje wpłaty z dochodu po opodatkowaniu na fundusz małżonka',
      not_allowed: 'Podział już wpłaconych składek',
    },
    au_benefits: {
      title: 'Świadczenia państwowe',
      allowed: 'JobSeeker, Youth Allowance lub Austudy, wykazane też w innych dochodach',
      not_allowed: 'Age Pension i świadczenia rodzinne',
    },
    au_private_health: {
      title: 'Prywatne ubezpieczenie zdrowotne',
      allowed:
        'Składki za leczenie szpitalne lub usługi dodatkowe opłacone bez pomniejszenia o ulgę',
      not_allowed:
        'Składki obniżone już przez ubezpieczyciela\nDopłata Lifetime loading i rachunki za leczenie',
    },
    au_franking: {
      title: 'Franking credits',
      allowed: 'Kwoty do odliczenia z zestawień dywidend, wykazane też w innych dochodach',
      not_allowed:
        'Akcje posiadane krócej niż 45 dni, gdy Twoje franking credits sięgają 5 000 $ rocznie',
    },
    ca_basic: {
      title: 'Podstawowa kwota osobista',
      allowed: 'Dla każdego, mniej przy wysokich dochodach',
    },
    ca_employment: {
      title: 'Canada employment amount',
      allowed: 'Każda osoba zatrudniona',
    },
    ca_contributions: {
      title: 'CPP i EI',
      allowed: 'Podstawowa część Twoich składek z formularza T4',
    },
    ca_cpp: {
      title: 'Dodatkowa składka CPP',
      allowed: 'Dodatkowa część Twoich składek CPP',
    },
    ca_spouse: {
      title: 'Kwota na małżonka',
      allowed: 'Partner z niskim dochodem lub bez dochodu',
    },
    ca_eligible: {
      title: 'Uprawniona osoba na utrzymaniu',
      allowed: 'Jedno dziecko mieszkające z Tobą, jeśli nie masz partnera',
    },
    ca_age: {
      title: 'Kwota z tytułu wieku',
      allowed: 'Od 65 lat, maleje wraz ze wzrostem dochodu',
    },
    ca_pension: {
      title: 'Kwota z tytułu emerytury',
      allowed: 'Prywatna emerytura lub wypłaty z RRIF',
    },
    ca_disability: {
      title: 'Kwota z tytułu niepełnosprawności',
      allowed: 'Każdy z zatwierdzonym T2201 oraz część przekazana przez dziecko',
    },
    ca_manitoba: {
      title: 'Świadczenie rodzinne Manitoby',
      allowed: 'Ty, partner i Twoje dzieci, mniej przy rosnących dochodach',
    },
    ca_saskatchewan: {
      title: 'Ulgi rodzinne w Saskatchewan',
      allowed: 'Każde dziecko poniżej 18 lat\nTy od 65 lat',
    },
    ca_home_buyers: {
      title: 'Ulga na zakup mieszkania',
      allowed:
        'Twoje pierwsze mieszkanie, w roku zakupu\nJedna kwota na mieszkanie, wspólna dla wszystkich kupujących',
    },
    ca_workers_benefit: {
      title: 'Świadczenie dla pracujących',
      allowed:
        'Niższe wynagrodzenie lub zyski, od 19 lat\nWypłata nawet wtedy, gdy nie masz podatku do zapłaty',
    },
    ca_rrsp: {
      title: 'RRSP',
      allowed:
        'Własny RRSP lub RRSP dla małżonka\nLiczą się też wpłaty w pierwszych 60 dniach następnego roku',
      not_allowed: 'Wpłaty na TFSA\nSpłaty w ramach Home Buyers’ Plan',
    },
    ca_fhsa: {
      title: 'Konto na pierwsze mieszkanie',
      allowed: 'Wpłaty na własne FHSA do 31 grudnia',
      not_allowed: 'Środki przeniesione z RRSP',
    },
    ca_child_care: {
      title: 'Opieka nad dziećmi',
      allowed:
        'Opieka dzienna, niania lub półkolonie umożliwiające Ci pracę\nOdlicza partner z niższymi zarobkami',
      not_allowed:
        'Czesne i zajęcia sportowe\nKrewny poniżej 18 lat jako opiekun\nOpieka nad 17-latkiem',
    },
    ca_union: {
      title: 'Składki związkowe i zawodowe',
      allowed: 'Roczne składki z pola 44 formularza T4 lub z pokwitowania',
      not_allowed: 'Wpisowe i licencje',
    },
    ca_home_office: {
      title: 'Praca z domu',
      allowed:
        'Część czynszu, prądu, ogrzewania i internetu przypadająca na pracę\nFormularz T2200 podpisany przez pracodawcę',
      not_allowed: 'Odsetki hipoteczne\nMeble',
    },
    ca_moving: {
      title: 'Przeprowadzka za pracą',
      allowed:
        'Nowe mieszkanie co najmniej 40 km bliżej nowej pracy lub miejsca studiów stacjonarnych',
      not_allowed: 'Wydatki zwrócone przez pracodawcę',
    },
    ca_investment_costs: {
      title: 'Koszty inwestycji',
      allowed:
        'Odsetki od pieniędzy pożyczonych w celu uzyskania dochodu\nOpłaty za rachunki, z których dochód podlega opodatkowaniu',
      not_allowed:
        'Opłaty za RRSP, FHSA lub TFSA\nProwizje od transakcji\nPożyczka na coś, co może przynieść tylko zyski kapitałowe',
    },
    ca_medical: {
      title: 'Wydatki na leczenie',
      allowed:
        'Dentysta, leki na receptę, okulary i składki na prywatne ubezpieczenie zdrowotne\nDowolne 12 miesięcy kończące się w danym roku',
      not_allowed: 'Siłownia i witaminy\nKwoty zwrócone w ramach ubezpieczenia',
    },
    ca_training: {
      title: 'Canada training credit',
      allowed:
        'Połowa opłat za kursy do limitu z notice of assessment\nWpisz te opłaty także w pozycji Czesne',
      not_allowed: 'Osoby poniżej 26 lub powyżej 65 lat',
    },
    ca_tuition: {
      title: 'Czesne',
      allowed: 'Opłaty z formularza T2202 lub zaświadczenia z zagranicy',
      not_allowed: 'Książki i zakwaterowanie\nKoszty pokryte przez pracodawcę',
    },
    ca_student_loan: {
      title: 'Odsetki od kredytu studenckiego',
      allowed: 'Odsetki od państwowego kredytu studenckiego',
      not_allowed: 'Kredyty bankowe i linie kredytowe\nSpłata kapitału kredytu',
    },
    ca_accessibility: {
      title: 'Dostosowanie mieszkania',
      allowed: 'Podjazdy, uchwyty i prysznice bezprogowe',
      not_allowed: 'Naprawy i sprzęt AGD\nWydatki odliczane też jako koszty leczenia',
    },
    ca_dividends: {
      title: 'Ulga na dywidendy',
      allowed:
        'Ulga federalna z formularza T5 (pola 12 i 26)\nProwincja też daje własną ulgę, nie jest tu liczona',
      not_allowed: 'Dywidendy zagraniczne',
    },
    ca_educator: {
      title: 'Materiały szkolne',
      allowed:
        'Materiały, które nauczyciel lub wychowawca przedszkolny kupił sam\nKomputer lub drukarka, których szkoła nie zapewniła',
      not_allowed: 'Meble\nCo szkoła zwróciła',
    },
    ca_support_worker: {
      title: 'Ulga dla opiekunów osobistych',
      allowed: 'Wynagrodzenie, które pracodawca potwierdził jako pracę opiekuna osobistego',
      not_allowed: 'Wynagrodzenie za inne prace',
    },
    ca_donations: {
      title: 'Darowizny',
      allowed: 'Zarejestrowane organizacje charytatywne, z oficjalnym pokwitowaniem',
      not_allowed: 'Prezenty dla osób prywatnych\nLosy loteryjne',
    },
    ca_political: {
      title: 'Darowizny polityczne',
      allowed: 'Partie i kandydaci federalni, z oficjalnym pokwitowaniem',
      not_allowed: 'Partie prowincjonalne, które mają własną ulgę',
    },
    de_work_lump: {
      title: 'Ryczałt pracowniczy',
      allowed: 'Każdy, kto zarabia, minus koszty pracy, które odliczasz',
    },
    de_special_lump: {
      title: 'Ryczałt na wydatki specjalne',
      allowed: 'Każdy, kto nie ma darowizn, opieki nad dziećmi ani podobnych kosztów',
    },
    de_single_parent: {
      title: 'Ulga dla samotnego rodzica',
      allowed: 'Brak innej dorosłej osoby w domu\nWięcej na każde kolejne dziecko',
    },
    de_disability: {
      title: 'Ryczałt z tytułu niepełnosprawności',
      allowed: 'Według stopnia z decyzji, zamiast rzeczywistych kosztów opieki',
    },
    de_carer: {
      title: 'Ryczałt dla opiekuna',
      allowed: 'Nieodpłatna opieka w domu, według stopnia opieki',
    },
    de_students: {
      title: 'Dzieci w trakcie kształcenia',
      allowed: 'Pełnoletnie dziecko w trakcie kształcenia, mieszkające poza domem',
    },
    de_children: {
      title: 'Odliczenia na dzieci',
      allowed:
        'Uwzględniane, gdy dają większą korzyść niż zasiłek na dziecko, który wtedy jest zaliczany',
    },
    de_commute: {
      title: 'Dojazd do pracy',
      allowed:
        'W jedną stronę do pracy, za każdy pełny kilometr i dzień w biurze\nWłasnym samochodem bez limitu; pociągiem, autobusem lub rowerem do 4 500 €, albo bilety, jeśli kosztowały więcej',
      not_allowed: 'Droga powrotna\nDni w domu',
    },
    de_home_office: {
      title: 'Praca z domu',
      allowed: 'Dni pracy głównie w domu, według listy',
      not_allowed: 'Dni z obecnością także w biurze, chyba że nie masz tam biurka',
    },
    de_work_costs: {
      title: 'Sprzęt do pracy i kursy',
      allowed: 'Laptop, kursy, aplikacje o pracę i podróże służbowe',
      not_allowed: 'Ubrania na co dzień\nCo zwrócił pracodawca',
    },
    de_second_home: {
      title: 'Drugie mieszkanie do pracy',
      allowed: 'Czynsz i opłaty, do 1 000 € miesięcznie\nJeden powrót do domu w tygodniu',
      not_allowed: 'Główne mieszkanie u rodziców, gdy nie dzielisz kosztów',
    },
    de_union: {
      title: 'Składki związkowe',
      allowed: 'Składki do związku zawodowego, ponad ryczałt',
      not_allowed: 'Stowarzyszenia zawodowe: to koszty pracy',
    },
    de_pension: {
      title: 'Składki na państwową emeryturę',
      allowed: 'Twoja część, wiersz 23 zaświadczenia',
      not_allowed: 'Część pracodawcy',
    },
    de_basisrente: {
      title: 'Basisrente (Rürup)',
      allowed: 'Twoje wpłaty na certyfikowaną emeryturę podstawową',
      not_allowed: 'Zwykłe prywatne plany emerytalne',
    },
    de_health: {
      title: 'Ubezpieczenie zdrowotne',
      allowed:
        'Ubezpieczenie ustawowe, wiersz 25\nPodstawowe ubezpieczenie prywatne, minus część pracodawcy',
      not_allowed: 'Dodatki, np. pokój jednoosobowy',
    },
    de_care: {
      title: 'Ubezpieczenie pielęgnacyjne',
      allowed: 'Twoja część, wiersz 26 zaświadczenia',
      not_allowed: 'Część pracodawcy',
    },
    de_insurance: {
      title: 'Inne ubezpieczenia',
      allowed:
        'Ubezpieczenie od bezrobocia (wiersz 27)\nOC, od wypadków, na wypadek niezdolności do pracy i na życie terminowe',
      not_allowed: 'Ubezpieczenie mienia domowego, ochrony prawnej i autocasco',
    },
    de_church_tax: {
      title: 'Zapłacony podatek kościelny',
      allowed: 'Zapłacone w roku, minus zwroty',
      not_allowed: 'Podatek kościelny od inwestycji opodatkowanych stawką ryczałtową',
    },
    de_childcare: {
      title: 'Opieka nad dziećmi',
      allowed: 'Żłobek, niania lub świetlica, płatne przelewem',
      not_allowed: 'Posiłki, lekcje i sport\nGotówka',
    },
    de_school: {
      title: 'Czesne w szkole',
      allowed: 'Uznana szkoła prywatna w UE lub EOG',
      not_allowed: 'Internat i posiłki\nUczelnie',
    },
    de_first_training: {
      title: 'Pierwsze studia lub nauka zawodu',
      allowed: 'Opłaty, materiały i dojazdy związane z pierwszym kształceniem',
      not_allowed: 'Późniejsze kształcenie: to koszt pracy',
    },
    de_medical: {
      title: 'Koszty leczenia',
      allowed:
        'Dentysta, leki na receptę, okulary i dom opieki\nRyczałt 900 € na podróże przy stopniu 80 lub 70 ze znakiem G; 4 500 € przy aG, H, Bl lub TBl',
      not_allowed: 'Co pokryło ubezpieczenie\nŻywność dietetyczna i koszty rozwodu',
    },
    de_support: {
      title: 'Wsparcie krewnych',
      allowed: 'Przelewy dla rodziców lub dorosłego dziecka w potrzebie',
      not_allowed:
        'Dziecko, na które dostajesz zasiłek\nCzęść własnego dochodu krewnego powyżej 624 €',
    },
    de_household: {
      title: 'Pomoc w domu',
      allowed: 'Sprzątaczka, ogrodnik lub opiekun, płatne przelewem',
      not_allowed: 'Materiały\nGotówka\nPomocy domowej na minijob, powyżej 2 550 € rocznie',
    },
    de_craftsmen: {
      title: 'Rzemieślnicy',
      allowed: 'Robocizna i dojazd przy pracach w domu',
      not_allowed: 'Materiały i budowa nowego domu\nPrace z dotacją publiczną',
    },
    de_energy: {
      title: 'Remont energetyczny',
      allowed:
        'Pełny koszt ocieplenia, okien lub ogrzewania: wpisz go ponownie w każdym z trzech lat, w trzecim sześć siódmych jego kwoty, najwyżej 171 428 €\nTwój własny dom, starszy niż 10 lat',
      not_allowed: 'Dom, który wynajmujesz\nPrace z dotacją publiczną',
    },
    de_energy_2027: {
      title: 'Remont energetyczny',
      allowed:
        'Pełny koszt ocieplenia, okien lub ogrzewania: wpisz go ponownie w każdym z trzech lat\nTwój własny dom, starszy niż 10 lat',
      not_allowed: 'Dom, który wynajmujesz\nPrace z dotacją publiczną',
    },
    de_donations: {
      title: 'Darowizny',
      allowed: 'Organizacje charytatywne, kościoły i fundacje',
      not_allowed: 'Składki w klubie sportowym\nLosy loteryjne',
    },
    de_party: {
      title: 'Darowizny na partie',
      allowed: 'Darowizny i składki na partię polityczną',
      not_allowed: 'Partie wykluczone z finansowania z budżetu państwa',
    },
    fr_ten: {
      title: 'Dziesięć procent na koszty pracy',
      allowed: 'Każdy, kto zarabia, każdy osobno',
    },
    fr_pension_ten: {
      title: 'Dziesięć procent od emerytur',
      allowed: 'Otrzymane emerytury i alimenty',
    },
    fr_elder: {
      title: 'Ponad 65 lat lub niepełnosprawność',
      allowed: 'Każde z Was, przy skromnym dochodzie',
    },
    fr_family: {
      title: 'Iloraz rodzinny',
      allowed:
        'Pół udziału na każde z dwojga pierwszych dzieci, potem cały\nWięcej przy niepełnosprawności lub samotnym wychowywaniu dzieci',
    },
    fr_rebate: {
      title: 'Ulga przy niskim podatku',
      allowed: 'Każdy, kto ma niski podatek (décote)',
    },
    fr_real_costs: {
      title: 'Rzeczywiste koszty pracy',
      allowed: 'Dojazd, według oficjalnej skali\nPosiłki poza domem, ubrania robocze i kursy',
      not_allowed: 'Ponad 40 km w jedną stronę bez uzasadnienia\nCo zwrócił pracodawca',
    },
    fr_home_help: {
      title: 'Pomoc w domu',
      allowed: 'Sprzątanie, korepetycje lub opieka nad dziećmi w Twoim domu',
      not_allowed:
        'Gotówka\nUlga już odjęta od rachunku\nPonad 5 000 € za ogrodnictwo, 3 000 € za pomoc informatyczną lub 500 € za drobne naprawy',
    },
    fr_childcare: {
      title: 'Opieka nad dziećmi poza domem',
      allowed: 'Żłobek, zarejestrowana niania lub świetlica',
      not_allowed: 'Posiłki\nDzieci, które 1 stycznia miały 6 lat lub więcej',
    },
    fr_plan: {
      title: 'Plan emerytalny (PER)',
      allowed: 'Twoje dobrowolne wpłaty',
      not_allowed: 'Wpłaty od 70. roku życia\nWpłaty, których świadomie nie odliczasz',
    },
    fr_maintenance: {
      title: 'Alimenty',
      allowed:
        'Dziecko mieszkające z drugim rodzicem\nRodzic w potrzebie lub były małżonek na mocy wyroku',
      not_allowed: 'Opieka naprzemienna\nKoszty odwiedzin',
    },
    fr_adult_child: {
      title: 'Wsparcie dorosłych dzieci',
      allowed: 'Czynsz, jedzenie i przelewy dla dziecka w potrzebie',
      not_allowed: 'Dziecko wykazane w Twoim zeznaniu',
    },
    fr_union: {
      title: 'Składki związkowe',
      allowed: 'Związki pracowników i emerytów, do 1% własnego wynagrodzenia lub emerytury członka',
      not_allowed: 'Składki, które już liczysz w rzeczywistych kosztach pracy',
    },
    fr_sme: {
      title: 'Udziały w małych firmach',
      allowed: 'Nowe udziały spółki niegiełdowej, objęte za wkład pieniężny',
      not_allowed: 'Akcje giełdowe\nUdziały sprzedane ponownie w ciągu pięciu lat',
    },
    fr_gifts_aid: {
      title: 'Darowizny na pomoc potrzebującym',
      allowed:
        'Bezpłatne posiłki, opieka lub zakwaterowanie dla osób w potrzebie\nPomoc dla ofiar przemocy domowej',
      not_allowed: 'Darowizny, za które coś dostajesz',
    },
    fr_gifts: {
      title: 'Inne darowizny',
      allowed: 'Badania naukowe, sztuka, sport, religia i inne organizacje charytatywne',
      not_allowed: 'Zakupy i losy loteryjne',
    },
    fr_party: {
      title: 'Partie polityczne',
      allowed: 'Składki członkowskie i darowizny kartą lub przelewem',
      not_allowed: 'Gotówka',
    },
    fr_care_home: {
      title: 'Dom opieki',
      allowed: 'Koszty zakwaterowania i opieki osoby wykazanej w zeznaniu',
      not_allowed: 'Opieka medyczna\nRachunek rodzica: to alimenty',
    },
    nl_general: {
      title: 'Ogólna ulga podatkowa',
      allowed: 'Każdy, im wyższy dochód, tym mniej',
    },
    nl_labour: {
      title: 'Ulga podatkowa z pracy',
      allowed: 'Każdy, kto ma wynagrodzenie lub zysk',
    },
    nl_parent: {
      title: 'Ulga dla pracujących rodziców',
      allowed: 'Dziecko poniżej 12 lat w domu\nTylko partner, który zarabia mniej',
    },
    nl_elderly: {
      title: 'Ulga dla seniorów',
      allowed: 'Wiek emerytalny, mniej przy wyższych dochodach',
    },
    nl_elderly_single: {
      title: 'Ulga dla samotnych seniorów',
      allowed: 'Każdy z emeryturą państwową dla osoby samotnej',
    },
    nl_self_employed: {
      title: 'Odliczenie dla samozatrudnionych',
      allowed: '1 225 godzin lub więcej w firmie\nWięcej dla początkujących',
    },
    nl_small_business: {
      title: 'Zwolnienie dla małych firm',
      allowed: 'Część każdego zysku firmy',
    },
    nl_mortgage: {
      title: 'Odsetki od kredytu hipotecznego',
      allowed:
        'Odsetki od kredytu na mieszkanie, w którym mieszkasz, przez najwyżej 30 lat\nKredyty od 2013 r. tylko jeśli spłacasz je co miesiąc\nNotariusz, wycena i doradztwo przy kredycie',
      not_allowed: 'Spłaty samego kredytu\nRachunki pośrednika i remontu',
    },
    nl_commute: {
      title: 'Transport publiczny do pracy',
      allowed:
        'Kwota z tabeli podróży dla Twojego dystansu i dni, minus to, co zapłacił pracodawca',
      not_allowed: 'Samochód lub rower\nMniej niż 10 km w jedną stronę',
    },
    nl_annuity: {
      title: 'Prywatna emerytura (lijfrente)',
      allowed: 'Wpłaty na rachunek lub polisę rentową, w granicach Twojego limitu',
      not_allowed: 'Składki emerytalne przez pracodawcę\nZwykłe oszczędności',
    },
    nl_disability: {
      title: 'Ubezpieczenie od niezdolności do pracy',
      allowed: 'Prywatna ochrona, która wypłaca regularny dochód',
      not_allowed: 'Ochrona wypłacająca jedną kwotę\nSkładki opłacane przez pracodawcę',
    },
    nl_medical: {
      title: 'Lekarze i dentyści',
      allowed: 'Leczenie, którego nie pokrywa ubezpieczenie zdrowotne',
      not_allowed:
        'Składki ubezpieczenia zdrowotnego i udział własny (eigen risico)\nCo mogło zostać zwrócone',
    },
    nl_medicine: {
      title: 'Leki, pomoce i dojazdy',
      allowed:
        'Leki na receptę, aparaty słuchowe i dojazdy do lekarza\nStała kwota na dietę przepisaną przez lekarza\nPomoc domowa z powodu choroby, z fakturą; przy dochodzie powyżej ok. 40 000 € tylko nadwyżka ponad 1-3% tego dochodu',
      not_allowed: 'Okulary, wózki inwalidzkie i skutery\nSkładki ubezpieczenia zdrowotnego',
    },
    nl_gifts: {
      title: 'Jednorazowe darowizny',
      allowed:
        'Przelewy na organizację ze statusem ANBI\nDarowizna na kulturalne ANBI liczy się 1,25 raza: wpisz ją w tej wysokości, najwyżej 1 250 € więcej',
      not_allowed: 'Gotówka i losy loteryjne',
    },
    nl_gifts_periodic: {
      title: 'Darowizny na podstawie umowy',
      allowed:
        'Ta sama kwota co roku przez co najmniej pięć lat, na podstawie pisemnej umowy z organizacją ANBI lub klubem z co najmniej 25 członkami',
      not_allowed: 'Darowizny sprzed podpisania umowy',
    },
    nl_alimony: {
      title: 'Alimenty dla partnera',
      allowed: 'Płatności na rzecz byłego małżonka',
      not_allowed: 'Alimenty na dzieci\nKoszty adwokata',
    },
    nl_weekend_care: {
      title: 'Niepełnosprawny krewny w domu',
      allowed:
        'Dni, w których dziecko, brat, siostra lub osoba pod Twoją opieką prawną, w wieku co najmniej 21 lat, przyjeżdża do domu z placówki\nPrzywożenie i odwożenie samochodem, 0,25 € za km',
      not_allowed: 'Koszty, które zostały zwrócone',
    },
    es_savings: {
      title: 'Odsetki, dywidendy i zyski',
      allowed: 'Opodatkowane według odrębnej skali',
      not_allowed: 'Straty, których nie rozliczono',
    },
    es_flat_costs: {
      title: 'Ryczałtowe koszty pracy',
      allowed: 'Każdy, kto zarabia\nWięcej przy niepełnosprawności',
    },
    es_work_cut: {
      title: 'Obniżka przy niższych zarobkach',
      allowed: 'Niższe wynagrodzenie, bez dużych innych dochodów',
    },
    es_joint: {
      title: 'Wspólne zeznanie',
      allowed: 'Para lub samotny rodzic z dziećmi',
    },
    es_minimum: {
      title: 'Minimum osobiste i rodzinne',
      allowed: 'Ty, Twoje dzieci i rodzice w domu\nWięcej od 65 lat lub przy niepełnosprawności',
    },
    es_low_wage: {
      title: 'Ulga dla nisko zarabiających',
      allowed: 'Wynagrodzenie w okolicach płacy minimalnej',
    },
    es_maternity: {
      title: 'Ulga macierzyńska',
      allowed:
        'Każde dziecko poniżej 3 lat\nWypłacana nawet wtedy, gdy nie masz podatku do zapłaty',
    },
    es_large_family: {
      title: 'Ulga dla dużej rodziny',
      allowed:
        'Rodziny z oficjalnym tytułem, gdy pracujesz lub pobierasz zasiłek\nPo połowie, gdy odliczają oboje rodzice\nWypłacana nawet wtedy, gdy nie masz podatku do zapłaty',
    },
    es_social: {
      title: 'Ubezpieczenia społeczne',
      allowed: 'Twoje składki, według zaświadczenia',
      not_allowed: 'Składki pracodawcy',
    },
    es_union: {
      title: 'Składki związkowe',
      allowed: 'Członkostwo w związku zawodowym',
      not_allowed: 'Składki na partię polityczną',
    },
    es_college: {
      title: 'Składki do samorządu zawodowego',
      allowed: 'Opłaty, które musisz wnosić z racji zawodu',
      not_allowed: 'Dobrowolne stowarzyszenia i kursy',
    },
    es_legal: {
      title: 'Koszty prawne wobec pracodawcy',
      allowed: 'Adwokat w sprawie zwolnienia lub roszczenia o wynagrodzenie',
      not_allowed: 'Rozwód i inne sprawy prywatne',
    },
    es_pension: {
      title: 'Plan emerytalny',
      allowed: 'Twoje wpłaty na plan emerytalny lub PPA',
      not_allowed: 'Zwykłe ubezpieczenie na życie lub oszczędnościowe',
    },
    es_company_plan: {
      title: 'Pracowniczy plan emerytalny',
      allowed:
        'Twój wkład do planu zakładowego oraz wkład pracodawcy, jeśli jest wliczony do Twojego wynagrodzenia',
      not_allowed: 'Więcej niż wkład',
    },
    es_maintenance: {
      title: 'Alimenty dla byłego małżonka',
      allowed: 'Kwoty ustalone przez sąd',
      not_allowed: 'Alimenty na dzieci\nPłatności dobrowolne',
    },
    es_rent: {
      title: 'Czynsz',
      allowed: 'Mieszkanie, w którym mieszkasz, na podstawie umowy\nPrzelewy jako dowód',
      not_allowed:
        'Drugie mieszkanie lub domek wakacyjny\nGdy rodzina ma mieszkanie w promieniu 50 km',
    },
    es_insulation: {
      title: 'Prace ocieplające',
      allowed:
        'Prace obniżające zapotrzebowanie na ogrzewanie i chłodzenie\nŚwiadectwa energetyczne sprzed i po pracach',
      not_allowed: 'Gotówka\nKotły na paliwa kopalne',
    },
    es_energy: {
      title: 'Remont energetyczny',
      allowed: 'Prace zmniejszające zużycie energii o 30% lub dające klasę A lub B',
      not_allowed: 'Gotówka\nPrace odliczone też jako ocieplenie',
    },
    es_building: {
      title: 'Remont budynku',
      allowed: 'Twoja część prac energetycznych w całym budynku',
      not_allowed: 'Gotówka\nPrace tylko w Twoim mieszkaniu',
    },
    es_solar: {
      title: 'Panele słoneczne',
      allowed: 'Panele na własnym domu lub mieszkaniu i zamontowane z nimi akumulatory',
      not_allowed: 'Instalacja odliczona też jako prace energetyczne',
    },
    es_solar_building: {
      title: 'Wspólne panele słoneczne',
      allowed: 'Twój udział w panelach, które Twój budynek zamontował dla swoich mieszkań',
      not_allowed: 'Instalacja odliczona też jako prace energetyczne',
    },
    es_electric_car: {
      title: 'Samochód elektryczny',
      allowed:
        'Nowy samochód elektryczny lub plug-in do własnego użytku, kupiony lub opłacony w jednej czwartej do końca 2026 r.',
      not_allowed: 'Auta używane i służbowe',
    },
    es_charger: {
      title: 'Punkt ładowania',
      allowed: 'Ładowarka w domu, z fakturą instalatora',
      not_allowed: 'Ładowarka do firmy',
    },
    es_startup: {
      title: 'Udziały w start-upie',
      allowed: 'Nowe udziały młodej spółki niegiełdowej',
      not_allowed: 'Akcje giełdowe\nUdział rodziny powyżej 40%',
    },
    es_old_mortgage: {
      title: 'Dom kupiony przed 2013',
      allowed: 'Spłaty, odsetki i powiązane ubezpieczenie',
      not_allowed: 'Dom kupiony od 2013\nGdy nie odliczano go przed 2013',
    },
    es_donations: {
      title: 'Darowizny',
      allowed: 'Organizacje charytatywne, fundacje i uniwersytety',
      not_allowed: 'Prezenty lub zbiórki dla osoby',
    },
    es_party: {
      title: 'Członkostwo w partii',
      allowed: 'Składki członkowskie partii politycznej',
      not_allowed: 'Składki związkowe',
    },
    es_regional: {
      title: 'Ulgi regionalne',
      allowed:
        'Ulga Twojego regionu, do której masz prawo, np. czynsz dla młodych, żłobek, podręczniki lub narodziny dziecka',
      not_allowed: 'Ulgi innego regionu',
    },
    es_nursery: {
      title: 'Żłobek',
      allowed: 'Zapisy, uczęszczanie i posiłki w placówce z zezwoleniem',
      not_allowed: 'Co pokryły bony lub dotacja\nMiesiące uczęszczania tylko w części',
    },
    it_work: {
      title: 'Ulga z tytułu pracy lub emerytury',
      allowed: 'Każdy, kto ma wynagrodzenie, emeryturę lub firmę, mniej wraz ze wzrostem dochodu',
    },
    it_wedge: {
      title: 'Dodatkowa ulga dla pracowników',
      allowed: 'Pracownicy ze średnim dochodem',
    },
    it_spouse: {
      title: 'Małżonek',
      allowed: 'Mąż, żona lub partner cywilny z niskim dochodem',
    },
    it_children: {
      title: 'Dzieci w wieku 21-29 lat',
      allowed: 'Dzieci z niskim dochodem\nDla młodszych INPS wypłaca zamiast tego zasiłek rodzinny',
    },
    it_parents: {
      title: 'Rodzice w domu',
      allowed: 'Rodzice i dziadkowie z niskim dochodem, którzy z Tobą mieszkają',
    },
    it_tenant: {
      title: 'Ulga dla najemcy',
      allowed:
        'Zarejestrowana umowa najmu głównego mieszkania\nWypłacana nawet wtedy, gdy nie masz podatku do zapłaty',
    },
    it_medical: {
      title: 'Koszty leczenia',
      allowed:
        'Wizyty, badania, dentysta i leki z Twoim kodem podatkowym na paragonie\nTakże rodzina na Twoim utrzymaniu',
      not_allowed: 'Pobyt w domu opieki\nCo zwrócił fundusz zdrowotny z pracy',
    },
    it_mortgage: {
      title: 'Odsetki od kredytu hipotecznego',
      allowed:
        'Odsetki i opłata notarialna za kredyt na główne mieszkanie, Twoja część przy wspólnym kredycie\nMieszkanie, w którym zamieszkano w ciągu roku od zakupu',
      not_allowed: 'Drugie mieszkanie\nOpłata notarialna za zakup',
    },
    it_renovation: {
      title: 'Remont głównego mieszkania',
      allowed:
        'Pełny koszt robót: wpisz go ponownie w każdym z dziesięciu lat\nZapłacone specjalnym przelewem (bonifico parlante)',
      not_allowed: 'Zwykła konserwacja własnego mieszkania\nGotówka i karty',
    },
    it_renovation_other: {
      title: 'Remont innych mieszkań',
      allowed: 'Pełny koszt robót: wpisz go ponownie w każdym z dziesięciu lat',
      not_allowed: 'Zwykła konserwacja własnego mieszkania\nGotówka i karty',
    },
    it_furniture: {
      title: 'Meble i sprzęt AGD',
      allowed:
        'Kupione do remontowanego mieszkania: wpisz pełny koszt ponownie w każdym z dziesięciu lat',
      not_allowed: 'Bez remontu\nGotówka\nDuże sprzęty AGD kupione od 2027 r.',
    },
    it_furniture_old: {
      title: 'Meble kupione przed 2024 r.',
      allowed:
        'Do wyremontowanego mieszkania: wpisz pełny koszt ponownie w każdym z dziesięciu lat\nDo 8 000 € w 2023 r., 10 000 € w 2022 r., 16 000 € w 2021 r. i 10 000 € wcześniej',
      not_allowed: 'Bez remontu\nGotówka',
    },
    it_school: {
      title: 'Szkoła',
      allowed: 'Opłaty, stołówka, wycieczki i autobus szkolny, od przedszkola do szkoły średniej',
      not_allowed: 'Żłobek\nPodręczniki i przybory',
    },
    it_creche: {
      title: 'Żłobek',
      allowed: 'Opłaty za dzieci poniżej 3 lat',
      not_allowed: 'Rok, w którym INPS wypłaca bonus żłobkowy',
    },
    it_sport: {
      title: 'Sport dzieci',
      allowed: 'Klub, siłownia lub basen dla dzieci w wieku 5-18 lat',
      not_allowed: 'Odzież i sprzęt\nSport dorosłych',
    },
    it_university: {
      title: 'Uniwersytet',
      allowed:
        'Opłaty na uniwersytecie państwowym\nNa prywatnym, do rocznej kwoty dla danego kierunku',
      not_allowed: 'Czynsz i książki',
    },
    it_student_rent: {
      title: 'Czynsz studenta',
      allowed: 'Umowa najmu dla studenta uczelni oddalonej o ponad 100 km, w innej prowincji',
      not_allowed: 'Kaucja, opłaty za budynek i prowizja agencji',
    },
    it_transport: {
      title: 'Bilety okresowe',
      allowed: 'Bilety miesięczne i roczne, także dla rodziny',
      not_allowed: 'Bilety jednorazowe',
    },
    it_insurance: {
      title: 'Ubezpieczenie na życie i od wypadków',
      allowed: 'Ochrona na wypadek śmierci lub trwałej niepełnosprawności',
      not_allowed: 'Ubezpieczenie samochodu\nPolisy oszczędnościowe',
    },
    it_vet: {
      title: 'Weterynarz',
      allowed: 'Wizyty, operacje i leki dla zwierząt domowych',
      not_allowed: 'Karma',
    },
    it_carer: {
      title: 'Opiekun',
      allowed:
        'Wynagrodzenie osoby opiekującej się kimś, kto nie radzi sobie sam, z zaświadczeniem lekarskim',
      not_allowed: 'Opieka nad dziećmi i sprzątanie',
    },
    it_donations: {
      title: 'Darowizny',
      allowed: 'Zarejestrowane organizacje charytatywne (ETS), kartą lub przelewem',
      not_allowed: 'Gotówka\nTa sama darowizna odliczona zamiast tego od dochodu',
    },
    it_volunteers: {
      title: 'Organizacje wolontariackie',
      allowed: 'Zarejestrowane organizacje wolontariackie, kartą lub przelewem',
      not_allowed: 'Gotówka',
    },
    it_aid: {
      title: 'Klęski i pomoc humanitarna',
      allowed: 'Uznane organizacje i apele rządowe',
      not_allowed: 'Gotówka',
    },
    it_party: {
      title: 'Partie polityczne',
      allowed: 'Zarejestrowane partie, kartą lub przelewem',
      not_allowed: 'Gotówka\nCzłonkostwo w związku zawodowym',
    },
    it_pension_fund: {
      title: 'Fundusz emerytalny',
      allowed: 'Wpłaty Twoje i pracodawcy do funduszu emerytalnego',
      not_allowed: 'Co pracodawca już odjął od wynagrodzenia',
    },
    it_contributions: {
      title: 'Składki społeczne',
      allowed: 'INPS dla samozatrudnionych, wpłaty dobrowolne i dokupione lata studiów',
      not_allowed: 'INPS już potrącony z wynagrodzenia',
    },
    it_domestic: {
      title: 'Pracownicy domowi',
      allowed: 'Część INPS płacona przez pracodawcę za sprzątaczkę, nianię lub opiekuna',
      not_allowed: 'Ich wynagrodzenie',
    },
    it_church: {
      title: 'Kościoły',
      allowed: 'Darowizny na fundusze duchowieństwa uznanych kościołów',
      not_allowed: 'Zbiórki gotówkowe',
    },
    pt_specific: {
      title: 'Odliczenie specyficzne',
      allowed: 'Każdy z wynagrodzeniem lub emeryturą, albo Twoje składki, gdy są wyższe',
    },
    pt_subsistence: {
      title: 'Minimum egzystencji',
      allowed: 'Dochód w okolicach płacy minimalnej',
    },
    pt_jovem: {
      title: 'IRS Jovem',
      allowed: 'Część dochodu z pracy, zależnie od roku',
    },
    pt_children: {
      title: 'Dzieci',
      allowed: 'Każde dziecko do 25 lat, więcej na małe',
    },
    pt_parents: {
      title: 'Rodzice w domu',
      allowed: 'Rodzice i dziadkowie z minimalną emeryturą, którzy z Tobą mieszkają',
    },
    pt_disability: {
      title: 'Niepełnosprawność',
      allowed: 'Ty lub rodzina, od 60%',
    },
    pt_general: {
      title: 'Codzienne wydatki',
      allowed: 'Supermarket, prąd, woda, telefon, paliwo i ubrania, z Twoim NIF na fakturze',
      not_allowed: 'Faktury bez Twojego NIF\nZakupy dla firmy',
    },
    pt_health: {
      title: 'Zdrowie',
      allowed: 'Lekarze, dentyści, apteka i ubezpieczenie zdrowotne',
      not_allowed: 'Co zwrócił ubezpieczyciel\nPozycje z 23% VAT bez recepty',
    },
    pt_education: {
      title: 'Edukacja',
      allowed: 'Opłaty za żłobek, szkołę i uczelnię, podręczniki i szkolne posiłki',
      not_allowed: 'Artykuły papiernicze i komputery',
    },
    pt_student_rent: {
      title: 'Czynsz studenta',
      allowed: 'Student do 25 lat, mieszkający ponad 50 km od domu, z umową najmu dla studentów',
      not_allowed: 'Czynsz, który odliczasz też za własny dom',
    },
    pt_rent: {
      title: 'Czynsz',
      allowed: 'Zarejestrowana umowa najmu mieszkania, w którym mieszkasz',
      not_allowed:
        'Drugie mieszkanie\nCzęść pokryta dopłatą\nTakże odsetki od kredytu: liczy się tylko większa z tych dwóch kwot',
    },
    pt_loan: {
      title: 'Odsetki od kredytu hipotecznego',
      allowed: 'Kredyt na mieszkanie zawarty do końca 2011 roku',
      not_allowed: 'Spłaty samego kredytu\nKredyty zawarte od tego czasu',
    },
    pt_invoice_vat: {
      title: 'VAT z faktur',
      allowed:
        'Kwota pokazana w e-Fatura za restauracje, warsztaty, fryzjerów, siłownie, weterynarzy i bilety okresowe',
      not_allowed: 'Sama cena\nFaktury bez Twojego NIF',
    },
    pt_ppr: {
      title: 'Oszczędności emerytalne (PPR)',
      allowed: 'Własne wpłaty na PPR',
      not_allowed: 'Wpłaty po przejściu na emeryturę',
    },
    pt_care_home: {
      title: 'Dom opieki',
      allowed:
        'Dom opieki, dom dziennego pobytu lub pomoc domowa dla Ciebie lub rodziny o niskim dochodzie',
      not_allowed: 'Rachunki medyczne: to koszty leczenia',
    },
    pt_alimony: {
      title: 'Alimenty na dziecko i małżonka',
      allowed: 'Płatności ustalone przez sąd lub zatwierdzoną ugodę',
      not_allowed: 'Dziecko, które odliczasz też gdzie indziej',
    },
    pt_domestic: {
      title: 'Pracownik domowy',
      allowed: 'Wynagrodzenie zgłoszone do ubezpieczeń społecznych',
      not_allowed: 'Niezgłoszone wynagrodzenie',
    },
    pt_donations: {
      title: 'Darowizny',
      allowed: 'Pieniądze przekazane organizacjom społecznym i kulturalnym',
      not_allowed: 'Rzeczy\nOrganizacje, których ustawa nie wymienia',
    },
    pt_disability_education: {
      title: 'Edukacja przy niepełnosprawności',
      allowed: 'Szkoła i rehabilitacja dla Ciebie lub dziecka, od 60%',
      not_allowed: 'Co pokryło stypendium',
    },
    pt_union: {
      title: 'Składki związkowe',
      allowed: 'Członkostwo w związku zawodowym',
      not_allowed: 'Opłaty izby zawodowej',
    },
    pt_order: {
      title: 'Izba zawodowa',
      allowed: 'Opłaty wymagane w zawodzie, gdy podnoszą odliczenie ryczałtowe',
      not_allowed: 'Dobrowolne stowarzyszenia',
    },
    pt_self_social: {
      title: 'Ubezpieczenie społeczne z firmy',
      allowed: 'Własne składki, w części powyżej jednej dziesiątej przychodów',
      not_allowed: 'Składki potrącone z wynagrodzenia',
    },
    id_free: {
      title: 'Kwota wolna od podatku (PTKP)',
      allowed: 'Ty, małżonek i do trojga osób na utrzymaniu',
    },
    id_job: {
      title: 'Koszty pracy',
      allowed: 'Każdy ze stałą pracą (biaya jabatan)',
    },
    id_pension: {
      title: 'JHT i JP',
      allowed: 'Twoja część obu składek BPJS Ketenagakerjaan, z formularza BPA1',
      not_allowed: 'BPJS Kesehatan\nCzęść pracodawcy',
    },
    id_own_pension: {
      title: 'Emerytura opłacana samodzielnie',
      allowed: 'Wpłaty powiązane z wynagrodzeniem do licencjonowanego funduszu emerytalnego (DPLK)',
      not_allowed: 'Ubezpieczenie na życie\nCo już wykazuje BPA1',
    },
    id_zakat: {
      title: 'Zakat',
      allowed:
        'Zakat od dochodu lub majątku przez BAZNAS lub LAZ z listy, z pokwitowaniem\nNie więcej, niż wymaga Twoja religia',
      not_allowed: 'Infak i sedekah\nZakat dany bezpośrednio osobom lub już ujęty w BPA1',
    },
    id_religious: {
      title: 'Obowiązkowe datki religijne',
      allowed:
        'Organizacje chrześcijańskie, katolickie, buddyjskie, hinduistyczne lub konfucjańskie z listy DJP',
      not_allowed: 'Dobrowolne darowizny\nOrganizacje spoza listy',
    },
    ph_pera: {
      title: 'PERA',
      allowed: 'Wpłaty na zaświadczenie PERA (Form 2337), z którego korzystasz w tym roku',
      not_allowed: 'Pag-IBIG MP2\nZwykłe fundusze i ubezpieczenia',
    },
    ph_bonus: {
      title: 'Trzynasta pensja i premie',
      allowed: 'Trzynasta pensja, premie i inne świadczenia, do wolnego od podatku limitu',
      not_allowed: 'Zwykłe wynagrodzenie',
    },
    ph_contributions: {
      title: 'SSS, PhilHealth i Pag-IBIG',
      allowed: 'Własne obowiązkowe składki, albo GSIS w administracji',
      not_allowed: 'MP2 i inne dobrowolne oszczędności\nCzęść pracodawcy',
    },
    ph_union: {
      title: 'Składki związkowe',
      allowed: 'Składki potrącone z wynagrodzenia',
      not_allowed: 'Opłaty organizacji zawodowych',
    },
    ph_small_benefits: {
      title: 'Drobne świadczenia',
      allowed: 'Ryż, mundur, opieka medyczna i podobne świadczenia w limitach BIR (de minimis)',
      not_allowed: 'Część powyżej tych limitów',
    },
    ph_donations: {
      title: 'Darowizny',
      allowed: 'Akredytowane organizacje charytatywne, kościoły i szkoły, od firmy',
      not_allowed: 'Prezenty dla osób\nGrupy bez akredytacji',
    },
    ph_standard: {
      title: 'Odliczenie standardowe',
      allowed: 'Stały procent sprzedaży, bez paragonów',
    },
    ph_flat_free: {
      title: 'Sprzedaż wolna od podatku',
      allowed: 'Każdy na stawce 8% bez wynagrodzenia',
    },
    pl_costs: {
      title: 'Koszty uzyskania przychodów',
      allowed: 'Każdy, kto pracuje\nWięcej przy mieszkaniu w innej miejscowości',
    },
    pl_free_pay: {
      title: 'Przychody wolne od podatku',
      allowed:
        'Wynagrodzenie z umowy o pracę lub zlecenia, do rocznego limitu\nTakże przychody z działalności, ale nie w uldze dla młodych (do 26 lat)',
    },
    pl_child_relief: {
      title: 'Ulga na dzieci',
      allowed:
        'Każde dziecko, więcej od trzeciego\nNieodliczona część jest wypłacana, do wysokości składek',
    },
    pl_social: {
      title: 'Składki na ubezpieczenia społeczne',
      allowed: 'Twoja część, z PIT-11',
      not_allowed: 'Część pracodawcy\nSkładka zdrowotna 9%',
    },
    pl_own_social: {
      title: 'Składki ZUS z firmy',
      allowed: 'Składki ZUS za siebie',
      not_allowed: 'Składki za pracowników: to koszty',
    },
    pl_own_health: {
      title: 'Składki zdrowotne',
      allowed: 'Część zdrowotna własnych wpłat do ZUS',
      not_allowed: 'Prywatne ubezpieczenie zdrowotne',
    },
    pl_author: {
      title: 'Koszty autorskie',
      allowed:
        'Pięćdziesięcioprocentowe koszty z PIT-11, za pracę twórczą\nJeden limit razem z przychodami wolnymi od podatku',
      not_allowed: 'Praca bez przeniesienia autorskich praw majątkowych',
    },
    pl_tickets: {
      title: 'Bilety okresowe',
      allowed:
        'Imienne bilety autobusowe, kolejowe lub miejskie na dojazd do pracy, gdy kosztują więcej niż ryczałt',
      not_allowed: 'Paliwo i bilety jednorazowe',
    },
    pl_union: {
      title: 'Składki związkowe',
      allowed: 'Składki na związek zawodowy, płacone bezpośrednio lub z wynagrodzenia',
      not_allowed: 'Składki na inne organizacje',
    },
    pl_ikze: {
      title: 'IKZE',
      allowed: 'Własne wpłaty na rachunek emerytalny IKZE',
      not_allowed: 'IKE i PPK',
    },
    pl_internet: {
      title: 'Internet',
      allowed: 'Internet domowy lub mobilny na rachunku\nPrzez dwa kolejne lata, raz w życiu',
      not_allowed: 'Router i instalacja',
    },
    pl_thermo: {
      title: 'Ulga termomodernizacyjna',
      allowed:
        'Ocieplenie, okna, pompa ciepła lub panele słoneczne w domu, którego jesteś właścicielem\nŁącznie 53 000 zł na osobę, a nie co roku',
      not_allowed: 'Kotły gazowe i klimatyzatory\nCo pokryła dotacja',
    },
    pl_rehab: {
      title: 'Wydatki rehabilitacyjne',
      allowed:
        'Terapia, turnusy rehabilitacyjne i sprzęt medyczny\nUżywanie samochodu, przewodnik, pies asystujący i pieluchomajtki: do 2 280 zł na każdy z tych celów',
      not_allowed: 'Sprzęt AGD\nZwrócone koszty',
    },
    pl_medicines: {
      title: 'Leki przy niepełnosprawności',
      allowed:
        'Leki zalecone przez lekarza specjalistę: wpisz to, co w każdym miesiącu kosztowało ponad 100 zł',
      not_allowed: 'Leki bez zalecenia specjalisty',
    },
    pl_mortgage: {
      title: 'Odsetki od starego kredytu',
      allowed: 'Kredyt zaciągnięty w latach 2002-2006',
      not_allowed:
        'Kredyty od 2007 roku\nSpłaty samego kredytu\nCzęść kredytu ponad limit na rok zakończenia inwestycji',
    },
    pl_donations: {
      title: 'Darowizny',
      allowed:
        'Przelewy na organizacje pożytku publicznego i parafie\nKrew oddana honorowo: 130 zł za litr, 260 zł od 2027 r.',
      not_allowed: 'Gotówka i prezenty dla osób',
    },
    pl_church_care: {
      title: 'Działalność charytatywna Kościoła',
      allowed: 'Darowizny na działalność opiekuńczą kościoła, ze sprawozdaniem z ich wykorzystania',
      not_allowed: 'Darowizny na cele kultu',
    },
    se_capital: {
      title: 'Odsetki, dywidendy i zyski',
      allowed: 'Odsetki bankowe, dywidendy i zyski ze sprzedaży',
      not_allowed: 'Konto ISK: liczy się tylko roczny dochód standardowy',
    },
    se_basic: {
      title: 'Odliczenie podstawowe',
      allowed: 'Każdy z dochodem\nWięcej dla starszych',
    },
    se_job: {
      title: 'Ulga podatkowa z pracy',
      allowed: 'Wynagrodzenie lub zysk z pracy',
    },
    se_pension_fee: {
      title: 'Ulga na składkę emerytalną',
      allowed: 'Cała opłacana składka emerytalna',
    },
    se_earned: {
      title: 'Ulga z tytułu dochodów z pracy',
      allowed: 'Dochód powyżej niewielkiej kwoty rocznej',
    },
    se_region: {
      title: 'Ulga regionalna',
      allowed: 'Gminy północne i leżące w głębi kraju',
    },
    se_travel: {
      title: 'Dojazd do pracy',
      allowed: 'Bilety okresowe lub własny samochód, gdy oszczędza dwie godziny dziennie',
      not_allowed: 'Dni w domu\nParkowanie',
    },
    se_work_costs: {
      title: 'Inne koszty pracy',
      allowed: 'Narzędzia, odzież ochronna i licencje wymagane w pracy',
      not_allowed: 'Zwykłe ubrania, biurko lub telefon\nCo zapewnia pracodawca',
    },
    se_away: {
      title: 'Praca poza domem',
      allowed:
        'Czynsz w miejscu pracy oddalonym o ponad 50 km i posiłki w pierwszym miesiącu\nJeden powrót do domu tygodniowo',
      not_allowed: 'Odwiedziny rodziny',
    },
    se_business_trips: {
      title: 'Podróże służbowe',
      allowed: 'Własny samochód i dni z noclegiem poza domem',
      not_allowed: 'Podróże opłacone przez pracodawcę',
    },
    se_pension: {
      title: 'Oszczędności emerytalne',
      allowed: 'Własna polisa emerytalna lub konto IPS',
      not_allowed:
        'Oszczędności na ISK\nWięcej niż część zysku z firmy, gdy pracodawca wpłaca na emeryturę',
    },
    se_support: {
      title: 'Alimenty dla byłego małżonka',
      allowed: 'Regularne alimenty ustalone umową lub przez sąd',
      not_allowed: 'Alimenty na dziecko',
    },
    se_interest: {
      title: 'Odsetki od kredytów',
      allowed:
        'Kredyt hipoteczny, zabezpieczony kredyt samochodowy lub pożyczka pod akcje giełdowe',
      not_allowed: 'Pożyczki bez zabezpieczenia\nKredyty studenckie',
    },
    se_unemployment: {
      title: 'Kasa bezrobotnych',
      allowed: 'Składka do a-kassa',
      not_allowed: 'Składki związkowe i ubezpieczenie dochodu',
    },
    se_gifts: {
      title: 'Darowizny',
      allowed:
        'Pieniądze dla organizacji zatwierdzonej przez Skatteverket, co najmniej 200 kr jednorazowo i 2 000 kr w roku',
      not_allowed: 'Rzeczy\nOrganizacje bez zatwierdzenia',
    },
    se_rut: {
      title: 'Usługi domowe (RUT)',
      allowed: 'Robocizna przy sprzątaniu, ogrodzie, przeprowadzce i opiece nad dziećmi',
      not_allowed: 'Materiały i dojazdy\nGotówka',
    },
    se_rot: {
      title: 'Remonty domu (ROT)',
      allowed: 'Robocizna przy remontach i rozbudowie domu, którego jesteś właścicielem',
      not_allowed: 'Materiały\nDom, który wynajmujesz',
    },
    se_solar: {
      title: 'Panele słoneczne',
      allowed: 'Robocizna i materiały do paneli na własnym domu',
      not_allowed: 'Nowa skrzynka bezpieczników',
    },
    se_charger: {
      title: 'Akumulator i punkt ładowania',
      allowed:
        'Robocizna i materiały do akumulatora przy panelach słonecznych lub ładowarki do auta',
      not_allowed: 'Akumulator bez paneli słonecznych',
    },
    no_savings: {
      title: 'Otrzymane odsetki',
      allowed: 'Odsetki od depozytów bankowych, wstępnie wypełnione w zeznaniu',
      not_allowed: 'Zapłacone odsetki',
    },
    no_dividends: {
      title: 'Dywidendy i zyski z akcji',
      allowed: 'Dywidendy i zyski, minus straty i odliczenie osłonowe (skjermingsfradrag)',
      not_allowed: 'Środki z konta oszczędnościowego w akcjach, których nie wypłacono',
    },
    no_allowance: {
      title: 'Kwota wolna',
      allowed: 'Każdy, kto mieszka w Norwegii',
    },
    no_flat: {
      title: 'Odliczenie minimalne',
      allowed: 'Część wynagrodzenia lub emerytury, zamiast rzeczywistych kosztów pracy',
    },
    no_north: {
      title: 'Odliczenie północne',
      allowed: 'Finnmark i Nord-Troms, także z niższą stawką',
    },
    no_young: {
      title: 'Odliczenie za pracę dla młodych',
      allowed: 'Młodzi wylosowani do próby, mniej przy wyższych zarobkach',
    },
    no_pension: {
      title: 'Ulga emerytalna',
      allowed: 'Państwowa emerytura, mniej wraz z jej wzrostem',
    },
    no_interest: {
      title: 'Odsetki od kredytów',
      allowed:
        'Kredyty hipoteczne, studenckie, samochodowe i konsumenckie oraz Twoja część kredytu spółdzielni mieszkaniowej',
      not_allowed: 'Spłaty samego kredytu\nOpłaty za windykację długu',
    },
    no_childcare: {
      title: 'Opieka nad dziećmi',
      allowed: 'Przedszkole, świetlica lub niania',
      not_allowed: 'Posiłki\nObozy sportowe i wakacyjne',
    },
    no_ips: {
      title: 'Oszczędności emerytalne (IPS)',
      allowed: 'Własne wpłaty na konto IPS do 31 grudnia',
      not_allowed: 'Zwykłe konta funduszy i akcji',
    },
    no_donations: {
      title: 'Darowizny',
      allowed:
        'Pieniądze dla zatwierdzonej organizacji, co najmniej 500 kr rocznie na jedną z nich',
      not_allowed: 'Rzeczy\nDarowizny niezgłoszone przez organizację',
    },
    no_work_costs: {
      title: 'Rzeczywiste koszty pracy',
      allowed:
        'Narzędzia, odzież robocza, biuro w domu lub przeprowadzka do pracy, gdy przewyższają odliczenie minimalne',
      not_allowed: 'Nauka na nowym kierunku\nDojazdy, które mają osobny wiersz',
    },
    no_union: {
      title: 'Składki związkowe',
      allowed: 'Składki do związku z układem zbiorowym',
      not_allowed: 'Drugi limit dla drugiego związku',
    },
    no_travel: {
      title: 'Dojazd do pracy i wizyty w domu',
      allowed:
        'Najkrótsza trasa dowolnym środkiem transportu\nOpłaty drogowe i promy powyżej 3 300 kr rocznie, gdy samochód oszczędza dwie godziny dziennie',
      not_allowed: 'Parkowanie\nMniej niż 2,5 km w jedną stronę',
    },
    no_lodging: {
      title: 'Mieszkanie poza domem do pracy',
      allowed:
        'Czynsz i prąd w miejscu, gdzie nocujesz z powodu pracy\nPosiłki, tylko jeśli nie możesz tam gotować',
      not_allowed: 'Co pokrywa pracodawca\nPonad 24 miesiące w jednym miejscu',
    },
    no_work_pension: {
      title: 'Emerytura przez pracę',
      allowed: 'Twoja część, potrącana z wynagrodzenia',
      not_allowed: 'Co wpłaca pracodawca',
    },
    no_bsu: {
      title: 'Oszczędności na mieszkanie (BSU)',
      allowed: 'Wpłaty do 31 grudnia, do roku, w którym kończysz 33 lata, łącznie do 300 000 kr',
      not_allowed: 'Rok, w którym masz własne mieszkanie\nOdsetki zarobione przez konto',
    },
    dk_savings: {
      title: 'Otrzymane odsetki',
      allowed: 'Odsetki z banków i udzielonych pożyczek',
      not_allowed: 'Dywidendy, które mają osobny wiersz',
    },
    dk_dividends: {
      title: 'Dywidendy i zyski z akcji',
      allowed: 'Dywidendy i zyski z akcji',
      not_allowed: 'Aktiesparekonto, które ma własny podatek',
    },
    dk_personal: {
      title: 'Kwota wolna',
      allowed:
        'Każdy; niewykorzystana część przechodzi na małżonka\nTego, czego małżonek nie wykorzysta, tu nie liczymy',
    },
    dk_employment: {
      title: 'Odliczenie z tytułu zatrudnienia',
      allowed: 'Każdy, kto pracuje, liczone od wynagrodzenia i emerytury',
    },
    dk_job: {
      title: 'Odliczenie z tytułu pracy',
      allowed: 'Każdy, kto pracuje powyżej rocznej kwoty',
    },
    dk_single_parent: {
      title: 'Odliczenie dla samotnego rodzica',
      allowed: 'Samotni rodzice, którzy pracują',
    },
    dk_senior: {
      title: 'Odliczenie dla seniorów',
      allowed: 'Osoby pracujące w ostatnich latach przed wiekiem emerytalnym',
    },
    dk_pension_extra: {
      title: 'Dodatkowe odliczenie emerytalne',
      allowed: 'Część tego, co Ty i pracodawca wpłacacie na emeryturę',
    },
    dk_commute_extra: {
      title: 'Dodatkowe odliczenie za dojazdy',
      allowed: 'Niższe dochody, oprócz odliczenia za dojazdy',
    },
    dk_interest_relief: {
      title: 'Ulga odsetkowa',
      allowed: 'Odsetki netto, które płacisz, do rocznego limitu',
    },
    dk_green: {
      title: 'Zielony czek',
      allowed: 'Dzieci, do dwojga, i emeryci o niższych dochodach',
    },
    dk_pension: {
      title: 'Prywatna emerytura (ratepension)',
      allowed: 'Własne wpłaty na ratepension',
      not_allowed:
        'Aldersopsparing\nCo wynagrodzenie już wpłaciło: ratepension tam zużywa ten sam limit',
    },
    dk_interest: {
      title: 'Odsetki od kredytów',
      allowed: 'Kredyty hipoteczne, bankowe, kartowe i studenckie',
      not_allowed: 'Spłaty samego kredytu\nOdsetki od zaległości podatkowych',
    },
    dk_commuting: {
      title: 'Dojazdy',
      allowed:
        'Każdy dzień w pracy, ponad 24 km w obie strony, dowolnym transportem\nPowyżej 120 km dziennie wpisz połowę kilometrów\nW gminie peryferyjnej liczą się wszystkie, po 3,51 kr (2,70 kr od 2027 r.)',
      not_allowed: 'Dni w domu lub na chorobowym\nSamochód służbowy',
    },
    dk_union: {
      title: 'Składki związkowe',
      allowed: 'Zwykłe składki zgłoszone przez związek',
      not_allowed: 'Część na a-kasse',
    },
    dk_akasse: {
      title: 'Ubezpieczenie od bezrobocia',
      allowed: 'A-kasse, efterløn i fleksydelse',
      not_allowed: 'Składki związkowe',
    },
    dk_services: {
      title: 'Pomoc w domu',
      allowed: 'Robocizna przy sprzątaniu, opiece nad dziećmi w domu lub ogrodzie, płatna cyfrowo',
      not_allowed: 'Materiały\nGotówka',
    },
    dk_renovation: {
      title: 'Zielony remont',
      allowed:
        'Robocizna przy ociepleniu, oknach lub pompie ciepła, wykonana przez firmę zarejestrowaną na VAT',
      not_allowed: 'Materiały i nowa budowa\nPrace z dotacją publiczną',
    },
    dk_exercise: {
      title: 'Ćwiczenia i lekcje muzyki',
      allowed: 'Komercyjna siłownia, joga lub lekcje muzyki, jeśli masz co najmniej 30 lat',
      not_allowed: 'Kluby sportowe\nDotowane kursy wieczorowe',
    },
    dk_work_costs: {
      title: 'Inne koszty pracy',
      allowed: 'Kursy podtrzymujące umiejętności i książki zawodowe',
      not_allowed: 'Zwykłe ubrania i jedzenie\nDalsza edukacja',
    },
    dk_travel: {
      title: 'Podróże służbowe i podwójne gospodarstwo domowe',
      allowed: 'Posiłki i nocleg w tymczasowym miejscu pracy, przez 24 godziny lub dłużej',
      not_allowed: 'Jednodniowe wyjazdy\nCo pokrywa pracodawca',
    },
    dk_child_support: {
      title: 'Alimenty na dziecko',
      allowed: 'Płatności z pisemnej umowy, w części powyżej kwoty miesięcznej',
      not_allowed: 'Dziecko zameldowane u Ciebie',
    },
    dk_spouse_support: {
      title: 'Alimenty dla byłego małżonka',
      allowed: 'Płatności po separacji lub rozwodzie',
      not_allowed: 'Płatności, gdy mieszkacie razem',
    },
    dk_charity: {
      title: 'Darowizny',
      allowed:
        'Zatwierdzone organizacje charytatywne i grupy wyznaniowe, które mają Twój numer CPR',
      not_allowed: 'Składki członkowskie\nZakupy',
    },
    tr_contributions: {
      title: 'Ubezpieczenia społeczne',
      allowed: 'Każdy z wynagrodzeniem, do rocznego pułapu',
    },
    tr_minimum_wage: {
      title: 'Zwolnienie płacy minimalnej',
      allowed: 'Podatek od płacy minimalnej, dla każdego z wynagrodzeniem',
    },
    tr_disability: {
      title: 'Ulga z tytułu niepełnosprawności',
      allowed:
        'Według stopnia, dla Ciebie lub osoby na Twoim utrzymaniu\nTakże dla wolnego zawodu, ale nie dla kupca z pełną księgowością',
    },
    tr_rent_free: {
      title: 'Czynsz wolny od podatku',
      allowed:
        'Czynsz z wynajmowanych mieszkań, jedna kwota rocznie na wszystkie: do tej kwoty nie wykazujesz go w zeznaniu\nNie za sklep ani biuro',
    },
    tr_rent_costs: {
      title: 'Ryczałtowe koszty najmu',
      allowed: 'Stały procent czynszu, bez paragonów',
    },
    tr_insurance: {
      title: 'Ubezpieczenie zdrowotne i osobiste',
      allowed:
        'Ochrona zdrowotna, od wypadków, na wypadek śmierci lub niezdolności dla Ciebie, małżonka i dzieci',
      not_allowed: 'Prywatna emerytura (BES)\nOchrona na przyszły rok',
    },
    tr_life: {
      title: 'Ubezpieczenie na życie z oszczędzaniem',
      allowed: 'Składki za Ciebie, małżonka i dzieci',
      not_allowed: 'Prywatna emerytura (BES)',
    },
    tr_union: {
      title: 'Składki związkowe',
      allowed: 'Składki z paska wypłaty lub pokwitowanie związku',
      not_allowed: 'Opłaty innych stowarzyszeń',
    },
    tr_education: {
      title: 'Edukacja',
      allowed:
        'Szkoła prywatna, żłobek, kursy, książki i autobus szkolny, z fakturą\nDla Ciebie, małżonka i dzieci poniżej 18 lat (25 lat, jeśli się uczą)',
      not_allowed: 'Czesne na uczelniach państwowych i fundacyjnych\nSzkoły za granicą',
    },
    tr_health: {
      title: 'Zdrowie',
      allowed:
        'Badania, testy, operacje, leki, okulary i soczewki, z fakturą\nDla Ciebie, małżonka i dzieci poniżej 18 lat (25 lat, jeśli się uczą)',
      not_allowed: 'Leczenie za granicą',
    },
    tr_donations: {
      title: 'Darowizny',
      allowed:
        'Instytucje publiczne, organizacje pożytku publicznego i fundacje zwolnione z podatku',
      not_allowed: 'Inne stowarzyszenia\nPrezenty dla osób',
    },
    tr_donations_full: {
      title: 'Darowizny bez limitu',
      allowed:
        'Darowizny pieniężne dla Kızılay, Yeşilay lub Darülaceze\nPubliczne szkoły, szpitale i zbiórki AFAD',
      not_allowed: 'Prywatne szkoły i kliniki\nZbiórki prywatne',
    },
    tr_bagkur: {
      title: 'Bağ-Kur',
      allowed: 'Składki zapłacone w roku za siebie',
      not_allowed: 'Składki, które jeszcze są do zapłaty',
    },
    tr_export: {
      title: 'Usługi dla klientów za granicą',
      allowed:
        'Zysk z pracy nad oprogramowaniem, projektami, inżynierią lub danymi dla klienta za granicą, sprowadzony do Turcji w terminie',
      not_allowed: 'Usługi wykorzystane w Turcji',
    },
    ua_rent: {
      title: 'Otrzymany czynsz',
      allowed: 'Czynsz za mieszkanie lub inny budynek, opodatkowany stawką 5%',
      not_allowed:
        'Grunt, opodatkowany stawką 18%: wpisz go w innych dochodach\nCzynsz od firmy lub jednoosobowej działalności, która już pobiera podatek',
    },
    ua_rent_before: {
      title: 'Czynsz sprzed 23 października 2026',
      allowed: 'Czynsz za nieruchomość otrzymany, gdy obowiązywała stara stawka',
      not_allowed: 'Czynsz otrzymany od tego czasu',
    },
    ua_benefit: {
      title: 'Ulga socjalna (ПСП)',
      allowed:
        'Co pracodawca co miesiąc zostawił bez opodatkowania, według zaświadczenia o dochodach',
      not_allowed: 'Dwóch pracodawców jednocześnie',
    },
    ua_education: {
      title: 'Edukacja',
      allowed:
        'Opłaty za ukraińskie przedszkole, szkołę, szkołę muzyczną lub sportową, szkołę zawodową lub uczelnię\nDla Ciebie, małżonka, rodziców, dzieci lub dziecka pod Twoją opieką',
      not_allowed: 'Szkoły za granicą\nAkademiki',
    },
    ua_mortgage: {
      title: 'Odsetki od kredytu hipotecznego',
      allowed:
        'Odsetki od kredytu na główne mieszkanie; powyżej 100 m² tylko część przypadająca na 100 m²',
      not_allowed: 'Spłaty samego kredytu\nDrugie mieszkanie\nPo dziesiątym roku',
    },
    ua_life: {
      title: 'Ubezpieczenie na życie i emerytura',
      allowed:
        'Własna polisa na życie na pięć lat lub dłużej, fundusz emerytalny lub lokata emerytalna',
      not_allowed:
        'Ubezpieczenie zdrowotne, samochodowe lub turystyczne\nMiesiące bez ochrony: limit liczy się za miesiąc',
    },
    ua_life_family: {
      title: 'Ubezpieczenie rodziny na życie i emerytura',
      allowed: 'Polisy i wpłaty emerytalne za małżonka, rodziców lub dzieci',
      not_allowed:
        'Ubezpieczenie zdrowotne, samochodowe lub turystyczne\nMiesiące bez ochrony: limit liczy się za miesiąc',
    },
    ua_rent_home: {
      title: 'Czynsz',
      allowed: 'Mieszkanie, które wynajmujesz na podstawie prawidłowej umowy',
      not_allowed: 'Gdy państwo wypłaca Ci pieniądze na mieszkanie',
    },
    ua_housing: {
      title: 'Dostępne mieszkanie',
      allowed: 'Koszty mieszkania w ramach państwowego programu mieszkań dostępnych',
      not_allowed: 'єОселя, gdzie liczą się tylko odsetki\nZwykły zakup mieszkania',
    },
    ua_fertility: {
      title: 'Leczenie niepłodności',
      allowed: 'Leczenie metodami wspomaganego rozrodu, z rachunkami na Twoje nazwisko',
      not_allowed: 'Leki i inne leczenie',
    },
    ua_adoption: {
      title: 'Adopcja',
      allowed: 'Usługi państwowe i opłata za adopcję',
      not_allowed: 'Inne koszty',
    },
    ua_vehicle: {
      title: 'Przeróbka pojazdu',
      allowed: 'Własny samochód przerobiony na gaz lub biopaliwo',
      not_allowed: 'Przeróbka na elektryczny\nKupno lub naprawa samochodu',
    },
    ua_donations: {
      title: 'Darowizny',
      allowed: 'Pieniądze lub rzeczy dla organizacji z Rejestru organizacji non-profit',
      not_allowed: 'Osobiste karty wolontariuszy\nKonta UNITED24 i Narodowego Banku',
    },
    br_flat: {
      title: 'Odliczenie ryczałtowe',
      allowed: 'Każdy, zamiast wszystkich innych odliczeń',
    },
    br_dependants: {
      title: 'Osoby na utrzymaniu',
      allowed: 'Każda osoba na Twoim utrzymaniu, w pełnym modelu',
    },
    br_senior: {
      title: 'Emerytura od 65 lat',
      allowed: 'Część każdej emerytury od miesiąca 65. urodzin',
    },
    br_reduction: {
      title: 'Obniżka dla niższych dochodów',
      allowed: 'Niższe dochody, a poniżej rocznego limitu cały podatek',
    },
    br_inss: {
      title: 'INSS',
      allowed: 'Ubezpieczenie społeczne potrącone z pensji lub opłacane samodzielnie',
      not_allowed: 'INSS od trzynastej pensji\nINSS pracownika domowego',
    },
    br_health: {
      title: 'Zdrowie',
      allowed:
        'Lekarze, dentyści, psychologowie, szpitale, badania i plany zdrowotne, dla Ciebie i osób na Twoim utrzymaniu',
      not_allowed: 'Leki i szczepionki poza rachunkiem szpitalnym\nCo zwrócił plan',
    },
    br_education: {
      title: 'Edukacja',
      allowed:
        'Opłaty za szkołę, uniwersytet, kursy techniczne i studia podyplomowe, dla Ciebie i osób na Twoim utrzymaniu',
      not_allowed: 'Zajęcia językowe, muzyczne i sportowe\nKsiążki, mundurki i kursy egzaminacyjne',
    },
    br_pension: {
      title: 'Prywatna emerytura (PGBL)',
      allowed:
        'Wpłaty na PGBL lub Twoja część planu w pracy\nTylko jeśli płacisz też do INSS lub systemu urzędników albo pobierasz z niego emeryturę',
      not_allowed: 'VGBL\nCzęść pracodawcy',
    },
    br_alimony: {
      title: 'Alimenty',
      allowed: 'Kwoty ustalone przez sąd lub akt notarialny',
      not_allowed: 'Płatności dobrowolne\nDziecko, które odliczasz też jako osobę na utrzymaniu',
    },
    br_funds: {
      title: 'Fundusze dzieci i seniorów, kultura',
      allowed:
        'Oficjalne fundusze dla dzieci i osób starszych\nZatwierdzone projekty kulturalne i recyklingowe',
      not_allowed:
        'Darowizny wprost dla organizacji charytatywnej\nPartie polityczne\nProjekty Rouanet z art. 26, które liczą się częściowo',
    },
    br_sport: {
      title: 'Projekty sportowe',
      allowed: 'Projekty zatwierdzone przez Ministerstwo Sportu',
      not_allowed: 'Członkostwo w klubie',
    },
    mx_exempt: {
      title: 'Wynagrodzenie zwolnione',
      allowed:
        'Zwolniona część premii bożonarodzeniowej, dodatku urlopowego, udziału w zyskach i nadgodzin',
      not_allowed: 'Zwykłe wynagrodzenie',
    },
    mx_blind: {
      title: 'Ryczałt 35% od czynszu',
      allowed: 'Każdy, kto nie odlicza rzeczywistych kosztów',
    },
    mx_dividends: {
      title: 'Dywidendy',
      allowed: 'Dywidendy meksykańskich spółek\nDodatkowe 10% jest potrącane ostatecznie: pomiń je',
      not_allowed: 'Zysk z akcji giełdowych, opodatkowany osobno',
    },
    mx_predial: {
      title: 'Podatek od nieruchomości',
      allowed: 'Predial od wynajmowanej nieruchomości',
      not_allowed: 'Inne koszty: pokrywa je ryczałt 35%',
    },
    mx_medical: {
      title: 'Koszty leczenia',
      allowed:
        'Lekarze, dentyści, psychologowie, dietetycy, szpitale i badania, z CFDI\nDla Ciebie, małżonka, rodziców, dzieci lub wnuków',
      not_allowed: 'Leki z apteki\nTo, co zapłacił ubezpieczyciel',
    },
    mx_glasses: {
      title: 'Okulary',
      allowed: 'Okulary korekcyjne, z opisem szkieł na CFDI',
      not_allowed: 'Okulary przeciwsłoneczne',
    },
    mx_insurance: {
      title: 'Ubezpieczenie zdrowotne',
      allowed: 'Składki za ochronę medyczną dla Ciebie, małżonka, rodziców, dzieci lub wnuków',
      not_allowed: 'Ubezpieczenie na życie i samochodu',
    },
    mx_mortgage: {
      title: 'Odsetki od kredytu hipotecznego',
      allowed: 'Odsetki realne z rocznego zestawienia kredytodawcy',
      not_allowed:
        'Spłaty i odsetki nominalne\nDom, który wynajmujesz\nCzęść kredytu powyżej 750 000 UDIS, ok. 6,5 mln $',
    },
    mx_bus: {
      title: 'Autobus szkolny',
      allowed: 'Autobus, za który szkoła Twojego dziecka lub wnuka każe płacić wszystkim uczniom',
      not_allowed: 'Dobrowolny transport i benzyna',
    },
    mx_funeral: {
      title: 'Pogrzeb',
      allowed: 'Pogrzeb małżonka, rodzica, dziadka lub babci, dziecka albo wnuka',
      not_allowed: 'Plany opłacone z góry',
    },
    mx_donations: {
      title: 'Darowizny',
      allowed:
        'Organizacje z listy SAT (donatarias autorizadas)\nLimit zależy od zeszłorocznego dochodu; tu zastępuje go dochód z tego roku',
      not_allowed: 'Prezenty dla osób',
    },
    mx_tuition: {
      title: 'Szkoła prywatna',
      allowed:
        'Miesięczne opłaty od preescolar do bachillerato, w szkole z RVOE\nDla dziecka, które w ciągu roku zmieniło poziom nauki: wyższy limit',
      not_allowed: 'Wpisowe, książki i mundurki\nUniwersytet',
    },
    mx_retirement: {
      title: 'Oszczędności emerytalne',
      allowed: 'Długoterminowe dobrowolne oszczędności w Afore lub osobisty plan emerytalny',
      not_allowed: 'Wpłaty pracodawcy\nOszczędności do wypłaty przed 65. rokiem życia',
    },
    mx_savings: {
      title: 'Specjalne konta oszczędnościowe',
      allowed: 'Konta, ubezpieczenia lub fundusze z artykułu 185',
      not_allowed: 'Zwykłe oszczędności',
    },
    mx_disability: {
      title: 'Koszty niepełnosprawności',
      allowed: 'Leczenie, pielęgnacja i sprzęt, z zaświadczeniem o stopniu 50% lub wyższym',
      not_allowed: 'Faktury, które nie wskazują niepełnosprawności',
    },
    in_standard: {
      title: 'Odliczenie standardowe',
      allowed: 'Każdy z wynagrodzeniem lub emeryturą',
    },
    in_repairs: {
      title: 'Trzydzieści procent czynszu',
      allowed: 'Każdy, kto wynajmuje dom, na naprawy i ubezpieczenie',
    },
    in_disability: {
      title: 'Niepełnosprawność',
      allowed: 'Ty, z zaświadczeniem',
    },
    in_dependant_care: {
      title: 'Opieka nad niepełnosprawnym krewnym',
      allowed:
        'Leczenie, pielęgnacja, szkolenie i rehabilitacja opłacone przez Ciebie\nZatwierdzone ubezpieczenie na rzecz tej osoby',
      not_allowed: 'Krewny bez zaświadczenia lub taki, który sam korzysta z odliczenia',
    },
    in_first_home_loan: {
      title: 'Dodatkowe odsetki na pierwszy dom',
      allowed:
        'Odsetki ponad limit dla kredytu na dom, od kredytu przyznanego od kwietnia 2019 r. do marca 2022 r.\nTwój pierwszy dom, o wartości do opłaty stemplowej najwyżej 45 lakh ₹',
      not_allowed: 'Kredyty przyznane później',
    },
    in_vehicle_loan: {
      title: 'Kredyt na pojazd elektryczny',
      allowed: 'Odsetki od kredytu przyznanego od kwietnia 2019 r. do marca 2023 r.',
      not_allowed: 'Spłaty samego kredytu\nKredyty przyznane później',
    },
    in_rebate: {
      title: 'Obniżka podatku',
      allowed:
        'Niższe dochody: brak podatku poniżej rocznego limitu, który w nowym systemie jest wyższy',
    },
    in_savings: {
      title: 'Oszczędności i ubezpieczenie (80C)',
      allowed:
        'EPF, PPF, ELSS, NSC, Sukanya i 5-letnia lokata podatkowa\nUbezpieczenie na życie, czesne za dwoje dzieci, kapitał kredytu mieszkaniowego',
      not_allowed: 'Część pracodawcy w EPF\nUbezpieczenie na życie rodziców',
    },
    in_rent: {
      title: 'Czynsz',
      allowed:
        'Mieszkanie, które wynajmujesz i w którym mieszkasz, z pokwitowaniami czynszu\nCzynsz płacony rodzicowi, który jest właścicielem',
      not_allowed:
        'Dom, którego jesteś właścicielem, lub którego właścicielem jest małżonek lub dziecko, gdy tam mieszkasz\nBrak PAN wynajmującego przy czynszu powyżej 100 000 ₹',
    },
    in_health: {
      title: 'Ubezpieczenie zdrowotne',
      allowed:
        'Składki za Ciebie, małżonka i dzieci, nie gotówką\nBadania kontrolne, do 5 000 ₹\nRachunki medyczne każdej osoby od 60 lat bez ubezpieczenia',
      not_allowed: 'Ochrona opłacana przez pracodawcę\nTeściowie, rodzeństwo',
    },
    in_health_parents: {
      title: 'Ubezpieczenie zdrowotne rodziców',
      allowed:
        'Składki za rodziców, nie gotówką\nRachunki medyczne rodzica od 60 lat bez ubezpieczenia',
      not_allowed: 'Teściowie',
    },
    in_home_loan: {
      title: 'Odsetki od kredytu na dom',
      allowed: 'Odsetki od domu, w którym mieszkasz, po jego ukończeniu',
      not_allowed:
        'Spłaty samego kredytu: to oszczędności (80C)\nPonad 30 000 ₹ na naprawy albo dom ukończony ponad pięć lat po kredycie',
    },
    in_municipal_tax: {
      title: 'Podatek lokalny',
      allowed: 'Podatek od nieruchomości zapłacony w roku za wynajmowany dom',
      not_allowed: 'Opłaty wspólnoty i naprawy: pokrywa je trzydzieści procent',
    },
    in_let_interest: {
      title: 'Odsetki od kredytu na wynajmowany dom',
      allowed: 'Odsetki od kredytu na wynajmowany dom',
      not_allowed: 'Spłaty samego kredytu',
    },
    in_nps: {
      title: 'Dodatkowe NPS',
      allowed: 'Własne wpłaty na NPS, oprócz 80C',
      not_allowed: 'Rupie już policzone w 80C\nCzęść pracodawcy',
    },
    in_nps_employer: {
      title: 'NPS pracodawcy',
      allowed: 'Co pracodawca wpłaca na Twoje NPS, w obu systemach',
      not_allowed: 'Własne wpłaty',
    },
    in_education_loan: {
      title: 'Odsetki od kredytu studenckiego',
      allowed: 'Odsetki od kredytu bankowego na naukę po klasie 12\nPrzez maksymalnie osiem lat',
      not_allowed: 'Spłaty samego kredytu\nPożyczki od rodziny',
    },
    in_deposit_interest: {
      title: 'Odsetki od depozytów',
      allowed:
        'Odsetki z konta oszczędnościowego, już wliczone w inne dochody\nOd 60. roku życia wszystkie odsetki od depozytów',
      not_allowed: 'Lokaty terminowe przed 60. rokiem życia\nObligacje',
    },
    in_illness: {
      title: 'Poważna choroba',
      allowed:
        'Rak, niewydolność nerek i inne choroby z listy, z receptą specjalisty\nTwoje lub osoby na utrzymaniu, w tym rodzica',
      not_allowed: 'Zwykła choroba\nCo zapłaciło ubezpieczenie',
    },
    in_donations: {
      title: 'Darowizny',
      allowed: 'Zatwierdzone organizacje charytatywne, przez bank, z Form 114',
      not_allowed: 'Gotówka powyżej 2 000 ₹\nRzeczy i jedzenie',
    },
    in_donations_full: {
      title: 'Darowizny na fundusze krajowe',
      allowed: 'PM CARES oraz fundusze pomocy premiera i głównych ministrów stanów',
      not_allowed: 'Gotówka powyżej 2 000 ₹',
    },
    in_professional_tax: {
      title: 'Podatek zawodowy',
      allowed: 'Podatek stanowy potrącany z wynagrodzenia',
      not_allowed: 'Podatek dochodowy i EPF',
    },
    in_child_allowance: {
      title: 'Dodatki na dzieci',
      allowed:
        'Dodatki od pracodawcy na dwoje dzieci: do 3 000 ₹ miesięcznie na każde za szkołę, 9 000 ₹ za internat',
      not_allowed: 'Opłaty szkolne bez dodatku',
    },
    cn_basic: {
      title: 'Odliczenie podstawowe',
      allowed: 'Każdy, za cały rok',
    },
    cn_children: {
      title: 'Dzieci',
      allowed: 'Każde dziecko od urodzenia do końca nauki w pełnym wymiarze, miesięcznie',
    },
    cn_elders: {
      title: 'Rodzice w wieku 60 lat i więcej',
      allowed: 'Jedna kwota na oboje rodziców, dzielona z rodzeństwem',
    },
    cn_rent: {
      title: 'Czynsz',
      allowed: 'Stała kwota zależna od miasta, bez względu na czynsz',
    },
    cn_loan: {
      title: 'Kredyt na pierwsze mieszkanie',
      allowed: 'Stała kwota miesięcznie, bez względu na odsetki',
    },
    cn_study: {
      title: 'Dalsza nauka',
      allowed:
        'Studia z dyplomem w Chinach, miesięcznie\nCertyfikat z oficjalnej listy, jednorazowo',
    },
    cn_bonus: {
      title: 'Premia roczna',
      allowed:
        'Premia wypłacana raz w roku (全年一次性奖金), opodatkowana osobno, gdy wychodzi taniej',
      not_allowed: 'Premie miesięczne i kwartalne: to wynagrodzenie',
    },
    cn_contributions: {
      title: 'Ubezpieczenia społeczne i fundusz mieszkaniowy',
      allowed:
        'Twoja część składek emerytalnych, zdrowotnych, na bezrobocie i fundusz mieszkaniowy\nStawki różnią się zależnie od miasta: weź kwotę z paska wypłaty',
      not_allowed: 'Część pracodawcy',
    },
    cn_pension: {
      title: 'Prywatna emerytura',
      allowed: 'Wpłacone w tym roku na konto 个人养老金',
      not_allowed: 'Inne produkty emerytalne',
    },
    cn_illness: {
      title: 'Poważna choroba',
      allowed:
        'Koszty z listy ubezpieczenia publicznego, opłacone przez Ciebie\nDla Ciebie, małżonka lub dzieci poniżej 18 lat, jedna osoba naraz',
      not_allowed: 'Pozycje spoza listy\nRachunki rodziców',
    },
    cn_health_insurance: {
      title: 'Ubezpieczenie zdrowotne z ulgą',
      allowed: 'Polisa z kodem podatkowym (税优识别码)',
      not_allowed: 'Każde inne ubezpieczenie zdrowotne',
    },
    cn_annuity: {
      title: 'Emerytura zakładowa',
      allowed:
        'Twoja część firmowej lub zawodowej renty (年金), przy wynagrodzeniu do trzech średnich płac w Twoim mieście',
      not_allowed: 'Część pracodawcy',
    },
    cn_donations: {
      title: 'Darowizny',
      allowed: 'Przez uznaną organizację charytatywną lub urząd, z pokwitowaniem',
      not_allowed: 'Prezenty wprost dla osoby',
    },
    nz_earner: {
      title: 'Ulga dla niezależnych pracowników',
      allowed: 'Średni dochód, bez ulg rodzinnych i zasiłku',
    },
    nz_donations: {
      title: 'Darowizny',
      allowed:
        'Szkoły, przedszkola, kościoły i zatwierdzone organizacje charytatywne, każda od 5 $\nWypłacana nawet wtedy, gdy nie masz podatku do zapłaty',
      not_allowed:
        'Czesne i opłaty za kursy, losy loteryjne i rzeczy\nDarowizny przez wynagrodzenie',
    },
    nz_family_boost: {
      title: 'FamilyBoost',
      allowed: 'Opłaty licencjonowanego ośrodka wczesnej edukacji, odliczane co kwartał',
      not_allowed: 'Opłaty pokrywane z Childcare Subsidy\nDarowizny na ośrodek',
    },
    nz_income_protection: {
      title: 'Ubezpieczenie dochodu',
      allowed: 'Ochrona, której wypłata jest opodatkowana',
      not_allowed: 'Ubezpieczenie na życie',
    },
    nz_tax_agent: {
      title: 'Doradca podatkowy',
      allowed: 'Opłata za przygotowanie zeznania\nOdsetki zapłacone Inland Revenue',
      not_allowed: 'Kary',
    },
    nz_investment_costs: {
      title: 'Koszty inwestycji',
      allowed: 'Odsetki od kredytu na akcje\nProwizja od odsetek lub dywidend',
      not_allowed: 'Opłaty bankowe i odsetki od kredytu mieszkaniowego',
    },
    nz_imputation: {
      title: 'Ulga imputacyjna',
      allowed:
        'Ulgi od dywidend nowozelandzkich, wliczone też w inne dochody\nNigdy nie są wypłacane: reszta przechodzi na następny rok',
      not_allowed: 'Dywidendy zagraniczne',
    },
    jp_disaster: {
      title: 'Sprzątanie po klęsce',
      allowed: 'Usuwanie gruzu i naprawy po burzy, trzęsieniu ziemi lub śniegu, w ciągu roku',
      not_allowed: 'Co pokryło ubezpieczenie',
    },
    th_gpf: {
      title: 'Państwowy fundusz emerytalny (GPF)',
      allowed: 'Własne wpłaty jako urzędnik (กบข.)',
      not_allowed: 'Wpłaty rządu',
    },
    th_spouse_life: {
      title: 'Ubezpieczenie na życie małżonka',
      allowed:
        'Polisa na dziesięć lat lub dłużej dla małżonka bez dochodu, w małżeństwie przez cały rok',
      not_allowed: 'Małżonek, który zarabia: odlicza sam',
    },
    de_spouse_work: {
      title: 'Koszty pracy małżonka',
      allowed: 'Dojazdy, dni w domu, sprzęt i kursy drugiej osoby z Twojego zeznania',
      not_allowed: 'Własne koszty, które mają osobne wiersze',
    },
    de_riester: {
      title: 'Umowa Riester',
      allowed:
        'Własne wpłaty, bez dopłat państwa\nUmowa sprzed 2027 r.: nowsze mają inne limity, których tu nie obliczamy',
      not_allowed: 'Umowa bez certyfikatu\nEmerytura podstawowa (Rürup)',
    },
    pl_internet_last: {
      title: 'Internet, drugi rok',
      allowed:
        'Internet domowy lub mobilny na rachunku, jeśli po raz pierwszy odliczono go za 2026',
      not_allowed: 'Pierwsze odliczenie: ulga już wygasła\nRouter i instalacja',
    },
    fr_spouse_costs: {
      title: 'Koszty pracy małżonka',
      allowed: 'Dojazd, według oficjalnej skali\nPosiłki poza domem, ubrania robocze i kursy',
      not_allowed: 'Ponad 40 km w jedną stronę bez uzasadnienia\nCo zwrócił pracodawca',
    },
    mx_subsidy: {
      title: 'Dopłata do zatrudnienia',
      allowed: 'Miesiące, w których pasek wypłaty ją pokazuje, przy niskim wynagrodzeniu',
      not_allowed: 'Miesiące z wyższym wynagrodzeniem',
    },
    mx_business_income: {
      title: 'Dochód z firmy',
      allowed: 'Honoraria i sprzedaż z CFDI',
      not_allowed: 'Dochód w ramach RESICO, który ma własne zeznanie',
    },
    ph_donations_full: {
      title: 'Darowizny liczone w całości',
      allowed:
        'Priorytetowe projekty rządu\nAkredytowane organizacje pozarządowe, których certyfikat to potwierdza',
      not_allowed: 'Inne darowizny dla akredytowanych organizacji charytatywnych',
    },
    es_disabled_family: {
      title: 'Niepełnosprawność w rodzinie',
      allowed:
        'Każde dziecko lub rodzic z zaświadczeniem, gdy pracujesz lub pobierasz zasiłek\nPo połowie na dzieci, które odliczają oboje rodzice\nWypłacana nawet wtedy, gdy nie masz podatku do zapłaty',
    },
    us_scholarship: {
      title: 'Darowizny na stypendia szkolne',
      allowed: 'Gotówka dla organizacji stypendialnej z listy Twojego stanu',
      not_allowed:
        'Darowizny w stanie, który nie przystąpił\nTa sama darowizna odliczona jako darowizna\nTo, co zwraca już ulga stanowa',
    },
    id_borne: {
      title: 'Podatek płacony przez państwo',
      allowed:
        'Wynagrodzenie do 10 mln Rp miesięcznie w objętych branżach\nPracodawca dolicza go do wynagrodzenia',
    },
    kr_insurance_disabled: {
      title: 'Ubezpieczenie dla osób z niepełnosprawnością',
      allowed: 'Polisa tylko dla osób z niepełnosprawnością, dla Ciebie lub osoby na utrzymaniu',
      not_allowed: 'Ta sama składka policzona wyżej',
    },
    kr_religious: {
      title: 'Darowizny religijne',
      allowed: 'Kościoły, świątynie i inne organizacje religijne',
      not_allowed: 'Ofiary bez pokwitowania',
    },
    se_rental_income: {
      title: 'Czynsz',
      allowed:
        'Czynsz za własny dom lub domek wakacyjny: 40 000 kr i jedna piąta czynszu pozostają nieopodatkowane',
      not_allowed:
        'Mieszkanie spółdzielcze, gdzie zamiast jednej piątej liczy się miesięczna opłata',
    },
    ie_widowed_parent: {
      title: 'Ulga dla owdowiałego rodzica',
      allowed: 'Rodzic z dzieckiem w domu, w pięciu latach po śmierci małżonka',
    },
    it_pay_bonus: {
      title: 'Premie przy niższych zarobkach',
      allowed:
        'Pracownicy, którzy nie dostali tych premii w pensji\nWypłata także wtedy, gdy nie masz podatku do zapłaty',
    },
    de_alimony: {
      title: 'Alimenty dla byłego małżonka',
      allowed:
        'Alimenty, za jego zgodą na Anlage U\nJego podstawowe ubezpieczenie zdrowotne dochodzi do tego, tu go nie liczymy',
      not_allowed: 'Alimenty na dziecko',
    },
    it_alimony: {
      title: 'Alimenty dla byłego małżonka',
      allowed: 'Regularne płatności ustalone przez sąd',
      not_allowed: 'Alimenty na dziecko\nJednorazowa kwota',
    },
    it_disabled_care: {
      title: 'Opieka przy niepełnosprawności',
      allowed:
        'Pielęgniarki, terapeuci, opiekunowie, lekarze rodzinni i leki, dla Ciebie lub bliskiej rodziny',
      not_allowed: 'Specjaliści i operacje: to koszty leczenia',
    },
    it_music: {
      title: 'Muzyka dzieci',
      allowed:
        'Konserwatoria, chóry, orkiestry dęte i zarejestrowane szkoły muzyczne, od 5 do 18 lat',
      not_allowed: 'Lekcje prywatne\nDochód powyżej 36 000 €',
    },
    it_agent: {
      title: 'Pośrednik nieruchomości',
      allowed: 'Prowizja za zakup głównego mieszkania',
      not_allowed: 'Mieszkanie wynajmowane lub drugie',
    },
    it_funeral: {
      title: 'Pogrzeb',
      allowed: 'Pogrzeb dowolnej osoby, do limitu na każdą',
      not_allowed: 'Grób kupiony z wyprzedzeniem',
    },
    it_aids: {
      title: 'Pomoce przy niepełnosprawności',
      allowed: 'Wózki inwalidzkie, windy oraz telefony lub komputery, które pomagają',
      not_allowed: 'Prace budowlane odliczane też jako remont',
    },
    ca_caregiver: {
      title: 'Kwota dla opiekuna',
      allowed: 'Dziecko z niepełnosprawnością lub dorosły krewny, który jest od Ciebie zależny',
    },
    any_business_income: {
      title: 'Dochód z firmy',
      allowed: 'Płatności klientów, sprzedaż i prowizje\nWszystko, co firma zarobiła w roku',
      not_allowed: 'Własne wynagrodzenie\nPożyczki i własne wpłacone pieniądze',
    },
    br_business_expense: {
      title: 'Koszty firmy',
      allowed: 'Czynsz, prąd, telefon, materiały i pracownicy potrzebni do Twojej pracy',
      not_allowed:
        'Paliwo, transport i parkowanie, chyba że jesteś przedstawicielem handlowym\nSprzęt i leasing\nWydatki prywatne',
    },
    fr_rental_expense: {
      title: 'Koszty najmu',
      allowed:
        'Naprawy, ulepszenia mieszkania, ubezpieczenie, podatek od nieruchomości i prowizje pośredników\nOdsetki od kredytu, o ile pokrywa je czynsz',
      not_allowed:
        'Odsetki ponad czynsz: poczekają na późniejszy czynsz\nBudowa lub rozbudowa\nSpłaty samego kredytu',
    },
    br_rental_expense: {
      title: 'Koszty najmu',
      allowed:
        'Zapłacony podatek od nieruchomości (IPTU) i opłaty dla wspólnoty\nProwizje pośredników, opłaty platformy i za pobieranie czynszu',
      not_allowed: 'Naprawy, ubezpieczenie i ulepszenia\nOdsetki i spłaty kredytu',
    },
    tr_business_income: {
      title: 'Dochód z firmy',
      allowed: 'Płatności klientów, sprzedaż i prowizje\nWszystko, co firma zarobiła w roku',
      not_allowed:
        'Własne wynagrodzenie\nDochód rozliczany metodą uproszczoną (basit usul)\nDochód z treści lub aplikacji wpływający na rachunek bankowy, z którego potrącane jest 15%',
    },
    tr_rental_expense: {
      title: 'Koszty najmu',
      allowed:
        'Naprawy, ubezpieczenie, podatek od nieruchomości i prowizje pośredników\nPrzez pięć lat 5% ceny zakupu jednego wynajmowanego mieszkania oraz czynsz, który płacisz za mieszkanie dla siebie, do wysokości otrzymanego czynszu',
      not_allowed: 'Odsetki od kredytu\nUlepszenia',
    },
    any_business_expense: {
      title: 'Koszty firmy',
      allowed: 'Koszty tylko na firmę\nOprogramowanie, materiały, reklama, dojazdy do klientów',
      not_allowed: 'Wydatki prywatne\nKary',
    },
    no_rental_income: {
      title: 'Dochód z najmu',
      allowed:
        'Czynsz z nieruchomości, w której nie mieszkasz\nKrótki najem własnego mieszkania lub domku wakacyjnego, poniżej 30 dni: wpisz 85% nadwyżki ponad 15 000 kr, bez kosztów',
      not_allowed:
        'Część własnego mieszkania wynajmowana na dłużej, gdy co najmniej połowę zajmujesz Ty: jest wolna od podatku',
    },
    any_rental_income: {
      title: 'Dochód z najmu',
      allowed: 'Czynsz otrzymany w roku',
      not_allowed: 'Kaucje zwrotne\nPieniądze ze sprzedaży nieruchomości',
    },
    vn_rental_income: {
      title: 'Dochód z najmu',
      allowed: 'Czynsz otrzymany w roku',
      not_allowed: 'Krótkie pobyty: liczą się jako działalność\nKaucje zwrotne',
    },
    cn_rental_income: {
      title: 'Dochód z najmu',
      allowed: 'Czynsz otrzymany w roku, minus zapłacone od niego podatki',
      not_allowed: 'Kaucje zwrotne\nPieniądze ze sprzedaży nieruchomości',
    },
    cn_repairs: {
      title: 'Naprawy tego, co wynajmujesz',
      allowed: 'Naprawy z fakturą, do 800 ¥ miesięcznie',
      not_allowed: 'Ulepszenia i meble',
    },
    ie_rental_expense: {
      title: 'Koszty najmu',
      allowed: 'Naprawy, ubezpieczenie, opłaty pośrednika i RTB oraz odsetki od kredytu',
      not_allowed: 'Local Property Tax\nSpłaty samego kredytu\nUlepszenia',
    },
    any_rental_expense: {
      title: 'Koszty najmu',
      allowed: 'Naprawy, ubezpieczenie, podatek od nieruchomości i prowizje pośredników',
      not_allowed: 'Spłaty kredytu, poza odsetkami tam, gdzie dozwolone\nUlepszenia',
    },
  },
};

export default pl;
