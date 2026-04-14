// app/api/reviews/admin/route.ts
import { NextResponse } from "next/server"
import {connectDB} from "@/lib/mongodb"
import Review from "@/models/ServiceReview"

export async function GET() {
  await connectDB()
  const reviews = await Review.find().populate("serviceId")
  return NextResponse.json(reviews)
}
