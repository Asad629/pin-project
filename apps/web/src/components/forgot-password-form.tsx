"use client";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Spinner } from "@/components/ui/spinner";
import { api } from "@/lib/api";
import { useAuthStore } from "@/lib/stores";
import type { Tenant, User } from "@pin/contracts/entities";
import { useQueryClient } from "@tanstack/react-query";
import { Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";

type Step = "email" | "otp" | "new-password";

const CODE_LENGTH = 6;

function maskEmail(email: string): string {
  if (!email) return "";
  const [user, domain] = email.split("@");
  if (!user || !domain) return email;
  return `${user[0]}${"*".repeat(Math.max(0, user.length - 1))}@${domain}`;
}

function validateNewPassword(password: string): string[] {
  const errors: string[] = [];
  if (password.length < 8)
    errors.push("Password must be at least 8 characters");
  if (!/[A-Za-z]/.test(password))
    errors.push("Password must contain at least one letter");
  if (!/\d/.test(password))
    errors.push("Password must contain at least one number");
  return errors;
}

export function ForgotPasswordForm() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { setAuth, setTenant } = useAuthStore();
  const { theme, setTheme } = useTheme();

  const [step, setStep] = useState<Step>("email");
  const [email, setEmail] = useState("");
  const [isSetupFlow, setIsSetupFlow] = useState(false);
  const [code, setCode] = useState("");
  const [resetToken, setResetToken] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [hasResent, setHasResent] = useState(false);

  const codeInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (step === "otp") {
      codeInputRef.current?.focus();
    }
  }, [step]);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const emailParam = params.get("email");
    const setupParam = params.get("setup") === "true";

    if (emailParam) {
      setEmail(emailParam);
    }
    if (setupParam) {
      setIsSetupFlow(true);
    }
    if (emailParam && setupParam) {
      setStep("otp");
    }
  }, []);

  const errorMessage = (err: unknown, fallback: string) =>
    err instanceof Error ? err.message : fallback;

  const handleSubmitEmail = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setIsLoading(true);
    try {
      await api.initResetPassword(email.trim());
      setStep("otp");
      setHasResent(false);
    } catch (err) {
      setError(
        errorMessage(
          err,
          isSetupFlow
            ? "Failed to send setup code. Please try again."
            : "Failed to send reset email. Please try again.",
        ),
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleVerifyCode = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setIsLoading(true);
    try {
      await api.verifyResetToken(email.trim(), code);
      setResetToken(code);
      setStep("new-password");
    } catch (err) {
      setError(errorMessage(err, "Failed to verify code. Please try again."));
    } finally {
      setIsLoading(false);
    }
  };

  const handleResendCode = async () => {
    if (hasResent || isLoading) return;
    setError("");
    setIsLoading(true);
    try {
      await api.initResetPassword(email.trim());
      setHasResent(true);
    } catch (err) {
      setError(errorMessage(err, "Failed to resend code. Please try again."));
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmitNewPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    const passwordErrors = validateNewPassword(newPassword);
    if (passwordErrors.length > 0) {
      setError(passwordErrors[0]);
      return;
    }
    if (newPassword !== confirmPassword) {
      setError("Passwords do not match");
      return;
    }

    setIsLoading(true);
    try {
      const tokens = await api.confirmResetPassword(
        email.trim(),
        newPassword,
        resetToken,
      );
      setAuth(tokens.accessToken, tokens.refreshToken, tokens.user as User);
      setTenant(tokens.tenant as Tenant);
      queryClient.clear();
      router.replace("/overview");
    } catch (err) {
      setError(
        errorMessage(
          err,
          isSetupFlow
            ? "Failed to create password. Please try again."
            : "Failed to reset password. Please try again.",
        ),
      );
    } finally {
      setIsLoading(false);
    }
  };

  const pageClassName =
    "relative min-h-screen overflow-hidden bg-muted/50 px-4 py-8 text-foreground";
  const themeToggle = (
    <button
      type="button"
      onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
      className="absolute top-6 right-6 z-20 p-2 rounded-full text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
    >
      {theme === "dark" ? (
        <Sun className="w-4 h-4" />
      ) : (
        <Moon className="w-4 h-4" />
      )}
    </button>
  );
  const backgroundGradient = (
    <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(0,0,0,0.04)_0%,transparent_60%)] dark:bg-[radial-gradient(ellipse_at_top,rgba(255,255,255,0.04)_0%,transparent_60%)]" />
  );
  const cardClassName =
    "relative z-10 w-full max-w-md border-border bg-surface text-foreground shadow-lg shadow-black/5";
  const logoContainerClassName =
    "h-16 w-16 rounded-2xl bg-gray-900 flex items-center justify-center";
  const inputClassName =
    "h-11 border-border bg-muted/50 text-foreground placeholder:text-muted-foreground/70 focus-visible:border-muted-foreground/70 focus-visible:ring-foreground/20";
  const primaryButtonClassName =
    "h-11 bg-foreground text-background hover:bg-foreground/90";
  const backToLoginLink = (
    <Link
      href="/login"
      className="mt-5 inline-flex text-sm text-muted-foreground underline-offset-4 transition-colors hover:text-foreground hover:underline"
    >
      Back to sign in
    </Link>
  );

  const logo = (
    <div className="flex justify-center mb-4">
      <div
        className={`flex items-center justify-center ${logoContainerClassName}`}
      >
        <Image src="/pin-logo.png" alt="Pin" width={40} height={40} />
      </div>
    </div>
  );

  if (step === "email") {
    return (
      <div className={pageClassName}>
        {themeToggle}
        {backgroundGradient}
        <div className="relative z-10 flex min-h-[calc(100vh-4rem)] items-center justify-center">
          <div className="flex w-full max-w-md flex-col items-center">
            <Card className={cardClassName}>
              <CardHeader className="space-y-1">
                {logo}
                <CardTitle className="text-center text-3xl font-semibold tracking-tight text-heading">
                  {isSetupFlow ? "Set up your password" : "Forgot password?"}
                </CardTitle>
                <CardDescription className="text-center text-muted-foreground">
                  {isSetupFlow
                    ? "Enter the email your organization registered you with and we'll send you a verification code."
                    : "Enter your email and we'll send you a verification code."}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleSubmitEmail} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="email" className="text-muted-foreground">
                      Email
                    </Label>
                    <Input
                      id="email"
                      type="email"
                      placeholder="you@example.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                      autoFocus
                      className={inputClassName}
                    />
                  </div>
                  {error && <div className="text-sm text-red-600">{error}</div>}
                  <Button
                    type="submit"
                    className={`w-full ${primaryButtonClassName}`}
                    disabled={isLoading || !email.trim()}
                  >
                    {isLoading ? <Spinner className="mr-2" /> : "Continue"}
                  </Button>
                </form>
              </CardContent>
            </Card>
            {backToLoginLink}
          </div>
        </div>
      </div>
    );
  }

  if (step === "otp") {
    return (
      <div className={pageClassName}>
        {themeToggle}
        {backgroundGradient}
        <div className="relative z-10 flex min-h-[calc(100vh-4rem)] items-center justify-center">
          <div className="flex w-full max-w-md flex-col items-center">
            <Card className={cardClassName}>
              <CardHeader className="space-y-1">
                {logo}
                <CardTitle className="text-center text-3xl font-semibold tracking-tight text-heading">
                  Enter 6-digit code
                </CardTitle>
                <CardDescription className="text-center text-muted-foreground">
                  Enter the code we sent to{" "}
                  <span className="text-heading">{maskEmail(email)}</span>. The
                  code expires in 15 minutes.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleVerifyCode} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="code" className="text-muted-foreground">
                      Verification code
                    </Label>
                    <Input
                      ref={codeInputRef}
                      id="code"
                      inputMode="numeric"
                      pattern="\d{6}"
                      maxLength={CODE_LENGTH}
                      placeholder="000000"
                      value={code}
                      onChange={(e) =>
                        setCode(
                          e.target.value
                            .replace(/\D/g, "")
                            .slice(0, CODE_LENGTH),
                        )
                      }
                      required
                      className={`${inputClassName} text-center tracking-[0.5em] font-mono text-lg`}
                    />
                  </div>
                  {error && <div className="text-sm text-red-600">{error}</div>}
                  <Button
                    type="submit"
                    className={`w-full ${primaryButtonClassName}`}
                    disabled={isLoading || code.length !== CODE_LENGTH}
                  >
                    {isLoading ? <Spinner className="mr-2" /> : "Verify"}
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    className="w-full text-muted-foreground hover:text-foreground"
                    onClick={handleResendCode}
                    disabled={hasResent || isLoading}
                  >
                    {hasResent ? "Code sent" : "Resend code"}
                  </Button>
                </form>
              </CardContent>
            </Card>
            {backToLoginLink}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={pageClassName}>
      {themeToggle}
      {backgroundGradient}
      <div className="relative z-10 flex min-h-[calc(100vh-4rem)] items-center justify-center">
        <div className="flex w-full max-w-md flex-col items-center">
          <Card className={cardClassName}>
            <CardHeader className="space-y-1">
              {logo}
              <CardTitle className="text-center text-3xl font-semibold tracking-tight text-heading">
                {isSetupFlow ? "Create password" : "Create new password"}
              </CardTitle>
              <CardDescription className="text-center text-muted-foreground">
                Must be at least 8 characters with a letter and a number.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmitNewPassword} className="space-y-4">
                <div className="space-y-2">
                  <Label
                    htmlFor="new-password"
                    className="text-muted-foreground"
                  >
                    New password
                  </Label>
                  <Input
                    id="new-password"
                    type="password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    required
                    autoFocus
                    autoComplete="new-password"
                    className={inputClassName}
                  />
                </div>
                <div className="space-y-2">
                  <Label
                    htmlFor="confirm-password"
                    className="text-muted-foreground"
                  >
                    Confirm password
                  </Label>
                  <Input
                    id="confirm-password"
                    type="password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    required
                    autoComplete="new-password"
                    className={inputClassName}
                  />
                </div>
                {error && <div className="text-sm text-red-600">{error}</div>}
                <Button
                  type="submit"
                  className={`w-full ${primaryButtonClassName}`}
                  disabled={isLoading || !newPassword || !confirmPassword}
                >
                  {isLoading ? (
                    <Spinner className="mr-2" />
                  ) : isSetupFlow ? (
                    "Create password"
                  ) : (
                    "Reset password"
                  )}
                </Button>
              </form>
            </CardContent>
          </Card>
          {backToLoginLink}
        </div>
      </div>
    </div>
  );
}
