package main

import "testing"

func TestDivide(t *testing.T) {
	t.Run("valid division", func(t *testing.T) {
		tests := []struct {
			dividend int
			divisor  int
			want     int
		}{
			{10, 2, 5},
			{15, 4, 3},
			{-20, 5, -4},
		}

		for _, tc := range tests {
			got, err := divide(tc.dividend, tc.divisor)
			if err != nil {
				t.Errorf("divide(%d, %d): unexpected error %v", tc.dividend, tc.divisor, err)
			}
			if got != tc.want {
				t.Errorf("divide(%d, %d): got %d, want %d", tc.dividend, tc.divisor, got, tc.want)
			}
		}
	})

	t.Run("zero divisor returns error", func(t *testing.T) {
		got, err := divide(10, 0)
		if err == nil {
			t.Errorf("divide(10, 0): got nil error, want non-nil error")
		}
		if got != 0 {
			t.Errorf("divide(10, 0): got quotient %d, want 0", got)
		}
	})
}
