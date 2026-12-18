package main

import "testing"

func TestAnalyzeMessage(t *testing.T) {
	t.Run("accumulates successes and failures", func(t *testing.T) {
		a := &Analytics{}

		analyzeMessage(a, Message{Recipient: "alice", Success: true})
		analyzeMessage(a, Message{Recipient: "bob", Success: false})
		analyzeMessage(a, Message{Recipient: "carol", Success: true})
		analyzeMessage(a, Message{Recipient: "dave", Success: false})
		analyzeMessage(a, Message{Recipient: "eve", Success: true})

		want := Analytics{
			MessagesTotal:     5,
			MessagesSucceeded: 3,
			MessagesFailed:    2,
		}
		if *a != want {
			t.Errorf("got %+v, want %+v", *a, want)
		}
	})

	t.Run("single failure updates counters", func(t *testing.T) {
		var a Analytics
		analyzeMessage(&a, Message{Recipient: "zoe", Success: false})

		want := Analytics{MessagesTotal: 1, MessagesFailed: 1}
		if a != want {
			t.Errorf("got %+v, want %+v", a, want)
		}
	})
}
