import { useState, useEffect } from "react";

function OCRModal({ row, onClose, onSave }) {
  const [text, setText] = useState(row.text);
  const [isEditing, setIsEditing] = useState(false);

  useEffect(() => {
    setText(row.text);
    setIsEditing(false);
  }, [row]);

  const handleSave = () => {
    onSave(text);
    setIsEditing(false);
    alert("OCR text saved successfully");
  };

  return (
    <div className="modal">
        <h3>OCR Extracted Text</h3>

<textarea
  id="ocrText"
  rows="18"
  style="width:100%;"
  readonly
></textarea>



      <div style="margin-top:10px;">
  <button id="editBtn">Edit</button>
  <button id="saveBtn" style="display:none;">Save</button>
  <button onclick="closeModal()">Close</button>
</div>
    </div>
  );
}

export default OCRModal;
