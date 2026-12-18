package main

import "testing"

func TestFormatOpenRate(t *testing.T) {
	tests := []struct {
		name     string
		openRate float64
		want     string
	}{
		{"Maya", 30.56, "Hi Maya, your open rate is 30.6 percent"},
		{"Liam", 12.0, "Hi Liam, your open rate is 12.0 percent"},
		{"Sora", 99.94, "Hi Sora, your open rate is 99.9 percent"},
	}

	for _, tc := range tests {
		got := formatOpenRate(tc.name, tc.openRate)
		if got != tc.want {
			t.Errorf("formatOpenRate(%q, %v): got %q, want %q", tc.name, tc.openRate, got, tc.want)
		}
	}
}
