# Arrays in Go

An array in Go holds a fixed number of elements of the same type, written as `[N]T`. Its length is part of the type itself, so `[3]int` and `[4]int` are distinct types and cannot be resized.

```go
var scores [3]int
scores[0] = 10
scores[1] = 25
scores[2] = 40
```

You can also declare and populate an array in one line using an array literal.

```go
colors := [3]string{"red", "green", "blue"}
firstLen := len(colors[0]) // 3
```

## Assignment

Complete `getReminders` to pack three reminder strings and their running character totals into fixed-size arrays:

- Return a `[3]string` containing `first`, `second`, and `third` in order.
- Return a `[3]int` where each slot stores the cumulative byte length up to that reminder (`len(first)`, `len(first)+len(second)`, and the sum of all three).
