import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import MainNav from '@/components/navigation/main-nav';
import Footer from '@/components/footer';
import AdminDashboardHeader from '@/components/admin/AdminDashboardHeader';
import AdminStatsGrid from '@/components/admin/AdminStatsGrid';
import AdminQuickActions from '@/components/admin/AdminQuickActions';
import AdminRecentActivity from '@/components/admin/AdminRecentActivity';
import BlogPostsManagement from '@/components/admin/BlogPostsManagement';
import { AdsManagement } from '@/components/admin/AdsManagement';
import { PhotoExtractionAdmin } from '@/components/admin/PhotoExtractionAdmin';
import { LawyersTableExtractionPanel } from '@/components/admin/LawyersTableExtractionPanel';
import { PracticeAreaGroupingPanel } from '@/components/admin/PracticeAreaGroupingPanel';
// Temporarily disabled admin components during migration
// import { AdAnalytics } from '@/components/admin/AdAnalytics';
// import BulkUploadManager from '@/components/admin/BulkUploadManager';
// import EnhancedBulkUploadManager from '@/components/admin/EnhancedBulkUploadManager';
import UploadProgressDashboard from '@/components/admin/UploadProgressDashboard';
import { AdminRouteGuard } from '@/components/security/AdminRouteGuard';
import { Button } from '@/components/ui/button';

const AdminDashboard = () => {
  const [activeTab, setActiveTab] = useState('overview');

  const renderActiveContent = () => {
    switch (activeTab) {
      case 'overview':
        return (
          <>
            <AdminStatsGrid />
            <div className="grid gap-6 md:grid-cols-2">
              <AdminQuickActions />
              <AdminRecentActivity />
            </div>
          </>
        );
      case 'blog':
        return <BlogPostsManagement />;
      case 'ads':
        return <AdsManagement />;
      case 'analytics':
        return <div className="p-6">Analytics feature temporarily disabled during migration</div>;
      case 'photos':
        return <PhotoExtractionAdmin />;
      case 'practice-areas':
        return <LawyersTableExtractionPanel />;
      case 'grouping':
        return <PracticeAreaGroupingPanel />;
      case 'bulk-upload':
        return <div className="p-6">Bulk upload feature temporarily disabled during migration</div>;
      case 'enhanced-upload':
        return <div className="p-6">Enhanced upload feature temporarily disabled during migration</div>;
      case 'upload-progress':
        return <UploadProgressDashboard />;
      default:
        return null;
    }
  };

  return (
    <AdminRouteGuard>
      <div className="min-h-screen bg-background">
        <MainNav />
        <main className="container mx-auto px-4 py-8">
          <AdminDashboardHeader />
          
          {/* Tab Navigation */}
          <div className="flex flex-wrap gap-2 mb-8 border-b pb-4">
            <Button
              variant={activeTab === 'overview' ? 'default' : 'ghost'}
              onClick={() => setActiveTab('overview')}
              size="sm"
            >
              Overview
            </Button>
            <Button
              variant={activeTab === 'blog' ? 'default' : 'ghost'}
              onClick={() => setActiveTab('blog')}
              size="sm"
            >
              Blog Posts
            </Button>
            <Button
              variant={activeTab === 'ads' ? 'default' : 'ghost'}
              onClick={() => setActiveTab('ads')}
              size="sm"
            >
              Ads
            </Button>
            <Link to="/admin/lawyer-management">
              <Button variant="outline" size="sm">
                Lawyer Management
              </Button>
            </Link>
            <Button
              variant={activeTab === 'analytics' ? 'default' : 'ghost'}
              onClick={() => setActiveTab('analytics')}
              size="sm"
            >
              Analytics
            </Button>
            <Button
              variant={activeTab === 'photos' ? 'default' : 'ghost'}
              onClick={() => setActiveTab('photos')}
              size="sm"
            >
              Photos
            </Button>
            <Button
              variant={activeTab === 'bulk-upload' ? 'default' : 'ghost'}
              onClick={() => setActiveTab('bulk-upload')}
              size="sm"
            >
              Bulk Upload
            </Button>
            <Button
              variant={activeTab === 'enhanced-upload' ? 'default' : 'ghost'}
              onClick={() => setActiveTab('enhanced-upload')}
              size="sm"
            >
              🚀 Enhanced Upload
            </Button>
            <Button
              variant={activeTab === 'practice-areas' ? 'default' : 'ghost'}
              onClick={() => setActiveTab('practice-areas')}
              size="sm"
            >
              Practice Areas
            </Button>
            <Button
              variant={activeTab === 'grouping' ? 'default' : 'ghost'}
              onClick={() => setActiveTab('grouping')}
              size="sm"
            >
              Area Grouping
            </Button>
            <Button
              variant={activeTab === 'upload-progress' ? 'default' : 'ghost'}
              onClick={() => setActiveTab('upload-progress')}
              size="sm"
            >
              Upload Progress
            </Button>
          </div>

          <div className="space-y-6">
            {renderActiveContent()}
          </div>
        </main>
        <Footer />
      </div>
    </AdminRouteGuard>
  );
};

export default AdminDashboard;