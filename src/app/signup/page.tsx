"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function SignupPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!email.trim() || !password.trim()) {
      setError("Please fill in both fields.");
      return;
    }

    if (password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }

    setLoading(true);

    // Check if email already registered
    const users = JSON.parse(localStorage.getItem("nebula_users") || "[]");
    if (users.find((u: { email: string }) => u.email === email)) {
      setError("An account with this email already exists.");
      setLoading(false);
      return;
    }

    // Register
    const newUser = { email, password, plan: "free", tokens: 40 };
    users.push(newUser);
    localStorage.setItem("nebula_users", JSON.stringify(users));
    localStorage.setItem("nebula_current_user", JSON.stringify({ email: newUser.email, plan: "free", tokens: 40 }));

    setSuccess(true);
    setTimeout(() => {
      router.push("/games");
    }, 1500);
  };

  if (success) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[80vh] px-4">
        <div className="animate-fade-in-up text-center">
          <p className="text-5xl mb-4">&#10003;</p>
          <h2 className="font-display text-2xl font-bold text-gold mb-2">Account Created!</h2>
          <p className="text-text-mist text-sm">Redirecting you to the games...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center justify-center min-h-[80vh] px-4">
      <div className="w-full max-w-sm">
        <p className="font-mono text-gold/60 tracking-[0.2em] uppercase text-xs text-center mb-2">Start Playing</p>
        <h1 className="font-display text-2xl font-bold text-center mb-2">Create Account</h1>
        <p className="text-text-mist text-xs text-center mb-8">3 free games. No credit card needed.</p>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="signup-email" className="block text-xs text-text-mist mb-1.5 font-mono">EMAIL</label>
            <input
              id="signup-email"
              type="email"
              className="input-field w-full"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="email"
            />
          </div>
          <div>
            <label htmlFor="signup-password" className="block text-xs text-text-mist mb-1.5 font-mono">PASSWORD</label>
            <input
              id="signup-password"
              type="password"
              className="input-field w-full"
              placeholder="Min 6 characters"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="new-password"
            />
          </div>
          {error && <p className="text-ember text-xs text-center">{error}</p>}
          <button type="submit" disabled={loading} className="btn-gold w-full py-3 text-sm disabled:opacity-50">
            {loading ? "Creating..." : "Start Free Trial"}
          </button>
        </form>

        <p className="mt-4 text-[10px] text-text-dim text-center">
          By signing up you agree to our{" "}
          <Link href="/terms" className="hover:text-text-mist underline">Terms</Link>.
        </p>

        <div className="mt-6 text-center">
          <p className="text-xs text-text-dim">
            Already have an account?{" "}
            <Link href="/login" className="text-gold hover:underline">Sign In</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
