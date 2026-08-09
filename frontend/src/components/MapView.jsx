import { MapContainer, TileLayer, CircleMarker, Popup, useMap } from "react-leaflet";
import { Link } from "react-router-dom";
import { useEffect } from "react";
import "leaflet/dist/leaflet.css";

const priorityColor = {
  HIGH: "#e5484d",
  MEDIUM: "#e0a100",
  LOW: "#2e9e5b",
};

const statusOpacity = {
  open: 1,
  in_progress: 0.85,
  resolved: 0.45,
};

function FitBounds({ points }) {
  const map = useMap();
  useEffect(() => {
    if (points.length > 0) {
      const bounds = points.map((p) => [p.lat, p.lng]);
      map.fitBounds(bounds, { padding: [30, 30], maxZoom: 15 });
    }
  }, [points, map]);
  return null;
}

export default function MapView({ issues, height = "420px", center = [17.385, 78.4867] }) {
  const points = issues.filter((i) => i.lat && i.lng);

  return (
    <div className="rounded-xl overflow-hidden border border-line" style={{ height }}>
      <MapContainer center={center} zoom={13} style={{ height: "100%", width: "100%" }} scrollWheelZoom={false}>
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        {points.length > 0 && <FitBounds points={points} />}
        {points.map((issue) => (
          <CircleMarker
            key={issue.id}
            center={[issue.lat, issue.lng]}
            radius={9}
            pathOptions={{
              color: "#14213d",
              weight: 1.5,
              fillColor: priorityColor[issue.priority] || "#5c6470",
              fillOpacity: statusOpacity[issue.status] ?? 0.8,
            }}
          >
            <Popup>
              <div className="font-body min-w-[180px]">
                <div className="font-display font-semibold text-ink text-sm">{issue.title}</div>
                <div className="text-xs text-slate mt-0.5">{issue.address || issue.category}</div>
                <div className="text-xs mt-1">{issue.affectedCount} people affected</div>
                <Link to={`/issue/${issue.id}`} className="text-xs font-semibold text-amber-dark mt-1.5 inline-block">
                  View details →
                </Link>
              </div>
            </Popup>
          </CircleMarker>
        ))}
      </MapContainer>
    </div>
  );
}
