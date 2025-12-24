import React, { useEffect, useRef, useState } from "react";
import "leaflet/dist/leaflet.css";
import { MapContainer, TileLayer, CircleMarker, Popup } from "react-leaflet";
import L from "leaflet";
import "leaflet.heat";
import { getPositions } from "../services/api";
import { onTelemetry } from "../services/socket";
import {
  getUserLocation,
  getDefaultLocation,
} from "../services/locationService";
import { mockUtilityData } from "../data/mockUtilityData";
import { suggestMockLocation } from "../data/mockUtilityData";

export default function RealtimeHeatmap() {
  const [positions, setPositions] = useState([]);
  const [telemetry, setTelemetry] = useState([]);
  const [userLoc, setUserLoc] = useState(null);
  const [regional, setRegional] = useState([]);
  const heatLayerRef = useRef(null);
  const mapRef = useRef(null);

  useEffect(() => {
    getPositions()
      .then(setPositions)
      .catch(() => setPositions([]));
  }, []);

  useEffect(() => {
    (async () => {
      try {
        const loc = await getUserLocation();
        setUserLoc(loc);
      } catch {
        setUserLoc(getDefaultLocation());
      }
    })();
  }, []);

  useEffect(() => {
    const points = Object.values(mockUtilityData)
      .filter((r) => typeof r.lat === "number" && typeof r.lon === "number")
      .map((r) => [
        r.lat,
        r.lon,
        Math.min(1, (r.avg_demand_mw || 1000) / 70000),
      ]);
    setRegional(points);
  }, []);

  useEffect(() => {
    const off = onTelemetry((p) => {
      setTelemetry((prev) => {
        const next = [...prev, [p.lat, p.lon, 0.5]];
        return next.slice(-500);
      });
    });
    return () => off && off();
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    if (!heatLayerRef.current) {
      heatLayerRef.current = L.heatLayer([], {
        radius: 20,
        blur: 15,
        maxZoom: 12,
      }).addTo(map);
    }
    const combined = [...regional, ...telemetry];
    heatLayerRef.current.setLatLngs(combined);
  }, [telemetry]);

  useEffect(() => {
    return () => {
      if (heatLayerRef.current) {
        try {
          heatLayerRef.current.remove();
        } catch {}
        heatLayerRef.current = null;
      }
      if (mapRef.current) {
        try {
          mapRef.current.remove();
        } catch {}
        mapRef.current = null;
      }
    };
  }, []);

  const center = userLoc
    ? [userLoc.latitude, userLoc.longitude]
    : positions[0]
    ? [positions[0].lat, positions[0].lon]
    : [20.5937, 78.9629]; // Center of India

  return (
    <div style={{ height: 360, position: "relative" }}>
      {userLoc && (
        <div
          style={{
            position: "absolute",
            zIndex: 1000,
            top: 8,
            left: 8,
            background: "rgba(17,25,40,0.6)",
            border: "1px solid rgba(255,255,255,0.15)",
            borderRadius: 8,
            padding: "8px 12px",
            color: "var(--text-secondary)",
            fontSize: 12,
          }}
        >
          Current Location: {userLoc.latitude.toFixed(3)}°,{" "}
          {userLoc.longitude.toFixed(3)}°
          {userLoc.accuracy ? ` • ±${Math.round(userLoc.accuracy)}m` : ""}
          <div style={{ marginTop: 4 }}>
            Region: {suggestMockLocation(userLoc.latitude, userLoc.longitude)}
          </div>
        </div>
      )}
      <MapContainer
        id="heatmap-map"
        center={center}
        zoom={4}
        style={{ height: "100%", width: "100%", borderRadius: 12 }}
        whenCreated={(map) => (mapRef.current = map)}
      >
        <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
        {userLoc && (
          <CircleMarker
            center={[userLoc.latitude, userLoc.longitude]}
            radius={10}
            pathOptions={{ color: "#3b82f6" }}
          >
            <Popup>
              <div style={{ minWidth: 160 }}>
                <div style={{ fontWeight: 700 }}>You are here</div>
                <div>Lat: {userLoc.latitude.toFixed(4)}</div>
                <div>Lon: {userLoc.longitude.toFixed(4)}</div>
                {userLoc.accuracy ? (
                  <div>Accuracy: ±{Math.round(userLoc.accuracy)}m</div>
                ) : null}
              </div>
            </Popup>
          </CircleMarker>
        )}
        {Object.values(mockUtilityData)
          .filter((r) => typeof r.lat === "number" && typeof r.lon === "number")
          .map((details) => {
            // Check if we have live API data for this city
            const livePos =
              positions.find((p) => p.name === details.utility_name) || {};
            // Use live health if available, else random mock health based on city data
            const health =
              livePos.health !== undefined
                ? livePos.health
                : 0.7 + Math.random() * 0.25; // Random health 0.7-0.95 for others
            const complaints =
              livePos.complaints || Math.floor(Math.random() * 20);

            return (
              <CircleMarker
                key={details.utility_name}
                center={[details.lat, details.lon]}
                radius={12}
                pathOptions={{
                  color:
                    health > 0.85
                      ? "#20e3b2"
                      : health > 0.7
                      ? "#f59e0b"
                      : "#ef4444",
                  fillColor:
                    health > 0.85
                      ? "#20e3b2"
                      : health > 0.7
                      ? "#f59e0b"
                      : "#ef4444",
                  fillOpacity: 0.2,
                }}
              >
                <Popup className="glass-popup">
                  <div style={{ minWidth: 220, padding: 4 }}>
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        marginBottom: 8,
                        borderBottom: "1px solid rgba(0,0,0,0.1)",
                        paddingBottom: 4,
                      }}
                    >
                      <span style={{ fontWeight: 700, fontSize: 14 }}>
                        {details.utility_name}
                      </span>
                      <span
                        style={{
                          fontSize: 11,
                          fontWeight: 600,
                          color:
                            health > 0.85
                              ? "#059669"
                              : health > 0.7
                              ? "#d97706"
                              : "#dc2626",
                          backgroundColor:
                            health > 0.85
                              ? "#d1fae5"
                              : health > 0.7
                              ? "#fef3c7"
                              : "#fee2e2",
                          padding: "2px 6px",
                          borderRadius: 4,
                        }}
                      >
                        {Math.round(health * 100)}% Health
                      </span>
                    </div>

                    <div
                      style={{
                        display: "grid",
                        gridTemplateColumns: "1fr 1fr",
                        gap: 8,
                        fontSize: 11,
                      }}
                    >
                      <div>
                        <div style={{ color: "#64748b", fontSize: 10 }}>
                          Complaints
                        </div>
                        <div style={{ fontWeight: 600 }}>{complaints}</div>
                      </div>
                      <div>
                        <div style={{ color: "#64748b", fontSize: 10 }}>
                          Avg Demand
                        </div>
                        <div style={{ fontWeight: 600 }}>
                          {details.avg_demand_mw || "-"} MW
                        </div>
                      </div>
                      <div>
                        <div style={{ color: "#64748b", fontSize: 10 }}>
                          Renewables
                        </div>
                        <div style={{ fontWeight: 600, color: "#059669" }}>
                          {details.renewable_share || 0}%
                        </div>
                      </div>
                      <div>
                        <div style={{ color: "#64748b", fontSize: 10 }}>
                          Outages
                        </div>
                        <div style={{ fontWeight: 600 }}>
                          {details.avg_outage_minutes || 0} min/mo
                        </div>
                      </div>
                      <div>
                        <div style={{ color: "#64748b", fontSize: 10 }}>
                          Residential Rate
                        </div>
                        <div style={{ fontWeight: 600 }}>
                          {details.residential || "-"}
                          {details.grid_frequency_hz === 50
                            ? " ₹/kWh"
                            : " $/kWh"}
                        </div>
                      </div>
                      <div>
                        <div style={{ color: "#64748b", fontSize: 10 }}>
                          Peak Hours
                        </div>
                        <div style={{ fontWeight: 600 }}>
                          {details.peak_hours || "-"}
                        </div>
                      </div>
                    </div>
                  </div>
                </Popup>
              </CircleMarker>
            );
          })}
      </MapContainer>
    </div>
  );
}
