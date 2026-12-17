import { useState, useEffect, useCallback } from "react";

import {
  TrendingUp,
  ShoppingBag,
  IndianRupee,
  Users,
  Download,
  CalendarDays,
  RefreshCw,
} from "lucide-react";

import API from "../services/api";

import "../styles/SalesReport.css";

function SalesReport() {
  const [period, setPeriod] = useState("Weekly");

  const [summary, setSummary] = useState({
    totalRevenue: 0,
    totalOrders: 0,
    averageOrderValue: 0,
    totalCustomers: 0,
  });

  const [salesData, setSalesData] = useState([]);
  const [transactions, setTransactions] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Authentication
  const getAuthConfig = () => {
    const token = localStorage.getItem("token");

    if (!token) {
      throw new Error("Please log in as Admin or Manager.");
    }

    return {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    };
  };

  // Fetch Sales Reports
  const fetchReports = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const config = getAuthConfig();

      const [summaryResponse, salesResponse, transactionsResponse] =
        await Promise.all([
          API.get("/reports/summary", config),

          API.get("/reports/sales", {
            ...config,
            params: {
              period: period.toLowerCase(),
            },
          }),

          API.get("/reports/transactions", config),
        ]);

      // Update Statistics
      setSummary(
        summaryResponse.data.summary || {
          totalRevenue: 0,
          totalOrders: 0,
          averageOrderValue: 0,
          totalCustomers: 0,
        }
      );

      // Update Chart Data
      const chartData = salesResponse.data.sales || [];

      setSalesData(
        chartData.map((item) => ({
          day: item._id,
          amount: item.revenue,
          orders: item.totalOrders,
        }))
      );

      // Update Transactions
      setTransactions(
        transactionsResponse.data.transactions || []
      );

    } catch (err) {
      setError(
        err.response?.data?.message ||
        err.message ||
        "Failed to load sales reports."
      );
    } finally {
      setLoading(false);
    }
  }, [period]);

  // Initial Loading and Period Changes
  useEffect(() => {
    fetchReports();
  }, [fetchReports]);

  // Download CSV Report
  const downloadReport = () => {
    if (transactions.length === 0) {
      alert("No transaction data available to download.");
      return;
    }

    const csvRows = [
      [
        "Order ID",
        "Customer",
        "Phone",
        "Date",
        "Amount",
        "Payment",
        "Status",
      ],

      ...transactions.map((item) => [
        item.orderNumber || "",
        item.customer?.name || "",
        item.customer?.phone || "",
        item.createdAt
          ? new Date(item.createdAt).toLocaleDateString("en-IN")
          : "",
        item.totalAmount || 0,
        item.paymentMethod || "",
        item.paymentStatus || "",
      ]),
    ];

    // Escape CSV values safely
    const csvContent = csvRows
      .map((row) =>
        row
          .map((value) => {
            const text = String(value).replace(/"/g, '""');
            return `"${text}"`;
          })
          .join(",")
      )
      .join("\n");

    const blob = new Blob(
      ["\uFEFF" + csvContent],
      {
        type: "text/csv;charset=utf-8;",
      }
    );

    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");

    link.href = url;
    link.download = "DineFlow-Sales-Report.csv";

    document.body.appendChild(link);
    link.click();
    link.remove();

    URL.revokeObjectURL(url);
  };

  // Format Currency
  const formatCurrency = (amount) => {
    return Number(amount || 0).toLocaleString("en-IN", {
      maximumFractionDigits: 2,
    });
  };

  // Chart Calculation
  const maxAmount = Math.max(
    1,
    ...salesData.map((item) => Number(item.amount || 0))
  );

  if (loading) {
    return (
      <div className="sales-page">
        <h2>Loading Sales Reports...</h2>
      </div>
    );
  }

  return (
    <div className="sales-page">

      {/* Header */}
      <div className="sales-header">

        <div>
          <h1>Sales Reports</h1>

          <p>
            Track your restaurant's sales and performance.
          </p>
        </div>

        <button
          className="download-btn"
          onClick={downloadReport}
        >
          <Download size={18} />
          Download Report
        </button>

      </div>

      {/* Error */}
      {error && (
        <div className="sales-error">
          {error}

          <button onClick={fetchReports}>
            Retry
          </button>
        </div>
      )}

      {/* Refresh */}
      <button
        className="sales-refresh"
        onClick={fetchReports}
      >
        <RefreshCw size={17} />
        Refresh Reports
      </button>

      {/* Statistics */}
      <div className="sales-stats">

        <div className="sales-card">

          <div className="sales-card-icon green">
            <IndianRupee size={23} />
          </div>

          <h3>Total Revenue</h3>

          <h2>
            ₹{formatCurrency(summary.totalRevenue)}
          </h2>

          <p className="positive">
            <TrendingUp size={15} />
            Paid orders only
          </p>

        </div>

        <div className="sales-card">

          <div className="sales-card-icon blue">
            <ShoppingBag size={23} />
          </div>

          <h3>Total Orders</h3>

          <h2>{summary.totalOrders}</h2>

          <p className="positive">
            Orders with completed payment
          </p>

        </div>

        <div className="sales-card">

          <div className="sales-card-icon purple">
            <IndianRupee size={23} />
          </div>

          <h3>Average Order Value</h3>

          <h2>
            ₹{formatCurrency(summary.averageOrderValue)}
          </h2>

          <p className="positive">
            Average revenue per paid order
          </p>

        </div>

        <div className="sales-card">

          <div className="sales-card-icon orange">
            <Users size={23} />
          </div>

          <h3>Total Customers</h3>

          <h2>{summary.totalCustomers}</h2>

          <p className="positive">
            Customers with paid orders
          </p>

        </div>

      </div>

      {/* Sales Chart */}
      <div className="sales-chart-section">

        <div className="chart-header">

          <div>
            <h2>Sales Overview</h2>

            <p>
              Revenue performance over time
            </p>
          </div>

          <div className="period-buttons">

            {["Daily", "Weekly", "Monthly"].map((item) => (

              <button
                key={item}
                className={period === item ? "active" : ""}
                onClick={() => setPeriod(item)}
              >
                {item}
              </button>

            ))}

          </div>

        </div>

        {salesData.length === 0 ? (

          <p>No sales data available for this period.</p>

        ) : (

          <div className="sales-chart">

            {salesData.map((item, index) => (

              <div
                className="chart-column"
                key={`${item.day}-${index}`}
              >

                <span className="chart-amount">
                  ₹{formatCurrency(item.amount)}
                </span>

                <div className="chart-bar-container">

                  <div
                    className="chart-bar"
                    style={{
                      height: `${
                        (item.amount / maxAmount) * 100
                      }%`,
                    }}
                    title={`Revenue: ₹${item.amount}`}
                  />

                </div>

                <span className="chart-label">
                  {item.day}
                </span>

              </div>

            ))}

          </div>

        )}

      </div>

      {/* Transactions */}
      <div className="transactions-section">

        <div className="transactions-header">

          <div>
            <h2>Recent Transactions</h2>

            <p>Latest customer payments</p>
          </div>

          <CalendarDays size={22} />

        </div>

        <div className="transactions-table-wrapper">

          <table className="transactions-table">

            <thead>

              <tr>
                <th>Order ID</th>
                <th>Customer</th>
                <th>Date</th>
                <th>Amount</th>
                <th>Payment</th>
                <th>Status</th>
              </tr>

            </thead>

            <tbody>

              {transactions.length > 0 ? (

                transactions.map((item) => (

                  <tr key={item._id}>

                    <td>{item.orderNumber}</td>

                    <td>
                      {item.customer?.name || "Customer"}
                    </td>

                    <td>
                      {item.createdAt
                        ? new Date(item.createdAt).toLocaleDateString(
                            "en-IN"
                          )
                        : "-"}
                    </td>

                    <td>
                      ₹{formatCurrency(item.totalAmount)}
                    </td>

                    <td>{item.paymentMethod}</td>

                    <td>

                      <span
                        className={`transaction-status ${
                          item.paymentStatus === "Paid"
                            ? "completed"
                            : item.paymentStatus === "Failed"
                            ? "failed"
                            : "pending"
                        }`}
                      >
                        {item.paymentStatus}
                      </span>

                    </td>

                  </tr>

                ))

              ) : (

                <tr>
                  <td colSpan="6">
                    No transactions available.
                  </td>
                </tr>

              )}

            </tbody>

          </table>

        </div>

      </div>

    </div>
  );
}

export default SalesReport;