package main

import "example.com/vaultapp/vault"

func maskedSecret(raw string) string {
	v := vault.New(raw)
	return v.Secret()
}
