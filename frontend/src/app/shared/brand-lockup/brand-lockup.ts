import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { BrandMark } from '../brand-mark/brand-mark';

@Component({
  selector: 'app-brand-lockup',
  imports: [BrandMark],
  template: `
    <div
      class="brand-lockup"
      [class.compact-at-medium]="compactAtMedium()"
    >
      <app-brand-mark class="h-9 w-9"></app-brand-mark>
      <div class="brand-copy">
        <span class="brand-wordmark text-lg font-bold text-white">WireWhisperer</span>
        <span class="text-xs leading-tight text-slate-400">
          every cable tells a story – we make it sing
        </span>
      </div>
    </div>
  `,
  styles: `
    :host {
      min-width: 0;
    }

    .brand-lockup {
      display: flex;
      min-width: 0;
      align-items: center;
      gap: 0.75rem;
    }

    .brand-copy {
      display: flex;
      min-width: 0;
      flex-direction: column;
      line-height: 1.15;
    }

    @media (min-width: 768px) and (max-width: 1023px) {
      .compact-at-medium {
        justify-content: center;
      }

      .compact-at-medium .brand-copy {
        display: none;
      }
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class BrandLockup {
  readonly compactAtMedium = input(false);
}
