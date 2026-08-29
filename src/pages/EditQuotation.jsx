import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { supabase } from "../lib/supabase";

function EditQuotation() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const [quotation, setQuotation] = useState({
    customer_name: "",
    company_name: "",
    email: "",
    phone: "",
    quotation_date: "",
    valid_until: "",
  });

  const [items, setItems] = useState([]);

  // GST is fixed at 18%
  const GST_RATE = 18;

  // =====================================================
  // FETCH QUOTATION
  // =====================================================

  useEffect(() => {
    fetchQuotation();
  }, [id]);

  const fetchQuotation = async () => {
    setLoading(true);
    setError("");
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

    // Get quotation
    const { data: quotationData, error: quotationError } =
      await supabase
        .from("quotations")
        .select("*")
        .eq("id", id)
        .eq("user_id", user.id)
        .single();

    if (quotationError) {
      console.error(quotationError);

      setError("Unable to load quotation.");
      setLoading(false);

      return;
    }

    // Get quotation items
    const { data: itemsData, error: itemsError } =
      await supabase
        .from("quotation_items")
        .select("*")
        .eq("quotation_id", id);

    if (itemsError) {
      console.error(itemsError);

      setError("Unable to load quotation items.");
      setLoading(false);

      return;
    }

    // Set quotation data
    setQuotation({
      customer_name: quotationData.customer_name || "",
      company_name: quotationData.company_name || "",
      email: quotationData.email || "",
      phone: quotationData.phone || "",
      quotation_date: quotationData.quotation_date || "",
      valid_until: quotationData.valid_until || "",
    });

    // Set items
    setItems(
      (itemsData || []).map((item) => ({
        id: item.id,
        product_name: item.product_name || "",
        quantity: Number(item.quantity) || 1,
        unit_price: Number(item.unit_price) || 0,
        discount: Number(item.discount) || 0,
        amount: Number(item.amount) || 0,
      }))
    );

    setLoading(false);
  };

  // =====================================================
  // CUSTOMER INPUT
  // =====================================================

  const handleQuotationChange = (e) => {
    const { name, value } = e.target;

    setQuotation((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  // =====================================================
  // ITEM INPUT
  // =====================================================

  const handleItemChange = (index, field, value) => {
    const updatedItems = [...items];

    if (
      field === "quantity" ||
      field === "unit_price" ||
      field === "discount"
    ) {
      value = value === "" ? "" : Number(value);
    }

    updatedItems[index][field] = value;

    // Calculate amount
    const quantity =
      Number(updatedItems[index].quantity) || 0;

    const unitPrice =
      Number(updatedItems[index].unit_price) || 0;

    const discount =
      Number(updatedItems[index].discount) || 0;

    const grossAmount = quantity * unitPrice;

    const discountAmount =
      grossAmount * (discount / 100);

    updatedItems[index].amount =
      grossAmount - discountAmount;

    setItems(updatedItems);
  };

  // =====================================================
  // ADD ITEM
  // =====================================================

  const addItem = () => {
    setItems([
      ...items,
      {
        id: null,
        product_name: "",
        quantity: 1,
        unit_price: 0,
        discount: 0,
        amount: 0,
      },
    ]);
  };

  // =====================================================
  // REMOVE ITEM
  // =====================================================

  const removeItem = (index) => {
    if (items.length === 1) {
      setError(
        "At least one product or service is required."
      );
      return;
    }

    const updatedItems = items.filter(
      (_, itemIndex) => itemIndex !== index
    );

    setItems(updatedItems);
    setError("");
  };

  // =====================================================
  // CALCULATIONS
  // =====================================================

  const subtotal = items.reduce(
    (total, item) =>
      total + (Number(item.amount) || 0),
    0
  );

  const gst =
    subtotal * (GST_RATE / 100);

  const grandTotal =
    subtotal + gst;

  // =====================================================
  // VALIDATION
  // =====================================================

  const validateForm = () => {
    setError("");

    // Customer name
    if (!quotation.customer_name.trim()) {
      setError("Customer name is required.");
      return false;
    }

    // Email
    if (!quotation.email.trim()) {
      setError("Email is required.");
      return false;
    }

    const emailRegex =
      /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailRegex.test(quotation.email.trim())) {
      setError(
        "Please enter a valid email address."
      );
      return false;
    }

    // Phone
    if (!quotation.phone.trim()) {
      setError("Phone number is required.");
      return false;
    }

    const phoneRegex = /^[6-9]\d{9}$/;

    if (!phoneRegex.test(quotation.phone.trim())) {
      setError(
        "Please enter a valid 10-digit Indian mobile number."
      );
      return false;
    }

    // Quotation date
    if (!quotation.quotation_date) {
      setError(
        "Quotation date is required."
      );
      return false;
    }

    // Valid until
    if (!quotation.valid_until) {
      setError(
        "Valid until date is required."
      );
      return false;
    }

    // Date validation
    if (
      quotation.valid_until <
      quotation.quotation_date
    ) {
      setError(
        "Valid until date cannot be before quotation date."
      );
      return false;
    }

    // Items
    if (items.length === 0) {
      setError(
        "At least one product or service is required."
      );
      return false;
    }

    // Validate every item
    for (let i = 0; i < items.length; i++) {
      const item = items[i];

      // Product name
      if (!item.product_name.trim()) {
        setError(
          `Product / Service name is required for item ${
            i + 1
          }.`
        );
        return false;
      }

      // Quantity
      if (
        item.quantity === "" ||
        Number(item.quantity) <= 0
      ) {
        setError(
          `Quantity must be greater than 0 for item ${
            i + 1
          }.`
        );
        return false;
      }

      // Unit price
      if (
        item.unit_price === "" ||
        Number(item.unit_price) < 0
      ) {
        setError(
          `Unit price cannot be negative for item ${
            i + 1
          }.`
        );
        return false;
      }

      // Discount
      if (
        item.discount === "" ||
        Number(item.discount) < 0 ||
        Number(item.discount) > 100
      ) {
        setError(
          `Discount must be between 0% and 100% for item ${
            i + 1
          }.`
        );
        return false;
      }
    }

    return true;
  };

  // =====================================================
  // UPDATE QUOTATION
  // =====================================================

  const handleUpdate = async (e) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    setSaving(true);
    setError("");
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

    // ---------------------------------------------------
    // UPDATE QUOTATION
    // ---------------------------------------------------

    const { error: quotationError } =
      await supabase
        .from("quotations")
        .update({
          customer_name:
            quotation.customer_name.trim(),

          company_name:
            quotation.company_name.trim(),

          email:
            quotation.email.trim(),

          phone:
            quotation.phone.trim(),

          quotation_date:
            quotation.quotation_date,

          valid_until:
            quotation.valid_until,

          subtotal: Number(
            subtotal.toFixed(2)
          ),

          gst: Number(
            gst.toFixed(2)
          ),

          total: Number(
            grandTotal.toFixed(2)
          ),
        })
        .eq("id", id)
        .eq("user_id", user.id);

    if (quotationError) {
      console.error(quotationError);

      setError(
        "Unable to update quotation. " +
          quotationError.message
      );

      setSaving(false);

      return;
    }

    // ---------------------------------------------------
    // DELETE OLD ITEMS
    // ---------------------------------------------------

    const { error: deleteItemsError } =
      await supabase
        .from("quotation_items")
        .delete()
        .eq("quotation_id", id);

    if (deleteItemsError) {
      console.error(deleteItemsError);

      setError(
        "Quotation updated, but old items could not be removed."
      );

      setSaving(false);

      return;
    }

    // ---------------------------------------------------
    // INSERT UPDATED ITEMS
    // ---------------------------------------------------

    const itemsToInsert = items.map(
      (item) => ({
        quotation_id: id,

        product_name:
          item.product_name.trim(),

        quantity:
          Number(item.quantity),

        unit_price:
          Number(item.unit_price),

        discount:
          Number(item.discount),

        amount:
          Number(item.amount.toFixed(2)),
      })
    );

    const { error: insertItemsError } =
      await supabase
        .from("quotation_items")
        .insert(itemsToInsert);

    if (insertItemsError) {
      console.error(insertItemsError);

      setError(
        "Quotation updated, but new items could not be saved. " +
          insertItemsError.message
      );

      setSaving(false);

      return;
    }

    // ---------------------------------------------------
    // SUCCESS
    // ---------------------------------------------------

    setSaving(false);

    setMessage(
      "Quotation updated successfully!"
    );

    // Go to quotation after 1 second
    setTimeout(() => {
      navigate(`/quotations/${id}`);
    }, 1000);
  };

  // =====================================================
  // LOADING SCREEN
  // =====================================================

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-100">

        <p className="text-gray-600 text-lg">
          Loading quotation...
        </p>

      </div>
    );
  }

  // =====================================================
  // MAIN UI
  // =====================================================

  return (
    <div className="min-h-screen bg-gray-100 py-8 px-4">

      <div className="max-w-6xl mx-auto">

        {/* HEADER */}

        <div className="mb-6">

          <button
            type="button"
            onClick={() =>
              navigate(`/quotations/${id}`)
            }
            className="text-blue-600 hover:underline mb-3"
          >
            ← Back to Quotation
          </button>

          <h1 className="text-3xl font-bold text-gray-800">
            Edit Quotation
          </h1>

        </div>

        {/* SUCCESS MESSAGE */}

        {message && (
          <div className="bg-green-50 border border-green-200 text-green-700 rounded-lg p-4 mb-6">
            {message}
          </div>
        )}

        {/* ERROR MESSAGE */}

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 rounded-lg p-4 mb-6">
            {error}
          </div>
        )}

        <form onSubmit={handleUpdate}>

          {/* =================================================
              CUSTOMER DETAILS
          ================================================= */}

          <div className="bg-white rounded-xl shadow p-6 mb-6">

            <h2 className="text-xl font-semibold text-gray-800 mb-5">
              Customer Details
            </h2>

            <div className="grid md:grid-cols-2 gap-5">

              {/* Customer Name */}

              <div>
                <label className="block mb-1 font-medium text-gray-700">
                  Customer Name *
                </label>

                <input
                  type="text"
                  name="customer_name"
                  value={quotation.customer_name}
                  onChange={handleQuotationChange}
                  placeholder="Enter customer name"
                  className="w-full border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>

              {/* Company */}

              <div>
                <label className="block mb-1 font-medium text-gray-700">
                  Company Name
                </label>

                <input
                  type="text"
                  name="company_name"
                  value={quotation.company_name}
                  onChange={handleQuotationChange}
                  placeholder="Enter company name"
                  className="w-full border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              {/* Email */}

              <div>
                <label className="block mb-1 font-medium text-gray-700">
                  Email *
                </label>

                <input
                  type="email"
                  name="email"
                  value={quotation.email}
                  onChange={handleQuotationChange}
                  placeholder="Enter email"
                  className="w-full border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>

              {/* Phone */}

              <div>
                <label className="block mb-1 font-medium text-gray-700">
                  Phone *
                </label>

                <input
                  type="tel"
                  name="phone"
                  value={quotation.phone}
                  onChange={(e) => {
                    const value =
                      e.target.value.replace(
                        /\D/g,
                        ""
                      );

                    setQuotation({
                      ...quotation,
                      phone: value.slice(0, 10),
                    });
                  }}
                  maxLength={10}
                  placeholder="10-digit mobile number"
                  className="w-full border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                />

                <p className="text-xs text-gray-500 mt-1">
                  Enter a valid 10-digit Indian mobile number.
                </p>
              </div>

              {/* Quotation Date */}

              <div>
                <label className="block mb-1 font-medium text-gray-700">
                  Quotation Date *
                </label>

                <input
                  type="date"
                  name="quotation_date"
                  value={quotation.quotation_date}
                  onChange={handleQuotationChange}
                  className="w-full border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>

              {/* Valid Until */}

              <div>
                <label className="block mb-1 font-medium text-gray-700">
                  Valid Until *
                </label>

                <input
                  type="date"
                  name="valid_until"
                  value={quotation.valid_until}
                  onChange={handleQuotationChange}
                  className="w-full border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>

            </div>

          </div>

          {/* =================================================
              PRODUCTS / SERVICES
          ================================================= */}

          <div className="bg-white rounded-xl shadow p-6 mb-6">

            <div className="flex flex-col md:flex-row md:justify-between md:items-center gap-3 mb-5">

              <h2 className="text-xl font-semibold text-gray-800">
                Products / Services
              </h2>

              <button
                type="button"
                onClick={addItem}
                className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700"
              >
                + Add Product
              </button>

            </div>

            <div className="overflow-x-auto">

              <table className="w-full border-collapse">

                <thead>

                  <tr className="bg-gray-100">

                    <th className="border px-3 py-3 text-left">
                      Product / Service
                    </th>

                    <th className="border px-3 py-3 text-center">
                      Quantity
                    </th>

                    <th className="border px-3 py-3 text-right">
                      Unit Price
                    </th>

                    <th className="border px-3 py-3 text-right">
                      Discount %
                    </th>

                    <th className="border px-3 py-3 text-right">
                      Amount
                    </th>

                    <th className="border px-3 py-3 text-center">
                      Action
                    </th>

                  </tr>

                </thead>

                <tbody>

                  {items.map(
                    (item, index) => (

                      <tr key={index}>

                        {/* Product */}

                        <td className="border px-3 py-3">

                          <input
                            type="text"
                            value={item.product_name}
                            onChange={(e) =>
                              handleItemChange(
                                index,
                                "product_name",
                                e.target.value
                              )
                            }
                            placeholder="Product / Service"
                            className="w-full border rounded px-2 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                          />

                        </td>

                        {/* Quantity */}

                        <td className="border px-3 py-3">

                          <input
                            type="number"
                            min="1"
                            value={item.quantity}
                            onChange={(e) =>
                              handleItemChange(
                                index,
                                "quantity",
                                e.target.value
                              )
                            }
                            className="w-24 border rounded px-2 py-2"
                          />

                        </td>

                        {/* Unit Price */}

                        <td className="border px-3 py-3">

                          <input
                            type="number"
                            min="0"
                            step="0.01"
                            value={item.unit_price}
                            onChange={(e) =>
                              handleItemChange(
                                index,
                                "unit_price",
                                e.target.value
                              )
                            }
                            className="w-28 border rounded px-2 py-2"
                          />

                        </td>

                        {/* Discount */}

                        <td className="border px-3 py-3">

                          <input
                            type="number"
                            min="0"
                            max="100"
                            step="0.01"
                            value={item.discount}
                            onChange={(e) =>
                              handleItemChange(
                                index,
                                "discount",
                                e.target.value
                              )
                            }
                            className="w-24 border rounded px-2 py-2"
                          />

                        </td>

                        {/* Amount */}

                        <td className="border px-3 py-3 text-right font-medium whitespace-nowrap">

                          ₹
                          {Number(
                            item.amount
                          ).toFixed(2)}

                        </td>

                        {/* Remove */}

                        <td className="border px-3 py-3 text-center">

                          <button
                            type="button"
                            onClick={() =>
                              removeItem(index)
                            }
                            className="text-red-600 hover:underline"
                          >
                            Remove
                          </button>

                        </td>

                      </tr>

                    )
                  )}

                </tbody>

              </table>

            </div>

          </div>

          {/* =================================================
              SUMMARY
          ================================================= */}

          <div className="bg-white rounded-xl shadow p-6 mb-6">

            <h2 className="text-xl font-semibold text-gray-800 mb-5">
              Summary
            </h2>

            <div className="max-w-md ml-auto">

              {/* Subtotal */}

              <div className="flex justify-between py-2 text-gray-700">

                <span>
                  Subtotal
                </span>

                <span>
                  ₹{subtotal.toFixed(2)}
                </span>

              </div>

              {/* GST */}

              <div className="flex justify-between py-2 text-gray-700">

                <span>
                  GST ({GST_RATE}%)
                </span>

                <span>
                  ₹{gst.toFixed(2)}
                </span>

              </div>

              {/* Grand Total */}

              <div className="border-t mt-2 pt-3 flex justify-between text-xl font-bold text-gray-800">

                <span>
                  Grand Total
                </span>

                <span>
                  ₹{grandTotal.toFixed(2)}
                </span>

              </div>

            </div>

          </div>

          {/* =================================================
              BUTTONS
          ================================================= */}

          <div className="flex flex-col sm:flex-row justify-end gap-3">

            <button
              type="button"
              onClick={() =>
                navigate(`/quotations/${id}`)
              }
              className="bg-gray-200 text-gray-800 px-6 py-3 rounded-lg hover:bg-gray-300"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={saving}
              className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 disabled:opacity-50"
            >
              {saving
                ? "Saving Changes..."
                : "Save Changes"}
            </button>

          </div>

        </form>

      </div>

    </div>
  );
}

export default EditQuotation;