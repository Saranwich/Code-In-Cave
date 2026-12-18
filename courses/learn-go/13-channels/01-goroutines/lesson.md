# Concurrency & Goroutines

Prefixing a function call with `go` runs it concurrently in a lightweight **goroutine**, allowing the caller to continue immediately.

Because a goroutine runs in the background, you can send a value on a channel to signal when it finishes:

```go
done := make(chan bool)

go func() {
	sendReport()
	done <- true
}()

<-done // waits until the goroutine signals completion
```

The `go` keyword works with named functions or inline anonymous functions.

## Assignment

Complete `runAsync(work func(), done chan bool)` so it executes `work` concurrently without blocking the caller:

- Start a new goroutine using the `go` keyword.
- Call `work()` inside the goroutine.
- After `work()` returns, send `true` into `done`.
