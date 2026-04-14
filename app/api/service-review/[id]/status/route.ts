import { NextResponse } from "next/server"
import ServiceReview from "@/models/ServiceReview"
import { connectDB } from "@/lib/mongodb"

// PUT: Update review status (approve/reject)
export async function PUT(req: Request, { params }: { params: { id: string } }) {
  try {
    await connectDB()
    const body = await req.json()
    const { status } = body

    console.log("[v0] Backend: Updating review status", { id: params.id, status })

    if (!status || !["pending", "approved", "rejected"].includes(status)) {
      return NextResponse.json(
        {
          error: "Invalid status. Must be 'pending', 'approved', or 'rejected'",
        },
        { status: 400 },
      )
    }

    const updatedReview = await ServiceReview.findByIdAndUpdate(
      params.id,
      { status },
      { new: true, runValidators: true },
    ).populate("serviceId", "name")

    if (!updatedReview) {
      console.log("[v0] Backend: Review not found", params.id)
      return NextResponse.json({ error: "Review not found" }, { status: 404 })
    }

    console.log("[v0] Backend: Successfully updated review", updatedReview)
    return NextResponse.json(updatedReview)
  } catch (error) {
    console.error("[v0] Backend: Failed to update review status:", error)
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 })
  }
}
