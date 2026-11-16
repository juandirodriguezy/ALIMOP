import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import FiltrosAlimentos from '../../components/Filtros/FiltrosAlimentos';

describe('Componente - FiltrosAlimentos', () => {
    const defaultFiltros = {
        categoria: 'Todas',
        clase: 'Todas',
        minPrecio: '',
        maxPrecio: '',
        orden: 'recientes'
    };

    it('renderiza correctamente los controles de filtrado y el conteo de resultados', () => {
        const handleChange = vi.fn();
        const handleLimpiar = vi.fn();

        render(
            <FiltrosAlimentos
                filtros={defaultFiltros}
                onChangeFiltro={handleChange}
                onLimpiarFiltros={handleLimpiar}
                totalResultados={15}
            />
        );

        expect(screen.getByText(/filtros de búsqueda/i)).toBeInTheDocument();
        expect(screen.getByText('15')).toBeInTheDocument();
        expect(screen.getByText(/alimento\(s\) encontrado\(s\)/i)).toBeInTheDocument();
        expect(screen.getByRole('button', { name: /limpiar filtros/i })).toBeInTheDocument();

        // Inputs & selects
        expect(screen.getByLabelText(/categoría/i)).toBeInTheDocument();
        expect(screen.getByLabelText(/clase de alimento/i)).toBeInTheDocument();
        expect(screen.getByPlaceholderText('Min')).toBeInTheDocument();
        expect(screen.getByPlaceholderText('Max')).toBeInTheDocument();
        expect(screen.getByLabelText(/ordenar por/i)).toBeInTheDocument();
    });

    it('emite evento onChangeFiltro al cambiar la categoría', () => {
        const handleChange = vi.fn();

        render(
            <FiltrosAlimentos
                filtros={defaultFiltros}
                onChangeFiltro={handleChange}
                onLimpiarFiltros={vi.fn()}
                totalResultados={5}
            />
        );

        const selectCategoria = screen.getByLabelText(/categoría/i);
        fireEvent.change(selectCategoria, { target: { value: 'Proteina' } });

        expect(handleChange).toHaveBeenCalledWith('categoria', 'Proteina');
    });

    it('emite evento onChangeFiltro al cambiar los precios mínimo y máximo', () => {
        const handleChange = vi.fn();

        render(
            <FiltrosAlimentos
                filtros={defaultFiltros}
                onChangeFiltro={handleChange}
                onLimpiarFiltros={vi.fn()}
                totalResultados={5}
            />
        );

        const inputMin = screen.getByPlaceholderText('Min');
        fireEvent.change(inputMin, { target: { value: '5000' } });
        expect(handleChange).toHaveBeenCalledWith('minPrecio', '5000');

        const inputMax = screen.getByPlaceholderText('Max');
        fireEvent.change(inputMax, { target: { value: '25000' } });
        expect(handleChange).toHaveBeenCalledWith('maxPrecio', '25000');
    });

    it('emite evento onChangeFiltro al cambiar el orden', () => {
        const handleChange = vi.fn();

        render(
            <FiltrosAlimentos
                filtros={defaultFiltros}
                onChangeFiltro={handleChange}
                onLimpiarFiltros={vi.fn()}
                totalResultados={5}
            />
        );

        const selectOrden = screen.getByLabelText(/ordenar por/i);
        fireEvent.change(selectOrden, { target: { value: 'precio_asc' } });

        expect(handleChange).toHaveBeenCalledWith('orden', 'precio_asc');
    });

    it('llama a onLimpiarFiltros cuando se hace clic en el botón de limpiar', () => {
        const handleLimpiar = vi.fn();

        render(
            <FiltrosAlimentos
                filtros={{ ...defaultFiltros, categoria: 'Fruta', minPrecio: '1000' }}
                onChangeFiltro={vi.fn()}
                onLimpiarFiltros={handleLimpiar}
                totalResultados={2}
            />
        );

        const btnLimpiar = screen.getByRole('button', { name: /limpiar filtros/i });
        fireEvent.click(btnLimpiar);

        expect(handleLimpiar).toHaveBeenCalledTimes(1);
    });
});
