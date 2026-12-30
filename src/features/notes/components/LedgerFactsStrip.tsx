import type { LedgerFact } from '../types';

interface LedgerFactsStripProps {
  readonly facts: readonly LedgerFact[];
  readonly label?: string;
}

export function LedgerFactsStrip({
  facts,
  label = 'Notebook summary',
}: LedgerFactsStripProps) {
  return (
    <div className="np-ledger-facts" aria-label={label}>
      {facts.map((fact) => (
        <div key={fact.label}>
          <b>{fact.value}</b>
          <span>{fact.label}</span>
        </div>
      ))}
    </div>
  );
}
