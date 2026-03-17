import { useState } from "react";
import { motion } from "framer-motion";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import ScanCard from "@/components/ScanCard";
import LegalGuideView from "@/components/LegalGuideView";
import ResolutionView from "@/components/ResolutionView";
import { Shield, Lock, Database } from "lucide-react";
import type { ScanResult } from "@/lib/api";

type AppView = "landing" | "legal-guide" | "resolution";

interface ScanContext {
  panNumber: string;
  scanResult: ScanResult;
}

const TRUST_ITEMS = [
  { icon: Shield, label: "Bank-Grade Security", desc: "256-bit encryption on all data" },
  { icon: Database, label: "RBI UDGAM Linked", desc: "Official unclaimed deposits database" },
  { icon: Lock, label: "DPDP Compliant", desc: "Your data stays private, always" },
];

const Index = () => {
  const [view, setView] = useState<AppView>("landing");
  const [scanContext, setScanContext] = useState<ScanContext | null>(null);
  const [documentHash, setDocumentHash] = useState<string | undefined>();

  if (view === "legal-guide" && scanContext) {
    return (
      <LegalGuideView
        panNumber={scanContext.panNumber}
        onDocumentsGenerate={(hash) => { setDocumentHash(hash); setView("resolution"); }}
      />
    );
  }

  if (view === "resolution") {
    return <ResolutionView onReset={() => { setView("landing"); setScanContext(null); setDocumentHash(undefined); }} documentHash={documentHash} />;
  }

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Navbar />

      <main className="flex-1 pt-16">
        <section className="relative overflow-hidden">
          <div className="absolute inset-x-0 top-0 h-[420px] bg-accent" />

          <div className="relative container mx-auto px-6 pt-20 pb-24">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="max-w-2xl mx-auto text-center mb-12"
            >
              <h1 className="text-4xl md:text-5xl font-extrabold text-accent-foreground leading-tight mb-4">
                Reclaim Your Family's
                <br />
                Forgotten Wealth
              </h1>
              <p className="text-lg text-accent-foreground/70 font-medium">
                India's first AI Legal-FinTech for unclaimed assets
              </p>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.15 }}
            >
              <ScanCard onStartRecovery={(data) => { setScanContext(data); setView("legal-guide"); }} />
            </motion.div>
          </div>
        </section>

        <section className="container mx-auto px-6 py-16">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-3xl mx-auto">
            {TRUST_ITEMS.map((item, i) => (
              <motion.div
                key={item.label}
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: 0.3 + i * 0.1 }}
                className="flex flex-col items-center text-center gap-3"
              >
                <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center">
                  <item.icon className="h-6 w-6 text-primary" />
                </div>
                <h3 className="text-sm font-bold text-foreground">{item.label}</h3>
                <p className="text-xs text-muted-foreground">{item.desc}</p>
              </motion.div>
            ))}
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
};

export default Index;
