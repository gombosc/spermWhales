'use client';

import { useState } from 'react';

const reproductionData = [
  {
    icon: '',
    title: 'Gestation',
    value: '14-16 months',
    description: 'Single calf born 3.5-4.5m long, weighing 900-1100 kg',
  },
  {
    icon: '',
    title: 'Nursing',
    value: '2-13 years',
    description: 'Typically 2-4 years; extended nursing supports social learning',
  },
  {
    icon: '',
    title: 'Birth Interval',
    value: '4-6 years',
    description: 'Slow reproduction rate limits population recovery',
  },
  {
    icon: '',
    title: 'Sexual Dimorphism',
    value: '3x weight',
    description: 'Males 30-50% longer and up to 3x heavier than females',
  },
];

const timelineData = [
  {
    era: '1712-1800s',
    title: 'Industrial Whaling Era',
    description: 'Yankee whalers pioneered open-ocean sperm whale hunting. Over 1 million whales killed for spermaceti oil (candles, cosmetics), whale oil (lubricants, lamps), and ambergris (perfume fixative worth more than gold).',
    impact: 'Peak: ~5,000-10,000 whales/year',
    stats: { killed: '~750,000', period: '150 years' },
  },
  {
    era: '1820',
    title: 'The Essex Incident',
    description: 'A large bull sperm whale (estimated 24-26m) deliberately rammed and sank the Nantucket whaling ship Essex 2,000 miles from land. Survivors endured 95 days at sea.',
    impact: 'Inspired Herman Melville\'s Moby Dick (1851)',
    stats: null,
  },
  {
    era: '1946-1980s',
    title: 'Modern Industrial Whaling',
    description: 'Factory ships with explosive harpoons decimated populations. Soviet Union alone secretly killed 180,000+ sperm whales (more than reported to IWC). Japanese and Norwegian fleets also active.',
    impact: 'Population crashed to ~30% of pre-whaling levels',
    stats: { killed: '~400,000', period: '35 years' },
  },
  {
    era: '1986',
    title: 'Commercial Whaling Moratorium',
    description: 'IWC moratorium on commercial whaling comes into effect. Some nations continue under "scientific whaling" exemptions or withdraw from IWC entirely.',
    impact: 'Populations slowly recovering at ~1%/year',
    stats: { saved: 'Unknown thousands/year', period: 'Ongoing' },
  },
  {
    era: 'Present',
    title: 'New Threats Era',
    description: 'Naval sonar disrupts echolocation causing mass strandings. Microplastics accumulate in tissues. Ship strikes kill hundreds annually. Deep-sea mining threatens habitat.',
    impact: 'IUCN Status: Vulnerable | Est. 300,000-450,000 remain',
    stats: null,
  },
];

// Detailed whaling statistics
const whalingStats = {
  totalKilled: {
    value: '~1,000,000+',
    label: 'Total Sperm Whales Killed',
    period: '1712-1986',
  },
  preWhaling: {
    value: '~1,100,000',
    label: 'Pre-Whaling Population',
    period: '~1700',
  },
  postWhaling: {
    value: '~360,000',
    label: 'Post-Whaling Low',
    period: '~1990',
  },
  current: {
    value: '~450,000',
    label: 'Current Estimate',
    period: '2024',
  },
  recoveryRate: {
    value: '~1%',
    label: 'Annual Recovery Rate',
    period: 'Since 1986',
  },
};

// Conservation initiatives
const conservationInitiatives = [
  {
    name: 'Project CETI',
    description: 'Using AI and machine learning to decode sperm whale communication. A multi-year initiative to understand coda "language" structure.',
    status: 'Active',
    link: 'Dominica-based research',
  },
  {
    name: 'IMO Ship Speed Limits',
    description: 'International Maritime Organization recommends speed restrictions in cetacean hotspots to reduce ship strikes.',
    status: 'Partial implementation',
    link: 'Global shipping lanes',
  },
  {
    name: 'Marine Protected Areas',
    description: 'Designation of critical habitat areas with restricted fishing and industrial activity.',
    status: 'Expanding',
    link: '~8% of ocean protected',
  },
  {
    name: 'Whale Carbon Credits',
    description: 'IMF estimates a single great whale sequesters 33 tonnes of CO2 over its lifetime. Protecting whales has climate value.',
    status: 'Emerging',
    link: '$2M+ per whale value',
  },
];

const threatsData = [
  {
    threat: 'Acoustic Pollution',
    description: 'Sonar, shipping, and seismic surveys interfere with echolocation and communication',
    severity: 'high',
  },
  {
    threat: 'Plastic Ingestion',
    description: 'Whales mistake plastic debris for prey, leading to digestive blockages and starvation',
    severity: 'high',
  },
  {
    threat: 'Ship Strikes',
    description: 'Collisions with large vessels can cause fatal injuries, especially in busy shipping lanes',
    severity: 'medium',
  },
  {
    threat: 'Climate Change',
    description: 'Ocean warming and acidification affect prey distribution and abundance',
    severity: 'high',
  },
];

export function ReproductionSection() {
  return (
    <section id="reproduction" className="py-20 px-4 bg-[#0A0F1E]/50">
      <div className="max-w-6xl mx-auto">
        <h2 className="text-3xl md:text-4xl font-bold text-[#00FFFF] text-glow text-center mb-4">
          Reproduction & Life Cycle
        </h2>
        <p className="text-gray-300 text-center mb-12 max-w-2xl mx-auto">
          Slow reproduction and extended parental care shape sperm whale societies
        </p>

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
          {reproductionData.map((item) => (
            <div
              key={item.title}
              className="terminal-panel p-6 rounded-lg text-center hover:scale-105 transition-transform"
            >
              <div className="text-4xl mb-3">{item.icon}</div>
              <div className="text-2xl font-bold text-[#00FFFF] mb-1">{item.value}</div>
              <div className="text-sm font-medium text-gray-200 mb-2">{item.title}</div>
              <div className="text-xs text-gray-300">{item.description}</div>
            </div>
          ))}
        </div>

        {/* Life Stages */}
        <div className="mt-12 terminal-panel p-6 rounded-lg">
          <h3 className="text-xl font-bold text-[#00FFFF] mb-6 text-center">Life Stages</h3>
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            {[
              { stage: 'Calf', age: '0-2 years', desc: 'Dependent on mother' },
              { stage: 'Juvenile', age: '2-10 years', desc: 'Learning social skills' },
              { stage: 'Sub-adult', age: '10-20 years', desc: 'Males leave group' },
              { stage: 'Adult', age: '20+ years', desc: 'Full maturity' },
              { stage: 'Elder', age: '60+ years', desc: 'Matriarch wisdom' },
            ].map((item, index, arr) => (
              <div key={item.stage} className="flex items-center gap-4">
                <div className="text-center">
                  <div className="w-16 h-16 rounded-full border-2 border-[#00FFFF] flex items-center justify-center mb-2">
                    <span className="text-xs text-[#00FFFF]">{item.age}</span>
                  </div>
                  <div className="text-sm font-bold text-gray-200">{item.stage}</div>
                  <div className="text-xs text-gray-500">{item.desc}</div>
                </div>
                {index < arr.length - 1 && (
                  <div className="hidden md:block w-8 h-0.5 bg-[#00FFFF]/30" />
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

export function HistorySection() {
  const [activeInitiative, setActiveInitiative] = useState<number | null>(null);

  return (
    <section id="history" className="py-20 px-4">
      <div className="max-w-6xl mx-auto">
        <h2 className="text-3xl md:text-4xl font-bold text-[#00FFFF] text-glow text-center mb-4">
          History & Conservation
        </h2>
        <p className="text-gray-300 text-center mb-12 max-w-2xl mx-auto">
          From centuries of exploitation to modern conservation and research efforts
        </p>

        {/* Whaling Statistics Overview */}
        <div className="terminal-panel p-6 rounded-lg mb-12">
          <h3 className="text-xl font-bold text-[#FF6B6B] mb-6 text-center">The Cost of Whaling</h3>

          {/* Population visualization */}
          <div className="relative h-32 mb-6">
            <div className="absolute inset-0 flex items-end justify-between gap-4 px-4">
              {/* Pre-whaling */}
              <div className="flex-1 flex flex-col items-center">
                <div
                  className="w-full bg-[#00FFFF]/30 rounded-t"
                  style={{ height: '100%' }}
                />
                <div className="mt-2 text-center">
                  <div className="text-lg font-bold text-[#00FFFF]">{whalingStats.preWhaling.value}</div>
                  <div className="text-xs text-gray-500">{whalingStats.preWhaling.period}</div>
                </div>
              </div>

              {/* Arrow */}
              <div className="flex items-center text-[#FF6B6B] text-2xl mb-8">→</div>

              {/* Post-whaling low */}
              <div className="flex-1 flex flex-col items-center">
                <div
                  className="w-full bg-[#FF6B6B]/50 rounded-t"
                  style={{ height: '33%' }}
                />
                <div className="mt-2 text-center">
                  <div className="text-lg font-bold text-[#FF6B6B]">{whalingStats.postWhaling.value}</div>
                  <div className="text-xs text-gray-500">{whalingStats.postWhaling.period}</div>
                </div>
              </div>

              {/* Arrow */}
              <div className="flex items-center text-[#00FF88] text-2xl mb-8">→</div>

              {/* Current */}
              <div className="flex-1 flex flex-col items-center">
                <div
                  className="w-full bg-[#00FF88]/40 rounded-t"
                  style={{ height: '41%' }}
                />
                <div className="mt-2 text-center">
                  <div className="text-lg font-bold text-[#00FF88]">{whalingStats.current.value}</div>
                  <div className="text-xs text-gray-500">{whalingStats.current.period}</div>
                </div>
              </div>
            </div>
          </div>

          {/* Key stat */}
          <div className="text-center p-4 bg-[#FF6B6B]/10 rounded">
            <div className="text-3xl font-bold text-[#FF6B6B]">{whalingStats.totalKilled.value}</div>
            <div className="text-sm text-gray-300">{whalingStats.totalKilled.label} ({whalingStats.totalKilled.period})</div>
          </div>
        </div>

        {/* Timeline */}
        <div className="relative mb-16">
          <div className="absolute left-4 md:left-1/2 top-0 bottom-0 w-0.5 bg-gradient-to-b from-[#FF6B6B] via-[#00FFFF] to-[#00FF88]" />

          {timelineData.map((item, index) => (
            <div
              key={item.era}
              className={`relative flex items-start gap-6 mb-8 ${
                index % 2 === 0 ? 'md:flex-row-reverse' : ''
              }`}
            >
              <div
                className={`flex-1 ${
                  index % 2 === 0 ? 'md:text-right' : ''
                } pl-12 md:pl-0`}
              >
                <div className="terminal-panel p-5 rounded-lg">
                  <div className="text-xs text-[#00FFFF] mb-1">{item.era}</div>
                  <h4 className="text-lg font-bold text-gray-200 mb-2">{item.title}</h4>
                  <p className="text-sm text-gray-300 mb-3">{item.description}</p>
                  <div className="text-xs text-[#00FFFF]/70 italic">{item.impact}</div>
                  {item.stats && 'killed' in item.stats && (
                    <div className="mt-2 text-xs text-[#FF6B6B]">
                      {item.stats.killed} killed over {item.stats.period}
                    </div>
                  )}
                </div>
              </div>

              <div className={`absolute left-4 md:left-1/2 -translate-x-1/2 w-4 h-4 rounded-full border-4 border-[#0A0F1E] ${
                index < 3 ? 'bg-[#FF6B6B]' : index === 3 ? 'bg-[#00FFFF]' : 'bg-[#00FF88]'
              }`} />

              <div className="hidden md:block flex-1" />
            </div>
          ))}
        </div>

        {/* Modern Threats */}
        <h3 className="text-2xl font-bold text-[#FF6B6B] text-center mb-8">Modern Threats</h3>
        <div className="grid md:grid-cols-2 gap-4 mb-12">
          {threatsData.map((item) => (
            <div
              key={item.threat}
              className="terminal-panel p-5 rounded-lg flex items-start gap-4"
            >
              <div
                className={`w-3 h-3 rounded-full mt-1 flex-shrink-0 ${
                  item.severity === 'high' ? 'bg-red-500' : 'bg-yellow-500'
                }`}
              />
              <div>
                <h4 className="font-bold text-gray-200 mb-1">{item.threat}</h4>
                <p className="text-sm text-gray-300">{item.description}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Conservation Initiatives */}
        <h3 className="text-2xl font-bold text-[#00FF88] text-center mb-8">Conservation & Research</h3>
        <div className="grid md:grid-cols-2 gap-4 mb-12">
          {conservationInitiatives.map((initiative, index) => (
            <div
              key={initiative.name}
              className={`terminal-panel p-5 rounded-lg cursor-pointer transition-all ${
                activeInitiative === index
                  ? 'border border-[#00FF88] bg-[#00FF88]/10'
                  : 'hover:border-[#00FF88]/30 border border-transparent'
              }`}
              onClick={() => setActiveInitiative(activeInitiative === index ? null : index)}
            >
              <div className="flex items-start justify-between mb-2">
                <h4 className="font-bold text-[#00FF88]">{initiative.name}</h4>
                <span className={`text-xs px-2 py-0.5 rounded ${
                  initiative.status === 'Active' ? 'bg-[#00FF88]/20 text-[#00FF88]' :
                  initiative.status === 'Expanding' ? 'bg-[#00FFFF]/20 text-[#00FFFF]' :
                  'bg-yellow-500/20 text-yellow-400'
                }`}>
                  {initiative.status}
                </span>
              </div>
              <p className="text-sm text-gray-300 mb-2">{initiative.description}</p>
              <div className="text-xs text-gray-500">{initiative.link}</div>
            </div>
          ))}
        </div>

        {/* Conservation Note */}
        <div className="terminal-panel p-6 rounded-lg text-center bg-gradient-to-r from-[#FF6B6B]/10 via-[#00FFFF]/10 to-[#00FF88]/10">
          <h4 className="text-lg font-bold text-[#00FFFF] mb-2">Conservation Status</h4>
          <div className="text-3xl font-bold text-yellow-400 mb-2">VULNERABLE</div>
          <p className="text-sm text-gray-300 max-w-xl mx-auto mb-4">
            Current population estimated at 300,000-450,000 individuals. While slowly recovering
            at ~1% per year since 1986, new threats and slow reproduction (one calf every 4-6 years)
            make continued protection critical.
          </p>
          <div className="grid grid-cols-3 gap-4 mt-6 pt-6 border-t border-[#00FFFF]/20">
            <div>
              <div className="text-xl font-bold text-[#00FFFF]">~70 years</div>
              <div className="text-xs text-gray-500">To full recovery</div>
            </div>
            <div>
              <div className="text-xl font-bold text-[#00FF88]">$2M+</div>
              <div className="text-xs text-gray-500">Carbon value per whale</div>
            </div>
            <div>
              <div className="text-xl font-bold text-[#FF6B6B]">33 tonnes</div>
              <div className="text-xs text-gray-500">CO2 sequestered/lifetime</div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
