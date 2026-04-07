import { ComponentFixture, TestBed } from '@angular/core/testing';

import { UserToProfileCompany } from './user-to-profile-company';

describe('UserToProfileCompany', () => {
  let component: UserToProfileCompany;
  let fixture: ComponentFixture<UserToProfileCompany>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [UserToProfileCompany]
    })
    .compileComponents();

    fixture = TestBed.createComponent(UserToProfileCompany);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
