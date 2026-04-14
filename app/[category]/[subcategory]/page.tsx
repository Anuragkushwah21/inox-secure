import { notFound } from "next/navigation"
import { ProductsClient } from "@/components/ProductsClient"
import { connectDB } from "@/lib/mongodb"
import { Product } from "@/models/Product"
import { Category } from "@/models/Category"
import { Brand } from "@/models/Brand"
import Image from "next/image"

interface SubcategoryPageProps {
  params: {
    category: string
    subcategory: string
  }
  searchParams: any
}

async function getSubcategoryProducts(categorySlug: string, subcategorySlug: string, searchParams: any) {
  await connectDB()

  // Find parent category
  const parentCategory = await Category.findOne({
    slug: { $regex: new RegExp(`^${categorySlug}$`, "i") },
  }).lean()

  if (!parentCategory) return null

  // Find subcategory
  const subcategory = await Category.findOne({
    slug: { $regex: new RegExp(`^${subcategorySlug}$`, "i") },
    parentCategory: parentCategory._id,
  }).lean()

  if (!subcategory) return null

  // Build query
  const query: any = {
    status: "active",
    category: subcategory._id, // ✅ Directly filter by subcategory
  }

  if (searchParams.brand) {
    query.brand = searchParams.brand
  }

  const products = await Product.find(query)
    .populate("category")
    .populate("brand")
    .limit(20)
    .lean()

  return {
    products: JSON.parse(JSON.stringify(products)),
    parentCategory: JSON.parse(JSON.stringify(parentCategory)),
    subcategory: JSON.parse(JSON.stringify(subcategory)),
  }
}

async function getFilters() {
  await connectDB()

  const categories = await Category.find({ isActive: true }).lean()
  const brands = await Brand.find({ isActive: true }).lean()

  return {
    categories: JSON.parse(JSON.stringify(categories)),
    brands: JSON.parse(JSON.stringify(brands)),
  }
}

export default async function SubcategoryPage({ params, searchParams }: SubcategoryPageProps) {
  const data = await getSubcategoryProducts(params.category, params.subcategory, searchParams)

  if (!data) {
    notFound()
  }

  const filters = await getFilters()

  // ✅ Dynamic banner per category
  const getBannerSrc = (category: string) => {
    switch (category.toLowerCase()) {
      case "electronics":
        return {
          desktop: "/electronics.png",
          mobile: "/mobile/electronics.png",
        }
      case "appliances":
        return {
          desktop: "/appliance.png",
          mobile: "/mobile/appliances.png",
        }
      case "it-products":
        return {
          desktop: "/itproduct.png",
          mobile: "/mobile/itproduct.png",
        }
      default:
        return {
          desktop: "/s(3).png",
          mobile: "/mobile/all-product.png",
        }
    }
  }

  const { desktop: bannerSrc, mobile: mobileBannerSrc } = getBannerSrc(data.parentCategory.slug)

  return (
    <div className="min-h-screen bg-yellow-50">

      {/* Banner section */}
      <section className="mx-auto">
        {/* Desktop */}
        <figure className="relative aspect-[4/1] overflow-hidden shadow hidden sm:block">
          <Image
            src={bannerSrc}
            alt={data.parentCategory?.name}
            fill
            className="object-cover"
            priority
          />
        </figure>

        {/* Mobile */}
        <figure className="relative aspect-[3/2] overflow-hidden shadow sm:hidden">
          <Image
            src={mobileBannerSrc}
            alt={data.parentCategory.name}
            fill
            sizes="100vw"
            className="object-cover"
            priority
          />
        </figure>
      </section>

      {/* Product list */}
      <main>
        <div className="container mx-auto py-4">
          <div className="mb-4">
            <h1 className="text-3xl font-bold capitalize">{data.subcategory.name}</h1>
            {data.subcategory.description && (
              <p className="text-gray-600">{data.subcategory.description}</p>
            )}
          </div>

          <ProductsClient
            initialProducts={data.products}
            categories={filters.categories}
            brands={filters.brands}
            currentCategory={data.subcategory.slug} // ✅ subcategory slug
          />
        </div>
      </main>
    </div>
  )
}

export async function generateStaticParams() {
  await connectDB()
  
  // Find all subcategories
  const subcategories = await Category.find({ isActive: true, parentCategory: { $exists: true } }).populate("parentCategory").lean()

  return subcategories.map((subcat) => ({
    category: subcat.parentCategory?.slug,
    subcategory: subcat?.slug,
  }))
}
