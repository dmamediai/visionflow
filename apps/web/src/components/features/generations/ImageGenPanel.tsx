'use client';

import { useState } from 'react';
import { GenerationType, ImageGenerationInput } from '@visionflow/shared-types';

interface ImageGenPanelProps {
  projectId: string;
  onGenerationQueued?: (generationId: string, creditsUsed: number) => void;
  availableProviders: string[];
  availableModels: Record<string, string[]>;
}

export function ImageGenPanel({
  projectId,
  onGenerationQueued,
  availableProviders,
  availableModels,
}: ImageGenPanelProps) {
  const [prompt, setPrompt] = useState('');
  const [provider, setProvider] = useState(availableProviders[0] || 'openai');
  const [model, setModel] = useState(availableModels[provider]?.[0] || '');
  const [width, setWidth] = useState(1024);
  const [height, setHeight] = useState(1024);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const availableModelsForProvider = availableModels[provider] || [];

  const handleGenerateClick = async () => {
    if (!prompt.trim()) {
      setError('Please enter a prompt');
      return;
    }

    if (!model) {
      setError('Please select a model');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const input: ImageGenerationInput = {
        projectId,
        prompt,
        model,
        width,
        height,
      };

      // Call server action
      const response = await fetch('/api/generations/image', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(input),
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error?.message || 'Failed to generate image');
      }

      const data = await response.json();

      onGenerationQueued?.(data.data.id, data.data.cost?.creditsUsed || 0);
      setPrompt('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-4 rounded-lg border border-gray-200 p-6 bg-white">
      <h3 className="text-lg font-semibold text-gray-900">Generate Image</h3>

      {/* Prompt */}
      <div className="space-y-2">
        <label className="block text-sm font-medium text-gray-700">Prompt</label>
        <textarea
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          placeholder="Describe the image you want to generate..."
          className="w-full rounded-lg border border-gray-300 px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          rows={4}
          disabled={loading}
        />
      </div>

      {/* Provider & Model */}
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <label className="block text-sm font-medium text-gray-700">Provider</label>
          <select
            value={provider}
            onChange={(e) => {
              setProvider(e.target.value);
              const models = availableModels[e.target.value] || [];
              setModel(models[0] || '');
            }}
            className="w-full rounded-lg border border-gray-300 px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            disabled={loading}
          >
            {availableProviders.map((p) => (
              <option key={p} value={p}>
                {p.charAt(0).toUpperCase() + p.slice(1)}
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-2">
          <label className="block text-sm font-medium text-gray-700">Model</label>
          <select
            value={model}
            onChange={(e) => setModel(e.target.value)}
            className="w-full rounded-lg border border-gray-300 px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            disabled={loading}
          >
            {availableModelsForProvider.map((m) => (
              <option key={m} value={m}>
                {m}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Dimensions */}
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <label className="block text-sm font-medium text-gray-700">Width</label>
          <input
            type="number"
            value={width}
            onChange={(e) => setWidth(Number(e.target.value))}
            min={256}
            max={2048}
            step={256}
            className="w-full rounded-lg border border-gray-300 px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            disabled={loading}
          />
        </div>

        <div className="space-y-2">
          <label className="block text-sm font-medium text-gray-700">Height</label>
          <input
            type="number"
            value={height}
            onChange={(e) => setHeight(Number(e.target.value))}
            min={256}
            max={2048}
            step={256}
            className="w-full rounded-lg border border-gray-300 px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            disabled={loading}
          />
        </div>
      </div>

      {/* Error */}
      {error && (
        <div className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</div>
      )}

      {/* Generate Button */}
      <button
        onClick={handleGenerateClick}
        disabled={loading || !prompt.trim()}
        className="w-full rounded-lg bg-blue-600 px-4 py-2 text-white font-semibold hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {loading ? 'Generating...' : 'Generate Image'}
      </button>
    </div>
  );
}
