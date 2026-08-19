import { useEffect, useState } from "react"
import { Link } from "react-router-dom"
import { supabase } from "../../supabaseClient"
import API_URL from "../../api"

function DailyQuestionAdmin() {
  const [questions, setQuestions] = useState([])

  const [question, setQuestion] = useState("")
  const [option1, setOption1] = useState("")
  const [option2, setOption2] = useState("")

  const [loading, setLoading] = useState(true)
  const [creating, setCreating] = useState(false)

  const [error, setError] = useState("")
  const [message, setMessage] = useState("")

  const getSession = async () => {
    const {
      data: { session },
    } = await supabase.auth.getSession()

    if (!session) {
      throw new Error(
        "Your admin session has expired. Please log in again."
      )
    }

    return session
  }

  const loadQuestions = async () => {
    try {
      setLoading(true)
      setError("")

      const session = await getSession()

      const response = await fetch(
        `${API_URL}/api/admin/daily-questions`,
        {
          headers: {
            Authorization: `Bearer ${session.access_token}`,
          },
        }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(
          data.message ||
            "Failed to load daily questions."
        )
      }

      setQuestions(data)
    } catch (error) {
      console.error(
        "Load daily questions error:",
        error
      )

      setError(
        error.message ||
          "Could not load daily questions."
      )
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadQuestions()
  }, [])

  const handleCreate = async (event) => {
    event.preventDefault()

    setError("")
    setMessage("")

    if (
      !question.trim() ||
      !option1.trim() ||
      !option2.trim()
    ) {
      setError(
        "Question and both answer options are required."
      )
      return
    }

    setCreating(true)

    try {
      const session = await getSession()

      const response = await fetch(
        `${API_URL}/api/admin/daily-questions`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${session.access_token}`,
          },
          body: JSON.stringify({
            question: question.trim(),
            options: [
              option1.trim(),
              option2.trim(),
            ],
            activate: true,
          }),
        }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(
          data.message ||
            "Failed to create daily question."
        )
      }

      setMessage(
        "✅ Daily question created and activated!"
      )

      setQuestion("")
      setOption1("")
      setOption2("")

      await loadQuestions()
    } catch (error) {
      console.error(
        "Create daily question error:",
        error
      )

      setError(
        error.message ||
          "Could not create daily question."
      )
    } finally {
      setCreating(false)
    }
  }

  const handleActivate = async (id) => {
    setError("")
    setMessage("")

    try {
      const session = await getSession()

      const response = await fetch(
        `${API_URL}/api/admin/daily-questions/${id}/activate`,
        {
          method: "PUT",
          headers: {
            Authorization: `Bearer ${session.access_token}`,
          },
        }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(
          data.message ||
            "Failed to activate question."
        )
      }

      setMessage("✅ Question activated!")

      await loadQuestions()
    } catch (error) {
      console.error(
        "Activate question error:",
        error
      )

      setError(
        error.message ||
          "Could not activate question."
      )
    }
  }

  return (
    <main className="min-h-[80vh] bg-gray-50 px-6 py-10">
      <div className="mx-auto max-w-5xl">

        <Link
          to="/admin"
          className="text-sm font-semibold text-gray-500 hover:text-black"
        >
          ← Admin Dashboard
        </Link>

        <h1 className="mt-4 text-3xl font-black">
          Daily Question 😂
        </h1>

        <p className="mt-2 text-gray-500">
          Create questions, activate them, and see how
          your readers voted.
        </p>

        {message && (
          <div className="mt-6 rounded-2xl bg-green-50 p-4 font-semibold text-green-700">
            {message}
          </div>
        )}

        {error && (
          <div className="mt-6 rounded-2xl bg-red-50 p-4 font-semibold text-red-700">
            {error}
          </div>
        )}

        {/* Create */}
        <section className="mt-8 rounded-3xl bg-white p-6 shadow-sm md:p-8">

          <h2 className="text-xl font-black">
            Create New Question
          </h2>

          <form
            onSubmit={handleCreate}
            className="mt-6 space-y-5"
          >

            <div>
              <label className="mb-2 block text-sm font-bold">
                Question
              </label>

              <textarea
                value={question}
                onChange={(event) =>
                  setQuestion(event.target.value)
                }
                rows="3"
                placeholder="Which one is worse? 😂"
                className="w-full rounded-xl border border-gray-200 px-4 py-3 outline-none focus:border-black"
                required
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-bold">
                Option 1
              </label>

              <input
                type="text"
                value={option1}
                onChange={(event) =>
                  setOption1(event.target.value)
                }
                placeholder='🎓 Lecturer says "This one is easy"'
                className="w-full rounded-xl border border-gray-200 px-4 py-3 outline-none focus:border-black"
                required
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-bold">
                Option 2
              </label>

              <input
                type="text"
                value={option2}
                onChange={(event) =>
                  setOption2(event.target.value)
                }
                placeholder='😭 Lecturer says "This won’t be in the exam"'
                className="w-full rounded-xl border border-gray-200 px-4 py-3 outline-none focus:border-black"
                required
              />
            </div>

            <button
              type="submit"
              disabled={creating}
              className="w-full rounded-xl bg-black py-4 font-bold text-white hover:bg-gray-800 disabled:opacity-50"
            >
              {creating
                ? "Creating..."
                : "😂 Create & Activate"}
            </button>

          </form>
        </section>

        {/* Existing questions */}
        <section className="mt-8">

          <div className="mb-5 flex items-center justify-between">
            <h2 className="text-xl font-black">
              Questions
            </h2>

            <button
              onClick={loadQuestions}
              disabled={loading}
              className="rounded-full bg-white px-4 py-2 text-sm font-bold shadow-sm hover:bg-gray-100 disabled:opacity-50"
            >
              {loading
                ? "Loading..."
                : "↻ Refresh"}
            </button>
          </div>

          {loading && (
            <div className="rounded-2xl bg-white p-8 text-center shadow-sm">
              <p className="text-gray-500">
                Loading questions...
              </p>
            </div>
          )}

          {!loading &&
            questions.length === 0 && (
              <div className="rounded-2xl bg-white p-8 text-center shadow-sm">
                <p className="text-gray-500">
                  No daily questions yet.
                </p>
              </div>
            )}

          {!loading &&
            questions.length > 0 && (
              <div className="space-y-5">

                {questions.map((item) => (
                  <article
                    key={item.id}
                    className="rounded-3xl bg-white p-6 shadow-sm"
                  >

                    <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">

                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">

                          {item.is_active ? (
                            <span className="rounded-full bg-green-100 px-3 py-1 text-xs font-bold text-green-700">
                              🟢 Active
                            </span>
                          ) : (
                            <span className="rounded-full bg-gray-100 px-3 py-1 text-xs font-bold text-gray-500">
                              Inactive
                            </span>
                          )}

                          <span className="text-xs text-gray-400">
                            {item.totalVotes} votes
                          </span>

                        </div>

                        <h3 className="mt-3 text-xl font-black">
                          {item.question}
                        </h3>
                      </div>

                      {!item.is_active && (
                        <button
                          onClick={() =>
                            handleActivate(item.id)
                          }
                          className="rounded-full bg-black px-5 py-2 text-sm font-bold text-white hover:bg-gray-800"
                        >
                          Activate
                        </button>
                      )}

                    </div>

                    <div className="mt-5 space-y-4">

                      {item.options.map(
                        (option) => (
                          <div key={option.id}>

                            <div className="flex items-center justify-between gap-4 text-sm font-semibold">

                              <span>
                                {option.option_text}
                              </span>

                              <span>
                                {option.votes}{" "}
                                (
                                {
                                  option.percentage
                                }
                                %)
                              </span>

                            </div>

                            <div className="mt-2 h-3 overflow-hidden rounded-full bg-gray-100">
                              <div
                                className="h-full rounded-full bg-black transition-all"
                                style={{
                                  width: `${option.percentage}%`,
                                }}
                              />
                            </div>

                          </div>
                        )
                      )}

                    </div>

                  </article>
                ))}

              </div>
            )}

        </section>

      </div>
    </main>
  )
}

export default DailyQuestionAdmin

