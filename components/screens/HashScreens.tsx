"use client";

import { usePath } from "@/lib/router.tsx";
import { OverviewScreen } from "./Overview";
import ProductsPage from "@/app/products/page";
import CategoriesPage from "@/app/categories/page";
import DailyPage from "@/app/daily/page";
import ParetoPage from "@/app/pareto/page";
import ChannelsByDate from "@/app/channels/page";
import ChannelsBySku from "@/app/channels/sku/page";
import MappingPage from "@/app/channels/mapping/page";
import InventoryPage from "@/app/inventory/page";

const SCREENS: Record<string, () => React.ReactNode> = {
  "/": OverviewScreen,
  "/products": ProductsPage,
  "/categories": CategoriesPage,
  "/daily": DailyPage,
  "/pareto": ParetoPage,
  "/channels": ChannelsByDate,
  "/channels/sku": ChannelsBySku,
  "/channels/mapping": MappingPage,
  "/inventory": InventoryPage,
};

/** Single-page preview: picks the screen from the URL hash. */
export function HashScreens() {
  const path = usePath();
  const Screen = SCREENS[path] ?? OverviewScreen;
  return <Screen key={path} />;
}
