import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { App } from './App';
import { selectDataSource } from './dataSource';

afterEach(cleanup);

const teste = selectDataSource('?dados=teste');

function pick(label: string, option: string, index = 0) {
  fireEvent.change(screen.getAllByLabelText(label)[index], {
    target: { value: screen.getAllByRole('option', { name: option })[0].getAttribute('value') },
  });
}

function blockToggle(name: string) {
  fireEvent.click(screen.getByRole('checkbox', { name }));
}

describe('App — interface com o grafo de teste', () => {
  it('estado inicial sem consulta', () => {
    render(<App source={teste} />);
    expect(screen.getByText('Nenhuma rota consultada ainda.')).toBeTruthy();
  });

  it('entrada incompleta mostra aviso', () => {
    render(<App source={teste} />);
    fireEvent.click(screen.getByRole('button', { name: 'Buscar rota' }));
    expect(screen.getByText(/Escolha a origem e o destino/)).toBeTruthy();
  });

  it('rota A → F, desvio após bloqueio, sem rota e restauração', () => {
    render(<App source={teste} />);
    pick('Origem', 'Local A (teste)');
    pick('Destino', 'Local F (teste)');
    fireEvent.click(screen.getByRole('button', { name: 'Buscar rota' }));
    const list = () => within(document.querySelector('.route-list') as HTMLElement).getAllByRole('listitem').map((li) => li.textContent);
    expect(screen.getByText('Rota com 3 trechos')).toBeTruthy();
    expect(list()).toEqual(['Local A (teste)', 'Local B (teste)', 'Local C (teste)', 'Local F (teste)']);

    // RF07: consulta ativa é recalculada após bloqueio.
    blockToggle('Local B (teste) ↔ Local C (teste)');
    expect(list()).toEqual(['Local A (teste)', 'Local D (teste)', 'Local E (teste)', 'Local F (teste)']);

    blockToggle('Local B (teste) ↔ Local C (teste)');
    blockToggle('Local C (teste) ↔ Local F (teste)');
    blockToggle('Local E (teste) ↔ Local F (teste)');
    expect(screen.getByText('Sem rota')).toBeTruthy();
    expect(document.querySelector('.edge--route')).toBeNull();

    fireEvent.click(screen.getByRole('button', { name: 'Restaurar caminhos' }));
    expect(list()).toEqual(['Local A (teste)', 'Local B (teste)', 'Local C (teste)', 'Local F (teste)']);
  });

  it('trocar o destino limpa a rota até nova consulta', () => {
    render(<App source={teste} />);
    pick('Origem', 'Local A (teste)');
    pick('Destino', 'Local F (teste)');
    fireEvent.click(screen.getByRole('button', { name: 'Buscar rota' }));
    pick('Destino', 'Local E (teste)');
    expect(screen.getByText('Nenhuma rota consultada ainda.')).toBeTruthy();
  });

  it('DFS após isolamento lista F como inalcançável', () => {
    render(<App source={teste} />);
    fireEvent.click(screen.getByRole('tab', { name: 'Consultar alcance' }));
    pick('Origem', 'Local A (teste)', 1);
    blockToggle('Local C (teste) ↔ Local F (teste)');
    blockToggle('Local E (teste) ↔ Local F (teste)');
    fireEvent.click(screen.getByRole('button', { name: 'Consultar alcance' }));
    expect(screen.getByText(/Alcançáveis \(5\)/)).toBeTruthy();
    expect(screen.getByText(/Inalcançáveis \(1\)/)).toBeTruthy();
  });

  it('todos os caminhos bloqueados mostra aviso', () => {
    render(<App source={teste} />);
    for (const cb of screen.getAllByRole('checkbox')) fireEvent.click(cb);
    expect(screen.getByText(/Todos os caminhos estão bloqueados/)).toBeTruthy();
  });
});

describe('App — outros dados', () => {
  it('grafo inválido mostra erro e desativa consultas', () => {
    render(<App source={selectDataSource('?dados=invalido')} />);
    expect(screen.getByRole('alert').textContent).toMatch(/dados do grafo são inválidos/);
    expect((screen.getByRole('button', { name: 'Buscar rota' }) as HTMLButtonElement).disabled).toBe(true);
  });

  it('mapa do campus abre com o aviso de mapa esquemático', () => {
    render(<App source={selectDataSource('')} />);
    expect(screen.getAllByText(/Mapa esquemático acadêmico inspirado no campus UnB Gama/).length).toBeGreaterThan(0);
    expect(screen.queryByRole('alert')).toBeNull();
  });
});
