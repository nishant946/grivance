"use client";

import { useEffect, useState } from "react";
import Navbar from "@/components/navbar";
import { Loader2, AlertCircle, ShieldAlert, BarChart3, Megaphone, Send, Shuffle, CheckCircle, RefreshCw, Star } from "lucide-react";
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, Legend, PieChart, Pie, Cell } from "recharts";

interface Department {
  id: string;
  name: string;
}

interface Complaint {
  id: string;
  title: string;
  category: string;
  priority: string;
  status: string;
  createdAt: string;
  isEscalated: boolean;
  departmentId: string;
  department: { name: string };
  assignedStaff: { name: string } | null;
  feedbacks: { rating: number }[];
}

export default function DirectorDashboard() {
  const [complaints, setComplaints] = useState<Complaint[]>([]);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [loading, setLoading] = useState(true);

  // Transfer state
  const [selectedTicket, setSelectedTicket] = useState<Complaint | null>(null);
  const [transferDeptId, setTransferDeptId] = useState("");
  const [transferRemarks, setTransferRemarks] = useState("");
  const [transferring, setTransferring] = useState(false);

  // Escalation scan state
  const [escalating, setEscalating] = useState(false);

  // Notice state
  const [noticeTitle, setNoticeTitle] = useState("");
  const [noticeDesc, setNoticeDesc] = useState("");
  const [submittingNotice, setSubmittingNotice] = useState(false);

  useEffect(() => {
    fetchDirectorData();
  }, []);

  const fetchDirectorData = async () => {
    setLoading(true);
    try {
      const [compRes, deptRes] = await Promise.all([
        fetch("/api/complaints"),
        fetch("/api/departments"),
      ]);

      if (compRes.ok) setComplaints(await compRes.json());
      if (deptRes.ok) {
        const depts = await deptRes.json();
        setDepartments(depts);
        if (depts.length > 0) setTransferDeptId(depts[0].id);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleEscalationScan = async () => {
    setEscalating(true);
    try {
      const res = await fetch("/api/cron/escalate?force=true", { method: "POST" });
      if (res.ok) {
        const data = await res.json();
        alert(data.message || "Escalation scan finished.");
        // Reload data
        fetchDirectorData();
      } else {
        alert("Failed to run escalation scan.");
      }
    } catch (err) {
      alert("Error triggering escalation.");
    } finally {
      setEscalating(false);
    }
  };

  const handleTransferSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTicket || !transferDeptId) return;
    setTransferring(true);

    try {
      const res = await fetch(`/api/complaints/${selectedTicket.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          departmentId: transferDeptId,
          remarks: transferRemarks || "Transferred by Director due to administrative override.",
        }),
      });

      if (res.ok) {
        alert("Grievance ticket transferred successfully!");
        setSelectedTicket(null);
        setTransferRemarks("");
        fetchDirectorData();
      } else {
        alert("Failed to transfer grievance.");
      }
    } catch (err) {
      alert("Connection error.");
    } finally {
      setTransferring(false);
    }
  };

  const handleCloseTicket = async (ticketId: string) => {
    if (!confirm("Are you sure you want to administratively close this grievance?")) return;

    try {
      const res = await fetch(`/api/complaints/${ticketId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          status: "CLOSED",
          remarks: "Administratively closed by Director override.",
        }),
      });

      if (res.ok) {
        alert("Grievance closed.");
        fetchDirectorData();
      } else {
        alert("Failed to close ticket.");
      }
    } catch (err) {
      alert("Error connecting.");
    }
  };

  const handlePostNotice = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!noticeTitle || !noticeDesc) return;
    setSubmittingNotice(true);

    try {
      const res = await fetch("/api/notices", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: noticeTitle, description: noticeDesc }),
      });

      if (res.ok) {
        alert("Announcement notice published to all student feeds!");
        setNoticeTitle("");
        setNoticeDesc("");
      } else {
        alert("Failed to publish announcement notice.");
      }
    } catch (err) {
      alert("Connection error.");
    } finally {
      setSubmittingNotice(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col">
        <Navbar />
        <div className="flex-grow flex flex-col items-center justify-center py-20 text-slate-500">
          <Loader2 className="w-10 h-10 animate-spin text-indigo-400 mb-3" />
          <p className="text-sm font-semibold">Loading Director overview...</p>
        </div>
      </div>
    );
  }

  // Analytics calculators
  const totalCount = complaints.length;
  const escalatedCount = complaints.filter((c) => c.status === "ESCALATED").length;
  const pendingCount = complaints.filter((c) => !["RESOLVED", "CLOSED", "REJECTED"].includes(c.status)).length;
  const resolvedCount = complaints.filter((c) => ["RESOLVED", "CLOSED"].includes(c.status)).length;

  const feedbacks = complaints.flatMap((c) => c.feedbacks || []).filter(Boolean);
  const avgSatisfaction = feedbacks.length > 0
    ? (feedbacks.reduce((acc, f) => acc + f.rating, 0) / feedbacks.length).toFixed(1)
    : "N/A";

  // Calculate complaints by department
  const deptStats: Record<string, { total: number; resolved: number }> = {};
  for (const c of complaints) {
    const dName = c.department.name;
    if (!deptStats[dName]) {
      deptStats[dName] = { total: 0, resolved: 0 };
    }
    deptStats[dName].total += 1;
    if (["RESOLVED", "CLOSED"].includes(c.status)) {
      deptStats[dName].resolved += 1;
    }
  }

  const departmentChartData = Object.entries(deptStats).map(([name, stats]) => ({
    name: name.substring(0, 12),
    Total: stats.total,
    Resolved: stats.resolved,
  }));

  const statusChartData = [
    { name: "Escalated", value: escalatedCount, color: "#ef4444" },
    { name: "Pending", value: pendingCount - escalatedCount > 0 ? pendingCount - escalatedCount : 0, color: "#f59e0b" },
    { name: "Resolved", value: resolvedCount, color: "#10b981" },
  ].filter(d => d.value > 0);

  const escalatedComplaints = complaints.filter((c) => c.status === "ESCALATED");

  const statusBadges: Record<string, string> = {
    NEW: "bg-indigo-950/60 text-indigo-400 border-indigo-900/50",
    ASSIGNED: "bg-blue-950/60 text-blue-400 border-blue-900/50",
    UNDER_REVIEW: "bg-cyan-950/60 text-cyan-400 border-cyan-900/50",
    IN_PROGRESS: "bg-amber-950/60 text-amber-400 border-amber-900/50",
    RESOLVED: "bg-emerald-950/60 text-emerald-455 border-emerald-900/50",
    CLOSED: "bg-slate-850/60 text-slate-400 border-slate-700/50",
    REJECTED: "bg-rose-950/60 text-rose-455 border-rose-900/50",
    ESCALATED: "bg-rose-900/40 text-rose-300 border-rose-700/50 animate-pulse",
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col">
      <Navbar />

      <main className="flex-grow max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full z-10 space-y-6">
        
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-slate-800/60 pb-5">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">Director Executive Suite</h1>
            <p className="text-sm text-slate-400 mt-1">Institutional grievance governance, escalations, and overrides.</p>
          </div>

          <button
            onClick={handleEscalationScan}
            disabled={escalating}
            className="inline-flex items-center justify-center space-x-2 bg-rose-900 hover:bg-rose-800 disabled:bg-rose-950 text-white font-bold py-2.5 px-5 rounded-xl shadow-lg transition-all"
          >
            <RefreshCw className={`w-4 h-4 ${escalating ? "animate-spin" : ""}`} />
            <span>{escalating ? "Scanning..." : "Trigger Escalation Scan"}</span>
          </button>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
          <div className="glass-panel glass-panel-hover p-4 rounded-xl text-center">
            <p className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Total Complaints</p>
            <h3 className="text-2xl font-black mt-0.5 text-slate-200">{totalCount}</h3>
          </div>
          <div className="glass-panel glass-panel-hover p-4 rounded-xl text-center border-l-4 border-l-rose-600">
            <p className="text-[10px] font-bold text-rose-400 uppercase tracking-wider">Escalated Tickets</p>
            <h3 className="text-2xl font-black mt-0.5 text-rose-300">{escalatedCount}</h3>
          </div>
          <div className="glass-panel glass-panel-hover p-4 rounded-xl text-center border-l-4 border-l-amber-500">
            <p className="text-[10px] font-bold text-amber-400 uppercase tracking-wider">Pending Redressals</p>
            <h3 className="text-2xl font-black mt-0.5 text-amber-300">{pendingCount}</h3>
          </div>
          <div className="glass-panel glass-panel-hover p-4 rounded-xl text-center border-l-4 border-l-emerald-500">
            <p className="text-[10px] font-bold text-emerald-450 uppercase tracking-wider">Resolved Tickets</p>
            <h3 className="text-2xl font-black mt-0.5 text-emerald-300">{resolvedCount}</h3>
          </div>
          <div className="glass-panel glass-panel-hover p-4 rounded-xl text-center border-l-4 border-l-indigo-500 flex flex-col justify-center items-center">
            <p className="text-[10px] font-bold text-indigo-400 uppercase tracking-wider">Student Satisfaction</p>
            <div className="flex items-center space-x-1 mt-0.5">
              <Star className="w-4 h-4 text-amber-400 fill-amber-400" />
              <h3 className="text-2xl font-black text-indigo-300 leading-none">{avgSatisfaction}</h3>
            </div>
          </div>
        </div>

        {/* Analytics Charts */}
        {complaints.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="glass-panel p-5 rounded-2xl">
              <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-4">Department Grievance Load</h3>
              <div className="h-56 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={departmentChartData}>
                    <XAxis dataKey="name" stroke="#94a3b8" fontSize={11} tickLine={false} />
                    <YAxis stroke="#94a3b8" fontSize={11} tickLine={false} />
                    <Tooltip cursor={{ fill: "rgba(255,255,255,0.05)" }} contentStyle={{ background: "#0f172a", border: "1px solid #334155", borderRadius: "12px", fontSize: "11px" }} />
                    <Legend wrapperStyle={{ fontSize: "11px", paddingTop: "8px" }} />
                    <Bar dataKey="Total" fill="#6366f1" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="Resolved" fill="#10b981" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="glass-panel p-5 rounded-2xl flex flex-col md:flex-row items-center justify-between">
              <div className="flex-grow">
                <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-4">Resolution Ratios</h3>
                <div className="h-56 w-full min-w-[200px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={statusChartData}
                        cx="50%"
                        cy="50%"
                        innerRadius={55}
                        outerRadius={75}
                        paddingAngle={4}
                        dataKey="value"
                      >
                        {statusChartData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip contentStyle={{ background: "#0f172a", border: "1px solid #334155", borderRadius: "12px", fontSize: "11px" }} />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              </div>
              <div className="space-y-3 mt-4 md:mt-0 md:pl-6 min-w-[120px]">
                {statusChartData.map((item, idx) => (
                  <div key={idx} className="flex items-center space-x-2.5 text-xs font-semibold">
                    <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: item.color }} />
                    <span className="text-slate-400">{item.name}:</span>
                    <span className="text-slate-200">{item.value}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Action Panel Splits */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* Left/Main Column: Escalations & Department Stats (span 8) */}
          <div className="lg:col-span-8 space-y-6">
            
            {/* Escalated list */}
            <div className="bg-slate-900/60 border border-slate-800/80 rounded-2xl p-6 shadow-md">
              <h2 className="text-base font-bold text-slate-100 flex items-center space-x-2 border-b border-slate-800 pb-3 mb-4">
                <ShieldAlert className="w-5 h-5 text-rose-500" />
                <span>Escalated Grievance Worklist</span>
              </h2>

              {escalatedComplaints.length === 0 ? (
                <div className="text-center py-12 text-slate-500 border border-dashed border-slate-805 rounded-xl">
                  No grievances currently escalated. Excellent department speed!
                </div>
              ) : (
                <div className="space-y-4">
                  {escalatedComplaints.map((c) => (
                    <div
                      key={c.id}
                      className="bg-slate-950/60 border border-slate-850 hover:border-slate-800 p-4 rounded-xl shadow-inner flex flex-col md:flex-row md:items-center justify-between gap-4 transition"
                    >
                      <div className="space-y-1">
                        <div className="flex items-center space-x-2.5 flex-wrap gap-y-1">
                          <span className="bg-rose-900/40 text-rose-300 border border-rose-700/50 px-2 py-0.5 rounded text-[9px] font-bold tracking-wider border uppercase">
                            Escalated
                          </span>
                          <span className="text-xs text-slate-500 font-semibold">
                            Submitted {new Date(c.createdAt).toLocaleDateString()}
                          </span>
                        </div>
                        <h4 className="font-bold text-sm text-slate-200">{c.title}</h4>
                        <div className="text-[10px] text-slate-400 space-x-2">
                          <span>Dept: <strong className="text-slate-300">{c.department.name}</strong></span>
                          <span>•</span>
                          <span>Staff: <strong className="text-slate-300">{c.assignedStaff ? c.assignedStaff.name : "Unassigned"}</strong></span>
                        </div>
                      </div>

                      <div className="flex items-center space-x-2 flex-wrap gap-y-2">
                        <button
                          onClick={() => setSelectedTicket(c)}
                          className="inline-flex items-center justify-center space-x-1.5 px-3 py-1.5 bg-indigo-950/40 border border-indigo-900/60 hover:bg-indigo-900/40 hover:border-indigo-700/60 text-indigo-400 rounded-lg text-xs font-bold transition"
                        >
                          <Shuffle className="w-3.5 h-3.5" />
                          <span>Transfer</span>
                        </button>
                        <button
                          onClick={() => handleCloseTicket(c.id)}
                          className="inline-flex items-center justify-center space-x-1.5 px-3 py-1.5 bg-emerald-950/40 border border-emerald-900/60 hover:bg-emerald-900/40 hover:border-emerald-700/60 text-emerald-400 rounded-lg text-xs font-bold transition"
                        >
                          <CheckCircle className="w-3.5 h-3.5" />
                          <span>Force Close</span>
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Department Performance Metrics */}
            <div className="bg-slate-900/60 border border-slate-800/80 rounded-2xl p-6 shadow-md">
              <h2 className="text-base font-bold text-slate-100 flex items-center space-x-2 border-b border-slate-800 pb-3 mb-4">
                <BarChart3 className="w-5 h-5 text-indigo-400" />
                <span>Department Load & Resolution Analytics</span>
              </h2>

              {Object.keys(deptStats).length === 0 ? (
                <div className="text-center py-6 text-slate-650 text-xs">
                  No metrics available. Submit complaints to populate load analytics.
                </div>
              ) : (
                <div className="space-y-4">
                  {Object.entries(deptStats).map(([deptName, stats]) => {
                    const pct = ((stats.resolved / stats.total) * 100).toFixed(0);
                    return (
                      <div key={deptName} className="space-y-2">
                        <div className="flex justify-between items-center text-xs font-semibold">
                          <span className="text-slate-350">{deptName}</span>
                          <span className="text-slate-450">
                            {stats.resolved}/{stats.total} Resolved ({pct}%)
                          </span>
                        </div>
                        {/* Progress Bar */}
                        <div className="w-full h-3 bg-slate-950 rounded-full border border-slate-850 overflow-hidden">
                          <div
                            className="h-full bg-gradient-to-r from-indigo-500 to-purple-600 rounded-full transition-all duration-300"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

          </div>

          {/* Right Column: Transfer & notice creation panels (span 4) */}
          <div className="lg:col-span-4 space-y-6">
            
            {/* Transfer Overrides Panel */}
            {selectedTicket && (
              <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-5 shadow-md space-y-4 animate-in fade-in slide-in-from-right-4 duration-300">
                <h3 className="text-sm font-bold text-slate-200 flex items-center space-x-2">
                  <Shuffle className="w-4 h-4 text-indigo-400" />
                  <span>Transfer Grievance</span>
                </h3>
                <p className="text-[10px] text-slate-450 leading-relaxed">
                  Override department assignation for ticket: <strong className="text-slate-300">&ldquo;{selectedTicket.title}&rdquo;</strong>.
                </p>

                <form onSubmit={handleTransferSubmit} className="space-y-3.5">
                  <div>
                    <label className="block text-[10px] font-semibold text-slate-400 uppercase tracking-wide mb-1">
                      New Department
                    </label>
                    <select
                      value={transferDeptId}
                      onChange={(e) => setTransferDeptId(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-805 text-slate-100 px-3 py-2 rounded-lg text-xs outline-none transition"
                      required
                    >
                      {departments.map((d) => (
                        <option key={d.id} value={d.id}>{d.name}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-[10px] font-semibold text-slate-400 uppercase tracking-wide mb-1">
                      Transfer Remarks
                    </label>
                    <textarea
                      value={transferRemarks}
                      onChange={(e) => setTransferRemarks(e.target.value)}
                      placeholder="Explain reasons for transfer override..."
                      rows={2}
                      className="w-full bg-slate-950 border border-slate-805 text-slate-100 px-3 py-2 rounded-lg text-xs outline-none transition resize-none"
                    />
                  </div>

                  <div className="flex items-center space-x-2">
                    <button
                      type="submit"
                      disabled={transferring}
                      className="flex-grow bg-indigo-650 hover:bg-indigo-600 disabled:bg-indigo-850 text-white font-bold py-2 px-3 rounded-lg text-xs transition"
                    >
                      {transferring ? "Transferring..." : "Confirm Transfer"}
                    </button>
                    <button
                      type="button"
                      onClick={() => setSelectedTicket(null)}
                      className="text-xs font-bold text-slate-400 hover:text-white px-2 py-2"
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              </div>
            )}

            {/* Announcement Notice publisher */}
            <div className="bg-slate-900/60 border border-slate-800/80 rounded-2xl p-5 shadow-md">
              <h2 className="text-sm font-bold text-slate-200 flex items-center space-x-2 border-b border-slate-800 pb-3 mb-4">
                <Megaphone className="w-4 h-4 text-indigo-400" />
                <span>Publish Notice Announcement</span>
              </h2>

              <form onSubmit={handlePostNotice} className="space-y-4">
                <div>
                  <label className="block text-[10px] font-semibold text-slate-400 uppercase tracking-wide mb-1.5">
                    Notice Title
                  </label>
                  <input
                    type="text"
                    value={noticeTitle}
                    onChange={(e) => setNoticeTitle(e.target.value)}
                    placeholder="e.g. Schedule for Scholarship Documents Submission"
                    className="w-full bg-slate-950 border border-slate-805 text-slate-100 px-3.5 py-2 rounded-lg text-xs outline-none transition"
                    required
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-semibold text-slate-400 uppercase tracking-wide mb-1.5">
                    Notice Content
                  </label>
                  <textarea
                    value={noticeDesc}
                    onChange={(e) => setNoticeDesc(e.target.value)}
                    placeholder="Detail the announcement instructions, target audiences, dates, or guidelines..."
                    rows={4}
                    className="w-full bg-slate-950 border border-slate-805 text-slate-100 px-3.5 py-2 rounded-lg text-xs outline-none transition resize-none"
                    required
                  />
                </div>

                <button
                  type="submit"
                  disabled={submittingNotice}
                  className="w-full bg-indigo-650 hover:bg-indigo-600 disabled:bg-indigo-850 text-white font-bold py-2.5 px-4 rounded-lg text-xs transition shadow-md shadow-indigo-600/20 flex items-center justify-center space-x-1.5"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>{submittingNotice ? "Publishing..." : "Publish Announcement"}</span>
                </button>
              </form>
            </div>

          </div>

        </div>
      </main>

      <footer className="py-6 border-t border-slate-900 bg-slate-950 text-center text-xs text-slate-650 z-10">
        <p>© 2026 CampusConnect. Centralized College Grievance Management System.</p>
      </footer>
    </div>
  );
}
