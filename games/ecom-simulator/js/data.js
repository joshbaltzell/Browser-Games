// ===== constants =====

const WEEKS_PER_YEAR = 52
const STARTING_CASH = 5000
const STARTING_YEAR = 1994
const STARTING_WEEK = 1
const ERA1_START_YEAR = 1994
const ERA1_END_YEAR = 1999
const ERA1_REVENUE_TARGET = 10000 // $10K/month
const MAX_STAFF_ERA1 = 10
const PLAYER_FULFILLMENT_RATE = 12 // orders/week player can pack alone
const BASE_ORGANIC_TRAFFIC = 50 // visitors/week with no marketing
const BASE_CONVERSION_RATE = 0.05 // 5% of visitors buy
const BASE_WEBSITE_QUALITY = 0.2 // 0.0 to 1.0
const NUM_COMPETITORS_ERA1 = 3
const SHIPPING_PER_POUND = 2 // what it costs you to post an order
const DEBT_LIMIT = 5000 // how far below zero the bank lets you go
const LIQUIDATION_RATE = 0.5 // share of its cost a clearance buyer pays for stock
const CAMPAIGN_WEEKS = 4
const HIGHEST_PRICE = 1e12 // a saved game can't hold Infinity

// How many people are online, compared with January 1994. Counts run from the
// start of each year and grow smoothly in between.
const MARKET_SIZE = { 1994: 1, 1995: 1.4, 1996: 2, 1997: 2.8, 1998: 3.8, 1999: 5, 2000: 6.5 }
const RANDOM_EVENT_CHANCE = 0.08 // 8% per tick
const RANDOM_EVENT_COOLDOWN = 10 // turns between repeat
const MAX_CAMPAIGNS_PER_CHANNEL = 3 // max concurrent campaigns of the same channel type

// Website downtime penalty (FB-02 / D-05): single-week hit dropping customer
// satisfaction by 10 percentage points (0.10 on the 0..1 scale). Normal
// recovery happens over 3-5 weeks via the fulfillment-based satisfaction loop.
const OUTAGE_SATISFACTION_DROP = 0.1

// Y2K consultant costs (FLAV-07 / D-10). Pay Now deducts on cold-call tick;
// Pay Later deducts in week 40 of 1999 via deferred effect.
const Y2K_CONSULTANT_COST_NOW = 50000
const Y2K_CONSULTANT_COST_LATER = 150000

// Volume discount tiers (ECON-09) — discount fraction applied to buyCost at purchase
const VOLUME_DISCOUNT_TIERS = [
  { minQty: 100, discount: 0.2 },
  { minQty: 50, discount: 0.15 },
  { minQty: 25, discount: 0.1 },
  { minQty: 10, discount: 0.05 },
]

// Customer satisfaction thresholds and deltas (ECON-12)
const SATISFACTION_GOOD_THRESHOLD = 0.9 // fulfillment rate above this → satisfaction improves
const SATISFACTION_BAD_THRESHOLD = 0.5 // fulfillment rate below this → satisfaction decays fast
const SATISFACTION_GOOD_DELTA = 0.02 // per-tick increase
const SATISFACTION_BAD_DELTA = -0.05 // per-tick decrease (below threshold)
const SATISFACTION_NEUTRAL_DELTA = -0.01 // per-tick decay (between thresholds)

// When the player's computer changes, by release date.
const ERA_TRANSITIONS = [{ year: 1995, week: 34, label: 'Windows 95' }] // August 24, 1995
const INTERNET_EXPLORER_DATE = { year: 1996, week: 33 } // version 3, August 1996

// ===== productsEra1 =====

const productsEra1 = [
  {
    id: 'books_general',
    name: 'General Books',
    category: 'books',
    buyCost: 3,
    sellPrice: 8.99,
    baseSellPrice: 8.99,
    storageCostPerUnit: 0.05,
    demandBase: 15,
    weight: 1,
  },
  {
    id: 'cds_music',
    name: 'Music CDs',
    category: 'cds',
    buyCost: 4,
    sellPrice: 12.99,
    baseSellPrice: 12.99,
    storageCostPerUnit: 0.03,
    demandBase: 10,
    weight: 0.3,
  },
  {
    id: 'vhs_tapes',
    name: 'VHS Tapes',
    category: 'media',
    buyCost: 5,
    sellPrice: 14.99,
    baseSellPrice: 14.99,
    storageCostPerUnit: 0.06,
    demandBase: 8,
    weight: 0.5,
  },
  {
    id: 'software_boxed',
    name: 'Boxed Software',
    category: 'software',
    buyCost: 15,
    sellPrice: 39.99,
    baseSellPrice: 39.99,
    storageCostPerUnit: 0.08,
    demandBase: 4,
    weight: 1.5,
  },
  {
    id: 'electronics_accessories',
    name: 'Computer Accessories',
    category: 'electronics',
    buyCost: 8,
    sellPrice: 24.99,
    baseSellPrice: 24.99,
    storageCostPerUnit: 0.1,
    demandBase: 5,
    weight: 1,
  },
  {
    id: 'toys_games',
    name: 'Board Games & Toys',
    category: 'toys',
    buyCost: 6,
    sellPrice: 19.99,
    baseSellPrice: 19.99,
    storageCostPerUnit: 0.12,
    demandBase: 6,
    weight: 2,
  },
]

// ===== channelsEra1 =====

const channelsEra1 = [
  {
    id: 'word_of_mouth',
    name: 'Word of Mouth',
    description: 'Tell friends and family. Free but slow.',
    costPerWeek: 0,
    baseImpressions: 20,
    baseClickRate: 0.15,
    unlockYear: 1994,
    flavorText: 'You mention your website at every dinner party.',
    adPreview: "Hey, have you seen my website? It's at www.yourco.com!",
    historicalNote:
      'Before social media, word of mouth meant literally telling people at BBQs and office water coolers.',
  },
  {
    id: 'newspaper_classifieds',
    name: 'Newspaper Classifieds',
    description: 'Small ads in the local paper.',
    costPerWeek: 25,
    baseImpressions: 200,
    baseClickRate: 0.02,
    unlockYear: 1994,
    flavorText: 'FOR SALE: Everything. Visit us on the World Wide Web!',
    adPreview:
      '═══════════════════════\n  SHOP ONLINE NOW!  \n  www.yourco.com\n  Books • Electronics\n  FREE shipping!\n═══════════════════════',
    historicalNote:
      'In 1994, most people still found businesses through the newspaper. Online shopping was barely a concept.',
  },
  {
    id: 'local_radio',
    name: 'Local Radio Spot',
    description: '30-second ad on local AM/FM radio.',
    costPerWeek: 75,
    baseImpressions: 500,
    baseClickRate: 0.01,
    unlockYear: 1994,
    flavorText: "Visit w-w-w dot yourco dot com. That's three w's!",
    adPreview: '🎙\uFE0F "Visit double-u double-u double-u dot yourco dot com — that\'s Y-O-U-R-C-O!"',
    historicalNote:
      "DJs struggled to read URLs on air. Listeners had to memorize them — there was no Shazam or 'OK Google'.",
  },
  {
    id: 'yellow_pages',
    name: 'Yellow Pages Listing',
    description: 'Annual listing in the phone book.',
    costPerWeek: 15,
    baseImpressions: 100,
    baseClickRate: 0.03,
    unlockYear: 1994,
    flavorText: 'Let your fingers do the walking... to your website.',
    adPreview:
      '┌─────────────────┐\n│  📒 YOURCO      │\n│  Internet Store  │\n│  www.yourco.com  │\n│  ☎ 555-0199     │\n└─────────────────┘',
    historicalNote:
      "The Yellow Pages was THE way to find businesses. 'Let your fingers do the walking' was their famous slogan.",
  },
  {
    id: 'banner_ads',
    name: 'Web Banner Ads',
    description: 'Blinking GIF banners on popular websites.',
    costPerWeek: 50,
    baseImpressions: 1000,
    baseClickRate: 0.05,
    unlockYear: 1994,
    unlockWeek: 43, // the first banners ran on October 27
    flavorText: 'CLICK HERE!!! You are the 1,000,000th visitor!!!',
    adPreview:
      '╔═══════════════════════════════════════╗\n║  🌟 CLICK HERE! 🌟  YOU WON!!!  🌟  ║\n║  >>>  www.yourco.com  <<<            ║\n║  🎉 FREE SHIPPING ON ALL ORDERS! 🎉 ║\n╚═══════════════════════════════════════╝',
    historicalNote:
      'Some of the first banner ads ran on HotWired.com in October 1994, including one from AT&T. About 44% of the people who saw it clicked.',
  },
  {
    id: 'aol_keywords',
    name: 'AOL Keywords',
    description: 'Reserve a keyword on America Online.',
    costPerWeek: 100,
    baseImpressions: 800,
    baseClickRate: 0.04,
    unlockYear: 1997,
    flavorText: "AOL Keyword: YOURCO. You've got mail... and orders!",
    adPreview:
      "┌──────────────────────────┐\n│  📧 You've Got Mail!     │\n│                          │\n│  AOL Keyword: YOURCO     │\n│  [Go!]                   │\n└──────────────────────────┘",
    historicalNote:
      "AOL passed 10 million members around the end of 1997. 'AOL Keyword' was the 90s equivalent of 'Google it.' Businesses paid thousands for premium keywords.",
  },
  {
    id: 'web_directory',
    name: 'Web Directory Listing',
    description: 'Submit your store to Yahoo! and other web directories.',
    costPerWeek: 20,
    baseImpressions: 600,
    baseClickRate: 0.04,
    unlockYear: 1994,
    flavorText:
      'Real people sort these lists by hand. Being on one is like being in the Yellow Pages of the internet.',
    adPreview:
      '📁 Yahoo! Directory\n └─ Business and Economy\n    └─ Shopping\n       └─ ★ yourco.com — Books & More',
    historicalNote:
      'Before Google, Yahoo! hand-categorized websites into a directory. Getting listed was like being in the phone book of the internet.',
  },
  {
    id: 'email_newsletter',
    name: 'Email Newsletter',
    description: 'Send a weekly promotional email to your customer list.',
    costPerWeek: 30,
    baseImpressions: 400,
    baseClickRate: 0.08,
    unlockYear: 1995,
    flavorText: 'No spam filters yet! Your open rate is basically 100%. Enjoy it while it lasts.',
    adPreview:
      "From: deals@yourco.com\nTo: customer@aol.com\nSubject: 🔥 This Week's Deals!\n\nDear Valued Customer,\nCheck out our latest products...",
    historicalNote:
      "No spam filters existed yet. Open rates were nearly 100%. This golden age of email marketing wouldn't last.",
  },
  {
    id: 'link_exchange',
    name: 'Link Exchange',
    description: 'Trade links with other websites. Free but low quality.',
    costPerWeek: 0,
    baseImpressions: 40,
    baseClickRate: 0.02,
    unlockYear: 1994,
    flavorText: 'You put their banner on your page, they put yours on theirs. Very Web 1.0.',
    adPreview:
      '<a href="yourco.com">\n  <img src="banner.gif"\n   width="468" height="60">\n</a>\n<!-- They put yours on theirs -->',
    historicalNote:
      'Link exchanges were early web growth hacking. From 1996, a company called LinkExchange swapped 468x60 banners between member sites. It had about 400,000 of them when Microsoft bought it in 1998.',
  },
  {
    id: 'usenet_ads',
    name: 'Usenet Posting',
    description: 'Advertise in relevant Usenet newsgroups. Cheap and spammy.',
    costPerWeek: 10,
    baseImpressions: 300,
    baseClickRate: 0.005,
    unlockYear: 1994,
    flavorText: "Canter & Siegel did this in 1994. The internet never forgave them. But hey, it's only $10.",
    adPreview:
      'From: marketing@yourco.com\nNewsgroups: alt.shopping, rec.arts.books\nSubject: $$$ HUGE SALE AT YOURCO.COM $$$\n\nVISIT NOW FOR AMAZING DEALS!!!',
    historicalNote:
      "In April 1994, the law firm Canter & Siegel posted an ad for immigration services to thousands of newsgroups. It wasn't the first spam, but it was the one everybody remembers.",
  },
]

// ===== staffRoles =====

// Salary Philosophy — Era 1 (1994-1999):
// Warehouse: $120/wk (~$6.25/hr, realistic 1994 part-time labor).
//   Adds 40 orders/wk. Viable when margin * orders > salary.
//   At $3 net/book, 40 orders = $120 profit. Break-even at hire. Profitable above.
// Marketer: $350/wk. Pays for itself when active campaign spend >= $233/wk.
//   (350 / 1.5 = 233 — the additional impressions generate ~50% more orders)
// Web Developer: $450/wk. Value is in dev queue speed, not traffic directly.
// Copywriter: $300/wk. Conversion rate boost compounds with traffic growth.
// CS Rep: $200/wk. Trust and satisfaction improvement.
const staffRoles = [
  {
    id: 'warehouse_worker',
    name: 'Warehouse Worker',
    role: 'warehouse',
    salaryWeekly: 120,
    baseEffectiveness: 1.0,
    description:
      'Packs and ships orders. Handles ~40 packages/week. Hire when you are losing orders you cannot fulfill alone.',
    isManager: false,
  },
  {
    id: 'web_developer',
    name: 'Web Developer',
    role: 'developer',
    salaryWeekly: 450,
    baseEffectiveness: 0.6,
    description:
      'Improves your website faster. Better site = higher conversion rate. Worth hiring once you have a backlog of dev work.',
    isManager: false,
  },
  {
    id: 'marketer',
    name: 'Marketing Person',
    role: 'marketer',
    salaryWeekly: 350,
    baseEffectiveness: 0.5,
    description:
      'Boosts ALL active campaign performance by 50%. Pays for itself if you run $150+/week in campaigns.',
    isManager: false,
  },
  {
    id: 'copywriter',
    name: 'Copywriter',
    role: 'copywriter',
    salaryWeekly: 300,
    baseEffectiveness: 0.5,
    description:
      'Writes better ad copy. Improves conversion rate. Worth hiring when traffic is high but conversion is low.',
    isManager: false,
  },
  {
    id: 'customer_service',
    name: 'Customer Service Rep',
    role: 'cs',
    salaryWeekly: 200,
    baseEffectiveness: 0.6,
    description: 'Handles complaints and builds customer trust. Reduces order cancellations.',
    isManager: false,
  },
]

// ===== techUpgradesEra1 =====

const techUpgradesEra1 = [
  {
    id: 'basic_html_site',
    name: 'Basic HTML Website',
    description: 'A simple homepage with product listings.',
    cost: 0,
    devWeeks: 0,
    qualityBoost: 0,
    conversionBoost: 0,
    prerequisite: null,
    flavorText: 'Welcome to my website! Under construction...',
    isDefault: true,
  },
  {
    id: 'product_pages',
    name: 'Individual Product Pages',
    description: 'Each product gets its own page.',
    cost: 200,
    devWeeks: 2,
    qualityBoost: 0.1,
    conversionBoost: 0.02,
    prerequisite: 'basic_html_site',
    flavorText: 'Now with individual pages!',
  },
  {
    id: 'shopping_cart',
    name: 'Shopping Cart',
    description: 'Customers can add multiple items.',
    cost: 500,
    devWeeks: 3,
    qualityBoost: 0.15,
    conversionBoost: 0.03,
    prerequisite: 'product_pages',
    flavorText: 'Add to Cart! Revolutionary technology.',
  },
  {
    id: 'search_bar',
    name: 'Search Functionality',
    description: 'Let customers find products.',
    cost: 300,
    devWeeks: 2,
    qualityBoost: 0.1,
    conversionBoost: 0.02,
    prerequisite: 'product_pages',
    flavorText: 'Search our catalog of dozens of products!',
  },
  {
    id: 'secure_checkout',
    name: 'SSL Secure Checkout',
    description: 'Customers trust you with their credit card.',
    cost: 800,
    devWeeks: 4,
    qualityBoost: 0.2,
    conversionBoost: 0.05,
    prerequisite: 'shopping_cart',
    flavorText: 'This site is SECURE. Your credit card is safe. Probably.',
  },
  {
    id: 'hit_counter',
    name: 'Hit Counter',
    description: 'Show off visitor count. Very 1996.',
    cost: 0,
    devWeeks: 0,
    qualityBoost: 0,
    conversionBoost: 0,
    prerequisite: 'basic_html_site',
    flavorText: 'You are visitor #000047!',
  },
  {
    id: 'price_comparison_script',
    name: 'Price Comparison Script',
    description:
      'A Perl script that checks competitor websites and logs their prices. You run it manually each week.',
    cost: 400,
    devWeeks: 3,
    qualityBoost: 0,
    conversionBoost: 0,
    prerequisite: 'product_pages',
    flavorText:
      'You wrote a script that loads five pages and grep-s for dollar signs. It works surprisingly well.',
  },
]

// ===== vcFunding =====

const fundingRoundsEra1 = [
  {
    id: 'friends_family',
    name: 'Friends & Family Round',
    amount: 2000,
    equityPercent: 5,
    requirement: 'Available from day one',
    requirementCheck: {
      metric: 'turnNumber',
      minValue: 0,
    },
    growthExpectation: 5,
    vcName: 'Uncle Bob',
    description:
      "Your uncle Bob believes in the internet. He saw something on CNN about the information superhighway and figures you know what you're doing. Low expectations. High awkwardness at Thanksgiving.",
  },
  {
    id: 'angel_investor',
    name: 'Angel Investment',
    amount: 15000,
    equityPercent: 15,
    requirement: 'Requires $500/month revenue',
    requirementCheck: {
      metric: 'monthlyRevenue',
      minValue: 500,
    },
    growthExpectation: 10,
    vcName: 'Harold Fitch',
    description:
      "A retired tech exec who made his money in semiconductors during the 80s. He's been looking for the next big thing since his company was acquired. Moderate growth expectations — he's patient but not stupid.",
  },
  {
    id: 'seed_vc',
    name: 'Seed Round (VC)',
    amount: 75000,
    equityPercent: 25,
    requirement: 'Requires $2,000/month revenue',
    requirementCheck: {
      metric: 'monthlyRevenue',
      minValue: 2000,
    },
    growthExpectation: 15,
    vcName: 'Kline & Parker',
    description:
      'A Kline & Parker associate found your site in a web directory and wants to schedule a call. These are serious people from Sand Hill Road. High growth expectations. They will email. Frequently.',
  },
  {
    id: 'series_a',
    name: 'Series A',
    amount: 250000,
    equityPercent: 30,
    requirement: 'Requires $5,000/month revenue',
    requirementCheck: {
      metric: 'monthlyRevenue',
      minValue: 5000,
    },
    growthExpectation: 20,
    vcName: 'Redwood Crest Capital',
    description:
      'The big leagues. They want 10x growth in 2 years and they\'re not joking. "Profit is for accountants," they\'ll tell you. "Growth is for visionaries." They will install quarterly reporting and a board observer seat.',
  },
]

// ===== eventsEra1 =====

const scriptedEventsEra1 = [
  {
    id: 'amazon_launches',
    title: 'Amazon.com Launches!',
    year: 1995,
    week: 29, // July 16
    isScripted: true,
    description: 'A company called Amazon has started selling books online from a garage near Seattle.',
    flavorText: "'Who would buy a book they can't flip through?' — the man at your local bookshop",
    choices: [
      { id: 'ignore', text: "They're just selling books. No threat.", effects: {} },
      {
        id: 'study',
        text: "Study their approach — learn what they're doing right.",
        effects: { brandAwareness: 0.02, websiteQuality: 0.05 },
      },
    ],
  },
  {
    id: 'google_founded',
    title: 'Google: A New Search Engine',
    year: 1998,
    week: 36, // incorporated September 4
    isScripted: true,
    description: 'Two Stanford students have launched a search engine called Google.',
    flavorText: "'Why would anyone need another search engine?' — AltaVista user",
    choices: [
      {
        id: 'submit_site',
        text: 'Spend $50 tidying your pages so Google can read them.',
        effects: { cash: -50, brandAwareness: 0.05 },
      },
      { id: 'wait', text: 'Wait and see. AltaVista works fine.', effects: {} },
    ],
  },
  {
    id: 'ebay_grows',
    title: 'eBay Auction Fever',
    year: 1997,
    week: 36, // AuctionWeb became eBay in September
    isScripted: true,
    description: "eBay's auction model is exploding. Some of your customers are going there instead.",
    flavorText: "'You paid HOW much for a Beanie Baby?'",
    choices: [
      {
        id: 'list_on_ebay',
        text: 'List some products on eBay too.',
        effects: { brandAwareness: 0.03, weeklyRevenueBonus: 100 },
      },
      { id: 'stay_independent', text: 'Stay focused on your own site.', effects: { websiteQuality: 0.03 } },
    ],
  },
]

const randomEventsEra1 = [
  {
    id: 'viral_product',
    title: 'Surprise Bestseller!',
    year: 0,
    isScripted: false,
    description: 'One of your products was mentioned on a popular TV show. Orders are flooding in!',
    flavorText: "'And you can get it online at...'",
    choices: [
      { id: 'rush_restock', text: 'Rush order more stock. ($500)', effects: { cash: -500, stockBoost: 50 } },
      {
        id: 'sell_out',
        text: 'Sell what you have and ride the wave.',
        effects: { customerSatisfaction: -0.05 },
      },
    ],
  },
  {
    id: 'shipping_disaster',
    title: 'Lost Shipment!',
    year: 0,
    isScripted: false,
    description: 'The postal service lost a batch of your outgoing orders.',
    flavorText: "'Where is my package?!' — 15 angry emails",
    choices: [
      {
        id: 'reship_free',
        text: 'Reship everything for free. ($200)',
        effects: { cash: -200, customerSatisfaction: 0.05 },
      },
      {
        id: 'blame_usps',
        text: 'Apologize and blame the post office.',
        effects: { customerSatisfaction: -0.08 },
      },
    ],
  },
  {
    id: 'competitor_price_war',
    title: 'Price War!',
    year: 0,
    isScripted: false,
    description: 'A competitor has slashed prices. Your sales are dipping.',
    flavorText: "'Online retailer promises lowest prices — guaranteed!'",
    choices: [
      {
        id: 'match_prices',
        text: 'Match them. Cuts all your prices by 15% until you raise them again.',
        effects: { marginModifier: -0.15, customerSatisfaction: 0.03 },
      },
      {
        id: 'focus_service',
        text: 'Compete on service instead.',
        effects: { websiteQuality: 0.05, brandAwareness: 0.02 },
      },
    ],
  },
  {
    id: 'server_outage',
    title: 'Website Down!',
    year: 0,
    isScripted: false,
    description: 'Your web host had an outage. Site was down for 2 days.',
    flavorText: 'ERROR 503: Service Unavailable',
    choices: [
      {
        id: 'upgrade_hosting',
        text: 'Upgrade to better hosting. ($500 one-time)',
        effects: { cash: -500, websiteQuality: 0.1 },
      },
      {
        id: 'accept_risk',
        text: "Hope it doesn't happen again.",
        effects: { websiteOutage: { cause: 'Shared hosting provider went dark' } },
      },
    ],
  },
  {
    id: 'ddos_attack',
    title: 'Site Flooded With Traffic!',
    year: 0,
    isScripted: false,
    description:
      'Something is hammering your web server — requests flooding in too fast to serve. Legitimate customers cannot reach your store.',
    flavorText: 'modem.log: connection refused × 50,000',
    choices: [
      {
        id: 'ride_it_out',
        text: 'Ride it out. Maybe it stops on its own.',
        effects: { websiteOutage: { cause: 'Traffic flood attack' } },
      },
      {
        id: 'pay_for_mitigation',
        text: 'Pay your ISP for emergency filtering. ($300)',
        effects: { cash: -300, customerSatisfaction: -0.02 },
      },
    ],
  },
  {
    id: 'isp_outage',
    title: 'ISP Outage Knocks You Offline!',
    year: 0,
    isScripted: false,
    description:
      'Your Internet service provider had a regional outage. Your store was unreachable for most of the week.',
    flavorText: '"We apologize for the inconvenience." — a form letter from your ISP',
    choices: [
      {
        id: 'accept',
        text: 'Nothing you can do. Accept the lost week.',
        effects: { websiteOutage: { cause: 'ISP regional outage' } },
      },
      {
        id: 'switch_provider',
        text: 'Switch providers mid-week. ($200 setup + hassle)',
        effects: { cash: -200, customerSatisfaction: -0.03, websiteQuality: 0.05 },
      },
    ],
  },
  {
    id: 'employee_quits',
    title: 'Employee Quits!',
    year: 0,
    fromYear: 1995,
    isScripted: false,
    description: 'One of your employees got a better offer at a dot-com startup.',
    flavorText: "'Sorry boss, they offered stock options!'",
    choices: [
      {
        id: 'counter_offer',
        text: 'Counter-offer with a 30% raise.',
        effects: { salaryIncreasePercent: 30 },
      },
      { id: 'let_go', text: 'Wish them well.', effects: { loseRandomEmployee: 1 } },
    ],
  },
  {
    id: 'holiday_book_rush',
    title: 'Holiday Book Rush!',
    year: 0,
    weeks: [46, 51],
    category: 'books',
    isScripted: false,
    description:
      'The holiday season has arrived and everyone is buying books online. Orders are flooding in!',
    flavorText: '"I am not setting foot in that mall again." — your first customer of the day',
    choices: [
      {
        id: 'stock_up',
        text: 'Order 60 extra books. ($180)',
        effects: {
          cash: -180,
          restock: { category: 'books', units: 60 },
          demandSurge: { category: 'books', multiplier: 2.5, weeks: 3 },
        },
      },
      {
        id: 'ride_it',
        text: 'Sell through what you have and enjoy the wave.',
        effects: {
          demandSurge: { category: 'books', multiplier: 2.5, weeks: 3 },
        },
      },
    ],
  },
  {
    id: 'back_to_school_electronics',
    title: 'Back-to-School Electronics Surge!',
    year: 0,
    fromYear: 1996,
    weeks: [31, 36],
    category: 'electronics',
    isScripted: false,
    description:
      'Schools are buying computers for classrooms and students want gadgets. Electronics demand is up.',
    flavorText: 'The White House wants every classroom connected to the internet by 2000.',
    choices: [
      {
        id: 'promote_electronics',
        text: 'Promote your electronics heavily this week.',
        effects: {
          demandSurge: { category: 'electronics', multiplier: 2.0, weeks: 2 },
          brandAwareness: 0.01,
        },
      },
      {
        id: 'normal_ops',
        text: 'Keep operating as normal.',
        effects: {
          demandSurge: { category: 'electronics', multiplier: 2.0, weeks: 2 },
        },
      },
    ],
  },
  {
    id: 'music_album_release',
    title: 'Massive Album Release!',
    year: 0,
    category: 'cds',
    isScripted: false,
    description:
      'A blockbuster album just dropped. Music fans are buying CDs faster than you can stock them.',
    flavorText: '"The record store sold out. Do YOU have it?" — 40 emails since breakfast',
    choices: [
      {
        id: 'rush_music_stock',
        text: 'Rush order 60 extra CDs. ($300)',
        effects: {
          restock: { category: 'cds', units: 60 },
          demandSurge: { category: 'cds', multiplier: 3.0, weeks: 2 },
          cash: -300,
        },
      },
      {
        id: 'sell_existing',
        text: 'Sell what you have. The surge will benefit you regardless.',
        effects: {
          demandSurge: { category: 'cds', multiplier: 3.0, weeks: 2 },
        },
      },
    ],
  },
]

// ===== customerInsights =====

const customerConcerns = [
  {
    id: 'site_legitimacy',
    title: 'Is this site legit?',
    description: '"I\'ve never heard of this company. How do I know they won\'t just take my money?"',
    impact: 'Many visitors leave immediately without browsing. Trust is the #1 barrier to any purchase.',
    solution: 'Add individual product pages to look more professional, then get SSL Secure Checkout.',
    solutionFeature: 'secure_checkout',
    severity: 'critical',
    minYear: 1994,
    maxYear: 1999,
  },
  {
    id: 'credit_card_fear',
    title: "I'm not entering my credit card on the internet!",
    description:
      '"My cousin said hackers can steal your credit card number the moment you type it online. No way."',
    impact:
      "Without SSL encryption, virtually no one will complete a purchase. This is the era's defining obstacle.",
    solution: 'Build SSL Secure Checkout — the padlock icon that tells customers their data is encrypted.',
    solutionFeature: 'secure_checkout',
    severity: 'critical',
    minYear: 1994,
    maxYear: 1997,
  },
  {
    id: 'cant_find_products',
    title: "I can't find what I'm looking for",
    description: '"I scrolled through every page and still couldn\'t find what I wanted. I just gave up."',
    impact: 'Customers abandon before they even consider buying. Traffic is wasted without discoverability.',
    solution: 'Build a Search Bar so customers can find products instantly.',
    solutionFeature: 'search_bar',
    severity: 'major',
    minYear: 1994,
    maxYear: 1999,
  },
  {
    id: 'no_shopping_cart',
    title: 'I have to checkout separately for every item',
    description:
      '"I wanted to buy three things but had to go through the whole checkout process each time. Forget it."',
    impact: 'Average order value stays low. Customers who want multiple items often abandon entirely.',
    solution: 'Build a Shopping Cart so customers can buy multiple items in one transaction.',
    solutionFeature: 'shopping_cart',
    severity: 'major',
    minYear: 1994,
    maxYear: 1999,
  },
  {
    id: 'no_stock_info',
    title: "How do I know if it's in stock?",
    description:
      '"I ordered something and then got an email three days later saying it was out of stock. Terrible."',
    impact: 'Failed orders destroy customer satisfaction and generate refund costs.',
    solution: 'Build Individual Product Pages to show real-time inventory status.',
    solutionFeature: 'product_pages',
    severity: 'minor',
    minYear: 1994,
    maxYear: 1999,
  },
  {
    id: 'slow_shipping',
    title: 'Shipping takes too long',
    description: '"Ordered two weeks ago. Still waiting. This is why I shop at the mall."',
    impact: 'Low satisfaction scores and repeat purchase rates. Customers tell their friends to avoid you.',
    solution: 'Hire warehouse workers to increase fulfillment capacity and speed up shipping.',
    solutionFeature: null,
    severity: 'major',
    minYear: 1994,
    maxYear: 1999,
  },
  {
    id: 'no_customer_service',
    title: 'I never got a response to my email',
    description:
      '"I emailed them about a problem two weeks ago. Complete silence. Are these people even real?"',
    impact: 'Unresolved issues become chargebacks and negative word-of-mouth. Satisfaction tanks.',
    solution: 'Hire a Customer Service Rep to handle inquiries and complaints.',
    solutionFeature: null,
    severity: 'major',
    minYear: 1995,
    maxYear: 1999,
  },
  {
    id: 'slow_modem',
    title: 'The site loads too slowly on my modem',
    description:
      '"I\'m on a 14.4k modem and your site takes five minutes to load. I\'m going back to the catalog."',
    impact: 'High bounce rates before customers even see your products. A 90s reality with no easy fix.',
    solution: null,
    solutionFeature: null,
    severity: 'minor',
    minYear: 1994,
    maxYear: 1999,
  },
  {
    id: 'online_scam_fear',
    title: 'My friend got scammed buying online',
    description: '"My coworker ordered from some website and never got his stuff. I\'m not risking it."',
    impact: 'General fear of online commerce spreads through word of mouth, suppressing all traffic.',
    solution: 'SSL Secure Checkout and a track record of fulfilled orders gradually rebuild trust.',
    solutionFeature: 'secure_checkout',
    severity: 'critical',
    minYear: 1994,
    maxYear: 1996,
  },
]

// ===== websiteBugs =====

const DEVELOPER_EXCUSES = [
  "That's not a bug, it's a feature.",
  'It works on my machine.',
  'Must be a caching issue. Try Ctrl+F5.',
  'The intern pushed to production again.',
  'It looked fine in Netscape 2.0...',
  "We'll fix it in the next sprint.",
  'Have you tried clearing your cookies?',
  "That's a known issue. Low priority.",
  'Our QA tested this extensively. Are you sure?',
  "It's probably a browser compatibility thing.",
  'We just shipped a hotfix. Refresh and try again.',
  'The server hamsters must be tired.',
]

const websiteBugs = [
  {
    id: 'broken-image',
    name: 'Broken Product Image',
    description: 'A product image shows a broken image icon instead of the actual photo.',
    reportText: 'Product image is not loading — customers see a broken icon!',
    returnChance: 0.3,
  },
  {
    id: 'price-nan',
    name: 'Price Shows NaN',
    description: 'One product price displays as "$NaN" instead of the actual price.',
    reportText: 'A product price shows "$NaN" — customers can\'t see the real price!',
    returnChance: 0.2,
  },
  {
    id: 'wrong-link-color',
    name: 'Links Are Wrong Color',
    description: 'Hyperlinks appear green instead of the standard blue.',
    reportText: 'Links are green instead of blue — customers might not recognize them as clickable!',
    returnChance: 0.4,
  },
  {
    id: 'construction-gif',
    name: 'Under Construction Banner',
    description: 'An "Under Construction" banner appears in the header that shouldn\'t be there anymore.',
    reportText: 'The "Under Construction" banner is back! We launched weeks ago!',
    returnChance: 0.5,
  },
  {
    id: 'counter-negative',
    name: 'Negative Visitor Counter',
    description: 'The visitor counter shows a negative number.',
    reportText: 'The visitor counter shows "-42 visitors" — that\'s not good for confidence!',
    returnChance: 0.3,
  },
  {
    id: 'marquee-backwards',
    name: 'Backwards Marquee',
    description: 'The scrolling marquee text is moving right-to-left instead of left-to-right.',
    reportText: 'The scrolling announcement is going backwards!',
    returnChance: 0.4,
  },
  {
    id: 'overlapping-text',
    name: 'Overlapping Text',
    description: 'Product description text overlaps with the price column.',
    reportText: "Text is overlapping — customers can't read the product descriptions!",
    returnChance: 0.2,
  },
  {
    id: 'missing-button',
    name: 'Buy Button Missing',
    description: 'The "Add to Cart" button is invisible on one product.',
    reportText: 'The Buy button disappeared from a product listing!',
    returnChance: 0.3,
  },
  {
    id: 'wrong-year',
    name: 'Wrong Copyright Year',
    description: 'The footer copyright says "© 1987" instead of the current year.',
    reportText: 'The copyright year says 1987 — looks like we forgot to update it!',
    returnChance: 0.6,
  },
  {
    id: 'tiled-bg-glitch',
    name: 'Background Tile Glitch',
    description: 'The tiled background pattern has a visible seam/misalignment.',
    reportText: 'The background pattern has an ugly seam running through it!',
    returnChance: 0.4,
  },
]

// ===== yearlyFlashbacksEra1 =====

const yearlyFlashbacksEra1 = [
  {
    year: 1994,
    headline: 'The Web goes commercial',
    bullets: [
      'Jeff Bezos founded Amazon in a garage near Seattle. It would not sell a book until 1995.',
      'The first banner ad ran on HotWired.com — click-through rate: 44%.',
      'Yahoo! launched as a hand-curated directory of websites.',
    ],
  },
  {
    year: 1995,
    headline: 'The IPO and the auction',
    bullets: [
      'Netscape went public in August. The shares doubled on the first day, valuing it at $2.9B.',
      'Pierre Omidyar launched AuctionWeb (later eBay) on Labor Day weekend.',
      'Microsoft shipped Windows 95 and Internet Explorer 1.0.',
    ],
  },
  {
    year: 1996,
    headline: 'Free email and browser wars',
    bullets: [
      'Hotmail launched — the first popular web-based email service.',
      "Yahoo! IPO'd; its stock nearly tripled on day one.",
      'Macromedia Flash 1.0 arrived, setting up the animated web.',
    ],
  },
  {
    year: 1997,
    headline: 'Dial-up America Online',
    bullets: [
      'AOL passed 10 million subscribers; "You\'ve got mail" became a catchphrase.',
      'Microsoft bought Hotmail for ~$400M, its largest deal yet.',
      'Amazon went public at $18/share.',
    ],
  },
  {
    year: 1998,
    headline: 'A search engine called Google',
    bullets: [
      'Larry Page and Sergey Brin incorporated Google in a Menlo Park garage.',
      'PayPal was founded as Confinity, focused on Palm Pilot payments.',
      'America Online acquired Netscape for $4.2B.',
    ],
  },
  {
    year: 1999,
    headline: 'Bubble crest',
    bullets: [
      'Pets.com introduced its sock puppet. A Super Bowl ad and an IPO were weeks away.',
      'Dot-com investors valued Amazon.com at over $30B despite no profits.',
      'Napster launched, and the music industry panicked.',
    ],
  },
]

function getFlashbackForYear(year) {
  return yearlyFlashbacksEra1.find((f) => f.year === year) ?? null
}

// ===== mentorEmails =====

const MENTOR_NAME = 'Dave Chen'
const MENTOR_EMAIL = 'dave@stanfordalumni.edu'

const mentorEmailTemplates = [
  {
    id: 'welcome',
    subject: 'Re: Your new online store — some advice from your old pal Dave',
    from: `${MENTOR_NAME} <${MENTOR_EMAIL}>`,
    date: 'Week 1, 1994',
    trigger: 'welcome',
    body: `Hey!

Long time no talk! Word got around the alumni listserv that you're finally doing it — starting your own online store. I *knew* you'd come around eventually. Welcome to the future, my friend.

I'm Dave Chen, your old college buddy and now your unofficial mentor in the exciting world of electronic commerce. I've been selling stuff online since 1991 — started on CompuServe with some surplus computer parts, and let me tell you, the early days were WILD. You basically had to explain to people what the internet was before you could sell them anything.

Things are moving fast. This World Wide Web thing is really starting to take off. I've heard rumbles about some guy in Seattle starting a bookstore online. (Books! On the internet! Who'd have thought.)

Here's what you need to know to get started:

1. STOCK SOME PRODUCTS — Go to your Inventory screen and add a few items. Don't go crazy, but you need something to sell. Start with things you know. Computer stuff sells well to the early-adopter crowd.

2. SPREAD THE WORD — Check out the Marketing screen. Word of Mouth is FREE, but your friends won't keep you in business by themselves. Put a small ad in the newspaper too.

3. LOOK LEGIT — People are scared to buy from a web page. Go to Tech and get some proper Product Pages built. I didn't sell a thing until I did that.

4. WATCH YOUR CASH — You've got a decent starting budget but it goes fast. Every week you're paying for storage, and if you hire people, salaries too. Don't overextend early.

5. BE PATIENT — The internet is growing every day. 1994 is still early. Your customer base will expand as more people get online.

Right now, in 1994, you're packing and shipping every box yourself out of your garage (or wherever). That means you can only handle a limited number of orders per week. If you get more orders than you can fill, people will go away mad. Keep that in mind before you run any big ads.

I'll check in on you from time to time. My email is always open.

Go get 'em!

-- Dave

---
Dave Chen, B.S. CS '89, Stanford University
CompuServe ID: 74523,2891
"The best time to start a business was yesterday. The second best is now."`,
  },
  {
    id: 'first_sale',
    subject: 'You made your first sale!! 🎉',
    from: `${MENTOR_NAME} <${MENTOR_EMAIL}>`,
    date: 'Week 1, 1994',
    trigger: 'firstSale',
    body: `Hey hey hey!!

Someone actually BOUGHT something from your store! Do you realize what that means? You are officially an electronic merchant. Pop some champagne (or Diet Coke, whatever you've got).

I remember my first CompuServe sale back in '91 — $47 for a used modem. I was shaking when I printed out the order confirmation. The feeling never really goes away.

A few things to remember as you start getting orders:

RIGHT NOW you're handling fulfillment yourself. Think of it like this: every week you can realistically pack and ship about 12 orders on your own. That's a full-time side job on top of everything else. Once you start getting more orders than that, you'll need to hire someone — a Warehouse Worker to help you pack boxes.

Also: KEEP ITEMS IN STOCK. If someone orders something and you don't have it, that's a failed order. Failed orders hurt your reputation, and reputation is everything online. Word travels fast on the internet. Bulletin boards, listservs, Usenet — people WILL talk.

The next milestone is hitting 10 orders total. After that, start thinking about what customers are actually buying and what they're skipping. That data is gold.

Keep it up!

-- Dave`,
  },
  {
    id: 'lost_orders',
    subject: 'RE: Uh oh — you are losing orders',
    from: `${MENTOR_NAME} <${MENTOR_EMAIL}>`,
    date: 'Week 1, 1994',
    trigger: 'ordersLost',
    body: `Hey,

I was watching your numbers and I see you've got some failed orders. That is NOT good, my friend. Let me explain why this matters so much.

When an order fails — whether because you're out of stock or you don't have enough people to pack boxes — that customer goes away frustrated. They might post about it on a Usenet newsgroup. They tell their friends. Building trust with online buyers is HARD because most people are still skeptical about buying things on the internet. Failed orders confirm their worst fears.

Here's what you probably need:

OPTION A: Out of stock?
  Go to the Inventory screen and restock. Keep at least a week's worth of inventory on hand at all times. Think ahead.

OPTION B: Can't fulfill fast enough?
  You need more hands. Go to the Payroll screen and hire a Warehouse Worker. Each warehouse worker packs about 40 orders a week. Yes, it costs money. But losing customers costs more in the long run.

OPTION C: Too many orders you didn't expect?
  That's a good problem to have! But scale carefully. Add staff, add inventory, then run more marketing — in that order.

Don't let this slide. Fix it this week.

-- Dave`,
  },
  {
    id: 'low_cash',
    subject: 'URGENT: Your cash is running low — read this NOW',
    from: `${MENTOR_NAME} <${MENTOR_EMAIL}>`,
    date: 'Week 1, 1994',
    trigger: 'lowCash',
    triggerValue: 1000,
    body: `Hey,

I don't want to alarm you but — your bank account is looking thin. In the startup world we call this your "burn rate" and right now yours is worrying me.

Let's diagnose:

WEEKLY EXPENSES TO CHECK:
  - Employee salaries: These go out every week no matter what. If sales are slow, salaries are killing you.
  - Campaign spending: Did you start a marketing campaign you can't afford? You can cancel it from the Marketing screen.
  - Storage costs: Holding too much unsold inventory costs money. Consider trimming stock levels.

WHAT TO DO RIGHT NOW:
  1. Look at your Ledger. What's eating your cash?
  2. If you have employees you can't afford, you may need to make tough decisions. I know, it's hard. But bankrupt companies can't pay anyone.
  3. Pause any marketing campaigns that aren't converting.
  4. Make sure your products are priced for profit, not just volume.

My rule of thumb: keep at least 4 weeks of operating expenses in the bank at all times. That's your runway. If you're below that, you're one bad week away from being done.

You can turn this around. But you need to act NOW.

-- Dave

P.S. Don't take out loans you can't repay. I've seen it happen. It doesn't end well.`,
  },
  {
    id: 'turn_10',
    subject: "Week 10 check-in — how's it going?",
    from: `${MENTOR_NAME} <${MENTOR_EMAIL}>`,
    date: 'Week 10, 1994',
    trigger: 'turnNumber',
    triggerValue: 10,
    body: `Hey,

Ten weeks in! You're a seasoned internet entrepreneur now. Relatively speaking. How's it going?

By now you should be thinking seriously about your WEBSITE. I know, you've got a basic HTML site up — everyone does. But basic HTML won't cut it for long.

Here's what I mean: right now, customers have to email you to order things (or call, god help you). That is a massive friction point. Every extra step between "I want this" and "I bought it" costs you customers.

The single biggest upgrade you can make: A SHOPPING CART.

A shopping cart lets customers add multiple items and buy them all at once. It sounds obvious, but almost nobody has one yet. It takes some development time but the conversion rate boost is significant.

Check out the Tech screen. You can queue up upgrades and your dev team (or you, if you haven't hired anyone) will work on them week by week.

Other things to think about at week 10:

- Are you in the BLACK? (Revenue > expenses every week?) If not, figure out why. Profitability matters more than growth at this stage.

- Do you have at least 3 products? Variety increases average order size.

- Have you tried Word of Mouth marketing? It's free. Run it.

Looking good. Keep going.

-- Dave`,
  },
  {
    id: 'turn_26',
    subject: 'Six months in! Time to talk marketing strategy',
    from: `${MENTOR_NAME} <${MENTOR_EMAIL}>`,
    date: 'Week 26, 1994',
    trigger: 'turnNumber',
    triggerValue: 26,
    body: `Hey,

Six months! Half a year of running an online store. That is genuinely impressive. Most people who talk about starting an internet business never actually do it. You did it.

Let's talk MARKETING because I think you might be leaving money on the table.

It's mid-1994 and some interesting new options are opening up:

ADS ON WEB PAGES: Word is that HotWired, the Wired magazine people, will start selling ad space on their site this fall. Little pictures you click on. Nobody has seen one before, which means people WILL click. Watch for it in October.

EMAIL NEWSLETTERS: Start collecting customer email addresses now. By next year you'll have enough to write to your old buyers directly. Personal. Cheap. Effective.

ONLINE CLASSIFIEDS: Bulletin boards and early web directories. Low cost, decent reach for a niche audience.

The key insight: in 1994, your competition for internet advertising is almost ZERO. Most traditional businesses don't even know the web exists yet. You have a window here. Use it.

Also — are you tracking which marketing channels are actually converting? Look at impressions vs. clicks vs. actual orders. Don't just spend money on marketing that feels good. Spend it on what works.

Half a year is great. Now let's make the second half count.

-- Dave`,
  },
  {
    id: 'year_1995',
    subject: "Happy New Year! It's 1995 — things are about to get interesting",
    from: `${MENTOR_NAME} <${MENTOR_EMAIL}>`,
    date: 'Week 1, 1995',
    trigger: 'turnNumber',
    triggerValue: 52,
    body: `Hey,

HAPPY NEW YEAR! It's 1995 and I have to tell you — things are about to get VERY interesting in our little corner of the internet.

A few things happening right now that you should know about:

NETSCAPE: Version 1.0 of their browser came out right before Christmas. The part that matters to you is something called SSL. It scrambles a credit card number on its way to your store. People have been waiting for exactly that.

PIZZA: Pizza Hut has been taking orders over the web since last summer. If people will order a pizza from a computer, they'll order anything.

WINDOWS 95: Microsoft keeps slipping the date. Now they say August. When it does ship, it's going to bring a whole new wave of regular people onto the internet. Not just techies anymore. Think about what that means for your market.

What you should do in 1995:

1. Make sure your website is modern. Basic HTML is starting to look dated. Invest in your tech stack (check the Tech screen).

2. Think about your product selection. The new users coming online in '95 have different needs than the early adopters. Who are you selling to?

3. Start thinking about scale. Can your current setup handle 2x your current orders? 5x? Start planning for growth now.

Big year ahead. Let's make it count.

-- Dave

P.S. A guy I know from D.E. Shaw quit to sell books on the web, somewhere near Seattle. Books! Probably nothing.`,
  },
  {
    id: 'win95_launch',
    subject: 'Re: Did you SEE the Windows 95 launch???',
    from: `${MENTOR_NAME} <${MENTOR_EMAIL}>`,
    date: 'Week 34, 1995',
    trigger: 'date',
    triggerDate: { year: 1995, week: 34 },
    body: `Hey,

Okay, you HAVE to have seen this. Microsoft launched Windows 95 last night at midnight and I am still processing it.

Things that actually happened:
  - Microsoft licensed the Rolling Stones' "Start Me Up" for the launch ad. MILLIONS of dollars. For one song.
  - CompUSA opened at midnight. There were LINES. Around the building. For an operating system.
  - The Empire State Building is lit red, yellow, and green right now. For a product launch.
  - Jay Leno hosted the Redmond keynote. Bill Gates did a little dance. Jay Leno.
  - Total campaign spend rumored to be $300 million. For an OS that, let me remind you, is an incremental update to 3.1.

Here's why I'm emailing you though: this is going to bring a whole new wave of regular people onto the internet. Not techies. Real humans. The Start button is genuinely easier than Program Manager. Every new PC from here on will come with Windows 95 already on it.

Which means more potential customers for you. Which means you should be thinking about how your store looks to someone whose first exposure to a computer is this week.

I'm not upgrading my own machine yet. 3.1 works fine, and I hate going first with anything from Microsoft. So I put it on YOUR computer instead. You're welcome. Tell me if it breaks.

-- Dave

P.S. If you tell me you stood in line at midnight I will never let you live it down.`,
  },
  {
    id: 'amazon_opens',
    subject: 'FWD: check this out — "amazon.com" just opened',
    from: `${MENTOR_NAME} <${MENTOR_EMAIL}>`,
    date: 'Week 29, 1995',
    trigger: 'date',
    triggerDate: { year: 1995, week: 29 },
    body: `Hey,

Forwarding this because I can't stop thinking about it.

Some guy named Jeff Bezos — ex-D.E. Shaw, went to Princeton — just opened a thing called amazon.com out of his garage in Bellevue, Washington. It sells books. Only books. The domain went live this week.

Here's the part that's interesting: their catalog is the Books-In-Print database. A million titles. That's more books than the biggest Barnes & Noble carries. They don't hold inventory — they order from Ingram wholesale when you buy. No shelf space, no overhead, infinite selection.

The story going around is that their first order, from a tester back in April, was "Fluid Concepts and Creative Analogies" by Douglas Hofstadter. Doug Hofstadter. Of all the books a first customer could buy, they picked a Hofstadter. This company is either going to be enormous or a footnote, there is no in-between.

Two thoughts:
  [Keep an eye on them.] Books are a weird beachhead but the model is replicable. If it works for books it works for music, for videos, for everything with a SKU.
  [Books won't scale.] People like bookstores. They like browsing. They like the smell. A website can't compete with that.

I'm somewhere in the middle. But if Bezos is right, the rules of retail are about to change for all of us.

Something to think about.

-- Dave

P.S. I ordered a copy of Gödel Escher Bach from them. $23.95. We'll see how long it takes to arrive.`,
  },
  {
    id: 'bob_launch',
    subject: 'FWD: Microsoft Bob — yes, this is real',
    from: `${MENTOR_NAME} <${MENTOR_EMAIL}>`,
    date: 'Week 12, 1995',
    trigger: 'date',
    triggerDate: { year: 1995, week: 12 },
    body: `Hey,

Microsoft just shipped "Bob." $99. I am not making this up.

It's an "operating environment" layered on top of Windows. Instead of
icons, you click on a cartoon living room: a filing cabinet for files,
a notepad for writing, a clock on the wall. Animated characters walk
you through every task — Rover the Dog is the default, but you can
swap in a cat, a rat, even a coffee-drinking dragon.

The PM is Melinda French. Joined Microsoft out of Duke a few years
back. She also married Bill Gates last year. Small company, weird
overlap.

I have a copy on my desk and I added a shortcut to YOUR desktop too —
just for the cultural experience. Double-click it sometime. Rover will
explain himself.

My prediction? This is a swing-and-miss. People who need this much
hand-holding don't use a computer at all. People who already use a
computer don't want a cartoon dog narrating their spreadsheet. But
Microsoft has the money to take the shot, and SOMETHING good will
come out of that animation pipeline eventually.

Mark this email. We'll come back to it.

-- Dave

P.S. The dog is genuinely charming for about thirty seconds.`,
  },
  {
    id: 'bob_discontinuation',
    subject: 'FWD: Microsoft just pulled Bob off the shelves',
    from: `${MENTOR_NAME} <${MENTOR_EMAIL}>`,
    date: 'Week 12, 1996',
    trigger: 'date',
    triggerDate: { year: 1996, week: 12 },
    body: `Hey,

Not sure if you saw this — Microsoft just pulled "Bob" off the shelves.

If you missed the whole saga: Microsoft Bob launched March 1995. $99.
It was an "operating environment" layered on top of Windows — a
cartoon living room where animated characters (a dog named Rover, a
rat named Scuzz, a dragon, etc.) walked you through running your PC.
You didn't click on a folder icon, you clicked on a cartoon filing
cabinet in a cartoon study.

It sold a few tens of thousands of copies. The reviews were
brutal.

The PM on the project — this is the part that stuck with me — was a
young woman named Melinda French. Joined Microsoft out of Duke. She
was reportedly sensible about the whole thing and has apparently
moved on to other projects. (Also: married Bill Gates on New Year's
Day 1994. Small company, weird overlap.)

The dog, Rover, is the part I can't stop thinking about. Microsoft
had engineers spend months on this animated helper character — a
dog that walks you through writing a letter. They're NOT going
to throw that work away. That animation pipeline is going to come
back. Some future version of Office is going to ship with a cartoon
helper that pops up when you start typing. Mark this email.

Sometimes Microsoft misses. Sometimes they miss BIG. But the
infrastructure they build on the way doesn't go away — it comes
back in the next product, and the next.

Anyway. I took the Bob shortcut off your desktop. Rover has gone to
live on a farm. We'll see him again.

-- Dave

P.S. The dog is genuinely charming. Don't say I didn't warn you.`,
  },
  {
    id: 'revenue_milestone',
    subject: 'You hit $1,000 in monthly revenue — this is real!',
    from: `${MENTOR_NAME} <${MENTOR_EMAIL}>`,
    date: 'Week 1, 1994',
    trigger: 'milestone',
    triggerValue: 1000,
    body: `Hey,

$1,000 in monthly revenue. One. Thousand. Dollars. Per month.

Do you realize what you've built? An actual business. On the internet. I am genuinely proud of you.

Now — and I say this with love — don't get complacent. $1,000/month is proof of concept. It means people want what you're selling and they trust you enough to pay for it. That's huge. But it's just the start.

At this revenue level, it's time to think BIGGER:

HIRE A DEVELOPER: If you don't have dedicated tech people, get them. Your website is your storefront. In the physical world, you wouldn't leave your shop looking like a mess. Your site needs to work perfectly and look professional. A good developer is worth every penny.

THINK ABOUT INVENTORY FINANCING: At $1K/month you're probably managing cash flow carefully. Consider: can you buy more inventory upfront to get better wholesale prices? Bulk purchasing from suppliers can dramatically improve your margins.

CUSTOMER ACQUISITION COST: Do you know what it costs you to acquire each customer? Take your total marketing spend and divide by new customers. If that number is higher than your average order profit, you have a problem. If it's lower, SCALE IT UP.

THE QUESTION EVERYONE ASKS: "Should I quit my day job?" I'm not going to answer that for you. But at $1K/month with a growth trend, it's at least worth doing the math.

This is real. You built something real.

Keep going. I'll be here.

-- Dave

---
Dave Chen, B.S. CS '89, Stanford University
"First $1,000 is the hardest. Then it gets weird."`,
  },
]

// ===== emailChainsEra1 =====

// Yahoo Directory chain — FLAV-06.
// Arrives in week 4 of 1995, once yahoo.com existed. Three reminders, four weeks
// apart, then the listing is approved. Submitting again only adds seven weeks.
const yahooChain = {
  id: 'yahoo_submission',
  initialStepId: 'initial',
  steps: [
    {
      id: 'initial',
      subject: 'Re: Your Yahoo! Directory submission — received',
      body: `From: directory-admin@yahoo.com
To: you@yourdomain.com
Subject: Re: Your Yahoo! Directory submission — received

Thank you for submitting your site to the Yahoo! Directory.

    Status: Pending review

Our editorial team reviews every submission by hand to
ensure directory quality. Current review time is approximately 3-6 weeks.
You will receive a notification email when a decision has been reached.

While you wait, please do NOT resubmit. Duplicate submissions are placed
at the back of the queue.

Thank you for your patience,

-- Yahoo! Directory Editorial Team`,
      choices: [
        { id: 'submit_again', text: '[Submit again]', nextStepId: 'duplicate' },
        { id: 'wait_patiently', text: '[Wait patiently]' },
      ],
    },
    {
      id: 'reminder',
      subject: 'Re: Your Yahoo! Directory submission — still pending',
      body: `From: directory-admin@yahoo.com
To: you@yourdomain.com
Subject: Re: Your Yahoo! Directory submission — still pending

A quick update on your Yahoo! Directory submission:

    Status: Pending review

We appreciate your patience. Our editorial queue is longer than we
anticipated and review times have extended to 3-6 weeks.

Rest assured, your submission has not been lost. It is in the queue.

-- Yahoo! Directory Editorial Team`,
      choices: [
        { id: 'submit_again', text: '[Submit again]', nextStepId: 'duplicate' },
        { id: 'wait_patiently', text: '[Wait patiently]' },
      ],
    },
    {
      id: 'approved',
      subject: 'Re: Your Yahoo! Directory submission — APPROVED',
      body: `From: directory-admin@yahoo.com
To: you@yourdomain.com
Subject: Re: Your Yahoo! Directory submission — APPROVED

Good news! A human being has looked at your site.

    Status: Listed

You can find yourself under:

    Business and Economy: Companies: Shopping: Miscellaneous: Other

We hope you enjoy being easy to find.

-- Yahoo! Directory Editorial Team`,
    },
    {
      id: 'duplicate',
      subject: 'Re: Duplicate Yahoo! Directory submission detected',
      body: `From: directory-admin@yahoo.com
To: you@yourdomain.com
Subject: Re: Duplicate Yahoo! Directory submission detected

We have detected a duplicate submission for your site.

    Status: Pending review (duplicate flag set)

Duplicate submissions are processed on a separate queue. Please allow
6-8 weeks for review of duplicate submissions.

Please do NOT submit a third time.

-- Yahoo! Directory Editorial Team`,
      choices: [
        { id: 'submit_again', text: '[Submit again]', nextStepId: 'duplicate' },
        { id: 'wait_patiently', text: '[Wait patiently]' },
      ],
    },
  ],
}

// Y2K consultant chain — FLAV-07.
// Seed at week 3 of 1999. Three reply options:
//   pay_now    -> immediate -$50,000; stage='paid'
//   pay_later  -> stage='deferred:<week>'; tickChains deducts $150,000 at week 40 of 1999, then stage='paid'
//   ignore     -> stage='ignoring:<week>'; tickChains fires escalation every 2 weeks with increasingly dire copy
// All paths land on the Jan 1 2000 (year 2000, week 1) "Well, that was uneventful." email.
const y2kChain = {
  id: 'y2k_consultant',
  initialStepId: 'cold_call',
  steps: [
    {
      id: 'cold_call',
      subject: 'URGENT: Y2K Compliance — Your Business is at Risk',
      body: `From: brad.thornton@mcpllc.com
To: you@yourdomain.com
Subject: URGENT: Y2K Compliance — Your Business is at Risk

Dear Business Owner,

You are receiving this because your domain was flagged as potentially
non-compliant for the Year 2000 date rollover. Millennium Compliance
Partners LLC is the ONLY firm in North America certified by ISO 9001
AND the IEEE to remediate small-business systems before the January 1
2000 failure cascade.

HERE IS WHAT COULD HAPPEN TO YOUR BUSINESS JANUARY 1, 2000:
 * Your order database will read the year as "00" — every record
   will backdate to 1900 and become unreadable.
 * Your credit card processing terminal will lock out.
 * Your web host's billing system will invoice you for 99 years of
   back charges or simply delete your account.
 * Your accounts receivable may become accounts PAYABLE as signed
   integers overflow.

OUR TWO-TIER REMEDIATION PACKAGE:
 * Pay Now — $${Y2K_CONSULTANT_COST_NOW.toLocaleString()} — Full audit + remediation of every
   date-handling routine on your systems. Begins within 48 hours.
 * Pay Later — $${Y2K_CONSULTANT_COST_LATER.toLocaleString()} — Reserve a slot in our October 1999
   emergency queue. Pricing reflects capacity scarcity as the
   deadline approaches.

The third option is that you do nothing, and we will not be held
responsible for any resulting business continuity loss.

This is not a sales pitch. This is survival.

Yours in urgency,

Brad Thornton
Senior Compliance Engineer
Millennium Compliance Partners LLC
"Bridging 1999 to 2000, one database at a time."`,
      choices: [
        {
          id: 'pay_now',
          text: `[Pay Now — $${Y2K_CONSULTANT_COST_NOW.toLocaleString()}]`,
          nextStepId: 'paid_confirmation',
          effects: { cash: -Y2K_CONSULTANT_COST_NOW },
        },
        {
          id: 'pay_later',
          text: `[Defer to October 1999 — $${Y2K_CONSULTANT_COST_LATER.toLocaleString()}]`,
          nextStepId: 'deferred_confirmation',
        },
        {
          id: 'ignore',
          text: '[Ignore]',
          nextStepId: 'ignoring_start',
        },
      ],
    },
    {
      id: 'paid_confirmation',
      subject: 'CONFIRMED: Y2K Remediation Payment Received',
      body: `Dear Client,

Payment of $${Y2K_CONSULTANT_COST_NOW.toLocaleString()} received. Our engineering team will begin your
audit within 48 hours. You will receive a detailed compliance report
following completion.

Thank you for prioritizing your business's survival.

Brad Thornton
Millennium Compliance Partners LLC`,
    },
    {
      id: 'deferred_confirmation',
      subject: 'CONFIRMED: October 1999 Emergency Slot Reserved',
      body: `Dear Client,

Your slot in our October 1999 emergency remediation queue has been
reserved. You will be invoiced $${Y2K_CONSULTANT_COST_LATER.toLocaleString()} in early October. Slot
cancellations after September 30 are non-refundable.

Thank you for your foresight.

Brad Thornton
Millennium Compliance Partners LLC`,
    },
    {
      id: 'deferred_invoice',
      subject: 'INVOICE: Y2K Emergency Remediation — Due on Receipt',
      body: `Dear Client,

Per the October 1999 emergency slot you reserved in January, your
remediation has been scheduled and billed. Amount: $${Y2K_CONSULTANT_COST_LATER.toLocaleString()}.

We have withdrawn this from your business account, or as much of it as
we found there. Our engineers will begin work immediately.

Brad Thornton
Millennium Compliance Partners LLC`,
    },
    {
      id: 'ignoring_start',
      subject: 'Message acknowledged — proceeding without remediation',
      body: `Dear Potential Client,

Your election to decline Y2K remediation services has been logged. We
respect your decision.

Please note that we will continue to monitor emerging Y2K risk
indicators and reach out should the situation warrant re-engagement.

Brad Thornton
Millennium Compliance Partners LLC`,
    },
    {
      id: 'escalation_1',
      subject: 'URGENT — Reconsideration Requested: Y2K',
      body: `Dear Business Owner,

We have re-run your risk profile. Without remediation, our projections
now indicate a near-certainty of system failure on January 1.

You should be aware that current modeling from Lloyd's of London
suggests aircraft navigation systems may fail — PLANES WILL FALL FROM
THE SKY. We don't want to alarm you, but this is the scale of risk
you are choosing to accept.

Our Pay Later slot is still available at $${Y2K_CONSULTANT_COST_LATER.toLocaleString()}. Click here to
reserve it.

Brad Thornton
Millennium Compliance Partners LLC`,
    },
    {
      id: 'escalation_2',
      subject: 'FINAL NOTICE — Y2K ATM Systems Will Fail',
      body: `Dear Business Owner,

Your bank has not confirmed Y2K compliance. When the rollover occurs,
ATM SYSTEMS WILL FORGET WHAT YEAR IT IS. Millions of Americans will be
locked out of their own money. Cash will become untraceable. Your
receivables will be uncollectable.

Our October slot is nearly full. $${Y2K_CONSULTANT_COST_LATER.toLocaleString()} locks in your remediation.

Brad Thornton
Millennium Compliance Partners LLC`,
    },
    {
      id: 'escalation_3',
      subject: 'CATASTROPHIC RISK NOTICE — Medical Device Failure Imminent',
      body: `Dear Business Owner,

We have confirmed reports that PACEMAKER FIRMWARE will reset to 1900
at the rollover. Patients with implanted devices from 1996 onward are
at material risk. Your employees on cardiac medication are at risk.
Your liability exposure if one of them collapses in the workplace is
unquantifiable.

We cannot in good conscience continue to offer our standard rate. But
we will hold the line at $${Y2K_CONSULTANT_COST_LATER.toLocaleString()} as a professional courtesy.

Brad Thornton
Millennium Compliance Partners LLC`,
    },
    {
      id: 'escalation_4',
      subject: 'NUCLEAR REACTOR CONTROL SYSTEMS — Final Warning',
      body: `Dear Business Owner,

This is our last communication. After today, we cannot be responsible
for the outcome.

NUCLEAR REACTOR CONTROL SYSTEMS RUNNING UNREMEDIATED COBOL WILL
INTERPRET THE ROLLOVER AS A HUNDRED-YEAR MAINTENANCE OVERDUE CONDITION
AND INITIATE SCRAM SEQUENCES. This is not an exaggeration. This is
Department of Energy modeling.

Your business will be the least of your concerns.

$${Y2K_CONSULTANT_COST_LATER.toLocaleString()}. Last chance.

Brad Thornton
Millennium Compliance Partners LLC`,
    },
    {
      id: 'jan_2000_reply',
      subject: 'Re: So... did anything actually happen?',
      body: `Hey,

Well, that was uneventful.

-- Dave`,
    },
  ],
}

const emailChainsEra1 = [yahooChain, y2kChain]

// ===== newsgroupPosts =====

const newsgroupPosts = [
  // ─── alt.ecommerce.help ────────────────────────────────────────────────────
  {
    id: 'aeh-001',
    newsgroup: 'alt.ecommerce.help',
    subject: 'How do I accept credit cards online???',
    author: 'newbie_seller@aol.com',
    date: 'Thu, 12 May 1994 09:14:22 -0500',
    body: `From: newbie_seller@aol.com
Newsgroups: alt.ecommerce.help
Subject: How do I accept credit cards online???
Date: Thu, 12 May 1994 09:14:22 -0500
Message-ID: <2q9kab$4f2@news.aol.com>

Hi all,

I just set up my first WWW page and I want to sell some stuff. How do I
take credit cards?? My bank says I need a "merchant account" but they
want $500 upfront and $35/month just to APPLY. Is this normal?

Also is it even SAFE to send credit card numbers over the internet?
My cousin says hackers can steal them in transit. True?

Thanks in advance
--
Dave
AOL: newbie_seller`,
    replies: [
      {
        author: 'mgreen@world.std.com',
        date: 'Thu, 12 May 1994 11:33:08 -0500',
        body: `> My bank says I need a "merchant account" but they
> want $500 upfront and $35/month just to APPLY. Is this normal?

Unfortunately yes. Traditional merchant accounts are a pain. You're
basically asking your bank to trust you won't commit fraud.

The good news: a few companies are working on ways to pay without
sending the card number at all. Nothing you can use today, but watch
this group.

> Also is it even SAFE to send credit card numbers over the internet?

Short answer: no. Anything you type into a web form today travels in
the clear. In theory, any machine along the way can read it.

People are working on encryption for the web. Until it arrives, print
your phone number big and let nervous customers call it in.

--
Michael Green | Cambridge, Mass.`,
      },
      {
        author: 'r.petrov@compuserve.com',
        date: 'Thu, 12 May 1994 14:02:55 -0500',
        body: `> How do I take credit cards??

I've been selling on the net since '92. Here's the real talk:

1. Get a merchant account. Yes it costs money. Budget $600-800 to get
   started. Monthly fees 2-3% of each transaction on top.

2. Put a real phone number and street address on every page.
   Non-negotiable if you want people to trust you.

3. Alternatively: take checks/money orders for now. Lots of online
   buyers still prefer this. Yes it's slow but it works and costs $0.

4. COD (collect on delivery) via UPS is another option. Customer pays
   the driver. You get a check a few days later. UPS charges ~$5 extra.

Don't give up — the infrastructure is improving every few months.

--
Roman Petrov | Online Merchants Guild
72154.3301@compuserve.com`,
      },
    ],
  },

  {
    id: 'aeh-002',
    newsgroup: 'alt.ecommerce.help',
    subject: 'Is anyone ACTUALLY making money selling things online?',
    author: 'skeptic99@prodigy.net',
    date: 'Mon, 06 Dec 1993 16:45:11 -0500',
    body: `From: skeptic99@prodigy.net
Newsgroups: alt.ecommerce.help
Subject: Is anyone ACTUALLY making money selling things online?
Date: Mon, 06 Dec 1993 16:45:11 -0500
Message-ID: <3a1mnc$8g9@news.prodigy.net>

Serious question. I keep reading about the "information superhighway"
and everyone says electronic commerce is the future but I want to see
NUMBERS.

Who here has actually made more than $1000 in a single month selling
things online? And what did you sell?

I'm not trying to be negative. I just don't want to spend money building
a WWW site if nobody's actually buying anything.

--
Just a skeptic`,
    replies: [
      {
        author: 'cdavis@netcom.com',
        date: 'Tue, 07 Dec 1993 08:20:33 -0500',
        body: `> Who here has actually made more than $1000 in a single month selling
> things online?

I sold $2,400 worth of used technical books in October. Net profit after
shipping was about $1,600. Not life-changing money but it's REAL.

The key insight: the internet audience is VERY self-selecting right now.
These are tech-savvy people with disposable income who aren't afraid of
new things. Niche products that are hard to find locally sell VERY well.

I have zero foot traffic, zero retail overhead, and customers from 23
different states. Try doing that with a physical store.

The market is small right now but it's growing FAST. Get in early.

--
Chris Davis | cdavis@netcom.com`,
      },
      {
        author: 'linda@best.com',
        date: 'Tue, 07 Dec 1993 10:44:17 -0500',
        body: `I run a small online store selling hand-crafted jewelry. November was
my best month: 47 orders, average $38 each. That's $1,786 gross.

The overhead is basically: ISP account ($20/mo), long-distance phone
calls to suppliers ($40/mo), and packaging materials.

My physical store downtown does maybe $800/month on a good month and
costs 10x more to run. The internet is going to eat traditional retail.
Mark my words.

The biggest challenge is TRUST. Customers can't touch the product.
Good photos, detailed descriptions, and fast shipping solve most of it.

--
Linda Wu | Artisan Jewelry Online
linda@best.com`,
      },
    ],
  },

  {
    id: 'aeh-003',
    newsgroup: 'alt.ecommerce.help',
    subject: 'HELP: My site got 500 visitors and zero sales!!',
    author: 'frustrated_webmaster@earthlink.net',
    date: 'Wed, 14 Sep 1994 11:22:38 -0500',
    body: `From: frustrated_webmaster@earthlink.net
Newsgroups: alt.ecommerce.help
Subject: HELP: My site got 500 visitors and zero sales!!
Date: Wed, 14 Sep 1994 11:22:38 -0500
Message-ID: <4b8pqr$3d1@news.earthlink.net>

I'm losing my mind here.

I got listed in the Yahoo! directory last week (under Business:Shopping)
and I went from like 20 visitors/day to 500+ visitors in three days.
I thought I was going to be RICH.

Zero sales. Not one.

My site has:
- 12 products (computer accessories)
- Prices are competitive (I checked mail-order catalogs)
- A form where people email me their order
- I respond within 24 hours

What am I doing wrong??? Is the internet just full of tire-kickers??

--
Paul
earthlink.net`,
    replies: [
      {
        author: 'greg.m@ix.netcom.com',
        date: 'Wed, 14 Sep 1994 14:15:22 -0500',
        body: `> I got listed in the Yahoo! directory last week
> Zero sales. Not one.

A few things to check:

1. TRUST SIGNALS. Do you have: your phone number? Your physical address?
   A return policy? A real person's name? Without these, experienced
   internet shoppers will bail. People are paranoid about giving their
   credit card to a random website.

2. YOUR ORDER FORM. "Email me your order" is a friction nightmare. People
   want to click a button and be done. If you can't do a real cart, at
   MINIMUM have them fill out a form with all info in one place.

3. PHOTOS. Do you have photos of the products? Real, clear photos?
   If not, add them immediately. Text descriptions alone don't convert.

4. ARE YOUR PRICES ACTUALLY COMPETITIVE? Check against mail-order AND
   local stores. Remember you're charging for shipping too.

500 visitors in 3 days from Yahoo is actually great. Your conversion
problem is fixable. Don't give up.

--
Greg M | 4 years selling on the net`,
      },
      {
        author: 'mgreen@world.std.com',
        date: 'Wed, 14 Sep 1994 17:08:44 -0500',
        body: `Also adding to Greg's excellent points:

> A form where people email me their order

How long until they get an order confirmation? If people don't hear
back within a few hours, they assume it didn't work and give up.

Consider an autoresponder that sends an immediate "Got your order!"
email. Many ISPs support these with .vacation or procmail.

Also: what does your site look like? Post the URL. Some of us can
take a look and give specific feedback.

--
Michael Green | mgreen@world.std.com
"640K ought to be enough for anybody" — probably not Bill Gates`,
      },
    ],
  },

  {
    id: 'aeh-004',
    newsgroup: 'alt.ecommerce.help',
    subject: 'Best shipping carrier for small packages? USPS vs UPS',
    author: 'boxesbymail@prodigy.com',
    date: 'Fri, 02 Dec 1994 08:55:14 -0600',
    body: `From: boxesbymail@prodigy.com
Newsgroups: alt.ecommerce.help
Subject: Best shipping carrier for small packages? USPS vs UPS
Date: Fri, 02 Dec 1994 08:55:14 -0600
Message-ID: <5c2rst$7h4@news.prodigy.com>

Been running my online store for 6 months now. Orders are picking up
(finally) and I need to get serious about shipping.

Currently using USPS Priority Mail for everything. It's about $3-4 for
small packages. Works fine but sometimes takes a week and the tracking
is basically nonexistent.

UPS rep came by and offered me a commercial account. Rates look similar
but they come to my house for pickup! And tracking is REAL tracking,
not just "delivered or not."

What are you all using? Pros/cons?

(I ship about 40 packages/week, average weight 2 lbs, average value $35)

--
boxesbymail@prodigy.com`,
    replies: [
      {
        author: 'shipper_pro@compuserve.com',
        date: 'Fri, 02 Dec 1994 11:30:22 -0600',
        body: `At 40 packages/week you should absolutely get a UPS commercial account.

USPS Priority is great for low volume. Once you hit 20+ packages/week:

USPS pros: Cheap for small/light packages, delivers to PO Boxes,
           no pickup fee, Priority 2-3 days is usually reliable.
USPS cons: No real tracking, package theft issues, no Saturday pickup.

UPS pros: Real tracking (customers LOVE this), daily pickup from your
          door, better for packages over 2 lbs, handles $200+ value
          packages better (insurance is straightforward).
UPS cons: Doesn't deliver to PO Boxes, costs more for tiny packages
          and for home addresses.

For $35 average value at 2 lbs, I'd do: USPS for items under $25,
UPS for items $25+. Offer both options at checkout.

At 40/week you can negotiate commercial rates with UPS. Ask for it
explicitly. You can probably get 15-20% off published rates.

--
Jim | 72188.4421@compuserve.com
Shipping Manager / Small Business Owner since 1992`,
      },
    ],
  },

  {
    id: 'aeh-005',
    newsgroup: 'alt.ecommerce.help',
    subject: 'WARNING: Customer charged back after receiving goods!!!',
    author: 'victimoffraud@ix.netcom.com',
    date: 'Tue, 17 Jan 1995 14:11:52 -0500',
    body: `From: victimoffraud@ix.netcom.com
Newsgroups: alt.ecommerce.help
Subject: WARNING: Customer charged back after receiving goods!!!
Date: Tue, 17 Jan 1995 14:11:52 -0500
Message-ID: <6d3uvw$9j5@news.ix.netcom.com>

I need to warn this group about something that just happened to me.

I sold a $189 scanner to a customer. They paid by Visa. I shipped
via UPS Ground (have the tracking, confirmed delivered 3 days ago).
Now they've done a chargeback claiming the item "never arrived."

My merchant bank is "investigating" but says it can take 60-90 days
and meanwhile they've ALREADY reversed the funds from my account.

I have:
- UPS tracking showing delivery with signature
- The original order email from the customer
- My invoice

My bank says "the card issuer accepted the customer's claim." Even
with proof of delivery!

Has anyone dealt with this? Is there anything I can do? This is
$189 plus the $25 chargeback fee I now owe. Total loss: $214.

This is outrageous. How do you protect yourself???

--
Tom | victimoffraud@ix.netcom.com (temporary address)`,
    replies: [
      {
        author: 'r.petrov@compuserve.com',
        date: 'Tue, 17 Jan 1995 16:44:33 -0500',
        body: `> How do you protect yourself???

Tom, I'm sorry this happened. This is unfortunately common.

Things that help PREVENT chargebacks:

1. SIGNATURE CONFIRMATION on everything over $100. Required delivery
   signature makes "never received" claims much harder to win.

2. ASK FOR THE ISSUING BANK'S NAME, as printed on the card. Fraudsters
   often have stolen card numbers but not the physical card.

3. ADDRESS VERIFICATION. Before shipping, verify billing address matches
   what's on file with the card issuer. Your processor can do this
   automatically. Flag mismatches.

4. PHONE CALLS for large orders. Call to confirm. Fraudsters usually
   don't answer and won't call back.

5. KEEP EVERYTHING. Every email, every tracking number, every note.
   When you dispute, you need a paper trail.

For your current situation: write a formal dispute letter to your
merchant bank with ALL your documentation. Emphasize the signature
confirmation. Sometimes you win. Sometimes you don't.

Welcome to online selling. :(

--
Roman Petrov | Online Merchants Guild`,
      },
    ],
  },

  {
    id: 'aeh-006',
    newsgroup: 'alt.ecommerce.help',
    subject: 'How I grew from 10 to 100 orders/week — what actually worked',
    author: 'success_story@netcom.com',
    date: 'Mon, 13 Mar 1995 09:30:44 -0500',
    body: `From: success_story@netcom.com
Newsgroups: alt.ecommerce.help
Subject: How I grew from 10 to 100 orders/week — what actually worked
Date: Mon, 13 Mar 1995 09:30:44 -0500
Message-ID: <7e4vxy$2k6@news.netcom.com>

I see a lot of posts from frustrated beginners here (I was one!).
Figured I'd share what actually moved the needle for me over the
past 18 months.

Background: I sell specialty tea. Started Jan 1994, now doing
100-110 orders/week. Revenue is around $8,500/month. I work from home.

HERE'S WHAT ACTUALLY WORKED:

1. SECURE ORDERS — Moved to an ISP with one of the new Netscape secure
   servers in January. Orders went up 30% almost immediately. People
   were afraid before. The little key icon in the browser matters.

2. REAL PRODUCT PHOTOS — Month 3. Hired a photographer friend for $100.
   She shot 20 products in an afternoon. Conversion rate improved a LOT.

3. GETTING ON YAHOO — Month 4. Free listing in Yahoo directory. Still
   my #1 traffic source. You have to actually submit and be patient.

4. NEWSLETTER — Month 5. Collected emails with an opt-in form. Now
   have 800 subscribers. When I send a "new arrivals" email, I get
   40-50 orders within 48 hours. This is free (besides my ISP).

5. USENET — Yes, this. I post helpful tea-related content in
   rec.food.drink.tea and similar groups. People find my site from my
   .sig file. NOT spam — actual helpful posts. Important distinction.

6. HIRING HELP — Month 10. Got too busy to pack boxes alone. Hired
   a college kid part-time ($8/hr). Only do this when you need it.

7. FASTER SHIPPING — Started shipping same-day if order before noon.
   Mentioned this prominently on the site. Huge trust signal.

What DIDN'T work: Banner ads (very expensive, terrible ROI for me),
trying to be on every internet directory (waste of time, Yahoo is all
that matters), and spending money on graphic design before I had sales.

Happy to answer questions.

--
Sarah K. | sarah@netcom.com
Mountain View Tea Company — "loose leaf shipped to your door since 1994"
http://www.mvtea.com`,
    replies: [
      {
        author: 'frustrated_webmaster@earthlink.net',
        date: 'Mon, 13 Mar 1995 14:22:09 -0500',
        body: `Sarah, this is incredibly helpful. Thank you.

I'm the guy from September who had 500 visitors and zero sales. I
took the advice from this group and here's my update:

- Moved to a secure server: a pain to set up but worth it
- Added photos: my wife took them, and the copy shop scanned the prints
- Rewrote product descriptions to actually sound like a human
- Added my phone number and return policy prominently

Sales in the first week after changes: 7 orders. Not amazing but
ACTUAL ORDERS after zero for months. I'm so relieved.

Month 2 was 23 orders. Month 3 (last month): 41 orders.

The secure server + photos + phone number combo is real. Don't skip them.

Thanks to everyone in this group who helped me.

--
Paul | earthlink.net`,
      },
    ],
  },

  {
    id: 'aeh-007',
    newsgroup: 'alt.ecommerce.help',
    subject: 'Newspaper ads to drive traffic to website — worth it?',
    author: 'trying_everything@delphi.com',
    date: 'Thu, 08 Jun 1995 10:48:33 -0500',
    body: `From: trying_everything@delphi.com
Newsgroups: alt.ecommerce.help
Subject: Newspaper ads to drive traffic to website — worth it?
Date: Thu, 08 Jun 1995 10:48:33 -0500
Message-ID: <8f5wyz$4l7@news.delphi.com>

My cousin works at the local newspaper and can get me a deal on a
classified ad mentioning my website URL. $45 for a 3-line ad in the
Sunday Business section.

The paper has circulation of ~60,000.

Has anyone tried this? What kind of response rate should I expect?
How many people who see "www.mystore.com" in a newspaper will actually
type it in and visit?

--
Mark | trying_everything@delphi.com`,
    replies: [
      {
        author: 'cdavis@netcom.com',
        date: 'Thu, 08 Jun 1995 13:15:44 -0500',
        body: `I ran a newspaper ad in our regional paper in March. $120 for a
quarter-page in the Business section. Circulation ~75,000.

Results: My hit counter went from ~30/day to ~85/day for about 2 weeks
after the ad ran. So roughly 700-800 extra visitors total.

Converted: I got 12 extra orders in those two weeks that I believe came
from the ad (people mentioned it or referenced local topics). Average
order $42. That's about $500 revenue, $350 profit.

For a $120 investment, not bad — about 3x ROI. But not spectacular.

Key things I learned:
- The URL has to be SHORT and memorable. www.chrisbooks.com not
  www.geocities.com/~cdavis1994/bookstore/index.html
- "Order online or call 555-BOOKS" works better than URL alone
- People who DO visit from a local ad convert much better than random
  internet traffic — they feel local trust

For $45 I'd try it. Just make sure your site looks legit first.

--
Chris Davis | cdavis@netcom.com`,
      },
    ],
  },

  // ─── comp.infosystems.www.selling ──────────────────────────────────────────
  {
    id: 'ciws-001',
    newsgroup: 'comp.infosystems.www.selling',
    subject: 'PSA: you can now buy your own SSL certificate',
    author: 'padlock_pete@panix.com',
    date: 'Mon, 21 Aug 1995 11:00:00 -0500',
    body: `From: padlock_pete@panix.com
Newsgroups: comp.infosystems.www.selling
Subject: PSA: you can now buy your own SSL certificate
Date: Mon, 21 Aug 1995 11:00:00 -0500
Message-ID: <9g6abc$5m8@news.panix.com>

For everyone who keeps asking how secure servers work:

There's a company called VeriSign, split off from RSA this spring, that
sells digital certificates for web servers. You prove you're a real
business, you pay a few hundred dollars a year, and customers using
Netscape see an unbroken key at the bottom of the window. That means
their card number is encrypted on the way to you.

WHAT YOU NEED:
- A server that speaks SSL, like Netscape Commerce Server
- Papers proving your business exists
- Patience

Is it worth it for a small shop? I think so. Every week somebody asks
me if it's safe to order. Now I have an answer.

--
Pete`,
    replies: [
      {
        author: 'skeptic@panix.com',
        date: 'Mon, 21 Aug 1995 15:22:17 -0500',
        body: `> a few hundred dollars a year

That's steep for a small shop. Any chance this comes down?

--
D. Kowalski | skeptic@panix.com`,
      },
      {
        author: 'mgreen@world.std.com',
        date: 'Mon, 21 Aug 1995 17:45:33 -0500',
        body: `> That's steep for a small shop. Any chance this comes down?

It will, but slowly. Compare it with what you pay for your phone line.

If you're serious about selling on the web, get the cert. Customers
don't understand encryption, but they do look for the key.

--
Michael Green | mgreen@world.std.com`,
      },
    ],
  },

  {
    id: 'ciws-002',
    newsgroup: 'comp.infosystems.www.selling',
    subject: 'How to get listed in the Yahoo! Directory — step by step',
    author: 'seo_pioneer@well.sf.ca.us',
    date: 'Fri, 09 Dec 1994 14:22:08 -0800',
    body: `From: seo_pioneer@well.sf.ca.us
Newsgroups: comp.infosystems.www.selling
Subject: How to get listed in the Yahoo! Directory — step by step
Date: Fri, 09 Dec 1994 14:22:08 -0800
Message-ID: <ah7bcd$6n9@news.well.sf.ca.us>

I see this question every week so I'm writing a proper guide.

HOW TO GET LISTED IN YAHOO DIRECTORY (December 1994 edition)

Yahoo! (http://akebono.stanford.edu/yahoo/) is currently THE most important way to
get discovered on the WWW. Jerry Yang and David Filo built it at Stanford
and it's now a proper index. Getting listed here can double or triple
your traffic overnight.

STEP 1: Find your category
Go to Yahoo and navigate to where your business should logically appear.
For most stores it's under: Business and Economy > Companies > [your type]

STEP 2: Click "Add URL" at the bottom of the appropriate category page
You'll get a submission form. Fill it out completely and honestly.

STEP 3: Your submission info (be precise)
- Title: Your actual business name (not keywords, not hype)
- URL: Your actual homepage URL (not a deep page)
- Description: 25 words or less. What you sell, clearly stated.
  GOOD: "Handmade ceramic mugs and pottery, made to order, ships nationwide"
  BAD: "The BEST online pottery store!! Great prices!! Buy now!!"
  Yahoo editors READ and EDIT these. Write for a human.

STEP 4: Choose the right category
Being in the right category matters more than being in more categories.
Yahoo doesn't allow the same site in 10 categories. Pick ONE good one.

STEP 5: WAIT
This is the hard part. Yahoo has human editors reviewing submissions.
It can take 2-8 weeks. There is no way to speed this up. Don't
resubmit — that just confuses them and delays you further.

STEP 6: After listing
Once you're listed, check your hit counter. You should see an increase.
Keep your content fresh — Yahoo editors notice and appreciate live sites.

OTHER DIRECTORIES to submit to (in order of importance):
1. Yahoo! (the big one)
2. NCSA What's New (academic/tech crowd)
3. ALIWEB (old but still used)
4. WebCrawler (crawler-based, no submission needed)
5. Lycos (new but growing fast)

Good luck!

--
W. Barnett | seo_pioneer@well.sf.ca.us
"There ought to be a word for this"
        __
       /  \\
      | :) |
       \\__/`,
    replies: [
      {
        author: 'newbie_seller@aol.com',
        date: 'Sat, 10 Dec 1994 09:11:22 -0500',
        body: `This is exactly what I needed! Bookmarked. Thank you!!

One question: what if Yahoo puts me in the wrong category? Can I ask
them to move me?

--
Dave | AOL: newbie_seller`,
      },
      {
        author: 'seo_pioneer@well.sf.ca.us',
        date: 'Sat, 10 Dec 1994 11:33:44 -0800',
        body: `> what if Yahoo puts me in the wrong category? Can I ask them to move me?

Yes. Write to them with your URL and the correct category.
They're responsive but busy. Give it a week or two.

The bigger issue is: are you in the right parent category? Sometimes
editors put you one level too high or too low. The more specific the
better — "Computers > Hardware > Printers" beats "Computers."

--
W. Barnett`,
      },
    ],
  },

  {
    id: 'ciws-003',
    newsgroup: 'comp.infosystems.www.selling',
    subject: 'Anyone tried banner ads? CTR results from the trenches',
    author: 'advert_curious@genie.com',
    date: 'Tue, 06 Jun 1995 09:44:55 -0500',
    body: `From: advert_curious@genie.com
Newsgroups: comp.infosystems.www.selling
Subject: Anyone tried banner ads? CTR results from the trenches
Date: Tue, 06 Jun 1995 09:44:55 -0500
Message-ID: <bi8efg$7o0@news.genie.com>

HotWired just launched banner advertising last October and I've seen a
few other sites doing it. Has anyone here actually bought banner ads?

I'm curious about:
- What sites are worth advertising on?
- What's a realistic click-through rate?
- Cost per thousand impressions (CPM)?
- Did it pay off?

My store sells computer peripherals, average order $65. I'm considering
$200/month budget for ads.

--
advert_curious@genie.com`,
    replies: [
      {
        author: 'early_adopter@hooked.net',
        date: 'Tue, 06 Jun 1995 13:22:11 -0500',
        body: `I ran banners on HotWired for 2 months selling software.

Results: CPM was $35 (so $35 per 1,000 impressions). Click-through rate
was around 2-3%. So roughly 20-30 clicks per 1,000 impressions. Of those
clicks, maybe 1% converted to a purchase.

Math: 1,000 impressions = $35 cost. Get 25 clicks. Get 0.25 purchases.
Average sale $45. Revenue = $11.25 per 1,000 impressions. LOSS.

BUT — banner ads built awareness. Some customers came back weeks later
and bought without clicking the ad. Hard to measure.

My conclusion: Banner ads are great for BRAND building if you can afford
it. Terrible for immediate ROI at small scale. You need very high volume
and very relevant placement to make the math work.

With $200/month I'd spend it differently — usenet posts, email list,
Yahoo listing, maybe a tiny classified ad in a trade publication.

--
T. Hammond | early_adopter@hooked.net`,
      },
      {
        author: 'bannerking@cybergate.net',
        date: 'Tue, 06 Jun 1995 16:55:03 -0500',
        body: `> CTR was around 2-3%

Those numbers are from the early days when banners were NEW and people
clicked everything out of curiosity. I'm seeing 0.8-1.5% now and I
think it'll keep dropping as people get used to them.

The 468x60 pixel banner (the "full banner") is standard. Animated GIFs
outperform static ones by 30-40% in my tests. Keep animation loops to
3 or the viewer gets annoyed.

For computer peripherals specifically: try advertising in tech-focused
places. Byte magazine has a website now. So does PC Magazine. Readers
are pre-qualified. CPM will be higher but conversion rate should be too.

--
R. Sanchez | bannerking@cybergate.net
                    ___________________________
                   | Click Here! It's FREE!!!  |
                   |___________________________|`,
      },
    ],
  },

  {
    id: 'ciws-004',
    newsgroup: 'comp.infosystems.www.selling',
    subject: 'RE: Building trust — I asked 340 shoppers',
    author: 'trust_survey@netcom.com',
    date: 'Mon, 25 Sep 1995 15:30:22 -0500',
    body: `From: trust_survey@netcom.com
Newsgroups: comp.infosystems.www.selling
Subject: RE: Building trust — I asked 340 shoppers
Date: Mon, 25 Sep 1995 15:30:22 -0500
Message-ID: <cj9ghi$8p1@news.netcom.com>

I'm a grad student and I asked 340 people in a dozen newsgroups why
they do or don't buy things online. Not a scientific sample! But:

TOP REASONS PEOPLE DON'T BUY from a site they've found:

1. 71% — Can't tell if the company is real / legitimate
2. 64% — Worried about credit card security
3. 58% — No clear return policy
4. 52% — Shipping costs too high or not shown until checkout
5. 44% — Site looks unprofessional or is broken in their browser
6. 38% — No phone number to call with questions
7. 29% — Product descriptions are too vague

THINGS THAT BUILD TRUST (ranked by impact):

1. Physical address and phone number visible on every page
2. SSL certificate (the padlock)
3. Clear, generous return policy (30 days, no questions)
4. Professional-looking design (hard to define but people know it)
5. Fast email response (people test you before buying — respond in hours)
6. Recognizable payment options (Visa/MC logos)
7. "About Us" page with real names and photos

The data suggests that trust signals have a multiplicative effect:
having 3 trust signals is worth more than 3x having 1 trust signal.

Happy to send the raw numbers to anyone who asks.

--
K. Nakamura
trust_survey@netcom.com
"The user is not broken."`,
    replies: [
      {
        author: 'linda@best.com',
        date: 'Tue, 26 Sep 1995 09:15:38 -0500',
        body: `This is incredibly useful. Thank you for posting it here.

The finding about multiplicative effects matches my experience. I added
SSL alone: small improvement. Added SSL + phone number + return policy
all at once: massive improvement. The whole is greater than the sum.

Would you be willing to share your survey instrument? I'd love to
see the exact questions asked.

--
Linda Wu | Artisan Jewelry Online`,
      },
    ],
  },

  {
    id: 'ciws-005',
    newsgroup: 'comp.infosystems.www.selling',
    subject: 'Amazon bought half of Pets.com — is the dot-com thing a bubble?',
    author: 'contrarian_investor@mhv.net',
    date: 'Wed, 14 Apr 1999 10:02:44 -0500',
    body: `From: contrarian_investor@mhv.net
Newsgroups: comp.infosystems.www.selling
Subject: Amazon bought half of Pets.com — is the dot-com thing a bubble?
Date: Wed, 14 Apr 1999 10:02:44 -0500
Message-ID: <dk0hij$9q2@news.mhv.net>

I've been selling online since 1994 and I have to say some of what
I'm seeing in 1999 is making me very uncomfortable.

Amazon just bought about half of Pets.com. Their business model:
sell pet food online and ship it. 40-50 lb bags of dog food.

Let me do the math for you:
- 40 lb bag of dog food: retail $25
- Shipping a 40 lb bag: $8-12
- Pets.com will sell at or below cost to gain customers

How does this business ever make money? Their answer: "we'll make it
up in volume." That's not how math works.

Meanwhile I sold $380,000 worth of books online last year. Profitably.
I didn't need millions from Amazon to do it. I needed a good website, real
products, real customers, and real margins.

Something is very wrong when companies that lose money on every sale
get more press than companies that actually profit.

Is anyone else worried about this?

--
A. Freedman | contrarian_investor@mhv.net
Online bookseller since 1994 | "Profit is not optional"`,
    replies: [
      {
        author: 'vc_watcher@well.sf.ca.us',
        date: 'Wed, 14 Apr 1999 14:30:55 -0800',
        body: `> Is anyone else worried about this?

YES. Amazon itself isn't profitable yet and it's been 4 years. The
theory is they're buying "mindshare" and customer relationships that
will be worth more later.

Maybe. But when I see fortunes being raised to deliver groceries, I
start to wonder if the VCs have lost their minds.

The fundamentals still matter. Unit economics still matter. You can't
lose $2 on every delivery and make it up in volume.

The party will end. I don't know when. But I'm running my business
like it's 1994 and profits are real.

--
vc_watcher@well.sf.ca.us`,
      },
      {
        author: 'bullmarket@pacbell.net',
        date: 'Thu, 15 Apr 1999 08:45:12 -0500',
        body: `You're both missing the point. We are witnessing the GREATEST WEALTH
CREATION EVENT in human history. The internet changes everything.

Old rules don't apply. "Profit" is an industrial-age concept. In the
network economy, market share and growth rate are what matter.

Pets.com will be worth BILLIONS when it IPOs. Mark my words.

Anyone who doesn't buy internet stocks right now is going to regret it.

--
J. Morrison | bullmarket@pacbell.net
                   $$$$$$$$$$$$$$$$$$$$$$$$$$
                   $  DOT COM OR BUST 1999  $
                   $$$$$$$$$$$$$$$$$$$$$$$$$$`,
      },
      {
        author: 'contrarian_investor@mhv.net',
        date: 'Thu, 15 Apr 1999 11:22:33 -0500',
        body: `> Pets.com will be worth BILLIONS when it IPOs. Mark my words.

I'm marking them.

--
A. Freedman`,
      },
    ],
  },

  // ─── Educational posts ─────────────────────────────────────────────────────
  {
    id: 'edu-hire-001',
    newsgroup: 'alt.ecommerce.help',
    subject: 'When do you ACTUALLY need to hire help?',
    author: 'diy_seller_94@prodigy.com',
    date: 'Mon, 21 Feb 1994 10:22:14 -0500',
    body: `From: diy_seller_94@prodigy.com
Newsgroups: alt.ecommerce.help
Subject: When do you ACTUALLY need to hire help?
Date: Mon, 21 Feb 1994 10:22:14 -0500

I've been packing boxes myself for 3 weeks. I can handle about 5 orders
a week before my evenings are completely gone. My sales are growing and
I'm starting to miss orders because I can't pack them fast enough.

At what point does it make economic sense to hire someone vs just eat
the lost orders?`,
    replies: [
      {
        author: 'operations_guy@mindspring.com',
        date: 'Mon, 21 Feb 1994 14:55:30 -0500',
        body: `> I can handle about 5 orders a week before my evenings are completely gone

That's the number. Once you're consistently hitting your fulfillment cap,
every missed order is lost revenue AND a damaged reputation. People talk.

Rule of thumb: if you're losing more than 2 orders/week, a warehouse
employee pays for themselves in recovered revenue within 2-3 weeks.
The salary sounds scary but the math usually works out.

Each warehouse worker you hire roughly doubles what you can fulfill.
Start there. Don't hire a manager until you have the staff to manage.

--
ops_guy | running a computer hardware store since '92`,
      },
      {
        author: 'frugal_founder@aol.com',
        date: 'Tue, 22 Feb 1994 09:01:18 -0500',
        body: `> At what point does it make economic sense

Check your Ledger. What's your weekly revenue? What's a warehouse
worker's weekly salary? If you're losing 5+ orders/week at your average
order value, you're losing more than the salary costs you.

Also — a marketer won't help if you're already missing orders. Fix
fulfillment first. Throwing traffic at a broken operation makes it worse.`,
      },
    ],
  },

  {
    id: 'edu-pricing-001',
    newsgroup: 'alt.ecommerce.help',
    subject: 'Pricing strategy for online retail — markup vs margin',
    author: 'bookworm_seller@compuserve.com',
    date: 'Wed, 05 Jan 1994 15:44:22 -0500',
    body: `From: bookworm_seller@compuserve.com
Newsgroups: alt.ecommerce.help
Subject: Pricing strategy for online retail — markup vs margin
Date: Wed, 05 Jan 1994 15:44:22 -0500

I'm selling books at 10% above wholesale and barely breaking even after
storage and shipping. How are other people pricing their products?
Am I thinking about this wrong?`,
    replies: [
      {
        author: 'margin_matters@panix.com',
        date: 'Wed, 05 Jan 1994 18:12:07 -0500',
        body: `> selling books at 10% above wholesale

That's the issue. 10% markup is basically nothing once you account for
storage costs, failed orders, and any marketing you run.

Minimum viable: 40-50% markup on physical goods. Premium items can go
higher. Your sell price needs to cover:
  1. Cost of goods
  2. Storage per week
  3. Share of your marketing spend
  4. Something left over for profit

Watch your Ledger. If weekly expenses > weekly revenue, you're
burning cash. Raise prices until the math works or cut costs.`,
      },
      {
        author: 'r.chen@best.com',
        date: 'Thu, 06 Jan 1994 10:30:55 -0500',
        body: `Also worth knowing: your customers have a price sensitivity curve.
Double the market price and watch your sales drop toward zero. There's
a sweet spot. Test it. Adjust your price, run a week, look at what sold.

The market will tell you if you're pricing wrong.`,
      },
    ],
  },

  {
    id: 'edu-banner-001',
    newsgroup: 'alt.internet.marketing',
    subject: 'Banner ads are printing money right now — get in early',
    author: 'webmaster_mike@hooked.net',
    date: 'Fri, 19 Jan 1996 11:08:33 -0500',
    body: `From: webmaster_mike@hooked.net
Newsgroups: alt.internet.marketing
Subject: Banner ads are printing money right now — get in early
Date: Fri, 19 Jan 1996 11:08:33 -0500

Hot Wired ran the first banner ad in October 1994. AT&T paid $30,000
for a 3-month run. 44% of people who saw it CLICKED it.

44 percent. Because it was the first one they'd ever seen.

If you're not running banner ads right now you are leaving money on the
table. Click-through rates are insane compared to anything that's coming.`,
    replies: [
      {
        author: 'skeptic99@earthlink.net',
        date: 'Fri, 19 Jan 1996 13:45:11 -0500',
        body: `> 44% of people who saw it CLICKED it

That was 1994. It's 1996 now and CTR has already dropped to single
digits. Still better than newspaper classifieds though.

Point stands — banner ads are still worth running. Just don't expect
the early numbers to last. The novelty is wearing off.`,
      },
      {
        author: 'webmaster_mike@hooked.net',
        date: 'Fri, 19 Jan 1996 15:22:09 -0500',
        body: `Fair point. But 5% CTR vs 1-2% for traditional ads is still great ROI.
Get in before everyone else catches on.`,
      },
    ],
  },

  {
    id: 'edu-usenet-spam-001',
    newsgroup: 'news.admin.net-abuse',
    subject: 'WARNING: Do NOT advertise on Usenet',
    author: 'net_admin_anon@netaxs.com',
    date: 'Wed, 13 Apr 1994 09:17:44 -0500',
    body: `From: net_admin_anon@netaxs.com
Newsgroups: news.admin.net-abuse
Subject: WARNING: Do NOT advertise on Usenet
Date: Wed, 13 Apr 1994 09:17:44 -0500

Canter & Siegel (two immigration lawyers) just spammed thousands of Usenet
newsgroups with an ad for their green card lottery services.

The response from the internet community has been... nuclear. They've
received thousands of angry emails. Multiple sysadmins are blocking
their messages. This is a historic moment in what NOT to do.`,
    replies: [
      {
        author: 'oldtimer@well.sf.ca.us',
        date: 'Wed, 13 Apr 1994 11:04:22 -0500',
        body: `The internet has norms. Usenet has norms. Advertising here is a
violation of those norms and the community will make your life miserable.

If you want to post on Usenet, be helpful. Answer questions. Build
reputation. Direct commercial advertising belongs elsewhere.

That said — technically you CAN post to Usenet. Some people do it
for $10/week. The click rates are awful and you'll annoy everyone,
but it's technically an option if you're desperate.`,
      },
      {
        author: 'practical_pete@netcom.com',
        date: 'Fri, 15 Apr 1994 08:50:17 -0500',
        body: `Bottom line on Usenet ads:
- Cost: Low (~$10/week)
- Click rate: Very low (< 1%)
- Reputation damage: Real, but you'll live
- ROI: Usually negative

Use it only if you're testing with throwaway cash. There are better
options (web directories, email newsletters) that won't make people
actively dislike you.`,
      },
    ],
  },

  {
    id: 'edu-shopping-cart-001',
    newsgroup: 'alt.ecommerce.help',
    subject: 'Has anyone actually implemented a shopping cart? Worth it?',
    author: 'code_curious@ix.netcom.com',
    date: 'Tue, 27 Feb 1996 13:55:11 -0500',
    body: `From: code_curious@ix.netcom.com
Newsgroups: alt.ecommerce.help
Subject: Has anyone actually implemented a shopping cart? Worth it?
Date: Tue, 27 Feb 1996 13:55:11 -0500

Right now customers email me to order things. I manually send them
an invoice by email, then they mail a check, god help me. This is not scaling.

I've seen a few sites with an actual "add to cart" button that lets
you check out without emailing anyone. Is this hard to build? Worth it?`,
    replies: [
      {
        author: 'ecomm_dev@teleport.com',
        date: 'Tue, 27 Feb 1996 16:30:44 -0500',
        body: `> Is this hard to build? Worth it?

Both yes. But the "worth it" is undeniable.

Before shopping cart: customers have to email you, wait for invoice,
pay, wait for confirmation. Most people just give up.

After shopping cart: they click Add to Cart, fill a form, done.
My conversion rate went up 3x after implementing one.

Check your Tech screen. Shopping Cart is probably in there as an
upgrade. It takes a few weeks of dev time but the ROI is immediate.`,
      },
      {
        author: 'webcraft@mindspring.net',
        date: 'Wed, 28 Feb 1996 09:14:22 -0500',
        body: `One more thing: after you build the cart, look at your customer data.
You'll be able to see how many people are adding items vs actually
buying. That bounce rate data is incredibly useful for optimization.

Build the cart. It's the most important upgrade you can make.`,
      },
    ],
  },

  {
    id: 'edu-email-newsletter-001',
    newsgroup: 'alt.internet.marketing',
    subject: 'Email newsletters — my single best marketing channel',
    author: 'catalog_king@aol.com',
    date: 'Thu, 14 Mar 1996 10:22:08 -0500',
    body: `From: catalog_king@aol.com
Newsgroups: alt.internet.marketing
Subject: Email newsletters — my single best marketing channel
Date: Thu, 14 Mar 1996 10:22:08 -0500

I've been running an online catalog for 2 years. Tried everything:
banner ads, Usenet, web directories, even local radio.

Nothing converts like my email newsletter.

People who gave me their email address WANT to hear from me. When I
send a newsletter with a new product, I see orders within hours.
Cost is basically nothing — just the time to write it.`,
    replies: [
      {
        author: 'newsletter_user@earthlink.net',
        date: 'Thu, 14 Mar 1996 13:04:55 -0500',
        body: `> Nothing converts like my email newsletter

This. The key is: it's PERMISSION-BASED. These are people who bought
from you before or subscribed. They're already warm leads.

Compare that to banner ads where you're interrupting strangers.
Email newsletter click rates are 5-10x better than banner ads in
my experience.

Check your Marketing screen — Email Newsletter should be available
around 1995-1996. Start it early and grow your list.`,
      },
    ],
  },

  {
    id: 'edu-website-quality-001',
    newsgroup: 'alt.ecommerce.help',
    subject: 'My conversion rate tanked — what changed?',
    author: 'sales_confused@prodigy.net',
    date: 'Mon, 22 Jul 1996 09:44:12 -0500',
    body: `From: sales_confused@prodigy.net
Newsgroups: alt.ecommerce.help
Subject: My conversion rate tanked — what changed?
Date: Mon, 22 Jul 1996 09:44:12 -0500

My traffic is the same as last month but my sales are down 40%.
I didn't change my prices or products. The only thing I changed was
I "redesigned" my homepage last week. Could that be it?

Previous design: plain HTML, blue links, product list
New design: animated GIFs everywhere, frames layout, background music`,
    replies: [
      {
        author: 'ux_opinions@well.sf.ca.us',
        date: 'Mon, 22 Jul 1996 11:52:33 -0500',
        body: `> animated GIFs everywhere, frames layout, background music

That's your problem. All of it.

Animated GIFs distract from the buying decision.
Frames break the Back button — people leave.
Background music immediately makes people close the tab.

Your "plain HTML" site was better. Counterintuitive but true:
website quality = does it help people buy things, not does it look cool.

Check your Tech screen. Invest in things that improve the
actual purchase experience — better navigation, SSL, shopping cart.
Not animations.`,
      },
      {
        author: 'conversion_focused@panix.com',
        date: 'Tue, 23 Jul 1996 08:20:45 -0500',
        body: `> I didn't change my prices or products

Your website IS your product in ecommerce. The quality of the user
experience directly affects whether people trust you enough to pay.

Use the Tech screen to check your site quality score. Upgrading
meaningful things (SSL certificate, better navigation) improves
conversions. Flash animations do not.`,
      },
    ],
  },

  {
    id: 'edu-marketing-mix-001',
    newsgroup: 'alt.internet.marketing',
    subject: 'How many marketing channels are you running simultaneously?',
    author: 'growth_hacking_94@netcom.com',
    date: 'Fri, 08 Nov 1996 14:09:27 -0500',
    body: `From: growth_hacking_94@netcom.com
Newsgroups: alt.internet.marketing
Subject: How many marketing channels are you running simultaneously?
Date: Fri, 08 Nov 1996 14:09:27 -0500

I see a lot of people running just one or two marketing channels.
Is that intentional? I'm running Word of Mouth + Web Directory +
Email Newsletter simultaneously and my traffic is noticeably better
than when I was only running one.

Do channels stack? Is there a point of diminishing returns?`,
    replies: [
      {
        author: 'multi_channel@earthlink.net',
        date: 'Fri, 08 Nov 1996 16:34:19 -0500',
        body: `> Do channels stack?

Yes, they stack. Each active campaign independently generates traffic.
Running 3 channels gets you roughly 3x the combined impressions.

> Is there a point of diminishing returns?

Yes — your ORDER FULFILLMENT capacity. No point running 10 campaigns
if you can only fill 20 orders/week. Marketing-without-fulfillment
just creates failed orders and unhappy customers.

Stack channels, but make sure your warehouse can handle the volume.`,
      },
      {
        author: 'budget_conscious@mindspring.com',
        date: 'Sat, 09 Nov 1996 10:11:33 -0500',
        body: `Also watch the channel cap. Most channels limit how many simultaneous
campaigns you can run (e.g., max 3 Word of Mouth campaigns). Running
the same channel multiple times has diminishing value per dollar.

Diversify across channels rather than stacking the same one.
Word of Mouth + Email Newsletter + Banner Ads is a better mix than
Word of Mouth x3.`,
      },
    ],
  },

  // ─── alt.business.misc ────────────────────────────────────────────────────
  {
    id: 'altavista-launch',
    newsgroup: 'alt.business.misc',
    subject: '16 MILLION PAGES?? ALTAVISTA IS INSANE',
    author: 'alphanerd@well.sf.ca.us',
    date: 'Fri, 15 Dec 1995 10:14:22 -0800',
    body: `From: alphanerd@well.sf.ca.us
Newsgroups: alt.business.misc
Subject: 16 MILLION PAGES?? ALTAVISTA IS INSANE
Date: Fri, 15 Dec 1995 10:14:22 -0800
Message-ID: <4atb2e$1k9@news.well.com>

Okay. I don't post here often but I just need to say: go to altavista.digital.com
RIGHT NOW.

Digital Equipment just launched a full-text search engine that indexes SIXTEEN
MILLION WEB PAGES. Sixteen million. I am not typing that wrong. Yahoo has what,
thirty thousand categorized sites? This is an order of magnitude larger than
anything else on the web.

Runs on a cluster of Alpha 8400 servers — basically DEC's whole research
budget for the year. They built a crawler called Scooter that pulled down
the entire web in a month.

I searched my own name. Found three people. Including a Welsh rugby player
I did not know existed.

This is going to end Yahoo. Full-text beats human-edited directories.
Mark this post.

-- A.N.`,
    replies: [
      {
        author: 'edith@world.std.com',
        date: 'Fri, 15 Dec 1995 13:02:47 -0500',
        body: `> This is going to end Yahoo.

Yahoo has EDITORS. That's the whole point. A human decided the Gardening
category goes under Hobbies, not Lifestyle. Full-text search is going to
give you sixteen million results for "gardening" and three of them will
actually be about gardening.

Editorial curation is the product. Not the index.

-- E. Lindgren`,
      },
      {
        author: 'verilogvic@rt66.com',
        date: 'Fri, 15 Dec 1995 15:40:11 -0700',
        body: `> Alpha 8400

For people who don't follow this stuff — the 8400 is that $2M VAX-looking
refrigerator-sized thing DEC sells. Ten of them in a cluster = about $20M
of iron running a free consumer web service.

Either DEC is insane or they know something we don't. My money is on
"both."

-- Vic`,
      },
      {
        author: 'newbie95@aol.com',
        date: 'Fri, 15 Dec 1995 16:18:55 -0400',
        body: `what's an Alpha`,
      },
    ],
  },
  {
    id: 'google-founded',
    newsgroup: 'alt.business.misc',
    subject: 'GOOGLE??? WHAT KIND OF NAME IS THAT',
    author: 'altavistaforever@pacbell.net',
    date: 'Thu, 10 Sep 1998 09:22:41 -0700',
    body: `From: altavistaforever@pacbell.net
Newsgroups: alt.business.misc
Subject: GOOGLE??? WHAT KIND OF NAME IS THAT
Date: Thu, 10 Sep 1998 09:22:41 -0700
Message-ID: <6tab3e$8p2@news.pacbell.net>

Has anyone else seen this "Google" thing? Two Stanford kids — Larry Page
and Sergey Brin — they've incorporated out of a GARAGE in Menlo Park.
Somebody named Susan Wojcicki is renting them the space apparently. The
name is a typo of "googol," which is ten-to-the-hundredth. Because
they're humble, I guess.

The HOMEPAGE is a blank white page with one text box in the middle and
nothing else on it. No news, no portal content, no stock ticker, no
weather. Just a search box. It looks unfinished.

You cannot beat AltaVista with a minimalist gimmick. AltaVista has
a hundred million pages indexed and more, a crawler called Scooter, and
all of Compaq behind it now that they own Digital. These kids have a search box and
"PageRank," whatever that is.

Nothing's going to beat AltaVista. Mark this post.

-- A.F.`,
    replies: [
      {
        author: 'mattchen@slip.net',
        date: 'Thu, 10 Sep 1998 11:47:19 -0700',
        body: `> You cannot beat AltaVista with a minimalist gimmick.

Have you actually USED it? The results are better. Not marginally —
noticeably. I searched for "neural network backpropagation" on both
last night. AltaVista gave me GeoCities pages and a broken link to a
1996 conference PDF. Google gave me Rumelhart & McClelland and three
actual papers, in that order.

The PageRank trick (they count who links to you to rank you, not
just keyword density) turns out to matter a lot. Try it before you
dismiss it.

-- M.C.`,
      },
      {
        author: 'jeevesfan@aol.com',
        date: 'Thu, 10 Sep 1998 12:14:02 -0400',
        body: `> two Stanford kids in a garage

Sounds like Ask Jeeves all over again. Remember last year when that was
going to "end AltaVista"? We still have AltaVista. We barely remember
Ask Jeeves. Every 18 months some Stanford dropouts come out of a garage
with a "search paradigm" and AltaVista keeps indexing.

I'll be here next September when Google is dead.

-- J.F.`,
      },
      {
        author: 'newbie98@aol.com',
        date: 'Thu, 10 Sep 1998 13:03:28 -0400',
        body: `what's a page rank`,
      },
    ],
  },
]
