"use client";

import { HASH_ROUTER } from "@/lib/router.tsx";
import { OverviewScreen } from "@/components/screens/Overview";
import { HashScreens } from "@/components/screens/HashScreens";

export default function Home() {
  return HASH_ROUTER ? <HashScreens /> : <OverviewScreen />;
}
