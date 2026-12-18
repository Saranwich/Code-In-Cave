package main

import (
	"reflect"
	"sort"
	"testing"
	"time"
)

func runLogWithTimeout(t *testing.T, chEmails, chSMS chan string) []string {
	t.Helper()
	done := make(chan []string, 1)
	go func() {
		done <- logMessages(chEmails, chSMS)
	}()
	select {
	case logs := <-done:
		return logs
	case <-time.After(500 * time.Millisecond):
		t.Fatal("logMessages timed out before both channels drained")
		return nil
	}
}

func TestLogMessagesBothChannels(t *testing.T) {
	chEmails := make(chan string)
	chSMS := make(chan string)

	go func() {
		chEmails <- "invoice"
		chEmails <- "welcome"
		close(chEmails)
	}()
	go func() {
		chSMS <- "otp-123"
		chSMS <- "alert"
		close(chSMS)
	}()

	got := runLogWithTimeout(t, chEmails, chSMS)
	sort.Strings(got)
	want := []string{
		"email: invoice",
		"email: welcome",
		"sms: alert",
		"sms: otp-123",
	}
	if !reflect.DeepEqual(got, want) {
		t.Fatalf("sorted logs = %v, want %v", got, want)
	}
}

func TestLogMessagesOneClosedEarly(t *testing.T) {
	chEmails := make(chan string)
	chSMS := make(chan string)
	close(chEmails)

	go func() {
		chSMS <- "first"
		chSMS <- "second"
		close(chSMS)
	}()

	got := runLogWithTimeout(t, chEmails, chSMS)
	want := []string{"sms: first", "sms: second"}
	if !reflect.DeepEqual(got, want) {
		t.Fatalf("logs = %v, want %v", got, want)
	}
}

func TestLogMessagesBothEmpty(t *testing.T) {
	chEmails := make(chan string)
	chSMS := make(chan string)
	close(chEmails)
	close(chSMS)

	got := runLogWithTimeout(t, chEmails, chSMS)
	if len(got) != 0 {
		t.Fatalf("expected empty logs, got %v", got)
	}
}
