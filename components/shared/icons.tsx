/* Icônes en trait, couleur héritée (currentColor). */

type IconProps = { size?: number; className?: string };

const base = (size: number, className?: string, strokeWidth = 2) => ({
  width: size,
  height: size,
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
  className,
  "aria-hidden": true,
});

export const IconTeams = ({ size = 22, className }: IconProps) => (
  <svg {...base(size, className)}><circle cx="9" cy="8" r="3.5" /><path d="M2.5 20c0-3.6 2.9-6 6.5-6s6.5 2.4 6.5 6" /><circle cx="17" cy="9" r="2.5" /><path d="M17 14c2.6 0 4.5 1.8 4.5 4.5" /></svg>
);
export const IconManual = ({ size = 22, className }: IconProps) => (
  <svg {...base(size, className)}><rect x="3" y="3" width="7" height="7" rx="2" /><rect x="14" y="3" width="7" height="7" rx="2" /><rect x="3" y="14" width="7" height="7" rx="2" /><path d="M17.5 14v7M14 17.5h7" /></svg>
);
export const IconClock = ({ size = 22, className }: IconProps) => (
  <svg {...base(size, className)}><circle cx="12" cy="12" r="9" /><polyline points="12 7 12 12 15.5 14" /></svg>
);
export const IconStats = ({ size = 22, className }: IconProps) => (
  <svg {...base(size, className)}><line x1="5" y1="20" x2="5" y2="12" /><line x1="12" y1="20" x2="12" y2="5" /><line x1="19" y1="20" x2="19" y2="9" /></svg>
);
export const IconDots = ({ size = 22, className }: IconProps) => (
  <svg {...base(size, className)}><circle cx="5" cy="12" r="1.4" /><circle cx="12" cy="12" r="1.4" /><circle cx="19" cy="12" r="1.4" /></svg>
);
export const IconSliders = ({ size = 20, className }: IconProps) => (
  <svg {...base(size, className)}><line x1="4" y1="6" x2="20" y2="6" /><line x1="4" y1="12" x2="20" y2="12" /><line x1="4" y1="18" x2="20" y2="18" /><circle cx="9" cy="6" r="2" className="fill-white dark:fill-neutral-900" /><circle cx="15" cy="12" r="2" className="fill-white dark:fill-neutral-900" /><circle cx="8" cy="18" r="2" className="fill-white dark:fill-neutral-900" /></svg>
);
export const IconSearch = ({ size = 18, className }: IconProps) => (
  <svg {...base(size, className)}><circle cx="11" cy="11" r="7" /><line x1="20" y1="20" x2="16.5" y2="16.5" /></svg>
);
export const IconCheck = ({ size = 18, className }: IconProps) => (
  <svg {...base(size, className, 2.6)}><polyline points="5 12 10 17 19 7" /></svg>
);
export const IconPen = ({ size = 18, className }: IconProps) => (
  <svg {...base(size, className)}><path d="M12 20h9" /><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z" /></svg>
);
export const IconPulse = ({ size = 20, className }: IconProps) => (
  <svg {...base(size, className, 2.2)}><path d="M3 12h4l3-8 4 16 3-8h4" /></svg>
);
export const IconBack = ({ size = 20, className }: IconProps) => (
  <svg {...base(size, className, 2.2)}><polyline points="15 5 8 12 15 19" /></svg>
);
export const IconRefresh = ({ size = 18, className }: IconProps) => (
  <svg {...base(size, className, 2.2)}><path d="M20 11a8 8 0 1 0-2.3 5.7" /><polyline points="20 4 20 11 13 11" /></svg>
);
export const IconScale = ({ size = 20, className }: IconProps) => (
  <svg {...base(size, className, 2.2)}><path d="M12 3v18" /><path d="M5 7h14" /><path d="M5 7l-3 7h6z" /><path d="M19 7l-3 7h6z" /></svg>
);
export const IconSwap = ({ size = 16, className }: IconProps) => (
  <svg {...base(size, className, 2.2)}><polyline points="17 3 21 7 17 11" /><path d="M21 7H9" /><polyline points="7 21 3 17 7 13" /><path d="M3 17h12" /></svg>
);
export const IconLock = ({ size = 14, className }: IconProps) => (
  <svg {...base(size, className, 2.2)}><rect x="5" y="11" width="14" height="10" rx="2" /><path d="M8 11V7a4 4 0 0 1 8 0v4" /></svg>
);
export const IconChevron = ({ size = 16, className }: IconProps) => (
  <svg {...base(size, className, 2.2)}><polyline points="6 9 12 15 18 9" /></svg>
);
export const IconShield = ({ size = 20, className }: IconProps) => (
  <svg {...base(size, className)}><path d="M12 3l8 3v6c0 4.5-3.4 8-8 9-4.6-1-8-4.5-8-9V6z" /></svg>
);
export const IconLogout = ({ size = 20, className }: IconProps) => (
  <svg {...base(size, className)}><path d="M15 4h3a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-3" /><polyline points="10 8 6 12 10 16" /><line x1="6" y1="12" x2="16" y2="12" /></svg>
);
export const IconSun = ({ size = 20, className }: IconProps) => (
  <svg {...base(size, className)}><circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" /></svg>
);
export const IconMoon = ({ size = 20, className }: IconProps) => (
  <svg {...base(size, className)}><path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z" /></svg>
);
