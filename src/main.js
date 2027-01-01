import React from "react";
import { createRoot } from "react-dom/client";
import MissionsPage from "../MissionsPage.js";
import "./style.css";

createRoot(document.getElementById("root")).render(
  React.createElement(MissionsPage)
);
