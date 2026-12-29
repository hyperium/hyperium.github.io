---
title: Setup
layout: guide
permalink: /guides/1/init/setup/
---

The client and server examples use the same dependencies. If you're
starting a new Rust project, create one with Cargo.

```sh
cargo new hello-hyper
cd hello-hyper
```

## Dependencies

Add these lines to the `[dependencies]` section of `Cargo.toml`.

```toml
hyper = { version = "1", features = ["full"] }
tokio = { version = "1", features = ["full"] }
http-body-util = "0.1"
hyper-util = { version = "0.1", features = ["full"] }
```

We'll use `hyper` for HTTP and `tokio` to run async code. `hyper-util`
adapts Tokio's TCP streams for hyper, and `http-body-util` helps us
create and read request and response bodies.

Enabling `full` lets you follow both guides without changing `Cargo.toml`.
In your own project, you can enable just the features you need.

## Next steps

- [Send a GET request](../../client/basic/)
- [Write a Hello World server](../../server/hello-world/)

## Learn more

- New to async Rust? Start with the [Tokio tutorial](https://tokio.rs/tokio/tutorial).
- Using a different runtime? See [Runtime](../runtime/).
