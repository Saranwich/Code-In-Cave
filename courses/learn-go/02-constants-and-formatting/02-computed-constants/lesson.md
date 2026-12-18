# Computed Constants

Constants do not have to be single literals—they can be computed from other constants as long as the compiler can evaluate the expression at compile time.

```go
func approxDaysInYear() int {
	const daysInWeek = 7
	const weeksInYear = 52
	const totalDays = daysInWeek * weeksInYear
	return totalDays
}
```

Because constants are resolved before your program runs, they cannot depend on variables or runtime function calls.

## Assignment

Complete `getSecondsInHour` by computing `secondsInHour` as a constant expression.

- Keep `secondsInMinute = 60` and `minutesInHour = 60` as constants.
- Define a constant `secondsInHour` computed as `secondsInMinute * minutesInHour`.
- Return `secondsInHour`.
