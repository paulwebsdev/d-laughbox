import { useEffect, useState } from "react"
import API_URL from "../api"
import PostCard from "../components/PostCard"

const categories = [
  {
    name: "Jokes",
    emoji: "😂",
    description: "Laugh out loud.",
  },
  {
    name: "Funny Stories",
    emoji: "🤣",
    description: "Crazy stories and experiences.",
  },
  {
    name: "Relationship",
    emoji: "❤️",
    description: "Love, dating and drama.",
  },
  {
    name: "School",
    emoji: "🎓",
    description: "Student life and experiences.",
  },
  {
    name: "Horror",
    emoji: "👻",
    description: "Scary stories and mysteries.",
  },
  {
    name: "Memes",
    emoji: "😂",
    description: "Relatable, stupid and hilarious memes.",
  },
  {
    name: "Dark Humor",
    emoji: "💀",
    description: "Edgy jokes, dark twists and savage humor.",
  },
]

function Categories() {
  const [posts, setPosts] = useState([])
  const [selectedCategory, setSelectedCategory] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")

  useEffect(() => {
    const fetchPosts = async () => {
      try {
        const response = await fetch(
          `${API_URL}/api/posts`
        )

        if (!response.ok) {
          throw new Error("Failed to load posts")
        }

        const data = await response.json()

        setPosts(data)
      } catch (error) {
        console.error("Error loading posts:", error)
        setError("Unable to load stories right now.")
      } finally {
        setLoading(false)
      }
    }

    fetchPosts()
  }, [])

  const filteredPosts = selectedCategory
    ? posts.filter(
        (post) =>
          post.categories?.name === selectedCategory
      )
    : []

  const selectedCategoryData = categories.find(
    (category) =>
      category.name === selectedCategory
  )

  return (
    <main className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-12">

      {/* Header */}
      <section className="mb-10 sm:mb-12">
        <p className="text-xs font-semibold uppercase tracking-widest sm:text-sm">
          D LaughBox
        </p>

        <h1 className="mt-3 text-3xl font-black sm:text-4xl md:text-5xl">
          Categories 📚
        </h1>

        <p className="mt-4 max-w-2xl text-sm leading-7 text-gray-600 sm:text-base">
          Browse jokes, funny stories, relationships, school,
          horror, memes, dark humor and more.
        </p>
      </section>

      {/* Categories */}
      <section>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-2 sm:gap-4 md:grid-cols-3 lg:grid-cols-4">

          {categories.map((category) => (
            <button
              key={category.name}
              onClick={() =>
                setSelectedCategory(category.name)
              }
              className={`rounded-2xl bg-white p-4 text-left shadow-sm transition hover:-translate-y-1 hover:shadow-md sm:p-6 ${
                selectedCategory === category.name
                  ? "ring-2 ring-black"
                  : ""
              }`}
            >
              <div className="text-3xl">
                {category.emoji}
              </div>

              <h2 className="mt-3 font-bold">
                {category.name}
              </h2>

              <p className="mt-1 text-sm leading-6 text-gray-500">
                {category.description}
              </p>
            </button>
          ))}

        </div>
      </section>

      {/* Loading */}
      {loading && (
        <p className="mt-12 text-center text-gray-500">
          Loading stories...
        </p>
      )}

      {/* Error */}
      {error && (
        <p className="mt-12 text-center text-red-500">
          {error}
        </p>
      )}

      {/* Selected category */}
      {!loading &&
        !error &&
        selectedCategory && (
          <section className="mt-12 sm:mt-16">

            <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">

              <div>
                <p className="text-sm text-gray-500">
                  Category
                </p>

                <h2 className="text-2xl font-black sm:text-3xl">
                  {selectedCategoryData?.emoji}{" "}
                  {selectedCategory}
                </h2>
              </div>

              <button
                onClick={() =>
                  setSelectedCategory(null)
                }
                className="self-start rounded-full border px-4 py-2 text-sm font-semibold hover:bg-gray-100"
              >
                Clear
              </button>

            </div>

            {filteredPosts.length === 0 ? (
              <div className="rounded-2xl bg-gray-50 p-10 text-center">
                <p className="text-gray-500">
                  No posts in this category yet.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-5 sm:gap-6 md:grid-cols-2 lg:grid-cols-3">

                {filteredPosts.map((post) => (
                  <PostCard
                    key={post.id}
                    id={post.id}
                    title={post.title}
                    excerpt={post.excerpt}
                    category={`${post.categories?.emoji || ""} ${
                      post.categories?.name || ""
                    }`}
                    type={post.background}
                    likes={post.likes || 0}
                    views={post.views || 0}
                  />
                ))}

              </div>
            )}

          </section>
        )}

    </main>
  )
}

export default Categories

