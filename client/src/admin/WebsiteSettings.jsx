
import { useEffect, useState } from "react";
import api from "../api";

const initialSettings = {
  siteName: "Sweet Oven",
  tagline: "Freshly Baked Happiness",
  logo: "",
  favicon: "",
  email: "",
  phone: "",
  address: "",
  socialLinks: {
    instagram: "",
    facebook: "",
    youtube: "",
    whatsapp: "",
  },
  colors: {
    primary: "#C87941",
    secondary: "#593B2D",
    background: "#FFFCF9",
  },
  metaTitle: "",
  metaDescription: "",
  relatedProductsEnabled: true,
  relatedProductsLimit: 4,
};

const inputClass =
  "w-full border border-orange-200 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-orange-100 focus:border-orange-400";

function WebsiteSettings() {
  const [settings, setSettings] = useState(initialSettings);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchSettings = async () => {
      try {
        const response = await api.get("/website-settings");

        setSettings({
          ...initialSettings,
          ...response.data,
          socialLinks: {
            ...initialSettings.socialLinks,
            ...(response.data.socialLinks || {}),
          },
          colors: {
            ...initialSettings.colors,
            ...(response.data.colors || {}),
          },
        });
      } catch (err) {
        console.error("Settings loading error:", err);
        setError("Website settings could not be loaded.");
      } finally {
        setLoading(false);
      }
    };

    fetchSettings();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setSettings((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleNestedChange = (group, field, value) => {
    setSettings((prev) => ({
      ...prev,
      [group]: {
        ...prev[group],
        [field]: value,
      },
    }));
  };

  const handleSave = async (e) => {
    e.preventDefault();

    setSaving(true);
    setMessage("");
    setError("");

    try {
      const payload = {
        ...settings,
        relatedProductsLimit: Number(
          settings.relatedProductsLimit
        ),
      };

      const response = await api.put(
        "/website-settings",
        payload
      );

      setSettings((prev) => ({
        ...prev,
        ...response.data.settings,
      }));

      setMessage("Website settings saved successfully!");
    } catch (err) {
      console.error("Settings save error:", err);

      setError(
        err.response?.data?.message ||
          "Could not save website settings."
      );
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <p className="text-center py-16 text-stone-500">
        Loading website settings...
      </p>
    );
  }

  return (
    <div className="max-w-5xl mx-auto space-y-8">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold text-[#593B2D]">
          Website Settings
        </h1>

        <p className="text-stone-500 mt-2">
          Manage your Sweet Oven website information.
        </p>
      </div>

      <form onSubmit={handleSave} className="space-y-8">

        {/* General Settings */}
        <section className="bg-white rounded-2xl p-5 sm:p-8 shadow-sm border border-orange-100">
          <h2 className="text-xl font-bold text-[#593B2D] mb-6">
            General Settings
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div>
              <label className="block text-sm font-semibold mb-2">
                Website Name
              </label>

              <input
                name="siteName"
                value={settings.siteName}
                onChange={handleChange}
                className={inputClass}
              />
            </div>

            <div>
              <label className="block text-sm font-semibold mb-2">
                Tagline
              </label>

              <input
                name="tagline"
                value={settings.tagline}
                onChange={handleChange}
                className={inputClass}
              />
            </div>

            <div>
              <label className="block text-sm font-semibold mb-2">
                Logo URL
              </label>

              <input
                name="logo"
                value={settings.logo}
                onChange={handleChange}
                placeholder="Enter logo image URL"
                className={inputClass}
              />
            </div>

            <div>
              <label className="block text-sm font-semibold mb-2">
                Favicon URL
              </label>

              <input
                name="favicon"
                value={settings.favicon}
                onChange={handleChange}
                placeholder="Enter favicon image URL"
                className={inputClass}
              />
            </div>
          </div>

          {settings.logo && (
            <div className="mt-5">
              <p className="text-sm font-semibold mb-2">
                Logo Preview
              </p>

              <img
                src={settings.logo}
                alt="Website logo preview"
                className="h-20 max-w-48 object-contain border rounded-xl p-2"
              />
            </div>
          )}
        </section>

        {/* Contact Settings */}
        <section className="bg-white rounded-2xl p-5 sm:p-8 shadow-sm border border-orange-100">
          <h2 className="text-xl font-bold text-[#593B2D] mb-6">
            Contact Details
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div>
              <label className="block text-sm font-semibold mb-2">
                Email
              </label>

              <input
                type="email"
                name="email"
                value={settings.email}
                onChange={handleChange}
                className={inputClass}
              />
            </div>

            <div>
              <label className="block text-sm font-semibold mb-2">
                Phone
              </label>

              <input
                name="phone"
                value={settings.phone}
                onChange={handleChange}
                className={inputClass}
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-sm font-semibold mb-2">
                Address
              </label>

              <textarea
                name="address"
                rows="3"
                value={settings.address}
                onChange={handleChange}
                className={inputClass}
              />
            </div>
          </div>
        </section>

        {/* Social Links */}
        <section className="bg-white rounded-2xl p-5 sm:p-8 shadow-sm border border-orange-100">
          <h2 className="text-xl font-bold text-[#593B2D] mb-6">
            Social Media Links
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            {Object.keys(settings.socialLinks).map((field) => (
              <div key={field}>
                <label className="block text-sm font-semibold mb-2 capitalize">
                  {field}
                </label>

                <input
                  value={settings.socialLinks[field]}
                  onChange={(e) =>
                    handleNestedChange(
                      "socialLinks",
                      field,
                      e.target.value
                    )
                  }
                  placeholder={`Enter ${field} URL`}
                  className={inputClass}
                />
              </div>
            ))}
          </div>
        </section>

        {/* Website Colours */}
        <section className="bg-white rounded-2xl p-5 sm:p-8 shadow-sm border border-orange-100">
          <h2 className="text-xl font-bold text-[#593B2D] mb-6">
            Website Colours
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
            {Object.keys(settings.colors).map((field) => (
              <div key={field}>
                <label className="block text-sm font-semibold mb-2 capitalize">
                  {field} Colour
                </label>

                <div className="flex items-center gap-3 border rounded-xl p-2">
                  <input
                    type="color"
                    value={settings.colors[field]}
                    onChange={(e) =>
                      handleNestedChange(
                        "colors",
                        field,
                        e.target.value
                      )
                    }
                    className="w-12 h-10 cursor-pointer"
                  />

                  <span className="text-sm text-stone-600">
                    {settings.colors[field]}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* SEO Settings */}
        <section className="bg-white rounded-2xl p-5 sm:p-8 shadow-sm border border-orange-100">
          <h2 className="text-xl font-bold text-[#593B2D] mb-6">
            SEO Settings
          </h2>

          <div className="space-y-5">
            <div>
              <label className="block text-sm font-semibold mb-2">
                Meta Title
              </label>

              <input
                name="metaTitle"
                value={settings.metaTitle}
                onChange={handleChange}
                className={inputClass}
              />
            </div>

            <div>
              <label className="block text-sm font-semibold mb-2">
                Meta Description
              </label>

              <textarea
                name="metaDescription"
                rows="4"
                value={settings.metaDescription}
                onChange={handleChange}
                className={inputClass}
              />
            </div>
          </div>
        </section>

        {/* Related Products */}
        <section className="bg-white rounded-2xl p-5 sm:p-8 shadow-sm border border-orange-100">
          <h2 className="text-xl font-bold text-[#593B2D] mb-6">
            Related Products Settings
          </h2>

          <label className="flex items-center gap-3 cursor-pointer">
            <input
              type="checkbox"
              checked={settings.relatedProductsEnabled}
              onChange={(e) =>
                setSettings((prev) => ({
                  ...prev,
                  relatedProductsEnabled: e.target.checked,
                }))
              }
              className="w-5 h-5 accent-orange-600"
            />

            <span className="font-medium">
              Enable Related Products
            </span>
          </label>

          <div className="mt-5 max-w-xs">
            <label className="block text-sm font-semibold mb-2">
              Number of Related Products
            </label>

            <input
              type="number"
              min="1"
              max="12"
              value={settings.relatedProductsLimit}
              onChange={(e) =>
                setSettings((prev) => ({
                  ...prev,
                  relatedProductsLimit: e.target.value,
                }))
              }
              className={inputClass}
            />
          </div>
        </section>

        {error && (
          <p className="bg-red-50 text-red-700 p-4 rounded-xl">
            {error}
          </p>
        )}

        {message && (
          <p className="bg-green-50 text-green-700 p-4 rounded-xl">
            {message}
          </p>
        )}

        <button
          type="submit"
          disabled={saving}
          className="bg-[#806A58] hover:bg-[#654F3F] text-white px-8 py-3.5 rounded-xl font-semibold transition disabled:opacity-60"
        >
          {saving ? "Saving..." : "Save Website Settings"}
        </button>
      </form>
    </div>
  );
}

export default WebsiteSettings;
