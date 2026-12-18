package main

import (
	"math"
	"testing"
)

func TestCreateProfile(t *testing.T) {
	smsLimit, costPerSMS, hasPermission, username := createProfile()

	if smsLimit != 100 {
		t.Errorf("smsLimit: got %d, want 100", smsLimit)
	}
	if math.Abs(costPerSMS-0.05) > 1e-9 {
		t.Errorf("costPerSMS: got %v, want 0.05", costPerSMS)
	}
	if !hasPermission {
		t.Errorf("hasPermission: got %v, want true", hasPermission)
	}
	if username != "gopher" {
		t.Errorf("username: got %q, want %q", username, "gopher")
	}
}
