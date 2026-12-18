package main

import "testing"

func TestLogLevelValues(t *testing.T) {
	if LevelDebug != 0 || LevelInfo != 1 || LevelWarn != 2 || LevelError != 3 {
		t.Fatalf("got (%d, %d, %d, %d), want (0, 1, 2, 3)",
			LevelDebug, LevelInfo, LevelWarn, LevelError)
	}
}

func TestShouldLog(t *testing.T) {
	tests := []struct {
		msg  LogLevel
		min  LogLevel
		want bool
	}{
		{LevelError, LevelWarn, true},
		{LevelWarn, LevelWarn, true},
		{LevelInfo, LevelWarn, false},
		{LevelDebug, LevelDebug, true},
		{LevelDebug, LevelError, false},
	}

	for _, tc := range tests {
		if got := shouldLog(tc.msg, tc.min); got != tc.want {
			t.Fatalf("shouldLog(%d, %d) = %v, want %v", tc.msg, tc.min, got, tc.want)
		}
	}
}
