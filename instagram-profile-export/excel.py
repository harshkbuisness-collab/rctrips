"""Write the result to a formatted Excel file."""
import os
from datetime import datetime

from openpyxl import Workbook
from openpyxl.styles import Alignment, Font, PatternFill
from openpyxl.utils import get_column_letter

HEAD = Font(bold=True, color="FFFFFF")
FILL = PatternFill("solid", fgColor="1F4E78")


def _avg(vals):
    vals = [v for v in vals if isinstance(v, (int, float))]
    return round(sum(vals) / len(vals)) if vals else None


def write_excel(result: dict, folder: str) -> str:
    p, posts = result["profile"], result["posts"]
    wb = Workbook()
    ws = wb.active
    ws.title = "Posts"
    cols = [("#", 6), ("Type", 11), ("Link", 45), ("Date", 18), ("Views", 12), ("Likes", 12),
            ("Comments", 12), ("Duration (sec)", 14), ("Caption", 70)]
    for i, (name, width) in enumerate(cols, 1):
        c = ws.cell(row=1, column=i, value=name)
        c.font, c.fill = HEAD, FILL
        ws.column_dimensions[get_column_letter(i)].width = width
    for r, post in enumerate(posts, 2):
        row = [r - 1, post["type"], post["url"], post["date"], post["views"], post["likes"],
               post["comments"], post["duration"], post["caption"][:1000]]
        for c, v in enumerate(row, 1):
            ws.cell(row=r, column=c, value=v)
        link = ws.cell(row=r, column=3)
        link.hyperlink, link.font = post["url"], Font(color="0563C1", underline="single")
        ws.cell(row=r, column=4).number_format = "dd-mmm-yyyy hh:mm"
        for c in (5, 6, 7):
            ws.cell(row=r, column=c).number_format = "#,##0"
        ws.cell(row=r, column=9).alignment = Alignment(wrap_text=False)
    ws.freeze_panes = "A2"
    ws.auto_filter.ref = f"A1:I{max(len(posts) + 1, 1)}"

    s = wb.create_sheet("Summary")
    reels = [x for x in posts if x["type"] == "Reel"]
    rows = [
        ("Profile", f"https://www.instagram.com/{p['username']}/"), ("Name", p["full_name"]),
        ("Followers", p["followers"]), ("Following", p["following"]),
        ("Total posts on profile", p["total_posts"]), ("Posts in this sheet", len(posts)),
        ("Reels in this sheet", len(reels)),
        ("Total reel views", sum(x["views"] or 0 for x in reels)),
        ("Average reel views", _avg([x["views"] for x in reels])),
        ("Average likes", _avg([x["likes"] for x in posts])),
        ("Average comments", _avg([x["comments"] for x in posts])),
        ("Exported on", datetime.now().strftime("%d-%b-%Y %H:%M")),
    ]
    if result.get("note"):
        rows.append(("Note", result["note"]))
    for r, (k, v) in enumerate(rows, 1):
        s.cell(row=r, column=1, value=k).font = Font(bold=True)
        cell = s.cell(row=r, column=2, value=v)
        if isinstance(v, int):
            cell.number_format = "#,##0"
    s.column_dimensions["A"].width, s.column_dimensions["B"].width = 26, 60

    os.makedirs(folder, exist_ok=True)
    path = os.path.join(folder, f"{p['username']}_{datetime.now():%Y%m%d_%H%M}.xlsx")
    wb.save(path)
    return path
