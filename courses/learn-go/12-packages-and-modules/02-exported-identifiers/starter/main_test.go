package main

import "testing"

func TestMaskedSecret(t *testing.T) {
	tests := []struct {
		name string
		raw  string
		want string
	}{
		{
			name: "masks all but last four characters",
			raw:  "sk-live-9876",
			want: "********9876",
		},
		{
			name: "short secret fully masked",
			raw:  "1234",
			want: "****",
		},
		{
			name: "empty secret",
			raw:  "",
			want: "",
		},
	}

	for _, tc := range tests {
		t.Run(tc.name, func(t *testing.T) {
			if got := maskedSecret(tc.raw); got != tc.want {
				t.Errorf("maskedSecret(%q) = %q, want %q", tc.raw, got, tc.want)
			}
		})
	}
}
