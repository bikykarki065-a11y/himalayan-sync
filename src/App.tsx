import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import Index from "./pages/Index.tsx";
import Treks from "./pages/Treks.tsx";
import TrekDetail from "./pages/TrekDetail.tsx";
import PeakClimbing from "./pages/PeakClimbing.tsx";
import CulturalTours from "./pages/CulturalTours.tsx";
import Destinations from "./pages/Destinations.tsx";
import About from "./pages/About.tsx";
import Contact from "./pages/Contact.tsx";
import AdminLogin from "./pages/AdminLogin.tsx";
import AdminInventory from "./pages/AdminInventory.tsx";
import AdminAddTrip from "./pages/AdminAddTrip.tsx";
import AdminGallery from "./pages/AdminGallery.tsx";
import AdminDestinations from "./pages/AdminDestinations.tsx";
import AdminStaff from "./pages/AdminStaff.tsx";
import AdminSettings from "./pages/AdminSettings.tsx";
import AdminBookings from "./pages/AdminBookings.tsx";
import AdminPayments from "./pages/AdminPayments.tsx";
import AdminSubscribers from "./pages/AdminSubscribers.tsx";
import AdminSocial from "./pages/AdminSocial.tsx";
import BookingSuccess from "./pages/BookingSuccess.tsx";
import BookingPage from "./pages/BookingPage.tsx";
import Checkout from "./pages/Checkout.tsx";
import PaymentPending from "./pages/PaymentPending.tsx";
import AdminTestimonials from "./pages/AdminTestimonials.tsx";
import AdminRepresentatives from "./pages/AdminRepresentatives.tsx";
import NotFound from "./pages/NotFound.tsx";
import DevPaymentTest from "./pages/DevPaymentTest.tsx";
import TripPage from "./pages/TripPage.tsx";
import RegionPage from "./pages/RegionPage.tsx";
import ResourcePage from "./pages/ResourcePage.tsx";
import CompanyPage from "./pages/CompanyPage.tsx";
import Gallery from "./pages/Gallery.tsx";
import BlogDetails from "./pages/BlogDetails.tsx";
import AdminBlogs from "./pages/AdminBlogs.tsx";
import Blog from "./pages/Blog.tsx";
import RegionTreks from "./pages/RegionTreks.tsx";
import TeamMember from "./pages/TeamMember.tsx";
import Sustainability from "./pages/Sustainability.tsx";
import Partners from "./pages/Partners.tsx";
import AffiliationsPage from "./pages/Affiliations.tsx";
import AdminAlpineGuides from "./pages/AdminAlpineGuides.tsx";
import Bhutan from "./pages/Bhutan.tsx";
import OurImpact from "./pages/OurImpact.tsx";
import OurImpactDetail from "./pages/OurImpactDetail.tsx";
import AdminImpact from "./pages/AdminImpact.tsx";
import AdminCustomizations from "./pages/AdminCustomizations.tsx";
import AdminCallbacks from "./pages/AdminCallbacks.tsx";
import AdminNotes from "./pages/AdminNotes.tsx";
import AdminTeam from "./pages/AdminTeam.tsx";
import LegalDocuments from "./pages/LegalDocuments.tsx";
import Awards from "./pages/Awards.tsx";
import Fleets from "./pages/Fleets.tsx";
import AdminVideoReviews from "./pages/AdminVideoReviews";
import VideoReviewsPage from "./pages/VideoReviewsPage";
import AdminCompanyPages from "./pages/AdminCompanyPages.tsx";
import PrivacyPolicy from "./pages/PrivacyPolicy.tsx";
import TermsAndConditions from "./pages/TermsAndConditions.tsx";
import LiabilityWaiver from "./pages/LiabilityWaiver.tsx";
import ScrollToTop from "./components/ScrollToTop";
import ErrorBoundary from "./components/ErrorBoundary";
import { CurrencyProvider } from "./contexts/CurrencyContext";
import { Navigate } from "react-router-dom";


const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <CurrencyProvider>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <ScrollToTop />
        <ErrorBoundary>
        <Routes>
          <Route path="/" element={<Index />} />
          <Route path="/treks" element={<Treks />} />
          <Route path="/treks/region/:region" element={<RegionTreks />} />
          <Route path="/treks/:slug" element={<TrekDetail />} />
          <Route path="/nepal/treks/:slug" element={<TrekDetail />} />
          <Route path="/nepal/:category/:slug" element={<TrekDetail />} />
          <Route path="/nepal/:slug" element={<TrekDetail />} />
          <Route path="/peak-climbing" element={<PeakClimbing />} />
          <Route path="/cultural-tours" element={<CulturalTours />} />
          <Route path="/destinations" element={<Destinations />} />
          <Route path="/destinations/nepal/everest-region" element={<Navigate to="/regions/everest" replace />} />
          <Route path="/resources/:slug" element={<ResourcePage />} />
          <Route path="/about" element={<About />} />
          <Route path="/team/:id" element={<TeamMember />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/gallery" element={<Gallery />} />
          <Route path="/sustainability" element={<Sustainability />} />
          <Route path="/sustainability-policy" element={<Sustainability />} />
          <Route path="/our-affiliations" element={<AffiliationsPage />} />
          <Route path="/affiliations" element={<AffiliationsPage />} />
          <Route path="/legal-documents" element={<LegalDocuments />} />
          <Route path="/company/legal-documents" element={<LegalDocuments />} />
          <Route path="/privacy-policy" element={<PrivacyPolicy />} />
          <Route path="/company/privacy-policy" element={<PrivacyPolicy />} />
          <Route path="/terms-and-conditions" element={<TermsAndConditions />} />
          <Route path="/company/terms-and-conditions" element={<TermsAndConditions />} />
          <Route path="/liability-waiver" element={<LiabilityWaiver />} />
          <Route path="/company/liability-waiver" element={<LiabilityWaiver />} />
          <Route path="/awards" element={<Awards />} />
          <Route path="/fleets" element={<Fleets />} />
          <Route path="/admin/company-pages" element={<AdminCompanyPages />} />

          <Route path="/partners" element={<Partners />} />
          <Route path="/bhutan" element={<Bhutan />} />
          <Route path="/bhutan/:category" element={<Bhutan />} />
          <Route path="/tibet" element={<Navigate to="/treks/region/tibet" replace />} />
          <Route path="/tibet/:category/:slug" element={<TrekDetail />} />
          <Route path="/tibet/:slug" element={<TrekDetail />} />
          <Route path="/india" element={<Navigate to="/treks/region/india" replace />} />
          <Route path="/india/:category/:slug" element={<TrekDetail />} />
          <Route path="/india/:slug" element={<TrekDetail />} />
          <Route path="/multi-country" element={<Navigate to="/treks" replace />} />
          <Route path="/multi-country/:slug" element={<TrekDetail />} />
          <Route path="/our-impact" element={<OurImpact />} />
          <Route path="/our-impact/:slug" element={<OurImpactDetail />} />
          <Route path="/blog" element={<Blog />} />
          <Route path="/blogs" element={<Blog />} />
          <Route path="/blog/:slug" element={<BlogDetails />} />
          <Route path="/admin/blogs" element={<AdminBlogs />} />
          <Route path="/booking-success" element={<BookingSuccess />} />
          <Route path="/payment-pending" element={<PaymentPending />} />
          <Route path="/book/:slug" element={<BookingPage />} />
          <Route path="/checkout/:slug" element={<Checkout />} />
          <Route path="/checkout" element={<Checkout />} />
          <Route path="/trips/:slug" element={<TripPage />} />
          <Route path="/regions/:slug" element={<RegionPage />} />
          <Route path="/company/video-reviews" element={<VideoReviewsPage />} />
          <Route path="/video-reviews" element={<VideoReviewsPage />} />
          <Route path="/company/:slug" element={<CompanyPage />} />
          <Route path="/admin" element={<Navigate to="/admin/inventory" replace />} />
          <Route path="/admin/login" element={<AdminLogin />} />
          <Route path="/admin/testimonials" element={<AdminTestimonials />} />
          <Route path="/admin/inventory" element={<AdminInventory />} />
          <Route path="/admin/add-trip" element={<AdminAddTrip />} />
          <Route path="/admin/gallery" element={<AdminGallery />} />
          <Route path="/admin/gallery/:adventureId" element={<AdminGallery />} />
          <Route path="/admin/destinations" element={<AdminDestinations />} />
          <Route path="/admin/staff" element={<AdminStaff />} />
          <Route path="/admin/settings" element={<AdminSettings />} />
          <Route path="/admin/bookings" element={<AdminBookings />} />
          <Route path="/admin/customizations" element={<AdminCustomizations />} />
          <Route path="/admin/callbacks" element={<AdminCallbacks />} />
          <Route path="/admin/payments" element={<AdminPayments />} />
          <Route path="/admin/subscribers" element={<AdminSubscribers />} />
          <Route path="/admin/social" element={<AdminSocial />} />
          <Route path="/admin/social-links" element={<AdminSocial />} />
          <Route path="/admin/team" element={<AdminTeam />} />
          <Route path="/admin/alpine-guides" element={<AdminTeam />} />
          <Route path="/admin/representatives" element={<AdminRepresentatives />} />
          <Route path="/admin/video-reviews" element={<AdminVideoReviews />} />
          <Route path="/admin/impact" element={<AdminImpact />} />
          <Route path="/admin/initiatives" element={<AdminImpact />} />
          <Route path="/admin/notes" element={<AdminNotes />} />
          {import.meta.env.DEV && (
            <Route path="/dev/payment-test" element={<DevPaymentTest />} />
          )}
          <Route path="*" element={<NotFound />} />
        </Routes>
        </ErrorBoundary>
      </BrowserRouter>
    </TooltipProvider>
    </CurrencyProvider>
  </QueryClientProvider>
);

export default App;
