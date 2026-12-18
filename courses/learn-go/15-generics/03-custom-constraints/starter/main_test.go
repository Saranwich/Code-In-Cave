package main

import (
	"math"
	"testing"
)

type subscription struct {
	monthly float64
	months  int
}

func (s subscription) Charge() float64 {
	return s.monthly * float64(s.months)
}

type oneTimeFee struct {
	amount float64
}

func (f oneTimeFee) Charge() float64 {
	return f.amount
}

func TestTotalCostMultipleConcreteTypes(t *testing.T) {
	subs := []subscription{
		{monthly: 9.5, months: 2},
		{monthly: 15.0, months: 1},
	}
	if got := totalCost(subs); math.Abs(got-34.0) > 1e-9 {
		t.Fatalf("totalCost(subs) = %v, want 34.0", got)
	}

	fees := []oneTimeFee{
		{amount: 4.25},
		{amount: 5.75},
		{amount: 10.0},
	}
	if got := totalCost(fees); math.Abs(got-20.0) > 1e-9 {
		t.Fatalf("totalCost(fees) = %v, want 20.0", got)
	}

	if got := totalCost([]oneTimeFee{}); got != 0 {
		t.Fatalf("totalCost(empty) = %v, want 0", got)
	}
}
