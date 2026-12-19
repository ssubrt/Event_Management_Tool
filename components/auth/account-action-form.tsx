"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { PasswordInput } from "@/components/auth/password-input";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export function AccountActionForm({ token = "" }: { token?: string }) {
  const router = useRouter();
  const [name, setName] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    if (!token || busy) return;
    setBusy(true);
    setError("");
    try {
      const response = await fetch("/api/auth/invite", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, name, password }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Could not accept the invitation");
      router.replace("/auth/login");
    } catch (error) {
      setError(error instanceof Error ? error.message : "Could not accept the invitation");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div>
      <Card className="w-full max-w-md shadow-none">
        <CardHeader><CardTitle>Accept your invitation</CardTitle></CardHeader>
        <CardContent>
          <form onSubmit={submit} className="space-y-5">
            <div className="space-y-2">
              <Label htmlFor="invite-name">Full name</Label>
              <Input id="invite-name" autoComplete="name" required value={name} onChange={(event) => setName(event.target.value)} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="invite-password">Password</Label>
              <PasswordInput id="invite-password" autoComplete="new-password" required minLength={12} value={password} onChange={(event) => setPassword(event.target.value)} placeholder="At least 12 characters" />
            </div>
            {(!token || error) && <p role="alert" className="text-sm text-destructive">{error || "This invitation is missing its token."}</p>}
            <Button type="submit" className="w-full" disabled={busy || !token}>
              {busy ? "Accepting…" : "Accept invitation"}
            </Button>
            <Link href="/auth/login" className="block text-center text-sm text-muted-foreground hover:underline">Back to sign in</Link>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
