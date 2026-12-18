# Loops in Go

Go's standard `for` loop has three semicolon-separated parts: initialization, condition, and post statement. Unlike C or Java, Go omits parentheses around the header and requires curly braces.

```go
func sumUpTo(n int) int {
	total := 0
	for i := 1; i <= n; i++ {
		total += i
	}
	return total
}
```

The loop variable `i` is scoped tightly to the `for` block and cannot leak into surrounding code.

## Assignment

Calculate the total cost of a bulk message batch in `bulkSend(numMessages int) float64`:

- Loop `i` from `0` up to `numMessages - 1`.
- Each message `i` costs `1.0 + 0.01*float64(i)`.
- Return the accumulated `float64` total cost (`0.0` when `numMessages <= 0`).
