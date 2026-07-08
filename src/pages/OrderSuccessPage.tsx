import { useParams } from "react-router";
import { trpc } from "@/providers/trpc";
import { useNavigate } from "react-router";
import { CheckCircle, Package, Clock, Phone, ArrowLeft, Share2 } from "lucide-react";
import FluidBackground from "@/components/FluidBackground";
import { useEffect } from "react";

export default function OrderSuccessPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const orderId = parseInt(id ?? "0");
  const { data: order, isLoading } = trpc.order.getById.useQuery(
    { id: orderId },
    { enabled: orderId > 0 }
  );

  useEffect(() => {
    // Fire additional purchase confirmation pixel events
    if (typeof window !== "undefined" && order) {
      setTimeout(() => {
        const fbq = (window as any).fbq;
        const ttq = (window as any).ttq;
        if (fbq) fbq("track", "PurchaseConfirmed", { order_id: order.orderNumber });
        if (ttq) ttq.track("PurchaseConfirmed", { order_id: order.orderNumber });
      }, 4000);
    }
  }, [order]);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ background: "#050A0F" }}>
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-[#30B0D0] border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p style={{ color: "#EDE8E4" }}>Loading order details...</p>
        </div>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ background: "#050A0F" }}>
        <div className="text-center">
          <p className="text-xl mb-4" style={{ color: "#EDE8E4" }}>Order not found</p>
          <button
            onClick={() => navigate("/")}
            className="py-3 px-8 rounded-xl font-bold"
            style={{ background: "#30B0D0", color: "#050A0F" }}
          >
            Back to Home
          </button>
        </div>
      </div>
    );
  }

  const statusSteps = [
    { label: "Order Placed", active: true, icon: CheckCircle },
    { label: "Confirmed", active: true, icon: CheckCircle },
    { label: "Processing", active: false, icon: Package },
    { label: "Shipped", active: false, icon: Package },
    { label: "Delivered", active: false, icon: CheckCircle },
  ];

  return (
    <div className="min-h-screen" style={{ background: "#050A0F" }}>
      <FluidBackground isActive={false} />

      <div className="relative z-10 pt-24 pb-20 px-4 sm:px-6 lg:px-8 max-w-3xl mx-auto">
        {/* Success Header */}
        <div className="text-center mb-10">
          <div className="w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6"
            style={{ background: "rgba(48,176,208,0.15)" }}>
            <CheckCircle size={40} style={{ color: "#30B0D0" }} />
          </div>
          <h1 className="text-3xl font-bold mb-2" style={{ color: "#EDE8E4", fontFamily: "serif" }}>
            Thank You!
          </h1>
          <p className="text-lg" style={{ color: "#EDE8E4", opacity: 0.8 }}>
            Your order has been placed successfully
          </p>
        </div>

        {/* Order Number */}
        <div className="rounded-xl p-6 mb-6 text-center" style={{ background: "rgba(48,176,208,0.08)", border: "1px solid rgba(48,176,208,0.2)" }}>
          <p className="text-sm mb-1" style={{ color: "#EDE8E4", opacity: 0.7 }}>Order Number</p>
          <p className="text-2xl font-bold tracking-wider" style={{ color: "#30B0D0" }}>{order.orderNumber}</p>
        </div>

        {/* Status Timeline */}
        <div className="rounded-xl p-6 mb-6" style={{ background: "rgba(237,232,228,0.05)" }}>
          <h3 className="font-bold mb-5" style={{ color: "#EDE8E4" }}>Order Status</h3>
          <div className="flex items-center justify-between relative">
            {statusSteps.map((step) => (
              <div key={step.label} className="flex flex-col items-center relative z-10">
                <div
                  className="w-10 h-10 rounded-full flex items-center justify-center mb-2"
                  style={{
                    background: step.active ? "#30B0D0" : "rgba(237,232,228,0.1)",
                    color: step.active ? "#050A0F" : "#EDE8E4",
                  }}
                >
                  <step.icon size={18} />
                </div>
                <span className="text-xs text-center" style={{ color: "#EDE8E4", opacity: step.active ? 1 : 0.5, maxWidth: 60 }}>
                  {step.label}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Order Details */}
        <div className="rounded-xl p-6 mb-6" style={{ background: "rgba(237,232,228,0.05)" }}>
          <h3 className="font-bold mb-4" style={{ color: "#EDE8E4" }}>Order Details</h3>
          <div className="space-y-3">
            {order.items?.map((item) => (
              <div key={item.id} className="flex justify-between items-center py-2" style={{ borderBottom: "1px solid rgba(237,232,228,0.05)" }}>
                <div>
                  <p className="text-sm font-medium" style={{ color: "#EDE8E4" }}>{item.productName}</p>
                  <p className="text-xs" style={{ color: "#EDE8E4", opacity: 0.6 }}>Qty: {item.quantity}</p>
                </div>
                <p className="text-sm font-semibold" style={{ color: "#EDE8E4" }}>{Number(item.total).toFixed(2)} SAR</p>
              </div>
            ))}
          </div>
          <div className="border-t mt-4 pt-4 space-y-2" style={{ borderColor: "rgba(237,232,228,0.1)" }}>
            <div className="flex justify-between text-sm" style={{ color: "#EDE8E4" }}>
              <span>Subtotal</span>
              <span>{Number(order.subtotal).toFixed(2)} SAR</span>
            </div>
            <div className="flex justify-between text-sm" style={{ color: "#EDE8E4" }}>
              <span>Shipping</span>
              <span>{Number(order.shipping) === 0 ? "FREE" : `${Number(order.shipping).toFixed(2)} SAR`}</span>
            </div>
            <div className="flex justify-between font-bold text-lg" style={{ color: "#EDE8E4" }}>
              <span>Total</span>
              <span>{Number(order.total).toFixed(2)} SAR</span>
            </div>
          </div>
        </div>

        {/* Delivery Info */}
        <div className="rounded-xl p-6 mb-6" style={{ background: "rgba(237,232,228,0.05)" }}>
          <h3 className="font-bold mb-4" style={{ color: "#EDE8E4" }}>Delivery Information</h3>
          <div className="space-y-3">
            <div className="flex items-center gap-3">
              <Clock size={16} style={{ color: "#30B0D0" }} />
              <span className="text-sm" style={{ color: "#EDE8E4" }}>
                Estimated delivery: 2-5 business days
              </span>
            </div>
            <div className="flex items-center gap-3">
              <Package size={16} style={{ color: "#30B0D0" }} />
              <span className="text-sm" style={{ color: "#EDE8E4" }}>
                {order.city} — {order.shippingAddress}
              </span>
            </div>
            <div className="flex items-center gap-3">
              <Phone size={16} style={{ color: "#30B0D0" }} />
              <span className="text-sm" style={{ color: "#EDE8E4" }}>
                {order.customerPhone}
              </span>
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="flex flex-col sm:flex-row gap-4">
          <button
            onClick={() => navigate("/")}
            className="flex-1 flex items-center justify-center gap-2 py-4 rounded-xl font-bold transition-all hover:scale-[1.02]"
            style={{ background: "#30B0D0", color: "#050A0F" }}
          >
            <ArrowLeft size={18} />
            Continue Shopping
          </button>
          <button
            onClick={() => {
              if (navigator.share) {
                navigator.share({ title: "NAWABEAUTY Order", text: `I just ordered from NAWABEAUTY! Order #${order.orderNumber}` });
              }
            }}
            className="flex items-center justify-center gap-2 py-4 px-6 rounded-xl font-bold transition-all hover:scale-[1.02]"
            style={{ background: "rgba(237,232,228,0.1)", color: "#EDE8E4" }}
          >
            <Share2 size={18} />
            Share
          </button>
        </div>

        {/* WhatsApp Support */}
        <div className="mt-6 text-center">
          <a
            href="https://wa.me/966500000000"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 text-sm transition-colors hover:underline"
            style={{ color: "#30B0D0" }}
          >
            <Phone size={14} />
            Need help? Contact us on WhatsApp
          </a>
        </div>
      </div>
    </div>
  );
}
