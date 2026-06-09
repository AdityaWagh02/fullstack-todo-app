import { useState } from 'react';
import Auth from './components/Auth';
import TodoApp from './components/TodoApp';

export default function App() {
  const savedUser = (() => {
    try { return JSON.parse(localStorage.getItem('user')); } catch { return null; }
  })();
  const [user, setUser] = useState(savedUser && localStorage.getItem('token') ? savedUser : null);

  const handleLogin = (userData) => {
    setUser({ name: userData.name, email: userData.email });
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
  };

  return user
    ? <TodoApp user={user} onLogout={handleLogout} />
    : <Auth onLogin={handleLogin} />;
}
