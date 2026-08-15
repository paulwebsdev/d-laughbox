import { useParams, Link } from "react-router-dom"
import posts from "../data/posts"

function Story() {
  const { id } = useParams()

  const post = posts.find((item) => item.id === id)

  // If the post doesn't exist
  if (!post) {
    return (
      <main className="mx-auto max-w-3xl px-6 py-16 text-center">
        <h1 className="text-4xl font-black">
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
    <main className="mx-auto max-w-3xl px-6 py-12">

      {/* Category */}
      <span className="inline-block rounded-full bg-gray-100 px-4 py-2 text-sm font-bold">
        {post.emoji} {post.category}
      </span>

      {/* Title */}
      <h1 className="mt-6 text-4xl font-black leading-tight md:text-5xl">
        {post.title}
      </h1>

      {/* Date */}
      <p className="mt-4 text-sm text-gray-500">
        Published on D LaughBox
      </p>

      {/* Story */}
      <article className="mt-10 text-lg leading-8 text-gray-700">
        {post.content.split("\n").map((paragraph, index) => (
          paragraph.trim() && (
            <p key={index} className="mb-6">
              {paragraph.trim()}
            </p>
          )
        ))}
      </article>

      {/* Back button */}
      <div className="mt-12 border-t pt-6">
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