import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  EventEmitter,
  Input,
  Output,
  signal,
  ViewChild,
} from '@angular/core';
import { LucideAngularModule, UploadCloud } from 'lucide-angular';

/**
 * Drag-and-drop / click-to-browse file zone. Validates against `accept` and
 * `maxSizeBytes`; emits only the files that pass and reports rejects inline.
 */
@Component({
  selector: 'app-file-drop',
  standalone: true,
  imports: [LucideAngularModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div
      class="rounded-lg border-2 border-dashed px-6 py-8 flex flex-col items-center gap-2 text-center transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
      [class.border-brand-400]="dragging() && !disabled"
      [class.bg-brand-50]="dragging() && !disabled"
      [class.border-slate-300]="!dragging() && !disabled"
      [class.border-slate-200]="disabled"
      [class.cursor-pointer]="!disabled"
      [class.opacity-60]="disabled"
      [attr.role]="disabled ? null : 'button'"
      [attr.tabindex]="disabled ? null : 0"
      (click)="browse()"
      (keydown.enter)="browse()"
      (keydown.space)="browse(); $event.preventDefault()"
      (dragover)="onDragOver($event)"
      (dragleave)="onDragLeave($event)"
      (drop)="onDrop($event)"
    >
      <lucide-angular
        [img]="uploadIcon"
        class="w-7 h-7 text-slate-400"
      ></lucide-angular>
      <p class="text-[13px] font-medium text-navy-950">
        <span class="text-brand-600">Click to upload</span> or drag and drop
      </p>
      @if (hint) {
        <p class="text-[12px] text-slate-500">{{ hint }}</p>
      }
      <input
        #fileInput
        type="file"
        class="hidden"
        [accept]="accept"
        [multiple]="multiple"
        [disabled]="disabled"
        (change)="onSelect($event)"
      />
    </div>
    @if (errorMessage()) {
      <p class="mt-1.5 text-[12px] text-red-600">{{ errorMessage() }}</p>
    }
  `,
})
export class FileDropComponent {
  /** Comma-separated MIME types / extensions, e.g. "application/pdf,.png". */
  @Input() accept = '';
  @Input() multiple = false;
  @Input() maxSizeBytes: number | null = null;
  @Input() disabled = false;
  @Input() hint = '';

  @Output() readonly filesSelected = new EventEmitter<File[]>();

  @ViewChild('fileInput') private fileInput?: ElementRef<HTMLInputElement>;

  protected readonly uploadIcon = UploadCloud;
  readonly dragging = signal(false);
  readonly errorMessage = signal<string | null>(null);

  browse(): void {
    if (this.disabled) return;
    this.fileInput?.nativeElement.click();
  }

  onDragOver(event: DragEvent): void {
    if (this.disabled) return;
    event.preventDefault();
    this.dragging.set(true);
  }

  onDragLeave(event: DragEvent): void {
    event.preventDefault();
    this.dragging.set(false);
  }

  onDrop(event: DragEvent): void {
    event.preventDefault();
    this.dragging.set(false);
    if (this.disabled) return;
    this.handle(Array.from(event.dataTransfer?.files ?? []));
  }

  onSelect(event: Event): void {
    const input = event.target as HTMLInputElement;
    this.handle(Array.from(input.files ?? []));
    input.value = '';
  }

  private handle(files: File[]): void {
    this.errorMessage.set(null);
    if (files.length === 0) return;

    const picked = this.multiple ? files : files.slice(0, 1);
    const accepted: File[] = [];
    const rejected: string[] = [];

    for (const file of picked) {
      if (!this.matchesAccept(file)) {
        rejected.push(`${file.name} — unsupported file type`);
      } else if (
        this.maxSizeBytes !== null &&
        file.size > this.maxSizeBytes
      ) {
        rejected.push(
          `${file.name} — exceeds ${this.formatSize(this.maxSizeBytes)}`,
        );
      } else {
        accepted.push(file);
      }
    }

    if (rejected.length > 0) {
      this.errorMessage.set(rejected.join('; '));
    }
    if (accepted.length > 0) {
      this.filesSelected.emit(accepted);
    }
  }

  private matchesAccept(file: File): boolean {
    const accept = this.accept.trim();
    if (!accept) return true;
    const name = file.name.toLowerCase();
    const type = file.type.toLowerCase();
    return accept
      .split(',')
      .map((token) => token.trim().toLowerCase())
      .filter(Boolean)
      .some((token) => {
        if (token.startsWith('.')) return name.endsWith(token);
        if (token.endsWith('/*')) return type.startsWith(token.slice(0, -1));
        return type === token;
      });
  }

  private formatSize(bytes: number): string {
    if (bytes >= 1024 * 1024) {
      return `${Math.round(bytes / (1024 * 1024))} MB`;
    }
    return `${Math.round(bytes / 1024)} KB`;
  }
}
