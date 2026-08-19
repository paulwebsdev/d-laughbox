const express = require("express")
const cors = require("cors")
require("dotenv").config()

const { createClient } = require("@supabase/supabase-js")
const webpush = require("web-push")
const requireAdmin = require("./adminAuth")

const app = express()
const PORT = process.env.PORT || 5000

// =====================================================
// SUPABASE
// =====================================================

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SECRET_KEY
)

// =====================================================
// WEB PUSH
// =====================================================

webpush.setVapidDetails(
  process.env.VAPID_SUBJECT,
  process.env.VAPID_PUBLIC_KEY,
  process.env.VAPID_PRIVATE_KEY
)

// =====================================================
// MIDDLEWARE
// =====================================================

app.use(cors())
app.use(express.json())

// =====================================================
// TEST ROUTE
// =====================================================

app.get("/", (req, res) => {
  res.json({
    message: "D LaughBox API is running 😂",
  })
})

// =====================================================
// CATEGORIES
// =====================================================

app.get("/api/categories", async (req, res) => {
  try {
    const { data, error } = await supabase
      .from("categories")
      .select("*")
      .order("name", { ascending: true })

    if (error) {
      throw error
    }

    res.json(data)
  } catch (error) {
    console.error("Categories error:", error)

    res.status(500).json({
      message: "Failed to load categories.",
      error: error.message,
    })
  }
})

// =====================================================
// PUBLIC POSTS
// =====================================================

// Get all published posts
app.get("/api/posts", async (req, res) => {
  try {
    const { data, error } = await supabase
      .from("posts")
      .select(`
        id,
        title,
        slug,
        excerpt,
        content,
        background,
        published,
        views,
        likes,
        created_at,
        categories (
          id,
          name,
          emoji
        )
      `)
      .eq("published", true)
      .order("created_at", { ascending: false })

    if (error) {
      console.error("Public posts error:", error)

      return res.status(500).json({
        message: "Failed to fetch posts.",
        error: error.message,
      })
    }

    res.json(data)
  } catch (error) {
    console.error("Public posts error:", error)

    res.status(500).json({
      message: "Server error.",
    })
  }
})

// Get one published post
app.get("/api/posts/:id", async (req, res) => {
  try {
    const { data, error } = await supabase
      .from("posts")
      .select(`
        id,
        title,
        slug,
        excerpt,
        content,
        background,
        published,
        views,
        likes,
        created_at,
        categories (
          id,
          name,
          emoji
        )
      `)
      .eq("id", req.params.id)
      .eq("published", true)
      .single()

    if (error || !data) {
      return res.status(404).json({
        message: "Post not found.",
      })
    }

    res.json(data)
  } catch (error) {
    console.error("Public single post error:", error)

    res.status(500).json({
      message: "Server error.",
    })
  }
})

// =====================================================
// ADMIN - CREATE POST / DRAFT
// =====================================================

app.post("/api/admin/posts", requireAdmin, async (req, res) => {
  try {
    const {
      title,
      excerpt,
      content,
      category,
      background,
      published,
    } = req.body

    if (!title || !category) {
      return res.status(400).json({
        message: "Title and category are required.",
      })
    }

    if (published === true && !content) {
      return res.status(400).json({
        message: "Content is required when publishing a post.",
      })
    }

    const { data: categoryData, error: categoryError } =
      await supabase
        .from("categories")
        .select("id")
        .eq("name", category)
        .single()

    if (categoryError || !categoryData) {
      return res.status(400).json({
        message: `Category "${category}" not found.`,
      })
    }

    const slug = title
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9\s-]/g, "")
      .replace(/\s+/g, "-")
      .replace(/-+/g, "-")

    const { data, error } = await supabase
      .from("posts")
      .insert({
        title: title.trim(),
        slug,
        excerpt:
          excerpt?.trim() ||
          content?.trim()?.slice(0, 100) ||
          "",
        content: content?.trim() || "",
        category_id: categoryData.id,
        background: background || "funny",
        published: published === true,
      })
      .select(`
        id,
        title,
        slug,
        excerpt,
        content,
        background,
        published,
        views,
        likes,
        created_at,
        categories (
          id,
          name,
          emoji
        )
      `)
      .single()

    if (error) {
      console.error("Create post error:", error)

      return res.status(500).json({
        message: "Failed to create post.",
        error: error.message,
      })
    }

    res.status(201).json({
      message:
        published === true
          ? "Post published successfully."
          : "Draft saved successfully.",
      post: data,
    })
  } catch (error) {
    console.error("Create post error:", error)

    res.status(500).json({
      message: "Server error.",
      error: error.message,
    })
  }
})

// =====================================================
// ADMIN - GET ALL POSTS
// Includes drafts
// =====================================================

app.get("/api/admin/posts", requireAdmin, async (req, res) => {
  try {
    const { data: posts, error: postsError } =
      await supabase
        .from("posts")
        .select(`
          id,
          title,
          slug,
          excerpt,
          content,
          background,
          published,
          views,
          likes,
          created_at,
          categories (
            id,
            name,
            emoji
          )
        `)
        .order("created_at", { ascending: false })

    if (postsError) {
      console.error("Admin posts error:", postsError)

      return res.status(500).json({
        message: "Failed to load admin posts.",
        error: postsError.message,
      })
    }

    const { data: comments, error: commentsError } =
      await supabase
        .from("comments")
        .select("id, post_id")

    if (commentsError) {
      console.error("Comments count error:", commentsError)

      return res.status(500).json({
        message: "Failed to fetch comment counts.",
        error: commentsError.message,
      })
    }

    const postsWithCounts = posts.map((post) => {
      const commentsCount = comments.filter(
        (comment) =>
          String(comment.post_id) === String(post.id)
      ).length

      return {
        ...post,
        likes_count: post.likes || 0,
        comments_count: commentsCount,
      }
    })

    res.json(postsWithCounts)
  } catch (error) {
    console.error("Admin posts error:", error)

    res.status(500).json({
      message: "Server error.",
      error: error.message,
    })
  }
})

// =====================================================
// ADMIN - GET ONE POST
// Includes drafts
// =====================================================

app.get("/api/admin/posts/:id", requireAdmin, async (req, res) => {
  try {
    const { data, error } = await supabase
      .from("posts")
      .select(`
        id,
        title,
        slug,
        excerpt,
        content,
        background,
        published,
        views,
        likes,
        created_at,
        categories (
          id,
          name,
          emoji
        )
      `)
      .eq("id", req.params.id)
      .single()

    if (error || !data) {
      return res.status(404).json({
        message: "Post not found.",
      })
    }

    res.json(data)
  } catch (error) {
    console.error("Admin get post error:", error)

    res.status(500).json({
      message: "Failed to load post.",
      error: error.message,
    })
  }
})

// =====================================================
// ADMIN - UPDATE POST / DRAFT
// =====================================================

app.put("/api/admin/posts/:id", requireAdmin, async (req, res) => {
  try {
    const postId = req.params.id

    const {
      title,
      excerpt,
      content,
      category,
      background,
      published,
    } = req.body

    if (!title || !category) {
      return res.status(400).json({
        message: "Title and category are required.",
      })
    }

    if (published === true && !content) {
      return res.status(400).json({
        message: "Content is required when publishing a post.",
      })
    }

    const { data: categoryData, error: categoryError } =
      await supabase
        .from("categories")
        .select("id")
        .eq("name", category)
        .single()

    if (categoryError || !categoryData) {
      return res.status(400).json({
        message: `Category "${category}" not found.`,
      })
    }

    const slug = title
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9\s-]/g, "")
      .replace(/\s+/g, "-")
      .replace(/-+/g, "-")

    const { data, error } = await supabase
      .from("posts")
      .update({
        title: title.trim(),
        slug,
        excerpt:
          excerpt?.trim() ||
          content?.trim()?.slice(0, 100) ||
          "",
        content: content?.trim() || "",
        category_id: categoryData.id,
        background: background || "funny",
        published: published === true,
      })
      .eq("id", postId)
      .select(`
        id,
        title,
        slug,
        excerpt,
        content,
        background,
        published,
        views,
        likes,
        created_at,
        categories (
          id,
          name,
          emoji
        )
      `)
      .single()

    if (error) {
      console.error("Update post error:", error)

      return res.status(500).json({
        message: "Failed to update post.",
        error: error.message,
      })
    }

    res.json({
      message:
        published === true
          ? "Post published successfully."
          : "Draft saved successfully.",
      post: data,
    })
  } catch (error) {
    console.error("Update post error:", error)

    res.status(500).json({
      message: "Server error.",
      error: error.message,
    })
  }
})

// =====================================================
// ADMIN - DELETE POST
// =====================================================

app.delete("/api/admin/posts/:id", requireAdmin, async (req, res) => {
  try {
    const postId = req.params.id

    const { error: commentsError } = await supabase
      .from("comments")
      .delete()
      .eq("post_id", postId)

    if (commentsError) {
      throw commentsError
    }

    const { error: likesError } = await supabase
      .from("post_likes")
      .delete()
      .eq("post_id", postId)

    if (likesError) {
      throw likesError
    }

    const { data, error } = await supabase
      .from("posts")
      .delete()
      .eq("id", postId)
      .select("id")
      .single()

    if (error) {
      throw error
    }

    res.json({
      message: "Post deleted successfully.",
      id: data.id,
    })
  } catch (error) {
    console.error("Delete post error:", error)

    res.status(500).json({
      message: "Failed to delete post.",
      error: error.message,
    })
  }
})

// =====================================================
// ADMIN STATISTICS
// =====================================================

app.get("/api/admin/stats", requireAdmin, async (req, res) => {
  try {
    const { data: posts, error: postsError } =
      await supabase
        .from("posts")
        .select("id, published, views")

    if (postsError) {
      throw postsError
    }

    const { count: categoryCount, error: categoriesError } =
      await supabase
        .from("categories")
        .select("id", {
          count: "exact",
          head: true,
        })

    if (categoriesError) {
      throw categoriesError
    }

    const { count: commentCount, error: commentsError } =
      await supabase
        .from("comments")
        .select("id", {
          count: "exact",
          head: true,
        })

    if (commentsError) {
      throw commentsError
    }

    const { count: likeCount, error: likesError } =
      await supabase
        .from("post_likes")
        .select("id", {
          count: "exact",
          head: true,
        })

    if (likesError) {
      throw likesError
    }

    const totalPosts = posts.length

    const publishedPosts = posts.filter(
      (post) => post.published === true
    ).length

    const draftPosts = posts.filter(
      (post) => post.published === false
    ).length

    const totalViews = posts.reduce(
      (total, post) => total + (post.views || 0),
      0
    )

    res.json({
      totalPosts,
      publishedPosts,
      draftPosts,
      categories: categoryCount || 0,
      totalViews,
      totalComments: commentCount || 0,
      totalLikes: likeCount || 0,
    })
  } catch (error) {
    console.error("Admin stats error:", error)

    res.status(500).json({
      message: "Failed to load admin statistics.",
      error: error.message,
    })
  }
})

// =====================================================
// VIEWS
// =====================================================

app.post("/api/posts/:id/view", async (req, res) => {
  try {
    const { data: post, error: fetchError } =
      await supabase
        .from("posts")
        .select("views")
        .eq("id", req.params.id)
        .eq("published", true)
        .single()

    if (fetchError || !post) {
      return res.status(404).json({
        message: "Post not found.",
      })
    }

    const newViews = (post.views || 0) + 1

    const { data, error } = await supabase
      .from("posts")
      .update({
        views: newViews,
      })
      .eq("id", req.params.id)
      .select("id, views")
      .single()

    if (error) {
      console.error("View update error:", error)

      return res.status(500).json({
        message: "Failed to update views.",
        error: error.message,
      })
    }

    res.json(data)
  } catch (error) {
    console.error("View error:", error)

    res.status(500).json({
      message: "Server error.",
    })
  }
})

// =====================================================
// COMMENTS
// =====================================================

app.get("/api/posts/:id/comments", async (req, res) => {
  try {
    const { data, error } = await supabase
      .from("comments")
      .select("id, name, comment, created_at")
      .eq("post_id", req.params.id)
      .order("created_at", { ascending: true })

    if (error) {
      console.error("Get comments error:", error)

      return res.status(500).json({
        message: "Failed to fetch comments.",
        error: error.message,
      })
    }

    res.json(data)
  } catch (error) {
    console.error("Get comments error:", error)

    res.status(500).json({
      message: "Server error.",
    })
  }
})

app.post("/api/posts/:id/comments", async (req, res) => {
  try {
    const { name, comment } = req.body

    if (!name || !comment) {
      return res.status(400).json({
        message: "Name and comment are required.",
      })
    }

    const { data, error } = await supabase
      .from("comments")
      .insert({
        post_id: req.params.id,
        name: name.trim(),
        comment: comment.trim(),
      })
      .select("id, name, comment, created_at")
      .single()

    if (error) {
      console.error("Add comment error:", error)

      return res.status(500).json({
        message: "Failed to add comment.",
        error: error.message,
      })
    }

    res.status(201).json(data)
  } catch (error) {
    console.error("Add comment error:", error)

    res.status(500).json({
      message: "Server error.",
    })
  }
})

// =====================================================
// LIKES
// =====================================================

app.get("/api/posts/:id/like-status", async (req, res) => {
  try {
    const { visitorId } = req.query

    if (!visitorId) {
      return res.json({
        liked: false,
      })
    }

    const { data, error } = await supabase
      .from("post_likes")
      .select("id")
      .eq("post_id", req.params.id)
      .eq("visitor_id", visitorId)
      .maybeSingle()

    if (error) {
      console.error("Like status error:", error)

      return res.status(500).json({
        message: "Failed to check like status.",
        error: error.message,
      })
    }

    res.json({
      liked: !!data,
    })
  } catch (error) {
    console.error("Like status error:", error)

    res.status(500).json({
      message: "Server error.",
    })
  }
})

app.post("/api/posts/:id/like", async (req, res) => {
  try {
    const { visitorId } = req.body

    if (!visitorId) {
      return res.status(400).json({
        message: "Visitor ID is required.",
      })
    }

    const { data: existingLike, error: checkError } =
      await supabase
        .from("post_likes")
        .select("id")
        .eq("post_id", req.params.id)
        .eq("visitor_id", visitorId)
        .maybeSingle()

    if (checkError) {
      console.error("Check like error:", checkError)

      return res.status(500).json({
        message: "Failed to check like.",
        error: checkError.message,
      })
    }

    if (existingLike) {
      const { data: post, error: postError } =
        await supabase
          .from("posts")
          .select("id, likes")
          .eq("id", req.params.id)
          .single()

      if (postError || !post) {
        return res.status(404).json({
          message: "Post not found.",
        })
      }

      return res.json({
        id: post.id,
        likes: post.likes || 0,
        liked: true,
        message: "You already liked this story.",
      })
    }

    const { error: insertError } = await supabase
      .from("post_likes")
      .insert({
        post_id: req.params.id,
        visitor_id: visitorId,
      })

    if (insertError) {
      console.error("Insert like error:", insertError)

      return res.status(500).json({
        message: "Failed to save like.",
        error: insertError.message,
      })
    }

    const { data: post, error: fetchError } =
      await supabase
        .from("posts")
        .select("id, likes")
        .eq("id", req.params.id)
        .single()

    if (fetchError || !post) {
      return res.status(404).json({
        message: "Post not found.",
      })
    }

    const newLikes = (post.likes || 0) + 1

    const { data, error } = await supabase
      .from("posts")
      .update({
        likes: newLikes,
      })
      .eq("id", req.params.id)
      .select("id, likes")
      .single()

    if (error) {
      console.error("Update likes error:", error)

      return res.status(500).json({
        message: "Failed to update likes.",
        error: error.message,
      })
    }

    res.json({
      id: data.id,
      likes: data.likes,
      liked: true,
    })
  } catch (error) {
    console.error("Like error:", error)

    res.status(500).json({
      message: "Server error.",
    })
  }
})

// =====================================================
// NOTIFICATIONS - SAVE PUSH SUBSCRIPTION
// =====================================================

app.post("/api/notifications/subscribe", async (req, res) => {
  try {
    const { subscription } = req.body

    if (!subscription || !subscription.endpoint) {
      return res.status(400).json({
        message: "Invalid push subscription.",
      })
    }

    const { error } = await supabase
      .from("push_subscriptions")
      .upsert(
        {
          endpoint: subscription.endpoint,
          subscription,
        },
        {
          onConflict: "endpoint",
        }
      )

    if (error) {
      console.error(
        "Push subscription save error:",
        error
      )

      return res.status(500).json({
        message: "Failed to save notification subscription.",
        error: error.message,
      })
    }

    res.status(201).json({
      message: "Notifications enabled successfully.",
    })
  } catch (error) {
    console.error(
      "Notification subscription error:",
      error
    )

    res.status(500).json({
      message: "Server error.",
      error: error.message,
    })
  }
})

// =====================================================
// ADMIN - SEND NOTIFICATION
// =====================================================

app.post("/api/admin/notifications/send", requireAdmin, async (req, res) => {
  try {
    const { title, message, url = "/" } = req.body

    if (!title || !message) {
      return res.status(400).json({
        message: "Notification title and message are required.",
      })
    }

    const { data: subscriptions, error } = await supabase
      .from("push_subscriptions")
      .select("id, endpoint, subscription")

    if (error) {
      console.error("Subscription fetch error:", error)

      return res.status(500).json({
        message: "Failed to load subscribers.",
        error: error.message,
      })
    }

    if (!subscriptions || subscriptions.length === 0) {
      return res.status(400).json({
        message: "No notification subscribers found.",
      })
    }

    const payload = JSON.stringify({
      title,
      body: message,
      url,
    })

    let sent = 0
    let removed = 0

    for (const subscriber of subscriptions) {
      try {
        await webpush.sendNotification(
          subscriber.subscription,
          payload
        )

        sent++
      } catch (error) {
        console.error(
          `Push failed for subscription ${subscriber.id}:`,
          error.statusCode || error.message
        )

        // Remove expired/invalid subscriptions
        if (
          error.statusCode === 404 ||
          error.statusCode === 410
        ) {
          await supabase
            .from("push_subscriptions")
            .delete()
            .eq("id", subscriber.id)

          removed++
        }
      }
    }

    res.json({
      message: "Notification sending completed.",
      sent,
      removed,
      totalSubscribers: subscriptions.length,
    })
  } catch (error) {
    console.error("Send notification error:", error)

    res.status(500).json({
      message: "Failed to send notification.",
      error: error.message,
    })
  }
})


// =====================================================
// ADMIN - SEND NOTIFICATION
// =====================================================

app.post(
  "/api/admin/notifications/send",
  requireAdmin,
  async (req, res) => {
    try {
      const {
        title,
        message,
        url = "/",
      } = req.body

      if (!title || !message) {
        return res.status(400).json({
          message:
            "Notification title and message are required.",
        })
      }

      // Get all subscribers
      const {
        data: subscriptions,
        error: subscriptionError,
      } = await supabase
        .from("push_subscriptions")
        .select("id, endpoint, subscription")

      if (subscriptionError) {
        console.error(
          "Subscription fetch error:",
          subscriptionError
        )

        return res.status(500).json({
          message: "Failed to load subscribers.",
          error: subscriptionError.message,
        })
      }

      if (
        !subscriptions ||
        subscriptions.length === 0
      ) {
        return res.status(400).json({
          message: "No notification subscribers found.",
        })
      }

      const payload = JSON.stringify({
        title: title.trim(),
        body: message.trim(),
        url: url.trim() || "/",
      })

      let sent = 0
      let removed = 0

      for (const subscriber of subscriptions) {
        try {
          await webpush.sendNotification(
            subscriber.subscription,
            payload
          )

          sent++
        } catch (error) {
          console.error(
            `Push failed for subscriber ${subscriber.id}:`,
            error.statusCode || error.message
          )

          // Remove expired subscriptions
          if (
            error.statusCode === 404 ||
            error.statusCode === 410
          ) {
            await supabase
              .from("push_subscriptions")
              .delete()
              .eq("id", subscriber.id)

            removed++
          }
        }
      }

      res.json({
        message:
          "Notification sending completed.",
        sent,
        removed,
        totalSubscribers:
          subscriptions.length,
      })
    } catch (error) {
      console.error(
        "Send notification error:",
        error
      )

      res.status(500).json({
        message: "Failed to send notification.",
        error: error.message,
      })
    }
  }
)

// =====================================================
// ADMIN - ACTIVATE DAILY QUESTION
// =====================================================

app.put(
  "/api/admin/daily-questions/:id/activate",
  requireAdmin,
  async (req, res) => {
    try {
      const questionId = req.params.id

      // Deactivate all questions
      const { error: deactivateError } =
        await supabase
          .from("daily_questions")
          .update({
            is_active: false,
          })
          .eq("is_active", true)

      if (deactivateError) {
        throw deactivateError
      }

      // Activate selected question
      const {
        data,
        error,
      } = await supabase
        .from("daily_questions")
        .update({
          is_active: true,
        })
        .eq("id", questionId)
        .select("id, question, is_active")
        .single()

      if (error || !data) {
        return res.status(404).json({
          message: "Question not found.",
        })
      }

      res.json({
        message: "Daily question activated.",
        question: data,
      })
    } catch (error) {
      console.error(
        "Activate daily question error:",
        error
      )

      res.status(500).json({
        message:
          "Failed to activate daily question.",
        error: error.message,
      })
    }
  }
)

// =====================================================
// DAILY QUESTION - GET ACTIVE QUESTION
// =====================================================

app.get("/api/daily-question", async (req, res) => {
  try {
    const { visitorId } = req.query

    // Get active question
    const { data: question, error: questionError } =
      await supabase
        .from("daily_questions")
        .select("id, question, is_active")
        .eq("is_active", true)
        .maybeSingle()

    if (questionError) {
      console.error(
        "Daily question fetch error:",
        questionError
      )

      return res.status(500).json({
        message: "Failed to load daily question.",
        error: questionError.message,
      })
    }

    if (!question) {
      return res.json({
        question: null,
      })
    }

    // Get answer options
    const {
      data: options,
      error: optionsError,
    } = await supabase
      .from("daily_question_options")
      .select("id, option_text")
      .eq("question_id", question.id)
      .order("id", { ascending: true })

    if (optionsError) {
      console.error(
        "Daily question options error:",
        optionsError
      )

      return res.status(500).json({
        message: "Failed to load question options.",
        error: optionsError.message,
      })
    }

    // Get votes
    const {
      data: votes,
      error: votesError,
    } = await supabase
      .from("daily_question_votes")
      .select("option_id, visitor_id")
      .eq("question_id", question.id)

    if (votesError) {
      console.error(
        "Daily question votes error:",
        votesError
      )

      return res.status(500).json({
        message: "Failed to load question votes.",
        error: votesError.message,
      })
    }

    const totalVotes = votes.length

    const optionsWithCounts = options.map((option) => {
      const voteCount = votes.filter(
        (vote) =>
          vote.option_id === option.id
      ).length

      return {
        ...option,
        votes: voteCount,
        percentage:
          totalVotes > 0
            ? Math.round(
                (voteCount / totalVotes) * 100
              )
            : 0,
      }
    })

    const hasVoted = visitorId
      ? votes.some(
          (vote) =>
            vote.visitor_id === visitorId
        )
      : false

    res.json({
      question: {
        ...question,
        options: optionsWithCounts,
        totalVotes,
        hasVoted,
      },
    })
  } catch (error) {
    console.error(
      "Daily question error:",
      error
    )

    res.status(500).json({
      message: "Server error.",
      error: error.message,
    })
  }
})

// =====================================================
// DAILY QUESTION - VOTE
// =====================================================

app.post(
  "/api/daily-question/:id/vote",
  async (req, res) => {
    try {
      const questionId = req.params.id
      const {
        optionId,
        visitorId,
      } = req.body

      if (!optionId || !visitorId) {
        return res.status(400).json({
          message:
            "Option ID and visitor ID are required.",
        })
      }

      // Make sure question is active
      const {
        data: question,
        error: questionError,
      } = await supabase
        .from("daily_questions")
        .select("id")
        .eq("id", questionId)
        .eq("is_active", true)
        .single()

      if (questionError || !question) {
        return res.status(404).json({
          message:
            "Daily question not found.",
        })
      }

      // Make sure option belongs to question
      const {
        data: option,
        error: optionError,
      } = await supabase
        .from("daily_question_options")
        .select("id")
        .eq("id", optionId)
        .eq("question_id", questionId)
        .single()

      if (optionError || !option) {
        return res.status(400).json({
          message:
            "Invalid answer option.",
        })
      }

      // Save vote
      const { data, error } =
        await supabase
          .from("daily_question_votes")
          .insert({
            question_id: questionId,
            option_id: optionId,
            visitor_id: visitorId,
          })
          .select("id")
          .single()

      if (error) {
        // Unique constraint = already voted
        if (error.code === "23505") {
          return res.status(409).json({
            message:
              "You have already voted on this question.",
          })
        }

        console.error(
          "Daily question vote error:",
          error
        )

        return res.status(500).json({
          message:
            "Failed to save your vote.",
          error: error.message,
        })
      }

      res.status(201).json({
        message:
          "Vote recorded successfully.",
        voteId: data.id,
      })
    } catch (error) {
      console.error(
        "Daily question vote error:",
        error
      )

      res.status(500).json({
        message: "Server error.",
        error: error.message,
      })
    }
  }
)

// =====================================================
// ADMIN - CREATE DAILY QUESTION
// =====================================================

app.post(
  "/api/admin/daily-questions",
  requireAdmin,
  async (req, res) => {
    try {
      const {
        question,
        options,
        activate = true,
      } = req.body

      if (!question?.trim()) {
        return res.status(400).json({
          message: "Question is required.",
        })
      }

      if (
        !Array.isArray(options) ||
        options.length < 2
      ) {
        return res.status(400).json({
          message:
            "At least two answer options are required.",
        })
      }

      const cleanedOptions = options
        .map((option) =>
          typeof option === "string"
            ? option.trim()
            : ""
        )
        .filter(Boolean)

      if (cleanedOptions.length < 2) {
        return res.status(400).json({
          message:
            "At least two valid answer options are required.",
        })
      }

      // Deactivate current question
      if (activate) {
        const {
          error: deactivateError,
        } = await supabase
          .from("daily_questions")
          .update({
            is_active: false,
          })
          .eq("is_active", true)

        if (deactivateError) {
          throw deactivateError
        }
      }

      // Create question
      const {
        data: newQuestion,
        error: questionError,
      } = await supabase
        .from("daily_questions")
        .insert({
          question: question.trim(),
          is_active: activate,
        })
        .select(
          "id, question, is_active, created_at"
        )
        .single()

      if (questionError) {
        throw questionError
      }

      // Create options
      const optionsToInsert =
        cleanedOptions.map((option) => ({
          question_id: newQuestion.id,
          option_text: option,
        }))

      const {
        data: newOptions,
        error: optionsError,
      } = await supabase
        .from("daily_question_options")
        .insert(optionsToInsert)
        .select("id, option_text")

      if (optionsError) {
        await supabase
          .from("daily_questions")
          .delete()
          .eq("id", newQuestion.id)

        throw optionsError
      }

      res.status(201).json({
        message:
          "Daily question created successfully.",
        question: {
          ...newQuestion,
          options: newOptions,
        },
      })
    } catch (error) {
      console.error(
        "Create daily question error:",
        error
      )

      res.status(500).json({
        message:
          "Failed to create daily question.",
        error: error.message,
      })
    }
  }
)

// =====================================================
// ADMIN - GET DAILY QUESTIONS
// =====================================================

app.get(
  "/api/admin/daily-questions",
  requireAdmin,
  async (req, res) => {
    try {
      const {
        data: questions,
        error: questionsError,
      } = await supabase
        .from("daily_questions")
        .select(
          "id, question, is_active, created_at"
        )
        .order("created_at", {
          ascending: false,
        })

      if (questionsError) {
        throw questionsError
      }

      const questionIds = questions.map(
        (question) => question.id
      )

      let options = []
      let votes = []

      if (questionIds.length > 0) {
        const {
          data: optionData,
          error: optionsError,
        } = await supabase
          .from("daily_question_options")
          .select(
            "id, question_id, option_text"
          )
          .in(
            "question_id",
            questionIds
          )
          .order("id", {
            ascending: true,
          })

        if (optionsError) {
          throw optionsError
        }

        options = optionData || []

        const {
          data: voteData,
          error: votesError,
        } = await supabase
          .from("daily_question_votes")
          .select(
            "question_id, option_id"
          )
          .in(
            "question_id",
            questionIds
          )

        if (votesError) {
          throw votesError
        }

        votes = voteData || []
      }

      const result = questions.map(
        (question) => {
          const questionOptions =
            options.filter(
              (option) =>
                option.question_id ===
                question.id
            )

          const questionVotes =
            votes.filter(
              (vote) =>
                vote.question_id ===
                question.id
            )

          const totalVotes =
            questionVotes.length

          return {
            ...question,
            totalVotes,
            options:
              questionOptions.map(
                (option) => {
                  const voteCount =
                    questionVotes.filter(
                      (vote) =>
                        vote.option_id ===
                        option.id
                    ).length

                  return {
                    ...option,
                    votes: voteCount,
                    percentage:
                      totalVotes > 0
                        ? Math.round(
                            (voteCount /
                              totalVotes) *
                              100
                          )
                        : 0,
                  }
                }
              ),
          }
        }
      )

      res.json(result)
    } catch (error) {
      console.error(
        "Admin daily questions error:",
        error
      )

      res.status(500).json({
        message:
          "Failed to load daily questions.",
        error: error.message,
      })
    }
  }
)

// =====================================================
// ADMIN - ACTIVATE DAILY QUESTION
// =====================================================

app.put(
  "/api/admin/daily-questions/:id/activate",
  requireAdmin,
  async (req, res) => {
    try {
      const questionId = req.params.id

      // Deactivate all
      const {
        error: deactivateError,
      } = await supabase
        .from("daily_questions")
        .update({
          is_active: false,
        })
        .eq("is_active", true)

      if (deactivateError) {
        throw deactivateError
      }

      // Activate selected question
      const {
        data,
        error,
      } = await supabase
        .from("daily_questions")
        .update({
          is_active: true,
        })
        .eq("id", questionId)
        .select(
          "id, question, is_active"
        )
        .single()

      if (error || !data) {
        return res.status(404).json({
          message:
            "Question not found.",
        })
      }

      res.json({
        message:
          "Daily question activated.",
        question: data,
      })
    } catch (error) {
      console.error(
        "Activate daily question error:",
        error
      )

      res.status(500).json({
        message:
          "Failed to activate daily question.",
        error: error.message,
      })
    }
  }
)



// =====================================================
// START SERVER
// =====================================================

app.listen(PORT, () => {
  console.log(
    `D LaughBox server running on http://localhost:${PORT}`
  )
})