"use client";

import { AppLink, usePath } from "@/lib/router.tsx";
import type { ReactNode } from "react";
import { useApp } from "@/lib/store.tsx";
import { CHANNELS } from "@/lib/data/seed.ts";
import { change, channelTotals, tacos } from "@/lib/metrics.ts";
import { inrCompact, pct } from "@/lib/format.ts";
import { useScale } from "@/lib/hooks.ts";
import { Delta } from "./ui";
import amazonLogo from "./assets/channels/amazon.svg";
import blinkitLogo from "./assets/channels/blinkit.png";
import zeptoLogo from "./assets/channels/zepto.svg";

// Marketplace logos live in components/assets/channels. Zepto's is a placeholder:
// drop the real file in with the same name to replace it.
export const CHANNEL_LOGO = [amazonLogo, blinkitLogo, zeptoLogo];

export function ChannelCards() {
  const { start, end, cmpStart, cmpEnd, scope, channel } = useApp();
  const scale = useScale();
  return (
    <div className="channels">
      {CHANNELS.map((name, c) => {
        const cur = channelTotals(c, start, end, scope);
        const prior = channelTotals(c, cmpStart, cmpEnd, scope);
        const muted = channel !== null && channel !== c;
        return (
          <article key={name} className={`channel channel--${c} ${muted ? "is-muted" : ""}`}>
            <header className="channel__head">
              <img className="channel__mark" src={CHANNEL_LOGO[c].src} width={32} height={32} alt="" />
              <h2>{name}</h2>
              <Delta value={change(cur.sales, prior.sales)} />
            </header>
            <p className="channel__value">{inrCompact(scale(cur).sales)}</p>
            <p className="channel__cmp">Sales, vs {inrCompact(scale(prior).sales)}</p>
            <dl className="channel__foot">
              <div><dt>Spend</dt><dd>{inrCompact(scale(cur).spend)}</dd></div>
              <div><dt>TACoS</dt><dd>{pct(tacos(cur))}</dd></div>
            </dl>
          </article>
        );
      })}
    </div>
  );
}

const TABS = [
  { href: "/channels", label: "By date" },
  { href: "/channels/sku", label: "By SKU" },
  { href: "/channels/mapping", label: "SKU mapping" },
];

export function ChannelTabs({ children }: { children: ReactNode }) {
  const path = usePath();
  return (
    <section className="panel panel--flush">
      <nav className="tabs" aria-label="Channel views">
        {TABS.map((t) => (
          <AppLink key={t.href} href={t.href} className={`tabs__item ${path === t.href ? "is-active" : ""}`} aria-current={path === t.href ? "page" : undefined}>{t.label}</AppLink>
        ))}
      </nav>
      {children}
    </section>
  );
}
