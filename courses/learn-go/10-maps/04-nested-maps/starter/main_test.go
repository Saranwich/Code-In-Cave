package main

import (
	"reflect"
	"testing"
)

func TestGetNameCounts(t *testing.T) {
	tests := []struct {
		name  string
		names []string
		want  map[rune]map[string]int
	}{
		{
			name:  "groups ascii names with duplicates",
			names: []string{"alice", "alex", "alice", "bob", "bea", "bob"},
			want: map[rune]map[string]int{
				'a': {"alice": 2, "alex": 1},
				'b': {"bob": 2, "bea": 1},
			},
		},
		{
			name:  "handles unicode runes and empty strings",
			names: []string{"älva", "", "ärla", "älva", "östen"},
			want: map[rune]map[string]int{
				'ä': {"älva": 2, "ärla": 1},
				'ö': {"östen": 1},
			},
		},
		{
			name:  "empty slice returns empty map",
			names: []string{},
			want:  map[rune]map[string]int{},
		},
	}

	for _, tc := range tests {
		t.Run(tc.name, func(t *testing.T) {
			got := getNameCounts(tc.names)
			if got == nil {
				t.Fatalf("got nil map, want initialized map")
			}
			if !reflect.DeepEqual(got, tc.want) {
				t.Errorf("got %v, want %v", got, tc.want)
			}
		})
	}
}
