import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./base.css";
import "./app.css";
import App from "./App";
import { SettingsProvider } from "./settings";
import { WalkoutProvider } from "./components/Walkout";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <SettingsProvider>
      <WalkoutProvider>
        <App />
      </WalkoutProvider>
    </SettingsProvider>
  </StrictMode>,
);
