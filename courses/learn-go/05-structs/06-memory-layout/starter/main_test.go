package main

import (
	"testing"
	"unsafe"
)

func TestStatsMemoryLayout(t *testing.T) {
	s := stats{
		isActive: true,
		views:    1024,
		tier:     3,
		score:    98.5,
		verified: true,
	}
	if !s.isActive || s.views != 1024 || s.tier != 3 || s.score != 98.5 || !s.verified {
		t.Fatalf("unexpected field values in stats: %+v", s)
	}

	got := unsafe.Sizeof(stats{})
	const maxAllowed = 24
	if got > maxAllowed {
		t.Errorf("unsafe.Sizeof(stats{}): got %d bytes, want <= %d bytes", got, maxAllowed)
	}
}
