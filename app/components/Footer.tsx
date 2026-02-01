export default function Footer() {
  return (
    <footer className="py-12 px-4 border-t border-[#00FFFF]/20">
      <div className="max-w-6xl mx-auto">
        <div className="grid md:grid-cols-3 gap-8 mb-8">
          {/* About */}
          <div>
            <h4 className="text-[#00FFFF] font-bold mb-3">Leviathan Terminal</h4>
            <p className="text-sm text-gray-300 leading-relaxed">
              An interactive educational platform exploring the biology, behavior,
              and ecology of the sperm whale (Physeter macrocephalus).
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-[#00FFFF] font-bold mb-3">Explore</h4>
            <ul className="space-y-2">
              {[
                { href: '#viewer', label: '3D Viewer' },
                { href: '#dive', label: 'Dive Simulation' },
                { href: '#ecology', label: 'Culture & Ecology' },
                { href: '#history', label: 'History & Threats' },
              ].map((link) => (
                <li key={link.href}>
                  <a
                    href={link.href}
                    className="text-sm text-gray-300 hover:text-[#00FFFF] transition-colors"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Resources */}
          <div>
            <h4 className="text-[#00FFFF] font-bold mb-3">Learn More</h4>
            <ul className="space-y-2">
              <li>
                <a
                  href="https://www.iucnredlist.org/species/41755/160983555"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-sm text-gray-300 hover:text-[#00FFFF] transition-colors"
                >
                  IUCN Red List
                </a>
              </li>
              <li>
                <a
                  href="https://www.whalefacts.org/sperm-whale-facts/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-sm text-gray-300 hover:text-[#00FFFF] transition-colors"
                >
                  Whale Facts
                </a>
              </li>
              <li>
                <a
                  href="https://oceanconservancy.org/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-sm text-gray-300 hover:text-[#00FFFF] transition-colors"
                >
                  Ocean Conservancy
                </a>
              </li>
            </ul>
          </div>
        </div>

        {/* Model Attribution */}
        <div className="pt-6 border-t border-[#00FFFF]/10 mb-6">
          <h4 className="text-xs text-gray-300 text-center mb-3">3D Model Credits (Sketchfab)</h4>
          <div className="flex flex-wrap justify-center gap-x-6 gap-y-2 text-xs text-gray-500">
            <a
              href="https://sketchfab.com/3d-models/sperm-whale-9d62dd998b154c3d9043711866186b7a"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-[#00FFFF] transition-colors"
            >
              Exterior Model
            </a>
            <a
              href="https://sketchfab.com/3d-models/sperm-whale-f2b70b53eaad4f7fa807827ab68cbe2f"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-[#00FFFF] transition-colors"
            >
              Skeleton Model
            </a>
            <a
              href="https://sketchfab.com/3d-models/sperm-whale-interior-1361795d2b7d4338a253bb91d6d77b14"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-[#00FFFF] transition-colors"
            >
              Interior Model
            </a>
            <a
              href="https://sketchfab.com/3d-models/sperm-whale-7ac6a7cdc74744739092df2a7f44833c"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-[#00FFFF] transition-colors"
            >
              Animation Model
            </a>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="pt-6 border-t border-[#00FFFF]/10 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="text-xs text-gray-500">
            Built with Next.js, Three.js, and Tailwind CSS
          </div>
          <div className="text-xs text-gray-500">
            Data sourced from scientific literature and marine research
          </div>
        </div>

        {/* Back to Top */}
        <div className="mt-8 text-center">
          <a
            href="#intro"
            className="inline-flex items-center gap-2 text-sm text-[#00FFFF] hover:text-white transition-colors"
          >
            <svg
              className="w-4 h-4"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M5 10l7-7m0 0l7 7m-7-7v18"
              />
            </svg>
            Back to Surface
          </a>
        </div>
      </div>
    </footer>
  );
}
