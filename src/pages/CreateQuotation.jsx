import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "../lib/supabase";

function CreateQuotation() {
  const navigate = useNavigate();

  const [customer, setCustomer] = useState({
    customerName: "",
    companyName: "",
    email: "",
    phone: "",
    quotationDate: new Date().toISOString().split("T")[0],
    validUntil: "",
  });

  const [items, setItems] = useState([
    {
      productName: "",
      quantity: 1,
      unitPrice: 0,
      discount: 0,
    },
  ]);

  const [gstRate, setGstRate] = useState(18);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  // Generate quotation number
  const generateQuotationNumber = () => {
    return `QT-${Date.now()}`;
  };

  // Customer input
  const handleCustomerChange = (e) => {
    const { name, value } = e.target;

    // Phone: allow only numbers and maximum 10 digits
    if (name === "phone") {
      const onlyNumbers = value.replace(/\D/g, "");

      if (onlyNumbers.length <= 10) {
        setCustomer({
          ...customer,
          phone: onlyNumbers,
        });
      }

      return;
    }

    setCustomer({
      ...customer,
      [name]: value,
    });
  };

  // Product input
  const handleItemChange = (index, e) => {
    const { name, value } = e.target;

    const updatedItems = [...items];

    if (
      name === "quantity" ||
      name === "unitPrice" ||
      name === "discount"
    ) {
      updatedItems[index][name] = value;
    } else {
      updatedItems[index][name] = value;
    }

    setItems(updatedItems);
  };

  // Add product
  const addItem = () => {
    setItems([
      ...items,
      {
        productName: "",
        quantity: 1,
        unitPrice: 0,
        discount: 0,
      },
    ]);
  };

  // Remove product
  const removeItem = (index) => {
    if (items.length === 1) {
      setError("At least one product or service is required.");
      return;
    }

    setItems(items.filter((_, i) => i !== index));
    setError("");
  };

  // Calculate item amount
  const calculateItemAmount = (item) => {
    const quantity = Number(item.quantity) || 0;
    const unitPrice = Number(item.unitPrice) || 0;
    const discount = Number(item.discount) || 0;

    const grossAmount = quantity * unitPrice;
    const discountAmount = (grossAmount * discount) / 100;

    return grossAmount - discountAmount;
  };

  // Calculate subtotal
  const calculateSubtotal = () => {
    return items.reduce(
      (total, item) => total + calculateItemAmount(item),
      0
    );
  };

  // Calculate GST
  const calculateGST = () => {
    const subtotal = calculateSubtotal();
    return (subtotal * Number(gstRate || 0)) / 100;
  };

  // Calculate grand total
  const calculateTotal = () => {
    return calculateSubtotal() + calculateGST();
  };

  // Validation
  const validateForm = () => {
    setError("");

    // Customer name
    if (!customer.customerName.trim()) {
      return "Customer name is required.";
    }

    // Email
    if (customer.email.trim()) {
      const emailPattern =
        /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

      if (!emailPattern.test(customer.email)) {
        return "Please enter a valid email address.";
      }
    }

    // Phone
    if (customer.phone.trim()) {
      if (!/^[0-9]{10}$/.test(customer.phone)) {
        return "Phone number must contain exactly 10 digits.";
      }
    }

    // Quotation date
    if (!customer.quotationDate) {
      return "Quotation date is required.";
    }

    // Valid until cannot be before quotation date
    if (
      customer.validUntil &&
      customer.validUntil < customer.quotationDate
    ) {
      return "Valid until date cannot be before quotation date.";
    }

    // At least one item
    if (items.length === 0) {
      return "At least one product or service is required.";
    }

    // Validate every item
    for (let i = 0; i < items.length; i++) {
      const item = items[i];

      if (!item.productName.trim()) {
        return `Please enter a product/service name for item ${i + 1}.`;
      }

      const quantity = Number(item.quantity);
      const unitPrice = Number(item.unitPrice);
      const discount = Number(item.discount);

      if (!quantity || quantity <= 0) {
        return `Quantity for item ${i + 1} must be greater than 0.`;
      }

      if (!unitPrice || unitPrice <= 0) {
        return `Unit price for item ${i + 1} must be greater than 0.`;
      }

      if (discount < 0 || discount > 100) {
        return `Discount for item ${i + 1} must be between 0 and 100%.`;
      }
    }

    // GST validation
    const gst = Number(gstRate);

    if (gst < 0 || gst > 100) {
      return "GST must be between 0 and 100%.";
    }

    // Total validation
    if (calculateTotal() <= 0) {
      return "Quotation total must be greater than ₹0.";
    }

    return null;
  };

  // Save quotation
  const handleSaveQuotation = async (e) => {
    e.preventDefault();

    setMessage("");
    setError("");

    const validationError = validateForm();

    if (validationError) {
      setError(validationError);
      return;
    }

    setLoading(true);

    try {
      // Get logged-in user
      const {
        data: { user },
        error: userError,
      } = await supabase.auth.getUser();

      if (userError || !user) {
        throw new Error("You must be logged in.");
      }

      const subtotal = calculateSubtotal();
      const gst = calculateGST();
      const total = calculateTotal();

      // Save quotation
      const { data: quotation, error: quotationError } =
        await supabase
          .from("quotations")
          .insert({
            user_id: user.id,
            quotation_number: generateQuotationNumber(),
            customer_name: customer.customerName.trim(),
            company_name: customer.companyName.trim() || null,
            email: customer.email.trim() || null,
            phone: customer.phone.trim() || null,
            quotation_date: customer.quotationDate,
            valid_until: customer.validUntil || null,
            subtotal: subtotal,
            gst: gst,
            total: total,
          })
          .select()
          .single();

      if (quotationError) {
        throw quotationError;
      }

      // Save quotation items
      const quotationItems = items.map((item) => ({
        quotation_id: quotation.id,
        product_name: item.productName.trim(),
        quantity: Number(item.quantity),
        unit_price: Number(item.unitPrice),
        discount: Number(item.discount),
        amount: calculateItemAmount(item),
      }));

      const { error: itemsError } = await supabase
        .from("quotation_items")
        .insert(quotationItems);

      if (itemsError) {
        throw itemsError;
      }

      setMessage("Quotation saved successfully!");

      setTimeout(() => {
        navigate("/quotations");
      }, 1000);
    } catch (error) {
      console.error(error);
      setError(
        error.message || "Unable to save quotation."
      );
    } finally {
      setLoading(false);
    }
  };

  const subtotal = calculateSubtotal();
  const gst = calculateGST();
  const total = calculateTotal();

  return (
    <div className="min-h-screen bg-gray-100">

      {/* Header */}
      <header className="bg-white shadow-sm">
        <div className="max-w-6xl mx-auto px-6 py-4 flex justify-between items-center">

          <h1 className="text-2xl font-bold">
            Create Quotation
          </h1>

          <button
            type="button"
            onClick={() => navigate("/dashboard")}
            className="text-blue-600 hover:underline"
          >
            Back to Dashboard
          </button>

        </div>
      </header>

      <main className="max-w-6xl mx-auto px-6 py-8">

        <form onSubmit={handleSaveQuotation}>

          {/* Customer Details */}
          <div className="bg-white rounded-xl shadow p-6 mb-6">

            <h2 className="text-xl font-semibold mb-5">
              Customer Details
            </h2>

            <div className="grid md:grid-cols-2 gap-4">

              <div>
                <label className="block mb-1 font-medium">
                  Customer Name *
                </label>

                <input
                  type="text"
                  name="customerName"
                  value={customer.customerName}
                  onChange={handleCustomerChange}
                  className="w-full border rounded-lg px-3 py-2"
                  placeholder="Enter customer name"
                />
              </div>

              <div>
                <label className="block mb-1 font-medium">
                  Company Name
                </label>

                <input
                  type="text"
                  name="companyName"
                  value={customer.companyName}
                  onChange={handleCustomerChange}
                  className="w-full border rounded-lg px-3 py-2"
                  placeholder="Enter company name"
                />
              </div>

              <div>
                <label className="block mb-1 font-medium">
                  Email
                </label>

                <input
                  type="email"
                  name="email"
                  value={customer.email}
                  onChange={handleCustomerChange}
                  className="w-full border rounded-lg px-3 py-2"
                  placeholder="customer@example.com"
                />
              </div>

              <div>
                <label className="block mb-1 font-medium">
                  Phone
                </label>

                <input
                  type="tel"
                  name="phone"
                  value={customer.phone}
                  onChange={handleCustomerChange}
                  maxLength="10"
                  className="w-full border rounded-lg px-3 py-2"
                  placeholder="10-digit phone number"
                />

                <p className="text-xs text-gray-500 mt-1">
                  Enter exactly 10 digits.
                </p>
              </div>

              <div>
                <label className="block mb-1 font-medium">
                  Quotation Date *
                </label>

                <input
                  type="date"
                  name="quotationDate"
                  value={customer.quotationDate}
                  onChange={handleCustomerChange}
                  className="w-full border rounded-lg px-3 py-2"
                />
              </div>

              <div>
                <label className="block mb-1 font-medium">
                  Valid Until
                </label>

                <input
                  type="date"
                  name="validUntil"
                  value={customer.validUntil}
                  onChange={handleCustomerChange}
                  min={customer.quotationDate}
                  className="w-full border rounded-lg px-3 py-2"
                />
              </div>

            </div>
          </div>

          {/* Products */}
          <div className="bg-white rounded-xl shadow p-6 mb-6">

            <div className="flex justify-between items-center mb-5">

              <h2 className="text-xl font-semibold">
                Products / Services
              </h2>

              <button
                type="button"
                onClick={addItem}
                className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700"
              >
                + Add Item
              </button>

            </div>

            <div className="space-y-4">

              {items.map((item, index) => (
                <div
                  key={index}
                  className="border rounded-lg p-4"
                >

                  <div className="grid md:grid-cols-5 gap-3">

                    <div className="md:col-span-2">
                      <label className="block mb-1 text-sm font-medium">
                        Product / Service *
                      </label>

                      <input
                        type="text"
                        name="productName"
                        value={item.productName}
                        onChange={(e) =>
                          handleItemChange(index, e)
                        }
                        className="w-full border rounded-lg px-3 py-2"
                        placeholder="Enter product or service"
                      />
                    </div>

                    <div>
                      <label className="block mb-1 text-sm font-medium">
                        Quantity *
                      </label>

                      <input
                        type="number"
                        name="quantity"
                        value={item.quantity}
                        min="1"
                        step="1"
                        onChange={(e) =>
                          handleItemChange(index, e)
                        }
                        className="w-full border rounded-lg px-3 py-2"
                      />
                    </div>

                    <div>
                      <label className="block mb-1 text-sm font-medium">
                        Unit Price *
                      </label>

                      <input
                        type="number"
                        name="unitPrice"
                        value={item.unitPrice}
                        min="0.01"
                        step="0.01"
                        onChange={(e) =>
                          handleItemChange(index, e)
                        }
                        className="w-full border rounded-lg px-3 py-2"
                      />
                    </div>

                    <div>
                      <label className="block mb-1 text-sm font-medium">
                        Discount %
                      </label>

                      <input
                        type="number"
                        name="discount"
                        value={item.discount}
                        min="0"
                        max="100"
                        step="0.01"
                        onChange={(e) =>
                          handleItemChange(index, e)
                        }
                        className="w-full border rounded-lg px-3 py-2"
                      />
                    </div>

                  </div>

                  <div className="flex justify-between items-center mt-4">

                    <p className="font-medium">
                      Amount: ₹
                      {calculateItemAmount(item).toFixed(2)}
                    </p>

                    <button
                      type="button"
                      onClick={() => removeItem(index)}
                      className="text-red-600 hover:underline"
                    >
                      Remove
                    </button>

                  </div>

                </div>
              ))}

            </div>
          </div>

          {/* Totals */}
          <div className="bg-white rounded-xl shadow p-6 mb-6">

            <div className="max-w-md ml-auto space-y-3">

              <div className="flex justify-between">
                <span>Subtotal</span>
                <span>
                  ₹{subtotal.toFixed(2)}
                </span>
              </div>

              <div className="flex justify-between items-center">

                <span>GST (%)</span>

                <input
                  type="number"
                  value={gstRate}
                  min="0"
                  max="100"
                  step="0.01"
                  onChange={(e) =>
                    setGstRate(e.target.value)
                  }
                  className="w-24 border rounded-lg px-3 py-2"
                />

              </div>

              <div className="flex justify-between">
                <span>GST Amount</span>
                <span>
                  ₹{gst.toFixed(2)}
                </span>
              </div>

              <hr />

              <div className="flex justify-between text-xl font-bold">
                <span>Grand Total</span>

                <span>
                  ₹{total.toFixed(2)}
                </span>
              </div>

            </div>

          </div>

          {/* Error */}
          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 rounded-lg p-4 mb-6">
              <p className="font-medium">
                {error}
              </p>
            </div>
          )}

          {/* Success */}
          {message && (
            <div className="bg-green-50 border border-green-200 text-green-700 rounded-lg p-4 mb-6">
              <p className="font-medium text-center">
                {message}
              </p>
            </div>
          )}

          {/* Save */}
          <div className="flex justify-end">

            <button
              type="submit"
              disabled={loading}
              className="bg-green-600 text-white px-6 py-3 rounded-lg hover:bg-green-700 disabled:opacity-50"
            >
              {loading
                ? "Saving..."
                : "Save Quotation"}
            </button>

          </div>

        </form>

      </main>
    </div>
  );
}

export default CreateQuotation;