"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { CustomerModal } from "@/components/customer-modal"
import { CustomerList } from "@/components/customer-list"
import { Plus } from "lucide-react"

export interface Customer {
    _id: string // Updated to use MongoDB _id field
    name: string
    email: string
    mobile: string
    address: string
    createdAt: string
}

export default function Page() {
    const [customers, setCustomers] = useState<Customer[]>([])
    const [isModalOpen, setIsModalOpen] = useState(false)
    const [editingCustomer, setEditingCustomer] = useState<Customer | null>(null)
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        fetchCustomers()
    }, [])

    const fetchCustomers = async () => {
        try {
            const response = await fetch("/api/agent/customers")
            if (response.ok) {
                const data = await response.json()
                console.log(data)
                setCustomers(data)
            }
        } catch (error) {
            console.error("Failed to fetch customers:", error)
        } finally {
            setLoading(false)
        }
    }

    const handleAddCustomer = () => {
        setEditingCustomer(null)
        setIsModalOpen(true)
    }

    const handleEditCustomer = (customer: Customer) => {
        setEditingCustomer(customer)
        setIsModalOpen(true)
    }

    const handleDeleteCustomer = async (id: string) => {
        try {
            const response = await fetch(`/api/agent/customers/${id}`, {
                method: "DELETE",
            })
            if (response.ok) {
                setCustomers(customers.filter((customer) => customer._id !== id)) // Updated to use _id
            }
        } catch (error) {
            console.error("Failed to delete customer:", error)
        }
    }

    const handleSaveCustomer = async (customerData: Omit<Customer, "_id" | "createdAt">) => {
        // Updated to use _id
        try {
            if (editingCustomer) {
                const response = await fetch(`/api/agent/customers/${editingCustomer._id}`, {
                    method: "PUT",
                    headers: {
                        "Content-Type": "application/json",
                    },
                    body: JSON.stringify(customerData),
                })
                if (response.ok) {
                    const updatedCustomer = await response.json()
                    setCustomers(customers.map((customer) => (customer._id === editingCustomer._id ? updatedCustomer : customer)))
                }
            } else {
                const response = await fetch("/api/agent/customers", {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                    },
                    body: JSON.stringify(customerData),
                })
                if (response.ok) {
                    const newCustomer = await response.json()
                    setCustomers([...customers, newCustomer])
                }
            }
            setIsModalOpen(false)
        } catch (error) {
            console.error("Failed to save customer:", error)
        }
    }

    return (
        <div className="container mx-auto p-6 max-w-6xl">
            <div className="flex justify-between items-center mb-6">
                <h1 className="text-3xl font-bold">Add Customer</h1>
                <Button onClick={handleAddCustomer} className="flex items-center gap-2">
                    <Plus className="h-4 w-4" />
                    Add Customer
                </Button>
            </div>

            <Card>
                <CardHeader>
                    <CardTitle>Customer Details</CardTitle>
                </CardHeader>
                <CardContent>
                    <CustomerList
                        customers={customers}
                        loading={loading}
                        onEdit={handleEditCustomer}
                        onDelete={handleDeleteCustomer}
                    />
                </CardContent>
            </Card>

            <CustomerModal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                onSave={handleSaveCustomer}
                customer={editingCustomer}
            />
        </div>
    )
}
