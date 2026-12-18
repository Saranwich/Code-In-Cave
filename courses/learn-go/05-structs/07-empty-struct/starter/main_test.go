package main

import (
	"testing"
	"unsafe"
)

func TestEmptyStructSize(t *testing.T) {
	if got := emptyStructSize(); got != 0 {
		t.Errorf("emptyStructSize(): got %d, want 0", got)
	}
	if size := unsafe.Sizeof(struct{}{}); size != 0 {
		t.Errorf("unsafe.Sizeof(struct{}{}): got %d, want 0", size)
	}
}

func TestUniqueCount(t *testing.T) {
	tests := []struct {
		name  string
		items []string
		want  int
	}{
		{name: "with duplicates", items: []string{"go", "rust", "go", "zig", "rust"}, want: 3},
		{name: "empty slice", items: []string{}, want: 0},
		{name: "all unique", items: []string{"a", "b", "c"}, want: 3},
		{name: "all identical", items: []string{"x", "x", "x"}, want: 1},
	}

	for _, tc := range tests {
		t.Run(tc.name, func(t *testing.T) {
			if got := uniqueCount(tc.items); got != tc.want {
				t.Errorf("uniqueCount(%v): got %d, want %d", tc.items, got, tc.want)
			}
		})
	}
}
