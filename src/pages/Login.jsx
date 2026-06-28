import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../store/api';

export default function Login() {
  var [phone, setPhone] = useState('');
  var [password, setPassword] = useState('');
  var [error, setError] = useState('');
  var [loading, setLoading] = useState(false);
  var navigate = useNavigate();

  async function handleLogin(e) {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      var res = await api.post('/auth/login', { phone, password });
      var token = res.data.token;
      var meRes = await api.get('/auth/me', { headers: { Authorization: 'Bearer ' + token } });
      var user = meRes.data;
      if (user.role !== 'ADMIN') {
        setError('Acces refuse — compte admin requis');
        setLoading(false);
        return;
      }
      localStorage.setItem('admin_token', token);
      localStorage.setItem('admin_user', JSON.stringify(user));
      navigate('/');
    } catch(e) {
      setError('Identifiants incorrects');
    }
    setLoading(false);
  }

  return (
    <div className="min-h-screen bg-gray-950 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-black text-white mb-2">Deukway</h1>
          <p className="text-gray-400">Panel d'administration</p>
        </div>
        <div className="bg-gray-900 rounded-2xl p-8 border border-gray-800">
          <h2 className="text-xl font-bold text-white mb-6">Connexion Admin</h2>
          {error && <div className="bg-red-500/10 border border-red-500/30 text-red-400 rounded-xl p-3 mb-4 text-sm">{error}</div>}
          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="text-sm font-semibold text-gray-400 block mb-2">Telephone</label>
              <input type="text" value={phone} onChange={e => setPhone(e.target.value)} placeholder="+221 77 000 0000" className="w-full bg-gray-800 border border-gray-700 rounded-xl px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-orange-500" required />
            </div>
            <div>
              <label className="text-sm font-semibold text-gray-400 block mb-2">Mot de passe</label>
              <input type="password" value={password} onChange={e => setPassword(e.target.value)} placeholder="••••••••" className="w-full bg-gray-800 border border-gray-700 rounded-xl px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-orange-500" required />
            </div>
            <button type="submit" disabled={loading} className="w-full bg-orange-500 hover:bg-orange-600 disabled:opacity-50 text-white font-bold py-3 rounded-xl transition">
              {loading ? 'Connexion...' : 'Se connecter'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}