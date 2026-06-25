import React, { useEffect, useState } from "react";
import { FiTool, FiEdit, FiTrash2, FiPlus, FiX } from "react-icons/fi";
import api from "./api";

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

export default function AdminMaterials() {
  const [materials, setMaterials] = useState([]);
  const [form, setForm] = useState({
    name: "",
    description: "",
    price: "",
    image_url: "",
  });
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  async function loadMaterials() {
    setLoading(true);
    setError(null);
    try {
      const res = await api.get("/api/materials");
      setMaterials(Array.isArray(res.data) ? res.data : []);
    } catch (err) {
      console.error(err);
      setError(
        err.response?.data?.message ||
          err.message ||
          "Failed to load materials.",
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadMaterials();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleEditSelect = (material) => {
    setEditingId(material.id);
    setForm({
      name: material.name,
      description: material.description || "",
      price: material.price,
      image_url: material.image_url || "",
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);

    try {
      const payload = {
        name: form.name.trim(),
        description: form.description.trim(),
        price: parseFloat(form.price),
        image_url: form.image_url,
      };

      if (!payload.name || Number.isNaN(payload.price)) {
        throw new Error("Name and numeric price are required.");
      }

      if (editingId) {
        const res = await api.put(`/api/materials/${editingId}`, payload);
        if (res.data) {
          setMaterials((prev) =>
            prev.map((m) => (m.id === editingId ? res.data : m)),
          );
          setEditingId(null);
          setForm({ name: "", description: "", price: "", image_url: "" });
        }
      } else {
        const res = await api.post("/api/materials", payload);
        if (res.data) {
          setMaterials((prev) => [...prev, res.data]);
        }
        setForm({ name: "", description: "", price: "", image_url: "" });
      }
    } catch (err) {
      console.error(err);
      setError(
        err.response?.data?.message ||
          err.message ||
          "Unable to save material.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleCancelEdit = () => {
    setEditingId(null);
    setForm({ name: "", description: "", price: "", image_url: "" });
  };

  const handleDelete = async (id) => {
    if (
      window.confirm(
        "Are you sure you want to permanently delete this material from the database?",
      )
    ) {
      setError(null);
      try {
        await api.delete(`/api/materials/${id}`);
        setMaterials((prevMaterials) =>
          prevMaterials.filter((m) => m.id !== id),
        );
      } catch (err) {
        console.error(err);
        setError(
          err.response?.data?.message ||
            err.message ||
            "Failed to delete material from database.",
        );
      }
    }
  };

  return (
    <div className="admin-materials">
      <div
        className="mb-4 p-3 bg-gradient rounded"
        style={{
          background: "linear-gradient(135deg, #fa709a 0%, #fee140 100%)",
          color: "white",
        }}
      >
        <div className="d-flex align-items-center gap-2">
          <FiTool size={28} />
          <h1 className="h3 mb-0">Materials Management</h1>
        </div>
      </div>

      <div className="admin-card mb-4">
        <div className="d-flex justify-content-between align-items-center mb-3">
          <h5 className="mb-0">
            {editingId ? "Edit Material" : "Add New Material"}
          </h5>
          {editingId && (
            <button
              className="btn btn-sm btn-secondary"
              onClick={handleCancelEdit}
            >
              <FiX size={14} /> Cancel Edit
            </button>
          )}
        </div>

        {error && <div className="alert alert-danger">{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="row g-3">
            <div className="col-md-3">
              <label className="form-label">Name</label>
              <input
                name="name"
                value={form.name}
                onChange={handleChange}
                className="form-control"
                placeholder="place order"
                required
              />
            </div>
            <div className="col-md-3">
              <label className="form-label">Price</label>
              <input
                name="price"
                value={form.price}
                onChange={handleChange}
                type="number"
                step="0.01"
                className="form-control"
                placeholder="place order"
                required
              />
            </div>
            <div className="col-md-3">
              <label className="form-label">Image</label>
              <select
                name="image_url"
                value={form.image_url}
                onChange={handleChange}
                className="form-select"
              >
                <option value="">Select an image</option>
                {assetImages.map((image) => (
                  <option key={image.file} value={image.file}>
                    {image.file}
                  </option>
                ))}
              </select>
              {form.image_url && assetMap[form.image_url] && (
                <div className="mt-2">
                  <img
                    src={assetMap[form.image_url]}
                    alt={form.image_url}
                    style={{
                      width: 120,
                      height: 80,
                      objectFit: "cover",
                      borderRadius: 8,
                    }}
                  />
                </div>
              )}
            </div>
            <div className="col-md-3">
              <label className="form-label">Description</label>
              <input
                name="description"
                value={form.description}
                onChange={handleChange}
                className="form-control"
                placeholder="place order"
              />
            </div>
          </div>
          <div className="mt-3">
            <button
              type="submit"
              className="btn btn-primary"
              disabled={submitting}
            >
              <FiPlus size={16} />{" "}
              {submitting
                ? "Saving..."
                : editingId
                  ? "Update Material"
                  : "Add Material"}
            </button>
          </div>
        </form>
      </div>

      <div className="admin-card">
        <div className="table-responsive">
          <table className="table table-hover">
            <thead>
              <tr>
                <th>Material Name</th>
                <th>Description</th>
                <th>Price</th>
                <th>Image</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {Array.isArray(materials) && materials.length ? (
                materials.map((material) => (
                  <tr
                    key={material.id}
                    className={editingId === material.id ? "table-warning" : ""}
                  >
                    <td>{material.name}</td>
                    <td>{material.description || "—"}</td>
                    <td>${parseFloat(material.price || 0).toFixed(2)}</td>
                    <td>
                      {material.image_url && assetMap[material.image_url] ? (
                        <img
                          src={assetMap[material.image_url]}
                          alt={material.name}
                          style={{
                            width: 80,
                            height: 50,
                            objectFit: "cover",
                            borderRadius: 6,
                          }}
                        />
                      ) : (
                        "No image"
                      )}
                    </td>
                    <td>
                      <button
                        className="btn btn-sm btn-outline-primary me-2"
                        onClick={() => handleEditSelect(material)}
                        type="button"
                      >
                        <FiEdit size={16} />
                      </button>
                      <button
                        className="btn btn-sm btn-outline-danger"
                        onClick={() => handleDelete(material.id)}
                        type="button"
                      >
                        <FiTrash2 size={16} />
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="5" className="text-center text-muted py-4">
                    {loading
                      ? "Loading materials..."
                      : "No materials available."}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
