import { ComponentFixture, TestBed } from '@angular/core/testing';

import { QuickOrderSearchComponent } from './quick-order-search.component';

describe('QuickOrderSearchComponent', () => {
  let component: QuickOrderSearchComponent;
  let fixture: ComponentFixture<QuickOrderSearchComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [QuickOrderSearchComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(QuickOrderSearchComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
