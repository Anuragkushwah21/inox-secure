import { type NextRequest, NextResponse } from "next/server"
import {connectDB} from "@/lib/mongodb"
import Customer from "@/models/Customer"

// GET - Fetch all customers
export async function GET() {
  try {
    await connectDB()
    const customers = await Customer.find({}).sort({ createdAt: -1 }).lean()
    return NextResponse.json(customers)
  } catch (error) {
    return NextResponse.json({ error: "Failed to fetch customers" }, { status: 500 })
  }
}

// POST - Create a new customer
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { name, email, mobile, address } = body

    // Validate required fields
    if (!name || !email || !mobile || !address) {
      return NextResponse.json({ error: "All fields are required" }, { status: 400 })
    }

    await connectDB()

    // Check if email already exists
    const existingCustomer = await Customer.findOne({ email })
    if (existingCustomer) {
      return NextResponse.json({ error: "Customer with this email already exists" }, { status: 409 })
    }

    // Create new customer
    const newCustomer = new Customer({
      name,
      email,
      mobile,
      address,
    })

    await newCustomer.save()

    return NextResponse.json(newCustomer, { status: 201 })
  } catch (error) {
    return NextResponse.json({ error: "Failed to create customer" }, { status: 500 })
  }
}
