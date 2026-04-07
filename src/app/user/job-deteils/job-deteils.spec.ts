import { ComponentFixture, TestBed } from '@angular/core/testing';

import { JobDeteils } from './job-deteils';

describe('JobDeteils', () => {
  let component: JobDeteils;
  let fixture: ComponentFixture<JobDeteils>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [JobDeteils]
    })
    .compileComponents();

    fixture = TestBed.createComponent(JobDeteils);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
