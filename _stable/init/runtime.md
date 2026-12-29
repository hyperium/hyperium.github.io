---
title: Runtime
layout: guide
permalink: /guides/1/init/runtime/
---

## `hyper-util` with Tokio

Using Tokio? [`hyper-util`][tokio] already has what you need. Wrap your
TCP stream in `TokioIo`, and if a builder asks for an executor or a timer,
use `TokioExecutor` or `TokioTimer`.

## `hyper::rt` with any runtime

Why does hyper have its own runtime traits? So you can use hyper
with any async runtime.

For example, to serve an HTTP/1 connection, hyper needs to be able to
read from and write to a stream. Tokio's `TcpStream` implements `AsyncRead` and
`AsyncWrite`, but another runtime might have its own I/O traits.

So hyper defines its own [`Read` and `Write` traits][rt]. That's
where `TokioIo` comes in. It implements those traits for you by calling
the corresponding methods on the Tokio stream.

What about spawning tasks? For HTTP/1, you can run the connection
future yourself. With HTTP/2, hyper also needs to spawn tasks to handle
individual streams. You tell hyper how to spawn them by passing an
`Executor` to the HTTP/2 builder. You still run the connection future.

You can mix and match these pieces. Say you've written your own
transport. You can implement `Read` and `Write` for it and still use
Tokio to spawn tasks and handle timeouts.

[tokio]: https://docs.rs/hyper-util/latest/hyper_util/rt/tokio/
[rt]: {{ site.hyper_docs_url }}/hyper/rt/
