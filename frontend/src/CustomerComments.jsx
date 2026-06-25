import React, { useEffect, useState } from "react";
import api from "./api";
import {
  FiMessageSquare,
  FiClock,
  FiCornerDownRight,
  FiCpu,
  FiTrash2,
  FiSend,
} from "react-icons/fi";

export default function UserCommentsPage() {
  const [myComments, setMyComments] = useState([]);
  const [newComment, setNewComment] = useState("");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);

  // 1. Function ya kuvuta comment zote kutoka kwenye database
  const fetchMyComments = async () => {
    try {
      const res = await api.get("/api/customer/my-comments");
      setMyComments(res.data);
    } catch (err) {
      setError(
        err.response?.data?.message || "Failed to load your feedback history",
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMyComments();
  }, []);

  // 2. Function ya ku-post comment mpya na kujisasisha hapo hapo
  const handlePostComment = async (e) => {
    e.preventDefault();
    if (!newComment.trim()) return;

    setSubmitting(true);
    try {
      await api.post("/api/comments", { comment: newComment });
      setNewComment(""); // Kusafisha kisanduku cha maandishi baada ya kutuma

      // MUHIMU: Tunavuta data tena ili comment mpya ionekane sekunde hiyo hiyo!
      await fetchMyComments();

      alert("Comment posted successfully!");
    } catch (err) {
      alert(err.response?.data?.message || "Failed to post comment");
    }
    {
      setSubmitting(false);
    }
  };

  const handleDeleteMyComment = async (commentId) => {
    if (!window.confirm("Are you sure you want to delete this feedback?"))
      return;
    try {
      await api.delete(`/api/comments/${commentId}`);
      alert("Feedback deleted successfully");
      fetchMyComments(); // Inasafisha screen baada ya kufuta
    } catch (err) {
      alert(err.response?.data?.message || "Failed to delete feedback");
    }
  };

  return (
    <div className="container py-4">
      {/* Kichwa cha Ukurasa */}
      <div
        className="p-4 rounded mb-4"
        style={{
          background: "linear-gradient(135deg, #11998e 0%, #38ef7d 100%)",
          color: "white",
        }}
      >
        <div className="d-flex align-items-center gap-3">
          <FiMessageSquare size={32} />
          <div>
            <h1 className="h3 mb-1">Customer Feedback Portal</h1>
            <p className="mb-0 small opacity-75">
              Share your thoughts, suggestions, or complaints with us.
            </p>
          </div>
        </div>
      </div>

      {/* SEHEMU YA KUTUMA COMMENT MPYA */}
      <div className="card shadow-sm p-4 mb-4 border-0">
        <h5 className="mb-3 text-dark fw-bold">Leave a Comment</h5>
        <form onSubmit={handlePostComment}>
          <div className="mb-3">
            <textarea
              className="form-control"
              rows="3"
              placeholder="Write your feedback here..."
              value={newComment}
              onChange={(e) => setNewComment(e.target.value)}
              required
            ></textarea>
          </div>
          <button
            type="submit"
            className="btn btn-success d-flex align-items-center gap-2"
            disabled={submitting}
          >
            <FiSend /> {submitting ? "Posting..." : "Submit Feedback"}
          </button>
        </form>
      </div>

      {/* SEHEMU YA HISTORIA YA MAONI YAKE */}
      <h5 className="mb-3 text-dark fw-bold">Your Feedback History</h5>

      {loading && <div className="alert alert-info">Loading history...</div>}
      {error && <div className="alert alert-danger">{error}</div>}

      {!loading && !error && (
        <div className="row g-3">
          {myComments.length ? (
            myComments.map((comment) => (
              <div className="col-12" key={comment.id}>
                <div className="card shadow-sm border-0 p-3 position-relative">
                  <div className="d-flex justify-content-between align-items-center mb-2">
                    <span className="text-muted small">
                      <FiClock className="me-1" />{" "}
                      {new Date(comment.created_at).toLocaleDateString()}
                    </span>
                    <button
                      className="btn btn-sm btn-link text-danger p-0"
                      onClick={() => handleDeleteMyComment(comment.id)}
                    >
                      <FiTrash2 size={18} />
                    </button>
                  </div>

                  <p className="text-dark bg-light p-3 rounded mb-2">
                    "{comment.comment}"
                  </p>

                  {comment.admin_reply ? (
                    <div className="p-3 border-start border-success border-3 bg-light ms-4 rounded">
                      <div className="d-flex align-items-center gap-1 text-success fw-bold small mb-1">
                        <FiCpu size={14} /> Official Support Response:
                      </div>
                      <p className="text-secondary mb-0 small">
                        {comment.admin_reply}
                      </p>
                    </div>
                  ) : (
                    <div className="text-muted small ms-4 italic">
                      <FiCornerDownRight className="me-1" /> Awaiting admin
                      response...
                    </div>
                  )}
                </div>
              </div>
            ))
          ) : (
            <div className="text-center py-4 text-muted card shadow-sm border-0">
              <h5 className="mt-3">No comments yet.</h5>
              <p className="mb-3">Share your feedback above.</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
