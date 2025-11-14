import React, { useState } from "react";
import { BrowserRouter, Routes, Route, Link } from "react-router-dom";
import CampaignList from "./components/CampaignList";
import CampaignForm from "./components/CampaignForm";
import Subscribers from "./components/Subscribers";
import CampaignDetail from "./components/CampaignDetail";

export default function App() {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <BrowserRouter>
      <div className="min-h-screen bg-gray-50 font-inter">
        {/* Navbar */}
        <header className="bg-indigo-600 text-white shadow">
          <div className="max-w-7xl mx-auto px-4 py-4 flex justify-between items-center">
            <h1 className="text-xl font-bold">CampaignHub</h1>

            {/* Desktop nav */}
            <nav className="hidden md:flex gap-6 font-medium">
              <Link to="/" className="hover:text-yellow-300">Campaigns</Link>
              <Link to="/new" className="hover:text-yellow-300">Create</Link>
              <Link to="/subs" className="hover:text-yellow-300">Subscribers</Link>
            </nav>

            {/* Mobile menu button */}
            <button
              className="md:hidden flex flex-col justify-between w-6 h-6 focus:outline-none"
              onClick={() => setMenuOpen(!menuOpen)}
            >
              <span
                className={`block h-0.5 bg-white transition-transform duration-300 ${
                  menuOpen ? "rotate-45 translate-y-2" : ""
                }`}
              ></span>
              <span
                className={`block h-0.5 bg-white transition-opacity duration-300 ${
                  menuOpen ? "opacity-0" : ""
                }`}
              ></span>
              <span
                className={`block h-0.5 bg-white transition-transform duration-300 ${
                  menuOpen ? "-rotate-45 -translate-y-2" : ""
                }`}
              ></span>
            </button>
          </div>

          {/* Mobile nav dropdown */}
          {menuOpen && (
            <nav className="md:hidden bg-indigo-700 px-4 py-2 space-y-2 animate-slide-down">
              <Link to="/" className="block hover:text-yellow-300">Campaigns</Link>
              <Link to="/new" className="block hover:text-yellow-300">Create</Link>
              <Link to="/subs" className="block hover:text-yellow-300">Subscribers</Link>
            </nav>
          )}
        </header>

        {/* Global container for page content */}
        <main className="max-w-7xl mx-auto px-4 py-8">
          <Routes>
            <Route path="/" element={<CampaignList />} />
            <Route path="/new" element={<CampaignForm />} />
            <Route path="/subs" element={<Subscribers />} />
            <Route path="/campaign/:id" element={<CampaignDetail />} />
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  );
}