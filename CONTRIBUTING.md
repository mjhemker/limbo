# Contributing to Limbo

Thank you for your interest in contributing to Limbo! This document provides guidelines and instructions for contributing.

## Table of Contents

- [Code of Conduct](#code-of-conduct)
- [Getting Started](#getting-started)
- [Development Workflow](#development-workflow)
- [Coding Standards](#coding-standards)
- [Commit Messages](#commit-messages)
- [Pull Request Process](#pull-request-process)
- [Project Structure](#project-structure)

## Code of Conduct

This project adheres to a code of conduct that we expect all contributors to follow:

- Be respectful and inclusive
- Welcome newcomers and help them get started
- Focus on what is best for the community
- Show empathy towards other community members

## Getting Started

1. **Fork the repository** on GitHub
2. **Clone your fork** locally:
   ```bash
   git clone https://github.com/YOUR_USERNAME/limbo.git
   cd limbo
   ```
3. **Add upstream remote**:
   ```bash
   git remote add upstream https://github.com/ORIGINAL_OWNER/limbo.git
   ```
4. **Install dependencies**:
   ```bash
   npm run install:all
   ```
5. **Set up your environment** following the [Quick Start Guide](docs/QUICK_START.md)
6. **Create a branch** for your feature:
   ```bash
   git checkout -b feature/your-feature-name
   ```

## Development Workflow

### 1. Keep Your Fork Updated

```bash
git fetch upstream
git checkout main
git merge upstream/main
```

### 2. Make Your Changes

- Write clean, readable code
- Follow the project's coding standards
- Add tests for new features
- Update documentation as needed

### 3. Test Your Changes

```bash
# Run all tests
npm run test

# Type check
npm run type-check

# Lint
npm run lint
```

### 4. Commit Your Changes

```bash
git add .
git commit -m "feat: your descriptive commit message"
```

See [Commit Messages](#commit-messages) for guidelines.

### 5. Push to Your Fork

```bash
git push origin feature/your-feature-name
```

### 6. Open a Pull Request

Go to GitHub and open a pull request from your branch to the main repository's `main` branch.

## Coding Standards

### TypeScript

- Use TypeScript for all new code
- Enable strict mode
- Use explicit types (avoid `any` when possible)
- Use interfaces for object shapes
- Use enums for fixed sets of values

### Code Style

- Use 2 spaces for indentation
- Use single quotes for strings
- Use trailing commas in objects and arrays
- Maximum line length: 100 characters
- Use meaningful variable names (no single-letter variables except in loops)

### React/React Native

- Use functional components with hooks
- Use PascalCase for component names
- Use camelCase for props and variables
- Keep components small and focused
- Extract reusable logic into custom hooks

### File Naming

- Components: `PascalCase.tsx` (e.g., `HomeScreen.tsx`)
- Utilities: `camelCase.ts` (e.g., `apiService.ts`)
- Constants: `UPPER_SNAKE_CASE.ts` (e.g., `API_CONSTANTS.ts`)
- Types: `camelCase.ts` (e.g., `user.ts`)

### Comments

- Write self-documenting code when possible
- Add comments for complex logic
- Use JSDoc comments for functions and classes
- Keep comments up-to-date with code changes

Example:
```typescript
/**
 * Generate a new daily prompt using Gemini AI
 * @param category - Optional prompt category to focus on
 * @returns Promise resolving to the generated prompt text
 */
async generatePrompt(category?: PromptCategory): Promise<string> {
  // Implementation
}
```

## Commit Messages

We follow the [Conventional Commits](https://www.conventionalcommits.org/) specification:

### Format

```
<type>(<scope>): <subject>

<body>

<footer>
```

### Types

- `feat`: New feature
- `fix`: Bug fix
- `docs`: Documentation changes
- `style`: Code style changes (formatting, missing semicolons, etc.)
- `refactor`: Code refactoring
- `perf`: Performance improvements
- `test`: Adding or updating tests
- `chore`: Maintenance tasks (dependency updates, etc.)
- `ci`: CI/CD changes

### Examples

```
feat(prompts): add Gemini AI prompt generation

Implement daily prompt generation using Google Gemini API.
Prompts are generated at scheduled times and stored in database.

Closes #123
```

```
fix(auth): resolve token expiration issue

Tokens were expiring too quickly due to incorrect TTL.
Updated JWT expiration to 7 days.

Fixes #456
```

```
docs(readme): update setup instructions

Add missing steps for Supabase configuration.
```

## Pull Request Process

### Before Submitting

1. ✅ Ensure all tests pass
2. ✅ Ensure type checking passes
3. ✅ Ensure linting passes
4. ✅ Update documentation if needed
5. ✅ Add tests for new features
6. ✅ Update CHANGELOG.md (if applicable)

### PR Title

Use the same format as commit messages:
```
feat(prompts): add Gemini AI prompt generation
```

### PR Description

Include:
- What changes were made
- Why the changes were made
- How to test the changes
- Screenshots (for UI changes)
- Related issues (use "Closes #123" to auto-close issues)

### Template

```markdown
## Description
Brief description of changes

## Type of Change
- [ ] Bug fix
- [ ] New feature
- [ ] Breaking change
- [ ] Documentation update

## How to Test
1. Step 1
2. Step 2
3. Expected result

## Screenshots (if applicable)
[Add screenshots here]

## Related Issues
Closes #123

## Checklist
- [ ] Tests added/updated
- [ ] Documentation updated
- [ ] Type checking passes
- [ ] Linting passes
- [ ] All tests pass
```

### Review Process

1. A maintainer will review your PR
2. Address any feedback or requested changes
3. Once approved, a maintainer will merge your PR

## Project Structure

Understanding the project structure will help you navigate and contribute effectively:

```
Limbo/
├── mobile/              # React Native mobile app
│   ├── src/
│   │   ├── screens/     # Screen components
│   │   ├── components/  # Reusable components
│   │   ├── navigation/  # Navigation setup
│   │   ├── services/    # API and external services
│   │   ├── store/       # State management
│   │   └── utils/       # Utility functions
│   └── App.tsx         # Root component
│
├── backend/             # Node.js backend API
│   ├── src/
│   │   ├── routes/      # API routes
│   │   ├── controllers/ # Request handlers
│   │   ├── services/    # Business logic
│   │   ├── middleware/  # Express middleware
│   │   └── config/      # Configuration
│   └── server.ts       # Entry point
│
├── shared/              # Shared TypeScript types
│   └── src/
│       └── types/       # Type definitions
│
└── docs/                # Documentation
    ├── database/        # Database docs
    └── PRD.md          # Product requirements
```

## Specific Contribution Areas

### Want to contribute but not sure where to start?

Look for issues labeled:
- `good first issue` - Great for newcomers
- `help wanted` - We need help with these
- `bug` - Bug fixes needed
- `enhancement` - New features or improvements

### Areas We Need Help With

1. **Mobile UI/UX**: Implementing screens and components
2. **Backend APIs**: Building out API endpoints
3. **Testing**: Writing unit and integration tests
4. **Documentation**: Improving docs and adding examples
5. **Bug Fixes**: Fixing reported bugs
6. **Performance**: Optimizing app performance
7. **Accessibility**: Making the app more accessible

## Questions?

- Open an issue with the `question` label
- Reach out to maintainers
- Check existing documentation first

## License

By contributing to Limbo, you agree that your contributions will be licensed under the MIT License.

---

Thank you for contributing to Limbo! 🚀
