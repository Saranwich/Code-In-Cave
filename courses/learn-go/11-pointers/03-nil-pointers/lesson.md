# Nil Pointers

The zero value of any pointer type is `nil`, meaning it points to nothing. Dereferencing a `nil` pointer causes a runtime panic and crashes the program.

```go
var p *string
// *p = "hello" // panic: runtime error: invalid memory address or nil pointer dereference
```

Always check `if p == nil` before dereferencing a pointer parameter that could be missing.

```go
func reset(n *int) {
	if n == nil {
		return
	}
	*n = 0
}
```

## Assignment

Update `removeProfanity(message *string)` so it safely handles `nil` pointers:

- Return early without panicking if `message == nil`.
- Keep replacing every occurrence of `"dang"` with `"****"` when `message` is non-nil.
