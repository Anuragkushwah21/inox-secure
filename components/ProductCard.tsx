"use client";

import type React from "react";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Heart, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";

import { useCart } from "@/contexts/CartContext";
import { useWishlist } from "@/contexts/WishlistContext";
import { ProductQuickView } from "./ProductQuickView";
import { useProductAction } from "@/contexts/ProductActionContext";
import { Badge } from "@/components/ui/badge";

interface ProductCardProps {
  product: {
    _id: string;
    title: string;
    slug: string;
    images: Array<{ url: string; altText?: string }>;
    variants: Array<{
      _id: string;
      title: string;
      price: number;
      compareAtPrice?: number;
      inventoryQuantity: number;
    }>;
    isHotDeal?: boolean;
  };
}

export function ProductCard({ product }: ProductCardProps) {
  const [isQuickViewOpen, setIsQuickViewOpen] = useState(false);
  const { addToCart } = useCart();
  const { addToWishlist, removeFromWishlist, isInWishlist } = useWishlist();
  const { showProductAction } = useProductAction();
  const [selectedVariant, setSelectedVariant] = useState(product.variants[0]);

  const mainVariant = product.variants[0];
  const isInWishlistState = isInWishlist(product._id);

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    addToCart({
      productId: product._id,
      variantId: mainVariant._id,
      name: product.title,
      price: mainVariant.price,
      image: product.images[0]?.url || "",
      quantity: 1,
    });

    // Show the big product action toast
    showProductAction(
      {
        _id: product._id,
        title: product.title,
        slug: product.slug,
        price: mainVariant.price,
        compareAtPrice: mainVariant.compareAtPrice,
        image: product.images[0]?.url || "",
        quantity: 1,
      },
      "cart"
    );
  };

  const discountPercentage = selectedVariant.compareAtPrice
    ? Math.round(
        (1 - selectedVariant.price / selectedVariant.compareAtPrice) * 100
      )
    : 0;

  const handleWishlistToggle = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    if (isInWishlistState) {
      removeFromWishlist(product._id);
    } else {
      addToWishlist({
        id: product._id,
        productId: product._id,
        name: product.title,
        price: mainVariant.price,
        compareAtPrice: mainVariant.compareAtPrice,
        image: product.images[0]?.url || "",
        inStock: mainVariant.inventoryQuantity > 0,
      });

      // Show the big product action toast for wishlist
      showProductAction(
        {
          _id: product._id,
          title: product.title,
          slug: product.slug,
          price: mainVariant.price,
          compareAtPrice: mainVariant.compareAtPrice,
          image: product.images[0]?.url || "",
        },
        "wishlist"
      );
    }
  };

  return (
    <>
      <div className="group relative bg-white rounded-xl border border-gray-200 hover:shadow-xl transition-shadow duration-300 w-full max-w-lg overflow-hidden">
        {/* Trending Badge */}
        {product.isHotDeal && (
          <Badge className="absolute top-3 left-3 z-10 bg-red-500 text-white px-2 py-1 text-xs rounded-md shadow-md">
            Trending
          </Badge>
        )}

        {/* Product Image */}
        <Link href={`/products/${product.slug}`}>
          <div className="aspect-square relative overflow-hidden bg-gray-50 flex items-center justify-center">
            {/* Wishlist (top-right over image) */}
            <Button
              variant="ghost"
              size="icon"
              className={`absolute top-3 right-3 z-20 ${
                isInWishlistState ? "text-red-500" : "text-gray-400"
              } hover:text-red-500 bg-white/70 rounded-full backdrop-blur-sm shadow-md`}
              onClick={handleWishlistToggle}
            >
              <Heart
                className={`h-5 w-5 ${isInWishlistState ? "fill-current" : ""}`}
              />
            </Button>

            {/* Discount Badge (top-left over image) */}
            {mainVariant.compareAtPrice && (
              <span className="absolute top-3 left-3 z-20 bg-red-100 text-red-600 text-xs font-semibold px-2 py-0.5 rounded-md shadow-sm">
                {discountPercentage}% OFF
              </span>
            )}

            <Image
              src={product.images[0]?.url || "/placeholder.svg"}
              alt={product.images[0]?.altText || product.title}
              fill
              className="object-contain group-hover:scale-105 transition-transform duration-300"
            />
          </div>
        </Link>

        {/* Product Info */}
        <div className="p-5">
          {/* Title */}
          <Link href={`/products/${product.slug}`}>
            <h3 className="font-medium text-gray-900 mb-3 line-clamp-2 hover:text-[#0042ad] transition-colors">
              {product.title}
            </h3>
          </Link>

          {/* Price Section */}
          <div className="flex items-center space-x-3 mb-4">
            {/* Main Price */}
            <span className="text-lg font-bold text-gray-900">
              ₹{mainVariant.price.toLocaleString()}
            </span>

            {/* Compare At (strike-through only, % moved above image) */}
            {mainVariant.compareAtPrice && (
              <span className="text-sm text-gray-500 line-through">
                ₹{mainVariant.compareAtPrice.toLocaleString()}
              </span>
            )}
          </div>

          {/* Actions */}
          <div className="flex items-center justify-start">
            {/* Add to Cart (left aligned) */}
            <Button
              className="bg-[#0042adef] hover:bg-[#0042ad] text-white rounded-full px-5 py-2 text-sm font-medium shadow-md"
              onClick={handleAddToCart}
            >
              Add to Cart
            </Button>
          </div>
        </div>
      </div>

      <ProductQuickView
        product={product}
        isOpen={isQuickViewOpen}
        onClose={() => setIsQuickViewOpen(false)}
      />
    </>
  );
}
