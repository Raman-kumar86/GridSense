import React, { useState, useEffect } from "react";
import { MapContainer, TileLayer, Marker, Popup, useMap } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import L from "leaflet";

// Fix for default Leaflet marker icons in React
import icon from "leaflet/dist/images/marker-icon.png";
import iconShadow from "leaflet/dist/images/marker-shadow.png";

let DefaultIcon = L.icon({
  iconUrl: icon,
  shadowUrl: iconShadow,
  iconSize: [25, 41],
  iconAnchor: [12, 41],
});

L.Marker.prototype.options.icon = DefaultIcon;

// Custom Pins
const redPin = new L.Icon({
  iconUrl:
    "https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-red.png",
  shadowUrl:
    "https://cdnjs.cloudflare.com/ajax/libs/leaflet/0.7.7/images/marker-shadow.png",
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41],
});

const greenPin = new L.Icon({
  iconUrl:
    "https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-green.png",
  shadowUrl:
    "https://cdnjs.cloudflare.com/ajax/libs/leaflet/0.7.7/images/marker-shadow.png",
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41],
});

function MapUpdater({ center }) {
  const map = useMap();
  useEffect(() => {
    map.flyTo(center, 13);
  }, [center, map]);
  return null;
}

export default function MaintenanceMap() {
  const [tickets, setTickets] = useState([]);
  const [activeTicket, setActiveTicket] = useState(null);
  // Default Center (New Delhi as per mock data)
  const [mapCenter, setMapCenter] = useState([28.6139, 77.209]);

  // Poll for tickets
  useEffect(() => {
    const fetchTickets = async () => {
      try {
        const res = await fetch("http://localhost:5000/api/tickets");
        const rawData = await res.json();
        // Add random jitter to overlapping coordinates
        const jittered = rawData.map((t) => {
          // Check if any other ticket has essentially same coords
          const isOverlapping = rawData.some(
            (other) =>
              other._id !== t._id &&
              Math.abs(other.location.lat - t.location.lat) < 0.0001 &&
              Math.abs(other.location.lng - t.location.lng) < 0.0001
          );
          if (isOverlapping) {
            return {
              ...t,
              location: {
                lat: t.location.lat + (Math.random() - 0.5) * 0.0005,
                lng: t.location.lng + (Math.random() - 0.5) * 0.0005,
              },
            };
          }
          return t;
        });
        setTickets(jittered);
      } catch (err) {
        console.error("Failed to fetch tickets", err);
      }
    };

    // Get User Location
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setMapCenter([position.coords.latitude, position.coords.longitude]);
        },
        (error) => {
          console.error("Error getting location:", error);
          // Default to New Delhi on error
        }
      );
    }

    fetchTickets();
    const interval = setInterval(fetchTickets, 3000); // 3s polling for real-time feel
    return () => clearInterval(interval);
  }, []);

  const resolveTicket = async (id) => {
    try {
      await fetch(`http://localhost:5000/api/tickets/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: "Resolved" }),
      });
      // Optimistic update
      setTickets((prev) =>
        prev.map((t) => (t._id === id ? { ...t, status: "Resolved" } : t))
      );
    } catch (err) {
      console.error("Failed to resolve", err);
    }
  };

  const deleteTicket = async (id, e) => {
    e.stopPropagation(); // Prevent card click
    try {
      await fetch(`http://localhost:5000/api/tickets/${id}`, {
        method: "DELETE",
      });
      setTickets((prev) => prev.filter((t) => t._id !== id));
      if (activeTicket && activeTicket._id === id) {
        setActiveTicket(null);
      }
    } catch (err) {
      console.error("Failed to delete", err);
    }
  };

  const handleTicketClick = (ticket) => {
    setActiveTicket(ticket);
    setMapCenter([ticket.location.lat, ticket.location.lng]);
  };

  return (
    <div className="flex h-full bg-[#080c14] text-white overflow-hidden">
      {/* Sidebar List */}
      <div className="w-80 border-r border-white/10 flex flex-col bg-slate-900/50 backdrop-blur-md">
        <div className="p-4 border-b border-white/10">
          <h2 className="text-lg font-bold text-cyan-400 flex items-center gap-2">
            <i className="fas fa-wrench"></i> ACTIVE TICKETS
          </h2>
        </div>

        <div className="flex-1 overflow-y-auto p-2 space-y-2">
          {tickets.length === 0 && (
            <div className="text-center text-slate-500 py-10 italic">
              No tickets found.
            </div>
          )}
          {tickets.map((ticket) => (
            <div
              key={ticket._id}
              onClick={() => handleTicketClick(ticket)}
              className={`p-3 rounded-lg cursor-pointer border transition-all ${
                ticket.status === "Pending"
                  ? "bg-red-900/10 border-red-500/30 hover:bg-red-900/20"
                  : "bg-green-900/10 border-green-500/30 hover:bg-green-900/20"
              }`}
            >
              <div className="flex justify-between items-start mb-1">
                <span className="font-mono font-bold text-sm">
                  {ticket.assetId}
                </span>
                <span
                  className={`text-[10px] px-2 py-0.5 rounded font-bold ${
                    ticket.status === "Pending"
                      ? "bg-red-500 text-black"
                      : "bg-green-500 text-black"
                  }`}
                >
                  {ticket.status.toUpperCase()}
                </span>
              </div>
              <div className="flex justify-between items-center mb-1">
                <div className="text-xs text-slate-400">{ticket.issueType}</div>
                <button
                  onClick={(e) => deleteTicket(ticket._id, e)}
                  title="Delete Ticket"
                  className="z-10 text-slate-500 hover:text-red-500 transition-colors p-1"
                >
                  <i className="fas fa-trash"></i>
                </button>
              </div>
              <div className="text-[10px] text-slate-500 font-mono">
                {new Date(ticket.timestamp).toLocaleTimeString()}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Map Area */}
      <div className="flex-1 relative z-0">
        {" "}
        {/* z-0 critical for Leaflet */}
        <MapContainer
          center={mapCenter}
          zoom={12}
          style={{ height: "100%", width: "100%", background: "#0f172a" }}
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
          />

          <MapUpdater center={mapCenter} />

          {tickets.map((ticket) => (
            <Marker
              key={ticket._id}
              position={[ticket.location.lat, ticket.location.lng]}
              icon={ticket.status === "Pending" ? redPin : greenPin}
            >
              <Popup className="custom-popup">
                <div className="p-2 min-w-[200px]">
                  <h3 className="font-bold whitespace-nowrap">
                    {ticket.assetId}
                  </h3>
                  <p className="text-sm my-1 font-mono text-cyan-700 font-bold">
                    {ticket.issueType}
                  </p>
                  {ticket.description && (
                    <div className="bg-slate-100 p-2 rounded text-xs mb-3 italic text-slate-700 border border-slate-200">
                      "{ticket.description}"
                    </div>
                  )}
                  {ticket.status === "Pending" && (
                    <button
                      onClick={() => resolveTicket(ticket._id)}
                      className="w-full bg-green-500 hover:bg-green-600 text-white text-xs font-bold py-2 rounded"
                    >
                      MARK RESOLVED
                    </button>
                  )}
                  {ticket.status === "Resolved" && (
                    <div className="text-center text-green-600 font-bold text-xs uppercase border border-green-200 rounded py-1">
                      Fixed
                    </div>
                  )}
                </div>
              </Popup>
            </Marker>
          ))}
        </MapContainer>
        {/* Overlay Legend */}
        <div className="absolute top-4 right-4 bg-black/80 backdrop-blur border border-white/20 p-3 rounded text-xs text-white z-[1000]">
          <div className="flex items-center gap-2 mb-2">
            <span className="w-3 h-3 rounded-full bg-red-500"></span> Pending
            Fault
          </div>
          <div className="flex items-center gap-2">
            <span className="w-3 h-3 rounded-full bg-green-500"></span> Resolved
          </div>
        </div>
      </div>
    </div>
  );
}
