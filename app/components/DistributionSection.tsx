'use client';

import { useState } from 'react';

interface Hotspot {
  name: string;
  location: string;
  lat: number;
  lng: number;
  description: string;
  population: 'females' | 'males' | 'mixed';
}

const hotspots: Hotspot[] = [
  { name: 'Azores', location: 'Portugal', lat: 38, lng: -28, description: 'Year-round resident population', population: 'mixed' },
  { name: 'Kaikoura', location: 'New Zealand', lat: -42, lng: 174, description: 'Males year-round', population: 'males' },
  { name: 'Dominica', location: 'Caribbean', lat: 15, lng: -61, description: 'Resident female groups with calves', population: 'females' },
  { name: 'Galapagos', location: 'Ecuador', lat: -1, lng: -91, description: 'Female groups and calves', population: 'females' },
  { name: 'Gulf of Mexico', location: 'USA', lat: 27, lng: -89, description: 'Deep water resident population', population: 'mixed' },
  { name: 'Mediterranean', location: 'Europe', lat: 37, lng: 15, description: 'Genetically distinct population', population: 'mixed' },
  { name: 'Sri Lanka', location: 'Indian Ocean', lat: 7, lng: 81, description: 'Major aggregation site', population: 'mixed' },
  { name: 'Norway/Iceland', location: 'North Atlantic', lat: 65, lng: -10, description: 'Male feeding grounds', population: 'males' },
  { name: 'Mauritius', location: 'Indian Ocean', lat: -20, lng: 57, description: 'Important calving area', population: 'females' },
  { name: 'Sea of Cortez', location: 'Mexico', lat: 26, lng: -111, description: 'Female groups', population: 'females' },
];

const migrationInfo = {
  females: {
    title: 'Females & Calves',
    range: 'Tropical & subtropical waters (0-45 latitude)',
    behavior: 'Stay in warm waters year-round as calves cannot tolerate cold',
    color: '#FF6B6B',
  },
  males: {
    title: 'Adult Males',
    range: 'Global, reaching polar waters (up to 70 latitude)',
    behavior: 'Migrate to high latitudes for feeding, return to tropics to breed',
    color: '#4ECDC4',
  },
};

export default function DistributionSection() {
  const [selectedHotspot, setSelectedHotspot] = useState<Hotspot | null>(null);
  const [filterPopulation, setFilterPopulation] = useState<string>('all');

  const filteredHotspots = filterPopulation === 'all'
    ? hotspots
    : hotspots.filter(h => h.population === filterPopulation);

  const getPopulationColor = (pop: string) => {
    switch (pop) {
      case 'females': return '#FF6B6B';
      case 'males': return '#4ECDC4';
      default: return '#FFD93D';
    }
  };

  return (
    <section id="distribution" className="py-20 px-4 bg-gradient-to-b from-[#0A1220] to-[#0A0F1E]">
      <div className="max-w-6xl mx-auto">
        <h2 className="text-3xl md:text-4xl font-bold text-[#00FFFF] text-glow text-center mb-4">
          Global Distribution
        </h2>
        <p className="text-gray-300 text-center mb-8 max-w-2xl mx-auto">
          Found in all deep oceans, from the equator to the edge of polar ice
        </p>

        {/* Migration Patterns */}
        <div className="grid md:grid-cols-2 gap-6 mb-8">
          {Object.entries(migrationInfo).map(([key, info]) => (
            <div
              key={key}
              className="terminal-panel p-5 rounded-lg border-l-4"
              style={{ borderLeftColor: info.color }}
            >
              <h3 className="font-bold text-lg mb-2" style={{ color: info.color }}>
                {info.title}
              </h3>
              <p className="text-sm text-gray-300 mb-2">{info.range}</p>
              <p className="text-xs text-gray-500">{info.behavior}</p>
            </div>
          ))}
        </div>

        {/* Map Visualization */}
        <div className="terminal-panel p-6 rounded-lg mb-8">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-bold text-[#00FFFF]">Key Population Hotspots</h3>
            <div className="flex gap-2">
              {['all', 'females', 'males', 'mixed'].map((filter) => (
                <button
                  key={filter}
                  onClick={() => setFilterPopulation(filter)}
                  className={`px-3 py-1 text-xs rounded transition-all ${
                    filterPopulation === filter
                      ? 'bg-[#00FFFF] text-[#0A0F1E]'
                      : 'bg-[#00FFFF]/10 text-[#00FFFF] hover:bg-[#00FFFF]/20'
                  }`}
                >
                  {filter.charAt(0).toUpperCase() + filter.slice(1)}
                </button>
              ))}
            </div>
          </div>

          {/* Simplified World Map */}
          <div className="relative h-64 bg-gradient-to-b from-blue-900/20 to-blue-800/10 rounded-lg overflow-hidden mb-4">
            {/* Grid lines */}
            <div className="absolute inset-0">
              {/* Latitude lines */}
              {[-60, -30, 0, 30, 60].map((lat) => (
                <div
                  key={lat}
                  className="absolute w-full h-px bg-[#00FFFF]/10"
                  style={{ top: `${((90 - lat) / 180) * 100}%` }}
                >
                  <span className="absolute right-1 -top-3 text-xs text-gray-600">
                    {Math.abs(lat)}{lat > 0 ? 'N' : lat < 0 ? 'S' : ''}
                  </span>
                </div>
              ))}

              {/* Equator highlight */}
              <div
                className="absolute w-full h-px bg-yellow-500/30"
                style={{ top: '50%' }}
              />

              {/* Tropical zone */}
              <div
                className="absolute w-full bg-orange-500/5"
                style={{ top: '33.3%', height: '33.3%' }}
              />
            </div>

            {/* Hotspot markers */}
            {filteredHotspots.map((hotspot) => {
              const x = ((hotspot.lng + 180) / 360) * 100;
              const y = ((90 - hotspot.lat) / 180) * 100;

              return (
                <button
                  key={hotspot.name}
                  onClick={() => setSelectedHotspot(
                    selectedHotspot?.name === hotspot.name ? null : hotspot
                  )}
                  className="absolute transform -translate-x-1/2 -translate-y-1/2 group"
                  style={{ left: `${x}%`, top: `${y}%` }}
                >
                  <div
                    className={`w-4 h-4 rounded-full transition-transform group-hover:scale-150 ${
                      selectedHotspot?.name === hotspot.name ? 'scale-150' : ''
                    }`}
                    style={{ backgroundColor: getPopulationColor(hotspot.population) }}
                  >
                    <div
                      className="absolute inset-0 rounded-full animate-ping opacity-50"
                      style={{ backgroundColor: getPopulationColor(hotspot.population) }}
                    />
                  </div>
                  <span className="absolute top-5 left-1/2 -translate-x-1/2 text-xs text-white whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity bg-black/70 px-2 py-1 rounded">
                    {hotspot.name}
                  </span>
                </button>
              );
            })}

            {/* Range indication */}
            <div className="absolute bottom-2 left-2 text-xs text-gray-500">
              Female range: 0-45 | Male range: 0-70
            </div>
          </div>

          {/* Legend */}
          <div className="flex justify-center gap-6">
            {[
              { label: 'Females/Calves', color: '#FF6B6B' },
              { label: 'Males', color: '#4ECDC4' },
              { label: 'Mixed', color: '#FFD93D' },
            ].map((item) => (
              <div key={item.label} className="flex items-center gap-2">
                <div
                  className="w-3 h-3 rounded-full"
                  style={{ backgroundColor: item.color }}
                />
                <span className="text-xs text-gray-300">{item.label}</span>
              </div>
            ))}
          </div>

          {/* Selected Hotspot Info */}
          {selectedHotspot && (
            <div className="mt-4 p-4 bg-black/30 rounded-lg">
              <div className="flex items-center justify-between mb-2">
                <h4 className="font-bold text-white">{selectedHotspot.name}</h4>
                <span className="text-xs text-gray-300">{selectedHotspot.location}</span>
              </div>
              <p className="text-sm text-gray-300">{selectedHotspot.description}</p>
              <div className="mt-2 flex items-center gap-2">
                <div
                  className="w-3 h-3 rounded-full"
                  style={{ backgroundColor: getPopulationColor(selectedHotspot.population) }}
                />
                <span className="text-xs text-gray-300">
                  Primary: {selectedHotspot.population === 'females' ? 'Female groups' :
                            selectedHotspot.population === 'males' ? 'Adult males' : 'Mixed population'}
                </span>
              </div>
            </div>
          )}
        </div>

        {/* Habitat Requirements */}
        <div className="grid md:grid-cols-3 gap-4 mb-8">
          <div className="terminal-panel p-4 rounded-lg text-center">
            <div className="text-3xl font-bold text-[#00FFFF]">1,000m+</div>
            <div className="text-sm text-gray-300">Minimum water depth</div>
            <div className="text-xs text-gray-600 mt-1">Pelagic waters over deep basins</div>
          </div>
          <div className="terminal-panel p-4 rounded-lg text-center">
            <div className="text-3xl font-bold text-[#00FFFF]">70N/S</div>
            <div className="text-sm text-gray-300">Latitude range (males)</div>
            <div className="text-xs text-gray-600 mt-1">To edge of polar ice</div>
          </div>
          <div className="terminal-panel p-4 rounded-lg text-center">
            <div className="text-3xl font-bold text-[#00FFFF]">45N/S</div>
            <div className="text-sm text-gray-300">Latitude range (females)</div>
            <div className="text-xs text-gray-600 mt-1">Warm tropical waters</div>
          </div>
        </div>

        {/* Population Status */}
        <div className="terminal-panel p-6 rounded-lg">
          <h3 className="text-lg font-bold text-[#00FFFF] mb-4 text-center">Population Estimates</h3>
          <div className="grid md:grid-cols-3 gap-6 text-center">
            <div>
              <div className="text-sm text-gray-500 mb-1">Pre-Whaling (before 1700)</div>
              <div className="text-2xl font-bold text-gray-300">1,100,000</div>
            </div>
            <div>
              <div className="text-sm text-gray-500 mb-1">Current Estimate</div>
              <div className="text-2xl font-bold text-[#00FFFF]">450,000 - 500,000</div>
            </div>
            <div>
              <div className="text-sm text-gray-500 mb-1">Recovery Rate</div>
              <div className="text-2xl font-bold text-yellow-400">~1%/year</div>
            </div>
          </div>
          <p className="text-center text-xs text-gray-500 mt-4">
            IUCN Status: Vulnerable | Recovery slow due to low reproductive rate
          </p>
        </div>
      </div>
    </section>
  );
}
