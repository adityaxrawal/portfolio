interface PaperSlipProps {
  readonly label: string;
  readonly text: string;
}

export function PaperSlip({ label, text }: PaperSlipProps) {
  return (
    <blockquote className="np-slip">
      <span className="np-slip-label">{label}</span>
      <p>{text}</p>
    </blockquote>
  );
}
