import { Link, useLocation } from "react-router-dom";
import { Sun, Moon, Wallet, Shield, User, Menu, X, Loader2, Globe, LogOut, AlertTriangle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useApp } from "@/context/AppContext";
import { useState } from "react";
import { toast } from "sonner";
import { switchToSepolia, SUPPORTED_NETWORK } from "@/utils/network";
import { motion, AnimatePresence } from "framer-motion";

const navLinks = [
  { to: "/", label: "Home" },
  { to: "/issue", label: "Issue", adminOnly: true },
  { to: "/verify", label: "Verify" },
  { to: "/certificates", label: "Certificates" },
  { to: "/history", label: "History", adminOnly: true },
  { to: "/admin/messages", label: "Messages", adminOnly: true },
];

export default function Navbar() {
  const { isDark, toggleTheme, isAdmin, wallet } = useApp();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);

  const filtered = navLinks.filter((l) => !l.adminOnly || isAdmin);

  const handleWalletClick = async () => {
    if (wallet.isConnected) {
      wallet.disconnect();
      toast.success("Wallet disconnected");
    } else {
      await wallet.connect();
      if (wallet.error) {
        toast.error(wallet.error);
      }
    }
  };

  const handleSwitchNetwork = async () => {
    try {
      await switchToSepolia();
      toast.success("Switched to Sepolia");
    } catch {
      toast.error("Failed to switch network");
    }
  };

  return (
    <nav className="sticky top-0 z-50 glass border-b">
      {wallet.isConnected && wallet.isWrongNetwork && (
        <div className="bg-destructive/10 border-b border-destructive/20 px-4 py-2 flex items-center justify-center gap-3 text-sm">
          <AlertTriangle className="h-4 w-4 text-destructive" />
          <span className="text-destructive font-medium">Wrong network — please switch to {SUPPORTED_NETWORK.name}</span>
          <Button variant="destructive" size="sm" className="h-7 text-xs" onClick={handleSwitchNetwork}>
            Switch Network
          </Button>
        </div>
      )}

      <div className="container mx-auto flex h-16 items-center justify-between px-4">
        <Link to="/" className="flex items-center gap-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg gradient-primary">
            <Shield className="h-5 w-5 text-primary-foreground" />
          </div>
          <span className="text-xl font-bold gradient-text">Certi-X</span>
        </Link>

        {/* Desktop links */}
        <div className="hidden md:flex items-center gap-1">
          {filtered.map((l) => (
            <Link
              key={l.to}
              to={l.to}
              className={`relative px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                location.pathname === l.to
                  ? "text-primary"
                  : "text-muted-foreground hover:text-foreground hover:bg-muted"
              }`}
            >
              {l.label}
              {location.pathname === l.to && (
                <motion.div
                  layoutId="nav-indicator"
                  className="absolute inset-0 rounded-lg bg-primary/10"
                  style={{ zIndex: -1 }}
                  transition={{ type: "spring", stiffness: 380, damping: 30 }}
                />
              )}
            </Link>
          ))}
        </div>

        <div className="flex items-center gap-2">
          {wallet.isConnected && !wallet.isWrongNetwork && wallet.network && (
            <span className="hidden sm:inline-flex items-center gap-1 text-xs px-2 py-1 rounded-full bg-success/10 text-success font-medium">
              <Globe className="h-3 w-3" />
              {wallet.network.name}
            </span>
          )}

          {wallet.isConnected && isAdmin && (
            <span className="hidden sm:inline-flex items-center gap-1 text-xs px-2 py-1 rounded-full bg-primary/10 text-primary font-medium">
              <Shield className="h-3 w-3" />
              Admin
            </span>
          )}

          <Button variant="ghost" size="icon" onClick={toggleTheme}>
            {isDark ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
          </Button>

          <Button
            variant={wallet.isConnected ? "outline" : "default"}
            size="sm"
            className="hidden sm:inline-flex gap-1"
            onClick={handleWalletClick}
            disabled={wallet.isConnecting}
          >
            {wallet.isConnecting ? (
              <><Loader2 className="h-4 w-4 animate-spin" /> Connecting...</>
            ) : wallet.isConnected ? (
              <><Wallet className="h-4 w-4" /> {wallet.shortAddress}</>
            ) : (
              <><Wallet className="h-4 w-4" /> Connect Wallet</>
            )}
          </Button>

          <Button variant="ghost" size="icon" className="md:hidden" onClick={() => setMobileOpen(!mobileOpen)}>
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </Button>
        </div>
      </div>

      {/* Mobile menu */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.25 }}
            className="md:hidden border-t bg-card overflow-hidden px-4 pb-4 pt-2 space-y-1"
          >
            {filtered.map((l) => (
              <Link
                key={l.to}
                to={l.to}
                onClick={() => setMobileOpen(false)}
                className={`block px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                  location.pathname === l.to ? "bg-primary/10 text-primary" : "text-muted-foreground hover:bg-muted"
                }`}
              >
                {l.label}
              </Link>
            ))}
            <div className="flex flex-wrap gap-2 pt-2">
              <Button
                variant={wallet.isConnected ? "outline" : "default"}
                size="sm"
                className="gap-1"
                onClick={handleWalletClick}
                disabled={wallet.isConnecting}
              >
                {wallet.isConnecting ? (
                  <><Loader2 className="h-4 w-4 animate-spin" /> Connecting...</>
                ) : wallet.isConnected ? (
                  <><Wallet className="h-4 w-4" /> {wallet.shortAddress}</>
                ) : (
                  <><Wallet className="h-4 w-4" /> Connect</>
                )}
              </Button>
              {wallet.isConnected && (
                <Button variant="ghost" size="sm" className="gap-1 text-xs" onClick={() => { wallet.disconnect(); toast.success("Disconnected"); }}>
                  <LogOut className="h-3.5 w-3.5" /> Disconnect
                </Button>
              )}
            </div>
            {wallet.isConnected && !wallet.isWrongNetwork && wallet.network && (
              <p className="text-xs text-muted-foreground px-3 flex items-center gap-1">
                <Globe className="h-3 w-3" /> {wallet.network.name}
              </p>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
}
