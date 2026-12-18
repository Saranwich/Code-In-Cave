package main

import "fmt"

func buildBanner(service string, alerts int, uptime float64) string {
	return fmt.Sprintf("[%s] %d active alerts | uptime: %.2f%%", service, alerts, uptime)
}
