import { useState } from 'react';
import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { MdDashboard, MdPeople, MdHome, MdCalendarToday, MdLogout, MdMenu, MdClose } from 'react-icons/md';

var NAV = [
  { to: '/', icon: MdDashboard, label: 'Dashboard' },
  { to: '/users', icon: MdPeople, label: 'Utilisateurs' },
  { to: '/listings', icon: MdHome, label: 'Annonces' },
  { to: '/visits', icon: MdCalendarToday, label: 'Visites' },
];

export default function Layout() {
  var navigate = useNavigate();
  var user = JSON.parse(localStorage.getItem('admin_user') || '{}');
  var [open, setOpen] = useState(false);

  function handleLogout() {
    localStorage.removeItem('admin_token');
    localStorage.removeItem('admin_user');
    navigate('/login');
  }

  function Sidebar({ mobile }) {
    return (
      <div className={mobile ? 'flex flex-col h-full' : 'flex flex-col h-full'}>
        <div className="p-6 border-b border-gray-800">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-xl font-black text-white">🏠 Deukway</h1>
              <p className="text-xs text-gray-500 mt-1">Admin Panel</p>
            </div>
            {mobile && (
              <button onClick={() => setOpen(false)} className="text-gray-400 hover:text-white">
                <MdClose size={24} />
              </button>
            )}
          </div>
        </div>
        <nav className="flex-1 p-4 space-y-1">
          {NAV.map(function(item) {
            return (
              <NavLink key={item.to} to={item.to} end={item.to==='/'} onClick={() => setOpen(false)} className={function({isActive}) {
                return 'flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition ' +
                  (isActive ? 'bg-orange-500 text-white' : 'text-gray-400 hover:bg-gray-800 hover:text-white');
              }}>
                <item.icon size={20} />
                {item.label}
              </NavLink>
            );
          })}
        </nav>
        <div className="p-4 border-t border-gray-800">
          <div className="flex items-center gap-3 mb-4 px-2">
            <div className="w-8 h-8 rounded-full bg-orange-500 flex items-center justify-center text-white font-bold text-sm flex-shrink-0">
              {user.firstName ? user.firstName[0] : 'A'}
            </div>
            <div className="min-w-0">
              <p className="text-sm font-semibold text-white truncate">{user.firstName} {user.lastName}</p>
              <p className="text-xs text-gray-500">Administrateur</p>
            </div>
          </div>
          <button onClick={handleLogout} className="flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold text-red-400 hover:bg-red-500/10 w-full transition">
            <MdLogout size={20} />
            Se deconnecter
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-950 flex">
      {/* Sidebar desktop */}
      <aside className="hidden lg:flex w-64 bg-gray-900 border-r border-gray-800 flex-col fixed h-full z-10">
        <Sidebar mobile={false} />
      </aside>

      {/* Overlay mobile */}
      {open && (
        <div className="fixed inset-0 z-20 lg:hidden">
          <div className="absolute inset-0 bg-black/60" onClick={() => setOpen(false)} />
          <aside className="absolute left-0 top-0 h-full w-72 bg-gray-900 border-r border-gray-800 flex flex-col z-30">
            <Sidebar mobile={true} />
          </aside>
        </div>
      )}

      {/* Main */}
      <div className="flex-1 lg:ml-64 flex flex-col min-h-screen">
        {/* Header mobile */}
        <header className="lg:hidden bg-gray-900 border-b border-gray-800 px-4 py-3 flex items-center gap-3 sticky top-0 z-10">
          <button onClick={() => setOpen(true)} className="text-gray-400 hover:text-white">
            <MdMenu size={24} />
          </button>
          <h1 className="text-lg font-black text-white">🏠 Deukway Admin</h1>
        </header>
        <main className="flex-1 overflow-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}