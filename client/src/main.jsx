// client/src/main.jsx (UPDATED)

import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import App from "./App.jsx";
import { AuthProvider } from "./context/AuthContext.jsx";

// 🛑 NEW: Import the Redux Provider and the store
import { Provider } from "react-redux";
// Assuming your store file is located at ./app/store.js
import { store } from "./app/store";

createRoot(document.getElementById("root")).render(
  <StrictMode>
    {/* 🛑 CRITICAL FIX: Add the Redux Provider here */}
    <Provider store={store}>
      <AuthProvider>
        <App />
      </AuthProvider>
    </Provider>
  </StrictMode>
);