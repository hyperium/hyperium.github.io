---
title: Sending Data
layout: guide
---

In [Getting a Resource](../basic/), we sent a `GET` request with an empty
body. Let's change that client to send JSON in a `POST` request.

Change the URL from `http://httpbin.org/ip` to `http://httpbin.org/post`.
This endpoint sends back the data it receives. The code that opens the
connection and spawns the connection task stays the same.

## Creating the request body

Replace the `http_body_util::Empty` import with `http_body_util::Full`.
When we have all the data up front, [`Full`][full] lets us send it in
a single data frame.

Before building the request, wrap the JSON in `Bytes` and pass it to `Full`.

```rust
# extern crate http_body_util;
# extern crate hyper;
# use http_body_util::Full;
# use hyper::body::Bytes;
let body = Full::new(Bytes::from(r#"{"message":"hello"}"#));
```

## Building a POST request

Replace the `Request::builder()` block with the following. [`Request::post`][post]
sets the method to `POST` and takes the request path as its argument.
The `Content-Type` header tells the server to interpret the body as JSON.

```rust
# extern crate http_body_util;
# extern crate hyper;
# use http_body_util::Full;
# use hyper::{body::Bytes, Request};
# fn main() -> Result<(), Box<dyn std::error::Error>> {
# let url = "http://httpbin.org/post".parse::<hyper::Uri>()?;
# let authority = url.authority().unwrap().clone();
# let body = Full::new(Bytes::from(r#"{"message":"hello"}"#));
let req = Request::post(url.path())
    .header(hyper::header::HOST, authority.as_str())
    .header(hyper::header::CONTENT_TYPE, "application/json")
    .body(body)?;
# assert_eq!(req.method(), hyper::Method::POST);
# assert_eq!(req.uri(), "/post");
# Ok(())
# }
```

Send the request with `sender.send_request(req).await?` and read the
[response body](../basic/#response-bodies) as before. Look for
`{"message":"hello"}` in the `json` field of the response.

## Sending other data

The same `Full<Bytes>` body works for text and binary data. For example,
to send plain text, use `Bytes::from("hello")` and set `Content-Type` to
`text/plain`. For binary data, pass a `Vec<u8>` to `Bytes::from` and use
`application/octet-stream`.

## Next steps

So far we've opened TCP connections ourselves. Next, see how
[connectors and connection pools](../connectors/) can open and reuse
connections for us.

## Learn more

- Build an [echo server](../../server/echo/) and point the client at
  `http://127.0.0.1:3000/echo`. The response body should match the bytes you sent.
- See how [`Full`][full] implements the [`Body`][body] trait.
- For data that arrives over time, use [`StreamBody`][stream] to send a stream of frames.

[full]: {{ site.http_body_util_url }}/http_body_util/struct.Full.html
[body]: {{ site.hyper_docs_url }}/hyper/body/trait.Body.html
[stream]: {{ site.http_body_util_url }}/http_body_util/struct.StreamBody.html
[post]: {{ site.http_docs_url }}/http/request/struct.Request.html#method.post
