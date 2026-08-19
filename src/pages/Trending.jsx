import { useEffect, useState } from "react"
import API_URL from "../api"
import PostCard from "../components/PostCard"

function Trending() {
  const [posts, setPosts] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")

  useEffect(() => {
    const fetchTrendingPosts = async () => {
      try {
        const response = await fetch(
          `${API_URL}/api/posts`
        )

        if (!response.ok) {
          throw new Error("Failed to load trending posts")
        }

        const data = await response.json()

        const now = Date.now()

        const trendingPosts = [...data]
          .map((post) => {
            const views = post.views || 0
            const likes = post.likes || 0

            // How old the post is
            const createdAt = new Date(post.created_at).getTime()

            const ageInHours =
              createdAt && !Number.isNaN(createdAt)
                ? (now - createdAt) / (1000 * 60 * 60)
                : 9999

            // Give newer stories a small boost
            let recentBonus = 0

            if (ageInHours <= 24) {
              recentBonus = 15
            } else if (ageInHours <= 72) {
              recentBonus = 8
            } else if (ageInHours <= 168) {
              recentBonus = 3
            }

            const score =
              views +
              likes * 3 +
              recentBonus

            return {
              ...post,
              trendingScore: score,
            }
          })
          .sort(
            (a, b) =>
              b.trendingScore - a.trendingScore
          )

        setPosts(trendingPosts)
      } catch (error) {
        console.error(
          "Error loading trending posts:",
          error
        )

        setError(
          "Unable to load trending stories right now."
        )
      } finally {
        setLoading(false)
      }
    }

    fetchTrendingPosts()
  }, [])

  return (
    <main className="mx-auto max-w-6xl px-6 py-12">

      {/* Header */}
      <section className="mb-12 text-center">

        <p className="text-sm font-semibold uppercase tracking-widest">
          D LaughBox
        </p>

        <h1 className="mt-3 text-4xl font-black md:text-5xl">
          🔥 Trending Stories
        </h1>

        <p className="mx-auto mt-4 max-w-2xl text-gray-600">
          See the stories people are loving and reading
          the most on D LaughBox.
        </p>

      </section>

      {/* Loading */}
      {loading && (
        <p className="text-center text-gray-500">
          Loading trending stories...
        </p>
      )}

      {/* Error */}
      {error && (
        <p className="text-center text-red-500">
          {error}
        </p>
      )}

      {/* Empty */}
      {!loading &&
        !error &&
        posts.length === 0 && (
          <p className="text-center text-gray-500">
            No stories available yet.
          </p>
        )}

      {/* Posts */}
      {!loading &&
        !error &&
        posts.length > 0 && (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">

            {posts.map((post, index) => (
              <div
                key={post.id}
                className="relative"
              >

                {/* Ranking */}
                <div className="absolute left-4 top-4 z-10 rounded-full bg-black px-3 py-1 text-sm font-bold text-white">
                  #{index + 1}
                </div>

                <PostCard
                  id={post.id}
                  title={post.title}
                  excerpt={post.excerpt}
                  category={`${
                    post.categories?.emoji || ""
                  } ${
                    post.categories?.name || ""
                  }`}
                  type={post.background}
                  likes={post.likes || 0}
                  views={post.views || 0}
                />

                {/* Stats */}
                <div className="mt-3 flex justify-center gap-4 text-center text-sm font-semibold text-gray-500">

                  <span>
                    👀 {post.views || 0}
                  </span>

                  <span>
                    ❤️ {post.likes || 0}
                  </span>

                </div>

                {/* Trending label */}
                {index === 0 && (
                  <p className="mt-2 text-center text-sm font-black">
                    🔥 #1 Trending
                  </p>
                )}

              </div>
            ))}

          </div>
        )}

    </main>
  )
}

export default Trending



