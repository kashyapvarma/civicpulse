import { useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Camera, MapPin, Loader2, CheckCircle2, X, Sparkles } from "lucide-react";
import { api, getClientId, getReporterName, setReporterName } from "../api";

export default function ReportIssue() {
  const navigate = useNavigate();
  const fileRef = useRef(null);

  const [photo, setPhoto] = useState(null);
  const [photoPreview, setPhotoPreview] = useState(null);
  const [description, setDescription] = useState("");
  const [name, setName] = useState(getReporterName());
  const [location, setLocation] = useState({ lat: null, lng: null, address: "" });
  const [locating, setLocating] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState(null);

  function handlePhoto(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    setPhoto(file);
    setPhotoPreview(URL.createObjectURL(file));
  }

  function detectLocation() {
    if (!navigator.geolocation) {
      setError("Geolocation isn't available in this browser. Enter an address manually below.");
      return;
    }
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLocation((l) => ({ ...l, lat: pos.coords.latitude, lng: pos.coords.longitude }));
        setLocating(false);
      },
      () => {
        setError("Couldn't detect your location. Please enter an address manually.");
        setLocating(false);
      },
      { timeout: 8000 }
    );
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    if (description.trim().length < 5) {
      setError("Please add a short description of the issue.");
      return;
    }

    setSubmitting(true);
    try {
      const clientId = getClientId();
      if (name) setReporterName(name);

      const form = new FormData();
      form.append("description", description);
      form.append("reporterName", name || "Anonymous");
      form.append("clientId", clientId);
      if (location.lat) form.append("lat", location.lat);
      if (location.lng) form.append("lng", location.lng);
      if (location.address) form.append("address", location.address);
      if (photo) form.append("photo", photo);

      const res = await api.post("/api/issues", form, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      setResult(res.data);
    } catch (err) {
      setError(err.response?.data?.error || "Something went wrong. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  if (result) {
    return <SuccessCard result={result} onDone={() => navigate("/my-reports")} />;
  }

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 py-10 sm:py-14">
      <h1 className="font-display text-3xl font-bold text-ink">Report an Issue</h1>
      <p className="text-slate mt-1.5">
        Tell us what's wrong — CivicPulse will classify it and route it to the right department.
      </p>

      <form onSubmit={handleSubmit} className="mt-8 space-y-6">
        {/* Photo */}
        <div>
          <label className="block text-sm font-semibold text-ink mb-2">Photo</label>
          {photoPreview ? (
            <div className="relative w-full h-52 rounded-xl overflow-hidden border border-line">
              <img src={photoPreview} alt="Preview" className="w-full h-full object-cover" />
              <button
                type="button"
                onClick={() => {
                  setPhoto(null);
                  setPhotoPreview(null);
                }}
                className="absolute top-2 right-2 bg-ink/80 text-paper rounded-full p-1.5"
              >
                <X size={16} />
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              className="w-full h-40 rounded-xl border-2 border-dashed border-line grid place-items-center gap-2 text-slate hover:border-amber hover:text-amber-dark transition-colors"
            >
              <Camera size={26} />
              <span className="text-sm font-medium">Tap to take or upload a photo</span>
            </button>
          )}
          <input ref={fileRef} type="file" accept="image/*" capture="environment" onChange={handlePhoto} className="hidden" />
        </div>

        {/* Description */}
        <div>
          <label className="block text-sm font-semibold text-ink mb-2">Describe the issue</label>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={4}
            placeholder="e.g. Large pothole near the main road, vehicles are struggling to pass."
            className="w-full rounded-xl border border-line px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-amber/60 focus:border-amber resize-none"
          />
        </div>

        {/* Location */}
        <div>
          <label className="block text-sm font-semibold text-ink mb-2">Location</label>
          <div className="flex flex-col sm:flex-row gap-2">
            <button
              type="button"
              onClick={detectLocation}
              disabled={locating}
              className="inline-flex items-center justify-center gap-2 border border-line rounded-xl px-4 py-3 text-sm font-medium hover:border-ink transition-colors sm:w-auto"
            >
              {locating ? <Loader2 size={16} className="animate-spin" /> : <MapPin size={16} />}
              {location.lat ? "Location detected" : "Auto-detect my location"}
            </button>
            <input
              type="text"
              value={location.address}
              onChange={(e) => setLocation((l) => ({ ...l, address: e.target.value }))}
              placeholder="Or type an address / landmark"
              className="flex-1 rounded-xl border border-line px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-amber/60 focus:border-amber"
            />
          </div>
          {location.lat && (
            <p className="text-xs text-slate mt-1.5">
              📍 {location.lat.toFixed(5)}, {location.lng.toFixed(5)}
            </p>
          )}
        </div>

        {/* Name */}
        <div>
          <label className="block text-sm font-semibold text-ink mb-2">Your name (optional)</label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Anonymous"
            className="w-full rounded-xl border border-line px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-amber/60 focus:border-amber"
          />
        </div>

        {error && (
          <p className="text-sm text-red bg-red-bg border border-red/30 rounded-lg px-4 py-2.5">{error}</p>
        )}

        <button
          type="submit"
          disabled={submitting}
          className="w-full inline-flex items-center justify-center gap-2 bg-ink text-paper font-semibold py-3.5 rounded-xl hover:bg-ink-light transition-colors disabled:opacity-60"
        >
          {submitting ? (
            <>
              <Loader2 size={18} className="animate-spin" /> Analyzing report…
            </>
          ) : (
            <>
              <Sparkles size={18} /> Submit Report
            </>
          )}
        </button>
      </form>
    </div>
  );
}

function SuccessCard({ result, onDone }) {
  const { issue, analysis } = result;
  return (
    <div className="max-w-lg mx-auto px-4 sm:px-6 py-14 sm:py-20 text-center">
      <div className="w-16 h-16 rounded-full bg-green-bg text-green grid place-items-center mx-auto mb-5">
        <CheckCircle2 size={32} />
      </div>
      <h1 className="font-display text-2xl font-bold text-ink">Report submitted</h1>
      <p className="text-slate mt-1.5">
        Ticket <span className="ticket-stamp text-xs">{issue.id}</span> created successfully.
      </p>

      <div className="mt-7 bg-white border border-line rounded-xl overflow-hidden text-left">
        <div className="bg-ink text-paper px-5 py-3 font-mono text-xs uppercase tracking-widest flex items-center gap-2">
          <Sparkles size={13} className="text-amber" /> AI Issue Analysis
        </div>
        <div className="p-5 space-y-3 text-sm">
          <Row label="Category" value={analysis.category} />
          <Row
            label="Priority"
            value={
              <span
                className={
                  analysis.priority === "HIGH"
                    ? "text-red font-semibold"
                    : analysis.priority === "MEDIUM"
                    ? "text-[#8a6100] font-semibold"
                    : "text-green font-semibold"
                }
              >
                {analysis.priority}
              </span>
            }
          />
          <Row label="Department" value={analysis.department} />
          <Row label="Suggested action" value={analysis.suggestedAction} />
        </div>
      </div>

      <button
        onClick={onDone}
        className="w-full mt-7 bg-amber text-ink font-semibold py-3.5 rounded-xl hover:bg-amber-dark transition-colors"
      >
        Track my reports
      </button>
    </div>
  );
}

function Row({ label, value }) {
  return (
    <div className="flex items-start justify-between gap-4 border-b border-line/70 pb-3 last:border-0 last:pb-0">
      <span className="text-slate">{label}</span>
      <span className="text-ink font-medium text-right">{value}</span>
    </div>
  );
}
