# Continue & Break

Inside a `for` loop, `continue` skips the rest of the current iteration and jumps straight to the next one. `break` terminates the enclosing loop immediately.

```go
func sumPositivesUntilZero(nums []int) int {
	sum := 0
	for _, n := range nums {
		if n == 0 {
			break
		}
		if n < 0 {
			continue
		}
		sum += n
	}
	return sum
}
```

Both statements apply only to the innermost loop containing them.

## Assignment

Implement `primesUpTo(max int) []int` returning all prime numbers from `2` up to `max` (inclusive):

- Handle `n == 2` as prime and use `continue` to skip even numbers greater than `2`.
- Check odd divisors `d` from `3` while `d*d <= n`, using `break` as soon as `n%d == 0`.
- Return an empty slice when `max < 2`.
