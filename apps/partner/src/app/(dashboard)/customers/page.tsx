"use client"

import { useEffect, useState } from "react"
import { CustomerCard } from "@/components/dashboard/customer-card"
import { Users, Search } from "lucide-react"

interface Customer {
  id: string
  name: string | null
  email: string
  companyName: string | null
  phone: string | null
  projectCount: number
  activeProjects: number
}

export default function CustomersPage() {
  const [customers, setCustomers] = useState<Customer[]>([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState("")

  useEffect(() => {
    async function fetchCustomers() {
      try {
        const res = await fetch("/api/customers")
        if (res.ok) {
          const data = await res.json()
          setCustomers(data)
        }
      } catch (error) {
        console.error("Error fetching customers:", error)
      } finally {
        setLoading(false)
      }
    }

    fetchCustomers()
  }, [])

  const filteredCustomers = customers.filter((customer) => {
    const query = searchQuery.toLowerCase()
    return (
      customer.name?.toLowerCase().includes(query) ||
      customer.email.toLowerCase().includes(query) ||
      customer.companyName?.toLowerCase().includes(query)
    )
  })

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 opacity-0 animate-fade-in">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Kunden</h1>
          <p className="text-muted-foreground mt-1">
            {customers.length} {customers.length === 1 ? "Kunde" : "Kunden"} zugewiesen
          </p>
        </div>

        {/* Search */}
        <div className="relative w-full sm:w-72">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <input
            type="text"
            placeholder="Kunden suchen..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full h-10 pl-10 pr-4 rounded-lg bg-card border border-border text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-[#14b8a6]/50 focus:border-[#14b8a6]/50 transition-all"
          />
        </div>
      </div>

      {/* Customer Grid */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {[...Array(6)].map((_, i) => (
            <div
              key={i}
              className="bg-card border border-border rounded-xl p-5 animate-pulse"
            >
              <div className="flex items-start gap-3 mb-4">
                <div className="h-11 w-11 bg-muted rounded-lg skeleton" />
                <div className="flex-1">
                  <div className="h-5 w-32 bg-muted rounded skeleton mb-2" />
                  <div className="h-4 w-24 bg-muted rounded skeleton" />
                </div>
              </div>
              <div className="space-y-2">
                <div className="h-4 w-full bg-muted rounded skeleton" />
                <div className="h-4 w-2/3 bg-muted rounded skeleton" />
              </div>
            </div>
          ))}
        </div>
      ) : filteredCustomers.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filteredCustomers.map((customer, index) => (
            <CustomerCard key={customer.id} customer={customer} index={index} />
          ))}
        </div>
      ) : customers.length > 0 ? (
        <div className="bg-card border border-border rounded-xl p-8 text-center opacity-0 animate-fade-in">
          <div className="text-muted-foreground">
            <Search className="w-12 h-12 mx-auto mb-3 opacity-50" />
            <p className="font-medium">Keine Ergebnisse</p>
            <p className="text-sm mt-1">
              Kein Kunde entspricht Ihrer Suche &quot;{searchQuery}&quot;
            </p>
          </div>
        </div>
      ) : (
        <div className="bg-card border border-border rounded-xl p-8 text-center opacity-0 animate-fade-in">
          <div className="text-muted-foreground">
            <Users className="w-12 h-12 mx-auto mb-3 opacity-50" />
            <p className="font-medium">Keine Kunden zugewiesen</p>
            <p className="text-sm mt-1">
              Sobald Ihnen Kunden zugewiesen werden, erscheinen sie hier.
            </p>
          </div>
        </div>
      )}
    </div>
  )
}
