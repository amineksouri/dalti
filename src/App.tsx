import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import "@/i18n";
import CloudSync from "@/components/CloudSync";
import AccessGuard, { CustomerOnly } from "@/components/AccessGuard";
import ForgotPassword from "./pages/ForgotPassword";
import ResetPassword from "./pages/ResetPassword";
import PageMetadata from "@/components/PageMetadata";
import BusinessConfirmation from "@/components/BusinessConfirmation";
import BusinessApply from "@/pages/BusinessApply";
import BusinessSettings from "@/pages/BusinessSettings";
import OwnerLogin from "@/pages/OwnerLogin";
import OwnerAdmin from "@/pages/OwnerAdmin";
import LegalPage from "@/pages/LegalPage";
import Profile from "@/pages/Profile";
import Footer from "@/components/Footer";
import Header from "@/components/Header";
import PushPrompt from "@/components/PushPrompt";
import Index from "./pages/Index";
import Search from "./pages/Search";
import AgencyList from "./pages/AgencyList";
import AgencyQueue from "./pages/AgencyQueue";
import MyTicket from "./pages/MyTicket";
import DashboardLogin from "./pages/DashboardLogin";
import Dashboard from "./pages/Dashboard";
import QueueControl from "./pages/QueueControl";
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import Connect from "./pages/Connect";
import Auth from "./pages/Auth";
import OAuthConsent from "./pages/OAuthConsent";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <div className="app-shell flex min-h-screen flex-col">
          <CloudSync />
          <PushPrompt />
          <Header />
          <PageMetadata />
          <main className="flex-1 flex flex-col">
            <Routes>
              <Route path="/" element={<Index />} />
              <Route path="/search" element={<CustomerOnly><Search /></CustomerOnly>} />
              <Route path="/agencies" element={<CustomerOnly><AgencyList /></CustomerOnly>} />
              <Route path="/agency/:agencyId" element={<CustomerOnly><AgencyQueue /></CustomerOnly>} />
              <Route path="/my-ticket" element={<CustomerOnly><MyTicket /></CustomerOnly>} />
              <Route path="/login" element={<Login />} />
              <Route path="/connect" element={<Connect />} />
              <Route path="/signup" element={<Signup />} />
              <Route path="/forgot-password" element={<ForgotPassword />} />
              <Route path="/reset-password" element={<ResetPassword />} />
              <Route path="/auth" element={<Auth />} />
              <Route path="/.lovable/oauth/consent" element={<OAuthConsent />} />
              <Route path="/dashboard/login" element={<DashboardLogin />} />
              <Route path="/dashboard" element={<AccessGuard><Dashboard /></AccessGuard>} />
              <Route path="/dashboard/queue" element={<AccessGuard><QueueControl /></AccessGuard>} />
              <Route path="/business/confirmation" element={<BusinessConfirmation />} />
              <Route path="/business/apply" element={<BusinessApply />} />
              <Route path="/dashboard/settings" element={<AccessGuard><BusinessSettings /></AccessGuard>} />
              <Route path="/control/login" element={<OwnerLogin />} />
              <Route path="/control/owner" element={<AccessGuard owner><OwnerAdmin /></AccessGuard>} />
              <Route path="/profile" element={<Profile />} />
              <Route path="/terms" element={<LegalPage kind="terms" />} />
              <Route path="/privacy" element={<LegalPage kind="privacy" />} />
              <Route path="*" element={<NotFound />} />
            </Routes>
          </main>
          <Footer />
        </div>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
