import { useEffect, useState } from "react"
import API_URL from "../api"

function getVisitorId() {
  let visitorId = localStorage.getItem(
    "d_laughbox_visitor_id"
  )

  if (!visitorId) {
    visitorId = crypto.randomUUID()

    localStorage.setItem(
      "d_laughbox_visitor_id",
      visitorId
    )
  }

  return visitorId
}

function DailyQuestion() {
  const [question, setQuestion] = useState(null)
  const [selectedOption, setSelectedOption] = useState("")
  const [loading, setLoading] = useState(true)
  const [voting, setVoting] = useState(false)
  const [error, setError] = useState("")

  const loadQuestion = async () => {
    try {
      setLoading(true)
      setError("")

      const visitorId = getVisitorId()

      const response = await fetch(
        `${API_URL}/api/daily-question?visitorId=${encodeURIComponent(
          visitorId
        )}`
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(
          data.message || "Failed to load daily question."
        )
      }

      setQuestion(data.question || null)
    } catch (error) {
      console.error(
        "Daily question error:",
        error
      )

      setError(
        "Unable to load today's question."
      )
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadQuestion()
  }, [])

  const handleVote = async () => {
    if (
      !selectedOption ||
      voting ||
      !question ||
      question.hasVoted
    ) {
      return
    }

    setVoting(true)
    setError("")

    try {
      const visitorId = getVisitorId()

      const response = await fetch(
        `${API_URL}/api/daily-question/${question.id}/vote`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            optionId: Number(selectedOption),
            visitorId,
          }),
        }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(
          data.message || "Failed to record vote."
        )
      }

      // Reload to get updated percentages
      await loadQuestion()
    } catch (error) {
      console.error(
        "Daily question vote error:",
        error
      )

      setError(
        error.message ||
          "Could not record your vote."
      )
    } finally {
      setVoting(false)
    }
  }

  if (loading) {
    return (
      <section className="mx-auto max-w-4xl px-6 py-10">
        <div className="rounded-3xl bg-white p-8 text-center shadow-sm">
          <p className="text-gray-500">
            Loading today's question...
          </p>
        </div>
      </section>
    )
  }

  if (error && !question) {
    return (
      <section className="mx-auto max-w-4xl px-6 py-10">
        <div className="rounded-3xl bg-white p-8 text-center shadow-sm">
          <p className="text-sm text-gray-500">
            {error}
          </p>
        </div>
      </section>
    )
  }

  if (!question) {
    return null
  }

  const hasVoted = question.hasVoted

  return (
    <section className="mx-auto max-w-4xl px-6 py-10">

      <div className="overflow-hidden rounded-3xl bg-black p-6 text-white shadow-lg sm:p-8">

        {/* Heading */}
        <div className="text-center">

          <p className="text-sm font-bold uppercase tracking-widest text-gray-300">
            D LaughBox
          </p>

          <h2 className="mt-2 text-3xl font-black sm:text-4xl">
            😂 Question of the Day
          </h2>

          <p className="mx-auto mt-4 max-w-2xl text-lg font-semibold text-gray-200">
            {question.question}
          </p>

        </div>

        {/* Options */}
        <div className="mx-auto mt-8 max-w-2xl space-y-3">

          {question.options.map((option) => {

            const selected =
              String(selectedOption) ===
              String(option.id)

            return (
              <button
                key={option.id}
                type="button"
                disabled={hasVoted || voting}
                onClick={() =>
                  setSelectedOption(
                    String(option.id)
                  )
                }
                className={`w-full rounded-2xl border-2 p-4 text-left font-bold transition ${
                  selected
                    ? "border-white bg-white text-black"
                    : "border-white/20 bg-white/10 hover:border-white/50 hover:bg-white/15"
                } disabled:cursor-default`}
              >
                {!hasVoted ? (
                  option.option_text
                ) : (
                  <div>

                    <div className="flex items-center justify-between gap-4">
                      <span>
                        {option.option_text}
                      </span>

                      <span>
                        {option.percentage}%
                      </span>
                    </div>

                    <div className="mt-3 h-2 overflow-hidden rounded-full bg-white/20">
                      <div
                        className="h-full rounded-full bg-white transition-all"
                        style={{
                          width: `${option.percentage}%`,
                        }}
                      />
                    </div>

                  </div>
                )}

              </button>
            )
          })}

        </div>

        {/* Vote button */}
        {!hasVoted && (
          <div className="mt-6 text-center">

            <button
              type="button"
              onClick={handleVote}
              disabled={!selectedOption || voting}
              className="rounded-full bg-white px-8 py-3 font-black text-black transition hover:bg-gray-200 disabled:cursor-not-allowed disabled:opacity-40"
            >
              {voting
                ? "Voting..."
                : "Vote 😂"}
            </button>

          </div>
        )}

        {/* Results */}
        {hasVoted && (
          <div className="mt-6 text-center">

            <p className="font-bold text-white">
              Thanks for voting! 😂
            </p>

            <p className="mt-2 text-sm text-gray-300">
              {question.totalVotes}{" "}
              {question.totalVotes === 1
                ? "person"
                : "people"}{" "}
              voted
            </p>

          </div>
        )}

        {/* Error */}
        {error && (
          <p className="mt-4 text-center text-sm font-semibold text-red-300">
            {error}
          </p>
        )}

      </div>

    </section>
  )
}

export default DailyQuestion


