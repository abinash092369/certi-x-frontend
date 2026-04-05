import { useRef } from "react";
import { useParams, Link } from "react-router-dom";
import { useApp } from "@/context/AppContext";
import { Button } from "@/components/ui/button";
import { Download, Printer, ArrowLeft } from "lucide-react";
import CertificateCard from "@/components/CertificateCard";
import { downloadCertificatePDF, printCertificate } from "@/utils/certificateExport";
import { toast } from "sonner";
import { motion } from "framer-motion";
import PageTransition from "@/components/PageTransition";

export default function CertificateViewer() {
  const { id } = useParams();
  const { getCertificate } = useApp();
  const cert = getCertificate(id || "");
  const certRef = useRef<HTMLDivElement>(null);

  if (!cert) {
    return (
      <PageTransition>
        <div className="container mx-auto px-4 py-12 text-center space-y-4">
          <h2 className="text-2xl font-bold">Certificate Not Found</h2>
          <Button variant="outline" asChild><Link to="/certificates"><ArrowLeft className="h-4 w-4" /> Back</Link></Button>
        </div>
      </PageTransition>
    );
  }

  const handleDownload = async () => {
    if (!certRef.current) return;
    try {
      await downloadCertificatePDF(certRef.current, cert.id);
      toast.success("PDF downloaded!");
    } catch { toast.error("Failed to generate PDF"); }
  };

  return (
    <PageTransition>
      <div className="container mx-auto px-4 py-12 max-w-3xl space-y-6">
        <Button variant="ghost" asChild className="gap-1 no-print"><Link to="/certificates"><ArrowLeft className="h-4 w-4" /> Back to Certificates</Link></Button>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
          <CertificateCard cert={cert} innerRef={certRef} />
        </motion.div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3, duration: 0.3 }}
          className="flex flex-wrap justify-center gap-3 no-print"
        >
          <Button variant="gradient" className="gap-2" onClick={handleDownload}>
            <Download className="h-4 w-4" /> Download PDF
          </Button>
          <Button variant="outline" className="gap-2" onClick={printCertificate}>
            <Printer className="h-4 w-4" /> Print
          </Button>
          <Button variant="outline" asChild>
            <Link to={`/blockchain/${cert.id}`}>View on Blockchain</Link>
          </Button>
        </motion.div>
      </div>
    </PageTransition>
  );
}
