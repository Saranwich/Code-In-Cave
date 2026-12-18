package main

import (
	"fmt"
	"sync"
	"testing"
	"time"
)

func TestSafeCacheBasic(t *testing.T) {
	cache := newSafeCache()
	if _, ok := cache.get("missing"); ok {
		t.Fatal("expected missing key to return ok=false")
	}

	cache.set("env", "prod")
	got, ok := cache.get("env")
	if !ok || got != "prod" {
		t.Fatalf("get(\"env\") = (%q, %v), want (\"prod\", true)", got, ok)
	}
}

func TestSafeCacheAllowsConcurrentReaders(t *testing.T) {
	cache := newSafeCache()
	cache.set("region", "ap-southeast-1")

	cache.mu.RLock()
	defer cache.mu.RUnlock()

	done := make(chan string, 1)
	go func() {
		v, _ := cache.get("region")
		done <- v
	}()

	select {
	case got := <-done:
		if got != "ap-southeast-1" {
			t.Fatalf("get(\"region\") = %q, want \"ap-southeast-1\"", got)
		}
	case <-time.After(200 * time.Millisecond):
		t.Fatal("get blocked while another reader held RLock: use RLock/RUnlock instead of Lock/Unlock")
	}
}

func TestSafeCacheConcurrentReadWrite(t *testing.T) {
	cache := newSafeCache()
	var wg sync.WaitGroup

	for i := 0; i < 10; i++ {
		wg.Add(1)
		go func(id int) {
			defer wg.Done()
			for j := 0; j < 40; j++ {
				cache.set(fmt.Sprintf("k-%d", j%5), fmt.Sprintf("v-%d-%d", id, j))
			}
		}(i)
	}

	for i := 0; i < 20; i++ {
		wg.Add(1)
		go func() {
			defer wg.Done()
			for j := 0; j < 40; j++ {
				_, _ = cache.get(fmt.Sprintf("k-%d", j%5))
			}
		}()
	}

	wg.Wait()
}
