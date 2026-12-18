package main

func appendSafe(base []int, extra int) []int {
	out := make([]int, len(base), len(base)+1)
	copy(out, base)
	return append(out, extra)
}
