/// <reference types="vite/client" />
import React from "react";
import { createRoot } from "react-dom/client";
import { Boxes } from "lucide-react";
import "./style.css";

function App() {
  return (
    <>
      <header>
        <nav>
          <strong>
            <Boxes />
            BlockLab
          </strong>
        </nav>
      </header>
      <main>
        <div className="title">
          <h1>Blockchain simulator</h1>
        </div>
        <p>Chain module and UI coming next.</p>
      </main>
    </>
  );
}
createRoot(document.getElementById("root")!).render(<App />);