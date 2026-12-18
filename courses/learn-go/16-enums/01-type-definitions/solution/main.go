package main

type EmailStatus string

const (
	StatusPending EmailStatus = "pending"
	StatusSent    EmailStatus = "sent"
	StatusFailed  EmailStatus = "failed"
)

func canRetry(s EmailStatus) bool {
	return s == StatusFailed
}
