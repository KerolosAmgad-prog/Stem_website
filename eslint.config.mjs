import type { Config } from "eslint";
import next from "eslint-config-next/core-web-vitals";
import ts from "eslint-config-next/typescript";
const config: Config[] = [...next, ...ts];
export default config;
