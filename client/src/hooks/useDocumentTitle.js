import { useEffect } from "react";
import { business } from "../config/business.js";

// Sets the text shown in the browser tab (and in search results) for a page.
//   useDocumentTitle("Services")  ->  "Services | Serenity Wellness and Relaxation"
export function useDocumentTitle(title) {
  useEffect(() => {
    document.title = title
      ? `${title} | ${business.name}`
      : `${business.name} | Spa in Abuja`;
  }, [title]);
}
