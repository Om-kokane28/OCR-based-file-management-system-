import React, { useState } from "react";
import "./App.css";

function Login({ onLogin }) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const handleLogin = (e) => {
    e.preventDefault();

    if (!username || !password) {
      setError("Please enter username and password");
      return;
    }

    localStorage.setItem("username", username);
    onLogin(username);
  };

  return (
    <div className="login-bg">
      <div className="login-card">
        <h3 className="login-title">OCR Based File Management System</h3>
        <h2 className="login-subtitle">LOGIN..</h2>

        <form onSubmit={handleLogin}>
          <input
            type="text"
            placeholder="Select User"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
          />

          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />

          {error && <p className="error">{error}</p>}

          <button type="submit" className="login-btn">
            Let me in.
          </button>
        </form>
      </div>
    </div>
  );
}

export default Login;
