import { Button } from "@/components/ui/button"
import { ShoppingCart, Clock, MapPin } from "lucide-react"

export function HeroSection() {
  return (
    <section
      id="home"
      className="relative min-h-screen flex items-center justify-center bg-gradient-to-br from-primary/5 to-primary/10 overflow-hidden"
    >
      {/* Background Pattern */}
      <div className="absolute inset-0 opacity-5">
        <div className="absolute top-20 left-10 text-primary">
          <ShoppingCart size={40} />
        </div>
        <div className="absolute top-40 right-20 text-primary">
          <Clock size={32} />
        </div>
        <div className="absolute bottom-40 left-20 text-primary">
          <MapPin size={36} />
        </div>
        <div className="absolute bottom-20 right-10 text-primary">
          <ShoppingCart size={28} />
        </div>
      </div>

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        <div className="max-w-4xl mx-auto">
          <h1 className="text-4xl md:text-6xl lg:text-7xl font-bold text-foreground mb-6 text-balance">
            Plan Ahead. Save Big. Eat Better.
          </h1>

          <p className="text-lg md:text-xl text-muted-foreground mb-8 max-w-3xl mx-auto text-pretty">
            Get the cheapest groceries in Lagos when you plan ahead. Quick Market helps you save by buying in bulk and
            delivering to your area on schedule.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
            <Button
              size="lg"
              className="bg-primary text-primary-foreground hover:bg-primary/90 rounded-full px-8 py-3 text-lg"
            >
              Get Started
            </Button>
            <Button
              size="lg"
              variant="outline"
              className="rounded-full px-8 py-3 text-lg border-primary text-primary hover:bg-primary hover:text-primary-foreground bg-transparent"
            >
              See How It Works
            </Button>
          </div>

          {/* Trust indicators */}
          <div className="mt-12 flex flex-wrap justify-center items-center gap-8 text-sm text-muted-foreground">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 bg-primary rounded-full"></div>
              <span>Serving 5 Lagos Areas</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 bg-primary rounded-full"></div>
              <span>Save up to 30%</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 bg-primary rounded-full"></div>
              <span>Weekly Deliveries</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
