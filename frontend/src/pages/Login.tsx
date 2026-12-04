import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import AuthLayout from "@/components/auth/AuthLayout";
import GoogleAuthButton from "@/components/auth/GoogleAuthButton";
import { FormField } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { authApi } from "@/services/api/authApi";
import { loginSchema, type LoginInput } from "@/lib/schemas/auth";

export default function Login() {
  const navigate = useNavigate();
  const [serverError, setServerError] = useState<string | null>(null);
  const [googleLoading, setGoogleLoading] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginInput>({ resolver: zodResolver(loginSchema) });

  async function onSubmit(values: LoginInput) {
    setServerError(null);
    try {
      await authApi.signInWithPassword(values.email, values.password);
      navigate("/profile");
    } catch (err) {
      setServerError(err instanceof Error ? err.message : "Couldn't sign you in. Try again.");
    }
  }

  async function handleGoogle() {
    setServerError(null);
    setGoogleLoading(true);
    try {
      await authApi.signInWithGoogle();
    } catch (err) {
      setServerError(err instanceof Error ? err.message : "Couldn't start Google sign-in.");
      setGoogleLoading(false);
    }
  }

  return (
    <AuthLayout
      title="Log in"
      subtitle="Welcome back — let's see what's changed since your last analysis."
      footer={
        <>
          Don't have an account?{" "}
          <Link to="/register" className="font-medium text-signal-dark hover:underline">
            Create one
          </Link>
        </>
      }
    >
      <div className="space-y-4">
        <GoogleAuthButton onClick={handleGoogle} loading={googleLoading} />

        <div className="flex items-center gap-3">
          <div className="h-px flex-1 bg-hairline" />
          <span className="text-xs text-ink-300">or</span>
          <div className="h-px flex-1 bg-hairline" />
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
          <FormField label="Email" htmlFor="email" error={errors.email?.message}>
            <Input id="email" type="email" autoComplete="email" {...register("email")} />
          </FormField>

          <FormField label="Password" htmlFor="password" error={errors.password?.message}>
            <Input id="password" type="password" autoComplete="current-password" {...register("password")} />
          </FormField>

          <div className="flex justify-end">
            <Link to="/reset-password" className="text-xs text-ink-500 hover:text-ink hover:underline">
              Forgot password?
            </Link>
          </div>

          {serverError && (
            <p role="alert" className="rounded border border-warn/30 bg-warn/5 px-3 py-2 text-sm text-warn">
              {serverError}
            </p>
          )}

          <Button type="submit" className="w-full" disabled={isSubmitting}>
            {isSubmitting ? "Logging in…" : "Log in"}
          </Button>
        </form>
      </div>
    </AuthLayout>
  );
}
