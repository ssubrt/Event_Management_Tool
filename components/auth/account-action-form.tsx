"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

type Mode = "forgot" | "resend-verification" | "reset" | "invite" | "verify";

export function AccountActionForm({
  mode,
  token = "",
}: {
  mode: Mode;
  token?: string;
}) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const title = {
    forgot: "Reset your password",
    "resend-verification": "Resend verification",
    reset: "Choose a new password",
    invite: "Accept your invitation",
    verify: "Verify your email",
  }[mode];
  const endpoint = {
    forgot: "/api/auth/request-reset",
    "resend-verification": "/api/auth/request-verification",
    reset: "/api/auth/reset",
    invite: "/api/auth/invite",
    verify: "/api/auth/verify",
  }[mode];

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setBusy(true);
    setMessage("");
    try {
      const body =
        mode === "forgot" || mode === "resend-verification"
          ? { email }
          : mode === "invite"
            ? { token, name, password }
            : mode === "reset"
              ? { token, password }
              : { token };
      const response = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Request failed");
      setMessage(result.message || "Done. You can now sign in.");
      if (mode === "reset" || mode === "invite" || mode === "verify")
        window.setTimeout(() => router.push("/auth/login"), 1800);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Request failed");
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="min-h-[calc(100dvh-4rem)] bg-background grid place-items-center p-5">
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle>{title}</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={submit} className="space-y-4">
            {(mode === "forgot" || mode === "resend-verification") && (
              <Input
                type="email"
                required
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="Email address"
                aria-label="Email address"
              />
            )}
            {mode === "invite" && (
              <Input
                required
                value={name}
                onChange={(event) => setName(event.target.value)}
                placeholder="Your name"
                aria-label="Your name"
              />
            )}
            {(mode === "reset" || mode === "invite") && (
              <Input
                type="password"
                required
                minLength={12}
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                placeholder="New password (12+ characters)"
                aria-label="New password"
              />
            )}
            {(mode === "verify" || mode === "reset" || mode === "invite") &&
              !token && (
                <p className="text-sm text-destructive">
                  This link is missing its token.
                </p>
              )}
            <Button
              type="submit"
              className="w-full"
              disabled={
                busy || (["verify", "reset", "invite"].includes(mode) && !token)
              }
            >
              {busy
                ? "Working..."
                : mode === "verify"
                  ? "Verify email"
                  : "Continue"}
            </Button>
            {message && (
              <p role="status" className="text-sm text-muted-foreground">
                {message}
              </p>
            )}
            <Link
              href="/auth/login"
              className="block text-center text-sm text-muted-foreground hover:underline"
            >
              Back to sign in
            </Link>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
