"use client";

import { useState, type FormEvent } from "react";
import { Mail, MapPin, MessageSquare, Send } from "lucide-react";
import { toast } from "sonner";
import { PublicShell } from "@/components/layout/PublicShell";
import { Badge, Button, Card, Input, Textarea } from "@/components/ui/primitives";

export default function ContactPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    toast.success("Message received! Our support team will reply within 24 hours.");
    setName("");
    setEmail("");
    setSubject("");
    setMessage("");
  };

  return (
    <PublicShell>
      <div className="mx-auto max-w-5xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="text-center">
          <Badge variant="indigo">Contact Us</Badge>
          <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-slate-950 sm:text-4xl">
            Get in touch with PixelMart
          </h1>
          <p className="mx-auto mt-3 max-w-xl text-sm text-slate-600">
            Questions about digital licenses, seller verification, or order support? Send us a note.
          </p>
        </div>

        <div className="mt-12 grid gap-8 md:grid-cols-12">
          <div className="space-y-4 md:col-span-5">
            <Card className="p-6">
              <Mail className="h-5 w-5 text-indigo-600" />
              <h2 className="mt-3 text-sm font-bold text-slate-950">Support Email</h2>
              <p className="mt-1 text-sm text-slate-600">support@pixelmart.studio</p>
            </Card>
            <Card className="p-6">
              <MessageSquare className="h-5 w-5 text-indigo-600" />
              <h2 className="mt-3 text-sm font-bold text-slate-950">Creator Onboarding</h2>
              <p className="mt-1 text-sm text-slate-600">creators@pixelmart.studio</p>
            </Card>
            <Card className="p-6">
              <MapPin className="h-5 w-5 text-indigo-600" />
              <h2 className="mt-3 text-sm font-bold text-slate-950">Headquarters</h2>
              <p className="mt-1 text-sm text-slate-600">Dhaka, Bangladesh (Remote-First)</p>
            </Card>
          </div>

          <Card className="p-6 sm:p-8 md:col-span-7">
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600">
                    Your Name
                  </label>
                  <Input
                    required
                    placeholder="Jane Doe"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600">
                    Email
                  </label>
                  <Input
                    type="email"
                    required
                    placeholder="jane@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                </div>
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600">
                  Subject
                </label>
                <Input
                  required
                  placeholder="Order inquiry or seller question"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600">
                  Message
                </label>
                <Textarea
                  required
                  placeholder="How can we help?"
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                />
              </div>
              <Button type="submit" variant="primary" size="lg">
                <Send className="h-4 w-4" />
                Send Message
              </Button>
            </form>
          </Card>
        </div>
      </div>
    </PublicShell>
  );
}
