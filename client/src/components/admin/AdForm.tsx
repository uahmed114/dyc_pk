import React, { useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { useToast } from '@/hooks/use-toast';
import { ArrowLeft } from 'lucide-react';
import { validateAdCode, sanitizePlainText } from '@/utils/security-sanitizer';

interface AdFormProps {
  ad?: any;
  onSubmit: () => void;
  onCancel: () => void;
}

const adTypes = [
  { value: 'banner', label: 'Banner' },
  { value: 'sidebar', label: 'Sidebar' },
  { value: 'in-content', label: 'In-Content' },
  { value: 'header', label: 'Header' },
  { value: 'footer', label: 'Footer' },
];

const positions = [
  { value: 'top', label: 'Top' },
  { value: 'middle', label: 'Middle' },
  { value: 'bottom', label: 'Bottom' },
  { value: 'left', label: 'Left' },
  { value: 'right', label: 'Right' },
];

const pageOptions = [
  { value: 'all', label: 'All Pages' },
  { value: 'home', label: 'Homepage' },
  { value: 'blog', label: 'Blog Posts' },
  { value: 'lawyers', label: 'Find Lawyers' },
  { value: 'profile', label: 'Lawyer Profiles' },
];

export const AdForm: React.FC<AdFormProps> = ({ ad, onSubmit, onCancel }) => {
  const [formData, setFormData] = useState({
    name: ad?.name || '',
    ad_type: ad?.ad_type || '',
    position: ad?.position || '',
    ad_code: ad?.ad_code || '',
    is_active: ad?.is_active ?? true,
    pages: ad?.pages || [],
    start_date: ad?.start_date ? ad.start_date.split('T')[0] : '',
    end_date: ad?.end_date ? ad.end_date.split('T')[0] : '',
  });
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    // Validate ad code
    const adCodeValidation = validateAdCode(formData.ad_code);
    if (!adCodeValidation.isValid) {
      toast({
        title: "Invalid Ad Code",
        description: adCodeValidation.errors.join(', '),
        variant: "destructive",
      });
      setLoading(false);
      return;
    }

    // Validate and sanitize form data
    if (!formData.name.trim() || formData.name.length > 100) {
      toast({
        title: "Validation Error",
        description: "Ad name is required and must be less than 100 characters",
        variant: "destructive",
      });
      setLoading(false);
      return;
    }

    try {
      const payload = {
        ...formData,
        name: sanitizePlainText(formData.name.trim()),
        start_date: formData.start_date || null,
        end_date: formData.end_date || null,
      };

      if (ad) {
        const { error } = await supabase
          .from('ads')
          .update(payload)
          .eq('id', ad.id);
        if (error) throw error;
      } else {
        const { error } = await supabase
          .from('ads')
          .insert([payload]);
        if (error) throw error;
      }

      toast({
        title: "Success",
        description: `Ad ${ad ? 'updated' : 'created'} successfully`,
      });
      onSubmit();
    } catch (error) {
      console.error('Error saving ad:', error);
      toast({
        title: "Error",
        description: `Failed to ${ad ? 'update' : 'create'} ad`,
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handlePageToggle = (page: string) => {
    setFormData(prev => ({
      ...prev,
      pages: prev.pages.includes(page)
        ? prev.pages.filter(p => p !== page)
        : [...prev.pages, page]
    }));
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="outline" size="sm" onClick={onCancel}>
          <ArrowLeft className="w-4 h-4" />
        </Button>
        <h2 className="text-2xl font-bold">{ad ? 'Edit Ad' : 'Create New Ad'}</h2>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Ad Configuration</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="name">Ad Name</Label>
                <Input
                  id="name"
                  value={formData.name}
                  onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                  placeholder="e.g., Homepage Header Banner"
                  required
                />
              </div>

              <div>
                <Label htmlFor="ad_type">Ad Type</Label>
                <Select
                  value={formData.ad_type}
                  onValueChange={(value) => setFormData(prev => ({ ...prev, ad_type: value }))}
                  required
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select ad type" />
                  </SelectTrigger>
                  <SelectContent>
                    {adTypes.map((type) => (
                      <SelectItem key={type.value} value={type.value}>
                        {type.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label htmlFor="position">Position</Label>
                <Select
                  value={formData.position}
                  onValueChange={(value) => setFormData(prev => ({ ...prev, position: value }))}
                  required
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select position" />
                  </SelectTrigger>
                  <SelectContent>
                    {positions.map((pos) => (
                      <SelectItem key={pos.value} value={pos.value}>
                        {pos.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="flex items-center space-x-2">
                <Checkbox
                  id="is_active"
                  checked={formData.is_active}
                  onCheckedChange={(checked) => setFormData(prev => ({ ...prev, is_active: checked }))}
                />
                <Label htmlFor="is_active">Active</Label>
              </div>
            </div>

            <div>
              <Label>Pages to Display</Label>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-2 mt-2">
                {pageOptions.map((page) => (
                  <div key={page.value} className="flex items-center space-x-2">
                    <Checkbox
                      id={`page-${page.value}`}
                      checked={formData.pages.includes(page.value)}
                      onCheckedChange={() => handlePageToggle(page.value)}
                    />
                    <Label htmlFor={`page-${page.value}`}>{page.label}</Label>
                  </div>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="start_date">Start Date (Optional)</Label>
                <Input
                  id="start_date"
                  type="date"
                  value={formData.start_date}
                  onChange={(e) => setFormData(prev => ({ ...prev, start_date: e.target.value }))}
                />
              </div>

              <div>
                <Label htmlFor="end_date">End Date (Optional)</Label>
                <Input
                  id="end_date"
                  type="date"
                  value={formData.end_date}
                  onChange={(e) => setFormData(prev => ({ ...prev, end_date: e.target.value }))}
                />
              </div>
            </div>

            <div>
              <Label htmlFor="ad_code">Ad Code (HTML/JavaScript)</Label>
              <Textarea
                id="ad_code"
                value={formData.ad_code}
                onChange={(e) => setFormData(prev => ({ ...prev, ad_code: e.target.value }))}
                placeholder="Paste your ad network code here (Google AdSense, etc.)"
                rows={6}
                required
              />
              <p className="text-sm text-muted-foreground mt-1">
                Paste the ad code from your ad network (Google AdSense, Media.net, etc.)
              </p>
            </div>

            <div className="flex gap-4">
              <Button type="submit" disabled={loading}>
                {loading ? 'Saving...' : (ad ? 'Update Ad' : 'Create Ad')}
              </Button>
              <Button type="button" variant="outline" onClick={onCancel}>
                Cancel
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
};