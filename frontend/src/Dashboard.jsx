import React, { useState, useEffect } from "react";
import Sidebar from "./Sidebar";
import UploadLayout from "./UploadLayout";
import FileStatusView from "./FileStatusView";
import DashboardGraphs from "./DashboardGraphs";
import ViewFiles from "./ViewFiles";


import "./App.css";

function Dashboard({ user, onLogout }) {

  const [activeSection, setActiveSection] = useState("dashboard");
const [ocrStatus, setOcrStatus] = useState("Running");
const [lastChecked, setLastChecked] = useState("just now");
const [avgOcrTime] = useState(2.3); // minutes (dummy for now)

const [files, setFiles] = useState([]);

useEffect(() => {
  const interval = setInterval(() => {
    fetch("http://localhost:5000/api/files")
      .then(res => res.json())
      .then(data => setFiles(data))
      .catch(err => console.error("Polling error:", err));
  }, 3000);

  return () => clearInterval(interval);
}, []);

  // COUNTS
  const pendingCount = files.filter(f => f.status === "Pending").length;
const processingCount = files.filter(f => f.status === "Processing").length;
const completedCount = files.filter(f => f.status === "Completed").length;

console.log("FILES:", files);
console.log("COUNTS:", pendingCount, processingCount, completedCount);

  return (
    <div className="layout">

      {/* SIDEBAR */}
      <Sidebar
        onMenuSelect={setActiveSection}
        active={activeSection}
      />

      {/* MAIN CONTENT */}
      <div className="main">

        {activeSection === "upload" ? (
          <UploadLayout />
        ) : (
          <>
            {/* ===== DASHBOARD ===== */}
            {activeSection === "dashboard" && (
              <div className="dashboard-card">

                {/* HEADER */}
                <div className="dashboard-header">
                  <h2 className="page-title">Dashboard</h2>

                  <div className="search-wrapper">
                    <span className="search-label">Search :</span>
                    <input
                      type="text"
                      className="dashboard-search"
                      placeholder="Search files..."
                    />
                  </div>
                </div>

                {/* SUMMARY CARDS */}
                <div className="stats-grid">
                  <div className="stat-card pending">
                    <span>Pending OCR</span>
                    <h2>{pendingCount}</h2>
                  </div>

                  <div className="stat-card processing">
                    <span>Processing</span>
                    <h2>{processingCount}</h2>
                  </div>

                  <div className="stat-card completed">
                    <span>Completed</span>
                    <h2>{completedCount}</h2>
                  </div>
                </div>

                {/* GRAPHS (ONLY ONCE) */}
               <DashboardGraphs
  key={`${pendingCount}-${processingCount}-${completedCount}`}
  pending={pendingCount}
  processing={processingCount}
  completed={completedCount}
/>

               {/* ================= INSIGHTS & ACTIVITY SECTION ================= */}
<div className="insights-section">
  <h3 className="section-title">Insights & Activity</h3>

  <div className="insights-grid">
    <div className="insight-card">
  <h4 className="insight-title">OCR Summary</h4>

  <div className="summary-row">
    <span>Total Files</span>
   <strong>{files.length}</strong>

  </div>

  <div className="summary-row pending">
    <span>Pending</span>
    <strong>{pendingCount}</strong>
  </div>

  <div className="summary-row processing">
    <span>Processing</span>
    <strong>{processingCount}</strong>
  </div>

  <div className="summary-row completed">
    <span>Completed</span>
    <strong>{completedCount}</strong>
  </div>

  <div className="summary-divider"></div>

  <div className="summary-row success">
    <span>Success Rate</span>
    <strong>
      {files.length
        ? Math.round((completedCount / files.length) * 100)
        : 0}
      %
    </strong>
  </div>
</div>

    <div className="insight-card">
  <h4 className="insight-title">Recent Activity</h4>

  <div className="activity-list">
    {files.map(file => (
      <div key={file.id} className="activity-item">
        <span className={`activity-dot ${file.status.toLowerCase()}`}></span>


        <div className="activity-text">
          <strong>{file.filename}</strong>
<small>{file.status}</small>

        </div>
      </div>
    ))}
  </div>
</div>

   <div className="insight-card">
  <h4 className="insight-title">OCR System Status</h4>

  <div className="system-status">
    <span className="status-dot running"></span>
    <strong className="status-text">{ocrStatus}</strong>
  </div>

  <p className="status-desc">
    All OCR services are operational.
  </p>

  <p className="status-time">
    Last checked: {lastChecked}
  </p>

  <button
  type="button"
  className="status-btn"
  onClick={() => {
    const time = new Date().toLocaleTimeString();
    setOcrStatus("Running");
    setLastChecked(time);
  }}
>
  Check Status
</button>


</div>

    <div className="insight-card">
  <h4 className="insight-title">System Statistics</h4>

  <div className="stats-row">
    <span>Total Files Processed</span>
    <strong>{files.length}</strong>
  </div>

  <div className="stats-row">
    <span>Avg OCR Time</span>
    <strong>{avgOcrTime} min</strong>
  </div>

  <div className="stats-row">
    <span>Overall Success Rate</span>
    <strong>
      {files.length
        ? Math.round((completedCount / files.length) * 100)
        : 0}
      %
    </strong>
  </div>

  <div className="stats-divider"></div>

  <div className="stats-row updated">
    <span>Last Updated</span>
    <strong>{new Date().toLocaleTimeString()}</strong>
  </div>
</div>

  </div>
</div>

              </div>
            )}

            {/* ===== OCR STATUS ===== */}
            {["pending", "processing", "completed"].includes(activeSection) && (
              <FileStatusView
                status={activeSection}
                files={files}
              />
            )}


            {/* ===== VIEW FILES ===== */}
{activeSection === "view" && <ViewFiles />}


            {/* ===== REPORT ===== */}
            {activeSection === "report" && (
  <div className="section">
    <h2>OCR Report</h2>
    {/* Summary */}
    <div style={{ marginBottom: "20px" }}>
      <p><b>Total Files:</b> {files.length}</p>
      <p><b>Pending:</b> {files.filter(f => f.status === "Pending").length}</p>
      <p><b>Processing:</b> {files.filter(f => f.status === "Processing").length}</p>
      <p><b>Completed:</b> {files.filter(f => f.status === "Completed").length}</p>
    </div>

                  {/* Download */}
    <button
      className="csv-btn"
      onClick={() => {
        window.location.href = "http://localhost:5000/api/report/csv";
      }}
    >
      Download CSV
    </button>
    {/* Report Table */}
    <table className="file-table" style={{ marginTop: "20px" }}>
      <thead>
        <tr>
          <th>ID</th>
          <th>File Name</th>
          <th>Status</th>
          <th>Uploaded On</th>
        </tr>
      </thead>
      <tbody>
        {files.length === 0 ? (
          <tr>
            <td colSpan="4" style={{ textAlign: "center" }}>
              No data available
            </td>
          </tr>
        ) : (
          files.map(file => (
            <tr key={file.id}>
              <td>{file.id}</td>
              <td>{file.filename}</td>
              <td>{file.status}</td>
              <td>{new Date(file.created_at).toLocaleString()}</td>
            </tr>
          ))
        )}
      </tbody>
    </table>
              </div>
            )}
          </>
        )}
      </div>
      
    </div>
    
    
  );
  
}

export default Dashboard;
