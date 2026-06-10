import { Directive, effect, ElementRef, inject, input, Renderer2 } from '@angular/core';

@Directive({
  selector: '[appHighlightOdd]',
})
export class HighlightOddDirective {
  readonly highlighted = input(false, { alias: 'appHighlightOdd' });

  private readonly elementRef = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly renderer = inject(Renderer2);

  constructor() {
    effect(() => {
      const element = this.elementRef.nativeElement;

      if (this.highlighted()) {
        this.renderer.addClass(element, 'odd-highlight');
        this.renderer.setAttribute(element, 'aria-current', 'true');
        return;
      }

      this.renderer.removeClass(element, 'odd-highlight');
      this.renderer.removeAttribute(element, 'aria-current');
    });
  }
}
