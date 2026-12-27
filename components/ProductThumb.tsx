import type { CategoryId } from "@/lib/data/seed.ts";

// Small hand-drawn pack shots, one per category, tinted per product.
const TINTS: Record<string, [string, string]> = {
  "SH-101": ["#1f2a24", "#3a8f5f"], "SH-103": ["#1f2a24", "#c0392b"], "SH-107": ["#1f2a24", "#2f6fb3"], "SH-111": ["#1f2a24", "#8e5cc4"],
  "SH-102": ["#dbe9f6", "#2f6fb3"], "SH-105": ["#e6f2e9", "#2f8f57"], "SH-109": ["#e3eef9", "#1d5fa0"],
  "SH-104": ["#cfd6dc", "#8a96a1"], "SH-108": ["#e7f1f6", "#7fa9c2"],
  "SH-106": ["#f4e7cf", "#b9772f"], "SH-110": ["#f6ead6", "#c46a2b"], "SH-112": ["#f2e4c8", "#a9772f"],
};

export function ProductThumb({ sku, category }: { sku: string; category: CategoryId }) {
  const [a, b] = TINTS[sku] ?? ["#ddd", "#999"];
  return (
    <span className="thumb" aria-hidden="true">
      <svg viewBox="0 0 40 40" width="40" height="40">
        {category === "Garbage bags" && (
          <g>
            <rect x="6" y="9" width="12" height="24" rx="3" fill={a} />
            <rect x="16" y="7" width="12" height="26" rx="3" fill={a} opacity=".85" />
            <rect x="24" y="10" width="11" height="23" rx="3" fill={a} opacity=".7" />
            <rect x="6" y="17" width="29" height="5" fill={b} />
          </g>
        )}
        {category === "Food storage" && (
          <g>
            <rect x="8" y="8" width="24" height="25" rx="2.5" fill={a} stroke={b} strokeWidth="1.2" />
            <rect x="8" y="8" width="24" height="4" fill={b} />
            <path d="M12 19h16M12 24h11" stroke={b} strokeWidth="1.4" strokeLinecap="round" />
          </g>
        )}
        {category === "Kitchen wraps" && (
          <g>
            <rect x="4" y="15" width="32" height="11" rx="2" fill={a} />
            <rect x="4" y="15" width="32" height="3" fill={b} />
            <ellipse cx="35" cy="20.5" rx="2.4" ry="5.5" fill={b} />
          </g>
        )}
        {category === "Baking paper" && (
          <g>
            <rect x="5" y="11" width="30" height="18" rx="2" fill={a} />
            <rect x="9" y="15" width="15" height="10" rx="1.5" fill="#fff" opacity=".8" />
            <path d="M11 22c2-3 5-3 7 0s4 2 5 0" stroke={b} strokeWidth="1.4" fill="none" strokeLinecap="round" />
            <rect x="27" y="15" width="5" height="10" rx="1" fill={b} />
          </g>
        )}
      </svg>
    </span>
  );
}
