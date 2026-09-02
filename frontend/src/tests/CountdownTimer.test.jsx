import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import CountdownTimer from '../components/CountdownTimer';

describe('CountdownTimer', () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it("n'affiche rien sans date de fin", () => {
    const { container } = render(<CountdownTimer endDate={null} />);
    expect(container).toBeEmptyDOMElement();
  });

  it("n'affiche rien si la date de fin est déjà passée", () => {
    const past = new Date(Date.now() - 3600000).toISOString();
    const { container } = render(<CountdownTimer endDate={past} />);
    expect(container).toBeEmptyDOMElement();
  });

  it('affiche le temps restant pour une date future', () => {
    const future = new Date(Date.now() + 3661000).toISOString(); // ~1h01m01s
    render(<CountdownTimer endDate={future} />);
    // Le format est HH:MM:SS ; on vérifie juste qu'un minuteur avec ":" apparaît.
    expect(screen.getByText(/\d{2}:\d{2}:\d{2}/)).toBeInTheDocument();
  });
});
