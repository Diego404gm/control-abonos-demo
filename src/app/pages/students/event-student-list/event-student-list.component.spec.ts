import { ComponentFixture, TestBed } from '@angular/core/testing';

import { EventStudentListComponent } from './event-student-list.component';

describe('EventStudentListComponent', () => {
  let component: EventStudentListComponent;
  let fixture: ComponentFixture<EventStudentListComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [EventStudentListComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(EventStudentListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
