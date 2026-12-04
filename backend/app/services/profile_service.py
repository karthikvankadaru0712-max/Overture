from fastapi import HTTPException, status

from app.config import settings
from app.database.supabase import get_admin_client


def list_items(table: str, user_id: str, demo_items: list[dict]) -> list[dict]:
    if settings.demo_mode:
        return demo_items

    result = (
        get_admin_client()
        .table(table)
        .select("*")
        .eq("user_id", user_id)
        .order("created_at", desc=True)
        .execute()
    )
    return result.data or []


def create_item(table: str, user_id: str, payload: dict, demo_items: list[dict]) -> dict:
    if settings.demo_mode:
        new_item = {
            "id": f"demo-{table}-{len(demo_items) + 1}",
            "user_id": user_id,
            **payload,
        }
        demo_items.insert(0, new_item)
        return new_item

    result = get_admin_client().table(table).insert({"user_id": user_id, **payload}).execute()
    if not result.data:
        raise HTTPException(status.HTTP_500_INTERNAL_SERVER_ERROR, "Couldn't save that. Please try again.")
    return result.data[0]


def update_item(table: str, item_id: str, user_id: str, payload: dict, demo_items: list[dict]) -> dict:
    updates = {k: v for k, v in payload.items() if v is not None}
    if not updates:
        raise HTTPException(status.HTTP_400_BAD_REQUEST, "No fields to update.")

    if settings.demo_mode:
        for item in demo_items:
            if item["id"] == item_id:
                item.update(updates)
                return item
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Not found.")

    result = (
        get_admin_client()
        .table(table)
        .update(updates)
        .eq("id", item_id)
        .eq("user_id", user_id)
        .execute()
    )
    if not result.data:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Not found.")
    return result.data[0]


def delete_item(table: str, item_id: str, user_id: str, demo_items: list[dict]) -> None:
    if settings.demo_mode:
        before = len(demo_items)
        demo_items[:] = [i for i in demo_items if i["id"] != item_id]
        if len(demo_items) == before:
            raise HTTPException(status.HTTP_404_NOT_FOUND, "Not found.")
        return

    result = (
        get_admin_client()
        .table(table)
        .delete()
        .eq("id", item_id)
        .eq("user_id", user_id)
        .execute()
    )
    if not result.data:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Not found.")
