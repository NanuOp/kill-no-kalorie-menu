from django.db import migrations, models


class Migration(migrations.Migration):

    dependencies = [
        ("api", "0004_menuitem_season"),
    ]

    operations = [
        migrations.CreateModel(
            name="QuestSettings",
            fields=[
                ("id", models.PositiveSmallIntegerField(default=1, editable=False, primary_key=True, serialize=False)),
                (
                    "season_mode",
                    models.CharField(
                        choices=[
                            ("calendar", "Follow calendar (IST)"),
                            ("both_live", "Both seasons live"),
                            ("mango_only", "Mango only"),
                            ("strawberry_only", "Strawberry only"),
                            ("none_live", "All seasons closed"),
                        ],
                        default="calendar",
                        max_length=20,
                    ),
                ),
                ("orders_use_calendar", models.BooleanField(default=False)),
                ("section_enabled", models.BooleanField(default=True)),
                ("custom_headline", models.CharField(blank=True, default="", max_length=120)),
                ("custom_subtext", models.CharField(blank=True, default="", max_length=280)),
                ("default_city_slug", models.CharField(default="thane", max_length=32)),
                ("show_off_season_cards", models.BooleanField(default=True)),
                ("updated_at", models.DateTimeField(auto_now=True)),
            ],
            options={
                "verbose_name": "Quest settings",
                "verbose_name_plural": "Quest settings",
            },
        ),
    ]
