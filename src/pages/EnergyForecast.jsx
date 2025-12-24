import React, { useState, useEffect } from "react";
// Premium Forecast Component
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Area,
  ComposedChart,
} from "recharts";
import PremiumGuard from "../components/PremiumGuard";

export default function EnergyForecast() {
  const [data, setData] = useState([]);
  const [bill, setBill] = useState(0);
  const [savings, setSavings] = useState(0);
  const [loading, setLoading] = useState(true);
  const [modelInfo, setModelInfo] = useState(null);
  const [recommendations, setRecommendations] = useState([]);

  useEffect(() => {
    fetchForecast();
  }, []);

  const fetchForecast = async () => {
    try {
      setLoading(true);
      const res = await fetch("http://localhost:5001/forecast", {
        method: "POST", // Using POST as per requirement, though GET fits better conceptually
        headers: { "Content-Type": "application/json" },
      });
      const json = await res.json();

      // Transform for Chart
      // Combine history and forecast into a single timeline
      // History points: { day: 1..30, history: val }
      // Forecast points: { day: 31..60, forecast: val }

      const chartData = [];

      // Add History
      json.history.forEach((val, i) => {
        chartData.push({
          day: i + 1,
          history: val,
          forecast: null, // Gap
        });
      });

      // Connect the dots: Start forecast at the last history point
      // Note: Recharts curveMonotone helps smooth this, but ideally we add one overlapping point
      // chartData.push({ day: 30, history: json.history[29], forecast: json.history[29] });

      // Add Forecast
      json.forecast.forEach((val, i) => {
        chartData.push({
          day: 30 + i + 1,
          history: null,
          forecast: val,
        });
      });

      setData(chartData);
      setBill(json.predicted_bill);
      setSavings(json.savings_opportunity);
      setModelInfo(json.dataset_info);
      setRecommendations(json.recommendations || []);
    } catch (err) {
      console.error("Forecast Error:", err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <PremiumGuard>
      <div className="p-6 md:p-8 min-h-full bg-transparent text-gray-200 font-sans relative overflow-hidden pb-20">
        {/* Ambient Glows */}
        <div className="absolute top-[-20%] left-[-10%] w-[500px] h-[500px] bg-purple-600/20 rounded-full blur-[120px] pointer-events-none"></div>
        <div className="absolute bottom-[-20%] right-[-10%] w-[500px] h-[500px] bg-blue-600/20 rounded-full blur-[120px] pointer-events-none"></div>

        <div className="relative z-10 max-w-7xl mx-auto">
          {/* Header */}
          <div className="flex items-center gap-4 mb-8">
            <h1 className="text-3xl font-bold tracking-tight text-white">
              AI Predictive Analytics
            </h1>
            <span className="px-3 py-1 bg-gradient-to-r from-amber-400 to-yellow-600 text-black text-xs font-bold rounded-full shadow-[0_0_15px_rgba(251,191,36,0.5)] tracking-wider">
              PREMIUM
            </span>
          </div>

          {/* Main Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
            {/* Main Chart */}
            <div className="lg:col-span-3 bg-slate-900/40 backdrop-blur-xl border border-white/10 rounded-2xl p-6 shadow-2xl">
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-gray-400 font-mono text-sm uppercase">
                  Energy Usage Trajectory (60 Days)
                </h3>
                <div className="flex gap-4 text-xs font-mono">
                  <span className="flex items-center gap-2">
                    <span className="w-3 h-3 rounded-full bg-cyan-400"></span>{" "}
                    Historical
                  </span>
                  <span className="flex items-center gap-2">
                    <span className="w-3 h-3 rounded-full bg-purple-500"></span>{" "}
                    AI Forecast
                  </span>
                </div>
              </div>

              <div
                className="h-[400px] w-full"
                style={{ minHeight: "400px", minWidth: "100%" }}
              >
                {loading ? (
                  <div className="h-full w-full flex items-center justify-center">
                    <div className="animate-spin h-8 w-8 border-2 border-purple-500 border-t-transparent rounded-full"></div>
                  </div>
                ) : data.length > 0 ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <ComposedChart
                      data={data}
                      margin={{ top: 20, right: 20, left: 0, bottom: 0 }}
                    >
                      <defs>
                        <linearGradient
                          id="colorHistory"
                          x1="0"
                          y1="0"
                          x2="0"
                          y2="1"
                        >
                          <stop
                            offset="5%"
                            stopColor="#22d3ee"
                            stopOpacity={0.3}
                          />
                          <stop
                            offset="95%"
                            stopColor="#22d3ee"
                            stopOpacity={0}
                          />
                        </linearGradient>
                        <linearGradient
                          id="colorForecast"
                          x1="0"
                          y1="0"
                          x2="0"
                          y2="1"
                        >
                          <stop
                            offset="5%"
                            stopColor="#a855f7"
                            stopOpacity={0.3}
                          />
                          <stop
                            offset="95%"
                            stopColor="#a855f7"
                            stopOpacity={0}
                          />
                        </linearGradient>
                        {/* Confidence Interval Gradient */}
                        <linearGradient
                          id="colorConfidence"
                          x1="0"
                          y1="0"
                          x2="0"
                          y2="1"
                        >
                          <stop
                            offset="0%"
                            stopColor="#a855f7"
                            stopOpacity={0.1}
                          />
                          <stop
                            offset="100%"
                            stopColor="#a855f7"
                            stopOpacity={0.05}
                          />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="#ffffff10" />
                      <XAxis
                        dataKey="day"
                        stroke="#64748b"
                        tick={{ fontSize: 12 }}
                      />
                      <YAxis
                        stroke="#64748b"
                        tick={{ fontSize: 12 }}
                        unit=" kWh"
                      />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: "#0f172a",
                          border: "1px solid #334155",
                          borderRadius: "8px",
                        }}
                        labelStyle={{ color: "#94a3b8" }}
                      />

                      {/* Historical Area */}
                      <Area
                        type="monotone"
                        dataKey="history"
                        stroke="#22d3ee"
                        strokeWidth={3}
                        fillOpacity={1}
                        fill="url(#colorHistory)"
                        activeDot={{ r: 6, fill: "#fff" }}
                      />

                      {/* Forecast Line (Dashed) */}
                      <Area
                        type="monotone"
                        dataKey="forecast"
                        stroke="#a855f7"
                        strokeDasharray="5 5"
                        strokeWidth={3}
                        fill="url(#colorForecast)"
                        dot={{ fill: "#a855f7", r: 3 }}
                        activeDot={{ r: 6, fill: "#fff" }}
                      />
                    </ComposedChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="flex h-full items-center justify-center text-gray-500">
                    No Data Available
                  </div>
                )}
              </div>
            </div>

            {/* Insight Cards Column */}
            <div className="flex flex-col gap-6">
              {/* Bill Card */}
              <div className="bg-linear-to-br from-slate-800/80 to-slate-900/80 backdrop-blur-md border border-white/10 rounded-2xl p-6 relative overflow-hidden group">
                <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
                  <i className="fas fa-file-invoice-dollar text-6xl text-white"></i>
                </div>

                <h4 className="text-gray-400 text-xs font-mono uppercase mb-2">
                  Projected Month-End Bill
                </h4>
                <div className="flex items-baseline gap-1">
                  <span className="text-4xl font-bold text-white">
                    ₹{bill.toFixed(2)}
                  </span>
                </div>
                <div className="mt-4 text-xs text-green-400 bg-green-500/10 px-3 py-2 rounded border border-green-500/20 inline-block">
                  Based on current usage trends
                </div>
              </div>

              {/* Savings Opportunity */}
              <div className="bg-linear-to-br from-indigo-900/40 to-slate-900/80 backdrop-blur-md border border-indigo-500/30 rounded-2xl p-6 relative">
                <div className="absolute -top-3 -right-3">
                  <span className="flex h-6 w-6 relative">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-indigo-400 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-6 w-6 bg-indigo-500 items-center justify-center text-xs">
                      💡
                    </span>
                  </span>
                </div>

                <h4 className="text-indigo-300 text-xs font-bold uppercase mb-3">
                  AI Recommendations
                </h4>
                <ul className="text-sm text-gray-300 space-y-3 mb-4">
                  {recommendations.length > 0 ? (
                    recommendations.map((rec, i) => (
                      <li
                        key={i}
                        className="flex gap-2.5 items-start bg-white/5 p-2 rounded-lg"
                      >
                        <span className="text-indigo-400 mt-0.5">➢</span>
                        <span className="leading-snug">{rec}</span>
                      </li>
                    ))
                  ) : (
                    <p>Loading insights...</p>
                  )}
                </ul>
                <div className="p-3 bg-indigo-600/20 rounded-lg border border-indigo-500/30 flex items-center justify-between">
                  <span className="text-xs text-indigo-300">
                    ESTIMATED SAVINGS
                  </span>
                  <span className="text-lg font-bold text-white">
                    ₹{savings.toFixed(2)}
                  </span>
                </div>
              </div>

              {/* Accuracy Badge */}
              <div className="mt-auto text-center opacity-50 text-xs font-mono">
                MODEL CONFIDENCE: {modelInfo?.confidence || "87%"}
              </div>
            </div>
          </div>

          {/* Model Meta-Data Section */}
          {modelInfo && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-8">
              <div className="bg-slate-900/40 backdrop-blur-md border border-white/10 p-5 rounded-xl">
                <h4 className="text-gray-400 uppercase text-xs font-bold mb-2">
                  Dataset Source
                </h4>
                <p className="text-cyan-400 font-mono text-sm">
                  {modelInfo.source}
                </p>
                <p className="text-gray-500 text-xs mt-1">
                  Updates: Real-time (Telemetry)
                </p>
              </div>
              <div className="bg-slate-900/40 backdrop-blur-md border border-white/10 p-5 rounded-xl">
                <h4 className="text-gray-400 uppercase text-xs font-bold mb-2">
                  Algorithm Engine
                </h4>
                <p className="text-purple-400 font-mono text-sm">
                  {modelInfo.algorithm}
                </p>
                <p className="text-gray-500 text-xs mt-1">
                  Training: {modelInfo.training_period}
                </p>
              </div>
              <div className="bg-slate-900/40 backdrop-blur-md border border-white/10 p-5 rounded-xl">
                <h4 className="text-gray-400 uppercase text-xs font-bold mb-2">
                  Input Features
                </h4>
                <div className="flex flex-wrap gap-2">
                  {modelInfo.features.map((f) => (
                    <span
                      key={f}
                      className="px-2 py-1 bg-white/5 rounded text-[10px] text-gray-300 border border-white/5"
                    >
                      {f}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </PremiumGuard>
  );
}
