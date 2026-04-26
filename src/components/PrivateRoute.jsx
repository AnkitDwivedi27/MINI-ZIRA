import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';


function PrivateRoute({ children, requiredRole }) {
  const location = useLocation();
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="app" style={{ padding: 16 }}>
        Loading...
      </div>
    );
  }

  if (!user) return <Navigate to="/signup" state={{ from: location }} replace />;

  if (requiredRole && user.role !== requiredRole) {
    const fallback =
      user.role === 'manager' ? '/manager-dashboard' : '/employee-dashboard';
    return <Navigate to={fallback} replace />;
  }

  return children;
}

export default PrivateRoute;
