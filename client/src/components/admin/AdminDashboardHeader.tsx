
import React from 'react';
import { Shield, Users, Briefcase, BarChart3 } from 'lucide-react';

const AdminDashboardHeader = () => {
  return (
    <div className="mb-6">
      <div className="flex items-center space-x-3 mb-2">
        <Shield className="h-8 w-8 text-red-600" />
        <h1 className="text-3xl font-bold text-gray-900">Admin Dashboard</h1>
      </div>
      <p className="text-gray-600">
        Manage users, lawyers, content, and monitor site performance
      </p>
    </div>
  );
};

export default AdminDashboardHeader;
