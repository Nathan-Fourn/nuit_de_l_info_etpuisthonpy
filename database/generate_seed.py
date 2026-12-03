"""Génère database/seed.sql à partir du mock JSON de Louis (branche feat/front)."""
import json
import subprocess

raw = subprocess.run(
    ["git", "show", "origin/feat/front:public/data/mock-museum.json"],
    capture_output=True, check=True,
).stdout.decode("utf-8")
data = json.loads(raw)


def sql(value):
    """Convertit une valeur Python en littéral SQL échappé."""
    if value is None:
        return "NULL"
    if isinstance(value, (int, float)):
        return str(value)
    return "'" + str(value).replace("\\", "\\\\").replace("'", "''") + "'"


def insert(table, cols, row):
    vals = ", ".join(sql(row.get(c)) for c in cols)
    return f"INSERT INTO {table} ({', '.join(cols)}) VALUES ({vals});"


lines = ["SET NAMES utf8mb4;", "USE `et-puis-thonpy`;",
         "DELETE FROM items;", "DELETE FROM doors;", "DELETE FROM rooms;", ""]

room_cols = ["slug", "name_fr", "name_en", "description_fr", "description_en", "svg", "sort_order"]
for i, room in enumerate(data["rooms"]):
    lines.append(insert("rooms", room_cols, {**room, "sort_order": i}))
lines.append("")

door_cols = ["room_slug", "target", "label_fr", "label_en", "x", "y"]
for room in data["rooms"]:
    for door in room.get("doors", []):
        lines.append(insert("doors", door_cols, {**door, "room_slug": room["slug"]}))
lines.append("")

item_cols = ["room_slug", "year", "title_fr", "title_en", "category_fr", "category_en",
             "inventor", "summary_fr", "summary_en", "humor_fr", "humor_en", "x", "y"]
for item in data["items"]:
    lines.append(insert("items", item_cols, item))

with open("database/seed.sql", "w", encoding="utf-8") as f:
    f.write("\n".join(lines) + "\n")
print(f"seed.sql généré : {len(data['rooms'])} salles, {len(data['items'])} objets")