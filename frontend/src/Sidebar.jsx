import React, { useState } from "react";
import "./App.css";

function Sidebar({ onMenuSelect, active }) {
  const [showOCR, setShowOCR] = useState(false);

  return (
    <div className="sidebar">

      
      <div
  className={active === "dashboard" ? "sidebar-title active-title" : "sidebar-title"}
  onClick={() => onMenuSelect("dashboard")}
>
  OCR Based File Management System
</div>


      {/* 👤 PROFILE */}
      <div className="sidebar-profile">
        <div className="profile-circle">👤</div>
        <div className="profile-name">Admin</div>
      </div>

      {/* 📋 MENU */}
      <ul className="sidebar-menu"> 

        <li
          className={active === "upload" ? "menu-item active" : "menu-item"}
          onClick={() => onMenuSelect("upload")}
        >
          📤 Upload Files
        </li>

        <li
          className="menu-item"
          onClick={() => setShowOCR(!showOCR)}
        >
          📄 OCR Status
        </li>

        {showOCR && (
          <>
            <li
              className={active === "pending" ? "menu-item sub active" : "menu-item sub"}
              onClick={() => onMenuSelect("pending")}
            >
              ⏳ Pending
            </li>

            <li
              className={active === "processing" ? "menu-item sub active" : "menu-item sub"}
              onClick={() => onMenuSelect("processing")}
            >
              🔄 Processing
            </li>

            <li
              className={active === "completed" ? "menu-item sub active" : "menu-item sub"}
              onClick={() => onMenuSelect("completed")}
            >
              ✅ Completed
            </li>
          </>
        )}

        <li
          className={active === "view" ? "menu-item active" : "menu-item"}
          onClick={() => onMenuSelect("view")}
        >
          📁 View Files
        </li>

        <li
          className={active === "report" ? "menu-item active" : "menu-item"}
          onClick={() => onMenuSelect("report")}
        >
          📊 Report
        </li>

        {/* 🚪 LOGOUT (bubble at bottom) */}
        <li
          className="logout-bubble"
          onClick={() => {
            localStorage.clear();
            window.location.reload();
          }}
        >
          🚪 Logout
        </li>

      </ul>
    </div>
  );
}

export default Sidebar;
