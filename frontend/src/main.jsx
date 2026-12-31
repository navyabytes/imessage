import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import App from "./App.jsx";
import { ClerkProvider } from "@clerk/react";
import { BrowserRouter } from "react-router";

const publishableKey = import.meta.env.VITE_CLERK_PUBLISHABLE_KEY;

function ConfigurationError() {
  return (
    <main style={{ fontFamily: "system-ui", padding: 32, maxWidth: 680, margin: "auto" }}>
      <h1>iMessage needs configuration</h1>
      <p>Set <code>VITE_CLERK_PUBLISHABLE_KEY</code> in <code>frontend/.env</code>, then restart Vite.</p>
    </main>
  );
}

createRoot(document.getElementById("root")).render(
  <StrictMode>
    {publishableKey ? (
      <ClerkProvider publishableKey={publishableKey}>
        <BrowserRouter>
          <App />
        </BrowserRouter>
      </ClerkProvider>
    ) : <ConfigurationError />}
  </StrictMode>,
);
