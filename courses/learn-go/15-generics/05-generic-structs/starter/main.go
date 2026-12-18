package main

type Stack[T any] struct {
	items []T
}

func (s *Stack[T]) Push(v T) {
	// TODO: push v onto the stack
}

func (s *Stack[T]) Pop() (T, bool) {
	// TODO: pop and return the top element and true, or (zero, false) if empty
	var zero T
	return zero, false
}
