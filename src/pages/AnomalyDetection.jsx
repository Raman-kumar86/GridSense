import React, { useState, useEffect } from "react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ReferenceArea,
} from "recharts";
import PremiumGuard from "../components/PremiumGuard";

export default function AnomalyDetection() {
  const [data, setData] = useState([]);
  const [anomalyStatus, setAnomalyStatus] = useState(null); // null, 'normal', 'theft'
  const [loading, setLoading] = useState(false);
  const [alertMessage, setAlertMessage] = useState("");

  // Fetch initial data
  const fetchData = async () => {
    try {
      const res = await fetch("http://localhost:5001/data");
      const json = await res.json();
      // Format date for chart
      const formatted = json.map((item) => ({
        ...item,
        time: new Date(item.Date).getHours() + ":00",
      }));
      setData(formatted);
    } catch (error) {
      console.error("Failed to fetch data:", error);
    }
  };

  useEffect(() => {
    fetchData();
    // Poll every 5 seconds for updates
    const interval = setInterval(fetchData, 5000);
    return () => clearInterval(interval);
  }, []);

  const handleSimulateTheft = async () => {
    setLoading(true);
    setAlertMessage("Injecting malicious payload...");

    // Simulate a delay for dramatic effect
    await new Promise((r) => setTimeout(r, 1500));

    try {
      const res = await fetch("http://localhost:5001/predict", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ reading: 0.05 }), // Theft value
      });
      const result = await res.json();

      if (result.anomaly) {
        setAnomalyStatus("theft");
        setAlertMessage(
          `⚠️ SECURITY BREACH: ${result.message} (Confidence: ${result.confidence}%)`
        );

        // VISUAL UPDATE: Add the drop to the chart
        setData((prev) => [
          ...prev.slice(1),
          {
            time: "NOW",
            Usage_kWh: 0.05,
            isAnomaly: true, // Marker for custom dot
          },
        ]);
      } else {
        setAnomalyStatus("normal");
        setAlertMessage("System Normal. No anomalies detected.");
      }
    } catch (error) {
      setAlertMessage("Error connecting to ML Server.");
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setAnomalyStatus("normal");
    setAlertMessage("System Reset. Monitoring Active.");
  };

  // Dynamic Styles based on status
  const containerClass =
    anomalyStatus === "theft"
      ? "border-red-500 shadow-[0_0_50px_rgba(255,0,0,0.5)] animate-pulse"
      : "border-cyan-500/30 shadow-[0_0_20px_rgba(0,255,255,0.1)]";

  const statusColor =
    anomalyStatus === "theft" ? "text-red-500" : "text-cyan-400";
  const badgeText = anomalyStatus === "theft" ? "CRITICAL ALERT" : "SECURE";
  const badgeBg =
    anomalyStatus === "theft"
      ? "bg-red-500/20 border-red-500"
      : "bg-cyan-500/20 border-cyan-500";

  return (
    <PremiumGuard>
      <div className="p-6 md:p-8 min-h-full bg-transparent text-gray-200 font-sans relative overflow-hidden pb-20">
        {/* Background Grid Effect */}
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            backgroundImage:
              "linear-gradient(rgba(0, 255, 255, 0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(0, 255, 255, 0.03) 1px, transparent 1px)",
            backgroundSize: "40px 40px",
          }}
        ></div>

        <div
          className={`relative z-10 bg-slate-900/80 backdrop-blur-xl border ${containerClass} rounded-2xl p-6 transition-all duration-500`}
        >
          {/* Header */}
          <div className="flex justify-between items-start mb-8 border-b border-white/10 pb-4">
            <div>
              <h1 className="text-3xl font-bold tracking-tight text-white flex items-center gap-3">
                <span className="text-cyan-400">🛡️</span> Grid Security Monitor
              </h1>
              <p className="text-gray-400 mt-1 font-mono text-sm">
                Real-time Anomaly Detection & Theft Prevention System
              </p>
            </div>
            <div
              className={`px-4 py-2 rounded border ${badgeBg} backdrop-blur-md`}
            >
              <span
                className={`font-mono font-bold tracking-widest ${statusColor} animate-pulse`}
              >
                ● STATUS: {badgeText}
              </span>
            </div>
          </div>

          {/* Main Content Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Chart Section */}
            <div className="lg:col-span-2 bg-black/40 rounded-xl p-4 border border-white/5 relative">
              <h3 className="text-cyan-400 font-mono text-xs mb-4 uppercase tracking-wider border-l-2 border-cyan-500 pl-2">
                Live Power Usage Stream (24h)
              </h3>
              <div
                className="h-[400px] w-full"
                style={{ minHeight: 0, minWidth: 0 }}
              >
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={data}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#333" />
                    <XAxis
                      dataKey="time"
                      stroke="#666"
                      fontSize={12}
                      tickLine={false}
                    />
                    <YAxis stroke="#666" fontSize={12} tickLine={false} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "#000",
                        border: "1px solid #333",
                        borderRadius: "4px",
                      }}
                      itemStyle={{ color: "#00F5FF" }}
                    />
                    <Line
                      type="monotone"
                      dataKey="Usage_kWh"
                      stroke={anomalyStatus === "theft" ? "#FF0000" : "#00F5FF"}
                      strokeWidth={2}
                      dot={false}
                      activeDot={{ r: 6, fill: "#fff" }}
                      animationDuration={500}
                    />
                    {anomalyStatus === "theft" && (
                      <ReferenceArea
                        x1="00:00"
                        x2="23:00"
                        fill="red"
                        fillOpacity={0.1}
                      />
                    )}
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Control Panel */}
            <div className="flex flex-col gap-6">
              {/* Stats Card */}
              <div className="bg-black/40 rounded-xl p-6 border border-white/5">
                <div className="text-gray-400 text-xs font-mono uppercase mb-2">
                  Network Load
                </div>
                <div className="text-4xl font-bold text-white mb-1">
                  1.24 <span className="text-lg text-gray-500">kW</span>
                </div>
                <div className="text-green-400 text-sm flex items-center gap-1">
                  <span>▲</span> 2.4% vs Avg
                </div>
              </div>

              {/* Alert Box */}
              <div
                className={`rounded-xl p-6 border ${
                  anomalyStatus === "theft"
                    ? "bg-red-900/20 border-red-500/50"
                    : "bg-slate-800/50 border-white/5"
                } min-h-[120px] transition-colors duration-300`}
              >
                <h4
                  className={`text-sm font-bold uppercase mb-2 ${statusColor} flex items-center gap-2`}
                >
                  {anomalyStatus === "theft"
                    ? "⚠️ SECURITY ALERT"
                    : "ℹ️ SYSTEM LOG"}
                </h4>
                <p className="font-mono text-sm text-gray-300 leading-relaxed">
                  {alertMessage || "Waiting for incoming telemetry..."}
                </p>
              </div>

              {/* Comparison Analysis Card - Only Visible on Anomaly */}
              {anomalyStatus === "theft" && (
                <div className="bg-red-500/10 border border-red-500/50 p-4 rounded-lg animate-in fade-in slide-in-from-right-10 duration-500">
                  <h4 className="text-red-400 font-bold mb-3 flex items-center justify-between">
                    <span>📊 LIVE COMPARISON</span>
                    <span className="text-xs bg-red-500 text-black px-2 py-1 rounded">
                      MATCH: 0%
                    </span>
                  </h4>

                  <div className="flex items-center justify-between text-sm font-mono">
                    <div className="text-gray-400">
                      <p className="mb-1">EXPECTED BASELINE</p>
                      <p className="text-xl text-green-400">
                        ~ 4.00 <span className="text-xs">kWh</span>
                      </p>
                    </div>

                    <div className="text-2xl text-gray-600">vs</div>

                    <div className="text-right">
                      <p className="text-gray-400 mb-1">DETECTED VALUE</p>
                      <p className="text-xl text-red-500 font-bold animate-pulse">
                        0.05 <span className="text-xs">kWh</span>
                      </p>
                    </div>
                  </div>

                  <div className="mt-3 text-xs text-red-300 bg-black/30 p-2 rounded border-l-2 border-red-500">
                    "Energy usage dropped by 98% instantly. Confirming meter
                    bypass attempt."
                  </div>
                </div>
              )}

              {/* Actions */}
              <div className="mt-auto flex flex-col gap-3">
                <button
                  onClick={handleSimulateTheft}
                  disabled={loading}
                  className="w-full py-4 bg-red-600 hover:bg-red-700 text-white font-bold rounded-lg shadow-lg shadow-red-900/50 transition-all active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed group relative overflow-hidden"
                >
                  <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20 mix-blend-overlay"></div>
                  <span className="relative z-10 flex items-center justify-center gap-2">
                    {loading ? (
                      <span className="animate-spin h-5 w-5 border-2 border-white border-t-transparent rounded-full"></span>
                    ) : (
                      <>
                        <i className="fas fa-skull-crossbones"></i> SIMULATE
                        THEFT ATTACK
                      </>
                    )}
                  </span>
                </button>

                {anomalyStatus === "theft" && (
                  <button
                    onClick={handleReset}
                    className="w-full py-3 bg-cyan-600/20 hover:bg-cyan-600/30 text-cyan-400 border border-cyan-500/50 rounded-lg transition-colors font-mono text-sm"
                  >
                    RESET SYSTEM
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </PremiumGuard>
  );
}
