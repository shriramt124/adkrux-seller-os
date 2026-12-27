import type { SVGProps } from "react";

type P = SVGProps<SVGSVGElement>;
const base = (p: P) => ({
  width: 18,
  height: 18,
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.7,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
  "aria-hidden": true,
  ...p,
});

export const IconHome = (p: P) => (<svg {...base(p)}><path d="M4 10.5 12 4l8 6.5V20a1 1 0 0 1-1 1h-5v-6h-4v6H5a1 1 0 0 1-1-1z" /></svg>);
export const IconTrend = (p: P) => (<svg {...base(p)}><path d="m3 17 6-6 4 4 8-8" /><path d="M15 7h6v6" /></svg>);
export const IconStore = (p: P) => (<svg {...base(p)}><path d="M4 9h16l-1.5-5h-13z" /><path d="M5 9v11h14V9" /><path d="M10 20v-5h4v5" /></svg>);
export const IconBox = (p: P) => (<svg {...base(p)}><path d="m12 3 8 4.5v9L12 21l-8-4.5v-9z" /><path d="m4 7.5 8 4.5 8-4.5M12 12v9" /></svg>);
export const IconChat = (p: P) => (<svg {...base(p)}><path d="M4 5h16v11H9l-5 4z" /><path d="M8 9h8M8 12h5" /></svg>);
export const IconPie = (p: P) => (<svg {...base(p)}><path d="M12 3v9h9a9 9 0 1 1-9-9z" /><path d="M15 3.5A9 9 0 0 1 20.5 9H15z" /></svg>);
export const IconKey = (p: P) => (<svg {...base(p)}><circle cx="8" cy="15" r="4" /><path d="m11 12 9-9M17 6l3 3M15 8l2 2" /></svg>);
export const IconSliders = (p: P) => (<svg {...base(p)}><path d="M4 7h10M18 7h2M4 17h4M12 17h8" /><circle cx="16" cy="7" r="2" /><circle cx="10" cy="17" r="2" /></svg>);
export const IconCloud = (p: P) => (<svg {...base(p)}><path d="M7 18h10a4 4 0 0 0 .5-7.97A6 6 0 0 0 6 10.5 3.75 3.75 0 0 0 7 18z" /></svg>);
export const IconMegaphone = (p: P) => (<svg {...base(p)}><path d="M4 10v4h3l8 5V5L7 10z" /><path d="M18 9.5a3.5 3.5 0 0 1 0 5" /></svg>);
export const IconRupee = (p: P) => (<svg {...base(p)}><path d="M7 4h11M7 8.5h11M7 4h3.5a4.5 4.5 0 0 1 0 9H7l8 7" /></svg>);
export const IconBars = (p: P) => (<svg {...base(p)}><path d="M4 20h16" /><path d="M7 16v-5M12 16V6M17 16v-8" /></svg>);
export const IconBulb = (p: P) => (<svg {...base(p)}><path d="M9 18h6M10 21h4" /><path d="M12 3a6 6 0 0 0-3.5 10.9V16h7v-2.1A6 6 0 0 0 12 3z" /></svg>);
export const IconDoc = (p: P) => (<svg {...base(p)}><path d="M6 3h9l4 4v14H6z" /><path d="M9 11h7M9 15h7M9 7h3" /></svg>);
export const IconChevron = (p: P) => (<svg {...base(p)}><path d="m6 9 6 6 6-6" /></svg>);
export const IconChevronLeft = (p: P) => (<svg {...base(p)}><path d="m15 6-6 6 6 6" /></svg>);
export const IconChevronRight = (p: P) => (<svg {...base(p)}><path d="m9 6 6 6-6 6" /></svg>);
export const IconMenu = (p: P) => (<svg {...base(p)}><path d="M4 7h16M4 12h16M4 17h16" /></svg>);
export const IconHelp = (p: P) => (<svg {...base(p)}><circle cx="12" cy="12" r="9" /><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.7.3-1 .9-1 1.7M12 17h.01" /></svg>);
export const IconBell = (p: P) => (<svg {...base(p)}><path d="M6 16V11a6 6 0 1 1 12 0v5l1.5 2h-15z" /><path d="M10 21h4" /></svg>);
export const IconCalendar = (p: P) => (<svg {...base(p)}><rect x="4" y="5" width="16" height="15" rx="2" /><path d="M4 10h16M9 3v4M15 3v4" /></svg>);
export const IconFilter = (p: P) => (<svg {...base(p)}><path d="M4 6h16M7 12h10M10 18h4" /></svg>);
export const IconDownload = (p: P) => (<svg {...base(p)}><path d="M12 4v11M7 10l5 5 5-5M5 20h14" /></svg>);
export const IconSearch = (p: P) => (<svg {...base(p)}><circle cx="11" cy="11" r="6.5" /><path d="m20 20-4.2-4.2" /></svg>);
export const IconClose = (p: P) => (<svg {...base(p)}><path d="M6 6l12 12M18 6 6 18" /></svg>);
export const IconBag = (p: P) => (<svg {...base(p)}><path d="M5 8h14l-1 12H6z" /><path d="M9 8V6a3 3 0 0 1 6 0v2" /></svg>);
export const IconPercent = (p: P) => (<svg {...base(p)}><path d="M19 5 5 19" /><circle cx="7" cy="7" r="2.2" /><circle cx="17" cy="17" r="2.2" /></svg>);
export const IconSort = (p: P) => (<svg {...base({ width: 12, height: 12, strokeWidth: 2, ...p })}><path d="m8 9 4-4 4 4M8 15l4 4 4-4" /></svg>);
export const IconArrowUp = (p: P) => (<svg {...base({ width: 12, height: 12, strokeWidth: 2.2, ...p })}><path d="M7 17 17 7M9 7h8v8" /></svg>);
export const IconArrowDown = (p: P) => (<svg {...base({ width: 12, height: 12, strokeWidth: 2.2, ...p })}><path d="M7 7l10 10M17 9v8H9" /></svg>);

export function Logo({ className }: { className?: string }) {
  // AdKrux wordmark: the K's upper arm doubles as a rising arrow.
  return (
    <svg className={className} viewBox="0 0 98 30" role="img" aria-label="AdKrux">
      <text x="0" y="24" fontFamily="var(--font-display)" fontWeight="760" fontSize="25" letterSpacing="-0.5" fill="currentColor">Ad</text>
      <g fill="none" stroke="currentColor" strokeWidth="4.2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M34.5 6v18" />
        <path d="M36 16 46.5 6.5" stroke="var(--logo-arrow, #4fd18b)" />
        <path d="M41.5 6h5.5v5.5" stroke="var(--logo-arrow, #4fd18b)" />
        <path d="m38.5 14 8.5 10" />
      </g>
      <text x="49" y="24" fontFamily="var(--font-display)" fontWeight="760" fontSize="25" letterSpacing="-0.5" fill="currentColor">rux</text>
    </svg>
  );
}
