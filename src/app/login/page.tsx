"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!email.trim() || !password.trim()) {
      setError("Please fill in both fields.");
      return;
    }

    setLoading(true);

    // Check if user exists in localStorage (simple demo auth)
    const users = JSON.parse(localStorage.getItem("nebula_users") || "[]");
    const user = users.find((u: { email: string; password: string }) => u.email === email);

    if (!user) {
      setError("No account found with this email.");
      setLoading(false);
      return;
    }

    if (user.password !== password) {
      setError("Incorrect password.");
      setLoading(false);
      return;
    }

    // Login success
    localStorage.setItem("nebula_current_user", JSON.stringify({ email: user.email, plan: user.plan || "free", tokens: user.tokens ?? 40 }));
    router.push("/games");
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-[80vh] px-4">
      <div className="w-full max-w-sm">
        <p className="font-mono text-gold/60 tracking-[0.2em] uppercase text-xs text-center mb-2">Welcome Back</p>
        <h1 className="font-display text-2xl font-bold text-center mb-8">Sign In</h1>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="login-email" className="block text-xs text-text-mist mb-1.5 font-mono">EMAIL</label>
            <input
              id="login-email"
              type="email"
              className="input-field w-full"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="email"
            />
          </div>
          <div>
            <label htmlFor="login-password" className="block text-xs text-text-mist mb-1.5 font-mono">PASSWORD</label>
            <input
              id="login-password"
              type="password"
              className="input-field w-full"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="current-password"
            />
          </div>
          {error && <p className="text-ember text-xs text-center">{error}</p>}
          <button type="submit" disabled={loading} className="btn-gold w-full py-3 text-sm disabled:opacity-50">
            {loading ? "Signing in..." : "Sign In"}
          </button>
        </form>

        <div className="mt-6 text-center">
          <p className="text-xs text-text-dim">
            Don&rsquo;t have an account?{" "}
            <Link href="/signup" className="text-gold hover:underline">Sign Up</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
