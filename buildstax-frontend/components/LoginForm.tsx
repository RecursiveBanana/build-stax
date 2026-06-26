import { useState, useEffect } from "react";
import { Mail, Clock, ShieldCheck, Lock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { InputOTP, InputOTPGroup, InputOTPSlot } from "@/components/ui/input-otp";
import axios from "axios";
import Cookies from "js-cookie";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { toast } from "sonner";

const LoginForm = () => {
  const [email, setEmail] = useState("");
  const [showOTP, setShowOTP] = useState(false);
  const [otp, setOtp] = useState("");
  const [timer, setTimer] = useState(59);
  const [isTimerActive, setIsTimerActive] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isTimerActive && timer > 0) {
      interval = setInterval(() => {
        setTimer((prev) => prev - 1);
      }, 1000);
    } else if (timer === 0) {
      setIsTimerActive(false);
    }
    return () => clearInterval(interval);
  }, [isTimerActive, timer]);

  // Handle Send OTP
  const handleSendOTP = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) {
      toast.error("Please enter your email");
      return;
    }

    setIsLoading(true);
    try {
      await axios.post(`${process.env.NEXT_PUBLIC_API_URL}/auth/send-otp`, {
        email,
      });
      toast.success("OTP sent to your email!");
      setShowOTP(true);
      setTimer(59);
      setIsTimerActive(true);
    } catch (error: any) {
      const isNotFound = error.response?.status === 404;
      toast.error(
        error.response?.data?.message ||
        (isNotFound ? "Account not found" : "Failed to send OTP")
      );
    } finally {
      setIsLoading(false);
    }
  };

  // Handle Verify OTP
  const handleVerifyOTP = async () => {
    if (otp.length !== 6) {
      toast.error("Please enter a valid 6-digit OTP");
      return;
    }

    setIsLoading(true);
    try {
      const response = await axios.post(`${process.env.NEXT_PUBLIC_API_URL}/auth/verify-otp`, {
        email,
        otp,
      });

      const { token, role } = response.data;

      // Save token and role to cookies
      Cookies.set("token", token, { expires: 30 }); // 30 days
      Cookies.set("role", role, { expires: 30 });

      toast.success("Login successful!");

      // Redirect based on role
      if (role === "admin") {
        router.push("/admin");
      } else {
        router.push("/dashboard");
      }
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Invalid OTP");
    } finally {
      setIsLoading(false);
    }
  };

  const handleResendCode = async () => {
    setTimer(59);
    setIsTimerActive(true);
    setOtp("");

    // Call API to resend
    try {
      await axios.post(`${process.env.NEXT_PUBLIC_API_URL}/auth/send-otp`, {
        email,
      });
      toast.success("OTP resent!");
    } catch (error) {
      toast.error("Failed to resend OTP");
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
  };



  return (
    <div className="w-full flex flex-col items-center">
      <div className="w-full max-w-[480px] bg-white rounded-[2rem] shadow-2xl shadow-slate-200/60 p-8 md:p-12 relative overflow-hidden">

        {/* Header */}
        <div className="text-center mb-8">
          <div className="w-14 h-14 bg-[#5B21B6] rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-lg shadow-indigo-600/20">
            <div className="w-6 h-6 border-2 border-white rounded-t-lg mt-1" />
            <div className="w-1 h-1 bg-white rounded-full absolute" />
          </div>
          <h2 className="text-2xl font-bold text-slate-900 mb-2">Sign In</h2>
          <p className="text-slate-500 text-sm">Enter your email to receive a one-time passcode</p>
        </div>

        {/* Form */}
        <form onSubmit={handleSendOTP} className="space-y-6">
          <div className="space-y-2">
            <Label htmlFor="email" className="text-xs font-bold text-slate-700 uppercase tracking-wide">
              Email Address
            </Label>
            <div className="relative">
              <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
              <Input
                id="email"
                type="email"
                placeholder="you@company.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                disabled={showOTP}
                className="pl-12 h-14 bg-white border-slate-200 focus-visible:ring-[#5B21B6] text-base"
              />
            </div>
            {!showOTP && <p className="text-[10px] text-slate-400">We'll send a 6-digit code to verify your identity</p>}
          </div>

          {!showOTP && (
            <Button
              type="submit"
              disabled={isLoading}
              className="w-full h-14 bg-[#5B21B6] hover:bg-[#4C1D95] text-white font-bold rounded-xl shadow-lg shadow-indigo-600/20 text-base"
            >
              {isLoading ? "Sending..." : "Send One-Time Passcode"}
            </Button>
          )}
        </form>

        {/* OTP Section */}
        {showOTP && (
          <div className="mt-8">
            <div className="flex items-center gap-4 mb-6">
              <div className="flex-1 h-px bg-slate-100" />
              <span className="text-[10px] font-bold tracking-widest text-slate-400 uppercase">
                Secure login with OTP
              </span>
              <div className="flex-1 h-px bg-slate-100" />
            </div>

            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <Label className="text-sm font-semibold text-slate-700">Enter Code</Label>
                <button
                  type="button"
                  className="text-xs text-[#5B21B6] hover:underline font-medium"
                  onClick={() => setShowOTP(false)}
                >
                  Change email?
                </button>
              </div>

              <InputOTP
                maxLength={6}
                value={otp}
                onChange={(value) => setOtp(value)}
                className="justify-center gap-2"
              >
                <InputOTPGroup>
                  {[0, 1, 2, 3, 4, 5].map((index) => (
                    <InputOTPSlot
                      key={index}
                      index={index}
                      className="h-12 w-10 border-slate-200 bg-slate-50 text-lg font-bold focus:border-[#5B21B6] focus:ring-[#5B21B6]"
                    />
                  ))}
                </InputOTPGroup>
              </InputOTP>

              <Button
                onClick={handleVerifyOTP}
                className="w-full h-14 bg-[#5B21B6] hover:bg-[#4C1D95] text-white font-bold rounded-xl shadow-lg shadow-indigo-600/20 text-base"
                disabled={isLoading || otp.length < 6}
              >
                {isLoading ? "Verifying..." : "Verify & Login"}
              </Button>

              <div className="flex items-center justify-between text-xs font-medium">
                <div className="flex items-center gap-2 text-slate-500">
                  <Clock className="w-3.5 h-3.5" />
                  <span>{formatTime(timer)}</span>
                </div>
                <button
                  type="button"
                  onClick={handleResendCode}
                  disabled={isTimerActive}
                  className="text-[#5B21B6] disabled:text-slate-300"
                >
                  Resend Code
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Why OTP Login Info Box */}
        <div className="mt-8 bg-indigo-50/50 border border-indigo-100 rounded-xl p-4 flex gap-3">
          <div className="mt-0.5 w-5 h-5 rounded-full bg-[#5B21B6] flex items-center justify-center shrink-0">
            <span className="text-white text-xs font-bold">i</span>
          </div>
          <div>
            <h4 className="text-sm font-bold text-slate-800 mb-1">Why OTP Login?</h4>
            <p className="text-xs text-slate-500 leading-relaxed">
              One-time passcodes provide enhanced security without the need to remember passwords. Each code expires after 10 minutes.
            </p>
          </div>
        </div>

      </div>

      <div className="mt-8 text-center text-xs font-medium text-slate-400">
        Don't have an account? <Link href="/#contact" className="text-[#5B21B6] hover:underline">Start a project</Link>
      </div>

      <div className="mt-8 flex justify-center gap-6 text-[10px] font-bold text-slate-400 uppercase tracking-widest">
        <div className="flex items-center gap-1 cursor-pointer hover:text-slate-600"><ShieldCheck className="w-3" /> Security</div>
        <div className="flex items-center gap-1 cursor-pointer hover:text-slate-600"><div className="w-2 h-2 rounded-full bg-slate-300" /> Privacy</div>
        <div className="flex items-center gap-1 cursor-pointer hover:text-slate-600"><div className="w-2 h-2 rounded-full bg-slate-300" /> Help</div>
      </div>
    </div>
  );
};

export default LoginForm;
