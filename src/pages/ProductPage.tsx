import { useParams, useNavigate } from "react-router";
import { trpc } from "@/providers/trpc";
import { useCartStore } from "@/stores/cartStore";
import { usePixelTracking } from "@/hooks/usePixelTracking";
import { useEffect, useState } from "react";
import { ShoppingCart, ArrowLeft, Minus, Plus, Check, Shield, Truck, RotateCcw } from "lucide-react";
import FluidBackground from "@/components/FluidBackground";
import Navigation from "@/components/Navigation";
import { toast } from "sonner";

export default function ProductPage() {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const { data: product } = trpc.product.getBySlug.useQuery(
    { slug: slug ?? "" },
    { enabled: !!slug }
  );
  const addItem = useCartStore((s) => s.addItem);
  const { trackViewContent, trackAddToCart } = usePixelTracking();
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);

  useEffect(() => {
    if (product) {
      trackViewContent({
        contentId: String(product.id),
        contentName: product.name,
        contentType: "product",
        value: Number(product.price),
        currency: "SAR",
      });
    }
  }, [product, trackViewContent]);

  if (!product) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ background: "#050A0F" }}>
        <div className="text-white text-center">
          <p className="text-xl mb-4">Product not found</p>
          <button
            onClick={() => navigate("/")}
            className="text-[#30B0D0] hover:underline"
          >
            Back to Home
          </button>
        </div>
      </div>
    );
  }

  const images: string[] = product.images ? JSON.parse(JSON.stringify(product.images)) : [];
  const mainImage = images[0] ?? "/images/product-hair-oil.jpg";
  const comparePrice = product.comparePrice ? Number(product.comparePrice) : null;
  const price = Number(product.price);
  const discount = comparePrice ? Math.round(((comparePrice - price) / comparePrice) * 100) : 0;

  const handleAddToCart = () => {
    addItem({
      productId: product.id,
      name: product.name,
      slug: product.slug,
      price,
      comparePrice: comparePrice ?? undefined,
      image: mainImage,
    });

    trackAddToCart({
      contentId: String(product.id),
      contentName: product.name,
      value: price,
      quantity,
      currency: "SAR",
    });

    setAdded(true);
    toast.success(`${product.name} added to cart!`);
    setTimeout(() => setAdded(false), 2000);
  };

  const handleBuyNow = () => {
    handleAddToCart();
    setTimeout(() => navigate("/cart"), 300);
  };

  return (
    <div className="min-h-screen relative" style={{ background: "#050A0F" }}>
      <FluidBackground isActive={true} />
      <Navigation />

      <div className="relative z-10 pt-28 pb-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        {/* Breadcrumb */}
        <button
          onClick={() => navigate("/")}
          className="flex items-center gap-2 text-sm mb-8 transition-colors"
          style={{ color: "#EDE8E4", opacity: 0.7 }}
          onMouseEnter={(e) => (e.currentTarget.style.opacity = "1")}
          onMouseLeave={(e) => (e.currentTarget.style.opacity = "0.7")}
        >
          <ArrowLeft size={16} />
          Back to Shop
        </button>

        <div className="grid lg:grid-cols-2 gap-12 lg:gap-16">
          {/* Image */}
          <div className="relative">
            {discount > 0 && (
              <div className="absolute top-4 left-4 z-20 px-3 py-1.5 rounded-full text-sm font-bold"
                style={{ background: "#30B0D0", color: "#050A0F" }}>
                SAVE {discount}%
              </div>
            )}
            <div className="rounded-2xl overflow-hidden aspect-[3/4] max-h-[600px]">
              <img
                src={mainImage}
                alt={product.name}
                className="w-full h-full object-cover"
              />
            </div>
          </div>

          {/* Details */}
          <div className="flex flex-col justify-center">
            <p className="text-xs font-bold tracking-[0.2em] uppercase mb-3" style={{ color: "#30B0D0" }}>
              NAWABEAUTY / {product.category?.toUpperCase()}
            </p>
            <h1 className="text-4xl lg:text-5xl font-bold mb-4" style={{ color: "#EDE8E4", fontFamily: "serif" }}>
              {product.name}
            </h1>
            <p className="text-lg mb-6 leading-relaxed" style={{ color: "#EDE8E4", opacity: 0.8 }}>
              {product.shortDescription}
            </p>

            {/* Price */}
            <div className="flex items-baseline gap-4 mb-8">
              <span className="text-3xl font-bold" style={{ color: "#EDE8E4" }}>
                {price.toFixed(2)} SAR
              </span>
              {comparePrice && (
                <span className="text-xl line-through" style={{ color: "#EDE8E4", opacity: 0.4 }}>
                  {comparePrice.toFixed(2)} SAR
                </span>
              )}
            </div>

            {/* Quantity + Add to Cart */}
            <div className="flex flex-col sm:flex-row gap-4 mb-8">
              <div className="flex items-center rounded-xl overflow-hidden" style={{ background: "rgba(237,232,228,0.1)" }}>
                <button
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  className="p-4 transition-colors hover:bg-white/10"
                  style={{ color: "#EDE8E4" }}
                >
                  <Minus size={18} />
                </button>
                <span className="px-6 text-lg font-semibold" style={{ color: "#EDE8E4", minWidth: 60, textAlign: "center" }}>
                  {quantity}
                </span>
                <button
                  onClick={() => setQuantity(quantity + 1)}
                  className="p-4 transition-colors hover:bg-white/10"
                  style={{ color: "#EDE8E4" }}
                >
                  <Plus size={18} />
                </button>
              </div>

              <button
                onClick={handleAddToCart}
                className="flex-1 flex items-center justify-center gap-3 py-4 px-8 rounded-xl font-bold text-base transition-all duration-300 hover:scale-[1.02] active:scale-[0.98]"
                style={{ background: added ? "#22c55e" : "#30B0D0", color: "#050A0F" }}
              >
                {added ? <Check size={20} /> : <ShoppingCart size={20} />}
                {added ? "Added!" : "Add to Cart"}
              </button>

              <button
                onClick={handleBuyNow}
                className="flex-1 flex items-center justify-center gap-3 py-4 px-8 rounded-xl font-bold text-base transition-all duration-300 hover:scale-[1.02] active:scale-[0.98]"
                style={{ background: "#EDE8E4", color: "#050A0F" }}
              >
                Buy Now
              </button>
            </div>

            {/* Trust Badges */}
            <div className="grid grid-cols-3 gap-4 mb-10">
              {[
                { icon: Truck, label: "Free KSA Shipping" },
                { icon: Shield, label: "Secure Payment" },
                { icon: RotateCcw, label: "Easy Returns" },
              ].map((badge) => (
                <div
                  key={badge.label}
                  className="flex flex-col items-center text-center p-4 rounded-xl"
                  style={{ background: "rgba(237,232,228,0.05)" }}
                >
                  <badge.icon size={22} style={{ color: "#30B0D0" }} className="mb-2" />
                  <span className="text-xs font-medium" style={{ color: "#EDE8E4", opacity: 0.8 }}>
                    {badge.label}
                  </span>
                </div>
              ))}
            </div>

            {/* Description */}
            <div className="rounded-xl p-6 mb-6" style={{ background: "rgba(237,232,228,0.05)" }}>
              <h3 className="text-lg font-bold mb-3" style={{ color: "#EDE8E4" }}>Description</h3>
              <p className="text-sm leading-relaxed" style={{ color: "#EDE8E4", opacity: 0.8 }}>
                {product.description}
              </p>
            </div>

            {/* How to Use */}
            {product.howToUse && (
              <div className="rounded-xl p-6 mb-6" style={{ background: "rgba(237,232,228,0.05)" }}>
                <h3 className="text-lg font-bold mb-3" style={{ color: "#EDE8E4" }}>How to Use</h3>
                <p className="text-sm leading-relaxed" style={{ color: "#EDE8E4", opacity: 0.8 }}>
                  {product.howToUse}
                </p>
              </div>
            )}

            {/* Ingredients */}
            {product.ingredients && (
              <div className="rounded-xl p-6" style={{ background: "rgba(237,232,228,0.05)" }}>
                <h3 className="text-lg font-bold mb-3" style={{ color: "#EDE8E4" }}>Ingredients</h3>
                <p className="text-sm leading-relaxed" style={{ color: "#EDE8E4", opacity: 0.7 }}>
                  {product.ingredients}
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
