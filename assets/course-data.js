// ============================================================
// IoT & Blockchain course data (English only). Rendered by assets/site.js.
// Master in Digital Business and Innovation (MDBI), year II, FABIZ, Bucharest University of Economic Studies.
// To publish a lecture: set available: true and fill in its links.
// ============================================================
(function () {
    const REPO = 'https://github.com/danpele/IoT-Blockchain';
    const COLAB = 'https://colab.research.google.com/github/danpele/IoT-Blockchain/blob/main/';
    const QN = id => 'https://quantinar.com/watch/courseclass/' + id;

    // Quantinar units of the Blockchain Analytics course, by key
    const Q = {
        cryptosNfts: ['Cryptos, NFTs, Digital Assets', QN(1356)],
        bcIntro: ['Blockchain Technology – An Introduction', QN(1029)],
        understanding: ['Understanding Cryptocurrencies', QN(1017)],
        mechanism: ['Blockchain Mechanism and Distributional Characteristics of Cryptos', QN(1639)],
        returns: ['Crypto Currency Returns', QN(1729)],
        robustMarkowitz: ['Robust Markowitz for Crypto-Assets', QN(1668)],
        frm: ['FRM for Cryptos', QN(1044)],
        networks: ['Dynamic Crypto Networks', QN(1046)],
        crossExchange: ['Cross-exchange Crypto Risk', QN(1399)],
        reddit: ['Reddit Sentiment and BTC Returns', QN(1537)],
        musk: ["Elon Musk's Twitter Feed", QN(2071)],
        dai: ['DAI Digital Art Index', QN(1354)],
        aiBlockchain: ['AI Meets Blockchain', QN(2116)],
        p2p: ['Crypto-Backed P2P Lending', QN(2081)]
    };
    const q = (...keys) => keys.map(k => ({ title: Q[k][0], url: Q[k][1] }));

    // links of lecture n: slides, lecture notebook (GitHub + Colab), Quantlets
    // lectures whose notebook / Quantlets are already in the repo
    const NB_READY = [1, 2, 3, 4, 5, 6, 7, 8];
    const QL_READY = [1, 2, 3, 4, 5, 6, 7, 8];
    const L = (n, base) => ({
        en: [
            { type: 'slides', href: `EN/Lectures/lecture${n}_${base}.pdf` },
            ...(NB_READY.includes(n) ? [{ type: 'lectureNb', href: `${REPO}/blob/main/notebooks/lecture${n}_notebook.ipynb`, colab: `${COLAB}notebooks/lecture${n}_notebook.ipynb` }] : []),
            ...(QL_READY.includes(n) ? [{ type: 'quantlets', href: `${REPO}/tree/main/Quantlets/L${n}` }] : [])
        ]
    });

    // a local PDF opened in the bundled PDF.js viewer
    const PDFV = f => 'pdfjs/web/viewer.html?file=' + encodeURIComponent('../../' + f);
    const A = (t, u) => `<a href="${u}" target="_blank" rel="noopener">${t}</a>`;

    window.MFM_DATA = {
        repo: REPO,

        ui: {
            en: {
                pageTitle: 'IoT & Blockchain - Course Website',
                courseTitle: 'IoT &amp; Blockchain',
                subtitle: "Master in Digital Business and Innovation (MDBI), year II | Faculty of Business Administration in Foreign Languages (FABIZ) | Bucharest University of Economic Studies (ASE)",
                nav: { home: 'Home', chapters: 'Lectures', seminars: 'Seminars', assessment: 'Exam', quizzes: 'Quizzes', resources: 'Resources', contact: 'Contact' },
                quizzes: 'Practice Quizzes',
                quizIntro: 'Each attempt draws 15 questions at random from the lecture bank and shuffles the answers. An answer is locked once selected. The quizzes are for practice: they do not count towards the grade and no score is stored.',
                quizSoon: 'The quiz for this lecture is not published yet.',
                question: 'Question', correct: 'Correct!', incorrect: 'Incorrect.', correctIs: 'The correct answer is',
                calc: 'Calculate Score', reset: 'New attempt', score: 'Score', unanswered: 'questions unanswered',
                verdicts: ['Keep practicing!', 'Keep studying!', 'Good job!', 'Excellent!'],
                detailed: 'Detailed Results',
                colQ: 'Q', colQuestion: 'Question', colCorrect: 'Correct answer', colYours: 'Your answer', colResult: 'Result',
                overview: 'Course Overview',
                objectives: 'Learning Outcomes',
                heroTag: 'The lectures of Prof. Daniel Traian Pele treat blockchains and crypto markets as data: returns, volatility and tail risk, crypto indices, stablecoin depegs, networks and machine-learning forecasts, with a Colab notebook for each lecture. The seminars are taught by Prof. Akram Hakiri and Prof. Dan Ștefan Tudose; the seminar of Prof. Tudose covers sensors and the Internet of Things (IoT), data and trust, and business cases built on an IoT prototype.',
                heroCta1: 'Lectures',
                heroCta2: 'Seminars',
                chapters: 'Lectures (Prof. Daniel Traian Pele)',
                chapter: 'Lecture',
                comingSoon: 'Coming soon',
                quantinar: 'Video units on Quantinar',
                formulas: 'Key Formulas',
                links: {
                    slides: 'Slides', lectureNb: 'Notebook', quantlets: 'Quantlets', interactive: 'Interactive', web: 'Web page', colab: 'Open in Colab'
                },
                linkRows: { course: 'Lecture', code: 'Code' },
                seminarsTitle: 'Seminars',
                assessmentTitle: 'Exam',
                resources: 'Resources',
                bibliography: 'Core texts',
                dataSources: 'Data sources',
                contact: 'Contact',
                instructor: 'Lectures and the exam',
                office: 'Questions',
                officeText: 'By e-mail, or before and after class',
                close: 'Close',
                footer: 'IoT &amp; Blockchain | Master in Digital Business and Innovation (MDBI) | Bucharest University of Economic Studies'
            }
        },

        // seminars: one block per seminar teacher; days with slides (PDF, opened in the site's viewer) and the OCW page
        seminars: [
            { name: 'Prof. Akram Hakiri', role: 'Université Toulouse III – Paul Sabatier', dates: 'Thursday 3 – Saturday 5 December 2026', days: [] },
            { name: 'Dan Ștefan Tudose', role: 'Associate Professor, University Politehnica of Bucharest', dates: 'Monday 7 – Thursday 10 December 2026', days: [
                { day: 'Day 1', date: 'Monday 7 December 2026', title: 'Sensors and the Internet of Things', pdf: 'EN/Seminars/tudose_day1_sensors_and_the_internet_of_things.pdf', ocw: 'https://ocw.cs.pub.ro/courses/iothings/seminar/day1' },
                { day: 'Day 2', date: 'Tuesday 8 December 2026', title: 'From data to action: rules and energy', pdf: 'EN/Seminars/tudose_day2_from_data_to_action.pdf', ocw: 'https://ocw.cs.pub.ro/courses/iothings/seminar/day2' },
                { day: 'Day 3', date: 'Wednesday 9 December 2026', title: 'Can you trust the data? Hash chains, tampering, and whether you need a blockchain', pdf: 'EN/Seminars/tudose_day3_can_you_trust_the_data.pdf', ocw: 'https://ocw.cs.pub.ro/courses/iothings/seminar/day3' },
                { day: 'Day 4', date: 'Thursday 10 December 2026', title: 'Business-case pitches: business cases built on a working prototype', pdf: 'EN/Seminars/tudose_day4_business_case_pitches.pdf', ocw: 'https://ocw.cs.pub.ro/courses/iothings/seminar/day4' }
            ] }
        ],

        overview: {
            en: [
                { h: 'Programme', p: ['Master in Digital Business and Innovation (MDBI), year II, 2026–2027', 'Faculty of Business Administration in Foreign Languages (FABIZ), Bucharest University of Economic Studies (ASE)', 'Taught in English'] },
                { h: 'Lectures', p: ['Prof. Daniel Traian Pele, 8 lectures, 17:30–20:40', 'Friday 20 November 2026, room 4102', 'Monday 23 – Friday 27 November 2026, room 4108', 'Wednesday 2 December 2026, room 4103 (Lectures 7 and 8)'] },
                { h: 'Seminars', p: ['3–5 December 2026: Prof. Akram Hakiri, Université Toulouse III – Paul Sabatier', '7–10 December 2026: Prof. Dan Ștefan Tudose, University Politehnica of Bucharest'] },
                { h: 'Exam', p: ['Tuesday 15 December 2026, 17:30, room 4102, 90 minutes', '30 multiple-choice questions on the lectures and the seminars, answered on this website'] },
                { h: 'Tools', p: ['Google Colab notebooks in Python, run in the browser', 'Sign-in with the ASE Google account for the online exam'] }
            ]
        },

        objectives: {
            en: [
                'Collect market and on-chain data from public sources (EODHD, DefiLlama, the Blockchain Research Center, Coin Metrics, block explorers) and check its quality before any analysis',
                'Describe crypto returns with the right statistics and test their stylized facts (heavy tails, volatility clustering, changing correlations) against stocks and gold',
                "Test market efficiency, date bubbles and crashes with drawdowns and the LPPL model, and judge network-value claims such as Metcalfe's law",
                'Build and evaluate a crypto market index such as CRIX (constituents, divisor, tracking error) and read the VCRIX volatility index',
                'Measure risk with EWMA and GARCH volatility, Value-at-Risk (VaR) and Expected Shortfall (ES), and backtest the forecasts',
                'Monitor stablecoin depeg risk and estimate systemic depegging pressure with quantile regression and the De-pegging Pressure Index (DPI)',
                'Map crypto markets as networks, classify crypto assets against traditional asset classes, and measure the effect of protocol upgrades and sentiment',
                'Evaluate machine-learning and AI forecasts out of sample, and detect overfitting and data snooping'
            ]
        },

        chapterCharts: {
            l1: { src: 'charts/ba_l1_value_activity.png', en: 'Bitcoin market value against on-chain activity, monthly, 2014–2025' },
            l2: { src: 'charts/ba_l2_lppl_btc2017.png', en: 'LPPL fit to the 2017 Bitcoin bubble and its estimated critical time' },
            l3: { src: 'charts/ba_l3_replica_vs_crix.png', en: 'Ten-coin CRIX replica against the published Royalton CRIX, 2018–2026' },
            l4: { src: 'charts/ba_l4_var_methods.png', en: 'One-day VaR 1% and ES 2.5% of Bitcoin under four methods' },
            l5: { src: 'charts/ba_l5_svb.png', en: 'USDC, DAI and USDT around the March 2023 SVB depeg, in basis points' },
            l6: { src: 'charts/ba_l6_dpi.png', en: 'De-pegging Pressure Index (DPI), 2020–2026, coloured by quintile' },
            l7: { src: 'charts/ba_l7_mst.png', en: 'Correlations of daily returns and the minimum spanning tree of 19 crypto assets' },
            l8: { src: 'charts/ba_l8_var_models.png', en: 'Bitcoin VaR 1%: breach rates and quantile scores of six models, including Chronos-2' }
        },

        chapters: [
            {
                id: 'l1', num: 1, available: true, web: true, interactive: true, date: { en: 'Fri 20 Nov, room 4102' },
                title: { en: 'Blockchains and Crypto Markets as Data' },
                topics: { en: ['Private money before Bitcoin; classes of crypto-assets', 'Keys, custody, centralised and decentralised exchanges', 'Proof-of-work arithmetic, electricity use and the supply rules', 'Data-quality checks on prices and on-chain series', 'Market concentration: the Herfindahl–Hirschman index (HHI)', 'Log-linear trends with Newey–West standard errors'] },
                links: L(1, 'blockchains_as_data'),
                quantinar: q('cryptosNfts', 'bcIntro', 'understanding')
            },
            {
                id: 'l2', num: 2, available: true, web: true, interactive: true, date: { en: 'Mon 23 Nov, room 4108' },
                title: { en: 'Stylized Facts, Efficiency and Bubbles' },
                topics: { en: ['Moments and the Jarque–Bera test; ACF and Ljung–Box', 'Rolling correlations and variance-ratio tests', 'Drawdowns and the LPPL bubble model', "Metcalfe's law as a model of network value"] },
                links: L(2, 'stylized_facts_efficiency_bubbles'),
                quantinar: q('mechanism', 'returns')
            },
            {
                id: 'l3', num: 3, available: true, web: true, interactive: true, date: { en: 'Tue 24 Nov, room 4108' },
                title: { en: 'Crypto Indices: CRIX, VCRIX and Investible Index Funds' },
                topics: { en: ['Index construction (Laspeyres, divisor, AIC choice of constituents)', 'The CRIX family and the VCRIX volatility index', 'Investible index funds: Royalton CRIX and a spot Bitcoin ETF', 'Nine types of crypto indices: sector, price, futures, volatility, yield, smart beta, fundamentals, sentiment'] },
                links: L(3, 'crypto_indices'),
                quantinar: []
            },
            {
                id: 'l4', num: 4, available: true, web: true, interactive: true, date: { en: 'Wed 25 Nov, room 4108' },
                title: { en: 'Volatility and Tail Risk' },
                topics: { en: ['EWMA and GARCH(1,1)-t by maximum likelihood; residual diagnostics', 'VaR and ES: Normal, historical, EWMA, GARCH-t', 'Kupiec and Christoffersen backtests; Basel traffic light', 'A short out-of-sample check'] },
                links: L(4, 'volatility_tail_risk'),
                quantinar: q('robustMarkowitz')
            },
            {
                id: 'l5', num: 5, available: true, web: true, interactive: true, date: { en: 'Thu 26 Nov, room 4108' },
                title: { en: 'Stablecoins I: Measuring Depeg Risk and On-Chain Early Warning' },
                topics: { en: ['Peg deviations in basis points, exceedance curves and episode counts', 'AMM price impact: constant product and StableSwap', 'Event-level early-warning utility', 'Case: the March 2023 USDC depeg'] },
                links: L(5, 'stablecoins_depeg'),
                quantinar: []
            },
            {
                id: 'l6', num: 6, available: true, web: true, interactive: true, date: { en: 'Fri 27 Nov, room 4108' },
                title: { en: 'Stablecoins II: Systemic Depegging Pressure and Portfolios' },
                topics: { en: ['Reference-adjusted deviations; check loss and quantile regression', '5% Quantile Lasso with GACV selection', 'The De-pegging Pressure Index (DPI)', 'HAC event tests with Holm correction; out-of-sample check-loss skill'] },
                links: L(6, 'stablecoins_dpi'),
                quantinar: q('frm')
            },
            {
                id: 'l7', num: 7, available: true, web: true, interactive: true, date: { en: 'Wed 2 Dec, room 4103' },
                title: { en: 'Networks, Sentiment and Asset Classes' },
                topics: { en: ['Correlation distance, minimum spanning trees, absorption ratio', 'Diebold–Yilmaz spillovers', 'Factor analysis and k-means classification of asset classes', 'Market-model event study (CAR) and text sentiment'] },
                links: L(7, 'networks_sentiment_art'),
                quantinar: q('networks', 'crossExchange', 'reddit', 'musk', 'dai')
            },
            {
                id: 'l8', num: 8, available: true, web: true, interactive: true, date: { en: 'Wed 2 Dec, room 4103' },
                title: { en: 'Machine Learning, AI and Their Limits; Exam Review' },
                topics: { en: ['Walk-forward evaluation; Brier score, AUC, Pesaran–Timmermann test', 'Overfitting, SHAP explanations, the deflated Sharpe ratio', 'VaR from GARCH, quantile regression, gradient-boosted trees and Chronos-2', 'Quantile score and Diebold–Mariano tests; look-ahead in pretrained models'] },
                links: L(8, 'ml_ai_limits'),
                quantinar: q('aiBlockchain', 'p2p')
            }
        ],

        assessment: { en: [
            { h: 'Final exam', p: [
                'Tuesday 15 December 2026, 17:30, room 4102, 90 minutes, on this site: sign in with your ASE Google account, type your family name and first name and the exam code shown on the screen.',
                '30 multiple-choice questions, one point each: 15 on Lectures 1–8, 8 on the seminar of Prof. Dan Ștefan Tudose and 7 on the seminar of Prof. Akram Hakiri, mixed together. The score is the share of correct answers, out of 100.',
                'Each student gets a different set of questions on the screen, drawn from larger question banks, in a different order. Some questions ask you to read a chart or a table. No calculations; a wrong answer costs nothing.',
                'No books, notes or other materials. Answers are saved as you go; if the page closes, sign in again to continue.',
                `Practice exam (Lectures 1–8, 38 questions): ${A('questions (PDF)', PDFV('EN/Exam/practice_exam.pdf'))}`
            ] },
            { h: 'Final grade', p: [
                'The weight of the exam in the final grade is announced in class.'
            ] },
            { h: 'Policies', p: [
                'AI tools may be used to study and to run the notebooks, with substantive AI assistance disclosed; they are not allowed during the exam.',
                'Each slide deck ends with an appendix for self-study. The practice quizzes on this site help you prepare.'
            ] }
        ] },

        resources: [
            { icon: '&#128187;', href: REPO, en: ['GitHub Repository', 'Slides, notebooks, Quantlets and data'] },
            { icon: '&#127891;', img: 'logos/qr_logo.png', href: 'https://quantinar.com/coursecontent/695/blockchain', en: ['Blockchain Analytics on Quantinar', 'Video course with slides and recorded lectures on the topics of the lectures: 23 units'] },
            { icon: '&#128190;', img: 'logos/ql_logo.png', href: REPO + '/tree/main/Quantlets', en: ['Quantlets', 'One notebook for every course chart (Quantlet format)'] },
            { icon: '&#128200;', href: 'https://thecrix.de', en: ['CRIX', 'CRypto IndeX'] },
            { icon: '&#127963;', img: 'logos/ida_square.png', href: 'https://theida.net', en: ['IDA', 'Institute for Digital Assets'] }
        ],

        dataSources: [
            { name: 'EODHD', href: 'https://eodhd.com', en: 'Daily and hourly prices of cryptos, stablecoins, stocks, indices, FX and gold, used in the lectures and notebooks (the files are in the repository, data/)' },
            { name: 'DefiLlama', href: 'https://defillama.com', en: 'Stablecoin supply, DeFi total value locked (TVL) and volumes of decentralised exchanges' },
            { name: 'Blockchain Research Center (BRC)', href: 'https://blockchain-research-center.com/data/', en: 'On-chain activity of Bitcoin, Ethereum and nine other coins: transactions, fees, hash rate, market value (the files are in the repository, data/onchain)' },
            { name: 'Coin Metrics', href: 'https://coinmetrics.io/community-network-data/', en: 'Circulating supply of the coins and Ether issuance (community data)' },
            { name: 'CoinGecko', href: 'https://www.coingecko.com/', en: 'Daily volumes of centralised exchanges and the market value of all coins' },
            { name: 'CBECI', href: 'https://ccaf.io/cbnsi/cbeci', en: 'Cambridge Bitcoin Electricity Consumption Index: mining energy and the geography of mining' },
            { name: 'Etherscan, Dune', href: 'https://etherscan.io', en: 'Further public sources: Ethereum transactions, SQL queries on on-chain data' }
        ],

        bibliography: [
            'Bailey, D. H., &amp; López de Prado, M. (2014). <a href="https://doi.org/10.3905/jpm.2014.40.5.094" target="_blank" rel="noopener">The deflated Sharpe ratio: correcting for selection bias, backtest overfitting, and non-normality</a>. <em>The Journal of Portfolio Management</em>, 40(5), 94–107.',
            'Bollerslev, T. (1986). <a href="https://doi.org/10.1016/0304-4076(86)90063-1" target="_blank" rel="noopener">Generalized autoregressive conditional heteroskedasticity</a>. <em>Journal of Econometrics</em>, 31(3), 307–327.',
            'Christoffersen, P. F. (1998). <a href="https://doi.org/10.2307/2527341" target="_blank" rel="noopener">Evaluating interval forecasts</a>. <em>International Economic Review</em>, 39(4), 841–862.',
            'Diebold, F. X., &amp; Yilmaz, K. (2012). <a href="https://doi.org/10.1016/j.ijforecast.2011.02.006" target="_blank" rel="noopener">Better to give than to receive: predictive directional measurement of volatility spillovers</a>. <em>International Journal of Forecasting</em>, 28(1), 57–66.',
            'Gneiting, T., &amp; Resin, J. (2023). <a href="https://doi.org/10.1214/23-EJS2180" target="_blank" rel="noopener">Regression diagnostics meets forecast evaluation: conditional calibration, reliability diagrams, and coefficient of determination</a>. <em>Electronic Journal of Statistics</em>, 17(2), 3226–3286.',
            'Härdle, W. K., Harvey, C. R., &amp; Reule, R. C. G. (2020). <a href="https://doi.org/10.1093/jjfinec/nbz033" target="_blank" rel="noopener">Understanding cryptocurrencies</a>. <em>Journal of Financial Econometrics</em>, 18(2), 181–208.',
            'Koenker, R., &amp; Bassett, G. (1978). <a href="https://doi.org/10.2307/1913643" target="_blank" rel="noopener">Regression quantiles</a>. <em>Econometrica</em>, 46(1), 33–50.',
            'Lyons, R. K., &amp; Viswanath-Natraj, G. (2023). <a href="https://doi.org/10.1016/j.jimonfin.2022.102777" target="_blank" rel="noopener">What keeps stablecoins stable?</a> <em>Journal of International Money and Finance</em>, 131, 102777.',
            'Makarov, I., &amp; Schoar, A. (2020). <a href="https://doi.org/10.1016/j.jfineco.2019.07.001" target="_blank" rel="noopener">Trading and arbitrage in cryptocurrency markets</a>. <em>Journal of Financial Economics</em>, 135(2), 293–319.',
            'Pele, D. T., Wesselhöfft, N., Härdle, W. K., Kolossiatis, M., &amp; Yatracos, Y. G. (2023). <a href="https://doi.org/10.1080/1351847X.2021.1960403" target="_blank" rel="noopener">Are cryptos becoming alternative assets?</a> <em>The European Journal of Finance</em>, 29(10), 1064–1105.',
            'Trimborn, S., &amp; Härdle, W. K. (2018). <a href="https://doi.org/10.1016/j.jempfin.2018.08.004" target="_blank" rel="noopener">CRIX an index for cryptocurrencies</a>. <em>Journal of Empirical Finance</em>, 49, 107–122.',
            'Urquhart, A. (2016). <a href="https://doi.org/10.1016/j.econlet.2016.09.019" target="_blank" rel="noopener">The inefficiency of Bitcoin</a>. <em>Economics Letters</em>, 148, 80–82.',
            'Zouari, M., Alon, I., &amp; Shtudiner, Z. (2026). <a href="https://doi.org/10.1016/j.jeconbus.2026.106344" target="_blank" rel="noopener">How fast can a run be? Crisis speed across stablecoins, banks, and money market funds</a>. <em>Journal of Economics and Business</em>, 106344 (open access).'
        ],

        contact: {
            name: 'Prof. dr. Daniel Traian Pele',
            email: 'danpele@ase.ro',
            en: ['Bucharest University of Economic Studies', 'Department of Statistics and Econometrics', 'Romanian Academy, Institute for Economic Forecasting']
        },

        footerLogos: [
            ['https://www.ase.ro', 'logos/ase_logo.png', 'ASE'],
            ['https://ipe.ro/new', 'logos/acad_logo.png', 'Romanian Academy, Institute for Economic Forecasting'],
            ['https://www.theida.net/', 'logos/ida_logo.png', 'IDA'],
            ['https://quantinar.com', 'logos/qr_logo.png', 'Quantinar'],
            ['https://quantlet.com', 'logos/ql_logo.png', 'Quantlet'],
            ['https://blockchain-research-center.com/', 'logos/brc_logo.png', 'Blockchain Research Center']
        ],

        quizzes: {}
    };
})();
