# Tooling & Productivity Guide

This guide outlines the tools, scripts, and configurations used to maintain high developer productivity in the starter-kit-v2 project.

## Required Tooling

- **Node.js**: Version defined in `.nvmrc` (v20+ recommended).
- **npm**: Primary package manager.
- **Git**: Version control.
- **PostgreSQL**: Primary database for local development.

## Recommended Automation

The project includes several scripts in `package.json` to automate common tasks:

- **Linting & Formatting**:
  ```powershell
  npm run lint    # Runs ESLint
  npm run format  # Runs Prettier
  ```
- **Database Tools**:
  ```powershell
  npx prisma studio  # GUI for exploring the database
  npx prisma generate # Generates Prisma client types
  ```
- **Development Scripts**:
  ```powershell
  node scripts/setup-postgres-docker.mjs  # Quickly spin up a local DB using Docker
  ```

## IDE / Editor Setup

- **VS Code Recommendations**:
  - **ESLint**: For real-time linting feedback.
  - **Prettier**: For consistent code formatting on save.
  - **Prisma**: For syntax highlighting and autocomplete in `.prisma` files.
  - **Tailwind CSS IntelliSense**: For CSS class autocomplete.
- **Workspace Settings**: Consider using the provided `.vscode/settings.json` (if available) for consistent editor behavior.

## Productivity Tips

- **Terminal Aliases**: Create aliases for common commands like `npm run dev` or `npx prisma migrate dev`.
- **Watch Modes**: Use `vitest` in watch mode during development to get instant feedback on unit test changes.
- **Prisma Studio**: Keep Prisma Studio open in a separate tab to quickly verify data changes during API development.
- **OpenRouter Debugging**: Use the logging utilities in `src/lib/logger.ts` to debug LLM interaction issues.
