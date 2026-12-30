import { cancel, confirm, isCancel, select, text } from '@clack/prompts';
import type {
  BackendOption,
  DatabaseOption,
  FrontendOption,
  LanguageOption,
  ProjectConfig,
  StylingOption,
} from '../config/types.js';
import {
  resolveTargetDir,
  validateProjectName,
  validateStackSelection,
  validateTargetDirectory,
} from '../config/validation.js';

function handleCancel<T>(value: T | symbol): T | null {
  if (isCancel(value)) {
    cancel('Operation cancelled.');
    return null;
  }
  return value;
}

/**
 * Interactively collect and validate project configuration from the user.
 * Returns null if the user cancels the prompt flow.
 */
export async function collectProjectConfig(
  initialProjectName?: string,
  cwd: string = process.cwd(),
): Promise<ProjectConfig | null> {
  let projectName: string;

  if (initialProjectName !== undefined) {
    const nameError = validateProjectName(initialProjectName);
    if (nameError) {
      throw new Error(nameError);
    }
    projectName = initialProjectName.trim();
  } else {
    const nameResult = handleCancel(
      await text({
        message: 'Project name:',
        placeholder: 'my-app',
        defaultValue: 'my-app',
        validate: (value) => validateProjectName(value),
      }),
    );
    if (nameResult === null) {
      return null;
    }
    projectName = nameResult.trim();
  }

  const targetDir = resolveTargetDir(projectName, cwd);
  const dirError = validateTargetDirectory(targetDir);
  if (dirError) {
    throw new Error(dirError);
  }

  const frontend = handleCancel(
    await select<FrontendOption>({
      message: 'Select a frontend framework:',
      options: [
        { value: 'nextjs', label: 'Next.js App Router' },
        { value: 'react-vite', label: 'React + Vite' },
        { value: 'none', label: 'None' },
      ],
    }),
  );
  if (frontend === null) {
    return null;
  }

  const backend = handleCancel(
    await select<BackendOption>({
      message: 'Select a backend framework:',
      options: [
        { value: 'express', label: 'Express.js' },
        { value: 'none', label: 'None' },
      ],
    }),
  );
  if (backend === null) {
    return null;
  }

  const database = handleCancel(
    await select<DatabaseOption>({
      message: 'Select a database:',
      options: [
        { value: 'postgresql', label: 'PostgreSQL' },
        { value: 'none', label: 'None' },
      ],
    }),
  );
  if (database === null) {
    return null;
  }

  const stackError = validateStackSelection({ frontend, backend, database });
  if (stackError) {
    throw new Error(stackError);
  }

  const language = handleCancel(
    await select<LanguageOption>({
      message: 'Select a language:',
      options: [
        { value: 'typescript', label: 'TypeScript' },
        { value: 'javascript', label: 'JavaScript' },
      ],
    }),
  );
  if (language === null) {
    return null;
  }

  let styling: StylingOption = 'css';
  if (frontend !== 'none') {
    const selectedStyling = handleCancel(
      await select<StylingOption>({
        message: 'Select styling:',
        options: [
          { value: 'tailwind', label: 'Tailwind CSS' },
          { value: 'css', label: 'Default CSS' },
        ],
      }),
    );
    if (selectedStyling === null) {
      return null;
    }
    styling = selectedStyling;
  }

  const installDependencies = handleCancel(
    await confirm({
      message: 'Install dependencies with npm?',
      initialValue: true,
    }),
  );
  if (installDependencies === null) {
    return null;
  }

  return {
    projectName,
    targetDir,
    frontend,
    backend,
    database,
    language,
    styling,
    installDependencies,
  };
}
