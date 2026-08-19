import { useState } from "react"
import { Link } from "react-router-dom"
import { supabase } from "../../supabaseClient"
import API_URL from "../../api"

function CreatePost() {
  const [title, setTitle] = useState("")
  const [category, setCategory] = useState("Jokes")
  const [content, setContent] = useState("")
  const [background, setBackground] = useState("funny")
  const [excerpt, setExcerpt] = useState("")

  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState("")
  const [error, setError] = useState("")
  const [preview, setPreview] = useState(false)

  const handleSubmit = async (published) => {
    setError("")
    setMessage("")

    if (!title.trim()) {
      setError("Please enter a post title.")
      return
    }

    if (published && !content.trim()) {
      setError("Please write some content before publishing.")
      return
    }

    setSaving(true)

    try {
      // Get logged-in admin session
      const {
        data: { session },
      } = await supabase.auth.getSession()

      if (!session) {
        throw new Error("Your admin session has expired. Please log in again.")
      }

      const response = await fetch(
        `${API_URL}/api/admin/posts`,
        {
          method: "POST",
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
        throw new Error(data.message || "Failed to save post.")
      }

      setMessage(
        published
          ? "Post published successfully! 🎉"
          : "Draft saved successfully! 💾"
      )

      // Clear form after successful save
      setTitle("")
      setExcerpt("")
      setContent("")
      setCategory("Jokes")
      setBackground("funny")
      setPreview(false)
    } catch (error) {
      console.error("Create post error:", error)
      setError(error.message || "Something went wrong.")
    } finally {
      setSaving(false)
    }
  }

  return (
    <main className="min-h-[80vh] bg-gray-50 px-6 py-10">
      <div className="mx-auto max-w-4xl">

        {/* Header */}
        <div className="mb-8">
          <Link
            to="/admin"
            className="text-sm font-semibold text-gray-500 hover:text-black"
          >
            ← Back to Dashboard
          </Link>

          <h1 className="mt-4 text-3xl font-black">
            Create New Post ✍️
          </h1>

          <p className="mt-2 text-gray-500">
            Write, preview, save as a draft, or publish your story.
          </p>
        </div>

        {/* Success */}
        {message && (
          <div className="mb-6 rounded-2xl bg-green-50 p-4 font-semibold text-green-700">
            {message}
          </div>
        )}

        {/* Error */}
        {error && (
          <div className="mb-6 rounded-2xl bg-red-50 p-4 font-semibold text-red-700">
            {error}
          </div>
        )}

        {/* Form */}
        <form
          onSubmit={(event) => event.preventDefault()}
          className="rounded-3xl bg-white p-6 shadow-sm md:p-8"
        >

          {/* Title */}
          <div>
            <label className="mb-2 block text-sm font-bold">
              Post Title
            </label>

            <input
              type="text"
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              placeholder="Enter your post title..."
              className="w-full rounded-xl border border-gray-200 px-4 py-3 outline-none focus:border-black"
            />
          </div>

          {/* Category */}
          <div className="mt-6">
            <label className="mb-2 block text-sm font-bold">
              Category
            </label>

            <select
              value={category}
              onChange={(event) => setCategory(event.target.value)}
              className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 outline-none focus:border-black"
            >
              <option>Jokes</option>
              <option>Funny Stories</option>
              <option>Relationship</option>
              <option>School</option>
              <option>Horror</option>
            </select>
          </div>

          {/* Excerpt */}
          <div className="mt-6">
            <label className="mb-2 block text-sm font-bold">
              Short Description
              <span className="ml-2 font-normal text-gray-400">
                Optional
              </span>
            </label>

            <textarea
              value={excerpt}
              onChange={(event) => setExcerpt(event.target.value)}
              placeholder="A short description of your post..."
              rows="3"
              className="w-full resize-y rounded-xl border border-gray-200 px-4 py-3 outline-none focus:border-black"
            />

            <p className="mt-1 text-xs text-gray-400">
              If left empty, the first part of your content will be used.
            </p>
          </div>

          {/* Content */}
          <div className="mt-6">
            <div className="mb-2 flex items-center justify-between">
              <label className="block text-sm font-bold">
                Story / Content
              </label>

              <span className="text-xs text-gray-400">
                {content.length} characters
              </span>
            </div>

            <textarea
              value={content}
              onChange={(event) => setContent(event.target.value)}
              placeholder="Start writing your story here..."
              rows="16"
              className="w-full resize-y rounded-xl border border-gray-200 px-4 py-3 leading-7 outline-none focus:border-black"
            />
          </div>

          {/* Background */}
          <div className="mt-6">
            <label className="mb-3 block text-sm font-bold">
              Choose Background
            </label>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">

              {[
                ["funny", "😂", "Funny"],
                ["love", "❤️", "Love"],
                ["school", "🎓", "School"],
                ["horror", "👻", "Horror"],
                ["story", "📖", "Story"],
                ["trending", "🔥", "Trending"],
              ].map(([value, emoji, label]) => (
                <button
                  key={value}
                  type="button"
                  onClick={() => setBackground(value)}
                  className={`rounded-2xl border-2 p-5 text-center transition ${
                    background === value
                      ? "border-black bg-gray-50"
                      : "border-gray-100 hover:border-gray-300"
                  }`}
                >
                  <span className="text-2xl">{emoji}</span>

                  <span className="mt-2 block text-sm font-semibold">
                    {label}
                  </span>
                </button>
              ))}

            </div>
          </div>

          {/* Preview */}
          {preview && (
            <div className="mt-8 rounded-2xl border border-gray-200 bg-gray-50 p-6">
              <p className="mb-4 text-xs font-bold uppercase tracking-wide text-gray-400">
                Preview
              </p>

              <div className="rounded-2xl bg-white p-6 shadow-sm">
                <div className="mb-4">
                  <span className="rounded-full bg-gray-100 px-3 py-1 text-xs font-bold">
                    {category}
                  </span>
                </div>

                <h2 className="text-2xl font-black">
                  {title || "Your post title"}
                </h2>

                {excerpt && (
                  <p className="mt-3 text-gray-500">
                    {excerpt}
                  </p>
                )}

                <div className="mt-5 whitespace-pre-wrap leading-7 text-gray-700">
                  {content || "Your story content will appear here..."}
                </div>
              </div>
            </div>
          )}

          {/* Actions */}
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">

            <button
              type="button"
              onClick={() => setPreview(!preview)}
              className="rounded-xl border border-gray-200 px-6 py-3 font-bold hover:bg-gray-50"
            >
              {preview ? "Hide Preview" : "👀 Preview"}
            </button>

            <button
              type="button"
              onClick={() => handleSubmit(false)}
              disabled={saving}
              className="rounded-xl border border-gray-200 px-6 py-3 font-bold hover:bg-gray-50 disabled:opacity-50"
            >
              {saving ? "Saving..." : "💾 Save Draft"}
            </button>

            <button
              type="button"
              onClick={() => handleSubmit(true)}
              disabled={saving}
              className="rounded-xl bg-black px-6 py-3 font-bold text-white hover:bg-gray-800 disabled:opacity-50"
            >
              {saving ? "Publishing..." : "🚀 Publish Post"}
            </button>

          </div>

          {/* Cancel */}
          <div className="mt-4">
            <Link
              to="/admin"
              className="text-sm font-semibold text-gray-500 hover:text-black"
            >
              Cancel and return to dashboard
            </Link>
          </div>

        </form>
      </div>
    </main>
  )
}

export default CreatePost




