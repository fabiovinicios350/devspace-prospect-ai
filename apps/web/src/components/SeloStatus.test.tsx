import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { SeloStatus } from './SeloStatus';

const OITO = [
  'Não abordado',
  'Saudação enviada',
  'Aguardando responsável',
  'Em prospecção',
  'Em negociação',
  'Cliente conquistado',
  'Futuro cliente',
  'Não interessado',
];

describe('SeloStatus', () => {
  it('cada um dos 8 status tem o nome exato e o ícone na cor do status', () => {
    for (const status of OITO) {
      const { container, unmount } = render(<SeloStatus status={status} />);
      expect(screen.getByText(status)).toBeInTheDocument();
      expect(container.querySelector('svg')?.getAttribute('class')).toMatch(/text-st-/);
      unmount();
    }
  });

  it('status fora da lista aparece como está, com ícone neutro', () => {
    const { container } = render(<SeloStatus status="Outro" />);
    expect(screen.getByText('Outro')).toBeInTheDocument();
    expect(container.querySelector('svg')?.getAttribute('class')).toMatch(/text-muted/);
  });
});
