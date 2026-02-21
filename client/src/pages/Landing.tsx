import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Landing() {
  const { user } = useAuth();

  return (
    <div className="min-h-screen bg-white">
      {/* Nav */}
      <nav className="px-6 py-4 flex items-center justify-between max-w-7xl mx-auto">
        <span className="text-xl font-bold text-indigo-600">SiteBuilder</span>
        <div className="flex items-center gap-4">
          {user ? (
            <Link
              to="/dashboard"
              className="px-4 py-2 bg-indigo-600 text-white rounded-lg font-medium hover:bg-indigo-700"
            >
              Dashboard
            </Link>
          ) : (
            <>
              <Link
                to="/login"
                className="text-gray-600 hover:text-gray-900 font-medium"
              >
                Sign in
              </Link>
              <Link
                to="/signup"
                className="px-4 py-2 bg-indigo-600 text-white rounded-lg font-medium hover:bg-indigo-700"
              >
                Get started
              </Link>
            </>
          )}
        </div>
      </nav>

      {/* Hero */}
      <section className="max-w-4xl mx-auto px-6 py-24 text-center">
        <h1 className="text-5xl font-bold text-gray-900 mb-6 leading-tight">
          Build your business website
          <br />
          <span className="text-indigo-600">with AI</span>
        </h1>
        <p className="text-xl text-gray-500 mb-8 max-w-2xl mx-auto">
          Just tell us about your business in a chat. Our AI builds a
          professional website for you in minutes — no design skills needed.
        </p>
        <Link
          to="/signup"
          className="inline-block px-8 py-4 bg-indigo-600 text-white rounded-xl text-lg font-semibold hover:bg-indigo-700 shadow-lg shadow-indigo-200"
        >
          Start building for free
        </Link>
      </section>

      {/* Features */}
      <section className="max-w-6xl mx-auto px-6 py-16">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="p-6 rounded-2xl bg-gray-50 border border-gray-100">
            <div className="text-3xl mb-3">💬</div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">
              Chat to build
            </h3>
            <p className="text-gray-500">
              Describe your business in plain English. Our AI creates your
              website layout, content, and design.
            </p>
          </div>

          <div className="p-6 rounded-2xl bg-gray-50 border border-gray-100">
            <div className="text-3xl mb-3">🎨</div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">
              Upload your brand
            </h3>
            <p className="text-gray-500">
              Add your logo, photos, business hours, and contact info. We'll
              make it all look great.
            </p>
          </div>

          <div className="p-6 rounded-2xl bg-gray-50 border border-gray-100">
            <div className="text-3xl mb-3">📍</div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">
              Get found online
            </h3>
            <p className="text-gray-500">
              Link your Google Business and Yelp profiles. Manage all your
              listings in one place.
            </p>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-gray-100 py-8 mt-16">
        <p className="text-center text-gray-400 text-sm">
          &copy; {new Date().getFullYear()} SiteBuilder. All rights reserved.
        </p>
      </footer>
    </div>
  );
}
