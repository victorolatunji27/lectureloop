import { SearchClient, AzureKeyCredential } from "@azure/search-documents";
import { DefaultAzureCredential } from "@azure/identity";
import { AZURE_SEARCH_INDEX_NAME } from "@/lib/constants";
import type { TranscriptChunk } from "@/lib/types";

export interface IndexedChunk extends TranscriptChunk {
  id: string;
  videoId: string;
  embedding?: number[];
}

let client: SearchClient<IndexedChunk> | null = null;

export function getSearchClient(): SearchClient<IndexedChunk> {
  if (client) return client;

  const endpoint = process.env.AZURE_SEARCH_ENDPOINT;
  if (!endpoint) {
    throw new Error("AZURE_SEARCH_ENDPOINT is not set");
  }

  const apiKey = process.env.AZURE_SEARCH_API_KEY;
  client = apiKey
    ? new SearchClient<IndexedChunk>(
        endpoint,
        AZURE_SEARCH_INDEX_NAME,
        new AzureKeyCredential(apiKey),
      )
    : new SearchClient<IndexedChunk>(
        endpoint,
        AZURE_SEARCH_INDEX_NAME,
        new DefaultAzureCredential(),
      );

  return client;
}
