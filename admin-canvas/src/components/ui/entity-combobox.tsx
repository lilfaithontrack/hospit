import { useState, useEffect, useCallback } from 'react';
import { Check, ChevronsUpDown, Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from '@/components/ui/command';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { patientService } from '@/services/patientService';
import { doctorService } from '@/services/doctorService';
import { staffService } from '@/services/staffService';

export type EntityType = 'patient' | 'doctor' | 'nurse';

interface EntityOption {
  id: string;
  label: string;
  sublabel?: string;
}

interface EntityComboboxProps {
  entityType: EntityType;
  value: string;
  onSelect: (id: string, name: string) => void;
  placeholder?: string;
  disabled?: boolean;
  className?: string;
}

async function fetchOptions(entityType: EntityType): Promise<EntityOption[]> {
  try {
    if (entityType === 'patient') {
      const res = await patientService.getAll({ limit: 200, page: 1 });
      return (res.data || []).map((p: any) => ({
        id: p.id,
        label: p.name,
        sublabel: `${p.patient_id} · ${p.gender}, ${p.age}y`
      }));
    }
    if (entityType === 'doctor') {
      const res = await doctorService.getAll({ limit: 200 });
      return (res.data || []).map((d: any) => ({
        id: d.id,
        label: d.name,
        sublabel: `${d.doctor_id} · ${d.specialization}`
      }));
    }
    if (entityType === 'nurse') {
      const res = await staffService.getAll({ limit: 200 });
      return (res.data || []).map((s: any) => ({
        id: s.id,
        label: s.name,
        sublabel: `${s.staff_id || s.employee_id || ''} · ${s.role || s.position || 'Staff'}`
      }));
    }
  } catch {
    return [];
  }
  return [];
}

const LABEL_MAP: Record<EntityType, string> = {
  patient: 'Select patient…',
  doctor: 'Select doctor…',
  nurse: 'Select nurse / staff…'
};

export function EntityCombobox({ entityType, value, onSelect, placeholder, disabled, className }: EntityComboboxProps) {
  const [open, setOpen] = useState(false);
  const [options, setOptions] = useState<EntityOption[]>([]);
  const [loading, setLoading] = useState(false);
  const [fetched, setFetched] = useState(false);

  const load = useCallback(async () => {
    if (fetched) return;
    setLoading(true);
    const data = await fetchOptions(entityType);
    setOptions(data);
    setLoading(false);
    setFetched(true);
  }, [entityType, fetched]);

  useEffect(() => {
    if (open) load();
  }, [open, load]);

  const selected = options.find(o => o.id === value);
  const displayLabel = selected ? selected.label : (placeholder ?? LABEL_MAP[entityType]);

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          role="combobox"
          aria-expanded={open}
          disabled={disabled}
          className={cn('w-full justify-between font-normal', !selected && 'text-muted-foreground', className)}
        >
          <span className="truncate">{displayLabel}</span>
          <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-[360px] p-0" align="start">
        <Command>
          <CommandInput placeholder={`Search ${entityType}…`} />
          <CommandList>
            {loading ? (
              <div className="flex items-center justify-center py-6 gap-2 text-sm text-muted-foreground">
                <Loader2 className="w-4 h-4 animate-spin" /> Loading…
              </div>
            ) : (
              <>
                <CommandEmpty>No {entityType} found.</CommandEmpty>
                <CommandGroup>
                  {options.map(opt => (
                    <CommandItem
                      key={opt.id}
                      value={`${opt.label} ${opt.sublabel ?? ''}`}
                      onSelect={() => {
                        onSelect(opt.id, opt.label);
                        setOpen(false);
                      }}
                    >
                      <Check className={cn('mr-2 h-4 w-4', value === opt.id ? 'opacity-100' : 'opacity-0')} />
                      <div className="flex flex-col min-w-0">
                        <span className="font-medium truncate">{opt.label}</span>
                        {opt.sublabel && <span className="text-xs text-muted-foreground truncate">{opt.sublabel}</span>}
                      </div>
                    </CommandItem>
                  ))}
                </CommandGroup>
              </>
            )}
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
}
