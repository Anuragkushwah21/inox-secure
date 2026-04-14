import { type NextRequest, NextResponse } from "next/server"
import { Product } from "@/models/Product"
import mongoose from "mongoose"

// Connect to MongoDB
async function connectDB() {
  if (mongoose.connections[0].readyState) {
    return
  }

  try {
    await mongoose.connect(process.env.MONGODB_URI!)
  } catch (error) {
    console.error("MongoDB connection error:", error)
    throw error
  }
}

export async function GET(request: NextRequest) {
  try {
    await connectDB()

    const { searchParams } = new URL(request.url)
    const query = searchParams.get("q")
    const limit = Number.parseInt(searchParams.get("limit") || "10")
    const page = Number.parseInt(searchParams.get("page") || "1")

    if (!query || query.trim().length === 0) {
      return NextResponse.json({
        products: [],
        total: 0,
        page,
        totalPages: 0,
      })
    }

    // Create search regex for partial matching
    const searchRegex = new RegExp(query.trim(), "i")

    // Search by title, slug, description, tags, and handle
    const searchFilter = {
      $and: [
        { status: "active" }, // Only search active products
        { isActive: true },
        {
          $or: [
            { title: { $regex: searchRegex } },
            { slug: { $regex: searchRegex } },
            { handle: { $regex: searchRegex } },
            { description: { $regex: searchRegex } },
            { tags: { $in: [searchRegex] } },
            { productType: { $regex: searchRegex } },
            { vendor: { $regex: searchRegex } },
          ],
        },
      ],
    }

    // Get total count for pagination
    const total = await Product.countDocuments(searchFilter)
    const totalPages = Math.ceil(total / limit)
    const skip = (page - 1) * limit

    const products = await Product.find(searchFilter)
      .populate("category", "name slug")
      .populate("brand", "name slug")
      .select("title slug description handle images variants price status productType vendor tags isHotDeal createdAt")
      .sort({
        // Sort by relevance: first by title match, then by creation date
        title: 1,
        createdAt: -1,
      })
      .limit(limit)
      .skip(skip)
      .lean()

    const sortedProducts = products.sort((a, b) => {
      const queryLower = query.trim().toLowerCase()
      const aTitleLower = a.title.toLowerCase()
      const bTitleLower = b.title.toLowerCase()

      // Exact title matches first
      const aExactMatch = aTitleLower === queryLower
      const bExactMatch = bTitleLower === queryLower

      if (aExactMatch && !bExactMatch) return -1
      if (!aExactMatch && bExactMatch) return 1

      // Title starts with query second
      const aStartsWith = aTitleLower.startsWith(queryLower)
      const bStartsWith = bTitleLower.startsWith(queryLower)

      if (aStartsWith && !bStartsWith) return -1
      if (!aStartsWith && bStartsWith) return 1

      // Default to alphabetical
      return aTitleLower.localeCompare(bTitleLower)
    })

    // Format products for response
    const formattedProducts = sortedProducts.map((product) => ({
      id: product._id,
      title: product.title,
      slug: product.slug,
      handle: product.handle,
      description: product.description,
      image: product.images?.[0]?.url || null,
      price: product.variants?.[0]?.price || 0,
      compareAtPrice: product.variants?.[0]?.compareAtPrice || null,
      category: product.category,
      brand: product.brand,
      productType: product.productType,
      vendor: product.vendor,
      tags: product.tags,
      isHotDeal: product.isHotDeal,
    }))

    return NextResponse.json({
      products: formattedProducts,
      total,
      page,
      totalPages,
      query: query.trim(),
    })
  } catch (error) {
    console.error("Search API error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
