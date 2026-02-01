'use client';

import { useState, useRef, useEffect, useCallback, useMemo } from 'react';
import { useProgress } from '../context/ProgressContext';

interface Message {
  id: string;
  type: 'user' | 'whale' | 'system';
  content: string;
  timestamp: Date;
  topic?: string; // Track which topic this message relates to
}

interface ConversationContext {
  topicsDiscussed: Set<string>;
  lastTopic: string | null;
  messageCount: number;
  mood: 'playful' | 'wise' | 'mysterious';
}

// Pre-generated AI responses about sperm whales
const whaleKnowledge: Record<string, string[]> = {
  brain: [
    "My brain weighs about 9 kilograms - the largest of any animal that has ever lived. It's about 6 times heavier than a human brain!",
    "Despite our massive brains, our neocortex is relatively thin. However, we have incredibly dense spindle cells - the neurons associated with emotional intelligence and social cognition.",
    "Scientists believe our large brains evolved to process complex social information and echolocation data from the deep ocean.",
  ],
  dive: [
    "I can dive to depths exceeding 2,000 meters - that's over 1.2 miles down into the abyss! The deepest confirmed dive recorded was 2,250 meters via acoustic tagging.",
    "During deep dives, my heart rate drops from around 60 to just 4-10 beats per minute. We call this bradycardia - it's how I conserve oxygen for dives lasting up to 2 hours.",
    "My ribcage is flexible and collapses under pressure to prevent nitrogen absorption. This is why I don't get 'the bends' like human divers.",
  ],
  echolocation: [
    "I can produce clicks as loud as 236 decibels - that's louder than a jet engine at takeoff! These clicks help me 'see' in the pitch-black depths.",
    "My click sounds are produced by air passing through my 'phonic lips' near my blowhole. The sound then resonates through my spermaceti organ.",
    "When hunting, I speed up my clicks into a rapid 'buzz' - up to 600 clicks per second - giving me a detailed sonar image of my prey.",
  ],
  food: [
    "I primarily hunt giant squid and colossal squid in the deep ocean. The scars you see on my skin are battle wounds from these encounters!",
    "I eat about 900 kilograms of food per day - that's roughly 1 ton! My diet includes squid, octopus, and deep-sea fish.",
    "I don't chew my food - I swallow it whole or in large chunks. My stomach can hold up to 200 liters of food.",
  ],
  family: [
    "We live in matrilineal societies led by elder females. Males leave the family group around age 10-12 and become increasingly solitary.",
    "Our nursing period can last up to 13 years - one of the longest in the animal kingdom. We take childcare very seriously!",
    "We practice 'babysitting' - when mothers dive deep for food, other females watch over the calves at the surface. We're truly cooperative parents.",
  ],
  language: [
    "Each whale family has distinctive click patterns called 'codas' - like regional dialects. We can identify each other's clan just by listening!",
    "I have a unique personal coda - essentially my name - that identifies me to other whales. No two whales have exactly the same signature.",
    "We learn our codas from our families - it's true cultural transmission, just like human language learning.",
  ],
  size: [
    "Male sperm whales can grow up to 18 meters long and weigh 57 tonnes. Females are smaller, typically around 11 meters.",
    "My head alone makes up about one-third of my total body length. It contains the spermaceti organ and the 'junk' - fatty tissue for buoyancy control.",
    "I'm the largest toothed predator on Earth. My lower jaw has about 40-52 conical teeth, each weighing up to 1 kilogram!",
  ],
  spermaceti: [
    "The spermaceti organ in my head contains a waxy oil that changes state with temperature. Cold water makes it solidify, helping me sink during dives.",
    "This oil was historically prized by whalers for candles and lubricants. Millions of my ancestors were killed for it.",
    "Scientists now believe the spermaceti organ also focuses my echolocation clicks like an acoustic lens - nature's sonar dish!",
  ],
  threats: [
    "My ancestors faced near extinction from industrial whaling. Over 1 million sperm whales were killed between the 1700s and 1980s.",
    "Today, our biggest threats are ship strikes, plastic pollution, and noise from sonar and shipping. The ocean has become very loud.",
    "Climate change is shifting the distribution of our prey species, forcing us to travel further to find food.",
  ],
  conservation: [
    "Since the 1986 whaling moratorium, our populations have been slowly recovering. But we're still listed as Vulnerable.",
    "Each whale like me contributes to sequestering about 40,000 tons of CO2 equivalent over a lifetime through the 'whale pump' effect - this includes our bodies (~33 tonnes of direct carbon) plus the phytoplankton blooms we stimulate with our nutrient-rich waste.",
    "Protecting whales is actually climate action - we're worth more alive than dead for ocean ecosystem health!",
  ],
};

// Keyword matching for responses
const getRelevantTopic = (query: string): string => {
  const lowercaseQuery = query.toLowerCase();

  const topicKeywords: Record<string, string[]> = {
    brain: ['brain', 'intelligent', 'smart', 'think', 'cognitive', 'neuron'],
    dive: ['dive', 'deep', 'depth', 'swim', 'pressure', 'underwater', 'descend'],
    echolocation: ['echo', 'sonar', 'click', 'sound', 'hear', 'listen', 'acoustic'],
    food: ['eat', 'food', 'hunt', 'squid', 'prey', 'diet', 'stomach', 'hungry'],
    family: ['family', 'baby', 'calf', 'mother', 'nurse', 'social', 'group', 'pod'],
    language: ['speak', 'language', 'communicate', 'coda', 'talk', 'call', 'dialect'],
    size: ['big', 'size', 'large', 'heavy', 'weight', 'long', 'measure', 'teeth'],
    spermaceti: ['oil', 'head', 'wax', 'spermaceti', 'buoyancy', 'organ'],
    threats: ['danger', 'threat', 'kill', 'whale', 'hunt', 'plastic', 'pollution'],
    conservation: ['protect', 'save', 'conservation', 'endangered', 'population', 'climate', 'carbon'],
  };

  for (const [topic, keywords] of Object.entries(topicKeywords)) {
    if (keywords.some(keyword => lowercaseQuery.includes(keyword))) {
      return topic;
    }
  }

  // Default to a random topic if no match
  const topics = Object.keys(whaleKnowledge);
  return topics[Math.floor(Math.random() * topics.length)];
};

const greetings = [
  "Greetings, surface dweller! I am the voice of the deep. What mysteries of the abyss would you like to explore?",
  "Welcome to the Leviathan Terminal. I am Physeter, guardian of deep knowledge. Ask, and I shall illuminate the darkness.",
  "The depths whisper your arrival. I am a sperm whale - Earth's largest toothed predator. What do you wish to know?",
];

const farewells = [
  "May your journey through our waters bring understanding. Until we meet again in the depths...",
  "The ocean's secrets are vast. Return whenever curiosity calls you to the deep.",
  "Farewell, curious one. Remember - we are not so different, you and I. Both seekers of the unknown.",
];

const thinkingPhrases = [
  "Let me search the depths of my memory...",
  "Ah, an interesting query from the surface world...",
  "The ancient waters stir with this knowledge...",
  "From the midnight zone, I recall...",
];

// Follow-up expansions for each topic
const followUpExpansions: Record<string, Record<string, string>> = {
  dive: {
    why: "We dive so deep because that's where the giant squid hide! The deep ocean is like our supermarket - full of tasty cephalopods that other predators can't reach.",
    how: "The key is in our blood and muscles - they're packed with myoglobin, which stores oxygen like a scuba tank. Our lungs collapse to prevent nitrogen from dissolving in our blood, and our heart slows to just 4-10 beats per minute.",
    more: "Here's something remarkable - we can hold our breath for over 2 hours, but we typically spend only 8 minutes at the surface between dives. We're more comfortable in the crushing darkness than in the sunlit shallows.",
  },
  echolocation: {
    why: "In the abyss, light cannot penetrate. Sound becomes our eyes. We've evolved the most sophisticated biological sonar on Earth because survival demands it.",
    how: "Air passes through special 'lips' in our nose called phonic lips. The sound bounces through our spermaceti organ, reflects off an air sac, and is focused by our 'junk' - a fatty lens that creates a precise acoustic beam.",
    more: "Our clicks can travel over 10 kilometers through water. When hunting, we speed up to 600 clicks per second - creating a 3D image of our prey in total darkness. We can even detect a squid from 500 meters away!",
  },
  brain: {
    why: "A brain this large likely evolved to process complex social relationships and echolocation data. We live in matriarchal societies with intricate communication - intelligence was essential for survival.",
    how: "Despite our massive size, our neurons work similarly to yours. We have particularly dense spindle cells - the same neurons linked to social intelligence in humans and great apes.",
    more: "Our brain is 6 times heavier than a human's. But size isn't everything - what matters is how it's organized. We have remarkably complex neural pathways for processing sound and social information.",
  },
  food: {
    why: "We're specialists! Evolution shaped us to hunt in the one place few others can reach - the deep ocean. Giant squid evolved to avoid most predators, but not us.",
    how: "We don't chew - we create powerful suction to swallow prey whole. Our stomach has been found containing over 18,000 squid beaks. The scars on our skin tell stories of battles in the darkness.",
    more: "We eat about 3% of our body weight daily - that's roughly 900kg of food! Most of it is squid, including the legendary giant and colossal squid. Yes, those epic battles really happen.",
  },
  family: {
    why: "Living in family groups increases survival. Older females teach hunting grounds and defensive strategies. When predators like orcas attack, we form protective circles around calves.",
    how: "Females and young live together in matrilineal units of 10-20 individuals. Males leave around age 10-12 and become increasingly solitary, only visiting female groups to mate.",
    more: "We practice 'babysitting' - when mothers dive deep for food, other females watch the calves at the surface. Nursing can last up to 13 years! We invest heavily in each calf's survival.",
  },
  language: {
    why: "Communication is essential for coordinating in the vast, dark ocean. Our codas help us identify family, clan membership, and even individual identity across miles of water.",
    how: "We learn codas from our families - it's cultural transmission, not instinct. Different clans have distinct coda repertoires, like dialects. You can tell which 'culture' a whale belongs to by their clicks!",
    more: "Each whale has a unique personal coda - essentially a name. We exchange these when meeting, identifying ourselves. Research suggests our communication may have properties similar to human language.",
  },
  size: {
    why: "Large size helps us dive deeper (more oxygen storage), stay warm in cold depths, and tackle giant squid. We're the ocean's apex deep-diving predator for good reason.",
    how: "Males grow much larger than females - up to 18 meters versus 11 meters. Sexual dimorphism this extreme suggests intense competition among males for mating opportunities.",
    more: "Our head alone is one-third of our body length! It houses the spermaceti organ and our enormous brain. We're the largest toothed predator that has ever lived on Earth.",
  },
};

// Suggested questions based on context
const suggestedQuestionsByTopic: Record<string, string[]> = {
  dive: ["How do you avoid the bends?", "What's the deepest you've been?", "How do you see in darkness?"],
  echolocation: ["How loud are your clicks?", "Can you stun prey with sound?", "What do codas mean?"],
  brain: ["Are you smarter than humans?", "Do whales have emotions?", "What do you think about?"],
  food: ["Do giant squid fight back?", "How often do you eat?", "What's your favorite food?"],
  family: ["How do you protect your calves?", "Do whales have friends?", "How long do you nurse?"],
  language: ["Do you have names?", "Can different clans understand each other?", "What's a coda?"],
  size: ["How big is your heart?", "Why are males bigger?", "How much do you weigh?"],
  default: ["How deep can you dive?", "Tell me about your family", "What do you eat?"],
};

export default function TerminalQuery() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [context, setContext] = useState<ConversationContext>({
    topicsDiscussed: new Set(),
    lastTopic: null,
    messageCount: 0,
    mood: 'playful',
  });
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const { askQuestion, incrementInteraction, progress } = useProgress();

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  useEffect(() => {
    if (isOpen && messages.length === 0) {
      // Initial greeting
      const greeting = greetings[Math.floor(Math.random() * greetings.length)];
      setMessages([
        {
          id: 'greeting',
          type: 'whale',
          content: greeting,
          timestamp: new Date(),
        },
      ]);
    }
    if (isOpen) {
      inputRef.current?.focus();
    }
  }, [isOpen, messages.length]);

  // Update mood based on conversation length
  useEffect(() => {
    if (context.messageCount > 15) {
      setContext(prev => ({ ...prev, mood: 'wise' }));
    } else if (context.messageCount > 8) {
      setContext(prev => ({ ...prev, mood: 'mysterious' }));
    }
  }, [context.messageCount]);

  // Get suggested questions based on current context
  const suggestedQuestions = useMemo(() => {
    if (context.lastTopic && suggestedQuestionsByTopic[context.lastTopic]) {
      return suggestedQuestionsByTopic[context.lastTopic].slice(0, 3);
    }
    return suggestedQuestionsByTopic.default;
  }, [context.lastTopic]);

  // Check if query is a follow-up question
  const isFollowUp = useCallback((query: string): { isFollowUp: boolean; type: string | null } => {
    const lowercaseQuery = query.toLowerCase();
    if (['tell me more', 'more', 'continue', 'what else', 'and then'].some(p => lowercaseQuery.includes(p))) {
      return { isFollowUp: true, type: 'more' };
    }
    if (['why', 'why is that', 'why do'].some(p => lowercaseQuery.includes(p))) {
      return { isFollowUp: true, type: 'why' };
    }
    if (['how', 'how do', 'how does', 'how can'].some(p => lowercaseQuery.includes(p))) {
      return { isFollowUp: true, type: 'how' };
    }
    return { isFollowUp: false, type: null };
  }, []);

  // Add personality flavor based on mood
  const addPersonalityFlavor = useCallback((response: string): string => {
    const moodFlavors = {
      playful: {
        prefix: ['*clicks excitedly* ', 'Oh! Great question! ', ''],
        suffix: [' Pretty cool, right?', ' Want to know more?', ''],
      },
      wise: {
        prefix: ['In my experience... ', 'The ancient waters teach us... ', ''],
        suffix: [' Such is the way of the deep.', '', ''],
      },
      mysterious: {
        prefix: ['*emerges from shadow* ', 'Few surface dwellers know... ', ''],
        suffix: [' But there is more to discover...', '', ''],
      },
    };

    const flavor = moodFlavors[context.mood];
    const usePrefix = Math.random() > 0.6;
    const useSuffix = Math.random() > 0.6;

    let result = response;
    if (usePrefix) {
      result = flavor.prefix[Math.floor(Math.random() * flavor.prefix.length)] + result;
    }
    if (useSuffix) {
      result = result + flavor.suffix[Math.floor(Math.random() * flavor.suffix.length)];
    }
    return result;
  }, [context.mood]);

  // Add progress-aware comments
  const addProgressAwareness = useCallback((response: string, topic: string): string => {
    // Reference achievements or visited sections
    if (progress.echolocationHighScore > 200 && topic === 'echolocation') {
      response += " I see you've mastered the echolocation game - you understand this better than most!";
    }
    if (progress.sectionsVisited.includes('dive') && topic === 'dive') {
      response += " As you experienced in the dive simulation...";
    }
    // Encourage exploration
    if (!progress.sectionsVisited.includes('bioacoustics') && topic === 'echolocation') {
      response += " Have you explored the Bioacoustics section? It visualizes how we produce these sounds.";
    }
    return response;
  }, [progress]);

  const generateResponse = useCallback((query: string): { response: string; topic: string } => {
    const lowercaseQuery = query.toLowerCase();

    // Check for greetings
    if (['hello', 'hi', 'hey', 'greetings'].some(g => lowercaseQuery.includes(g))) {
      const returning = context.messageCount > 5;
      if (returning) {
        return {
          response: "Welcome back, curious one! I've enjoyed our conversation. What else would you like to explore?",
          topic: 'greeting',
        };
      }
      return {
        response: "Hello, curious one! I am delighted to share the secrets of the deep with you. What aspect of sperm whale life intrigues you most?",
        topic: 'greeting',
      };
    }

    // Check for farewell
    if (['bye', 'goodbye', 'farewell', 'later'].some(g => lowercaseQuery.includes(g))) {
      return {
        response: farewells[Math.floor(Math.random() * farewells.length)],
        topic: 'farewell',
      };
    }

    // Check for name/identity questions
    if (['who are you', 'what are you', 'your name'].some(g => lowercaseQuery.includes(g))) {
      return {
        response: "I am the voice of Physeter macrocephalus - the sperm whale. For 50 million years, my kind has ruled the ocean depths. I speak for those who cannot surface to share their stories.",
        topic: 'identity',
      };
    }

    // Check for follow-up questions
    const followUp = isFollowUp(query);
    if (followUp.isFollowUp && context.lastTopic && followUpExpansions[context.lastTopic]) {
      const expansion = followUpExpansions[context.lastTopic][followUp.type || 'more'];
      if (expansion) {
        let response = addPersonalityFlavor(expansion);
        response = addProgressAwareness(response, context.lastTopic);
        return { response, topic: context.lastTopic };
      }
    }

    // Get topic-based response
    const topic = getRelevantTopic(query);
    const responses = whaleKnowledge[topic];
    let response = responses[Math.floor(Math.random() * responses.length)];

    // Add personality and progress awareness
    response = addPersonalityFlavor(response);
    response = addProgressAwareness(response, topic);

    // Reference previous conversation if relevant
    if (context.topicsDiscussed.has(topic) && context.messageCount > 3) {
      response = "As I mentioned earlier... " + response;
    }

    return { response, topic };
  }, [context, isFollowUp, addPersonalityFlavor, addProgressAwareness]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isTyping) return;

    // Track question for achievements
    askQuestion();
    incrementInteraction();

    const userMessage: Message = {
      id: `user-${Date.now()}`,
      type: 'user',
      content: input.trim(),
      timestamp: new Date(),
    };

    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setIsTyping(true);

    // Simulate thinking delay
    const thinkingMessage: Message = {
      id: `thinking-${Date.now()}`,
      type: 'system',
      content: thinkingPhrases[Math.floor(Math.random() * thinkingPhrases.length)],
      timestamp: new Date(),
    };

    setMessages(prev => [...prev, thinkingMessage]);

    // Generate response after delay
    setTimeout(() => {
      const { response, topic } = generateResponse(userMessage.content);

      // Update conversation context
      setContext(prev => ({
        ...prev,
        topicsDiscussed: new Set([...prev.topicsDiscussed, topic]),
        lastTopic: topic,
        messageCount: prev.messageCount + 1,
      }));

      setMessages(prev => {
        const filtered = prev.filter(m => m.id !== thinkingMessage.id);
        return [...filtered, {
          id: `whale-${Date.now()}`,
          type: 'whale',
          content: response,
          timestamp: new Date(),
          topic,
        }];
      });
      setIsTyping(false);
    }, 1500 + Math.random() * 1000);
  };

  // Handle clicking a suggested question
  const handleSuggestedQuestion = (question: string) => {
    setInput(question);
    // Auto-submit after a brief delay
    setTimeout(() => {
      const form = document.querySelector('form');
      if (form) form.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    }, 100);
  };

  return (
    <>
      {/* Floating Button */}
      <button
        onClick={() => setIsOpen(true)}
        className={`fixed bottom-6 right-6 z-40 w-14 h-14 rounded-full bg-[#00FFFF] text-[#0A0F1E] flex items-center justify-center shadow-lg hover:scale-110 transition-all glow ${isOpen ? 'hidden' : ''}`}
        aria-label="Ask the Whale"
      >
        <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
        </svg>
      </button>

      {/* Chat Modal */}
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-end justify-end p-4 md:p-6 pointer-events-none">
          <div className="terminal-panel rounded-lg w-full max-w-md h-[500px] flex flex-col pointer-events-auto animate-slide-up">
            {/* Header */}
            <div className="flex items-center justify-between p-4 border-b border-[#00FFFF]/30">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-[#00FFFF]/20 flex items-center justify-center">
                  <span className="text-xl">🐋</span>
                </div>
                <div>
                  <h3 className="text-[#00FFFF] font-bold text-sm">Terminal Query</h3>
                  <div className="flex items-center gap-1 text-xs text-gray-300">
                    <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
                    Whale Online
                  </div>
                </div>
              </div>
              <button
                onClick={() => setIsOpen(false)}
                className="text-gray-300 hover:text-white transition-colors p-1"
                aria-label="Close chat"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              {messages.map((message) => (
                <div
                  key={message.id}
                  className={`flex ${message.type === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-[80%] rounded-lg p-3 ${
                      message.type === 'user'
                        ? 'bg-[#00FFFF] text-[#0A0F1E]'
                        : message.type === 'system'
                        ? 'bg-gray-800/50 text-gray-300 italic text-sm'
                        : 'bg-[#1a1f2e] text-gray-200 border border-[#00FFFF]/20'
                    }`}
                  >
                    <p className="text-sm leading-relaxed">{message.content}</p>
                  </div>
                </div>
              ))}
              <div ref={messagesEndRef} />
            </div>

            {/* Suggested Questions */}
            {!isTyping && suggestedQuestions.length > 0 && (
              <div className="px-4 py-2 border-t border-[#00FFFF]/20 bg-[#0A0F1E]/50">
                <div className="text-xs text-gray-500 mb-2">Try asking:</div>
                <div className="flex flex-wrap gap-2">
                  {suggestedQuestions.map((question, index) => (
                    <button
                      key={index}
                      onClick={() => handleSuggestedQuestion(question)}
                      className="text-xs px-3 py-1.5 rounded-full bg-[#00FFFF]/10 text-[#00FFFF] border border-[#00FFFF]/30 hover:bg-[#00FFFF]/20 transition-colors"
                    >
                      {question}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Input */}
            <form onSubmit={handleSubmit} className="p-4 border-t border-[#00FFFF]/30">
              <div className="flex gap-2">
                <input
                  ref={inputRef}
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="Ask about sperm whales..."
                  disabled={isTyping}
                  className="flex-1 bg-[#0A0F1E] border border-[#00FFFF]/30 rounded-lg px-4 py-2 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-[#00FFFF] transition-colors disabled:opacity-50"
                />
                <button
                  type="submit"
                  disabled={isTyping || !input.trim()}
                  className="px-4 py-2 bg-[#00FFFF] text-[#0A0F1E] rounded-lg font-medium hover:bg-[#00CCCC] transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  aria-label="Send message"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
                  </svg>
                </button>
              </div>
              <div className="mt-2 text-xs text-gray-500 text-center">
                {context.messageCount > 0
                  ? `${context.topicsDiscussed.size} topics explored | Ask "why?" or "tell me more" to dive deeper`
                  : 'Try asking about diving, echolocation, or whale families'
                }
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
