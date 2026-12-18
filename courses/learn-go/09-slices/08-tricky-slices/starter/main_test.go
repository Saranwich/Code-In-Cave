package main

import (
	"reflect"
	"testing"
)

func TestAppendSafe(t *testing.T) {
	t.Run("does not overwrite shared backing array", func(t *testing.T) {
		backing := []int{10, 20, 30, 40}
		sub := backing[:2]

		got := appendSafe(sub, 99)
		want := []int{10, 20, 99}
		if !reflect.DeepEqual(got, want) {
			t.Fatalf("got %v, want %v", got, want)
		}

		wantBacking := []int{10, 20, 30, 40}
		if !reflect.DeepEqual(backing, wantBacking) {
			t.Errorf("backing array was mutated: got %v, want %v", backing, wantBacking)
		}
	})

	t.Run("multiple independent appends from same subslice", func(t *testing.T) {
		base := make([]int, 2, 6)
		base[0], base[1] = 1, 2

		a := appendSafe(base, 3)
		b := appendSafe(base, 4)

		if !reflect.DeepEqual(a, []int{1, 2, 3}) {
			t.Errorf("first result mutated: got %v, want [1 2 3]", a)
		}
		if !reflect.DeepEqual(b, []int{1, 2, 4}) {
			t.Errorf("second result = %v, want [1 2 4]", b)
		}
	})

	t.Run("nil and empty base slices", func(t *testing.T) {
		if got := appendSafe(nil, 7); !reflect.DeepEqual(got, []int{7}) {
			t.Errorf("appendSafe(nil, 7) = %v, want [7]", got)
		}
		if got := appendSafe([]int{}, 8); !reflect.DeepEqual(got, []int{8}) {
			t.Errorf("appendSafe([], 8) = %v, want [8]", got)
		}
	})
}
