import React, { useState } from "react";
import Login from "./Login";
import Dashboard from "./Dashboard";

function App() {
  const [user, setUser] = useState(localStorage.getItem("username"));

 const handleLogin = (username) => {
  // ✅ save login info
  localStorage.setItem("username", username);

  // ✅ show welcome message ON LOGIN
  alert(`WELCOME ${username}`);

  // ✅ load dashboard
  setUser(username);
};


  // ✅ PASTE THIS HERE
  const handleLogout = () => {
    localStorage.removeItem("username");
    setUser(null);   // 🔥 THIS fixes "can't reload page"
  };

  return (
    <>
      {user ? (
        <Dashboard user={user} onLogout={handleLogout} />
      ) : (
        <Login onLogin={handleLogin} />
      )}
    </>
  );
}

export default App;
