import { BrowserRouter, Routes, Route } from "react-router-dom"
import Home from "./pages/Home"
import Story from "./pages/Story"
import Categories from "./pages/Categories"
import AdminLogin from "./pages/admin/AdminLogin"
import AdminDashboard from "./pages/admin/AdminDashboard"
import CreatePost from "./pages/admin/CreatePost"

function App() {
  return (
    <BrowserRouter>

      {/* Navbar */}
      <header className="border-b bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">

          <h1 className="text-2xl font-bold">
            D LaughBox 😂
          </h1>

          <nav className="hidden gap-6 md:flex">
            <a href="/" className="hover:text-gray-500">
              Home
            </a>

            <a href="/categories" className="hover:text-gray-500">
              Categories
            </a>

            <a href="/trending" className="hover:text-gray-500">
              Trending
            </a>
          </nav>

          <button className="rounded-full bg-black px-5 py-2 text-sm font-medium text-white">
            Search
          </button>

        </div>
      </header>

      {/* Pages */}
      <Routes>
  <Route path="/" element={<Home />} />
  <Route path="/story/:id" element={<Story />} />
  <Route path="/categories" element={<Categories />} />
  <Route path="/admin/login" element={<AdminLogin />} />
  <Route path="/admin" element={<AdminDashboard />} />
  <Route path="/admin/create-post" element={<CreatePost />} />
</Routes>

      {/* Footer */}
      <footer className="border-t bg-white">

        <div className="mx-auto max-w-6xl px-6 py-8 text-center text-sm text-gray-500">
          © 2026 D LaughBox. Open. Read. Laugh. Repeat. 😂
        </div>

      </footer>

    </BrowserRouter>
  )
}

export default App