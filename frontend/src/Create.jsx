import React, { useState } from "react";
import api from "./api";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { FiPlus } from "react-icons/fi";

export default function Create() {
  const [values, setValues] = useState({
    title: "",
    description: "",
  });
  const [error, setError] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const navigate = useNavigate();

  async function handleSubmit(e) {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      const res = await api.post("/api/todos", values);
      console.log("created", res.data);
      toast.success("Todo created");
      setError(null);
      navigate(-1);
    } catch (err) {
      console.error(err);
      const msg = err?.response?.data?.message || err.message || "Failed to create todo";
      setError(msg);
      toast.error(msg);
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="container py-4">
      <div className="mb-4 p-3 bg-gradient" style={{ background: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)', borderRadius: '8px', color: 'white' }}>
        <div className="d-flex align-items-center gap-2">
          <FiPlus size={32} />
          <h1 className="h2 mb-0">Create New Todo</h1>
        </div>
        <p className="mb-0 mt-2 small opacity-75">Add a new task to your list</p>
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
              {isSubmitting ? "Creating..." : "Create todo"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
