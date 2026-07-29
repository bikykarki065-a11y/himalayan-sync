import { useEffect } from "react";
import { useLocation } from "react-router-dom";

const ScrollToTop = () => {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    if (hash) {
      // Wait one tick so the new page mounts before scrolling.
      const id = hash.replace("#", "");
      const scroll = () => {
        const el = document.getElementById(id);
        if (el) {
          el.scrollIntoView({ behavior: "smooth", block: "start" });
          // Focus the first input inside (e.g. newsletter email field).
          const input = el.querySelector<HTMLInputElement>(
            'input[type="email"], input:not([type="hidden"])',
          );
          if (input) setTimeout(() => input.focus(), 600);
        } else {
          window.scrollTo(0, 0);
        }
      };
      setTimeout(scroll, 50);
      return;
    }
    window.scrollTo(0, 0);
  }, [pathname, hash]);

  return null;
};

export default ScrollToTop;
