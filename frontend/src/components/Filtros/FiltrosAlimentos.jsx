import React from 'react';
import { Card, Row, Col, Form, Button } from 'react-bootstrap';

export default function FiltrosAlimentos({ filtros, onChangeFiltro, onLimpiarFiltros, totalResultados = 0 }) {
    const categorias = [
        'Todas',
        'Proteina',
        'Verdura',
        'Fruta',
        'Grano',
        'Enlatado',
        'Lacteo',
        'Bebida',
        'Otros'
    ];

    const clases = ['Todas', 'Premium', 'Estándar', 'Económica'];

    const ordenes = [
        { label: 'Más recientes', value: 'recientes' },
        { label: 'Menor precio', value: 'precio_asc' },
        { label: 'Mayor precio', value: 'precio_desc' },
        { label: 'Próximos a vencer (Ahorro)', value: 'vencimiento_asc' }
    ];

    return (
        <Card className="shadow-sm border-0 rounded-4 mb-4" style={{ backgroundColor: '#ffffff' }}>
            <Card.Body className="p-4">
                <div className="d-flex justify-content-between align-items-center mb-3">
                    <h5 className="fw-bold mb-0" style={{ color: '#2c3e50' }}>
                        🔍 Filtros de Búsqueda
                    </h5>
                    <div className="d-flex align-items-center gap-3">
                        <span className="text-muted small">
                            <strong>{totalResultados}</strong> alimento(s) encontrado(s)
                        </span>
                        <Button
                            variant="outline-secondary"
                            size="sm"
                            className="rounded-pill px-3"
                            onClick={onLimpiarFiltros}
                        >
                            Limpiar Filtros
                        </Button>
                    </div>
                </div>

                <Row className="g-3">
                    {/* Filtro por Categoría */}
                    <Col xs={12} sm={6} md={3}>
                        <Form.Group controlId="filtro-categoria">
                            <Form.Label className="small fw-semibold text-muted">Categoría</Form.Label>
                            <Form.Select
                                size="sm"
                                className="rounded-3"
                                value={filtros.categoria || 'Todas'}
                                onChange={(e) => onChangeFiltro('categoria', e.target.value)}
                            >
                                {categorias.map((cat) => (
                                    <option key={cat} value={cat}>
                                        {cat === 'Todas' ? 'Todas las categorías' : cat}
                                    </option>
                                ))}
                            </Form.Select>
                        </Form.Group>
                    </Col>

                    {/* Filtro por Clase / Calidad */}
                    <Col xs={12} sm={6} md={3}>
                        <Form.Group controlId="filtro-clase">
                            <Form.Label className="small fw-semibold text-muted">Clase de Alimento</Form.Label>
                            <Form.Select
                                size="sm"
                                className="rounded-3"
                                value={filtros.clase || 'Todas'}
                                onChange={(e) => onChangeFiltro('clase', e.target.value)}
                            >
                                {clases.map((clase) => (
                                    <option key={clase} value={clase}>
                                        {clase === 'Todas' ? 'Todas las calidades' : clase}
                                    </option>
                                ))}
                            </Form.Select>
                        </Form.Group>
                    </Col>

                    {/* Filtro por Rango de Precios */}
                    <Col xs={12} sm={6} md={3}>
                        <Form.Label className="small fw-semibold text-muted">Rango de Precio ($)</Form.Label>
                        <div className="d-flex align-items-center gap-2">
                            <Form.Control
                                id="filtro-min-precio"
                                type="number"
                                size="sm"
                                placeholder="Min"
                                className="rounded-3"
                                value={filtros.minPrecio || ''}
                                onChange={(e) => onChangeFiltro('minPrecio', e.target.value)}
                                min="0"
                            />
                            <span className="text-muted">-</span>
                            <Form.Control
                                id="filtro-max-precio"
                                type="number"
                                size="sm"
                                placeholder="Max"
                                className="rounded-3"
                                value={filtros.maxPrecio || ''}
                                onChange={(e) => onChangeFiltro('maxPrecio', e.target.value)}
                                min="0"
                            />
                        </div>
                    </Col>

                    {/* Filtro por Ordenamiento */}
                    <Col xs={12} sm={6} md={3}>
                        <Form.Group controlId="filtro-orden">
                            <Form.Label className="small fw-semibold text-muted">Ordenar Por</Form.Label>
                            <Form.Select
                                size="sm"
                                className="rounded-3"
                                value={filtros.orden || 'recientes'}
                                onChange={(e) => onChangeFiltro('orden', e.target.value)}
                            >
                                {ordenes.map((ord) => (
                                    <option key={ord.value} value={ord.value}>
                                        {ord.label}
                                    </option>
                                ))}
                            </Form.Select>
                        </Form.Group>
                    </Col>
                </Row>
            </Card.Body>
        </Card>
    );
}
