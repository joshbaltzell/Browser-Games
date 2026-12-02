// Customs House: every player-facing string. No DOM, no logic.
// Placeholders like {foreignCents} are filled later by UI.fill.
var CONTENT = (function () {
  'use strict';

  var title = 'Customs House';
  var tagline = 'Set the tariffs. See who pays.';

  var country = { name: 'Tollandia', long: 'the Commonwealth of Tollandia' };

  var partners = {
    eastmark: { name: 'Eastmark', blurb: 'A huge, low-cost factory nation. Sells us electronics, clothing and steel. Buys our grain.' },
    norland: { name: 'Norland', blurb: 'A rich, close ally. Sells us steel and cars. Buys our grain.' },
    southvale: { name: 'Southvale', blurb: 'Our neighbour and an assembly hub. Sells us cars and clothing. Buys our grain.' },
    islevia: { name: 'Islevia', blurb: 'A small, fast-growing island. Sells little to us at first, but grows when trade is pushed its way.' }
  };

  var products = {
    steel: { name: 'Steel', image: 'assets/deed-steel.jpg', color: '--slate',
      blurb: 'Tollandia makes some and imports some. Car plants buy a lot of it.' },
    cars: { name: 'Cars', image: 'assets/deed-cars.jpg', color: '--oxblood',
      blurb: 'Built at home and brought in. Plants here pay more when steel costs more.' },
    electronics: { name: 'Electronics', image: 'assets/deed-electronics.jpg', color: '--mustard',
      blurb: 'Almost all imported. Few jobs here to protect, so a tariff mostly raises prices.' },
    clothing: { name: 'Clothing', image: 'assets/deed-clothing.jpg', color: '--green',
      blurb: 'Mostly imported. Families with small incomes spend a big share of their money here.' }
  };
  var grain = {
    name: 'Grain', image: 'assets/deed-grain.jpg', color: '--green',
    blurb: 'Tollandia sells grain abroad. It has no tariff dial, but it is the first target when partners strike back.',
    retalNote: 'Partners strike back where it hurts most: Tollandian grain.'
  };

  var households = {
    shopper: { name: 'The Shopper', role: 'Works in a shop', image: 'assets/house-shopper.jpg',
      blurb: 'A small income, and most of it goes on clothes and gadgets. Feels every price rise.' },
    steelworker: { name: 'The Steelworker', role: 'Works at the steel mill', image: 'assets/house-steelworker.jpg',
      blurb: 'The mill is the town. Steel tariffs help, and removing them hits first.' },
    carworker: { name: 'The Car-Plant Worker', role: 'Works at the car plant', image: 'assets/house-carworker.jpg',
      blurb: 'The plant buys steel. When steel costs more, so do cars, and fewer sell.' },
    farmer: { name: 'The Farmer', role: 'Grows grain for export', image: 'assets/house-farmer.jpg',
      blurb: 'Sells grain overseas. When partners retaliate, the farm feels it first.' }
  };

  var economists = {
    freeTrader: {
      name: 'Prof. Edith Marlowe', school: 'The Free-Trader', caresAbout: 'Low prices and efficiency',
      image: 'assets/econ-free-trader.jpg',
      lines: {
        cost: {
          good: 'Families kept most of their money. That is the whole point of trade.',
          bad: 'Every family paid a tax at the till, and got nothing back for it.'
        },
        retal: {
          good: 'A few spats with partners. Cheap enough, this time.',
          bad: 'You picked fights, and farmers paid for them. Trade wars have no winners.'
        },
        protection: {
          good: 'Only light protection. I would have gone lower, but I will take it.',
          bad: 'Tariffs for years on end. Protection became a habit, and habits are costly.'
        },
        clean: {
          good: 'No tariffs, no waste. I have nothing to add.',
          bad: 'I cannot find fault, which is awkward, since I gave this a low grade.'
        }
      }
    },
    strategist: {
      name: 'Gen. Rosalind Okafor', school: 'The Industrial Strategist', caresAbout: 'Home industry and bargaining power',
      image: 'assets/econ-strategist.jpg',
      lines: {
        steelSecure: {
          good: 'The mills survived. A country that cannot make its own steel is not fully free.',
          bad: 'You kept the mills, but at a price I cannot defend. Security should not cost this much.'
        },
        deal: {
          good: 'You used tariffs as leverage, then traded them away. That is how it is done.',
          bad: 'You made a deal, but gave up too much for it.'
        },
        tooCostly: {
          good: 'The tariffs were costly, yet the aim was sound. Keep the aim, trim the price.',
          bad: 'Protection that costs this much stops protecting anyone. It needed a narrower aim.'
        },
        retal: {
          good: 'Some retaliation is the price of leverage. You paid it and moved on.',
          bad: 'Years of retaliation. A bargaining chip you never put down is just a fight.'
        },
        noIndustry: {
          good: 'You let the mills fend for themselves. A bold bet, and it held.',
          bad: 'You guarded nothing. When a crisis comes, there will be no mill to call on.'
        }
      }
    },
    labor: {
      name: 'Dr. Marcus Delacroix', school: 'The Labor Economist', caresAbout: 'Who loses a job, and where',
      image: 'assets/econ-labor.jpg',
      lines: {
        layoffs: {
          good: 'Few factory workers lost work. Behind every number is a kitchen table.',
          bad: 'Factories laid people off. Whole towns carry that for a generation.'
        },
        steelTown: {
          good: 'The steel town kept its jobs. A town is not a spreadsheet.',
          bad: 'The steel town lost its mill. Cheap prices do not pay a mortgage that is already gone.'
        },
        farm: {
          good: 'Farm income held up. Good.',
          bad: 'Farmers took the retaliation, and a cheque from the treasury did not make them whole.'
        },
        squeeze: {
          good: 'Low-income shoppers were not squeezed too hard. That matters to me.',
          bad: 'The shop worker paid the biggest share of income. A tariff is a tax on the poor.'
        },
        clean: {
          good: 'Nobody got hurt much. A rare result.',
          bad: 'I could not name one clear harm, but the whole picture still worried me.'
        }
      }
    },
    hawk: {
      name: 'Walter Pennington', school: 'The Budget Hawk', caresAbout: 'What the treasury collects and pays out',
      image: 'assets/econ-budget-hawk.jpg',
      lines: {
        revenue: {
          good: 'Real money came into the treasury. I do like a full till.',
          bad: 'Little came in, and plenty went out. The books do not balance.'
        },
        squeeze: {
          good: 'You raised some revenue without bleeding the poorest. Barely.',
          bad: 'Revenue from poor shoppers is not clever finance. It is a sales tax in disguise.'
        },
        refunds: {
          good: 'The refunds stung, but the treasury kept enough to cover them.',
          bad: 'The court sent the money back, and the treasury took the hit. Revenue you must return is not revenue.'
        },
        clean: {
          good: 'Clean books. I have little to say, and that is praise.',
          bad: 'No revenue, no worry. But no money in the till either.'
        }
      }
    },
    realist: {
      name: 'Imelda Quist', school: 'The Realist', caresAbout: 'Politics, retaliation and clean exits',
      image: 'assets/econ-realist.jpg',
      lines: {
        retal: {
          good: 'You were hit back once or twice. Partners always answer. You planned for it.',
          bad: 'You expected partners to sit still, and they did not. Plan for the answer.'
        },
        flipflop: {
          good: 'You changed course a few times. Steady is better, but this was fine.',
          bad: 'Up, down, up, down. Firms cannot plan around a policy that flips every year.'
        },
        messyUnwind: {
          good: 'Undoing it was messy, but you got out.',
          bad: 'You built high walls aimed at one partner, then the court tore them down. Messy exits cost real money.'
        },
        clean: {
          good: 'A plan that held together and could be undone. That is rare.',
          bad: 'I cannot fault the politics. I did not like the rest.'
        }
      }
    }
  };

  var consensus = {
    title: 'The Consensus',
    A: 'Families came out ahead. Prices stayed low and partners stayed friendly. This is about as good as it gets.',
    B: 'Some small costs, but nothing broke. Most economists would nod and ask for a little less protection.',
    C: 'A mixed result. Some workers gained and many shoppers paid. Most economists call that a poor trade.',
    D: 'Households paid more than the country gained. Most economists would tell you to ease off.',
    F: 'Families paid heavily for little gain, and partners struck back. This is the outcome most economists warn against.',
    reasons: {
      cost: 'The biggest cost was higher prices at the till.',
      retal: 'The biggest cost was partners striking back.',
      protection: 'The biggest cost was keeping tariffs in place for years.',
      clean: 'Almost nothing went wrong.'
    }
  };

  var president = {
    name: 'President Duke Tollbridge',
    images: { pitch: 'assets/president-pitch.jpg', proud: 'assets/president-proud.jpg', sulk: 'assets/president-sulk.jpg' },
    pitch: [
      'Tollandia, my friends, has been taken advantage of. Everyone says so. Tremendous people say so.',
      'Tariffs. I love tariffs. They are beautiful. The most beautiful tax anyone has ever invented, and foreigners pay it. Allegedly.',
      'Set the dials. Make Tollandia great. Make it greater than great. It will be incredible.'
    ],
    dialQuips: [
      'Beautiful. That is a beautiful number. Look at it.',
      'Higher! Higher is better. It is a known fact.',
      'The biggest tariff in history. People are saying it. Many people.',
      'That tariff will be so strong, so powerful, the dial may need a lie-down.',
      'Foreigners will pay for this. Probably. I have a feeling.',
      'I have been told by very smart people that this is a very good dial.',
      'Nobody has ever raised a tariff like that. Nobody. Believe me.',
      'Now we are talking. Now we are winning.'
    ],
    removeQuips: [
      'Lowering it? Fine. Fine. A very flexible, very generous move.',
      'Some people say we should go lower. Not me. But I am listening. Sort of.',
      'That is a strategic retreat. Very smart. Probably the smartest retreat.',
      'I am not lowering it. I am reshaping it. Completely different.',
      'A temporary dip. We will go back up. It will be the biggest comeback.',
      'My advisers made me do this. I want that on the record.'
    ],
    events: {
      pitch: 'Welcome to the best country in the world. I am the best president it has ever had. Now, let us fix trade.',
      surge: 'Cheap steel is flooding in. It is a disaster. A beautiful disaster for shoppers, but a disaster. People are very upset.',
      eastmark: 'Eastmark is going to answer, believe me. They always do. We are very strong. We will see how strong.',
      farmaid: 'The farmers are great people, the greatest. We will take care of them. Money! Lots of money.',
      court: 'A court. A court! They have struck it down. Incredible. A very unfair decision, but I will survive.',
      newlaw: 'A new law. New rules. I am told it is very complicated, which means it is probably good.',
      election: 'Election year! Keep the tariffs, or drop them. I know what I would do. I always know.',
      final: 'Eight years. Eight beautiful years. Whatever the economists say, I was right. Mostly. Some of it.'
    },
    verdict: {
      proud: 'Look at those tariffs! Eight years of them. The economists are jealous. Totally jealous.',
      sulk: 'Few tariffs. Hardly any tariffs. What is this? I am very disappointed. It is sad.'
    }
  };

  var events = {
    pitch: {
      main: {
        title: 'Telegram: The President Speaks',
        body: 'FROM THE OFFICE OF THE PRESIDENT. STOP. TARIFFS WILL MAKE TOLLANDIA GREAT AGAIN. STOP. SET THE DIALS. YEARS ONE TO EIGHT. STOP.',
        choices: {},
        teach: 'A tariff is a tax on imports. Over the next eight years you set the rate on each product.'
      }
    },
    surge: {
      main: {
        title: 'Telegram: Cheap Steel Pours In',
        body: 'STEEL PRICES HAVE FALLEN FAST. STOP. SHOPPERS AND CAR PLANTS CHEER. STOP. THE STEEL TOWN IS WORRIED. STOP. THE MILL OWNERS BEG FOR A 25 PERCENT TARIFF. STOP.',
        choices: { protect: 'Protect the mills (25% on steel)', decline: 'Let prices fall' },
        teach: 'Cheap steel helps everyone who buys it, but it can close mills. A tariff helps the mill and costs the buyers.'
      }
    },
    eastmark: {
      standoff: {
        title: 'Telegram: Eastmark Strikes Back',
        body: 'YOUR TARIFFS ON EASTMARK ARE TOO HIGH. STOP. EASTMARK WILL STOP BUYING TOLLANDIAN GRAIN UNLESS YOU BACK DOWN. STOP. FARMERS ARE WATCHING. STOP.',
        choices: { hold: 'Hold firm', deal: 'Make a deal' },
        teach: 'High tariffs on one country invite retaliation, and partners aim it at farmers. A deal costs tariffs but wins grain sales back.'
      },
      warning: {
        title: 'Telegram: A Warning From Eastmark',
        body: 'EASTMARK NOTES YOUR NEW TARIFFS. STOP. THEY ARE NOT YET HIGH ENOUGH TO ANSWER. STOP. DO NOT RAISE THEM FURTHER. STOP.',
        choices: {},
        teach: 'Partners usually warn first. A small tariff may be tolerated, but one more step can trigger a trade war.'
      },
      calm: {
        title: 'Telegram: Eastmark Is Quiet',
        body: 'EASTMARK HAS NOTHING TO SAY. STOP. TRADE CONTINUES AS USUAL. STOP.',
        choices: {},
        teach: 'When tariffs on a partner stay low, partners rarely retaliate. Calm trade is quiet trade.'
      }
    },
    farmaid: {
      hit: {
        title: 'Telegram: Farmers Ask For Help',
        body: 'GRAIN EXPORTS HAVE COLLAPSED. STOP. FARMERS ASK THE TREASURY FOR AID. STOP. THE BILL IS BIG. STOP.',
        choices: { pay: 'Pay farm aid', refuse: 'Refuse' },
        teach: 'After the real 2018 trade war, US soybean exports to China fell 75%. About $28 billion of aid followed.'
      },
      harvest: {
        title: 'Telegram: A Good Harvest',
        body: 'THE GRAIN HARVEST IS EXCELLENT. STOP. EXPORTS ARE STRONG. STOP. FARMERS ASK FOR NOTHING. STOP.',
        choices: {},
        teach: 'With no retaliation, farmers keep selling abroad and the treasury owes them nothing.'
      }
    },
    court: {
      struck: {
        title: 'Telegram: The Court Rules',
        body: 'THE HIGH COURT STRIKES DOWN YOUR TARIFFS. STOP. ALL RATES FALL TO ZERO. STOP. LAST YEAR\'S TARIFF MONEY MUST BE REFUNDED. STOP. IMPORTERS WILL RECEIVE THE CHEQUES. STOP.',
        choices: {},
        teach: 'When a court strikes down a tariff, the refunds go to the importers who paid it, not to shoppers.'
      },
      nothing: {
        title: 'Telegram: The Court Rules',
        body: 'THE HIGH COURT RULES THAT TARIFFS NEED A BETTER LAW. STOP. YOU HAD NONE IN PLACE. STOP. THE RULING CHANGES NOTHING. STOP.',
        choices: {},
        teach: 'A tariff that is not there cannot be struck down. This year you can only watch the others.'
      }
    },
    newlaw: {
      moved: {
        title: 'Telegram: Supply Chains Moved',
        body: 'A NEW LAW. STOP. THE TARIFF DIALS ARE FREE TO SET AGAIN. STOP. BUT SOME FACTORIES HAVE LEFT EASTMARK FOR ISLEVIA. STOP. THEY ARE NOT COMING BACK. STOP.',
        choices: {},
        teach: 'Tariffs on one country shift trade to other countries more than they bring it home. Once supply chains move, they stay.'
      },
      none: {
        title: 'Telegram: A New Law',
        body: 'A NEW LAW. STOP. THE TARIFF DIALS ARE FREE TO SET AGAIN. STOP. NO SUPPLY CHAINS HAVE MOVED. STOP. THE FIELD IS OPEN. STOP.',
        choices: {},
        teach: 'You never aimed a tariff at one country long enough to push its factories elsewhere.'
      }
    },
    election: {
      main: {
        title: 'Telegram: Election Year',
        body: 'VOTERS ARE ASKING ABOUT TARIFFS. STOP. SOME LOVE THEM. SOME CANNOT PAY THE BILLS. STOP. KEEP THEM OR DROP THEM. STOP.',
        choices: { keep: 'Keep tariffs as they are', drop: 'Drop every tariff' },
        teach: 'Protection is popular where jobs are protected. The cost is spread out, so fewer people notice it.'
      }
    },
    final: {
      main: {
        title: 'Telegram: The Last Year',
        body: 'ONE YEAR REMAINS. STOP. SET THE DIALS ONE LAST TIME. STOP. THE ECONOMISTS WILL SOON REPORT. STOP.',
        choices: {},
        teach: 'Policies that flip every year cost firms and households too. Steady rules help plans hold together.'
      }
    }
  };

  var lessons = {
    passThrough: 'Shoppers paid about 90 cents of every tariff dollar. Foreign sellers absorbed only about {foreignCents} cents.',
    domesticFollow: 'Home makers raised their prices too, because tariffed rivals cost more. Real washer prices rose 12% in 2018, and untariffed dryers rose too.',
    downstream: 'Steel tariffs raised car plant costs, and {carJobs} car jobs went with them. Steel gained {steelJobs} jobs, at about {costPerJob} per job.',
    diversion: 'A tariff on one country sent trade to others. Eastmark sold less, but Islevia and Southvale took the sales, and few jobs came home.',
    retaliation: 'Eastmark struck back at our grain. Farmers lost sales first, and aid from the treasury only covered part of it.',
    removal: 'A tariff came down. Import prices fell fast, but home-made prices stay high longer. Newly protected jobs can vanish at once.',
    refunds: 'The court struck down the tariffs. Last year\'s tariff money went back to the importers who paid it, not to shoppers.',
    surge: 'Cheap steel is arriving from abroad. That helps shoppers and car plants, but it hurts the steel town.',
    calm: 'No tariffs, no surprises. Prices follow the world market, and everyone buys the cheapest good.'
  };

  var extremes = {
    intro: 'First, two extremes. Four years each. Watch what happens to the same people under very different rules.',
    free: {
      title: 'Free Market',
      summary: 'No tariffs. A household paid {cost} a year in tariffs. The shopper gave up {shopperPct} of income to them. Steel jobs: {steelJobs}. Car jobs: {carJobs}. Farm income lost: {farm}. The treasury kept {treasury}.'
    },
    fortress: {
      title: 'Fortress: 50% on everything',
      summary: 'Every import taxed 50%, and partners struck back. A household paid {cost} a year. The shopper gave up {shopperPct} of income. Steel jobs: {steelJobs}. Car jobs: {carJobs}. Farm income lost: {farm}. The treasury kept {treasury}.'
    },
    takeaway: 'Tariffs help a few and cost many. The cost is spread thin, so it is easy to miss. Now try your own plan.'
  };

  var report = {
    title: 'Annual Report',
    barTitle: 'Where the extra you paid went',
    barLabels: {
      treasury: 'To the treasury',
      homeMakers: 'To home makers (higher prices)',
      wasted: 'Wasted'
    },
    foreignNote: 'Foreign sellers paid only about 10 cents of every dollar.',
    jobsTitle: 'Jobs compared with no tariffs',
    vsNote: 'Compared with a Tollandia that never set a tariff.'
  };

  var ui = {
    start: 'Start',
    sources: 'Where these numbers come from',
    playYears: 'Play the years',
    skip: 'Skip',
    tryPlan: 'Try your own plan',
    nextYear: 'Next Year',
    continueBtn: 'Continue',
    replay: 'Play again',
    back: 'Back',
    eastOnly: 'Eastmark only',
    everyone: 'Everyone',
    locked: 'Locked by the court this year'
  };

  var sources = [
    { title: 'The Impact of the 2018 Tariffs on Prices and Welfare', who: 'Amiti, Redding, Weinstein', year: 2019,
      url: 'https://www.nber.org/papers/w25672', usedFor: 'Tariffs passed fully into import prices; foreign sellers did not cut theirs.' },
    { title: 'The Return to Protectionism', who: 'Fajgelbaum, Goldberg, Kennedy, Khandelwal', year: 2020,
      url: 'https://www.nber.org/papers/w25638', usedFor: 'Annual cost to buyers and net loss after revenue; retaliation made it worse.' },
    { title: 'Tariff Pass-Through at the Border and at the Store: Evidence from US Trade Policy', who: 'Cavallo, Gopinath, Neiman, Tang', year: 2021,
      url: 'https://www.nber.org/papers/w26396', usedFor: 'High pass-through at the border, slower and partial at the shelf.' },
    { title: 'Tracking the Short-Run Price Impact of U.S. Tariffs', who: 'Cavallo, Llamas, Vazquez', year: 2025,
      url: 'https://www.nber.org/papers/w34496', usedFor: 'How fast tariffs reach shop prices.' },
    { title: 'Tariffs in 2025: Short-Run Impacts on the U.S. Economy', who: 'Fajgelbaum, Khandelwal', year: 2026,
      url: 'https://www.nber.org/papers/w35064', usedFor: 'About 90% pass-through, revenue and trade diversion.' },
    { title: 'How Fast Do Tariffs Pass Through into Consumer Prices?', who: 'New York Fed, Liberty Street Economics', year: 2026,
      url: 'https://libertystreeteconomics.newyorkfed.org/2026/10/how-fast-do-tariffs-pass-through-into-consumer-prices/', usedFor: 'Import prices jump first; home-made prices follow months later.' },
    { title: 'The Production Relocation and Price Effects of US Trade Policy: The Case of Washing Machines', who: 'Flaaen, Hortacsu, Tintelnot', year: 2020,
      url: 'https://www.nber.org/papers/w25767', usedFor: 'Washer prices up about 12%, dryers too; about $820,000 per job.' },
    { title: 'Disentangling the Effects of the 2018-2019 Tariffs on a Globally Connected U.S. Manufacturing Sector', who: 'Flaaen, Pierce', year: 2019,
      url: 'https://federalreserve.gov/econres/feds/files/2019086pap.pdf', usedFor: 'Steel-using factories lost more jobs than steel tariffs gained.' },
    { title: 'Help for the Heartland?', who: 'Autor, Beck, Dorn, Hanson', year: 2024,
      url: 'https://www.nber.org/papers/w32082', usedFor: 'Tariffs gave no measurable local job gain; retaliation hurt farm areas.' },
    { title: 'China Soybean Export Briefing', who: 'US International Trade Commission', year: 2019,
      url: 'https://usitc.gov/sites/default/files/publications/332/executive_briefings/chinasoyebot.pdf', usedFor: 'Soybean exports to China fell 75% in a year.' },
    { title: 'Farm Policy: USDA\'s 2018 Trade Aid Packages', who: 'Congressional Research Service', year: 2019,
      url: 'https://www.everycrsreport.com/files/20191205_R45310_7d1e69f6504e1f45e2fddcb6bde2a48344284598.html', usedFor: 'About $28 billion of farm aid over 2018 and 2019.' },
    { title: 'The Reallocation of Global Supply Chains', who: 'NBER Digest', year: 2026,
      url: 'https://www.nber.org/digest/202602/reallocation-global-supply-chains', usedFor: 'Trade moved to other countries more than it came home.' },
    { title: 'The Long and Short (Run) of Trade Elasticities', who: 'Boehm, Levchenko, Pandalai-Nayar', year: 2023,
      url: 'https://www.aeaweb.org/doi/10.1257/aer.20210225', usedFor: 'Trade shifts slowly at first and about 2.5 times more over years.' },
    { title: 'Temporary Protection and Technology Adoption: Evidence from the Napoleonic Blockade', who: 'Juhasz', year: 2018,
      url: 'https://www.aeaweb.org/research/infant-industry-napoleonic-blockade', usedFor: 'The case for temporary protection of young industries.' },
    { title: 'Booth Survey of Economists on Steel and Aluminum Tariffs', who: 'IGM Forum, University of Chicago', year: 2018,
      url: 'https://bfi.uchicago.edu/news/booth-survey-of-economists-finds-no-support-for-tariffs-on-steel-and-aluminum/', usedFor: 'None of 43 economists thought the tariffs would improve welfare.' },
    { title: 'The Price Impact of Canadian Retaliatory Tariffs', who: 'Cavallo and colleagues, Harvard', year: 2026,
      url: 'https://www.hks.harvard.edu/centers/mrcbg/programs/growthpolicy/price-impact-canadian-retaliatory-tariffs', usedFor: 'Prices fell rapidly after tariffs were removed.' },
    { title: 'Pass-Through of Tariffs: Evidence from European Wine Imports', who: 'NBER Digest', year: 2026,
      url: 'https://www.nber.org/index.php/202603/digest/pass-through-tariffs-evidence-european-wine-imports', usedFor: 'Shelf prices stayed high for nearly a year after tariffs expired.' },
    { title: 'Section 232 Tariffs on Steel and Aluminum', who: 'Tax Foundation', year: 2024,
      url: 'https://taxfoundation.org/research/all/federal/section-232-tariffs-steel-aluminum-2024/', usedFor: 'Jobs lost in steel-using industries and the cost of steel tariffs.' },
    { title: 'State of Tariffs', who: 'Yale Budget Lab', year: 2026,
      url: 'https://budgetlab.yale.edu/research/state-tariffs-february-21-2026', usedFor: 'Cost per household, and how it differs between poorer and richer homes.' }
  ];

  var glossary = {
    passThrough: 'How much of a tariff shows up in the price. About 90 cents of every dollar reaches the price buyers pay.',
    retaliation: 'When a partner answers your tariff with its own, usually aimed at your farmers.',
    diversion: 'When trade moves to a third country instead of coming home.',
    wasted: 'Money that buys nothing: buyers pay it, but nobody gains. Sales lost and efforts spent dodging the tariff.',
    stickyPrices: 'Prices that fall slowly after a tariff ends. Home makers keep some of the rise for a while.'
  };

  var disclaimer = 'Customs House is a simplified model. The numbers are rounded and meant to teach, not predict. They are based on the research listed on the sources page, and real life is messier.';

  var gradeNote = 'The prices, jobs and farm losses come from research. The letter grades are the game\'s own judgment calls: simple point rules that weigh what each school of economists cares about most. Different weights would give different grades.';

  var howGraded = {
    consensus: 'Loses points for each 1% of income households pay, each year of retaliation, and each year with tariffs in place.',
    freeTrader: 'Starts at 100. Loses points for the cost to households, each year of retaliation, and each year with any tariff.',
    strategist: 'Starts at 60. Gains points if steel mills stay strong, and for a deal that trades tariffs for gains. Loses points if the cost is too high or retaliation lasts three years or more.',
    labor: 'Starts at 100. Loses points for factory layoffs, for steel town job losses, for lost farm income, and for squeezing shoppers.',
    hawk: 'Starts at 70. Gains points for net money kept by the treasury. Loses points for squeezing shoppers and for tariff money that had to be refunded.',
    realist: 'Starts at 100. Loses points for each year of retaliation, for changing course often, and for a messy unwind after a court ruling.'
  };

  var chapters = {
    listTitle: 'Chapters',
    listIntro: 'Five short lessons, one idea each. Then run the whole country in Your Plan.',
    yourPlan: {
      title: 'Your Plan',
      short: 'Eight years. Every dial. Your call.',
      coach: 'Set the dials for each year. Watch who pays, then read what the economists say.',
      recapTitle: 'The two extremes, in short',
      recap: 'With a fortress of tariffs, a household paid {cost} a year, and the shopper gave up {shopperPct} of income. Steel jobs: {steelJobs}. Car jobs: {carJobs}. Farm income lost: {farm}. The treasury kept {treasury}. Every number is measured against a Tollandia that never set a tariff.'
    },
    whoPays: {
      title: 'Who Pays?',
      short: 'Put a tariff on clothing and see who pays it.',
      coach: 'Set the clothing dial to 25%, then press Next Year. Tollbridge says foreigners pay. Check the bar.',
      takeaway: 'About 90 cents of every tariff dollar is paid at home.',
      takeawayDetail: 'Foreign sellers absorbed only about {foreignCents} cents of each dollar. Shoppers and home makers paid the rest.'
    },
    savingMill: {
      title: 'Saving the Mill',
      short: 'Protect the steel town and count the jobs.',
      coach: 'Set the steel dial to 25%. Then look at the steel jobs and the car jobs side by side.',
      takeaway: 'A few protected jobs cost a lot each, and steel users lose more jobs than steel gains.',
      takeawayDetail: 'Steel gained about {steelJobs} jobs, but car plants lost {carJobs}. Each steel job cost about {costPerJob} a year.'
    },
    oneCountry: {
      title: 'Aim at One Country',
      short: 'Tax Eastmark alone and watch where the trade goes.',
      coach: 'Set the electronics dial to 25%, aimed at Eastmark only. Then see who sells the gadgets instead.',
      takeaway: 'Trade moves to other countries more than it comes home.',
      takeawayDetail: 'About {otherPct}% of Eastmark\'s lost sales went to other countries. Only {homePct}% came home.'
    },
    hitBack: {
      title: 'They Hit Back',
      short: 'Tariffs are set. Eastmark answers where it hurts.',
      coach: 'The tariffs are already in place this time. Press Next Year, then decide how to face the standoff.',
      takeaway: 'Exporters pay for import tariffs.',
      takeawayDetail: 'Farmers lost about {farmLossPct}% of their grain income a year. Farm aid cost the treasury ${aidB} billion.'
    },
    takingAway: {
      title: 'Taking It Away',
      short: 'A court strikes the tariffs down. Watch the mess.',
      coach: 'You cannot touch the dials here. Press Next Year and watch what a removal really does.',
      takeaway: 'Removing a tariff is not a clean undo.',
      takeawayDetail: 'The treasury took in ${grossB} billion, then had to refund ${refundB} billion, and refunds went to importers. Shop prices fell slowly.'
    }
  };

  var promises = {
    title: 'The Promise Ledger',
    intro: 'President Tollbridge made five promises. Here is each one, checked against your numbers.',
    economistsLabel: 'What most economists expect',
    happenedLabel: 'What happened',
    stamps: { kept: 'Kept', partly: 'Partly kept', broken: 'Broken', untried: 'Not tried' },
    howCheckedLabel: 'How we checked',
    foreignPays: {
      promise: 'Foreigners pay it. Not one cent from you. Not one! Tremendous, believe me.',
      economists: 'Studies of recent tariffs found about 90% of the tax was passed on to buyers at home.',
      happened: {
        kept: 'Foreign sellers paid {foreignCents} cents of each tariff dollar. The promise held.',
        partly: 'Foreign sellers paid {foreignCents} cents of each tariff dollar. Some of it, not all.',
        broken: 'Foreign sellers paid only {foreignCents} cents of each tariff dollar. Buyers at home paid the rest.',
        untried: 'You set no tariffs, so there was nothing to check.'
      },
      howChecked: 'Kept if foreign sellers pay half or more of the tariff. Here they always absorb about 10%, because that is what the studies found. No plan can keep this promise.'
    },
    jobsBack: {
      promise: 'The jobs will come roaring back. Roaring! Steel towns will sing.',
      economists: 'In 2018, 0 of 43 economists surveyed agreed steel tariffs help. Steel-using jobs were lost, at $650k to $900k per protected job.',
      happened: {
        kept: 'Steel gained about {steelJobs} jobs, and car jobs changed by {carJobs}. Each steel job cost about {costPerJob} a year.',
        partly: 'Steel gained about {steelJobs} jobs, but car jobs changed by {carJobs}. Each steel job cost about {costPerJob} a year.',
        broken: 'Steel did not gain jobs. Car jobs changed by {carJobs}.',
        untried: 'You set no steel tariff, so there was nothing to check.'
      },
      howChecked: 'Kept if steel gained over 200 jobs and steel plus car jobs together were not negative. Partly if steel gained but the total was negative. Here the car jobs lost always outweigh the steel jobs gained, at any rate, so the best this chapter gets is Partly kept.'
    },
    factoriesHome: {
      promise: 'The factories will come home. Every one! They are packing right now.',
      economists: 'Trade moved to other countries more than it came home.',
      happened: {
        kept: 'Of the sales Eastmark lost, {homePct}% moved home and {otherPct}% moved to other countries.',
        partly: 'Of the sales Eastmark lost, {homePct}% moved home and {otherPct}% moved to other countries.',
        broken: 'Of the sales Eastmark lost, only {homePct}% moved home. {otherPct}% moved to other countries.',
        untried: 'You aimed no tariff at Eastmark alone, so there was nothing to check.'
      },
      howChecked: 'Kept if half or more of Eastmark\'s lost sales were made at home. Partly if a fifth or more. Here little or none comes home at any rate, so this chapter always breaks the promise.'
    },
    theyFold: {
      promise: 'They will fold fast, and farmers will be fine. Eastmark will beg. Fine, fine, fine.',
      economists: 'After the 2018 trade war, soybean exports to China fell 75%, and about $28 billion in aid followed.',
      happened: {
        kept: 'Eastmark folded and farmers were fine.',
        partly: 'You made a deal, but only by dropping your own tariffs. Farmers lost about {farmLossPct}% of grain income a year, and aid cost ${aidB} billion.',
        broken: 'Eastmark did not fold. Farmers lost about {farmLossPct}% of grain income a year, and aid cost ${aidB} billion.',
        untried: 'Eastmark never answered, so there was nothing to check.'
      },
      howChecked: 'A deal here means dropping your own tariffs, and Eastmark always answers a 25% tariff. So the best this promise can get is Partly kept.'
    },
    treasuryBillions: {
      promise: 'Billions and billions for the treasury. Mountains of money. We will not know where to put it.',
      economists: 'The revenue is real, but it shrinks as buyers cut back. In the court case, refunds went to importers, not shoppers.',
      happened: {
        kept: 'Tariffs raised ${grossB} billion. After aid and refunds the treasury kept ${netB} billion.',
        partly: 'Tariffs raised ${grossB} billion. After aid and refunds the treasury kept ${netB} billion. Refunds were ${refundB} billion.',
        broken: 'Tariffs raised ${grossB} billion, but after aid and refunds the treasury kept only ${netB} billion.',
        untried: 'You raised no tariff money, so there was nothing to check.'
      },
      howChecked: 'Kept if the treasury keeps three-quarters or more of what tariffs raise. Partly if a quarter or more. Here the refund takes back about a third of what was raised, so this chapter always lands on Partly kept.'
    }
  };

  var clarity = {
    tariffCost: 'Tariffs cost them {n}/yr',
    allPrices: 'All price changes {n}/yr',
    toggleNote: 'Eastmark only: other countries can still sell at the old price.',
    chapterYear: 'Year {n} of {m}',
    startChapter: 'Start',
    nextChapter: 'Next chapter',
    backToChapters: 'All chapters',
    done: 'Done',
    whatIfLead: 'You didn\'t try it here. This is what a 25% tariff would have done:',
    sections: {
      bar: 'Who paid?', people: 'How households did', jobs: 'Which jobs changed?',
      trade: 'Where did the trade go?', grain: 'What happened to grain?',
      treasury: 'What did the treasury get?', prices: 'What happened to prices?'
    },
    courtLocked: 'The court has struck down the tariffs. Watch what happens next.'
  };

  var promiseSourceNote = 'The president\'s promises echo common arguments made for tariffs in 2018 and 2025. The stamps are the game\'s own checks against its model.';

  return {
    chapters: chapters, promises: promises, clarity: clarity, promiseSourceNote: promiseSourceNote,
    title: title, tagline: tagline, country: country, partners: partners,
    products: products, grain: grain, households: households, economists: economists,
    consensus: consensus, president: president, events: events, lessons: lessons,
    extremes: extremes, report: report, ui: ui, sources: sources, glossary: glossary,
    disclaimer: disclaimer, gradeNote: gradeNote, howGraded: howGraded
  };
})();
if (typeof module !== 'undefined') module.exports = CONTENT;
