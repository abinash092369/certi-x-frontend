import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Route, Routes, useLocation } from "react-router-dom";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AppProvider } from "@/context/AppContext";
import { AnimatePresence } from "framer-motion";
import Navbar from "@/components/Navbar";
import HelpForm from "@/components/HelpForm";
import Home from "@/pages/Home";
import IssueCertificate from "@/pages/IssueCertificate";
import VerifyCertificate from "@/pages/VerifyCertificate";
import Certificates from "@/pages/Certificates";
import CertificateViewer from "@/pages/CertificateViewer";
import BlockchainDetails from "@/pages/BlockchainDetails";
import History from "@/pages/History";
import AdminMessages from "@/pages/AdminMessages";
import NotFound from "@/pages/NotFound";

const queryClient = new QueryClient();

function AnimatedRoutes() {
  const location = useLocation();
  return (
    <AnimatePresence mode="wait">
      <Routes location={location} key={location.pathname}>
        <Route path="/" element={<Home />} />
        <Route path="/issue" element={<IssueCertificate />} />
        <Route path="/verify" element={<VerifyCertificate />} />
        <Route path="/verify/:id" element={<VerifyCertificate />} />
        <Route path="/certificates" element={<Certificates />} />
        <Route path="/certificate/:id" element={<CertificateViewer />} />
        <Route path="/blockchain/:id" element={<BlockchainDetails />} />
        <Route path="/history" element={<History />} />
        <Route path="/admin/messages" element={<AdminMessages />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </AnimatePresence>
  );
}

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <AppProvider>
          <div className="animated-bg" />
          <Navbar />
          <main className="min-h-[calc(100vh-4rem)]">
            <AnimatedRoutes />
          </main>
          <HelpForm />
        </AppProvider>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
