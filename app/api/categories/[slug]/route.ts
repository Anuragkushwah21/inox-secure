// /app/api/category/[slug]/route.ts
import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import { Category } from "@/models/Category";

export async function GET(
  req: Request,
  { params }: { params: { slug: string } }
) {
  try {
    await connectDB();

    // 1️⃣ Find category by slug
    const category = await Category.findOne({ slug: params.slug });
    // console.log("Category found:", category);

    if (!category) {
      return NextResponse.json({ error: "Category not found" }, { status: 404 });
    }

    // 2️⃣ Find subcategories of that category
    const subcategories = await Category.find({
      parentCategory: category._id,
    }).select("name slug");
    // console.log("Subcategories:", subcategories);

    return NextResponse.json({
      category: category.name,
      subcategories,
    });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
