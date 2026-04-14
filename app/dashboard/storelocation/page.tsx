"use client"

import { useState, useEffect } from "react"
import LocationForm from "@/components/location-form"
import LocationList from "@/components/location-list"
import { Toaster } from "@/components/ui/toaster"
import { Button } from "@/components/ui/button"
import { Plus, MapPin } from "lucide-react"

interface Location {
  _id: string
  country: string
  state: string
  cities: string
  createdAt: string
}

export default function HomePage() {
  const [locations, setLocations] = useState<Location[]>([])
  const [editingLocation, setEditingLocation] = useState<Location | null>(null)
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)

  const fetchLocations = async () => {
    try {
      console.log("[v0] Fetching locations from /api/admin/locations")
      const response = await fetch("/api/admin/locations")
      console.log("[v0] Response status:", response.status)
      if (response.ok) {
        const data = await response.json()
        console.log("[v0] Fetched locations:", data)
        setLocations(data)
      } else {
        console.log("[v0] Failed to fetch locations, response not ok")
      }
    } catch (error) {
      console.error("[v0] Failed to fetch locations:", error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchLocations()
  }, [])

  const handleFormSuccess = () => {
    fetchLocations()
    setEditingLocation(null)
    setShowForm(false)
  }

  const handleEdit = (location: Location) => {
    setEditingLocation(location)
    setShowForm(true)
  }

  const handleCancelEdit = () => {
    setEditingLocation(null)
    setShowForm(false)
  }

  const handleAddLocation = () => {
    setEditingLocation(null)
    setShowForm(true)
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="flex items-center gap-3">
          <div className="w-5 h-5 border-2 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
          <p className="text-gray-600">Loading locations...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <MapPin className="w-8 h-8 text-blue-600" />
              <h1 className="text-3xl font-bold text-gray-900">Location Management</h1>
            </div>
            <p className="text-gray-600">Manage your global locations efficiently</p>
          </div>
          <Button
            onClick={handleAddLocation}
            className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg font-medium shadow-sm transition-colors duration-200"
          >
            <Plus className="w-5 h-5 mr-2" />
            Add New Location
          </Button>
        </div>

        <div className="grid lg:grid-cols-2 gap-8 items-start">
          {showForm && (
            <div className="space-y-4">
              {editingLocation && (
                <div className="bg-blue-50 border-l-4 border-blue-500 p-4 rounded-r-md">
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                    <span className="text-blue-800 font-medium">Editing: {editingLocation.country}</span>
                  </div>
                </div>
              )}
              <LocationForm location={editingLocation} onSuccess={handleFormSuccess} onCancel={handleCancelEdit} />
            </div>
          )}

          <div className={`${showForm ? "" : "lg:col-span-2"} lg:max-h-[700px] lg:overflow-y-auto`}>
            <LocationList locations={locations} onEdit={handleEdit} onDelete={fetchLocations} />
          </div>
        </div>
      </div>
      <Toaster />
    </div>
  )
}
