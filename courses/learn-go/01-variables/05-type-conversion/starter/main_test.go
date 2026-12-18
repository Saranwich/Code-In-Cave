package main

import "testing"

func TestAccountAgeInt(t *testing.T) {
	tests := []struct {
		input float64
		want  int
	}{
		{2.6, 2},
		{5.9, 5},
		{0.9, 0},
		{10.0, 10},
	}

	for _, tc := range tests {
		got := accountAgeInt(tc.input)
		if got != tc.want {
			t.Errorf("accountAgeInt(%v): got %d, want %d", tc.input, got, tc.want)
		}
	}
}
