"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { CURRENT_AGENT } from "@/lib/constants";

const items = [
  { href: "/inbox", label: "Queue" },
  { href: "/", label: "Dashboard" },
  { href: "/kb", label: "Knowledge base" },
];

function isCurrent(pathname: string, href: string): boolean {
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function Sidebar() {
  const pathname = usePathname();

  const links = items.map((item) => {
    const current = isCurrent(pathname, item.href);
    return (
      <Link
        key={item.href}
        href={item.href}
        aria-current={current ? "page" : undefined}
        className={`block rounded-md px-3 py-2 text-sm ${
          current ? "bg-navy-2 text-white" : "text-slate-200 hover:bg-navy-2/70"
        }`}
      >
        {item.label}
      </Link>
    );
  });

  return (
    <>
      <header className="flex items-center justify-between gap-4 border-b border-navy-2 bg-navy px-4 py-3 text-white md:hidden">
        <div>
          <div className="text-sm font-semibold tracking-tight">Support Copilot</div>
          <div className="text-xs text-slate-300">VitaLink desk</div>
        </div>
        <nav className="flex gap-1">{links}</nav>
      </header>
      <aside className="hidden h-full w-56 shrink-0 flex-col bg-navy text-white md:flex">
        <div className="border-b border-navy-2 px-4 py-5">
          <div className="text-xs uppercase tracking-wider text-teal-100/80">VitaLink</div>
          <div className="mt-1 text-lg font-semibold tracking-tight">Support Copilot</div>
        </div>
        <nav className="flex flex-col gap-1 px-3 py-4">{links}</nav>
        <div className="mt-auto shrink-0 border-t border-navy-2 px-4 py-4 text-xs leading-5 text-slate-300">
          <div className="font-medium text-white">{CURRENT_AGENT}</div>
          <div>L1 application support</div>
        </div>
      </aside>
    </>
  );
}
