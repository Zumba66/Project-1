import React, { useState, useEffect } from "react";
import api from "./api";
import { useParams, useNavigate, Link } from "react-router-dom";
import { toast } from "react-toastify";
import { FiEdit2 } from "react-icons/fi";

export default function Edit() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [values, setValues] = useState({ title: "", description: "" });
  const [error, setError] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    async function load() {
      try {
        const res = await api.get(`/api/todos/${id}`);
        setValues(res.data);
        setError(null);
      } catch (err) {
        console.error(err);
        setError("Failed to load todo");
      }
    }
    load();
  }, [id]);

  async function handleSubmit(e) {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      const res = await api.put(`/api/todos/${id}`, values);
      console.log("updated", res.data);
      setError(null);
      toast.success("Todo updated");
      navigate(-1);
    } catch (err) {
      console.error(err);
      const msg = err?.response?.data?.message || err.message || "Failed to update todo";
      setError(msg);
      toast.error(msg);
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="container py-4">
      <div className="mb-4 p-3 bg-gradient" style={{ background: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)', borderRadius: '8px', color: 'white' }}>
        <div className="d-flex align-items-center gap-2">
          <FiEdit2 size={32} />
          <h1 className="h2 mb-0">Edit Todo</h1>
        </div>
        <p className="mb-0 mt-2 small opacity-75">Update your task details</p>
      </div>
      <div className="card mx-auto" style={{ maxWidth: "600px" }}>
        <div className="card-body">
          {error && <div className="alert alert-danger">{error}</div>}
          <button
            type="button"
            className="btn btn-outline-secondary mb-3"
            onClick={() => navigate(-1)}
          >
            ← Back to list
          </button>
          <form onSubmit={handleSubmit} className="todo-form">
            <div className="mb-3">
              <label className="form-label">Title</label>
              <input
                type="text"
                name="title"
                className="form-control"
                value={values.title}
                onChange={(e) =>
                  setValues({ ...values, [e.target.name]: e.target.value })
                }
                required
              />
            </div>

            <div className="mb-3">
              <label className="form-label">Description</label>
              <textarea
                name="description"
                className="form-control"
                value={values.description}
                onChange={(e) =>
                  setValues({ ...values, [e.target.name]: e.target.value })
                }
                rows={4}
              />
            </div>

            <button className="btn btn-success" type="submit" disabled={isSubmitting}>
              {isSubmitting ? "Updating..." : "Update todo"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
