import React, { createContext, useContext, useState, useEffect, useCallback, type ReactNode } from "react";
import { useTheme } from "@/hooks/useTheme";
import { useWallet } from "@/hooks/useWallet";
import { checkIsAdmin } from "@/utils/contract";
import * as api from "@/utils/api";
import { toast } from "sonner";

export interface Certificate {
  id: string;
  name: string;
  course: string;
  date: string;
  certHash: string;
  txHash: string;
  blockNumber: number;
  network: string;
  status: "verified" | "pending" | "revoked";
  ipfsCid?: string;
  issuer?: string;
}

export interface SupportMessage {
  id: string;
  name: string;
  certificateId: string;
  message: string;
  timestamp: string;
  resolved: boolean;
}

interface AppContextType {
  isDark: boolean;
  toggleTheme: () => void;
  isAdmin: boolean;
  isAdminLoading: boolean;
  certificates: Certificate[];
  addCertificate: (c: Certificate) => Promise<void>;
  getCertificate: (id: string) => Certificate | undefined;
  refreshCertificates: () => Promise<void>;
  wallet: ReturnType<typeof useWallet>;
  supportMessages: SupportMessage[];
  addSupportMessage: (msg: Omit<SupportMessage, "id" | "timestamp" | "resolved">) => Promise<void>;
  refreshMessages: () => Promise<void>;
  markMessageResolved: (id: string) => void;
}

const AppContext = createContext<AppContextType | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const { isDark, toggle } = useTheme();
  const wallet = useWallet();
  const [isAdmin, setIsAdmin] = useState(false);
  const [isAdminLoading, setIsAdminLoading] = useState(false);
  const [certificates, setCertificates] = useState<Certificate[]>([]);
  const [supportMessages, setSupportMessages] = useState<SupportMessage[]>([]);

  useEffect(() => {
    if (wallet.isConnected && wallet.address) {
      setIsAdminLoading(true);
      checkIsAdmin(wallet.address)
        .then(setIsAdmin)
        .catch(() => setIsAdmin(false))
        .finally(() => setIsAdminLoading(false));
    } else {
      setIsAdmin(false);
    }
  }, [wallet.isConnected, wallet.address]);

  const refreshCertificates = useCallback(async () => {
    try {
      const data = await api.getCertificates();
      const mapped: Certificate[] = data.map((c) => ({
        id: c.certificateId,
        name: c.name,
        course: c.course,
        date: c.date,
        certHash: c.certHash,
        txHash: "",
        blockNumber: 0,
        network: "Sepolia Testnet",
        status: "verified" as const,
        ipfsCid: c.ipfsCid,
        issuer: c.issuedBy,
      }));
      setCertificates(mapped);
    } catch (err: any) {
      console.error("Failed to fetch certificates:", err);
      toast.error("Failed to load certificates from server");
    }
  }, []);

  const refreshMessages = useCallback(async () => {
    try {
      const data = await api.getMessages();
      const mapped: SupportMessage[] = data.map((m) => ({
        id: m._id,
        name: m.name,
        certificateId: m.certificateId,
        message: m.message,
        timestamp: m.createdAt,
        resolved: false,
      }));
      setSupportMessages(mapped);
    } catch (err: any) {
      console.error("Failed to fetch messages:", err);
      toast.error("Failed to load messages from server");
    }
  }, []);

  useEffect(() => {
    refreshCertificates();
    refreshMessages();
  }, [refreshCertificates, refreshMessages]);

  const addCertificate = async (c: Certificate) => {
    setCertificates((prev) => [c, ...prev]);
    try {
      await api.createCertificate({
        name: c.name,
        course: c.course,
        certificateId: c.id,
        date: c.date,
        ipfsCid: c.ipfsCid || "",
        certHash: c.certHash,
        issuedBy: c.issuer || "",
      });
      await refreshCertificates();
    } catch (err) {
      console.error("Failed to save certificate to backend:", err);
      toast.error("Certificate issued on blockchain but failed to save to database");
    }
  };

  const getCertificate = (id: string) => certificates.find((c) => c.id === id);

  const addSupportMessage = async (msg: Omit<SupportMessage, "id" | "timestamp" | "resolved">) => {
    try {
      await api.createMessage({
        name: msg.name,
        certificateId: msg.certificateId,
        message: msg.message,
      });
      await refreshMessages();
    } catch (err: any) {
      console.error("Failed to send message:", err);
      toast.error("Failed to send message to server");
      throw err;
    }
  };

  const markMessageResolved = (id: string) => {
    setSupportMessages((prev) =>
      prev.map((m) => (m.id === id ? { ...m, resolved: !m.resolved } : m))
    );
  };

  return (
    <AppContext.Provider
      value={{
        isDark,
        toggleTheme: toggle,
        isAdmin,
        isAdminLoading,
        certificates,
        addCertificate,
        getCertificate,
        refreshCertificates,
        wallet,
        supportMessages,
        addSupportMessage,
        refreshMessages,
        markMessageResolved,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used within AppProvider");
  return ctx;
}
