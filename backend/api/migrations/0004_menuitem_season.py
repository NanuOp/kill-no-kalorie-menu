from django.db import migrations, models


class Migration(migrations.Migration):

    dependencies = [
        ("api", "0003_cart_and_prep_minutes"),
    ]

    operations = [
        migrations.AddField(
            model_name="menuitem",
            name="season",
            field=models.CharField(blank=True, default="", max_length=40),
        ),
    ]