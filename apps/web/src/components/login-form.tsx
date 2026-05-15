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
import { useState } from "react";

type Step = "login" | "org-select";

interface OrgOption {
  id: string;
  code: string;
  name: string;
  logoUrl?: string | null;
}

export function LoginForm() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { setTenant, setAuth } = useAuthStore();
  const { theme, setTheme } = useTheme();
  const [step, setStep] = useState<Step>("login");

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [selectionToken, setSelectionToken] = useState("");
  const [orgOptions, setOrgOptions] = useState<OrgOption[]>([]);
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const completeLogin = (
    accessToken: string,
    refreshToken: string,
    user: unknown,
    tenant: unknown,
  ) => {
    setAuth(accessToken, refreshToken, user as User);
    setTenant(tenant as Tenant);
    queryClient.clear();
    router.replace("/overview");
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setIsLoading(true);

    try {
      const response = await api.loginWithEmail(email.trim(), password);
      const responseCode = response.code ?? response.errors?.[0]?.code;
      const responseMessage =
        response.message ?? response.errors?.[0]?.detail ?? "Login failed";

      if (response.data?.requiresTenantSelection) {
        setSelectionToken(response.data.selectionToken || "");
        setOrgOptions(response.data.tenants || []);
        setStep("org-select");
      } else if (
        response.data?.accessToken &&
        response.data.refreshToken &&
        response.data.user &&
        response.data.tenant
      ) {
        completeLogin(
          response.data.accessToken,
          response.data.refreshToken,
          response.data.user,
          response.data.tenant,
        );
      } else if (responseCode === "PASSWORD_NOT_SET") {
        router.push(
          `/forgot-password?email=${encodeURIComponent(email.trim())}&setup=true`,
        );
      } else {
        setError(responseMessage);
      }
    } catch {
      setError("An error occurred. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleSelectOrg = async (tenantId: string) => {
    setError("");
    setIsLoading(true);

    try {
      const response = await api.selectTenant(selectionToken, tenantId);
      if (response.data?.accessToken) {
        completeLogin(
          response.data.accessToken,
          response.data.refreshToken,
          response.data.user,
          response.data.tenant,
        );
      } else {
        setError(response.message || "Organization selection failed");
      }
    } catch {
      setError("An error occurred. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleBackToLogin = () => {
    setStep("login");
    setSelectionToken("");
    setOrgOptions([]);
    setPassword("");
    setError("");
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
  const backToHomeLink = (
    <Link
      href="/"
      className="mt-5 inline-flex text-sm text-muted-foreground underline-offset-4 transition-colors hover:text-foreground hover:underline"
    >
      Back to home
    </Link>
  );

  if (step === "org-select") {
    return (
      <div className={pageClassName}>
        {themeToggle}
        {backgroundGradient}
        <div className="relative z-10 flex min-h-[calc(100vh-4rem)] items-center justify-center">
          <div className="flex w-full max-w-md flex-col items-center">
            <Card className={cardClassName}>
              <CardHeader className="space-y-1">
                <div className="flex justify-center mb-4">
                  <div
                    className={`flex items-center justify-center ${logoContainerClassName}`}
                  >
                    <Image
                      src="/pin-logo.png"
                      alt="Pin"
                      width={40}
                      height={40}
                    />
                  </div>
                </div>
                <CardTitle className="text-center text-3xl font-semibold tracking-tight text-heading">
                  Choose Organization
                </CardTitle>
                <CardDescription className="text-center text-muted-foreground">
                  {email}
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                {orgOptions.map((org) => (
                  <Button
                    key={org.id}
                    type="button"
                    variant="outline"
                    className="h-auto w-full justify-start border-border bg-surface px-4 py-3 text-left text-foreground hover:bg-muted/50"
                    disabled={isLoading}
                    onClick={() => handleSelectOrg(org.id)}
                  >
                    <span className="flex min-w-0 flex-col">
                      <span className="truncate font-medium">{org.name}</span>
                      <span className="truncate text-xs text-muted-foreground">
                        {org.code}
                      </span>
                    </span>
                  </Button>
                ))}
                {error && <div className="text-sm text-red-600">{error}</div>}
                <Button
                  variant="outline"
                  className="h-11 w-full border-border bg-surface text-foreground hover:bg-muted/50"
                  onClick={handleBackToLogin}
                >
                  Back to sign in
                </Button>
              </CardContent>
            </Card>
            {backToHomeLink}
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
              <div className="flex justify-center mb-4">
                <div
                  className={`flex items-center justify-center ${logoContainerClassName}`}
                >
                  <Image src="/pin-logo.png" alt="Pin" width={40} height={40} />
                </div>
              </div>
              <CardTitle className="text-center text-3xl font-semibold tracking-tight text-heading">
                Sign in to your account
              </CardTitle>
              <CardDescription className="text-center text-muted-foreground">
                Use your email and password
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleLogin} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="email" className="text-muted-foreground">
                    Email
                  </Label>
                  <Input
                    id="email"
                    type="email"
                    placeholder="admin@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    autoFocus
                    className={inputClassName}
                  />
                </div>
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <Label htmlFor="password" className="text-muted-foreground">
                      Password
                    </Label>
                    <Link
                      href="/forgot-password"
                      className="text-xs text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
                    >
                      Forgot password?
                    </Link>
                  </div>
                  <Input
                    id="password"
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    className={inputClassName}
                  />
                </div>
                {error && <div className="text-sm text-red-600">{error}</div>}
                <Button
                  type="submit"
                  className={`w-full ${primaryButtonClassName}`}
                  disabled={isLoading}
                >
                  {isLoading ? <Spinner className="mr-2" /> : "Sign in"}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  className="h-11 w-full border-border bg-surface text-foreground hover:bg-muted/50"
                  asChild
                >
                  <Link href="/forgot-password?setup=true">
                    New here? Set up account
                  </Link>
                </Button>
              </form>
            </CardContent>
          </Card>
          {backToHomeLink}
        </div>
      </div>
    </div>
  );
}
