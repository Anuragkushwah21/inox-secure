import { NextResponse } from "next/server"
import { connectDB } from "@/lib/mongodb"
import Location from "@/models/Location" // adjust path to your model

// GET single location by ID
export async function GET(req: Request, { params }: { params: { id: string } }) {
  await connectDB()

  try {
    const location = await Location.findById(params.id)

    if (!location) {
      return NextResponse.json({ message: "Location not found" }, { status: 404 })
    }

    return NextResponse.json(location, { status: 200 })
  } catch (error) {
    return NextResponse.json({ message: "Error fetching location", error }, { status: 500 })
  }
}

// UPDATE single location by ID
export async function PUT(req: Request, { params }: { params: { id: string } }) {
  await connectDB()

  try {
    const body = await req.json()
    const updatedLocation = await Location.findByIdAndUpdate(params.id, body, {
      new: true,
      runValidators: true,
    })

    if (!updatedLocation) {
      return NextResponse.json({ message: "Location not found" }, { status: 404 })
    }

    return NextResponse.json(updatedLocation, { status: 200 })
  } catch (error) {
    return NextResponse.json({ message: "Error updating location", error }, { status: 500 })
  }
}

// DELETE single location by ID
export async function DELETE(req: Request, { params }: { params: { id: string } }) {
  await connectDB()

  try {
    const deletedLocation = await Location.findByIdAndDelete(params.id)

    if (!deletedLocation) {
      return NextResponse.json({ message: "Location not found" }, { status: 404 })
    }

    return NextResponse.json({ message: "Location deleted successfully" }, { status: 200 })
  } catch (error) {
    return NextResponse.json({ message: "Error deleting location", error }, { status: 500 })
  }
}
