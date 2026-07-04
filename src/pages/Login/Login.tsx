import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Eye, EyeOff, Phone } from "lucide-react";
import { Button } from "../../components/ui/Button";
import { Logo } from "../../components/layout/Logo";
import { useAuth } from "../../providers/AuthProvider";
import { LoadingBar } from "../../components/ui/LoadingBar";
import { ForgotPasswordModal } from "../../components/auth/ForgotPasswordModal";
import { MagicLinkForm } from "../../components/auth/MagicLinkForm";
import { PhoneOTPForm } from "../../components/auth/PhoneOTPForm";

const loginSchema = z.object({
  email: z.string().email("Please enter a valid email"),
  password: z.string().min(1, "Password is required"),
});

type LoginFormData = z.infer<typeof loginSchema>;
type LoginView = "email" | "magic" | "phone";

export function Login() {
  const { login, loginWithMagicLink, isAuthenticated } = useAuth();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showForgotPassword, setShowForgotPassword] = useState(false);
  const [view, setView] = useState<LoginView>("email");
  const [showPassword, setShowPassword] = useState(false);
  const [hasAttemptedAutoLogin, setHasAttemptedAutoLogin] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
  });

  useEffect(() => {
    if (isAuthenticated) {
      return;
    }

    if (hasAttemptedAutoLogin) {
      return;
    }

    const query = new URLSearchParams(window.location.search);
    const email = query.get("email");
    const password = query.get("password");

    if (email && password) {
      const autoLogin = async () => {
        try {
          setIsLoading(true);
          setError(null);
          await login({ email, password });
        } catch (err: unknown) {
          const message =
            err instanceof Error ? err.message : "Invalid credentials from URL";
          setError(message);
        } finally {
          setIsLoading(false);
        }
      };
      autoLogin();
      setHasAttemptedAutoLogin(true);
    } else if (email && !password) {
      const autoMagicLogin = async () => {
        try {
          setIsLoading(true);
          setError(null);
          await loginWithMagicLink(email);
        } catch (err: unknown) {
          const message =
            err instanceof Error
              ? err.message
              : "Magic link authentication failed";
          setError(message);
        } finally {
          setIsLoading(false);
        }
      };
      autoMagicLogin();
      setHasAttemptedAutoLogin(true);
    }
  }, [login, loginWithMagicLink, isAuthenticated, hasAttemptedAutoLogin]);

  const onSubmit = async (data: LoginFormData) => {
    try {
      setIsLoading(true);
      setError(null);
      await login(data);
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : "Invalid email or password";
      setError(message);
    } finally {
      setIsLoading(false);
    }
  };

  const switchView = (next: LoginView) => {
    setError(null);
    setView(next);
  };

  return (
    <>
      <LoadingBar isLoading={isLoading} />
      <div className="min-h-screen bg-gray-50 flex flex-col justify-center py-12 sm:px-6 lg:px-8">
        <div className="sm:mx-auto sm:w-full sm:max-w-md">
          <div className="flex justify-center">
            <Logo />
          </div>
          <h2 className="mt-6 text-center text-3xl font-bold text-gray-900">
            Welcome back
          </h2>
          <p className="mt-2 text-center text-sm text-gray-600">
            Sign in to access your account
          </p>
        </div>

        <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md px-4 sm:px-0">
          <div className="bg-white py-8 px-4 shadow sm:rounded-lg sm:px-10">
            {error && (
              <div className="mb-4 p-3 rounded bg-red-50 border border-red-200 text-red-600 text-sm">
                {error}
              </div>
            )}

            {view === "magic" ? (
              <>
                <MagicLinkForm />
                <div className="mt-4 text-center">
                  <button
                    type="button"
                    onClick={() => switchView("email")}
                    className="text-sm link-brand font-medium"
                  >
                    Back to password login
                  </button>
                </div>
              </>
            ) : view === "phone" ? (
              <PhoneOTPForm
                onBack={() => switchView("email")}
                onError={setError}
                isLoading={isLoading}
                setIsLoading={setIsLoading}
              />
            ) : (
              <form className="space-y-6" onSubmit={handleSubmit(onSubmit)}>
                <div>
                  <button
                    type="button"
                    onClick={() => switchView("phone")}
                    className="btn-brand w-full inline-flex items-center justify-center gap-2 rounded-xl font-medium min-h-[40px] px-4 py-2.5 text-sm shadow-sm hover:shadow focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D87220]/40 focus-visible:ring-offset-2"
                  >
                    <Phone className="w-5 h-5" />
                    Continue with Phone (OTP)
                  </button>
                  <p className="mt-2 text-sm text-gray-600 text-center">
                    No password required
                  </p>
                  <p className="text-xs text-gray-500 text-center">
                    We'll send a one-time code. No spam.
                  </p>
                </div>

                <div className="relative">
                  <div className="absolute inset-0 flex items-center">
                    <div className="w-full border-t border-gray-300" />
                  </div>
                  <div className="relative flex justify-center text-sm">
                    <span className="px-2 bg-white text-gray-500">OR</span>
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="email"
                    className="block text-sm font-medium text-gray-700"
                  >
                    Email address
                  </label>
                  <div className="mt-1">
                    <input
                      {...register("email")}
                      id="email"
                      type="email"
                      autoComplete="email"
                      className="form-input"
                      placeholder="Enter your email"
                    />
                    {errors.email && (
                      <p className="mt-1 text-sm text-red-600">
                        {errors.email.message}
                      </p>
                    )}
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="password"
                    className="block text-sm font-medium text-gray-700"
                  >
                    Password
                  </label>
                  <div className="mt-1">
                    <div className="relative">
                      <input
                        {...register("password")}
                        id="password"
                        type={showPassword ? "text" : "password"}
                        autoComplete="current-password"
                        className="form-input"
                        placeholder="Enter your password"
                      />
                      <button
                        type="button"
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700"
                        onClick={() => setShowPassword(!showPassword)}
                      >
                        {showPassword ? (
                          <EyeOff className="w-5 h-5" />
                        ) : (
                          <Eye className="w-5 h-5" />
                        )}
                      </button>
                    </div>
                    {errors.password && (
                      <p className="mt-1 text-sm text-red-600">
                        {errors.password.message}
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex items-center justify-end">
                  <button
                    type="button"
                    onClick={() => setShowForgotPassword(true)}
                    className="text-sm font-medium link-brand"
                  >
                    Forgot your password?
                  </button>
                </div>

                <Button type="submit" fullWidth disabled={isLoading}>
                  {isLoading ? "Signing in..." : "Sign in"}
                </Button>

                <div className="relative">
                  <div className="absolute inset-0 flex items-center">
                    <div className="w-full border-t border-gray-300" />
                  </div>
                  <div className="relative flex justify-center text-sm">
                    <span className="px-2 bg-white text-gray-500">
                      Or continue with
                    </span>
                  </div>
                </div>

                <Button
                  type="button"
                  variant="secondary"
                  fullWidth
                  onClick={() => switchView("magic")}
                >
                  Sign in with Magic Link
                </Button>
              </form>
            )}
          </div>
        </div>
      </div>

      <ForgotPasswordModal
        isOpen={showForgotPassword}
        onClose={() => setShowForgotPassword(false)}
      />
    </>
  );
}
