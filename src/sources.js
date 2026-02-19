// ============================================
// Source Configuration
// All RSS feeds, scrape targets, and metadata
// ============================================

module.exports = {

  // ──────────────────────────────────────────
  //  INDIA — RSS FEEDS
  // ──────────────────────────────────────────
  india_rss: [
    // News Sources
    {
      name: 'Mercom India',
      url: 'https://www.mercomindia.com/feed',
      sourceType: 'news',
      jurisdiction: 'india',
      defaultCategory: 'energy',
      type: 'News'
    },
    {
      name: 'Saur Energy',
      url: 'https://www.saurenergy.com/feed',
      sourceType: 'news',
      jurisdiction: 'india',
      defaultCategory: 'energy',
      type: 'News'
    },
    {
      name: 'Down To Earth — Energy',
      url: 'https://www.downtoearth.org.in/rss/energy',
      sourceType: 'news',
      jurisdiction: 'india',
      defaultCategory: 'energy',
      type: 'News'
    },
    {
      name: 'Down To Earth — Climate',
      url: 'https://www.downtoearth.org.in/rss/climate-change',
      sourceType: 'news',
      jurisdiction: 'india',
      defaultCategory: 'climate',
      type: 'News'
    },
    {
      name: 'Down To Earth — Environment',
      url: 'https://www.downtoearth.org.in/rss/environment',
      sourceType: 'news',
      jurisdiction: 'india',
      defaultCategory: 'climate',
      type: 'News'
    },
    {
      name: 'PV Magazine India',
      url: 'https://www.pv-magazine-india.com/feed',
      sourceType: 'news',
      jurisdiction: 'india',
      defaultCategory: 'energy',
      type: 'News'
    },
    {
      name: 'PowerLine Magazine',
      url: 'https://powerline.net.in/feed/',
      sourceType: 'news',
      jurisdiction: 'india',
      defaultCategory: 'energy',
      type: 'News'
    },
    {
      name: 'ETEnergyworld',
      url: 'https://energy.economictimes.indiatimes.com/rss/topstories',
      sourceType: 'news',
      jurisdiction: 'india',
      defaultCategory: 'energy',
      type: 'News'
    },

    // Think Tanks
    {
      name: 'CEEW',
      url: 'https://www.ceew.in/rss.xml',
      sourceType: 'thinktank',
      jurisdiction: 'india',
      defaultCategory: 'energy',
      type: 'Report'
    },
    {
      name: 'TERI',
      url: 'https://www.teriin.org/feed',
      sourceType: 'thinktank',
      jurisdiction: 'india',
      defaultCategory: 'energy',
      type: 'Report'
    },
    {
      name: 'ORF Energy',
      url: 'https://www.orfonline.org/rss/expert-speak',
      sourceType: 'thinktank',
      jurisdiction: 'india',
      defaultCategory: 'energy',
      type: 'Analysis'
    },
    {
      name: 'CSE',
      url: 'https://www.cseindia.org/rss',
      sourceType: 'thinktank',
      jurisdiction: 'india',
      defaultCategory: 'climate',
      type: 'Report'
    },
  ],

  // ──────────────────────────────────────────
  //  INDIA — WEB SCRAPERS (Government sources)
  // ──────────────────────────────────────────
  india_scrapers: [
    {
      name: 'CERC',
      baseUrl: 'https://cercind.gov.in',
      // CERC publishes orders and regulations on their website
      // Multiple pages to check:
      targets: [
        {
          url: 'https://cercind.gov.in/orders.html',
          type: 'Order',
          category: 'energy',
          // CSS selectors to extract data (update if site structure changes)
          selectors: {
            container: 'table tbody tr, .order-list li, .content-area a[href$=".pdf"]',
            title: 'td:first-child a, a',
            link: 'a[href]',
            date: 'td:nth-child(2), .date'
          }
        },
        {
          url: 'https://cercind.gov.in/regulations.html',
          type: 'Regulation',
          category: 'energy',
          selectors: {
            container: 'table tbody tr, .regulation-list li, .content-area a[href$=".pdf"]',
            title: 'td:first-child a, a',
            link: 'a[href]',
            date: 'td:nth-child(2), .date'
          }
        }
      ],
      sourceType: 'regulatory',
      jurisdiction: 'india'
    },
    {
      name: 'MoP',
      baseUrl: 'https://powermin.gov.in',
      targets: [
        {
          url: 'https://powermin.gov.in/en/content/acts-and-regulations',
          type: 'Notice',
          category: 'energy',
          selectors: {
            container: 'table tbody tr, .view-content .views-row',
            title: 'td a, .views-field-title a',
            link: 'a[href]',
            date: '.views-field-created, td:last-child'
          }
        },
        {
          url: 'https://powermin.gov.in/en/content/whats-new',
          type: 'Notice',
          category: 'energy',
          selectors: {
            container: '.view-content .views-row, table tbody tr',
            title: '.views-field-title a, td a',
            link: 'a[href]',
            date: '.views-field-created, .date-display-single'
          }
        }
      ],
      sourceType: 'regulatory',
      jurisdiction: 'india'
    },
    {
      name: 'MNRE',
      baseUrl: 'https://mnre.gov.in',
      targets: [
        {
          url: 'https://mnre.gov.in/notices/',
          type: 'Notice',
          category: 'energy',
          selectors: {
            container: 'table tbody tr, .view-content .views-row, .notice-list li',
            title: 'td a, a',
            link: 'a[href]',
            date: 'td:nth-child(2), .date'
          }
        },
        {
          url: 'https://mnre.gov.in/policies-and-regulations/',
          type: 'Regulation',
          category: 'energy',
          selectors: {
            container: 'table tbody tr, .view-content .views-row',
            title: 'td a, a',
            link: 'a[href]',
            date: 'td:nth-child(2), .date'
          }
        }
      ],
      sourceType: 'regulatory',
      jurisdiction: 'india'
    },
    {
      name: 'MoEFCC',
      baseUrl: 'https://moef.gov.in',
      targets: [
        {
          url: 'https://moef.gov.in/en/rules-and-regulations/',
          type: 'Notification',
          category: 'climate',
          selectors: {
            container: 'table tbody tr, .view-content .views-row',
            title: 'td a, a',
            link: 'a[href]',
            date: 'td:nth-child(2), .date'
          }
        }
      ],
      sourceType: 'regulatory',
      jurisdiction: 'india'
    },

    // SERC Tariff Orders
    {
      name: 'MERC',
      baseUrl: 'https://www.merc.gov.in',
      targets: [
        {
          url: 'https://www.merc.gov.in/orders-tariff',
          type: 'Tariff Order',
          category: 'energy',
          selectors: {
            container: 'table tbody tr, .view-content .views-row',
            title: 'td a, a',
            link: 'a[href]',
            date: 'td:nth-child(2), .date'
          }
        }
      ],
      sourceType: 'serc',
      jurisdiction: 'india'
    },
    {
      name: 'TNERC',
      baseUrl: 'http://www.tnerc.gov.in',
      targets: [
        {
          url: 'http://www.tnerc.gov.in/Orders.html',
          type: 'Tariff Order',
          category: 'energy',
          selectors: {
            container: 'table tbody tr',
            title: 'td a',
            link: 'a[href]',
            date: 'td:nth-child(1)'
          }
        }
      ],
      sourceType: 'serc',
      jurisdiction: 'india'
    },
    {
      name: 'KERC',
      baseUrl: 'https://kerc.karnataka.gov.in',
      targets: [
        {
          url: 'https://kerc.karnataka.gov.in/english/orders',
          type: 'Tariff Order',
          category: 'energy',
          selectors: {
            container: 'table tbody tr',
            title: 'td a',
            link: 'a[href]',
            date: 'td:nth-child(2)'
          }
        }
      ],
      sourceType: 'serc',
      jurisdiction: 'india'
    },
    {
      name: 'RERC',
      baseUrl: 'https://rerc.rajasthan.gov.in',
      targets: [
        {
          url: 'https://rerc.rajasthan.gov.in/orders',
          type: 'Tariff Order',
          category: 'energy',
          selectors: {
            container: 'table tbody tr',
            title: 'td a',
            link: 'a[href]',
            date: 'td:nth-child(2)'
          }
        }
      ],
      sourceType: 'serc',
      jurisdiction: 'india'
    },
  ],


  // ──────────────────────────────────────────
  //  WORLD — RSS FEEDS
  // ──────────────────────────────────────────
  world_rss: [
    // News Sources
    {
      name: 'Carbon Brief',
      url: 'https://www.carbonbrief.org/feed',
      sourceType: 'news',
      jurisdiction: 'world',
      defaultCategory: 'climate',
      type: 'News'
    },
    {
      name: 'PV Magazine Global',
      url: 'https://www.pv-magazine.com/feed',
      sourceType: 'news',
      jurisdiction: 'world',
      defaultCategory: 'energy',
      type: 'News'
    },
    {
      name: 'Reuters Energy',
      url: 'https://www.reuters.com/arc/outboundfeeds/v3/all/category/energy/?outputType=xml',
      sourceType: 'news',
      jurisdiction: 'world',
      defaultCategory: 'energy',
      type: 'News'
    },
    {
      name: 'The Guardian — Climate',
      url: 'https://www.theguardian.com/environment/climate-crisis/rss',
      sourceType: 'news',
      jurisdiction: 'world',
      defaultCategory: 'climate',
      type: 'News'
    },
    {
      name: 'The Guardian — Energy',
      url: 'https://www.theguardian.com/environment/energy/rss',
      sourceType: 'news',
      jurisdiction: 'world',
      defaultCategory: 'energy',
      type: 'News'
    },
    {
      name: 'Energy Monitor',
      url: 'https://www.energymonitor.ai/feed',
      sourceType: 'news',
      jurisdiction: 'world',
      defaultCategory: 'energy',
      type: 'News'
    },
    {
      name: 'CleanTechnica',
      url: 'https://cleantechnica.com/feed/',
      sourceType: 'news',
      jurisdiction: 'world',
      defaultCategory: 'energy',
      type: 'News'
    },

    // Think Tanks & Research
    {
      name: 'IEA',
      url: 'https://www.iea.org/rss/news.xml',
      sourceType: 'thinktank',
      jurisdiction: 'world',
      defaultCategory: 'energy',
      type: 'Report'
    },
    {
      name: 'IRENA',
      url: 'https://www.irena.org/rss',
      sourceType: 'thinktank',
      jurisdiction: 'world',
      defaultCategory: 'energy',
      type: 'Report'
    },
    {
      name: 'Ember',
      url: 'https://ember-climate.org/feed/',
      sourceType: 'thinktank',
      jurisdiction: 'world',
      defaultCategory: 'energy',
      type: 'Analysis'
    },
    {
      name: 'WRI',
      url: 'https://www.wri.org/rss.xml',
      sourceType: 'thinktank',
      jurisdiction: 'world',
      defaultCategory: 'climate',
      type: 'Report'
    },
    {
      name: 'RMI',
      url: 'https://rmi.org/feed/',
      sourceType: 'thinktank',
      jurisdiction: 'world',
      defaultCategory: 'energy',
      type: 'Report'
    },
  ],

  // ──────────────────────────────────────────
  //  CATEGORY DETECTION KEYWORDS
  //  Used to auto-classify articles as
  //  'energy' or 'climate'
  // ──────────────────────────────────────────
  categoryKeywords: {
    energy: [
      'electricity', 'tariff', 'solar', 'wind', 'renewable', 'power plant',
      'transmission', 'distribution', 'grid', 'battery', 'storage', 'EV',
      'electric vehicle', 'coal', 'thermal', 'nuclear', 'hydrogen',
      'energy transition', 'DISCOM', 'generation', 'capacity', 'MW', 'GW',
      'bidding', 'auction', 'PPA', 'power purchase', 'interconnection',
      'microgrid', 'rooftop', 'net metering', 'open access', 'RPO',
      'renewable purchase obligation', 'green energy', 'energy efficiency',
      'smart meter', 'power sector', 'CERC', 'SERC', 'tariff order'
    ],
    climate: [
      'climate', 'carbon', 'emission', 'greenhouse', 'GHG', 'net zero',
      'Paris Agreement', 'UNFCCC', 'COP', 'adaptation', 'mitigation',
      'carbon market', 'carbon credit', 'carbon tax', 'deforestation',
      'biodiversity', 'pollution', 'air quality', 'water', 'environment',
      'sustainability', 'ESG', 'green bond', 'climate finance',
      'climate risk', 'extreme weather', 'flood', 'drought', 'heat wave',
      'sea level', 'glacier', 'forest', 'conservation', 'wildlife',
      'EIA', 'environmental clearance', 'MoEFCC', 'CPCB', 'NGT'
    ]
  }
};
