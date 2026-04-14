import { type NextRequest, NextResponse } from "next/server"
import {connectDB} from "@/lib/mongodb"
import StoreLocation from "@/models/StoreLocation"

export async function GET() {
  try {
    await connectDB()
    const locations = await StoreLocation.find({}).sort({ createdAt: -1 })
    return NextResponse.json(locations)
  } catch (error) {
    return NextResponse.json({ error: "Failed to fetch locations" }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    await connectDB()
    const body = await request.json()
    const location = await StoreLocation.create(body)
    return NextResponse.json(location, { status: 201 })
  } catch (error) {
    return NextResponse.json({ error: "Failed to create location" }, { status: 500 })
  }
}
