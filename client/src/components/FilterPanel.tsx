interface FilterPanelProps {
  category: string;
  sourceType: string;
  availability: string;
  onCategoryChange: (value: string) => void;
  onSourceTypeChange: (value: string) => void;
  onAvailabilityChange: (value: string) => void;
}

export default function FilterPanel({ category, sourceType, availability, onCategoryChange, onSourceTypeChange, onAvailabilityChange }: FilterPanelProps) {
  return (
    <div className="rounded-3xl border border-amber-100 bg-white p-4 shadow-sm">
      <h3 className="font-semibold text-slate-900">Filter the shelf</h3>
      <div className="mt-4 grid gap-3 md:grid-cols-3">
        <select value={category} onChange={(event) => onCategoryChange(event.target.value)} className="rounded-2xl border border-slate-200 px-3 py-2">
          <option value="">All categories</option>
          <option value="Productivity">Productivity</option>
          <option value="Leadership">Leadership</option>
          <option value="Artificial Intelligence">Artificial Intelligence</option>
          <option value="Communication">Communication</option>
        </select>
        <select value={sourceType} onChange={(event) => onSourceTypeChange(event.target.value)} className="rounded-2xl border border-slate-200 px-3 py-2">
          <option value="">All sources</option>
          <option value="library">Office Library</option>
          <option value="peer">Shared by Colleague</option>
        </select>
        <select value={availability} onChange={(event) => onAvailabilityChange(event.target.value)} className="rounded-2xl border border-slate-200 px-3 py-2">
          <option value="">Any availability</option>
          <option value="available">Available</option>
          <option value="borrowed">Borrowed</option>
          <option value="requested">Requested</option>
          <option value="unavailable">Unavailable</option>
        </select>
      </div>
    </div>
  );
}
