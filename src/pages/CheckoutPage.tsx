import { useState } from "react";
import { useNavigate } from "react-router";
import { useCartStore } from "@/stores/cartStore";
import { trpc } from "@/providers/trpc";
import { usePixelTracking } from "@/hooks/usePixelTracking";
import { Shield, Truck, Lock, CreditCard, Phone, MapPin, User, Mail } from "lucide-react";
import FluidBackground from "@/components/FluidBackground";
import Navigation from "@/components/Navigation";
import { toast } from "sonner";

const KSA_CITIES = [
  "Riyadh", "Jeddah", "Mecca", "Medina", "Dammam", "Khobar", "Dhahran",
  "Tabuk", "Abha", "Taif", "Buraidah", "Jubail", "Hail", "Najran",
  "Yanbu", "Sakaka", "Arar", "Jazan", "Al Bahah", "Qatif", "Al Khafji",
];

const PAYMENT_METHODS = [
  { id: "cod" as const, label: "Cash on Delivery", icon: "Cash on Delivery", desc: "Pay when you receive" },
  { id: "card" as const, label: "Credit/Debit Card", icon: "Credit Card", desc: "Visa / Mastercard" },
  { id: "tamara" as const, label: "Tamara", icon: "Tamara", desc: "Split in 3 payments" },
  { id: "apple_pay" as const, label: "Apple Pay", icon: "Apple Pay", desc: "Quick & secure" },
  { id: "stc_pay" as const, label: "STC Pay", icon: "STC Pay", desc: "Pay with STC" },
];

export default function CheckoutPage() {
  const navigate = useNavigate();
  const { items, getSubtotal, getTotal, getItemCount, clearCart } = useCartStore();
  const { trackPurchase } = usePixelTracking();
  const createOrder = trpc.order.create.useMutation();

  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    address: "",
    city: "Riyadh",
    postalCode: "",
    notes: "",
    paymentMethod: "cod" as "cod" | "card" | "tamara" | "apple_pay" | "stc_pay",
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const subtotal = getSubtotal();
  const shipping = subtotal >= 200 ? 0 : 25;
  const total = getTotal();
  const itemCount = getItemCount();

  if (items.length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ background: "#050A0F" }}>
        <div className="text-center">
          <p className="text-xl mb-4" style={{ color: "#EDE8E4" }}>Your cart is empty</p>
          <button
            onClick={() => navigate("/")}
            className="py-3 px-8 rounded-xl font-bold"
            style={{ background: "#30B0D0", color: "#050A0F" }}
          >
            Start Shopping
          </button>
        </div>
      </div>
    );
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!form.name || !form.phone || !form.address || !form.city) {
      toast.error("Please fill in all required fields");
      return;
    }

    // KSA phone validation
    const phoneClean = form.phone.replace(/\D/g, "");
    if (phoneClean.length < 9 || phoneClean.length > 12) {
      toast.error("Please enter a valid Saudi phone number");
      return;
    }

    setIsSubmitting(true);

    try {
      const orderItems = items.map((i) => ({
        productId: i.productId,
        quantity: i.quantity,
        price: i.price.toFixed(2),
        total: (i.price * i.quantity).toFixed(2),
      }));

      const result = await createOrder.mutateAsync({
        customerName: form.name,
        customerEmail: form.email || undefined,
        customerPhone: form.phone,
        shippingAddress: form.address,
        city: form.city,
        postalCode: form.postalCode || undefined,
        paymentMethod: form.paymentMethod,
        notes: form.notes || undefined,
        items: orderItems,
        subtotal: subtotal.toFixed(2),
        shipping: shipping.toFixed(2),
        discount: "0",
        total: total.toFixed(2),
        source: "website",
      });

      // Track purchase
      const eventIds = trackPurchase({
        contentIds: items.map((i) => String(i.productId)),
        contentNames: items.map((i) => i.name),
        value: total,
        numItems: itemCount,
        orderId: result.orderNumber,
        currency: "SAR",
        email: form.email || undefined,
        phone: form.phone,
      });

      // Sync to Google Sheets
      try {
        await fetch("/api/webhooks/sheets/order", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            order: {
              ...result,
              customerName: form.name,
              customerPhone: form.phone,
              customerEmail: form.email,
              shippingAddress: form.address,
              city: form.city,
              paymentMethod: form.paymentMethod,
              total: total.toFixed(2),
              status: "pending",
              source: "website",
              fbEventId: eventIds?.fbEventId,
              ttEventId: eventIds?.ttEventId,
              scEventId: eventIds?.scEventId,
            },
            items: items.map((i) => ({
              productName: i.name,
              quantity: i.quantity,
              price: i.price.toFixed(2),
            })),
          }),
        });
      } catch {
        // Sheets sync failure shouldn't block the order
      }

      clearCart();
      navigate(`/order/success/${result.id}`);
    } catch (err) {
      toast.error("Something went wrong. Please try again.");
      console.error(err);
    } finally {
      setIsSubmitting(false);
    }
  };

  const updateForm = (field: string, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  return (
    <div className="min-h-screen" style={{ background: "#050A0F" }}>
      <FluidBackground isActive={false} />
      <Navigation />

      <div className="relative z-10 pt-28 pb-20 px-4 sm:px-6 lg:px-8 max-w-6xl mx-auto">
        <h1 className="text-3xl font-bold mb-8" style={{ color: "#EDE8E4", fontFamily: "serif" }}>
          Checkout
        </h1>

        {/* Trust Badges */}
        <div className="grid grid-cols-3 gap-4 mb-10">
          {[
            { icon: Shield, text: "Secure Checkout" },
            { icon: Truck, text: "Free Shipping >200 SAR" },
            { icon: Lock, text: "SSL Encrypted" },
          ].map((b) => (
            <div key={b.text} className="flex items-center justify-center gap-2 py-3 rounded-xl" style={{ background: "rgba(237,232,228,0.05)" }}>
              <b.icon size={18} style={{ color: "#30B0D0" }} />
              <span className="text-xs font-medium" style={{ color: "#EDE8E4" }}>{b.text}</span>
            </div>
          ))}
        </div>

        <form onSubmit={handleSubmit} className="grid lg:grid-cols-2 gap-8">
          {/* Left: Shipping + Payment */}
          <div className="space-y-6">
            {/* Shipping Details */}
            <div className="rounded-xl p-6" style={{ background: "rgba(237,232,228,0.05)" }}>
              <h2 className="text-lg font-bold mb-5" style={{ color: "#EDE8E4" }}>Shipping Details</h2>
              <div className="space-y-4">
                <div>
                  <label className="flex items-center gap-2 text-sm mb-2" style={{ color: "#EDE8E4" }}>
                    <User size={14} /> Full Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={form.name}
                    onChange={(e) => updateForm("name", e.target.value)}
                    placeholder="Your full name"
                    className="w-full px-4 py-3 rounded-xl text-sm outline-none transition-all focus:ring-2"
                    style={{ background: "rgba(237,232,228,0.1)", color: "#EDE8E4" }}
                    onFocus={(e) => e.currentTarget.style.boxShadow = "0 0 0 2px #30B0D0"}
                    onBlur={(e) => e.currentTarget.style.boxShadow = "none"}
                  />
                </div>
                <div>
                  <label className="flex items-center gap-2 text-sm mb-2" style={{ color: "#EDE8E4" }}>
                    <Phone size={14} /> Phone Number *
                  </label>
                  <input
                    type="tel"
                    required
                    value={form.phone}
                    onChange={(e) => updateForm("phone", e.target.value)}
                    placeholder="05X XXX XXXX"
                    className="w-full px-4 py-3 rounded-xl text-sm outline-none transition-all focus:ring-2"
                    style={{ background: "rgba(237,232,228,0.1)", color: "#EDE8E4" }}
                    onFocus={(e) => e.currentTarget.style.boxShadow = "0 0 0 2px #30B0D0"}
                    onBlur={(e) => e.currentTarget.style.boxShadow = "none"}
                  />
                </div>
                <div>
                  <label className="flex items-center gap-2 text-sm mb-2" style={{ color: "#EDE8E4" }}>
                    <Mail size={14} /> Email (optional)
                  </label>
                  <input
                    type="email"
                    value={form.email}
                    onChange={(e) => updateForm("email", e.target.value)}
                    placeholder="For order updates"
                    className="w-full px-4 py-3 rounded-xl text-sm outline-none transition-all focus:ring-2"
                    style={{ background: "rgba(237,232,228,0.1)", color: "#EDE8E4" }}
                    onFocus={(e) => e.currentTarget.style.boxShadow = "0 0 0 2px #30B0D0"}
                    onBlur={(e) => e.currentTarget.style.boxShadow = "none"}
                  />
                </div>
                <div>
                  <label className="flex items-center gap-2 text-sm mb-2" style={{ color: "#EDE8E4" }}>
                    <MapPin size={14} /> Delivery Address *
                  </label>
                  <textarea
                    required
                    value={form.address}
                    onChange={(e) => updateForm("address", e.target.value)}
                    placeholder="Street, building, apartment number"
                    rows={3}
                    className="w-full px-4 py-3 rounded-xl text-sm outline-none transition-all focus:ring-2 resize-none"
                    style={{ background: "rgba(237,232,228,0.1)", color: "#EDE8E4" }}
                    onFocus={(e) => e.currentTarget.style.boxShadow = "0 0 0 2px #30B0D0"}
                    onBlur={(e) => e.currentTarget.style.boxShadow = "none"}
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm mb-2 block" style={{ color: "#EDE8E4" }}>City *</label>
                    <select
                      value={form.city}
                      onChange={(e) => updateForm("city", e.target.value)}
                      className="w-full px-4 py-3 rounded-xl text-sm outline-none transition-all focus:ring-2"
                      style={{ background: "rgba(237,232,228,0.1)", color: "#EDE8E4" }}
                    onFocus={(e) => e.currentTarget.style.boxShadow = "0 0 0 2px #30B0D0"}
                    onBlur={(e) => e.currentTarget.style.boxShadow = "none"}
                    >
                      {KSA_CITIES.map((c) => (
                        <option key={c} value={c} style={{ background: "#050A0F" }}>{c}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="text-sm mb-2 block" style={{ color: "#EDE8E4" }}>Postal Code</label>
                    <input
                      type="text"
                      value={form.postalCode}
                      onChange={(e) => updateForm("postalCode", e.target.value)}
                      placeholder="XXXXX"
                      className="w-full px-4 py-3 rounded-xl text-sm outline-none transition-all focus:ring-2"
                      style={{ background: "rgba(237,232,228,0.1)", color: "#EDE8E4" }}
                    onFocus={(e) => e.currentTarget.style.boxShadow = "0 0 0 2px #30B0D0"}
                    onBlur={(e) => e.currentTarget.style.boxShadow = "none"}
                    />
                  </div>
                </div>
                <div>
                  <label className="text-sm mb-2 block" style={{ color: "#EDE8E4" }}>Order Notes (optional)</label>
                  <textarea
                    value={form.notes}
                    onChange={(e) => updateForm("notes", e.target.value)}
                    placeholder="Special instructions for delivery"
                    rows={2}
                    className="w-full px-4 py-3 rounded-xl text-sm outline-none transition-all focus:ring-2 resize-none"
                    style={{ background: "rgba(237,232,228,0.1)", color: "#EDE8E4" }}
                    onFocus={(e) => e.currentTarget.style.boxShadow = "0 0 0 2px #30B0D0"}
                    onBlur={(e) => e.currentTarget.style.boxShadow = "none"}
                  />
                </div>
              </div>
            </div>

            {/* Payment Method */}
            <div className="rounded-xl p-6" style={{ background: "rgba(237,232,228,0.05)" }}>
              <h2 className="text-lg font-bold mb-5" style={{ color: "#EDE8E4" }}>Payment Method</h2>
              <div className="space-y-3">
                {PAYMENT_METHODS.map((method) => (
                  <label
                    key={method.id}
                    className="flex items-center gap-4 p-4 rounded-xl cursor-pointer transition-all"
                    style={{
                      background: form.paymentMethod === method.id ? "rgba(48,176,208,0.1)" : "rgba(237,232,228,0.03)",
                      border: form.paymentMethod === method.id ? "1px solid #30B0D0" : "1px solid transparent",
                    }}
                  >
                    <input
                      type="radio"
                      name="payment"
                      value={method.id}
                      checked={form.paymentMethod === method.id}
                      onChange={() => updateForm("paymentMethod", method.id)}
                      className="accent-[#30B0D0]"
                    />
                    <div className="flex-1">
                      <p className="font-semibold text-sm" style={{ color: "#EDE8E4" }}>{method.label}</p>
                      <p className="text-xs" style={{ color: "#EDE8E4", opacity: 0.6 }}>{method.desc}</p>
                    </div>
                    <CreditCard size={20} style={{ color: "#30B0D0", opacity: 0.5 }} />
                  </label>
                ))}
              </div>
            </div>
          </div>

          {/* Right: Order Summary */}
          <div>
            <div className="rounded-xl p-6 sticky top-28" style={{ background: "rgba(237,232,228,0.05)" }}>
              <h2 className="text-lg font-bold mb-5" style={{ color: "#EDE8E4" }}>Your Order</h2>

              <div className="space-y-3 mb-6">
                {items.map((item) => (
                  <div key={item.productId} className="flex gap-3 items-center">
                    <div className="relative">
                      <img src={item.image} alt={item.name} className="w-14 h-14 rounded-lg object-cover" />
                      <span className="absolute -top-1 -right-1 w-5 h-5 rounded-full flex items-center justify-center text-xs font-bold"
                        style={{ background: "#30B0D0", color: "#050A0F" }}>
                        {item.quantity}
                      </span>
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate" style={{ color: "#EDE8E4" }}>{item.name}</p>
                      <p className="text-xs" style={{ color: "#EDE8E4", opacity: 0.6 }}>{item.price.toFixed(2)} SAR each</p>
                    </div>
                    <p className="text-sm font-semibold" style={{ color: "#EDE8E4" }}>
                      {(item.price * item.quantity).toFixed(2)} SAR
                    </p>
                  </div>
                ))}
              </div>

              <div className="border-t pt-4 space-y-2" style={{ borderColor: "rgba(237,232,228,0.1)" }}>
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
                <div className="border-t pt-3 flex justify-between font-bold text-lg" style={{ borderColor: "rgba(237,232,228,0.1)", color: "#EDE8E4" }}>
                  <span>Total</span>
                  <span>{total.toFixed(2)} SAR</span>
                </div>
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full mt-6 py-4 rounded-xl font-bold text-base transition-all hover:scale-[1.02] active:scale-[0.98] disabled:opacity-50"
                style={{ background: "#30B0D0", color: "#050A0F" }}
              >
                {isSubmitting ? "Processing..." : `Place Order - ${total.toFixed(2)} SAR`}
              </button>

              <div className="flex items-center justify-center gap-2 mt-4">
                <Lock size={12} style={{ color: "#EDE8E4", opacity: 0.4 }} />
                <span className="text-xs" style={{ color: "#EDE8E4", opacity: 0.4 }}>
                  Your payment info is secure and encrypted
                </span>
              </div>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
