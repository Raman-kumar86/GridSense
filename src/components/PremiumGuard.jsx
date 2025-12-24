import React, { useState } from "react";
import { useAuth } from "../context/AuthContext";
import PricingModal from "./PricingModal";

export default function PremiumGuard({ children }) {
  const { currentUser } = useAuth();
  const [showPricing, setShowPricing] = useState(false);

  // If currentUser is premium, render children directly
  if (currentUser?.isPremium) {
    return <>{children}</>;
  }

  return (
    <div className="relative w-full h-full min-h-[500px]">
      {/* Pricing Modal */}
      {showPricing && <PricingModal onClose={() => setShowPricing(false)} />}

      {/* Blurred Standard Content (Access Denied View) */}
      <div className="filter blur-xl pointer-events-none opacity-40 select-none h-full overflow-hidden">
        {children}
      </div>

      {/* Premium Lock Overlay */}
      <div className="absolute inset-0 z-50 flex flex-col items-center justify-center p-6 text-center">
        <div className="bg-slate-900/80 backdrop-blur-2xl border border-yellow-500/30 rounded-3xl p-8 max-w-md shadow-[0_0_50px_rgba(234,179,8,0.2)]">
          <div className="w-20 h-20 bg-gradient-to-br from-amber-400 to-yellow-600 rounded-full flex items-center justify-center mx-auto mb-6 shadow-lg relative">
            <i className="fas fa-lock text-3xl text-black"></i>
            <div className="absolute inset-0 rounded-full animate-pulse ring-4 ring-yellow-500/20"></div>
          </div>

          <h2 className="text-3xl font-bold text-white mb-2">
            Premium Feature Locked
          </h2>
          <p className="text-gray-400 mb-8">
            This advanced AI capability requires a premium subscription. Upgrade
            now to unlock full potential.
          </p>

          <div className="flex flex-col gap-4">
            <button
              onClick={() => setShowPricing(true)}
              className="w-full py-4 bg-gradient-to-r from-amber-400 to-orange-500 hover:from-amber-300 hover:to-orange-400 text-black font-bold text-lg rounded-xl shadow-lg hover:shadow-amber-500/25 transition-all transform hover:-translate-y-1 active:scale-95"
            >
              Upgrade for ₹499/mo
            </button>
            <p className="text-xs text-gray-500">
              Secure payment via Stripe. Cancel anytime.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
