import { Outlet } from "react-router-dom";
import Navbar from "./Navbar.jsx";
import Footer from "./Footer.jsx";

// The frame around every public page: navbar on top, footer at the bottom.
// <Outlet /> is where the current page appears.
function PublicLayout() {
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      {/* flex-1 makes this area grow, pushing the footer to the bottom */}
      <div className="flex-1">
        <Outlet />
      </div>
      <Footer />
    </div>
  );
}

export default PublicLayout;
