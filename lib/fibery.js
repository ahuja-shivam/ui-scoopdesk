/**
 * Server-side Fibery API client.
 * Never import this from a 'use client' component — use the /api/* route handlers instead.
 */

const FIBERY_BASE = 'https://scooper.fibery.io';

function authHeader() {
  return { Authorization: `Token ${process.env.FIBERY_API_KEY}` };
}

/** Run one or more Fibery commands. Returns the full array response. */
async function cmd(commands) {
  const res = await fetch(`${FIBERY_BASE}/api/commands`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...authHeader() },
    body: JSON.stringify(commands),
    cache: 'no-store',
  });
  if (!res.ok) {
    const text = await res.text().catch(() => '');
    throw new Error(`Fibery HTTP ${res.status}: ${text}`);
  }
  const data = await res.json();
  // Fibery returns success:false at the application level even on HTTP 200
  for (const entry of data) {
    if (entry.success === false) {
      throw new Error(entry.result?.message ?? 'Fibery query failed');
    }
  }
  return data;
}

/** Fetch a Fibery document's content by its secret.
 *  format: 'md' (default) | 'html'
 */
async function getDoc(secret, format = 'md') {
  if (!secret) return '';
  try {
    const res = await fetch(`${FIBERY_BASE}/api/documents/${secret}?format=${format}`, {
      headers: authHeader(),
      cache: 'no-store',
    });
    if (!res.ok) return '';
    const { content } = await res.json();
    return content ?? '';
  } catch {
    return '';
  }
}

/** Write content to a Fibery document by its secret.
 *  format: 'md' (default, plain text / markdown) | 'html'
 */
async function putDoc(secret, content, format = 'md') {
  if (!secret || !content) return;
  await fetch(`${FIBERY_BASE}/api/documents/${secret}?format=${format}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json', ...authHeader() },
    body: JSON.stringify({ content }),
    cache: 'no-store',
  });
}

// ─── Field ID constants (from schema) ───────────────────────

const STATUS_ID = {
  Open:        '64424c5f-dac9-4b25-9907-437dfdc4e8f0', // To Do
  'In Progress': 'db2be4c2-6b2d-4ca6-bd23-1f736259c85a',
  'On Hold':   '51642ab0-10da-11f1-acab-7f2e250b1b56', // Pending/Blocked
  Resolved:    '35d87d1f-18f8-4a80-b1cc-18f99c68ef6b', // Done
  Closed:      '8173b621-e741-11f0-b4d8-5dabb3c6faba', // Archived
};

const PRIORITY_ID = {
  Critical: '23e60c71-fae1-11f0-8a1b-f7b71fb33898', // Highest
  High:     '1f1634e0-fae1-11f0-8a1b-f7b71fb33898',
  Medium:   '26237951-fae1-11f0-8a1b-f7b71fb33898',
  Low:      '274b7e91-fae1-11f0-8a1b-f7b71fb33898',
};

// ─── Value mappings ──────────────────────────────────────────

const STATUS_IN = {
  'To Do':          'Open',
  'Review':         'Open',
  'In Progress':    'In Progress',
  'Pending/Blocked':'On Hold',
  'Done':           'Resolved',
  'Archived':       'Closed',
};

const PRIORITY_IN = {
  Highest: 'Critical',
  High:    'High',
  Medium:  'Medium',
  Low:     'Low',
};

// ─── Shared query select ─────────────────────────────────────

const TASK_LIST_SELECT = {
  id:        'fibery/id',
  publicId:  'fibery/public-id',
  created:   'fibery/creation-date',
  updated:   'fibery/modification-date',
  title:     'Management Space/Name',
  status:    ['Management Space/Status',   'enum/name'],
  priority:  ['Management Space/Priority', 'enum/name'],
  project:   ['Management Space/Related Project', 'Management Space/Name'],
  client:    ['Management Space/Related Client',  'Management Space/Name'],
  descSnippet: ['Management Space/Description', 'Collaboration~Documents/Snippet'],
  assignees: {
    'q/from':   'Management Space/Assigned To',
    'q/select': { name: 'user/name' },
    'q/limit':  3,
  },
};

function mapTask(t) {
  return {
    id:        `SCP-${t.publicId}`,
    fiberyId:  t.id,
    publicId:  t.publicId,
    title:     t.title || '(Untitled)',
    status:    STATUS_IN[t.status]   ?? 'Open',
    priority:  PRIORITY_IN[t.priority] ?? 'Medium',
    category:  t.project   ?? 'General',
    created:   t.created,
    updated:   t.updated,
    client:    t.client    ?? null,
    agent:     t.assignees?.[0]?.name ?? 'Unassigned',
    description: (t.descSnippet ?? '').trim(),
  };
}

// ─── Public API ──────────────────────────────────────────────

/** List all Fibery clients, alphabetically. */
export async function listClients() {
  const [res] = await cmd([{
    command: 'fibery.entity/query',
    args: {
      query: {
        'q/from':     'Management Space/Client',
        'q/select':   { id: 'fibery/id', name: 'Management Space/Name' },
        'q/order-by': [[['Management Space/Name'], 'q/asc']],
        'q/limit':    200,
      },
    },
  }]);
  return res.result.map((c) => ({ id: c.id, name: c.name })).filter((c) => c.name);
}

/** List all Fibery projects, alphabetically. */
export async function listProjects() {
  const [res] = await cmd([{
    command: 'fibery.entity/query',
    args: {
      query: {
        'q/from':     'Management Space/Project',
        'q/select':   { id: 'fibery/id', name: 'Management Space/Name' },
        'q/order-by': [[['Management Space/Name'], 'q/asc']],
        'q/limit':    200,
      },
    },
  }]);
  return res.result.map((p) => ({ id: p.id, name: p.name })).filter((p) => p.name);
}

/**
 * List tasks, newest-updated first.
 * Pass projectName to scope results to tasks whose Related Project matches.
 */
export async function listIssues(projectName) {
  const query = {
    'q/from':     'Management Space/Task',
    'q/select':   TASK_LIST_SELECT,
    'q/order-by': [[['fibery/modification-date'], 'q/desc']],
    'q/limit':    200,
  };

  const args = { query };

  if (projectName) {
    query['q/where'] = ['q/equals-ignoring-case?', ['Management Space/Related Project', 'Management Space/Name'], '$project'];
    args.params = { '$project': projectName };
  }

  const [res] = await cmd([{ command: 'fibery.entity/query', args }]);
  return res.result.map(mapTask);
}

/** Fetch a single task (with full description + comments) by Fibery public-id. */
export async function getIssue(publicId) {
  const [res] = await cmd([{
    command: 'fibery.entity/query',
    args: {
      query: {
        'q/from': 'Management Space/Task',
        'q/select': {
          id:        'fibery/id',
          publicId:  'fibery/public-id',
          created:   'fibery/creation-date',
          updated:   'fibery/modification-date',
          title:     'Management Space/Name',
          status:    ['Management Space/Status',   'enum/name'],
          priority:  ['Management Space/Priority', 'enum/name'],
          project:   ['Management Space/Related Project', 'Management Space/Name'],
          client:    ['Management Space/Related Client',  'Management Space/Name'],
          descSecret: ['Management Space/Description', 'Collaboration~Documents/secret'],
          assignees: { 'q/from': 'Management Space/Assigned To', 'q/select': { name: 'user/name' }, 'q/limit': 3 },
          comments: {
            'q/from':     'comments/comments',
            'q/select': {
              id:      'fibery/id',
              secret:  'comment/document-secret',
              created: 'fibery/creation-date',
              author:  ['fibery/created-by', 'user/name'],
            },
            'q/order-by': [[['fibery/creation-date'], 'q/asc']],
            'q/limit': 100,
          },
        },
        'q/where': ['=', ['fibery/public-id'], '$id'],
        'q/limit': 1,
      },
      params: { '$id': publicId },
    },
  }]);

  const task = res.result[0];
  if (!task) return null;

  // Fetch description + all comment docs in parallel.
  // Keep secrets aligned 1-to-1 with task.comments (getDoc handles null/empty secrets).
  const commentSecrets = (task.comments ?? []).map((c) => c.secret);
  const [descriptionHtml, descriptionMd, ...commentTexts] = await Promise.all([
    getDoc(task.descSecret, 'html'),
    getDoc(task.descSecret, 'md'),
    ...commentSecrets.map((s) => getDoc(s, 'md')),
  ]);

  const comments = (task.comments ?? [])
    .map((c, i) => ({
      id:    c.id,
      ts:    c.created,
      actor: c.author ?? 'Scooper Team',
      text:  (commentTexts[i] ?? '').trim(),
    }))
    .filter((c) => c.text); // skip empty docs

  return {
    ...mapTask({ ...task, descSnippet: descriptionHtml }),
    description:   descriptionHtml.trim(),
    descriptionMd: descriptionMd.trim(),
    comments,
  };
}

/**
 * Update an existing task — only priority and/or description.
 * fiberyId — the task's fibery/id (UUID).
 */
export async function updateIssue(fiberyId, { priority, description }) {
  // 1. Update priority enum if provided
  if (priority) {
    await cmd([{
      command: 'fibery.entity/update',
      args: {
        type: 'Management Space/Task',
        entity: {
          'fibery/id':                 fiberyId,
          'Management Space/Priority': { 'fibery/id': PRIORITY_ID[priority] ?? PRIORITY_ID.Medium },
        },
      },
    }]);
  }

  // 2. Overwrite description document if provided
  if (description !== undefined) {
    const [fetchRes] = await cmd([{
      command: 'fibery.entity/query',
      args: {
        query: {
          'q/from':   'Management Space/Task',
          'q/select': { descSecret: ['Management Space/Description', 'Collaboration~Documents/secret'] },
          'q/where':  ['=', ['fibery/id'], '$id'],
          'q/limit':  1,
        },
        params: { '$id': fiberyId },
      },
    }]);
    const descSecret = fetchRes.result[0]?.descSecret;
    if (descSecret && description.trim()) await putDoc(descSecret, description.trim(), 'html');
  }
}

/** Look up a client's Fibery UUID by its display name. Returns null if not found. */
async function findClientId(clientName) {
  if (!clientName) return null;
  const [res] = await cmd([{
    command: 'fibery.entity/query',
    args: {
      query: {
        'q/from':   'Management Space/Client',
        'q/select': { id: 'fibery/id' },
        'q/where':  ['=', ['Management Space/Name'], '$name'],
        'q/limit':  1,
      },
      params: { '$name': clientName },
    },
  }]);
  return res.result[0]?.id ?? null;
}

/** Look up a project's Fibery UUID by its display name. Returns null if not found. */
async function findProjectId(projectName) {
  if (!projectName) return null;
  const [res] = await cmd([{
    command: 'fibery.entity/query',
    args: {
      query: {
        'q/from':   'Management Space/Project',
        'q/select': { id: 'fibery/id' },
        'q/where':  ['q/equals-ignoring-case?', ['Management Space/Name'], '$name'],
        'q/limit':  1,
      },
      params: { '$name': projectName },
    },
  }]);
  return res.result[0]?.id ?? null;
}

/** Create a new task in Fibery. Returns { id, fiberyId, publicId }. */
export async function createIssue({ title, category, priority, description, projectName }) {
  // 1. Look up client + project IDs in parallel so we can set both relations
  const [clientId, projectId] = await Promise.all([
    findClientId(category),
    findProjectId(projectName ?? category),
  ]);

  // 2. Create the task entity — response includes fibery/public-id directly
  const entity = {
    'Management Space/Name':     title,
    'Management Space/Priority': { 'fibery/id': PRIORITY_ID[priority] ?? PRIORITY_ID.Medium },
    'Management Space/Status':   { 'fibery/id': STATUS_ID.Open },
  };
  if (clientId)  entity['Management Space/Related Client']  = { 'fibery/id': clientId };
  if (projectId) entity['Management Space/Related Project'] = { 'fibery/id': projectId };

  const [createRes] = await cmd([{
    command: 'fibery.entity/create',
    args: { type: 'Management Space/Task', entity },
  }]);

  const fiberyId = createRes.result['fibery/id'];
  const publicId = createRes.result['fibery/public-id']; // already in the create response

  // 3. Fetch description document secret (query by publicId — text field, always works)
  const [fetchRes] = await cmd([{
    command: 'fibery.entity/query',
    args: {
      query: {
        'q/from':   'Management Space/Task',
        'q/select': { descSecret: ['Management Space/Description', 'Collaboration~Documents/secret'] },
        'q/where':  ['=', ['fibery/public-id'], '$id'],
        'q/limit':  1,
      },
      params: { '$id': publicId },
    },
  }]);

  const descSecret = fetchRes.result[0]?.descSecret;

  // 3. Write description as HTML (Quill output); prepend category badge
  const categoryHtml = category
    ? `<p><strong>Category:</strong> ${category}</p>`
    : '';
  const body = `${categoryHtml}${description ?? ''}`;

  if (descSecret && body.trim()) {
    await putDoc(descSecret, body, 'html');
  }

  return {
    id:       `SCP-${publicId}`,
    fiberyId,
    publicId,
  };
}

/**
 * Add a comment to a task.
 * taskFiberyId — the task's fibery/id (UUID).
 * text         — plain text from the portal user.
 * authorName   — display name for the comment prefix.
 */
export async function addComment(taskFiberyId, text, authorName) {
  // Fibery requires comment/document-secret at creation time — generate it upfront.
  const { randomUUID } = await import('crypto');
  const docSecret = randomUUID();

  // 1. Create comment entity with the pre-generated document secret
  const [createRes] = await cmd([{
    command: 'fibery.entity/create',
    args: {
      type: 'comments/comment',
      entity: { 'comment/document-secret': docSecret },
    },
  }]);

  const commentId = createRes.result['fibery/id'];

  // 2. Link comment to task's comments collection
  await cmd([{
    command: 'fibery.entity/add-collection-items',
    args: {
      type:   'Management Space/Task',
      field:  'comments/comments',
      entity: { 'fibery/id': taskFiberyId },
      items:  [{ 'fibery/id': commentId }],
    },
  }]);

  // 3. Write comment content using the secret we already know
  const content = authorName ? `**${authorName}:** ${text}` : text;
  await putDoc(docSecret, content);

  return {
    id:    commentId,
    ts:    new Date().toISOString(),
    actor: authorName || 'Portal User',
    text:  content,   // includes **Name:** prefix so isYou detection works in the UI
  };
}
