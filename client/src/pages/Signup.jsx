
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../api";

function Signup() {
  const navigate = useNavigate();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");

    if (phone.length !== 10) {
      setError("Please enter a valid 10-digit phone number.");
      return;
    }

    if (password.length < 8) {
      setError("Password must contain at least 8 characters.");
      return;
    }

    try {
      setLoading(true);

      const response = await api.post("/auth/register", {
        name: name.trim(),
        email: email.trim().toLowerCase(),
        phone: phone.trim(),
        password,
      });

      const { token, user } = response.data;

      if (!token || !user || user.role !== "customer") {
        throw new Error("Invalid customer account response.");
      }

      localStorage.setItem("customerToken", token);
      localStorage.setItem("customerUser", JSON.stringify(user));

      window.dispatchEvent(new Event("customer-auth-changed"));

      navigate("/my-orders", { replace: true });
    } catch (err) {
      setError(
        err.response?.data?.message ||
          err.message ||
          "Account could not be created. Please try again."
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
            Create Account
          </h1>
          <p className="text-[#806A58] mt-2 text-sm">
            Sign up to track your bakery orders and invoices.
          </p>
        </div>

        {error && (
          <p className="text-red-600 text-sm bg-red-50 p-3 rounded-lg mb-5">
            {error}
          </p>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-[#4A3525] mb-2">
              Full Name
            </label>
            <input
              type="text"
              placeholder="Enter your name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              minLength={2}
              maxLength={50}
              autoComplete="name"
              className="w-full border border-orange-200 rounded-lg px-4 py-3 outline-none focus:border-[#A65327]"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-[#4A3525] mb-2">
              Email Address
            </label>
            <input
              type="email"
              placeholder="Enter your email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              autoComplete="email"
              className="w-full border border-orange-200 rounded-lg px-4 py-3 outline-none focus:border-[#A65327]"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-[#4A3525] mb-2">
              Phone Number
            </label>
            <input
              type="tel"
              placeholder="Enter 10-digit phone number"
              value={phone}
              onChange={(e) =>
                setPhone(e.target.value.replace(/\D/g, "").slice(0, 10))
              }
              required
              minLength={10}
              maxLength={10}
              pattern="[0-9]{10}"
              autoComplete="tel"
              className="w-full border border-orange-200 rounded-lg px-4 py-3 outline-none focus:border-[#A65327]"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-[#4A3525] mb-2">
              Password
            </label>
            <input
              type="password"
              placeholder="Create a password (minimum 8 characters)"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              minLength={8}
              maxLength={128}
              autoComplete="new-password"
              className="w-full border border-orange-200 rounded-lg px-4 py-3 outline-none focus:border-[#A65327]"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-[#A65327] text-white py-3 rounded-lg font-semibold hover:bg-[#80401F] transition disabled:opacity-60"
          >
            {loading ? "Creating Account..." : "Create Account"}
          </button>
        </form>

        <p className="text-center text-sm text-[#806A58] mt-6">
          Already have an account?{" "}
          <Link
            to="/login"
            className="text-[#A65327] font-semibold hover:underline"
          >
            Login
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

export default Signup;
