const client = {
  removeQueries: (_opts?: unknown) => {},
  cancelQueries: async () => {},
  invalidateQueries: async () => {},
  clear: () => {},
};
export function useQueryClient() {
  return client;
}
