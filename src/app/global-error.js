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
          backgroundColor: "#F8F5EF",
          color: "#252B27",
          fontFamily: "system-ui, -apple-system, sans-serif",
          padding: "1.5rem",
        }}
      >
        <div
          style={{
            maxWidth: "28rem",
            width: "100%",
            backgroundColor: "#FFFFFF",
            border: "1px solid #E5DFD3",
            borderRadius: "1rem",
            padding: "2rem",
            textAlign: "center",
            boxShadow: "0 8px 28px rgba(24, 61, 50, 0.08)",
          }}
        >
          <p
            style={{
              fontSize: "0.75rem",
              fontWeight: 600,
              letterSpacing: "0.18em",
              textTransform: "uppercase",
              color: "#C6A36A",
              margin: "0 0 0.5rem",
            }}
          >
            DineDeck
          </p>
          <h1
            style={{
              fontSize: "1.5rem",
              fontWeight: 600,
              color: "#183D32",
              margin: "0 0 0.75rem",
            }}
          >
            Unexpected Application Error
          </h1>
          <p
            style={{
              fontSize: "0.9rem",
              color: "#5B645E",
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
                backgroundColor: "#B85C42",
                color: "#F8F5EF",
                border: "none",
                borderRadius: "0.5rem",
                padding: "0.65rem 1.25rem",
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
                color: "#183D32",
                border: "1px solid #DFD8CA",
                borderRadius: "0.5rem",
                padding: "0.65rem 1.25rem",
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
