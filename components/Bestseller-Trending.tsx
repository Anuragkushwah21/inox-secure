"use client"

import Image from "next/image"
import Link from "next/link"
import { useState } from "react"
import { Heart, ShoppingCart } from "lucide-react"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { useCart } from "@/contexts/CartContext"
import { useWishlist } from "@/contexts/WishlistContext"
import { useProductAction } from "@/contexts/ProductActionContext"

interface Product {
  _id: string
  title: string
  slug: string
  description?: string
  images: Array<{
    url: string
    altText?: string
  }>
  variants: Array<{
    _id: string
    price: number
    compareAtPrice?: number
    inventoryQuantity: number
  }>
  bestSeller?: boolean
  trending?: boolean
  featured?: boolean
  isHotDeal?: boolean
}

function ProductCard({ product }: { product: Product }) {
  const { addToCart } = useCart()
  const { addToWishlist, removeFromWishlist, isInWishlist } = useWishlist()
  const { showProductAction } = useProductAction()

  const mainVariant = product.variants[0]
  const isInWishlistState = isInWishlist(product._id)

  const discountPercentage = mainVariant.compareAtPrice
    ? Math.round((1 - mainVariant.price / mainVariant.compareAtPrice) * 100)
    : 0

  const handleAddToCart = () => {
    addToCart({
      productId: product._id,
      variantId: mainVariant._id,
      name: product.title,
      price: mainVariant.price,
      image: product.images[0]?.url || "",
      quantity: 1,
    })
    showProductAction(product, "cart")
  }

  const handleWishlistToggle = () => {
    if (isInWishlistState) {
      removeFromWishlist(product._id)
    } else {
      addToWishlist({
        id: product._id,
        productId: product._id,
        name: product.title,
        price: mainVariant.price,
        compareAtPrice: mainVariant.compareAtPrice,
        image: product.images[0]?.url || "",
        inStock: mainVariant.inventoryQuantity > 0,
      })
      showProductAction(product, "wishlist")
    }
  }

  return (
    <Card className="group overflow-hidden relative hover:shadow-lg transition-all">
      {/* Product Image */}
      <Link href={`/products/${product.slug}`}>
        <div className="relative aspect-square bg-gray-50 flex items-center justify-center overflow-hidden">
          {product.images?.[0] ? (
            <Image
              src={product.images[0].url}
              alt={product.images[0].altText || product.title}
              fill
              className="object-contain transition-transform duration-300 group-hover:scale-105"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center bg-muted">
              <span className="text-muted-foreground">No Image</span>
            </div>
          )}

          {/* Wishlist Button */}
          <Button
            variant="ghost"
            size="icon"
            className={`absolute top-3 right-3 z-20 rounded-full bg-white/70 backdrop-blur-sm shadow-md hover:text-red-500 ${
              isInWishlistState ? "text-red-500" : "text-gray-400"
            }`}
            onClick={(e) => {
              e.preventDefault()
              handleWishlistToggle()
            }}
          >
            <Heart
              className={`h-5 w-5 ${isInWishlistState ? "fill-current" : ""}`}
            />
          </Button>

          {/* Badges */}
          <div className="absolute left-3 top-3 flex flex-col gap-1 z-20">
            {/* {product.bestSeller && (
              <Badge className="bg-blue-600 text-white text-xs">Best Seller</Badge>
            )}
            {product.trending && (
              <Badge className="bg-pink-600 text-white text-xs">Trending</Badge>
            )} */}
            {product.isHotDeal && (
              <Badge className="bg-orange-500 text-white text-xs">Hot Deal</Badge>
            )}
            {discountPercentage > 0 && (
              <Badge className="bg-red-100 text-red-600 text-xs font-semibold shadow-sm">
                {discountPercentage}% OFF
              </Badge>
            )}
          </div>
        </div>
      </Link>

      {/* Info Section */}
      <CardContent className="p-4">
        <Link href={`/products/${product.slug}`}>
          <h3 className="font-semibold text-gray-900 line-clamp-2 mb-2 hover:text-primary transition">
            {product.title}
          </h3>
        </Link>
        {product.description && (
          <p className="text-sm text-muted-foreground line-clamp-2 mb-3">
            {product.description}
          </p>
        )}

        {/* Price */}
        <div className="flex items-center gap-2 mb-4">
          <span className="text-lg font-bold text-gray-900">
            ₹{mainVariant.price.toLocaleString()}
          </span>
          {mainVariant.compareAtPrice && (
            <span className="text-sm text-gray-500 line-through">
              ₹{mainVariant.compareAtPrice.toLocaleString()}
            </span>
          )}
        </div>

        {/* Add to Cart */}
        <Button
          className="w-full rounded-full bg-primary hover:bg-primary/90 text-white text-sm font-medium"
          onClick={(e) => {
            e.preventDefault()
            handleAddToCart()
          }}
        >
          <ShoppingCart className="w-4 h-4 mr-2" />
          Add to Cart
        </Button>
      </CardContent>
    </Card>
  )
}

function ProductSection({
  title,
  products,
  className = "",
}: { title: string; products: Product[]; className?: string }) {
  if (products.length === 0) return null

  return (
    <section className={`py-12 ${className}`}>
      <div className="container mx-auto px-4">
        <h2 className="text-3xl font-bold text-center mb-8">{title}</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {products.map((product) => (
            <ProductCard key={product._id} product={product} />
          ))}
        </div>
      </div>
    </section>
  )
}

async function getProductsByFilter(filter: keyof Product): Promise<Product[]> {
  try {
    const response = await fetch(
      `${process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:3000"}/api/products?limit=8`,
      { cache: "no-store" }
    )
    if (!response.ok) throw new Error("Failed to fetch products")
    const data = await response.json()
    return data.products.filter((p: Product) => p[filter])
  } catch (error) {
    console.error(`Error fetching ${filter} products:`, error)
    return []
  }
}

export default async function BestSellerTrendingPage() {
  const [bestSellers, trendingProducts] = await Promise.all([
    getProductsByFilter("bestSeller"),
    getProductsByFilter("trending"),
  ])

  return (
    <main className="min-h-screen">
      {/* Hero Section */}
      <section className="bg-gradient-to-r from-primary/30 to-secondary/30 py-20">
        <div className="container mx-auto px-4 text-center">
          <h1 className="text-4xl md:text-6xl font-bold mb-6">
            Discover Amazing Products
          </h1>
          <p className="text-xl text-muted-foreground mb-8 max-w-2xl mx-auto">
            Find the best deals on trending products and bestsellers. Shop with
            confidence and discover your next favorite item.
          </p>
        </div>
      </section>

      <ProductSection title="🏆 Best Sellers" products={bestSellers} className="bg-background" />
      <ProductSection title="🔥 Trending Now" products={trendingProducts} className="bg-muted/30" />
    </main>
  )
}
