import { describe, expect, it } from 'vitest';
import { siteMetadata } from './site-metadata';

describe('siteMetadata', () => {
  it('keeps pages out of search engines', () => {
    expect(siteMetadata.robots).toEqual({ index: false, follow: false });
  });
});
