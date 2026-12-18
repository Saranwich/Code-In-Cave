package main

import "testing"

func TestDefaultSettings(t *testing.T) {
	maxRetries, timeout, debug, endpoint := defaultSettings()

	if maxRetries != 0 {
		t.Errorf("maxRetries: got %d, want 0", maxRetries)
	}
	if timeout != 0.0 {
		t.Errorf("timeout: got %v, want 0.0", timeout)
	}
	if debug != false {
		t.Errorf("debug: got %v, want false", debug)
	}
	if endpoint != "" {
		t.Errorf("endpoint: got %q, want %q", endpoint, "")
	}
}
