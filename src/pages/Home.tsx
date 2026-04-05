import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Award, ShieldCheck, Clock, PlusCircle, Search, Wallet } from "lucide-react";
import { useApp } from "@/context/AppContext";
import { toast } from "sonner";
import { motion } from "framer-motion";
import PageTransition from "@/components/PageTransition";
import { useCountUp } from "@/hooks/useCountUp";

export default function Home() {
  const { certificates, isAdmin, wallet } = useApp();
  const verified = certificates.length;
  const pending = 0;

  const totalAnim = useCountUp(certificates.length);
  const verifiedAnim = useCountUp(verified);
  const pendingAnim = useCountUp(pending);

  const stats = [
    { label: "Certificates Issued", value: totalAnim, icon: Award, color: "text-primary" },
    { label: "Verified", value: verifiedAnim, icon: ShieldCheck, color: "text-success" },
    { label: "Pending", value: pendingAnim, icon: Clock, color: "text-accent" },
  ];

  return (
    <PageTransition>
      <div className="container mx-auto px-4 py-12 space-y-16">
        {/* Hero */}
        <section className="text-center space-y-6 max-w-3xl mx-auto">
          <motion.h1
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
            className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight"
          >
            <span className="gradient-text">Blockchain Certificate</span>
            <br />
            Verification System
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="text-lg text-muted-foreground max-w-2xl mx-auto"
          >
            Secure, tamper-proof certificate verification using blockchain technology. Issue, verify, and manage academic credentials with confidence.
          </motion.p>

          {/* Wallet status */}
          <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.2, duration: 0.3 }}>
            {wallet.isConnected ? (
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-success/10 border border-success/20 text-success text-sm font-medium">
                <Wallet className="h-4 w-4" />
                Connected: {wallet.shortAddress}
                {wallet.network && <span className="text-xs opacity-75">({wallet.network.name})</span>}
              </div>
            ) : (
              <Button
                variant="outline"
                size="sm"
                className="gap-1"
                onClick={async () => {
                  await wallet.connect();
                  if (wallet.error) toast.error(wallet.error);
                }}
              >
                <Wallet className="h-4 w-4" /> Connect Wallet to Get Started
              </Button>
            )}
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.25, duration: 0.4 }}
            className="flex flex-wrap justify-center gap-4"
          >
            {isAdmin && (
              <Button variant="gradient" size="lg" asChild>
                <Link to="/issue">
                  <PlusCircle className="h-5 w-5" />
                  Issue Certificate
                </Link>
              </Button>
            )}
            <Button variant="outline" size="lg" asChild>
              <Link to="/verify">
                <Search className="h-5 w-5" />
                Verify Certificate
              </Link>
            </Button>
          </motion.div>
        </section>

        {/* Stats */}
        <section className="grid grid-cols-1 sm:grid-cols-3 gap-6 max-w-4xl mx-auto">
          {stats.map((s, i) => (
            <motion.div
              key={s.label}
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.3 + i * 0.1, ease: [0.22, 1, 0.36, 1] }}
              whileHover={{ y: -4, transition: { duration: 0.2 } }}
            >
              <Card className="glass-card border-border/50 shadow-sm">
                <CardContent className="flex items-center gap-4 p-6">
                  <div className={`flex h-12 w-12 items-center justify-center rounded-2xl bg-muted ${s.color}`}>
                    <s.icon className="h-6 w-6" />
                  </div>
                  <div>
                    <p className="text-3xl font-bold tabular-nums">{s.value}</p>
                    <p className="text-sm text-muted-foreground">{s.label}</p>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </section>

        {/* Features */}
        <section className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-5xl mx-auto">
          {[
            { title: "Immutable Records", desc: "Certificates stored on blockchain cannot be altered or forged." },
            { title: "IPFS Storage", desc: "Certificate data stored on IPFS for decentralized, permanent access." },
            { title: "Instant Verification", desc: "Verify any certificate in seconds with a unique ID or QR code." },
          ].map((f, i) => (
            <motion.div
              key={f.title}
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.5 + i * 0.1 }}
              whileHover={{ y: -4, transition: { duration: 0.2 } }}
            >
              <Card className="glass-card border-border/50 h-full">
                <CardContent className="p-6 space-y-2">
                  <h3 className="font-semibold text-lg">{f.title}</h3>
                  <p className="text-sm text-muted-foreground">{f.desc}</p>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </section>
      </div>
    </PageTransition>
  );
}
