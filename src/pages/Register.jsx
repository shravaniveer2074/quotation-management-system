import { useState } from "react";
import { supabase } from "../lib/supabase";
import { useNavigate } from "react-router-dom";

function Register() {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const handleRegister = async (e) => {
    e.preventDefault();

    setMessage("");

    if (password !== confirmPassword) {
      setMessage("Passwords do not match.");
      return;
    }

    if (password.length < 6) {
      setMessage("Password must be at least 6 characters.");
      return;
    }

    setLoading(true);

    const { error } = await supabase.auth.signUp({
      email,
      password,
    });

    setLoading(false);

    if (error) {
      setMessage(error.message);
      return;
    }

    setMessage("Registration successful! You can now login.");

    setTimeout(() => {
      navigate("/");
    }, 1500);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-indigo-900 flex items-center justify-center px-4 py-8">

      {/* Main Container */}
      <div className="w-full max-w-5xl bg-white rounded-3xl shadow-2xl overflow-hidden">

        <div className="grid md:grid-cols-2">

          {/* =====================================================
              LEFT SIDE - BRANDING
          ====================================================== */}

          <div className="hidden md:flex bg-gradient-to-br from-blue-600 to-indigo-700 text-white p-10 flex-col justify-between">

            <div>

              {/* Logo */}
              <div className="flex items-center gap-3 mb-10">

                <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center text-2xl">
                  📄
                </div>

                <div>
                  <h2 className="text-xl font-bold">
                    QuoteFlow
                  </h2>

                  <p className="text-blue-100 text-sm">
                    Quotation Management
                  </p>
                </div>

              </div>

              {/* Heading */}
              <h1 className="text-4xl font-bold leading-tight">
                Start managing
                <br />
                your quotations.
              </h1>

              <p className="text-blue-100 mt-5 leading-relaxed">
                Create an account and manage professional
                quotations for your customers from one place.
              </p>

            </div>

            {/* Features */}
            <div className="space-y-4">

              <div className="flex items-center gap-3">

                <div className="w-9 h-9 bg-white/20 rounded-lg flex items-center justify-center">
                  ✓
                </div>

                <span className="text-blue-50">
                  Simple quotation management
                </span>

              </div>

              <div className="flex items-center gap-3">

                <div className="w-9 h-9 bg-white/20 rounded-lg flex items-center justify-center">
                  ✓
                </div>

                <span className="text-blue-50">
                  Automatic GST calculations
                </span>

              </div>

              <div className="flex items-center gap-3">

                <div className="w-9 h-9 bg-white/20 rounded-lg flex items-center justify-center">
                  ✓
                </div>

                <span className="text-blue-50">
                  Secure account authentication
                </span>

              </div>

            </div>

          </div>


          {/* =====================================================
              RIGHT SIDE - REGISTER
          ====================================================== */}

          <div className="p-8 sm:p-10 md:p-12">

            {/* Mobile Logo */}

            <div className="md:hidden flex items-center justify-center gap-3 mb-8">

              <div className="w-11 h-11 bg-blue-600 text-white rounded-xl flex items-center justify-center text-xl">
                📄
              </div>

              <div>
                <h2 className="text-xl font-bold text-gray-800">
                  QuoteFlow
                </h2>

                <p className="text-xs text-gray-500">
                  Quotation Management
                </p>
              </div>

            </div>


            {/* Heading */}

            <div className="mb-8">

              <h1 className="text-3xl font-bold text-gray-800">
                Create your account
              </h1>

              <p className="text-gray-500 mt-2">
                Register to start creating quotations.
              </p>

            </div>


            {/* Register Form */}

            <form onSubmit={handleRegister} className="space-y-5">

              {/* Email */}

              <div>

                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Email Address
                </label>

                <div className="relative">

                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
                    ✉
                  </span>

                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    required
                    className="w-full border border-gray-300 rounded-xl pl-10 pr-4 py-3 text-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition"
                  />

                </div>

              </div>


              {/* Password */}

              <div>

                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Password
                </label>

                <div className="relative">

                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
                    🔒
                  </span>

                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="At least 6 characters"
                    required
                    minLength={6}
                    className="w-full border border-gray-300 rounded-xl pl-10 pr-4 py-3 text-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition"
                  />

                </div>

              </div>


              {/* Confirm Password */}

              <div>

                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Confirm Password
                </label>

                <div className="relative">

                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
                    🔒
                  </span>

                  <input
                    type="password"
                    value={confirmPassword}
                    onChange={(e) =>
                      setConfirmPassword(e.target.value)
                    }
                    placeholder="Re-enter your password"
                    required
                    minLength={6}
                    className="w-full border border-gray-300 rounded-xl pl-10 pr-4 py-3 text-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition"
                  />

                </div>

              </div>


              {/* Message */}

              {message && (

                <div
                  className={`rounded-xl px-4 py-3 text-sm border ${
                    message.includes("successful")
                      ? "bg-green-50 border-green-200 text-green-700"
                      : "bg-red-50 border-red-200 text-red-700"
                  }`}
                >
                  {message}
                </div>

              )}


              {/* Register Button */}

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-blue-600 text-white py-3 rounded-xl font-semibold hover:bg-blue-700 active:bg-blue-800 transition duration-200 shadow-md disabled:opacity-60 disabled:cursor-not-allowed"
              >
                {loading
                  ? "Creating account..."
                  : "Create Account"}
              </button>

            </form>


            {/* Login */}

            <div className="mt-8 text-center">

              <p className="text-gray-500 text-sm">
                Already have an account?
              </p>

              <button
                type="button"
                onClick={() => navigate("/")}
                className="mt-2 text-blue-600 font-semibold hover:text-blue-700 hover:underline"
              >
                Sign in to your account
              </button>

            </div>


            {/* Footer */}

            <div className="mt-10 pt-6 border-t text-center">

              <p className="text-xs text-gray-400">
                Secure quotation management system
              </p>

            </div>

          </div>

        </div>

      </div>

    </div>
  );
}

export default Register;