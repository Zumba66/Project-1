import React, { useEffect, useState } from "react";
import { useCart } from "./CartContext";
import api from "./api";
import { FiBox } from "react-icons/fi";
import { useStats } from "./StatsContext.jsx";

const assetImages = Object.entries(
  import.meta.glob("./assets/*.{jpg,jpeg,png,svg}", { eager: true }),
)
  .map(([path, mod]) => ({
    file: path.split("/").pop(),
    src: mod.default || mod,
  }))
  .sort((a, b) => a.file.localeCompare(b.file, undefined, { numeric: true }));

const assetMap = Object.fromEntries(
  assetImages.map(({ file, src }) => [file, src]),
);

export default function CustomerMaterials() {
  const { addCart } = useCart();
  const [materials, setMaterials] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [cartMessage, setCartMessage] = useState(null);
  const [addingMaterialId, setAddingMaterialId] = useState(null);

  useEffect(() => {
    async function fetchMaterials() {
      try {
        const res = await api.get("/api/materials");
        setMaterials(res.data || []);
      } catch (err) {
        console.error(err);
        setError(
          err.response?.data?.message ||
            err.message ||
            "Failed to load materials",
        );
      } finally {
        setLoading(false);
      }
    }
    fetchMaterials();
  }, []);

  const { loadCustomerStats } = useStats();

  const handleAddToCart = async (material) => {
    setCartMessage(null);
    setAddingMaterialId(material.id);

    try {
      // Direct post to cart_item. Backend automatically handles order generation safely.
      const res = await api.post("/api/cart_item", {
        material_id: material.id,
        quantity: 1,
        unit_price: material.price,
      });

      setCartMessage({
        type: "success",
        text: `Added ${material.name} to cart.`,
      });

      console.log("cart item response", res.data);

      // Update stats and context if they exist
      if (typeof loadCustomerStats === "function") await loadCustomerStats();
      if (typeof addCart === "function") addCart(material);
    } catch (err) {
      console.error(err);
      setCartMessage({
        type: "danger",
        text:
          err.response?.data?.message || err.message || "Failed to add to cart",
      });
    } finally {
      setAddingMaterialId(null);
    }
  };

  return (
    <div className="container py-4">
      <div
        className="p-4 rounded mb-4"
        style={{
          background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
          color: "white",
        }}
      >
        <div className="d-flex align-items-center gap-3 mb-2">
          <FiBox size={20} />
          <div>
            <h1 className="h3 mb-1">Materials Catalog</h1>
          </div>
        </div>
      </div>

      {loading && <div className="alert alert-info">Loading materials...</div>}
      {error && <div className="alert alert-danger">{error}</div>}
      {cartMessage && (
        <div className={`alert alert-${cartMessage.type}`} role="alert">
          {cartMessage.text}
        </div>
      )}

      {!loading && !error && (
        <div className="materials-grid">
          {materials.map((material) => (
            <div key={material.id} className="material-card">
              <img
                src={
                  assetMap[material.image_url] ||
                  "https://via.placeholder.com/400x250?text=No+Image"
                }
                alt={material.name}
              />
              <div className="material-card-body">
                <h2 className="material-card-title">{material.name}</h2>
                <p className="material-card-description">
                  {material.description}
                </p>
                <div className="material-card-footer">
                  <span className="material-price">
                    ${parseFloat(material.price).toFixed(2)}
                  </span>
                  <button
                    className="material-action btn btn-primary btn-sm"
                    type="button"
                    disabled={addingMaterialId === material.id}
                    onClick={() => handleAddToCart(material)}
                  >
                    {addingMaterialId === material.id
                      ? "Adding..."
                      : "Add to Cart"}
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
