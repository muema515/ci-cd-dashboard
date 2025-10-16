import React from "react"
import ReactDOM from "react-dom/client"
import App from "./App.jsx"

// Simple inline styles
const style = document.createElement("style")
style.textContent = `
  * { margin: 0; padding: 0; box-sizing: border-box; }
  body { 
    font-family: -apple-system, BlinkMacSystemFont, sans-serif;
    background-color: #f5f5f5;
    margin: 0;
    padding: 0;
  }
  #root { width: 100%; min-height: 100vh; }
`
document.head.appendChild(style)

console.log("React app is starting...")

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
)
