import { useState } from "react"
import { Link, useNavigate } from "react-router-dom"
import { supabase } from "../../supabaseClient"

function AdminLogin() {
  const navigate = useNavigate()

  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")

  const handleSubmit = async (event) => {
    event.preventDefault()

    setLoading(true)
    setError("")

    const { error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    })

    if (error) {
      console.error("Login error:", error)
      setError(error.message)
      setLoading(false)
      return
    }

    navigate("/admin")
  }

  return (
    <main className="flex min-h-[80vh] items-center justify-center px-6 py-12">

      <div className="w-full max-w-md">

        <div className="mb-8 text-center">
          <div className="mb-4 text-5xl">😂</div>

          <h1 className="text-3xl font-black">
            D LaughBox Admin
          </h1>

          <p className="mt-2 text-gray-500">
            Sign in to manage your content.
          </p>
        </div>

        <div className="rounded-3xl bg-white p-8 shadow-lg">

          <form onSubmit={handleSubmit} className="space-y-5">

            {error && (
              <div className="rounded-xl bg-red-50 px-4 py-3 text-sm font-semibold text-red-600">
                {error}
              </div>
            )}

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

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-xl bg-black py-3 font-bold text-white transition hover:bg-gray-800 disabled:opacity-50"
            >
              {loading ? "Signing in..." : "Sign In"}
            </button>

          </form>

        </div>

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