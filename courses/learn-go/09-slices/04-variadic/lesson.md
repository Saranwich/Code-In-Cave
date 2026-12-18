# Variadic Functions

A variadic function accepts any number of trailing arguments of the same type using `...T`. Inside the function body, that parameter behaves like a regular `[]T` slice.

```go
func joinTags(tags ...string) string {
	result := ""
	for i := 0; i < len(tags); i++ {
		result += "#" + tags[i] + " "
	}
	return result
}
```

Callers can pass individual values or unpack an existing slice with the `...` spread operator.

```go
list := []string{"go", "slices"}
out := joinTags(list...)
```

## Assignment

Implement `sum(nums ...int) int`:

- Add up all integers passed to `sum` and return the total.
- Return `0` when called with no arguments.
- Your signature must work both for individual arguments (`sum(1, 2, 3)`) and spread slices (`sum(vals...)`).
