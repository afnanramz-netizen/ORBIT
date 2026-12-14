import type { FC } from "react";
import { color } from "../../styles/tokens";

type IconProps = { size?: number; stroke?: string; sw?: number };
const base = (size: number) => ({ width: size, height: size, viewBox: "0 0 24 24", fill: "none" as const });

export const ArrowUpRight: FC<IconProps> = ({ size = 18, stroke = color.white, sw = 1.5 }) => (
  <svg {...base(size)} stroke={stroke} strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round">
    <path d="M7 17 17 7M8 7h9v9" />
  </svg>
);
export const Plus: FC<IconProps> = ({ size = 18, stroke = color.white, sw = 1.5 }) => (
  <svg {...base(size)} stroke={stroke} strokeWidth={sw} strokeLinecap="round">
    <path d="M12 5v14M5 12h14" />
  </svg>
);
export const Search: FC<IconProps> = ({ size = 20, stroke = color.white, sw = 1.5 }) => (
  <svg {...base(size)} stroke={stroke} strokeWidth={sw} strokeLinecap="round">
    <circle cx="11" cy="11" r="6.5" />
    <path d="m20 20-4.2-4.2" />
  </svg>
);
export const Bell: FC<IconProps> = ({ size = 20, stroke = color.white, sw = 1.5 }) => (
  <svg {...base(size)} stroke={stroke} strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round">
    <path d="M6 16V11a6 6 0 1 1 12 0v5l1.5 2h-15zM10 20a2 2 0 0 0 4 0" />
  </svg>
);
export const Play: FC<IconProps> = ({ size = 18, stroke = color.white }) => (
  <svg {...base(size)} fill={stroke}>
    <path d="M8 5.5v13l11-6.5z" />
  </svg>
);
export const Crosshair: FC<IconProps> = ({ size = 18, stroke = color.white, sw = 1.3 }) => (
  <svg {...base(size)} stroke={stroke} strokeWidth={sw} strokeLinecap="round">
    <circle cx="12" cy="12" r="5" />
    <path d="M12 2v4M12 18v4M2 12h4M18 12h4" />
  </svg>
);
