package main

type LogLevel int

const (
	LevelDebug LogLevel = iota
	LevelInfo
	LevelWarn
	LevelError
)

func shouldLog(msgLevel, minLevel LogLevel) bool {
	return msgLevel >= minLevel
}
