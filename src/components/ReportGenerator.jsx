import React, { useState } from "react";
import { generateReport, getReportStatus } from "../services/api";
import { saveAs } from "file-saver";

export default function ReportGenerator() {
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [format, setFormat] = useState("pdf");
  const [email, setEmail] = useState("");
  const [jobId, setJobId] = useState("");
  const [status, setStatus] = useState("");
  const [url, setUrl] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const inputStyle = {
    background: "rgba(255,255,255,0.05)",
    border: "1px solid rgba(255,255,255,0.1)",
    borderRadius: 8,
    padding: "10px 12px",
    color: "white",
    width: "100%",
    outline: "none",
    fontSize: 14,
  };

  const submit = async () => {
    setError("");
    if (!from || !to) {
      setError("Select both from and to");
      return;
    }
    setBusy(true);
    setStatus("starting");
    try {
      const res = await generateReport({ from, to }, format, email);
      if (!res || !res.jobId) throw new Error("Invalid response");
      setJobId(res.jobId);
      setStatus("queued");
      poll(res.jobId);
    } catch (e) {
      setStatus("fallback");
      const csv = `from,to,format\n${from},${to},${format}`;
      const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
      saveAs(blob, `report_${Date.now()}.csv`);
      setBusy(false);
    }
  };

  const poll = async (id) => {
    let attempts = 0;
    const maxAttempts = 20; // 30 seconds max

    const timer = setInterval(async () => {
      attempts++;
      try {
        const s = await getReportStatus(id);
        setStatus(s.status || "queued");
        if (s.url) setUrl(s.url);

        if (s.status === "done") {
          clearInterval(timer);
          setBusy(false);
          // Auto download via link click (more reliable than fetch blob)
          if (s.url) {
            const link = document.createElement("a");
            link.href = s.url;
            link.setAttribute("download", s.url.split("/").pop());
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
          }
        } else if (s.status === "error") {
          throw new Error(s.error || "Generation failed");
        }

        if (attempts >= maxAttempts) {
          throw new Error("Timeout waiting for report");
        }
      } catch (e) {
        clearInterval(timer);
        setBusy(false);
        setError(e.message || "Unable to check status");
      }
    }, 1500);
  };

  const download = () => {
    if (!url) return;
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", url.split("/").pop());
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="glass-light" style={{ padding: 24, borderRadius: 16 }}>
      <div
        style={{
          color: "white",
          fontWeight: 700,
          marginBottom: 20,
          fontSize: 18,
        }}
      >
        Generate New Report
      </div>
      <div style={{ display: "grid", gap: 16 }}>
        <div
          style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}
        >
          <div>
            <label
              style={{
                display: "block",
                color: "var(--text-secondary)",
                fontSize: 12,
                marginBottom: 6,
              }}
            >
              From Date
            </label>
            <input
              type="datetime-local"
              style={inputStyle}
              value={from}
              onChange={(e) => setFrom(e.target.value)}
            />
          </div>
          <div>
            <label
              style={{
                display: "block",
                color: "var(--text-secondary)",
                fontSize: 12,
                marginBottom: 6,
              }}
            >
              To Date
            </label>
            <input
              type="datetime-local"
              style={inputStyle}
              value={to}
              onChange={(e) => setTo(e.target.value)}
            />
          </div>
        </div>

        <div>
          <label
            style={{
              display: "block",
              color: "var(--text-secondary)",
              fontSize: 12,
              marginBottom: 6,
            }}
          >
            Format
          </label>
          <select
            style={inputStyle}
            value={format}
            onChange={(e) => setFormat(e.target.value)}
          >
            <option
              value="pdf"
              style={{ background: "#1e293b", color: "white" }}
            >
              PDF Document
            </option>
            <option
              value="csv"
              style={{ background: "#1e293b", color: "white" }}
            >
              CSV Spreadsheet
            </option>
          </select>
        </div>

        <div>
          <label
            style={{
              display: "block",
              color: "var(--text-secondary)",
              fontSize: 12,
              marginBottom: 6,
            }}
          >
            Email Report To (Optional)
          </label>
          <input
            type="email"
            placeholder="name@company.com"
            style={inputStyle}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </div>

        <button
          disabled={busy}
          style={{
            marginTop: 8,
            padding: "12px",
            background: busy
              ? "rgba(255,255,255,0.1)"
              : "linear-gradient(135deg, #3b82f6 0%, #2563eb 100%)",
            border: "none",
            color: "white",
            borderRadius: 8,
            fontWeight: 600,
            cursor: busy ? "not-allowed" : "pointer",
            transition: "all 0.2s",
          }}
          onClick={submit}
        >
          {busy ? (
            <span
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: 8,
              }}
            >
              <span
                className="spinner"
                style={{
                  width: 16,
                  height: 16,
                  border: "2px solid rgba(255,255,255,0.3)",
                  borderTopColor: "white",
                  borderRadius: "50%",
                  animation: "spin 1s linear infinite",
                }}
              ></span>
              Generating Report...
            </span>
          ) : (
            "Generate Report"
          )}
        </button>
      </div>

      {error && (
        <div
          style={{
            marginTop: 16,
            padding: 12,
            background: "rgba(239, 68, 68, 0.1)",
            border: "1px solid rgba(239, 68, 68, 0.2)",
            borderRadius: 8,
            color: "#ef4444",
            fontSize: 13,
          }}
        >
          {error}
        </div>
      )}

      {status && status !== "done" && !error && (
        <div
          style={{
            marginTop: 16,
            color: "var(--text-secondary)",
            fontSize: 13,
            textAlign: "center",
          }}
        >
          Status:{" "}
          <span style={{ color: "#3b82f6", textTransform: "capitalize" }}>
            {status}
          </span>
        </div>
      )}

      {url && (
        <div
          style={{
            marginTop: 16,
            padding: 12,
            background: "rgba(32, 227, 178, 0.1)",
            border: "1px solid rgba(32, 227, 178, 0.2)",
            borderRadius: 8,
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <span style={{ color: "#20e3b2", fontSize: 13, fontWeight: 500 }}>
            Report Ready!
          </span>
          <button
            onClick={download}
            style={{
              background: "none",
              border: "none",
              color: "#20e3b2",
              fontWeight: 600,
              cursor: "pointer",
              fontSize: 13,
            }}
          >
            Download Again
          </button>
        </div>
      )}

      <style>{`
        @keyframes spin { to { transform: rotate(360deg); } }
        select option { background-color: #1e293b; color: white; }
      `}</style>
    </div>
  );
}
