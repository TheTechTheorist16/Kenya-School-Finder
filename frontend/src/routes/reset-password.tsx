import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { AuthShell, FieldError } from "@/components/Auth/AuthShell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export const Route = createFileRoute("/reset-password")({
  head: () => ({
    meta: [
      { title: "Choose a new password — Kenya School Finder" },
      {
        name: "description",
        content: "Set a new password for your Kenya School Finder account.",
      },
      { property: "og:title", content: "Choose a new password — Kenya School Finder" },
      { property: "og:description", content: "Set a new password for your account." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ResetPasswordPage,
});

function ResetPasswordPage() {
  const navigate = useNavigate();
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [errors, setErrors] = useState<{ password?: string; confirm?: string; form?: string }>({});
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const next: typeof errors = {};
    if (password.length < 8) next.password = "Use at least 8 characters.";
    if (confirm !== password) next.confirm = "The two passwords don't match.";
    setErrors(next);
    if (Object.keys(next).length > 0) return;

    setBusy(true);
    const { error } = await supabase.auth.updateUser({ password });
    setBusy(false);
    if (error) {
      setErrors({
        form:
          "We couldn't update your password. The reset link may have expired — request a new one.",
      });
      return;
    }
    setDone(true);
    setTimeout(() => void navigate({ to: "/account", replace: true }), 1200);
  };

  return (
    <AuthShell
      eyebrow="Account"
      title="Choose a new password"
      description="Open this page from the reset link we emailed you."
      footer={
        <p>
          Need a new link?{" "}
          <Link to="/forgot-password" className="font-semibold text-primary hover:underline">
            Request one
          </Link>
        </p>
      }
    >
      {done ? (
        <p className="text-sm text-muted-foreground">
          Password updated. Taking you to your account…
        </p>
      ) : (
        <form onSubmit={submit} noValidate className="space-y-4">
          {errors.form ? (
            <p
              role="alert"
              className="rounded-lg bg-destructive/10 px-3 py-2 text-sm text-destructive"
            >
              {errors.form}
            </p>
          ) : null}
          <div>
            <Label htmlFor="password">New password</Label>
            <Input
              id="password"
              type="password"
              autoComplete="new-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="mt-1.5 h-11"
            />
            <FieldError message={errors.password} />
          </div>
          <div>
            <Label htmlFor="confirm">Confirm new password</Label>
            <Input
              id="confirm"
              type="password"
              autoComplete="new-password"
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
              className="mt-1.5 h-11"
            />
            <FieldError message={errors.confirm} />
          </div>
          <Button type="submit" disabled={busy} className="h-11 w-full rounded-xl">
            {busy ? "Updating…" : "Update password"}
          </Button>
        </form>
      )}
    </AuthShell>
  );
}
