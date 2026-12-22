import { useEffect } from "react";

// Sets the page title and tells search engines NOT to list admin pages.
export function useAdminPageMeta(title) {
  useEffect(() => {
    const previousTitle = document.title;
    document.title = `${title} | Admin`;

    const meta = document.createElement("meta");
    meta.name = "robots";
    meta.content = "noindex, nofollow";
    document.head.appendChild(meta);

    return () => {
      document.title = previousTitle;
      meta.remove();
    };
  }, [title]);
}
