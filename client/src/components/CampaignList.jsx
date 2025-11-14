import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import API from "../api";

export default function CampaignList() {
  const [list, setList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [mailpitStatus, setMailpitStatus] = useState("checking");

  const loadCampaigns = async () => {
    try {
      setLoading(true);
      const res = await API.get("/campaigns");
      setList(Array.isArray(res.data) ? res.data : []);
    } catch (err) {
      console.error("Error loading campaigns:", err);
      setError("Failed to load campaigns");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCampaigns();
  }, []);

  const sendCampaign = async (id) => {
    try {
      await API.post(`/campaigns/${id}/send`);
      alert("✅ Campaign queued! Check Mailpit (Inbox)");
      loadCampaigns();
    } catch (err) {
      console.error("Error sending campaign:", err);
      alert("Error sending campaign. Check console.");
    }
  };

  // --- Mailpit status checker ---
  useEffect(() => {
    const checkMailpit = async () => {
      try {
        const res = await fetch("http://localhost:5000/api/mailpit-status");
        if (res.ok) setMailpitStatus("online");
        else setMailpitStatus("offline");
      } catch {
        setMailpitStatus("offline");
      }
    };
    checkMailpit();
  }, []);

  return (
    <div className="max-w-5xl mx-auto mt-10 px-4">
      {/* Header row */}
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-indigo-700">All Campaigns</h2>
        <button
          onClick={() => window.open("http://localhost:8025", "_blank")}
          className="bg-black text-white rounded-lg px-4 py-2 shadow hover:bg-gray-800 transition"
        >
          📨 Open Mailpit Inbox
        </button>
      </div>

      {/* Mailpit status */}
      <div className="mb-4 text-sm">
        Mailpit Status:{" "}
        <span
          className={`font-semibold ${
            mailpitStatus === "online"
              ? "text-green-600"
              : mailpitStatus === "checking"
              ? "text-yellow-600"
              : "text-red-600"
          }`}
        >
          {mailpitStatus === "online"
            ? "Online ✅"
            : mailpitStatus === "checking"
            ? "Checking..."
            : "Offline ❌"}
        </span>
      </div>

      {/* Loading / error states */}
      {loading && <p className="text-gray-500">Loading campaigns...</p>}
      {error && <p className="text-red-500">{error}</p>}
      {!loading && list.length === 0 && (
        <p className="text-gray-600">No campaigns yet. Create one!</p>
      )}

      {/* Campaign cards */}
      <div className="space-y-6">
        {list.map((c) => (
          <div
            key={c._id}
            className="bg-white rounded-xl shadow-md p-6 border border-gray-100 
                       hover:shadow-lg hover:-translate-y-1 transition transform"
          >
            <h3 className="text-xl font-semibold text-indigo-700 mb-2">
              {c.title}
            </h3>
            <p className="text-gray-700">
              <span className="font-semibold">Subject:</span> {c.subject}
            </p>
            <p className="text-gray-700 mt-1">
              <span className="font-semibold">Status:</span>{" "}
              <span
                className={`px-2 py-1 rounded-md text-sm font-medium ${
                  c.status === "Sent"
                    ? "bg-green-100 text-green-700"
                    : "bg-yellow-100 text-yellow-700"
                }`}
              >
                {c.status || "Draft"}
              </span>{" "}
              | <span className="font-semibold">Sent:</span> {c.sentCount || 0}
            </p>

            <div className="mt-4 flex gap-4">
              <button
                onClick={() => sendCampaign(c._id || c.id)}
                className="bg-indigo-600 text-white px-4 py-2 rounded-md 
                           hover:bg-indigo-700 transition"
              >
                Send
              </button>
              <Link
                to={`/campaign/${c._id}`}
                className="text-indigo-600 font-medium hover:underline"
              >
                View
              </Link>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}