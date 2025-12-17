import { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Link, useNavigate, Navigate } from 'react-router-dom';
import axios from 'axios';
import './App.css';

/**
 * ==========================================
 * 1. NAVBAR KOMPONENS
 * ==========================================
 */
const Navbar = ({ isAuthenticated, onLogout }) => {
  return (
    <nav className="navbar">
      <Link to={isAuthenticated ? "/board" : "/"} className="nav-brand">
        AgileBoard {isAuthenticated ? 'Pro' : '🚀'}
      </Link>
      
      <div className="nav-links">
        {isAuthenticated ? (
          <>
            <Link to="/board">Tábla</Link>
            <Link to="/stats">Statisztika</Link>
            <Link to="/profile">Profil</Link>
            <button onClick={onLogout} className="btn-danger" style={{padding: '5px 15px', marginLeft: '10px'}}>
              Kilépés
            </button>
          </>
        ) : (
          <>
            <Link to="/">Kezdőlap</Link>
            <Link to="/about">Rólunk</Link>
            <Link to="/contact">Elérhetőségek</Link>
            <Link to="/login" className="btn-primary" style={{padding: '8px 15px', borderRadius: '4px', color: 'white'}}>
              Belépés
            </Link>
          </>
        )}
      </div>
    </nav>
  );
};

// --- PUBLIKUS OLDALAK ---

const AboutPage = () => (
  <div className="center-screen">
    <div className="auth-form" style={{textAlign: 'left', maxWidth: '600px'}}>
      <h2>Rólunk</h2>
      <p>Ez egy egyetemi Full Stack projekt.</p>
      <p>Technológiák:</p>
      <ul style={{paddingLeft: '20px'}}>
        <li>React + Vite (Frontend)</li>
        <li>Java Spring Boot (Backend)</li>
        <li>MongoDB (Adatbázis)</li>
      </ul>
      <Link to="/">Vissza a főoldalra</Link>
    </div>
  </div>
);

const ContactPage = () => (
  <div className="center-screen">
    <div className="auth-form">
      <h2>Elérhetőségek</h2>
      <p>📧 Email: info@agileboard.hu</p>
      <p>📍 Cím: 1234 Budapest, Egyetem tér 1.</p>
      <br/>
      <Link to="/">Vissza a főoldalra</Link>
    </div>
  </div>
);

const LandingPage = () => (
  <div className="center-screen">
    <h1>Üdvözöljük az Agile Board Rendszerben!</h1>
    <p style={{marginBottom: '30px', color: '#aaa', maxWidth: '600px'}}>
      Professzionális feladatkezelés modern csapatoknak.
      <br/>Jelentkezzen be a munkafolyamatok megtekintéséhez.
    </p>
    <div style={{display: 'flex', gap: '20px'}}>
      <Link to="/login"><button className="btn-primary">Belépés</button></Link>
      <Link to="/register"><button className="btn-secondary">Regisztráció</button></Link>
    </div>
  </div>
);

// --- BELSŐ OLDALAK ---

const StatisticsPage = () => {
  const [tasks, setTasks] = useState([]);

  const api = axios.create({
    baseURL: 'http://localhost:8080/api',
    headers: { Authorization: localStorage.getItem('auth') }
  });

  useEffect(() => {
    const getData = async () => {
      try {
        const res = await api.get('/tasks');
        setTasks(res.data);
      } catch (error) {
        console.error("Hiba az adatok lekérésekor:", error);
      }
    };
    getData();
    // eslint-disable-next-line
  }, []);

  const total = tasks.length;
  const todoCount = tasks.filter(t => t.status === 'TODO').length;
  const inProgressCount = tasks.filter(t => t.status === 'IN_PROGRESS').length;
  const doneCount = tasks.filter(t => t.status === 'DONE').length;

  return (
    <div className="center-screen">
      <div className="auth-form" style={{maxWidth: '800px', width: '90%'}}>
        <h2>Projekt Statisztika 📊</h2>
        <p style={{color: '#aaa', marginBottom: '30px'}}>Valós idejű kimutatás a feladatok állapotáról.</p>
        
        <div style={{display: 'flex', justifyContent: 'space-around', flexWrap: 'wrap', gap: '20px'}}>
          <div style={statBoxStyle}>
            <h3>Összesen</h3>
            <span style={{fontSize: '2rem', fontWeight: 'bold'}}>{total}</span>
            <p>db feladat</p>
          </div>
          <div style={{...statBoxStyle, borderTop: '4px solid #dc3545'}}>
            <h3>Teendő</h3>
            <span style={{fontSize: '2rem', fontWeight: 'bold', color: '#dc3545'}}>{todoCount}</span>
          </div>
          <div style={{...statBoxStyle, borderTop: '4px solid #007bff'}}>
            <h3>Folyamatban</h3>
            <span style={{fontSize: '2rem', fontWeight: 'bold', color: '#007bff'}}>{inProgressCount}</span>
          </div>
          <div style={{...statBoxStyle, borderTop: '4px solid #28a745'}}>
            <h3>Kész</h3>
            <span style={{fontSize: '2rem', fontWeight: 'bold', color: '#28a745'}}>{doneCount}</span>
          </div>
        </div>
        
        <div style={{marginTop: '30px', textAlign: 'left', background: '#222', padding: '15px', borderRadius: '5px'}}>
          <h4>Rendszerüzenet:</h4>
          <p style={{fontSize: '0.9rem', color: '#bbb'}}>
            A projekt jelenleg aktív fázisban van.
          </p>
        </div>
      </div>
    </div>
  );
};

const statBoxStyle = {
  background: '#444', 
  padding: '20px', 
  borderRadius: '8px', 
  width: '150px', 
  textAlign: 'center',
  boxShadow: '0 2px 5px rgba(0,0,0,0.3)'
};

const ProfilePage = ({ onLogout }) => {
  const [isEditing, setIsEditing] = useState(false); // Nyitva van-e a jelszócsere?
  const [oldPassword, setOldPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  
  const getUsername = () => {
    const auth = localStorage.getItem('auth');
    if (!auth) return "Vendég";
    try {
      const decoded = atob(auth.split(' ')[1]); 
      return decoded.split(':')[0];
    } catch (error) {
      console.error(error);
      return "Ismeretlen";
    }
  };

  const handleChangePassword = async () => {
    if(!oldPassword || !newPassword) {
      alert("Kérlek töltsd ki mindkét mezőt!");
      return;
    }

    try {
      const api = axios.create({
        baseURL: 'http://localhost:8080/api',
        headers: { Authorization: localStorage.getItem('auth') }
      });

      // API hívás a jelszó cseréjére
      await api.put('/auth/change-password', { oldPassword, newPassword });
      
      alert("Sikeres jelszócsere! Kérlek lépj be az új jelszavaddal.");
      onLogout(); // Kiléptetjük a felhasználót

    } catch (error) {
      console.error(error);
      alert("Hiba: " + (error.response?.data || "A régi jelszó valószínűleg hibás."));
    }
  };

  const username = getUsername();

  return (
    <div className="center-screen">
      <div className="auth-form" style={{maxWidth: '500px'}}>
        <div style={{width: '80px', height: '80px', background: '#007bff', borderRadius: '50%', margin: '0 auto 20px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '2rem', color: 'white'}}>
          {username.charAt(0).toUpperCase()}
        </div>
        <h2>{username}</h2>
        <p style={{color: '#aaa'}}>IT Fejlesztő / Project Manager</p>
        <hr style={{borderColor: '#555', margin: '20px 0'}} />
        
        <div style={{textAlign: 'left', lineHeight: '2'}}>
          <p><strong>🆔 Alkalmazotti ID:</strong> #8492</p> 
          <p><strong>🏢 Részleg:</strong> Szoftverfejlesztés</p>
          <p><strong>📧 Email:</strong> {username}@cegesemail.hu</p>
          <p><strong>📅 Csatlakozás:</strong> 2025. Január</p>
        </div>

        {/* JELSZÓ CSERE SZEKCIÓ */}
        {!isEditing ? (
          <button className="btn-secondary" style={{width: '100%', marginTop: '20px'}} onClick={() => setIsEditing(true)}>
            🔒 Jelszó módosítása
          </button>
        ) : (
          <div style={{marginTop: '20px', background: '#222', padding: '15px', borderRadius: '8px', textAlign: 'left'}}>
            <h4 style={{marginTop: 0}}>Új jelszó beállítása</h4>
            
            <label style={{fontSize: '0.8rem'}}>Régi jelszó:</label>
            <input 
              type="password" 
              value={oldPassword} 
              onChange={e => setOldPassword(e.target.value)} 
              style={{marginBottom: '10px'}}
            />

            <label style={{fontSize: '0.8rem'}}>Új jelszó:</label>
            <input 
              type="password" 
              value={newPassword} 
              onChange={e => setNewPassword(e.target.value)} 
              style={{marginBottom: '15px'}}
            />

            <div style={{display: 'flex', gap: '10px'}}>
              <button className="btn-success" onClick={handleChangePassword} style={{flex: 1}}>Mentés</button>
              <button className="btn-danger" onClick={() => setIsEditing(false)} style={{flex: 1}}>Mégse</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

// --- ALAP FUNKCIÓK ---

const Register = () => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const navigate = useNavigate();

  const handleRegister = async () => {
    try {
      await axios.post('http://localhost:8080/api/auth/register', { username, password });
      alert("Sikeres regisztráció! Most lépj be.");
      navigate('/login');
    } catch (error) {
      console.error(error); 
      alert("Hiba történt a regisztrációkor!");
    }
  };

  return (
    <div className="center-screen">
      <div className="auth-form">
        <h2>Regisztráció</h2>
        <div style={{display:'flex', flexDirection:'column', gap:'15px', margin:'20px 0'}}>
          <input placeholder="Felhasználónév" value={username} onChange={e => setUsername(e.target.value)} />
          <input type="password" placeholder="Jelszó" value={password} onChange={e => setPassword(e.target.value)} />
        </div>
        <button className="btn-primary" style={{width:'100%'}} onClick={handleRegister}>Regisztrálok</button>
      </div>
    </div>
  );
};

const Login = ({ setAuth }) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const navigate = useNavigate();

  const handleLogin = async () => {
    const authHeader = 'Basic ' + btoa(username + ':' + password);
    try {
      await axios.get('http://localhost:8080/api/auth/me', { headers: { Authorization: authHeader } });
      localStorage.setItem('auth', authHeader);
      setAuth(true); 
      navigate('/board');
    } catch (error) {
      console.error(error);
      alert("Hibás felhasználónév vagy jelszó!");
    }
  };

  return (
    <div className="center-screen">
      <div className="auth-form">
        <h2>Bejelentkezés</h2>
        <div style={{display:'flex', flexDirection:'column', gap:'15px', margin:'20px 0'}}>
          <input placeholder="Felhasználónév" value={username} onChange={e => setUsername(e.target.value)} />
          <input type="password" placeholder="Jelszó" value={password} onChange={e => setPassword(e.target.value)} />
        </div>
        <button className="btn-success" style={{width:'100%'}} onClick={handleLogin}>Belépés</button>
      </div>
    </div>
  );
};

const Board = ({ setAuth }) => {
  const [tasks, setTasks] = useState([]);
  const [title, setTitle] = useState('');
  const navigate = useNavigate(); 

  const api = axios.create({
    baseURL: 'http://localhost:8080/api',
    headers: { Authorization: localStorage.getItem('auth') }
  });

  const fetchTasks = async () => {
    try {
      const res = await api.get('/tasks');
      setTasks(res.data);
    } catch (error) {
      console.error("Hiba történt:", error);
      setAuth(false);
      localStorage.removeItem('auth');
      navigate('/login');
    }
  };

  useEffect(() => {
    fetchTasks();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const addTask = async () => {
    if(!title) return;
    await api.post('/tasks', { title });
    setTitle('');
    fetchTasks();
  };

  const updateStatus = async (id, status) => {
    await api.put(`/tasks/${id}`, { status });
    fetchTasks();
  };

  const deleteTask = async (id) => {
    await api.delete(`/tasks/${id}`);
    fetchTasks();
  };

  const renderColumn = (status, colTitle, nextStatus) => (
    <div className="column">
      <h2>{colTitle} ({tasks.filter(t => t.status === status).length})</h2>
      {tasks.filter(t => t.status === status).map(t => (
        <div key={t.id} className="card">
          <span>{t.title}</span>
          <div className="card-actions">
            <button className="delete-btn" onClick={() => deleteTask(t.id)}>Törlés</button>
            {nextStatus && (
              <button className="move-btn" onClick={() => updateStatus(t.id, nextStatus)}>
                Tovább &rarr;
              </button>
            )}
          </div>
        </div>
      ))}
    </div>
  );

  return (
    <div className="container">
      <h1>Agile Projekt Tábla</h1>
      <div className="input-group">
        <input 
          value={title} 
          onChange={e => setTitle(e.target.value)} 
          placeholder="Írj be egy új feladatot..." 
          onKeyDown={e => e.key === 'Enter' && addTask()} 
        />
        <button className="btn-success" onClick={addTask}>+ Hozzáadás</button>
      </div>

      <div className="board">
        {renderColumn('TODO', 'Teendő', 'IN_PROGRESS')}
        {renderColumn('IN_PROGRESS', 'Folyamatban', 'DONE')}
        {renderColumn('DONE', 'Kész', null)}
      </div>
    </div>
  );
};

// --- FŐ APP ---
function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(!!localStorage.getItem('auth'));

  const handleLogout = () => {
    localStorage.removeItem('auth');
    setIsAuthenticated(false);
    window.location.href = "/";
  };

  return (
    <BrowserRouter>
      <Navbar isAuthenticated={isAuthenticated} onLogout={handleLogout} />
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/about" element={<AboutPage />} />
        <Route path="/contact" element={<ContactPage />} />
        <Route path="/stats" element={isAuthenticated ? <StatisticsPage /> : <Navigate to="/login" />} />
        
        {/* ProfilePage-nek most már kell a Logout funkció is */}
        <Route path="/profile" element={isAuthenticated ? <ProfilePage onLogout={handleLogout} /> : <Navigate to="/login" />} />
        
        <Route path="/register" element={<Register />} />
        <Route path="/login" element={<Login setAuth={setIsAuthenticated} />} />
        <Route 
          path="/board" 
          element={isAuthenticated ? <Board setAuth={setIsAuthenticated} /> : <Navigate to="/login" />} 
        />
      </Routes>
    </BrowserRouter>
  );
}

export default App;