# Interface Type Lists

Interfaces used as constraints can list allowed concrete types separated by `|`, enabling operators like `+` and `<` on generic values.

Prefixing a type with `~` matches both that type and any custom defined type whose underlying type is the same:

```go
type Ordered interface {
	~int | ~float64 | ~string
}

func maxVal[T Ordered](a, b T) T {
	if a > b {
		return a
	}
	return b
}
```

With `~int`, a defined type like `type cents int` also satisfies the constraint automatically.

## Assignment

Complete `sumNumbers[T Number](vals []T) T` using the provided `Number` constraint (`~int | ~float64`):

- Declare an accumulator `var total T`.
- Add every value in `vals` to `total` using `+=`.
- Return `total` (which equals the zero value of `T` when `vals` is empty).
