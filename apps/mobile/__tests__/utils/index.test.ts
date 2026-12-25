import { cn } from '~/utils';

describe('cn (class name helper)', () => {
  it('merges conflicting tailwind classes via twMerge', () => {
    expect(cn('p-2', 'p-4')).toBe('p-4');
  });
});
