import { Component, ElementRef, Renderer2 } from '@angular/core';
import { Router } from '@angular/router';

@Component({
  selector: 'app-first-page',
  templateUrl: './first-page.component.html',
  styleUrls: ['./first-page.component.css']
})
export class FirstPageComponent {

  constructor(
    private readonly router: Router,
    private readonly renderer: Renderer2,
    private readonly el: ElementRef
  ) { }

  goToLogin() {
    const container = this.el.nativeElement.querySelector('.container');
    this.renderer.addClass(container, 'fade-out');
    setTimeout(() => {
      this.router.navigate(['/login']);
    }, 500); // Match the duration of the fade-out animation
  }
}
