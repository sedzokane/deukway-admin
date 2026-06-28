import { useEffect, useState } from 'react';
import { MdVerified, MdBlock, MdSearch } from 'react-icons/md';
import api from '../store/api';

export default function Users() {
  var [users, setUsers] = useState([]);
  var [loading, setLoading] = useState(true);
  var [search, setSearch] = useState('');
  var [filter, setFilter] = useState('all');

  useEffect(function() {
    api.get('/users').then(function(res) {
      setUsers(Array.isArray(res.data) ? res.data : []);
      setLoading(false);
    }).catch(function(){ setLoading(false); });
  }, []);

  async function handleVerify(id) {
    try {
      await api.patch('/users/'+id+'/verify', {});
      setUsers(function(prev) {
        return prev.map(function(u) {
          return u.id===id ? Object.assign({}, u, {isVerified:!u.isVerified}) : u;
        });
      });
    } catch(e) {}
  }

  async function handleToggleActive(id) {
    try {
      await api.patch('/users/'+id+'/toggle-active', {});
      setUsers(function(prev) {
        return prev.map(function(u) {
          return u.id===id ? Object.assign({}, u, {isActive:!u.isActive}) : u;
        });
      });
    } catch(e) {}
  }

  var filtered = users.filter(function(u) {
    var matchSearch = search==='' ||
      (u.firstName+' '+u.lastName).toLowerCase().includes(search.toLowerCase()) ||
      u.phone.includes(search);
    var matchFilter = filter==='all' || u.role===filter;
    return matchSearch && matchFilter;
  });

  return (
    <div className="p-4 md:p-8">
      <div className="mb-6">
        <h1 className="text-xl md:text-2xl font-black text-white">Utilisateurs</h1>
        <p className="text-gray-400 mt-1 text-sm">{users.length} utilisateurs inscrits</p>
      </div>

      <div className="flex flex-col sm:flex-row gap-3 mb-6">
        <div className="flex-1 relative">
          <MdSearch size={20} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" />
          <input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Rechercher..." className="w-full bg-gray-900 border border-gray-800 rounded-xl pl-10 pr-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-orange-500" />
        </div>
        <select value={filter} onChange={e=>setFilter(e.target.value)} className="bg-gray-900 border border-gray-800 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-orange-500">
          <option value="all">Tous</option>
          <option value="TENANT">Locataires</option>
          <option value="OWNER">Proprietaires</option>
          <option value="ADMIN">Admins</option>
        </select>
      </div>

      {/* Mobile cards */}
      <div className="lg:hidden space-y-3">
        {loading&&<p className="text-center text-gray-500 py-8">Chargement...</p>}
        {filtered.map(function(u) {
          return (
            <div key={u.id} className="bg-gray-900 border border-gray-800 rounded-2xl p-4">
              <div className="flex items-center gap-3 mb-3">
                {u.avatar
                  ? <img src={u.avatar} className="w-10 h-10 rounded-full object-cover" alt="" />
                  : <div className="w-10 h-10 rounded-full bg-orange-500 flex items-center justify-center text-white font-bold">{u.firstName[0]}{u.lastName[0]}</div>
                }
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="text-sm font-bold text-white truncate">{u.firstName} {u.lastName}</p>
                    {u.isVerified&&<MdVerified size={14} className="text-yellow-400 flex-shrink-0" />}
                  </div>
                  <p className="text-xs text-gray-500">{u.phone}</p>
                </div>
                <span className={`text-xs font-bold px-2 py-1 rounded-full flex-shrink-0 ${
                  u.role==='OWNER'?'bg-green-500/10 text-green-400':
                  u.role==='ADMIN'?'bg-purple-500/10 text-purple-400':
                  'bg-blue-500/10 text-blue-400'
                }`}>{u.role}</span>
              </div>
              <div className="flex gap-2">
                <button onClick={function(){handleVerify(u.id);}} className={`flex-1 flex items-center justify-center gap-1 px-3 py-2 rounded-xl text-xs font-bold transition ${u.isVerified?'bg-yellow-500/10 text-yellow-400':'bg-gray-800 text-gray-400'}`}>
                  <MdVerified size={14} />
                  {u.isVerified?'Verifie':'Verifier'}
                </button>
                <button onClick={function(){handleToggleActive(u.id);}} className="flex-1 flex items-center justify-center gap-1 px-3 py-2 rounded-xl text-xs font-bold bg-red-500/10 text-red-400 transition">
                  <MdBlock size={14} />
                  {u.isActive!==false?'Bloquer':'Debloquer'}
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Desktop table */}
      <div className="hidden lg:block bg-gray-900 border border-gray-800 rounded-2xl overflow-hidden">
        <table className="w-full">
          <thead>
            <tr className="border-b border-gray-800">
              <th className="text-left px-6 py-4 text-xs font-bold text-gray-500 uppercase">Utilisateur</th>
              <th className="text-left px-6 py-4 text-xs font-bold text-gray-500 uppercase">Telephone</th>
              <th className="text-left px-6 py-4 text-xs font-bold text-gray-500 uppercase">Role</th>
              <th className="text-left px-6 py-4 text-xs font-bold text-gray-500 uppercase">Statut</th>
              <th className="text-left px-6 py-4 text-xs font-bold text-gray-500 uppercase">Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading&&<tr><td colSpan={5} className="text-center py-12 text-gray-500">Chargement...</td></tr>}
            {!loading&&filtered.length===0&&<tr><td colSpan={5} className="text-center py-12 text-gray-500">Aucun utilisateur</td></tr>}
            {filtered.map(function(u) {
              return (
                <tr key={u.id} className="border-b border-gray-800/50 hover:bg-gray-800/30 transition">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      {u.avatar
                        ? <img src={u.avatar} className="w-9 h-9 rounded-full object-cover" alt="" />
                        : <div className="w-9 h-9 rounded-full bg-orange-500 flex items-center justify-center text-white font-bold text-sm">{u.firstName[0]}{u.lastName[0]}</div>
                      }
                      <div>
                        <p className="text-sm font-semibold text-white">{u.firstName} {u.lastName}</p>
                        <p className="text-xs text-gray-500">{u.email||'—'}</p>
                      </div>
                      {u.isVerified&&<MdVerified size={16} className="text-yellow-400" />}
                    </div>
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-300">{u.phone}</td>
                  <td className="px-6 py-4">
                    <span className={`text-xs font-bold px-3 py-1 rounded-full ${
                      u.role==='OWNER'?'bg-green-500/10 text-green-400':
                      u.role==='ADMIN'?'bg-purple-500/10 text-purple-400':
                      'bg-blue-500/10 text-blue-400'
                    }`}>{u.role}</span>
                  </td>
                  <td className="px-6 py-4">
                    <span className={`text-xs font-bold px-3 py-1 rounded-full ${u.isActive!==false?'bg-green-500/10 text-green-400':'bg-red-500/10 text-red-400'}`}>
                      {u.isActive!==false?'Actif':'Bloque'}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex gap-2">
                      <button onClick={function(){handleVerify(u.id);}} className={`flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-bold transition ${u.isVerified?'bg-yellow-500/10 text-yellow-400 hover:bg-yellow-500/20':'bg-gray-800 text-gray-400 hover:bg-gray-700'}`}>
                        <MdVerified size={14} />
                        {u.isVerified?'Verifie':'Verifier'}
                      </button>
                      <button onClick={function(){handleToggleActive(u.id);}} className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-bold bg-red-500/10 text-red-400 hover:bg-red-500/20 transition">
                        <MdBlock size={14} />
                        {u.isActive!==false?'Bloquer':'Debloquer'}
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}