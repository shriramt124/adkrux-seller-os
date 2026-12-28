"use client";

import { AppLink as Link, usePath } from "@/lib/router.tsx";
import { useEffect, useState, type ComponentType, type ReactNode, type SVGProps } from "react";
import { useApp } from "@/lib/store.tsx";
import { CHANNELS, WORKSPACE } from "@/lib/data/seed.ts";
import { fmtDay, LAST_DAY } from "@/lib/dates.ts";
import { useStockAlerts } from "@/lib/hooks.ts";
import {
  IconBars, IconBell, IconBox, IconBulb, IconChat, IconChevron, IconCloud, IconDoc, IconHelp, IconHome, IconKey,
  IconMegaphone, IconMenu, IconPie, IconRupee, IconSliders, IconStore, IconTrend,
} from "./Icons";
import { Dialogs } from "./Dialogs";
import logo from "./assets/adkrux-logo.png";

type Icon = ComponentType<SVGProps<SVGSVGElement>>;
type Leaf = { label: string; href?: string; planned?: boolean };
type Item = { label: string; icon: Icon; href?: string; planned?: boolean; children?: Leaf[]; match?: string[] };
type Group = { label: string; items: Item[] };

const NAV: Group[] = [
  {
    label: "Workspace",
    items: [
      { label: "Home", icon: IconHome, href: "/" },
      {
        label: "Performance", icon: IconTrend, match: ["/products", "/categories", "/daily", "/pareto"],
        children: [
          { label: "Products", href: "/products" },
          { label: "Categories", href: "/categories" },
          { label: "Daily sales", href: "/daily" },
          { label: "LT vs L30D Pareto", href: "/pareto" },
        ],
      },
      { label: "Channel sales", icon: IconStore, href: "/channels", match: ["/channels"] },
      { label: "Inventory", icon: IconBox, href: "/inventory" },
    ],
  },
  {
    label: "Growth",
    items: [
      { label: "Review analysis", icon: IconChat, planned: true },
      { label: "Market share", icon: IconPie, planned: true },
      { label: "Keywords", icon: IconKey, children: [
        { label: "Rank tracking", planned: true }, { label: "Keyword Scout", planned: true }, { label: "Keyword harvesting", planned: true },
      ] },
      { label: "PPC rule set", icon: IconSliders, children: [
        { label: "Budget", planned: true }, { label: "Bid", planned: true }, { label: "Day parting", planned: true },
      ] },
      { label: "AMC", icon: IconCloud, planned: true },
      { label: "DSP", icon: IconMegaphone, planned: true },
    ],
  },
  {
    label: "Business",
    items: [
      { label: "P&L", icon: IconRupee, planned: true },
      { label: "Brand analytics", icon: IconBars, children: [
        { label: "Share of voice", planned: true }, { label: "Purchase share", planned: true },
      ] },
      { label: "NPD", icon: IconBulb, planned: true },
      { label: "LQS", icon: IconDoc, planned: true },
    ],
  },
];

function isActive(path: string, item: Item) {
  if (item.href === "/") return path === "/";
  if (item.match) return item.match.some((m) => path === m || path.startsWith(m + "/"));
  return item.href ? path === item.href : false;
}

function Sidebar() {
  const path = usePath();
  const { openDialog, navOpen, setNavOpen } = useApp();
  const [open, setOpen] = useState<Record<string, boolean>>({});

  useEffect(() => {
    NAV.forEach((g) => g.items.forEach((i) => {
      if (i.children && isActive(path, i)) setOpen((o) => ({ ...o, [i.label]: true }));
    }));
    if (window.matchMedia("(max-width: 900px)").matches) setNavOpen(null);
  }, [path, setNavOpen]);

  return (
    <>
      <aside className={`sidebar ${navOpen === true ? "is-open" : ""}`} aria-label="Main navigation">
        <Link href="/" className="sidebar__brand" aria-label="AdKrux overview">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={logo.src} width={logo.width} height={logo.height} alt="AdKrux, ROI driven" className="logo" />
        </Link>
        <nav className="sidebar__nav">
          {NAV.map((g) => (
            <div key={g.label} className="nav-group">
              <p className="nav-group__label">{g.label}</p>
              <ul>
                {g.items.map((item) => {
                  const active = isActive(path, item);
                  const Icon = item.icon;
                  if (item.children) {
                    const expanded = !!open[item.label];
                    return (
                      <li key={item.label}>
                        <button type="button" className={`nav-item ${active ? "is-current-parent" : ""}`} aria-expanded={expanded}
                          onClick={() => setOpen((o) => ({ ...o, [item.label]: !expanded }))}>
                          <Icon /><span>{item.label}</span><IconChevron className={`nav-item__chev ${expanded ? "is-up" : ""}`} />
                        </button>
                        {expanded && (
                          <ul className="nav-sub">
                            {item.children.map((c) => (
                              <li key={c.label}>
                                {c.href ? (
                                  <Link href={c.href} className={`nav-sub__item ${path === c.href ? "is-active" : ""}`}
                                    aria-current={path === c.href ? "page" : undefined}>{c.label}</Link>
                                ) : (
                                  <button type="button" className="nav-sub__item is-planned" onClick={() => openDialog({ kind: "planned", name: c.label })}>
                                    {c.label}<span className="planned">Later</span>
                                  </button>
                                )}
                              </li>
                            ))}
                          </ul>
                        )}
                      </li>
                    );
                  }
                  if (item.planned) {
                    return (
                      <li key={item.label}>
                        <button type="button" className="nav-item is-planned" onClick={() => openDialog({ kind: "planned", name: item.label })}>
                          <Icon /><span>{item.label}</span><span className="planned">Later</span>
                        </button>
                      </li>
                    );
                  }
                  return (
                    <li key={item.label}>
                      <Link href={item.href!} className={`nav-item ${active ? "is-active" : ""}`} aria-current={active ? "page" : undefined}>
                        <Icon /><span>{item.label}</span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </nav>
      </aside>
      <div className={`scrim ${navOpen === true ? "is-open" : ""}`} onClick={() => setNavOpen(null)} aria-hidden="true" />
    </>
  );
}

function Topbar() {
  const path = usePath();
  const { channel, setChannel, drr, setDrr, openDialog, navOpen, setNavOpen } = useApp();
  const alerts = useStockAlerts();
  const channelLocked = path === "/channels/mapping";
  return (
    <header className="topbar">
      <button type="button" className="icon-btn" aria-label="Toggle menu" aria-expanded={navOpen ?? undefined} onClick={() => {
        const open = navOpen ?? !window.matchMedia("(max-width: 900px)").matches;
        setNavOpen(!open);
      }}><IconMenu /></button>
      <div className="topbar__brand">
        <strong>{WORKSPACE.brand}</strong>
        <span className="tag">Demo data</span>
      </div>
      <label className="select select--quiet">
        <span className="sr-only">Channel</span>
        <select aria-label="Channel" value={channel ?? ""} disabled={channelLocked}
          onChange={(e) => setChannel(e.target.value === "" ? null : Number(e.target.value))}>
          <option value="">All channels</option>
          {CHANNELS.map((c, i) => <option key={c} value={i}>{c}</option>)}
        </select>
        <IconChevron />
      </label>
      <div className="topbar__end">
        <div className="seg" role="group" aria-label="Figures">
          <button type="button" aria-pressed={!drr} onClick={() => setDrr(false)} title="Totals for the period">Actual</button>
          <button type="button" aria-pressed={drr} onClick={() => setDrr(true)} title="Daily run rate">DRR</button>
        </div>
        <span className="topbar__rule" aria-hidden="true" />
        <button type="button" className="icon-btn" aria-label="Metric guide" onClick={() => openDialog({ kind: "guide" })}><IconHelp /></button>
        <button type="button" className="icon-btn has-dot" aria-label={`Inventory alerts${alerts.length ? `, ${alerts.length} products low` : ""}`}
          onClick={() => openDialog({ kind: "alerts" })}>
          <IconBell />{alerts.length > 0 && <span className="dot" />}
        </button>
        <button type="button" className="avatar" aria-label="Workspace details" onClick={() => openDialog({ kind: "workspace" })}>{WORKSPACE.initials}</button>
      </div>
    </header>
  );
}

export function AppShell({ children }: { children: ReactNode }) {
  const { navOpen } = useApp();
  return (
    <div className={`shell ${navOpen === false ? "shell--collapsed" : ""}`}>
      <Sidebar />
      <div className="shell__main">
        <Topbar />
        <main className="main" id="main">
          {children}
          <footer className="footer">AdKrux OS, sample data through {fmtDay(LAST_DAY)}, in INR and IST</footer>
        </main>
      </div>
      <Dialogs />
    </div>
  );
}
