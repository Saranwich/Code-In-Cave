# There Is No While Loop

Go has no `while` keyword. Instead, a `for` loop with only a condition (`for condition { ... }`) behaves identically to a `while` loop in other languages.

```go
func halvings(n int) int {
	steps := 0
	for n > 1 {
		n /= 2
		steps++
	}
	return steps
}
```

Keeping a single loop keyword (`for`) makes Go's syntax small and uniform without sacrificing expressiveness.

## Assignment

Implement `getMaxMessagesToSend(costMultiplier float64, maxCostInPennies int) int` using a while-style `for` loop:

- The first message costs `1.0` penny; each subsequent message costs `costMultiplier` times the previous message (`nextCost *= costMultiplier`).
- Loop while `totalCost + nextCost <= float64(maxCostInPennies)`, adding `nextCost` to `totalCost`, scaling `nextCost`, and incrementing the count.
- Return the total number of messages that can be sent within `maxCostInPennies`.
