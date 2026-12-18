package main

import "fmt"

func inferredTypes() (string, string, string, string) {
	// Update each literal so Go infers: int, float64, string, bool
	retries := "3"
	latency := 12
	service := false
	healthy := 1.0

	return fmt.Sprintf("%T", retries),
		fmt.Sprintf("%T", latency),
		fmt.Sprintf("%T", service),
		fmt.Sprintf("%T", healthy)
}
