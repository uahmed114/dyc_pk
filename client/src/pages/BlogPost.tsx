import React from 'react';
import { useParams } from 'react-router-dom';
import MainNav from '@/components/navigation/main-nav';
import Footer from '@/components/footer';

const BlogPost = () => {
  const { slug } = useParams();

  return (
    <div className="min-h-screen flex flex-col">
      <MainNav />
      
      <main className="flex-grow flex items-center justify-center py-12 px-4">
        <div className="text-center p-8">
          <h2 className="text-2xl font-bold mb-4">Blog Post</h2>
          <p className="text-gray-600 mb-4">
            Blog posts are currently being developed.
          </p>
          <p className="text-sm text-gray-500">
            This feature will be available once the blog system is fully implemented.
          </p>
          {slug && (
            <p className="text-xs text-gray-400 mt-2">Slug: {slug}</p>
          )}
        </div>
      </main>
      
      <Footer />
    </div>
  );
};

export default BlogPost;