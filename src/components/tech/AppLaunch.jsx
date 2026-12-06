import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';

/* Home-screen icon start page (site.webmanifest start_url). Sends each person
   to the right place: techs to their jobs, owners to the board, others to
   the technician sign-in, since most home-screen installs are technicians. */
const AppLaunch = () => {
  const { currentUser, userProfile, loading } = useAuth();
  if (loading || (currentUser && !userProfile)) {
    return <div className="min-h-screen flex items-center justify-center text-gray-500">Loading…</div>;
  }
  if (userProfile?.role === 'tech') return <Navigate to="/tech/dashboard" replace />;
  if (userProfile?.role === 'owner') return <Navigate to="/dashboard" replace />;
  return <Navigate to="/tech" replace />;
};

export default AppLaunch;
