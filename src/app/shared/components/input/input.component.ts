import {
  ChangeDetectionStrategy,
  Component,
  forwardRef,
  Input,
  signal,
} from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';

export type InputType = 'text' | 'email' | 'password' | 'number' | 'tel';

let nextInputId = 0;

@Component({
  selector: 'app-input',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => InputComponent),
      multi: true,
    },
  ],
  template: `
    <div class="flex flex-col gap-1.5">
      @if (label) {
        <label [attr.for]="id" class="text-[12px] font-medium text-slate-700">
          {{ label }}
          @if (required) {
            <span class="text-brand-600">*</span>
          }
        </label>
      }
      <input
        [id]="id"
        [type]="type"
        [placeholder]="placeholder"
        [value]="value()"
        [disabled]="disabled()"
        [attr.autocomplete]="autocomplete || null"
        [attr.inputmode]="type === 'number' ? 'decimal' : null"
        [attr.aria-invalid]="error ? 'true' : null"
        [attr.aria-describedby]="describedBy()"
        (input)="onInput($event)"
        (blur)="onBlur()"
        [class]="inputClasses()"
      />
      @if (error) {
        <p [id]="id + '-err'" class="text-[12px] text-red-600">{{ error }}</p>
      } @else if (hint) {
        <p [id]="id + '-hint'" class="text-[12px] text-slate-500">{{ hint }}</p>
      }
    </div>
  `,
})
export class InputComponent implements ControlValueAccessor {
  @Input() label = '';
  @Input() type: InputType = 'text';
  @Input() placeholder = '';
  @Input() hint = '';
  @Input() error = '';
  @Input() required = false;
  @Input() autocomplete = '';

  readonly id = `app-input-${nextInputId++}`;
  readonly value = signal<string>('');
  readonly disabled = signal(false);

  private onChange: (value: string | number | null) => void = () => {};
  private onTouched: () => void = () => {};

  inputClasses(): string {
    return [
      'h-10 px-3 rounded-md border text-[13px] text-navy-950 transition-colors',
      'focus:outline-none focus:ring-2',
      'disabled:bg-slate-50 disabled:text-slate-400 disabled:cursor-not-allowed',
      this.error
        ? 'border-red-400 focus:ring-red-400'
        : 'border-slate-300 focus:border-brand-500 focus:ring-brand-500',
    ].join(' ');
  }

  describedBy(): string | null {
    if (this.error) return `${this.id}-err`;
    if (this.hint) return `${this.id}-hint`;
    return null;
  }

  onInput(event: Event): void {
    const raw = (event.target as HTMLInputElement).value;
    this.value.set(raw);
    if (this.type === 'number') {
      this.onChange(raw === '' ? null : Number(raw));
    } else {
      this.onChange(raw);
    }
  }

  onBlur(): void {
    this.onTouched();
  }

  writeValue(value: unknown): void {
    this.value.set(value === null || value === undefined ? '' : String(value));
  }

  registerOnChange(fn: (value: string | number | null) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  setDisabledState(isDisabled: boolean): void {
    this.disabled.set(isDisabled);
  }
}
