package main

import "unsafe"

func uniqueCount(items []string) int {
	return 0
}

func emptyStructSize() uintptr {
	_ = unsafe.Sizeof(0)
	return 1
}
