import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Loader2, CheckCircle, Copy, Upload, Link as LinkIcon, ShieldAlert, AlertTriangle } from "lucide-react";
import { useApp } from "@/context/AppContext";
import { toast } from "sonner";
import { QRCodeSVG } from "qrcode.react";
import { uploadJsonToIPFS, getIpfsUrl } from "@/utils/ipfs";
import * as contractUtils from "@/utils/contract";
import { SUPPORTED_NETWORK } from "@/utils/network";
import { motion } from "framer-motion";
import PageTransition from "@/components/PageTransition";

export default function IssueCertificate() {
  const { addCertificate, wallet, isAdmin, isAdminLoading } = useApp();
  const [form, setForm] = useState({ name: "", course: "", certId: "", date: "" });
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState<"idle" | "ipfs" | "blockchain" | "done">("idle");
  const [result, setResult] = useState<{ txHash: string; certId: string; ipfsCid: string } | null>(null);

  if (!wallet.isConnected) {
    return (
      <PageTransition>
        <div className="container mx-auto px-4 py-12 max-w-xl text-center space-y-4">
          <ShieldAlert className="h-12 w-12 mx-auto text-muted-foreground" />
          <h2 className="text-2xl font-bold">Wallet Not Connected</h2>
          <p className="text-muted-foreground">Please connect your MetaMask wallet to issue certificates.</p>
        </div>
      </PageTransition>
    );
  }

  if (wallet.isWrongNetwork) {
    return (
      <PageTransition>
        <div className="container mx-auto px-4 py-12 max-w-xl text-center space-y-4">
          <AlertTriangle className="h-12 w-12 mx-auto text-destructive" />
          <h2 className="text-2xl font-bold">Wrong Network</h2>
          <p className="text-muted-foreground">Please switch to {SUPPORTED_NETWORK.name} to issue certificates.</p>
        </div>
      </PageTransition>
    );
  }

  if (!isAdminLoading && !isAdmin) {
    return (
      <PageTransition>
        <div className="container mx-auto px-4 py-12 max-w-xl text-center space-y-4">
          <ShieldAlert className="h-12 w-12 mx-auto text-destructive" />
          <h2 className="text-2xl font-bold">Admin Only</h2>
          <p className="text-muted-foreground">Only contract admins can issue certificates.</p>
        </div>
      </PageTransition>
    );
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim() || !form.course.trim() || !form.certId.trim()) {
      toast.error("Please fill in all required fields");
      return;
    }

    setLoading(true);

    try {
      setStep("ipfs");
      const certData = {
        name: form.name,
        course: form.course,
        certId: form.certId,
        date: form.date || new Date().toISOString().split("T")[0],
        issuedAt: new Date().toISOString(),
        issuer: wallet.address,
      };

      let ipfsCid: string;
      try {
        ipfsCid = await uploadJsonToIPFS(certData, `cert-${form.certId}`);
        toast.success("Certificate uploaded to IPFS!");
      } catch (err: any) {
        toast.error(`IPFS upload failed: ${err.message}`);
        setLoading(false);
        setStep("idle");
        return;
      }

      setStep("blockchain");
      const { txHash, blockNumber } = await contractUtils.issueCertificate(
        form.name, form.course, form.certId, ipfsCid
      );

      addCertificate({
        id: form.certId,
        name: form.name,
        course: form.course,
        date: form.date || new Date().toISOString().split("T")[0],
        certHash: ipfsCid,
        txHash,
        blockNumber,
        network: SUPPORTED_NETWORK.name,
        status: "verified",
        ipfsCid,
        issuer: wallet.address || undefined,
      });

      setResult({ txHash, certId: form.certId, ipfsCid });
      setStep("done");
      toast.success("Certificate stored on blockchain!");
    } catch (err: any) {
      if (err.code === "ACTION_REJECTED" || err.code === 4001) {
        toast.error("Transaction rejected by user");
      } else if (err.message?.includes("revert")) {
        toast.error("Contract reverted: " + err.message);
      } else {
        toast.error(err.message || "Transaction failed");
      }
      setStep("idle");
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    toast.success("Copied to clipboard");
  };

  if (result) {
    return (
      <PageTransition>
        <div className="container mx-auto px-4 py-12 max-w-2xl">
          <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.4 }}>
            <Card className="glass-card border-success/30 shadow-lg glow-success">
              <CardContent className="p-8 space-y-6 text-center">
                <div className="flex justify-center">
                  <div className="h-16 w-16 rounded-full bg-success/10 flex items-center justify-center">
                    <CheckCircle className="h-8 w-8 text-success" />
                  </div>
                </div>
                <h2 className="text-2xl font-bold">Certificate Stored on Blockchain</h2>
                <div className="space-y-4 text-left">
                  <div className="space-y-1">
                    <Label className="text-muted-foreground text-xs uppercase tracking-wider">Transaction Hash</Label>
                    <div className="flex items-center gap-2 bg-muted rounded-xl p-3 font-mono text-xs break-all">
                      {result.txHash}
                      <Button variant="ghost" size="icon" className="shrink-0" onClick={() => copyToClipboard(result.txHash)}>
                        <Copy className="h-4 w-4" />
                      </Button>
                    </div>
                    <a href={`${SUPPORTED_NETWORK.explorer}/tx/${result.txHash}`} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-xs text-primary hover:underline mt-1">
                      <LinkIcon className="h-3 w-3" /> View on Etherscan
                    </a>
                  </div>
                  <div className="space-y-1">
                    <Label className="text-muted-foreground text-xs uppercase tracking-wider">IPFS CID</Label>
                    <div className="flex items-center gap-2 bg-muted rounded-xl p-3 font-mono text-xs break-all">
                      {result.ipfsCid}
                      <Button variant="ghost" size="icon" className="shrink-0" onClick={() => copyToClipboard(result.ipfsCid)}>
                        <Copy className="h-4 w-4" />
                      </Button>
                    </div>
                    <a href={getIpfsUrl(result.ipfsCid)} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-xs text-primary hover:underline mt-1">
                      <LinkIcon className="h-3 w-3" /> View on IPFS
                    </a>
                  </div>
                  <div className="flex justify-center pt-4">
                    <QRCodeSVG value={getIpfsUrl(result.ipfsCid)} size={160} />
                  </div>
                </div>
                <Button variant="outline" onClick={() => { setResult(null); setForm({ name: "", course: "", certId: "", date: "" }); setStep("idle"); }}>
                  Issue Another
                </Button>
              </CardContent>
            </Card>
          </motion.div>
        </div>
      </PageTransition>
    );
  }

  return (
    <PageTransition>
      <div className="container mx-auto px-4 py-12 max-w-xl">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}>
          <Card className="glass-card shadow-lg">
            <CardHeader>
              <CardTitle className="text-2xl">Issue Certificate</CardTitle>
              <p className="text-sm text-muted-foreground">Upload to IPFS and store on {SUPPORTED_NETWORK.name}</p>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-5">
                <div className="space-y-2">
                  <Label htmlFor="name">Student Name *</Label>
                  <Input id="name" placeholder="Enter student name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="course">Course Name *</Label>
                  <Input id="course" placeholder="Enter course name" value={form.course} onChange={(e) => setForm({ ...form, course: e.target.value })} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="certId">Certificate ID *</Label>
                  <Input id="certId" placeholder="e.g. CERT-2024-004" value={form.certId} onChange={(e) => setForm({ ...form, certId: e.target.value })} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="date">Date (optional)</Label>
                  <Input id="date" type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} />
                </div>
                <Button type="submit" variant="gradient" size="lg" className="w-full" disabled={loading}>
                  {loading ? (
                    <>
                      <Loader2 className="h-5 w-5 animate-spin" />
                      {step === "ipfs" && "Uploading to IPFS..."}
                      {step === "blockchain" && "Confirming on Blockchain..."}
                    </>
                  ) : (
                    <><Upload className="h-5 w-5" /> Issue Certificate</>
                  )}
                </Button>
              </form>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </PageTransition>
  );
}
