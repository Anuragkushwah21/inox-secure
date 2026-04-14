import Link from "next/link"
import Image from "next/image"
import { Calendar, User, Tag } from "lucide-react"

async function getBlogs() {
  try {
    const baseUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3000"
    const url = `${baseUrl}/api/blogs?limit=3`

    const res = await fetch(url, {
      cache: "no-store",
      headers: { "Content-Type": "application/json" },
    })

    if (!res.ok) throw new Error(`Failed to fetch blogs: ${res.status}`)

    return await res.json()
  } catch (error) {
    console.error("Error loading blogs:", error)
    return { blogs: [] }
  }
}

export default async function HomeBlogs() {
  const { blogs } = await getBlogs()

  if (!blogs || blogs.length === 0) return null

  return (
    <section className="py-16 bg-gray-50">
      <div className="container mx-auto px-4 text-center mb-12">
        <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">Latest Blogs</h2>
        <p className="text-gray-600 max-w-xl mx-auto">
          Stay updated with e-commerce security, latest trends, and useful tips from InoxSecure.
        </p>
      </div>

      <div className="container mx-auto px-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {blogs.map((blog: any) => {
          const blogTags = Array.isArray(blog.tags)
            ? blog.tags
            : typeof blog.tags === "string"
            ? blog.tags.split(",").map((t: string) => t.trim())
            : []

          return (
            <Link
              key={blog._id}
              href={`/blog/${blog.slug}`}
              className="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-lg transition-shadow group"
            >
              <div className="relative h-56">
                <Image
                  src={blog.featured_image || "/placeholder.svg?height=240&width=300&query=blog"}
                  alt={blog.title}
                  fill
                  className="object-cover group-hover:scale-105 transition-transform duration-300"
                />
              </div>
              <div className="p-6 text-left">
                <div className="flex items-center text-xs text-gray-500 mb-2">
                  <Calendar className="h-3 w-3 mr-1" />
                  <span>
                    {new Date(blog.publish_date || blog.created_at).toLocaleDateString("en-US", {
                      year: "numeric",
                      month: "long",
                      day: "numeric",
                    })}
                  </span>
                  <span className="mx-2">•</span>
                  <User className="h-3 w-3 mr-1" />
                  <span>{blog.author}</span>
                </div>
                <h3 className="text-lg font-semibold mb-2 text-gray-900 group-hover:text-amber-700">
                  {blog.title}
                </h3>
                <p className="text-gray-600 text-sm line-clamp-3 mb-4">{blog.excerpt}</p>
                {/* {blogTags.length > 0 && (
                  <div className="flex items-center text-xs text-gray-500">
                    <Tag className="h-3 w-3 mr-1" />
                    <span className="truncate">{blogTags.slice(0, 2).join(", ")}</span>
                  </div>
                )} */}
              </div>
            </Link>
          )
        })}
      </div>
    </section>
  )
}
