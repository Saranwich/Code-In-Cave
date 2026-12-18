package main

import (
	"testing"
	"time"
)

func TestCountReports(t *testing.T) {
	tests := []struct {
		name   string
		values []int
		want   int
	}{
		{name: "multiple batches", values: []int{3, 7, 10}, want: 20},
		{name: "includes zero value", values: []int{1, 0, 4, 5}, want: 10},
		{name: "immediately closed", values: nil, want: 0},
	}

	for _, tc := range tests {
		t.Run(tc.name, func(t *testing.T) {
			ch := make(chan int)
			go func() {
				for _, v := range tc.values {
					ch <- v
				}
				close(ch)
			}()

			done := make(chan int, 1)
			go func() {
				done <- countReports(ch)
			}()

			select {
			case got := <-done:
				if got != tc.want {
					t.Fatalf("countReports() = %d, want %d", got, tc.want)
				}
			case <-time.After(400 * time.Millisecond):
				t.Fatal("timed out waiting for countReports to finish")
			}
		})
	}
}
