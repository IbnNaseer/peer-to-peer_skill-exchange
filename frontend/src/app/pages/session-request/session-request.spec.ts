import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SessionRequest } from './session-request';

describe('SessionRequest', () => {
  let component: SessionRequest;
  let fixture: ComponentFixture<SessionRequest>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SessionRequest],
    }).compileComponents();

    fixture = TestBed.createComponent(SessionRequest);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
