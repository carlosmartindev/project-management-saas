from fastapi import WebSocket


class ConnectionManager:
    """
    Mantiene, por cada project_id, la lista de WebSockets conectados.
    Se usa para notificar en tiempo real cuando se crea/edita/elimina una tarea.
    """

    def __init__(self) -> None:
        self.active_connections: dict[int, list[WebSocket]] = {}

    async def connect(self, project_id: int, websocket: WebSocket) -> None:
        await websocket.accept()
        self.active_connections.setdefault(project_id, []).append(websocket)

    def disconnect(self, project_id: int, websocket: WebSocket) -> None:
        connections = self.active_connections.get(project_id, [])
        if websocket in connections:
            connections.remove(websocket)

    async def broadcast(self, project_id: int, message: dict) -> None:
        for connection in list(self.active_connections.get(project_id, [])):
            try:
                await connection.send_json(message)
            except Exception:
                # Si un socket ya no responde, lo removemos silenciosamente
                self.disconnect(project_id, connection)


manager = ConnectionManager()
