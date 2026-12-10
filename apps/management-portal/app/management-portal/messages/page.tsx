"use client";

import * as React from "react";
import { motion } from "motion/react";
import { GenericTable } from "../_components/generic-table";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Loader2, Send } from "lucide-react";

type Message = {
  id: string;
  client: string;
  from: string;
  subject: string;
  text: string;
  time: string;
  status: "read" | "unread";
};

export default function MessagesManagementPage() {
  const [messages, setMessages] = React.useState<Message[] | null>(null);
  const [clientEmail, setClientEmail] = React.useState("");
  const [subject, setSubject] = React.useState("");
  const [text, setText] = React.useState("");
  const [sending, setSending] = React.useState(false);

  async function sendMessage(e: React.FormEvent) {
    e.preventDefault();
    if (!clientEmail.trim() || !subject.trim() || !text.trim() || sending) return;
    setSending(true);
    try {
      const res = await fetch("/api/management/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ clientEmail, subject, text }),
      });
      if (res.ok) {
        setClientEmail("");
        setSubject("");
        setText("");
        await fetchMessages();
      }
    } finally {
      setSending(false);
    }
  }

  async function fetchMessages() {
    const res = await fetch("/api/management/messages");
    if (res.ok) {
      const data = await res.json();
      setMessages(Array.isArray(data) ? (data as Message[]) : []);
    } else {
      setMessages([]);
    }
  }

  React.useEffect(() => {
    fetchMessages();
  }, []);

  if (!messages) {
    return (
      <div className="flex h-64 items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-primary border-t-transparent" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
      >
        <h2 className="text-3xl font-bold tracking-tight">Messages</h2>
        <p className="text-muted-foreground">Centralize client communication.</p>
      </motion.div>

      <Card className="shadow-soft">
        <CardHeader>
          <CardTitle className="text-lg">Send Message</CardTitle>
          <CardDescription>Reply directly to a client.</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={sendMessage} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="clientEmail">Client Email</Label>
              <Input
                id="clientEmail"
                value={clientEmail}
                onChange={(e) => setClientEmail(e.target.value)}
                placeholder="client@example.com"
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="subject">Subject</Label>
              <Input
                id="subject"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder="Subject"
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="replyText">Message</Label>
              <Textarea
                id="replyText"
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder="Write your reply..."
                rows={4}
                required
              />
            </div>
            <Button type="submit" disabled={sending} className="gap-2">
              {sending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
              Send Message
            </Button>
          </form>
        </CardContent>
      </Card>

      <GenericTable
        title="All Messages"
        description={`${messages.length} message${messages.length === 1 ? "" : "s"} across clients`}
        items={messages}
        columns={[
          { key: "from", label: "From" },
          { key: "client", label: "Client" },
          { key: "subject", label: "Subject" },
          { key: "text", label: "Preview" },
          { key: "time", label: "Time" },
        ]}
        statusOptions={["read", "unread"]}
        api="/api/management/messages"
        onUpdate={fetchMessages}
      />
    </div>
  );
}
