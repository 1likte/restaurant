'use client';

import React, { useMemo } from 'react';
import { SignatureDish, renderPlateSvg } from '@/lib/kalkan-plates';

interface KalkanPlateVisualProps {
  dish: Pick<SignatureDish, 'name' | 'colors' | 'image'>;
  uid: string;
  className?: string;
}

/**
 * Renders either the admin-selected menu/uploaded dish photo framed on a sleek
 * black-ceramic plate with a refined gold rim, or falls back to the bespoke SVG art.
 */
export default function KalkanPlateVisual({
  dish,
  uid,
  className = 'w-full h-full',
}: KalkanPlateVisualProps) {
  const svgHtml = useMemo(
    () => (!dish.image ? renderPlateSvg(dish, uid) : ''),
    [dish.image, dish.name, dish.colors, uid]
  );

  if (dish.image) {
    return (
      <div
        className={`relative aspect-square rounded-full p-[3.5%] select-none pointer-events-none ${className}`}
        style={{
          background:
            'radial-gradient(circle at 35% 28%, #2a211c 0%, #14100d 65%, #070504 100%)',
          boxShadow:
            'inset 0 0 0 1.5px rgba(197,164,109,0.52), inset 0 8px 18px rgba(255,255,255,0.08), 0 20px 34px rgba(0,0,0,0.72)',
        }}
      >
        {/* Inner dish photograph */}
        <div className="relative w-full h-full rounded-full overflow-hidden ring-1 ring-[#C5A46D]/30 bg-[#0d0a08]">
          <img
            src={dish.image}
            alt={dish.name}
            draggable={false}
            className="w-full h-full object-cover object-center scale-[1.03]"
          />
          {/* Soft ceramic edge blend & specular highlight */}
          <div
            className="absolute inset-0 rounded-full pointer-events-none"
            style={{
              background:
                'radial-gradient(circle at 28% 20%, rgba(255,255,255,0.12) 0%, transparent 45%), radial-gradient(circle at 50% 50%, transparent 64%, rgba(10,8,6,0.55) 100%)',
            }}
          />
        </div>
      </div>
    );
  }

  return (
    <div
      className={className}
      dangerouslySetInnerHTML={{ __html: svgHtml }}
    />
  );
}
