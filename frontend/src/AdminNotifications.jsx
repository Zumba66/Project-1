import React, { useEffect, useState } from "react";
import api from "./api";
import {
  FiMessageSquare,
  FiUser,
  FiClock,
  FiMail,
  FiCornerDownRight,
  FiSend,
  FiTrash2,
  FiCheckCircle,
} from "react-icons/fi";

export default function AdminViewComments() {
  const [comments, setComments] = useState([]);
  const [replyTexts, setReplyTexts] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // 1. Kazi ya kuvuta maoni yote kutoka Backend
  const fetchUserComments = async () => {
    try {
      const res = await api.get("/api/admin/comments");
      setComments(res.data);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load user comments");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUserComments();
  }, []);

  // 2. Kazi ya kutuma jibu la Admin (Action)
  const handleReplySubmit = async (commentId) => {
    const text = replyTexts[commentId];
    if (!text?.trim()) return;

    try {
      await api.put(`/api/admin/comments/${commentId}/reply`, {
        admin_reply: text,
      });
      alert("Reply sent successfully!");
      setReplyTexts({ ...replyTexts, [commentId]: "" }); // Kusafisha input
      fetchUserComments(); // Kujisafisha (refresh) kwenye skrini papo hapo
    } catch (err) {
      alert(err.response?.data?.message || "Failed to send reply");
    }
  };

  // 3. Kazi ya kufuta comment (Delete)
  const handleDeleteComment = async (commentId) => {
    if (!window.confirm("Are you sure you want to delete this comment?"))
      return;

    try {
      await api.delete(`/api/comments/${commentId}`);
      alert("Comment deleted successfully");
      fetchUserComments(); // Kujisafisha (refresh) kwenye skrini papo hapo
    } catch (err) {
      alert(err.response?.data?.message || "Failed to delete comment");
    }
  };

  return (
    <div className="container py-4">
      {/* Kichwa cha Dashboard ya Admin */}
      <div
        className="p-4 rounded mb-4"
        style={{
          background: "linear-gradient(135deg, #2c3e50 0%, #1abc9c 100%)",
          color: "white",
        }}
      >
        <div className="d-flex align-items-center gap-3">
          <FiMessageSquare size={32} />
          <div>
            <h1 className="h3 mb-1">User Feedback & Moderation</h1>
            <p className="mb-0 small opacity-75">
              Manage customer feedback, reply to queries, and moderate comments.
            </p>
          </div>
        </div>
      </div>

      {loading && (
        <div className="alert alert-info">Fetching user comments...</div>
      )}
      {error && <div className="alert alert-danger">{error}</div>}

      {!loading && !error && (
        <div className="card shadow-sm p-3 border-0">
          {comments.length ? (
            <div className="table-responsive">
              <table className="table table-hover align-middle">
                <thead className="table-light">
                  <tr>
                    <th style={{ width: "25%" }}>User Details</th>
                    <th style={{ width: "45%" }}>Message & Reply Status</th>
                    <th style={{ width: "20%" }}>Action</th>
                    <th style={{ width: "10%" }} className="text-center">
                      Delete
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {comments.map((comment) => (
                    <tr key={comment.id}>
                      {/* 1. USER DETAILS */}
                      <td>
                        <div className="fw-bold text-dark">
                          <FiUser className="me-1 text-muted" />{" "}
                          {comment.user_name || `User #${comment.user_id}`}
                        </div>
                        <small className="text-muted d-block mt-1">
                          <FiMail className="me-1" />{" "}
                          {comment.user_email || "N/A"}
                        </small>
                      </td>

                      {/* 2. MESSAGE & REPLY STATUS */}
                      <td>
                        {/* Maoni ya User */}
                        <div
                          className="text-secondary p-2 bg-light rounded mb-2"
                          style={{ fontSize: "0.95rem" }}
                        >
                          "{comment.comment}"
                        </div>

                        {/* Jibu la Admin kama lipo au hakuna */}
                        {comment.admin_reply ? (
                          <div className="ms-3 text-success small d-flex gap-1 align-items-start bg-light p-2 rounded border-start border-success border-3">
                            <FiCornerDownRight className="mt-1 flex-shrink-0" />
                            <div>
                              <strong className="text-success">
                                <FiCheckCircle size={12} /> Replied:
                              </strong>{" "}
                              {comment.admin_reply}
                              <div
                                className="text-muted"
                                style={{ fontSize: "0.75rem" }}
                              >
                                <FiClock size={10} />{" "}
                                {new Date(comment.replied_at).toLocaleString()}
                              </div>
                            </div>
                          </div>
                        ) : (
                          <span
                            className="badge bg-warning text-dark small ms-2"
                            style={{ fontSize: "0.75rem" }}
                          >
                            Awaiting Reply
                          </span>
                        )}

                        <div
                          className="text-muted mt-1 px-2"
                          style={{ fontSize: "0.75rem" }}
                        >
                          <FiClock size={12} /> Posted:{" "}
                          {new Date(comment.created_at).toLocaleString()}
                        </div>
                      </td>

                      {/* 3. ACTION (Kujibu Comment) */}
                      <td>
                        <div className="input-group input-group-sm">
                          <input
                            type="text"
                            className="form-control"
                            placeholder={
                              comment.admin_reply
                                ? "Update reply..."
                                : "Type a reply..."
                            }
                            value={replyTexts[comment.id] || ""}
                            onChange={(e) =>
                              setReplyTexts({
                                ...replyTexts,
                                [comment.id]: e.target.value,
                              })
                            }
                          />
                          <button
                            className="btn btn-primary d-flex align-items-center"
                            type="button"
                            onClick={() => handleReplySubmit(comment.id)}
                            disabled={!replyTexts[comment.id]?.trim()}
                          >
                            <FiSend />
                          </button>
                        </div>
                      </td>

                      {/* 4. DELETE (Kufuta Comment) */}
                      <td className="text-center">
                        <button
                          className="btn btn-sm btn-outline-danger"
                          onClick={() => handleDeleteComment(comment.id)}
                          title="Delete Comment"
                        >
                          <FiTrash2 />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="text-center py-5 text-muted">
              <h5>No user comments found.</h5>
              <p className="small mb-0">
                All customer feedback has been cleared or none has been posted
                yet.
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
