export interface GameModeImageUpload {
  readonly url: string;
  readonly key: string;
  readonly headers: Readonly<Record<string, string>>;
}

function record(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

export function decodeGameModeImageUpload(value: unknown): GameModeImageUpload {
  const data = record(value) ? value['data'] : undefined;
  if (
    !record(data) ||
    data['method'] !== 'PUT' ||
    typeof data['url'] !== 'string' ||
    !/^https?:\/\//i.test(data['url']) ||
    typeof data['key'] !== 'string' ||
    !data['key'] ||
    !record(data['headers']) ||
    !Object.values(data['headers']).every((item) => typeof item === 'string')
  )
    throw new TypeError('Invalid game mode image upload');
  return {
    url: data['url'],
    key: data['key'],
    headers: data['headers'] as Readonly<Record<string, string>>,
  };
}
