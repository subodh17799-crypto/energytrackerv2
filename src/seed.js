// ============================================
// Seed Script
// Populates database with representative samples
// Usage: npm run seed
// ============================================

require('dotenv').config();
const crypto = require('crypto');
const database = require('./database');

function hash(source, title) {
  const normalized = `${source}::${title}`.toLowerCase().replace(/\s+/g, ' ').trim();
  return crypto.createHash('sha256').update(normalized).digest('hex').substring(0, 16);
}

const sampleData = [
  // ── INDIA: CERC ───────────────────────────
  {
    title: 'CERC Notifies Revised Tariff Regulations for FY 2026–31 with Revised Equity Return Norms',
    excerpt: 'The Central Electricity Regulatory Commission has issued the final Terms and Conditions of Tariff Regulations for the control period 2026–31, revising Return on Equity norms for generating companies and transmission licensees to 15.5%.',
    body: 'The CERC has finalized the multi-year tariff framework applicable to central generating stations and inter-state transmission licensees. Key changes include revised ROE, updated O&M expense norms, and new efficiency parameters for thermal plants. The regulations will be effective from 1st April 2026.',
    source: 'CERC', sourceType: 'regulatory', category: 'energy', jurisdiction: 'india',
    type: 'Order', url: 'https://cercind.gov.in/regulations.html', date: '2026-02-17'
  },
  {
    title: 'CERC Issues Draft Regulations on Ancillary Services for Grid Stability',
    excerpt: 'Draft regulations propose a revamped framework for ancillary services procurement, introducing fast-response reserves and tertiary reserves to manage renewable integration challenges.',
    body: 'With increasing renewable energy penetration, CERC has proposed new categories of ancillary services including Fast Response Ancillary Services (FRAS) and Tertiary Reserve Ancillary Services (TRAS). Stakeholder comments are invited within 45 days.',
    source: 'CERC', sourceType: 'regulatory', category: 'energy', jurisdiction: 'india',
    type: 'Draft Regulation', url: 'https://cercind.gov.in/regulations.html', date: '2026-02-14'
  },
  {
    title: 'CERC Order on Cross-Border Electricity Trade Facilitation with Nepal and Bangladesh',
    excerpt: 'Order expands the scope of cross-border power trading, permitting direct bilateral agreements between Indian generators and Nepali/Bangladeshi distribution companies.',
    body: 'Building on the Cross Border Electricity Trade Guidelines, CERC has eased norms to allow more flexible bilateral contracting across borders while maintaining scheduling protocols and deviation settlement mechanisms.',
    source: 'CERC', sourceType: 'regulatory', category: 'energy', jurisdiction: 'india',
    type: 'Order', url: 'https://cercind.gov.in/orders.html', date: '2026-02-10'
  },

  // ── INDIA: MoP ────────────────────────────
  {
    title: 'Ministry of Power Releases Draft National Electricity Plan (Transmission) 2026–32',
    excerpt: 'The draft plan outlines transmission infrastructure requirements of ₹2.4 lakh crore over the next six years, with emphasis on renewable energy zones and inter-regional corridors.',
    body: 'The Ministry has released the draft National Electricity Plan for public consultation. It identifies 38,000 circuit km of new inter-state transmission lines and 1,20,000 MVA of transformation capacity needed by 2032.',
    source: 'MoP', sourceType: 'regulatory', category: 'energy', jurisdiction: 'india',
    type: 'Draft Plan', url: 'https://powermin.gov.in/', date: '2026-02-16'
  },
  {
    title: 'MoP Mandates Smart Metering for All Government Buildings by March 2027',
    excerpt: 'A directive from the Ministry of Power requires all Central Government buildings to install smart prepaid meters to improve energy accounting and reduce losses.',
    body: 'The Ministry has directed all central government departments to ensure 100% smart meter installation in government buildings within 12 months. This is expected to save ₹2,000 crore annually through improved energy management.',
    source: 'MoP', sourceType: 'regulatory', category: 'energy', jurisdiction: 'india',
    type: 'Notice', url: 'https://powermin.gov.in/', date: '2026-02-12'
  },

  // ── INDIA: MNRE ───────────────────────────
  {
    title: 'MNRE Launches PM Surya Ghar Phase-II: Expanded Rooftop Solar Subsidy for 2 Crore Homes',
    excerpt: 'Phase-II of the rooftop solar programme doubles the target to 2 crore households, with enhanced subsidy of up to ₹78,000 per household for systems up to 3 kW.',
    body: 'Building on the success of Phase-I, MNRE has launched an expanded programme targeting 20 million residential rooftop solar installations by 2028. The subsidy structure has been enhanced and the application process streamlined through a single national portal.',
    source: 'MNRE', sourceType: 'regulatory', category: 'energy', jurisdiction: 'india',
    type: 'Notice', url: 'https://mnre.gov.in/', date: '2026-02-15'
  },
  {
    title: 'MNRE Notifies Offshore Wind Energy Lease Rules for Gujarat and Tamil Nadu Coasts',
    excerpt: 'New rules establish the framework for seabed leasing for offshore wind projects, with 15 GW targeted off Gujarat and 5 GW off Tamil Nadu by 2032.',
    body: 'The Ministry has notified comprehensive rules covering seabed survey permits, environmental clearances, and lease tenure for offshore wind development. Viability gap funding details to be announced separately.',
    source: 'MNRE', sourceType: 'regulatory', category: 'energy', jurisdiction: 'india',
    type: 'Regulation', url: 'https://mnre.gov.in/', date: '2026-02-08'
  },

  // ── INDIA: MoEFCC ─────────────────────────
  {
    title: 'MoEFCC Issues Updated EIA Notification 2026: Streamlined Clearances for Green Energy Projects',
    excerpt: 'The updated EIA notification reduces the approval timeline for solar parks and wind projects from 120 to 60 days while strengthening scrutiny for thermal and mining projects.',
    body: 'The Ministry has issued a revised EIA notification with a dual-track approach: fast-tracking environmental clearances for renewable energy projects while maintaining stringent review for fossil fuel and extractive industries.',
    source: 'MoEFCC', sourceType: 'regulatory', category: 'climate', jurisdiction: 'india',
    type: 'Notification', url: 'https://moef.gov.in/', date: '2026-02-13'
  },
  {
    title: 'MoEFCC Releases India\'s Updated Nationally Determined Contributions Report Card',
    excerpt: 'India is on track to achieve 50% non-fossil electricity capacity by 2030, currently at 46.2%. Report highlights gaps in carbon intensity reduction targets.',
    body: 'The biannual NDC progress report shows India has installed 225 GW of non-fossil capacity. However, carbon intensity reduction has slowed, requiring additional policy intervention in the industrial and transport sectors.',
    source: 'MoEFCC', sourceType: 'regulatory', category: 'climate', jurisdiction: 'india',
    type: 'Report', url: 'https://moef.gov.in/', date: '2026-02-06'
  },

  // ── INDIA: NEWS ───────────────────────────
  {
    title: 'India\'s Solar Module Manufacturing Capacity to Reach 110 GW by 2027: ICRA Report',
    excerpt: 'Credit rating agency ICRA projects a massive expansion in domestic solar manufacturing, driven by PLI scheme incentives and BCD on imported modules.',
    body: 'With 15 new integrated cell-and-module facilities under construction, India\'s solar manufacturing base is set to triple. ICRA notes that module prices have declined 12% YoY domestically while import duties have made domestic production cost-competitive.',
    source: 'Mercom India', sourceType: 'news', category: 'energy', jurisdiction: 'india',
    type: 'News', url: 'https://www.mercomindia.com', date: '2026-02-18'
  },
  {
    title: 'NTPC Green Energy Signs 5 GW Hybrid Renewable PPA with Industrial Consortium',
    excerpt: 'NTPC\'s green energy arm has signed the largest corporate PPA in India with a consortium of steel and cement companies for round-the-clock renewable power supply.',
    body: 'The landmark 5 GW agreement combines solar, wind, and battery storage to provide firm power to energy-intensive industries at ₹4.2/kWh, marking a significant milestone in corporate renewable procurement in India.',
    source: 'PV Magazine India', sourceType: 'news', category: 'energy', jurisdiction: 'india',
    type: 'News', url: 'https://www.pv-magazine-india.com', date: '2026-02-17'
  },
  {
    title: 'Delhi Air Quality Crisis: NGT Orders Emergency Measures as AQI Breaches 500',
    excerpt: 'The National Green Tribunal has invoked extraordinary powers to halt construction and industrial activity in NCR as air quality reaches hazardous levels.',
    body: 'With AQI consistently above 400 for two weeks, the NGT has ordered a complete halt to non-essential construction, mandated work-from-home for government employees, and directed CPCB to prepare an emergency action plan with a 72-hour deadline.',
    source: 'Down To Earth', sourceType: 'news', category: 'climate', jurisdiction: 'india',
    type: 'News', url: 'https://www.downtoearth.org.in', date: '2026-02-16'
  },
  {
    title: 'Adani Green Commissions World\'s Largest Single-Location Solar-Wind Hybrid Plant in Rajasthan',
    excerpt: 'The 5.2 GW Khavda hybrid energy park combines 3.5 GW solar and 1.7 GW wind capacity across 18,000 acres in the Rann of Kutch.',
    body: 'Adani Green Energy has achieved full commissioning of the Khavda Renewable Energy Park, the world\'s largest operational hybrid plant. The facility includes 2 GWh of battery energy storage and is connected via a dedicated 765 kV transmission corridor.',
    source: 'Saur Energy', sourceType: 'news', category: 'energy', jurisdiction: 'india',
    type: 'News', url: 'https://www.saurenergy.com', date: '2026-02-15'
  },

  // ── INDIA: THINK TANKS ────────────────────
  {
    title: 'CEEW Study: India Needs ₹15 Lakh Crore Investment in Distribution Infrastructure by 2032',
    excerpt: 'A new CEEW analysis highlights the massive investment gap in India\'s electricity distribution sector, critical for supporting 500 GW renewable capacity.',
    body: 'The CEEW report identifies distribution network strengthening as the single biggest bottleneck to India\'s energy transition, requiring investment 3x the current annual outlay. Key recommendations include privatization of select DISCOMs and green bonds for distribution infrastructure.',
    source: 'CEEW', sourceType: 'thinktank', category: 'energy', jurisdiction: 'india',
    type: 'Report', url: 'https://www.ceew.in', date: '2026-02-14'
  },
  {
    title: 'TERI Proposes Carbon Border Adjustment Mechanism Response Strategy for Indian Exporters',
    excerpt: 'TERI\'s policy brief outlines a three-pronged strategy for Indian exporters to navigate the EU CBAM and emerging carbon border measures from other trade partners.',
    body: 'With CBAM transitional period ending in 2025, TERI recommends Indian exporters adopt verified emissions tracking, explore domestic carbon credit generation, and invest in process decarbonization to maintain competitiveness.',
    source: 'TERI', sourceType: 'thinktank', category: 'climate', jurisdiction: 'india',
    type: 'Policy Brief', url: 'https://www.teriin.org', date: '2026-02-11'
  },

  // ── INDIA: SERC TARIFF ORDERS ─────────────
  {
    title: 'MERC Determines FY 2026-27 Generic Tariff for Solar at ₹2.85/kWh and Wind at ₹3.15/kWh',
    excerpt: 'The Maharashtra Electricity Regulatory Commission has set new benchmark tariffs for renewable energy procurement by state distribution licensees.',
    body: 'MERC\'s tariff order reflects declining technology costs and improved capacity utilization. The Commission also set tariffs for rooftop solar (₹3.40/kWh), small hydro (₹4.15/kWh), and biomass (₹5.20/kWh) projects.',
    source: 'MERC', sourceType: 'serc', category: 'energy', jurisdiction: 'india',
    type: 'Tariff Order', url: 'https://www.merc.gov.in', date: '2026-02-12'
  },
  {
    title: 'TNERC Approves 15% Tariff Hike for TANGEDCO\'s HT Industrial Consumers',
    excerpt: 'The Tamil Nadu Electricity Regulatory Commission has approved a phased tariff increase for high-tension industrial consumers, effective April 2026.',
    body: 'After reviewing TANGEDCO\'s petition for revenue gap reduction, TNERC has approved a 15% tariff increase for HT industrial consumers in two phases (10% from April 2026, 5% from October 2026), while maintaining subsidized rates for agricultural and domestic consumers.',
    source: 'TNERC', sourceType: 'serc', category: 'energy', jurisdiction: 'india',
    type: 'Tariff Order', url: 'http://www.tnerc.gov.in', date: '2026-02-09'
  },
  {
    title: 'KERC Issues Order on Green Energy Open Access Charges Reduction for Karnataka',
    excerpt: 'KERC has reduced open access charges for green energy procurement by 30%, aiming to boost direct corporate renewable energy purchases in the state.',
    body: 'The Karnataka Electricity Regulatory Commission has significantly reduced cross-subsidy surcharge and additional surcharge for renewable energy open access consumers, making it more economical for large industries to procure green power directly.',
    source: 'KERC', sourceType: 'serc', category: 'energy', jurisdiction: 'india',
    type: 'Tariff Order', url: 'https://kerc.karnataka.gov.in', date: '2026-02-05'
  },

  // ── WORLD: NEWS ───────────────────────────
  {
    title: 'EU Reaches Deal on 2040 Climate Target: 90% Emissions Reduction from 1990 Levels',
    excerpt: 'After marathon negotiations, EU member states agree on a binding 90% greenhouse gas reduction target for 2040, with new sectoral roadmaps for industry and agriculture.',
    body: 'The European Council has endorsed the 2040 climate target of 90% net emissions reduction, making the EU the first major economy to legislate a post-2030 climate target. The agreement includes a €300 billion Climate Investment Fund and phase-out dates for remaining fossil fuel subsidies.',
    source: 'The Guardian', sourceType: 'news', category: 'climate', jurisdiction: 'world',
    type: 'News', url: 'https://www.theguardian.com/environment', date: '2026-02-18'
  },
  {
    title: 'Global Battery Storage Installations Surpass 200 GW Milestone in 2025',
    excerpt: 'BloombergNEF data shows grid-scale and behind-the-meter battery deployments reached 200 GW cumulative capacity worldwide, led by China, the US, and Europe.',
    body: 'The 200 GW milestone was reached in Q4 2025, with China accounting for 45% of all new installations. Lithium iron phosphate (LFP) chemistry now dominates 80% of grid-scale deployments. Average storage costs have fallen below $100/kWh for the first time.',
    source: 'Carbon Brief', sourceType: 'news', category: 'energy', jurisdiction: 'world',
    type: 'News', url: 'https://www.carbonbrief.org', date: '2026-02-17'
  },
  {
    title: 'Saudi Arabia Announces $100 Billion Green Hydrogen Export Hub at NEOM',
    excerpt: 'Saudi Arabia reveals detailed plans for the world\'s largest green hydrogen production complex, with 30 GW of solar and wind capacity dedicated to electrolyzer operations.',
    body: 'The NEOM Green Hydrogen Company (NGHC) has announced Phase 2 expansion plans that would make the facility the world\'s largest green hydrogen producer by 2030. The project includes a dedicated desalination plant and ammonia conversion facility for export to Europe and Asia.',
    source: 'Reuters Energy', sourceType: 'news', category: 'energy', jurisdiction: 'world',
    type: 'News', url: 'https://www.reuters.com/business/energy/', date: '2026-02-16'
  },
  {
    title: 'US Inflation Reduction Act Clean Energy Investments Reach $400 Billion: Two-Year Assessment',
    excerpt: 'A comprehensive review shows the IRA has catalyzed $400 billion in clean energy manufacturing and deployment investments across 45 states since 2023.',
    body: 'The two-year assessment of the IRA shows 340,000 new clean energy jobs created, 78 new or expanded manufacturing facilities announced, and utility-scale solar deployment up 45% year-over-year. EV battery manufacturing capacity in the US has quadrupled.',
    source: 'PV Magazine Global', sourceType: 'news', category: 'energy', jurisdiction: 'world',
    type: 'News', url: 'https://www.pv-magazine.com', date: '2026-02-14'
  },
  {
    title: 'Antarctic Ice Sheet Losing Mass at Accelerating Rate, New Satellite Data Shows',
    excerpt: 'ESA\'s CryoSat-3 satellite reveals that Antarctic ice loss has doubled since 2020, contributing to 3.2mm of sea level rise per year.',
    body: 'New high-resolution satellite altimetry from CryoSat-3 shows that the West Antarctic Ice Sheet is now losing ice at 200 gigatonnes per year, up from 100 Gt/yr in 2020. Scientists warn that several tipping points may have been crossed.',
    source: 'The Guardian', sourceType: 'news', category: 'climate', jurisdiction: 'world',
    type: 'News', url: 'https://www.theguardian.com/environment', date: '2026-02-12'
  },
  {
    title: 'China\'s Coal Consumption Peaked in 2025, Government Data Confirms',
    excerpt: 'Official statistics confirm that China\'s coal use declined for the first time since the COVID-19 pandemic, as renewable additions outpaced demand growth.',
    body: 'China\'s National Bureau of Statistics data shows coal consumption fell 2.3% in 2025 compared to 2024. Renewable energy sources now account for 38% of electricity generation. However, experts caution that petrochemical and industrial coal demand could reverse the trend.',
    source: 'Energy Monitor', sourceType: 'news', category: 'energy', jurisdiction: 'world',
    type: 'News', url: 'https://www.energymonitor.ai', date: '2026-02-10'
  },

  // ── WORLD: THINK TANKS ────────────────────
  {
    title: 'IEA World Energy Outlook Special Report: "The Age of Electricity" — Electricity Demand to Double by 2050',
    excerpt: 'The IEA\'s special report projects global electricity demand will double by 2050 driven by EVs, heat pumps, data centres, and industrial electrification.',
    body: 'The IEA projects electricity will become the dominant energy carrier by 2040, overtaking oil. Data centres and AI alone could account for 8% of global electricity demand by 2035. The report calls for tripling grid investment to $1.2 trillion annually.',
    source: 'IEA', sourceType: 'thinktank', category: 'energy', jurisdiction: 'world',
    type: 'Report', url: 'https://www.iea.org', date: '2026-02-15'
  },
  {
    title: 'IRENA: Global Renewable Energy Employment Reaches 18.2 Million in 2025',
    excerpt: 'IRENA\'s annual review shows solar PV remains the largest renewable energy employer, with Asia accounting for 65% of global jobs.',
    body: 'The Annual Review 2025 reveals that renewable energy employment grew 9% year-on-year to reach 18.2 million jobs globally. Solar photovoltaics alone employs 7.1 million people, followed by bioenergy (3.8 million) and wind (1.6 million).',
    source: 'IRENA', sourceType: 'thinktank', category: 'energy', jurisdiction: 'world',
    type: 'Report', url: 'https://www.irena.org', date: '2026-02-13'
  },
  {
    title: 'Ember Global Electricity Review 2026: Renewables Generated 35% of World\'s Electricity',
    excerpt: 'Ember\'s flagship annual report confirms renewables produced 35.2% of global electricity in 2025, up from 30.3% in 2023, driven by record solar and wind additions.',
    body: 'The report shows solar generation grew by 28% in 2025, the fastest of any electricity source globally. Wind grew by 15%. Together, solar and wind now generate more electricity than nuclear power for the first time. Global power sector emissions fell 2% despite total demand growth of 3.5%.',
    source: 'Ember', sourceType: 'thinktank', category: 'energy', jurisdiction: 'world',
    type: 'Report', url: 'https://ember-climate.org', date: '2026-02-11'
  },
  {
    title: 'WRI Report: Climate Adaptation Finance Gap Widens to $366 Billion Annually',
    excerpt: 'The World Resources Institute finds that adaptation finance flows reach only $28 billion against annual needs of $394 billion in developing countries.',
    body: 'WRI\'s Adaptation Finance Report 2026 highlights a growing gap between adaptation needs and available finance. The report recommends new instruments including adaptation bonds, enhanced loss and damage funding, and integration of adaptation into sovereign debt restructuring frameworks.',
    source: 'WRI', sourceType: 'thinktank', category: 'climate', jurisdiction: 'world',
    type: 'Report', url: 'https://www.wri.org', date: '2026-02-09'
  },
  {
    title: 'RMI Analysis: Green Hydrogen Cost Parity with Grey Hydrogen Achievable by 2028 in Optimal Locations',
    excerpt: 'RMI modeling shows green hydrogen can reach $2/kg in regions with excellent solar resources and low-cost electrolyzers, competitive with fossil-based hydrogen.',
    body: 'RMI\'s hydrogen cost analysis identifies Middle East, North Africa, Chile, and parts of India and Australia as regions where green hydrogen can achieve cost parity with grey hydrogen by 2028. The key drivers are sub-$200/kW electrolyzer costs and capacity factors above 45%.',
    source: 'RMI', sourceType: 'thinktank', category: 'energy', jurisdiction: 'world',
    type: 'Analysis', url: 'https://rmi.org', date: '2026-02-07'
  },
];

// Insert all seed data
console.log('🌱 Seeding database with sample data...\n');

const items = sampleData.map(item => ({
  ...item,
  contentHash: hash(item.source, item.title)
}));

const newCount = database.insertUpdates(items);
console.log(`✅ Inserted ${newCount} sample entries.\n`);
console.log('Seed complete. You can now start the server with: npm start\n');
process.exit(0);
