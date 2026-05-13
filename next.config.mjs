/** @type {import('next').NextConfig} */
const nextConfig = {
  transpilePackages: [
    "@tiptap/react",
    "@tiptap/starter-kit",
    "@tiptap/extension-placeholder",
    "@tiptap/pm",
    "@tiptap/core",
  ],
};

export default nextConfig;

