---
title:  Hello World
layout: guide
---

We'll build an HTTP/1 server that replies with `Hello, World!`.

Follow [Setup](../../init/setup/) to prepare your project, then add
these imports to `src/main.rs`.

```rust
# extern crate tokio;
# extern crate hyper;
# extern crate http_body_util;
# extern crate hyper_util;
use std::convert::Infallible;
use std::net::SocketAddr;

use http_body_util::Full;
use hyper::body::Bytes;
use hyper::server::conn::http1;
use hyper::service::service_fn;
use hyper::{Request, Response};
use hyper_util::rt::TokioIo;
use tokio::net::TcpListener;
# fn main() {}
```

## Creating a Service

A [`Service`][service] lets us define how our server will respond to 
incoming requests. It represents an async function that takes a 
[`Request`][request] and returns a `Future`. When the processing of this
future is complete, it will resolve to a [`Response`][response] or an error.

Hyper provides a utility for creating a `Service` from a function that should 
serve most use cases: [`service_fn`][service_fn]. We will use this to create 
a service from our `hello` function below when we're ready to start our 
server.

```rust
# extern crate hyper;
# extern crate http_body_util;
# use std::convert::Infallible;
# use http_body_util::Full;
# use hyper::body::Bytes;
# use hyper::{Request, Response};
# fn main() {}
async fn hello(_: Request<hyper::body::Incoming>) -> Result<Response<Full<Bytes>>, Infallible> {
    Ok(Response::new(Full::new(Bytes::from("Hello, World!"))))
}
```

Using this function as a service, we tell our server to respond to all requests 
with a default `200 OK` status. The response `Body` will contain our friendly
greeting as a single chunk of bytes, and the `Content-Length` header will be 
set automatically.

## Starting the Server

Start `main` by binding a TCP listener to `127.0.0.1:3000`. The
`#[tokio::main]` attribute starts the Tokio runtime so we can use
`.await` in `main`.

```rust
# extern crate tokio;
# mod no_run {
# use std::net::SocketAddr;
# use tokio::net::TcpListener;
#[tokio::main]
async fn main() -> Result<(), Box<dyn std::error::Error + Send + Sync>> {
    let addr = SocketAddr::from(([127, 0, 0, 1], 3000));
    let listener = TcpListener::bind(addr).await?;
#     Ok(())
}
# }
# fn main() {}
```

Next, add a loop inside `main`. Each call to `accept` waits for a new
connection and returns a TCP stream and the client's address. We can
ignore the address and wrap the stream in `TokioIo` so Hyper can read
from it and write to it.

```rust
# extern crate tokio;
# mod no_run {
# use std::net::SocketAddr;
# use tokio::net::TcpListener;
# extern crate hyper_util;
# use hyper_util::rt::TokioIo;
# #[tokio::main]
# async fn main() -> Result<(), Box<dyn std::error::Error + Send + Sync>> {
#     let addr = SocketAddr::from(([127, 0, 0, 1], 3000));
#     let listener = TcpListener::bind(addr).await?;
loop {
    let (stream, _) = listener.accept().await?;
    let io = TokioIo::new(stream);
}
# }
# }
# fn main() {}
```

Inside the loop, spawn a task for each connection. This lets the loop
accept the next connection while Hyper serves requests on this one.

`serve_connection` handles HTTP/1 on the stream. We pass it
`service_fn(hello)` so it calls `hello` for each request on that
connection.

```rust
# extern crate tokio;
# extern crate hyper;
# extern crate http_body_util;
# extern crate hyper_util;
# mod no_run {
# use std::convert::Infallible;
# use std::net::SocketAddr;
# use http_body_util::Full;
# use hyper::body::Bytes;
# use hyper::server::conn::http1;
# use hyper::service::service_fn;
# use hyper::{Request, Response};
# use hyper_util::rt::TokioIo;
# use tokio::net::TcpListener;
# async fn hello(
#     _: Request<hyper::body::Incoming>,
# ) -> Result<Response<Full<Bytes>>, Infallible> {
#     Ok(Response::new(Full::new(Bytes::from("Hello, World!"))))
# }
# #[tokio::main]
# async fn main() -> Result<(), Box<dyn std::error::Error + Send + Sync>> {
#     let addr = SocketAddr::from(([127, 0, 0, 1], 3000));
#     let listener = TcpListener::bind(addr).await?;
#     loop {
#         let (stream, _) = listener.accept().await?;
#         let io = TokioIo::new(stream);
tokio::task::spawn(async move {
    if let Err(err) = http1::Builder::new()
        .serve_connection(io, service_fn(hello))
        .await
    {
        eprintln!("Error serving connection: {:?}", err);
    }
});
#     }
# }
# }
# fn main() {}
```

The [complete server][example] listens on `127.0.0.1:3000` and responds
to every request with `Hello, World!`.

## Next steps

Build an [echo server](../echo/) that sends the body of a `POST`
request back to the client.

## Learn more

- [Implement `Service` directly][impl service] instead of using `service_fn`.
- See how the [HTTP/2 server example][example_http2] uses an [executor][runtime] to run tasks.
- [Shut down gracefully](../graceful-shutdown/) so requests in progress can finish.

[service]: {{ site.hyper_docs_url }}/hyper/service/trait.Service.html
[service_fn]: {{ site.hyper_docs_url }}/hyper/service/fn.service_fn.html
[request]: {{ site.hyper_docs_url }}/hyper/struct.Request.html
[response]: {{ site.hyper_docs_url }}/hyper/struct.Response.html
[parts]: {{ site.http_docs_url }}/http/response/struct.Parts.html
[example]: {{ site.examples_url }}/hello.rs
[example_http2]: {{ site.examples_url }}/hello-http2.rs
[runtime]: ../../init/runtime/
[impl service]: {{ site.examples_url }}/service_struct_impl.rs
