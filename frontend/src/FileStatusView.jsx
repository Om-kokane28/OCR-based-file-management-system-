import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import "./App.css";

function FileStatusView({ status, files }) {
  const [selectedFile, setSelectedFile] = useState(null);
  const navigate = useNavigate();

  // ✅ Clear preview when status changes
  useEffect(() => {
    setSelectedFile(null);
  }, [status]);

  // ✅ Filter files by status (case-insensitive)
  const filteredFiles = files.filter(
    (f) => f.status?.toLowerCase() === status.toLowerCase()
  );

  // ✅ Handle filename click (preview activation)
  const handleRowClick = (file) => {
    console.log("PREVIEW FILE:", file.filename);
    setSelectedFile(file);
  };

  return (
    <div className="status-layout">
      {/* LEFT: FILE TABLE */}
      <div className="file-table-container">
        <h3>{status.toUpperCase()} FILES</h3>

        <table className="file-table">
          <thead>
            <tr>
              <th>File Name</th>
              <th>Status</th>
              <th>Uploaded On</th>
              {status === "pending" && <th>Action</th>}
            </tr>
          </thead>

          <tbody>
            {filteredFiles.length === 0 ? (
              <tr>
                <td
                  colSpan={status === "pending" ? 4 : 3}
                  style={{ textAlign: "center" }}
                >
                  No files
                </td>
              </tr>
            ) : (
              filteredFiles.map((file) => (
                <tr
                  key={file.id}
                  className={
                    selectedFile?.id === file.id
                      ? "clickable-row active"
                      : "clickable-row"
                  }
                >
                  {/* ✅ CLICK ONLY ON FILENAME */}
                  <td
                    onClick={() => handleRowClick(file)}
                    style={{ cursor: "pointer", color: "#0b5ed7" }}
                  >
                    {file.filename}
                  </td>

                  <td>{file.status}</td>
                  <td>
                    {file.created_at
                      ? new Date(file.created_at).toLocaleString()
                      : "-"}
                  </td>

                  {status === "pending" && (
                    <td>
                      <button
                        className="start-ocr-btn"
                        onClick={(e) => {
                          e.stopPropagation();
                          fetch(
                            `http://localhost:5000/api/update-status/${file.id}`,
                            { method: "POST" }
                          );
                        }}
                      >
                        ▶ Start OCR
                      </button>
                    </td>
                  )}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* RIGHT: PREVIEW */}
      <div className="file-preview">
        {selectedFile ? (
          <>
            <h4>Preview</h4>

            <div className="preview-box">
              📄 {selectedFile.filename}
            </div>

            <p>
              <strong>{selectedFile.filename}</strong>
            </p>
            <p>Status: {selectedFile.status}</p>

            {/* ✅ Show only for completed files */}
            {selectedFile.status === "Completed" && (
              <button
                style={{ marginTop: "10px" }}
                onClick={() => navigate(`/view/${selectedFile.id}`)}
              >
                View OCR
              </button>
            )}
          </>
        ) : (
          <p>Select a file to preview</p>
        )}
      </div>
    </div>
  );
}

export default FileStatusView;
