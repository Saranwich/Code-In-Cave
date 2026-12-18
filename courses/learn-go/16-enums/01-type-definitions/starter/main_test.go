package main

import "testing"

func TestEmailStatusConstants(t *testing.T) {
	var p EmailStatus = StatusPending
	var s EmailStatus = StatusSent
	var f EmailStatus = StatusFailed

	if p != "pending" {
		t.Fatalf("StatusPending = %q, want \"pending\"", p)
	}
	if s != "sent" {
		t.Fatalf("StatusSent = %q, want \"sent\"", s)
	}
	if f != "failed" {
		t.Fatalf("StatusFailed = %q, want \"failed\"", f)
	}
}

func TestCanRetry(t *testing.T) {
	tests := []struct {
		status EmailStatus
		want   bool
	}{
		{StatusPending, false},
		{StatusSent, false},
		{StatusFailed, true},
		{EmailStatus("other"), false},
	}

	for _, tc := range tests {
		if got := canRetry(tc.status); got != tc.want {
			t.Fatalf("canRetry(%q) = %v, want %v", tc.status, got, tc.want)
		}
	}
}
