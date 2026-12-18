# Mutexes in Go

Maps in Go are **not** safe for concurrent access. If multiple goroutines read and write the same map at once, Go triggers a data race or crashes.

A `sync.Mutex` ensures only one goroutine enters a critical section at a time using `Lock()` and `Unlock()`:

```go
type store struct {
	mu   sync.Mutex
	hits int
}

func (s *store) record() {
	s.mu.Lock()
	s.hits++
	s.mu.Unlock()
}
```

Both writes and reads of shared data must acquire the mutex so no goroutine observes half-updated state.

## Assignment

Make `safeCounter` thread-safe by guarding its map accesses with `c.mu`:

- In `inc(key string)`, lock `c.mu` before incrementing `c.counts[key]` and unlock it afterward.
- In `val(key string) int`, lock `c.mu` before reading `c.counts[key]` and unlock it before returning.
- Ensure all concurrent tests pass cleanly under Go's `-race` detector.
