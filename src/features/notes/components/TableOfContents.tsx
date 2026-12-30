import type { TocHeading } from '../types';

interface TableOfContentsProps {
  readonly headings: readonly TocHeading[];
  readonly activeId: string | null;
}

export function TableOfContents({ headings, activeId }: TableOfContentsProps) {
  if (headings.length === 0) return null;

  return (
    <aside className="np-toc-rail" aria-label="On this page">
      <p className="np-toc-title">On this page</p>
      <ol>
        {headings.map((heading) => (
          <li key={heading.id}>
            <a
              href={`#${heading.id}`}
              aria-current={heading.id === activeId ? 'location' : undefined}
            >
              <span>{heading.number}</span>
              {heading.label}
            </a>
          </li>
        ))}
      </ol>
    </aside>
  );
}
