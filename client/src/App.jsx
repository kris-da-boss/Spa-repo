import { Routes, Route, Link } from "react-router-dom";
import Home from "./pages/Home.jsx";
import Services from "./pages/Services.jsx";
import Booking from "./pages/Booking.jsx";
import Contact from "./pages/Contact.jsx";
import NotFound from "./pages/NotFound.jsx";

function App() {
  return (
    <div className="min-h-screen">
      {/* Temporary navigation so we can test routing. Task 6 replaces it with the real navbar. */}
      <nav className="flex flex-wrap justify-center gap-6 bg-beige px-6 py-4 text-sm font-medium">
        <Link to="/">Home</Link>
        <Link to="/services">Services</Link>
        <Link to="/booking">Book</Link>
        <Link to="/contact">Contact</Link>
      </nav>

      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/services" element={<Services />} />
        <Route path="/booking" element={<Booking />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </div>
  );
}

export default App;
