/**
 * Comprehensive Scientific Data for Sperm Whale (Physeter macrocephalus)
 *
 * All data sourced from peer-reviewed literature and established marine biology research.
 * Key sources: Whitehead (2003), Clarke (1996), Madsen et al. (2002), Kawakami (1980)
 */

// ============================================================================
// TAXONOMY & CLASSIFICATION
// ============================================================================
export const taxonomy = {
  kingdom: 'Animalia',
  phylum: 'Chordata',
  class: 'Mammalia',
  order: 'Artiodactyla',
  infraorder: 'Cetacea',
  family: 'Physeteridae',
  genus: 'Physeter',
  species: 'P. macrocephalus',
  binomial: 'Physeter macrocephalus',
  commonNames: ['Sperm Whale', 'Cachalot'],
  etymology: 'Named for the spermaceti organ; "macrocephalus" means "big head" in Greek',
};

// ============================================================================
// PHYSICAL CHARACTERISTICS
// ============================================================================
export const physicalData = {
  size: {
    male: {
      lengthTypical: { min: 15, max: 18, unit: 'meters' },
      lengthMax: { value: 20.7, unit: 'meters', note: 'Largest verified specimen' },
      weightTypical: { min: 35000, max: 45000, unit: 'kg' },
      weightMax: { value: 57000, unit: 'kg' },
    },
    female: {
      lengthTypical: { min: 10, max: 12, unit: 'meters' },
      lengthMax: { value: 12.5, unit: 'meters' },
      weightTypical: { min: 12000, max: 15000, unit: 'kg' },
      weightMax: { value: 24000, unit: 'kg' },
    },
    calf: {
      birthLength: { min: 3.5, max: 4.5, unit: 'meters' },
      birthWeight: { min: 900, max: 1100, unit: 'kg' },
    },
    sexualDimorphism: 'Males 30-50% longer and up to 3x heavier than females',
  },

  head: {
    proportionOfBody: { value: 33, unit: '%', note: 'Largest of any animal' },
    spermacetiOrganWeight: { min: 1800, max: 2000, unit: 'kg' },
    spermacetiOilVolume: { min: 1900, max: 2000, unit: 'liters' },
    junkDescription: 'Lower section of nose containing fatty melon tissue in a series of compartments',
    phoniclipsLocation: 'Between spermaceti organ and junk, at the front of the nose',
  },

  brain: {
    weight: { value: 7.8, typical: 9, unit: 'kg' },
    volume: { value: 8000, unit: 'cm3' },
    comparison: 'Largest brain of any animal ever known to exist',
    encephalizationQuotient: 0.44, // Relative to body size
  },

  teeth: {
    count: { lower: 40, upper: 0, note: 'Only functional teeth in lower jaw' },
    length: { min: 10, max: 20, unit: 'cm' },
    weight: { max: 1, unit: 'kg' },
    eruption: 'Teeth do not erupt until sexual maturity',
    function: 'Not essential for feeding; used in male-male combat',
  },

  skin: {
    color: 'Dark grey to brown, lighter on belly',
    texture: 'Wrinkled, corrugated appearance especially on back third',
    blubberThickness: { min: 7.6, max: 35, unit: 'cm' },
  },

  lifespan: {
    typical: { min: 60, max: 70, unit: 'years' },
    maximum: { value: 77, unit: 'years', note: 'Determined by counting growth rings in teeth' },
  },
};

// ============================================================================
// SIZE COMPARISONS
// ============================================================================
export const sizeComparisons = [
  {
    object: 'Adult Human',
    height: 1.8,
    description: 'A male sperm whale is about 9x longer than an adult human',
    ratio: 9,
  },
  {
    object: 'School Bus',
    length: 12,
    description: 'Females are about the length of a school bus; males are 1.5 buses long',
    ratio: 1.5,
  },
  {
    object: 'African Elephant',
    length: 6.5,
    weight: 6000,
    description: 'A male sperm whale weighs as much as 8-10 African elephants',
    weightRatio: 8,
  },
  {
    object: 'Great White Shark',
    length: 6,
    weight: 2000,
    description: 'A sperm whale is 3x longer and 20x heavier than a great white shark',
    lengthRatio: 3,
    weightRatio: 20,
  },
  {
    object: 'Giant Squid (typical)',
    length: 13,
    weight: 275,
    description: 'A sperm whale is longer and 150x heavier than its main prey',
    weightRatio: 150,
  },
  {
    object: 'Blue Whale',
    length: 30,
    weight: 140000,
    description: 'Blue whales are longer, but sperm whales have the largest brain and can dive deeper',
    note: 'Sperm whales are the largest toothed predator; blue whales are filter feeders',
  },
];

// ============================================================================
// DIVING PHYSIOLOGY
// ============================================================================
export const divingData = {
  depths: {
    typical: { min: 300, max: 800, unit: 'meters' },
    common: { value: 400, unit: 'meters', note: 'Average foraging depth' },
    maximum: { value: 2250, unit: 'meters', note: 'Deepest confirmed dive' },
    theoretical: { value: 3000, unit: 'meters', note: 'Based on entanglement evidence in deep cables' },
  },

  durations: {
    typical: { min: 35, max: 45, unit: 'minutes' },
    maximum: { value: 138, unit: 'minutes', note: 'Over 2 hours recorded' },
    surfaceInterval: { min: 8, max: 15, unit: 'minutes', note: 'Recovery time between dives' },
    breathsPerSurfacing: { min: 40, max: 70, note: 'Rapid breathing to reload oxygen' },
  },

  speed: {
    cruising: { min: 5, max: 10, unit: 'km/h' },
    maximum: { value: 35, unit: 'km/h', note: 'In short bursts when threatened' },
    ascentRate: { value: 140, unit: 'm/min', note: 'Rapid ascent after deep dive' },
    descentRate: { value: 170, unit: 'm/min', note: 'Vertical dive descent' },
  },

  adaptations: [
    {
      name: 'Myoglobin Concentration',
      description: 'Muscle contains 10x more myoglobin than terrestrial mammals',
      detail: 'Stores oxygen in muscles for use during breath-hold diving',
      depth: 0,
    },
    {
      name: 'Collapsible Lungs',
      description: 'Lungs collapse completely by 100m depth',
      detail: 'Forces air into non-absorbent dead spaces, preventing nitrogen narcosis and decompression sickness',
      depth: 100,
    },
    {
      name: 'Flexible Ribcage',
      description: 'Ribs are attached by flexible cartilage, not fused to the sternum',
      detail: 'Allows thoracic cavity to compress without damage under extreme pressure',
      depth: 100,
    },
    {
      name: 'Bradycardia',
      description: 'Heart rate drops from 60 bpm to as low as 4-10 bpm',
      detail: 'Reduces oxygen consumption by slowing metabolism and restricting blood flow to non-vital organs',
      depth: 200,
    },
    {
      name: 'Peripheral Vasoconstriction',
      description: 'Blood flow restricted to brain, heart, and essential organs',
      detail: 'Muscles rely on stored myoglobin oxygen; blood is reserved for vital systems',
      depth: 300,
    },
    {
      name: 'Retia Mirabilia',
      description: 'Complex networks of blood vessels ("wonderful nets")',
      detail: 'Buffer pressure changes, regulate blood flow, and help manage dissolved gases',
      depth: 500,
    },
    {
      name: 'Spermaceti Thermoregulation',
      description: 'Spermaceti oil changes density with temperature',
      detail: 'Cold water solidifies oil, increasing density to aid descent; warm blood liquefies it for ascent',
      depth: 1000,
    },
  ],

  pressureData: {
    surface: { value: 1, unit: 'atm' },
    at100m: { value: 11, unit: 'atm' },
    at1000m: { value: 101, unit: 'atm' },
    at2000m: { value: 201, unit: 'atm' },
    at3000m: { value: 301, unit: 'atm' },
  },
};

// ============================================================================
// BIOACOUSTICS
// ============================================================================
export const bioacousticsData = {
  clickCharacteristics: {
    sourceLevel: { value: 236, unit: 'dB re 1uPa @ 1m', note: 'Loudest biological sound known' },
    frequency: { min: 5, max: 24, unit: 'kHz', primary: 15 },
    duration: { min: 15, max: 30, unit: 'ms', note: 'Individual click duration' },
    interClickInterval: { typical: { min: 0.5, max: 2, unit: 'seconds' } },
    directionalBeamwidth: { value: 10, unit: 'degrees', note: 'Highly focused forward' },
  },

  clickTypes: [
    {
      name: 'Usual Clicks',
      rate: { min: 0.5, max: 2, unit: 'clicks/second' },
      function: 'Long-range echolocation, orientation, searching for prey',
      description: 'Regular, evenly-spaced clicks used during travel and foraging descent',
    },
    {
      name: 'Creaks (Buzzes)',
      rate: { min: 200, max: 600, unit: 'clicks/second' },
      function: 'Close-range prey targeting and capture',
      description: 'Rapid-fire clicks creating continuous stream for high-resolution imaging of prey',
    },
    {
      name: 'Slow Clicks (Clangs)',
      rate: { value: 6, unit: 'seconds interval' },
      function: 'Male reproductive advertisement',
      description: 'Extremely loud, low-frequency clicks produced only by mature males',
    },
    {
      name: 'Codas',
      pattern: 'Patterned sequences of 3-40 clicks',
      function: 'Social communication, individual/group identity',
      description: 'Learned vocalizations exchanged during social interactions; clan-specific dialects',
    },
    {
      name: 'Trumpets',
      description: 'Rare vocalization, possibly distress or startle response',
      function: 'Unknown, possibly alarm or surprise',
    },
  ],

  soundProduction: {
    mechanism: 'Pneumatic system in the nasal complex',
    process: [
      'Air passes through the right nasal passage (left is for breathing)',
      'Air reaches the phonic lips (museau de singe - "monkey lips")',
      'Phonic lips vibrate, creating the initial sound pulse',
      'Sound travels backward through spermaceti organ',
      'Sound reflects off frontal air sac at back of skull',
      'Sound passes forward through the junk (acoustic lens)',
      'Junk focuses sound into a directional beam projected forward',
    ],
    uniqueFeature: 'Only the right nostril is used for sound production; left is a true blowhole',
  },

  codaDialects: {
    description: 'Clans are identified by shared coda repertoires - cultural not genetic',
    examples: [
      { name: 'Regular', pattern: '1+1+1+1+1', description: 'Five evenly spaced clicks' },
      { name: 'Plus One', pattern: '1+1+1+(pause)+1', description: 'Three clicks, pause, then one' },
      { name: 'Short', pattern: '1+(pause)+1', description: 'Two clicks with pause' },
      { name: 'Identity Coda', pattern: 'Variable', description: 'Individual signature, like a name' },
    ],
    caribbeanClans: ['Eastern Caribbean Clan', 'EC2 Clan'],
    pacificClans: ['Regular Clan', 'Plus-One Clan', 'Short Clan', 'Palindrome Clan', 'Four-Plus Clan'],
  },

  hearingRange: {
    min: { value: 0.1, unit: 'kHz' },
    max: { value: 100, unit: 'kHz' },
    mostSensitive: { min: 2, max: 20, unit: 'kHz' },
  },

  detectionRange: {
    echolocation: { value: 500, unit: 'meters', note: 'For detecting prey' },
    communication: { min: 10, max: 60, unit: 'km', note: 'Depending on conditions' },
  },
};

// ============================================================================
// DIET & FEEDING
// ============================================================================
export const dietData = {
  dailyConsumption: {
    weight: { value: 900, unit: 'kg', note: 'Approximately 3% of body weight' },
    calorieEquivalent: { value: 3000000, unit: 'kcal' },
  },

  primaryPrey: [
    {
      name: 'Giant Squid',
      scientific: 'Architeuthis dux',
      percentage: 30,
      size: { min: 2, max: 13, unit: 'meters' },
      weight: { max: 275, unit: 'kg' },
      depth: { min: 300, max: 1000, unit: 'meters' },
      notes: 'Iconic prey species, leaves circular sucker scars on whale skin',
    },
    {
      name: 'Colossal Squid',
      scientific: 'Mesonychoteuthis hamiltoni',
      percentage: 5,
      size: { max: 14, unit: 'meters' },
      weight: { max: 500, unit: 'kg' },
      depth: { min: 1000, max: 2000, unit: 'meters' },
      notes: 'Largest invertebrate; hooks on tentacles cause distinctive scars',
    },
    {
      name: 'Other Deep-sea Squid',
      scientific: 'Various (Histioteuthis, Gonatus, etc.)',
      percentage: 45,
      notes: 'Numerous medium-sized squid species make up bulk of diet',
    },
    {
      name: 'Octopus',
      scientific: 'Various species',
      percentage: 10,
      notes: 'Including deep-sea octopods',
    },
    {
      name: 'Demersal Fish',
      scientific: 'Rays, sharks, various bony fish',
      percentage: 10,
      notes: 'Including angler fish, rattails, and small sharks',
    },
  ],

  feedingBehavior: {
    technique: 'Suction feeding - creates negative pressure to inhale prey',
    evidence: 'Stomach contents found virtually intact; teeth not used for chewing',
    huntingStrategy: [
      'Echolocate to detect prey at distances up to 500m',
      'Approach using click trains for tracking',
      'Transition to rapid "buzz" clicks for final targeting',
      'Create suction to draw prey into mouth',
      'Swallow prey whole or in large pieces',
    ],
    beakAccumulation: 'Indigestible squid beaks accumulate in intestines, possibly contributing to ambergris formation',
  },

  squidBattleEvidence: {
    suckerScars: 'Circular scars up to 10cm diameter from giant squid suckers',
    hookScars: 'Linear wounds from colossal squid tentacle hooks',
    squidInStomach: 'Up to 18,000 squid beaks found in single whale stomach',
    behavioralNotes: 'Battles likely occur in total darkness at depth; outcome usually favors whale',
  },

  ambergris: {
    description: 'Waxy substance formed in intestines, possibly around irritating squid beaks',
    value: 'Historically valuable in perfumery; now largely synthetic substitutes used',
    rarity: 'Found in only 1-5% of sperm whales',
  },
};

// ============================================================================
// GEOGRAPHIC DISTRIBUTION
// ============================================================================
export const distributionData = {
  range: {
    description: 'Global distribution in all deep oceans',
    latitudeRange: { min: -70, max: 70, unit: 'degrees' },
    excludedAreas: ['Arctic Ocean (mostly)', 'Shallow continental shelf waters'],
  },

  habitats: [
    {
      type: 'Open Ocean',
      depth: { min: 1000, unit: 'meters' },
      description: 'Pelagic waters over deep ocean basins',
      preference: 'Primary habitat for foraging',
    },
    {
      type: 'Continental Slope',
      depth: { min: 200, max: 3000, unit: 'meters' },
      description: 'Edge of continental shelves with steep drop-offs',
      preference: 'Productive feeding areas',
    },
    {
      type: 'Submarine Canyons',
      description: 'Underwater valleys that concentrate prey',
      preference: 'Hotspots for aggregation',
    },
  ],

  migrationPatterns: {
    females: {
      range: 'Stay in tropical and subtropical waters year-round',
      latitude: { max: 45, unit: 'degrees' },
      reason: 'Calves cannot tolerate cold polar waters',
    },
    males: {
      juvenile: 'Remain with mothers until 4-21 years old',
      bachelor: 'Form loose groups, gradually move to higher latitudes',
      mature: 'Become largely solitary, travel to polar waters',
      breeding: 'Return to tropical waters to mate',
      latitude: { max: 70, unit: 'degrees' },
    },
    seasonality: 'Males show seasonal north-south movements; females more resident',
  },

  hotspots: [
    { location: 'Azores, Portugal', note: 'Year-round resident population' },
    { location: 'Kaikoura, New Zealand', note: 'Males, year-round' },
    { location: 'Dominica, Caribbean', note: 'Resident female groups' },
    { location: 'Galapagos Islands', note: 'Female groups and calves' },
    { location: 'Gulf of Mexico', note: 'Deep water population' },
    { location: 'Mediterranean Sea', note: 'Genetically distinct population' },
    { location: 'Sea of Cortez', note: 'Female groups' },
    { location: 'Sri Lanka', note: 'Major aggregation site' },
    { location: 'Mauritius', note: 'Important calving area' },
    { location: 'Norway/Iceland', note: 'Feeding grounds for males' },
  ],

  populationEstimates: {
    global: { min: 300000, max: 450000 },
    preWhaling: { estimate: 1100000 },
    recoveryRate: 'Slow; approximately 1% per year',
  },
};

// ============================================================================
// SOCIAL STRUCTURE & BEHAVIOR
// ============================================================================
export const socialData = {
  groupTypes: [
    {
      name: 'Matrilineal Unit',
      size: { min: 10, max: 20 },
      composition: 'Related females and their immature offspring',
      stability: 'Permanent; individuals stay for life',
      behavior: 'Core social unit; share childcare, knowledge, and vocal dialects',
    },
    {
      name: 'Clan',
      size: { min: 100, max: 10000 },
      composition: 'Multiple matrilineal units sharing same coda dialect',
      stability: 'Cultural grouping; not based on close kinship',
      behavior: 'Members prefer associating with same-clan whales',
    },
    {
      name: 'Bachelor Group',
      size: { min: 2, max: 20 },
      composition: 'Young males after leaving birth group (10-21 years)',
      stability: 'Fluid; individuals come and go',
      behavior: 'Loose associations that decrease with age',
    },
    {
      name: 'Solitary Males',
      composition: 'Mature bulls 25+ years',
      behavior: 'Largely solitary except when visiting female groups to mate',
    },
  ],

  alloparenting: {
    description: 'Communal care of calves by non-mothers',
    behaviors: [
      'Babysitting at surface while mothers dive',
      'Allonursing by "wet nurses" and grandmothers',
      'Defensive circle (Marguerite formation) around calves when threatened',
    ],
    importance: 'Essential because calves cannot dive deep; ensures continuous protection',
  },

  culturalTransmission: {
    evidence: [
      'Coda dialects are learned, not inherited genetically',
      'Calves learn codas over first 2 years through imitation',
      'Different clans in same area maintain distinct dialects',
      'Foraging techniques may be culturally transmitted',
    ],
    implication: 'Sperm whales have culture - socially learned behaviors shared by groups',
  },

  communication: {
    visual: 'Limited - dark environment at depth',
    tactile: 'Physical contact during social bonding',
    acoustic: 'Primary mode - clicks, codas, and slow clicks',
    chemoreception: 'Possible use of scent/taste for close-range recognition',
  },
};

// ============================================================================
// REPRODUCTION & LIFE CYCLE
// ============================================================================
export const reproductionData = {
  maturity: {
    femaleSexual: { min: 7, max: 13, unit: 'years' },
    femalePhysical: { value: 30, unit: 'years' },
    maleSexual: { min: 10, max: 12, unit: 'years' },
    malePhysical: { value: 50, unit: 'years' },
    maleSocialMaturity: { min: 25, max: 27, unit: 'years', note: 'When males begin breeding' },
  },

  reproduction: {
    gestationPeriod: { min: 14, max: 16, unit: 'months', typical: 15 },
    birthInterval: { min: 4, max: 6, unit: 'years' },
    lactationPeriod: { min: 2, max: 13, unit: 'years', typical: 2 },
    twinning: 'Extremely rare',
    birthSeason: 'Year-round in tropics; peaks may occur',
    birthPosition: 'Tail-first delivery; calf guided to surface by mother',
  },

  calfDevelopment: [
    { age: 'Birth', milestone: '4m long, 1 tonne; can swim immediately' },
    { age: '1-2 years', milestone: 'Learns codas and social behaviors; begins solid food' },
    { age: '2-4 years', milestone: 'Weaning; increasing independence' },
    { age: '4-10 years', milestone: 'Juvenile; remains with mother group' },
    { age: '10-21 years', milestone: 'Males gradually leave; females stay' },
  ],

  matingSystem: {
    type: 'Polygynous - males mate with multiple females',
    behavior: [
      'Males visit female groups and stay for hours to weeks',
      'Males produce "slow clicks" to advertise presence',
      'Little observed aggression between males near females',
      'Females may exercise mate choice',
    ],
    competition: 'Males show extensive scarring from tooth rakes - intraspecific fighting',
  },

  longevity: {
    female: { typical: 70, max: 80, unit: 'years' },
    male: { typical: 60, max: 70, unit: 'years', note: 'Higher mortality from combat and solitary life' },
    postReproductive: 'Females may live decades past reproductive age - possible grandmother effect',
  },
};

// ============================================================================
// ECOLOGICAL ROLE
// ============================================================================
export const ecologyData = {
  whalePump: {
    description: 'Vertical nutrient transport from deep ocean to surface',
    mechanism: [
      'Feed at depths of 300-2000m on nutrient-rich prey',
      'Return to surface to breathe and rest',
      'Defecate at surface, releasing iron and nitrogen',
      'Nutrients fertilize phytoplankton in nutrient-poor surface waters',
      'Phytoplankton produce oxygen and sequester carbon',
    ],
    carbonSequestration: {
      perWhale: { value: 33, unit: 'tonnes/year', note: 'Annual fecal contribution' },
      lifetime: { value: 40000, unit: 'tonnes', note: 'Including whale carcass carbon' },
      global: { value: 200000, unit: 'tonnes/year', note: 'Pre-whaling sperm whale population' },
    },
    ironContribution: {
      concentration: '10 million times more iron in feces than seawater',
      importance: 'Iron is limiting nutrient for phytoplankton in many ocean regions',
    },
  },

  whaleFall: {
    description: 'Whale carcass sinking to ocean floor creates unique ecosystem',
    carbonTransfer: { value: 30, unit: 'tonnes', note: 'Carbon delivered to deep sea per whale' },
    ecosystemDuration: { min: 50, max: 100, unit: 'years' },
    stages: [
      'Mobile scavenger stage (months) - sharks, hagfish, crabs',
      'Enrichment opportunist stage (months-years) - polychaete worms, crustaceans',
      'Sulfophilic stage (decades) - chemosynthetic bacteria, unique invertebrates',
    ],
    uniqueSpecies: 'Over 400 species associated with whale falls, some found nowhere else',
  },

  predators: {
    natural: [
      { predator: 'Orca (Killer Whale)', target: 'Calves and weakened adults', frequency: 'Rare' },
      { predator: 'Large Sharks', target: 'Calves', frequency: 'Very rare' },
      { predator: 'False Killer Whale', target: 'Calves', frequency: 'Occasional reports' },
    ],
    defenseBehavior: [
      'Marguerite formation - adults form circle with heads inward, tails out',
      'Adults may ram attackers or use tail flukes',
      'Group cohesion - injured members supported at surface',
    ],
  },

  ecosystemServices: [
    'Carbon sequestration and climate regulation',
    'Nutrient cycling - whale pump effect',
    'Support of deep-sea ecosystems via whale falls',
    'Indicators of ocean ecosystem health',
    'Cultural and scientific value',
  ],
};

// ============================================================================
// CONSERVATION & THREATS
// ============================================================================
export const conservationData = {
  status: {
    iucn: 'Vulnerable (population trend: Unknown)',
    cites: 'Appendix I (international trade banned)',
    usaEsa: 'Endangered',
    mmpa: 'Depleted',
  },

  populationHistory: {
    preWhaling: { value: 1100000, era: 'Pre-1700' },
    postWhaling: { value: 360000, era: '1880' },
    protected: { value: 300000, era: '1986 moratorium' },
    current: { min: 300000, max: 450000, era: 'Present' },
    recovery: 'Slow recovery due to low reproductive rate',
  },

  threats: [
    {
      name: 'Ship Strikes',
      severity: 'Medium',
      description: 'Collisions with large vessels cause fatal injuries',
      trend: 'Increasing with shipping traffic',
    },
    {
      name: 'Acoustic Pollution',
      severity: 'High',
      description: 'Sonar, seismic surveys, and shipping noise interfere with echolocation and communication',
      trend: 'Increasing',
      impact: 'Behavioral changes, chronic stress, hearing damage',
    },
    {
      name: 'Entanglement',
      severity: 'Medium',
      description: 'Fishing gear, especially longlines and gillnets',
      trend: 'Stable',
    },
    {
      name: 'Plastic Pollution',
      severity: 'Medium-High',
      description: 'Ingestion of plastic debris causes digestive blockages',
      trend: 'Increasing',
    },
    {
      name: 'Chemical Pollution',
      severity: 'Medium',
      description: 'Bioaccumulation of PCBs, heavy metals, and pesticides',
      trend: 'Decreasing in some regions',
    },
    {
      name: 'Climate Change',
      severity: 'Unknown',
      description: 'Ocean warming and acidification affect prey distribution',
      trend: 'Increasing',
    },
  ],

  whalingHistory: {
    peakEra: '1800-1987',
    totalKilled: { estimate: 1000000, note: 'Approximate total from industrial whaling' },
    products: [
      { name: 'Spermaceti Oil', use: 'Lamp fuel, candles, lubricant' },
      { name: 'Whale Oil', use: 'Lamp fuel, industrial lubricant' },
      { name: 'Ambergris', use: 'Perfume fixative' },
      { name: 'Teeth', use: 'Scrimshaw, ivory substitute' },
    ],
    modernMoratorium: { year: 1986, body: 'International Whaling Commission' },
  },
};

// ============================================================================
// QUICK FACTS FOR DISPLAY
// ============================================================================
export const quickFacts = [
  {
    label: 'Brain Mass',
    value: '9 kg',
    description: 'Largest brain on Earth',
    detail: 'Weighs 6x more than human brain; largest of any animal ever known to exist'
  },
  {
    label: 'Maximum Dive',
    value: '138 min',
    description: 'Over 2 hours underwater',
    detail: 'Typical dives 35-45 minutes; can hold breath longer than any other mammal'
  },
  {
    label: 'Sound Level',
    value: '236 dB',
    description: 'Loudest animal sound',
    detail: 'Louder than a jet engine; used for echolocation to hunt in complete darkness'
  },
  {
    label: 'Maximum Depth',
    value: '2,250 m',
    description: 'Confirmed by tag data',
    detail: 'Deepest diving mammal; routinely reach 1,000m+ daily'
  },
  {
    label: 'Body Length',
    value: '18 m',
    description: 'Adult male length',
    detail: 'Females 11-12m; largest toothed predator in existence'
  },
  {
    label: 'Daily Food',
    value: '900 kg',
    description: 'Squid and fish consumed',
    detail: 'About 3% of body weight; mostly deep-sea squid species'
  },
];

// ============================================================================
// ENHANCED HOTSPOT DATA FOR WHALE VIEWER
// ============================================================================
export const anatomyHotspots = {
  spermacetiOrgan: {
    title: 'Spermaceti Organ',
    location: 'Upper section of head',
    content: 'A massive oil-filled organ weighing up to 2 tonnes, containing 1,900+ liters of spermaceti oil. Named by early whalers who mistook the waxy oil for sperm.',
    function: [
      'Focuses and amplifies echolocation sounds',
      'Buoyancy control through temperature-regulated density changes',
      'May act as a battering ram in male competition',
    ],
    facts: [
      'Oil solidifies at 31C, below sperm whale body temperature',
      'Cold water drawn into nasal passages can cool and solidify the oil',
      'Accounts for up to 1/3 of total body length',
    ],
  },
  junk: {
    title: 'Junk (Melon)',
    location: 'Lower section of head, below spermaceti organ',
    content: 'A series of fatty tissue compartments that acts as an acoustic lens, focusing outgoing echolocation clicks into a narrow, powerful beam.',
    function: [
      'Sound focusing and beam formation',
      'Fine-tuning of click directionality',
      'Cushioning during head-butting',
    ],
    facts: [
      'Contains case-like compartments filled with liquid wax and oil',
      'Structure unique among cetaceans',
      'Named by whalers who considered it inferior to spermaceti',
    ],
  },
  phonicLips: {
    title: 'Phonic Lips (Museau de Singe)',
    location: 'Front of nasal complex',
    content: 'Paired fatty tissue structures that vibrate to produce the initial click sound. French for "monkey lips" due to their appearance.',
    function: [
      'Sound generation through pneumatic vibration',
      'Control of click characteristics',
    ],
    facts: [
      'Only the right phonic lips are used for echolocation',
      'Left nasal passage is modified as the true blowhole',
      'Can produce clicks at 236 dB - loudest biological sound',
    ],
  },
  blowhole: {
    title: 'Blowhole',
    location: 'Left side of head, front',
    content: 'Unlike other whales, the sperm whale\'s blowhole is located at the front left of the head, creating a distinctive forward-angled spout.',
    function: [
      'Breathing at surface',
      'Distinctive 45-degree angle spout identification',
    ],
    facts: [
      'S-shaped with left nostril only open',
      'Right nostril is internally modified for sound production',
      'Spout can reach 5 meters high',
    ],
  },
  teeth: {
    title: 'Teeth',
    location: 'Lower jaw only',
    content: '18-26 conical teeth per side of the lower jaw, each up to 20cm long and weighing up to 1kg. Upper jaw has sockets but no functional teeth.',
    function: [
      'Male-male competition (not feeding)',
      'Gripping large prey (secondary)',
    ],
    facts: [
      'Teeth don\'t erupt until puberty',
      'Growth rings used to determine age',
      'Whales with worn or missing teeth feed normally',
      'Historically used for scrimshaw carving',
    ],
  },
  eye: {
    title: 'Eyes',
    location: 'Sides of head, behind jaw angle',
    content: 'Relatively small eyes for body size, positioned to provide limited binocular vision. Vision is secondary to echolocation.',
    function: [
      'Surface orientation and navigation',
      'Social interaction recognition',
      'Limited use at depth due to darkness',
    ],
    facts: [
      'About 7cm diameter (grapefruit-sized)',
      'Adapted for low-light but not complete darkness',
      'Echolocation is primary sense for hunting',
    ],
  },
  fluke: {
    title: 'Tail Fluke',
    location: 'Rear',
    content: 'Powerful horizontal tail flukes spanning up to 5 meters, the primary propulsion for diving and swimming.',
    function: [
      'Propulsion and maneuvering',
      'Distinctive raised fluke display when diving',
      'Defensive weapon against predators',
    ],
    facts: [
      'Unique trailing edge patterns used for individual ID',
      'Raised high out of water before deep dive',
      'Can generate swimming speeds up to 35 km/h',
    ],
  },
  flipper: {
    title: 'Pectoral Flippers',
    location: 'Sides, behind head',
    content: 'Small paddle-shaped flippers used for steering and stability, not propulsion. Contains bones homologous to human arm and hand.',
    function: [
      'Steering and braking',
      'Stability during maneuvering',
      'Social touching during interactions',
    ],
    facts: [
      'About 1.8m long - small relative to body',
      'Contains remnant finger bones',
      'Cannot support body weight',
    ],
  },
  dorsalHump: {
    title: 'Dorsal Hump',
    location: 'Back, posterior third of body',
    content: 'Instead of a dorsal fin, sperm whales have a low, rounded hump followed by a series of smaller bumps (crenulations) along the spine to the tail.',
    function: [
      'Stability during swimming',
      'Species identification feature',
    ],
    facts: [
      'No true dorsal fin like most whales',
      'Crenulations are unique to sperm whales',
      'Hump position helps identify surfacing whales',
    ],
  },
  ribcage: {
    title: 'Ribcage',
    location: 'Thorax',
    content: 'Uniquely flexible ribcage with cartilage connections allowing complete collapse under pressure, a critical diving adaptation.',
    function: [
      'Protects heart and lungs at surface',
      'Collapses to prevent nitrogen absorption at depth',
      'Allows lung compression without injury',
    ],
    facts: [
      'Ribs not fused to sternum',
      'Collapses completely by 100m depth',
      'Prevents "the bends" (decompression sickness)',
    ],
  },
  muscle: {
    title: 'Muscles',
    location: 'Throughout body',
    content: 'Extremely dark, almost black muscle tissue due to exceptionally high myoglobin content - 10x higher than terrestrial mammals.',
    function: [
      'Oxygen storage for extended dives',
      'Propulsion and movement',
    ],
    facts: [
      'Myoglobin stores oxygen for use during dives',
      'Dark color from iron in myoglobin',
      'Can function on stored oxygen for 2+ hours',
    ],
  },
};
