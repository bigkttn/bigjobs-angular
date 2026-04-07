import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CompanyFeedbackComponent } from './company-feedback-component';

describe('CompanyFeedbackComponent', () => {
  let component: CompanyFeedbackComponent;
  let fixture: ComponentFixture<CompanyFeedbackComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CompanyFeedbackComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(CompanyFeedbackComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
