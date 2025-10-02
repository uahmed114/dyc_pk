import React from 'react';

export interface MarkdownParserOptions {
  enableHtml?: boolean;
  maxHeaderLevel?: number;
}

export class MarkdownParser {
  private options: MarkdownParserOptions;

  constructor(options: MarkdownParserOptions = {}) {
    this.options = {
      enableHtml: false,
      maxHeaderLevel: 6,
      ...options
    };
  }

  parse(markdown: string): JSX.Element[] {
    if (!markdown) return [];
    
    const lines = markdown.split('\n');
    const elements: JSX.Element[] = [];
    let lineIndex = 0;
    let key = 0;

    while (lineIndex < lines.length) {
      const result = this.parseLine(lines, lineIndex, key);
      if (result.element) {
        elements.push(result.element);
      }
      lineIndex = result.nextLineIndex;
      key = result.nextKey;
    }

    return elements;
  }

  private parseLine(lines: string[], startIndex: number, startKey: number): {
    element: JSX.Element | null;
    nextLineIndex: number;
    nextKey: number;
  } {
    const line = lines[startIndex];
    let key = startKey;

    // Empty line
    if (line.trim() === '') {
      return {
        element: React.createElement('div', { key: key++, className: 'h-4' }),
        nextLineIndex: startIndex + 1,
        nextKey: key
      };
    }

    // Headers
    const headerMatch = line.match(/^(#{1,6})\s+(.+)$/);
    if (headerMatch) {
      const level = Math.min(headerMatch[1].length, this.options.maxHeaderLevel || 6);
      const content = headerMatch[2];
      const className = this.getHeaderClassName(level);
      
      return {
        element: React.createElement(`h${level}`, {
          key: key++,
          className
        }, content),
        nextLineIndex: startIndex + 1,
        nextKey: key
      };
    }

    // Code blocks
    if (line.startsWith('```')) {
      const codeResult = this.parseCodeBlock(lines, startIndex, key);
      return codeResult;
    }

    // Blockquotes
    if (line.startsWith('> ')) {
      const blockquoteResult = this.parseBlockquote(lines, startIndex, key);
      return blockquoteResult;
    }

    // Horizontal rules
    if (/^[-*_]{3,}$/.test(line.trim())) {
      return {
        element: React.createElement('hr', {
          key: key++,
          className: 'my-6 border-border'
        }),
        nextLineIndex: startIndex + 1,
        nextKey: key
      };
    }

    // Unordered lists
    if (/^[\s]*[-*+]\s/.test(line)) {
      const listResult = this.parseList(lines, startIndex, key, 'ul');
      return listResult;
    }

    // Ordered lists
    if (/^[\s]*\d+\.\s/.test(line)) {
      const listResult = this.parseList(lines, startIndex, key, 'ol');
      return listResult;
    }

    // Tables
    if (line.includes('|') && lines[startIndex + 1]?.includes('|')) {
      const tableResult = this.parseTable(lines, startIndex, key);
      if (tableResult.element) {
        return tableResult;
      }
    }

    // Regular paragraph
    return {
      element: React.createElement('p', {
        key: key++,
        className: 'mb-4 text-muted-foreground leading-relaxed'
      }, ...this.parseInlineElements(line)),
      nextLineIndex: startIndex + 1,
      nextKey: key
    };
  }

  private parseCodeBlock(lines: string[], startIndex: number, startKey: number): {
    element: JSX.Element;
    nextLineIndex: number;
    nextKey: number;
  } {
    let key = startKey;
    const startLine = lines[startIndex];
    const language = startLine.slice(3).trim();
    const codeLines: string[] = [];
    let endIndex = startIndex + 1;

    // Find closing ```
    while (endIndex < lines.length && !lines[endIndex].startsWith('```')) {
      codeLines.push(lines[endIndex]);
      endIndex++;
    }

    const codeContent = codeLines.join('\n');
    
    return {
      element: React.createElement('pre', {
        key: key++,
        className: 'bg-muted p-4 rounded-lg overflow-x-auto my-4 border'
      }, React.createElement('code', {
        className: `block text-sm font-mono ${language ? `language-${language}` : ''}`
      }, codeContent)),
      nextLineIndex: endIndex + 1,
      nextKey: key
    };
  }

  private parseBlockquote(lines: string[], startIndex: number, startKey: number): {
    element: JSX.Element;
    nextLineIndex: number;
    nextKey: number;
  } {
    let key = startKey;
    const quoteLines: string[] = [];
    let endIndex = startIndex;

    // Collect all consecutive blockquote lines
    while (endIndex < lines.length && lines[endIndex].startsWith('> ')) {
      quoteLines.push(lines[endIndex].slice(2));
      endIndex++;
    }

    const content = quoteLines.join(' ');
    
    return {
      element: React.createElement('blockquote', {
        key: key++,
        className: 'border-l-4 border-primary pl-4 py-2 my-4 italic text-muted-foreground bg-muted/30 rounded-r'
      }, ...this.parseInlineElements(content)),
      nextLineIndex: endIndex,
      nextKey: key
    };
  }

  private parseList(lines: string[], startIndex: number, startKey: number, type: 'ul' | 'ol'): {
    element: JSX.Element;
    nextLineIndex: number;
    nextKey: number;
  } {
    let key = startKey;
    const items: JSX.Element[] = [];
    let endIndex = startIndex;
    const listPattern = type === 'ul' ? /^[\s]*[-*+]\s(.+)$/ : /^[\s]*\d+\.\s(.+)$/;

    while (endIndex < lines.length) {
      const line = lines[endIndex];
      const match = line.match(listPattern);
      
      if (match) {
        items.push(React.createElement('li', {
          key: key++,
          className: 'mb-2 text-muted-foreground'
        }, ...this.parseInlineElements(match[1])));
        endIndex++;
      } else if (line.trim() === '') {
        endIndex++;
      } else {
        break;
      }
    }

    const listClassName = type === 'ul' 
      ? 'list-disc list-inside ml-4 mb-4' 
      : 'list-decimal list-inside ml-4 mb-4';

    return {
      element: React.createElement(type, {
        key: key++,
        className: listClassName
      }, ...items),
      nextLineIndex: endIndex,
      nextKey: key
    };
  }

  private parseTable(lines: string[], startIndex: number, startKey: number): {
    element: JSX.Element | null;
    nextLineIndex: number;
    nextKey: number;
  } {
    let key = startKey;
    let endIndex = startIndex;
    const tableRows: string[][] = [];

    // Parse table rows
    while (endIndex < lines.length && lines[endIndex].includes('|')) {
      const row = lines[endIndex]
        .split('|')
        .map(cell => cell.trim())
        .filter(cell => cell !== '');
      
      // Skip separator row
      if (!row.every(cell => /^[-:|\s]*$/.test(cell))) {
        tableRows.push(row);
      }
      endIndex++;
    }

    if (tableRows.length < 2) {
      return {
        element: null,
        nextLineIndex: startIndex + 1,
        nextKey: key
      };
    }

    const headerRow = tableRows[0];
    const bodyRows = tableRows.slice(1);

    const thead = React.createElement('thead', { key: key++ },
      React.createElement('tr', { className: 'border-b' },
        ...headerRow.map((cell, i) => 
          React.createElement('th', {
            key: i,
            className: 'px-4 py-2 text-left font-semibold'
          }, ...this.parseInlineElements(cell))
        )
      )
    );

    const tbody = React.createElement('tbody', { key: key++ },
      ...bodyRows.map((row, i) =>
        React.createElement('tr', {
          key: i,
          className: 'border-b'
        }, ...row.map((cell, j) =>
          React.createElement('td', {
            key: j,
            className: 'px-4 py-2'
          }, ...this.parseInlineElements(cell))
        ))
      )
    );

    return {
      element: React.createElement('div', {
        key: key++,
        className: 'overflow-x-auto my-4'
      }, React.createElement('table', {
        className: 'min-w-full border border-border rounded-lg'
      }, thead, tbody)),
      nextLineIndex: endIndex,
      nextKey: key
    };
  }

  private parseInlineElements(text: string): (string | JSX.Element)[] {
    if (!text) return [];
    
    const result: (string | JSX.Element)[] = [];
    let remaining = text;
    let key = 0;

    while (remaining.length > 0) {
      const patterns = [
        { type: 'bold', regex: /\*\*(.*?)\*\*/, tag: 'strong', className: 'font-semibold text-foreground' },
        { type: 'italic', regex: /\*(.*?)\*/, tag: 'em', className: 'italic' },
        { type: 'code', regex: /`(.*?)`/, tag: 'code', className: 'bg-muted px-2 py-1 rounded text-sm font-mono text-foreground' },
        { type: 'strikethrough', regex: /~~(.*?)~~/, tag: 'del', className: 'line-through' },
        { type: 'link', regex: /\[([^\]]+)\]\(([^)]+)\)/ }
      ];

      let earliestMatch: { index: number; length: number; element: JSX.Element | null; type: string } | null = null;

      for (const pattern of patterns) {
        const match = remaining.match(pattern.regex);
        if (match && match.index !== undefined) {
          const index = match.index;
          if (!earliestMatch || index < earliestMatch.index) {
            if (pattern.type === 'link') {
              earliestMatch = {
                index,
                length: match[0].length,
                element: React.createElement('a', {
                  key: key++,
                  href: match[2],
                  className: 'text-primary underline hover:text-primary/80',
                  target: '_blank',
                  rel: 'noopener noreferrer'
                }, match[1]),
                type: pattern.type
              };
            } else {
              earliestMatch = {
                index,
                length: match[0].length,
                element: React.createElement(pattern.tag as keyof JSX.IntrinsicElements, {
                  key: key++,
                  className: pattern.className
                }, match[1]),
                type: pattern.type
              };
            }
          }
        }
      }

      if (earliestMatch && earliestMatch.element) {
        // Add text before the match
        if (earliestMatch.index > 0) {
          result.push(remaining.substring(0, earliestMatch.index));
        }
        
        // Add the formatted element
        result.push(earliestMatch.element);
        
        // Continue with remaining text
        remaining = remaining.substring(earliestMatch.index + earliestMatch.length);
      } else {
        // No more formatting found, add remaining text
        result.push(remaining);
        break;
      }
    }

    return result;
  }

  private getHeaderClassName(level: number): string {
    const baseClasses = 'font-semibold text-foreground';
    const marginClasses = level === 1 ? 'mb-6 mt-8' : level === 2 ? 'mb-4 mt-8' : 'mb-3 mt-6';
    
    switch (level) {
      case 1: return `text-3xl ${baseClasses} ${marginClasses}`;
      case 2: return `text-2xl ${baseClasses} ${marginClasses}`;
      case 3: return `text-xl ${baseClasses} ${marginClasses}`;
      case 4: return `text-lg ${baseClasses} ${marginClasses}`;
      case 5: return `text-base ${baseClasses} ${marginClasses}`;
      case 6: return `text-sm ${baseClasses} ${marginClasses}`;
      default: return `text-base ${baseClasses} ${marginClasses}`;
    }
  }
}

export const defaultMarkdownParser = new MarkdownParser();