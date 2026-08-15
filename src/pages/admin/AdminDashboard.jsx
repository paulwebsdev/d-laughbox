import { Link } from "react-router-dom"

function AdminDashboard() {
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
          </div>

          <Link
            to="/"
            className="rounded-full bg-black px-5 py-3 text-center text-sm font-bold text-white hover:bg-gray-800"
          >
            View Website
          </Link>

        </div>

        {/* Stats */}
        <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">

          <div className="rounded-2xl bg-white p-6 shadow-sm">
            <p className="text-sm text-gray-500">
              Total Posts
            </p>

            <p className="mt-2 text-3xl font-black">
              3
            </p>
          </div>

          <div className="rounded-2xl bg-white p-6 shadow-sm">
            <p className="text-sm text-gray-500">
              Published
            </p>

            <p className="mt-2 text-3xl font-black">
              3
            </p>
          </div>

          <div className="rounded-2xl bg-white p-6 shadow-sm">
            <p className="text-sm text-gray-500">
              Categories
            </p>

            <p className="mt-2 text-3xl font-black">
              5
            </p>
          </div>

          <div className="rounded-2xl bg-white p-6 shadow-sm">
            <p className="text-sm text-gray-500">
              Total Views
            </p>

            <p className="mt-2 text-3xl font-black">
              0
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
              <div className="text-3xl">✍️</div>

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
              <div className="text-3xl">📚</div>

              <h3 className="mt-4 text-xl font-black">
                Manage Posts
              </h3>

              <p className="mt-2 text-sm text-gray-500">
                View, edit or delete your existing posts.
              </p>
            </Link>

          </div>

        </section>

      </div>

    </main>
  )
}

export default AdminDashboard