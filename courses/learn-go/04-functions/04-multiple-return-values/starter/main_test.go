package main

import "testing"

func TestDivideAndRemainder(t *testing.T) {
	tests := []struct {
		a     int
		b     int
		wantQ int
		wantR int
	}{
		{17, 5, 3, 2},
		{20, 4, 5, 0},
		{7, 10, 0, 7},
		{100, 9, 11, 1},
	}

	for _, tc := range tests {
		gotQ, gotR := divideAndRemainder(tc.a, tc.b)
		if gotQ != tc.wantQ || gotR != tc.wantR {
			t.Errorf("divideAndRemainder(%d, %d): got (%d, %d), want (%d, %d)",
				tc.a, tc.b, gotQ, gotR, tc.wantQ, tc.wantR)
		}
	}
}
