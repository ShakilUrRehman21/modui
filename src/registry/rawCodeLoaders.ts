const rawTsxModules = import.meta.glob<string>(
  ['../components/ui/*/*.tsx', '!../components/ui/*/*.test.tsx'],
  { query: '?raw', import: 'default' }
);

const rawCssModules = import.meta.glob<string>(
  '../components/ui/*/*.css',
  { query: '?raw', import: 'default' }
);

export async function loadComponentRawCode(sourceLocation: string): Promise<{
  tsx: string;
  css: string;
}> {
  const tsxKey = '../' + sourceLocation.replace(/^src\//, '');
  const cssKey = tsxKey.replace(/\.tsx$/, '.css');

  const [tsx, css] = await Promise.all([
    rawTsxModules[tsxKey] ? rawTsxModules[tsxKey]() : Promise.resolve(''),
    rawCssModules[cssKey] ? rawCssModules[cssKey]() : Promise.resolve(''),
  ]);

  return { tsx, css };
}
