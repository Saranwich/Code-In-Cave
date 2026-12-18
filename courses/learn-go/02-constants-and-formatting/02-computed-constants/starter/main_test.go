package main

import "testing"

func TestGetSecondsInHour(t *testing.T) {
	got := getSecondsInHour()
	want := 3600
	if got != want {
		t.Errorf("getSecondsInHour(): got %d, want %d", got, want)
	}
}
