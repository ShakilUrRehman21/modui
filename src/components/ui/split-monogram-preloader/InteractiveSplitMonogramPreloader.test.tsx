import React from 'react';
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { InteractiveSplitMonogramPreloader } from './InteractiveSplitMonogramPreloader';

describe('InteractiveSplitMonogramPreloader', () => {
  it('renders split wordmark halves and accessible progress status', () => {
    render(
      <InteractiveSplitMonogramPreloader
        wordmark="MODUI"
        statusLabel="Loading"
        preview
      />
    );
    expect(screen.getAllByText('MODUI')).toHaveLength(2);
    expect(screen.getByRole('status')).toHaveTextContent(/loading · 64%/i);
  });

  it('hides counter when showCounter is false', () => {
    render(
      <InteractiveSplitMonogramPreloader
        wordmark="BRAND"
        showCounter={false}
        preview
      />
    );
    expect(screen.getAllByText('BRAND')).toHaveLength(2);
    expect(screen.queryByText(/64%/)).not.toBeInTheDocument();
  });
});
