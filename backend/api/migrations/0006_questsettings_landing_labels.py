from django.db import migrations, models


class Migration(migrations.Migration):

    dependencies = [
        ("api", "0005_questsettings"),
    ]

    operations = [
        migrations.AddField(
            model_name="questsettings",
            name="footer_tagline",
            field=models.CharField(blank=True, default="", max_length=120),
        ),
        migrations.AddField(
            model_name="questsettings",
            name="quest_01_label",
            field=models.CharField(blank=True, default="Quest 01 · Season watch", max_length=80),
        ),
        migrations.AddField(
            model_name="questsettings",
            name="quest_02_label",
            field=models.CharField(blank=True, default="Quest 02 · Hall of Fame", max_length=80),
        ),
        migrations.AddField(
            model_name="questsettings",
            name="quest_03_heading",
            field=models.CharField(blank=True, default="", max_length=120),
        ),
        migrations.AddField(
            model_name="questsettings",
            name="quest_03_label",
            field=models.CharField(blank=True, default="Quest 03 · Choose your arena", max_length=80),
        ),
    ]
