import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import "./index.css";
import App from "./App.jsx";
import { ServicesProvider } from "./context/ServicesContext.jsx";
import { AdminAuthProvider } from "./context/AdminAuthContext.jsx";

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <BrowserRouter>
      {/* Fetches the treatments once, as soon as the site opens */}
      <ServicesProvider>
        <AdminAuthProvider>
          <App />
        </AdminAuthProvider>
      </ServicesProvider>
    </BrowserRouter>
  </StrictMode>
);
