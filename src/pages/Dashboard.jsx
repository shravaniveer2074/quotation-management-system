import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "../lib/supabase";

function Dashboard() {
  const navigate = useNavigate();

  const [user, setUser] = useState(null);
  const [quotationCount, setQuotationCount] = useState(0);
  const [totalValue, setTotalValue] = useState(0);
  const [loading, setLoading] = useState(true);

  // =====================================================
  // LOAD DASHBOARD
  // =====================================================

  useEffect(() => {
    loadDashboard();
  }, []);

  const loadDashboard = async () => {
    setLoading(true);

    const {
      data: { user },
      error: userError,
    } = await supabase.auth.getUser();

    if (userError || !user) {
      navigate("/");
      return;
    }

    setUser(user);

    const { data, error } = await supabase
      .from("quotations")
      .select("total")
      .eq("user_id", user.id);

    if (!error && data) {
      setQuotationCount(data.length);

      const total = data.reduce(
        (sum, quotation) =>
          sum + (Number(quotation.total) || 0),
        0
      );

      setTotalValue(total);
    }

    setLoading(false);
  };

  // =====================================================
  // LOGOUT
  // =====================================================

  const handleLogout = async () => {
    const { error } = await supabase.auth.signOut();

    if (error) {
      console.error("Logout error:", error);
      return;
    }

    navigate("/");
  };

  // =====================================================
  // LOADING
  // =====================================================

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="text-center">

          <div className="w-12 h-12 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin mx-auto"></div>

          <p className="text-gray-600 mt-4 font-medium">
            Loading dashboard...
          </p>

        </div>
      </div>
    );
  }

  // =====================================================
  // DASHBOARD
  // =====================================================

  return (
    <div className="min-h-screen bg-slate-50">

      {/* =================================================
          HEADER
      ================================================= */}

      <header className="bg-white border-b border-gray-200">

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

          <div className="h-20 flex items-center justify-between">

            {/* Brand */}

            <div
              className="flex items-center gap-3 cursor-pointer"
              onClick={() => navigate("/dashboard")}
            >

              <div className="w-11 h-11 bg-blue-600 text-white rounded-xl flex items-center justify-center text-xl shadow-sm">
                📄
              </div>

              <div>

                <h1 className="text-lg md:text-xl font-bold text-gray-800">
                  QuoteFlow
                </h1>

                <p className="text-xs text-gray-500 hidden sm:block">
                  Quotation Management System
                </p>

              </div>

            </div>


            {/* User + Logout */}

            <div className="flex items-center gap-3">

              <div className="hidden sm:block text-right">

                <p className="text-sm font-semibold text-gray-700">
                  Welcome
                </p>

                <p className="text-xs text-gray-500">
                  {user?.email}
                </p>

              </div>

              <button
                onClick={handleLogout}
                className="border border-red-200 text-red-600 px-4 py-2 rounded-xl font-medium hover:bg-red-50 transition"
              >
                Logout
              </button>

            </div>

          </div>

        </div>

      </header>


      {/* =================================================
          MAIN
      ================================================= */}

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">


        {/* =================================================
            WELCOME BANNER
        ================================================= */}

        <section className="bg-gradient-to-r from-blue-600 to-indigo-700 rounded-2xl p-6 md:p-8 text-white shadow-lg mb-8">

          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6">

            <div>

              <p className="text-blue-100 text-sm font-medium mb-2">
                Dashboard
              </p>

              <h2 className="text-2xl md:text-3xl font-bold">
                Welcome back! 👋
              </h2>

              <p className="text-blue-100 mt-2">
                Manage your customer quotations quickly and
                efficiently.
              </p>

            </div>

            <button
              onClick={() => navigate("/create-quotation")}
              className="bg-white text-blue-700 px-5 py-3 rounded-xl font-semibold hover:bg-blue-50 transition shadow-sm"
            >
              + New Quotation
            </button>

          </div>

        </section>


        {/* =================================================
            STATISTICS
        ================================================= */}

        <section className="grid sm:grid-cols-2 gap-5 mb-8">


          {/* Total Quotations */}

          <div className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm hover:shadow-md transition">

            <div className="flex items-center justify-between">

              <div>

                <p className="text-gray-500 text-sm font-medium">
                  Total Quotations
                </p>

                <p className="text-3xl font-bold text-gray-800 mt-2">
                  {quotationCount}
                </p>

                <p className="text-sm text-gray-400 mt-1">
                  Quotations created
                </p>

              </div>

              <div className="w-14 h-14 bg-blue-50 text-blue-600 rounded-2xl flex items-center justify-center text-2xl">
                📄
              </div>

            </div>

          </div>


          {/* Total Value */}

          <div className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm hover:shadow-md transition">

            <div className="flex items-center justify-between">

              <div>

                <p className="text-gray-500 text-sm font-medium">
                  Total Quotation Value
                </p>

                <p className="text-3xl font-bold text-gray-800 mt-2">
                  ₹{totalValue.toFixed(2)}
                </p>

                <p className="text-sm text-gray-400 mt-1">
                  Combined quotation value
                </p>

              </div>

              <div className="w-14 h-14 bg-green-50 text-green-600 rounded-2xl flex items-center justify-center text-2xl">
                ₹
              </div>

            </div>

          </div>

        </section>


        {/* =================================================
            QUICK ACTIONS
        ================================================= */}

        <div className="mb-5">

          <h2 className="text-xl font-bold text-gray-800">
            Quick Actions
          </h2>

          <p className="text-gray-500 text-sm mt-1">
            Manage your quotations from here.
          </p>

        </div>


        <section className="grid md:grid-cols-2 gap-6">


          {/* =================================================
              CREATE QUOTATION
          ================================================= */}

          <div className="group bg-white border border-gray-200 rounded-2xl p-7 shadow-sm hover:shadow-lg hover:-translate-y-1 transition duration-200">

            <div className="w-14 h-14 bg-blue-50 text-blue-600 rounded-2xl flex items-center justify-center text-2xl mb-5">
              +
            </div>

            <h3 className="text-xl font-bold text-gray-800">
              Create New Quotation
            </h3>

            <p className="text-gray-500 mt-2 leading-relaxed">
              Create a professional quotation for your customer
              with products, discounts and GST calculations.
            </p>

            <button
              onClick={() => navigate("/create-quotation")}
              className="mt-6 w-full bg-blue-600 text-white py-3 rounded-xl font-semibold hover:bg-blue-700 transition"
            >
              Create Quotation
            </button>

          </div>


          {/* =================================================
              VIEW QUOTATIONS
          ================================================= */}

          <div className="group bg-white border border-gray-200 rounded-2xl p-7 shadow-sm hover:shadow-lg hover:-translate-y-1 transition duration-200">

            <div className="w-14 h-14 bg-slate-100 text-slate-700 rounded-2xl flex items-center justify-center text-2xl mb-5">
              ☰
            </div>

            <h3 className="text-xl font-bold text-gray-800">
              My Quotations
            </h3>

            <p className="text-gray-500 mt-2 leading-relaxed">
              View, search, edit and delete your previously
              saved customer quotations.
            </p>

            <button
              onClick={() => navigate("/quotations")}
              className="mt-6 w-full bg-slate-800 text-white py-3 rounded-xl font-semibold hover:bg-slate-900 transition"
            >
              View Quotations
            </button>

          </div>

        </section>


        {/* =================================================
            INFORMATION SECTION
        ================================================= */}

        <section className="mt-8 bg-white border border-gray-200 rounded-2xl p-6">

          <div className="flex items-start gap-4">

            <div className="w-10 h-10 bg-blue-50 text-blue-600 rounded-xl flex items-center justify-center flex-shrink-0">
              ✓
            </div>

            <div>

              <h3 className="font-semibold text-gray-800">
                Everything in one place
              </h3>

              <p className="text-sm text-gray-500 mt-1 leading-relaxed">
                Create quotations, automatically calculate
                discounts and GST, save them securely and
                access your quotation history whenever you need.
              </p>

            </div>

          </div>

        </section>

      </main>


      {/* =================================================
          FOOTER
      ================================================= */}

      <footer className="border-t border-gray-200 bg-white mt-10">

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 text-center">

          <p className="text-sm text-gray-400">
            © {new Date().getFullYear()} QuoteFlow · Quotation Management System
          </p>

        </div>

      </footer>

    </div>
  );
}

export default Dashboard;