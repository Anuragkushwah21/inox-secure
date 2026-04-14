"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { useSession } from "next-auth/react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Upload, CheckCircle, AlertCircle, Store, CreditCard } from "lucide-react"
import { useToast } from "@/hooks/use-toast"

interface KYCData {
  merchantId: string
  storeImage: string
  upiId: string
  status: "pending" | "approved" | "rejected"
  createdAt: Date
}

export default function KYCPage() {
  const { data: session } = useSession()
  const { toast } = useToast()
  const [kycData, setKycData] = useState<KYCData | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [showAlert, setShowAlert] = useState(true)
  const [formData, setFormData] = useState({
    storeImage: "",
    upiId: "",
  })

  useEffect(() => {
    if (session?.user?.id) {
      fetchKYCData()
    }
  }, [session])

  useEffect(() => {
    // Show alert notification on every refresh
    const timer = setTimeout(() => {
      setShowAlert(false)
    }, 5000)
    return () => clearTimeout(timer)
  }, [])

  const fetchKYCData = async () => {
    try {
      const response = await fetch(`/api/merchant/kyc?merchantId=${session?.user?.id}`)
      if (response.ok) {
        const data = await response.json()
        setKycData(data)
        if (data) {
          setFormData({
            storeImage: data.storeImage || "",
            upiId: data.upiId || "",
          })
        }
      }
    } catch (error) {
      console.error("Failed to fetch KYC data:", error)
    }
  }

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    if (file.size > 5 * 1024 * 1024) {
      // 5MB limit
      toast({
        title: "Error",
        description: "File size must be less than 5MB",
        variant: "destructive",
      })
      return
    }

    if (!file.type.startsWith("image/")) {
      toast({
        title: "Error",
        description: "Please select a valid image file",
        variant: "destructive",
      })
      return
    }

    const formData = new FormData()
    formData.append("file", file)
    formData.append("merchantId", session?.user?.id || "")

    setIsSubmitting(true)

    try {
      console.log("[v0] Starting image upload...")
      const response = await fetch("/api/merchant/upload-store-image", {
        method: "POST",
        body: formData,
      })

      const data = await response.json()
      console.log("[v0] Upload response:", data)

      if (response.ok && data.success) {
        setFormData((prev) => ({ ...prev, storeImage: data.imageUrl }))
        toast({
          title: "Success",
          description: "Store image uploaded successfully",
        })
      } else {
        throw new Error(data.error || "Upload failed")
      }
    } catch (error) {
      console.error("[v0] Image upload error:", error)
      toast({
        title: "Error",
        description: "Failed to upload image file",
        variant: "destructive",
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!session?.user?.id) return

    setIsSubmitting(true)
    try {
      const response = await fetch("/api/merchant/kyc", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          merchantId: session.user.id,
          ...formData,
        }),
      })

      if (response.ok) {
        toast({
          title: "Success",
          description: "KYC details submitted successfully",
        })
        fetchKYCData()
      } else {
        throw new Error("Failed to submit KYC")
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to submit KYC details",
        variant: "destructive",
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case "approved":
        return "text-green-600"
      case "rejected":
        return "text-red-600"
      default:
        return "text-yellow-600"
    }
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "approved":
        return <CheckCircle className="w-4 h-4" />
      case "rejected":
        return <AlertCircle className="w-4 h-4" />
      default:
        return <AlertCircle className="w-4 h-4" />
    }
  }

  return (
    <div className="p-6 max-w-2xl mx-auto space-y-6">
      <div className="flex items-center gap-2">
        <Store className="w-6 h-6" />
        <h1 className="text-3xl font-bold">Complete Your KYC Details</h1>
      </div>

      {showAlert && (
        <Alert>
          <AlertCircle className="h-4 w-4 " />
          <AlertDescription className=" ">
            Please complete your KYC verification to access all merchant features. Only store image and UPI ID are
            required.
          </AlertDescription>
        </Alert>
      )}

      {kycData && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              Current KYC Status
              <span className={`flex items-center gap-1 ${getStatusColor(kycData.status)}`}>
                {getStatusIcon(kycData.status)}
                {kycData.status?.toUpperCase()}
              </span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">
              Submitted on: {new Date(kycData.createdAt).toLocaleDateString()}
            </p>
          </CardContent>
        </Card>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CreditCard className="w-5 h-5" />
              KYC Information
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div>
              <Label htmlFor="storeImage">Store Image *</Label>
              <div className="space-y-2">
                <Input
                  id="storeImage"
                  type="file"
                  accept="image/*"
                  onChange={handleImageUpload}
                  className="cursor-pointer"
                />
                {formData.storeImage && (
                  <div className="relative w-32 h-32 border rounded-lg overflow-hidden">
                    <img
                      src={formData.storeImage || "/placeholder.svg"}
                      alt="Store"
                      className="w-full h-full object-cover"
                    />
                  </div>
                )}
              </div>
            </div>

            <div>
              <Label htmlFor="upiId">UPI ID *</Label>
              <Input
                id="upiId"
                value={formData.upiId}
                onChange={(e) => setFormData((prev) => ({ ...prev, upiId: e.target.value }))}
                placeholder="yourname@paytm"
                required
              />
            </div>

            <div className="pt-4">
              <Button type="submit" className="w-full" disabled={isSubmitting || !session?.user?.id}>
                {isSubmitting ? (
                  <>
                    <Upload className="w-4 h-4 mr-2 animate-spin" />
                    Submitting...
                  </>
                ) : (
                  <>
                    <Upload className="w-4 h-4 mr-2" />
                    {kycData ? "Update KYC Details" : "Submit KYC Details"}
                  </>
                )}
              </Button>
            </div>
          </CardContent>
        </Card>
      </form>
    </div>
  )
}
