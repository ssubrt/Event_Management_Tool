import { RegisterForm } from "@/components/auth/register-form";
import { AuthShell } from "@/components/auth/auth-shell";

export default function RegisterPage() {
  return <AuthShell eyebrow="Get started" title="Your best event starts here." description="Create an account to plan events, welcome guests, and work with your team."><RegisterForm /></AuthShell>;
}
