import { useEffect, useState } from 'react';
import { MdSearch } from 'react-icons/md';
import api from '../store/api';

var STATUS = {
  PENDING: { label:'En attente', color:'text-orange-400', bg:'bg-orange-500/10' },
  CONFIRMED: { label:'Confirmee', color:'text-green-400', bg:'bg-green-500/10' },
  CANCELLED: { label:'Annulee', color:'text-red-400', bg:'bg-red-500/10' },
  COMPLETED: { label:'Completee', color:'text-blue-400', bg:'bg-blue-500/10' },
};

function fmt(d) {
  return new Date(d).toLocaleDateString('fr-SN', {
    day:'numeric', month:'short', year:'numeric',
    hour:'2-digit', minute:'2-digit'
  });
}

export default function Visits() {
  var [visits, setVisits] = useState([]);
  var [loading, setLoading] = useState(true);
  var [search, setSearch] = useState('');
  var [filter, setFilter] = useState('all');

  useEffect(function() {
    api.get('/visits/owner').then(function(res) {
      setVisits(Array.isArray(res.data) ? res.data : []);
      setLoading(false);
    }).catch(function(){ setLoading(false); });
  }, []);

  var filtered = visits.filter(function(v) {
    var tenant = v.tenant ? v.tenant.firstName+' '+v.tenant.lastName : '';
    var listing = v.listing ? v.listing.title : '';
    var matchSearch = search==='' ||
      tenant.toLowerCase().includes(search.toLowerCase()) ||
      listing.toLowerCase().includes(search.toLowerCase());
    var matchFilter = filter==='all' || v.status===filter;
    return matchSearch && matchFilter;
  });

  return (
    <div className="p-4 md:p-8">
      <div className="mb-6">
        <h1 className="text-xl md:text-2xl font-black text-white">Visites</h1>
        <p className="text-gray-400 mt-1 text-sm">{visits.length} visites au total</p>
      </div>

      <div className="flex flex-col sm:flex-row gap-3 mb-6">
        <div className="flex-1 relative">
          <MdSearch size={20} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" />
          <input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Rechercher..." className="w-full bg-gray-900 border border-gray-800 rounded-xl pl-10 pr-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-orange-500" />
        </div>
        <select value={filter} onChange={e=>setFilter(e.target.value)} className="bg-gray-900 border border-gray-800 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-orange-500">
          <option value="all">Tous statuts</option>
          <option value="PENDING">En attente</option>
          <option value="CONFIRMED">Confirmees</option>
          <option value="CANCELLED">Annulees</option>
          <option value="COMPLETED">Completees</option>
        </select>
      </div>

      {/* Mobile cards */}
      <div className="lg:hidden space-y-3">
        {loading&&<p className="text-center text-gray-500 py-8">Chargement...</p>}
        {!loading&&filtered.length===0&&<p className="text-center text-gray-500 py-8">Aucune visite</p>}
        {filtered.map(function(v) {
          var s = STATUS[v.status] || STATUS.PENDING;
          return (
            <div key={v.id} className="bg-gray-900 border border-gray-800 rounded-2xl p-4">
              <div className="flex items-start justify-between gap-3 mb-3">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-10 h-10 rounded-full bg-orange-500 flex items-center justify-center text-white font-bold text-sm shrink-0">
                    {v.tenant?v.tenant.firstName[0]:''}{v.tenant?v.tenant.lastName[0]:''}
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-white truncate">{v.tenant?v.tenant.firstName+' '+v.tenant.lastName:'—'}</p>
                    <p className="text-xs text-gray-500">{v.tenant?v.tenant.phone:''}</p>
                  </div>
                </div>
                <span className={`text-xs font-bold px-2 py-1 rounded-full shrink-0 ${s.bg} ${s.color}`}>
                  {s.label}
                </span>
              </div>
              <div className="bg-gray-800/50 rounded-xl p-3">
                <p className="text-sm font-semibold text-white truncate">{v.listing?v.listing.title:'—'}</p>
                <p className="text-xs text-gray-500 mt-1">{v.listing?v.listing.neighborhood+', '+v.listing.city:''}</p>
                <p className="text-xs text-orange-400 mt-1">{fmt(v.date)}</p>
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
              <th className="text-left px-6 py-4 text-xs font-bold text-gray-500 uppercase">Locataire</th>
              <th className="text-left px-6 py-4 text-xs font-bold text-gray-500 uppercase">Annonce</th>
              <th className="text-left px-6 py-4 text-xs font-bold text-gray-500 uppercase">Date</th>
              <th className="text-left px-6 py-4 text-xs font-bold text-gray-500 uppercase">Statut</th>
            </tr>
          </thead>
          <tbody>
            {loading&&<tr><td colSpan={4} className="text-center py-12 text-gray-500">Chargement...</td></tr>}
            {!loading&&filtered.length===0&&<tr><td colSpan={4} className="text-center py-12 text-gray-500">Aucune visite</td></tr>}
            {filtered.map(function(v) {
              var s = STATUS[v.status] || STATUS.PENDING;
              return (
                <tr key={v.id} className="border-b border-gray-800/50 hover:bg-gray-800/30 transition">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-full bg-orange-500 flex items-center justify-center text-white font-bold text-sm shrink-0">
                        {v.tenant?v.tenant.firstName[0]:''}{v.tenant?v.tenant.lastName[0]:''}
                      </div>
                      <div>
                        <p className="text-sm font-semibold text-white">{v.tenant?v.tenant.firstName+' '+v.tenant.lastName:'—'}</p>
                        <p className="text-xs text-gray-500">{v.tenant?v.tenant.phone:''}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <p className="text-sm font-semibold text-white">{v.listing?v.listing.title:'—'}</p>
                    <p className="text-xs text-gray-500">{v.listing?v.listing.neighborhood+', '+v.listing.city:''}</p>
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-300">{fmt(v.date)}</td>
                  <td className="px-6 py-4">
                    <span className={`text-xs font-bold px-3 py-1 rounded-full ${s.bg} ${s.color}`}>
                      {s.label}
                    </span>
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