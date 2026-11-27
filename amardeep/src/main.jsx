import React, { Component } from "react";
import { createRoot } from "react-dom/client";
import App from "./App.jsx";

class ErrorBoundary extends Component {
    constructor(props) {
        super(props);
        this.state = { hasError: false, error: null };
    }

    static getDerivedStateFromError(error) {
        return { hasError: true, error };
    }

    componentDidCatch(error, errorInfo) {
        console.error("Application error caught by boundary:", error, errorInfo);
    }

    render() {
        if (this.state.hasError) {
            return (
                <div style={{
                    minHeight: "100vh",
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    justifyContent: "center",
                    fontFamily: "'Montserrat', sans-serif",
                    background: "#0D1A44",
                    color: "#ffffff",
                    padding: "24px",
                    textAlign: "center"
                }}>
                    <h2 style={{ color: "#E8B455", fontSize: "24px", marginBottom: "12px" }}>
                        Amardeep Dupatta House
                    </h2>
                    <p style={{ maxWidth: "500px", color: "#cbd5e1", marginBottom: "24px", lineHeight: "1.6" }}>
                        Kuch technical issue aaya hai. Storefront par wapas jane ke liye neeche button dabayein:
                    </p>
                    <div style={{ display: "flex", gap: "12px" }}>
                        <button
                            onClick={() => {
                                window.location.href = "/";
                            }}
                            style={{
                                background: "#E8B455",
                                color: "#0D1A44",
                                border: "none",
                                padding: "10px 22px",
                                borderRadius: "6px",
                                fontWeight: "700",
                                cursor: "pointer",
                                fontSize: "14px"
                            }}
                        >
                            Go to Storefront
                        </button>
                        <button
                            onClick={() => {
                                window.location.reload();
                            }}
                            style={{
                                background: "transparent",
                                color: "#E8B455",
                                border: "1px solid #E8B455",
                                padding: "10px 22px",
                                borderRadius: "6px",
                                fontWeight: "600",
                                cursor: "pointer",
                                fontSize: "14px"
                            }}
                        >
                            Reload Page
                        </button>
                    </div>
                </div>
            );
        }
        return this.props.children;
    }
}

createRoot(document.getElementById("root")).render(
    <ErrorBoundary>
        <App />
    </ErrorBoundary>
);

