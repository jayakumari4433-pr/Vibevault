"use client";

import Link from "next/link";
import { useAuth } from "@/lib/auth";

/** Footer link that shows "My account" when logged in, else "Log in / Sign up". */
export function FooterAccountLink() {
  const { user, ready } = useAuth();
  const href = user ? "/account" : "/login";
  const label = !ready ? "Account" : user ? "My account" : "Log in / Sign up";
  return (
    <li>
      <Link href={href} className="text-sm text-stone transition-colors hover:text-ink">
        {label}
      </Link>
    </li>
  );
}
