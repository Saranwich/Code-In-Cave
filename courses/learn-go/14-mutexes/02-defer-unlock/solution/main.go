package main

import (
	"errors"
	"sync"
)

var errInsufficientFunds = errors.New("insufficient funds")

type bankAccount struct {
	mu      sync.Mutex
	balance int
}

func (a *bankAccount) withdraw(amount int) error {
	a.mu.Lock()
	defer a.mu.Unlock()

	if amount <= 0 {
		return errors.New("amount must be positive")
	}
	if amount > a.balance {
		return errInsufficientFunds
	}
	a.balance -= amount
	return nil
}

func (a *bankAccount) getBalance() int {
	a.mu.Lock()
	defer a.mu.Unlock()
	return a.balance
}
