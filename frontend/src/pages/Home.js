import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import productsData from "../components/products.json";
import {
  ShoppingBag,
  ShoppingCart,
  Zap,
  Search,
  Heart,
} from "lucide-react";
import "./Home.css";

function Home() {
  const [products, setProducts] = useState([]);
  const [filteredProducts, setFilteredProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeCategory, setActiveCategory] = useState("All");
  const [searchTerm, setSearchTerm] = useState("");
  const [sortOrder, setSortOrder] = useState("default");

  // Load saved cart items from localStorage
  const [cartItems, setCartItems] = useState(() => {
    try {
      const savedCart = localStorage.getItem("cartItems");
      return savedCart ? JSON.parse(savedCart) : [];
    } catch {
      return [];
    }
  });

  // Load saved wishlist items from localStorage
  const [wishlist, setWishlist] = useState(() => {
    try {
      const savedWishlist = localStorage.getItem("wishlist");
      return savedWishlist ? JSON.parse(savedWishlist) : [];
    } catch {
      return [];
    }
  });

  const categories = [
    "All",
    "Laptops",
    "Smartphones",
    "Audio",
    "Wearables",
    "Fashion",
    "Home",
    "Wishlist",
  ];

  const navigate = useNavigate();

  useEffect(() => {
    setProducts(productsData);
    setFilteredProducts(productsData);
    setLoading(false);
  }, []);

  useEffect(() => {
    let result = [...products];

    if (activeCategory === "Wishlist") {
      result = result.filter((p) => wishlist.includes(p.name));
    } else if (activeCategory !== "All") {
      result = result.filter((p) => p.category === activeCategory);
    }

    if (searchTerm) {
      result = result.filter((p) =>
        p.name.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    if (sortOrder === "low-to-high") {
      result.sort((a, b) => a.price - b.price);
    } else if (sortOrder === "high-to-low") {
      result.sort((a, b) => b.price - a.price);
    }

    setFilteredProducts(result);
  }, [activeCategory, searchTerm, sortOrder, products, wishlist]);

  // Save cart whenever its contents change
  useEffect(() => {
    localStorage.setItem("cartItems", JSON.stringify(cartItems));
  }, [cartItems]);

  // Save wishlist whenever its contents change
  useEffect(() => {
    localStorage.setItem("wishlist", JSON.stringify(wishlist));
  }, [wishlist]);

  const addToCart = (product) => {
    setCartItems((previousItems) => [...previousItems, product]);
    alert(`${product.name} added to cart!`);
  };

  const toggleWishlist = (productName) => {
    setWishlist((prev) =>
      prev.includes(productName)
        ? prev.filter((name) => name !== productName)
        : [...prev, productName]
    );
  };

  const handleCartClick = () => {
    if (cartItems.length === 0) {
      alert("Your cart is empty!");
      return;
    }

    navigate("/payment", {
      state: {
        product: cartItems[0],
        items: cartItems,
      },
    });
  };

  if (loading) {
    return (
      <div className="loader-screen">
        <div className="spinner"></div>
      </div>
    );
  }

  return (
    <div className="home-wrapper">
      <style>{`
        .nav-actions {
          display: flex;
          align-items: center;
          gap: 25px;
        }

        .cart-btn {
          position: relative;
          cursor: pointer;
          display: flex;
          align-items: center;
          transition: transform 0.2s;
        }

        .cart-btn:hover {
          transform: scale(1.1);
        }
      `}</style>

      <div className="blob blob-1"></div>
      <div className="blob blob-2"></div>

      <nav className="shop-nav">
        <div className="nav-brand">
          <ShoppingBag className="brand-icon" />
          <span>URBAN SHOP</span>
        </div>

        <div className="nav-search">
          <div className="search-box">
            <Search size={18} />
            <input
              placeholder="Search items..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>

        <div className="nav-actions">
          <div
            className="cart-btn"
            onClick={handleCartClick}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                handleCartClick();
              }
            }}
          >
            <ShoppingCart className="action-icon" size={24} />
            {cartItems.length > 0 && (
              <span className="cart-badge">{cartItems.length}</span>
            )}
          </div>
        </div>
      </nav>

      <div className="home-container">
        <div className="category-bar">
          {categories.map((cat) => (
            <button
              key={cat}
              className={`cat-pill ${
                activeCategory === cat ? "active" : ""
              }`}
              onClick={() => setActiveCategory(cat)}
            >
              {cat}
            </button>
          ))}
        </div>

       <header className="page-header">
          <div>
            <h1>{activeCategory} Collection</h1>
            <p>Showing {filteredProducts.length} premium items</p>
          </div>

          <select
            className="sort-select"
            value={sortOrder}
            onChange={(e) => setSortOrder(e.target.value)}
            aria-label="Sort products"
          >
            <option value="default">Sort: Featured</option>
            <option value="low-to-high">Price: Low to High</option>
            <option value="high-to-low">Price: High to Low</option>
          </select>
        </header>

        {filteredProducts.length === 0 ? (
          <div className="empty-state">
            <h3>
              {activeCategory === "Wishlist"
                ? "Your wishlist is empty"
                : "No products found"}
            </h3>
            <p>
              {activeCategory === "Wishlist"
                ? "Tap the heart icon on any product to save it here."
                : "Try adjusting your search or category filter."}
            </p>
            <button
              className="reset-btn"
              onClick={() => {
                setActiveCategory("All");
                setSearchTerm("");
                setSortOrder("default");
              }}
            >
              Show All Products
            </button>
          </div>
        ) : (
          <div className="product-grid">
            {/* your existing filteredProducts.map(...) */}
          </div>
        )}

        <div className="product-grid">
          {filteredProducts.map((product, index) => (
            <div
              key={product._id || index}
              className="product-card"
            >
              <div className="image-wrapper">
                <img src={product.image} alt={product.name} />
                <button
                  className={`wish-btn ${
                    wishlist.includes(product.name) ? "active" : ""
                  }`}
                  onClick={() => toggleWishlist(product.name)}
                  aria-label={`Save ${product.name} to wishlist`}
                >
                  <Heart
                    size={18}
                    fill={wishlist.includes(product.name) ? "#ef4444" : "none"}
                    color={
                      wishlist.includes(product.name)
                        ? "#ef4444"
                        : "currentColor"
                    }
                  />
                </button>
              </div>

              <div className="product-info">
                <span className="cat-tag">{product.category}</span>
                <h3>{product.name}</h3>
                <p className="desc-text">{product.description}</p>

                <div className="card-footer">
                  <div className="price-tag">
                    ₹{product.price.toLocaleString("en-IN")}
                  </div>

                  <div className="button-row">
                    <button
                      className="add-btn"
                      onClick={() => addToCart(product)}
                    >
                      + Cart
                    </button>

                    <button
                      className="buy-btn"
                      onClick={() =>
                        navigate("/payment", {
                          state: { product },
                        })
                      }
                    >
                      <Zap size={14} fill="currentColor" />
                      Buy Now
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default Home;