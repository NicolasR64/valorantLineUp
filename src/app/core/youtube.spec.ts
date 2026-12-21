import { lireTimestamp, urlIntegrationYoutube } from './youtube';

describe('urlIntegrationYoutube', () => {
  it('handles watch links with a timestamp', () => {
    expect(urlIntegrationYoutube('https://www.youtube.com/watch?v=AbCdEfGhIjK&t=90')).toBe(
      'https://www.youtube-nocookie.com/embed/AbCdEfGhIjK?start=90',
    );
  });

  it('handles youtu.be links with 1m30s', () => {
    expect(urlIntegrationYoutube('https://youtu.be/AbCdEfGhIjK?t=1m30s')).toBe(
      'https://www.youtube-nocookie.com/embed/AbCdEfGhIjK?start=90',
    );
  });

  it('handles shorts without a timestamp', () => {
    expect(urlIntegrationYoutube('https://youtube.com/shorts/AbCdEfGhIjK')).toBe(
      'https://www.youtube-nocookie.com/embed/AbCdEfGhIjK',
    );
  });

  it.each([
    undefined,
    '',
    'pas une url',
    'javascript:alert(1)',
    'https://evil.example/watch?v=AbCdEfGhIjK',
    'https://www.youtube.com/watch?v=trop-court',
    'https://www.youtube.com/watch?v=AbCdEfGhIjK%22onload',
  ])('rejects %s', (lien) => {
    expect(urlIntegrationYoutube(lien)).toBeNull();
  });
});

describe('lireTimestamp', () => {
  it('parses seconds and durations', () => {
    expect(lireTimestamp('42')).toBe(42);
    expect(lireTimestamp('1h2m3s')).toBe(3723);
    expect(lireTimestamp(null)).toBe(0);
    expect(lireTimestamp('abc')).toBe(0);
  });
});
