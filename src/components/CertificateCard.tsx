import React from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Award, ExternalLink } from "lucide-react";
import { QRCodeSVG } from "qrcode.react";
import { getIpfsUrl } from "@/utils/ipfs";

interface CertificateCardProps {
  cert: {
    id: string;
    name: string;
    course: string;
    date: string;
    certHash: string;
    ipfsCid?: string;
  };
  innerRef?: React.Ref<HTMLDivElement>;
}

export default function CertificateCard({ cert, innerRef }: CertificateCardProps) {
  const verifyUrl = `${window.location.origin}/verify/${cert.id}`;

  return (
    <Card className="shadow-xl border-2 border-primary/20 overflow-hidden" ref={innerRef} id="certificate-print-area">
      <div className="h-2 gradient-primary" />
      <CardContent className="p-8 sm:p-12 space-y-8 text-center">
        <div className="space-y-2">
          <Award className="h-12 w-12 mx-auto text-primary" />
          <h2 className="text-sm uppercase tracking-[0.3em] text-muted-foreground font-medium">Certificate of Completion</h2>
        </div>

        <div className="space-y-1">
          <p className="text-sm text-muted-foreground">This certifies that</p>
          <h1 className="text-3xl sm:text-4xl font-bold gradient-text">{cert.name}</h1>
        </div>

        <div className="space-y-1">
          <p className="text-sm text-muted-foreground">has successfully completed</p>
          <h2 className="text-xl sm:text-2xl font-semibold">{cert.course}</h2>
        </div>

        <div className="flex justify-center gap-8 text-sm text-muted-foreground">
          <div>
            <p className="font-medium text-foreground">{cert.date}</p>
            <p>Date</p>
          </div>
          <div>
            <p className="font-medium text-foreground">{cert.id}</p>
            <p>Certificate ID</p>
          </div>
        </div>

        <div className="flex justify-center pt-2">
          <QRCodeSVG value={verifyUrl} size={120} />
        </div>

        <p className="text-[10px] text-muted-foreground font-mono break-all">Hash: {cert.certHash}</p>

        {cert.ipfsCid && (
          <a
            href={getIpfsUrl(cert.ipfsCid)}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-xs text-primary hover:underline"
          >
            <ExternalLink className="h-3 w-3" /> View on IPFS
          </a>
        )}
      </CardContent>
    </Card>
  );
}
