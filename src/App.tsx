import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { ClaimProvider } from "@/context/ClaimContext";
import { LanguageProvider } from "@/context/LanguageContext";
import Index from "./pages/Index.tsx";
import DiscoverPage from "./pages/DiscoverPage.tsx";
import AdminDashboard from "./pages/AdminDashboard.tsx";
import PricingPage from "./pages/PricingPage.tsx";
import BlockchainExplorer from "./pages/BlockchainExplorer.tsx";
import NotFound from "./pages/NotFound.tsx";
import VoiceAccessibilityFAB from "./components/VoiceAccessibilityFAB.tsx";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <LanguageProvider>
        <ClaimProvider>
          <Toaster />
          <Sonner />
          <BrowserRouter>
            <Routes>
              <Route path="/" element={<Index />} />
              <Route path="/discover" element={<DiscoverPage />} />
              <Route path="/admin" element={<AdminDashboard />} />
              <Route path="/pricing" element={<PricingPage />} />
              <Route path="/blockchain-verification" element={<BlockchainExplorer />} />
              {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
              <Route path="*" element={<NotFound />} />
            </Routes>
            <VoiceAccessibilityFAB />
          </BrowserRouter>
        </ClaimProvider>
      </LanguageProvider>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
