import { createServerFn } from "@tanstack/react-start";
import { getRequestHeader } from "@tanstack/react-start/server";

// The original handler owns validation, caller verification, status codes and cleanup.
export const businessRegister = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => input)
  .handler(async ({ data }) => {
    const { handle } = await import("./business-register.server");
    const headers = new Headers();
    const authorization = getRequestHeader("Authorization");
    if (authorization) headers.set("Authorization", authorization);
    const ip = getRequestHeader("x-forwarded-for");
    if (ip) headers.set("x-forwarded-for", ip);
    const form = data instanceof FormData;
    if (!form) headers.set("Content-Type", "application/json");
    const request = new Request("https://dalti.internal/business-register", {
      method: "POST", headers, body: form ? data : JSON.stringify(data ?? {}),
    });
    const response = await handle(request);
    const payload = await response.text();
    return { payload, status: response.status };
  });
