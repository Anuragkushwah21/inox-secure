"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Plus, Search, Edit, Trash2, ToggleLeft, ToggleRight, AlertCircle } from "lucide-react"
import Link from "next/link"
import { toast } from "sonner"

interface Coupon {
  _id: string
  code: string
  title: string
  description: string
  discountType: string
  discountValue: number
  usageLimit: number
  usedCount: number
  validFrom: string
  validUntil: string
  isActive: boolean
  minOrderAmount?: number
  maxDiscount?: number
  merchantId: {
    _id: string
    businessName: string
    userId: {
      name: string
    }
  }
  customerId?: {
    _id: string
    name: string
    email: string
  }
  createdAt: string
}

interface Merchant {
  _id: string
  businessName: string
  userId: {
    name: string
  }
}

interface Customer {
  _id: string
  name: string
  email: string
}

export default function AgentCouponsPage() {
  const [coupons, setCoupons] = useState<Coupon[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState("")
  const [statusFilter, setStatusFilter] = useState("all")
  const [editModalOpen, setEditModalOpen] = useState(false)
  const [editingCoupon, setEditingCoupon] = useState<Coupon | null>(null)
  const [merchants, setMerchants] = useState<Merchant[]>([])
  const [customers, setCustomers] = useState<Customer[]>([])
  const [editFormData, setEditFormData] = useState({
    title: "",
    description: "",
    discountType: "percentage",
    discountValue: "",
    minOrderAmount: "",
    maxDiscount: "",
    usageLimit: "",
    validFrom: "",
    validUntil: "",
    merchantId: "",
    customerId: "",
  })

  useEffect(() => {
    fetchCoupons()
    fetchMerchants()
    fetchCustomers()
  }, [])

  const fetchCoupons = async () => {
    try {
      const response = await fetch("/api/agent/coupons")
      const data = await response.json()
      setCoupons(data.coupons || [])
    } catch (error) {
      console.error("Failed to fetch coupons:", error)
      toast.error("Failed to fetch coupons")
    } finally {
      setLoading(false)
    }
  }

  const fetchMerchants = async () => {
    try {
      const response = await fetch("/api/agent/merchants")
      const data = await response.json()
      setMerchants(data.merchants || [])
    } catch (error) {
      console.error("Failed to fetch merchants:", error)
    }
  }

  const fetchCustomers = async () => {
    try {
      const response = await fetch("/api/agent/customers")
      const data = await response.json()
      setCustomers(data || [])
    } catch (error) {
      console.error("Failed to fetch customers:", error)
    }
  }

  const openEditModal = (coupon: Coupon) => {
    setEditingCoupon(coupon)
    setEditFormData({
      title: coupon.title,
      description: coupon.description || "",
      discountType: coupon.discountType,
      discountValue: coupon.discountValue.toString(),
      minOrderAmount: coupon.minOrderAmount?.toString() || "",
      maxDiscount: coupon.maxDiscount?.toString() || "",
      usageLimit: coupon.usageLimit?.toString() || "",
      validFrom: new Date(coupon.validFrom).toISOString().split("T")[0],
      validUntil: new Date(coupon.validUntil).toISOString().split("T")[0],
      merchantId: coupon.merchantId._id,
      customerId: coupon.customerId?._id || "",
    })
    setEditModalOpen(true)
  }

  const handleEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!editingCoupon) return

    try {
      const response = await fetch(`/api/agent/coupons/${editingCoupon._id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: editFormData.title,
          description: editFormData.description,
          discountType: editFormData.discountType,
          discountValue: Number.parseFloat(editFormData.discountValue),
          minOrderAmount: editFormData.minOrderAmount ? Number.parseFloat(editFormData.minOrderAmount) : 0,
          maxDiscount: editFormData.maxDiscount ? Number.parseFloat(editFormData.maxDiscount) : null,
          usageLimit: editFormData.usageLimit ? Number.parseInt(editFormData.usageLimit) : null,
          validFrom: new Date(editFormData.validFrom),
          validUntil: new Date(editFormData.validUntil),
          merchantId: editFormData.merchantId,
          customerId: editFormData.customerId === "" ? null : editFormData.customerId,
        }),
      })

      if (response.ok) {
        toast.success("Coupon updated successfully")
        setEditModalOpen(false)
        setEditingCoupon(null)
        fetchCoupons()
      } else {
        const error = await response.json()
        toast.error(error.message || "Failed to update coupon")
      }
    } catch (error) {
      console.error("Failed to update coupon:", error)
      toast.error("Failed to update coupon")
    }
  }

  const toggleCouponStatus = async (couponId: string, currentStatus: boolean) => {
    try {
      const response = await fetch(`/api/agent/coupons/${couponId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isActive: !currentStatus }),
      })

      if (response.ok) {
        toast.success(`Coupon ${!currentStatus ? "activated" : "deactivated"} successfully`)
        fetchCoupons()
      } else {
        const error = await response.json()
        toast.error(error.message || "Failed to update coupon")
      }
    } catch (error) {
      console.error("Failed to toggle coupon status:", error)
      toast.error("Failed to update coupon")
    }
  }

  const deleteCoupon = async (couponId: string, usedCount: number) => {
    if (usedCount > 0) {
      toast.error("Cannot delete coupon that has been redeemed")
      return
    }

    if (!confirm("Are you sure you want to delete this coupon?")) return

    try {
      const response = await fetch(`/api/agent/coupons/${couponId}`, {
        method: "DELETE",
      })

      if (response.ok) {
        toast.success("Coupon deleted successfully")
        fetchCoupons()
      } else {
        const error = await response.json()
        toast.error(error.message || "Failed to delete coupon")
      }
    } catch (error) {
      console.error("Failed to delete coupon:", error)
      toast.error("Failed to delete coupon")
    }
  }

  const getStatusColor = (isActive: boolean, validUntil: string) => {
    const isExpired = new Date(validUntil) < new Date()
    if (isExpired) return "bg-red-100 text-red-800"
    return isActive ? "bg-green-100 text-green-800" : "bg-gray-100 text-gray-800"
  }

  const getStatusText = (isActive: boolean, validUntil: string) => {
    const isExpired = new Date(validUntil) < new Date()
    if (isExpired) return "EXPIRED"
    return isActive ? "ACTIVE" : "INACTIVE"
  }

  const filteredCoupons = coupons.filter((coupon) => {
    const matchesSearch =
      coupon.code.toLowerCase().includes(searchTerm.toLowerCase()) ||
      coupon.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      coupon.merchantId.businessName.toLowerCase().includes(searchTerm.toLowerCase())

    const isExpired = new Date(coupon.validUntil) < new Date()
    let matchesStatus = true

    if (statusFilter === "active") matchesStatus = coupon.isActive && !isExpired
    else if (statusFilter === "inactive") matchesStatus = !coupon.isActive && !isExpired
    else if (statusFilter === "expired") matchesStatus = isExpired

    return matchesSearch && matchesStatus
  })

  if (loading) {
    return <div className="p-6">Loading coupons...</div>
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold">Coupon Management</h1>
        <Link href="/agent/coupons/create">
          <Button>
            <Plus className="w-4 h-4 mr-2" />
            Create Coupon
          </Button>
        </Link>
      </div>

      {/* Summary Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="text-2xl font-bold">{coupons.length}</div>
            <p className="text-sm text-gray-600">Total Coupons</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="text-2xl font-bold text-green-600">
              {coupons.filter((c) => c.isActive && new Date(c.validUntil) > new Date()).length}
            </div>
            <p className="text-sm text-gray-600">Active Coupons</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="text-2xl font-bold text-blue-600">{coupons.reduce((sum, c) => sum + c.usedCount, 0)}</div>
            <p className="text-sm text-gray-600">Total Redemptions</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="text-2xl font-bold text-red-600">
              {coupons.filter((c) => new Date(c.validUntil) < new Date()).length}
            </div>
            <p className="text-sm text-gray-600">Expired Coupons</p>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card>
        <CardHeader>
          <CardTitle>Filters</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
              <Input
                placeholder="Search coupons..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-48">
                <SelectValue placeholder="Filter by status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="active">Active</SelectItem>
                <SelectItem value="inactive">Inactive</SelectItem>
                <SelectItem value="expired">Expired</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Coupons List */}
      <Card>
        <CardHeader>
          <CardTitle>My Coupons ({filteredCoupons.length})</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {filteredCoupons.length === 0 ? (
              <div className="text-center py-8">
                <p className="text-gray-500">No coupons found</p>
                <Link href="/agent/coupons/create">
                  <Button className="mt-4">
                    <Plus className="w-4 h-4 mr-2" />
                    Create First Coupon
                  </Button>
                </Link>
              </div>
            ) : (
              filteredCoupons.map((coupon) => (
                <div key={coupon._id} className="flex items-center justify-between p-4 border rounded-lg">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <h3 className="font-semibold">{coupon.code}</h3>
                      <Badge className={getStatusColor(coupon.isActive, coupon.validUntil)}>
                        {getStatusText(coupon.isActive, coupon.validUntil)}
                      </Badge>
                      {coupon.usedCount > 0 && (
                        <Badge variant="secondary" className="bg-blue-100 text-blue-800">
                          {coupon.usedCount} Redeemed
                        </Badge>
                      )}
                    </div>
                    <p className="font-medium">{coupon.title}</p>
                    <p className="text-sm text-gray-600">Merchant: {coupon.merchantId.businessName}</p>
                    {coupon.customerId && (
                      <p className="text-sm text-gray-600">
                        Customer: {coupon.customerId.name} ({coupon.customerId.email})
                      </p>
                    )}
                    <div className="flex gap-4 mt-2 text-sm text-gray-500">
                      <span>
                        Discount: {coupon.discountValue}
                        {coupon.discountType === "percentage" ? "%" : "₹"}
                      </span>
                      <span>
                        Used: {coupon.usedCount}/{coupon.usageLimit || "∞"}
                      </span>
                      <span>Valid until: {new Date(coupon.validUntil).toLocaleDateString()}</span>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => toggleCouponStatus(coupon._id, coupon.isActive)}
                      disabled={new Date(coupon.validUntil) < new Date()}
                    >
                      {coupon.isActive ? (
                        <ToggleRight className="w-4 h-4 mr-2" />
                      ) : (
                        <ToggleLeft className="w-4 h-4 mr-2" />
                      )}
                      {coupon.isActive ? "Deactivate" : "Activate"}
                    </Button>
                    <Button variant="outline" size="sm" onClick={() => openEditModal(coupon)}>
                      <Edit className="w-4 h-4 mr-2" />
                      Edit
                    </Button>
                    <Button
                      variant="destructive"
                      size="sm"
                      onClick={() => deleteCoupon(coupon._id, coupon.usedCount)}
                      disabled={coupon.usedCount > 0}
                      title={coupon.usedCount > 0 ? "Cannot delete redeemed coupon" : "Delete coupon"}
                    >
                      {coupon.usedCount > 0 ? (
                        <AlertCircle className="w-4 h-4 mr-2" />
                      ) : (
                        <Trash2 className="w-4 h-4 mr-2" />
                      )}
                      Delete
                    </Button>
                  </div>
                </div>
              ))
            )}
          </div>
        </CardContent>
      </Card>

      <Dialog open={editModalOpen} onOpenChange={setEditModalOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Edit Coupon</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleEditSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="edit-merchant">Merchant</Label>
                <Select
                  value={editFormData.merchantId}
                  onValueChange={(value) => setEditFormData({ ...editFormData, merchantId: value })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select merchant" />
                  </SelectTrigger>
                  <SelectContent>
                    {merchants.map((merchant) => (
                      <SelectItem key={merchant._id} value={merchant._id}>
                        {merchant.businessName} ({merchant.userId.name})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label htmlFor="edit-customer">Customer (Optional)</Label>
                <Select
                  value={editFormData.customerId}
                  onValueChange={(value) => setEditFormData({ ...editFormData, customerId: value })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select customer (optional)" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">No specific customer</SelectItem>
                    {customers.map((customer) => (
                      <SelectItem key={customer._id} value={customer._id}>
                        {customer.name} ({customer.email})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="edit-title">Title</Label>
                <Input
                  id="edit-title"
                  value={editFormData.title}
                  onChange={(e) => setEditFormData({ ...editFormData, title: e.target.value })}
                  required
                />
              </div>
              <div>
                <Label htmlFor="edit-discount-type">Discount Type</Label>
                <Select
                  value={editFormData.discountType}
                  onValueChange={(value) => setEditFormData({ ...editFormData, discountType: value })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="percentage">Percentage</SelectItem>
                    <SelectItem value="fixed">Fixed Amount</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div>
              <Label htmlFor="edit-description">Description</Label>
              <Textarea
                id="edit-description"
                value={editFormData.description}
                onChange={(e) => setEditFormData({ ...editFormData, description: e.target.value })}
                rows={3}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="edit-discount-value">
                  Discount Value {editFormData.discountType === "percentage" ? "(%)" : "(₹)"}
                </Label>
                <Input
                  id="edit-discount-value"
                  type="number"
                  step={editFormData.discountType === "percentage" ? "0.01" : "1"}
                  min="0"
                  max={editFormData.discountType === "percentage" ? "100" : undefined}
                  value={editFormData.discountValue}
                  onChange={(e) => setEditFormData({ ...editFormData, discountValue: e.target.value })}
                  required
                />
              </div>
              <div>
                <Label htmlFor="edit-min-order">Minimum Order Amount (₹)</Label>
                <Input
                  id="edit-min-order"
                  type="number"
                  min="0"
                  value={editFormData.minOrderAmount}
                  onChange={(e) => setEditFormData({ ...editFormData, minOrderAmount: e.target.value })}
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="edit-max-discount">Maximum Discount (₹)</Label>
                <Input
                  id="edit-max-discount"
                  type="number"
                  min="0"
                  value={editFormData.maxDiscount}
                  onChange={(e) => setEditFormData({ ...editFormData, maxDiscount: e.target.value })}
                />
              </div>
              <div>
                <Label htmlFor="edit-usage-limit">Usage Limit</Label>
                <Input
                  id="edit-usage-limit"
                  type="number"
                  min="1"
                  value={editFormData.usageLimit}
                  onChange={(e) => setEditFormData({ ...editFormData, usageLimit: e.target.value })}
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="edit-valid-from">Valid From</Label>
                <Input
                  id="edit-valid-from"
                  type="date"
                  value={editFormData.validFrom}
                  onChange={(e) => setEditFormData({ ...editFormData, validFrom: e.target.value })}
                  required
                />
              </div>
              <div>
                <Label htmlFor="edit-valid-until">Valid Until</Label>
                <Input
                  id="edit-valid-until"
                  type="date"
                  value={editFormData.validUntil}
                  onChange={(e) => setEditFormData({ ...editFormData, validUntil: e.target.value })}
                  required
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-4">
              <Button type="button" variant="outline" onClick={() => setEditModalOpen(false)}>
                Cancel
              </Button>
              <Button type="submit">Update Coupon</Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  )
}
