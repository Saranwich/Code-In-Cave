package main

type Number interface {
	~int | ~float64
}

func sumNumbers[T Number](vals []T) T {
	// TODO: sum all values in vals and return the total
	var zero T
	return zero
}
