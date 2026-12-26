"use client";

import { BookOpenIcon, TrayIcon } from "@phosphor-icons/react";
import Link from "next/link";
import { usePathname } from "next/navigation";

const entries = [
  { href: "/", label: "Sources", Icon: TrayIcon },
  { href: "/skills", label: "Skills", Icon: BookOpenIcon },
];

// La barre : en bas sur téléphone, en colonne à gauche à partir de 1 024 px.
export function Dock() {
  const pathname = usePathname();

  return (
    <nav
      aria-label="Navigation principale"
      className="glass-dock dock-position fixed z-10 mx-auto flex max-w-sm gap-2 rounded-dock p-2 lg:top-4 lg:right-auto lg:bottom-4 lg:mx-0 lg:w-48 lg:flex-col"
    >
      {entries.map(({ href, label, Icon }) => {
        const current = pathname === href;
        return (
          <Link
            key={href}
            href={href}
            aria-current={current ? "page" : undefined}
            className={`flex h-12 flex-1 items-center justify-center gap-2 rounded-dock-item border font-semibold lg:flex-none lg:justify-start lg:px-3 ${current ? "border-control-border bg-foreground/15" : "border-transparent"}`}
          >
            <Icon size={24} aria-hidden />
            {label}
          </Link>
        );
      })}
    </nav>
  );
}
