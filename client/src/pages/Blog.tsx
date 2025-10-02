import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { Clock, User, ArrowRight } from 'lucide-react';
import MainNav from '@/components/navigation/main-nav';
import Footer from '@/components/footer';
import { PageHeader } from '@/components/ui/page-header';
import { MetaTags } from '@/components/seo/MetaTags';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { BannerAd } from '@/components/ads/BannerAd';
import { SidebarAd } from '@/components/ads/SidebarAd';
import { InContentAd } from '@/components/ads/InContentAd';

const Blog = () => {
  const [featuredPosts, setFeaturedPosts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchBlogPosts();
  }, []);

  const fetchBlogPosts = async () => {
    try {
      const { data, error } = await supabase
        .from('blog_posts')
        .select('*')
        .eq('published', true)
        .order('display_order', { ascending: true });

      if (error) throw error;
      
      const formattedPosts = data?.map(post => ({
        id: post.slug,
        title: post.title,
        excerpt: post.excerpt || '',
        author: 'Legal Expert',
        publishedAt: post.created_at,
        readTime: '5 min read',
        category: 'Legal',
        image: post.featured_image || ''
      })) || [];
      
      setFeaturedPosts(formattedPosts);
    } catch (error) {
      console.error('Error fetching blog posts:', error);
    } finally {
      setLoading(false);
    }
  };

  const structuredData = {
    "@context": "https://schema.org",
    "@type": "Blog",
    "name": "Drop Your Case.pk Legal Blog",
    "description": "Expert legal insights, guides, and advice to help you navigate legal challenges",
    "url": "https://dropyourcase.com/blog",
    "publisher": {
      "@type": "Organization",
      "name": "Drop Your Case.pk",
      "logo": {
        "@type": "ImageObject",
        "url": "https://dropyourcase.com/logo.png"
      }
    },
    "blogPost": (featuredPosts as any[]).map(post => ({
      "@type": "BlogPosting",
      "headline": post.title,
      "description": post.excerpt,
      "url": `https://dropyourcase.com/blog/${post.id}`,
      "datePublished": post.publishedAt,
      "author": {
        "@type": "Organization",
        "name": post.author
      }
    }))
  };

  return (
    <>
      <MetaTags
        title="Legal Blog & Resources | Expert Legal Advice | Drop Your Case.pk"
        description="Expert legal insights, guides, and advice to help you navigate legal challenges. Read our comprehensive articles on personal injury, family law, criminal defense, and more."
        keywords="legal blog, legal advice, law articles, legal guides, attorney insights, legal resources, law tips"
        canonical="/blog"
        structuredData={structuredData}
      />
      
      <div className="min-h-screen flex flex-col">
        <MainNav />
        
        <main className="flex-grow">
          {/* Top Banner Ad */}
          <BannerAd position="top" page="blog" />
          
          {/* Hero Section */}
          <div className="bg-brand-700 text-white py-16">
            <div className="container">
              <PageHeader 
                title="Legal Blog & Resources" 
                description="Expert legal insights, guides, and advice to help you navigate legal challenges" 
                className="text-white mb-0"
                variant="dark"
              />
            </div>
          </div>
          
          {/* Featured Posts */}
          <div className="container py-12">
            <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
              {/* Main Content */}
              <div className="lg:col-span-3">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {featuredPosts.map((post) => (
                <Card key={post.id} className="overflow-hidden hover:shadow-lg transition-shadow">
                  {post.image && (
                    <div className="aspect-video overflow-hidden">
                      <img 
                        src={post.image} 
                        alt={post.title}
                        className="w-full h-full object-cover"
                      />
                    </div>
                  )}
                  
                  <CardHeader>
                    <Badge variant="secondary" className="w-fit mb-2">
                      {post.category}
                    </Badge>
                    <h2 className="text-xl font-semibold line-clamp-2">
                      {post.title}
                    </h2>
                  </CardHeader>
                  
                  <CardContent>
                    <p className="text-gray-600 mb-4 line-clamp-3">
                      {post.excerpt}
                    </p>
                    
                    <div className="flex items-center justify-between text-sm text-gray-500 mb-4">
                      <div className="flex items-center space-x-4">
                        <div className="flex items-center">
                          <User className="h-4 w-4 mr-1" />
                          {post.author}
                        </div>
                        <div className="flex items-center">
                          <Clock className="h-4 w-4 mr-1" />
                          {post.readTime}
                        </div>
                      </div>
                    </div>
                    
                    <Link 
                      to={`/blog/${post.id}`}
                      className="inline-flex items-center text-brand-600 hover:text-brand-700 font-medium"
                    >
                      Read More 
                      <ArrowRight className="h-4 w-4 ml-1" />
                    </Link>
                  </CardContent>
                </Card>
              ))}
                </div>
                
                {/* In-Content Ad after featured posts */}
                <InContentAd page="blog" className="mt-8" />
              </div>
              
              {/* Sidebar */}
              <div className="lg:col-span-1">
                <SidebarAd position="right" page="blog" sticky />
              </div>
            </div>
          </div>
          
          {/* Legal Topics Section */}
          <div className="bg-gray-50 py-12">
            <div className="container">
              <div className="text-center mb-12">
                <h2 className="text-3xl font-bold mb-4">Popular Legal Topics</h2>
                <p className="text-gray-600 max-w-2xl mx-auto">
                  Explore our comprehensive guides on the most common legal issues people face
                </p>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {[
                  'Personal Injury',
                  'Family Law',
                  'Criminal Defense',
                  'Business Law',
                  'Real Estate',
                  'Employment Law',
                  'Immigration',
                  'Estate Planning'
                ].map((topic) => (
                  <Link
                    key={topic}
                    to={`/practice-areas/${topic.toLowerCase().replace(/\s+/g, '-')}`}
                    className="bg-white p-6 rounded-lg text-center hover:shadow-md transition-shadow group"
                  >
                    <h3 className="font-semibold text-gray-900 group-hover:text-brand-600 transition-colors">
                      {topic}
                    </h3>
                    <p className="text-sm text-gray-500 mt-2">
                      Learn about {topic.toLowerCase()} laws and find qualified attorneys
                    </p>
                  </Link>
                ))}
              </div>
            </div>
          </div>
          
          {/* Middle Banner Ad */}
          <BannerAd position="middle" page="blog" />
          
          {/* CTA Section */}
          <div className="py-12">
            <div className="container text-center">
              <div className="bg-brand-50 p-8 rounded-lg max-w-3xl mx-auto">
                <h2 className="text-2xl font-bold mb-4">Need Legal Help?</h2>
                <p className="text-gray-600 mb-6">
                  Connect with qualified attorneys in your area who can help with your specific legal needs.
                </p>
                <Link 
                  to="/find-lawyers"
                  className="inline-flex items-center bg-brand-600 text-white px-6 py-3 rounded-lg hover:bg-brand-700 transition-colors"
                >
                  Find Lawyers Near You
                  <ArrowRight className="h-4 w-4 ml-2" />
                </Link>
              </div>
            </div>
          </div>
          
          {/* Bottom Banner Ad */}
          <BannerAd position="bottom" page="blog" />
        </main>
        
        <Footer />
      </div>
    </>
  );
};

export default Blog;