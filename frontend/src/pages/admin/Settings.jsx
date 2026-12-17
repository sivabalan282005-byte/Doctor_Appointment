import { useEffect, useState } from "react";
import { getAdminSettings, saveSettings, uploadLogo, SERVER_URL } from "../../services/api";

const MAX_SIZE = 2 * 1024 * 1024;

export default function Settings() {
  const [form, setForm] = useState({
    app_name: "", commission_percentage: "", restriction_hours: "",
  });
  const [logoUrl, setLogoUrl] = useState(null);
  const [file, setFile] = useState(null);
  const [fileKey, setFileKey] = useState(0);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    getAdminSettings()
      .then((s) => {
        setForm({
          app_name: s.app_name,
          commission_percentage: s.commission_percentage,
          restriction_hours: s.restriction_hours,
        });
        setLogoUrl(s.logo_url);
      })
      .catch((err) => setError(err.message));
  }, []);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  function handleFile(e) {
    const picked = e.target.files[0];
    setError("");
    setFile(null);
    if (!picked) return;
    if (!["image/png", "image/jpeg"].includes(picked.type)) {
      setError("Logo must be a PNG or JPG");
      setFileKey((k) => k + 1);
      return;
    }
    if (picked.size > MAX_SIZE) {
      setError("Logo must be 2 MB or smaller");
      setFileKey((k) => k + 1);
      return;
    }
    setFile(picked);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setSuccess("");
    setSaving(true);
    try {
      await saveSettings(form);
      if (file) {
        const data = await uploadLogo(file);
        setLogoUrl(data.logo_url);
        setFile(null);
        setFileKey((k) => k + 1);
      }
      setSuccess("Settings saved");
      window.dispatchEvent(new Event("settings-changed"));
    } catch (err) {
      setError(err.message);
    }
    setSaving(false);
  }

  return (
    <div className="container my-5" style={{ maxWidth: 550 }}>
      <h3>Application Settings</h3>
      {error && <div className="alert alert-danger">{error}</div>}
      {success && <div className="alert alert-success">{success}</div>}

      <form onSubmit={handleSubmit}>
        <label className="form-label">Application name</label>
        <input className="form-control mb-3" name="app_name" maxLength={60}
          value={form.app_name} onChange={handleChange} required />

        <label className="form-label d-block">Application logo</label>
        {logoUrl && (
          <img src={`${SERVER_URL}${logoUrl}`} alt="Current logo"
            style={{ maxHeight: 80 }} className="mb-2 d-block" />
        )}
        <input key={fileKey} className="form-control" type="file"
          accept=".png,.jpg,.jpeg" onChange={handleFile} />
        <div className="form-text mb-3">PNG or JPG · Maximum 2 MB</div>

        <label className="form-label">Admin commission (%)</label>
        <input className="form-control mb-3" type="number" name="commission_percentage"
          min="0" max="100" step="0.01"
          value={form.commission_percentage} onChange={handleChange} required />

        <label className="form-label">Cancellation / rescheduling restriction (hours)</label>
        <input className="form-control mb-3" type="number" name="restriction_hours"
          min="0" max="720" step="1"
          value={form.restriction_hours} onChange={handleChange} required />

        <button className="btn btn-primary w-100" disabled={saving}>
          {saving ? "Saving..." : "Save settings"}
        </button>
      </form>
    </div>
  );
}