import React, { useEffect, useState } from "react";
import ReportGenerator from "../components/ReportGenerator.jsx";
import { listReports } from "../services/api.js";

export default function Reports() {
  const [files, setFiles] = useState([]);
  useEffect(() => {
    refreshList();
  }, []);

  const refreshList = () => {
    listReports()
      .then((res) => setFiles(res.files || []))
      .catch(() => setFiles([]));
  };

  const deleteReport = async (e, filename) => {
    e.preventDefault(); // Prevent download link click
    if (!window.confirm(`Delete ${filename}?`)) return;
    try {
      await fetch(`/api/reports/${filename}`, {
        method: "DELETE",
      });
      refreshList();
    } catch (err) {
      console.error("Failed to delete", err);
    }
  };

  const deleteAll = async () => {
    if (
      !window.confirm(
        "Are you sure you want to delete ALL reports? This cannot be undone."
      )
    )
      return;
    try {
      await fetch("/api/reports", { method: "DELETE" });
      refreshList();
    } catch (err) {
      console.error("Failed to delete all", err);
    }
  };

  return (
    <div
      style={{
        padding: "32px",
        backgroundColor: "#0f172a",
        minHeight: "100vh",
      }}
    >
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
        <ReportGenerator />
        <div className="glass-light" style={{ padding: 24, borderRadius: 16 }}>
          <div
            style={{
              color: "white",
              fontWeight: 700,
              marginBottom: 20,
              fontSize: 18,
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
            }}
          >
            <span>Available Reports</span>
            {files.length > 0 && (
              <button
                onClick={deleteAll}
                title="Delete All Reports"
                style={{
                  background: "rgba(220, 38, 38, 0.2)",
                  border: "1px solid rgba(220, 38, 38, 0.5)",
                  color: "#f87171",
                  borderRadius: 8,
                  padding: "6px 10px",
                  cursor: "pointer",
                  fontSize: 14,
                }}
              >
                <i className="fas fa-trash-alt"></i>
              </button>
            )}
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            {files.map((f) => (
              <a
                key={f.name}
                href={`/report-files/${f.name}`}
                download
                style={{
                  textDecoration: "none",
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  padding: "16px",
                  background: "rgba(255,255,255,0.03)",
                  border: "1px solid rgba(255,255,255,0.05)",
                  borderRadius: 12,
                  transition: "background 0.2s",
                }}
                onMouseOver={(e) =>
                  (e.currentTarget.style.background = "rgba(255,255,255,0.06)")
                }
                onMouseOut={(e) =>
                  (e.currentTarget.style.background = "rgba(255,255,255,0.03)")
                }
              >
                <div>
                  <div
                    style={{
                      color: "white",
                      fontWeight: 500,
                      fontSize: 14,
                      marginBottom: 4,
                    }}
                  >
                    {f.name}
                  </div>
                  <div style={{ color: "var(--text-secondary)", fontSize: 12 }}>
                    {new Date(f.mtime).toLocaleString()}
                  </div>
                </div>
                <div style={{ display: "flex", alignItems: "center" }}>
                  <div
                    style={{
                      width: 32,
                      height: 32,
                      borderRadius: "50%",
                      background: "rgba(255,255,255,0.1)",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      color: "white",
                    }}
                  >
                    ↓
                  </div>
                  {/* Delete Single Report */}
                  <button
                    onClick={(e) => deleteReport(e, f.name)}
                    title="Delete Report"
                    style={{
                      marginLeft: 12,
                      background: "none",
                      border: "none",
                      color: "#94a3b8",
                      cursor: "pointer",
                      fontSize: 16,
                      padding: 4,
                    }}
                    onMouseOver={(e) =>
                      (e.currentTarget.style.color = "#ef4444")
                    }
                    onMouseOut={(e) =>
                      (e.currentTarget.style.color = "#94a3b8")
                    }
                  >
                    <i className="fas fa-times"></i>
                  </button>
                </div>
              </a>
            ))}
            {files.length === 0 && (
              <div
                style={{
                  padding: 32,
                  textAlign: "center",
                  color: "var(--text-secondary)",
                  background: "rgba(255,255,255,0.02)",
                  borderRadius: 12,
                  border: "1px dashed rgba(255,255,255,0.1)",
                }}
              >
                No reports generated yet
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
