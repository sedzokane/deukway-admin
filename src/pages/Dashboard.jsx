import { useEffect, useState } from 'react';
import { MdPeople, MdHome, MdCalendarToday, MdVerified } from 'react-icons/md';
import api from '../store/api';

function StatCard({ icon: Icon, label, value, color, bg }) {
  return (
    <div className="bg-gray-900 border border-gray-800 rounded-2xl p-5 flex items-center gap-4">
      <div className={`w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0 ${bg}`}>
        <Icon size={24} className={color} />
      </div>
      <div>
        <p className="text-2xl font-black text-white">{value}</p>
        <p className="text-sm text-gray-400">{label}</p>
      </div>
    </div>
  );
}

export default function Dashboard() {
  var [stats, setStats] = useState({ users:0, listings:0, visits:0, verified:0 });
  var [recentUsers, setRecentUsers] = useState([]);
  var [recentListings, setRecentListings] = useState([]);
  var [loading, setLoading] = useState(true);

  useEffect(function() {
    Promise.all([
      api.get('/users'),
      api.get('/listings'),
      api.get('/visits/owner'),
    ]).then(function(results) {
      var users = results[0].data;
      var listingsData = results[1].data;
      var visitsData = results[2].data;
      var listings = listingsData.items || listingsData;
      var visits = Array.isArray(visitsData) ? visitsData : [];
      setStats({
        users: Array.isArray(users) ? users.length : 0,
        listings: Array.isArray(listings) ? listings.length : 0,
        visits: Array.isArray(visits) ? visits.length : 0,
        verified: Array.isArray(users) ? users.filter(function(u){ return u.isVerified; }).length : 0,
      });
      setRecentUsers(Array.isArray(users) ? users.slice(0,5) : []);
      setRecentListings(Array.isArray(listings) ? listings.slice(0,5) : []);
      setLoading(false);
    }).catch(function(){ setLoading(false); });
  }, []);

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <div className="text-gray-400">Chargement...</div>
    </div>
  );

  return (
    <div className="p-4 md:p-8">
      <div className="mb-6">
        <h1 className="text-xl md:text-2xl font-black text-white">Tableau de bord</h1>
        <p className="text-gray-400 mt-1 text-sm">Vue generale de Deukway</p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-6">
        <StatCard icon={MdPeople} label="Utilisateurs" value={stats.users} color="text-blue-400" bg="bg-blue-500/10" />
        <StatCard icon={MdHome} label="Annonces" value={stats.listings} color="text-orange-400" bg="bg-orange-500/10" />
        <StatCard icon={MdCalendarToday} label="Visites" value={stats.visits} color="text-green-400" bg="bg-green-500/10" />
        <StatCard icon={MdVerified} label="Verifies" value={stats.verified} color="text-yellow-400" bg="bg-yellow-500/10" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="bg-gray-900 border border-gray-800 rounded-2xl p-5">
          <h2 className="text-base font-bold text-white mb-4">Derniers utilisateurs</h2>
          <div className="space-y-3">
            {recentUsers.map(function(u) {
              return (
                <div key={u.id} className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-full bg-orange-500 flex items-center justify-center text-white font-bold text-sm flex-shrink-0">
                    {u.firstName[0]}{u.lastName[0]}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-white truncate">{u.firstName} {u.lastName}</p>
                    <p className="text-xs text-gray-500">{u.phone}</p>
                  </div>
                  <span className={`text-xs font-bold px-2 py-1 rounded-full flex-shrink-0 ${u.role==='OWNER'?'bg-green-500/10 text-green-400':'bg-blue-500/10 text-blue-400'}`}>
                    {u.role==='OWNER'?'Proprio':'Locataire'}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        <div className="bg-gray-900 border border-gray-800 rounded-2xl p-5">
          <h2 className="text-base font-bold text-white mb-4">Dernieres annonces</h2>
          <div className="space-y-3">
            {recentListings.map(function(l) {
              return (
                <div key={l.id} className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-gray-800 flex items-center justify-center flex-shrink-0">
                    <MdHome size={18} className="text-orange-400" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-white truncate">{l.title}</p>
                    <p className="text-xs text-gray-500">{l.neighborhood}, {l.city}</p>
                  </div>
                  <span className={`text-xs font-bold px-2 py-1 rounded-full flex-shrink-0 ${l.isActive?'bg-green-500/10 text-green-400':'bg-red-500/10 text-red-400'}`}>
                    {l.isActive?'Active':'Inactive'}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}