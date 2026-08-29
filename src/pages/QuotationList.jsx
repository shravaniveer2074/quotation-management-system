import { useEffect, useState } from "react";
import { supabase } from "../lib/supabase";
import { useNavigate } from "react-router-dom";

function QuotationList() {
  const navigate = useNavigate();

  const [quotations, setQuotations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");

  // Search and filter
  const [search, setSearch] = useState("");
  const [dateFilter, setDateFilter] = useState("");

  // ================= FETCH QUOTATIONS =================

  const fetchQuotations = async () => {
    setLoading(true);
    setMessage("");

    // Get logged-in user
    const {
      data: { user },
      error: userError,
    } = await supabase.auth.getUser();

    if (userError || !user) {
      navigate("/");
      return;
    }

    // Get user's quotations
    const { data, error } = await supabase
      .from("quotations")
      .select("*")
      .eq("user_id", user.id)
      .order("created_at", {
        ascending: false,
      });

    if (error) {
      console.error(error);
      setMessage(error.message);
    } else {
      setQuotations(data || []);
    }

    setLoading(false);
  };

  // ================= LOAD PAGE =================

  useEffect(() => {
    fetchQuotations();
  }, []);

  // ================= DELETE QUOTATION =================

  const handleDelete = async (id) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this quotation?"
    );

    if (!confirmDelete) {
      return;
    }

    setMessage("");

    const { error } = await supabase
      .from("quotations")
      .delete()
      .eq("id", id);

    if (error) {
      console.error(error);
      setMessage(error.message);
      return;
    }

    // Remove deleted quotation from screen
    setQuotations((currentQuotations) =>
      currentQuotations.filter(
        (quotation) => quotation.id !== id
      )
    );
  };

  // ================= SEARCH & DATE FILTER =================

  const filteredQuotations = quotations.filter(
    (quotation) => {
      const searchText = search
        .toLowerCase()
        .trim();

      const matchesSearch =
        quotation.customer_name
          ?.toLowerCase()
          .includes(searchText) ||
        quotation.company_name
          ?.toLowerCase()
          .includes(searchText) ||
        quotation.quotation_number
          ?.toLowerCase()
          .includes(searchText);

      const matchesDate =
        !dateFilter ||
        quotation.quotation_date === dateFilter;

      return matchesSearch && matchesDate;
    }
  );

  // ================= CLEAR FILTERS =================

  const clearFilters = () => {
    setSearch("");
    setDateFilter("");
  };

  // ================= UI =================

  return (
    <div className="min-h-screen bg-gray-100">

      {/* ================= HEADER ================= */}

      <header className="bg-white shadow-sm">

        <div className="max-w-6xl mx-auto px-6 py-4 flex justify-between items-center">

          <h1 className="text-2xl font-bold text-gray-800">
            My Quotations
          </h1>

          <button
            onClick={() =>
              navigate("/dashboard")
            }
            className="text-blue-600 hover:underline"
          >
            Dashboard
          </button>

        </div>

      </header>

      {/* ================= MAIN ================= */}

      <main className="max-w-6xl mx-auto px-6 py-8">

        {/* ================= PAGE HEADING ================= */}

        <div className="flex flex-col md:flex-row md:justify-between md:items-center gap-4 mb-6">

          <div>

            <h2 className="text-3xl font-bold text-gray-800">
              Quotations
            </h2>

            <p className="text-gray-500 mt-1">
              View and manage your saved quotations.
            </p>

          </div>

          <button
            onClick={() =>
              navigate("/create-quotation")
            }
            className="bg-blue-600 text-white px-5 py-2 rounded-lg hover:bg-blue-700"
          >
            + New Quotation
          </button>

        </div>

        {/* ================= SEARCH & FILTER ================= */}

        <div className="bg-white rounded-xl shadow p-5 mb-6">

          <div className="grid md:grid-cols-3 gap-4">

            {/* Search */}

            <div className="md:col-span-2">

              <label className="block mb-1 font-medium text-gray-700">
                Search Quotations
              </label>

              <input
                type="text"
                value={search}
                onChange={(e) =>
                  setSearch(e.target.value)
                }
                placeholder="Search by customer, company or quotation number..."
                className="w-full border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />

            </div>

            {/* Date Filter */}

            <div>

              <label className="block mb-1 font-medium text-gray-700">
                Filter by Date
              </label>

              <input
                type="date"
                value={dateFilter}
                onChange={(e) =>
                  setDateFilter(e.target.value)
                }
                className="w-full border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />

            </div>

          </div>

          {/* Clear Filters */}

          {(search || dateFilter) && (
            <button
              type="button"
              onClick={clearFilters}
              className="mt-4 text-blue-600 hover:underline"
            >
              Clear Filters
            </button>
          )}

        </div>

        {/* ================= ERROR MESSAGE ================= */}

        {message && (
          <div className="bg-red-50 border border-red-200 text-red-700 rounded-lg p-4 mb-6">
            {message}
          </div>
        )}

        {/* ================= LOADING ================= */}

        {loading && (
          <div className="bg-white rounded-xl shadow p-10 text-center">

            <p className="text-gray-600">
              Loading quotations...
            </p>

          </div>
        )}

        {/* ================= NO QUOTATIONS ================= */}

        {!loading &&
          quotations.length === 0 &&
          !message && (
            <div className="bg-white rounded-xl shadow p-10 text-center">

              <h3 className="text-xl font-semibold text-gray-800">
                No quotations found
              </h3>

              <p className="text-gray-500 mt-2 mb-5">
                You haven't created any quotations yet.
              </p>

              <button
                onClick={() =>
                  navigate("/create-quotation")
                }
                className="bg-blue-600 text-white px-5 py-2 rounded-lg hover:bg-blue-700"
              >
                Create Your First Quotation
              </button>

            </div>
          )}

        {/* ================= NO SEARCH RESULTS ================= */}

        {!loading &&
          quotations.length > 0 &&
          filteredQuotations.length === 0 && (
            <div className="bg-white rounded-xl shadow p-10 text-center">

              <h3 className="text-xl font-semibold text-gray-800">
                No matching quotations
              </h3>

              <p className="text-gray-500 mt-2">
                Try changing your search or date filter.
              </p>

              <button
                onClick={clearFilters}
                className="mt-4 text-blue-600 hover:underline"
              >
                Clear Filters
              </button>

            </div>
          )}

        {/* ================= QUOTATION LIST ================= */}

        {!loading &&
          filteredQuotations.length > 0 && (

            <div className="space-y-4">

              {filteredQuotations.map(
                (quotation) => (

                  <div
                    key={quotation.id}
                    className="bg-white rounded-xl shadow p-6"
                  >

                    {/* Quotation Information */}

                    <div className="flex flex-col md:flex-row md:justify-between md:items-center gap-4">

                      {/* Left */}

                      <div>

                        <h3 className="text-xl font-semibold text-gray-800">
                          {quotation.quotation_number}
                        </h3>

                        <p className="text-gray-700 mt-2">
                          {quotation.customer_name}
                        </p>

                        {quotation.company_name && (
                          <p className="text-gray-500 text-sm mt-1">
                            {quotation.company_name}
                          </p>
                        )}

                        <p className="text-gray-500 text-sm mt-1">
                          Date:{" "}
                          {quotation.quotation_date}
                        </p>

                      </div>

                      {/* Right */}

                      <div className="text-left md:text-right">

                        <p className="text-sm text-gray-500">
                          Total
                        </p>

                        <p className="text-xl font-bold text-gray-800">
                          ₹
                          {Number(
                            quotation.total
                          ).toFixed(2)}
                        </p>

                      </div>

                    </div>

                    {/* ================= BUTTONS ================= */}

                    <div className="border-t mt-5 pt-4 flex justify-end gap-3">

                      {/* View */}

                      <button
                        onClick={() =>
                          navigate(
                            `/quotations/${quotation.id}`
                          )
                        }
                        className="bg-gray-800 text-white px-4 py-2 rounded-lg hover:bg-gray-900"
                      >
                        View
                      </button>

                      {/* Edit */}

                      <button
                        onClick={() =>
                          navigate(
                            `/quotations/${quotation.id}/edit`
                          )
                        }
                        className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700"
                      >
                        Edit
                      </button>

                      {/* Delete */}

                      <button
                        onClick={() =>
                          handleDelete(
                            quotation.id
                          )
                        }
                        className="bg-red-500 text-white px-4 py-2 rounded-lg hover:bg-red-600"
                      >
                        Delete
                      </button>

                    </div>

                  </div>

                )
              )}

            </div>

          )}

      </main>

    </div>
  );
}

export default QuotationList;