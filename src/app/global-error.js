"use client";

export default function GlobalError({ reset }) {
  return (
    <html lang="en">
      <body
        style={{
          margin: 0,
          minHeight: "100vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: "#FAF8F5",
          color: "#1C1917",
          fontFamily: "system-ui, -apple-system, sans-serif",
          padding: "1.5rem",
        }}
      >
        <div
          style={{
            maxWidth: "28rem",
            width: "100%",
            backgroundColor: "#FFFFFF",
            border: "1px solid #E6DFD3",
            borderRadius: "1rem",
            padding: "2rem",
            textAlign: "center",
            boxShadow: "0 4px 20px rgba(28, 25, 23, 0.06)",
          }}
        >
          <h1
            style={{
              fontSize: "1.5rem",
              fontWeight: 600,
              margin: "0 0 0.75rem",
            }}
          >
            Unexpected Application Error
          </h1>
          <p
            style={{
              fontSize: "0.9rem",
              color: "#57534E",
              lineHeight: 1.6,
              margin: "0 0 1.5rem",
            }}
          >
            DineDeck ran into an unexpected error. Please retry or return to the
            home page.
          </p>
          <div
            style={{
              display: "flex",
              gap: "0.75rem",
              justifyContent: "center",
              flexWrap: "wrap",
            }}
          >
            <button
              type="button"
              onClick={() => reset()}
              style={{
                backgroundColor: "#B45309",
                color: "#FFFBEB",
                border: "none",
                borderRadius: "0.5rem",
                padding: "0.6rem 1.1rem",
                fontSize: "0.875rem",
                fontWeight: 600,
                cursor: "pointer",
              }}
            >
              Try Again
            </button>
            <button
              type="button"
              onClick={() => {
                window.location.assign("/");
              }}
              style={{
                backgroundColor: "transparent",
                color: "#1C1917",
                border: "1px solid #E6DFD3",
                borderRadius: "0.5rem",
                padding: "0.6rem 1.1rem",
                fontSize: "0.875rem",
                fontWeight: 500,
                cursor: "pointer",
              }}
            >
              Back to Home
            </button>
          </div>
        </div>
      </body>
    </html>
  );
}
