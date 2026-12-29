---
title: Server Middleware
layout: guide
---

Middleware wraps a service so you can run code before or after a request
handler. Let's log the method and path of each request to the
[Hello World server](../hello-world/) without changing `hello`.

## Log requests with hyper

In Hello World, `service_fn(hello)` turns our handler into a service.
Instead, give `service_fn` a closure that logs each request before passing
it to `hello`. Add this inside `tokio::task::spawn`, just before the
`if let Err(err)` block.

```rust
# extern crate hyper;
# extern crate http_body_util;
# use hyper::{Request, Response, body::{Bytes, Incoming}, server::conn::http1, service::service_fn};
# use http_body_util::Full;
# async fn hello(_: Request<Incoming>) -> Result<Response<Full<Bytes>>, std::convert::Infallible> {
#     Ok(Response::new(Full::new(Bytes::from("Hello, World!"))))
# }
# async fn serve(io: impl hyper::rt::Read + hyper::rt::Write + Unpin) -> Result<(), hyper::Error> {
let service = service_fn(|req: Request<hyper::body::Incoming>| {
    println!("{} {}", req.method(), req.uri().path());
    hello(req)
});
# http1::Builder::new().serve_connection(io, service).await
# }
# fn main() {}
```

Change `.serve_connection(io, service_fn(hello))` to
`.serve_connection(io, service)`.

Run the server and try `curl http://127.0.0.1:3000/about`. The server
prints `GET /about` and the client still receives `Hello, World!`.

## Using Tower middleware

If you're already using Tower, build your service with `tower::service_fn`
and wrap it in [`TowerToHyperService`][adapter]. This adapter lets hyper
call a Tower service.

Add Tower to `[dependencies]` in `Cargo.toml`. The `hyper-util` features
from [Setup](../../init/setup/) already include the adapter.

```toml
tower = { version = "0.4", features = ["util"] }
```

Replace the `let service = service_fn(...)` block above with the following.
Here, `map_request` logs the request and returns it unchanged.

```rust
# extern crate hyper;
# extern crate hyper_util;
# extern crate http_body_util;
# extern crate tower;
# use hyper::{Request, Response, body::{Bytes, Incoming}, server::conn::http1};
# use http_body_util::Full;
# async fn hello(_: Request<Incoming>) -> Result<Response<Full<Bytes>>, std::convert::Infallible> {
#     Ok(Response::new(Full::new(Bytes::from("Hello, World!"))))
# }
# async fn serve(io: impl hyper::rt::Read + hyper::rt::Write + Unpin) -> Result<(), hyper::Error> {
use hyper_util::service::TowerToHyperService;
use tower::ServiceBuilder;

let service = ServiceBuilder::new()
    .map_request(|req: Request<hyper::body::Incoming>| {
        println!("{} {}", req.method(), req.uri().path());
        req
    })
    .service(tower::service_fn(hello));

let service = TowerToHyperService::new(service);
# http1::Builder::new().serve_connection(io, service).await
# }
# fn main() {}
```

The call to `serve_connection(io, service)` stays the same.

[adapter]: {{ site.hyper_util_url }}/latest/hyper_util/service/struct.TowerToHyperService.html
