"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Bell, LogOut, Shield, Compass, ChevronDown, Check, Search } from "lucide-react";
import Link from "next/link";

interface UserProfile {
  id: string;
  name: string;
  email: string;
  role: string;
}

export default function Navbar() {
  const router = useRouter();
  const [user, setUser] = useState<UserProfile | null>(null);
  const [showNotifications, setShowNotifications] = useState(false);
  const [notifications, setNotifications] = useState<any[]>([]);

  useEffect(() => {
    fetchUser();
    fetchNotifications();
  }, []);

  const fetchUser = async () => {
    try {
      const res = await fetch("/api/auth/me");
      if (res.ok) {
        const data = await res.json();
        if (data.authenticated) {
          setUser(data.user);
        }
      }
    } catch (err) {
      console.error("Error fetching user in navbar:", err);
    }
  };

  const fetchNotifications = async () => {
    try {
      const res = await fetch("/api/auth/me");
      if (res.ok) {
        const data = await res.json();
        if (data.authenticated && data.user.id) {
          setNotifications([
            { id: "1", title: "Welcome to CampusConnect", message: "Digitizing college governance for transparency.", time: "Just now" },
            { id: "2", title: "Active Escalations Enabled", message: "Stagnant tickets automatically escalate to the Director after 7 days.", time: "1 hour ago" }
          ]);
        }
      }
    } catch (err) {
      console.log("Error loading notifications:", err);
    }
  };

  const handleLogout = async () => {
    try {
      const res = await fetch("/api/auth/logout", { method: "POST" });
      if (res.ok) {
        router.push("/");
        router.refresh();
      }
    } catch (err) {
      console.error("Error logging out:", err);
    }
  };

  if (!user) return null;

  const roleColors: Record<string, string> = {
    STUDENT: "bg-indigo-500/10 text-indigo-455 border-indigo-500/30",
    DEPT_HEAD: "bg-amber-500/10 text-amber-455 border-amber-500/30",
    DEPT_STAFF: "bg-emerald-500/10 text-emerald-455 border-emerald-500/30",
    DIRECTOR: "bg-rose-500/10 text-rose-455 border-rose-500/30",
    ADMIN: "bg-purple-500/10 text-purple-455 border-purple-500/30",
  };

  const getRoleLabel = (role: string) => {
    switch (role) {
      case "STUDENT":
        return "Student";
      case "DEPT_HEAD":
        return "Department Head";
      case "DEPT_STAFF":
        return "Department Staff";
      case "DIRECTOR":
        return "Director";
      case "ADMIN":
        return "Super Admin";
      default:
        return role;
    }
  };

  return (
    <nav className="sticky top-0 z-50 backdrop-blur-md bg-slate-950/70 border-b border-slate-900 text-slate-100 shadow-xl transition-all duration-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo & Navigation */}
          <div className="flex items-center space-x-8">
            <Link href="/" className="flex items-center space-x-2.5 group">
              <div className="p-2 bg-gradient-to-tr from-indigo-500 to-purple-600 rounded-xl shadow-md shadow-indigo-650/10 transition-transform group-hover:scale-105">
                <Shield className="w-5 h-5 text-white" />
              </div>
              <span className="font-extrabold text-lg tracking-tight bg-gradient-to-r from-slate-100 via-slate-200 to-indigo-350 bg-clip-text text-transparent group-hover:brightness-110">
                CampusConnect
              </span>
            </Link>
            <div className="hidden lg:flex items-center space-x-1.5 text-xs text-slate-500">
              <Compass className="w-3.5 h-3.5" />
              <span>Redressal System v1.0</span>
            </div>
          </div>

          {/* Search bar */}
          <div className="hidden md:flex flex-1 max-w-sm mx-4">
            <div className="relative w-full">
              <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-500 pointer-events-none">
                <Search className="w-3.5 h-3.5" />
              </span>
              <input
                type="text"
                placeholder="Search ticket IDs, departments..."
                className="w-full glass-input text-slate-200 pl-9 pr-4 py-1.5 rounded-xl text-xs outline-none"
              />
            </div>
          </div>

          {/* User Profile & Action Tools */}
          <div className="flex items-center space-x-4">
            {/* User Profile Details */}
            <div className="flex items-center space-x-3 bg-slate-900/50 border border-slate-850 px-3.5 py-1.5 rounded-xl">
              <div className="w-6 h-6 rounded-lg bg-gradient-to-tr from-indigo-500 to-purple-500 flex items-center justify-center text-white font-extrabold text-xs shadow-inner">
                {user.name.charAt(0)}
              </div>
              <div className="text-left hidden sm:block">
                <p className="text-xs font-bold text-slate-200 leading-tight">{user.name}</p>
                <span className={`inline-block text-[9px] font-extrabold border rounded-md px-1.5 py-0.5 mt-1 leading-none ${roleColors[user.role]}`}>
                  {getRoleLabel(user.role)}
                </span>
              </div>
            </div>

            {/* Notifications Dropdown */}
            <div className="relative">
              <button
                onClick={() => setShowNotifications(!showNotifications)}
                className="p-2 text-slate-400 hover:text-white bg-slate-900/60 hover:bg-slate-900 border border-slate-850 hover:border-slate-800 rounded-xl transition relative focus:outline-none"
              >
                <Bell className="w-4.5 h-4.5" />
                <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 bg-rose-500 rounded-full animate-ping"></span>
                <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 bg-rose-500 rounded-full"></span>
              </button>

              {showNotifications && (
                <div className="absolute right-0 mt-3.5 w-80 glass-panel rounded-2xl shadow-2xl overflow-hidden z-50 animate-in fade-in slide-in-from-top-2 duration-150">
                  <div className="px-4 py-3 bg-slate-950/90 border-b border-slate-850/60 flex justify-between items-center">
                    <span className="font-bold text-[10px] text-slate-450 uppercase tracking-widest">Inbox Notifications</span>
                    <span className="text-[9px] bg-indigo-950/40 border border-indigo-900/50 px-2 py-0.5 rounded-full text-indigo-400 font-bold">New Updates</span>
                  </div>
                  <div className="divide-y divide-slate-850/60 max-h-64 overflow-y-auto">
                    {notifications.map((n) => (
                      <div key={n.id} className="p-4 hover:bg-slate-950/80 transition flex items-start space-x-3">
                        <div className="p-1 bg-indigo-500/10 rounded-lg text-indigo-400 border border-indigo-500/20 mt-0.5">
                          <Check className="w-3.5 h-3.5" />
                        </div>
                        <div>
                          <p className="text-xs font-bold text-slate-200">{n.title}</p>
                          <p className="text-[11px] text-slate-450 mt-0.5 leading-relaxed">{n.message}</p>
                          <span className="text-[9px] text-slate-600 block mt-1">{n.time}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Logout Trigger */}
            <button
              onClick={handleLogout}
              className="flex items-center space-x-1.5 px-3 py-2 text-xs font-bold text-rose-455 hover:text-white bg-rose-950/20 border border-rose-900/30 hover:bg-rose-900/30 hover:border-rose-700/40 rounded-xl transition shadow"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Sign Out</span>
            </button>
          </div>

        </div>
      </div>
    </nav>
  );
}
