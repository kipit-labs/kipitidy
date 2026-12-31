package demo

import (
	"bytes"
	"context"
	"net/http"
	"net/http/cookiejar"
	"net/http/httptest"
	"net/url"
	"syscall/js"
)

// As is the header naming whose browser a request is from, none for the visitor's: made-up people each have one, with
// its cookies.
const As = "Demo-As"

// Serve hands the page what answers its requests with h, then own, the app's own functions, and never returns.
func Serve(ctx context.Context, h http.Handler, own ...js.Func) {
	// The browser keeps no cookie of an answer made by a page.
	jars := map[string]http.CookieJar{}
	given := []any{Promise(func(args []js.Value) (any, error) { return answer(ctx, h, jars, args) })}
	for _, f := range own {
		given = append(given, f)
	}
	js.Global().Call("kipitReady", given...)
	select {}
}

// Promise is do as a JavaScript function, which gives a promise of its result: do may wait.
func Promise(do func(args []js.Value) (any, error)) js.Func {
	return js.FuncOf(func(_ js.Value, args []js.Value) any {
		var start js.Func
		start = js.FuncOf(func(_ js.Value, settle []js.Value) any {
			go func() {
				defer start.Release()
				res, err := do(args)
				if err != nil {
					settle[1].Invoke(err.Error())
					return
				}
				settle[0].Invoke(res)
			}()
			return nil
		})
		return js.Global().Get("Promise").New(start)
	})
}

// answer is h's to handle(method, url, headers, body), as {status, headers, body}.
func answer(ctx context.Context, h http.Handler, jars map[string]http.CookieJar, args []js.Value) (any, error) {
	u, err := url.Parse(args[1].String())
	if err != nil {
		return nil, err
	}
	body := make([]byte, args[3].Length())
	js.CopyBytesToGo(body, args[3])
	req := httptest.NewRequestWithContext(ctx, args[0].String(), u.String(), bytes.NewReader(body))
	for i := range args[2].Length() {
		req.Header.Add(args[2].Index(i).Index(0).String(), args[2].Index(i).Index(1).String())
	}
	req.Header.Set("Origin", u.Scheme+"://"+u.Host)
	jar := jars[req.Header.Get(As)]
	if jar == nil {
		if jar, err = cookiejar.New(nil); err != nil {
			return nil, err
		}
		jars[req.Header.Get(As)] = jar
	}
	for _, c := range jar.Cookies(u) {
		req.AddCookie(c)
	}
	rec := &recorder{ResponseRecorder: httptest.NewRecorder(), parts: js.Global().Get("Array").New()}
	h.ServeHTTP(rec, req)
	res := rec.Result()
	defer res.Body.Close()
	jar.SetCookies(u, res.Cookies())
	res.Header.Del("Set-Cookie")

	headers := []any{}
	for k, vs := range res.Header {
		for _, v := range vs {
			headers = append(headers, []any{k, v})
		}
	}
	return map[string]any{"status": res.StatusCode, "headers": headers, "body": rec.body()}, nil
}

// recorder keeps the body in the page's memory as it is written: Go's own never shrinks, and a file is sent whole.
type recorder struct {
	*httptest.ResponseRecorder
	parts js.Value // an array of Uint8Array
	size  int
}

func (r *recorder) Write(b []byte) (int, error) {
	r.WriteHeader(http.StatusOK) // the first one counts
	part := js.Global().Get("Uint8Array").New(len(b))
	js.CopyBytesToJS(part, b)
	r.parts.Call("push", part)
	r.size += len(b)
	return len(b), nil
}

func (r *recorder) WriteString(s string) (int, error) { return r.Write([]byte(s)) }

// large is the size from which a body is a Blob, which goes from the server to the page without a copy.
const large = 1 << 20

func (r *recorder) body() js.Value {
	if r.size >= large {
		return js.Global().Get("Blob").New(r.parts)
	}
	whole := js.Global().Get("Uint8Array").New(r.size)
	at := 0
	for i := range r.parts.Length() {
		whole.Call("set", r.parts.Index(i), at)
		at += r.parts.Index(i).Length()
	}
	return whole
}
