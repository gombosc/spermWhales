'use client';

import { useState } from 'react';

// Brain statistics data
const brainStats = [
  {
    label: 'Brain Mass',
    value: '7-9 kg',
    comparison: 'Largest of any animal (human: ~1.4kg)',
    detail: 'The largest brain ever evolved. While absolute size doesn\'t equal intelligence, it provides massive neural substrate for complex processing.',
  },
  {
    label: 'Encephalization Quotient',
    value: '0.44',
    comparison: 'Lower than humans (7.4) but high for body size',
    detail: 'EQ measures brain size relative to body. While lower than primates, sperm whales have highly developed specific brain regions.',
  },
  {
    label: 'Neocortex Ratio',
    value: '~80%',
    comparison: 'Similar to humans',
    detail: 'The neocortex handles higher functions like reasoning, language, and social cognition. Sperm whales have extensive neocortical development.',
  },
  {
    label: 'Cerebral Gyrification',
    value: 'Highly convoluted',
    comparison: 'More folded than humans',
    detail: 'Brain folding increases surface area for neurons. Cetacean brains are among the most gyrified (folded) of all mammals.',
  },
];

// Von Economo Neurons data
const venInfo = {
  title: 'Von Economo Neurons (VENs)',
  subtitle: 'Spindle cells linked to social cognition',
  description: 'VENs are large, spindle-shaped neurons found in the anterior cingulate cortex (ACC) and frontoinsular cortex. In humans, they\'re associated with social awareness, empathy, intuition, and emotional processing.',
  discovery: 'Initially thought unique to great apes, VENs were discovered in cetaceans in 2006. Sperm whales possess a significant population of VENs in brain regions associated with social cognition.',
  implications: [
    'Rapid social decision-making in complex group dynamics',
    'Processing of emotional states across clan members',
    'Intuitive recognition of individuals and relationships',
    'Possible substrate for empathy and altruistic behavior',
  ],
};

// Evidence of intelligence
const intelligenceEvidence = [
  {
    category: 'Cultural Transmission',
    icon: '📚',
    examples: [
      'Vocal clan dialects are learned, not genetic',
      'Feeding techniques passed through generations',
      'Migration routes inherited culturally',
      'Social customs differ between populations',
    ],
  },
  {
    category: 'Tool-like Behaviors',
    icon: '🔧',
    examples: [
      'Using echolocation "buzzes" to stun or disorient prey',
      'Coordinated hunting strategies',
      'Using seafloor features for navigation',
      'Possible use of echolocation "spotlights" to stun prey',
    ],
  },
  {
    category: 'Social Complexity',
    icon: '👥',
    examples: [
      'Multi-level societies (units → clans → populations)',
      'Alloparental care (communal babysitting)',
      'Individual recognition lasting decades',
      'Coordinated anti-predator "marguerite" formation',
    ],
  },
  {
    category: 'Communication',
    icon: '💬',
    examples: [
      'Combinatorial click sequences (coda "phonemes")',
      'Individual identity codas ("names")',
      'Context-dependent vocalization patterns',
      'Possible referential communication',
    ],
  },
];

// Brain region comparison
const brainRegions = [
  { region: 'Auditory Cortex', spermWhale: 'Massively expanded', human: 'Standard', note: 'Adapted for echolocation processing' },
  { region: 'Limbic System', spermWhale: 'Highly developed', human: 'Developed', note: 'Emotion & social bonding' },
  { region: 'Paralimbic Region', spermWhale: 'Expanded', human: 'Present', note: 'Social/emotional integration' },
  { region: 'Insular Cortex', spermWhale: 'Contains VENs', human: 'Contains VENs', note: 'Self-awareness & empathy' },
  { region: 'Visual Cortex', spermWhale: 'Reduced', human: 'Large', note: 'Adapted for low-light deep sea' },
];

export default function IntelligenceSection() {
  const [selectedStat, setSelectedStat] = useState(0);
  const [expandedCategories, setExpandedCategories] = useState<Set<number>>(new Set([0, 1, 2, 3]));

  return (
    <section id="intelligence" className="min-h-screen py-20 px-4">
      <div className="max-w-6xl mx-auto">
        <h2 className="text-3xl md:text-4xl font-bold text-[#00FFFF] text-glow text-center mb-4">
          Intelligence & Cognition
        </h2>
        <p className="text-gray-300 text-center mb-12 max-w-2xl mx-auto">
          The largest brain ever evolved - exploring cetacean neuroscience and cognitive capabilities
        </p>

        <div className="grid md:grid-cols-2 gap-8 mb-12">
          {/* Brain Statistics */}
          <div className="terminal-panel p-6 rounded-lg">
            <h3 className="text-xl font-bold text-[#00FFFF] mb-4">Brain Architecture</h3>

            {/* Stats grid */}
            <div className="grid grid-cols-2 gap-2 mb-4">
              {brainStats.map((stat, index) => (
                <button
                  key={stat.label}
                  onClick={() => setSelectedStat(index)}
                  className={`p-3 text-left rounded transition-all ${
                    selectedStat === index
                      ? 'bg-[#00FFFF]/20 border border-[#00FFFF]'
                      : 'bg-[#00FFFF]/5 border border-transparent hover:border-[#00FFFF]/30'
                  }`}
                >
                  <div className="text-xs text-gray-500">{stat.label}</div>
                  <div className={`font-bold ${selectedStat === index ? 'text-[#00FFFF]' : 'text-white'}`}>
                    {stat.value}
                  </div>
                </button>
              ))}
            </div>

            {/* Selected stat detail */}
            <div className="p-4 bg-[#00FFFF]/5 rounded border border-[#00FFFF]/20">
              <div className="text-xs text-[#00FFFF] mb-1">{brainStats[selectedStat].label}</div>
              <div className="text-sm text-gray-300 mb-2">{brainStats[selectedStat].comparison}</div>
              <p className="text-sm text-gray-300 leading-relaxed">
                {brainStats[selectedStat].detail}
              </p>
            </div>
          </div>

          {/* Von Economo Neurons */}
          <div className="terminal-panel p-6 rounded-lg">
            <h3 className="text-xl font-bold text-[#FF6B6B] mb-2">{venInfo.title}</h3>
            <p className="text-sm text-gray-500 mb-4">{venInfo.subtitle}</p>

            <p className="text-sm text-gray-300 mb-4 leading-relaxed">
              {venInfo.description}
            </p>

            <div className="p-3 bg-[#FF6B6B]/10 rounded mb-4">
              <div className="text-xs text-[#FF6B6B] font-bold mb-1">Key Discovery</div>
              <p className="text-sm text-gray-300">{venInfo.discovery}</p>
            </div>

            <div className="text-xs text-gray-500 mb-2">Possible Functions:</div>
            <ul className="space-y-2">
              {venInfo.implications.map((implication, index) => (
                <li key={index} className="flex items-start gap-2 text-sm text-gray-300">
                  <span className="text-[#FF6B6B] mt-0.5">→</span>
                  {implication}
                </li>
              ))}
            </ul>

            {/* VEN comparison stat */}
            <div className="mt-6 p-3 bg-gradient-to-r from-[#FF6B6B]/10 to-transparent rounded text-center">
              <div className="text-2xl font-bold text-[#FF6B6B]">2006</div>
              <div className="text-xs text-gray-300">Year VENs discovered in cetaceans</div>
            </div>
          </div>
        </div>

        {/* Evidence of Intelligence */}
        <div className="terminal-panel p-6 rounded-lg mb-8">
          <h3 className="text-xl font-bold text-[#00FFFF] mb-6">Evidence of Cognitive Complexity</h3>

          <div className="grid md:grid-cols-4 gap-4">
            {intelligenceEvidence.map((category, index) => {
              const isExpanded = expandedCategories.has(index);
              return (
                <div
                  key={category.category}
                  className={`p-4 rounded cursor-pointer transition-all ${
                    isExpanded
                      ? 'bg-[#00FFFF]/20 border border-[#00FFFF]'
                      : 'bg-[#00FFFF]/5 border border-transparent hover:border-[#00FFFF]/30'
                  }`}
                  onClick={() => {
                    const newSet = new Set(expandedCategories);
                    if (isExpanded) {
                      newSet.delete(index);
                    } else {
                      newSet.add(index);
                    }
                    setExpandedCategories(newSet);
                  }}
                >
                  <div className="text-2xl mb-2">{category.icon}</div>
                  <div className={`font-bold text-sm mb-2 ${
                    isExpanded ? 'text-[#00FFFF]' : 'text-white'
                  }`}>
                    {category.category}
                  </div>
                  {isExpanded && (
                    <ul className="space-y-1 mt-3">
                      {category.examples.map((example, i) => (
                        <li key={i} className="text-xs text-gray-300 flex items-start gap-1">
                          <span className="text-[#00FFFF]">•</span>
                          {example}
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Brain Region Comparison Table */}
        <div className="terminal-panel p-6 rounded-lg">
          <h3 className="text-xl font-bold text-[#00FFFF] mb-4">Brain Region Comparison</h3>
          <p className="text-sm text-gray-300 mb-6">
            Comparing cetacean and human brain specializations
          </p>

          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-[#00FFFF]/20">
                  <th className="text-left py-2 px-3 text-[#00FFFF]">Region</th>
                  <th className="text-left py-2 px-3 text-[#00FFFF]">Sperm Whale</th>
                  <th className="text-left py-2 px-3 text-[#00FFFF]">Human</th>
                  <th className="text-left py-2 px-3 text-gray-500">Function</th>
                </tr>
              </thead>
              <tbody>
                {brainRegions.map((row, index) => (
                  <tr
                    key={row.region}
                    className={`border-b border-[#00FFFF]/10 ${index % 2 === 0 ? 'bg-[#00FFFF]/5' : ''}`}
                  >
                    <td className="py-3 px-3 font-medium text-white">{row.region}</td>
                    <td className="py-3 px-3 text-gray-300">{row.spermWhale}</td>
                    <td className="py-3 px-3 text-gray-300">{row.human}</td>
                    <td className="py-3 px-3 text-gray-500 text-xs">{row.note}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Research Note */}
        <div className="mt-8 p-4 bg-gradient-to-r from-[#00FFFF]/10 via-transparent to-[#FF6B6B]/10 rounded border border-[#00FFFF]/20 text-center">
          <p className="text-sm text-gray-300 italic">
            &quot;The question is not whether cetaceans are intelligent, but what form their intelligence takes
            and how it differs from our own.&quot;
          </p>
          <p className="text-xs text-gray-500 mt-2">— Cetacean neuroscience research consensus</p>
        </div>
      </div>
    </section>
  );
}
