import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import api from '../api/axios';
import '../App.css';

export default function Register() {
  const [form, setForm] = useState({ username: '', password: '', firstname: '', lastname: '', age: '' });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(''); setSuccess('');
    try {
      await api.post('/api/auth/register', form);
      setSuccess('Usuario registrado. Redirigiendo...');
      setTimeout(() => navigate('/login'), 1500);
    } catch (err) {
      setError(err.response?.data?.mensaje || 'Error al registrar');
    }
  };

  return (
    <div className="auth-container">
      <div className="auth-card">
        <h2>Crear Cuenta</h2>
        {error && <div className="error">{error}</div>}
        {success && <div className="success">{success}</div>}
        <form onSubmit={handleSubmit}>
          <input placeholder="Usuario" value={form.username}
            onChange={e => setForm({...form, username: e.target.value})} required />
          <input type="password" placeholder="Contraseña" value={form.password}
            onChange={e => setForm({...form, password: e.target.value})} required />
          <input placeholder="Nombre" value={form.firstname}
            onChange={e => setForm({...form, firstname: e.target.value})} required />
          <input placeholder="Apellido" value={form.lastname}
            onChange={e => setForm({...form, lastname: e.target.value})} required />
          <input type="number" placeholder="Edad" value={form.age}
            onChange={e => setForm({...form, age: e.target.value})} required />
          <button type="submit">Registrarse</button>
        </form>
        <p>¿Ya tienes cuenta? <Link to="/login">Inicia sesión</Link></p>
      </div>
    </div>
  );
}