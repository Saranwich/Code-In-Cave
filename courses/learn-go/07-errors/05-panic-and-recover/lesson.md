# Panic and Recover

A `panic` abruptly unwinds the call stack and crashes the program unless caught inside a deferred function with `recover()`. At API or worker boundaries, Go code converts unexpected panics back into regular `error` values.

```go
func callSafely(work func()) (err error) {
	defer func() {
		if r := recover(); r != nil {
			err = fmt.Errorf("failed: %v", r)
		}
	}()
	work()
	return nil
}
```

`recover()` only works when called directly inside a `defer` function—outside a panic, it simply returns `nil`.

## Assignment

Implement `safeRun(fn func()) (err error)` so a panicking callback never crashes the caller:

- Use a `defer` function calling `recover()` before invoking `fn()`.
- If a panic is caught, set `err = fmt.Errorf("recovered panic: %v", r)`.
- If `fn()` completes without panicking, return `nil`.
