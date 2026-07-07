"use client";

import { useEffect, useState } from "react";
import Navbar from "@/components/navbar";
import { Loader2, Plus, UserCheck, Shield, FolderPlus, HelpCircle, Search, Users, GraduationCap, Briefcase, Info } from "lucide-react";

interface Department {
  id: string;
  name: string;
  description: string | null;
  type: string;
  head: { name: string } | null;
}

interface User {
  id: string;
  name: string;
  email: string;
  role: string;
  department: { name: string } | null;
}

export default function AdminDashboard() {
  const [departments, setDepartments] = useState<Department[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);

  // Search & Filter states
  const [userSearch, setUserSearch] = useState("");
  const [userFilterRole, setUserFilterRole] = useState("");
  const [deptSearch, setDeptSearch] = useState("");
  const [deptFilterType, setDeptFilterType] = useState("");

  // Department creation state
  const [deptForm, setDeptForm] = useState({ name: "", description: "", headId: "", type: "SUPPORT" });
  const [submittingDept, setSubmittingDept] = useState(false);

  // User registration state
  const [userForm, setUserForm] = useState({
    name: "",
    email: "",
    password: "",
    role: "DEPT_STAFF",
    departmentId: "",
    rollNumber: "",
    semester: "1st Semester",
    phone: "",
  });
  const [submittingUser, setSubmittingUser] = useState(false);

  useEffect(() => {
    fetchAdminData();
  }, []);

  const fetchAdminData = async () => {
    setLoading(true);
    try {
      const [deptRes, userRes] = await Promise.all([
        fetch("/api/departments"),
        fetch("/api/users"),
      ]);

      if (deptRes.ok) setDepartments(await deptRes.json());
      if (userRes.ok) setUsers(await userRes.json());
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleDeptSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!deptForm.name) return;
    setSubmittingDept(true);

    try {
      const res = await fetch("/api/departments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(deptForm),
      });

      if (res.ok) {
        alert("Department created successfully!");
        setDeptForm({ name: "", description: "", headId: "", type: "SUPPORT" });
        fetchAdminData();
      } else {
        const err = await res.json();
        alert(err.error || "Failed to create department.");
      }
    } catch (err) {
      alert("Error occurred.");
    } finally {
      setSubmittingDept(false);
    }
  };

  const handleUserSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userForm.name || !userForm.email || !userForm.password) return;
    setSubmittingUser(true);

    try {
      const res = await fetch("/api/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(userForm),
      });

      if (res.ok) {
        alert("User account registered successfully!");
        setUserForm({
          name: "",
          email: "",
          password: "",
          role: "DEPT_STAFF",
          departmentId: "",
          rollNumber: "",
          semester: "1st Semester",
          phone: "",
        });
        fetchAdminData();
      } else {
        const err = await res.json();
        alert(err.error || "Failed to create user.");
      }
    } catch (err) {
      alert("Error occurred.");
    } finally {
      setSubmittingUser(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-955 text-slate-100 flex flex-col">
        <Navbar />
        <div className="flex-grow flex flex-col items-center justify-center py-20 text-slate-500">
          <Loader2 className="w-10 h-10 animate-spin text-indigo-400 mb-3" />
          <p className="text-sm font-semibold">Loading Super Admin console...</p>
        </div>
      </div>
    );
  }

  // Potential department heads
  const candidateHeads = users.filter((u) => u.role !== "STUDENT" && u.role !== "ADMIN");

  // Stats Calculations
  const totalUsers = users.length;
  const studentCount = users.filter((u) => u.role === "STUDENT").length;
  const headCount = users.filter((u) => u.role === "DEPT_HEAD").length;
  const staffCount = users.filter((u) => u.role === "DEPT_STAFF").length;
  const deptCount = departments.length;

  // Filtered lists
  const filteredDepartments = departments.filter((d) => {
    const matchesSearch = d.name.toLowerCase().includes(deptSearch.toLowerCase()) || 
      (d.description && d.description.toLowerCase().includes(deptSearch.toLowerCase()));
    const matchesType = deptFilterType === "" || d.type === deptFilterType;
    return matchesSearch && matchesType;
  });

  const filteredUsers = users.filter((u) => {
    const matchesSearch = u.name.toLowerCase().includes(userSearch.toLowerCase()) || 
      u.email.toLowerCase().includes(userSearch.toLowerCase());
    const matchesRole = userFilterRole === "" || u.role === userFilterRole;
    return matchesSearch && matchesRole;
  });

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col">
      <Navbar />

      <main className="flex-grow max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full z-10 space-y-8">
        
        {/* Header */}
        <div className="border-b border-slate-805/60 pb-5">
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">Super Administrative Panel</h1>
          <p className="text-sm text-slate-400 mt-1">Configure college structures, define roles, and register personnel.</p>
        </div>

        {/* Stats Section */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
          <div className="glass-panel glass-panel-hover p-4 rounded-xl text-center">
            <Users className="w-5 h-5 text-indigo-400 mx-auto mb-1.5" />
            <p className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Total Users</p>
            <h3 className="text-2xl font-black mt-0.5 text-slate-200">{totalUsers}</h3>
          </div>
          <div className="glass-panel glass-panel-hover p-4 rounded-xl text-center border-l-4 border-l-blue-500">
            <GraduationCap className="w-5 h-5 text-blue-400 mx-auto mb-1.5" />
            <p className="text-[10px] font-bold text-blue-400 uppercase tracking-wider">Students</p>
            <h3 className="text-2xl font-black mt-0.5 text-blue-300">{studentCount}</h3>
          </div>
          <div className="glass-panel glass-panel-hover p-4 rounded-xl text-center border-l-4 border-l-amber-500">
            <Shield className="w-5 h-5 text-amber-400 mx-auto mb-1.5" />
            <p className="text-[10px] font-bold text-amber-400 uppercase tracking-wider">Dept Heads</p>
            <h3 className="text-2xl font-black mt-0.5 text-amber-300">{headCount}</h3>
          </div>
          <div className="glass-panel glass-panel-hover p-4 rounded-xl text-center border-l-4 border-l-cyan-500">
            <Briefcase className="w-5 h-5 text-cyan-400 mx-auto mb-1.5" />
            <p className="text-[10px] font-bold text-cyan-400 uppercase tracking-wider">Dept Staff</p>
            <h3 className="text-2xl font-black mt-0.5 text-cyan-300">{staffCount}</h3>
          </div>
          <div className="glass-panel glass-panel-hover p-4 rounded-xl text-center border-l-4 border-l-indigo-500">
            <FolderPlus className="w-5 h-5 text-indigo-400 mx-auto mb-1.5" />
            <p className="text-[10px] font-bold text-indigo-400 uppercase tracking-wider">Departments</p>
            <h3 className="text-2xl font-black mt-0.5 text-indigo-300">{deptCount}</h3>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          
          {/* Left Column: Department Management */}
          <div className="space-y-6">
            
            {/* Create Department Form */}
            <div className="glass-panel p-6 rounded-2xl">
              <h2 className="text-base font-bold text-slate-100 flex items-center space-x-2 border-b border-slate-800 pb-3 mb-4">
                <FolderPlus className="w-5 h-5 text-indigo-400" />
                <span>Register New Department</span>
              </h2>

              <form onSubmit={handleDeptSubmit} className="space-y-4">
                <div>
                  <label className="block text-[10px] font-semibold text-slate-400 uppercase tracking-wide mb-1.5">
                    Department Name
                  </label>
                  <input
                    type="text"
                    value={deptForm.name}
                    onChange={(e) => setDeptForm({ ...deptForm, name: e.target.value })}
                    placeholder="e.g. Electrical Engineering Cell"
                    className="w-full glass-input text-slate-100 px-3.5 py-2.5 rounded-xl text-xs outline-none transition"
                    required
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-semibold text-slate-400 uppercase tracking-wide mb-1.5">
                    Description
                  </label>
                  <textarea
                    value={deptForm.description}
                    onChange={(e) => setDeptForm({ ...deptForm, description: e.target.value })}
                    placeholder="Briefly explain what complaints fall under this department..."
                    rows={2.5}
                    className="w-full glass-input text-slate-100 px-3.5 py-2.5 rounded-xl text-xs outline-none transition resize-none"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[10px] font-semibold text-slate-400 uppercase tracking-wide mb-1.5">
                      Classification Type
                    </label>
                    <select
                      value={deptForm.type}
                      onChange={(e) => setDeptForm({ ...deptForm, type: e.target.value })}
                      className="w-full glass-input text-slate-100 px-3 py-2 rounded-xl text-xs outline-none transition"
                    >
                      <option value="SUPPORT">SUPPORT (Grievance Target)</option>
                      <option value="ACADEMIC">ACADEMIC (Student Major)</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-[10px] font-semibold text-slate-400 uppercase tracking-wide mb-1.5">
                      Assign Department Head
                    </label>
                    <select
                      value={deptForm.headId}
                      onChange={(e) => setDeptForm({ ...deptForm, headId: e.target.value })}
                      className="w-full glass-input text-slate-100 px-3 py-2 rounded-xl text-xs outline-none transition"
                    >
                      <option value="">No Head Assigned</option>
                      {candidateHeads.map((ch) => (
                        <option key={ch.id} value={ch.id}>{ch.name} ({ch.email})</option>
                      ))}
                    </select>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={submittingDept}
                  className="w-full glass-btn-primary disabled:opacity-50 text-white font-bold py-3 px-4 rounded-xl text-xs transition flex items-center justify-center space-x-1.5"
                >
                  <Plus className="w-4 h-4" />
                  <span>{submittingDept ? "Registering..." : "Create Department"}</span>
                </button>
              </form>
            </div>

            {/* Department List Panel */}
            <div className="glass-panel p-6 rounded-2xl flex flex-col h-[400px]">
              <h2 className="text-base font-bold text-slate-100 mb-4 flex justify-between items-center">
                <span>Active Departments</span>
                <span className="text-xs bg-slate-900 border border-slate-805 px-2 py-0.5 rounded text-indigo-400 font-semibold">{filteredDepartments.length}</span>
              </h2>

              {/* Filters */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-4">
                <div className="relative">
                  <Search className="absolute left-3 top-2.5 w-3.5 h-3.5 text-slate-500" />
                  <input
                    type="text"
                    value={deptSearch}
                    onChange={(e) => setDeptSearch(e.target.value)}
                    placeholder="Search departments..."
                    className="w-full bg-slate-950 border border-slate-850 text-slate-200 pl-9 pr-3 py-1.5 rounded-lg text-xs outline-none focus:border-indigo-500/50"
                  />
                </div>
                <select
                  value={deptFilterType}
                  onChange={(e) => setDeptFilterType(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-850 text-slate-200 px-3 py-1.5 rounded-lg text-xs outline-none focus:border-indigo-500/50"
                >
                  <option value="">All Classifications</option>
                  <option value="SUPPORT">SUPPORT ONLY</option>
                  <option value="ACADEMIC">ACADEMIC ONLY</option>
                </select>
              </div>

              {/* List Wrapper */}
              <div className="flex-grow overflow-y-auto space-y-3 pr-1">
                {filteredDepartments.length === 0 ? (
                  <p className="text-slate-550 text-xs text-center py-8">No departments found.</p>
                ) : (
                  filteredDepartments.map((d) => (
                    <div key={d.id} className="bg-slate-950/60 border border-slate-900 hover:border-slate-850 p-3.5 rounded-xl transition text-xs">
                      <div className="flex justify-between items-center">
                        <span className="font-extrabold text-slate-200">{d.name}</span>
                        <span className={`px-1.5 py-0.5 rounded-[4px] font-bold text-[9px] border uppercase ${
                          d.type === "ACADEMIC" ? "bg-indigo-950/40 text-indigo-400 border-indigo-900/50" : "bg-amber-950/40 text-amber-400 border-amber-900/50"
                        }`}>
                          {d.type}
                        </span>
                      </div>
                      {d.description && <p className="text-slate-450 mt-1.5 leading-relaxed">{d.description}</p>}
                      <p className="text-[10px] text-slate-500 mt-2.5">
                        Head: <strong className="text-slate-350">{d.head ? d.head.name : "Unassigned"}</strong>
                      </p>
                    </div>
                  ))
                )}
              </div>
            </div>

          </div>

          {/* Right Column: User Account Management */}
          <div className="space-y-6">
            
            {/* Create User Form */}
            <div className="glass-panel p-6 rounded-2xl">
              <h2 className="text-base font-bold text-slate-100 flex items-center space-x-2 border-b border-slate-800 pb-3 mb-4">
                <UserCheck className="w-5 h-5 text-indigo-400" />
                <span>Create User Account</span>
              </h2>

              <form onSubmit={handleUserSubmit} className="space-y-3.5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label className="block text-[10px] font-semibold text-slate-400 uppercase tracking-wide mb-1.5">
                      Full Name
                    </label>
                    <input
                      type="text"
                      value={userForm.name}
                      onChange={(e) => setUserForm({ ...userForm, name: e.target.value })}
                      placeholder="Jane Smith"
                      className="w-full glass-input text-slate-100 px-3.5 py-2 rounded-xl text-xs outline-none transition"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-semibold text-slate-400 uppercase tracking-wide mb-1.5">
                      Email Address
                    </label>
                    <input
                      type="email"
                      value={userForm.email}
                      onChange={(e) => setUserForm({ ...userForm, email: e.target.value })}
                      placeholder="jsmith@college.edu"
                      className="w-full glass-input text-slate-100 px-3.5 py-2 rounded-xl text-xs outline-none transition"
                      required
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label className="block text-[10px] font-semibold text-slate-400 uppercase tracking-wide mb-1.5">
                      Temporary Password
                    </label>
                    <input
                      type="password"
                      value={userForm.password}
                      onChange={(e) => setUserForm({ ...userForm, password: e.target.value })}
                      placeholder="••••••••"
                      className="w-full glass-input text-slate-100 px-3.5 py-2 rounded-xl text-xs outline-none transition"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-semibold text-slate-400 uppercase tracking-wide mb-1.5">
                      Access Role
                    </label>
                    <select
                      value={userForm.role}
                      onChange={(e) => setUserForm({ ...userForm, role: e.target.value })}
                      className="w-full glass-input text-slate-100 px-3 py-2 rounded-xl text-xs outline-none transition"
                    >
                      <option value="STUDENT">STUDENT</option>
                      <option value="DEPT_HEAD">DEPT HEAD</option>
                      <option value="DEPT_STAFF">DEPT STAFF</option>
                      <option value="DIRECTOR">DIRECTOR</option>
                      <option value="ADMIN">ADMIN (Super Admin)</option>
                    </select>
                  </div>
                </div>

                {/* Conditional Fields */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 pt-3.5 border-t border-slate-900">
                  <div>
                    <label className="block text-[10px] font-semibold text-slate-400 uppercase tracking-wide mb-1.5">
                      Department (Optional)
                    </label>
                    <select
                      value={userForm.departmentId}
                      onChange={(e) => setUserForm({ ...userForm, departmentId: e.target.value })}
                      className="w-full glass-input text-slate-100 px-3 py-2 rounded-xl text-xs outline-none transition"
                    >
                      <option value="">No Department Assignation</option>
                      {departments
                        .filter((d) => userForm.role === "STUDENT" ? d.type === "ACADEMIC" : d.type === "SUPPORT")
                        .map((d) => (
                          <option key={d.id} value={d.id}>{d.name}</option>
                        ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-[10px] font-semibold text-slate-400 uppercase tracking-wide mb-1.5">
                      Roll Number (Students)
                    </label>
                    <input
                      type="text"
                      value={userForm.rollNumber}
                      disabled={userForm.role !== "STUDENT"}
                      onChange={(e) => setUserForm({ ...userForm, rollNumber: e.target.value })}
                      placeholder="e.g. ME2026102"
                      className="w-full glass-input text-slate-100 px-3.5 py-2 rounded-xl text-xs outline-none transition disabled:opacity-40"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={submittingUser}
                  className="w-full glass-btn-primary disabled:opacity-50 text-white font-bold py-3 px-4 rounded-xl text-xs transition flex items-center justify-center space-x-1.5 shadow-md"
                >
                  <Plus className="w-4 h-4" />
                  <span>{submittingUser ? "Registering..." : "Register User Account"}</span>
                </button>
              </form>
            </div>

            {/* Users List Panel */}
            <div className="glass-panel p-6 rounded-2xl flex flex-col h-[400px]">
              <h2 className="text-base font-bold text-slate-100 mb-4 flex justify-between items-center">
                <span>Registered Personnel</span>
                <span className="text-xs bg-slate-900 border border-slate-805 px-2 py-0.5 rounded text-indigo-400 font-semibold">{filteredUsers.length}</span>
              </h2>

              {/* Filters */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-4">
                <div className="relative">
                  <Search className="absolute left-3 top-2.5 w-3.5 h-3.5 text-slate-500" />
                  <input
                    type="text"
                    value={userSearch}
                    onChange={(e) => setUserSearch(e.target.value)}
                    placeholder="Search users..."
                    className="w-full bg-slate-950 border border-slate-850 text-slate-200 pl-9 pr-3 py-1.5 rounded-lg text-xs outline-none focus:border-indigo-500/50"
                  />
                </div>
                <select
                  value={userFilterRole}
                  onChange={(e) => setUserFilterRole(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-850 text-slate-200 px-3 py-1.5 rounded-lg text-xs outline-none focus:border-indigo-500/50"
                >
                  <option value="">All Roles</option>
                  <option value="STUDENT">STUDENT</option>
                  <option value="DEPT_HEAD">DEPT_HEAD</option>
                  <option value="DEPT_STAFF">DEPT_STAFF</option>
                  <option value="DIRECTOR">DIRECTOR</option>
                  <option value="ADMIN">ADMIN</option>
                </select>
              </div>

              {/* List Wrapper */}
              <div className="flex-grow overflow-y-auto space-y-2 pr-1">
                {filteredUsers.length === 0 ? (
                  <p className="text-slate-550 text-xs text-center py-8">No users found.</p>
                ) : (
                  filteredUsers.map((u) => (
                    <div key={u.id} className="bg-slate-950/60 border border-slate-900 hover:border-slate-850 p-3 rounded-xl transition text-xs flex justify-between items-center">
                      <div>
                        <p className="font-extrabold text-slate-200">{u.name}</p>
                        <p className="text-[10px] text-slate-550 mt-0.5">{u.email}</p>
                      </div>
                      <div className="text-right">
                        <span className="px-1.5 py-0.5 rounded bg-slate-900 border border-slate-805 text-[9px] font-extrabold text-slate-400 uppercase tracking-wide">
                          {u.role.replace("DEPT_", "")}
                        </span>
                        {u.department && (
                          <p className="text-[9px] text-slate-500 mt-1">{u.department.name}</p>
                        )}
                      </div>
                    </div>
                  ))
                )}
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
