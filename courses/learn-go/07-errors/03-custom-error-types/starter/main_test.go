package main

import (
	"errors"
	"math"
	"testing"
)

func TestDivideCustomError(t *testing.T) {
	t.Run("normal division", func(t *testing.T) {
		got, err := divide(10, 2)
		if err != nil {
			t.Fatalf("unexpected error: %v", err)
		}
		if math.Abs(got-5.0) > 1e-9 {
			t.Errorf("divide(10, 2): got %v, want 5", got)
		}
	})

	t.Run("fractional division", func(t *testing.T) {
		got, err := divide(15, 4)
		if err != nil {
			t.Fatalf("unexpected error: %v", err)
		}
		if math.Abs(got-3.75) > 1e-9 {
			t.Errorf("divide(15, 4): got %v, want 3.75", got)
		}
	})

	t.Run("divide by zero returns divideError", func(t *testing.T) {
		got, err := divide(10, 0)
		if err == nil {
			t.Fatal("expected divideError, got nil")
		}
		if got != 0 {
			t.Errorf("result on error: got %v, want 0", got)
		}
		var divErr divideError
		if !errors.As(err, &divErr) {
			t.Fatalf("expected error of type divideError, got %T", err)
		}
		if divErr.dividend != 10 {
			t.Errorf("divideError.dividend: got %v, want 10", divErr.dividend)
		}
		wantMsg := "can not divide 10 by zero"
		if err.Error() != wantMsg {
			t.Errorf("err.Error(): got %q, want %q", err.Error(), wantMsg)
		}
	})
}
