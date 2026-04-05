import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";

import { HelpCircle, Send } from "lucide-react";
import { useApp } from "@/context/AppContext";
import { toast } from "sonner";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";

export default function HelpForm() {
  const { addSupportMessage } = useApp();
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ name: "", certificateId: "", message: "" });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim() || !form.message.trim()) {
      toast.error("Please fill in name and message");
      return;
    }
    try {
      await addSupportMessage({
        name: form.name.trim(),
        certificateId: form.certificateId.trim(),
        message: form.message.trim(),
      });
      toast.success("Message sent! Our team will review it.");
      setForm({ name: "", certificateId: "", message: "" });
      setOpen(false);
    } catch {
      // error toast already shown in context
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm" className="gap-1 fixed bottom-6 right-6 z-50 shadow-lg">
          <HelpCircle className="h-4 w-4" /> Help
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <HelpCircle className="h-5 w-5" /> Report an Issue
          </DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="help-name">Name *</Label>
            <Input id="help-name" placeholder="Your name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="help-certid">Certificate ID *</Label>
            <Input id="help-certid" placeholder="e.g. CERT-2024-001" value={form.certificateId} onChange={(e) => setForm({ ...form, certificateId: e.target.value })} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="help-message">Message *</Label>
            <Textarea id="help-message" placeholder="Describe your issue..." rows={4} value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} />
          </div>
          <Button type="submit" variant="gradient" className="w-full gap-2">
            <Send className="h-4 w-4" /> Submit
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
