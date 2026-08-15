import { useState } from "react"
import { Link } from "react-router-dom"

function AdminLogin() {
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")

  const handleSubmit = (event) => {
    event.preventDefault()

    console.log("Login submitted:", {
      email,
      password,
    })
  }

  return (
    <main className="flex min-h-[80vh] items-center justify-center px-6 py-12">

      <div className="w-full max-w-md">

        {/* Header */}
        <div className="mb-8 text-center">
          <div className="mb-4 text-5xl">😂</div>

          <h1 className="text-3xl font-black">
            D LaughBox Admin
          </h1>

          <p className="mt-2 text-gray-500">
            Sign in to manage your content.
          </p>
        </div>

        {/* Login Card */}
        <div className="rounded-3xl bg-white p-8 shadow-lg">

          <form onSubmit={handleSubmit} className="space-y-5">

            {/* Email */}
            <div>
              <label className="mb-2 block text-sm font-bold">
                Email
              </label>

              <input
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="admin@example.com"
                required
                className="w-full rounded-xl border border-gray-200 px-4 py-3 outline-none transition focus:border-black"
              />
            </div>

            {/* Password */}
            <div>
              <label className="mb-2 block text-sm font-bold">
                Password
              </label>

              <input
                type="password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                placeholder="••••••••"
                required
                className="w-full rounded-xl border border-gray-200 px-4 py-3 outline-none transition focus:border-black"
              />
            </div>

            {/* Login */}
            <button
              type="submit"
              className="w-full rounded-xl bg-black py-3 font-bold text-white transition hover:bg-gray-800"
            >
              Sign In
            </button>

          </form>

        </div>

        {/* Back */}
        <div className="mt-6 text-center">
          <Link
            to="/"
            className="text-sm font-semibold text-gray-500 hover:text-black"
          >
            ← Back to D LaughBox
          </Link>
        </div>

      </div>

    </main>
  )
}

export default AdminLogin