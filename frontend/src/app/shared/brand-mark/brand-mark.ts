import { ChangeDetectionStrategy, Component } from '@angular/core';

@Component({
  selector: 'app-brand-mark',
  template: `
    <svg viewBox="0 0 48 48" fill="none" aria-hidden="true" focusable="false">
      <rect
        x="1"
        y="1"
        width="46"
        height="46"
        rx="12"
        fill="#111820"
        stroke="#a3e635"
        stroke-width="2"
      />
      <path d="M9 11v26h30" stroke="#64748b" stroke-width="1.5" />
      <path
        d="M10 22h29"
        stroke="#fb923c"
        stroke-width="1.5"
        stroke-dasharray="2 3"
      />
      <path
        d="M10 34h3l3-2 4-8 3-7 3 2 3 7 3 2 3-4 4-2"
        stroke="rgba(163,230,53,0.45)"
        stroke-width="2"
        stroke-linecap="round"
        stroke-linejoin="round"
      />
      <path
        class="response"
        d="M10 34h3l3-2 4-8 3-7 3 2 3 7 3 2 3-4 4-2"
        stroke="#d9f99d"
        stroke-width="2"
        stroke-linecap="round"
        stroke-linejoin="round"
      />
      <circle class="settled-node" cx="39" cy="22" r="1.5" fill="#fb923c" />
    </svg>
  `,
  styles: `
    :host {
      display: inline-flex;
      flex: none;
    }

    svg {
      display: block;
      width: 100%;
      height: 100%;
      overflow: visible;
      filter: drop-shadow(0 2px 8px rgba(163, 230, 53, 0.28));
    }

    .response {
      stroke-dasharray: 7 55;
      animation: response-flow 2.2s linear infinite;
    }

    @keyframes response-flow {
      to {
        stroke-dashoffset: -62;
      }
    }

    @media (prefers-reduced-motion: reduce) {
      .response {
        animation: none;
      }
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class BrandMark {}
