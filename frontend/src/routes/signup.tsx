import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { lovable } from "@/integrations/lovable/index";
import { useAuth } from "@/context/AuthContext";
import { AuthShell, FieldError } from "@/components/Auth/AuthShell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export const Route = createFileRoute("/signup")({
  head: () => ({
    meta: [
      { title: "Create an account — Kenya School Finder" },
      {
        name: "description",
        content: "Create a free Kenya School Finder account to save your senior school planning.",
      },
      { property: "og:title", content: "Create an account — Kenya School Finder" },
      { property: "og:description", content: "Create a free Kenya School Finder account." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: SignupPage,
});

function SignupPage() {
  const navigate = useNavigate();
  const { user, loading } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [errors, setErrors] = useState<{
    email?: string;
    password?: string;
    confirm?: string;
    form?: string;
  }>({});
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);

  useEffect(() => {
    if (!loading && user) void navigate({ to: "/account", replace: true });
  }, [loading, user, navigate]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const next: typeof errors = {};
    if (!email.trim()) next.email = "Enter your email address.";
    else if (!/^\S+@\S+\.\S+$/.test(email.trim())) next.email = "Enter a valid email address.";
    if (!password) next.password = "Choose a password.";
    else if (password.length < 8) next.password = "Use at least 8 characters.";
    if (!confirm) next.confirm = "Re-enter your password.";
    else if (confirm !== password) next.confirm = "The two passwords don't match.";
    setErrors(next);
    if (Object.keys(next).length > 0) return;

    setBusy(true);
    const { data, error } = await supabase.auth.signUp({
      email: email.trim(),
      password,
      options: { emailRedirectTo: window.location.origin },
    });
    setBusy(false);

    if (error) {
      setErrors({
        form: error.message.toLowerCase().includes("already")
          ? "An account with that email already exists. Try logging in instead."
          : error.message,
      });
      return;
    }
    if (data.session) {
      void navigate({ to: "/account", replace: true });
      return;
    }
    setSent(true);
  };

  const googleSignIn = async () => {
    setBusy(true);
    const result = await lovable.auth.signInWithOAuth("google", {
      redirect_uri: window.location.origin,
    });
    if (result.error) {
      setBusy(false);
      setErrors({ form: "Google sign-in didn't complete. Please try again." });
      return;
    }
    if (result.redirected) return;
    void navigate({ to: "/account", replace: true });
  };

  return (
    <AuthShell
      eyebrow="Account"
      title="Create your account"
      description="An account is optional — the school finder stays free to use either way."
      footer={
        <p>
          Already have an account?{" "}
          <Link to="/login" className="font-semibold text-primary hover:underline">
            Log in
          </Link>
        </p>
      }
    >
      {sent ? (
        <div className="space-y-3">
          <h2 className="font-display text-lg font-semibold">Check your email</h2>
          <p className="text-sm text-muted-foreground">
            We sent a confirmation link to <strong>{email.trim()}</strong>. Click it to finish
            creating your account, then come back and log in.
          </p>
          <Button asChild variant="outline" className="h-11 w-full rounded-xl">
            <Link to="/login">Go to login</Link>
          </Button>
        </div>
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
            <Label htmlFor="email">Email</Label>
            <Input
              id="email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="mt-1.5 h-11"
            />
            <FieldError message={errors.email} />
          </div>

          <div>
            <Label htmlFor="password">Password</Label>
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
            <Label htmlFor="confirm">Confirm password</Label>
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
            {busy ? "Creating account…" : "Create account"}
          </Button>

          <Button
            type="button"
            variant="outline"
            disabled={busy}
            onClick={googleSignIn}
            className="h-11 w-full rounded-xl"
          >
            Continue with Google
          </Button>
        </form>
      )}
    </AuthShell>
  );
}
