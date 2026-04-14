import { NextResponse } from "next/server"
import ServiceReview from "@/models/ServiceReview"
import { connectDB } from "@/lib/mongodb"

// POST: Create a new review
export async function POST(req: Request) {
  try {
    await connectDB()
    const body = await req.json()
    const { serviceId, reviewerName, rating, reviewText } = body

    console.log("[v0] Received review data:", body) // Debug log

    if (!serviceId || !reviewerName || !rating || !reviewText) {
      return NextResponse.json({ error: "All fields are required" }, { status: 400 })
    }

    if (rating < 1 || rating > 5) {
      return NextResponse.json({ error: "Rating must be between 1 and 5" }, { status: 400 })
    }

    const newReview = new ServiceReview({
      serviceId,
      reviewerName,
      rating,
      reviewText,
      status: "pending", // Explicitly set default status
    })

    await newReview.save()

    return NextResponse.json(
      {
        message: "Review submitted successfully",
        review: newReview,
      },
      { status: 201 },
    )
  } catch (error) {
    console.error("[v0] Review submission failed:", error)
    return NextResponse.json(
      {
        error: "Internal Server Error",
        details: error.message,
      },
      { status: 500 },
    )
  }
}

// GET: Fetch all reviews (for admin)
export async function GET() {
  try {
    await connectDB()

    await ServiceReview.updateMany({ status: { $exists: false } }, { $set: { status: "pending" } })

    const reviews = await ServiceReview.find({}).populate("serviceId", "name").sort({ createdAt: -1 })
    // console.log(reviews) 
    const reviewsWithStatus = reviews.map((review) => ({
      ...review.toObject(),
      status: review.status || "pending",
    }))

    console.log("[v0] Fetched reviews with status:", reviewsWithStatus.length)
    return NextResponse.json(reviewsWithStatus)
  } catch (error) {
    console.error("Failed to fetch reviews:", error)
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 })
  }
}
