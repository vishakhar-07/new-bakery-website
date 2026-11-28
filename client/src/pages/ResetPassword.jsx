
import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import api from "../api";

function ResetPassword() {
  const { token } = useParams();
  const navigate = useNavigate();

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setMessage("");

    if (password.length < 8) {
      setError("Password must be at least 8 characters.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    try {
      setLoading(true);

      const response = await api.post(
        `/auth/reset-password/${token}`,
        { password }
      );

      setMessage(response.data.message);

      setTimeout(() => {
        navigate("/admin/login");
      }, 2000);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to reset password. Please try again."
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
          Reset Password
        </h2>

        <p className="text-gray-500 text-sm mt-2 mb-6">
          Enter your new password below.
        </p>

        {error && (
          <p className="text-red-600 text-sm bg-red-50 p-3 rounded-lg mb-4">
            {error}
          </p>
        )}

        {message && (
          <p className="text-green-700 text-sm bg-green-50 p-3 rounded-lg mb-4">
            {message}
          </p>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block text-sm font-medium text-[#25211E] mb-2">
              New Password
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter new password"
              minLength={8}
              required
              className="w-full border border-gray-300 rounded-lg px-4 py-3 outline-none focus:border-[#806A58]"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-[#25211E] mb-2">
              Confirm Password
            </label>
            <input
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Confirm new password"
              minLength={8}
              required
              className="w-full border border-gray-300 rounded-lg px-4 py-3 outline-none focus:border-[#806A58]"
            />
          </div>

          <button
            type="submit"
            disabled={loading || !!message}
            className="w-full bg-[#964444] text-white py-3 rounded-lg font-semibold hover:bg-[#5F554D] transition disabled:opacity-60"
          >
            {loading ? "Updating..." : "Update Password"}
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

export default ResetPassword;
