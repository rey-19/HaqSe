import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Search, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import DiscoveryRadar from "@/components/DiscoveryRadar";
import AssetRecoveryMap from "@/components/AssetRecoveryMap";
import LegalAssistantChat from "@/components/LegalAssistantChat";
import AssetSummary from "@/components/AssetSummary";
import ResolutionView from "@/components/ResolutionView";
import { useClaim } from "@/context/ClaimContext";
import { scanPan } from "@/lib/services/panScanner";
import { generateClaimDocuments } from "@/lib/services/claimGenerator";

type FlowStep = "input" | "scanning" | "map" | "chat" | "resolution";

const DiscoverPage = () => {
  const [step, setStep] = useState<FlowStep>("input");
  const [panInput, setPanInput] = useState("");
  const ctx = useClaim();

  const handleScan = async () => {
    if (!panInput.trim()) return;
    ctx.setPanNumber(panInput.trim());
    setStep("scanning");
    const assets = await scanPan(panInput.trim());
    ctx.setDiscoveredAssets(assets);
    ctx.setClaimStatus("scanning");
  };

  const handleClaimGeneration = async (data: { nominee: boolean; heirs: number; deathCertificate: boolean; claimantRelation: string }) => {
    ctx.setClaimData(data);
    ctx.setClaimStatus("claiming");

    const primary = ctx.discoveredAssets[0];
    const result = await generateClaimDocuments({
      ...data,
      bank: primary?.institution ?? "SBI",
      amount: primary?.amount ?? 500000,
    });
    ctx.setDocumentHash(result.documentHash);
    ctx.setPdfUrl(result.pdfUrl);
    ctx.setClaimStatus("generated");
    setStep("resolution");
  };

  if (step === "resolution") {
    return (
      <ResolutionView
        onReset={() => { ctx.reset(); setStep("input"); }}
        documentHash={ctx.documentHash}
      />
    );
  }

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Navbar />
      <main className="flex-1 pt-20 pb-12">
        <div className="container mx-auto px-6">
          <AnimatePresence mode="wait">
            {step === "input" && (
              <motion.div
                key="input"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="max-w-lg mx-auto py-20 text-center space-y-8"
              >
                <h1 className="text-3xl md:text-4xl font-extrabold text-foreground leading-tight">
                  National Asset Discovery
                </h1>
                <p className="text-muted-foreground">
                  Scan across banks, insurance providers, and government savings programs
                </p>
                <div className="space-y-4">
                  <Input
                    placeholder="Enter PAN of Deceased Individual"
                    value={panInput}
                    onChange={(e) => setPanInput(e.target.value.toUpperCase())}
                    className="h-14 text-base tracking-widest font-medium bg-surface border-input text-center"
                    maxLength={10}
                  />
                  <Button
                    size="lg"
                    onClick={handleScan}
                    className="w-full h-14 text-base font-bold bg-primary text-primary-foreground hover:bg-primary/90 gap-2"
                  >
                    <Search className="h-5 w-5" />
                    Scan for Dormant Assets
                  </Button>
                </div>
              </motion.div>
            )}

            {step === "scanning" && (
              <motion.div
                key="scanning"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
              >
                <DiscoveryRadar
                  onComplete={() => setStep("map")}
                  assetCount={ctx.discoveredAssets.length}
                  totalAmount={ctx.totalRecoverable}
                />
              </motion.div>
            )}

            {step === "map" && (
              <motion.div
                key="map"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
              >
                <AssetRecoveryMap
                  assets={ctx.discoveredAssets}
                  totalAmount={ctx.totalRecoverable}
                  onStartClaim={() => setStep("chat")}
                />
              </motion.div>
            )}

            {step === "chat" && (
              <motion.div
                key="chat"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="grid grid-cols-1 lg:grid-cols-[320px_1fr] gap-6 lg:gap-8"
              >
                <AssetSummary />
                <div className="min-h-[500px]">
                  <LegalAssistantChat onClaimReady={handleClaimGeneration} />
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default DiscoverPage;
