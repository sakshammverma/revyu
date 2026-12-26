"use client";

// Last resort when the root layout itself fails. It replaces the whole
// document, so global CSS and fonts are not available: inline styles only.
export default function GlobalError({ error, retry }: { error: Error & { digest?: string }; retry: () => void }) {
  return (
    <html lang="en">
      <body style={{ margin: 0, fontFamily: "system-ui, sans-serif", background: "#f5f7f6", color: "#14241c" }}>
        <title>Something went wrong — Revyu</title>
        <main style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", padding: 16 }}>
          <div
            role="alert"
            style={{ background: "#fff", border: "1px solid #e4e3df", borderRadius: 16, padding: 32, maxWidth: 420, textAlign: "center" }}
          >
            <h1 style={{ fontSize: 22, margin: 0 }}>Something went wrong</h1>
            <p style={{ fontSize: 14, color: "#5a564e", marginTop: 8 }}>Please try again in a moment.</p>
            <button
              onClick={() => retry()}
              style={{ marginTop: 20, minHeight: 48, width: "100%", border: 0, borderRadius: 8, background: "#14241c", color: "#fff", fontSize: 16, fontWeight: 600, cursor: "pointer" }}
            >
              Try again
            </button>
            {error.digest && <p style={{ fontSize: 12, color: "#6e797b", marginTop: 16 }}>Reference: {error.digest}</p>}
          </div>
        </main>
      </body>
    </html>
  );
}
