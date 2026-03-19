import { Link, useNavigate, useLocation } from "react-router-dom";
import { CheckCircle, Download, Copy, MapPin } from "lucide-react";
import jsPDF from "jspdf";
import { useContext, useEffect, useState } from "react";
import { CartContext } from "../context/CartContext";
import { useNotification } from "../context/NotificationContext";

export default function OrderSuccess() {
  const { clearCart } = useContext(CartContext);
  const { notify } = useNotification();
  const navigate = useNavigate();
  const location = useLocation();
  const [order, setOrder] = useState(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    clearCart();
    const saved = localStorage.getItem("lastOrder");
    if (saved) {
      const parsed = JSON.parse(saved);
      // Prefer orderId from navigate state (Payment page), fallback to localStorage
      if (!parsed._id && location.state?.orderId) {
        parsed._id = location.state.orderId;
      }
      setOrder(parsed);
    } else if (location.state?.orderId) {
      setOrder({ _id: location.state.orderId });
    }
  }, []);

  const downloadInvoice = () => {
    if (!order) {
      alert("Order data not found.");
      return;
    }

    const doc = new jsPDF({ unit: "mm", format: "a4" });
    const W = doc.internal.pageSize.getWidth(); // 210
    const H = doc.internal.pageSize.getHeight(); // 297
    const M = 18; // margin
    let y = M;

    const BLACK = [0, 0, 0];
    const GRAY = [120, 120, 120];
    const BORDER = [180, 180, 180];

    /*  helpers  */
    const hLine = (yy, x1 = M, x2 = W - M) => {
      doc.setDrawColor(...BORDER);
      doc.setLineWidth(0.3);
      doc.line(x1, yy, x2, yy);
    };

    /*  HEADER  */
    doc.setFont("helvetica", "bold");
    doc.setFontSize(20);
    doc.setTextColor(...BLACK);
    doc.text("My Digi-Shop", M, y);

    doc.setFontSize(24);
    doc.setTextColor(...GRAY);
    doc.text("INVOICE", W - M, y, { align: "right" });

    y += 3;
    hLine(y);

    /*  COMPANY INFO + INVOICE META  */
    y += 7;
    doc.setFont("helvetica", "normal");
    doc.setFontSize(9);
    doc.setTextColor(...BLACK);

    // Left — company info
    const companyLines = [
      "My Digi-Shop",
      "123 Main Street",
      "Ahmedabad, Gujarat 380001",
      "[EMAIL_ADDRESS]",
    ];
    let leftY = y;
    companyLines.forEach((line) => {
      doc.text(line, M, leftY);
      leftY += 4.5;
    });

    // Right — invoice meta (stacked labels + values)
    let rightY = y;
    const metaLabelX = W - M - 40;
    const metaValueX = W - M;

    const invoiceNo = "INV-" + Date.now().toString().slice(-8);
    const orderDate = order.createdAt
      ? new Date(order.createdAt).toLocaleDateString("en-IN", {
          day: "2-digit",
          month: "short",
          year: "numeric",
        })
      : new Date().toLocaleDateString("en-IN", {
          day: "2-digit",
          month: "short",
          year: "numeric",
        });

    const metaRows = [
      ["DATE", orderDate],
      ["INVOICE NO.", invoiceNo],
      ["PAYMENT", order.paymentMethod?.toUpperCase() || "COD"],
    ];

    metaRows.forEach(([label, value]) => {
      doc.setFont("helvetica", "bold");
      doc.setTextColor(...GRAY);
      doc.text(label, metaLabelX, rightY);
      doc.setFont("helvetica", "normal");
      doc.setTextColor(...BLACK);
      doc.text(value, metaValueX, rightY, { align: "right" });
      rightY += 5;
    });

    y = Math.max(leftY, rightY) + 4;
    hLine(y);

    /*  BILL TO / SHIP TO  */
    y += 7;
    const ship = order.shippingAddress || {};

    // Labels
    doc.setFont("helvetica", "bold");
    doc.setFontSize(9);
    doc.setTextColor(...BLACK);
    doc.text("BILL TO", M, y);
    doc.text("SHIP TO", W / 2 + 10, y);

    y += 5;
    doc.setFont("helvetica", "normal");
    doc.setFontSize(9);
    doc.setTextColor(60, 60, 60);

    // BILL TO (with email)
    const billToLines = [
      ship.fullName || ship.name || "Customer",
      ship.email || "",
      ship.addressLine1 || ship.address || "",
      `${ship.city || ""}${ship.city && (ship.postalCode || ship.zip) ? ", " : ""}${ship.postalCode || ship.zip || ""}`,
    ].filter(Boolean);

    // SHIP TO (NO email)
    const shipToLines = [
      ship.fullName || ship.name || "Customer",
      ship.addressLine1 || ship.address || "",
      `${ship.city || ""}${ship.city && (ship.postalCode || ship.zip) ? ", " : ""}${ship.postalCode || ship.zip || ""}`,
    ].filter(Boolean);

    // Render side-by-side
    const maxLines = Math.max(billToLines.length, shipToLines.length);

    for (let i = 0; i < maxLines; i++) {
      if (billToLines[i]) {
        doc.text(billToLines[i], M, y);
      }
      if (shipToLines[i]) {
        doc.text(shipToLines[i], W / 2 + 10, y);
      }
      y += 5;
    }

    /*  TABLE  */
    const colDesc = M;
    const colQty = 105;
    const colPrice = 140;
    const colTotal = W - M;
    const ROW_H = 8;
    const tableW = W - 2 * M;

    // Table header
    doc.setDrawColor(...BORDER);
    doc.setLineWidth(0.3);
    doc.rect(M, y, tableW, ROW_H); // header border
    hLine(y + ROW_H, M, W - M); // bottom of header

    doc.setFont("helvetica", "bold");
    doc.setFontSize(9);
    doc.setTextColor(...BLACK);
    doc.text("DESCRIPTION", colDesc + 3, y + 5.5);
    doc.text("QTY", colQty, y + 5.5, { align: "center" });
    doc.text("UNIT PRICE", colPrice, y + 5.5, { align: "center" });
    doc.text("TOTAL", colTotal - 3, y + 5.5, { align: "right" });

    y += ROW_H;

    // Table rows
    doc.setFont("helvetica", "normal");
    doc.setFontSize(9);
    doc.setTextColor(...BLACK);

    const items = order.items || [];
    let subtotal = 0;

    items.forEach((item) => {
      // Row border
      doc.setDrawColor(...BORDER);
      doc.setLineWidth(0.15);
      doc.rect(M, y, tableW, ROW_H);

      const name = item.name || "Item";
      const qty = Number(item.quantity) || 1;
      const price = Number(item.price) || 0;
      const lineTotal = qty * price;
      subtotal += lineTotal;

      doc.text(
        name.length > 45 ? name.slice(0, 43) + "…" : name,
        colDesc + 3,
        y + 5.5,
      );
      doc.text(String(qty), colQty, y + 5.5, { align: "center" });
      doc.text(`Rs.${price.toLocaleString("en-IN")}`, colPrice, y + 5.5, {
        align: "center",
      });
      doc.text(
        `Rs.${lineTotal.toLocaleString("en-IN")}`,
        colTotal - 3,
        y + 5.5,
        { align: "right" },
      );

      y += ROW_H;
    });

    // Empty rows to fill table (like the template)

    // const minRows = 5;
    // const emptyRows = Math.max(0, minRows - items.length);
    // for (let i = 0; i < emptyRows; i++) {
    //   doc.setDrawColor(...BORDER);
    //   doc.setLineWidth(0.15);
    //   doc.rect(M, y, tableW, ROW_H);
    //   y += ROW_H;
    // }

    /*  TOTALS (bottom-right)  */
    y += 14;
    const labelX = 145;
    const valueX = W - M;

    const summaryRow = (label, value, bold = false) => {
      doc.setFont("helvetica", bold ? "bold" : "normal");
      doc.setFontSize(bold ? 10 : 9);
      doc.setTextColor(...(bold ? BLACK : GRAY));
      doc.text(label, labelX, y, { align: "right" });
      doc.setTextColor(...BLACK);
      doc.text(value, valueX, y, { align: "right" });
      y += 5.5;
    };

    summaryRow("SUBTOTAL", `Rs.${subtotal.toLocaleString("en-IN")}`);
    summaryRow("DISCOUNT", "0.00");
    summaryRow("TAX (0%)", "0.00");
    summaryRow("SHIPPING / HANDLING", "0.00");

    hLine(y - 1, labelX - 20, W - M);
    y += 3;

    const grandTotal = order.total ?? subtotal;
    summaryRow(
      "TOTAL",
      `Rs.${Number(grandTotal).toLocaleString("en-IN")}`,
      true,
    );

    /*  FOOTER  */
    y += 8;
    doc.setFont("helvetica", "italic");
    doc.setFontSize(9);
    doc.setTextColor(...GRAY);
    doc.text("Please make check payable to My Digi-Shop.", M, y);

    y += 10;
    doc.setFont("helvetica", "bold");
    doc.setFontSize(16);
    doc.setTextColor(...BLACK);
    doc.text("THANK YOU", W / 2, y, { align: "center" });

    y += 8;
    doc.setFont("helvetica", "normal");
    doc.setFontSize(8);
    doc.setTextColor(...GRAY);
    doc.text(
      "For questions concerning this invoice, please contact",
      W / 2,
      y,
      { align: "center" },
    );
    y += 4;
    doc.text("[EMAIL_ADDRESS]  |  www.mydigishopwontwork.com", W / 2, y, {
      align: "center",
    });

    /*  SAVE  */
    doc.save(`invoice-${invoiceNo}.pdf`);
  };

  const orderNum = order?._id
    ? `ORDER-${order._id.slice(-6).toUpperCase()}`
    : null;

  const copyOrderNumber = () => {
    if (!orderNum) return;
    navigator.clipboard.writeText(order._id.slice(-6).toUpperCase());
    setCopied(true);
    notify("success", "Order number copied!");
    setTimeout(() => setCopied(false), 2000);
  };

  const goToTrack = () => {
    if (!order?._id) return;
    const code = order._id.slice(-6).toUpperCase();
    navigate(`/track-order?order=${code}`);
  };

  return (
    <div className="bg-gradient-to-b from-[#FAF8F4] to-[#F3F6FB] min-h-screen flex flex-col items-center justify-center text-center px-6">
      <div className="w-20 h-20 rounded-full bg-green-50 flex items-center justify-center mb-6">
        <CheckCircle size={48} className="text-green-500" />
      </div>
      <h1 className="text-3xl font-bold text-slate-900 mb-2">
        Order Placed Successfully
      </h1>

      <p className="text-slate-500 mb-8 max-w-sm">
        Thank you for shopping with us. Your order details have been sent to
        your email.
      </p>

      {/*  ORDER NUMBER CARD ─ */}
      {orderNum && (
        <div className="w-full max-w-md mb-8 border border-[#EEF1F5] bg-white rounded-3xl p-8 shadow-xl shadow-blue-500/5">
          <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-3">
            Your Order Number
          </p>
          <div className="flex items-center justify-center gap-3 mb-4">
            <span className="text-3xl font-bold font-mono tracking-wider text-blue-600">
              {orderNum}
            </span>
            <button
              onClick={copyOrderNumber}
              className="p-2.5 rounded-xl hover:bg-blue-50 transition text-blue-500 border border-transparent hover:border-blue-100"
              title="Copy order number"
            >
              <Copy size={18} />
            </button>
          </div>
          {copied && (
            <p className="text-xs font-semibold text-green-600 mb-4 animate-bounce">
              Copied to clipboard!
            </p>
          )}
          <p className="text-[11px] text-slate-400 mb-6 bg-slate-50 py-2 rounded-lg">
            Save this number to track your order anytime
          </p>
          <button
            onClick={goToTrack}
            className="w-full flex items-center justify-center gap-2 bg-blue-600 text-white py-4 rounded-xl text-sm font-bold hover:bg-blue-700 transition shadow-lg shadow-blue-200"
          >
            <MapPin size={18} />
            Track Order
          </button>
        </div>
      )}

      <div className="flex flex-col sm:flex-row gap-4 w-full max-w-md">
        <button
          onClick={downloadInvoice}
          className="flex-1 flex items-center justify-center gap-2 px-6 py-4 border border-[#B7B703] bg-white rounded-xl hover:bg-slate-50 transition font-bold text-slate-700"
        >
          <Download size={18} />
          Invoice
        </button>
        <Link
          to="/"
          className="flex-1 flex items-center justify-center px-6 py-4 bg-slate-800 text-white rounded-xl font-bold hover:bg-slate-700 transition shadow-lg"
        >
          Continue Shopping
        </Link>
      </div>
    </div>
  );
}
