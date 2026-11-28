
import { useState } from "react";
import { Link } from "react-router-dom";
import api from "../api";

function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setError("");
      setMessage("");
      setLoading(true);

      const response = await api.post("/auth/forgot-password", {
        email,
      });

      setMessage(response.data.message);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Something went wrong. Please try again."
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

        <h2 className="text-2xl font-semibold text-[#25211E]">
          Forgot Password?
        </h2>

        <p className="text-gray-500 text-sm mt-2 mb-6">
          Enter your registered admin email address.
          We will send you a password reset link.
        </p>

        {message && (
          <p className="text-green-700 text-sm bg-green-50 p-3 rounded-lg mb-4">
            {message}
          </p>
        )}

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
              placeholder="Enter your registered email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="w-full border border-gray-300 rounded-lg px-4 py-3 outline-none focus:border-[#806A58]"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-[#964444] text-white py-3 rounded-lg font-semibold hover:bg-[#5F554D] transition disabled:opacity-60"
          >
            {loading ? "Sending..." : "Send Reset Link"}
          </button>
        </form>

        <div className="text-center mt-6">
          <Link
            to="/admin/login"
            className="text-sm text-[#964444] font-medium hover:underline"
          >
            Back to Login
          </Link>
        </div>
      </div>
    </div>
  );
}

export default ForgotPassword;
