
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "@/contexts/auth/AuthProvider";
import ScrollToTop from "./components/ScrollToTop";
import CookieConsent from "./components/CookieConsent";

// Import pages
import Index from "./pages/Index";
import SignIn from "./pages/SignIn";
import SignUp from "./pages/SignUp";
import LawyerSignIn from "./pages/LawyerSignIn";
import LawyerSignUp from "./pages/LawyerSignUp";
import Account from "./pages/Account";
import SearchPage from "./pages/SearchPage";
import FindLawyers from "./pages/FindLawyers";
import PracticeAreas from "./pages/PracticeAreas";
import PracticeAreaDetail from "./pages/PracticeAreaDetail";
import LawyerProfile from "./pages/LawyerProfile";
import ClientDashboard from "./pages/ClientDashboard";
import CreateCase from "./pages/CreateCase";
import LawyerNewCase from "./pages/LawyerNewCase";
import CaseDetail from "./pages/CaseDetail";
import CaseMessages from "./pages/CaseMessages";
import Messages from "./pages/Messages";

import LawyerDashboard from "./pages/LawyerDashboard";
import AdminDashboard from "./pages/AdminDashboard";
import AdminUsers from "./pages/AdminUsers";
import BioDataExtraction from "./pages/BioDataExtraction";
import BatchPhotoExtraction from "./pages/BatchPhotoExtraction";
import PhotoExtractionTest from "./pages/PhotoExtractionTest";
import TestPhotoExtraction from "./pages/TestPhotoExtraction";
import LawyerResources from "./pages/LawyerResources";
import LegalAdvice from "./pages/LegalAdvice";
import ContactUs from "./pages/ContactUs";
import AboutUs from "./pages/AboutUs";
import FAQ from "./pages/FAQ";
import Privacy from "./pages/Privacy";
import Terms from "./pages/Terms";
import Cookies from "./pages/Cookies";
import Careers from "./pages/Careers";
import Disclaimer from "./pages/Disclaimer";
import EditorialPolicy from "./pages/EditorialPolicy";
import AdvertisingPolicy from "./pages/AdvertisingPolicy";
import Sitemap from "./pages/Sitemap";
import Blog from "./pages/Blog";
import BlogPost from "./pages/BlogPost";
import NotFound from "./pages/NotFound";
import { AdsManagement } from "@/components/admin/AdsManagement";
import LawyerAdminFeatureStatus from "./pages/admin/LawyerAdminFeatureStatus";
import LawyerAdminDebug from "./pages/admin/LawyerAdminDebug";
import LawyerAdminTestCases from "./pages/admin/LawyerAdminTestCases";
import LawyerAdminTestAppointments from "./pages/admin/LawyerAdminTestAppointments";
import LawyerAdminPlatformHealth from "./pages/admin/LawyerAdminPlatformHealth";
import LawyerManagement from "./pages/admin/LawyerManagement";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 5 * 60 * 1000,
      retry: 1,
    },
  },
});

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <AuthProvider>
            <ScrollToTop />
            <CookieConsent />
            <Routes>
              <Route path="/" element={<Index />} />
              <Route path="/sign-in" element={<SignIn />} />
              <Route path="/sign-up" element={<SignUp />} />
              <Route path="/lawyer-sign-in" element={<LawyerSignIn />} />
              <Route path="/lawyers-sign-in" element={<LawyerSignIn />} />
              <Route path="/lawyer-signup" element={<LawyerSignUp />} />
              <Route path="/account" element={<Account />} />
              <Route path="/search" element={<SearchPage />} />
              <Route path="/find-lawyers" element={<FindLawyers />} />
              <Route path="/practice-areas" element={<PracticeAreas />} />
              <Route path="/practice-areas/:slug" element={<PracticeAreaDetail />} />
              <Route path="/lawyers/:lawyerId" element={<LawyerProfile />} />
              <Route path="/client-dashboard" element={<ClientDashboard />} />
              <Route path="/create-case" element={<CreateCase />} />
              <Route path="/case/:id" element={<CaseDetail />} />
              <Route path="/case/:id/messages" element={<CaseMessages />} />
              <Route path="/messages" element={<Messages />} />
              
              <Route path="/lawyer-dashboard" element={<LawyerDashboard />} />
              <Route path="/lawyer/cases/new" element={<LawyerNewCase />} />
              <Route path="/lawyer-dashboard/admin/feature-status" element={<LawyerAdminFeatureStatus />} />
              <Route path="/lawyer-dashboard/admin/debug" element={<LawyerAdminDebug />} />
              <Route path="/lawyer-dashboard/admin/test-cases" element={<LawyerAdminTestCases />} />
              <Route path="/lawyer-dashboard/admin/test-appointments" element={<LawyerAdminTestAppointments />} />
              <Route path="/lawyer-dashboard/admin/platform-health" element={<LawyerAdminPlatformHealth />} />
              <Route path="/admin-dashboard" element={<AdminDashboard />} />
              <Route path="/admin-users" element={<AdminUsers />} />
              <Route path="/admin/lawyer-management" element={<LawyerManagement />} />
              <Route path="/admin/ads" element={<AdsManagement />} />
              <Route path="/bio-data-extraction" element={<BioDataExtraction />} />
              <Route path="/batch-photo-extraction" element={<BatchPhotoExtraction />} />
              <Route path="/photo-extraction-test" element={<PhotoExtractionTest />} />
              <Route path="/test-photo-extraction" element={<TestPhotoExtraction />} />
              <Route path="/lawyer-resources" element={<LawyerResources />} />
              <Route path="/legal-advice" element={<LegalAdvice />} />
              <Route path="/contact-us" element={<ContactUs />} />
              <Route path="/about-us" element={<AboutUs />} />
              <Route path="/faq" element={<FAQ />} />
              <Route path="/privacy" element={<Privacy />} />
              <Route path="/terms" element={<Terms />} />
              <Route path="/cookies" element={<Cookies />} />
              <Route path="/careers" element={<Careers />} />
              <Route path="/disclaimer" element={<Disclaimer />} />
              <Route path="/editorial-policy" element={<EditorialPolicy />} />
              <Route path="/advertising-policy" element={<AdvertisingPolicy />} />
              <Route path="/sitemap" element={<Sitemap />} />
              <Route path="/blog" element={<Blog />} />
              <Route path="/blog/:slug" element={<BlogPost />} />
              <Route path="*" element={<NotFound />} />
            </Routes>
          </AuthProvider>
        </BrowserRouter>
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
