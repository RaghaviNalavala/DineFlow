import { useEffect, useRef, useState } from "react";
import { QRCodeCanvas } from "qrcode.react";

import {
  QrCode,
  Download,
  Utensils,
  Armchair,
  CheckCircle,
} from "lucide-react";

import API from "../services/api";
import "../styles/QRManagement.css";

function QRManagement() {
  const [tables, setTables] = useState([]);
  const [selectedTableId, setSelectedTableId] = useState(null);
  const [qrValue, setQrValue] = useState(
    `${window.location.origin}/customer`
  );

  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState("");

  const qrContainerRef = useRef(null);

  const getAuthConfig = () => ({
    headers: {
      Authorization: `Bearer ${localStorage.getItem("token")}`,
    },
  });

  // Fetch restaurant tables
  const fetchTables = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await API.get(
        "/tables",
        getAuthConfig()
      );

      const data = response.data.tables || response.data;

      setTables(Array.isArray(data) ? data : []);

    } catch (err) {
      console.error("Table fetch error:", err);

      setError(
        err.response?.data?.message ||
        "Unable to load restaurant tables."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTables();
  }, []);

  const selectedTable = tables.find(
    (table) => table._id === selectedTableId
  );

  // Generate general menu QR
  const selectGeneralMenu = async () => {
    setSelectedTableId(null);
    setGenerating(true);
    setError("");

    try {
      const response = await API.get(
        "/qr/menu",
        getAuthConfig()
      );

      const data = response.data;

      const url =
        data.menuUrl ||
        data.qrCodeUrl ||
        data.url ||
        data.destinationUrl;

      setQrValue(
        typeof url === "string"
          ? url
          : `${window.location.origin}/customer`
      );

    } catch (err) {
      console.error("Menu QR error:", err);

      setQrValue(`${window.location.origin}/customer`);

      setError(
        err.response?.data?.message ||
        "Could not retrieve the general menu QR URL."
      );
    } finally {
      setGenerating(false);
    }
  };

  // Generate table QR
  const selectTable = async (table) => {
    setSelectedTableId(table._id);
    setGenerating(true);
    setError("");

    try {
      const response = await API.post(
        `/qr/tables/${table._id}`,
        {},
        getAuthConfig()
      );

      const data = response.data;

      const url =
        data.qrCodeUrl ||
        data.table?.qrCodeUrl ||
        data.url ||
        data.destinationUrl;

      setQrValue(
        typeof url === "string" && url.length > 0
          ? url
          : `${window.location.origin}/customer?table=${table._id}`
      );

      // Refresh tables to get updated QR information
      await fetchTables();

    } catch (err) {
      console.error("Table QR generation error:", err);

      setQrValue(
        `${window.location.origin}/customer?table=${table._id}`
      );

      setError(
        err.response?.data?.message ||
        "Unable to generate table QR code."
      );
    } finally {
      setGenerating(false);
    }
  };

  // Download QR code
  const downloadQRCode = () => {
    const canvas = qrContainerRef.current?.querySelector("canvas");

    if (!canvas) {
      alert("QR code is not ready. Please try again.");
      return;
    }

    const imageURL = canvas.toDataURL("image/png");

    const link = document.createElement("a");

    link.href = imageURL;

    link.download = selectedTable
      ? `DineFlow-${selectedTable.name.replace(/\s+/g, "-")}-QR.png`
      : "DineFlow-Restaurant-Menu-QR.png";

    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="qr-management-page">

      {/* Header */}
      <div className="qr-header">
        <div>
          <h1>QR Code Management</h1>
          <p>
            Generate and download QR codes for restaurant tables.
          </p>
        </div>

        <div className="qr-header-icon">
          <QrCode size={30} />
        </div>
      </div>

      {error && (
        <p className="qr-error-message">{error}</p>
      )}

      {/* Statistics */}
      <div className="qr-stats">

        <div className="qr-stat-card">
          <Armchair size={25} />
          <h3>Total Tables</h3>
          <h2>{tables.length}</h2>
        </div>

        <div className="qr-stat-card">
          <QrCode size={25} />
          <h3>Available QR Codes</h3>
          <h2>
            {tables.filter((table) => table.qrCodeUrl).length + 1}
          </h2>
        </div>

        <div className="qr-stat-card">
          <CheckCircle size={25} />
          <h3>QR System</h3>
          <h2>Active</h2>
        </div>

      </div>

      {/* QR Generator */}
      <div className="qr-generator-section">

        <div className="qr-generator-info">
          <h2>
            <QrCode size={22} />
            Generate QR Code
          </h2>

          <p>
            Select a restaurant table or choose the general menu QR.
          </p>
        </div>

        <div className="qr-content">

          {/* QR Display */}
          <div className="qr-display-card">

            <div className="qr-code-wrapper" ref={qrContainerRef}>

              {generating ? (
                <p>Generating QR code...</p>
              ) : (
                <QRCodeCanvas
                  value={qrValue}
                  size={220}
                  level="H"
                  includeMargin={true}
                  bgColor="#ffffff"
                  fgColor="#111827"
                />
              )}

            </div>

            <h3>
              {selectedTable
                ? selectedTable.name
                : "Restaurant Menu"}
            </h3>

            <p>
              {selectedTable
                ? `${selectedTable.seats} Seating Capacity`
                : "General Restaurant Menu QR Code"}
            </p>

            <button
              className="qr-download-btn"
              onClick={downloadQRCode}
              disabled={generating}
            >
              <Download size={18} />
              Download QR Code
            </button>

          </div>

          {/* QR Details */}
          <div className="qr-details-card">

            <h3>QR Code Details</h3>

            <div className="qr-detail-row">
              <span>Restaurant</span>
              <strong>DineFlow</strong>
            </div>

            <div className="qr-detail-row">
              <span>QR Type</span>
              <strong>
                {selectedTable ? "Table QR" : "Menu QR"}
              </strong>
            </div>

            <div className="qr-detail-row">
              <span>Table</span>
              <strong>
                {selectedTable
                  ? selectedTable.name
                  : "All Tables"}
              </strong>
            </div>

            <div className="qr-detail-row">
              <span>Status</span>
              <strong className="qr-active-status">
                Active
              </strong>
            </div>

            <div className="qr-link-box">
              <span>QR Destination URL</span>
              <p>{qrValue}</p>
            </div>

            <div className="qr-instructions">
              <h4>
                <Utensils size={17} />
                How it works
              </h4>

              <p>1. Select a table below.</p>
              <p>2. Generate its QR code.</p>
              <p>3. Download and print the QR code.</p>
              <p>4. Customers scan it to open the menu.</p>
            </div>

          </div>

        </div>

      </div>

      {/* Table Selection */}
      <div className="qr-tables-section">

        <div className="qr-tables-header">
          <div>
            <h2>Select Restaurant Table</h2>
            <p>
              Choose a table to generate its unique QR code.
            </p>
          </div>
        </div>

        {loading ? (
          <p>Loading restaurant tables...</p>
        ) : tables.length === 0 ? (
          <p>No tables found. Please add tables first.</p>
        ) : (

          <div className="qr-table-grid">

            <button
              className={`qr-table-card ${
                selectedTableId === null ? "selected" : ""
              }`}
              onClick={selectGeneralMenu}
            >
              <Utensils size={25} />
              <h3>General Menu</h3>
              <p>Restaurant Menu</p>
              <span>View QR</span>
            </button>

            {tables.map((table) => (
              <button
                key={table._id}
                className={`qr-table-card ${
                  selectedTableId === table._id ? "selected" : ""
                }`}
                onClick={() => selectTable(table)}
              >
                <Armchair size={25} />

                <h3>{table.name}</h3>

                <p>{table.seats} Seats</p>

                <span>View QR</span>
              </button>
            ))}

          </div>

        )}

      </div>

    </div>
  );
}

export default QRManagement;