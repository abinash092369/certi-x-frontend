import { useApp } from "@/context/AppContext";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { CheckCircle, Clock, MessageSquare, ShieldAlert } from "lucide-react";
import { motion } from "framer-motion";
import PageTransition from "@/components/PageTransition";
import { Skeleton } from "@/components/ui/skeleton";

export default function AdminMessages() {
  const { supportMessages, markMessageResolved, isAdmin, wallet } = useApp();

  if (!wallet.isConnected || !isAdmin) {
    return (
      <PageTransition>
        <div className="container mx-auto px-4 py-12 max-w-xl text-center space-y-4">
          <ShieldAlert className="h-12 w-12 mx-auto text-destructive" />
          <h2 className="text-2xl font-bold">Admin Only</h2>
          <p className="text-muted-foreground">Only admins can view support messages.</p>
        </div>
      </PageTransition>
    );
  }

  return (
    <PageTransition>
      <div className="container mx-auto px-4 py-12 max-w-3xl space-y-6">
        <div className="flex items-center gap-3">
          <MessageSquare className="h-6 w-6 text-primary" />
          <h1 className="text-3xl font-bold">Support Messages</h1>
        </div>

        {supportMessages.length === 0 ? (
          <div className="space-y-4">
            {[0, 1].map((i) => (
              <Card key={i} className="glass-card">
                <CardContent className="p-5 space-y-3">
                  <Skeleton className="h-5 w-1/3" />
                  <Skeleton className="h-4 w-full" />
                  <Skeleton className="h-4 w-2/3" />
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <div className="space-y-4">
            {supportMessages.map((msg, i) => (
              <motion.div
                key={msg.id}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.06, duration: 0.35 }}
              >
                <Card className={`glass-card border-border/50 ${msg.resolved ? "opacity-60" : ""}`}>
                  <CardContent className="p-5 space-y-3">
                    <div className="flex items-start justify-between">
                      <div className="space-y-1">
                        <p className="font-semibold">{msg.name}</p>
                        {msg.certificateId && (
                          <p className="text-xs text-muted-foreground font-mono">Cert: {msg.certificateId}</p>
                        )}
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs text-muted-foreground">
                          {new Date(msg.timestamp).toLocaleString()}
                        </span>
                        {msg.resolved ? (
                          <span className="inline-flex items-center gap-1 text-xs text-success px-2 py-0.5 rounded-full bg-success/10">
                            <CheckCircle className="h-3 w-3" /> Resolved
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-xs text-accent px-2 py-0.5 rounded-full bg-accent/10">
                            <Clock className="h-3 w-3" /> Pending
                          </span>
                        )}
                      </div>
                    </div>
                    <p className="text-sm text-foreground">{msg.message}</p>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="text-xs"
                      onClick={() => markMessageResolved(msg.id)}
                    >
                      {msg.resolved ? "Mark as Pending" : "Mark as Resolved"}
                    </Button>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </PageTransition>
  );
}
