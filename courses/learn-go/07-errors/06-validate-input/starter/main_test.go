package main

import (
	"strings"
	"testing"
)

func TestValidateStatus(t *testing.T) {
	tests := []struct {
		name    string
		status  string
		wantErr string
	}{
		{name: "empty status", status: "", wantErr: "status cannot be empty"},
		{name: "short valid status", status: "Shipping v1.2 today!", wantErr: ""},
		{name: "exact 140 chars", status: strings.Repeat("a", 140), wantErr: ""},
		{name: "141 chars too long", status: strings.Repeat("a", 141), wantErr: "status exceeds 140 characters"},
		{name: "200 chars too long", status: strings.Repeat("x", 200), wantErr: "status exceeds 140 characters"},
	}

	for _, tc := range tests {
		t.Run(tc.name, func(t *testing.T) {
			err := validateStatus(tc.status)
			if tc.wantErr == "" {
				if err != nil {
					t.Errorf("got error %q, want nil", err.Error())
				}
				return
			}
			if err == nil {
				t.Fatalf("got nil error, want %q", tc.wantErr)
			}
			if got := err.Error(); got != tc.wantErr {
				t.Errorf("err.Error(): got %q, want %q", got, tc.wantErr)
			}
		})
	}
}
