import { NextResponse } from "next/server"
import { connectDB } from "@/lib/mongodb"
import { State } from "@/models/Location"

// GET states by country ID
export async function GET(req: Request, { params }: { params: { countryId: string } }) {
  await connectDB()

  try {
    const states = await State.find({ country: params.countryId }).populate("country", "name code").sort({ name: 1 })

    return NextResponse.json(states, { status: 200 })
  } catch (error) {
    console.error("Error fetching states:", error)
    return NextResponse.json({ message: "Error fetching states", error }, { status: 500 })
  }
}
