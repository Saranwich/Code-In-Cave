package main

import "testing"

func TestSum(t *testing.T) {
	if got := sum(); got != 0 {
		t.Errorf("sum() = %d, want 0", got)
	}
	if got := sum(7); got != 7 {
		t.Errorf("sum(7) = %d, want 7", got)
	}
	if got := sum(1, 2, 3, 4); got != 10 {
		t.Errorf("sum(1, 2, 3, 4) = %d, want 10", got)
	}
	if got := sum(-5, 12, -3); got != 4 {
		t.Errorf("sum(-5, 12, -3) = %d, want 4", got)
	}

	spread := []int{10, 20, 30, 40}
	if got := sum(spread...); got != 100 {
		t.Errorf("sum(spread...) = %d, want 100", got)
	}
}
