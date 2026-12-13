import { History, LogOut, Package, Users } from "lucide-react";
import Link from "next/link";
import { signOutAction } from "@/lib/auth-actions";
import { can, ROLES } from "@/lib/roles";
import type { Member } from "@/lib/session";

export type Section = "items" | "history" | "people";

const LINK =
  "inline-flex min-h-10 items-center gap-1.5 whitespace-nowrap rounded px-2 text-sm font-semibold transition-colors sm:px-3";

export function Header({ member, current }: { member: Member; current: Section }) {
  const links = [
    { id: "items", href: "/", label: "Items", icon: Package },
    { id: "history", href: "/history", label: "History", icon: History },
    ...(can(member.role, "people") ? [{ id: "people", href: "/people", label: "People", icon: Users }] : []),
  ];

  return (
    <header className="border-b-[3px] border-red bg-white">
      <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-x-4 px-3 pt-2 sm:px-4">
        <Link href="/" className="flex items-center gap-2 py-1 sm:gap-3">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/logo.png" alt="Trail Life Troop TX-0521" width={388} height={120} className="h-10 w-auto sm:h-12" />
          <span className="border-l border-line pl-2 text-xs font-extrabold sm:pl-3 sm:text-sm tracking-wider text-brown-dark uppercase">Inventory</span>
        </Link>
        <p className="ml-auto text-right text-xs leading-tight text-muted">
          <span className="block font-bold text-brown-dark">{member.name}</span>
          {ROLES[member.role].label}
        </p>
        <nav aria-label="Main" className="flex w-full items-center gap-0.5 py-2 text-brown-dark sm:gap-1">
          {links.map(({ id, href, label, icon: Icon }) => (
            <Link
              key={id}
              href={href}
              aria-current={id === current ? "page" : undefined}
              className={`${LINK} ${id === current ? "bg-brown-dark text-white" : "hover:bg-cream hover:text-red"}`}
            >
              <Icon aria-hidden="true" className="size-4" />
              {label}
            </Link>
          ))}
          <form action={signOutAction} className="ml-auto">
            <button className={`${LINK} hover:bg-cream hover:text-red`}>
              <LogOut aria-hidden="true" className="size-4" />
              Sign Out
            </button>
          </form>
        </nav>
      </div>
    </header>
  );
}
