# Leviathan Terminal

An interactive educational experience exploring the world of sperm whales (*Physeter macrocephalus*) through immersive 3D visualizations, scientific data, and gamified learning.

**Current Version:** 1.0.0-beta.1

## Features

### 3D Whale Visualization
- Interactive, anatomically accurate 3D sperm whale model
- Multiple views: exterior, internal organs, and skeletal structure
- Clickable hotspots with detailed anatomical information
- Smooth camera controls with orbit, zoom, and pan

### Dive Simulation
- Scroll-driven descent from surface to 3,000 meters
- Real-time depth events showing physiological adaptations
- Pressure and environmental changes at various depths
- Educational information at key diving milestones

### Interactive Experiences
- **Echolocation Game**: Use sonar to locate prey in the deep ocean
- **Terminal Query**: AI-like chatbot with whale-themed responses
- **Dynamic Facts**: Discover and collect facts across categories
- **Ocean Soundscape**: Ambient underwater audio experience

### Gamification
- 23 achievements across 5 categories
- Progress tracking with researcher ranks
- Points system with rarity tiers (common to legendary)
- Persistent progress saved locally

### Accessibility
- Full keyboard navigation support
- Skip navigation links
- Screen reader compatible
- High contrast design

## Tech Stack

- **Framework**: Next.js 16 with React 19
- **Language**: TypeScript (strict mode)
- **3D Graphics**: Three.js
- **Animation**: GSAP with ScrollTrigger
- **Styling**: Tailwind CSS 4

## Getting Started

### Prerequisites

- Node.js 18.17 or later
- npm, yarn, pnpm, or bun

### Installation

```bash
# Clone the repository
git clone https://github.com/gombosc/spermWhales.git
cd spermWhales

# Install dependencies
npm install

# Start development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to view the application.

### Available Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start development server |
| `npm run build` | Create production build |
| `npm run start` | Start production server |
| `npm run lint` | Run ESLint |
| `npm run lint:fix` | Fix ESLint issues |
| `npm run type-check` | Run TypeScript type checking |

## Project Structure

```
app/
├── components/          # React components
│   ├── effects/        # Visual effects (particles, overlays)
│   ├── three/          # Three.js modules (geometry, materials)
│   └── ui/             # UI components (modals, navigation)
├── context/            # React Context providers
├── data/               # Scientific data and content
├── lib/                # Utility functions and achievements
├── layout.tsx          # Root layout with metadata
└── page.tsx            # Main page component

public/
├── models/             # 3D whale models (GLB format)
└── images/             # Static images and icons
```

## Browser Support

- Chrome 90+
- Firefox 88+
- Safari 14+
- Edge 90+

**Note**: WebGL support is required for 3D features.

## Beta Testing

This is a beta release. We welcome feedback and bug reports!

- **Report Issues**: [GitHub Issues](https://github.com/gombosc/spermWhales/issues)
- **Feedback**: Use the feedback button in the app

## License

This project is private. All rights reserved.

## Acknowledgments

- Scientific data sourced from peer-reviewed marine biology research
- 3D models created for educational purposes
- Built with Next.js, Three.js, and GSAP
