"use client"

import type React from "react"
import Image from "next/image"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Input } from "@/components/ui/input"
import { Star, Clock, Shield, Award } from "lucide-react"
import { useState, useEffect } from "react"
import { useToast } from "@/hooks/use-toast"

// ⬇️ if you are using next-auth
import { useSession } from "next-auth/react"

interface Service {
  _id: string
  name: string
  category: {
    name: string
  }
  description: string
  startingPrice: number
  duration?: string
  image?: string
  rating: number
  reviews: number
  verified: boolean
  popular: boolean
  tags: string[]
}

interface Review {
  _id: string
  reviewerName: string
  reviewText: string
  rating: number
  status: string
  createdAt: string
}

interface ServiceDetailProps {
  service: Service
}

export default function ServiceDetail({ service }: ServiceDetailProps) {
  const [rating, setRating] = useState(0)
  const [hoveredRating, setHoveredRating] = useState(0)
  const [reviewText, setReviewText] = useState("")
  const [reviewerName, setReviewerName] = useState("")
  const [reviews, setReviews] = useState<Review[]>([])
  const [isSubmitting, setIsSubmitting] = useState(false)
  const { toast } = useToast()

  // ✅ get session to check if logged in
  const { data: session } = useSession()

  useEffect(() => {
    const fetchReviews = async () => {
      try {
        const response = await fetch(`/api/service-review/${service._id}`)
        if (response.ok) {
          const reviewsData = await response.json()
          console.log(reviewsData)
          const approvedReviews = reviewsData.filter((review: Review) => review.status === "approved")
          console.log(approvedReviews)
          setReviews(approvedReviews)
        }
      } catch (error) {
        console.error("Failed to fetch reviews:", error)
      }
    }

    fetchReviews()
  }, [service._id])

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSubmitting(true)

    try {
      const res = await fetch("/api/service-review", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          serviceId: service._id,
          reviewerName,
          rating,
          reviewText,
        }),
      })

      const data = await res.json()

      if (!res.ok) {
        console.error("Error submitting review:", data.error)
        toast({
          title: "Error",
          description: data.error || "Something went wrong!",
          variant: "destructive",
        })
        return
      }

      console.log("Review submitted:", data)
      toast({
        title: "Success 🎉",
        description: "Review submitted successfully! It will be visible after admin approval.",
      })

      // Reset form
      setRating(0)
      setReviewText("")
      setReviewerName("")
    } catch (error) {
      console.error("Request failed:", error)
      toast({
        title: "Error",
        description: "Failed to submit review",
        variant: "destructive",
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="space-y-6">
      <div className="relative h-64 md:h-80 rounded-lg overflow-hidden">
        <Image
          src={service.image || "/placeholder.svg?height=400&width=600"}
          alt={service.name}
          fill
          className="object-cover"
        />
        {service.verified && (
          <Badge className="absolute top-4 left-4 bg-green-500">
            <Shield className="w-4 h-4 mr-1" />
            Verified
          </Badge>
        )}
        {service.popular && <Badge className="absolute top-4 right-4 bg-blue-500">Popular</Badge>}
      </div>

      <div>
        <div className="flex items-center gap-2 mb-2">
          <Badge variant="outline">{service.category.name}</Badge>
          {service.verified && <Award className="w-5 h-5 text-green-500" />}
        </div>
        <h1 className="text-3xl font-bold mb-4">{service.name}</h1>

        <div className="flex items-center gap-4 mb-4">
          {service.duration && (
            <>
              <span className="text-gray-300">•</span>
              <div className="flex items-center gap-1">
                <Clock className="w-5 h-5 text-gray-400" />
                <span>{service.duration}</span>
              </div>
            </>
          )}
        </div>

        <div className="flex flex-wrap gap-2 mb-6">
          {service.tags.map((tag, index) => (
            <Badge key={index} variant="secondary">
              {tag}
            </Badge>
          ))}
        </div>
      </div>

      <Card>
        <CardContent className="p-6">
          <h2 className="text-xl font-semibold mb-4">Service Description</h2>
          <p className="text-gray-700 leading-relaxed">{service.description}</p>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-6">
          <h2 className="text-xl font-semibold mb-4">What's Included</h2>
          <ul className="space-y-2">
            <li className="flex items-center gap-2">
              <div className="w-2 h-2 bg-green-500 rounded-full"></div>
              Professional service delivery
            </li>
            <li className="flex items-center gap-2">
              <div className="w-2 h-2 bg-green-500 rounded-full"></div>
              Quality assurance guarantee
            </li>
            <li className="flex items-center gap-2">
              <div className="w-2 h-2 bg-green-500 rounded-full"></div>
              Customer support
            </li>
            <li className="flex items-center gap-2">
              <div className="w-2 h-2 bg-green-500 rounded-full"></div>
              Flexible scheduling
            </li>
          </ul>
        </CardContent>
      </Card>

      {reviews.length > 0 && (
        <Card>
          <CardContent className="p-6">
            <h2 className="text-xl font-semibold mb-4">Customer Reviews</h2>
            <div className="space-y-4">
              {reviews.map((review) => (
                <div key={review._id} className="border-b pb-4 last:border-b-0">
                  <div className="flex items-center gap-2 mb-2">
                    <span className="font-medium">{review.reviewerName}</span>
                    <div className="flex items-center">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <Star
                          key={star}
                          className={`w-4 h-4 ${
                            star <= review.rating ? "fill-yellow-400 text-yellow-400" : "text-gray-300"
                          }`}
                        />
                      ))}
                    </div>
                    <span className="text-sm text-gray-500">{new Date(review.createdAt).toLocaleDateString()}</span>
                  </div>
                  <p className="text-gray-700">{review.reviewText}</p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* ✅ Show review form only if user is logged in */}
      {session ? (
        <Card>
          <CardContent className="p-6">
            <h2 className="text-xl font-semibold mb-4">Write a Review</h2>
            <form onSubmit={handleSubmitReview} className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-2">Your Name</label>
                <Input
                  type="text"
                  placeholder="Enter your name"
                  value={reviewerName}
                  onChange={(e) => setReviewerName(e.target.value)}
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Rating</label>
                <div className="flex items-center gap-1">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      className="p-1 hover:scale-110 transition-transform"
                      onMouseEnter={() => setHoveredRating(star)}
                      onMouseLeave={() => setHoveredRating(0)}
                      onClick={() => setRating(star)}
                    >
                      <Star
                        className={`w-6 h-6 ${
                          star <= (hoveredRating || rating) ? "fill-yellow-400 text-yellow-400" : "text-gray-300"
                        }`}
                      />
                    </button>
                  ))}
                  <span className="ml-2 text-sm text-gray-600">
                    {rating > 0 && `${rating} star${rating > 1 ? "s" : ""}`}
                  </span>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Your Review</label>
                <Textarea
                  placeholder="Share your experience with this service..."
                  value={reviewText}
                  onChange={(e) => setReviewText(e.target.value)}
                  rows={4}
                  required
                />
              </div>

              <Button
                type="submit"
                className="w-full"
                disabled={!rating || !reviewText.trim() || !reviewerName.trim() || isSubmitting}
              >
                {isSubmitting ? "Submitting..." : "Submit Review"}
              </Button>
            </form>
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardContent className="p-6 text-center text-gray-600">
            <p>You need to login to write a review.</p>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
