import { GraphQLClient } from "@refinedev/nestjs-query";

export const API_URL = "https://api.crm.refine.dev";

export const client = new GraphQLClient(API_URL, {
  fetch: async (url: string, options: RequestInit) => {
    try {
      return await fetchWrapper(url, options);
    } catch (error) {
      return Promise.reject(error);
    }
  },
});
