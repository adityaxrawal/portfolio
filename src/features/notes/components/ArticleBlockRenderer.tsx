import { Fragment } from 'react';

import type { ArticleBlock, TextSegment } from '../types';

import { DataTableBlock } from './blocks/DataTableBlock';
import { EgressCardBlock } from './blocks/EgressCardBlock';
import { FlowPipelineBlock } from './blocks/FlowPipelineBlock';
import { GateGridBlock } from './blocks/GateGridBlock';
import { PillarGridBlock } from './blocks/PillarGridBlock';
import { PaperSlip } from './PaperSlip';

function RichSegments({
  segments,
}: {
  readonly segments: readonly TextSegment[];
}) {
  return (
    <>
      {segments.map((segment, index) => {
        if (typeof segment === 'string') {
          return <Fragment key={index}>{segment}</Fragment>;
        }
        if ('code' in segment) {
          return <code key={index}>{segment.code}</code>;
        }
        if ('strongCode' in segment) {
          return (
            <strong key={index}>
              <code>{segment.strongCode}</code>
            </strong>
          );
        }
        return <strong key={index}>{segment.strong}</strong>;
      })}
    </>
  );
}

interface ArticleBlockRendererProps {
  readonly block: ArticleBlock;
}

export function ArticleBlockRenderer({ block }: ArticleBlockRendererProps) {
  switch (block.type) {
    case 'paragraph':
      return (
        <p>
          <RichSegments segments={block.content} />
        </p>
      );
    case 'heading':
      return (
        <h2 id={block.id}>
          <span className="np-sec-num">{block.number}</span>
          {block.text}
        </h2>
      );
    case 'list':
      return block.ordered ? (
        <ol>
          {block.items.map((item, idx) => (
            <li key={idx}>
              <RichSegments segments={item} />
            </li>
          ))}
        </ol>
      ) : (
        <ul>
          {block.items.map((item, idx) => (
            <li key={idx}>
              <RichSegments segments={item} />
            </li>
          ))}
        </ul>
      );
    case 'slip':
      return <PaperSlip label={block.label} text={block.text} />;
    case 'callout':
      return (
        <div
          className={`np-callout${block.tone === 'fail' ? ' np-callout--fail' : ''}`}
        >
          <p>
            {block.lead && <strong>{block.lead}</strong>}
            <RichSegments segments={block.content} />
          </p>
        </div>
      );
    case 'table':
      return (
        <DataTableBlock
          caption={block.caption}
          columns={block.columns}
          rows={block.rows}
        />
      );
    case 'gates':
      return <GateGridBlock label={block.label} items={block.items} />;
    case 'flow':
      return (
        <FlowPipelineBlock
          label={block.label}
          badge={block.badge}
          steps={block.steps}
        />
      );
    case 'egress':
      return (
        <EgressCardBlock
          title={block.title}
          badge={block.badge}
          hosts={block.hosts}
        />
      );
    case 'pillars':
      return <PillarGridBlock items={block.items} />;
    default: {
      const _exhaustive: never = block;
      return _exhaustive;
    }
  }
}
