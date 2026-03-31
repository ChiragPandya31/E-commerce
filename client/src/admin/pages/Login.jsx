import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { useAuth } from "../../context/AuthContext";

const Login = () => {
  const [email, setEmail] = useState("admin@ecom.com");
  const [password, setPassword] = useState("123");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { login } = useAuth();

  const handleLogin = async (e) => {
    e.preventDefault();
    try {
      setLoading(true);
      setError("");
      const { data } = await axios.post(
        `${import.meta.env.VITE_API_URL}/api/products`/api/auth/login",
        {
          username: email,
          password,
        },
      );

      if (data.user.role !== "admin") {
        setError("Access denied: Admin role required.");
        return;
      }

      login(data);
      localStorage.setItem("admin_token", "true"); // Keep for legacy if needed elsewhere
      navigate("/admin/dashboard");
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Login failed. Please check your credentials.",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#1c2237] font-sans">
      <div className="w-full max-w-[440px] p-10 bg-[#232a42] rounded-2xl shadow-2xl border border-slate-700/50">
        {/* Logo Section */}
        <div className="flex flex-col items-center mb-8">
          <div className="w-12 h-12 bg-blue-600 rounded-xl flex items-center justify-center text-white text-2xl font-bold shadow-lg shadow-blue-600/30 mb-4">
            A
          </div>
          <h1 className="text-2xl font-bold text-white tracking-tight">
            Sign in
          </h1>
          <p className="text-slate-400 text-sm mt-2 text-center">
            Enter your credentials to access the{" "}
            <span className="text-blue-400 font-medium">Admin</span> dashboard.
          </p>
        </div>

        <form onSubmit={handleLogin} className="space-y-5">
          {/* Email Input */}
          <div className="space-y-2">
            <label className="text-xs font-semibold text-slate-300 uppercase tracking-wider ml-1">
              Email Address
            </label>
            <input
              type="email"
              className="w-full px-4 py-3 rounded-xl bg-[#1c2237] border border-slate-700 text-white focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none transition-all placeholder:text-slate-600"
              placeholder="name@company.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          {/* Password Input */}
          <div className="space-y-2">
            <div className="flex justify-between items-center ml-1">
              <label className="text-xs font-semibold text-slate-300 uppercase tracking-wider">
                Password
              </label>
              {/* <span className="text-[11px] text-blue-400 hover:underline cursor-pointer">Forgot password?</span> */}
            </div>
            <input
              type="password"
              className="w-full px-4 py-3 rounded-xl bg-[#1c2237] border border-slate-700 text-white focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none transition-all placeholder:text-slate-600"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          {/* Remember Me */}
          <div className="flex items-center gap-2 ml-1">
            <input
              type="checkbox"
              id="remember"
              className="w-4 h-4 rounded border-slate-700 bg-[#1c2237] text-blue-600 focus:ring-0"
            />
            <label
              htmlFor="remember"
              className="text-xs text-slate-400 cursor-pointer"
            >
              Remember me
            </label>
          </div>

          {error && (
            <div className="bg-red-500/10 border border-red-500/20 text-red-400 text-xs py-3 px-4 rounded-xl text-center">
              {error}
            </div>
          )}

          {/* Submit Button */}
          <button
            type="submit"
            disabled={loading}
            className="w-full py-3.5 bg-blue-600 hover:bg-blue-500 disabled:bg-blue-600/50 text-white font-bold rounded-xl transition-all active:scale-[0.98] shadow-lg shadow-blue-600/20 mt-2 flex items-center justify-center gap-2"
          >
            {loading ? (
              <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            ) : null}
            {loading ? "Signing in..." : "Sign In to Account"}
          </button>
        </form>

        {/* Footer */}
        <div className="mt-8 text-center">
          <p className="text-slate-500 text-xs">
            {/* Don't have an account? <span className="text-blue-400 font-medium cursor-pointer hover:underline">Request access</span> */}
          </p>
        </div>
      </div>
    </div>
  );
};

export default Login;
