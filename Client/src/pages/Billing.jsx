import { useState, useEffect, useCallback } from "react";

import {
  Receipt,
  CreditCard,
  Banknote,
  Smartphone,
  CheckCircle,
  RefreshCw,
  Printer,
} from "lucide-react";

import API from "../services/api";
import "../styles/Billing.css";

const displayText = (value, fallback = "Not Available") => {
  if (value === null || value === undefined || value === "") {
    return fallback;
  }

  if (typeof value === "string" || typeof value === "number") {
    return String(value);
  }

  if (typeof value === "object") {
    return (
      value.name ||
      value.tableName ||
      value.specialInstructions ||
      value.instructions ||
      fallback
    );
  }

  return fallback;
};

const money = (value) => Number(value || 0).toFixed(2);

function Billing() {
  const [orders, setOrders] = useState([]);
  const [bills, setBills] = useState([]);

  const [selectedOrderId, setSelectedOrderId] = useState("");

  const [loading, setLoading] = useState(true);
  const [creatingBill, setCreatingBill] = useState(false);
  const [updatingPayment, setUpdatingPayment] = useState(null);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Authentication
  const getAuthConfig = () => {
    const token = localStorage.getItem("token");

    if (!token) {
      throw new Error("Please log in to access Billing.");
    }

    return {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    };
  };

  // Fetch Orders and Bills
  const fetchBillingData = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const config = getAuthConfig();

      const [ordersResponse, billsResponse] = await Promise.all([
        API.get("/orders", config),
        API.get("/bills", config),
      ]);

      setOrders(ordersResponse.data.orders || []);
      setBills(billsResponse.data.bills || []);

    } catch (err) {
      setError(
        err.response?.data?.message ||
        err.message ||
        "Unable to load billing information."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchBillingData();
  }, [fetchBillingData]);

  // Identify Orders That Already Have Bills
  const billedOrderIds = bills.map((bill) =>
    typeof bill.order === "object"
      ? bill.order?._id
      : bill.order
  );

  // Unbilled Orders
  const unbilledOrders = orders.filter(
    (order) =>
      !billedOrderIds.includes(order._id) &&
      order.orderStatus !== "Cancelled"
  );

  // Selected Order
  const selectedOrder = orders.find(
    (order) => order._id === selectedOrderId
  );

  // Generate Bill
  const generateBill = async () => {
    try {
      if (!selectedOrderId) {
        setError("Please select an order first.");
        return;
      }

      setCreatingBill(true);
      setError("");
      setSuccess("");

      const response = await API.post(
        "/bills",
        { orderId: selectedOrderId },
        getAuthConfig()
      );

      setSuccess(
        response.data.message || "Bill generated successfully!"
      );

      setSelectedOrderId("");

      await fetchBillingData();

    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Failed to generate bill."
      );
    } finally {
      setCreatingBill(false);
    }
  };

  // Update Payment Status
  const updatePayment = async (billId, paymentMethod) => {
    try {
      if (paymentMethod !== "Cash") {
        setError(
          "UPI and Card payments require verified payment gateway integration."
        );
        return;
      }

      setUpdatingPayment(billId);
      setError("");
      setSuccess("");

      const response = await API.patch(
        `/bills/${billId}/payment`,
        { paymentStatus: "Paid" },
        getAuthConfig()
      );

      setSuccess(
        response.data.message || "Cash payment recorded successfully!"
      );

      await fetchBillingData();

    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Failed to update payment."
      );
    } finally {
      setUpdatingPayment(null);
    }
  };

  // Print Bill
  const printBill = () => {
    window.print();
  };

  if (loading) {
    return (
      <div className="billing-page">
        <h2>Loading Billing Information...</h2>
      </div>
    );
  }

  return (
    <div className="billing-page">

      <header className="billing-header">
        <h2>
          Dine<span>Flow</span>
        </h2>

        <span className="billing-role">
          Billing Management
        </span>
      </header>

      <main className="billing-main">

        <div className="billing-title">
          <p>RESTAURANT BILLING</p>
          <h1>Generate Customer Bill</h1>
          <span>
            Review orders, generate invoices and manage payments.
          </span>
        </div>

        {error && (
          <div className="billing-error">
            {error}
          </div>
        )}

        {success && (
          <div className="billing-success-message">
            <CheckCircle size={19} />
            {success}
          </div>
        )}

        <button
          className="billing-refresh"
          onClick={fetchBillingData}
        >
          <RefreshCw size={17} />
          Refresh Billing
        </button>

        {/* Order Selection */}
        <section className="billing-items">

          <h2>
            <Receipt size={22} />
            Select Customer Order
          </h2>

          {unbilledOrders.length === 0 ? (

            <p className="empty-billing">
              No unbilled customer orders available.
            </p>

          ) : (

            <select
              className="billing-order-select"
              value={selectedOrderId}
              onChange={(e) => setSelectedOrderId(e.target.value)}
            >

              <option value="">
                Select an order
              </option>

              {unbilledOrders.map((order) => (

                <option key={order._id} value={order._id}>
                  {displayText(order.orderNumber)} -{" "}
                  {displayText(order.customer?.name)} - ₹
                  {money(order.totalAmount)}
                </option>

              ))}

            </select>

          )}

        </section>

        {/* Selected Order Details */}
        {selectedOrder && (

          <div className="billing-layout">

            <section className="billing-items">

              <h2>
                <Receipt size={22} />
                Order Details
              </h2>

              <div className="billing-customer-details">

                <p>
                  <strong>Order Number: </strong>
                  {displayText(selectedOrder.orderNumber)}
                </p>

                <p>
                  <strong>Customer: </strong>
                  {displayText(selectedOrder.customer?.name)}
                </p>

                <p>
                  <strong>Phone: </strong>
                  {displayText(selectedOrder.customer?.phone)}
                </p>

                <p>
                  <strong>Table: </strong>
                  {displayText(
                    selectedOrder.tableName || selectedOrder.table?.name
                  )}
                </p>

                <p>
                  <strong>Order Status: </strong>
                  {displayText(selectedOrder.orderStatus)}
                </p>

              </div>

              <div className="billing-table">

                <div className="billing-table-heading">
                  <span>Item</span>
                  <span>Price</span>
                  <span>Quantity</span>
                  <span>Total</span>
                </div>

                {(selectedOrder.items || []).map((item, index) => (

                  <div
                    className="billing-item"
                    key={item._id || index}
                  >
                    <span>{displayText(item.name)}</span>

                    <span>₹{money(item.price)}</span>

                    <span>{money(item.quantity).replace(".00", "")}</span>

                    <strong>
                      ₹{money(item.subtotal)}
                    </strong>
                  </div>

                ))}

              </div>

            </section>

            {/* Bill Summary */}
            <section className="billing-summary">

              <h2>Bill Summary</h2>

              <div className="summary-row">
                <span>Subtotal</span>
                <strong>₹{money(selectedOrder.subtotal)}</strong>
              </div>

              <div className="summary-row">
                <span>GST ({money(selectedOrder.taxRate)}%)</span>
                <strong>₹{money(selectedOrder.taxAmount)}</strong>
              </div>

              <div className="summary-row">
                <span>
                  Service Charge ({money(selectedOrder.serviceChargeRate)}%)
                </span>
                <strong>₹{money(selectedOrder.serviceCharge)}</strong>
              </div>

              <div className="summary-row">
                <span>Discount</span>
                <strong>
                  - ₹{money(selectedOrder.discount)}
                </strong>
              </div>

              <div className="summary-total">
                <span>Total Amount</span>
                <strong>
                  ₹{money(selectedOrder.totalAmount)}
                </strong>
              </div>

              <h3>Payment Method</h3>

              <div className="payment-options">

                <button
                  className={
                    selectedOrder.paymentMethod === "Cash"
                      ? "selected"
                      : ""
                  }
                  type="button"
                  disabled
                >
                  <Banknote size={20} />
                  Cash
                </button>

                <button
                  className={
                    selectedOrder.paymentMethod === "Card"
                      ? "selected"
                      : ""
                  }
                  type="button"
                  disabled
                >
                  <CreditCard size={20} />
                  Card
                </button>

                <button
                  className={
                    selectedOrder.paymentMethod === "UPI"
                      ? "selected"
                      : ""
                  }
                  type="button"
                  disabled
                >
                  <Smartphone size={20} />
                  UPI
                </button>

              </div>

              <p>
                Selected Payment:{" "}
                {displayText(selectedOrder.paymentMethod)}
              </p>

              <button
                className="generate-bill"
                onClick={generateBill}
                disabled={creatingBill}
              >
                {creatingBill ? "Generating..." : "Generate Bill"}
              </button>

            </section>

          </div>

        )}

        {/* Existing Bills */}
        <section className="billing-items billing-history">

          <h2>
            <Receipt size={22} />
            Generated Bills
          </h2>

          {bills.length === 0 ? (

            <p className="empty-billing">
              No bills generated yet.
            </p>

          ) : (

            <div className="billing-history-list">

              {bills.map((bill) => (

                <div
                  className="billing-history-card"
                  key={bill._id}
                >

                  <div>

                    <h3>{displayText(bill.billNumber)}</h3>

                    <p>
                      Customer:{" "}
                      {displayText(bill.customer?.name)}
                    </p>

                    <p>
                      Order:{" "}
                      {displayText(bill.order?.orderNumber, "Order")}
                    </p>

                    <p>
                      Amount: ₹{money(bill.totalAmount)}
                    </p>

                    <p>
                      Payment Method:{" "}
                      {displayText(bill.paymentMethod)}
                    </p>

                    <span
                      className={`bill-payment-status ${
                        String(bill.paymentStatus || "Pending").toLowerCase()
                      }`}
                    >
                      {displayText(bill.paymentStatus)}
                    </span>

                  </div>

                  <div className="billing-history-actions">

                    <button onClick={printBill}>
                      <Printer size={16} />
                      Print
                    </button>

                    {bill.paymentStatus === "Pending" &&
                      bill.paymentMethod === "Cash" && (

                        <button
                          disabled={updatingPayment === bill._id}
                          onClick={() =>
                            updatePayment(bill._id, bill.paymentMethod)
                          }
                        >
                          {updatingPayment === bill._id
                            ? "Updating..."
                            : "Confirm Cash Payment"}
                        </button>

                      )}

                    {bill.paymentMethod !== "Cash" &&
                      bill.paymentStatus === "Pending" && (

                        <p className="payment-pending-note">
                          Awaiting verified online payment.
                        </p>

                      )}

                  </div>

                </div>

              ))}

            </div>

          )}

        </section>

      </main>

    </div>
  );
}

export default Billing;