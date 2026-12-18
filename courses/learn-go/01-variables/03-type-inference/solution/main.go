package main

import "fmt"

func inferredTypes() (string, string, string, string) {
	retries := 3
	latency := 12.5
	service := "auth"
	healthy := true

	return fmt.Sprintf("%T", retries),
		fmt.Sprintf("%T", latency),
		fmt.Sprintf("%T", service),
		fmt.Sprintf("%T", healthy)
}
