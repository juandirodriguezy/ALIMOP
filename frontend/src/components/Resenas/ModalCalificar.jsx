import { useState } from 'react';
import { Modal, Button, Form } from 'react-bootstrap';
import { useToast } from '../../context/ToastContext';
import api from '../../services/api';

export default function ModalCalificar({
    show,
    onHide,
    idProveedor,
    nombreProveedor = 'el establecimiento',
    idFacturaVenta = null,
    onSuccess = () => {}
}) {
    const [calificacion, setCalificacion] = useState(5);
    const [hoverRating, setHoverRating] = useState(0);
    const [comentario, setComentario] = useState('');
    const [enviando, setEnviando] = useState(false);
    const { showToast } = useToast();

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!idProveedor) {
            showToast('No se especificó el proveedor', 'danger');
            return;
        }

        try {
            setEnviando(true);
            await api.post('/api/resenas', {
                idProveedor: parseInt(idProveedor),
                calificacion,
                comentario,
                idFacturaVenta: idFacturaVenta ? parseInt(idFacturaVenta) : null
            });

            showToast('¡Gracias por tu reseña y calificación!', 'success', 'Opinión Enviada');
            setComentario('');
            setCalificacion(5);
            onSuccess();
            onHide();
        } catch (error) {
            console.error('Error al enviar reseña:', error);
            const msg = error.response?.data?.message || 'Error al guardar la reseña';
            showToast(msg, 'danger', 'Error');
        } finally {
            setEnviando(false);
        }
    };

    return (
        <Modal show={show} onHide={onHide} centered className="modal-calificar">
            <Modal.Header closeButton className="border-0 pb-0">
                <Modal.Title className="fw-bold fs-5" style={{ color: '#2c3e50' }}>
                    ⭐ Calificar a {nombreProveedor}
                </Modal.Title>
            </Modal.Header>
            <Form onSubmit={handleSubmit}>
                <Modal.Body className="py-4">
                    {/* Selector de Estrellas Interactivas */}
                    <div className="text-center mb-4">
                        <p className="text-muted small mb-2">Selecciona tu calificación general</p>
                        <div className="d-flex justify-content-center gap-2">
                            {[1, 2, 3, 4, 5].map((star) => {
                                const active = (hoverRating || calificacion) >= star;
                                return (
                                    <button
                                        type="button"
                                        key={star}
                                        className="btn btn-link p-0 text-decoration-none"
                                        style={{
                                            fontSize: '2.4rem',
                                            cursor: 'pointer',
                                            transform: (hoverRating || calificacion) === star ? 'scale(1.2)' : 'scale(1)',
                                            transition: 'transform 0.15s ease'
                                        }}
                                        onMouseEnter={() => setHoverRating(star)}
                                        onMouseLeave={() => setHoverRating(0)}
                                        onClick={() => setCalificacion(star)}
                                        aria-label={`Calificar con ${star} estrellas`}
                                    >
                                        <span style={{ color: active ? '#f59f00' : '#dee2e6' }}>
                                            ★
                                        </span>
                                    </button>
                                );
                            })}
                        </div>
                        <div className="fw-semibold mt-1" style={{ color: '#f59f00' }}>
                            {calificacion === 5 && '¡Excelente! ⭐⭐⭐⭐⭐'}
                            {calificacion === 4 && 'Muy Bueno ⭐⭐⭐⭐'}
                            {calificacion === 3 && 'Aceptable ⭐⭐⭐'}
                            {calificacion === 2 && 'Regular ⭐⭐'}
                            {calificacion === 1 && 'Malo ⭐'}
                        </div>
                    </div>

                    {/* Comentario opcional */}
                    <Form.Group controlId="comentario-resena">
                        <Form.Label className="small fw-semibold text-muted">
                            Cuéntanos tu experiencia (Opcional)
                        </Form.Label>
                        <Form.Control
                            as="textarea"
                            rows={3}
                            placeholder="¿Qué tal estuvo la frescura de los alimentos, la atención y la entrega?"
                            value={comentario}
                            onChange={(e) => setComentario(e.target.value)}
                            maxLength={500}
                            className="rounded-3"
                        />
                        <div className="text-end text-muted small mt-1">
                            {comentario.length} / 500 caracteres
                        </div>
                    </Form.Group>
                </Modal.Body>
                <Modal.Footer className="border-0 pt-0">
                    <Button variant="outline-secondary" onClick={onHide} disabled={enviando} className="rounded-pill px-4">
                        Cancelar
                    </Button>
                    <Button variant="primary" type="submit" disabled={enviando} className="rounded-pill px-4 fw-semibold">
                        {enviando ? 'Enviando...' : 'Publicar Reseña'}
                    </Button>
                </Modal.Footer>
            </Form>
        </Modal>
    );
}
