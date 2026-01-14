import os
import sqlite3
import threading
import time
import csv
import pytesseract
from PIL import Image
from pdf2image import convert_from_path

from datetime import datetime
from flask import Flask, jsonify, request, Response
from flask_cors import CORS

print(">>> FILE LOADED <<<")

# ✅ CREATE FLASK APP ONCE
app = Flask(__name__)

# ✅ APPLY CORS ONCE
CORS(app, resources={r"/api/*": {"origins": "*"}})

# ✅ ABSOLUTE PATHS
BASE_DIR = os.path.dirname(os.path.abspath(__file__))

UPLOAD_FOLDER = os.path.join(BASE_DIR, "uploads")
os.makedirs(UPLOAD_FOLDER, exist_ok=True)

DB_PATH = os.path.join(BASE_DIR, "ocr.db")


def get_db_connection():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn

def complete_ocr_after_delay(file_id):
    print(f">>> REAL OCR STARTED FOR FILE ID {file_id} <<<")

    conn = get_db_connection()
    row = conn.execute(
        "SELECT filename FROM documents WHERE id = ?",
        (file_id,)
    ).fetchone()
    conn.close()

    if not row:
        print("❌ File not found")
        return

    filename = row["filename"]
    file_path = os.path.join(UPLOAD_FOLDER, filename)
    extracted_text = ""

    try:
        # ✅ IMAGE OCR
        if filename.lower().endswith((".png", ".jpg", ".jpeg")):
            img = Image.open(file_path)
            extracted_text = pytesseract.image_to_string(img)

        # ✅ PDF OCR
        elif filename.lower().endswith(".pdf"):
            pages = convert_from_path(file_path)
            for page in pages:
                extracted_text += pytesseract.image_to_string(page)

        # ❌ UNSUPPORTED FILE
        else:
            conn = get_db_connection()
            conn.execute(
                "UPDATE documents SET status = 'Skipped' WHERE id = ?",
                (file_id,)
            )
            conn.commit()
            conn.close()
            print("⚠️ Skipped unsupported file")
            return

        # ❌ EMPTY OCR RESULT
        if not extracted_text.strip():
            raise Exception("OCR returned empty text")

        # ✅ SAVE OCR TEXT
        conn = get_db_connection()
        conn.execute("""
            INSERT INTO ocr_results (document_id, extracted_text, created_at)
            VALUES (?, ?, ?)
        """, (
            file_id,
            extracted_text,
            datetime.now().isoformat()
        ))

        conn.execute(
            "UPDATE documents SET status = 'Completed' WHERE id = ?",
            (file_id,)
        )

        conn.commit()
        conn.close()

        print(f">>> OCR COMPLETED & SAVED FOR FILE ID {file_id} <<<")

    except Exception as e:
        print("❌ OCR ERROR:", e)

        conn = get_db_connection()
        conn.execute(
            "UPDATE documents SET status = 'Failed' WHERE id = ?",
            (file_id,)
        )
        conn.commit()
        conn.close()



# ------------------ HEALTH ------------------
@app.route("/api/health", methods=["GET"])
def health():
    return jsonify({"status": "ok"})


# ------------------ FILE LIST ------------------
@app.route("/api/files", methods=["GET"])
def get_files():
    conn = get_db_connection()
    files = conn.execute("""
        SELECT id, filename, uploaded_by, status, created_at
        FROM documents
        ORDER BY created_at DESC
    """).fetchall()
    conn.close()
    return jsonify([dict(row) for row in files])
# ------------------ OCR TEXT ------------------
@app.route("/api/ocr-text/<int:file_id>", methods=["GET"])
def get_ocr_text(file_id):
    conn = get_db_connection()
    row = conn.execute("""
        SELECT extracted_text
        FROM ocr_results
        WHERE document_id = ?
    """, (file_id,)).fetchone()
    conn.close()

    if not row:
        return jsonify({"text": ""})

    return jsonify({"text": row["extracted_text"]})

# ------------------ UPDATE OCR TEXT ------------------
@app.route("/api/update-ocr-text/<int:file_id>", methods=["POST"])
def update_ocr_text(file_id):
    data = request.json
    new_text = data.get("text", "").strip()

    if not new_text:
        return jsonify({"error": "Text cannot be empty"}), 400

    conn = get_db_connection()

    row = conn.execute(
        "SELECT id FROM ocr_results WHERE document_id = ?",
        (file_id,)
    ).fetchone()

    if not row:
        conn.close()
        return jsonify({"error": "OCR text not found"}), 404

    conn.execute("""
        UPDATE ocr_results
        SET extracted_text = ?
        WHERE document_id = ?
    """, (new_text, file_id))

    conn.commit()
    conn.close()

    return jsonify({"message": "OCR text updated successfully"})




# ------------------ UPLOAD ------------------
@app.route("/api/upload", methods=["POST"])
def upload_file():
    print(">>> UPLOAD API HIT <<<")

    if "file" not in request.files:
        return jsonify({"error": "No file provided"}), 400

    file = request.files["file"]
    if file.filename == "":
        return jsonify({"error": "Empty filename"}), 400

    try:
        save_path = os.path.join(UPLOAD_FOLDER, file.filename)
        file.save(save_path)

        conn = get_db_connection()
        conn.execute("""
            INSERT INTO documents (filename, uploaded_by, status, created_at)
            VALUES (?, ?, ?, ?)
        """, (
            file.filename,
            "Admin",
            "Pending",
            datetime.now().isoformat()
        ))
        conn.commit()
        conn.close()

        return jsonify({"message": "Upload successful. File is pending OCR."})

    except Exception as e:
        print("UPLOAD ERROR:", e)
        return jsonify({"error": str(e)}), 500


# ------------------ START OCR ------------------
@app.route("/api/update-status/<int:file_id>", methods=["POST"])
def update_status(file_id):
    conn = get_db_connection()
    conn.execute(
        "UPDATE documents SET status = 'Processing' WHERE id = ?",
        (file_id,)
    )
    conn.commit()
    conn.close()

    threading.Thread(
        target=complete_ocr_after_delay,
        args=(file_id,)
    ).start()

    return jsonify({"message": "OCR started"})


# ------------------ CSV REPORT ------------------
@app.route("/api/report/csv", methods=["GET"])
def download_csv():
    conn = get_db_connection()
    rows = conn.execute("""
        SELECT id, filename, uploaded_by, status, created_at
        FROM documents
        ORDER BY created_at DESC
    """).fetchall()
    conn.close()

    def generate():
        yield "ID,File Name,Uploaded By,Status,Uploaded On\n"
        for r in rows:
            yield f'{r["id"]},{r["filename"]},{r["uploaded_by"]},{r["status"]},{r["created_at"]}\n'

    return Response(
        generate(),
        mimetype="text/csv",
        headers={
            "Content-Disposition": "attachment; filename=ocr_report.csv"
        }
    )
    
  

# ------------------ RUN SERVER ------------------
if __name__ == "__main__":
    print(">>> STARTING FLASK SERVER <<<")
    app.run(host="127.0.0.1", port=5000, debug=True, use_reloader=False)
