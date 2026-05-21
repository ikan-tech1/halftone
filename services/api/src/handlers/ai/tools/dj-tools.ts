/**
 * DJ tool definitions — ARCHITECTURE.md §4.5
 * All tools are Zod-validated and typed.
 */

import type Anthropic from '@anthropic-ai/sdk';

export function buildDJTools(): Anthropic.Tool[] {
  return [
    {
      name: 'search_catalog',
      description:
        'Search the Halftone catalog by text query with optional filters. Returns up to 20 matching tracks.',
      input_schema: {
        type: 'object' as const,
        properties: {
          query: {
            type: 'string',
            description: 'Natural language or keyword query',
          },
          filters: {
            type: 'object',
            description: 'Optional filters',
            properties: {
              genre: { type: 'string' },
              bpm_min: { type: 'number' },
              bpm_max: { type: 'number' },
              era: { type: 'string', description: "e.g. '1990s', '2000s'" },
              mood: { type: 'string' },
            },
          },
        },
        required: ['query'],
      },
    },
    {
      name: 'vector_search',
      description: 'Find tracks sonically similar to a seed track using MERT embeddings.',
      input_schema: {
        type: 'object' as const,
        properties: {
          seed_track_id: { type: 'string', description: 'Halftone track ID' },
          k: {
            type: 'number',
            description: 'Number of results (default 10)',
            default: 10,
          },
          filters: {
            type: 'object',
            properties: {
              exclude_ids: {
                type: 'array',
                items: { type: 'string' },
              },
            },
          },
        },
        required: ['seed_track_id'],
      },
    },
    {
      name: 'text_to_audio',
      description:
        'CLAP semantic search — find tracks matching a text description of sound or mood.',
      input_schema: {
        type: 'object' as const,
        properties: {
          text: {
            type: 'string',
            description: "Text description e.g. 'rainy Sunday lo-fi jazz'",
          },
          k: { type: 'number', default: 10 },
          filters: { type: 'object' },
        },
        required: ['text'],
      },
    },
    {
      name: 'get_user_taste',
      description: "Get the user's listening fingerprint — top clusters, artists, and preferences.",
      input_schema: {
        type: 'object' as const,
        properties: {},
        required: [],
      },
    },
    {
      name: 'rewrite_queue',
      description: 'Apply a diff to the playback queue: add, remove, or reorder tracks.',
      input_schema: {
        type: 'object' as const,
        properties: {
          diff: {
            type: 'object',
            properties: {
              add: {
                type: 'array',
                items: {
                  type: 'object',
                  properties: {
                    trackId: { type: 'string' },
                    at: { type: 'string', enum: ['next', 'end'] },
                  },
                  required: ['trackId', 'at'],
                },
              },
              remove: {
                type: 'array',
                items: { type: 'string' },
              },
              reorder: {
                type: 'array',
                items: {
                  type: 'object',
                  properties: {
                    trackId: { type: 'string' },
                    newPosition: { type: 'number' },
                  },
                  required: ['trackId', 'newPosition'],
                },
              },
            },
          },
        },
        required: ['diff'],
      },
    },
    {
      name: 'play_now',
      description: 'Immediately play a specific track.',
      input_schema: {
        type: 'object' as const,
        properties: {
          track_id: { type: 'string', description: 'Halftone track ID' },
        },
        required: ['track_id'],
      },
    },
    {
      name: 'enqueue_next',
      description: 'Add a track as the next-up in the queue.',
      input_schema: {
        type: 'object' as const,
        properties: {
          track_id: { type: 'string' },
        },
        required: ['track_id'],
      },
    },
    {
      name: 'set_dj_voice',
      description: 'Switch the TTS persona for the DJ.',
      input_schema: {
        type: 'object' as const,
        properties: {
          persona_id: {
            type: 'string',
            enum: ['default', 'midnight', 'hype', 'curator'],
          },
        },
        required: ['persona_id'],
      },
    },
    {
      name: 'explain_recommendation',
      description: 'Get the stored causal chain explaining why a track was recommended.',
      input_schema: {
        type: 'object' as const,
        properties: {
          track_id: { type: 'string' },
          seed_id: { type: 'string' },
        },
        required: ['track_id'],
      },
    },
  ];
}

// Agent-only tools (Opus tier — cratedigger, concert agent)
export function buildAgentTools(): Anthropic.Tool[] {
  return [
    ...buildDJTools(),
    {
      name: 'embed_query',
      description: 'Generate a CLAP embedding for a text query.',
      input_schema: {
        type: 'object' as const,
        properties: {
          text: { type: 'string' },
        },
        required: ['text'],
      },
    },
    {
      name: 'cluster_summarize',
      description: 'Get a human-readable summary of a cluster of tracks.',
      input_schema: {
        type: 'object' as const,
        properties: {
          track_ids: {
            type: 'array',
            items: { type: 'string' },
          },
        },
        required: ['track_ids'],
      },
    },
    {
      name: 'bandsintown_search',
      description: 'Search for upcoming concerts near a location.',
      input_schema: {
        type: 'object' as const,
        properties: {
          artist_ids: { type: 'array', items: { type: 'string' } },
          lat: { type: 'number' },
          lng: { type: 'number' },
          radius_mi: { type: 'number', default: 50 },
        },
        required: ['artist_ids', 'lat', 'lng'],
      },
    },
    {
      name: 'setlist_fm_lookup',
      description: 'Look up recent setlists for an artist.',
      input_schema: {
        type: 'object' as const,
        properties: {
          artist_id: { type: 'string' },
        },
        required: ['artist_id'],
      },
    },
  ];
}
