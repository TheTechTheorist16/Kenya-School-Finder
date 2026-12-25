import { createFileRoute } from "@tanstack/react-router";
import { Mail, MapPin, MessageSquare } from "lucide-react";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

export const Route = createFileRoute("/contact")({
  head: () => ({
    meta: [
      { title: "Contact Kenya School Finder" },
      {
        name: "description",
        content:
          "Get in touch with the Kenya School Finder team about school data corrections, feedback or partnership enquiries.",
      },
      { property: "og:title", content: "Contact Kenya School Finder" },
      { property: "og:description", content: "Send feedback, corrections or questions to our team." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ContactPage,
});

function ContactPage() {
  const [sending, setSending] = useState(false);

  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSending(true);
    // No contact endpoint exists on the API yet — acknowledge locally.
    setTimeout(() => {
      setSending(false);
      toast.success("Thanks for reaching out", {
        description: "Message noted. We'll respond once the contact service is connected.",
      });
      event.currentTarget?.reset();
    }, 500);
  };

  return (
    <div className="mx-auto w-full max-w-5xl px-4 py-14 sm:px-6 lg:px-8">
      <p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary">Contact</p>
      <h1 className="mt-3 font-display text-3xl font-bold sm:text-4xl">Talk to us</h1>
      <p className="mt-3 max-w-2xl text-muted-foreground">
        Spotted incorrect school data, or want to suggest a feature? Send us a note.
      </p>

      <div className="mt-10 grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        <form onSubmit={onSubmit} className="surface-card grid gap-5 p-6">
          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <Label htmlFor="name" className="mb-1.5 block">
                Full name
              </Label>
              <Input id="name" name="name" required autoComplete="name" className="h-11 rounded-xl" />
            </div>
            <div>
              <Label htmlFor="email" className="mb-1.5 block">
                Email address
              </Label>
              <Input
                id="email"
                name="email"
                type="email"
                required
                autoComplete="email"
                className="h-11 rounded-xl"
              />
            </div>
          </div>
          <div>
            <Label htmlFor="subject" className="mb-1.5 block">
              Subject
            </Label>
            <Input id="subject" name="subject" required className="h-11 rounded-xl" />
          </div>
          <div>
            <Label htmlFor="message" className="mb-1.5 block">
              Message
            </Label>
            <Textarea id="message" name="message" required rows={6} className="rounded-xl" />
          </div>
          <Button type="submit" disabled={sending} className="h-12 justify-self-start rounded-xl px-6">
            {sending ? "Sending…" : "Send message"}
          </Button>
        </form>

        <aside className="grid content-start gap-4">
          <InfoCard icon={Mail} title="Email" body="bgachihi@outlook.com" />
          <InfoCard icon={MessageSquare} title="Data corrections" body="Include the school name and KNEC code so we can verify quickly." />
          <InfoCard icon={MapPin} title="Based in" body="Nairobi, Kenya" />
        </aside>
      </div>
    </div>
  );
}

function InfoCard({
  icon: Icon,
  title,
  body,
}: {
  icon: typeof Mail;
  title: string;
  body: string;
}) {
  return (
    <div className="surface-card flex gap-3 p-5">
      <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-primary-soft text-primary">
        <Icon className="size-5" aria-hidden="true" />
      </span>
      <div>
        <p className="font-display text-sm font-bold">{title}</p>
        <p className="mt-0.5 text-sm text-muted-foreground">{body}</p>
      </div>
    </div>
  );
}
