"use client";

import { useEffect, useState } from "react";
import Navbar from "@/components/navbar";
import { PlusCircle, Loader2, Calendar, ClipboardList, AlertCircle, CheckCircle, FileText, Megaphone, ArrowUpRight, X, ChevronLeft, ChevronRight } from "lucide-react";
import Link from "next/link";

interface Complaint {
  id: string;
  title: string;
  category: string;
  priority: string;
  status: string;
  createdAt: string;
  department: { name: string };
}

interface Department {
  id: string;
  name: string;
}

interface Notice {
  id: string;
  title: string;
  description: string;
  createdAt: string;
  publishedBy: { name: string };
}

export default function StudentDashboard() {
  const [complaints, setComplaints] = useState<Complaint[]>([]);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [notices, setNotices] = useState<Notice[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [showForm, setShowForm] = useState(false);

  // Search & Filter State
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedDept, setSelectedDept] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("");

  // Pagination State
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(5);

  // Form Fields
  const [form, setForm] = useState({
    title: "",
    description: "",
    category: "WiFi",
    priority: "MEDIUM",
    departmentId: "",
  });
  const [formError, setFormError] = useState("");
  const [formSuccess, setFormSuccess] = useState("");

  const categories = [
    "Hostel",
    "Electricity",
    "Water",
    "WiFi",
    "Examination",
    "Fees",
    "Scholarship",
    "Faculty",
    "Transport",
    "Library",
    "Medical",
    "Security",
    "Others",
  ];

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    setLoading(true);
    try {
      const [compRes, deptRes, noticeRes] = await Promise.all([
        fetch("/api/complaints"),
        fetch("/api/departments?type=SUPPORT"),
        fetch("/api/notices"),
      ]);

      if (compRes.ok) setComplaints(await compRes.json());
      if (deptRes.ok) {
        const depts = await deptRes.json();
        setDepartments(depts);
        if (depts.length > 0 && !form.departmentId) {
          setForm((prev) => ({ ...prev, departmentId: depts[0].id }));
        }
      }
      if (noticeRes.ok) setNotices(await noticeRes.json());
    } catch (err) {
      console.error("Dashboard load error:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleFormChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError("");
    setFormSuccess("");
    setSubmitting(true);

    try {
      const res = await fetch("/api/complaints", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });

      if (!res.ok) {
        const errData = await res.json();
        setFormError(errData.error || "Failed to submit grievance");
      } else {
        setFormSuccess("Grievance filed successfully!");
        setForm({
          title: "",
          description: "",
          category: "WiFi",
          priority: "MEDIUM",
          departmentId: departments[0]?.id || "",
        });
        // Refresh list
        const compRes = await fetch("/api/complaints");
        if (compRes.ok) setComplaints(await compRes.json());
        setTimeout(() => {
          setShowForm(false);
          setFormSuccess("");
        }, 1500);
      }
    } catch (err) {
      setFormError("Connection error.");
    } finally {
      setSubmitting(false);
    }
  };

  // Stats calculators
  const totalCount = complaints.length;
  const pendingCount = complaints.filter((c) => !["RESOLVED", "CLOSED", "REJECTED"].includes(c.status)).length;
  const resolvedCount = complaints.filter((c) => ["RESOLVED", "CLOSED"].includes(c.status)).length;
  const escalatedCount = complaints.filter((c) => c.status === "ESCALATED").length;

  // Filter complaints
  const filteredComplaints = complaints.filter((c) => {
    const matchesSearch = c.title.toLowerCase().includes(searchTerm.toLowerCase()) || c.id.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesDept = selectedDept ? c.department.name === selectedDept : true;
    const matchesCategory = selectedCategory ? c.category === selectedCategory : true;
    return matchesSearch && matchesDept && matchesCategory;
  });

  // Paginated complaints
  const totalPages = Math.ceil(filteredComplaints.length / pageSize) || 1;
  const paginatedComplaints = filteredComplaints.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  // Reset page when filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, selectedDept, selectedCategory, pageSize]);

  const statusBadges: Record<string, string> = {
    NEW: "bg-indigo-950/60 text-indigo-400 border-indigo-900/50",
    ASSIGNED: "bg-blue-950/60 text-blue-400 border-blue-900/50",
    UNDER_REVIEW: "bg-cyan-950/60 text-cyan-400 border-cyan-900/50",
    IN_PROGRESS: "bg-amber-950/60 text-amber-400 border-amber-900/50",
    RESOLVED: "bg-emerald-950/60 text-emerald-400 border-emerald-900/50",
    CLOSED: "bg-slate-850/60 text-slate-400 border-slate-700/50",
    REJECTED: "bg-rose-950/60 text-rose-400 border-rose-900/50",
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

      <main className="flex-grow max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full z-10 space-y-8">
        
        {/* Header Section */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 border-b border-slate-800/60 pb-6">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">Student Control Panel</h1>
            <p className="text-sm text-slate-400 mt-1">Manage, file, and track college grievances in real time.</p>
          </div>
          <button
            onClick={() => setShowForm(true)}
            className="inline-flex items-center justify-center space-x-2 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white font-bold py-2.5 px-5 rounded-xl shadow-lg shadow-indigo-650/25 transition-all duration-250 self-start md:self-auto"
          >
            <PlusCircle className="w-5 h-5" />
            <span>Raise New Complaint</span>
          </button>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="glass-panel glass-panel-hover p-5 rounded-2xl flex items-center space-x-4">
            <div className="p-3 bg-indigo-950/50 rounded-xl text-indigo-400 border border-indigo-900/30"><ClipboardList className="w-6 h-6" /></div>
            <div>
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Total Complaints</p>
              <h3 className="text-2xl font-black mt-0.5">{totalCount}</h3>
            </div>
          </div>
          <div className="glass-panel glass-panel-hover p-5 rounded-2xl flex items-center space-x-4">
            <div className="p-3 bg-amber-950/50 rounded-xl text-amber-400 border border-amber-900/30"><Calendar className="w-6 h-6" /></div>
            <div>
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Pending</p>
              <h3 className="text-2xl font-black mt-0.5">{pendingCount}</h3>
            </div>
          </div>
          <div className="glass-panel glass-panel-hover p-5 rounded-2xl flex items-center space-x-4">
            <div className="p-3 bg-emerald-950/50 rounded-xl text-emerald-455 border border-emerald-900/30"><CheckCircle className="w-6 h-6" /></div>
            <div>
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Resolved</p>
              <h3 className="text-2xl font-black mt-0.5">{resolvedCount}</h3>
            </div>
          </div>
          <div className="glass-panel glass-panel-hover p-5 rounded-2xl flex items-center space-x-4">
            <div className="p-3 bg-rose-950/50 rounded-xl text-rose-455 border border-rose-900/30"><AlertCircle className="w-6 h-6" /></div>
            <div>
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Escalated</p>
              <h3 className="text-2xl font-black mt-0.5">{escalatedCount}</h3>
            </div>
          </div>
        </div>

        {/* Dashboard Panels Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Left/Middle Column: Complaint List & Filters */}
          <div className="lg:col-span-2 space-y-6">
            
            {/* Search & Filters */}
            <div className="glass-panel rounded-2xl p-5 space-y-4">
              <div className="flex flex-col sm:flex-row gap-3">
                <input
                  type="text"
                  placeholder="Search by title or ticket ID..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="flex-grow glass-input text-slate-100 px-3 py-2 rounded-xl text-xs outline-none"
                />
                
                <div className="flex gap-2">
                  <select
                    value={selectedDept}
                    onChange={(e) => setSelectedDept(e.target.value)}
                    className="glass-input text-slate-150 px-3 py-2 rounded-xl text-xs outline-none"
                  >
                    <option value="">All Departments</option>
                    {Array.from(new Set(complaints.map(c => c.department.name))).map(name => (
                      <option key={name} value={name}>{name}</option>
                    ))}
                  </select>

                  <select
                    value={selectedCategory}
                    onChange={(e) => setSelectedCategory(e.target.value)}
                    className="glass-input text-slate-150 px-3 py-2 rounded-xl text-xs outline-none"
                  >
                    <option value="">All Categories</option>
                    {categories.map(cat => (
                      <option key={cat} value={cat}>{cat}</option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            {/* Complaint List */}
            <div className="glass-panel rounded-2xl p-6 shadow-md">
              <h2 className="text-lg font-bold text-slate-100 mb-4">Grievance Submission History</h2>
              
              {loading ? (
                <div className="flex flex-col items-center justify-center py-12 text-slate-500">
                  <Loader2 className="w-8 h-8 animate-spin text-indigo-400 mb-2" />
                  <p className="text-sm">Loading complaints...</p>
                </div>
              ) : paginatedComplaints.length === 0 ? (
                <div className="text-center py-12 border border-dashed border-slate-800 rounded-xl">
                  <ClipboardList className="w-10 h-10 text-slate-700 mx-auto mb-2" />
                  <h4 className="font-semibold text-slate-400">No complaints match filters</h4>
                  <p className="text-xs text-slate-650 mt-1 max-w-xs mx-auto">Try resetting your filters or search keywords.</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {paginatedComplaints.map((c) => (
                    <div
                      key={c.id}
                      className="bg-slate-950/40 border border-slate-850 hover:border-indigo-500/30 p-4 rounded-xl shadow-inner transition flex flex-col md:flex-row md:items-center justify-between gap-4"
                    >
                      <div className="space-y-1.5">
                        <div className="flex items-center space-x-2.5 flex-wrap gap-y-1">
                          <span className={`px-2 py-0.5 rounded text-[10px] font-bold tracking-wider border uppercase ${statusBadges[c.status] || "bg-slate-700"}`}>
                            {c.status.replace("_", " ")}
                          </span>
                          <span className={`px-2 py-0.5 rounded text-[10px] font-bold border ${priorityBadges[c.priority] || "bg-slate-700"}`}>
                            {c.priority}
                          </span>
                          <span className="text-xs text-slate-550 font-medium">
                            {new Date(c.createdAt).toLocaleDateString()}
                          </span>
                        </div>
                        <h4 className="font-bold text-slate-200 text-sm md:text-base leading-snug">
                          {c.title}
                        </h4>
                        <div className="flex items-center space-x-2 text-xs text-slate-450 font-medium">
                          <span>{c.category}</span>
                          <span>•</span>
                          <span>{c.department.name}</span>
                        </div>
                      </div>

                      <Link
                        href={`/student/complaint/${c.id}`}
                        className="inline-flex items-center justify-center space-x-1 px-3 py-1.5 text-xs font-semibold text-indigo-400 hover:text-white bg-indigo-950/40 border border-indigo-900/60 hover:bg-indigo-900/40 hover:border-indigo-700/60 rounded-lg transition"
                      >
                        <span>View Details</span>
                        <ArrowUpRight className="w-3.5 h-3.5" />
                      </Link>
                    </div>
                  ))}

                  {/* Standard Pagination Layout */}
                  <div className="flex flex-col sm:flex-row items-center justify-between pt-4 border-t border-slate-850 gap-4">
                    <div className="flex items-center space-x-2 text-xs text-slate-450">
                      <span>Show</span>
                      <select
                        value={pageSize}
                        onChange={(e) => setPageSize(Number(e.target.value))}
                        className="glass-input text-slate-200 px-2 py-1 rounded-lg text-xs outline-none"
                      >
                        <option value={5}>5</option>
                        <option value={10}>10</option>
                        <option value={20}>20</option>
                      </select>
                      <span>entries</span>
                      <span className="pl-4">({filteredComplaints.length} total)</span>
                    </div>

                    <div className="flex items-center space-x-1.5">
                      <button
                        onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                        disabled={currentPage === 1}
                        className="p-1.5 rounded-lg border border-slate-850 bg-slate-900 text-slate-400 disabled:opacity-30 hover:bg-slate-850 transition"
                      >
                        <ChevronLeft className="w-4 h-4" />
                      </button>

                      {Array.from({ length: totalPages }, (_, i) => i + 1).map(page => (
                        <button
                          key={page}
                          onClick={() => setCurrentPage(page)}
                          className={`px-3 py-1 rounded-lg text-xs font-bold transition border ${
                            currentPage === page
                              ? "bg-indigo-600 text-white border-indigo-500"
                              : "bg-slate-900 text-slate-400 border-slate-850 hover:bg-slate-850"
                          }`}
                        >
                          {page}
                        </button>
                      ))}

                      <button
                        onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                        disabled={currentPage === totalPages}
                        className="p-1.5 rounded-lg border border-slate-850 bg-slate-900 text-slate-400 disabled:opacity-30 hover:bg-slate-850 transition"
                      >
                        <ChevronRight className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                </div>
              )}
            </div>
          </div>

          {/* Right Column: Active Announcements Notice Board */}
          <div className="space-y-6">
            <div className="glass-panel rounded-2xl p-6 shadow-md">
              <h2 className="text-lg font-bold text-slate-100 mb-4 flex items-center space-x-2">
                <Megaphone className="w-5 h-5 text-indigo-400" />
                <span>Notice Board</span>
              </h2>

              {loading ? (
                <div className="flex items-center justify-center py-6 text-slate-650">
                  <Loader2 className="w-6 h-6 animate-spin text-slate-650 mr-2" />
                  <p className="text-sm">Loading notices...</p>
                </div>
              ) : notices.length === 0 ? (
                <div className="text-center py-8 text-slate-650 text-xs border border-dashed border-slate-800 rounded-xl">
                  No notifications or notices published yet.
                </div>
              ) : (
                <div className="space-y-4">
                  {notices.map((n) => (
                    <div key={n.id} className="bg-slate-950/50 border border-slate-850 p-4 rounded-xl shadow-inner space-y-2">
                      <div className="flex justify-between items-center text-[10px] text-slate-500 font-semibold">
                        <span>By {n.publishedBy.name}</span>
                        <span>{new Date(n.createdAt).toLocaleDateString()}</span>
                      </div>
                      <h4 className="font-bold text-sm text-slate-200">{n.title}</h4>
                      <p className="text-xs text-slate-400 leading-relaxed whitespace-pre-wrap">{n.description}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

        </div>
      </main>

      {/* Raise Complaint Modal Overlay */}
      {showForm && (
        <div className="fixed inset-0 bg-slate-955/80 backdrop-blur-md flex items-center justify-center z-50 p-4 animate-in fade-in duration-200">
          <div className="glass-panel w-full max-w-xl rounded-2xl p-6 shadow-2xl relative overflow-hidden group animate-in zoom-in-95 duration-200">
            <button
              onClick={() => setShowForm(false)}
              className="absolute top-4 right-4 p-1.5 text-slate-400 hover:text-white hover:bg-slate-850/50 rounded-xl transition"
            >
              <X className="w-4 h-4" />
            </button>

            <h2 className="text-lg font-bold text-slate-100 mb-4 flex items-center space-x-2">
              <FileText className="w-5 h-5 text-indigo-400" />
              <span>File a New Grievance</span>
            </h2>

            {formError && (
              <div className="bg-rose-950/60 border border-rose-900/50 text-rose-455 px-4 py-3 rounded-lg text-xs mb-4">
                {formError}
              </div>
            )}

            {formSuccess && (
              <div className="bg-emerald-950/60 border border-emerald-900/50 text-emerald-455 px-4 py-3 rounded-lg text-xs mb-4">
                {formSuccess}
              </div>
            )}

            <form onSubmit={handleFormSubmit} className="space-y-4">
              <div>
                <label className="block text-[10px] font-semibold text-slate-400 uppercase tracking-wide mb-1.5">
                  Grievance Title
                </label>
                <input
                  type="text"
                  name="title"
                  value={form.title}
                  onChange={handleFormChange}
                  placeholder="e.g. WiFi not working on Hostel 3rd Floor"
                  className="w-full glass-input text-slate-100 px-4 py-2.5 rounded-xl text-xs outline-none"
                  required
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-[10px] font-semibold text-slate-400 uppercase tracking-wide mb-1.5">
                    Category
                  </label>
                  <select
                    name="category"
                    value={form.category}
                    onChange={handleFormChange}
                    className="w-full glass-input text-slate-150 px-3 py-2.5 rounded-xl text-xs outline-none"
                  >
                    {categories.map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[10px] font-semibold text-slate-400 uppercase tracking-wide mb-1.5">
                    Target Department
                  </label>
                  <select
                    name="departmentId"
                    value={form.departmentId}
                    onChange={handleFormChange}
                    className="w-full glass-input text-slate-150 px-3 py-2.5 rounded-xl text-xs outline-none"
                    required
                  >
                    {departments.map((d) => (
                      <option key={d.id} value={d.id}>{d.name}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[10px] font-semibold text-slate-400 uppercase tracking-wide mb-1.5">
                    Priority Level
                  </label>
                  <select
                    name="priority"
                    value={form.priority}
                    onChange={handleFormChange}
                    className="w-full glass-input text-slate-150 px-3 py-2.5 rounded-xl text-xs outline-none"
                  >
                    <option value="LOW">LOW</option>
                    <option value="MEDIUM">MEDIUM</option>
                    <option value="HIGH">HIGH</option>
                    <option value="URGENT">URGENT</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-semibold text-slate-400 uppercase tracking-wide mb-1.5">
                  Detailed Description
                </label>
                <textarea
                  name="description"
                  value={form.description}
                  onChange={handleFormChange}
                  placeholder="Please provide full details, including room numbers, specific dates, and exact symptoms of the problem..."
                  rows={4}
                  className="w-full glass-input text-slate-100 px-4 py-2.5 rounded-xl text-xs outline-none resize-none"
                  required
                />
              </div>

              <div className="flex justify-end space-x-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  className="glass-btn-secondary px-4 py-2 rounded-xl text-xs font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="glass-btn-primary disabled:opacity-50 text-white font-bold py-2 px-4 rounded-xl text-xs flex items-center justify-center space-x-1.5"
                >
                  {submitting ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      <span>Filing...</span>
                    </>
                  ) : (
                    <span>File Grievance</span>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <footer className="py-6 border-t border-slate-900 bg-slate-950 text-center text-xs text-slate-650 z-10">
        <p>© 2026 CampusConnect. Centralized College Grievance Management System.</p>
      </footer>
    </div>
  );
}
