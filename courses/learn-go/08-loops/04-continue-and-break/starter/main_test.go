package main

import (
	"slices"
	"testing"
)

func TestPrimesUpTo(t *testing.T) {
	tests := []struct {
		name string
		max  int
		want []int
	}{
		{name: "below two", max: 1, want: []int{}},
		{name: "two only", max: 2, want: []int{2}},
		{name: "up to ten", max: 10, want: []int{2, 3, 5, 7}},
		{name: "up to twenty", max: 20, want: []int{2, 3, 5, 7, 11, 13, 17, 19}},
		{name: "up to thirty", max: 30, want: []int{2, 3, 5, 7, 11, 13, 17, 19, 23, 29}},
	}

	for _, tc := range tests {
		t.Run(tc.name, func(t *testing.T) {
			got := primesUpTo(tc.max)
			if !slices.Equal(got, tc.want) {
				t.Errorf("primesUpTo(%d): got %v, want %v", tc.max, got, tc.want)
			}
		})
	}
}
