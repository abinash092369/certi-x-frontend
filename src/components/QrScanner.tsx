import { useEffect, useRef, useState } from "react";
import { Html5Qrcode } from "html5-qrcode";
import { Button } from "@/components/ui/button";
import { Camera, CameraOff } from "lucide-react";

interface QrScannerProps {
  onScan: (result: string) => void;
}

export default function QrScanner({ onScan }: QrScannerProps) {
  const [scanning, setScanning] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const scannerRef = useRef<Html5Qrcode | null>(null);
  const containerRef = useRef<string>("qr-reader-" + Math.random().toString(36).slice(2));

  const startScan = async () => {
    setError(null);
    try {
      const scanner = new Html5Qrcode(containerRef.current);
      scannerRef.current = scanner;

      await scanner.start(
        { facingMode: "environment" },
        { fps: 10, qrbox: { width: 250, height: 250 } },
        (decodedText) => {
          onScan(decodedText);
          stopScan();
        },
        () => {} // ignore errors during scanning
      );
      setScanning(true);
    } catch (err: any) {
      if (err?.toString().includes("NotAllowedError")) {
        setError("Camera permission denied. Please allow camera access.");
      } else if (err?.toString().includes("NotFoundError")) {
        setError("No camera found on this device.");
      } else {
        setError("Could not start camera: " + (err?.message || err));
      }
    }
  };

  const stopScan = async () => {
    if (scannerRef.current) {
      try {
        await scannerRef.current.stop();
        scannerRef.current.clear();
      } catch {}
      scannerRef.current = null;
    }
    setScanning(false);
  };

  useEffect(() => {
    return () => {
      stopScan();
    };
  }, []);

  return (
    <div className="space-y-4">
      <div className="relative mx-auto w-full max-w-xs aspect-square rounded-xl overflow-hidden border-2 border-border bg-muted">
        <div id={containerRef.current} className="w-full h-full" />
        {!scanning && (
          <div className="absolute inset-0 flex items-center justify-center text-muted-foreground text-sm">
            Camera preview
          </div>
        )}
        {scanning && (
          <>
            {/* Scan frame overlay */}
            <div className="absolute inset-0 pointer-events-none">
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="w-[250px] h-[250px] border-2 border-primary rounded-lg relative">
                  <div className="absolute top-0 left-0 right-0 h-[2px] bg-primary qr-scan-line" />
                </div>
              </div>
            </div>
          </>
        )}
      </div>

      {scanning && (
        <p className="text-center text-sm text-muted-foreground">Align QR code within frame</p>
      )}

      {error && (
        <p className="text-center text-sm text-destructive">{error}</p>
      )}

      <div className="flex justify-center gap-3">
        {!scanning ? (
          <Button variant="outline" className="gap-2" onClick={startScan}>
            <Camera className="h-4 w-4" /> Start Scan
          </Button>
        ) : (
          <Button variant="outline" className="gap-2" onClick={stopScan}>
            <CameraOff className="h-4 w-4" /> Stop Scan
          </Button>
        )}
      </div>
    </div>
  );
}
