# Slice of Slices

Slices can hold other slices, written `[][]T`, to represent 2D grids, tables, or matrices. Each inner slice is allocated independently, so rows are built inside a loop.

```go
grid := make([][]int, 2)
grid[0] = []int{1, 2, 3}
grid[1] = []int{4, 5, 6}
```

You can also grow the outer slice row by row using `append`.

```go
var rows [][]int
for r := 0; r < 2; r++ {
	row := make([]int, 3)
	rows = append(rows, row)
}
```

## Assignment

Implement `createMatrix(rows, cols int) [][]int`:

- Create a 2D slice with `rows` rows and `cols` columns.
- Set every cell `matrix[i][j]` equal to `i * j`.
- Return the completed 2D slice (an empty slice if `rows == 0`).
