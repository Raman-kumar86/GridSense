import React, { useState } from "react";
import { Link } from "react-router-dom";

export default function QRScanner() {
  const [scanning, setScanning] = useState(false);
  const [scannedData, setScannedData] = useState(null);
  const [description, setDescription] = useState(""); // User description
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState("");

  // Simulation Logic
  const handleScan = () => {
    setScanning(true);
    setError("");

    // Use Real Geolocation
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setTimeout(() => {
            setScanning(false);
            setScannedData({
              assetId: `TX-${Math.floor(Math.random() * 900) + 100}`,
              lat: position.coords.latitude,
              lng: position.coords.longitude,
            });
          }, 2000); // 2s simulated scan delay
        },
        (err) => {
          console.error("Geolocation Error:", err);
          // Fallback to mock if denied/error
          setTimeout(() => {
            setScanning(false);
            setScannedData({
              assetId: `TX-${Math.floor(Math.random() * 900) + 100}`,
              lat: 28.6139,
              lng: 77.209,
            });
          }, 2000);
        }
      );
    } else {
      // Browser doesn't support Geolocation
      setTimeout(() => {
        setScanning(false);
        setScannedData({
          assetId: `TX-${Math.floor(Math.random() * 900) + 100}`,
          lat: 28.6139,
          lng: 77.209,
        });
      }, 2000);
    }
  };

  const handleSubmit = async () => {
    if (!scannedData) return;
    setError("");

    try {
      const res = await fetch("http://localhost:5000/api/tickets", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          assetId: scannedData.assetId,
          issueType: "Outage",
          description: description, // Send user description
          location: { lat: scannedData.lat, lng: scannedData.lng },
        }),
      });

      if (res.ok) {
        setSubmitted(true);
      } else {
        const errData = await res.json();
        throw new Error(errData.error || "Server rejected request");
      }
    } catch (err) {
      console.error("Submission failed:", err);
      setError("FAILED TO CONNECT: Is Backend Running on Port 5000?");
    }
  };

  return (
    <div className="min-h-screen bg-black flex flex-col items-center justify-center p-4 text-white font-mono relative overflow-hidden">
      {/* Cyberpunk Grid Background */}
      <div
        className="absolute inset-0 opacity-20 pointer-events-none"
        style={{
          backgroundImage:
            "linear-gradient(rgba(0, 255, 255, 0.1) 1px, transparent 1px), linear-gradient(90deg, rgba(0, 255, 255, 0.1) 1px, transparent 1px)",
          backgroundSize: "40px 40px",
        }}
      ></div>

      <div className="z-10 w-full max-w-md bg-slate-900/80 border border-cyan-500/30 p-8 rounded-2xl backdrop-blur-xl shadow-[0_0_50px_rgba(6,182,212,0.15)]">
        {/* Header */}
        <div className="flex items-center justify-between mb-8 border-b border-cyan-500/20 pb-4">
          <h1 className="text-xl font-bold tracking-wider text-cyan-400">
            <i className="fas fa-qrcode mr-3"></i>
            FIELD SCANNER
          </h1>
          <div className="text-xs text-slate-500 animate-pulse">LIVE LINK</div>
        </div>

        {/* Error Message */}
        {error && (
          <div className="mb-6 p-3 bg-red-500/20 border border-red-500 text-red-400 text-xs font-bold text-center rounded animate-bounce">
            ⚠️ {error}
          </div>
        )}

        {/* Content State Machine */}
        {!scannedData && !scanning && !submitted && (
          <div className="text-center py-10">
            <div className="w-48 h-48 mx-auto border-2 border-dashed border-cyan-500/50 rounded-lg flex items-center justify-center mb-6 relative group overflow-hidden">
              <div className="absolute inset-0 bg-cyan-500/5 group-hover:bg-cyan-500/10 transition-colors"></div>

              {/* Fake QR Code */}
              <img
                src="https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=GridSense-Asset-Tag"
                alt="Target QR"
                className="opacity-50 group-hover:opacity-80 transition-opacity filter invert"
                style={{ mixBlendMode: "screen" }}
              />

              {/* Scan Line Animation */}
              <div className="absolute inset-0 border-t-2 border-cyan-400 opacity-0 group-hover:opacity-100 w-full animate-[scan_2s_linear_infinite] pointer-events-none top-0"></div>
            </div>
            <button
              onClick={handleScan}
              className="w-full py-4 bg-cyan-600 hover:bg-cyan-500 text-black font-bold rounded shadow-[0_0_20px_rgba(8,145,178,0.4)] transition-all transform hover:scale-[1.02]"
            >
              INITIATE SCAN
            </button>
          </div>
        )}

        {scanning && (
          <div className="text-center py-12">
            <div className="relative w-32 h-32 mx-auto mb-6">
              <div className="absolute inset-0 border-4 border-cyan-500/20 rounded-full animate-ping"></div>
              <div className="absolute inset-0 border-4 border-t-cyan-500 rounded-full animate-spin"></div>
              <i className="fas fa-wifi absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-cyan-500 text-xl animate-pulse"></i>
            </div>
            <p className="text-cyan-400 tracking-widest animate-pulse">
              DECODING ASSET TAG...
            </p>
          </div>
        )}

        {scannedData && !submitted && (
          <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="bg-cyan-900/20 p-4 rounded border border-cyan-500/30">
              <div className="text-xs text-cyan-500 mb-1">
                ASSET ID DETECTED
              </div>
              <div className="text-2xl font-bold text-white mb-2">
                {scannedData.assetId}
              </div>
              {/* Description Input */}
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Describe the fault (e.g. 'Sparks visible', 'Leaking')..."
                className="w-full bg-black/60 border border-cyan-500/30 rounded p-2 text-sm text-cyan-100 placeholder-cyan-700/50 focus:outline-none focus:border-cyan-400 h-20 resize-none"
              />
            </div>

            <div className="grid grid-cols-2 gap-4 text-xs font-mono text-slate-400">
              <div className="bg-black/40 p-2 rounded">
                LAT: {scannedData.lat.toFixed(6)}
              </div>
              <div className="bg-black/40 p-2 rounded">
                LNG: {scannedData.lng.toFixed(6)}
              </div>
            </div>

            <button
              onClick={handleSubmit}
              className="w-full py-4 bg-red-600 hover:bg-red-500 text-white font-bold rounded shadow-[0_0_20px_rgba(220,38,38,0.4)] transition-all"
            >
              REPORT FAULT
            </button>
          </div>
        )}

        {submitted && (
          <div className="text-center py-10 animate-in zoom-in duration-300">
            <div className="w-20 h-20 bg-green-500/20 rounded-full flex items-center justify-center mx-auto mb-6 border border-green-500/50">
              <i className="fas fa-check text-4xl text-green-400"></i>
            </div>
            <h3 className="text-2xl font-bold text-white mb-2">
              TICKET LOGGED
            </h3>
            <p className="text-slate-400 mb-8">
              Central Command has received your report.
            </p>

            <div className="flex flex-col gap-3 w-full">
              <Link
                to="/maintenance"
                className="w-full py-3 bg-cyan-600 hover:bg-cyan-500 text-black font-bold rounded shadow-[0_0_20px_rgba(8,145,178,0.4)] transition-all uppercase text-sm block"
              >
                View on Map
              </Link>
              <button
                onClick={() => {
                  setScannedData(null);
                  setSubmitted(false);
                  setDescription(""); // Reset description
                }}
                className="text-cyan-400 hover:text-cyan-300 text-sm underline underline-offset-4"
              >
                Scan Another Asset
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Footer */}
      <div className="mt-8 text-xs text-slate-600 font-mono">
        SECURE TERMINAL // V.4.0.2
      </div>
    </div>
  );
}
