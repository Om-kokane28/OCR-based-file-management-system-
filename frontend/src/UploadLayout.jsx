import React, { useState } from "react";

function UploadLayout({ onUploadSuccess }) {
  const [file, setFile] = useState(null);
  const [message, setMessage] = useState("");

  const handleFileChange = (e) => {
    setFile(e.target.files[0]);
  };

 const handleUpload = async () => {
  console.log("Selected file before upload:", file);


  const formData = new FormData();
  formData.append("file", file);

  try {
    const res = await fetch("http://localhost:5000/api/upload", {
      method: "POST",
      body: formData,
    });

    const data = await res.json();
    setMessage(data.message || "Upload successful");

    // 🔥 ADD THIS
    if (onUploadSuccess) onUploadSuccess();

  } catch (err) {
    console.error(err);
    setMessage("Upload failed");
  }
};

  return (
    <div className="upload-card">
      <h2>Upload Document</h2>

      <input
  type="file"
  onChange={(e) => {
    const selected = e.target.files && e.target.files[0];
    console.log("File selected from input:", selected);
    setFile(selected);
  }}
/>

      <br /><br />

      <button onClick={handleUpload}>Upload</button>

      {message && <p>{message}</p>}
    </div>
  );
}

export default UploadLayout;
