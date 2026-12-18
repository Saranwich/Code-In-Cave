package main

import "fmt"

func formatSMSError(cost float64, recipient string) error {
	return fmt.Errorf("SMS that costs $%.2f to be sent to '%v' can not be sent", cost, recipient)
}
