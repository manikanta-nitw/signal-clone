"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Loader2, Phone } from "lucide-react";
import client from "@/api/client";
import { useAuthStore } from "@/store/authStore";

export default function Home() {
  const router = useRouter();
  const { loadFromStorage, user, token } = useAuthStore();
  
  const [step, setStep] = useState<"phone" | "otp">("phone");
  const [phone, setPhone] = useState("");
  const [otp, setOtp] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    loadFromStorage();
  }, []);

  useEffect(() => {
    if (user && token) {
      router.push("/chat");
    }
  }, [user, token]);

  const handleSendOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      try {
        await client.post("/auth/register", {
          phone,
          display_name: "Temp User",
          password: password || "defaultpassword123",
        });
      } catch (err: any) {
        if (!err.response?.data?.detail?.includes("already registered")) throw err;
      }
      setStep("otp");
    } catch (err: any) {
      setError(err.response?.data?.detail || "Failed to send OTP");
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const { data } = await client.post("/auth/verify-otp", { phone, code: otp });
      localStorage.setItem("signal_token", data.access_token);
      
      const userRes = await client.get("/auth/me");
      
      useAuthStore.getState().setAuth(userRes.data, data.access_token);
      router.push("/chat");
    } catch (err: any) {
      setError(err.response?.data?.detail || "Invalid OTP. Use 123456");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-signal-panel dark:bg-signal-dark p-4">
      <div className="w-full max-w-sm space-y-8">
        <div className="text-center">
          <div className="mx-auto w-20 h-20 bg-signal-blue rounded-full flex items-center justify-center mb-4">
            <Phone className="w-10 h-10 text-white" />
          </div>
          <h1 className="text-2xl font-semibold text-signal-text dark:text-signal-textDark">
            Signal Clone
          </h1>
          <p className="text-sm text-signal-subtleText mt-2">
            Private, secure, and open source.
          </p>
        </div>

        {error && <div className="bg-red-100 text-red-700 p-3 rounded-md text-sm">{error}</div>}

        {step === "phone" && (
          <form onSubmit={handleSendOtp} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-signal-subtleText mb-1">Phone Number</label>
              <input
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full p-3 border border-signal-border dark:border-signal-borderDark rounded-md bg-transparent focus:ring-2 focus:ring-signal-blue outline-none text-signal-text dark:text-signal-textDark"
                placeholder="+1 555 000 0000"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-signal-subtleText mb-1">Password</label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full p-3 border border-signal-border dark:border-signal-borderDark rounded-md bg-transparent focus:ring-2 focus:ring-signal-blue outline-none text-signal-text dark:text-signal-textDark"
                placeholder="********"
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-signal-blue hover:bg-signal-blueDark text-white font-semibold py-3 rounded-md flex items-center justify-center gap-2 transition-colors disabled:opacity-50"
            >
              {loading ? <Loader2 className="animate-spin" /> : (<>Continue <ArrowRight size={18} /></>)}
            </button>
          </form>
        )}

        {step === "otp" && (
          <form onSubmit={handleVerifyOtp} className="space-y-4">
            <p className="text-sm text-signal-subtleText text-center">
              Enter the 6-digit code sent to {phone}. <br/> (Dev hint: use <strong>123456</strong>)
            </p>
            <input
              type="text"
              required
              maxLength={6}
              value={otp}
              onChange={(e) => setOtp(e.target.value)}
              className="w-full p-3 border border-signal-border dark:border-signal-borderDark rounded-md bg-transparent focus:ring-2 focus:ring-signal-blue outline-none text-center text-2xl tracking-widest text-signal-text dark:text-signal-textDark"
              placeholder="------"
            />
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-signal-blue hover:bg-signal-blueDark text-white font-semibold py-3 rounded-md flex items-center justify-center gap-2 transition-colors disabled:opacity-50"
            >
              {loading ? <Loader2 className="animate-spin" /> : "Verify & Login"}
            </button>
          </form>
        )}
      </div>
    </main>
  );
}