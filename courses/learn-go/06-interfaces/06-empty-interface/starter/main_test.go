package main

import "testing"

func TestDescribe(t *testing.T) {
	tests := []struct {
		name string
		val  any
		want string
	}{
		{name: "integer", val: 42, want: "int: 42"},
		{name: "negative integer", val: -7, want: "int: -7"},
		{name: "string", val: "gopher", want: "string: gopher"},
		{name: "bool true", val: true, want: "bool: true"},
		{name: "bool false", val: false, want: "bool: false"},
		{name: "float fallback", val: 3.14, want: "unknown"},
		{name: "nil fallback", val: nil, want: "unknown"},
	}

	for _, tc := range tests {
		t.Run(tc.name, func(t *testing.T) {
			if got := describe(tc.val); got != tc.want {
				t.Errorf("describe(%v): got %q, want %q", tc.val, got, tc.want)
			}
		})
	}
}
