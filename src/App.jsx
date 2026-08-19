import { useState } from "react"
import { BrowserRouter, Routes, Route, Link } from "react-router-dom"

import Home from "./pages/Home"
import Story from "./pages/Story"
import Categories from "./pages/Categories"
import Trending from "./pages/Trending"
import Search from "./pages/Search"

import AdminLogin from "./pages/admin/AdminLogin"
import AdminDashboard from "./pages/admin/AdminDashboard"
import CreatePost from "./pages/admin/CreatePost"
import ManagePosts from "./pages/admin/ManagePosts"
import EditPost from "./pages/admin/EditPost"

import ProtectedRoute from "./components/ProtectedRoute"
import NotificationButton from "./components/NotificationButton"
import SendNotification from "./pages/admin/SendNotification"
import DailyQuestionAdmin from "./pages/admin/DailyQuestionAdmin"

function App() {
  const [menuOpen, setMenuOpen] = useState(false)

  const closeMenu = () => {
    setMenuOpen(false)
  }

  return (
    <BrowserRouter>

      {/* Navbar */}
      <header className="border-b bg-white">
        <div className="mx-auto max-w-6xl px-4 py-4 sm:px-6">

          <div className="flex items-center justify-between gap-4">

            {/* Logo */}
            <Link
              to="/"
              onClick={closeMenu}
              className="shrink-0 text-xl font-black sm:text-2xl"
            >
              D LaughBox 😂
            </Link>

            {/* Desktop Navigation */}
            <nav className="hidden items-center gap-6 md:flex">
              <Link
                to="/"
                className="font-medium hover:text-gray-500"
              >
                Home
              </Link>

              <Link
                to="/categories"
                className="font-medium hover:text-gray-500"
              >
                Categories
              </Link>

              <Link
                to="/trending"
                className="font-medium hover:text-gray-500"
              >
                Trending
              </Link>
            </nav>

            {/* Desktop Actions */}
            <div className="hidden items-center gap-2 md:flex">
              <NotificationButton />

              <Link
                to="/search"
                className="rounded-full bg-black px-5 py-2 text-sm font-bold text-white hover:bg-gray-800"
              >
                🔍 Search
              </Link>
            </div>

            {/* Mobile Menu Button */}
            <button
              type="button"
              onClick={() => setMenuOpen((current) => !current)}
              className="rounded-xl border border-gray-200 px-3 py-2 text-xl hover:bg-gray-50 md:hidden"
              aria-label={
                menuOpen
                  ? "Close navigation menu"
                  : "Open navigation menu"
              }
              aria-expanded={menuOpen}
            >
              {menuOpen ? "✕" : "☰"}
            </button>

          </div>

          {/* Mobile Menu */}
          {menuOpen && (
            <div className="mt-4 border-t pt-4 md:hidden">

              <nav className="flex flex-col gap-2">

                <Link
                  to="/"
                  onClick={closeMenu}
                  className="rounded-xl px-4 py-3 font-semibold hover:bg-gray-100"
                >
                  🏠 Home
                </Link>

                <Link
                  to="/categories"
                  onClick={closeMenu}
                  className="rounded-xl px-4 py-3 font-semibold hover:bg-gray-100"
                >
                  📂 Categories
                </Link>

                <Link
                  to="/trending"
                  onClick={closeMenu}
                  className="rounded-xl px-4 py-3 font-semibold hover:bg-gray-100"
                >
                  🔥 Trending
                </Link>

                <Link
                  to="/search"
                  onClick={closeMenu}
                  className="rounded-xl bg-black px-4 py-3 font-semibold text-white hover:bg-gray-800"
                >
                  🔍 Search
                </Link>

                <div className="rounded-xl bg-gray-50 px-4 py-3">
                  <NotificationButton />
                </div>

              </nav>

            </div>
          )}

        </div>
      </header>

      {/* Pages */}
      <Routes>

        {/* Public pages */}
        <Route
          path="/"
          element={<Home />}
        />

        <Route
          path="/story/:id"
          element={<Story />}
        />

        <Route
          path="/categories"
          element={<Categories />}
        />

        <Route
          path="/trending"
          element={<Trending />}
        />

        <Route
          path="/search"
          element={<Search />}
        />

        {/* Admin login */}
        <Route
          path="/admin/login"
          element={<AdminLogin />}
        />

        {/* Admin dashboard */}
        <Route
          path="/admin"
          element={
            <ProtectedRoute>
              <AdminDashboard />
            </ProtectedRoute>
          }
        />

        {/* Create post */}
        <Route
          path="/admin/create-post"
          element={
            <ProtectedRoute>
              <CreatePost />
            </ProtectedRoute>
          }
        />

        {/* Manage posts */}
        <Route
          path="/admin/posts"
          element={
            <ProtectedRoute>
              <ManagePosts />
            </ProtectedRoute>
          }
        />

        {/* Edit post */}
        <Route
          path="/admin/edit-post/:id"
          element={
            <ProtectedRoute>
              <EditPost />
            </ProtectedRoute>
          }
        />

        {/* Send notifications */}
        <Route
          path="/admin/notifications"
          element={
            <ProtectedRoute>
              <SendNotification />
            </ProtectedRoute>
          }
        />

        {/* Daily Question */}
        <Route
          path="/admin/daily-question"
          element={
            <ProtectedRoute>
              <DailyQuestionAdmin />
            </ProtectedRoute>
          }
        />

      </Routes>

      {/* Footer */}
      <footer className="border-t bg-white">
        <div className="mx-auto max-w-6xl px-4 py-8 text-center text-sm text-gray-500 sm:px-6">
          © 2026 D LaughBox. Open. Read. Laugh. Repeat. 😂
        </div>
      </footer>

    </BrowserRouter>
  )
}

export default App

