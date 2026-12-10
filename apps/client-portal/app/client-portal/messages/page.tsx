"use client";

import * as React from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { ClientList } from "../_components/client-list";
import { Loader2, Send } from "lucide-react";

export default function MessagesPage() {
  const [subject, setSubject] = React.useState("");
  const [text, setText] = React.useState("");
  const [sending, setSending] = React.useState(false);
  const [refreshKey, setRefreshKey] = React.useState(0);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!subject.trim() || !text.trim() || sending) return;
    setSending(true);
    try {
      const res = await fetch("/api/client/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ subject, text }),
      });
      if (res.ok) {
        setSubject("");
        setText("");
        setRefreshKey((k) => k + 1);
      }
    } finally {
      setSending(false);
    }
  }

  return (
    <div className="space-y-6">
      <Card className="shadow-soft">
        <CardHeader>
          <CardTitle className="text-lg">New Message</CardTitle>
          <CardDescription>Send a message directly to the Pro-Vent team.</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="subject">Subject</Label>
              <Input
                id="subject"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder="What is this about?"
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="message">Message</Label>
              <Textarea
                id="message"
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder="How can we help you?"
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

      <ClientList
        key={refreshKey}
        endpoint="/api/client/messages"
        title="Messages"
        description="Communication from the Pro-Vent team"
        columns={[
          { key: "from", label: "From" },
          { key: "subject", label: "Subject" },
          { key: "text", label: "Preview", format: (v: unknown) => String(v).slice(0, 60) + (String(v).length > 60 ? "..." : "") },
          { key: "time", label: "Received" },
          { key: "status", label: "Status" },
        ]}
      />
    </div>
  );
}
