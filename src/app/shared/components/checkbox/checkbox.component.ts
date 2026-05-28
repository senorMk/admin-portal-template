import {
  ChangeDetectionStrategy,
  Component,
  EventEmitter,
  Input,
  Output,
} from '@angular/core';
import { LucideAngularModule, Check } from 'lucide-angular';

@Component({
  selector: 'app-checkbox',
  standalone: true,
  imports: [LucideAngularModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <button
      type="button"
      role="checkbox"
      [attr.aria-checked]="checked"
      [attr.aria-label]="ariaLabel"
      (click)="toggle()"
      class="w-4 h-4 rounded-[3px] border-[1.5px] flex items-center justify-center transition-colors"
      [class.bg-navy-900]="checked"
      [class.border-navy-900]="checked"
      [class.bg-white]="!checked"
      [class.border-slate-400]="!checked"
      [class.hover:border-slate-600]="!checked"
    >
      @if (checked) {
        <lucide-angular
          [img]="checkIcon"
          class="w-3 h-3 stroke-[3] text-white"
        ></lucide-angular>
      }
    </button>
  `,
})
export class CheckboxComponent {
  @Input() checked = false;
  @Input() ariaLabel = '';
  @Output() readonly checkedChange = new EventEmitter<boolean>();

  protected readonly checkIcon = Check;

  toggle(): void {
    this.checked = !this.checked;
    this.checkedChange.emit(this.checked);
  }
}
