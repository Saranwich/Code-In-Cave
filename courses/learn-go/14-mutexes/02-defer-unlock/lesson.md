# Defer Unlock

If a function locks a mutex and returns early on an error before calling `Unlock()`, the mutex stays locked forever and deadlocks the next caller.

Calling `defer mu.Unlock()` right after `mu.Lock()` guarantees the lock is released on every exit path, including early returns and panics:

```go
func (w *wallet) spend(amount int) error {
	w.mu.Lock()
	defer w.mu.Unlock()

	if amount > w.balance {
		return errors.New("insufficient funds")
	}
	w.balance -= amount
	return nil
}
```

Pairing `Lock()` and `defer Unlock()` on consecutive lines is standard idiomatic Go.

## Assignment

Fix the deadlock bug in `withdraw(amount int) error`:

- Use `defer a.mu.Unlock()` immediately after `a.mu.Lock()` so every return path releases the mutex.
- Keep all validation checks and error returns intact.
- Remove the trailing manual `a.mu.Unlock()` so the mutex is never unlocked twice.
