import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { supabase } from "../lib/supabase";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

function ViewQuotation() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [quotation, setQuotation] = useState(null);
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [pdfLoading, setPdfLoading] = useState(false);

  useEffect(() => {
    fetchQuotation();
  }, [id]);

  // ================= FETCH QUOTATION =================

  const fetchQuotation = async () => {
    setLoading(true);
    setMessage("");

    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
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
      setMessage("Unable to load quotation.");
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
      setMessage("Unable to load quotation items.");
      setLoading(false);
      return;
    }

    setQuotation(quotationData);
    setItems(itemsData || []);
    setLoading(false);
  };

  // ================= DOWNLOAD PDF =================

  const downloadPDF = () => {
    if (!quotation) {
      return;
    }

    setPdfLoading(true);

    try {
      const doc = new jsPDF();

      // ---------- HEADER ----------

      doc.setFontSize(24);
      doc.setFont("helvetica", "bold");
      doc.text("QUOTATION", 20, 25);

      doc.setFontSize(11);
      doc.setFont("helvetica", "normal");

      doc.text(
        `Quotation No: ${quotation.quotation_number}`,
        20,
        35
      );

      doc.text(
        `Quotation Date: ${quotation.quotation_date}`,
        20,
        42
      );

      if (quotation.valid_until) {
        doc.text(
          `Valid Until: ${quotation.valid_until}`,
          20,
          49
        );
      }

      // ---------- CUSTOMER DETAILS ----------

      doc.setFontSize(14);
      doc.setFont("helvetica", "bold");
      doc.text("Customer Details", 20, 65);

      doc.setFontSize(11);
      doc.setFont("helvetica", "normal");

      doc.text(
        `Name: ${quotation.customer_name || "-"}`,
        20,
        74
      );

      doc.text(
        `Company: ${quotation.company_name || "-"}`,
        20,
        81
      );

      doc.text(
        `Email: ${quotation.email || "-"}`,
        20,
        88
      );

      doc.text(
        `Phone: ${quotation.phone || "-"}`,
        20,
        95
      );

      // ---------- PRODUCTS TABLE ----------

      const tableData = items.map((item) => [
        item.product_name || "-",
        item.quantity,
        `Rs. ${Number(item.unit_price).toFixed(2)}`,
        `${Number(item.discount).toFixed(2)}%`,
        `Rs. ${Number(item.amount).toFixed(2)}`,
      ]);

      autoTable(doc, {
        startY: 108,

        head: [
          [
            "Product / Service",
            "Qty",
            "Unit Price",
            "Discount",
            "Amount",
          ],
        ],

        body: tableData,

        theme: "grid",

        styles: {
          fontSize: 9,
          cellPadding: 3,
        },

        headStyles: {
          fontStyle: "bold",
        },

        columnStyles: {
          0: {
            cellWidth: 65,
          },
          1: {
            cellWidth: 20,
            halign: "center",
          },
          2: {
            cellWidth: 30,
            halign: "right",
          },
          3: {
            cellWidth: 25,
            halign: "right",
          },
          4: {
            cellWidth: 35,
            halign: "right",
          },
        },
      });

      // ---------- TOTALS ----------

      const finalY =
        doc.lastAutoTable.finalY + 15;

      doc.setFontSize(11);
      doc.setFont("helvetica", "normal");

      doc.text(
        `Subtotal: Rs. ${Number(
          quotation.subtotal
        ).toFixed(2)}`,
        140,
        finalY
      );

      doc.text(
        `GST: Rs. ${Number(
          quotation.gst
        ).toFixed(2)}`,
        140,
        finalY + 8
      );

      doc.setFontSize(13);
      doc.setFont("helvetica", "bold");

      doc.text(
        `Grand Total: Rs. ${Number(
          quotation.total
        ).toFixed(2)}`,
        140,
        finalY + 20
      );

      // ---------- FOOTER ----------

      doc.setFontSize(9);
      doc.setFont("helvetica", "normal");

      doc.text(
        "Thank you for your business!",
        20,
        280
      );

      // ---------- SAVE PDF ----------

      doc.save(
        `${quotation.quotation_number}.pdf`
      );
    } catch (error) {
      console.error(error);
      setMessage("Unable to generate PDF.");
    } finally {
      setPdfLoading(false);
    }
  };

  // ================= LOADING =================

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-100">
        <p className="text-gray-600 text-lg">
          Loading quotation...
        </p>
      </div>
    );
  }

  // ================= ERROR =================

  if (message) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-100">

        <div className="bg-white p-8 rounded-xl shadow text-center">

          <p className="text-red-600 mb-4">
            {message}
          </p>

          <button
            onClick={() => navigate("/quotations")}
            className="bg-blue-600 text-white px-5 py-2 rounded-lg hover:bg-blue-700"
          >
            Back to Quotations
          </button>

        </div>

      </div>
    );
  }

  if (!quotation) {
    return null;
  }

  // ================= UI =================

  return (
    <div className="min-h-screen bg-gray-100 py-8 px-4">

      <div className="max-w-5xl mx-auto">

        {/* ================= TOP BUTTONS ================= */}

        <div className="flex flex-wrap justify-between items-center gap-3 mb-6">

          <button
            onClick={() => navigate("/quotations")}
            className="text-blue-600 hover:underline"
          >
            ← Back to Quotations
          </button>

          <div className="flex gap-3">

            {/* Print */}
            <button
              onClick={() => window.print()}
              className="bg-gray-800 text-white px-4 py-2 rounded-lg hover:bg-gray-900"
            >
              Print
            </button>

            {/* PDF */}
            <button
              onClick={downloadPDF}
              disabled={pdfLoading}
              className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 disabled:opacity-50"
            >
              {pdfLoading
                ? "Generating..."
                : "Download PDF"}
            </button>

          </div>

        </div>

        {/* ================= QUOTATION ================= */}

        <div className="bg-white rounded-xl shadow-lg p-8">

          {/* Header */}
          <div className="flex flex-col md:flex-row justify-between gap-6 border-b pb-6">

            <div>

              <h1 className="text-3xl font-bold text-gray-800">
                QUOTATION
              </h1>

              <p className="text-gray-500 mt-2">
                {quotation.quotation_number}
              </p>

            </div>

            <div className="text-left md:text-right">

              <p className="text-sm text-gray-500">
                Quotation Date
              </p>

              <p className="font-medium">
                {quotation.quotation_date}
              </p>

              <p className="text-sm text-gray-500 mt-3">
                Valid Until
              </p>

              <p className="font-medium">
                {quotation.valid_until || "-"}
              </p>

            </div>

          </div>

          {/* ================= CUSTOMER ================= */}

          <div className="py-8">

            <h2 className="text-lg font-semibold mb-3">
              Customer Details
            </h2>

            <p>
              <span className="font-medium">
                Name:
              </span>{" "}
              {quotation.customer_name}
            </p>

            <p className="mt-1">
              <span className="font-medium">
                Company:
              </span>{" "}
              {quotation.company_name || "-"}
            </p>

            <p className="mt-1">
              <span className="font-medium">
                Email:
              </span>{" "}
              {quotation.email || "-"}
            </p>

            <p className="mt-1">
              <span className="font-medium">
                Phone:
              </span>{" "}
              {quotation.phone || "-"}
            </p>

          </div>

          {/* ================= PRODUCTS ================= */}

          <div>

            <h2 className="text-lg font-semibold mb-4">
              Products / Services
            </h2>

            <div className="overflow-x-auto">

              <table className="w-full border-collapse">

                <thead>

                  <tr className="bg-gray-100">

                    <th className="border px-4 py-3 text-left">
                      Product / Service
                    </th>

                    <th className="border px-4 py-3 text-center">
                      Quantity
                    </th>

                    <th className="border px-4 py-3 text-right">
                      Unit Price
                    </th>

                    <th className="border px-4 py-3 text-right">
                      Discount
                    </th>

                    <th className="border px-4 py-3 text-right">
                      Amount
                    </th>

                  </tr>

                </thead>

                <tbody>

                  {items.map((item) => (

                    <tr key={item.id}>

                      <td className="border px-4 py-3">
                        {item.product_name}
                      </td>

                      <td className="border px-4 py-3 text-center">
                        {item.quantity}
                      </td>

                      <td className="border px-4 py-3 text-right">
                        ₹
                        {Number(
                          item.unit_price
                        ).toFixed(2)}
                      </td>

                      <td className="border px-4 py-3 text-right">
                        {Number(
                          item.discount
                        ).toFixed(2)}
                        %
                      </td>

                      <td className="border px-4 py-3 text-right font-medium">
                        ₹
                        {Number(
                          item.amount
                        ).toFixed(2)}
                      </td>

                    </tr>

                  ))}

                </tbody>

              </table>

            </div>

          </div>

          {/* ================= TOTALS ================= */}

          <div className="flex justify-end mt-8">

            <div className="w-full md:w-80">

              <div className="flex justify-between py-2">

                <span>
                  Subtotal
                </span>

                <span>
                  ₹
                  {Number(
                    quotation.subtotal
                  ).toFixed(2)}
                </span>

              </div>

              <div className="flex justify-between py-2">

                <span>
                  GST
                </span>

                <span>
                  ₹
                  {Number(
                    quotation.gst
                  ).toFixed(2)}
                </span>

              </div>

              <div className="border-t mt-2 pt-3 flex justify-between text-xl font-bold">

                <span>
                  Grand Total
                </span>

                <span>
                  ₹
                  {Number(
                    quotation.total
                  ).toFixed(2)}
                </span>

              </div>

            </div>

          </div>

        </div>

      </div>

    </div>
  );
}

export default ViewQuotation;