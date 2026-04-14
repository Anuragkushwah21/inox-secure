"use client"

import type React from "react"

import { useEffect, useState } from "react"
import { useSearchParams } from "next/navigation"
import Link from "next/link"
import Image from "next/image"
import { Search } from "lucide-react"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent } from "@/components/ui/card"

interface SearchResult {
  id: string
  title: string
  slug: string
  handle: string
  description: string
  image: string | null
  price: number
  compareAtPrice: number | null
  category: { name: string; slug: string } | null
  brand: { name: string; slug: string } | null
  productType: string
  vendor: string
  tags: string[]
  isHotDeal: boolean
}

interface SearchResponse {
  products: SearchResult[]
  total: number
  page: number
  totalPages: number
  query: string
}

export default function SearchPage() {
  const searchParams = useSearchParams()
  const initialQuery = searchParams.get("q") || ""

  const [searchQuery, setSearchQuery] = useState(initialQuery)
  const [searchResults, setSearchResults] = useState<SearchResult[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [currentPage, setCurrentPage] = useState(1)
  const [totalPages, setTotalPages] = useState(0)
  const [total, setTotal] = useState(0)

  const performSearch = async (query: string, page = 1) => {
    if (!query.trim()) {
      setSearchResults([])
      setTotal(0)
      setTotalPages(0)
      return
    }

    setIsLoading(true)
    try {
      const response = await fetch(`/api/search?q=${encodeURIComponent(query.trim())}&page=${page}&limit=12`)
      const data: SearchResponse = await response.json()

      if (response.ok) {
        setSearchResults(data.products || [])
        setTotal(data.total || 0)
        setTotalPages(data.totalPages || 0)
        setCurrentPage(data.page || 1)
      } else {
        console.error("Search error:", data)
        setSearchResults([])
        setTotal(0)
        setTotalPages(0)
      }
    } catch (error) {
      console.error("Search request failed:", error)
      setSearchResults([])
      setTotal(0)
      setTotalPages(0)
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    if (initialQuery) {
      performSearch(initialQuery)
    }
  }, [initialQuery])

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    setCurrentPage(1)
    performSearch(searchQuery, 1)

    // Update URL
    const url = new URL(window.location.href)
    url.searchParams.set("q", searchQuery)
    window.history.pushState({}, "", url.toString())
  }

  const handlePageChange = (page: number) => {
    setCurrentPage(page)
    performSearch(searchQuery, page)
    window.scrollTo({ top: 0, behavior: "smooth" })
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container mx-auto px-4 py-8">
        {/* Search Header */}
        <div className="bg-white rounded-lg shadow-sm p-6 mb-8">
          <form onSubmit={handleSearchSubmit} className="flex gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 h-5 w-5" />
              <Input
                placeholder="Search products by name or slug..."
                className="pl-10 py-3 text-lg"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
            <Button type="submit" className="px-8 py-3">
              Search
            </Button>
          </form>
        </div>

        {/* Search Results */}
        {initialQuery && (
          <div className="mb-6">
            <h1 className="text-2xl font-bold text-gray-900 mb-2">Search Results</h1>
            <p className="text-gray-600">
              {isLoading ? "Searching..." : `${total} result${total !== 1 ? "s" : ""} found for "${initialQuery}"`}
            </p>
          </div>
        )}

        {/* Loading State */}
        {isLoading && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {[...Array(8)].map((_, i) => (
              <Card key={i} className="animate-pulse">
                <div className="aspect-square bg-gray-200 rounded-t-lg"></div>
                <CardContent className="p-4">
                  <div className="h-4 bg-gray-200 rounded mb-2"></div>
                  <div className="h-3 bg-gray-200 rounded mb-2"></div>
                  <div className="h-4 bg-gray-200 rounded w-20"></div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        {/* Results Grid */}
        {!isLoading && searchResults.length > 0 && (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 mb-8">
              {searchResults.map((product) => (
                <Card key={product.id} className="group hover:shadow-lg transition-shadow">
                  <Link href={`/products/${product.slug}`}>
                    <div className="aspect-square bg-gray-100 rounded-t-lg overflow-hidden">
                      {product.image ? (
                        <Image
                          src={product.image || "/placeholder.svg"}
                          alt={product.title}
                          width={300}
                          height={300}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-gray-400">No Image</div>
                      )}
                    </div>
                    <CardContent className="p-4">
                      <h3 className="font-semibold text-gray-900 mb-2 line-clamp-2">{product.title}</h3>
                      <p className="text-sm text-gray-600 mb-3 line-clamp-2">{product.description}</p>

                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-2">
                          <span className="text-lg font-bold text-blue-600">${product.price}</span>
                          {product.compareAtPrice && (
                            <span className="text-sm text-gray-400 line-through">${product.compareAtPrice}</span>
                          )}
                        </div>
                        {product.isHotDeal && <Badge className="bg-red-500 text-white">Hot Deal</Badge>}
                      </div>

                      {product.category && <p className="text-xs text-gray-500">{product.category.name}</p>}
                    </CardContent>
                  </Link>
                </Card>
              ))}
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="flex justify-center items-center gap-2">
                <Button variant="outline" onClick={() => handlePageChange(currentPage - 1)} disabled={currentPage <= 1}>
                  Previous
                </Button>

                {[...Array(Math.min(5, totalPages))].map((_, i) => {
                  const page = i + 1
                  return (
                    <Button
                      key={page}
                      variant={currentPage === page ? "default" : "outline"}
                      onClick={() => handlePageChange(page)}
                    >
                      {page}
                    </Button>
                  )
                })}

                <Button
                  variant="outline"
                  onClick={() => handlePageChange(currentPage + 1)}
                  disabled={currentPage >= totalPages}
                >
                  Next
                </Button>
              </div>
            )}
          </>
        )}

        {/* No Results */}
        {!isLoading && searchResults.length === 0 && initialQuery && (
          <div className="text-center py-12">
            <div className="text-gray-400 mb-4">
              <Search className="h-16 w-16 mx-auto" />
            </div>
            <h2 className="text-xl font-semibold text-gray-900 mb-2">No products found</h2>
            <p className="text-gray-600 mb-4">We couldn't find any products matching "{initialQuery}"</p>
            <p className="text-sm text-gray-500">Try adjusting your search terms or browse our categories</p>
          </div>
        )}
      </div>
    </div>
  )
}
