import { useEffect, useRef, useState } from "react";
import { useNavigate, useLocation } from "react-router";
import { navigationConfig } from "../config";
import { useCartStore } from "@/stores/cartStore";
import { ShoppingCart, Menu, X } from "lucide-react";

export default function Navigation() {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const navRef = useRef<HTMLElement>(null);
  const navigate = useNavigate();
  const location = useLocation();
  const itemCount = useCartStore((s) => s.getItemCount());
  const isHome = location.pathname === "/";

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 80);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const handleNavClick = (id: string) => {
    if (isHome) {
      const el = document.getElementById(id);
      if (el) el.scrollIntoView({ behavior: "smooth" });
    } else {
      navigate("/#" + id);
    }
    setMenuOpen(false);
  };

  if (!navigationConfig.brandMark && navigationConfig.links.length === 0) {
    return null;
  }

  return (
    <nav
      ref={navRef}
      style={{
        position: "fixed",
        top: 0,
        left: 0,
        width: "100%",
        zIndex: 100,
        padding: "20px 4vw",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        transition: "background-color 0.5s ease",
        backgroundColor: scrolled ? "rgba(5, 10, 15, 0.85)" : "transparent",
        backdropFilter: scrolled ? "blur(12px)" : "none",
        WebkitBackdropFilter: scrolled ? "blur(12px)" : "none",
      }}
    >
      {/* Brand */}
      <button
        onClick={() => navigate("/")}
        className="font-serif-display"
        style={{
          fontSize: "18px",
          fontWeight: 400,
          letterSpacing: "0.15em",
          color: "#FFFFFF",
          background: "none",
          border: "none",
          cursor: "pointer",
        }}
      >
        {navigationConfig.brandMark}
      </button>

      {/* Desktop Nav */}
      <div className="hidden md:flex items-center gap-8">
        {navigationConfig.links.map((item) => (
          <button
            key={item.targetId}
            onClick={() => handleNavClick(item.targetId)}
            className="font-sans-body"
            style={{
              background: "none",
              border: "none",
              color: "#FFFFFF",
              opacity: 0.6,
              fontSize: "13px",
              letterSpacing: "0.08em",
              cursor: "pointer",
              transition: "opacity 0.4s ease",
              padding: 0,
              textTransform: "uppercase",
            }}
            onMouseEnter={(e) => { (e.target as HTMLElement).style.opacity = "1"; }}
            onMouseLeave={(e) => { (e.target as HTMLElement).style.opacity = "0.6"; }}
          >
            {item.label}
          </button>
        ))}

        {/* Cart Icon */}
        <button
          onClick={() => navigate("/cart")}
          className="relative p-2 rounded-lg transition-colors hover:bg-white/10"
          style={{ color: "#FFFFFF" }}
        >
          <ShoppingCart size={20} />
          {itemCount > 0 && (
            <span
              className="absolute -top-1 -right-1 w-5 h-5 rounded-full flex items-center justify-center text-xs font-bold"
              style={{ background: "#30B0D0", color: "#050A0F", fontSize: "10px" }}
            >
              {itemCount}
            </span>
          )}
        </button>
      </div>

      {/* Mobile Menu Button */}
      <div className="flex md:hidden items-center gap-4">
        <button
          onClick={() => navigate("/cart")}
          className="relative p-2"
          style={{ color: "#FFFFFF" }}
        >
          <ShoppingCart size={20} />
          {itemCount > 0 && (
            <span
              className="absolute -top-1 -right-1 w-5 h-5 rounded-full flex items-center justify-center text-xs font-bold"
              style={{ background: "#30B0D0", color: "#050A0F", fontSize: "10px" }}
            >
              {itemCount}
            </span>
          )}
        </button>
        <button
          onClick={() => setMenuOpen(!menuOpen)}
          className="p-2"
          style={{ color: "#FFFFFF" }}
        >
          {menuOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      {/* Mobile Menu */}
      {menuOpen && (
        <div
          className="absolute top-full left-0 w-full md:hidden py-6 px-6 space-y-4"
          style={{
            background: "rgba(5, 10, 15, 0.95)",
            backdropFilter: "blur(12px)",
          }}
        >
          {navigationConfig.links.map((item) => (
            <button
              key={item.targetId}
              onClick={() => handleNavClick(item.targetId)}
              className="block w-full text-left py-2 font-sans-body"
              style={{
                background: "none",
                border: "none",
                color: "#FFFFFF",
                fontSize: "14px",
                letterSpacing: "0.08em",
                cursor: "pointer",
                textTransform: "uppercase",
              }}
            >
              {item.label}
            </button>
          ))}
        </div>
      )}
    </nav>
  );
}
