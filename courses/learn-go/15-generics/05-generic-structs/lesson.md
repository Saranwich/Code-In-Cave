# Generic Structs

Structs can also declare type parameters, allowing reusable containers like stacks, queues, and caches that work with any element type.

When defining methods on a generic struct, repeat the type parameter name on the receiver:

```go
type Box[T any] struct {
	value T
}

func (b *Box[T]) Set(v T) {
	b.value = v
}

func (b *Box[T]) Get() T {
	return b.value
}
```

Each instantiation such as `Box[int]` or `Box[string]` is its own strongly typed struct at compile time.

## Assignment

Implement the methods on `Stack[T any]`:

- `Push(v T)` appends `v` onto the top of `s.items`.
- `Pop() (T, bool)` removes and returns the last element along with `true`.
- If the stack is empty, `Pop()` returns the zero value of `T` and `false`.
