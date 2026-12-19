import { AccountActionForm } from "@/components/auth/account-action-form";
import { AuthShell } from "@/components/auth/auth-shell";
export default function Page({
  searchParams,
}: {
  searchParams: { token?: string };
}) {
  return <AuthShell eyebrow="Team invitation" title="Welcome to the team." description="Set up your account to start working together on EventEase."><AccountActionForm token={searchParams.token} /></AuthShell>;
}
