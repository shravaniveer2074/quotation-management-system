import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "../lib/supabase";

function Login() {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();

    setMessage("");
    setLoading(true);

    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    setLoading(false);

    if (error) {
      setMessage(error.message);
      return;
    }

    navigate("/dashboard");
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

              {/* Main Text */}
              <h1 className="text-4xl font-bold leading-tight">
                Create professional
                <br />
                quotations with ease.
              </h1>

              <p className="text-blue-100 mt-5 leading-relaxed">
                Create, manage and track your customer quotations
                from one simple platform.
              </p>

            </div>

            {/* Features */}

            <div className="space-y-4">

              <div className="flex items-center gap-3">
                <div className="w-9 h-9 bg-white/20 rounded-lg flex items-center justify-center">
                  ✓
                </div>

                <span className="text-blue-50">
                  Easy quotation creation
                </span>
              </div>

              <div className="flex items-center gap-3">
                <div className="w-9 h-9 bg-white/20 rounded-lg flex items-center justify-center">
                  ✓
                </div>

                <span className="text-blue-50">
                  Automatic calculations
                </span>
              </div>

              <div className="flex items-center gap-3">
                <div className="w-9 h-9 bg-white/20 rounded-lg flex items-center justify-center">
                  ✓
                </div>

                <span className="text-blue-50">
                  Secure cloud storage
                </span>
              </div>

            </div>

          </div>


          {/* =====================================================
              RIGHT SIDE - LOGIN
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
                Welcome back
              </h1>

              <p className="text-gray-500 mt-2">
                Sign in to manage your quotations.
              </p>

            </div>


            {/* Login Form */}

            <form onSubmit={handleLogin} className="space-y-5">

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
                    placeholder="Enter your password"
                    required
                    className="w-full border border-gray-300 rounded-xl pl-10 pr-4 py-3 text-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition"
                  />

                </div>

              </div>


              {/* Error Message */}

              {message && (

                <div className="bg-red-50 border border-red-200 text-red-700 rounded-xl px-4 py-3 text-sm">

                  {message}

                </div>

              )}


              {/* Login Button */}

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-blue-600 text-white py-3 rounded-xl font-semibold hover:bg-blue-700 active:bg-blue-800 transition duration-200 shadow-md disabled:opacity-60 disabled:cursor-not-allowed"
              >
                {loading ? "Signing in..." : "Sign In"}
              </button>

            </form>


            {/* Register */}

            <div className="mt-8 text-center">

              <p className="text-gray-500 text-sm">
                Don't have an account?
              </p>

              <button
                type="button"
                onClick={() => navigate("/register")}
                className="mt-2 text-blue-600 font-semibold hover:text-blue-700 hover:underline"
              >
                Create an account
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

export default Login;