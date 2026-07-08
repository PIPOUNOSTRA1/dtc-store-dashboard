import { useNavigate } from "react-router";
import { useAuth } from "@/hooks/useAuth";
import { trpc } from "@/providers/trpc";
import { useEffect, useState } from "react";
import {
  TrendingUp, ShoppingBag, DollarSign, Package,
  Clock, XCircle, Eye,
  BarChart3, ArrowLeft, LogOut, ChevronDown, Search,
  Filter, Download,
} from "lucide-react";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, LineChart, Line,
} from "recharts";

const COLORS = ["#30B0D0", "#EDE8E4", "#22c55e", "#f59e0b", "#ef4444"];

export default function DashboardPage() {
  const navigate = useNavigate();
  const { user, isLoading: authLoading, logout } = useAuth();
  const [activeTab, setActiveTab] = useState<"overview" | "orders" | "products">("overview");
  const [orderFilter, setOrderFilter] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");

  // Redirect non-admin users
  useEffect(() => {
    if (!authLoading && (!user || user.role !== "admin")) {
      navigate("/");
    }
  }, [user, authLoading, navigate]);

  // Fetch analytics data
  const { data: summary } = trpc.analytics.summary.useQuery(undefined, { enabled: user?.role === "admin" });
  const { data: ordersByStatus } = trpc.analytics.ordersByStatus.useQuery(undefined, { enabled: user?.role === "admin" });
  const { data: revenueByDate } = trpc.analytics.revenueByDate.useQuery(undefined, { enabled: user?.role === "admin" });
  const { data: topProducts } = trpc.analytics.topProducts.useQuery(undefined, { enabled: user?.role === "admin" });
  const { data: paymentMethods } = trpc.analytics.paymentMethods.useQuery(undefined, { enabled: user?.role === "admin" });
  const { data: ordersList } = trpc.order.list.useQuery(undefined, { enabled: user?.role === "admin" });

  // Mutations
  const utils = trpc.useUtils();
  const updateStatus = trpc.order.updateStatus.useMutation({
    onSuccess: () => {
      utils.order.list.invalidate();
      utils.analytics.summary.invalidate();
    },
  });
  const deleteOrder = trpc.order.delete.useMutation({
    onSuccess: () => {
      utils.order.list.invalidate();
      utils.analytics.summary.invalidate();
    },
  });

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ background: "#050A0F" }}>
        <div className="w-12 h-12 border-4 border-[#30B0D0] border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!user || user.role !== "admin") return null;

  // Filter orders
  const filteredOrders = ordersList
    ?.filter((o) => {
      if (orderFilter === "all") return true;
      return o.status === orderFilter;
    })
    ?.filter((o) => {
      if (!searchQuery) return true;
      const q = searchQuery.toLowerCase();
      return (
        o.orderNumber.toLowerCase().includes(q) ||
        o.customerName.toLowerCase().includes(q) ||
        o.customerPhone.includes(q)
      );
    });

  const tabs = [
    { id: "overview" as const, label: "Overview", icon: BarChart3 },
    { id: "orders" as const, label: "Orders", icon: ShoppingBag },
    { id: "products" as const, label: "Products", icon: Package },
  ];

  return (
    <div className="min-h-screen" style={{ background: "#050A0F" }}>
      {/* Header */}
      <div className="border-b px-6 py-4 flex items-center justify-between" style={{ borderColor: "rgba(237,232,228,0.1)" }}>
        <div className="flex items-center gap-4">
          <button onClick={() => navigate("/")} className="p-2 rounded-lg hover:bg-white/5 transition-colors">
            <ArrowLeft size={20} style={{ color: "#EDE8E4" }} />
          </button>
          <h1 className="text-xl font-bold" style={{ color: "#EDE8E4", fontFamily: "serif" }}>NAWAB Admin</h1>
        </div>
        <div className="flex items-center gap-4">
          <span className="text-sm" style={{ color: "#EDE8E4", opacity: 0.7 }}>{user.name ?? "Admin"}</span>
          <button
            onClick={logout}
            className="p-2 rounded-lg hover:bg-white/5 transition-colors"
            style={{ color: "#EDE8E4" }}
          >
            <LogOut size={18} />
          </button>
        </div>
      </div>

      <div className="flex">
        {/* Sidebar */}
        <div className="w-64 min-h-screen border-r hidden lg:block" style={{ borderColor: "rgba(237,232,228,0.1)" }}>
          <nav className="p-4 space-y-2">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all"
                style={{
                  background: activeTab === tab.id ? "rgba(48,176,208,0.15)" : "transparent",
                  color: activeTab === tab.id ? "#30B0D0" : "#EDE8E4",
                }}
              >
                <tab.icon size={18} />
                {tab.label}
              </button>
            ))}
          </nav>
        </div>

        {/* Main Content */}
        <div className="flex-1 p-6">
          {/* Mobile Tabs */}
          <div className="flex lg:hidden gap-2 mb-6 overflow-x-auto">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap"
                style={{
                  background: activeTab === tab.id ? "rgba(48,176,208,0.15)" : "rgba(237,232,228,0.05)",
                  color: activeTab === tab.id ? "#30B0D0" : "#EDE8E4",
                }}
              >
                <tab.icon size={14} />
                {tab.label}
              </button>
            ))}
          </div>

          {activeTab === "overview" && (
            <div className="space-y-6">
              {/* Stats Cards */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                {[
                  { label: "Total Revenue", value: `${(summary?.totalRevenue ?? 0).toFixed(0)} SAR`, icon: DollarSign, color: "#22c55e" },
                  { label: "Total Orders", value: summary?.totalOrders ?? 0, icon: ShoppingBag, color: "#30B0D0" },
                  { label: "Pending", value: summary?.pendingOrders ?? 0, icon: Clock, color: "#f59e0b" },
                  { label: "Products", value: summary?.totalProducts ?? 0, icon: Package, color: "#EDE8E4" },
                ].map((stat) => (
                  <div key={stat.label} className="rounded-xl p-5" style={{ background: "rgba(237,232,228,0.05)" }}>
                    <div className="flex items-center justify-between mb-3">
                      <stat.icon size={20} style={{ color: stat.color }} />
                      <TrendingUp size={14} style={{ color: stat.color, opacity: 0.5 }} />
                    </div>
                    <p className="text-2xl font-bold" style={{ color: "#EDE8E4" }}>{stat.value}</p>
                    <p className="text-xs mt-1" style={{ color: "#EDE8E4", opacity: 0.5 }}>{stat.label}</p>
                  </div>
                ))}
              </div>

              {/* Charts Row */}
              <div className="grid lg:grid-cols-2 gap-6">
                {/* Revenue Chart */}
                <div className="rounded-xl p-6" style={{ background: "rgba(237,232,228,0.05)" }}>
                  <h3 className="font-bold mb-4" style={{ color: "#EDE8E4" }}>Revenue (Last 30 Days)</h3>
                  <ResponsiveContainer width="100%" height={250}>
                    <LineChart data={revenueByDate ?? []}>
                      <CartesianGrid strokeDasharray="3 3" stroke="rgba(237,232,228,0.1)" />
                      <XAxis dataKey="date" stroke="#EDE8E4" fontSize={12} tickFormatter={(v) => v.slice(5)} />
                      <YAxis stroke="#EDE8E4" fontSize={12} />
                      <Tooltip
                        contentStyle={{ background: "#0a1520", border: "1px solid rgba(237,232,228,0.1)", borderRadius: 8 }}
                        labelStyle={{ color: "#EDE8E4" }}
                      />
                      <Line type="monotone" dataKey="revenue" stroke="#30B0D0" strokeWidth={2} dot={{ fill: "#30B0D0", r: 3 }} />
                    </LineChart>
                  </ResponsiveContainer>
                </div>

                {/* Orders by Status */}
                <div className="rounded-xl p-6" style={{ background: "rgba(237,232,228,0.05)" }}>
                  <h3 className="font-bold mb-4" style={{ color: "#EDE8E4" }}>Orders by Status</h3>
                  <ResponsiveContainer width="100%" height={250}>
                    <PieChart>
                      <Pie
                        data={ordersByStatus ?? []}
                        cx="50%"
                        cy="50%"
                        innerRadius={60}
                        outerRadius={90}
                        paddingAngle={5}
                        dataKey="count"
                        nameKey="status"
                      >
                        {(ordersByStatus ?? []).map((_, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip contentStyle={{ background: "#0a1520", border: "1px solid rgba(237,232,228,0.1)", borderRadius: 8 }} />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Top Products */}
              <div className="rounded-xl p-6" style={{ background: "rgba(237,232,228,0.05)" }}>
                <h3 className="font-bold mb-4" style={{ color: "#EDE8E4" }}>Top Products</h3>
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr style={{ borderBottom: "1px solid rgba(237,232,228,0.1)" }}>
                        <th className="text-left py-3 px-4 text-xs font-medium uppercase" style={{ color: "#EDE8E4", opacity: 0.5 }}>Product</th>
                        <th className="text-right py-3 px-4 text-xs font-medium uppercase" style={{ color: "#EDE8E4", opacity: 0.5 }}>Sold</th>
                        <th className="text-right py-3 px-4 text-xs font-medium uppercase" style={{ color: "#EDE8E4", opacity: 0.5 }}>Revenue</th>
                      </tr>
                    </thead>
                    <tbody>
                      {(topProducts ?? []).map((p) => (
                        <tr key={p.productId} style={{ borderBottom: "1px solid rgba(237,232,228,0.05)" }}>
                          <td className="py-3 px-4 text-sm" style={{ color: "#EDE8E4" }}>{p.productName}</td>
                          <td className="py-3 px-4 text-sm text-right font-medium" style={{ color: "#30B0D0" }}>{p.totalSold}</td>
                          <td className="py-3 px-4 text-sm text-right" style={{ color: "#EDE8E4" }}>{Number(p.revenue).toFixed(2)} SAR</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Payment Methods */}
              <div className="rounded-xl p-6" style={{ background: "rgba(237,232,228,0.05)" }}>
                <h3 className="font-bold mb-4" style={{ color: "#EDE8E4" }}>Payment Methods</h3>
                <ResponsiveContainer width="100%" height={200}>
                  <BarChart data={paymentMethods ?? []}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(237,232,228,0.1)" />
                    <XAxis dataKey="method" stroke="#EDE8E4" fontSize={12} />
                    <YAxis stroke="#EDE8E4" fontSize={12} />
                    <Tooltip contentStyle={{ background: "#0a1520", border: "1px solid rgba(237,232,228,0.1)", borderRadius: 8 }} />
                    <Bar dataKey="count" fill="#30B0D0" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          )}

          {activeTab === "orders" && (
            <div className="space-y-6">
              {/* Filters */}
              <div className="flex flex-col sm:flex-row gap-4">
                <div className="flex-1 relative">
                  <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: "#EDE8E4", opacity: 0.4 }} />
                  <input
                    type="text"
                    placeholder="Search orders..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full pl-10 pr-4 py-3 rounded-xl text-sm outline-none"
                    style={{ background: "rgba(237,232,228,0.1)", color: "#EDE8E4" }}
                  />
                </div>
                <div className="relative">
                  <Filter size={16} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: "#EDE8E4", opacity: 0.4 }} />
                  <select
                    value={orderFilter}
                    onChange={(e) => setOrderFilter(e.target.value)}
                    className="pl-10 pr-8 py-3 rounded-xl text-sm outline-none appearance-none"
                    style={{ background: "rgba(237,232,228,0.1)", color: "#EDE8E4" }}
                  >
                    <option value="all">All Status</option>
                    <option value="pending">Pending</option>
                    <option value="confirmed">Confirmed</option>
                    <option value="processing">Processing</option>
                    <option value="shipped">Shipped</option>
                    <option value="delivered">Delivered</option>
                    <option value="cancelled">Cancelled</option>
                  </select>
                  <ChevronDown size={14} className="absolute right-3 top-1/2 -translate-y-1/2" style={{ color: "#EDE8E4", opacity: 0.4 }} />
                </div>
              </div>

              {/* Orders Table */}
              <div className="rounded-xl overflow-hidden" style={{ background: "rgba(237,232,228,0.05)" }}>
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr style={{ background: "rgba(237,232,228,0.05)" }}>
                        <th className="text-left py-3 px-4 text-xs font-medium uppercase" style={{ color: "#EDE8E4", opacity: 0.5 }}>Order</th>
                        <th className="text-left py-3 px-4 text-xs font-medium uppercase" style={{ color: "#EDE8E4", opacity: 0.5 }}>Customer</th>
                        <th className="text-left py-3 px-4 text-xs font-medium uppercase" style={{ color: "#EDE8E4", opacity: 0.5 }}>Total</th>
                        <th className="text-left py-3 px-4 text-xs font-medium uppercase" style={{ color: "#EDE8E4", opacity: 0.5 }}>Payment</th>
                        <th className="text-left py-3 px-4 text-xs font-medium uppercase" style={{ color: "#EDE8E4", opacity: 0.5 }}>Status</th>
                        <th className="text-right py-3 px-4 text-xs font-medium uppercase" style={{ color: "#EDE8E4", opacity: 0.5 }}>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {(filteredOrders ?? []).map((order) => (
                        <tr key={order.id} style={{ borderTop: "1px solid rgba(237,232,228,0.05)" }}>
                          <td className="py-3 px-4">
                            <p className="text-sm font-medium" style={{ color: "#30B0D0" }}>{order.orderNumber}</p>
                            <p className="text-xs" style={{ color: "#EDE8E4", opacity: 0.5 }}>{new Date(order.createdAt).toLocaleDateString()}</p>
                          </td>
                          <td className="py-3 px-4">
                            <p className="text-sm" style={{ color: "#EDE8E4" }}>{order.customerName}</p>
                            <p className="text-xs" style={{ color: "#EDE8E4", opacity: 0.5 }}>{order.customerPhone}</p>
                          </td>
                          <td className="py-3 px-4 text-sm font-medium" style={{ color: "#EDE8E4" }}>
                            {Number(order.total).toFixed(2)} SAR
                          </td>
                          <td className="py-3 px-4">
                            <span className="text-xs px-2 py-1 rounded-full" style={{
                              background: order.paymentMethod === "cod" ? "rgba(245,158,11,0.15)" : "rgba(34,197,94,0.15)",
                              color: order.paymentMethod === "cod" ? "#f59e0b" : "#22c55e",
                            }}>
                              {order.paymentMethod.toUpperCase()}
                            </span>
                          </td>
                          <td className="py-3 px-4">
                            <select
                              value={order.status}
                              onChange={(e) => updateStatus.mutate({ id: order.id, status: e.target.value as any })}
                              className="text-xs px-2 py-1 rounded-lg outline-none"
                              style={{
                                background: "rgba(237,232,228,0.1)",
                                color: "#EDE8E4",
                              }}
                            >
                              <option value="pending">Pending</option>
                              <option value="confirmed">Confirmed</option>
                              <option value="processing">Processing</option>
                              <option value="shipped">Shipped</option>
                              <option value="delivered">Delivered</option>
                              <option value="cancelled">Cancelled</option>
                            </select>
                          </td>
                          <td className="py-3 px-4 text-right">
                            <div className="flex items-center justify-end gap-2">
                              <button
                                onClick={() => navigate(`/order/success/${order.id}`)}
                                className="p-1.5 rounded-lg hover:bg-white/5 transition-colors"
                                style={{ color: "#EDE8E4", opacity: 0.5 }}
                              >
                                <Eye size={14} />
                              </button>
                              <button
                                onClick={() => {
                                  if (confirm("Delete this order?")) deleteOrder.mutate({ id: order.id });
                                }}
                                className="p-1.5 rounded-lg hover:bg-red-500/20 transition-colors"
                                style={{ color: "#ef4444", opacity: 0.5 }}
                              >
                                <XCircle size={14} />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                {(!filteredOrders || filteredOrders.length === 0) && (
                  <div className="text-center py-12">
                    <ShoppingBag size={32} className="mx-auto mb-3" style={{ color: "#EDE8E4", opacity: 0.3 }} />
                    <p style={{ color: "#EDE8E4", opacity: 0.5 }}>No orders found</p>
                  </div>
                )}
              </div>
            </div>
          )}

          {activeTab === "products" && (
            <div className="rounded-xl p-6" style={{ background: "rgba(237,232,228,0.05)" }}>
              <div className="flex items-center justify-between mb-6">
                <h3 className="font-bold" style={{ color: "#EDE8E4" }}>Products</h3>
                <button
                  className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm transition-colors hover:bg-white/5"
                  style={{ background: "rgba(48,176,208,0.15)", color: "#30B0D0" }}
                >
                  <Download size={14} />
                  Export CSV
                </button>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr style={{ borderBottom: "1px solid rgba(237,232,228,0.1)" }}>
                      <th className="text-left py-3 px-4 text-xs font-medium uppercase" style={{ color: "#EDE8E4", opacity: 0.5 }}>Product</th>
                      <th className="text-right py-3 px-4 text-xs font-medium uppercase" style={{ color: "#EDE8E4", opacity: 0.5 }}>Price</th>
                      <th className="text-right py-3 px-4 text-xs font-medium uppercase" style={{ color: "#EDE8E4", opacity: 0.5 }}>Inventory</th>
                      <th className="text-center py-3 px-4 text-xs font-medium uppercase" style={{ color: "#EDE8E4", opacity: 0.5 }}>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {(ordersList ?? []).slice(0, 5).map((_, i) => (
                      <tr key={i} style={{ borderBottom: "1px solid rgba(237,232,228,0.05)" }}>
                        <td className="py-3 px-4 text-sm" style={{ color: "#EDE8E4" }}>Loading...</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                <p className="text-center py-8 text-sm" style={{ color: "#EDE8E4", opacity: 0.5 }}>
                  Product management coming in next update. Use database to manage products.
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
