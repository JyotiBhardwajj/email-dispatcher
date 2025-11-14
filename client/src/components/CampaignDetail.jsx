import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import API from "../api";

export default function CampaignDetail() {
  const { id } = useParams();
  const [campaign, setCampaign] = useState(null);

  useEffect(() => {
    API.get(`/campaigns/${id}`).then((res) => setCampaign(res.data));
  }, [id]);

  if (!campaign)
    return (
      <div className="flex justify-center items-center h-64">
        <p className="text-gray-500 text-lg animate-pulse">Loading...</p>
      </div>
    );

  return (
    <div className="max-w-3xl mx-auto mt-10 bg-white rounded-xl shadow-lg border border-indigo-100 p-8">
      {/* Title */}
      <h2 className="text-3xl font-bold text-indigo-700 mb-6 text-center">
        {campaign.title}
      </h2>

      {/* Details */}
      <div className="space-y-3 text-gray-700">
        <p>
          <span className="font-semibold text-gray-900">Subject:</span>{" "}
          {campaign.subject}
        </p>
        <p>
          <span className="font-semibold text-gray-900">Status:</span>{" "}
          <span
            className={`px-2 py-1 rounded-md text-sm font-medium ${
              campaign.status === "Sent"
                ? "bg-green-100 text-green-700"
                : "bg-yellow-100 text-yellow-700"
            }`}
          >
            {campaign.status}
          </span>
        </p>
        <p>
          <span className="font-semibold text-gray-900">Sent:</span>{" "}
          {campaign.sentCount}/{campaign.totalTarget}
        </p>
      </div>

      {/* Body */}
      <div className="mt-6">
        <h3 className="text-xl font-semibold text-indigo-600 mb-2">Body</h3>
        <div
          className="prose max-w-none bg-gray-50 rounded-lg p-4 border border-gray-200"
          dangerouslySetInnerHTML={{ __html: campaign.body }}
        ></div>
      </div>
    </div>
  );
}