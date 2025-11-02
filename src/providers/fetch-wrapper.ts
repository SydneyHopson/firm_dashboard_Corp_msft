// providers/fetch-wrapper.ts
import type { GraphQLFormattedError } from "graphql";

export type ErrorType = {
  message: string;
  statusCode: string | number;
};

type ErrorWithExtensions = GraphQLFormattedError & {
  extensions?: { code?: string | number };
};

export const customFetch = async (url: string, options: RequestInit) => {
  const accessToken = localStorage.getItem("accessToken");
  const headers = (options.headers as Record<string, string>) || {};

  return await fetch(url, {
    ...options,
    headers: {
      ...headers,
      Authorization:
        headers?.Authorization || (accessToken ? `Bearer ${accessToken}` : ""),
      "Content-Type": "application/json",
      "apollo-require-preflight": "true",
    },
  });
};

export const getGraphQLErrors = (
  body: Record<"errors", GraphQLFormattedError[] | undefined>
): ErrorType | null => {
  if (!body) {
    return {
      message: "Unknown error",
      statusCode: "INTERNAL_SERVER_ERROR",
    };
  }

  if ("errors" in body && Array.isArray(body.errors)) {
    const errors = body.errors as ErrorWithExtensions[];

    const messages = errors.map((e) => e?.message ?? "").join("") || "";
    const code = errors[0]?.extensions?.code ?? 500;

    return {
      message: messages || JSON.stringify(errors),
      statusCode: code,
    };
  }

  return null;
};

export const fetchWrapper = async (url: string, options: RequestInit) => {
  const response = await customFetch(url, options);

  // Safely clone & try to parse JSON. If not JSON, fall back to empty object.
  const responseClone = response.clone();
  let body: unknown = {};
  try {
    body = await responseClone.json();
  } catch {
    body = {};
  }

  // Check and use the error (prevents ESLint unused-var warning)
  const error = getGraphQLErrors(
    body as Record<"errors", GraphQLFormattedError[] | undefined>
  );
  if (error) {
    // Best option for now: log so you can see issues without breaking Refine's flow.
    // Later, we can surface this via Refine notifications or throw conditionally.
    // eslint-disable-next-line no-console
    console.error("GraphQL Error:", error);
  }

  return response;
};
