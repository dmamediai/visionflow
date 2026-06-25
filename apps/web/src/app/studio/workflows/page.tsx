'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Suspense } from 'react';
import { WorkflowBuilder } from '@/components/features/workflows/WorkflowBuilder';

export default function WorkflowsPage() {
  const [activeTab, setActiveTab] = useState<'list' | 'builder'>('list');
  const [workflows] = useState([
    {
      id: '1',
      name: 'Batch Image Generation',
      description: 'Generate 50+ product images at once',
      nodes: 3,
      edges: 2,
      createdAt: new Date('2026-06-24'),
      status: 'active',
    },
    {
      id: '2',
      name: 'Social Media Pipeline',
      description: 'Image + video generation for social content',
      nodes: 5,
      edges: 4,
      createdAt: new Date('2026-06-23'),
      status: 'active',
    },
    {
      id: '3',
      name: 'E-commerce Product Builder',
      description: 'Generate product images with conditional processing',
      nodes: 7,
      edges: 6,
      createdAt: new Date('2026-06-22'),
      status: 'draft',
    },
  ]);

  const handleSaveWorkflow = async (nodes: any[], edges: any[]) => {
    console.log('Saving workflow:', { nodes, edges });
    // Simulate API call
    await new Promise((resolve) => setTimeout(resolve, 1000));
    alert('Workflow saved successfully!');
  };

  if (activeTab === 'builder') {
    return (
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h1 className="text-3xl font-bold text-gray-900">Workflow Builder</h1>
          <button
            onClick={() => setActiveTab('list')}
            className="rounded-lg border border-gray-300 px-6 py-2 text-gray-700 font-semibold hover:bg-gray-50"
          >
            Back to List
          </button>
        </div>

        <div className="h-[calc(100vh-200px)] rounded-lg border border-gray-200 bg-white overflow-hidden">
          <Suspense fallback={<div>Loading...</div>}>
            <WorkflowBuilder onSave={handleSaveWorkflow} />
          </Suspense>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Workflow Templates</h1>
          <p className="mt-2 text-gray-600">
            Create automated workflows to batch generate content
          </p>
        </div>
        <button
          onClick={() => setActiveTab('builder')}
          className="rounded-lg bg-blue-600 px-6 py-2 text-white font-semibold hover:bg-blue-700"
        >
          + Create Workflow
        </button>
      </div>

      {/* Template Gallery */}
      <div>
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Quick Start Templates</h2>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <div className="rounded-lg border border-gray-200 bg-white p-6 hover:shadow-lg transition cursor-pointer">
            <div className="text-3xl mb-2">🖼️</div>
            <h3 className="font-semibold text-gray-900">Image Batch</h3>
            <p className="mt-2 text-sm text-gray-600">
              Generate 50+ product images automatically
            </p>
            <button
              onClick={() => setActiveTab('builder')}
              className="mt-4 text-blue-600 font-medium hover:text-blue-700"
            >
              Use Template →
            </button>
          </div>

          <div className="rounded-lg border border-gray-200 bg-white p-6 hover:shadow-lg transition cursor-pointer">
            <div className="text-3xl mb-2">🎬</div>
            <h3 className="font-semibold text-gray-900">Video Series</h3>
            <p className="mt-2 text-sm text-gray-600">
              Create multiple video variations from one prompt
            </p>
            <button
              onClick={() => setActiveTab('builder')}
              className="mt-4 text-blue-600 font-medium hover:text-blue-700"
            >
              Use Template →
            </button>
          </div>

          <div className="rounded-lg border border-gray-200 bg-white p-6 hover:shadow-lg transition cursor-pointer">
            <div className="text-3xl mb-2">🔀</div>
            <h3 className="font-semibold text-gray-900">Smart Router</h3>
            <p className="mt-2 text-sm text-gray-600">
              Conditional branching based on input parameters
            </p>
            <button
              onClick={() => setActiveTab('builder')}
              className="mt-4 text-blue-600 font-medium hover:text-blue-700"
            >
              Use Template →
            </button>
          </div>
        </div>
      </div>

      {/* Your Workflows */}
      <div className="rounded-lg border border-gray-200 bg-white overflow-hidden">
        <div className="border-b border-gray-200 px-6 py-4">
          <h2 className="text-lg font-semibold text-gray-900">Your Workflows</h2>
        </div>

        <div className="divide-y divide-gray-200">
          {workflows.map((workflow) => (
            <div
              key={workflow.id}
              className="flex items-center justify-between px-6 py-4 hover:bg-gray-50"
            >
              <div>
                <h3 className="font-semibold text-gray-900">{workflow.name}</h3>
                <p className="mt-1 text-sm text-gray-600">{workflow.description}</p>
                <div className="mt-2 flex gap-4 text-xs text-gray-500">
                  <span>{workflow.nodes} nodes</span>
                  <span>{workflow.edges} edges</span>
                  <span>{workflow.createdAt.toLocaleDateString()}</span>
                </div>
              </div>

              <div className="flex items-center gap-4">
                <span
                  className={`inline-flex rounded-full px-3 py-1 text-xs font-medium ${
                    workflow.status === 'active'
                      ? 'bg-green-100 text-green-800'
                      : 'bg-gray-100 text-gray-800'
                  }`}
                >
                  {workflow.status}
                </span>

                <div className="flex gap-2">
                  <button
                    onClick={() => setActiveTab('builder')}
                    className="text-blue-600 hover:text-blue-700 font-medium text-sm"
                  >
                    Edit
                  </button>
                  <button className="text-gray-600 hover:text-gray-700 font-medium text-sm">
                    Duplicate
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>

        {workflows.length === 0 && (
          <div className="px-6 py-8 text-center">
            <p className="text-gray-600">No workflows yet. Create one to get started!</p>
          </div>
        )}
      </div>

      {/* Documentation */}
      <div className="rounded-lg bg-blue-50 border border-blue-200 p-6">
        <h3 className="font-semibold text-blue-900">How Workflows Work</h3>
        <p className="mt-2 text-sm text-blue-800">
          Workflows are DAG (Directed Acyclic Graph) based pipelines. Create nodes for input,
          generation, and output. Connect them with edges to define data flow. Click a node to
          configure it, then save to your project.
        </p>
        <div className="mt-4 grid grid-cols-3 gap-4 text-sm">
          <div>
            <strong className="text-blue-900">📥 Input Nodes</strong>
            <p className="mt-1 text-blue-800">Start with text or files</p>
          </div>
          <div>
            <strong className="text-blue-900">🎨 Generation Nodes</strong>
            <p className="mt-1 text-blue-800">Image/video generation</p>
          </div>
          <div>
            <strong className="text-blue-900">📤 Output Nodes</strong>
            <p className="mt-1 text-blue-800">Export results</p>
          </div>
        </div>
      </div>
    </div>
  );
}
