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
          files: {
            'q/from':   'Management Space/Files',
            'q/select': {
              id:          'fibery/id',
              name:        'fibery/name',
              contentType: 'fibery/content-type',
              size:        'fibery/content-length',
            },
            'q/limit': 50,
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
    ...commentSecrets.map((s) => getDoc(s, 'html')),
  ]);

  const comments = (task.comments ?? [])
    .map((c, i) => ({
      id:    c.id,
      ts:    c.created,
      actor: c.author ?? 'Scooper Team',
      text:  proxyFileUrls((commentTexts[i] ?? '').trim()),
    }))
    .filter((c) => c.text); // skip empty docs

  return {
    ...mapTask({ ...task, descSnippet: descriptionHtml }),
    description:   proxyFileUrls(descriptionHtml.trim()),
    descriptionMd: descriptionMd.trim(),
    comments,
    attachments: task.files ?? [],
  };
}

/**
 * Rewrite Fibery's own file URLs to the portal's session-authed proxy so a
 * browser (which has no Fibery API token) can load inline images / file links
 * embedded in rich text. See app/api/fibery-file/[secret]/route.js.
 *
 * Fibery stores file URLs two ways: absolute (`https://…/api/files/{secret}`,
 * as written by our API) and relative (`/api/files/{secret}`, as produced when
 * a file is embedded through Fibery's own UI). Handle both — absolute first so
 * the relative pass doesn't rewrite the host-qualified form into a still-Fibery
 * path.
 */
function proxyFileUrls(html) {
  return html
    .replaceAll(`${FIBERY_BASE}/api/files/`, '/api/fibery-file/')
    .replaceAll('/api/files/', '/api/fibery-file/');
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
export async function createIssue({ title, category, priority, description, projectName, clientName }) {
  // 1. Look up client + project IDs in parallel so we can set both relations
  const [clientId, projectId] = await Promise.all([
    findClientId(clientName),
    findProjectId(projectName ?? clientName),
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

/** Upload raw file bytes to Fibery's file storage. Returns { fiberyId, name, contentType, size, secret }. */
export async function uploadFile(buffer, filename, contentType) {
  const form = new FormData();
  form.append('file', new Blob([buffer], { type: contentType || 'application/octet-stream' }), filename);

  const res = await fetch(`${FIBERY_BASE}/api/files`, {
    method: 'POST',
    headers: authHeader(),
    body: form,
  });
  if (!res.ok) {
    const text = await res.text().catch(() => '');
    throw new Error(`Fibery file upload HTTP ${res.status}: ${text}`);
  }
  const data = await res.json();
  return {
    fiberyId:    data['fibery/id'],
    name:        data['fibery/name'],
    contentType: data['fibery/content-type'],
    size:        data['fibery/content-length'],
    secret:      data['fibery/secret'],
  };
}

/** Attach already-uploaded files (by their fibery/id) to a task's Files field. */
export async function attachFiles(taskFiberyId, fileIds) {
  if (!fileIds?.length) return;
  await cmd([{
    command: 'fibery.entity/add-collection-items',
    args: {
      type:   'Management Space/Task',
      field:  'Management Space/Files',
      entity: { 'fibery/id': taskFiberyId },
      items:  fileIds.map((id) => ({ 'fibery/id': id })),
    },
  }]);
}

/**
 * Look up one attachment's download secret + metadata by task + file id.
 * Fibery only resolves a file's `name`/`secret` when queried *through* the
 * collection field that owns it (e.g. a task's Files field) — querying
 * `fibery/file` directly by id returns those fields as null.
 */
export async function getAttachment(taskFiberyId, fileId) {
  const [res] = await cmd([{
    command: 'fibery.entity/query',
    args: {
      query: {
        'q/from':   'Management Space/Task',
        'q/select': {
          files: {
            'q/from':   'Management Space/Files',
            'q/select': {
              id:          'fibery/id',
              name:        'fibery/name',
              contentType: 'fibery/content-type',
              secret:      'fibery/secret',
            },
            'q/limit': 50,
          },
        },
        'q/where': ['=', ['fibery/id'], '$id'],
        'q/limit': 1,
      },
      params: { '$id': taskFiberyId },
    },
  }]);
  const files = res.result[0]?.files ?? [];
  return files.find((f) => f.id === fileId) ?? null;
}

/** Stream a file's raw bytes from Fibery by its storage secret. */
export async function downloadFile(secret) {
  const res = await fetch(`${FIBERY_BASE}/api/files/${secret}`, {
    headers: authHeader(),
    cache: 'no-store',
  });
  if (!res.ok) throw new Error(`Fibery file download HTTP ${res.status}`);
  return res;
}

function escapeHtml(s) {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

/**
 * Add a comment to a task, optionally with files embedded inline in the
 * comment's own rich-text body — mirroring how Fibery/Jira render uploads
 * inside a comment. Images become real inline `<img>` (Fibery normalises
 * these to an `imageBlock` node that keeps the file alive via the document
 * itself); non-image files become a link and are also attached to the task's
 * Files collection so they persist (a bare link is not a file reference).
 * Every file URL points at Fibery's own /api/files/{secret}; the portal
 * rewrites that host to a session-authed proxy on read (see getIssue).
 * taskFiberyId — the task's fibery/id (UUID).
 * text         — plain text from the portal user.
 * authorName   — display name for the comment prefix.
 * files        — already-uploaded files (from uploadFile): { fiberyId, name, contentType, secret }[]
 */
export async function addComment(taskFiberyId, text, authorName, files = []) {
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

  // 3. Non-image files are kept in the task's Files collection so Fibery
  // doesn't garbage-collect them (an inline `<img>` self-references its file,
  // but a plain link does not). Images stay out of the sidebar — they live
  // only inside the comment, like a native Fibery/Jira comment upload.
  const nonImageFiles = files.filter((f) => !(f.contentType ?? '').startsWith('image/'));
  await attachFiles(taskFiberyId, nonImageFiles.map((f) => f.fiberyId));

  // 4. Write comment content — author + text first, then each file: images
  // inline (renders in-place), other files as a labelled link.
  const textHtml = text ? escapeHtml(text).replace(/\n/g, '<br>') : '';
  const prefixHtml = authorName ? `<strong>${escapeHtml(authorName)}:</strong> ` : '';
  const attachmentsHtml = files
    .map((f) => {
      const url = `${FIBERY_BASE}/api/files/${f.secret}`;
      return (f.contentType ?? '').startsWith('image/')
        ? `<div><img src="${url}" alt="${escapeHtml(f.name)}"></div>`
        : `<p>📎 <a href="${url}">${escapeHtml(f.name)}</a></p>`;
    })
    .join('');
  const content = `<p>${prefixHtml}${textHtml}</p>${attachmentsHtml}`;
  await putDoc(docSecret, content, 'html');

  return {
    id:    commentId,
    ts:    new Date().toISOString(),
    actor: authorName || 'Portal User',
    // HTML; keeps the "<strong>Name:</strong>" prefix so isYou detection works
    // in the UI. Rewrite Fibery file URLs to the portal proxy so the optimistic
    // render (which uses this response, not a getIssue refetch) loads inline
    // images — matching what getIssue returns on a later page load.
    text:  proxyFileUrls(content),
  };
}
