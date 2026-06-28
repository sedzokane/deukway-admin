import { useEffect, useState } from 'react';
import { MdSearch, MdBlock, MdDelete, MdHome } from 'react-icons/md';
import api from '../store/api';

function fmt(p) { return new Intl.NumberFormat('fr-SN').format(p); }

export default function Listings() {
  var [listings, setListings] = useState([]);
  var [loading, setLoading] = useState(true);
  var [search, setSearch] = useState('');
  var [filter, setFilter] = useState('all');

  useEffect(function() {
    api.get('/listings?limit=100').then(function(res) {
      var data = res.data.items || res.data;
      setListings(Array.isArray(data) ? data : []);
      setLoading(false);
    }).catch(function(){ setLoading(false); });
  }, []);

  async function handleToggle(id) {
    try {
      await api.patch('/listings/'+id+'/toggle-status', {});
      setListings(function(prev) {
        return prev.map(function(l) {
          return l.id===id ? Object.assign({}, l, {isActive:!l.isActive}) : l;
        });
      });
    } catch(e) {}
  }

  async function handleDelete(id) {
    if (!window.confirm('Supprimer cette annonce ?')) return;
    try {
      await api.delete('/listings/'+id);
      setListings(function(prev) { return prev.filter(function(l){ return l.id!==id; }); });
    } catch(e) {}
  }

  var filtered = listings.filter(function(l) {
    var matchSearch = search==='' ||
      l.title.toLowerCase().includes(search.toLowerCase()) ||
      l.neighborhood.toLowerCase().includes(search.toLowerCase());
    var matchFilter = filter==='all' ||
      (filter==='active' && l.isActive) ||
      (filter==='inactive' && !l.isActive);
    return matchSearch && matchFilter;
  });

  return (
    <div className="p-4 md:p-8">
      <div className="mb-6">
        <h1 className="text-xl md:text-2xl font-black text-white">Annonces</h1>
        <p className="text-gray-400 mt-1 text-sm">{listings.length} annonces au total</p>
      </div>

      <div className="flex flex-col sm:flex-row gap-3 mb-6">
        <div className="flex-1 relative">
          <MdSearch size={20} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" />
          <input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Rechercher une annonce..." className="w-full bg-gray-900 border border-gray-800 rounded-xl pl-10 pr-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-orange-500" />
        </div>
        <select value={filter} onChange={e=>setFilter(e.target.value)} className="bg-gray-900 border border-gray-800 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-orange-500">
          <option value="all">Toutes</option>
          <option value="active">Actives</option>
          <option value="inactive">Inactives</option>
        </select>
      </div>

      {/* Mobile cards */}
      <div className="lg:hidden space-y-3">
        {loading&&<p className="text-center text-gray-500 py-8">Chargement...</p>}
        {!loading&&filtered.length===0&&<p className="text-center text-gray-500 py-8">Aucune annonce</p>}
        {filtered.map(function(l) {
          return (
            <div key={l.id} className="bg-gray-900 border border-gray-800 rounded-2xl overflow-hidden">
              <div className="relative h-36">
                {l.media&&l.media[0]
                  ? <img src={l.media[0].url} className="w-full h-full object-cover" alt="" />
                  : <div className="w-full h-full bg-gray-800 flex items-center justify-center"><MdHome size={32} className="text-gray-600" /></div>
                }
                <div className="absolute top-2 right-2">
                  <span className={`text-xs font-bold px-2 py-1 rounded-full ${l.isActive?'bg-green-500/90 text-white':'bg-red-500/90 text-white'}`}>
                    {l.isActive?'Active':'Inactive'}
                  </span>
                </div>
              </div>
              <div className="p-4">
                <p className="text-sm font-bold text-white mb-1 truncate">{l.title}</p>
                <p className="text-xs text-gray-500 mb-1">{l.neighborhood}, {l.city}</p>
                <p className="text-sm font-bold text-orange-400 mb-3">{fmt(l.price)} F/mois</p>
                {l.owner&&<p className="text-xs text-gray-500 mb-3">Par {l.owner.firstName} {l.owner.lastName}</p>}
                <div className="flex gap-2">
                  <button onClick={function(){handleToggle(l.id);}} className={`flex-1 flex items-center justify-center gap-1 px-3 py-2 rounded-xl text-xs font-bold transition ${l.isActive?'bg-red-500/10 text-red-400':'bg-green-500/10 text-green-400'}`}>
                    <MdBlock size={14} />
                    {l.isActive?'Desactiver':'Activer'}
                  </button>
                  <button onClick={function(){handleDelete(l.id);}} className="flex-1 flex items-center justify-center gap-1 px-3 py-2 rounded-xl text-xs font-bold bg-red-500/10 text-red-400 transition">
                    <MdDelete size={14} />
                    Supprimer
                  </button>
                </div>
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
              <th className="text-left px-6 py-4 text-xs font-bold text-gray-500 uppercase">Annonce</th>
              <th className="text-left px-6 py-4 text-xs font-bold text-gray-500 uppercase">Proprietaire</th>
              <th className="text-left px-6 py-4 text-xs font-bold text-gray-500 uppercase">Prix</th>
              <th className="text-left px-6 py-4 text-xs font-bold text-gray-500 uppercase">Vues</th>
              <th className="text-left px-6 py-4 text-xs font-bold text-gray-500 uppercase">Statut</th>
              <th className="text-left px-6 py-4 text-xs font-bold text-gray-500 uppercase">Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading&&<tr><td colSpan={6} className="text-center py-12 text-gray-500">Chargement...</td></tr>}
            {!loading&&filtered.length===0&&<tr><td colSpan={6} className="text-center py-12 text-gray-500">Aucune annonce</td></tr>}
            {filtered.map(function(l) {
              return (
                <tr key={l.id} className="border-b border-gray-800/50 hover:bg-gray-800/30 transition">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      {l.media&&l.media[0]
                        ? <img src={l.media[0].url} className="w-12 h-10 rounded-lg object-cover shrink-0" alt="" />
                        : <div className="w-12 h-10 rounded-lg bg-gray-800 shrink-0 flex items-center justify-center"><MdHome size={16} className="text-gray-600" /></div>
                      }
                      <div>
                        <p className="text-sm font-semibold text-white" style={{maxWidth:200}}>{l.title}</p>
                        <p className="text-xs text-gray-500">{l.neighborhood}, {l.city}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <p className="text-sm text-gray-300">{l.owner?l.owner.firstName+' '+l.owner.lastName:'—'}</p>
                    <p className="text-xs text-gray-500">{l.owner?l.owner.phone:''}</p>
                  </td>
                  <td className="px-6 py-4 text-sm font-bold text-orange-400">{fmt(l.price)} F</td>
                  <td className="px-6 py-4 text-sm text-gray-300">{l.viewCount}</td>
                  <td className="px-6 py-4">
                    <span className={`text-xs font-bold px-3 py-1 rounded-full ${l.isActive?'bg-green-500/10 text-green-400':'bg-red-500/10 text-red-400'}`}>
                      {l.isActive?'Active':'Inactive'}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex gap-2">
                      <button onClick={function(){handleToggle(l.id);}} className={`flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-bold transition ${l.isActive?'bg-red-500/10 text-red-400 hover:bg-red-500/20':'bg-green-500/10 text-green-400 hover:bg-green-500/20'}`}>
                        <MdBlock size={14} />
                        {l.isActive?'Desactiver':'Activer'}
                      </button>
                      <button onClick={function(){handleDelete(l.id);}} className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-bold bg-red-500/10 text-red-400 hover:bg-red-500/20 transition">
                        <MdDelete size={14} />
                        Supprimer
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