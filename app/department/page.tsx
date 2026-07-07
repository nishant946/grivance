"use client";

import { useEffect, useState } from "react";
import Navbar from "@/components/navbar";
import { Loader2, Calendar, ClipboardList, CheckCircle, Clock, AlertCircle, RefreshCw, Send, CheckSquare, UserPlus, Info } from "lucide-react";
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, PieChart, Pie, Cell } from "recharts";

interface User {
  id: string;
  name: string;
  email: string;
  role: string;
}

interface Complaint {
  id: string;
  title: string;
  description: string;
  category: string;
  priority: string;
  status: string;
  createdAt: string;
  dueDate: string | null;
  assignedToId: string | null;
  student: { name: string; rollNumber: string; semester: string };
  assignedStaff: { name: string } | null;
}

export default function DepartmentDashboard() {
  const [user, setUser] = useState<User | null>(null);
  const [complaints, setComplaints] = useState<Complaint[]>([]);
  const [staff, setStaff] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);

  // Search & Filter state
  const [searchTerm, setSearchTerm] = useState("");
  const [filterStatus, setFilterStatus] = useState("");
  const [filterPriority, setFilterPriority] = useState("");

  // Selected ticket for editing
  const [selectedTicket, setSelectedTicket] = useState<Complaint | null>(null);
  const [ticketDetails, setTicketDetails] = useState<any | null>(null);
  const [detailsLoading, setDetailsLoading] = useState(false);

  // Edit Actions state
  const [updateStatus, setUpdateStatus] = useState("");
  const [assignStaffId, setAssignStaffId] = useState("");
  const [updatePriority, setUpdatePriority] = useState("");
  const [updateDueDate, setUpdateDueDate] = useState("");
  const [actionRemarks, setActionRemarks] = useState("");
  const [submittingAction, setSubmittingAction] = useState(false);

  useEffect(() => {
    fetchUserData();
  }, []);

  const fetchUserData = async () => {
    try {
      const res = await fetch("/api/auth/me");
      if (res.ok) {
        const data = await res.json();
        if (data.authenticated) {
          setUser(data.user);
          fetchDashboardData(data.user.role);
        }
      }
    } catch (err) {
      console.error("Error loading user data:", err);
    }
  };

  const fetchDashboardData = async (role: string) => {
    setLoading(true);
    try {
      const [compRes, staffRes] = await Promise.all([
        fetch("/api/complaints"),
        role === "DEPT_HEAD" ? fetch("/api/users?role=DEPT_STAFF") : Promise.resolve(null),
      ]);

      if (compRes.ok) {
        setComplaints(await compRes.json());
      }
      if (staffRes && staffRes.ok) {
        setStaff(await staffRes.json());
      }
    } catch (err) {
      console.error("Error loading dashboard:", err);
    } finally {
      setLoading(false);
    }
  };

  const selectTicket = async (ticket: Complaint) => {
    setSelectedTicket(ticket);
    setUpdateStatus(ticket.status);
    setAssignStaffId(ticket.assignedToId || "");
    setUpdatePriority(ticket.priority);
    setUpdateDueDate(ticket.dueDate ? new Date(ticket.dueDate).toISOString().split("T")[0] : "");
    setActionRemarks("");

    setDetailsLoading(true);
    try {
      const res = await fetch(`/api/complaints/${ticket.id}`);
      if (res.ok) {
        setTicketDetails(await res.json());
      }
    } catch (err) {
      console.error(err);
    } finally {
      setDetailsLoading(false);
    }
  };

  const handleActionSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTicket) return;
    setSubmittingAction(true);

    try {
      const body: any = {};
      if (updateStatus !== selectedTicket.status) body.status = updateStatus;
      if (assignStaffId !== (selectedTicket.assignedToId || "")) body.assignedToId = assignStaffId || null;
      if (updatePriority !== selectedTicket.priority) body.priority = updatePriority;
      const originalDueDate = selectedTicket.dueDate ? new Date(selectedTicket.dueDate).toISOString().split("T")[0] : "";
      if (updateDueDate !== originalDueDate) body.dueDate = updateDueDate ? new Date(updateDueDate) : null;
      if (actionRemarks) body.remarks = actionRemarks;

      const res = await fetch(`/api/complaints/${selectedTicket.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });

      if (res.ok) {
        const updated = await res.json();
        // Update list
        setComplaints((prev) => prev.map((c) => (c.id === updated.id ? { ...c, ...updated } : c)));
        // Reselect to update view
        selectTicket(updated);
        // Clear remarks
        setActionRemarks("");
        alert("Grievance updated successfully!");
      } else {
        alert("Failed to submit update.");
      }
    } catch (err) {
      alert("Error submitting action.");
    } finally {
      setSubmittingAction(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-955 text-slate-100 flex flex-col">
        <Navbar />
        <div className="flex-grow flex flex-col items-center justify-center py-20 text-slate-500">
          <Loader2 className="w-10 h-10 animate-spin text-indigo-400 mb-3" />
          <p className="text-sm font-semibold">Loading department portal...</p>
        </div>
      </div>
    );
  }

  // Dashboard Stats
  const totalCount = complaints.length;
  const newCount = complaints.filter((c) => c.status === "NEW").length;
  const inProgressCount = complaints.filter((c) => ["ASSIGNED", "UNDER_REVIEW", "IN_PROGRESS"].includes(c.status)).length;
  const resolvedCount = complaints.filter((c) => ["RESOLVED", "CLOSED"].includes(c.status)).length;
  const escalatedCount = complaints.filter((c) => c.status === "ESCALATED").length;

  const isHead = user?.role === "DEPT_HEAD";

  // Filter logic
  const filteredComplaints = complaints.filter((c) => {
    const matchesSearch = c.title.toLowerCase().includes(searchTerm.toLowerCase()) || c.id.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = filterStatus ? c.status === filterStatus : true;
    const matchesPriority = filterPriority ? c.priority === filterPriority : true;
    return matchesSearch && matchesStatus && matchesPriority;
  });

  // Recharts calculations
  const priorityData = [
    { name: "Low", count: complaints.filter(c => c.priority === "LOW").length },
    { name: "Medium", count: complaints.filter(c => c.priority === "MEDIUM").length },
    { name: "High", count: complaints.filter(c => c.priority === "HIGH").length },
    { name: "Urgent", count: complaints.filter(c => c.priority === "URGENT").length },
  ];

  const statusData = [
    { name: "New", value: newCount, color: "#6366f1" },
    { name: "In Progress", value: inProgressCount, color: "#f59e0b" },
    { name: "Resolved", value: resolvedCount, color: "#10b981" },
    { name: "Escalated", value: escalatedCount, color: "#ef4444" },
  ].filter(item => item.value > 0);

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

  const priorityBadges: Record<string, string> = {
    LOW: "text-slate-400 bg-slate-900 border-slate-800",
    MEDIUM: "text-blue-400 bg-blue-950/20 border-blue-900/30",
    HIGH: "text-amber-400 bg-amber-950/20 border-amber-900/30",
    URGENT: "text-rose-400 bg-rose-950/20 border-rose-900/30",
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col">
      <Navbar />

      <main className="flex-grow max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full z-10 space-y-6">
        
        {/* Header */}
        <div className="border-b border-slate-800/60 pb-5">
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">Department Redressal Console</h1>
          <p className="text-sm text-slate-400 mt-1">
            Resolve student complaints, assign tasks, and manage operations.
          </p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
          <div className="glass-panel glass-panel-hover p-4 rounded-xl text-center">
            <p className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Total Active</p>
            <h3 className="text-2xl font-black mt-0.5 text-slate-200">{totalCount}</h3>
          </div>
          <div className="glass-panel glass-panel-hover p-4 rounded-xl text-center border-l-4 border-l-indigo-650">
            <p className="text-[10px] font-bold text-indigo-400 uppercase tracking-wider">New Complaints</p>
            <h3 className="text-2xl font-black mt-0.5 text-indigo-300">{newCount}</h3>
          </div>
          <div className="glass-panel glass-panel-hover p-4 rounded-xl text-center border-l-4 border-l-amber-500">
            <p className="text-[10px] font-bold text-amber-400 uppercase tracking-wider">In Progress</p>
            <h3 className="text-2xl font-black mt-0.5 text-amber-300">{inProgressCount}</h3>
          </div>
          <div className="glass-panel glass-panel-hover p-4 rounded-xl text-center border-l-4 border-l-emerald-500">
            <p className="text-[10px] font-bold text-emerald-450 uppercase tracking-wider">Resolved</p>
            <h3 className="text-2xl font-black mt-0.5 text-emerald-300">{resolvedCount}</h3>
          </div>
          <div className="glass-panel glass-panel-hover p-4 rounded-xl text-center border-l-4 border-l-rose-500">
            <p className="text-[10px] font-bold text-rose-455 uppercase tracking-wider">Escalated</p>
            <h3 className="text-2xl font-black mt-0.5 text-rose-300">{escalatedCount}</h3>
          </div>
        </div>

        {/* Recharts Analytics Section */}
        {complaints.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="glass-panel p-5 rounded-2xl">
              <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-4">Grievance Priority Breakdown</h3>
              <div className="h-48 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={priorityData}>
                    <XAxis dataKey="name" stroke="#94a3b8" fontSize={11} tickLine={false} />
                    <YAxis stroke="#94a3b8" fontSize={11} tickLine={false} />
                    <Tooltip cursor={{ fill: "rgba(255,255,255,0.05)" }} contentStyle={{ background: "#0f172a", border: "1px solid #334155", borderRadius: "12px", fontSize: "11px" }} />
                    <Bar dataKey="count" fill="#4f46e5" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="glass-panel p-5 rounded-2xl flex flex-col md:flex-row items-center justify-between">
              <div className="flex-1">
                <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-4">Ticket Status Metrics</h3>
                <div className="h-48 w-full min-w-[200px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={statusData}
                        cx="50%"
                        cy="50%"
                        innerRadius={50}
                        outerRadius={75}
                        paddingAngle={3}
                        dataKey="value"
                      >
                        {statusData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip contentStyle={{ background: "#0f172a", border: "1px solid #334155", borderRadius: "12px", fontSize: "11px" }} />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              </div>
              <div className="space-y-2 mt-4 md:mt-0 md:pl-4">
                {statusData.map((item, idx) => (
                  <div key={idx} className="flex items-center space-x-2 text-xs font-semibold">
                    <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: item.color }} />
                    <span className="text-slate-400">{item.name}:</span>
                    <span className="text-slate-200">{item.value}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Dashboard Split View */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* Left Panel: Grievance List (span 5) */}
          <div className="lg:col-span-5 glass-panel rounded-2xl p-5 shadow-md space-y-4 max-h-[780px] flex flex-col">
            <h2 className="text-base font-bold text-slate-100 flex items-center space-x-2 border-b border-slate-800 pb-3">
              <ClipboardList className="w-5 h-5 text-indigo-400" />
              <span>Department Grievances</span>
            </h2>

            {/* Filter tools */}
            <div className="space-y-2 pb-2">
              <input
                type="text"
                placeholder="Search complaints..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full glass-input text-slate-105 px-3 py-1.5 rounded-xl text-xs outline-none"
              />
              <div className="grid grid-cols-2 gap-2">
                <select
                  value={filterStatus}
                  onChange={(e) => setFilterStatus(e.target.value)}
                  className="glass-input text-slate-150 px-2.5 py-1.5 rounded-xl text-xs outline-none"
                >
                  <option value="">All Statuses</option>
                  <option value="NEW">NEW</option>
                  <option value="ASSIGNED">ASSIGNED</option>
                  <option value="UNDER_REVIEW">UNDER REVIEW</option>
                  <option value="IN_PROGRESS">IN PROGRESS</option>
                  <option value="RESOLVED">RESOLVED</option>
                  <option value="ESCALATED">ESCALATED</option>
                </select>

                <select
                  value={filterPriority}
                  onChange={(e) => setFilterPriority(e.target.value)}
                  className="glass-input text-slate-150 px-2.5 py-1.5 rounded-xl text-xs outline-none"
                >
                  <option value="">All Priorities</option>
                  <option value="LOW">LOW</option>
                  <option value="MEDIUM">MEDIUM</option>
                  <option value="HIGH">HIGH</option>
                  <option value="URGENT">URGENT</option>
                </select>
              </div>
            </div>

            <div className="space-y-3 overflow-y-auto pr-1 flex-grow">
              {filteredComplaints.length === 0 ? (
                <div className="text-center py-12 text-slate-500 border border-dashed border-slate-800 rounded-xl">
                  No grievances found matching filters.
                </div>
              ) : (
                filteredComplaints.map((c) => (
                  <button
                    key={c.id}
                    onClick={() => selectTicket(c)}
                    className={`w-full text-left p-3.5 rounded-xl border transition flex flex-col space-y-2 ${
                      selectedTicket?.id === c.id
                        ? "bg-slate-950 border-indigo-600 shadow-inner"
                        : "bg-slate-950/40 border-slate-850 hover:border-slate-750"
                    }`}
                  >
                    <div className="flex justify-between items-center flex-wrap gap-1">
                      <span className={`px-2 py-0.5 rounded text-[9px] font-bold border uppercase ${statusBadges[c.status]}`}>
                        {c.status.replace("_", " ")}
                      </span>
                      <span className="text-[10px] text-slate-550 font-semibold">
                        {new Date(c.createdAt).toLocaleDateString()}
                      </span>
                    </div>

                    <h4 className="font-bold text-sm text-slate-200 leading-snug">{c.title}</h4>
                    
                    <div className="flex justify-between items-center text-[10px] text-slate-400 border-t border-slate-850/60 pt-2 flex-wrap gap-2">
                      <span>Category: <strong className="text-slate-350">{c.category}</strong></span>
                      <span>Staff: <strong className="text-slate-350">{c.assignedStaff ? c.assignedStaff.name : "Unassigned"}</strong></span>
                    </div>
                  </button>
                ))
              )}
            </div>
          </div>

          {/* Right Panel: Detail & Action Terminal (span 7) */}
          <div className="lg:col-span-7 glass-panel rounded-2xl p-6 shadow-md min-h-[400px]">
            {!selectedTicket ? (
              <div className="flex flex-col items-center justify-center text-center py-24 text-slate-550 space-y-3">
                <Info className="w-12 h-12 text-slate-700" />
                <div>
                  <h3 className="font-bold text-slate-400">No ticket selected</h3>
                  <p className="text-xs text-slate-650 max-w-xs mt-1">Select a grievance ticket from the left panel to review timelines, assign staff, post remarks, or mark resolved.</p>
                </div>
              </div>
            ) : (
              <div className="space-y-6">
                
                {/* Details Header */}
                <div className="border-b border-slate-800 pb-4">
                  <div className="flex items-center space-x-2 text-xs mb-1.5 flex-wrap gap-y-1">
                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold border uppercase ${statusBadges[selectedTicket.status]}`}>
                      {selectedTicket.status.replace("_", " ")}
                    </span>
                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold border ${priorityBadges[selectedTicket.priority]}`}>
                      {selectedTicket.priority}
                    </span>
                    <span className="text-slate-500 font-semibold">{selectedTicket.category}</span>
                  </div>
                  <h2 className="text-lg font-black text-slate-200 leading-snug">{selectedTicket.title}</h2>
                  <p className="text-xs text-slate-500 mt-1">Submitted by: <strong className="text-indigo-400">{selectedTicket.student.name} ({selectedTicket.student.rollNumber}) - {selectedTicket.student.semester}</strong></p>
                </div>

                {/* Body Details */}
                <div className="bg-slate-950/60 p-4 rounded-xl border border-slate-850/80">
                  <p className="text-slate-350 text-sm whitespace-pre-wrap leading-relaxed">{selectedTicket.description}</p>
                </div>

                {/* Actions Form */}
                <form onSubmit={handleActionSubmit} className="space-y-4 pt-4 border-t border-slate-800/50">
                  <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider">Update Grievance Ticket</h3>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {/* Status Update */}
                    <div>
                      <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wide mb-1.5">
                        Transition Status
                      </label>
                      <select
                        value={updateStatus}
                        onChange={(e) => setUpdateStatus(e.target.value)}
                        className="w-full glass-input text-slate-100 px-3 py-2 rounded-xl text-xs outline-none transition"
                      >
                        <option value="NEW">NEW</option>
                        <option value="ASSIGNED">ASSIGNED</option>
                        <option value="UNDER_REVIEW">UNDER REVIEW</option>
                        <option value="IN_PROGRESS">IN PROGRESS</option>
                        <option value="WAITING_FOR_STUDENT">WAITING FOR STUDENT</option>
                        <option value="RESOLVED">RESOLVED</option>
                        <option value="REJECTED">REJECTED</option>
                      </select>
                    </div>

                    {/* Staff Assignment (Only Head) */}
                    <div>
                      <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wide mb-1.5 flex items-center justify-between">
                        <span>Assign Staff Member</span>
                        {!isHead && <span className="text-[10px] text-amber-500 font-bold lowercase">Heads only</span>}
                      </label>
                      <select
                        value={assignStaffId}
                        onChange={(e) => setAssignStaffId(e.target.value)}
                        disabled={!isHead}
                        className="w-full glass-input text-slate-100 px-3 py-2 rounded-xl text-xs outline-none transition disabled:opacity-50"
                      >
                        <option value="">Unassigned</option>
                        {staff.map((s) => (
                          <option key={s.id} value={s.id}>{s.name}</option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {/* Priority (Only Head) */}
                    <div>
                      <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wide mb-1.5">
                        Set Priority Level
                      </label>
                      <select
                        value={updatePriority}
                        onChange={(e) => setUpdatePriority(e.target.value)}
                        disabled={!isHead}
                        className="w-full glass-input text-slate-100 px-3 py-2 rounded-xl text-xs outline-none transition disabled:opacity-50"
                      >
                        <option value="LOW">LOW</option>
                        <option value="MEDIUM">MEDIUM</option>
                        <option value="HIGH">HIGH</option>
                        <option value="URGENT">URGENT</option>
                      </select>
                    </div>

                    {/* Due Date (Only Head) */}
                    <div>
                      <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wide mb-1.5">
                        Target Due Date
                      </label>
                      <input
                        type="date"
                        value={updateDueDate}
                        onChange={(e) => setUpdateDueDate(e.target.value)}
                        disabled={!isHead}
                        className="w-full glass-input text-slate-100 px-3 py-1.5 rounded-xl text-xs outline-none transition disabled:opacity-50"
                      />
                    </div>
                  </div>

                  {/* Comment / Remarks */}
                  <div>
                    <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wide mb-1.5">
                      Action Remarks / Updates
                    </label>
                    <textarea
                      value={actionRemarks}
                      onChange={(e) => setActionRemarks(e.target.value)}
                      placeholder="Add internal notes, status update summaries, or explain what was resolved..."
                      rows={3}
                      className="w-full glass-input text-slate-100 px-4 py-2.5 rounded-xl text-xs outline-none resize-none"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={submittingAction}
                    className="w-full glass-btn-primary disabled:opacity-50 text-white font-bold py-3 px-4 rounded-xl text-xs transition flex items-center justify-center space-x-1.5"
                  >
                    {submittingAction ? (
                      <>
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        <span>Applying Changes...</span>
                      </>
                    ) : (
                      <span>Apply Changes & Log Update</span>
                    )}
                  </button>
                </form>

                {/* Sub-Timeline of selected ticket */}
                {ticketDetails && ticketDetails.timeline && (
                  <div className="pt-6 border-t border-slate-800">
                    <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-4">Grievance Log Timeline</h3>
                    <div className="relative border-l border-slate-850/60 pl-4 space-y-4">
                      {ticketDetails.timeline.map((item: any) => (
                        <div key={item.id} className="relative text-xs">
                          <div className="absolute -left-[20px] top-1 w-2.5 h-2.5 rounded-full bg-slate-900 border border-indigo-500/80" />
                          <div className="flex justify-between items-center text-[10px] text-slate-500 font-semibold">
                            <span>{item.performedBy}</span>
                            <span>{new Date(item.createdAt).toLocaleDateString()}</span>
                          </div>
                          <p className="font-bold text-indigo-400 mt-0.5">{item.action}</p>
                          {item.remarks && <p className="text-slate-400 mt-1 leading-relaxed bg-slate-950/30 p-2 rounded border border-slate-850/60">{item.remarks}</p>}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

              </div>
            )}
          </div>

        </div>
      </main>

      <footer className="py-6 border-t border-slate-900 bg-slate-950 text-center text-xs text-slate-650 z-10">
        <p>© 2026 CampusConnect. Centralized College Grievance Management System.</p>
      </footer>
    </div>
  );
}
