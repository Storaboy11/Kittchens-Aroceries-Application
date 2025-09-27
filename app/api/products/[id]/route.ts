import { NextResponse } from "next/server"

// Mock product data - in production, this would come from a database
const mockProducts = [
  {
    id: "1",
    name: "Fresh Yam Tubers",
    category: "Staple Food",
    pricePerKg: 900,
    images: ["/fresh-yam-tubers.jpg", "/yam-tubers-basket.jpg"],
    description:
      "Fresh, high-quality yam tubers sourced directly from local farms. Perfect for pounding, boiling, or frying. Rich in carbohydrates and essential nutrients for your daily meals.",
    origin: "Benue State, Nigeria",
    stockQty: 120,
    availabilityStatus: "Available",
    nutritionalInfo:
      "Rich in carbohydrates, dietary fiber, potassium, and vitamin C. Good source of energy and essential minerals.",
    storageInstructions:
      "Store in a cool, dry, well-ventilated place. Keep away from direct sunlight. Use within 2-3 weeks for best quality.",
    rating: 4.3,
    reviewCount: 67,
  },
  {
    id: "prod_001",
    name: "Premium White Rice",
    category: "Staple Food",
    pricePerKg: 1200,
    images: ["/white-rice-grains.jpg", "/rice-bag-packaging.jpg"],
    description:
      "Premium quality white rice, carefully selected and processed for optimal taste and nutrition. Perfect for all your cooking needs with consistent grain quality and excellent cooking properties.",
    origin: "Kebbi State, Nigeria",
    stockQty: 150,
    availabilityStatus: "Available",
    nutritionalInfo:
      "Rich in carbohydrates, provides energy, contains essential B vitamins and minerals. Low in fat and sodium.",
    storageInstructions:
      "Store in a cool, dry place in an airtight container. Keep away from moisture and pests. Use within 12 months for best quality.",
    rating: 4.5,
    reviewCount: 128,
  },
  {
    id: "prod_002",
    name: "Fresh Tomatoes",
    category: "Soup Ingredients",
    pricePerKg: 800,
    images: ["/fresh-red-tomatoes.jpg", "/tomato-basket.jpg"],
    description:
      "Fresh, vine-ripened tomatoes with rich flavor and vibrant color. Perfect for cooking, salads, and sauces. Sourced from local farms for maximum freshness.",
    origin: "Jos Plateau, Nigeria",
    stockQty: 75,
    availabilityStatus: "Available",
    nutritionalInfo: "High in vitamin C, lycopene, and antioxidants. Low in calories and rich in water content.",
    storageInstructions:
      "Store at room temperature until ripe, then refrigerate. Use within 5-7 days for best quality.",
    rating: 4.2,
    reviewCount: 89,
  },
  {
    id: "prod_003",
    name: "Palm Oil (Red Oil)",
    category: "Oil & Condiments",
    pricePerKg: 2500,
    images: ["/red-palm-oil-bottle.jpg", "/palm-oil-container.jpg"],
    description:
      "Pure, unrefined red palm oil with rich flavor and natural color. Essential for authentic Nigerian cooking with high nutritional value and traditional taste.",
    origin: "Cross River State, Nigeria",
    stockQty: 45,
    availabilityStatus: "Available",
    nutritionalInfo: "Rich in vitamin E, beta-carotene, and healthy fats. Natural source of antioxidants.",
    storageInstructions:
      "Store in a cool, dark place. Keep container tightly sealed. May solidify in cool temperatures - this is normal.",
    rating: 4.7,
    reviewCount: 156,
  },
]

export async function GET(request: Request, { params }: { params: { id: string } }) {
  try {
    // Simulate API delay
    await new Promise((resolve) => setTimeout(resolve, 500))

    const product = mockProducts.find((p) => p.id === params.id)

    if (!product) {
      return NextResponse.json(
        {
          success: false,
          error: "Product not found",
          availableIds: mockProducts.map((p) => p.id),
        },
        { status: 404 },
      )
    }

    return NextResponse.json({
      success: true,
      product,
    })
  } catch (error) {
    console.error("Error fetching product:", error)
    return NextResponse.json({ success: false, error: "Failed to fetch product" }, { status: 500 })
  }
}
