import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import api from "../api/client";
import Navbar from "../components/layout/Navbar";

interface Site {
  id: string;
  name: string;
  slug: string;
  updatedAt: string;
  content: { tagline: string | null } | null;
}

export default function Dashboard() {
  const [sites, setSites] = useState<Site[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get("/sites")
      .then((data: any) => setSites(data.sites))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />

      <div className="max-w-7xl mx-auto px-6 py-8">
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-2xl font-bold text-gray-900">My Sites</h1>
          <Link
            to="/sites/new"
            className="px-4 py-2 bg-indigo-600 text-white rounded-lg font-medium hover:bg-indigo-700"
          >
            + New Site
          </Link>
        </div>

        {loading ? (
          <div className="text-gray-500">Loading sites...</div>
        ) : sites.length === 0 ? (
          <div className="text-center py-16">
            <div className="text-5xl mb-4">🏗️</div>
            <h2 className="text-xl font-semibold text-gray-700 mb-2">
              No sites yet
            </h2>
            <p className="text-gray-500 mb-6">
              Create your first business website with AI
            </p>
            <Link
              to="/sites/new"
              className="px-6 py-3 bg-indigo-600 text-white rounded-lg font-medium hover:bg-indigo-700"
            >
              Create your first site
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {sites.map((site) => (
              <Link
                key={site.id}
                to={`/sites/${site.id}`}
                className="block bg-white rounded-xl border border-gray-200 p-6 hover:border-indigo-300 hover:shadow-md transition-all"
              >
                <div className="w-full h-32 bg-gradient-to-br from-indigo-100 to-purple-100 rounded-lg mb-4 flex items-center justify-center">
                  <span className="text-3xl font-bold text-indigo-300">
                    {site.name.charAt(0).toUpperCase()}
                  </span>
                </div>
                <h3 className="font-semibold text-gray-900">{site.name}</h3>
                {site.content?.tagline && (
                  <p className="text-sm text-gray-500 mt-1 truncate">
                    {site.content.tagline}
                  </p>
                )}
                <p className="text-xs text-gray-400 mt-2">
                  Updated {new Date(site.updatedAt).toLocaleDateString()}
                </p>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
