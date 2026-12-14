import { defineConfig } from "vite";
import { devtools } from "@tanstack/devtools-vite";

import { tanstackStart } from "@tanstack/react-start/plugin/vite";

import viteReact from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { nitro } from "nitro/vite";

// Replaces Node's "assert" inside pre-bundled dependencies (snack-sdk)
const ASSERT_ID = "\0assert-shim";

const assertShim = {
	name: "assert-shim",
	resolveId(source: string) {
		if (source === "assert") return ASSERT_ID;
		return null;
	},
	load(id: string) {
		if (id === ASSERT_ID) {
			return `
        function assert(cond, msg) {
          if (!cond) throw new Error(msg || 'Assertion failed')
        }
        export const ok = assert
        export default assert
      `;
		}
		return null;
	},
};

const config = defineConfig({
	resolve: { tsconfigPaths: true },
	optimizeDeps: {
		include: ["snack-sdk"],
		rolldownOptions: {
			plugins: [assertShim],
		},
	},
	plugins: [devtools(), nitro(), tailwindcss(), tanstackStart(), viteReact()],
});

export default config;
