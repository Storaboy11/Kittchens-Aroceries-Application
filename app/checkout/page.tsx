"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { DashboardNavbar } from "@/components/dashboard-navbar"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Textarea } from "@/components/ui/textarea"
import { Separator } from "@/components/ui/separator"
import { Switch } from "@/components/ui/switch"
import { useToast } from "@/hooks/use-toast"
import { User, MapPin, Clock, Tag, Package, CreditCard, Edit } from "lucide-react"

interface CartItem {
  productId: string
  quantity: number
  product: {
    id: string
    name: string
    pricePerKg: number
    images: string[]
    category: string
  }
}

interface ContactInfo {
  name: string
  phone: string
  email: string
}

interface DeliveryAddress {
  address: string
  sendToSomeoneElse: boolean
  recipientName: string
  recipientPhone: string
  alternativeAddress: string
}

interface DeliverySchedule {
  date: string
  timeSlot: string
  specialInstructions: string
}

interface CouponInfo {
  code: string
  discount: number
  applied: boolean
}

export default function CheckoutPage() {
  const [cart, setCart] = useState<CartItem[]>([])
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [selectedLocation] = useState("Yaba")

  const [contactInfo, setContactInfo] = useState<ContactInfo>({
    name: "John Doe",
    phone: "+234 801 234 5678",
    email: "john.doe@example.com",
  })

  const [deliveryAddress, setDeliveryAddress] = useState<DeliveryAddress>({
    address: "123 Main Street, Yaba, Lagos",
    sendToSomeoneElse: false,
    recipientName: "",
    recipientPhone: "",
    alternativeAddress: "",
  })

  const [deliverySchedule, setDeliverySchedule] = useState<DeliverySchedule>({
    date: "",
    timeSlot: "",
    specialInstructions: "",
  })

  const [coupon, setCoupon] = useState<CouponInfo>({
    code: "",
    discount: 0,
    applied: false,
  })

  const { toast } = useToast()
  const router = useRouter()

  const deliveryDates = [
    { value: "thursday", label: "Thursday, Dec 14" },
    { value: "friday", label: "Friday, Dec 15" },
    { value: "saturday", label: "Saturday, Dec 16" },
  ]

  const timeSlots = [
    { value: "morning", label: "Morning (9:00 AM - 12:00 PM)" },
    { value: "afternoon", label: "Afternoon (12:00 PM - 4:00 PM)" },
    { value: "evening", label: "Evening (4:00 PM - 7:00 PM)" },
  ]

  useEffect(() => {
    const loadCart = () => {
      try {
        const savedCart = localStorage.getItem("quickmarket_cart")
        if (savedCart) {
          const cartData = JSON.parse(savedCart)
          setCart(cartData)

          if (cartData.length === 0) {
            router.push("/cart")
            return
          }
        } else {
          router.push("/cart")
          return
        }
      } catch (error) {
        console.error("Error loading cart:", error)
        toast({
          title: "Error",
          description: "Failed to load cart data. Please try again.",
          variant: "destructive",
        })
      } finally {
        setLoading(false)
      }
    }

    loadCart()
  }, [])

  const getSubtotal = () => {
    return cart.reduce((total, item) => total + item.product.pricePerKg * item.quantity, 0)
  }

  const getDeliveryFee = () => {
    return 500 // Fixed delivery fee
  }

  const getCouponDiscount = () => {
    return coupon.applied ? coupon.discount : 0
  }

  const getTotalWeight = () => {
    return cart.reduce((total, item) => total + item.quantity, 0)
  }

  const getFinalTotal = () => {
    return getSubtotal() + getDeliveryFee() - getCouponDiscount()
  }

  const handleApplyCoupon = () => {
    if (coupon.code.toLowerCase() === "save10") {
      setCoupon({
        ...coupon,
        discount: Math.floor(getSubtotal() * 0.1),
        applied: true,
      })
      toast({
        title: "Coupon Applied!",
        description: "You saved ₦" + Math.floor(getSubtotal() * 0.1).toLocaleString(),
      })
    } else {
      toast({
        title: "Invalid Coupon",
        description: "The coupon code you entered is not valid.",
        variant: "destructive",
      })
    }
  }

  const handleRemoveCoupon = () => {
    setCoupon({
      code: "",
      discount: 0,
      applied: false,
    })
    toast({
      title: "Coupon Removed",
      description: "Coupon discount has been removed from your order.",
    })
  }

  const handleProceedToPayment = async () => {
    // Validate required fields
    if (!deliverySchedule.date || !deliverySchedule.timeSlot) {
      toast({
        title: "Delivery Schedule Required",
        description: "Please select a delivery date and time slot.",
        variant: "destructive",
      })
      return
    }

    if (deliveryAddress.sendToSomeoneElse && (!deliveryAddress.recipientName || !deliveryAddress.recipientPhone)) {
      toast({
        title: "Recipient Information Required",
        description: "Please provide recipient name and phone number.",
        variant: "destructive",
      })
      return
    }

    setSubmitting(true)

    try {
      const orderData = {
        items: cart,
        contactInfo,
        deliveryAddress,
        deliverySchedule,
        coupon: coupon.applied ? coupon : null,
        totalAmount: getFinalTotal(),
      }

      // Create order
      const response = await fetch("/api/orders", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(orderData),
      })

      const data = await response.json()

      if (data.success) {
        const paymentReference = `ref_${Date.now()}_${data.data.id}`

        localStorage.setItem(
          "pending_order",
          JSON.stringify({
            ...orderData,
            orderId: data.data.id,
            reference: paymentReference,
          }),
        )

        toast({
          title: "Order Created Successfully!",
          description: `Redirecting to payment for order #${data.data.id}`,
        })

        // Redirect to payment page
        router.push(`/payment?orderId=${data.data.id}&amount=${getFinalTotal()}&reference=${paymentReference}`)
      } else {
        throw new Error(data.error)
      }
    } catch (error) {
      console.error("Error creating order:", error)
      toast({
        title: "Order Failed",
        description: "Failed to create your order. Please try again.",
        variant: "destructive",
      })
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <DashboardNavbar selectedLocation={selectedLocation} cartItemCount={0} onSearch={() => {}} />
        <div className="max-w-4xl mx-auto px-4 py-8">
          <div className="animate-pulse space-y-4">
            <div className="h-8 bg-gray-200 rounded w-1/4"></div>
            <div className="h-64 bg-gray-200 rounded"></div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      <DashboardNavbar selectedLocation={selectedLocation} cartItemCount={cart.length} onSearch={() => {}} />

      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-foreground mb-2">Checkout</h1>
          <p className="text-muted-foreground">Complete your order details</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Checkout Form */}
          <div className="lg:col-span-2 space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <User className="h-5 w-5" />
                  <span>Contact Information</span>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="name">Customer Name</Label>
                    <Input
                      id="name"
                      value={contactInfo.name}
                      onChange={(e) => setContactInfo({ ...contactInfo, name: e.target.value })}
                    />
                  </div>
                  <div>
                    <Label htmlFor="phone">Phone Number</Label>
                    <Input
                      id="phone"
                      value={contactInfo.phone}
                      onChange={(e) => setContactInfo({ ...contactInfo, phone: e.target.value })}
                    />
                  </div>
                </div>
                <div>
                  <Label htmlFor="email">Email Address</Label>
                  <Input
                    id="email"
                    type="email"
                    value={contactInfo.email}
                    onChange={(e) => setContactInfo({ ...contactInfo, email: e.target.value })}
                  />
                </div>
                <Button variant="outline" size="sm">
                  <Edit className="h-4 w-4 mr-2" />
                  Edit Contact Info
                </Button>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <MapPin className="h-5 w-5" />
                  <span>Delivery Address</span>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label htmlFor="address">Default Address</Label>
                  <Textarea
                    id="address"
                    value={deliveryAddress.address}
                    onChange={(e) => setDeliveryAddress({ ...deliveryAddress, address: e.target.value })}
                    rows={2}
                  />
                  <Button variant="outline" size="sm" className="mt-2 bg-transparent">
                    Change Address
                  </Button>
                </div>

                <div className="flex items-center space-x-2">
                  <Switch
                    id="send-to-someone-else"
                    checked={deliveryAddress.sendToSomeoneElse}
                    onCheckedChange={(checked) =>
                      setDeliveryAddress({ ...deliveryAddress, sendToSomeoneElse: checked })
                    }
                  />
                  <Label htmlFor="send-to-someone-else">Send to somebody else</Label>
                </div>

                {deliveryAddress.sendToSomeoneElse && (
                  <div className="space-y-4 p-4 bg-gray-50 rounded-lg">
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="recipient-name">Recipient Name</Label>
                        <Input
                          id="recipient-name"
                          value={deliveryAddress.recipientName}
                          onChange={(e) => setDeliveryAddress({ ...deliveryAddress, recipientName: e.target.value })}
                        />
                      </div>
                      <div>
                        <Label htmlFor="recipient-phone">Recipient Phone</Label>
                        <Input
                          id="recipient-phone"
                          value={deliveryAddress.recipientPhone}
                          onChange={(e) => setDeliveryAddress({ ...deliveryAddress, recipientPhone: e.target.value })}
                        />
                      </div>
                    </div>
                    <div>
                      <Label htmlFor="alternative-address">Alternative Address</Label>
                      <Textarea
                        id="alternative-address"
                        value={deliveryAddress.alternativeAddress}
                        onChange={(e) => setDeliveryAddress({ ...deliveryAddress, alternativeAddress: e.target.value })}
                        rows={2}
                      />
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Clock className="h-5 w-5" />
                  <span>Delivery Schedule</span>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label className="text-base font-medium mb-3 block">Available Delivery Dates</Label>
                  <RadioGroup
                    value={deliverySchedule.date}
                    onValueChange={(value) => setDeliverySchedule({ ...deliverySchedule, date: value })}
                  >
                    {deliveryDates.map((date) => (
                      <div key={date.value} className="flex items-center space-x-2">
                        <RadioGroupItem value={date.value} id={date.value} />
                        <Label htmlFor={date.value}>{date.label}</Label>
                      </div>
                    ))}
                  </RadioGroup>
                </div>

                <div>
                  <Label className="text-base font-medium mb-3 block">Time Slot Selection</Label>
                  <RadioGroup
                    value={deliverySchedule.timeSlot}
                    onValueChange={(value) => setDeliverySchedule({ ...deliverySchedule, timeSlot: value })}
                  >
                    {timeSlots.map((slot) => (
                      <div key={slot.value} className="flex items-center space-x-2">
                        <RadioGroupItem value={slot.value} id={slot.value} />
                        <Label htmlFor={slot.value}>{slot.label}</Label>
                      </div>
                    ))}
                  </RadioGroup>
                </div>

                <div>
                  <Label htmlFor="special-instructions">Special Delivery Instructions</Label>
                  <Textarea
                    id="special-instructions"
                    placeholder="Any special instructions for delivery..."
                    value={deliverySchedule.specialInstructions}
                    onChange={(e) => setDeliverySchedule({ ...deliverySchedule, specialInstructions: e.target.value })}
                    rows={3}
                  />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Tag className="h-5 w-5" />
                  <span>Coupon</span>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {!coupon.applied ? (
                  <div className="flex space-x-2">
                    <Input
                      placeholder="Enter coupon code"
                      value={coupon.code}
                      onChange={(e) => setCoupon({ ...coupon, code: e.target.value })}
                    />
                    <Button onClick={handleApplyCoupon} disabled={!coupon.code}>
                      Apply Coupon
                    </Button>
                  </div>
                ) : (
                  <div className="flex items-center justify-between p-3 bg-green-50 rounded-lg">
                    <div>
                      <p className="font-medium text-green-900">Coupon Applied: {coupon.code}</p>
                      <p className="text-sm text-green-700">You saved ₦{coupon.discount.toLocaleString()}</p>
                    </div>
                    <Button variant="outline" size="sm" onClick={handleRemoveCoupon}>
                      Remove Coupon
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Package className="h-5 w-5" />
                  <span>Order Summary</span>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {/* Itemized list with quantities */}
                <div className="space-y-2">
                  {cart.map((item) => (
                    <div key={item.productId} className="flex justify-between text-sm">
                      <span className="flex-1">
                        {item.product.name} × {item.quantity}kg
                      </span>
                      <span>₦{(item.product.pricePerKg * item.quantity).toLocaleString()}</span>
                    </div>
                  ))}
                </div>

                <Separator />

                {/* Subtotal calculation */}
                <div className="flex justify-between">
                  <span>Subtotal</span>
                  <span>₦{getSubtotal().toLocaleString()}</span>
                </div>

                {/* Delivery fee calculation */}
                <div className="flex justify-between">
                  <span>Delivery Fee</span>
                  <span>₦{getDeliveryFee().toLocaleString()}</span>
                </div>

                {/* Coupon discount */}
                {coupon.applied && (
                  <div className="flex justify-between text-green-600">
                    <span>Coupon Discount</span>
                    <span>-₦{coupon.discount.toLocaleString()}</span>
                  </div>
                )}

                {/* Total weight */}
                <div className="flex justify-between text-sm text-muted-foreground">
                  <span>Total Weight</span>
                  <span>{getTotalWeight()}kg</span>
                </div>

                <Separator />

                {/* Final total amount */}
                <div className="flex justify-between font-semibold text-lg">
                  <span>Total Amount</span>
                  <span>₦{getFinalTotal().toLocaleString()}</span>
                </div>

                <Button
                  onClick={handleProceedToPayment}
                  className="w-full h-12 text-base font-semibold"
                  disabled={submitting}
                >
                  <CreditCard className="h-5 w-5 mr-2" />
                  {submitting ? "Processing..." : "Proceed to Payment"}
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}
