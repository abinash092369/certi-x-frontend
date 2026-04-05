import { useState, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Search, CheckCircle, XCircle, Loader2, QrCode, ExternalLink, Wallet, AlertTriangle, Download, Printer } from "lucide-react";
import { useApp } from "@/context/AppContext";
import { toast } from "sonner";
import * as contractUtils from "@/utils/contract";
import * as apiUtils from "@/utils/api";
import { getIpfsUrl, fetchFromIPFS } from "@/utils/ipfs";
import { SUPPORTED_NETWORK } from "@/utils/network";
import QrScanner from "@/components/QrScanner";
import CertificateCard from "@/components/CertificateCard";
import { downloadCertificatePDF, printCertificate } from "@/utils/certificateExport";
import { motion, AnimatePresence } from "framer-motion";
import PageTransition from "@/components/PageTransition";

interface CertResult {
  name: string;
  course: string;
  date: string;
  ipfsCid: string;
  issuer: string;
}

export default function VerifyCertificate() {
  const { id: paramId } = useParams();
  const navigate = useNavigate();
  const { wallet } = useApp();
  const [certId, setCertId] = useState(paramId || "");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<"idle" | "valid" | "invalid">("idle");
  const [certData, setCertData] = useState<CertResult | null>(null);
  const [showScanner, setShowScanner] = useState(false);
  const certRef = useRef<HTMLDivElement>(null);

  const [autoVerified, setAutoVerified] = useState(false);
  if (paramId && !autoVerified && !loading) {
    setAutoVerified(true);
    setTimeout(() => handleVerify(paramId), 100);
  }

  async function handleVerify(idOverride?: string) {
    const id = idOverride || certId;
    if (!id.trim()) {
      toast.error("Please enter a Certificate ID");
      return;
    }

    if (wallet.isWrongNetwork) {
      toast.error(`Please switch to ${SUPPORTED_NETWORK.name}`);
      return;
    }

    setLoading(true);
    setCertData(null);

    try {
      const backendCert = await apiUtils.getCertificateById(id.trim());
      if (backendCert) {
        setCertData({
          name: backendCert.name,
          course: backendCert.course,
          date: backendCert.date,
          ipfsCid: backendCert.ipfsCid,
          issuer: backendCert.issuedBy,
        });
        setResult("valid");
        setLoading(false);
        return;
      }

      if (!wallet.isConnected) {
        setResult("invalid");
        setLoading(false);
        return;
      }

      const onChain = await contractUtils.verifyCertificate(id.trim());
      if (!onChain.exists) {
        setResult("invalid");
        setLoading(false);
        return;
      }

      let ipfsData: any = {};
      if (onChain.ipfsHash) {
        try { ipfsData = await fetchFromIPFS(onChain.ipfsHash); } catch { console.warn("Could not fetch IPFS data"); }
      }

      const date = onChain.timestamp > 0
        ? new Date(onChain.timestamp * 1000).toLocaleDateString()
        : ipfsData.date || "N/A";

      setCertData({
        name: onChain.name || ipfsData.name || "N/A",
        course: onChain.course || ipfsData.course || "N/A",
        date,
        ipfsCid: onChain.ipfsHash,
        issuer: onChain.issuer,
      });
      setResult("valid");
    } catch (err: any) {
      console.error("Verification error:", err);
      toast.error("Verification failed: " + (err.message || "Unknown error"));
      setResult("invalid");
    } finally {
      setLoading(false);
    }
  }

  const handleQrScan = async (scannedText: string) => {
    let scannedId = scannedText.trim();
    const verifyMatch = scannedId.match(/\/verify\/([^/?#]+)/);
    if (verifyMatch) {
      scannedId = decodeURIComponent(verifyMatch[1]);
    } else if (scannedId.startsWith("http") || scannedId.startsWith("ipfs://")) {
      try {
        const ipfsMatch = scannedId.match(/(?:\/ipfs\/|ipfs:\/\/)([^/?#]+)/);
        if (!ipfsMatch) throw new Error("Invalid IPFS URL");
        const ipfsData = await fetchFromIPFS<{ certId?: string; id?: string }>(ipfsMatch[1]);
        const resolvedId = ipfsData.certId || ipfsData.id;
        if (!resolvedId) throw new Error("Certificate ID missing from IPFS metadata");
        scannedId = resolvedId;
      } catch {
        toast.error("Could not read certificate ID from this QR code.");
        return;
      }
    }
    setCertId(scannedId);
    setShowScanner(false);
    toast.success("QR code scanned!");
    navigate(`/verify/${encodeURIComponent(scannedId)}`);
  };

  const handleDownloadVerified = async () => {
    if (!certRef.current || !certData) return;
    try {
      await downloadCertificatePDF(certRef.current, certId);
      toast.success("PDF downloaded!");
    } catch { toast.error("Failed to generate PDF"); }
  };

  return (
    <PageTransition>
      <div className="container mx-auto px-4 py-12 max-w-2xl space-y-8">
        {/* Search */}
        <div className="text-center space-y-4">
          <motion.h1 initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }} className="text-3xl font-bold">
            Verify Certificate
          </motion.h1>
          <p className="text-muted-foreground">Enter the certificate ID to verify its authenticity on the blockchain</p>

          {!wallet.isConnected && (
            <div className="inline-flex items-center gap-2 text-sm text-accent">
              <Wallet className="h-4 w-4" /> Connect your wallet to verify on-chain
            </div>
          )}
          {wallet.isConnected && wallet.isWrongNetwork && (
            <div className="inline-flex items-center gap-2 text-sm text-destructive">
              <AlertTriangle className="h-4 w-4" /> Switch to {SUPPORTED_NETWORK.name} to verify
            </div>
          )}

          <div className="flex gap-2 max-w-md mx-auto">
            <Input
              placeholder="Enter Certificate ID (e.g. CERT-2024-001)"
              value={certId}
              onChange={(e) => setCertId(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleVerify()}
            />
            <Button variant="gradient" onClick={() => handleVerify()} disabled={loading}>
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Search className="h-4 w-4" />}
            </Button>
          </div>
          <Button variant="ghost" size="sm" className="gap-1 text-muted-foreground" onClick={() => setShowScanner(!showScanner)}>
            <QrCode className="h-4 w-4" /> {showScanner ? "Hide Scanner" : "Scan QR Code"}
          </Button>
        </div>

        <AnimatePresence>
          {showScanner && (
            <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} transition={{ duration: 0.3 }}>
              <QrScanner onScan={handleQrScan} />
            </motion.div>
          )}
        </AnimatePresence>

        <AnimatePresence mode="wait">
          {result === "valid" && certData && (
            <motion.div key="valid" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.4 }}>
              <Card className="glass-card border-success/30 bg-success/5 shadow-lg glow-success">
                <CardContent className="p-8 space-y-6">
                  <div className="flex items-center gap-3">
                    <CheckCircle className="h-8 w-8 text-success" />
                    <div>
                      <h2 className="text-2xl font-bold text-success">Certificate Verified ✅</h2>
                      <p className="text-xs text-muted-foreground">Verified on {SUPPORTED_NETWORK.name}</p>
                    </div>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {[
                      { label: "Student Name", value: certData.name },
                      { label: "Course", value: certData.course },
                      { label: "Date", value: certData.date },
                      { label: "Certificate ID", value: certId },
                    ].map((item) => (
                      <div key={item.label} className="space-y-1">
                        <p className="text-xs text-muted-foreground uppercase tracking-wider">{item.label}</p>
                        <p className="font-medium">{item.value}</p>
                      </div>
                    ))}
                  </div>
                  {certData.issuer && (
                    <div className="space-y-1">
                      <p className="text-xs text-muted-foreground uppercase tracking-wider">Issued By</p>
                      <p className="font-mono text-xs break-all bg-muted rounded-xl p-3">{certData.issuer}</p>
                    </div>
                  )}
                  {certData.ipfsCid && (
                    <div className="space-y-1">
                      <p className="text-xs text-muted-foreground uppercase tracking-wider">IPFS Data</p>
                      <div className="bg-muted rounded-xl p-3 flex items-center justify-between">
                        <p className="font-mono text-xs break-all">{certData.ipfsCid}</p>
                        <a href={getIpfsUrl(certData.ipfsCid)} target="_blank" rel="noopener noreferrer" className="shrink-0 ml-2 text-primary hover:underline inline-flex items-center gap-1 text-xs">
                          View <ExternalLink className="h-3 w-3" />
                        </a>
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>

              <div className="mt-6">
                <CertificateCard cert={{ id: certId, name: certData.name, course: certData.course, date: certData.date, certHash: certData.ipfsCid, ipfsCid: certData.ipfsCid }} innerRef={certRef} />
              </div>

              <div className="flex flex-wrap justify-center gap-3 mt-6 no-print">
                <Button variant="gradient" className="gap-2" onClick={handleDownloadVerified}>
                  <Download className="h-4 w-4" /> Download PDF
                </Button>
                <Button variant="outline" className="gap-2" onClick={printCertificate}>
                  <Printer className="h-4 w-4" /> Print
                </Button>
              </div>
            </motion.div>
          )}

          {result === "invalid" && (
            <motion.div key="invalid" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.4 }}>
              <Card className="glass-card border-destructive/30 bg-destructive/5 shadow-lg">
                <CardContent className="p-8 flex items-center gap-4">
                  <XCircle className="h-8 w-8 text-destructive shrink-0" />
                  <div>
                    <h2 className="text-xl font-bold text-destructive">Invalid Certificate ❌</h2>
                    <p className="text-sm text-muted-foreground">No certificate found with ID "{certId}" on the blockchain.</p>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </PageTransition>
  );
}
