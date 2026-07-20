import { ComponentFixture, TestBed } from '@angular/core/testing';

import { BrowseSkills } from './browse-skills';

describe('BrowseSkills', () => {
  let component: BrowseSkills;
  let fixture: ComponentFixture<BrowseSkills>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [BrowseSkills],
    }).compileComponents();

    fixture = TestBed.createComponent(BrowseSkills);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
