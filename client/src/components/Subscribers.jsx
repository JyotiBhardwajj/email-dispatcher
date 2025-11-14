import React, { useEffect, useState } from "react";
import API from "../api";

export default function Subscribers() {
  const [subs, setSubs] = useState([]);
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const loadSubs = async () => {
    try {
      setLoading(true);
      const res = await API.get("/subscribers");
      setSubs(Array.isArray(res.data) ? res.data : []);
    } catch (err) {
      console.error("Error loading subscribers:", err);
      setError("Failed to load subscribers");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadSubs();
  }, []);

  const addSub = async (e) => {
    e.preventDefault();
    try {
      await API.post("/subscribers", { email, name });
      setEmail("");
      setName("");
      alert("Subscriber added successfully!");
      loadSubs();
    } catch (err) {
      console.error("Error adding subscriber:", err);
      alert("Error adding subscriber. Check console.");
    }
  };

  return (
    <div className="max-w-2xl mx-auto mt-10 bg-white rounded-xl shadow-lg border border-purple-100 p-8">
      <h2 className="text-2xl font-bold text-purple-700 mb-6 text-center">
        Subscribers
      </h2>

      {loading && (
        <p className="text-gray-500 text-center animate-pulse">
          Loading subscribers...
        </p>
      )}
      {error && <p className="text-red-500 text-center">{error}</p>}

      {/* Add Subscriber Form */}
      <form onSubmit={addSub} className="flex flex-col md:flex-row gap-4 mb-6">
        <input
          type="email"
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
          className="flex-1 border border-gray-300 rounded-md px-4 py-2 focus:outline-none focus:ring-2 focus:ring-purple-400"
        />
        <input
          type="text"
          placeholder="Name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="flex-1 border border-gray-300 rounded-md px-4 py-2 focus:outline-none focus:ring-2 focus:ring-purple-400"
        />
        <button
          type="submit"
          className="bg-purple-600 text-white px-6 py-2 rounded-md hover:bg-purple-700 transition"
        >
          Add
        </button>
      </form>

      {/* Empty state */}
      {!loading && subs.length === 0 && (
        <p className="text-gray-600 text-center">No subscribers yet.</p>
      )}

      {/* Subscriber list */}
      <div className="space-y-3">
        {subs.map((s) => (
          <div
            key={s._id}
            className="flex justify-between items-center bg-purple-50 px-4 py-3 rounded-md shadow-sm"
          >
            <p className="text-gray-800">
              <span className="font-semibold">{s.name || "Unnamed"}</span> —{" "}
              <span className="text-gray-600">{s.email}</span>
            </p>
            <button className="text-red-500 hover:text-red-700 text-sm">
              Remove
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}