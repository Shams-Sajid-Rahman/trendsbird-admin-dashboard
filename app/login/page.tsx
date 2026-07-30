"use client";

import { useState, useSyncExternalStore } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { motion } from "framer-motion";
import { EyeIcon, EyeOffIcon, Loader2Icon, PackageIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { useAuth } from "@/lib/auth-context";
import { ApiError } from "@/lib/api-client";

const loginSchema = z.object({
  email: z.string().email("Enter a valid email address"),
  password: z.string().min(1, "Password is required"),
});

type LoginValues = z.infer<typeof loginSchema>;

const REMEMBERED_EMAIL_KEY = "trendsbird.remembered-email";

function subscribeRememberedEmail() {
  return () => {};
}

function getRememberedEmail() {
  return window.localStorage.getItem(REMEMBERED_EMAIL_KEY);
}

function getServerRememberedEmail() {
  return null;
}

export default function LoginPage() {
  const { login } = useAuth();
  const [serverError, setServerError] = useState<string | null>(null);
  const [progress, setProgress] = useState(0);
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<LoginValues>({ resolver: zodResolver(loginSchema) });

  const rememberedEmail = useSyncExternalStore(
    subscribeRememberedEmail,
    getRememberedEmail,
    getServerRememberedEmail
  );
  const [appliedRememberedEmail, setAppliedRememberedEmail] = useState<string | null>(null);
  if (rememberedEmail && rememberedEmail !== appliedRememberedEmail) {
    setAppliedRememberedEmail(rememberedEmail);
    setValue("email", rememberedEmail);
    setRememberMe(true);
  }

  const onSubmit = async (values: LoginValues) => {
    setServerError(null);
    setProgress(0);
    try {
      await login(values.email, values.password, setProgress);
      if (rememberMe) {
        window.localStorage.setItem(REMEMBERED_EMAIL_KEY, values.email);
      } else {
        window.localStorage.removeItem(REMEMBERED_EMAIL_KEY);
      }
    } catch (err) {
      setProgress(0);
      setServerError(err instanceof ApiError ? err.message : "Unable to sign in. Please try again.");
    }
  };

  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden px-4 py-12">
      <div
        aria-hidden
        className="absolute inset-0 -z-20"
        style={{
          backgroundImage:
            "linear-gradient(160deg, oklch(0.50 0.19 305) 0%, oklch(0.39 0.21 298) 45%, oklch(0.27 0.15 291) 100%)",
        }}
      />
      <div
        aria-hidden
        className="absolute inset-0 -z-20 opacity-20"
        style={{
          backgroundImage:
            "linear-gradient(to right, #fff 1px, transparent 1px), linear-gradient(to bottom, #fff 1px, transparent 1px)",
          backgroundSize: "44px 44px",
          maskImage: "radial-gradient(ellipse at 50% 0%, #000 0%, transparent 70%)",
          WebkitMaskImage: "radial-gradient(ellipse at 50% 0%, #000 0%, transparent 70%)",
        }}
      />
      <div
        aria-hidden
        className="absolute inset-x-0 bottom-0 -z-10 h-[52%] rounded-t-[3rem] bg-background"
      />

      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35 }}
        className="relative w-full max-w-md"
      >
        <div className="mb-6 flex flex-col items-center text-center">
          <div className="flex size-14 items-center justify-center rounded-2xl bg-white/15 text-white ring-1 ring-white/25 backdrop-blur">
            <PackageIcon className="size-7" />
          </div>
          <h1 className="mt-4 font-heading text-2xl font-semibold tracking-[0.2em] text-white uppercase">
            TrendsBird
          </h1>
          <p className="mt-1.5 text-sm text-white/80">Hello 👋 Welcome!</p>
        </div>

        <Card className="shadow-2xl hover:translate-y-0 hover:shadow-2xl">
          <CardHeader className="text-center">
            <CardTitle className="font-heading text-xl">Log In</CardTitle>
            <CardDescription>Please login to admin dashboard</CardDescription>
          </CardHeader>
          <CardContent>
            <form className="space-y-4" onSubmit={handleSubmit(onSubmit)} noValidate>
              {serverError ? (
                <Alert variant="destructive">
                  <AlertDescription>{serverError}</AlertDescription>
                </Alert>
              ) : null}

              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  autoComplete="email"
                  placeholder="admin@trendsbird.local"
                  aria-invalid={!!errors.email}
                  className="h-10"
                  {...register("email")}
                />
                {errors.email ? <p className="text-sm text-destructive">{errors.email.message}</p> : null}
              </div>

              <div className="space-y-2">
                <Label htmlFor="password">Password</Label>
                <div className="relative">
                  <Input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="current-password"
                    placeholder="••••••••"
                    aria-invalid={!!errors.password}
                    className="h-10 pr-10"
                    {...register("password")}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((visible) => !visible)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    className="absolute inset-y-0 right-0 flex w-10 items-center justify-center text-muted-foreground transition-colors hover:text-foreground"
                  >
                    {showPassword ? <EyeOffIcon className="size-4" /> : <EyeIcon className="size-4" />}
                  </button>
                </div>
                {errors.password ? (
                  <p className="text-sm text-destructive">{errors.password.message}</p>
                ) : null}
              </div>

              <div className="flex items-start gap-2.5 pt-1">
                <Checkbox
                  id="remember-me"
                  checked={rememberMe}
                  onCheckedChange={(checked) => setRememberMe(checked === true)}
                  className="mt-0.5"
                />
                <Label htmlFor="remember-me" className="flex flex-col items-start gap-0.5">
                  Remember me
                  <span className="text-xs font-normal text-muted-foreground">
                    Fills in your email on this device next time.
                  </span>
                </Label>
              </div>

              <Button
                type="submit"
                variant="gradient"
                className="relative mt-2 h-11 w-full overflow-hidden"
                disabled={isSubmitting}
                aria-busy={isSubmitting}
              >
                {isSubmitting ? (
                  <span
                    aria-hidden
                    className="absolute inset-y-0 left-0 bg-white/25 transition-[width] duration-300 ease-out"
                    style={{ width: `${progress}%` }}
                  />
                ) : null}
                <span className="relative flex items-center justify-center gap-2">
                  {isSubmitting ? (
                    <>
                      <Loader2Icon className="size-4 animate-spin" />
                      <span aria-live="polite">Signing in... {progress}%</span>
                    </>
                  ) : (
                    "Log In"
                  )}
                </span>
              </Button>
            </form>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}
