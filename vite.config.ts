import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';

// The source catalog also contains personal collections, reading notes and import history.
// Project the public records before Vite turns the JSON into browser modules.
const paperFields = new Set([
  'zoteroKey', 'title', 'titleZh', 'year', 'venue', 'itemType', 'authors', 'normalizedAuthors',
  'teamId', 'doi', 'pdfFile', 'downloadFilename', 'pdfSizeMB', 'pageCount', 'categoryId', 'primaryTag',
  'secondaryTags', 'archetype', 'priority', 'rqMapping', 'relatedVersions', 'facets', 'verificationStatus',
  'oneLineTakeaway', 'quickBullets', 'keyMetrics', 'researchQuestionBrief', 'experimentOverviewBrief',
  'mechanismExplanation', 'mechanismSections', 'empiricalFindings', 'applicableBoundaries',
  'enterpriseImplications', 'figures', 'compareEligible', 'experiments', 'nonEmpiricalCompareCard',
]);

function publicPaper(paper: Record<string, unknown>) {
  return Object.fromEntries(Object.entries(paper).filter(([field]) => paperFields.has(field)));
}

const publicCatalog: Plugin = {
  name: 'public-literature-catalog',
  enforce: 'pre',
  transform(source, id) {
    const match = id.match(/\/data\/(papers_master|papers\/[^/]+|taxonomy|teams)\.json(?:\?.*)?$/);
    if (!match || id.includes('/node_modules/')) return;
    const data = JSON.parse(source);
    switch (match[1]) {
      case 'papers_master':
        return JSON.stringify({ papers: data.papers.map(publicPaper) });
      case 'taxonomy':
        return JSON.stringify({
          categories: data.categories,
          facets: data.facets,
          compareDimensionCatalog: data.compareDimensionCatalog,
          a4ResearchFramework: { researchQuestions: data.a4ResearchFramework.researchQuestions },
        });
      case 'teams':
        return JSON.stringify({ teams: data.teams }, (key, value) => key === 'totalAnnotations' ? undefined : value);
      default:
        return JSON.stringify(publicPaper(data));
    }
  },
};

export default defineConfig({
  base: './',
  plugins: [publicCatalog, react()],
  build: {
    outDir: 'dist',
    assetsDir: 'assets',
    sourcemap: false,
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules/react')) return 'vendor-react';
          if (id.includes('node_modules/lucide-react')) return 'vendor-icons';
          if (id.includes('/data/')) return 'catalog-data';
          return undefined;
        },
      },
    },
  },
  server: {
    port: 5173,
    strictPort: false,
  },
});
