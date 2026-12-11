import { useEffect } from "react";
import { useLocation } from "react-router-dom";

// Jumps back to the top of the page whenever the URL changes.
// It renders nothing; it only runs this side effect.
function ScrollToTop() {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return null;
}

export default ScrollToTop;
