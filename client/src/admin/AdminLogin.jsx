
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../api";

function AdminLogin() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const navigate = useNavigate();

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setError("");
      setLoading(true);

      const response = await api.post("/auth/login", {
        email,
        password,
      });

      const { token, user } = response.data;

      if (user.role !== "admin") {
        setError("You are not authorized to access Admin Panel.");
        return;
      }

      localStorage.setItem("adminToken", token);
      localStorage.setItem("adminUser", JSON.stringify(user));

      navigate("/admin/dashboard");
    } catch (error) {
      setError(
        error.response?.data?.message || "Login failed. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F7F3ED] flex items-center justify-center px-4">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-xl p-8">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-[#25211E]">
            Sweet Oven
          </h1>
          <p className="text-[#806A58] mt-2">
            Bakery Admin Panel
          </p>
        </div>

        <div className="mb-6">
          <h2 className="text-2xl font-semibold text-[#25211E]">
            Welcome Back!
          </h2>
          <p className="text-gray-500 text-sm mt-2">
            Login to manage your bakery website.
          </p>
        </div>

        {error && (
          <p className="text-red-600 text-sm bg-red-50 p-3 rounded-lg mb-4">
            {error}
          </p>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block text-sm font-medium text-[#25211E] mb-2">
              Email Address
            </label>
            <input
              type="email"
              placeholder="Enter your email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="w-full border border-gray-300 rounded-lg px-4 py-3 outline-none focus:border-[#806A58]"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-[#25211E] mb-2">
              Password
            </label>
            <input
              type="password"
              placeholder="Enter your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              className="w-full border border-gray-300 rounded-lg px-4 py-3 outline-none focus:border-[#806A58]"
            />
          </div>

          <div className="text-right">
            <Link
              to="/admin/forgot-password"
              className="text-sm text-[#964444] font-medium hover:underline"
            >
              Forgot Password?
            </Link>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-[#964444] text-white py-3 rounded-lg font-semibold hover:bg-[#5F554D] transition disabled:opacity-60"
          >
            {loading ? "Logging in..." : "Login to Dashboard"}
          </button>
        </form>

        <p className="text-center text-xs text-gray-400 mt-8">
          © 2026 Sweet Oven Bakery. All rights reserved.
        </p>
      </div>
    </div>
  );
}

export default AdminLogin;
