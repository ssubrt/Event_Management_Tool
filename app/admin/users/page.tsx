"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAppSelector } from "@/lib/hooks";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { toast } from "sonner";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

type Role = "ADMIN" | "STAFF" | "EVENT_OWNER";
type Account = {
  id: string;
  name: string | null;
  email: string;
  role: Role;
  createdAt: string;
  _count: { events: number };
};
type Audit = {
  id: string;
  actor: string;
  subject: string;
  before: string | null;
  after: string | null;
  createdAt: string;
};

function UsersContent() {
  const { user, isAuthenticated, isLoading } = useAppSelector(
    (state) => state.auth,
  );
  const router = useRouter();
  const [users, setUsers] = useState<Account[]>([]);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [audit, setAudit] = useState<Audit[]>([]);
  const [inviteEmail, setInviteEmail] = useState("");
  const [inviteRole, setInviteRole] = useState<Role>("STAFF");
  const [inviting, setInviting] = useState(false);
  const [inviteUrl, setInviteUrl] = useState("");

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setPage(1);
      setQuery(search);
    }, 300);
    return () => window.clearTimeout(timer);
  }, [search]);

  useEffect(() => {
    if (isLoading) return;
    if (!isAuthenticated) {
      router.replace("/auth/login");
      return;
    }
    if (user?.role !== "ADMIN") {
      router.replace("/dashboard");
      return;
    }
    const params = new URLSearchParams({ page: String(page) });
    if (query) params.set("search", query);
    fetch(`/api/admin/users?${params}`, { cache: "no-store" })
      .then(async (response) => {
        if (!response.ok) throw new Error("Could not load users");
        return response.json();
      })
      .then((data) => {
        setUsers(data.users);
        setPages(data.pagination?.pages || 1);
      })
      .catch((error) => toast.error(error.message));
    fetch("/api/admin/audit", { cache: "no-store" })
      .then((response) => (response.ok ? response.json() : null))
      .then((data) => {
        if (data) setAudit(data.logs);
      });
  }, [isAuthenticated, isLoading, user?.role, router, page, query]);

  async function changeRole(account: Account, role: Role) {
    setBusyId(account.id);
    try {
      const response = await fetch(`/api/admin/users/${account.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ role }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Role change failed");
      setUsers((previous) =>
        previous.map((item) => (item.id === account.id ? data.user : item)),
      );
      const auditResponse = await fetch("/api/admin/audit", {
        cache: "no-store",
      });
      if (auditResponse.ok) setAudit((await auditResponse.json()).logs);
      toast.success(
        `${account.email} is now ${role.replace("_", " ").toLowerCase()}`,
      );
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Role change failed",
      );
    } finally {
      setBusyId(null);
    }
  }

  async function inviteUser(event: React.FormEvent) {
    event.preventDefault();
    setInviting(true);
    setInviteUrl("");
    try {
      const response = await fetch("/api/admin/invitations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: inviteEmail, role: inviteRole }),
      });
      const result: unknown = await response.json().catch(() => null);
      const resultError =
        typeof result === "object" &&
        result !== null &&
        "error" in result &&
        typeof result.error === "string"
          ? result.error
          : null;
      if (!response.ok)
        throw new Error(
          resultError || `Invitation failed (HTTP ${response.status})`,
        );
      if (
        typeof result !== "object" ||
        result === null ||
        !("inviteUrl" in result) ||
        typeof result.inviteUrl !== "string"
      ) {
        throw new Error("The server returned an invalid invitation response");
      }
      setInviteUrl(result.inviteUrl);
      setInviteEmail("");
      setSearch("");
      setQuery("");
      setPage(1);
      const usersResponse = await fetch("/api/admin/users?page=1", {
        cache: "no-store",
      });
      if (usersResponse.ok) setUsers((await usersResponse.json()).users);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Invitation failed");
    } finally {
      setInviting(false);
    }
  }

  if (isLoading || user?.role !== "ADMIN")
    return <div className="p-8">Loading...</div>;
  return (
    <div className="workspace-page">

      <main className="workspace-main max-w-5xl">
        <header className="mb-8 rounded-3xl bg-[#103d32] px-6 py-9 text-white sm:px-10 sm:py-12">
          <span className="inline-flex rounded-full bg-white/10 px-4 py-2 text-xs font-bold uppercase tracking-[0.16em] text-[#dcebb9]">Administration</span>
          <h1 className="mt-6 text-4xl font-semibold tracking-[-0.05em] sm:text-5xl">People and permissions</h1>
          <p className="mt-4 max-w-xl text-base leading-7 text-white/70">Give each person the access their work requires. Role changes take effect on their next request.</p>
        </header>
        {/* <Card className="mb-7">
          <CardHeader>
            <CardTitle className="text-lg">Invite a team member</CardTitle>
          </CardHeader>
          <CardContent>
            <form
              onSubmit={inviteUser}
              className="flex flex-col gap-3 sm:flex-row"
            >
              <Input
                type="email"
                required
                value={inviteEmail}
                onChange={(event) => setInviteEmail(event.target.value)}
                placeholder="Email address"
                aria-label="Invite email"
                className="flex-1"
              />
              <Select
                value={inviteRole}
                onValueChange={(value) => setInviteRole(value as Role)}
              >
                <SelectTrigger
                  className="w-full sm:w-44"
                  aria-label="Invitation role"
                >
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="EVENT_OWNER">Event Owner</SelectItem>
                  <SelectItem value="STAFF">Staff</SelectItem>
                  <SelectItem value="ADMIN">Admin</SelectItem>
                </SelectContent>
              </Select>
              <Button type="submit" disabled={inviting}>
                {inviting ? "Creating…" : "Create invite link"}
              </Button>
            </form>
            {inviteUrl && (
              <div className="mt-4 grid gap-2">
                <label htmlFor="invite-link" className="text-sm font-medium">Private invitation link</label>
                <div className="flex flex-wrap gap-2">
                  <Input id="invite-link" readOnly value={inviteUrl} onFocus={(event) => event.currentTarget.select()} className="min-w-0 flex-1" />
                  <Button type="button" variant="secondary" onClick={async () => {
                    try {
                      await navigator.clipboard.writeText(inviteUrl);
                      toast.success("Invitation link copied");
                    } catch {
                      toast.error("Select the link to copy it manually");
                    }
                  }}>Copy link</Button>
                </div>
                <p className="text-sm text-muted-foreground">Share privately with the recipient. It expires in 72 hours and works once.</p>
              </div>
            )}
          </CardContent>
        </Card> */}
        <Input
          className="mb-6 max-w-sm bg-card shadow-[0_5px_20px_rgba(9,45,36,0.04)]"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Search name or email"
          aria-label="Search users"
        />
        <Card>
          <CardHeader>
            <CardTitle>Team accounts</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {users.map((account) => (
              <div
                key={account.id}
                className="flex flex-col gap-3 rounded-2xl bg-background p-5 sm:flex-row sm:items-center sm:justify-between"
              >
                <div>
                  <div className="font-semibold">
                    {account.name || account.email}
                  </div>
                  <div className="text-sm text-muted-foreground">
                    {account.email} · {account._count.events} events
                  </div>
                </div>
                <Select
                  value={account.role}
                  onValueChange={(value) => changeRole(account, value as Role)}
                  disabled={busyId === account.id || account.id === user.id}
                >
                  <SelectTrigger
                    className="w-44"
                    aria-label={`Role for ${account.email}`}
                  >
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="EVENT_OWNER">Event Owner</SelectItem>
                    <SelectItem value="STAFF">Staff</SelectItem>
                    <SelectItem value="ADMIN">Admin</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            ))}
            {users.length === 0 && (
              <p className="py-8 text-center text-sm text-muted-foreground">
                No matching users found.
              </p>
            )}
          </CardContent>
        </Card>
        {pages > 1 && (
          <div className="mt-5 flex items-center justify-end gap-3">
            <Button
              variant="outline"
              disabled={page === 1}
              onClick={() => setPage(page - 1)}
            >
              Previous
            </Button>
            <span className="text-sm text-muted-foreground">
              Page {page} of {pages}
            </span>
            <Button
              variant="outline"
              disabled={page >= pages}
              onClick={() => setPage(page + 1)}
            >
              Next
            </Button>
          </div>
        )}
        <Card className="mt-8">
          <CardHeader>
            <CardTitle className="text-lg">Access history</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {audit.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                No role changes recorded yet.
              </p>
            ) : (
              audit.map((item) => (
                <div
                  key={item.id}
                  className="flex flex-col gap-1 pb-3 text-sm last:pb-0"
                >
                  <span>
                    <strong>{item.actor}</strong> changed{" "}
                    <strong>{item.subject}</strong> from{" "}
                    {item.before?.replace("_", " ").toLowerCase()} to{" "}
                    {item.after?.replace("_", " ").toLowerCase()}
                  </span>
                  <time
                    className="text-xs text-muted-foreground"
                    dateTime={item.createdAt}
                  >
                    {new Date(item.createdAt).toLocaleString()}
                  </time>
                </div>
              ))
            )}
          </CardContent>
        </Card>
      </main>
    </div>
  );
}

export default function UsersPage() {
  return <UsersContent />;
}
