package main

import (
	"reflect"
	"testing"
)

func TestGetPlanMessages(t *testing.T) {
	msgs := [3]string{"Welcome aboard", "Daily digest", "Priority alert"}

	tests := []struct {
		name    string
		plan    string
		want    []string
		wantErr bool
	}{
		{
			name:    "pro plan gets all messages",
			plan:    "pro",
			want:    []string{"Welcome aboard", "Daily digest", "Priority alert"},
			wantErr: false,
		},
		{
			name:    "free plan gets first two messages",
			plan:    "free",
			want:    []string{"Welcome aboard", "Daily digest"},
			wantErr: false,
		},
		{
			name:    "unknown plan returns error",
			plan:    "enterprise",
			want:    nil,
			wantErr: true,
		},
		{
			name:    "empty plan returns error",
			plan:    "",
			want:    nil,
			wantErr: true,
		},
	}

	for _, tc := range tests {
		t.Run(tc.name, func(t *testing.T) {
			got, err := getPlanMessages(tc.plan, msgs)
			if tc.wantErr {
				if err == nil {
					t.Fatalf("expected error for plan %q, got nil", tc.plan)
				}
				return
			}
			if err != nil {
				t.Fatalf("unexpected error for plan %q: %v", tc.plan, err)
			}
			if !reflect.DeepEqual(got, tc.want) {
				t.Errorf("got %v, want %v", got, tc.want)
			}
		})
	}
}
