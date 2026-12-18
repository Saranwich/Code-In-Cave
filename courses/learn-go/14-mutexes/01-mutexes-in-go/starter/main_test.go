package main

import (
	"sync"
	"testing"
)

func TestSafeCounterConcurrentWrites(t *testing.T) {
	c := newSafeCounter()
	const workers = 20
	const loops = 50

	var wg sync.WaitGroup
	for i := 0; i < workers; i++ {
		wg.Add(1)
		go func() {
			defer wg.Done()
			for j := 0; j < loops; j++ {
				c.inc("requests")
			}
		}()
	}
	wg.Wait()

	if got := c.val("requests"); got != workers*loops {
		t.Fatalf("val(\"requests\") = %d, want %d", got, workers*loops)
	}
}

func TestSafeCounterConcurrentReadsAndWrites(t *testing.T) {
	c := newSafeCounter()
	var wg sync.WaitGroup

	for i := 0; i < 10; i++ {
		wg.Add(2)
		go func() {
			defer wg.Done()
			for j := 0; j < 40; j++ {
				c.inc("alpha")
				c.inc("beta")
			}
		}()
		go func() {
			defer wg.Done()
			for j := 0; j < 40; j++ {
				_ = c.val("alpha")
				_ = c.val("beta")
			}
		}()
	}
	wg.Wait()

	if got := c.val("alpha"); got != 400 {
		t.Fatalf("val(\"alpha\") = %d, want 400", got)
	}
	if got := c.val("beta"); got != 400 {
		t.Fatalf("val(\"beta\") = %d, want 400", got)
	}
}
