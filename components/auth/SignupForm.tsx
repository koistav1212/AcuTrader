"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { useUser } from "@/app/context/UserContext";

interface SignupFormProps {
  onToggle: () => void;
}

export const SignupForm: React.FC<SignupFormProps> = ({ onToggle }) => {
  const router = useRouter();
  const { login } = useUser();
  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    password: "",
    confirmPassword: ""
  });
  const [errors, setErrors] = useState<{ [key: string]: string }>({});
  const [generalError, setGeneralError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const validate = () => {
    const newErrors: { [key: string]: string } = {};

    if (!formData.firstName.trim()) newErrors.firstName = "First name is required";
    if (!formData.lastName.trim()) newErrors.lastName = "Last name is required";

    if (!formData.email) {
      newErrors.email = "Email is required";
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = "Email is invalid";
    }

    if (!formData.password) {
      newErrors.password = "Password is required";
    } else if (formData.password.length < 8) {
      newErrors.password = "Password must be at least 8 characters";
    }

    if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = "Passwords do not match";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setGeneralError(null);

    if (!validate()) return;

    setIsLoading(true);

    try {
      const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL;

      const response = await fetch(`${API_BASE_URL}/auth/register`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formData),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Registration failed");
      }

      // Store auth data via context, so the rest of the app sees the session immediately
      login(data.token, data.user);

      // Signup success -> Go to dashboard
      router.push("/dashboard");

    } catch (err: any) {
      setGeneralError(err.message || "Registration failed");
      setIsLoading(false);
    }
  };

  const inputClass = (hasError?: string) => `
    w-full
    border-b border-[var(--border)]
    bg-transparent
    px-0 py-4
    font-mono text-sm
    outline-none
    transition
    focus:border-[var(--accent)]
    ${hasError ? 'border-red-500/50' : ''}
  `;

  return (
    <div className="w-full max-w-md mx-auto space-y-12">
      <div className="flex justify-between border-b border-[var(--border)] pb-4">
        <span className="research-label">ACUTRADER</span>
        <span className="research-label">SYSTEM ACCESS</span>
      </div>

      <div>
        <p className="research-label mb-2">NEW ACCOUNT</p>
        <h2 className="font-display text-5xl">
          CREATE AN<br />
          ACCOUNT.
        </h2>
      </div>

      <form onSubmit={handleSubmit} className="space-y-8">
        {generalError && (
          <div className="p-3 border border-red-500/20 text-red-500 font-mono text-[10px] tracking-wider uppercase">
            {generalError}
          </div>
        )}

        <div className="grid grid-cols-2 gap-6">
          <div className="space-y-2">
            <label className="research-label block">FIRST NAME</label>
            <input
              type="text"
              className={inputClass(errors.firstName)}
              placeholder="John"
              value={formData.firstName}
              onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
            />
            {errors.firstName && <p className="text-[9px] font-mono text-red-500 mt-1 uppercase tracking-widest">{errors.firstName}</p>}
          </div>

          <div className="space-y-2">
            <label className="research-label block">LAST NAME</label>
            <input
              type="text"
              className={inputClass(errors.lastName)}
              placeholder="Doe"
              value={formData.lastName}
              onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
            />
            {errors.lastName && <p className="text-[9px] font-mono text-red-500 mt-1 uppercase tracking-widest">{errors.lastName}</p>}
          </div>
        </div>

        <div className="space-y-2">
          <label className="research-label block">EMAIL</label>
          <input
            type="email"
            className={inputClass(errors.email)}
            placeholder="name@company.com"
            value={formData.email}
            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
          />
          {errors.email && <p className="text-[9px] font-mono text-red-500 mt-1 uppercase tracking-widest">{errors.email}</p>}
        </div>

        <div className="space-y-2">
          <label className="research-label block">PASSWORD</label>
          <input
            type="password"
            className={inputClass(errors.password)}
            placeholder="••••••••"
            value={formData.password}
            onChange={(e) => setFormData({ ...formData, password: e.target.value })}
          />
          {errors.password && <p className="text-[9px] font-mono text-red-500 mt-1 uppercase tracking-widest">{errors.password}</p>}
        </div>

        <div className="space-y-2">
          <label className="research-label block">CONFIRM PASSWORD</label>
          <input
            type="password"
            className={inputClass(errors.confirmPassword)}
            placeholder="••••••••"
            value={formData.confirmPassword}
            onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
          />
          {errors.confirmPassword && <p className="text-[9px] font-mono text-red-500 mt-1 uppercase tracking-widest">{errors.confirmPassword}</p>}
        </div>

        <button
          type="submit"
          disabled={isLoading}
          className="
            group
            w-full
            bg-[var(--text-primary)]
            px-7 py-4
            font-mono text-[10px]
            tracking-[0.18em]
            text-[var(--surface-solid)]
            transition-all duration-300
            hover:bg-[var(--accent)]
            hover:-translate-y-[1px]
            flex justify-between items-center
          "
        >
          <span>{isLoading ? "CREATING ACCOUNT..." : "CREATE ACCOUNT"}</span>
          <span className="transition-transform group-hover:translate-x-1">→</span>
        </button>
      </form>

      <div className="text-center">
        <button
          onClick={onToggle}
          className="research-label text-[var(--text-secondary)] hover:text-[var(--accent)] transition-colors"
        >
          ALREADY HAVE AN ACCOUNT? SIGN IN →
        </button>
      </div>
    </div>
  );
};
