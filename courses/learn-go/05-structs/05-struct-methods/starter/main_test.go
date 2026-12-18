package main

import "testing"

func TestGetBasicAuth(t *testing.T) {
	tests := []struct {
		name string
		auth authenticationInfo
		want string
	}{
		{
			name: "standard credentials",
			auth: authenticationInfo{username: "alice", password: "s3cr3t"},
			want: "Authorization: Basic alice:s3cr3t",
		},
		{
			name: "admin account",
			auth: authenticationInfo{username: "admin", password: "12345"},
			want: "Authorization: Basic admin:12345",
		},
		{
			name: "service token",
			auth: authenticationInfo{username: "bot", password: "tok_99"},
			want: "Authorization: Basic bot:tok_99",
		},
	}

	for _, tc := range tests {
		t.Run(tc.name, func(t *testing.T) {
			if got := tc.auth.getBasicAuth(); got != tc.want {
				t.Errorf("getBasicAuth(): got %q, want %q", got, tc.want)
			}
		})
	}
}
