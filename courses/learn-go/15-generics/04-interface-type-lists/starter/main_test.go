package main

import (
	"math"
	"testing"
)

func TestSumNumbersIntsAndFloats(t *testing.T) {
	if got := sumNumbers([]int{1, 2, 3, 4}); got != 10 {
		t.Fatalf("sumNumbers(ints) = %d, want 10", got)
	}
	if got := sumNumbers([]float64{1.5, 2.5, 3.0}); math.Abs(got-7.0) > 1e-9 {
		t.Fatalf("sumNumbers(floats) = %v, want 7.0", got)
	}
	if got := sumNumbers([]float64{}); got != 0 {
		t.Fatalf("sumNumbers(empty) = %v, want 0", got)
	}
}

func TestSumNumbersUnderlyingTypes(t *testing.T) {
	type cents int
	if got := sumNumbers([]cents{100, 250, 50}); got != cents(400) {
		t.Fatalf("sumNumbers(cents) = %d, want 400", got)
	}

	type weight float64
	if got := sumNumbers([]weight{0.5, 1.25}); math.Abs(float64(got)-1.75) > 1e-9 {
		t.Fatalf("sumNumbers(weight) = %v, want 1.75", got)
	}
}
