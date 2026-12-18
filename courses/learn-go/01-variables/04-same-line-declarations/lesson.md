# Same Line Declarations

Go lets you declare and initialize multiple variables on a single line. Values on the right are matched by position to the variable names on the left, even when their types differ.

```go
func serverStatus() (float64, string) {
	uptime, status := 99.9, "operational"
	return uptime, status
}

func retryState() (int, bool) {
	attempts, ok := 3, true
	return attempts, ok
}
```

Use same-line declarations when a small pair of closely related values reads cleanly together, and keep longer lists on separate lines for clarity.

## Assignment

Complete `openRateSummary` by declaring two variables on a single line with `:=`.

- Declare `averageOpenRate` as `0.23` and `displayMessage` as `"is the average open rate of your messages"` on one line.
- Return `averageOpenRate, displayMessage`.
