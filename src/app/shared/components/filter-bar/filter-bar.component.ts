import {
  ChangeDetectionStrategy,
  Component,
  EventEmitter,
  Input,
  Output,
} from '@angular/core';
import { LucideAngularModule, Search, ChevronDown } from 'lucide-angular';

export interface FilterChip {
  key: string;
  label: string;
  count?: number;
}

@Component({
  selector: 'app-filter-bar',
  standalone: true,
  imports: [LucideAngularModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="flex items-center gap-3 px-5 py-3 bg-white">
      <div
        class="flex items-center gap-2 w-60 h-8 px-3 rounded-md border border-slate-200"
      >
        <lucide-angular
          [img]="searchIcon"
          class="w-3.5 h-3.5 stroke-[2] text-slate-400"
        ></lucide-angular>
        <input
          type="text"
          [placeholder]="searchPlaceholder"
          [value]="searchQuery"
          (input)="onSearch($event)"
          class="flex-1 bg-transparent text-[13px] text-slate-700 placeholder:text-slate-400 outline-none"
        />
      </div>

      @if (sortOptions.length > 0) {
        <button
          type="button"
          class="flex items-center justify-between w-40 h-8 px-3 rounded-md border border-slate-200 text-[13px] font-medium text-slate-700"
        >
          <span>{{ sortLabel }}: {{ activeSortLabel }}</span>
          <lucide-angular
            [img]="chevronIcon"
            class="w-3 h-3 stroke-[2] text-slate-500"
          ></lucide-angular>
        </button>
      }

      <div class="flex-1 flex items-center justify-end gap-2 flex-wrap">
        @for (chip of chips; track chip.key) {
          <button
            type="button"
            (click)="onChipClick(chip.key)"
            class="px-3 py-1.5 rounded-full text-[12px] font-medium border transition-colors"
            [class.bg-navy-900]="activeChip === chip.key"
            [class.border-navy-900]="activeChip === chip.key"
            [class.text-white]="activeChip === chip.key"
            [class.font-semibold]="activeChip === chip.key"
            [class.bg-white]="activeChip !== chip.key"
            [class.border-slate-200]="activeChip !== chip.key"
            [class.text-slate-700]="activeChip !== chip.key"
            [class.hover:bg-slate-50]="activeChip !== chip.key"
          >
            {{ chip.label }}
            @if (chip.count !== undefined) {
              <span class="ml-1.5">{{ chip.count }}</span>
            }
          </button>
        }
      </div>
    </div>
  `,
})
export class FilterBarComponent {
  @Input() searchQuery = '';
  @Input() searchPlaceholder = 'Search…';
  @Input() sortLabel = 'Sort';
  @Input() sortOptions: { key: string; label: string }[] = [];
  @Input() activeSort = '';
  @Input() chips: FilterChip[] = [];
  @Input() activeChip = '';

  @Output() readonly searchQueryChange = new EventEmitter<string>();
  @Output() readonly chipChange = new EventEmitter<string>();

  protected readonly searchIcon = Search;
  protected readonly chevronIcon = ChevronDown;

  get activeSortLabel(): string {
    return (
      this.sortOptions.find((o) => o.key === this.activeSort)?.label ??
      this.sortOptions[0]?.label ??
      ''
    );
  }

  onSearch(event: Event): void {
    const value = (event.target as HTMLInputElement).value;
    this.searchQuery = value;
    this.searchQueryChange.emit(value);
  }

  onChipClick(key: string): void {
    this.activeChip = key;
    this.chipChange.emit(key);
  }
}
