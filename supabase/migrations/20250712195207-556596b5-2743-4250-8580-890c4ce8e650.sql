-- Add display_order field to blog_posts table
ALTER TABLE public.blog_posts 
ADD COLUMN display_order INTEGER;

-- Set initial display_order values based on created_at (oldest posts get higher numbers)
UPDATE public.blog_posts 
SET display_order = (
  SELECT ROW_NUMBER() OVER (ORDER BY created_at ASC)
  FROM public.blog_posts bp2 
  WHERE bp2.id = blog_posts.id
);

-- Add NOT NULL constraint after setting initial values
ALTER TABLE public.blog_posts 
ALTER COLUMN display_order SET NOT NULL;

-- Add index for better performance on ordering queries
CREATE INDEX idx_blog_posts_display_order ON public.blog_posts(display_order);

-- Add index for published posts ordering
CREATE INDEX idx_blog_posts_published_order ON public.blog_posts(is_published, display_order);