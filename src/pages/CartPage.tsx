import { useNavigate } from "react-router";
import { useCartStore } from "@/stores/cartStore";
import { trpc } from "@/providers/trpc";
import { usePixelTracking } from "@/hooks/usePixelTracking";
import { useEffect } from "react";
import { Minus, Plus, Trash2, ShoppingBag, ArrowRight, Tag } from "lucide-react";
import FluidBackground from "@/components/FluidBackground";
import Navigation from "@/components/Navigation";

export default function CartPage() {
  const navigate = useNavigate();
  const { items, updateQuantity, removeItem, getSubtotal, getItemCount } = useCartStore();
  const { trackInitiateCheckout } = usePixelTracking();
  const { data: products } = trpc.product.list.useQuery();

  const subtotal = getSubtotal();
  const shipping = subtotal >= 200 ? 0 : 25;
  const total = subtotal + shipping;
  const itemCount = getItemCount();

  // AOV Booster: Show upsell recommendations
  const upsellProducts = products
    ?.filter((p) => !items.some((i) => i.productId === p.id) && p.isFeatured === "yes")
    .slice(0, 2) ?? [];

  useEffect(() => {
    if (items.length > 0) {
      trackInitiateCheckout({
        contentIds: items.map((i) => String(i.productId)),
        value: total,
        numItems: itemCount,
        currency: "SAR",
      });
    }
  }, []);

  const handleCheckout = () => {
    navigate("/checkout");
  };

  if (items.length === 0) {
    return (
      <div className="min-h-screen" style={{ background: "#050A0F" }}>
        <FluidBackground isActive={false} />
        <Navigation />
        <div className="relative z-10 pt-32 pb-20 px-4 text-center">
          <ShoppingBag size={64} style={{ color: "#30B0D0" }} className="mx-auto mb-6" />
          <h1 className="text-3xl font-bold mb-4" style={{ color: "#EDE8E4", fontFamily: "serif" }}>
            Your Cart is Empty
          </h1>
          <p className="mb-8" style={{ color: "#EDE8E4", opacity: 0.6 }}>
            Discover our premium hair care collection
          </p>
          <button
            onClick={() => navigate("/")}
            className="py-3 px-8 rounded-xl font-bold transition-all hover:scale-[1.02]"
            style={{ background: "#30B0D0", color: "#050A0F" }}
          >
            Continue Shopping
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen" style={{ background: "#050A0F" }}>
      <FluidBackground isActive={false} />
      <Navigation />

      <div className="relative z-10 pt-28 pb-20 px-4 sm:px-6 lg:px-8 max-w-6xl mx-auto">
        <h1 className="text-3xl lg:text-4xl font-bold mb-10" style={{ color: "#EDE8E4", fontFamily: "serif" }}>
          Shopping Cart ({itemCount} items)
        </h1>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Cart Items */}
          <div className="lg:col-span-2 space-y-4">
            {items.map((item) => (
              <div
                key={item.productId}
                className="flex gap-4 p-4 rounded-xl transition-all"
                style={{ background: "rgba(237,232,228,0.05)" }}
              >
                <div
                  className="w-24 h-24 rounded-lg overflow-hidden flex-shrink-0 cursor-pointer"
                  onClick={() => navigate(`/product/${item.slug}`)}
                >
                  <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                </div>
                <div className="flex-1 min-w-0">
                  <h3
                    className="font-bold truncate mb-1 cursor-pointer hover:underline"
                    style={{ color: "#EDE8E4" }}
                    onClick={() => navigate(`/product/${item.slug}`)}
                  >
                    {item.name}
                  </h3>
                  <p className="text-sm font-semibold mb-3" style={{ color: "#30B0D0" }}>
                    {item.price.toFixed(2)} SAR
                  </p>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center rounded-lg overflow-hidden" style={{ background: "rgba(237,232,228,0.1)" }}>
                      <button
                        onClick={() => updateQuantity(item.productId, item.quantity - 1)}
                        className="p-2 transition-colors hover:bg-white/10"
                        style={{ color: "#EDE8E4" }}
                      >
                        <Minus size={14} />
                      </button>
                      <span className="px-4 text-sm font-semibold" style={{ color: "#EDE8E4" }}>
                        {item.quantity}
                      </span>
                      <button
                        onClick={() => updateQuantity(item.productId, item.quantity + 1)}
                        className="p-2 transition-colors hover:bg-white/10"
                        style={{ color: "#EDE8E4" }}
                      >
                        <Plus size={14} />
                      </button>
                    </div>
                    <button
                      onClick={() => removeItem(item.productId)}
                      className="p-2 rounded-lg transition-colors hover:bg-red-500/20"
                      style={{ color: "#ef4444" }}
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
                <div className="text-right flex-shrink-0">
                  <p className="font-bold" style={{ color: "#EDE8E4" }}>
                    {(item.price * item.quantity).toFixed(2)} SAR
                  </p>
                </div>
              </div>
            ))}

            {/* Upsell Section */}
            {upsellProducts.length > 0 && (
              <div className="mt-8 p-6 rounded-xl" style={{ background: "rgba(48,176,208,0.08)", border: "1px solid rgba(48,176,208,0.2)" }}>
                <div className="flex items-center gap-2 mb-4">
                  <Tag size={18} style={{ color: "#30B0D0" }} />
                  <h3 className="font-bold" style={{ color: "#30B0D0" }}>Complete Your Routine</h3>
                </div>
                <div className="grid sm:grid-cols-2 gap-4">
                  {upsellProducts.map((product) => {
                    const imgArr = product.images ? JSON.parse(JSON.stringify(product.images)) : [];
                    return (
                      <div
                        key={product.id}
                        className="flex gap-3 p-3 rounded-lg cursor-pointer transition-all hover:bg-white/5"
                        style={{ background: "rgba(237,232,228,0.05)" }}
                        onClick={() => navigate(`/product/${product.slug}`)}
                      >
                        <img src={imgArr[0] ?? ""} alt={product.name} className="w-16 h-16 rounded-lg object-cover" />
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium truncate" style={{ color: "#EDE8E4" }}>{product.name}</p>
                          <p className="text-sm font-bold" style={{ color: "#30B0D0" }}>{Number(product.price).toFixed(2)} SAR</p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* Order Summary */}
          <div className="lg:col-span-1">
            <div className="rounded-xl p-6 sticky top-28" style={{ background: "rgba(237,232,228,0.05)" }}>
              <h2 className="text-xl font-bold mb-6" style={{ color: "#EDE8E4" }}>Order Summary</h2>

              <div className="space-y-3 mb-6">
                <div className="flex justify-between text-sm" style={{ color: "#EDE8E4" }}>
                  <span>Subtotal</span>
                  <span>{subtotal.toFixed(2)} SAR</span>
                </div>
                <div className="flex justify-between text-sm" style={{ color: "#EDE8E4" }}>
                  <span>Shipping</span>
                  <span style={{ color: shipping === 0 ? "#22c55e" : "inherit" }}>
                    {shipping === 0 ? "FREE" : `${shipping.toFixed(2)} SAR`}
                  </span>
                </div>
                {shipping > 0 && (
                  <p className="text-xs" style={{ color: "#30B0D0" }}>
                    Add {(200 - subtotal).toFixed(2)} SAR more for free shipping!
                  </p>
                )}
                <div className="border-t pt-3 flex justify-between font-bold text-lg" style={{ borderColor: "rgba(237,232,228,0.1)", color: "#EDE8E4" }}>
                  <span>Total</span>
                  <span>{total.toFixed(2)} SAR</span>
                </div>
              </div>

              <button
                onClick={handleCheckout}
                className="w-full flex items-center justify-center gap-3 py-4 rounded-xl font-bold text-base transition-all hover:scale-[1.02] active:scale-[0.98]"
                style={{ background: "#30B0D0", color: "#050A0F" }}
              >
                Proceed to Checkout
                <ArrowRight size={18} />
              </button>

              <p className="text-xs text-center mt-4" style={{ color: "#EDE8E4", opacity: 0.5 }}>
                Free shipping on orders over 200 SAR
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
