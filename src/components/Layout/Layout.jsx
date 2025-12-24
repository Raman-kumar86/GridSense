import { format } from "date-fns";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import React, { useState } from "react";
import PricingModal from "../PricingModal";

export default function Layout({ title, children }) {
  const today = format(new Date(), "MMMM, do yyyy");
  const location = useLocation();
  const navigate = useNavigate();
  const { logout, currentUser } = useAuth();
  const [showPricing, setShowPricing] = useState(false);

  const handleLogout = async () => {
    await logout();
    navigate("/login");
  };

  const isActive = (path) => {
    return location.pathname === path;
  };

  const linkBaseClass =
    "flex items-center px-5 py-3 text-white/70 text-sm font-medium transition-all hover:text-white hover:bg-white/5 relative whitespace-nowrap min-w-[120px] md:min-w-0 justify-center md:justify-start";
  const activeLinkClass =
    "text-white bg-slate-600/40 after:content-[''] after:absolute after:right-0 md:after:top-1/2 md:after:-translate-y-1/2 after:w-full md:after:w-[3px] after:h-[3px] md:after:h-5 after:bottom-0 md:after:bottom-auto after:bg-gradient-to-b after:from-[--color-accent] after:to-[#20e3b2]/60 after:rounded-sm after:shadow-[0_0_8px_rgba(32,227,178,0.4)]";

  return (
    <div className="flex flex-col md:flex-row fixed inset-0 overflow-hidden bg-slate-900 bg-gradient-to-br from-slate-900 to-slate-800">
      {/* Pricing Modal */}
      {showPricing && <PricingModal onClose={() => setShowPricing(false)} />}

      <aside className="w-full md:w-[240px] h-auto md:h-full bg-slate-800/40 backdrop-blur-md border-b md:border-b-0 md:border-r border-white/10 flex flex-col relative shadow-lg z-10">
        <div className="p-5 md:p-6 border-b border-white/10 flex justify-center md:justify-start">
          <Link to="/" className="logo">
            <div className="logo-icon-wrapper">
              <i className="fas fa-bolt pulse-icon"></i>
            </div>
            <div className="logo-text-col hidden md:flex">
              {/* Hidden on very small screens if needed, but flex handles it */}
              <span className="logo-text !text-lg">GridSense</span>
              <span className="logo-tag">AI SYSTEMS</span>
            </div>
          </Link>
        </div>
        <nav className="flex md:flex-col flex-1 overflow-x-auto md:overflow-y-auto p-0 md:py-5">
          <Link
            to="/dashboard"
            className={`${linkBaseClass} ${
              isActive("/dashboard") ? activeLinkClass : ""
            }`}
          >
            <span className="mr-3 text-base w-5 text-center">⊞</span>
            Dashboard
          </Link>
          <Link
            to="/cost"
            className={`${linkBaseClass} ${
              isActive("/cost") ? activeLinkClass : ""
            }`}
          >
            <span className="mr-3 text-base w-5 text-center">📄</span>
            Cost
          </Link>
          <Link
            to="/appliances"
            className={`${linkBaseClass} ${
              isActive("/appliances") ? activeLinkClass : ""
            }`}
          >
            <span className="mr-3 text-base w-5 text-center">💡</span>
            Appliances
          </Link>

          <Link
            to="/heatmap"
            className={`${linkBaseClass} ${
              isActive("/heatmap") ? activeLinkClass : ""
            }`}
          >
            <span className="mr-3 text-base w-5 text-center">🗺️</span>
            Heatmap
          </Link>
          <Link
            to="/reports"
            className={`${linkBaseClass} ${
              isActive("/reports") ? activeLinkClass : ""
            }`}
          >
            <span className="mr-3 text-base w-5 text-center">⬇️</span>
            Reports
          </Link>
          <Link
            to="/maintenance"
            className={`${linkBaseClass} ${
              isActive("/maintenance") ? activeLinkClass : ""
            }`}
          >
            <span className="mr-3 text-base w-5 text-center">🔧</span>
            Maintenance
          </Link>
          <Link
            to="/qr-scan"
            className={`${linkBaseClass} ${
              isActive("/qr-scan") ? activeLinkClass : ""
            }`}
          >
            <span className="mr-3 text-base w-5 text-center">📷</span>
            QR Scanner
          </Link>
          <Link
            to="/security"
            className={`${linkBaseClass} ${
              isActive("/security") ? activeLinkClass : ""
            }`}
          >
            <span className="mr-3 text-base w-5 text-center">🛡️</span>
            Security
          </Link>
          <Link
            to="/forecast"
            className={`${linkBaseClass} ${
              isActive("/forecast") ? activeLinkClass : ""
            }`}
          >
            <span className="mr-3 text-base w-5 text-center">✨</span>
            Forecast
          </Link>
          <Link
            to="/dashboard/xray-twin"
            className={`${linkBaseClass} ${
              isActive("/dashboard/xray-twin") ? activeLinkClass : ""
            }`}
          >
            <span className="mr-3 text-base w-5 text-center">🧊</span>
            Digital Twin
          </Link>
          <div className="mt-auto px-5 py-4 border-t border-white/5 flex flex-col gap-4 mb-16">
            <Link
              to="/"
              className="flex items-center text-xs font-mono text-white/50 hover:text-[#00F5FF] transition-colors group justify-center md:justify-start"
            >
              <i className="fas fa-arrow-left mr-2 group-hover:-translate-x-1 transition-transform"></i>
              RETURN TO HOME
            </Link>

            <div className="text-center">
              <p className="text-xs text-slate-400 uppercase tracking-wider mb-1">
                Welcome
              </p>
              <p className="text-sm font-medium text-cyan-400 truncate">
                {currentUser?.displayName || currentUser?.email || "User"}
              </p>
            </div>

            <button
              onClick={handleLogout}
              className="w-full py-2 px-4 bg-red-500/10 hover:bg-red-500/20 text-red-500 border border-red-500/50 rounded-lg transition-all duration-300 flex items-center justify-center gap-2 group backdrop-blur-sm"
            >
              <i className="fas fa-sign-out-alt transform group-hover:-translate-x-1 transition-transform"></i>
              LOGOUT
            </button>

            {/* System Watermark */}
            <div className="pt-6 mt-2 border-t border-white/5 text-center opacity-70 hover:opacity-100 transition-opacity">
              <div className="flex justify-center gap-3 mb-2">
                <i className="fab fa-github text-xs"></i>
                <i className="fab fa-twitter text-xs"></i>
                <i className="fas fa-globe text-xs"></i>
              </div>
              <p className="text-[10px] font-mono tracking-widest text-cyan-400 mb-1">
                GRIDSENSE OS v2.4.0
              </p>
              <p className="text-[10px] text-slate-400">
                © 2025 Neural Systems Inc.
              </p>
            </div>
          </div>
        </nav>
      </aside>
      <main className="flex-1 flex flex-col overflow-hidden">
        <header className="px-6 py-5 md:px-8 md:py-6 flex justify-between items-center border-b border-white/10 bg-slate-900/60 backdrop-blur-md">
          <h1 className="text-white text-2xl md:text-[28px] font-semibold m-0 tracking-tight">
            {title}
          </h1>
          <div className="flex items-center gap-4">
            {!currentUser?.isPremium && (
              <button
                onClick={() => setShowPricing(true)}
                className="hidden md:flex items-center gap-2 px-4 py-1.5 bg-gradient-to-r from-amber-400 to-yellow-600 hover:from-amber-300 hover:to-yellow-500 text-black text-xs font-bold uppercase tracking-wider rounded-full shadow-[0_0_15px_rgba(251,191,36,0.3)] transition-all transform hover:scale-105"
              >
                <i className="fas fa-crown"></i> Upgrade Plan
              </button>
            )}
            <div className="text-white/70 text-sm font-medium">{today}</div>
          </div>
        </header>
        <section className="flex-1 overflow-y-auto relative">
          {children}
        </section>
      </main>
    </div>
  );
}
