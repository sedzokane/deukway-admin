import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Users from './pages/Users';
import Listings from './pages/Listings';
import Visits from './pages/Visits';
import Layout from './components/Layout';

function PrivateRoute({ children }) {
  var token = localStorage.getItem('admin_token');
  var user = localStorage.getItem('admin_user');
  if (!token) return <Navigate to="/login" />;
  try {
    var u = JSON.parse(user);
    if (u.role !== 'ADMIN') return <Navigate to="/login" />;
  } catch(e) {
    return <Navigate to="/login" />;
  }
  return children;
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/" element={<PrivateRoute><Layout /></PrivateRoute>}>
          <Route index element={<Dashboard />} />
          <Route path="users" element={<Users />} />
          <Route path="listings" element={<Listings />} />
          <Route path="visits" element={<Visits />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}