import { useEffect, useState } from "react"
import API_URL from "../api"
import { useParams, Link } from "react-router-dom"

function Story() {
  const { id } = useParams()

  const [post, setPost] = useState(null)
  const [comments, setComments] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")

  const [name, setName] = useState("")
  const [comment, setComment] = useState("")
  const [submitting, setSubmitting] = useState(false)

  const [liking, setLiking] = useState(false)
  const [liked, setLiked] = useState(false)

  const [shareOpen, setShareOpen] = useState(false)
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    const fetchStory = async () => {
      try {
        const response = await fetch(
          `${API_URL}/api/posts/${id}`
        )

        if (!response.ok) {
          throw new Error("Story not found")
        }

        const data = await response.json()
        setPost(data)

        // Check whether this visitor already liked the story
        let visitorId = localStorage.getItem(
          "d_laughbox_visitor_id"
        )

        if (!visitorId) {
          visitorId = crypto.randomUUID()

          localStorage.setItem(
            "d_laughbox_visitor_id",
            visitorId
          )
        }

        const likeStatusResponse = await fetch(
          `${API_URL}/api/posts/${id}/like-status?visitorId=${visitorId}`
        )

        if (likeStatusResponse.ok) {
          const likeStatus =
            await likeStatusResponse.json()

          setLiked(likeStatus.liked)
        }

        // Increase views
        await fetch(
          `${API_URL}/api/posts/${id}/view`,
          {
            method: "POST",
          }
        )

        // Get comments
        const commentsResponse = await fetch(
          `${API_URL}/api/posts/${id}/comments`
        )

        if (commentsResponse.ok) {
          const commentsData =
            await commentsResponse.json()

          setComments(commentsData)
        }
      } catch (error) {
        console.error("Error loading story:", error)
        setError("Story not found")
      } finally {
        setLoading(false)
      }
    }

    fetchStory()
  }, [id])

  // Get anonymous visitor ID
  const getVisitorId = () => {
    let visitorId = localStorage.getItem(
      "d_laughbox_visitor_id"
    )

    if (!visitorId) {
      visitorId = crypto.randomUUID()

      localStorage.setItem(
        "d_laughbox_visitor_id",
        visitorId
      )
    }

    return visitorId
  }

  // Like post
  const handleLike = async () => {
    if (liking || liked) return

    setLiking(true)

    try {
      const visitorId = getVisitorId()

      const response = await fetch(
        `${API_URL}/api/posts/${id}/like`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            visitorId,
          }),
        }
      )

      if (!response.ok) {
        throw new Error("Failed to like post")
      }

      const data = await response.json()

      setPost((currentPost) => ({
        ...currentPost,
        likes: data.likes,
      }))

      setLiked(data.liked === true)
    } catch (error) {
      console.error("Error liking post:", error)

      alert(
        "Could not like this story. Please try again."
      )
    } finally {
      setLiking(false)
    }
  }

  // Get current story URL
  const getStoryUrl = () => {
    return window.location.href
  }

  // Native share
  const handleNativeShare = async () => {
    const url = getStoryUrl()

    if (!navigator.share) {
      return
    }

    try {
      await navigator.share({
        title: post.title,
        text:
          post.excerpt ||
          `Check out "${post.title}" on D LaughBox 😂`,
        url,
      })

      setShareOpen(false)
    } catch (error) {
      if (error.name !== "AbortError") {
        console.error("Native share error:", error)
      }
    }
  }

  // Copy link
  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(
        getStoryUrl()
      )

      setCopied(true)

      setTimeout(() => {
        setCopied(false)
      }, 2000)
    } catch (error) {
      console.error("Copy link error:", error)

      alert("Could not copy the story link.")
    }
  }

  // WhatsApp share
  const handleWhatsAppShare = () => {
    const url = encodeURIComponent(
      getStoryUrl()
    )

    const text = encodeURIComponent(
      `${post.title} 😂\n\nRead it on D LaughBox:\n`
    )

    window.open(
      `https://wa.me/?text=${text}${url}`,
      "_blank",
      "noopener,noreferrer"
    )
  }

  // Facebook share
  const handleFacebookShare = () => {
    const url = encodeURIComponent(
      getStoryUrl()
    )

    window.open(
      `https://www.facebook.com/sharer/sharer.php?u=${url}`,
      "_blank",
      "noopener,noreferrer"
    )
  }

  // X share
  const handleXShare = () => {
    const url = encodeURIComponent(
      getStoryUrl()
    )

    const text = encodeURIComponent(
      post.title
    )

    window.open(
      `https://twitter.com/intent/tweet?text=${text}&url=${url}`,
      "_blank",
      "noopener,noreferrer"
    )
  }

  // Submit comment
  const handleSubmitComment = async (e) => {
    e.preventDefault()

    if (!name.trim() || !comment.trim()) {
      return
    }

    setSubmitting(true)

    try {
      const response = await fetch(
        `${API_URL}/api/posts/${id}/comments`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            name: name.trim(),
            comment: comment.trim(),
          }),
        }
      )

      if (!response.ok) {
        throw new Error("Failed to post comment")
      }

      const newComment = await response.json()

      setComments((currentComments) => [
        ...currentComments,
        newComment,
      ])

      setName("")
      setComment("")
    } catch (error) {
      console.error("Error posting comment:", error)

      alert(
        "Could not post comment. Please try again."
      )
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) {
    return (
      <main className="mx-auto max-w-3xl px-4 py-16 text-center sm:px-6">
        <p className="text-gray-500">
          Loading story...
        </p>
      </main>
    )
  }

  if (error || !post) {
    return (
      <main className="mx-auto max-w-3xl px-4 py-16 text-center sm:px-6">
        <h1 className="text-3xl font-black sm:text-4xl">
          Story not found 😕
        </h1>

        <p className="mt-4 text-gray-600">
          The story you're looking for doesn't exist.
        </p>

        <Link
          to="/"
          className="mt-8 inline-block rounded-full bg-black px-6 py-3 font-bold text-white"
        >
          ← Back Home
        </Link>
      </main>
    )
  }

  return (
    <main className="mx-auto max-w-3xl px-4 py-8 sm:px-6 sm:py-12">

      {/* Category */}
      <span className="inline-block rounded-full bg-gray-100 px-4 py-2 text-xs font-bold sm:text-sm">
        {post.categories?.emoji}{" "}
        {post.categories?.name}
      </span>

      {/* Title */}
      <h1 className="mt-5 text-3xl font-black leading-tight sm:mt-6 sm:text-4xl md:text-5xl">
        {post.title}
      </h1>

      {/* Story */}
      <article className="mt-8 text-base leading-8 text-gray-700 sm:mt-10 sm:text-lg">
        {post.content.split("\n").map(
          (paragraph, index) =>
            paragraph.trim() && (
              <p
                key={index}
                className="mb-6"
              >
                {paragraph.trim()}
              </p>
            )
        )}
      </article>

      {/* Like + Views + Share */}
      <div className="relative mt-8 border-y py-5 sm:mt-10">

        <div className="flex flex-wrap items-center gap-2 sm:gap-4">

          <button
            onClick={handleLike}
            disabled={liking || liked}
            className={`rounded-full border px-4 py-2.5 text-sm font-bold transition sm:px-6 sm:py-3 ${
              liked
                ? "bg-red-50 text-red-600"
                : "hover:bg-gray-100"
            } disabled:cursor-not-allowed disabled:opacity-70`}
          >
            {liked
              ? "❤️ Liked"
              : liking
              ? "Liking..."
              : "❤️ Like"}
          </button>

          <span className="text-sm text-gray-600 sm:text-base">
            {post.likes || 0}{" "}
            {post.likes === 1
              ? "like"
              : "likes"}
          </span>

          <span className="text-sm text-gray-600 sm:text-base">
            👀 {post.views || 0} views
          </span>

          <button
            onClick={() =>
              setShareOpen(!shareOpen)
            }
            className="rounded-full border px-4 py-2.5 text-sm font-bold transition hover:bg-gray-100 sm:px-6 sm:py-3"
          >
            🔗 Share
          </button>

        </div>

        {/* Share panel */}
        {shareOpen && (
          <div className="absolute left-0 top-full z-20 mt-3 w-full rounded-2xl border border-gray-100 bg-white p-4 shadow-xl sm:max-w-sm">

            <div className="mb-3 flex items-center justify-between gap-4">

              <h3 className="font-black">
                Share this story
              </h3>

              <button
                onClick={() =>
                  setShareOpen(false)
                }
                className="shrink-0 text-gray-400 hover:text-black"
              >
                ✕
              </button>

            </div>

            <div className="grid gap-2">

              {typeof navigator !==
                "undefined" &&
                typeof navigator.share ===
                  "function" && (
                  <button
                    onClick={
                      handleNativeShare
                    }
                    className="rounded-xl bg-black px-4 py-3 text-left text-sm font-bold text-white hover:bg-gray-800"
                  >
                    📤 Share from your device
                  </button>
                )}

              <button
                onClick={
                  handleWhatsAppShare
                }
                className="rounded-xl bg-gray-50 px-4 py-3 text-left text-sm font-bold hover:bg-gray-100"
              >
                💬 Share on WhatsApp
              </button>

              <button
                onClick={
                  handleFacebookShare
                }
                className="rounded-xl bg-gray-50 px-4 py-3 text-left text-sm font-bold hover:bg-gray-100"
              >
                📘 Share on Facebook
              </button>

              <button
                onClick={handleXShare}
                className="rounded-xl bg-gray-50 px-4 py-3 text-left text-sm font-bold hover:bg-gray-100"
              >
                𝕏 Share on X
              </button>

              <button
                onClick={handleCopyLink}
                className="rounded-xl bg-gray-50 px-4 py-3 text-left text-sm font-bold hover:bg-gray-100"
              >
                {copied
                  ? "✅ Link copied!"
                  : "🔗 Copy story link"}
              </button>

            </div>
          </div>
        )}

      </div>

      {/* Comments */}
      <section className="mt-12 border-t pt-8 sm:mt-14 sm:pt-10">

        <h2 className="text-2xl font-black sm:text-3xl">
          Comments 💬
        </h2>

        {/* Existing comments */}
        <div className="mt-6 space-y-4 sm:space-y-5">

          {comments.length === 0 ? (
            <p className="text-sm text-gray-500 sm:text-base">
              No comments yet. Be the first! 😁
            </p>
          ) : (
            comments.map((item) => (
              <div
                key={item.id}
                className="rounded-2xl bg-gray-50 p-4 sm:p-5"
              >
                <p className="font-bold">
                  {item.name}
                </p>

                <p className="mt-2 text-sm leading-7 text-gray-700 sm:text-base">
                  {item.comment}
                </p>
              </div>
            ))
          )}

        </div>

        {/* Comment form */}
        <form
          onSubmit={handleSubmitComment}
          className="mt-8 space-y-4"
        >
          <input
            type="text"
            placeholder="Your name"
            value={name}
            onChange={(e) =>
              setName(e.target.value)
            }
            className="w-full rounded-xl border px-4 py-3 outline-none focus:ring-2"
            required
          />

          <textarea
            placeholder="Write a comment..."
            value={comment}
            onChange={(e) =>
              setComment(e.target.value)
            }
            rows="4"
            className="w-full rounded-xl border px-4 py-3 outline-none focus:ring-2"
            required
          />

          <button
            type="submit"
            disabled={submitting}
            className="w-full rounded-full bg-black px-6 py-3 font-bold text-white disabled:opacity-50 sm:w-auto"
          >
            {submitting
              ? "Posting..."
              : "Post Comment"}
          </button>
        </form>

      </section>

      {/* Back button */}
      <div className="mt-10 border-t pt-6 sm:mt-12">

        <Link
          to="/"
          className="font-bold hover:underline"
        >
          ← Back to D LaughBox
        </Link>

      </div>

    </main>
  )
}

export default Story




