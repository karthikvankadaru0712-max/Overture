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
import { registerSchema, type RegisterInput } from "@/lib/schemas/auth";

export default function Register() {
  const navigate = useNavigate();
  const [serverError, setServerError] = useState<string | null>(null);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [checkEmail, setCheckEmail] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RegisterInput>({ resolver: zodResolver(registerSchema) });

  async function onSubmit(values: RegisterInput) {
    setServerError(null);
    try {
      const result = await authApi.signUpWithPassword(values.email, values.password);
      // Supabase requires email confirmation by default. If a session came
      // back immediately, confirmation is off in this project and we can
      // go straight to onboarding; otherwise, ask them to check their inbox.
      if (result.session) {
        navigate("/onboarding");
      } else {
        setCheckEmail(true);
      }
    } catch (err) {
      setServerError(err instanceof Error ? err.message : "Couldn't create your account. Try again.");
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

  if (checkEmail) {
    return (
      <AuthLayout
        title="Check your email"
        subtitle="We've sent a confirmation link — click it to activate your account."
        footer={
          <Link to="/login" className="font-medium text-signal-dark hover:underline">
            Back to log in
          </Link>
        }
      >
        <p className="text-sm text-ink-500">
          Didn't get it? Check your spam folder, or try registering again in a few minutes.
        </p>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout
      title="Create your account"
      subtitle="Build a profile once. Tailor it to every opportunity after."
      footer={
        <>
          Already have an account?{" "}
          <Link to="/login" className="font-medium text-signal-dark hover:underline">
            Log in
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
          <FormField label="Full name" htmlFor="fullName" error={errors.fullName?.message}>
            <Input id="fullName" autoComplete="name" {...register("fullName")} />
          </FormField>

          <FormField label="Email" htmlFor="email" error={errors.email?.message}>
            <Input id="email" type="email" autoComplete="email" {...register("email")} />
          </FormField>

          <FormField label="Password" htmlFor="password" error={errors.password?.message} hint="At least 8 characters">
            <Input id="password" type="password" autoComplete="new-password" {...register("password")} />
          </FormField>

          <FormField label="Confirm password" htmlFor="confirmPassword" error={errors.confirmPassword?.message}>
            <Input id="confirmPassword" type="password" autoComplete="new-password" {...register("confirmPassword")} />
          </FormField>

          {serverError && (
            <p role="alert" className="rounded border border-warn/30 bg-warn/5 px-3 py-2 text-sm text-warn">
              {serverError}
            </p>
          )}

          <Button type="submit" className="w-full" disabled={isSubmitting}>
            {isSubmitting ? "Creating account…" : "Create account"}
          </Button>
        </form>
      </div>
    </AuthLayout>
  );
}
