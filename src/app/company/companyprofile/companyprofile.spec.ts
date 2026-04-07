import { ComponentFixture, TestBed } from '@angular/core/testing';

import { Companyprofile } from './companyprofile';

describe('Companyprofile', () => {
  let component: Companyprofile;
  let fixture: ComponentFixture<Companyprofile>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Companyprofile]
    })
    .compileComponents();

    fixture = TestBed.createComponent(Companyprofile);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
