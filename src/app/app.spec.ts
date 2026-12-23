import { fournirFakes } from './testing/fakes';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { App } from './app';

describe('App', () => {
  it('shows the side menu with the agent selector and a router outlet', () => {
    localStorage.clear();
    TestBed.configureTestingModule({
      imports: [App],
      providers: [provideRouter([]), ...fournirFakes()],
    });
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelectorAll('app-barre-laterale button.agent').length).toBe(3);
    expect(el.querySelector('router-outlet')).not.toBeNull();
  });
});
