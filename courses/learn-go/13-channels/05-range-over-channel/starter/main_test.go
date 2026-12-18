package main

import (
	"reflect"
	"testing"
	"time"
)

func TestConcurrentFib(t *testing.T) {
	tests := []struct {
		n    int
		want []int
	}{
		{n: 0, want: []int{}},
		{n: 1, want: []int{0}},
		{n: 6, want: []int{0, 1, 1, 2, 3, 5}},
		{n: 10, want: []int{0, 1, 1, 2, 3, 5, 8, 13, 21, 34}},
	}

	for _, tc := range tests {
		done := make(chan []int, 1)
		go func(n int) {
			done <- concurrentFib(n)
		}(tc.n)

		select {
		case got := <-done:
			if len(tc.want) == 0 && len(got) == 0 {
				continue
			}
			if !reflect.DeepEqual(got, tc.want) {
				t.Fatalf("concurrentFib(%d) = %v, want %v", tc.n, got, tc.want)
			}
		case <-time.After(400 * time.Millisecond):
			t.Fatalf("concurrentFib(%d) timed out", tc.n)
		}
	}
}
