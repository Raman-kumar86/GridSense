import React, { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

const COMPONENT_LOGS = [
  { type: "INFO", message: "PNL_MAIN_01: Phase A voltage stable at 230.1V." },
  {
    type: "WARN",
    message: "BREAKER_4: Thermal trip threshold approaching (85°C).",
  },
  { type: "SYSTEM", message: "RELAY_K2: Status change -> CLOSED." },
  { type: "INFO", message: "PNL_MAIN_01: Load Factor 62% - Optimal." },
  {
    type: "CRITICAL",
    message: "CRITICAL: Arc fault detected in Sector 2 Busbar.",
  },
  { type: "INFO", message: "METERING: Harmonic distortion < 1% THD." },
  { type: "WARN", message: "WARN: Neutral current imbalance (4.2A)." },
  {
    type: "SYSTEM",
    message: "FIRMWARE: Controller heartbeat received (latency 12ms).",
  },
  { type: "INFO", message: "COOLING: Fan #2 RPM ramped to 2400." },
  {
    type: "CRITICAL",
    message: "CRITICAL: Surge protection active on Input Line.",
  },
];

const GridControlPanel = ({ addLog, navigate, currentUser }) => {
  const [gridLoad, setGridLoad] = useState(64);
  const [mainFeeder, setMainFeeder] = useState(true);
  const [backupBattery, setBackupBattery] = useState(false);

  useEffect(() => {
    const interval = setInterval(() => {
      setGridLoad((prev) => {
        const change = Math.floor(Math.random() * 5) - 2;
        return Math.min(100, Math.max(0, prev + change));
      });
    }, 2000);
    return () => clearInterval(interval);
  }, []);

  const handleScram = () => {
    addLog(
      "CRITICAL",
      "EMERGENCY SCRAM INITIATED: SHUTTING DOWN CORE SYSTEMS IMMEDIATELY."
    );
  };

  return (
    <div className="flex flex-col gap-6 h-full p-6 bg-[#0e0e0e] text-mono relative">
      {/* Background Grid for Panel */}
      <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.02)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.02)_1px,transparent_1px)] bg-[size:20px_20px] pointer-events-none"></div>

      {/* Grid Load Display */}
      <div className="bg-black border border-gray-800 rounded p-4 text-center relative shadow-[inset_0_0_20px_rgba(0,0,0,0.8)] z-10">
        <div className="text-gray-500 text-xs mb-1 tracking-widest">
          GRID LOAD
        </div>
        <div className="text-4xl font-bold text-green-500 tabular-nums text-shadow-glow">
          {gridLoad}%
        </div>

        {/* Sparkline */}
        <div className="mt-2 h-8 w-full opacity-60">
          <svg
            viewBox="0 0 100 20"
            preserveAspectRatio="none"
            className="w-full h-full"
          >
            <polyline
              fill="none"
              stroke="#22c55e"
              strokeWidth="2"
              points="0,10 10,12 20,8 30,15 40,5 50,14 60,9 70,16 80,6 90,12 100,10"
              vectorEffect="non-scaling-stroke"
            />
          </svg>
        </div>

        <div className="absolute top-2 right-2 w-2 h-2 rounded-full bg-green-500 animate-pulse shadow-[0_0_8px_rgba(34,197,94,1)]"></div>
      </div>

      {/* Toggles */}
      <div className="space-y-4 z-10">
        <div className="flex items-center justify-between bg-gray-900/50 p-3 rounded border border-gray-800">
          <span className="text-green-500/80 text-sm">MAIN FEEDER A</span>
          <button
            onClick={() => setMainFeeder(!mainFeeder)}
            className={`w-12 h-6 rounded-full relative transition-colors duration-300 ${
              mainFeeder ? "bg-green-600" : "bg-red-900/50"
            }`}
          >
            <div
              className={`absolute top-1 w-4 h-4 rounded-full bg-white transition-transform duration-300 ${
                mainFeeder ? "left-7" : "left-1"
              }`}
            ></div>
          </button>
        </div>
        <div className="flex items-center justify-between bg-gray-900/50 p-3 rounded border border-gray-800">
          <span className="text-green-500/80 text-sm">BACKUP BATTERY</span>
          <button
            onClick={() => setBackupBattery(!backupBattery)}
            className={`w-12 h-6 rounded-full relative transition-colors duration-300 ${
              backupBattery ? "bg-green-600" : "bg-red-900/50"
            }`}
          >
            <div
              className={`absolute top-1 w-4 h-4 rounded-full bg-white transition-transform duration-300 ${
                backupBattery ? "left-7" : "left-1"
              }`}
            ></div>
          </button>
        </div>
      </div>

      {/* Emergency Scram */}
      <div className="mt-auto pt-6 border-t border-gray-800 border-dashed z-10 flex flex-col gap-4">
        <button
          onClick={() => {
            if (currentUser) {
              navigate("/dashboard/xray-twin");
            } else {
              alert(
                "⚠️ Access Denied: Authorized Personnel Only. Please Login."
              );
              navigate("/login");
            }
          }}
          className="w-full bg-cyan-500/10 hover:bg-cyan-500/20 active:scale-[0.98] text-cyan-400 font-bold py-3 rounded border border-cyan-500/50 transition-all uppercase tracking-wider relative overflow-hidden group flex items-center justify-center gap-2"
        >
          <i className="fas fa-cube text-lg"></i>
          <span className="relative z-10">ENTER LIVE SIMULATION</span>
          <div className="absolute inset-0 bg-cyan-500/5 group-hover:bg-cyan-500/10 transition-colors"></div>
        </button>

        <button
          onClick={handleScram}
          className="w-full bg-red-600 hover:bg-red-500 active:scale-[0.98] text-white font-bold py-4 rounded shadow-[0_0_15px_rgba(220,38,38,0.4)] border-b-4 border-red-800 transition-all uppercase tracking-wider relative overflow-hidden group"
        >
          <span className="relative z-10">EMERGENCY SCRAM</span>
          <div className="absolute inset-0 bg-[repeating-linear-gradient(45deg,transparent,transparent_10px,rgba(0,0,0,0.1)_10px,rgba(0,0,0,0.1)_20px)]"></div>
        </button>
      </div>
    </div>
  );
};

const LiveEventTerminal = () => {
  const [logs, setLogs] = useState([
    {
      id: 1,
      timestamp: new Date().toLocaleTimeString(),
      type: "SYSTEM",
      message: "Initializing GridSense Terminal v2.4...",
    },
    {
      id: 2,
      timestamp: new Date().toLocaleTimeString(),
      type: "INFO",
      message: "Connected to main telemetry stream.",
    },
  ]);
  const [command, setCommand] = useState("");

  // Live log simulation
  useEffect(() => {
    const interval = setInterval(() => {
      const randomLog =
        COMPONENT_LOGS[Math.floor(Math.random() * COMPONENT_LOGS.length)];
      setLogs((prev) => {
        const newLog = {
          id: Date.now(),
          timestamp: new Date().toLocaleTimeString(),
          type: randomLog.type,
          message: randomLog.message,
        };
        const updated = [...prev, newLog];
        if (updated.length > 50) return updated.slice(updated.length - 50);
        return updated;
      });
    }, 4000);

    return () => clearInterval(interval);
  }, []);

  const addLog = (type, message) => {
    setLogs((prev) => {
      const newLog = {
        id: Date.now(),
        timestamp: new Date().toLocaleTimeString(),
        type,
        message,
      };
      return [...prev, newLog];
    });
  };

  const handleCommandSubmit = (e) => {
    e.preventDefault();
    if (!command.trim()) return;

    addLog("SYSTEM", `root@gridsense:~$ ${command}`);

    const cmd = command.trim().toLowerCase();

    if (cmd === "help") {
      addLog("INFO", "Available commands: status, clear, reboot, help");
    } else if (cmd === "status") {
      addLog("INFO", "SYSTEM STATUS: NORMAL. All subsystems operational.");
    } else if (cmd === "clear") {
      setLogs([]);
    } else if (cmd === "reboot") {
      addLog("WARN", "Reboot sequence initiated...");
      setTimeout(() => addLog("SYSTEM", "System rebooted successfully."), 1500);
    } else {
      addLog("WARN", `Command not found: ${cmd}`);
    }

    setCommand("");
  };

  const getSeverityColor = (type) => {
    if (type === "CRITICAL") return "text-red-500";
    if (type === "WARN") return "text-yellow-500";
    if (type === "SYSTEM") return "text-blue-400";
    return "text-green-500";
  };

  const { currentUser } = useAuth();
  const navigate = useNavigate();

  return (
    <div className="h-full w-full flex font-mono text-sm relative bg-transparent">
      {/* Internal Divider */}
      <div className="absolute inset-0 pointer-events-none z-20">
        {/* We can use CSS grid lines or just let the border-r handle it */}
      </div>

      {/* Left Column: Terminal Output */}
      <div className="flex-1 flex flex-col pt-8 border-r border-green-500/20 relative">
        {/* Logs Area */}
        <div className="flex-1 overflow-y-auto p-4 space-y-1 scrollbar-thin scrollbar-thumb-green-900 scrollbar-track-transparent">
          {logs.map((log) => (
            <div key={log.id} className="flex gap-3 font-mono break-all">
              <span className="text-green-800 shrink-0 uppercase text-xs mt-0.5 w-20">
                [{log.timestamp}]
              </span>
              <span className={`${getSeverityColor(log.type)}`}>
                {log.message}
              </span>
            </div>
          ))}
        </div>

        {/* Command Input Area */}
        <div className="p-3 bg-black/50 border-t border-green-500/20 shrink-0 z-10">
          <form
            onSubmit={handleCommandSubmit}
            className="flex items-center gap-2"
          >
            <span className="text-green-500 font-bold shrink-0">
              root@gridsense:~$
            </span>
            <input
              type="text"
              value={command}
              onChange={(e) => setCommand(e.target.value)}
              className="bg-transparent border-none outline-none text-green-400 w-full placeholder-green-800/50"
              placeholder="Type 'help' for commands..."
              spellCheck="false"
              autoComplete="off"
            />
          </form>
        </div>

        {/* Scanline overlay (Left only or Global? Let's make it Global via parent) */}
      </div>

      {/* Right Column: Control Panel */}
      <div className="w-1/3 min-w-[320px] pt-8 bg-[#0c0c0c] relative">
        <GridControlPanel
          addLog={addLog}
          navigate={navigate}
          currentUser={currentUser}
        />
      </div>

      {/* Global Scanline overlay */}
      <div className="absolute inset-0 pointer-events-none bg-[linear-gradient(rgba(18,16,16,0)_50%,rgba(0,0,0,0.25)_50%),linear-gradient(90deg,rgba(255,0,0,0.06),rgba(0,255,0,0.02),rgba(0,0,255,0.06))] z-30 bg-size-[100%_2px,3px_100%] opacity-10"></div>
    </div>
  );
};

export default LiveEventTerminal;
