package main

import "testing"

func TestAdder(t *testing.T) {
	t.Run("running sum", func(t *testing.T) {
		add := adder()
		steps := []struct {
			input int
			want  int
		}{
			{1, 1},
			{5, 6},
			{10, 16},
			{-4, 12},
		}

		for _, tc := range steps {
			got := add(tc.input)
			if got != tc.want {
				t.Errorf("add(%d): got %d, want %d", tc.input, got, tc.want)
			}
		}
	})

	t.Run("independent instances", func(t *testing.T) {
		a := adder()
		b := adder()

		if got := a(7); got != 7 {
			t.Errorf("a(7): got %d, want 7", got)
		}
		if got := b(3); got != 3 {
			t.Errorf("b(3): got %d, want 3", got)
		}
		if got := a(2); got != 9 {
			t.Errorf("a(2): got %d, want 9", got)
		}
	})
}
