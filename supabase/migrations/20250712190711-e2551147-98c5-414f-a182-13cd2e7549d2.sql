-- Create blog_posts table for admin-managed content
CREATE TABLE public.blog_posts (
    id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
    title TEXT NOT NULL,
    content TEXT NOT NULL,
    excerpt TEXT,
    author TEXT DEFAULT 'Drop Your Case Team',
    category TEXT DEFAULT 'Legal Advice',
    slug TEXT NOT NULL UNIQUE,
    published_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
    is_published BOOLEAN NOT NULL DEFAULT false,
    meta_title TEXT,
    meta_description TEXT,
    featured_image_url TEXT
);

-- Enable Row Level Security
ALTER TABLE public.blog_posts ENABLE ROW LEVEL SECURITY;

-- Create policies for blog posts
CREATE POLICY "Anyone can view published blog posts" 
ON public.blog_posts 
FOR SELECT 
USING (is_published = true);

CREATE POLICY "Admins can manage all blog posts" 
ON public.blog_posts 
FOR ALL 
USING (has_role(auth.uid(), 'admin'::app_role))
WITH CHECK (has_role(auth.uid(), 'admin'::app_role));

-- Create function to update timestamps
CREATE OR REPLACE FUNCTION public.update_blog_posts_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger for automatic timestamp updates
CREATE TRIGGER update_blog_posts_updated_at
BEFORE UPDATE ON public.blog_posts
FOR EACH ROW
EXECUTE FUNCTION public.update_blog_posts_updated_at();

-- Create index for better performance
CREATE INDEX idx_blog_posts_published ON public.blog_posts(is_published, published_at DESC);
CREATE INDEX idx_blog_posts_slug ON public.blog_posts(slug);
CREATE INDEX idx_blog_posts_category ON public.blog_posts(category);

-- Insert some sample blog posts
INSERT INTO public.blog_posts (title, content, excerpt, slug, is_published, published_at, meta_title, meta_description) VALUES
('How to Choose the Right Lawyer for Your Case', 'Selecting the right lawyer can make or break your legal case. Here are key factors to consider when making this crucial decision...

## Research Their Experience
Look for lawyers who specialize in your type of case. A divorce attorney may not be the best choice for a criminal defense case.

## Check Their Track Record
Ask about their success rate and recent case outcomes. Don''t be afraid to ask for references.

## Consider Communication Style
Your lawyer should be accessible and communicate in terms you understand.

## Evaluate Fees and Costs
Understand their fee structure upfront. Some work on contingency, others charge hourly rates.

## Trust Your Instincts
Choose someone you feel comfortable with and trust to represent your interests.', 'Learn the essential factors to consider when selecting legal representation for your case.', 'how-to-choose-right-lawyer', true, now(), 'How to Choose the Right Lawyer - Expert Legal Advice', 'Expert guide on selecting the right lawyer for your legal case. Learn key factors, questions to ask, and red flags to avoid.'),

('Understanding Personal Injury Claims', 'Personal injury law can be complex, but understanding the basics can help you navigate the process more effectively...

## What Constitutes Personal Injury?
Personal injury occurs when someone is hurt due to another party''s negligence or intentional actions.

## Types of Personal Injury Cases
- Car accidents
- Slip and fall incidents
- Medical malpractice
- Product liability
- Workplace injuries

## The Claims Process
1. Seek immediate medical attention
2. Document everything
3. Contact a personal injury lawyer
4. File your claim
5. Negotiate settlement or go to trial

## Compensation Types
You may be entitled to medical expenses, lost wages, pain and suffering, and other damages.', 'A comprehensive guide to understanding personal injury claims and your legal rights.', 'understanding-personal-injury-claims', true, now(), 'Personal Injury Claims Guide - Know Your Rights', 'Complete guide to personal injury claims. Learn about types of cases, the claims process, and potential compensation.'),

('Family Law Basics: Divorce and Child Custody', 'Family law matters are often emotionally charged and legally complex. Here''s what you need to know...

## Divorce Proceedings
Understanding the difference between contested and uncontested divorce can save time and money.

## Child Custody Considerations
Courts prioritize the best interests of the child when making custody decisions.

## Property Division
Learn about community property vs. equitable distribution laws in your state.

## Spousal Support
Factors that determine alimony awards and duration.

## Working with Your Attorney
Communication and preparation are key to successful outcomes in family law cases.', 'Essential information about divorce proceedings, child custody, and family law matters.', 'family-law-basics-divorce-custody', true, now(), 'Family Law Guide - Divorce & Child Custody Basics', 'Expert guidance on family law including divorce proceedings, child custody, property division, and spousal support.');