import React, { useState, useEffect } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  ResponsiveContainer,
  CartesianGrid,
  Tooltip,
} from "recharts";
import { getUtilityRates } from "../services/nrelApi";
import {
  getUserLocation,
  getDefaultLocation,
} from "../services/locationService";

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div
        className="glass-light"
        style={{
          padding: "12px 16px",
          borderRadius: "12px",
          boxShadow: "0 8px 24px rgba(0,0,0,0.4)",
          border: "1px solid rgba(255,255,255,0.15)",
        }}
      >
        <p
          style={{
            margin: 0,
            fontWeight: "600",
            color: "var(--text-primary)",
            fontSize: "13px",
          }}
        >
          {label}
        </p>
        <p
          style={{
            margin: "4px 0 0 0",
            color: "#20e3b2",
            fontSize: "12px",
            fontWeight: "500",
          }}
        >
          Cost: ₹{payload[0].value}
        </p>
      </div>
    );
  }
  return null;
};

const CostChart = ({ data }) => {
  return (
    <div
      style={{ height: "300px", padding: "24px", width: "100%", minWidth: 0 }}
    >
      <ResponsiveContainer width="100%" height="100%">
        <BarChart
          data={data}
          margin={{ top: 20, right: 30, left: 20, bottom: 20 }}
        >
          <CartesianGrid
            strokeDasharray="3 3"
            stroke="rgba(255,255,255,0.08)"
          />
          <XAxis
            dataKey="name"
            axisLine={false}
            tickLine={false}
            tick={{ fill: "#ffffff", fontSize: "12px", fontWeight: "500" }}
          />
          <YAxis
            axisLine={false}
            tickLine={false}
            tick={{ fill: "#ffffff", fontSize: "12px", fontWeight: "500" }}
            tickFormatter={(value) => `₹${value}`}
          />
          <Bar
            dataKey="cost"
            fill="#20e3b2"
            radius={[6, 6, 0, 0]}
            style={{
              filter: "drop-shadow(0 4px 8px rgba(32, 227, 178, 0.3))",
            }}
          />
          <Tooltip content={<CustomTooltip />} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
};

const CostSummary = ({ period, data, utilityRate }) => {
  const totalCost = data.reduce((sum, d) => sum + d.cost, 0);
  const dailyCost = period === "TODAY" ? totalCost : totalCost / 30;
  const predictedCost = totalCost * 1.05;

  return (
    <div
      style={{
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
        gap: "20px",
        padding: "24px",
      }}
    >
      <div className="glass-light">
        <div
          style={{
            color: "var(--text-secondary)",
            fontSize: "13px",
            marginBottom: "12px",
            fontWeight: "500",
          }}
        >
          {period === "TODAY"
            ? "Today"
            : period === "MONTH"
            ? "This Month"
            : "This Year"}
        </div>
        <div
          style={{
            color: "var(--text-primary)",
            fontSize: "28px",
            fontWeight: "700",
            marginBottom: "8px",
          }}
        >
          ₹{totalCost.toFixed(2)}
        </div>
        <div
          style={{
            color: "#20e3b2",
            fontSize: "12px",
            fontWeight: "500",
            display: "flex",
            alignItems: "center",
          }}
        >
          <span style={{ marginRight: "4px" }}>↓</span> 12% from last month
        </div>
      </div>

      <div className="glass-light">
        <div
          style={{
            color: "var(--text-secondary)",
            fontSize: "13px",
            marginBottom: "12px",
            fontWeight: "500",
          }}
        >
          Average Daily
        </div>
        <div
          style={{
            color: "var(--text-primary)",
            fontSize: "28px",
            fontWeight: "700",
            marginBottom: "8px",
          }}
        >
          ₹{dailyCost.toFixed(2)}
        </div>
        <div
          style={{
            color: "var(--text-secondary)",
            fontSize: "12px",
            fontWeight: "500",
          }}
        >
          per day
        </div>
      </div>

      <div className="glass-light">
        <div
          style={{
            color: "var(--text-secondary)",
            fontSize: "13px",
            marginBottom: "12px",
            fontWeight: "500",
          }}
        >
          Predicted Next Month
        </div>
        <div
          style={{
            color: "var(--text-primary)",
            fontSize: "28px",
            fontWeight: "700",
            marginBottom: "8px",
          }}
        >
          ₹{predictedCost.toFixed(2)}
        </div>
        <div
          style={{
            color: "#f59e0b",
            fontSize: "12px",
            fontWeight: "500",
            display: "flex",
            alignItems: "center",
          }}
        >
          <span style={{ marginRight: "4px" }}>↑</span> 5% increase
        </div>
      </div>
    </div>
  );
};

const CostBreakdown = () => {
  const breakdown = [
    { name: "Heating & Cooling", percentage: 45, cost: 35.1, color: "#ef4444" },
    { name: "Water Heating", percentage: 25, cost: 19.5, color: "#f59e0b" },
    { name: "Appliances", percentage: 20, cost: 15.6, color: "#20e3b2" },
    { name: "Lighting", percentage: 10, cost: 7.8, color: "#3b82f6" },
  ];

  return (
    <div style={{ padding: "24px" }}>
      <div
        style={{ display: "flex", alignItems: "center", marginBottom: "24px" }}
      >
        <div className="status-dot"></div>
        <h2 className="card-title">Cost Breakdown</h2>
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
        {breakdown.map((item, index) => (
          <div
            key={index}
            className="glass-light"
            style={{ padding: "16px", borderRadius: "12px" }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
              }}
            >
              <div style={{ display: "flex", alignItems: "center", flex: 1 }}>
                <div
                  style={{
                    width: "12px",
                    height: "12px",
                    backgroundColor: item.color,
                    borderRadius: "50%",
                    marginRight: "12px",
                    boxShadow: `0 0 8px ${item.color}40`,
                  }}
                ></div>
                <span
                  style={{
                    color: "var(--text-primary)",
                    fontSize: "14px",
                    fontWeight: "500",
                  }}
                >
                  {item.name}
                </span>
              </div>
              <div style={{ textAlign: "right" }}>
                <div
                  style={{
                    color: "var(--text-primary)",
                    fontSize: "16px",
                    fontWeight: "700",
                  }}
                >
                  ₹{item.cost}
                </div>
                <div
                  style={{
                    color: "var(--text-secondary)",
                    fontSize: "12px",
                    fontWeight: "500",
                  }}
                >
                  {item.percentage}%
                </div>
              </div>
            </div>
            <div
              style={{
                height: "4px",
                backgroundColor: "rgba(255, 255, 255, 0.1)",
                borderRadius: "2px",
                marginTop: "12px",
                overflow: "hidden",
              }}
            >
              <div
                style={{
                  height: "100%",
                  backgroundColor: item.color,
                  borderRadius: "2px",
                  width: `${item.percentage}%`,
                  boxShadow: `0 0 4px ${item.color}60`,
                }}
              ></div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

const Cost = ({ apiKey }) => {
  const [utilityData, setUtilityData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [location, setLocation] = useState(null);
  const [chartData, setChartData] = useState([]);
  const [apiStatus, setApiStatus] = useState(null);
  const [period, setPeriod] = useState("MONTH");

  useEffect(() => {}, [apiKey]);

  useEffect(() => {
    const fetchUtilityData = async () => {
      try {
        setLoading(true);
        setError(null);

        // Get user location
        let userLocation;
        try {
          userLocation = await getUserLocation();
        } catch (locationError) {
          console.warn(
            "Geolocation failed, using default location:",
            locationError
          );
          userLocation = getDefaultLocation();
        }

        setLocation(userLocation);

        // Get utility rates
        let utilityRates;
        if (apiKey) {
          try {
            utilityRates = await getUtilityRates(
              userLocation.latitude,
              userLocation.longitude,
              apiKey
            );
          } catch (apiError) {
            console.warn("NREL API failed, using mock data:", apiError);
            // Fallback to mock data
            utilityRates = {
              utility_name: "Demo Electric Utility",
              residential: 0.12,
              commercial: 0.1,
              industrial: 0.08,
            };
          }
        } else {
          // Use mock data if no API key
          utilityRates = {
            utility_name: "Demo Electric Utility",
            residential: 0.12,
            commercial: 0.1,
            industrial: 0.08,
          };
        }

        setUtilityData(utilityRates);

        const generateData = (p) => {
          if (p === "TODAY") {
            const hours = Array.from({ length: 24 }, (_, i) => i);
            const base = 1.2;
            return hours.map((h) => {
              const usage = base * (h >= 7 && h <= 21 ? 1.2 : 0.8);
              return {
                name: `${String(h).padStart(2, "0")}:00`,
                cost: Math.round(usage * utilityRates.residential * 100) / 100,
                usage,
              };
            });
          }
          if (p === "YEAR") {
            const months = [
              "Jan",
              "Feb",
              "Mar",
              "Apr",
              "May",
              "Jun",
              "Jul",
              "Aug",
              "Sep",
              "Oct",
              "Nov",
              "Dec",
            ];
            const baseUsage = [
              450, 480, 420, 380, 350, 320, 360, 400, 420, 460, 480, 500,
            ];
            return months.map((m, i) => ({
              name: m,
              cost: Math.round(baseUsage[i] * utilityRates.residential),
              usage: baseUsage[i],
            }));
          }
          const days = Array.from({ length: 30 }, (_, i) => i + 1);
          return days.map((d) => {
            const usage = 28 + Math.random() * 8;
            return {
              name: `Day ${d}`,
              cost: Math.round(usage * utilityRates.residential * 100) / 100,
              usage,
            };
          });
        };

        setChartData(generateData(period));
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchUtilityData();
  }, [apiKey, period]);
  return (
    <div
      style={{
        padding: "32px",
        background: "linear-gradient(135deg, #0f172a 0%, #1e293b 100%)",
        minHeight: "100vh",
      }}
    >
      <div style={{ marginBottom: "32px" }}>
        <h1
          style={{
            color: "var(--text-primary)",
            fontSize: "32px",
            fontWeight: "700",
            marginBottom: "8px",
            letterSpacing: "-0.02em",
          }}
        >
          Cost Analysis
        </h1>
        <p
          style={{
            color: "var(--text-secondary)",
            fontSize: "16px",
            fontWeight: "500",
          }}
        >
          {utilityData
            ? `Utility: ${utilityData.utility_name} | Rate: ₹${utilityData.residential}/kWh`
            : "Track your energy costs and identify savings opportunities"}
        </p>
        {apiStatus && (
          <div
            style={{ display: "flex", alignItems: "center", marginTop: "8px" }}
          >
            <div
              className="status-dot"
              style={{
                backgroundColor: apiStatus === "api" ? "#20e3b2" : "#f59e0b",
                marginRight: "8px",
                width: "6px",
                height: "6px",
              }}
            ></div>
            <span style={{ color: "var(--text-secondary)", fontSize: "12px" }}>
              {apiStatus === "api" ? "Using Real API Data" : "Using Demo Data"}
            </span>
          </div>
        )}
        {location && (
          <p
            style={{
              color: "var(--text-secondary)",
              fontSize: "14px",
              marginTop: "4px",
            }}
          >
            Location: {location.latitude.toFixed(2)}°,{" "}
            {location.longitude.toFixed(2)}°
          </p>
        )}
        {utilityData && (
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
              gap: "12px",
              marginTop: "16px",
            }}
          >
            <div className="glass-light" style={{ padding: "12px" }}>
              <div style={{ color: "var(--text-secondary)", fontSize: 12 }}>
                Renewables
              </div>
              <div
                style={{
                  color: "var(--text-primary)",
                  fontSize: 20,
                  fontWeight: 700,
                }}
              >
                {utilityData.renewable_share ?? 0}%
              </div>
            </div>
            <div className="glass-light" style={{ padding: "12px" }}>
              <div style={{ color: "var(--text-secondary)", fontSize: 12 }}>
                Avg Demand
              </div>
              <div
                style={{
                  color: "var(--text-primary)",
                  fontSize: 20,
                  fontWeight: 700,
                }}
              >
                {utilityData.avg_demand_mw ?? 0} MW
              </div>
            </div>
            <div className="glass-light" style={{ padding: "12px" }}>
              <div style={{ color: "var(--text-secondary)", fontSize: 12 }}>
                Outages
              </div>
              <div
                style={{
                  color: "var(--text-primary)",
                  fontSize: 20,
                  fontWeight: 700,
                }}
              >
                {utilityData.avg_outage_minutes ?? 0} min/mo
              </div>
            </div>
            <div className="glass-light" style={{ padding: "12px" }}>
              <div style={{ color: "var(--text-secondary)", fontSize: 12 }}>
                Grid
              </div>
              <div
                style={{
                  color: "var(--text-primary)",
                  fontSize: 20,
                  fontWeight: 700,
                }}
              >
                {utilityData.grid_frequency_hz ?? 50} Hz
              </div>
            </div>
          </div>
        )}
      </div>

      <div
        style={{
          display: "flex",
          justifyContent: "flex-end",
          marginBottom: "24px",
        }}
      >
        <div className="segmented-control">
          <button
            className={period === "TODAY" ? "active" : ""}
            onClick={() => setPeriod("TODAY")}
          >
            TODAY
          </button>
          <button
            className={period === "MONTH" ? "active" : ""}
            onClick={() => setPeriod("MONTH")}
          >
            MONTH
          </button>
          <button
            className={period === "YEAR" ? "active" : ""}
            onClick={() => setPeriod("YEAR")}
          >
            YEAR
          </button>
        </div>
      </div>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(400px, 1fr))",
          gap: "24px",
          marginBottom: "24px",
        }}
      >
        <div className="glass-card">
          <div
            style={{
              padding: "24px",
              borderBottom: "1px solid rgba(255,255,255,0.1)",
              display: "flex",
              alignItems: "center",
            }}
          >
            <div className="status-dot"></div>
            <h2 className="card-title">Cost Trend</h2>
          </div>
          <CostChart data={chartData} />
        </div>

        <div className="glass-card">
          <div
            style={{
              padding: "24px",
              borderBottom: "1px solid rgba(255,255,255,0.1)",
              display: "flex",
              alignItems: "center",
            }}
          >
            <div className="status-dot"></div>
            <h2 className="card-title">Cost Summary</h2>
          </div>
          <CostSummary
            period={period}
            data={chartData}
            utilityRate={utilityData?.residential || 0.12}
          />
        </div>
      </div>

      <div className="glass-card">
        <CostBreakdown />
      </div>
    </div>
  );
};

export default Cost;
