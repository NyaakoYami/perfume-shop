import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import App from "./App";
import AuthProvider from "./contexts/AuthProvider";
import "./styles/global.css";
import "./styles/catalog.css";
import "./styles/shopping.css";
import "./styles/christmas.css";
import "./styles/orders.css";
import "./styles/commerce.css";
import "./styles/management.css";

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <BrowserRouter>
      <AuthProvider>
        <App />
      </AuthProvider>
    </BrowserRouter>
  </StrictMode>
);
