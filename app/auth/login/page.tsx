import { LoginForm } from "@/components/auth/login-form";
import { AuthShell } from "@/components/auth/auth-shell";

export default function LoginPage() {
  return <AuthShell eyebrow="Welcome back" title="Pick up where you left off." description="Sign in to your EventEase workspace and keep everything moving."><LoginForm /></AuthShell>;
}
