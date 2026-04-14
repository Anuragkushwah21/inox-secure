import { type NextRequest, NextResponse } from "next/server"
import { connectDB } from "@/lib/mongodb"
import { KYC } from "@/models/KYC"

export async function GET(request: NextRequest) {
  try {
    await connectDB()

    const { searchParams } = new URL(request.url)
    const merchantId = searchParams.get("merchantId")

    if (!merchantId) {
      return NextResponse.json({ error: "Merchant ID is required" }, { status: 400 })
    }

    const kycData = await KYC.findOne({ merchantId })

    return NextResponse.json(kycData)
  } catch (error) {
    console.error("Error fetching KYC data:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    await connectDB()

    const body = await request.json()
    const { merchantId, storeImage, upiId } = body

    // Validate required fields
    if (!merchantId || !upiId) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 })
    }

    // Check if KYC already exists
    const existingKYC = await KYC.findOne({ merchantId })

    if (existingKYC) {
      // Update existing KYC
      const updatedKYC = await KYC.findOneAndUpdate(
        { merchantId },
        {
          storeImage,
          upiId,
          status: "pending", // Reset status to pending on update
          updatedAt: new Date(),
        },
        { new: true },
      )

      return NextResponse.json(updatedKYC)
    } else {
      // Create new KYC
      const newKYC = new KYC({
        merchantId,
        storeImage,
        upiId,
        status: "pending",
        submittedAt: new Date(),
      })

      const savedKYC = await newKYC.save()
      return NextResponse.json(savedKYC)
    }
  } catch (error) {
    console.error("Error saving KYC data:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
