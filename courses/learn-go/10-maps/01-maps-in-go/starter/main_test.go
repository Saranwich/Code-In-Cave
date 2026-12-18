package main

import (
	"reflect"
	"testing"
)

func TestGetUserMap(t *testing.T) {
	tests := []struct {
		name    string
		names   []string
		phones  []int
		want    map[string]user
		wantErr bool
	}{
		{
			name:   "matching slices",
			names:  []string{"Nora", "Sam", "Kai"},
			phones: []int{5550101, 5550102, 5550103},
			want: map[string]user{
				"Nora": {name: "Nora", phoneNumber: 5550101},
				"Sam":  {name: "Sam", phoneNumber: 5550102},
				"Kai":  {name: "Kai", phoneNumber: 5550103},
			},
		},
		{
			name:   "empty slices return empty map",
			names:  []string{},
			phones: []int{},
			want:   map[string]user{},
		},
		{
			name:    "mismatched lengths return error",
			names:   []string{"Nora", "Sam"},
			phones:  []int{5550101},
			wantErr: true,
		},
	}

	for _, tc := range tests {
		t.Run(tc.name, func(t *testing.T) {
			got, err := getUserMap(tc.names, tc.phones)
			if tc.wantErr {
				if err == nil {
					t.Fatalf("expected error, got nil")
				}
				return
			}
			if err != nil {
				t.Fatalf("unexpected error: %v", err)
			}
			if got == nil {
				t.Fatalf("got nil map, want initialized map")
			}
			if !reflect.DeepEqual(got, tc.want) {
				t.Errorf("got %v, want %v", got, tc.want)
			}
		})
	}
}
