import { NextResponse } from "next/server"
import ServiceReview from "@/models/ServiceReview"
import { connectDB } from "@/lib/mongodb"

// GET: Fetch a specific review by ID
export async function GET(req: Request, { params }: { params: { id: string } }) {
  try {
    await connectDB()

    const review = await ServiceReview.findById(params.id).populate("serviceId", "name")

    if (!review) {
      return NextResponse.json({ error: "Review not found" }, { status: 404 })
    }

    return NextResponse.json(review)
  } catch (error) {
    console.error("Failed to fetch review:", error)
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 })
  }
}

// PUT: Update a review
export async function PUT(req: Request, { params }: { params: { id: string } }) {
  try {
    await connectDB()
    const body = await req.json()

    const updatedReview = await ServiceReview.findByIdAndUpdate(params.id, body, {
      new: true,
      runValidators: true,
    }).populate("serviceId", "name")

    if (!updatedReview) {
      return NextResponse.json({ error: "Review not found" }, { status: 404 })
    }

    return NextResponse.json(updatedReview)
  } catch (error) {
    console.error("Failed to update review:", error)
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 })
  }
}

// DELETE: Delete a review
export async function DELETE(req: Request, { params }: { params: { id: string } }) {
  try {
    await connectDB()

    const deletedReview = await ServiceReview.findByIdAndDelete(params.id)

    if (!deletedReview) {
      return NextResponse.json({ error: "Review not found" }, { status: 404 })
    }

    return NextResponse.json({ message: "Review deleted successfully" })
  } catch (error) {
    console.error("Failed to delete review:", error)
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 })
  }
}
