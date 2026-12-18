package main

import (
	"fmt"
	"testing"
)

func TestLogLevelString(t *testing.T) {
	tests := []struct {
		level LogLevel
		want  string
	}{
		{LevelDebug, "DEBUG"},
		{LevelInfo, "INFO"},
		{LevelWarn, "WARN"},
		{LevelError, "ERROR"},
		{LogLevel(-1), "UNKNOWN"},
		{LogLevel(99), "UNKNOWN"},
	}

	for _, tc := range tests {
		if got := tc.level.String(); got != tc.want {
			t.Fatalf("LogLevel(%d).String() = %q, want %q", tc.level, got, tc.want)
		}
	}
}

func TestLogLevelImplementsFmtStringer(t *testing.T) {
	var s fmt.Stringer = LevelWarn
	if got := fmt.Sprintf("[%s]", s); got != "[WARN]" {
		t.Fatalf("fmt.Sprintf(\"[%%s]\", LevelWarn) = %q, want \"[WARN]\"", got)
	}
}
