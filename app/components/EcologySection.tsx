'use client';

import { useState } from 'react';

const pumpStages = [
  {
    id: 'feeding',
    title: 'Deep Feeding',
    description: 'Whales dive to bathypelagic depths (400-1,200m) consuming iron-rich prey. The global population consumes 110-320 million tons of biomass annually - rivaling all human marine fisheries combined.',
  },
  {
    id: 'surface',
    title: 'Iron Defecation',
    description: 'Because digestion shuts down during diving, whales defecate at the surface. Southern Ocean sperm whales release ~50 tonnes of bioavailable iron per year, with ~36 tonnes retained in the photic zone.',
  },
  {
    id: 'nutrients',
    title: 'HNLC Fertilization',
    description: 'The Southern Ocean is a High-Nutrient, Low-Chlorophyll (HNLC) zone - iron-limited. Whale feces break this limitation, stimulating phytoplankton blooms that sequester atmospheric CO2.',
  },
  {
    id: 'carbon',
    title: 'Net Carbon Sink',
    description: 'Southern Ocean sperm whales stimulate ~400,000 tonnes of carbon export per year. After subtracting respiratory CO2 (~160,000 tonnes), whales are a NET carbon sink of ~240,000 tonnes/year.',
  },
];

// Whale fall succession stages
const whaleFallStages = [
  {
    stage: 'Mobile Scavenger',
    duration: 'Months to Years',
    description: 'Large scavengers (hagfish, sleeper sharks) strip soft tissue.',
    organisms: ['Hagfish', 'Sleeper sharks', 'Crabs'],
  },
  {
    stage: 'Enrichment Opportunist',
    duration: 'Years',
    description: 'Invertebrates colonize nutrient-rich sediment around bones.',
    organisms: ['Polychaetes', 'Crustaceans', 'Mollusks'],
  },
  {
    stage: 'Sulfophilic',
    duration: 'Decades',
    description: 'Bacteria anaerobically break down bone lipids, releasing H2S. Supports chemosynthetic communities similar to hydrothermal vents.',
    organisms: ['Osedax worms', 'Mussels', 'Tube worms'],
  },
  {
    stage: 'Reef',
    duration: 'Indefinite',
    description: 'Mineral remains serve as substrate for filter feeders.',
    organisms: ['Sponges', 'Anemones', 'Corals'],
  },
];

const clanInfo: Record<string, { title: string; description: string }> = {
  matrilineal: {
    title: 'Matrilineal Society',
    description: 'Female sperm whales live in permanent matrilineal units of 10-20 individuals, led by an experienced matriarch who holds cultural knowledge of feeding grounds and migration routes passed down through generations.',
  },
  codas: {
    title: 'Codas & Dialects',
    description: 'Each clan has distinctive click patterns called "codas" - like dialects. These are learned behaviors, not genetic, proving cultural transmission. Individual whales also have unique "names" - personal click signatures.',
  },
  males: {
    title: 'Male Lifecycle',
    description: 'Males leave their birth group at 10-12 years to join "bachelor schools." As they mature, they become increasingly solitary, migrating to polar waters. They return to tropical breeding grounds only to mate, announcing with distinctive "clang" sounds.',
  },
  babysitting: {
    title: 'Communal Childcare',
    description: 'Since calves cannot dive deep, the group uses a "crèche system" where adults take turns babysitting at the surface. "Wet nurses" and grandmothers may even nurse calves that aren\'t their own.',
  },
};

export default function EcologySection() {
  const [activeStage, setActiveStage] = useState(0);
  const [activeClan, setActiveClan] = useState<string | null>(null);
  const [activeWhaleFall, setActiveWhaleFall] = useState(0);

  return (
    <section id="ecology" className="min-h-screen py-20 px-4">
      <div className="max-w-6xl mx-auto">
        <h2 className="text-3xl md:text-4xl font-bold text-[#00FFFF] text-glow text-center mb-4">
          Culture & Ecology
        </h2>
        <p className="text-gray-300 text-center mb-12 max-w-2xl mx-auto">
          Sperm whales are not just apex predators - they&apos;re ecosystem engineers and cultural beings
        </p>

        <div className="grid md:grid-cols-2 gap-8">
          {/* Whale Pump Diagram */}
          <div className="terminal-panel p-6 rounded-lg">
            <h3 className="text-xl font-bold text-[#00FFFF] mb-4">The Whale Pump</h3>
            <p className="text-sm text-gray-300 mb-6">
              How sperm whales fertilize the ocean and combat climate change
            </p>

            {/* Circular Diagram */}
            <div className="relative w-64 h-64 mx-auto mb-6">
              <svg viewBox="0 0 200 200" className="w-full h-full">
                {/* Center circle */}
                <circle
                  cx="100"
                  cy="100"
                  r="60"
                  fill="none"
                  stroke="#00FFFF"
                  strokeWidth="2"
                  opacity="0.3"
                />

                {/* Rotating arrows */}
                {pumpStages.map((_, index) => {
                  const angle = (index * 90 - 90) * (Math.PI / 180);
                  const x1 = 100 + 50 * Math.cos(angle);
                  const y1 = 100 + 50 * Math.sin(angle);
                  const x2 = 100 + 80 * Math.cos(angle);
                  const y2 = 100 + 80 * Math.sin(angle);

                  return (
                    <g key={index}>
                      <line
                        x1={x1}
                        y1={y1}
                        x2={x2}
                        y2={y2}
                        stroke={activeStage === index ? '#00FFFF' : '#333'}
                        strokeWidth="3"
                        markerEnd="url(#arrow)"
                      />
                      <circle
                        cx={x2}
                        cy={y2}
                        r="8"
                        fill={activeStage === index ? '#00FFFF' : '#1a1a1a'}
                        stroke="#00FFFF"
                        strokeWidth="2"
                        className="cursor-pointer"
                        onClick={() => setActiveStage(index)}
                      />
                    </g>
                  );
                })}

                {/* Arrow marker definition */}
                <defs>
                  <marker
                    id="arrow"
                    markerWidth="10"
                    markerHeight="10"
                    refX="0"
                    refY="3"
                    orient="auto"
                    markerUnits="strokeWidth"
                  >
                    <path d="M0,0 L0,6 L9,3 z" fill="#00FFFF" />
                  </marker>
                </defs>

                {/* Center text */}
                <text
                  x="100"
                  y="100"
                  textAnchor="middle"
                  fill="#00FFFF"
                  fontSize="10"
                  fontFamily="monospace"
                >
                  CYCLE
                </text>
              </svg>
            </div>

            {/* Stage Info */}
            <div className="text-center">
              <div className="text-xs text-gray-500 mb-1">
                Stage {activeStage + 1} of {pumpStages.length}
              </div>
              <h4 className="text-lg font-bold text-[#00FFFF] mb-2">
                {pumpStages[activeStage].title}
              </h4>
              <p className="text-sm text-gray-300">
                {pumpStages[activeStage].description}
              </p>
            </div>

            {/* Stage Navigation */}
            <div className="flex justify-center gap-2 mt-4">
              {pumpStages.map((_, index) => (
                <button
                  key={index}
                  onClick={() => setActiveStage(index)}
                  className={`w-3 h-3 rounded-full transition-all ${
                    activeStage === index ? 'bg-[#00FFFF]' : 'bg-gray-600'
                  }`}
                />
              ))}
            </div>

            {/* Key Stat */}
            <div className="mt-6 p-3 bg-[#00FFFF]/10 rounded text-center">
              <div className="text-2xl font-bold text-[#00FFFF]">40,000 tons</div>
              <div className="text-xs text-gray-300">CO2 sequestered per whale lifetime</div>
            </div>
          </div>

          {/* Social Structure */}
          <div className="terminal-panel p-6 rounded-lg">
            <h3 className="text-xl font-bold text-[#00FFFF] mb-4">Social Structure</h3>
            <p className="text-sm text-gray-300 mb-6">
              Complex matrilineal societies with culture and language
            </p>

            {/* Network Visualization */}
            <div className="relative w-full h-48 mb-6">
              <svg viewBox="0 0 300 150" className="w-full h-full">
                {/* Clan A */}
                <circle
                  cx="75"
                  cy="75"
                  r="40"
                  fill="none"
                  stroke="#00FFFF"
                  strokeWidth="2"
                  opacity={activeClan === 'matrilineal' ? 1 : 0.5}
                  className="cursor-pointer"
                  onClick={() => setActiveClan('matrilineal')}
                />
                <text x="75" y="75" textAnchor="middle" fill="#E0E0E0" fontSize="10">
                  Clan A
                </text>
                <text x="75" y="88" textAnchor="middle" fill="#666" fontSize="8">
                  Matrilineal
                </text>

                {/* Clan B */}
                <circle
                  cx="225"
                  cy="75"
                  r="40"
                  fill="none"
                  stroke="#00FFFF"
                  strokeWidth="2"
                  opacity={activeClan === 'codas' ? 1 : 0.5}
                  className="cursor-pointer"
                  onClick={() => setActiveClan('codas')}
                />
                <text x="225" y="75" textAnchor="middle" fill="#E0E0E0" fontSize="10">
                  Clan B
                </text>
                <text x="225" y="88" textAnchor="middle" fill="#666" fontSize="8">
                  Distinct Codas
                </text>

                {/* Connection line */}
                <line
                  x1="115"
                  y1="75"
                  x2="185"
                  y2="75"
                  stroke="#00FFFF"
                  strokeWidth="1"
                  strokeDasharray="5,5"
                  opacity="0.5"
                />
                <text x="150" y="68" textAnchor="middle" fill="#666" fontSize="8">
                  Shared Waters
                </text>

                {/* Male bachelor */}
                <circle
                  cx="50"
                  cy="30"
                  r="15"
                  fill="none"
                  stroke="#FF6B6B"
                  strokeWidth="2"
                  opacity={activeClan === 'males' ? 1 : 0.5}
                  className="cursor-pointer"
                  onClick={() => setActiveClan('males')}
                />
                <text x="50" y="33" textAnchor="middle" fill="#FF6B6B" fontSize="8">
                  Male
                </text>

                {/* Connection to clan */}
                <line
                  x1="50"
                  y1="45"
                  x2="65"
                  y2="60"
                  stroke="#FF6B6B"
                  strokeWidth="1"
                  strokeDasharray="3,3"
                  opacity="0.5"
                />

                {/* Calf group */}
                <circle
                  cx="150"
                  cy="130"
                  r="20"
                  fill="none"
                  stroke="#00FF88"
                  strokeWidth="2"
                  opacity={activeClan === 'babysitting' ? 1 : 0.5}
                  className="cursor-pointer"
                  onClick={() => setActiveClan('babysitting')}
                />
                <text x="150" y="133" textAnchor="middle" fill="#00FF88" fontSize="8">
                  Crèche
                </text>
              </svg>
            </div>

            {/* Clan Buttons */}
            <div className="grid grid-cols-2 gap-2 mb-4">
              {Object.keys(clanInfo).map((key) => (
                <button
                  key={key}
                  onClick={() => setActiveClan(activeClan === key ? null : key)}
                  className={`px-3 py-2 text-xs rounded transition-all ${
                    activeClan === key
                      ? 'bg-[#00FFFF] text-[#0A0F1E]'
                      : 'bg-[#00FFFF]/10 text-[#00FFFF] hover:bg-[#00FFFF]/20'
                  }`}
                >
                  {clanInfo[key].title}
                </button>
              ))}
            </div>

            {/* Clan Info Display */}
            {activeClan && (
              <div className="p-4 bg-[#00FFFF]/5 rounded border border-[#00FFFF]/20">
                <h4 className="text-sm font-bold text-[#00FFFF] mb-2">
                  {clanInfo[activeClan].title}
                </h4>
                <p className="text-sm text-gray-300 leading-relaxed">
                  {clanInfo[activeClan].description}
                </p>
              </div>
            )}

            {!activeClan && (
              <div className="p-4 text-center text-gray-500 text-sm">
                Click on diagram elements or buttons to learn more
              </div>
            )}
          </div>
        </div>

        {/* Whale Fall Succession */}
        <div className="mt-12 terminal-panel p-6 rounded-lg">
          <h3 className="text-xl font-bold text-[#00FFFF] mb-4">Whale Falls: Deep-Sea Oases</h3>
          <p className="text-sm text-gray-300 mb-6">
            When a whale dies and sinks, its carcass creates a unique ecosystem that can persist for decades
          </p>

          <div className="grid md:grid-cols-2 gap-6">
            {/* Timeline Visualization */}
            <div className="relative">
              <div className="absolute left-4 top-0 bottom-0 w-0.5 bg-gradient-to-b from-[#00FFFF] via-[#00FF88] to-[#FF6B6B]" />

              {whaleFallStages.map((stage, index) => (
                <div
                  key={stage.stage}
                  className={`relative pl-10 pb-6 cursor-pointer transition-all ${
                    activeWhaleFall === index ? 'opacity-100' : 'opacity-50 hover:opacity-75'
                  }`}
                  onClick={() => setActiveWhaleFall(index)}
                >
                  <div
                    className={`absolute left-2 w-5 h-5 rounded-full border-2 transition-all ${
                      activeWhaleFall === index
                        ? 'bg-[#00FFFF] border-[#00FFFF]'
                        : 'bg-[#0A0F1E] border-gray-600'
                    }`}
                  />
                  <div className="text-xs text-gray-500 mb-1">{stage.duration}</div>
                  <div className={`font-bold transition-colors ${
                    activeWhaleFall === index ? 'text-[#00FFFF]' : 'text-gray-300'
                  }`}>
                    {stage.stage}
                  </div>
                </div>
              ))}
            </div>

            {/* Stage Details */}
            <div className="bg-[#00FFFF]/5 rounded-lg p-4 border border-[#00FFFF]/20">
              <div className="text-xs text-[#00FFFF] mb-1">
                Stage {activeWhaleFall + 1}: {whaleFallStages[activeWhaleFall].duration}
              </div>
              <h4 className="text-lg font-bold text-white mb-3">
                {whaleFallStages[activeWhaleFall].stage}
              </h4>
              <p className="text-sm text-gray-300 mb-4 leading-relaxed">
                {whaleFallStages[activeWhaleFall].description}
              </p>

              <div className="text-xs text-gray-500 mb-2">Key Organisms:</div>
              <div className="flex flex-wrap gap-2">
                {whaleFallStages[activeWhaleFall].organisms.map((org) => (
                  <span
                    key={org}
                    className="px-2 py-1 text-xs bg-[#00FFFF]/10 text-[#00FFFF] rounded"
                  >
                    {org}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Osedax Info */}
          <div className="mt-6 p-4 bg-gradient-to-r from-[#FF6B6B]/10 to-transparent rounded border-l-2 border-[#FF6B6B]">
            <h4 className="text-sm font-bold text-[#FF6B6B] mb-2">🪱 Osedax: The Bone-Eating Worms</h4>
            <p className="text-sm text-gray-300 leading-relaxed">
              Discovered in 2002, <em>Osedax</em> (&quot;bone-devourer&quot;) worms have no mouth or gut. Instead, they use root-like tissues
              containing symbiotic bacteria to digest bone lipids. The visible &quot;feathers&quot; are actually gills. Only females
              feed on bones - microscopic males live inside females, essentially as &quot;harems&quot; of up to 100 dwarf males per female.
            </p>
          </div>

          {/* Key Stats */}
          <div className="mt-6 grid grid-cols-3 gap-4 text-center">
            <div className="p-3 bg-[#00FFFF]/5 rounded">
              <div className="text-xl font-bold text-[#00FFFF]">50-100</div>
              <div className="text-xs text-gray-300">Years ecosystem duration</div>
            </div>
            <div className="p-3 bg-[#00FFFF]/5 rounded">
              <div className="text-xl font-bold text-[#00FFFF]">400+</div>
              <div className="text-xs text-gray-300">Species documented</div>
            </div>
            <div className="p-3 bg-[#00FFFF]/5 rounded">
              <div className="text-xl font-bold text-[#00FFFF]">30+</div>
              <div className="text-xs text-gray-300">Unique whale-fall species</div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
