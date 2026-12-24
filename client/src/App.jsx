import { Routes, Route, Navigate } from "react-router-dom";
import ScrollToTop from "./components/ScrollToTop.jsx";
import PublicLayout from "./components/PublicLayout.jsx";
import RequireAdmin from "./components/admin/RequireAdmin.jsx";
import AdminLayout from "./components/admin/AdminLayout.jsx";
import Home from "./pages/Home.jsx";
import Services from "./pages/Services.jsx";
import ServiceDetails from "./pages/ServiceDetails.jsx";
import Booking from "./pages/Booking.jsx";
import BookingConfirmation from "./pages/BookingConfirmation.jsx";
import ManageBooking from "./pages/ManageBooking.jsx";
import Contact from "./pages/Contact.jsx";
import NotFound from "./pages/NotFound.jsx";
import AdminLogin from "./pages/admin/AdminLogin.jsx";
import AdminDashboard from "./pages/admin/AdminDashboard.jsx";
import AdminAppointments from "./pages/admin/AdminAppointments.jsx";
import AdminServices from "./pages/admin/AdminServices.jsx";
import AdminServiceEdit from "./pages/admin/AdminServiceEdit.jsx";
import AdminSettings from "./pages/admin/AdminSettings.jsx";
import AdminCalendar from "./pages/admin/AdminCalendar.jsx";
import AdminMedia from "./pages/admin/AdminMedia.jsx";
import AdminMediaEdit from "./pages/admin/AdminMediaEdit.jsx";

function App() {
  return (
    <>
      <ScrollToTop />
      <Routes>
        {/* Public website: has the navbar and footer */}
        <Route element={<PublicLayout />}>
          <Route path="/" element={<Home />} />
          <Route path="/services" element={<Services />} />
          <Route path="/services/:slug" element={<ServiceDetails />} />
          <Route path="/booking" element={<Booking />} />
          <Route path="/booking/confirmation" element={<BookingConfirmation />} />
          <Route path="/manage-booking" element={<ManageBooking />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="*" element={<NotFound />} />
        </Route>

        {/* Admin: its own pages, no public navbar or footer */}
        <Route path="/admin/login" element={<AdminLogin />} />
        <Route path="/admin" element={<RequireAdmin />}>
          <Route element={<AdminLayout />}>
            <Route index element={<AdminDashboard />} />
            <Route path="calendar" element={<AdminCalendar />} />
            <Route path="appointments" element={<AdminAppointments />} />
            <Route path="services" element={<AdminServices />} />
            <Route path="services/new" element={<AdminServiceEdit />} />
            <Route path="services/:id" element={<AdminServiceEdit />} />
            <Route path="media" element={<AdminMedia />} />
            <Route path="media/new" element={<AdminMediaEdit />} />
            <Route path="media/:id" element={<AdminMediaEdit />} />
            <Route path="settings" element={<AdminSettings />} />
            <Route path="*" element={<Navigate to="/admin" replace />} />
          </Route>
        </Route>
      </Routes>
    </>
  );
}

export default App;
