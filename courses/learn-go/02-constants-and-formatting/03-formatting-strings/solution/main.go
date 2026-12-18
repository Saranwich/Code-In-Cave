package main

import "fmt"

func formatOpenRate(name string, openRate float64) string {
	return fmt.Sprintf("Hi %s, your open rate is %.1f percent", name, openRate)
}
