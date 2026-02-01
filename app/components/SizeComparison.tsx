'use client';

import { useState } from 'react';

interface ComparisonItem {
  name: string;
  length: number; // meters
  height?: number;
  weight: number; // kg
  description: string;
  color: string;
  icon: string;
}

const comparisonItems: ComparisonItem[] = [
  {
    name: 'Adult Human',
    length: 1.8,
    weight: 75,
    description: 'Average adult human for scale reference',
    color: '#FF6B6B',
    icon: 'human',
  },
  {
    name: 'Great White Shark',
    length: 6,
    weight: 2000,
    description: 'One of the ocean\'s apex predators',
    color: '#888888',
    icon: 'shark',
  },
  {
    name: 'Giant Squid',
    length: 13,
    weight: 275,
    description: 'Primary prey of sperm whales',
    color: '#FF69B4',
    icon: 'squid',
  },
  {
    name: 'School Bus',
    length: 12,
    weight: 12000,
    description: 'Standard US school bus',
    color: '#FFD93D',
    icon: 'bus',
  },
  {
    name: 'African Elephant',
    length: 6.5,
    weight: 6000,
    description: 'Largest land animal',
    color: '#8B7355',
    icon: 'elephant',
  },
  {
    name: 'Orca (Killer Whale)',
    length: 8,
    weight: 6000,
    description: 'Sometimes preys on sperm whale calves',
    color: '#1A1A1A',
    icon: 'orca',
  },
];

const spermWhaleData = {
  male: {
    name: 'Male Sperm Whale',
    length: 18,
    weight: 45000,
    color: '#00FFFF',
  },
  female: {
    name: 'Female Sperm Whale',
    length: 11,
    weight: 15000,
    color: '#00CCCC',
  },
  calf: {
    name: 'Sperm Whale Calf',
    length: 4,
    weight: 1000,
    color: '#00AAAA',
  },
};

const physicalStats = [
  { label: 'Male Length', value: '15-18 m', max: '20.7 m' },
  { label: 'Female Length', value: '10-12 m', max: '12.5 m' },
  { label: 'Male Weight', value: '35-45 tonnes', max: '57 tonnes' },
  { label: 'Female Weight', value: '12-15 tonnes', max: '24 tonnes' },
  { label: 'Calf Birth Length', value: '3.5-4.5 m', max: null },
  { label: 'Calf Birth Weight', value: '900-1100 kg', max: null },
  { label: 'Brain Weight', value: '7.8-9 kg', max: null },
  { label: 'Head Proportion', value: '1/3 of body', max: null },
];

export default function SizeComparison() {
  const [selectedComparison, setSelectedComparison] = useState<string>('male');
  const [hoveredItem, setHoveredItem] = useState<string | null>(null);

  const getWhaleData = () => {
    return spermWhaleData[selectedComparison as keyof typeof spermWhaleData] || spermWhaleData.male;
  };

  const maxLength = 20; // max length for scale

  return (
    <section id="size" className="py-20 px-4 bg-gradient-to-b from-[#0A0F1E] to-[#0A1220]">
      <div className="max-w-6xl mx-auto">
        <h2 className="text-3xl md:text-4xl font-bold text-[#00FFFF] text-glow text-center mb-4">
          Size & Scale
        </h2>
        <p className="text-gray-300 text-center mb-8 max-w-2xl mx-auto">
          The sperm whale is the largest toothed predator on Earth
        </p>

        {/* Whale Type Selector */}
        <div className="flex justify-center gap-4 mb-8">
          {Object.entries(spermWhaleData).map(([key, data]) => (
            <button
              key={key}
              onClick={() => setSelectedComparison(key)}
              className={`px-4 py-2 rounded-lg transition-all ${
                selectedComparison === key
                  ? 'bg-[#00FFFF] text-[#0A0F1E] font-bold'
                  : 'bg-[#00FFFF]/10 text-[#00FFFF] hover:bg-[#00FFFF]/20'
              }`}
            >
              {data.name}
            </button>
          ))}
        </div>

        {/* Visual Comparison */}
        <div className="terminal-panel p-6 rounded-lg mb-8">
          <h3 className="text-lg font-bold text-[#00FFFF] mb-6 text-center">
            Length Comparison (Scale: 1px = 0.1m)
          </h3>

          <div className="space-y-4">
            {/* Sperm Whale */}
            <div className="flex items-center gap-4">
              <div className="w-32 text-right text-sm text-gray-300">
                {getWhaleData().name}
              </div>
              <div className="flex-1 h-12 bg-gray-900 rounded overflow-hidden relative">
                <div
                  className="h-full rounded transition-all duration-500"
                  style={{
                    width: `${(getWhaleData().length / maxLength) * 100}%`,
                    backgroundColor: getWhaleData().color,
                  }}
                >
                  <div className="absolute inset-0 flex items-center justify-end pr-2">
                    <span className="text-xs font-bold text-[#0A0F1E]">
                      {getWhaleData().length}m / {(getWhaleData().weight / 1000).toFixed(1)}t
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Comparison items */}
            {comparisonItems.map((item) => (
              <div
                key={item.name}
                className="flex items-center gap-4"
                onMouseEnter={() => setHoveredItem(item.name)}
                onMouseLeave={() => setHoveredItem(null)}
              >
                <div className="w-32 text-right text-sm text-gray-300">{item.name}</div>
                <div className="flex-1 h-8 bg-gray-900 rounded overflow-hidden relative">
                  <div
                    className="h-full rounded transition-all duration-300"
                    style={{
                      width: `${(item.length / maxLength) * 100}%`,
                      backgroundColor: item.color,
                      opacity: hoveredItem === item.name ? 1 : 0.7,
                    }}
                  />
                  <div className="absolute inset-0 flex items-center pl-2">
                    <span className="text-xs text-gray-300">
                      {item.length}m
                      {hoveredItem === item.name && ` / ${item.weight >= 1000 ? (item.weight/1000).toFixed(1) + 't' : item.weight + 'kg'}`}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Hover info */}
          {hoveredItem && (
            <div className="mt-4 p-3 bg-black/30 rounded text-center">
              <p className="text-sm text-gray-300">
                {comparisonItems.find(i => i.name === hoveredItem)?.description}
              </p>
              <p className="text-xs text-[#00FFFF] mt-1">
                A {getWhaleData().name.toLowerCase()} is{' '}
                <strong>
                  {(getWhaleData().length / (comparisonItems.find(i => i.name === hoveredItem)?.length || 1)).toFixed(1)}x
                </strong>{' '}
                longer
              </p>
            </div>
          )}
        </div>

        {/* Weight Comparisons */}
        <div className="grid md:grid-cols-2 gap-8 mb-8">
          <div className="terminal-panel p-6 rounded-lg">
            <h3 className="text-lg font-bold text-[#00FFFF] mb-4">Weight Equivalents</h3>
            <p className="text-sm text-gray-300 mb-4">
              An adult male sperm whale (45 tonnes) weighs as much as:
            </p>
            <div className="space-y-3">
              {[
                { label: 'African Elephants', count: 8, icon: 'elephant' },
                { label: 'Great White Sharks', count: 23, icon: 'shark' },
                { label: 'Adult Humans (75kg)', count: 600, icon: 'people' },
                { label: 'Giant Squid', count: 164, icon: 'squid' },
                { label: 'Cars', count: 30, icon: 'car' },
              ].map((eq) => (
                <div key={eq.label} className="flex items-center justify-between p-3 bg-black/30 rounded">
                  <span className="text-gray-300">{eq.label}</span>
                  <span className="text-[#00FFFF] font-bold">{eq.count}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="terminal-panel p-6 rounded-lg">
            <h3 className="text-lg font-bold text-[#00FFFF] mb-4">Physical Statistics</h3>
            <div className="space-y-3">
              {physicalStats.map((stat) => (
                <div key={stat.label} className="flex items-center justify-between p-2 border-b border-gray-800">
                  <span className="text-sm text-gray-300">{stat.label}</span>
                  <div className="text-right">
                    <span className="text-[#00FFFF]">{stat.value}</span>
                    {stat.max && (
                      <span className="text-xs text-gray-500 ml-2">(max: {stat.max})</span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Notable Features */}
        <div className="terminal-panel p-6 rounded-lg">
          <h3 className="text-lg font-bold text-[#00FFFF] mb-4 text-center">Notable Physical Features</h3>
          <div className="grid md:grid-cols-4 gap-4">
            {[
              {
                title: 'Head',
                value: '1/3',
                unit: 'of body',
                description: 'Largest head-to-body ratio of any animal',
              },
              {
                title: 'Brain',
                value: '9',
                unit: 'kg',
                description: 'Largest brain of any animal ever known',
              },
              {
                title: 'Teeth',
                value: '40-52',
                unit: 'count',
                description: 'Up to 20cm long, only in lower jaw',
              },
              {
                title: 'Fluke Span',
                value: '4.5',
                unit: 'meters',
                description: 'Powerful tail for vertical diving',
              },
            ].map((feature) => (
              <div key={feature.title} className="text-center p-4 bg-black/30 rounded">
                <div className="text-3xl font-bold text-[#00FFFF]">
                  {feature.value}
                  <span className="text-lg text-gray-300"> {feature.unit}</span>
                </div>
                <div className="text-sm font-medium text-gray-200 mt-1">{feature.title}</div>
                <div className="text-xs text-gray-500 mt-2">{feature.description}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Sexual Dimorphism Note */}
        <div className="mt-8 p-4 border border-[#00FFFF]/30 rounded-lg bg-[#00FFFF]/5 text-center">
          <p className="text-sm text-gray-300">
            <strong className="text-[#00FFFF]">Sexual Dimorphism:</strong> Male sperm whales are 30-50% longer and up to 3x heavier than females. Males continue growing throughout their lives, while females reach physical maturity around age 30.
          </p>
        </div>
      </div>
    </section>
  );
}
