package main

import "testing"

func TestContainsInts(t *testing.T) {
	nums := []int{2, 4, 6, 8}
	if !contains(nums, 6) {
		t.Fatal("expected contains([2 4 6 8], 6) to be true")
	}
	if contains(nums, 5) {
		t.Fatal("expected contains([2 4 6 8], 5) to be false")
	}
	if contains([]int{}, 0) {
		t.Fatal("expected contains([], 0) to be false")
	}
}

func TestContainsStrings(t *testing.T) {
	langs := []string{"go", "python", "rust"}
	if !contains(langs, "go") {
		t.Fatal("expected contains(langs, \"go\") to be true")
	}
	if contains(langs, "java") {
		t.Fatal("expected contains(langs, \"java\") to be false")
	}
}

func TestContainsStructs(t *testing.T) {
	type point struct {
		x, y int
	}
	pts := []point{{1, 2}, {3, 4}}
	if !contains(pts, point{3, 4}) {
		t.Fatal("expected contains(pts, {3 4}) to be true")
	}
	if contains(pts, point{9, 9}) {
		t.Fatal("expected contains(pts, {9 9}) to be false")
	}
}
