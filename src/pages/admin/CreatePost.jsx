import { useState } from "react"
import { Link } from "react-router-dom"

function CreatePost() {
  const [title, setTitle] = useState("")
  const [category, setCategory] = useState("Jokes")
  const [content, setContent] = useState("")
  const [background, setBackground] = useState("funny")

 const handleSubmit = async (event) => {
  event.preventDefault()

  try {
    const response = await fetch("http://localhost:5000/api/posts", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        title,
        content,
        category,
        background,
      }),
    })

    const data = await response.json()

    if (!response.ok) {
      throw new Error(data.message || "Failed to create post")
    }

    console.log("Post created:", data)

    alert("Post published successfully! 🎉")

    setTitle("")
    setCategory("Jokes")
    setContent("")
    setBackground("funny")

  } catch (error) {
    console.error("Create post error:", error)
    alert("Something went wrong: " + error.message)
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
            Create a new joke, story or experience for D LaughBox.
          </p>
        </div>

        {/* Form */}
        <form
          onSubmit={handleSubmit}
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
              required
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

          {/* Content */}
          <div className="mt-6">
            <label className="mb-2 block text-sm font-bold">
              Story / Content
            </label>

            <textarea
              value={content}
              onChange={(event) => setContent(event.target.value)}
              placeholder="Write your story here..."
              required
              rows="12"
              className="w-full resize-y rounded-xl border border-gray-200 px-4 py-3 outline-none focus:border-black"
            />
          </div>

          {/* Background */}
          <div className="mt-6">
            <label className="mb-3 block text-sm font-bold">
              Choose Background
            </label>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">

              <button
                type="button"
                onClick={() => setBackground("funny")}
                className={`rounded-2xl border-2 p-5 text-center ${
                  background === "funny"
                    ? "border-black"
                    : "border-gray-100"
                }`}
              >
                😂
                <span className="mt-2 block text-sm font-semibold">
                  Funny
                </span>
              </button>

              <button
                type="button"
                onClick={() => setBackground("love")}
                className={`rounded-2xl border-2 p-5 text-center ${
                  background === "love"
                    ? "border-black"
                    : "border-gray-100"
                }`}
              >
                ❤️
                <span className="mt-2 block text-sm font-semibold">
                  Love
                </span>
              </button>

              <button
                type="button"
                onClick={() => setBackground("school")}
                className={`rounded-2xl border-2 p-5 text-center ${
                  background === "school"
                    ? "border-black"
                    : "border-gray-100"
                }`}
              >
                🎓
                <span className="mt-2 block text-sm font-semibold">
                  School
                </span>
              </button>

              <button
                type="button"
                onClick={() => setBackground("horror")}
                className={`rounded-2xl border-2 p-5 text-center ${
                  background === "horror"
                    ? "border-black"
                    : "border-gray-100"
                }`}
              >
                👻
                <span className="mt-2 block text-sm font-semibold">
                  Horror
                </span>
              </button>

              <button
                type="button"
                onClick={() => setBackground("story")}
                className={`rounded-2xl border-2 p-5 text-center ${
                  background === "story"
                    ? "border-black"
                    : "border-gray-100"
                }`}
              >
                📖
                <span className="mt-2 block text-sm font-semibold">
                  Story
                </span>
              </button>

              <button
                type="button"
                onClick={() => setBackground("trending")}
                className={`rounded-2xl border-2 p-5 text-center ${
                  background === "trending"
                    ? "border-black"
                    : "border-gray-100"
                }`}
              >
                🔥
                <span className="mt-2 block text-sm font-semibold">
                  Trending
                </span>
              </button>

            </div>
          </div>

          {/* Buttons */}
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">

            <button
              type="submit"
              className="rounded-xl bg-black px-6 py-3 font-bold text-white hover:bg-gray-800"
            >
              Publish Post 🚀
            </button>

            <Link
              to="/admin"
              className="rounded-xl border border-gray-200 px-6 py-3 text-center font-bold hover:bg-gray-50"
            >
              Cancel
            </Link>

          </div>

        </form>

      </div>

    </main>
  )
}

export default CreatePost