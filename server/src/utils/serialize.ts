export const serializeDocument = (value: any) => {
  if (!value) return null;

  const plain = value.toObject ? value.toObject() : value;
  if (!plain || typeof plain !== 'object') return plain;

  const { _id, __v, ...rest } = plain;
  const normalized = { ...rest } as Record<string, any>;

  if (normalized.id === undefined && _id) {
    normalized.id = _id.toString();
  }

  return normalized;
};

export const serializeList = (values: any[] = []) => values.map((value) => serializeDocument(value)).filter(Boolean);
