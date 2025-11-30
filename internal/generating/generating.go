package generating

import (
	"bufio"
	"bytes"
	"encoding/json"
	"fmt"
	"llm_ui/internal/entities"
	"log/slog"
	"net/http"
	"time"

	"github.com/labstack/echo/v4"
)

func GenerateHandler(c echo.Context, token string) error {
	Question := entities.Question{}
	if err := json.NewDecoder(c.Request().Body).Decode(&Question); err != nil {
		return err
	}
	qBytes, err := json.Marshal(Question)
	if err != nil {
		return err
	}
	req, err := http.NewRequest("POST", "http://llm.codex.so/stream", bytes.NewReader(qBytes))
	if err != nil {
		slog.Error(err.Error())
		return err
	}
	req.Header.Set("Content-Type", "application/json")
	req.Header.Set("Accept", "application/x-ndjson")
	req.Header.Set("x-api-key", "user_pk_aac97f52e21948faa1236cc06add2eb29c1620650415d898")

	cli := &http.Client{
		// Timeout: time.Minute * 10,
	}
	res, err := cli.Do(req)
	if err != nil {
		slog.Error(err.Error())
		return err
	}
	startThinking := time.Now()
	defer res.Body.Close()
	c.Response().Header().Set(echo.HeaderContentType, echo.MIMEApplicationJSON)
	c.Response().WriteHeader(http.StatusOK)
	scanner := bufio.NewScanner(res.Body)
	enc := json.NewEncoder(c.Response())
	for scanner.Scan() {
		ans := entities.Answer{}
		if err := json.NewDecoder(bytes.NewReader(scanner.Bytes())).Decode(&ans); err != nil {
			slog.Error(err.Error())
		}
		if ans.Type == "reasoning-end" {
			ans.Delta = fmt.Sprintf("Thought for %d seconds", int64(time.Since(startThinking).Seconds()))
		}
		if err := enc.Encode(ans); err != nil {
			return err
		}
		c.Response().Flush()
	}

	return nil
}
