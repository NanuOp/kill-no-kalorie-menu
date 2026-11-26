from pathlib import Path

from django.conf import settings
from django.core.management.base import BaseCommand

from api.menu_parser import parse_menu_ts
from api.models import Branch, MenuCategory, MenuItem

BRANCHES = [
    {
        "slug": "thane",
        "name": "Thane",
        "region": "Mumbai · Naupada, Thane West",
        "tagline": "The flagship. Where it all began.",
        "rating": "4.0",
        "review_count": 1976,
        "address": [
            "Kulkarni CHS, Ghantali Devi Rd,",
            "Near Sai Baba Mandir, Naupada,",
            "Thane West, MH 400602",
        ],
        "hours": "12:30 PM – 10:00 PM",
        "phone_label": "080821 60869",
        "phone_href": "tel:08082160869",
        "price_range": "₹200 – ₹400",
        "hero_image": "/menu/china-pizza.webp",
        "accent": "berry",
        "menu_pdf": "/menu/menu%20KNK_Thane_2024_1.pdf",
        "maps_query": "Kill+No+Kalorie+Thane",
        "links": {
            "swiggy": "https://www.swiggy.com/city/mumbai/kill-no-kalorie-thane-west-rest34423",
            "zomato": "https://www.zomato.com/mumbai/kill-no-kalorie-naupada-thane-west",
            "instagram": "https://www.instagram.com/killnokalorie/?hl=en",
            "district": "https://www.district.in/dining/mumbai/kill-no-kalorie-naupada-thane-west",
        },
        "menu_file": "thane.ts",
    },
    {
        "slug": "gandhidham",
        "name": "Gandhidham",
        "region": "Gujarat",
        "tagline": "Desert warmth, the same indulgence.",
        "rating": "3.7",
        "review_count": 798,
        "address": [
            "Shop no 154, Ward no 6, Plot no 2,",
            "Next to HDFC Bank, Ward 7,",
            "Gandhidham, Gujarat 370205",
        ],
        "hours": "11:30 AM – 11:30 PM",
        "price_range": "₹200 – ₹400",
        "hero_image": "/menu/double-decker.webp",
        "accent": "mango",
        "menu_pdf": "/menu/menu%20KNK_ganhdidham.pdf",
        "maps_query": "Kill+No+Kalorie+Gandhidham",
        "links": {
            "swiggy": "https://www.swiggy.com/city/gandhidham/kill-no-kalorie-gopalpuri-rest1025021",
            "zomato": "https://www.zomato.com/gandhidham/kill-no-kalorie-gandhidham-locality/order",
            "instagram": "https://www.instagram.com/killnokalorie_gandhidham/",
        },
        "menu_file": "gandhidham.ts",
    },
    {
        "slug": "chennai",
        "name": "Chennai",
        "region": "Nungambakkam",
        "tagline": "South Indian energy, served loaded.",
        "rating": "3.6",
        "review_count": 334,
        "address": [
            "First Floor, RNJ Enclave, No: 11,",
            "Mahalingapuram Main Rd,",
            "Nungambakkam, Chennai, TN 600034",
        ],
        "hours": "12:30 PM – 10:30 PM",
        "phone_label": "+91 73050 26217",
        "phone_href": "tel:+917305026217",
        "price_range": "₹200 – ₹600",
        "hero_image": "/menu/hero-freakshake.webp",
        "accent": "berry",
        "menu_pdf": "/menu/Main%20menu_KNK_aug2025.pdf",
        "maps_query": "Kill+No+Kalorie+Chennai",
        "links": {
            "swiggy": "https://www.swiggy.com/city/chennai/kill-no-kalorie-mahalingapuram-main-road-nungambakkam-rest794154",
            "zomato": "https://www.zomato.com/chennai/kill-no-kalorie-1-nungambakkam",
            "instagram": "https://www.instagram.com/killnokalorie_nungambakkam/",
            "district": "https://www.district.in/dining/chennai/kill-no-kalorie-1-nungambakkam",
        },
        "menu_file": "chennai.ts",
    },
]


class Command(BaseCommand):
    help = "Seed branches and menus from data/cities.ts + data/menus/*.ts"

    def add_arguments(self, parser):
        parser.add_argument(
            "--reset",
            action="store_true",
            help="Delete existing menu data before seeding",
        )

    def handle(self, *args, **options):
        menus_dir = settings.REPO_ROOT / "data" / "menus"
        if options["reset"]:
            MenuItem.objects.all().delete()
            MenuCategory.objects.all().delete()
            Branch.objects.all().delete()
            self.stdout.write("Cleared existing data.")

        for spec in BRANCHES:
            menu_path = menus_dir / spec["menu_file"]
            if not menu_path.exists():
                self.stderr.write(self.style.ERROR(f"Missing {menu_path}"))
                continue

            parsed = parse_menu_ts(menu_path)
            seasonal_path = menus_dir / "seasonal.ts"
            seasonal = parse_menu_ts(seasonal_path) if seasonal_path.exists() else {"categories": []}
            all_categories = seasonal.get("categories", []) + parsed["categories"]
            branch, _ = Branch.objects.update_or_create(
                slug=spec["slug"],
                defaults={
                    "name": spec["name"],
                    "region": spec["region"],
                    "tagline": spec.get("tagline", ""),
                    "rating": spec["rating"],
                    "review_count": spec["review_count"],
                    "address": spec["address"],
                    "hours": spec["hours"],
                    "phone_label": spec.get("phone_label", ""),
                    "phone_href": spec.get("phone_href", ""),
                    "price_range": spec.get("price_range", ""),
                    "hero_image": spec.get("hero_image", ""),
                    "accent": spec.get("accent", "berry"),
                    "menu_pdf": spec.get("menu_pdf", ""),
                    "maps_query": spec.get("maps_query", ""),
                    "links": spec.get("links", {}),
                    "gst_included": parsed["gstIncluded"],
                    "menu_notes": parsed.get("notes", []),
                    "is_active": True,
                },
            )

            if options["reset"]:
                branch.categories.all().delete()

            item_count = 0
            for i, cat in enumerate(all_categories):
                category, _ = MenuCategory.objects.update_or_create(
                    branch=branch,
                    name=cat["name"],
                    defaults={"note": cat.get("note") or "", "sort_order": i},
                )
                for j, item in enumerate(cat["items"]):
                    flags = item.get("flags", {})
                    MenuItem.objects.update_or_create(
                        category=category,
                        name=item["name"],
                        defaults={
                            "price": item.get("price"),
                            "description": item.get("desc", ""),
                            "season": item.get("season") or "",
                            "is_jain": flags.get("jain", False),
                            "is_spicy": flags.get("spicy", False),
                            "is_extreme_spicy": flags.get("extremeSpicy", False),
                            "is_must_try": flags.get("mustTry", False),
                            "is_available": True,
                            "sort_order": j,
                        },
                    )
                    item_count += 1

            self.stdout.write(
                self.style.SUCCESS(
                    f"{branch.slug}: {len(all_categories)} categories, {item_count} items"
                )
            )

        # ponytail: runnable self-check after seed
        assert Branch.objects.count() == 3
        assert MenuItem.objects.count() > 0
        self.stdout.write(self.style.SUCCESS("Seed complete."))
