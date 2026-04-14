import { type NextRequest, NextResponse } from "next/server"
import { connectDB } from "@/lib/mongodb"
import { CouponCode } from "@/lib/models/CouponCode"
import { Merchant } from "@/lib/models/Merchant"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"

export async function PATCH(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    await connectDB()

    const session: any = await getServerSession(authOptions)
    if (!session || session.user.role !== "agent") {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 })
    }
    const payload = session.user

    const body = await request.json()
    const {
      isActive,
      title,
      description,
      discountType,
      discountValue,
      minOrderAmount,
      maxDiscount,
      usageLimit,
      validFrom,
      validUntil,
      merchantId,
      customerId,
    } = body

    // Find coupon and verify ownership
    const coupon = await CouponCode.findById(params.id).populate("merchantId")
    if (!coupon) {
      return NextResponse.json({ message: "Coupon not found" }, { status: 404 })
    }

    // Check original merchant belongs to agent
    const merchant = await Merchant.findOne({ _id: coupon.merchantId._id, agentId: payload.id })
    if (!merchant) {
      return NextResponse.json({ message: "Unauthorized to modify this coupon" }, { status: 403 })
    }

    // Allow merchant change if provided (must belong to same agent)
    if (merchantId) {
      const newMerchant = await Merchant.findOne({ _id: merchantId, agentId: payload.id })
      if (!newMerchant) {
        return NextResponse.json({ message: "Unauthorized merchant update" }, { status: 403 })
      }
      coupon.merchantId = merchantId
    }

    if (customerId !== undefined) {
      coupon.customerId = customerId || null
    }

    // Only toggle isActive
    if (isActive !== undefined && Object.keys(body).length === 1) {
      coupon.isActive = isActive
    } else {
      if (title !== undefined) coupon.title = title
      if (description !== undefined) coupon.description = description
      if (discountType !== undefined) coupon.discountType = discountType
      if (discountValue !== undefined) coupon.discountValue = Number.parseFloat(discountValue)
      if (minOrderAmount !== undefined) coupon.minOrderAmount = minOrderAmount ? Number.parseFloat(minOrderAmount) : 0
      if (maxDiscount !== undefined) coupon.maxDiscount = maxDiscount ? Number.parseFloat(maxDiscount) : null
      if (usageLimit !== undefined) coupon.usageLimit = usageLimit ? Number.parseInt(usageLimit) : null
      if (validFrom !== undefined) coupon.validFrom = new Date(validFrom)
      if (validUntil !== undefined) coupon.validUntil = new Date(validUntil)
      if (isActive !== undefined) coupon.isActive = isActive
    }

    await coupon.save()

    return NextResponse.json({ message: "Coupon updated successfully", coupon })
  } catch (error) {
    console.error("Update coupon error:", error)
    return NextResponse.json({ message: "Internal server error" }, { status: 500 })
  }
}

export async function DELETE(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    await connectDB()

    const session: any = await getServerSession(authOptions)
    if (!session || session.user.role !== "agent") {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 })
    }
    const payload = session.user

    const coupon = await CouponCode.findById(params.id).populate("merchantId")
    if (!coupon) {
      return NextResponse.json({ message: "Coupon not found" }, { status: 404 })
    }

    const merchant = await Merchant.findOne({ _id: coupon.merchantId._id, agentId: payload.id })
    if (!merchant) {
      return NextResponse.json({ message: "Unauthorized to delete this coupon" }, { status: 403 })
    }

    await CouponCode.findByIdAndDelete(params.id)

    return NextResponse.json({ message: "Coupon deleted successfully" })
  } catch (error) {
    console.error("Delete coupon error:", error)
    return NextResponse.json({ message: "Internal server error" }, { status: 500 })
  }
}
