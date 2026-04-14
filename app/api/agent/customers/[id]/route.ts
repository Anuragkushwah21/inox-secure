import { type NextRequest, NextResponse } from "next/server"
import {connectDB} from "@/lib/mongodb"
import Customer from "@/models/Customer"
import mongoose from "mongoose"

// GET - Fetch a specific customer
export async function GET(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    await connectDB()

    if (!mongoose.Types.ObjectId.isValid(params.id)) {
      return NextResponse.json({ error: "Invalid customer ID" }, { status: 400 })
    }

    const customer = await Customer.findById(params.id)

    if (!customer) {
      return NextResponse.json({ error: "Customer not found" }, { status: 404 })
    }

    return NextResponse.json(customer)
  } catch (error) {
    return NextResponse.json({ error: "Failed to fetch customer" }, { status: 500 })
  }
}

// PUT - Update a customer
export async function PUT(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const body = await request.json()
    const { name, email, mobile, address } = body

    // Validate required fields
    if (!name || !email || !mobile || !address) {
      return NextResponse.json({ error: "All fields are required" }, { status: 400 })
    }

    await connectDB()

    if (!mongoose.Types.ObjectId.isValid(params.id)) {
      return NextResponse.json({ error: "Invalid customer ID" }, { status: 400 })
    }

    // Check if email already exists for another customer
    const existingCustomer = await Customer.findOne({
      email,
      _id: { $ne: params.id },
    })
    if (existingCustomer) {
      return NextResponse.json({ error: "Customer with this email already exists" }, { status: 409 })
    }

    // Update customer
    const updatedCustomer = await Customer.findByIdAndUpdate(
      params.id,
      { name, email, mobile, address },
      { new: true, runValidators: true },
    )

    if (!updatedCustomer) {
      return NextResponse.json({ error: "Customer not found" }, { status: 404 })
    }

    return NextResponse.json(updatedCustomer)
  } catch (error) {
    return NextResponse.json({ error: "Failed to update customer" }, { status: 500 })
  }
}

// DELETE - Delete a customer
export async function DELETE(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    await connectDB()

    if (!mongoose.Types.ObjectId.isValid(params.id)) {
      return NextResponse.json({ error: "Invalid customer ID" }, { status: 400 })
    }

    const deletedCustomer = await Customer.findByIdAndDelete(params.id)

    if (!deletedCustomer) {
      return NextResponse.json({ error: "Customer not found" }, { status: 404 })
    }

    return NextResponse.json({ message: "Customer deleted successfully" })
  } catch (error) {
    return NextResponse.json({ error: "Failed to delete customer" }, { status: 500 })
  }
}
