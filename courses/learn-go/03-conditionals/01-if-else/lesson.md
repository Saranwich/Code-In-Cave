# Conditionals

Go's `if`, `else if`, and `else` statements do not use parentheses around conditions, and curly braces `{}` are always mandatory—even for single-line bodies.

```go
if temp > 35 {
	status = "hot"
} else if temp >= 20 {
	status = "mild"
} else {
	status = "cold"
}
```

The opening `{` must sit on the same line as the condition, and `else` must appear on the same line as the closing `}` before it.

## Assignment

Complete `checkMessageLength` to classify a message by its length against `maxLen`.

- Return `"empty"` when `msgLen <= 0`.
- Return `"sent"` when `msgLen` is greater than `0` and `<= maxLen`.
- Return `"too long"` when `msgLen > maxLen`.
