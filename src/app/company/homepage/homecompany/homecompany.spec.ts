import { ComponentFixture, TestBed } from '@angular/core/testing';

import { Homecompany } from './homecompany';

describe('Homecompany', () => {
  let component: Homecompany;
  let fixture: ComponentFixture<Homecompany>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Homecompany]
    })
    .compileComponents();

    fixture = TestBed.createComponent(Homecompany);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
