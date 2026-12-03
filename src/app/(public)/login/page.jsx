"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import { User, Lock, Eye, EyeOff, CheckCircle2 } from "lucide-react";
import { PublicOnlyGuard } from "@/components/auth/AuthGuards";
import { useAuth } from "@/lib/auth-context";
import QRCode from "qrcode";

function LoginForm() {
  const router = useRouter();
  const {
    login,
    startLoginMfaSetup,
    verifyMfaLogin,
    completeMfaSetupLogin,
  } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [toastMessage, setToastMessage] = useState(null);
  const [mfaStep, setMfaStep] = useState("");
  const [mfaToken, setMfaToken] = useState("");
  const [mfaCode, setMfaCode] = useState("");
  const [mfaSecret, setMfaSecret] = useState("");
  const [mfaQrCode, setMfaQrCode] = useState("");

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 3200);
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      let data;
      if (mfaStep === "verify") {
        data = await verifyMfaLogin(mfaToken, mfaCode);
      } else if (mfaStep === "setup") {
        data = await completeMfaSetupLogin(mfaToken, mfaCode);
      } else {
        if (!email || !password) {
          showToast("Please enter both email and password.");
          return;
        }
        data = await login(email, password);
        if (data.mfaRequired || data.mfaSetupRequired) {
          setMfaToken(data.mfaToken);
          setMfaCode("");
          if (data.mfaSetupRequired) {
            const setup = await startLoginMfaSetup(data.mfaToken);
            setMfaSecret(setup.secret);
            setMfaQrCode(await QRCode.toDataURL(setup.otpauthUrl));
            setMfaStep("setup");
            showToast("Set up your authenticator app to continue.");
          } else {
            setMfaStep("verify");
          }
          return;
        }
      }

      const role = data.user?.role || "business";
      const userSlug = data.user?.slug;
      let target;
      
      if (role === "super_admin") {
        target = "/super-admin";
      } else if (userSlug) {
        target = userSlug ? `/${userSlug}/admin` : "/";
      } else {
        target = "/";
      }

      router.replace(target);
    } catch (err) {
      showToast(err?.message || "Login failed.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <section className="relative w-full overflow-hidden bg-[#EFF6FF] py-12 md:py-16 px-4">
      <div
        className="pointer-events-none absolute top-[-20%] left-1/2 -translate-x-1/2 w-[150vw] max-w-[1800px] h-[65%] rounded-b-[100%]"
        style={{
          background:
            "linear-gradient(180deg, rgba(219, 234, 254, 0.9) 0%, rgba(219, 234, 254, 0.3) 100%)",
        }}
      />

      <div className="relative z-10 mx-auto flex max-w-7xl items-end justify-center gap-4 xl:gap-8">
        <div className="pointer-events-none hidden lg:block w-62.5 xl:w-72.5 shrink-0">
          <div className="animate-float-slow">
            <svg
              viewBox="0 0 340 320"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              className="w-full h-auto"
            >
              <path
                d="M20 260C10 210 55 180 110 185C165 190 225 165 270 195C315 225 320 285 290 315H20V260Z"
                fill="#DBEAFE"
                fillOpacity="0.75"
              />
              <path
                d="M110 75C128 75 138 92 142 125C145 148 135 162 125 162L115 110L110 75Z"
                fill="#1E293B"
              />
              <path
                d="M52 150C52 132 70 120 92 120C114 120 130 132 134 152L142 215H46L52 150Z"
                fill="#FFFFFF"
              />
              <path d="M65 132H118L126 245H58L65 132Z" fill="#2563EB" />
              <rect x="68" y="121" width="7" height="16" rx="3" fill="#1D4ED8" />
              <rect x="108" y="121" width="7" height="16" rx="3" fill="#1D4ED8" />
              <rect x="85" y="106" width="14" height="18" rx="6" fill="#FDBA74" />
              <circle cx="93" cy="88" r="22" fill="#FED7AA" />
              <path
                d="M71 86C71 70 83 62 97 63C111 64 117 75 116 86C106 82 96 76 89 72C84 79 77 84 71 86Z"
                fill="#1E293B"
              />
              <circle cx="88" cy="89" r="2" fill="#1E293B" />
              <circle cx="102" cy="89" r="2" fill="#1E293B" />
              <path
                d="M91 97C94 100 99 100 101 97"
                stroke="#C2410C"
                strokeWidth="2"
                strokeLinecap="round"
              />
              <g transform="rotate(-12 138 155)">
                <rect x="126" y="135" width="26" height="46" rx="5" fill="#1E293B" />
                <rect x="129" y="139" width="20" height="38" rx="3" fill="#DBEAFE" />
                <rect x="132" y="144" width="14" height="6" rx="1.5" fill="#2563EB" />
                <rect x="132" y="153" width="14" height="4" rx="1" fill="#4F46E5" />
                <rect x="132" y="160" width="10" height="4" rx="1" fill="#93C5FD" />
              </g>
              <rect x="168" y="218" width="46" height="16" rx="4" fill="#334155" />
              <path d="M180 218L194 196H206L194 218H180Z" fill="#475569" />
              <rect
                x="184"
                y="175"
                width="36"
                height="24"
                rx="4"
                transform="rotate(-18 184 175)"
                fill="#1E293B"
              />
              <rect
                x="188"
                y="178"
                width="28"
                height="16"
                rx="2"
                transform="rotate(-18 188 178)"
                fill="#DBEAFE"
              />
              <path d="M236 212H276L271 234H241L236 212Z" fill="#FDBA74" />
              <circle cx="249" cy="209" r="6" fill="#FFFFFF" />
              <circle cx="263" cy="209" r="6" fill="#FFFFFF" />
              <rect x="108" y="234" width="215" height="12" rx="3" fill="#F8FAFC" />
              <rect x="116" y="246" width="200" height="74" fill="#CBD5E1" />
            </svg>
          </div>
        </div>

        <div className="flex flex-col items-center w-full max-w-130 shrink-0">
          <motion.div
            initial={false}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            className="w-full rounded-2xl bg-white px-6 py-8 sm:px-10 sm:py-9 shadow-[0_20px_50px_rgba(37,99,235,0.10)] border border-[#DBEAFE]"
          >
            <div className="text-center mb-6">
              <h1
                className="text-[26px] sm:text-[30px] font-extrabold tracking-tight"
                style={{ color: "var(--primary)" }}
              >
                Pharma Pos
              </h1>
              <p className="mt-1 text-sm sm:text-[15px] text-slate-500 font-medium">
                Welcome back, please log in to your account
              </p>
            </div>

            <form onSubmit={handleLogin} className="space-y-4">
              {!mfaStep ? (
                <>
              <div
                className="flex items-stretch rounded-lg border bg-white overflow-hidden transition-all focus-within:border-[#2563EB] focus-within:ring-2 focus-within:ring-[#DBEAFE] border-slate-300"
              >
                <div className="flex w-12 items-center justify-center border-r border-slate-300 bg-slate-50/70 text-slate-500 shrink-0">
                  <User className="h-4.5 w-4.5" strokeWidth={1.8} />
                </div>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter your email address"
                  suppressHydrationWarning
                  className="w-full px-3.5 py-2.5 text-sm sm:text-[14.5px] text-slate-700 placeholder:text-slate-400 focus:outline-none bg-transparent"
                />
              </div>

              <div
                className="flex items-stretch rounded-lg border bg-white overflow-hidden transition-all focus-within:border-[#2563EB] focus-within:ring-2 focus-within:ring-[#DBEAFE] border-slate-300"
              >
                <div className="flex w-12 items-center justify-center border-r border-slate-300 bg-slate-50/70 text-slate-500 shrink-0">
                  <Lock className="h-4.5 w-4.5" strokeWidth={1.8} />
                </div>
                <input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="password"
                  suppressHydrationWarning
                  className="w-full px-3.5 py-2.5 text-sm sm:text-[14.5px] text-slate-700 placeholder:text-slate-400 focus:outline-none bg-transparent"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="flex items-center justify-center px-3.5 text-slate-500 hover:text-[#2563EB] transition-colors cursor-pointer shrink-0"
                >
                  {showPassword ? (
                    <Eye className="h-4.5 w-4.5" />
                  ) : (
                    <EyeOff className="h-4.5 w-4.5" />
                  )}
                </button>
              </div>

              <div className="flex items-center justify-between pt-0.5 text-[13px] sm:text-[13.5px]">
                <label className="flex items-center gap-2 cursor-pointer text-slate-600 hover:text-slate-800">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="checkbox checkbox-xs rounded border-slate-400 [--chkbg:#2563EB] [--chkfg:white]"
                  />
                  <span>Remember me</span>
                </label>

                <Link
                  href="/forgot-password"
                  className="text-slate-600 underline decoration-slate-400 underline-offset-2 hover:text-[#2563EB] transition-colors"
                >
                  Forgot your password?
                </Link>
              </div>
                </>
              ) : (
                <div className="space-y-4 text-center">
                  <p className="text-sm font-semibold text-slate-800">
                    {mfaStep === "setup"
                      ? "Secure your account with an authenticator app"
                      : "Enter your authenticator code"}
                  </p>
                  {mfaStep === "setup" && (
                    <div className="space-y-2">
                      {mfaQrCode && (
                        <Image
                          src={mfaQrCode}
                          alt="Authenticator setup QR code"
                          width={160}
                          height={160}
                          unoptimized
                          className="mx-auto h-40 w-40"
                        />
                      )}
                      <p className="text-xs text-slate-500">
                        Scan the QR code or enter this setup key manually:
                      </p>
                      <code className="block break-all rounded-lg bg-slate-50 p-2 text-xs text-slate-700">
                        {mfaSecret}
                      </code>
                    </div>
                  )}
                  <input
                    type="text"
                    inputMode="numeric"
                    autoComplete="one-time-code"
                    pattern="[0-9]{6}"
                    maxLength={6}
                    value={mfaCode}
                    onChange={(e) => setMfaCode(e.target.value.replace(/\D/g, ""))}
                    placeholder="6-digit authenticator code"
                    required
                    className="input input-bordered h-11 w-full rounded-lg border-slate-300 text-center text-lg tracking-[0.3em]"
                  />
                </div>
              )}

              <button
                type="submit"
                disabled={isLoading}
                style={{
                  background:
                    "linear-gradient(90deg, var(--primary) 0%, var(--secondary) 100%)",
                }}
                className="btn w-full border-none text-white text-[15px] font-semibold h-11 min-h-11 rounded-lg shadow-md shadow-blue-600/20 hover:shadow-lg hover:shadow-indigo-600/25 hover:brightness-105 active:scale-[0.99] transition-all"
              >
                {isLoading ? (
                  <span className="loading loading-spinner loading-sm text-white" />
                ) : (
                  mfaStep === "setup"
                    ? "Verify and enable 2FA"
                    : mfaStep === "verify"
                      ? "Verify code"
                      : "Log in"
                )}
              </button>
              {mfaStep && (
                <button
                  type="button"
                  onClick={() => {
                    setMfaStep("");
                    setMfaToken("");
                    setMfaCode("");
                    setMfaSecret("");
                    setMfaQrCode("");
                  }}
                  className="w-full text-xs font-medium text-slate-500 hover:text-slate-800"
                >
                  Back to login
                </button>
              )}
            </form>

            <div className="mt-3.5 flex items-center justify-between text-[13px] sm:text-[13.5px]">
              <Link
                href="/"
                style={{ color: "var(--primary)" }}
                className="underline underline-offset-2 hover:opacity-80 font-medium"
              >
                Return to homepage
              </Link>
              <Link
                href="/register"
                style={{ color: "var(--secondary)" }}
                className="underline underline-offset-2 hover:opacity-80 font-medium"
              >
                Create an account
              </Link>
            </div>
          </motion.div>
        </div>

        <div className="pointer-events-none hidden lg:block w-63 xl:w-73 shrink-0">
          <div className="animate-float-delayed">
            <svg
              viewBox="0 0 330 330"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              className="w-full h-auto"
            >
              <path
                d="M40 270C30 220 85 190 140 195C195 200 245 170 295 205C325 225 320 295 300 330H40V270Z"
                fill="#DBEAFE"
                fillOpacity="0.75"
              />
              <path
                d="M150 130C150 112 170 100 198 100C226 100 246 112 252 135L265 330H140L150 130Z"
                fill="#FFFFFF"
              />
              <path d="M180 102H216L205 185H190L180 102Z" fill="#4F46E5" />
              <path d="M178 102L194 185L172 162L178 102Z" fill="#E2E8F0" />
              <path d="M218 102L202 185L224 162L218 102Z" fill="#E2E8F0" />
              <rect x="190" y="84" width="16" height="20" rx="6" fill="#FDBA74" />
              <circle cx="198" cy="64" r="24" fill="#FED7AA" />
              <path
                d="M174 60C173 42 186 33 203 35C218 37 224 47 222 61C214 53 202 50 189 52C182 53 177 56 174 60Z"
                fill="#1E293B"
              />
              <circle cx="190" cy="62" r="2.2" fill="#1E293B" />
              <circle cx="206" cy="62" r="2.2" fill="#1E293B" />
              <path
                d="M180 68H216L213 84C211 88 205 90 198 90C191 90 185 88 183 84L180 68Z"
                fill="#F8FAFC"
                stroke="#CBD5E1"
                strokeWidth="1.5"
              />
              <rect
                x="76"
                y="150"
                width="24"
                height="44"
                rx="4"
                transform="rotate(-14 76 150)"
                fill="#F97316"
              />
              <rect
                x="74"
                y="144"
                width="28"
                height="8"
                rx="2"
                transform="rotate(-14 74 144)"
                fill="#F1F5F9"
              />
              <rect
                x="102"
                y="136"
                width="28"
                height="48"
                rx="4"
                transform="rotate(-6 102 136)"
                fill="#93C5FD"
              />
              <circle cx="111" cy="147" r="3" fill="#EFF6FF" />
              <circle cx="121" cy="147" r="3" fill="#EFF6FF" />
              <circle cx="111" cy="158" r="3" fill="#EFF6FF" />
              <circle cx="121" cy="158" r="3" fill="#EFF6FF" />
              <rect x="132" y="142" width="24" height="45" rx="6" fill="#1E3A8A" />
              <rect x="137" y="131" width="14" height="12" rx="2" fill="#2563EB" />
              <rect
                x="182"
                y="134"
                width="12"
                height="52"
                rx="6"
                transform="rotate(14 182 134)"
                fill="#E0F2FE"
                stroke="#38BDF8"
                strokeWidth="1.5"
              />
              <rect x="74" y="176" width="122" height="112" rx="8" fill="#2563EB" />
              <path
                d="M112 176V162C112 154 118 148 126 148H144C152 148 158 154 158 162V176"
                stroke="#1D4ED8"
                strokeWidth="5"
                strokeLinecap="round"
              />
              <circle cx="135" cy="232" r="30" fill="#FFFFFF" />
              <rect x="130" y="216" width="10" height="32" rx="2" fill="#2563EB" />
              <rect x="119" y="227" width="32" height="10" rx="2" fill="#2563EB" />
              <path
                d="M168 242C168 234 176 230 186 230H218V258H182C173 258 168 251 168 242Z"
                fill="#38BDF8"
              />
            </svg>
          </div>
        </div>
      </div>

      <AnimatePresence>
        {toastMessage && (
          <motion.div
            initial={{ opacity: 0, y: 24, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.95 }}
            className="toast toast-end toast-bottom z-50"
          >
            <div
              className="alert shadow-lg text-white border-none flex items-center gap-2.5"
              style={{ backgroundColor: "var(--primary)" }}
            >
              <CheckCircle2 className="h-5 w-5 shrink-0 text-[#DBEAFE]" />
              <span className="text-sm font-medium">{toastMessage}</span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}

export default function PharmacyLoginPage() {
  return (
    <PublicOnlyGuard>
      <LoginForm />
    </PublicOnlyGuard>
  );
}