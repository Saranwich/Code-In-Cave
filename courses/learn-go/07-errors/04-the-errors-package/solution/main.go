package main

import "errors"

var ErrDivideByZero = errors.New("no dividing by 0")

func divide(x, y float64) (float64, error) {
	if y == 0 {
		return 0, ErrDivideByZero
	}
	return x / y, nil
}
