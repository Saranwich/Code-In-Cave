# Passing Variables by Value

In Go, function arguments are always passed by value—the function receives a fresh copy of each variable. Modifying a parameter inside the function only changes that local copy, leaving the caller's variable untouched.

```go
func addBonus(points int) int {
	points = points + 10
	return points
}

score := 50
score = addBonus(score) // 60 — caller must assign the returned value
```

Whenever a function computes an updated value, return it explicitly and assign the result at the call site.

## Assignment

`totalSends` currently calls `incrementSends`, which mutates a copy and discards it. Fix both functions so the updated count is preserved.

- Update `incrementSends(sendsSoFar, sendsToAdd int) int` to return the new total.
- In `totalSends`, assign the return value of `incrementSends` back to `sendsSoFar` before returning it.
