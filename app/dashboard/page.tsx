"use client"

import { useState, useEffect } from "react"
import { DashboardNavbar } from "@/components/dashboard-navbar"
import { ProductCard } from "@/components/product-card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { useToast } from "@/hooks/use-toast"
import type { Product } from "@/app/api/items/route"
import { Clock, MapPin, Users, TrendingDown, Truck, ShoppingCart } from "lucide-react"

const categories = ["All Items", "Staple Food", "Oil & Condiments", "Seasoning & Spices", "Soup Ingredients"]

interface CartItem {
  productId: string
  quantity: number
  product: Product
}

export default function DashboardPage() {
  const [products, setProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedCategory, setSelectedCategory] = useState("All Items")
  const [selectedLocation] = useState("Yaba") // This would come from user selection
  const [searchQuery, setSearchQuery] = useState("")
  const [cart, setCart] = useState<CartItem[]>([])
  const { toast } = useToast()

  useEffect(() => {
    const loadCart = () => {
      try {
        const savedCart = localStorage.getItem("quickmarket_cart")
        if (savedCart) {
          setCart(JSON.parse(savedCart))
        }
      } catch (error) {
        console.error("Error loading cart:", error)
      }
    }
    loadCart()
  }, [])

  useEffect(() => {
    if (cart.length > 0) {
      localStorage.setItem("quickmarket_cart", JSON.stringify(cart))
    }
  }, [cart])

  // Check if order window is open (Sunday/Monday)
  const isOrderWindowOpen = () => {
    const today = new Date().getDay()
    return today === 0 || today === 1 // Sunday = 0, Monday = 1
  }

  const orderWindowOpen = isOrderWindowOpen()

  // Fetch products
  const fetchProducts = async () => {
    try {
      setLoading(true)
      const params = new URLSearchParams({
        location: selectedLocation,
        ...(selectedCategory !== "All Items" && { category: selectedCategory }),
        ...(searchQuery && { search: searchQuery }),
      })

      const response = await fetch(`/api/items?${params}`)
      const data = await response.json()

      if (data.success) {
        setProducts(data.products)
      } else {
        throw new Error(data.error)
      }
    } catch (error) {
      console.error("Error fetching products:", error)
      toast({
        title: "Error",
        description: "Failed to load products. Please try again.",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchProducts()
  }, [selectedCategory, searchQuery])

  const handleAddToCart = (productId: string, quantity: number) => {
    const product = products.find((p) => p.id === productId)
    if (!product) return

    setCart((prevCart) => {
      const existingItem = prevCart.find((item) => item.productId === productId)
      let newCart
      if (existingItem) {
        newCart = prevCart.map((item) =>
          item.productId === productId ? { ...item, quantity: item.quantity + quantity } : item,
        )
      } else {
        newCart = [...prevCart, { productId, quantity, product }]
      }

      localStorage.setItem("quickmarket_cart", JSON.stringify(newCart))
      return newCart
    })

    toast({
      title: "Added to cart",
      description: `${quantity}kg of ${product.name} added to your cart.`,
    })
  }

  const handleSearch = (query: string) => {
    setSearchQuery(query)
  }

  const getTotalCartItems = () => {
    return cart.reduce((total, item) => total + item.quantity, 0)
  }

  const getTotalCartValue = () => {
    return cart.reduce((total, item) => total + item.product.pricePerKg * item.quantity, 0)
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Navigation */}
      <DashboardNavbar selectedLocation={selectedLocation} cartItemCount={getTotalCartItems()} />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {/* Hero/Welcome Section */}
        <div className="mb-8">
          <div className="text-center mb-6">
            <h1 className="text-3xl md:text-4xl font-bold text-foreground mb-2">
              Welcome to Quick Market - {selectedLocation}
            </h1>
            <div className="flex items-center justify-center space-x-2 mb-4">
              <Clock className="h-5 w-5 text-primary" />
              {orderWindowOpen ? (
                <Badge variant="default" className="bg-green-600 hover:bg-green-700">
                  Order window is OPEN - Place orders now!
                </Badge>
              ) : (
                <Badge variant="secondary">Order window CLOSED - Next window opens Sunday</Badge>
              )}
            </div>
            <div className="flex flex-wrap items-center justify-center gap-4 text-sm text-muted-foreground">
              <div className="flex items-center space-x-1">
                <MapPin className="h-4 w-4" />
                <span>Serving 5 Lagos Areas</span>
              </div>
              <div className="flex items-center space-x-1">
                <TrendingDown className="h-4 w-4" />
                <span>Save up to 30%</span>
              </div>
              <div className="flex items-center space-x-1">
                <Truck className="h-4 w-4" />
                <span>Weekly Deliveries</span>
              </div>
            </div>
          </div>

          {/* Order Window Reminder Banner */}
          {!orderWindowOpen && (
            <Card className="bg-yellow-50 border-yellow-200 mb-6">
              <CardContent className="p-4">
                <div className="flex items-center space-x-2 text-yellow-800">
                  <Clock className="h-5 w-5" />
                  <p className="font-medium">
                    Order window is currently closed. You can browse products but cannot place orders until Sunday.
                  </p>
                </div>
              </CardContent>
            </Card>
          )}
        </div>

        {/* Category Filter Section */}
        <div className="mb-8">
          <div className="flex space-x-2 overflow-x-auto pb-2">
            {categories.map((category) => (
              <Button
                key={category}
                variant={selectedCategory === category ? "default" : "outline"}
                onClick={() => setSelectedCategory(category)}
                className="whitespace-nowrap"
                size="sm"
              >
                {category}
              </Button>
            ))}
          </div>
        </div>

        {/* Product Grid */}
        <div className="mb-8">
          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {Array.from({ length: 8 }).map((_, i) => (
                <Card key={i}>
                  <CardContent className="p-4">
                    <Skeleton className="aspect-square mb-3 rounded-lg" />
                    <Skeleton className="h-4 mb-2" />
                    <Skeleton className="h-3 w-20 mb-2" />
                    <div className="flex justify-between items-center mb-3">
                      <Skeleton className="h-6 w-16" />
                      <Skeleton className="h-5 w-16" />
                    </div>
                    <Skeleton className="h-8 w-full" />
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : products.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {products.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  onAddToCart={handleAddToCart}
                  isOrderWindowOpen={orderWindowOpen}
                />
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <div className="text-muted-foreground mb-4">
                <Users className="h-12 w-12 mx-auto mb-4" />
                <p className="text-lg">No products found</p>
                <p className="text-sm">Try adjusting your search or category filter</p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Floating Cart Button (Mobile) */}
      {getTotalCartItems() > 0 && (
        <div className="fixed bottom-4 left-4 right-4 md:hidden">
          <Button className="w-full h-12 text-base font-semibold shadow-lg">
            <ShoppingCart className="h-5 w-5 mr-2" />
            View Cart ({getTotalCartItems()} items) - ₦{getTotalCartValue().toLocaleString()}
          </Button>
        </div>
      )}
    </div>
  )
}
