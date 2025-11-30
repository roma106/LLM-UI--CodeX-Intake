package app

import (
	"llm_ui/internal/config"
	"llm_ui/internal/generating"
	"llm_ui/internal/templ"

	"github.com/labstack/echo/v4"
)

type App struct {
	Server *echo.Echo
	Config *config.Config
}

func New() (*App, error) {
	
	cfg, err := config.New()
	if err != nil {
		return nil, err
	}
	e := echo.New()
	app := App{Server: e, Config: cfg}
	renderer := &templ.Renderer{}
	e.Renderer = renderer

	e.Static("/static/", "/views/static/")
	e.GET("/", func(c echo.Context) error { return templ.RenderIndex(c) })
	e.POST("/generate", func(c echo.Context) error {return generating.GenerateHandler(c, cfg.LlmToken)})
	return &app, nil
}

func (app *App) Run() error {
	err := app.Server.Start(":" + app.Config.RestServerPort)
	return err
}
