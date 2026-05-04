import { Directive, ElementRef, Input, OnDestroy, OnInit } from '@angular/core';

@Directive({
  selector: '[appCountUpOnView]'
})
export class CountUpOnViewDirective implements OnInit, OnDestroy {
  @Input() appCountUpOnView = 0;
  private observer?: IntersectionObserver;

  constructor(private el: ElementRef<HTMLElement>) {}

  ngOnInit(): void {
    this.observer = new IntersectionObserver((entries) => {
      if (entries[0]?.isIntersecting) {
        this.run();
        this.observer?.disconnect();
      }
    });
    this.observer.observe(this.el.nativeElement);
  }

  ngOnDestroy(): void {
    this.observer?.disconnect();
  }

  private run(): void {
    const target = this.appCountUpOnView;
    let current = 0;
    const step = Math.max(1, Math.ceil(target / 120));

    const tick = () => {
      current += step;
      if (current < target) {
        this.el.nativeElement.textContent = `${current}`;
        requestAnimationFrame(tick);
      } else {
        this.el.nativeElement.textContent = `${target}`;
      }
    };

    tick();
  }
}
