package main

import (
	"slices"
	"testing"
)

func TestFizzBuzz(t *testing.T) {
	tests := []struct {
		name string
		n    int
		want []string
	}{
		{name: "zero", n: 0, want: []string{}},
		{name: "up to five", n: 5, want: []string{"1", "2", "Fizz", "4", "Buzz"}},
		{
			name: "up to fifteen",
			n:    15,
			want: []string{
				"1", "2", "Fizz", "4", "Buzz",
				"Fizz", "7", "8", "Fizz", "Buzz",
				"11", "Fizz", "13", "14", "FizzBuzz",
			},
		},
	}

	for _, tc := range tests {
		t.Run(tc.name, func(t *testing.T) {
			got := fizzBuzz(tc.n)
			if !slices.Equal(got, tc.want) {
				t.Errorf("fizzBuzz(%d): got %v, want %v", tc.n, got, tc.want)
			}
		})
	}
}
