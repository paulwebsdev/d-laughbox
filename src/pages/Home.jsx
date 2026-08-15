import PostCard from "../components/PostCard"
import posts from "../data/posts"

function Home() {
  return (
    <main>

      {/* Hero */}
      <section className="mx-auto max-w-6xl px-6 py-16 text-center">
        <p className="mb-3 text-sm font-semibold uppercase tracking-widest">
          Welcome to D LaughBox
        </p>

        <h2 className="text-4xl font-bold tracking-tight md:text-6xl">
          Open. Read. Laugh. Repeat. 😂
        </h2>

        <p className="mx-auto mt-5 max-w-2xl text-lg text-gray-600">
          Discover funny jokes, short stories, relationship gist,
          crazy experiences and more.
        </p>

        <button className="mt-8 rounded-full bg-black px-7 py-3 font-semibold text-white hover:bg-gray-800">
          Start Reading
        </button>
      </section>

      {/* Categories */}
      <section className="mx-auto max-w-6xl px-6 pb-12">

        <h3 className="mb-6 text-2xl font-bold">
          Explore Categories
        </h3>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">

          <div className="rounded-2xl bg-white p-6 shadow-sm">
            <div className="text-3xl">😂</div>
            <h4 className="mt-3 font-bold">Jokes</h4>
            <p className="mt-1 text-sm text-gray-500">
              Laugh out loud.
            </p>
          </div>

          <div className="rounded-2xl bg-white p-6 shadow-sm">
            <div className="text-3xl">🤣</div>
            <h4 className="mt-3 font-bold">Funny Stories</h4>
            <p className="mt-1 text-sm text-gray-500">
              Crazy stories and experiences.
            </p>
          </div>

          <div className="rounded-2xl bg-white p-6 shadow-sm">
            <div className="text-3xl">❤️</div>
            <h4 className="mt-3 font-bold">Relationship</h4>
            <p className="mt-1 text-sm text-gray-500">
              Love, dating and drama.
            </p>
          </div>

          <div className="rounded-2xl bg-white p-6 shadow-sm">
            <div className="text-3xl">🎓</div>
            <h4 className="mt-3 font-bold">School</h4>
            <p className="mt-1 text-sm text-gray-500">
              Student life and experiences.
            </p>
          </div>

          <div className="rounded-2xl bg-white p-6 shadow-sm">
            <div className="text-3xl">👻</div>
            <h4 className="mt-3 font-bold">Horror</h4>
            <p className="mt-1 text-sm text-gray-500">
              Scary stories and mysteries.
            </p>
          </div>

        </div>
      </section>

      {/* Latest Stories */}
      <section className="mx-auto max-w-6xl px-6 py-12">

        <div className="mb-6 flex items-center justify-between">
          <h3 className="text-2xl font-bold">
            Latest Stories
          </h3>

          <a href="#" className="text-sm font-semibold">
            View all →
          </a>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">

         {posts.map((post) => (
  <PostCard
    key={post.id}
    id={post.id}
    title={post.title}
    excerpt={post.excerpt}
    category={`${post.emoji} ${post.category}`}
    type={post.type}
  />
))}
        </div>
      </section>

    </main>
  )
}

export default Home