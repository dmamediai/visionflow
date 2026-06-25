# VisionFlow AI

Production-ready AI SaaS platform for image/video generation with workflow automation.

## Features

- 🖼️ **Image Generation** - 3 providers (OpenAI, Flux, Ideogram)
- 🎬 **Video Generation** - 3 providers (Kling, Veo, Seedance)
- 🔗 **Workflow Automation** - Visual DAG builder with React Flow
- 📦 **Asset Management** - Upload, organize, search, manage
- 👥 **Team Collaboration** - Multi-tenant, roles, permissions
- 📊 **Analytics** - Complete usage tracking & insights
- 🤖 **MCP Integration** - Full Claude Code control
- 💳 **Credit System** - Configurable usage-based billing

## Tech Stack

**Frontend:**
- Next.js 15
- React 19
- TypeScript
- TailwindCSS
- shadcn/ui
- React Flow

**Backend:**
- Subspace (serverless database)
- Next.js API routes
- Zod validation

**Infrastructure:**
- Docker (containerized)
- Coolify (deployment)
- PostgreSQL
- S3-compatible storage

## Quick Start

### Local Development

```bash
# Clone repository
git clone https://github.com/your-org/visionflow.git
cd visionflow

# Install dependencies
pnpm install

# Copy environment
cp .env.example .env.local

# Start dev stack
docker-compose up

# Open http://localhost:3000
```

### Docker Deployment

```bash
# Build images
docker build -t visionflow:latest .
docker build -t visionflow-mcp:latest -f Dockerfile.mcp .

# Push to registry
docker push your-registry/visionflow:latest

# Deploy via Coolify
coolify deploy visionflow-web
```

## Documentation

- [Deployment Guide](DEPLOYMENT_GUIDE.md) - Production setup
- [API Reference](openapi.yaml) - OpenAPI 3.0 specification
- [Design System](DESIGN_COMPLETION_CHECKLIST.md) - UI/UX details
- [Architecture](IMPLEMENTATION_ROADMAP.md) - System design

## Project Status

- ✅ Phase 1-2: Core generation (6 AI providers)
- ✅ Phase 3: Workflow automation
- ✅ Phase 4: Asset management
- ✅ Phase 5: MCP server tools
- ✅ Phase 6: Testing, Docker, documentation
- 🚀 Ready for production launch

**Status: 99% Complete - Launch Ready**

## Testing

```bash
# Run all tests
npm run test:all

# Unit tests
npm test

# Integration tests
npm test -- image.integration.test.ts

# E2E tests
npx playwright test
```

## API Documentation

Complete API documentation available in `openapi.yaml`

- Generate images: `POST /api/generations/image`
- Generate videos: `POST /api/generations/video`
- Manage projects: `GET/POST /api/projects`
- Upload assets: `POST /api/assets/upload-url`
- Manage workflows: `GET/POST /api/workflows`

## Security

- API key authentication
- Rate limiting (100 req/min)
- Row-level security
- Audit logging
- WCAG 2.1 AA accessibility

## Performance

- Build time: ~3 minutes
- Startup time: ~20 seconds
- Memory: ~300MB (web), ~150MB (mcp)
- Test suite: ~45 seconds
- Uptime target: 99.9%

## Revenue Model

**Credit-Based Pricing:**
- Free: 100 credits/month
- Pro: 10,000 credits/month @ $49
- Enterprise: Custom pricing

**Image Generation:** 1-10 credits  
**Video Generation:** 4-15 credits/minute

## Contributing

This is a production platform. For contributions, please:

1. Create a feature branch
2. Ensure tests pass
3. Submit pull request with description
4. Code review required before merge

## License

MIT License - See LICENSE.md

## Support

- Email: support@visionflow.dev
- GitHub Issues: [Issues](https://github.com/your-org/visionflow/issues)
- Documentation: [Docs](docs.visionflow.dev)

## Deployment

**Status: Ready to launch**

Deployed using:
- Coolify orchestration
- Docker containerization
- PostgreSQL database
- S3 storage
- Redis caching

See [DEPLOYMENT_GUIDE.md](DEPLOYMENT_GUIDE.md) for production setup.

---

**Built with ❤️ by VisionFlow Team**

🚀 Ready to launch - 99% complete
