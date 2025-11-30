package main

import (
	"llm_ui/internal/app"
	"log/slog"
)

func main() {
	app, err := app.New()
	if err != nil {
		slog.Error(err.Error())
		return 
	}
	err = app.Run()
	if err != nil {
		slog.Error(err.Error())
	}
}
