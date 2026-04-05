import { useParams, Link } from "react-router-dom";
import { useApp } from "@/context/AppContext";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ArrowLeft, ExternalLink, Blocks, Hash, Globe, Server, FileText, User } from "lucide-react";
import { getIpfsUrl } from "@/utils/ipfs";
import { SUPPORTED_NETWORK } from "@/utils/network";
import { motion } from "framer-motion";
import PageTransition from "@/components/PageTransition";

export default function BlockchainDetails() {
  const { id } = useParams();
  const { getCertificate } = useApp();
  const cert = getCertificate(id || "");

  if (!cert) {
    return (
      <PageTransition>
        <div className="container mx-auto px-4 py-12 text-center space-y-4">
          <h2 className="text-2xl font-bold">Certificate Not Found</h2>
          <p className="text-muted-foreground">This certificate was not found in the current session. Try verifying it first.</p>
          <Button variant="outline" asChild><Link to="/verify"><ArrowLeft className="h-4 w-4" /> Verify Certificate</Link></Button>
        </div>
      </PageTransition>
    );
  }

  const items = [
    { icon: Hash, label: "Transaction Hash", value: cert.txHash },
    { icon: Blocks, label: "Block Number", value: cert.blockNumber.toLocaleString() },
    { icon: Globe, label: "Network", value: cert.network },
    { icon: Server, label: "Certificate Hash", value: cert.certHash },
    ...(cert.ipfsCid ? [{ icon: FileText, label: "IPFS CID", value: cert.ipfsCid }] : []),
    ...(cert.issuer ? [{ icon: User, label: "Issuer", value: cert.issuer }] : []),
  ];

  return (
    <PageTransition>
      <div className="container mx-auto px-4 py-12 max-w-2xl space-y-6">
        <Button variant="ghost" asChild className="gap-1"><Link to={`/certificate/${cert.id}`}><ArrowLeft className="h-4 w-4" /> Back to Certificate</Link></Button>

        <h1 className="text-2xl font-bold">Blockchain Details</h1>

        <div className="space-y-4">
          {items.map((item, i) => (
            <motion.div
              key={item.label}
              initial={{ opacity: 0, x: -16 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.3, delay: i * 0.06 }}
              whileHover={{ x: 4, transition: { duration: 0.15 } }}
            >
              <Card className="glass-card border-border/50">
                <CardContent className="flex items-start gap-4 p-5">
                  <div className="h-10 w-10 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
                    <item.icon className="h-5 w-5 text-primary" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs text-muted-foreground uppercase tracking-wider">{item.label}</p>
                    <p className="font-mono text-sm break-all mt-1">{item.value}</p>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>

        <div className="flex flex-wrap gap-3">
          <Button variant="gradient" className="gap-2" asChild>
            <a href={`${SUPPORTED_NETWORK.explorer}/tx/${cert.txHash}`} target="_blank" rel="noopener noreferrer">
              View on Etherscan <ExternalLink className="h-4 w-4" />
            </a>
          </Button>
          {cert.ipfsCid && (
            <Button variant="outline" className="gap-2" asChild>
              <a href={getIpfsUrl(cert.ipfsCid)} target="_blank" rel="noopener noreferrer">
                View on IPFS <ExternalLink className="h-4 w-4" />
              </a>
            </Button>
          )}
        </div>
      </div>
    </PageTransition>
  );
}
