import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CompanyVerification } from './company-verification';

describe('CompanyVerification', () => {
  let component: CompanyVerification;
  let fixture: ComponentFixture<CompanyVerification>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CompanyVerification]
    })
    .compileComponents();

    fixture = TestBed.createComponent(CompanyVerification);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
