import { ComponentFixture, TestBed } from '@angular/core/testing';

import { InstrumentRow } from './instrument-row';

describe('InstrumentRow', () => {
  let component: InstrumentRow;
  let fixture: ComponentFixture<InstrumentRow>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [InstrumentRow]
    })
    .compileComponents();

    fixture = TestBed.createComponent(InstrumentRow);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
