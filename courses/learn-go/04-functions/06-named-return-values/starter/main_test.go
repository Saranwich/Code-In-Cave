package main

import "testing"

func TestYearsUntilEvents(t *testing.T) {
	tests := []struct {
		age           int
		wantAdult     int
		wantCarRental int
	}{
		{10, 8, 15},
		{18, 0, 7},
		{22, 0, 3},
		{25, 0, 0},
		{32, 0, 0},
	}

	for _, tc := range tests {
		gotAdult, gotRental := yearsUntilEvents(tc.age)
		if gotAdult != tc.wantAdult || gotRental != tc.wantCarRental {
			t.Errorf("yearsUntilEvents(%d): got (%d, %d), want (%d, %d)",
				tc.age, gotAdult, gotRental, tc.wantAdult, tc.wantCarRental)
		}
	}
}
