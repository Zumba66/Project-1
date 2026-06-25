import React from "react";
import { FiTrash2, FiEdit2 } from "react-icons/fi";

export default function CartItem({ item, onRemove, onEdit }) {
  if (!item) return null;

  return (
    <div className="card mb-3 shadow-sm">
      <div className="card-body">
        <div className="d-flex justify-content-between align-items-start">
          <div>
            <h5 className="card-title mb-1">Material: {item.material_name || `#${item.material_id}`}</h5>
            <p className="text-muted mb-2">Cart Item ID: {item.id}</p>
            <div className="d-flex flex-wrap gap-3 mb-2">
              <span className="badge bg-primary">Material ID: {item.material_id}</span>
              <span className="badge bg-secondary">Quantity: {item.quantity}</span>
              <span className="badge bg-info text-dark">Unit Price: ${item.unit_price.toFixed(2)}</span>
            </div>
            <p className="mb-0 fw-semibold">Subtotal: ${item.subtotal.toFixed(2)}</p>
          </div>

          <div className="d-flex gap-2">
            {onEdit && (
              <button
                className="btn btn-sm btn-outline-primary"
                onClick={() => onEdit(item)}
                type="button"
              >
                <FiEdit2 size={16} />
              </button>
            )}
            {onRemove && (
              <button
                className="btn btn-sm btn-outline-danger"
                onClick={() => onRemove(item.id)}
                type="button"
              >
                <FiTrash2 size={16} />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
