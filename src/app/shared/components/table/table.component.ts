import { NgTemplateOutlet } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  ContentChildren,
  Directive,
  EventEmitter,
  Input,
  Output,
  QueryList,
  TemplateRef,
} from '@angular/core';

export interface TableColumn {
  key: string;
  header: string;
  align?: 'left' | 'right' | 'center';
  width?: string;
}

export type TableRow = Record<string, unknown>;

const ALIGN: Record<NonNullable<TableColumn['align']>, string> = {
  left: 'text-left',
  right: 'text-right',
  center: 'text-center',
};

/**
 * Marks a custom cell renderer for a column.
 * Usage: `<ng-template lcwCell="status" let-value let-row="row">…</ng-template>`
 */
@Directive({
  selector: 'ng-template[lcwCell]',
  standalone: true,
})
export class TableCellDirective {
  @Input('lcwCell') key = '';
  constructor(
    readonly template: TemplateRef<{ $implicit: unknown; row: TableRow }>,
  ) {}
}

@Component({
  selector: 'app-table',
  standalone: true,
  imports: [NgTemplateOutlet],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div
      class="bg-white rounded-lg border border-slate-200 overflow-hidden overflow-x-auto"
    >
      <table class="w-full border-collapse">
        <thead>
          <tr class="bg-slate-50 border-b border-slate-200">
            @for (col of columns; track col.key) {
              <th
                scope="col"
                [style.width]="col.width || null"
                class="px-4 py-2.5 text-[11px] font-medium uppercase tracking-wider text-slate-500"
                [class]="alignClass(col)"
              >
                {{ col.header }}
              </th>
            }
          </tr>
        </thead>
        <tbody>
          @if (loading) {
            <tr>
              <td
                [attr.colspan]="columns.length"
                class="px-4 py-10 text-center text-[13px] text-slate-500"
              >
                Loading…
              </td>
            </tr>
          } @else if (rows.length === 0) {
            <tr>
              <td
                [attr.colspan]="columns.length"
                class="px-4 py-10 text-center text-[13px] text-slate-500"
              >
                {{ emptyMessage }}
              </td>
            </tr>
          } @else {
            @for (row of rows; track row) {
              <tr
                class="border-b border-slate-100 last:border-0 transition-colors"
                [class.hover:bg-slate-50]="clickable"
                [class.cursor-pointer]="clickable"
                (click)="onRowClick(row)"
              >
                @for (col of columns; track col.key) {
                  <td
                    class="px-4 py-3 text-[13px] text-navy-950 align-middle"
                    [class]="alignClass(col)"
                  >
                    @if (cellTemplate(col.key); as tpl) {
                      <ng-container
                        [ngTemplateOutlet]="tpl"
                        [ngTemplateOutletContext]="{
                          $implicit: row[col.key],
                          row: row,
                        }"
                      />
                    } @else {
                      {{ display(row[col.key]) }}
                    }
                  </td>
                }
              </tr>
            }
          }
        </tbody>
      </table>
    </div>
  `,
})
export class TableComponent {
  @Input() columns: TableColumn[] = [];
  @Input() rows: TableRow[] = [];
  @Input() loading = false;
  @Input() clickable = false;
  @Input() emptyMessage = 'No records found.';

  @Output() readonly rowClick = new EventEmitter<TableRow>();

  @ContentChildren(TableCellDirective)
  private cells!: QueryList<TableCellDirective>;

  alignClass(col: TableColumn): string {
    return ALIGN[col.align ?? 'left'];
  }

  cellTemplate(
    key: string,
  ): TemplateRef<{ $implicit: unknown; row: TableRow }> | null {
    return this.cells?.find((c) => c.key === key)?.template ?? null;
  }

  display(value: unknown): string {
    return value === null || value === undefined || value === ''
      ? '—'
      : String(value);
  }

  onRowClick(row: TableRow): void {
    if (this.clickable) this.rowClick.emit(row);
  }
}
