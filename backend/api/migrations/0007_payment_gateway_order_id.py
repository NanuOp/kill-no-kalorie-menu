from django.db import migrations, models


class Migration(migrations.Migration):
    dependencies = [
        ("api", "0006_questsettings_landing_labels"),
    ]

    operations = [
        migrations.AddField(
            model_name="payment",
            name="gateway_order_id",
            field=models.CharField(blank=True, max_length=120),
        ),
        migrations.AlterField(
            model_name="payment",
            name="gateway",
            field=models.CharField(default="razorpay", max_length=40),
        ),
    ]
