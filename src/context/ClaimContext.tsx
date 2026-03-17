import { createContext, useContext, useState, type ReactNode } from "react";
import type { DiscoveredAsset } from "@/lib/services/panScanner";

export interface ClaimData {
  nominee: boolean;
  heirs: number;
  deathCertificate: boolean;
  claimantRelation: string;
}

interface ClaimState {
  panNumber: string;
  setPanNumber: (pan: string) => void;
  discoveredAssets: DiscoveredAsset[];
  setDiscoveredAssets: (assets: DiscoveredAsset[]) => void;
  claimData: ClaimData | null;
  setClaimData: (data: ClaimData) => void;
  documentHash: string;
  setDocumentHash: (hash: string) => void;
  pdfUrl: string;
  setPdfUrl: (url: string) => void;
  transactionHash: string;
  setTransactionHash: (hash: string) => void;
  claimStatus: "idle" | "scanning" | "discovered" | "claiming" | "generated" | "verified";
  setClaimStatus: (s: ClaimState["claimStatus"]) => void;
  totalRecoverable: number;
  reset: () => void;
}

const ClaimContext = createContext<ClaimState | null>(null);

export function ClaimProvider({ children }: { children: ReactNode }) {
  const [panNumber, setPanNumber] = useState("");
  const [discoveredAssets, setDiscoveredAssets] = useState<DiscoveredAsset[]>([]);
  const [claimData, setClaimData] = useState<ClaimData | null>(null);
  const [documentHash, setDocumentHash] = useState("");
  const [pdfUrl, setPdfUrl] = useState("");
  const [transactionHash, setTransactionHash] = useState("");
  const [claimStatus, setClaimStatus] = useState<ClaimState["claimStatus"]>("idle");

  const totalRecoverable = discoveredAssets.reduce((sum, a) => sum + a.amount, 0);

  const reset = () => {
    setPanNumber("");
    setDiscoveredAssets([]);
    setClaimData(null);
    setDocumentHash("");
    setPdfUrl("");
    setTransactionHash("");
    setClaimStatus("idle");
  };

  return (
    <ClaimContext.Provider
      value={{
        panNumber, setPanNumber,
        discoveredAssets, setDiscoveredAssets,
        claimData, setClaimData,
        documentHash, setDocumentHash,
        pdfUrl, setPdfUrl,
        transactionHash, setTransactionHash,
        claimStatus, setClaimStatus,
        totalRecoverable,
        reset,
      }}
    >
      {children}
    </ClaimContext.Provider>
  );
}

export function useClaim() {
  const ctx = useContext(ClaimContext);
  if (!ctx) throw new Error("useClaim must be used within ClaimProvider");
  return ctx;
}
