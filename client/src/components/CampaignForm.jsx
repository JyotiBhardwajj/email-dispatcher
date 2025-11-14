import React, { useState } from "react";
import DOMPurify from "dompurify";
import API from "../api";
import { useNavigate } from "react-router-dom";
import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Image from "@tiptap/extension-image";
import Link from "@tiptap/extension-link";

export default function CampaignForm() {
  const [form, setForm] = useState({ title: "", subject: "" });
  const nav = useNavigate();

  // TipTap editor instance
  const editor = useEditor({
    extensions: [StarterKit, Image, Link],
    content: "<p>Write your campaign body here...</p>",
  });

  const submit = async (e) => {
    e.preventDefault();
    const body = editor.getHTML(); // get HTML content
    await API.post("/campaigns", { ...form, body });
    alert("Campaign created!");
    nav("/");
  };

  return (
    <div className="max-w-2xl mx-auto mt-10 bg-white rounded-xl shadow-lg border border-indigo-100 p-8">
      <h2 className="text-2xl font-bold text-indigo-700 mb-6 text-center">
        Create Campaign
      </h2>

      <form onSubmit={submit} className="space-y-5">
        {/* Title */}
        <input
          type="text"
          placeholder="Title"
          value={form.title}
          onChange={(e) => setForm({ ...form, title: e.target.value })}
          required
          className="w-full border border-gray-300 rounded-md px-4 py-2 focus:ring-2 focus:ring-indigo-400"
        />

        {/* Subject */}
        <input
          type="text"
          placeholder="Subject"
          value={form.subject}
          onChange={(e) => setForm({ ...form, subject: e.target.value })}
          required
          className="w-full border border-gray-300 rounded-md px-4 py-2 focus:ring-2 focus:ring-indigo-400"
        />

        {/* Toolbar */}
        {editor && (
          <div className="flex gap-2 mb-2">
            <button
              type="button"
              onClick={() => editor.chain().focus().toggleBold().run()}
              className={`px-2 py-1 rounded ${
                editor.isActive("bold")
                  ? "bg-indigo-600 text-white"
                  : "bg-gray-200"
              }`}
            >
              Bold
            </button>
            <button
              type="button"
              onClick={() => editor.chain().focus().toggleItalic().run()}
              className={`px-2 py-1 rounded ${
                editor.isActive("italic")
                  ? "bg-indigo-600 text-white"
                  : "bg-gray-200"
              }`}
            >
              Italic
            </button>
            <button
              type="button"
              onClick={() =>
                editor
                  .chain()
                  .focus()
                  .setLink({ href: "https://example.com" })
                  .run()
              }
              className="px-2 py-1 rounded bg-gray-200"
            >
              Link
            </button>
            <button
              type="button"
              onClick={() =>
                editor
                  .chain()
                  .focus()
                  .setImage({ src: "https://placekitten.com/200/300" })
                  .run()
              }
              className="px-2 py-1 rounded bg-gray-200"
            >
              Image
            </button>
          </div>
        )}

        {/* TipTap Editor */}
        <div className="border rounded-md p-2 min-h-[150px]">
          <EditorContent editor={editor} />
        </div>
        
        
{/* Preview Section */}
<div className="mt-6">
  <h3 className="text-lg font-semibold text-indigo-700 mb-2">Live Preview</h3>
  <div
    className="border rounded-md p-4 bg-gray-50"
    dangerouslySetInnerHTML={{
      __html: DOMPurify.sanitize(editor ? editor.getHTML() : form.body),
    }}
  />
</div>
{/* 🔹 Schedule field goes here */}
<div className="relative">
    <input
      type="datetime-local"
      id="scheduledAt"
      value={form.scheduledAt || ""}
      onChange={(e) => setForm({ ...form, scheduledAt: e.target.value })}
      placeholder=" "
      className="peer w-full border border-gray-300 rounded-md px-3 pt-5 pb-2 focus:outline-none focus:ring-2 focus:ring-indigo-400"
    />
    <label
      htmlFor="scheduledAt"
      className="absolute left-3 top-2 text-gray-500 text-sm transition-all
                 peer-placeholder-shown:top-5 peer-placeholder-shown:text-gray-400
                 peer-placeholder-shown:text-base peer-focus:top-2 peer-focus:text-sm peer-focus:text-indigo-500"
    >
      Schedule (optional)
    </label>
  </div>

        {/* Submit */}
        <button
          type="submit"
          className="w-full bg-indigo-600 text-white font-semibold py-2 rounded-md hover:bg-indigo-700 transition"
        >
          Create
        </button>
      </form>
    </div>
  );
}