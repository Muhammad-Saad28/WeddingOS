'use client';

import React, { useEffect, useState } from 'react';
import { BRAND_CONFIG } from '@/config/brand';
import { IconSparkles } from '@/components/ui/Icons';

export const LoadingScreen: React.FC<{ onComplete: () => void }> = ({ onComplete }) => {
  const [progress, setProgress] = useState(0);
  const [fading, setFading] = useState(false);

  useEffect(() => {
    const interval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          clearInterval(interval);
          setFading(true);
          setTimeout(onComplete, 350);
          return 100;
        }
        return prev + 8;
      });
    }, 60);
    return () => clearInterval(interval);
  }, [onComplete]);

  return (
    <div
      className={`fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#FAF6EF] transition-opacity duration-350 ${
        fading ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
    >
      {/* Subtle decorative corner borders */}
      <div className="absolute inset-6 sm:inset-10 border border-[#C5A36A]/30 rounded-3xl pointer-events-none" />

      <div className="relative flex flex-col items-center text-center px-6 max-w-md">
        <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-[#681F36] to-[#431323] flex items-center justify-center text-[#E2D1AE] shadow-xl mb-6 animate-pulse">
          <IconSparkles size={30} />
        </div>

        <h1 className="font-serif text-4xl sm:text-5xl font-semibold tracking-tight text-[#431323]">
          {BRAND_CONFIG.name}
        </h1>
        <p className="text-xs sm:text-sm uppercase tracking-[0.3em] text-[#C5A36A] font-semibold mt-3">
          {BRAND_CONFIG.tagline}
        </p>

        {/* Progress Bar */}
        <div className="w-56 h-1.5 bg-[#E8DCCE] rounded-full overflow-hidden mt-8">
          <div
            className="h-full bg-gradient-to-r from-[#681F36] via-[#8D3A53] to-[#C5A36A] transition-all duration-100 rounded-full"
            style={{ width: `${progress}%` }}
          />
        </div>
        <p className="text-[11px] text-[#82747A] mt-3">
          Preparing your wedding workspace...
        </p>
      </div>
    </div>
  );
};
