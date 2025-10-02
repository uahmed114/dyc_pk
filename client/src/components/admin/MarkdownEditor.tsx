import React, { useState } from 'react';
import { Eye, Edit, HelpCircle } from 'lucide-react';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { defaultMarkdownParser } from '@/utils/markdown-parser';

interface MarkdownEditorProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  rows?: number;
}

export const MarkdownEditor: React.FC<MarkdownEditorProps> = ({
  value,
  onChange,
  placeholder = "Write your content in Markdown format...",
  rows = 12
}) => {
  const [activeTab, setActiveTab] = useState<'edit' | 'preview'>('edit');

  const previewContent = defaultMarkdownParser.parse(value);

  const markdownGuide = `
# Markdown Guide

## Headers
# H1 Header
## H2 Header  
### H3 Header

## Text Formatting
**Bold text**
*Italic text*
~~Strikethrough~~
\`Inline code\`

## Links
[Link text](https://example.com)

## Lists
- Unordered item 1
- Unordered item 2

1. Ordered item 1
2. Ordered item 2

## Code Blocks
\`\`\`javascript
const example = "Hello World";
console.log(example);
\`\`\`

## Blockquotes
> This is a blockquote
> It can span multiple lines

## Tables
| Header 1 | Header 2 |
|----------|----------|
| Cell 1   | Cell 2   |
| Cell 3   | Cell 4   |

## Horizontal Rule
---
  `;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <Tabs value={activeTab} onValueChange={(value) => setActiveTab(value as 'edit' | 'preview')}>
          <TabsList className="grid w-full grid-cols-2 max-w-xs">
            <TabsTrigger value="edit" className="flex items-center gap-2">
              <Edit className="h-4 w-4" />
              Edit
            </TabsTrigger>
            <TabsTrigger value="preview" className="flex items-center gap-2">
              <Eye className="h-4 w-4" />
              Preview
            </TabsTrigger>
          </TabsList>
        </Tabs>

        <Dialog>
          <DialogTrigger asChild>
            <Button variant="outline" size="sm">
              <HelpCircle className="h-4 w-4 mr-2" />
              Markdown Guide
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Markdown Syntax Guide</DialogTitle>
            </DialogHeader>
            <div className="prose prose-sm max-w-none">
              {defaultMarkdownParser.parse(markdownGuide)}
            </div>
          </DialogContent>
        </Dialog>
      </div>

      <div className="border rounded-lg overflow-hidden">
        {activeTab === 'edit' ? (
          <div className="relative">
            <Textarea
              value={value}
              onChange={(e) => onChange(e.target.value)}
              placeholder={placeholder}
              rows={rows}
              className="resize-none border-0 focus:ring-0 font-mono text-sm"
            />
            <div className="absolute top-2 right-2 text-xs text-muted-foreground bg-background px-2 py-1 rounded">
              Markdown
            </div>
          </div>
        ) : (
          <Card className="border-0 shadow-none">
            <CardHeader className="pb-4">
              <CardTitle className="text-sm text-muted-foreground">Preview</CardTitle>
            </CardHeader>
            <CardContent className="pt-0">
              {previewContent.length > 0 ? (
                <div className="prose prose-sm max-w-none">
                  {previewContent}
                </div>
              ) : (
                <div className="text-muted-foreground italic">
                  Nothing to preview yet. Start writing in the Edit tab.
                </div>
              )}
            </CardContent>
          </Card>
        )}
      </div>

      <div className="text-xs text-muted-foreground">
        <p>
          <strong>Tip:</strong> Use the Preview tab to see how your content will look when published.
          The markdown guide shows all supported formatting options.
        </p>
      </div>
    </div>
  );
};