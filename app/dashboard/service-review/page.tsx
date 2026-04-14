"use client"

import { useEffect, useState } from "react"
import { Card, CardHeader, CardContent, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Star, Trash2, ChevronLeft, ChevronRight } from "lucide-react"
import { useToast } from "@/hooks/use-toast"

interface Review {
  _id: string
  reviewerName: string
  reviewText: string
  rating: number
  status: string
  createdAt: string
  serviceId: { _id: string; name: string }
}

export default function ReviewManagement() {
  const [reviews, setReviews] = useState<Review[]>([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState<string>("all")
  const [currentPage, setCurrentPage] = useState(1)
  const [reviewsPerPage] = useState(10)
  const { toast } = useToast()

  useEffect(() => {
    fetchReviews()
  }, [])

  const fetchReviews = async () => {
    try {
      const res = await fetch("/api/service-review")
      if (res.ok) {
        const data = await res.json()
        console.log("[v0] Fetched reviews:", data)
        const validatedReviews = data.map((review: any) => ({
          ...review,
          status: review.status || "pending",
        }))
        setReviews(validatedReviews)
      } else {
        toast({
          title: "Error",
          description: "Failed to fetch reviews",
          variant: "destructive",
        })
      }
    } catch (error) {
      console.error("Failed to fetch reviews:", error)
      toast({
        title: "Error",
        description: "Failed to fetch reviews",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  const handleStatusChange = async (id: string, status: string) => {
    try {
      console.log("[v0] Attempting to update review status:", { id, status })
      const res = await fetch(`/api/service-review/${id}/status`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      })

      console.log("[v0] Status update response:", res.status, res.ok)

      if (res.ok) {
        const updated = await res.json()
        console.log("[v0] Updated review:", updated)

        setReviews((prev) => prev.map((r) => (r._id === id ? { ...r, status: status } : r)))

        toast({
          title: "Success",
          description: `Review ${status} successfully`,
        })
      } else {
        const error = await res.json()
        console.error("[v0] Status update error:", error)
        toast({
          title: "Error",
          description: error.error || "Failed to update review status",
          variant: "destructive",
        })
      }
    } catch (error) {
      console.error("Failed to update review status:", error)
      toast({
        title: "Error",
        description: "Failed to update review status",
        variant: "destructive",
      })
    }
  }

  const handleDeleteReview = async (id: string) => {
    if (!confirm("Are you sure you want to delete this review?")) return

    try {
      const res = await fetch(`/api/service-review/${id}`, {
        method: "DELETE",
      })

      if (res.ok) {
        setReviews((prev) => prev.filter((r) => r._id !== id))
        toast({
          title: "Success",
          description: "Review deleted successfully",
        })
      } else {
        const error = await res.json()
        toast({
          title: "Error",
          description: error.error || "Failed to delete review",
          variant: "destructive",
        })
      }
    } catch (error) {
      console.error("Failed to delete review:", error)
      toast({
        title: "Error",
        description: "Failed to delete review",
        variant: "destructive",
      })
    }
  }

  const filteredReviews = reviews.filter((review) => {
    if (filter === "all") return true
    return review.status === filter
  })

  const indexOfLastReview = currentPage * reviewsPerPage
  const indexOfFirstReview = indexOfLastReview - reviewsPerPage
  const currentReviews = filteredReviews.slice(indexOfFirstReview, indexOfLastReview)
  const totalPages = Math.ceil(filteredReviews.length / reviewsPerPage)

  const handlePageChange = (pageNumber: number) => {
    setCurrentPage(pageNumber)
  }

  const getStatusBadgeVariant = (status: string) => {
    const validStatus = status || "pending"
    switch (validStatus) {
      case "approved":
        return "default"
      case "rejected":
        return "destructive"
      case "pending":
        return "secondary"
      default:
        return "outline"
    }
  }

  if (loading) {
    return (
      <div className="p-6">
        <div className="text-center">Loading reviews...</div>
      </div>
    )
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Review Management</h1>
        <div className="flex gap-2">
          <Button
            variant={filter === "all" ? "default" : "outline"}
            size="sm"
            onClick={() => {
              setFilter("all")
              setCurrentPage(1)
            }}
          >
            All ({reviews.length})
          </Button>
          <Button
            variant={filter === "pending" ? "default" : "outline"}
            size="sm"
            onClick={() => {
              setFilter("pending")
              setCurrentPage(1)
            }}
          >
            Pending ({reviews.filter((r) => r.status === "pending").length})
          </Button>
          <Button
            variant={filter === "approved" ? "default" : "outline"}
            size="sm"
            onClick={() => {
              setFilter("approved")
              setCurrentPage(1)
            }}
          >
            Approved ({reviews.filter((r) => r.status === "approved").length})
          </Button>
          <Button
            variant={filter === "rejected" ? "default" : "outline"}
            size="sm"
            onClick={() => {
              setFilter("rejected")
              setCurrentPage(1)
            }}
          >
            Rejected ({reviews.filter((r) => r.status === "rejected").length})
          </Button>
        </div>
      </div>

      {filteredReviews.length === 0 ? (
        <Card>
          <CardContent className="p-6 text-center text-gray-500">No reviews found for the selected filter.</CardContent>
        </Card>
      ) : (
        <>
          <div className="space-y-4">
            {currentReviews.map((review) => (
              <Card key={review._id}>
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-lg">{review.serviceId?.name || "Unknown Service"}</CardTitle>
                    <div className="flex items-center gap-2">
                      <Badge variant={getStatusBadgeVariant(review.status)}>
                        {(review.status || "pending").charAt(0).toUpperCase() + (review.status || "pending").slice(1)}
                      </Badge>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleDeleteReview(review._id)}
                        className="text-red-500 hover:text-red-700"
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center gap-2">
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

                  {(review.status || "pending") === "pending" && (
                    <div className="flex gap-2 pt-2">
                      <Button onClick={() => handleStatusChange(review._id, "approved")} variant="default" size="sm">
                        Approve
                      </Button>
                      <Button
                        onClick={() => handleStatusChange(review._id, "rejected")}
                        variant="destructive"
                        size="sm"
                      >
                        Reject
                      </Button>
                    </div>
                  )}

                  {(review.status || "pending") !== "pending" && (
                    <div className="flex gap-2 pt-2">
                      <Button onClick={() => handleStatusChange(review._id, "pending")} variant="outline" size="sm">
                        Reset to Pending
                      </Button>
                      {(review.status || "pending") === "rejected" && (
                        <Button onClick={() => handleStatusChange(review._id, "approved")} variant="default" size="sm">
                          Approve
                        </Button>
                      )}
                      {(review.status || "pending") === "approved" && (
                        <Button
                          onClick={() => handleStatusChange(review._id, "rejected")}
                          variant="destructive"
                          size="sm"
                        >
                          Reject
                        </Button>
                      )}
                    </div>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>

          {totalPages > 1 && (
            <div className="flex items-center justify-between">
              <div className="text-sm text-gray-500">
                Showing {indexOfFirstReview + 1} to {Math.min(indexOfLastReview, filteredReviews.length)} of{" "}
                {filteredReviews.length} reviews
              </div>
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handlePageChange(currentPage - 1)}
                  disabled={currentPage === 1}
                >
                  <ChevronLeft className="w-4 h-4" />
                  Previous
                </Button>

                <div className="flex gap-1">
                  {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                    <Button
                      key={page}
                      variant={currentPage === page ? "default" : "outline"}
                      size="sm"
                      onClick={() => handlePageChange(page)}
                      className="w-8 h-8 p-0"
                    >
                      {page}
                    </Button>
                  ))}
                </div>

                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handlePageChange(currentPage + 1)}
                  disabled={currentPage === totalPages}
                >
                  Next
                  <ChevronRight className="w-4 h-4" />
                </Button>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  )
}
