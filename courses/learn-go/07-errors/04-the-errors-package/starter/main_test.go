package main

import (
	"errors"
	"math"
	"testing"
)

func TestErrorsPackageDivide(t *testing.T) {
	t.Run("sentinel error defined", func(t *testing.T) {
		if ErrDivideByZero == nil {
			t.Fatal("ErrDivideByZero is nil, want errors.New(\"no dividing by 0\")")
		}
		want := "no dividing by 0"
		if got := ErrDivideByZero.Error(); got != want {
			t.Errorf("ErrDivideByZero.Error(): got %q, want %q", got, want)
		}
	})

	t.Run("valid division", func(t *testing.T) {
		got, err := divide(10, 2)
		if err != nil {
			t.Fatalf("unexpected error: %v", err)
		}
		if math.Abs(got-5.0) > 1e-9 {
			t.Errorf("divide(10, 2): got %v, want 5", got)
		}
	})

	t.Run("divide by zero matches sentinel with errors.Is", func(t *testing.T) {
		got, err := divide(10, 0)
		if err == nil {
			t.Fatal("expected ErrDivideByZero, got nil")
		}
		if got != 0 {
			t.Errorf("result on error: got %v, want 0", got)
		}
		if !errors.Is(err, ErrDivideByZero) {
			t.Errorf("errors.Is(err, ErrDivideByZero): got false, want true (err=%v)", err)
		}
	})
}
