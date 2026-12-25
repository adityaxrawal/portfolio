import { useId } from 'react';

/** One labelled slider with its value read out beside it. */
export function Slider({
  label,
  min,
  max,
  value,
  shown,
  onChange,
}: {
  label: string;
  min: number;
  max: number;
  value: number;
  shown: string;
  onChange: (v: number) => void;
}) {
  const id = useId();
  return (
    <div className="slider">
      <label htmlFor={id}>{label}</label>
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        value={value}
        onChange={(e) => onChange(+e.target.value)}
      />
      <output htmlFor={id}>{shown}</output>
    </div>
  );
}
