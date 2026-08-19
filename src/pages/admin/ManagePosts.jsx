import { useEffect, useMemo, useState } from "react"
import { Link, useNavigate } from "react-router-dom"
import { supabase } from "../../supabaseClient"
import API_URL from "../../api"

function ManagePosts() {
  const navigate = useNavigate()

  const [posts, setPosts] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  const [deletingId, setDeletingId] = useState(null)

  const [search, setSearch] = useState("")
  const [categoryFilter, setCategoryFilter] = useState("all")
  const [statusFilter, setStatusFilter] = useState("all")

  const fetchPosts = async () => {
    try {
      setLoading(true)
      setError("")

      // Get logged-in admin session
      const {
        data: { session },
      } = await supabase.auth.getSession()

      if (!session) {
        navigate("/admin/login", { replace: true })
        return
      }

      // Admin endpoint returns BOTH published posts and drafts
      const response = await fetch(
        `${API_URL}/api/admin/posts`,
        {
          method: "GET",
          headers: {
            Authorization: `Bearer ${session.access_token}`,
          },
        }
      )

      const data = await response.json()

      // Session expired / unauthorized
      if (response.status === 401) {
        await supabase.auth.signOut()
        navigate("/admin/login", { replace: true })
        return
      }

      if (!response.ok) {
        throw new Error(
          data.message || "Failed to load posts."
        )
      }

      setPosts(data)
    } catch (error) {
      console.error("Error loading posts:", error)
      setError(error.message || "Could not load posts.")
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchPosts()
  }, [])

  const handleDelete = async (id, title) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${title}"?`
    )

    if (!confirmed) {
      return
    }

    setDeletingId(id)
    setError("")

    try {
      const {
        data: { session },
      } = await supabase.auth.getSession()

      if (!session) {
        throw new Error(
          "Your session has expired. Please log in again."
        )
      }

      const response = await fetch(
        `${API_URL}/api/admin/posts/${id}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${session.access_token}`,
          },
        }
      )

      const data = await response.json()

      if (response.status === 401) {
        await supabase.auth.signOut()
        navigate("/admin/login", { replace: true })
        return
      }

      if (!response.ok) {
        throw new Error(
          data.message || "Failed to delete post."
        )
      }

      setPosts((currentPosts) =>
        currentPosts.filter((post) => post.id !== id)
      )
    } catch (error) {
      console.error("Delete error:", error)
      setError(error.message)
    } finally {
      setDeletingId(null)
    }
  }

  // Get unique categories
  const categories = useMemo(() => {
    const uniqueCategories = []

    posts.forEach((post) => {
      const categoryId = post.categories?.id
      const categoryName = post.categories?.name

      if (
        categoryId &&
        categoryName &&
        !uniqueCategories.some(
          (category) => category.id === categoryId
        )
      ) {
        uniqueCategories.push({
          id: categoryId,
          name: categoryName,
          emoji: post.categories?.emoji || "",
        })
      }
    })

    return uniqueCategories.sort((a, b) =>
      a.name.localeCompare(b.name)
    )
  }, [posts])

  // Filter posts
  const filteredPosts = useMemo(() => {
    return posts.filter((post) => {
      const searchText = search.toLowerCase().trim()

      const matchesSearch =
        !searchText ||
        post.title?.toLowerCase().includes(searchText) ||
        post.excerpt?.toLowerCase().includes(searchText) ||
        post.content?.toLowerCase().includes(searchText)

      const matchesCategory =
        categoryFilter === "all" ||
        String(post.categories?.id) === String(categoryFilter)

      const isPublished = post.published === true

      const matchesStatus =
        statusFilter === "all" ||
        (statusFilter === "published" && isPublished) ||
        (statusFilter === "draft" && !isPublished)

      return (
        matchesSearch &&
        matchesCategory &&
        matchesStatus
      )
    })
  }, [posts, search, categoryFilter, statusFilter])

  const clearFilters = () => {
    setSearch("")
    setCategoryFilter("all")
    setStatusFilter("all")
  }

  const publishedCount = posts.filter(
    (post) => post.published === true
  ).length

  const draftCount = posts.filter(
    (post) => post.published !== true
  ).length

  return (
    <main className="min-h-[80vh] bg-gray-50 px-6 py-10">
      <div className="mx-auto max-w-6xl">

        {/* Header */}
        <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">

          <div>
            <Link
              to="/admin"
              className="text-sm font-semibold text-gray-500 hover:text-black"
            >
              ← Admin Dashboard
            </Link>

            <h1 className="mt-3 text-3xl font-black">
              Manage Posts 📚
            </h1>

            <p className="mt-2 text-gray-500">
              Edit, view or delete your stories and drafts.
            </p>
          </div>

          <div className="flex flex-wrap gap-3">

            <button
              onClick={fetchPosts}
              disabled={loading}
              className="rounded-full bg-white px-5 py-3 text-sm font-bold shadow-sm hover:bg-gray-100 disabled:opacity-50"
            >
              {loading ? "Refreshing..." : "↻ Refresh"}
            </button>

            <Link
              to="/admin/create-post"
              className="rounded-full bg-black px-6 py-3 text-center text-sm font-bold text-white hover:bg-gray-800"
            >
              + Create Post
            </Link>

          </div>

        </div>

        {/* Error */}
        {error && (
          <div className="mb-6 rounded-2xl bg-red-50 p-4 font-semibold text-red-700">
            {error}
          </div>
        )}

        {/* Quick Stats */}
        {!loading && posts.length > 0 && (
          <section className="mb-6 grid gap-4 sm:grid-cols-3">

            <div className="rounded-2xl bg-white p-5 shadow-sm">
              <p className="text-sm font-semibold text-gray-500">
                Total Posts
              </p>

              <p className="mt-1 text-3xl font-black">
                {posts.length}
              </p>
            </div>

            <div className="rounded-2xl bg-green-50 p-5">
              <p className="text-sm font-semibold text-green-700">
                Published
              </p>

              <p className="mt-1 text-3xl font-black text-green-800">
                {publishedCount}
              </p>
            </div>

            <div className="rounded-2xl bg-yellow-50 p-5">
              <p className="text-sm font-semibold text-yellow-700">
                Drafts
              </p>

              <p className="mt-1 text-3xl font-black text-yellow-800">
                {draftCount}
              </p>
            </div>

          </section>
        )}

        {/* Filters */}
        {!loading && posts.length > 0 && (
          <section className="mb-6 rounded-2xl bg-white p-5 shadow-sm">

            <div className="grid gap-4 md:grid-cols-3">

              {/* Search */}
              <div>
                <label className="mb-2 block text-sm font-bold">
                  Search
                </label>

                <input
                  type="text"
                  value={search}
                  onChange={(event) =>
                    setSearch(event.target.value)
                  }
                  placeholder="Search posts..."
                  className="w-full rounded-xl border border-gray-200 px-4 py-3 outline-none focus:border-black"
                />
              </div>

              {/* Category */}
              <div>
                <label className="mb-2 block text-sm font-bold">
                  Category
                </label>

                <select
                  value={categoryFilter}
                  onChange={(event) =>
                    setCategoryFilter(event.target.value)
                  }
                  className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 outline-none focus:border-black"
                >
                  <option value="all">
                    All Categories
                  </option>

                  {categories.map((category) => (
                    <option
                      key={category.id}
                      value={category.id}
                    >
                      {category.emoji} {category.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* Status */}
              <div>
                <label className="mb-2 block text-sm font-bold">
                  Status
                </label>

                <select
                  value={statusFilter}
                  onChange={(event) =>
                    setStatusFilter(event.target.value)
                  }
                  className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 outline-none focus:border-black"
                >
                  <option value="all">
                    All Posts
                  </option>

                  <option value="published">
                    Published
                  </option>

                  <option value="draft">
                    Draft
                  </option>
                </select>
              </div>

            </div>

            {/* Filter result */}
            <div className="mt-4 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">

              <p className="text-sm text-gray-500">
                Showing{" "}
                <span className="font-bold text-black">
                  {filteredPosts.length}
                </span>{" "}
                of{" "}
                <span className="font-bold text-black">
                  {posts.length}
                </span>{" "}
                posts
              </p>

              {(search ||
                categoryFilter !== "all" ||
                statusFilter !== "all") && (
                <button
                  onClick={clearFilters}
                  className="text-sm font-bold text-gray-500 hover:text-black"
                >
                  Clear filters
                </button>
              )}

            </div>

          </section>
        )}

        {/* Loading */}
        {loading && (
          <div className="rounded-2xl bg-white p-10 text-center shadow-sm">
            <p className="text-gray-500">
              Loading posts...
            </p>
          </div>
        )}

        {/* No posts */}
        {!loading &&
          posts.length === 0 &&
          !error && (
            <div className="rounded-2xl bg-white p-10 text-center shadow-sm">

              <p className="text-gray-500">
                You don't have any posts yet.
              </p>

              <Link
                to="/admin/create-post"
                className="mt-5 inline-block rounded-full bg-black px-6 py-3 font-bold text-white"
              >
                Create your first post
              </Link>

            </div>
          )}

        {/* No filtered results */}
        {!loading &&
          posts.length > 0 &&
          filteredPosts.length === 0 && (
            <div className="rounded-2xl bg-white p-10 text-center shadow-sm">

              <p className="text-lg font-bold">
                No posts found
              </p>

              <p className="mt-2 text-gray-500">
                Try changing your search or filters.
              </p>

              <button
                onClick={clearFilters}
                className="mt-5 rounded-full bg-black px-6 py-3 font-bold text-white"
              >
                Clear Filters
              </button>

            </div>
          )}

        {/* Posts */}
        {!loading && filteredPosts.length > 0 && (
          <div className="space-y-4">

            {filteredPosts.map((post) => (

              <article
                key={post.id}
                className="rounded-2xl bg-white p-5 shadow-sm"
              >

                <div className="flex flex-col gap-5 md:flex-row md:items-center md:justify-between">

                  {/* Info */}
                  <div className="min-w-0">

                    <div className="mb-3 flex flex-wrap gap-2">

                      <span className="rounded-full bg-gray-100 px-3 py-1 text-xs font-bold">
                        {post.categories?.emoji}{" "}
                        {post.categories?.name}
                      </span>

                      {post.published ? (
                        <span className="rounded-full bg-green-100 px-3 py-1 text-xs font-bold text-green-700">
                          🚀 Published
                        </span>
                      ) : (
                        <span className="rounded-full bg-yellow-100 px-3 py-1 text-xs font-bold text-yellow-700">
                          📝 Draft
                        </span>
                      )}

                    </div>

                    <h2 className="text-xl font-black">
                      {post.title}
                    </h2>

                    <p className="mt-2 line-clamp-2 text-sm text-gray-500">
                      {post.excerpt || "No excerpt yet."}
                    </p>

                    <div className="mt-3 flex flex-wrap gap-4 text-xs text-gray-400">

                      <span>
                        👁️ {post.views || 0} views
                      </span>

                      <span>
                        ❤️ {post.likes || 0} likes
                      </span>

                    </div>

                  </div>

                  {/* Actions */}
                  <div className="flex shrink-0 flex-wrap gap-3">

                    {/* Only published posts can be viewed publicly */}
                    {post.published && (
                      <Link
                        to={`/story/${post.id}`}
                        className="rounded-full border border-gray-200 px-5 py-2 text-sm font-bold hover:bg-gray-50"
                      >
                        View
                      </Link>
                    )}

                    <Link
                      to={`/admin/edit-post/${post.id}`}
                      className="rounded-full bg-black px-5 py-2 text-sm font-bold text-white hover:bg-gray-800"
                    >
                      Edit
                    </Link>

                    <button
                      onClick={() =>
                        handleDelete(
                          post.id,
                          post.title
                        )
                      }
                      disabled={
                        deletingId === post.id
                      }
                      className="rounded-full bg-red-600 px-5 py-2 text-sm font-bold text-white hover:bg-red-700 disabled:opacity-50"
                    >
                      {deletingId === post.id
                        ? "Deleting..."
                        : "Delete"}
                    </button>

                  </div>

                </div>

              </article>

            ))}

          </div>
        )}

      </div>
    </main>
  )
}

export default ManagePosts


