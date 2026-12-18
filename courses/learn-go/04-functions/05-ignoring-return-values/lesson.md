# Ignoring Return Values

Go treats every unused local variable as a compile error. When a function returns multiple values and you only need some of them, assign the unneeded values to the blank identifier `_`.

```go
func coordinates() (int, int) {
	return 12, 48
}

x, _ := coordinates() // y is explicitly discarded
```

The compiler discards anything assigned to `_` completely, keeping your code clean without triggering unused-variable errors.

## Assignment

Complete `getFirstName` using the provided `getNames` helper function.

- Call `getNames()` and discard the second return value using `_`.
- Return only the first name.
