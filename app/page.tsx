"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Shield, Mail, Lock, CheckCircle2, ArrowRight, BookOpen, Clock, Activity, MessageSquare } from "lucide-react";
import Link from "next/link";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  // Check if already authenticated on mount
  useEffect(() => {
    async function checkAuth() {
      try {
        const res = await fetch("/api/auth/me");
        if (res.ok) {
          const data = await res.json();
          if (data.authenticated) {
            router.push(getHomeForRole(data.user.role));
          }
        }
      } catch (err) {
        console.log("Not authenticated", err);
      }
    }
    checkAuth();
  }, [router]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Login failed");
      } else {
        router.push(getHomeForRole(data.user.role));
        router.refresh();
      }
    } catch (err: any) {
      setError("Something went wrong. Please check connection.");
    } finally {
      setLoading(false);
    }
  };

  const triggerQuickLogin = async (roleEmail: string, rolePass: string) => {
    setError("");
    setLoading(true);
    setEmail(roleEmail);
    setPassword(rolePass);

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: roleEmail, password: rolePass }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Login failed");
      } else {
        router.push(getHomeForRole(data.user.role));
        router.refresh();
      }
    } catch (err: any) {
      setError("Quick login failed.");
    } finally {
      setLoading(false);
    }
  };

  const getHomeForRole = (role: string) => {
    switch (role) {
      case "STUDENT":
        return "/student";
      case "DEPT_HEAD":
      case "DEPT_STAFF":
        return "/department";
      case "DIRECTOR":
        return "/director";
      case "ADMIN":
        return "/admin";
      default:
        return "/";
    }
  };

  const demoAccounts = [
    { label: "Student", email: "student@campusconnect.edu", pass: "student123", color: "from-indigo-500 to-indigo-600" },
    { label: "Hostel Head", email: "hostelhead@campusconnect.edu", pass: "hostelhead123", color: "from-amber-500 to-amber-600" },
    { label: "Hostel Staff", email: "hostelstaff@campusconnect.edu", pass: "hostelstaff123", color: "from-emerald-500 to-emerald-600" },
    { label: "Director", email: "director@campusconnect.edu", pass: "director123", color: "from-rose-500 to-rose-600" },
    { label: "Super Admin", email: "admin@campusconnect.edu", pass: "admin123", color: "from-purple-500 to-purple-600" },
  ];

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col justify-between selection:bg-indigo-500 selection:text-white">
      {/* Top Decoration */}
      <div className="absolute top-0 left-0 w-full h-[500px] bg-gradient-to-b from-indigo-900/10 via-transparent to-transparent pointer-events-none" />

      {/* Main Container */}
      <main className="flex-grow max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 flex flex-col lg:flex-row items-center justify-center gap-12 z-10">
        
        {/* Left Side: Pitch and Details */}
        <div className="flex-1 max-w-2xl text-center lg:text-left space-y-8">
          <div className="inline-flex items-center space-x-2 bg-indigo-950/60 border border-indigo-850 px-3.5 py-1.5 rounded-full text-indigo-400 text-sm font-semibold tracking-wide shadow-inner">
            <Activity className="w-4 h-4 animate-pulse" />
            <span>Smart College Governance & Redressal</span>
          </div>

          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black tracking-tight leading-none">
            Campus
            <span className="bg-gradient-to-r from-indigo-400 via-purple-400 to-rose-400 bg-clip-text text-transparent">
              Connect
            </span>
          </h1>

          <p className="text-lg text-slate-400 font-medium max-w-xl">
            A centralized enterprise platform to submit grievances, optimize department workflows, track action timelines, and handle automated complaint escalations.
          </p>

          {/* Workflow Steps */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-w-lg mx-auto lg:mx-0">
            <div className="flex items-start space-x-3 bg-slate-900/60 border border-slate-800 p-4 rounded-xl shadow-md">
              <CheckCircle2 className="w-5 h-5 text-indigo-400 mt-0.5 flex-shrink-0" />
              <div>
                <h3 className="font-semibold text-slate-200 text-sm">Submit Complaints</h3>
                <p className="text-xs text-slate-400 mt-1">Students file grievances with categories, departments, and priority levels.</p>
              </div>
            </div>
            <div className="flex items-start space-x-3 bg-slate-900/60 border border-slate-800 p-4 rounded-xl shadow-md">
              <Clock className="w-5 h-5 text-amber-400 mt-0.5 flex-shrink-0" />
              <div>
                <h3 className="font-semibold text-slate-200 text-sm">Escalate Automatically</h3>
                <p className="text-xs text-slate-400 mt-1">Unresolved issues escalate to the Director after 7 days automatically.</p>
              </div>
            </div>
            <div className="flex items-start space-x-3 bg-slate-900/60 border border-slate-800 p-4 rounded-xl shadow-md">
              <BookOpen className="w-5 h-5 text-emerald-400 mt-0.5 flex-shrink-0" />
              <div>
                <h3 className="font-semibold text-slate-200 text-sm">Track Progress</h3>
                <p className="text-xs text-slate-400 mt-1">Check action logs and state transitions live in a beautiful timeline.</p>
              </div>
            </div>
            <div className="flex items-start space-x-3 bg-slate-900/60 border border-slate-800 p-4 rounded-xl shadow-md">
              <MessageSquare className="w-5 h-5 text-rose-400 mt-0.5 flex-shrink-0" />
              <div>
                <h3 className="font-semibold text-slate-200 text-sm">Provide Ratings</h3>
                <p className="text-xs text-slate-400 mt-1">Rate solutions out of 5 stars to calculate department performance metrics.</p>
              </div>
            </div>
          </div>
        </div>

        {/* Right Side: Login Panel */}
        <div className="w-full max-w-[420px] glass-panel rounded-2xl p-8 shadow-2xl relative overflow-hidden group">
          <div className="absolute -top-10 -right-10 w-32 h-32 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none group-hover:bg-indigo-500/20 transition-all duration-500" />
          
          <div className="flex flex-col items-center mb-6">
            <div className="w-12 h-12 bg-gradient-to-tr from-indigo-500 to-purple-600 rounded-xl flex items-center justify-center shadow-lg shadow-indigo-500/25 transition-transform hover:rotate-6">
              <Shield className="w-6 h-6 text-white" />
            </div>
            <h2 className="text-xl font-bold text-slate-100 mt-3 tracking-tight">Welcome Back</h2>
            <p className="text-xs text-slate-400 mt-1">Sign in to manage your campus account</p>
          </div>

          {error && (
            <div className="bg-rose-950/40 border border-rose-900/30 text-rose-450 px-4 py-3 rounded-xl text-xs mb-4 animate-in fade-in duration-200">
              {error}
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-[10px] font-semibold text-slate-400 uppercase tracking-wide mb-1.5">
                Email Address
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-500 pointer-events-none">
                  <Mail className="w-4 h-4" />
                </span>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@campusconnect.edu"
                  className="w-full glass-input text-slate-105 pl-10 pr-4 py-2.5 rounded-xl text-xs font-medium outline-none"
                  required
                />
              </div>
            </div>

            <div>
              <div className="flex justify-between items-center mb-1.5">
                <label className="block text-[10px] font-semibold text-slate-400 uppercase tracking-wide">
                  Password
                </label>
                <a href="#forgot" onClick={(e) => { e.preventDefault(); alert("Please contact Super Admin to reset your password."); }} className="text-[10px] text-indigo-400 hover:text-indigo-300 transition font-bold">
                  Forgot Password?
                </a>
              </div>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-500 pointer-events-none">
                  <Lock className="w-4 h-4" />
                </span>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full glass-input text-slate-105 pl-10 pr-4 py-2.5 rounded-xl text-xs font-medium outline-none"
                  required
                />
              </div>
            </div>

            {/* Remember Me Checkbox */}
            <div className="flex items-center justify-between pb-1">
              <label className="flex items-center space-x-2 cursor-pointer group/check select-none">
                <input
                  type="checkbox"
                  className="w-3.5 h-3.5 rounded border-slate-800 bg-slate-950 text-indigo-650 focus:ring-indigo-500 focus:ring-offset-slate-950 accent-indigo-500"
                />
                <span className="text-[11px] text-slate-400 group-hover/check:text-slate-350 transition">
                  Remember me
                </span>
              </label>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full glass-btn-primary disabled:opacity-50 text-white font-bold py-2.5 px-4 rounded-xl text-xs transition shadow-lg shadow-indigo-600/20 flex items-center justify-center space-x-1"
            >
              <span>{loading ? "Authenticating..." : "Sign In"}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          {/* Registration Links */}
          <div className="mt-6 text-center text-xs text-slate-400 space-y-2.5">
            <div>
              <span>New student? </span>
              <Link href="/register" className="text-indigo-400 hover:text-indigo-300 font-bold underline underline-offset-4 transition">
                Create Student Account
              </Link>
            </div>
            <div>
              <span>New staff / head? </span>
              <Link href="/register/other" className="text-amber-400 hover:text-amber-300 font-bold underline underline-offset-4 transition">
                Create Staff Account
              </Link>
            </div>
          </div>

          {/* Quick Demo Logins */}
          <div className="mt-8 pt-6 border-t border-slate-800/80">
            <h4 className="text-[10px] font-bold text-slate-500 uppercase tracking-widest text-center mb-3">
              One-Click Demo Roles
            </h4>
            <div className="flex flex-wrap gap-2 justify-center">
              {demoAccounts.map((account) => (
                <button
                  key={account.label}
                  onClick={() => triggerQuickLogin(account.email, account.pass)}
                  disabled={loading}
                  className={`px-2.5 py-1.5 rounded-lg bg-gradient-to-tr ${account.color} hover:scale-102 hover:brightness-110 disabled:opacity-50 text-[10px] font-bold text-white transition shadow shadow-black/45`}
                >
                  {account.label}
                </button>
              ))}
            </div>
          </div>

        </div>
      </main>

      {/* Footer */}
      <footer className="py-6 border-t border-slate-900 bg-slate-950 text-center text-[11px] text-slate-600 z-10">
        <p>© 2026 CampusConnect Smart Governance Redressal Platform. Built for Institutional Transparency.</p>
      </footer>
    </div>
  );
}
