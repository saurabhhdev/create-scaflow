export type FrontendOption = 'nextjs' | 'react-vite' | 'none';
export type BackendOption = 'express' | 'none';
export type DatabaseOption = 'postgresql' | 'none';
export type LanguageOption = 'typescript' | 'javascript';
export type StylingOption = 'tailwind' | 'css';

export interface ProjectConfig {
  projectName: string;
  targetDir: string;
  frontend: FrontendOption;
  backend: BackendOption;
  database: DatabaseOption;
  language: LanguageOption;
  styling: StylingOption;
  installDependencies: boolean;
}
