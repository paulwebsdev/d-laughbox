import { useEffect, useState } from "react"
import API_URL from "../api"
import { Link } from "react-router-dom"
import PostCard from "../components/PostCard"
import DailyQuestion from "../components/DailyQuestion"

function Home() {
  const [posts, setPosts] = useState([])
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

  return (
    <main className="overflow-x-hidden">

      {/* Hero */}
      <section className="mx-auto max-w-6xl px-4 py-12 text-center sm:px-6 sm:py-16">

        <p className="mb-3 text-xs font-semibold uppercase tracking-[0.2em] sm:text-sm">
          Welcome to D LaughBox
        </p>

        <h2 className="mx-auto max-w-4xl text-4xl font-black leading-tight tracking-tight sm:text-5xl md:text-6xl">
          Open. Read. Laugh. Repeat. 😂
        </h2>

        <p className="mx-auto mt-5 max-w-2xl text-base leading-7 text-gray-600 sm:text-lg">
          Discover funny jokes, short stories, relationship gist,
          crazy experiences and more.
        </p>

        <Link
          to="/categories"
          className="mt-7 inline-block rounded-full bg-black px-7 py-3 font-semibold text-white transition hover:bg-gray-800 sm:mt-8"
        >
          Start Reading
        </Link>

      </section>

      {/* Daily Question */}
      <DailyQuestion />

      {/* Categories */}
      <section className="mx-auto max-w-6xl px-4 pb-10 sm:px-6 sm:pb-12">

        <div className="mb-6 flex items-end justify-between gap-4">
          <h3 className="text-2xl font-black sm:text-3xl">
            Explore Categories
          </h3>

          <Link
            to="/categories"
            className="shrink-0 text-sm font-semibold hover:underline"
          >
            View all →
          </Link>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-5">

          <div className="rounded-2xl bg-white p-4 shadow-sm sm:p-6">
            <div className="text-3xl">😂</div>

            <h4 className="mt-3 font-bold">
              Jokes
            </h4>

            <p className="mt-1 text-sm leading-6 text-gray-500">
              Laugh out loud.
            </p>
          </div>

          <div className="rounded-2xl bg-white p-4 shadow-sm sm:p-6">
            <div className="text-3xl">🤣</div>

            <h4 className="mt-3 font-bold">
              Funny Stories
            </h4>

            <p className="mt-1 text-sm leading-6 text-gray-500">
              Crazy stories and experiences.
            </p>
          </div>

          <div className="rounded-2xl bg-white p-4 shadow-sm sm:p-6">
            <div className="text-3xl">❤️</div>

            <h4 className="mt-3 font-bold">
              Relationship
            </h4>

            <p className="mt-1 text-sm leading-6 text-gray-500">
              Love, dating and drama.
            </p>
          </div>

          <div className="rounded-2xl bg-white p-4 shadow-sm sm:p-6">
            <div className="text-3xl">🎓</div>

            <h4 className="mt-3 font-bold">
              School
            </h4>

            <p className="mt-1 text-sm leading-6 text-gray-500">
              Student life and experiences.
            </p>
          </div>

          <div className="rounded-2xl bg-white p-4 shadow-sm sm:p-6">
            <div className="text-3xl">👻</div>

            <h4 className="mt-3 font-bold">
              Horror
            </h4>

            <p className="mt-1 text-sm leading-6 text-gray-500">
              Scary stories and mysteries.
            </p>
          </div>

        </div>

      </section>

      {/* Latest Stories */}
      <section className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-12">

        <div className="mb-6 flex items-end justify-between gap-4">

          <h3 className="text-2xl font-black sm:text-3xl">
            Latest Stories
          </h3>

          <Link
            to="/categories"
            className="shrink-0 text-sm font-semibold hover:underline"
          >
            View all →
          </Link>

        </div>

        {/* Loading */}
        {loading && (
          <p className="py-10 text-center text-gray-500">
            Loading stories...
          </p>
        )}

        {/* Error */}
        {error && (
          <p className="py-10 text-center text-red-500">
            {error}
          </p>
        )}

        {/* No posts */}
        {!loading && !error && posts.length === 0 && (
          <div className="rounded-2xl bg-white p-8 text-center shadow-sm">
            <p className="text-gray-500">
              No stories available yet.
            </p>

            <Link
              to="/categories"
              className="mt-4 inline-block font-bold hover:underline"
            >
              Explore Categories →
            </Link>
          </div>
        )}

        {/* Posts */}
        {!loading && !error && posts.length > 0 && (
          <div className="grid grid-cols-1 gap-5 sm:gap-6 md:grid-cols-2 lg:grid-cols-3">

            {posts.map((post) => (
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

    </main>
  )
}

export default Home





