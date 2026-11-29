
import { useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import api from "../api";

function Login() {
  const navigate = useNavigate();
  const location = useLocation();

  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    const cleanEmail = email.trim().toLowerCase();
    const cleanPhone = phone.trim();

    if (!cleanEmail && !cleanPhone) {
      setError("Please enter your email or phone number.");
      return;
    }

    if (cleanEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setError("Please enter a valid email address.");
      return;
    }

    if (cleanPhone && !/^[0-9]{10}$/.test(cleanPhone)) {
      setError("Please enter a valid 10-digit phone number.");
      return;
    }

    if (!password) {
      setError("Please enter your password.");
      return;
    }

    try {
      setLoading(true);

      const response = await api.post("/auth/login", {
        email: cleanEmail,
        phone: cleanPhone,
        password,
      });

      const { token, user } = response.data;

      if (!token || !user || user.role !== "customer") {
        setError("Please use a valid customer account.");
        return;
      }

      localStorage.setItem("customerToken", token);
      localStorage.setItem("customerUser", JSON.stringify(user));

      window.dispatchEvent(new Event("customer-auth-changed"));

      navigate(location.state?.from || "/my-orders", {
        replace: true,
      });
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Login failed. Please check your email or phone number and password."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[70vh] bg-[#FFFCF8] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-lg p-6 sm:p-8 border border-orange-100">
        <div className="text-center mb-8">
          <h1 className="font-serif text-3xl font-bold text-[#75432B]">
            Welcome Back!
          </h1>
          <p className="text-[#806A58] mt-2 text-sm">
            Login to view your orders and purchase history.
          </p>
        </div>

        {error && (
          <p className="text-red-600 text-sm bg-red-50 p-3 rounded-lg mb-5">
            {error}
          </p>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block text-sm font-medium text-[#4A3525] mb-2">
              Email Address (Optional)
            </label>
            <input
              type="email"
              placeholder="Enter your email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="email"
              className="w-full border border-orange-200 rounded-lg px-4 py-3 outline-none focus:border-[#A65327]"
            />
          </div>

          <div className="text-center text-sm text-gray-400 font-medium">
            OR
          </div>

          <div>
            <label className="block text-sm font-medium text-[#4A3525] mb-2">
              Phone Number (Optional)
            </label>
            <input
              type="tel"
              placeholder="Enter 10-digit phone number"
              value={phone}
              onChange={(e) =>
                setPhone(e.target.value.replace(/\D/g, "").slice(0, 10))
              }
              maxLength={10}
              autoComplete="tel"
              className="w-full border border-orange-200 rounded-lg px-4 py-3 outline-none focus:border-[#A65327]"
            />
          </div>

          <p className="text-xs text-gray-500 -mt-2">
            Enter either your email address or phone number.
          </p>

          <div>
            <label className="block text-sm font-medium text-[#4A3525] mb-2">
              Password
            </label>
            <input
              type="password"
              placeholder="Enter your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              autoComplete="current-password"
              className="w-full border border-orange-200 rounded-lg px-4 py-3 outline-none focus:border-[#A65327]"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-[#A65327] text-white py-3 rounded-lg font-semibold hover:bg-[#80401F] transition disabled:opacity-60"
          >
            {loading ? "Logging in..." : "Login"}
          </button>
        </form>

        <p className="text-center text-sm text-[#806A58] mt-6">
          Don't have an account?{" "}
          <Link
            to="/signup"
            className="text-[#A65327] font-semibold hover:underline"
          >
            Create Account
          </Link>
        </p>

        <p className="text-center mt-5">
          <Link to="/" className="text-sm text-gray-500 hover:text-[#A65327]">
            ← Back to Home
          </Link>
        </p>
      </div>
    </div>
  );
}

export default Login;
