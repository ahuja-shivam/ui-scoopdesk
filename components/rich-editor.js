'use client';

import { useEffect, useRef, useImperativeHandle, forwardRef } from 'react';

/**
 * Thin Quill v2 wrapper.
 * - Uncontrolled: `defaultValue` (HTML) is set once on mount.
 * - `onChange(html)` fires on every content change.
 * - Exposes `setHTML(html)` and `getHTML()` via ref for programmatic updates (AI draft).
 */
export const RichEditor = forwardRef(function RichEditor(
  { defaultValue = '', onChange, placeholder = '', minHeight = 180 },
  ref,
) {
  const containerRef = useRef(null);
  const quillRef     = useRef(null);
  const onChangeRef  = useRef(onChange);
  onChangeRef.current = onChange;

  useImperativeHandle(ref, () => ({
    getHTML: () => quillRef.current?.root.innerHTML ?? '',
    setHTML: (html) => {
      const q = quillRef.current;
      if (!q) return;
      q.clipboard.dangerouslyPasteHTML(html ?? '');
      onChangeRef.current?.(q.root.innerHTML);
    },
  }));

  useEffect(() => {
    let cancelled = false;

    (async () => {
      const { default: Quill } = await import('quill');
      if (cancelled || !containerRef.current || quillRef.current) return;

      const quill = new Quill(containerRef.current, {
        theme: 'snow',
        placeholder,
        modules: {
          toolbar: [
            ['bold', 'italic', 'underline', 'strike'],
            [{ list: 'bullet' }, { list: 'ordered' }],
            ['link', 'blockquote', 'code-block'],
            ['clean'],
          ],
        },
      });

      if (defaultValue) quill.clipboard.dangerouslyPasteHTML(defaultValue);

      quill.on('text-change', () => {
        onChangeRef.current?.(quill.root.innerHTML);
      });

      quillRef.current = quill;
    })();

    return () => { cancelled = true; };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div className="scp-quill-wrap">
      <div ref={containerRef} style={{ minHeight }} />
    </div>
  );
});
