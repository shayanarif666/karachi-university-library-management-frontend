import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext';

// Layouts
import Layout from './components/layout/Layout';
import AdminLayout from './components/layout/AdminLayout';
import StudentLayout from './components/layout/StudentLayout';

// Static pages
import About from './pages/About';
import Contact from './pages/Contact';

// Public pages
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import Books from './pages/Books';
import BookDetail from './pages/BookDetail';
import NotFound from './pages/NotFound';

// Student pages
import StudentDashboard from './pages/student/StudentDashboard';
import MyBooks from './pages/student/MyBooks';
import MyFines from './pages/student/MyFines';
import MyReservations from './pages/student/MyReservations';
import Profile from './pages/student/Profile';

// Admin pages
import AdminDashboard from './pages/admin/AdminDashboard';
import ManageBooks from './pages/admin/ManageBooks';
import ManageUsers from './pages/admin/ManageUsers';
import ManageIssues from './pages/admin/ManageIssues';
import ManageFines from './pages/admin/ManageFines';
import ManageReservations from './pages/admin/ManageReservations';
import ManageReviews from './pages/admin/ManageReviews';
import AdminBookDetail from './pages/admin/AdminBookDetail';
import ActivityLogs from './pages/admin/ActivityLogs';

// Route guards
const ProtectedRoute = ({ children, roles }) => {
  const { user, loading } = useAuth();
  if (loading) return null;
  if (!user) return <Navigate to="/login" replace />;
  if (roles && !roles.includes(user.role)) return <Navigate to="/" replace />;
  return children;
};

const GuestRoute = ({ children }) => {
  const { user, loading } = useAuth();
  if (loading) return null;
  if (user) return <Navigate to={user.role === 'student' ? '/dashboard' : '/admin'} replace />;
  return children;
};

export default function App() {
  return (
    <Routes>
      {/* Public routes */}
      <Route element={<Layout />}>
        <Route path="/" element={<Home />} />
        <Route path="/books" element={<Books />} />
        <Route path="/books/:id" element={<BookDetail />} />
        <Route path="/about" element={<About />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="/login" element={<GuestRoute><Login /></GuestRoute>} />
        <Route path="/register" element={<GuestRoute><Register /></GuestRoute>} />
      </Route>

      {/* Student routes — dedicated sidebar layout */}
      <Route element={<ProtectedRoute roles={['student']}><StudentLayout /></ProtectedRoute>}>
        <Route path="/dashboard" element={<StudentDashboard />} />
        <Route path="/my-books" element={<MyBooks />} />
        <Route path="/my-fines" element={<MyFines />} />
        <Route path="/my-reservations" element={<MyReservations />} />
        <Route path="/profile" element={<Profile />} />
      </Route>

      {/* Admin routes */}
      <Route element={<ProtectedRoute roles={['admin', 'superadmin']}><AdminLayout /></ProtectedRoute>}>
        <Route path="/admin" element={<AdminDashboard />} />
        <Route path="/admin/books" element={<ManageBooks />} />
        <Route path="/admin/users" element={<ManageUsers />} />
        <Route path="/admin/issues" element={<ManageIssues />} />
        <Route path="/admin/fines" element={<ManageFines />} />
        <Route path="/admin/reservations" element={<ManageReservations />} />
        <Route path="/admin/reviews" element={<ManageReviews />} />
        <Route path="/admin/books/:id" element={<AdminBookDetail />} />
        <Route path="/admin/logs" element={<ActivityLogs />} />
      </Route>

      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}
