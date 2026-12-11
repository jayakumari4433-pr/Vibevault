"use client";

import { useEffect, useState } from "react";
import { Icon } from "./icons";

export function ScrollToTop() {
  const [show, setShow] = useState(false);

  useEffect(() => {
    const onScroll = () => setShow(window.scrollY > 400);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <button
      type="button"
      onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
      aria-label="Back to top"
      className={`fixed bottom-6 left-6 z-40 grid h-12 w-12 place-items-center rounded-full text-white shadow-[var(--shadow-lift)] transition-all duration-300 hover:-translate-y-0.5 ${
        show ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-4 opacity-0"
      }`}
      style={{ background: "linear-gradient(135deg, var(--color-clay), var(--color-clay-deep))" }}
    >
      <Icon.arrow className="-rotate-90" width={20} height={20} />
    </button>
  );
}
