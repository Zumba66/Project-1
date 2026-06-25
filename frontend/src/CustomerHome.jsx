import React from "react";

export default function CustomerHome() {
  // CSS Animation styles tailored for smooth material transitions
  const animationStyles = `
    @keyframes moveFromLeft {
      0% { transform: translateX(-100%); opacity: 0; }
      40% { transform: translateX(5%); opacity: 1; }
      50% { transform: translateX(0); opacity: 1; }
      60% { transform: translateX(5%); opacity: 1; }
      100% { transform: translateX(-100%); opacity: 0; }
    }

    @keyframes moveFromRight {
      0% { transform: translateX(100%); opacity: 0; }
      40% { transform: translateX(-5%); opacity: 1; }
      50% { transform: translateX(0); opacity: 1; }
      60% { transform: translateX(-5%); opacity: 1; }
      100% { transform: translateX(100%); opacity: 0; }
    }

    .animate-left {
      animation: moveFromLeft 8s ease-in-out infinite;
    }

    .animate-right {
      animation: moveFromRight 8s ease-in-out infinite;
    }
  `;

  return (
    <div
      className="container py-4 d-flex flex-column justify-content-between"
      style={{ minHeight: "85vh", overflowX: "hidden" }}
    >
      {/* Injecting CSS Animation styles */}
      <style>{animationStyles}</style>

      {/* MAIN CONTENT AREA WITH COLLIDING PREMIUM CONSTRUCTION IMAGES */}
      <div
        className="flex-grow-1 d-flex align-items-center justify-content-center my-4 position-relative"
        style={{ minHeight: "380px" }}
      >
        <div className="row w-100 justify-content-center align-items-center">
          {/* LEFT IMAGE - Premium Heavy Construction & Structural Materials */}
          <div className="col-md-5 d-flex justify-content-center animate-left mb-4 mb-md-0">
            <div
              className="p-2 rounded border border-secondary shadow-lg"
              style={{
                background: "rgba(255, 255, 255, 0.03)",
                backdropFilter: "blur(5px)",
              }}
            >
              <img
                src="https://images.unsplash.com/photo-1541888946425-d81bb19240f5?auto=format&fit=crop&w=500&q=80"
                alt="Premium Structural Materials"
                className="img-fluid rounded shadow"
                style={{ width: "100%", height: "260px", objectFit: "cover" }}
              />
              <div className="text-center text-white-50 small mt-2 fw-bold text-uppercase tracking-wider">
                🏗️ High-Grade Structural Materials
              </div>
            </div>
          </div>

          {/* CENTER DIVISION IMPACT EFFECT LINE */}
          <div className="col-md-1 d-none d-md-flex justify-content-center">
            <div
              style={{
                height: "120px",
                width: "2px",
                background: "linear-gradient(#00f2fe, #4facfe)",
                opacity: 0.5,
              }}
            ></div>
          </div>

          {/* RIGHT IMAGE - Modern Architectural Finishing & Building Elements */}
          <div className="col-md-5 d-flex justify-content-center animate-right">
            <div
              className="p-2 rounded border border-secondary shadow-lg"
              style={{
                background: "rgba(255, 255, 255, 0.03)",
                backdropFilter: "blur(5px)",
              }}
            >
              <img
                src="https://images.unsplash.com/photo-1504307651254-35680f356dfd?auto=format&fit=crop&w=500&q=80"
                alt="Modern Architectural Infrastructure"
                className="img-fluid rounded shadow"
                style={{ width: "100%", height: "260px", objectFit: "cover" }}
              />
              <div className="text-center text-white-50 small mt-2 fw-bold text-uppercase tracking-wider">
                📐 Modern Finishing & Engineering
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* MODERN DECORATED FOOTER */}
      <footer
        className="mt-5 p-4 rounded text-center border border-secondary shadow-lg"
        style={{
          background:
            "linear-gradient(135deg, rgba(20, 20, 20, 0.85) 0%, rgba(40, 40, 40, 0.85) 100%)",
          backdropFilter: "blur(12px)",
          boxShadow: "0 8px 32px 0 rgba(0, 0, 0, 0.37)",
        }}
      >
        <h1
          className="h4 mb-2 fw-bold"
          style={{
            background: "linear-gradient(45deg, #00f2fe 0%, #4facfe 100%)",
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
            letterSpacing: "1px",
          }}
        >
          Welcome to your Dashboard
        </h1>
        <p className="mb-0 text-muted small opacity-75">
          Please select a service from the main menu to begin.
        </p>
      </footer>
    </div>
  );
}
