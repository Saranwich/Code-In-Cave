package main

import "testing"

func TestBuildBanner(t *testing.T) {
	tests := []struct {
		service string
		alerts  int
		uptime  float64
		want    string
	}{
		{"Billing", 3, 99.956, "[Billing] 3 active alerts | uptime: 99.96%"},
		{"Auth", 0, 100.0, "[Auth] 0 active alerts | uptime: 100.00%"},
		{"Search", 12, 98.4, "[Search] 12 active alerts | uptime: 98.40%"},
	}

	for _, tc := range tests {
		got := buildBanner(tc.service, tc.alerts, tc.uptime)
		if got != tc.want {
			t.Errorf("buildBanner(%q, %d, %v): got %q, want %q",
				tc.service, tc.alerts, tc.uptime, got, tc.want)
		}
	}
}
