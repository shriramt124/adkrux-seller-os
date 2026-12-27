// UI icons come from Lucide (lucide.dev), one consistent outline set.
// They keep the names the rest of the app already uses.
import type { SVGProps } from "react";
import {
  ArrowDownRight, ArrowUpRight, Bell, Calendar, ChartColumn, ChartPie, ChevronDown, ChevronLeft, ChevronRight,
  ChevronsUpDown, CircleHelp, Cloud, Download, FileText, House, IndianRupee, KeyRound, Lightbulb, ListFilter,
  Megaphone, Menu, MessageSquareText, Package, Percent, Search, ShoppingBag, SlidersHorizontal, Store, TrendingUp, X,
  type LucideIcon,
} from "lucide-react";

type P = Omit<SVGProps<SVGSVGElement>, "ref">;

function make(I: LucideIcon, size = 18, strokeWidth = 1.75) {
  const C = (p: P) => <I size={size} strokeWidth={strokeWidth} aria-hidden="true" {...p} />;
  C.displayName = `Icon(${I.displayName ?? "lucide"})`;
  return C;
}

export const IconHome = make(House);
export const IconTrend = make(TrendingUp);
export const IconStore = make(Store);
export const IconBox = make(Package);
export const IconChat = make(MessageSquareText);
export const IconPie = make(ChartPie);
export const IconKey = make(KeyRound);
export const IconSliders = make(SlidersHorizontal);
export const IconCloud = make(Cloud);
export const IconMegaphone = make(Megaphone);
export const IconRupee = make(IndianRupee);
export const IconBars = make(ChartColumn);
export const IconBulb = make(Lightbulb);
export const IconDoc = make(FileText);
export const IconChevron = make(ChevronDown);
export const IconChevronLeft = make(ChevronLeft);
export const IconChevronRight = make(ChevronRight);
export const IconMenu = make(Menu);
export const IconHelp = make(CircleHelp);
export const IconBell = make(Bell);
export const IconCalendar = make(Calendar);
export const IconFilter = make(ListFilter);
export const IconDownload = make(Download);
export const IconSearch = make(Search);
export const IconClose = make(X);
export const IconBag = make(ShoppingBag);
export const IconPercent = make(Percent);
export const IconSort = make(ChevronsUpDown, 12, 2);
export const IconArrowUp = make(ArrowUpRight, 12, 2.25);
export const IconArrowDown = make(ArrowDownRight, 12, 2.25);
