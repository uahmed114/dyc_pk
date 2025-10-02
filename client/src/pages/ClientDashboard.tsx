import React from 'react';
import { useAuth } from '@/contexts/auth';
import ClientDashboard from '@/components/platform/ClientDashboard';
import { Navigate } from 'react-router-dom';

const ClientDashboardPage = () => {
  const { user, isClient } = useAuth();

  if (!user) {
    return <Navigate to="/sign-in" replace />;
  }

  if (!isClient()) {
    return <Navigate to="/" replace />;
  }

  return <ClientDashboard />;
};

export default ClientDashboardPage;