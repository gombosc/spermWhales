# AI Features Proposal for Leviathan Terminal

## Executive Summary

This document proposes 12 innovative AI features for the Leviathan Terminal sperm whale educational app that go beyond simple chatbot functionality. These features leverage modern AI capabilities to enhance learning personalization, accessibility, scientific exploration, and engagement while respecting the browser-based, privacy-conscious constraints of an educational application.

---

## Current State Analysis

### Existing Assets
- **TerminalQuery.tsx**: Keyword-based chatbot with 10 topic categories, mood system, and context tracking
- **164+ scientific claims** in comprehensive `scienceData.ts` (87/100 accuracy score)
- **Achievement system**: 20+ achievements tracking user progress across exploration, learning, and mastery
- **Interactive experiences**: Dive simulation, Echolocation game, Learning Path
- **Progress tracking**: localStorage-based with sections visited, facts discovered, quiz scores

### Technical Constraints
- No backend server (client-side only)
- 163MB 3D models (performance-sensitive)
- Must work in browser environment
- Privacy-conscious for educational/young users
- Slow connection support required

---

## Feature Proposals

---

### FEATURE 1: Claude-Powered Whale Persona

```
FEATURE: Claude-Powered Whale Persona
DESCRIPTION: Replace the keyword-matching chatbot with Claude API integration,
maintaining the "Physeter" whale persona. The AI responds in-character as a
wise ancient sperm whale, using the extensive scienceData.ts as grounding
context to ensure accuracy while enabling natural, open-ended conversations.

USER VALUE:
- Natural language understanding eliminates frustration with keyword-only matching
- Can ask follow-up questions, get clarifications, and explore tangential topics
- Persona consistency creates emotional connection and memorable learning
- AI can reference user's actual progress ("I see you've explored the dive simulation!")

TECHNICAL APPROACH:
- Use Claude API (claude-sonnet-4-20250514 for cost/speed balance)
- System prompt includes whale persona, educational mission, age-appropriate guidelines
- Inject relevant scienceData.ts sections as context based on detected topic
- Stream responses for natural "thinking" feel
- Implement client-side rate limiting and caching for repeated questions
- Use localStorage to store conversation summaries (not full transcripts for privacy)

DEPENDENCIES:
- Claude API key (environment variable, fetched via edge function)
- Edge function/serverless endpoint for API proxy (Vercel, Cloudflare Workers)
- Rate limiting service (simple token bucket in edge function)

INTEGRATION POINTS:
- TerminalQuery.tsx (complete rewrite of response generation)
- ProgressContext.tsx (inject user progress into prompts)
- scienceData.ts (RAG-like context injection)

EFFORT: Medium
PRIORITY: Must
```

---

### FEATURE 2: Adaptive Learning Intelligence

```
FEATURE: Adaptive Learning Intelligence
DESCRIPTION: AI system that builds a knowledge model of each user, tracks
mastery across 12 learning topics, and personalizes content difficulty,
suggested paths, and quiz questions. Uses spaced repetition principles
to optimize long-term retention.

USER VALUE:
- Content matches user's current understanding (no boredom or confusion)
- Personalized recommendations ("Based on your interest in echolocation,
  explore how codas work next")
- Spaced repetition reminders ("It's been 3 days since we discussed diving -
  quick refresher?")
- Visual knowledge map showing mastery progression

TECHNICAL APPROACH:
- Extend UserProgress interface with KnowledgeProfile:
  ```typescript
  interface KnowledgeProfile {
    topics: Record<string, {
      exposure: number;
      quizScore: number;
      masteryLevel: 0-100;
      lastAccessed: Date;
    }>;
    overallLevel: 'novice' | 'intermediate' | 'expert';
    preferredLearningStyle: 'visual' | 'reading' | 'interactive';
  }
  ```
- Track implicit signals: time spent on sections, scroll depth, interaction patterns
- Difficulty adjustment: Beginner gets analogies, Expert gets research citations
- Implement SM-2 spaced repetition algorithm for fact retention

DEPENDENCIES:
- Enhanced localStorage schema
- LLM for analyzing question sophistication (optional)

INTEGRATION POINTS:
- ProgressContext.tsx (extend with knowledge tracking)
- LearningPath.tsx (dynamic recommendations)
- All content sections (difficulty-adapted content rendering)
- TerminalQuery.tsx (personalized response depth)

EFFORT: Large
PRIORITY: Should
```

---

### FEATURE 3: Voice Synthesis - Whale Narrator

```
FEATURE: Voice Synthesis - Whale Narrator
DESCRIPTION: Text-to-speech capability that reads educational content and
chatbot responses in a distinctive "whale voice" - deep, resonant, and
slightly ethereal. Includes ambient ocean sounds layered underneath.

USER VALUE:
- Accessibility for visually impaired users
- Immersive experience matching the deep-sea theme
- Multi-sensory learning improves retention
- Hands-free exploration while viewing 3D models
- Engages auditory learners

TECHNICAL APPROACH:
- Primary: ElevenLabs API with custom voice cloning for unique whale persona
  - Deep male voice with subtle reverb/underwater processing
  - Pre-generate common phrases for instant playback (cached)
  - Stream longer responses in real-time
- Fallback: Web Speech API (SpeechSynthesis) for offline/budget mode
  - Select deepest available voice, apply Web Audio API processing
- Audio processing pipeline:
  ```
  TTS Output -> Pitch shift (-20%) -> Reverb -> Low-pass filter ->
  Mix with ambient ocean sounds -> Output
  ```
- Integrate with existing OceanSoundscape.tsx for unified audio experience

DEPENDENCIES:
- ElevenLabs API (or alternative: Google Cloud TTS, Amazon Polly)
- Web Audio API for processing
- Audio assets for ambient mixing

INTEGRATION POINTS:
- TerminalQuery.tsx (speak responses)
- DiveSimulation.tsx (narrate depth milestones)
- InfoSections.tsx (read-aloud button for paragraphs)
- Accessibility settings panel (new component)

EFFORT: Medium
PRIORITY: Should
```

---

### FEATURE 4: Voice Recognition - Ask by Speaking

```
FEATURE: Voice Recognition - Ask by Speaking
DESCRIPTION: Allow users to ask questions verbally using Web Speech API.
Particularly valuable for accessibility, mobile users, and creating an
immersive "sonar communication" experience.

USER VALUE:
- Hands-free interaction while exploring 3D whale model
- Accessibility for users with motor impairments
- Natural, conversational feel mimics talking to a whale
- Mobile-friendly input method
- Engages users who prefer speaking to typing

TECHNICAL APPROACH:
- Use Web Speech API (SpeechRecognition) - works in Chrome, Edge, Safari
- Implement continuous listening mode with wake word ("Hey Physeter")
- Visual feedback: Sonar ripple animation while listening
- Interim results shown as user speaks, final transcription sent to chatbot
- Error handling for ambient noise, unclear speech
- Privacy mode: Process locally only, no audio sent to external servers

DEPENDENCIES:
- Web Speech API (browser native, no external service)
- Fallback text input for unsupported browsers

INTEGRATION POINTS:
- TerminalQuery.tsx (microphone input button)
- New VoiceInput component
- Accessibility settings (enable/disable, sensitivity)

EFFORT: Small
PRIORITY: Could
```

---

### FEATURE 5: AI-Generated Whale Vocalizations

```
FEATURE: AI-Generated Whale Vocalizations
DESCRIPTION: Generate realistic sperm whale click patterns, codas, and
buzzes based on scientific data. Users can explore how different coda
patterns sound, create their own "whale name," and understand echolocation
through synthesized audio demonstrations.

USER VALUE:
- Hear what whale communication actually sounds like
- Interactive learning: "This is how I say hello to my family"
- Create personal "coda" (whale name) - shareable and memorable
- Understand echolocation through audio demonstrations
- Bridges gap between visual data and auditory reality

TECHNICAL APPROACH:
- Web Audio API for real-time synthesis:
  ```typescript
  interface ClickGenerator {
    generateClick(frequency: number, duration: ms): AudioBuffer;
    generateCoda(pattern: number[], tempo: number): AudioBuffer;
    generateBuzz(duration: ms): AudioBuffer; // 200-600 clicks/sec
    generateSlowClick(): AudioBuffer; // Male reproductive call
  }
  ```
- Parameter-driven synthesis matching bioacousticsData.ts specifications:
  - Frequency: 5-24 kHz (playback at audible range)
  - Duration: 15-30ms per click
  - Patterns: Regular, Plus-One, Short, Identity codas
- Option to add underwater filtering (low-pass, reverb)
- "Coda Creator" tool: Users arrange clicks to create patterns

DEPENDENCIES:
- Web Audio API
- bioacousticsData.ts (pattern specifications)
- AudioWorklet for complex synthesis (optional)

INTEGRATION POINTS:
- BioacousticsSection.tsx (play examples for each click type)
- New CodaCreator component
- EcholocationGame.tsx (authentic sound effects)
- TerminalQuery.tsx (whale "speaks" with clicks during responses)

EFFORT: Medium
PRIORITY: Should
```

---

### FEATURE 6: Visual Explanation Generator

```
FEATURE: Visual Explanation Generator
DESCRIPTION: AI generates simple diagrams, annotations, and visual
explanations on-demand when users ask complex questions. Overlays
educational callouts on the 3D whale model dynamically.

USER VALUE:
- Visual learners get diagrams tailored to their question
- Complex concepts (like sound production) become understandable
- Interactive "show me" commands enhance exploration
- Reduces cognitive load of reading dense scientific text

TECHNICAL APPROACH:
- Approach A: Claude generates SVG markup for simple diagrams
  - Prompt: "Generate an SVG diagram showing sound path through whale head"
  - Sanitize and render inline
- Approach B: Pre-built diagram components with AI-selected parameters
  - Library of template diagrams (diving depth, sound waves, anatomy)
  - AI selects and parameterizes based on question
- Approach C: Dynamic 3D model annotations
  - AI determines relevant hotspots from anatomyHotspots data
  - Programmatically highlights and annotates whale model
  - Camera auto-positions to show relevant anatomy

DEPENDENCIES:
- Claude API for diagram generation/selection
- SVG rendering capability
- Three.js annotation system for 3D approach

INTEGRATION POINTS:
- WhaleViewer.tsx (dynamic annotations)
- TerminalQuery.tsx (trigger visual explanations)
- New DiagramRenderer component

EFFORT: Large
PRIORITY: Could
```

---

### FEATURE 7: Intelligent Quiz Master

```
FEATURE: Intelligent Quiz Master
DESCRIPTION: AI-powered quiz system that generates contextual questions
based on what users have learned, adapts difficulty dynamically, and
provides personalized explanations for wrong answers.

USER VALUE:
- Quizzes feel relevant to user's learning journey
- Difficulty matches current knowledge (challenging but not frustrating)
- Wrong answers become teaching moments
- Gamification drives engagement and retention
- Track mastery progress with meaningful metrics

TECHNICAL APPROACH:
- Question generation pipeline:
  1. Identify topics user has explored
  2. Generate questions using Claude with scienceData.ts context
  3. Validate against known facts to prevent hallucination
  4. Cache generated questions for reuse
- Adaptive difficulty using Item Response Theory (simplified):
  ```typescript
  function selectNextQuestion(
    userAbility: number,
    questionPool: Question[]
  ): Question {
    // Select question where difficulty ~= user ability
    // Maximizes information gain about true ability
  }
  ```
- Explanation generation: When wrong, AI explains the correct answer
  in context of user's misconception

DEPENDENCIES:
- Claude API for question/explanation generation
- Question validation against scienceData.ts
- Enhanced achievement system integration

INTEGRATION POINTS:
- New QuizMode component
- TerminalQuery.tsx (quiz triggering via conversation)
- ProgressContext.tsx (track quiz performance)
- AchievementsPanel.tsx (quiz-related achievements)

EFFORT: Medium
PRIORITY: Should
```

---

### FEATURE 8: Whale Story Generator

```
FEATURE: Whale Story Generator
DESCRIPTION: AI generates personalized narrative stories about a whale's
life, weaving in scientific facts naturally. Users can make choices
that affect the story direction, creating an interactive educational
adventure.

USER VALUE:
- Stories make facts memorable and emotionally resonant
- Choice-based interaction increases engagement
- Covers topics naturally: "The young whale learned to dive by..."
- Appeals to narrative learners and younger users
- Replayable with different choices revealing different facts

TECHNICAL APPROACH:
- Story template structure:
  ```typescript
  interface StoryNode {
    id: string;
    narrative: string; // AI-generated with fact placeholders
    facts_revealed: string[]; // Track learning
    choices: {
      text: string;
      leads_to: string;
      consequence: string;
    }[];
    achievement_trigger?: string;
  }
  ```
- Story arcs covering key topics:
  - "First Descent" - Young whale's first deep dive (diving physiology)
  - "The Hunt" - Pursuing giant squid (echolocation, feeding)
  - "Pod Protector" - Defending against orcas (social structure)
  - "Ocean Wanderer" - Migration journey (distribution, threats)
- AI generates personalized narrative segments with embedded facts
- Choices branch story while ensuring all paths are educational

DEPENDENCIES:
- Claude API for narrative generation
- Story state management in localStorage

INTEGRATION POINTS:
- New StoryMode component
- TerminalQuery.tsx (whale offers to "tell a story")
- ProgressContext.tsx (track stories completed)
- Achievement system (story completion achievements)

EFFORT: Medium
PRIORITY: Could
```

---

### FEATURE 9: Scientific Citation Assistant

```
FEATURE: Scientific Citation Assistant
DESCRIPTION: When users ask advanced questions or want to "go deeper,"
the AI provides actual scientific paper references, explains research
methodology, and links to peer-reviewed sources.

USER VALUE:
- Bridges gap between educational content and primary research
- Builds scientific literacy skills
- Appeals to advanced users, educators, and researchers
- Increases credibility of information
- Encourages further independent learning

TECHNICAL APPROACH:
- Curated database of key papers (stored as JSON):
  ```typescript
  interface ScientificReference {
    id: string;
    title: string;
    authors: string[];
    year: number;
    journal: string;
    doi: string;
    topics: string[];
    keyFindings: string[];
    accessLevel: 'open' | 'paywalled';
    simplifiedSummary: string;
  }
  ```
- Pre-index ~50 foundational papers mentioned in scienceData.ts sources
- AI selects relevant papers based on question context
- Generate "research mode" explanations that cite sources
- Link to open-access versions where available

DEPENDENCIES:
- Curated citation database (manual curation + AI assistance)
- DOI links to actual papers

INTEGRATION POINTS:
- TerminalQuery.tsx (citation mode toggle)
- New CitationPanel component
- Footer.tsx (link to full bibliography)

EFFORT: Medium
PRIORITY: Could
```

---

### FEATURE 10: Accessibility Intelligence

```
FEATURE: Accessibility Intelligence
DESCRIPTION: AI-powered accessibility system that adapts content
presentation based on user needs - generating audio descriptions,
simplifying language, adjusting contrast, and providing alternative
representations of visual content.

USER VALUE:
- Screen reader optimization with rich descriptions
- Cognitive accessibility with simplified explanations
- Motor accessibility with voice control
- Automatic adaptation based on detected needs
- Inclusive education for all users

TECHNICAL APPROACH:
- Accessibility profile detection:
  - Detect screen reader usage via ARIA
  - Detect reduced motion preferences
  - Detect color scheme preferences
  - Allow manual preference setting
- AI-powered adaptations:
  - Generate alt-text for 3D model states
  - Simplify complex sentences for cognitive accessibility
  - Describe visual animations in text
  - Summarize long content sections
- Implementation:
  ```typescript
  interface AccessibilityContext {
    screenReader: boolean;
    reducedMotion: boolean;
    highContrast: boolean;
    cognitiveLoad: 'standard' | 'simplified';
    generateAltText: (element: string) => string;
    simplifyText: (text: string) => string;
  }
  ```

DEPENDENCIES:
- Claude API for text simplification and description generation
- Accessibility detection utilities

INTEGRATION POINTS:
- New AccessibilityProvider context
- All components (accessibility-aware rendering)
- WhaleViewer.tsx (3D model descriptions)
- DiveSimulation.tsx (audio descriptions of visual changes)

EFFORT: Large
PRIORITY: Should
```

---

### FEATURE 11: Comparative Explorer

```
FEATURE: Comparative Explorer
DESCRIPTION: AI-powered tool that generates comparisons between sperm
whales and other animals, objects, or concepts based on user questions.
"How does a sperm whale compare to a submarine?" yields visualized,
fact-based comparisons.

USER VALUE:
- Makes abstract measurements concrete and relatable
- Answers natural human questions ("How big is that really?")
- Generates shareable infographic-style comparisons
- Connects new knowledge to familiar concepts
- Particularly effective for younger learners

TECHNICAL APPROACH:
- Comparison generation pipeline:
  1. Parse user question for comparison targets
  2. Pull relevant metrics from scienceData.ts
  3. Research comparison target metrics (pre-indexed common comparisons)
  4. Generate structured comparison data
  5. Render as interactive visualization
- Pre-built comparison database:
  ```typescript
  interface ComparisonEntity {
    name: string;
    metrics: {
      length?: number;
      weight?: number;
      depth?: number;
      speed?: number;
      loudness?: number;
      lifespan?: number;
    };
    category: 'animal' | 'vehicle' | 'building' | 'object';
    funFact?: string;
  }
  ```
- Visualization: Side-by-side size comparison, stat bars, infographic cards

DEPENDENCIES:
- Comparison entity database
- Claude API for natural language comparison generation
- Visualization library (could use existing Three.js)

INTEGRATION POINTS:
- SizeComparison.tsx (enhanced with AI comparisons)
- TerminalQuery.tsx (comparison queries)
- New ComparisonVisualizer component

EFFORT: Medium
PRIORITY: Could
```

---

### FEATURE 12: Learning Analytics Dashboard

```
FEATURE: Learning Analytics Dashboard
DESCRIPTION: Personal dashboard showing learning progress, knowledge
gaps, time spent, achievements unlocked, and AI-generated insights
about the user's learning patterns and recommended next steps.

USER VALUE:
- Visual progress motivation
- Identify knowledge gaps to address
- Personalized learning recommendations
- Track growth over time
- Celebrate achievements and milestones

TECHNICAL APPROACH:
- Aggregate data from ProgressContext:
  ```typescript
  interface LearningAnalytics {
    totalTimeSpent: number;
    sessionsCount: number;
    topicsExplored: string[];
    topicMastery: Record<string, number>;
    achievementsUnlocked: string[];
    questionsAsked: number;
    quizPerformance: {
      attempted: number;
      correct: number;
      byTopic: Record<string, number>;
    };
    learningVelocity: number; // facts per minute
    engagementPattern: 'explorer' | 'deep-diver' | 'completionist';
  }
  ```
- AI-generated insights:
  - "You've mastered diving physiology! Try echolocation next."
  - "You engage most with interactive content - play the Echolocation Game!"
  - "You've asked 15 questions about whales - you're on track for Whale Whisperer!"
- Visualizations: Progress rings, topic heat map, achievement gallery, streak tracker

DEPENDENCIES:
- Enhanced ProgressContext data collection
- Claude API for insight generation (optional, can use rule-based)
- Charting library (or custom SVG)

INTEGRATION POINTS:
- AchievementsPanel.tsx (expand into full dashboard)
- New LearningDashboard component
- ProgressContext.tsx (enhanced analytics tracking)
- Header.tsx (quick stats preview)

EFFORT: Medium
PRIORITY: Should
```

---

## Implementation Roadmap

### Phase 1: Foundation (Weeks 1-2)
1. **Claude-Powered Whale Persona** (MUST) - Core conversational upgrade
2. **Voice Synthesis** (SHOULD) - Accessibility and immersion

### Phase 2: Personalization (Weeks 3-4)
3. **Adaptive Learning Intelligence** (SHOULD) - Personalized content
4. **Intelligent Quiz Master** (SHOULD) - Active learning

### Phase 3: Engagement (Weeks 5-6)
5. **AI-Generated Whale Vocalizations** (SHOULD) - Audio learning
6. **Learning Analytics Dashboard** (SHOULD) - Progress motivation

### Phase 4: Accessibility (Week 7)
7. **Accessibility Intelligence** (SHOULD) - Inclusive design
8. **Voice Recognition** (COULD) - Hands-free interaction

### Phase 5: Advanced Features (Weeks 8-10)
9. **Whale Story Generator** (COULD) - Narrative learning
10. **Comparative Explorer** (COULD) - Conceptual connections
11. **Visual Explanation Generator** (COULD) - On-demand diagrams
12. **Scientific Citation Assistant** (COULD) - Research depth

---

## Technical Architecture

### API Proxy Pattern (Required for Claude Integration)

Since the app is client-side only, we need a minimal serverless function:

```typescript
// /api/chat.ts (Vercel Edge Function)
export default async function handler(req: Request) {
  const { messages, context } = await req.json();

  // Rate limiting (1 request per 2 seconds per IP)
  const ip = req.headers.get('x-forwarded-for');
  if (isRateLimited(ip)) {
    return new Response('Too many requests', { status: 429 });
  }

  // Inject system prompt and context
  const response = await fetch('https://api.anthropic.com/v1/messages', {
    headers: {
      'x-api-key': process.env.CLAUDE_API_KEY,
      'content-type': 'application/json',
      'anthropic-version': '2023-06-01'
    },
    body: JSON.stringify({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 500,
      system: WHALE_PERSONA_PROMPT,
      messages
    })
  });

  return response;
}
```

### Privacy-First Data Model

```typescript
// All data stored in localStorage, never sent to server
interface UserData {
  // Anonymous identifier (generated on first visit)
  anonId: string;

  // Learning progress (summarized, not detailed)
  topicsMastery: Record<string, number>;
  achievementsUnlocked: string[];

  // No PII, no conversation logs, no tracking
  // AI context is session-only
}
```

### Performance Considerations

- **Lazy load** AI features (code splitting)
- **Cache** generated quiz questions, comparisons
- **Debounce** API calls (typing → 500ms delay → send)
- **Preload** common responses during idle time
- **Stream** long AI responses for perceived speed

---

## Success Metrics

| Feature | Key Metric | Target |
|---------|-----------|--------|
| Claude Persona | User satisfaction rating | 4.5/5 |
| Adaptive Learning | Topic mastery improvement | +30% |
| Voice Synthesis | Accessibility usage | 15% of users |
| Quiz Master | Quiz completion rate | 60% |
| Story Generator | Story completion rate | 50% |
| Analytics Dashboard | Return user rate | +25% |

---

## Conclusion

These 12 AI features transform Leviathan Terminal from an excellent static educational resource into a dynamic, personalized learning experience. The prioritization ensures that the highest-impact, most feasible features (Claude Persona, Adaptive Learning, Voice Synthesis) are implemented first, while more experimental features can be added incrementally.

The architecture respects the constraint of no backend server (using minimal edge functions only for API proxying), maintains privacy (no PII collection, localStorage only), and optimizes for browser performance through lazy loading and caching.

By implementing these features, Leviathan Terminal can offer an educational experience that rivals museum installations while remaining accessible to anyone with a web browser.
