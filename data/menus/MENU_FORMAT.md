# Branch menu markdown format

Place a file at `data/menus/{branch-slug}.md` or paste into **Admin → Branches → Sync menu**.

## Meta (top of file)

```
gst_included: false
notes:
- Pure veg · Jain options
- Cash, Card & UPI
```

## Categories

```
## Category name
> Optional note for the category

- Dish name · 214 — Short description
- Another dish · ₹199 · jain · spicy
```

Seasonal category:

```
## Strawberry Season
season: strawberry

- Strawberry Cream · 270 · season: strawberry
```

## Flags on items

Append `· jain`, `· spicy`, `· extremeSpicy`, or `· mustTry` after the price.

## After saving

Use **Sync menu** in admin (or `python manage.py sync_menus {slug}`) to push into the database and menu cards.
