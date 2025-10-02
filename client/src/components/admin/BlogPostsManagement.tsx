import React, { useState, useEffect } from 'react';
import { Plus, Edit, Trash2, Eye, Calendar, User, ChevronUp, ChevronDown } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { MarkdownEditor } from './MarkdownEditor';
import { sanitizeHtmlContent, validateBlogPost, validateImageUrl } from '@/utils/security-sanitizer';

interface BlogPost {
  id: string;
  title: string;
  content: string;
  excerpt: string;
  author: string;
  category: string;
  slug: string;
  published_at: string | null;
  is_published: boolean;
  created_at: string;
  updated_at: string;
  meta_title?: string;
  meta_description?: string;
  featured_image_url?: string;
  display_order: number;
}

const BlogPostsManagement = () => {
  const [posts, setPosts] = useState<BlogPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingPost, setEditingPost] = useState<BlogPost | null>(null);
  const [showDialog, setShowDialog] = useState(false);
  const { toast } = useToast();

  // Form state
  const [formData, setFormData] = useState({
    title: '',
    content: '',
    excerpt: '',
    author: 'Drop Your Case.pk Team',
    category: 'Legal Advice',
    slug: '',
    is_published: false,
    meta_title: '',
    meta_description: '',
    featured_image_url: ''
  });

  useEffect(() => {
    fetchPosts();
  }, []);

  const fetchPosts = async () => {
    try {
      const { data, error } = await supabase
        .from('blog_posts')
        .select('*')
        .order('display_order', { ascending: true });

      if (error) throw error;
      setPosts((data || []).map(post => ({
        ...post,
        author: post.author_id || 'Unknown',
        category: 'General',  
        published_at: post.created_at,
        is_published: post.published
      })));
    } catch (error) {
      console.error('Error fetching posts:', error);
      toast({
        title: "Error",
        description: "Failed to fetch blog posts",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const getNextDisplayOrder = async () => {
    const { data, error } = await supabase
      .from('blog_posts')
      .select('display_order')
      .order('display_order', { ascending: false })
      .limit(1);
    
    if (error) throw error;
    
    return data && data.length > 0 ? data[0].display_order + 1 : 1;
  };

  const updateDisplayOrder = async (postId: string, newOrder: number) => {
    const { error } = await supabase
      .from('blog_posts')
      .update({ display_order: newOrder })
      .eq('id', postId);
    
    if (error) throw error;
  };

  const movePost = async (postId: string, direction: 'up' | 'down') => {
    const currentIndex = posts.findIndex(post => post.id === postId);
    const newIndex = direction === 'up' ? currentIndex - 1 : currentIndex + 1;
    
    if (newIndex < 0 || newIndex >= posts.length) return;

    const newPosts = [...posts];
    [newPosts[currentIndex], newPosts[newIndex]] = [newPosts[newIndex], newPosts[currentIndex]];
    
    setPosts(newPosts);

    try {
      // Update display_order for the swapped posts
      await Promise.all([
        updateDisplayOrder(newPosts[currentIndex].id, currentIndex + 1),
        updateDisplayOrder(newPosts[newIndex].id, newIndex + 1)
      ]);
      
      toast({
        title: "Success",
        description: "Post order updated successfully",
      });
    } catch (error) {
      console.error('Error updating order:', error);
      toast({
        title: "Error",
        description: "Failed to update post order",
        variant: "destructive",
      });
      fetchPosts(); // Revert on error
    }
  };

  const generateSlug = (title: string) => {
    return title
      .toLowerCase()
      .replace(/[^a-z0-9\s-]/g, '')
      .replace(/\s+/g, '-')
      .replace(/-+/g, '-')
      .trim();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    const slug = formData.slug || generateSlug(formData.title);
    
    // Validate input data
    const validation = validateBlogPost({
      title: formData.title,
      content: formData.content,
      excerpt: formData.excerpt,
      author: formData.author,
      category: formData.category,
      slug,
      meta_title: formData.meta_title,
      meta_description: formData.meta_description
    });
    
    if (!validation.isValid) {
      toast({
        title: "Validation Error",
        description: validation.errors.join(', '),
        variant: "destructive",
      });
      return;
    }
    
    // Validate featured image URL if provided
    if (formData.featured_image_url && !validateImageUrl(formData.featured_image_url)) {
      toast({
        title: "Invalid Image URL",
        description: "Please provide a valid image URL with .jpg, .png, .webp, or .gif extension",
        variant: "destructive",
      });
      return;
    }
    
    try {
      if (editingPost) {
        const dataToSave = {
          ...formData,
          slug,
          content: sanitizeHtmlContent(formData.content),
          excerpt: sanitizeHtmlContent(formData.excerpt || ''),
          published_at: formData.is_published ? new Date().toISOString() : null,
          meta_title: formData.meta_title || formData.title,
          meta_description: formData.meta_description || formData.excerpt
        };

        const { error } = await supabase
          .from('blog_posts')
          .update(dataToSave)
          .eq('id', editingPost.id);
        
        if (error) throw error;
        
        toast({
          title: "Success",
          description: "Blog post updated successfully",
        });
      } else {
        const nextOrder = await getNextDisplayOrder();
        const dataToSave = {
          ...formData,
          slug,
          content: sanitizeHtmlContent(formData.content),
          excerpt: sanitizeHtmlContent(formData.excerpt || ''),
          published_at: formData.is_published ? new Date().toISOString() : null,
          meta_title: formData.meta_title || formData.title,
          meta_description: formData.meta_description || formData.excerpt,
          display_order: nextOrder
        };

        const { error } = await supabase
          .from('blog_posts')
          .insert(dataToSave);
        
        if (error) throw error;
        
        toast({
          title: "Success",
          description: "Blog post created successfully",
        });
      }
      
      fetchPosts();
      resetForm();
      setShowDialog(false);
    } catch (error) {
      console.error('Error saving post:', error);
      toast({
        title: "Error",
        description: "Failed to save blog post",
        variant: "destructive",
      });
    }
  };

  const handleEdit = (post: BlogPost) => {
    setEditingPost(post);
    setFormData({
      title: post.title,
      content: post.content,
      excerpt: post.excerpt,
      author: post.author,
      category: post.category,
      slug: post.slug,
      is_published: post.is_published,
      meta_title: post.meta_title || '',
      meta_description: post.meta_description || '',
      featured_image_url: post.featured_image_url || ''
    });
    setShowDialog(true);
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this blog post?')) return;
    
    try {
      const { error } = await supabase
        .from('blog_posts')
        .delete()
        .eq('id', id);
      
      if (error) throw error;
      
      toast({
        title: "Success",
        description: "Blog post deleted successfully",
      });
      
      fetchPosts();
    } catch (error) {
      console.error('Error deleting post:', error);
      toast({
        title: "Error",
        description: "Failed to delete blog post",
        variant: "destructive",
      });
    }
  };

  const resetForm = () => {
    setFormData({
      title: '',
      content: '',
      excerpt: '',
      author: 'Drop Your Case.pk Team',
      category: 'Legal Advice',
      slug: '',
      is_published: false,
      meta_title: '',
      meta_description: '',
      featured_image_url: ''
    });
    setEditingPost(null);
  };

  const handleNewPost = () => {
    resetForm();
    setShowDialog(true);
  };

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Blog Posts Management</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-4">Loading blog posts...</div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle>Blog Posts Management</CardTitle>
          <Dialog open={showDialog} onOpenChange={setShowDialog}>
            <DialogTrigger asChild>
              <Button onClick={handleNewPost}>
                <Plus className="h-4 w-4 mr-2" />
                New Post
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>
                  {editingPost ? 'Edit Blog Post' : 'Create New Blog Post'}
                </DialogTitle>
              </DialogHeader>
              
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="title">Title</Label>
                    <Input
                      id="title"
                      value={formData.title}
                      onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                      required
                    />
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="slug">Slug</Label>
                    <Input
                      id="slug"
                      value={formData.slug}
                      onChange={(e) => setFormData({ ...formData, slug: e.target.value })}
                      placeholder="Auto-generated from title"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="author">Author</Label>
                    <Input
                      id="author"
                      value={formData.author}
                      onChange={(e) => setFormData({ ...formData, author: e.target.value })}
                    />
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="category">Category</Label>
                    <Input
                      id="category"
                      value={formData.category}
                      onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="excerpt">Excerpt</Label>
                  <Textarea
                    id="excerpt"
                    value={formData.excerpt}
                    onChange={(e) => setFormData({ ...formData, excerpt: e.target.value })}
                    rows={3}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="content">Content</Label>
                  <MarkdownEditor
                    value={formData.content}
                    onChange={(value) => setFormData({ ...formData, content: value })}
                    placeholder="Write your blog post content in Markdown format..."
                    rows={15}
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="meta_title">Meta Title (SEO)</Label>
                    <Input
                      id="meta_title"
                      value={formData.meta_title}
                      onChange={(e) => setFormData({ ...formData, meta_title: e.target.value })}
                      placeholder="Auto-generated from title"
                    />
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="featured_image_url">Featured Image URL</Label>
                    <Input
                      id="featured_image_url"
                      value={formData.featured_image_url}
                      onChange={(e) => setFormData({ ...formData, featured_image_url: e.target.value })}
                      placeholder="/images/blog/example.jpg"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="meta_description">Meta Description (SEO)</Label>
                  <Textarea
                    id="meta_description"
                    value={formData.meta_description}
                    onChange={(e) => setFormData({ ...formData, meta_description: e.target.value })}
                    rows={2}
                    placeholder="Auto-generated from excerpt"
                  />
                </div>

                <div className="flex items-center space-x-2">
                  <Switch
                    id="is_published"
                    checked={formData.is_published}
                    onCheckedChange={(checked) => setFormData({ ...formData, is_published: checked })}
                  />
                  <Label htmlFor="is_published">Publish immediately</Label>
                </div>

                <div className="flex gap-2">
                  <Button type="submit">
                    {editingPost ? 'Update' : 'Create'} Post
                  </Button>
                  <Button type="button" variant="outline" onClick={() => setShowDialog(false)}>
                    Cancel
                  </Button>
                </div>
              </form>
            </DialogContent>
          </Dialog>
        </div>
      </CardHeader>
      
      <CardContent>
        <div className="mb-4 text-sm text-muted-foreground">
          Use the arrow buttons to reorder posts. The order will be reflected on the website.
        </div>
        
        <div className="space-y-4">
          {posts.map((post, index) => (
            <div key={post.id} className="border rounded-lg p-4 bg-card">
              <div className="flex items-start justify-between">
                <div className="flex items-start gap-3 flex-1">
                  <div className="flex flex-col gap-1">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => movePost(post.id, 'up')}
                      disabled={index === 0}
                      className="h-6 w-6 p-0"
                    >
                      <ChevronUp className="h-3 w-3" />
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => movePost(post.id, 'down')}
                      disabled={index === posts.length - 1}
                      className="h-6 w-6 p-0"
                    >
                      <ChevronDown className="h-3 w-3" />
                    </Button>
                  </div>
                  
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <h3 className="font-semibold text-lg">{post.title}</h3>
                      <Badge variant={post.is_published ? "default" : "secondary"}>
                        {post.is_published ? "Published" : "Draft"}
                      </Badge>
                      <Badge variant="outline" className="text-xs">
                        #{post.display_order}
                      </Badge>
                    </div>
                    
                    <p className="text-muted-foreground text-sm mb-3 line-clamp-2">
                      {post.excerpt}
                    </p>
                    
                    <div className="flex items-center gap-4 text-sm text-muted-foreground">
                      <div className="flex items-center gap-1">
                        <User className="h-4 w-4" />
                        {post.author}
                      </div>
                      <div className="flex items-center gap-1">
                        <Calendar className="h-4 w-4" />
                        {new Date(post.created_at).toLocaleDateString()}
                      </div>
                      <Badge variant="outline">{post.category}</Badge>
                    </div>
                  </div>
                </div>
                
                <div className="flex gap-2">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => window.open(`/blog/${post.slug}`, '_blank')}
                  >
                    <Eye className="h-4 w-4" />
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => handleEdit(post)}
                  >
                    <Edit className="h-4 w-4" />
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => handleDelete(post.id)}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </div>
          ))}
          
          {posts.length === 0 && (
            <div className="text-center py-8 text-muted-foreground">
              No blog posts found. Create your first post!
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
};

export default BlogPostsManagement;