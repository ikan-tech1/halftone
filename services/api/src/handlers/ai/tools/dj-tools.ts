/**
 * DJ tool definitions — ARCHITECTURE.md §4.5
 *
 * Tools are in OpenAI/OpenRouter function-calling format:
 *   { type: "function", function: { name, description, parameters } }
 *
 * This format is supported by all OpenRouter models including Owl Alpha.
 */

import type { OpenRouterTool } from '../router';

export function buildDJTools(): OpenRouterTool[] {
  return [
    {
      type: 'function',
      function: {
        name: 'search_catalog',
        description:
          'Search the Halftone catalog by text query with optional filters. Returns up to 20 matching tracks.',
        parameters: {
          type: 'object',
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
    },
    {
      type: 'function',
      function: {
        name: 'vector_search',
        description: 'Find tracks sonically similar to a seed track using MERT embeddings.',
        parameters: {
          type: 'object',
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
    },
    {
      type: 'function',
      function: {
        name: 'text_to_audio',
        description:
          'CLAP semantic search — find tracks matching a text description of sound or mood.',
        parameters: {
          type: 'object',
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
    },
    {
      type: 'function',
      function: {
        name: 'get_user_taste',
        description:
          "Get the user's listening fingerprint — top clusters, artists, and preferences.",
        parameters: {
          type: 'object',
          properties: {},
          required: [],
        },
      },
    },
    {
      type: 'function',
      function: {
        name: 'rewrite_queue',
        description:
          'Rewrite the playback queue. Two modes:\n' +
          '  a) Pass a `diff` (add/remove/reorder) for fine-grained control.\n' +
          '  b) Pass a `filter` (e.g. "fewer male vocals", "more 90s") + ' +
          '`action` ("replace" | "after-current") to apply a high-level rule.\n' +
          'When `filter` is set the server resolves it against the queue + ' +
          'catalog and emits the corresponding diff itself.',
        parameters: {
          type: 'object',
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
            filter: {
              type: 'string',
              description:
                "Natural-language steering filter, e.g. 'fewer male vocals', " +
                "'more 90s', 'drop the slow ones'",
            },
            action: {
              type: 'string',
              enum: ['replace', 'after-current'],
              description:
                "How to apply the filter — 'replace' rewrites everything after " +
                "the current track; 'after-current' inserts the filtered set " +
                'next without dropping what was queued.',
            },
          },
        },
      },
    },
    {
      type: 'function',
      function: {
        name: 'add_to_queue',
        description:
          'Append specific tracks to the queue. Use when the user picks tracks ' +
          'by name or after a search tool resolved candidate IDs.',
        parameters: {
          type: 'object',
          properties: {
            trackIds: {
              type: 'array',
              items: { type: 'string' },
              description: 'Halftone track IDs to enqueue in order',
              minItems: 1,
              maxItems: 50,
            },
            position: {
              type: 'string',
              enum: ['next', 'end'],
              default: 'end',
            },
          },
          required: ['trackIds'],
        },
      },
    },
    {
      type: 'function',
      function: {
        name: 'take_me_somewhere',
        description:
          'Generate a 10-step sonic path from the current track to a destination. ' +
          'Plans BPM, energy, and mood transitions. Returns waypoint track IDs ' +
          'the client renders as a Sonic Adventure preview.',
        parameters: {
          type: 'object',
          properties: {
            destination: {
              type: 'string',
              description: 'Destination track ID (Halftone catalog UUID)',
            },
            startTrackId: {
              type: 'string',
              description: 'Starting track ID. Optional — defaults to the current playhead.',
            },
            steps: {
              type: 'number',
              default: 10,
              minimum: 5,
              maximum: 20,
            },
          },
          required: ['destination'],
        },
      },
    },
    {
      type: 'function',
      function: {
        name: 'play_now',
        description: 'Immediately play a specific track.',
        parameters: {
          type: 'object',
          properties: {
            track_id: { type: 'string', description: 'Halftone track ID' },
          },
          required: ['track_id'],
        },
      },
    },
    {
      type: 'function',
      function: {
        name: 'enqueue_next',
        description: 'Add a track as the next-up in the queue.',
        parameters: {
          type: 'object',
          properties: {
            track_id: { type: 'string' },
          },
          required: ['track_id'],
        },
      },
    },
    {
      type: 'function',
      function: {
        name: 'set_dj_voice',
        description: 'Switch the TTS persona for the DJ.',
        parameters: {
          type: 'object',
          properties: {
            persona_id: {
              type: 'string',
              enum: ['default', 'midnight', 'hype', 'curator'],
            },
          },
          required: ['persona_id'],
        },
      },
    },
    {
      type: 'function',
      function: {
        name: 'explain_recommendation',
        description: 'Get the stored causal chain explaining why a track was recommended.',
        parameters: {
          type: 'object',
          properties: {
            track_id: { type: 'string' },
            seed_id: { type: 'string' },
          },
          required: ['track_id'],
        },
      },
    },
  ];
}

// Agent-only tools (agent tier — cratedigger, concert agent)
export function buildAgentTools(): OpenRouterTool[] {
  return [
    ...buildDJTools(),
    {
      type: 'function',
      function: {
        name: 'embed_query',
        description: 'Generate a CLAP embedding for a text query.',
        parameters: {
          type: 'object',
          properties: {
            text: { type: 'string' },
          },
          required: ['text'],
        },
      },
    },
    {
      type: 'function',
      function: {
        name: 'cluster_summarize',
        description: 'Get a human-readable summary of a cluster of tracks.',
        parameters: {
          type: 'object',
          properties: {
            track_ids: {
              type: 'array',
              items: { type: 'string' },
            },
          },
          required: ['track_ids'],
        },
      },
    },
    {
      type: 'function',
      function: {
        name: 'bandsintown_search',
        description: 'Search for upcoming concerts near a location.',
        parameters: {
          type: 'object',
          properties: {
            artist_ids: { type: 'array', items: { type: 'string' } },
            lat: { type: 'number' },
            lng: { type: 'number' },
            radius_mi: { type: 'number', default: 50 },
          },
          required: ['artist_ids', 'lat', 'lng'],
        },
      },
    },
    {
      type: 'function',
      function: {
        name: 'setlist_fm_lookup',
        description: 'Look up recent setlists for an artist.',
        parameters: {
          type: 'object',
          properties: {
            artist_id: { type: 'string' },
          },
          required: ['artist_id'],
        },
      },
    },
  ];
}
