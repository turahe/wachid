"use client";

import { useEffect } from "react";
import PortfolioWorld from "../sections/PortfolioWorld";
import { keepWorldHash } from "../world/keepWorldHash";

export default function HomeWorld() {
  useEffect(() => {
    delete document.documentElement.dataset.blog;
    keepWorldHash();
    const sync = () => keepWorldHash();
    window.addEventListener("hashchange", sync);
    window.addEventListener("popstate", sync);
    return () => {
      window.removeEventListener("hashchange", sync);
      window.removeEventListener("popstate", sync);
    };
  }, []);

  return <PortfolioWorld />;
}
