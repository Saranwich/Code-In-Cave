package main

import (
	"reflect"
	"strings"
	"testing"
	"time"
)

func runWithTimeout[T any](t *testing.T, fn func() T) T {
	t.Helper()
	resCh := make(chan T, 1)
	go func() {
		resCh <- fn()
	}()
	select {
	case v := <-resCh:
		return v
	case <-time.After(500 * time.Millisecond):
		t.Fatal("timed out: possible channel deadlock")
		var zero T
		return zero
	}
}

func TestProcessItemsOrder(t *testing.T) {
	items := []string{"alpha", "beta", "gamma"}
	got := runWithTimeout(t, func() []string {
		return processItems(items, strings.ToUpper)
	})
	want := []string{"ALPHA", "BETA", "GAMMA"}
	if !reflect.DeepEqual(got, want) {
		t.Fatalf("processItems(%v) = %v, want %v", items, got, want)
	}
}

func TestProcessItemsSingleAndEmpty(t *testing.T) {
	gotSingle := runWithTimeout(t, func() []string {
		return processItems([]string{"go"}, func(s string) string { return "ok:" + s })
	})
	wantSingle := []string{"ok:go"}
	if !reflect.DeepEqual(gotSingle, wantSingle) {
		t.Fatalf("got %v, want %v", gotSingle, wantSingle)
	}

	gotEmpty := runWithTimeout(t, func() []string {
		return processItems([]string{}, strings.ToUpper)
	})
	if len(gotEmpty) != 0 {
		t.Fatalf("expected empty slice, got %v", gotEmpty)
	}
}
