import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Phone, ShieldCheck } from "lucide-react";
import { Button } from "../ui/Button";
import { sendPhoneOTP } from "../../services/auth";
import { useAuth } from "../../providers/AuthProvider";

const phoneSchema = z.object({
  phone: z.string().min(10, "Please enter a valid phone number"),
});

const otpSchema = z.object({
  otp: z.string().length(4, "Please enter a 4-digit verification code"),
});

type PhoneFormData = z.infer<typeof phoneSchema>;
type OtpFormData = z.infer<typeof otpSchema>;

interface PhoneOTPFormProps {
  onBack: () => void;
  onError: (message: string | null) => void;
  isLoading: boolean;
  setIsLoading: (loading: boolean) => void;
}

export function PhoneOTPForm({
  onBack,
  onError,
  isLoading,
  setIsLoading,
}: PhoneOTPFormProps) {
  const { loginWithPhone } = useAuth();
  const [otpSent, setOtpSent] = useState(false);
  const [phoneNumber, setPhoneNumber] = useState("");

  const {
    register: registerPhone,
    handleSubmit: handleSubmitPhone,
    formState: { errors: phoneErrors },
  } = useForm<PhoneFormData>({
    resolver: zodResolver(phoneSchema),
  });

  const {
    register: registerOtp,
    handleSubmit: handleSubmitOtp,
    formState: { errors: otpErrors },
    reset: resetOtp,
  } = useForm<OtpFormData>({
    resolver: zodResolver(otpSchema),
  });

  useEffect(() => {
    if (otpSent) {
      resetOtp({ otp: "" });
    }
  }, [otpSent, resetOtp]);

  const onPhoneSubmit = async (data: PhoneFormData) => {
    try {
      setIsLoading(true);
      onError(null);
      const response = await sendPhoneOTP(data.phone);
      if (response.status === 1) {
        setPhoneNumber(data.phone);
        setOtpSent(true);
        resetOtp({ otp: "" });
      } else {
        onError(response.message || "Failed to send verification code");
      }
    } catch (error: unknown) {
      const message =
        error instanceof Error
          ? error.message
          : "Failed to send verification code";
      onError(message);
    } finally {
      setIsLoading(false);
    }
  };

  const onOtpSubmit = async (data: OtpFormData) => {
    try {
      setIsLoading(true);
      onError(null);
      await loginWithPhone(phoneNumber, data.otp);
    } catch (error: unknown) {
      const message =
        error instanceof Error ? error.message : "Invalid verification code";
      onError(message);
    } finally {
      setIsLoading(false);
    }
  };

  if (otpSent) {
    return (
      <form className="space-y-6" onSubmit={handleSubmitOtp(onOtpSubmit)}>
        <div className="text-center mb-2">
          <div className="mx-auto w-12 h-12 rounded-full bg-[#FEF6EE] flex items-center justify-center mb-3">
            <ShieldCheck className="w-6 h-6 text-[#D87220]" />
          </div>
          <h3 className="text-lg font-semibold text-gray-900">
            Enter verification code
          </h3>
          <p className="text-sm text-gray-600 mt-1">
            We sent a 4-digit code to {phoneNumber}
          </p>
        </div>

        <div>
          <label htmlFor="otp" className="block text-sm font-medium text-gray-700">
            Verification Code
          </label>
          <div className="mt-1">
            <input
              {...registerOtp("otp")}
              id="otp"
              type="text"
              maxLength={4}
              autoComplete="one-time-code"
              className="form-input text-center text-lg tracking-[0.3em] font-semibold"
              placeholder="••••"
              inputMode="numeric"
              pattern="[0-9]*"
            />
            {otpErrors.otp && (
              <p className="mt-1 text-sm text-red-600">{otpErrors.otp.message}</p>
            )}
          </div>
        </div>

        <Button type="submit" fullWidth disabled={isLoading}>
          {isLoading ? "Verifying..." : "Verify & Sign In"}
        </Button>

        <div className="text-center">
          <button
            type="button"
            onClick={() => {
              onError(null);
              setOtpSent(false);
              setPhoneNumber("");
              resetOtp({ otp: "" });
            }}
            className="text-sm link-brand font-medium"
          >
            Change phone number
          </button>
        </div>
      </form>
    );
  }

  return (
    <form className="space-y-6" onSubmit={handleSubmitPhone(onPhoneSubmit)}>
      <div className="text-center mb-2">
        <div className="mx-auto w-12 h-12 rounded-full bg-[#FEF6EE] flex items-center justify-center mb-3">
          <Phone className="w-6 h-6 text-[#D87220]" />
        </div>
        <h3 className="text-lg font-semibold text-gray-900">Sign in with phone</h3>
        <p className="text-sm text-gray-600 mt-1">
          No password required — we'll text you a one-time code.
        </p>
      </div>

      <div>
        <label htmlFor="phone" className="block text-sm font-medium text-gray-700">
          Phone Number
        </label>
        <div className="mt-1 relative">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <Phone className="h-5 w-5 text-gray-400" />
          </div>
          <input
            {...registerPhone("phone")}
            id="phone"
            type="tel"
            autoComplete="tel"
            className="block w-full pl-10 form-input"
            placeholder="Enter your phone number"
            inputMode="tel"
          />
        </div>
        {phoneErrors.phone && (
          <p className="mt-1 text-sm text-red-600">{phoneErrors.phone.message}</p>
        )}
      </div>

      <Button type="submit" fullWidth disabled={isLoading}>
        {isLoading ? "Sending..." : "Send Verification Code"}
      </Button>

      <div className="text-center">
        <button
          type="button"
          onClick={onBack}
          className="text-sm link-brand font-medium"
        >
          Back to email login
        </button>
      </div>
    </form>
  );
}
