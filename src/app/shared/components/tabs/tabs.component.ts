import {
  ChangeDetectionStrategy,
  Component,
  EventEmitter,
  Input,
  Output,
} from '@angular/core';

export interface TabItem {
  id: string;
  label: string;
  disabled?: boolean;
}

/**
 * Controlled tab list. Owner holds the active tab id and renders the matching
 * panel itself — this primitive only draws the tab strip.
 */
@Component({
  selector: 'app-tabs',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div
      role="tablist"
      class="flex items-center gap-1 border-b border-slate-200"
    >
      @for (tab of tabs; track tab.id) {
        <button
          type="button"
          role="tab"
          [id]="'app-tab-' + tab.id"
          [attr.aria-selected]="tab.id === active"
          [attr.tabindex]="tab.id === active ? 0 : -1"
          [disabled]="tab.disabled"
          (click)="select(tab)"
          (keydown)="onKeydown($event)"
          class="-mb-px px-3.5 py-2 text-[13px] font-medium border-b-2 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 disabled:cursor-not-allowed disabled:text-slate-300"
          [class.border-brand-600]="tab.id === active"
          [class.text-navy-950]="tab.id === active"
          [class.border-transparent]="tab.id !== active"
          [class.text-slate-500]="tab.id !== active && !tab.disabled"
          [class.hover:text-navy-900]="tab.id !== active && !tab.disabled"
        >
          {{ tab.label }}
        </button>
      }
    </div>
  `,
})
export class TabsComponent {
  @Input() tabs: TabItem[] = [];
  @Input() active = '';

  @Output() readonly activeChange = new EventEmitter<string>();

  select(tab: TabItem): void {
    if (tab.disabled || tab.id === this.active) return;
    this.active = tab.id;
    this.activeChange.emit(tab.id);
  }

  onKeydown(event: KeyboardEvent): void {
    const delta =
      event.key === 'ArrowRight' ? 1 : event.key === 'ArrowLeft' ? -1 : 0;
    if (delta === 0) return;
    event.preventDefault();
    const enabled = this.tabs.filter((t) => !t.disabled);
    if (enabled.length === 0) return;
    const current = enabled.findIndex((t) => t.id === this.active);
    const next =
      enabled[(current + delta + enabled.length) % enabled.length];
    this.select(next);
    const el = document.getElementById(`app-tab-${next.id}`);
    el?.focus();
  }
}
