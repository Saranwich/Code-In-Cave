package main

import "testing"

func TestMaxMessages(t *testing.T) {
	tests := []struct {
		name   string
		thresh int
		want   int
	}{
		{name: "zero budget", thresh: 0, want: 0},
		{name: "exact cost of one", thresh: 100, want: 1},
		{name: "just shy of two", thresh: 200, want: 1},
		{name: "exact cost of two", thresh: 201, want: 2},
		{name: "ten dollars budget", thresh: 1000, want: 9},
	}

	for _, tc := range tests {
		t.Run(tc.name, func(t *testing.T) {
			if got := maxMessages(tc.thresh); got != tc.want {
				t.Errorf("maxMessages(%d): got %d, want %d", tc.thresh, got, tc.want)
			}
		})
	}
}
