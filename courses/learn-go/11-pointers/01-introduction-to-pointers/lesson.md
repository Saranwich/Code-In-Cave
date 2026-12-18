# Introduction to Pointers

A pointer holds the memory address of a value rather than the value itself. The type `*T` means "pointer to `T`". Use `&` to take a variable's address and `*` to dereference the pointer and read or modify the underlying value.

```go
score := 10
ptr := &score // ptr has type *int
*ptr = 25     // score is now 25
```

Passing a pointer to a function lets that function mutate the caller's variable directly instead of working on a copy.

```go
func double(n *int) {
	*n = *n * 2
}
```

## Assignment

Implement `removeProfanity(message *string)`:

- Dereference `message` and replace every occurrence of `"dang"` with `"****"`.
- Assign the cleaned string back to `*message` so the caller's string is updated in place.
