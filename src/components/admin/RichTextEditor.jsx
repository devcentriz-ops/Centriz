'use client';

import { useEffect, useState } from 'react';
import { EditorContent, useEditor, useEditorState } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import ImageExtension from '@tiptap/extension-image';
import {
  Bold, Heading2, Heading3, ImagePlus, Italic, Link2, List, ListOrdered, Minus, Redo2, TextQuote, Underline as UnderlineIcon, Undo2, Unlink,
} from 'lucide-react';
import { MediaPicker } from '@/components/admin/MediaPicker';
import { cn } from '@/lib/utils';

function Tool({ label, active, disabled, onClick, children }) {
  return (
    <button
      type="button"
      title={label}
      aria-label={label}
      aria-pressed={active || undefined}
      disabled={disabled}
      // Keep the text selection while clicking toolbar buttons
      onMouseDown={(e) => e.preventDefault()}
      onClick={onClick}
      className={cn(
        'inline-flex size-9 items-center justify-center rounded-md text-body transition-colors hover:bg-[#eceffa] hover:text-ink disabled:opacity-35',
        active && 'bg-ink text-white hover:bg-ink hover:text-white'
      )}
    >
      {children}
    </button>
  );
}

/** Formatted-text editor. `value` and `onChange` work with an HTML string. */
export function RichTextEditor({ value, onChange, placeholder = 'Write here…', minHeight = '9rem', images = true }) {
  const [picker, setPicker] = useState(false);

  const editor = useEditor({
    immediatelyRender: false, // required with server rendering
    extensions: [
      StarterKit.configure({
        heading: { levels: [2, 3, 4] },
        link: { openOnClick: false, autolink: true, defaultProtocol: 'https' },
      }),
      ImageExtension,
    ],
    content: value || '',
    editorProps: { attributes: { class: 'tiptap prose-cz', 'data-placeholder': placeholder } },
    onUpdate: ({ editor: ed }) => onChange(ed.isEmpty ? '' : ed.getHTML()),
  });

  // Follow changes made outside the editor (for example when a saved post finishes loading)
  useEffect(() => {
    if (!editor) return;
    const current = editor.isEmpty ? '' : editor.getHTML();
    if ((value || '') !== current) editor.commands.setContent(value || '', { emitUpdate: false });
  }, [value, editor]);

  const state = useEditorState({
    editor,
    selector: ({ editor: ed }) =>
      ed
        ? {
            bold: ed.isActive('bold'),
            italic: ed.isActive('italic'),
            underline: ed.isActive('underline'),
            h2: ed.isActive('heading', { level: 2 }),
            h3: ed.isActive('heading', { level: 3 }),
            bullet: ed.isActive('bulletList'),
            ordered: ed.isActive('orderedList'),
            quote: ed.isActive('blockquote'),
            link: ed.isActive('link'),
            canUndo: ed.can().undo(),
            canRedo: ed.can().redo(),
          }
        : null,
  });

  if (!editor) {
    return <div className="rounded-lg border border-[#cfd4e4] bg-white" style={{ minHeight: `calc(${minHeight} + 2.75rem)` }} />;
  }

  function setLink() {
    const previous = editor.getAttributes('link').href || '';
    const url = window.prompt('Link address (a page path like /contact, or a full https:// URL)', previous);
    if (url === null) return;
    if (url.trim() === '') return editor.chain().focus().extendMarkRange('link').unsetLink().run();
    editor.chain().focus().extendMarkRange('link').setLink({ href: url.trim() }).run();
  }

  const chain = () => editor.chain().focus();

  return (
    <div className="adm-editor overflow-hidden rounded-lg border border-[#cfd4e4] bg-white focus-within:border-royal focus-within:shadow-[0_0_0_3px_rgb(43_58_159/0.15)]">
      <div className="flex flex-wrap items-center gap-0.5 border-b border-line bg-[#f8f9fd] px-1.5 py-1.5" role="toolbar" aria-label="Formatting">
        <Tool label="Bold" active={state?.bold} onClick={() => chain().toggleBold().run()}><Bold className="size-4" /></Tool>
        <Tool label="Italic" active={state?.italic} onClick={() => chain().toggleItalic().run()}><Italic className="size-4" /></Tool>
        <Tool label="Underline" active={state?.underline} onClick={() => chain().toggleUnderline().run()}><UnderlineIcon className="size-4" /></Tool>
        <span className="mx-1 h-5 w-px bg-line" aria-hidden="true" />
        <Tool label="Heading" active={state?.h2} onClick={() => chain().toggleHeading({ level: 2 }).run()}><Heading2 className="size-4" /></Tool>
        <Tool label="Subheading" active={state?.h3} onClick={() => chain().toggleHeading({ level: 3 }).run()}><Heading3 className="size-4" /></Tool>
        <Tool label="Bulleted list" active={state?.bullet} onClick={() => chain().toggleBulletList().run()}><List className="size-4" /></Tool>
        <Tool label="Numbered list" active={state?.ordered} onClick={() => chain().toggleOrderedList().run()}><ListOrdered className="size-4" /></Tool>
        <Tool label="Quote" active={state?.quote} onClick={() => chain().toggleBlockquote().run()}><TextQuote className="size-4" /></Tool>
        <Tool label="Divider line" onClick={() => chain().setHorizontalRule().run()}><Minus className="size-4" /></Tool>
        <span className="mx-1 h-5 w-px bg-line" aria-hidden="true" />
        <Tool label="Add or edit link" active={state?.link} onClick={setLink}><Link2 className="size-4" /></Tool>
        {state?.link && <Tool label="Remove link" onClick={() => chain().unsetLink().run()}><Unlink className="size-4" /></Tool>}
        {images && <Tool label="Insert image" onClick={() => setPicker(true)}><ImagePlus className="size-4" /></Tool>}
        <span className="ml-auto flex">
          <Tool label="Undo" disabled={!state?.canUndo} onClick={() => chain().undo().run()}><Undo2 className="size-4" /></Tool>
          <Tool label="Redo" disabled={!state?.canRedo} onClick={() => chain().redo().run()}><Redo2 className="size-4" /></Tool>
        </span>
      </div>
      <div style={{ '--min-h': minHeight }} className="[&_.tiptap]:min-h-[var(--min-h)]">
        <EditorContent editor={editor} />
      </div>
      {images && (
        <MediaPicker
          open={picker}
          onClose={() => setPicker(false)}
          onSelect={(url, item) => chain().setImage({ src: url, alt: item?.alt || '' }).run()}
        />
      )}
    </div>
  );
}
