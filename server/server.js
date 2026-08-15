const express = require("express")
const cors = require("cors")
require("dotenv").config()

const app = express()
const PORT = process.env.PORT || 5000

app.use(cors())
app.use(express.json())

// Temporary posts
let posts = [
  {
    id: "the-student-who-never-reads",
    title: "The Student Who Never Reads",
    excerpt:
      "Sometimes you just have to pray before entering the exam hall...",
    content:
      "Sometimes you just have to pray before entering the exam hall. 😂",
    category: "Jokes",
    background: "funny",
  },
  {
    id: "she-asked-me-one-simple-question",
    title: "She Asked Me One Simple Question",
    excerpt:
      "I thought it was an ordinary question. I was completely wrong.",
    content:
      "I thought it was an ordinary question. I was completely wrong. 😂",
    category: "Relationship",
    background: "love",
  },
]

// Test route
app.get("/", (req, res) => {
  res.json({
    message: "D LaughBox API is running 😂",
  })
})

// Get all posts
app.get("/api/posts", (req, res) => {
  res.json(posts)
})

// Get one post
app.get("/api/posts/:id", (req, res) => {
  const post = posts.find((item) => item.id === req.params.id)

  if (!post) {
    return res.status(404).json({
      message: "Post not found",
    })
  }

  res.json(post)
})

// Create a post
app.post("/api/posts", (req, res) => {
  const { title, excerpt, content, category, background } = req.body

  if (!title || !content || !category) {
    return res.status(400).json({
      message: "Title, content and category are required.",
    })
  }

  const id = title
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")

  const newPost = {
    id,
    title,
    excerpt: excerpt || content.slice(0, 100),
    content,
    category,
    background: background || "funny",
  }

  posts.push(newPost)

  res.status(201).json(newPost)
})

// Start server
app.listen(PORT, () => {
  console.log(`D LaughBox server running on http://localhost:${PORT}`)
})