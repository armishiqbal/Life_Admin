import React from "react";

interface LogoProps {
  size?: number;
  className?: string;
  showText?: boolean;
}

/**
 * Stable Audio Sun-Burst & Sovereign Vault Emblem
 * - 4px radius studio square with half-circle lime-green/amber arc
 * - Bold Inter 700 typography with pill badge
 */
export default function Logo({ size = 28, className = "", showText = true }: LogoProps) {
  return (
    <div className={`flex items-center gap-3 group cursor-pointer select-none ${className}`}>
      {/* Sun-Burst & Vault Tile */}
      <div className="relative flex items-center justify-center">
        <svg
          width={size}
          height={size}
          viewBox="0 0 32 32"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="transition-transform duration-200 group-hover:scale-105"
        >
          {/* Base 4px Sharp Square */}
          <rect
            x="2"
            y="2"
            width="28"
            height="28"
            rx="4"
            fill="#000000"
          />

          {/* Signature Stable Audio Half-Circle Arc (Lime Signal #a0f32f) */}
          <path
            d="M 6 16 A 10 10 0 0 1 26 16 Z"
            fill="#a0f32f"
          />

          {/* Lower Amber Pulse Vault Core (#f9a916) */}
          <rect
            x="11"
            y="18"
            width="10"
            height="8"
            rx="2"
            fill="#f9a916"
          />

          {/* Keyhole / Focus Point */}
          <circle cx="16" cy="21" r="1.5" fill="#000000" />
        </svg>
      </div>

      {/* Bold Typography */}
      {showText && (
        <div className="flex items-center">
          <span className="font-bold text-base sm:text-lg text-charcoal tracking-tight">
            LifeAdmin
          </span>
        </div>
      )}
    </div>
  );
}
