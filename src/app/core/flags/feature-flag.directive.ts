import {
  Directive,
  Input,
  OnDestroy,
  TemplateRef,
  ViewContainerRef,
  effect,
  inject,
  signal,
} from '@angular/core';
import { FlagsService } from './flags.service';

@Directive({
  selector: '[lcwFeatureFlag]',
  standalone: true,
})
export class FeatureFlagDirective implements OnDestroy {
  private readonly tpl = inject(TemplateRef<unknown>);
  private readonly vcr = inject(ViewContainerRef);
  private readonly flags = inject(FlagsService);
  private readonly key = signal<string | null>(null);

  @Input({ required: true })
  set lcwFeatureFlag(key: string) {
    this.key.set(key);
  }

  constructor() {
    effect(() => {
      const key = this.key();
      const on = key ? this.flags.isEnabled(key)() : false;
      this.vcr.clear();
      if (on) this.vcr.createEmbeddedView(this.tpl);
    });
  }

  ngOnDestroy(): void {
    this.vcr.clear();
  }
}
