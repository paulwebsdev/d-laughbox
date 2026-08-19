const { createClient } = require("@supabase/supabase-js")

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SECRET_KEY
)

async function requireAdmin(req, res, next) {
  try {
    const authHeader = req.headers.authorization

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({
        message: "Authentication required.",
      })
    }

    const token = authHeader.replace("Bearer ", "")

    const {
      data: { user },
      error,
    } = await supabase.auth.getUser(token)

    if (error || !user) {
      return res.status(401).json({
        message: "Invalid or expired session.",
      })
    }

    req.user = user

    next()
  } catch (error) {
    console.error("Admin authentication error:", error)

    res.status(500).json({
      message: "Authentication server error.",
    })
  }
}

module.exports = requireAdmin