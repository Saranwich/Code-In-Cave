package main

import "testing"

func TestPlanSummary(t *testing.T) {
	got := planSummary()
	want := "Premium Plan / Basic Plan"
	if got != want {
		t.Errorf("planSummary(): got %q, want %q", got, want)
	}
}
