'use client';

import { useState } from 'react';

interface ClickType {
  name: string;
  rate: string;
  function: string;
  description: string;
  pattern?: string;
  color: string;
}

const clickTypes: ClickType[] = [
  {
    name: 'Usual Clicks',
    rate: '0.5-2 clicks/sec',
    function: 'Long-range echolocation and navigation',
    description: 'Regular, evenly-spaced clicks used during travel and foraging descent. Each click is 15-30ms long and can travel over 10km through water.',
    color: '#00FFFF',
  },
  {
    name: 'Creaks (Buzzes)',
    rate: '200-600 clicks/sec',
    function: 'Close-range prey targeting',
    description: 'Rapid-fire clicks creating a continuous stream for high-resolution 3D imaging of prey. Similar to a dolphin\'s terminal buzz when catching fish.',
    color: '#FF6B6B',
  },
  {
    name: 'Slow Clicks (Clangs)',
    rate: '1 click/6 seconds',
    function: 'Male reproductive display',
    description: 'Extremely loud, low-frequency clicks produced only by mature males in breeding areas. May travel 60km+ through the ocean. Only heard when males visit female groups.',
    color: '#FFD93D',
  },
  {
    name: 'Codas',
    rate: 'Variable patterns',
    function: 'Social communication',
    description: 'Patterned sequences of 3-40 clicks exchanged during social interactions. Each clan has distinctive coda repertoires - like regional dialects. Individuals also have unique "name" codas.',
    pattern: '1+1+1+(pause)+1',
    color: '#6BCB77',
  },
];

const codaExamples = [
  { name: 'Regular', pattern: '* * * * *', description: 'Five evenly spaced clicks' },
  { name: 'Plus One', pattern: '* * * - *', description: 'Three clicks, pause, one click' },
  { name: 'Short', pattern: '* - *', description: 'Two clicks with pause' },
  { name: 'Identity Coda', pattern: '** * - * *', description: 'Unique to individual whales' },
];

// Vocal clan data from research
interface VocalClan {
  name: string;
  signature: string;
  range: string;
  behavior: string;
}

const vocalClans: VocalClan[] = [
  { name: 'Regular', signature: 'Clicks spaced at even intervals', range: 'Pan-Pacific (Galapagos to Japan)', behavior: 'Widespread, standard social unit sizes' },
  { name: 'Plus-One', signature: 'Regular click train + one delayed final click', range: 'Equatorial Pacific', behavior: 'Distinct "pause" marker for identity' },
  { name: 'Short', signature: 'Abbreviated, rapid click sequences', range: 'Pan-Pacific (Chile to Alaska)', behavior: 'Highly cohesive, extensive range' },
  { name: 'Four-Plus', signature: 'Base of 4 clicks + variable ending', range: 'Eastern Tropical Pacific', behavior: 'Associated with tropical upwelling zones' },
  { name: 'Palindrome', signature: 'Symmetrical rhythm structure', range: 'Regional', behavior: 'Less common, highly specific dialect' },
  { name: 'Rapid Increasing', signature: 'Tempo accelerates through the coda', range: 'Regional', behavior: 'Distinct from Regular/Short types' },
];

// Combinatorial features of whale communication
const codaFeatures = [
  { feature: 'Rhythm', description: 'The base "word" - e.g., 5-click pattern', icon: '🎵' },
  { feature: 'Tempo', description: 'Duration and urgency of delivery', icon: '⏱️' },
  { feature: 'Rubato', description: 'Subtle timing deviations for emphasis', icon: '🎼' },
  { feature: 'Spectral Vowels', description: 'A-state and i-state timbral variations', icon: '🔊' },
];

const soundProductionSteps = [
  'Air from lungs passes through right nasal passage (left is for breathing)',
  'Air reaches phonic lips ("monkey lips" / museau de singe)',
  'Phonic lips vibrate, creating initial sound pulse',
  'Sound travels backward through spermaceti organ',
  'Sound reflects off frontal air sac at back of skull',
  'Sound passes forward through the junk (acoustic lens)',
  'Junk focuses sound into narrow beam projected forward',
];

export default function BioacousticsSection() {
  const [selectedClick, setSelectedClick] = useState<ClickType | null>(null);
  const [showMechanism, setShowMechanism] = useState(false);

  return (
    <section id="bioacoustics" className="py-20 px-4 bg-[#0A0F1E]/80">
      <div className="max-w-6xl mx-auto">
        <h2 className="text-3xl md:text-4xl font-bold text-[#00FFFF] text-glow text-center mb-4">
          Bioacoustics & Communication
        </h2>
        <p className="text-gray-300 text-center mb-4 max-w-2xl mx-auto">
          The loudest animal on Earth uses sound to navigate, hunt, and communicate
        </p>
        <p className="text-[#00FFFF] text-center text-lg font-bold mb-12">
          236 dB - louder than a jet engine at takeoff
        </p>

        <div className="grid lg:grid-cols-2 gap-8">
          {/* Click Types */}
          <div className="terminal-panel p-6 rounded-lg">
            <h3 className="text-xl font-bold text-[#00FFFF] mb-6">Click Types</h3>

            <div className="space-y-4">
              {clickTypes.map((click) => (
                <button
                  key={click.name}
                  onClick={() => setSelectedClick(selectedClick?.name === click.name ? null : click)}
                  className={`w-full text-left p-4 rounded-lg border transition-all ${
                    selectedClick?.name === click.name
                      ? 'border-[#00FFFF] bg-[#00FFFF]/10'
                      : 'border-gray-700 hover:border-gray-500'
                  }`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-bold text-gray-200">{click.name}</span>
                    <span
                      className="text-xs px-2 py-1 rounded"
                      style={{ backgroundColor: click.color + '20', color: click.color }}
                    >
                      {click.rate}
                    </span>
                  </div>
                  <p className="text-sm text-gray-300">{click.function}</p>

                  {selectedClick?.name === click.name && (
                    <div className="mt-4 pt-4 border-t border-gray-700">
                      <p className="text-sm text-gray-300 leading-relaxed">{click.description}</p>
                      {click.pattern && (
                        <div className="mt-3 p-3 bg-black/30 rounded">
                          <span className="text-xs text-gray-500">Example pattern: </span>
                          <span className="text-[#00FFFF] font-mono">{click.pattern}</span>
                        </div>
                      )}
                    </div>
                  )}
                </button>
              ))}
            </div>
          </div>

          {/* Sound Production Mechanism */}
          <div className="terminal-panel p-6 rounded-lg">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-bold text-[#00FFFF]">Sound Production</h3>
              <button
                onClick={() => setShowMechanism(!showMechanism)}
                className="text-xs px-3 py-1 border border-[#00FFFF] text-[#00FFFF] rounded hover:bg-[#00FFFF]/10 transition-colors"
              >
                {showMechanism ? 'Hide' : 'Show'} Process
              </button>
            </div>

            {/* Sound Production Diagram */}
            <div className="relative mb-6 rounded-lg overflow-hidden">
              <img
                src="/images/sound.png"
                alt="Sperm whale sound production mechanism"
                className="w-full h-auto rounded-lg"
              />
            </div>

            {showMechanism && (
              <div className="space-y-3 mb-6">
                {soundProductionSteps.map((step, index) => (
                  <div key={index} className="flex items-start gap-3">
                    <div className="w-6 h-6 rounded-full bg-[#00FFFF]/20 border border-[#00FFFF] flex items-center justify-center flex-shrink-0">
                      <span className="text-xs text-[#00FFFF]">{index + 1}</span>
                    </div>
                    <p className="text-sm text-gray-300">{step}</p>
                  </div>
                ))}
              </div>
            )}

            {/* Key Facts */}
            <div className="grid grid-cols-2 gap-4">
              <div className="p-3 bg-black/30 rounded text-center">
                <div className="text-2xl font-bold text-[#00FFFF]">236 dB</div>
                <div className="text-xs text-gray-300">Source Level</div>
              </div>
              <div className="p-3 bg-black/30 rounded text-center">
                <div className="text-2xl font-bold text-[#00FFFF]">100 Hz-30 kHz</div>
                <div className="text-xs text-gray-300">Frequency Range</div>
              </div>
              <div className="p-3 bg-black/30 rounded text-center">
                <div className="text-2xl font-bold text-[#00FFFF]">10</div>
                <div className="text-xs text-gray-300">Beam Width</div>
              </div>
              <div className="p-3 bg-black/30 rounded text-center">
                <div className="text-2xl font-bold text-[#00FFFF]">60 km</div>
                <div className="text-xs text-gray-300">Max Detection Range</div>
              </div>
            </div>
          </div>
        </div>

        {/* Coda Dialects */}
        <div className="terminal-panel p-6 rounded-lg mt-8">
          <h3 className="text-xl font-bold text-[#00FFFF] mb-4">Coda Dialects - Whale Culture</h3>
          <p className="text-gray-300 text-sm mb-6">
            Different clans share distinctive coda patterns - learned vocalizations that prove cultural transmission.
            Clans are cultural, not genetic - whales from different clans can be genetically related but will strictly segregate socially.
          </p>

          <div className="grid md:grid-cols-4 gap-4 mb-6">
            {codaExamples.map((coda) => (
              <div key={coda.name} className="p-4 bg-black/30 rounded-lg text-center">
                <div className="text-lg font-bold text-gray-200 mb-2">{coda.name}</div>
                <div className="text-2xl font-mono text-[#00FFFF] mb-2 tracking-widest">
                  {coda.pattern}
                </div>
                <div className="text-xs text-gray-500">{coda.description}</div>
              </div>
            ))}
          </div>

          <div className="mt-6 p-4 border border-yellow-500/30 rounded bg-yellow-500/5">
            <p className="text-sm text-yellow-400/80">
              <strong>Cultural Segregation:</strong> If a &quot;Regular&quot; clan unit encounters a &quot;Short&quot; clan unit, they will not interact despite occupying the same water. This suggests strict social boundaries analogous to human ethnolinguistic groups.
            </p>
          </div>
        </div>

        {/* Vocal Clans Table */}
        <div className="terminal-panel p-6 rounded-lg mt-8">
          <h3 className="text-xl font-bold text-[#00FFFF] mb-4">Pacific Vocal Clans</h3>
          <p className="text-gray-300 text-sm mb-6">
            Seven distinct vocal clans have been identified in the Pacific Ocean, each with unique acoustic signatures.
          </p>

          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-[#00FFFF]/30">
                  <th className="text-left py-3 px-4 text-[#00FFFF]">Clan</th>
                  <th className="text-left py-3 px-4 text-[#00FFFF]">Acoustic Signature</th>
                  <th className="text-left py-3 px-4 text-[#00FFFF]">Geographic Range</th>
                  <th className="text-left py-3 px-4 text-[#00FFFF]">Social Behavior</th>
                </tr>
              </thead>
              <tbody>
                {vocalClans.map((clan, index) => (
                  <tr key={clan.name} className={index % 2 === 0 ? 'bg-black/20' : ''}>
                    <td className="py-3 px-4 font-bold text-gray-200">{clan.name}</td>
                    <td className="py-3 px-4 text-gray-300">{clan.signature}</td>
                    <td className="py-3 px-4 text-gray-300">{clan.range}</td>
                    <td className="py-3 px-4 text-gray-300">{clan.behavior}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Project CETI Research */}
        <div className="terminal-panel p-6 rounded-lg mt-8">
          <div className="flex items-center gap-3 mb-4">
            <h3 className="text-xl font-bold text-[#00FFFF]">Project CETI: Decoding Whale Language</h3>
          </div>
          <p className="text-gray-300 text-sm mb-6">
            Machine learning analysis by Project CETI and UC Berkeley has revealed that sperm whale communication is far more complex than previously understood - potentially rivaling human language in combinatorial capacity.
          </p>

          <div className="grid md:grid-cols-2 gap-6">
            {/* Spectral Discovery */}
            <div className="p-4 bg-[#00FFFF]/5 rounded border border-[#00FFFF]/20">
              <h4 className="text-sm font-bold text-[#00FFFF] mb-3">Spectral &quot;Vowels&quot;</h4>
              <p className="text-xs text-gray-300 mb-3">
                Researchers discovered two distinct spectral states in clicks, labeled &quot;a-state&quot; and &quot;i-state&quot; - analogous to human vowels. Whales alter the resonant properties of their nasal complex to change click timbre without changing rhythm.
              </p>
              <div className="flex gap-4">
                <div className="text-center p-2 bg-black/30 rounded flex-1">
                  <div className="text-lg font-bold text-[#FF6B6B]">a</div>
                  <div className="text-xs text-gray-500">Low spectral state</div>
                </div>
                <div className="text-center p-2 bg-black/30 rounded flex-1">
                  <div className="text-lg font-bold text-[#6BCB77]">i</div>
                  <div className="text-xs text-gray-500">High spectral state</div>
                </div>
                <div className="text-center p-2 bg-black/30 rounded flex-1">
                  <div className="text-lg font-bold text-[#FFD93D]">a→i</div>
                  <div className="text-xs text-gray-500">Diphthong glide</div>
                </div>
              </div>
            </div>

            {/* Combinatorial Communication */}
            <div className="p-4 bg-[#00FFFF]/5 rounded border border-[#00FFFF]/20">
              <h4 className="text-sm font-bold text-[#00FFFF] mb-3">Combinatorial Structure</h4>
              <p className="text-xs text-gray-300 mb-3">
                Meaning is determined by combining independent features - exponentially increasing information capacity:
              </p>
              <div className="space-y-2">
                {codaFeatures.map((item) => (
                  <div key={item.feature} className="flex items-center gap-2 text-xs">
                    <span className="text-lg">{item.icon}</span>
                    <span className="text-gray-200 font-bold">{item.feature}:</span>
                    <span className="text-gray-300">{item.description}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="mt-6 p-4 border border-purple-500/30 rounded bg-purple-500/5">
            <p className="text-sm text-purple-400/80">
              <strong>Implication:</strong> This multi-layered structure suggests sperm whales may transmit nuanced emotional or referential data previously thought impossible for non-humans. The discovery of &quot;diphthongs&quot; (spectral glides within codas) further supports linguistic complexity.
            </p>
          </div>

          {/* Pattern Radio Link */}
          <div className="mt-6 p-4 border border-[#00FFFF]/30 rounded bg-[#00FFFF]/5">
            <a
              href="https://patternradio.withgoogle.com/"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-3 group"
            >
              <div className="w-10 h-10 rounded-full bg-[#00FFFF]/20 flex items-center justify-center group-hover:bg-[#00FFFF]/30 transition-colors">
                <svg className="w-5 h-5 text-[#00FFFF]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19V6l12-3v13M9 19c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zm12-3c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zM9 10l12-3" />
                </svg>
              </div>
              <div className="flex-1">
                <div className="text-[#00FFFF] font-bold group-hover:underline">Pattern Radio by Google AI</div>
                <p className="text-xs text-gray-300">Explore thousands of hours of humpback whale songs with AI-powered pattern visualization and discovery tools.</p>
              </div>
              <svg className="w-5 h-5 text-gray-500 group-hover:text-[#00FFFF] transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
              </svg>
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
