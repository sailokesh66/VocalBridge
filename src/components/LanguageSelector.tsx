import { LANGUAGES } from '@/lib/languages';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

interface LanguageSelectorProps {
  value: string;
  onChange: (value: string) => void;
  label?: string;
  excludeAuto?: boolean;
}

export default function LanguageSelector({ value, onChange, label, excludeAuto }: LanguageSelectorProps) {
  return (
    <div className="space-y-1.5">
      {label && <label className="text-sm font-medium text-muted-foreground">{label}</label>}
      <Select value={value} onValueChange={onChange}>
        <SelectTrigger className="glass">
          <SelectValue placeholder="Select language" />
        </SelectTrigger>
        <SelectContent>
          {!excludeAuto && (
            <SelectItem value="auto">🌐 Auto-detect</SelectItem>
          )}
          {LANGUAGES.map(lang => (
            <SelectItem key={lang.code} value={lang.code}>
              {lang.flag} {lang.name}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}
