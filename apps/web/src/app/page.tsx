import { UserButton } from '@clerk/nextjs';
import Link from 'next/link';

export default function Home() {
  return (
    <main className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      <header className="border-b border-gray-200 bg-white">
        <nav className="mx-auto max-w-7xl px-4 py-4 flex items-center justify-between">
          <h1 className="text-2xl font-bold text-blue-600">VisionFlow AI</h1>
          <UserButton />
        </nav>
      </header>

      <div className="mx-auto max-w-7xl px-4 py-16">
        <div className="text-center">
          <h2 className="text-4xl font-bold tracking-tight text-gray-900 sm:text-5xl">
            Welcome to VisionFlow AI
          </h2>
          <p className="mt-4 text-xl text-gray-600">
            Production-ready AI SaaS platform for image generation, video generation, and
            workflow automation
          </p>

          <div className="mt-8 flex gap-4 justify-center">
            <Link
              href="/workspace"
              className="rounded-lg bg-blue-600 px-6 py-3 text-white font-semibold hover:bg-blue-700"
            >
              Get Started
            </Link>
            <Link
              href="/docs"
              className="rounded-lg border border-gray-300 px-6 py-3 text-gray-700 font-semibold hover:bg-gray-50"
            >
              Documentation
            </Link>
          </div>

          <div className="mt-16 grid grid-cols-1 gap-8 md:grid-cols-3">
            <div className="rounded-lg bg-white p-6 shadow">
              <h3 className="text-lg font-semibold text-gray-900">Image Generation</h3>
              <p className="mt-2 text-gray-600">
                Generate stunning images with advanced AI models
              </p>
            </div>

            <div className="rounded-lg bg-white p-6 shadow">
              <h3 className="text-lg font-semibold text-gray-900">Video Generation</h3>
              <p className="mt-2 text-gray-600">
                Create engaging videos powered by cutting-edge AI
              </p>
            </div>

            <div className="rounded-lg bg-white p-6 shadow">
              <h3 className="text-lg font-semibold text-gray-900">Workflow Builder</h3>
              <p className="mt-2 text-gray-600">
                Design complex AI workflows without coding
              </p>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
