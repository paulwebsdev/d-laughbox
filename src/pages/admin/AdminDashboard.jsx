import { useEffect, useState } from "react"
import { Link, useNavigate } from "react-router-dom"
import { supabase } from "../../supabaseClient"
import API_URL from "../../api"

function AdminDashboard() {
  const navigate = useNavigate()

  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")

  useEffect(
    () => {
    const loadStats = async () => {
      try {
        // Get current Supabase session
        const {
          data: { session },
        } = await supabase.auth.getSession()

        if (!session) {
          navigate("/admin/login", { replace: true })
          return
        }

        // Request admin statistics
        const response = await fetch(
          `${API_URL}/api/admin/stats`,
          {
            headers: {
              Authorization: `Bearer ${session.access_token}`,
            },
          }
        )

        if (response.status === 401) {
          await supabase.auth.signOut()
          navigate("/admin/login", { replace: true })
          return
        }

        if (!response.ok) {
          throw new Error("Failed to load dashboard statistics")
        }

        const data = await response.json()

        setStats(data)
      } catch (error) {
        console.error("Dashboard error:", error)
        setError("Unable to load dashboard statistics.")
      } finally {
        setLoading(false)
      }
    }

    loadStats()
  }, [navigate])

  const handleLogout = async () => {
    await supabase.auth.signOut()
    navigate("/admin/login", { replace: true })
  }

  return (
    <main className="min-h-[80vh] bg-gray-50 px-6 py-10">

      <div className="mx-auto max-w-6xl">

        {/* Header */}
        <div className="mb-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">

          <div>
            <p className="text-sm font-semibold text-gray-500">
              D LaughBox
            </p>

            <h1 className="mt-1 text-3xl font-black">
              Admin Dashboard 📊
            </h1>

            <p className="mt-2 text-gray-500">
              Manage your stories and monitor your website.
            </p>
          </div>

          <div className="flex flex-wrap gap-3">

            <Link
              to="/"
              className="rounded-full bg-white px-5 py-3 text-center text-sm font-bold shadow-sm hover:bg-gray-100"
            >
              View Website
            </Link>

            <button
              onClick={handleLogout}
              className="rounded-full bg-black px-5 py-3 text-sm font-bold text-white hover:bg-gray-800"
            >
              Logout
            </button>

          </div>

        </div>

        {/* Loading */}
        {loading && (
          <div className="rounded-2xl bg-white p-10 text-center shadow-sm">
            <p className="text-gray-500">
              Loading dashboard...
            </p>
          </div>
        )}

        {/* Error */}
        {error && !loading && (
          <div className="rounded-2xl bg-red-50 p-6 text-center text-red-600">
            <p className="font-semibold">
              {error}
            </p>
          </div>
        )}

        {/* Dashboard */}
        {!loading && !error && stats && (
          <>

            {/* Stats */}
            <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">

              {/* Posts */}
              <div className="rounded-2xl bg-white p-6 shadow-sm">
                <p className="text-sm text-gray-500">
                  Total Posts
                </p>

                <p className="mt-2 text-3xl font-black">
                  {stats.totalPosts}
                </p>

                <p className="mt-1 text-sm text-gray-400">
                  All stories
                </p>
              </div>

              {/* Published */}
              <div className="rounded-2xl bg-white p-6 shadow-sm">
                <p className="text-sm text-gray-500">
                  Published
                </p>

                <p className="mt-2 text-3xl font-black">
                  {stats.publishedPosts}
                </p>

                <p className="mt-1 text-sm text-gray-400">
                  Live stories
                </p>
              </div>

              {/* Categories */}
              <div className="rounded-2xl bg-white p-6 shadow-sm">
                <p className="text-sm text-gray-500">
                  Categories
                </p>

                <p className="mt-2 text-3xl font-black">
                  {stats.categories}
                </p>

                <p className="mt-1 text-sm text-gray-400">
                  Available categories
                </p>
              </div>

              {/* Views */}
              <div className="rounded-2xl bg-white p-6 shadow-sm">
                <p className="text-sm text-gray-500">
                  Total Views
                </p>

                <p className="mt-2 text-3xl font-black">
                  {stats.totalViews}
                </p>

                <p className="mt-1 text-sm text-gray-400">
                  Story views
                </p>
              </div>

              {/* Likes */}
              <div className="rounded-2xl bg-white p-6 shadow-sm">
                <p className="text-sm text-gray-500">
                  Total Likes
                </p>

                <p className="mt-2 text-3xl font-black">
                  ❤️ {stats.totalLikes}
                </p>

                <p className="mt-1 text-sm text-gray-400">
                  Reader likes
                </p>
              </div>

              {/* Comments */}
              <div className="rounded-2xl bg-white p-6 shadow-sm">
                <p className="text-sm text-gray-500">
                  Total Comments
                </p>

                <p className="mt-2 text-3xl font-black">
                  💬 {stats.totalComments}
                </p>

                <p className="mt-1 text-sm text-gray-400">
                  Reader comments
                </p>
              </div>

            </section>

            {/* Quick Actions */}
            <section className="mt-10">

              <h2 className="mb-5 text-xl font-black">
                Quick Actions
              </h2>

              <div className="grid gap-4 md:grid-cols-2">

                <Link
                  to="/admin/create-post"
                  className="rounded-2xl bg-black p-6 text-white transition hover:scale-[1.01]"
                >
                  <div className="text-3xl">
                    ✍️
                  </div>

                  <h3 className="mt-4 text-xl font-black">
                    Create New Post
                  </h3>

                  <p className="mt-2 text-sm text-gray-300">
                    Publish a new joke, story or experience.
                  </p>
                </Link>

                <Link
                  to="/admin/posts"
                  className="rounded-2xl bg-white p-6 shadow-sm transition hover:shadow-md"
                >
                  <div className="text-3xl">
                    📚
                  </div>

                  <h3 className="mt-4 text-xl font-black">
                    Manage Posts
                  </h3>

                  <p className="mt-2 text-sm text-gray-500">
                    View, edit or delete your existing posts.
                  </p>
                </Link>

                <Link
  to="/admin/notifications"
  className="rounded-2xl bg-white p-6 shadow-sm transition hover:shadow-md"
>
  <div className="text-3xl">
    🔔
  </div>

  <h3 className="mt-4 text-xl font-black">
    Send Notification
  </h3>

  <p className="mt-2 text-sm text-gray-500">
    Send a message to D LaughBox subscribers.
  </p>
</Link>

<Link
  to="/admin/daily-question"
  className="rounded-2xl bg-white p-6 shadow-sm transition hover:shadow-md"
>
  <div className="text-3xl">
    😂
  </div>

  <h3 className="mt-4 text-xl font-black">
    Daily Question
  </h3>

  <p className="mt-2 text-sm text-gray-500">
    Create questions, activate them and view voting results.
  </p>
</Link>
              </div>

            </section>

          </>
        )}

      </div>

    </main>
  )
}

export default AdminDashboard


