import type { GraphQLFormattedError } from "graphql";

type ErrorType = {
    message: string;
    statusCode: string | number;
};

const customFetch = async (url: string, options: RequestInit) => {
    const accessToken = localStorage.getItem("accessToken");
    const headers = options.headers as Record<string, string>;

    return await fetch(url, {
        ...options,
        headers: {
            ...headers,
            Authorization: headers?.Authorization || `Bearer ${accessToken}`,
            "Content-Type": "application/json",
            "apollo-require-preflight": "true",
        },
    });
};

const getGraphQLErrors = (
    body: Record<"errors", GraphQLFormattedError[] | undefined>
): ErrorType | null => {
    if (!body) {
        return {
            message: "Unknown error",
            statusCode: "INTERNAL_SERVER_ERROR",
        };
    }

    if ("errors" in body && Array.isArray(body.errors)) {
        const errors = body.errors;

        const messages = errors.map((error) => error?.message ?? "").join("");
        const firstError = errors[0] as GraphQLFormattedError & {
            extensions?: { code?: string | number };
        };

        const code = firstError?.extensions?.code ?? 500;

        return {
            message: messages || JSON.stringify(errors),
            statusCode: code,
        };
    }

    return null;
};

const fetchWrapper = async (url: string, options: RequestInit) => {
    const response = await customFetch(url, options);
    const responseClone = response.clone();

    let body: unknown;
    try {
        body = await responseClone.json();
    } catch {
        body = {};
    }

    const error = getGraphQLErrors(body as Record<"errors", GraphQLFormattedError[] | undefined>);

    if (error) {
        // Optionally, you can handle the error (log, toast, etc.)
        console.error("GraphQL Error:", error);
    }

    return response;
};
