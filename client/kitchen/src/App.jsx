import { useState } from 'react';
import KDSLogin from './components/KDSLogin';
import KDSDisplay from './components/KDSDisplay';

function App() {
  const [token, setToken] = useState(localStorage.getItem('kds_token'));

  const handleLogin = (newToken) => {
    localStorage.setItem('kds_token', newToken);
    setToken(newToken);
  };

  const handleLogout = () => {
    localStorage.removeItem('kds_token');
    setToken(null);
  };

  return (
    <div>
      {!token ? (
        <KDSLogin onLogin={handleLogin} />
      ) : (
        <KDSDisplay token={token} onLogout={handleLogout} />
      )}
    </div>
  );
}

export default App;