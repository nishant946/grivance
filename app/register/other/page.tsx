"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Shield, User, Mail, Lock, Phone, ArrowLeft, Info, Briefcase } from "lucide-react";
import Link from "next/link";

interface Department {
  id: string;
  name: string;
}

export default function StaffRegisterPage() {
  const router = useRouter();
  const [departments, setDepartments] = useState<Department[]>([]);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
    role: "DEPT_STAFF",
    phone: "",
    departmentId: "",
  });
  const [agreeTerms, setAgreeTerms] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);
  const [touched, setTouched] = useState<Record<string, boolean>>({});

  useEffect(() => {
    async function fetchDepartments() {
      try {
        const res = await fetch("/api/departments?type=SUPPORT");
        if (res.ok) {
          const data = await res.json();
          setDepartments(data);
          if (data.length > 0) {
            setFormData((prev) => ({ ...prev, departmentId: data[0].id }));
          }
        }
      } catch (err) {
        console.error("Error fetching support departments:", err);
      }
    }
    fetchDepartments();
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleBlur = (field: string) => {
    setTouched((prev) => ({ ...prev, [field]: true }));
  };

  // Live Validations
  const isNameValid = formData.name.trim().length >= 3;
  const isEmailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email);
  const isPasswordValid = formData.password.length >= 6;
  const isConfirmPasswordValid = formData.password === formData.confirmPassword && formData.confirmPassword.length >= 6;
  const isPhoneValid = /^\+?[0-9\s-]{10,15}$/.test(formData.phone);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (!isNameValid || !isEmailValid || !isPasswordValid || !isConfirmPasswordValid || !isPhoneValid) {
      setError("Please ensure all fields are valid according to guidelines.");
      return;
    }

    if (!agreeTerms) {
      setError("You must agree to the Terms & Conditions.");
      return;
    }

    setLoading(true);

    try {
      const { confirmPassword, ...submitData } = formData;
      const res = await fetch("/api/auth/register-other", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(submitData),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Registration failed");
      } else {
        setSuccess("Staff account registered! Redirecting to login...");
        setTimeout(() => {
          router.push("/");
        }, 1800);
      }
    } catch (err) {
      setError("Something went wrong. Please check connection.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col justify-between selection:bg-indigo-500 selection:text-white">
      {/* Background radial highlight */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-7xl h-[450px] bg-gradient-to-b from-indigo-900/10 via-transparent to-transparent pointer-events-none" />

      <main className="flex-grow max-w-2xl w-full mx-auto px-4 py-12 z-10 flex flex-col justify-center">
        
        {/* Registration Card */}
        <div className="glass-panel rounded-2xl p-6 sm:p-8 shadow-2xl relative overflow-hidden group">
          <div className="absolute -top-10 -right-10 w-32 h-32 bg-amber-500/5 rounded-full blur-3xl pointer-events-none" />
          
          {/* Back button */}
          <Link href="/" className="inline-flex items-center space-x-2 text-slate-450 hover:text-white text-xs font-semibold mb-6 transition">
            <ArrowLeft className="w-4 h-4" />
            <span>Return to Login Portal</span>
          </Link>

          {/* Header */}
          <div className="flex flex-col items-center mb-8">
            <div className="w-12 h-12 bg-gradient-to-tr from-amber-500 to-rose-600 rounded-xl flex items-center justify-center shadow-lg shadow-amber-600/20">
              <Briefcase className="w-6 h-6 text-white" />
            </div>
            <h2 className="text-2xl font-black text-slate-100 mt-4 tracking-tight">Staff / Head Registration</h2>
            <p className="text-xs text-slate-400 mt-1">Register administrative and support accounts for governance</p>
          </div>

          {error && (
            <div className="bg-rose-955/40 border border-rose-900/30 text-rose-455 px-4 py-3 rounded-xl text-xs mb-6">
              {error}
            </div>
          )}

          {success && (
            <div className="bg-emerald-955/40 border border-emerald-900/30 text-emerald-455 px-4 py-3 rounded-xl text-xs mb-6">
              {success}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            
            {/* Section 1: Security & Identity */}
            <div className="space-y-4">
              <h3 className="text-xs font-bold text-amber-400 uppercase tracking-widest border-b border-slate-850/65 pb-2">
                Section 1: Profile & Credentials
              </h3>

              {/* Name */}
              <div>
                <label className="block text-[10px] font-semibold text-slate-400 uppercase tracking-wide mb-1.5 flex items-center justify-between">
                  <span>Full Name</span>
                  {touched.name && isNameValid && <span className="text-[10px] text-emerald-400 font-bold lowercase">Valid</span>}
                </label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-500 pointer-events-none">
                    <User className="w-4 h-4" />
                  </span>
                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    onBlur={() => handleBlur("name")}
                    placeholder="e.g. Dr. Johnathan Doe"
                    className={`w-full glass-input text-slate-100 pl-10 pr-4 py-2.5 rounded-xl text-xs font-medium outline-none ${
                      touched.name && !isNameValid ? "border-rose-900/60 focus:border-rose-500" : ""
                    }`}
                    required
                  />
                </div>
                {touched.name && !isNameValid && (
                  <p className="text-[10px] text-rose-450 mt-1">Name must be at least 3 characters long.</p>
                )}
              </div>

              {/* Email */}
              <div>
                <label className="block text-[10px] font-semibold text-slate-400 uppercase tracking-wide mb-1.5 flex items-center justify-between">
                  <span>College Email Address</span>
                  {touched.email && isEmailValid && <span className="text-[10px] text-emerald-400 font-bold lowercase">Valid</span>}
                </label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-500 pointer-events-none">
                    <Mail className="w-4 h-4" />
                  </span>
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    onBlur={() => handleBlur("email")}
                    placeholder="jsmith@campusconnect.edu"
                    className={`w-full glass-input text-slate-100 pl-10 pr-4 py-2.5 rounded-xl text-xs font-medium outline-none ${
                      touched.email && !isEmailValid ? "border-rose-900/60 focus:border-rose-500" : ""
                    }`}
                    required
                  />
                </div>
                {touched.email && !isEmailValid && (
                  <p className="text-[10px] text-rose-450 mt-1">Enter a valid email address.</p>
                )}
              </div>

              {/* Password & Confirm Password (2 Col) */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Password */}
                <div>
                  <label className="block text-[10px] font-semibold text-slate-400 uppercase tracking-wide mb-1.5 flex items-center justify-between">
                    <span>Password</span>
                    {touched.password && isPasswordValid && <span className="text-[10px] text-emerald-400 font-bold lowercase">Valid</span>}
                  </label>
                  <div className="relative">
                    <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-500 pointer-events-none">
                      <Lock className="w-4 h-4" />
                    </span>
                    <input
                      type="password"
                      name="password"
                      value={formData.password}
                      onChange={handleChange}
                      onBlur={() => handleBlur("password")}
                      placeholder="••••••••"
                      className={`w-full glass-input text-slate-100 pl-10 pr-4 py-2.5 rounded-xl text-xs font-medium outline-none ${
                        touched.password && !isPasswordValid ? "border-rose-900/60 focus:border-rose-500" : ""
                      }`}
                      required
                    />
                  </div>
                  {formData.password.length > 0 && !isPasswordValid && (
                    <p className="text-[10px] text-rose-450 mt-1">At least 6 characters.</p>
                  )}
                </div>

                {/* Confirm Password */}
                <div>
                  <label className="block text-[10px] font-semibold text-slate-400 uppercase tracking-wide mb-1.5 flex items-center justify-between">
                    <span>Confirm Password</span>
                    {touched.confirmPassword && isConfirmPasswordValid && <span className="text-[10px] text-emerald-400 font-bold lowercase">Match</span>}
                  </label>
                  <div className="relative">
                    <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-500 pointer-events-none">
                      <Lock className="w-4 h-4" />
                    </span>
                    <input
                      type="password"
                      name="confirmPassword"
                      value={formData.confirmPassword}
                      onChange={handleChange}
                      onBlur={() => handleBlur("confirmPassword")}
                      placeholder="••••••••"
                      className={`w-full glass-input text-slate-100 pl-10 pr-4 py-2.5 rounded-xl text-xs font-medium outline-none ${
                        touched.confirmPassword && !isConfirmPasswordValid ? "border-rose-900/60 focus:border-rose-500" : ""
                      }`}
                      required
                    />
                  </div>
                  {touched.confirmPassword && !isConfirmPasswordValid && (
                    <p className="text-[10px] text-rose-450 mt-1">Passwords do not match.</p>
                  )}
                </div>
              </div>
            </div>

            {/* Section 2: Administrative Profile */}
            <div className="space-y-4 pt-2">
              <h3 className="text-xs font-bold text-amber-400 uppercase tracking-widest border-b border-slate-850/65 pb-2">
                Section 2: Department & Designation
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Access Role */}
                <div>
                  <label className="block text-[10px] font-semibold text-slate-400 uppercase tracking-wide mb-1.5">
                    Designation Role
                  </label>
                  <select
                    name="role"
                    value={formData.role}
                    onChange={handleChange}
                    className="w-full glass-input text-slate-150 px-3.5 py-2.5 rounded-xl text-xs font-medium outline-none"
                  >
                    <option value="DEPT_STAFF">Department Staff</option>
                    <option value="DEPT_HEAD">Department Head</option>
                  </select>
                </div>

                {/* Support Department */}
                <div>
                  <label className="block text-[10px] font-semibold text-slate-400 uppercase tracking-wide mb-1.5">
                    Assigned Service Department
                  </label>
                  <select
                    name="departmentId"
                    value={formData.departmentId}
                    onChange={handleChange}
                    className="w-full glass-input text-slate-150 px-3.5 py-2.5 rounded-xl text-xs font-medium outline-none"
                    required
                  >
                    {departments.map((dept) => (
                      <option key={dept.id} value={dept.id}>
                        {dept.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Phone number */}
              <div>
                <label className="block text-[10px] font-semibold text-slate-400 uppercase tracking-wide mb-1.5 flex items-center justify-between">
                  <span>Contact Phone Number</span>
                  {touched.phone && isPhoneValid && <span className="text-[10px] text-emerald-400 font-bold lowercase">Valid</span>}
                </label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-500 pointer-events-none">
                    <Phone className="w-4 h-4" />
                  </span>
                  <input
                    type="tel"
                    name="phone"
                    value={formData.phone}
                    onChange={handleChange}
                    onBlur={() => handleBlur("phone")}
                    placeholder="e.g. +91 9876543210"
                    className={`w-full glass-input text-slate-100 pl-10 pr-4 py-2.5 rounded-xl text-xs font-medium outline-none transition ${
                      touched.phone && !isPhoneValid ? "border-rose-900/60 focus:border-rose-500" : ""
                    }`}
                    required
                  />
                </div>
                {touched.phone && !isPhoneValid && (
                  <p className="text-[10px] text-rose-450 mt-1">Enter valid digits (10-15 chars).</p>
                )}
              </div>
            </div>

            {/* Terms Checkbox */}
            <div className="flex items-start space-x-2.5 pb-2">
              <input
                id="terms"
                type="checkbox"
                checked={agreeTerms}
                onChange={(e) => setAgreeTerms(e.target.checked)}
                className="w-4 h-4 mt-0.5 rounded border-slate-800 bg-slate-950 text-indigo-650 focus:ring-indigo-500 focus:ring-offset-slate-950 accent-indigo-500"
                required
              />
              <label htmlFor="terms" className="text-[11px] text-slate-400 leading-relaxed cursor-pointer select-none">
                I agree to the <span className="text-amber-400 font-bold hover:underline">Terms & Conditions</span> and verify that all department assignment credentials submitted above are correct.
              </label>
            </div>

            {/* Form guidelines */}
            <div className="flex items-start space-x-2 bg-amber-955/20 border border-amber-900/25 p-3.5 rounded-xl">
              <Info className="w-4 h-4 text-amber-400 flex-shrink-0 mt-0.5" />
              <p className="text-[10px] text-amber-300 leading-relaxed">
                Registered staff credentials can instantly access assigned department tasks. Heads can assign tickets, and Staff can post updates.
              </p>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full glass-btn-primary disabled:opacity-50 text-white font-bold py-3 px-4 rounded-xl text-xs transition shadow-lg shadow-amber-600/20 mt-2 flex items-center justify-center space-x-1.5"
            >
              <span>{loading ? "Registering Staff..." : "Complete Staff Registration"}</span>
            </button>
          </form>
        </div>
      </main>

      <footer className="py-6 border-t border-slate-900 bg-slate-955 text-center text-xs text-slate-655 z-10">
        <p>© 2026 CampusConnect Centralized Redressal Ecosystem. Transparency in College Governance.</p>
      </footer>
    </div>
  );
}
