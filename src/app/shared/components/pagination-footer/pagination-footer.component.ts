import {
  ChangeDetectionStrategy,
  Component,
  EventEmitter,
  Input,
  Output,
  computed,
} from '@angular/core';

@Component({
  selector: 'app-pagination-footer',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div
      class="flex items-center justify-between h-14 px-5 bg-white border-t border-slate-200"
    >
      <span class="text-[12px] text-slate-500">
        Showing {{ rangeStart() }}–{{ rangeEnd() }} of {{ total }}
      </span>
      <div class="flex items-center gap-1">
        <button
          type="button"
          (click)="goTo(currentPage - 1)"
          [disabled]="currentPage <= 1"
          class="h-8 px-3 rounded-md border border-slate-200 text-[12px] font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          ← Prev
        </button>
        @for (p of pages(); track p) {
          <button
            type="button"
            (click)="goTo(p)"
            class="w-8 h-8 rounded-md border text-[12px] font-medium transition-colors"
            [class.bg-navy-900]="p === currentPage"
            [class.border-navy-900]="p === currentPage"
            [class.text-white]="p === currentPage"
            [class.bg-white]="p !== currentPage"
            [class.border-slate-200]="p !== currentPage"
            [class.text-slate-700]="p !== currentPage"
            [class.hover:bg-slate-50]="p !== currentPage"
          >
            {{ p }}
          </button>
        }
        <button
          type="button"
          (click)="goTo(currentPage + 1)"
          [disabled]="currentPage >= totalPages()"
          class="h-8 px-3 rounded-md border border-slate-200 text-[12px] font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          Next →
        </button>
      </div>
    </div>
  `,
})
export class PaginationFooterComponent {
  @Input() currentPage = 1;
  @Input() pageSize = 10;
  @Input() total = 0;
  @Output() readonly pageChange = new EventEmitter<number>();

  private readonly maxVisible = 5;

  readonly totalPages = computed(() =>
    Math.max(1, Math.ceil(this.total / this.pageSize)),
  );

  readonly rangeStart = computed(() =>
    this.total === 0 ? 0 : (this.currentPage - 1) * this.pageSize + 1,
  );

  readonly rangeEnd = computed(() =>
    Math.min(this.currentPage * this.pageSize, this.total),
  );

  readonly pages = computed<number[]>(() => {
    const total = this.totalPages();
    const half = Math.floor(this.maxVisible / 2);
    let start = Math.max(1, this.currentPage - half);
    const end = Math.min(total, start + this.maxVisible - 1);
    start = Math.max(1, end - this.maxVisible + 1);
    const out: number[] = [];
    for (let i = start; i <= end; i++) out.push(i);
    return out;
  });

  goTo(page: number): void {
    if (page < 1 || page > this.totalPages() || page === this.currentPage) return;
    this.pageChange.emit(page);
  }
}
