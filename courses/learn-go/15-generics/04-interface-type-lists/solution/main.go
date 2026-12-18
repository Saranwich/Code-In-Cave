package main

type Number interface {
	~int | ~float64
}

func sumNumbers[T Number](vals []T) T {
	var total T
	for _, v := range vals {
		total += v
	}
	return total
}
