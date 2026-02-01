'use client';

import React, { useState } from 'react';

interface PreyItem {
  name: string;
  scientific: string;
  percentage: number;
  size: string;
  depth: string;
  notes: string;
  color: string;
}

const preyItems: PreyItem[] = [
  {
    name: 'Giant Squid',
    scientific: 'Architeuthis dux',
    percentage: 3,
    size: '2-13 meters',
    depth: '300-1,000m',
    notes: 'Iconic but relatively rare prey; battles leave circular sucker scars on whale skin',
    color: '#FF6B6B',
  },
  {
    name: 'Other Deep-sea Squid',
    scientific: 'Histioteuthis, Gonatus, etc.',
    percentage: 72,
    size: '20-100 cm',
    depth: '200-1,500m',
    notes: 'Numerous medium-sized species make up the vast bulk of diet by mass',
    color: '#FFB6C1',
  },
  {
    name: 'Colossal Squid',
    scientific: 'Mesonychoteuthis hamiltoni',
    percentage: 5,
    size: 'Up to 10 meters',
    depth: '1,000-2,000m',
    notes: 'Largest invertebrate; rotating hooks on tentacles cause distinctive linear scars',
    color: '#FF4444',
  },
  {
    name: 'Octopus',
    scientific: 'Various species',
    percentage: 10,
    size: '0.5-3 meters',
    depth: '500-2,000m',
    notes: 'Including deep-sea octopods',
    color: '#9370DB',
  },
  {
    name: 'Fish',
    scientific: 'Rays, rattails, anglerfish',
    percentage: 10,
    size: 'Various',
    depth: 'Various',
    notes: 'Including small sharks, rays, and various bony fish',
    color: '#4682B4',
  },
];

const battleEvidence = [
  {
    title: 'Sucker Scars',
    description: 'Circular scars from giant squid suckers, up to 10cm in diameter',
    icon: 'scar',
  },
  {
    title: 'Hook Wounds',
    description: 'Linear wounds from colossal squid tentacle hooks',
    icon: 'wound',
  },
  {
    title: 'Stomach Contents',
    description: 'Up to 18,000 squid beaks found in a single whale stomach',
    icon: 'beak',
  },
  {
    title: 'Fresh Captures',
    description: 'Live giant squid observed in stomach contents of stranded whales',
    icon: 'squid',
  },
];

export default function DietSection() {
  const [selectedPrey, setSelectedPrey] = useState<PreyItem | null>(null);

  return (
    <section id="diet" className="py-20 px-4 bg-[#0A0F1E]">
      <div className="max-w-6xl mx-auto">
        <h2 className="text-3xl md:text-4xl font-bold text-[#00FFFF] text-glow text-center mb-4">
          Diet & The Giant Squid Battle
        </h2>
        <p className="text-gray-300 text-center mb-8 max-w-2xl mx-auto">
          900 kg of prey consumed daily in the darkness of the deep ocean
        </p>

        <div className="grid lg:grid-cols-2 gap-8">
          {/* Diet Composition */}
          <div className="terminal-panel p-6 rounded-lg">
            <h3 className="text-xl font-bold text-[#00FFFF] mb-6">Diet Composition</h3>

            {/* Pie Chart Visualization */}
            <div className="relative w-48 h-48 mx-auto mb-6">
              <svg viewBox="0 0 100 100" className="w-full h-full -rotate-90">
                {preyItems.reduce(
                  (acc, item, index) => {
                    const startAngle = acc.totalAngle;
                    const angle = (item.percentage / 100) * 360;
                    const endAngle = startAngle + angle;
                    const largeArc = angle > 180 ? 1 : 0;

                    const startX = 50 + 45 * Math.cos((startAngle * Math.PI) / 180);
                    const startY = 50 + 45 * Math.sin((startAngle * Math.PI) / 180);
                    const endX = 50 + 45 * Math.cos((endAngle * Math.PI) / 180);
                    const endY = 50 + 45 * Math.sin((endAngle * Math.PI) / 180);

                    acc.paths.push(
                      <path
                        key={item.name}
                        d={`M 50 50 L ${startX} ${startY} A 45 45 0 ${largeArc} 1 ${endX} ${endY} Z`}
                        fill={item.color}
                        stroke="#0A0F1E"
                        strokeWidth="1"
                        className="cursor-pointer hover:opacity-80 transition-opacity"
                        onClick={() => setSelectedPrey(selectedPrey?.name === item.name ? null : item)}
                        opacity={selectedPrey && selectedPrey.name !== item.name ? 0.5 : 1}
                      />
                    );

                    acc.totalAngle = endAngle;
                    return acc;
                  },
                  { paths: [] as React.ReactNode[], totalAngle: 0 }
                ).paths}
              </svg>
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="text-center">
                  <div className="text-2xl font-bold text-[#00FFFF]">900</div>
                  <div className="text-xs text-gray-300">kg/day</div>
                </div>
              </div>
            </div>

            {/* Legend */}
            <div className="space-y-2">
              {preyItems.map((item) => (
                <button
                  key={item.name}
                  onClick={() => setSelectedPrey(selectedPrey?.name === item.name ? null : item)}
                  className={`w-full flex items-center justify-between p-2 rounded transition-all ${
                    selectedPrey?.name === item.name
                      ? 'bg-white/10'
                      : 'hover:bg-white/5'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <div
                      className="w-4 h-4 rounded"
                      style={{ backgroundColor: item.color }}
                    />
                    <span className="text-sm text-gray-300">{item.name}</span>
                  </div>
                  <span className="text-sm text-[#00FFFF]">{item.percentage}%</span>
                </button>
              ))}
            </div>

            {/* Selected Prey Details */}
            {selectedPrey && (
              <div className="mt-4 p-4 bg-black/30 rounded-lg">
                <div className="flex items-center justify-between mb-2">
                  <h4 className="font-bold text-white">{selectedPrey.name}</h4>
                  <span className="text-xs text-[#00FFFF] italic">{selectedPrey.scientific}</span>
                </div>
                <div className="grid grid-cols-2 gap-2 mb-3 text-xs">
                  <div>
                    <span className="text-gray-500">Size: </span>
                    <span className="text-gray-300">{selectedPrey.size}</span>
                  </div>
                  <div>
                    <span className="text-gray-500">Depth: </span>
                    <span className="text-gray-300">{selectedPrey.depth}</span>
                  </div>
                </div>
                <p className="text-sm text-gray-300">{selectedPrey.notes}</p>
              </div>
            )}
          </div>

          {/* Giant Squid Encounters */}
          <div className="terminal-panel p-6 rounded-lg">
            <h3 className="text-xl font-bold text-[#00FFFF] mb-4">Battle Evidence</h3>
            <p className="text-sm text-gray-300 mb-6">
              Epic battles occur in total darkness at depths of 1,000+ meters. While rarely observed directly, evidence is written on whale skin.
            </p>

            <div className="space-y-4 mb-6">
              {battleEvidence.map((item) => (
                <div key={item.title} className="flex items-start gap-4 p-3 bg-black/30 rounded">
                  <div className="w-10 h-10 rounded-full bg-[#FF6B6B]/20 flex items-center justify-center flex-shrink-0">
                    <span className="text-[#FF6B6B] text-lg">
                      {item.icon === 'scar' && ''}
                      {item.icon === 'wound' && '\\'}
                      {item.icon === 'beak' && 'V'}
                      {item.icon === 'squid' && 'Q'}
                    </span>
                  </div>
                  <div>
                    <h4 className="font-bold text-gray-200">{item.title}</h4>
                    <p className="text-sm text-gray-300">{item.description}</p>
                  </div>
                </div>
              ))}
            </div>

            {/* Hunting Process */}
            <div className="border-t border-gray-700 pt-4">
              <h4 className="font-bold text-[#00FFFF] mb-3">Feeding Technique: Suction</h4>
              <div className="space-y-2 text-sm">
                {[
                  'Echolocation detects prey at 500m+ distance',
                  'Click rate increases as whale approaches',
                  'Terminal "buzz" provides 3D targeting',
                  'Creates powerful suction to inhale prey',
                  'Prey swallowed whole - teeth not used for chewing',
                ].map((step, index) => (
                  <div key={index} className="flex items-center gap-2 text-gray-300">
                    <span className="text-[#00FFFF]">{index + 1}.</span>
                    {step}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Ambergris Section */}
        <div className="terminal-panel p-6 rounded-lg mt-8">
          <div className="grid md:grid-cols-2 gap-6 items-center">
            <div>
              <h3 className="text-xl font-bold text-[#00FFFF] mb-3">Ambergris: Treasure from the Deep</h3>
              <p className="text-gray-300 text-sm mb-4">
                A waxy substance formed in the intestines, possibly to protect against sharp squid beaks. Found in only 1-5% of sperm whales.
              </p>
              <p className="text-gray-500 text-xs">
                Historically extremely valuable in perfumery as a fixative. Fresh ambergris smells fecal, but aged ambergris develops a complex, sweet, oceanic scent. Now largely replaced by synthetic alternatives.
              </p>
            </div>
            <div className="text-center">
              <div className="text-4xl font-bold text-[#FFD700] mb-2">18,000</div>
              <div className="text-sm text-gray-300">
                Squid beaks found in a single whale stomach
              </div>
              <div className="text-xs text-gray-500 mt-2">
                (Indigestible beaks may contribute to ambergris formation)
              </div>
            </div>
          </div>
        </div>

        {/* Squid vs Whale Stats */}
        <div className="mt-8 grid md:grid-cols-3 gap-4">
          <div className="terminal-panel p-4 rounded-lg text-center">
            <div className="text-3xl font-bold text-[#00FFFF]">150x</div>
            <div className="text-sm text-gray-300">Heavier than giant squid</div>
          </div>
          <div className="terminal-panel p-4 rounded-lg text-center">
            <div className="text-3xl font-bold text-[#00FFFF]">0</div>
            <div className="text-sm text-gray-300">Known whale deaths from squid</div>
          </div>
          <div className="terminal-panel p-4 rounded-lg text-center">
            <div className="text-3xl font-bold text-[#00FFFF]">3%</div>
            <div className="text-sm text-gray-300">Body weight consumed daily</div>
          </div>
        </div>
      </div>
    </section>
  );
}
