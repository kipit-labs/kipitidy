package demo

import (
	"errors"
	"io"
	"net/http"
	"strings"
	"syscall/js"
	"testing"
)

// wait is what a promise gives, or its error.
func wait(p js.Value) (js.Value, error) {
	type result struct {
		v   js.Value
		err error
	}
	done := make(chan result, 1)
	ok := js.FuncOf(func(_ js.Value, args []js.Value) any { done <- result{v: args[0]}; return nil })
	no := js.FuncOf(func(_ js.Value, args []js.Value) any { done <- result{err: errors.New(args[0].String())}; return nil })
	defer ok.Release()
	defer no.Release()
	p.Call("then", ok, no)
	r := <-done
	return r.v, r.err
}

// served is what Serve hands the page.
func served(t *testing.T, h http.Handler, own ...js.Func) []js.Value {
	t.Helper()
	given := make(chan []js.Value, 1)
	ready := js.FuncOf(func(_ js.Value, args []js.Value) any { given <- args; return nil })
	t.Cleanup(ready.Release)
	js.Global().Set("kipitReady", ready)
	go Serve(t.Context(), h, own...)
	return <-given
}

func ask(t *testing.T, handle js.Value, method, path, body string, headers ...any) js.Value {
	t.Helper()
	in := js.Global().Get("Uint8Array").New(len(body))
	js.CopyBytesToJS(in, []byte(body))
	res, err := wait(handle.Invoke(method, "https://demo.example"+path, js.ValueOf(headers), in))
	if err != nil {
		t.Fatal(err)
	}
	return res
}

func text(body js.Value) string {
	b := make([]byte, body.Length())
	js.CopyBytesToGo(b, body)
	return string(b)
}

func TestServe(t *testing.T) {
	mux := http.NewServeMux()
	mux.HandleFunc("POST /api/echo", func(w http.ResponseWriter, r *http.Request) {
		b, _ := io.ReadAll(r.Body)
		w.Header().Set("X-Origin", r.Header.Get("Origin"))
		w.WriteHeader(http.StatusCreated)
		_, _ = io.WriteString(w, r.URL.Query().Get("q")+" ")
		_, _ = w.Write(b)
	})
	mux.HandleFunc("GET /api/in", func(w http.ResponseWriter, r *http.Request) {
		http.SetCookie(w, &http.Cookie{Name: "who", Value: r.Header.Get("X-Name"), Path: "/", HttpOnly: true, Secure: true})
	})
	mux.HandleFunc("GET /api/who", func(w http.ResponseWriter, r *http.Request) {
		if c, err := r.Cookie("who"); err == nil {
			_, _ = io.WriteString(w, c.Value)
		}
	})
	mux.HandleFunc("GET /api/file", func(w http.ResponseWriter, _ *http.Request) {
		for range 3 {
			_, _ = io.WriteString(w, strings.Repeat("a", large/2))
		}
	})
	own := Promise(func(args []js.Value) (any, error) {
		if args[0].Int() == 0 {
			return nil, errors.New("no")
		}
		return args[0].Int() * 2, nil
	})
	given := served(t, mux, own)
	handle := given[0]

	res := ask(t, handle, "POST", "/api/echo?q=hi", "you")
	if res.Get("status").Int() != http.StatusCreated || text(res.Get("body")) != "hi you" {
		t.Errorf("echo: %d %q", res.Get("status").Int(), text(res.Get("body")))
	}
	origin := ""
	for i := range res.Get("headers").Length() {
		if h := res.Get("headers").Index(i); h.Index(0).String() == "X-Origin" {
			origin = h.Index(1).String()
		}
	}
	if origin != "https://demo.example" {
		t.Errorf("origin: %q", origin)
	}

	// Each browser keeps its own cookies, and the page sees none.
	in := ask(t, handle, "GET", "/api/in", "", []any{"X-Name", "visitor"})
	for i := range in.Get("headers").Length() {
		if in.Get("headers").Index(i).Index(0).String() == "Set-Cookie" {
			t.Error("the page is given a cookie")
		}
	}
	ask(t, handle, "GET", "/api/in", "", []any{"X-Name", "ann"}, []any{As, "ann"})
	if who := text(ask(t, handle, "GET", "/api/who", "").Get("body")); who != "visitor" {
		t.Errorf("the visitor is %q", who)
	}
	if who := text(ask(t, handle, "GET", "/api/who", "", []any{As, "ann"}).Get("body")); who != "ann" {
		t.Errorf("ann is %q", who)
	}
	if who := text(ask(t, handle, "GET", "/api/who", "", []any{As, "bob"}).Get("body")); who != "" {
		t.Errorf("bob is %q", who)
	}

	file := ask(t, handle, "GET", "/api/file", "").Get("body")
	if !file.InstanceOf(js.Global().Get("Blob")) || file.Get("size").Int() != 3*large/2 {
		t.Errorf("a large body is %v", file)
	}

	if v, err := wait(given[1].Invoke(4)); err != nil || v.Int() != 8 {
		t.Errorf("own: %v %v", v, err)
	}
	if _, err := wait(given[1].Invoke(0)); err == nil || err.Error() != "no" {
		t.Errorf("own's error: %v", err)
	}
}
