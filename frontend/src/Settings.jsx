
import { useState, useEffect } from "react";
import { Settings, Save } from "lucide-react";
import "./Settings.css";

function SettingsPage() {
  const [shopName, setShopName] = useState("TechNotes Repair Shop");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [address, setAddress] = useState("");

  // Load saved settings when the page opens
  useEffect(() => {
    const savedSettings = localStorage.getItem("shopSettings");

    if (savedSettings) {
      const settings = JSON.parse(savedSettings);

      setShopName(settings.shopName || "TechNotes Repair Shop");
      setPhone(settings.phone || "");
      setEmail(settings.email || "");
      setAddress(settings.address || "");
    }
  }, []);

  // Save settings
  const handleSave = (e) => {
    e.preventDefault();

    const settings = {
      shopName,
      phone,
      email,
      address
    };

    localStorage.setItem("shopSettings", JSON.stringify(settings));

    alert("Settings saved successfully!");
  };

  return (
    <div className="settings-page">
      <div className="settings-heading">
        <Settings size={28} />
        <h2>Shop Settings</h2>
      </div>

      <p>Manage your repair shop information.</p>

      <form className="settings-form" onSubmit={handleSave}>
        <label>Shop Name</label>
        <input
          type="text"
          value={shopName}
          onChange={(e) => setShopName(e.target.value)}
          required
        />

        <label>Phone Number</label>
        <input
          type="tel"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          placeholder="Enter phone number"
        />

        <label>Email Address</label>
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Enter email address"
        />

        <label>Shop Address</label>
        <textarea
          value={address}
          onChange={(e) => setAddress(e.target.value)}
          placeholder="Enter shop address"
        />

        <button type="submit">
          <Save size={18} /> Save Settings
        </button>
      </form>
    </div>
  );
}

export default SettingsPage;
