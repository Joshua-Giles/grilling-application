"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, Beef, Thermometer, BookOpen, Settings as Cog } from "lucide-react";
import { cn } from "@/lib/utils";

const items = [
  { href: "/", label: "Home", icon: Home },
  { href: "/cuts", label: "Cuts", icon: Beef },
  { href: "/temps", label: "Temps", icon: Thermometer },
  { href: "/journal", label: "Journal", icon: BookOpen },
  { href: "/settings", label: "Settings", icon: Cog },
];

export function BottomNav() {
  const pathname = usePathname();
  return (
    <nav className="fixed bottom-0 inset-x-0 z-30 bg-coal-900/95 backdrop-blur border-t border-coal-700">
      <ul className="flex items-stretch justify-between max-w-2xl mx-auto">
        {items.map((it) => {
          const Icon = it.icon;
          const active =
            it.href === "/" ? pathname === "/" : pathname?.startsWith(it.href);
          return (
            <li key={it.href} className="flex-1">
              <Link
                href={it.href}
                className={cn(
                  "flex flex-col items-center justify-center gap-1 py-2 px-1 min-h-[64px] text-xs font-medium",
                  active ? "text-ember-400" : "text-coal-500 hover:text-white"
                )}
              >
                <Icon size={22} strokeWidth={active ? 2.5 : 2} />
                <span>{it.label}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
