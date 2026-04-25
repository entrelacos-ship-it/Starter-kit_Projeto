# Development Workflow

The starter-kit-v2 follows a standard modern web development workflow, emphasizing rapid iteration while maintaining high code quality through automated testing and structured reviews.

## Branching & Releases

- **Model**: Trunk-based development. Small, short-lived feature branches are encouraged.
- **Main Branch**: `main` is the stable branch. All production deployments are made from this branch.
- **Releases**: Continuous Deployment (CD) is preferred. Merges to `main` trigger automated builds and deployments.
- **Tagging**: Semantic versioning is used for major milestones.

## Local Development

Follow these steps to set up and run the project locally:

- **Install Dependencies**:
  ```powershell
  npm install
  ```
- **Environment Setup**:
  ```powershell
  cp .env.example .env
  # Update .env with your Clerk and Database credentials
  ```
- **Database Migration**:
  ```powershell
  npx prisma migrate dev
  ```
- **Run Locally**:
  ```powershell
  npm run dev
  ```
- **Build for Production**:
  ```powershell
  npm run build
  ```

## Code Review Expectations

All changes must undergo a code review process.

- **Checklist**:
  - Code follows the established style and patterns (refer to [Architecture](architecture.md)).
  - Tests are included for new features or bug fixes.
  - No sensitive information (secrets, API keys) is committed.
  - Documentation is updated if necessary.
- **Approvals**: At least one approval from a maintainer is required before merging.
- **Agent Collaboration**: When using AI agents, ensure they follow the playbooks defined in `AGENTS.md`.

## Onboarding Tasks

New developers should start by:

1. Setting up the local environment and running the app.
2. Exploring the [Admin Dashboard](src/app/admin/) to understand management features.
3. Reviewing the [AI Chat implementation](src/components/ai-chat/) to see how LLMs are integrated.
4. Fixing a "good first issue" or a small bug from the backlog.
