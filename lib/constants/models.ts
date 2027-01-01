export const MODELS = [
  { label: "GPT-OSS 20B",           value: "openai/gpt-oss-20b",           about: "fast reasoning",    alias: "BBS/20B" },
  { label: "GPT-OSS 120B",          value: "openai/gpt-oss-120b",          about: "best reasoning",    alias: "BBS/120B" },
  { label: "Qwen 3.8 27B",          value: "qwen/qwen3.8-27b",             about: "reasoning + vision", alias: "BBS/Q3.8/27B" },
  { label: "GPT-OSS Safeguard 20B", value: "openai/gpt-oss-safeguard-20b", about: "safety reasoning",  alias: "BBS/SAFE/20B" },
];

export const defaultModel = "openai/gpt-oss-120b";