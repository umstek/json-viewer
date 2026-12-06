import { useEffect, useMemo, useState } from 'react';

import JsonViewer from './components/json-viewer';
import DiffViewer from './components/json-viewer/diff-viewer';
import { type BookmarkEntry, BookmarkManager } from './components/json-viewer/features/bookmarks';
import { useEditHistory } from './components/json-viewer/features/editor';
import { ThemeProvider } from './components/json-viewer/features/theme';
import {
  pathArrayToJsonPath,
  pathArrayToJsonPointer,
} from './components/json-viewer/utils/jsonpath';

const dataUrls = {
  githubRepos: 'https://api.github.com/users/umstek/repos',
};

/**
 * crypto.randomUUID throws (or is absent) on insecure origins, so fall
 * back to a random id for bookmark entries served over plain HTTP.
 */
function createId(): string {
  return crypto.randomUUID?.() ?? `bm-${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

// Comprehensive sample data demonstrating all library capabilities
const sampleData = {
  company: {
    name: 'TechCorp International',
    founded: '2015-03-22',
    website: 'https://techcorp.example.com',
    logo: 'https://picsum.photos/200/200',
    headquarters: {
      address: '123 Innovation Drive',
      city: 'San Francisco',
      country: 'USA',
      coordinates: {
        latitude: 37.7749,
        longitude: -122.4194,
      },
    },
    contact: {
      email: 'info@techcorp.example.com',
      phone: '+1-415-555-0100',
      support: 'support@techcorp.example.com',
    },
  },
  employees: [
    {
      id: 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11',
      name: 'Alice Chen',
      role: 'Engineering Lead',
      email: 'alice.chen@techcorp.example.com',
      phone: '+1-415-555-0101',
      hiredAt: '2016-08-15T09:00:00Z',
      avatar: 'https://i.pravatar.cc/150?u=alice',
      skills: ['TypeScript', 'React', 'Node.js', 'PostgreSQL'],
      active: true,
      workstation: {
        ip: '192.168.1.101',
        hostname: 'dev-ws-101',
      },
    },
    {
      id: 'b1ffc00a-ad1c-5fg9-cc7e-7cc0ce491b22',
      name: 'Bob Martinez',
      role: 'Product Designer',
      email: 'bob.martinez@techcorp.example.com',
      phone: '+44-20-7946-0958',
      hiredAt: '2018-03-01T10:30:00Z',
      avatar: 'https://i.pravatar.cc/150?u=bob',
      skills: ['Figma', 'UI/UX', 'Prototyping'],
      active: true,
      workstation: {
        ip: '192.168.1.102',
        hostname: 'design-ws-102',
      },
    },
    {
      id: 'c2ggd11b-be2d-6gh0-dd8f-8dd1df502c33',
      name: 'Carol Nakamura',
      role: 'DevOps Engineer',
      email: 'carol.nakamura@techcorp.example.com',
      phone: '+81-3-1234-5678',
      hiredAt: '2019-11-20T08:00:00Z',
      avatar: 'https://i.pravatar.cc/150?u=carol',
      skills: ['Kubernetes', 'AWS', 'Terraform', 'Docker'],
      active: true,
      workstation: {
        ip: '192.168.1.103',
        hostname: 'ops-ws-103',
      },
    },
  ],
  projects: [
    {
      id: 'd3hhe22c-cf3e-7hi1-ee9g-9ee2eg613d44',
      name: 'Customer Portal',
      status: 'active',
      startDate: '2024-01-15',
      deadline: '2024-06-30T23:59:59Z',
      repository: 'https://github.com/techcorp/customer-portal',
      budget: 250000,
      team: ['alice.chen@techcorp.example.com', 'bob.martinez@techcorp.example.com'],
      milestones: [
        { name: 'MVP Launch', date: '2024-03-01', completed: true },
        { name: 'Beta Release', date: '2024-04-15', completed: true },
        { name: 'Public Launch', date: '2024-06-30', completed: false },
      ],
    },
    {
      id: 'e4iif33d-dg4f-8ij2-ff0h-0ff3fh724e55',
      name: 'Infrastructure Migration',
      status: 'planning',
      startDate: '2024-07-01',
      deadline: '2024-12-31T23:59:59Z',
      repository: 'https://github.com/techcorp/infra-migration',
      budget: 500000,
      team: ['carol.nakamura@techcorp.example.com'],
      milestones: [],
    },
  ],
  infrastructure: {
    servers: [
      {
        name: 'prod-api-1',
        ip: '10.0.1.10',
        status: 'running',
        cpu: 45.2,
        memory: 68.7,
        uptime: '45 days',
      },
      {
        name: 'prod-api-2',
        ip: '10.0.1.11',
        status: 'running',
        cpu: 38.9,
        memory: 55.3,
        uptime: '45 days',
      },
      {
        name: 'prod-db-1',
        ip: '10.0.2.10',
        status: 'running',
        cpu: 22.1,
        memory: 82.4,
        uptime: '90 days',
      },
    ],
    loadBalancer: {
      ip: '203.0.113.50',
      requestsPerSecond: 1250,
      healthyBackends: 2,
      totalBackends: 2,
    },
  },
  analytics: {
    lastUpdated: '2024-11-21T14:30:00Z',
    visitors: {
      today: 12543,
      thisWeek: 87234,
      thisMonth: 342567,
    },
    topPages: [
      { path: '/products', views: 45230 },
      { path: '/pricing', views: 23456 },
      { path: '/about', views: 12345 },
    ],
    conversionRate: 3.24,
    revenue: {
      currency: 'USD',
      today: 15420.5,
      thisMonth: 487320.75,
    },
  },
  settings: {
    features: {
      darkMode: true,
      notifications: true,
      twoFactorAuth: true,
      apiAccess: false,
    },
    integrations: [
      {
        name: 'Slack',
        enabled: true,
        webhook: 'https://hooks.slack.com/services/T00/B00/XXX',
      },
      {
        name: 'GitHub',
        enabled: true,
        webhook: 'https://api.github.com/webhooks/12345',
      },
    ],
    limits: {
      maxUsers: 100,
      maxStorage: null,
      apiRateLimit: 1000,
    },
  },
};

// Sample data for diff viewer demo - API response before/after
const beforeData = {
  version: '1.2.0',
  deployedAt: '2024-10-15T09:00:00Z',
  config: {
    server: {
      host: '0.0.0.0',
      port: 8080,
      timeout: 30000,
    },
    database: {
      host: 'db.internal.example.com',
      port: 5432,
      maxConnections: 50,
      ssl: false,
    },
    cache: {
      enabled: true,
      ttl: 3600,
      provider: 'redis',
    },
    logging: {
      level: 'info',
      format: 'json',
    },
  },
  features: {
    newDashboard: false,
    darkMode: true,
    apiV2: false,
  },
  endpoints: [
    { path: '/api/users', methods: ['GET', 'POST'] },
    { path: '/api/products', methods: ['GET'] },
  ],
};

const afterData = {
  version: '2.0.0',
  deployedAt: '2024-11-21T14:30:00Z',
  config: {
    server: {
      host: '0.0.0.0',
      port: 8080,
      timeout: 60000,
      keepAlive: true,
    },
    database: {
      host: 'db.internal.example.com',
      port: 5432,
      maxConnections: 100,
      ssl: true,
      pooling: { min: 5, max: 100 },
    },
    cache: {
      enabled: true,
      ttl: 7200,
      provider: 'redis',
      cluster: true,
    },
    logging: {
      level: 'debug',
      format: 'json',
      destination: 'stdout',
    },
  },
  features: {
    newDashboard: true,
    darkMode: true,
    apiV2: true,
    realTimeUpdates: true,
  },
  endpoints: [
    { path: '/api/users', methods: ['GET', 'POST', 'PUT', 'DELETE'] },
    { path: '/api/products', methods: ['GET', 'POST'] },
    { path: '/api/analytics', methods: ['GET'] },
  ],
};

type DataSource = 'sample' | 'real';
type View = 'viewer' | 'playground' | 'diff';

const views: { id: View; label: string }[] = [
  { id: 'viewer', label: 'JSON Viewer' },
  { id: 'playground', label: 'Editor Playground' },
  { id: 'diff', label: 'Diff Viewer' },
];

/**
 * Editable playground wired to useEditHistory, the node context menu,
 * and the bookmark manager. Uses its own clone of the sample data so
 * it stays independent of the viewer tab's data source.
 */
function EditorPlayground() {
  const history = useEditHistory(useMemo(() => structuredClone(sampleData), []));
  const [bookmarks, setBookmarks] = useState<BookmarkEntry[]>([]);
  const [focusedPath, setFocusedPath] = useState<string[] | null>(null);

  const toggleBookmark = (path: string[]) => {
    const jsonPointer = pathArrayToJsonPointer(path);
    if (bookmarks.some((bookmark) => bookmark.jsonPointer === jsonPointer)) {
      setBookmarks(bookmarks.filter((bookmark) => bookmark.jsonPointer !== jsonPointer));
      return;
    }
    const jsonPath = pathArrayToJsonPath(path);
    setBookmarks([
      ...bookmarks,
      {
        id: createId(),
        name: `Bookmark at ${jsonPath}`,
        path,
        jsonPath,
        jsonPointer,
        createdAt: Date.now(),
      },
    ]);
  };

  const addBookmark = (bookmark: Omit<BookmarkEntry, 'id' | 'createdAt'>) => {
    setBookmarks([
      ...bookmarks.filter((existing) => existing.jsonPointer !== bookmark.jsonPointer),
      { ...bookmark, id: createId(), createdAt: Date.now() },
    ]);
  };

  const removeBookmark = (id: string) => {
    setBookmarks(bookmarks.filter((bookmark) => bookmark.id !== id));
  };

  return (
    <>
      <div className="mb-4">
        <p className="text-muted-foreground text-sm">
          Edit values with the pencil icon, press Ctrl+Z / Ctrl+Shift+Z to undo and redo, and
          right-click nodes to copy paths or values, bookmark them, or export a subtree.
        </p>
      </div>
      <JsonViewer
        json={JSON.stringify(history.data, null, 2)}
        editable
        onChange={history.setValue}
        editHistory={history}
        contextMenu={{ onBookmark: toggleBookmark }}
        bookmarkedPaths={new Set(bookmarks.map((bookmark) => bookmark.jsonPointer))}
        focusedPath={focusedPath}
        showThemeToggle={true}
        codeOptions={{ enabled: true }}
      />
      <div className="mt-4">
        <BookmarkManager
          bookmarks={bookmarks}
          onAddBookmark={addBookmark}
          onRemoveBookmark={removeBookmark}
          onNavigateToBookmark={(path) => setFocusedPath(path)}
        />
      </div>
    </>
  );
}

function App() {
  const [json, setJson] = useState(JSON.stringify(sampleData, null, 2));
  const [dataSource, setDataSource] = useState<DataSource>('sample');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [activeView, setActiveView] = useState<View>('viewer');

  useEffect(() => {
    if (dataSource === 'real') {
      setIsLoading(true);
      setError(null);
      void fetch(dataUrls.githubRepos)
        .then((res) => {
          if (!res.ok) {
            throw new Error(`HTTP ${res.status}: ${res.statusText}`);
          }
          return res.json();
        })
        .then((data) => setJson(JSON.stringify(data, null, 2)))
        .catch((error: unknown) => {
          const message = error instanceof Error ? error.message : 'Unknown error';
          console.error('Failed to load GitHub repository data:', error);
          setError(`Failed to load data: ${message}`);
        })
        .finally(() => setIsLoading(false));
    } else {
      setJson(JSON.stringify(sampleData, null, 2));
      setError(null);
    }
  }, [dataSource]);

  return (
    <ThemeProvider>
      <div className="bg-background text-foreground min-h-screen p-8">
        <div className="mx-auto max-w-6xl">
          <div className="mb-6 flex items-center justify-between gap-4">
            <h1 className="text-3xl font-bold">JSON Viewer Demo</h1>
            <a
              href="https://github.com/umstek/json-viewer"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="GitHub repository"
              className="inline-flex items-center gap-2 rounded border border-gray-300 px-3 py-1.5 text-sm font-medium hover:bg-gray-100 dark:border-gray-700 dark:hover:bg-gray-800"
            >
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="currentColor"
                aria-hidden="true"
              >
                <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0 0 24 12c0-6.63-5.37-12-12-12z" />
              </svg>
              GitHub
            </a>
          </div>

          <div className="mb-4 flex gap-4">
            {views.map((view) => (
              <button
                key={view.id}
                type="button"
                onClick={() => setActiveView(view.id)}
                className={`rounded px-4 py-2 ${
                  activeView === view.id
                    ? 'bg-blue-500 text-white'
                    : 'bg-gray-200 text-gray-800 hover:bg-gray-300'
                }`}
              >
                {view.label}
              </button>
            ))}
          </div>

          {activeView === 'viewer' && (
            <>
              <div className="mb-4 flex items-center gap-4">
                <button
                  type="button"
                  onClick={() => setDataSource(dataSource === 'sample' ? 'real' : 'sample')}
                  disabled={isLoading}
                  className="rounded bg-blue-500 px-4 py-2 text-white hover:bg-blue-600 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {isLoading
                    ? 'Loading...'
                    : dataSource === 'real'
                      ? 'Show Sample Data'
                      : 'Load GitHub Repos'}
                </button>
                {error && <span className="text-sm text-red-500">{error}</span>}
              </div>
              <JsonViewer
                json={json}
                showThemeToggle={true}
                codeOptions={{ enabled: true }}
                enableValidation={true}
              />
            </>
          )}

          {activeView === 'playground' && <EditorPlayground />}

          {activeView === 'diff' && (
            <>
              <div className="mb-4">
                <p className="text-muted-foreground text-sm">
                  Compare two JSON structures to see what changed
                </p>
              </div>
              <DiffViewer
                left={beforeData}
                right={afterData}
                leftLabel="Before (v1.0)"
                rightLabel="After (v2.0)"
                viewMode="side-by-side"
                showUnchanged={false}
                expandDepth={2}
              />
            </>
          )}
        </div>
      </div>
    </ThemeProvider>
  );
}

export default App;
