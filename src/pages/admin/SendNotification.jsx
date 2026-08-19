import { useEffect, useState } from "react"
import { Link } from "react-router-dom"
import { supabase } from "../../supabaseClient"
import API_URL from "../../api"

function SendNotification() {
  const [posts, setPosts] = useState([])
  const [selectedPostId, setSelectedPostId] = useState("")

  const [title, setTitle] = useState("")
  const [message, setMessage] = useState("")
  const [url, setUrl] = useState("/")

  const [loadingPosts, setLoadingPosts] = useState(true)
  const [sending, setSending] = useState(false)

  const [result, setResult] = useState("")
  const [error, setError] = useState("")

  // Load published posts
  useEffect(() => {
    const loadPosts = async () => {
      try {
        setLoadingPosts(true)
        setError("")

        const {
          data: { session },
        } = await supabase.auth.getSession()

        if (!session) {
          throw new Error(
            "Your admin session has expired. Please log in again."
          )
        }

        const response = await fetch(
          `${API_URL}/api/admin/posts`,
          {
            headers: {
              Authorization: `Bearer ${session.access_token}`,
            },
          }
        )

        const data = await response.json()

        if (!response.ok) {
          throw new Error(
            data.message || "Failed to load stories."
          )
        }

        const publishedPosts = data.filter(
          (post) => post.published === true
        )

        setPosts(publishedPosts)
      } catch (error) {
        console.error(
          "Load notification posts error:",
          error
        )

        setError(
          error.message ||
            "Could not load stories."
        )
      } finally {
        setLoadingPosts(false)
      }
    }

    loadPosts()
  }, [])

  // Fill notification fields when a story is selected
  const handlePostSelect = (event) => {
    const postId = event.target.value

    setSelectedPostId(postId)
    setResult("")
    setError("")

    if (!postId) {
      setTitle("")
      setMessage("")
      setUrl("/")
      return
    }

    const post = posts.find(
      (item) => String(item.id) === String(postId)
    )

    if (!post) {
      return
    }

    setTitle("😂 New story just dropped!")

    setMessage(
      post.excerpt ||
        `${post.title} is now live on D LaughBox!`
    )

    setUrl(`/story/${post.id}`)
  }

  // Send notification
  const handleSend = async (event) => {
    event.preventDefault()

    setResult("")
    setError("")

    if (!title.trim() || !message.trim()) {
      setError("Title and message are required.")
      return
    }

    setSending(true)

    try {
      const {
        data: { session },
      } = await supabase.auth.getSession()

      if (!session) {
        throw new Error(
          "Your admin session has expired. Please log in again."
        )
      }

      const response = await fetch(
        `${API_URL}/api/admin/notifications/send`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${session.access_token}`,
          },
          body: JSON.stringify({
            title: title.trim(),
            message: message.trim(),
            url: url.trim() || "/",
          }),
        }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(
          data.message ||
            "Failed to send notification."
        )
      }

      setResult(
        `✅ Sent to ${data.sent} subscriber${
          data.sent === 1 ? "" : "s"
        }.`
      )

      setSelectedPostId("")
      setTitle("")
      setMessage("")
      setUrl("/")
    } catch (error) {
      console.error(
        "Notification error:",
        error
      )

      setError(
        error.message ||
          "Something went wrong."
      )
    } finally {
      setSending(false)
    }
  }

  return (
    <main className="min-h-[80vh] bg-gray-50 px-6 py-10">
      <div className="mx-auto max-w-3xl">

        {/* Back */}
        <Link
          to="/admin"
          className="text-sm font-semibold text-gray-500 hover:text-black"
        >
          ← Admin Dashboard
        </Link>

        {/* Header */}
        <h1 className="mt-4 text-3xl font-black">
          Send Notification 🔔
        </h1>

        <p className="mt-2 text-gray-500">
          Choose a story and notify your D LaughBox subscribers.
        </p>

        {/* Success */}
        {result && (
          <div className="mt-6 rounded-2xl bg-green-50 p-4 font-semibold text-green-700">
            {result}
          </div>
        )}

        {/* Error */}
        {error && (
          <div className="mt-6 rounded-2xl bg-red-50 p-4 font-semibold text-red-700">
            {error}
          </div>
        )}

        <form
          onSubmit={handleSend}
          className="mt-8 space-y-6 rounded-3xl bg-white p-6 shadow-sm md:p-8"
        >

          {/* Choose Story */}
          <div>
            <label className="mb-2 block text-sm font-bold">
              Choose Published Story
            </label>

            <select
              value={selectedPostId}
              onChange={handlePostSelect}
              disabled={loadingPosts}
              className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 outline-none focus:border-black disabled:opacity-60"
            >
              <option value="">
                {loadingPosts
                  ? "Loading stories..."
                  : "Select a story..."}
              </option>

              {posts.map((post) => (
                <option
                  key={post.id}
                  value={post.id}
                >
                  {post.categories?.emoji || "📖"}{" "}
                  {post.title}
                </option>
              ))}
            </select>

            {!loadingPosts &&
              posts.length === 0 && (
                <p className="mt-2 text-xs text-gray-400">
                  No published stories are available.
                </p>
              )}
          </div>

          {/* Notification Preview */}
          {selectedPostId && (
            <div className="rounded-2xl bg-gray-50 p-5">
              <p className="text-xs font-bold uppercase tracking-wide text-gray-400">
                Story selected
              </p>

              <p className="mt-2 font-black">
                {
                  posts.find(
                    (post) =>
                      String(post.id) ===
                      String(selectedPostId)
                  )?.title
                }
              </p>

              <p className="mt-2 text-sm text-gray-500">
                {url}
              </p>
            </div>
          )}

          {/* Notification Title */}
          <div>
            <label className="mb-2 block text-sm font-bold">
              Notification Title
            </label>

            <input
              type="text"
              value={title}
              onChange={(event) =>
                setTitle(event.target.value)
              }
              placeholder="😂 New story just dropped!"
              maxLength={100}
              className="w-full rounded-xl border border-gray-200 px-4 py-3 outline-none focus:border-black"
              required
            />
          </div>

          {/* Message */}
          <div>
            <div className="mb-2 flex items-center justify-between">
              <label className="block text-sm font-bold">
                Message
              </label>

              <span className="text-xs text-gray-400">
                {message.length}/180
              </span>
            </div>

            <textarea
              value={message}
              onChange={(event) =>
                setMessage(event.target.value)
              }
              rows="5"
              maxLength={180}
              placeholder="A new laugh is waiting for you 😂"
              className="w-full resize-y rounded-xl border border-gray-200 px-4 py-3 outline-none focus:border-black"
              required
            />
          </div>

          {/* URL */}
          <div>
            <label className="mb-2 block text-sm font-bold">
              Open URL
            </label>

            <input
              type="text"
              value={url}
              onChange={(event) =>
                setUrl(event.target.value)
              }
              placeholder="/story/14"
              className="w-full rounded-xl border border-gray-200 px-4 py-3 outline-none focus:border-black"
            />

            <p className="mt-2 text-xs text-gray-400">
              Selecting a story fills this automatically.
            </p>
          </div>

          {/* Preview */}
          <div className="rounded-2xl border border-gray-200 p-5">
            <p className="text-xs font-bold uppercase tracking-wide text-gray-400">
              Notification Preview
            </p>

            <div className="mt-4 rounded-xl bg-gray-100 p-4">
              <p className="font-black">
                {title || "Notification title"}
              </p>

              <p className="mt-1 text-sm text-gray-600">
                {message || "Your notification message"}
              </p>
            </div>
          </div>

          {/* Send */}
          <button
            type="submit"
            disabled={sending || loadingPosts}
            className="w-full rounded-xl bg-black py-4 font-bold text-white hover:bg-gray-800 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {sending
              ? "Sending..."
              : "🔔 Send Notification"}
          </button>

        </form>
      </div>
    </main>
  )
}

export default SendNotification

