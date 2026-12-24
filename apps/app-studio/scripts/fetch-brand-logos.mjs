// Fetch top bank / e-wallet / financial-service logos per country from Brandfetch.
// Normalizes every logo to a uniform 256x256 PNG and writes a manifest.
//
//   node scripts/fetch-brand-logos.mjs            # fetch all
//   node scripts/fetch-brand-logos.mjs malaysia   # fetch one country (by folder slug)
//   node scripts/fetch-brand-logos.mjs malaysia/maybank   # fetch one brand
//
// Uses Brandfetch's Search API, which needs no key.

import { readFileSync, mkdirSync, writeFileSync, existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = join(__dirname, "..");
const OUT = join(ROOT, "public", "logos");
const SIZE = 256;

// ---- country -> [displayName, domain] --------------------------------------
// folder slug : { name, locale, brands: [ [displayName, primaryDomain] ] }
const COUNTRIES = {
  // Borderless institutions — payment networks, global fintech, crypto exchanges,
  // and global brokerages. Listed here once; auto-skipped in country folders (see
  // GLOBAL_SLUGS) so they don't duplicate across markets.
  "global": { name: "Global", locale: "*", brands: [
    // payment networks & global fintech
    ["Visa", "visa.com"], ["Mastercard", "mastercard.com"], ["American Express", "americanexpress.com"],
    ["PayPal", "paypal.com"], ["Wise", "wise.com"], ["Revolut", "revolut.com"],
    ["N26", "n26.com"], ["Klarna", "klarna.com"], ["Payoneer", "payoneer.com"],
    ["Skrill", "skrill.com"], ["Neteller", "neteller.com"], ["Stripe", "stripe.com"],
    ["Western Union", "westernunion.com"], ["Apple Pay", "apple.com", "Apple"],
    ["Google Pay", "pay.google.com", "Google Pay"], ["Samsung Wallet", "samsung.com", "Samsung"],
    // crypto exchanges
    ["Binance", "binance.com"], ["Coinbase", "coinbase.com"], ["Kraken", "kraken.com"],
    ["OKX", "okx.com"], ["Bybit", "bybit.com"], ["Crypto.com", "crypto.com"],
    ["KuCoin", "kucoin.com"], ["Bitget", "bitget.com"], ["Gemini", "gemini.com"],
    ["Gate.io", "gate.io"], ["MEXC", "mexc.com"], ["Bitstamp", "bitstamp.net"],
    // global brokerages & investing
    ["Interactive Brokers", "interactivebrokers.com"], ["moomoo", "moomoo.com"],
    ["Webull", "webull.com"], ["eToro", "etoro.com"], ["Trading 212", "trading212.com"],
    ["XTB", "xtb.com"], ["Tiger Brokers", "tigerbrokers.com"], ["Plus500", "plus500.com"],
    ["IG", "ig.com"], ["Saxo", "home.saxo"], ["DEGIRO", "degiro.com"], ["Longbridge", "longbridge.com"],
    // crypto wallets & bullion
    ["Ledger", "ledger.com"], ["Trezor", "trezor.io"], ["MetaMask", "metamask.io"],
    ["Phantom", "phantom.app"], ["Trust Wallet", "trustwallet.com"], ["BullionVault", "bullionvault.com"],
    ["Luno", "luno.com"], ["Raisin", "raisin.com"], ["Lightyear", "lightyear.com"],
    ["Freedom24", "freedom24.com"], ["Swissquote", "swissquote.com"],
    ["Bitfinex", "bitfinex.com"], ["Nexo", "nexo.com"],
    ["Exodus", "exodus.com"],
  ]},
  "united-states": { name: "United States", locale: "en", brands: [
    ["Chase", "chase.com"], ["Bank of America", "bankofamerica.com"],
    ["Wells Fargo", "wellsfargo.com"], ["Citibank", "citi.com"],
    ["Capital One", "capitalone.com"], ["U.S. Bank", "usbank.com"],
    ["PNC Bank", "pncbank.com"], ["Truist", "truist.com"], ["TD Bank", "td.com"],
    ["American Express", "americanexpress.com"], ["Discover", "discover.com"],
    ["Goldman Sachs", "goldmansachs.com"], ["Ally Bank", "ally.com"],
    ["Charles Schwab", "schwab.com"], ["Fidelity", "fidelity.com"],
    ["Vanguard", "vanguard.com"], ["Robinhood", "robinhood.com"],
    ["Coinbase", "coinbase.com"], ["PayPal", "paypal.com"], ["Venmo", "venmo.com"],
    ["Cash App", "cash.app"], ["Zelle", "zellepay.com"], ["Visa", "visa.com"],
    ["Mastercard", "mastercard.com"], ["Chime", "chime.com"], ["SoFi", "sofi.com"],
    ["Navy Federal Credit Union", "navyfederal.org"], ["Citizens Bank", "citizensbank.com"],
    ["Fifth Third Bank", "53.com"], ["KeyBank", "key.com"], ["Regions Bank", "regions.com"],
    ["HSBC", "us.hsbc.com"], ["Apple Pay", "apple.com"], ["Google Pay", "pay.google.com"],
    ["Western Union", "westernunion.com"], ["Wise", "wise.com"], ["Varo Bank", "varomoney.com"],
    ["Current", "current.com"], ["Marcus by Goldman Sachs", "marcus.com"],
    ["E*TRADE", "etrade.com"], ["Synchrony", "synchrony.com"], ["Affirm", "affirm.com"],
    ["Morgan Stanley", "morganstanley.com"], ["USAA", "usaa.com"], ["Betterment", "betterment.com"],
    ["Wealthfront", "wealthfront.com"], ["Acorns", "acorns.com"], ["M1 Finance", "m1.com"],
    ["Public", "public.com"], ["Merrill", "ml.com"], ["TD Ameritrade", "tdameritrade.com"],
    ["Apple Savings", "apple.com", "Apple"], ["Barclays US", "barclays.com", "Barclays"],
    ["CIT Bank", "cit.com"], ["Bask Bank", "baskbank.com"],
    ["Bread Savings", "breadfinancial.com", "Bread Financial"],
    ["LendingClub", "lendingclub.com"], ["Axos Bank", "axosbank.com", "Axos Bank"],
    ["EverBank", "everbank.com"], ["UFB Direct", "ufbdirect.com"],
    ["TreasuryDirect", "treasurydirect.gov"], ["tastytrade", "tastytrade.com"],
    ["TradeStation", "tradestation.com"], ["Firstrade", "firstrade.com"],
    ["Empower", "empower.com"], ["TIAA", "tiaa.org"], ["Principal", "principal.com"],
    ["T. Rowe Price", "troweprice.com"], ["Stash", "stash.com"], ["Ellevest", "ellevest.com"],
    ["Fundrise", "fundrise.com"], ["Titan", "titan.com"],
    ["Alliant Credit Union", "alliantcreditunion.org"], ["PenFed", "penfed.org"],
    ["Lending Club", "lendingclub.com"], ["Edward Jones", "edwardjones.com"],
    ["Raymond James", "raymondjames.com"],
  ]},
  "china": { name: "China", locale: "zh", brands: [
    ["ICBC", "icbc.com.cn"], ["China Construction Bank", "ccb.com"],
    ["Agricultural Bank of China", "abchina.com"], ["Bank of China", "boc.cn"],
    ["Bank of Communications", "bankcomm.com"], ["China Merchants Bank", "cmbchina.com"],
    ["Postal Savings Bank of China", "psbc.com"], ["China CITIC Bank", "citicbank.com"],
    ["China Minsheng Bank", "cmbc.com.cn"], ["SPD Bank", "spdb.com.cn"],
    ["Industrial Bank", "cib.com.cn"], ["Ping An Bank", "bank.pingan.com", "Ping An"],
    ["China Everbright Bank", "cebbank.com"], ["Hua Xia Bank", "hxb.com.cn"],
    ["China Guangfa Bank", "gdb.com.cn"], ["China Zheshang Bank", "czbank.com"],
    ["Bank of Beijing", "bankofbeijing.com.cn"], ["Bank of Shanghai", "bosc.cn"],
    ["Bank of Ningbo", "nbcb.com.cn"], ["Bank of Nanjing", "njcb.com.cn"],
    ["China Bohai Bank", "cbhb.com.cn"], ["JD.com", "jd.com"],
    ["Alipay", "alipay.com"], ["WeChat Pay", "wechat.com", "WeChat"], ["UnionPay", "unionpayintl.com"],
    ["Meituan", "meituan.com"], ["Tencent", "tencent.com"], ["WeBank", "webank.com"],
    ["Du Xiaoman", "duxiaoman.com"], ["Lufax", "lufax.com"],
    ["East Money", "eastmoney.com"], ["Tiantian Fund", "1234567.com.cn"],
    ["Ant Fortune", "antfortune.com"], ["CITIC Securities", "citics.com"],
    ["Huatai Securities", "htsc.com.cn"], ["Guotai Junan", "gtja.com"],
    ["China Merchants Securities", "newone.com.cn"], ["GF Securities", "gf.com.cn"],
    ["Snowball", "xueqiu.com"], ["E Fund", "efunds.com.cn"],
    ["China Asset Management", "chinaamc.com"], ["Tianhong Asset Management", "thfund.com.cn"],
    ["Flush", "10jqka.com.cn"],
  ]},
  "malaysia": { name: "Malaysia", locale: "ms", brands: [
    ["Maybank", "maybank.com"], ["CIMB", "cimb.com"], ["Public Bank", "pbebank.com"],
    ["RHB Bank", "rhbgroup.com"], ["Hong Leong Bank", "hongleongbank.com.my"],
    ["AmBank", "ambankgroup.com"], ["Bank Islam", "bankislam.com"],
    ["Bank Rakyat", "bankrakyat.com.my"], ["OCBC Malaysia", "ocbc.com", "OCBC"],
    ["UOB Malaysia", "uobgroup.com", "UOB"], ["HSBC Malaysia", "hsbc.com", "HSBC"],
    ["Affin Bank", "affinbank.com.my"], ["Alliance Bank", "alliancebank.com.my"],
    ["Bank Simpanan Nasional", "bsn.com.my", "BSN"], ["Standard Chartered Malaysia", "sc.com", "Standard Chartered"],
    ["Bank Muamalat", "muamalat.com.my"], ["MBSB Bank", "mbsbbank.com"],
    ["Agrobank", "agrobank.com.my"], ["Al Rajhi Bank", "alrajhibank.com.my"],
    ["Kuwait Finance House", "kfh.com.my"], ["Ryt Bank", "rytbank.my", "rytbank"],
    ["AEON Bank", "aeonbank.com.my"], ["Boost Bank", "myboostbank.co"],
    ["GXBank", "gxbank.my"], ["Touch 'n Go eWallet", "touchngo.com.my", "Touch n Go"],
    ["GrabPay", "grab.com", "Grab"], ["Boost", "myboost.com.my"], ["ShopeePay", "shopee.com", "Shopee"],
    ["BigPay", "bigpayme.com"], ["MAE by Maybank", "maybank2u.com.my"],
    ["Atome", "atome.my"],
    ["EPF (KWSP)", "kwsp.gov.my", "KWSP"], ["PNB", "pnb.com.my"], ["Rakuten Trade", "rakutentrade.my"],
    ["StashAway", "stashaway.my"], ["Kenanga", "kenanga.com.my"], ["Versa", "versa.com.my"],
    ["Wahed", "wahedinvest.com", "Wahed Invest"], ["Public Gold", "publicgold.com.my"], ["Hata", "hata.io"],
    ["Luno", "luno.com"], ["MoneyLion", "moneylion.my"],
    ["Kenanga Digital Investing", "digitalinvesting.com.my", "KDI"],
    ["KAF Digital Bank", "kafdigitalbank.com"], ["Tabung Haji", "tabunghaji.gov.my"],
    ["ASNB", "asnb.com.my"], ["Principal Malaysia", "principal.com.my", "Principal"],
    ["Public Mutual", "publicmutual.com.my"], ["Mplus", "mplusonline.com"],
    ["FSMOne Malaysia", "fsmone.com.my", "FSMOne"],
    ["Phillip Capital Malaysia", "phillip.com.my", "Phillip Capital"],
    ["CGS International", "cgsi.com"], ["SSPN (PTPTN)", "ptptn.gov.my", "PTPTN"],
    ["Tokenize Xchange", "tokenize.exchange"], ["Funding Societies", "fundingsocieties.com"],
    ["MIDF", "midf.com.my"], ["Affin Hwang", "aham.com.my", "AHAM"],
    ["Eastspring", "eastspring.com.my", "Eastspring Investments"],
  ]},
  "singapore": { name: "Singapore", locale: "en", brands: [
    ["DBS Bank", "dbs.com.sg", "DBS"], ["POSB", "posb.com.sg"],
    ["OCBC", "ocbc.com"], ["UOB", "uobgroup.com"],
    ["Standard Chartered Singapore", "sc.com", "Standard Chartered"],
    ["HSBC Singapore", "hsbc.com.sg", "HSBC"], ["Citibank Singapore", "citibank.com.sg", "Citibank"],
    ["Maybank Singapore", "maybank.com.sg", "Maybank"], ["CIMB Singapore", "cimb.com.sg", "CIMB"],
    ["Bank of China Singapore", "bankofchina.com", "Bank of China"],
    ["Trust Bank", "trustbank.sg"], ["GXS Bank", "gxs.com.sg"],
    ["MariBank", "maribank.sg"], ["ANEXT Bank", "anext.com.sg"],
    ["YouTrip", "you.co"], ["Instarem", "instarem.com"], ["Aspire", "aspireapp.com"],
    ["Singlife", "singlife.com"], ["Endowus", "endowus.com"], ["StashAway", "stashaway.com"],
    ["Syfe", "syfe.com"], ["CPF Board", "cpf.gov.sg"], ["Tiger Brokers", "tigerbrokers.com.sg", "Tiger Brokers"],
    ["Coinhako", "coinhako.com"], ["Independent Reserve", "independentreserve.com"],
    ["GrabPay", "grab.com", "Grab"], ["ShopeePay", "shopee.sg", "Shopee"],
    ["Apple Pay", "apple.com"], ["Google Pay", "pay.google.com"],
    ["FSMOne", "fsmone.com"], ["POEMS", "poems.com.sg", "Phillip Securities"],
    ["CGS International Singapore", "cgsi.com", "CGS International"],
    ["UOB Kay Hian", "uobkayhian.com"], ["Chocolate Finance", "chocolatefinance.com"],
    ["AutoWealth", "autowealth.sg"], ["Fullerton Fund Management", "fullertonfund.com"],
    ["Income Insurance", "income.com.sg"], ["Great Eastern", "greateasternlife.com"],
    ["Prudential Singapore", "prudential.com.sg", "Prudential"],
  ]},
  "mexico": { name: "Mexico", locale: "es", brands: [
    ["BBVA México", "bbva.mx"], ["Banorte", "banorte.com"], ["Citibanamex", "banamex.com"],
    ["Santander México", "santander.com", "Santander"], ["HSBC México", "hsbc.com.mx"],
    ["Scotiabank México", "scotiabank.com", "Scotiabank"], ["Banco Azteca", "bancoazteca.com.mx"],
    ["Inbursa", "inbursa.com"], ["BanBajío", "banbajio.com"], ["Banregio", "banregio.com"],
    ["Mercado Pago", "mercadopago.com.mx"], ["Nu México", "nubank.com.mx"], ["Clip", "clip.mx"],
    ["Hey Banco", "heybanco.com"], ["Klar", "klar.mx"], ["BanCoppel", "bancoppel.com"],
    ["Afirme", "afirme.com"], ["Mifel", "mifel.com.mx"], ["Compartamos Banco", "compartamos.com.mx"],
    ["Stori", "storicard.com"], ["Ualá", "uala.mx"], ["Albo", "albo.mx"],
    ["Spin by OXXO", "spinbyoxxo.com.mx"], ["RappiCard", "rappicard.mx"],
    ["American Express", "americanexpress.com"],
    ["Banamex", "banamex.com"], ["cetesdirecto", "cetesdirecto.com"], ["GBM", "gbm.com"],
    ["Kuspit", "kuspit.com"], ["Bitso", "bitso.com"], ["Finsus", "finsus.mx"],
    ["Kubo Financiero", "kubofinanciero.com"], ["SuperTasas", "supertasas.com"],
    ["Fintual", "fintual.mx", "Fintual"], ["Actinver", "actinver.com"], ["CashI", "cashi.com.mx"],
    ["DiDi Finanzas", "didiglobal.com", "DiDi"], ["Flink", "miflink.com"],
    ["Skandia México", "skandia.com.mx"], ["Profuturo", "profuturo.mx"],
    ["Afore XXI Banorte", "xxi-banorte.com"], ["Cuenca", "cuenca.com"],
    ["Vector Casa de Bolsa", "vector.com.mx"], ["Plata", "platacard.mx"],
  ]},
  "spain": { name: "Spain", locale: "es", brands: [
    ["Santander", "santander.com"], ["BBVA", "bbva.es"], ["CaixaBank", "caixabank.es"],
    ["Banco Sabadell", "bancsabadell.com"], ["Bankinter", "bankinter.com"],
    ["Unicaja Banco", "unicajabanco.es"], ["Kutxabank", "kutxabank.es"],
    ["ING España", "ing.com", "ING"], ["Abanca", "abanca.com"], ["Ibercaja", "ibercaja.es"],
    ["Cajamar", "cajamar.es"], ["Bizum", "bizum.es"], ["Openbank", "openbank.es"],
    ["Revolut", "revolut.com"], ["Banco Pichincha España", "bancopichincha.es"],
    ["EVO Banco", "evobanco.com"], ["Imagin", "imagin.com"], ["N26", "n26.com"],
    ["MyInvestor", "myinvestor.es"], ["Wizink", "wizink.es"], ["PayPal", "paypal.com"],
    ["Caja Rural", "cajarural.com"],
    ["Indexa Capital", "indexacapital.com"], ["Finizens", "finizens.com"],
    ["inbestMe", "inbestme.com"], ["Renta 4", "r4.com"], ["Bit2Me", "bit2me.com"],
    ["Selfbank", "selfbank.es"], ["Singular Bank", "singularbank.es"], ["Andbank", "andbank.es"],
    ["Pibank", "pibank.es"], ["Banca March", "bancamarch.es"], ["Bitvavo Spain", "bitvavo.com"],
    ["Finect", "finect.com"], ["Tesoro Público", "tesoro.es"], ["Facto", "cuentafacto.es"],
  ]},
  "brazil": { name: "Brazil", locale: "pt", brands: [
    ["Itaú Unibanco", "itau.com.br"], ["Bradesco", "bradesco.com.br"],
    ["Banco do Brasil", "bb.com.br"], ["Caixa Econômica Federal", "caixa.gov.br"],
    ["Santander Brasil", "santander.com.br"], ["Nubank", "nubank.com.br"],
    ["Banco Inter", "bancointer.com.br"], ["BTG Pactual", "btgpactual.com"],
    ["Banco Safra", "safra.com.br"], ["Banrisul", "banrisul.com.br"],
    ["Sicoob", "sicoob.com.br"], ["Mercado Pago", "mercadopago.com.br"],
    ["PicPay", "picpay.com"], ["PagBank", "pagbank.com.br"],
    ["Neon", "neon.com.br"], ["C6 Bank", "c6bank.com.br"], ["Banco BMG", "bancobmg.com.br"],
    ["Banco Pan", "bancopan.com.br"], ["Banco Original", "original.com.br"],
    ["Will Bank", "willbank.com.br"], ["Sicredi", "sicredi.com.br"],
    ["Banco Votorantim (BV)", "bv.com.br"], ["Ame Digital", "amedigital.com"],
    ["Banco BS2", "bs2.com"], ["Banco Daycoval", "bancodaycoval.com.br"],
    ["XP Investimentos", "xpi.com.br"], ["Rico", "rico.com.vc"],
    ["Mercado Bitcoin", "mercadobitcoin.com.br"], ["Foxbit", "foxbit.com.br"],
    ["BTG Pactual digital", "btgpactualdigital.com"],
    ["Itaú", "itau.com.br"], ["Clear", "clear.com.br"],
    ["Toro Investimentos", "toroinvestimentos.com.br"],
    ["Genial Investimentos", "genialinvestimentos.com.br"], ["Ágora", "agorainvest.com.br"],
    ["Avenue", "avenue.us"], ["Nomad", "nomadglobal.com"], ["Warren", "warren.com.br"],
    ["Órama", "orama.com.br"], ["NuInvest", "nuinvest.com.br"],
    ["Tesouro Direto", "tesourodireto.com.br"], ["Sofisa Direto", "sofisadireto.com.br"],
    ["Magalu Pay", "magazineluiza.com.br"], ["Easynvest", "easynvest.com.br"],
    ["Guide Investimentos", "guide.com.br"], ["99Pay", "99app.com"], ["Kinvo", "kinvo.com.br"],
    ["Novadax", "novadax.com.br"], ["Agibank", "agibank.com.br"],
  ]},
  "portugal": { name: "Portugal", locale: "pt", brands: [
    ["Caixa Geral de Depósitos", "cgd.pt"], ["Millennium BCP", "millenniumbcp.pt"],
    ["Novobanco", "novobanco.pt"], ["Santander Portugal", "santander.pt"],
    ["BPI", "bancobpi.pt"], ["Banco Montepio", "bancomontepio.pt"],
    ["Crédito Agrícola", "creditoagricola.pt"], ["ActivoBank", "activobank.pt"],
    ["Banco CTT", "bancoctt.pt"], ["EuroBic", "eurobic.pt"],
    ["Bankinter Portugal", "bankinter.pt"], ["Banco Best", "bancobest.pt"],
    ["BiG", "big.pt"], ["Moey!", "moey.pt"], ["Cofidis", "cofidis.pt"],
    ["MB WAY", "mbway.pt"], ["Revolut", "revolut.com"], ["N26", "n26.com"],
    ["Wise", "wise.com"], ["PayPal", "paypal.com"],
    ["Banco BPI", "bancobpi.pt"], ["Casa de Investimentos", "casadeinvestimentos.pt"],
    ["Banco Invest", "bancoinvest.pt"], ["Golden SGF", "goldensgf.pt"],
    ["Certificados de Aforro", "igcp.pt", "IGCP"], ["Banco Finantia", "finantia.com"],
  ]},
  "germany": { name: "Germany", locale: "de", brands: [
    ["Deutsche Bank", "db.com"], ["Commerzbank", "commerzbank.de"],
    ["DZ Bank", "dzbank.com"], ["Sparkasse", "sparkasse.de"],
    ["Volksbank Raiffeisenbank", "volksbank.de"], ["ING Deutschland", "ing.com", "ING"],
    ["DKB", "dkb.de"], ["Postbank", "postbank.de"],
    ["HypoVereinsbank", "hypovereinsbank.de"], ["comdirect", "comdirect.de"],
    ["Targobank", "targobank.de"], ["Santander Deutschland", "santander.de"],
    ["N26", "n26.com"], ["Trade Republic", "traderepublic.com"],
    ["Revolut", "revolut.com"], ["PayPal", "paypal.com"], ["C24 Bank", "c24.de"],
    ["Norisbank", "norisbank.de"], ["1822direkt", "1822direkt.de"],
    ["Consorsbank", "consorsbank.de"], ["Tomorrow", "tomorrow.one"],
    ["Sparda-Bank", "sparda.de"], ["Scalable Capital", "scalable.capital"],
    ["Bitpanda", "bitpanda.com"], ["Vivid", "vivid.money"],
    ["flatex", "flatex.de"], ["Smartbroker", "smartbrokerplus.de"],
    ["finanzen.net zero", "finanzen.net"], ["justTRADE", "justtrade.com"],
    ["Union Investment", "union-investment.de"], ["DWS", "dws.com"], ["Deka", "deka.de"],
    ["quirion", "quirion.de"], ["Whitebox", "whitebox.eu"], ["Ginmon", "ginmon.de"],
    ["Growney", "growney.de"], ["Oskar", "oskar.de"],
    ["Santander Germany", "santander.de", "Santander"], ["Volkswagen Bank", "volkswagenbank.de"],
    ["Renault Bank direkt", "renault-bank-direkt.de"], ["Advanzia Bank", "advanzia.com"],
    ["Openbank Germany", "openbank.de", "Openbank"], ["WeltSparen", "weltsparen.de"],
    ["Bitcoin.de", "bitcoin.de"], ["Allianz", "allianz.de", "Allianz"],
  ]},
  "france": { name: "France", locale: "fr", brands: [
    ["BNP Paribas", "bnpparibas"], ["Crédit Agricole", "credit-agricole.com"],
    ["Société Générale", "societegenerale.com"], ["Banque Populaire", "banquepopulaire.fr"],
    ["Caisse d'Épargne", "caisse-epargne.fr"], ["Crédit Mutuel", "creditmutuel.fr"],
    ["La Banque Postale", "labanquepostale.fr"], ["LCL", "lcl.fr"],
    ["Boursorama", "boursorama.com"], ["Hello bank!", "hellobank.fr"],
    ["Fortuneo", "fortuneo.fr"], ["Nickel", "nickel.eu"], ["Qonto", "qonto.com"],
    ["Revolut", "revolut.com"], ["Lydia", "lydia-app.com"], ["N26", "n26.com"],
    ["PayPal", "paypal.com"], ["BforBank", "bforbank.com"], ["Monabanq", "monabanq.com"],
    ["Sumeria", "sumeria.fr"],
    ["Crédit du Nord", "creditdunord.fr"], ["AXA Banque", "axa-banque.fr"],
    ["Paylib", "paylib.fr"], ["Apple Pay", "apple.com"],
    ["Bourse Direct", "boursedirect.fr"], ["Saxo Banque France", "home.saxo"],
    ["Yomoni", "yomoni.fr"], ["Nalo", "nalo.fr"], ["Goodvest", "goodvest.fr"],
    ["Ramify", "ramify.fr"], ["Linxea", "linxea.com"],
    ["CIC", "cic.fr"], ["Amundi", "amundi.com"], ["Swile", "swile.co"],
    ["Coinhouse", "coinhouse.com"], ["Paymium", "paymium.com"],
    ["Distingo Bank", "distingobank.com"], ["Orange Bank", "orangebank.fr"],
    ["Mon Petit Placement", "monpetitplacement.fr"], ["Cashbee", "cashbee.fr"],
    ["Placement-direct", "placement-direct.fr"],
  ]},
  "italy": { name: "Italy", locale: "it", brands: [
    ["Intesa Sanpaolo", "intesasanpaolo.com"], ["UniCredit", "unicredit.it"],
    ["Banco BPM", "bancobpm.it"], ["BPER Banca", "bper.it"],
    ["Monte dei Paschi di Siena", "mps.it"], ["Mediobanca", "mediobanca.com"],
    ["Poste Italiane", "posteitaliane.it"], ["BNL", "bnl.it"],
    ["Banca Mediolanum", "bancamediolanum.it"], ["FinecoBank", "finecobank.com"],
    ["Crédit Agricole Italia", "credit-agricole.it"], ["Hype", "hype.it"],
    ["Satispay", "satispay.com"], ["Nexi", "nexi.it"], ["Banca Sella", "bancasella.com"],
    ["Credem", "credem.it"], ["Banca Popolare di Sondrio", "popso.it"],
    ["Widiba", "widiba.it"], ["Illimity", "illimity.com"], ["Buddybank", "buddybank.com"],
    ["Revolut", "revolut.com"], ["PostePay", "postepay.it"], ["PayPal", "paypal.com"],
    ["Directa", "directa.it"], ["Moneyfarm", "moneyfarm.com"], ["Euclidea", "euclidea.com"],
    ["Banca Progetto", "bancaprogetto.it"], ["IBL Banca", "iblbanca.it"],
    ["Banca Ifis", "bancaifis.it"], ["CheBanca!", "chebanca.it"], ["ING Italy", "ing.it", "ING"],
    ["Gimme5", "gimme5.it"], ["Young Platform", "youngplatform.com"], ["Conio", "conio.com"], ["Banca Generali", "bancagenerali.com"],
    ["Azimut", "azimut.it"], ["illimity Bank", "illimitybank.com"], ["Banca Aidexa", "aidexa.it"],
  ]},
  "india": { name: "India", locale: "hi", brands: [
    ["State Bank of India", "sbi.co.in"], ["HDFC Bank", "hdfcbank.com"],
    ["ICICI Bank", "icicibank.com"], ["Axis Bank", "axisbank.com"],
    ["Kotak Mahindra Bank", "kotak.com"], ["Punjab National Bank", "pnbindia.in"],
    ["Bank of Baroda", "bankofbaroda.in"], ["Canara Bank", "canarabank.com"],
    ["IndusInd Bank", "indusind.com"], ["Yes Bank", "yesbank.in"],
    ["IDFC First Bank", "idfcfirstbank.com"], ["Bank of India", "bankofindia.co.in"],
    ["Paytm", "paytm.com"], ["PhonePe", "phonepe.com"], ["Google Pay", "pay.google.com"],
    ["Amazon Pay", "amazon.in"], ["Union Bank of India", "unionbankofindia.co.in"],
    ["IDBI Bank", "idbibank.in"], ["Federal Bank", "federalbank.co.in"],
    ["RBL Bank", "rblbank.com"], ["Bandhan Bank", "bandhanbank.com"],
    ["AU Small Finance Bank", "aubank.in"], ["Cred", "cred.club"],
    ["BHIM", "bhimupi.org.in"], ["Mobikwik", "mobikwik.com"],
    ["Zerodha", "zerodha.com"], ["Groww", "groww.in"], ["Upstox", "upstox.com"],
    ["Angel One", "angelone.in"], ["Bajaj Finserv", "bajajfinserv.in"],
    ["WazirX", "wazirx.com"], ["CoinDCX", "coindcx.com"],
    ["Dhan", "dhan.co"], ["5paisa", "5paisa.com"], ["INDmoney", "indmoney.com"],
    ["ICICI Direct", "icicidirect.com"], ["HDFC Securities", "hdfcsec.com"],
    ["Kotak Securities", "kotaksecurities.com"], ["Motilal Oswal", "motilaloswal.com"],
    ["Kuvera", "kuvera.in"], ["ET Money", "etmoney.com"], ["Paytm Money", "paytmmoney.com"],
    ["Coin by Zerodha", "zerodha.com"], ["Smallcase", "smallcase.com"],
    ["SBI Mutual Fund", "sbimf.com"], ["HDFC Mutual Fund", "hdfcfund.com"],
    ["ICICI Prudential AMC", "icicipruamc.com"],
    ["Nippon India Mutual Fund", "nipponindiaim.com"], ["India Post", "indiapost.gov.in"],
    ["EPFO", "epfindia.gov.in"], ["Fi Money", "fi.money"], ["Jupiter", "jupiter.money"],
    ["Shriram Finance", "shriramfinance.in"], ["Mahindra Finance", "mahindrafinance.com"],
    ["Stable Money", "stablemoney.in"], ["Ujjivan Small Finance Bank", "ujjivansfb.in"],
    ["Equitas Small Finance Bank", "equitasbank.com"], ["ZebPay", "zebpay.com"],
    ["CoinSwitch", "coinswitch.co"], ["LIC", "licindia.in"],
  ]},
  "indonesia": { name: "Indonesia", locale: "id", brands: [
    ["Bank Central Asia", "bca.co.id"], ["Bank Mandiri", "bankmandiri.co.id"],
    ["Bank Rakyat Indonesia", "bri.co.id"], ["Bank Negara Indonesia", "bni.co.id"],
    ["CIMB Niaga", "cimbniaga.co.id"], ["Bank Danamon", "danamon.co.id"],
    ["Bank Syariah Indonesia", "bankbsi.co.id"], ["Permata Bank", "permatabank.com"],
    ["Bank Jago", "jago.com"], ["SeaBank", "seabank.co.id"],
    ["GoPay", "gopay.co.id"], ["OVO", "ovo.id"], ["DANA", "dana.id"],
    ["LinkAja", "linkaja.id"], ["ShopeePay", "shopee.co.id"],
    ["Bank BTN", "btn.co.id"], ["OCBC Indonesia", "ocbc.id"],
    ["Maybank Indonesia", "maybank.co.id"], ["Bank Mega", "bankmega.com"],
    ["Allo Bank", "allobank.com"], ["Bank Neo Commerce", "bankneocommerce.co.id"],
    ["Krom Bank", "krombank.com"], ["Blu by BCA Digital", "blubca.co.id"],
    ["Bibit", "bibit.id"], ["Ajaib", "ajaib.co.id"], ["Pluang", "pluang.com"],
    ["Indodax", "indodax.com"], ["Stockbit", "stockbit.com"], ["Jenius", "jenius.com"],
    ["SeaBank Indonesia", "seabank.co.id", "SeaBank"], ["Superbank", "superbank.id"],
    ["LINE Bank Indonesia", "linebank.co.id", "LINE Bank"], ["Bareksa", "bareksa.com"],
    ["Makmur", "makmur.id"], ["Tokocrypto", "tokocrypto.com"],
    ["Mirae Asset Sekuritas", "miraeasset.co.id", "Mirae Asset"], ["BIONS", "bions.id"],
    ["IPOT", "indopremier.com"], ["Nanovest", "nanovest.io"], ["Reku", "reku.id"],
  ]},
  "japan": { name: "Japan", locale: "ja", brands: [
    ["MUFG Bank", "mufg.jp"], ["SMBC", "smbc.co.jp"], ["Mizuho Bank", "mizuhobank.co.jp"],
    ["Japan Post Bank", "jp-bank.japanpost.jp"], ["Resona Bank", "resonabank.co.jp"],
    ["Rakuten Bank", "rakuten-bank.co.jp"], ["Seven Bank", "sevenbank.co.jp"],
    ["Aeon Bank", "aeonbank.co.jp"], ["SBI Sumishin Net Bank", "netbk.co.jp"],
    ["PayPay", "paypay.ne.jp"], ["Rakuten Pay", "pay.rakuten.co.jp"],
    ["d Pay", "docomo.ne.jp"], ["Merpay", "merpay.com"],
    ["LINE Pay", "line.me"], ["au PAY", "aupay.auone.jp"], ["SBI Securities", "sbisec.co.jp"],
    ["Sony Bank", "sonybank.net"], ["au Jibun Bank", "jibunbank.co.jp"],
    ["GMO Aozora Net Bank", "gmo-aozora.com"], ["PayPay Bank", "paypay-bank.co.jp"],
    ["JCB", "jcb.com"], ["WAON", "waon.net"], ["nanaco", "nanaco-net.jp"],
    ["Suica", "jreast.co.jp"], ["Nomura", "nomura.com"], ["Daiwa Securities", "daiwa.jp"],
    ["Monex", "monex.co.jp"], ["Rakuten Securities", "rakuten-sec.co.jp"],
    ["bitFlyer", "bitflyer.com"], ["Coincheck", "coincheck.com"],
    ["Matsui Securities", "matsui.co.jp"], ["au Kabucom", "kabu.com"],
    ["SMBC Nikko Securities", "smbcnikko.co.jp"], ["WealthNavi", "wealthnavi.com"],
    ["THEO", "theo.blue"], ["folio", "folio-sec.com"],
    ["SBI Shinsei Bank", "sbishinseibank.co.jp"], ["GMO Coin", "coin.z.com"],
    ["Mizuho Securities", "mizuho-sc.com"], ["minna no ginko", "minna-no-ginko.com"],
    ["Tsumiki Securities", "tsumiki-sec.com"], ["Daiwa Next Bank", "bank-daiwa.co.jp"],
  ]},
  // 3rd element = search query. Most Taiwanese institutions are indexed only by
  // their domain (an English name query returns nothing, or an unrelated
  // same-name Western entity — e.g. "First Bank" resolves to the US firstbank.com),
  // so search by domain wherever the plain name misses.
  "taiwan": { name: "Taiwan", locale: "zh", brands: [
    // retail & commercial banks
    ["CTBC Bank", "ctbcbank.com"], ["Cathay United Bank", "cathaybk.com.tw"],
    ["E.SUN Bank", "esunbank.com.tw"],
    ["Taishin Bank", "taishinbank.com.tw", "taishinbank.com.tw"],
    // taipeifubon.com.tw is indexed but only as a "T" lettermark; fubon.com carries
    // the real Fubon mark.
    ["Fubon Bank", "fubon.com", "fubon.com"],
    ["Mega Bank", "megabank.com.tw", "megabank.com.tw"],
    ["First Bank", "firstbank.com.tw", "firstbank.com.tw"],
    ["Hua Nan Bank", "hncb.com.tw", "hncb.com.tw"],
    ["Chang Hwa Bank", "bankchb.com", "bankchb.com"],
    ["Bank of Taiwan", "bot.com.tw", "bot.com.tw"],
    ["Taiwan Cooperative Bank", "tcb-bank.com.tw"],
    ["Land Bank of Taiwan", "landbank.com.tw", "landbank.com.tw"],
    ["Shanghai Commercial & Savings Bank", "scsb.com.tw", "Shanghai Commercial Savings Bank"],
    ["Bank SinoPac", "sinopac.com", "sinopac.com"],
    ["Union Bank of Taiwan", "ubot.com.tw", "ubot.com.tw"],
    ["Yuanta Bank", "yuantabank.com.tw", "yuantabank.com.tw"],
    ["Taiwan Business Bank", "tbb.com.tw"],
    ["DBS Taiwan", "dbs.com.tw", "DBS"], ["HSBC Taiwan", "hsbc.com.tw", "HSBC"],
    ["Standard Chartered Taiwan", "sc.com", "Standard Chartered"],
    // digital-only banks
    ["Rakuten Bank Taiwan", "rakuten-bank.com.tw", "Rakuten Bank"],
    ["Next Bank", "nextbank.com.tw"], ["Richart", "richart.tw", "richart.tw"],
    // e-wallets & payments
    ["LINE Pay", "line.me", "line.me"], ["JKOPay", "jkos.com", "jkos.com"],
    ["EasyCard", "easycard.com.tw"], ["icash Pay", "icashpay.com.tw"],
    ["PXPay Plus", "pxpayplus.com"], ["Taiwan Pay", "twmp.com.tw", "twmp.com.tw"],
    // brokerages & crypto
    ["Yuanta Securities", "yuanta.com.tw", "yuanta.com.tw"],
    ["Capital Securities", "capital.com.tw", "capital.com.tw"],
    ["KGI Securities", "kgi.com", "kgi.com"],
    ["MaiCoin", "maicoin.com"], ["BitoPro", "bitopro.com"],
    ["XREX", "xrex.io", "xrex.io"], ["ACE Exchange", "aceex.io", "aceex.io"],
    // Not in the Brandfetch free search index (checked by name and by domain):
    // KGI Bank (kgibank.com.tw), Far Eastern International Bank (feib.com.tw),
    // Shin Kong Bank (skbank.com.tw), Sunny Bank, King's Town Bank, O-Bank,
    // Chunghwa Post, LINE Bank (linebank.com.tw), iPASS / iPASS MONEY,
    // Pi Wallet, Cathay Securities.,
    ["LINE Bank Taiwan", "linebank.com.tw", "LINE Bank"], ["Fubon Securities", "fubon.com"],
    ["Cathay Securities", "cathaysec.com.tw"], ["SinoPac Securities", "sinotrade.com.tw"],
    ["MAX Exchange", "max.maicoin.com"],
  ]},
  "south-korea": { name: "South Korea", locale: "ko", brands: [
    ["KB Kookmin Bank", "kbkookminbank.com"], ["Shinhan Bank", "shinhan.com"],
    ["Woori Bank", "wooribank.com"], ["Hana Bank", "kebhana.com"],
    ["NongHyup Bank", "nonghyup.com"], ["IBK", "ibk.co.kr"],
    ["KakaoBank", "kakaobank.com"], ["Toss Bank", "tossbank.com"], ["K bank", "kbanknow.com"],
    ["Toss", "toss.im"], ["Kakao Pay", "kakaopay.com"], ["Naver Pay", "naver.com"],
    ["Samsung Pay", "samsung.com"], ["Payco", "payco.com"],
    ["Busan Bank", "busanbank.co.kr"], ["Daegu Bank (iM Bank)", "imbank.co.kr"],
    ["Suhyup Bank", "suhyup-bank.com"], ["Standard Chartered Korea", "standardchartered.co.kr"],
    ["Citibank Korea", "citibank.co.kr"], ["SSGPAY", "ssgpay.com"],
    ["Mirae Asset", "miraeasset.com"], ["Korea Investment", "truefriend.com"],
    ["Upbit", "upbit.com"], ["Bithumb", "bithumb.com"],
    ["Kiwoom Securities", "kiwoom.com"], ["Samsung Securities", "samsungpop.com"],
    ["Korea Investment & Securities", "truefriend.com"],
    ["NH Investment & Securities", "nhqv.com"], ["KB Securities", "kbsec.com"],
    ["Shinhan Securities", "shinhansec.com"], ["Toss Securities", "tossinvest.com"],
    ["Kakao Pay Securities", "kakaopaysec.com"], ["Meritz Securities", "meritz.co.kr"],
    ["Hana Securities", "hanaw.com"], ["SC First Bank", "standardchartered.co.kr"],
    ["Coinone", "coinone.co.kr"], ["Korbit", "korbit.co.kr"], ["Yuanta Korea", "myasset.com"],
  ]},
  "indonesia-dummy": undefined, // placeholder removed below
  "denmark": { name: "Denmark", locale: "da", brands: [
    ["Danske Bank", "danskebank.com"], ["Nordea", "nordea.com"],
    ["Jyske Bank", "jyskebank.dk"], ["Sydbank", "sydbank.dk"],
    ["Nykredit", "nykredit.dk"], ["Spar Nord", "sparnord.dk"],
    ["Arbejdernes Landsbank", "al-bank.dk"], ["MobilePay", "mobilepay.dk"],
    ["Lunar", "lunar.app"], ["Saxo Bank", "home.saxo"], ["Vestjysk Bank", "vestjyskbank.dk"],
    ["Ringkjøbing Landbobank", "landbobanken.dk"], ["Coop Bank", "coopbank.dk"],
    ["Basisbank", "basisbank.dk"], ["Revolut", "revolut.com"], ["Klarna", "klarna.com"],
    ["Handelsbanken Danmark", "handelsbanken.dk"], ["Apple Pay", "apple.com"],
    ["Nordnet Denmark", "nordnet.dk", "Nordnet"], ["June", "june.dk"],
    ["Nord Investments", "nordinvestments.dk"], ["PFA", "pfa.dk"],
    ["PensionDanmark", "pensiondanmark.com"], ["Danica", "danica.dk"], ["Velliv", "velliv.dk"],
    ["Sparinvest", "sparinvest.dk"], ["Norm Invest", "norm.no"], ["Al Bank", "al-bank.dk"],
    ["Merkur Andelskasse", "merkur.dk"],
  ]},
  "norway": { name: "Norway", locale: "nb", brands: [
    ["DNB", "dnb.no"], ["Nordea Norge", "nordea.no"], ["SpareBank 1", "sparebank1.no"],
    ["Handelsbanken", "handelsbanken.no"], ["Storebrand", "storebrand.no"],
    ["Sbanken", "sbanken.no"], ["Gjensidige", "gjensidige.no"],
    ["Vipps", "vipps.no"], ["Danske Bank", "danskebank.no"], ["KLP", "klp.no"],
    ["Eika", "eika.no"], ["BN Bank", "bnbank.no"], ["Sparebanken Vest", "spv.no"],
    ["Sparebanken Sør", "sor.no"], ["Skandiabanken", "skandiabanken.no"],
    ["Bank Norwegian", "banknorwegian.no"], ["Instabank", "instabank.no"],
    ["Revolut", "revolut.com"], ["Klarna", "klarna.com"],
    ["Nordnet Norway", "nordnet.no", "Nordnet"], ["Kron", "kron.no"],
    ["Bulder Bank", "bulder.no"], ["Firi", "firi.com"], ["Obos Banken", "obos.no"],
    ["ODIN", "odinfond.no"], ["DNB Markets", "dnb.no"], ["Holberg", "holberg.no"],
    ["Skagen", "skagenfondene.no"], ["Landkreditt Bank", "landkreditt.no"],
    ["Morrow Bank", "morrowbank.com"],
  ]},
  "netherlands": { name: "Netherlands", locale: "nl", brands: [
    ["ING", "ing.nl"], ["Rabobank", "rabobank.nl"], ["ABN AMRO", "abnamro.nl"],
    ["SNS", "snsbank.nl"], ["bunq", "bunq.com"], ["ASN Bank", "asnbank.nl"],
    ["Knab", "knab.nl"], ["Triodos Bank", "triodos.com"], ["de Volksbank", "devolksbank.nl"],
    ["Revolut", "revolut.com"], ["iDEAL", "ideal.nl"], ["Tikkie", "tikkie.me"],
    ["RegioBank", "regiobank.nl"], ["Van Lanschot", "vanlanschotkempen.com"],
    ["N26", "n26.com"], ["Wise", "wise.com"], ["PayPal", "paypal.com"],
    ["Apple Pay", "apple.com"],
    ["Bitvavo", "bitvavo.com"], ["Brand New Day", "brandnewday.nl"], ["Meesman", "meesman.nl"],
    ["NN", "nn.nl", "Nationale-Nederlanden"], ["Peaks", "peaks.com"], ["LYNX", "lynx.nl"],
    ["Centraal Beheer", "centraalbeheer.nl"], ["Evi van Lanschot", "evivanlanschot.nl"],
    ["LeasePlan Bank", "leaseplanbank.nl"], ["Lloyds Bank Netherlands", "lloydsbank.nl"],
    ["Nationale-Nederlanden", "nn.nl"], ["Bux", "getbux.com"],
  ]},
  "poland": { name: "Poland", locale: "pl", brands: [
    ["PKO Bank Polski", "pkobp.pl"], ["Bank Pekao", "pekao.com.pl"],
    ["Santander Bank Polska", "santander.pl"], ["mBank", "mbank.pl"],
    ["ING Bank Śląski", "ing.pl"], ["BNP Paribas Polska", "bnpparibas.pl"],
    ["Bank Millennium", "bankmillennium.pl"], ["Alior Bank", "aliorbank.pl"],
    ["Citi Handlowy", "citibank.pl"], ["Credit Agricole Polska", "credit-agricole.pl"],
    ["BLIK", "blik.com"], ["Revolut", "revolut.com"], ["Nest Bank", "nestbank.pl"],
    ["Velo Bank", "velobank.pl"], ["Bank Pocztowy", "pocztowy.pl"],
    ["Bank Ochrony Środowiska", "bosbank.pl"], ["Plus Bank", "plusbank.pl"],
    ["Getin Bank", "getinbank.pl"], ["PayU", "payu.pl"], ["Przelewy24", "przelewy24.pl"],
    ["Apple Pay", "apple.com"],
    ["Santander Poland", "santander.pl", "Santander"], ["ING Poland", "ing.pl", "ING"],
    ["VeloBank", "velobank.pl"],
    ["Credit Agricole Poland", "credit-agricole.pl", "Credit Agricole"],
    ["BNP Paribas Poland", "bnpparibas.pl", "BNP Paribas"], ["Inbank", "inbank.pl"],
    ["Finax", "finax.eu"], ["Portu", "portu.pl"], ["Zonda", "zondacrypto.com"],
    ["Kanga Exchange", "kanga.exchange"], ["Bossa", "bossa.pl"],
    ["Noble Securities", "noblesecurities.pl"], ["PZU", "pzu.pl"],
    ["Toyota Bank Polska", "toyotabank.pl"], ["Obligacje Skarbowe", "obligacjeskarbowe.pl"],
  ]},
  "russia": { name: "Russia", locale: "ru", brands: [
    ["Sberbank", "sberbank.ru"], ["VTB", "vtb.ru"], ["Gazprombank", "gazprombank.ru"],
    ["Alfa-Bank", "alfabank.ru"], ["T-Bank (Tinkoff)", "tinkoff.ru"],
    ["Rosselkhozbank", "rshb.ru"], ["Otkritie", "open.ru"],
    ["Raiffeisenbank", "raiffeisen.ru"], ["Sovcombank", "sovcombank.ru"],
    ["Rosbank", "rosbank.ru"], ["MTS Bank", "mtsbank.ru"], ["Pochta Bank", "pochtabank.ru"],
    ["YooMoney", "yoomoney.ru"], ["Uralsib", "uralsib.ru"],
    ["Promsvyazbank", "psbank.ru"], ["Ak Bars Bank", "akbars.ru"],
    ["Home Credit Bank", "homecredit.ru"], ["Ozon Bank", "ozon.ru"],
    ["T-Bank", "tbank.ru"], ["Finam", "finam.ru"], ["BCS", "bcs.ru"], ["Yandex Pay", "yandex.ru"],
    ["Wildberries Bank", "wildberries.ru"], ["Domclick", "domclick.ru"],
    ["Finuslugi", "finuslugi.ru"], ["MKB", "mkb.ru"],
  ]},
  "sweden": { name: "Sweden", locale: "sv", brands: [
    ["Swedbank", "swedbank.se"], ["Handelsbanken", "handelsbanken.se"],
    ["SEB", "seb.se"], ["Nordea", "nordea.se"], ["Länsförsäkringar", "lansforsakringar.se"],
    ["Skandia", "skandia.se"], ["Swish", "swish.nu"], ["Klarna", "klarna.com"],
    ["Avanza", "avanza.se"], ["ICA Banken", "icabanken.se"], ["SBAB", "sbab.se"],
    ["Sparbanken Syd", "sparbankensyd.se"], ["Marginalen Bank", "marginalen.se"],
    ["Resurs Bank", "resursbank.se"], ["Nordnet", "nordnet.se"],
    ["Revolut", "revolut.com"], ["Trustly", "trustly.com"], ["Apple Pay", "apple.com"],
    ["SAVR", "savr.com"], ["Lysa", "lysa.se"], ["Opti", "opti.se"],
    ["Norion Bank", "norionbank.se"], ["Hoist Finance", "hoistfinance.com"],
    ["Nordax", "nordax.se"], ["Safello", "safello.com"], ["Levler", "levler.se"],
    ["Folksam", "folksam.se"], ["AMF", "amf.se"], ["Montrose", "montrose.io"],
    ["Sigmastocks", "sigmastocks.com"], ["Alecta", "alecta.se"],
  ]},
  "thailand": { name: "Thailand", locale: "th", brands: [
    ["Bangkok Bank", "bangkokbank.com"], ["Kasikornbank", "kasikornbank.com"],
    ["Siam Commercial Bank", "scb.co.th", "SCB Thailand"], ["Krungthai Bank", "krungthai.com"],
    ["Krungsri", "krungsri.com"], ["TTB Bank", "ttbbank.com"],
    ["Government Savings Bank", "gsb.or.th"], ["UOB Thailand", "uob.co.th"],
    ["CIMB Thai", "cimbthai.com"], ["Kiatnakin Phatra", "kiatnakin.co.th"],
    ["TrueMoney", "truemoney.com"], ["Rabbit LINE Pay", "rabbit.co.th"],
    ["ShopeePay Thailand", "shopeepay.co.th"], ["LH Bank", "lhbank.co.th"],
    ["Tisco Bank", "tisco.co.th"], ["Thai Credit Bank", "thaicreditbank.com"],
    ["GHB", "ghbank.co.th"], ["BAAC", "baac.or.th"], ["PromptPay", "promptpay.io"],
    ["Bitkub", "bitkub.com"], ["Dime!", "dime.co.th"],
    ["Kept by krungsri", "keptbykrungsri.com", "Kept"], ["LINE BK", "linebk.com"],
    ["Finnomena", "finnomena.com"], ["Jitta", "jitta.com"], ["InnovestX", "innovestx.co.th"],
    ["Streaming", "settrade.com"], ["Bualuang Securities", "bualuang.co.th"],
    ["Krungthai XSpring", "krungthaixspring.com"],
    ["Kasikorn Asset Management", "kasikornasset.com"], ["SCB Asset Management", "scbam.com"],
    ["Robowealth", "robowealth.co.th"], ["Liberator", "liberator.co.th"],
  ]},
  "turkey": { name: "Turkey", locale: "tr", brands: [
    // 3rd element = ASCII search query (Turkish diacritics break the search index)
    ["Ziraat Bankası", "ziraatbank.com.tr", "Ziraat"], ["İşbank", "isbank.com.tr", "Isbank"],
    ["Garanti BBVA", "garantibbva.com", "Garanti BBVA"], ["Akbank", "akbank.com"],
    ["Yapı Kredi", "yapikredi.com.tr", "Yapi Kredi"], ["VakıfBank", "vakifbank.com.tr", "Vakifbank"],
    ["Halkbank", "halkbank.com.tr"], ["QNB Finansbank", "finansbank.com.tr", "Finansbank"],
    ["DenizBank", "denizbank.com"], ["Kuveyt Türk", "kuveytturk.com.tr"],
    ["Türkiye Finans", "turkiyefinans.com.tr"],
    ["Papara", "papara.com"], ["Enpara", "enpara.com"], ["TEB", "teb.com.tr"],
    ["Şekerbank", "sekerbank.com.tr", "Sekerbank"], ["Odeabank", "odeabank.com.tr"],
    ["ING Türkiye", "ing.com.tr"], ["Albaraka Türk", "albaraka.com.tr"],
    ["Fibabanka", "fibabanka.com.tr"], ["ininal", "ininal.com"],
    ["Midas", "getmidas.com"], ["BtcTurk", "btcturk.com"], ["Paribu", "paribu.com"],
    ["İş Yatırım", "isyatirim.com.tr"], ["Gedik Yatırım", "gedik.com"],
    ["Garanti BBVA Yatırım", "garantibbvayatirim.com.tr"], ["Ak Yatırım", "akyatirim.com.tr"],
    ["Yapı Kredi Yatırım", "ykyatirim.com.tr"], ["Deniz Yatırım", "denizyatirim.com"],
    ["Osmanlı Yatırım", "osmanlimenkul.com.tr"], ["Colendi", "colendi.com"],
    ["Getir Finans", "getirfinans.com"], ["N Kolay", "nkolay.com"], ["Fups", "fups.com"],
    ["ON Dijital", "on.com.tr"], ["Tera Yatırım", "terayatirim.com"],
    ["TOM Bank", "tombank.com.tr"], ["Hayat Finans", "hayatfinans.com.tr"],
    ["Bitci", "bitci.com"],
  ]},
  "ukraine": { name: "Ukraine", locale: "uk", brands: [
    ["Ukrgasbank", "ukrgasbank.com"], ["Raiffeisen Bank Ukraine", "raiffeisen.ua"],
    ["monobank", "monobank.ua"], ["PUMB", "pumb.ua"],
    ["UkrSibbank", "ukrsibbank.com"], ["Sense Bank", "sensebank.com.ua"],
    ["OTP Bank Ukraine", "otpbank.com.ua"], ["A-Bank", "a-bank.com.ua"],
    ["Credit Agricole Ukraine", "credit-agricole.ua"], ["Ukreximbank", "eximb.com"],
    ["Universal Bank (mono)", "universalbank.com.ua"],
    ["Kredobank", "kredobank.com.ua"], ["TAScombank", "tascombank.ua"],
    ["Bank Vostok", "bankvostok.com.ua"], ["Privat24", "privat24.ua"],
    // Not in Brandfetch index (official records): PrivatBank (privatbank.ua), Oschadbank (oschadbank.ua),
    ["Oschadbank", "oschadbank.ua"], ["PrivatBank", "privatbank.ua"],
    ["izibank", "izibank.com.ua"], ["sportbank", "sportbank.ua"], ["WhiteBIT", "whitebit.com"],
    ["Kuna", "kuna.io"], ["ICU", "icu.ua"], ["Univer", "univer.ua"],
    ["Globus Bank", "globusbank.com.ua"], ["Bank Pivdennyi", "pivdenny.ua"],
    ["Concord bank", "concord.ua"], ["Diia", "diia.gov.ua"],
  ]},
  "vietnam": { name: "Vietnam", locale: "vi", brands: [
    ["Vietcombank", "vietcombank.com.vn"], ["BIDV", "bidv.com.vn"],
    ["VietinBank", "vietinbank.vn"],
    ["Techcombank", "techcombank.com.vn"],
    ["VPBank", "vpbank.com.vn"], ["ACB", "acb.com.vn"], ["Sacombank", "sacombank.com.vn"],
    ["TPBank", "tpb.vn"], ["HDBank", "hdbank.com.vn"], ["VIB", "vib.com.vn"],
    ["SHB", "shb.com.vn"], ["MoMo", "momo.vn"], ["ZaloPay", "zalopay.vn"],
    ["VNPay", "vnpay.vn"], ["Viettel Money", "viettelmoney.vn"],
    ["OCB", "ocb.com.vn"], ["Eximbank", "eximbank.com.vn"], ["SeABank", "seabank.com.vn"],
    ["MSB", "msb.com.vn"], ["Nam A Bank", "namabank.com.vn"], ["Cake by VPBank", "cake.vn"],
    ["Timo", "timo.vn"], ["ShopeePay Vietnam", "shopee.com", "Shopee"],
    ["SSI", "ssi.com.vn"], ["VNDirect", "vndirect.com.vn"], ["Finhay", "finhay.com.vn"],
    // Not in Brandfetch index: Agribank (agribank.com.vn), MB Bank (mbbank.com.vn),
    ["Agribank", "agribank.com.vn"], ["MB Bank", "mbbank.com.vn"], ["TNEX", "tnex.com.vn"],
    ["TCBS", "tcbs.com.vn"], ["VPS", "vps.com.vn"], ["HSC", "hsc.com.vn"],
    ["DNSE", "dnse.com.vn"], ["Fmarket", "fmarket.vn"], ["Dragon Capital", "dragoncapital.com"],
    ["Infina", "infina.vn"], ["Tikop", "tikop.vn"], ["Liobank", "liobank.vn"],
  ]},
  "philippines": { name: "Philippines", locale: "fil", brands: [
    ["BDO Unibank", "bdo.com.ph"], ["BPI", "bpi.com.ph"], ["Metrobank", "metrobank.com.ph"],
    ["PNB", "pnb.com.ph"], ["UnionBank", "unionbankph.com"],
    ["Security Bank", "securitybank.com"], ["RCBC", "rcbc.com"],
    ["China Bank", "chinabank.ph"], ["EastWest Bank", "eastwestbanker.com"],
    ["GCash", "gcash.com"], ["Maya", "maya.ph"], ["GoTyme Bank", "gotyme.com.ph"],
    ["UnionDigital Bank", "uniondigitalbank.io"], ["CIMB Bank PH", "cimbbank.com.ph"],
    ["Tonik", "tonikbank.com"], ["SeaBank Philippines", "seabank.com.ph"],
    ["Robinsons Bank", "robinsonsbank.com.ph"], ["PSBank", "psbank.com.ph"],
    ["BPI Direct BanKo", "banko.com.ph"], ["GrabPay PH", "grab.com", "Grab"],
    ["ShopeePay Philippines", "shopee.com", "Shopee"],
    ["COL Financial", "colfinancial.com"],
    // Not in Brandfetch index: Landbank of the Philippines (landbank.com),
    ["CIMB Philippines", "cimbbank.com.ph", "CIMB"],
    ["MariBank Philippines", "maribank.ph", "MariBank"], ["UNO Digital Bank", "uno.bank"],
    ["Landbank", "landbank.com"], ["OwnBank", "ownbank.com"], ["DragonFi", "dragonfi.ph"],
    ["First Metro Securities", "firstmetrosec.com.ph"], ["BPI Trade", "bpitrade.com"],
    ["Coins.ph", "coins.ph"], ["PDAX", "pdax.ph"], ["Pag-IBIG Fund", "pagibigfund.gov.ph"],
    ["Seedbox", "seedbox.ph"], ["ATRAM", "atram.com.ph"], ["Salmon Bank", "salmon.ph"],
  ]},
  "united-kingdom": { name: "United Kingdom", locale: "en", brands: [
    ["Barclays", "barclays.co.uk"], ["HSBC UK", "hsbc.co.uk", "HSBC"],
    ["Lloyds Bank", "lloydsbank.com"], ["NatWest", "natwest.com"],
    ["Santander UK", "santander.co.uk", "Santander"],
    ["Nationwide", "nationwide.co.uk", "Nationwide Building Society"],
    ["Halifax", "halifax.co.uk"], ["Royal Bank of Scotland", "rbs.co.uk"], ["TSB", "tsb.co.uk"],
    ["Monzo", "monzo.com"], ["Starling Bank", "starlingbank.com"],
    ["Chase UK", "chase.co.uk", "Chase"],
    ["Marcus UK", "marcus.co.uk", "Marcus by Goldman Sachs"], ["first direct", "firstdirect.com"],
    ["Metro Bank", "metrobankonline.co.uk"], ["The Co-operative Bank", "co-operativebank.co.uk"],
    ["Virgin Money", "virginmoney.com"], ["Tesco Bank", "tescobank.com"],
    ["Atom bank", "atombank.co.uk"], ["Zopa", "zopa.com"],
    ["Tandem", "tandem.co.uk", "Tandem Bank"], ["Kroo", "kroo.com"],
    ["Aldermore", "aldermore.co.uk"], ["Shawbrook", "shawbrook.co.uk"],
    ["Paragon Bank", "paragonbank.co.uk"], ["OakNorth", "oaknorth.co.uk"],
    ["Oxbury", "oxbury.com"], ["Ford Money", "fordmoney.co.uk"], ["NS&I", "nsandi.com"],
    ["Yorkshire Building Society", "ybs.co.uk"], ["Skipton Building Society", "skipton.co.uk"],
    ["Coventry Building Society", "coventrybuildingsociety.co.uk"],
    ["Moneybox", "moneyboxapp.com"], ["Chip", "getchip.uk"], ["Plum", "withplum.com"],
    ["Tembo", "tembomoney.com"], ["Hargreaves Lansdown", "hl.co.uk"], ["AJ Bell", "ajbell.co.uk"],
    ["interactive investor", "ii.co.uk"], ["Freetrade", "freetrade.io"],
    ["Vanguard UK", "vanguardinvestor.co.uk", "Vanguard"],
    ["Fidelity UK", "fidelity.co.uk", "Fidelity"], ["InvestEngine", "investengine.com"],
    ["Nutmeg", "nutmeg.com"], ["Wealthify", "wealthify.com"], ["PensionBee", "pensionbee.com"],
    ["Nest Pensions", "nestpensions.org.uk"], ["Aviva", "aviva.co.uk"],
    ["Legal & General", "legalandgeneral.com"], ["Penfold", "getpenfold.com"],
    ["Curve", "curve.com"], ["American Express UK", "americanexpress.com"],
  ]},
  "australia": { name: "Australia", locale: "en", brands: [
    ["Commonwealth Bank", "commbank.com.au"], ["Westpac", "westpac.com.au"],
    ["NAB", "nab.com.au"], ["ANZ", "anz.com.au", "ANZ"], ["Macquarie", "macquarie.com.au"],
    ["ING Australia", "ing.com.au", "ING"], ["Bankwest", "bankwest.com.au"],
    ["St.George Bank", "stgeorge.com.au"], ["Suncorp Bank", "suncorpbank.com.au"],
    ["Bendigo Bank", "bendigobank.com.au"], ["BOQ", "boq.com.au", "Bank of Queensland"],
    ["Ubank", "ubank.com.au"], ["Up", "up.com.au"], ["ME Bank", "mebank.com.au"],
    ["AMP", "amp.com.au"], ["Rabobank Australia", "rabobank.com.au", "Rabobank"],
    ["HSBC Australia", "hsbc.com.au", "HSBC"],
    ["Great Southern Bank", "greatsouthernbank.com.au"], ["Judo Bank", "judo.bank"],
    ["Afterpay", "afterpay.com"], ["Zip", "zip.co"], ["CommSec", "commsec.com.au"],
    ["Stake", "hellostake.com"], ["SelfWealth", "selfwealth.com.au"],
    ["Superhero", "superhero.com.au"], ["Pearler", "pearler.com"], ["Raiz", "raizinvest.com.au"],
    ["Spaceship", "spaceship.com.au"], ["CMC Markets", "cmcmarkets.com"],
    ["nabtrade", "nabtrade.com.au"], ["Betashares", "betashares.com.au"],
    ["Vanguard Australia", "vanguard.com.au", "Vanguard"], ["Stockspot", "stockspot.com.au"],
    ["CoinSpot", "coinspot.com.au"], ["Swyftx", "swyftx.com"],
    ["AustralianSuper", "australiansuper.com"], ["Hostplus", "hostplus.com.au"],
    ["Australian Retirement Trust", "australianretirementtrust.com.au"],
    ["UniSuper", "unisuper.com.au"], ["Rest Super", "rest.com.au"],
    ["Aware Super", "aware.com.au"], ["Cbus", "cbussuper.com.au"], ["HESTA", "hesta.com.au"],
  ]},
  "new-zealand": { name: "New Zealand", locale: "en", brands: [
    ["ANZ New Zealand", "anz.co.nz", "ANZ"], ["ASB Bank", "asb.co.nz"], ["BNZ", "bnz.co.nz"],
    ["Westpac New Zealand", "westpac.co.nz", "Westpac"], ["Kiwibank", "kiwibank.co.nz"],
    ["TSB New Zealand", "tsb.co.nz"], ["Rabobank New Zealand", "rabobank.co.nz", "Rabobank"],
    ["Heartland Bank", "heartland.co.nz"], ["Sharesies", "sharesies.com"],
    ["Hatch", "hatchinvest.nz"], ["InvestNow", "investnow.co.nz"],
    ["Kernel", "kernelwealth.co.nz"], ["Milford", "milfordasset.com"],
    ["Fisher Funds", "fisherfunds.co.nz"], ["Simplicity", "simplicity.kiwi"],
    ["Easy Crypto", "easycrypto.com"], ["Squirrel", "squirrel.co.nz"],
  ]},
  "canada": { name: "Canada", locale: "en", brands: [
    ["RBC", "rbcroyalbank.com"], ["TD Canada Trust", "td.com", "TD Bank"],
    ["Scotiabank", "scotiabank.com"], ["BMO", "bmo.com"], ["CIBC", "cibc.com"],
    ["National Bank of Canada", "nbc.ca"], ["Desjardins", "desjardins.com"],
    ["Tangerine", "tangerine.ca"], ["Simplii Financial", "simplii.com"], ["EQ Bank", "eqbank.ca"],
    ["Wealthsimple", "wealthsimple.com"], ["Oaken Financial", "oaken.com"],
    ["Neo Financial", "neofinancial.com"], ["KOHO", "koho.ca"],
    ["Manulife Bank", "manulifebank.ca"], ["Laurentian Bank", "laurentianbank.ca"],
    ["ATB Financial", "atb.com"], ["Vancity", "vancity.com"], ["Meridian", "meridiancu.ca"],
    ["PC Financial", "pcfinancial.ca"], ["Canadian Tire Bank", "canadiantire.ca"],
    ["Questrade", "questrade.com"], ["Qtrade", "qtrade.ca"],
    ["CI Direct Investing", "cidirectinvesting.com"], ["Moka", "moka.ai"],
    ["Sun Life", "sunlife.ca"], ["Manulife", "manulife.com"], ["Canada Life", "canadalife.com"],
    ["Newton", "newton.co"], ["Shakepay", "shakepay.com"], ["NDAX", "ndax.io"],
    ["Bitbuy", "bitbuy.ca"], ["Interac", "interac.ca"],
  ]},
  "hong-kong": { name: "Hong Kong", locale: "zh", brands: [
    ["HSBC Hong Kong", "hsbc.com.hk", "HSBC"], ["Hang Seng Bank", "hangseng.com"],
    ["Bank of China (Hong Kong)", "bochk.com"],
    ["Standard Chartered Hong Kong", "sc.com", "Standard Chartered"],
    ["Bank of East Asia", "hkbea.com"], ["Citibank Hong Kong", "citibank.com.hk", "Citibank"],
    ["DBS Hong Kong", "dbs.com.hk", "DBS"],
    ["China CITIC Bank International", "cncbinternational.com"], ["Dah Sing Bank", "dahsing.com"],
    ["ICBC Asia", "icbcasia.com"], ["Fubon Bank Hong Kong", "fubonbank.com.hk", "Fubon"],
    ["ZA Bank", "za.group", "ZA Bank"], ["Mox Bank", "mox.com"], ["livi bank", "livibank.com"],
    ["WeLab Bank", "welab.bank"], ["Airstar Bank", "airstarbank.com"],
    ["Fusion Bank", "fusionbank.com"], ["Ant Bank", "antbank.hk"], ["PAObank", "paob.com.hk"],
    ["AlipayHK", "alipayhk.com"], ["PayMe", "payme.hsbc.com.hk"], ["Octopus", "octopus.com.hk"],
    ["Futu", "futunn.com"], ["Futubull", "futuhk.com"],
    ["Bright Smart Securities", "bsgroup.com.hk"], ["HashKey Exchange", "hashkey.com"],
    ["Manulife Hong Kong", "manulife.com.hk", "Manulife"], ["AIA", "aia.com"],
    ["StashAway Hong Kong", "stashaway.hk", "StashAway"], ["Syfe Hong Kong", "syfe.com", "Syfe"],
  ]},
  "ireland": { name: "Ireland", locale: "en", brands: [
    ["AIB", "aib.ie"], ["Bank of Ireland", "bankofireland.com"],
    ["Permanent TSB", "permanenttsb.ie"], ["An Post Money", "anpost.com"],
    ["Avant Money", "avantmoney.ie"], ["Davy", "davy.ie"], ["Irish Life", "irishlife.ie"],
    ["Zurich Ireland", "zurich.ie", "Zurich"],
  ]},
  "switzerland": { name: "Switzerland", locale: "de", brands: [
    ["UBS", "ubs.com"], ["Credit Suisse", "credit-suisse.com"], ["PostFinance", "postfinance.ch"],
    ["Raiffeisen Switzerland", "raiffeisen.ch", "Raiffeisen"], ["Zürcher Kantonalbank", "zkb.ch"],
    ["neon Switzerland", "neon-free.ch"], ["Yuh", "yuh.com"], ["Zak", "cler.ch"],
    ["Alpian", "alpian.com"], ["TWINT", "twint.ch"], ["VIAC", "viac.ch"],
    ["finpension", "finpension.ch"], ["frankly", "frankly.ch"], ["True Wealth", "truewealth.ch"],
    ["Selma", "selma.com"], ["Bitcoin Suisse", "bitcoinsuisse.com"], ["Relai", "relai.app"],
    ["Migros Bank", "migrosbank.ch"], ["Banque Cantonale Vaudoise", "bcv.ch"],
  ]},
  "austria": { name: "Austria", locale: "de", brands: [
    ["Erste Bank", "erstegroup.com", "Erste Group"],
    ["Raiffeisen Austria", "raiffeisen.at", "Raiffeisen"], ["Bank Austria", "bankaustria.at"],
    ["BAWAG", "bawag.at"], ["easybank", "easybank.at"], ["Oberbank", "oberbank.at"],
    ["Volksbank", "volksbank.at"], ["Hypo Tirol", "hypotirol.com"], ["Flatex", "flatex.at"],
    ["Dadat", "dad.at"], ["Generali", "generali.at"],
  ]},
  "belgium": { name: "Belgium", locale: "nl", brands: [
    ["KBC", "kbc.be"], ["Belfius", "belfius.be"],
    ["BNP Paribas Fortis", "bnpparibasfortis.be", "BNP Paribas Fortis"],
    ["ING Belgium", "ing.be", "ING"], ["Argenta", "argenta.be"],
    ["AXA Bank Belgium", "axabank.be"], ["Crelan", "crelan.be"],
    ["Keytrade Bank", "keytradebank.be"], ["Beobank", "beobank.be"], ["Payconiq", "payconiq.be"],
    ["MeDirect", "medirect.be"], ["Bolero", "bolero.be"],
    ["Santander Consumer Bank Belgium", "santanderconsumerbank.be"], ["VDK Bank", "vdk.be"],
  ]},
  "finland": { name: "Finland", locale: "en", brands: [
    ["OP Financial Group", "op.fi"], ["Nordea Finland", "nordea.fi", "Nordea"],
    ["Danske Bank Finland", "danskebank.fi", "Danske Bank"], ["S-Pankki", "s-pankki.fi"],
    ["Aktia", "aktia.fi"], ["Säästöpankki", "saastopankki.fi"], ["POP Pankki", "poppankki.fi"],
    ["Ålandsbanken", "alandsbanken.fi"], ["Nordnet Finland", "nordnet.fi", "Nordnet"],
    ["MobilePay Finland", "mobilepay.fi", "MobilePay"], ["Evli", "evli.com"],
    ["Seligson", "seligson.fi"],
  ]},
  "united-arab-emirates": { name: "United Arab Emirates", locale: "en", brands: [
    ["Emirates NBD", "emiratesnbd.com"], ["First Abu Dhabi Bank", "bankfab.com"],
    ["Abu Dhabi Commercial Bank", "adcb.com"], ["Dubai Islamic Bank", "dib.ae"],
    ["Mashreq", "mashreq.com"], ["Abu Dhabi Islamic Bank", "adib.ae"], ["RAKBANK", "rakbank.ae"],
    ["Commercial Bank of Dubai", "cbd.ae"], ["Liv", "liv.me"], ["Wio Bank", "wio.io"],
    ["Sarwa", "sarwa.co"], ["Baraka", "getbaraka.com"],
    ["StashAway MENA", "stashaway.ae", "StashAway"], ["Careem Pay", "careem.com"],
    ["National Bonds", "nationalbonds.ae"], ["BitOasis", "bitoasis.net"],
  ]},
  "saudi-arabia": { name: "Saudi Arabia", locale: "en", brands: [
    ["Al Rajhi Bank Saudi Arabia", "alrajhibank.com.sa", "Al Rajhi Bank"],
    ["Saudi National Bank", "alahli.com"], ["Riyad Bank", "riyadbank.com"],
    ["Alinma Bank", "alinma.com"], ["SAB", "sab.com"], ["Banque Saudi Fransi", "alfransi.com.sa"],
    ["Arab National Bank", "anb.com.sa"], ["Bank Albilad", "bankalbilad.com"],
    ["STC Pay", "stcpay.com.sa"], ["urpay", "urpay.com.sa"], ["Tamara", "tamara.co"],
    ["Derayah", "derayah.com"], ["D360 Bank", "d360.com"],
  ]},
  "south-africa": { name: "South Africa", locale: "en", brands: [
    ["Standard Bank", "standardbank.co.za"], ["FNB", "fnb.co.za"], ["Absa", "absa.co.za"],
    ["Nedbank", "nedbank.co.za"], ["Capitec", "capitecbank.co.za"],
    ["Discovery Bank", "discovery.co.za", "Discovery"], ["TymeBank", "tymebank.co.za"],
    ["Investec", "investec.com"], ["African Bank", "africanbank.co.za"],
    ["Bank Zero", "bankzero.co.za"], ["EasyEquities", "easyequities.co.za"],
    ["Satrix", "satrix.co.za"], ["Allan Gray", "allangray.co.za"],
    ["10X Investments", "10x.co.za"], ["Sygnia", "sygnia.co.za"],
    ["Old Mutual", "oldmutual.co.za"], ["VALR", "valr.com"], ["SnapScan", "snapscan.co.za"],
  ]},
};
delete COUNTRIES["indonesia-dummy"];

// Blocklist: "folder|slug" pairs that Brandfetch's free search resolves to the
// WRONG entity (name/root collision with an unrelated indexed company) or to a
// lettermark fallback. Verified visually; skip so re-runs never re-fetch them.
// Their real domains aren't in the free Search index (Brand API quota exhausted).
const BLOCKLIST = new Set([
  // Checked by eye, December 2026: another company of that name, a lettermark, a
  // promotion, or a second copy of one listed already.
  "brazil|ame-digital", "brazil|itau", "brazil|orama",
  "canada|manulife-bank", "canada|ndax", "china|china-merchants-securities",
  "denmark|al-bank", "denmark|june", "france|coinhouse",
  "france|orange-bank", "germany|ginmon", "germany|santander-germany",
  "germany|union-investment", "germany|whitebox",
  "global|freedom24", "global|lightyear", "global|luno",
  "hong-kong|payme", "india|motilal-oswal", "indonesia|bareksa",
  "indonesia|bions", "indonesia|line-bank-indonesia", "indonesia|makmur",
  "indonesia|reku", "italy|directa", "italy|euclidea",
  "italy|illimity-bank", "japan|au-jibun-bank", "japan|au-kabucom",
  "japan|daiwa-securities", "japan|theo", "malaysia|affin-hwang",
  "malaysia|asnb", "malaysia|sspn-ptptn", "malaysia|tokenize-xchange",
  "mexico|cetesdirecto", "mexico|cuenca", "mexico|profuturo",
  "mexico|skandia-mexico", "mexico|supertasas", "mexico|vector-casa-de-bolsa",
  "netherlands|brand-new-day", "netherlands|lloyds-bank-netherlands", "netherlands|lynx",
  "netherlands|nn", "norway|dnb-markets", "norway|holberg",
  "norway|klp", "norway|obos-banken", "philippines|pag-ibig-fund",
  "philippines|seabank-philippines", "poland|bnp-paribas-poland", "poland|bnp-paribas-polska",
  "poland|credit-agricole-poland", "poland|ing-poland", "poland|portu",
  "poland|santander-poland", "portugal|big", "portugal|certificados-de-aforro",
  "russia|domclick", "russia|finuslugi", "russia|mkb",
  "russia|t-bank", "south-africa|absa", "south-korea|standard-chartered-korea",
  "spain|bitvavo-spain", "spain|selfbank", "sweden|seb",
  "sweden|swish", "switzerland|credit-suisse", "taiwan|line-bank-taiwan",
  "thailand|krungthai-bank", "thailand|krungthai-xspring", "turkey|ak-yat-r-m",
  "ukraine|diia", "ukraine|privatbank", "ukraine|univer",
  "united-arab-emirates|liv", "united-states|titan", "united-states|tradestation",
  "united-states|usaa", "vietnam|vps",
  "malaysia|agrobank",       // -> agrobank.com.ua (Ukraine Agrobank)
  "vietnam|eximbank",        // -> Türk Eximbank (Turkey)
  "indonesia|allo-bank",     // -> allobank.com.br lettermark (Brazil)
  "germany|tomorrow",        // -> tomorrow.io (climate API)
  "norway|vipps",            // -> vipps.com.my "VIPPS CLINIC"
  "turkey|tosla",            // -> tosla.si (unrelated)
  "indonesia|dana",          // -> dana.com (Dana Inc, auto parts)
  "indonesia|gopay",         // -> gopay.com (Czech GoPay gateway)
  "indonesia|linkaja",       // -> linkaja.com lettermark
  "indonesia|seabank",       // -> seabank.com.vn lettermark
  "france|paylib",           // -> lettermark fallback
  "thailand|promptpay",      // -> promptpay.scb (= SCB's own logo)
  "france|sumeria",          // -> blank/unrelated app icon
  "china|lufax",             // -> lettermark "L" fallback
  "vietnam|ssi",             // -> ssi.dk (Danish entity)
  "japan|monex",             // -> monex.com "M" lettermark
  "malaysia|moneylion",      // -> not a MY institution
  "norway|eika",             // -> eika.com = "bolsius" candle company
  "china|du-xiaoman",        // -> "D" lettermark
  "south-korea|korea-investment", // -> "T" lettermark
  "vietnam|vndirect",        // -> "V" lettermark
  "malaysia|pnb",            // -> Philippine PNB logo (pnb root collision)
  "turkey|btcturk",          // -> "B" lettermark
  "taiwan|next-bank",        // -> "N" lettermark
  "taiwan|maicoin",          // -> "M" lettermark
  "taiwan|yuanta-securities",// -> "Y" lettermark
  "taiwan|capital-securities",// -> "C" lettermark
  "taiwan|xrex",             // -> "X" lettermark
  "taiwan|taiwan-pay",       // -> TWMP corporate wordmark, no TaiwanPay branding
]);

// ---- helpers ---------------------------------------------------------------
const slug = (s) => s.toLowerCase()
  .normalize("NFD").replace(/[̀-ͯ]/g, "")
  .replace(/['’.]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

// slugs that live in the "global" folder — skipped in country folders to dedupe
const GLOBAL_SLUGS = new Set(COUNTRIES.global.brands.map(([n]) => slug(n)));

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// Search API is free (500k/mo, no Bearer auth) and its `icon` URL is directly
// downloadable. The Brand API is NOT used — it caps at ~100 req/mo.
// It does have a burst rate limit, so back off and retry on 429.
const RATE_LIMITED = Symbol("rate-limited");
async function search(name) {
  for (let attempt = 0; attempt < 6; attempt++) {
    const r = await fetch(`https://api.brandfetch.io/v2/search/${encodeURIComponent(name)}`);
    if (r.status === 429) { await sleep(6000 * (attempt + 1)); continue; } // 6..36s, outlast the burst window
    if (!r.ok) return [];
    return r.json();
  }
  return RATE_LIMITED; // give up this pass; brand left for next resume run
}

// Registrable label of a domain: "ally" from ally.com, "hsbc" from us.hsbc.com
// or hsbc.com.my, "nubank" from nubank.com.mx.
const PUBLIC_2LD = new Set(["com", "co", "org", "net", "gov", "edu", "ac", "go", "or", "ne", "biz"]);
function rootOf(domain) {
  const labels = String(domain).toLowerCase().replace(/^https?:\/\//, "").split("/")[0].split(".");
  if (labels.length < 2) return labels[0] || "";
  const secondLast = labels[labels.length - 2];
  return PUBLIC_2LD.has(secondLast) ? (labels[labels.length - 3] || secondLast) : secondLast;
}

// STRICT: only accept a hit that is unambiguously the same brand as our curated
// domain — exact domain, or same registrable root (length >= 3). Never fall back
// to a top/verified hit, which produces wrong-entity garbage for unindexed domains.
function chooseHit(hits, domain) {
  if (!Array.isArray(hits) || !hits.length) return null;
  const exact = hits.find((h) => h.domain === domain);
  if (exact) return exact;
  const root = rootOf(domain);
  if (root.length < 3) return null;
  return hits.find((h) => h.domain && rootOf(h.domain) === root) || null;
}

// rewrite a search `icon` URL -> uniform SIZE x SIZE PNG
function renderUrl(icon) {
  return icon
    .replace(/\/w\/\d+\/h\/\d+/, `/w/${SIZE}/h/${SIZE}`)
    // A brand with no icon is a 404 rather than its first letter on grey.
    .replace("/fallback/lettermark/", "/fallback/404/")
    .replace(/\/icon\.[a-z0-9]+\?/i, "/icon.png?");
}

async function resolveOne(name, domain, searchName) {
  // By its domain too: a common name ("Meridian") can hide it among others.
  let hit = null;
  for (const query of [searchName || name, domain]) {
    const hits = await search(query);
    if (hits === RATE_LIMITED) return { rateLimited: true };
    hit = chooseHit(hits, domain);
    if (hit) break;
  }
  if (!hit?.icon) return { picked: null, resolvedDomain: domain };
  return {
    picked: { url: renderUrl(hit.icon) },
    resolvedDomain: hit.domain || domain,
    logoType: "icon",
  };
}

async function run() {
  const only = process.argv.slice(2);
  // merge into existing manifest so partial re-runs don't wipe other countries
  const manifestPath = join(OUT, "manifest.json");
  const manifest = existsSync(manifestPath)
    ? JSON.parse(readFileSync(manifestPath, "utf8"))
    : { generatedAt: new Date().toISOString(), size: SIZE, countries: {} };
  manifest.generatedAt = new Date().toISOString();
  manifest.size = SIZE;
  const noLogo = [];   // genuine: search succeeded but no valid match
  const deferred = []; // rate-limited this pass; retry on next run
  let ok = 0, skipped = 0, total = 0;

  for (const [folder, def] of Object.entries(COUNTRIES)) {
    if (only.length && !only.some((name) => name.split("/")[0] === folder)) continue;
    const dir = join(OUT, folder);
    mkdirSync(dir, { recursive: true });
    // start from existing manifest entries for this country (resume)
    const prev = new Map((manifest.countries[folder]?.brands || []).map((b) => [b.slug, b]));
    const entries = [];
    const seen = new Set();
    console.log(`\n=== ${def.name} (${folder}) ===`);

    for (const [name, domain, searchName] of def.brands) {
      total++;
      const fileSlug = slug(name);
      if (seen.has(fileSlug)) continue; // dedupe within country
      seen.add(fileSlug);
      if (BLOCKLIST.has(`${folder}|${fileSlug}`)) continue; // known wrong-entity match
      if (folder !== "global" && GLOBAL_SLUGS.has(fileSlug)) continue; // dedupe: lives in "global"

      // RESUME: keep existing logo if the PNG is already on disk
      const existing = prev.get(fileSlug);
      if (existing && existsSync(join(dir, existing.file))) {
        entries.push(existing); skipped++;
        continue;
      }

      if (only.length && !only.includes(folder) && !only.includes(`${folder}/${fileSlug}`)) continue;

      await sleep(800); // stay under the Search API ~per-minute cap
      try {
        const r = await resolveOne(name, domain, searchName);
        if (r.rateLimited) { deferred.push(`${folder}/${name}`); console.log(`  … ${name} (rate-limited, deferred)`); continue; }
        if (!r.picked) { noLogo.push(`${folder}/${name} (curated=${domain})`); console.log(`  ✗ ${name} (no match)`); continue; }
        const res = await fetch(r.picked.url);
        if (res.status === 404) { noLogo.push(`${folder}/${name} (only a lettermark)`); console.log(`  ✗ ${name} (lettermark)`); continue; }
        if (!res.ok) { deferred.push(`${folder}/${name} — dl ${res.status}`); console.log(`  … ${name} (dl ${res.status}, deferred)`); continue; }
        const buf = Buffer.from(await res.arrayBuffer());
        const file = `${fileSlug}.png`;
        writeFileSync(join(dir, file), buf);
        entries.push({ name, slug: fileSlug, domain: r.resolvedDomain, file, logoType: r.logoType });
        ok++;
        const warn = r.resolvedDomain !== domain ? `  ⚠︎ curated=${domain}` : "";
        console.log(`  ✓ ${name}  ${r.resolvedDomain}  ${(buf.length/1024).toFixed(0)}KB${warn}`);
      } catch (e) {
        deferred.push(`${folder}/${name} — ${e.message}`);
        console.log(`  … ${name} (${e.message}, deferred)`);
      }
    }
    // sort entries by display name for stable manifest
    entries.sort((a, b) => a.name.localeCompare(b.name));
    manifest.countries[folder] = { name: def.name, locale: def.locale, brands: entries };
    writeFileSync(manifestPath, JSON.stringify(manifest, null, 2)); // checkpoint per country
  }

  console.log(`\nDone: new=${ok} kept=${skipped} (total in manifest), of ${total} candidates.`);
  if (noLogo.length) { console.log(`\n${noLogo.length} no-match (not in Brandfetch / wrong domain):`); noLogo.forEach((f) => console.log("  - " + f)); }
  if (deferred.length) { console.log(`\n${deferred.length} DEFERRED (rate-limited — re-run to retry):`); deferred.forEach((f) => console.log("  - " + f)); }
}

run();
