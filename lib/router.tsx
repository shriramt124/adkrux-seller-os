"use client";

// Routing that works two ways. The normal build uses Next.js routes (/products, /channels/sku …).
// The static preview build (NEXT_PUBLIC_HASH_ROUTER=1) is one page that switches screens on
// location.hash (#overview, #products …), the same hashes the original prototype used.
import NextLink from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";

export const HASH_ROUTER = process.env.NEXT_PUBLIC_HASH_ROUTER === "1";

const PATH_TO_HASH: Record<string, string> = {
  "/": "overview",
  "/products": "products",
  "/categories": "categories",
  "/daily": "daily",
  "/pareto": "pareto",
  "/channels": "channels",
  "/channels/sku": "sku",
  "/channels/mapping": "mapping",
  "/inventory": "inventory",
};
const HASH_TO_PATH = Object.fromEntries(Object.entries(PATH_TO_HASH).map(([p, h]) => [h, p]));

function hashPath(): string {
  if (typeof window === "undefined") return "/";
  return HASH_TO_PATH[window.location.hash.replace(/^#/, "")] ?? "/";
}

function useHashPath(): string {
  const [path, setPath] = useState("/");
  useEffect(() => {
    const on = () => {
      setPath(hashPath());
      window.scrollTo(0, 0);
    };
    setPath(hashPath());
    window.addEventListener("hashchange", on);
    return () => window.removeEventListener("hashchange", on);
  }, []);
  return path;
}

/** Current screen as a route path ("/", "/products", "/channels/sku" …). */
export function usePath(): string {
  // HASH_ROUTER is a build-time constant, so the hook order never changes at runtime.
  /* eslint-disable react-hooks/rules-of-hooks */
  if (HASH_ROUTER) return useHashPath();
  return usePathname();
  /* eslint-enable react-hooks/rules-of-hooks */
}

export function useNavigate(): (path: string) => void {
  /* eslint-disable react-hooks/rules-of-hooks */
  if (HASH_ROUTER) return (path: string) => { window.location.hash = PATH_TO_HASH[path] ?? "overview"; };
  const router = useRouter();
  return (path: string) => router.push(path);
  /* eslint-enable react-hooks/rules-of-hooks */
}

export function AppLink({ href, className, children, ...rest }: { href: string; className?: string; children: ReactNode; "aria-label"?: string; "aria-current"?: "page" }) {
  if (HASH_ROUTER) return <a href={`#${PATH_TO_HASH[href] ?? "overview"}`} className={className} {...rest}>{children}</a>;
  return <NextLink href={href} className={className} {...rest}>{children}</NextLink>;
}
