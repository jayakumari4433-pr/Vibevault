"use client";

import Link from "next/link";
import { useState } from "react";
import { usePathname } from "next/navigation";
import { Logo } from "./Logo";
import { Icon } from "./icons";
import { useCart } from "@/lib/cart";
import { useWishlist } from "@/lib/wishlist";
import { useAuth } from "@/lib/auth";
import { ThemeSwitcher } from "./ThemeSwitcher";
import { SearchBox } from "./SearchBox";

const links = [
  { href: "/", label: "The Box" },
  { href: "/category/mystery", label: "Shop" },
  { href: "/blog", label: "Journal" },
  { href: "/reviews", label: "Reviews" },
  { href: "/contact", label: "Contact" },
  { href: "/about", label: "About" },
];

export function Navbar() {
  const { count, ready, openCart } = useCart();
  const { count: wishCount, ready: wishReady } = useWishlist();
  const { user } = useAuth();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 border-b border-line bg-sand/85 backdrop-blur-xl">
      <nav className="vv-container flex h-16 items-center justify-between">
        <Link href="/" aria-label="Clue & Charm home" className="shrink-0">
          <Logo />
        </Link>

        <div className="hidden shrink-0 items-center gap-0.5 md:flex">
          {links.map((l) => {
            const active = pathname === l.href;
            return (
              <Link
                key={l.href}
                href={l.href}
                className={`whitespace-nowrap rounded-full px-3 py-2 text-sm font-medium transition-colors ${
                  active ? "text-ink" : "text-stone hover:text-ink"
                }`}
              >
                {l.label}
              </Link>
            );
          })}
        </div>

        <div className="flex shrink-0 items-center gap-2 sm:gap-2.5">
          {/* search — live dropdown on desktop, icon link on mobile */}
          <SearchBox />
          <Link href="/search" className="rounded-full border border-line bg-paper p-2.5 text-ink hover:bg-cream lg:hidden" aria-label="Search">
            <Icon.search />
          </Link>
          {/* theme dots — desktop only (in the mobile menu otherwise) */}
          <div className="hidden lg:block">
            <ThemeSwitcher />
          </div>
          <Link
            href={user ? "/account" : "/login"}
            className="hidden whitespace-nowrap rounded-full border border-line bg-paper px-3.5 py-2 text-sm font-medium text-ink hover:bg-cream sm:inline-flex"
          >
            {user ? `Hi, ${user.name.split(" ")[0]}` : "Log in"}
          </Link>
          <Link
            href="/wishlist"
            className="relative rounded-full border border-line bg-paper p-2.5 text-ink transition-colors hover:bg-cream hover:text-clay"
            aria-label={`Wishlist${wishReady && wishCount ? `, ${wishCount} saved` : ""}`}
          >
            <Icon.heart fill="none" />
            {wishReady && wishCount > 0 && (
              <span className="absolute -right-1 -top-1 grid h-5 min-w-5 place-items-center rounded-full bg-clay px-1 text-[11px] font-bold text-white">
                {wishCount}
              </span>
            )}
          </Link>
          <button
            type="button"
            onClick={openCart}
            className="relative rounded-full border border-line bg-paper p-2.5 text-ink transition-colors hover:bg-cream"
            aria-label={`Cart${ready && count ? `, ${count} items` : ""}`}
          >
            <Icon.cart />
            {ready && count > 0 && (
              <span className="absolute -right-1 -top-1 grid h-5 min-w-5 place-items-center rounded-full bg-clay px-1 text-[11px] font-bold text-white">
                {count}
              </span>
            )}
          </button>
          <button
            className="rounded-full border border-line bg-paper p-2.5 text-ink md:hidden"
            onClick={() => setOpen((v) => !v)}
            aria-label="Menu"
            aria-expanded={open}
          >
            {open ? <Icon.close /> : <Icon.menu />}
          </button>
        </div>
      </nav>

      {open && (
        <div className="border-t border-line bg-sand md:hidden">
          <div className="vv-container flex flex-col py-3">
            {links.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                onClick={() => setOpen(false)}
                className="rounded-lg px-3 py-3 text-sm font-medium text-stone hover:bg-cream hover:text-ink"
              >
                {l.label}
              </Link>
            ))}
            <Link
              href={user ? "/account" : "/login"}
              onClick={() => setOpen(false)}
              className="btn btn-ghost mt-2"
            >
              {user ? "My account" : "Log in / Sign up"}
            </Link>
            <div className="mt-3 flex items-center justify-between border-t border-line px-3 pt-3">
              <span className="text-sm font-medium text-stone">Theme</span>
              <ThemeSwitcher />
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
