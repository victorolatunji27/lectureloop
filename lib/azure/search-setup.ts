import type { SearchIndex } from "@azure/search-documents";
import { getIndexClient } from "@/lib/azure/clients";
import { AZURE_SEARCH_INDEX_NAME } from "@/lib/constants";

const VECTOR_PROFILE = "lecture-vector-profile";
const HNSW_CONFIG = "lecture-hnsw";
export const SEMANTIC_CONFIG = "lecture-semantic";

function embeddingDimensions(): number {
  const deployment = process.env.AZURE_OPENAI_EMBEDDING_DEPLOYMENT ?? "";
  return deployment.toLowerCase().includes("3-large") ? 3072 : 1536;
}

function buildIndex(): SearchIndex {
  return {
    name: AZURE_SEARCH_INDEX_NAME,
    fields: [
      {
        name: "id",
        type: "Edm.String",
        key: true,
        filterable: true,
      },
      {
        name: "videoId",
        type: "Edm.String",
        filterable: true,
      },
      {
        name: "chunkIndex",
        type: "Edm.Int32",
        filterable: true,
        sortable: true,
      },
      {
        name: "text",
        type: "Edm.String",
        searchable: true,
      },
      {
        name: "startTime",
        type: "Edm.Double",
        filterable: true,
        sortable: true,
      },
      {
        name: "endTime",
        type: "Edm.Double",
        filterable: true,
        sortable: true,
      },
      {
        name: "embedding",
        type: "Collection(Edm.Single)",
        searchable: true,
        vectorSearchDimensions: embeddingDimensions(),
        vectorSearchProfileName: VECTOR_PROFILE,
      },
    ],
    vectorSearch: {
      algorithms: [
        {
          name: HNSW_CONFIG,
          kind: "hnsw",
          parameters: {
            m: 4,
            efConstruction: 400,
            efSearch: 500,
            metric: "cosine",
          },
        },
      ],
      profiles: [
        {
          name: VECTOR_PROFILE,
          algorithmConfigurationName: HNSW_CONFIG,
        },
      ],
    },
    semanticSearch: {
      configurations: [
        {
          name: SEMANTIC_CONFIG,
          prioritizedFields: {
            contentFields: [{ name: "text" }],
          },
        },
      ],
    },
  };
}

let ensurePromise: Promise<void> | null = null;

export function ensureSearchIndex(): Promise<void> {
  if (ensurePromise) return ensurePromise;
  ensurePromise = (async () => {
    const client = getIndexClient();
    try {
      await client.getIndex(AZURE_SEARCH_INDEX_NAME);
      return;
    } catch (err: unknown) {
      const e = err as { statusCode?: number; code?: string };
      if (e?.statusCode !== 404) throw err;
    }
    await client.createIndex(buildIndex());
  })().catch((err) => {
    ensurePromise = null;
    throw err;
  });
  return ensurePromise;
}
