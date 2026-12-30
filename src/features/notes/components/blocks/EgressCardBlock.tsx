import type { EgressHost } from '../../types';
import { TopicBadge } from '../TopicBadge';

interface EgressCardBlockProps {
  readonly title: string;
  readonly badge: string;
  readonly hosts: readonly EgressHost[];
}

export function EgressCardBlock({ title, badge, hosts }: EgressCardBlockProps) {
  return (
    <div className="np-egress-card">
      <div className="np-egress-head">
        <span>{title}</span>
        <TopicBadge tone="pass" label={badge} />
      </div>
      <ol className="np-egress-list">
        {hosts.map((host, index) => (
          <li key={host.url}>
            <span className="np-egress-idx">
              {String(index + 1).padStart(2, '0')}
            </span>
            <div>
              <code>{host.url}</code>
              <small>{host.description}</small>
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}
