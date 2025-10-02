import { lazy, Suspense } from "react";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "@/contexts/auth/AuthProvider";
import ScrollToTop from "./components/ScrollToTop";
import CookieConsent from "./components/CookieConsent";

// Eager load critical pages for first paint
import Index from "./pages/Index";
import SignIn from "./pages/SignIn";
import SignUp from "./pages/SignUp";
import LawyerSignIn from "./pages/LawyerSignIn";
import NotFound from "./pages/NotFound";

// Lazy load secondary pages for code splitting
const LawyerSignUp = lazy(() => import("./pages/LawyerSignUp"));
const Account = lazy(() => import("./pages/Account"));
const SearchPage = lazy(() => import("./pages/SearchPage"));
const FindLawyers = lazy(() => import("./pages/FindLawyers"));
const PracticeAreas = lazy(() => import("./pages/PracticeAreas"));
const PracticeAreaDetail = lazy(() => import("./pages/PracticeAreaDetail"));
const LawyerProfile = lazy(() => import("./pages/LawyerProfile"));
const ClientDashboard = lazy(() => import("./pages/ClientDashboard"));
const CreateCase = lazy(() => import("./pages/CreateCase"));
const LawyerNewCase = lazy(() => import("./pages/LawyerNewCase"));
const CaseDetail = lazy(() => import("./pages/CaseDetail"));
const CaseMessages = lazy(() => import("./pages/CaseMessages"));
const Messages = lazy(() => import("./pages/Messages"));
const Appointments = lazy(() => import("./pages/Appointments"));
const LawyerDashboard = lazy(() => import("./pages/LawyerDashboard"));
const LawyerResources = lazy(() => import("./pages/LawyerResources"));
const LegalAdvice = lazy(() => import("./pages/LegalAdvice"));
const ContactUs = lazy(() => import("./pages/ContactUs"));
const AboutUs = lazy(() => import("./pages/AboutUs"));
const FAQ = lazy(() => import("./pages/FAQ"));
const Privacy = lazy(() => import("./pages/Privacy"));
const Terms = lazy(() => import("./pages/Terms"));
const Cookies = lazy(() => import("./pages/Cookies"));
const Careers = lazy(() => import("./pages/Careers"));
const Disclaimer = lazy(() => import("./pages/Disclaimer"));
const EditorialPolicy = lazy(() => import("./pages/EditorialPolicy"));
const AdvertisingPolicy = lazy(() => import("./pages/AdvertisingPolicy"));
const Sitemap = lazy(() => import("./pages/Sitemap"));
const Blog = lazy(() => import("./pages/Blog"));
const BlogPost = lazy(() => import("./pages/BlogPost"));

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 5 * 60 * 1000,
      retry: 1,
    },
  },
});

// Loading fallback component for lazy-loaded routes
const PageLoader = () => (
  <div className="flex items-center justify-center min-h-screen">
    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
  </div>
);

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
            <Suspense fallback={<PageLoader />}>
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
              <Route path="/appointments" element={<Appointments />} />
              
              <Route path="/lawyer-dashboard" element={<LawyerDashboard />} />
              <Route path="/lawyer/cases/new" element={<LawyerNewCase />} />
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
            </Suspense>
          </AuthProvider>
        </BrowserRouter>
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
