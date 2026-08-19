import { useEffect, useState } from "react"
import { Link, useNavigate, useParams } from "react-router-dom"
import { supabase } from "../../supabaseClient"
import API_URL from "../../api"

function EditPost() {
  const { id } = useParams()
  const navigate = useNavigate()

  const [title, setTitle] = useState("")
  const [excerpt, setExcerpt] = useState("")
  const [content, setContent] = useState("")
  const [category, setCategory] = useState("")
  const [background, setBackground] = useState("funny")
  const [published, setPublished] = useState(false)

  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState("")

  // Load post and categories
  useEffect(() => {
    const loadData = async () => {
      try {
        setLoading(true)
        setError("")

        // Get admin session
        const {
          data: { session },
        } = await supabase.auth.getSession()

        if (!session) {
          throw new Error(
            "Your session has expired. Please log in again."
          )
        }

        // Load post + categories
        const [postResponse, categoriesResponse] =
          await Promise.all([
            fetch(`${API_URL}/api/admin/posts/${id}`, {
              headers: {
                Authorization: `Bearer ${session.access_token}`,
              },
            }),

            fetch(`${API_URL}/api/categories`),
          ])

        const postData = await postResponse.json()

        if (!postResponse.ok) {
          throw new Error(
            postData.message || "Could not load this post."
          )
        }

        // Fill the form
        setTitle(postData.title || "")
        setExcerpt(postData.excerpt || "")
        setContent(postData.content || "")
        setCategory(postData.categories?.name || "")
        setBackground(postData.background || "funny")
        setPublished(postData.published === true)

        // Load categories
        if (categoriesResponse.ok) {
          const categoryData =
            await categoriesResponse.json()

          setCategories(categoryData)
        }
      } catch (error) {
        console.error("Error loading post:", error)
        setError(error.message || "Could not load this post.")
      } finally {
        setLoading(false)
      }
    }

    loadData()
  }, [id])

  // Save changes
  const handleSubmit = async (event) => {
    event.preventDefault()

    // Title and category are always required
    if (!title.trim() || !category) {
      setError("Title and category are required.")
      return
    }

    // Content is required only when publishing
    if (published && !content.trim()) {
      setError(
        "Content is required when publishing a post."
      )
      return
    }

    setSaving(true)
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
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${session.access_token}`,
          },
          body: JSON.stringify({
            title: title.trim(),
            excerpt: excerpt.trim(),
            content: content.trim(),
            category,
            background,
            published,
          }),
        }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(
          data.message || "Failed to update post."
        )
      }

      alert(
        published
          ? "Post published successfully! 🎉"
          : "Draft saved successfully! 📝"
      )

      navigate("/admin/posts")
    } catch (error) {
      console.error("Update error:", error)
      setError(error.message)
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return (
      <main className="flex min-h-[70vh] items-center justify-center bg-gray-50">
        <div className="text-center">
          <p className="text-lg font-bold">
            Loading post...
          </p>

          <p className="mt-2 text-sm text-gray-500">
            Please wait while we load your draft.
          </p>
        </div>
      </main>
    )
  }

  if (error && !title && !content) {
    return (
      <main className="mx-auto max-w-3xl px-6 py-12">
        <div className="rounded-2xl bg-red-50 p-6 text-red-700">
          <p className="font-bold">
            Could not load post
          </p>

          <p className="mt-2">
            {error}
          </p>
        </div>

        <Link
          to="/admin/posts"
          className="mt-6 inline-block font-bold hover:underline"
        >
          ← Back to Posts
        </Link>
      </main>
    )
  }

  return (
    <main className="min-h-[80vh] bg-gray-50 px-6 py-10">
      <div className="mx-auto max-w-4xl">

        {/* Header */}
        <div className="mb-8">
          <Link
            to="/admin/posts"
            className="text-sm font-semibold text-gray-500 hover:text-black"
          >
            ← Back to Posts
          </Link>

          <div className="mt-4 flex flex-wrap items-center gap-3">
            <h1 className="text-3xl font-black">
              Edit Post ✏️
            </h1>

            {published ? (
              <span className="rounded-full bg-green-100 px-3 py-1 text-xs font-bold text-green-700">
                Published
              </span>
            ) : (
              <span className="rounded-full bg-yellow-100 px-3 py-1 text-xs font-bold text-yellow-700">
                Draft
              </span>
            )}
          </div>

          <p className="mt-2 text-gray-500">
            Continue writing your post and save it when you're ready.
          </p>
        </div>

        {/* Error */}
        {error && (
          <div className="mb-6 rounded-2xl bg-red-50 p-4 text-sm font-semibold text-red-700">
            {error}
          </div>
        )}

        {/* Form */}
        <form
          onSubmit={handleSubmit}
          className="space-y-6 rounded-3xl bg-white p-6 shadow-sm md:p-8"
        >

          {/* Title */}
          <div>
            <label className="mb-2 block text-sm font-bold">
              Title
            </label>

            <input
              type="text"
              value={title}
              onChange={(event) =>
                setTitle(event.target.value)
              }
              placeholder="Enter your post title..."
              className="w-full rounded-xl border border-gray-200 px-4 py-3 outline-none focus:border-black"
              required
            />
          </div>

          {/* Excerpt */}
          <div>
            <label className="mb-2 block text-sm font-bold">
              Excerpt
            </label>

            <textarea
              value={excerpt}
              onChange={(event) =>
                setExcerpt(event.target.value)
              }
              rows="3"
              className="w-full rounded-xl border border-gray-200 px-4 py-3 outline-none focus:border-black"
              placeholder="Short description of the story..."
            />

            <p className="mt-2 text-xs text-gray-400">
              A short description shown on post cards.
            </p>
          </div>

          {/* Content */}
          <div>
            <div className="mb-2 flex items-center justify-between">
              <label className="block text-sm font-bold">
                Content
              </label>

              <span className="text-xs text-gray-400">
                {content.length} characters
              </span>
            </div>

            <textarea
              value={content}
              onChange={(event) =>
                setContent(event.target.value)
              }
              rows="18"
              placeholder="Continue writing your story..."
              className="w-full resize-y rounded-xl border border-gray-200 px-4 py-3 leading-7 outline-none focus:border-black"
            />

            {!published && (
              <p className="mt-2 text-xs font-semibold text-yellow-600">
                📝 This is a draft. You can leave the content unfinished.
              </p>
            )}
          </div>

          {/* Category */}
          <div>
            <label className="mb-2 block text-sm font-bold">
              Category
            </label>

            <select
              value={category}
              onChange={(event) =>
                setCategory(event.target.value)
              }
              className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 outline-none focus:border-black"
              required
            >
              <option value="">
                Select category
              </option>

              {categories.map((item) => (
                <option
                  key={item.id}
                  value={item.name}
                >
                  {item.emoji} {item.name}
                </option>
              ))}
            </select>
          </div>

          {/* Background */}
          <div>
            <label className="mb-2 block text-sm font-bold">
              Background
            </label>

            <select
              value={background}
              onChange={(event) =>
                setBackground(event.target.value)
              }
              className="w-full rounded-xl border border-gray-200 px-4 py-3 outline-none focus:border-black"
            >
              <option value="funny">😂 Funny</option>
              <option value="love">❤️ Love</option>
              <option value="school">🎓 School</option>
              <option value="horror">👻 Horror</option>
              <option value="story">📖 Story</option>
              <option value="trending">🔥 Trending</option>
            </select>
          </div>

          {/* Published */}
          <div className="rounded-2xl border border-gray-200 p-4">
            <label className="flex cursor-pointer items-center gap-3">
              <input
                type="checkbox"
                checked={published}
                onChange={(event) =>
                  setPublished(event.target.checked)
                }
                className="h-5 w-5"
              />

              <div>
                <span className="font-bold">
                  Publish this post
                </span>

                <p className="text-sm text-gray-500">
                  {published
                    ? "This post will be visible to visitors."
                    : "This post will remain hidden as a draft."}
                </p>
              </div>
            </label>
          </div>

          {/* Buttons */}
          <div className="flex flex-col gap-3 sm:flex-row">

            <button
              type="submit"
              disabled={saving}
              className="flex-1 rounded-xl bg-black py-4 font-bold text-white transition hover:bg-gray-800 disabled:opacity-50"
            >
              {saving
                ? "Saving..."
                : published
                ? "Publish Changes 🚀"
                : "Save Draft 📝"}
            </button>

            <Link
              to="/admin/posts"
              className="rounded-xl border border-gray-200 px-6 py-4 text-center font-bold hover:bg-gray-50"
            >
              Cancel
            </Link>

          </div>

        </form>
      </div>
    </main>
  )
}

export default EditPost


