"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { buttonClasses } from "@/lib/button-styles";

const TABS = [
  { href: "/admin", label: "Orders" },
  { href: "/admin/jerseys", label: "Jerseys" },
  { href: "/admin/upload", label: "Upload" },
  { href: "/admin/settings", label: "Settings" },
];

export function AdminTabs() {
  const pathname = usePathname();
  return (
    <div role="group" className="flex flex-wrap gap-1.5">
      {TABS.map((tab) => {
        const active = tab.href === "/admin" ? pathname === tab.href : pathname.startsWith(tab.href);
        return (
          <Link key={tab.href} href={tab.href} aria-current={active ? "page" : undefined} className={buttonClasses("secondary", { active })}>
            {tab.label}
          </Link>
        );
      })}
    </div>
  );
}
