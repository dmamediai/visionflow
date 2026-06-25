'use client';

import { useState } from 'react';
import { VideoGenerationInput } from '@visionflow/shared-types';

interface VideoGenPanelProps {
  projectId: string;
  onGenerationQueued?: (generationId: string, creditsUsed: number) => void;
  availableProviders: string[];
  availableModels: Record<string, string[]>;
}

export function VideoGenPanel({
  projectId,
  onGenerationQueued,
  availableProviders,
  availableModels,
}: VideoGenPanelProps) {
  const [prompt, setPrompt] = useState('');
  const [provider, setProvider] = useState(availableProviders[0] || 'kling');
  const [model, setModel] = useState(availableModels[provider]?.[0] || '');
  const [duration, setDuration] = useState(5);
  const [aspectRatio, setAspectRatio] = useState('16:9');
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
      const input: VideoGenerationInput = {
        projectId,
        prompt,
        model,
        duration,
        aspectRatio,
      };

      // Call server action
      const response = await fetch('/api/generations/video', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(input),
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error?.message || 'Failed to generate video');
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

  const maxDuration = provider === 'veo' ? 60 : provider === 'kling' ? 10 : 15;

  return (
    <div className="space-y-4 rounded-lg border border-gray-200 p-6 bg-white">
      <h3 className="text-lg font-semibold text-gray-900">Generate Video</h3>

      {/* Prompt */}
      <div className="space-y-2">
        <label className="block text-sm font-medium text-gray-700">Prompt</label>
        <textarea
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          placeholder="Describe the video you want to generate..."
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

      {/* Duration & Aspect Ratio */}
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <label className="block text-sm font-medium text-gray-700">
            Duration (seconds)
          </label>
          <input
            type="number"
            value={duration}
            onChange={(e) => setDuration(Number(e.target.value))}
            min={1}
            max={maxDuration}
            className="w-full rounded-lg border border-gray-300 px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            disabled={loading}
          />
          <p className="text-xs text-gray-500">Max: {maxDuration}s</p>
        </div>

        <div className="space-y-2">
          <label className="block text-sm font-medium text-gray-700">Aspect Ratio</label>
          <select
            value={aspectRatio}
            onChange={(e) => setAspectRatio(e.target.value)}
            className="w-full rounded-lg border border-gray-300 px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            disabled={loading}
          >
            <option value="16:9">16:9 (Landscape)</option>
            <option value="9:16">9:16 (Portrait)</option>
            <option value="1:1">1:1 (Square)</option>
            <option value="4:3">4:3</option>
            <option value="3:4">3:4</option>
          </select>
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
        {loading ? 'Generating...' : 'Generate Video'}
      </button>
    </div>
  );
}
