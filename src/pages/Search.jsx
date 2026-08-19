import { useEffect, useState } from "react"
import API_URL from "../api"
import { Link } from "react-router-dom"
import PostCard from "../components/PostCard"

function Search() {
  const [posts, setPosts] = useState([])
  const [search, setSearch] = useState("")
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
        console.error("Search posts error:", error)
        setError("Unable to load stories right now.")
      } finally {
        setLoading(false)
      }
    }

    fetchPosts()
  }, [])

  const searchResults = posts.filter((post) => {
    const query = search.toLowerCase().trim()

    if (!query) {
      return false
    }

    const title = post.title || ""
    const excerpt = post.excerpt || ""
    const content = post.content || ""
    const category = post.categories?.name || ""

    return (
      title.toLowerCase().includes(query) ||
      excerpt.toLowerCase().includes(query) ||
      content.toLowerCase().includes(query) ||
      category.toLowerCase().includes(query)
    )
  })

  return (
    <main className="min-h-[80vh] bg-gray-50 px-6 py-12">

      <div className="mx-auto max-w-6xl">

        {/* Header */}
        <div className="text-center">

          <p className="text-sm font-semibold uppercase tracking-widest text-gray-500">
            D LaughBox
          </p>

          <h1 className="mt-3 text-4xl font-black md:text-5xl">
            Search Stories 🔍
          </h1>

          <p className="mx-auto mt-4 max-w-xl text-gray-500">
            Find jokes, stories, relationship gist, school experiences
            and more.
          </p>

        </div>

        {/* Search box */}
        <div className="mx-auto mt-10 max-w-2xl">

          <div className="relative">

            <span className="pointer-events-none absolute left-5 top-1/2 -translate-y-1/2 text-xl">
              🔍
            </span>

            <input
              type="text"
              value={search}
              onChange={(event) =>
                setSearch(event.target.value)
              }
              placeholder="Search for a story..."
              className="w-full rounded-2xl border border-gray-200 bg-white py-5 pl-14 pr-5 text-lg outline-none shadow-sm transition focus:border-black focus:ring-2 focus:ring-black/10"
              autoFocus
            />

          </div>

        </div>

        {/* Loading */}
        {loading && (
          <p className="py-16 text-center text-gray-500">
            Loading stories...
          </p>
        )}

        {/* Error */}
        {error && (
          <p className="py-16 text-center text-red-500">
            {error}
          </p>
        )}

        {/* Search results */}
        {!loading && !error && search && (
          <section className="mt-12">

            <div className="mb-6 flex items-center justify-between">

              <h2 className="text-2xl font-bold">
                Search Results
              </h2>

              <span className="text-sm font-semibold text-gray-500">
                {searchResults.length}{" "}
                {searchResults.length === 1
                  ? "story"
                  : "stories"}
              </span>

            </div>

            {searchResults.length === 0 ? (
              <div className="rounded-3xl bg-white px-6 py-16 text-center shadow-sm">

                <div className="text-5xl">
                  😕
                </div>

                <h3 className="mt-4 text-xl font-bold">
                  No stories found
                </h3>

                <p className="mt-2 text-gray-500">
                  Try searching for something else.
                </p>

              </div>
            ) : (
              <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">

                {searchResults.map((post) => (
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

        {/* Nothing searched yet */}
        {!loading && !error && !search && (
          <div className="py-16 text-center">

            <div className="text-6xl">
              🔍
            </div>

            <h2 className="mt-5 text-2xl font-bold">
              What are you looking for?
            </h2>

            <p className="mt-2 text-gray-500">
              Search for a title, topic, category or keyword.
            </p>

          </div>
        )}

        {/* Back home */}
        <div className="mt-12 text-center">

          <Link
            to="/"
            className="font-semibold text-gray-500 hover:text-black hover:underline"
          >
            ← Back to Home
          </Link>

        </div>

      </div>

    </main>
  )
}

export default Search



