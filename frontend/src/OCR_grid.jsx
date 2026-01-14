import { useEffect, useState } from "react";
import OCRModal from "./OCRModal";

function OCRGrid() {
  const [rows, setRows] = useState([]);
  const [selectedRow, setSelectedRow] = useState(null);

  useEffect(() => {
    const saved = JSON.parse(localStorage.getItem("ocrData")) || [];
    setRows(saved);
  }, []);

  const openOCRModal = (row) => {
    setSelectedRow(row);
  };

  const saveFromModal = (newText) => {
    const updated = rows.map(r =>
      r.filename === selectedRow.filename
        ? { ...r, text: newText, edited: true }
        : r
    );

    setRows(updated);
    localStorage.setItem("ocrData", JSON.stringify(updated));
  };

  return (
    <>
      <table border="1" width="100%">
        <thead>
          <tr>
            <th>File Name</th>
            <th>Extracted Text</th>
            <th>Action</th>
          </tr>
        </thead>

        <tbody>
          {rows.length === 0 && (
            <tr>
              <td colSpan="3" align="center">No OCR data available</td>
            </tr>
          )}

          {rows.map((row, index) => (
            <tr key={index}>
              <td>{row.filename}</td>
              <td>{row.text.substring(0, 100)}...</td>
              <td>
                <button onClick={() => openOCRModal(row)}>
                  View OCR
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {selectedRow && (
        <OCRModal
          row={selectedRow}
          onClose={() => setSelectedRow(null)}
          onSave={saveFromModal}
        />
      )}
    </>
  );
}

export default OCRGrid;
