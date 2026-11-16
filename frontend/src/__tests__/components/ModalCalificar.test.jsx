import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import ModalCalificar from '../../components/Resenas/ModalCalificar';
import api from '../../services/api';

const mockShowToast = vi.fn();
vi.mock('../../context/ToastContext', () => ({
    useToast: () => ({
        showToast: mockShowToast,
        hideToast: vi.fn()
    })
}));

vi.mock('../../services/api', () => ({
    default: {
        post: vi.fn(),
        get: vi.fn(),
    }
}));

describe('Componente - ModalCalificar', () => {
    beforeEach(() => {
        vi.clearAllMocks();
    });

    it('no renderiza nada visible cuando show={false}', () => {
        render(
            <ModalCalificar
                show={false}
                onHide={vi.fn()}
                idProveedor={3}
                nombreProveedor="Restaurante Central"
            />
        );

        expect(screen.queryByText(/calificar a restaurante central/i)).not.toBeInTheDocument();
    });

    it('renderiza el modal con el título y las estrellas al estar abierto', () => {
        render(
            <ModalCalificar
                show={true}
                onHide={vi.fn()}
                idProveedor={3}
                nombreProveedor="Restaurante Central"
            />
        );

        expect(screen.getByText(/calificar a restaurante central/i)).toBeInTheDocument();
        expect(screen.getByLabelText(/calificar con 5 estrellas/i)).toBeInTheDocument();
        expect(screen.getByText(/¡excelente!/i)).toBeInTheDocument();
        expect(screen.getByRole('button', { name: /publicar reseña/i })).toBeInTheDocument();
    });

    it('permite cambiar la calificación haciendo clic en una estrella', () => {
        render(
            <ModalCalificar
                show={true}
                onHide={vi.fn()}
                idProveedor={3}
                nombreProveedor="Restaurante Central"
            />
        );

        const estrella4 = screen.getByLabelText('Calificar con 4 estrellas');
        fireEvent.click(estrella4);

        expect(screen.getByText(/muy bueno/i)).toBeInTheDocument();
    });

    it('envía la calificación exitosamente con api.post y dispara los callbacks', async () => {
        api.post.mockResolvedValueOnce({ data: { message: 'Reseña registrada con éxito' } });
        const onHideMock = vi.fn();
        const onSuccessMock = vi.fn();

        render(
            <ModalCalificar
                show={true}
                onHide={onHideMock}
                idProveedor={3}
                nombreProveedor="Restaurante Central"
                idFacturaVenta={12}
                onSuccess={onSuccessMock}
            />
        );

        // Seleccionar 4 estrellas
        fireEvent.click(screen.getByLabelText('Calificar con 4 estrellas'));

        // Escribir comentario
        const textarea = screen.getByPlaceholderText(/qué tal estuvo la frescura/i);
        fireEvent.change(textarea, { target: { value: 'Comida fresca y rápida entrega.' } });

        // Enviar formulario
        const btnSubmit = screen.getByRole('button', { name: /publicar reseña/i });
        fireEvent.click(btnSubmit);

        await waitFor(() => {
            expect(api.post).toHaveBeenCalledWith('/api/resenas', {
                idProveedor: 3,
                calificacion: 4,
                comentario: 'Comida fresca y rápida entrega.',
                idFacturaVenta: 12
            });
        });

        expect(mockShowToast).toHaveBeenCalledWith(
            expect.stringContaining('¡Gracias por tu reseña'),
            'success',
            'Opinión Enviada'
        );
        expect(onSuccessMock).toHaveBeenCalledTimes(1);
        expect(onHideMock).toHaveBeenCalledTimes(1);
    });

    it('maneja errores de la API mostrando un toast de error', async () => {
        api.post.mockRejectedValueOnce({
            response: {
                data: { message: 'El cliente ya calificó esta orden.' }
            }
        });

        render(
            <ModalCalificar
                show={true}
                onHide={vi.fn()}
                idProveedor={3}
                nombreProveedor="Restaurante Central"
            />
        );

        const btnSubmit = screen.getByRole('button', { name: /publicar reseña/i });
        fireEvent.click(btnSubmit);

        await waitFor(() => {
            expect(mockShowToast).toHaveBeenCalledWith(
                'El cliente ya calificó esta orden.',
                'danger',
                'Error'
            );
        });
    });
});
