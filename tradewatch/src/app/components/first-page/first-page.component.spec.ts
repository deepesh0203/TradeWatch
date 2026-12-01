import { ComponentFixture, TestBed, fakeAsync, tick } from '@angular/core/testing';
import { Router } from '@angular/router';
import { FirstPageComponent } from './first-page.component';
import { By } from '@angular/platform-browser';

describe('FirstPageComponent', () => {
  let component: FirstPageComponent;
  let fixture: ComponentFixture<FirstPageComponent>;
  let router: Router;

  beforeEach(async () => {
    const routerSpy = jasmine.createSpyObj('Router', ['navigate']);

    await TestBed.configureTestingModule({
      declarations: [FirstPageComponent],
      providers: [
        { provide: Router, useValue: routerSpy }
      ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(FirstPageComponent);
    component = fixture.componentInstance;
    router = TestBed.inject(Router);
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should navigate to login after fade-out animation', fakeAsync(() => {
    const container = fixture.debugElement.query(By.css('.container')).nativeElement;
    component.goToLogin();
    fixture.detectChanges();

    expect(container.classList).toContain('fade-out');

    tick(500);
    fixture.detectChanges();

    expect(router.navigate).toHaveBeenCalledWith(['/login']);
  }));
});