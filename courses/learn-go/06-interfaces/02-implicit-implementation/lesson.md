# Implicit Implementation

Go has no `implements` keyword. A type satisfies an interface automatically the moment it defines every method required by that interface.

```go
type shape interface {
	area() float64
}

type square struct {
	side float64
}

func (s square) area() float64 {
	return s.side * s.side
}
```

Because `square` defines `area() float64`, it is already a `shape`—no extra declaration needed.

## Assignment

Make both `contractor` and `fullTime` implicitly satisfy the `employee` interface:

- Implement `getSalary() int` on `contractor` returning `c.hourlyPay * c.hoursPerYear`.
- Implement `getSalary() int` on `fullTime` returning `ft.salary`.
