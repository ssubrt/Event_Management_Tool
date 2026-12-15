import { LoginForm } from "@/components/auth/login-form";

export default function LoginPage() {
  return (
    <div className="min-h-[calc(100dvh-4rem)] bg-background flex items-center justify-center p-5">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="mx-auto mb-5 grid h-11 w-11 place-items-center rounded-xl bg-slate-900 font-bold text-white">E</div>
          <h1 className="text-3xl font-semibold tracking-tight text-foreground mb-2">Welcome back</h1>
          <p className="text-muted-foreground">Sign in to your EventEase workspace</p>
        </div>
        <LoginForm />
      </div>
    </div>
  );
}
