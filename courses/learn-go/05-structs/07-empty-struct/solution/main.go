package main

import "unsafe"

func uniqueCount(items []string) int {
	seen := make(map[string]struct{}, len(items))
	for _, item := range items {
		seen[item] = struct{}{}
	}
	return len(seen)
}

func emptyStructSize() uintptr {
	return unsafe.Sizeof(struct{}{})
}
