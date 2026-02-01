'use client';

import { useEffect, useState } from 'react';
import ClientApp from './ClientApp';

// Loading component shown during SSR hydration
function LoadingScreen() {
  return (
    <div className="min-h-screen bg-[#0A0F1E] flex items-center justify-center">
      <div className="text-center">
        <div className="w-16 h-16 mx-auto mb-4 rounded-full border-4 border-[#00FFFF]/30 border-t-[#00FFFF] animate-spin" />
        <h2 className="text-[#00FFFF] text-xl font-bold mb-2">Leviathan Terminal</h2>
        <p className="text-gray-300 text-sm">Initializing deep-sea research systems...</p>
      </div>
    </div>
  );
}

export default function ClientWrapper() {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return <LoadingScreen />;
  }

  return <ClientApp />;
}
