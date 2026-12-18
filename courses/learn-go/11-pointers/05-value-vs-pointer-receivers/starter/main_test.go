package main

import "testing"

func TestCounterIncrement(t *testing.T) {
	t.Run("value variable mutates across calls", func(t *testing.T) {
		var c counter
		for i := 0; i < 5; i++ {
			c.increment()
		}
		if got := c.value(); got != 5 {
			t.Errorf("value() = %d, want 5", got)
		}
	})

	t.Run("pointer variable mutates across calls", func(t *testing.T) {
		c := &counter{count: 10}
		c.increment()
		c.increment()
		if got := c.value(); got != 12 {
			t.Errorf("value() = %d, want 12", got)
		}
	})
}
