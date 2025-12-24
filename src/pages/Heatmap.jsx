import React, { useEffect, useState } from "react";
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from "recharts";
import RealtimeHeatmap from "../components/RealtimeHeatmap.jsx";
import { onTelemetry, onPositionUpdate } from "../services/socket";
import { getPositions } from "../services/api";
import { mockUtilityData } from "../data/mockUtilityData";
import { useRef } from "react";

export default function Heatmap() {
  const [events, setEvents] = useState([]);
  const [summary, setSummary] = useState({ ok: 0, warning: 0, critical: 0 });
  const [positions, setPositions] = useState([]);
  const mockStarted = useRef(false);
  const mockInterval = useRef(null);
  const mockWatch = useRef(null);

  useEffect(() => {
    getPositions()
      .then(setPositions)
      .catch(() => setPositions([]));
    const offT = onTelemetry((p) => {
      setEvents((prev) =>
        [
          {
            t: p.timestamp,
            id: p.positionId,
            v: Math.round(p.voltage),
            c: Math.round(p.current),
            s: p.status,
          },
          ...prev,
        ].slice(0, 15)
      );
      setSummary((prev) => ({
        ok: prev.ok + (p.status === "OK" ? 1 : 0),
        warning: prev.warning + (p.status === "WARNING" ? 1 : 0),
        critical: prev.critical + (p.status === "CRITICAL" ? 1 : 0),
      }));
    });
    const offP = onPositionUpdate(() => {});
    mockWatch.current = setTimeout(() => {
      if (!mockStarted.current) {
        mockStarted.current = true;
        const entries = Object.entries(mockUtilityData).filter(
          ([, r]) => typeof r.lat === "number" && typeof r.lon === "number"
        );
        mockInterval.current = setInterval(() => {
          const pick = entries[Math.floor(Math.random() * entries.length)][1];
          const s = ["OK", "WARNING", "CRITICAL"][
            Math.floor(Math.random() * 3)
          ];
          const e = {
            t: Date.now(),
            id: pick.utility_name,
            v: Math.round(220 + Math.random() * 5),
            c: Math.round(5 + Math.random() * 2),
            s,
          };
          setEvents((prev) => [e, ...prev].slice(0, 15));
          setSummary((prev) => ({
            ok: prev.ok + (s === "OK" ? 1 : 0),
            warning: prev.warning + (s === "WARNING" ? 1 : 0),
            critical: prev.critical + (s === "CRITICAL" ? 1 : 0),
          }));
        }, 1500);
      }
    }, 1800);
    return () => {
      offT && offT();
      offP && offP();
      if (mockWatch.current) {
        clearTimeout(mockWatch.current);
        mockWatch.current = null;
      }
      if (mockInterval.current) {
        clearInterval(mockInterval.current);
        mockInterval.current = null;
      }
    };
  }, []);

  return (
    <div
      style={{
        padding: "32px",
        backgroundColor: "#0f172a",
        minHeight: "100vh",
      }}
    >
      <div
        style={{ marginBottom: "16px", display: "flex", alignItems: "center" }}
      >
        <div className="status-dot"></div>
        <h2 className="card-title" style={{ marginLeft: 8 }}>
          Realtime Heatmap
        </h2>
      </div>
      <div className="glass-card" style={{ padding: 16, marginBottom: 16 }}>
        <RealtimeHeatmap />
      </div>
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))",
          gap: 16,
        }}
      >
        <div className="glass-light" style={{ padding: 16, borderRadius: 12 }}>
          <div style={{ color: "white", fontWeight: 700, marginBottom: 16 }}>
            Status Totals
          </div>
          <div style={{ height: 180, marginBottom: 16 }}>
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={[
                    { name: "OK", value: summary.ok, color: "#20e3b2" },
                    {
                      name: "Warning",
                      value: summary.warning,
                      color: "#f59e0b",
                    },
                    {
                      name: "Critical",
                      value: summary.critical,
                      color: "#ef4444",
                    },
                  ]}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {[
                    { name: "OK", value: summary.ok, color: "#20e3b2" },
                    {
                      name: "Warning",
                      value: summary.warning,
                      color: "#f59e0b",
                    },
                    {
                      name: "Critical",
                      value: summary.critical,
                      color: "#ef4444",
                    },
                  ].map((entry, index) => (
                    <Cell
                      key={`cell-${index}`}
                      fill={entry.color}
                      stroke={entry.color}
                    />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#0f172a",
                    border: "1px solid rgba(255,255,255,0.1)",
                    borderRadius: 8,
                  }}
                  itemStyle={{ color: "white" }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(3, 1fr)",
              gap: 8,
            }}
          >
            <div
              style={{
                background: "rgba(32, 227, 178, 0.1)",
                border: "1px solid rgba(32, 227, 178, 0.2)",
                borderRadius: 8,
                padding: 12,
                textAlign: "center",
              }}
            >
              <div style={{ color: "#20e3b2", fontSize: 20, fontWeight: 700 }}>
                {summary.ok}
              </div>
              <div style={{ color: "#20e3b2", fontSize: 10, opacity: 0.8 }}>
                OK
              </div>
            </div>
            <div
              style={{
                background: "rgba(245, 158, 11, 0.1)",
                border: "1px solid rgba(245, 158, 11, 0.2)",
                borderRadius: 8,
                padding: 12,
                textAlign: "center",
              }}
            >
              <div style={{ color: "#f59e0b", fontSize: 20, fontWeight: 700 }}>
                {summary.warning}
              </div>
              <div style={{ color: "#f59e0b", fontSize: 10, opacity: 0.8 }}>
                WARN
              </div>
            </div>
            <div
              style={{
                background: "rgba(239, 68, 68, 0.1)",
                border: "1px solid rgba(239, 68, 68, 0.2)",
                borderRadius: 8,
                padding: 12,
                textAlign: "center",
              }}
            >
              <div style={{ color: "#ef4444", fontSize: 20, fontWeight: 700 }}>
                {summary.critical}
              </div>
              <div style={{ color: "#ef4444", fontSize: 10, opacity: 0.8 }}>
                CRIT
              </div>
            </div>
          </div>
          <div style={{ marginTop: 16, textAlign: "center" }}>
            <div style={{ color: "var(--text-secondary)", fontSize: 12 }}>
              System Health Score
            </div>
            <div style={{ color: "white", fontSize: 24, fontWeight: 700 }}>
              {Math.round(
                (summary.ok /
                  (summary.ok + summary.warning + summary.critical || 1)) *
                  100
              )}
              %
            </div>
          </div>
        </div>
        <div className="glass-light" style={{ padding: 16, borderRadius: 12 }}>
          <div style={{ color: "white", fontWeight: 700, marginBottom: 8 }}>
            Recent Telemetry
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
            {events.map((e, i) => (
              <div
                key={i}
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  color: "var(--text-secondary)",
                  fontSize: 12,
                }}
              >
                <span>{new Date(e.t).toLocaleTimeString()}</span>
                <span>{e.id}</span>
                <span>
                  {e.v}V/{e.c}A
                </span>
                <span
                  style={{
                    color:
                      e.s === "CRITICAL"
                        ? "#ef4444"
                        : e.s === "WARNING"
                        ? "#f59e0b"
                        : "#20e3b2",
                  }}
                >
                  {e.s}
                </span>
              </div>
            ))}
            {events.length === 0 && (
              <div style={{ color: "var(--text-secondary)" }}>
                Listening for updates…
              </div>
            )}
          </div>

          {/* Telemetry Summary */}
          <div
            style={{
              marginTop: 16,
              paddingTop: 16,
              borderTop: "1px solid rgba(255,255,255,0.1)",
              display: "grid",
              gridTemplateColumns: "1fr 1fr",
              gap: 12,
            }}
          >
            <div>
              <div
                style={{
                  color: "var(--text-secondary)",
                  fontSize: 11,
                  marginBottom: 4,
                }}
              >
                Avg Voltage
              </div>
              <div style={{ color: "white", fontWeight: 600, fontSize: 16 }}>
                {events.length > 0
                  ? Math.round(
                      events.reduce((acc, e) => acc + e.v, 0) / events.length
                    )
                  : 0}
                V
              </div>
            </div>
            <div>
              <div
                style={{
                  color: "var(--text-secondary)",
                  fontSize: 11,
                  marginBottom: 4,
                }}
              >
                Avg Current
              </div>
              <div style={{ color: "white", fontWeight: 600, fontSize: 16 }}>
                {events.length > 0
                  ? Math.round(
                      events.reduce((acc, e) => acc + e.c, 0) / events.length
                    )
                  : 0}
                A
              </div>
            </div>
            <div
              style={{
                gridColumn: "span 2",
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                marginTop: 4,
              }}
            >
              <span style={{ color: "var(--text-secondary)", fontSize: 10 }}>
                Events: {events.length}
              </span>
              <span style={{ color: "#20e3b2", fontSize: 10 }}>Live</span>
            </div>
          </div>
        </div>
        <div className="glass-light" style={{ padding: 16, borderRadius: 12 }}>
          <div style={{ color: "white", fontWeight: 700, marginBottom: 16 }}>
            Positions Status
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            {positions.map((p) => (
              <div
                key={p.id}
                style={{
                  backgroundColor: "rgba(255,255,255,0.03)",
                  padding: 12,
                  borderRadius: 8,
                }}
              >
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    marginBottom: 8,
                  }}
                >
                  <span
                    style={{ color: "white", fontWeight: 600, fontSize: 13 }}
                  >
                    {p.name}
                  </span>
                  <span
                    style={{
                      color:
                        p.health > 0.8
                          ? "#20e3b2"
                          : p.health > 0.5
                          ? "#f59e0b"
                          : "#ef4444",
                      fontSize: 12,
                      fontWeight: 600,
                    }}
                  >
                    {Math.round(p.health * 100)}% Health
                  </span>
                </div>

                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    fontSize: 11,
                    color: "var(--text-secondary)",
                    marginBottom: 4,
                  }}
                >
                  <span>Grid Load</span>
                  <span>{Math.round(p.health * 80 + 10)}%</span>
                </div>
                <div
                  style={{
                    height: 4,
                    background: "rgba(255,255,255,0.1)",
                    borderRadius: 2,
                    marginBottom: 8,
                  }}
                >
                  <div
                    style={{
                      height: "100%",
                      width: `${Math.round(p.health * 80 + 10)}%`,
                      background: p.health > 0.8 ? "#20e3b2" : "#f59e0b",
                      borderRadius: 2,
                    }}
                  ></div>
                </div>

                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    fontSize: 11,
                  }}
                >
                  <span style={{ color: "var(--text-secondary)" }}>
                    Complaints: {p.complaints}
                  </span>
                  <span style={{ color: "var(--text-secondary)" }}>
                    Eff: {Math.round(90 + Math.random() * 8)}%
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
        <div className="glass-light" style={{ padding: 16, borderRadius: 12 }}>
          <div style={{ color: "white", fontWeight: 700, marginBottom: 8 }}>
            Regional Energy Metrics
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
            {Object.entries(mockUtilityData).map(([name, r]) => (
              <div
                key={name}
                style={{
                  display: "grid",
                  gridTemplateColumns: "1.2fr 0.8fr 0.8fr 1fr",
                  gap: 8,
                  color: "var(--text-secondary)",
                  fontSize: 12,
                }}
              >
                <span>{name}</span>
                <span>Renewables: {r.renewable_share}%</span>
                <span>Demand: {r.avg_demand_mw} MW</span>
                <span>Outages: {r.avg_outage_minutes} min/mo</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
