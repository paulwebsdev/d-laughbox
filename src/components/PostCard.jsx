import { Link } from "react-router-dom"

const backgrounds = {
  funny: "bg-gradient-to-br from-yellow-200 via-orange-200 to-pink-200",
  love: "bg-gradient-to-br from-pink-200 via-rose-200 to-red-200",
  school: "bg-gradient-to-br from-blue-200 via-cyan-200 to-indigo-200",
  horror: "bg-gradient-to-br from-purple-200 via-violet-300 to-slate-300",
  story: "bg-gradient-to-br from-emerald-200 via-teal-200 to-blue-200",
  trending: "bg-gradient-to-br from-orange-200 via-red-200 to-purple-200",
}

function PostCard({
  id,
  title,
  excerpt,
  category,
  type = "funny",
  likes = 0,
  views = 0,
}) {
  return (
    <article
      className={`relative min-h-[260px] overflow-hidden rounded-3xl p-7 shadow-md transition duration-300 hover:-translate-y-1 hover:shadow-xl ${backgrounds[type]}`}
    >
      {/* Watermark */}
      <div className="absolute right-6 top-5 text-sm font-bold opacity-40">
        D LaughBox
      </div>

      <div className="relative z-10 flex h-full flex-col">

        {/* Category */}
        <div>
          <span className="inline-block rounded-full bg-white/80 px-4 py-2 text-sm font-bold">
            {category}
          </span>
        </div>

        {/* Content */}
        <div className="mt-7 max-w-full">
          <h3 className="text-2xl font-black leading-tight md:text-3xl">
            {title}
          </h3>

          <p className="mt-4 text-base leading-7 text-gray-800">
            {excerpt}
          </p>
        </div>

        {/* Stats */}
        <div className="mt-5 flex items-center gap-4 text-sm font-semibold text-gray-700">
          <span>
            ❤️ {likes}
          </span>

          <span>
            👀 {views}
          </span>
        </div>

        {/* Button */}
        <div className="mt-auto pt-6">
          <Link
            to={`/story/${id}`}
            className="inline-block rounded-full bg-black px-6 py-3 text-sm font-bold text-white transition hover:bg-gray-800"
          >
            Read story →
          </Link>
        </div>

      </div>
    </article>
  )
}

export default PostCard

