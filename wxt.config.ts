import { defineConfig } from 'wxt';

export default defineConfig({
  manifest: {
    name: 'LinkLift – Copy Link as Markdown',
    short_name: 'LinkLift',
    description:
      'Copy the current page as a Markdown, rich text, HTML or plain link in one click. Removes tracking parameters.',
    permissions: ['activeTab', 'storage'],
    action: { default_title: 'Copy a link to this page' },
    commands: {
      _execute_action: {
        suggested_key: { default: 'Alt+Shift+C', mac: 'Alt+Shift+C' },
      },
    },
  },
});
