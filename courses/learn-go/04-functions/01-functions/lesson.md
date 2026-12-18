# Functions

Functions in Go are declared with the `func` keyword, followed by the function name, its parameters, and its return type. Just like variable declarations, each parameter lists its name *before* its type.

```go
func multiply(x int, y int) int {
	return x * y
}

func shout(word string) string {
	return word + "!"
}
```

Reading signatures from left to right mirrors English: "`multiply` takes `x` (an `int`) and `y` (an `int`) and returns an `int`."

## Assignment

Implement `concat` to join two strings together.

- Keep the signature `func concat(s1 string, s2 string) string`.
- Return `s1` concatenated directly with `s2` (`s1 + s2`).
