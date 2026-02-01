'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { useProgress } from '../context/ProgressContext';

interface SoundLayer {
  id: string;
  name: string;
  icon: string;
  description: string;
  active: boolean;
  volume: number;
  frequency?: number; // For generated sounds
}

// Web Audio API-based sound generation
class OceanAudioEngine {
  private audioContext: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private activeNodes: Map<string, OscillatorNode | AudioBufferSourceNode> = new Map();
  private noiseBuffers: Map<string, AudioBuffer> = new Map();

  initialize() {
    if (this.audioContext) return;

    this.audioContext = new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)();
    this.masterGain = this.audioContext.createGain();
    this.masterGain.gain.value = 0.3;
    this.masterGain.connect(this.audioContext.destination);

    // Create noise buffers
    this.createNoiseBuffer('ocean', this.generateOceanNoise());
    this.createNoiseBuffer('bubbles', this.generateBubbleNoise());
  }

  private createNoiseBuffer(id: string, data: Float32Array) {
    if (!this.audioContext) return;

    const buffer = this.audioContext.createBuffer(1, data.length, this.audioContext.sampleRate);
    buffer.copyToChannel(data as Float32Array<ArrayBuffer>, 0);
    this.noiseBuffers.set(id, buffer);
  }

  private generateOceanNoise(): Float32Array {
    const sampleRate = 44100;
    const duration = 4; // 4 seconds loop
    const samples = sampleRate * duration;
    const data = new Float32Array(samples);

    // Generate ocean-like noise (brown noise with wave modulation)
    let lastValue = 0;
    for (let i = 0; i < samples; i++) {
      const white = Math.random() * 2 - 1;
      lastValue = (lastValue + (0.02 * white)) / 1.02;

      // Add wave-like modulation
      const waveModulation = Math.sin(i / sampleRate * 0.5) * 0.3 +
                            Math.sin(i / sampleRate * 0.3) * 0.2;

      data[i] = lastValue * (0.5 + waveModulation * 0.5);
    }

    return data;
  }

  private generateBubbleNoise(): Float32Array {
    const sampleRate = 44100;
    const duration = 3;
    const samples = sampleRate * duration;
    const data = new Float32Array(samples);

    // Generate bubble sounds
    for (let i = 0; i < samples; i++) {
      const t = i / sampleRate;

      // Random bubble pops
      const bubbleChance = Math.random();
      if (bubbleChance > 0.9999) {
        const bubbleFreq = 400 + Math.random() * 800;
        const bubbleDuration = 0.05 + Math.random() * 0.1;
        for (let j = 0; j < bubbleDuration * sampleRate && i + j < samples; j++) {
          const decay = Math.exp(-j / (bubbleDuration * sampleRate) * 5);
          data[i + j] += Math.sin(2 * Math.PI * bubbleFreq * j / sampleRate) * decay * 0.3;
        }
      }

      // Gentle ambient bubble hiss
      data[i] += (Math.random() - 0.5) * 0.05;
    }

    return data;
  }

  playOceanAmbient(volume: number) {
    if (!this.audioContext || !this.masterGain) return;

    const buffer = this.noiseBuffers.get('ocean');
    if (!buffer) return;

    this.stopSound('ocean');

    const source = this.audioContext.createBufferSource();
    source.buffer = buffer;
    source.loop = true;

    const gainNode = this.audioContext.createGain();
    gainNode.gain.value = volume * 0.5;

    // Add low-pass filter for deeper ocean sound
    const filter = this.audioContext.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 400;

    source.connect(filter);
    filter.connect(gainNode);
    gainNode.connect(this.masterGain);

    source.start();
    this.activeNodes.set('ocean', source);
  }

  playBubbles(volume: number) {
    if (!this.audioContext || !this.masterGain) return;

    const buffer = this.noiseBuffers.get('bubbles');
    if (!buffer) return;

    this.stopSound('bubbles');

    const source = this.audioContext.createBufferSource();
    source.buffer = buffer;
    source.loop = true;

    const gainNode = this.audioContext.createGain();
    gainNode.gain.value = volume * 0.3;

    source.connect(gainNode);
    gainNode.connect(this.masterGain);

    source.start();
    this.activeNodes.set('bubbles', source);
  }

  playWhaleClicks(volume: number) {
    if (!this.audioContext || !this.masterGain) return;

    this.stopSound('clicks');

    // Create whale click pattern using oscillator
    const playClick = () => {
      if (!this.audioContext || !this.masterGain) return;

      const osc = this.audioContext.createOscillator();
      const gainNode = this.audioContext.createGain();

      osc.frequency.value = 500 + Math.random() * 1000;
      osc.type = 'sine';

      gainNode.gain.setValueAtTime(volume * 0.2, this.audioContext.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.001, this.audioContext.currentTime + 0.05);

      osc.connect(gainNode);
      gainNode.connect(this.masterGain);

      osc.start();
      osc.stop(this.audioContext.currentTime + 0.05);
    };

    // Click pattern interval
    const clickInterval = setInterval(() => {
      if (Math.random() > 0.3) {
        playClick();
        // Sometimes double click
        if (Math.random() > 0.7) {
          setTimeout(playClick, 50);
        }
      }
    }, 800 + Math.random() * 1500);

    // Store interval reference using a dummy oscillator
    const dummyOsc = this.audioContext.createOscillator();
    (dummyOsc as unknown as { intervalId: NodeJS.Timeout }).intervalId = clickInterval;
    this.activeNodes.set('clicks', dummyOsc);
  }

  playWhaleSong(volume: number) {
    if (!this.audioContext || !this.masterGain) return;

    this.stopSound('song');

    const playSongNote = () => {
      if (!this.audioContext || !this.masterGain) return;

      const osc = this.audioContext.createOscillator();
      const gainNode = this.audioContext.createGain();

      // Whale song frequencies (low, haunting tones)
      const baseFreq = 100 + Math.random() * 200;
      osc.frequency.setValueAtTime(baseFreq, this.audioContext.currentTime);
      osc.frequency.exponentialRampToValueAtTime(
        baseFreq * (0.8 + Math.random() * 0.4),
        this.audioContext.currentTime + 2
      );
      osc.type = 'sine';

      const duration = 1.5 + Math.random() * 2;
      gainNode.gain.setValueAtTime(0, this.audioContext.currentTime);
      gainNode.gain.linearRampToValueAtTime(volume * 0.15, this.audioContext.currentTime + 0.3);
      gainNode.gain.linearRampToValueAtTime(0, this.audioContext.currentTime + duration);

      osc.connect(gainNode);
      gainNode.connect(this.masterGain);

      osc.start();
      osc.stop(this.audioContext.currentTime + duration);
    };

    // Song pattern interval
    const songInterval = setInterval(() => {
      if (Math.random() > 0.4) {
        playSongNote();
      }
    }, 3000 + Math.random() * 4000);

    const dummyOsc = this.audioContext.createOscillator();
    (dummyOsc as unknown as { intervalId: NodeJS.Timeout }).intervalId = songInterval;
    this.activeNodes.set('song', dummyOsc);
  }

  playHeartbeat(volume: number, bpm: number = 10) {
    if (!this.audioContext || !this.masterGain) return;

    this.stopSound('heartbeat');

    const playBeat = () => {
      if (!this.audioContext || !this.masterGain) return;

      // Two-beat pattern (lub-dub)
      [0, 0.15].forEach((delay, i) => {
        setTimeout(() => {
          if (!this.audioContext || !this.masterGain) return;

          const osc = this.audioContext.createOscillator();
          const gainNode = this.audioContext.createGain();

          osc.frequency.value = i === 0 ? 60 : 40;
          osc.type = 'sine';

          gainNode.gain.setValueAtTime(volume * 0.3, this.audioContext.currentTime);
          gainNode.gain.exponentialRampToValueAtTime(0.001, this.audioContext.currentTime + 0.1);

          osc.connect(gainNode);
          gainNode.connect(this.masterGain);

          osc.start();
          osc.stop(this.audioContext.currentTime + 0.1);
        }, delay * 1000);
      });
    };

    const heartbeatInterval = setInterval(playBeat, (60 / bpm) * 1000);

    const dummyOsc = this.audioContext.createOscillator();
    (dummyOsc as unknown as { intervalId: NodeJS.Timeout }).intervalId = heartbeatInterval;
    this.activeNodes.set('heartbeat', dummyOsc);
  }

  stopSound(id: string) {
    const node = this.activeNodes.get(id);
    if (node) {
      try {
        const intervalId = (node as unknown as { intervalId?: NodeJS.Timeout }).intervalId;
        if (intervalId) {
          clearInterval(intervalId);
        }
        node.stop();
      } catch {
        // Node might already be stopped
      }
      this.activeNodes.delete(id);
    }
  }

  stopAll() {
    this.activeNodes.forEach((_, id) => this.stopSound(id));
  }

  setMasterVolume(volume: number) {
    if (this.masterGain) {
      this.masterGain.gain.value = volume;
    }
  }

  resume() {
    this.audioContext?.resume();
  }
}

const audioEngine = new OceanAudioEngine();

export default function OceanSoundscape() {
  const [isOpen, setIsOpen] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [masterVolume, setMasterVolume] = useState(0.3);
  const [soundLayers, setSoundLayers] = useState<SoundLayer[]>([
    {
      id: 'ocean',
      name: 'Ocean Ambient',
      icon: '🌊',
      description: 'Deep ocean currents and water movement',
      active: true,
      volume: 0.7,
    },
    {
      id: 'bubbles',
      name: 'Bubbles',
      icon: '🫧',
      description: 'Rising bubbles and whale breath',
      active: true,
      volume: 0.5,
    },
    {
      id: 'clicks',
      name: 'Whale Clicks',
      icon: '📡',
      description: 'Echolocation click patterns',
      active: true,
      volume: 0.6,
    },
    {
      id: 'song',
      name: 'Whale Song',
      icon: '🎵',
      description: 'Haunting whale vocalizations',
      active: false,
      volume: 0.5,
    },
    {
      id: 'heartbeat',
      name: 'Whale Heartbeat',
      icon: '💓',
      description: 'Slow, deep heartbeat (10 bpm during dive)',
      active: false,
      volume: 0.4,
    },
  ]);

  const { findEasterEgg } = useProgress();
  const listenTimeRef = useRef(0);
  const listenIntervalRef = useRef<NodeJS.Timeout | null>(null);

  // Track listen time for achievement
  useEffect(() => {
    if (isPlaying) {
      listenIntervalRef.current = setInterval(() => {
        listenTimeRef.current += 1;
        if (listenTimeRef.current >= 60) {
          findEasterEgg('whale_song');
        }
      }, 1000);
    } else {
      if (listenIntervalRef.current) {
        clearInterval(listenIntervalRef.current);
      }
    }

    return () => {
      if (listenIntervalRef.current) {
        clearInterval(listenIntervalRef.current);
      }
    };
  }, [isPlaying, findEasterEgg]);

  // Cleanup all audio on unmount to prevent memory leaks
  useEffect(() => {
    return () => {
      audioEngine.stopAll();
    };
  }, []);

  const togglePlay = useCallback(() => {
    if (!isPlaying) {
      audioEngine.initialize();
      audioEngine.resume();
      audioEngine.setMasterVolume(masterVolume);

      soundLayers.forEach(layer => {
        if (layer.active) {
          switch (layer.id) {
            case 'ocean':
              audioEngine.playOceanAmbient(layer.volume);
              break;
            case 'bubbles':
              audioEngine.playBubbles(layer.volume);
              break;
            case 'clicks':
              audioEngine.playWhaleClicks(layer.volume);
              break;
            case 'song':
              audioEngine.playWhaleSong(layer.volume);
              break;
            case 'heartbeat':
              audioEngine.playHeartbeat(layer.volume, 10);
              break;
          }
        }
      });

      setIsPlaying(true);
    } else {
      audioEngine.stopAll();
      setIsPlaying(false);
    }
  }, [isPlaying, masterVolume, soundLayers]);

  const toggleLayer = (layerId: string) => {
    setSoundLayers(prev => prev.map(layer => {
      if (layer.id === layerId) {
        const newActive = !layer.active;

        if (isPlaying) {
          if (newActive) {
            switch (layerId) {
              case 'ocean':
                audioEngine.playOceanAmbient(layer.volume);
                break;
              case 'bubbles':
                audioEngine.playBubbles(layer.volume);
                break;
              case 'clicks':
                audioEngine.playWhaleClicks(layer.volume);
                break;
              case 'song':
                audioEngine.playWhaleSong(layer.volume);
                break;
              case 'heartbeat':
                audioEngine.playHeartbeat(layer.volume, 10);
                break;
            }
          } else {
            audioEngine.stopSound(layerId);
          }
        }

        return { ...layer, active: newActive };
      }
      return layer;
    }));
  };

  const updateLayerVolume = (layerId: string, volume: number) => {
    setSoundLayers(prev => prev.map(layer => {
      if (layer.id === layerId) {
        return { ...layer, volume };
      }
      return layer;
    }));
  };

  const updateMasterVolume = (volume: number) => {
    setMasterVolume(volume);
    audioEngine.setMasterVolume(volume);
  };

  return (
    <>
      {/* Floating Sound Button */}
      <button
        onClick={() => setIsOpen(true)}
        className={`fixed top-20 right-4 z-40 w-12 h-12 rounded-full flex items-center justify-center transition-all ${
          isPlaying
            ? 'bg-[#00FFFF] text-[#0A0F1E] animate-pulse'
            : 'bg-[#0A0F1E] border border-[#00FFFF]/50 text-[#00FFFF] hover:bg-[#00FFFF]/10'
        }`}
        aria-label="Ocean Soundscape"
      >
        <span className="text-xl">{isPlaying ? '🔊' : '🔇'}</span>
      </button>

      {/* Sound Panel Modal */}
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70">
          <div className="terminal-panel rounded-lg w-full max-w-md">
            {/* Header */}
            <div className="flex items-center justify-between p-4 border-b border-[#00FFFF]/30">
              <div>
                <h3 className="text-xl font-bold text-[#00FFFF] text-glow flex items-center gap-2">
                  <span>🎧</span> Ocean Soundscape
                </h3>
                <p className="text-xs text-gray-300 mt-1">
                  Immersive deep-sea audio experience
                </p>
              </div>
              <button
                onClick={() => setIsOpen(false)}
                className="text-gray-300 hover:text-white transition-colors p-1"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            {/* Main Controls */}
            <div className="p-4 border-b border-[#00FFFF]/20">
              <div className="flex items-center justify-between">
                <button
                  onClick={togglePlay}
                  className={`flex items-center gap-2 px-6 py-3 rounded-lg font-bold transition-all ${
                    isPlaying
                      ? 'bg-red-500/20 text-red-400 border border-red-500/50'
                      : 'bg-[#00FFFF] text-[#0A0F1E]'
                  }`}
                >
                  {isPlaying ? (
                    <>
                      <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                        <rect x="6" y="4" width="4" height="16" />
                        <rect x="14" y="4" width="4" height="16" />
                      </svg>
                      Stop
                    </>
                  ) : (
                    <>
                      <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                        <path d="M8 5v14l11-7z" />
                      </svg>
                      Play
                    </>
                  )}
                </button>

                <div className="flex-1 ml-4">
                  <label className="text-xs text-gray-300 block mb-1">
                    Master Volume: {Math.round(masterVolume * 100)}%
                  </label>
                  <input
                    type="range"
                    min="0"
                    max="1"
                    step="0.05"
                    value={masterVolume}
                    onChange={(e) => updateMasterVolume(parseFloat(e.target.value))}
                    className="w-full accent-[#00FFFF]"
                  />
                </div>
              </div>
            </div>

            {/* Sound Layers */}
            <div className="p-4 space-y-3 max-h-80 overflow-y-auto">
              {soundLayers.map(layer => (
                <div
                  key={layer.id}
                  className={`p-3 rounded-lg border transition-all ${
                    layer.active
                      ? 'border-[#00FFFF]/50 bg-[#00FFFF]/5'
                      : 'border-gray-700 bg-gray-800/30'
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <button
                      onClick={() => toggleLayer(layer.id)}
                      className={`text-2xl transition-transform ${
                        layer.active ? '' : 'grayscale opacity-50'
                      }`}
                    >
                      {layer.icon}
                    </button>

                    <div className="flex-1">
                      <div className="flex items-center justify-between">
                        <h4 className={`font-medium ${layer.active ? 'text-white' : 'text-gray-500'}`}>
                          {layer.name}
                        </h4>
                        <label className="relative inline-flex items-center cursor-pointer">
                          <input
                            type="checkbox"
                            checked={layer.active}
                            onChange={() => toggleLayer(layer.id)}
                            className="sr-only peer"
                          />
                          <div className="w-9 h-5 bg-gray-700 peer-focus:ring-2 peer-focus:ring-[#00FFFF]/50 rounded-full peer peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-0.5 after:left-[2px] after:bg-gray-400 after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-[#00FFFF] peer-checked:after:bg-[#0A0F1E]" />
                        </label>
                      </div>

                      <p className="text-xs text-gray-500 mt-1">{layer.description}</p>

                      {layer.active && (
                        <div className="mt-2">
                          <input
                            type="range"
                            min="0"
                            max="1"
                            step="0.1"
                            value={layer.volume}
                            onChange={(e) => updateLayerVolume(layer.id, parseFloat(e.target.value))}
                            className="w-full h-1 accent-[#00FFFF]"
                          />
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Info */}
            <div className="p-4 border-t border-[#00FFFF]/20 text-xs text-gray-500 text-center">
              Generated with Web Audio API - Best with headphones 🎧
            </div>
          </div>
        </div>
      )}
    </>
  );
}
