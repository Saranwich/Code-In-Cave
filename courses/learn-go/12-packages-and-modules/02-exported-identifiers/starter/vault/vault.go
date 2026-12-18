package vault

import "strings"

type Vault struct {
	raw string
}

func new(raw string) Vault {
	return Vault{raw: raw}
}

func (v Vault) secret() string {
	return internalMask(v.raw)
}

func internalMask(s string) string {
	if len(s) <= 4 {
		return strings.Repeat("*", len(s))
	}
	return strings.Repeat("*", len(s)-4) + s[len(s)-4:]
}
