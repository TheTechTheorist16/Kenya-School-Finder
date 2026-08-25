import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App";
import "./styles/global.css";
import { SearchProvider } from "./context/SearchContext";

ReactDOM.createRoot(document.getElementById("root")).render(

    <React.StrictMode>

        <SearchProvider>

            <App />

        </SearchProvider>

    </React.StrictMode>

);