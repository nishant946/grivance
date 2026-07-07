"use client";

import { useEffect, useState, use } from "react";
import { useRouter } from "next/navigation";
import Navbar from "@/components/navbar";
import { Loader2, ArrowLeft, Calendar, User, Clock, AlertTriangle, ShieldCheck, Star, RefreshCw, Trash2, Send } from "lucide-react";
import Link from "next/link";

interface TimelineEntry {
  id: string;
  action: string;
  performedBy: string;
  remarks: string | null;
  createdAt: string;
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
  resolvedAt: string | null;
  department: { name: string };
  assignedStaff: { name: string; email: string } | null;
  timeline: TimelineEntry[];
  feedbacks: any[];
}

export default function StudentComplaintDetail({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const router = useRouter();
  const { id } = use(params);

  const [complaint, setComplaint] = useState<Complaint | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Feedback State
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [submittingFeedback, setSubmittingFeedback] = useState(false);

  // Reopen State
  const [reopenRemarks, setReopenRemarks] = useState("");
  const [showReopenForm, setShowReopenForm] = useState(false);
  const [submittingReopen, setSubmittingReopen] = useState(false);

  useEffect(() => {
    fetchComplaintDetails();
  }, [id]);

  const fetchComplaintDetails = async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/complaints/${id}`);
      if (!res.ok) {
        setError("Grievance ticket not found or access denied.");
      } else {
        setComplaint(await res.json());
      }
    } catch (err) {
      setError("Failed to connect to server.");
    } finally {
      setLoading(false);
    }
  };

  const handleFeedbackSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmittingFeedback(true);

    try {
      const res = await fetch(`/api/complaints/${id}/feedback`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ rating, comment }),
      });

      if (res.ok) {
        fetchComplaintDetails();
      } else {
        alert("Failed to submit feedback.");
      }
    } catch (err) {
      alert("Error submitting feedback.");
    } finally {
      setSubmittingFeedback(false);
    }
  };

  const handleReopenSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmittingReopen(true);

    try {
      const res = await fetch(`/api/complaints/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          status: "IN_PROGRESS",
          remarks: reopenRemarks || "Student reopened the grievance.",
        }),
      });

      if (res.ok) {
        setShowReopenForm(false);
        setReopenRemarks("");
        fetchComplaintDetails();
      } else {
        const d = await res.json();
        alert(d.error || "Failed to reopen complaint.");
      }
    } catch (err) {
      alert("Error reopening complaint.");
    } finally {
      setSubmittingReopen(false);
    }
  };

  const handleDeleteComplaint = async () => {
    if (!confirm("Are you sure you want to delete this grievance? This action cannot be undone.")) {
      return;
    }

    try {
      const res = await fetch(`/api/complaints/${id}`, {
        method: "DELETE",
      });

      if (res.ok) {
        router.push("/student");
      } else {
        alert("Cannot delete processed complaints.");
      }
    } catch (err) {
      alert("Error deleting complaint.");
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col">
        <Navbar />
        <div className="flex-grow flex flex-col items-center justify-center py-20 text-slate-500">
          <Loader2 className="w-10 h-10 animate-spin text-indigo-400 mb-3" />
          <p className="text-sm font-semibold">Fetching grievance details...</p>
        </div>
      </div>
    );
  }

  if (error || !complaint) {
    return (
      <div className="min-h-screen bg-slate-955 text-slate-100 flex flex-col">
        <Navbar />
        <div className="flex-grow flex flex-col items-center justify-center py-20 text-slate-400 max-w-md mx-auto text-center px-4">
          <AlertTriangle className="w-12 h-12 text-rose-500 mb-3" />
          <h2 className="text-xl font-bold">{error || "Access Denied"}</h2>
          <p className="text-sm text-slate-500 mt-2">Make sure you are logged in as the student who submitted this grievance.</p>
          <Link href="/student" className="inline-flex items-center space-x-1.5 mt-6 bg-indigo-650 hover:bg-indigo-600 px-4 py-2 rounded-lg font-bold text-white text-sm transition">
            <ArrowLeft className="w-4 h-4" />
            <span>Go to Student Dashboard</span>
          </Link>
        </div>
      </div>
    );
  }

  const statusBadges: Record<string, string> = {
    NEW: "bg-indigo-950/60 text-indigo-400 border-indigo-900/50",
    ASSIGNED: "bg-blue-950/60 text-blue-400 border-blue-900/50",
    UNDER_REVIEW: "bg-cyan-950/60 text-cyan-400 border-cyan-900/50",
    IN_PROGRESS: "bg-amber-950/60 text-amber-400 border-amber-900/50",
    RESOLVED: "bg-emerald-950/60 text-emerald-450 border-emerald-900/50",
    CLOSED: "bg-slate-850/60 text-slate-400 border-slate-700/50",
    REJECTED: "bg-rose-950/60 text-rose-455 border-rose-900/50",
    ESCALATED: "bg-rose-900/40 text-rose-300 border-rose-700/50 animate-pulse",
  };

  const priorityBadges: Record<string, string> = {
    LOW: "text-slate-400 bg-slate-900 border-slate-850",
    MEDIUM: "text-blue-400 bg-blue-950/20 border-blue-900/30",
    HIGH: "text-amber-400 bg-amber-950/20 border-amber-900/30",
    URGENT: "text-rose-400 bg-rose-955/20 border-rose-900/30",
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col">
      <Navbar />

      <main className="flex-grow max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full z-10 space-y-6">
        
        {/* Navigation & Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-805/60 pb-5">
          <div className="flex items-center space-x-3">
            <Link href="/student" className="p-2.5 bg-slate-900 border border-slate-850 hover:border-slate-800 rounded-xl text-slate-450 hover:text-white transition">
              <ArrowLeft className="w-4 h-4" />
            </Link>
            <div>
              <div className="flex items-center space-x-2 flex-wrap gap-y-1">
                <span className={`px-2 py-0.5 rounded-md text-[10px] font-bold border uppercase ${statusBadges[complaint.status]}`}>
                  {complaint.status.replace("_", " ")}
                </span>
                <span className={`px-2 py-0.5 rounded-md text-[10px] font-bold border ${priorityBadges[complaint.priority]}`}>
                  {complaint.priority}
                </span>
                <span className="text-xs text-slate-450 font-semibold">{complaint.category}</span>
              </div>
              <h1 className="text-xl sm:text-2xl font-black mt-1.5 text-slate-100 leading-tight">
                {complaint.title}
              </h1>
            </div>
          </div>

          {complaint.status === "NEW" && (
            <button
              onClick={handleDeleteComplaint}
              className="inline-flex items-center justify-center space-x-1.5 px-4 py-2 bg-rose-950/40 hover:bg-rose-900/40 border border-rose-900/60 text-rose-400 hover:text-rose-300 rounded-xl text-xs font-bold transition self-start md:self-auto"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Delete Grievance</span>
            </button>
          )}
        </div>

        {/* Info Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Left Columns: Ticket Details & Actions */}
          <div className="lg:col-span-2 space-y-6">
            
            {/* Description Card */}
            <div className="glass-panel p-6 rounded-2xl space-y-4">
              <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Grievance Description</h3>
              <p className="text-slate-300 leading-relaxed text-sm whitespace-pre-wrap">{complaint.description}</p>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pt-4 border-t border-slate-900 text-xs">
                <div>
                  <p className="text-slate-500 font-semibold uppercase tracking-wide text-[9px]">Department</p>
                  <p className="text-slate-205 mt-0.5 font-bold">{complaint.department.name}</p>
                </div>
                <div>
                  <p className="text-slate-500 font-semibold uppercase tracking-wide text-[9px]">Submitted On</p>
                  <p className="text-slate-205 mt-0.5 font-bold">{new Date(complaint.createdAt).toLocaleDateString()}</p>
                </div>
                <div>
                  <p className="text-slate-500 font-semibold uppercase tracking-wide text-[9px]">Target Due Date</p>
                  <p className="text-slate-205 mt-0.5 font-bold">
                    {complaint.dueDate ? new Date(complaint.dueDate).toLocaleDateString() : "Not Set"}
                  </p>
                </div>
                <div>
                  <p className="text-slate-500 font-semibold uppercase tracking-wide text-[9px]">Assigned Staff</p>
                  <p className="text-slate-205 mt-0.5 font-bold">
                    {complaint.assignedStaff ? complaint.assignedStaff.name : "Unassigned"}
                  </p>
                </div>
              </div>
            </div>

            {/* Resolved / Closed Section */}
            {complaint.status === "RESOLVED" && (
              <div className="glass-panel p-6 rounded-2xl space-y-6 border-l-4 border-l-emerald-500">
                
                {/* Submit Feedback */}
                <div>
                  <h3 className="text-base font-bold text-slate-100 flex items-center space-x-2">
                    <Star className="w-5 h-5 text-amber-400 fill-amber-400" />
                    <span>Rate Resolution Quality</span>
                  </h3>
                  <p className="text-xs text-slate-450 mt-1">This grievance has been resolved. Provide feedback to finalize and close the ticket.</p>

                  <form onSubmit={handleFeedbackSubmit} className="space-y-4 mt-4">
                    <div>
                      <label className="block text-[10px] font-semibold text-slate-400 uppercase tracking-wide mb-1.5">
                        Rating (1 to 5 Stars)
                      </label>
                      <div className="flex items-center space-x-2">
                        {[1, 2, 3, 4, 5].map((s) => (
                          <button
                            key={s}
                            type="button"
                            onClick={() => setRating(s)}
                            className={`p-1 hover:scale-110 transition ${s <= rating ? "text-amber-400" : "text-slate-700"}`}
                          >
                            <Star className="w-7 h-7 fill-current" />
                          </button>
                        ))}
                      </div>
                    </div>

                    <div>
                      <label className="block text-[10px] font-semibold text-slate-400 uppercase tracking-wide mb-1.5">
                        Comments / Remarks
                      </label>
                      <textarea
                        value={comment}
                        onChange={(e) => setComment(e.target.value)}
                        placeholder="Detail your feedback, cleanliness, communication clarity, or thank staff..."
                        rows={3}
                        className="w-full glass-input text-slate-100 px-4 py-2.5 rounded-xl text-xs outline-none resize-none"
                      />
                    </div>

                    <button
                      type="submit"
                      disabled={submittingFeedback}
                      className="glass-btn-primary disabled:opacity-50 text-white font-bold py-2.5 px-5 rounded-xl text-xs transition flex items-center justify-center space-x-1.5"
                    >
                      {submittingFeedback ? (
                        <>
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          <span>Closing Ticket...</span>
                        </>
                      ) : (
                        <span>Submit Feedback & Close Ticket</span>
                      )}
                    </button>
                  </form>
                </div>

                {/* Reopen complaint option */}
                <div className="border-t border-slate-900 pt-4">
                  {!showReopenForm ? (
                    <button
                      onClick={() => setShowReopenForm(true)}
                      className="inline-flex items-center space-x-1.5 text-xs font-bold text-amber-500 hover:text-amber-400 transition"
                    >
                      <RefreshCw className="w-3.5 h-3.5" />
                      <span>Issue Not Resolved? Reopen Grievance</span>
                    </button>
                  ) : (
                    <form onSubmit={handleReopenSubmit} className="space-y-3.5">
                      <div>
                        <label className="block text-[10px] font-semibold text-slate-405 uppercase tracking-wide mb-1.5">
                          Reason for Reopening
                        </label>
                        <textarea
                          value={reopenRemarks}
                          onChange={(e) => setReopenRemarks(e.target.value)}
                          placeholder="Please state what remains unresolved or why the resolution is insufficient..."
                          rows={2.5}
                          className="w-full glass-input text-slate-100 px-4 py-2.5 rounded-xl text-xs outline-none resize-none"
                          required
                        />
                      </div>
                      <div className="flex items-center space-x-3">
                        <button
                          type="submit"
                          disabled={submittingReopen}
                          className="bg-amber-600 hover:bg-amber-500 disabled:opacity-50 text-slate-950 font-bold py-2 px-4 rounded-lg text-xs transition"
                        >
                          {submittingReopen ? "Reopening..." : "Reopen Ticket"}
                        </button>
                        <button
                          type="button"
                          onClick={() => setShowReopenForm(false)}
                          className="text-xs font-bold text-slate-400 hover:text-white"
                        >
                          Cancel
                        </button>
                      </div>
                    </form>
                  )}
                </div>

              </div>
            )}

            {/* Display Completed Feedback if CLOSED */}
            {complaint.status === "CLOSED" && complaint.feedbacks.length > 0 && (
              <div className="glass-panel p-6 rounded-2xl space-y-3">
                <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center space-x-1.5">
                  <Star className="w-4 h-4 text-amber-400 fill-amber-400" />
                  <span>Student Feedback Submitted</span>
                </h3>
                <div className="flex items-center space-x-1 text-amber-400">
                  {Array.from({ length: complaint.feedbacks[0].rating }).map((_, i) => (
                    <Star key={i} className="w-4 h-4 fill-current" />
                  ))}
                  {Array.from({ length: 5 - complaint.feedbacks[0].rating }).map((_, i) => (
                    <Star key={i} className="w-4 h-4 text-slate-700" />
                  ))}
                </div>
                {complaint.feedbacks[0].comment && (
                  <p className="text-xs text-slate-400 italic bg-slate-950/40 p-3 rounded-lg border border-slate-900/60 leading-relaxed">
                    &ldquo;{complaint.feedbacks[0].comment}&rdquo;
                  </p>
                )}
              </div>
            )}

          </div>

          {/* Right Column: Complaint Actions Timeline */}
          <div>
            <div className="glass-panel p-6 rounded-2xl">
              <h2 className="text-base font-bold text-slate-100 mb-6 flex items-center space-x-2 border-b border-slate-800 pb-3">
                <Clock className="w-4 h-4 text-indigo-400" />
                <span>Grievance Timeline</span>
              </h2>

              <div className="relative border-l border-slate-900 pl-4 space-y-6">
                {complaint.timeline.map((item) => (
                  <div key={item.id} className="relative">
                    {/* Bullet */}
                    <div className="absolute -left-[21px] top-1.5 w-3 h-3 rounded-full bg-slate-950 border border-indigo-500 shadow-md shadow-indigo-500/20" />
                    
                    <div className="space-y-1">
                      <div className="flex justify-between items-center text-[9px] font-semibold text-slate-500">
                        <span>{item.performedBy}</span>
                        <span>{new Date(item.createdAt).toLocaleDateString()}</span>
                      </div>
                      <h4 className="text-xs font-bold text-indigo-405 uppercase tracking-wider">
                        {item.action.replace("_", " ")}
                      </h4>
                      {item.remarks && (
                        <p className="text-[11px] text-slate-400 bg-slate-950/30 p-2.5 rounded border border-slate-900/60 whitespace-pre-wrap leading-relaxed">
                          {item.remarks}
                        </p>
                      )}
                    </div>
                  </div>
                ))}
              </div>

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
