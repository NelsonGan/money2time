const de = {
  countries: {
    MY: 'Malaysia',
    SG: 'Singapur',
    ID: 'Indonesien',
    PH: 'Philippinen',
    TH: 'Thailand',
    VN: 'Vietnam',
    BN: 'Brunei Darussalam',
    IN: 'Indien',
    HK: 'Hongkong',
    TW: 'Taiwan',
    CN: 'China',
    JP: 'Japan',
    KR: 'Südkorea',
    AU: 'Australien',
    NZ: 'Neuseeland',
    GB: 'Vereinigtes Königreich',
    IE: 'Irland',
    US: 'Vereinigte Staaten',
    CA: 'Kanada',
    DE: 'Deutschland',
    FR: 'Frankreich',
    NL: 'Niederlande',
    ES: 'Spanien',
    IT: 'Italien',
    PT: 'Portugal',
    PL: 'Polen',
    SE: 'Schweden',
    NO: 'Norwegen',
    DK: 'Dänemark',
    TR: 'Türkei',
    UA: 'Ukraine',
    AE: 'Vereinigte Arabische Emirate',
    SA: 'Saudi-Arabien',
    BR: 'Brasilien',
    MX: 'Mexiko',
  },
  year_hint: 'Einkommen vom {{start}} bis {{end}}',
  estimated: 'Geschätzt',
  apart: 'Getrennt besteuert',
  nothing_title: '{{country}} erhebt keine Einkommensteuer auf Privatpersonen',
  nothing_body: 'Du musst nichts geltend machen oder einreichen.',
  non_resident:
    'Für nicht Ansässige gelten andere Steuerregeln. Meist sind diese Erleichterungen ausgeschlossen, daher gibt es nichts zu erfassen.',
  withheld: 'Einbehaltene Steuer ({{withheld}})',
  paid_yourself: 'Selbst gezahlte Steuer',
  bank_tax: 'Von der Bank einbehaltene oder selbst gezahlte Steuer',
  income_hint:
    'Unter „{{salary}}“ findest du in {{document}} dein Gehalt, unter „{{withheld}}“ die davon einbehaltene Steuer.',
  prefilled:
    'Aus {{count}} Gehaltseinträgen für {{year}} vorausgefüllt. Trage hier dein Bruttogehalt ein, das in {{document}} unter „{{salary}}“ steht.',
  add_paid: 'Trage die vom Gehalt einbehaltene Steuer ein, um deine Erstattung zu sehen.',
  statement_hint:
    'Kein Beleg nötig. Nimm die Angaben aus {{document}} oder deiner Jahresabrechnung.',
  other_income:
    'Zinsen, Dividenden, Lizenzgebühren und alle weiteren Einkünfte, die du zusammen mit deinem Gehalt angibst.',
  other_income_apart:
    'Lizenzgebühren, Auslandseinkünfte und alles, was mit deinem Gehalt versteuert wird. Lass Zinsen und Dividenden weg. Sie werden getrennt besteuert.',
  deductions: 'Abzüge',
  credits: 'Steuergutschriften',
  gives_income: '{{amount}} weniger zu versteuern',
  gives_tax: '{{amount}} weniger Steuern',
  amount_placeholder: 'z. B. Jahresabrechnung',
  disclaimer:
    'Nur Schätzungen nach den veröffentlichten Regeln von {{authority}}. Tax Relief reicht nichts für dich ein und ersetzt keine Steuerberatung.',
  summary_other: 'Gewerbe und Vermietung',
  summary_footer:
    'Schätzung von Money2Time. Vergleiche sie mit den Angaben aus {{document}} und deinen Jahresabrechnungen.',
  hk_provisional: 'Bereits geleistete Steuervorauszahlungen',
  hk_other_income:
    'Renten und sonstige Einkünfte, die wie dein Gehalt besteuert werden. Lass Zinsen, Dividenden und Aktiengewinne weg. Sie sind steuerfrei.',
  tw_other_income:
    'Der steuerpflichtige Teil deiner Rente und sonstige Einkünfte in deiner Steuererklärung, auch die deines Ehepartners. Bei Autoren- und Vortragshonoraren zählen 70 % des Teils über 180.000 NT$. Für Zinsen und Dividenden gibt es eigene Zeilen.',
  de_other_income:
    'Der steuerpflichtige Teil einer Rente (Besteuerungsanteil) abzüglich 102 €, Lizenzgebühren und ausländische Einkünfte. Lass Zinsen und Dividenden weg: Sie werden gesondert besteuert.',
  kr_other_income:
    'Gesetzliche Rente nach Abzug des Rentenfreibetrags (연금소득공제), Lizenzgebühren und sonstige Einkünfte, die mit deinem Gehalt versteuert werden. Lass Zinsen und Dividenden weg. Sie werden getrennt besteuert.',
  th_other_income:
    'Lizenzgebühren, Auslandseinkünfte und alles, was mit deinem Gehalt versteuert wird. Trage Renten beim Gehalt ein. Lass Zinsen und Dividenden weg. Sie werden getrennt besteuert.',
  pensions_income:
    'Renten, Auslandseinkünfte und alles, was mit deinem Gehalt versteuert wird. Lass Zinsen und Dividenden weg. Sie werden getrennt besteuert.',
  pt_other_income: 'Renten. Lass Zinsen und Dividenden weg: Sie werden getrennt besteuert.',
  pension_free_income:
    'Auslandseinkünfte und alles, was mit deinem Gehalt versteuert wird. Lass die steuerfreie staatliche Rente sowie getrennt besteuerte Zinsen und Dividenden weg.',
  tr_other_income:
    'Ausländische Einkünfte und alles, was mit deinem Gehalt besteuert wird, dazu die Hälfte deiner Dividenden, sobald diese Hälfte über einer Jahresgrenze liegt (400.000 ₺ im Jahr 2026). Lass eine staatliche Rente weg, die nicht besteuert wird, und Zinsen, die gesondert besteuert werden.',
  ua_income_abroad:
    'Einkünfte aus dem Ausland und alles andere, was wie dein Gehalt besteuert wird und bis zum 30. April angegeben werden muss. Lass eine staatliche Rente weg, die nicht besteuert wird, sowie Zinsen und Dividenden, die getrennt besteuert werden.',
  payment_dates: 'Falls du Steuern in Raten zahlst',
  other_dates: 'Weitere Termine',
  vn_rent_return: 'Erklärung für Mieteinnahmen (01/BĐS)',
  vn_employer: 'Dein Arbeitgeber übernimmt die Abrechnung',
  vn_business_return: 'Erklärung für Gewerbe (02/CNKD-TNCN-QTT)',
  cn_business_return: 'Erklärung für ein Unternehmen (经营所得 B表)',
  gb_register: 'Informiere HMRC, falls du letztes Jahr keine Erklärung abgegeben hast',
  instalment: 'Rate {{n}} von {{count}}',
  interim: 'Abschlagszahlung',
  th_half_year: 'Halbjahreserklärung (ภ.ง.ด.94)',
  gb_other_income:
    'Steuerpflichtige Renten, Sozialleistungen und sonstige Einkünfte in deiner Steuererklärung. Für Zinsen und Dividenden gibt es eigene Zeilen. Lass ISAs weg.',
  ie_other_income:
    'Auslandseinkünfte und sonstige Einkünfte in deiner Steuererklärung. Trage Betriebsrenten beim Gehalt ein. Für die staatliche Rente gibt es eine eigene Frage. Lass Guthabenzinsen weg. Mit der DIRT ist die Steuer darauf abgegolten.',
  us_other_income:
    'Renten, der steuerpflichtige Teil der Social Security, Arbeitslosengeld und sonstige Einkünfte in deiner Steuererklärung. Für Zinsen und Dividenden gibt es eigene Zeilen.',
  us_estimated: 'Geleistete Steuervorauszahlungen',
  au_other_income:
    'Zinsen, Dividenden samt Franking Credits, steuerpflichtige Renten und Sozialleistungen sowie der steuerpflichtige Teil der Veräußerungsgewinne.',
  ca_other_income:
    'Zinsen, Renten, die Hälfte deiner Veräußerungsgewinne und Dividenden in Höhe des steuerpflichtigen Betrags laut Bescheinigung.',
  fr_other_income:
    'Renten und erhaltener Unterhalt. Der Abzug von zehn Prozent auf Renten erfolgt automatisch. Lass Zinsen und Dividenden weg. Sie werden getrennt besteuert.',
  nl_other_income:
    'Gesetzliche und sonstige Renten, Sozialleistungen und erhaltener Partnerunterhalt; der Beitrag zur Krankenversicherung auf den Unterhalt zählt hier nicht. Lass Ersparnisse und Kapitalanlagen weg: Sie werden getrennt in Box 3 besteuert.',
  es_other_income:
    'Sonstige Einkünfte zum allgemeinen Tarif einschließlich des fiktiven Mietwerts einer Zweitwohnung. Trage Renten und Arbeitslosengeld beim Gehalt ein. Für Zinsen und Dividenden gibt es eine eigene Zeile.',
  id_other_income:
    'Lizenzgebühren, Einnahmen aus Fahrzeugvermietung, Auslandseinkünfte und sonstige Einkünfte in deiner Steuererklärung. Lass bereits abschließend besteuerte Einkünfte wie Bankzinsen und Dividenden weg.',
  ph_other_income:
    'Sonstige Einkünfte in deiner Steuererklärung. Lass Bankzinsen und Dividenden weg. Die Steuer darauf ist bereits abgegolten.',
  se_other_income:
    'Renten und sonstige Erwerbseinkünfte in deiner Steuererklärung. Für Kranken- und Elterngeld gibt es eine eigene Frage, für Zinsen und Dividenden eine eigene Zeile.',
  no_other_income:
    'Renten von Nav oder einem Arbeitgeber. Leistungen bei Behinderung und AAP gehören zum Gehalt. Zinsen und Dividenden haben eigene Zeilen. Die Vermögensteuer wird hier nicht berechnet.',
  dk_other_income:
    'Renten, Sozialleistungen, SU und sonstige Einkünfte ohne AM-bidrag. Für Zinsen, Dividenden und Gewinne gibt es eigene Zeilen.',
  br_other_income:
    'Renten und sonstige steuerpflichtige Einkünfte ohne 13. Monatsgehalt, Gewinnbeteiligungen und Dividenden. Diese werden getrennt besteuert. Bei über 600.000 R$ im Jahr einschließlich Dividenden kann eine Mindeststeuer anfallen, die hier nicht berechnet wird.',
  mx_other_income:
    'Realzinsen laut Jahresabrechnung deiner Bank und sonstige Einkünfte in deiner Steuererklärung. Von einer Rente zählt nur der Teil über 15 UMA täglich, also rund 53.500 $ monatlich. Für Dividenden gibt es eine eigene Zeile.',
  in_other_income:
    'Zinsen, Dividenden und eine Hinterbliebenenrente abzüglich eines Drittels davon, bis zu 25.000 ₹ (15.000 ₹ im alten System). Eine Betriebsrente gehört zum Gehalt. Lass Veräußerungsgewinne, Lotteriegewinne und Kryptowährungen weg.',
  cn_other_income:
    'Der steuerpflichtige Anteil von Autorenhonoraren (56 %) und Lizenzgebühren (80 %). Hast du nur „Vermietung“ ausgewählt, wähle auch „Gewerbe oder Freiberuf“ mit „Dienstleistungshonorare“: Erst dann zählen deine Abzüge. Lass Zinsen und Dividenden weg. Sie werden an der Quelle besteuert.',
  nz_other_income:
    'NZ Super, Zinsen, Dividenden samt Imputation Credits und Honorare aus Auftragsarbeit. Lass Einkünfte aus PIE und KiwiSaver weg. Sie werden getrennt besteuert.',
  jp_other_income:
    'Gesetzliche Renten nach ihrem eigenen Abzug (公的年金等控除) und abzüglich weiterer 100.000 ¥, wenn du auch Gehalt hast, dazu Lizenzgebühren und sonstige Einkünfte, die mit deinem Gehalt besteuert werden. Lass Zinsen und Dividenden weg: Sie werden gesondert besteuert.',
  section: {
    donations: 'Spenden',
  },
  section_note: {
    donations: 'Bewahre für jede Spende die offizielle Spendenbescheinigung auf.',
  },
  rules: {
    off_income: 'Wird vor der Besteuerung von deinem Einkommen abgezogen.',
    part_off_income: 'Davon werden {{percent}} vor der Besteuerung von deinem Einkommen abgezogen.',
    scale_off_income:
      'Wird nach amtlicher Tabelle vor der Besteuerung von deinem Einkommen abgezogen.',
    off_tax: 'Wird direkt von deiner Steuer abgezogen.',
    no_cash: 'Zählt nur bei Zahlung per Karte oder Überweisung.',
    part_off_tax: 'Davon werden {{percent}} von deiner Steuer abgezogen.',
    scale_off_tax: 'Wird nach amtlicher Tabelle von deiner Steuer abgezogen.',
    per_day: '{{amount}} pro Tag.',
    per_hour: '{{amount}} pro Stunde.',
    per_km: '{{amount}} pro Kilometer.',
    per_mile: '{{amount}} pro Meile.',
    refundable: 'Wird auch ausgezahlt, wenn du keine Steuer schuldest.',
    above: 'Nur der Teil über {{amount}} zählt.',
    above_share: 'Nur der Teil über {{percent}} deines Einkommens zählt.',
    above_lower:
      'Nur der Teil über {{amount}} oder über {{percent}} deines Einkommens zählt. Es gilt die niedrigere Grenze.',
    above_formula: 'Nur der Teil über einer einkommensabhängigen Grenze zählt.',
    up_to_share: 'Bis zu {{percent}} deines Einkommens.',
    follows_income: 'Die Grenze richtet sich nach deinem Einkommen.',
    shares: 'Gemeinsamer Höchstbetrag mit {{name}}.',
    each_child: 'Für jedes Kind gilt eine eigene Grenze. Lass den Teil darüber weg.',
    each_person: 'Für jede Person gilt eine eigene Grenze. Lass den Teil darüber weg.',
    beats:
      'Spart erst Steuern, wenn solche Kosten zusammen die Pauschale von {{amount}} übersteigen.',
    estimated: 'Wird anhand deines Gehalts geschätzt, bis du den tatsächlichen Betrag einträgst.',
    both: 'Rechne deinen Betrag und den deines Ehepartners zusammen.',
    group: 'Hier gilt eine gemeinsame Grenze von {{cap}}.',
    on_return: 'In der Steuererklärung: {{name}}',
    cn_repairs: 'Wird vor der Besteuerung von der Miete abgezogen.',
    gb_pension:
      'Dein Anbieter beantragt die Erstattung zum Basissatz und schreibt sie dir gut. Was du über diesen Satz hinaus zahlst, bekommst du hier zurück.',
    gb_gift_aid:
      'Die Organisation beantragt die Erstattung zum Basissatz und schlägt sie der Spende zu. Was du über diesen Satz hinaus zahlst, bekommst du hier zurück.',
    ca_credit: 'Mindert deine Steuer zum jeweils niedrigsten Steuersatz von Bund und Provinz.',
    fr_real_costs:
      'Ersetzt den pauschalen Abzug von zehn Prozent deines Gehalts, wenn die Kosten höher sind.',
    pt_union: 'Wird in doppelter Höhe von deinem Einkommen abgezogen.',
    pt_self_social:
      'Der Teil über einem Zehntel deiner Einnahmen wird von deinen betrieblichen Einkünften abgezogen.',
    se_on_invoice:
      'Schon von der Rechnung abgezogen. Deine Erstattung bleibt gleich. Die Jahresgrenze gilt trotzdem.',
    dk_local:
      'Mindert das Einkommen, auf das du Gemeinde- und Kirchensteuer zahlst. Du sparst etwa ein Viertel des Betrags.',
    dk_interest:
      'Mindert das Einkommen, auf das du Gemeinde- und Kirchensteuer zahlst. Dazu kommt eine kleine Steuergutschrift bis zu einer Jahresgrenze.',
    ph_payroll:
      'Dein Arbeitgeber hat den Betrag schon aus deinem steuerpflichtigen Gehalt herausgerechnet.',
    br_full_tax:
      'Wird im vollständigen Modell von deiner Steuer abgezogen, wenn deine Abzüge insgesamt die Pauschale von zwanzig Prozent übersteigen.',
    br_full:
      'Zählt im vollständigen Modell, wenn deine Abzüge insgesamt die Pauschale von zwanzig Prozent übersteigen.',
    in_old: 'Zählt nur im alten Steuersystem. Das günstigere der beiden Systeme wird angewendet.',
    in_rent:
      'Nur im alten Steuersystem zählt der Teil der Miete über einem Zehntel deines Gehalts, bis zum Höchstbetrag.',
    de_riester:
      'Der Sonderausgabenabzug gilt, wenn du dadurch mehr sparst als durch die staatlichen Zulagen. Diese werden dann der Steuer hinzugerechnet.',
  },
  extras: {
    surcharge: 'Zuschlag',
    local: 'Kommunale Einkommensteuer',
    church: 'Kirchensteuer',
    social: 'Sozialabgaben',
    hk_property: 'Immobiliensteuer',
    hk_profits: 'Gewinnsteuer',
    business_tax: 'Steuer auf Gewerbeeinkünfte',
    rental_tax: 'Steuer auf Mieteinnahmen',
    jp_surtax: 'Wiederaufbauzuschlag',
    tw_dividends: '28 % Steuer auf Dividenden',
    gb_class4: 'National Insurance der Klasse 4',
    gb_child_benefit: 'Abgabe auf Child Benefit',
    gb_gift_aid: 'Nachzuzahlende Steuer für Gift Aid',
    ie_usc: 'Universal Social Charge',
    ie_prsi: 'PRSI',
    us_self_employment: 'Self-Employment Tax',
    us_medicare: 'Medicare-Zusatzsteuer & Kapitalertragsteuer',
    au_medicare: 'Medicare levy',
    au_surcharge: 'Medicare levy surcharge',
    au_study_loan: 'Rückzahlung des Studienkredits',
    ca_provincial: 'Provinzsteuer',
    ca_health_premium: 'Ontario Health Premium',
    ca_cpp: 'CPP auf Gewerbeeinkünfte',
    de_child_benefit: 'Hinzurechnung des Kindergelds',
    de_trade_tax: 'Gewerbesteuer',
    fr_high_income: 'Abgabe auf hohe Einkommen',
    nl_adjustment: 'Begrenzter Abzug beim Spitzensteuersatz',
    nl_health: 'Krankenversicherungsbeitrag (Zvw)',
    it_region: 'Regionaler Zuschlag',
    it_town: 'Kommunaler Zuschlag',
    pl_solidarity: 'Solidaritätsabgabe',
    se_pension_fee: 'Allgemeiner Rentenbeitrag',
    se_fees: 'Bestattungs-, Kirchen- und Rundfunkgebühren',
    se_house_fee: 'Immobilienabgabe',
    se_pension_tax: 'Lohnabgabe auf Altersvorsorge',
    se_capital: 'Steuer auf Kapitaleinkünfte',
    no_bracket: 'Stufensteuer',
    no_insurance: 'Sozialversicherung',
    dk_am: 'AM-bidrag',
    dk_shares: 'Steuer auf Dividenden & Gewinne',
    ua_levy: 'Militärabgabe',
    ua_other_income: 'Steuer auf sonstige Einkünfte',
    in_cess: 'Gesundheits- und Bildungsabgabe',
    cn_bonus: 'Steuer auf den Jahresendbonus',
    nz_acc: 'ACC earners’ levy',
    jp_surtax_defence: 'Wiederaufbau- und Verteidigungszuschlag',
    de_riester: 'Hinzurechnung der Riester-Zulagen',
    se_invoices: 'Rückzahlung für RUT, ROT & grüne Technik',
    ca_oas: 'Rückzahlung der Old Age Security',
  },
  filing: {
    form: '{{form}}',
    sign_in: 'Melde dich mit {{login}} bei {{portal}} an.',
    open: 'Öffne {{form}} für {{year}}.',
    check_pay:
      'Vergleiche die vorausgefüllten Angaben zu Gehalt und Steuer mit denen in {{document}}.',
    add_income:
      'Ergänze deine Einkünfte aus Gewerbe, Vermietung oder anderen Quellen und die zugehörigen Kosten.',
    claims: 'Übertrage alle Ansprüche aus der Zusammenfassung unten.',
    submit:
      'Vergleiche das Ergebnis mit deiner Schätzung hier und reiche die Erklärung bis {{date}} ein.',
    pay: 'Zahle den Restbetrag bis {{date}}. Eine Erstattung geht auf dein Bankkonto.',
    pay_bill: 'Warte auf den Steuerbescheid und zahle bis zum angegebenen Termin.',
    refund: 'Die Erstattung geht auf dein Bankkonto.',
    keep: 'Speichere die Bestätigung und markiere diese Erklärung als eingereicht.',
    kr_data:
      'Rufe ab dem 15. Januar die Daten zum Jahresausgleich (연말정산 간소화) auf Hometax ab.',
    kr_add: 'Ergänze fehlende Belege, etwa für Brillen, Miete oder Spenden.',
    kr_employer:
      'Gib die Daten und das Formular für deine Abzüge fristgerecht bei deinem Arbeitgeber ab. Er legt den Termin fest.',
    kr_result: 'Mit deinem Februargehalt erhältst du die Erstattung oder zahlst den Restbetrag.',
    kr_missed:
      'Etwas vergessen? Mach es in der Steuererklärung im Mai oder innerhalb von fünf Jahren geltend.',
    us_open: 'Öffne IRS Free File oder deine Steuersoftware und beginne mit {{form}} für {{year}}.',
    us_state: 'Die meisten Bundesstaaten haben eine eigene Steuererklärung. Reiche auch diese ein.',
    ca_open:
      'Beginne in der Software für {{portal}} mit {{form}} für {{year}} und lass die Daten deiner Bescheinigungen aus {{login}} übernehmen.',
    ca_quebec:
      'Reiche bis zum selben Tag auch die eigene Steuererklärung für Québec (TP-1) bei Revenu Québec ein.',
    it_payroll:
      'Ab Juli zahlt dein Arbeitgeber die Erstattung mit dem Gehalt aus oder behält den fälligen Betrag ein.',
    pt_invoices: 'Prüfe deine Rechnungen bis Ende Februar in e-Fatura.',
    ph_substituted:
      'Hattest du das ganze Jahr nur einen Arbeitgeber, den richtigen Steuerabzug und keine weiteren Einkünfte? Gilt das auch für deinen Ehepartner? Dann gilt {{document}} vom Arbeitgeber als Steuererklärung. Du musst nichts weiter einreichen.',
    ph_open: 'Öffne {{form}} im Programmpaket {{portal}} und trage {{login}} ein.',
    br_parts:
      'Mehr als 100 R$ zu zahlen? Das geht in bis zu 8 Monatsraten, mit Zinsen ab der zweiten.',
    ph_half: 'Mehr als 2.000 ₱ zu zahlen? Mit der Hälfte kannst du bis zum 15. Oktober warten.',
    gb_no_return:
      'Mit reinem Gehalt brauchst du womöglich keine Erklärung: Fordere Berufsauslagen und die Rentenentlastung online an, bis zu vier Jahre rückwirkend.',
    gb_digital:
      'Bei mehr als {{limit}} im Jahr aus Gewerbe und Vermietung vor Kosten nutze Software für Making Tax Digital: Die Meldungen sind bis zum 7. August, 7. November, 7. Februar und 7. Mai fällig.',
    nz_acc:
      'ACC stellt die Beiträge für dein Unternehmen selbst in Rechnung: Sie sind hier nicht eingerechnet.',
    id_rent:
      'Die 10 % auf Mieteinnahmen sind bis zum 15. des Monats nach dem Erhalt fällig, außer ein Unternehmen, das von dir mietet, hat sie einbehalten.',
    vn_vat:
      'Über 1 Mrd. ₫ im Jahr schuldet ein Unternehmen oder eine Vermietung auch Mehrwertsteuer, die hier nicht eingerechnet ist.',
    cn_rent_monthly:
      'Mieteinnahmen gehören nicht in diese Erklärung: Gib sie innerhalb von 15 Tagen nach jedem Monat an.',
    tr_payroll:
      'Reiche Nachweise über Versicherungen und Gewerkschaftsbeiträge sowie das Gutachten zur Behinderung bei deinem Arbeitgeber ein. Er berücksichtigt sie jeden Monat bei der Gehaltsabrechnung.',
    tr_no_return:
      'Bei nur einem Arbeitgeber und ohne Mieteinnahmen oder Gewerbe musst du keine Erklärung abgeben. Mit der Lohnsteuer ist deine Steuer abgegolten.',
    ua_single_quarterly:
      'Die Erklärung zur Einheitssteuer (Декларація платника єдиного податку) gibst du gesondert ab: innerhalb von 40 Tagen nach jedem Quartal, die letzte bis {{single}}.',
    ua_single_yearly:
      'Die Erklärung zur Einheitssteuer (Декларація платника єдиного податку) gibst du gesondert ab: einmal im Jahr, bis {{single}}.',
    nz_automatic:
      'Inland Revenue berechnet deine Steuer ab Ende Mai automatisch. Prüfe das Ergebnis in {{portal}}.',
    nz_other_costs:
      'Ergänze in dieser Berechnung die Kosten für Einkommensschutz, Steuerberatung oder Kapitalanlagen.',
    nz_separate:
      'Mach Spenden und Kinderbetreuung in {{portal}} gesondert geltend. Die Erstattung erfolgt separat für bis zu vier Jahre rückwirkend.',
  },
  checklist: {
    document: '{{document}} für {{year}} von jedem Arbeitgeber.',
    statements: 'Jahresabrechnungen für Versicherungen, Altersvorsorge und Darlehen.',
    receipts: 'Belege und Rechnungen für alles, was du geltend machst.',
    business: 'Betriebliche Einnahmen und Ausgaben mit den zugehörigen Rechnungen.',
    rental: 'Mieteinnahmen und Belege für die Kosten der Immobilie.',
    investments: 'Jahresbescheinigungen über Zinsen und Dividenden.',
    keep: 'Bewahre Belege und Unterlagen {{years}} Jahre lang auf.',
  },
  questions: {
    resident: {
      title: 'Hast du den Großteil von {{year}} dort gelebt?',
      info: 'Wer mindestens ein halbes Jahr dort lebt, ist meist steuerlich ansässig.',
    },
    marital: {
      title: 'Familienstand',
    },
    disabled: {
      title: 'Hast du eine amtlich anerkannte Behinderung?',
    },
    incomeTypes: {
      title: 'Wie verdienst du Geld?',
    },
    children: {
      title: 'Kinder, die du unterstützt',
    },
    hk_spouse: {
      title: 'Dein Ehepartner',
      info: 'Den Ehegattenfreibetrag gibt es, wenn dein Ehepartner kein Gehalt bezieht oder ihr gemeinsam veranlagt werdet. Gemeinsam zahlt ihr nie mehr. Ist die getrennte Veranlagung günstiger, stellt das IRD zwei Bescheide aus.',
      options: {
        none: 'Kein Gehalt',
        separate: 'Getrennte Veranlagung',
        joint: 'Gemeinsame Veranlagung',
      },
    },
    hk_home: {
      title: 'Dein Zuhause',
      info: 'Die Miete zählt bei einem abgestempelten Mietvertrag, wenn keiner von euch Wohneigentum in Hongkong hat.',
      options: {
        rent: 'Ich wohne zur Miete',
        loan: 'Ich zahle einen Immobilienkredit ab',
        neither: 'Weder noch',
      },
    },
    hk_sole_carer: {
      title: 'Betreust du die Kinder überwiegend allein?',
      info: 'Das gilt nicht, wenn ihr im betreffenden Jahr auch nur zeitweise verheiratet wart und zusammengelebt habt.',
    },
    hk_home_with_child: {
      title: 'Lebt ein Kind bei dir, das am oder nach dem 25. Oktober 2023 geboren wurde?',
      info: 'Mindestens sechs Monate im Jahr. Dadurch steigt der Höchstbetrag für Miete oder Darlehenszinsen.',
    },
    hk_dependants: {
      title: 'Angehörige, die du unterstützt',
      info: 'Eltern und Großeltern von euch beiden, die in Hongkong leben und die sonst niemand geltend macht. Wohnen sie nicht bei dir, musst du ihnen im Jahr mindestens 12.000 HK$ gegeben haben.',
    },
    hk_insurance: {
      title: 'Freiwillige Krankenversicherung (VHIS)',
      info: 'Du, dein Ehepartner, Kinder, Eltern, Großeltern und Geschwister in einem zertifizierten Tarif, den du oder dein Ehepartner abgeschlossen habt.',
    },
    vn_region: {
      title: 'Mindestlohnregion deines Arbeitsorts',
      info: 'Sie bestimmt, auf welchen Teil deines Gehalts du Beiträge zur Arbeitslosenversicherung zahlst. Großstädte gehören meist zur Region I.',
    },
    vn_dependants: {
      title: 'Personen, für die du aufkommst',
      info: 'Kinder unter 18 oder in Ausbildung mit geringem Einkommen. Ehepartner oder Eltern mit geringem Einkommen, die das Erwerbsalter überschritten haben oder arbeitsunfähig sind. Nach der Registrierung zählt jede Person nur bei einem Steuerpflichtigen.',
    },
    kr_spouse: {
      title: 'Verdient dein Ehepartner wenig oder nichts?',
      info: 'Jahreseinkommen bis 1 Mio. ₩ oder Arbeitslohn bis 5 Mio. ₩. Ab 2027 gelten 3 Mio. ₩ bzw. 7,5 Mio. ₩.',
    },
    kr_newly_wed: {
      title: 'Habt ihr eure Ehe {{year}} eintragen lassen?',
    },
    kr_woman: {
      title:
        'Bist du als Frau verheiratet oder führst du einen Haushalt mit unterhaltsberechtigten Angehörigen?',
      info: 'Bei einem Einkommen bis 30 Mio. ₩ gibt es dafür einen kleinen zusätzlichen Abzug.',
    },
    kr_expense_rate: {
      title: 'Einfacher Kostensatz für deinen Tätigkeitsschlüssel',
      info: 'Der Satz 단순경비율, den Hometax für deinen Schlüssel anzeigt; 64,1 % für sonstige persönliche Dienstleistungen. Er gilt bei Einnahmen unter 36 Mio. ₩ im Vorjahr oder im ersten Jahr unter 75 Mio. ₩: Gib sonst 0 ein und ergänze deine tatsächlichen Kosten. Ohne Gehalt zählen Spenden an gemeinnützige Organisationen als solche Kosten.',
    },
    kr_small_firm: {
      title: 'Steuererleichterung für Beschäftigte kleiner Unternehmen',
      info: 'Nur wenn du sie über deinen Arbeitgeber beantragt hast. Junge Beschäftigte waren beim Eintritt 15-34 Jahre alt. Sonstige sind mindestens 60, haben eine Behinderung oder sind nach einer Berufspause zurückgekehrt. Ab 2027 erhalten Sonstige in manchen Regionen bis zu 90 %, hier nicht eingerechnet.',
      options: {
        none: 'Keine',
        youth: 'Junge Beschäftigte (90 %)',
        other: 'Sonstige (70 %)',
      },
    },
    kr_children: {
      title: 'Kinder, die du unterstützt',
      info: 'Bis einschließlich 20 Jahre mit geringem Einkommen. Bei einer Behinderung zählt das Kind in jedem Alter.',
    },
    kr_dependants: {
      title: 'Weitere Personen, die du unterstützt',
      info: 'Angehörige mit geringem Einkommen, die sonst niemand geltend macht.',
    },
    kr_home: {
      title: 'Dein Zuhause',
      info: 'Miete, Kautionsdarlehen und Bausparen zählen nur, wenn am 31. Dezember niemand in deinem Haushalt Wohneigentum hat.',
      options: {
        rent: 'Monatsmiete',
        jeonse: 'Jeonse mit Darlehen',
        free: 'Weder Wohneigentum noch Miete oder Darlehen',
        own: 'Wohneigentum mit Hypothek',
        paid: 'Wohneigentum ohne Hypothek',
      },
    },
    kr_mortgage_kind: {
      title: 'Dein Hypothekendarlehen',
      options: {
        both: 'Ab 15 Jahren, Festzins und laufende Tilgung',
        one: 'Ab 15 Jahren, eines von beidem',
        neither: 'Ab 15 Jahren, keines von beidem',
        short: '10-15 Jahre, Festzins oder laufende Tilgung',
      },
    },
    th_spouse: {
      title: 'Dein Ehepartner',
      info: 'Bei gemeinsamer Abgabe gilt ein Tarif für beide Einkommen zusammen. Verdient ihr beide, ist das selten günstiger.',
      options: {
        none: 'Kein Einkommen',
        separate: 'Gibt getrennt ab',
        joint: 'Hat Einkommen, gibt mit mir ab',
      },
    },
    th_senior: {
      title: 'Bist du mindestens 65 oder hast du einen Behindertenausweis?',
    },
    th_spouse_senior: {
      title: 'Ist dein Ehepartner mindestens 65 oder besitzt er einen Behindertenausweis?',
    },
    th_trade: {
      title: 'In welcher Branche bist du tätig?',
      info: 'In den meisten Branchen kannst du ohne Belege eine Kostenpauschale abziehen. Sind deine tatsächlichen Kosten höher, zählen diese. Das gilt nicht für freiberufliche Honorare: Davon wird die Hälfte abgezogen, zusammen mit dem Gehalt höchstens 100.000 ฿.',
      options: {
        shop: 'Handel, Gastronomie oder Transport',
        freelance: 'Freiberufliche Honorare oder Provision',
        profession: 'Recht, Ingenieurwesen oder Buchhaltung',
        medicine: 'Medizin oder bildende Kunst',
        other: 'Etwas anderes',
      },
    },
    th_children: {
      title: 'Kinder, die du unterstützt',
      info: 'Unter 20 oder bis einschließlich 25 im Studium, mit einem Einkommen unter 30.000 Baht. Zähle für die Reihenfolge alle je geborenen Kinder mit.',
    },
    th_dependants: {
      title: 'Weitere Personen, die du unterstützt',
      info: 'Eltern ab 60 mit einem Einkommen bis 30.000 Baht. Nur ein Kind darf sie geltend machen. Schwiegereltern zählen, wenn dein Ehepartner kein Einkommen hat.',
    },
    jp_age: {
      title: 'Dein Alter am 31. Dezember',
    },
    jp_spouse_pay: {
      title: 'Jahresgehalt deines Ehepartners',
      info: 'Vor Steuern, bei keinem Gehalt 0. Über 1,69 Mio. ¥ sinkt der Abzug, ab 2,07 Mio. ¥ entfällt er.',
    },
    jp_spouse_70: {
      title: 'Ist dein Ehepartner mindestens 70?',
    },
    jp_blue: {
      title: 'Wie führst du Buch?',
      info: 'Für die blaue Steuererklärung brauchst du bis zum 15. März des Jahres die Genehmigung des Finanzamts. Bei Mieteinnahmen aus weniger als etwa zehn Zimmern oder fünf Häusern wähle die einfache Buchführung. Ab 2027 bringt die einfache Buchführung nichts mehr, wenn dein Unternehmen zwei Jahre zuvor über 10 Mio. ¥ eingenommen hat.',
      options: {
        white: 'Weiße Steuererklärung',
        simple: 'Blau, einfache Buchführung',
        books: 'Blau, doppelte Buchführung',
        full: 'Blau, doppelte Buchführung und e-Tax',
        ebooks: 'Blau, zugelassene elektronische Buchführung und e-Tax',
      },
    },
    jp_pension: {
      title: 'Dein Rentenversicherungsstatus',
      info: 'Davon hängt ab, wie viel du in iDeCo einzahlen darfst.',
      options: {
        employee: 'Angestellt',
        companyPension: 'Angestellt mit Betriebsrente',
        civilServant: 'Verbeamtet',
        selfEmployed: 'Selbstständig',
        spouse: 'Unterhaltsberechtigter Ehepartner',
      },
    },
    jp_family: {
      title: 'Angehörige, die du unterstützt, nach Alter',
      info: 'Angehörige mit einem Einkommen bis 620.000 ¥ (Gehalt bis 1,36 Mio. ¥) am 31. Dezember. Dein Ehepartner zählt nicht mit.',
    },
    jp_student_pay: {
      title: 'Gehalt eines Kindes von 19-22 Jahren, das mehr verdient',
      info: 'Bis 1,59 Mio. ¥ zählt der volle Betrag, bis 1,97 Mio. ¥ noch ein geringerer. Lass 0 stehen, wenn das nicht zutrifft.',
    },
    jp_disability: {
      title: 'Behinderungen bei dir und deiner Familie insgesamt',
    },
    jp_widow: {
      title: 'Bist du eine verwitwete oder geschiedene Frau ohne Partner?',
      info: 'Nach einer Scheidung nur, wenn du jemanden unterstützt.',
    },
    jp_working_student: {
      title: 'Arbeitest du neben dem Studium?',
    },
    jp_home_loan: {
      title: 'Erhältst du die Steuergutschrift für Wohnungsdarlehen?',
      info: 'Für ein Darlehen mit mindestens zehn Jahren Laufzeit für dein selbst bewohntes Eigenheim. Der Einzug darf höchstens zehn Jahre zurückliegen, in manchen Fällen 13.',
      options: {
        none: 'Nein',
        since2022: 'Einzug ab 2022',
        before2022: 'Einzug bis 2021',
      },
    },
    jp_loan_limit: {
      title: 'Darlehenshöchstbetrag für dein Eigenheim',
      info: 'Er steht auf deiner Bescheinigung zur Steuergutschrift. Bei Einzug 2026 gelten 45 Mio. ¥ für einen zertifizierten Neubau, 35 Mio. ¥ für ZEH und 20 Mio. ¥ bei Einhaltung des Energiestandards. Für junge Familien gilt mehr.',
    },
    tw_married: {
      title: 'Bist du verheiratet?',
      info: 'Paare geben eine gemeinsame Erklärung ab. Beide Einkommen werden auf die günstigste Art zusammengerechnet.',
    },
    tw_cost_rate: {
      title: 'Kostensatz deiner freiberuflichen Tätigkeit',
      info: 'Ohne Buchführung gilt eine Kostenpauschale von 20 % für Programmierer und die meisten Vermittler, 26 % für Versicherungsvertreter, 30 % für Anwälte, 35 % für Buchhalter und 45 % für darstellende Künstler. Höhere tatsächliche Kosten werden berücksichtigt. Für einen kleinen Laden trägst du den vom Finanzamt festgesetzten Gewinn unter sonstige Einkünfte ein.',
    },
    tw_seniors: {
      title: 'Wie viele von euch sind mindestens 70?',
      info: 'Du und dein Ehepartner. Eltern und Großeltern werden weiter unten gezählt.',
    },
    tw_rents: {
      title: 'Wohnst du zur Miete?',
      info: 'Der Haushalt darf kein Eigenheim besitzen, außer du mietest für Arbeit, Studium oder Behandlung anderswo. Die Miete zählt nicht mehr, sobald Einkommen mit 20 % oder Dividenden mit 28 % besteuert werden.',
    },
    tw_dependants: {
      title: 'Weitere Haushaltsmitglieder',
      info: 'Eltern ab 60 und Geschwister, die minderjährig, in Ausbildung oder arbeitsunfähig sind.',
    },
    gb_scotland: {
      title: 'Liegt dein Hauptwohnsitz in Schottland?',
    },
    gb_marriage: {
      title: 'Marriage Allowance',
      info: 'Wer weniger verdient und höchstens 12.570 £ Einkommen hat, kann 1.260 £ des Freibetrags auf den Ehepartner oder eingetragenen Lebenspartner übertragen, wenn dieser den Basissatz zahlt.',
      options: {
        none: 'Nicht genutzt',
        get: 'Ich erhalte den Freibetrag',
        give: 'Ich übertrage den Freibetrag',
      },
    },
    gb_blind: {
      title: 'Bist du als hochgradig sehbehindert registriert?',
      info: 'Wähle in Schottland und Nordirland Ja, wenn du keine Arbeit ausüben kannst, für die man sehen muss.',
    },
    gb_pensioner: {
      title: 'Hattest du am 6. April {{year}} das gesetzliche Rentenalter überschritten?',
    },
    gb_child_benefit: {
      title: 'Kinder, für die du Child Benefit erhältst',
    },
    gb_higher_earner: {
      title: 'Verdienst du mehr als dein Partner?',
      info: 'Bei einem Einkommen über 60.000 £ zahlt der besser verdienende Partner einen Teil des Child Benefit zurück. Wähle Ja, wenn du allein lebst.',
    },
    age: {
      title: 'Dein Alter Ende {{year}}',
    },
    ie_status: {
      title: 'Wie wirst du veranlagt?',
      info: 'Ehepaare und eingetragene Lebenspartner werden meist mit beiden Einkommen zusammen veranlagt.',
      options: {
        single: 'Ledig',
        joint: 'Gemeinsam mit meinem Ehepartner',
        widowed: 'Verwitwet',
      },
    },
    ie_landlord: {
      title: 'Erhältst du Rental Income Relief?',
      info: 'Für beim RTB registrierte Mietobjekte, die du vier Jahre lang weitervermietest.',
    },
    ie_side_income: {
      title:
        'Verdienst du neben deinem Gehalt mehr als 5.000 € nach Kosten oder 30.000 € vor Kosten?',
      info: 'Dann gibst du das Form 11 ab. Darunter erhebt Revenue die Steuer über deine Steuergutschriften.',
    },
    ie_spouse_welfare: {
      title: 'Staatliche Rente oder andere steuerpflichtige Sozialleistungen deines Ehepartners',
    },
    ie_spouse_card: {
      title: 'Ist dein Ehepartner mindestens 70 oder hat er eine uneingeschränkte Medical Card?',
    },
    ie_medical_card: {
      title: 'Hast du eine uneingeschränkte Medical Card?',
      info: 'Bei einem Einkommen bis 60.000 € sinkt dadurch die USC.',
    },
    ie_home_carer: {
      title: 'Betreut einer von euch jemanden zu Hause?',
      info: 'Ein Kind, eine Person ab 65 oder eine erwerbsunfähige Person, ausgenommen der Ehepartner. Die betreuende Person verdient wenig.',
    },
    ie_single_parent: {
      title: 'Erziehst du ein Kind allein?',
      info: 'Das Kind lebt mehr als die Hälfte des Jahres bei dir und du lebst ohne Partner.',
    },
    ie_people: {
      title: 'Was davon trifft zu?',
    },
    us_resident: {
      title: 'Bist du US-Bürger, Green-Card-Inhaber oder in den USA ansässig?',
      info: 'Wer die US-Staatsbürgerschaft oder eine Green Card hat, gibt die Erklärung unabhängig vom Wohnort ab.',
    },
    us_spouse_plan: {
      title: 'Hat dein Ehepartner eine betriebliche Altersvorsorge?',
      info: 'Wähle Nein, wenn ihr getrennt abgebt und das ganze Jahr getrennt gelebt habt.',
    },
    us_under_24: {
      title: 'Bist du unter 24?',
      info: 'Unter 24 wird die Gutschrift für die ersten vier Studienjahre selten über deine Steuer hinaus ausgezahlt.',
    },
    us_status: {
      title: 'Veranlagungsstatus',
      info: 'Als Haushaltsvorstand bist du unverheiratet und trägst mehr als die Hälfte der Wohnkosten für den gemeinsamen Haushalt mit einem Kind oder Angehörigen. Verwitwete mit Kind können zwei Jahre lang die gemeinsame Veranlagung wählen. Verheiratet, getrennt: Setzt dein Ehepartner Einzelabzüge an, hast du keinen Standardabzug.',
      options: {
        single: 'Ledig',
        joint: 'Verheiratet, gemeinsam',
        head: 'Haushaltsvorstand',
        separate: 'Verheiratet, getrennt',
      },
    },
    us_age: {
      title: 'Dein Alter am 31. Dezember',
    },
    us_work_plan: {
      title: 'Hast du eine betriebliche Altersvorsorge?',
      info: 'Das steht in Feld 13 deines W-2. Bei höherem Einkommen sinkt dadurch der mögliche IRA-Abzug.',
    },
    us_hsa: {
      title: 'Health Savings Account (HSA)',
      info: 'Mit einer Krankenversicherung mit hohem Selbstbehalt für dich oder deine Familie.',
      options: {
        none: 'Keines',
        self: 'Nur für mich',
        family: 'Für meine Familie',
      },
    },
    au_resident: {
      title: 'Warst du in Australien steuerlich ansässig?',
      info: 'Meist reichen sechs Monate Aufenthalt. Wähle bei einem Working-Holiday-Visum (417 oder 462) Nein, da andere Steuersätze gelten.',
    },
    au_age: {
      title: 'Dein Alter am 30. Juni',
    },
    au_new_rental: {
      title: 'Hast du die vermietete Wohnung nach dem 12. Mai 2026 gekauft?',
      info: 'Ab 2027/28 kannst du Verluste daraus nur noch mit Mieteinnahmen verrechnen, außer bei einem Neubau.',
    },
    au_medicare: {
      title: 'Hast du Anspruch auf Medicare?',
      info: 'Mit einem befristeten Visum besteht meist kein Anspruch. Sobald Services Australia das bestätigt, entfällt die Medicare levy.',
    },
    au_study_loan: {
      title: 'Restschuld aus Studienkrediten',
      info: 'HELP, VSL und andere Studienkredite laut deinem ATO-Konto. Lass 0 stehen, wenn du keine hast.',
    },
    au_partner: {
      title: 'Hattest du am 30. Juni einen Partner?',
      info: 'Verheiratet oder zusammenlebend. Das Einkommen deines Partners beeinflusst die Medicare levy und einige Steuerermäßigungen.',
    },
    au_partner_income: {
      title: 'Steuerpflichtiges Einkommen deines Partners',
    },
    au_family: {
      title: 'Familie & Krankenversicherung',
    },
    au_unused_super: {
      title: 'Ungenutzter Super-Höchstbetrag aus Vorjahren',
      info: 'Den Betrag findest du in myGov. Gilt nur, wenn dein Super-Guthaben Ende Juni des Vorjahres unter 500.000 $ lag.',
    },
    au_zone: {
      title: 'Lebst du in einer abgelegenen Gegend?',
      info: 'Dein gewöhnlicher Wohnort für mehr als die Hälfte des Jahres. Die Zone findest du in der Liste des ATO.',
      options: {
        none: 'Nein',
        a: 'Zone A',
        b: 'Zone B',
        special: 'Sondergebiet',
      },
    },
    ca_province: {
      title: 'Provinz am 31. Dezember',
      info: 'Sie bestimmt deine Provinzsteuer. Québec hat eine eigene Steuererklärung (TP-1). Für Québec geht es hier daher nur um die Bundessteuererklärung. In Alberta, Québec und Nunavut hat der Canada Workers Benefit eigene Beträge, die hier nicht berücksichtigt werden.',
    },
    ca_age: {
      title: 'Dein Alter am 31. Dezember',
    },
    ca_pension: {
      title: 'Beziehst du eine private Rente oder RRIF-Zahlungen?',
      info: 'Gib sie unter sonstige Einkünfte an. Vor 65 zählt nur eine lebenslange Rente aus dem Plan eines Arbeitgebers.',
    },
    ca_student: {
      title: 'Hast du mindestens 13 Wochen in Vollzeit studiert?',
      info: 'Vollzeitstudierende ohne Kind haben keinen Anspruch auf den Canada Workers Benefit.',
    },
    ca_disabled: {
      title: 'Wurde dir der Disability Tax Credit bewilligt (T2201)?',
    },
    ca_partner: {
      title: 'Bist du verheiratet oder lebst du in einer eheähnlichen Gemeinschaft?',
    },
    ca_partner_income: {
      title: 'Nettoeinkommen deines Partners',
      info: 'Zeile 23600 der Steuererklärung deines Partners. Bei keinem Einkommen 0.',
    },
    ca_partner_work: {
      title: 'Was dein Partner mit Arbeit verdient hat',
      info: 'Nur Gehalt und Gewinn. Es zählt für den Canada Workers Benefit.',
    },
    ca_children: {
      title: 'Kinder, die bei dir leben',
    },
    ca_rrsp_limit: {
      title: 'RRSP-Abzugshöchstbetrag',
      info: 'Steht auf deinem letzten Steuerbescheid. Bei 0 wird er aus deinem diesjährigen Gehalt berechnet.',
    },
    ca_fhsa_room: {
      title: 'Ungenutzter FHSA-Spielraum aus dem Vorjahr',
      info: 'Er erhöht den diesjährigen Höchstbetrag. Lass 0 stehen, wenn du das Konto dieses Jahr eröffnet hast.',
    },
    ca_first_home: {
      title: 'Hast du {{year}} dein erstes Eigenheim gekauft?',
      info: 'Weder du noch dein Partner habt dieses Jahr oder in den vier Jahren davor in einer eigenen Immobilie gewohnt.',
    },
    de_status: {
      title: 'Welche Veranlagungsart wählst du?',
      info: 'Ehepaare und eingetragene Lebenspartner zahlen bei Zusammenveranlagung meist weniger.',
      options: {
        single: 'Einzelveranlagung',
        joint: 'Zusammenveranlagung mit meinem Ehepartner',
      },
    },
    de_hebesatz: {
      title: 'Hebesatz der Gewerbesteuer deiner Gemeinde',
      info: 'Steht auf deinem Gewerbesteuerbescheid, zum Beispiel 400 %. Lass 0 stehen bei einem freien Beruf, der keine Gewerbesteuer zahlt.',
    },
    de_turned_64: {
      title: 'In welchem Jahr bist du 64 geworden?',
      options: {
        no: 'Noch nicht oder in diesem Jahr',
      },
    },
    de_spouse_turned_64: {
      title: 'In welchem Jahr ist dein Ehepartner 64 geworden?',
      options: {
        no: 'Noch nicht oder in diesem Jahr',
      },
    },
    de_church: {
      title: 'Zahlst du Kirchensteuer?',
      options: {
        none: 'Nein',
        south: 'Ja, in Bayern oder Baden-Württemberg',
        other: 'Ja, in einem anderen Bundesland',
      },
    },
    de_disability: {
      title: 'Grad der Behinderung',
      info: 'Der Grad laut Feststellungsbescheid. Als hilflos oder blind gilt, wer das Merkzeichen H, Bl oder TBl oder Pflegegrad 4 oder 5 hat.',
      options: {
        none: 'Keine Behinderung',
        helpless: 'Hilflos oder blind',
      },
    },
    de_private_health: {
      title: 'Private Krankenversicherung',
    },
    de_benefits: {
      title: 'Erhaltene Lohnersatzleistungen',
      info: 'Elterngeld, Arbeitslosengeld, Kurzarbeitergeld oder Krankengeld. Diese Leistungen sind steuerfrei, erhöhen aber den Steuersatz für das übrige Einkommen.',
    },
    de_family: {
      title: 'Angehörige, die du unterstützt',
    },
    de_single_parent: {
      title: 'Erziehst du die Kinder ohne eine weitere erwachsene Person im Haushalt?',
    },
    de_carer: {
      title: 'Pflegst du einen Angehörigen unentgeltlich zu Hause?',
      info: 'Der Pflegegrad der Person, die du pflegst.',
      options: {
        none: 'Nein',
      },
    },
    fr_status: {
      title: 'Familienstand',
      info: 'Unverheiratete Paare ohne PACS geben jeweils eine eigene Erklärung ab.',
      options: {
        single: 'Ledig oder geschieden',
        couple: 'Verheiratet oder PACS',
        widowed: 'Verwitwet',
      },
    },
    fr_trade: {
      title: 'Welche Tätigkeit übst du aus?',
      info: 'Bei Kleinstunternehmen wird unabhängig von den Ausgaben ein fester Anteil der Einnahmen besteuert.',
      options: {
        goods: 'Warenverkauf',
        services: 'Dienstleistungen',
        professions: 'Freier Beruf',
        books: 'Tatsächliche Kosten (régime réel)',
      },
    },
    fr_maintenance_received: {
      title: 'Erhaltener Unterhalt',
      info: 'Der Teil deiner sonstigen Einkünfte, der als pension alimentaire kam. Die niedrige Grenze der zehn Prozent gilt nur für Altersrenten.',
    },
    fr_first_hire: {
      title: 'Ist es das erste Jahr, in dem du selbst Hilfe im Haushalt einstellst?',
      info: 'Dann zählen 3.000 € mehr davon.',
    },
    fr_letting: {
      title: 'Wie werden deine Mieteinnahmen besteuert?',
      info: 'Unabhängig von den Ausgaben wird ein fester Anteil der Miete besteuert. Das gilt bei unmöblierter Vermietung bis 15.000 € im Jahr, bei möblierter bis 83.600 €.',
      options: {
        bare: 'Unmöbliert, micro-foncier',
        furnished: 'Möbliert, micro-BIC',
        books: 'Unmöbliert, tatsächliche Kosten (régime réel)',
        furnishedBooks: 'Möbliert, tatsächliche Kosten (régime réel)',
      },
    },
    fr_home: {
      title: 'Wo wohnst du?',
      options: {
        mainland: 'Französisches Festland oder Korsika',
      },
    },
    fr_family: {
      title: 'Personen in deinem Haushalt',
      info: 'Kinder unter 18 oder Studierende bis 25, wenn du sie in deiner Erklärung mit angibst.',
    },
    fr_lone_parent: {
      title: 'Lebst du allein mit ihnen?',
      info: 'Am 1. Januar ohne Partner (Feld T).',
    },
    fr_low_tax: {
      title: 'Hast du 2025 Rente bezogen und lag deine Steuer für das Jahr unter 61 €?',
      info: 'Dann gilt für den Abzug von zehn Prozent auf Renten 2026 noch der alte, höhere Höchstbetrag.',
    },
    fr_raised_alone: {
      title: 'Hast du fünf Jahre lang ein Kind allein erzogen?',
      info: 'Und du lebst jetzt allein (Feld L).',
    },
    fr_plan_ceiling: {
      title: 'Höchstbetrag für Altersvorsorge',
      info: '„Plafond épargne retraite“ auf deinem letzten Steuerbescheid. Bei 0 wird der Betrag aus deinem diesjährigen Gehalt berechnet.',
    },
    nl_pensioner: {
      title: 'Hast du das gesetzliche Rentenalter (AOW) erreicht?',
      info: '67 in diesem Jahr. Wähle Ja ab dem Jahr nach deinem Geburtstag; im Jahr selbst gibt es zusätzlich die Ermäßigung für Ältere (ouderenkorting), die hier nicht mitgezählt wird.',
    },
    nl_hours: {
      title: 'Arbeitest du 1.225 Stunden im Jahr für dein Unternehmen?',
      info: 'Als Gründer warst du in mindestens einem der letzten fünf Jahre nicht selbstständig und hast den Abzug bisher höchstens zweimal genutzt.',
      options: {
        no: 'Nein',
        yes: 'Ja',
        starter: 'Ja, als Gründer',
      },
    },
    nl_home_value: {
      title: 'Wert deines Eigenheims (WOZ)',
      info: 'Steht im Jahresbescheid deiner Gemeinde. Lass 0 stehen, wenn du zur Miete wohnst.',
    },
    nl_annuity_room: {
      title: 'Spielraum für Rentenbeiträge (jaarruimte)',
      info: 'Aus dem Rechner des Belastingdienst. Bei 0 sind es 30 % deines Einkommens über einem festen Betrag; mit einer Betriebsrente ist dein Spielraum kleiner. Rechne ungenutzten Spielraum aus früheren Jahren (reserveringsruimte) hinzu.',
    },
    nl_born_1945: {
      title: 'Wurdest du vor 1946 geboren?',
    },
    nl_partner_pensioner: {
      title: 'Hat dein Partner das gesetzliche Rentenalter (AOW) erreicht?',
    },
    nl_partner: {
      title: 'Hast du einen steuerlichen Partner?',
      info: 'Dein Ehepartner oder jemand unter derselben Adresse, mit dem du ein Kind, Wohneigentum, ein Testament oder eine Altersvorsorge teilst.',
    },
    nl_partner_income: {
      title: 'Jahreseinkommen deines Partners',
    },
    pl_partner_pay: {
      title: 'Jahresgehalt deines Partners',
      info: 'Vor Steuern und Beiträgen.',
    },
    nl_lower_earner: {
      title: 'Verdienst du weniger aus Arbeit als dein Partner?',
      info: 'Dann steht dir die Steuergutschrift für arbeitende Eltern (combinatiekorting) zu. Bei gleichem Verdienst bekommt sie der Ältere von euch.',
    },
    nl_young_child: {
      title: 'Lebt ein Kind unter 12 bei dir?',
      info: 'Nach dem Jahresbeginn vor zwölf Jahren geboren und seit mindestens sechs Monaten unter deiner Adresse wohnhaft.',
    },
    es_region: {
      title: 'Region am 31. Dezember',
      info: 'Die Hälfte der Steuer entfällt auf deine Region. Navarra und das Baskenland haben eigene Steuern, die hier nicht berücksichtigt werden.',
    },
    es_filing: {
      title: 'Wie gibst du die Erklärung ab?',
      info: 'Eine gemeinsame Erklärung lohnt sich meist, wenn einer von euch wenig oder nichts verdient.',
      options: {
        single: 'Allein',
        joint: 'Gemeinsam mit meinem Ehepartner',
        parent: 'Als Alleinerziehende oder Alleinerziehender mit meinen Kindern',
      },
    },
    es_letting: {
      title: 'Mietverhältnis',
      info: 'Bei der Vermietung als Wohnraum bleibt ein Teil des Gewinns steuerfrei. In manchen Fällen ist der Anteil höher, etwa bei gesenkter Miete oder jungen Mietern in Gebieten mit angespanntem Wohnungsmarkt.',
      options: {
        before: 'Vertrag vor dem 26. Mai 2023 geschlossen',
        since: 'Vertrag ab diesem Tag geschlossen',
        none: 'Nicht als Wohnraum vermietet',
      },
    },
    es_family: {
      title: 'Angehörige, die bei dir leben',
      info: 'Mit einem Einkommen bis 8.000 €. Kinder unter 25, bei Behinderung ohne Altersgrenze.',
    },
    es_halves: {
      title: 'Macht der andere Elternteil sie auch geltend?',
      info: 'Bei getrennter Abgabe steht jedem Elternteil die Hälfte zu.',
    },
    es_mother: {
      title: 'Bist du als Mutter seit der Geburt versichert?',
      info: 'Mindestens 30 Tage sozialversichert oder Leistungsbezug bei der Geburt des Kindes.',
    },
    es_large_family: {
      title: 'Ausweis für kinderreiche Familien',
      options: {
        none: 'Keiner',
        general: 'Allgemeine Kategorie',
        special: 'Sonderkategorie',
      },
    },
    it_region: {
      title: 'Region am 1. Januar',
    },
    it_town_rate: {
      title: 'Zuschlagssatz deiner Gemeinde',
      info: '„Addizionale comunale“ auf deiner Gehaltsabrechnung oder der Website des Finanzministeriums. Die meisten Gemeinden erheben 0,8 %.',
    },
    it_town_free: {
      title: 'Freigrenze deiner Gemeinde',
      info: 'Unterhalb der Grenze erhebt die Gemeinde nichts, darüber zählt dein gesamtes Einkommen. Gibt es keine Grenze, gib 0 ein.',
    },
    pension_as_pay: {
      title: 'Beziehst du eine Rente statt eines Gehalts?',
      info: 'Trage die Rente als Gehalt ein.',
    },
    it_regime: {
      title: 'Wie werden deine betrieblichen Einkünfte besteuert?',
      info: 'Regulär: auf Einnahmen abzüglich Kosten. Bei der Pauschalbesteuerung (regime forfettario) gelten 15 %, für neue Unternehmen in den ersten fünf Jahren 5 %.',
      options: {
        ordinary: 'Regulär, als freier Beruf',
        trade: 'Regulär, als Laden oder anderes Gewerbe',
        flat15: 'Pauschal 15 %',
        flat5: 'Pauschal 5 %',
      },
    },
    it_coefficient: {
      title: 'Gewinnanteil deiner Tätigkeit',
      info: 'Der Anteil der Einnahmen, der pauschal besteuert wird. Für freie Berufe gelten 78 %, für Handel und Gastronomie 40 %, für die meisten anderen Tätigkeiten 67 %.',
    },
    it_letting: {
      title: 'Wie werden deine Mieteinnahmen besteuert?',
      options: {
        flat: 'Pauschalsteuer (cedolare secca)',
        agreed: 'Pauschalsteuer bei vereinbarter Miete',
        ordinary: 'Zusammen mit deinen übrigen Einkünften',
      },
    },
    it_tenant: {
      title: 'Wohnst du an deinem Hauptwohnsitz zur Miete?',
      info: 'Als Arbeitnehmer bist du in den letzten drei Jahren über 100 km weit in eine andere Region gezogen. Als junger Mieter bist du 20-30 Jahre alt und in den ersten vier Mietjahren.',
      options: {
        none: 'Nein',
        free: 'Ja, zur frei festgelegten Miete',
        agreed: 'Ja, zur tariflich vereinbarten Miete',
        moved: 'Ja, nach beruflichem Umzug',
        young: 'Ja, als junger Mieter',
      },
    },
    it_tenant_rent: {
      title: 'Miete, die du im Jahr zahlst',
    },
    it_before_2025: {
      title: 'Was stammt aus der Zeit vor 2025?',
      info: 'Bei einem Einkommen über 75.000 € bleiben sie außerhalb der Ausgabengrenze. Für eine vor 2025 bezahlte Renovierung gibt es bei jeder Wohnung die Hälfte zurück.',
      options: {
        mortgage: 'Das Darlehen für dein Zuhause',
        insurance: 'Deine Lebens- oder Unfallversicherung',
        renovation: 'Was du für die Renovierung gezahlt hast',
      },
    },
    it_spouse: {
      title: 'Verdient dein Ehepartner höchstens 2.840,51 €?',
    },
    it_family: {
      title: 'Angehörige, die du unterstützt',
      info: 'Kinder mit einem Einkommen bis 4.000 € bis zum Alter von 24, darüber bis 2.840,51 €. Ein behindertes Kind ab 30 zählt zu denen von 21 bis 29. Eltern, die mit dir wohnen und wenig Einkommen haben. Verwandte im Ausland zählen nur für Bürger der EU oder des EWR.',
    },
    it_whole: {
      title: 'Machst du die Kinder in voller Höhe geltend?',
      info: 'Eltern teilen den Betrag je zur Hälfte oder der Elternteil mit dem höheren Einkommen erhält alles.',
    },
    pt_place: {
      title: 'Wo wohnst du?',
      options: {
        mainland: 'Portugiesisches Festland',
      },
    },
    pt_town_rate: {
      title: 'Steueranteil deiner Gemeinde',
      info: 'Gemeinden behalten bis zu 5 % und können einen Teil zurückgeben. Den Satz findest du im Portal das Finanças. Bei 5 % gibt es nichts zurück.',
    },
    pt_filing: {
      title: 'Wie gibst du die Erklärung ab?',
      info: 'Paare können jedes Jahr neu wählen.',
      options: {
        single: 'Ledig',
        joint: 'Gemeinsam mit meinem Ehepartner',
        separate: 'Verheiratet, getrennt',
      },
    },
    pt_age: {
      title: 'Dein Alter am 1. Januar',
    },
    pt_jovem: {
      title: 'IRS Jovem',
      info: 'Bis 35 und nicht in der Erklärung deiner Eltern. Zähle die Jahre mit eigenem Arbeitseinkommen. Nicht mit den Regelungen für Personen, die nach Portugal gezogen sind.',
      options: {
        none: 'Nein',
        first: '1. Jahr',
        second: '2. bis 4. Jahr',
        fifth: '5. bis 7. Jahr',
        eighth: '8. bis 10. Jahr',
      },
    },
    pt_trade: {
      title: 'Welche Tätigkeit übst du aus?',
      options: {
        professions: 'Beruf auf der Liste',
        services: 'Andere Dienstleistungen',
        sales: 'Verkauf, Gastronomie oder Hotellerie',
      },
    },
    pt_started: {
      title: 'In welchem Jahr deiner Tätigkeit bist du?',
      options: {
        first: '1. Jahr',
        second: '2. Jahr',
        later: 'Ab dem 3. Jahr',
      },
    },
    pt_lease: {
      title: 'Was vermietest du?',
      options: {
        moderate: 'Wohnraum bis 2.300 € monatlich',
        usual: 'Wohnraum zu einer anderen Miete',
        five: 'Wohnraum, Mietdauer ab 5 Jahren',
        ten: 'Wohnraum, Mietdauer ab 10 Jahren',
        twenty: 'Wohnraum, Mietdauer ab 20 Jahren',
        other: 'Keinen Wohnraum',
      },
    },
    pt_disability: {
      title: 'Bescheinigte Behinderung',
      options: {
        none: 'Keine oder unter 60 %',
      },
    },
    pt_spouse_disability: {
      title: 'Bescheinigte Behinderung deines Ehepartners',
      options: {
        none: 'Keine oder unter 60 %',
      },
    },
    pt_family: {
      title: 'Personen in deinem Haushalt',
      info: 'Kinder bis 25, die höchstens den Mindestlohn verdienen. Eltern leben bei dir und beziehen eine Mindestrente.',
    },
    pt_lone_parent: {
      title: 'Bist du alleinerziehend?',
    },
    id_method: {
      title: 'Wie werden deine betrieblichen Einkünfte besteuert?',
      info: 'Norma und die Steuer von 0,5 % gelten bis zu einem Jahresumsatz von 4,8 Mrd. Rp. Für Norma musst du die DJP bis zum 31. März des laufenden Jahres informieren. Die Steuer von 0,5 % auf Umsätze über 500 Mio. Rp gilt für kleine Läden und Gewerbebetriebe, nicht für freie Berufe.',
      options: {
        norma: 'Norma, fester Gewinnanteil',
        books: 'Buchführung, Einnahmen abzüglich Kosten',
        final: 'Kleinunternehmersteuer von 0,5 %',
      },
    },
    id_norma: {
      title: 'Norma-Satz für deine Tätigkeit',
      info: 'Die DJP legt den Gewinnanteil je nach Beruf und Stadt fest. Für die meisten freien Berufe gelten 50 %, für Design und Unterricht rund 30 %.',
    },
    id_family: {
      title: 'Personen, für die du am 1. Januar aufkommst',
      info: 'Bis zu drei Kinder, Eltern oder Schwiegereltern ohne Einkommen. Geschwister zählen nicht.',
    },
    ph_job: {
      title: 'Deine Beschäftigung',
      options: {
        private: 'Privatunternehmen',
        government: 'Öffentlicher Dienst',
        minimum: 'Zum Mindestlohn',
      },
    },
    ph_regime: {
      title: 'Wie werden deine betrieblichen Einkünfte besteuert?',
      info: 'Du wählst im ersten Quartal für das ganze Jahr. Über 3 Mio. ₱ Umsatz entfällt der Satz von 8 % und die regulären Sätze gelten: Wähle dann „Einzeln nachgewiesene Kosten“. Bei den beiden anderen zahlst du zusätzlich jedes Quartal 3 % Percentage Tax, sofern du nicht für die Mehrwertsteuer registriert bist. Vermietete Wohnungen mit bis zu 15.000 ₱ Miete im Monat sind davon befreit.',
      options: {
        eight: '8 % des Umsatzes',
        standard: 'Pauschalabzug von 40 % des Umsatzes',
        itemised: 'Einzeln nachgewiesene Kosten',
      },
    },
    pl_relief: {
      title: 'Ist ein Teil deines Gehalts steuerfrei?',
      info: 'Bis zu 85.528 zł Gehalt bleiben steuerfrei, wenn du unter 26 bist, in den vier Jahren nach deiner Rückkehr nach Polen, mit mindestens vier Kindern oder wenn du nach Erreichen des Rentenalters ohne Rentenbezug weiterarbeitest.',
      options: {
        none: 'Nein',
        youth: 'Ich bin unter 26',
        return: 'Ich bin nach Polen zurückgezogen',
        large: 'Ich habe mindestens vier Kinder',
        senior: 'Ich arbeite über das Rentenalter hinaus',
      },
    },
    pl_commutes: {
      title: 'Liegen dein Wohnort und dein Arbeitsort in verschiedenen Gemeinden?',
      info: 'Ohne Zuschuss deines Arbeitgebers dafür.',
    },
    pl_several_jobs: {
      title: 'Hast du mehrere Arbeitsverhältnisse gleichzeitig?',
    },
    pl_regime: {
      title: 'Wie werden deine betrieblichen Einkünfte besteuert?',
      options: {
        scale: 'Nach Tarif mit 12 % und 32 %',
        flat: 'Pauschal 19 %',
        lump: 'Pauschalsteuer auf Einnahmen (ryczałt)',
      },
    },
    pl_lump_rate: {
      title: 'Dein ryczałt-Satz',
      info: '8,5 % für die meisten Dienstleistungen, 12 % für IT, 3 % für Handel, bis zu 17 % für freie Berufe.',
    },
    pl_disabled: {
      title: 'Hast du oder hat jemand, den du unterstützt, einen Nachweis über eine Behinderung?',
      info: 'Oder eine Erwerbsminderungsrente. Du kannst auch Kosten für Ehepartner, Eltern oder Geschwister geltend machen, die wenig verdienen. Für Kinder gibst du das weiter unten an.',
    },
    pl_filing: {
      title: 'Wie gibst du die Erklärung ab?',
      info: 'Wer betriebliche Einkünfte mit 19 % oder nach ryczałt versteuert, kann keine der beiden gemeinsamen Veranlagungen wählen.',
      options: {
        single: 'Allein',
        joint: 'Gemeinsam mit meinem Ehepartner',
        parent: 'Als alleinerziehender Elternteil',
      },
    },
    pl_married: {
      title: 'Warst du das ganze Jahr verheiratet?',
      info: 'Bei einem Kind entscheidet das Einkommen von euch beiden über die Erleichterung für das Kind.',
    },
    pl_children: {
      title: 'Kinder, für die du die Erleichterung geltend machst',
      info: 'Unter 18 oder Studierende unter 25 mit geringem Einkommen. Eltern können die Erleichterung beliebig aufteilen.',
    },
    se_town_rate: {
      title: 'Kommunaler Steuersatz',
      info: 'Der gemeinsame Satz von Gemeinde und Region an deinem Wohnort am 1. November des Vorjahres. Der Durchschnitt liegt bei 32,38 %.',
    },
    se_church_rate: {
      title: 'Kirchenbeitrag',
      info: 'Etwa 1 % für Mitglieder der Schwedischen Kirche. Lass 0 stehen, wenn du kein Mitglied bist.',
    },
    se_senior: {
      title: 'Bist du 1959 oder früher geboren?',
    },
    se_benefits: {
      title: 'Kranken-, Eltern- oder Arbeitslosengeld',
      info: 'Was dir Försäkringskassan oder deine a-kassa im Jahr vor Steuern gezahlt hat.',
    },
    se_work_pension: {
      title: 'Zahlt dein Arbeitgeber für dich in eine Altersvorsorge ein?',
      info: 'Eigene Vorsorgebeiträge zählen nur ohne betriebliche Altersvorsorge oder aus dem Gewinn eines Unternehmens.',
    },
    se_house_fee: {
      title: 'Immobilienabgabe für dein Haus',
      info: 'Dein Anteil laut vorausgefüllter Steuererklärung. Lass bei einer Wohnung 0 stehen.',
    },
    se_place: {
      title: 'Wo wohnst du?',
      info: 'In Stockholm ist die Bestattungsgebühr niedriger. In manchen Gemeinden im Norden und im Landesinneren gibt es eine regionale Steuerermäßigung: Sieh in der Liste von Skatteverket nach.',
      options: {
        elsewhere: 'Anderswo in Schweden',
        stockholm: 'In der Gemeinde Stockholm',
        north: 'In einer Gemeinde mit der Ermäßigung',
      },
    },
    no_resident: {
      title: 'Wirst du als ansässig besteuert?',
      info: 'Meist reicht es, wenn du mehr als die Hälfte des Jahres in Norwegen lebst. Wähle beim PAYE-Verfahren mit 25 % für ausländische Beschäftigte Nein. Du musst nichts einreichen oder geltend machen.',
    },
    no_north: {
      title: 'Wohnst du in Finnmark oder Nord-Troms?',
      info: 'Am 1. Januar in Finnmark, Karlsøy, Kvænangen, Kåfjord, Lyngen, Nordreisa, Skjervøy oder Storfjord.',
    },
    no_drawn: {
      title: 'Wurdest du für den Modellversuch zum Erwerbstätigenabzug ausgelost?',
      info: 'Für „Arbeidsfradrag for unge“ wurden Personen der Jahrgänge 1991-2006 per Los ausgewählt. Skatteetaten benachrichtigt dich.',
    },
    no_state_pension: {
      title: 'Beziehst du eine staatliche Altersrente?',
      info: 'Von Nav (alderspensjon) oder eine AFP für Beschäftigte im öffentlichen Dienst.',
    },
    no_family: {
      title: 'Kinder, die bei dir leben',
    },
    no_halves: {
      title: 'Teilt ihr euch den Abzug für Kinderbetreuung?',
      info: 'Für zusammenlebende Eltern gilt ein gemeinsamer Höchstbetrag. Sie teilen ihn je zur Hälfte, sofern sie nichts anderes vereinbaren.',
    },
    dk_town_rate: {
      title: 'Kommunaler Steuersatz',
      info: 'Steht auf deiner forskudsopgørelse. Der Durchschnitt liegt 2026 bei 25,05 %.',
    },
    dk_church_rate: {
      title: 'Kirchensteuersatz',
      info: 'Etwa 0,87 % für Mitglieder der Volkskirche. Lass 0 stehen, wenn du kein Mitglied bist.',
    },
    dk_letting: {
      title: 'Was vermietest du?',
      info: 'Bei einer Mietdauer unter vier Monaten bleibt ein fester Betrag steuerfrei. Vom Rest werden 60 % besteuert. Vermietest du eine Immobilie, in der du nicht selbst wohnst, gilt die Besteuerung wie bei einem Gewerbe. Trage die Darlehenszinsen unter Kreditzinsen ein.',
      options: {
        platform: 'Mein Zuhause über eine Plattform',
        private: 'Mein Zuhause in Eigenregie',
        other: 'Eine Immobilie, in der ich nicht wohne',
      },
    },
    dk_work_pension: {
      title: 'Rentenbeiträge über den Arbeitgeber',
      info: 'Dein Anteil und der deines Arbeitgebers für das Jahr laut Gehaltsabrechnung. Dadurch steigen die Abzüge für Erwerbstätige.',
    },
    dk_near_pension: {
      title: 'Erreichst du innerhalb von 15 Jahren das Rentenalter?',
    },
    dk_born: {
      title: 'Geburtsjahr',
      info: 'Davon hängt der zusätzliche Abzug kurz vor dem Rentenalter ab.',
      options: {
        other: 'Anderes Jahr',
      },
    },
    dk_pensioner: {
      title: 'Bist du im Ruhestand?',
      info: 'Mit folkepension, førtidspension, seniorpension oder tidlig pension. Eine Betriebs- oder Privatrente allein zählt nicht.',
    },
    dk_family: {
      title: 'Kinder',
    },
    dk_single_parent: {
      title: 'Erhältst du den zusätzlichen Kinderzuschlag für Alleinerziehende?',
      info: '„Ekstra børnetilskud“ für das ganze Jahr.',
    },
    tr_declared: {
      title: 'Musst du deinen Arbeitslohn in der Steuererklärung angeben?',
      info: 'Bei mehreren Arbeitgebern, wenn dir alle bis auf einen 2026 zusammen mehr als 400.000 TL steuerpflichtigen Lohn gezahlt haben (2027 etwa 511.000 TL). Oder wenn der gesamte Lohn über 5.300.000 TL liegt (etwa 6.774.000 TL).',
    },
    tr_abroad: {
      title: 'Hast du Einkünfte aus dem Ausland oder hohe Dividenden?',
      info: 'Dann gibst du dafür im März eine Steuererklärung ab.',
    },
    tr_trade: {
      title: 'Welche Tätigkeit übst du aus?',
      info: 'Lass Gewinne nach der vereinfachten Methode (basit usul) weg, ebenso Einnahmen aus Inhalten oder Apps über das Bankkonto, von dem 15 % einbehalten werden: Beides wird nicht weiter besteuert.',
      options: {
        trader: 'Gewerbe',
        freelance: 'Freier Beruf',
      },
    },
    tr_disability: {
      title: 'Grad der Behinderung',
      info: 'Bei dir oder einer Person, die du unterstützt. Laut anerkanntem Gutachten ist die Erwerbsfähigkeit um 80 %, 60 % oder 40 % gemindert.',
      options: {
        none: 'Keine Behinderung',
        first: 'Erster Grad',
        second: 'Zweiter Grad',
        third: 'Dritter Grad',
      },
    },
    tr_young: {
      title:
        'Ist das dein erstes Unternehmen, vor dem 29. Lebensjahr und in den letzten drei Jahren gegründet?',
      info: 'Dann ist jedes Jahr ein fester Teil des Gewinns steuerfrei.',
    },
    tr_letting: {
      title: 'Welche Kosten ziehst du von deinen Mieteinnahmen ab?',
      info: 'An die Pauschale von fünfzehn Prozent bist du zwei Jahre gebunden. Die Zinsen eines Kredits für eine vermietete Wohnung zählen nicht als Kosten.',
      options: {
        flat: 'Pauschal 15 %',
        actual: 'Tatsächliche Kosten',
      },
    },
    tr_punctual: {
      title: 'Hast du drei Jahre lang fristgerecht deine Erklärung abgegeben und gezahlt?',
      info: 'Dann sinkt die Steuer auf deine betrieblichen Einkünfte um fünf Prozent.',
    },
    ua_trade: {
      title: 'Wie werden deine betrieblichen Einkünfte besteuert?',
      info: 'Sozialbeiträge (ЄСВ) zahlst du gesondert, sie sind hier nicht eingerechnet. Für die Gruppen 1 und 2 wird der höchste Betrag angesetzt, den ein Gemeinderat verlangen darf.',
      options: {
        group3: 'Einheitssteuer, Gruppe 3 (5 % und 1 % Abgabe)',
        group3vat: 'Einheitssteuer, Gruppe 3 mit Mehrwertsteuer (3 % und 1 % Abgabe)',
        group2: 'Einheitssteuer, Gruppe 2 (fester Betrag)',
        group1: 'Einheitssteuer, Gruppe 1 (fester Betrag)',
        general: 'Allgemeines System',
        professional: 'Freier Beruf',
      },
    },
    ua_abroad: {
      title: 'Hast du Einkünfte aus dem Ausland?',
      info: 'Dann musst du die Erklärung bis zum 30. April abgeben.',
    },
    ua_work: {
      title: 'Wer zahlt dein Gehalt?',
      info: 'Dienstbezüge (грошове забезпечення) geben keinen Sozialfreibetrag.',
      options: {
        job: 'Ein Arbeitgeber',
        military: 'Militärdienst',
        police: 'Polizei oder Rettungsdienst',
      },
    },
    ua_displaced: {
      title: 'Bist du vertrieben, Kriegsteilnehmer oder hast du eine kriegsbedingte Behinderung?',
      info: 'Dann zählt die Miete, wenn weder du noch dein Ehepartner, deine Eltern oder Kinder außerhalb der besetzten Gebiete ein Eigenheim besitzen oder Wohnleistungen erhalten.',
    },
    ua_family: {
      title: 'Lebensversicherung für deine Familie',
    },
    br_senior: {
      title: 'Bist du mindestens 65 und beziehst eine Rente?',
      info: 'Ab dem Monat, in dem du 65 geworden bist, bleibt dann ein Teil der Rente steuerfrei.',
    },
    br_joint: {
      title: 'Gibst du mit deinem Ehepartner eine gemeinsame Erklärung ab?',
      info: 'Beide Einkommen fallen unter einen gemeinsamen Tarif. Zwei Erklärungen sind daher meist günstiger.',
    },
    br_family: {
      title: 'Personen, die du unterstützt',
      info: 'Kinder bis 21, im Studium bis 24, und Eltern mit geringem Einkommen. Jede Person darf nur in einer Erklärung stehen.',
    },
    mx_letting: {
      title: 'Welche Kosten ziehst du von deinen Mieteinnahmen ab?',
      options: {
        blind: 'Pauschal 35 %, ohne Belege',
        actual: 'Tatsächliche Kosten mit Rechnungen',
      },
    },
    mx_pupils: {
      title: 'Schüler an Privatschulen',
      info: 'Du, dein Ehepartner, Eltern, Kinder oder Enkel mit einem Einkommen unter einer Jahres-UMA (2026 sind das 42.794,64 Pesos).',
    },
    mx_family: {
      title: 'Angehörige, deren Kosten du trägst',
    },
    in_regime: {
      title: 'Steuersystem',
      info: 'Standardmäßig gilt das neue System mit kaum einer Abzugsmöglichkeit. Das alte kannst du in einer fristgerecht abgegebenen Erklärung wählen. Mit einem Gewerbe bleibt es dann dabei und kann nur einmal verlassen werden.',
      options: {
        best: 'Das günstigere System',
        new: 'Neues System',
        old: 'Altes System',
      },
    },
    in_age: {
      title: 'Dein Alter am 31. März',
    },
    in_trade: {
      title: 'Wie werden deine betrieblichen Einkünfte besteuert?',
      info: 'Kleinunternehmen dürfen ohne Buchführung einen festen Anteil ihrer Einnahmen als Gewinn ansetzen: freie Berufe bis 50 Lakh ₹, andere bis 2 Crore ₹, oder 75 Lakh ₹ und 3 Crore ₹, wenn höchstens 5 % bar eingehen. Als freie Berufe gelten Recht, Medizin, Ingenieurwesen, Architektur, Buchhaltung, technische Beratung, Innenarchitektur, IT, Company Secretary und Film. Für Provisions- und Vermittlungsgeschäfte ist Buchführung nötig.',
      options: {
        profession: 'Freier Beruf, 50 % der Einnahmen',
        online: 'Gewerbe mit Bankzahlung, 6 %',
        cash: 'Gewerbe mit Barzahlung, 8 %',
        books: 'Buchführung, Einnahmen abzüglich Kosten',
      },
    },
    in_disability: {
      title: 'Hast du einen Nachweis über eine Behinderung?',
      options: {
        none: 'Nein',
        some: 'Mindestens 40 %',
        severe: 'Mindestens 80 %',
      },
    },
    in_dependant: {
      title: 'Unterstützt du jemanden mit Behinderung?',
      options: {
        none: 'Nein',
        some: 'Mindestens 40 %',
        severe: 'Mindestens 80 %',
      },
    },
    in_senior_spouse: {
      title: 'Ist dein Ehepartner mindestens 60?',
    },
    in_senior_parents: {
      title: 'Ist ein Elternteil mindestens 60?',
    },
    in_basic: {
      title: 'Grundgehalt und Teuerungszulage',
      info: 'Jahresbetrag laut Gehaltsabrechnung. Bei 0 wird die Hälfte deines Gehalts angesetzt.',
    },
    in_hra: {
      title: 'Mietzuschuss (HRA)',
      info: 'Der im Jahresgehalt enthaltene Betrag. Lass ohne Zuschuss 0 stehen. Dann gilt für die Miete eine andere Regel.',
    },
    in_metro: {
      title: 'Wohnst du in einer der acht Großstädte zur Miete?',
      info: 'Mumbai, Delhi, Kolkata, Chennai, Hyderabad, Pune, Ahmedabad oder Bengaluru.',
    },
    in_government: {
      title: 'Arbeitest du im öffentlichen Dienst?',
    },
    cn_trade: {
      title: 'Welche Art von betrieblichen Einkünften hast du?',
      info: 'Dienstleistungshonorare (劳务报酬) werden mit deinem Gehalt abgerechnet. Für Einzelgewerbe (个体工商户) gibt es eine eigene Erklärung, derzeit fällt nur die halbe Steuer an. Gesellschafter einer Personengesellschaft und Inhaber einer Einzelfirma zahlen das Doppelte des angezeigten Betrags.',
      options: {
        fees: 'Dienstleistungshonorare',
        trader: 'Einzelgewerbe (个体工商户)',
      },
    },
    cn_rent: {
      title: 'Wohnst du in der Stadt, in der du arbeitest, zur Miete?',
      info: 'Weder du noch dein Ehepartner habt dort Wohneigentum oder macht dieses Jahr ein Wohnungsdarlehen geltend. Der Betrag richtet sich nach der Stadt.',
      options: {
        none: 'Nein',
        big: 'Regierungsunmittelbare Stadt, Provinzhauptstadt oder Stadt wie Shenzhen',
        middle: 'Andere Stadt mit über einer Million gemeldeten Einwohnern',
        small: 'Kleinere Stadt',
      },
    },
    cn_loan: {
      title: 'Zahlst du ein Darlehen für dein erstes Eigenheim ab?',
      info: 'Für höchstens 240 Monate und nur für ein Eigenheim im Leben. Habt ihr beide vor der Ehe gekauft, zählt für jeden die Hälfte.',
      options: {
        none: 'Nein',
        full: 'Ja, ich mache den vollen Betrag geltend',
        half: 'Ja, wir machen je die Hälfte geltend',
      },
    },
    cn_study: {
      title: 'Bildest du dich weiter?',
      info: 'Ein Studium zählt höchstens 48 Monate, ein Zertifikat im Jahr der Ausstellung.',
      options: {
        none: 'Nein',
        degree: 'Studium',
        certificate: 'Berufszertifikat',
        both: 'Beides',
      },
    },
    cn_let: {
      title: 'Was vermietest du?',
      options: {
        home: 'Eine Wohnung',
        shop: 'Einen Laden, ein Büro oder einen Stellplatz',
      },
    },
    cn_months: {
      title: 'Monate, die {{year}} nicht zählen',
      info: 'Jeder Betrag zählt monatsweise: die Miete ab Beginn des Mietvertrags, ein Darlehen ab der ersten Rate, ein Kind ab der Geburt, ein Elternteil ab dem Monat des 60. Geburtstags. Lass 0 stehen, wenn das ganze Jahr zählt.',
    },
    cn_children: {
      title: 'Kinder, von der Geburt bis zum Ende der Vollzeitausbildung',
      info: 'Einschließlich Promotion. Ein Elternteil macht alles geltend oder beide je die Hälfte.',
    },
    cn_elders: {
      title: 'Ist ein Elternteil mindestens 60?',
    },
    cn_siblings_question: {
      title: 'Wer unterstützt sie noch?',
      info: 'Hier wird der Betrag gleichmäßig aufgeteilt. Ihr könnt andere Anteile bis jeweils 1.500 ¥ monatlich vereinbaren.',
    },
    nz_supported: {
      title:
        'Hast du Sozialleistungen oder NZ Super bezogen? Oder hat einer von euch Working for Families erhalten?',
      info: 'Eine Veteranenrente zählt wie NZ Super. Dann entfällt der Independent Earner Tax Credit. Working for Families selbst wird hier nicht berechnet.',
    },
    nz_childcare: {
      title: 'Zahlst du für die Betreuung eines Kindes bis einschließlich 5 Jahre?',
      info: 'In einer zugelassenen Einrichtung für frühkindliche Bildung oder einem kōhanga reo.',
    },
    nz_partner_income: {
      title: 'Jahreseinkommen deines Partners',
      info: 'Für FamilyBoost zählt das Haushaltseinkommen. Bei keinem Einkommen 0.',
    },
    jp_single_parent: {
      title: 'Kommst du allein für ein Kind auf?',
      info: 'Ein Kind beliebigen Alters mit einem Einkommen bis 620.000 ¥. Du lebst mit niemandem als Paar zusammen.',
    },
    au_pension: {
      title: 'Beziehst du die Age Pension?',
      info: 'Du erfüllst die Voraussetzungen auch, wenn nur dein Einkommen oder Vermögen der Auszahlung entgegensteht. Davon hängen die Steuerermäßigung für Senioren und der Zuschuss zur Krankenversicherung ab.',
      options: {
        paid: 'Ja, ich beziehe sie',
        qualify: 'Nein, aber ich erfülle die Voraussetzungen',
        no: 'Nein, ich erfülle die Voraussetzungen nicht',
      },
    },
    au_partner_senior: {
      title: 'Erfüllt dein Partner auch die Voraussetzungen für die Age Pension?',
      info: 'Dann geht der ungenutzte Teil der Steuerermäßigung für Senioren von deinem Partner auf dich über.',
    },
    es_loyal_giver: {
      title:
        'Hast du in jedem der letzten zwei Jahre denselben Organisationen ebenso viel gespendet?',
      info: 'Dann werden 45 % einer Spende über 250 € von deiner Steuer abgezogen, nicht 40 %.',
    },
    es_disability: {
      title: 'Hast du einen Nachweis über eine Behinderung?',
      options: {
        none: 'Nein',
        some: '33-64 %',
        help: '33-64 %, mit Hilfebedarf',
        severe: 'Mindestens 65 %',
      },
    },
    es_spouse_age: {
      title: 'Alter deines Ehepartners am 31. Dezember',
    },
    es_spouse_disability: {
      title: 'Hat dein Ehepartner einen Nachweis über eine Behinderung?',
      options: {
        none: 'Nein',
        some: '33-64 %',
        help: '33-64 %, mit Hilfebedarf',
        severe: 'Mindestens 65 %',
      },
    },
    es_disabled_family: {
      title: 'Hat jemand davon eine Behinderung?',
    },
    no_drawing: {
      title: 'Welchen Anteil der Rente beziehst du?',
      info: 'Dein uttaksgrad bei Nav.',
    },
    us_spouse_age: {
      title: 'Alter deines Ehepartners am 31. Dezember',
    },
    id_marital: {
      title: 'Familienstand am 1. Januar',
      info: 'Bei einer Ehefrau mit nur einem Arbeitgeber ist die Steuer auf ihren Lohn separat abgegolten. Hat sie ein Gewerbe oder mehrere Arbeitgeber, wird ihr Einkommen hinzugerechnet. Gebt ihr wegen Gütertrennung (PH) oder auf Wunsch der Ehefrau (MT) jeweils eine eigene Erklärung ab, wird die Steuer auf beide Einkommen zusammen berechnet und nach Einkommen aufgeteilt.',
      options: {
        single: 'Ledig',
        apart: 'Verheiratet, das Einkommen des Ehepartners zählt hier nicht',
        wife: 'Verheiratete Frau, nur mein eigenes Gehalt',
        added: 'Verheiratet, beide Einkommen in einer Erklärung',
        split: 'Verheiratet, jeder gibt eine eigene Erklärung ab',
      },
    },
    id_spouse_net: {
      title: 'Nettoeinkommen deines Ehepartners im Jahr',
      info: 'Nach Abzug von Berufskosten und Rentenbeiträgen, wie in der eigenen Erklärung deines Ehepartners.',
    },
    id_spouse_pay: {
      title: 'Stammt das andere Einkommen aus einer Anstellung?',
      info: 'Wähle bei einem Gewerbe Nein und trage den Gewinn ein.',
    },
    id_borne: {
      title: 'Übernimmt der Staat die Steuer auf dein Gehalt?',
      info: 'PPh 21 DTP gilt 2026 in den Branchen Textilien, Bekleidung, Schuhe, Leder, Möbel und Tourismus bei einem Monatsgehalt bis 10 Mio. Rp.',
    },
    se_born_1959: {
      title: 'Bist du 1959 geboren?',
      info: 'Dann fallen für dein Unternehmen 2026 die vollen Beiträge an. Wähle Nein, wenn du das ganze Jahr die volle gesetzliche Rente bezogen hast.',
    },
    tr_high_income: {
      title: 'Übersteigt dein Gesamteinkommen die Grenze für steuerfreie Mieteinnahmen?',
      info: '2026 sind es 1.500.000 TL vor Steuern, 2027 etwa 1.917.000 TL. Löhne, Zinsen und Renten zählen mit.',
    },
    vn_trade: {
      title: 'Welche Tätigkeit übst du aus?',
      options: {
        services: 'Dienstleistungen',
        goods: 'Warenverkauf',
        production: 'Produktion oder Transport',
        digital: 'Digitale Inhalte, Vermietung von Gegenständen, Vermittlungsprovisionen',
        other: 'Etwas anderes',
      },
    },
    ca_oas: {
      title: 'Erhaltene Old Age Security',
      info: 'Feld 18 deines T4A(OAS). Gib es auch unter sonstige Einkünfte an. Bei einem Nettoeinkommen über 95.323 $ im Jahr 2026 oder 97.801 $ im Jahr 2027 zahlst du einen Teil zurück.',
    },
    ie_spouse_65: {
      title: 'Ist dein Ehepartner mindestens 65?',
    },
    ie_bereaved: {
      title: 'Seit wann bist du verwitwet?',
      info: 'Eltern erhalten in den fünf Folgejahren eine zusätzliche Steuergutschrift.',
      options: {
        longer: 'Seit mehr als fünf Jahren',
        same: 'Seit {{year}}',
        one: 'Seit dem Vorjahr',
        two: 'Seit zwei Jahren',
        three: 'Seit drei Jahren',
        four: 'Seit vier Jahren',
        five: 'Seit fünf Jahren',
      },
    },
    it_bonus_paid: {
      title: 'Hat dein Arbeitgeber die Zuschläge für niedrige Gehälter ausgezahlt?',
      info: '„Trattamento integrativo“ und „somma aggiuntiva“ auf deiner Gehaltsabrechnung. Hausangestellte, deren Arbeitgeber keine Steuer einbehält, erhalten sie über die Steuererklärung.',
    },
    ie_welfare: {
      title: 'Staatliche Rente oder andere steuerpflichtige Sozialleistungen',
      info: 'Jahresbetrag. Darauf zahlst du Steuern, aber keine USC oder PRSI.',
    },
    ie_part_time: {
      title: 'Sind das alles Teilzeitkurse?',
    },
  },
  options: {
    single: 'Ledig',
    married: 'Verheiratet',
    divorced: 'Geschieden',
    widowed: 'Verwitwet',
    salary: 'Gehalt',
    business: 'Gewerbe oder Freiberuf',
    rental: 'Vermietung',
    investment: 'Dividenden & Zinsen',
  },
  counts: {
    child_under: 'Unter {{age}}',
    child_between: '{{from}} bis {{to}}',
    child_disabled: 'Mit Behinderung',
    hk_children_older: 'Ältere Kinder',
    hk_children_young: 'In diesem oder im vorigen Steuerjahr geboren',
    hk_parents60_home: 'Eltern ab 60, die bei dir leben',
    hk_parents60: 'Eltern ab 60, die woanders leben',
    hk_parents55_home: 'Eltern von 55 bis 59, die bei dir leben',
    hk_parents55: 'Eltern von 55 bis 59, die woanders leben',
    hk_siblings: 'Unverheiratete Geschwister',
    hk_care_homes: 'Eltern im Pflegeheim, für das du zahlst',
    hk_disabled_dependants: 'Davon mit Behinderung',
    hk_insured: 'Versicherte Personen',
    dependants: 'Unterhaltsberechtigte',
    kr_children_older: 'Bis 2016 geboren',
    kr_children_younger: 'Ab 2017 geboren',
    kr_newborns: 'In diesem Steuerjahr geboren oder adoptiert',
    kr_parents: 'Eltern oder Geschwister ab 60',
    kr_seniors: 'Davon ab 70, dich mitgezählt',
    kr_disabled: 'Davon mit Behinderung oder schwerer Krankheit, dich mitgezählt',
    kr_university: 'Angehörige im Studium, egal wie viel sie verdienen',
    th_children_first: 'Kinder',
    th_children_later: 'Ab dem zweiten Kind, ab 2018 geboren',
    th_parents: 'Eltern',
    th_disabled_people: 'Menschen mit Behinderung, die du betreust',
    jp_elders: 'Ab 70',
    jp_elders_home: 'Eltern ab 70, die bei dir leben',
    jp_disabled: 'Mit Behinderung',
    jp_severe: 'Mit Schwerbehinderung',
    jp_severe_home: 'Mit Schwerbehinderung, bei dir lebende Angehörige',
    tw_preschool: 'Deine Kinder bis 6',
    tw_minors: 'Deine Kinder von 7 bis 17',
    tw_students: 'Kinder im Studium',
    tw_others: 'Eltern und andere Unterhaltsberechtigte',
    tw_over70: 'Davon Eltern und Großeltern ab 70',
    tw_disabled: 'Davon mit Behindertenausweis, dich mitgezählt',
    tw_in_care: 'Davon dauerhaft pflegebedürftig, dich mitgezählt',
    gb_children: 'Kinder',
    ie_courses: 'Studiengänge, für die du Gebühren zahlst',
    ie_incapacitated: 'Dauerhaft erwerbsunfähige Kinder',
    ie_relatives: 'Angehörige, denen du Unterhalt zahlst',
    ie_insured_children: 'Kinder in einer Krankenversicherung, die dein Arbeitgeber zahlt',
    ie_blind: 'Blindheit bei dir oder deinem Ehepartner',
    us_in_care: 'Kinder unter 13 oder mit Behinderung in Tagesbetreuung',
    us_dependents: 'Weitere Unterhaltsberechtigte',
    us_students: 'Studierende in den ersten vier Studienjahren',
    us_blind: 'Blindheit bei dir oder deinem Ehepartner',
    au_children: 'Unterhaltsberechtigte Kinder',
    au_uncovered: 'Monate ohne private Krankenhausversicherung',
    ca_disabled_children: 'Davon mit Disability Tax Credit',
    de_children: 'Kinder, für die du Kindergeld erhältst',
    de_under_14: 'Davon unter 14',
    de_students: 'Volljährige Kinder in Ausbildung mit auswärtiger Unterbringung',
    de_relatives: 'Bedürftige Angehörige, die du finanziell unterstützt',
    fr_children: 'Kinder, die bei dir leben',
    fr_shared: 'Kinder mit geteiltem Sorgerecht',
    fr_under_6: 'Davon am 1. Januar unter 6',
    fr_disabled: 'Du oder Haushaltsmitglieder mit Behindertenausweis',
    fr_elders: 'Du oder dein Ehepartner, über 65 oder mit Behinderung',
    fr_adults: 'Volljährige Kinder, die du unterstützt und nicht in deiner Erklärung angibst',
    es_children: 'Kinder',
    es_under_3: 'Davon unter 3',
    es_parents_65: 'Eltern von 65 bis 74',
    es_parents_75: 'Eltern ab 75',
    es_disabled_children: 'Kinder, 33-64 %',
    es_severe_children: 'Kinder, mindestens 65 %',
    es_disabled_parents: 'Eltern, 33-64 %',
    es_severe_parents: 'Eltern, mindestens 65 %',
    it_parents: 'Eltern oder Großeltern, die bei dir leben',
    pt_shared: 'Davon Kinder, die die Hälfte der Zeit beim anderen Elternteil leben',
    pt_parents: 'Eltern oder Großeltern, die bei dir leben',
    pt_disabled_family: 'Davon mit einer Behinderung von mindestens 60 %',
    pl_children: 'Kinder',
    no_special: 'Ab 12 mit besonderem Betreuungsbedarf',
    dk_supported: 'Auswärts lebende Kinder, für die du Unterhalt zahlst',
    ua_insured:
      'Dein Ehepartner, deine Eltern oder Kinder, für deren Lebensversicherung oder Rente du zahlst',
    br_pupils:
      'Du und Angehörige, deren Schulgeld du zahlst, auch aufgrund eines Gerichtsbeschlusses',
    mx_kindergarten: 'Preescolar',
    mx_primary: 'Primaria',
    mx_secondary: 'Secundaria',
    mx_technical: 'Profesional técnico',
    mx_high: 'Bachillerato',
    mx_relatives: 'Ehepartner, Eltern, Großeltern, Kinder oder Enkel mit geringem Einkommen',
    cn_whole: 'Von mir in voller Höhe geltend gemacht',
    cn_shared: 'Je zur Hälfte aufgeteilt',
    cn_siblings: 'Geschwister',
    cn_months_home: 'Ohne Miete oder Darlehen',
    cn_months_study: 'Ohne Studium',
    cn_months_child: 'Vor der Geburt eines Kindes',
    cn_months_elder: 'Vor dem 60. Geburtstag des Elternteils',
    ca_infirm:
      'Erwachsene Angehörige mit geringem Einkommen, die wegen Krankheit oder Behinderung auf dich angewiesen sind',
  },
  groups: {
    kr_retirement: {
      title: 'Altersvorsorge & IRP',
      allowed: 'Deine eigenen Einzahlungen auf ein Altersvorsorgekonto oder in einen IRP',
      not_allowed: 'Arbeitgeberanteil\nKonto deines Ehepartners',
    },
    th_retirement: {
      title: 'Altersvorsorge',
      allowed:
        'Provident Fund, GPF, RMF und National Savings Fund\nFür die Rentenversicherung bleibt der ungenutzte Rest',
      not_allowed: 'Arbeitgeberbeiträge\nThai ESG mit eigenem Höchstbetrag',
    },
    th_life: {
      title: 'Lebens- & Krankenversicherung',
      allowed: 'Deine Lebensversicherung und innerhalb derselben Grenze deine Krankenversicherung',
      not_allowed: 'Versicherungen für Kinder\nArztrechnungen',
    },
    mx_general: {
      title: 'Allgemeiner Höchstbetrag',
      allowed:
        'Gilt gemeinsam für Behandlungskosten, Brillen, Krankenversicherung, Hypothekenzinsen, Schulbus, Bestattungen und Spenden',
      not_allowed:
        'Unterrichtsgebühren, Altersvorsorge und behinderungsbedingte Kosten mit jeweils eigenen Höchstbeträgen',
    },
    tr_schooling: {
      title: 'Bildung & Gesundheit',
      allowed: 'Für beides zusammen gilt ein Zehntel des Einkommens laut Steuererklärung',
      not_allowed: 'Versicherungsprämien mit eigenem Höchstbetrag',
    },
  },
  lines: {
    hk_basic: {
      title: 'Grundfreibetrag',
      allowed: 'Alle, die in Hongkong Gehalt versteuern',
    },
    hk_married: {
      title: 'Ehegattenfreibetrag',
      allowed: 'Ehepartner ohne Gehalt\nGemeinsam veranlagte Paare',
    },
    hk_child: {
      title: 'Kinderfreibetrag',
      allowed:
        'Unverheiratete Kinder unter 18\nBis 24 in Vollzeitausbildung\nDoppelter Betrag in den ersten beiden Steuerjahren',
    },
    hk_single_parent: {
      title: 'Freibetrag für Alleinerziehende',
      allowed: 'Alleinige oder überwiegende Betreuung eines Kindes, das du geltend machst',
    },
    hk_parent: {
      title: 'Eltern und Großeltern',
      allowed: 'Ab 55 mit Wohnsitz in Hongkong\nDoppelter Betrag, wenn sie bei dir leben',
    },
    hk_sibling: {
      title: 'Geschwister',
      allowed:
        'Unverheiratet und überwiegend von dir betreut, mit denselben Altersgrenzen wie für Kinder',
    },
    hk_disabled: {
      title: 'Freibetrag bei eigener Behinderung',
      allowed: 'Alle mit Anspruch auf Disability Allowance',
    },
    hk_disabled_dependant: {
      title: 'Angehörige mit Behinderung',
      allowed: 'Angehörige, die du geltend machst und die Anspruch auf Disability Allowance haben',
    },
    hk_education: {
      title: 'Eigene Weiterbildung',
      allowed:
        'Kursgebühren für berufliche Weiterbildung bei einem anerkannten Anbieter\nPrüfungsgebühren für einen Berufsabschluss',
      not_allowed:
        'Hobbykurse und Privatunterricht\nVom Arbeitgeber oder einem Fonds erstattete Gebühren',
    },
    hk_rent: {
      title: 'Miete',
      allowed:
        'Miete für deinen Hauptwohnsitz mit abgestempeltem Mietvertrag\nIn der Miete enthaltene Verwaltungskosten',
      not_allowed: 'Sozialwohnungen\nVermietung durch Angehörige oder deine eigene Firma',
    },
    hk_home_loan: {
      title: 'Zinsen für Wohnungsdarlehen',
      allowed:
        'Dein Anteil an den Zinsen für dein selbst bewohntes Eigenheim\nFür insgesamt 20 Steuerjahre',
      not_allowed: 'Tilgung des Darlehens\nZinsen aus der Zeit vor deinem Einzug',
    },
    hk_mpf: {
      title: 'MPF-Beiträge',
      allowed: 'Dein eigener Pflichtbeitrag von 5 %\nORSO-Beiträge bis zur gleichen Höhe',
      not_allowed: 'Die 5 % deines Arbeitgebers\nReguläre freiwillige Beiträge',
    },
    hk_vhis: {
      title: 'Freiwilliger Krankenschutz (VHIS)',
      allowed:
        'Beiträge für einen zertifizierten VHIS-Tarif\nTarife für Ehepartner, Kinder, Eltern oder Geschwister',
      not_allowed:
        'Krankenversicherung ohne VHIS-Zertifizierung\nLebensversicherungsanteil einer Police',
    },
    hk_annuity: {
      title: 'Rente & freiwillige MPF-Beiträge',
      allowed:
        'Einzahlungen auf dein eigenes TVC-Konto\nBeiträge für eine zertifizierte aufgeschobene Rentenversicherung',
      not_allowed: 'Reguläre freiwillige MPF-Beiträge\nNicht zertifizierte Rentenversicherungen',
    },
    hk_care_home: {
      title: 'Pflegeheim für Eltern',
      allowed: 'Unterkunft, Verpflegung und Pflege in einem zugelassenen Pflegeheim in Hongkong',
      not_allowed:
        'Über das Heim abgerechnete Behandlungskosten\nElternteile, für die du auch den Freibetrag nutzt',
    },
    hk_fertility: {
      title: 'Kinderwunschbehandlung',
      allowed:
        'IVF und zugehörige Untersuchungen und Medikamente in einem zugelassenen Zentrum in Hongkong, mit unterschriebenem Nachweis des Zentrums',
      not_allowed:
        'Behandlung außerhalb Hongkongs\nEinfrieren von Eizellen ohne medizinischen Grund',
    },
    hk_work_costs: {
      title: 'Berufliche Ausgaben',
      allowed: 'Pflichtbeitrag für einen Berufsverband\nReinigung einer vorgeschriebenen Uniform',
      not_allowed: 'Fahrten zur Arbeit und zurück\nErstattungen des Arbeitgebers',
    },
    hk_let_interest: {
      title: 'Kreditzinsen für Mietobjekte',
      allowed: 'Zinsen für den Kredit zum Kauf des vermieteten Wohnraums',
      not_allowed: 'Monate mit Leerstand oder Eigennutzung\nKredittilgung',
    },
    hk_rental_expense: {
      title: 'Abgaben und Mietausfälle',
      allowed: 'Von dir als Eigentümer gezahlte Immobilienabgaben\nUneinbringliche Mietforderungen',
      not_allowed:
        'Reparaturen und Verwaltungskosten, für die pauschal ein Fünftel der Miete abgezogen wird',
    },
    hk_donations: {
      title: 'Spenden',
      allowed:
        'Geldspenden an Organisationen auf der Liste des IRD oder an den Staat für wohltätige Zwecke',
      not_allowed:
        'Lose, Eintrittskarten für Veranstaltungen und Basare\nSpenden von insgesamt unter 100 HK$ im Jahr',
    },
    vn_self: {
      title: 'Persönlicher Freibetrag',
      allowed: 'Für alle Ansässigen mit Gehalt, jeweils für das ganze Jahr',
    },
    vn_dependants: {
      title: 'Unterhaltsberechtigte',
      allowed: 'Jede registrierte unterhaltsberechtigte Person für das ganze Jahr',
    },
    vn_insurance: {
      title: 'Pflichtversicherungen',
      allowed: 'Vom Gehalt abgezogene Beiträge zur Sozial-, Kranken- und Arbeitslosenversicherung',
      not_allowed: 'Arbeitgeberanteil',
    },
    vn_medical: {
      title: 'Krankheitskosten',
      allowed:
        'Behandlung in Vietnam, die auf der Liste der Krankenversicherung steht, für dich oder eine unterhaltsberechtigte Person\nRechnung und Kostenaufstellung des Krankenhauses',
      not_allowed:
        'Behandlung außerhalb dieser Liste oder im Ausland\nVon Versicherung oder Arbeitgeber übernommene Kosten\nAbrechnung durch den Arbeitgeber',
    },
    vn_tuition: {
      title: 'Bildungsgebühren',
      allowed:
        'Gebühren von der Vorschule bis zur Universität oder für einen Berufskurs\nFür dich oder eine unterhaltsberechtigte Person, mit Rechnung',
      not_allowed:
        'Schulen im Ausland und andere Kosten als Unterrichtsgebühren\nAbrechnung durch den Arbeitgeber',
    },
    vn_pension_life: {
      title: 'Renten- & Lebensversicherung',
      allowed:
        'Freiwillige Rentenversicherungen und Lebensversicherungsbeiträge\nEinzahlungen deines Arbeitgebers für dich zählen zum Höchstbetrag',
      not_allowed: 'Krankenversicherung und Sparprodukte',
    },
    vn_voluntary_insurance: {
      title: 'Freiwillige Sozialversicherung',
      allowed:
        'Selbst abgeschlossene freiwillige Sozial- oder Krankenversicherung\nVorgeschriebene Berufshaftpflichtversicherung',
      not_allowed: 'Private Krankenversicherung\nStaatlicher Anteil',
    },
    vn_charity: {
      title: 'Spenden',
      allowed:
        'Staatlich anerkannte Wohltätigkeits- und Bildungsfonds\nHeime für Kinder, Menschen mit Behinderung oder ältere Menschen',
      not_allowed: 'Direkte Geldzuwendungen an Einzelpersonen',
    },
    vn_hardship: {
      title: 'Katastrophen & schwere Krankheit',
      allowed:
        'Reparaturen nach Brand, Überschwemmung oder Unfall\nBehandlung einer gelisteten schweren Krankheit nach Zustimmung des Finanzamts',
      not_allowed:
        'Auch als Krankheitskosten geltend gemachte Beträge\nVon der Versicherung übernommene Kosten',
    },
    kr_employment: {
      title: 'Arbeitnehmerabzug',
      allowed: 'Für alle Beschäftigten nach Höhe des Arbeitslohns',
    },
    kr_people: {
      title: 'Du und deine Familie',
      allowed:
        'Du sowie Ehepartner, Eltern und Kinder mit geringem Einkommen\nMehr ab 70, bei Behinderung oder für Alleinerziehende',
    },
    kr_family_credit: {
      title: 'Kinder & Heirat',
      allowed:
        'Bis 2016 geborene Kinder\nGeburt, Adoption oder Heirat im Steuerjahr, soweit gesetzlich vorgesehen',
    },
    kr_pension: {
      title: 'Gesetzliche Rentenversicherung',
      allowed: 'Dein eigener Anteil laut Gehaltsbescheinigung',
      not_allowed: 'Arbeitgeberanteil',
    },
    kr_social: {
      title: 'Kranken- & Arbeitslosenversicherung',
      allowed: 'Dein Anteil an Kranken-, Pflege- und Arbeitslosenversicherung',
      not_allowed: 'Arbeitgeberanteil',
    },
    kr_credit_card: {
      title: 'Kreditkarte',
      allowed:
        'Alltagsausgaben über einem Viertel deines Gehalts\nKarten von Ehepartner, Eltern und Kindern mit geringem Einkommen\nAb 2027 auch Bus- und Bahnfahrten',
      not_allowed:
        'Versorgungsrechnungen, Steuern und Neuwagen\nSchulgeld, Ausgaben im Ausland oder Karten von Geschwistern',
    },
    kr_debit_card: {
      title: 'Debitkarte & Barzahlungsbelege',
      allowed:
        'Debitkartenzahlungen und Barzahlungen mit Beleg (현금영수증)\nAb 2027 auch Bus- und Bahnfahrten',
      not_allowed:
        'Versorgungsrechnungen, Steuern und Neuwagen\nBereits als Miete oder Versicherung erfasste Beträge',
    },
    kr_culture: {
      title: 'Kultur & Sport',
      allowed:
        'Bücher, Filme, Veranstaltungen und Museen\nEintritt ins Fitnessstudio und Schwimmbad',
      not_allowed:
        'Kurse und Personal Training\nBücher, deren Kartenzahlung oben schon zählt\nDer höhere Satz 2026 bei einem Gehalt über 70 Mio. ₩',
    },
    kr_market: {
      title: 'Traditionelle Märkte',
      allowed: 'Einkäufe auf einem registrierten traditionellen Markt',
      not_allowed: 'Supermärkte und Onlineshops',
    },
    kr_transport: {
      title: 'Öffentliche Verkehrsmittel',
      allowed: 'Busse, U-Bahnen und Züge',
      not_allowed: 'Taxis und Flüge',
    },
    kr_housing_savings: {
      title: 'Sparen für den Wohnungserwerb',
      allowed: 'Einzahlungen auf ein 주택청약종합저축-Konto',
      not_allowed:
        'Vorzeitig aufgelöstes Konto\nHaushalt mit Wohneigentum oder Gehalt über 70 Mio. ₩',
    },
    kr_jeonse: {
      title: 'Jeonse-Darlehen',
      allowed: 'Tilgung und Zinsen für ein Kautionsdarlehen',
      not_allowed: 'Darlehen, das du mehr als drei Monate nach dem Einzug aufgenommen hast',
    },
    kr_mortgage: {
      title: 'Hypothekenzinsen',
      allowed: 'Zinsen für dein eigenes Darlehen für dein einziges Eigenheim',
      not_allowed:
        'Tilgung des Darlehens\nZweitwohnung oder Eigenheim über der Preisgrenze\nAb 2027 ein neues Darlehen für eine Wohnung, in der du nicht selbst wohnst',
    },
    kr_rent: {
      title: 'Monatsmiete',
      allowed:
        'Miete für eine Wohnung, ein Officetel oder ein Goshiwon, wo du gemeldet bist\nÜberweisungen und Mietvertrag als Nachweise\nAb 2027 erhalten junge Arbeitnehmer 17 %, hier nicht eingerechnet',
      not_allowed:
        'Kaution\nGehalt über 80 Mio. ₩ oder Gesamteinkommen über 70 Mio. ₩\nWohnung über 85 m² mit einem amtlichen Preis über 400 Mio. ₩\nAls Kartenausgabe erfasste Miete',
    },
    kr_umbrella: {
      title: 'Yellow Umbrella',
      allowed: 'Einzahlungen Selbstständiger in 노란우산',
      not_allowed: 'Zahlungen für andere',
    },
    kr_growth_fund: {
      title: 'Nationaler Wachstumsfonds',
      allowed: 'Einzahlungen auf das 국민성장펀드-Konto seit Mai 2026',
      not_allowed:
        'Innerhalb von drei Jahren entnommenes Geld\nPersonen mit über 20 Mio. ₩ Zinsen und Dividenden in einem der letzten drei Jahre',
    },
    kr_medical_self: {
      title: 'Gesundheit: du, 65+, Kleinkinder',
      allowed:
        'Krankenhaus und Medikamente für dich, Personen ab 65, Kinder unter 6 am 1. Januar oder Angehörige mit Behinderung\nBrillen und Betreuung im Wochenbettzentrum bis zum jeweiligen Höchstbetrag',
      not_allowed:
        'Erstattungen der Versicherung\nSchönheitsoperationen und Nahrungsergänzungsmittel',
    },
    kr_medical_family: {
      title: 'Gesundheit: übrige Familie',
      allowed:
        'Krankenhaus und Medikamente für Ehepartner, Kinder und weitere Personen, die du unterstützt',
      not_allowed:
        'Erstattungen der Versicherung\nSchönheitsoperationen und Nahrungsergänzungsmittel',
    },
    kr_fertility: {
      title: 'Kinderwunschbehandlung',
      allowed: 'Behandlung und verordnete Medikamente bei Unfruchtbarkeit',
      not_allowed: 'Von einem öffentlichen Programm übernommene Kosten',
    },
    kr_education_self: {
      title: 'Eigene Ausbildung',
      allowed:
        'Studium, weiterführendes Studium und anerkannte Berufsausbildung\nRückzahlung deines eigenen Studienkredits',
      not_allowed: 'Sprach- und Hobbykurse\nVom Arbeitgeber übernommene Kosten',
    },
    kr_education_school: {
      title: 'Schule & Vorschule',
      allowed:
        'Gebühren, Mahlzeiten und Uniformen bis zum Höchstbetrag je Kind\nVorschule sowie Kunst- oder Sportkurse für die Jüngsten',
      not_allowed: 'Private Lerninstitute für Schulkinder',
    },
    kr_education_university: {
      title: 'Studiengebühren für Angehörige',
      allowed:
        'Studiengebühren für Kinder, Ehepartner oder Geschwister, egal wie viel sie verdienen',
      not_allowed:
        'Weiterführendes Studium von Angehörigen\nDurch ein Stipendium oder ein eigenes Darlehen der Studierenden gedeckte Kosten',
    },
    kr_insurance: {
      title: 'Versicherungen',
      allowed:
        'Lebens-, Unfall- und Kfz-Versicherung für dich oder eine unterhaltsberechtigte Person',
      not_allowed: 'Sparversicherungen\nVersicherungen für Personen ohne Unterhaltsanspruch',
    },
    kr_pension_savings: {
      title: 'Altersvorsorge',
      allowed: 'Deine Einzahlungen auf ein 연금저축-Konto',
      not_allowed: 'Konto deines Ehepartners',
    },
    kr_irp: {
      title: 'Altersvorsorgekonto (IRP)',
      allowed:
        'Deine eigenen Einzahlungen in einen IRP- oder DC-Plan\nAb 2027 erhalten junge Arbeitnehmer 15 %, hier nicht eingerechnet',
      not_allowed: 'Arbeitgeberanteil',
    },
    kr_donations: {
      title: 'Spenden',
      allowed: 'Registrierte Wohltätigkeitsorganisationen und Gewerkschaftsbeiträge',
      not_allowed: 'Familienverbände und Klassentreffen',
    },
    kr_hometown: {
      title: 'Heimatspende',
      allowed:
        'Deine eigene Spende an eine andere Gemeinde als deinen Wohnort\nAb 2027 bringen Spenden an manche Regionen mehr, hier nicht eingerechnet',
      not_allowed: 'Spende im Namen einer anderen Person',
    },
    kr_political: {
      title: 'Politische Spenden',
      allowed: 'Deine eigene Spende an eine Partei oder ihren Unterstützerfonds',
      not_allowed: 'Unternehmensspende',
    },
    th_expenses: {
      title: 'Berufliche Ausgaben',
      allowed: 'Gehalt und freiberufliche Honorare: die Hälfte davon bis zum Höchstbetrag',
    },
    th_senior: {
      title: 'Ab 65 oder mit Behinderung',
      allowed: 'Wird zuerst von deinem Einkommen abgezogen',
    },
    th_self: {
      title: 'Persönlicher Freibetrag',
      allowed: 'Alle, die eine Erklärung abgeben',
    },
    th_spouse: {
      title: 'Ehepartner',
      allowed: 'Ehepartner ohne Einkommen oder bei gemeinsamer Erklärung',
    },
    th_children: {
      title: 'Kinder',
      allowed: 'Mehr ab dem zweiten Kind bei Geburt ab 2018',
    },
    th_parents: {
      title: 'Eltern',
      allowed: 'Ab 60 mit geringem Einkommen, einmal je Elternteil',
    },
    th_disabled: {
      title: 'Angehörige mit Behinderung',
      allowed: 'Personen, in deren Behindertenausweis du als Betreuungsperson stehst',
    },
    th_social: {
      title: 'Sozialversicherung',
      allowed: 'Deine eigenen Beiträge nach Abschnitt 33, 39 oder 40',
      not_allowed: 'Arbeitgeberanteil',
    },
    th_provident_fund: {
      title: 'Provident Fund',
      allowed:
        'Deine eigenen Beiträge zu einem Provident Fund oder einem Fonds für Privatschullehrer',
      not_allowed: 'Arbeitgeberbeiträge',
    },
    th_life: {
      title: 'Lebensversicherung',
      allowed: 'Thailändische Verträge mit mindestens zehn Jahren Laufzeit',
      not_allowed:
        'Zusatzversicherungen\nVerträge, die jährlich mehr als ein Fünftel der Prämie zurückzahlen',
    },
    th_health: {
      title: 'Krankenversicherung',
      allowed: 'Deine eigene Krankenversicherung',
      not_allowed: 'Arztrechnungen\nVersicherung des Ehepartners oder eines Kindes',
    },
    th_parents_health: {
      title: 'Krankenversicherung der Eltern',
      allowed:
        'Krankenversicherungen für Eltern mit geringem Einkommen\nEin gemeinsamer Höchstbetrag für alle, den du mit mitzahlenden Geschwistern teilst',
      not_allowed: 'Schwiegereltern, wenn dein Ehepartner Einkommen hat',
    },
    th_rmf: {
      title: 'RMF',
      allowed: 'Dieses Jahr gekaufte Anteile, die du fünf Jahre und bis zum Alter von 55 hältst',
      not_allowed: 'Aus einem Provident Fund übertragene Anteile',
    },
    th_annuity: {
      title: 'Rentenversicherung',
      allowed:
        'Rentenversicherungen mit zehn Jahren Laufzeit oder mehr, die ab 55 auszahlen\nSie nutzen zuerst den Spielraum, der bei der Lebensversicherung übrig bleibt',
      not_allowed: 'Gewöhnliche Lebensversicherung',
    },
    th_nsf: {
      title: 'National Savings Fund',
      allowed: 'Deine eigenen Einzahlungen in กอช.',
      not_allowed: 'Staatliche Beiträge',
    },
    th_thai_esg: {
      title: 'Thai ESG',
      allowed:
        'Bis zum 31. Dezember gekaufte Anteile, die du für die vorgeschriebene Anzahl von Jahren hältst',
      not_allowed: 'SSF und gewöhnliche Fonds',
    },
    th_mortgage: {
      title: 'Zinsen für Wohnungsdarlehen',
      allowed:
        'Zinsen für ein Darlehen, das durch dein selbst bewohntes Eigenheim besichert ist\nGleichmäßig auf alle Darlehensnehmer aufgeteilt',
      not_allowed: 'Tilgung des Darlehens',
    },
    th_maternity: {
      title: 'Schwangerschaftsvorsorge & Geburt',
      allowed: 'Vorsorgeuntersuchungen, Medikamente und Geburt mit Belegen',
      not_allowed: 'Von Sozialversicherung oder Versicherung übernommene Kosten',
    },
    th_solar: {
      title: 'Solaranlage auf dem Dach',
      allowed: 'Eine netzgekoppelte Anlage bis 10 kW zu Hause mit e-Tax-Rechnung',
      not_allowed: 'Anlagen ohne Netzanschluss\nPapierrechnungen',
    },
    th_flood_home: {
      title: 'Hochwasserschäden am Haus',
      allowed:
        'Reparaturen und Material nach einem Hochwasser ab dem 15. Mai in einem ausgewiesenen Katastrophengebiet',
      not_allowed:
        'Nicht fest eingebaute Möbel und Geräte\nSchäden außerhalb eines ausgewiesenen Gebiets',
    },
    th_flood_car: {
      title: 'Hochwasserschäden am Fahrzeug',
      allowed:
        'Reparaturen an Auto oder Motorrad nach einem Hochwasser ab dem 15. Mai in einem ausgewiesenen Katastrophengebiet',
      not_allowed: 'Schäden außerhalb eines ausgewiesenen Gebiets',
    },
    th_new_home: {
      title: 'Neubau eines Eigenheims',
      allowed:
        'Was du vom 9. April 2024 bis 31. Dezember 2025 an eine für die Mehrwertsteuer registrierte Baufirma gezahlt hast, im Jahr der Fertigstellung des Hauses\nNur volle Millionen zählen',
      not_allowed:
        'Alles, was seit Januar 2026 gezahlt wurde\nRenovierung sowie Arbeiten, die außerhalb dieses Zeitraums begonnen wurden',
    },
    th_art: {
      title: 'Thailändische Kunst',
      allowed:
        'Bildende Kunst von National-, Silpathorn- oder registrierten Künstlern mit Steuerrechnung',
      not_allowed: 'Werke anderer Künstler und Souvenirs',
    },
    th_political: {
      title: 'Parteispenden',
      allowed:
        'Spenden thailändischer Staatsangehöriger an eine registrierte Partei\nAb 2027 nur über e-Donation',
      not_allowed: 'Unternehmensspenden',
    },
    th_donations_double: {
      title: 'Doppelt abziehbare Spenden',
      allowed:
        'Schulen, Hochschulen, staatliche Krankenhäuser, Sportverbände und gelistete Stiftungen\nNur über e-Donation',
      not_allowed: 'Unten bereits erfasste Spenden',
    },
    th_donations: {
      title: 'Sonstige Spenden',
      allowed: 'Tempel, Stiftungen und Wohltätigkeitsorganisationen über e-Donation',
      not_allowed:
        'Papierbelege dieser Einrichtungen seit Januar 2026\nSpenden deines Ehepartners, wenn er kein Einkommen hat',
    },
    jp_employment: {
      title: 'Arbeitnehmerabzug',
      allowed: 'Für alle Beschäftigten nach Tabelle',
    },
    jp_basic: {
      title: 'Grundfreibetrag',
      allowed: 'Für alle, mit steigendem Einkommen weniger',
    },
    jp_spouse: {
      title: 'Ehepartner',
      allowed:
        'Ehepartner mit geringem Gehalt, wenn dein eigenes Einkommen höchstens 10 Mio. ¥ beträgt',
    },
    jp_relatives: {
      title: 'Unterhaltsberechtigte',
      allowed: 'Angehörige ab 16 mit geringem Einkommen\nMehr von 19 bis 22 und ab 70',
    },
    jp_disability: {
      title: 'Behinderung',
      allowed:
        'Du oder ein von dir unterstützter Ehepartner oder Angehöriger mit einem Gehalt bis 1,36 Mio. ¥\nNachweis der Behinderung oder ab 65 die Anerkennung durch die Gemeinde',
    },
    jp_alone: {
      title: 'Alleinerziehende oder Witwen',
      allowed: 'Alleinerziehende oder Witwen mit einem Einkommen bis 5 Mio. ¥',
    },
    jp_working_student: {
      title: 'Erwerbstätige Studierende',
      allowed: 'Studierende mit geringem eigenem Einkommen',
    },
    jp_social: {
      title: 'Sozialversicherung',
      allowed:
        'Von dir gezahlte Renten-, Kranken-, Pflege- und Arbeitslosenversicherung\nAuch für deine Familie, wenn du die Beiträge bezahlt hast',
      not_allowed: 'Von der Rente eines Angehörigen abgezogene Beiträge',
    },
    jp_ideco: {
      title: 'iDeCo',
      allowed: 'Deine eigenen im Kalenderjahr abgebuchten Beiträge',
      not_allowed:
        'Einzahlungen in den iDeCo deines Ehepartners\nBeiträge deines Arbeitgebers, die auch deine eigene Grenze senken',
    },
    jp_mutual_aid: {
      title: 'Hilfsfonds für Kleinunternehmen',
      allowed: 'Deine eigenen Einzahlungen in 小規模企業共済',
      not_allowed: 'Zahlungen für andere',
    },
    jp_life: {
      title: 'Lebensversicherung',
      allowed: 'Beiträge laut Versicherungsbescheinigung für Verträge ab 2012',
      not_allowed:
        'Erhaltene Überschussbeteiligungen\nSparversicherungen mit weniger als fünf Jahren Laufzeit',
    },
    jp_life_medical: {
      title: 'Kranken- & Pflegeversicherung',
      allowed: 'Krankenhaus-, Krebs- und Pflegeversicherungen mit Vertragsbeginn ab 2012',
      not_allowed: 'Gesetzliche Krankenversicherung, die oben eingetragen wird',
    },
    jp_life_pension: {
      title: 'Private Rentenversicherung',
      allowed: 'Verträge mit Rentenzusatzklausel (税制適格特約)',
      not_allowed: 'Variable Rentenversicherungen ohne diese Klausel',
    },
    jp_earthquake: {
      title: 'Erdbebenversicherung',
      allowed: 'Versicherung für dein selbst bewohntes Zuhause und deinen Hausrat',
      not_allowed: 'Anteil für die Feuerversicherung',
    },
    jp_medical: {
      title: 'Krankheitskosten',
      allowed:
        'Behandlung, verordnete Medikamente und Zahnversorgung für die Familie, mit der du zusammenlebst\nBahn- oder Busfahrt zum Krankenhaus',
      not_allowed: 'Vorsorgeuntersuchungen und Vitamine\nBenzin und Parkgebühren',
    },
    jp_self_medication: {
      title: 'Selbstmedikation',
      allowed: 'Für diese Regelung gekennzeichnete Medikamente aus der Apotheke',
      not_allowed:
        'Gleichzeitiger Abzug von Krankheitskosten, da nur eine der beiden Optionen zählt\nJahr ohne Vorsorgeuntersuchung oder Impfung',
    },
    jp_casualty: {
      title: 'Katastrophen & Diebstahl',
      allowed: 'Kosten durch Katastrophen oder Diebstahl nach Abzug der Versicherungsleistung',
      not_allowed: 'Betrug\nFerienhäuser und Wertsachen',
    },
    jp_donations: {
      title: 'Furusato & andere Spenden',
      allowed:
        'Furusato nozei und Spenden an anerkannte Einrichtungen\nDer Großteil von Furusato nozei mindert die hier nicht ausgewiesene Einwohnersteuer des Folgejahres',
      not_allowed:
        'Spenden im One-Stop-Verfahren, wenn du keine Steuererklärung abgibst\nZahlungen für die Aufnahme in eine Schule',
    },
    jp_npo: {
      title: 'Spenden an zertifizierte NPOs',
      allowed:
        'Zertifizierte NPOs und gemeinnützige Einrichtungen, wenn die Steuergutschrift günstiger ist als der Einkommensabzug',
      not_allowed: 'Furusato-Spenden\nOben bereits erfasste Spenden',
    },
    jp_home_loan: {
      title: 'Gutschrift für Wohnungsdarlehen',
      allowed:
        'Restschuld am Jahresende laut Bescheinigung des Kreditgebers\nDer verbleibende Teil der Gutschrift mindert die hier nicht ausgewiesene Einwohnersteuer',
      not_allowed:
        'Darlehen von Angehörigen oder mit weniger als zehn Jahren Laufzeit\nJahr, in dem du nicht selbst dort wohnst',
    },
    tw_interest: {
      title: 'Bankzinsen',
      allowed: 'Zinsen auf Bankguthaben vor Steuern',
      not_allowed: 'Zinsen auf Postsparbücher\nAn der Quelle besteuerte Anleihe- und Wechselzinsen',
    },
    tw_dividends: {
      title: 'Dividenden',
      allowed: 'Dividenden taiwanischer Unternehmen vor Steuern',
      not_allowed: 'Ausländische Dividenden',
    },
    tw_exemption: {
      title: 'Freibeträge',
      allowed:
        'Du, dein Ehepartner und jede unterhaltsberechtigte Person\nMehr ab 70 und für eigene minderjährige Kinder',
    },
    tw_standard: {
      title: 'Pauschalabzug',
      allowed: 'Alle, deren Einzelabzüge nicht höher sind',
    },
    tw_salary: {
      title: 'Gehaltsabzug',
      allowed: 'Jede Person mit Gehalt',
    },
    tw_savings: {
      title: 'Abzug für Spareinkünfte',
      allowed: 'Zinsen auf Bankguthaben des Haushalts',
    },
    tw_disability: {
      title: 'Behinderung',
      allowed: 'Alle im Haushalt mit Behindertenausweis',
    },
    tw_preschool: {
      title: 'Kinder im Vorschulalter',
      allowed: 'Deine eigenen Kinder bis 6, mehr ab dem zweiten Kind',
    },
    tw_care: {
      title: 'Langzeitpflege',
      allowed:
        'Pflegestufe 2 bis 8 mit genutzten Leistungen, 90 Tage im Pflegeheim oder Anspruch auf eine ausländische Pflegekraft\nNur solange kein Einkommen mit 20 % und keine Dividenden mit 28 % besteuert werden',
    },
    tw_living: {
      title: 'Differenz zum Existenzminimum',
      allowed:
        'Der Teil der grundlegenden Lebenshaltungskosten, den deine übrigen Abzüge nicht decken',
    },
    tw_rent: {
      title: 'Miete',
      allowed: 'Miete für deine Wohnung oder die eines studierenden Kindes\nWohnheim',
      not_allowed:
        'Durch Mietzuschuss gedeckter Anteil\nGewerblich genutzte Wohnung oder Wohnung im Ausland',
    },
    tw_tuition: {
      title: 'Studiengebühren',
      allowed: 'Gebühren für ein Kind an einer Universität oder Hochschule, auch im Ausland',
      not_allowed:
        'Deine eigenen Gebühren oder die deines Ehepartners\nDie offene Universität und die ersten drei Jahre eines fünfjährigen Colleges\nWas der Staat davon bezahlt hat',
    },
    tw_social: {
      title: 'Kranken- & Sozialversicherung',
      allowed:
        'Nationale Kranken-, Arbeits- und Rentenversicherung für dich, deinen Ehepartner, Eltern und Kinder',
      not_allowed: 'Arbeitgeberanteil',
    },
    tw_insurance: {
      title: 'Lebens- & Krankenversicherung',
      allowed:
        'Lebens-, Kranken- und Unfallversicherungen bis zum Höchstbetrag je versicherter Person',
      not_allowed: 'Kfz- und Wohngebäudeversicherung\nVersicherungen für Geschwister',
    },
    tw_medical: {
      title: 'Behandlung & Geburt',
      allowed:
        'Öffentliche Krankenhäuser und Praxen oder solche mit Kassenvertrag, für alle im Haushalt',
      not_allowed:
        'Von der Versicherung übernommene Kosten\nKosmetische Behandlungen und Wochenbettzentren',
    },
    tw_mortgage: {
      title: 'Zinsen für Wohnungsdarlehen',
      allowed:
        'Zinsen für das Bankdarlehen, mit dem du dein Eigenheim gekauft hast, in dem einer von euch gemeldet ist, über deinem Sparabzug',
      not_allowed: 'Renovierungs- und Verbraucherkredite\nVermieteter Wohnraum',
    },
    tw_disaster: {
      title: 'Katastrophenschäden',
      allowed: 'Schäden durch Taifun, Erdbeben oder Brand mit Bescheinigung des Finanzamts',
      not_allowed: 'Durch Versicherungen oder Hilfsgelder gedeckte Schäden',
    },
    tw_charity: {
      title: 'Gemeinnützige Spenden',
      allowed: 'Registrierte Wohltätigkeitsorganisationen, Stiftungen und Kulturvereine',
      not_allowed: 'Spenden an Einzelpersonen\nNicht registrierte Gruppen',
    },
    tw_government: {
      title: 'Spenden an den Staat',
      allowed: 'Staatliche Stellen und Streitkräfte',
      not_allowed: 'Private Wohltätigkeitsorganisationen',
    },
    tw_political: {
      title: 'Politische Spenden',
      allowed:
        'Registrierte Kandidaten bis 100.000 NT$ je Kandidat, Parteien und politische Gruppen',
      not_allowed: 'Parteien mit weniger als 1 % der Stimmen bei der letzten Wahl',
    },
    gb_interest: {
      title: 'Guthabenzinsen',
      allowed: 'Zinsen von Banken und Bausparkassen',
      not_allowed: 'ISA-Zinsen',
    },
    gb_dividends: {
      title: 'Dividenden',
      allowed: 'Dividenden aus Aktien und Fonds',
      not_allowed: 'Dividenden in einem ISA oder einer Altersvorsorge',
    },
    gb_personal: {
      title: 'Persönlicher Freibetrag',
      allowed: 'Für alle, ab einem Einkommen über 100.000 £ sinkt der Betrag',
    },
    gb_marriage: {
      title: 'Marriage Allowance',
      allowed:
        'Vom Ehepartner oder eingetragenen Lebenspartner übertragen, wenn du den Basissatz zahlst (in Schottland bis zum mittleren Satz)',
    },
    gb_blind: {
      title: 'Blind Person’s Allowance',
      allowed:
        'Alle, die als hochgradig sehbehindert registriert sind\nIn Schottland und Nordirland alle, die keine Arbeit ausüben können, für die man sehen muss',
    },
    gb_subscriptions: {
      title: 'Berufsbeiträge',
      allowed: 'Organisationen auf der List 3 von HMRC, etwa ein Pflegeberufsregister',
      not_allowed: 'Lebenslange Mitgliedschaft\nVom Arbeitgeber gezahlte Beiträge',
    },
    gb_uniform: {
      title: 'Uniform & Werkzeug',
      allowed: 'HMRC-Pauschale für deinen Beruf oder selbst bezahlte Reinigung und Reparaturen',
      not_allowed: 'Alltagskleidung, auch wenn du sie nur bei der Arbeit trägst',
    },
    gb_mileage: {
      title: 'Beruflich gefahrene Meilen',
      allowed:
        'HMRC-Satz je Meile zu Kunden oder anderen Einsatzorten abzüglich der Zahlungen deines Arbeitgebers',
      not_allowed:
        'Arbeitsweg\nKraftstoff zusätzlich zur Pauschale oder Firmenwagen\nVoller Satz über 10.000 Meilen im Jahr, danach gelten 25 p, ab April 2027 35 p',
    },
    gb_travel: {
      title: 'Dienstreisen & Arbeitsmittel',
      allowed: 'Bahnfahrten, Hotels und Arbeitsmittel ausschließlich für den Beruf',
      not_allowed: 'Arbeitsweg\nErstattungen des Arbeitgebers',
    },
    gb_home_working: {
      title: 'Homeoffice',
      allowed: 'Wochenpauschale, wenn dir bei der Arbeit kein Büro zur Verfügung steht',
      not_allowed: 'Freiwillige Arbeit von zu Hause',
    },
    gb_pension: {
      title: 'Altersvorsorgebeiträge',
      allowed: 'Aus versteuertem Gehalt gezahlte Beiträge zur privaten Altersvorsorge',
      not_allowed:
        'Net Pay und Salary Sacrifice, da bereits vom Gehalt abgezogen\nArbeitgeberanteil\nInsgesamt mehr als 60.000 £ im Jahr, sofern aus den letzten drei Jahren kein Spielraum übrig ist',
    },
    gb_pension_gross: {
      title: 'Vorsorge ohne Steuererleichterung',
      allowed: 'Beiträge zu einem Vorsorgeplan, bei dem der Anbieter selbst nichts zuschießt',
      not_allowed: 'Vom Anbieter bereits aufgestockte Beträge',
    },
    gb_finance: {
      title: 'Darlehenszinsen für Vermieter',
      allowed: 'Hypothekenzinsen und Darlehensgebühren für vermieteten Wohnraum',
      not_allowed: 'Tilgung des Darlehens',
    },
    gb_eis: {
      title: 'EIS-Aktien',
      allowed: 'Neue Aktien mit EIS3-Bescheinigung',
      not_allowed: 'Aktien deines eigenen Arbeitgebers',
    },
    gb_seis: {
      title: 'SEIS-Aktien',
      allowed: 'Neue Aktien mit SEIS3-Bescheinigung',
      not_allowed: 'Von anderen gekaufte Aktien',
    },
    gb_vct: {
      title: 'VCT-Aktien',
      allowed: 'Neue Aktien eines Venture Capital Trust',
      not_allowed: 'Von anderen gekaufte Aktien',
    },
    gb_gift_aid: {
      title: 'Gift Aid-Spenden',
      allowed: 'Spenden mit Gift Aid-Erklärung',
      not_allowed: 'Eintrittskarten, Lose und Waren',
    },
    gb_shares: {
      title: 'Aktien- oder Grundstücksspenden',
      allowed:
        'Spenden börsennotierter Aktien oder britischer Grundstücke an eine Wohltätigkeitsorganisation',
      not_allowed: 'Spenden an einen Sportverein',
    },
    ie_dividends: {
      title: 'Dividenden',
      allowed:
        'Irische Dividenden vor Abzug der 25 %. Diese 25 % zählen als bereits gezahlte Steuer',
      not_allowed:
        'Ausländische Dividenden, die zu den sonstigen Einkünften zählen\nGetrennt besteuerte Guthabenzinsen und irische Fonds',
    },
    ie_personal: {
      title: 'Persönliche Steuergutschrift',
      allowed: 'Für alle, bei gemeinsamer Veranlagung der doppelte Betrag',
    },
    ie_work_credit: {
      title: 'Employee & Earned Income Credits',
      allowed: 'Für jeden von euch mit Gehalt oder Gewinnen',
    },
    ie_widowed: {
      title: 'Gutschrift für Verwitwete',
      allowed: 'Verwitwete ohne Steuergutschrift für Alleinerziehende',
    },
    ie_single_parent: {
      title: 'Gutschrift für Alleinerziehende',
      allowed: 'Ein Kind, das bei dir lebt, und ein erweiterter Tarifbereich zum Standardsatz',
    },
    ie_home_carer: {
      title: 'Home Carer Credit',
      allowed:
        'Ehepartner, der zu Hause jemanden betreut, wenn die Gutschrift günstiger ist als der erweiterte Tarifbereich',
    },
    ie_incapacitated: {
      title: 'Erwerbsunfähiges Kind',
      allowed: 'Jedes Kind, das dauerhaft nicht selbst für seinen Unterhalt aufkommen kann',
    },
    ie_relatives: {
      title: 'Unterhaltsberechtigte Angehörige',
      allowed: 'Angehörige mit geringem Einkommen, für die du aufkommst',
    },
    ie_age: {
      title: 'Altersgutschrift',
      allowed: 'Du oder dein Ehepartner ab 65',
    },
    ie_blind: {
      title: 'Steuergutschrift für Blinde',
      allowed: 'Mit augenärztlicher Bescheinigung',
    },
    ie_landlord: {
      title: 'Rental Income Relief',
      allowed: 'Ein Fünftel deines Vermietungsgewinns bis zum Höchstbetrag',
    },
    ie_health: {
      title: 'Krankheitskosten',
      allowed:
        'Hausarzt-, Facharzt- und Krankenhausrechnungen, verordnete Medikamente\nKronen, Wurzelbehandlungen und Zahnspangen mit Form Med 2',
      not_allowed: 'Füllungen, Zahnreinigung, Sehtests und Brillen\nErstattungen der Versicherung',
    },
    ie_rent: {
      title: 'Miete',
      allowed:
        'Deine Wohnung oder die Unterkunft deines studierenden Kindes während der Vorlesungszeit',
      not_allowed:
        'Kautionen und Nebenkosten\nMietverhältnisse mit HAP oder RAS oder mit einem Verwandten als Vermieter',
    },
    ie_tuition: {
      title: 'Studiengebühren',
      allowed:
        'Studiengebühren und Studierendenbeitrag\nNur der Teil über einem jährlichen Mindestbetrag zählt',
      not_allowed:
        'Einschreibe- und Prüfungsgebühren\nDurch Zuschüsse oder den Arbeitgeber gedeckte Kosten',
    },
    ie_mortgage: {
      title: 'Hypothekenzinsen',
      allowed:
        'Mehrbetrag der Zinsen für deinen Hauptwohnsitz gegenüber 2022\nRestschuld Ende 2022 zwischen 80.000 € und 500.000 €',
      not_allowed: 'Vermietete Immobilie\nGesamtzinsen, da nur die Erhöhung zählt',
    },
    ie_employer_insurance: {
      title: 'Betriebliche Krankenversicherung',
      allowed: 'Vom Arbeitgeber für dich und deine Familie gezahlte Prämie',
      not_allowed: 'Selbst bezahlte Versicherung, da die Prämie schon ermäßigt ist',
    },
    ie_pension: {
      title: 'Altersvorsorgebeiträge',
      allowed: 'Selbst gezahlte AVC-, PRSA- oder RAC-Beiträge',
      not_allowed:
        'Bereits vor Steuern vom Gehalt abgezogene Beträge\nArbeitgeberbeiträge\nMy Future Fund',
    },
    ie_flat_rate: {
      title: 'Berufskostenpauschale',
      allowed:
        'Pauschale für deinen Beruf laut Liste von Revenue, etwa für Pflege- oder Lehrkräfte',
      not_allowed: 'Berufe außerhalb der Liste',
    },
    ie_remote: {
      title: 'Homeoffice',
      allowed: 'Strom, Heizung und Breitbandanschluss für deine Arbeitstage zu Hause',
      not_allowed: 'Laptops und Möbel\nZuschüsse des Arbeitgebers',
    },
    ie_work_costs: {
      title: 'Sonstige berufliche Ausgaben',
      allowed: 'Gesetzliche Registrierung, Werkzeug und Uniformen, die dein Beruf erfordert',
      not_allowed: 'Arbeitsweg, Kurse und Gewerkschaftsbeiträge',
    },
    ie_nursing_home: {
      title: 'Pflegeheim',
      allowed: 'Von dir gezahlte Gebühren für Pflege rund um die Uhr',
      not_allowed: 'Anteil der HSE an Fair Deal',
    },
    ie_carer: {
      title: 'Beschäftigung einer Pflegekraft',
      allowed: 'Von dir für die Pflege eines erwerbsunfähigen Angehörigen beschäftigte Person',
      not_allowed: 'Haushaltshilfen\nVon der HSE übernommene Kosten',
    },
    ie_income_protection: {
      title: 'Einkommensschutz',
      allowed: 'Anerkannte Versicherungen, die bei Krankheit dein Gehalt ersetzen',
      not_allowed: 'Bereits vor Steuern vom Gehalt abgezogene Prämien',
    },
    ie_maintenance: {
      title: 'Unterhalt',
      allowed:
        'Zahlungen an einen früheren Partner aufgrund eines Gerichtsbeschlusses oder einer Urkunde',
      not_allowed: 'Kindesunterhalt\nFreiwillige Zahlungen',
    },
    us_interest: {
      title: 'Zinsen & gewöhnliche Dividenden',
      allowed: 'Bankzinsen und Dividenden, die deinem regulären Steuersatz unterliegen',
      not_allowed: 'Zinsen aus Kommunalanleihen',
    },
    us_dividends: {
      title: 'Begünstigte Dividenden & Langzeitgewinne',
      allowed:
        'Feld 1b deines 1099-DIV\nGewinne aus Vermögenswerten mit einer Haltedauer von mehr als einem Jahr',
      not_allowed: 'Gewinne aus Vermögenswerten mit einer Haltedauer von höchstens einem Jahr',
    },
    us_standard: {
      title: 'Pauschalabzug',
      allowed: 'Alle, deren Einzelabzüge nicht höher sind\nMehr ab 65 oder bei Blindheit',
    },
    us_senior: {
      title: 'Seniorenabzug',
      allowed: 'Du oder dein Ehepartner ab 65, bei höherem Einkommen weniger',
    },
    us_se_half: {
      title: 'Halbe Self-Employment Tax',
      allowed: 'Alle, die Self-Employment Tax zahlen',
    },
    us_qbi: {
      title: 'Abzug für betriebliche Einkünfte',
      allowed:
        'Ein Fünftel deines Betriebsgewinns\nOhne Beschäftigte ab etwa 200.000 $ Einkommen (400.000 $ für Paare) weniger, am wenigsten in Recht, Gesundheit, Beratung oder Finanzen',
    },
    us_children: {
      title: 'Child Tax Credit',
      allowed:
        'Kinder unter 17 mit Social Security Number\nGeringerer Betrag für andere Unterhaltsberechtigte',
    },
    us_earned_income: {
      title: 'Earned Income Credit',
      allowed:
        'Bei niedrigen Löhnen oder Gewinnen, meist mit Kindern\nOhne Kinder von 25 bis 64\nAuszahlung auch ohne Steuerschuld',
    },
    us_charity: {
      title: 'Spenden',
      allowed:
        'Spenden an Wohltätigkeitsorganisationen per Karte, Scheck oder Gehaltsabzug\nManche zählen auch beim Pauschalabzug',
      not_allowed: 'Spenden an Einzelpersonen oder für Wahlkämpfe\nLose',
    },
    us_goods: {
      title: 'Sachspenden',
      allowed:
        'An Wohltätigkeitsorganisationen gespendete Kleidung, Möbel und andere Dinge zum aktuellen Wert\nAktien, die du länger als ein Jahr gehalten hast, bis zu 30 % deines Einkommens',
      not_allowed: 'Deine Zeit\nGegenstände in schlechtem Zustand',
    },
    us_mortgage: {
      title: 'Hypothekenzinsen',
      allowed: 'Zinsen für bis zu 750.000 $ Kredit zum Kauf, Bau oder Ausbau deines Eigenheims',
      not_allowed: 'Tilgung des Darlehens\nAnderweitig verwendete Kredite auf den Immobilienwert',
    },
    us_salt: {
      title: 'Steuern von Bundesstaat & Gemeinde',
      allowed: 'Einkommen- oder Verkaufssteuer des Bundesstaats sowie Grundsteuer',
      not_allowed: 'Bundessteuern und Lohnabgaben\nDienstleistungsgebühren',
    },
    us_medical: {
      title: 'Krankheitskosten',
      allowed:
        'Selbst bezahlte Arzt- und Zahnarztkosten, verschriebene Medikamente und Versicherungsprämien',
      not_allowed: 'Schönheitsoperationen\nVor Steuern vom Gehalt abgezogene Prämien',
    },
    us_ira: {
      title: 'Traditional IRA',
      allowed: 'Einzahlungen für das Jahr bis zur Abgabefrist',
      not_allowed: 'Einzahlungen in Roth IRA und 401(k)',
    },
    us_student_loan: {
      title: 'Zinsen für Studienkredite',
      allowed: 'Zinsen laut deinem 1098-E',
      not_allowed: 'Tilgung des Darlehens\nDarlehen von Angehörigen',
    },
    us_hsa: {
      title: 'Health Savings Account',
      allowed: 'Deine eigenen Einzahlungen',
      not_allowed:
        'Einzahlungen vom Arbeitgeber oder über die Gehaltsabrechnung\nMonate mit Medicare',
    },
    us_educator: {
      title: 'Ausgaben von Lehrkräften',
      allowed:
        'Unterrichtsmaterial für Lehr- und Assistenzkräfte von der frühkindlichen Bildung bis zur 12. Klasse',
      not_allowed: 'Hausunterricht',
    },
    us_se_health: {
      title: 'Krankenversicherung Selbstständiger',
      allowed: 'Prämien für dich und deine Familie',
      not_allowed: 'Monate, in denen dir eine betriebliche Versicherung offenstand',
    },
    us_se_pension: {
      title: 'SEP IRA',
      allowed: 'Deine Einzahlungen in einen SEP IRA für dein Unternehmen',
      not_allowed:
        'Roth-Plan\nEinzahlungen für deine Angestellten, die als Betriebsausgaben zählen',
    },
    us_solo_401k: {
      title: 'Solo 401(k)',
      allowed:
        'Deine Einzahlungen als Inhaber und als Angestellter, wenn außer deinem Ehepartner niemand für dich arbeitet',
      not_allowed:
        'Roth-Plan\nDer Teil der Jahresgrenze, den du schon im 401(k) eines Arbeitgebers genutzt hast',
    },
    us_overtime: {
      title: 'Überstunden',
      allowed: 'Der Zuschlag von 50 % bei anderthalbfachem Lohn laut Feld 12 deines W-2',
      not_allowed: 'Feiertagsvergütung\nNur vertraglich geregelte Überstunden',
    },
    us_tips: {
      title: 'Trinkgelder',
      allowed: 'Trinkgelder in bar oder per Karte in Berufen auf der IRS-Liste',
      not_allowed:
        'Automatisch erhobene Servicegebühren\nTrinkgelder, die den Gewinn deines eigenen Unternehmens übersteigen',
    },
    us_car_loan: {
      title: 'Autokreditzinsen',
      allowed: 'In den USA montierter Neuwagen zur Eigennutzung mit Kredit ab 2025',
      not_allowed: 'Gebraucht- und Leasingwagen',
    },
    us_child_care: {
      title: 'Kinder- & Angehörigenbetreuung',
      allowed: 'Kita, Kinderbetreuung zu Hause oder Tagesferienlager, damit du arbeiten kannst',
      not_allowed:
        'Ferienlager mit Übernachtung und Schulgeld\nVom Betreuungs-FSA übernommene Kosten',
    },
    us_college: {
      title: 'Studium in den ersten vier Jahren',
      allowed:
        'Studiengebühren, weitere Gebühren und Lehrbücher bei mindestens halbem Studienpensum',
      not_allowed:
        'Unterkunft, Verpflegung und Transport\nEine Auszahlung über deine Steuer hinaus, für die meisten Studierenden unter 24',
    },
    us_learning: {
      title: 'Weitere Kurse',
      allowed:
        'Gebühren für spätere Studienjahre, ein weiterführendes Studium oder berufliche Qualifikationen',
      not_allowed: 'Studierende, für die du die Gutschrift für die ersten vier Studienjahre nutzt',
    },
    us_saver: {
      title: 'Saver’s Credit',
      allowed: 'Einzahlungen in einen IRA oder 401(k) bei niedrigem Einkommen',
      not_allowed: 'Vollzeitstudierende und Unterhaltsberechtigte',
    },
    au_standard: {
      title: 'Pauschalabzug',
      allowed: 'Für alle mit Gehalt, abzüglich der geltend gemachten beruflichen Ausgaben',
    },
    au_low_income: {
      title: 'Ermäßigung bei geringem Einkommen',
      allowed: 'Niedrigere Einkommen, vom ATO berechnet',
    },
    au_worker: {
      title: 'Working Australians Offset',
      allowed: 'Alle, die Lohn oder betriebliche Einkünfte versteuern',
    },
    au_senior: {
      title: 'Ermäßigung für Senioren & Rentner',
      allowed: 'Ab dem Alter für die Age Pension und bei geringerem Einkommen',
    },
    au_small_business: {
      title: 'Ermäßigung für Kleinunternehmen',
      allowed: 'Ein Teil der Steuer auf deinen Betriebsgewinn',
    },
    au_zone: {
      title: 'Regionale Steuerermäßigung',
      allowed:
        'Gewöhnlicher Wohnsitz in einer abgelegenen Zone\nFür Unterhaltsberechtigte erhöht das ATO den Betrag',
    },
    au_home: {
      title: 'Homeoffice',
      allowed:
        'Der Stundensatz des ATO deckt Strom, Internet, Telefon und Schreibwaren ab\nStundennachweis und je eine Rechnung pro Kostenart',
      not_allowed: 'Miete und Hypothekenzinsen\nErneuter Abzug von Telefon oder Internet',
    },
    au_car: {
      title: 'Berufliche Autofahrten',
      allowed:
        'Fahrten zu Kunden oder zwischen zwei Arbeitsstellen bis 5.000 km je Auto\nMit Fahrtenbuch mehr, nach tatsächlichen Fahrzeugkosten',
      not_allowed: 'Arbeitsweg\nVom Arbeitgeber gestelltes Auto',
    },
    au_travel: {
      title: 'Dienstreisen',
      allowed:
        'Beruflich bedingte Flüge, Taxifahrten und Maut\nHotel und Verpflegung bei Reisen mit Übernachtung',
      not_allowed: 'Arbeitsweg\nErstattungen des Arbeitgebers',
    },
    au_clothing: {
      title: 'Arbeitskleidung & Reinigung',
      allowed: 'Uniform mit Logo, Sicherheitsschuhe und Schutzkleidung\nReinigung dieser Kleidung',
      not_allowed: 'Anzüge und schlichte schwarze Hosen',
    },
    au_study: {
      title: 'Berufliche Weiterbildung',
      allowed: 'Kursgebühren und Lehrbücher für deinen aktuellen Beruf',
      not_allowed: 'HECS-HELP-Beträge und Kreditrückzahlungen\nAusbildung für einen neuen Beruf',
    },
    au_tools: {
      title: 'Werkzeug, Telefon & weitere Kosten',
      allowed:
        'Beruflicher Nutzungsanteil von Werkzeugen und Geräten\nTeurere Anschaffungen anteilig über mehrere Jahre',
      not_allowed: 'Vom Arbeitgeber übernommene Kosten\nKinderbetreuung und Geldbußen',
    },
    au_union: {
      title: 'Gewerkschafts- & Berufsbeiträge',
      allowed:
        'Gewerkschaftsbeiträge und Beiträge zu Berufsverbänden\nZusätzlich zum Pauschalabzug',
      not_allowed: 'Beiträge zu Freizeitvereinen',
    },
    au_tax_agent: {
      title: 'Steuerberatung',
      allowed: 'Honorar einer registrierten Steuerberatung\nSteuersoftware',
      not_allowed: 'Strafen und Zinsen des ATO',
    },
    au_super: {
      title: 'Eigene Super-Beiträge',
      allowed:
        'Einzahlungen von deinem Bankkonto in deinen eigenen Fonds\nDer Fonds hat deine Absichtserklärung bestätigt\nBei über 250.000 $ aus Einkommen und Super zusammen werden weitere 15 % gesondert berechnet',
      not_allowed:
        'Salary Sacrifice und Arbeitgeberanteil\nAb 67 außer bei 40 Arbeitsstunden innerhalb von 30 Tagen, ab 75 generell ausgeschlossen',
    },
    au_income_protection: {
      title: 'Einkommensschutz',
      allowed: 'Versicherung, die bei Arbeitsunfähigkeit dein Gehalt ersetzt',
      not_allowed:
        'Lebensversicherung oder Schutz bei schweren Krankheiten\nÜber Super gezahlte Prämien',
    },
    au_investment_costs: {
      title: 'Kosten für Kapitalanlagen',
      allowed: 'Zinsen für einen Kredit zum Aktienkauf\nKontoführungsgebühren',
      not_allowed: 'Honorar für den ersten Anlageplan',
    },
    au_donations: {
      title: 'Spenden',
      allowed: 'Wohltätigkeitsorganisationen mit DGR-Status\nSpenden über den Arbeitsplatz',
      not_allowed: 'Lose und Crowdfunding\nZuwendungen an Angehörige',
    },
    au_political: {
      title: 'Politische Spenden',
      allowed:
        'Spenden und Mitgliedsbeiträge an registrierte Parteien, bis zu 1.500 $\nSpenden an unabhängige Kandidaten, bis zu 1.500 $',
      not_allowed: 'Unternehmensspenden',
    },
    au_spouse_super: {
      title: 'Super für deinen Ehepartner',
      allowed: 'Eigene Einzahlungen aus versteuertem Einkommen in den Fonds deines Ehepartners',
      not_allowed: 'Aufteilung bereits gezahlter Beiträge',
    },
    au_benefits: {
      title: 'Staatliche Leistungen',
      allowed:
        'JobSeeker, Youth Allowance oder Austudy, auch bei deinen sonstigen Einkünften erfasst',
      not_allowed: 'Age Pension und Familienleistungen',
    },
    au_private_health: {
      title: 'Private Krankenversicherung',
      allowed:
        'Prämien für Krankenhaus- oder Zusatzschutz, die du ohne Abzug des Zuschusses gezahlt hast',
      not_allowed:
        'Vom Versicherer bereits ermäßigte Prämien\nLifetime-Zuschlag und Arztrechnungen',
    },
    au_franking: {
      title: 'Franking Credits',
      allowed:
        'Gutschriften laut Dividendenabrechnungen, auch bei deinen sonstigen Einkünften erfasst',
      not_allowed:
        'Aktien mit einer Haltedauer unter 45 Tagen, sobald deine Gutschriften 5.000 $ im Jahr erreichen',
    },
    ca_basic: {
      title: 'Persönlicher Grundbetrag',
      allowed: 'Für alle, bei hohem Einkommen weniger',
    },
    ca_employment: {
      title: 'Canada Employment Amount',
      allowed: 'Alle Beschäftigten',
    },
    ca_contributions: {
      title: 'CPP & EI',
      allowed: 'Grundanteil deiner Beiträge laut T4',
    },
    ca_cpp: {
      title: 'CPP-Zusatzbeiträge',
      allowed: 'Zusätzlicher Anteil deiner CPP-Beiträge',
    },
    ca_spouse: {
      title: 'Betrag für Ehepartner',
      allowed: 'Partner mit geringem oder ohne Einkommen',
    },
    ca_eligible: {
      title: 'Unterhaltsberechtigte Person',
      allowed: 'Ein bei dir lebendes Kind, wenn du keinen Partner hast',
    },
    ca_age: {
      title: 'Altersbetrag',
      allowed: 'Ab 65, mit steigendem Einkommen weniger',
    },
    ca_pension: {
      title: 'Rentenbetrag',
      allowed: 'Private Rente oder RRIF-Zahlungen',
    },
    ca_disability: {
      title: 'Betrag bei Behinderung',
      allowed: 'Alle mit bewilligtem T2201 sowie der von einem Kind übertragene Anteil',
    },
    ca_manitoba: {
      title: 'Familienleistung Manitoba',
      allowed: 'Du, ein Partner und deine Kinder, weniger bei steigendem Einkommen',
    },
    ca_saskatchewan: {
      title: 'Familienbeträge in Saskatchewan',
      allowed: 'Jedes Kind unter 18\nDu selbst ab 65',
    },
    ca_home_buyers: {
      title: 'Betrag für Immobilienkäufer',
      allowed:
        'Dein erstes Eigenheim, im Jahr des Kaufs\nEin Betrag für das Haus, geteilt von allen, die es gekauft haben',
    },
    ca_workers_benefit: {
      title: 'Canada Workers Benefit',
      allowed: 'Ab 19 bei niedrigem Lohn oder Gewinn\nAuszahlung auch ohne Steuerschuld',
    },
    ca_rrsp: {
      title: 'RRSP',
      allowed:
        'Eigener RRSP oder Ehepartner-RRSP\nEinzahlungen in den ersten 60 Tagen des Folgejahres zählen ebenfalls',
      not_allowed: 'TFSA-Einzahlungen\nRückzahlungen im Home Buyers’ Plan',
    },
    ca_fhsa: {
      title: 'First Home Savings Account',
      allowed: 'Einzahlungen auf dein eigenes FHSA bis zum 31. Dezember',
      not_allowed: 'Übertragungen aus einem RRSP',
    },
    ca_child_care: {
      title: 'Kinderbetreuung',
      allowed:
        'Kita, Kinderbetreuung zu Hause oder Tagesferienlager, damit du arbeiten kannst\nVom Partner mit dem geringeren Einkommen geltend gemacht',
      not_allowed:
        'Schulgeld und Sportunterricht\nEin Angehöriger unter 18 als Betreuer\nBetreuung eines 17-jährigen Kindes',
    },
    ca_union: {
      title: 'Gewerkschafts- & Berufsbeiträge',
      allowed: 'Jahresbeiträge laut Feld 44 deines T4 oder Beleg',
      not_allowed: 'Aufnahmegebühren und Lizenzen',
    },
    ca_home_office: {
      title: 'Homeoffice',
      allowed:
        'Beruflicher Anteil an Miete, Strom, Heizung und Internet\nVom Arbeitgeber unterschriebenes T2200',
      not_allowed: 'Hypothekenzinsen\nMöbel',
    },
    ca_moving: {
      title: 'Beruflicher Umzug',
      allowed:
        'Neue Wohnung mindestens 40 km näher an der neuen Arbeitsstelle oder dem Ort des Vollzeitstudiums',
      not_allowed: 'Erstattungen des Arbeitgebers',
    },
    ca_investment_costs: {
      title: 'Kosten für Kapitalanlagen',
      allowed:
        'Zinsen auf Kredite zur Erzielung von Einkünften\nGebühren für Konten mit steuerpflichtigen Erträgen',
      not_allowed:
        'RRSP-, FHSA- oder TFSA-Gebühren\nHandelsprovisionen\nKredit für etwas, das nur Veräußerungsgewinne bringen kann',
    },
    ca_medical: {
      title: 'Krankheitskosten',
      allowed:
        'Zahnarzt, verschriebene Medikamente, Brillen und private Krankenversicherungsbeiträge\nBeliebiger Zwölfmonatszeitraum, der in diesem Jahr endet',
      not_allowed: 'Fitnessstudio und Vitamine\nErstattungen der Versicherung',
    },
    ca_training: {
      title: 'Canada Training Credit',
      allowed:
        'Hälfte deiner Kursgebühren bis zum Höchstbetrag laut Steuerbescheid\nTrage die Gebühren auch unter Studiengebühren ein',
      not_allowed: 'Personen unter 26 oder über 65',
    },
    ca_tuition: {
      title: 'Studiengebühren',
      allowed: 'Gebühren laut T2202 oder ausländischer Bescheinigung',
      not_allowed: 'Bücher und Unterkunft\nVom Arbeitgeber übernommene Kosten',
    },
    ca_student_loan: {
      title: 'Zinsen für Studienkredite',
      allowed: 'Zinsen für einen staatlichen Studienkredit',
      not_allowed: 'Bankkredite und Kreditlinien\nTilgung des Darlehens',
    },
    ca_accessibility: {
      title: 'Barrierefreies Wohnen',
      allowed: 'Rampen, Haltegriffe und ebenerdige Duschen',
      not_allowed:
        'Reparaturen und Haushaltsgeräte\nAuch als Krankheitskosten geltend gemachte Ausgaben',
    },
    ca_dividends: {
      title: 'Steuergutschrift für Dividenden',
      allowed:
        'Gutschrift des Bundes laut T5 (Felder 12 und 26)\nDie zusätzliche Gutschrift deiner Provinz ist hier nicht eingerechnet',
      not_allowed: 'Ausländische Dividenden',
    },
    ca_educator: {
      title: 'Unterrichtsmaterial',
      allowed:
        'Von Lehrkräften oder frühpädagogischen Fachkräften selbst bezahltes Material\nComputer oder Drucker, den die Schule nicht gestellt hat',
      not_allowed: 'Möbel\nErstattungen der Schule',
    },
    ca_support_worker: {
      title: 'Gutschrift für Pflegehilfskräfte',
      allowed: 'Vom Arbeitgeber bescheinigter Lohn für persönliche Betreuung und Pflege',
      not_allowed: 'Lohn aus anderen Tätigkeiten',
    },
    ca_donations: {
      title: 'Spenden',
      allowed: 'Registrierte Wohltätigkeitsorganisationen mit offizieller Spendenbescheinigung',
      not_allowed: 'Spenden an Einzelpersonen\nLose',
    },
    ca_political: {
      title: 'Politische Spenden',
      allowed: 'Parteien und Kandidaten auf Bundesebene mit offizieller Spendenbescheinigung',
      not_allowed: 'Parteien auf Provinzebene, für die es eine eigene Gutschrift gibt',
    },
    de_work_lump: {
      title: 'Arbeitnehmer-Pauschbetrag',
      allowed: 'Für alle mit Arbeitslohn, abzüglich der geltend gemachten Werbungskosten',
    },
    de_special_lump: {
      title: 'Sonderausgaben-Pauschbetrag',
      allowed: 'Alle ohne Spenden, Kinderbetreuungskosten oder ähnliche Ausgaben',
    },
    de_single_parent: {
      title: 'Entlastungsbetrag für Alleinerziehende',
      allowed:
        'Keine weitere erwachsene Person im Haushalt\nErhöhungsbetrag für jedes weitere Kind',
    },
    de_disability: {
      title: 'Behinderten-Pauschbetrag',
      allowed:
        'Nach dem Grad der Behinderung laut Bescheid anstelle der tatsächlichen Pflegekosten',
    },
    de_carer: {
      title: 'Pflege-Pauschbetrag',
      allowed: 'Unentgeltliche häusliche Pflege, je nach Pflegegrad',
    },
    de_students: {
      title: 'Ausbildungsfreibetrag',
      allowed: 'Volljähriges Kind in Berufsausbildung mit auswärtiger Unterbringung',
    },
    de_children: {
      title: 'Freibeträge für Kinder',
      allowed:
        'Wenn die Steuerersparnis höher ist als das Kindergeld, das dann der Steuer hinzugerechnet wird',
    },
    de_commute: {
      title: 'Entfernungspauschale',
      allowed:
        'Einfache Entfernung zur ersten Tätigkeitsstätte je vollem Kilometer und Arbeitstag vor Ort\nMit eigenem Pkw unbegrenzt, mit Bahn, Bus oder Fahrrad bis 4.500 € oder die höheren tatsächlichen Fahrkartenkosten',
      not_allowed: 'Rückweg\nTage im Homeoffice',
    },
    de_home_office: {
      title: 'Tagespauschale fürs Homeoffice',
      allowed: 'Aufstellung der Tage, an denen du überwiegend zu Hause gearbeitet hast',
      not_allowed:
        'Tage, an denen du auch im Büro warst, es sei denn, dort steht dir kein Arbeitsplatz zur Verfügung',
    },
    de_work_costs: {
      title: 'Arbeitsmittel & Fortbildung',
      allowed: 'Laptop, Fortbildungen, Bewerbungen und Dienstreisen',
      not_allowed: 'Alltagskleidung\nErstattungen des Arbeitgebers',
    },
    de_second_home: {
      title: 'Doppelte Haushaltsführung',
      allowed: 'Miete und Nebenkosten bis 1.000 € im Monat\nEine Heimfahrt pro Woche',
      not_allowed: 'Hauptwohnung bei den Eltern ohne eigene Kostenbeteiligung',
    },
    de_union: {
      title: 'Beiträge zu Gewerkschaften',
      allowed: 'Gewerkschaftsbeiträge zusätzlich zum Arbeitnehmer-Pauschbetrag',
      not_allowed: 'Beiträge zu Berufsverbänden, die zu den Werbungskosten zählen',
    },
    de_pension: {
      title: 'Gesetzliche Rentenversicherung',
      allowed: 'Dein Arbeitnehmeranteil laut Nummer 23 der Lohnsteuerbescheinigung',
      not_allowed: 'Arbeitgeberanteil',
    },
    de_basisrente: {
      title: 'Basisrente (Rürup)',
      allowed: 'Deine Beiträge zu einer zertifizierten Basisrente',
      not_allowed: 'Gewöhnliche private Rentenversicherungen',
    },
    de_health: {
      title: 'Krankenversicherung',
      allowed:
        'Gesetzliche Krankenversicherung laut Nummer 25\nPrivate Basisabsicherung, abzüglich Arbeitgeberzuschuss',
      not_allowed: 'Zusatzleistungen wie ein Einzelzimmer',
    },
    de_care: {
      title: 'Pflegeversicherung',
      allowed: 'Dein Arbeitnehmeranteil laut Nummer 26 der Lohnsteuerbescheinigung',
      not_allowed: 'Arbeitgeberanteil',
    },
    de_insurance: {
      title: 'Sonstige Vorsorgeaufwendungen',
      allowed:
        'Arbeitslosenversicherung (Nummer 27)\nHaftpflicht-, Unfall-, Berufsunfähigkeits- und Risikolebensversicherung',
      not_allowed: 'Hausrat-, Rechtsschutz- und Kfz-Kaskoversicherung',
    },
    de_church_tax: {
      title: 'Gezahlte Kirchensteuer',
      allowed: 'Im Jahr gezahlte Kirchensteuer abzüglich Erstattungen',
      not_allowed: 'Kirchensteuer auf Kapitalerträge, die der Abgeltungsteuer unterliegen',
    },
    de_childcare: {
      title: 'Kinderbetreuungskosten',
      allowed: 'Kita, Tagespflege oder Hort, per Überweisung bezahlt',
      not_allowed: 'Verpflegung, Unterricht und Sport\nBarzahlungen',
    },
    de_school: {
      title: 'Schulgeld',
      allowed: 'Anerkannte Privatschule in der EU oder im EWR',
      not_allowed: 'Unterbringung und Verpflegung\nHochschulen',
    },
    de_first_training: {
      title: 'Erststudium oder Erstausbildung',
      allowed: 'Gebühren, Lernmittel und Fahrtkosten für deine Erstausbildung',
      not_allowed: 'Weitere Ausbildung, deren Kosten als Werbungskosten zählen',
    },
    de_medical: {
      title: 'Krankheitskosten',
      allowed:
        'Zahnarzt, verordnete Medikamente, Brille und Pflegeheim\nEine Pauschale von 900 € für Fahrten bei einem Grad der Behinderung von 80, oder von 70 mit Merkzeichen G; 4.500 € mit aG, H, Bl oder TBl',
      not_allowed: 'Leistungen deiner Versicherung\nDiätverpflegung und Scheidungskosten',
    },
    de_support: {
      title: 'Unterhalt für Angehörige',
      allowed: 'Überweisungen an bedürftige Eltern oder ein bedürftiges volljähriges Kind',
      not_allowed:
        'Kind, für das du Kindergeld erhältst\nEigene Einkünfte und Bezüge der unterstützten Person, soweit sie 624 € übersteigen',
    },
    de_household: {
      title: 'Haushaltsnahe Dienstleistungen',
      allowed: 'Reinigungs-, Garten- oder Pflegekräfte, per Überweisung bezahlt',
      not_allowed:
        'Materialkosten\nBarzahlungen\nBei einer Haushaltshilfe im Minijob mehr als 2.550 € im Jahr',
    },
    de_craftsmen: {
      title: 'Handwerkerleistungen',
      allowed: 'Arbeits- und Fahrtkosten für Arbeiten an deinem Zuhause',
      not_allowed: 'Materialkosten und Neubau\nÖffentlich geförderte Maßnahmen',
    },
    de_energy: {
      title: 'Energetische Maßnahmen',
      allowed:
        'Die vollen Kosten für Dämmung, Fenster oder Heizung: Gib sie in jedem der drei Jahre erneut an, im dritten Jahr sechs Siebtel davon, höchstens 171.428 €\nDein eigenes Haus, älter als 10 Jahre',
      not_allowed: 'Vermieteter Wohnraum\nÖffentlich geförderte Maßnahmen',
    },
    de_energy_2027: {
      title: 'Energetische Maßnahmen',
      allowed:
        'Die vollen Kosten für Dämmung, Fenster oder Heizung: Gib sie in jedem der drei Jahre erneut an\nDein eigenes Haus, älter als 10 Jahre',
      not_allowed: 'Vermieteter Wohnraum\nÖffentlich geförderte Maßnahmen',
    },
    de_donations: {
      title: 'Spenden und Mitgliedsbeiträge',
      allowed: 'Gemeinnützige Organisationen, Kirchen und Stiftungen',
      not_allowed: 'Sportvereinsbeiträge\nLotterielose',
    },
    de_party: {
      title: 'Zuwendungen an politische Parteien',
      allowed: 'Spenden und Mitgliedsbeiträge an eine politische Partei',
      not_allowed: 'Parteien, die von der staatlichen Teilfinanzierung ausgeschlossen sind',
    },
    fr_ten: {
      title: 'Zehn Prozent für Berufskosten',
      allowed: 'Für jeden von euch mit Gehalt einzeln',
    },
    fr_pension_ten: {
      title: 'Zehn Prozent auf Renten',
      allowed: 'Renten und erhaltener Unterhalt',
    },
    fr_elder: {
      title: 'Über 65 oder mit Behinderung',
      allowed: 'Für jeden von euch mit bescheidenem Einkommen',
    },
    fr_family: {
      title: 'Familienquotient',
      allowed:
        'Je ein halber Anteil für die ersten beiden Kinder, danach je ein ganzer\nMehr bei Behinderung oder für Alleinerziehende',
    },
    fr_rebate: {
      title: 'Ermäßigung bei niedriger Steuer',
      allowed: 'Alle mit geringer Steuerschuld (décote)',
    },
    fr_real_costs: {
      title: 'Tatsächliche Berufskosten',
      allowed: 'Arbeitsweg nach amtlicher Tabelle\nAuswärtige Mahlzeiten, Berufskleidung und Kurse',
      not_allowed: 'Über 40 km je Strecke ohne Begründung\nErstattungen des Arbeitgebers',
    },
    fr_home_help: {
      title: 'Hilfe im Haushalt',
      allowed: 'Reinigung, Nachhilfe oder Kinderbetreuung bei dir zu Hause',
      not_allowed:
        'Barzahlungen\nBereits von der Rechnung abgezogene Gutschrift\nÜber 5.000 € für Gartenarbeit, 3.000 € für IT-Hilfe oder 500 € für Kleinreparaturen',
    },
    fr_childcare: {
      title: 'Kinderbetreuung außer Haus',
      allowed: 'Kita, zugelassene Tagespflege oder Hort',
      not_allowed: 'Verpflegung\nKinder, die am 1. Januar mindestens 6 Jahre alt sind',
    },
    fr_plan: {
      title: 'Altersvorsorge (PER)',
      allowed: 'Deine freiwilligen Einzahlungen',
      not_allowed: 'Einzahlungen ab 70\nEinzahlungen, für die du auf den Abzug verzichtet hast',
    },
    fr_maintenance: {
      title: 'Unterhalt',
      allowed:
        'Kind, das beim anderen Elternteil lebt\nBedürftiger Elternteil oder früherer Ehepartner laut Gerichtsurteil',
      not_allowed: 'Geteiltes Sorgerecht\nBesuchskosten',
    },
    fr_adult_child: {
      title: 'Unterhalt für volljährige Kinder',
      allowed: 'Miete, Verpflegung und Überweisungen für ein bedürftiges Kind',
      not_allowed: 'Kind, das du in deiner eigenen Erklärung aufführst',
    },
    fr_union: {
      title: 'Gewerkschaftsbeiträge',
      allowed:
        'Gewerkschaften für Beschäftigte und Rentner, je Mitglied bis zu 1 % des eigenen Gehalts oder der eigenen Rente',
      not_allowed: 'Beiträge, die du schon bei den tatsächlichen Berufskosten ansetzt',
    },
    fr_sme: {
      title: 'Anteile an kleinen Unternehmen',
      allowed: 'Gegen Geldeinlage erworbene neue Anteile eines nicht börsennotierten Unternehmens',
      not_allowed: 'Börsennotierte Aktien\nInnerhalb von fünf Jahren wieder verkaufte Anteile',
    },
    fr_gifts_aid: {
      title: 'Spenden an Hilfsorganisationen',
      allowed:
        'Kostenlose Mahlzeiten, Betreuung oder Unterkunft für Bedürftige\nHilfe für Opfer häuslicher Gewalt',
      not_allowed: 'Spenden mit Gegenleistung',
    },
    fr_gifts: {
      title: 'Sonstige Spenden',
      allowed: 'Forschung, Kunst, Sport, Religion und andere gemeinnützige Zwecke',
      not_allowed: 'Einkäufe und Lose',
    },
    fr_party: {
      title: 'Politische Parteien',
      allowed: 'Mitgliedsbeiträge und Spenden per Karte oder Überweisung',
      not_allowed: 'Barzahlungen',
    },
    fr_care_home: {
      title: 'Pflegeheim',
      allowed: 'Unterkunft und Pflege für eine in deiner Erklärung aufgeführte Person',
      not_allowed: 'Medizinische Versorgung\nRechnung eines Elternteils, die als Unterhalt zählt',
    },
    nl_general: {
      title: 'Allgemeine Steuergutschrift',
      allowed: 'Für alle, mit steigendem Einkommen weniger',
    },
    nl_labour: {
      title: 'Gutschrift für Erwerbstätige',
      allowed: 'Alle mit Gehalt oder Gewinn',
    },
    nl_parent: {
      title: 'Gutschrift für berufstätige Eltern',
      allowed: 'Kind unter 12 im Haushalt\nNur für den Partner mit dem geringeren Einkommen',
    },
    nl_elderly: {
      title: 'Altersgutschrift',
      allowed: 'Ab dem gesetzlichen Rentenalter, bei höherem Einkommen weniger',
    },
    nl_elderly_single: {
      title: 'Gutschrift für Senioren ohne Partner',
      allowed: 'Alle mit gesetzlicher Rente für Alleinstehende',
    },
    nl_self_employed: {
      title: 'Selbstständigenabzug',
      allowed: 'Mindestens 1.225 Stunden Arbeit im eigenen Unternehmen\nMehr für Gründer',
    },
    nl_small_business: {
      title: 'Freibetrag für Kleinunternehmen',
      allowed: 'Ein Teil jedes Betriebsgewinns',
    },
    nl_mortgage: {
      title: 'Hypothekenzinsen',
      allowed:
        'Zinsen für das Darlehen für dein selbst bewohntes Eigenheim, höchstens 30 Jahre lang\nDarlehen seit 2013 nur, wenn du sie monatlich tilgst\nNotar-, Bewertungs- und Beratungskosten für das Darlehen',
      not_allowed: 'Tilgung des Darlehens\nMaklerkosten und Renovierungsrechnungen',
    },
    nl_commute: {
      title: 'Arbeitsweg mit Bus & Bahn',
      allowed:
        'Betrag laut Fahrtkostentabelle für deine Strecke und Arbeitstage abzüglich der Zahlungen deines Arbeitgebers',
      not_allowed: 'Auto oder Fahrrad\nWeniger als 10 km je Strecke',
    },
    nl_annuity: {
      title: 'Private Rente (lijfrente)',
      allowed:
        'Einzahlungen auf ein Rentenkonto oder in eine Rentenversicherung im Rahmen deines verfügbaren Spielraums',
      not_allowed: 'Rentenbeiträge über deinen Arbeitgeber\nGewöhnliche Spareinlagen',
    },
    nl_disability: {
      title: 'Erwerbsunfähigkeitsversicherung',
      allowed: 'Private Versicherung mit regelmäßigen Rentenzahlungen',
      not_allowed: 'Versicherung mit einmaliger Kapitalzahlung\nBeiträge über deinen Arbeitgeber',
    },
    nl_medical: {
      title: 'Arzt & Zahnarzt',
      allowed: 'Behandlungen, die deine Krankenversicherung nicht übernimmt',
      not_allowed:
        'Krankenversicherungsbeiträge und Selbstbehalt (eigen risico)\nErstattungsfähige Kosten',
    },
    nl_medicine: {
      title: 'Medikamente, Hilfsmittel & Fahrten',
      allowed:
        'Verschriebene Medikamente, Hörgeräte und Fahrten zum Arzt\nDer feste Betrag für eine Diät auf ärztliche Verordnung\nHaushaltshilfe wegen Krankheit, mit Rechnung; ab etwa 40.000 € Einkommen nur der Teil, der 1 bis 3 % dieses Einkommens übersteigt',
      not_allowed: 'Brillen, Rollstühle und Elektromobile\nKrankenversicherungsbeiträge',
    },
    nl_gifts: {
      title: 'Einmalige Spenden',
      allowed:
        'Überweisungen an eine gemeinnützige Organisation mit ANBI-Status\nSpenden an eine kulturelle ANBI zählen 1,25-fach: Gib sie so an, höchstens 1.250 € mehr',
      not_allowed: 'Barzahlungen und Lotterielose',
    },
    nl_gifts_periodic: {
      title: 'Vertraglich vereinbarte Spenden',
      allowed:
        'Jedes Jahr derselbe Betrag, mindestens fünf Jahre lang, per schriftlicher Vereinbarung mit einer ANBI oder einem Verein mit mindestens 25 Mitgliedern',
      not_allowed: 'Spenden vor Vertragsunterzeichnung',
    },
    nl_alimony: {
      title: 'Partnerunterhalt',
      allowed: 'Zahlungen an einen früheren Ehepartner',
      not_allowed: 'Kindesunterhalt\nAnwaltskosten',
    },
    nl_weekend_care: {
      title: 'Betreuung bei Behinderung zu Hause',
      allowed:
        'Tage, an denen ein Kind, ein Bruder, eine Schwester oder eine von dir rechtlich betreute Person ab 21 aus einer Einrichtung nach Hause kommt\nAbholen und Zurückbringen mit dem Auto, 0,25 € pro km',
      not_allowed: 'Erstattete Kosten',
    },
    es_savings: {
      title: 'Zinsen, Dividenden & Gewinne',
      allowed: 'Besteuerung nach eigenem Tarif',
      not_allowed: 'Noch nicht verrechnete Verluste',
    },
    es_flat_costs: {
      title: 'Berufskostenpauschale',
      allowed: 'Alle mit Gehalt\nMehr bei Behinderung',
    },
    es_work_cut: {
      title: 'Abzug bei geringem Gehalt',
      allowed: 'Niedriges Gehalt mit wenig sonstigen Einkünften',
    },
    es_joint: {
      title: 'Gemeinsame Steuererklärung',
      allowed: 'Paare oder Alleinerziehende mit Kindern',
    },
    es_minimum: {
      title: 'Persönliches & familiäres Minimum',
      allowed: 'Du sowie Kinder und Eltern in deinem Haushalt\nMehr ab 65 oder bei Behinderung',
    },
    es_low_wage: {
      title: 'Gutschrift bei niedrigem Lohn',
      allowed: 'Lohn in Höhe des Mindestlohns oder nahe daran',
    },
    es_maternity: {
      title: 'Mutterschaftsgutschrift',
      allowed: 'Jedes Kind unter 3\nAuszahlung auch ohne Steuerschuld',
    },
    es_large_family: {
      title: 'Gutschrift für kinderreiche Familien',
      allowed:
        'Familien mit amtlichem Nachweis, solange du arbeitest oder Leistungen beziehst\nJe zur Hälfte, wenn beide Eltern den Anspruch geltend machen\nAuszahlung auch ohne Steuerschuld',
    },
    es_social: {
      title: 'Sozialversicherung',
      allowed: 'Deine eigenen Beiträge laut Bescheinigung',
      not_allowed: 'Arbeitgeberbeiträge',
    },
    es_union: {
      title: 'Gewerkschaftsbeiträge',
      allowed: 'Mitgliedschaft in einer Gewerkschaft',
      not_allowed: 'Mitgliedsbeiträge an eine politische Partei',
    },
    es_college: {
      title: 'Beiträge zu Berufskammern',
      allowed: 'Beruflich vorgeschriebene Beiträge',
      not_allowed: 'Freiwillige Mitgliedschaften und Kurse',
    },
    es_legal: {
      title: 'Rechtskosten im Arbeitsstreit',
      allowed: 'Anwaltskosten bei Kündigung oder Lohnforderung',
      not_allowed: 'Scheidung und andere private Verfahren',
    },
    es_pension: {
      title: 'Altersvorsorge',
      allowed: 'Deine eigenen Beiträge zu einem Rentenplan oder PPA',
      not_allowed: 'Gewöhnliche Lebens- oder Sparversicherung',
    },
    es_company_plan: {
      title: 'Betriebliche Altersvorsorge',
      allowed:
        'Dein Beitrag in Höhe des Arbeitgeberbeitrags sowie dieser selbst, wenn er im Gehalt enthalten ist',
      not_allowed: 'Beträge über dem Arbeitgeberbeitrag',
    },
    es_maintenance: {
      title: 'Unterhalt an frühere Ehepartner',
      allowed: 'Gerichtlich festgelegte Zahlungen',
      not_allowed: 'Kindesunterhalt\nFreiwillige Zahlungen',
    },
    es_rent: {
      title: 'Miete',
      allowed: 'Deine selbst bewohnte Wohnung mit Mietvertrag\nÜberweisungen als Nachweis',
      not_allowed: 'Zweit- oder Ferienwohnung\nWohneigentum deiner Familie im Umkreis von 50 km',
    },
    es_insulation: {
      title: 'Dämmmaßnahmen',
      allowed:
        'Arbeiten, die den Heiz- und Kühlbedarf senken\nEnergieausweise vor und nach den Arbeiten',
      not_allowed: 'Barzahlungen\nHeizkessel für fossile Brennstoffe',
    },
    es_energy: {
      title: 'Energetische Sanierung',
      allowed: 'Maßnahmen, die den Energieverbrauch um 30 % senken oder Klasse A oder B erreichen',
      not_allowed: 'Barzahlungen\nAuch als Dämmung geltend gemachte Maßnahmen',
    },
    es_building: {
      title: 'Gebäudesanierung',
      allowed: 'Dein Anteil an der energetischen Sanierung des gesamten Gebäudes',
      not_allowed: 'Barzahlungen\nArbeiten nur an deiner eigenen Wohnung',
    },
    es_solar: {
      title: 'Solarmodule',
      allowed: 'Module an deinem eigenen Zuhause und gleichzeitig installierte Batteriespeicher',
      not_allowed: 'Auch als energetische Sanierung geltend gemachte Anlage',
    },
    es_solar_building: {
      title: 'Gemeinsame Solarmodule',
      allowed: 'Dein Anteil an den Modulen, die euer Gebäude für seine Wohnungen installiert hat',
      not_allowed: 'Auch als energetische Sanierung geltend gemachte Anlage',
    },
    es_electric_car: {
      title: 'Elektroauto',
      allowed:
        'Neues Elektroauto oder neuer Plug-in-Hybrid zur Eigennutzung, bis Ende 2026 gekauft oder zu einem Viertel bezahlt',
      not_allowed: 'Gebrauchtwagen und Firmenwagen',
    },
    es_charger: {
      title: 'Ladestation',
      allowed: 'Ladestation zu Hause mit Rechnung des Installateurs',
      not_allowed: 'Gewerbliche Ladestation',
    },
    es_startup: {
      title: 'Anteile an einem Start-up',
      allowed: 'Neue Anteile eines jungen, nicht börsennotierten Unternehmens',
      not_allowed: 'Börsennotierte Aktien\nFamilienanteil über 40 %',
    },
    es_old_mortgage: {
      title: 'Vor 2013 gekauftes Eigenheim',
      allowed: 'Tilgung, Zinsen und zugehörige Versicherungen',
      not_allowed: 'Ab 2013 gekauftes Eigenheim\nBis Ende 2012 nie geltend gemachter Abzug',
    },
    es_donations: {
      title: 'Spenden',
      allowed: 'Wohltätigkeitsorganisationen, Stiftungen und Hochschulen',
      not_allowed: 'Spenden oder Crowdfunding für eine Einzelperson',
    },
    es_party: {
      title: 'Parteimitgliedschaft',
      allowed: 'Mitgliedsbeiträge an eine politische Partei',
      not_allowed: 'Gewerkschaftsbeiträge',
    },
    es_regional: {
      title: 'Regionale Steuergutschriften',
      allowed:
        'Gutschriften deiner Region, auf die du Anspruch hast, etwa für Miete für junge Menschen, Kita, Schulbücher oder eine Geburt',
      not_allowed: 'Gutschriften anderer Regionen',
    },
    es_nursery: {
      title: 'Kinderbetreuung',
      allowed: 'Anmeldung, Betreuung und Mahlzeiten in einer zugelassenen Einrichtung',
      not_allowed:
        'Durch Gutscheine oder Zuschüsse gedeckte Kosten\nMonate mit nur teilweiser Betreuung',
    },
    it_work: {
      title: 'Gutschrift für Arbeit oder Rente',
      allowed: 'Alle mit Gehalt, Rente oder Gewerbe, mit steigendem Einkommen weniger',
    },
    it_wedge: {
      title: 'Zusatzgutschrift für Beschäftigte',
      allowed: 'Beschäftigte mit mittlerem Einkommen',
    },
    it_spouse: {
      title: 'Ehepartner',
      allowed: 'Ehepartner oder eingetragene Lebenspartner mit geringem Einkommen',
    },
    it_children: {
      title: 'Kinder von 21 bis 29',
      allowed:
        'Kinder mit geringem Einkommen\nFür jüngere Kinder zahlt INPS stattdessen die Familienbeihilfe',
    },
    it_parents: {
      title: 'Eltern im Haushalt',
      allowed: 'Eltern und Großeltern mit geringem Einkommen, die bei dir leben',
    },
    it_tenant: {
      title: 'Gutschrift für Mieter',
      allowed:
        'Registrierter Mietvertrag für deinen Hauptwohnsitz\nAuszahlung auch ohne Steuerschuld',
    },
    it_medical: {
      title: 'Krankheitskosten',
      allowed:
        'Arztbesuche, Untersuchungen, Zahnarzt und Medikamente mit deiner Steuernummer auf dem Beleg\nAuch für Angehörige, die du unterstützt',
      not_allowed:
        'Verpflegung im Pflegeheim\nErstattungen des Gesundheitsfonds deines Arbeitgebers',
    },
    it_mortgage: {
      title: 'Hypothekenzinsen',
      allowed:
        'Zinsen und Notargebühren für das Darlehen für deinen Hauptwohnsitz, bei gemeinsamer Kreditaufnahme dein Anteil\nEine Wohnung, in die du innerhalb eines Jahres nach dem Kauf eingezogen bist',
      not_allowed: 'Zweitwohnung\nNotargebühren für den Kauf',
    },
    it_renovation: {
      title: 'Renovierung am Hauptwohnsitz',
      allowed:
        'Die vollen Kosten der Arbeiten: Gib sie in jedem der zehn Jahre erneut an\nBezahlt per Sonderüberweisung (bonifico parlante)',
      not_allowed: 'Laufende Instandhaltung der eigenen Wohnung\nBar- und Kartenzahlungen',
    },
    it_renovation_other: {
      title: 'Renovierung weiterer Wohnungen',
      allowed: 'Die vollen Kosten der Arbeiten: Gib sie in jedem der zehn Jahre erneut an',
      not_allowed: 'Laufende Instandhaltung der eigenen Wohnung\nBar- und Kartenzahlungen',
    },
    it_furniture: {
      title: 'Möbel & Haushaltsgeräte',
      allowed:
        'Gekauft für eine Wohnung, die du renovierst: Gib die vollen Kosten in jedem der zehn Jahre erneut an',
      not_allowed: 'Ohne Renovierung\nBarzahlungen\nGroßgeräte, die ab 2027 gekauft werden',
    },
    it_furniture_old: {
      title: 'Vor 2024 gekaufte Möbel',
      allowed:
        'Für eine Wohnung, die du renoviert hast: Gib die vollen Kosten in jedem der zehn Jahre erneut an\nBis zu 8.000 € für 2023, 10.000 € für 2022, 16.000 € für 2021 und 10.000 € für die Jahre davor',
      not_allowed: 'Ohne Renovierung\nBarzahlungen',
    },
    it_school: {
      title: 'Schule',
      allowed: 'Gebühren, Kantine, Ausflüge und Schulbus vom Kindergarten bis zur Oberstufe',
      not_allowed: 'Kinderkrippe\nBücher und Schreibwaren',
    },
    it_creche: {
      title: 'Kinderkrippe',
      allowed: 'Gebühren für Kinder unter 3',
      not_allowed: 'Jahr, in dem INPS den Krippenbonus zahlt',
    },
    it_sport: {
      title: 'Kindersport',
      allowed: 'Verein, Fitnessstudio oder Schwimmbad für Kinder von 5 bis 18',
      not_allowed: 'Kleidung und Ausrüstung\nErwachsenensport',
    },
    it_university: {
      title: 'Hochschule',
      allowed:
        'Gebühren einer staatlichen Hochschule\nPrivate Hochschule bis zum Jahreshöchstbetrag des Studienfachs',
      not_allowed: 'Miete und Bücher',
    },
    it_student_rent: {
      title: 'Miete für Studierende',
      allowed:
        'Mietvertrag für Studierende an einer über 100 km entfernten Hochschule in einer anderen Provinz',
      not_allowed: 'Kaution, Gebäudenebenkosten und Maklergebühren',
    },
    it_transport: {
      title: 'Zeitkarten für Bus & Bahn',
      allowed: 'Monats- und Jahreskarten, auch für die Familie',
      not_allowed: 'Einzelfahrkarten',
    },
    it_insurance: {
      title: 'Lebens- & Unfallversicherung',
      allowed: 'Absicherung bei Tod oder dauerhafter Invalidität',
      not_allowed: 'Kfz-Versicherung\nSparversicherungen',
    },
    it_vet: {
      title: 'Tierarzt',
      allowed: 'Tierarztbesuche, Operationen und Medikamente für deine Haustiere',
      not_allowed: 'Tierfutter',
    },
    it_carer: {
      title: 'Pflegekraft',
      allowed:
        'Lohn für die Betreuung einer Person, die laut ärztlicher Bescheinigung auf Hilfe angewiesen ist',
      not_allowed: 'Kinderbetreuung und Reinigung',
    },
    it_donations: {
      title: 'Spenden',
      allowed: 'Registrierte gemeinnützige Organisationen (ETS), per Karte oder Überweisung',
      not_allowed: 'Barzahlungen\nDieselbe Spende, wenn du sie vom Einkommen abziehst',
    },
    it_volunteers: {
      title: 'Ehrenamtliche Organisationen',
      allowed: 'Registrierte Freiwilligenorganisationen, per Karte oder Überweisung',
      not_allowed: 'Barzahlungen',
    },
    it_aid: {
      title: 'Katastrophenhilfe & humanitäre Hilfe',
      allowed: 'Anerkannte Einrichtungen und staatliche Spendenaufrufe',
      not_allowed: 'Barzahlungen',
    },
    it_party: {
      title: 'Politische Parteien',
      allowed: 'Registrierte Parteien, per Karte oder Überweisung',
      not_allowed: 'Barzahlungen\nGewerkschaftsmitgliedschaft',
    },
    it_pension_fund: {
      title: 'Pensionsfonds',
      allowed: 'Deine Beiträge und die deines Arbeitgebers zu einem Pensionsfonds',
      not_allowed: 'Bereits beim Gehaltsabzug berücksichtigte Beiträge',
    },
    it_contributions: {
      title: 'Sozialbeiträge',
      allowed: 'INPS für Selbstständige, freiwillige Beiträge und nachgekaufte Studienjahre',
      not_allowed: 'Bereits vom Gehalt abgezogene INPS-Beiträge',
    },
    it_domestic: {
      title: 'Hausangestellte',
      allowed: 'INPS-Arbeitgeberanteil für Reinigungs-, Kinderbetreuungs- oder Pflegekräfte',
      not_allowed: 'Ihre Löhne',
    },
    it_church: {
      title: 'Kirchen',
      allowed: 'Spenden an Fonds anerkannter Kirchen zur Versorgung der Geistlichen',
      not_allowed: 'Bargeldkollekten',
    },
    pt_specific: {
      title: 'Spezifischer Abzug',
      allowed:
        'Für alle mit Gehalt oder Rente. Sind deine Beiträge höher, zählt stattdessen deren Höhe',
    },
    pt_subsistence: {
      title: 'Existenzminimum',
      allowed: 'Einkommen um den Mindestlohn',
    },
    pt_jovem: {
      title: 'IRS Jovem',
      allowed: 'Ein Teil deines Erwerbseinkommens, je nach Jahr der Inanspruchnahme',
    },
    pt_children: {
      title: 'Kinder',
      allowed: 'Jedes Kind bis 25, mehr für kleine Kinder',
    },
    pt_parents: {
      title: 'Eltern im Haushalt',
      allowed: 'Eltern und Großeltern mit Mindestrente, die bei dir leben',
    },
    pt_disability: {
      title: 'Behinderung',
      allowed: 'Bei dir oder deinen Angehörigen ab 60 %',
    },
    pt_general: {
      title: 'Alltagsausgaben',
      allowed:
        'Supermarkt, Strom, Wasser, Telefon, Kraftstoff und Kleidung mit deiner NIF auf der Rechnung',
      not_allowed: 'Rechnungen ohne deine NIF\nBetriebliche Einkäufe',
    },
    pt_health: {
      title: 'Gesundheit',
      allowed: 'Ärzte, Zahnärzte, Apotheke und Krankenversicherung',
      not_allowed: 'Erstattungen der Versicherung\nArtikel mit 23 % Mehrwertsteuer ohne Rezept',
    },
    pt_education: {
      title: 'Bildung',
      allowed: 'Kita-, Schul- und Studiengebühren, Schulbücher und Schulessen',
      not_allowed: 'Schreibwaren und Computer',
    },
    pt_student_rent: {
      title: 'Miete für Studierende',
      allowed:
        'Studierende bis 25 mit studentischem Mietvertrag, über 50 km vom Elternhaus entfernt',
      not_allowed: 'Auch für deine eigene Wohnung geltend gemachte Miete',
    },
    pt_rent: {
      title: 'Miete',
      allowed: 'Registrierter Mietvertrag für deine selbst bewohnte Wohnung',
      not_allowed:
        'Eine Zweitwohnung\nDer Teil, den ein Zuschuss zahlt\nAuch Darlehenszinsen: Nur der höhere der beiden Beträge zählt',
    },
    pt_loan: {
      title: 'Hypothekenzinsen',
      allowed: 'Bis Ende 2011 abgeschlossenes Darlehen für dein Eigenheim',
      not_allowed: 'Tilgung des Darlehens\nSpäter abgeschlossene Darlehen',
    },
    pt_invoice_vat: {
      title: 'Mehrwertsteuer auf Rechnungen',
      allowed:
        'In e-Fatura angezeigter Betrag für Restaurants, Werkstätten, Friseure, Fitnessstudios, Tierärzte und Zeitkarten für Bus und Bahn',
      not_allowed: 'Der Kaufpreis selbst\nRechnungen ohne deine NIF',
    },
    pt_ppr: {
      title: 'Altersvorsorge (PPR)',
      allowed: 'Deine eigenen Einzahlungen in einen PPR',
      not_allowed: 'Einzahlungen nach Renteneintritt',
    },
    pt_care_home: {
      title: 'Pflegeheim',
      allowed:
        'Pflegeheim, Tagespflege oder Haushaltshilfe für dich oder Angehörige mit geringem Einkommen',
      not_allowed: 'Arztrechnungen, die als Gesundheitskosten zählen',
    },
    pt_alimony: {
      title: 'Kindes- & Ehegattenunterhalt',
      allowed: 'Gerichtlich oder in einer genehmigten Vereinbarung festgelegte Zahlungen',
      not_allowed: 'Ein Kind, das du ebenfalls geltend machst',
    },
    pt_domestic: {
      title: 'Haushaltshilfe',
      allowed: 'Bei der Sozialversicherung gemeldeter Lohn',
      not_allowed: 'Nicht gemeldeter Lohn',
    },
    pt_donations: {
      title: 'Spenden',
      allowed: 'Geld für soziale und kulturelle Einrichtungen',
      not_allowed: 'Sachspenden\nEinrichtungen, die das Gesetz nicht nennt',
    },
    pt_disability_education: {
      title: 'Bildung bei Behinderung',
      allowed:
        'Schule und Rehabilitation für dich oder ein Kind ab einem Behinderungsgrad von 60 %',
      not_allowed: 'Durch Zuschüsse gedeckte Kosten',
    },
    pt_union: {
      title: 'Gewerkschaftsbeiträge',
      allowed: 'Mitgliedschaft in einer Gewerkschaft',
      not_allowed: 'Beiträge zu einer Berufskammer',
    },
    pt_order: {
      title: 'Berufskammer',
      allowed: 'Beruflich vorgeschriebene Beiträge, wenn sie den Pauschalabzug erhöhen',
      not_allowed: 'Freiwillige Mitgliedschaften',
    },
    pt_self_social: {
      title: 'Sozialversicherung Selbstständiger',
      allowed: 'Der Teil deiner eigenen Beiträge, der ein Zehntel deiner Einnahmen übersteigt',
      not_allowed: 'Vom Gehalt abgezogene Beiträge',
    },
    id_free: {
      title: 'Steuerfreibetrag (PTKP)',
      allowed: 'Du, dein Ehepartner und bis zu drei Unterhaltsberechtigte',
    },
    id_job: {
      title: 'Berufskosten',
      allowed: 'Alle mit Festanstellung (biaya jabatan)',
    },
    id_pension: {
      title: 'JHT & JP',
      allowed: 'Dein Anteil an beiden Beiträgen zu BPJS Ketenagakerjaan laut BPA1',
      not_allowed: 'BPJS Kesehatan\nArbeitgeberanteil',
    },
    id_own_pension: {
      title: 'Selbst gezahlte Rentenbeiträge',
      allowed: 'Gehaltsabhängige Einzahlungen in einen zugelassenen Pensionsfonds (DPLK)',
      not_allowed: 'Lebensversicherung\nBereits im BPA1 ausgewiesene Beträge',
    },
    id_zakat: {
      title: 'Zakat',
      allowed:
        'Zakat auf Einkommen oder Vermögen über BAZNAS oder eine gelistete LAZ mit Beleg\nHöchstens so viel, wie deine Religion vorschreibt',
      not_allowed:
        'Infak und Sedekah\nDirekt an Personen gezahlte oder bereits im BPA1 erfasste Zakat',
    },
    id_religious: {
      title: 'Religiöse Pflichtabgaben',
      allowed:
        'Christliche, katholische, buddhistische, hinduistische oder Khonghucu-Einrichtungen auf der Liste der DJP',
      not_allowed: 'Freiwillige Spenden\nEinrichtungen außerhalb der Liste',
    },
    ph_pera: {
      title: 'PERA',
      allowed: 'Einzahlungen laut PERA-Bescheinigung (Form 2337), die du dieses Jahr nutzt',
      not_allowed: 'Pag-IBIG MP2\nGewöhnliche Fonds und Versicherungen',
    },
    ph_bonus: {
      title: '13. Monatsgehalt & Boni',
      allowed: '13. Monatsgehalt, Boni und sonstige Leistungen bis zur steuerfreien Grenze',
      not_allowed: 'Dein reguläres Gehalt',
    },
    ph_contributions: {
      title: 'SSS, PhilHealth & Pag-IBIG',
      allowed: 'Deine eigenen Pflichtbeiträge oder im öffentlichen Dienst GSIS',
      not_allowed: 'MP2 und andere freiwillige Sparbeiträge\nArbeitgeberanteil',
    },
    ph_union: {
      title: 'Gewerkschaftsbeiträge',
      allowed: 'Vom Gehalt abgezogene Beiträge',
      not_allowed: 'Beiträge zu Berufsverbänden',
    },
    ph_small_benefits: {
      title: 'Kleine Zusatzleistungen',
      allowed:
        'Zuschüsse für Reis, Uniformen, Gesundheit und Ähnliches innerhalb der BIR-Grenzen (de minimis)',
      not_allowed: 'Der Teil über diesen Grenzen',
    },
    ph_donations: {
      title: 'Spenden',
      allowed:
        'Betriebliche Spenden an anerkannte Wohltätigkeitsorganisationen, Kirchen und Schulen',
      not_allowed: 'Spenden an Einzelpersonen\nGruppen ohne Anerkennung',
    },
    ph_standard: {
      title: 'Pauschalabzug',
      allowed: 'Fester Umsatzanteil ohne Belege',
    },
    ph_flat_free: {
      title: 'Steuerfreier Umsatz',
      allowed: 'Alle ohne Gehalt, für die der Satz von 8 % gilt',
    },
    pl_costs: {
      title: 'Berufskosten',
      allowed: 'Alle Beschäftigten\nMehr bei Wohnsitz in einem anderen Ort',
    },
    pl_free_pay: {
      title: 'Steuerfreier Arbeitslohn',
      allowed:
        'Vergütung aus einer Anstellung oder einem Auftragsvertrag bis zum Jahreshöchstbetrag\nAuch betriebliche Einkünfte, außer unter 26',
    },
    pl_child_relief: {
      title: 'Kinderermäßigung',
      allowed:
        'Jedes Kind, mehr ab dem dritten\nAuszahlung des ungenutzten Teils bis zur Höhe deiner Beiträge',
    },
    pl_social: {
      title: 'Sozialbeiträge',
      allowed: 'Dein eigener Anteil laut PIT-11',
      not_allowed: 'Arbeitgeberanteil\nKrankenversicherungsbeitrag von 9 %',
    },
    pl_own_social: {
      title: 'Sozialversicherung Selbstständiger',
      allowed: 'ZUS-Beiträge für dich selbst',
      not_allowed: 'Beiträge für deine Beschäftigten, die als Betriebsausgaben zählen',
    },
    pl_own_health: {
      title: 'Krankenversicherungsbeiträge',
      allowed: 'Krankenversicherungsanteil deiner eigenen ZUS-Beiträge',
      not_allowed: 'Private Krankenversicherung',
    },
    pl_author: {
      title: 'Kostenpauschale für Urheber',
      allowed:
        'Kostenpauschale von fünfzig Prozent für kreative Arbeit laut PIT-11\nGemeinsamer Höchstbetrag mit steuerfreiem Arbeitslohn',
      not_allowed: 'Arbeit ohne Übertragung von Urheberrechten',
    },
    pl_tickets: {
      title: 'Zeitkarten',
      allowed:
        'Persönliche Bus-, Bahn- oder Nahverkehrszeitkarten für den Arbeitsweg, wenn sie mehr kosten als die Pauschale',
      not_allowed: 'Kraftstoff und Einzelfahrkarten',
    },
    pl_union: {
      title: 'Gewerkschaftsbeiträge',
      allowed: 'Direkt oder per Gehaltsabzug gezahlte Gewerkschaftsbeiträge',
      not_allowed: 'Beiträge an andere Organisationen',
    },
    pl_ikze: {
      title: 'IKZE',
      allowed: 'Deine eigenen Einzahlungen auf ein IKZE-Rentenkonto',
      not_allowed: 'IKE und PPK',
    },
    pl_internet: {
      title: 'Internet',
      allowed:
        'Festnetz- oder mobiles Internet mit Rechnung\nEinmal im Leben für zwei aufeinanderfolgende Jahre',
      not_allowed: 'Router und Installation',
    },
    pl_thermo: {
      title: 'Energetische Sanierung',
      allowed:
        'Dämmung, Fenster, Wärmepumpe oder Solarmodule an deinem eigenen Haus\nInsgesamt 53.000 zł pro Person, nicht jedes Jahr',
      not_allowed: 'Gasheizungen und Klimaanlagen\nDurch Zuschüsse gedeckte Kosten',
    },
    pl_rehab: {
      title: 'Behinderungsbedingte Kosten',
      allowed:
        'Therapie, Reha-Aufenthalte und medizinische Hilfsmittel\nAutonutzung, Begleitperson, Assistenzhund und Inkontinenzprodukte: jeweils bis zu 2.280 zł',
      not_allowed: 'Haushaltsgeräte\nErstattete Kosten',
    },
    pl_medicines: {
      title: 'Medikamente bei Behinderung',
      allowed:
        'Von einem Facharzt empfohlene Medikamente: Gib an, was jeder Monat über 100 zł hinaus gekostet hat',
      not_allowed: 'Medikamente ohne fachärztliche Empfehlung',
    },
    pl_mortgage: {
      title: 'Zinsen für ältere Wohnungsdarlehen',
      allowed: 'Von 2002 bis 2006 aufgenommenes Darlehen',
      not_allowed:
        'Darlehen ab 2007\nTilgung des Darlehens\nDer Teil eines Darlehens über der Grenze für das Jahr, in dem dein Eigenheim fertiggestellt wurde',
    },
    pl_donations: {
      title: 'Spenden',
      allowed:
        'Überweisungen an Wohltätigkeitsorganisationen und Kirchengemeinden\nBlutspenden: 130 zł pro Liter, 260 zł ab 2027',
      not_allowed: 'Barspenden und Zuwendungen an Einzelpersonen',
    },
    pl_church_care: {
      title: 'Kirchliche Wohlfahrtspflege',
      allowed: 'Spenden für die Fürsorgearbeit einer Kirche mit Bericht über die Verwendung',
      not_allowed: 'Spenden für Gottesdienste',
    },
    se_capital: {
      title: 'Zinsen, Dividenden & Gewinne',
      allowed: 'Bankzinsen, Dividenden und Veräußerungsgewinne',
      not_allowed: 'ISK-Konto, bei dem nur der jährliche Pauschalertrag zählt',
    },
    se_basic: {
      title: 'Grundfreibetrag',
      allowed: 'Alle mit Einkommen\nMehr für ältere Menschen',
    },
    se_job: {
      title: 'Gutschrift für Erwerbstätige',
      allowed: 'Gehalt oder Gewinn aus Erwerbstätigkeit',
    },
    se_pension_fee: {
      title: 'Gutschrift für Rentenbeiträge',
      allowed: 'Dein gesamter Rentenbeitrag',
    },
    se_earned: {
      title: 'Gutschrift auf Erwerbseinkommen',
      allowed: 'Einkommen über einem geringen Jahresbetrag',
    },
    se_region: {
      title: 'Regionale Steuerermäßigung',
      allowed: 'Gemeinden im Norden und im Landesinneren',
    },
    se_travel: {
      title: 'Arbeitsweg',
      allowed: 'Zeitkarten oder eigenes Auto bei einer Zeitersparnis von zwei Stunden täglich',
      not_allowed: 'Tage im Homeoffice\nParkgebühren',
    },
    se_work_costs: {
      title: 'Sonstige Berufskosten',
      allowed: 'Beruflich benötigtes Werkzeug, Schutzkleidung und Lizenzen',
      not_allowed:
        'Alltagskleidung, Schreibtisch oder Telefon\nVom Arbeitgeber bereitgestellte Arbeitsmittel',
    },
    se_away: {
      title: 'Auswärtige Tätigkeit',
      allowed:
        'Miete am über 50 km entfernten Arbeitsort und Verpflegung im ersten Monat\nEine Heimfahrt pro Woche',
      not_allowed: 'Besuche deiner Familie',
    },
    se_business_trips: {
      title: 'Dienstreisen',
      allowed: 'Eigenes Auto und Tage mit auswärtiger Übernachtung',
      not_allowed: 'Vom Arbeitgeber bezahlte Reisen',
    },
    se_pension: {
      title: 'Altersvorsorge',
      allowed: 'Deine eigene Rentenversicherung oder dein IPS-Konto',
      not_allowed:
        'Sparen in einem ISK\nMehr als ein Anteil deines Unternehmensgewinns, wenn ein Arbeitgeber in eine Rente für dich einzahlt',
    },
    se_support: {
      title: 'Unterhalt an frühere Ehepartner',
      allowed: 'Vereinbarter oder gerichtlich festgelegter regelmäßiger Unterhalt',
      not_allowed: 'Kindesunterhalt',
    },
    se_interest: {
      title: 'Kreditzinsen',
      allowed: 'Hypothek, besicherter Autokredit oder Kredit auf börsennotierte Aktien',
      not_allowed: 'Unbesicherte Kredite\nStudienkredite',
    },
    se_unemployment: {
      title: 'Arbeitslosenkasse',
      allowed: 'Beitrag zu deiner a-kassa',
      not_allowed: 'Gewerkschaftsbeiträge und Einkommensversicherung',
    },
    se_gifts: {
      title: 'Spenden',
      allowed:
        'Geldspenden an eine von Skatteverket anerkannte Organisation, jeweils mindestens 200 kr und im Jahr mindestens 2.000 kr',
      not_allowed: 'Sachspenden\nNicht anerkannte Einrichtungen',
    },
    se_rut: {
      title: 'Haushaltsnahe Dienste (RUT)',
      allowed: 'Arbeitskosten für Reinigung, Gartenarbeit, Umzug und Kinderbetreuung',
      not_allowed: 'Material und Fahrtkosten\nBarzahlungen',
    },
    se_rot: {
      title: 'Reparaturen am Eigenheim (ROT)',
      allowed: 'Arbeitskosten für Reparaturen und Anbauten an deinem Wohneigentum',
      not_allowed: 'Material\nGemieteter Wohnraum',
    },
    se_solar: {
      title: 'Solarmodule',
      allowed: 'Arbeits- und Materialkosten für Module an deinem Wohneigentum',
      not_allowed: 'Neuer Sicherungskasten',
    },
    se_charger: {
      title: 'Batteriespeicher & Ladestation',
      allowed:
        'Arbeits- und Materialkosten für einen Speicher mit Solarmodulen oder eine Autoladestation',
      not_allowed: 'Speicher ohne Solarmodule',
    },
    no_savings: {
      title: 'Erhaltene Zinsen',
      allowed: 'In deiner Erklärung vorausgefüllte Zinsen auf Bankguthaben',
      not_allowed: 'Von dir gezahlte Zinsen',
    },
    no_dividends: {
      title: 'Dividenden & Aktiengewinne',
      allowed:
        'Dividenden und Gewinne abzüglich der Verluste und des Abschirmungsabzugs (skjermingsfradrag)',
      not_allowed: 'Noch nicht entnommene Beträge auf einem Aktiensparkonto',
    },
    no_allowance: {
      title: 'Persönlicher Freibetrag',
      allowed: 'Alle mit Wohnsitz in Norwegen',
    },
    no_flat: {
      title: 'Mindestabzug',
      allowed: 'Anteil von Gehalt oder Rente anstelle tatsächlicher Berufskosten',
    },
    no_north: {
      title: 'Freibetrag für den Norden',
      allowed: 'Finnmark und Nord-Troms, zusätzlich mit niedrigerem Steuersatz',
    },
    no_young: {
      title: 'Abzug für junge Erwerbstätige',
      allowed: 'Per Los für den Versuch ausgewählte junge Menschen, weniger bei höherem Gehalt',
    },
    no_pension: {
      title: 'Rentengutschrift',
      allowed: 'Gesetzliche Altersrente, mit steigender Rente weniger',
    },
    no_interest: {
      title: 'Kreditzinsen',
      allowed:
        'Hypotheken-, Studien-, Auto- und Verbraucherkredite sowie dein Anteil am Darlehen einer Wohnungsgenossenschaft',
      not_allowed: 'Tilgung des Darlehens\nInkassogebühren',
    },
    no_childcare: {
      title: 'Kinderbetreuung',
      allowed: 'Kindergarten, Hort oder Tagespflege',
      not_allowed: 'Verpflegung\nSport- und Ferienlager',
    },
    no_ips: {
      title: 'Altersvorsorge (IPS)',
      allowed: 'Deine eigenen Einzahlungen auf ein IPS-Konto bis zum 31. Dezember',
      not_allowed: 'Gewöhnliche Fonds- und Aktiendepots',
    },
    no_donations: {
      title: 'Spenden',
      allowed: 'Geldspenden an anerkannte Organisationen, mindestens 500 kr im Jahr an eine davon',
      not_allowed: 'Sachspenden\nVon der Organisation nicht gemeldete Spenden',
    },
    no_work_costs: {
      title: 'Tatsächliche Berufskosten',
      allowed:
        'Werkzeug, Arbeitskleidung, Homeoffice oder beruflicher Umzug, wenn die Kosten den Mindestabzug übersteigen',
      not_allowed:
        'Studium für einen neuen Abschluss\nArbeitsweg, für den es eine eigene Zeile gibt',
    },
    no_union: {
      title: 'Gewerkschaftsbeiträge',
      allowed: 'Beiträge zu einer Gewerkschaft mit Tarifvertrag',
      not_allowed: 'Weiterer Höchstbetrag für eine zweite Gewerkschaft',
    },
    no_travel: {
      title: 'Arbeitsweg & Heimfahrten',
      allowed:
        'Kürzeste Strecke unabhängig vom Verkehrsmittel\nMaut und Fährkosten über 3.300 kr im Jahr, wenn das Auto täglich zwei Stunden spart',
      not_allowed: 'Parkgebühren\nWeniger als 2,5 km je Strecke',
    },
    no_lodging: {
      title: 'Berufsbedingte Zweitunterkunft',
      allowed:
        'Miete und Strom am beruflich bedingten Übernachtungsort\nVerpflegung nur, wenn du dort nicht kochen kannst',
      not_allowed: 'Vom Arbeitgeber übernommene Kosten\nMehr als 24 Monate am selben Ort',
    },
    no_work_pension: {
      title: 'Betriebliche Altersvorsorge',
      allowed: 'Dein eigener vom Gehalt abgezogener Anteil',
      not_allowed: 'Arbeitgeberbeiträge',
    },
    no_bsu: {
      title: 'Bausparen (BSU)',
      allowed:
        'Einzahlungen bis zum 31. Dezember, bis zu dem Jahr, in dem du 33 wirst, insgesamt bis zu 300.000 kr',
      not_allowed: 'Jahr, in dem du Wohneigentum hast\nAuf dem Konto gutgeschriebene Zinsen',
    },
    dk_savings: {
      title: 'Erhaltene Zinsen',
      allowed: 'Zinsen von Banken und aus Darlehen, die du vergeben hast',
      not_allowed: 'Dividenden, für die es eine eigene Zeile gibt',
    },
    dk_dividends: {
      title: 'Dividenden & Aktiengewinne',
      allowed: 'Dividenden und Gewinne aus Aktien',
      not_allowed: 'Aktiesparekonto mit eigener Besteuerung',
    },
    dk_personal: {
      title: 'Persönlicher Freibetrag',
      allowed:
        'Für alle; was du nicht nutzt, geht an deinen Ehepartner\nWas dein Ehepartner nicht nutzt, ist hier nicht eingerechnet',
    },
    dk_employment: {
      title: 'Beschäftigungsabzug',
      allowed: 'Für alle Erwerbstätigen, berechnet aus Gehalt und Rente',
    },
    dk_job: {
      title: 'Erwerbstätigenabzug',
      allowed: 'Alle mit Erwerbseinkommen über einem jährlichen Mindestbetrag',
    },
    dk_single_parent: {
      title: 'Abzug für Alleinerziehende',
      allowed: 'Erwerbstätige Alleinerziehende',
    },
    dk_senior: {
      title: 'Seniorenabzug',
      allowed: 'Erwerbstätige in den letzten Jahren vor dem Rentenalter',
    },
    dk_pension_extra: {
      title: 'Zusätzlicher Rentenabzug',
      allowed: 'Ein Teil deiner Rentenbeiträge und der deines Arbeitgebers',
    },
    dk_commute_extra: {
      title: 'Zusätzlicher Pendlerabzug',
      allowed: 'Bei niedrigerem Einkommen zusätzlich zum Pendlerabzug',
    },
    dk_interest_relief: {
      title: 'Zinsermäßigung',
      allowed: 'Von dir gezahlte Nettozinsen bis zum Jahreshöchstbetrag',
    },
    dk_green: {
      title: 'Grüner Scheck',
      allowed: 'Bis zu zwei Kinder sowie Rentner bei niedrigerem Einkommen',
    },
    dk_pension: {
      title: 'Private Rente (ratepension)',
      allowed: 'Deine eigenen Einzahlungen in eine ratepension',
      not_allowed:
        'Aldersopsparing\nWas über dein Gehalt schon eingezahlt wurde: Eine ratepension dort verbraucht dieselbe Grenze',
    },
    dk_interest: {
      title: 'Kreditzinsen',
      allowed: 'Hypotheken-, Bank-, Kreditkarten- und Studienkredite',
      not_allowed: 'Tilgung des Darlehens\nZinsen auf Steuerschulden',
    },
    dk_commuting: {
      title: 'Arbeitsweg',
      allowed:
        'Jeder Arbeitstag vor Ort bei über 24 km Hin- und Rückweg, unabhängig vom Verkehrsmittel\nBei über 120 km am Tag gib die Hälfte der Kilometer an\nIn einer Randgemeinde zählen alle Kilometer, mit 3,51 kr (ab 2027 mit 2,70 kr)',
      not_allowed: 'Tage zu Hause oder Krankheitstage\nFirmenwagen',
    },
    dk_union: {
      title: 'Gewerkschaftsbeiträge',
      allowed: 'Reguläre, von deiner Gewerkschaft gemeldete Beiträge',
      not_allowed: 'Anteil für eine a-kasse',
    },
    dk_akasse: {
      title: 'Arbeitslosenversicherung',
      allowed: 'A-kasse, efterløn und fleksydelse',
      not_allowed: 'Gewerkschaftsbeiträge',
    },
    dk_services: {
      title: 'Hilfe im Haushalt',
      allowed:
        'Elektronisch bezahlte Arbeitskosten für Reinigung, Kinderbetreuung zu Hause oder Gartenarbeit',
      not_allowed: 'Material\nBarzahlungen',
    },
    dk_renovation: {
      title: 'Energetische Sanierung',
      allowed:
        'Arbeitskosten für Dämmung, Fenster oder eine Wärmepumpe durch eine umsatzsteuerlich registrierte Firma',
      not_allowed: 'Material und Neubau\nÖffentlich geförderte Arbeiten',
    },
    dk_exercise: {
      title: 'Sport & Musikunterricht',
      allowed: 'Gewerbliches Fitnessstudio, Yoga- oder Musikunterricht ab 30 Jahren',
      not_allowed: 'Sportvereine\nGeförderte Abendkurse',
    },
    dk_work_costs: {
      title: 'Sonstige Berufskosten',
      allowed: 'Auffrischungskurse und Fachbücher',
      not_allowed: 'Alltagskleidung und Essen\nWeiterführende Ausbildung',
    },
    dk_travel: {
      title: 'Dienstreisen & doppelter Haushalt',
      allowed:
        'Verpflegung und Unterkunft an einer vorübergehenden Arbeitsstätte für mindestens 24 Stunden',
      not_allowed: 'Tagesreisen\nVom Arbeitgeber übernommene Kosten',
    },
    dk_child_support: {
      title: 'Kindesunterhalt',
      allowed: 'Schriftlich vereinbarte Zahlungen, soweit sie den monatlichen Betrag übersteigen',
      not_allowed: 'Bei dir gemeldetes Kind',
    },
    dk_spouse_support: {
      title: 'Unterhalt an frühere Ehepartner',
      allowed: 'Zahlungen nach Trennung oder Scheidung',
      not_allowed: 'Zahlungen, solange ihr zusammenlebt',
    },
    dk_charity: {
      title: 'Spenden',
      allowed:
        'Anerkannte Hilfsorganisationen und Religionsgemeinschaften, denen deine CPR-Nummer vorliegt',
      not_allowed: 'Mitgliedsbeiträge\nEinkäufe',
    },
    tr_contributions: {
      title: 'Sozialversicherung',
      allowed: 'Für alle mit Arbeitslohn bis zu einer jährlichen Obergrenze',
    },
    tr_minimum_wage: {
      title: 'Mindestlohnbefreiung',
      allowed: 'Steuer auf den Mindestlohn für alle mit Arbeitslohn',
    },
    tr_disability: {
      title: 'Freibetrag bei Behinderung',
      allowed:
        'Je nach Grad der Behinderung bei dir oder einer Person, die du unterstützt\nAuch für Freiberufler, nicht für Gewerbetreibende mit vollständiger Buchführung',
    },
    tr_rent_free: {
      title: 'Steuerfreie Mieteinnahmen',
      allowed:
        'Miete aus vermieteten Wohnungen, ein Betrag pro Jahr für alle zusammen: Bis zu diesem Betrag gibst du sie nicht an\nNicht für Läden oder Büros',
    },
    tr_rent_costs: {
      title: 'Kostenpauschale für Vermietung',
      allowed: 'Fester Anteil der Miete ohne Belege',
    },
    tr_insurance: {
      title: 'Kranken- & Personenversicherungen',
      allowed:
        'Kranken-, Unfall-, Todesfall- oder Invaliditätsversicherung für dich, deinen Ehepartner und deine Kinder',
      not_allowed: 'Private Altersvorsorge (BES)\nVersicherungsschutz für das Folgejahr',
    },
    tr_life: {
      title: 'Kapitallebensversicherung',
      allowed: 'Prämien für dich, deinen Ehepartner und deine Kinder',
      not_allowed: 'Private Altersvorsorge (BES)',
    },
    tr_union: {
      title: 'Gewerkschaftsbeiträge',
      allowed: 'Beiträge laut Gehaltsabrechnung oder Gewerkschaftsbeleg',
      not_allowed: 'Beiträge an andere Verbände',
    },
    tr_education: {
      title: 'Bildung',
      allowed:
        'Privatschule, Kita, Kurse, Bücher und Schulbus mit Rechnung\nFür dich, deinen Ehepartner und Kinder unter 18 (im Studium unter 25)',
      not_allowed: 'Gebühren staatlicher Hochschulen und Stiftungshochschulen\nSchulen im Ausland',
    },
    tr_health: {
      title: 'Gesundheit',
      allowed:
        'Untersuchungen, Tests, Operationen, Medikamente, Brillen und Kontaktlinsen mit Rechnung\nFür dich, deinen Ehepartner und Kinder unter 18 (im Studium unter 25)',
      not_allowed: 'Behandlung im Ausland',
    },
    tr_donations: {
      title: 'Spenden',
      allowed: 'Öffentliche Stellen, gemeinnützige Vereine und steuerbefreite Stiftungen',
      not_allowed: 'Andere Vereine\nSpenden an Einzelpersonen',
    },
    tr_donations_full: {
      title: 'Unbegrenzt abziehbare Spenden',
      allowed:
        'Geldspenden an Kızılay, Yeşilay oder Darülaceze\nÖffentliche Schulen, Krankenhäuser und AFAD-Kampagnen',
      not_allowed: 'Privatschulen und Privatkliniken\nPrivate Spendenaktionen',
    },
    tr_bagkur: {
      title: 'Bağ-Kur',
      allowed: 'Im Jahr für dich selbst gezahlte Beiträge',
      not_allowed: 'Noch ausstehende Beiträge',
    },
    tr_export: {
      title: 'Leistungen für Kunden im Ausland',
      allowed:
        'Rechtzeitig in die Türkei überführter Gewinn aus Software-, Design-, Ingenieur- oder Datenarbeit für Kunden im Ausland',
      not_allowed: 'In der Türkei genutzte Leistungen',
    },
    ua_rent: {
      title: 'Mieteinnahmen',
      allowed: 'Miete für ein Haus oder ein anderes Gebäude, mit 5 % besteuert',
      not_allowed:
        'Grundstücke, mit 18 % besteuert: Gib sie unter sonstige Einkünfte an\nMiete von einem Unternehmen oder Einzelunternehmer, der die Steuer schon einbehält',
    },
    ua_rent_before: {
      title: 'Miete vor dem 23. Oktober 2026',
      allowed: 'Unter dem alten Steuersatz erhaltene Immobilienmieten',
      not_allowed: 'Seither erhaltene Miete',
    },
    ua_benefit: {
      title: 'Sozialfreibetrag (ПСП)',
      allowed:
        'Monatlich vom Arbeitgeber steuerfrei belassener Betrag laut Einkommensbescheinigung',
      not_allowed: 'Zwei Arbeitgeber gleichzeitig',
    },
    ua_education: {
      title: 'Bildung',
      allowed:
        'Gebühren für einen ukrainischen Kindergarten, eine Schule, Musik- oder Sportschule, Berufsschule oder Hochschule\nFür dich, deinen Ehepartner, Eltern, Kinder oder ein Kind in deiner Obhut',
      not_allowed: 'Schulen im Ausland\nWohnheime',
    },
    ua_mortgage: {
      title: 'Hypothekenzinsen',
      allowed:
        'Darlehenszinsen für deinen Hauptwohnsitz, bei mehr als 100 m² nur anteilig für 100 m²',
      not_allowed: 'Tilgung des Darlehens\nZweitwohnung\nZinsen nach dem zehnten Jahr',
    },
    ua_life: {
      title: 'Lebensversicherung & Rente',
      allowed:
        'Eigene Lebensversicherung mit mindestens fünf Jahren Laufzeit, Pensionsfonds oder Rentenspareinlage',
      not_allowed:
        'Kranken-, Auto- oder Reiseversicherung\nMonate ohne Versicherungsschutz: Die Grenze gilt pro Monat',
    },
    ua_life_family: {
      title: 'Familie: Lebensversicherung & Rente',
      allowed: 'Versicherungen und Rentenbeiträge für Ehepartner, Eltern oder Kinder',
      not_allowed:
        'Kranken-, Kfz- oder Reiseversicherung\nMonate ohne Versicherungsschutz: Die Grenze gilt pro Monat',
    },
    ua_rent_home: {
      title: 'Miete',
      allowed: 'Deine Mietwohnung mit ordnungsgemäßem Mietvertrag',
      not_allowed: 'Staatlicher Wohnkostenzuschuss',
    },
    ua_housing: {
      title: 'Bezahlbarer Wohnraum',
      allowed: 'Wohnungskosten im Rahmen eines staatlichen Programms für bezahlbaren Wohnraum',
      not_allowed: 'єОселя, wo nur die Zinsen zählen\nGewöhnlicher Wohnungskauf',
    },
    ua_fertility: {
      title: 'Kinderwunschbehandlung',
      allowed: 'Künstliche Befruchtung, mit Belegen auf deinen Namen',
      not_allowed: 'Medikamente und andere Behandlungen',
    },
    ua_adoption: {
      title: 'Adoption',
      allowed: 'Staatliche Leistungen und Gebühren für eine Adoption',
      not_allowed: 'Sonstige Kosten',
    },
    ua_vehicle: {
      title: 'Fahrzeugumrüstung',
      allowed: 'Umrüstung deines eigenen Autos auf Gas oder Biokraftstoff',
      not_allowed: 'Umrüstung auf Elektroantrieb\nAutokauf oder Reparatur',
    },
    ua_donations: {
      title: 'Spenden',
      allowed:
        'Geld- oder Sachspenden an eine im Register gemeinnütziger Organisationen eingetragene Einrichtung',
      not_allowed: 'Private Karten von Freiwilligen\nKonten von UNITED24 und der Nationalbank',
    },
    br_flat: {
      title: 'Pauschalabzug',
      allowed: 'Für alle anstelle sämtlicher anderer Abzüge',
    },
    br_dependants: {
      title: 'Unterhaltsberechtigte',
      allowed: 'Jede Person, die du unterstützt, beim vollständigen Modell',
    },
    br_senior: {
      title: 'Rente ab 65',
      allowed: 'Teil jeder Rente ab dem Monat, in dem du 65 wirst',
    },
    br_reduction: {
      title: 'Ermäßigung bei geringem Einkommen',
      allowed: 'Bei niedrigem Einkommen, unterhalb einer Jahresgrenze entfällt die Steuer ganz',
    },
    br_inss: {
      title: 'INSS',
      allowed: 'Vom Gehalt abgezogene oder selbst gezahlte Sozialversicherungsbeiträge',
      not_allowed: 'INSS auf das 13. Monatsgehalt\nINSS für Haushaltshilfen',
    },
    br_health: {
      title: 'Gesundheit',
      allowed:
        'Ärzte, Zahnärzte, Psychologen, Krankenhäuser, Untersuchungen und Krankenversicherungen, für dich und deine Angehörigen',
      not_allowed:
        'Medikamente und Impfstoffe außerhalb einer Krankenhausrechnung\nErstattungen der Versicherung',
    },
    br_education: {
      title: 'Bildung',
      allowed:
        'Gebühren für Schule, Hochschule, technische Ausbildung und weiterführendes Studium, für dich und deine Angehörigen',
      not_allowed:
        'Sprach-, Musik- und Sportkurse\nBücher, Uniformen und Prüfungsvorbereitungskurse',
    },
    br_pension: {
      title: 'Private Altersvorsorge (PGBL)',
      allowed:
        'Einzahlungen in einen PGBL oder dein Anteil an der betrieblichen Altersvorsorge\nNur wenn du auch in die INSS oder die Beamtenversorgung einzahlst oder daraus Rente beziehst',
      not_allowed: 'VGBL\nArbeitgeberanteil',
    },
    br_alimony: {
      title: 'Unterhalt',
      allowed: 'Gerichtlich oder durch öffentliche Urkunde festgelegter Geldbetrag',
      not_allowed:
        'Freiwillige Zahlungen\nKind, das du auch als unterhaltsberechtigt geltend machst',
    },
    br_funds: {
      title: 'Kinder- & Seniorenfonds, Kultur',
      allowed:
        'Offizielle Fonds für Kinder und ältere Menschen\nAnerkannte Kultur- und Recyclingprojekte',
      not_allowed:
        'Direktspenden an Wohltätigkeitsorganisationen\nPolitische Parteien\nRouanet-Projekte nach Artikel 26, die anteilig zählen',
    },
    br_sport: {
      title: 'Sportprojekte',
      allowed: 'Vom Sportministerium genehmigte Projekte',
      not_allowed: 'Vereinsmitgliedschaft',
    },
    mx_exempt: {
      title: 'Steuerfreier Arbeitslohn',
      allowed:
        'Steuerfreier Anteil von Weihnachtsgeld, Urlaubszuschlag, Gewinnbeteiligung und Überstundenvergütung',
      not_allowed: 'Dein reguläres Gehalt',
    },
    mx_blind: {
      title: '35 % Abzug von Mieteinnahmen',
      allowed: 'Alle, die keine tatsächlichen Kosten geltend machen',
    },
    mx_dividends: {
      title: 'Dividenden',
      allowed:
        'Dividenden mexikanischer Unternehmen\nWeitere 10 % werden abschließend einbehalten. Lass sie weg',
      not_allowed: 'Getrennt besteuerte Gewinne aus börsennotierten Aktien',
    },
    mx_predial: {
      title: 'Grundsteuer',
      allowed: 'Predial für deine vermietete Immobilie',
      not_allowed: 'Sonstige Kosten, die mit der Pauschale von 35 % abgegolten sind',
    },
    mx_medical: {
      title: 'Krankheitskosten',
      allowed:
        'Ärzte, Zahnärzte, Psychologen, Ernährungsberatung, Krankenhäuser und Untersuchungen, mit CFDI\nFür dich, deinen Ehepartner, Eltern, Kinder oder Enkel',
      not_allowed: 'Medikamente aus der Apotheke\nVon der Versicherung übernommene Kosten',
    },
    mx_glasses: {
      title: 'Brillen',
      allowed: 'Verordnete Brille mit Beschreibung der Gläser im CFDI',
      not_allowed: 'Sonnenbrillen',
    },
    mx_insurance: {
      title: 'Krankenversicherung',
      allowed: 'Krankenversicherungsprämien für dich, deinen Ehepartner, Eltern, Kinder oder Enkel',
      not_allowed: 'Lebens- und Kfz-Versicherung',
    },
    mx_mortgage: {
      title: 'Hypothekenzinsen',
      allowed: 'Realzinsen laut Jahresabrechnung deines Kreditgebers',
      not_allowed:
        'Tilgung und Nominalzinsen\nVermieteter Wohnraum\nKreditanteil über 750.000 UDIS, etwa 6,5 Mio. $',
    },
    mx_bus: {
      title: 'Schulbus',
      allowed: 'Bus, für den an der Schule deines Kindes oder Enkels alle Schüler zahlen müssen',
      not_allowed: 'Freiwillige Beförderung und Benzin',
    },
    mx_funeral: {
      title: 'Bestattung',
      allowed: 'Bestattung von Ehepartner, Eltern, Großeltern, Kindern oder Enkeln',
      not_allowed: 'Im Voraus bezahlte Bestattungsvorsorge',
    },
    mx_donations: {
      title: 'Spenden',
      allowed:
        'Einrichtungen auf der SAT-Liste (donatarias autorizadas)\nDie Grenze richtet sich nach dem Vorjahreseinkommen. Hier dient das diesjährige Einkommen als Näherungswert',
      not_allowed: 'Spenden an Einzelpersonen',
    },
    mx_tuition: {
      title: 'Privatschule',
      allowed:
        'Monatliches Schulgeld von Preescolar bis Bachillerato an einer Schule mit RVOE\nBei einem Wechsel der Schulstufe im Laufe des Jahres gilt die höhere Grenze',
      not_allowed: 'Einschreibung, Bücher und Uniformen\nHochschule',
    },
    mx_retirement: {
      title: 'Altersvorsorge',
      allowed:
        'Langfristige freiwillige Einzahlungen in deine Afore oder einen privaten Rentenplan',
      not_allowed: 'Arbeitgeberbeiträge\nVor dem 65. Geburtstag verfügbare Ersparnisse',
    },
    mx_savings: {
      title: 'Besondere Sparkonten',
      allowed: 'Konten, Versicherungen oder Fonds nach Artikel 185',
      not_allowed: 'Gewöhnliche Spareinlagen',
    },
    mx_disability: {
      title: 'Behinderungsbedingte Kosten',
      allowed:
        'Behandlung, Pflege und Hilfsmittel bei einer bescheinigten Behinderung von mindestens 50 %',
      not_allowed: 'Rechnungen ohne Angabe der Behinderung',
    },
    in_standard: {
      title: 'Pauschalabzug',
      allowed: 'Alle mit Gehalt oder Rente',
    },
    in_repairs: {
      title: 'Dreißig Prozent der Miete',
      allowed: 'Für alle, die Wohnraum vermieten, für Reparaturen und Versicherung',
    },
    in_disability: {
      title: 'Behinderung',
      allowed: 'Du selbst mit Bescheinigung',
    },
    in_dependant_care: {
      title: 'Pflege behinderter Angehöriger',
      allowed:
        'Von dir bezahlte Behandlung, Pflege, Förderung und Rehabilitation\nEine anerkannte Versicherung für die Angehörigen',
      not_allowed: 'Angehörige, die keine Bescheinigung haben oder den Abzug selbst geltend machen',
    },
    in_first_home_loan: {
      title: 'Weitere Zinsen fürs erste Eigenheim',
      allowed:
        'Zinsen über der Grenze für Wohnungsdarlehen, bei einem von April 2019 bis März 2022 bewilligten Darlehen\nDein erstes Eigenheim mit einem Wert für die Stempelsteuer bis 45 Lakh ₹',
      not_allowed: 'Später bewilligte Darlehen',
    },
    in_vehicle_loan: {
      title: 'Darlehen für ein Elektrofahrzeug',
      allowed: 'Zinsen für ein von April 2019 bis März 2023 bewilligtes Darlehen',
      not_allowed: 'Tilgung des Darlehens\nSpäter bewilligte Darlehen',
    },
    in_rebate: {
      title: 'Steuerermäßigung',
      allowed:
        'Bei niedrigem Einkommen fällt unter einer Jahresgrenze keine Steuer an. Im neuen System liegt diese Grenze höher',
    },
    in_savings: {
      title: 'Sparen und Versicherungen (80C)',
      allowed:
        'EPF, PPF, ELSS, NSC, Sukanya und steuerbegünstigtes Festgeld für fünf Jahre\nLebensversicherung, Schulgeld für zwei Kinder und Tilgung eines Wohnungsdarlehens',
      not_allowed: 'EPF-Arbeitgeberanteil\nLebensversicherung für deine Eltern',
    },
    in_rent: {
      title: 'Miete',
      allowed:
        'Selbst bewohnte Mietwohnung mit Mietquittungen\nMiete an einen Elternteil, dem die Wohnung gehört',
      not_allowed:
        'Wohneigentum von dir, deinem Ehepartner oder deinem Kind an deinem Wohnort\nFehlende PAN des Vermieters bei einer Miete über 1 Lakh ₹',
    },
    in_health: {
      title: 'Krankenversicherung',
      allowed:
        'Unbar gezahlte Prämien für dich, deinen Ehepartner und deine Kinder\nVorsorgeuntersuchungen bis 5.000 ₹\nArztkosten von Personen ab 60 ohne Versicherung',
      not_allowed: 'Vom Arbeitgeber bezahlter Versicherungsschutz\nSchwiegereltern und Geschwister',
    },
    in_health_parents: {
      title: 'Krankenversicherung für Eltern',
      allowed:
        'Unbar gezahlte Prämien für deine Eltern\nArztkosten eines Elternteils ab 60 ohne Versicherung',
      not_allowed: 'Schwiegereltern',
    },
    in_home_loan: {
      title: 'Zinsen für Wohnungsdarlehen',
      allowed: 'Zinsen für dein selbst bewohntes Eigenheim ab Fertigstellung',
      not_allowed:
        'Tilgung des Darlehens, die als Sparleistung zählt (80C)\nÜber 30.000 ₹ für Reparaturen oder bei Fertigstellung mehr als fünf Jahre nach Kreditaufnahme',
    },
    in_municipal_tax: {
      title: 'Gemeindesteuer',
      allowed: 'Im Jahr gezahlte Grundsteuer für den vermieteten Wohnraum',
      not_allowed:
        'Beiträge zur Eigentümergemeinschaft und Reparaturen, die mit den dreißig Prozent abgegolten sind',
    },
    in_let_interest: {
      title: 'Kreditzinsen für Mietobjekte',
      allowed: 'Darlehenszinsen für den vermieteten Wohnraum',
      not_allowed: 'Tilgung des Darlehens',
    },
    in_nps: {
      title: 'Zusätzliche NPS-Beiträge',
      allowed: 'Deine eigenen NPS-Einzahlungen zusätzlich zu 80C',
      not_allowed: 'Bereits unter 80C erfasste Rupien\nArbeitgeberanteil',
    },
    in_nps_employer: {
      title: 'NPS-Beiträge des Arbeitgebers',
      allowed: 'Einzahlungen deines Arbeitgebers in dein NPS in beiden Steuersystemen',
      not_allowed: 'Deine eigenen Einzahlungen',
    },
    in_education_loan: {
      title: 'Zinsen für Bildungskredite',
      allowed:
        'Zinsen für einen Bankkredit zur Ausbildung nach der 12. Klasse\nFür höchstens acht Jahre',
      not_allowed: 'Tilgung des Darlehens\nDarlehen von Angehörigen',
    },
    in_deposit_interest: {
      title: 'Guthabenzinsen',
      allowed:
        'Sparzinsen, die bereits in deinen sonstigen Einkünften enthalten sind\nAb 60 alle Guthabenzinsen',
      not_allowed: 'Festgeld vor dem 60. Geburtstag\nAnleihen',
    },
    in_illness: {
      title: 'Schwere Krankheit',
      allowed:
        'Krebs, Nierenversagen und andere gelistete Krankheiten mit fachärztlicher Verordnung\nBei dir oder einer unterhaltsberechtigten Person einschließlich eines Elternteils',
      not_allowed: 'Gewöhnliche Erkrankungen\nLeistungen der Versicherung',
    },
    in_donations: {
      title: 'Spenden',
      allowed: 'Per Banküberweisung an anerkannte Wohltätigkeitsorganisationen, mit Form 114',
      not_allowed: 'Barspenden über 2.000 ₹\nSach- und Lebensmittelspenden',
    },
    in_donations_full: {
      title: 'Spenden an nationale Fonds',
      allowed: 'PM CARES sowie Hilfsfonds des Premierministers und der Chief Ministers',
      not_allowed: 'Barspenden über 2.000 ₹',
    },
    in_professional_tax: {
      title: 'Berufssteuer',
      allowed: 'Vom Gehalt abgezogene Steuer des Bundesstaats',
      not_allowed: 'Einkommensteuer und EPF',
    },
    in_child_allowance: {
      title: 'Kinderzulagen',
      allowed:
        'Arbeitgeberzulagen für zwei Kinder, monatlich je bis zu 3.000 ₹ für die Schule und 9.000 ₹ fürs Wohnheim',
      not_allowed: 'Schulgeld ohne Zulage',
    },
    cn_basic: {
      title: 'Grundfreibetrag',
      allowed: 'Für alle, jeweils für das ganze Jahr',
    },
    cn_children: {
      title: 'Kinder',
      allowed: 'Monatlich für jedes Kind von der Geburt bis zum Ende der Vollzeitausbildung',
    },
    cn_elders: {
      title: 'Eltern ab 60',
      allowed: 'Ein Betrag für beide Eltern, aufgeteilt unter den Geschwistern',
    },
    cn_rent: {
      title: 'Miete',
      allowed: 'Pauschale je nach Stadt, unabhängig von der Miethöhe',
    },
    cn_loan: {
      title: 'Darlehen fürs erste Eigenheim',
      allowed: 'Monatliche Pauschale unabhängig von der Zinshöhe',
    },
    cn_study: {
      title: 'Weiterbildung',
      allowed: 'Studium in China, monatsweise\nZertifikat auf der offiziellen Liste, einmalig',
    },
    cn_bonus: {
      title: 'Jahresendbonus',
      allowed:
        'Einmal jährlich gezahlter Bonus (全年一次性奖金), bei günstigerem Ergebnis getrennt besteuert',
      not_allowed: 'Monats- und Quartalsboni, die zum Gehalt zählen',
    },
    cn_contributions: {
      title: 'Sozialversicherung & Wohnungsfonds',
      allowed:
        'Dein Anteil an Renten-, Kranken- und Arbeitslosenversicherung sowie Wohnungsfonds\nDie Sätze unterscheiden sich je nach Stadt. Nimm den Betrag aus deiner Gehaltsabrechnung',
      not_allowed: 'Arbeitgeberanteil',
    },
    cn_pension: {
      title: 'Private Altersvorsorge',
      allowed: 'Diesjährige Einzahlungen auf dein 个人养老金-Konto',
      not_allowed: 'Andere Altersvorsorgeprodukte',
    },
    cn_illness: {
      title: 'Schwere Krankheit',
      allowed:
        'Selbst bezahlte Kosten aus dem Leistungskatalog der gesetzlichen Versicherung\nFür dich, deinen Ehepartner oder Kinder unter 18, jeweils einzeln',
      not_allowed: 'Leistungen außerhalb des Katalogs\nRechnungen deiner Eltern',
    },
    cn_health_insurance: {
      title: 'Steuerbegünstigter Krankenschutz',
      allowed: 'Versicherung mit Steuerkennnummer (税优识别码)',
      not_allowed: 'Alle anderen Krankenversicherungen',
    },
    cn_annuity: {
      title: 'Betriebliche Altersvorsorge',
      allowed:
        'Dein Anteil an einer betrieblichen oder berufsständischen Rente für Gehalt bis zum Dreifachen des städtischen Durchschnittslohns',
      not_allowed: 'Arbeitgeberanteil',
    },
    cn_donations: {
      title: 'Spenden',
      allowed: 'Über eine anerkannte Wohltätigkeitsorganisation oder staatliche Stelle mit Beleg',
      not_allowed: 'Direktspenden an Einzelpersonen',
    },
    nz_earner: {
      title: 'Independent Earner Tax Credit',
      allowed: 'Mittleres Einkommen ohne Familiengutschriften oder Sozialleistungen',
    },
    nz_donations: {
      title: 'Spenden',
      allowed:
        'Schulen, Kindergärten, Kirchen und anerkannte Wohltätigkeitsorganisationen, jeweils mindestens 5 $\nAuszahlung auch ohne Steuerschuld',
      not_allowed: 'Schul- und Kursgebühren, Lose und Sachspenden\nSpenden per Gehaltsabzug',
    },
    nz_family_boost: {
      title: 'FamilyBoost',
      allowed:
        'Vierteljährlich geltend gemachte Gebühren einer zugelassenen Einrichtung für frühkindliche Bildung',
      not_allowed: 'Durch die Childcare Subsidy gedeckte Gebühren\nSpenden an die Einrichtung',
    },
    nz_income_protection: {
      title: 'Einkommensschutz',
      allowed: 'Versicherung mit steuerpflichtiger Auszahlung',
      not_allowed: 'Lebensversicherung',
    },
    nz_tax_agent: {
      title: 'Steuerberatung',
      allowed:
        'Honorar für die Erstellung deiner Steuererklärung\nAn Inland Revenue gezahlte Zinsen',
      not_allowed: 'Strafen',
    },
    nz_investment_costs: {
      title: 'Kosten für Kapitalanlagen',
      allowed: 'Zinsen für einen Kredit zum Aktienkauf\nProvisionen auf Zinsen oder Dividenden',
      not_allowed: 'Bankgebühren und Zinsen für Wohnungsdarlehen',
    },
    nz_imputation: {
      title: 'Imputation Credits',
      allowed:
        'Gutschriften auf neuseeländische Dividenden, auch bei deinen sonstigen Einkünften erfasst\nKeine Auszahlung: Was übrig bleibt, geht ins nächste Jahr über',
      not_allowed: 'Ausländische Dividenden',
    },
    jp_disaster: {
      title: 'Aufräumen nach einer Katastrophe',
      allowed:
        'Schuttbeseitigung und Reparaturen innerhalb eines Jahres nach Sturm, Erdbeben oder Schneeschäden',
      not_allowed: 'Leistungen der Versicherung',
    },
    th_gpf: {
      title: 'Staatlicher Pensionsfonds (GPF)',
      allowed: 'Deine eigenen Beiträge als Beamter (กบข.)',
      not_allowed: 'Staatliche Beiträge',
    },
    th_spouse_life: {
      title: 'Lebensversicherung des Ehepartners',
      allowed:
        'Vertrag mit mindestens zehn Jahren Laufzeit für einen Ehepartner ohne Einkommen bei ganzjähriger Ehe',
      not_allowed: 'Ehepartner mit eigenem Verdienst, die den Abzug selbst geltend machen',
    },
    de_spouse_work: {
      title: 'Werbungskosten des Ehepartners',
      allowed:
        'Arbeitsweg, Homeoffice-Tage, Arbeitsmittel und Fortbildungen der anderen Person in deiner Steuererklärung',
      not_allowed: 'Deine eigenen Kosten, für die es eigene Zeilen gibt',
    },
    de_riester: {
      title: 'Riester-Vertrag',
      allowed:
        'Deine Eigenbeiträge ohne staatliche Zulagen\nEin Vertrag von vor 2027: Für neuere gelten andere Grenzen, die hier nicht berechnet werden',
      not_allowed: 'Nicht zertifizierter Vertrag\nBasisrente (Rürup)',
    },
    pl_internet_last: {
      title: 'Internet im zweiten Jahr',
      allowed:
        'Festnetz- oder mobiles Internet mit Rechnung, wenn du den Abzug erstmals für 2026 genutzt hast',
      not_allowed:
        'Erstmaliger Abzug, da die Erleichterung ausgelaufen ist\nRouter und Installation',
    },
    fr_spouse_costs: {
      title: 'Berufskosten des Ehepartners',
      allowed: 'Arbeitsweg nach amtlicher Tabelle\nAuswärtige Mahlzeiten, Berufskleidung und Kurse',
      not_allowed: 'Über 40 km je Strecke ohne Begründung\nErstattungen des Arbeitgebers',
    },
    mx_subsidy: {
      title: 'Beschäftigungszuschuss',
      allowed: 'Monate mit niedrigem Lohn, für die deine Abrechnung einen Zuschuss ausweist',
      not_allowed: 'Monate mit höherem Lohn',
    },
    mx_business_income: {
      title: 'Betriebliche Einnahmen',
      allowed: 'Honorare und Umsätze mit CFDI',
      not_allowed: 'Einkünfte unter RESICO, für die es eine eigene Erklärung gibt',
    },
    ph_donations_full: {
      title: 'Voll abziehbare Spenden',
      allowed:
        'Vorrangige Projekte der Regierung\nAnerkannte NGOs, deren Bescheinigung das bestätigt',
      not_allowed: 'Andere Spenden an anerkannte Wohltätigkeitsorganisationen',
    },
    es_disabled_family: {
      title: 'Behinderung in der Familie',
      allowed:
        'Jedes eigene Kind und jeder Elternteil mit Bescheinigung, solange du arbeitest oder Leistungen beziehst\nJe die Hälfte für Kinder, die beide Eltern geltend machen\nAuszahlung auch ohne Steuerschuld',
    },
    us_scholarship: {
      title: 'Spenden für Schulstipendien',
      allowed: 'Geldspenden an eine Stipendienorganisation auf der Liste deines Bundesstaats',
      not_allowed:
        'Spenden in einem nicht teilnehmenden Bundesstaat\nDerselbe Betrag, wenn du ihn schon als Spende geltend machst\nWas dir der Bundesstaat schon als Gutschrift zurückgibt',
    },
    id_borne: {
      title: 'Vom Staat übernommene Steuer',
      allowed:
        'Monatsgehalt bis 10 Mio. Rp in den begünstigten Branchen\nDein Arbeitgeber zahlt dir den Betrag zusätzlich zum Gehalt aus',
    },
    kr_insurance_disabled: {
      title: 'Versicherung bei Behinderung',
      allowed:
        'Versicherung ausschließlich für Menschen mit Behinderung, für dich oder eine unterhaltsberechtigte Person',
      not_allowed: 'Oben bereits erfasste Prämie',
    },
    kr_religious: {
      title: 'Religiöse Spenden',
      allowed: 'Kirchen, Tempel und andere religiöse Einrichtungen',
      not_allowed: 'Opfergaben ohne Beleg',
    },
    se_rental_income: {
      title: 'Mieteinnahmen',
      allowed:
        'Miete für dein eigenes Haus oder Ferienhaus. 40.000 kr und ein Fünftel der Miete bleiben steuerfrei',
      not_allowed: 'Genossenschaftswohnung, bei der statt des Fünftels die monatliche Gebühr zählt',
    },
    ie_widowed_parent: {
      title: 'Gutschrift für verwitwete Eltern',
      allowed: 'Elternteil mit Kind im Haushalt in den fünf Jahren nach dem Tod des Ehepartners',
    },
    it_pay_bonus: {
      title: 'Zuschläge bei niedrigem Gehalt',
      allowed:
        'Beschäftigte, die diese Zuschläge nicht mit ihrem Gehalt bekommen haben\nAuszahlung auch ohne Steuerschuld',
    },
    de_alimony: {
      title: 'Unterhalt an geschiedene Ehegatten',
      allowed:
        'Unterhaltsleistungen mit Zustimmung des Empfängers auf der Anlage U\nDie Basiskrankenversicherung des Empfängers kommt obendrauf, hier nicht eingerechnet',
      not_allowed: 'Kindesunterhalt',
    },
    it_alimony: {
      title: 'Unterhalt an frühere Ehepartner',
      allowed: 'Gerichtlich festgelegte regelmäßige Zahlungen',
      not_allowed: 'Kindesunterhalt\nEinmalige Abfindung',
    },
    it_disabled_care: {
      title: 'Pflege bei Behinderung',
      allowed:
        'Krankenpflege, Therapie, Betreuung, Hausärzte und Medikamente für dich oder nahe Angehörige',
      not_allowed: 'Fachärzte und Operationen, die als Krankheitskosten zählen',
    },
    it_music: {
      title: 'Musikunterricht für Kinder',
      allowed:
        'Konservatorien, Chöre, Musikkapellen und registrierte Musikschulen für Kinder von 5 bis 18',
      not_allowed: 'Privatunterricht\nEinkommen über 36.000 €',
    },
    it_agent: {
      title: 'Immobilienmakler',
      allowed: 'Maklergebühr beim Kauf deines Hauptwohnsitzes',
      not_allowed: 'Vermieteter Wohnraum oder Zweitwohnung',
    },
    it_funeral: {
      title: 'Bestattung',
      allowed: 'Bestattung einer beliebigen Person bis zum jeweiligen Höchstbetrag',
      not_allowed: 'Im Voraus gekaufte Grabstelle',
    },
    it_aids: {
      title: 'Hilfsmittel bei Behinderung',
      allowed: 'Rollstühle, Lifte sowie Telefone oder Computer, die als Hilfsmittel dienen',
      not_allowed: 'Auch als Renovierung geltend gemachte Bauarbeiten',
    },
    ca_caregiver: {
      title: 'Betrag für pflegende Angehörige',
      allowed:
        'Ein Kind mit Behinderung oder ein erwachsener Angehöriger, der auf dich angewiesen ist',
    },
    any_business_income: {
      title: 'Betriebliche Einnahmen',
      allowed:
        'Kundenzahlungen, Verkäufe und Provisionen\nAlle Einnahmen deines Unternehmens im Jahr',
      not_allowed: 'Dein Gehalt\nDarlehen und eigene Einlagen',
    },
    br_business_expense: {
      title: 'Betriebsausgaben',
      allowed: 'Miete, Strom, Telefon, Material und Personal für deine Arbeit',
      not_allowed:
        'Kraftstoff, Fahrten und Parken, außer du bist Handelsvertreter\nGeräte und Leasing\nPrivate Ausgaben',
    },
    fr_rental_expense: {
      title: 'Vermietungskosten',
      allowed:
        'Reparaturen, Verbesserungen einer Wohnung, Versicherungen, Grundsteuer und Maklergebühren\nKreditzinsen, soweit die Miete sie deckt',
      not_allowed:
        'Kreditzinsen über der Miete: Sie werden mit späteren Mieten verrechnet\nBau oder Erweiterung\nTilgung des Kredits',
    },
    br_rental_expense: {
      title: 'Vermietungskosten',
      allowed:
        'Grundsteuer (IPTU) und Hausgeld, die du gezahlt hast\nGebühren für Makler, Plattform und Mieteinzug',
      not_allowed:
        'Reparaturen, Versicherungen und wertsteigernde Maßnahmen\nZinsen und Tilgung des Darlehens',
    },
    tr_business_income: {
      title: 'Betriebliche Einnahmen',
      allowed:
        'Kundenzahlungen, Verkäufe und Provisionen\nAlle Einnahmen deines Unternehmens im Jahr',
      not_allowed:
        'Dein Gehalt\nGewinne nach der vereinfachten Methode (basit usul)\nEinnahmen aus Inhalten oder Apps über das Bankkonto, von dem 15 % einbehalten werden',
    },
    tr_rental_expense: {
      title: 'Vermietungskosten',
      allowed:
        'Reparaturen, Versicherungen, Grundsteuer und Maklergebühren\n5 % des Kaufpreises einer einzigen vermieteten Wohnung, fünf Jahre lang, und die Miete, die du selbst für deine Wohnung zahlst, höchstens bis zu deinen Mieteinnahmen',
      not_allowed: 'Darlehenszinsen\nWertsteigernde Maßnahmen',
    },
    any_business_expense: {
      title: 'Betriebsausgaben',
      allowed:
        'Ausschließlich betriebliche Kosten\nSoftware, Verbrauchsmaterial, Werbung, Kundenfahrten',
      not_allowed: 'Private Ausgaben\nGeldbußen',
    },
    no_rental_income: {
      title: 'Mieteinnahmen',
      allowed:
        'Miete für eine Immobilie, in der du nicht wohnst\nKurzzeitvermietung deiner eigenen Wohnung oder deines Ferienhauses, unter 30 Tagen: Gib 85 % des Teils über 15.000 kr an, ohne Kosten',
      not_allowed:
        'Länger vermieteter Teil der eigenen Wohnung, wenn du mindestens die Hälfte selbst nutzt: Das ist steuerfrei',
    },
    any_rental_income: {
      title: 'Mieteinnahmen',
      allowed: 'Im Jahr erhaltene Miete',
      not_allowed: 'Rückzahlbare Kautionen\nErlös aus dem Verkauf der Immobilie',
    },
    vn_rental_income: {
      title: 'Mieteinnahmen',
      allowed: 'Im Jahr erhaltene Miete',
      not_allowed: 'Kurzzeitvermietung: Sie zählt als Gewerbe\nRückzahlbare Kautionen',
    },
    cn_rental_income: {
      title: 'Mieteinnahmen',
      allowed: 'Im Jahr erhaltene Miete, abzüglich der darauf gezahlten Steuern',
      not_allowed: 'Rückzahlbare Kautionen\nErlös aus dem Verkauf der Immobilie',
    },
    cn_repairs: {
      title: 'Reparaturen am Mietobjekt',
      allowed: 'Reparaturen mit Rechnung, bis zu 800 ¥ im Monat',
      not_allowed: 'Wertsteigernde Maßnahmen und Möbel',
    },
    ie_rental_expense: {
      title: 'Vermietungskosten',
      allowed: 'Reparaturen, Versicherungen, Makler- und RTB-Gebühren und die Darlehenszinsen',
      not_allowed: 'Local Property Tax\nTilgung des Darlehens\nWertsteigernde Maßnahmen',
    },
    any_rental_expense: {
      title: 'Vermietungskosten',
      allowed: 'Reparaturen, Versicherungen, Grundsteuer und Maklergebühren',
      not_allowed: 'Kreditraten außer abzugsfähigen Zinsen\nWertsteigernde Maßnahmen',
    },
  },
};

export default de;
