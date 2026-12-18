# Range

The `range` keyword lets you iterate over every element in a slice without writing manual index bounds. Each iteration yields the index and a copy of the element.

```go
fruits := []string{"apple", "mango", "pear"}
for i, fruit := range fruits {
	fmt.Println(i, fruit)
}
```

If you only need the element and not the index, replace the index variable with the blank identifier `_`.

```go
for _, fruit := range fruits {
	fmt.Println(fruit)
}
```

## Assignment

Implement `indexOfFirstBadWord(msg []string, badWords []string) int`:

- Iterate through `msg` with `range`, checking each word against `badWords`.
- Return the index of the first word in `msg` that appears in `badWords`.
- Return `-1` if `msg` contains none of the words in `badWords`.
