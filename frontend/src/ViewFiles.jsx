import React, { useEffect, useState } from "react";

function ViewFiles() {
  const [files, setFiles] = useState([]);
  const [loading, setLoading] = useState(true);

  const [showOCR, setShowOCR] = useState(false);
  const [ocrText, setOcrText] = useState("");
  const [isEditing, setIsEditing] = useState(false);
  const [currentFileId, setCurrentFileId] = useState(null);

  // 🔹 FETCH FILE LIST
  useEffect(() => {
    fetch("http://localhost:5000/api/files")
      .then((res) => res.json())
      .then((data) => {
        setFiles(data);
        setLoading(false);
      })
      .catch((err) => {
        console.error("File fetch error:", err);
        setLoading(false);
      });
  }, []);

  // 🔹 VIEW OCR
  const viewOCR = async (fileId) => {
  try {
    // ✅ 1. Check localStorage first
    const cachedOCR = localStorage.getItem(`ocr_${fileId}`);

    if (cachedOCR) {
      setOcrText(cachedOCR);
      setCurrentFileId(fileId);
      setIsEditing(false);
      setShowOCR(true);
      return;
    }

    // ✅ 2. Fetch from backend if not in localStorage
    const res = await fetch(
      `http://localhost:5000/api/ocr-text/${fileId}`
    );
    const data = await res.json();

    const text = data.text || "No OCR text available";

    setOcrText(text);
    setCurrentFileId(fileId);
    setIsEditing(false);
    setShowOCR(true);

    // ✅ 3. Save to localStorage
    localStorage.setItem(`ocr_${fileId}`, text);

  } catch (err) {
    console.error("OCR fetch error:", err);
    setOcrText("Failed to load OCR text");
    setShowOCR(true);
  }
};


  // 🔹 SAVE OCR
  const saveOCRText = async () => {
    try {
      const res = await fetch(
        `http://localhost:5000/api/update-ocr-text/${currentFileId}`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({ text: ocrText })
        }
      );

      const data = await res.json();

      if (res.ok) {
         localStorage.setItem(`ocr_${currentFileId}`, ocrText);
        alert("OCR text saved successfully");
        setIsEditing(false);
      } else {
        alert(data.error || "Failed to save OCR text");
      }
    } catch (err) {
      console.error("Save OCR error:", err);
      alert("Server error while saving OCR text");
    }
  };
  const downloadOCR = () => {
  if (!currentFileId) {
    alert("No OCR selected to download");
    return;
  }

  const text = localStorage.getItem(`ocr_${currentFileId}`);

  if (!text) {
    alert("No OCR text available in local storage");
    return;
  }

  const blob = new Blob([text], {
    type: "text/plain;charset=utf-8;"
  });

  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");

  link.href = url;
  link.download = `ocr_${currentFileId}.txt`;

  document.body.appendChild(link);
  link.click();

  document.body.removeChild(link);
  URL.revokeObjectURL(url);
};


  if (loading) {
    return <p style={{ padding: "20px" }}>Loading files...</p>;
  }

  return (
    <div className="section">
      <h3>View Files</h3>

      <table className="file-table">
        <thead>
          <tr>
            <th>File Name</th>
            <th>Status</th>
            <th>Uploaded On</th>
            <th>OCR</th>
          </tr>
        </thead>

        <tbody>
          {files.length === 0 ? (
            <tr>
              <td colSpan="4" style={{ textAlign: "center" }}>
                No files found
              </td>
            </tr>
          ) : (
            files.map((file) => (
              <tr key={file.id}>
                <td>{file.filename}</td>
                <td>{file.status}</td>
                <td>{file.created_at}</td>
                <td>
                  {file.status === "Completed" ? (
                    <button onClick={() => viewOCR(file.id)}>
                      View OCR
                    </button>
                  ) : (
                    <span style={{ color: "#888" }}>
                      {file.status}
                    </span>
                  )}
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>

      {/* 🔹 OCR MODAL */}
      {showOCR && (
        <div
          style={{
            position: "fixed",
            top: "10%",
            left: "10%",
            width: "80%",
            background: "#fff",
            padding: "20px",
            border: "2px solid #333",
            zIndex: 1000
          }}
        >
          <h3>OCR Extracted Text</h3>

          <textarea
            value={ocrText}
            onChange={(e) => setOcrText(e.target.value)}
            readOnly={!isEditing}
            rows={20}
            style={{ width: "100%" }}
          />

          <br /><br />

          {!isEditing ? (
            <button onClick={() => setIsEditing(true)}>
              Edit
            </button>
          ) : (
            <button onClick={saveOCRText}>
              Save
            </button>
          )}
          <button
  style={{ marginLeft: "10px" }}
  onClick={downloadOCR}
>
  Download OCR
</button>

          

          <button
            style={{ marginLeft: "10px" }}
            onClick={() => setShowOCR(false)}
          >
            Close
          </button>
        </div>
      )}
    </div>
  );
}

export default ViewFiles;
