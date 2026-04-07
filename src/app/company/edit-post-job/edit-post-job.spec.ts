import { ComponentFixture, TestBed } from '@angular/core/testing';

import { EditPostJob } from './edit-post-job';

describe('EditPostJob', () => {
  let component: EditPostJob;
  let fixture: ComponentFixture<EditPostJob>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [EditPostJob]
    })
    .compileComponents();

    fixture = TestBed.createComponent(EditPostJob);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
