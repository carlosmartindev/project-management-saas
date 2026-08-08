from fastapi import APIRouter, WebSocket, WebSocketDisconnect

from app.services.ws_manager import manager

router = APIRouter(tags=["websockets"])


@router.websocket("/ws/projects/{project_id}")
async def project_ws(websocket: WebSocket, project_id: int) -> None:
    """
    El frontend se conecta aquí para recibir eventos task_created / task_updated /
    task_deleted en tiempo real mientras ve un proyecto.
    """
    await manager.connect(project_id, websocket)
    try:
        while True:
            # No esperamos mensajes del cliente, solo mantenemos la conexión viva
            await websocket.receive_text()
    except WebSocketDisconnect:
        manager.disconnect(project_id, websocket)
