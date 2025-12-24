import React, { useEffect, useRef } from "react";
import {
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  LineChart,
  Line,
  ResponsiveContainer,
  CartesianGrid,
  Tooltip,
} from "recharts";
import dashboardData from "../mocks/dashboard.json";
import { getSolarData, getUtilityRates } from "../services/nrelApi";
import {
  getUserLocation,
  getDefaultLocation,
} from "../services/locationService";
// Removed AI Insights and Heatmap from Dashboard per request

// Custom dark-themed tooltip
const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-[#0f172a]/95 border border-white/20 rounded-lg p-2.5 text-white text-xs shadow-xl backdrop-blur-md relative z-[1000] pointer-events-none">
        <p className="m-0 font-semibold mb-1">{label}</p>
        {payload.map((entry, index) => (
          <div key={index} className="flex items-center my-0.5">
            <div
              className="w-2 h-2 rounded-full mr-1.5"
              style={{ backgroundColor: entry.color }}
            ></div>
            <span style={{ color: entry.color, fontWeight: "500" }}>
              {entry.name}: {entry.value}
            </span>
          </div>
        ))}
      </div>
    );
  }
  return null;
};

// Custom pie chart tooltip
const CustomPieTooltip = ({ active, payload }) => {
  if (active && payload && payload.length) {
    const data = payload[0].payload;
    return (
      <div className="bg-[#0f172a]/95 border border-white/20 rounded-lg p-2.5 text-white text-xs shadow-xl backdrop-blur-md relative z-[1000] pointer-events-none">
        <p className="m-0 font-semibold mb-0.5">{data.name}</p>
        <p className="m-0 text-sm font-bold">₹{data.value}</p>
      </div>
    );
  }
  return null;
};

// Cost Predicted Donut Chart
const CostPredictedChart = ({ data: inputData }) => {
  const data = [
    { name: "Electricity", value: inputData.electricity },
    { name: "Gas", value: inputData.gas },
  ];
  const COLORS = ["#10b981", "#f59e0b"];

  return (
    <div className="relative h-40 w-full">
      <ResponsiveContainer width="100%" height={160}>
        <PieChart>
          <Pie
            data={data}
            cx="45%"
            cy="50%"
            innerRadius={45}
            outerRadius={65}
            paddingAngle={3}
            dataKey="value"
            startAngle={90}
            endAngle={450}
          >
            {data.map((entry, index) => (
              <Cell
                key={`cell-${index}`}
                fill={COLORS[index % COLORS.length]}
                stroke={COLORS[index % COLORS.length]}
                strokeWidth={2}
              />
            ))}
          </Pie>
          <Tooltip content={<CustomPieTooltip />} />
        </PieChart>
      </ResponsiveContainer>
      <div className="absolute top-1/2 left-[45%] -translate-x-1/2 -translate-y-1/2 text-center text-white">
        <div className="text-[11px] opacity-70 mb-0.5">Total</div>
        <div className="text-[26px] font-bold tracking-tighter">
          ₹{inputData.total}
        </div>
      </div>
      <div className="absolute right-4 top-1/2 -translate-y-1/2 text-white">
        {data.map((entry, index) => (
          <div key={entry.name} className="flex items-center mb-2.5">
            <div
              className="w-2.5 h-2.5 rounded-full mr-2.5 shadow-[0_0_8px_rgba(0,0,0,0.25)]"
              style={{
                backgroundColor: COLORS[index],
                boxShadow: `0 0 8px ${COLORS[index]}40`,
              }}
            ></div>
            <span className="text-xs font-medium">{entry.name}</span>
          </div>
        ))}
      </div>
    </div>
  );
};

// Change in Cost Bar Chart
const ChangeInCostChart = ({ selectedPeriod, data: inputData }) => {
  const getCurrentData = () => {
    if (selectedPeriod === "TODAY") {
      return inputData;
    } else if (selectedPeriod === "YEAR") {
      return (
        inputData || {
          lastYear: 2372,
          thisYear: 2259,
          decrease: 4.76,
        }
      );
    }
    // For MONTH, use the current month's data
    return {
      lastMonth: Math.round(dashboardData.costPredicted.total * 1.12),
      thisMonth: dashboardData.costPredicted.total,
    };
  };

  const currentData = getCurrentData();
  let data = [];
  let percentageChange = 5.42; // Default

  if (selectedPeriod === "TODAY") {
    const prev = currentData.yesterday;
    const curr = currentData.today;
    percentageChange = ((curr - prev) / prev) * 100;
    data = [
      {
        name: "Yesterday",
        value: Math.round(prev),
        label: `₹${Math.round(prev)}`,
      },
      { name: "Today", value: Math.round(curr), label: `₹${Math.round(curr)}` },
    ];
  } else if (selectedPeriod === "MONTH") {
    const prev = currentData.lastMonth;
    const curr = currentData.thisMonth;
    percentageChange = ((curr - prev) / prev) * 100;
    data = [
      {
        name: "Last Month",
        value: Math.round(prev),
        label: `₹${Math.round(prev)}`,
      },
      {
        name: "This Month",
        value: Math.round(curr),
        label: `₹${Math.round(curr)}`,
      },
    ];
  } else {
    const prev = currentData.lastYear || 2372;
    const curr = currentData.thisYear || 2259;
    percentageChange = ((curr - prev) / prev) * 100;
    data = [
      {
        name: "Last Year",
        value: Math.round(prev),
        label: `₹${Math.round(prev)}`,
      },
      {
        name: "This Year",
        value: Math.round(curr),
        label: `₹${Math.round(curr)}`,
      },
    ];
  }

  const isIncrease = percentageChange > 0;
  const displayPercentage = Math.abs(percentageChange).toFixed(2);

  return (
    <div className="h-40 relative">
      <div className="absolute top-0.5 left-6 text-white text-[13px] font-semibold bg-black/30 px-1.5 py-0.5 rounded z-10">
        {data[0].label}
      </div>
      <div className="absolute top-0.5 right-6 text-white text-[13px] font-semibold bg-black/30 px-1.5 py-0.5 rounded z-10">
        {data[1].label}
      </div>
      <ResponsiveContainer width="100%" height={160}>
        <BarChart
          data={data}
          margin={{ top: 30, right: 10, left: 10, bottom: 30 }}
        >
          <CartesianGrid
            strokeDasharray="3 3"
            stroke="rgba(255,255,255,0.15)"
          />
          <XAxis
            dataKey="name"
            axisLine={false}
            tickLine={false}
            tick={{ fill: "rgba(255,255,255,0.8)", fontSize: "12px" }}
          />
          <YAxis hide />
          <Bar dataKey="value" fill="#0d9488" radius={[4, 4, 0, 0]} />
          <Tooltip
            content={<CustomTooltip />}
            position={{ y: -10 }}
            cursor={{ fill: "transparent" }}
          />
        </BarChart>
      </ResponsiveContainer>
      <div
        className={`absolute bottom-0.5 right-4 flex items-center bg-black/30 px-2 py-1 rounded-md z-10 ${
          isIncrease ? "text-red-500" : "text-emerald-500"
        }`}
      >
        <div
          className={`w-0 h-0 border-l-[5px] border-l-transparent border-r-[5px] border-r-transparent border-b-[8px] mr-1.5 ${
            isIncrease ? "border-b-red-500" : "border-b-emerald-500 rotate-180"
          }`}
        ></div>
        <div>
          <div className="text-lg font-bold leading-none">
            {displayPercentage}%
          </div>
          <div className="text-[9px] uppercase tracking-wider opacity-80 leading-none mt-0.5">
            {isIncrease ? "INCREASE" : "DECREASE"}
          </div>
        </div>
      </div>
    </div>
  );
};

// Usage Estimate Line Chart
const UsageEstimateChart = ({ selectedPeriod, data: inputData }) => {
  const getChartData = () => {
    if (selectedPeriod === "TODAY") {
      return [
        { name: "0h", value: 8 },
        { name: "4h", value: 9 },
        { name: "8h", value: 11 },
        { name: "12h", value: 12.3 },
        { name: "16h", value: 13.5 },
        { name: "20h", value: 15.1 },
        { name: "24h", value: 15.1 },
      ];
    } else if (selectedPeriod === "MONTH") {
      return [
        { name: "Week 1", value: 85 },
        { name: "Week 2", value: 92 },
        { name: "Week 3", value: 88 },
        { name: "Week 4", value: 95 },
      ];
    } else {
      return [
        { name: "Q1", value: 320 },
        { name: "Q2", value: 285 },
        { name: "Q3", value: 295 },
        { name: "Q4", value: 340 },
      ];
    }
  };

  const data = getChartData();
  const maxValue = Math.max(...data.map((d) => d.value));

  return (
    <div className="h-40 relative">
      <div className="absolute top-2 left-4 text-white text-[10px] bg-black/30 px-2 py-1 rounded-md z-10">
        Till Now: {inputData.tillNow}{" "}
        {selectedPeriod === "TODAY"
          ? "kWh"
          : selectedPeriod === "MONTH"
          ? "kWh"
          : "kWh"}
      </div>
      <div className="absolute top-2 right-4 text-white text-[10px] bg-black/30 px-2 py-1 rounded-md z-10">
        Predicted: {inputData.predicted}{" "}
        {selectedPeriod === "TODAY"
          ? "kWh"
          : selectedPeriod === "MONTH"
          ? "kWh"
          : "kWh"}
      </div>
      <ResponsiveContainer width="100%" height={160}>
        <LineChart
          data={data}
          margin={{ top: 50, right: 10, left: 10, bottom: 10 }}
        >
          <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
          <XAxis
            dataKey="name"
            axisLine={false}
            tickLine={false}
            tick={{ fill: "rgba(255,255,255,0.7)", fontSize: "10px" }}
          />
          <YAxis
            domain={[0, maxValue * 1.1]}
            axisLine={false}
            tickLine={false}
            tick={{ fill: "rgba(255,255,255,0.7)", fontSize: "10px" }}
            tickFormatter={(value) =>
              `${value}${
                selectedPeriod === "TODAY"
                  ? " kWh"
                  : selectedPeriod === "MONTH"
                  ? " kWh"
                  : " kWh"
              }`
            }
          />
          <Line
            type="monotone"
            dataKey="value"
            stroke="#ef4444"
            strokeWidth={3}
            dot={{ fill: "#ef4444", strokeWidth: 2, r: 4 }}
            activeDot={{
              r: 6,
              stroke: "#ef4444",
              strokeWidth: 2,
              fill: "#ef4444",
            }}
          />
          <Tooltip content={<CustomTooltip />} />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
};

// Active Appliances
const ActiveAppliances = () => {
  const applianceData = [
    { name: "Heating & AC", usage: 1.4, unit: "kWh", color: "#a855f7" },
    { name: "EV Charge", usage: 0.9, unit: "kWh", color: "#a855f7" },
    { name: "Plug Loads", usage: 0.8, unit: "kWh", color: "#a855f7" },
    { name: "Refrigeration", usage: 0.7, unit: "kWh", color: "#a855f7" },
    { name: "Lighting", usage: 0.4, unit: "kWh", color: "#a855f7" },
    { name: "Others", usage: 0.2, unit: "kWh", color: "#a855f7" },
    { name: "Washer", usage: 0.15, unit: "kWh", color: "#a855f7" },
    { name: "Dryer", usage: 0.3, unit: "kWh", color: "#a855f7" },
    { name: "Dishwasher", usage: 0.25, unit: "kWh", color: "#a855f7" },
  ];

  const maxUsage = Math.max(...applianceData.map((item) => item.usage));

  return (
    <div className="p-4 h-full overflow-y-auto scrollbar-thin scrollbar-thumb-white/20 scrollbar-track-transparent">
      <style>
        {`
          div::-webkit-scrollbar { width: 6px; }
          div::-webkit-scrollbar-track { background: transparent; }
          div::-webkit-scrollbar-thumb { background-color: rgba(255,255,255,0.2); border-radius: 3px; }
        `}
      </style>
      {applianceData.map((appliance, index) => (
        <div key={index} className="mb-2.5 text-white">
          <div className="flex justify-between items-center mb-1.5">
            <span className="text-[13px] font-medium">{appliance.name}</span>
            <span className="text-xs font-semibold">
              {appliance.usage} {appliance.unit}
            </span>
          </div>
          <div className="h-1.5 bg-white/10 rounded-full overflow-hidden">
            <div
              className="h-full rounded-full transition-all duration-300"
              style={{
                width: `${(appliance.usage / maxUsage) * 100}%`,
                backgroundColor: appliance.color,
              }}
            ></div>
          </div>
        </div>
      ))}
      <div className="mt-5 text-white/70 text-[11px] text-right italic">
        Top 3 appliances make up 70.3% of the net usage.
      </div>
    </div>
  );
};

// Energy Intensity
const EnergyIntensity = ({ data }) => {
  // Use API data if available and valid, otherwise default to 1.6
  const value = data?.avg_dni?.annual ? data.avg_dni.annual.toFixed(1) : 1.6;
  const maxValue = 8.0; // Solar irradiance usually maxes around 6-8
  const percentage = Math.min((value / maxValue) * 100, 100);

  return (
    <div className="flex flex-col justify-center items-center h-[180px] text-white p-5">
      <div className="relative w-[120px] h-[120px] mb-4">
        <svg width="120" height="120" viewBox="0 0 120 120">
          <defs>
            <linearGradient
              id="meterGradient"
              x1="0%"
              y1="0%"
              x2="100%"
              y2="0%"
            >
              <stop offset="0%" stopColor="#2dd4bf" />
              <stop offset="100%" stopColor="#0d9488" />
            </linearGradient>
            <filter id="glow" x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation="2" result="coloredBlur" />
              <feMerge>
                <feMergeNode in="coloredBlur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>
          {/* Background arc - semi-circle */}
          <path
            d="M 10 80 A 50 50 0 1 1 110 80"
            fill="none"
            stroke="rgba(255,255,255,0.1)"
            strokeWidth="8"
            strokeLinecap="round"
          />
          {/* Progress arc - fill portion */}
          <path
            d="M 10 80 A 50 50 0 1 1 110 80"
            fill="none"
            stroke="url(#meterGradient)"
            strokeWidth="8"
            strokeLinecap="round"
            strokeDasharray={`${(percentage / 100) * 157} 157`}
            transform="rotate(0 60 60)"
            filter="url(#glow)"
          />
        </svg>
        <div className="absolute top-[50%] left-[50%] -translate-x-[50%] -translate-y-[50%] text-center mt-5">
          <div className="text-4xl font-bold text-white leading-none">
            {value}
          </div>
        </div>
      </div>
      <div className="text-sm opacity-70 tracking-wide">kWh/m²/day (Solar)</div>
    </div>
  );
};

// Carbon Footprint
const CarbonFootprint = () => {
  return (
    <div className="p-4 text-white h-full flex flex-col">
      <div className="mb-4 flex-1">
        <div className="text-[11px] opacity-70 mb-1 tracking-widest uppercase font-semibold">
          Emission
        </div>
        <div className="flex justify-between items-center mb-1 text-[10px] opacity-80">
          <span>Till Date</span>
          <span>Predicted</span>
        </div>
        <div className="h-1.5 bg-white/15 rounded-full overflow-hidden mb-1">
          <div
            className="h-full bg-red-500 rounded-full"
            style={{ width: "18.6%" }}
          ></div>
        </div>
        <div className="flex justify-between items-center text-[11px] font-medium">
          <span>1.1 Kg of CO2</span>
          <span>5.9 Kg of CO2</span>
        </div>
      </div>

      <div className="flex-1">
        <div className="text-[11px] opacity-70 mb-1 tracking-widest uppercase font-semibold">
          Green Energy Generated
        </div>
        <div className="flex justify-between items-center mb-1 text-[10px] opacity-80">
          <span>Current</span>
          <span>Goal</span>
        </div>
        <div className="h-1.5 bg-white/15 rounded-full overflow-hidden mb-1">
          <div
            className="h-full bg-emerald-500 rounded-full"
            style={{ width: "45.6%" }}
          ></div>
        </div>
        <div className="flex justify-between items-center text-[11px] font-medium">
          <span>0.73 kWh</span>
          <span>1.6 kWh</span>
        </div>
      </div>
    </div>
  );
};

// Main Dashboard Component
const DashboardContent = () => {
  const [selectedPeriod, setSelectedPeriod] = React.useState("MONTH");
  const [apiData, setApiData] = React.useState(null);
  const [loading, setLoading] = React.useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const location = await getUserLocation().catch(() =>
          getDefaultLocation()
        );
        const apiKey = import.meta.env.VITE_NREL_API_KEY;

        const [solarData, rates] = await Promise.all([
          getSolarData(location.latitude, location.longitude, apiKey).catch(
            () => null
          ),
          getUtilityRates(location.latitude, location.longitude).catch(
            () => null
          ),
        ]);

        setApiData({ solar: solarData, rates });
      } catch (error) {
        console.error("Failed to fetch API data", error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  // Mock data filtering based on selected period
  const getFilteredData = () => {
    // Create a deep copy or a new object to avoid mutating the original import
    const baseData = JSON.parse(JSON.stringify(dashboardData));

    // Calculate dynamic costs if API data is available
    const rate = apiData?.rates?.residential || 7.5; // Default to 7.5 if no API data

    if (selectedPeriod === "TODAY") {
      // Simulate today's data - daily values
      const electricityUsage = 15.1; // Predicted usage
      const electricityCost = Number((electricityUsage * rate).toFixed(1));
      const gasCost = 2.1; // Keep gas static/mocked

      baseData.costPredicted = {
        electricity: electricityCost,
        gas: gasCost,
        total: Number((electricityCost + gasCost).toFixed(1)),
      };
      baseData.usageEstimate = { tillNow: 12.3, predicted: electricityUsage };

      // Update change in cost based on new total
      const yesterdayCost = Number((electricityCost * 1.15).toFixed(1)); // Assume yesterday was higher
      baseData.changeInCost = {
        yesterday: yesterdayCost,
        today: baseData.costPredicted.total,
        decrease: Number(
          (
            ((yesterdayCost - baseData.costPredicted.total) / yesterdayCost) *
            100
          ).toFixed(2)
        ),
      };
    } else if (selectedPeriod === "YEAR") {
      // Simulate yearly data - annual values
      const electricityUsage = 5515;
      const electricityCost = Number((electricityUsage * rate).toFixed(0));
      const gasCost = 767;

      baseData.costPredicted = {
        electricity: electricityCost,
        gas: gasCost,
        total: electricityCost + gasCost,
      };
      baseData.usageEstimate = { tillNow: 4495, predicted: electricityUsage };

      const lastYearCost = Number(
        ((electricityCost + gasCost) * 1.05).toFixed(0)
      );
      baseData.changeInCost = {
        lastYear: lastYearCost,
        thisYear: baseData.costPredicted.total,
        decrease: Number(
          (
            ((lastYearCost - baseData.costPredicted.total) / lastYearCost) *
            100
          ).toFixed(2)
        ),
      };
    } else if (selectedPeriod === "MONTH") {
      // Use original data for MONTH but recalculate cost
      // Assuming monthly usage is roughly 30x daily or derived from mock
      const electricityUsage = 350; // Approx monthly usage
      const electricityCost = Number((electricityUsage * rate).toFixed(1));
      const gasCost = 65.1;

      baseData.costPredicted = {
        electricity: electricityCost,
        gas: gasCost,
        total: Number((electricityCost + gasCost).toFixed(1)),
      };

      const lastMonthCost = Number(
        (baseData.costPredicted.total * 1.12).toFixed(1)
      );
      baseData.changeInCost = {
        lastMonth: lastMonthCost,
        thisMonth: baseData.costPredicted.total,
        decrease: Number(
          (
            ((lastMonthCost - baseData.costPredicted.total) / lastMonthCost) *
            100
          ).toFixed(2)
        ),
      };
    }

    return baseData;
  };

  const currentData = getFilteredData();

  const cards = [
    {
      title: "COST PREDICTED",
      component: <CostPredictedChart data={currentData.costPredicted} />,
      height: "240px",
      accent: "#00c853",
    },
    {
      title: "CHANGE IN COST",
      component: (
        <ChangeInCostChart
          selectedPeriod={selectedPeriod}
          data={currentData.changeInCost}
        />
      ),
      height: "240px",
      accent: "#00c853",
    },
    {
      title: "USAGE ESTIMATE",
      component: (
        <UsageEstimateChart
          selectedPeriod={selectedPeriod}
          data={currentData.usageEstimate}
        />
      ),
      height: "240px",
      accent: "#e6526d",
    },
    {
      title: "ACTIVE APPLIANCES",
      component: <ActiveAppliances />,
      height: "240px",
      accent: "#ffd600",
    },
    {
      title: "ENERGY INTENSITY",
      component: <EnergyIntensity data={apiData?.solar} />,
      height: "240px",
      accent: "#00c853",
    },
    {
      title: "CARBON FOOTPRINT",
      component: <CarbonFootprint />,
      height: "240px",
      accent: "#ff6b6b",
    },
  ];

  return (
    <div className="p-8 bg-transparent min-h-full pb-20">
      {/* Time Range Selector */}
      <div className="mb-7 flex items-center">
        <div className="flex gap-1 bg-[#1e3a5f]/30 p-1 rounded-3xl border border-white/10">
          {["TODAY", "MONTH", "YEAR"].map((period) => (
            <button
              key={period}
              className={`border-none py-2 px-5 rounded-[20px] cursor-pointer text-xs transition-all duration-200 tracking-wide font-medium ${
                period === selectedPeriod
                  ? "bg-[#2a4a6b]/80 text-white font-semibold"
                  : "bg-transparent text-white/60 hover:bg-[#2a4a6b]/40 hover:text-white/80"
              }`}
              onClick={() => setSelectedPeriod(period)}
            >
              {period}
            </button>
          ))}
        </div>
      </div>

      {/* Cards Grid */}
      <div className="grid grid-cols-[repeat(auto-fit,minmax(320px,1fr))] gap-5 mb-8">
        {cards.map((card, index) => (
          <div
            key={index}
            className="glass-card p-6 h-[240px] relative overflow-hidden backdrop-blur hover:-translate-y-0.5 hover:shadow-2xl transition-all duration-200 border-white/5 bg-[#1e3a5f]/40"
          >
            <div
              className="absolute top-0 left-0 right-0 h-[3px] opacity-80"
              style={{ backgroundColor: card.accent }}
            ></div>
            <h3 className="text-white/80 text-xs uppercase mb-4 tracking-widest font-semibold flex items-center">
              <span
                className="w-1.5 h-1.5 rounded-full mr-2"
                style={{ backgroundColor: card.accent }}
              ></span>
              {card.title}
            </h3>
            {card.component}
          </div>
        ))}
      </div>

      {/* Energy Tip */}
      <div className="bg-[#1e3a5f]/30 rounded-xl p-5 text-white text-sm border border-white/10 backdrop-blur-sm">
        <div className="flex items-start">
          <span className="font-semibold text-[#00c853] mr-3 text-base">
            💡
          </span>
          <div>
            <span className="font-semibold text-white/90">Energy Tip:</span>
            <span className="ml-2 opacity-80">
              On warm days, setting a programmable thermostat to a higher
              setting when you are not at home can help reduce your energy costs
              by approximately 10 percent.
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DashboardContent;
