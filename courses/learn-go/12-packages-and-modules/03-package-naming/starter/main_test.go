package main

import (
	"testing"

	"example.com/app/mathutil"
)

func TestClamp(t *testing.T) {
	tests := []struct {
		name          string
		val, min, max int
		want          int
	}{
		{name: "within range", val: 42, min: 0, max: 100, want: 42},
		{name: "below min", val: -5, min: 0, max: 100, want: 0},
		{name: "above max", val: 150, min: 0, max: 100, want: 100},
		{name: "equal to min", val: 10, min: 10, max: 20, want: 10},
		{name: "equal to max", val: 20, min: 10, max: 20, want: 20},
		{name: "negative range", val: -25, min: -20, max: -5, want: -20},
	}

	for _, tc := range tests {
		t.Run(tc.name, func(t *testing.T) {
			if got := mathutil.Clamp(tc.val, tc.min, tc.max); got != tc.want {
				t.Errorf("Clamp(%d, %d, %d) = %d, want %d", tc.val, tc.min, tc.max, got, tc.want)
			}
		})
	}
}
